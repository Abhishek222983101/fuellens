"""Fuel Twin v0: fuel physics (matches ml/reference), lot generator, delayed boiler observations.
Everything produced here is SIMULATED. The late (boiler) observation is a stand-in: kernel-weighted truth + noise,
because the learned response model (P5) is not trained yet. Run: python3 -I ml/fuelsim/twin.py"""
import json, math, random, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "reference"))
from indirect_efficiency import FUELS, hhv_dry, lhv_ar, efficiency

OUT = pathlib.Path(__file__).resolve().parents[2] / "apps/web/src/content/data"

def reference():
    rows = {}
    for name, f in FUELS.items():
        rows[name] = {"comp": f, "hhv_dry": round(hhv_dry(f), 4),
                      "table": [{"w": w, "lhv": round(lhv_ar(f, w / 100), 3), "eff": round(efficiency(f, w / 100)["eff"], 2)} for w in (10, 20, 30, 40, 50)]}
    return rows

def kernel(t, lot, tau=22.0, spread=20.0, lag=6.0):
    """Fraction of lot's fuel in the flame zone at minute t: uniform feed over `spread`, transport delay tau, first-order lag."""
    a, b = lot["t0"] + tau, lot["t0"] + tau + spread
    if t < a: return 0.0
    if t >= b: return math.exp(-(t - b) / lag)
    return (t - a) / spread * (1 - math.exp(-(t - a) / lag)) + 0.0

def scenario(seed=7):
    r = random.Random(seed)
    lots = []
    w = 20.0
    for k in range(24):
        t0 = k * 20.0
        w_true = 21 + r.gauss(0, 1.2) if k < 9 else 41 + r.gauss(0, 1.5) if k < 15 else 24 + r.gauss(0, 1.5)  # rain: lots 9-14 wet
        drift = 0.0 if k < 12 else 6.0                            # camera drift injected from lot 12
        y_cam = 0.0 + 1.0 * w_true + drift + r.gauss(0, 2.0)
        lots.append({"code": f"LOT-SIM-{k+1:04d}", "k": k, "t0": t0, "w_true": round(w_true, 2), "cam": round(y_cam, 2), "cam_sd": 2.4, "drift": drift,
                     "oven": round(w_true + r.gauss(0, 0.6), 2) if k in (5, 17, 23) else None})
    late = []
    for t in range(30, 24 * 20 + 40, 10):
        rho = [kernel(t, L) for L in lots]
        s = sum(rho)
        if s < 0.3: continue
        rho = [x / s for x in rho]
        y = sum(a * L["w_true"] for a, L in zip(rho, lots)) + r.gauss(0, 0.9)
        late.append({"t": t, "y": round(y, 2), "sd": 1.2, "rho": [round(x, 4) for x in rho]})
    series = []
    for t in range(0, 24 * 20 + 40, 5):
        rho = [kernel(t, L) for L in lots]; s = sum(rho) or 1
        wt = sum(a / s * L["w_true"] for a, L in zip(rho, lots))
        e = efficiency(FUELS["rice-husk-like"], max(0.05, wt / 100))["eff"]
        series.append({"t": t, "w_flame": round(wt, 2), "eff": round(e, 2), "o2": round(6.2 + 0.035 * (wt - 21) + r.gauss(0, .08), 2),
                       "steam": round(10 * (e / 78.5) * (1 + r.gauss(0, .004)), 3), "furnace": round(842 - 3.1 * (wt - 21) + r.gauss(0, 2), 1)})
    return {"simulated": True, "seed": seed, "tau_min": 22, "spread_min": 20, "lag_min": 6,
            "note": "Late observations are kernel-weighted truth + noise (stand-in for the P5 response model). Camera drift of +6 pts injected from lot 13.",
            "lots": lots, "late": late, "series": series}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "reference.json").write_text(json.dumps(reference(), indent=1))
    (OUT / "scenario.json").write_text(json.dumps(scenario(), separators=(",", ":")))
    print("ok", len(scenario()["lots"]), "lots,", len(scenario()["late"]), "late obs")
