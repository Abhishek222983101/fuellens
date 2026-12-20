---
doc: workflows
status: filled
last_updated: 2026-12-20
---
# FuelLens: personas and journeys
Each journey is also an end-to-end test script (`SCENARIOS.md`).

## Personas
| | Who | A day in the job | What they need |
|---|---|---|---|
| **Ravi, boiler operator** | 20 years on rice-husk boilers, Hindi/Marathi first, tablet in the boiler house | watches steam pressure and O₂; adjusts feed and air by experience; fuel arrives wet after rain | "Is this lot wet, and what do I do?" in one glance |
| **Meena, energy manager** | engineer, owns the fuel bill and monthly report | explains efficiency dips to management | proof and ₹ numbers |
| **Imran, purchase head** | buys pellets by the tonne | disputes with suppliers | evidence that survives an argument |
| **Dr. Shah, sustainability lead / verifier** | CCTS monitoring plan | needs traceable, verifiable activity data | method, uncertainty, chain of custody |
| **Anita, Thermax service engineer** | supports EDGE Live customers | diagnoses fuel-related deviations | a fuel-state signal and a shadow-mode pilot |

## WF-1 Lot arrives and is weighed (operator)
Truck → net weight at weighbridge entered or read; tray samples taken per sampling plan (see `HARDWARE §7`) → station: shake, burst of 8 images, weight, probe → quality gate → estimate: type, moisture ± interval, energy per kg ± interval, status chip *Estimate* (slate, dashed) → lot moves to **Estimated**. Screens: `/live`, `/lot/[code]`.

## WF-2 Decision before feeding (operator, manager)
If the interval is wide: **abstain** banner "send for oven sample". If the lot is wetter than the plant's band: the advisor suggests a blend with a drier lot or a feed/air adjustment; the operator accepts, edits or rejects; the choice is logged. Screens: `/lot/[code]`, `/advisor`.

## WF-3 Boiler confirms; camera corrected (system, shown to all)
After the lot reaches the flame (transport delay τ), the response model infers the lot's moisture; the fused estimate tightens and turns teal ("boiler-confirmed"); if steady and confident, the camera's bias/scale state updates; a calibration event is written. If it disagrees strongly with the last oven anchor, self-calibration freezes and an alert appears. Screens: `/lot/[code]` timeline, `/model`.

## WF-4 Advisor in shadow mode (manager)
For 30 days advice is computed but not shown to operators; the system logs what the operator actually did and compares simulated outcome vs actual; a weekly report shows would-have-saved ₹ with intervals. Switch to supervised advice only by manager decision. Screen: `/advisor`.

## WF-5 Supplier dispute (procurement)
Open supplier scorecard → pick lots in dispute → passports show images, weights, estimates, boiler confirmations and any oven samples → evidence PDF with method and uncertainty → penalty calculator applies the contract clause the user typed. Screens: `/supplier/[id]`, `/passport/[code]`.

## WF-6 Monthly carbon evidence pack (sustainability lead)
Pick a period → pack lists lots, mass, NCV (estimate or lab override), biogenic vs fossil split, thermal substitution rate, references to the plant's sampling plan and lab certificates → CSV/PDF "evidence, not certification". Screen: `/ccts`.

## WF-7 Anchor day: oven-dry samples (operator, hardware lead)
Weekly: take 3 trays, weigh, dry at 105 ± 2 °C to constant mass (IS 17655 / ISO 18134), weigh again, enter on `/lot/[code]` → ground-truth event; metrics and calibration anchor update; coverage curve shows new points. In the contest: this produces the parity plot.

## WF-8 Onboard a boiler (platform admin)
Create plant and boiler → map signal names to roles (steam flow, O₂ …) → upload 24 h of history or connect read-only → set safety band and transport delay estimate → run shadow mode. Screen: `/boilers`.

## WF-9 Tamper and audit (auditor)
Open passport → Verify in browser (events tick down, seal stamps) → run `node tools/verify.mjs LOT-…` → edit one event in the database with the tamper tool → verify again: chain breaks at that event. Screens: `/passport/[code]`, `/verify`.

## WF-10 Judge tour (3 minutes, no login)
`/` landing with Lens hero → `/live` Fuel Radar → `/lot/LOT-DEMO-0042` → `/boiler` what-if → `/passport/LOT-DEMO-0042` verify → `/business` ROI → `/proofs`. Each stop opens a real page; simulated data is tagged.
