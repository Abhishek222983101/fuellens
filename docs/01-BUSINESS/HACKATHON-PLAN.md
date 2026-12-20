---
doc: hackathon-plan
status: filled
last_updated: 2026-12-20
---
# FuelLens: team plan, 12-week plan, demo script, judge Q&A
Contest facts: `CONTEST-BRIEF.md`. Build detail: `PROTOTYPE/PROTOTYPE-BUILD-PLAN.md`.

## 1. Team roles (3–5 students + 1 faculty mentor) `[UNKNOWN names, Q-01]`
| Role | Owns | Round 1 (to 31 Dec) | Build phase (Jan–Mar) |
|---|---|---|---|
| **R1 Platform + UI** | Next.js app, ingest, chain, passport, deploy, landing | P0–P2 (shell, data, chain), screenshots for deck | P3–P10 UI, Vercel, GitHub hygiene |
| **R2 ML + Simulation** | Fuel Twin, vision net, response net, fusion, conformal, eval | simulator v0, vision baseline on WoodChip-MC | all ML phases, ablations, evaluation report |
| **R3 Hardware + Embedded** | Fuel Station, HIL emulator, firmware, calibration, safety sheet | order parts, camera box mock, oven ground-truth routine | rig build, own-fuel dataset (images + oven labels) |
| **R4 Data + Pitch** | research facts, deck, video, customer discovery, jury Q&A | PPT, business pages | discovery interviews, technical summary (≤ 5 pages) |
| (R5 optional) | second ML/vision, dataset labelling, testing | | |
With 3 people: R2 also owns evaluation; R3 also owns data collection; R4's discovery runs with the mentor.
**Faculty mentor:** ask them for lab access (oven, moisture balance, balance scale), a path to a plant visit, and a Thermax contact. They cannot be changed once nominated.

## 2. Timeline
```mermaid
gantt
    title FuelLens: idea round to finale
    dateFormat YYYY-MM-DD
    section Idea round
    PPT submitted (portal closes 23:59)        :crit, m0, 2026-12-20, 1d
    Idea evaluation by Thermax                 :e1, 2026-12-21, 11d
    Docs, deploy P0-P4 on Vercel (screens)     :a1, 2026-12-21, 10d
    Shortlist mail by 31 Dec                   :milestone, m1, 2026-12-31, 0d
    section Build (12 weeks)
    W1-2 Fuel Twin + fuel database             :b1, 2027-01-01, 14d
    W3 Vision baseline on WoodChip-MC          :b2, 2027-01-15, 7d
    W4-5 Response model + EKF baseline         :b3, 2027-01-22, 14d
    W6 Fusion + conformal                      :b4, 2027-02-05, 7d
    W7 Advisor + safety shield                 :b5, 2027-02-12, 7d
    W8 Passport + UI + ROI pages               :b6, 2027-02-19, 7d
    W9-10 Own-fuel dataset + hardware          :crit, b7, 2027-02-26, 14d
    W11 HIL integration + ablations            :b8, 2027-03-12, 7d
    W12 Report + demo rehearsal                :b9, 2027-03-19, 7d
    section Finale
    Grand Finale, Pune (date TBC)              :crit, f1, 2027-03-26, 5d
```
Dates after 31 Dec shift to the shortlist mail and Thermax's orientation. **Own-fuel data collection starts in week 1 even though hardware comes later** (phone camera + kitchen scale + oven).

## 3. Three-week sprint to the shortlist (21–31 Dec)
| Days | Goal | Output |
|---|---|---|
| 21–22 | Create repo, scaffold, port Bunker shell, tokens, landing skeleton | P0 live on a Vercel preview |
| 23–26 | Simulator v0 + reference calc, seed data, passport chain | P1–P2 (green tests) |
| 27–29 | Fuel Radar with simulated lots, vision baseline numbers on WoodChip-MC | P3–P4 screens, first real metric |
| 30–31 | Landing + proofs + roadmap, deploy, 90-second screen recording | deck screens; link ready if Thermax asks |
The sprint is optional for acceptance but strong for the shortlist conversation and the orientation.

## 4. The finale demo (live at the table, ~3 minutes)
1. (0:00) "Half of India's steam capacity burns biomass, and nobody knows what is on the belt." Point at the tray.
2. (0:15) Judge brings or picks a handful (dry husk, damp husk, pellets). Weigh and photograph: **estimate with interval and uncertainty bar** appears; "this lens does not know the answer yet".
3. (0:40) Feed the lot into the emulator: heater power = fuel energy (shown as a bar), the hot-water loop responds over seconds (time-scaled 1:60), the **boiler-response model confirms** (teal tick) and the **camera correction** shows (before → after).
4. (1:20) Slag/advice panel: "wet lot arriving, advise +1% air, hold feed; blend 30% dry lot to hold energy". Advisory only.
5. (1:50) Open the **Fuel Passport**: verify chain in the browser, then run the tamper script; the broken event is named.
6. (2:20) Pre-dried oven result at hand (two reference trays at known moisture): "estimate 31 ± 4; oven says 29." Show the parity plot and coverage curve.
7. (2:45) One line on business: "a module for EDGE-class platforms; value per boiler on the ROI page." Close: "Know the fuel before it burns."
Backup: a recorded run of every step on the same screen; the simulator-only mode runs from a laptop if the rig fails.

## 5. Risks to the schedule
| Risk | Plan |
|---|---|
| Parts delayed | order W1 (camera, Pi, load cell, heater, pump); a laptop + webcam fallback for the station |
| Oven access | mentor requests lab oven in W1; fallback: microwave method used in CompostIQ calibration, flagged as non-standard |
| Own dataset too small | cap scope to 5 fuels × 4 moisture levels; report cross-source drop honestly |
| Simulator drift from reality | RoPE-style calibration set (F-31): emulator + oven lots; label SIMULATED |
| Burnout/exams | one phase per session; docs are the memory |

## 6. Communication with Thermax (via faculty mentor)
Ask in the first week, one email: Q-02 (software-first round 1 fine?), Q-05 (dry biomass samples at the finale), Q-06 (finale date, power and water at the table), Q-04 (which template/video). Log answers in `OPEN-QUESTIONS.md`.

## 7. Judge Q&A prep (answers are short; each points to a doc)
| Likely question | Straight answer | Where |
|---|---|---|
| Isn't this EDGE Live? | EDGE Live models the asset and flags fuel-quality deviations; we model the fuel and give an early lot-level estimate plus evidence. We are a module that feeds it | BUSINESS §5 |
| Why not just buy an NIR analyser? | If you can, do. Certified NIR/X-ray heads are more accurate (F-25). We offer a far cheaper early look, boiler confirmation, and evidence; we also report our error honestly | BUSINESS §5 |
| Isn't fuel-from-flame already done? | Yes, in research and in a sold product (Kortela, Zemann, Yield Dynamics). That is our late branch. The new part is early + late fusion with self-calibration | RESEARCH §6 |
| How do you know the boiler label is right? | We do not trust it blindly: it adapts only bias and scale, is gated by posterior width and steady-state, and is anchored by oven-dry samples; drift raises an alarm | ML-ARCH §7 |
| What happens when the pile is heterogeneous? | Surface imaging is a known limit; we shake and re-image, weigh each tray, report interval, and abstain when wide | ML-ARCH §4 |
| What is real and what is simulated? | Real: images, weights, oven truth, fuel properties, hardware. Simulated: boiler combustion and fouling (and flue gas in the rig). Every screen tags it | CURRENT-STATE |
| How would this work in a plant with no OPC-UA? | CSV import, or a read-only Modbus tap; station works standalone with the camera and scale | INTEGRATIONS |
| Safety? | Advisory only. No writes. Hard limits outside the model | SYSTEM-ARCH §8 |
| How is it scalable? | Edge box per feed point; stateless inference; per-boiler calibration; OEM channel; 45k boilers, ~6,800 above 10 TPH | VISION |
| Who pays? | Energy managers (fuel), procurement (disputes), sustainability leads (CCTS evidence), OEMs (module) | BUSINESS §1 |
| Why will the camera work on rice husk, not just wood chips? | Not proven yet. First test is cross-source on public sets; then our own oven-labelled Indian residues; we report the drop | EVAL-PLAN |
| What does CCTS actually need? | Biomass emissions are excluded; fossil displacement and Type II factors need measured NCV and carbon; sampling plans. We supply lot-level evidence, not certification | RESEARCH F-17 |
| What if conformal coverage fails under drift? | ACI adapts α online; we show a live coverage curve; abstain rate is a reported KPI | ML-ARCH §6 |
| Why not RL? | We benchmark offline RL (IQL/CQL) against planning on the ensemble model; safety as a shield outside the learned policy | ML-ARCH §8 |
| How do you protect the passport? | Hash chain + signed device readings; verify in browser and by an independent script | SYSTEM-ARCH §7 |
| What would you do with ₹50k? | Station + emulator; line items in HARDWARE.md | HARDWARE |
| What do you need from Thermax? | A boiler's anonymised signals (shadow mode), fuel lab results, and an SME's weekly hour | BUSINESS §6 |

## 8. What good looks like on 31 Dec / in March
31 Dec: shortlisted and a deployed link. March: parity plot with real oven-dry points, coverage curve, ablation table, a live loop that works on the first try, and a technical summary that states its own limits.
