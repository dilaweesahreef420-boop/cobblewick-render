# PIPELINE — engine cheat-sheet v9 (read kingdom/web/main.js and city/web/main.js alongside this)

## Page & render contract
- `<app>/web/index.html` loads `main.js` as a module with an import map to `../../web/vendor/three.module.js`.
- `main.js` must define `window.renderFrame(frame)` (done by `makeRenderer`) and set `window.ready = true` after loading.
- `<app>/web/core.js` exports `grabJpeg()` used by the render scripts. `?q=draft|fast|good|final` (scale 0.35/0.5/0.75/1) or `?s=0.4`.
- Render scripts (`<app>/tools/`): `stills.cjs <scale> <outdir> <frames>` · `par_render_mb.cjs <tier> <from> <to> <segdir>` (motion blur: two sub-frames per frame, 60-frame mp4 segments, skips finished ones).

## main.js skeleton (kingdom/golf order)
1. imports (`realkit`, `cine`, `flat2d`, `roles`, `mocap`, `motion`, `studio`, `world3d`, `dog2d`, `./energy.js`, `./words.js`, `./cast.js`)
2. constants: `DURATION`, scene clocks (`NIGHT(t)`, `SCI(t)`), key places (`TEE`, `SHOP`, …)
3. special geometry (balls, props) — reusable `ball(kind, r)` pattern
4. `build()` — world: terrain, set dressing with `Batch`, `house()`, `forest()`, `grass()`, `flowers()`, interiors, vehicles
5. CAST — `installActing()`, `new Flat2D({...})`, voice accents wrapper, extras/crowd factory
6. FX — `Burst` particle systems, glow sprites, trails
7. `setup(t, camPos)` — per frame: hide all, then one block per shot window: `place()` + `update({...keys(), face: faceK(), prop...}, camPos)`
8. `fx(t)` — bursts on their times
9. `camera()` — `shot(t0, t1, {...})` list (cuts on words)
10. `makeComposer`, `makeSky`, `dynamicCam`, `makeRenderer({ CINE, camOf, setup, fx, look, composer, DURATION, impacts:[...] })`
11. async boot: `loadMo([...])`, `sky(...)`, `build()`, `camera()`, `await ready()`, `window.ready = true`

## Key APIs
| Module | Function | Notes |
|---|---|---|
| realkit | `pbr(id, rep, {tint, rough})`, `std(color, {r, m, e})`, `mesh(geo, mat, x, y, z)`, `sky(id, {env})`, `water(w, d)`, `Burst({...}).update(t, t0, origin, repeat, on)`, `makeComposer({sat, con, bloom, msaa})`, `setCam()` | `V()` vector, `rng(seed)` |
| world3d | `Batch` `.add(geo, mat, x,y,z, ry, rx, rz, sx,sy,sz, parentMatrix)` `.flush(parent)` | merge per material |
| world3d | `house(B, x, z, ry, opts)`, `forest(list, kinds)`, `grass(points)`, `flowers(points)`, `scatter(n, fn)`, `fence()`, `hedge()`, `bench()`, `lampPost()`, `pot()`, `terrain(size, seg, flatFn, mat)`, `terrainH()`, `golfCartHQ()` | |
| world3d | `texMat(kind, color)`, `photoMat('brick'|'wood'|'grass', {rep, tint})`, `boxUV(w,h,d,tile)` (UVs in metres), `plain(color)`, `GLASS` (night: set emissive) | |
| flat2d | `new Flat2D(o)`, `.place(x,y,z)`, `.update(pose, camPos)`, `.headWorld()`, `.toWorld(pt)`, `.propPt(hand, px, py)` | 3D props meet 2D hands |
| studio | `installActing()`, `keys(t, K)`, `faceK(t, K, d)`, `makeLip(ENERGY)`, `makeAccents(WORDS, ENERGY)`, `withAccent(pose, a)`, `makeSky()`, `dynamicCam(CINE)`, `zoomAt()`, `makeRenderer()` | |
| roles | `act(t, [[t0,'pose']])` → idle wave point pointUp cheer shrug hips think panic run walk carry push pull fall sit bow laugh angry sad kneel crouch crossArms thumbsUp facepalm proud laughPoint hammer row flail swim presenter shock | |
| mocap | `loadMo(names, './mocap')`, `mo(name, t, {t0, from, amp, root, speed})` | 17_06f jaunty walk (front), 17_03s sneak (side), 79_69 happy, 79_70 laugh, 79_71 sad, 79_73 scared … |
| dog2d | `new Dog2D({scene, size, coat, spot, ear, collar})`, `.update({t, walk, amp, wag, chew, tilt, hop, lie, eyes, ball, tongue, flip}, camPos)`, `.hide()` | |

| eras (v9) | `mat(params)` (MeshPhysical), `rbox(w,h,d,r)` bevelled box geometry, `TILE(c1,c2,c3,rep)`, `STRIPES(cols,n,rep)`, `CHECKER(a,b,rep)`, `GOLD()`, `onion()` dome lathe, `archShape()` | pattern materials for every surface |
| eras (v9) | `royalPalace({z, palette})` → `{throne, front, gold, marble, stone, tile}` · `mughalGarden({z1,z2,w})` → `{update(t)}` · `greenField({tentZ, flatW, flatZ, tint})` | old-era sets (brick + red sandstone) |
| eras (v9) | `modernCar(color)` → Group (clearcoat body, glass, chrome rims, lights) · `modernCity({z0, len, cars, night, palette, stop:{z,t0,t1}})` → `{towers, cars, update(t)}` | today's city; `stop` = red light, cars queue at the zebra |
| crowd (v9) | `makeAtlas(variants, frames)`, `new Crowd(atlas, spots, {seed, hitFrac, flip, fog})`, `.update(t, camPos, {mode, bob, march, clashT, visible})`, `grid()`, `blob()`, `new Volley(n).update(t, from, to, t0, T, H, visible)` | see CROWDS_WAR.md |
| flat2d (v9) | bodies `royal sherwani armor tshirt hoodie jacket suit` (+ v8), hats `crown helm turban fedora`, props `spear sword shield bow torch pistol` (`propSpin`), `pants:{col,len}` | see ACTING.md §7 |
| noir/ | `makeGun()` (slide, magazine with rounds), `aimGun(G, pos, target, roll)`, `BackCard` (back-view card), bullet-cam shot | 3D props in close-up |

## Rules of thumb
- Hide every character at the start of `setup()` (golf `hide()` also resets roll/scale/depthTest).
- When a 3D object must line up with a hand: do an extra `update()` with the key pose and read `toWorld(propPt(...))` (golf hook).
- Riders on top of objects: `mesh.material.depthTest = false; mesh.renderOrder = 30` for that shot.
- Seated in a vehicle: `sit: 1` and place the card at the seat's front edge.
- Night: `NIGHT(t)` drives sky, fog, lamps, window glow (`GLASS.emissive`).
- Crowds: hero cards in front, crowd behind; fog the far crowd (`fog`, `fogNear`, `fogFar`) for depth.
- Captions: a plane in front of the camera with an auto-fitted font (kingdom/ `CAPS`), or `captions.ass` from `prep_audio.py`.
- Speed: bigger scenes → more instancing/batching; render on GitHub (20 machines). Local ~6–10 s/frame/worker.

## Audio
- `tools/clean_voice.sh` → `voice_clean.mp3` (-15 LUFS). `tools/prep_audio.py` → words/energy/captions/frames.
- `golf/sfx_cues.json` shows the cue format; `tools/mix_sfx.py` matches files by name, trims long clips (`length`), can take the end of a clip (`'end'`), ducks under the voice.
- Credits: if an SFX is CC BY, tell the user the credit line for the description.

## GitHub workflows
- `app.txt` names the app to render; one render at a time (20 jobs fill the free runners).
- `render.yml`: on push to `main` (web/** or <app>/web/**): 20 jobs × 4 workers, interleaved chunks, joins with captions + `<app>/audio/mix.mp3` (copy `voice_clean.mp3` to `mix.mp3`), commits `videos/<app>_<date>.mp4` to the `renders` branch (artifact download may be blocked by proxies — use the branch).
- `transcribe.yml`: on push of `*/audio/voice_clean.mp3` → `transcripts` branch `<app>_words.json`.
