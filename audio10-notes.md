# Still Works · Listening for a fault

All workshop effects are generated locally in [audio.js](audio.js). No microphone, video soundtrack, sample pack or commercial recording is used. The two optional scores are unchanged and credited in [SOUND.md](SOUND.md). The [mechanism notebook](REFERENCES.md) identifies the references for the actions. The tones are interpretations of those actions. The case frequencies, damping, compressed timing and fault sounds are design choices. They have not been measured against the original machines.

## What to listen for

| Repair | Contrast |
| --- | --- |
| 01 Stamp | Dry movement at the hundreds catch, then a brass click after seating. A light pad sound follows the returning wheels. |
| 02 Buttonholer | Each loop has 32 needle contacts. At the far bend the loose template slips beneath the pinion. |
| 03 Camera | The release trips immediately. The dragging lever holds up the closing leaves. |
| 04 Pen | Air leaks before the end of the stroke. A good seal vents at the stop. The isolated air test stays dry. |
| 05 Knitter | One latch misses its tick on the 42nd needle. The yarn and the fine metal tongue have separate sounds. |
| 06 Apple peeler | The wooden gauge runs without cutting. The fruit makes a sharper cut followed by the softer curling peel. |
| 07 Embosser | The die presses each letter into vinyl, then the feed pawl should take a tooth on the return. |
| 08 Stapler | The spool turns alone. The wire feeds on the return from forming or fastening. A full join gives two folding sounds. |
| 09 Calculator | A small addition ends without any carries. The nines send a ripple across the register. |
| 10 Sharpener | Six contacts with the turning sleeve precede the graphite strokes on the paper. |
| 11 Reel | Listen for the two changes of direction on the slide. With the line in its guide there is a soft whisper. |
| 12 Hub | The left pawl gives a muted response. The three driven ratios produce different rates of bearing sound. |
| 13 Music box | There is a different resonance under the comb when it rests on wood. The snag delays the third pin. |
| 14 Flip clock | An hour page falls behind the minute flap at rollover. A caught lip interrupts the first fall. |
| 15 Eyelet press | A few rings shift together in the hopper. The guide should deliver one to the die. |
| 16 Screwdriver | A helical slide and a working stroke under load have different friction. The returning ratchet clicks. |
| 17 Vendor | Token contact, loaded pocket and cup are separate. A blocked chute has no candy impact. |
| 18 Meter | The winding ratchet holds. Only the subsequent release trips the flag. |
| 19 Shaver | The loaded cutter loses its buzz while the gear train keeps turning. The isolated drive produces no fibre sounds. |
| 20 Pigeon clock | The escapement, ribbon, chamber, ring carrier and printer use separate cues. Advancing the clock alone makes no print strike. |

## Sound model

There are 64 resonator families, each with 13 seeded excitations that change the contact envelope, mode balance, noise and damping. A pair of body modes and a cover filter colour each machine's drive. Surface motion combines two noise bands with a sympathetic tone. Tool width, speed, direction, simulated force, cleanliness and position affect the blend. The same grains lie under the tool on the way back. A stationary gesture lets the friction fade.

There are three local comparison points per machine. A probe loads the part and plays a short response at its position. The test fixture can exercise both outcomes of every point. In play, the scenario determines which point is faulty. Sound and vibration are optional. Each point also has a visible travel response and a text reading.

## Reproducing the checks

Run `node audio-offline.mjs` for dry events and `node audio10-check.cjs` for the probe and operation checks. The second command needs Playwright and Chromium. Set `CHROMIUM` to the browser executable if necessary. It starts a temporary loopback server and uses no save data. For the mixed signal checks serve the game over HTTP and open [audio.html?full](audio.html?full).

In a Chromium offline Web Audio render at 48 kHz, all 60 probe pairs differed. Maximum stereo peak was −10.2 dBFS, the quietest mono peak was −18.8 dBFS and the largest difference in paired RMS level was 2.7 dB. All 41 wrong settings changed the event sequence compared with the correct setting. The dry contact check counted 47 and 48 needle ticks in the faulty and repaired knitter. These are signal and event tests. Physical phone speakers, headphones, user preference, native vibration and device latency require separate tests.

The Chromium 44.1 kHz mixed check passed 395 listening combinations and distinguished all 20 faulty runs from the restored runs. Both optional scores decoded and mixed. Peak across the fixture was −7.6 dBFS. Each of five tools produced 30 consecutive strokes with distinct adjacent waveforms. The longest measured onset was 6.6 ms in the rendered PCM. A paused stroke was silent after 240 ms. Muting, restarting sound and an unlatched stamp stroke passed.
