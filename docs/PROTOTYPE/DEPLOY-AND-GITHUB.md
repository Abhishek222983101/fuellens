---
doc: deploy-and-github
status: planned (nothing created yet; commands are for the owner to run)
last_updated: 2026-12-20
---
# FuelLens: GitHub, Vercel, Neon and a neat repo
**Rule:** nobody creates a repo, commits or pushes until the owner says so. Personal repos use the **GitHub noreply email**; never a company address. Whether commits carry any AI trailer is the owner's call (Q-13); default for this public project: **none**. Type the commands below with a leading `!` in Claude Code so secrets never enter the chat.

## 1. One-time setup (owner)
```bash
# identity (noreply only)
! cd ~/innomax-fuellens && git config user.name "<your GitHub name>" && git config user.email "<id>+<user>@users.noreply.github.com"
! git config user.email    # verify before the first commit
# repo (private first, see §6)
! gh repo create fuellens --private --source . --remote origin
# Neon: create a project, then write the URLs without printing them
! printf 'DATABASE_URL=%s\nDATABASE_URL_UNPOOLED=%s\nLLM_MODE=fixture\n' 'PASTE_POOLED' 'PASTE_DIRECT' > apps/web/.env && chmod 600 apps/web/.env
! printf 'SESSION_SECRET=%s\nSTATION_SECRET_KEY=%s\nSIM_TICK_TOKEN=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" "$(openssl rand -hex 24)" >> apps/web/.env
# Vercel
! cd apps/web && vercel link        # root directory apps/web, framework Next.js
! vercel env add DATABASE_URL production   # repeat for each name in .env.example
```
GitHub repository secrets (Settings → Secrets → Actions): `SIM_TICK_TOKEN`, `SITE_URL` (for the tick workflow).

## 2. Branches and history
`main` always deployable and protected (PR required, CI green). Work on `feat/p4-vision`, `feat/p6-fusion`, `fix/…`. **One PR per phase**, squash-merged with a plain, feature-sized message ("Add delay-aware fusion with self-calibration and ACI"). Tags: `m1-deck-screens`, `m2-real-numbers`, `m3-finale`. Commit early and often from every teammate (a repo that appears the day before a deadline with one committer looks thin).

## 3. Repo hygiene (what judges and reviewers see)
- **README.md** (in this order): one-line summary + hero screenshot · live link · **"Check it in 60 seconds, no login"** (open `/`, `/lot/LOT-DEMO-0042`, press Verify, drop a photo on `/try`) · what is real / simulated / future table · architecture diagram · results table (parity, coverage, ablations; regenerated) · quick start (`pnpm i`, `pnpm dev`, `python -m …`) · limits · licences and the 21st attribution block (COMPONENTS-21ST §6) · team and contest.
- **LIMITS.md** (honest list: what is simulated, known failures, unverified facts) and **PROOFS.md** (each claim → link/test/figure) mirror `/proofs`.
- **LICENSE** MIT for our code; `data/LICENCES.md` for data/models; fonts SIL OFL.
- `.github/`: `workflows/{ci,e2e,sim-tick,eval}.yml`, `pull_request_template.md` (phase, evidence, screenshots, tests), `ISSUE_TEMPLATE/{bug,data,idea}.md`, `CODEOWNERS`, labels: `phase:P0…P12`, `ml`, `ui`, `hardware`, `docs`, `honesty`.
- `.gitignore` per IMPLEMENTATION §1 (includes `.claude/`, `AGENTS.md`, `CLAUDE.md`, `graft/`, prompt logs, `.env*`, raw data, large artefacts). **Never commit** `.env*`, `.secrets/`, raw datasets, personal photos, station secrets.
- Folder READMEs: `apps/web`, `ml`, `edge`, `firmware`, `tools`, `data`, `docs` each have a short README with status (updated every phase).
- Small binaries only: ONNX int8 (few MB) allowed in `apps/web/public/models`; anything larger → release asset, not git.

## 4. Vercel settings
Root `apps/web` · Node 22 · install `pnpm install --frozen-lockfile` · build `pnpm --filter web build` · region near Mumbai if offered `[VERIFY]` · env per §1 for Production and Preview (Preview points at a **Neon branch** `preview`) · cron: daily fallback for `/api/cron/tick` · function limits checked for `/api/infer/vision` (memory/time) · headers in `next.config.ts` (CSP without unsafe-inline scripts where possible, `frame-ancestors 'none'`, `Referrer-Policy`, `X-Content-Type-Options`) · no stack traces to clients.
After every production deploy: `curl` `/`, `/api/status`, `/passport/LOT-DEMO-0042`, run the verify script against the live API, record in CURRENT-STATE.

## 5. Neon
Branches: `main` (prod), `preview`, `dev`. Pooled URL for serverless, unpooled for migrations. `pnpm db:push` then `pnpm db:seed` (idempotent; labels every row `demo` or `sim`). Weekly: export a `pg_dump` of `lots`, `oven_samples`, `passport_events` to the private drive.

## 6. Public or private?
Start **private**. Read Thermax's "Disclaimer and Limitation of Liability" on the portal (linked from the contest page; we have not read it, Q-11) and ask the mentor about IP before going public. Judges are likely to ask for a link: a **private repo + public Vercel app** is a safe middle path; add judges as collaborators if requested. Make the repo public after M1 only if Q-11 is clear.

## 7. Release checklist (M1, M2, M3)
CI green · docs synced (`doc-sync`) · `/proofs` all rows resolve · screenshots refreshed in `docs/assets/shots/` · CHANGELOG entry · tag + GitHub release with the evaluation report attached · Vercel production smoke · backup of Neon · deck screenshots saved under `docs/screens/deck/`.

## 8. Handoff
The `handoff` skill packages the notebook; teammates start from `docs/00-START-HERE.md` → `docs/PROTOTYPE/README.md`.
