"""Python reference of the fusion engine (mirrors apps/web/src/lib/core/fusion.ts). Generates parity vectors: python3 -I ml/fusion_ref/fusion.py"""
import json, math, pathlib, numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]
def est(m, s): return {"mean": float(m), "sd": float(s), "lo": float(m - 1.645 * s), "hi": float(m + 1.645 * s)}
def posterior(lots, late, cal, use_cam, prior=25.0, prior_sd=15.0):
    K = len(lots); P = np.zeros((K, K)); h = np.zeros(K)
    for k, l in enumerate(lots):
        if use_cam: s = l["cam_sd"] / cal["b"]; m = (l["cam"] - cal["a"]) / cal["b"]; P[k, k] += 1 / s**2; h[k] += m / s**2
        P[k, k] += 1 / prior_sd**2; h[k] += prior / prior_sd**2
    for o in late:
        rho = np.array(o["rho"][:K], float); w = 1 / o["sd"]**2; P += w * np.outer(rho, rho); h += w * rho * o["y"]
    inv = np.linalg.inv(P); x = inv @ h
    return [est(x[i], math.sqrt(max(inv[i, i], 1e-9))) for i in range(K)]
def self_calibrate(lots, bo, prev, n_conf, sd_max=2.5, ridge=4, guard_k=3, cap_a=8):
    idx = [i for i in range(len(lots)) if i < n_conf and bo[i]["sd"] < sd_max]
    for i in idx:
        L = lots[i]
        if L["oven"] is not None and abs(bo[i]["mean"] - L["oven"]) > guard_k * max(bo[i]["sd"], 1): return {**prev, "frozen": True}
    if prev["frozen"] or len(idx) < 3: return prev
    last = len(lots) - 1; s0 = sw = sww = sy = swy = 0.0
    for i in idx:
        q = 0.85 ** (last - i); w, y = bo[i]["mean"], lots[i]["cam"]; s0 += q; sw += q * w; sww += q * w * w; sy += q * y; swy += q * w * y
    A = np.array([[s0 + ridge, sw], [sw, sww + 25 * ridge]]); B = np.array([sy, swy + 25 * ridge]); a, b = np.linalg.solve(A, B)
    return {"a": float(max(-cap_a, min(cap_a, a))), "b": float(max(0.7, min(1.3, b))), "frozen": False}
def run_online(lots, late, tau=22, spread=20, bias=0.0):
    cal = {"a": 0.0, "b": 1.0, "frozen": False}; out = []
    for n in range(3, len(lots) + 1):
        L = lots[:n]; t_now = lots[n - 1]["t0"] + tau + spread + 10; obs = [{**o, "y": o["y"] + bias} for o in late if o["t"] <= t_now]
        bo = posterior(L, obs, cal, False); n_conf = sum(1 for l in L if l["t0"] + tau + spread + 18 <= t_now)
        cal = self_calibrate(L, bo, cal, n_conf); fused = posterior(L, obs, cal, True)
        out.append({"n": n, "cal": cal, "fused": fused, "boilerOnly": bo})
    return out
if __name__ == "__main__":
    sc = json.load(open(ROOT / "apps/web/src/content/data/scenario.json")); steps = run_online(sc["lots"], sc["late"]); pick = [steps[i] for i in (2, 9, len(steps) - 1)]
    vec = [{"n": s["n"], "cal": {"a": s["cal"]["a"], "b": s["cal"]["b"], "frozen": s["cal"]["frozen"]}, "fused_mean": [e["mean"] for e in s["fused"]], "boiler_mean": [e["mean"] for e in s["boilerOnly"]]} for s in pick]
    (ROOT / "apps/web/tests/vectors/fusion.json").write_text(json.dumps(vec)); print("vectors", [v["n"] for v in vec])
