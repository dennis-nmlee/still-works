# Still Works · v22 handover

[Play](https://dennis-nmlee.github.io/still-works/?v=22) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=22) · [Release checks](RELEASE.md) · [History](https://github.com/dennis-nmlee/still-works/commits/main/)

## Resume here

Verify the current head of dennis-nmlee/still-works on main. v22 follows [v21 at 431e711](https://github.com/dennis-nmlee/still-works/commit/431e711b2d16747c12d325b2fbd98edd6fac815d). Pages query strings refresh the current build. Git holds previous versions. Keep this file current after each substantial release. Scope is this repository and its existing Pages site.

## Design requirements

Preserve all 20 machines, artwork, local saves, story, physical travel, trials and recoverable mistakes. Keep the workshop calm and photorealistic. Show one main action, the machine and a large, unobstructed gesture area. A short correct motion should suffice. Reject wrong gestures. Keep left-handed and large-button controls, hints, Undo and camera return. Keep album and replay in More options.

Match the closeness of brushing and mechanical sounds. Keep pauses quiet, faults distinct and the final stereo output under 90% amplitude. Music and room tone remain optional. Original or licensed assets only. No unapproved spending. New foley prompts specify close condenser perspective, ultra-crisp detail, low recording gain, materials, shape, dimensions, brush and mechanism in motion.

## Implementation · 26 December 2026

- Use **New game** on the returning title screen or **More options → Start a new game** at the bench. Both open the same confirmation. Settings are retained by default. **Erase and restart** becomes available after half a second to prevent an accidental double tap.
- game.js replaces only `still.workshop.4` after confirmation and a successful write. story.js rebinds the fresh campaign and returns to the title. Both paths start at the numbering stamp. v22 tabs check `restartId` to avoid writing stale progress. Close tabs running older builds before restarting. The `fresh` query applies only to isolated test saves. Keep the `still-works-22` cache separate from progress.
- game.js, inspect.js and guide.js handle repair options, comparisons, retry feedback and exact gesture completion. After skipping diagnosis and seating a part, keep that comparison bypassed. Undo before fitting can reopen it. A fast second probe waits for the first reading.
- story.js remembers the active route and returns from credits, ending and chapter review. listen.js opens the current machine from Sound detail. Keep testing saves separate from still.workshop.4.
- Preserve v20 first-tap music at 55%, explicit opt-out and the musicChosen migration. The unmarked v19 off setting at 55% was ambiguous. See [sound notes](SOUND.md). Keep the 87 tool sequences, 7.44-second default assisted brushing and linked peak protection. Keep versioned imports, sw.js, offline.js and the offline test in sync.

## Verification and follow-up

All eight Chromium and WebKit restart cases passed. Covered both entry points, double taps, cancellation, retained settings and defaults, a full album, older tabs, failed storage writes and reloading. Verified seven screen sizes with enlarged text in each engine. Offline restart retained all 157 media files. Both music tracks passed the Chromium output checks. See [release notes](RELEASE.md) for campaign results and earlier audio measurements.

Repeat the [test commands](README.md#edit-and-test) after changes. Verify the latest Pages deployment and offline files. Short screens with large text need vertical scrolling. Slow rendering can stretch tool motion. Physical iPhone and headphone checks remain optional and unverified.
