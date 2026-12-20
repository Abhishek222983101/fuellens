---
doc: vision-architecture
status: filled
last_updated: 2026-12-20
---
# FuelLens: product vision and scalability
The full product, beyond the prototype. Each capability is labelled **Built (P)**, **Simulated (S)**, **Rig (H)** or **Future (F)** so nothing in a pitch is overstated. Prototype scope: `PROTOTYPE/PROTOTYPE-ARCHITECTURE.md`.

## 1. The idea in one picture
```
         BEFORE the flame                                   AFTER the flame
 ┌────────────────────────────┐                    ┌──────────────────────────────┐
 │ Fuel Station at the feed   │   lot id + time    │ Boiler Link (read-only tap)  │
 │ camera · scale · probe     │ ─────────────────► │ O₂ · steam · furnace · feed  │
 └─────────────┬──────────────┘                    └──────────────┬───────────────┘
               │ early estimate (t₀)                              │ late estimate (t₀ + τ)
               ▼                                                  ▼
          ┌───────────────────── Fusion: delay-aware filter ─────────────────────┐
          │  fused fuel state per lot · calibrated interval · abstain when unsure │
          │  boiler confirmation recalibrates the camera (guarded, anchored)      │
          └───────────────┬───────────────────────────────┬───────────────────────┘
                          ▼                               ▼
              Advisor (advisory only)            Fuel Passport (hash chain)
              slag risk · air/feed · blend        supplier scorecard · carbon evidence
```

## 2. Horizons
| Horizon | What exists | Label |
|---|---|---|
| **H0 Prototype (Jan–Mar 2027)** | Fuel Twin, vision + response + fusion + conformal, Fuel Radar, passport, ROI and CCTS pages on Vercel; finale rig: Fuel Station + HIL boiler emulator | P / S / H |
| **H1 Shadow pilot (2027)** | One real biomass boiler, read-only tap, 30–90 days, compare to plant lab results; edge box with industrial camera | F |
| **H2 Product** | Multi-boiler plants, EDGE Live module, supervised advice, evidence packs accepted by a verifier, service model | F |
| **H3 Platform** | Cross-plant calibration library, fuel exchange, shared steam utilities, financing against verified savings | F |

## 3. Capabilities and how they scale
| Capability | Prototype | At scale |
|---|---|---|
| Fuel estimate | one station, 5–6 fuels, WoodChip-MC + own data | per-fuel models by region; federated calibration; optional NIR head where plants own one (fuse it as another observation) |
| Boiler-response inference | simulator-trained; EKF baseline | per-boiler-type priors; online adaptation; delay estimation per plant |
| Fusion and calibration | per lot, per boiler | fleet-level hierarchical model; cross-boiler transfer |
| Advisor | planning on an ensemble world model; shield outside | supervised mode with operator acknowledgment; per-site safety envelopes; formal verification of the shield |
| Passport | hash chain in Postgres | optional timestamp anchoring; auditor accounts; signed exports |
| Integrations | simulators + CSV | OPC-UA/Modbus gateways, EDGE Live adapter, ERP weighbridge, lab LIMS |
| Deployment | Vercel + Neon | edge box (Docker) per feed point + cloud tenant, or fully on-prem |

## 4. Edge-first design
The feed point may have no internet. The station runs inference locally (ONNX Runtime, int8), buffers signed readings, and syncs in order. The cloud never sits in the control path. The boiler tap is read-only; the safety shield and any limits are local.

## 5. Data and the network effect
Each oven-labelled lot adds to a labelled image set across fuels, regions, seasons and cameras. That set, plus the boiler-response library (how a boiler type reacts to fuel state), is the defensible asset. Privacy: plants own their raw data; the platform learns from aggregated calibrations and, with consent, de-identified image features.

## 6. Adjacent markets (later, honest)
Other heterogeneous solid fuels: coal blending and washing quality, RDF/MSW fuels, wood chips for pulp and paper digesters, alternative fuels in cement kilns. Each needs its own dataset and physics priors; we make no claim now.

## 7. What we deliberately do not build
Supervisory control that writes to the plant (Yield Dynamics' lane); certified measurement; a carbon marketplace. We feed those who do.

## 8. Standards and compliance posture
Moisture reference: ISO 18134 / IS 17655 · ash ISO 18122 / IS 17653 · calorific value ISO 18125 / IS 17654 · sampling IS 19410 · boiler efficiency BEE/ASME PTC 4 · CCTS monitoring plan and Type II factors (BEE procedure) · OT security alignment IEC 62443 (zones, read-only conduits) as a design reference, not a certification. Evidence packs state "evidence, not certification".

## 9. Coverage of all seven Innomax themes (honest status)
Primary: **5 AI & ML**. The others are not decoration; each is a real property of the design.
| Theme | How FuelLens contributes | Status | Proof to show |
|---|---|---|---|
| **1 OT Security** | Read-only boiler tap (one-way conduit), signed station readings, append-only hash chain, advisory-only (no write path), **Integrity Guard**: energy-balance and sensor-consistency check that flags spoofed or frozen boiler/station data (a light version of our earlier JouleLedger idea) | Signed readings + chain **P**; Integrity Guard **S** (rules on simulator), full guard **F** | tamper demo; replay-attack test on the ingest |
| **2 Energy Security** | Safely burn the fuel available today: blend and feed advice lets a plant switch among husk, bagasse, pellets or coal without a bad day; less dependence on one fuel | Advice **S**; field **F** | blend advisor page; scenario "pellet shortage" in the twin |
| **3 Decarbonisation** | Raises verified biomass share (thermal substitution rate), lowers fossil burn, supports Type II factors; evidence for CCTS | Evidence pack **P (sample)**; real data **F** | `/ccts` pack on demo lots |
| **4 Resource conservation and circularity** | Agricultural residue becomes steam with known quality; ash tracking per lot (ash is a by-product with buyers in cement/bricks); future **fuel exchange**: matching suppliers and plants by measured, not claimed, quality | Fuel quality **P/S**; ash passport event **P (field)**; exchange **F** | supplier scorecard; roadmap page |
| **5 AI & ML for Productivity and Sustainability** | Vision, inverse model, fusion, conformal, planning, evaluation with outside truth; both sub-briefs (reporting/optimisation, and CV + decision-making + quality monitoring) | **P/S/H** | `/model`, evaluation report |
| **6 Future Industrial Infrastructure** | Common steam utilities in industrial parks (many small boilers replaced by shared ones, per CSE) need a fuel-quality layer to settle supplier disputes and meter fuel | **F** | vision page and a worked example |
| **7 Future Industrial Skill Set** | The Fuel Twin doubles as an **operator trainer**: "see what wet fuel does to your boiler" in 10 minutes; Hindi/Marathi lines in the operator view; "can a new operator be productive in a week?" | Trainer mode **S**; language **F (P2)** | `/boiler` what-if as training mode |

## 10. Why this is a product and not a project
Value per boiler is quantified and linear in size (BUSINESS §2); there is a named channel (OEM module) and a regulatory pull (CCTS, CAQM); the moat is labelled data and trust; the first customers can be served read-only, in shadow mode, with no safety liability. The risks are stated (BUSINESS §8) and each has a test or a mitigation.
