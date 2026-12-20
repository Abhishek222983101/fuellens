"""Late (boiler) estimate: baselines, gradient boosting, TCN, split-conformal intervals; in-range and stress tests. All on SIMULATED episodes.
Run: ml/.venv/bin/python ml/response/train.py  -> apps/web/src/content/data/response.json"""
import json, sys, pathlib, numpy as np, torch, torch.nn as nn
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / "ml/fuelsim"))
from twin_v1 import simulate, dataset
from sklearn.ensemble import HistGradientBoostingRegressor
torch.manual_seed(3); np.random.seed(3)
tr = dataset(simulate(1, 200)); ca = dataset(simulate(2, 40)); te = dataset(simulate(3, 40)); st = dataset(simulate(4, 40, stress=True))
mean = float(tr[2].mean())
A = np.c_[np.ones(len(tr[0])), tr[0][:, [5, 12, 1]]]; coef, *_ = np.linalg.lstsq(A, tr[2], rcond=None)
phys = lambda X: np.c_[np.ones(len(X)), X[:, [5, 12, 1]]] @ coef
gbm = HistGradientBoostingRegressor(max_iter=300, learning_rate=.08, max_depth=6, random_state=3).fit(tr[0], tr[2])
mu, sd = tr[1].mean((0, 2), keepdims=True), tr[1].std((0, 2), keepdims=True) + 1e-6
class TCN(nn.Module):
    def __init__(s): super().__init__(); s.n = nn.Sequential(nn.Conv1d(4, 32, 5, padding=2), nn.ReLU(), nn.Conv1d(32, 32, 5, padding=4, dilation=2), nn.ReLU(), nn.Conv1d(32, 32, 5, padding=8, dilation=4), nn.ReLU(), nn.AdaptiveAvgPool1d(1), nn.Flatten(), nn.Linear(32, 1))
    def forward(s, x): return s.n(x).squeeze(1)
tcn = TCN(); opt = torch.optim.AdamW(tcn.parameters(), 2e-3, weight_decay=1e-4)
Xt = torch.tensor(((tr[1] - mu) / sd), dtype=torch.float32); yt = torch.tensor(tr[2] / 100, dtype=torch.float32)
for ep in range(14):
    perm = torch.randperm(len(Xt))
    for i in range(0, len(Xt), 256):
        b = perm[i:i + 256]; opt.zero_grad(); nn.functional.smooth_l1_loss(tcn(Xt[b]), yt[b], beta=.02).backward(); opt.step()
def tcnp(S):
    with torch.no_grad(): return tcn(torch.tensor((S - mu) / sd, dtype=torch.float32)).numpy() * 100
M = {"mean-predictor": lambda d: np.full(len(d[2]), mean), "physics-feature (steam/feed, O2)": lambda d: phys(d[0]), "gradient boosting": lambda d: gbm.predict(d[0]), "TCN": lambda d: tcnp(d[1])}
def q90(pred, y): s = np.sort(np.abs(pred - y)); return float(s[min(len(s) - 1, int(np.ceil((len(s) + 1) * .9)) - 1)])
res = {"simulated": True, "note": "Trained and tested on Fuel Twin v1 episodes only. Says nothing about a real boiler.", "train_episodes": 200, "models": {}}
for k, f in M.items():
    q = q90(f(ca), ca[2]); r = {}
    for nm, d in (("in_range", te), ("stress", st)):
        p = f(d); e = p - d[2]; r[nm] = {"mae": float(np.abs(e).mean()), "rmse": float(np.sqrt((e ** 2).mean())), "coverage90": float((np.abs(e) <= q).mean())}
    r["conformal_halfwidth90"] = q; res["models"][k] = r; print(k, {a: round(b["mae"], 2) for a, b in r.items() if isinstance(b, dict)}, round(q, 1))
best = min([k for k in res["models"] if k not in ("mean-predictor",)], key=lambda k: res["models"][k]["in_range"]["mae"]); res["best"] = best
# --- demo scenario: replay the app's 24 lots through the twin (true tau 20 min vs the nominal 22 used by the fusion kernel) ---
sc = json.load(open(ROOT / "apps/web/src/content/data/scenario.json")); w = [l["w_true"] / 100 for l in sc["lots"]]
demo = simulate(11, 1, w_lot=w, tau=20.0, n_lots=len(w)); o = demo["obs"]
from twin_v1 import feats, W
T = o.shape[1]; late = []
def kern(t, l0, tau=22., spread=20.):
    """Box kernel: the fuel entering the bed at minute t is lot k's if t - tau falls inside lot k's feed window (nominal tau 22; the demo twin's true tau is 20)."""
    return 1.0 if l0 <= t - tau < l0 + spread else 0.0
import math
for t in range(30, T, 10):
    xf = feats(o, t); S = o[:, t - W:t, :].transpose(0, 2, 1)
    y = float(M[best]((xf, S, np.zeros(1)))[0]) if best != "TCN" else float(tcnp(S)[0])
    rho = np.array([kern(t, k * 20.) for k in range(len(w))]);
    if rho.sum() < .5: continue
    late.append({"t": t, "y": round(y, 2), "sd": round(res["models"][best]["conformal_halfwidth90"] / 1.645, 2), "rho": [round(float(x), 4) for x in rho / rho.sum()]})
sc["late"] = late; sc["note"] = f"Late observations come from the learned '{best}' model (trained on Fuel Twin v1 episodes) run on a twin episode whose true transport delay is 20 min while the fusion kernel assumes 22. Camera readings are simulated with a +6 pt drift from lot 13."
sc["series"] = [{"t": t, "w_flame": round(float(demo["lab"][0, t]), 2), "eff": 0, "o2": round(float(o[0, t, 0]), 2), "steam": round(float(o[0, t, 1]), 2), "furnace": round(float(o[0, t, 2]), 1)} for t in range(0, T, 5)]
from math import isfinite
sys.path.insert(0, str(ROOT / "ml/reference")); from indirect_efficiency import FUELS, efficiency
for s in sc["series"]: s["eff"] = round(efficiency(FUELS["rice-husk-like"], max(.05, s["w_flame"] / 100))["eff"], 2)
(ROOT / "apps/web/src/content/data/scenario.json").write_text(json.dumps(sc, separators=(",", ":")))
(ROOT / "apps/web/src/content/data/response.json").write_text(json.dumps(res, indent=1)); print("best", best, "late obs", len(late))
