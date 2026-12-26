# Bench sound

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
