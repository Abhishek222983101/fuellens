---
doc: system-architecture
status: filled (full product; the prototype subset is in PROTOTYPE/)
last_updated: 2026-12-20
---
# FuelLens: system architecture (full product)
Read with `ML-ARCHITECTURE.md` (models), `SIMULATOR-SPEC.md` (twin), `DATA-MODEL.md`, `HARDWARE.md`, `INTEGRATIONS.md`. Prototype slice: `PROTOTYPE/PROTOTYPE-ARCHITECTURE.md`.

## 1. Context
```mermaid
flowchart LR
  subgraph Plant["Plant (edge, offline-capable)"]
    ST["Fuel Station<br/>camera · load cell · probe<br/>Pi 5 + ONNX int8 + ESP32"]
    BL["Boiler Link (read-only)<br/>OPC-UA / Modbus tap<br/>one-way conduit"]
    SH["Safety shield<br/>(rules, outside ML)"]
  end
  subgraph Cloud["FuelLens cloud (or on-prem)"]
    ING["Ingest<br/>verify signature · seq · time window"]
    FUS["Fusion + conformal<br/>(Python service)"]
    ADV["Advisor<br/>planner · slag forecaster"]
    PAS["Passport<br/>hash chain · verify"]
    API["Next.js app + API"]
    DB[("Postgres<br/>+ object storage")]
    TW["Fuel Twin<br/>simulator · HIL driver"]
  end
  EXT["EDGE Live / DCS historian / lab LIMS / auditor portal"]
  ST -- "signed images, weights" --> ING
  BL -- "signed boiler series" --> ING
  ING --> FUS --> DB
  FUS --> ADV --> SH
  FUS --> PAS --> DB
  DB --> API
  TW -. "training data, emulator" .-> FUS
  API <--> EXT
```

## 2. Modules
| # | Module | Job | Language / runtime | Why |
|---|---|---|---|---|
| M1 | **Fuel Station** firmware + edge app | capture, quality gate, local inference, sign, buffer | Python (Pi: OpenCV, ONNX Runtime) + C++ (ESP32: HX711, probe, safety) | Pi has the camera stack and ONNX; ESP32 gives deterministic sensors |
| M2 | **Boiler Link** | read signals, time-sync, sign, forward; in the lab drives the HIL emulator | Python (asyncua, pymodbus) | mature protocol libraries |
| M3 | **Ingest** | HMAC (constant-time), sequence continuity, time window, quarantine, rate limit | TypeScript (Next.js route handlers) | same canonicalisation as the browser verifier |
| M4 | **Vision service** | type + moisture + interval; saliency | Python (PyTorch train → ONNX export; ONNX Runtime serve) | training in PyTorch; small int8 model on edge |
| M5 | **Response service** | late posterior from boiler transients | Python (PyTorch, sbi) | NPE and TCN tooling |
| M6 | **Fusion + calibration** | delay-aware filter, self-calibration, ACI | Python (NumPy; own filter code) with a TypeScript port of the filter for the browser demo | the prototype needs it live on Vercel without a Python host |
| M7 | **Advisor** | slag forecast, air/feed planning (CEM/MPC), blend, shield | Python (planning) + TypeScript (shield rules, shared tests) | shield stays dependency-light and auditable |
| M8 | **Passport** | canonical JSON, SHA-256 chain, verify | TypeScript (shared package used by server and browser) + Node verify script | one implementation, two runtimes, plus an independent second implementation |
| M9 | **Fuel Twin** | combustion, boiler, fouling, sensor models; emulator drive | Python (NumPy/SciPy) | domain randomisation at scale |
| M10 | **Web app** | Fuel Radar, lot, boiler, passport, business, proofs | TypeScript, Next.js (App Router), Tailwind | Bunker shell reuse |
| M11 | **Evaluation harness** | metrics, ablations, reports, regression tests | Python (pytest, MAPIE, scikit-learn) | reproducible `ml/report.md` |
| M12 | **Integrations** | OPC-UA/Modbus gateways, CSV, EDGE Live adapter, CCTS export | Python + TypeScript | see INTEGRATIONS |
*Four codebases on purpose:* TypeScript (web, trust, chain), Python (ML, twin, edge), C++ (sensor firmware), SQL (schema, triggers). Each is used where it is fastest or safest, with shared contracts (JSON Schema) generated once and checked in CI (IMPLEMENTATION-PLAN §3).

## 3. Technology stack
Versions are **pinned at P0 after checking current docs (Context7)**; do not copy versions from memory.
| Layer | Choice | Notes |
|---|---|---|
| Web | Next.js (App Router) + TypeScript strict + Tailwind v4 | Bunker shell; Radix/shadcn primitives restyled |
| Charts | one library (uPlot or Recharts) chosen in P3 | gauge, sparkline, sankey, forest and parity plots from fetched 21st components |
| DB | Postgres (Neon) + optional TimescaleDB for boiler series | append-only trigger on events |
| Object storage | Vercel Blob / S3-compatible | images, evidence PDFs; hashes in DB |
| ML | PyTorch, torchvision (MobileNetV2), scikit-learn, MAPIE, sbi, ONNX + onnxruntime / onnxruntime-web | `sbi` Apache-2.0; MAPIE BSD |
| Sim | NumPy/SciPy; CoolProp optional for steam tables (check licence/version) | the tables in SIMULATOR-SPEC replace it for the prototype |
| Edge | Raspberry Pi OS, Python 3.11+, OpenCV, ONNX Runtime; ESP32 on PlatformIO C++ | |
| Protocols | HTTPS + HMAC (prototype), MQTT + mTLS (full), OPC-UA, Modbus-TCP | |
| CI/CD | GitHub Actions (lint, typecheck, vitest, pytest, build, e2e), Vercel previews | |
| Observability | structured logs, `/status`, model monitors (coverage, drift, abstain rate) | |

## 4. Key flows
### 4.1 A lot, end to end
```mermaid
sequenceDiagram
  participant Op as Operator
  participant S as Fuel Station
  participant I as Ingest
  participant F as Fusion
  participant B as Boiler Link
  participant P as Passport
  Op->>S: place tray, scan lot code
  S->>S: burst of 8 images, weigh, quality gate
  S->>I: signed lot observation (images hash, weight, probe, seq)
  I->>F: verified observation
  F->>P: event "estimated" (early estimate ± interval)
  Note over F: expected arrival at flame = t0 + τ (prior)
  B->>I: signed boiler series (continuous)
  I->>F: boiler window
  F->>F: late posterior for the lot, regime gate
  F->>F: fuse, update camera bias/scale if steady and confident
  F->>P: events "boiler-confirmed", "calibrated"
  Op->>S: (weekly) oven-dry sample result
  S->>P: event "oven-sample" (truth) → anchors calibration
```
### 4.2 Passport verify
Canonical JSON (sorted keys, no whitespace, numbers normalised) → `hash = SHA-256(prev_hash ‖ canonical(event))` → head hash printed on the label; browser and `tools/verify.mjs` recompute; first mismatch is reported by sequence number.

## 5. APIs (prototype = REST + SSE; full adds MQTT)
| Endpoint | Who | Purpose |
|---|---|---|
| `POST /api/device/ingest` | station | signed lot observation; returns pending commands (none in v1) |
| `POST /api/boiler/ingest` | boiler link | signed signal batch |
| `POST /api/oven-sample` | operator | ground truth event |
| `GET /api/lots`, `/api/lots/[code]` | UI | list, detail with early/late/fused series |
| `GET /api/passport/[code]` | public | canonical events + head hash (public, no internal ids) |
| `GET /api/advice?boiler=` | UI | current advisories with reasons |
| `GET /api/stream` | UI | SSE for live updates |
| `POST /api/infer/vision` | UI/`/try` | server fallback inference for uploaded image |
| `GET /api/ccts/pack?from&to` | role-gated | evidence pack CSV/PDF |
Errors are typed and plain-language; inputs are untrusted (size/type limits, no SVG uploads).

## 6. Deployment topologies
| | Prototype | Pilot / product |
|---|---|---|
| Web + API | Vercel | Vercel or container on the customer's cloud/on-prem |
| DB | Neon | managed Postgres or on-prem |
| ML | precomputed + ONNX in browser/server routes; Python jobs run offline (GitHub Action or local) and publish params/models | Python service (FastAPI + ONNX Runtime) in Docker, autoscaled; edge box inference |
| Edge | the lab rig | industrial Pi-class box, IP65 camera enclosure, UPS |
| Network | HTTPS | mTLS + MQTT, one-way conduit to boiler network |

## 7. Security and trust
| # | Threat | Control | Test |
|---|---|---|---|
| T1 | forged station readings | HMAC-SHA256 per station key, strictly increasing sequence, ±300 s window | tamper, replay, gap tests |
| T2 | database edits to history | append-only trigger; hash chain; independent verifier | tamper tool shows first broken event |
| T3 | malicious upload on `/try` | type/size limits, re-encode image, no SVG, filenames ignored | fuzz test |
| T4 | role escalation / IDOR | `requireRole()` on every route and action; signed httpOnly cookie | role matrix test |
| T5 | **writes to the plant** | none exist; the boiler tap is one-way; no actuator credentials in the system | architecture review + grep test |
| T6 | spoofed boiler data poisons calibration | calibration adapts only bias/scale; gated by posterior width and regime; oven anchors reset; drift alarm; Integrity Guard consistency checks | drift-injection test |
| T7 | model poisoning via labels | labels come only from oven samples (signed, role-gated) and the gated boiler channel | role + gate tests |
| T8 | secrets leak | `.env` only, names in `.env.example`, secret scanning in CI | CI check |
| T9 | station key theft | per-station keys, rotation, revoke list | rotation test |
Safety statement: FuelLens is **advisory**; burner management, flame supervision and interlocks remain under the plant's own logic. The safety shield (min O₂, max CO, furnace-temperature margin, pressure band, rate limits) is rule code in `packages/shield`, tested with property-based tests, and cannot be changed by a model or a UI flag.

## 8. Reliability and failure modes
| Failure | Behaviour |
|---|---|
| Camera blocked / dark | quality gate rejects; lot stays "needs sample"; no estimate shown |
| Station offline | local inference, buffered signed readings, ordered sync; UI shows age |
| Boiler tap down | late branch unavailable; fused falls back to early only with a wider interval and a banner |
| Model unsure | abstain, never a guess |
| Clock skew | NTP; server window; readings carry both device and server time |
| Cloud down | station and shield unaffected; no control path depends on the cloud |

## 9. Observability and model monitoring
Per-model: rolling conformal coverage, interval width, abstain rate, drift statistic on image embeddings and on residuals, calibration state over time. Alerts when coverage falls below target for N lots or calibration state jumps. Page: `/model` and `/status`.

## 10. Performance and capacity
| Item | Budget |
|---|---|
| Station estimate | ≤ 3 s on Pi 5 (MobileNetV2 int8 at 224×224; to be measured) |
| Image storage per lot | 8 images × ~0.4 MB ≈ 3.2 MB; 40 lots/day ≈ 128 MB/day ≈ 47 GB/yr per plant `[DERIVED, ASSUMED sizes]` |
| Boiler series | 20 tags × 1 Hz × 8 B ≈ 14 MB/day raw; compress hourly summaries with hash |
| Web | first load ≤ 200 KB gzip on `/`; SSE for live parts |
| Fusion step | ≤ 50 ms per lot update on a single core |
Scale-out: stateless ingest and inference; per-boiler fusion state in the DB; shard by tenant.

## 11. Design decisions that matter (full list: `04-DELIVERY/DECISIONS.md`)
Early + late fusion, not either alone · calibrated intervals with abstention · boiler adapts the camera's bias/scale only · advisory only · shield outside ML · oven-dry truth · one canonicalisation for chain on server and browser · Bunker shell with a Lens hero.
