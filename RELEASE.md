# Still Works · Animated workshop

[Play](https://dennis-nmlee.github.io/still-works/) · [Per-machine checks](TESTS.md) · [Mechanism notebook](REFERENCES.md)

This release uses a ray-traced numbering stamp and nineteen interactive 3D assemblies. The case, moving parts and lighting stay together during play. Open the picture icon for the existing 240 photographic-style studies. Some details differ from the interactive models.

## Public deployment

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
node audio-offline.mjs
```

## Limits

These checks use desktop emulation and deterministic tests. There were no physical iPhone or Android runs, headphone or speaker listening panel, sustained device frame-rate measurements or human playtest timing. The stamp uses two camera angles and sampled positions. Later models are original visual approximations with procedurally lit surfaces. Ink, yarn, contact, spring and tool effects are simplified. There is no newly filmed live-action footage. The repairs remain shorter guided sequences. An initial visit needs connectivity. Offline replay covers resources the browser has cached and retained.
