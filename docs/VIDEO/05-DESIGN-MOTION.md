# 05 · Design system and motion language

Job 3 of the 6-job method: **save one look so every graphic matches.** The look is the product's own, so the video and the website the jury opens feel like one thing.

## 1. Tokens (from `apps/web/src/app/globals.css`, do not invent others)
| Token | Value | Use |
|---|---|---|
| bg | `#fafafa` | canvas |
| surface | `#ffffff` | cards, the product frame |
| ink | `#09090b` | text, lines |
| muted ink | `#5C5C65` (`--sim`) / ink at 60 % | secondary text, simulated tag |
| hairline | `rgb(9 9 11 / .07)` | grid, card borders |
| **brand (husk amber)** | `#B45309` | the one accent: key numbers, highlight bars, CTA |
| **confirmed (teal)** | `#0F766E` | boiler-confirmed / fused values |
| **estimate (slate blue)** | `#3F5A86` | camera estimates, dashed estimate frames |
| good / warn / risk | `#0f7b4b` / `#7A5B00` / `#c2261b` | status stamps only |
| ash | `#ECE7DF` | warm panels behind diagrams |

**Colour = meaning, always:** slate = early camera, teal = boiler-confirmed or fused, amber = emphasis, red = broken or refused, grey = simulated or not evaluated. A viewer learns this in scene B and it never changes.

## 2. Type
| Role | Font | Notes |
|---|---|---|
| Big words, numbers, scene titles | **Instrument Serif** (400, italic for emphasis) | same display face as the site |
| UI text, captions, callouts | **Allo** (site font; fall back to Inter if the woff2 cannot be bundled in Remotion) | |
| Hashes, readouts, axes | **IBM Plex Mono** | |
Minimums at 1080p: body 28 px, callouts 24 px, captions 38 px, nothing smaller than 24 px.

## 3. Layout (1920×1080)
- 96 px safe margin. A 12-column grid; product captures sit in a **1600 px card** (18 px radius, soft shadow, hairline border) centred, with the callout in the left/right gutter, never over the UI.
- Captions: bottom centre, ≤ 2 lines, pill at 92 % white, the word being spoken highlighted in amber. Position fixed so it never jumps between shots.
- Scene title: top-left, mono eyebrow (*A · THE PROBLEM*) + serif title, 1.2–1.5 s, then it shrinks to a small chip in the top-left corner and stays as a progress marker (Zeigarnik: viewers see where they are).
- A thin 4-segment progress bar at the very top: Problem · Idea · Plan · Demo · Numbers.

## 4. Motion grammar
| Rule | Value |
|---|---|
| Easing for camera and slides | `cubic-bezier(0.22, 1, 0.36, 1)` (the site's own) |
| Springs for objects | damping 22, stiffness 190 (cards); damping 18, stiffness 220 (chips) |
| Draw-on for lines and curves | 1.2–1.6 s, ease-out, start 0.15 s before the word |
| Count-up | 0.9 s spring, tabular numerals, ends exactly on the value (checked in a test) |
| Stagger | 0.12 s between list items, locked to word timestamps |
| Camera | slow push 1.0 → 1.035× inside a shot; zoom to a detail 1.4–2× over 0.5 s |
| Rhythm | something moves every 2–4 s; never a hold > 4 s (end card excepted) |
| Reduced motion | not applicable to a rendered video, but the graphics never flash faster than 3 Hz |
| **Old → new device** | grayscale (contrast 1.15, brightness .85) + synthesised film grain + 0.4 px frame weave for "the old way"; full colour for FuelLens |

**Banned looks:** stock dashboards, fake UI, neon gradients, glass over the product, emoji, 3D text, "AI brain" or circuit imagery, all-caps captions, dark mode, drop-shadow clutter, any number on screen that is not computed or cited.

## 5. The parts library (Notion-guide idea: save every move as a reusable part)
Each is a React component in `src/parts/`, parameterised, with a stable name so the next video reuses it. Data-driven parts import the product's code (`apps/web/src/lib/core/*`) or JSON (`apps/web/src/content/data/scenario.json`), so numbers cannot drift from the app.

| Part | Parameters | Data source |
|---|---|---|
| `ConveyorMoisture` | `values[]`, `tunedFor`, `speed` | illustrative; labelled |
| `EfficiencyCurve` | `fuel`, `points[]`, `bracket` | `fuelmodel.ts` (`efficiency`) |
| `WaterBoilOff` / `EnergyBar` | `w0`, `w1` | `fuelmodel.ts` (`lhvAr`) |
| `TruckSample` | `layers`, `clock` | illustrative; grayscale |
| `CountTiles` | `items[{value, unit, label, source}]` | deck slide 4 |
| `StateBars` | `top8` | deck slide 4 |
| `RupeeRange` | `lo`, `hi`, `tph` | deck slide 4 (derived) |
| `PolicyChips` | `items[]` | Proofs page |
| `ArchBuild` | `steps` 1–3 | slide 5 redrawn |
| `TimelineLanes` | `tauMin`, `lot` | `scenario.json` |
| `BandTighten` | `camera{mean,sd}`, `boiler`, `fused` | `scenario.json` (lot 15) |
| `NoveltyStrip` | `published[]`, `ours[]`, `notClaimed[]` | RESEARCH.md |
| `ChainLinks` / `ChainBreak` | `events[]`, `breakAt` | `passport.ts` (real hashes) |
| `RigPlan` | `steps[]`, `stamp` | slide 6 redrawn |
| `PartsGantt` | `parts`, `weeks` | slide 7 |
| `TargetsDeal` / `TargetsFlip` | `targets[]`, `status[]` | EVAL-RESULTS.md |
| `ResultBars` | `bars[]`, `tag` | `report.ts` output |
| `NextSteps`, `EndCard` | text, QR | — |
| `Framed`, `ShotSeq`, `Callout`, `Captions`, `Grain`, `SceneTitle`, `Progress` | as in `~/qorescope-video/src/parts.tsx` | copy and adapt |

## 6. Captions and the no-sound viewer
Captions carry every spoken word in the **caption** spelling (script.json). Callouts carry what the voice leaves out (sources, limits). A viewer with no sound should still read: the problem, the idea, the seven proofs, the honest numbers.

## 7. Cover image (for Drive/YouTube/LinkedIn)
Bright, built from real parts (Qorescope lesson: do the opposite of dark and neon): the gauge showing 43 % with its interval, the band-tightening graphic, the headline **"Know the fuel before it burns."**, four proof chips. Built as HTML and screenshotted (`tools/cover.html`).
