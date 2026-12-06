// market.js — COBBLEWICK kit (Studio v9.3): sunny colourful market town, hill, pond, carts with ROUND / SQUARE wheels,
// the exact "square wheel on a road of upside-down catenary arches" geometry, flying bread / apples, science stage.
// Wheel maths (side s, c = s/2): square on FLAT road -> axle bobs between s/2 and s/sqrt2; on arches y = c*sqrt2 - c*cosh(x/c)
// (arch width 2c*asinh(1), side = 2c) the axle height is CONSTANT = c*sqrt2 above the valleys.
import * as THREE from 'three';
import { scene, V, std, mesh, pbr } from './realkit.js';
import { Batch, texMat, plain, boxUV, house, GLASS, lampPost, flowers } from './world3d.js';
import { mat, rbox, STRIPES, CHECKER } from './eras.js';
import { leafyTrees } from './nature.js';
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)); export const sst = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const WS = 1.1, WC = WS / 2, ARCH_W = 2 * WC * Math.asinh(1), MEAN_H = (WS / 2) * 1.2732;
export const HUMP0 = 8 + (2 * (WS / 2) * Math.asinh(1)) / 2;   // apex of the first arch (valleys at x = 8 + k*w)
export const HILL = (x) => 9 * sst(30, 62, x);
export const sqFlat = (xc, s = WS) => { const q = Math.floor(xc / s), dx = xc - (q + 0.5) * s, a = Math.PI / 4 + Math.asin(clamp(dx * Math.SQRT2 / s, -1, 1)); return { y: (s / 2) * (Math.sin(a) + Math.cos(a)), rot: -(q * Math.PI / 2 + a) }; };
export const sqArch = (xc, x0 = 0, s = WS) => { const c = s / 2, w = 2 * c * Math.asinh(1), k = Math.round((xc - x0) / w), lx = xc - x0 - k * w; return { y: c * Math.SQRT2, rot: -(k * Math.PI / 2) - Math.atan(Math.sinh(lx / c)) }; };
export const archY = (x, x0 = 0, c = WC) => { const w = 2 * c * Math.asinh(1), k = Math.round((x - x0) / w), lx = x - x0 - k * w; return c * Math.SQRT2 - c * Math.cosh(lx / c); };
// ---------- canvas text plane
export function textPlane(txt, w, h, o = {}) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'); g.fillStyle = o.bg || '#f6d84a'; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 40); g.fill(); g.lineWidth = 22; g.strokeStyle = o.edge || '#7a3a12'; g.stroke();
  let fs = o.fs || 190; const lines = txt.split('\n'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${fs}px "DejaVu Sans"`; while (Math.max(...lines.map((l) => g.measureText(l).width)) > c.width - 110 && fs > 30) { fs -= 6; g.font = `bold ${fs}px "DejaVu Sans"`; }
  g.fillStyle = o.fg || '#7a2a10'; lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * fs * 1.08)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
// ---------- wheels
const WOOD = (c) => texMat('planks', c, { r: 0.7 });
export function squareWheel(s = WS, col = '#e8a03a') { const g = new THREE.Group(), th = 0.2 * s / WS * 1.0;
  g.add(mesh(rbox(s, s, th, 0.05 * s), WOOD(col), 0, 0, 0)); const dk = plain('#5a2e10'), st = plain('#2e2e38', { r: 0.4, m: 0.6 });
  for (const sg of [1, -1]) { const b = mesh(new THREE.BoxGeometry(s * 1.18, 0.09 * s, th + 0.04), dk, 0, 0, 0); b.rotation.z = sg * Math.PI / 4; g.add(b); }   // X brace (makes the rotation readable)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const cp = mesh(new THREE.BoxGeometry(0.2 * s, 0.2 * s, th + 0.07), st, sx * (s / 2 - 0.08 * s), sy * (s / 2 - 0.08 * s), 0); g.add(cp); const rv = mesh(new THREE.SphereGeometry(0.032 * s, 8, 6), plain('#d8d8e0', { m: 0.8, r: 0.3 }), sx * (s / 2 - 0.08 * s), sy * (s / 2 - 0.08 * s), (th + 0.07) / 2 + 0.01); g.add(rv); }
  const hub = mesh(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, th + 0.14, 14), st, 0, 0, 0); hub.rotation.x = Math.PI / 2; g.add(hub); return g; }
export function roundWheel(r = 0.55, col = '#c8842a') { const g = new THREE.Group(), th = 0.18 * r / 0.55; const rim = mesh(new THREE.TorusGeometry(r - 0.04, 0.05 * r / 0.55, 8, 28), plain('#2e2e38', { r: 0.4, m: 0.6 }), 0, 0, 0); g.add(rim);
  const body = mesh(new THREE.CylinderGeometry(r - 0.03, r - 0.03, th, 28), WOOD(col), 0, 0, 0); body.rotation.x = Math.PI / 2; g.add(body);
  for (let i = 0; i < 4; i++) { const sp = mesh(new THREE.BoxGeometry(2 * r - 0.1, 0.08 * r / 0.55, th + 0.03), plain('#5a2e10'), 0, 0, 0); sp.rotation.z = i * Math.PI / 4; g.add(sp); }
  const hub = mesh(new THREE.CylinderGeometry(0.1, 0.1, th + 0.1, 12), plain('#2e2e38', { m: 0.6 }), 0, 0, 0); hub.rotation.x = Math.PI / 2; g.add(hub); return g; }
// ---------- cart: x forward, wheels outside the rails.  set({x,z,dir,kind:'sq'|'rd',road:'flat'|'arch',k,arch0,show})
export function makeCart(o = {}) { const g = new THREE.Group(); g.visible = false; scene.add(g); const body = new THREE.Group(); g.add(body); const wood = WOOD(o.color || '#d8884a'), dark = plain('#5a3418'), trim = plain(o.trim || '#2a6ab8', { r: 0.5 });
  body.add(mesh(rbox(2.4, 0.1, 1.2, 0.03), wood, 0, 0.30, 0)); for (const sz of [-1, 1]) body.add(mesh(rbox(2.4, 0.3, 0.07, 0.02), trim, 0, 0.47, sz * 0.6)); for (const sx of [-1, 1]) body.add(mesh(rbox(0.07, 0.3, 1.2, 0.02), trim, sx * 1.2, 0.47, 0));
  for (const sz of [-1, 1]) { body.add(mesh(new THREE.BoxGeometry(1.35, 0.07, 0.07), dark, -1.85, 0.62, sz * 0.4)); } body.add(mesh(new THREE.BoxGeometry(0.07, 0.07, 0.95), dark, -2.5, 0.62, 0));
  for (const sx of [-1.1, 1.1]) { const ax = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 8), dark, sx, 0, 0); ax.rotation.x = Math.PI / 2; g.add(ax); ax.userData.axle = sx; }
  const cargo = new THREE.Group(); body.add(cargo);
  if (o.cargo === 'bread') { for (const [x, z] of [[-0.6, 0], [0.2, -0.28], [0.2, 0.28], [0.85, 0]]) { const bk = mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.3, 14), plain('#b87a3a'), x, 0.5, z); cargo.add(bk); for (let i = 0; i < 4; i++) { const lf = mesh(new THREE.SphereGeometry(0.2, 10, 8), plain(i % 2 ? '#e0a050' : '#d08a3a'), x + (i - 1.5) * 0.09, 0.72 + (i % 2) * 0.09, z + (i % 2 ? 0.08 : -0.08)); lf.scale.set(1.7, 0.8, 0.9); lf.rotation.z = (i - 1.5) * 0.25; cargo.add(lf); } } }
  if (o.cargo === 'apples') { for (const [x, z] of [[-0.55, 0], [0.5, 0]]) { cargo.add(mesh(rbox(0.9, 0.3, 0.9, 0.03), wood, x, 0.5, z)); for (let i = 0; i < 20; i++) { const a = mesh(new THREE.SphereGeometry(0.11, 10, 8), plain(i % 5 === 0 ? '#e8c82a' : '#d8281e', { r: 0.35 }), x + ((i % 5) - 2) * 0.17, 0.72 + (i > 9 ? 0.15 : 0), z + (Math.floor(i / 5) % 2 - 0.5) * 0.4 + (i % 3) * 0.05); cargo.add(a); } } }
  if (o.cargo === 'seat') { cargo.add(mesh(rbox(0.95, 0.16, 0.45, 0.04), plain('#c8282a'), -0.2, 0.46, 0.2)); cargo.add(mesh(rbox(0.1, 0.55, 0.45, 0.03), plain('#c8282a'), -0.7, 0.78, 0.36)); const pole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), dark, 1.0, 1.1, 0); cargo.add(pole); const fl = mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshStandardMaterial({ color: 0xf2c63a, side: THREE.DoubleSide }), 1.35, 1.75, 0); cargo.add(fl); g.userData.flag = fl; }
  const wheels = []; for (const sx of [-1.1, 1.1]) for (const sz of [-0.86, 0.86]) { const w = new THREE.Group(); const sq = squareWheel(WS, o.wcol || '#e8a03a'), rd = roundWheel(0.55, o.wcol || '#c8842a'); w.userData = { sq, rd, sx, sz }; w.add(sq, rd); g.add(w); wheels.push(w); }
  const C = { g, body, cargo, wheels, dust: 0,
    set({ x = 0, z = 0, dir = 1, kind = 'sq', road = 'flat', k = 1, arch0 = HUMP0, lane = 0.03, show = true, cargoOn = true }) { g.visible = show; if (!show) return C; cargo.visible = cargoOn; g.position.set(x, 0, z); g.rotation.y = dir < 0 ? Math.PI : 0; const ys = [];
      for (const w of wheels) { const lx = w.userData.sx, ax = x + dir * lx, u = dir * ax; w.userData.sq.visible = kind === 'sq'; w.userData.rd.visible = kind === 'rd'; let h, rot;
        const gy = (road === 'arch' ? lane : HILL(ax) + 0.03);
        if (kind === 'rd') { h = 0.55; rot = -u / 0.55; } else if (road === 'arch') { const r = sqArch(u, arch0); h = r.y; rot = r.rot; } else { const r = sqFlat(u); h = MEAN_H + k * (r.y - MEAN_H); rot = r.rot; }
        const yy = gy + h; w.position.set(lx, yy, w.userData.sz); w.rotation.z = rot; if (w.userData.sz > 0) ys[lx > 0 ? 1 : 0] = yy; }
      const yr = ys[0], yf = ys[1]; body.position.set(0, (yr + yf) / 2, 0); body.rotation.z = Math.atan2(yf - yr, 2.2); return C; } };
  return C; }
// ---------- flying cargo pools (bread loaves, apples, hat, lunch): ballistic with one bounce
export class Flyers { constructor(geo, material, n, scl = [1, 1, 1]) { this.im = new THREE.InstancedMesh(geo, material, n); this.im.frustumCulled = false; this.im.castShadow = true; scene.add(this.im); this.it = Array(n).fill(null); this.n = n; this.scl = scl; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); }
  set(i, it) { this.it[i] = { gy: 0.12, spin: [3, 2, 1], ...it }; }
  update(t) { for (let i = 0; i < this.n; i++) { const a = this.it[i]; if (!a || t < a.t0) { this.S.set(0, 0, 0); this.P.set(0, -50, 0); this.M.compose(this.P, this.Q.identity(), this.S); this.im.setMatrixAt(i, this.M); continue; }
      const tau = t - a.t0, vy = a.v[1], gy = a.gy, tl = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, a.o[1] - gy))) / 9.8; let x, y, z, sp = Math.min(tau, tl);
      if (tau < tl) { x = a.o[0] + a.v[0] * tau; z = a.o[2] + a.v[2] * tau; y = a.o[1] + vy * tau - 4.9 * tau * tau; } else { const tp = tau - tl, vb = 0.32 * (9.8 * tl - vy), th = 2 * vb / 9.8, tt = Math.min(tp, th * 2.2); x = a.o[0] + a.v[0] * tl + a.v[0] * 0.25 * tt; z = a.o[2] + a.v[2] * tl + a.v[2] * 0.25 * tt; y = tp < th ? gy + vb * tp - 4.9 * tp * tp : gy; }
      this.E.set(a.spin[0] * sp, a.spin[1] * sp, a.spin[2] * sp); this.Q.setFromEuler(this.E); this.P.set(x, Math.max(gy, y), z); this.S.set(...(a.scale || this.scl)); this.M.compose(this.P, this.Q, this.S); this.im.setMatrixAt(i, this.M); }
    this.im.instanceMatrix.needsUpdate = true; } }
// ---------- hump road: lane whose arches rise behind a digging front
export function humpRoad({ x0 = 8, x1 = 20, w = 3.6, arch0 = HUMP0 } = {}) { const nx = Math.round((x1 - x0) / 0.06), nz = 8; const geo = new THREE.PlaneGeometry(x1 - x0, w, nx, nz); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { P.setX(i, P.getX(i) + (x0 + x1) / 2); uv.setXY(i, uv.getX(i) * (x1 - x0) / 2.2, uv.getY(i) * w / 2.2); }
  const m = pbr('dry_ground_01', [1, 1], { tint: '#ffffff', rough: 1 }); m.map.repeat.set(1, 1); m.vertexColors = true; const col = new Float32Array(P.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const M = new THREE.Mesh(geo, m); M.receiveShadow = true; M.castShadow = true; scene.add(M);
  M.userData.set = (front) => { for (let i = 0; i < P.count; i++) { const x = P.getX(i), a = 1 - sst(front - 1.4, front - 0.1, x), edge = 1 - sst(w / 2 - 0.35, w / 2, Math.abs(P.getZ(i))) * 0.85; const h = a * edge * archY(x, arch0); P.setY(i, 0.03 + h); const k = clamp(h / (WC * 0.4142), 0, 1); col[i * 3] = 0.62 + 0.38 * k; col[i * 3 + 1] = 0.44 + 0.46 * k; col[i * 3 + 2] = 0.26 + 0.36 * k; } P.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); };
  M.userData.set(x0 - 5); return M; }
// ---------- world
export function cobblewick() {
  const A = {}, B = new Batch(); const LEN = 600;
  // terrain (hill beyond x=30) + street following it
  const tg = new THREE.PlaneGeometry(LEN, 360, LEN, 36); tg.rotateX(-Math.PI / 2); { const P = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < P.count; i++) { P.setY(i, HILL(P.getX(i)) - 0.02); uv.setXY(i, uv.getX(i) * 80, uv.getY(i) * 48); } tg.computeVertexNormals(); }
  const grass = pbr('aerial_grass_rock', [1, 1], { tint: '#7ed44a', rough: 1 }); const G = new THREE.Mesh(tg, grass); G.receiveShadow = true; scene.add(G);
  const SX0 = -48, SX1 = 100, sg = new THREE.PlaneGeometry(SX1 - SX0, 9.4, (SX1 - SX0) * 2, 2); sg.rotateX(-Math.PI / 2); { const P = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < P.count; i++) { P.setX(i, P.getX(i) + (SX0 + SX1) / 2); P.setY(i, HILL(P.getX(i)) + 0.025); uv.setXY(i, uv.getX(i) * (SX1 - SX0) / 3, uv.getY(i) * 3); } sg.computeVertexNormals(); }
  const St = new THREE.Mesh(sg, pbr('gravel_floor_02', [1, 1], { tint: '#e8c898', rough: 1 })); St.receiveShadow = true; scene.add(St);
  // houses (colourful, brick / plaster / siding)
  const WALL = ['#f6c85a', '#e8705a', '#62c0e0', '#8ad86a', '#f0929a', '#f4dcb0', '#b8a0e8', '#f0a050'], ROOF = ['#c8442a', '#2a6ab8', '#1a9a8a', '#e87a2a', '#8a2a6a'], KIND = ['plaster', 'brick', 'siding', 'plaster'];
  for (let i = 0, x = -44; x < 30; i++, x += 8.6) { const ro = (n) => ({ wall: WALL[(i * 3 + n) % 8], roof: ROOF[(i + n) % 5], kind: KIND[(i + n) % 4], w: 7.4 + (i % 3) * 0.6, d: 6, h: 4.2 + ((i + n) % 3) * 0.7, seed: i * 2 + n + 1, shutter: ['#2a6ab8', '#c8342a', '#1a8a5a'][(i + n) % 3], door: ['#c8342a', '#2a6ab8', '#f2a82a'][i % 3], flowers: true });
    house(B, x, -12.8, 0, ro(0)); house(B, x + 4.3, 12.8, Math.PI, ro(1)); }
  for (const [x, z, ry] of [[44, -14, 0], [52, 14, Math.PI], [60, -15, 0]]) house(B, x, z, ry, { wall: '#f4dcb0', roof: '#c8442a', kind: 'plaster', h: 4.6, seed: 5, w: 8 });
  // market stalls on the back side
  const SC = [['#e8282a', '#ffffff'], ['#1a8ad8', '#ffffff'], ['#f2c63a', '#e8282a'], ['#2aa860', '#ffffff'], ['#e87ad0', '#ffffff'], ['#f08a2a', '#ffffff']];
  const GOODS = [['#d8281e', '#e8c82a'], ['#f08a2a', '#f2c63a'], ['#e8a050', '#c87a3a'], ['#4ab84a', '#d8281e'], ['#8a5ad8', '#f0a0d8'], ['#f2e6c8', '#d8b878']];
  A.stalls = []; for (let i = 0, x = -38; x < 3; i++, x += 7.2) { if (Math.abs(x - 0) < 0.1 || (x > -26 && x < -20.5)) { A.stalls.push(null); } const cols = SC[i % 6], gd = GOODS[i % 6], z = -6.0; A.stalls.push(x);
    const cm = STRIPES(cols, 8, [1, 1]); for (const sx of [-1.7, 1.7]) B.add(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 6), plain('#6a4220'), x + sx, 1.45, z + 1.05); for (const sx of [-1.7, 1.7]) B.add(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 6), plain('#6a4220'), x + sx, 1.15, z - 0.9);
    B.add(new THREE.PlaneGeometry(3.8, 2.7), cm, x, 2.62, z + 0.1, 0, -Math.PI / 2 + 0.22, 0); B.add(new THREE.BoxGeometry(3.8, 0.12, 0.12), plain(cols[0]), x, 2.18, z + 1.45); B.add(boxUV(3.2, 0.9, 0.9, 1.2), texMat('planks', '#d8a060', { r: 0.7 }), x, 0.45, z + 0.7); B.add(boxUV(3.4, 0.08, 1.1, 1.2), texMat('planks', '#e8b878', { r: 0.7 }), x, 0.92, z + 0.7);
    for (let k = 0; k < 14; k++) B.add(new THREE.SphereGeometry(0.15, 8, 6), plain(gd[k % 2], { r: 0.4 }), x - 1.3 + (k % 7) * 0.43, 1.07 + (k > 6 ? 0.2 : 0), z + 0.55 + (k > 6 ? 0.1 : 0.3)); }
  // barrels / crates / hay bales / planters on the front side (z>0), bunting across the street
  for (let i = 0; i < 26; i++) { const x = -40 + i * 2.9 + (i % 3) * 0.5, z = 9.4 + (i % 2) * 0.3; if (i % 3 === 0) B.add(new THREE.CylinderGeometry(0.4, 0.34, 0.8, 12), texMat('planks', '#a8683a', { r: 0.8 }), x, 0.4, z); else if (i % 3 === 1) B.add(boxUV(0.8, 0.7, 0.8, 1), texMat('planks', '#d8a060', { r: 0.8 }), x, 0.35, z); else { B.add(new THREE.CylinderGeometry(0.34, 0.3, 0.45, 10), plain('#c8603a'), x, 0.22, z); B.add(new THREE.SphereGeometry(0.34, 8, 6), plain(['#e84a8a', '#f2c63a', '#e8282a', '#fff'][i % 4]), x, 0.62, z); } }
  const bunt = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.5, 3), new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide }), 14 * 30); let bi = 0; const bm = new THREE.Matrix4(), BC = [0xe8282a, 0xf2c63a, 0x1a8ad8, 0x2aa860, 0xe87ad0, 0xf08a2a];
  for (let k = 0; k < 14; k++) { const x = -42 + k * 5.6; for (let j = 0; j < 30; j++) { const u = (j + 0.5) / 30, z = -10 + u * 20, y = 5.9 - 1.1 * Math.sin(Math.PI * u); bm.compose(V(x, y - 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI)), V(1, 1, 1)); bunt.setMatrixAt(bi, bm); bunt.setColorAt(bi++, new THREE.Color(BC[(j + k) % 6])); } }
  scene.add(bunt); const stringM = std('#3a2a1a'); for (let k = 0; k < 14; k++) { const x = -42 + k * 5.6, pts = []; for (let j = 0; j <= 20; j++) { const u = j / 20; pts.push(V(x, 5.9 - 1.1 * Math.sin(Math.PI * u), -10 + u * 20)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a2a1a }))); }
  // Pim's workshop (open front) at x=14, back side
  { const x = 14, z = -6.4; B.add(boxUV(7.2, 3.4, 0.25, 1.6), texMat('planks', '#b8783a', { r: 0.8 }), x, 1.7, z - 1.4); B.add(boxUV(0.25, 3.4, 3, 1.6), texMat('planks', '#b8783a', { r: 0.8 }), x - 3.5, 1.7, z); B.add(boxUV(0.25, 3.4, 3, 1.6), texMat('planks', '#b8783a', { r: 0.8 }), x + 3.5, 1.7, z);
    B.add(boxUV(7.9, 0.2, 3.9, 1.6), texMat('tiles', '#2a9ad0', { r: 0.7 }), x, 3.55, z + 0.2, 0, 0.12, 0); B.add(boxUV(6.4, 0.9, 0.9, 1.2), texMat('planks', '#e8b878', { r: 0.7 }), x - 0.2, 0.45, z + 0.6); B.add(boxUV(6.8, 0.1, 1.2, 1.2), texMat('planks', '#f0c488', { r: 0.7 }), x - 0.2, 0.93, z + 0.6);
    for (let i = 0; i < 3; i++) { const w = squareWheel(0.9, ['#e8a03a', '#e86a3a', '#f2c63a'][i]); w.position.set(x - 2.6 + i * 1.15, 2.2, z - 1.2); scene.add(w); } A.shop = V(x, 0, z); const sign = textPlane('PIM\'S\nSQUARE\nWHEELS', 2.7, 2.1, { bg: '#f6d84a', fs: 230 }); sign.position.set(x + 1.6, 4.7, z + 2.28); scene.add(sign); A.shopSign = sign; }
  // flagpole with a rooster vane (the hat ends up on top)
  { const x = 4, z = -8.4; B.add(new THREE.CylinderGeometry(0.1, 0.16, 9, 10), plain('#f4ecdc'), x, 4.5, z); B.add(new THREE.SphereGeometry(0.28, 10, 8), plain('#f2c63a', { m: 0.8, r: 0.3 }), x, 9.15, z); A.hatTop = V(x, 9.5, z); const fl = mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ color: 0xe8282a, side: THREE.DoubleSide }), x + 1.2, 8.1, z); fl.userData.tick = (t) => { fl.rotation.y = 0.2 * Math.sin(t * 3); fl.scale.x = 0.9 + 0.1 * Math.sin(t * 6); }; scene.add(fl); }
  // town gate sign
  { const x = -43; for (const sz of [-1, 1]) B.add(new THREE.CylinderGeometry(0.3, 0.38, 7.2, 10), texMat('planks', '#a8683a', { r: 0.8 }), x, 3.6, sz * 8.2); B.add(boxUV(0.5, 0.5, 17.4, 1.2), texMat('planks', '#a8683a', { r: 0.8 }), x, 7.3, 0); const sg2 = textPlane('COBBLE\nWICK', 5.6, 3.3, { bg: '#f6d84a', fs: 300, fg: '#c8282a' }); sg2.position.set(x + 0.32, 5.4, 0); sg2.rotation.y = Math.PI / 2; scene.add(sg2); const sg3 = sg2.clone(); sg3.position.x = x - 0.32; sg3.rotation.y = -Math.PI / 2; scene.add(sg3); A.gate = V(x, 5.4, 0); }
  B.flush(scene);
  // pond + park at the street end
  { const px = -62, pz = 6, wat = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshPhysicalMaterial({ color: 0x32b4ee, roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.92, envMapIntensity: 1.4 })); wat.rotation.x = -Math.PI / 2; wat.position.set(px, 0.08, pz); scene.add(wat);
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; scene.add(mesh(new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.2, 0), plain(['#8a8078', '#a89a8a', '#78706a'][i % 3], { r: 0.9 }), px + Math.cos(a) * 10.2, 0.2, pz + Math.sin(a) * 10.2)); }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 3 + (i % 7), lp = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 14), plain('#3a9a3a'), px + Math.cos(a) * r, 0.1, pz + Math.sin(a) * r, false); scene.add(lp); if (i % 4 === 0) scene.add(mesh(new THREE.SphereGeometry(0.17, 8, 6), plain('#f088c8'), px + Math.cos(a) * r, 0.2, pz + Math.sin(a) * r, false)); }
    for (let i = 0; i < 24; i++) { const a = 3.2 + i * 0.16, rd = mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.5, 5), plain('#4a9a2a'), px + Math.cos(a) * 11, 0.75, pz + Math.sin(a) * 11, false); scene.add(rd); }
    const dock = new Batch(); dock.add(boxUV(8, 0.25, 2.4, 1), texMat('planks', '#b8783a', { r: 0.8 }), px + 7.2, 0.34, pz + 0.5); for (const sx of [-1, 1]) for (const sz of [-1, 1]) dock.add(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 6), plain('#6a4220'), px + 7.2 + sx * 3.6, 0.1, pz + 0.5 + sz * 1.0); dock.flush(scene); A.pond = V(px, 0, pz); A.dock = V(px + 4.0, 0.46, pz + 0.5); }
  // trees (leaves), hill trees, bushes
  leafyTrees([[-46, 10.5, 1.2, 'oak', 1], [-46, -10.5, 1.1, 'maple', 2], [-70, -8, 1.3, 'oak', 3], [-68, 20, 1.2, 'blossom', 4], [-50, 24, 1.2, 'oak', 5], [30, 17, 1.0, 'blossom', 6], [30, -17, 1.1, 'oak', 7], [36, -18, 1.2, 'maple', 8], [44, 19, 1.2, 'oak', 9], [-20, -22, 1.4, 'oak', 10], [8, -23, 1.3, 'maple', 11], [-30, 24, 1.3, 'oak', 12], [20, 25, 1.4, 'blossom', 13], [52, -19, 1.3, 'autumn', 14, HILL(52)], [58, 19, 1.2, 'oak', 15, HILL(58)]]);
  A.humps = humpRoad({ x0: 8, x1: 21 }); A.fly = {};
  return A; }
// ---------- science stage (behind the town at z=-120): big wheels, axle trace, a teacup that rides the axle
export function scienceStage() { const S = new THREE.Group(); S.position.set(0, 0, -120); scene.add(S); const SD = 2.0, c = SD / 2, w = 2 * c * Math.asinh(1), X0 = -11;
  const floor = mesh(new THREE.BoxGeometry(34, 0.2, 13), CHECKER('#ffb84a', '#ffe9a8', [10, 4]), 0, -0.1, 2); S.add(floor); S.add(mesh(new THREE.BoxGeometry(60, 20, 0.4), plain('#bfe6ff'), 0, 9, -6, false));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), STRIPES(['#8ed0ff', '#a8dcff'], 12, [1, 1])); wall.position.set(0, 9, -5.7); S.add(wall);
  // arch lane (shown in demo 3): width 9, same maths as the town humps
  const ag = new THREE.PlaneGeometry(34, 9, 640, 4); ag.rotateX(-Math.PI / 2); const P = ag.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.02 + archY(P.getX(i), 0, c) * 1.0); ag.computeVertexNormals(); const arch = new THREE.Mesh(ag, pbr('dry_ground_01', [8, 3], { tint: '#f0c890', rough: 1 })); arch.receiveShadow = true; S.add(arch); arch.visible = false;
  const sq = squareWheel(SD, '#f0a030'), rd = roundWheel(1.0, '#e0842a'); S.add(sq, rd); sq.visible = rd.visible = false;
  const hub = mesh(new THREE.SphereGeometry(0.2, 14, 10), std('#ff2a5a', { e: 0xff2a5a, ei: 0.8 }), 0, 0, 0.35); S.add(hub);
  const rod = mesh(new THREE.BoxGeometry(0.1, 0.1, 1.5), plain('#4a4a52'), 0, 0, 0.9); S.add(rod); const shelf = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 18), plain('#e8e8f0'), 0, 0, 1.55); S.add(shelf);
  const cup = new THREE.Group(); { const pr = [[0.0, 0], [0.28, 0], [0.36, 0.05], [0.42, 0.4], [0.4, 0.42], [0.34, 0.1], [0, 0.07]].map(([x, y]) => new THREE.Vector2(x, y)); cup.add(mesh(new THREE.LatheGeometry(pr, 20), plain('#ffffff', { r: 0.2 }), 0, 0, 0)); cup.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 16), plain('#8a3a12'), 0, 0.33, 0)); const hd = mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12), plain('#ffffff'), 0.46, 0.22, 0); cup.add(hd); } S.add(cup);
  const NT = 260, tr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), std('#ff2a5a', { e: 0xff2a5a, ei: 0.7 }), NT); tr.frustumCulled = false; S.add(tr); const M = new THREE.Matrix4();
  const lvl = mesh(new THREE.BoxGeometry(34, 0.035, 0.035), std('#2a6aff', { e: 0x2a6aff, ei: 0.9 }), 0, 1, 0.35, false); S.add(lvl); lvl.visible = false;
  const lvlLo = mesh(new THREE.BoxGeometry(34, 0.03, 0.03), std('#2aff8a', { e: 0x2aff8a, ei: 0.9 }), 0, 1.0, 0.35, false), lvlHi = mesh(new THREE.BoxGeometry(34, 0.03, 0.03), std('#ff9a2a', { e: 0xff9a2a, ei: 0.9 }), 0, 1.4142, 0.35, false); S.add(lvlLo, lvlHi); lvlLo.visible = lvlHi.visible = false;
  const splash = null; const st = { S, floor, arch, sq, rd, hub, cup, tr, base: V(0, 0, -120),
    // mode: 'rd' | 'sq' | 'arch'; x: axle x on the stage (world = stage + x)
    show(mode, x) { arch.visible = mode === 'arch'; floor.visible = true; sq.visible = mode !== 'rd'; rd.visible = mode === 'rd'; lvl.visible = mode !== 'sq'; lvlLo.visible = lvlHi.visible = mode === 'sq';
      const f = (xx) => mode === 'rd' ? { y: 1.0, rot: -xx / 1.0 } : mode === 'sq' ? sqFlat(xx, SD) : sqArch(xx, 0, SD); const r = f(x), gy = mode === 'arch' ? 0.02 : 0;
      const W = mode === 'rd' ? rd : sq; W.position.set(x, gy + r.y, 0); W.rotation.z = r.rot; hub.position.set(x, gy + r.y, 0.35); rod.position.set(x, gy + r.y, 0.9); shelf.position.set(x, gy + r.y - 0.05, 1.55); cup.position.set(x, gy + r.y, 1.55);
      lvl.position.y = gy + (mode === 'rd' ? 1.0 : c * Math.SQRT2);
      for (let i = 0; i < NT; i++) { const xx = X0 + i * 0.1; if (xx > x - 0.15) { M.makeScale(0, 0, 0); tr.setMatrixAt(i, M); continue; } M.makeTranslation(xx, gy + f(xx).y, 0.35); tr.setMatrixAt(i, M); } tr.instanceMatrix.needsUpdate = true; return r; } };
  return st; }
