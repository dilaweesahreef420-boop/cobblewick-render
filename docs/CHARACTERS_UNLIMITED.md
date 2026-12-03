# CHARACTERS — unlimited, never the same (web/castgen.js)

The user's rule: **no fixed cast, no repeated faces — every video, every role gets new people.**

```js
import { makeCharacter, makeCast, crowdVariants, fakeName, ROLES } from '../../web/castgen.js';
const o = makeCharacter({ era: 'noir', role: 'detective', seed: 7 });        // change the seed → a new person
const DET = new Flat2D({ ...o, res: 2.2, wide: true, headroom: 420, scene });  // o.name = a fake English name
const crowd = crowdVariants('today', 18, 5);                                   // 18 different people for makeAtlas()
```
- **Eras:** medieval · royal (Mughal court) · noir (1920s–50s) · today · western · ancient · future.
- **Roles** (`ROLES[era]`): medieval king/knight/archer/soldier/villager/worker/baron/monk · royal king/minister/guard/courtier/servant ·
  noir detective/boss/gangster/cop/bartender/newsboy/driver/citizen · today office/student/worker/chef/police/athlete/gamer/shopkeeper/citizen ·
  western sheriff/outlaw/farmer/townsman · ancient pharaoh/worker/soldier/scribe · future pilot/scientist/citizen/robotcop.
- **Varies per seed:** head size and shape (oval/round/long/wide/egg), height and width, 8 skin tones, eye size/spacing/height,
  nose (button/long/round/small), 10 hair styles × natural colours (grey for older men), moustaches (classic, handlebar, pencil, walrus,
  chevron), beards (full, goatee, stubble), glasses, freckles, scars (villains), hat + costume + colours from the era palette, a prop.
- Rules still apply: legs = plain black sticks, gold only for a king, no females unless asked.
- Continuity: copy `skin`, `hair` (and e.g. the hat) to relatives (noir2: the grandson wears grandpa's fedora).
- Override anything: `{ ...makeCharacter(...), coat: '#1a1a22', scar: true, mustache: 'pencil' }`.
- See `castgen/character_sheet.png` (40 generated people, 5 eras).
