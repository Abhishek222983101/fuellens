---
doc: prototype-build-plan (plan of record, live checklist)
status: planned
last_updated: 2026-12-20
---
# FuelLens prototype: build plan (phases P0–P12)
> **Status 21 Dec 2026: P0–P10 and P12 done on the data available (limits in CURRENT-STATE); P11 is software-only because no hardware exists. Not done: Indian-fuel data, real boiler data, rig, 21st integration.** The authoritative table is `../04-DELIVERY/CURRENT-STATE.md`.

Builds `PROTOTYPE-ARCHITECTURE.md` per `PROTOTYPE-IMPLEMENTATION-PLAN.md`; look and pages: `PROTOTYPE-UI-MAP.md`. Paste-in session prompt: `../04-DELIVERY/BUILD-PROMPT.md`.

## Milestones
| | Date | Cut line |
|---|---|---|
| **M1 deck screens + live link** | by 29 Dec | P0, P1, P2 (2.1–2.5), P3, P6 (TS on simulated data), P7 (7.1, 7.2, 7.6), P9, P10: landing, live, lot, boiler, business, proofs, roadmap, passport verify; all labelled |
| **M2 real numbers** | end Jan | P4, P5 trained; first parity plot; own-fuel collection running |
| **M3 full prototype + rig** | mid-Mar | P7 rest, P8, P11, P12 |

## Which Claude model for what (token plan, company account: be frugal)
| Use | Model | Examples |
|---|---|---|
| **Opus 5.5** (only for the marked reviews/design) | hardest reasoning once | simulator equations review (2.6), passport/ingest security review (3.6), fusion + self-calibration maths (6.1, 6.5), shield spec + property tests (7.3), evaluation protocol (12.1), final review (12.6) |
| **Sonnet 5** (default builder) | everything else | scaffolding, UI, ingest, training scripts, filters, tests, docs sync |
| **Haiku** (mechanical, cheap) | wide searches, loaders, seeds, screenshots, boilerplate | dataset fetch scripts, seed generators, `shoot` runs, README tables, grep sweeps |
Rules: one phase per session, `/compact` at the end; `graft ask`/`rg` before reading; Context7 for library docs (never from memory); no paid API calls; Exa only for a fact a sub-phase needs (≤ 5 queries per session); training runs on free GPU/CPU outside Claude.

## Difficulty (hardest first)
① P6 Fusion ★★★★★ · ② P5 Response ★★★★★ · ③ P4 Vision ★★★★☆ · ④ P3 Ingest+chain ★★★★☆ · ⑤ P2 Twin ★★★★☆ · ⑥ P7 Advisor/shield ★★★★☆ · ⑦ P11 Rig ★★★★☆ · ⑧ P0 Port ★★★☆☆ · ⑨ P1 Data ★★★☆☆ · ⑩ P8 Passport/supplier/CCTS ★★★☆☆ · ⑪ P10 Landing ★★★☆☆ · ⑫ P9 Business/proofs ★★☆☆☆ · ⑬ P12 Eval/report ★★★☆☆
```mermaid
flowchart LR
 P0["P0 Repo + shell"] --> P1["P1 Data + seed"] --> P2["P2 Fuel Twin"] --> P3["P3 Ingest + chain"]
 P2 --> P6["P6 Fusion + calibration"]
 P2 --> P4["P4 Vision"] --> P6
 P2 --> P5["P5 Response"] --> P6
 P3 --> P7["P7 Live · Boiler · Advisor"]
 P6 --> P7 --> P8["P8 Passport · Supplier · CCTS"] --> P9["P9 Business · Proofs · Roadmap"] --> P10["P10 Landing + polish"] --> M1(("M1 29 Dec"))
 P11["P11 Rig (parallel)"] --> P12["P12 Evaluation + demo"]
 P10 --> P12 --> M3(("M3 mid-Mar"))
```
Phase gate (all must hold before the next): tests green (`pnpm test`, `pytest`), lint, typecheck, build; acceptance ran with evidence recorded below; ATTACK IT done for new routes/inputs (internet with curl, wrong role, forged station, careless operator); screenshots at 1440 and 390 compared with the reference; `npx impeccable detect` clean; CURRENT-STATE honest (nothing simulated marked live); 5-line status: built · proven (numbers, paths) · still simulated · live URL · next.

---
## P0 Repo, shell, Vercel preview ★★★ ≈ 4 h · Sonnet
Skills: `charles-unslop` after. Stop and ask for: GitHub/Vercel access.
- [ ] 0.1 Scaffold workspace per IMPLEMENTATION §1 inside `~/innomax-fuellens` (docs already there); Node 22, pnpm; `.gitignore` per §1; `.env.example`.
- [ ] 0.2 Copy shell and trust files per UI-MAP §6; delete compost code; `pnpm build` green with placeholder copy.
- [ ] 0.3 Tokens (UI-MAP §2); `DataTag` kinds (live, lab, estimate, confirmed, sim, replay, demo); rename components.
- [ ] 0.4 Header, footer, tour bar (8 stops), `/login` with 5 roles + `requireRole`.
- [ ] 0.5 Leftover-word grep clean; CI skeleton (`ci.yml`); Python env + `requirements` pinned after checking docs.
- [ ] 0.6 Vercel preview (owner links the project; see DEPLOY-AND-GITHUB).
**Accept:** shell builds, preview URL loads `/` and one inner page; side-by-side with CompostIQ shots (same spacing, fonts, frames; amber not ember).

## P1 Data, seed, tags ★★★ ≈ 3 h · Sonnet (+ Haiku for seed generators)
- [ ] 1.1 `db/schema.sql` per DATA-MODEL ● tables; append-only trigger on `passport_events`; tag CHECK constraints.
- [ ] 1.2 `db-push` and `db-seed`: 2 plants, 3 boilers, 5 suppliers with contracts, 5 roles, demo lots (stub generator now; twin JSON after P2).
- [ ] 1.3 Typed repo layer; `DataTag` required in every row type.
- [ ] 1.4 `tests/db.test.ts`: trigger blocks UPDATE/DELETE; bad tag rejected.
**Accept:** seeded DB on a Neon branch; tests green.

## P2 Fuel Twin ★★★★ ≈ 6 h · Opus review, Sonnet build
- [ ] 2.1 `fuelsim.fuel`: composition → HHV/LHV, theoretical air, indirect efficiency; **matches the reference table within ±0.5 pt** (SIM-T1).
- [ ] 2.2 Dynamics (RK4, 1 s): transport, drying, burn-out, furnace, drum, superheater, fouling, controllers, sensors; domain randomisation (SIMULATOR-SPEC §4).
- [ ] 2.3 Lot and scenario generators; six scenarios JSON (wet-after-rain, steady dry, pellet shortage, sensor freeze, calibration drift, load ramp).
- [ ] 2.4 `fuelsim run` CLI, Parquet + hashes + `simulated:true`.
- [ ] 2.5 TS port `packages/fuelmodel` + parity test with the table.
- [ ] 2.6 **Opus review:** energy/mass balance (SIM-T2), delay shape (T3), fouling (T4), randomisation coverage (T5).
**Accept:** `pytest` green; 2,000 episodes generated; what-if library returns the table values.

## P3 Ingest, passport chain, verify ★★★★ ≈ 4 h · Sonnet (port), **Opus security review**
- [ ] 3.1 `tools/provision-station.mjs`: 32-byte secret printed once; stored AES-256-GCM; fingerprint shown.
- [ ] 3.2 `packages/passport`: canonical JSON, hash, verify; vectors file.
- [ ] 3.3 `POST /api/device/ingest` and `/api/boiler/ingest` (IMPLEMENTATION §4.1–4.2); quarantine; rate limit.
- [ ] 3.4 `tools/{sign-sample,tamper,untamper,verify}.mjs` (verify is an independent re-implementation).
- [ ] 3.5 Tests: good, flipped byte, replay, gap, oversized, bad JSON, unknown station, chain tamper at exact seq, browser = Node bytes.
- [ ] 3.6 **Opus review.**
**Accept:** all green; `curl` sample stored; tamper tool breaks exactly one event.

## P4 Vision v1 ★★★★ ≈ 8 h · Sonnet, Haiku for loaders, Opus for eval protocol (12.1 early)
- [ ] 4.1 Fetch scripts + checksums + `data/LICENCES.md`; **Q-09 Kaggle licence recorded**.
- [ ] 4.2 Loaders and **lot/source splits**; baselines: mean predictor, plain CNN.
- [ ] 4.3 MobileNetV2 multi-view model (type + quantile heads); training config v1; 3 seeds.
- [ ] 4.4 CQR calibration; coverage report; cross-source test reported separately.
- [ ] 4.5 ONNX + int8; accuracy drop < 0.5 pt; `/try` runs it in the browser.
- [ ] 4.6 Quality gate rules (sharpness, saturation, occupancy, foreign object) with tests.
- [ ] 4.7 `ml/report.md` vision section.
**Accept:** in-domain and cross-source MAE/RMSE/R² and coverage written, whatever they are.

## P5 Response model ★★★★★ ≈ 8 h · **Opus** design, Sonnet build
- [ ] 5.1 B-EKF baseline (Python + TS). 5.2 Window features + B-GBM. 5.3 R-TCN + CQR. 5.4 NPE head (stretch). 5.5 Regime gate (Python/TS vectors). 5.6 Evaluate on twin truth; delay sweep; misspecification note.
**Accept:** table of EKF vs GBM vs TCN (and NPE) with intervals; gate tests green.

## P6 Fusion, self-calibration, ACI ★★★★★ ≈ 6 h · **Opus** maths, Sonnet code
- [ ] 6.1 `fusion_ref` (Python): Bayesian deconvolution, kernel with τ grid, self-calibration RLS with pins and caps, confirmation-bias guard, ACI.
- [ ] 6.2 `packages/fusion` (TS) + parity vectors.
- [ ] 6.3 Scenario runs: drift injection, bias injection, regime gate, oven anchors.
- [ ] 6.4 `ConfirmTimeline` component with text summary.
- [ ] 6.5 **Opus review** of maths and wording ("we found no published combination…").
**Accept:** fused error ≤ best single in ≥ 80% of simulated lots; drift test returns camera error under threshold; guard freezes on a biased boiler; coverage within ±3 pts of nominal in simulation.

## P7 Live, boiler, advisor ★★★★ ≈ 8 h · Sonnet, **Opus** for shield (7.3)
- [ ] 7.1 `/live` Fuel Radar. 7.2 `/boiler` what-if + sankey. 7.3 `packages/shield` + property tests; `/advisor` with shield demo. 7.4 slag forecaster + offline planner outputs per scenario. 7.5 blend advisor. 7.6 SSE stream + sim tick (Action + heartbeat).
**Accept:** judge-tour stops 1–4 work on the preview; shield never passes an unsafe case in 10,000 random trials.

## P8 Passport, supplier, CCTS ★★★ ≈ 5 h
- [ ] 8.1 `/passport/[code]` ash-paper label + Verify + tamper demo. 8.2 `/verify`. 8.3 `/supplier/[id]` calendar, scorecard, penalty calculator, evidence export. 8.4 `/ccts` pack (CSV/PDF) with formulas and "evidence, not certification".
**Accept:** totals equal sums of passports; sample pack opens; tampered lot shows the broken event.

## P9 Business, proofs, roadmap, model, how, status ★★ ≈ 5 h
- [ ] 9.1 `/business` ROI + tiers + compare (BUSINESS §2, §4, §5) all tagged Hypothesis. 9.2 `/proofs` from `proofs.json` (CI checks). 9.3 `/roadmap`. 9.4 `/model` (cards, ablation placeholders, live-vs-precomputed disclosure). 9.5 `/how/*`, `/status`, `/docs`.
**Accept:** every proof row opens; ROI equals hand calculation.

## P10 Landing, polish, deploy, deck capture ★★★ ≈ 6 h · Sonnet
Skills: `frontend-design`, `charles-design-laws`, `charles-unslop`, `charles-ux-animation`, `charles-polish`, `impeccable`.
- [ ] 10.1 Landing per UI-MAP §5.1 with the Lens hero; keyboard spots; reduced motion. 10.2 Integrate 21st components per COMPONENTS-21ST (log each). 10.3 Loading/empty/error states; keyboard paths; aria-live. 10.4 Lighthouse/axe, 390 px overflow checks. 10.5 `node tools/shoot.mjs docs/screens/deck <routes> light`; deck screenshots. 10.6 Deploy production on Vercel; smoke-curl live routes.
**Accept:** M1 gate; screenshots next to references; `impeccable detect` clean.

## P11 Rig (hardware track, R3, parallel; hardware work is done with the hardware lead) ≈ 25 h
- [ ] H0 order parts; oven access (W1) · H1 camera box + scale + capture app + gate (W2–W3) · H2 own-fuel dataset: ≥ 5 fuels × 4–5 levels × 20 trays, oven labels (W1–W10) · H3 emulator build, safety sheet (S-1…S-9) passed on camera (W9–W10) · H4 station → ingest, emulator ↔ twin at 1:60 (W11) · H5 calibration files (W11) · H6 rehearsal and backup recording (W12).
Firmware rules: outputs OFF at boot; caps in config with hard maxima compiled in; the agent never wires mains; native tests (`pio test -e native`).
**Accept:** HARDWARE §8 sheet all pass; one end-to-end lot through the rig.

## P12 Evaluation, report, rehearsal, release ★★★ ≈ 10 h · **Opus** for 12.1 and 12.6
- [ ] 12.1 Freeze protocol (EVAL-PLAN). 12.2 Train final models; run all baselines and ablations. 12.3 Generate `ml/report.md` + figures into `public/eval`. 12.4 Technical summary (≤ 5 pages: data, design, calculations, performance). 12.5 Demo rehearsal ×3 with timing; backup recordings. 12.6 **Opus final review**; tag release `m3-finale`.
**Accept:** every H1–H7 has a measured value or an honest "not met"; `/proofs` all green.
