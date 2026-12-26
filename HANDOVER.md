# Still Works · v21 handover

[Play](https://dennis-nmlee.github.io/still-works/?v=21) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=21) · [Release checks](RELEASE.md) · [History](https://github.com/dennis-nmlee/still-works/commits/main/)

## Resume here

Verify the current head of dennis-nmlee/still-works on main. v21 follows [v20 at dbbc294](https://github.com/dennis-nmlee/still-works/commit/dbbc2943a8ab39e74111c9ee73e8099f89ad86fb). Pages query strings refresh the current build. Git holds previous versions. Keep this file current after each substantial release. Scope is this repository and its existing Pages site.

## Design requirements

Preserve all 20 machines, artwork, local saves, story, physical travel, trials and recoverable mistakes. Keep the workshop calm and photorealistic. Show one main action, the machine and a large, unobstructed gesture area. A short correct motion should suffice. Reject wrong gestures. Keep left-handed and large-button controls, hints, Undo and camera return. Keep album and replay in More options.

Match the closeness of brushing and mechanical sounds. Keep pauses quiet, faults distinct and the final stereo output under 90% amplitude. Music and room tone remain optional. Original or licensed assets only. No unapproved spending. New foley prompts specify close condenser perspective, ultra-crisp detail, low recording gain, materials, shape, dimensions, brush and mechanism in motion.

## Implementation · 26 December 2026

- game.js, inspect.js and guide.js handle repair options, comparisons, retry feedback and exact gesture completion. After skipping diagnosis and seating a part, keep that comparison bypassed. Undo before fitting can reopen it. A fast second probe waits for the first reading.
- story.js remembers the active route and returns from credits, ending and chapter review. listen.js opens the current machine from Sound detail. Keep testing saves separate from still.workshop.4.
- Preserve v20 first-tap music at 55%, explicit opt-out and the musicChosen migration. The unmarked v19 off setting at 55% was ambiguous. See [sound notes](SOUND.md). Keep the 87 tool sequences, 7.44-second default assisted brushing and linked peak protection. Keep versioned imports, sw.js, offline.js and the offline test in sync.

## Verification and follow-up

Both manual profiles completed 20 repairs, 287 operations and 365 drags each. Chromium and WebKit passed alternate paths, 240 reference views and 395 listening selections each. Both Chromium audio runs peaked at −1.5 dBFS. All 11,214 layout checks and 157 offline media checks passed.

Repeat the [test commands](README.md#edit-and-test) after changes. Check the latest Pages deployment and refresh downloaded content. Short screens with large text need vertical scrolling. Slow rendering can stretch tool motion. Physical iPhone and headphone checks remain optional and unverified.
