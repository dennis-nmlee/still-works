# Bench sound

## v20 opening music

The title is silent before interaction. Tapping the cover or choosing the story plays *The Spare Key*. The repairs-only route plays *On the Bench* immediately after decoding. Playback enters at 30.65 seconds, a quarter second before a clear attack, so the first fade reaches a distinct note. Both tracks loop in full. There is no change to music gain, mechanical contact, score ducking or the 90% ceiling.

The cover fetches both compressed tracks only when enabled. The first tap unlocks the audio context and decodes the selected piece. The control reports loading, playback or failure. A failed request or decode gets one retry. A delayed response cannot restart a cancelled track. A player can disable music from the title or the speaker menu. Zero volume and master mute are respected.


## v19 tool contact and peak levels

Each visible tool takes its timing from the moving part. A short grip, the tip on the material, the body of the mechanism and its final response can be heard separately. The stamp fork touches before the pick. Tweezers pinch, draw and release. The driver loads gradually, leaving the ratchet teeth to the mechanism. The 14 dry brushes and six cloths keep their original recordings.

The studio and alternate packs share the new travel cues. In audio.js, short irregular impulses excite the resonances of the implement and the workpiece. A filtered part of the handling recording adds the machine body. Speed, pressure, travel and direction control these layers. A hold fades contact and a regrip resumes from the stopped position. The contact bus can still be isolated. No new external assets or music were added.

### Stereo peak ceiling

Music, room, mechanism, contact, result and the recording tap share the same final signal path. The original gain structure stays in place. The last stage in ceiling.js uses 6 ms of lookahead, 4× peak estimation and one gain for both channels. It aims at 86.5% on exceptional peaks to leave reconstruction margin below the requested 90% (−0.915 dBFS). Lower levels retain their dynamics. There is no sample clipping or soft saturation. While the processor loads, or if unavailable, a native guard with matching latency protects the mix. That fallback can lower loud passages further.

| Measurement | Result |
| --- | --- |
| Chromium, full music with overlapping effects and room, highest 4× peak | 85.99% |
| WebKit, same test | 86.38% |
| Deliberate discontinuities outside game content, highest 4× peak | 86.85% |
| Loudest tool-only sample across both browsers and output paths | 25.59% |
| Moving windows at or below −70 dBFS, matched timing | v18 had 85 of 696, v19 had 0 |
| Median level in those windows | −50.1 to −42.0 dBFS |

The full mixes use both tracks at full volume, without gameplay ducking, at 44.1 and 48 kHz. FFmpeg resamples the floating-point stereo master at 4× to check between samples. These results cover browser output. Speaker amplifiers, Bluetooth, analogue output and subsequent lossy encoding can change peaks.

### Repeat the checks

- Run `node peak19-test.cjs` for both complete scores. Repeat with `FALLBACK=1`. Use `IMPULSES=1` or `EDGES=1` for injected transient tests and `UNITY=1` to compare quiet audio with a delayed reference. Use `WEBKIT=1` to repeat in WebKit.
- Serve the project as described in the README and run `node tool-audio19-test.cjs`. Each sequence includes a pause, a restart, eight moving windows and a check after release. Both native and worklet paths run automatically. Repeat with `WEBKIT=1`.
- `node audio11-check.cjs` checks cleaning and mechanisms. `node audio14-render.cjs . ../measurements` then `python3 audio14-stats.py ../measurements` compare matched faulty and restored runs. The latter requires NumPy and SciPy.

## v16 dry brushes and effects

The three effects buses share a 1.15× gain (+1.214 dB) before the tone filter. The room and score keep their v15 paths. The shared output still uses the original mute, score ducking and v15 peak guard. There is no new compressor. The two scores played alone at maximum level produced identical stereo PCM to v15 at 44.1 and 48 kHz.

[Four original takes](audio16-prompts.json) contain fourteen 9-second sections. Each edited stereo MP3 has eight seconds of contact. The edit removes isolated ticks with adjacent grains, lowers the pitch of the fine hairs and adds damped bristle and metal resonances. [Reference notes](BRUSH-REFERENCES.md) distinguish the preview excerpts and the ASMR listening list. No third-party samples were mixed in.

The default player requests just the active machine's brush. The existing pack supplies the fallback if a file is missing or fails to decode. Cloth jobs and the alternate Close v13 mix keep their original surface audio. Each dry brush uses three rotated cuts, a softened initial contact and a lift at each reversal. Pressure and the existing edge map shape the sound as the tool moves. The old extra layer of slowed handling audio stays out of the new dry sweeps.

| Check | Result |
| --- | --- |
| 200 v15 and v16 fault and restored pairs at 32 kHz | +1.2139 to +1.2140 dB, peak −11.34 dBFS |
| 40 cleaning, 40 fitting and 40 operating pairs at 44.1 kHz | +1.209 to +1.214 dB RMS across both banks |
| 40 matched room controls | 0.000 dB change |
| Both full scores plus maximum room and repeated machine 5 turns near each loudest passage, 44.1 and 48 kHz | Worst −1.3 dBTP. No clipping |
| 395 listening cases at maximum effect settings in Close profile | Peak −8.30 dBFS with ASMR detail, −7.99 dBFS with the alternative bank |
| Motion, interruption and recovery | 720 timing checks, 20 quiet holds and releases, all passed |
| Fault contrast diagnostic | 0 of 600 comparisons below the 1.15 threshold |

A fixed calibration for each new brush matches the energy of the v15 three-pass stroke before the 15% increase. A single short excerpt can differ because the textures changed. Perceived loudness and comfort need human judgement. The fault metric is an automated spectral check.

### Reproduce v16 checks

Use the dependencies listed below. The local comparison exports JSON and optional stereo float samples for the first three tools when given a second directory argument. Use a fresh output directory.

```sh
scratch=$(mktemp -d)
mkdir "$scratch/v15"
git archive 82b912030885e7bd8a21d1cb01e0905586ff7b2d | tar -x -C "$scratch/v15"
node audio16-compare.cjs "$scratch/v15" "$scratch/contact"
node audio14-render.cjs "$scratch/v15" "$scratch/before"
node audio14-render.cjs . "$scratch/after"
python3 audio15-compare.py "$scratch/before" "$scratch/after" --scale 1.15 --delay-ms 0
python3 audio14-stats.py "$scratch/after"
node audio14-travel.mjs .
node audio11-check.cjs
```

## v15 master level

The request was a 50% increase in waveform amplitude. A common 1.5× gain adds 3.5218 dB. Perceived loudness varies with the listener and playback equipment. The two sound packs, both scores and room tone keep the same balance outside peak protection. No files were normalized or re-encoded. The original tone filters, motion cues, score ducking to 19%, mute and volume settings are unchanged.

The first five seconds of a score missed the highest peak. At full volume the 62-second story track reached −1.51 dBFS at about 6.08 seconds in v14. A straight boost reached +2.01 dBFS, with 1,082 stereo frames at or above full scale at 44.1 kHz. The v15 master follows the original mix with a stereo-linked Web Audio peak guard (−2.6 dBFS threshold, zero knee, 20:1 ratio, zero attack, 40 ms release). The downstream gain offsets its automatic makeup. It adds about 6 ms of lookahead in the tested Chromium version. No waveshaping or sample clipping is used.

| Matched signal | v14 sample peak | v15 sample peak | Change in RMS level |
|---|---:|---:|---:|
| 200 faulty and restored runs | −16.07 dBFS | −12.55 dBFS | +3.52 dB |
| Story score, 55% | −6.52 dBFS | −3.00 dBFS | +3.52 dB |
| Story score, 100% | −1.51 dBFS | −1.47 dBFS | +3.18 dB |
| Workshop score, 55% | −11.88 dBFS | −8.35 dBFS | +3.52 dB |
| Workshop score, 100% | −6.68 dBFS | −3.16 dBFS | +3.52 dB |

The table uses 32 kHz for matching the v14 machine test and 44.1 kHz for full-length music. Both tracks also passed at 48 kHz. At the loudest passage, five fast turns with full room tone and deliberately unducked music peaked at −1.3 dBTP in the oversampled check. No tested output clipped. A full-volume score now has to leave at least 1 dB of sample headroom to pass the [full browser test](https://dennis-nmlee.github.io/still-works/audio.html?full). The old −7.6 dBFS test maximum covered only five seconds of each score at 55%.

On desktop and emulated touch, all 395 listening cases passed. With contact and mechanism sliders at maximum in the close profile, the loudest sample was −9.52 dBFS for ASMR and −9.21 dBFS for Close. A separate comparison of cleaning, fitting, restored operation and room tone across both banks and 20 machines gave +3.52 dB in all 160 windows. All 720 event counts matched. The [v14 screening rule](audio14-notes.md) flagged 0 of 600 contrasts in both builds. These are automated measurements. Physical iPhone and headphone listening remain outstanding.

### Reproduce the matched comparison

Run in a full checkout with Node, Playwright Chromium, Python, NumPy and SciPy. Set CHROMIUM to the browser executable if needed. Run the following from the repository root. The temporary export avoids touching campaign saves or changing the working branch.

```sh
scratch=$(mktemp -d)
mkdir "$scratch/v14" "$scratch/v15"
git archive 82b912030885e7bd8a21d1cb01e0905586ff7b2d | tar -x -C "$scratch/v15"
git archive 0d9c4253fca7ac36b568fc7b41895189c38ada88 | tar -x -C "$scratch/v14"
node audio14-render.cjs "$scratch/v14" "$scratch/before"
node audio14-render.cjs "$scratch/v15" "$scratch/after"
python3 audio14-stats.py "$scratch/before"
python3 audio14-stats.py "$scratch/after"
python3 audio15-compare.py "$scratch/before" "$scratch/after"
node audio14-travel.mjs .
node audio11-check.cjs
```

The comparison aligns the extra 6 ms, checks event times and measures each stereo take independently. It rejects more than 0.01 dB of level error or a residual above 0.5% RMS after allowing for 16-bit rounding. The full browser test covers the 44.1 kHz score and listening checks. The additional 48 kHz, forced overlaps and touch measurements above were separate release checks.

## Version 14

[Version 14 tests and listening notes](audio14-notes.md) · [44 new prompts](audio14-prompts.json) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=14)

The default mix plays close1.mp3 through close20.mp3. The previous mix uses detail1.mp3 through detail20.mp3. Both use the corrected travel timing. The original score remains optional.

## Version 13

[Version 13 audio design and tests](audio13-notes.md) · [Prompts](audio13-prompts.json) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=13)

The version 13 ASMR detail mix uses twenty dedicated detail packs. Turning ASMR detail off selects the v12 near packs. Both use the current linear master stage. The optional score is unchanged.

## Previous versions

[Compare ASMR and Classic](https://dennis-nmlee.github.io/still-works/listen.html?v=12) · [Version 12 audio design and test record](audio12-notes.md)

The version 12 default plays one near-field stereo pack per machine. Turning off **Close microphone** in that edition selected the earlier workshop packs described below. Both modes play locally and require no microphone access. Keep the same speaker level and begin low when comparing. The sound comparison page leaves campaign saves and preferences untouched.

[Version 10 · 60 contact points, material synthesis, case resonance, levels and reproduction steps](audio10-notes.md)

[Version 11 · Contact sources and listening checks](audio11-notes.md)

Each workshop MP3 pairs eight seconds of surface sound with an individual machine detail. Shared base materials include soft brush, stiffer fibres, fine bristles and cotton. Different cuts, filters and envelopes shape each job. No two machines use the same finished clip. The recordings are generated Foley, created for this game with OpenAI Sound and edited for in-game distribution. They are not field recordings of the antiques. The mixer in `audio.js` also synthesises the mechanism from travel, contact material, state and direction. Earlier tests below document previous versions. The music box uses individual comb pitches selected for this game. No recordings from reference media were used.

## Optional music

OpenAI Sound generated two original instrumentals for Still Works. The Spare Key (`sunday.mp3`, 62 seconds) is the story waltz. On the Bench (`bench.mp3`, 132 seconds) is the quieter repair piece. Both are bundled for this game under the same distribution terms as its artwork. The music is off on a fresh save. Enabling it requests the tracks as they are needed from the same site. Playback requires a gesture and uses no external service.

`score.js` shares the Web Audio output, eases the music down to 19% of its current level during contact and brings it back after release. Listening mode, the music box and the last printing sequence leave space for the mechanism. The closing scene stays quiet. The score can return in the credits. Sound & comfort controls the music independently of contact and mechanism levels.

## Returning to the game

A music volume of zero switches background music off. Raising it from zero re-enables the score. The cover also restores a usable level in one tap. Saved music preferences cannot start sound until a new gesture, so a returning player sees **Play music**. The master mute still covers both sounds and music.

When the page goes into the background, the game keeps the music position and detaches every playing and fading source before suspending audio. Returning starts one loop at the saved position. The score can intentionally crossfade between different tracks when a chapter changes.

## Listening

The original cabinet offered the same four channels for every movement. On a cleaning pass, for instance, Drive and Result had no event to play. The current menu only shows channels for the selected action. Switching to an action without the selected channel returns to All. When the gumball chute is blocked, there is no impact to isolate.

Run uses the working test. The buttonholer sews, the pen fills, the label maker embosses, the stapler fastens, the sharpener turns, the eyelet press crimps and the pigeon clock records an arrival. Each keeps its previous final operation under Sample. Listening starts on a separate copy of the mechanism and keeps its paper, thread or other material in position.

## Controls and sound path

A gesture creates a touch, moves through a normalized stroke, optionally reaches its working stop, then releases. Crossing a tooth position triggers a detent. If a frame crosses several teeth, the engine interpolates their spacing within a short scheduling window. Surface speed and load affect the friction envelope and filter. Friction decays without another move event. The stamp's optional `wheels` count governs its return clicks. The mechanism flag changes the fault cue. Reversing direction changes travel and timbre.

Each contact family has thirteen calculated variants. A seeded excitation changes onset, damping, modal weights, roughness and spectral balance. Motion uses filtered noise and a quiet resonant oscillator. The contact, drive and result buses feed a short bench reflection, low and high cuts, compression and a soft limiter. Room noise is off initially. Close listening raises detail, softer impacts lower mechanism transients, and smoothing attenuates high frequencies. Only one audio context is needed. Suspending stops active voices and clears pending vibration.

Vibration uses the browser's Vibration API when available. The amount changes pulse duration. Hardware amplitude control and feedback on iOS Safari are unavailable through this implementation. The bench synthesiser needs no microphone or sample downloads.

## Mechanical timing

The sock knitter now produces one tick per working needle. On a full turn the sticky latch misses one of 48. A single-latch check has its own travel. The music box uses one angular model for its cylinder, its six comb contacts and its album pattern. The thread delays the third contact. The lingering rub affects rotation until the stop lever is set. Each pluck excites an individual steel resonator, with a second body sound only when the wooden case is in place.

## Test records

Run `node audio-offline.mjs` with a current Node version. The dry PCM fixture passed twenty differing fault and repair schedules. Five groups of thirty successive brush, cloth, fit, press and crank gestures had distinct adjacent waveforms. Overall peak was −10.9 dBFS before Web Audio processing. Half-speed needle travel increased the measured span by a factor of 2.06. The final fixture also counted 47 and 48 needle ticks, six plucks on each turn and the late third pin before clearing the obstruction. An interrupted press produced no result event. These are synthetic signal tests. They do not measure device latency, rendered mix levels, headphone comfort, speaker quality or vibration.

Serve the game over HTTP and open `audio.html` to render stereo and mono checks through the actual browser Web Audio graph. It reports peaks, event comparisons, residual signal, onset, simultaneous voices, and digital mute. This second fixture requires a web browser. Its results are separate from the Node checks.

## Animated workshop retest

The browser fixture checks two separate paths. A silent start leaves the audio graph uninitialised. Muting after the first stroke suppresses the next gesture. Restoring sound makes a later stroke audible in the rendered signal. In the previous build Chromium 141 rendered the full set with a maximum peak of −8.3 dBFS and a rapid drive peak of −9.2 dBFS. The five repeated-contact tests had onsets within 6.6 ms of their scheduled times. These are positions in the offline waveform. They exclude input and output device latency.

## Version 9 checks

For a browser signal check, run [audio.html?full](audio.html?full) on a secure site or localhost. It measures sound internally without playing to your speakers. It decodes both complete music files, renders their first five seconds through the master output, checks the 20 fault and repair pairs, the five 30-contact sequences, holds and mute, then tests all offered Listening choices. Allow the page to finish before changing tabs.

For repeated tests with Node, Playwright Chromium and a local copy on port 8080, run these commands in the project folder.

```sh
SCORE_URL=http://127.0.0.1:8080/ node score-test.cjs
LISTEN_URL=http://127.0.0.1:8080/ node listening-test.cjs
```

The first test uses the real-time audio context, normal-speed input and a temporary browser profile. It measures a full press with music, tests two simulated interruptions, and checks mute, saved zero volume and subsequent playback. The second uses stereo 44.1 kHz offline contexts and checks mono fold-down, isolation and distinctions between the 20 fault and restored runs. These measurements cannot establish the quality of a phone speaker or a headset.
