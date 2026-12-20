# 03 · Script (v1, for the ear)

**Status:** draft for the owner to read aloud once. 28 lines, 678 spoken words. **Estimated narration end 4:28; with the 1.6 s tail and the visual-only beats (title reveals, section transitions, 20 s of silent product moments) the cut lands at about 4:50–5:00.** Real times come from the generated voice (`tools/timeline.py`), not from this estimate (2.6 words/s, gaps 0.2 s inside a scene, 0.32 s between scenes).

Scenes: **A** the problem, **B** the idea, **C** the plan from the deck, **D** the live prototype, **E** the honest numbers and close.

## Writing rules (from the Qorescope and Turnstile playbooks, plus one of ours)
- One builder talking to one judge, calm, a little dry. Never hype, never apologise.
- Contractions and full sentences of 15–25 words; numbers written as words so the voice reads them naturally.
- **Falling cadence for confidence:** every line is a statement that ends on a period. The only question in the film is the hook in B1, and it is answered in the next line. No hedges (*maybe, kind of, we hope*) in the voice; limits are stated as plain facts ("misses its target", "is simulated").
- Banned: *in today's world, revolutionary, seamless, leverage, unlock, game-changer, cutting-edge, empower, robust, harness, imagine a world, let's dive in*, and any "AI-powered".
- Secondary facts go on screen as callouts, not in the voice.

## Pronunciation (the `text` column already uses these)
| Written | Voice text | Note |
|---|---|---|
| FuelLens | Fuel-Lens | two clear syllables each, no 'fuel-lenz' blur |
| TPH | ten-ton (A7), in the caption `10 TPH` | |
| ₹1.6–3.7 lakh | one point six to three point seven lakh rupees | |
| iFOREST, CAQM, CCTS, BEE | not spoken; on screen only | |

## The script
| ID | Scene | Voice text | Words | Est. start |
|---|---|---|---|---|
| A1 | A | A boiler is tuned for a fuel. Not the fuel that's actually on the conveyor. | 15 | 0:02 |
| A2 | A | Rice husk, bagasse, wood chips. Their moisture swings from ten to fifty percent, and the same truck can arrive dry on Monday and soaked on Tuesday. | 26 | 0:07 |
| A3 | A | Every drop of water has to be boiled off before the fuel gives any useful heat. By our calculation, going from twenty percent moisture to forty costs seven point six points of efficiency, and thirty-one percent of the energy in every kilo. | 42 | 0:18 |
| A4 | A | And nobody sees it coming. The lab result arrives hours later, and the sample comes off the top of the truck, so a poor load underneath looks fine. | 28 | 0:34 |
| A5 | A | The operator tunes by feel, and the boiler pays for it in slag, fouling and wasted fuel. | 17 | 0:45 |
| A6 | A | It's not a niche problem. India has more than forty-five thousand process boilers, and almost half the capacity burns biomass. | 20 | 0:52 |
| A7 | A | For a ten-ton boiler, every one percent of fuel saved is worth roughly one point six to three point seven lakh rupees a year. That's our arithmetic from public prices. | 30 | 1:00 |
| A8 | A | And the rules are catching up. Delhi's air commission caps boiler particulate, and India's carbon market wants evidence of what was actually fired. | 23 | 1:11 |
| B1 | B | So we asked a simple question. What if a camera could tell us before the fuel burns, and the boiler could confirm it afterwards? | 24 | 1:21 |
| B2 | B | That's Fuel-Lens. A camera and a scale at the feed point answer in seconds, with a range, not a single number. | 21 | 1:30 |
| B3 | B | About twenty-two minutes later, the boiler's own response confirms it. Oxygen, steam and furnace temperature carry the signature of what just went in. | 23 | 1:38 |
| B4 | B | We fuse the two. Early but unsure, plus late but truthful. And each confirmed lot quietly corrects the camera, so it stays honest without a lab trip. | 27 | 1:47 |
| B5 | B | To be clear about what's new: reading fuel from the flame is published, and one company sells it. Our contribution is the early camera, the self-correction, intervals you can trust, and a record you can audit. | 36 | 1:58 |
| B6 | B | Every lot gets a passport. A chain of hashes, so anyone can check that nothing was edited afterwards. | 18 | 2:12 |
| C1 | C | Here's the plan from our submission. A software twin first, then a table-top rig: a camera box, a scale, and a hot-water boiler emulator. No combustion, and every simulated part is labelled. | 32 | 2:19 |
| C2 | C | Parts come to about thirty thousand rupees, over twelve weeks, with a lab oven for ground truth. | 17 | 2:32 |
| C3 | C | We set eight targets with outside checks. I'll tell you which ones we've met, and which we haven't. | 18 | 2:38 |
| D1 | D | This is the live prototype. A lot comes down the belt, and the camera answers first. Press replay, and watch the band tighten the moment the boiler speaks. | 28 | 2:46 |
| D2 | D | Here the camera drifts by six points. The boiler catches it, and the correction pulls it back. Error on those lots falls from five point nine to under two. | 29 | 2:57 |
| D3 | D | Open any lot: early, late and fused, with the interval on a gauge. All the boiler data is simulated, and tagged that way on every screen. | 26 | 3:08 |
| D4 | D | This model runs in the browser. Upload a photo, and a quality gate checks it first. Blurred or dark, it refuses and says why. If it passes, you get moisture with a ninety percent interval. | 35 | 3:18 |
| D5 | D | The advisor is advisory only. Ask for an unsafe setpoint, and the safety shield refuses. Ten thousand random trials, and nothing outside the limits got through. | 26 | 3:32 |
| D6 | D | Now the passport. Verify the chain and every hash recomputes. Break one event, and it points to exactly where. | 19 | 3:42 |
| D7 | D | It's backed by a real database. Station readings are signed, and forged, replayed or stale ones are quarantined. | 18 | 3:50 |
| E1 | E | Now the honest numbers. On our simulated scenario, the camera alone is off by two point eight points. Fused with the boiler, point four five. | 25 | 3:57 |
| E2 | E | On real images, our vision baseline misses its target: eight point two points against five, and eleven point seven on an unseen source. That's the gap Indian fuel photos have to close. | 32 | 4:07 |
| E3 | E | Next: an oven-dried Indian fuel dataset, the rig, and a read-only pilot on a real boiler. | 16 | 4:19 |
| E4 | E | Fuel-Lens. Know the fuel before it burns. | 7 | 4:25 |

## Captions (what is printed; differs from the voice only in numerals and brand spelling)
| ID | Caption |
|---|---|
| A2 | Rice husk, bagasse, wood chips. Their moisture swings from 10 to 50 %, and the same truck can arrive dry on Monday and soaked on Tuesday. |
| A3 | Every drop of water has to be boiled off before the fuel gives any useful heat. By our calculation, going from 20 % moisture to 40 % costs 7.6 points of efficiency, and 31 % of the energy in every kilo. |
| A6 | It's not a niche problem. India has more than 45,000 process boilers, and almost half the capacity burns biomass. |
| A7 | For a 10 TPH boiler, every 1 % of fuel saved is worth roughly ₹1.6 to 3.7 lakh a year. That's our arithmetic from public prices. |
| B2 | That's FuelLens. A camera and a scale at the feed point answer in seconds, with a range, not a single number. |
| B3 | About 22 minutes later, the boiler's own response confirms it. Oxygen, steam and furnace temperature carry the signature of what just went in. |
| C2 | Parts come to about ₹30,000, over 12 weeks, with a lab oven for ground truth. |
| D2 | Here the camera drifts by six points. The boiler catches it, and the correction pulls it back. Error on those lots falls from 5.9 to under 2. |
| D4 | This model runs in the browser. Upload a photo, and a quality gate checks it first. Blurred or dark, it refuses and says why. If it passes, you get moisture with a 90 % interval. |
| D5 | The advisor is advisory only. Ask for an unsafe setpoint, and the safety shield refuses. 10,000 random trials, and nothing outside the limits got through. |
| E1 | Now the honest numbers. On our simulated scenario, the camera alone is off by 2.8 points. Fused with the boiler, 0.45. |
| E2 | On real images, our vision baseline misses its target: 8.2 points against 5, and 11.7 on an unseen source. That's the gap Indian fuel photos have to close. |
| E4 | FuelLens. Know the fuel before it burns. |

Lines whose caption equals the voice text are omitted above (A1, A4, A5, A8, B1, B4, B5, B6, C1, C3, D1, D3, D6, D7, E3).

## Honesty table: every spoken number, its source, and the command that proves it
Re-run every command right before voicing; if a number moved, the script moves with it.

| Said (line) | Source | Proof |
|---|---|---|
| moisture 10 to 50 % (A2) | deck slide 3 ("10–50 % moisture at gate") | `docs/01-BUSINESS/RESEARCH.md`; label as the deck's range |
| 20 % → 40 % costs 7.6 points and 31 % (A3) | our heat-loss calculation, rice-husk-like illustrative fuel | `/boiler`; `python3 -I ml/reference/indirect_efficiency.py` |
| more than 45,000 boilers, almost half biomass (A6) | iFOREST 2025: 45,226 boilers, 48 % of capacity | deck slide 4; `docs/01-BUSINESS/RESEARCH.md` |
| ₹1.6–3.7 lakh per 1 % for 10 TPH (A7) | derived from SAMARTH fuel prices, our script | deck slide 4 (marked *derived*); say "our arithmetic" |
| Delhi air commission caps boiler particulate; carbon market wants evidence of what was fired (A8) | CAQM Dir. 98 (20 Feb 2026); BEE CCTS as-fired sampling at feeding points | deck slide 4; landing page quotes |
| about 22 minutes (B3) | nominal delay in our model, simulated | `/model`, `ml/fuelsim/twin_v1.py` |
| about thirty thousand rupees, twelve weeks (C2) | deck slide 7: ≈₹25.3k parts, ₹30.4k with 20 % contingency, 12 weeks | deck slide 7 |
| eight targets (C3) | deck slide 8 | deck slide 8 |
| drift 6 pts; error 5.9 → under 2 (D2) | simulated scenario, drifted lots 5.88 → 1.90 | `docs/04-DELIVERY/EVAL-RESULTS.md` (H8) |
| ten thousand random trials (D5) | shield property test | `pnpm --filter @fl/web test` (core.test.ts) |
| camera alone 2.8, fused 0.45 (E1) | scenario MAE, corrected camera 2.76, fused 0.45, simulated | EVAL-RESULTS (H2); `pnpm exec tsx apps/web/scripts/report.ts` |
| 8.2 vs 5, 11.7 on unseen source (E2) | WoodChip-MC baseline, real images | EVAL-RESULTS (H1a, H1b); `ml/report.md` |

## Honesty rules for this video (these override any wish to sound bigger)
1. Say "simulated" whenever a number comes from the twin or the demo scenario; the screen also carries the **Simulated** tag.
2. Never say the rig exists. It is a plan (C1 says "plan"; the rig graphic carries a **Planned, not built** stamp).
3. Never call the vision model accurate. E2 says it misses its target.
4. Never claim CO₂ saved, money saved or efficiency gained on a real boiler. A7 is arithmetic, said as arithmetic.
5. The deck's slide 8 calls all eight metrics "targets today, none measured". Since then we measured some; the video grid shows each as **met (simulated)**, **not met**, **not evaluated** or **by construction**, matching EVAL-RESULTS.
6. "The same truck can arrive dry on Monday and soaked on Tuesday" (A2) is an illustration of the 10–50 % range, not a measured case; keep it visually abstract (animation, not a photo of a named plant).
