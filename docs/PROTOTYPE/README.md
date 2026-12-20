---
doc: prototype-index
status: filled
last_updated: 2026-12-20
---
# FuelLens prototype docs (what we actually build, deploy and show)
The product docs (`../01-BUSINESS` … `../04-DELIVERY`) describe the whole company. **This folder is the plan of record for the software we ship on Vercel** for the idea round (screenshots, live link), the shortlist conversation, and the March finale (plus the rig).

| File | Holds | Read when |
|---|---|---|
| `PROTOTYPE-ARCHITECTURE.md` | Scope ladder (Built / Simulated / Rig / Future), how ML runs on Vercel, data, routes, Innomax criteria coverage | before building anything |
| `PROTOTYPE-IMPLEMENTATION-PLAN.md` | Monorepo layout, contracts, ML pipeline commands, test strategy, CI, env, conventions | before writing code |
| `PROTOTYPE-BUILD-PLAN.md` | **Phases P0–P12** with sub-phases, acceptance, **model to use per phase**, evidence checklist | every build session (current phase only) |
| `PROTOTYPE-UI-MAP.md` | Every page and section, the landing page mapped from Bunker/CompostIQ with the Lens hero, which 21st component goes where | any UI work |
| `DEPLOY-AND-GITHUB.md` | GitHub repo setup, branches, CI, Vercel, Neon, secrets, release, README, attribution, privacy | repo and deploy work |

## The prototype in ten lines
1. One Next.js app on Vercel, one Neon database, Bunker shell, husk-amber tokens, **Lens hero**.
2. A **Fuel Twin** (Python) generates lots and boiler series; a TypeScript port powers the what-if page live.
3. **Vision model** (MobileNetV2 → ONNX) trained offline; runs in the browser on `/try` and on seeded lots.
4. **Response model** + EKF baseline trained on the twin; results precomputed for demo scenarios, filter live.
5. **Fusion + self-calibration + ACI** implemented in TypeScript (exact Gaussian solution) with a Python reference and parity tests.
6. **Advisor**: slag forecast and air/feed advice computed offline for scenarios; **shield** is live TypeScript with property tests.
7. **Fuel Passport**: hash chain, in-browser verify, independent `tools/verify.mjs`, tamper demo.
8. **Supplier scorecard, CCTS evidence pack, ROI calculator, pricing hypotheses, competitor table.**
9. Every simulated or demo value is tagged; `/proofs` links each claim to a page, test or figure.
10. Finale adds the physical **Fuel Station** and **hot-water boiler emulator**; the same app runs against them.

## Milestones (dates in `../01-BUSINESS/HACKATHON-PLAN.md`)
| | When | Cut line |
|---|---|---|
| **M0** | 20 Dec | PPT submitted (docs only) |
| **M1 Deck screens + live link** | by 29 Dec | P0–P3, P6, P7 (live, lot, boiler), P9 business/proofs/roadmap, P10 landing, all on simulated and demo data, labelled |
| **M2 Real numbers** | by end Jan | P4–P5 trained models, first parity plot (WoodChip-MC), own-fuel data collection under way |
| **M3 Full prototype + rig** | by mid-Mar | P8, P11, P12; hardware loop running; evaluation report; rehearsed demo |

## Hard rules for builders (copied so you do not need another file)
Measure, don't claim · SIMULATED/DEMO tags everywhere · oven-dry is the truth · advisory only · no paid APIs in dev/tests · secrets only in `.env` · never invent numbers or sources (`../01-BUSINESS/RESEARCH.md`) · **no `git commit`/`git push`/repo creation unless the owner says so** · git identity = GitHub noreply address.
