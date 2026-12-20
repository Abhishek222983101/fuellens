import { FUELS, efficiency, lhvAr } from "./fuelmodel";
import { check, DEFAULT_BAND, type State, type Band } from "./shield";
/** Slag risk from a documented PRIOR (not trained): logistic in ash, furnace temperature and fouling. Rises with each; reported as a relative risk. */
export function slagRisk(o: { ashDryPct: number; furnaceC: number; fouling: number }) {
  const z = -6.0 + 0.09 * (o.ashDryPct - 5) + 0.014 * (o.furnaceC - 850) + 2.2 * o.fouling;
  return 1 / (1 + Math.exp(-z));
}
/** Model-based planner: the O2 target that maximises heat-loss-method efficiency for the fused moisture, among targets the shield allows. Not reinforcement learning. */
export function planO2(wPct: number, st: State, fuel = "rice-husk-like", band: Band = DEFAULT_BAND) {
  let best: { o2: number; eff: number } | null = null;
  for (let o2 = band.o2Min; o2 <= band.o2Max + 1e-9; o2 += 0.1) {
    if (!check({ o2Target: o2, feedDeltaPct: 0 }, st, band).ok) continue;
    const eff = efficiency(FUELS[fuel], wPct / 100, o2).eff; if (!best || eff > best.eff) best = { o2: Math.round(o2 * 10) / 10, eff };
  }
  return best;
}
/** Blend two lots of the same fuel to reach a target moisture. Returns the share of lot 2 by mass, clipped to [0,1], and the resulting moisture and energy. */
export function blendForMoisture(w1: number, w2: number, target: number, fuel = "rice-husk-like") {
  if (w1 === w2) return { share2: 0, w: w1, lhv: lhvAr(FUELS[fuel], w1 / 100), reachable: Math.abs(w1 - target) < 0.05 };
  const x = Math.min(1, Math.max(0, (target - w1) / (w2 - w1))), w = w1 + x * (w2 - w1);
  return { share2: x, w, lhv: lhvAr(FUELS[fuel], w / 100), reachable: Math.abs(w - target) < 0.05 };
}
