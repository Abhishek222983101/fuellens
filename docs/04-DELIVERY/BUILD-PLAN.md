---
doc: build-plan (full product, after the prototype)
status: planned (reference)
last_updated: 2026-12-20
---
# FuelLens: build plan (full product)
The contest build is `../PROTOTYPE/PROTOTYPE-BUILD-PLAN.md` (P0–P12). This plan continues from M3.
| Phase | Weeks | Content | Model per task |
|---|---|---|---|
| **F1 Pilot kit** | 1–6 | industrial enclosure, camera/optics qualification under dust and temperature, rugged scale, calibration kit, install SOP | Sonnet; Haiku for BOM/docs |
| **F2 Gateway** | 2–8 | OPC-UA + Modbus clients, tag mapper UI, store-and-forward, Integrity Guard rules, test servers fed by the twin | Sonnet; Opus for guard design |
| **F3 Platform** | 4–12 | tenants, OIDC, RLS, MQTT + mTLS, audit log, backups, monitoring dashboards | Sonnet; Opus security review |
| **F4 ML service** | 6–14 | FastAPI + ONNX Runtime, model registry, monitoring (coverage, drift, abstain), retraining jobs, per-boiler calibration store | Sonnet; Opus for monitoring thresholds |
| **F5 Evidence** | 8–14 | verifier pack, lab/LIMS import, sampling-plan templates, signed exports, auditor role | Sonnet |
| **F6 OEM adapter** | 10–16 | EDGE Live contract, white-label, SSO | Sonnet |
| **F7 Safety case + supervised advice** | 12–20 | hazard analysis, shield proofs/tests, acknowledgement flow, rollback | **Opus** design, Sonnet build |
| **F8 Pilots** | 8–24 | shadow mode on 1–2 boilers, weekly review, results report | all |
Each phase uses the same loop as the prototype: plan → verify library docs (Context7) → build → test → attack it → record. Evidence and gates: `IMPLEMENTATION-PLAN.md §2`.
