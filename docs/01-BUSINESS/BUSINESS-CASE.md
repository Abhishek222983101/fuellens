---
doc: business-case
status: filled (assumptions flagged; validate in customer discovery)
last_updated: 2026-12-20
---
# FuelLens: business case
Facts: `RESEARCH.md` (F-ids). Anything marked `[ASSUMED]` is a hypothesis to test in the discovery plan (§9), not a claim. We do not state a TAM we cannot source.

## 1. Who pays, and for what
| Buyer | Pain (evidence) | What they buy | Budget it comes from |
|---|---|---|---|
| **Plant energy manager** (sugar, paper, food, textile, chemicals) | Fuel bill, efficiency swings with moisture (F-08, F-09), slag shutdowns (F-11) | Fuel Radar + advisor | Energy / O&M |
| **Procurement and stores head** | Disputes over delivered quality; no verification (F-12); payment-cut clauses exist (F-13) | Fuel Passport + supplier scorecard | Purchasing; recovered value |
| **Sustainability / CCTS lead** (pulp & paper, textiles, cement captives…) | Must show fossil displacement; Type II emission factors from April 2027 (F-16, F-17) | Evidence pack, sampling-plan support | Compliance |
| **Boiler OEM / service firm** (Thermax, others) | Differentiation; EDGE Live already flags fuel-quality deviations (F-02) | Embedded module, white-label | Product R&D, service revenue |
| **Pellet maker / co-firing power plant** | Quality claims unverifiable (F-12) | Independent lot evidence | QA |
| **Common steam utility in an industrial park** (future) | Many fuel suppliers, many users | Fuel quality layer | Utility ops |

## 2. Value stack for one boiler (parametric, so teams can plug in their own numbers)
Base case from `ml/reference/indirect_efficiency.py` (F-10): **10 TPH, 2.95 kt steam per TPH-year (national mean)**.
| Source of value | Formula | Worked example `[ASSUMED inputs marked]` |
|---|---|---|
| **Fuel saving** from fuel-aware air and feed | fuel spend × % saved | raw agro-residue ₹1.60 cr/yr: **1% = ₹1.6 lakh, 2% = ₹3.2 lakh**; pellets ₹3.66 cr/yr: **1% = ₹3.7 lakh, 2% = ₹7.3 lakh** (F-10). EDGE Live claims 3–5% across asset analytics (F-02); we do not stack on that, we ask for the fuel-awareness slice (hypothesis H6: 1–2 pts, simulated) |
| **Supplier quality recovery** | annual spend × (points over threshold) × penalty rate | raw bales ₹1.6 cr/yr, 5 points over a 25% threshold at 1%/pt (CEEW clause, F-13) → **5% = ₹8 lakh/yr**; only where a clause exists `[ASSUMED]`. Needs independent evidence, which the passport supplies |
| **Avoided slag/fouling outage** | outages/yr × hours × steam value | `[UNKNOWN]` no public frequency data; collect in discovery |
| **Carbon evidence (CCTS)** | tCO₂e of fossil fuel displaced × credit price | `[UNKNOWN]` credit price not yet public in our sources (trading "expected mid-2026", F-16). Value is evidence of displacement and Type II factors, not biomass emissions (F-17) |
| **Compliance** | avoided penalty / retrofit | PM 50 mg/Nm³ NCR (F-15): better combustion helps; we claim no PM result |
Scale: everything above is **linear in boiler size**. India's boilers >10 TPH number ≈ 6,800 with an average of ≈ 40 TPH `[DERIVED: 15% of 45,226 hold 63% of 428 kTPH]`, so a 40 TPH pellet boiler has a ₹14.6 crore fuel bill and **1% = ₹14.6 lakh** (derived).
**Implication:** the case is strongest for **large solid-fuel boilers (≥20 TPH)**, **purchased pellet/briquette fuel**, and **mixed coal + biomass plants under CCTS**. For a 5 TPH rice-mill boiler burning ₹2/kg husk, 1% is under ₹1 lakh/yr, so a ₹1.2 lakh station will not pay back on fuel alone; that segment is served only via an OEM bundle or a shared-station model.

## 3. Market size: what we can and cannot say
| Lens | Number | Label | Reading |
|---|---|---|---|
| Boilers | 45,226 process boilers; 428 kTPH; 48% of capacity on biomass/bagasse | CONFIRMED F-05 | The installed base is real |
| Larger boilers | ≈ 6,800 above 10 TPH, mean ≈ 40 TPH | DERIVED | Primary target |
| Biomass share among larger boilers | unknown; falls above 10 TPH (iFOREST) | UNKNOWN | Plan: assume 30–50% → 2,000–3,400 boilers `[ASSUMED]` |
| Revenue pool at ₹1.5–3 lakh/yr/boiler | ₹30–100 crore/yr | `[ASSUMED]` | **A scenario, not a TAM** |
| India boiler-control market (analyst) | USD 83 M (2026), software ≈ 8% (≈ USD 7 M), 8% CAGR | UNVERIFIED F-27 | Controls-budget market is small; an independent analyst of the same scope gives a different figure |
**Our reading, said openly:** buying budgets in controls are small, so we should not pitch FuelLens as "boiler control software". The money is in **fuel cost, quality disputes and carbon compliance**, budgets that today have no product. We therefore size by **value created per boiler** (§2) and plan on pilots and an OEM channel, not a headline TAM.

## 4. Pricing hypotheses `[ASSUMED, validate with 10 interviews]`
| Tier | Includes | Price idea | Anchor |
|---|---|---|---|
| **Observe** | Fuel Radar, passport, supplier scorecard; station kit | station ₹1.2–1.8 lakh one-time (prototype BOM ≈ ₹26–31k; industrial-grade parts raise cost) + ₹10–15k/month | ≤ 1% fuel saving on a 20 TPH pellet boiler pays it |
| **Advise** | + slag forecast, air/feed advice (shadow → supervised), blend advisor | + ₹10k/month | value-share option: 10–20% of verified fuel saving |
| **Evidence** | + CCTS pack, sampling-plan support, auditor access | + ₹10–15k/month | cost of lab and consultant hours it replaces |
| **OEM** | module in EDGE Live-style platforms | per connected boiler licence | Thermax channel |
Display these on `/business` with the ROI calculator (21st 27098) and Blueprint tiers (28887), every price tagged "hypothesis".

## 5. Competitor map (honest)
| | Fuel estimate **before** burn | Fuel inferred **from boiler** | Camera self-calibrates from boiler | Calibrated intervals + abstains | Evidence ledger / CCTS pack | Writes to control | Strength they have |
|---|---|---|---|---|---|---|---|
| **Thermax EDGE Live** (F-02) | no | partial: flags fuel-quality deviations | no | no | no | no (advisory) | 300+ units, service network, OEM data |
| **Forbes Marshall EverSense** (F-26) | no | no (efficiency monitoring) | no | no | no | no | service network, efficiency track record |
| **Yield Dynamics TC-APC** (F-21) | no | **yes** | no | not stated | no | **yes** (supervisory) | live in India, shadow-mode playbook |
| **NIR / X-ray / microwave analysers** (F-25) | **yes, certified accuracy** | no | n/a | not stated | partial | no | ±0.2% class accuracy, ETV-verified |
| **EddyBits, others** (F-26) | no | no | no | no | PESO logs | no | cheap monitoring |
| **FuelLens** | yes (± interval) | yes | **yes** | **yes** | **yes** | no (advisory) | *nothing yet in the field*: we are early |
**Where we lose:** certified analyser accuracy, installed base, service network, supervisory control. **Where we can win:** cheap early look + boiler confirmation, plus evidence, as an OEM-compatible module. **Do not claim** that a ₹-scale camera beats a calibrated NIR head.

## 6. Go-to-market
1. **Thermax first** (the contest is the door): shortlisted teams get an SME mentor and orientation; finalists get a summer 2027 R&D collaboration. Aim: a joint shadow-mode pilot on an EDGE Live-connected biomass boiler. Integration path: EDGE Live APIs `[UNKNOWN]`; fallback OPC-UA/Modbus read-only (INTEGRATIONS.md).
2. **NCR pellet/briquette plants** under the 50 mg/Nm³ norm (F-15): fuel is bought by the tonne, quality disputes are real, supplier evidence has direct ₹ value.
3. **Pulp & paper and textiles in CCTS** running coal + biomass: evidence of displacement and Type II factors (F-16, F-17).
4. **Pellet suppliers and co-firing buyers**: independent evidence service (F-12).
5. **Industrial-park common steam utilities** (CSE found >50% of boilers there are <2 TPH): future.
Pilot design: 30 days **shadow mode**, no control writes; data read-only; success = estimate error vs the plant's own lab results, lead time, and ₹ value found; exit = signed LOI or ₹ paid pilot.

## 7. Moat and defensibility (what compounds)
Oven-labelled images across fuels, regions and seasons (hard to copy, improves the camera model) · a calibration library: how the boiler response maps to fuel state per boiler type · a trusted evidence format accepted by auditors · integration with an OEM's platform. A fast follower can copy the UI; they cannot copy labelled data and an auditor's trust quickly.

## 8. Risks
| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Camera accuracy too low on Indian residues | medium / high | abstain when unsure; hybrid with a cheap NIR option; own dataset from week 1; honest cross-source numbers |
| Boiler label is biased and corrupts the camera | medium / high | anchor with oven-dry samples; adapt only bias/scale; drift alarm (ML-ARCH §7) |
| Plants will not share data or allow taps | high / medium | read-only, shadow mode, CSV import; on-prem edge |
| Economics weak for small boilers | high / medium | target ≥ 20 TPH, pellets, mixed fuel; OEM bundle |
| Yield Dynamics or EDGE Live adds vision | medium / high | we are the module that works *with* them; evidence ledger and open protocol |
| Safety or liability | low / high | advisory only; no actuator access; IBR and burner safety untouched |
| Sim-to-real gap | high / medium | domain randomisation; RoPE-style calibration set (F-31); emulator labelled; plant pilot before claims |
| Contest rules (software-only, handling biomass) | medium / medium | Q-02, Q-05 to Thermax; rig designed to the allowed list |

## 9. Customer discovery plan (before any pricing claim)
10 conversations in 3 weeks (via faculty mentor, Thermax SME, college alumni, IPPTA/ISMA contacts `[UNVERIFIED contacts]`): 3 sugar/food, 3 paper/textile, 2 pellet-fired NCR plants, 1 pellet supplier, 1 Thermax service engineer. Ask: fuel types and monthly variance; how moisture is checked today and how late; slag shutdown frequency and cost; supplier clauses and disputes; who signs off tools; what they would pay and for what. Record in `OPEN-QUESTIONS.md`; update §2 and §4 with real numbers.

## 10. Impact (honest)
Fuel saved and outages avoided are customer outcomes (hypotheses H6). Climate: biomass CO₂ is treated as biogenic and excluded in CCTS (F-17), so we do not claim tonnes of CO₂ for burning biomass; we claim **verified displacement of fossil fuel** and fewer slag-related outages. Employment/skills: the Fuel Twin as an operator trainer (VISION §9, theme 7).
