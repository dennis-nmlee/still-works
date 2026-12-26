# Still Works · v15 handover

[Play](https://dennis-nmlee.github.io/still-works/?v=15) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=15) · [Full audio checks](https://dennis-nmlee.github.io/still-works/audio.html?full)

## Resume here

Use the history of [dennis-nmlee/still-works on main](https://github.com/dennis-nmlee/still-works/commits/main/) as the source of truth. Check the actual head and changes since this file before editing. The v15 release follows [v14 at 0d9c425](https://github.com/dennis-nmlee/still-works/commit/0d9c4253fca7ac36b568fc7b41895189c38ada88). A Pages query string refreshes the current deployment. Use Git for historical builds.

Keep all 20 models, artwork, saves, story and restoration steps. Aim for a calm photorealistic workshop for adults. Maintain realistic travel and fits, local recovery after mistakes, clear fault cues, 7.44 seconds for three assisted passes and near silence at rest. Keep surface and mechanism sounds equally close. Music and room tone start off. New original or licensed sounds should match the descriptions in [v13](audio13-prompts.json) and [v14](audio14-prompts.json). Specify close condenser perspective, ultra-crisp detail, low recording gain, materials, dimensions, shape, brush type and actual moving contact. No unapproved paid services.

## What shipped on 26 December 2026

- The shared master in `audio.js` goes from 1.36 to 2.04 after the v14 mix. The mute envelope, recording tap and bench fader remain downstream. A stereo peak guard catches the loudest moments, mainly in the story music at high settings. All 42 MP3s, visual assets, game logic and save keys are unchanged.
- The ASMR v14 and Close v13 buttons still select their respective material packs. Both now play at the v15 level. The v15 worker retains all v14 media, including ten photo sheets that an older upgrade rule discarded.
- For future shell changes update the relevant import query strings, `sw.js`, `offline.js` and the migration fixture together. Use separate test saves. Never clear a player's storage to resolve a cache issue.

## Verification and remaining work

Chromium desktop and emulated touch passed 20 jobs, 287 actions, 41 wrong fits, 60 probes, 20 trials, album and replay checks. Separate unmuted journeys recorded sound on all 20 machines with 365 drags and 60 reloads per profile. Story and direct routes, legacy saves, offline continuation and all 143 media passed. The audio suite passed 395 combinations on each profile, 720 motion checks and 0 flagged comparisons out of 600. Matched runs gained 3.52 dB. The full-volume story score gained 3.18 dB RMS. Worst measured overlap was −1.3 dBTP. [Measurements and reproduction](SOUND.md#v15-master-level).

Listen on physical iPhone speakers and headphones. Check quiet brush reversals, the stamp carry, the pen seal and the story score around 6 seconds. Software measurements cannot establish listening comfort or hardware output. Chromium added about 6 ms of lookahead. Check other engines and devices before claiming equivalent timing. For each release verify the deployed game, bench and versioned audio module against main and update this file. This release covers this repository and its Pages site only.
