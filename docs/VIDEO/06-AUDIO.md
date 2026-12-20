# 06 · Audio: a confident, clean, understandable voice

Goal: it sounds like one engineer who knows the material, calm and certain, with no robotic pauses, no flat reading, no pumping volume, and every word clear on a laptop speaker.

## 1. Voice engine and budget
| Item | Decision |
|---|---|
| Final voice | **ElevenLabs**, voice **Eric** (`cjVigY5qzO86Huf0OWal`), model `eleven_v4`, output `mp3_44100_128` (192 kbps returns 403 on the free tier). Eric was auditioned and approved for Qorescope and reused for Turnstile. |
| Draft voice | **Fish Audio** (free model), only to build the *animatic* (a rough cut to test flow and timing). It is never the final voice; Qorescope's owner rejected it as flat. |
| Keys | `~/Documents/api keys/Fish Audio and eleven labs Api key ` holds both. Read from the file inside the script, **never print, log or commit them** (the file has no labels beyond the two vendor names). Copy the ElevenLabs key to `~/.config/fuellens/elevenlabs.key` (mode 0600) as Turnstile did. |
| Characters | 3,840 characters in 28 lines (A 1,136 · B 847 · C 385 · D 1,017 · E 455). About 1 credit per character. |
| Credits | Owner said 10,000 credits for three videos. Plan: one full pass (~3.9k) + at most one redo of ~25 % of lines (~1k) = **~4.9k**. That leaves ~5k for the other two videos. If the owner wants a voice audition, spend only on three 120-character test lines (A1, D4, E2, ~360 credits per voice). |
| Timestamps | Use ElevenLabs' **text-to-speech with timestamps** endpoint to get character timings with each clip, so word timings come with the audio and no Whisper model is needed on this 1.5 GB-free disk. Verify the endpoint and response shape in the ElevenLabs docs (Context7 / docs MCP) when building; fall back to Whisper in a project-local venv only if it is missing. |

## 2. Settings per scene (confidence by design)
Every line is generated with the **previous and next line as context** (`previous_text`, `next_text`). That single setting is what makes 28 clips sound like one continuous read.

| Scene | Stability | Style | Speed | Intent |
|---|---|---|---|---|
| A problem | 0.50 | 0.30 | 0.98 | grounded, a little weight; the hook line A1 lands slowly |
| B idea | 0.45 | 0.35 | 1.00 | clear, assured |
| C plan | 0.45 | 0.35 | 1.00 | matter-of-fact |
| D demo | 0.40 | 0.40 | 1.04 | brisker, alive while the screen moves |
| E numbers + close | 0.50 | 0.30 | 0.98 | measured; E2 is a plain admission, not an apology |
Similarity boost 0.8 and speaker boost on, for every line. Settings are starting points; the human listen decides.

**What makes a voice sound confident (and how the script supports it):**
1. **Statements, not questions.** Lines end on a period, so the pitch falls. The only question is the hook B1, answered immediately.
2. **No hedges in the voice.** Limits are said as facts ("misses its target"), never "we think maybe".
3. **Short clauses.** No commas that invite TTS to breathe mid-thought; no ellipses; no dashes in the voice text.
4. **Numbers as words** so cadence stays natural.
5. **Speed, not stretching.** Pace is set at generation (0.98–1.04). Never time-stretch afterwards; it sounds robotic.

## 3. Pronunciation checks (audition these before the full pass)
FuelLens (written *Fuel-Lens*), bagasse, lakh, rupees, particulate, setpoint, slag, "twenty-two", "point four five". If one is wrong, fix by respelling in the `text` field only (the caption keeps the real spelling), regenerate that one line. Record fixes in `03-SCRIPT.md`.

## 4. The "no awkward pause" rules (the owner's main worry)
Pauses go wrong in five ways; each has a fixed answer.

| Cause | Fix |
|---|---|
| The TTS leaves a long silence mid-line | Trim any internal silence over **0.45 s down to 0.32 s** (energy threshold, 30 ms pre / 100 ms post padding, 12 ms fades) |
| Fixed, mechanical gaps between lines | **0.18 s inside a scene, 0.32 s at a scene change**, +0.25 s only after A1 and E2 for weight |
| Picture not ready when the voice starts | Scenes start **0.25 s before their first word**; `ShotSeq` fits footage to the voice; the voice never waits for the picture |
| Silent product moments feel like dead air | They are deliberate **2 s holds after a proof completes**, with a callout on screen and the music lifted from 0.16 to 0.32; never a hold before the voice has something to say |
| Level jumps between clips | Each clip normalised to the same loudness (about −20 LUFS) before joining; 12 ms fades; no clip may differ by more than 1 LU |
`tools/check_vo.py` (re-transcribe, score every line ≥ 0.85, report the longest silence in the final track) must pass, then **a human listens to the whole thing once on headphones and once on laptop speakers.** A flat voice only a human can catch.

## 5. Voice processing chain (ffmpeg, applied once to the joined voice)
High-pass 80 Hz → gentle presence lift (+2 dB around 3 kHz) → de-ess around 6.5 kHz if sibilants are sharp → compressor (ratio 2:1, threshold about −18 dB, attack 15 ms, release 120 ms) → limiter at −3 dBFS true peak before the master stage. No reverb, no added noise: the music bed underneath fills every gap, so there is no digital silence.

## 6. Music (synthesised, no licence risk)
Built with numpy as in Qorescope (`public/music/bed.wav`), ~5:30 long, **~120 BPM** (launch-video median is 123), in sections whose times come from the final timeline:

| Section | Starts | Character |
|---|---|---|
| title | 0:00 | a low warm pad, a soft pulse |
| problem | 0:02 | pad + a slow ticking clock (the lab result "hours later"), minor colour, restrained |
| **turn** | the A→B wipe | **riser into the first full downbeat, on the exact frame of the colour wipe** |
| idea | B1 | steady four-on-the-floor tick, major colour, light |
| plan | C1 | thinner, a little mechanical (rig theme) |
| demo | D1 | a gentle driving bed, kept low |
| numbers | E1 | the beat drops out, pad only (honest, sober) |
| resolve | E4 | final chord on the last word of "burns", then a 2 s tail under the end card |

**Ducking:** 0.16 of full scale under speech in the demo, 0.22 under A and E, 0.32 in 2 s silent holds, 0.45 in the title and end card; ramps 150 ms down, 400 ms up. Music never has vocals or sharp transients in the speech band (2–4 kHz scooped under the voice).

## 7. Sound effects (all synthesised, peaks ≤ −3 dBFS, placed automatically on word timestamps by `tools/cues.mjs`)
Reuse from `~/qorescope-video/public/sfx`: tick, whoosh_soft, whoosh_hard, riser_1s, success_chime, glitch, impact_low, type_tick. New for this video: **count-tick** (very soft, under count-ups), **stamp** (PLANNED, NOT BUILT; target stamps), **card-flip**, **chain-snap** (the passport break).

| Moment | Cue |
|---|---|
| Title | tick |
| Each scene change | whoosh_soft 0.25 s before |
| A→B colour wipe | riser into whoosh_hard on the wipe |
| Count-ups (A6) | count-tick, −24 dB |
| Band closes (D1) | tick |
| Quality gate rejects (D4) | glitch |
| Model passes (D4) | success_chime |
| Shield refuses (D5) | impact_low |
| Chain breaks (D6) | chain-snap |
| PLANNED stamp (C1) | stamp |
| Target flips (E2) | card-flip each, rising pitch 2 semitones across the eight |
| Last word of E4 | final chord (music) + soft chime |
Rule: one effect per moment, never two at once, never over a spoken number.

## 8. Loudness and delivery
Master **−14 LUFS integrated (±1)**, true peak ≤ −1 dBTP, loudness range ≤ 7 LU, two-pass `loudnorm` (as in `finish.sh`), AAC 192 k, `+faststart`. A second web copy (x264 CRF 24, AAC 160 k) for Drive preview. Export captions as `.srt` too, for Drive and YouTube.
