import sc from "@/content/data/scenario.json";
import { runOnline, type Lot, type Late, type Step } from "@/lib/core/fusion";
import { buildChain, type PEvent } from "@/lib/core/passport";

export const LOTS = sc.lots as Lot[];
export const LATE = sc.late as Late[];
export const SERIES = sc.series as { t: number; w_flame: number; eff: number; o2: number; steam: number; furnace: number }[];
export const STEPS: Step[] = runOnline(LOTS, LATE);
export const DEMO_LOT = "LOT-DEMO-0042"; // alias of simulated lot 15 (a wet lot after rain)
export const DEMO_INDEX = 14;
export const lotIndex = (code: string) => (code === DEMO_LOT ? DEMO_INDEX : Math.max(0, Math.min(LOTS.length - 1, parseInt(code.replace(/\D+/g, ""), 10) - 1 || 0)));
export const pct = (n: number, d = 1) => `${n.toFixed(d)} %`;

/** Passport events for a lot, assembled from the simulated scenario (every event carries its tag). */
export async function passportFor(code: string): Promise<PEvent[]> {
  const i = lotIndex(code), L = LOTS[i], fin = STEPS[STEPS.length - 1], s0 = STEPS[Math.min(STEPS.length - 1, Math.max(0, i - 2))];
  const ts = (min: number) => new Date(Date.UTC(2026, 11, 20, 4, 0, 0) + min * 60000).toISOString();
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const ev: { type: string; ts: string; payload: Record<string, unknown> }[] = [
    { type: "received", ts: ts(L.t0 - 3), payload: { net_kg: 1200 + (i % 5) * 140, supplier: "SUP-03", tag: "sim" } },
    { type: "imaged", ts: ts(L.t0 - 1), payload: { frames: 8, gate: "pass", tag: "sim" } },
    { type: "estimated", ts: ts(L.t0), payload: { moisture_pct: [r1(s0.camera[i]?.lo ?? L.cam - 4), r1(s0.camera[i]?.mean ?? L.cam), r1(s0.camera[i]?.hi ?? L.cam + 4)], kind: "estimate", method: "camera (simulated reading)" } },
    { type: "fed", ts: ts(L.t0 + 5), payload: { feed_min: 20 } },
    { type: "boiler_confirmed", ts: ts(L.t0 + 62), payload: { moisture_pct: [r1(fin.boilerOnly[i].lo), r1(fin.boilerOnly[i].mean), r1(fin.boilerOnly[i].hi)], method: "boiler-response model (TCN, trained on simulated episodes)", tag: "sim" } },
    { type: "calibrated", ts: ts(L.t0 + 64), payload: { alpha: r1(fin.cal.a), beta: Math.round(fin.cal.b * 100) / 100, frozen: fin.cal.frozen } },
  ];
  if (L.oven != null) ev.push({ type: "oven_sample", ts: ts(L.t0 + 240), payload: { moisture_pct: L.oven, standard: "IS 17655 (simulated sample)", tag: "sim" } });
  ev.push({ type: "closed", ts: ts(L.t0 + 70), payload: { fused_moisture_pct: [r1(fin.fused[i].lo), r1(fin.fused[i].mean), r1(fin.fused[i].hi)] } });
  return buildChain(code, ev);
}
