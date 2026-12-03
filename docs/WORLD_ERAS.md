# WORLD & ERAS — colourful, Pixar-like, built for the time and place

## Look rules (all eras)
- **Pixar/Disney richness:** saturated jewel colours, a clear 3–5 colour palette per place, one shiny accent (gold, chrome,
  glass), rounded/bevelled shapes (`rbox`), layered silhouettes (base → middle → roof → ornaments), life everywhere
  (water, fountains, flags, lanterns, smoke, birds, leaves, people).
- **Old eras = real red brick, red sandstone, stone textures and BIG high walls** (`photoMat('brick')`, `pbr('red_sandstone_wall'|'sandstone_cracks'|'rock_face'|'dry_ground_01'|'gravel_floor_02')`, `boxUV()` for world-scale UVs). **White is banned** except tiny trims.
- **Never** plain white/grey boxes, empty floors, single-colour walls, flat lighting. Every big surface gets a pattern or
  texture (`TILE`, `STRIPES`, `CHECKER`, `texMat('brick'|'plaster'|'planks'|'cobble'|'tiles')`, photo textures).
- **Light:** golden hour by default (warm sun from the side, cool sky fill, bloom 0.15–0.2, saturation 1.35–1.45).
  Night: warm lamps + blue moonlight + wet reflections. Mood changes = light changes.
- **Depth:** foreground props, middle action, background landmarks (mountains, skyline, domes), atmospheric haze.

## Era kits (web/eras.js — extend, don't repeat)
| Era / place | Hero pieces | Palette | Costumes & props | Status |
|---|---|---|---|---|
| Royal / Mughal / Persian court | `royalPalace()` (brick + red sandstone walls, tile friezes, gold onion domes, chhatris, striped minarets, throne + shamiana), `mughalGarden()` (checker floor, water channel, fountains, cypress, flowers, lanterns) | brick red, sandstone #f0c890, turquoise #18a8b8, lapis #1a4a9a, gold | `royal`+crown, `sherwani`+turban, `armor`+helm; swords, spears, shields, banners | built |
| Battlefield (any old era) | `greenField()` (green hills, trees, blue mountains, striped tents), crowds + `Volley` | greens, sky blue, army colours | `armor` + helm, spear, sword, shield, bow, torch | built |
| City walls / fort | `cityWall()` in kingdom/ (18 m brick walls, merlons, round brick towers, gold caps) | brick + sandstone cap + tile band | archers, guards | built (example) |
| 1920s–40s noir city | noir/ (wet street, lamps, brick houses, 1940s sedan) | B&W or deep blue + amber | fedora, suit, pistol (3D) | built (example) |
| Golf / village / small town | golf/ (houses with porches, trees, cart) | greens, pastel houses | polo, club | built (example) |
| Ancient Egypt | sand dunes, pyramids (stepped + smooth), obelisks, temples with columns and hieroglyph bands | sand, turquoise, gold, terracotta | kilt, collar, headdress, staff | TO BUILD (follow royalPalace style) |
| Medieval Europe (English) | `englishCastle()` in `web/castle.js`: honey ashlar stone, gatehouse + round towers with blue/red cone roofs, oak gate, curtain walls + merlons, keep, banners, moat + bridge; plus `Fire`, `FireVolley`, `laundry` (wet sheets), `thermometer` | honey stone, slate blue, heraldic red/blue | `royal`+crown (king), `armor`+helm, `vest` (townsfolk), bows, swords | **built (castle/ example)** |
| Wild West | wooden saloon street, desert rocks, cacti | warm orange, teal sky | cowboy hat, revolver, horse (card) | TO BUILD |
| **Modern city (today)** | glass curtain-wall towers, brick/stucco/stone blocks with real windows + balconies, shops, leafy street trees, real cars, traffic lights | teal/coral/brick + glass blue | `tshirt`, `hoodie`, `jacket`, `suit` (black stick legs), phone | **built (v9.1)**: `realCity()` in `web/city2.js` + `realCar()` in `web/cars.js` (city/ example) |
| Future / space | white curved architecture, holograms, ships | white, cyan, magenta glow | suits with lights | TO BUILD |
When a topic's era is "TO BUILD", build it first (30–60 min) as a new function in `web/eras.js` with the same quality bar,
check it with stills, then make the video.

## Vehicles
Modern cars must look high-end: smooth extruded side profile with bevel, wheel arches, separate glass (physical, tinted),
chrome trims, lights (emissive), rubber tyres with rims, a clearcoat paint (`MeshPhysicalMaterial({clearcoat:1})`).
Never a box with wheels.

## v9.1 kits (use these, not the old box versions)
- **Trees:** `leafyTrees([[x, z, scale, kind, seed, y]])` from `web/nature.js`. Kinds: oak, maple, autumn, blossom, cypress, palm.
  Branching trunk + thousands of individual leaves (each a real leaf shape with midrib and veins). Never the old blob `forest()`
  for close shots.
- **Cars:** `realCar(color, { type: 'sedan'|'suv'|'hatch'|'taxi'|'sports', lights })` from `web/cars.js`: lofted body with hood
  slope, wheel-arch cut-outs, glass greenhouse with pillars, chrome belt line, door seams, handles, mirrors, grille, head/tail
  lights, 5-spoke alloys, brake discs + calipers, treaded tyres. `car.userData.spin(distance)` rolls the wheels.
- **Modern street:** `realCity({ z0, len, cars, parked, stop: { z, t0, t1, green } })` from `web/city2.js`; `.update(t)` moves cars,
  switches the lights and queues cars at the red light.

## NOIR for any era (web/noirkit.js, v9.2) — ALWAYS black & white
User rule: a noir video stays **black & white from the first to the last frame**, also when the story jumps to today.
- **History (1920s–50s):** `oldNoirStreet({ x, z0, len, lights })` (wet cobbles, brick/plaster houses, gas lamps with light pools), `sedan40s()`.
- **Today:** `realCity({ night: true, lampLights })` (lit windows, glowing shop signs, wet asphalt, lamp light pools), `realCar()`.
- Both: `rain()` (follows the camera), `lightning(t, [times])` → `composer.grade.uniforms.uFlash`, `gem()` (3D diamond with glow), `wet(material)`.
- Every frame: `applyNoir(composer, SKY, camPos, 'bw')`. (`NOIR.sepia` / `NOIR.neon` only if the user asks for colour.)
