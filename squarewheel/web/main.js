// SQUARE WHEEL (Studio v9.3, 47.1 s): "The Square Wheel Experiment" — Cobblewick market town. Pim sells square wheels (bouncy chaos: bread flies,
// apples rain, the mayor loses his hat, lunch and dignity), the mob chases him to the pond, he digs the road into inverted-catenary arches and the
// square wheel glides; science stage shows axle height (round = level, square = bobs, square on arches = level). Cut on the narration words (beats.md).
import * as THREE from 'three';
import { scene, cam, sun, hemi, V, sky, ready, makeComposer, mesh, Burst, std } from '../../web/realkit.js';
import { Cine } from '../../web/cine.js';
import { Flat2D } from '../../web/flat2d.js';
import { loadMo, mo } from '../../web/mocap.js';
import { clamp, lerp } from '../../web/motion.js';
import { installActing, makeSky, dynamicCam, makeRenderer, makeAccents, withAccent } from '../../web/studio.js';
import { WORDS } from './words.js';
import { ENERGY } from './energy.js';
import { makeAtlas, Crowd, blob, mulberry } from '../../web/crowd.js';
import { crowdVariants } from '../../web/castgen.js';
import { perform } from '../../web/actor.js';
import { plain } from '../../web/world3d.js';
import { cobblewick, scienceStage, makeCart, Flyers, HILL, textPlane } from '../../web/market.js';
export const DURATION = 47.15;
installActing();
const ACC = makeAccents(WORDS, ENERGY);   // narration-driven accents: hop / tilt / squash on every stressed word
const WT = WORDS.map((w) => w[1]); const PU = (t) => { let v = 0; for (let i = WT.length - 1; i >= 0; i--) if (WT[i] <= t) { v = Math.exp(-(t - WT[i]) / 0.13); break; } return v; };   // 1 at every word onset, decays fast
const u = (t, a, b) => clamp((t - a) / (b - a), 0, 1), ez = (x) => x * x * (3 - 2 * x), r0 = mulberry(11);
// ---------------- cast ----------------
const C = { size: 1.95, res: 2.2, wide: true, headroom: 420, scene };
const PIM = new Flat2D({ ...C, body: 'vest', coat: '#15b0c8', hairStyle: 'curly', hair: '#d8602a', mustache: 'handlebar', glasses: 'round', seed: 4, size: 1.9 });
const BAKER = new Flat2D({ ...C, body: 'vest', coat: '#eceef4', hat: 'chef', hatCol: '#f4f4f4', hair: '#4a3020', mustache: true, width: 1.3, seed: 9, size: 1.9 });
const FRUIT = new Flat2D({ ...C, body: 'overalls', coat: '#2f9a3a', hat: 'flat', hatCol: '#d8b050', hair: '#2a1d16', mustache: 'pencil', seed: 13, size: 1.9 });
const MAYOR = new Flat2D({ ...C, body: 'suit', coat: '#a8182a', tie: '#f2c63a', hat: 'top', hatCol: '#1a1a22', hair: '#5a4a3a', mustache: 'handlebar', width: 1.45, seed: 17, size: 1.95 });
const CAST = [PIM, BAKER, FRUIT, MAYOR];
// ---------------- analytic motion (camera needs these before setup runs) ----------------
const xH = (t) => -8 + 7 * t, zH = 0.6;
const xB = (t) => t < 6.4 ? -17 + 5.4 * (t - 4.32) : t < 11.45 ? 9.6 : t < 13.9 ? 9.6 + 5.5 * (t - 11.45) : 9.5 + 3 * (t - 41.87);
const xF = (t) => t < 6.4 ? xB(t) - 6.2 : t < 14.4 ? 6.0 : t < 17 ? 6.0 + 6.5 * (t - 14.4) : 13.5 + 3 * (t - 41.87);
const xM = (t) => { const s = Math.max(0, t - 16.7); return 56 - 4 * s - 1.7 * s * s; };
const xP = (t) => 11 + 4.6 * (t - 28.0);
const pimRun = (t) => -34 - 13 * u(t, 20.45, 21.64);
const pimDig = (t) => 8 + 13 * ez(u(t, 25.4, 27.7));
const mayorHatStart = () => V(xM(18.82) + 0.2, HILL(xM(18.82)) + 3.0, 0);
let A;   // world anchors
const hatPos = (t) => { const k = u(t, 18.82, 21.0), s = mayorHatStart(), e = A ? A.hatTop : V(4, 9.5, -8.4); const p = s.clone().lerp(e, k); p.y += 7 * 4 * k * (1 - k); return p; };
// stage (science)
const SZ = -120, keyl = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const SQK = [[33.97, -8], [36.9, 0], [37.22, 2], [37.5, 4], [37.9, 6], [37.95, 6]];
const sMode = (t) => t < 33.97 ? 'rd' : t < 37.94 ? 'sq' : 'arch';
const sX = (t) => t < 30.54 ? -3 : t < 33.97 ? lerp(-9, 7, u(t, 30.54, 33.9)) : t < 37.94 ? keyl(SQK, t) : lerp(-8, 7, u(t, 37.94, 41.87));
// ---------------- world ----------------
let BULB, COINS, TRACE, CART, DANCE, REACT, MOB, LOAF, APPLE, PIE, BAG, CHEESE, HAT, STAGE, SHOV, ROADSIGN, DUST = [], CONF, SAW, DIRT, SPL;
const tint = (b, hex) => b.ps.forEach((p) => p.m.material.color.setHex(hex));
function build() {
  A = cobblewick(); window.__A = A; window.__M = MAYOR;
  // lightbulb over Pim ("inventor"), flying coins ("bought", "sells"), axle trace for the glide in town
  BULB = new THREE.Group(); BULB.add(mesh(new THREE.SphereGeometry(0.24, 14, 10), std('#ffe85a', { e: 0xffd21e, ei: 1.4, r: 0.2 }), 0, 0.3, 0, false), mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 10), plain('#8a8a96', { m: 0.7, r: 0.4 }), 0, 0.06, 0, false)); for (let i = 0; i < 8; i++) { const r = mesh(new THREE.BoxGeometry(0.05, 0.22, 0.02), std('#ffe85a', { e: 0xffd21e, ei: 1.2 }), 0, 0, 0, false); const a = i / 8 * Math.PI * 2; r.position.set(Math.cos(a) * 0.5, 0.3 + Math.sin(a) * 0.5, 0); r.rotation.z = a - Math.PI / 2; BULB.add(r); } BULB.visible = false; scene.add(BULB);
  COINS = [0, 1, 2, 3].map(() => { const c = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), std('#ffcf3a', { e: 0xffa81e, ei: 0.5, m: 0.8, r: 0.25 }), 0, 0, 0, false); c.rotation.x = Math.PI / 2; c.visible = false; scene.add(c); return c; });
  TRACE = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), std('#ff2a5a', { e: 0xff2a5a, ei: 0.8 }), 120); TRACE.frustumCulled = false; scene.add(TRACE); STAGE = scienceStage();
  CART = { hook: makeCart({ color: '#6aa8e8', trim: '#f2c63a' }), baker: makeCart({ cargo: 'bread', color: '#d8884a', trim: '#2a8ad8' }), fruit: makeCart({ cargo: 'apples', color: '#d8a04a', trim: '#e84a2a' }), mayor: makeCart({ cargo: 'seat', color: '#c86a3a', trim: '#2a8ad8' }), pim: makeCart({ color: '#58c8a8', trim: '#e86a2a' }) };
  // crowds
  const vars = crowdVariants('medieval', 14, 3, ['villager', 'worker']).map((v) => ({ ...v, prop: null, hat: v.hat === 'cap' ? 'flat' : v.hat, hairStyle: v.hairStyle === 'bald' ? 'bangs' : v.hairStyle }));
  const IDLE = { armL: [16, -32], armR: [20, 10] }, DA = { armL: [150, 20], armR: [40, -120], face: { eyes: 'happy', mouth: 'laugh' }, hop: 12 }, DB = { armL: [40, -120], armR: [150, 20], face: { eyes: 'happy', mouth: 'laugh' }, hop: 6 };
  const SH = { armL: [60, -110], armR: [60, -110], face: { eyes: 'wide', mouth: 'smallO', brow: 1.2 } }, CV = { armL: [130, -150], armR: [130, -150], face: { eyes: 'tiny', mouth: 'scream', brow: 1.4 } };
  const spots = [...blob(-8, 6.0, 27, 1.9, 100, 5).map((p) => (p.x > -1 && p.x < 22 ? { ...p, z: 6.7 + (p.z - 4.1) * 0.33 } : p)), ...blob(-8, -3.4, 27, 1.0, 50, 6).filter((p) => !(p.x > 1.5 && p.x < 23))]; const fog = { fog: 0xcfe2f0, fogNear: 60, fogFar: 300 };
  DANCE = new Crowd(makeAtlas(vars, [IDLE, DA, DB]), spots, { seed: 3, ...fog }); REACT = new Crowd(makeAtlas(vars, [IDLE, SH, CV]), spots, { seed: 3, ...fog });
  const mv = crowdVariants('medieval', 10, 9, ['villager', 'worker']).map((v, i) => ({ ...v, prop: ['hammer', 'bucket', 'sledge', null][i % 4], hat: v.hat === 'cap' ? 'flat' : v.hat, hairStyle: v.hairStyle === 'bald' ? 'bangs' : v.hairStyle }));
  const AN = { eyes: 'stare', mouth: 'scream', brow: -1.1 };
  MOB = new Crowd(makeAtlas(mv, [{ armL: [16, -32], armR: [155, 20], face: AN }, { armL: [150, 20], armR: [160, 10], face: AN }, { armL: [130, -20], armR: [155, 20], face: AN }]), blob(0, 0, 6.5, 3.4, 56, 7), { seed: 7, ...fog });
  // flying things
  LOAF = new Flyers(new THREE.SphereGeometry(1, 12, 8), plain('#d89a4a', { r: 0.7 }), 14, [0.34, 0.16, 0.19]); APPLE = new Flyers(new THREE.SphereGeometry(0.11, 10, 8), plain('#d8281e', { r: 0.35 }), 220, [1.7, 1.7, 1.7]);
  PIE = new Flyers(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14), plain('#d8a040', { r: 0.6 }), 1, [1.8, 1.8, 1.8]); BAG = new Flyers(new THREE.SphereGeometry(1, 10, 8), plain('#e0b060', { r: 0.7 }), 1, [0.95, 0.22, 0.22]); CHEESE = new Flyers(new THREE.ConeGeometry(0.24, 0.3, 4), plain('#f2d02a', { r: 0.5 }), 1, [2.0, 2.0, 2.0]);
  for (let i = 0; i < 14; i++) { const t0 = 12.3 + i * 0.04, k = i % 4; LOAF.set(i, { t0, o: [xB(t0) + (k - 1.5) * 0.3, 1.05 + (i % 3) * 0.12, 0.9 + ((i % 3) - 1) * 0.3], v: [4.8 + (i % 5) * 0.5, 6 + (i % 4) * 1.1, ((i * 7) % 5 - 2) * 0.8], spin: [4 + i % 3, 2, 3] }); }
  const ra = mulberry(77); for (let i = 0; i < 220; i++) { if (i < 26) { const t0 = 14.55 + i * 0.03; APPLE.set(i, { t0, o: [xF(t0) + ((i % 5) - 2) * 0.3, 1.05 + (i % 3) * 0.1, -1 + ((i % 3) - 1) * 0.3], v: [5 + ra() * 3, 8 + ra() * 5, (ra() - 0.5) * 5], spin: [5, 4, 3] }); } else { const near = i >= 150, t0 = near ? 14.95 + ra() * 0.6 : 15.1 + ra() * 0.9; APPLE.set(i, { t0, o: near ? [-2 + ra() * 10, 5 + ra() * 5, -1 + ra() * 4] : [-12 + ra() * 34, 8 + ra() * 8, -3 + ra() * 9], v: [0, -1, 0], spin: [4, 3, 2] }); } }
  PIE.set(0, { t0: 19.33, o: [xM(19.33), HILL(xM(19.33)) + 1.8, 0], v: [-9, 4.5, 1.5], gy: 0.3, spin: [3, 5, 2] }); BAG.set(0, { t0: 19.36, o: [xM(19.36), HILL(xM(19.36)) + 1.8, 0], v: [-10, 5.5, -1.2], gy: 0.3, spin: [2, 6, 3] }); CHEESE.set(0, { t0: 19.4, o: [xM(19.4), HILL(xM(19.4)) + 1.8, 0], v: [-8, 6.5, 0.4], gy: 0.3, spin: [5, 2, 4] });
  HAT = new THREE.Group(); HAT.add(mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.36, 16), plain('#1a1a22', { r: 0.4 }), 0, 0.2, 0), mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 20), plain('#1a1a22', { r: 0.4 }), 0, 0, 0), mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.08, 16), plain('#c8282a'), 0, 0.08, 0)); HAT.scale.setScalar(2.8); scene.add(HAT); HAT.visible = false;
  // shovel leaning on the dock post (until Pim grabs it) and the BUMPY ROADS sign
  SHOV = new THREE.Group(); SHOV.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), plain('#a8743e'), 0, 0.75, 0), mesh(new THREE.BoxGeometry(0.34, 0.4, 0.04), plain('#c4ccd4', { m: 0.6, r: 0.3 }), 0, 0.05, 0)); SHOV.position.set(-56.2, 0.5, 7.7); SHOV.rotation.z = -0.18; scene.add(SHOV);
  ROADSIGN = new THREE.Group(); { const s = textPlane('BUMPY ROADS\nNOW OPEN!', 2.9, 1.35, { bg: '#7ad04a', fg: '#2a1a08', fs: 150 }); s.position.y = 2.0; ROADSIGN.add(s); for (const sx of [-1.2, 1.2]) ROADSIGN.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), plain('#6a4220'), sx, 1.0, -0.02)); ROADSIGN.position.set(4.2, 0, -1.2); ROADSIGN.visible = false; scene.add(ROADSIGN); }
  // FX
  const mk = (o, hex) => { const b = new Burst(o); if (hex) tint(b, hex); return b; };
  DUST = [0, 1, 2].map((i) => mk({ n: 22, dur: 0.3, life: 0.7, speed: [0.6, 1.8], dir: [-1, 0.5, 0.2], spread: 0.6, g: 0.6, size: [0.25, 0.6], grow: 1.4, tex: 'smoke', opacity: 0.55, seed: 90 + i }, 0xd8c098));
  CONF = new Burst({ n: 90, dur: 1.2, life: 2.2, speed: [3, 8], dir: [0, 1, 0], spread: 0.9, g: -6, size: [0.1, 0.2], tex: 'confetti', seed: 5 });
  SAW = mk({ n: 30, dur: 0.5, life: 0.7, speed: [1.2, 3], dir: [0, 1, 0.5], spread: 0.8, g: -5, size: [0.06, 0.14], tex: 'smoke', opacity: 0.8, seed: 21 }, 0xe8c888);
  DIRT = mk({ n: 36, dur: 0.4, life: 0.8, speed: [2, 5], dir: [-0.3, 1, 0.4], spread: 0.8, g: -9, size: [0.1, 0.24], tex: 'smoke', opacity: 0.9, seed: 33 }, 0x8a5a30);
  SPL = mk({ n: 16, dur: 0.2, life: 0.5, speed: [1, 3], dir: [0, 1, 0.3], spread: 0.7, g: -9, size: [0.08, 0.2], tex: 'smoke', opacity: 0.7, seed: 45 }, 0xb8743a);
}
// ---------------- acting tracks ----------------
const TR = {
  PIM: [[0, 'excited', { gestures: ['cheer', 'jumpJack', 'fistPump'], energy: 1.7, rate: 0.25 }], [2.33, 'laugh', { gestures: ['cheer', 'handsUp'], energy: 1.8 }], [2.82, 'talk', { gestures: ['pointAhead', 'explainL', 'fingerUp'], energy: 1.5, rate: 0.25 }], [5.9, 'think', { gestures: ['chin', 'slump'], energy: 1.0 }], [6.41, 'excited', { gestures: ['fingerUp', 'handsUp'], energy: 1.6 }], [6.85, 'think', { gestures: ['headHand', 'chin'] }], [7.09, 'sad', { gestures: ['slump', 'shrug'], energy: 0.9 }], [7.95, 'determined', { gestures: ['fists', 'stomp'], energy: 1.7, rate: 0.25 }], [8.71, 'happy', { gestures: ['thumbsUp', 'openArms'], energy: 1.6 }], [9.52, 'attitude', { gestures: ['pointCool', 'thumbsUp'], energy: 1.6 }], [10.58, 'happy', { gestures: ['thumbsUp', 'openArms'], energy: 1.5 }], [11.54, 'excited', { gestures: ['cheer'], energy: 1.5 }], [13.2, 'attitude', { gestures: ['hips', 'fixTie'], energy: 1.3 }], [14.42, 'excited', { gestures: ['cheer', 'fistPump'], energy: 1.6 }], [20.4, 'scared', { gestures: ['recoil', 'biteNails'], energy: 1.9, rate: 0.2 }], [21.7, 'scared', { gestures: ['biteNails', 'recoil'], energy: 1.9 }], [22.4, 'confused', { gestures: ['scratchHead', 'shrug'], energy: 1.2 }], [23.2, 'determined', { gestures: ['fists'], energy: 1.5 }], [23.7, 'scared', { gestures: ['shrug', 'biteNails'], energy: 1.5 }], [24.7, 'sneaky'], [25.25, 'determined', { gestures: ['fists', 'stomp'], energy: 1.7 }], [28.0, 'excited', { energy: 1.5 }], [29.0, 'happy', { gestures: ['cheer'], energy: 1.7 }], [29.9, 'talk', { gestures: ['explainL', 'explainR', 'fingerUp', 'pointAhead'], energy: 1.5, rate: 0.3 }], [40.3, 'happy', { gestures: ['thumbsUp', 'cheer'], energy: 1.6 }], [41.9, 'victory', { energy: 1.8 }], [43.6, 'attitude', { gestures: ['rubHands', 'fixTie'], energy: 1.5 }], [44.9, 'excited', { gestures: ['fingerUp', 'pointAhead'], energy: 1.6 }]],
  BAKER: [[0, 'happy'], [10.6, 'happy', { gestures: ['thumbsUp'] }], [11.5, 'excited', { gestures: ['cheer'] }], [12.2, 'shock', { rate: 0.2 }], [12.7, 'shock', { gestures: ['handsUp', 'cheeks'], rate: 0.18, energy: 1.5 }], [41.9, 'laugh', { gestures: ['cheer'] }]],
  FRUIT: [[0, 'happy'], [13.2, 'attitude', { gestures: ['thumbsUp'] }], [14.4, 'excited', { gestures: ['cheer'] }], [15.0, 'shock', { gestures: ['handsUp'], rate: 0.2 }], [41.9, 'laugh', { gestures: ['cheer'] }]],
  MAYOR: [[16.7, 'attitude', { gestures: ['hips', 'leanBack'] }], [17.5, 'confused'], [18.0, 'scared', { gestures: ['biteNails'] }], [18.4, 'shock', { gestures: ['handsUp', 'cheeks'], rate: 0.18, energy: 1.5 }], [19.5, 'scared', { gestures: ['handsUp'] }], [20.1, 'sad', { energy: 0.4 }], [45.7, 'angry', { gestures: ['fistShake', 'pointAhead'], rate: 0.2 }]],
};
const hideAll = () => { for (const F of CAST) { F.mesh.visible = false; if (F.shadow) F.shadow.visible = false; F.mesh.rotation.z = 0; } };
function act(F, P, track, seed, t, camPos, extra = {}) { F.place(P.x, P.y, P.z); F.update(withAccent({ ...perform(t, track, seed), ...extra }, ACC(t, 1.3, seed)), camPos); }
const FWD = { armL: [92, -4], armR: [92, -4] };
function setup(t, camPos) { Flat2D.T = t; hideAll();
  // crowds
  const dance = (t > 1.42 && t < 3.0) || (t > 19.67 && t < 20.6) || t > 41.87, react = (t > 12.3 && t < 13.5) || (t > 15.39 && t < 17.0), mob = t > 20.3 && t < 23.4;
  DANCE.update(t, camPos, { bob: 0.2 + 0.55 * PU(t), mode: dance ? 1 : 0, visible: !react }); REACT.update(t, camPos, { bob: 0.25 + 0.5 * PU(t), mode: t > 15.39 ? 2 : 1, visible: react });
  MOB.mesh.position.set(pimRun(Math.min(t, 21.64)) + 9.5, 0, 3.4); if (t > 21.64) MOB.mesh.position.set(-47.5, 0, 8.0); MOB.update(t, camPos, { bob: 0.6 + 0.5 * PU(t), mode: 1, visible: mob });
  // flyers, hat, shovel, sign
  LOAF.update(t); APPLE.update(t); PIE.update(t); BAG.update(t); CHEESE.update(t);
  HAT.visible = t > 18.82; if (HAT.visible) { const p = hatPos(t); HAT.position.copy(p); const k = u(t, 18.82, 21.0); HAT.rotation.set(k < 1 ? t * 9 : 0.35, 0, k < 1 ? t * 7 : 0.25); }
  SHOV.visible = t < 23.15; ROADSIGN.visible = t > 44.8 && t < 45.71; STAGE.S.visible = t > 29.4 && t < 42.0; A.humps.visible = t > 25.25; { const f = t < 25.4 ? 0 : t < 27.8 ? pimDig(t) + 1.0 : 99; if (t > 25.2 && t < 28.0) A.humps.userData.set(f); else if (t >= 28.0 && !A.humpsDone) { A.humps.userData.set(99); A.humpsDone = true; } }
  scene.traverse((o) => o.userData.tick && 0);
  // ---- carts
  const CH = CART.hook, CB = CART.baker, CF = CART.fruit, CM = CART.mayor, CP = CART.pim;
  CH.set({ show: t < 3.5, x: xH(t), z: zH, kind: 'sq', k: 5 });
  CB.set(t > 4.32 && t < 6.4 ? { x: xB(t), z: 0.9, kind: 'rd' } : t > 10.5 && t < 13.95 ? { x: xB(t), z: 0.9, kind: t < 11.3 ? 'rd' : 'sq', k: 4, cargoOn: t < 12.3 } : t > 41.5 && t < 43.7 ? { x: xB(t), z: 0.9, kind: 'sq', road: 'arch' } : { show: false });
  CF.set(t > 4.5 && t < 6.4 ? { x: xF(t), z: -1.0, kind: 'rd' } : t > 13.0 && t < 17.0 ? { x: xF(t), z: -1.0, kind: t < 14.1 ? 'rd' : 'sq', k: 7, cargoOn: t < 14.9 } : t > 41.5 && t < 43.7 ? { x: xF(t), z: -1.0, kind: 'sq', road: 'arch' } : { show: false });
  const mx = t < 19.75 ? xM(t) : Math.max(8, xM(19.75) - 5 * (t - 19.75)); CM.set(t > 16.6 && t < 20.7 ? { x: mx, z: 0, dir: -1, kind: 'sq', k: 4 } : { show: false });
  CP.set(t > 27.9 && t < 30 ? { x: xP(t), z: 0, kind: 'sq', road: 'arch' } : { show: false });
  // dust under bouncing carts
  const dust = (i, on, X, Z, T0) => DUST[i].update(t, T0, () => V(X(t), HILL(X(t)) + 0.1, Z), 0.22, on);
  dust(0, t > 0.9 && t < 3.4, xH, zH, 0.9); dust(1, t > 11.5 && t < 13.9, xB, 0.9, 11.5); dust(2, t > 14.4 && t < 16.9, xF, -1.0, 14.4);
  // ---- heroes
  const cam3 = camPos;
  const BORED = t > 6.4 && t < 7.4 ? { face: { eyes: 'lid', lid: 0.45, mouth: 'line', browL: 0.5, browR: 0.5, look: [0.7, 0.2] } } : t >= 7.4 && t < 7.95 ? { face: { eyes: 'closed', mouth: 'scream', brow: 0.6 } } : {};
  if (t < 3.4) act(PIM, V(xH(t) - 0.15, CH.body.position.y + 0.36, zH + 0.05), TR.PIM, 4, t, cam3, { armL: [150, 20], armR: [150, 20] });
  else if (t > 5.9 && t < 10.58) { let P = V(11.0, 0, -3.6), ex = { ...BORED }; if (t > 7.95) { P = V(14.6, 0, -3.6); ex = t < 9.5 ? { prop: 'hammer', propHand: 'R', armR: [95 + 70 * Math.abs(Math.sin((t - 7.95) * 9)), -30] } : {}; } act(PIM, P, TR.PIM, 4, t, cam3, ex); }
  else if (t > 10.58 && t < 11.6) act(PIM, V(7.7, 0, 0.0), TR.PIM, 4, t, cam3);
  else if (t > 13.15 && t < 14.45) act(PIM, V(4.2, 0, 0.3), TR.PIM, 4, t, cam3);
  else if (t > 20.4 && t < 21.64) { const m = mo('17_06f', t, { t0: 20.4, from: 0.4, amp: 1.6, speed: 2.2, root: 0, hold: 0 }); const p = perform(t, TR.PIM, 4); PIM.place(pimRun(t), 0, 3.0); PIM.update({ ...p, legL: m.legL, legR: m.legR, hop: 6 }, cam3); }
  else if (t >= 21.64 && t < 25.25) act(PIM, V(-57.4, 0.47, 6.5), TR.PIM, 4, t, cam3, t > 23.15 ? { prop: 'shovel', propHand: 'R', propFront: true, armR: [60, -20] } : {});
  else if (t >= 25.25 && t < 27.9) act(PIM, V(pimDig(t), 0, -0.9), TR.PIM, 4, t, cam3, { prop: 'shovel', propHand: 'R', propFront: true, armR: [70 + 60 * Math.abs(Math.sin(t * 8)), -40], armL: [60 + 40 * Math.abs(Math.sin(t * 8)), -60], lean: 12 });
  else if (t >= 27.9 && t < 29.9) act(PIM, V(xP(t) - 3.4, 0, 0), TR.PIM, 4, t, cam3, FWD);
  else if (t >= 29.9 && t < 41.87) act(PIM, V(t < 30.5 ? -5.4 : -12.5, 0, SZ + 5.5), TR.PIM, 4, t, cam3, t < 30.5 ? { armR: [100, -4] } : {});
  else if (t >= 41.87 && t < 43.62) act(PIM, V(11.6, 0, -2.6), TR.PIM, 4, t, cam3);
  else if (t >= 43.62 && t < 44.89) act(PIM, V(13.4, 0, -3.6), TR.PIM, 4, t, cam3);
  else if (t >= 44.89 && t < 45.71) act(PIM, V(8.4, 0, -1.6), TR.PIM, 4, t, cam3, { prop: 'shovel', propHand: 'R', propFront: true, armR: [70, -30] });
  // baker
  if (t > 4.32 && t < 6.4) act(BAKER, V(xB(t) - 3.4, 0, 0.9), TR.BAKER, 9, t, cam3, FWD);
  else if (t > 10.58 && t < 11.45) act(BAKER, V(6.0, 0, 0.9), TR.BAKER, 9, t, cam3, { prop: 'wallet', propHand: 'R', propFront: true });
  else if (t >= 11.45 && t < 13.9) act(BAKER, V(xB(t) - 3.4, 0, 0.9), TR.BAKER, 9, t, cam3, t < 12.2 ? { ...FWD, hop: 14 * Math.abs(Math.sin(t * 13)) } : {});
  else if (t > 41.8 && t < 43.7) act(BAKER, V(xB(t) - 3.4, 0, 0.9), TR.BAKER, 9, t, cam3, FWD);
  // fruit seller
  if (t > 4.5 && t < 6.4) act(FRUIT, V(xF(t) - 3.4, 0, -1.0), TR.FRUIT, 13, t, cam3, FWD);
  else if (t > 13.15 && t < 14.4) act(FRUIT, V(2.6, 0, -0.5), TR.FRUIT, 13, t, cam3, { prop: 'wallet', propHand: 'R', propFront: true });
  else if (t >= 14.4 && t < 16.9) act(FRUIT, V(xF(t) - 3.4, 0, -1.0), TR.FRUIT, 13, t, cam3, t < 15.4 ? { ...FWD, hop: 14 * Math.abs(Math.sin(t * 13)) } : {});
  else if (t > 41.8 && t < 43.7) act(FRUIT, V(xF(t) - 3.4, 0, -1.0), TR.FRUIT, 13, t, cam3, FWD);
  // mayor: seated in the cart, hat on the card until 18.82, thrown out at 19.62, lies in the grass, then searches the street
  MAYOR.o.hat = t < 18.82 ? 'top' : null;
  if (t > 16.7 && t < 19.75) act(MAYOR, V(mx + 0.2, CM.body.position.y + 0.12, 0.05), TR.MAYOR, 17, t, cam3, { sit: 1 });
  else if (t >= 19.75 && t < 21.2) { const s = t - 19.75, TL = 0.7, X = xM(19.75) + 0.2 - 12 * Math.min(s, TL), Z = 0.05 + 0.7 * Math.min(s, TL) / TL, Y = s < TL ? Math.max(0.0, 1.0 + 2.0 * s - 4.9 * s * s) : 0.0; MAYOR.place(X, Y, Z); MAYOR.update({ ...perform(t, TR.MAYOR, 17), hop: 0 }, cam3); MAYOR.mesh.rotation.z = Math.PI / 2 * ez(u(s, 0.1, TL)); if (MAYOR.shadow) MAYOR.shadow.visible = true; }
  else if (t > 45.7) act(MAYOR, V(6.4, 0, -2.4), TR.MAYOR, 17, t, cam3, t > 46.3 ? { armR: [160, 10], armL: [20, -10] } : {});
  // ---- bulb, coins, axle trace
  BULB.visible = t > 6.41 && t < 7.3; if (BULB.visible) { const hp = PIM.headWorld(); BULB.position.set(hp.x, hp.y + 0.7 + 0.08 * Math.sin(t * 12), hp.z); BULB.scale.setScalar(0.8 + 0.5 * PU(t) + 0.2 * u(t, 6.41, 6.6)); }
  const coinFly = (c, k, t0, dur, A, B) => { const q = (t - t0 - k * 0.07) / dur; c.visible = q > 0 && q < 1; if (c.visible) { const p = A.clone().lerp(B, q); p.y += 0.7 * 4 * q * (1 - q); c.position.copy(p); c.rotation.set(Math.PI / 2, 0, t * 14 + k); } };
  COINS.forEach((c, k) => { c.visible = false; if (t > 10.85 && t < 11.5) coinFly(c, k, 10.9, 0.3, BAKER.bodyWorld().add(V(0.4, 0.1, 0.3)), PIM.bodyWorld().add(V(-0.2, 0.1, 0.3))); else if (t > 13.8 && t < 14.5) coinFly(c, k, 13.86, 0.3, FRUIT.bodyWorld().add(V(0.4, 0.1, 0.3)), PIM.bodyWorld().add(V(-0.2, 0.1, 0.3))); else if (t > 43.8 && t < 44.6) coinFly(c, k, 43.85, 0.3, V(12.0 + k * 0.5, 1.5, 2.2), PIM.bodyWorld().add(V(0, 0.1, 0.3))); else if (t > 45.1 && t < 45.8) coinFly(c, k, 45.13, 0.3, V(8.0 + k * 0.6, 1.5, 1.5), PIM.bodyWorld().add(V(0, 0.1, 0.3))); });
  { const on = t > 28.9 && t < 30.0, y = 0.03 + 0.55 * Math.SQRT2 + 0.0, m4 = new THREE.Matrix4(); for (let i = 0; i < 120; i++) { const x = 10.0 + i * 0.1; if (!on || x > xP(t) - 0.1) m4.makeScale(0, 0, 0); else m4.makeTranslation(x, y, 1.0); TRACE.setMatrixAt(i, m4); } TRACE.instanceMatrix.needsUpdate = true; }
  // ---- science stage
  if (t > 29.5 && t < 42) { const m = sMode(t); STAGE.show(m, sX(t)); }
  // confetti
  CONF.update(t, 1.42, V(0, 7, 2), 0, t < 3);  // hook
  CONF.update(t, 41.9, V(14, 6, 0), 0, t > 41.9 && t < 45);
  SAW.update(t, 7.95, V(14.1, 1.2, -4.5), 0.35, t > 7.95 && t < 9.5);
  DIRT.update(t, 25.4, () => V(pimDig(t) + 1.2, 0.2, -0.9), 0.22, t > 25.4 && t < 27.7);
  SPL.update(t, 37.0, () => V(sX(t), 1.6, SZ + 1.5), 0.36, t > 36.9 && t < 37.95);
}
function fx() {}
// ---------------- camera: one move per word group (beats.md) ----------------
const CINE = new Cine({ blend: 0.1 });
// every shot is a HARD CUT on a word (no dissolve) and carries its own full camera move (still:true = az/el/size/fov/roll arrays are honoured)
const cs = (a, b, o) => CINE.shot(a, b, { cut: true, still: true, shake: 0.28, ...o });
const orb = (a, b, at, o = {}) => cs(a, b, { rig: 'orbit', at, size: [2.6, 2.0], az: [-30, 30], el: [6, 10], fov: 34, ...o });
const pv = (a, b, from, at, fov = 46, o = {}) => cs(a, b, { rig: 'pov', from, at, fov, ...o });
const H = (F, dy = -0.1) => () => F.headWorld().add(V(0, dy, 0)); const Bd = (F, dy = 0.3) => () => F.bodyWorld().add(V(0, dy, 0));
const S3 = (x, y, z) => () => V(x, y, z);
const P3 = (t0, t1, A, B) => (t) => { const k = u(t, t0, t1); return V(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)); };
const CX = (f, dx, y, z) => (t) => V(f(t) + dx, y, z); const HL = (f, dx, dy, z) => (t) => V(f(t) + dx, HILL(f(t)) + dy, z);
const mayorFly = (t) => V(Math.max(19.6, xM(19.75) + 0.2 - 12 * (t - 19.75)), 0.9, 0.7);
function camera() {
  // calmer pacing: ~68 shots of 0.5-1.2 s, slow purposeful moves, every named thing is in frame while its word is spoken
  // ---------- HOOK ----------
  orb(0, 0.58, Bd(PIM), { size: [3.6, 3.0], az: [-45, -5], el: [3, 8], fov: 42 });                                       // He sold
  pv(0.58, 1.42, CX(xH, 1.5, 0.6, 3.2), (t) => V(xH(t) + 0.5, 0.7, zH + 0.5), 58);                                          // square wheels
  pv(1.42, 2.33, P3(1.42, 2.33, [-34, 15, 5], [-8, 4, 4]), P3(1.42, 2.33, [-6, 0.5, 2], [6, 1.2, 1.5]), 56);               // And the whole street
  orb(2.33, 2.82, Bd(PIM), { size: [3.0, 2.2], az: [35, -20], el: [3, 10], fov: 34 });                                    // danced
  orb(2.82, 3.4, H(PIM), { size: [1.9, 1.3], az: [-20, 5], el: [0, 5], fov: 30 });                                        // You see, in the
  // ---------- TOWN ----------
  pv(3.4, 4.32, P3(3.4, 4.32, [-10, 26, 24], [-30, 3.6, 1.5]), P3(3.4, 4.32, [-20, 2, 0], [-43, 5.0, 0]), [58, 44]);       // town of Cobblewick
  pv(4.32, 4.86, CX(xB, -5, 1.4, 3.3), (t) => V(xB(t), 1.0, 0.9), [54, 48]);                                               // every cart
  pv(4.86, 5.47, CX(xB, 1.9, 0.45, 3.0), (t) => V(xB(t) + 1.1, 0.55, 1.76), [46, 34]);                                     // rolled on round
  pv(5.47, 5.91, CX(xF, 1.8, 0.5, 3.0), (t) => V(xF(t) + 1.1, 0.6, -0.14), 52);                                            // wheels
  // ---------- PIM THE INVENTOR ----------
  orb(5.91, 6.41, Bd(PIM), { size: [3.2, 2.5], az: [-35, -5], el: [0, 4], fov: 36 });                                      // And Pim the
  orb(6.41, 7.09, () => PIM.bodyWorld().add(V(0, 0.9, 0)), { size: [2.4, 3.8], az: [25, 0], el: [-4, 8], fov: 36 });        // inventor thought (lightbulb)
  orb(7.09, 7.95, H(PIM), { size: [2.0, 1.2], az: [-12, 8], el: [0, 3], fov: 30 });                                        // that was boring
  orb(7.95, 8.71, Bd(PIM), { size: [3.4, 2.6], az: [55, 15], el: [2, 8], fov: 38 });                                       // So he built
  pv(8.71, 9.52, P3(8.71, 9.52, [11.0, 2.4, -4.5], [14.4, 2.4, -4.5]), P3(8.71, 9.52, [11.4, 2.2, -7.6], [13.7, 2.2, -7.6]), [40, 38]);   // square ones
  pv(9.52, 10.06, S3(12.4, 2.9, -5.6), S3(11.85, 2.65, -7.6), [34, 26]);                                                    // Corners
  orb(10.06, 10.58, Bd(PIM), { size: [2.8, 2.2], az: [-25, 10], el: [-16, -8], fov: 36 });                                  // for grip!
  // ---------- BAKER + FRUIT SELLER ----------
  pv(10.58, 11.14, S3(6.9, 1.7, 4.4), S3(6.9, 1.3, 0.45), [54, 48]);                                                        // The baker bought
  pv(11.14, 11.69, P3(11.14, 11.69, [11.6, 0.8, 3.7], [11.2, 0.9, 3.0]), S3(10.7, 0.65, 1.76), [44, 34]);                   // one. It
  pv(11.69, 12.38, CX(xB, 3.2, 0.5, 3.2), (t) => V(xB(t), 0.9, 0.9), 58);                                                   // bounced the
  pv(12.38, 13.15, CX(xB, -3, 0.8, 3.2), (t) => V(xB(t) + 2.5, 3.0, 0.9), [62, 58]);                                        // bread flew
  orb(13.15, 13.86, Bd(FRUIT), { size: [3.2, 2.3], az: [30, -10], el: [2, 8], fov: 36 });                                   // The fruit seller
  pv(13.86, 14.42, S3(3.4, 1.7, 4.4), S3(3.8, 1.3, -0.1), [54, 50]);                                                        // bought one
  pv(14.42, 15.39, (t) => V(xF(t) - 2.5, lerp(0.7, 6, u(t, 14.42, 15.39)), lerp(3.3, 7.5, u(t, 14.42, 15.39))), (t) => V(xF(t) + 2, lerp(0.9, 4.5, u(t, 14.42, 15.39)), -1), 58);   // It bounced higher (crane up)
  pv(15.39, 16.08, P3(15.39, 16.08, [1.5, 0.8, 3.2], [-3, 2.0, 3.3]), P3(15.39, 16.08, [3, 6, 0], [6, 5, 0]), [70, 66]);   // Apples rained
  pv(16.08, 16.72, P3(16.08, 16.72, [-3, 1.6, 0.8], [-8, 2.4, 1.5]), P3(16.08, 16.72, [-7, 1.6, 6.2], [-18, 1.5, -5]), 56); // on the market
  // ---------- MAYOR ----------
  orb(16.72, 17.24, Bd(MAYOR), { size: [3.4, 2.4], az: [-30, 5], el: [-6, 2], fov: 36 });                                   // Then the mayor
  pv(17.24, 17.9, HL(xM, -4, 1.5, 3.5), HL(xM, 0, 1.0, 0), 52);                                                             // rode one down the
  pv(17.9, 18.38, P3(17.9, 18.38, [38, 7, 8], [40, 5, 7]), HL(xM, 0, 1, 0), 56);                                            // hill. He
  orb(18.38, 18.82, Bd(MAYOR), { size: [2.4, 2.6], az: [18, -14], el: [-4, 6], fov: 34 });                                   // lost his
  pv(18.82, 19.35, (t) => hatPos(t).add(V(-2.5, 0.8, 5)), (t) => hatPos(t), 50);                                            // hat, his
  pv(19.35, 19.8, (t) => V(xM(t) - 3.0, HILL(xM(t)) + 1.2, 4.2), (t) => V(xM(t) + 0.5, HILL(xM(t)) + 2.6, 0), 58);          // lunch, and
  pv(19.8, 20.45, S3(14.5, 2.0, 3.8), mayorFly, [50, 44]);                                                                   // his dignity
  // ---------- MOB + POND + SHOVEL ----------
  pv(20.45, 21.23, (t) => V(pimRun(t) + 0.5, 0.6, 1.0), (t) => V(pimRun(t) + 10, 1.2, 3.4), 56);                            // The town wanted
  pv(21.23, 21.64, (t) => V(pimRun(t) - 3.5, 1.3, 6.0), (t) => V(pimRun(t), 1.0, 3.0), 42);                                 // Pim in the
  pv(21.64, 22.2, S3(-63.5, 1.3, 7.4), S3(-54, 1.4, 6.6), [44, 40]);                                                        // pond
  orb(22.2, 22.8, Bd(PIM), { size: [2.6, 3.2], az: [-15, 20], el: [0, 8], fov: 34 });                                        // So Pim
  orb(22.8, 23.66, Bd(PIM, 0.2), { size: [2.8, 2.2], az: [35, -10], el: [-8, 2], fov: 36 });                                 // grabs a shovel
  orb(23.66, 24.26, Bd(PIM), { size: [2.4, 2.0], az: [-12, 12], el: [0, 6], fov: 34 });                                      // Does he know what
  orb(24.26, 25.25, H(PIM), { size: [1.9, 1.0], az: [10, -6], fov: 30 });                                                    // he's doing? Not really.
  // ---------- DIG -> HUMPS -> GLIDE ----------
  pv(25.25, 25.98, (t) => V(pimDig(t) - 2.0, 0.4, 0.9), (t) => V(pimDig(t) + 0.5, 0.4, -0.9), 46);                          // He digs the road
  pv(25.98, 26.72, (t) => V(pimDig(t) - 4, 0.5, 2.0), (t) => V(pimDig(t) - 2, 0.15, 0), 50);                                // into humps
  pv(26.72, 27.95, P3(26.72, 27.95, [13, 2.5, 2.5], [11.2, 16, 3]), P3(26.72, 27.95, [15, 0.4, 0], [11.2, 0, 0]), 48, { roll: [0, -8] });   // upside-down arches (crane to top-down)
  pv(27.95, 28.95, (t) => { const k = u(t, 27.95, 28.95); return V(xP(t) + lerp(-6.2, 1.0, k), lerp(1.7, 0.5, k), lerp(0.45, 3.0, k)); }, (t) => V(xP(t) + lerp(0.3, 0, u(t, 27.95, 28.95)), lerp(0.95, 0.8, u(t, 27.95, 28.95)), 0), 44);   // He pushes a cart
  pv(28.95, 29.91, CX(xP, -2.5, 1.0, 4.2), (t) => V(xP(t) - 0.5, 0.8, 0), [50, 44]);                                        // And it glides
  // ---------- SCIENCE STAGE ----------
  pv(29.91, 30.49, P3(29.91, 30.49, [-5.2, 1.8, SZ + 10.5], [-4.6, 1.4, SZ + 8.0]), S3(-4.8, 1.3, SZ + 2), [56, 54]);        // Here's why
  pv(30.49, 31.17, (t) => V(sX(t) + 1, 1.2, SZ + 6), (t) => V(sX(t), 1.1, SZ), 44);                                         // A round wheel
  pv(31.17, 32.05, (t) => V(sX(t) + 1.5, 1.3, SZ + 5.0), (t) => V(sX(t), 1.1, SZ + 0.3), [42, 30]);                         // keeps its axle
  pv(32.05, 32.71, (t) => V(sX(t) - 2.5, 1.0, SZ + 8), (t) => V(sX(t), 1.0, SZ), 40);                                       // at one height
  pv(32.71, 33.48, (t) => V(sX(t) + 0.3, 1.4, SZ + 6.5), (t) => V(sX(t), 1.2, SZ + 1.2), [36, 28]);                         // so the ride stays
  pv(33.48, 33.97, (t) => V(sX(t) - 3, 1.2, SZ + 9), (t) => V(sX(t) + 1, 1.1, SZ), 42);                                     // level
  pv(33.97, 34.6, (t) => V(sX(t) + 1.5, 0.5, SZ + 5), (t) => V(sX(t), 1.1, SZ), 44);                                        // A square wheel
  pv(34.6, 35.51, (t) => V(sX(t) - 2, 1.5, SZ + 8.5), (t) => V(sX(t) + 1, 1.2, SZ), 40);                                    // lifts its axle at
  pv(35.51, 36.19, (t) => V(sX(t) + 0.2, 0.4, SZ + 5), (t) => V(sX(t), 0.6, SZ + 0.3), 36);                                 // every corner
  pv(36.19, 36.78, (t) => V(sX(t) + 0.3, 1.6, SZ + 5.5), (t) => V(sX(t), 1.3, SZ + 1.5), 30);                               // then drops
  pv(36.78, 37.3, (t) => V(sX(t) + 0.3, 1.5, SZ + 5.5), (t) => V(sX(t), 1.2, SZ + 1.5), 32);                                // it. Bump
  pv(37.3, 37.94, (t) => V(sX(t) - 2.0, 1.4, SZ + 8), (t) => V(sX(t), 1.0, SZ), 46);                                        // bump, bump
  pv(37.94, 38.82, (t) => V(sX(t) - 2, 2.4, SZ + 9), (t) => V(sX(t) + 1, 1.0, SZ), 50);                                     // But on arches
  pv(38.82, 39.47, (t) => V(sX(t) + 0.3, 1.1, SZ + 5.5), (t) => V(sX(t), 0.8, SZ + 0.5), 32);                               // every corner
  pv(39.47, 40.26, (t) => V(sX(t) + 0.5, 0.3, SZ + 3.8), (t) => V(sX(t) + 0.2, 0.4, SZ), 28);                               // sits in a dip
  pv(40.26, 41.13, (t) => V(sX(t) + 0.5, 1.3, SZ + 5.5), (t) => V(sX(t), 1.1, SZ + 0.8), 34);                               // so the axle stays
  orb(41.13, 41.87, Bd(PIM), { size: [2.4, 5.0], az: [-10, 30], el: [2, 14], fov: 38 });                                     // level again.
  // ---------- FINALE ----------
  pv(41.87, 42.5, P3(41.87, 42.5, [-5, 10, 3.5], [-7, 3.2, 3.2]), S3(-16, 1.4, 6.6), 54);          // Now the whole
  orb(42.5, 43.53, Bd(BAKER), { size: [4.2, 3.2], az: [-40, 40], el: [2, 12], fov: 42 });                                    // street dances
  orb(43.62, 44.26, Bd(PIM), { size: [2.8, 2.0], az: [22, -8], el: [0, 6], fov: 36 });                                       // Pim sells the
  pv(44.26, 44.89, P3(44.26, 44.89, [13.6, 2.0, -1.5], [12.2, 2.2, -1.9]), P3(44.26, 44.89, [11.4, 2.2, -7.6], [13.7, 2.2, -7.6]), 44);   // wheels
  orb(44.89, 45.71, S3(4.2, 1.9, -1.2), { size: [5.6, 4.6], az: [10, -6], el: [0, 12], fov: 54 });                           // And the road.
  orb(45.71, 46.37, Bd(MAYOR), { size: [2.8, 1.9], az: [-20, 10], el: [-4, 6], fov: 36 });                                   // The mayor still
  pv(46.37, 47.15, P3(46.37, 47.15, [9.0, 0.6, 1.2], [10.2, 1.1, 1.8]), P3(46.37, 47.15, [5.6, 1.4, -2.5], [4.2, 5.2, -6]), [50, 62]);   // wants his hat.
}
const composer = makeComposer({ sat: 1.36, con: 1.1, bloom: 0.14 }); const SKY = makeSky();
const look = (t, cpos) => { SKY.update(cpos, false, composer.grade); sun.color.setHex(0xffe2b8); sun.intensity = 2.7; hemi.intensity = 0.6; const tg = sun.target.position; sun.position.copy(tg).add(V(-40, 55, 45)); };
makeRenderer({ CINE, camOf: dynamicCam(CINE), setup, fx, look, composer, DURATION, impacts: [0.62, 2.35, 8.3, 8.65, 9.0, 12.25, 12.72, 15.5, 19.85, 20.45, 24.7, 25.4, 37.22, 37.5, 37.9] });
(async () => { await loadMo(['17_06f'], './mocap'); await sky('kloofendal_48d_partly_cloudy_puresky', { env: 0.9 }); build(); camera(); await ready(); window.ready = true; })();
