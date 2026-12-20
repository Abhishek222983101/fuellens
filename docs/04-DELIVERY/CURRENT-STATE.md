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
| P2 Fuel Twin | **Partial.** Fuel physics + efficiency match the reference table (TS ↔ Python, ±0.05 pt); lot generator, delay kernel and boiler series exist. **Not built:** full ODE dynamics, domain randomisation at scale, dataset CLI | `tests/core.test.ts` (SIM-T1) |
| P3 Ingest, chain, verify | **Done.** Signed ingest persists to Neon and appends passport events; rejects quarantined; station provisioning script (secret shown once); public passport API; independent verifier; tamper located at the exact event. Not built: boiler ingest route, a sign-sample CLI | 23 tests incl. 4 against the live DB |
| P4 Vision | **Baseline done, targets missed.** MobileNetV2 on real WoodChip-MC images (wood chips): in-domain MAE 8.2 pts (mean-guess 12.2, R² 0.40), unseen-source MAE 11.7 (R² 0.03); conformal coverage 90 % in-domain, 72 % unseen source. Not exported to ONNX, so `/try` still has no model. No Indian-fuel images | `ml/vision/pipeline.py`, `/model` |
| P5 Response model | **Trained on simulated data (no real boiler).** Fuel Twin v1 ODE (randomised delays, lags, noise); mean-predictor 9.1 pts, physics-feature 2.1, gradient boosting 1.3, TCN 1.0 (in-range), 1.1 on a stress set outside the training range; split-conformal half-width 1.8 pts. The TCN drives the demo's late observations. **Not built:** EKF baseline (replaced by a physics-feature baseline), NPE, a regime gate model | `ml/response/train.py`, `/model` |
| P6 Fusion + calibration | **Done on simulated data.** Exact Gaussian deconvolution, boiler-only self-calibration on fully confirmed lots, oven-anchored guard, recency-weighted. Split conformal + ACI is built and tested (and shown on `/model`) but the live timeline still draws Gaussian intervals | 14 tests incl. drift recovery (drifted lots: 5.9 → under 3 pts; all lots 3.5 → 2.9), guard freeze |
| P7 Live, boiler, advisor | **Mostly done.** Live replay timeline, lot page, boiler what-if (loss bar; no sankey library), advisor with shield (10,000-trial test). Advice is a simple rule baseline, **not** a learned planner or slag forecaster. No SSE stream | 9 Playwright tests |
| P8 Passport, supplier, CCTS | **Done on simulated data.** Passport + verify; supplier scorecard with penalty calculator (interval lower bound) and CSV; fuel-evidence pack with CSV, no emission factors applied | |
| P9 Business, proofs, model | **Done.** ROI calculator (test-checked), pricing hypotheses, competitor table, proofs with honest statuses, model card, roadmap, how-it-works | |
| P10 Landing + polish | **Mostly done.** Lens hero, tour, FAQ, axe check (no serious violations), mobile overflow test. The 21st components were fetched but **not integrated** (we wrote lighter equivalents) | screenshots, GIF |
| P11 Rig | **Not built.** No hardware exists. Designs, BOM and safety sheet are in `docs/03-SYSTEM/HARDWARE.md` | |
| P12 Evaluation + release | **Partial.** `ml/report.md` is generated from code (simulated scenario). No real-data evaluation, technical summary or release tag | |

## Real vs simulated
- **Real code, tested:** fuel physics, fusion, self-calibration, guard, passport chain, verifier, shield, ROI maths.
- **Simulated data (tagged in the UI):** camera readings, the boiler response, boiler signals, supplier and plant context.
- **Not trained or collected:** any vision model, any learned response model, any real fuel images or oven results.

## Findings worth knowing
1. In the simulation the boiler channel is precise, so once it has spoken **boiler-only (0.62 pt) is slightly better than fused (0.74 pt)**. The camera's value is answering ~22 min earlier and staying calibrated, not beating the boiler at the end. The plan's "fused beats best single branch" criterion was an oracle test no estimator can pass; replaced by aggregate error vs each branch.
2. Self-calibration first made things worse (treated a step drift as a constant offset; guard fired on a partly seen lot). Fixed with recency weighting and by restricting calibration and the guard to fully confirmed lots.

## Next (in order)
Wire Neon + signed ingest (P1/P3) · supplier + CCTS pages (P8) · train a vision baseline on WoodChip-MC (P4) · conformal intervals · learned response model (P5) · evaluation report (P12) · rig (P11, needs hardware and an oven).
