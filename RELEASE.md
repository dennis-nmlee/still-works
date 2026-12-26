# Still Works · Animated workshop

## Back to tap & swipe · version 23

[Play v23](https://dennis-nmlee.github.io/still-works/?v=23) · [Handover](HANDOVER.md) · [Run the tests](README.md#edit-and-test)

Large buttons removed the question mark players had used to change modes. **Back to tap & swipe** now appears under the large repair controls and in **More options**. The speaker menu still offers both modes. For a fitting, choose a position to reveal the gesture area. The switch retains progress and takes effect after any assisted stroke already in motion. The listening bench keeps its playback controls.

- Chromium and WebKit at phone size switched during a press, recorded one impression and accepted the next manual stroke. Partial brushing survived both return paths. Replay left the campaign and album intact.
- The Chromium touch campaign covered 80 correct fits and 82 wrong ones, the interrupted pen stroke and the final swipe.
- Both sets of 11,214 layout checks passed, including left-handed play, 145% text and simulated screen insets. Chromium passed all 20 machines with alternate choices and recovery. Four restart cases passed. The offline upgrade retained 157 media files and the control preference survived reload.

## Start a new game · version 22

[Play v22](https://dennis-nmlee.github.io/still-works/?v=22) · [Handover](HANDOVER.md) · [Run the tests](README.md#edit-and-test)

**New game** appears between Credits and music on the title screen once play has started. At the workbench, open **More options → Start a new game**. The confirmation explains what will be erased. **Keep my settings** starts checked. Uncheck it to restore the default sound, display and control settings. **Erase and restart** returns to the opening choice. The numbering stamp is ready on either path.

- All eight restart cases passed across Chromium and WebKit with touch and desktop input. Tested partial and completed campaigns, both choices for settings, Cancel, Escape, a rapid double tap, a failed storage write and a second open tab. Checked the title and confirmation at seven viewport sizes in both engines with text at 145%.
- Story and repairs-only runs completed all 20 machines. The five-chapter story test covered 287 actions, both endings and all 20 pieces. Older saves resumed mid-repair and after completion.
- Chromium upgraded the v21 offline cache and restarted offline with all 157 media files retained. Both music tracks, mute, resume and assisted brushing passed. No audio or machine assets changed.

## Workshop navigation and gesture recovery · version 21

[Play v21](https://dennis-nmlee.github.io/still-works/?v=21) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=21) · [Handover](HANDOVER.md) · [Run the tests](README.md#edit-and-test)

The cover names the saved machine and puts the most recent play mode first. In manual mode, the main gesture stays in view. **More options → Do first** offers another order when available. The toolbar names its controls. **Views** and **Rotate** give a clear way back. The final paper sequence hides the parts tray and Undo. The album remains under **More options**. Only completed machines appear in **Replay or listen**.

The speaker menu puts music, gesture assistance and fault finding first. **Sound detail** and **Movement & display** expand separately. The comparison page opens on the current machine. In browsers that suppress the referring page, use the original tab to resume the workshop.

### Reproduced and repaired

- On all 20 jobs, skipping diagnosis, seating the part and re-enabling diagnosis could block the next step. A fitted part now keeps its comparison complete for that repair. Undo can reopen the comparison. Checked an older blocked save as well.
- A fast sweep could show completion and then fall back to 98.2%. The part now lands exactly at the accepted endpoint. Ten repeated fast sweeps passed. The timing test covers ten frame intervals and both intermediate reversals. An incomplete drag stays incomplete.
- Two quick probe taps could drop the first reading. The next test now waits for it. The parts tray describes the current control mode, marks rejected fits for retry and keeps personal choices up to the player.
- The small landscape toolbar could cut off Rotate. The updated spacing passed at 568 × 320. Portrait stamp margins now fade into the bench. The original artwork, models, recordings, gain settings and save format are unchanged.

### Automated checks

| Area | Result |
| --- | --- |
| Chromium desktop and emulated touch campaigns | Each completed 20 machines, 287 operations, 365 drags, 60 reloads and all three closing gestures. Each rejected 20 healthy parts, 40 wrong trials and 41 wrong fits. No reported layout, network or script errors. |
| Alternate and recovery paths in Chromium and WebKit | Each completed 19 alternate orders, 20 restored diagnosis paths, 40 assisted fits, 21 returns to a good test and 19 personal choices. The engine test covered 40 routes and 360 invalid requests. |
| Story and saved progress | Both opening routes, 5 chapters, all 20 rejoin points, both album placements, all 20 featured pieces, both endings, credits, older saves, replay and listening isolation passed. |
| Controls and references | 11,214 checks across 267 states, two text sizes and both hands. Camera return passed on desktop and touch. Each browser engine passed 240 reference views and exits, plus expanded settings at five sizes at 100% and 145% text. |
| Listening and sound | Each engine exercised 395 listening selections, 120 probe selections, 160 preview starts and 80 sound notes. Desktop and mobile Chromium audio renders each passed 395 combinations, 20 fault comparisons and both scores. Maximum observed peak was −1.5 dBFS, about 84% amplitude. No clipping detected. |
| Installation and recovery | v20 cache migration, all 157 offline media files, offline music, a second stamp after reload and three embedded layouts passed. The offline installer stays hidden when embedded. |

The campaigns use accelerated timing. Separate normal-speed tests checked first-tap music, interruptions, brushing, quiet holds, rapid reversals and assisted strokes. The reference sweep used a fresh page per machine after a single-tab stress run crashed under concurrent testing. These tests cover the defined branches and selected screen sizes. Very large text and short screens can require vertical scrolling. Mobile testing used emulated devices. Physical speakers and headphones were not evaluated.

## Opening music · version 20

[Play](https://dennis-nmlee.github.io/still-works/?v=20) · [Handover](HANDOVER.md) · [Audio checks](SOUND.md#v20-opening-music)

v19 stored music off at 55% even on an untouched title screen. A normal first tap then played no score. v20 starts the right music on either opening route. The title control also offers **Play music** before starting a repair. Once you turn music off, the setting persists.

- Chromium and WebKit desktop and emulated mobile played both tracks. On local mobile profiles the first signal arrived 0.51–1.47 seconds after a tap. Network and device speed affect this time. No physical iPhone test.
- Tested the former default, explicit off at 55%, mute, zero volume, cover artwork, interrupted playback, delayed downloads, automatic retry and recovery after persistent failure.
- Completed all 20 jobs through both story and repairs-only routes. The story test covered 287 operations. All 395 listening combinations passed on desktop and emulated mobile. The v19 offline upgrade, 157 cached media files, stamp playback, music ducking and three embedded layouts passed.
- Both tracks produced audio offline after reload. Eight full-score renders in Chromium and WebKit at 44.1 and 48 kHz with effects and room tone reached a maximum 4× peak of 86.38%. No samples exceeded 90% or clipped.

## Slower tools and layered contact · version 19

[Play](https://dennis-nmlee.github.io/still-works/?v=19) · [Listen](https://dennis-nmlee.github.io/still-works/listen.html?v=19) · [Sound measurements](SOUND.md#v19-tool-contact-and-peak-levels) · [Handover](HANDOVER.md)

The pad follows the thumb immediately. The tool takes time to bear down, move the part and lift away. The contact sound follows the tip and eases off at a halt. The bench uses the same timing for individual listening. No changes to saved progress, artwork, the 20 machines or music files.

### Timing against v18

| Normal movement | v18 | v19 |
| --- | --- | --- |
| Seat the stamp catch by hand | 0.93 s | 2.24 s |
| Seat the stamp catch with assistance | 1.59 s | 4.04 s |
| Engage the camera return with assistance | 2.38 s | 4.07 s |
| Lift the peeler pivot cap with assistance | 2.98 s | 4.38 s |
| Three cleaning passes by hand | 2.28 s | 3.60 s |
| Assisted cleaning | 7.44 s | 7.44 s |

Manual durations are minimums. In a matched Chromium swipe, the stamp catch moved for 0.95 s in v18 and 2.20 s in v19, with 43 and 114 progress updates respectively. The path still reached its endpoint in one swipe. On slower devices the animation can take longer to keep contacts visible. `tempo19-test.mjs` checks 20 brush or cloth actions, 53 other rigged operations, three stamp tools and 11 tools built into the models.

### Release checks

Accelerated campaign runs with mouse and emulated touch each finished 20/20 machines with the same results as v18. Each covered 287 steps, 365 drags, 60 cleaning passes, 41 wrong fits and 60 reloads. Both decoded 137 audio buffers with no failures. The desktop output peaked at -9.8 dBFS and touch at -9.48 dBFS. Neither run had a clip, page error, layout error or network failure.

- Chromium desktop and emulated phone each passed all 395 listening combinations. All 20 normal-speed touch routes played sound, including a complete stamp with a recoverable wrong fit. Both songs, interruptions, mute, regrips, assisted brushing and music ducking passed.
- All 40 fit and cleaning previews played and stopped cleanly on each mobile browser profile. Both browsers passed 44 checks of the stereo position against the projected tool contact. Fault and restored replays, half speed and interrupted audio resumed without altering campaign progress.
- Across Chromium and WebKit, 87 tool sequences on each of two audio paths passed 348 pauses, restarts and releases. No weak moving windows remained in 2,784 checks. All 287 action sounds worked with studio recordings, earlier recordings and simulated missing recordings.
- 16 full-score stress renders, 24 transient checks and 12 quiet-signal checks passed. No peaks above the 90% ceiling. Highest estimated game peak was 86.38%, including between samples. All 720 mechanical timing checks passed. No weak comparisons among 600 fault tests.
- Both renderers share the same tool geometry. The pose suite sampled 10,368 poses. The upgrade from an isolated v18 cache retained the save and current media. All 157 media files loaded offline. A fresh offline processor played the stamp recording.

## A larger workbench · version 18

[Play](https://dennis-nmlee.github.io/still-works/?v=18) · [Handover](HANDOVER.md) · [Precision stamp tools](stamp-precision.zip)

The workshop fills the browser window. Follow the hand inside the translucent dotted area. Small circles work anywhere inside it. After a press, the cue tells you when the spring is returning. Watch the fork support the stamp catch as the pick seats it, or the tweezers take hold of the camera linkage and release it. These phases follow one gesture. The machines, sound mix, story, repair sequence and save format are unchanged.

### Matched views against v17

First action of all 20 jobs in Chromium with the same viewports and the software renderer. The machine figures compare the mean number of visible machine pixels on jobs 2–20, excluding shadows. The pre-rendered stamp uses projected image height instead.

| Viewport | Thumb area | Visible machine area | Stamp height |
| --- | ---: | ---: | ---: |
| 390 × 844 | +56.9% | +14.9% | +4.7% |
| 844 × 390 | +52.9% | +40.3% | +11.3% |
| 320 × 568 | +38.5% | +29.0% | +4.8% |

At 49% travel in 72 matched 320 × 227 close-ups, the tools occupied 42.4% fewer pixels combined. Every tool covered less of the image. Eleven actions use a second tool and fifteen have moving jaws. The stamp separately has 128 new poses for brushing, seating, selection and setting.

### Checks before publication

- The desktop and emulated touch campaigns each completed 20 machines in 287 steps and 365 drags, with 60 cleaning passes and 60 reloads. Both matched the v17 results. Each rejected 206 stray swipes and eight reversed gestures and recovered from 40 wrong trials and 41 wrong fits. The campaign runs started before the last tablet, label and stamp edge refinements.
- Chromium and Playwright WebKit each passed 11,214 layout cases across 267 states with standard and enlarged text, both hands and simulated safe areas. WebKit also passed four off-centre turn and rejection tests using pointer drags. Another 3,249 checks covered 361 manual repair states at nine screen sizes. All eight hand cues animated. Fixed clipped diagnosis labels, misleading prompts during spring return and practice, and off-centre turns. The gesture tests include 12,996 paths and 216 new local circle, wrong direction and regrip cases.
- The software renderer and WebGL via SwiftShader drew all 72 real-time tool actions. Of 10,368 sampled poses, all 4,320 mid-stroke projections put a tool in view. The mechanical tests covered 7,140 movements and 152 camera returns. The browser tests checked both hands, interrupted writing, normal speed stamp pans and 157 offline media files.
- Campaign peaks were −8.78 dBFS on desktop and −9.38 dBFS on touch. Both profiles decoded all 137 sounds. The listening bench passed 395 combinations per profile with a peak of −1.5 dBFS and no detected clipping. All 720 timing cases passed. Both music tracks, interrupted playback, three rapid grips, the 7.44-second assisted setting, old saves, chapter access, endings, album and replay passed. No physical iPhone or headphone test was performed.

## Hands clear of the work · version 17

[Play](https://dennis-nmlee.github.io/still-works/?v=17) · [Handover](HANDOVER.md) · [Existing sound mix](SOUND.md#v16-dry-brushes-and-effects)

Use the shaded area beside or below the machine. A hand shows which way to move. A short slide lowers the stamp. Rub back and forth to brush its wheels. Circle the centre to turn a crank. The pass count changes at each reversal. Large buttons remain an option under Sound & comfort. Find **Finish the last three prints** under More options during manual printing.

The new tools appear during 54 actions across 20 machines. The stamp uses a setting stylus rendered in its original scene. The other 19 machines share moving 3D tools, including pliers, tweezers, a screwdriver, a suction lifter and probes. Handles and cranks still move directly. The audio, machine models, repair logic and save format are unchanged.

### Checks before publication

- Chromium desktop and emulated touch each completed 20 jobs, 287 steps, 365 drags, 60 cleaning passes and 60 reloads. Both matched v16 outcomes. Each rejected eight reversed gestures and 206 stray swipes and recovered from 40 incorrect trials and 41 wrong fits. Both runs preceded final tool and layout polish.
- 361 repair states across nine viewports from 320×568 to 1366×900, including 568×320, gave 3,249 layouts with the gesture area clear of the machine. All eight hand cues animated. The input suite covered 12,996 strokes, 1,176 arc cases and 160 turns. Both hands, pen pressure, regripping and saved handwriting passed.
- After polish, software and WebGL via SwiftShader rendered the 53 new real-time tool actions. `node tools17-test.mjs` sampled 72 tool actions including cleaning at 10,368 positions across both hands, three aspect ratios and two zooms. Every one of 4,320 mid-stroke projections put tool geometry in view. The stamp uses a separate [rendered sequence](stamp-setting.zip). Camera checks covered 152 returns.
- Campaign peaks were −9.65 dBFS on desktop and −8.61 on touch. Both profiles decoded 137 sounds and passed 395 listening combinations each with a highest peak of −1.5 dBFS and no detected clipping. All 720 timing checks passed. Assisted brushing retains its 7.44 second travel.
- Both scores, five chapters, two endings, earlier saves, replay, the album and local offline upgrade with 157 media files passed. Two Chromium runs crashed under concurrent load. Separate reruns of story and embedded layouts passed, with garbage collection between story jobs. Embedded sizes were 390×844, 844×390 and 960×600. Physical iPhone, Safari and human listening remain unverified.

## Dry brushes and easier gestures · version 16

[Play](https://dennis-nmlee.github.io/still-works/?v=16) · [Listen](https://dennis-nmlee.github.io/still-works/listen.html?v=16) · [Audio measurements](SOUND.md#v16-dry-brushes-and-effects) · [Handover](HANDOVER.md)

Start on the green ring and follow the dotted line. The ring follows your finger while the part moves through its contacts. Reverse when the arrow turns, or lift and regrip. Leaving inspection brings the machine back to its working view. After a repair, the next machine is the main action. Use More options (•••) to revisit a result, replay a job or listen.

- Desktop and emulated touch campaigns each completed 20 machines and 287 actions with 41 wrong fits, 60 probes, 20 solved trials and all 20 pieces. Separate pointer runs checked 365 drags, 206 stray swipes and 60 reloads per profile. Both completed without layout, page or network errors. Those runs spanned the audio calibration. See the final sound measurements above.
- The first stamp handle at 55% travel showed 55% on the next animation frame on desktop and emulated touch. The v15 marker was still at its starting point. This measures position in the browser, not touchscreen latency.
- Gesture tests passed 8,664 paths across all machines, fit choices, screen sizes and hands, including 3,552 overshoots. Camera checks covered 152 returns and both tilt stops. All 19 rotatable models returned to their original paths on desktop and touch in software rendering. WebGL spot checks covered machines 1, 2, 3 and 20. The stamp has a fixed view.
- The offline upgrade checked 157 files. Embedded play, progress, diagnosis, probe drag and undo passed at 390×844, 844×390 and 960×600. Both scores, both endings, legacy saves, replay and the optional album passed. These are Chromium tests.

Run `node gesture16-test.mjs` and `node camera-test.mjs`. With the game served locally, set CAMERA_URL, STORY_URL, SCORE_URL and OFFLINE_URL to the local base URL, then run `node orbit-test.cjs`, `node storycheck.cjs`, `node score-test.cjs` and `node offline-test.cjs`. Use `?qa=rapid&fresh` for an isolated campaign.

## Louder workshop · version 15

[Play](https://dennis-nmlee.github.io/still-works/?v=15) · [Listen](https://dennis-nmlee.github.io/still-works/listen.html?v=15) · [Measurements](SOUND.md#v15-master-level) · [Handover](HANDOVER.md)

The whole mix is 3.52 dB louder at normal levels. The full-volume story score has peak protection. The 20 repairs, source sounds, visuals and save format are unchanged. Open the new version online once to update an existing offline copy. Keep your site data.

## Brush, seat and release · version 14

[Play](https://dennis-nmlee.github.io/still-works/?v=14) · [Compare 20 machines](https://dennis-nmlee.github.io/still-works/listen.html?v=14) · [Sound tests](audio14-notes.md) · [New prompts](audio14-prompts.json)

Listen to the stamp catch, the rubber pen seal and the wire entering two guides. Each follows its own contact path. Music and room tone start off on a fresh save. Existing settings carry over. In **Sound & comfort**, switch off **ASMR detail** to compare with v13. Refresh your offline copy with **Save all 20 repairs offline**.

## Earlier release · version 13

[Play](https://dennis-nmlee.github.io/still-works/?v=13) · [Compare all 20 machines](https://dennis-nmlee.github.io/still-works/listen.html?v=13) · [Read the exact prompts](audio13-prompts.json)

Listen for the difference between the hairs curling over the edge of a numeral, the short stop as a catch seats and the light return of the digit wheels. Under **Sound & comfort**, turn **ASMR detail** off for the v12 material sounds. The comparison page uses each edition's game level and plays no music. It does not change your game.

[Measurements and limitations](audio13-notes.md)

Existing saves carry over. To refresh the offline copy, open the game online and use **Save all 20 repairs offline** again.

## Earlier release · version 12



[Play](https://dennis-nmlee.github.io/still-works/?v=12) · [Compare the sound](https://dennis-nmlee.github.io/still-works/listen.html?v=12) · [Audio checks](audio12-notes.md)

The default mix brings a sliding seal, turning guide or soft brush closer while leaving space for individual clicks. Every job now has three stereo cleaning passes, a separate handling texture and five soft seats. Use Sound & comfort to switch back to Classic. Repeating a cleaning action is also available with large controls. The grip now keeps its initial offset while you move a fitting.

Existing saves carry over. To update an offline copy, open the game online and save all 20 jobs again. The media list now contains 143 files.

## Earlier checks · version 11

Start on the ring. Follow the actual curve, press, turn or reversing stroke. Each machine asks for two observations, a diagnosis and a short experiment. Select a fit before guiding the part into place. A wrong trial explains the result. A poor fit stays visible until it is changed. Undo, regripping, the last successful test, the three hint levels and the optional large buttons are available.

[Hear each machine](https://dennis-nmlee.github.io/still-works/listen.html) · [Audio measurements](audio11-notes.md) · [20 outcomes](TESTS.md)

| Local check | Result |
| --- | --- |
| Chromium, separate story and direct runs | Both reached the end. Legacy saves, album, replay and listening passed. |
| Portrait touch campaign at 390 × 844 | 287 operations, 365 traced movements, 60 cleaning passes, 60 reloads, final 0020, all 20 album pieces and cabinet unlocks. The script reads the on-screen path and knows the solutions. It uses accelerated settling. |
| Inappropriate input | 287 corner taps and 206 identical horizontal swipes produced no advance. Twenty attempts to blame a healthy part, 40 incorrect trials and 41 wrong fits were rejected and corrected locally. |
| Normal speed | A sustained stamp cleaning took 7.75 seconds in one run, excluding two intentional pauses. Its surface sound fell silent at rest while the music continued. A full press, partial return and second push during the same contact now settle once. |
| Checks against the model | 287 premature finishes, 100 fault injections and 41 wrong settings checked. The trial suite tested 40 routes and 360 invalid requests. |
| View and input | 80 trial states at default and 145% text, 7,140 motion samples, 24,208 camera checks. On very small screens, large text can require vertical scrolling. |
| Audio | All 20 job packs, 395 cabinet mixes, 60 local comparisons and 30 repetitions each of five contact types. See the audio notes for test limits. |
| App delivery | Standalone offline cache of 123 media files. Embedded browser ZIP tested at 390 × 844, 844 × 390 and 960 × 600 in Chromium. |

These results come from automation, simulated input, rendered audio and screen captures. They do not establish unaided player comprehension, subjective ASMR quality, phone speaker response, physical-device haptics or a first-visit duration.

 
## Compare the parts · version 10

The tests below use the release candidate locally in Chromium and Node. They are automated. No one is represented as having tested a physical phone, headphones, tactile feedback or a historic specimen.

| Test | Observed result |
| --- | --- |
| Campaign | 20 functional repairs, 287 actions, 41 misfits, 60 part probes, 20 album pieces, replay and listening. |
| Motion and evidence | 7,140 motion samples and 24,208 camera checks. Joint geometry and timing checks cover the rotary shaver, coin clutch, flag release and governor reserve. |
| Sound | All 60 local probe pairs rendered differently. The largest difference between paired RMS levels was 2.7 dB. All 41 misfits produced a different sequence. See [sound tests](audio10-notes.md). |
| Music | Both scores reached the output. Mute, zero gain, re-opening and two simulated interruptions passed. The music fell to 19% of its starting level during a stamp press. |
| Browser package | Desktop 960 × 600, emulated touch 390 × 844 and 844 × 390. In a cross-site sandbox with folder requests blocked, the first two prints, reload after a wrong diagnosis, drag, source and undo passed. The package made no folder requests. |
| Standalone offline | 103 cached media files, reload and continuation after the first print passed. |
| Further verification | Human listening, first-time play duration, mobile hardware performance and any platform-specific storage restrictions need separate evaluation. |

[Observed outputs by job](TESTS.md) · [Historical sources 1–10](field-a.md) · [Historical sources 11–20](field-b.md)


[Play](https://dennis-nmlee.github.io/still-works/) · [Per-machine checks](TESTS.md) · [Mechanism notebook](REFERENCES.md)

This release uses a ray-traced numbering stamp and nineteen interactive 3D assemblies. The case, moving parts and lighting stay together during play. Open the picture icon for the existing 240 photographic-style studies. Some details differ from the interactive models.

## Audio and music · version 9

The music switch reflects zero volume and whether playback needs a tap. Backgrounding the app disconnects both current and fading music sources before suspension. The cabinet offers only the channels that make a sound for the selected action. Seven machines now have separate Run and Sample buttons.

| Check | Local Chromium result |
|---|---|
| Normal repair audio | All 287 operations, 41 extra incorrect fits and 12 alternate customisations produced stereo and mono signals at two simulated stroke lengths. No clipping across 680 rendered cases. |
| Listening bench | 395 offered combinations produced sound in both stereo and mono. The 80 cleaning, 120 fitting, 159 operating and 36 sample combinations all passed. All 20 pairs of original and restored machines produced distinct event sequences when run. |
| Music and controls | Both the 62-second story and 132-second bench tracks reached the master output. Verified master mute, unmute, zero volume, reload and one-tap restoration. |
| Simultaneous sound | During the first stamp at normal speed, music fell to 19% of its starting level. The meter detected music and effects together and observed recovery past 95% after release. |
| Interruptions | Two simulated page suspensions preserved position within 60 ms and resumed with one track. |
| Offline | Saved and reloaded all 103 media files. |

[Browser signal test](audio.html?full) · [Sound and test details](SOUND.md)

Tests used a desktop browser, including a 390 × 844 emulated touch viewport. They do not measure physical speaker volume, device latency, iOS audio session behaviour, headphone comfort or vibration.

## Light and motion · version 8

The stamp uses pre-rendered Blender frames. Jobs 2–20 combine detailed moving meshes with light traced through each assembly and shading calculated during play. The new fields add 3.52 MB across all nineteen jobs. The game loads only the current machine’s field during ordinary play. A full offline copy of the game is about 26.4 MB.

The standard close-up takes 2.26 seconds. Examples of assisted motions include a 2.98 second lift, a 5.16 second buttonhole and a 6.3 second apple peel. Times stretch when rendering falls behind. The player can still move a part by hand. A new camera move begins from the last displayed position. Direct inspection, opening a cover and withdrawing a tool all stay in the same scene. Reference photographs and story pages slide separately. Reduced motion deliberately skips pans.

| Check | Local result |
|---|---|
| Appearance | Rendered the 19 first views in WebGL 2 with Chromium’s SwiftShader and 57 additional views with the CPU renderer. Reviewed close-ups, half-open assemblies and repaired machines. |
| Light | Decoded all 19 maps and sampled 145,920 locations across the closed and open states. Midpoint interpolation, contrast and ground shadows passed. |
| Camera | 24,208 samples across 253 pans. Verified continuity when a new control row changes the height, during mid-pan reversal and while orbiting. Also checked the stamp across 406 frames. |
| Browser motion | In Chromium at 390 × 844, four interrupted slide tests stayed within 0.001 CSS pixels at the handoff. The camera loaded its light map, reversed a close-up and completed its first action at normal speed. |
| Mechanisms | 7,140 motion samples. All 287 actions showed a change. No early finish in 287 attempts. Rejected 100 broken outputs and 41 wrong fits. |
| Controls | Emulated touch across all 20 jobs. Tested 80 correct and 82 incorrect placements across left and right hand settings. Checked the pen line, final swipe and save isolation. |
| Progress | Completed all 20 jobs in both story and direct modes. Checked chapter resumption, album, cabinet, replay, listening, ending, credits and previous saves. The campaign tests accelerate travel. |
| Offline and sound | Cached and fetched all 103 media files offline. Rechecked sound generation for all jobs including 30 contacts per common tool family. |

These are browser and model tests. Frame counts in the camera test measure the path mathematically. Actual frame delivery varies by device. CPU shading simplifies fine markings and reflections. Some changes such as selecting a colour or a coin entering its chute are discrete. There was no physical phone or human playtest in this revision.

## Working by hand · version 7

| Check | Result in local Chromium or Node |
|---|---|
| Touch gestures on a 390 × 844 phone viewport | All jobs completed. 80 correct and 82 wrong placements tested across the two hand settings, including both middle selections. Each partial withdrawal left the mechanism unchanged. |
| Grip and interruption | A held assisted stamp resumed with one impression. A partly drawn line survived a reload. The 138-movement pen test retained the last bend and the ending swipe opened Sunday without a stray result dialog. |
| Completed work | A replay’s Result opens that trial. Original album entries stay in place. The flip clock shows the tested time sequence and the pen uses the path saved at the bench. |
| Mechanical proof | 287 early states, 100 damaged or missing outputs, 41 wrong choices, a spent coin and an out-of-order chamber all blocked. The stapler now requires the final join check, the calculator requires the actual sum, and the pigeon clock requires two matched times. 328 prior-release interruptions and mistakes recovered. |
| Stamp camera | 406 frames covering late plate decoding, holding, reversing, undo and listening passed. Normal-speed Chromium at 390 × 844 and 2× pixel density completed all 15 operations. In the last run the mean per operation was 39–60 animation frame callbacks per second, including 46 during inspection. These counts include repeated images. |
| 3D CPU renderer | In one paired 390 × 432 offscreen run, median orbit draw time fell from 17.48 to 8.55 ms, movement from 20.88 to 10.97 ms and zoom from 17.62 to 10.94 ms. Each mode used 90 samples across the pen, knitter, calculator, music box, gumball machine and clock. This excludes browser presentation. A separate final run under load returned 12.91, 16.48 and 12.25 ms respectively. |
| Offline | A fresh secure local browser cached all 84 media files. With networking turned off, it reloaded the last stamp state, opened a reference photograph, made the next impression and fetched every cached asset. The complete playable file set is about 22.9 MB. |

Run these browser checks with Playwright and its Chromium installed. Use a new local server for each default port, or set the indicated environment variable to a different localhost address. The tests use isolated browser contexts.

| Script | Server |
|---|---|
| `node hand-test.cjs` | `HAND_URL` or localhost port 8898 |
| `node offline-test.cjs` | `OFFLINE_URL` or localhost port 8137 |
| `node profile-stamp.cjs` | localhost port 8813 |
| `node storycheck.cjs` | `STORY_URL` or localhost port 8124 |
| `node profile-3d.mjs` | No server. Requires @napi-rs/canvas. |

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
node proof-test.mjs
node stamp-pan-test.mjs
node motion-test.mjs
node camera-test.mjs
node audio-offline.mjs
```

## Limits

These checks use desktop emulation and deterministic tests. There were no physical iPhone or Android runs, headphone or speaker listening panel, sustained device frame-rate measurements or human playtest timing. The stamp uses a sampled path between wide and inspection views. Later models use traced lighting fields and real-time shading on original 3D geometry. Ink, yarn, contact, spring and tool effects are simplified. There is no newly filmed live-action footage. The repairs remain shorter guided sequences. An initial visit needs connectivity. Offline replay covers resources the browser has cached and retained.
