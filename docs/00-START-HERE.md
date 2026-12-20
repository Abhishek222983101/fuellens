---
doc: start-here
status: filled
last_updated: 2026-12-20
---
# FuelLens: start here
> **Know the fuel before it burns.** FuelLens estimates the moisture, energy and slagging risk of biomass fuel from a camera on the feed conveyor *before* it burns, confirms it from the boiler's own response *after* it burns, lets the boiler recalibrate the camera, and writes a tamper-evident Fuel Passport for every lot. Built for Thermax Innomax 2.0 (theme 5, AI & ML for Productivity & Sustainability).
> New to the project: read `01-BUSINESS/PROJECT-OVERVIEW.md`. Deck team: `01-BUSINESS/PITCH-PPT-CONTENT.md`. Builders: `PROTOTYPE/README.md`.

## Two document sets
| Set | Folder | What it is | Use it for |
|---|---|---|---|
| **Product** (full vision) | `01-BUSINESS` … `04-DELIVERY` | The whole product: market, vision, system architecture, ML, implementation plan, build plan | Judges' "how does this scale?" questions, the finale technical summary, the pitch |
| **Prototype** (what we ship) | `PROTOTYPE/` | The software we deploy to Vercel for the PPT and the finale: scope ladder, architecture, UI map, implementation plan, build plan, GitHub + deploy guide | **Every build session** |

## Read in this order (read only what the task needs)
| File | Holds | Read when |
|---|---|---|
| `PROTOTYPE/README.md` | Index of the prototype set + the 10-line summary | First |
| `PROTOTYPE/PROTOTYPE-BUILD-PLAN.md` | **Phases P0–P12, sub-phases, acceptance, model per phase** | Every build session (current phase only) |
| `PROTOTYPE/PROTOTYPE-IMPLEMENTATION-PLAN.md` | Repo layout, contracts, ML pipeline steps, testing, CI, deploy | Before writing code |
| `PROTOTYPE/PROTOTYPE-ARCHITECTURE.md` | What is Built / Simulated / Future | While building |
| `PROTOTYPE/PROTOTYPE-UI-MAP.md` | Every page, section, copy, and which 21st component goes where | Any UI work |
| `03-SYSTEM/ML-ARCHITECTURE.md` | Models, data, uncertainty, training, evaluation | ML work |
| `03-SYSTEM/SIMULATOR-SPEC.md` | The Fuel Twin physics + reference numbers | Simulator work |
| `03-SYSTEM/SYSTEM-ARCHITECTURE.md` · `VISION-ARCHITECTURE.md` | Full product design and the seven-theme story | Depth questions |
| `03-SYSTEM/HARDWARE.md` | Fuel Station + HIL boiler emulator, BOM, safety | Hardware work |
| `03-SYSTEM/DESIGN-SYSTEM.md` · `COMPONENTS-21ST.md` | Tokens, anti-slop rules, the 24 fetched components | Any UI work |
| `01-BUSINESS/RESEARCH.md` | Every fact with a source id (F-xx) | Before writing any number |
| `01-BUSINESS/BUSINESS-CASE.md` | Market, value pool, pricing, GTM, competitors | Deck slide 6, business questions |
| `01-BUSINESS/CONTEST-BRIEF.md` · `HACKATHON-PLAN.md` | Innomax rules, jury lens, roles, 12-week plan, Q&A | Planning, pitch prep |
| `04-DELIVERY/DECISIONS.md` · `OPEN-QUESTIONS.md` · `EVAL-PLAN.md` | Locked choices · unknowns · how we prove it | Session start |

## Current state (20 Dec 2026)
| | |
|---|---|
| Stage | **Documentation complete, no code yet.** Idea PPT due 20 Dec 11:59 pm IST; shortlist by 31 Dec; build 1 Jan – end Mar 2027; finale March 2027, Pune |
| Next | Submit the PPT. Then PROTOTYPE phases P0–P6 (software, deployed on Vercel) before the shortlist mail; hardware from W2 |
| Blocking questions | Q-01 team + roles · Q-02 is software-only OK for round 1 · Q-03 video required? · Q-05 may we handle dry biomass samples at the finale |
| Live link | none yet |

## Hard rules
1. **Measure, don't claim.** Estimates are always ranges with a stated method; simulated values carry a `SIMULATED` tag everywhere.
2. **Honest novelty.** "Fuel-from-flame" is published prior art (Kortela, Zemann) and sold by others. Our claim is the *fusion with vision + self-calibration + conformal guarantees + evidence ledger* (see `01-BUSINESS/RESEARCH.md` §6).
3. The outside check for "right" is oven-dry moisture (ISO 18134 / IS 17655), never our own opinion.
4. Advisory only. Nothing in FuelLens writes to a boiler; safety limits sit outside every model.
5. `batch_events` (passport chain) is append-only.
6. No paid API calls in dev or tests; secrets only in `.env`.
7. Never invent numbers or sources. Unverified goes to `04-DELIVERY/OPEN-QUESTIONS.md`.

## Truth labels
`[CONFIRMED]` source says it · `[DERIVED]` we computed it from confirmed inputs · `[ASSUMED]` our inference · `[UNKNOWN]` → OPEN-QUESTIONS · `[DECISION]` → DECISIONS
