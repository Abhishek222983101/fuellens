/** Image quality gate: rejects blurred, dark or saturated frames and says why. Thresholds are ASSUMED starting points (tune on the rig). Pure function on RGBA pixels. */
export type Gate = { ok: boolean; reasons: string[]; metrics: { sharpness: number; meanGray: number; saturatedFrac: number } };
export const GATE = { minSharpness: 25, minMean: 40, maxMean: 225, maxSaturated: 0.2 };
export function qualityGate(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number): Gate {
  const g = new Float32Array(w * h); let sum = 0, sat = 0;
  for (let i = 0; i < w * h; i++) { const r = rgba[i * 4], gg = rgba[i * 4 + 1], b = rgba[i * 4 + 2]; g[i] = 0.299 * r + 0.587 * gg + 0.114 * b; sum += g[i]; if (r >= 250 || gg >= 250 || b >= 250) sat++; }
  let lm = 0, lv = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; n++; const d = l - lm; lm += d / n; lv += d * (l - lm); }
  const m = { sharpness: n > 1 ? lv / (n - 1) : 0, meanGray: sum / (w * h), saturatedFrac: sat / (w * h) }, reasons: string[] = [];
  if (m.sharpness < GATE.minSharpness) reasons.push("too blurred or featureless (sharpness " + m.sharpness.toFixed(0) + " < " + GATE.minSharpness + ")");
  if (m.meanGray < GATE.minMean) reasons.push("too dark"); if (m.meanGray > GATE.maxMean) reasons.push("too bright");
  if (m.saturatedFrac > GATE.maxSaturated) reasons.push("over-exposed (" + (m.saturatedFrac * 100).toFixed(0) + " % of pixels clipped)");
  return { ok: reasons.length === 0, reasons, metrics: m };
}
