// SQUARE WHEEL (Studio v9.3, 47.1 s): "The Square Wheel Experiment" — Cobblewick market town. Pim sells square wheels (bouncy chaos: bread flies,
// apples rain, the mayor loses his hat, lunch and dignity), the mob chases him to the pond, he digs the road into inverted-catenary arches and the
// square wheel glides; science stage shows axle height (round = level, square = bobs, square on arches = level). Cut on the narration words (beats.md).
import * as THREE from 'three';
import { scene, cam, sun, hemi, V, sky, ready, makeComposer, mesh, Burst, std } from '../../web/realkit.js';
import { Cine } from '../../web/cine.js';
import { Flat2D } from '../../web/flat2d.js';
import { loadMo, mo } from '../../web/mocap.js';
import { clamp, lerp } from '../../web/motion.js';
import { installActing, makeSky, dynamicCam, makeRenderer } from '../../web/studio.js';
import { makeAtlas, Crowd, blob, mulberry } from '../../web/crowd.js';
import { crowdVariants } from '../../web/castgen.js';
import { perform } from '../../web/actor.js';
import { plain } from '../../web/world3d.js';
import { cobblewick, scienceStage, makeCart, Flyers, HILL, textPlane } from '../../web/market.js';
export const DURATION = 47.15;
installActing();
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
const xF = (t) => t < 6.4 ? -24 + 5.4 * (t - 4.5) : t < 14.4 ? 6.0 : t < 17 ? 6.0 + 6.5 * (t - 14.4) : 13.5 + 3 * (t - 41.87);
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
let CART, DANCE, REACT, MOB, LOAF, APPLE, PIE, BAG, CHEESE, HAT, STAGE, SHOV, ROADSIGN, DUST = [], CONF, SAW, DIRT, SPL;
const tint = (b, hex) => b.ps.forEach((p) => p.m.material.color.setHex(hex));
function build() {
  A = cobblewick(); window.__A = A; window.__M = MAYOR; STAGE = scienceStage();
  CART = { hook: makeCart({ color: '#6aa8e8', trim: '#f2c63a' }), baker: makeCart({ cargo: 'bread', color: '#d8884a', trim: '#2a8ad8' }), fruit: makeCart({ cargo: 'apples', color: '#d8a04a', trim: '#e84a2a' }), mayor: makeCart({ cargo: 'seat', color: '#c86a3a', trim: '#2a8ad8' }), pim: makeCart({ color: '#58c8a8', trim: '#e86a2a' }) };
  // crowds
  const vars = crowdVariants('medieval', 14, 3, ['villager', 'worker']).map((v) => ({ ...v, prop: null, hat: v.hat === 'cap' ? 'flat' : v.hat, hairStyle: v.hairStyle === 'bald' ? 'bangs' : v.hairStyle }));
  const IDLE = { armL: [16, -32], armR: [20, 10] }, DA = { armL: [150, 20], armR: [40, -120], face: { eyes: 'happy', mouth: 'laugh' }, hop: 12 }, DB = { armL: [40, -120], armR: [150, 20], face: { eyes: 'happy', mouth: 'laugh' }, hop: 6 };
  const SH = { armL: [60, -110], armR: [60, -110], face: { eyes: 'wide', mouth: 'smallO', brow: 1.2 } }, CV = { armL: [130, -150], armR: [130, -150], face: { eyes: 'tiny', mouth: 'scream', brow: 1.4 } };
  const spots = [...blob(-8, 6.0, 27, 1.9, 100, 5), ...blob(-8, -3.4, 27, 1.0, 50, 6).filter((p) => !(p.x > 1.5 && p.x < 23))]; const fog = { fog: 0xcfe2f0, fogNear: 60, fogFar: 300 };
  DANCE = new Crowd(makeAtlas(vars, [IDLE, DA, DB]), spots, { seed: 3, ...fog }); REACT = new Crowd(makeAtlas(vars, [IDLE, SH, CV]), spots, { seed: 3, ...fog });
  const mv = crowdVariants('medieval', 10, 9, ['villager', 'worker']).map((v, i) => ({ ...v, prop: ['hammer', 'bucket', 'sledge', null][i % 4], hat: v.hat === 'cap' ? 'flat' : v.hat, hairStyle: v.hairStyle === 'bald' ? 'bangs' : v.hairStyle }));
  const AN = { eyes: 'stare', mouth: 'scream', brow: -1.1 };
  MOB = new Crowd(makeAtlas(mv, [{ armL: [16, -32], armR: [155, 20], face: AN }, { armL: [150, 20], armR: [160, 10], face: AN }, { armL: [130, -20], armR: [155, 20], face: AN }]), blob(0, 0, 6.5, 3.4, 56, 7), { seed: 7, ...fog });
  // flying things
  LOAF = new Flyers(new THREE.SphereGeometry(1, 12, 8), plain('#d89a4a', { r: 0.7 }), 14, [0.34, 0.16, 0.19]); APPLE = new Flyers(new THREE.SphereGeometry(0.11, 10, 8), plain('#d8281e', { r: 0.35 }), 150, [1.7, 1.7, 1.7]);
  PIE = new Flyers(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14), plain('#d8a040', { r: 0.6 }), 1, [1.8, 1.8, 1.8]); BAG = new Flyers(new THREE.SphereGeometry(1, 10, 8), plain('#e0b060', { r: 0.7 }), 1, [0.95, 0.22, 0.22]); CHEESE = new Flyers(new THREE.ConeGeometry(0.24, 0.3, 4), plain('#f2d02a', { r: 0.5 }), 1, [2.0, 2.0, 2.0]);
  for (let i = 0; i < 14; i++) { const t0 = 12.25 + i * 0.045, k = i % 4; LOAF.set(i, { t0, o: [xB(t0) + (k - 1.5) * 0.3, 1.05 + (i % 3) * 0.12, 0.9 + ((i % 3) - 1) * 0.3], v: [4.8 + (i % 5) * 0.5, 6 + (i % 4) * 1.1, ((i * 7) % 5 - 2) * 0.8], spin: [4 + i % 3, 2, 3] }); }
  const ra = mulberry(77); for (let i = 0; i < 150; i++) { if (i < 26) { const t0 = 14.55 + i * 0.03; APPLE.set(i, { t0, o: [xF(t0) + ((i % 5) - 2) * 0.3, 1.05 + (i % 3) * 0.1, -1 + ((i % 3) - 1) * 0.3], v: [5 + ra() * 3, 8 + ra() * 5, (ra() - 0.5) * 5], spin: [5, 4, 3] }); } else { const t0 = 15.2 + ra() * 0.95; APPLE.set(i, { t0, o: [-12 + ra() * 34, 11 + ra() * 6, -3 + ra() * 9], v: [0, -1, 0], spin: [4, 3, 2] }); } }
  PIE.set(0, { t0: 19.2, o: [xM(19.2), HILL(xM(19.2)) + 1.8, 0], v: [-9, 4.5, 1.5], gy: 0.3, spin: [3, 5, 2] }); BAG.set(0, { t0: 19.25, o: [xM(19.25), HILL(xM(19.25)) + 1.8, 0], v: [-10, 5.5, -1.2], gy: 0.3, spin: [2, 6, 3] }); CHEESE.set(0, { t0: 19.3, o: [xM(19.3), HILL(xM(19.3)) + 1.8, 0], v: [-8, 6.5, 0.4], gy: 0.3, spin: [5, 2, 4] });
  HAT = new THREE.Group(); HAT.add(mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.36, 16), plain('#1a1a22', { r: 0.4 }), 0, 0.2, 0), mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 20), plain('#1a1a22', { r: 0.4 }), 0, 0, 0), mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.08, 16), plain('#c8282a'), 0, 0.08, 0)); HAT.scale.setScalar(2.1); scene.add(HAT); HAT.visible = false;
  // shovel leaning on the dock post (until Pim grabs it) and the BUMPY ROADS sign
  SHOV = new THREE.Group(); SHOV.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), plain('#a8743e'), 0, 0.75, 0), mesh(new THREE.BoxGeometry(0.34, 0.4, 0.04), plain('#c4ccd4', { m: 0.6, r: 0.3 }), 0, 0.05, 0)); SHOV.position.set(-56.2, 0.5, 7.7); SHOV.rotation.z = -0.18; scene.add(SHOV);
  ROADSIGN = new THREE.Group(); { const s = textPlane('BUMPY ROADS\nNOW OPEN!', 2.9, 1.35, { bg: '#7ad04a', fg: '#2a1a08', fs: 150 }); s.position.y = 2.0; ROADSIGN.add(s); for (const sx of [-1.2, 1.2]) ROADSIGN.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), plain('#6a4220'), sx, 1.0, -0.02)); ROADSIGN.position.set(6.4, 0, -2.3); ROADSIGN.visible = false; scene.add(ROADSIGN); }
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
  PIM: [[0, 'excited', { gestures: ['cheer', 'fistPump'] }], [2.2, 'laugh'], [5.9, 'think', { gestures: ['chin', 'slump'], energy: 0.6 }], [7.3, 'sad', { gestures: ['slump', 'headHand'], energy: 0.5 }], [7.95, 'determined', { gestures: ['fists', 'stomp'] }], [9.5, 'attitude', { gestures: ['pointCool', 'thumbsUp'] }], [10.6, 'happy', { gestures: ['thumbsUp', 'openArms'] }], [13.2, 'attitude', { gestures: ['hips', 'fixTie'] }], [20.4, 'scared', { gestures: ['biteNails', 'recoil'] }], [21.7, 'scared', { gestures: ['biteNails', 'recoil'], energy: 1.4 }], [22.4, 'confused', { gestures: ['scratchHead'] }], [23.7, 'scared', { gestures: ['shrug', 'biteNails'] }], [24.7, 'sneaky'], [25.25, 'determined'], [28.0, 'excited'], [29.0, 'happy', { gestures: ['cheer'] }], [29.9, 'talk', { gestures: ['explainL', 'explainR', 'fingerUp', 'pointAhead'] }], [40.3, 'happy', { gestures: ['thumbsUp', 'cheer'] }], [41.9, 'victory'], [43.6, 'attitude', { gestures: ['rubHands', 'fixTie'] }], [44.9, 'excited', { gestures: ['fingerUp', 'pointAhead'] }]],
  BAKER: [[0, 'happy'], [10.6, 'happy', { gestures: ['thumbsUp'] }], [11.5, 'excited', { gestures: ['cheer'] }], [12.2, 'shock', { rate: 0.2 }], [12.7, 'shock', { gestures: ['handsUp', 'cheeks'], rate: 0.18, energy: 1.5 }], [41.9, 'laugh', { gestures: ['cheer'] }]],
  FRUIT: [[0, 'happy'], [13.2, 'attitude', { gestures: ['thumbsUp'] }], [14.4, 'excited', { gestures: ['cheer'] }], [15.0, 'shock', { gestures: ['handsUp'], rate: 0.2 }], [41.9, 'laugh', { gestures: ['cheer'] }]],
  MAYOR: [[16.7, 'attitude', { gestures: ['hips', 'leanBack'] }], [17.5, 'confused'], [18.0, 'scared', { gestures: ['biteNails'] }], [18.4, 'shock', { gestures: ['handsUp', 'cheeks'], rate: 0.18, energy: 1.5 }], [19.5, 'scared', { gestures: ['handsUp'] }], [20.1, 'sad', { energy: 0.4 }], [45.7, 'angry', { gestures: ['fistShake', 'pointAhead'], rate: 0.2 }]],
};
const hideAll = () => { for (const F of CAST) { F.mesh.visible = false; if (F.shadow) F.shadow.visible = false; F.mesh.rotation.z = 0; } };
function act(F, P, track, seed, t, camPos, extra = {}) { F.place(P.x, P.y, P.z); F.update({ ...perform(t, track, seed), ...extra }, camPos); }
const FWD = { armL: [92, -4], armR: [92, -4] };
function setup(t, camPos) { Flat2D.T = t; hideAll();
  // crowds
  const dance = (t > 1.42 && t < 3.0) || (t > 19.67 && t < 20.6) || t > 41.87, react = (t > 12.3 && t < 13.5) || (t > 15.39 && t < 17.0), mob = t > 20.3 && t < 23.4;
  DANCE.update(t, camPos, { bob: 0.22, mode: dance ? 1 : 0, visible: !react }); REACT.update(t, camPos, { bob: 0.2, mode: t > 15.39 ? 2 : 1, visible: react });
  MOB.mesh.position.set(pimRun(Math.min(t, 21.64)) + 9.5, 0, 3.4); if (t > 21.64) MOB.mesh.position.set(-47.5, 0, 8.0); MOB.update(t, camPos, { bob: 0.5, mode: 1, visible: mob });
  // flyers, hat, shovel, sign
  LOAF.update(t); APPLE.update(t); PIE.update(t); BAG.update(t); CHEESE.update(t);
  HAT.visible = t > 18.82; if (HAT.visible) { const p = hatPos(t); HAT.position.copy(p); const k = u(t, 18.82, 21.0); HAT.rotation.set(k < 1 ? t * 9 : 0.35, 0, k < 1 ? t * 7 : 0.25); }
  SHOV.visible = t < 23.15; ROADSIGN.visible = t > 44.8 && t < 45.75; A.humps.visible = t > 25.25; { const f = t < 25.4 ? 0 : t < 27.8 ? pimDig(t) + 1.0 : 99; if (t > 25.2 && t < 28.0) A.humps.userData.set(f); else if (t >= 28.0 && !A.humpsDone) { A.humps.userData.set(99); A.humpsDone = true; } }
  scene.traverse((o) => o.userData.tick && 0);
  // ---- carts
  const CH = CART.hook, CB = CART.baker, CF = CART.fruit, CM = CART.mayor, CP = CART.pim;
  CH.set({ show: t < 2.9, x: xH(t), z: zH, kind: 'sq', k: 5 });
  CB.set(t > 4.32 && t < 6.4 ? { x: xB(t), z: 0.9, kind: 'rd' } : t > 10.5 && t < 13.95 ? { x: xB(t), z: 0.9, kind: t < 11.3 ? 'rd' : 'sq', k: 4, cargoOn: t < 12.3 } : t > 41.5 && t < 43.7 ? { x: xB(t), z: 0.9, kind: 'sq', road: 'arch' } : { show: false });
  CF.set(t > 4.5 && t < 6.4 ? { x: xF(t), z: -1.0, kind: 'rd' } : t > 13.0 && t < 17.0 ? { x: xF(t), z: -1.0, kind: t < 14.1 ? 'rd' : 'sq', k: 7, cargoOn: t < 14.9 } : t > 41.5 && t < 43.7 ? { x: xF(t), z: -1.0, kind: 'sq', road: 'arch' } : { show: false });
  const mx = t < 19.75 ? xM(t) : Math.max(8, xM(19.75) - 5 * (t - 19.75)); CM.set(t > 16.6 && t < 20.7 ? { x: mx, z: 0, dir: -1, kind: 'sq', k: 4 } : { show: false });
  CP.set(t > 27.9 && t < 30 ? { x: xP(t), z: 0, kind: 'sq', road: 'arch' } : { show: false });
  // dust under bouncing carts
  const dust = (i, on, X, Z, T0) => DUST[i].update(t, T0, () => V(X(t), HILL(X(t)) + 0.1, Z), 0.22, on);
  dust(0, t > 0.9 && t < 2.9, xH, zH, 0.9); dust(1, t > 11.5 && t < 13.9, xB, 0.9, 11.5); dust(2, t > 14.4 && t < 16.9, xF, -1.0, 14.4);
  // ---- heroes
  const cam3 = camPos;
  const BORED = t > 6.4 && t < 7.4 ? { face: { eyes: 'lid', lid: 0.45, mouth: 'line', browL: 0.5, browR: 0.5, look: [0.7, 0.2] } } : t >= 7.4 && t < 7.95 ? { face: { eyes: 'closed', mouth: 'scream', brow: 0.6 } } : {};
  if (t < 2.82) act(PIM, V(xH(t) - 0.15, CH.body.position.y + 0.36, zH + 0.05), TR.PIM, 4, t, cam3, { armL: [150, 20], armR: [150, 20] });
  else if (t > 5.9 && t < 10.58) { let P = V(11.0, 0, -3.6), ex = { ...BORED }; if (t > 7.95) { P = V(14.6, 0, -3.6); ex = t < 9.5 ? { prop: 'hammer', propHand: 'R', armR: [95 + 70 * Math.abs(Math.sin((t - 7.95) * 9)), -30] } : {}; } act(PIM, P, TR.PIM, 4, t, cam3, ex); }
  else if (t > 10.58 && t < 11.6) act(PIM, V(7.7, 0, 0.0), TR.PIM, 4, t, cam3);
  else if (t > 13.15 && t < 14.45) act(PIM, V(4.2, 0, 0.3), TR.PIM, 4, t, cam3);
  else if (t > 20.4 && t < 21.64) { const m = mo('17_06f', t, { t0: 20.4, from: 0.4, amp: 1.6, speed: 2.2, root: 0, hold: 0 }); const p = perform(t, TR.PIM, 4); PIM.place(pimRun(t), 0, 3.0); PIM.update({ ...p, legL: m.legL, legR: m.legR, hop: 6 }, cam3); }
  else if (t >= 21.64 && t < 25.25) act(PIM, V(-57.4, 0.47, 6.5), TR.PIM, 4, t, cam3, t > 23.15 ? { prop: 'shovel', propHand: 'R', propFront: true, armR: [60, -20] } : {});
  else if (t >= 25.25 && t < 27.9) act(PIM, V(pimDig(t), 0, -0.9), TR.PIM, 4, t, cam3, { prop: 'shovel', propHand: 'R', propFront: true, armR: [70 + 60 * Math.abs(Math.sin(t * 8)), -40], armL: [60 + 40 * Math.abs(Math.sin(t * 8)), -60], lean: 12 });
  else if (t >= 27.9 && t < 29.9) act(PIM, V(xP(t) - 3.4, 0, 0), TR.PIM, 4, t, cam3, FWD);
  else if (t >= 29.9 && t < 41.87) act(PIM, V(t < 30.5 ? -6.2 : -12.5, 0, SZ + 3.5), TR.PIM, 4, t, cam3, t < 30.5 ? { armR: [100, -4] } : {});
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
  if (t > 16.7 && t < 19.62) act(MAYOR, V(mx + 0.2, CM.body.position.y + 0.12, 0.05), TR.MAYOR, 17, t, cam3, { sit: 1 });
  else if (t >= 19.62 && t < 21.2) { const s = t - 19.62, TL = 0.88, X = xM(19.62) + 0.2 - 12 * Math.min(s, TL), Z = 0.05 + 0.7 * Math.min(s, TL) / TL, Y = s < TL ? Math.max(0.0, 1.0 + 3.2 * s - 4.9 * s * s) : 0.0; MAYOR.place(X, Y, Z); MAYOR.update({ ...perform(t, TR.MAYOR, 17), hop: 0 }, cam3); MAYOR.mesh.rotation.z = Math.PI / 2 * ez(u(s, 0.1, TL)); if (MAYOR.shadow) MAYOR.shadow.visible = true; }
  else if (t > 45.7) act(MAYOR, V(6.4, 0, -2.4), TR.MAYOR, 17, t, cam3, t > 46.3 ? { armR: [160, 10], armL: [20, -10] } : {});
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
const CINE = new Cine(); const shot = (a, b, s) => CINE.shot(a, b, s); const H = (F, dy = 0) => () => F.headWorld().add(V(0, dy, 0)); const Bd = (F, dy = 0) => () => F.bodyWorld().add(V(0, dy, 0));
const pov = (a, b, from, at, fov = 44, o = {}) => shot(a, b, { rig: 'pov', from, at, fov, push: 1, drift: [0, 0], ...o });
const close = (a, b, F, o = {}) => shot(a, b, { rig: 'push', at: H(F, o.dy ?? -0.1), size: o.size ?? 1.15, az: o.az ?? 15, el: o.el ?? 0, fov: o.fov ?? 32, push: o.push ?? 1.2, zoomK: o.zk, roll: o.roll });
const med = (a, b, F, o = {}) => shot(a, b, { rig: 'push', at: Bd(F, o.dy ?? 0.3), size: o.size ?? 2.4, az: o.az ?? -15, el: o.el ?? -10, fov: o.fov ?? 34, push: o.push ?? 1.15, zoomK: o.zk, roll: o.roll });
const S3 = (x, y, z) => () => V(x, y, z);
function camera() {
  // hook
  pov(0, 0.58, (t) => V(xH(t) + 4.2, 0.45, 2.8), (t) => V(xH(t) + 1.1, 0.7, zH + 0.86), 46);
  pov(0.58, 0.94, S3(14.9, 3.0, -5.7), S3(14.15, 2.65, -7.6), 30, { zoomK: [[0.6, 1.5, 0.06]] });
  pov(0.94, 1.42, (t) => V(xH(t) + 4.5, 1.1, 3.3), (t) => V(xH(t), 1.3, zH), 42);
  pov(1.42, 1.87, (t) => V(lerp(-34, -16, u(t, 1.42, 1.87)), lerp(15, 7, u(t, 1.42, 1.87)), lerp(5, 5.5, u(t, 1.42, 1.87))), S3(2, 0.5, 2), 54);
  pov(1.87, 2.33, S3(0, 0.8, 9), (t) => V(xH(t) - 2, 1.3, 2.5), 52, { roll: 6 });
  close(2.33, 2.82, PIM, { az: 10, size: 1.45, zk: [[2.35, 1.35, 0.06]] });
  // town
  pov(2.82, 3.4, (t) => V(lerp(-12, -26, u(t, 2.82, 3.4)), lerp(14, 8, u(t, 2.82, 3.4)), lerp(5, 3, u(t, 2.82, 3.4))), S3(-43, 6, 0), 50);
  pov(3.4, 3.72, (t) => V(-34 + u(t, 3.4, 3.72) * 6, 3.5, 8.6), S3(-8, 3, -3), 56);
  shot(3.72, 4.32, { rig: 'push', at: S3(-43, 5.6, 0), size: 10.5, az: 80, el: 4, fov: 34, push: 1.1 });
  pov(4.32, 4.86, (t) => V(xB(t) + 1.5, 0.9, 3.3), (t) => V(xB(t) - 0.5, 0.9, 0.9), 46);
  pov(4.86, 5.47, (t) => V(xF(t) + 1.0, 0.5, 2.6), (t) => V(xF(t) + 1.1, 0.55, -0.1), 40);
  pov(5.47, 5.91, S3(-8, 3.2, 9.0), S3(-9, 1, 0), 50);
  // Pim intro
  med(5.91, 6.41, PIM, { az: -12, el: -6, size: 2.5 });
  shot(6.41, 6.85, { rig: 'push', at: S3(15.6, 4.5, -4.1), size: 4.4, az: 0, el: -8, fov: 36, push: 1.12 });
  close(6.85, 7.42, PIM, { az: 15, size: 1.1 });
  close(7.42, 7.95, PIM, { az: -8, size: 1.5, zk: [[7.44, 1.4, 0.06]] });
  med(7.95, 8.71, PIM, { az: 20, size: 2.2, el: -4 });
  pov(8.71, 9.52, (t) => V(12.6 + u(t, 8.71, 9.52) * 0.5, 2.0, -2.8), S3(12.5, 2.2, -7.6), 40);
  pov(9.52, 10.06, S3(12.4, 2.9, -5.6), S3(11.85, 2.65, -7.6), 28);
  med(10.06, 10.58, PIM, { az: 10, el: -20, size: 2.2 });
  // baker + fruit seller buy, bounce, bread flies, apples rain
  pov(10.58, 11.14, S3(7.1, 3.4, 8.8), S3(7.1, 1.0, 0.7), 34);
  pov(11.14, 11.54, S3(11.6, 0.8, 3.7), S3(10.7, 0.65, 1.76), 36);
  pov(11.54, 12.22, (t) => V(xB(t) + 2.5, 0.5, 3.4), (t) => V(xB(t), 0.7, 0.9), 48);
  close(12.22, 12.7, BAKER, { az: 10, size: 1.7, zk: [[12.25, 1.35, 0.05]] });
  pov(12.7, 13.15, (t) => V(xB(t) - 2.8, 0.5, 3.0), (t) => V(xB(t) + 0.8, 3.8, 0.9), 62);
  pov(13.15, 13.86, S3(3.4, 3.4, 8.8), S3(3.4, 1.0, 0.0), 34);
  pov(13.86, 14.34, S3(8.0, 0.8, 2.3), S3(7.1, 0.65, -0.14), 36);
  pov(14.42, 14.88, (t) => V(xF(t) + 2.5, 0.5, 3.3), (t) => V(xF(t), 0.8, -1), 48);
  pov(14.88, 15.39, (t) => V(xF(t) - 3, lerp(1, 9, u(t, 14.88, 15.39)), lerp(3.3, 9, u(t, 14.88, 15.39))), (t) => V(xF(t) + 2, 3, -1), 54);
  pov(15.39, 16.08, S3(0, 1.0, 8.6), S3(2, 7, 0), 62);
  pov(16.08, 16.72, S3(-12, 3.0, 9.0), S3(2, 2, 0), 54, { roll: 6 });
  // mayor
  med(16.72, 17.24, MAYOR, { az: -20, el: -14, size: 2.6 });
  close(17.24, 17.63, MAYOR, { az: 10, size: 1.3 });
  pov(17.63, 18.25, (t) => V(xM(t) - 5, HILL(xM(t) - 5) + 2.0, 3.6), (t) => V(xM(t) + 0.2, HILL(xM(t)) + 0.9, 0), 52);
  close(18.25, 18.82, MAYOR, { az: 10, size: 1.2, zk: [[18.27, 1.4, 0.05]] });
  pov(18.82, 19.16, (t) => hatPos(t).add(V(-1.5, 0.5, 3)), (t) => hatPos(t), 44);
  pov(19.16, 19.67, (t) => V(xM(t) - 3.6, HILL(xM(t)) + 1.0, 5.2), (t) => V(xM(t) + 1.0, HILL(xM(t)) + 2.4, 0), 50);
  pov(19.67, 20.05, S3(17, 1.6, 3.4), (t) => V(lerp(27, 21, u(t, 19.67, 20.05)), 1.6, 0.5), 52);
  pov(20.05, 20.45, S3(15.5, 2.0, 3.8), (t) => V(Math.max(19.6, 30.2 - 12 * (t - 19.62)), 0.9, 0.7), 44);
  // mob + pond
  pov(20.45, 21.64, (t) => V(pimRun(t) - 5, 1.4, 7), (t) => V(pimRun(t) + 0.5, 1.2, 3), 50);
  pov(21.64, 22.2, S3(-63.5, 1.3, 7.4), S3(-54, 1.4, 6.6), 40);
  close(22.2, 23.15, PIM, { az: -15, size: 1.25 });
  pov(23.15, 23.66, S3(-55.2, 1.1, 9.0), S3(-56.4, 1.0, 7.3), 34);
  close(23.66, 24.66, PIM, { az: 15, size: 1.2, roll: 7 });
  close(24.66, 25.25, PIM, { az: -10, size: 1.2, zk: [[24.68, 1.55, 0.06]] });
  // dig → arches → glide
  med(25.25, 26.22, PIM, { az: 30, el: -6, size: 2.6 });
  pov(26.22, 26.72, (t) => V(pimDig(t) - 1.5, 1.0, 3.4), (t) => V(pimDig(t) - 3, 0.3, 0), 44);
  pov(26.72, 27.78, (t) => V(11.2, lerp(5, 16, u(t, 26.72, 27.78)), lerp(7, 3, u(t, 26.72, 27.78))), S3(11.2, 0, 0), 44);
  pov(27.95, 28.78, (t) => V(xP(t) - 6.2, 1.7, 0.45), (t) => V(xP(t) + 0.3, 0.95, 0), 42);
  pov(28.95, 29.35, (t) => V(xP(t) + 0.5, 0.8, 3.6), (t) => V(xP(t), 0.8, 0), 46);
  pov(29.35, 29.8, (t) => V(xP(t) + 1.2, 0.5, 2.2), (t) => V(xP(t) + 1.1, 0.8, 0.86), 34);
  // science stage
  pov(29.91, 30.49, (t) => V(lerp(-5.2, -4.6, u(t, 29.91, 30.49)), lerp(1.8, 1.4, u(t, 29.91, 30.49)), SZ + lerp(10.5, 9, u(t, 29.91, 30.49))), S3(-4.8, 1.3, SZ + 2), 54);
  const track = (a, b, dz = 7.5, fov = 40) => pov(a, b, (t) => V(sX(t) + 1, 1.6, SZ + dz), (t) => V(sX(t), 1.2, SZ), fov);
  const hubcam = (a, b) => pov(a, b, (t) => V(sX(t) + 0.8, 1.2, SZ + 3.2), (t) => V(sX(t), 1.1, SZ + 0.35), 30);
  const cupcam = (a, b) => pov(a, b, (t) => V(sX(t) + 0.3, 1.5, SZ + 6.5), (t) => V(sX(t), 1.2, SZ + 1.0), 34);
  track(30.54, 31.59); hubcam(31.59, 32.71); cupcam(32.71, 33.9);
  track(33.97, 34.86, 7.5, 44); hubcam(34.86, 36.19); cupcam(36.19, 36.97);
  cupcam(37.06, 37.4); pov(37.4, 37.62, (t) => V(sX(t) + 0.6, 0.5, SZ + 3.4), (t) => V(sX(t), 0.9, SZ), 36); pov(37.62, 37.94, (t) => V(sX(t) - 2.5, 2.2, SZ + 8), (t) => V(sX(t), 1.2, SZ), 48);
  pov(37.94, 38.72, (t) => V(sX(t) - 2, 2.4, SZ + 9), (t) => V(sX(t) + 1, 1.0, SZ), 50);
  pov(38.82, 40.26, (t) => V(sX(t) + 0.2, 0.35, SZ + 5.2), (t) => V(sX(t), 0.55, SZ), 30);
  close(40.26, 40.86, PIM, { az: -10, size: 1.3 });
  pov(40.86, 41.87, (t) => V(sX(t) + lerp(1, -4, u(t, 40.86, 41.87)), lerp(1.4, 3.5, u(t, 40.86, 41.87)), SZ + lerp(6, 12, u(t, 40.86, 41.87))), (t) => V(sX(t), 1.1, SZ), 44);
  // finale
  pov(41.87, 42.5, (t) => V(lerp(-6, 8, u(t, 41.87, 42.5)), lerp(12, 7, u(t, 41.87, 42.5)), lerp(5, 5.5, u(t, 41.87, 42.5))), S3(14, 0.6, 0), 52);
  pov(42.5, 43.53, (t) => V(xF(t) + 4.2, 1.0, 3.3), (t) => V(xB(t) - 1.0, 1.2, 0.3), 58, { roll: -5 });
  med(43.62, 44.24, PIM, { az: 15, el: -6, size: 2.4 });
  close(44.24, 44.89, PIM, { az: -12, size: 1.3 });
  shot(44.89, 45.71, { rig: 'push', at: S3(6.4, 1.9, -2.3), size: 5.0, az: 8, el: [0, 14], fov: 36, push: 1.08 });
  med(45.71, 46.4, MAYOR, { az: -12, el: -8, size: 2.4 });
  pov(46.4, 47.15, (t) => V(lerp(11.2, 10.6, u(t, 46.4, 47.15)), 0.9, 1.6), S3(4.2, 4.6, -6.0), 62);
}
const composer = makeComposer({ sat: 1.36, con: 1.1, bloom: 0.14 }); const SKY = makeSky();
const look = (t, cpos) => { SKY.update(cpos, false, composer.grade); sun.color.setHex(0xffe2b8); sun.intensity = 2.7; hemi.intensity = 0.6; const tg = sun.target.position; sun.position.copy(tg).add(V(-40, 55, 45)); };
makeRenderer({ CINE, camOf: dynamicCam(CINE), setup, fx, look, composer, DURATION, impacts: [0.62, 2.35, 12.25, 12.72, 15.5, 19.8, 24.7, 37.26, 37.52, 37.9] });
(async () => { await loadMo(['17_06f'], './mocap'); await sky('kloofendal_48d_partly_cloudy_puresky', { env: 0.9 }); build(); camera(); await ready(); window.ready = true; })();
