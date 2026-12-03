# STORY WRITER: ideas → script → SFX list (do this BEFORE any code)

## A. Five ideas (Phase 1)
Topic type = **the competitor's kind (Ricks Clips): "a strange event that went hilariously wrong + the real science"**, but 100%
fictional. Read `TOPIC_BANK.md` first (formats, rules, 30 ready ideas, the list of made topics).

Send the user 5 ideas in this shape (Roman Urdu explanation, English title):
```
1. [GUY] The Clockmaker Whose Clock Was Late Every Summer
   Hook: "This clock was perfect… except every summer."  ·  Science: metal expands in heat → longer pendulum → slower
   Funny part: the whole town misses the train and the summer fair; he glues ice to the clock…  ·  Cast: clockmaker, mayor
```
Rules for the 5 ideas:
- **At least 4 different formats** (SHAPE / ONE / GUY / WHY / LEVELS / EXPERIMENT) and **4 different subjects**
  (water, buildings, sea, kitchen, sport, air, the body, the brain…).
- **No repeated pattern.** Not every idea has a pet or animal (an animal appears only when the science needs it, max 1 in 5).
  Not every idea is hero vs rival; a single guy vs the problem is fine.
- **No real target:** no real person, country, army, company, brand, city or year. Just "a guy" with a job, in an invented place
  (Puddlebrook, Grumbleton, the Kingdom of Wobblia…).
- The science must be real and checkable. Never pick a topic that is already made or is one of the competitor's own.
- Recommend one (the one with the most visual chaos + the clearest picture for the explanation). Wait for the user's choice.

## B. Script (Phase 2; the user records it)
130–180 words, 45–60 s. Every sentence must be SHOWABLE. Short sentences, punch words at the end of sentences.
Structure:
1. **Hook (1 line, a weird flash-forward or a claim):** "This clock was perfect. Except every summer." /
   "He filled a brand-new ship… with rocks."
2. **The world (1–2 lines):** "In the town of …, everyone believed …" / "Back in the Kingdom of …, …"
3. **The guy + the problem (2–3 lines):** he is proud or sure of himself → it goes wrong.
4. **It gets worse in 3 steps** (small → silly → total chaos). For LEVELS: each level is one step that fails differently.
5. **The weird fix / twist (1–2 lines):** someone tries the odd thing. "Does he know what he's doing? Not really." (a line he can lip-sync)
6. **It works, spectacularly** (Tom & Jerry beat; whoever laughed gets the comic payback).
7. **"Here's why." / "You see,…" (3 short sentences):** the real science with ONE picture-metaphor the camera can show
   (force = water in a river, pressure = a crowd pushing, resonance = pushing a swing).
8. **Two-line ending:** a dumb reaction + a callback punchline to the hook.

Example of a finished script: `golf/script.txt` (dimples). Use its rhythm, NOT its characters, dog, or jokes.

## C. SFX list (Phase 2; plain names the user downloads and keeps)
20–25 names in story order. Pick them for THIS story. Template:
- 1 music bed (`bgm playful` / `bgm sneaky` / `bgm epic silly`)
- 1–2 ambiences for the places (`harbour waves gulls`, `town square crowd`, `kitchen sizzle`, `night crickets`, `wind mountain`…)
- 3–4 whooshes for camera moves and fast actions (`whoosh soft`, `whoosh fast`, `swish`)
- impacts for every hit and fall (`wood crack`, `metal clang`, `splash big`, `fall thud`, `glass shatter`…)
- 2–3 comedy stings (`sad trombone`, `record scratch`, `boing`, `cartoon slip`, `gulp`)
- 1 crowd reaction (`crowd laugh`, `crowd gasp`, `crowd cheer`)
- 1–2 "science" sounds for the explanation (`magic shimmer`, `bubble pop`, `low rumble`, `tick tock`)
- 1 ending sting (`ending sting`, `ta-da`)
Golf example (for format only): `hammer tink, whoosh soft, shine sparkle, crowd golf clap, sad trombone, fall thud, golf hit, …`.
After the voice exists, write `<app>/sfx_cues.json` with exact times from `web/words.js` (see `golf/sfx_cues.json`;
`[time, dB, length, offset|'end']`).

## D. Voice direction (one line to the user)
Pace ~3.4 words/s, a small pause after the hook and before "Here's why", punch words slightly louder, no music in the voice file.
