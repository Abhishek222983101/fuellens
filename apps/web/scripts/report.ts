// Regenerates ml/report.md from the same code the app and tests use. Run: pnpm tsx apps/web/scripts/report.ts
import { writeFileSync } from "node:fs";
import sc from "../src/content/data/scenario.json";
import { runOnline, type Lot, type Late } from "../src/lib/core/fusion";
import { onlineAci } from "../src/lib/core/conformal";
import { FUELS, efficiency } from "../src/lib/core/fuelmodel";
const lots = sc.lots as Lot[], late = sc.late as Late[], st = runOnline(lots, late), f = st[st.length - 1];
const mae = (a: { mean: number }[], idx = a.map((_, i) => i)) => idx.reduce((s, i) => s + Math.abs(a[i].mean - lots[i].w_true), 0) / idx.length;
const drifted = lots.map((l, i) => i).filter((i) => lots[i].drift > 0);
const raw = lots.map((l) => ({ mean: l.cam }));
const aci = onlineAci(f.camera.map((c) => c.mean), lots.map((l) => l.w_true), 0.1, 0.03, 6);
const biased = runOnline(lots, late, 22, 20, 8), frozen = biased.find((s) => s.cal.frozen);
const e20 = efficiency(FUELS["rice-husk-like"], 0.2).eff, e40 = efficiency(FUELS["rice-husk-like"], 0.4).eff;
const t = (x: number) => x.toFixed(2);
writeFileSync(new URL("../../../ml/report.md", import.meta.url), `# Evaluation report (generated)
**Everything below is SIMULATED.** Seed ${sc.seed}, ${lots.length} lots, ${late.length} delayed boiler observations (transport delay ${sc.tau_min} min). No real plant, no oven data, no trained vision or response model.
The boiler observation is a stand-in (kernel-weighted truth + noise). Regenerate with \`pnpm exec tsx apps/web/scripts/report.ts\`.

## Moisture error (mean absolute, wet-basis points)
| Estimator | All lots | Drifted lots (${drifted.length}) |
|---|---|---|
| Camera, raw (drift +6 from lot 13) | ${t(mae(raw))} | ${t(mae(raw, drifted))} |
| Camera, self-corrected | ${t(mae(f.camera))} | ${t(mae(f.camera, drifted))} |
| Boiler-only (stand-in) | ${t(mae(f.boilerOnly))} | ${t(mae(f.boilerOnly, drifted))} |
| Fused | ${t(mae(f.fused))} | ${t(mae(f.fused, drifted))} |

Reading: the boiler channel is precise in this simulation, so boiler-only is slightly better than fused once it has spoken. The camera's value is arriving ~${sc.tau_min} min earlier and staying calibrated.

## Conformal (camera branch, split + ACI, target 90 %)
Coverage ${(aci.coverage * 100).toFixed(0)} % over ${aci.intervals.length} scored lots, mean width ${t(aci.meanWidth)} pts. Uses simulated truth as an oven stand-in: shows the method, not real coverage.

## Guard
With an 8-point boiler bias and oven samples present, calibration ${frozen ? `froze at step ${frozen.n}: ${frozen.cal.reason}` : "did NOT freeze (unexpected)"}.

## Fuel physics (rice-husk-like, O2 7 %, stack 160 C)
Efficiency 20 % moisture ${t(e20)} %, 40 % moisture ${t(e40)} % (${t(e20 - e40)} pts).

## Not evaluated
Vision model (not trained), learned response model (not trained), real-data coverage, hardware rig.
`);
console.log("report written");
