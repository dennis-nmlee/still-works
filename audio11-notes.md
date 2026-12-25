# Still Works · Bench audio, edition 11

Each job loads one local workshop MP3. The first eight seconds provide a brush or cloth texture. The remaining section supplies mechanical detail. The player’s motion controls the onset, speed, level, stereo position and release. The player can lift between the three passes and resume at the saved position. A complete cleaning motion takes 7.44 seconds at the default pace.

The engine detects transients in 8 ms windows and tapers small contact sounds so that a second impact cannot leak out of a slice. The peeler, sharpener and reel also use moving textures. Each simulated contact has 13 pressure variations per material and machine. The music box comb retains pitched notes. A local friction model keeps the game playable during loading. The engine retains at most two decoded workshop packs.

A first listening pass revealed a pitched chirp, unrelated brush clicks and a persistent hiss. Revision passes removed swept tones, cut cloth takes again and reduced housing friction. In matched 3.5-second drive renders for jobs 1, 3, 4, 7, 9, 12, 14 and 17, the final mix lowered the quiet portions by about 19–22 dB while changing the loudest moments by less than 0.5 dB. This compares the 25th percentile and maximum of 10 ms mono RMS windows against the previous mix.

## Checks on the local web build

| Check | Result |
| --- | --- |
| Browser-rendered brush, cloth and drive signals | All 20 jobs triggered their own decoded assets. The quietest 100 ms of continuous cleaning measured −56.4 dBFS. |
| Hold, release and resume | All 20 held contacts fell below −98 dBFS. After release the measured window was silent. Resuming returned within one percent of the previous source position. |
| Repeated assets | The highest absolute aligned correlation among pairs of cleaning clips or pairs of mechanism clips was 0.114. This catches duplicated clips, but similar textures can still sound alike. |
| Faults and settings | 328 simulated strokes, 41 wrong settings and 60 probe comparisons passed. The largest probe pair level difference was 3.3 dB RMS. |
| Mechanical timing | The knitter produced 47 ticks before repair and 48 after. All six comb pins sounded. The first faulty pin sequence delayed the third contact. |
| Repeated contacts | Thirty each of brush, cloth, fit, press and turn passed with no identical adjacent waveforms. The latest attack in rendered audio was 8.6 ms. |
| Cabinet and music | All 395 available listening combinations produced mono and stereo output with distinct fault comparisons on 20 machines. Both music tracks decoded and mixed in the five-second test windows. The highest peak across the full fixture was −7.6 dBFS. |
| Silence | Starting muted, muting during play, restoring sound and rocking the stamp short of a print all passed. |
| Manual controls | Chromium touch emulation produced master audio for the first operation on each machine. The full stamp path included two probes, a wrong trial, a wrong seat, recovery and the five consecutive prints. |

These checks use Chromium software rendering and digital stereo and mono measurements. The proximity of the sound to a real specimen, listening comfort on phones and headphones, and the ASMR response of individual players still need in-person evaluation. Offline attack measurements exclude input, network, decoding and hardware latency.

## Reproduce

With Node, Playwright and Chromium installed, run the following from the game directory. Set `CHROMIUM` if using a custom executable.

```sh
node audio-offline.mjs
node audio10-check.cjs
node audio11-check.cjs
python -m http.server 8898 --bind 127.0.0.1
```

Open [the full browser checks](http://127.0.0.1:8898/audio.html?full) and keep the tab visible. In a second terminal run `node audio11-touch.cjs` to trace all opening gestures and finish the stamp. For one machine use `node audio11-touch.cjs 4`. This test uses a temporary Chromium profile with an isolated job save and a silent metering branch on the master bus. It does not read the microphone.
