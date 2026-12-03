# STYLE GUIDE (v8 base, updated for v9 — where this file and LESSONS.md disagree, LESSONS.md wins)


## 1. World (real-looking 3D)
- Build every place with `web/world3d.js` + `realkit.js`. Use **photo materials** (`photoMat('brick'|'wood'|'grass')`), PBR textures (`pbr('aerial_grass_rock')`),
  procedural textured materials (`texMat('tiles'|'siding'|'plaster'|'cobble'|'planks'|'wallpaper'|'panel'|'leaves'|'fabric')`) — never plain `std(color)` boxes for anything big.
- Day sky = the real HDRI (`sky('kloofendal_48d_partly_cloudy_puresky')` + `makeSky()`); night = painted dome + stars + moon (automatic when `look(t)` says night).
- Ground = `terrain(1600, 240, flatK, pbr(...))` (hills roll outside the play areas, flat where people stand).
- Trees = `forest([[x, z, scale, kind, seed, y]], ['round','pine','blossom','bush'])` (instanced, leaf clusters, cast shadows).
- Detail every set: grass tufts (`grass()`), flowers, fences, hedges, benches, lamp posts, pots, signs, bunting. 2–4 "life" elements per shot (flags waving, particles, birds…).
- Buildings: `house(B, x, z, ry, {w, d, h, wall, roof, kind, shutter, door, steep, dormer, porch})`. Vehicles: build real shells (see `golfCartHQ()`: extruded side profile with wheel arches, bevelled seats, struts, chrome).
- Merge static geometry with `Batch` (`B.add(...)` then `B.flush()`), instance repeated things (`InstancedMesh`) — keeps render time low.
- Grade: `makeComposer({ sat: 1.3, con: 1.12, bloom: 0.1 })`, exposure 0.8 day. Rich, clean colours; no milky haze.

## 2. Cast (flat 2D stick characters, the reference style)
- Big round head with ears, small torso card, thick black stick legs (v9: era pants allowed — `pants:{col, len:'long'|'ankle'}`), thick black arms with round dark hands.
- `new Flat2D({ body:'polo', coat, pattern:'argyle'|'plaid'|'stripes', sleeves:true, hair, hairStyle:'quiff'|'swept'|'curly'|'spiky'|'messy'|'side', glasses, mustache, size:1.95, wide:true, headroom:400, scene })`
- **Costume = era + role** (v9 bodies: `royal`, `sherwani`, `armor`, `tshirt`, `hoodie`, `jacket`, `suit`, plus `polo`, `vest`, `coat`, `dress` — see ACTING.md §7). Hats (`crown`, `turban`, `helm`, `fedora`…) only when the role needs one. **Male cast** unless the user asks otherwise. Only the characters the script needs.
- Hero and rival must be instantly different (colour, silhouette, hair). Give each a signature colour that repeats in their props (Gus = pink: pink cart, pink bag).

## 3. Faces & acting (the reason people watch)
- Call `installActing()` once: every expression change becomes a smooth in-between + a springy squash/stretch of the head and an eye pop.
- **Pose keys** with overshoot: `keys(t, [[time, {armL:[shoulder,elbow], armR, lean, tilt, bend, hop, squash, kneel, side, turn, sit}, dur, 'back'|'in'|'out'|'io'], ...])`
  — a new pose on every important word; anticipation before big moves (wind-up), impact frames (squash 0.1), follow-through (hat/hair lag automatic).
- **Faces**: `faceK(t, [[time, {eyes:'lid'|'stare'|'squeeze'|'happy'|'tiny'|'wide'|'closed', lid, lidL, lidR, lidTilt, squint, look:[x,y], brow, browL, browR, mouth:'psycho'|'grin'|'laugh'|'talk'|'smallO'|'scream'|'smirk1'|'wobble'|'flat'|'frown'|'bigsmile'}], ...])`
  or names: neutral happy grin laugh proud smug sideeye suspicious evil scheming angry grumpy shock scared panic confused worried sad bored idea awe sleepy deadpan dreamy determined.
- **Voice accents** for the leads (automatic once wrapped, see golf): `const ACC = makeAccents(WORDS, ENERGY)` and wrap `update()` with `withAccent()` — every stressed narration word gives head tilt / brow pop / hop / hat bounce, alternating.
- **Lip sync** a narrated line the character "says": `face: { eyes:'lid', mouth: lip(t), lip:true, brow: 1 }` with `const lip = makeLip(ENERGY)`.
- **Profile shots** (v9: only as a quick insert ≤ 0.4 s, never a whole scene — the user rejects side views): `side: 1, turn: 1` (faces right) or `turn: -1` (left) → one eye, mouth on the edge, narrow body. Whip to camera with a key to `side: 0, turn: 0` on the punch word.
- Extras: `tears`, `sweat`, `steam`, `blush`, `lines` (speed lines), `whoosh` arcs, `prop:'club'|'hammer'|'rag'|'gball'|'sack'|'wallet'|'trophy'|'lantern'|...`, `grip:'L'|true` for two-handed props, `propBack/propFront`.
- Crowds: every person a different reaction + timing (see golf `CROWD` block: cheer / wave / thumbsUp / laughPoint / clap / facepalm…).
- Mocap clips (CMU) for walks and big emotions: `mo('17_06f', t, {t0, from, amp, root:0})` etc.

## 4. Camera
- `CINE.shot(t0, t1, { rig:'push', at:()=>target, size: frame height m, az, el, fov, push: 1.1–1.3, drift:[x,y], zoomK:[[t, 1.3–1.7, 0.1]] })`
- `rig:'pov', from:(t)=>pos, at:(t)=>target` for drones, fly-overs, chases, overheads.
- Framing: close-up `size` 1.6–1.9 for faces, medium 2.5–3.6, wide 4.5–8, establishing drone 20–40 m high.
- Per video include: an establishing drone, an overhead, 2–3 crash-zooms on punch faces, 1–3 profile shots, an aerial/chase for any flying object, a pull-back reveal.
- Camera targets must be computed from time (not from matrices of the previous frame) — see `flowW()` in golf.

## 5. Explanation section
Show the science literally with big clear 3D shapes + one metaphor object (golf: flow lines, swirling wake, a striped parachute that grows/shrinks), characters riding the objects and reacting. Keep it as funny as the story part.
