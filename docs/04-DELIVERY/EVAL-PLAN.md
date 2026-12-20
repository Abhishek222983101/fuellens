---
doc: eval-plan
status: filled (protocol frozen before any test-set run)
last_updated: 2026-12-20
---
# FuelLens: evaluation plan ("how we prove it", with outside checks)
Principle: the model never grades itself. Truth = oven-dry moisture (IS 17655 / ISO 18134), simulator truth for simulated claims, the BEE heat-loss method for efficiency, an independent script for the passport. Hypotheses are written **before** results; misses are reported.

## 1. Hypotheses (targets, not results)
| # | Hypothesis | Metric | Outside check | If missed |
|---|---|---|---|---|
| H1a | Image-only moisture, **in-domain** | MAE ≤ 5 pts | oven-dry on held-out lots | report; fall back to dry/medium/wet classes |
| H1b | Image-only, **unseen source** | MAE ≤ 8 pts | held-out source | report as the honest generalisation number |
| H2 | Fused (vision + boiler) on emulator and simulated lots | MAE ≤ 3 pts; ≤ min(single) in ≥ 80% of lots | simulator truth; oven-dry for rig lots | report ablation, adjust claims |
| H3 | 90% intervals | hard coverage ≥ 88% (oven truths), soft coverage tracked separately | held-out lots | show coverage curve and ACI correction |
| H4 | Early flag lead time | wet lot flagged ≥ (τ − 60 s) before its effect reaches the boiler | emulator/twin timestamps | report |
| H5 | Slag-risk forecast (simulated) | AUROC ≥ 0.8; calibration slope 0.8–1.2 | simulator labels | report; label SIMULATED |
| H6 | Advisor efficiency in twin | +1 to +2 pts vs fixed excess-air operator; 0 shield violations | BEE indirect method in twin | report; do not claim field savings |
| H7 | Passport tamper detection | 100% of single-byte edits located at the exact event | independent verifier | fix |
| H8 | Self-calibration | after injected camera drift of 6 pts, error returns < 3 pts within N lots; guard freezes under a biased boiler | simulator | report |

## 2. Data and splits
Vision: WoodChip-MC (two sources: train on A+B-part, validate on B-part, **cross-source test = train A, test B** and vice versa), Feedstock Dataset (type only), BDHusk (type features), **FuelLens-IN-1** (own; lot-level split 60/20/20; test touched once). Response: twin episodes by seed (train seeds ≠ test seeds), parameter ranges held out for a "stress" test (delays and noise outside training range). Rig: emulator lots and oven lots as the calibration/test set. **No leakage:** images of one lot never straddle splits; augmentations only inside train; scalers fitted on train.

## 3. Protocol
1. Freeze this document and commit the hash before final runs. 2. Train 3 seeds per model. 3. Calibrate conformal on the calibration split only. 4. Run the test set once per release. 5. Record `run.json` (git hash, seeds, data hashes, library versions). 6. `eval.run` regenerates `ml/report.md` and `public/eval/*.json` from raw files. 7. Slides cite figures by file path.

## 4. Tables and figures to produce
| ID | Content |
|---|---|
| T1 | Moisture MAE/RMSE/R² by branch (vision, B-EKF, B-GBM, R-TCN [, NPE], fused), in-domain and cross-source, mean ± sd over seeds |
| T2 | Ablations: no vision · no boiler · no delay-awareness (τ=0) · no self-calibration · no ACI · no regime gate · with/without probe feature |
| T3 | Baselines: mean predictor, plain CNN, B-EKF, B-GBM, one time-series foundation model as late encoder (benchmark only) |
| T4 | Coverage, mean width, interval score, abstain rate by branch |
| T5 | Self-calibration drift/bias/guard experiments |
| T6 | Advisor in twin: efficiency, CO excursions, slag-hours vs rule baseline and IQL |
| T7 | Sim-to-rig gap: response model error on simulated vs emulator lots |
| T8 | Quality gate precision/recall on a hand-labelled frame set |
| F1 | Parity plot oven-dry vs estimate with 90% band and marginals |
| F2 | Coverage curve over time (hard and soft ledgers) |
| F3 | Confirm timeline example with oven marker |
| F4 | Efficiency vs moisture, twin vs reference table |
| F5 | Reliability/calibration heat-map by moisture bin × fuel type |
| F6 | Forest plot of per-lot intervals vs truth |

## 5. Statistics
Report mean ± sd across seeds; paired bootstrap (10,000 resamples) 95% CI for differences between branches; no p-value hunting; effect sizes in points of moisture. Label noise of the oven method (duplicate difference) is reported and treated as a floor on achievable error.

## 6. Honesty gates in CI
Fail the build if: a slide/figure source file is missing · a `run.json` has a dirty tree · any estimate type renders without an interval · a number on `/proofs` lacks a link · the test split was read before the freeze commit (hash check).

## 7. Reporting template (technical summary, ≤ 5 pages)
1 Problem and numbers · 2 Method (one diagram, formulas for fusion and conformal) · 3 Data and protocol · 4 Results (T1, T2, T4, F1, F2) · 5 Limits and what is simulated · 6 Business and next steps. Every number links to its figure or table id.
