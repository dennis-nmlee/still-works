# Still Works

## 20 Machines to Mend · version 23

[Play in a browser](https://dennis-nmlee.github.io/still-works/?v=23) · [Research 01–10](field-a.md) · [Research 11–20](field-b.md) · [Listen to 20 mechanisms](https://dennis-nmlee.github.io/still-works/listen.html?v=23) · [Sound measurements](SOUND.md#v19-tool-contact-and-peak-levels) · [Handover](HANDOVER.md) · [Credits](CREDITS.txt)

**Music starts with your first tap.** Choose **Begin story** for *The Spare Key* or **Just the repairs** for *On the Bench*. To listen on the title screen, tap **Play music** or the cover illustration. The music control shows when playback begins. Tap **Music on** to turn it off.

**Follow the hand in the dotted area.** Slide, rub or turn with your thumb while you watch the tool work on the machine. With a mouse, click and drag in the same area. After a repair, **Next repair** names the next machine. For a different order, open **More options (•••) → Do first** when two tasks are available. **Paper album** lives in the same menu. **Replay or listen** appears there after your first completed repair.

**Back to tap & swipe.** Tap the link below the large repair button, or choose **More options (•••) → Back to tap & swipe**. If a tool is moving, it finishes the current stroke. The dotted area returns for the next gesture. For a fitting, select a position first. To use large buttons again, tap **? → Use large buttons**.

**Picking up where you left off.** The cover names the saved machine. **Continue repairs** resumes without story scenes. **Continue with story** opens the current chapter. Use **More options → Chapters & title page** to review earlier chapters or change modes. From a reference view, tap the picture or **Back** to return. Press Escape on a keyboard.

**Starting over.** Tap **New game** at the top of the title screen when you have progress, or **More options (•••) → Start a new game** at the workbench. **Keep my settings** is checked by default. Choose **Cancel** to keep playing. **Erase and restart** permanently clears repairs, story choices, Undo history and the paper album in this browser. Your offline files stay available. Choose **Begin story** or **Just the repairs** to return to the numbering stamp.

**Tool movement.** Try seating the catch on the numbering stamp. Listen for the fork touching down, the pick moving across steel and the catch settling. The guide follows your finger immediately. Even a quick swipe gives the tool time to do the work. Once it comes to rest, the rubbing fades. The full mix has a 90% peak ceiling.

**At the workbench.** The machine fills the space above or beside a translucent thumb area. A fine fork braces the stamp pivot while the pick seats the catch. Pliers close around a part before lifting it, and brushes flex as you change direction. One gesture still performs the whole movement. [Release checks](RELEASE.md).

**Recordings.** Effects retain 15% more amplitude than v15 (+1.21 dB). Room tone is optional. Fourteen tools use [dry bristle sounds](audio16-prompts.json). The six cloth tools keep their original textures. Compare the stamp’s four grooves with the camera pivot. [Listening references](BRUSH-REFERENCES.md).

**ASMR detail.** Each machine has its own stereo effects. Try the 6 mm sable brush on the numbering stamp. Then compare it with the folded batiste on the pen seal. Switch off **ASMR detail** under **Sound detail** in the speaker menu to hear the earlier v13 recordings. The condenser microphone perspective is simulated. [Read the original 44 prompts](audio14-prompts.json).

[Listen without starting a repair](https://dennis-nmlee.github.io/still-works/listen.html?v=23). Choose a sound and switch between **ASMR detail** and **Classic**. Listen for the gap in the faulty stamp, the rush of air around a loose pen seal and the catch in the shaver. The comparison runs separately from the campaign.

Slide down in the dotted area to press the wooden handle. Listen to the two wheels and look for the missing carry. On opening the machine, test at least two parts. Compare their motion, sound and traces. Choose where to work, test an idea, then fit the part. Each machine has its own experiment. A poor fit stays visible until you change it.

The speaker menu also has **Repair controls → Use large buttons instead of tap & swipe**. You still make the decisions. **Skip fault finding** under Sound & comfort is separate. You can turn fault finding back on after seating a part. The next repair will include the comparison.

Open **Views** for a historical reference and an explanation of what changed for play. **How it works** opens that information during an inspection. Every machine has three local probes. **Replay or listen** lets you compare an individual sound with the original fault under **Listening bench → Mix**.

The source notes distinguish documented behaviour from the fictional faults. The workshop uses an unbranded model of each device. Travel, sound, finishes, elapsed time and reach into sealed mechanisms are interpretations. The bench stands and cutaways provide safe access in the game.

### Build the browser ZIP

From the game folder run `python3 package-itch.py`. The ZIP contains index.html at the root. In embedded mode the standalone offline installer is hidden. Progress uses local storage and stays within that browser and host. A new origin starts a separate save. For an isolated test extract the ZIP to a new folder and run `node embedded-test.cjs /path/to/extracted-build` with Playwright and Chromium available.

The [photographic studies](studio.cjs) for jobs 2, 5, 6, 7, 8, 9, 11, 12, 18 and 19 are rendered from the workshop geometry. To reproduce these sheets run a server on port 8832, then run `node studio.cjs 2 5 6 7 8 9 11 12 18 19`. This writes the corresponding media files.

[Play on GitHub Pages](https://dennis-nmlee.github.io/still-works/)

## Listening at the bench

The speaker menu controls background music and its volume. The game remembers your choice. Music needs a tap after opening or reloading the game. If the soundtrack cannot load, tap **Retry music** once the connection returns. The music softens when you touch a machine. During the music box, the last printing sequence, the ending and Listening mode, the score makes way for the mechanism.

Choose **More options → Replay or listen**, select a finished repair and choose **Listening bench**. **Run** operates the machine. **Sample** is available when the last action uses the result separately, such as shading with a sharpened pencil. Use **Mix** for individual sounds. The choices match the movement. A cloth has only its touch sound. **Compare** switches between the fault and the repair. Your original work stays in the album.

[Run the audio checks](https://dennis-nmlee.github.io/still-works/audio.html?full) to render both scores at maximum volume and test all 395 Listening combinations in the browser. Keep this tab in front while it runs. It measures digital audio with the speakers silent.

## Workshop light · version 8

All nineteen machines after the stamp now share the light and materials of the workshop. Turn the [twin-lens camera](https://dennis-nmlee.github.io/still-works/?job=3&fresh) to catch the window in the finder, wind the [music box](https://dennis-nmlee.github.io/still-works/?job=13&fresh) or follow a ribbon of peel around the [apple](https://dennis-nmlee.github.io/still-works/?job=6&fresh). These links start separate practice sessions. Your campaign stays where you left it.

Tap **Zoom** to ease into a detail. Tap again during the move to return from that point. Stop moving your finger to let the part catch up and study the fit. The camera stays on the assembly as its cover opens. **Extra slow** gives more time to watch the parts move. With **Reduced motion**, camera travel is disabled.

## The spare key

Nell needs someone to mind the workshop while she organises Sunday’s raffle. Choose the story on the cover to take the key. Five short chapters follow twenty repairs. Decide where visitors will see the album and choose a favourite sample with **Put on the first page**. Sunday’s visitors respond to your choices. You can see the other ending from the epilogue.

Choose **Just the repairs** to go straight to the first job. Both routes share one local save and support earlier saves. Tap **Repairs only** during a chapter to skip story scenes. The workshop emblem opens Chapters, where you can turn the story back on. Open the speaker menu for volume and **Movement & display** for tool speed. **Slow** is the default. **Extra slow** and **Moderate** change assisted strokes. The tool follows the part through each contact. Reduced motion disables camera travel.

## At the bench

Slide down to press the wooden handle. Watch the two nines roll over and listen for the missing third click. **Zoom** moves in close. On jobs 2–20 tap **Rotate** and drag to turn or tilt the machine, then return to work. The camera glides back to the working angle before the dotted area reappears. **Views** opens twelve reference illustrations per machine.

## Working by hand

- Start in the dotted area and move in the direction shown. For turns, draw a small circle anywhere inside it in the direction shown. A short press returns without printing. Lifting mid-turn keeps your position.
- Choose a fitting, then guide it into its seat. Pick another position to change your mind. Release an incomplete fit to withdraw it.
- Rub across the dotted area, back and across again. The spiral driver follows its shaft vertically. Reverse when the instruction changes, or lift and regrip between strokes. Three passes with **Use large buttons** take 7.44 seconds. **More options → Practise without advancing** lets you try the movement again.
- Hold the machine during an assisted stroke to pause. Lift to resume. A crank, cleaning stroke or pen line can be picked up again after lifting your finger.
- On the pen’s final sheet, move up and down as you draw across the dotted area. The nib and album use the same path. Use **More options → View this result** after a replay to see that trial. The first sample stays in your book.
- To keep the game offline, use the speaker button and **Save all 20 repairs offline**. It requests about 49 MB of game content from this site and checks all 157 media files. Keep the tab open until it confirms completion. Then reopen the same game address in the same browser. Local progress stays in this browser profile. Clearing site data removes the save and the offline files.

## Play and sound

- Slide down in the dotted area. A partial stroke returns without printing. Guide the handle up slowly to separate the wheel clicks. Turn off the close-up on return in Sound & comfort if you prefer the wide view.
- Each machine has two fit decisions. Try a position and inspect the result. You can choose another on the spot. Undo and the last successful test are local to the repair.
- The speaker opens volume, impact profile, captions, haptics, reduced motion, handedness and text options. Sound begins on interaction. Vibration depends on browser support. The web version has no native iPhone haptics.
- Once a repair is complete, **More options → Replay or listen** lets you listen to the machine, compare its fault, revisit cleaning or replay the repair without losing your original piece. A local browser save holds the campaign. Clearing site data removes it. Private browsing can discard it.
- The final strip goes into the album after the second simulated arrival and a last visit to the first stamp.

## Run from source

Use a current browser. From the directory containing index.html run `python3 -m http.server 8080` and open [localhost](http://localhost:8080/). There is no build step, remote library, account, key, advertising, analytics or paid dependency. HTTPS Pages installs a service worker for the game shell and keeps visited image sheets and requested music when storage permits. Without the optional download, allow an online visit for unvisited jobs. Browser eviction, disabled storage and private mode limit offline use.

## Edit and test

Run `node controls23-test.cjs` against the server on port 8080 to check both return paths, mid-stroke changes, partial cleaning and replay in Chromium and WebKit. Use `HAND_URL=http://127.0.0.1:8080/ node hand-test.cjs` for the touch campaign. Run `LARGE_BUTTONS=1 node layout18-test.cjs` for the large-button layouts.

To test starting over, run `ROUTE_URL=http://127.0.0.1:8080/ node reset22-test.cjs` and repeat with `ENGINE=webkit` before the command. The tests create disposable browser profiles. Run `OFFLINE_URL=http://127.0.0.1:8080/ node offline-test.cjs` to check the cache upgrade and an offline restart.

Use Playwright on a loopback server for the two v21 suites. With the server above running, run `ROUTE_URL=http://127.0.0.1:8080/ node branches21-test.cjs` and `ROUTE_URL=http://127.0.0.1:8080/ node listening21-test.cjs`. Prefix either command with `ENGINE=webkit` to repeat in WebKit. Both use isolated saves. They cover alternate orders, mistakes, hints, recovery and the listening menus. Run `SCORE_URL=http://127.0.0.1:8080/ node score-test.cjs` in Chromium for normal-speed music and brushing. Run `node journey11.cjs` and `JOURNEY_DESKTOP=1 node journey11.cjs` for the full manual routes.

- **tool-motion.js** shares the 87 tool timings between the workshop, listening bench and sound engine. Check the mapping against both the scene geometry and the repair steps with `node tempo19-test.mjs`.
- With Playwright installed, serve this directory on loopback with `python3 -m http.server 8789 --bind 127.0.0.1`. In a second shell run `node tool-audio19-test.cjs` and `node peak19-test.cjs`. Repeat with `WEBKIT=1`. The peak check requires FFmpeg. See [sound checks](SOUND.md#v19-tool-contact-and-peak-levels) for test modes.

- **strokes.js** handles direction, distance and turns. **guide.js** shows the animated hand and pass count. **tools17.js** places tools in the working assembly for both renderers. Run `node gesture16-test.mjs` for input and `node tools17-test.mjs` for tool placement. Use `node layout18-test.cjs` with the local server on port 8080 and Playwright Chromium to check the screen layout. **decisions.js** holds 20 practical questions with an explanation for each possible answer. **inspect.js** and **probes.js** control the comparisons.
- Use Node with Playwright and Chromium to run `node journey11.cjs`. It starts a local server and follows all the on-screen guides. For ordinary movement speeds run `JOURNEY_NATURAL=1 node journey11.cjs 1 1`. The separate `node decisions-test.mjs --integrated` exercises both orders, invalid trials and local recovery.

- jobs.js contains the English repair cards, owner notes, diagnostic text, choice outcomes and hint sources. engine.js contains persistent state, operation dependencies and the numbering, ink and loop models. output.js contains the other functional tests. game.js binds events and handles the campaign. workshop.js, lathe.js, lighting.js and modelsA.js through modelsC.js implement the 3D workbench. software.js draws the same assembly without WebGL. stamp.js and frames.js select rendered regions. ui.js, mechanism.js and audio.js handle the interface, optional diagrams and sound.
- [Browser playtest](RELEASE.md) · [Mechanism notebook](REFERENCES.md) · [Sound notes](SOUND.md) · [All twenty results](TESTS.md)
- [Isolated job](https://dennis-nmlee.github.io/still-works/?job=5) accepts numbers 1 through 20. Append `&fresh` for an empty practice state. The ordinary campaign uses a separate local storage entry. Add &software to use the CPU renderer or &lite to cap GPU resolution.
- Run `node proof-test.mjs`, `node stamp-pan-test.mjs`, `node camera-test.mjs`, `node test.mjs`, `node motion-test.mjs` and `node audio-offline.mjs` on a current Node version. Optional renderer tests use `node mech.cjs` with @napi-rs/canvas installed. [Accelerated UI checks](https://dennis-nmlee.github.io/still-works/?qa=run&fresh) exercise the game through its controls in a separate test save. [Audio](https://dennis-nmlee.github.io/still-works/audio.html), [cutaways](https://dennis-nmlee.github.io/still-works/mech.html) and [phone viewport lab](https://dennis-nmlee.github.io/still-works/phone.html) run in a browser.
- `?record&fresh` exposes a local gameplay recorder for supported browsers. It recomposes live game canvases and text and captures only the game audio bus. No microphone or upload is used.

- hands.js maps fitting travel, ink and music box pin contact. album.js presents the completed samples. offline.js and sw.js cache game resources.
- story.js and story.css contain the chapters, conditional prose, cover and credits. travel.js coordinates page and bench pans. score.js mixes music with touch sounds. Run the isolated [story check](story-test.html) or use `STORY_URL=http://127.0.0.1:8080/ node storycheck.cjs` with Playwright and its Chromium browser installed.

## Rendering and sources

The stamp uses pre-rendered images and matching regions. Its 27 plunger positions, two return branches, brush path, carry pick, selector and final ticket settings share a Blender model. Load each set of images as needed. The [art source](stamp-art.zip) includes a packed animated scene, geometry generator, render and atlas scripts and credits.

[Setting stylus source](stamp-setting.zip) introduced the tool for setting 0098. The [precision tools source](stamp-precision.zip) builds the seven v18 sheets from the original stamp scene. The 128 poses cover brushing, bracing and seating, moving the selector and setting the wheels.

[Camera source](stamp-camera.zip) adds the path between work and inspection and the corresponding render tools. The stamp moves through 47 intermediate positions. The other 19 machines use perspective 3D geometry with joint transforms, a shadow map, rough surface textures and environment reflections. WebGL 2 uses instanced geometry. A more economical software rasterizer keeps the same mechanisms available on devices without WebGL 2. Each operation drives its own travel from the player's gesture. The camera returns from inspection to the chosen working view. Manual rotation is temporary. The workshop background is a render from the stamp scene. The lighting probe is derived from the Blender interior environment by Greg Zaal (Poly Haven, CC0). Oswald and DM Mono are used on the rendered stamp under the SIL Open Font License 1.1. Font notices are in the art source.

### Rebuilding the light

The existing light maps ship with the game. They load one machine at a time. Each pair of 96 × 80 × 64 grids stores the ambient light, window visibility and warm reflections for the closed and open assembly. A detailed shadow on the mat anchors the feet. The renderer samples between these poses while the hinges move. It calculates reflections and part motion from the current view and geometry. This lets you rotate the objects freely. Very fine reflections, glass and temporary shadows remain approximations.

For optional authoring, use a current Node version with the sharp package, a C++17 compiler with OpenMP and Intel Embree 4. The following commands assume Linux and the standard Embree 4 shared library. Embree and sharp are only used by the authoring tools.

```sh
g++ -O3 -fopenmp -std=c++17 lightbake.cpp -l:libembree4.so.4 -o /tmp/sw-baker
OMP_NUM_THREADS=6 BAKER=/tmp/sw-baker node lightbake.mjs
node light-test.mjs
```

A full run writes the nineteen lamp WebPs and volumes.js. For a single revision, pass the job number after lightbake.mjs and copy the printed grid into its entry in volumes.js. The game itself runs directly from the published files. Run `PAN_URL=http://127.0.0.1:8080/ node pan-test.cjs` against a local copy with Playwright Chromium installed to test pan interruption.

## Art, sound and scope

The twelve album studies in keepsakes.webp, title illustration, six story pictures, original stamp cover and 10 atlases of 12 photographic-style views each, plus paper, walnut and two still lifes, are original AI-generated images made for this project using OpenAI image generation. The photographic views are illustrative. They can differ in lettering, part details and perspective. The primary view uses the animated model. Diagrams remain available in the hints. The optional cutaways are original layered Canvas drawings. Mechanical audio combines original Web Audio synthesis and twenty edited sets of material sounds made with OpenAI Sound. The comb sounds individual pitches. The two original scores were generated with OpenAI Sound for this game. See [sound sources](SOUND.md). No material was sampled from research footage.

The Lora and Caveat typefaces are bundled as Latin subsets under their respective SIL Open Font Licenses in Lora-OFL.txt and OFL.txt. The code and artwork are supplied for this game. No separate open-source licence is granted for them.

These are guided simulations with discrete settings and short tests. They are not field repair instructions. Dangerous components are isolated in fiction. The game contains no waiting requirements. Mechanical timing is simplified and reading speed affects play length. No human session duration or physical-device performance is implied.
