# Still Works · Close sounds and quiet pauses

[Play](https://dennis-nmlee.github.io/still-works/?v=14) · [Listening bench](https://dennis-nmlee.github.io/still-works/listen.html?v=14) · [New source prompts](audio14-prompts.json) · [Earlier source prompts](audio13-prompts.json)

Try the stamp brush, seat its catch and compare the two wheel sequences. On the pen, listen for a roll along the lip of the groove. The stapler wire touches two guides. On the parking meter, listen for a separate coin and escapement. Use the two version buttons to compare the same gesture. The listening bench leaves campaign progress untouched.

## What changed

The default mix uses 20 new surface sources, 20 new fittings and four additional mechanisms for the hub, flip clock, parking meter and pigeon timer. The stereo edits include earlier sounds from the same machine. Each fitting has its own contact locations, sliding resistance and stop. The engine shapes the bristle load at the two reversals across a 7.44 second assisted sweep. Holding still fades the movement. A loaded spring or ringing tooth can still decay. Background music and room tone are optional, off on a fresh save. Existing preferences carry over.

These are edited OpenAI Sound effects and procedural sound. The condenser microphone pair and its distance describe the requested sound. There was no physical recording. Full prompt and tool descriptions are in the files above. The historical objects are represented by unbranded simulations.

Corrected restored fittings in cabinet replay, custom-label advance counts, reduced-motion sound timing, final teeth lost at some frame rates, fade-outs during rapid comparisons and retry after a failed media request. Both mixes now use the timing fixes.

## Software checks

Chromium with software audio output, including touch and reduced-motion emulation. No physical iPhone, Android phone, headphone or listening-panel results are claimed. Signal measurements describe level, silence and repeatability. They cannot measure how pleasant a sound feels.

- The loudest 80 ms of each cleaning stroke and repaired run are measured below. Median levels across the 20 objects were −33.3 and −32.5 dBFS. In the previous release they were −29.7 and −34.0. These values are mono RMS at the game output. They exclude background music and room tone. The standalone comparison uses one shared gain for the whole reel.
- The test for repeating actions used 30 contacts each for brush, cloth, fit, press and turn. No identical adjacent outputs. The full audio check included 395 listening combinations, mute, interruption, release, rapid input and both music tracks. Highest sample in that suite was −7.6 dBFS.
- At a fixed input speed, five faulty and five restored renders per machine produced 200 outputs. Peak was −16.1 dBFS. Largest loss on summing to mono was 0.15 dB. There were no nonzero 16-bit samples in the final 75 ms of those windows.
- The eased motion test compared 720 event counts at 24, 30, 60, 90, 120 and 144 frames per second across three speeds. Every count matched. The campaign tests covered 287 actions, 41 wrong choices and 60 inspection sites. Separate browser tests exercised the restored and faulty fittings on all 20 machines.
- After a simulated failure to load the first sound, the next request succeeded. The offline test migrated the previous cache, read all 143 media files and resumed the stamp. The complete optional offline download is about 46 MB.

## Results by machine

The two level columns show the loudest 80 ms in each standard gesture. The last two columns count trials where a faulty output could be confused with normal variation. Each trial compares two restored takes and one distinct faulty take, using normalized 10 ms spectral envelopes. A trial is flagged if the mean distance to the faulty take falls below 1.15 times the distance between the restored takes. This is an internal screening rule. The 30 overlapping trials per object are not independent listeners.

| Machine | Surface, dBFS | Running, dBFS | Flagged in v13 | Flagged in v14 |
|---|---:|---:|---:|---:|
| 01 Numbering stamp | -33.0 | -29.6 | 4 | 0 |
| 02 Buttonholer | -33.5 | -33.5 | 1 | 0 |
| 03 Twin-lens camera | -34.0 | -32.0 | 0 | 0 |
| 04 Pneumatic pen | -34.1 | -36.1 | 14 | 0 |
| 05 Circular sock knitter | -30.0 | -34.8 | 24 | 0 |
| 06 Apple peeler | -31.6 | -31.7 | 0 | 0 |
| 07 Label maker | -30.2 | -33.1 | 11 | 0 |
| 08 Wire stapler | -32.9 | -31.6 | 11 | 0 |
| 09 Pinwheel calculator | -34.0 | -33.8 | 0 | 0 |
| 10 Pencil sharpener | -33.4 | -34.9 | 26 | 0 |
| 11 Fishing reel | -33.1 | -34.5 | 13 | 0 |
| 12 Three-speed hub | -34.4 | -30.9 | 0 | 0 |
| 13 Cylinder music box | -34.7 | -28.9 | 0 | 0 |
| 14 Flip clock | -32.3 | -33.0 | 0 | 0 |
| 15 Eyelet press | -33.0 | -30.1 | 24 | 0 |
| 16 Spiral screwdriver | -31.7 | -31.5 | 2 | 0 |
| 17 Gumball machine | -34.9 | -33.6 | 0 | 0 |
| 18 Parking meter | -32.7 | -31.6 | 0 | 0 |
| 19 Clockwork shaver | -34.4 | -35.7 | 18 | 0 |
| 20 Pigeon clock | -34.1 | -30.3 | 24 | 0 |

## Reproduction

Use Node with Playwright and Chromium. The analysis script requires Python, NumPy and SciPy. Run in the project folder. Set CHROMIUM to the executable path if needed.

```sh
node test.mjs
node audio14-test.mjs
node audio14-travel.mjs .
node audio10-check.cjs
node audio11-check.cjs
node audio14-render.cjs . ../rendered
python3 audio14-stats.py ../rendered
```

Open [the full audio check](https://dennis-nmlee.github.io/still-works/audio.html?full) in a foreground tab. It exercises the software output and does not write to the campaign.
