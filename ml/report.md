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
