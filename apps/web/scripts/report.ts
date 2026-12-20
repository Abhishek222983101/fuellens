// Regenerates ml/report.md from the same code the app and tests use. Run: pnpm tsx apps/web/scripts/report.ts
import { writeFileSync } from "node:fs";
import { planO2 } from "../src/lib/core/advisor";
import { lhvAr } from "../src/lib/core/fuelmodel";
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
const require_report = `# Evaluation report (generated)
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
`;

// ---- ablations ----
const boxRho = (tOff: number) => late.map((o) => { const r: number[] = lots.map((l) => (l.t0 <= o.t - tOff && o.t - tOff < l.t0 + 20 ? 1 : 0)); const s = r.reduce((a, b) => a + b, 0) || 1; return { ...o, rho: r.map((x) => x / s) }; });
const variants: [string, ReturnType<typeof runOnline>][] = [["Full system", st], ["No self-calibration", runOnline(lots, late, 22, 20, 0, false)], ["Delay-unaware (kernel assumes 0 min delay)", runOnline(lots, boxRho(0), 22, 20)]];
const abl = variants.map(([n, s]) => { const x = s[s.length - 1]; return { variant: n, fused_all: mae(x.fused), fused_drifted: mae(x.fused, drifted), camera_all: mae(x.camera), camera_drifted: mae(x.camera, drifted) }; });
abl.push({ variant: "No boiler (raw camera only)", fused_all: mae(raw), fused_drifted: mae(raw, drifted), camera_all: mae(raw), camera_drifted: mae(raw, drifted) });
abl.push({ variant: "No camera (boiler-only)", fused_all: mae(f.boilerOnly), fused_drifted: mae(f.boilerOnly, drifted), camera_all: NaN, camera_drifted: NaN });
writeFileSync(new URL("../src/content/data/ablation.json", import.meta.url), JSON.stringify(abl.map((a) => ({ ...a, camera_all: Number.isFinite(a.camera_all) ? a.camera_all : null, camera_drifted: Number.isFinite(a.camera_drifted) ? a.camera_drifted : null })), null, 1));
const w0 = f.fused.map((e) => e.mean), effGain = w0.reduce((s, w) => { const st0 = { o2: 6.5, co: 100, furnace: 860, pressure: 9.5, lateValid: true, widthPts: 5 }; const p = planO2(w, st0); const b = efficiency(FUELS["rice-husk-like"], w / 100, 6.5).eff; return s + (p ? p.eff - b : 0); }, 0) / w0.length;
const H = [["H1a image-only moisture, in-domain, error <= 5 pts", `${t(V.in_domain_test.mae)} pts`, V.in_domain_test.mae <= 5 ? "MET" : "NOT MET"], ["H1b unseen source, error <= 8 pts", `${t(V.cross_source_test.mae)} pts`, V.cross_source_test.mae <= 8 ? "MET" : "NOT MET"], ["H2 fused error <= 3 pts and below camera-only (simulated)", `${t(mae(f.fused))} vs camera ${t(mae(f.camera))}`, mae(f.fused) <= 3 && mae(f.fused) < mae(f.camera) ? "MET (simulated)" : "NOT MET"], ["H3a conformal coverage >= 88 %, in-domain (real images)", `${(V.coverage_in_domain * 100).toFixed(0)} %`, V.coverage_in_domain >= 0.88 ? "MET" : "NOT MET"], ["H3b conformal coverage >= 88 %, unseen source", `${(V.coverage_cross_source * 100).toFixed(0)} %`, V.coverage_cross_source >= 0.88 ? "MET" : "NOT MET"], ["H3c ACI coverage on simulated camera stream", `${(aci.coverage * 100).toFixed(0)} %`, aci.coverage >= 0.88 ? "MET (simulated)" : "NOT MET"], ["H4 early answer before the boiler can confirm", `camera answers at loading; boiler about ${sc.tau_min} min later`, "BY CONSTRUCTION (simulated)"], ["H5 slag-risk forecast AUROC >= 0.8", "no trained forecaster (documented prior only)", "NOT EVALUATED"], ["H6 planner efficiency gain over fixed O2 6.5 % (model-internal)", `+${effGain.toFixed(2)} pts`, "MODEL-INTERNAL: planner and score share one heat-loss model; not evidence of real savings"], ["H7 any edit to a passport is located at its exact event", "tested in browser and independent script, and on stored chains", "MET"], ["H8 camera drift recovered; biased boiler freezes calibration", `drifted-lot error ${t(mae(raw, drifted))} -> ${t(mae(f.camera, drifted))}; guard froze`, frozen ? "MET (simulated)" : "NOT MET"]];
const table = H.map((h) => `| ${h[0]} | ${h[1]} | ${h[2]} |`).join("\n"), ablT = abl.map((a) => `| ${a.variant} | ${t(a.fused_all)} | ${t(a.fused_drifted)} |`).join("\n");
const frozenDoc = `# Evaluation result (generated, protocol frozen before this run)\n_Generated by apps/web/scripts/report.ts from the same code the app uses. Splits: vision by container and by source; response by episode seed; fusion on one simulated scenario (seed ${sc.seed}). The vision test sets were scored once per release._\n\n## Hypotheses\n| Hypothesis | Measured | Result |\n|---|---|---|\n${table}\n\n## Fusion ablations (simulated scenario; error in moisture points, final step)\n| Variant | all lots | drifted lots |\n|---|---|---|\n${ablT}\n\n## Honest limits\nVision: wood chips only, 8 epochs, untuned. Response models and fusion: simulated data only, a twin cleaner than a plant. No Indian-fuel images, no real boiler data, no hardware rig. The wide gaps between simulated and real performance are the main risk and the reason the next step is a plant pilot.\n`;
writeFileSync(new URL("../../../docs/04-DELIVERY/EVAL-RESULTS.md", import.meta.url), frozenDoc);
writeFileSync(new URL("../../../ml/report.md", import.meta.url), require_report + "\n" + frozenDoc.split("\n").slice(3).join("\n"));
console.log("report written");
