---
doc: implementation-plan (full product)
status: filled
last_updated: 2026-12-20
---
# FuelLens: implementation plan (full product)
The prototype's executable plan is `../PROTOTYPE/PROTOTYPE-IMPLEMENTATION-PLAN.md`. This file covers what comes after: turning the prototype into a pilot-ready product. Architecture: `../03-SYSTEM/SYSTEM-ARCHITECTURE.md`.

## 1. Workstreams
| WS | Scope | Output | Depends on |
|---|---|---|---|
| WS1 Edge hardware | industrial station (IP65 camera enclosure, rugged scale, UPS), Pi-class box, install guide | pilot kit v1 | prototype rig learnings |
| WS2 Plant gateway | OPC-UA/Modbus read-only client, tag mapper, time sync, store-and-forward, Integrity Guard | `boiler-link` product, test servers | WS1 |
| WS3 Platform | multi-tenant, OIDC, row-level security, MQTT + mTLS, observability, backups | cloud v1 | contracts |
| WS4 ML service | Python inference service (FastAPI + ONNX Runtime), model registry, monitoring, retraining pipeline, per-fuel and per-boiler calibration | `ml-service` | WS3 |
| WS5 Evidence and compliance | verifier-facing pack, sampling-plan templates, lab import, auditor accounts, signed exports | evidence v1 | WS3 |
| WS6 OEM integration | EDGE Live adapter, white-label theming, SSO | module v1 | Thermax API (Q-10) |
| WS7 Safety case | hazard analysis, shield formal properties, supervised-advice gating, operator acknowledgement flow | safety case v1 | WS4 |
| WS8 Pilot and discovery | shadow-mode protocol, data agreement, success criteria, interviews | 2 pilots | all |

## 2. Gates
| Gate | Criteria |
|---|---|
| G1 Pilot-ready | cross-source moisture error and coverage published; station survives dust/heat test; read-only tap passes a plant IT review |
| G2 Shadow results | 30–90 days on a real boiler; estimate error vs the plant's lab results; ₹ value found; no safety incidents (none possible: read-only) |
| G3 Supervised advice | safety case approved by the plant and the OEM; operator acknowledgement workflow; rollback tested |
| G4 Evidence accepted | a verifier (ACVA) reviews a pack and accepts the method for supporting data |
| G5 OEM module | adapter live on a Thermax-connected boiler |

## 3. Cost sketch `[ASSUMED, to refine]`
Per pilot: station kit (industrial parts) ₹60–90k · gateway box ₹25–40k · engineering and travel · lab fees for oven/NABL samples. Cloud at pilot scale near zero on free tiers. Engineering team of 3–5 for 6 months (the contest team plus a mentor) is the main cost; seek Thermax R&D collaboration (summer 2027) as the vehicle.

## 4. Quality and governance
Model cards and registry; every release reproduces its report; data agreements per plant; incident log; quarterly threat-model review; dependency audit on every release (supply-chain auditor skill); no secrets in code.
