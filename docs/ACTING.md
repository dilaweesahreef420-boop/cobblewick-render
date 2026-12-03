# ACTING — roles, energy, poses, action → reaction

## 1. Roles (decide before posing)
Every character in a video has a ROLE that drives how it moves and what it wears:
| Role | Body language | Face default | Signature |
|---|---|---|---|
| King / boss / villain | chest out, slow big gestures, sits wide, points down at people | smirk, half-lids, one brow up | crown/fedora, gold, red |
| Hero | forward lean, quick, determined | determined, focused eyes | one bright colour |
| Sidekick / fool | bouncy, over-reacts, loses things | big smile, shock | odd hat/prop |
| Soldier | stiff, in rhythm, weapon always held | stern | helmet, spear/sword |
| Crowd / people | react in waves, never all the same | varied | era clothes |
| Expert / scientist | precise hand gestures, points at objects | curious, idea face | glasses, coat |

## 2. Energy levels (pick per beat; the video climbs)
0 calm (breathing, blink) · 1 talk (head tilts, hand gestures) · 2 alert (lean, eyes wide, stops) · 3 action (run, throw,
draw, hit; squash/stretch) · 4 explosive (jump, scream, crash; camera shake). The hook starts at 3–4; the peak is 4.

## 3. Pose craft (Flat2D `keys()`)
Every action = **anticipation** (opposite direction, 0.1–0.2 s) → **action** (0.05–0.12 s, ease 'in') → **overshoot**
('back' ease) → **settle**. Use `hop`, `squash`, `lean`, `tilt`, `bend`, `kneel`, `sit`, arms `[shoulder, elbow]`.
Pose ideas: pointing `armR:[92,-4]` · fist slam `armR:[150,-40]`→`[92,-4]` + squash · arms up cheer `[150,20]` ·
bow `lean:26, bend:34` · hands on hips `[40,-120]` · facepalm `[150,-150]` · shrug `[60,-110]` · crossed arms (roles.js
`crossArms`) · sword raise `[160,10]` + prop sword · aim `[92,-4]` + prop pistol/bow · cower `kneel:0.4` + arms up.
Walks: mocap `mo('17_06f')` (jaunty), `mo('17_03')` (stealth); swagger = custom (noir/ `swag()`); runs: speed up a walk.

## 4. Faces (`faceK` keys)
Change the face on every beat. Map: anger `{eyes:'stare', mouth:'scream', brow:-1}` · menace `{eyes:'lid', lid:0.4, mouth:'psycho', brow:-0.9}` ·
smug `{eyes:'lid', lid:0.5, mouth:'smirk1', browL:0.7, browR:-0.6}` · shock `{eyes:'tiny', mouth:'scream', brow:1.4}` ·
fear `{eyes:'wide', mouth:'grimace', brow:1.2}` + `sweat:true` · joy `{eyes:'happy', mouth:'laugh'}` · thinking `{eyes:'lid', look:[0.6,-0.6], mouth:'smallO'}` ·
crying `tears:true`. Eyes look at whoever acts (`look:[x,y]`).

## 5. Action → reaction chains (always pair them)
| Action | Reaction (≤ 0.3 s later) |
|---|---|
| King slams the throne | courtiers flinch / bow (crowd `mode:2`), camera shake |
| Hero fires | target's hat flies, target shocked, drops weapon, runs |
| Arrows launched | enemy raises shields (mode 2), some fall |
| Joke / fail | sidekick laughs, boss facepalms |
| Big reveal | crowd gasps (mode 1 arms up), crash zoom on the hero |
Crowds react in **waves** (row by row delay) and with variety (different variants and phases).

## 6. Props in hands
Small props on the card (`prop: 'sword'|'spear'|'shield'|'bow'|'torch'|'pistol'|...`). If a prop is the subject of an insert or
must look real, build it in 3D (noir/ `makeGun()`: slide that racks, magazine with rounds) and attach to `toWorld(handR)`.

## 7. Costumes (era + role) — `new Flat2D({ body, ... })`
| body | Look | Options | Use for |
|---|---|---|---|
| `royal` | long robe + cape + ermine collar + gold epaulettes + sash (KING ONLY) | `coat`, `cape`, `sash`, `trim` | king, emperor, sultan (+ `hat:'crown'`) |
| `sherwani` | long fitted coat, silver placket with diamonds, mandarin collar | `coat`, `sash`, `trim` | minister, courtier, noble, groom (+ `hat:'turban'`) |
| `armor` | tunic skirt + steel breastplate with ridge & rivets, pauldrons, belt | `coat` (tunic), `steel`, `emblem` | soldier, guard, general, knight (+ `hat:'helm'`, `prop:'spear'|'sword'|'shield'|'bow'`) |
| `tshirt` | modern tee with a print | `coat`, `print`, `printCol` | today's young people, students, crowds |
| `hoodie` | hood, kangaroo pocket, strings | `coat` | today: gamer, student, hacker |
| `jacket` | open jacket over a shirt | `coat`, `shirt` | today: reporter, driver, detective |
| `suit` | lapels, tie, pocket square | `coat`, `tie`, `pocketSq`, `shirt` | boss, businessman, presenter, 1940s mafia (+ `hat:'fedora'`) |
| `polo` / `vest` / `coat` / `dress` | v8 bodies | `pattern`, `sleeves`… | sport, casual, chef/doctor coats |
Legs: ALWAYS plain black stick legs (no `pants`, no `shoes`). Gold only on a king (`royal`); `sherwani`/`armor` trims are silver
with diamonds by default. Old crowds: mix colours of the same era body (courtiers all `sherwani`, soldiers all `armor`). Modern crowds: `tshirt`/`hoodie`/`jacket`/`suit` mix, long pants in 4 colours.
New era (Egypt, Rome, cowboy, astronaut): add a new `body` branch in `flat2d.js` next to `armor` using the `fit()` silhouette helper.

## 8. perform(): automatic high-energy acting (use it for every character)
```js
import { perform } from '../../web/actor.js';
const TR = [[0, 'scared'], [1.3, 'determined'], [2.7, 'angry'], [3.4, 'phone'], [3.8, 'shock', { gestures: ['phoneEar'] }], [7.4, 'attitude', { gestures: ['fixTie', 'pointCool'] }]];
ALI.update({ ...perform(t, TR, 7), prop: t > 3.4 && t < 5 ? 'phone' : null, propHand: 'R', propFront: true }, camPos);
```
- Moods: happy, laugh, attitude, angry, shock, scared, sad, think, evil, excited, talk, confused, phone, determined.
- Inside a mood a new micro-beat every ~0.26 s (`rate`): a different face from the family (40+ faces incl. cool, wink, cheeky,
  rage, yell, gasp, horror, joy, giggle, nervous, doubt, plotting, pout, sob, dizzy, eager, focused + all FACES), head tilt/turn,
  rubber NECK stretch (`neck`, big on shock), head shift, lean, hop, squash pop and head lag on every beat.
- Gestures (switch every 2 beats): thumbsUp wave cheer clap openArms hipsHappy bellyLaugh pointLaugh slapKnee crossArms hips fixTie
  pointCool leanBack shrugCool fistShake stabPoint fists stomp armsWide handsUp cheeks recoil cower shield biteNails slump headHand
  chin scratchHead fingerUp rubHands fingerTent fistPump jumpJack explainL explainR countFinger shrug pointAhead phoneEar.
- Options: `{ gestures:[...], faces:[...], rate, energy, hold, talk, look, pose }`.
- Walking/running: take the legs from mocap and keep perform's face/neck: `{ ...perform(...), legL: m.legL, legR: m.legR }`.
- Camera shot functions receive the GLOBAL time t (use `t - t0` for moves inside a shot).
- See `actors/acting_sheet.png` (14 moods x 4 beats) and `city/web/main.js` (a whole story acted this way).

## 9. v9.2 HYPER energy (default now)
`perform()` runs at energy 1.3 with a beat every ~0.22 s. On every mood change it does a **take**: squash → stretch pop, a hop,
speed lines and a mark (`!` shock/excited/victory, `?` confused/think, `#` angry). Between beats the head keeps moving.
Mood FX are automatic: anger steam, fear sweat, tears when crying, laugh shake. New moods: **cool** (tip hat, lean back), **menace**,
**sneaky** (crouch, tiptoe, sweat), **victory** (fist pump, jumps), **cry**, **run** (arm pump + speed lines).
New gestures: tipHat, crouch, tiptoe, aimGun, runA/runB. Calm scenes: pass `{ energy: 0.6 }`.
