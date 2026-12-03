# LESSONS — every correction the user made (hard rules; v9 rules override v8)

## v9 (latest — these were the reasons v8.1 was rejected)
1. **Speed.** A new visual every 0.2–0.8 s. Slow, slow-motion-looking, static or "photo" shots = rejected. Every shot moves.
2. **100 % of the narration is shown.** Every word group has a picture of exactly that thing (`docs/DIRECTOR.md`).
3. **Scale.** "Thousands", "army", "kingdom", "city" means thousands of people, palaces, armies, traffic — never 2 people in an empty place.
4. **No white / grey worlds.** Colourful, Pixar/Disney-like. Old eras use **real red brick, sandstone, stone textures, big high walls**
   (`photoMat('brick')`, `pbr('red_sandstone_wall' | 'sandstone_cracks' | 'rock_face')`). White only as a tiny trim.
5. **Era by topic.** Old topic → old world (bricks, palaces, forts, weapons of that time). Today's topic → today's world
   (glass towers, shiny rounded 3D cars, traffic lights, neon shops, phones). Never mix by accident.
6. **Costumes by era and role (`docs/ACTING.md` §7)** — on the TORSO. Never the same baggy coat on everybody. King `royal` + crown,
   minister `sherwani` + turban, soldier `armor` + helm, modern people `tshirt` / `hoodie` / `jacket` / `suit`.
6b. **Legs are ALWAYS plain black stick legs with small black feet — no trousers, no shoes** (user: 'neeche black tangein, no kapre').
6c. **Gold is worn ONLY by a king.** Everyone else: silver, diamonds, gems, colours (the engine does this by default; never pass gold `trim`).
6d. **Real world quality:** trees with individual visible leaves (`web/nature.js`), cars with real shapes (lofted body, arches, glass,
   rims, tyres, lights — `web/cars.js`), buildings built from architecture (mullions, windows with frames/sills, balconies, shops —
   `web/city2.js`). Never texture-only boxes, cotton-ball trees or box cars.
7. **Characters are actors, not stickers:** use `perform()` (`web/actor.js`) for EVERY visible character: the face, neck, head and
   arms change every 0.2–0.3 s inside a mood (happy, laugh, attitude, angry, shock, scared, sad, think, evil, excited, talk,
   confused, phone, determined). Smile, attitude, anger, laughter, thousands of combinations; crowds react (laugh / shock waves).
8. **No side-view-only shots.** Front 3/4, over-the-shoulder, back view walking away. Two-shots: both characters LOOK AT each other.
9. **Props that matter are real 3D** (gun with magazine and rounds, bullet, sword, car) and are shown in inserts: e.g. load the
   bullets with the camera on the gun + hand + bullets, then spin, then fire with the gun pointing straight at the target.
10. **Cause → effect must be visible:** the bullet flies to the target and hits the hat, the hat flies, the rival runs.
    One bullet when the story says one.
11. **Camera never inside or behind walls, domes, poles**; nothing between lens and subject.
12. **Captions fit** inside the frame (auto-fit font), never cut.
13. Nothing is a fixed system: if a topic needs a new place, costume, vehicle or weapon, build it.

13b. **No fixed characters.** Generate new people for every video/role with `castgen.js` (seeds); keep a face only when the story
   needs continuity (same hero across scenes, family resemblance).
13c. **More energy than real life:** perform() hyper layer (takes, marks, steam, sweat) + a camkit move on every beat.
13d. **Noir = black & white for the whole video**, history and today alike. Never switch to colour in the middle.

## Content (from v8, still valid)
14. **Fiction only.** No real people, brands, countries, years. A fictional "guy" in a fictional place; only the science/mechanics are real.
15. **No repeated pattern** across ideas (rotate the formats in `TOPIC_BANK.md`).
16. **Only the user's voice and the user's SFX** (or SFX synthesized in code). Never clone a voice.
17. **Cast = who the script needs.** **No female characters** unless the user asks.
18. No trousers (see 6b) unless the user explicitly asks; hats only when the role needs one.

## Production
19. Check stills of every beat before rendering (contact sheet) and fix everything first.
20. Render on GitHub (20 machines). Honest ETAs; the user hates waiting — work on the next thing while it renders.
21. SFX under the voice (ducking), final loudness about -14 LUFS.
