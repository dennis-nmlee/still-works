# Still Works · v20 handover

[Play](https://dennis-nmlee.github.io/still-works/?v=20) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=20) · [History](https://github.com/dennis-nmlee/still-works/commits/main/) · [Audio checks](https://dennis-nmlee.github.io/still-works/audio.html?full)

## Resume here

Check the head of dennis-nmlee/still-works on main. This release follows [v19 at e21e3a6](https://github.com/dennis-nmlee/still-works/commit/e21e3a68cee95a1f87c002d3fe71f1782d2beeac). A Pages query string refreshes the current build. Use Git for older versions. Keep this file current after each release. Scope is this repository and its existing Pages deployment.

Preserve all 20 machines, original artwork, local saves, story, trials, recoverable wrong fits and realistic travel. Aim for a calm photorealistic workshop for adults. Keep the next repair obvious. Match the closeness of surface contact and mechanism sound. Keep pauses quiet, faults distinct, assisted cleaning at 7.44 seconds at normal pace, music and room tone optional. Use only original or licensed assets. No unapproved spending. New foley prompts need a close condenser perspective, ultra-crisp detail, low recording gain, exact materials, geometry, dimensions, brush type and mechanism in motion.

## Version 20 · 26 December 2026

Music defaults to 55% on first interaction. Begin story starts sunday.mp3. Just the repairs starts bench.mp3 at 30.65 s, before a clear phrase. The complete file loops. The title artwork and Play music also start the score. Keep the existing quiet exceptions for focused listening, music box and final gestures. score.js requests compressed files on the cover, decodes the selected track after interaction, retries one failure and tracks playback state. game.js, story.js and the v20 worker share the change.

v19 saved music off at 55% without recording intent. Treat that one unmarked, unmuted combination as the former default. It can include someone who turned music off manually at exactly 55%. The musicChosen flag distinguishes subsequent saves. Preserve mute, zero volume and other saved levels. Run score-test.cjs and storycheck.cjs on loopback. Verify a fresh first tap, both routes, saved preferences and resume. See [v20 results](RELEASE.md).

## Inherited workshop and audio

- Preserve the full-screen bench, clear thumb area, guided direction, left-handed mode, camera return and large-button alternative. Album and replay stay under More options. A quick correct swipe should still finish in one go. Tools do the slower work after the pad responds.
- tool-motion.js defines 87 visible operations for game.js, listen.js and audio.js. Manual fitting takes at least 1.85–2.24 s at normal pace. Three manual cleaning passes take at least 3.60 s. Preserve stamp.js plates and the shared WebGL/software tool positions. Fitting replays now select the corresponding physical seat.
- The original recordings, songs, artwork, models, save format and rules remain intact. Tool contact now layers pressure, tip friction, grip and a material response. Holds fade to quiet. The final paper tuck has a contact sound. Late or missing recordings can use the local simulation. Audio can resume after an interruption.
- Keep the final stereo output below 90% amplitude. ceiling.js uses linked lookahead with margin for inter-sample peaks. Native protection covers startup and unsupported browsers. Keep sw.js, offline.js, versioned imports and offline-test.cjs in sync. The v19 worker migrates v18 media.

## v19 baseline and follow-up

See [test results](RELEASE.md) and [audio checks](SOUND.md#v19-tool-contact-and-peak-levels). Desktop and touch matched the 20 v18 results with 287 steps, 365 drags and 137 successful audio decodes per run. Both passed 395 listening combinations. All 348 tool renders passed in Chromium and WebKit. Maximum 4× game stress peak was 86.38%, abrupt synthetic peaks reached 86.85%. There were no clips. Both scores, all 157 offline media files and offline audio passed. No weak fault comparisons in 600 checks.

Run `node tempo19-test.mjs`, `node tool-audio19-test.cjs`, `node peak19-test.cjs` and both `journey11.cjs` profiles per README. Preserve isolated test saves. Refresh the offline download after updating. Heavy software rendering can stretch a movement. Native fallback attenuates strong peaks more. Physical iPhone speaker and headphone listening remain optional and unverified. Try the stamp fork, camera tweezers and spiral driver on hardware when available.
