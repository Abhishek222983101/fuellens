/** TS port of ml/reference/indirect_efficiency.py (BEE/ASME PTC 4 indirect method, Phyllis2 HHV/LHV). Illustrative compositions. */
export type Comp = { C: number; H: number; O: number; N: number; S: number; ash: number };
export const FUELS: Record<string, Comp> = {
  "rice-husk-like": { C: 38.0, H: 4.9, O: 36.5, N: 0.5, S: 0.1, ash: 20.0 },
  "wood-chip-like": { C: 50.0, H: 6.0, O: 43.0, N: 0.3, S: 0.02, ash: 0.68 },
};
const KCAL = 238.846;
export const hhvDry = (f: Comp) => 0.341 * f.C + 1.322 * f.H - 0.12 * f.O - 0.12 * f.N + 0.0686 * f.S - 0.0153 * f.ash;
export const lhvAr = (f: Comp, w: number) => (hhvDry(f) - 2.443 * 8.936 * (f.H / 100)) * (1 - w) - 2.443 * w;
export function efficiency(f: Comp, w: number, o2 = 7, tFlue = 160, tAmb = 30, rad = 1.5, unburnt = 1.0) {
  const k = 1 - w, gcv = hhvDry(f) * k * KCAL;
  const C = (f.C * k) / 100, H = (f.H * k) / 100, O = (f.O * k) / 100, N = (f.N * k) / 100, S = (f.S * k) / 100;
  const th = (11.6 * C * 100 + 34.8 * (H * 100 - (O * 100) / 8) + 4.35 * S * 100) / 100;
  const ea = o2 / (21 - o2), act = th * (1 + ea);
  const m = (C * 44) / 12 + N + act * 0.77 + (act - th) * 0.23, dt = tFlue - tAmb;
  const l1 = ((m * 0.24 * dt) / gcv) * 100, l2 = ((9 * H * (584 + 0.45 * dt)) / gcv) * 100, l3 = ((w * (584 + 0.45 * dt)) / gcv) * 100;
  return { gcv, l1, l2, l3, l4: rad, l5: unburnt, eff: 100 - (l1 + l2 + l3 + rad + unburnt) };
}
/** Fuel spend and value of a saving for a boiler (parametric; inputs are flagged ASSUMED in the UI). */
export function fuelSpend(o: { tph: number; steamPerTphYear?: number; lhv: number; eff: number; priceRsKg: number }) {
  const steam = o.tph * (o.steamPerTphYear ?? 2950), gjPerT = (2776 - 335) / 1000;
  const tFuel = (steam * gjPerT * 1000) / (o.eff * o.lhv) / 1000;
  const rs = tFuel * 1000 * o.priceRsKg;
  return { steamT: steam, fuelT: tFuel, rs, crore: rs / 1e7, lakhPerPct: rs * 0.01 / 1e5 };
}
