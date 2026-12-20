/** Delay-aware Gaussian fusion (Bayesian deconvolution) + boiler-only self-calibration + confirmation-bias guard.
 *  Camera: y = a + b*w + e. Boiler: y_r(t) = sum_k rho_k(t) w_k + e_r. Exact posterior by information-form solve. */
export type Lot = { code: string; k: number; t0: number; w_true: number; cam: number; cam_sd: number; oven: number | null; drift: number };
export type Late = { t: number; y: number; sd: number; rho: number[] };
export type Cal = { a: number; b: number; frozen: boolean; reason?: string };
export type Est = { mean: number; sd: number; lo: number; hi: number };
const est = (mean: number, sd: number): Est => ({ mean, sd, lo: mean - 1.645 * sd, hi: mean + 1.645 * sd });

function solve(A: number[][], b: number[]): { x: number[]; inv: number[][] } {
  const n = b.length, M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  const inv = M.map((r) => r.slice(n));
  return { x: inv.map((r) => r.reduce((s, v, j) => s + v * b[j], 0)), inv };
}
/** Posterior over lot moisture. `useCam=false` gives the boiler-only posterior (weak prior N(prior, priorSd)). */
export function posterior(lots: Lot[], late: Late[], cal: Cal, opts: { useCam: boolean; prior?: number; priorSd?: number }): Est[] {
  const K = lots.length, P = Array.from({ length: K }, () => Array(K).fill(0)), h = Array(K).fill(0);
  for (let k = 0; k < K; k++) {
    if (opts.useCam) { const s = lots[k].cam_sd / cal.b, m = (lots[k].cam - cal.a) / cal.b; P[k][k] += 1 / (s * s); h[k] += m / (s * s); }
    const ps = opts.priorSd ?? 15, pm = opts.prior ?? 25; P[k][k] += 1 / (ps * ps); h[k] += pm / (ps * ps);
  }
  for (const o of late) {
    const rho = o.rho.slice(0, K), w = 1 / (o.sd * o.sd);
    for (let i = 0; i < K; i++) { if (!rho[i]) continue; h[i] += rho[i] * o.y * w; for (let j = 0; j < K; j++) if (rho[j]) P[i][j] += rho[i] * rho[j] * w; }
  }
  const { x, inv } = solve(P, h);
  return x.map((m, i) => est(m, Math.sqrt(Math.max(inv[i][i], 1e-9))));
}
/** Self-calibration: ridge regression of camera output on boiler-only means, pinned to (0,1), only for tight lots; guard vs oven. */
export function selfCalibrate(lots: Lot[], boilerOnly: Est[], prev: Cal, nConfirmed = lots.length, o = { sdMax: 2.5, ridge: 4, guardK: 3, capA: 8 }): Cal {
  const idx = lots.map((_, i) => i).filter((i) => i < nConfirmed && boilerOnly[i].sd < o.sdMax);
  for (const i of idx) { const L = lots[i]; if (L.oven != null && Math.abs(boilerOnly[i].mean - L.oven) > o.guardK * Math.max(boilerOnly[i].sd, 1))
    return { ...prev, frozen: true, reason: `boiler-only estimate disagrees with oven sample on ${L.code}` }; }
  if (prev.frozen || idx.length < 3) return prev;
  // exponentially weighted ridge regression (forgetting 0.85 per lot) of camera output on boiler-only means, pinned to (0,1)
  let sw = 0, sww = 0, sy = 0, swy = 0, s0 = 0; const last = lots.length - 1;
  for (const i of idx) { const q = Math.pow(0.85, last - i), w = boilerOnly[i].mean, y = lots[i].cam; s0 += q; sw += q * w; sww += q * w * w; sy += q * y; swy += q * w * y; }
  const r = o.ridge, A = [[s0 + r, sw], [sw, sww + 25 * r]], B = [sy, swy + 25 * r];
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  let a = (B[0] * A[1][1] - A[0][1] * B[1]) / det, b = (A[0][0] * B[1] - B[0] * A[1][0]) / det;
  a = Math.max(-o.capA, Math.min(o.capA, a)); b = Math.max(0.7, Math.min(1.3, b));
  return { a, b, frozen: false };
}
export type Step = { n: number; cal: Cal; camera: Est[]; boilerOnly: Est[]; fused: Est[] };
/** Online replay: after each lot completes, use lots seen so far and late observations up to that time. */
export function runOnline(lots: Lot[], late: Late[], tauMin = 22, spread = 20, biasBoiler = 0): Step[] {
  let cal: Cal = { a: 0, b: 1, frozen: false }; const out: Step[] = [];
  for (let n = 3; n <= lots.length; n++) {
    const L = lots.slice(0, n), tNow = lots[n - 1].t0 + tauMin + spread + 10;
    const obs = late.filter((o) => o.t <= tNow).map((o) => ({ ...o, y: o.y + biasBoiler }));
    const camera = L.map((l) => est((l.cam - cal.a) / cal.b, l.cam_sd / cal.b));
    const boilerOnly = posterior(L, obs, cal, { useCam: false });
    const nConf = L.filter((l) => l.t0 + tauMin + spread + 18 <= tNow).length;
    cal = selfCalibrate(L, boilerOnly, cal, nConf);
    const fused = posterior(L, obs, cal, { useCam: true });
    out.push({ n, cal, camera: L.map((l) => est((l.cam - cal.a) / cal.b, l.cam_sd / cal.b)), boilerOnly, fused });
  }
  return out;
}
