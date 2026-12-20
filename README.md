<h1 align="center">FuelLens</h1>
<p align="center"><b>Know the fuel before it burns.</b><br>Camera-first, boiler-confirmed fuel intelligence for biomass boilers, with a tamper-evident passport for every lot.</p>
<p align="center"><a href="https://fuellens-sage.vercel.app"><b>Live demo</b></a> · <a href="docs/00-START-HERE.md">Docs</a> · <a href="docs/04-DELIVERY/CURRENT-STATE.md">What is real</a> · <a href="docs/01-BUSINESS/BUSINESS-CASE.md">Business case</a><br><sub>Built for Thermax Innomax 2.0, theme 5: AI &amp; ML for Productivity &amp; Sustainability</sub></p>

<p align="center"><img src="docs/assets/demo.gif" alt="FuelLens demo: the lens hero, a live replay where the boiler confirms and the camera is corrected, the boiler what-if, the safety shield refusing an unsafe setpoint, and the passport verify and tamper" width="860"></p>

## The problem
India runs **45,226 process boilers** and **48 % of the steam capacity burns biomass** (iFOREST 2025). The fuel arrives anywhere from 10 % to 50 % moisture, and nobody knows what is on the belt until a lab report arrives hours later. Going from 20 % to 40 % moisture costs about **31 % of the energy per kg** and **7.6 points of boiler efficiency** (our calculation, [`ml/reference`](ml/reference/indirect_efficiency.py)). Nothing verifies what suppliers deliver.

## The idea
1. **Look.** A camera and scale at the feed point estimate moisture the moment a lot is loaded, with an interval.
2. **Listen.** The boiler's own signals confirm it about 20 minutes later (published science; sold by others).
3. **Fuse.** A delay-aware Bayesian filter combines both. The boiler then **recalibrates the camera**, so it stays honest without lab trips.
4. **Advise safely.** Advisory only; a shield outside every model refuses unsafe suggestions and names the rule.
5. **Prove.** Every lot gets a hash-chained passport you can verify in your browser.

**What is new, honestly:** boiler-response fuel sensing is prior art. Our contribution is the early + late fusion, the self-calibration with a bias guard, and the evidence ledger. See the [novelty ledger](docs/01-BUSINESS/RESEARCH.md).

## Check it in 60 seconds (no login)
| Open | See |
|---|---|
| [`/`](https://fuellens-sage.vercel.app) | The Lens hero (move it, or use the three buttons) |
| [`/live`](https://fuellens-sage.vercel.app/live) | Press **Replay**: the band narrows when the boiler confirms; the camera drift gets corrected |
| [`/boiler`](https://fuellens-sage.vercel.app/boiler) | Drag moisture: efficiency, energy per kg, loss breakdown, ₹ |
| [`/advisor`](https://fuellens-sage.vercel.app/advisor) | **Ask for an unsafe setpoint**: the shield refuses and names the rule |
| [`/passport/LOT-DEMO-0042`](https://fuellens-sage.vercel.app/passport/LOT-DEMO-0042) | **Verify**, then **Break the chain** |
| [`/proofs`](https://fuellens-sage.vercel.app/proofs) | Every claim with honest status |

<p align="center"><img src="docs/assets/shots/live.png" width="49%"> <img src="docs/assets/shots/boiler.png" width="49%"><br><img src="docs/assets/shots/advisor.png" width="49%"> <img src="docs/assets/shots/passport-broken.png" width="49%"></p>

## What is real, what is simulated, what is not done
| | |
|---|---|
| **Real code, tested** | fuel physics (parity with the Python reference), delay-aware fusion, self-calibration + guard, passport chain + independent verifier, safety shield (10,000 random trials), ROI maths |
| **Simulated (tagged in the UI)** | camera readings (with an injected +6 pt drift), the boiler response, boiler signals, plant context |
| **Real code, simulated data** | conformal intervals with adaptive coverage, signed-ingest verification (demo endpoint, nothing stored), supplier scorecard + penalty calculator, fuel-evidence pack (CSV), generated evaluation report [`ml/report.md`](ml/report.md) |
| **Not done** | trained vision model (a baseline pipeline is scripted and runs when data can be downloaded), learned boiler-response model, database-backed ingest, the physical rig |
Full table with evidence: [`docs/04-DELIVERY/CURRENT-STATE.md`](docs/04-DELIVERY/CURRENT-STATE.md). We built a vertical slice and say so.

## Results so far (simulated scenario, 24 lots)
| Estimator | Mean error (moisture points) |
|---|---|
| Camera, raw (all 24 lots; drift injected from lot 13) | 3.5 |
| Camera, self-corrected (all 24 lots) | 2.9 |
| Boiler-only (learned TCN, simulated) | 0.6 |
| Fused | 0.7 |
On the 12 drifted lots alone the raw camera error is 5.9 and the self-corrected error is 1.7 (generated in `ml/report.md`). **Vision baseline on real public images** (wood chips, oven-dry labels, 8-epoch CPU baseline): in-domain error 8.2 pts vs 12.2 for guessing the mean; on an unseen source 11.7 pts (R² 0.03); 90 % intervals cover 90 % in-domain but 72 % under source shift. Targets (5 and 8 pts) are **not met**. The honest reading of the simulation: in this simulation the boiler channel is precise, so the camera's value is answering ~22 minutes earlier and staying calibrated, not beating the boiler at the end. Real numbers need real data. Details: [`/model`](https://fuellens-sage.vercel.app/model).

## Architecture
```mermaid
flowchart LR
  ST["Fuel Station<br/>camera · scale"] -->|early estimate| FU["Fusion<br/>delay-aware Gaussian<br/>self-calibration · guard"]
  BL["Boiler link<br/>read-only"] -->|late estimate| FU
  FU --> AD["Advisor (advisory only)<br/>safety shield outside the model"]
  FU --> PA["Fuel Passport<br/>SHA-256 hash chain"]
  OV["Oven samples<br/>ground truth"] -.anchors.-> FU
```
Stack: Next.js (App Router) on Vercel, TypeScript core libraries, Python Fuel Twin, Playwright + Vitest. Honest limits and the full design: [`docs/03-SYSTEM`](docs/03-SYSTEM/).

## Run it
```bash
pnpm install && pnpm dev          # http://localhost:3000
pnpm test                         # 23 unit tests (4 hit the live database)
pnpm --filter @fl/web build && pnpm --filter @fl/web e2e   # 13 Playwright tests
python3 -I ml/fuelsim/twin.py     # regenerate the simulated scenario
python3 -I ml/reference/indirect_efficiency.py   # the efficiency reference table
```

## Repo map
`apps/web` app · `apps/web/src/lib/core` fuel model, fusion, passport, shield · `ml/` twin and reference calc · `tools/verify.mjs` independent verifier · `docs/` the full notebook (research, business case, architecture, plans) · `docs/PROTOTYPE` build plan and UI map.

## Licences and credits
Code: MIT. Fonts: SIL OFL (Allo, Instrument Serif, IBM Plex Mono). UI shell adapted from the author's own Bunker and CompostIQ projects. 21st.dev community components were evaluated and fetched; see [`docs/03-SYSTEM/COMPONENTS-21ST.md`](docs/03-SYSTEM/COMPONENTS-21ST.md) (the shipped UI uses lighter equivalents). Facts and sources: [`docs/01-BUSINESS/RESEARCH.md`](docs/01-BUSINESS/RESEARCH.md).
