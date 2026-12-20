---
doc: scenarios
status: planned
last_updated: 2026-12-20
---
# Scenarios (each becomes a test; IDs are referenced in code)
| ID | Scenario | Expect |
|---|---|---|
| SC-01 | Station posts a valid observation | stored, chain event `estimated`, UI row |
| SC-02 | Flipped byte / wrong HMAC | rejected, quarantine row, no chain event |
| SC-03 | Replayed seq | 409 with expected seq, quarantined |
| SC-04 | Seq gap | 409, anomaly |
| SC-05 | Oversized body / malformed JSON / unknown station | rejected, rate-limit counters |
| SC-06 | Blurred, dark, empty tray, foreign object frames | gate rejects with the specific reason; no estimate |
| SC-07 | Interval wider than `w_max` | abstain: "needs oven sample", no number |
| SC-08 | Wet lot (45%) after dry lots | early band slate, late band teal ~τ later, fused tightens |
| SC-09 | Boiler regime invalid (ramp/soot-blow) | late branch silent, fused falls back to early with banner |
| SC-10 | Camera drift +6 pts injected | self-calibration recovers < 3 pts within N lots |
| SC-11 | Boiler O₂ probe biased | guard freezes calibration, alert |
| SC-12 | Oven sample logged | truth event; anchor resets calibration; hard coverage updates |
| SC-13 | Coverage falls below target | ACI widens intervals; alarm after N lots |
| SC-14 | Delay prior wrong (τ ×0.5) | τ posterior shifts; no silent failure |
| SC-15 | Unsafe advice requested (O₂ below limit) | shield refuses with the rule name |
| SC-16 | Property test: 10,000 random advice objects | zero unsafe accepted |
| SC-17 | Blend of two lots | mixed LHV hits target; interval propagated |
| SC-18 | Passport verify | chain intact; seal; matches `tools/verify.mjs` |
| SC-19 | Edit one event in DB | verify breaks at exact seq in browser and script |
| SC-20 | UPDATE/DELETE on `passport_events` | blocked by trigger |
| SC-21 | Role checks | operator cannot edit supplier contract; auditor read-only; IDOR denied |
| SC-22 | Supplier penalty calculator | equals hand calculation for the sample clause |
| SC-23 | CCTS pack | totals equal sum of passports; lab overrides estimates; "evidence, not certification" present |
| SC-24 | What-if page values | equal the reference table within ±0.5 pt |
| SC-25 | `/try` with a JPEG, a PNG, an SVG, a 50 MB file | JPEG/PNG ok; SVG and oversize refused |
| SC-26 | Judge tour end-to-end | 8 stops open real content, tags visible |
| SC-27 | Keyboard-only Lens | three spots reachable, readings announced |
| SC-28 | Reduced motion | no Lens motion, same readings listed |
| SC-29 | `/proofs` rows | each resolves to page/test/figure |
| SC-30 | Honesty: bare-number estimate component | build fails |
| SC-31 | Station offline during lot | buffered, ordered sync, no chain gap |
| SC-32 | Rig safety sheet S-1…S-9 | all pass on camera |
