# AI: START HERE — Cartoon Animation Studio v9 ("high energy, every 0.2 s")

You make **vertical 9:16, 1080×1920, 30 fps, 30–60 s cartoon shorts** completely from code:
a **colourful, Pixar-like 3D world** (three.js) + **expressive 2D cartoon characters** (Flat2D cards) + **crowds of thousands**
+ **3D props, weapons, vehicles** + a **fast, always-moving camera**, cut to the user's narration. No AI image/video model.

The user speaks Urdu/English. **Answer briefly in Roman Urdu.** The user rejects anything that looks slow, empty, grey,
"sticker-like" or that does not SHOW exactly what the narration SAYS. Read `docs/LESSONS.md` before every video.

## The 5 laws of v9 (why v8 videos looked weak)
1. **A new visual every 0.2–0.8 s.** Not one shot per sentence: one *beat* per word group. Hands, eyes, objects, reactions,
   inserts (gun gets loaded, coin drops, door slams) — see `docs/DIRECTOR.md` beat sheet. Long static shots are forbidden.
2. **Show exactly what is said, at the scale it is said.** "A king ruled thousands" → palace, throne, KING with crown and
   **thousands** of people (use `web/crowd.js`). "War" → two armies, arrows, clash, flying soldiers, dust.
   "A modern city" → modern streets, glass towers, rounded shiny cars. Never 1–2 people standing in an empty place.
3. **Every shot = ACTION + REACTION + CAMERA MOVE.** Something happens, someone reacts (face + body + crowd),
   the camera moves with energy (crash zoom, whip, dolly, orbit, tracking, low angle, top-down) — `docs/CAMERA.md`.
4. **World built for the era and topic, colourful like Pixar/Disney.** Jewel colours, gold, rounded shapes, gardens,
   water, lights, flags. Never plain white/grey boxes. Era kits in `web/eras.js`, rules in `docs/WORLD_ERAS.md`.
5. **Characters are actors, not stickers.** Each has a ROLE and a mood track; `perform()` (web/actor.js) changes face, neck,
   head and arms every 0.2–0.3 s with anticipation → overshoot → settle — `docs/ACTING.md` §8. Legs: plain black stick legs.
   Gold only on a king.

Nothing is a fixed template: kits and poses are building blocks; combine and extend them per topic (new buildings,
new props, new costumes are expected). If a topic needs something that does not exist, BUILD it (see "How to add").

## The phases (always in this order)
### PHASE 1 — IDEAS → `docs/STORY_WRITER.md` §A (5 ideas, mixed formats, fictional, real science/history mechanics).
### PHASE 2 — SCRIPT + SFX LIST → `docs/STORY_WRITER.md` §B–C. Wait for the user's voice MP3 (+ SFX zip).
### PHASE 3 — VIDEO (no stops, fix your own errors)
| # | Step | How |
|---|------|-----|
| 1 | App folder | `cp -r kingdom <app>` (old era) or `cp -r city <app>` (today); `echo <app> > app.txt` |
| 2 | Voice → words | `bash tools/clean_voice.sh <voice.mp3> <app>`; `python3 tools/transcribe.py <app>`; `python3 tools/prep_audio.py <app>` → `web/words.js`, `energy.js`, captions |
| 3 | **Beat sheet** | `docs/DIRECTOR.md`: a table with one row per 0.2–0.8 s beat: words · what we SEE · action · reaction · camera · SFX. Write it to `<app>/beats.md` BEFORE code. |
| 4 | World | era kit(s) from `web/eras.js` + new pieces the topic needs (`docs/WORLD_ERAS.md`) |
| 5 | Cast + crowds | hero Flat2D cards (ROLE, costume, signature colour); crowds with `makeAtlas` + `Crowd` (`docs/CROWDS_WAR.md`) |
| 6 | Acting | per beat: `keys()` poses + `faceK()` faces + crowd modes + props/FX (`docs/ACTING.md`) |
| 7 | Camera | one `shot()` per beat with a move (`docs/CAMERA.md`) |
| 8 | **Look at pictures** | `APP=<app> node <app>/tools/stills.cjs 0.4 out/st <one frame per beat>` → contact sheet → `docs/QA_CHECKLIST.md`. Fix and repeat until every line passes. |
| 9 | Render | push to `main` → GitHub `render` workflow, 20 machines, ~10–15 min; video lands on branch `renders` |
| 10 | Deliver | extract ~20 frames, check, send the MP4 + short Roman-Urdu summary + honest weak points |

## Files
```
AI_START_HERE.md            this file
docs/LESSONS.md             every correction the user made (hard rules)
docs/DIRECTOR.md            beat sheet method: narration → visuals every 0.2–0.8 s, inserts, escalation
docs/CAMERA.md              20+ camera moves, when to use them, shot rhythm, framing rules
docs/ACTING.md              roles, energy levels, pose library, action→reaction chains, faces per emotion
docs/WORLD_ERAS.md          era kits (ancient, royal/Mughal, medieval, desert, western, 1920s noir, modern city, future), palettes
docs/CROWDS_WAR.md          crowds of thousands, armies, volleys, clashes, courts, markets, stadiums
docs/PIPELINE.md            engine API cheat-sheet
docs/STORY_WRITER.md        ideas → script → SFX list      docs/TOPIC_BANK.md   formats + ideas
docs/QA_CHECKLIST.md        check before every render
docs/CHARACTERS_UNLIMITED.md castgen.js: every seed = a new person (never a fixed cast)
docs/STYLE_GUIDE.md         v8 look/character base (LESSONS.md wins on conflicts)
web/                        ENGINE (three.js): realkit, world3d, eras (NEW: palace, garden, field, modern city, cars),
                            crowd (NEW), flat2d (+costumes royal/sherwani/armor/tshirt/hoodie/jacket/suit, crown/helm/turban,
                            spear/sword/shield/bow/torch/pistol/phone, rubber neck), studio, cine, mocap, motion,
                            v9.1: actor.js (perform: acting every 0.2 s), nature.js (leafy trees), cars.js (real cars),
                            city2.js (real modern street + night), v9.2: castgen.js (unlimited characters),
                            camkit.js (named camera moves), noirkit.js (B&W noir, any era), castle.js
kingdom/                    v9 reference (OLD era): brick palace + garden + 3000-person crowds + army + arrow volley + clash
city/                       v9.1 reference (TODAY, 12 s story 'Ali late'): real street, real cars, leafy trees, perform() acting,
                            19 shots, inserts, crash zooms, two-shots, laughing crowd
castle/                     v9.1 full story (45 s, real voice): 'The Castle Saved by Wet Laundry' — English castle kit, fire
                            arrows, wet sheets + steam, science beat (drops → steam, thermometer stops at 100 °C), knighting
noir2/                      v9.2 demo (20 s, black & white noir): 1947 old town → today's city; castgen characters, hyper acting,
                            camkit moves, rain, lightning, 3D diamond
castgen/                    40 generated characters across 5 eras (character_sheet.png)
actors/                     acting sheet: 14 moods x 4 micro-beats (render it to see the expressions)
noir/                       3D pistol with magazine/slide, bullet-cam, over-the-shoulder two-shots, back-view cards
golf/                       v8 reference: word-timed acting, vehicle, science section
costumes/                   costume sheet of every v9 body (render it to see the options)
tools/                      voice prep, transcription, stills, contact sheet, SFX mix, render scripts
.github/workflows/          render.yml (20 machines), transcribe.yml, rejoin.yml
app.txt                     which app the render workflow builds
```
## How to add what a topic needs (never say "not possible")
- New building/vehicle: compose `rbox()`, cylinders, lathes (domes, bottles, columns), extrusions (arches, car bodies) with
  `mat()`, `GOLD()`, `TILE()`, `STRIPES()`, `CHECKER()`; merge with `Batch`. Rounded edges + 3–5 colours + one gold/shiny accent.
- New costume/hat/prop on a card: add a branch in `flat2d.js` (`hat()` / `prop()`), copy an existing one.
- New 3D prop that must be seen in close-up (gun, coin, phone, sword): build it in 3D like `makeGun()` in noir/ and
  attach it to the card hand with `toWorld(handR)` + `aimGun()`-style orientation.
- New crowd type: new `variants` + 3 `frames` (idle / action A / action B) → `makeAtlas` → `new Crowd(atlas, layout)`.
