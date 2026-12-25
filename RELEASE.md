# Still Works · Animated workshop

[Play](https://dennis-nmlee.github.io/still-works/) · [Per-machine checks](TESTS.md) · [Mechanism notebook](REFERENCES.md)

This release uses a ray-traced numbering stamp and nineteen interactive 3D assemblies. The case, moving parts and lighting stay together during play. Open the picture icon for the existing 240 photographic-style studies. Some details differ from the interactive models.

## The spare key

The [story fixture](story-test.html) runs in an isolated save. It covers five chapters, both Sunday scenes, 287 operations, the final stamp, 20 album entries, cabinet and credits. The [local Playwright test](storycheck.cjs) also exercises repairs without the story.

| Emulated check | Result |
|---|---|
| 390 × 844 story and 375 × 667 direct route | Both reached the album. The label, print times, selected first page and 0020 mark survived. Four chapter interruptions recovered. Earlier saves reopened. |
| 320 × 568 | Placement choice, chapter access, story switch, alternate ending and credits worked. |
| Motion | 24,208 sampled checks across 253 pans in the shared camera controller. The stamp uses a separate rendered camera track. |
| Music | Both tracks decoded in Chromium. Measured gain fell from 0.286 to 0.054 on partial contact and recovered above 0.21. Music off produced zero output with the bench stationary. |
| Browser checks | Story, accelerated campaign, sound and 60 reopen checks passed locally in Chromium. |

The scripted campaigns accelerate gestures. They measure state and controls. Emulated video can repeat frames. Phone speed, speaker quality and play time need real devices and players.

## Earlier public deployment

GitHub Pages served the animated build from commit [c0e01a2](https://github.com/dennis-nmlee/still-works/commit/c0e01a220deac6aaf4352876f024331cd4872db4). The live accelerated campaign reached the full album, including both times and the 0020 stamp. The live reopen check passed all 60 cases. A separate browser check operated the stamp and turned and tilted the sock knitter. This cloud browser used the CPU fallback for 3D. The original sound test expected the muted game to initialise audio. The revised test checks the silent start and subsequent mute and unmute operations separately.

## Repeatable checks

| Check | Result |
|---|---|
| Campaign through the controls in Chromium, accelerated with the CPU renderer | 20 jobs, 287 operations, 41 recoverable wrong choices, 20 album pieces and the 0020 ending. Sound and haptics disabled. Includes hints, inspection, undo, the tray, cabinet, replay and listening isolation. |
| Save restoration in Chromium | 60 new 390 × 780 documents checked. Each job reopened with the mechanism accessible, after a wrong choice and after completion. |
| Mechanical model | Early completion rejected. Removing either the primary connection or calibration failed each functional proof. Parallel operations tested in reverse where available. |
| Animated geometry | 7,140 samples across operations and choices checked by motion-test.mjs. Finite transforms and valid stamp sprite references. Each successful operation changed a pose. Repeated return coordinates emitted a single click per advancing wheel. |
| Phone-size visual checks | Chromium 141 at 390 × 844 CSS pixels. Stamp at rest, partly depressed, brush, carry, selector and strip. Checked the opening GPU-rendered view of every later machine with a software WebGL implementation. All 19 also exercised in the dedicated CPU fallback. |
| Sound and recording | An actual stamp repair was recorded from the game canvas and its own audio bus. The offline synthesis check exercised 30 contacts per prominent family. |

Run the [accelerated campaign](./?qa=rapid&fresh), [reopen checks](./resume.html), [sound fixture](./audio.html) and [diagram checks](./mech.html). The automated campaign skips intermediate frames and uses an isolated local save. The [animated campaign](./?qa=run&fresh) uses shorter gestures for automation.

The model tests run with Node 24 using these commands.

```sh
node test.mjs
node motion-test.mjs
node camera-test.mjs
node audio-offline.mjs
```

## Limits

These checks use desktop emulation and deterministic tests. There were no physical iPhone or Android runs, headphone or speaker listening panel, sustained device frame-rate measurements or human playtest timing. The stamp uses a sampled path between wide and inspection views. Later models are original visual approximations with procedurally lit surfaces. Ink, yarn, contact, spring and tool effects are simplified. There is no newly filmed live-action footage. The repairs remain shorter guided sequences. An initial visit needs connectivity. Offline replay covers resources the browser has cached and retained.
