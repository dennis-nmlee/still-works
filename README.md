# Still Works

[Play on GitHub Pages](https://dennis-nmlee.github.io/still-works/)

Press the wooden handle. Check the first impression against the two already on the paper. Touch a photograph or use the large controls. A magnifier keeps the moving parts visible. The overlapping pictures open a set of twelve views of the current machine. Open the drawer icon for the cabinet.

## Play and sound

- Swipe down on the stamp. A partial stroke returns without printing. A short tap completes one stroke. Turn a crank in a circle or use a short line. Pause, lift and regrip. Drag a brush in either direction.
- Each machine has two fit decisions. Try a position and inspect the result. You can choose another on the spot. Undo and the last successful test are local to the repair.
- The speaker opens volume, impact profile, captions, haptics, reduced motion, handedness and text options. Sound begins on interaction. Vibration depends on browser support. The web version has no native iPhone haptics.
- Once a test is complete, the cabinet lets you listen to the machine, compare its fault, revisit cleaning or replay the repair without losing your original piece. A local browser save holds the campaign. Clearing site data removes it. Private browsing can discard it.
- The final strip goes into the album after the second simulated arrival and a last visit to the first stamp.

## Run from source

Use a current browser. From the directory containing index.html run `python3 -m http.server 8080` and open [localhost](http://localhost:8080/). There is no build step, remote library, account, key, advertising, analytics or paid dependency. HTTPS Pages installs a service worker for the game shell and keeps visited image sheets when storage permits. Allow an online visit for unvisited jobs. Browser eviction, disabled storage and private mode limit offline use.

## Edit and test

- jobs.js contains the English repair cards, owner notes, diagnostic text, choice outcomes and hint sources. engine.js contains persistent state, operation dependencies and the numbering, ink and loop models. output.js contains the other functional tests. game.js binds events and handles the campaign. mechanism.js, ui.js and audio.js render them.
- [Browser playtest](RELEASE.md) · [Mechanism notebook](REFERENCES.md) · [Sound notes](SOUND.md) · [All twenty results](TESTS.md)
- [Isolated job](https://dennis-nmlee.github.io/still-works/?job=5) accepts numbers 1 through 20. Append `&fresh` for an empty practice state. The ordinary campaign uses a separate local storage entry.
- Run `node test.mjs` and `node audio-offline.mjs` on a current Node version. Optional renderer tests use `node mech.cjs` with @napi-rs/canvas installed. [Accelerated UI checks](https://dennis-nmlee.github.io/still-works/?qa=run&fresh) exercise the game through its controls in a separate test save. [Audio](https://dennis-nmlee.github.io/still-works/audio.html), [cutaways](https://dennis-nmlee.github.io/still-works/mech.html) and [phone viewport lab](https://dennis-nmlee.github.io/still-works/phone.html) run in a browser.
- `?record&fresh` exposes a local gameplay recorder for supported browsers. It recomposes live game canvases and text and captures only the game audio bus. No microphone or upload is used.

## Art, sound and scope

The cover and 20 atlases of 12 photographic-style views each, plus paper, walnut and two still lifes, are original AI-generated images made for this project using OpenAI image generation. The photographic views are illustrative. They can differ in lettering, part details and perspective. Use the interactive cutaway and on-screen readings for the actual game state. The cutaways are original layered Canvas drawings, not free-rotating 3D scans. Audio is generated from motion with original Web Audio synthesis, including individual music-box pitches. No material was sampled from research footage.

The Lora and Caveat typefaces are bundled as Latin subsets under their respective SIL Open Font Licenses in Lora-OFL.txt and OFL.txt. The code and artwork are supplied for this game. No separate open-source licence is granted for them.

These are guided simulations with discrete settings and short tests. They are not field repair instructions. Dangerous components are isolated in fiction. The game contains no waiting requirements. Mechanical timing is simplified and reading speed affects play length. No human session duration or physical-device performance is implied.
