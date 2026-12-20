---
doc: prd
status: filled
last_updated: 2026-12-20
---
# FuelLens: product requirements
IDs are referenced by tests, build phases and the proofs page. **Priority:** P0 = in the prototype and the finale demo · P1 = if time allows · P2 = deck and roadmap only. **Where:** P = prototype software, H = finale hardware, F = full product. Evidence for the numbers: `RESEARCH.md`.

## 1. Product in one line
A fuel-intelligence layer for biomass and mixed-fuel boilers: it estimates each fuel lot before it burns, confirms it from the boiler's response, recalibrates itself, advises safely, and records an evidence-grade passport per lot.

## 2. Roles
| Role | Does | Cannot |
|---|---|---|
| **Operator** (phone/tablet at the boiler house) | sees lot estimate, advice, confirms physical actions, logs oven samples | edit history, change thresholds |
| **Energy / plant manager** | fleet and boiler views, ROI, advisor mode, reports | edit passport events |
| **Procurement / stores** | supplier scorecards, evidence for disputes | see control advice details |
| **Auditor** (ACVA, internal QA) | read-only evidence packs, verify chains | anything else |
| **Platform admin** | provision stations, models, calibrations | read other tenants' lots without grant |
Prototype: four demo roles chosen on `/login` (no passwords), role checked server-side on every action.

## 3. Functional requirements

### 3.1 Fuel Station and sensing
| ID | Requirement | Pri | Where | Acceptance (the proof) |
|---|---|---|---|---|
| FR-01 | Station captures a burst of N images (default 8) of a tray under controlled LED light, shaking the tray between shots | P0 | H, P(sim images) | burst stored with timestamps and exposure metadata |
| FR-02 | Station weighs each tray (load cell + HX711) before and after; mass logged to ±1% | P0 | H | known 1 kg reads within ±1% |
| FR-03 | Station reads an auxiliary capacitive moisture probe and tray temperature; treated as weak features, never as truth | P1 | H | ablation shows effect size |
| FR-04 | Every reading and image hash is **signed** by the station (HMAC-SHA256 in prototype) with a strictly increasing sequence number; the server rejects or quarantines bad ones | P0 | P, H | flipped byte, replay and gap tests |
| FR-05 | Station runs the vision model locally (ONNX, int8) and shows the estimate within 3 s; works offline and syncs later in order | P1 | H | pull the network, no gap after reconnect |
| FR-06 | Lighting and camera geometry are fixed; a **quality gate** rejects blurred, saturated, empty-tray or foreign-object frames and says why | P0 | P, H | gate tests with bad frames |

### 3.2 Lots and lifecycle
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-10 | Each fuel lot has a unique code (`LOT-<plant>-<yymmdd>-<seq>`), supplier, declared type, declared moisture (optional), gross/tare/net weight, source vehicle | P0 | new lot shows all fields |
| FR-11 | Lot stages: Received → Estimated → Fed → Confirmed → Closed (plus Quarantined); every transition is timestamped with who and why | P0 | transition without prerequisite is refused |
| FR-12 | A lot can be split or blended (e.g. 70% wet + 30% dry); the blend has a computed estimate with propagated uncertainty and its own passport links to parents | P1 | blend calculation test |
| FR-13 | Operator can log an **oven-dry sample** for any lot (mass before/after, oven time, standard used); it becomes ground truth and anchors calibration | P0 | sample changes error metrics and the anchor state |

### 3.3 Vision estimate (early)
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-20 | Predict fuel type (closed set + "other") and moisture (% wet basis) with a **conformal interval** and a confidence flag | P0 | coverage test on held-out data |
| FR-21 | Provide an ash/impurity **proxy** (texture + type prior) with a wide interval; never present it as a measurement | P1 | label "Estimate" + range |
| FR-22 | **Abstain** when the interval is wider than a configured threshold or the frame fails the gate; the UI says "needs oven sample" | P0 | abstain test |
| FR-23 | Show explanation: saliency or region evidence on the image | P1 | overlay rendered; bounding-box citation component |

### 3.4 Boiler response estimate (late)
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-30 | Ingest boiler signals (steam flow, pressure, temperature; O₂; stack and furnace temperature; fuel feed/grate speed; air flows) read-only | P0 | simulated and emulator streams ingested |
| FR-31 | Infer a per-lot **posterior** of moisture, LHV and an ash index from the boiler's transient after the lot reaches the flame | P0 | test on simulated lots vs truth |
| FR-32 | Ship a physics baseline (EKF in the style of Kortela/Zemann) next to the learned model; show both in the evaluation | P0 | baseline in the benchmark table |
| FR-33 | Detect regimes where the response estimate is invalid (load ramp, soot-blow, startup) and gate it | P0 | gating test |

### 3.5 Fusion, calibration and uncertainty
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-40 | Fuse early and late estimates with a **transport-delay-aware** filter (augmented state / fixed-lag) per lot | P0 | fused error ≤ min(single) in ≥ 80% of test lots |
| FR-41 | **Self-calibration:** when the late estimate is confident and the plant is steady, update the camera's bias/scale state; never use it to alter features; oven anchors reset the state | P0 | drift-injection test: camera error returns below threshold |
| FR-42 | **Adaptive conformal intervals** with long-run coverage tracking and drift alarm | P0 | live coverage curve; alarm test |
| FR-43 | A confirmation-bias guard: if the late estimate disagrees with an oven anchor beyond k·σ, freeze self-calibration and flag | P0 | guard test |

### 3.6 Advisor (advisory only)
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-50 | **Slag/fouling risk** forecast (hours ahead) from fuel type/ash estimate, furnace temperature and a fouling state; with the reason | P0 | AUROC on simulator |
| FR-51 | **Air and feed advice** (excess-air target, feed adjustment) computed by planning on the ensemble world model, with constraints; shadow mode by default | P0 | simulator efficiency vs baseline |
| FR-52 | **Safety shield** outside the model: min O₂, max CO, furnace temperature margin, steam pressure band, rate limits; advice that violates it is not shown | P0 | shield unit tests (property-based) |
| FR-53 | **Blend advisor:** suggest the dry/wet blend that holds energy per hour constant | P1 | calculation test |
| FR-54 | Offline-RL baseline (IQL or CQL) and a rule baseline in the benchmark | P1 | table in evaluation |
| FR-55 | Every advisory carries inputs, model version, interval and a one-line reason; the operator accepts, rejects or ignores; decisions are logged | P0 | audit trail |

### 3.7 Passport, evidence and compliance
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-60 | **Fuel Passport:** append-only hash chain per lot (canonical JSON → SHA-256 → previous hash), events: received, imaged, estimated, fed, boiler-confirmed, calibrated, oven-sample, advisory, closed | P0 | tamper detected at the exact event |
| FR-61 | Passport page + in-browser **Verify** and an independent script `tools/verify.mjs` that agrees | P0 | both pass, break and restore |
| FR-62 | **Supplier scorecard:** per supplier moisture, energy per kg, claims vs measured, calendar heat-map; evidence PDF/CSV for disputes; penalty calculator for a user-entered clause | P0 | totals equal sums of passports |
| FR-63 | **Carbon/CCTS evidence pack:** lot-level activity data, NCV (computed from estimate or from lab), biogenic vs fossil split, thermal substitution rate, sampling-plan references; CSV and PDF; clearly "evidence, not certification" | P1 | sample pack opens; formulas visible |
| FR-64 | Evidence pack lists **method and uncertainty** for each number; lab results override estimates | P0 | override test |

### 3.8 Platform, UI and integrations
| ID | Requirement | Pri | Acceptance |
|---|---|---|---|
| FR-70 | **Fuel Radar** live page: camera frame + overlay, interval gauge, early vs late vs fused timeline, advice stack | P0 | route screenshot vs reference |
| FR-71 | **What-if** page: slider for moisture → efficiency, energy per kg, slag risk, ₹/hour, with the sankey of fuel to steam and losses | P0 | numbers equal reference script |
| FR-72 | **/try**: upload a fuel photo; the model runs in the browser (ONNX Runtime Web) or on the server and returns type, moisture ± interval | P1 | demo works offline |
| FR-73 | **/business**: ROI calculator (inputs: TPH, utilisation, fuel price, moisture variance), pricing tiers, competitor table, all marked hypothesis | P0 | calc equals §2 of BUSINESS-CASE |
| FR-74 | **/proofs**, **/roadmap**, **/model**, **/status**, how-it-works pages; judge tour | P0 | every row opens a real thing |
| FR-75 | Four demo roles; server-side role checks | P0 | role tests |
| FR-76 | Integrations: OPC-UA (read), Modbus-TCP (read), CSV import; EDGE Live adapter (JSON) defined and mocked | P1 | integration tests with simulators |
| FR-77 | Landing page built on the Bunker shell with a Lens hero | P0 | PROTOTYPE-UI-MAP §5.1 |
| FR-78 | EN default; Hindi/Marathi strings for the operator view | P2 | strings file |

## 4. Honesty and safety requirements
| ID | Requirement | Pri |
|---|---|---|
| NFR-01 | Every estimate carries `kind: estimate`, an interval, a method and model version; the UI never shows a bare single number for an estimate | P0 |
| NFR-02 | Every simulated, replayed or demo value carries a `DataTag` (`sim` / `replay` / `demo` / `estimate` / `live` / `lab`) everywhere it appears | P0 |
| NFR-03 | FuelLens never writes to a boiler, DCS or PLC; advisory only | P0 |
| NFR-04 | Safety limits are code and config outside every model; a model cannot raise them | P0 |
| NFR-05 | No paid API in dev or tests; fixtures for any LLM feature (none required) | P0 |
| NFR-06 | Passport events are append-only; DB trigger blocks update/delete | P0 |
| NFR-07 | Numbers shown to users come from `data/*.json` with a source id and a `verified` flag | P0 |

## 5. Non-functional
| ID | Requirement | Target |
|---|---|---|
| NFR-10 | Station estimate latency | ≤ 3 s (edge), ≤ 1.5 s (web demo) |
| NFR-11 | Dashboard refresh | ≤ 10 s polling or SSE |
| NFR-12 | First-load JS on `/` | ≤ 200 KB gzip |
| NFR-13 | Accessibility | WCAG 2.2 AA; charts have text summary and data table; colour never the only cue |
| NFR-14 | Security | HMAC verification constant-time; rate limits; headers (CSP, frame-ancestors none); secrets only in `.env` |
| NFR-15 | Reproducibility | one command regenerates the simulator data, trains, evaluates, and writes `ml/report.md` with seeds and hashes |
| NFR-16 | Licences | track every dataset/model licence in `data/LICENCES.md`; Kaggle feedstock set is `[UNKNOWN]` until checked (Q-09) |

## 6. Machine-learning requirements
| ID | Requirement |
|---|---|
| MLR-01 | Train/validation/test splits by **source and by lot**, never by image; one cross-source test reported separately |
| MLR-02 | Ground truth is oven-dry moisture; label noise from the method is stated |
| MLR-03 | Each model has a baseline (mean predictor, plain CNN, EKF, gradient boosting, TSFM) and an ablation |
| MLR-04 | Intervals are conformal; report coverage, width, and abstain rate |
| MLR-05 | Misspecification check: evaluate the simulator-trained response model on the emulator and on lots with oven truth; report the gap |
| MLR-06 | All metrics regenerate from raw files; no number typed by hand into a slide |

## 7. Out of scope (stated so nobody builds them)
Writing setpoints to control systems · certified measurement or lab replacement · hazardous or combusting demos · supplier payments · carbon-credit trading · mobile app store release.
