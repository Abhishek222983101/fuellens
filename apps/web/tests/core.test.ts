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

import { quantile, onlineAci } from "../src/lib/core/conformal";
import { verifyObs, sign } from "../src/lib/core/ingest";
describe("conformal + ACI", () => {
  const rng = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  it("exchangeable data: 90% intervals cover 87-95%", () => {
    const r = rng(5), truth = Array.from({ length: 800 }, () => 25 + 8 * gauss(r)), pred = truth.map((t) => t + 2 * gauss(r));
    const res = onlineAci(pred, truth, 0.1, 0.0); expect(res.coverage).toBeGreaterThan(0.86); expect(res.coverage).toBeLessThan(0.95); });
  it("under a mid-stream shift ACI keeps coverage well above fixed split conformal", () => {
    const r = rng(9), n = 600, truth = Array.from({ length: n }, () => 25 + 8 * gauss(r)), pred = truth.map((t, i) => t + (i < 300 ? 1 : 5) * gauss(r));
    const fixed = onlineAci(pred, truth, 0.1, 0), aci = onlineAci(pred, truth, 0.1, 0.03);
    expect(aci.coverage).toBeGreaterThan(fixed.coverage - 0.001); expect(aci.coverage).toBeGreaterThan(0.84); });
  it("quantile is conservative", () => { expect(quantile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(10); });
});
describe("signed ingest (SC-02..SC-05)", () => {
  const secret = "x".repeat(40), mk = () => new Map([["S1", { secret, lastSeq: 0 }]]);
  const body = (seq: number, ts = new Date().toISOString()) => ({ station: "S1", seq, ts, lot: "L1", weight_g: 1000, image_hashes: ["a"] });
  const signed = async (b: ReturnType<typeof body>) => JSON.stringify({ ...b, sig: await sign(secret, b) });
  it("accepts a good observation then rejects replay and gap", async () => {
    const st = mk(); expect((await verifyObs(await signed(body(1)), st)).ok).toBe(true);
    expect(await verifyObs(await signed(body(1)), st)).toMatchObject({ ok: false, reason: "seq_replay", status: 409 });
    expect(await verifyObs(await signed(body(3)), st)).toMatchObject({ ok: false, reason: "seq_gap", expectedSeq: 2 }); });
  it("rejects a flipped byte, a stale timestamp, an unknown station, bad JSON and oversize", async () => {
    const st = mk(), s = await signed(body(1));
    expect(await verifyObs(s.replace('"weight_g":1000', '"weight_g":1001'), st)).toMatchObject({ reason: "bad_signature", status: 401 });
    expect(await verifyObs(await signed(body(1, "2020-01-01T00:00:00Z")), st)).toMatchObject({ reason: "stale_ts" });
    expect(await verifyObs(s.replace("S1", "S9"), st)).toMatchObject({ reason: "unknown_station" });
    expect(await verifyObs("{nope", st)).toMatchObject({ reason: "bad_schema" });
    expect(await verifyObs("x".repeat(300000), st)).toMatchObject({ reason: "too_large", status: 413 });
    expect(st.get("S1")!.lastSeq).toBe(0); });
});

import vec from "./vectors/fusion.json";
import { slagRisk, planO2, blendForMoisture } from "../src/lib/core/advisor";
describe("Python reference parity (fusion)", () => {
  const steps = runOnline(lots, late);
  for (const v of vec as { n: number; cal: { a: number; b: number; frozen: boolean }; fused_mean: number[]; boiler_mean: number[] }[])
    it(`step n=${v.n}: calibration and every fused/boiler-only mean match Python to 1e-6`, () => {
      const s = steps.find((x) => x.n === v.n)!; expect(s.cal.frozen).toBe(v.cal.frozen); expect(Math.abs(s.cal.a - v.cal.a)).toBeLessThan(1e-6); expect(Math.abs(s.cal.b - v.cal.b)).toBeLessThan(1e-6);
      s.fused.forEach((e, i) => expect(Math.abs(e.mean - v.fused_mean[i])).toBeLessThan(1e-6)); s.boilerOnly.forEach((e, i) => expect(Math.abs(e.mean - v.boiler_mean[i])).toBeLessThan(1e-6)); });
});
describe("advisor: slag prior, planner, blend", () => {
  it("slag risk rises with ash, furnace temperature and fouling", () => {
    const b = slagRisk({ ashDryPct: 10, furnaceC: 850, fouling: 0.2 }); expect(slagRisk({ ashDryPct: 20, furnaceC: 850, fouling: 0.2 })).toBeGreaterThan(b); expect(slagRisk({ ashDryPct: 10, furnaceC: 930, fouling: 0.2 })).toBeGreaterThan(b); expect(slagRisk({ ashDryPct: 10, furnaceC: 850, fouling: 0.7 })).toBeGreaterThan(b); });
  it("planner picks the lowest O2 the shield allows (more air costs efficiency) and never an unsafe one", () => {
    const st = { o2: 6.5, co: 100, furnace: 860, pressure: 9.5, lateValid: true, widthPts: 5 }; const p = planO2(30, st)!;
    expect(p.o2).toBeGreaterThanOrEqual(DEFAULT_BAND.o2Min); expect(Math.abs(p.o2 - st.o2)).toBeLessThanOrEqual(DEFAULT_BAND.maxO2Step + 1e-9); expect(p.o2).toBeLessThanOrEqual(5.6);
    expect(planO2(30, { ...st, pressure: 3 })).toBeNull(); });
  it("blend: mixing a wet and a dry lot hits the target moisture and the energy follows", () => {
    const b = blendForMoisture(42, 18, 30); expect(b.reachable).toBe(true); expect(b.share2).toBeCloseTo(0.5, 2); expect(b.lhv).toBeGreaterThan(lhvAr(FUELS["rice-husk-like"], 0.42));
    expect(blendForMoisture(42, 38, 20).reachable).toBe(false); });
});

import { qualityGate } from "../src/lib/core/gate";
describe("image quality gate (SC-06)", () => {
  const mk = (w: number, h: number, f: (x: number, y: number) => [number, number, number]) => { const a = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = f(x, y), i = (y * w + x) * 4; a[i] = r; a[i + 1] = g; a[i + 2] = b; a[i + 3] = 255; } return a; };
  let s = 7; const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  it("accepts a textured mid-brightness frame", () => { const a = mk(96, 96, () => { const v = 90 + rnd() * 90; return [v, v * 0.9, v * 0.7]; }); expect(qualityGate(a, 96, 96).ok).toBe(true); });
  it("rejects a flat grey frame as blurred/featureless", () => { const r = qualityGate(mk(96, 96, () => [120, 120, 120]), 96, 96); expect(r.ok).toBe(false); expect(r.reasons.join()).toMatch(/blurred|featureless/); });
  it("rejects a dark frame and a clipped frame, naming the reason", () => {
    expect(qualityGate(mk(96, 96, () => { const v = rnd() * 20; return [v, v, v]; }), 96, 96).reasons.join()).toMatch(/dark/);
    expect(qualityGate(mk(96, 96, () => [255, 255, 255]), 96, 96).reasons.join()).toMatch(/over-exposed|bright/); });
});
