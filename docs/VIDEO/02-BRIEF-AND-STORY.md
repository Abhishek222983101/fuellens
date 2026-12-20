# 02 · Brief and story

## 1. The job of the video
In five minutes, make a Thermax technical judge (and a non-expert reviewer) understand **a novel problem, believe the idea, see it work, and trust us because we state what does not work yet.**

| Viewer | Needs | What we do |
|---|---|---|
| Thermax technical jury (main) | Physics that is right, a claim that is not oversold, a path to a rig and a pilot | Real heat-loss curve from our own code; "honest numbers" scene; rig shown as a plan |
| Naukri Campus reviewer | A clear, finished, safe submission | Title card, team, links, captions, no jargon walls |
| LinkedIn / later audience | A hook and one "wow" | The band tightening when the boiler speaks; the passport breaking at the exact event (re-cut to 45 s later) |

**Format:** 1920×1080, 30 fps, 4:50–5:00, light theme, captions always on, narration in English, −14 LUFS.

## 2. What the contest and the deck promise (the video must not contradict either)
- Theme 5, AI and ML for Productivity and Sustainability. Evaluation (from the brief): innovation, technical depth, feasibility, impact, and a working prototype at the finale.
- Deck slide 5: "camera sees first, boiler confirms later and keeps the camera honest." Slide 6: software twin first, then a table-top rig, no combustion, every simulated part labelled, ≈₹25.3k parts (₹30.4k with contingency), 12 weeks. Slide 8: eight targets H1–H8, "all targets today". The video updates slide 8 truthfully (see script honesty rule 5).

## 3. Story spine: a chain of questions
Each scene answers the question the one before it raised.

| # | Scene | Starts (est.) | The question it answers | Job |
|---|---|---|---|---|
| A | **The problem** | 0:02 | *Why does fuel moisture matter, and why can't plants see it?* | Make the pain physical, then big, then urgent |
| B | **The idea** | 1:21 | *Then what would you do about it?* | Early camera + late boiler + self-correction + passport; say plainly what is and isn't new |
| C | **The plan (from the deck)** | 2:19 | *How would you prove it on hardware?* | Software twin, table-top rig, parts, weeks, eight targets |
| D | **The live prototype** | 2:46 | *Does it actually work, and can I check it?* | Seven proofs on one lot |
| E | **The honest numbers + close** | 3:57 | *So what's true today, and what's next?* | Met, missed, next; the product line |

Times shift with the real voice; the structure does not.

## 4. Scene A in depth: the problem, for an audience that has never thought about it
The idea is novel, so the problem gets 80 seconds and four moves. Each move has one picture.

| Move | Line(s) | The point | The picture (motion graphic) | Fact and source |
|---|---|---|---|---|
| 1. **The fuel is not what the boiler was told** | A1–A2 | Biomass moisture swings 10–50 %; same supplier, different day | Conveyor of particles; moisture counter flickers; colour of the fuel shifts dry → wet | deck slide 3 |
| 2. **Why it hurts: physics** | A3 | Water must be evaporated before heat is released; 20 % → 40 % moisture = −7.6 points efficiency, −31 % energy per kg | Efficiency-versus-moisture curve draws itself from our `fuelmodel.ts`; two points (78.5 → 70.9) and a bracket; then a bar showing the share of energy spent on water | our heat-loss calculation, `/boiler` |
| 3. **Why nobody sees it** | A4–A5 | Lab result hours late; top-of-truck sample hides a poor load; tuning by feel → slag, fouling, waste | **Grayscale and grain** (old way): a truck, a hand scoop at the top, a clock running; then a stack of loads underneath turning dark | deck slide 3 |
| 4. **Why now: scale, money, rules** | A6–A8 | 45,226 boilers, 48 % of capacity biomass; ₹1.6–3.7 lakh per 1 % fuel saved (10 TPH, derived); Delhi-NCR particulate cap (50 mg/Nm³) and as-fired sampling for carbon-market evidence | Count-up tiles, then two policy chips, then the frame goes to **colour** as B1 starts | iFOREST 2025, SAMARTH, CAQM Dir. 98, BEE CCTS procedure |

**Rule:** no sentence in A is a claim about FuelLens. A is only the problem. The first product word is "Fuel-Lens" in B2.

## 5. Scene B: how the idea is explained so it sticks
1. **One diagram, built in three beats** (B2 → B4): station and camera (early, wide band) → boiler response (late, narrow) → fusion with the dashed "recalibrates the camera" arrow. The diagram is slide 5 redrawn in the product's own palette, not pasted.
2. **The honest-novelty line (B5)** is on screen as a three-column strip: *Published* (fuel-from-flame, one commercial product) · *Ours* (early camera, self-correction, calibrated intervals, ledger) · *Not claimed* (CO₂ saved, real-plant results). It comes from `docs/01-BUSINESS/RESEARCH.md` and the landing page.
3. **Passport (B6)** is shown as seven linked chips (received, imaged, estimated, fed, boiler_confirmed, calibrated, closed), the same names as the lot page.

## 6. Scene D: the demo as seven proofs on one lot
One thread: **LOT-DEMO-0042**, the wet lot after rain (simulated lot 15).

| Proof | Page | The action on screen | Why it earns trust |
|---|---|---|---|
| 1 | `/live` | Replay; band tightens when the boiler speaks | The core claim, visible |
| 2 | `/live` (drift) | Camera drifts +6; correction pulls it back | Self-calibration, with numbers |
| 3 | `/lot/LOT-DEMO-0042` | Early, late, fused; gauge with interval; **Simulated** tags | Honest labelling |
| 4 | `/try` | Photo → quality gate → in-browser model → interval; one bad photo rejected | Real model, real refusal |
| 5 | `/advisor` | Unsafe setpoint refused by the shield | Safety, tested 10,000 trials |
| 6 | `/passport/LOT-DEMO-0042` | Verify; break; exact event located | Evidence ledger |
| 7 | `/proofs` (fast) | Proof wall rows scrolling, each with a link | "Don't trust us, check" |

## 7. Scene E: the honest numbers
Shown as the eight deck targets turning over one at a time (H1–H8), each stamped with its real status from `docs/04-DELIVERY/EVAL-RESULTS.md`. Then two bars (camera 2.8 vs fused 0.45, simulated) and one bar that misses (vision 8.2 vs target 5). The close restates the product and the URL.

## 8. Timing table (target 5:00)
| Block | Voice | Visual-only beats | Total |
|---|---|---|---|
| Title (0:00–0:02) | 0 | 2 s: team title + product name | 0:02 |
| A the problem | ~79 s | 3 s scene title, 2 s holds | ~1:24 |
| B the idea | ~58 s | 2 s | ~1:00 |
| C the plan | ~27 s | 2 s | ~0:29 |
| D the demo | ~71 s | 7 × 2 s silent product holds, 1.5 s title | ~1:27 |
| E numbers + close | ~31 s | 8 s end card | ~0:39 |
| **Total** | ~4:26 | ~34 s | **≈ 5:00** |
