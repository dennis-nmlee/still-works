# Close microphone · version 12

[Listen to all 20 machines](https://dennis-nmlee.github.io/still-works/listen.html?v=12) · [Play](https://dennis-nmlee.github.io/still-works/?v=12)

Select a machine, tap a sound, then switch between Classic and ASMR. The same gesture starts again, using the original game levels. Begin at a low listening volume. Music is off on the comparison page. In the game, use **Sound & comfort → Close microphone** to select the new mix. Uncheck it to hear the earlier mix. Neither uses a device microphone.

## What changed

The bristles follow a 7.44 second path at the regular assisted speed, with three strokes and two changes of direction. Position, travel speed and contact pressure now move with the visible tool. Pause or lift and the friction fades out. A regrip keeps your place on the same pass. A fresh cleaning action rotates the starting pass. Slow motion varies the speed of the main stroke against an independent layer of fine fibres. On the spiral driver the tool travels mostly vertically, so the sound stays near the centre.

Handling continues quietly while a part slides into place. The landing has a wider attack, a short decay and a choice of five contacts. A separate contact explains why the mechanism did or did not engage. Try the buttonholer on the curve, the label maker between letters, the pawls in third gear and the shaver with its head in place. On the peeler, the cutting sound drops away in the missing patch. The crank still ticks. The wooden oval has no peel sound.

Each nearN.mp3 is a local stereo edit at 32 kHz and 128 kb/s. It contains the cleaning surface at 0–8 seconds, the machine stem at 8.1–11.1, handling at 11.2–14.45 and five contact windows at 14.6–16.6. Job 6 adds an uninterrupted fruit cut at 16.7–23.7. The pressure model, filtering, crossfades, resonances, direction and trigger positions are editable in audio.js. The engine keeps at most two decoded packs. On a slow connection it can start with the physical sound model and add the material as it loads.

Nine new generated source effects include fine and firm brushes, cloth, rustling, wood, metal, ratchet and two peeling takes. Each machine has its own edit. Shared source families and related motions can sound alike. The background score and the cylinder comb are unchanged. See [credits](CREDITS.txt).

## Checks in Chromium

Stereo renders used the production Web Audio engine, local compressed assets, normal listening settings and a simulated 60 Hz finger. Stereo output was measured and excerpts were reviewed in mono. The short repeat test used 48 kHz. The 20-machine comparison used 32 kHz with an estimated horizontal tool position. Neither measures device latency or a listener’s ASMR response.

| Measurement | Classic | Close microphone |
| --- | ---: | ---: |
| Median fit time above −56 dBFS | 6.8% | 91.2% |
| Median working time above −56 dBFS | 24.6% | 88.5% |
| Median crest factor on fit | 27.5 dB | 18.0 dB |
| Median diagnostic peak across 60 sites | −16.9 dBFS | −20.7 dBFS |
| Highest adjacent correlation, 30 new stamp brush starts | 0.963 | 0.072 |
| Highest adjacent correlation, 30 new pen cloth starts | 0.912 | 0.096 |
| Median half-speed waveform repetition | 0.48 | 0.07 |

Coverage counts 10 ms windows, including 450 ms of decay. Correlation measures waveform similarity after allowing a shift of up to 75 ms. A separate comparison of coarse rhythm in frequency bands still found similarities above 0.70 in 22 of 190 job pairs, down from 37. The largest match dropped from 0.96 to 0.76. This is a comparison of patterns across parts of a stroke. It does not establish how many sounds a listener will recognise.

All 20 jobs passed the hold, tail, mono, peak and regrip checks. The 210-contact test repeated brush, cloth, fit, probe, reel crank, stamp press and pen nib 30 times each. No pair in a group exceeded 0.995 waveform correlation. The two fresh-start comparisons above used 60 more contacts. Browser tests also exercised both music tracks and master mute, replay, page interruptions, old saves, the complete campaign, the offline cache and A/B playback. There was no physical speaker, headphone or first-time player session.

## Per-job levels

Brush, fault and repaired columns show mono RMS in dBFS. Fault and repaired use the same input. Fit shows the proportion of time above −56 dBFS while seating the part.

| Job | Brush | Fit | Fault | Repaired |
| --- | ---: | ---: | ---: | ---: |
|01 Numbering stamp|-32.1|87%|-43.3|-43.9|
|02 Buttonholer|-31.5|91%|-42.6|-42.5|
|03 Twin-lens camera|-31.9|91%|-47.9|-47.5|
|04 Pneumatic pen|-33.0|91%|-41.7|-43.0|
|05 Circular sock knitter|-31.9|91%|-41.9|-41.8|
|06 Apple peeler|-33.0|91%|-35.8|-35.2|
|07 Label maker|-32.1|91%|-41.4|-41.0|
|08 Wire stapler|-32.0|92%|-42.8|-43.0|
|09 Pinwheel calculator|-32.1|90%|-46.6|-46.0|
|10 Pencil sharpener|-31.4|92%|-46.5|-45.2|
|11 Fishing reel|-32.9|91%|-47.3|-46.3|
|12 Three-speed hub|-31.8|91%|-45.6|-45.0|
|13 Cylinder music box|-32.2|91%|-35.3|-35.3|
|14 Flip clock|-32.1|90%|-49.9|-49.6|
|15 Eyelet press|-31.8|92%|-43.4|-43.6|
|16 Spiral screwdriver|-32.7|91%|-40.3|-39.6|
|17 Gumball machine|-32.3|91%|-46.4|-44.5|
|18 Parking meter|-32.0|92%|-47.8|-47.4|
|19 Clockwork shaver|-31.9|91%|-41.4|-40.6|
|20 Pigeon clock|-33.1|92%|-43.8|-43.6|

## Repeat the checks

Use Node, Playwright and Chromium. Set CHROMIUM to a local browser binary if necessary.

```sh
node audio10-check.cjs
node audio11-check.cjs
node audio-offline.mjs
python3 -m http.server 8124 --bind 127.0.0.1
```

With that server running, use a second terminal for `node score-test.cjs`. Open [the browser suite](http://127.0.0.1:8124/audio.html?full) and keep the tab visible for its music checks. The test renders silently. For the 20-machine waveform comparison, use Python 3 with SciPy and NumPy and run the following from the game directory. The output takes about 200 MB.

```sh
node audio12-render.cjs . measured
python3 audio12-stats.py measured
```
