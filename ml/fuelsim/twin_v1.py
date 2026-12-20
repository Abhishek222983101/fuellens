"""Fuel Twin v1: lumped ODE boiler (bed water/dry mass, air, furnace, steam) with domain randomisation. Vectorised over episodes. ALL SIMULATED.
State/obs per minute: O2, steam flow, furnace T, feed command. Label: moisture of the fuel entering the bed at that minute (wet basis, %)."""
import numpy as np
LHV_D, TH_AIR, EA_T, W_NOM = 13.6, 4.0, 0.40, 0.25   # MJ/kg dry, kg air/kg dry fuel, target excess air, nominal moisture the controller assumes

def simulate(seed, E, n_lots=36, lot_min=20, stress=False, w_lot=None, tau=None):
    r = np.random.default_rng(seed); T = n_lots * lot_min
    if w_lot is None:
        w = r.uniform(.18, .28, E); w_lot = np.zeros((E, n_lots))
        for k in range(n_lots):
            jump = r.random(E) < .2; w = np.where(jump, r.uniform(.15, .50, E), w + r.normal(0, .015, E)); w = np.clip(w, .08, .55); w_lot[:, k] = w
    else: w_lot = np.asarray(w_lot, float).reshape(E, -1); n_lots = w_lot.shape[1]; T = n_lots * lot_min
    tau = (r.uniform(25, 40, E) if stress else r.uniform(10, 30, E)) if tau is None else np.full(E, tau, float)
    Td, Tb, Ta, Tf, Ts = r.uniform(3, 9, E), r.uniform(1.5, 4, E), r.uniform(2, 6, E), r.uniform(2, 6, E), r.uniform(5, 15, E)
    ns = (2.0 if stress else 1.0); f = r.uniform(8, 14, E); bias = r.normal(0, .15 * ns, (E, 1))
    Mw, Md = f * Td * w_lot[:, 0], f * Tb * (1 - w_lot[:, 0]); A = f * (1 - W_NOM) * TH_AIR * (1 + EA_T)
    Tfur, steam = np.full(E, 850.0), np.full(E, 9.0); ar = np.arange(E)
    obs = np.zeros((T, E, 4)); lab = np.zeros((T, E)); wd = np.zeros(E)
    for t in range(T):
        idx = np.clip(((t - tau) // lot_min).astype(int), 0, n_lots - 1); w_in = w_lot[ar, idx]
        fe = f * (1 + .02 * r.normal(size=E)); Mw += fe * w_in - Mw / Td; Md += fe * (1 - w_in) - Md / Tb
        e, b = Mw / Td, Md / Tb; P = b * LHV_D - e * 2.443
        A += (f * (1 - W_NOM) * TH_AIR * (1 + EA_T) * (1 + .02 * r.normal(size=E)) - A) / Ta
        lam = A / np.maximum(b * TH_AIR, 1e-6); o2 = np.where(lam > 1, 21 * (lam - 1) / lam, 0.3)
        Tfur += (500 + 4.0 * P - Tfur) / Tf; steam += (0.1 * P - steam) / Ts
        obs[t, :, 0] = o2 + bias[:, 0] + r.normal(0, .12 * ns, E); obs[t, :, 1] = steam * (1 + r.normal(0, .01 * ns, E)); obs[t, :, 2] = Tfur + r.normal(0, 2 * ns, E); obs[t, :, 3] = fe
        lab[t] = 100 * w_in   # moisture of the fuel entering the bed now (what the response must infer)
    return {"obs": obs.transpose(1, 0, 2), "lab": lab.T, "w_lot": w_lot * 100, "tau": tau, "lot_min": lot_min}

W = 30
def feats(o, t):
    """Engineered features at minute t from the last 30 minutes. o: (E,T,4)."""
    x = o[:, t - W:t, :]; o2, st, fu, fd = x[..., 0], x[..., 1], x[..., 2], x[..., 3]
    m = lambda a, n: a[:, -n:].mean(1); sl = lambda a: a[:, -8:].mean(1) - a[:, :8].mean(1)
    return np.stack([m(o2, 5), m(o2, 15), m(o2, 30), sl(o2), m(st, 5), m(st, 15), m(st, 30), sl(st), m(fu, 5), m(fu, 15), sl(fu), m(fd, 15),
                     m(st, 15) / m(fd, 15), m(st, 5) / m(fd, 15), m(o2, 5) - m(o2, 30)], 1)
def dataset(sim, step=5):
    o, lab = sim["obs"], sim["lab"]; T = o.shape[1]; ts = list(range(W, T, step)); X = np.concatenate([feats(o, t) for t in ts]); y = np.concatenate([lab[:, t] for t in ts])
    S = np.concatenate([o[:, t - W:t, :].transpose(0, 2, 1) for t in ts]); return X, S, y
