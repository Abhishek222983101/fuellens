# Evaluation report (generated)
**Everything below is SIMULATED.** Seed 7, 24 lots, 47 delayed boiler observations (transport delay 22 min). No real plant, no oven data, no trained vision or response model.
The boiler observation is a stand-in (kernel-weighted truth + noise). Regenerate with `pnpm exec tsx apps/web/scripts/report.ts`.

## Moisture error (mean absolute, wet-basis points)
| Estimator | All lots | Drifted lots (12) |
|---|---|---|
| Camera, raw (drift +6 from lot 13) | 3.45 | 5.88 |
| Camera, self-corrected | 2.89 | 1.69 |
| Boiler-only (stand-in) | 0.62 | 0.50 |
| Fused | 0.74 | 0.58 |

Reading: the boiler channel is precise in this simulation, so boiler-only is slightly better than fused once it has spoken. The camera's value is arriving ~22 min earlier and staying calibrated.

## Conformal (camera branch, split + ACI, target 90 %)
Coverage 94 % over 18 scored lots, mean width 11.65 pts. Uses simulated truth as an oven stand-in: shows the method, not real coverage.

## Guard
With an 8-point boiler bias and oven samples present, calibration froze at step 7: boiler-only estimate disagrees with oven sample on LOT-SIM-0006.

## Fuel physics (rice-husk-like, O2 7 %, stack 160 C)
Efficiency 20 % moisture 78.50 %, 40 % moisture 70.87 % (7.63 pts).

## Not evaluated
Vision model (not trained), learned response model (not trained), real-data coverage, hardware rig.
