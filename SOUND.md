# Bench sound

The mechanical sounds are original procedural synthesis in `audio.js`. The music box uses individual comb pitches selected for this game. No recordings from reference media were used.

## Optional music

OpenAI Sound generated two original instrumentals for Still Works. The Spare Key (`sunday.mp3`, 62 seconds) is the story waltz. On the Bench (`bench.mp3`, 132 seconds) is the quieter repair piece. Both are bundled for this game under the same distribution terms as its artwork. The music is off on a fresh save. Enabling it requests the tracks as they are needed from the same site. Playback requires a gesture and uses no external service.

`score.js` shares the Web Audio output, eases the music down to 19% of its current level during contact and brings it back after release. Listening mode, the music box and the last printing sequence leave space for the mechanism. The closing scene stays quiet. The score can return in the credits. Sound & comfort controls the music independently of contact and mechanism levels.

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
