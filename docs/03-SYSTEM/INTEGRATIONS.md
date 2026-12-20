---
doc: integrations
status: filled (design; vendor APIs UNKNOWN)
last_updated: 2026-12-20
---
# FuelLens: integrations
Principle: **read-only toward the plant**, standards first, CSV always works. No control writes anywhere.

## 1. Boiler signal map (roles, not vendor tags)
| Role | Unit | Typical source | Required for |
|---|---|---|---|
| `steam_flow` | t/h | flow transmitter | late branch (required) |
| `steam_pressure`, `steam_temp` | bar, °C | drum/header | regime gate, balance |
| `o2_flue` | % | O₂ analyser | late branch (required) |
| `stack_temp` | °C | stack TC | efficiency, fouling |
| `furnace_temp` | °C | furnace TC | slag risk |
| `feed_cmd` / `grate_speed` | % or rpm | DCS | feed rate, lot timing |
| `fd_fan`, `id_fan`, `air_flow` | % / Nm³/h | DCS | combustion power |
| `feedwater_temp`, `feedwater_flow` | °C, t/h | DCS | direct efficiency check |
| `load` | % | derived | regime gate |
Mapping UI: per boiler, role → tag name, unit scaling, min/max. Missing optional roles lower the confidence, never block.

## 2. Protocols
| Protocol | Use | Library (verify at build) | Notes |
|---|---|---|---|
| **OPC-UA** (read) | preferred | `asyncua` (Python) | subscription at 1 Hz; certificate trust list; read-only user |
| **Modbus-TCP** (read holding/input registers) | legacy | `pymodbus` | register map sheet per site |
| **CSV import** | any historian export | built-in | columns `timestamp, role/tag, value`; timezone required |
| **MQTT** | station and gateway to cloud (full product) | `paho-mqtt`/broker TBD | mTLS; topics `fuellens/<tenant>/<station>/…` |
| **HTTPS + HMAC** | prototype ingest | native | see SYSTEM-ARCH §5 |
Test fixtures: an `asyncua` server and a `pymodbus` server driven by the Fuel Twin let the whole gateway run without a plant.

## 3. Network posture (OT security design reference, IEC 62443-style)
Boiler network (Level 1–2) → **read-only conduit** (OPC-UA client from FuelLens edge box; firewall allows outbound-from-edge only; no inbound path to the plant) → edge box in a DMZ → outbound HTTPS/MQTT to cloud. The edge box holds no actuator credentials. A hardware data diode is the high-assurance option for sensitive sites (future). Integrity Guard on the edge box checks boiler data for consistency (energy balance, frozen sensors, impossible jumps) before it is used for calibration.

## 4. EDGE Live (Thermax) adapter `[API UNKNOWN: Q-10]`
Design assumption: a module can publish **lot events** and **fused fuel-state series** as JSON to EDGE Live (or consume asset signals from it). Our contract (versioned JSON Schema in `packages/contracts`):
```json
{ "schema": "fuellens.fuel_state.v1", "boiler": "PLANT-B1", "ts": "2027-03-01T10:15:00Z",
  "lot": "LOT-DEMO-0042", "type": {"rice_husk": 0.81, "wood_chip": 0.12, "other": 0.07},
  "moisture_pct": {"median": 31.2, "lo90": 27.0, "hi90": 35.5, "status": "boiler-confirmed"},
  "lhv_ar_mj_kg": {"median": 9.0, "lo90": 8.1, "hi90": 9.8},
  "data_tag": "live", "model": "fuse-1.2.0", "passport_head": "a3f9…7c21" }
```
Until Thermax confirms an API, the adapter is a mock plus a file export.

## 5. CCTS evidence pack (export design) `[format of the Bureau portal UNKNOWN]`
Sections: plant/boiler identity · period · **fuel streams** (lot mass; NCV = lab value if present else estimate with interval and method; carbon % = type prior or lab) · **biogenic vs fossil split** · **thermal substitution rate** (biomass energy / total) · sampling-plan reference and as-fired sample log · oven/lab results · uncertainty statement · passport head hashes · "evidence, not certification". Formulas shown on the page. Aligns with BEE procedure items (monitoring plan, sampling, NCV, Type II, biogenic reporting; F-17).

## 6. Weighbridge and lab (LIMS) import
Weighbridge CSV: `ticket, ts, supplier, vehicle, gross, tare, net, declared_type`. Lab CSV: `lot_or_sample, method, moisture, ash, hhv, ncv, lab, date`. Lab values override estimates (FR-64) and are stored as `lab`.

## 7. Auth and tenancy
Prototype: demo roles. Full: OIDC for users; per-station HMAC/mTLS; per-tenant keys and row-level security.

## 8. Not integrated (by design)
DCS/PLC writes · burner management · ERP payments · carbon registry trading.
