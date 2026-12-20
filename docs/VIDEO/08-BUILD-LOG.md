# 08 · Build log: what was made, and where it differs from the plan

**Result:** `~/fuellens-video/out/fuellens-demo.mp4` (1920×1080, 30 fps, **4:34**, −14 LUFS) and `fuellens-demo-web.mp4` (about 18 MB for Drive). Built 21 Dec 2026.

## The pipeline as run
| Step | Tool | Output |
|---|---|---|
| Voice | `tools/voice.py`: each of the five scenes generated as **one continuous take** (so intonation flows between sentences), with word timestamps | `public/vo/scene_*.wav` + `.words.json` |
| Cut and gaps | `tools/timeline.py`: lines cut at the quietest point between words; internal silences over 0.45 s shortened to 0.30 s; 0.20 s between lines; weighted beats after A1, B1, C3, E2; 1.9 s silent holds after each demo proof | `public/vo/vo.wav`, `src/timeline.json` |
| Music and effects | `tools/music.py`: synthesised bed at 120 BPM arranged to the real scene times (minor and ticking clock for the problem, a riser into the turn, a groove in B and D, a sober pad in E, a final chord on the last word); four new effects | `public/music/bed.wav`, `public/sfx/*` |
| Footage | `apps/web/scripts/video-capture.mjs`: CDP screencast at 2×, injected cursor, real time, local production build | `public/clips/*.mp4` |
| Fit | `tools/fitclips.py`: each clip cut and speed-fitted to its exact slot | `public/clips/fit_D1..D7.mp4` |
| Real numbers | `apps/web/scripts/video-data.ts`: curve, lot-15 intervals and calibration computed by the app's own code | `src/data/real.json` |
| Edit | Remotion 4: `src/Main.tsx`, `parts.tsx`, `scenesA/B/C.tsx` | |
| Render and finish | `tools/render.mjs` (Node API, 3 workers, tmpfs), `tools/finish.sh` (two-pass loudnorm, limiter, web copy, QA) | `out/` |

## Deviations from the plan (and why)
1. **Voice is Cartesia (sonic-3.6, voice "Quentin"), not ElevenLabs.** The ElevenLabs free account had **9,440 of 10,000 credits used** (resets 2 Jan 2027) and Fish had **zero** credit. Quentin was chosen from four narrator voices by objective checks (fewest internal pauses, steady loudness). **A human must listen**; samples of Rowan, Zander and Clive are in `public/vo/samples/`. To switch: change the name in `tools/voice.py`, rerun `voice.py` then `timeline.py`, `music.py`, `fitclips.py`, `render.mjs`, `finish.sh` (about 12 minutes).
2. **Timing is exact, not estimated.** The narration is 240 s of speech; the final film is 4:34 including a 2.2 s title, scene beats, 6 silent demo holds and a 9 s end card.
3. **Scene A's "old way" grayscale lasts only A4 and A5** (the sample and its consequences). A6 onward returns to colour, because scale, money and rules are not the old way. The turn into the idea is marked by a ring wipe, a riser and the music's first downbeat.
4. **`/try` shows a CC BY 4.0 photograph (J. Hoover, Wikimedia Commons)**, not a WoodChip-MC test image: the dataset files are no longer on this disk. The shot's label credits the photo. The model's answer on it (about 12 %, interval 0–28) is shown honestly.
5. **No separate scene title cards for B to E**: the corner label and progress bar carry the structure, which kept the pace up.
6. A **4 % slow push** is applied to every demo shot and a gentle scale push to every graphic scene, so nothing holds still for more than about 4 seconds.

## Audio levels measured
Voice −16.6 LUFS (before master); music bed −20.6 LUFS before ducking, played at 0.16–0.36 of full scale; master −14.0 LUFS integrated, loudness range about 4.4 LU.
