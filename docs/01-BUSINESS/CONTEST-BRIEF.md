---
doc: contest-brief
status: filled
last_updated: 2026-12-20
---
# Thermax Innomax 2.0: contest brief and the jury's lens
Full research copy: `~/innomax-2026/docs/00-BRIEF.md` and `source/`. This file is what the build team needs.

## 1. Facts (checked 20 Dec 2026)
| Item | Detail |
|---|---|
| Organiser | Thermax Limited (Pune); portal Naukri Campus; contact Innomax@thermaxglobal.com, support@naukricampus.com |
| Portal | naukri.com/campus/contests/innomax-national-innovation-challenge-2026-contest-event-40482 |
| Phases | Register + submit idea (PPT) 5 Nov – **20 Dec 11:59 pm** · evaluation 21–31 Dec (shortlist mail + dashboard by 31 Dec) · prototype build 1 Jan – end Mar 2027 · Grand Finale March 2027 (tentative), Thermax Learning Academy, Pune |
| Team | 3–5 students (1 leader) + 1 faculty mentor, same college; 3rd/4th-year UG engineering; college email IDs; mentor cannot be changed; one idea per team; only the leader uploads |
| Prizes | ₹5 L / ₹3 L / ₹2 L; finalists up to ₹50,000 prototype sponsorship + travel and stay; summer 2027 collaboration with Thermax R&D |
| File | PPT or PDF, named `TeamName_College`, no login-gated links, locked after submission, no late entries |
| Idea evaluation | uniqueness and clarity, innovation, relevance to theme, feasibility, scalability, potential impact |
| Finale deliverables | working table-top prototype + max 5-page technical summary (data, design, calculations, performance); live demo to a senior technical jury |
| Online orientation | Shortlisted teams get an orientation and a Thermax SME/mentor |

## 2. The seven themes and where FuelLens sits
Chosen theme: **5. AI & ML for Productivity & Sustainability** (both sub-briefs: AI for sustainability / emission reporting / resource optimisation, and computer vision + intelligent decision-making + quality monitoring).
How FuelLens touches the others (honest status in `03-SYSTEM/VISION-ARCHITECTURE.md §9`): 1 OT Security (read-only gateway, signed readings, tamper-evident passport) · 2 Energy Security (safe fuel flexibility) · 3 Decarbonisation (more biomass, less coal, MRV evidence) · 4 Circularity (agri-residue to energy, ash tracking, fuel exchange later) · 6 Future Infrastructure (common steam utilities in industrial parks) · 7 Skills (the Fuel Twin as an operator training simulator).

## 3. Rules that bind our design (from the microsite FAQ)
| Rule | What we do |
|---|---|
| Physical table-top prototype expected unless the problem is solely software `[CONFIRMED]` | Finale = Fuel Station + HIL boiler emulator (HARDWARE.md). PPT slide 5 says so plainly. Q-02 asks Thermax whether a software-first round 1 is fine |
| Allowed: Arduino/ESP32, low-voltage sensors, mechanical/thermal/water/air setups, heating below 100 °C | Our design stays inside this list |
| Not allowed: toxic gases, flammable liquids, high pressure, industrial catalysts, readymade kits, hazardous chemicals, high-end R&D | No combustion. Dry biomass samples are combustible solids; handling rules in HARDWARE.md §7; Q-05 asks Thermax |
| Cost ≤ ₹50,000 recommended (template 2.0), 12-week timeline | BOM ≈ ₹29–33k, 12-week plan in HACKATHON-PLAN.md |
| Template: keep the 7 slide titles, delete the guides, one slide each | `PITCH-PPT-CONTENT.md` |
| "Be honest and transparent" (template) | Our honesty rules are a feature, not a footnote |

## 4. What the jury likely rewards `[ASSUMED, from last year's results]`
2025 winners: microalgal air purifier (Thapar), AI HVAC with digital twin and a built mini-HVAC rig (VIT), solar acoustic cooling (CIT). Finalist: boiler digital twin by CSE students. Pattern: a working rig with measured numbers, tied to a Thermax business (boilers, cooling, heat, CO₂), with mentor-driven iteration over four months. Jury: KPIT, Dassault Systèmes, Thermax RTIC and Process Heat heads (digital-twin and simulation literate). So: measured results, honest limits, a real Thermax pain, and a demo that works when touched.

## 5. Our answers to the six criteria
| Criterion | Our answer | Proof |
|---|---|---|
| Uniqueness and clarity | Camera sees it first, boiler confirms later, boiler recalibrates camera | ML-ARCHITECTURE §5, one diagram |
| Innovation | Delay-aware fusion + self-calibration + conformal abstention + evidence ledger | RESEARCH §6 novelty table |
| Relevance to theme | AI/ML on a real industrial sustainability problem; both sub-briefs | CONTEST-BRIEF §2 |
| Feasibility | Public datasets + simulator + ₹30k rig; 12 weeks; risks listed | BUILD-PLAN, HARDWARE |
| Scalability | Software-defined; edge box per feed point; Thermax EDGE Live module; 45k boilers | BUSINESS-CASE, VISION |
| Potential impact | Fuel savings, fewer slag outages, verified biomass share for CCTS | BUSINESS-CASE value stack |
