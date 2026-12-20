# 01 · What we studied and what we decided

**Question:** how do we make a 5-minute FuelLens video that a Thermax technical jury, a Naukri Campus reviewer and later a LinkedIn audience all follow on the first watch, with no awkward pauses and nothing that looks off?

## 1. What each earlier video gave us

| Source | What it is | What we take | What we leave |
|---|---|---|---|
| `~/Documents/templates/qorescope-video-playbook.md` + `~/qorescope-video` | Latest, most complete pipeline (2:46, −14 LUFS) | The whole pipeline: script with 3 spellings, Whisper-scored voice, neighbour-context TTS, timeline with human gaps, **ShotSeq** (footage fits the voice, never the reverse), Playwright capture at 2×, word-timed captions and SFX, synthesised music, `finish.sh` two-pass loudness, frame audit, QA list | Its wallet/OBS clips (we have no wallet); its archive-film cold open as the default (see §3) |
| `~/Documents/templates/bunker-video-playbook.md` + `~/bunker-video` | 3:43 video, face on camera, 12-section walkthrough with a sponsor-proof card per page | **Proof card per scene** idea (we use a small "what this proves" callout on every demo shot); teleprompter builder for any owner-read lines; ffmpeg recipes (crop, blur, contact sheet, loudness); gotchas list | Face-on-camera intro (solo-built project, four-person team; we use a team title card instead) |
| `~/Documents/templates/VIDEO-PLAYBOOK-turnstile.md` + `~/turnstile-video` | ~3 min, problem told with a picture everyone knows | **Explain the problem with a picture before any jargon** (our conveyor and the wet-vs-dry curve); every scene answers one juror question; one claim = one on-screen proof; ending line restates product and value | Fish voice fallback as final (Qorescope proved it sounds flat) |
| `~/Documents/templates/video demo doc ` | The owner's own brief: 3–5 min, retention first, problem → idea → solution → demo, natural spoken script, **no spacing issues**, motion-graphics heavy, product-launch feel | The brief itself; the explicit worry about pauses is why §4 of `06-AUDIO.md` is so strict | — |
| `the-6-job-prompt-list-for-editing-videos-with-claude-guide.pdf` | Six separate jobs instead of one prompt: cut, beat map, look, motion graphics, B-roll/effects/sound, check | **The order of work and the discipline**: *a beat gets a graphic only if the speaker says a number, a list, or something picturable* (our `04-STORYBOARD-BEATMAP.md`); one saved design system (our `05-DESIGN-MOTION.md`); a final frame-by-frame check that updates a rule file | Whisper/FFmpeg/Hyperframes as installed by Claude for talking-head footage; we have no talking head (see §2) |
| Notion: *The AI Video Editor (HyperFrames + reanimate)* | Edit engine plus style learning plus a reusable library of "moves", with a post-video retrospective that becomes rules | **The library idea**: every motion graphic is a named, parameterised React part (`CurveDraw`, `BandTighten`, `ChainBreak`…) saved for the next video; **measure a reference, don't eyeball it** (we measure our own best prior cut: shot lengths and caption timing); the retrospective step | HyperFrames and reanimate as the engine (see §2) |

## 2. Engine decision: Remotion, not HyperFrames

- **Remotion 4 + React 19 is already installed and proven** in `~/qorescope-video` (same RTX 5050 machine, same render settings that survived last time). The deadline risk of learning a new renderer outweighs any gain.
- Our motion graphics are mostly **data-driven** (a curve drawn from our own `fuelmodel.ts`, a band that tightens using the real scenario numbers). React components can import the product's own TypeScript, so the graphics are literally computed from the same code as the app. That is the strongest "nothing is faked" argument we have.
- HyperFrames stays an option for a single graphic if a Remotion version turns out clumsy; nothing else depends on it.
- The 6-job guide assumes raw talking-head footage to cut. Ours is **synthetic voice + captured product footage**, so Job 1 shrinks to "choose the best voice take and trim dead air in screen captures", scored by Whisper.

## 3. Cold-open decision: motion-graphic explainer, with the retro look used as a device

The earlier videos opened on grainy public-domain film because their problems were abstract (post-quantum, agent safety) and needed a metaphor. **Ours is concrete: fuel on a conveyor.** A film metaphor would delay the point and add a licensing chore.

So:
1. **Default:** no archive film. Open on an animated conveyor where moisture visibly changes and the efficiency curve falls.
2. **Retro as a device, not a clip:** the "old way" (a hand sample taken from the top of a truck; a lab result hours later) is drawn in **grayscale with film grain**; the moment FuelLens enters, the frame goes to **full colour**. It reuses the visual grammar from Qorescope, Bunker and Turnstile (old = fragile, new = verifiable) with zero licensing risk because it is our own vector art.
3. **Stretch (default off):** 6–8 s of public-domain industrial/boiler-house film from the Prelinger Archives behind A1 only. Rules from Qorescope apply (metadata says public domain, no brands or text, rights logged). Cut it first if time runs short.

## 4. Story technique decisions

| Choice | Why |
|---|---|
| **Problem first, and in depth (80 s).** Physics → why nobody sees it → scale and money → rules. | The idea is novel, so a jury must feel the problem before the solution makes sense. Each step answers the previous "so what?". |
| **Question chain**, as in Qorescope: each scene raises the question the next answers. | Turns a feature list into a story. |
| **One lot carries the whole demo** (LOT-DEMO-0042, the wet lot after rain). | Continuity; the viewer follows one object from camera to boiler to passport. |
| **"Honest numbers" scene near the end** instead of a victory lap. | Our results include misses. A stated limit earns more trust from engineers than a polished claim (Turnstile lesson). It also matches the deck's own slide 8 wording. |
| **Deck walk-through is 27 s, not a slide read-out.** | The jury has the PDF. The video explains *why* the rig is built the way it is, and that it is a plan. |
| **Light theme, the product's own colours.** | Matches the website the jury will open; Qorescope showed light plus real UI beats dark and neon. |
| **Captions on every line, word-highlighted.** | Judges often watch without sound. |
| **No face on camera.** | Four-person team, one builder recorded; a title card with all four names and roles (from the deck) is fairer and cheaper. Optional later: a 6 s owner clip. |

## 5. Does the contest even require a video?
The brief (`docs/01-BUSINESS/CONTEST-BRIEF.md`) lists Round 1 as the PPT; the finale is a working table-top prototype, a ≤5-page technical summary and a live demo. **The submitted deck itself promises a video:** slide 3 shows "Demo video, walkthrough (Drive link)" and slide 8 shows "VIDEO DEMO, Drive link". So the video is a deliverable we have already announced, and it doubles as the backup for the live demo and as the launch asset. Upload to Google Drive (anyone with the link can view) and, optionally, YouTube unlisted.

## 6. Open decisions (owner)
1. **ElevenLabs budget.** The owner said 10,000 credits for *three* videos. This narration is about 4,100 characters (~4.1k credits per full pass). Plan in `06-AUDIO.md`: free Fish draft first, one paid final pass, at most 25 % redone.
2. **Voice:** reuse Eric (`cjVigY5qzO86Huf0OWal`, proven and approved before) or audition two alternatives (about 700 credits). Default: Eric.
3. **Disk:** only **1.5 GB free** on this machine. A 5-minute render needs working space. Nothing will be deleted without the owner's per-item go (see `07-CAPTURE-AND-PIPELINE.md` §6).
4. **Real Indian-fuel photo or none?** We have none. The `/try` scene uses a held-out WoodChip-MC test image (public dataset; verify the licence line before use) and says so.
5. **Rig footage:** none exists. If the rig is built before the finale, add one 10 s clip; until then the video shows the plan only.
