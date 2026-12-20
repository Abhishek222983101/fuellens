/** Split conformal intervals with Adaptive Conformal Inference (Gibbs & Candès 2021). Pure functions. */
export function quantile(scores: number[], level: number): number {
  if (!scores.length) return Infinity;
  const s = [...scores].sort((a, b) => a - b), k = Math.min(s.length - 1, Math.ceil((s.length + 1) * level) - 1);
  return s[Math.max(0, k)];
}
/** Online run: for each point after `warm`, interval = pred ± quantile(past |residuals|, 1 - alpha_t); alpha_t adapts by ACI. */
export function onlineAci(pred: number[], truth: number[], alpha = 0.1, gamma = 0.02, warm = 6) {
  const scores: number[] = [], out: { lo: number; hi: number; covered: boolean; alphaT: number }[] = []; let at = alpha;
  for (let i = 0; i < pred.length; i++) {
    if (i >= warm) {
      const lvl = Math.min(0.999, Math.max(0.5, 1 - at)), q = quantile(scores, lvl);
      const lo = pred[i] - q, hi = pred[i] + q, covered = truth[i] >= lo && truth[i] <= hi;
      out.push({ lo, hi, covered, alphaT: at }); at = at + gamma * (alpha - (covered ? 0 : 1));
    }
    scores.push(Math.abs(pred[i] - truth[i]));
  }
  const cov = out.length ? out.filter((o) => o.covered).length / out.length : NaN;
  return { intervals: out, coverage: cov, meanWidth: out.length ? out.reduce((s, o) => s + (o.hi - o.lo), 0) / out.length : NaN };
}
