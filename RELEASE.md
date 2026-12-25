# Still Works · Web playtest

The GitHub Pages build was exercised in cloud Chrome. This was automated and developer testing. No human playtest panel or physical phone, headphones or speaker test was available.

| Check | Observation |
|---|---|
| Browser campaign, isolated save | 20 jobs, 287 repair operations, 41 recoverable wrong settings, 20 pieces. Silent route with haptics disabled. Hint layers, undo, magnification, photo selection, cabinet, repaired and faulty listening, replay and final strip all reached. |
| Save restoration | 60 fresh 390 × 780 browser documents verified against staged saves, three for each job. Open repair, incorrect setting and completed repair. Checks include the tray, settings, last test, hint and personalisation. |
| Mechanical model | Primary connection and calibration removed independently, early finish attempted, parallel operations reversed where present, every personalisation exercised. [Per-job table](TESTS.md) |
| Browser drawing | 1,496 checked frames on a 900 × 600 canvas. Median draw and pixel readback in milliseconds during the original cloud run were 12.8 for the pen, 18.3 for the needle ring, 22.7 for the hub and 28.6 for the dispenser. A later rendering fallback reduces resolution during slow gestures. |
| Browser sound | 20 distinct fault and repair event comparisons. 30 consecutive contacts per brush, cloth, fit, press and turn series. No adjacent identical takes detected. Overall peak −8.3 dBFS. Measured onset no later than 6.6 ms in these offline buffers. Stereo and mono fold-down inspected numerically. Stationary hold quiet after 240 ms and mute zero. These figures exclude physical-device latency. |
| Portrait layout | CSS viewports at 390 × 844, 360 × 740 and 320 × 568. Desktop width cap discovered and corrected after the first deployment. |

Repeat in an isolated browser save with [full interface checks](./?qa=run&fresh), [accelerated logic through the controls](./?qa=rapid&fresh), [reopen checks](./resume.html), [sound measurements](./audio.html) or [drawing tests](./mech.html). The full interface runner shortens operations for automation. The rapid version skips intermediate motion. Neither measures session length.

## Remaining field work

The project is a short, guided web game. The photographs are generated scene references. Motion is drawn in a separate interactive cutaway. Positions, fits, resistance, test materials, the spring and drive systems are simplified. Two-way fit choices and a short automatic gesture make the jobs much faster to finish than a full restoration. No claim is made for 6–18 minute visits, 60 fps, hardware vibration, a physical restoration procedure or true 3D.

For an in-person trial use a new browser profile, offer headphones at a comfortable volume and let the player work without coaching. Record time in the game separately from time away. Ask what they thought was wrong, when they felt stuck, what they would have liked to do longer and which sound they would soften. Check hand occlusion, interruption and resuming, quiet listening, tactile detents, low-power mode and cold and warm page loads on both iOS and Android.
