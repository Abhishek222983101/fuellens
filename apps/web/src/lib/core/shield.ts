/** Safety shield: rules outside every model. Advice that violates a band is refused and the rule is named. */
export type Band = { o2Min: number; o2Max: number; coMax: number; furnaceMax: number; pMin: number; pMax: number; maxO2Step: number; maxFeedStepPct: number };
export const DEFAULT_BAND: Band = { o2Min: 3.0, o2Max: 9.0, coMax: 400, furnaceMax: 950, pMin: 8, pMax: 11, maxO2Step: 1.0, maxFeedStepPct: 8 };
export type Advice = { o2Target: number; feedDeltaPct: number };
export type State = { o2: number; co: number; furnace: number; pressure: number; lateValid: boolean; widthPts: number };
export function check(a: Advice, s: State, b: Band = DEFAULT_BAND): { ok: boolean; violated: string[] } {
  const v: string[] = [];
  if (!Number.isFinite(a.o2Target) || !Number.isFinite(a.feedDeltaPct)) v.push("non-finite advice");
  if (a.o2Target < b.o2Min) v.push(`O2 target below ${b.o2Min}% (combustion safety)`);
  if (a.o2Target > b.o2Max) v.push(`O2 target above ${b.o2Max}% (efficiency)`);
  if (Math.abs(a.o2Target - s.o2) > b.maxO2Step) v.push(`O2 step larger than ${b.maxO2Step} pt`);
  if (Math.abs(a.feedDeltaPct) > b.maxFeedStepPct) v.push(`feed change larger than ${b.maxFeedStepPct}%`);
  if (s.co > b.coMax && a.o2Target < s.o2) v.push("CO above limit: air may not be reduced");
  if (s.furnace > b.furnaceMax && a.feedDeltaPct > 0) v.push("furnace temperature at limit: feed may not increase");
  if (s.pressure < b.pMin || s.pressure > b.pMax) v.push("steam pressure outside band: no advice");
  if (s.widthPts > 12) v.push("fuel estimate too uncertain (interval wider than 12 pts)");
  return { ok: v.length === 0, violated: v };
}
