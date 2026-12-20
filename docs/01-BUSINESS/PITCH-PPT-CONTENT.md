---
doc: pitch-ppt-content
status: filled
last_updated: 2026-12-20
---
# FuelLens: PPT content and design brief (Thermax Innomax 2.0)
**For the deck team.** Each slide: what the template asks, the **RIGHT side** (words), the **LEFT side** (visual + image prompt), speaker notes, footer sources. Facts and ids: `RESEARCH.md`.

**Template:** the portal serves it after login; the microsite copy is `~/innomax-2026/source/idea-submission-template-25sep.pptx` ("Thermax – InnoMax 2.0": cost ≤ ₹50k, 12-week timeline). The older `…2dec.pptx` is last year's (≤ ₹20k, 10 weeks); **download from the portal and use that one** (Q-04). Keep the **7 slide titles**, delete the [GUIDE] boxes, one slide each, legible fonts. **File name `TeamName_College`.** Upload PPT or PDF through the portal only; the leader uploads; no resubmission.

> ⚠️ **Read before building**
> 1. Write every line in your own words. Keep the facts and sources. Judges are engineers (Thermax RTIC/Process Heat, KPIT, Dassault Systèmes); generic text is obvious. Draw the architecture diagram yourselves.
> 2. Never put an unmeasured number on a slide without the word **target** or **estimate**. The template says "be honest and transparent".
> 3. Show the novelty honestly: slide 4 says what is known and what is ours.
> 4. Deadline: **20 Dec, 11:59 pm IST.** The portal auto-closes.

---

## 0. Slide design system (every slide)
Matches the app (Bunker shell, `03-SYSTEM/DESIGN-SYSTEM.md`) so screenshots sit naturally.
| Token | Value | Use |
|---|---|---|
| Background | `#FAFAFA` | slide area |
| Ink | `#09090B` | headlines, body, measured data |
| Accent | **Husk amber `#B45309`** (5.0:1 on white) | ONE highlight per slide (the key number) |
| Estimate | Slate `#3F5A86` | anything estimated: dashed lines, "Estimate" tag |
| Fused (boiler-confirmed) | Teal `#0F766E` | the fused estimate, the "confirmed" mark |
| Good / Risk | `#0F7B4B` / `#C2261B` | pass / fault only |
| Headline font | Instrument Serif (free) | 32–40 pt |
| Body | Inter Tight or Source Sans | 14–16 pt, ≤ 6 bullets, ≤ 12 words each |
| Numbers/codes | IBM Plex Mono | `LOT-0042`, `7.2 MJ/kg` |
| Grid | 16:9, **left 55% visual, right 45% text**, 0.5" margins | |
Layout:
```
┌──────────────────────────────────────────────────────────────┐
│ [Team name strip]                       SLIDE TITLE (template) │
├───────────────────────────────┬──────────────────────────────┤
│     LEFT: VISUAL              │  Headline (one sentence)      │
│     (screenshot, photo of     │  • bullet                     │
│      rig, or diagram)         │  • bullet                     │
│                               │  ★ Key number in amber        │
├───────────────────────────────┴──────────────────────────────┤
│ Sources: short refs                              [footer bar] │
└──────────────────────────────────────────────────────────────┘
```
**Image prompts:** image models garble text; ask for shapes and empty label boxes, type labels yourselves. **STYLE PREFIX:** *"Flat editorial illustration, off-white background (#FAFAFA), near-black ink lines (#09090B), one husk-amber accent (#B45309), muted slate blue (#3F5A86) for secondary, teal (#0F766E) for one confirming element, hand-drawn notebook feel, generous whitespace, no gradients, no glow, no purple, no photorealism, no text, blank rounded label boxes where text will go, 4:3 panel, high resolution."* **Prefer real:** a photo of the rig (even half-built), real app screenshots (`docs/PROTOTYPE/screens/deck/` once built), a real plot from our evaluation.

---

## SLIDE 1: Project Overview
_Template asks: category, college, project title, team name, faculty mentor, members (role and stream)._
| Field | Fill with |
|---|---|
| Category | **AI & ML for Productivity & Sustainability** |
| Project title | **FuelLens: know the fuel before it burns** |
| Team / College / Mentor | _<fill>_ (mentor cannot be changed after nomination) |
| Members | name · role (Platform/UI · ML+Sim · Hardware · Data/Pitch) · stream |
**Left:** a hero frame: a photo of fuel (rice husk) with a circular lens showing numbers over it ("moisture 31% ± 4 · 9.0 MJ/kg"). Use a real photo of our samples. **Image prompt if none:** STYLE PREFIX + *"A heap of rice husk on a conveyor belt seen from above; a round magnifying lens in the middle with a thin amber ring and three blank label boxes; a small boiler outline in the background. No text."*
Speaker note (15 s): "Biomass boilers burn fuel nobody can measure in time. FuelLens measures it before it burns, confirms it after, and keeps the proof."

---

## SLIDE 2: Problem Statement
_Template: real problem, data, who is affected; not generic._
### RIGHT
**Headline:** Boilers are tuned for a fuel that is not on the conveyor.
- India runs **45,226 process boilers**; **48%** of capacity burns biomass or bagasse (iFOREST 2025)
- Fuel moisture arrives anywhere from **10% to 50%**; lab results come hours later
- Same dry fuel at 40% vs 20% moisture: **−31% energy per kg**, **−7.6 pts efficiency** (our calculation, rice-husk-like fuel)
- Wet or ash-rich fuel slags and fouls tubes; chlorine corrodes them
- Nobody verifies what was delivered: top-of-truck sampling hides poor fuel (CSE)
- ★ **31%** less energy per kg as moisture goes 20% → 40%
**Who is hurt:** plant operators (blind tuning), energy managers (fuel bill, outages), buyers (disputes), obligated entities (evidence).
### LEFT
A **chart you produce**: efficiency vs moisture curves for rice-husk-like and wood-chip-like fuel from `ml/reference/indirect_efficiency.py` (table in `RESEARCH.md F-09`). Ink line = model output, label "model, illustrative composition". One amber dot at 20% and 40%.
Speaker (45 s): "A boiler's controller sees oxygen and pressure, never the fuel. Moisture alone moves energy per kilo by a third. Operators feed by weight or screw speed, so wet lots silently starve the boiler and dry lots waste air. And no one can prove what was delivered."
Sources: iFOREST 2025 · Leinonen India biomass report · CSE co-firing report · our indirect-method calculation (formulas: BEE/ASME PTC 4; Phyllis2).

---

## SLIDE 3: Why This Problem Matters
### RIGHT
**Headline:** The fuel problem now has a price tag, a regulator and a deadline.
- **Money:** a 10 TPH boiler spends **₹1.6–3.7 crore/yr** on fuel; each 1% saved is **₹1.6–3.7 lakh** (derived, ₹2/kg raw, ₹6.5/kg pellets); scales linearly with size
- **Air:** CAQM tightens PM to **50 mg/Nm³** for Delhi-NCR boilers from Aug–Oct 2026; poor combustion on wet fuel is part of why biomass boilers struggle to comply
- **Carbon:** India's CCTS binds **490 entities**; biomass emissions are excluded, so value lies in **proving fossil fuel was displaced**; site-specific emission factors become mandatory from **April 2027**
- **Reliability:** paper-mill mixed-fuel boilers run ~11% biomass vs ~24% achievable; slagging and corrosion are the brakes
- **Scale:** process steam is 38% of industrial energy and ≈7% of national GHG
- ★ **45,226** boilers, **428 kTPH**
### LEFT
India map tile grid (top 8 states by boiler count: Gujarat 7,891; Maharashtra 5,049; Tamil Nadu 3,958; Andhra Pradesh 3,057; Uttar Pradesh 2,798; West Bengal 2,426; Haryana 2,371; Odisha 2,111) with circle size by count, amber for Maharashtra (Thermax home). Draw it yourselves from the iFOREST table.
Speaker (40 s): "This is not a niche. Half of India's steam capacity burns biomass. The state is tightening air limits and starting a carbon market that excludes biomass emissions, so the winners are plants that can prove how much fossil fuel they displaced, and fuel they can describe."
Sources: iFOREST 2025 · CAQM Dir. 98 (20 Feb 2026) · BEE CCTS procedure · PIB 22 Jan 2026 · IPPTA 2026.

---

## SLIDE 4: Proposed Solution Concept
### RIGHT
**Headline:** The camera sees the fuel first. The boiler confirms it later. The boiler also keeps the camera honest.
1. **Look:** camera + scale at the feed point estimate fuel type and moisture, with an interval
2. **Listen:** a model reads O₂, steam and furnace temperature and infers the same fuel state ~20 min later (published method)
3. **Fuse:** a delay-aware Bayesian filter combines both; boiler confirmation recalibrates the camera (no oven trips)
4. **Trust:** conformal intervals; the system abstains when unsure
5. **Advise (advisory only):** slagging forecast, excess-air and feed advice, wet/dry blend suggestion; safety limits outside the ML
6. **Prove:** hash-chained Fuel Passport per lot, CCTS-style evidence, supplier moisture report
**What is known / what is ours:** camera moisture models and boiler-response soft sensors are published (and one is sold in India). **Ours:** the fusion, the self-calibration, calibrated abstention, and the evidence ledger. We found no published combination (searched Dec 2026).
**Fit:** an add-on to Thermax EDGE Live: it models the asset, FuelLens models the fuel.
### LEFT: the concept diagram (draw it)
```
 Fuel station (camera · scale · probe) ──► VISION model ──┐ early estimate (t₀)
                                                         ├─► FUSION (delay-aware filter) ─► Advisor · Passport
 Boiler signals (O₂ · steam · furnace T) ► RESPONSE model ┘ late confirmation (t₀+τ)
                        ▲                                          │
                        └──── boiler confirmation recalibrates camera ┘
```
Colours: vision = slate dashed, boiler = ink, fused = teal solid, calibration loop = amber arrow.
Speaker (50 s): "Boiler-response sensors exist, but they only learn about wet fuel about twenty minutes after it was loaded. Cameras see it at once but drift. We fuse the two in a filter that knows about the delay, and we let the boiler's confirmation correct the camera, so it stays calibrated without lab trips. Every lot gets a signed record."
Sources: Kortela & Jämsä-Jounela 2012/2014 · Zemann 2020 · Challa 2002 · Gibbs & Candès 2021 · MoistNet 2024.

---

## SLIDE 5: Prototype Design & Working Principle
### RIGHT
**Headline:** Software twin first, a table-top rig after, honest about what is simulated.
**Round 1 (software, deployed, all simulated parts labelled):**
- **Fuel Twin:** combustion + boiler + fouling simulator seeded from Indian biomass data (Phyllis2, NIBE)
- **Vision model:** MobileNetV2 fine-tuned on 1,600 oven-labelled images, then on our own Indian residues
- **Response model:** sequence model trained on the twin, with a physics-filter baseline
- **Fusion + conformal** engine, **Fuel Radar** dashboard, **Fuel Passport** with in-browser verify
**Finale (physical):** a **Fuel Station** (LED camera box, load cell, moisture probe, Raspberry Pi) and a **hot-water boiler emulator** (24 V heater, pump, sensors) that responds to the fuel's energy. **No combustion, low voltage, under 100 °C** (contest rules).
**Why feasible in 12 weeks:** every ML block has a public dataset or simulator to start from; hardware is off-the-shelf.
### LEFT
Two panels: (a) screenshot of the Fuel Radar dashboard; (b) a hand-drawn rig sketch: tray on load cell under a lit camera box → hopper → hot-water loop with heater, pump, radiator, sensors. Label "SIMULATED flue gas".
Speaker (45 s): "Round one is software, deployed and clickable, with every simulated number labelled. In the finale a tray of real husk is weighed and photographed, and its energy drives a small hot-water loop that behaves like a boiler. We do not burn anything."

---

## SLIDE 6: Material List + Timeline
### RIGHT
**Headline:** ≈ ₹26–31k of parts (estimates), 12 weeks, one lab oven for ground truth.
| Group | Items | ≈ ₹ |
|---|---|---|
| Station | Raspberry Pi 5 kit · USB 8 MP camera · LED box · 10 kg load cell + HX711 · moisture probe · 2 DS18B20 | 14,500 |
| Boiler emulator | 24 V heater + PSU + MOSFET · pump · small plate heat exchanger · radiator + fan · reservoir · 4 temperature probes · flow sensor | 7,700 |
| Control and misc | 2 × ESP32 · INA219 · fuse, e-stop, glands, wire, enclosure | 3,500 |
| Contingency 20% | | ≈ 5,000 |
**Bought:** all electronics. **Fabricated:** camera box, tray, plumbing mount. **Oven drying:** college lab oven/moisture balance (IS 17655 method).
**12 weeks (1 Jan – end Mar):** W1–2 twin + fuel database · W3 vision baseline · W4–5 response model · W6 fusion + conformal · W7 advisor + shield · W8 passport + UI · W9–10 own-fuel dataset + hardware · W11 integration + ablations · W12 report + demo.
### LEFT
A Gantt you draw (12 columns, amber for ML, ink for hardware, slate for evaluation) plus a photo of the parts table or a labelled exploded sketch.
Speaker (35 s): "Costs are estimates until bought. Thermax finalist sponsorship covers more. Our one non-electronic need is an oven, which every engineering college has."
Sources: robu.in / robodium listings (11 Dec 2026, per our earlier build) · BIS IS 17655.

---

## SLIDE 7: Expected Output / Performance Metrics
### RIGHT
**Headline:** Six numbers we will measure, each against an outside check. All are targets today.
| # | Target (to be measured) | Outside check |
|---|---|---|
| H1 | Image-only moisture error ≤ **5 pts** in-domain; ≤ **8 pts** on an unseen source | oven-dry moisture (105 °C, IS 17655) |
| H2 | After boiler fusion: ≤ **3 pts** (emulator lots) | simulator truth + oven-dry on lots we prepare |
| H3 | 90% intervals cover **≥ 88%** of truths | held-out lots, coverage curve |
| H4 | A wet lot is flagged **before** its effect reaches the boiler | lead time vs transport delay |
| H5 | Slag-risk forecast AUROC **≥ 0.8** (simulated) | simulator labels |
| H6 | Simulated efficiency **+1 to +2 pts** vs fixed excess-air operation | BEE indirect method |
| H7 | **100%** of tampered passports caught | independent verifier script |
**Everything simulated is labelled SIMULATED.** We report misses too.
### LEFT
A real figure from our evaluation when we have it. For the idea round, draw the **parity plot template**: x = oven-dry moisture, y = FuelLens estimate, dashed 45° line, grey band = 90% interval, empty points. Caption "to be filled from week 11".
Speaker (40 s): "We chose outside checks before we built anything: oven-dry moisture, simulator truth, the BEE heat-loss method and an independent verifier. If we miss, the deck will say so."
Sources: IS 17655 / ISO 18134 · BEE/ASME PTC 4 · Gibbs & Candès 2021.

---

## Judge Q&A prep: see `HACKATHON-PLAN.md §7`.

## Finale deck outline (March, 10 min + live demo)
1. Problem and numbers (1 min) · 2. Live demo at the table: weigh, photograph, estimate, feed the emulator, watch confirmation and camera correction (3 min) · 3. What is new and what is not (1 min) · 4. Results: parity plot, coverage curve, ablation table, simulated efficiency (2 min) · 5. Passport verify + tamper (1 min) · 6. Business and scale: EDGE Live module, value stack (1.5 min) · 7. Limits and next steps (0.5 min). Technical summary ≤ 5 pages: data, design, calculations, performance.

## Final checklist before submitting
- [ ] Every line in our own words, every number sourced or marked target/estimate
- [ ] Architecture diagram drawn by us; efficiency chart from our script
- [ ] Template from the portal, 7 titles kept, guides deleted
- [ ] File named `TeamName_College`, PPT or PDF, no login-gated links
- [ ] Faculty mentor nominated (cannot change), all members verified by email
- [ ] Submitted before 11:59 pm; confirmation mail/SMS received
