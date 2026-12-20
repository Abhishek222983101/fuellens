// Regenerates ml/report.md from the same code the app and tests use. Run: pnpm tsx apps/web/scripts/report.ts
import { writeFileSync } from "node:fs";
import sc from "../src/content/data/scenario.json";
import { runOnline, type Lot, type Late } from "../src/lib/core/fusion";
import { onlineAci } from "../src/lib/core/conformal";
import V from "../src/content/data/vision.json";
import R from "../src/content/data/response.json";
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
The late (boiler) observation is the learned model's output on a twin episode (true delay 20 min vs 22 assumed by the fusion kernel). Regenerate with \`pnpm exec tsx apps/web/scripts/report.ts\`.

## Moisture error (mean absolute, wet-basis points)
| Estimator | All lots | Drifted lots (${drifted.length}) |
|---|---|---|
| Camera, raw (drift +6 from lot 13) | ${t(mae(raw))} | ${t(mae(raw, drifted))} |
| Camera, self-corrected | ${t(mae(f.camera))} | ${t(mae(f.camera, drifted))} |
| Boiler-only (learned) | ${t(mae(f.boilerOnly))} | ${t(mae(f.boilerOnly, drifted))} |
| Fused | ${t(mae(f.fused))} | ${t(mae(f.fused, drifted))} |

Reading: the boiler channel is precise in this simulation, so boiler-only is slightly better than fused once it has spoken. The camera's value is arriving ~${sc.tau_min} min earlier and staying calibrated.

## Conformal (camera branch, split + ACI, target 90 %)
Coverage ${(aci.coverage * 100).toFixed(0)} % over ${aci.intervals.length} scored lots, mean width ${t(aci.meanWidth)} pts. Uses simulated truth as an oven stand-in: shows the method, not real coverage.

## Guard
With an 8-point boiler bias and oven samples present, calibration ${frozen ? `froze at step ${frozen.n}: ${frozen.cal.reason}` : "did NOT freeze (unexpected)"}.

## Fuel physics (rice-husk-like, O2 7 %, stack 160 C)
Efficiency 20 % moisture ${t(e20)} %, 40 % moisture ${t(e40)} % (${t(e20 - e40)} pts).

## Vision baseline (REAL images, wood chips)\nWoodChip-MC, MobileNetV2, ${V.epochs} epochs on CPU, split by container, source ${V.held_out_source} held out.\n| | MAE (pts) | R² | n |\n|---|---|---|---|\n| In-domain test | ${t(V.in_domain_test.mae)} | ${t(V.in_domain_test.r2)} | ${V.in_domain_test.n} |\n| Unseen source | ${t(V.cross_source_test.mae)} | ${t(V.cross_source_test.r2)} | ${V.cross_source_test.n} |\n| Guess the mean (in-domain) | ${t(V.mean_predictor_mae_in_domain)} | | |\n\nConformal 90 % half-width ${t(V.conformal_halfwidth_pts_90)} pts; coverage in-domain ${(V.coverage_in_domain * 100).toFixed(0)} %, unseen source ${(V.coverage_cross_source * 100).toFixed(0)} %. Targets (5 / 8 pts) NOT met. ${V.scope_note}.\n\n## Learned boiler-response models (SIMULATED episodes)\n| Model | in-range MAE | stress MAE | coverage in / stress |\n|---|---|---|---|\n${Object.entries(R.models).map(([k, m]) => `| ${k}${k === R.best ? " (used)" : ""} | ${t(m.in_range.mae)} | ${t(m.stress.mae)} | ${(m.in_range.coverage90 * 100).toFixed(0)} % / ${(m.stress.coverage90 * 100).toFixed(0)} % |`).join("\\n")}\n\n${R.note}\n\n## Not evaluated\nReal-plant response, any Indian-fuel images (none), hardware rig.
`);
console.log("report written");
