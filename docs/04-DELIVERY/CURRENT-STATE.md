---
doc: current-state
status: living
last_updated: 2026-12-20
---
# Current state (20 Dec 2026): what is real, simulated, and not done
Token budget ran out mid-build, so the prototype is a **working vertical slice**, not all of P0–P12. This table is the truth; nothing below is marked done unless a test or the deployed site shows it.

| Phase | State | Evidence |
|---|---|---|
| P0 Repo, shell, deploy | **Done** | GitHub repo, Vercel project (root `apps/web`, Mumbai), env vars set, lint/typecheck/build green |
| P1 Data + seed | **Done.** Neon schema (append-only trigger on passport_events, quarantine, stations with AES-GCM-encrypted secrets, observations, oven samples), seed of 24 simulated lots with full passports | `apps/web/db/schema.ts`, `scripts/db.mts`, `tests/db.test.ts` (live DB) |
| P2 Fuel Twin | **Done (simulated).** Fuel physics (TS ↔ Python parity), Twin v1 ODE with randomised delays, lags, noise and a stress mode, lots and boiler series. One demo scenario rather than six; no 2,000-episode release | `ml/fuelsim/twin_v1.py`, `tests/core.test.ts` |
| P3 Ingest, chain, verify | **Done.** Signed ingest persists to Neon and appends passport events; rejects quarantined; station provisioning script (secret shown once); public passport API; independent verifier; tamper located at the exact event. Not built: boiler ingest route, a sign-sample CLI | 23 tests incl. 4 against the live DB |
| P4 Vision | **Baseline done, targets missed.** MobileNetV2 on real WoodChip-MC images: in-domain MAE 8.2 pts (mean-guess 12.2), unseen source 11.7; conformal 90 % / 72 %. Exported to ONNX (parity 7e-8) and running in-browser on `/try` with a tested quality gate. No Indian-fuel images; single-view regression only (no type head, no CQR) | `ml/vision/*`, `/try`, `/model` |
| P5 Response model | **Trained on simulated data (no real boiler).** Fuel Twin v1 ODE (randomised delays, lags, noise); mean-predictor 9.1 pts, physics-feature 2.1, gradient boosting 1.3, TCN 1.0 (in-range), 1.1 on a stress set outside the training range; split-conformal half-width 1.8 pts. The TCN drives the demo's late observations. **Not built:** EKF baseline (replaced by a physics-feature baseline), NPE, a regime gate model | `ml/response/train.py`, `/model` |
| P6 Fusion + calibration | **Done on simulated data.** TypeScript engine + Python reference with parity vectors (1e-6); self-calibration, guard, ACI; ablations | tests, `ml/fusion_ref/fusion.py`, `/model` |
| P7 Live, boiler, advisor | **Done, with stated limits.** Live replay + SSE stream, lot, what-if (stacked loss bar, not a sankey library), shield (10,000 trials), heat-loss-model O₂ planner (not RL), slag **prior** (not trained), blend advisor | e2e + unit tests |
| P8 Passport, supplier, CCTS | **Done on simulated data.** Passport + verify; supplier scorecard with penalty calculator (interval lower bound) and CSV; fuel-evidence pack with CSV, no emission factors applied | |
| P9 Business, proofs, model | **Done.** ROI calculator (test-checked), pricing hypotheses, competitor table, proofs with honest statuses, model card, roadmap, how-it-works | |
| P10 Landing + polish | **Done except 21st integration.** Lens landing, tour, FAQ, axe check, mobile overflow test, in-browser model. 5 of the 24 fetched 21st components are integrated (Lens reveal, Gauge, Data Stream, Milestone Timeline, Comparison table); the rest were not used | screenshots, GIF |
| P11 Rig | **Software only.** Emulator safety logic in C++ with native tests (in CI), station simulator that posts signed readings, provisioning tool. **No hardware exists**: nothing flashed, no oven dataset, no safety sheet run on a rig | `firmware/`, `tools/station-sim.mjs` |
| P12 Evaluation + release | **Done on the data we have.** Frozen protocol, generated results with ablations and a measured-or-not-met line for every hypothesis ([EVAL-RESULTS.md](EVAL-RESULTS.md)), technical summary. No real-plant or Indian-fuel evaluation; no rehearsals; no release tag | `ml/report.md`, `docs/TECHNICAL-SUMMARY.md` |

## Real vs simulated
- **Real code, tested:** fuel physics, fusion, self-calibration, guard, passport chain, verifier, shield, ROI maths.
- **Simulated data (tagged in the UI):** camera readings, the boiler response, boiler signals, supplier and plant context.
- **Not trained or collected:** any vision model, any learned response model, any real fuel images or oven results.

## Findings worth knowing
1. In the simulation the boiler channel is precise, so once it has spoken **boiler-only (0.62 pt) is slightly better than fused (0.74 pt)**. The camera's value is answering ~22 min earlier and staying calibrated, not beating the boiler at the end. The plan's "fused beats best single branch" criterion was an oracle test no estimator can pass; replaced by aggregate error vs each branch.
2. Self-calibration first made things worse (treated a step drift as a constant offset; guard fired on a partly seen lot). Fixed with recency weighting and by restricting calibration and the guard to fully confirmed lots.

## Next (in order)
Wire Neon + signed ingest (P1/P3) · supplier + CCTS pages (P8) · train a vision baseline on WoodChip-MC (P4) · conformal intervals · learned response model (P5) · evaluation report (P12) · rig (P11, needs hardware and an oven).
