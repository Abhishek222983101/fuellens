# Evaluation report (generated)
**Everything below is SIMULATED.** Seed 7, 24 lots, 45 delayed boiler observations (transport delay 22 min). No real plant, no oven data, no trained vision or response model.
The late (boiler) observation is the learned model's output on a twin episode (true delay 20 min vs 22 assumed by the fusion kernel). Regenerate with `pnpm exec tsx apps/web/scripts/report.ts`.

## Moisture error (mean absolute, wet-basis points)
| Estimator | All lots | Drifted lots (12) |
|---|---|---|
| Camera, raw (drift +6 from lot 13) | 3.45 | 5.88 |
| Camera, self-corrected | 2.76 | 1.90 |
| Boiler-only (learned) | 0.59 | 0.55 |
| Fused | 0.45 | 0.60 |

Reading: the boiler channel is precise in this simulation, so boiler-only is slightly better than fused once it has spoken. The camera's value is arriving ~22 min earlier and staying calibrated.

## Conformal (camera branch, split + ACI, target 90 %)
Coverage 94 % over 18 scored lots, mean width 10.70 pts. Uses simulated truth as an oven stand-in: shows the method, not real coverage.

## Guard
With an 8-point boiler bias and oven samples present, calibration froze at step 7: boiler-only estimate disagrees with oven sample on LOT-SIM-0006.

## Fuel physics (rice-husk-like, O2 7 %, stack 160 C)
Efficiency 20 % moisture 78.50 %, 40 % moisture 70.87 % (7.63 pts).

## Vision baseline (REAL images, wood chips)
WoodChip-MC, MobileNetV2, 8 epochs on CPU, split by container, source source2 held out.
| | MAE (pts) | R² | n |
|---|---|---|---|
| In-domain test | 8.18 | 0.40 | 120 |
| Unseen source | 11.72 | 0.03 | 800 |
| Guess the mean (in-domain) | 12.17 | | |

Conformal 90 % half-width 16.24 pts; coverage in-domain 90 %, unseen source 72 %. Targets (5 / 8 pts) NOT met. wood chips, not Indian husk. Splits are by container. Labels are rounded oven-dry group means from the dataset folders (label noise about 1 pt).

## Learned boiler-response models (SIMULATED episodes)
| Model | in-range MAE | stress MAE | coverage in / stress |
|---|---|---|---|
| mean-predictor | 9.08 | 8.63 | 92 % / 91 % |\n| physics-feature (steam/feed, O2) | 2.13 | 2.58 | 91 % / 83 % |\n| gradient boosting | 1.28 | 1.55 | 91 % / 84 % |\n| TCN (used) | 0.98 | 1.08 | 91 % / 87 % |

Trained and tested on Fuel Twin v1 episodes only. Says nothing about a real boiler.

## Not evaluated
Real-plant response, any Indian-fuel images (none), hardware rig.

## Hypotheses
| Hypothesis | Measured | Result |
|---|---|---|
| H1a image-only moisture, in-domain, error <= 5 pts | 8.18 pts | NOT MET |
| H1b unseen source, error <= 8 pts | 11.72 pts | NOT MET |
| H2 fused error <= 3 pts and below camera-only (simulated) | 0.45 vs camera 2.76 | MET (simulated) |
| H3a conformal coverage >= 88 %, in-domain (real images) | 90 % | MET |
| H3b conformal coverage >= 88 %, unseen source | 72 % | NOT MET |
| H3c ACI coverage on simulated camera stream | 94 % | MET (simulated) |
| H4 early answer before the boiler can confirm | camera answers at loading; boiler about 22 min later | BY CONSTRUCTION (simulated) |
| H5 slag-risk forecast AUROC >= 0.8 | no trained forecaster (documented prior only) | NOT EVALUATED |
| H6 planner efficiency gain over fixed O2 6.5 % (model-internal) | +0.34 pts | MODEL-INTERNAL: planner and score share one heat-loss model; not evidence of real savings |
| H7 any edit to a passport is located at its exact event | tested in browser and independent script, and on stored chains | MET |
| H8 camera drift recovered; biased boiler freezes calibration | drifted-lot error 5.88 -> 1.90; guard froze | MET (simulated) |

## Fusion ablations (simulated scenario; error in moisture points, final step)
| Variant | all lots | drifted lots |
|---|---|---|
| Full system | 0.45 | 0.60 |
| No self-calibration | 0.89 | 1.23 |
| Delay-unaware (kernel assumes 0 min delay) | 3.25 | 3.44 |
| No boiler (raw camera only) | 3.45 | 5.88 |
| No camera (boiler-only) | 0.59 | 0.55 |

## Honest limits
Vision: wood chips only, 8 epochs, untuned. Response models and fusion: simulated data only, a twin cleaner than a plant. No Indian-fuel images, no real boiler data, no hardware rig. The wide gaps between simulated and real performance are the main risk and the reason the next step is a plant pilot.
