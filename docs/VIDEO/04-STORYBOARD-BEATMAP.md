# 04 · Storyboard and beat map

Job 2 of the 6-job method: **a line gets a motion graphic only if it says a number, a list, or something you can picture.** Everything else is product footage, a callout, or plain captioned text. Line IDs are from `03-SCRIPT.md`. Durations are estimates; `ShotSeq` fits footage to the real voice.

Legend: **MG** = motion graphic (a named part in `05-DESIGN-MOTION.md` §5) · **CAP** = product capture (`07-CAPTURE-AND-PIPELINE.md` §2) · **CO** = callout label at the frame edge · **SFX** = synthesised sound cue.

## 0. Title (0:00–0:02)
White canvas, hairline grid. Wordmark **FuelLens** in the display serif fades up with a lens-ring drawing around the "L"; line below: *Team Paradigm · VCET · Thermax Innomax 2.0, theme 5*. No voice; low music pad starts. SFX: soft tick.

## Scene A: the problem (0:02 → ~1:24)

| Shot | Lines | Duration | Picture | Motion | Callout | Beat decision |
|---|---|---|---|---|---|---|
| A-1 | A1 | ~3.5 s | **MG ConveyorMoisture**: belt of fuel particles moving right; a boiler silhouette at the right edge labelled *tuned for: 25 %*; a live counter over the belt reads the actual moisture | Counter jumps 18 → 41 → 33 → 47; particle colour interpolates amber-dry → dark-wet | CO: *illustrative animation* | picturable ✔ |
| A-2 | A2 | ~9 s | Same belt; three fuel names appear as chips (*rice husk · bagasse · wood chips*); a range bar 10 ↔ 50 % sweeps; two day-cards *Mon dry / Tue wet* | Chips stagger in on the words; the range bar's ends land on "ten" and "fifty" | CO: *range from deck slide 3* | list + number ✔ |
| A-3a | A3 (first sentence) | ~3 s | **MG WaterBoilOff**: a fuel block; a droplet icon wipes across and a "−" arrow takes a slice of the heat bar | Slice grows as the voice says "boiled off" | none | picturable ✔ |
| A-3b | A3 (numbers) | ~9 s | **MG EfficiencyCurve**: axes *moisture % wet basis × boiler efficiency %*, curve draws left to right from our `fuelmodel.ts`; points at 20 % (78.5) and 40 % (70.9); bracket **−7.6 pts**; then a stacked bar *energy per kg: 100 → 69* labelled **−31 %** | Draw-on 1.4 s; bracket springs; bar splits | CO: *our heat-loss calculation, rice-husk-like illustrative fuel* | numbers ✔ |
| A-4 | A4 | ~9 s | **Grayscale + grain.** **MG TruckSample**: a truck cross-section; a scoop takes from the top layer; a clock runs *hours*; underneath, stacked layers darken | Camera pushes in 1.06→1.10×; grain overlay; the lower layers fade to dark on "poor load underneath" | CO: *the old way* | picturable ✔ |
| A-5 | A5 | ~5 s | Three consequence tiles on the grayscale canvas: *slag* · *fouling* · *wasted fuel* (simple line icons) | Tiles drop in on each word | none | list ✔ |
| A-6 | A6 | ~7 s | Frame snaps to **colour** only on the next shot; here **MG CountTiles**: **45,226** boilers, **48 %** of capacity biomass; a small India outline with the top-8 states bars (Gujarat 7,891 … Maharashtra 5,049 highlighted) | Count-up 0.9 s, spring; bars grow staggered | CO: *iFOREST 2025* | numbers ✔ |
| A-7 | A7 | ~9 s | **MG RupeeRange**: a 10-TPH boiler icon; a slider *1 % fuel saved* → range **₹1.6 – 3.7 lakh / year** (raw residue ↔ pellets) | Range bar fills between the two numbers | CO: *derived from SAMARTH prices; our arithmetic* | numbers ✔ |
| A-8 | A8 | ~8 s | **MG PolicyChips**: two chips slide in: *CAQM Dir. 98 · boiler PM cap in Delhi-NCR* and *BEE CCTS · as-fired sampling at feeding points* | Chips lock with a click | CO: *cited on the Proofs page* | list ✔ |
| A→B | — | 1 s | **Grayscale → colour** wipe; riser SFX; the music's first downbeat | the "new way" begins | | |

## Scene B: the idea (~1:21 → 2:19)

| Shot | Lines | Duration | Picture | Motion |
|---|---|---|---|---|
| B-1 | B1 | ~9 s | Scene title *The idea* (1.5 s). Then the belt again, now in colour, with a camera icon above the feed point and a small boiler at the end; a **?** appears between them | The question mark resolves into two arrows (camera → boiler) on "afterwards" |
| B-2 | B2 | ~8.5 s | **MG ArchBuild step 1**: *Fuel station* (camera, scale) → *Vision model* → output chip **41 % [38–45]** with a wide slate band | Nodes draw on; the band is *drawn wide* |
| B-3 | B3 | ~9 s | **MG TimelineLanes**: a time axis; at **t = 0** the camera answers; at **t ≈ 22 min** the boiler lane lights; chips *O₂ · steam · furnace °C* | A marker travels the axis; the boiler lane's band is narrow, teal |
| B-4 | B4 | ~10 s | **MG BandTighten**: slate wide band + teal narrow band merge into one **fused** band (real numbers, lot 15: sd 2.1 → 0.7); a dashed arrow from boiler back to camera labelled *recalibrates* | Bands interpolate; the dashed arrow animates on "quietly corrects" |
| B-5 | B5 | ~13 s | **MG NoveltyStrip**: three columns *Published* · *Ours* · *Not claimed* | Columns reveal in order as each clause is spoken; "Not claimed" in muted grey |
| B-6 | B6 | ~7 s | **MG ChainLinks**: seven chips linked by hash arrows; a lock icon on the head | Links draw on, the head hash typed in monospace |

## Scene C: the plan from the deck (~2:19 → 2:46)

| Shot | Lines | Duration | Picture | Motion |
|---|---|---|---|---|
| C-1 | C1 | ~12 s | Scene title *The plan* (1.2 s). **MG RigPlan**: slide 6 redrawn: seven chevrons (*Place tray → Photo ×8 + weigh → Estimate moisture → Energy to heater → Boiler responds → Camera corrected → Passport signed*) over a simple line drawing of *Fuel station* + *Hot-water boiler emulator*. A stamp **PLANNED, NOT BUILT** sits in the corner | Chevrons light one by one; the stamp lands at the end |
| C-2 | C2 | ~6 s | **MG PartsGantt**: donut **₹30.4k** (parts ₹25.3k + 20 % contingency) and a 12-week bar chart (slide 7) | Donut fills; the Gantt bars draw on, the oven bar highlighted |
| C-3 | C3 | ~7 s | **MG TargetsDeal**: eight cards H1–H8 fanned face-down | Cards deal in; they stay *face-down* until scene E |

## Scene D: the live prototype (~2:46 → 3:57)

Footage is real captures in light theme at 2× scale, in a clean card (`Framed`), with a one-line **proof callout** on every shot (Bunker's "what this proves" card, made smaller).

| Shot | Lines | Duration | Capture | Callout (proof) | SFX |
|---|---|---|---|---|---|
| D-1 | D1 | ~10 s + 2 s hold | **CAP L1** `/live`: replay at lot 14, chart band tightening, cursor on the slider | *Simulated · band tightens when the boiler confirms* | tick on the band close |
| D-2 | D2 | ~10 s + 2 s hold | **CAP L2** `/live` scrubbed past lot 15: camera dots drift up, correction, drifted-lot error | *Drifted lots: 5.88 → 1.90 pts (simulated)* | soft chime |
| D-3 | D3 | ~9 s + 2 s hold | **CAP L3** `/lot/LOT-DEMO-0042`: three cards, gauge fills, tags | *Camera 41 % · boiler 43 % · fused 43 %; all Simulated* | none |
| D-4 | D4 | ~12 s + 2 s hold | **CAP L4a** `/try` with a flat grey image → "rejected: too blurred or featureless"; **L4b** a real wood-chip test image → gauge + interval | *Quality gate; ONNX model in your browser; trained on public wood chips* | glitch (reject), chime (pass) |
| D-5 | D5 | ~9 s + 2 s hold | **CAP L5** `/advisor`: click *Ask for an unsafe setpoint*, shield blocks with the rule | *Shield outside every model; 10,000 random trials* | low thud on the refuse |
| D-6 | D6 | ~7 s + 2 s hold | **CAP L6** `/passport/LOT-DEMO-0042`: Verify (links turn green), *Break the chain* → red at event 4, *Restore* | *Tamper located at the exact event, in two implementations* | glitch on the break |
| D-7 | D7 | ~6 s + 2 s hold | **CAP L7** `/proofs` scrolling fast, rows with proof links; then `/status` "database connected" if live | *Stored in Postgres, append-only; bad readings quarantined* | whoosh |

## Scene E: honest numbers and close (~3:57 → 5:00)

| Shot | Lines | Duration | Picture | Motion |
|---|---|---|---|---|
| E-1 | E1 | ~9 s | Scene title *The honest numbers*. **MG ResultBars** (simulated scenario): camera raw 3.45 → corrected 2.76 → **fused 0.45**; tag **Simulated** | Bars grow; the fused bar in teal |
| E-2 | E2 | ~13 s | **MG TargetsFlip**: the eight cards from C-3 flip one by one, each with a status stamp from EVAL-RESULTS (see below); the vision card is highlighted and a bar shows **8.2 vs target 5** | Cards flip on a 0.35 s stagger; the missed ones stay in the grid, not hidden |
| E-3 | E3 | ~6 s | **MG NextSteps**: three chips *Indian-fuel dataset (oven-dried)* · *table-top rig* · *read-only pilot on a boiler* | Chips slide in |
| E-4 | E4 | ~4 s + 8 s end card | The lens-ring closes around the wordmark; **End card**: `fuellens-sage.vercel.app` · `github.com/Abhishek222983101/fuellens` · four names with roles · *Thermax Innomax 2.0, theme 5* · QR to the live site | Music final chord on the last word; hold 8 s |

### Target statuses shown in E-2 (from `docs/04-DELIVERY/EVAL-RESULTS.md`)
| Card | Deck target | Stamp |
|---|---|---|
| H1 Image-only error | ≤ 5 pts (≤ 8 unseen) | **NOT MET** · 8.2 / 11.7 (real wood-chip images) |
| H2 Camera + boiler fused | ≤ 3 pts, beats best single | **MET (simulated)** · 0.45 |
| H3 90 % intervals | ≥ 88 % coverage | **MET in-domain 90 %** · **NOT MET unseen 72 %** (split stamp) |
| H4 Early wet-lot flag | ≥ 60 s | **BY CONSTRUCTION (simulated)** |
| H5 Slag-risk forecast | AUROC ≥ 0.8 | **NOT EVALUATED** |
| H6 Advisor in twin | +1–2 pts | **MODEL-INTERNAL**, not evidence |
| H7 Tampered passport | 100 % located | **MET** |
| H8 Self-calibration | 6 → 3 pts | **MET (simulated)** · 5.9 → 1.9 |

## Transitions and rhythm
- Cuts happen on the first word of the new line (word timestamps), never mid-word.
- A visual change every **2–4 s**; nothing holds still more than **4 s** except the 8 s end card.
- Scene change = 0.32 s of silence, a soft whoosh before, and a 6-frame cross-fade or the grayscale → colour wipe (A→B only).
- Zoom between 1.4× and 2× only to point at one detail (the band, the gauge, the red event).

## Frame-audit hooks (Job 6)
After the first full render, pull a frame every 2 s and check: callouts never cover UI; no text under 24 px at 1080p; captions ≤ 2 lines and spelled correctly; no duplicated text; the **Simulated** tag is visible whenever a boiler number is on screen; the *PLANNED, NOT BUILT* stamp is visible whenever the rig graphic is.
