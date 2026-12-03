# CROWDS & WAR — thousands of people, armies, volleys, clashes

Engine: `web/crowd.js` (instanced billboards: one draw call for 1000s of Flat2D people).

## 1. Make a crowd
```js
import { makeAtlas, Crowd, Volley, grid, blob, mulberry } from '../../web/crowd.js';
const variants = Array.from({ length: 12 }, () => ({ body: 'armor', coat: pick([...]), steel: '#c8ced6', hat: 'helm', prop: 'spear', ... }));
const frames = [ {idle pose}, {action A pose}, {action B pose} ];      // exactly 3 Flat2D poses
const atlas = makeAtlas(variants, frames);                               // renders every variant × frame once
const ARMY = new Crowd(atlas, grid(0, -40, 40, 30, 1.1, 1.3, 0.3, 7), { seed: 3, hitFrac: 0.3, flip: false, fog: 0xc8d8e8, fogNear: 60, fogFar: 260 });
// per frame (in setup):
ARMY.mesh.position.z = ARMY_Z(t);                                        // move the whole block
ARMY.update(t, camPos, { mode: 0|1|2, bob: 0.4, march: 1, clashT: t0, visible: true });
```
- Layouts: `grid(cx, cz, cols, rows, dx, dz, jitter, seed)` (armies, courts, stadium seats), `blob(cx, cz, rx, rz, n, seed)` (markets, mobs, sidewalks). Concatenate arrays for complex shapes (two sides of a road, U-shaped court).
- `mode`: 0 idle (frame 0 + bob) · 1 alternate frames A/B at each person's rate (cheering, fighting, waving) · 2 hold frame 2 (bow, shields up, freeze in shock).
- `march`: walking bob amplitude. `bob`: idle breathing.
- `clashT`: after this time the `hitFrac` share of people are tossed in the air and fall (battle hits, explosions). Use with a big impact SFX + shake.
- `flip: true` mirrors the atlas (the enemy faces the other way).
- Variety is everything: 12–18 variants, different colours, hair, moustache, glasses, props; phases are random per person.
- Cost: 1000 people ≈ the cost of 1 Flat2D. 3000–5000 in one frame are fine.

## 2. Hero cards inside crowds
Crowd people are small and simple. Every crowd shot needs 1–3 *real* Flat2D cards in front (KING, GENERAL, SOLDIER) with full acting, same costume as the crowd so they belong. Place them 1–3 m in front of the crowd edge, camera low between them.

## 3. War recipe (kingdom/ shows all of it)
| Beat | Visual | Camera | SFX |
|---|---|---|---|
| Order | king/general shouts, points | crash zoom on the mouth | horn |
| March | 1000+ soldiers move (`ARMY_Z(t)`), banners | low tracking in front of the first row | drums, boots |
| Enemy appears | enemy crowd runs in (`flip`) from the horizon | whip-pan / long lens | roar |
| Archers | archer line on the wall draws bows (mode 1 → 2) | close on one archer, then over his shoulder | bow creak |
| Volley | `Volley(n)` arrows arc from archers to enemy (`update(t, from, to, t0, T, H)`) | under the arcs looking up, then down onto the enemy | whooshes |
| Hit | enemy shields up (mode 2), some fall | top-down | thuds |
| Clash | two blocks meet, `clashT` tosses soldiers | dolly along the front line, shake | big hit + clangs |
| Hero moment | general's sword strike on a single enemy card | crash zoom, speed ramp | ring |
| Aftermath | drone pull-back over the whole field | pull-back reveal | music sting |

## 4. Other crowd scenes
- **Court:** U-shaped `grid` facing the throne; bow wave = mode 2 with row delay; gasp = mode 1.
- **Market / city street:** `blob` along both sidewalks, `march: 1`, a crossing group moving across the zebra.
- **Stadium / race:** `grid` on tiers (several crowds at increasing y and z), mode 1 cheering when the hero wins.
- **Riot / panic:** `blob` with frames run A/B and mode 1, move the mesh away from the danger.
- **Ships / planes / trains:** windows full of tiny people = a crowd parented to the vehicle.
