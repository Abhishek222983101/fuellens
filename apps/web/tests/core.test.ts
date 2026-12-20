import { describe, it, expect } from "vitest";
import ref from "../src/content/data/reference.json";
import sc from "../src/content/data/scenario.json";
import { FUELS, efficiency, lhvAr, fuelSpend } from "../src/lib/core/fuelmodel";
import { runOnline, type Lot, type Late } from "../src/lib/core/fusion";
import { buildChain, verifyChain, canonical } from "../src/lib/core/passport";
import { check, DEFAULT_BAND } from "../src/lib/core/shield";
import { verify as verifyIndependent } from "../../../tools/verify.mjs";

const lots = sc.lots as Lot[], late = sc.late as Late[];

describe("fuel model parity with the Python reference (SIM-T1, ±0.5 pt)", () => {
  for (const [name, r] of Object.entries(ref as Record<string, { table: { w: number; lhv: number; eff: number }[] }>))
    it(name, () => { for (const row of r.table) { expect(Math.abs(efficiency(FUELS[name], row.w / 100).eff - row.eff)).toBeLessThan(0.05); expect(Math.abs(lhvAr(FUELS[name], row.w / 100) - row.lhv)).toBeLessThan(0.01); } });
  it("20→40% moisture costs ~7.6 pts on the rice-husk-like fuel", () => {
    const d = efficiency(FUELS["rice-husk-like"], 0.2).eff - efficiency(FUELS["rice-husk-like"], 0.4).eff; expect(d).toBeGreaterThan(7.4); expect(d).toBeLessThan(7.8); });
  it("ROI: 1% on a 10 TPH raw-residue boiler is ₹1.6 lakh, pellets ₹3.7 lakh", () => {
    expect(fuelSpend({ tph: 10, lhv: 12, eff: 0.75, priceRsKg: 2 }).lakhPerPct).toBeCloseTo(1.6, 1);
    expect(fuelSpend({ tph: 10, lhv: 16, eff: 0.8, priceRsKg: 6.5 }).lakhPerPct).toBeCloseTo(3.7, 1); });
});

describe("fusion, self-calibration and guard (SC-08, SC-10, SC-11)", () => {
  const steps = runOnline(lots, late); const last = steps[steps.length - 1];
  const mae = (e: { mean: number }[]) => e.reduce((s, v, i) => s + Math.abs(v.mean - lots[i].w_true), 0) / e.length;
  it("fused is far better than the camera alone and within 0.25 pt of boiler-only once the boiler has spoken (honest: boiler-only is precise in this simulation)", () => {
    const f = mae(last.fused), c = mae(last.camera), b = mae(last.boilerOnly); console.log("MAE camera/boiler/fused:", c.toFixed(2), b.toFixed(2), f.toFixed(2));
    expect(f).toBeLessThan(c - 1); expect(f).toBeLessThanOrEqual(b + 0.25);
    const win = last.fused.filter((v, i) => Math.abs(v.mean - lots[i].w_true) <= Math.abs(last.camera[i].mean - lots[i].w_true)).length / last.fused.length; expect(win).toBeGreaterThanOrEqual(0.7); });
  it("the camera's value is earliness: at loading time (before any boiler info) the calibrated camera beats the raw camera on drifted lots", () => {
    const early = steps.map((s) => ({ n: s.n, e: Math.abs(s.camera[s.n - 1].mean - lots[s.n - 1].w_true), raw: Math.abs(lots[s.n - 1].cam - lots[s.n - 1].w_true) })).filter((r) => r.n > 15);
    const m = (k: "e" | "raw") => early.reduce((s, r) => s + r[k], 0) / early.length; expect(m("e")).toBeLessThan(m("raw")); });
  it("camera drift of +6 pts is recovered (drifted lots corrected within 3 pts on average)", () => {
    const drifted = lots.map((l, i) => ({ l, i })).filter((x) => x.l.drift > 0 && x.i < last.camera.length);
    const raw = drifted.reduce((s, x) => s + Math.abs(x.l.cam - x.l.w_true), 0) / drifted.length;
    const corr = drifted.reduce((s, x) => s + Math.abs(last.camera[x.i].mean - x.l.w_true), 0) / drifted.length;
    expect(corr).toBeLessThan(raw); expect(corr).toBeLessThan(3.0); });
  it("90% intervals of the fused estimate cover most truths (model interval, not yet conformal)", () => {
    const cov = last.fused.filter((f, i) => lots[i].w_true >= f.lo && lots[i].w_true <= f.hi).length / last.fused.length; expect(cov).toBeGreaterThan(0.8); });
  it("guard freezes self-calibration when the boiler is biased against an oven sample", () => {
    const s = runOnline(lots, late, 22, 20, 8); expect(s.some((x) => x.cal.frozen)).toBe(true); });
});

describe("passport chain (SC-18..SC-20) and independent verifier", () => {
  const evs = [{ type: "received", ts: "2026-12-20T10:00:00Z", payload: { kg: 1200 } }, { type: "estimated", ts: "2026-12-20T10:01:00Z", payload: { w: [27, 31, 35], tag: "estimate" } }, { type: "boiler_confirmed", ts: "2026-12-20T10:23:00Z", payload: { w: 32.1 } }, { type: "closed", ts: "2026-12-20T11:00:00Z", payload: { mj: 9100.5 } }];
  it("intact chain verifies; independent script agrees", async () => {
    const c = await buildChain("LOT-T", evs); const r = await verifyChain("LOT-T", c); expect(r.ok).toBe(true); expect(verifyIndependent("LOT-T", c)).toEqual(r); });
  it("editing one byte breaks at exactly that event (both implementations)", async () => {
    const c = await buildChain("LOT-T", evs); const t = JSON.parse(JSON.stringify(c)); t[2].payload.w = 32.2;
    expect(await verifyChain("LOT-T", t)).toEqual({ ok: false, brokenAtSeq: 3 }); expect(verifyIndependent("LOT-T", t)).toEqual({ ok: false, brokenAtSeq: 3 }); });
  it("canonical JSON is key-order independent", () => { expect(canonical({ b: 1, a: [2, { d: 1, c: 2 }] })).toBe(canonical({ a: [2, { c: 2, d: 1 }], b: 1 })); });
});

describe("shield (SC-15, SC-16)", () => {
  const ok = { o2: 6.5, co: 120, furnace: 860, pressure: 9.5, lateValid: true, widthPts: 6 };
  it("accepts a small safe change, refuses O2 below the limit and names the rule", () => {
    expect(check({ o2Target: 6.0, feedDeltaPct: 2 }, ok).ok).toBe(true);
    const r = check({ o2Target: 2.5, feedDeltaPct: 0 }, { ...ok, o2: 3.2 }); expect(r.ok).toBe(false); expect(r.violated.join()).toContain("below"); });
  it("10,000 random trials: nothing outside a band is ever accepted", () => {
    let seed = 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296); let accepted = 0;
    for (let i = 0; i < 10000; i++) {
      const s = { o2: 2 + rnd() * 9, co: rnd() * 800, furnace: 700 + rnd() * 400, pressure: 6 + rnd() * 7, lateValid: true, widthPts: rnd() * 20 };
      const a = { o2Target: 1 + rnd() * 12, feedDeltaPct: (rnd() - 0.5) * 30 };
      if (check(a, s).ok) { accepted++; const b = DEFAULT_BAND;
        expect(a.o2Target).toBeGreaterThanOrEqual(b.o2Min); expect(a.o2Target).toBeLessThanOrEqual(b.o2Max); expect(Math.abs(a.o2Target - s.o2)).toBeLessThanOrEqual(b.maxO2Step);
        expect(Math.abs(a.feedDeltaPct)).toBeLessThanOrEqual(b.maxFeedStepPct); expect(s.pressure).toBeGreaterThanOrEqual(b.pMin); expect(s.pressure).toBeLessThanOrEqual(b.pMax); expect(s.widthPts).toBeLessThanOrEqual(12); } }
    expect(accepted).toBeGreaterThan(0); });
});
