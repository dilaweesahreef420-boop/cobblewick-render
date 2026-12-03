# CAMERA — always moving, always meaningful

Engine: `const CINE = new Cine(); CINE.shot(t0, t1, {...})`, `dynamicCam(CINE)` in `makeRenderer`.
Rigs: `push` (orbit around a target: `at`, `size` = frame height in metres, `az`/`el` degrees, `fov`, `push` = zoom over the
shot, `zoomK: [[t, zoom, dur]]` crash zooms, `drift`) · `pov` (free camera: `from(t)`, `at(t)` functions) · `ots`, `fly`, `crane`, `low`, `high`.

## Move library (pick one per shot; never "static")
| Move | How | Use for |
|---|---|---|
| Drone dive | `pov` from high & far → low & near over 0.8–1.5 s | introducing a place, a city, an army |
| Crash zoom | `zoomK: [[t, 1.3–1.6, 0.05–0.1]]` on a punch word | anger, shock, decision, punchline |
| Whip pan | cut between two shots whose cameras pan fast in the same direction (+ motion blur) | "meanwhile", enemy appears |
| Dolly in / push | `push: 1.15–1.35` | tension, a character thinking |
| Pull-back reveal | `pov` moving away + up | scale: "thousands", aftermath |
| Orbit | `push` with `az: [a, a+60]` | hero moment, transformation |
| Tracking | `pov` `from(t)` follows the subject at the same speed | walks, runs, cars, horses |
| Low angle (heroic) | camera at 0.1–0.5 m looking up (`el: -10…-25` or pov from the floor) | power, kings, villains, boss walk |
| High angle / top-down | `rig:'high'` or pov from above | weakness, crowds, maps, chess-like battles |
| Over-the-shoulder two-shot | pov just behind A's shoulder looking at B (A from the back: `BackCard`) | confrontations, dialogues, shootouts |
| Object-cam | camera rides the object (`from: obj.position + offset`) | bullet, arrow, ball, coin, car |
| Insert / macro | size 0.2–0.6 m on hands or a prop | loading, counting, pressing, writing |
| Dutch tilt | `roll: 0.1–0.2` | madness, danger |
| Shake | `impacts:[t...]` in makeRenderer | hits, explosions, slams |
| Speed ramp | slow the world clock inside a shot (example: bullet time in noir) | the key moment of the video |

## Rhythm
- Shot length 0.3–1.4 s; inserts 0.2–0.5 s; only the peak or a reaction may hold 1.5–2 s.
- Alternate scale every cut: wide → medium → close/insert → wide… Never two equal sizes in a row.
- 3+ different move types every 10 s. A drone at the start of every new place.

## Framing rules (QA)
- Subject fills ≥ 40 % of the frame height in medium shots, the face ≥ 50 % width in close-ups.
- Nothing between lens and subject (walls, poles, domes) unless it is a deliberate foreground frame.
- Two-shots: both faces visible, looking at each other; vertical frame → stack them in depth (near/far), not side by side.
- Never cut off the top of a head in a close-up unless it is an extreme close-up on the eyes.
- No side view only: prefer front 3/4, over-the-shoulder, back view walking away. A profile only for a quick insert.

## camkit.js (v9.2): one line per move
```js
import { camkit } from '../../web/camkit.js'; const K = camkit(CINE);
K.crash(t0, t1, F) · K.orbit(..) · K.vertigo(..) (dolly-zoom) · K.whip(..) · K.dutch(..) · K.low(..) · K.top(..) · K.crane(..)
K.handheld(..) · K.ots(t0, t1, A, B) (over A's shoulder onto B) · K.track(t0, t1, F, [dx, dy, dz]) · K.objectCam(t0, t1, objFn, offset)
K.drone(t0, t1, centre, [from], [to]) · K.auto([[t0, t1, F, 'close'|'med'|'wide'|'insert'], ...])  // a different move every beat
```
Inserts on objects: `CINE.shot(a, b, { rig: 'pov', from: () => objPos + offset, at: () => objPos })` (use a position computed from t,
not from last frame's pose). Camera functions receive the GLOBAL time t. Avoid `top` on cards (they flatten from above): use `crane` el ≤ 40.
