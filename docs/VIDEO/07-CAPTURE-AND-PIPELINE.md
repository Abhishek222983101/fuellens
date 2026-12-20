# 07 · Capture, pipeline, risks and QA

## 1. Where things live
| What | Where |
|---|---|
| Planning docs (this pack) | `~/innomax-fuellens/docs/VIDEO/` |
| Video project (to create) | `~/fuellens-video/`, copied from `~/qorescope-video/` (`src/`, `tools/`, `public/sfx`, `public/music`). **Do not copy `node_modules`** (826 MB); install with pnpm so files hard-link from the global store, see §6 |
| Master output | `~/fuellens-video/out/fuellens-demo.mp4` + `fuellens-demo-web.mp4` + `captions.srt` + `cover.png` |
| Where it is published | Google Drive (anyone with the link) for the deck's "Drive link"; optionally YouTube unlisted |

## 2. Shot list: product captures (Claude records these; no wallet, no OBS needed)
Method (Qorescope): Playwright, viewport **1440×810 at 2× scale**, Chrome screencast, injected eased cursor with click ring, smooth scrolling, light theme, 100 % zoom, no browser chrome. Retakes cost nothing, so make them perfect.

Capture against a **local production build with the real Neon database** (stable, no cold start), then re-check every number against the live site just before render.

| Clip | Route and action | Must be visible | Length |
|---|---|---|---|
| L1 | `/live`: drag the replay slider to lot 14 and let it play to 22 | band tightening; **Simulated** tag; stream list | 12 s |
| L2 | `/live`: scrub across lot 15 (drift starts) | camera dots drifting, correction; the drifted-lot numbers | 12 s |
| L3 | `/lot/LOT-DEMO-0042` | three cards, gauge fill, tags, interval text | 10 s |
| L4a | `/try`: upload a flat grey PNG | "rejected" + reason | 6 s |
| L4b | `/try`: upload a **real held-out WoodChip-MC test image** | gauge + interval + the sentence about training data | 9 s |
| L5 | `/advisor`: click **Ask for an unsafe setpoint** | the refusal and which rule fired | 9 s |
| L6 | `/passport/LOT-DEMO-0042`: Verify → Break the chain → Restore | seven links green; red at the broken event | 12 s |
| L7 | `/proofs` fast scroll, then `/status` | proof rows with links; database state | 8 s |
| P1 | `/` landing hero with the lens moved over the tray (for the cover and the end card background) | lens readouts | 6 s |
**Before capturing:** run `pnpm --filter @fl/web test` (all green), `node tools/verify.mjs` (see its header for usage), check `/api/health`, and `pnpm exec tsx apps/web/scripts/report.ts` so on-screen numbers equal EVAL-RESULTS. **The /try image:** pick one JPEG from the held-out list in `ml/out/vision/` and keep it **out of git**. WoodChip-MC's licence is **not confirmed in our records**: open the Zenodo record, note the licence and required credit in `docs/VIDEO/ASSET-RIGHTS.md`, and show the credit on the shot's callout if it requires attribution.

## 3. What only the owner can or should do
1. **Read `03-SCRIPT.md` aloud once**, mark anything awkward (Qorescope rule).
2. Confirm team roles on the title and end cards: *Abhishek Tiwari (lead): ML and simulation · Anurag Rai: platform and UI · Mahesh Patil: hardware and embedded · Vallari Panvalkar: data and pitch · Mentor: Megha Trivedi (HOD, computer engineering)* (all from the deck).
3. Say yes or no to: **voice audition** (about 700 credits) or reuse Eric; the **archive-film stretch**; a **6 s owner clip** (default none).
4. **Approve any disk clean-up** item by item (1.5 GB free).
5. **Listen to the final** on headphones and on laptop speakers; upload to Drive with link sharing; paste the link into slides 3 and 8 of the deck.
No wallet, no password and no hardware appears in this video, so there is nothing sensitive to record.

## 4. Pipeline: six jobs, in order (from the 6-job guide), mapped to our tools
| Job | What happens here | Tool / file | Check before moving on |
|---|---|---|---|
| 1. **The cut** | Voice takes chosen by Whisper-scored or alignment-scored match; dead air trimmed; screen captures trimmed to one action each | `tools/tts.py`, `takes.py`, `check_vo.py`, `timeline.py` | every line ≥ 0.85; no silence > 0.6 s |
| 2. **The beat map** | `04-STORYBOARD-BEATMAP.md`: a graphic only for a number, a list or a picturable thing | `src/scenes.tsx` shot lists | every graphic maps to a line ID |
| 3. **Your look** | `05-DESIGN-MOTION.md` tokens in `src/theme.ts` | `theme.ts` | a still frame of each scene matches the website |
| 4. **Motion graphics** | the parts library built once, then composed | `src/parts/*.tsx` | each part renders alone in Remotion Studio with its real data |
| 5. **B-roll, effects, sound** | product captures, synthesised music and SFX on word timestamps | `tools/cues.mjs`, `public/music`, `public/sfx` | no two effects at once; none over a number |
| 6. **The check** | frame audit every 2 s + QA list; each mistake becomes a rule in `docs/VIDEO/RULES.md` | `tools/finish.sh`, `storyboard.mjs` | all QA boxes ticked |

### Order of work (≈ 4 to 4.5 hours of focused work, plus ~20 min per render)
1. Create `~/fuellens-video/`; install; copy tools; render a 5-second smoke test. (20 min)
2. Build the parts library, each with real data, previewed in Studio. (90 min)
3. Capture L1–L7, P1 with Playwright. (30 min)
4. **Animatic:** Fish draft voice → timeline → rough 540p render → watch for flow. (30 min)
5. Final voice: ElevenLabs, per-scene settings, context stitching, Whisper/alignment check, timeline. (30 min)
6. Compose scenes with `ShotSeq`, captions, callouts; place cues. (60 min)
7. Frame audit → fix → render → `finish.sh` → QA. (45 min)
8. Cover, captions, GIFs for the README, 45 s social cut; upload. (30 min)

## 5. Outputs
- `fuellens-demo.mp4` (1080p30, ≈ 4:50–5:00, −14 LUFS) and a web copy; `captions.srt`; `cover.png`.
- **45 s cut** (D-1 band tighten → D-6 chain break → E-1 numbers → end card) for LinkedIn.
- 6 README GIFs cut from the render (live band, drift, gauge, quality gate, shield, chain break).
- YouTube/Drive description with **chapters from the real scene starts**: Problem · Idea · Plan · Live prototype · Honest numbers.
- After shipping: `docs/VIDEO/RETRO.md` (what we changed and why) and the job rules turned into a skill `make-demo-video`, so the next video starts from rules, not from memory.

## 6. Risks and fallbacks
| Risk | Why it matters | Mitigation |
|---|---|---|
| **Disk: 1.5 GB free** | Render temp files and node_modules can fill it; a full disk corrupts a render | Install with pnpm hard links; render to `/tmp` (tmpfs) as Qorescope did; check `df -h` before each render. If more room is needed, **list candidates and wait for the owner's per-item yes**; delete nothing unasked. Regenerable artefacts of mine (e.g. `ml/.venv`, 929 MB) are candidates only with approval |
| RAM 15 GB | Qorescope's render was killed by OOM with Chrome and OBS open | Close OBS and spare tabs; concurrency 3; video cache cap 450 MB |
| Two renders at once, or another session's `pkill remotion` | Renders were killed twice | Render through the Node API under a different process name; one render at a time |
| ElevenLabs credits | Shared across three videos | Draft with Fish; one paid pass; redo ≤ 25 %; no re-generation "to see" |
| Voice mispronounces a term | breaks trust | Respell in `text` only; regenerate that line only |
| Product changes after capture | numbers drift | Freeze the app: no deploys between capture and render; re-run the honesty table commands before voicing |
| Network blip (Neon `fetch failed`) during capture | clip shows an error | Capture against the local build; re-shoot is free |
| Claims creep | the video says more than the evidence | The honesty rules in `03-SCRIPT.md`; target stamps come only from EVAL-RESULTS |
| Deck says "none measured" | contradicts the video | Update slide 8's wording when sharing the Drive link (owner), or keep the video's statuses and state the date |
| GPU encode | NVENC not tested on this machine | Test `h264_nvenc` early with a 10-s clip; keep CPU x264 as the fallback |

## 7. QA checklist (Qorescope's, adapted; every box before calling it done)
**Truth**
- [ ] Every spoken number matches the live site, `EVAL-RESULTS.md` and the deck at render time.
- [ ] Nothing says "accurate", "saves", "reduces CO₂" or implies the rig exists.
- [ ] **Simulated** tag visible whenever a boiler number is on screen; **PLANNED, NOT BUILT** visible with the rig graphic.
- [ ] The /try image's licence is recorded and credited if required.
- [ ] No keys, tokens or `.env` content on screen (check `/status`, the terminal, the URL bar).
**Sound**
- [ ] Gaps 0.18–0.45 s; no silence in the voice longer than 0.6 s; every line scores ≥ 0.85.
- [ ] −14 LUFS ±1, true peak ≤ −1 dBTP, music under the voice, line-to-line level within 1 LU.
- [ ] **A human listened to all of it** on headphones and on laptop speakers.
**Picture**
- [ ] No hold over 4 s (freezedetect) except the end card; no unintended black frames.
- [ ] Captions spelled right, ≤ 2 lines, never over the thing shown; nothing under 24 px at 1080p.
- [ ] Callouts at the frame edge, never over the UI; no duplicated text.
- [ ] Contact sheet (a frame every 4 s) looked at end to end; frame audit every 2 s done.
**Ship**
- [ ] Drive link works in a private window; the deck slides 3 and 8 carry the link.
- [ ] Chapters match real scene starts; cover is bright and built from real UI.
