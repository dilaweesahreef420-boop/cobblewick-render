# QA CHECKLIST — tick every line on the contact sheet before rendering

Stills: one frame per beat → `APP=<app> PAGE=index node <app>/tools/stills.cjs 0.4 out/st 12,30,...` → `python3 tools/sheet.py out/st out/sheet.jpg`.

## Energy & story
- [ ] A new visual every 0.2–0.8 s; no shot longer than 1.4 s except the peak/reaction (≤ 2 s).
- [ ] Every word group of the narration is SHOWN (compare `beats.md` row by row).
- [ ] Each beat has action + reaction + a camera move; 3+ move types every 10 s; sizes alternate (wide/medium/close).
- [ ] Scale matches the words (thousands = a crowd of thousands, army = armies).

## World
- [ ] Era correct (old = brick/stone/palace/fort/period weapons; today = glass towers, shiny cars, neon, phones).
- [ ] Colourful, no white/grey boxes, textured surfaces, real sky, depth (foreground / action / landmark).
- [ ] Camera not inside/behind walls, domes, poles; no empty frames.

## Characters
- [ ] Costume = era + role on the torso for every hero AND crowd variant; legs plain black sticks; gold only on a king.
- [ ] Every visible character uses `perform()` (face/neck/arms change every 0.2–0.3 s); crowds react.
- [ ] Trees show individual leaves, cars have real shapes (wheels in arches, glass, lights), buildings have real windows/balconies.
- [ ] Faces readable at phone size; the face changes every beat; punch faces crash-zoomed.
- [ ] No side-view-only shots; two-shots: both faces visible and looking at each other.
- [ ] No body part inside objects; feet on the ground; nobody overlaps.
- [ ] Only script characters, male unless asked.

## Props & FX
- [ ] Hero props in 3D where they are the subject; loading/aiming/firing direction correct (straight at the target).
- [ ] Every impact has a visible effect (flash, dust, hat flies, soldiers tossed) + shake + SFX.

## Tech
- [ ] Captions inside the frame, readable, not over faces.
- [ ] No `pageerror` in the stills log.
- [ ] After render: extract ~20 frames from the MP4 and look again before delivering.
