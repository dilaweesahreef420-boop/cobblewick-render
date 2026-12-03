CARTOON ANIMATION STUDIO v9 — vertical 9:16 1080x1920 cartoon shorts made 100% by code.

AI / developer: open AI_START_HERE.md first, then docs/LESSONS.md.

Quick test (needs Node 18+, ffmpeg, the npm package "playwright" with Chromium):
  APP=kingdom PAGE=index node kingdom/tools/stills.cjs 0.4 out/st 40,120,300
  APP=city    PAGE=index node city/tools/stills.cjs 0.4 out/st 40,120,250
Render on GitHub: put this folder in a GitHub repo (keep .github/), write the app name to app.txt,
push to main -> workflow "render" (20 machines) -> video in branch "renders" under videos/.

Examples:  kingdom (old era: brick palace, thousands of people, army, arrows, clash)
           city    (today: glass towers, shiny 3D cars, modern crowds, red light)
           noir    (1940s: 3D pistol, loading, bullet-cam, two-shots)
           golf    (v8: word-timed acting with a real voice)
           costumes (every costume body on one sheet), actors (14 moods acting sheet)

DOWNLOAD IN 2 PARTS (each under 30 MB):
  studio_v9_part1_code.zip    engine, docs, tools, examples, workflows, photo textures
  studio_v9_part2_assets.zip  PBR textures (assets/tex) + sky (assets/hdri)
Unzip BOTH into the same place: they fill the same "studio_v9" folder. The examples need part 2 to render.
