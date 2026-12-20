---
doc: ml-architecture
status: filled (design; numbers are targets until measured)
last_updated: 2026-12-20
---
# FuelLens: machine-learning architecture
This is the document that must survive an ML-literate jury. Sources: `RESEARCH.md` (F-ids). Evaluation: `04-DELIVERY/EVAL-PLAN.md`. Twin: `SIMULATOR-SPEC.md`.

## 1. Problem formulation
Per **fuel lot** k (a delivery or hopper load, one tray sample per sampling plan) the latent state is
`z_k = (type f_k, moisture w_k [wet basis], ash a_k [dry basis], dry-basis HHV h_k)`.
Derived: `LHV_ar = h(1−w) − 2.443·(8.936·H_dry·(1−w) + w)` (Phyllis2 formulas, F-33; H from type prior) and energy per kg. We never claim to measure `a` or `h`; they are type-prior-driven estimates with wide intervals (§4.3). **Moisture is the headline variable** because it is physical, standard-measurable (IS 17655), and dominates energy per kg (F-09).
Two sensors of `w_k`:
- **Early (vision/station):** observed at feed time `t_k`.
- **Late (boiler):** the boiler's transient reflects lots that are *in the flame zone now*, i.e. a delayed, smeared functional of past `w` (§5).
Goal: the posterior `p(z_k | early, late, anchors)` with **calibrated, drift-adaptive intervals**, an **abstain** rule, and an online **calibration state** for the camera.

## 2. Pipeline at a glance
```
 images ─► quality gate ─► VISION NET ─► (type, w_v, ash proxy) ± CQR interval ─┐
 weight, probe ───────────────────────────────────────────────────────────────┤ early obs
                                                                              ▼
 boiler window ─► regime gate ─► RESPONSE NET (+ EKF baseline) ─► ŵ_r ± sd ──► FUSION (Bayesian deconvolution
                                                                               with camera priors, delay τ)
 oven anchors ───────────────────────────────────────────────────────────────► CALIBRATION STATE (α, β) + ACI
                                                                               ▼
                                              fused z_k ± interval ─► ABSTAIN? ─► ADVISOR (shield outside)
```

## 3. Data
| Set | Use | Size / licence | Notes |
|---|---|---|---|
| **WoodChip-MC** (F-22) | vision pre-training and baseline; cross-source test | 1,600 images, 2 sources, 10 levels, oven labels; Zenodo (check licence) | wood chips, not husk: domain gap expected |
| **Kaggle "Feedstock Dataset"** (F-23) | fuel-type classification of Indian residues | ~441 MB, 10 classes; **licence unknown, Q-09** | do not redistribute; use for research training only until checked |
| BDHusk (F-23) | extra husk imagery, type features | 2,400 images, CC BY-4.0 | husk species, feed-grade |
| **FuelLens-IN-1 (ours)** | the real test: Indian residues with oven-dry labels | target 5 fuels × 4–5 moisture levels × ≥ 20 trays × 8 shuffled views ≈ 4,000 images (≥ 500 lots' worth of views) | collected W1–W10; IS 17655 simplified method, duplicates on 10% |
| **Phyllis2 + SSS-NIBE** (F-23) | fuel property priors (C,H,O,N,S, ash, HHV, alkali), Indian agro residues | ~3,000 records; open | basis for the twin and the type priors |
| **Fuel Twin** (SIMULATOR-SPEC) | response-model training, fusion tests, world model | unlimited, seeded | domain-randomised; labelled SIMULATED |
| **Emulator + oven lots** | misspecification check and calibration set (RoPE-style, F-31) | from week 9 | the only "real physical response" we have |
| Public boiler data (Scientific Data coal boiler set, HAI) | sanity checks of the response encoder on real boiler noise | open | coal, not biomass: used only for robustness, never for fuel claims |
Split rules (MLR-01): by **lot** and by **source**; test sets are touched once per release; a separate cross-source test is reported.

## 4. Vision branch (early)
### 4.1 Model
Backbone **MobileNetV2** (ImageNet-pretrained; transfer learning gave R² 0.90 / RMSE 5.92 pts on wood chips, F-22). Multi-view: 8 images → shared backbone → mean + attention pooling → heads:
- **type** (softmax over closed set + "other"),
- **moisture** via **quantile heads** (τ = 0.05, 0.5, 0.95) for CQR,
- **ash proxy** (dry-basis ash, weak labels from type priors; flagged "proxy").
Loss: `CE + pinball(τ) + 0.1·L1(median)`; label smoothing for type. Stretch: ViT-small (MoistViT reached 91–93% class accuracy). Export to ONNX; int8 post-training quantisation; check accuracy drop < 0.5 pt.
### 4.2 Robustness (the real difficulty)
Source shift is the main risk (F-22: 57% → 80% with adaptation). Measures: strong photometric augmentation; fixed LED rig and white-balance card in every frame; per-source BatchNorm statistics adaptation at deployment; texture-feature branch (GLCM/LBP/Gabor, AdaptMoist idea) as an auxiliary input; **shuffle-and-re-image** to see sub-surface material (MoistNet protocol). Foreign-object and empty-tray detection in the quality gate.
### 4.3 Honest limits
Surface imaging cannot see the pile's core. Ash and alkali are not visible; only type and texture proxies. Species mix in one tray reduces accuracy. These are reported, not hidden.
### 4.4 Training recipe (initial; tune in P4)
Adam, lr 3e-4 head / 3e-5 backbone, cosine decay, 25 epochs, batch 32, mixed precision; early stop on lot-level validation; 3 seeds. Compute: a free Colab/Kaggle T4 is enough (minutes per run, `[ASSUMED]` until measured).

## 5. Boiler-response branch (late)
### 5.1 What the boiler actually reveals
Following Kortela & Jämsä-Jounela (F-18) the boiler's **combustion power** is estimated from oxygen consumption and air flow; comparing it to the steam-side energy gain and to the fuel feed rate reveals the energy released per kg fed, hence a moisture-driven energy shortfall. Their delay figures (F-20): ≈ 22 min between feed moisture and evaporation, a 380 s time constant, furnace temperature 16 min later. Delays in small Indian boilers are `[UNKNOWN]`; the twin randomises them over 60–1,500 s.
### 5.2 Three estimators, deliberately compared
| ID | Estimator | Role |
|---|---|---|
| **B-EKF** | physics-based combustion-power + EKF on fuel state (Kortela/Zemann style) | strong, interpretable baseline; must be beaten or matched |
| **B-GBM** | gradient boosting on engineered window features (ΔO₂, ΔT_f, steam-per-feed, ratios) | tabular baseline |
| **R-TCN** | temporal convolutional encoder → (a) regression head with CQR, (b) **NPE** head via `sbi` (normalizing flow) giving a full posterior over `(w, h)` | the learned late branch |
Input window: 20–60 min of 1 s–10 s series: O₂, steam flow, steam pressure/temperature, stack and furnace temperature, feed command, FD/ID fan, load. Output: `ŵ_r(t)`, sd, and a **regime validity** flag.
### 5.3 Training and misspecification
Train on **domain-randomised** Fuel Twin runs (delays, time constants, sensor bias/noise, fouling level, load profiles, fuel mix). Because the twin is misspecified, apply a **calibration-set correction** (RoPE-style, F-31): evaluate on the hot-water emulator and on lots with oven truth; learn a small correction of the posterior and report the sim-to-rig gap. No claim about real boilers is made without a plant pilot (H1).
### 5.4 Regime gate
`valid` only if: load within ±10% of its 10-min median; no soot-blow/startup flag; O₂ within instrument range; steam flow > 30% of rating. During invalid regimes the late branch emits "no information" (infinite variance), which the filter handles correctly. The gate is a unit-tested rule set, not a model.

## 6. Uncertainty: conformal with drift adaptation
- **Early branch:** CQR (F-29) on a calibration set of **lots with oven truth** (by lot, not by image). Coverage target 90%.
- **Late branch:** CQR on simulated lots + the emulator calibration set.
- **Fused:** the same CQR recipe on lots where fused predictions and oven truth coexist; online **ACI**: `α_{t+1} = α_t + γ(α − err_t)`, `γ ≈ 0.005` start (F-29), updated at each oven anchor.
- **Sparse truth problem:** oven anchors are rare (about weekly). We therefore track **two coverage ledgers**: *hard* (oven truths only) and *soft* (boiler-only posterior as a noisy proxy, flagged as proxy). The UI shows both, never merges them.
- **Abstain:** if the fused 90% interval is wider than `w_max` (default 12 pts) or the quality gate fails, the lot is marked "needs oven sample" and no moisture number is shown.
Metrics: coverage, mean interval width, abstain rate, interval score. Library: MAPIE (BSD) for CQR/ACI, own code for the online state; both unit-tested against synthetic exchangeable data (coverage within ±2 pts).

## 7. Fusion and self-calibration (the core contribution)
### 7.1 Observation models
- **Camera:** `y_v,k = α + β·w_k + ε_v,k`, `ε ~ N(0, σ_v,k²)`, with `σ_v` from the CQR width (`σ = width/(2·1.645)`); calibration state `c = (α, β)`, prior `(0, 1)`.
- **Boiler:** the response model reports `ŵ_r(t)`, the moisture of fuel *currently evaporating*. With residence kernel `ρ_k(t) = P(fuel of lot k is in the flame zone at t)` (transport delay `τ`, drying/dispersion lag), `ŵ_r(t) = Σ_k ρ_k(t)·w_k + ε_r(t)` with `Σ_k ρ_k(t) = 1` over lots present, `ε_r ~ N(0, σ_r²)`.
### 7.2 Exact solution
Stack lots in a window: `w = (w_1…w_K)`. Prior from the camera (corrected by `c`) and type: `w ~ N(μ_v, Σ_v)`. Boiler measurements `y_r = R w + ε_r` are **linear** in `w` with known `R` (kernel matrix). The posterior is Gaussian (Bayesian linear regression = Kalman update), computed in closed form. This is an **augmented-state Kalman filter with fixed lag** in the sense of Challa et al. (F-30): early measurements are immediate, late measurements arrive delayed and update past lots. `τ` is unknown: marginalise over a grid (likelihood-weighted) or estimate by cross-correlation on steady lots; report the posterior of `τ` as a diagnostic.
Non-Gaussian cases (heavy-tailed outliers, regime gating) use a particle approximation (Rao–Blackwellised, F-30) in the research notebook; the product keeps the Gaussian solution with a Student-t robust loss.
### 7.3 Self-calibration (boiler recalibrates the camera)
For lots whose **boiler-only** posterior is tight (sd < σ_cal) and whose regime was valid, regress the boiler-only mean on the camera output to update `(α, β)` by recursive least squares with forgetting `λ = 0.99`, with a prior pinning `(α, β)` near `(0, 1)`. Rules:
1. **Use boiler-only posteriors, not fused ones**, to avoid circular reinforcement.
2. **Adapt only bias and scale**, never image features or network weights.
3. **Oven anchors reset and override**: at an anchor, set the state by exact regression on the last M truths; if the boiler-only estimate disagrees with an anchor by more than `k·σ` (k = 3), **freeze** self-calibration and raise an alert (confirmation-bias guard, FR-43).
4. Limit step size and cap `|α| ≤ 8 pts`, `β ∈ [0.7, 1.3]`.
5. Log every update as a passport event (`calibrated`) with inputs and the old and new state.
### 7.4 Why this is not circular and not trivial
The boiler measurement and the camera measure *different physics* at *different times* and share only the latent `w`; their errors are independent to first order. The exception, a boiler-side bias common to all lots (e.g. O₂ probe drift), is observable as a persistent offset against oven anchors; the guard catches it. The two-sensor structure is what lets the cheap camera stay calibrated without a lab.
**Claim wording:** "we found no published combination of an early vision estimate with a delayed boiler-response estimate in a delay-aware filter, with the boiler recalibrating the camera" (search Dec 2026).

## 8. Advisor
### 8.1 Slag / fouling risk
Features: fuel type probabilities, estimated ash, alkali-index prior by type (from Phyllis2 ranges), furnace temperature and its margin to an ash-softening prior by type `[ASSUMED priors, flagged]`, fouling state (EKF on heat-transfer deviation, F-24-style), load. Model: calibrated logistic/GBM with monotonic constraints; output `P(slag event within H hours)` with reasons. Trained and evaluated on **simulator labels only** in the prototype (SIMULATED).
### 8.2 Air and feed advice
`ensemble world model` (5 probabilistic MLP/GRU, one-step dynamics of O₂, furnace T, steam, CO proxy, efficiency proxy, conditioned on the fused fuel state sample `z ~ posterior`) + **CEM planning** over a 15-step horizon with disagreement penalty (MOPO-style) and **projection through the shield**. Baselines: fixed O₂ table; PI-style rule; **IQL/CQL** offline RL (d3rlpy; check licence and API when used) trained on logged simulator data. Evaluation by the BEE indirect-method efficiency in the twin, CO excursion count and slag-hours.
### 8.3 Safety shield (outside the ML)
Rule set in `packages/shield` (TypeScript, also Python port with the same JSON test vectors): min O₂ ≥ site minimum, max CO, furnace-temperature margin, steam-pressure band, rate-of-change limits, no advice when the late estimate is gated or the fused interval is wide. Property-based tests assert: no advice outside bounds for any model output. Advice is **advisory**, shown with reason, interval, and model version.
### 8.4 Blend advisor
Closed form: for two lots with masses `m1, m2`, moisture `w1, w2`, dry LHV `h1, h2`, choose `r = m2/(m1+m2)` such that mixed LHV_ar equals the plant target; propagate uncertainty by sampling the fused posteriors.

## 9. What we deliberately do not use
- **Time-series foundation models** as the late encoder: evidence says they do not beat simple baselines for industrial anomaly/inference tasks (F-28). We run one (Chronos-class) as a **benchmark** only.
- **LLMs** in the decision path: none. (A text explainer for passports is optional, fixture-mode only, and never changes a number.)
- Black-box RL in the control path: we benchmark offline RL, we do not ship it.

## 10. Evaluation design (summary; details in EVAL-PLAN)
Hypotheses H1–H7 (PITCH slide 7). Tables to produce: moisture MAE/RMSE/R² by branch (vision, boiler, fused) in-domain and cross-source; coverage vs nominal; ablations (no vision, no boiler, no delay-awareness, no self-calibration, no ACI); baselines (mean, plain CNN, B-EKF, B-GBM, TSFM); self-calibration drift-injection test; advisor in the twin; passport tamper test. Each figure regenerates from raw files with seeds, hashes and `ml/report.md`.

## 11. Model registry and versions
`models/<name>/<semver>/` with ONNX files, `model-card.md`, training config, data hashes, metrics JSON, licence list. The app shows model version next to every estimate. A model is promoted only if the evaluation harness passes on the frozen test set.

## 12. Compute and model-use plan for the build (which Claude model per task: details in BUILD-PLAN)
| Work | Model | Why |
|---|---|---|
| Fusion maths, calibration rules, shield spec, evaluation design, final review | **Opus 5.5** | hardest reasoning; needs to be right once |
| Implement training scripts, filters, services, UI, tests | **Sonnet 5** | bulk build at lower token cost |
| Scrapers, dataset loaders, boilerplate, file shuffles, fixtures | **Haiku** | cheap, mechanical |
Training itself runs on free GPU runtimes or CPU; no paid API calls in dev or tests.

## 13. Risk register for the ML
| Risk | Signal | Response |
|---|---|---|
| Vision fails cross-source | cross-source MAE > 10 pts | report; own-fuel data first; reduce claim to class (dry/medium/wet) |
| Response model overfits the twin | big rig gap | randomise more; calibration set; EKF fallback |
| Self-calibration drifts | guard fires often | freeze; require anchors weekly |
| Intervals too wide to be useful | abstain rate > 40% | improve features, add probe, reduce w_max honestly |
| Own dataset too small | few lots | cap scope to 4 fuels; augment; present as pilot-scale |
