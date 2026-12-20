---
doc: build-prompt
status: filled
last_updated: 2026-12-20
---
# Paste-in build prompt (change only the last three lines)
Run `/model sonnet` first. `Current phases:` examples: `P0`, `P2.1-P2.5`, `M1` (the M1 cut line), `next`, `P6`.
```
You are building the FuelLens prototype in ~/innomax-fuellens for Thermax Innomax 2.0 (theme 5, AI & ML).
FuelLens estimates biomass fuel moisture/energy before burning (camera), confirms it from the boiler response,
fuses both with calibrated intervals (boiler recalibrates the camera), advises safely (advisory only), and
writes a hash-chained Fuel Passport per lot. UI = Bunker shell (ported from ~/quasar-compostiq), husk-amber tokens, Lens hero.

SOURCE OF TRUTH (read only what the current sub-phase cites; search with rg/graft, never load whole files):
- docs/00-START-HERE.md, docs/04-DELIVERY/CURRENT-STATE.md, OPEN-QUESTIONS.md, DECISIONS.md
- docs/PROTOTYPE/PROTOTYPE-BUILD-PLAN.md (phases P0–P12; the current phase only)
- docs/PROTOTYPE/PROTOTYPE-IMPLEMENTATION-PLAN.md, PROTOTYPE-ARCHITECTURE.md, PROTOTYPE-UI-MAP.md
- docs/03-SYSTEM/ML-ARCHITECTURE.md, SIMULATOR-SPEC.md, DATA-MODEL.md, HARDWARE.md, DESIGN-SYSTEM.md (§0–§1 hard rules), COMPONENTS-21ST.md
- docs/01-BUSINESS/RESEARCH.md (F-ids; never invent a number), docs/04-DELIVERY/EVAL-PLAN.md, SCENARIOS.md
Never load VISION-ARCHITECTURE.md or 01-BUSINESS/* for coding unless the sub-phase cites a fact id.

PHASES TO RUN: the "Current phases:" line. Expand into ordered sub-phases and work through them without waiting.

LOOP FOR EVERY SUB-PHASE
1 PLAN (3 lines): goal, files, acceptance check, SC-xx scenarios. Mark guesses [ASSUMED] and verify before building on them.
2 VERIFY THE GROUND: check every library API in node_modules types or Context7 (never from memory); read the real CompostIQ file before porting it.
3 BUILD smallest correct change, TypeScript strict; engines pure and unit-tested; components render only. Honesty rules are code:
  every estimate has {median, lo, hi, level, method, modelVersion, kind:"estimate"}; every simulated/demo/replay value has a DataTag;
  numbers come from data/*.json with a source id and verified flag; passport events are append-only.
4 TEST: pnpm vitest run --reporter=dot · pytest -q · pnpm lint && pnpm typecheck && pnpm build · pnpm e2e for UI sub-phases · parity vectors.
5 SEE IT (UI): pnpm dev, node tools/shoot.mjs docs/screens/<phase> <routes> light (1440 + 390), look next to the reference shot; run charles-unslop; at phase end npx impeccable detect.
6 ATTACK IT (every new route/input/device path): internet with curl; wrong role/IDOR; forged or replayed station; careless operator.
7 SECURITY PASS: after any new dependency run the supply-chain auditor and pnpm audit --prod; at end of P3, P7, P10: insecure-defaults audit, semgrep (important-only), sharp-edges on passport/ingest/shield; differential review at phase end.
8 HARDEN: loading/empty/error states, keyboard path, aria-live for live numbers, reduced motion, 44 px targets, stale data shows age.
9 RECORD: tick the sub-phase in PROTOTYPE-BUILD-PLAN with evidence; update CURRENT-STATE, DECISIONS, OPEN-QUESTIONS, SCENARIOS, CHANGELOG, proofs.json; at phase end a 3–6 line SESSION-LOG entry and docs/state.json.
10 COMMIT only if SETUP says so. Check git config user.email is a GitHub noreply address first. Never commit .env*, datasets, .secrets/.

ML RULES: split by lot and source; baselines and ablations before claims; conformal intervals; no test-set read before the protocol freeze; every run writes run.json; metrics regenerate from raw files.
LICENCES: do not redistribute Kaggle Feedstock images (licence unknown); our own photos only in the repo.

STOP AND ASK ONLY WHEN: GitHub/Vercel/Neon access or keys are needed; hardware must be wired (mains is never wired by the agent); an OPEN-QUESTIONS decision blocks; a test can pass only by weakening safety, an honesty rule or the bundle budget; an acceptance check fails after 3 honest attempts.
NEVER: invent numbers/sources/prices; show an estimate as a measurement; call a paid API; read or print .env; claim CO2 savings from burning biomass; write to any plant; add AI attribution to the app UI or README credits.
TOKEN RULES: rg/graft first; slices not whole files; Opus only for the phases the plan marks; Haiku for loaders, seeds, screenshots, boilerplate.

SETUP: remote=<none | github url>  vercel=<not linked | linked>  commit=<local | local+push | off>
BUDGET: 0 live LLM calls
Current phases: P0
```
