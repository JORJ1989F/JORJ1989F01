/* Story mode drawn in 3D. The game's logic, levels and hitboxes are untouched: this file only reads them.
   One world unit is one game pixel; the z=0 plane lines up exactly with the 2D picture.
   Produced by Jack Orville Rose Jr. */
import * as THREE from './vendor/three.module.js';
import { petBuilders } from './pets3d.js';
import { themeKit } from './theme3d.js';
import { mergeScenery } from './merge.js';

const D = 900, CY = 220, SHADOW = window.CQB ? window.CQB.shadow : 1024;
const cv = document.createElement('canvas');
let R = null, scene, camera, sun, hemi, world = null, built = null, lastTheme = -1, broken = false;

/* ---------- materials and shapes ---------- */
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr_ = (a, b) => a + rnd() * (b - a), pick = l => l[rnd() * l.length | 0];
const MC = new Map();
const MADE = [];
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; MADE.push(t); return t; }
let weave;
function std(color, o) { const key = color + JSON.stringify(o || {}); let m = MC.get(key); if (!m) { m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .85 }, o)); MC.set(key, m); } return m; }
function cloth(color) { if (!weave) { weave = canvasTex(128, 128, g => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? '#ffffff' : '#c8c8c8'; g.fillRect(rr_(0, 128), rr_(0, 128), rnd() < .5 ? 4 : 1, 2); } }); weave.repeat.set(2, 2); } return std(color, { map: weave, bumpMap: weave, bumpScale: .8, roughness: .95 }); }
const flat = (color, o) => { const key = 'f' + color + JSON.stringify(o || {}); let m = MC.get(key); if (!m) { m = new THREE.MeshBasicMaterial(Object.assign({ color }, o)); MC.set(key, m); } return m; };
const G = {};
const geo = (k, fn) => G[k] || (G[k] = fn());
const SPH = () => geo('s', () => new THREE.SphereGeometry(1, 20, 14)), BOX = () => geo('b', () => new THREE.BoxGeometry(1, 1, 1)), CYL = () => geo('c', () => new THREE.CylinderGeometry(1, 1, 1, 18)), CONE = () => geo('n', () => new THREE.ConeGeometry(1, 1, 14)), PLN = () => geo('p', () => new THREE.PlaneGeometry(1, 1));
const TOR = (t, arc = Math.PI * 2) => geo('t' + t + '_' + arc, () => new THREE.TorusGeometry(1, t, 8, 28, arc));
function put(g, gm, mat, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) { const m = new THREE.Mesh(gm, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rz; m.castShadow = m.receiveShadow = true; g.add(m); return m; }
const ball = (g, mat, x, y, z, rx, ry = rx, rz = rx, a = 0) => put(g, SPH(), mat, x, y, z, rx, ry, rz, a);
const box = (g, mat, x, y, z, w, h, d, a = 0) => put(g, BOX(), mat, x, y, z, w, h, d, a);
const cyl = (g, mat, x, y, z, r, h, a = 0, rz = r) => put(g, CYL(), mat, x, y, z, r, h, rz, a);
const cone = (g, mat, x, y, z, r, h, a = 0) => put(g, CONE(), mat, x, y, z, r, h, r, a);
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
let eyeW, eyeK;
const eye = (g, x, y, z, r, iris) => { eyeW = std('#ffffff', { roughness: .15 }); eyeK = std('#14101c', { roughness: .1 }); ball(g, eyeW, x, y, z, r, r * 1.1, r); const d = Math.hypot(x, z) || 1; ball(g, iris ? std(iris, { roughness: .1 }) : eyeK, x + r * .55, y, z + Math.sign(z) * r * .35, r * .62, r * .7, r * .62); ball(g, eyeK, x + r * .9, y, z + Math.sign(z) * r * .55, r * .36, r * .42, r * .36); ball(g, flat('#ffffff'), x + r * 1.05, y + r * .4, z + Math.sign(z) * r * .6, r * .18); };

const DOME = () => geo('d', () => new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2));
const PETS3 = petBuilders({ THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, TOR, DOME });

const KIT = themeKit({ THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, TOR, DOME, canvasTex, geo, D, CY });
let fxList = [], B0 = 0;

/* ---------- the cats (and Jewels) ---------- */
function catModel(c, w, h) {
  const g = new THREE.Group(), body = cloth(c.body), white = cloth('#f6f1ea'), dark = std('#1c1622'), pink = cloth('#ff9db4');
  const hs = c.hs, fat = c.fat, rx = w * (.46 + fat * .05), ry = h * (.33 + fat * .04), hr = Math.min(h * .37 * hs, w * .36 * hs + 3);
  const parts = { legs: [], tail: [], wings: [] };
  const torso = grp(g); parts.torso = torso;
  ball(torso, body, -w * .06, h * .36, 0, rx, ry, ry * .92);
  if (c.tux) ball(torso, white, w * .16, h * .31, ry * .42, rx * .48, ry * .78, ry * .6);
  if (c.stripe && !c.dog) for (const sx of [-.28, -.08, .12]) { const t = put(torso, TOR(.07, Math.PI), std(c.stripe), w * (sx - .02), h * .36, 0, ry * .93 * Math.sqrt(1 - Math.pow(sx / (.5), 2) * .7), ry * Math.sqrt(1 - Math.pow(sx / .5, 2) * .7), 1); t.rotation.y = Math.PI / 2; }
  if (c.patch) ball(torso, cloth(c.patch), -w * .24, h * .48, ry * .25, rx * .4, ry * .55, ry * .72);
  for (const [lx, lz] of [[-.32, 1], [-.22, -1], [.14, -1], [.24, 1]]) { const leg = grp(g, w * lx, h * .26, ry * .55 * lz); ball(leg, body, 0, -h * .1, 0, w * .09, h * .15, w * .09); ball(leg, c.tux ? white : body, w * .025, -h * .21, 0, w * .11, h * .06, w * .1); parts.legs.push(leg); }
  let prev = grp(torso, -w * .06 - rx * .86, h * .4, 0);
  for (let i = 0; i < 6; i++) { const seg = i ? grp(prev, -w * .055, h * .075, 0) : prev; ball(seg, c.stripe && i % 2 ? cloth(c.stripe) : (c.tux && i === 5 ? white : body), 0, 0, 0, h * (.085 - i * .006)); parts.tail.push(seg); prev = seg; }
  const head = grp(g, w * .27, h * .66, 0); parts.head = head; head.rotation.y = -.5;
  ball(head, body, 0, 0, 0, hr, hr * .92, hr * .98);
  if (c.dog) {
    ball(head, white, hr * .72, -hr * .24, 0, hr * .52, hr * .36, hr * .48);
    ball(head, cloth(c.patch), hr * .12, hr * .22, hr * .5, hr * .42, hr * .44, hr * .5);
    for (const s of [-1, 1]) ball(head, cloth(c.patch), -hr * .2, hr * .25, s * hr * .92, hr * .28, hr * .62, hr * .2, .35);
    ball(head, dark, hr * 1.2, -hr * .1, 0, hr * .17, hr * .13, hr * .17);
    ball(head, pink, hr * 1.0, -hr * .55, 0, hr * .14, hr * .18, hr * .12);
    const halo = put(g, TOR(.16), std('#ffd84a', { emissive: '#ffb020', emissiveIntensity: .9 }), w * .25, h * 1.2, 0, hr * .7, hr * .7, hr * .7); halo.rotation.x = Math.PI / 2; parts.halo = halo;
    for (const s of [-1, 1]) { const wg = grp(torso, -w * .12, h * .56, s * ry * .7); for (let i = 0; i < 4; i++) ball(wg, white, -w * (.07 + i * .085), h * (.1 + i * .045), s * 2, w * .15, h * (.085 - i * .012), 2.2, -.5 - i * .1); parts.wings.push(wg); }
  } else {
    for (const s of [-1, 1]) { const ear = cone(head, body, -hr * .08, hr * .92, s * hr * .56, hr * .36, hr * .66); ear.rotation.x = s * .28; const inn = cone(head, pink, hr * .12, hr * .88, s * hr * .55, hr * .2, hr * .42); inn.rotation.x = s * .28; }
    ball(head, c.tux ? white : cloth('#d9d4ce'), hr * .78, -hr * .3, 0, hr * .34, hr * .28, hr * .52);
    ball(head, pink, hr * 1.1, -hr * .18, 0, hr * .1, hr * .08, hr * .13);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const wk = box(head, flat('#fdf8f0'), hr * .9, -hr * .28 + k * hr * .11, s * hr * .78, .7, .7, hr * .8); wk.rotation.x = -s * k * .18; wk.rotation.y = s * .45; wk.castShadow = false; }
    if (c.stripe) for (const k of [-1, 0, 1]) ball(head, std(c.stripe), hr * .45, hr * .82, k * hr * .26, hr * .28, hr * .07, hr * .055, -.45);
  }
  const lids = std(c.eye || '#9fe870', { roughness: .1 });
  for (const s of [-1, 1]) eye(head, hr * .76, hr * .1, s * hr * .42, hr * (c.dog ? .2 : .23), c.eye);
  const collar = put(g, TOR(.16), cloth(c.collar || '#e63946'), w * .24, h * .44, 0, hr * .66, hr * .66, hr * .8); collar.rotation.set(Math.PI / 2, -.35, 0);
  if (c.bell) ball(g, std('#ffd34a', { metalness: .9, roughness: .25 }), w * .25 + hr * .62, h * .4, hr * .25, h * .07);
  if (c.bow) for (const s of [-1, 1]) cone(g, cloth('#e63946'), w * .25 + hr * .62, h * .42, hr * .25 + s * h * .07, h * .07, h * .13).rotation.x = -s * Math.PI / 2;
  return { g, parts, w, h };
}
function poseCat(m, run, air, t, sy) {
  const p = m.parts, h = m.h;
  const bob = run ? Math.abs(Math.sin(t * .45)) * h * .05 : Math.sin(t * .08) * h * .012;
  p.torso.position.y = bob; p.head.position.y = h * .66 + bob;
  p.legs.forEach((l, i) => { l.rotation.z = air ? (i < 2 ? -.75 : .75) * (air < 0 ? 1 : .55) : run ? Math.sin(t * .45 + (i % 2) * Math.PI + (i > 1 ? .8 : 0)) * .75 : 0; });
  p.tail.forEach((s, i) => { s.rotation.z = Math.sin(t * (run ? .25 : .1) - i * .5) * (i ? .16 : .25); });
  p.wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (.2 + Math.sin(t * (air ? .5 : .12)) * (air ? .7 : .2)); });
  m.g.scale.set(1 / (sy || 1), sy || 1, 1 / (sy || 1));
}

/* ---------- foes, built in the same units the 2D art used ---------- */
function foeModel(T) {
  const g = new THREE.Group(), a = grp(g), P = {};
  const dark = std('#1a1424'), pink = cloth('#ff9ab4');
  const angry = (x, y, z, s) => { for (const k of [-1, 1]) { const b = box(a, dark, x, y, k * z, 1.2, 1.3, s); b.rotation.x = -k * .45; } };
  if (T === 'mouse') { const m = cloth('#aeb0c8'); ball(a, m, -1, 9, 0, 13, 9.5, 9); ball(a, m, 9, 11, 0, 8, 7, 7); for (const s of [-1, 1]) { ball(a, m, 4, 18.5, s * 5.5, 2, 5.5, 5.5); ball(a, pink, 5.4, 18.5, s * 5.5, 1.2, 3.4, 3.4); eye(a, 13.5, 13, s * 3.2, 2.3); } ball(a, pink, 17, 10, 0, 2.2); P.legs = [-6, 6].flatMap(x => [-5, 5].map(z => ball(a, pink, x, 2.5, z, 3.6, 2.6, 2.6))); P.tail = grp(a, -12, 7, 0); for (let i = 0; i < 7; i++) ball(P.tail, pink, -i * 2.4, Math.sin(i * .5) * 4 + i, 0, 1.6); }
  else if (T === 'dog') { const m = cloth('#c98a4a'), d = cloth('#6e421d'), c = cloth('#f6dbb0'); ball(a, m, -2, 15, 0, 17, 10.5, 10); ball(a, c, 3, 10, 4, 9, 5, 7); ball(a, m, 14, 23, 0, 10); ball(a, c, 22, 19, 0, 7, 5, 5.5); ball(a, dark, 28.5, 21, 0, 2.8); for (const s of [-1, 1]) { ball(a, d, 9, 24, s * 9.5, 4.5, 9, 2.5, .4); eye(a, 20.5, 25, s * 4, 2.6); } angry(23, 29, 4, 6); ball(a, pink, 23, 13.5, 0, 2.6, 3.4, 2); put(a, TOR(.22), cloth('#e63946'), 11, 15.5, 0, 6.5, 6.5, 7).rotation.set(Math.PI / 2, .9, 0); P.legs = [[-11, 6], [-4, -6], [8, -6], [13, 6]].map(([x, z], i) => { const l = grp(a, x, 9, z); ball(l, i % 2 ? d : m, 0, -4.5, 0, 3.8, 5.4, 3.8); return l; }); P.tail = grp(a, -16, 19, 0); for (let i = 0; i < 6; i++) ball(P.tail, m, -i * 1.6, i * 2.4, 0, 2.6 - i * .2); }
  else if (T === 'roomba') { const m = std('#4a5165', { metalness: .6, roughness: .35 }); cyl(a, m, 0, 7, 0, 18, 8); cyl(a, std('#9aa3b8', { metalness: .7, roughness: .3 }), 0, 12, 0, 12, 3); put(a, TOR(.09), std('#20222c'), 0, 6, 0, 18, 18, 18).rotation.x = Math.PI / 2; P.lamp = ball(a, flat('#ff4a4a'), 9, 14.5, 5, 2.6); ball(a, flat('#8cf59a'), -5, 14, 7, 1.8); for (const s of [-1, 1]) eye(a, 15.5, 8, s * 6, 2.6, '#ff6a3a'); P.brush = grp(a, 18, 1.5, 0); for (let i = 0; i < 4; i++) { const k = grp(P.brush); k.rotation.y = i * Math.PI / 2; box(k, std('#ff8a3d'), 4, 0, 0, 8, 1.2, 1.2); } }
  else if (T === 'cucumber') { const m = std('#66c24e', { roughness: .5 }); ball(a, m, 0, 17, 0, 7.8, 17, 7.8); for (let i = 0; i < 16; i++) ball(a, std('#2a7a2a'), Math.cos(i * 2.4) * 7.2, 6 + (i % 7) * 3.6, Math.sin(i * 2.4) * 7.2, 1.2); for (const s of [-1, 1]) eye(a, 5.8, 24, s * 3.4, 2.7); angry(8.6, 28.5, 3.2, 4.4); ball(a, dark, 7.4, 17, 0, 1, 1.2, 3); }
  else if (T === 'sprayer') { const m = std('#5aaaf0', { roughness: .15, transparent: true, opacity: .9 }); cyl(a, m, 0, 12, 0, 9, 22); ball(a, m, 0, 23, 0, 9, 4, 9); cyl(a, std('#f6f8ff'), 0, 29, 0, 4.5, 8); box(a, cloth('#e63946'), 6, 31, 0, 12, 5, 6); box(a, cloth('#e63946'), -6, 23, 0, 3, 11, 3, -.6); box(a, std('#fff'), 8.4, 9, 0, 2, 6, 9); for (const s of [-1, 1]) eye(a, 8.2, 17, s * 3.3, 2.3, '#2a6fd0'); angry(10, 21, 3.2, 4); }
  else if (T === 'hairball') { const m = cloth('#a08c76'), k = std('#6d5e50'); P.roll = grp(a, 0, 11, 0); ball(P.roll, m, 0, 0, 0, 10.5); for (let i = 0; i < 46; i++) { const y = 1 - (i / 45) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996, v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r); const s = cone(P.roll, k, v.x * 11.5, v.y * 11.5, v.z * 11.5, 1, 6); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); } const face = grp(a, 0, 11, 0); for (const s of [-1, 1]) eye(face, 10, 2, s * 4, 2.9); for (const s of [-1, 1]) { const b = box(face, dark, 11.5, 6.5, s * 4, 1.2, 1.4, 6); b.rotation.x = -s * .4; } }
  else if (T === 'bee') { a.position.y = 9; const y = std('#f0b818', { roughness: .5 }); ball(a, y, 0, 0, 0, 10, 7.5, 7.5); for (const x of [-4, 2]) put(a, TOR(.2), dark, x, 0, 0, 6.8 - Math.abs(x) * .2, 6.8 - Math.abs(x) * .2, 7).rotation.y = Math.PI / 2; for (const s of [-1, 1]) { eye(a, 8, 2, s * 3.5, 2.3); box(a, dark, 9, 9, s * 3, 1, 7, 1, -.5); } cone(a, std('#555'), -12, 0, 0, 2, 6, Math.PI / 2); P.wings = [-1, 1].map(s => { const w = grp(a, 0, 5, s * 3); ball(w, std('#e4f2ff', { transparent: true, opacity: .7, roughness: .1 }), 0, 6, s * 2, 4.5, 7, 1.2); return w; }); }
  else if (T === 'crow' || T === 'bird') { const crow = T === 'crow', m = cloth(crow ? '#2e3150' : '#8d96c0'), d = cloth(crow ? '#1f2030' : '#4b5380'); ball(a, m, 0, 13, 0, 14, 9.5, 9); ball(a, m, 11, 19, 0, 6.8); cone(a, std('#ffb04d', { roughness: .4 }), 21, 17.5, 0, 3, 10, -Math.PI / 2); for (const s of [-1, 1]) eye(a, 14.5, 20.5, s * 4, 2.2, crow ? '#ff4a4a' : '#2a2a55'); if (crow) angry(16, 24.5, 4, 5); else ball(a, cloth('#4fd29a'), 8, 15, 0, 5, 3.5, 7); cone(a, d, -18, 12, 0, 4.5, 14, Math.PI / 2 - .2); P.wings = [-1, 1].map(s => { const w = grp(a, -2, 16, s * 8); ball(w, d, -2, 0, s * 8, 9, 2, 10); return w; }); }
  else if (T === 'bubble') { a.position.y = 15; put(a, SPH(), std('#bfe6ff', { transparent: true, opacity: .42, roughness: .02, metalness: .2, depthWrite: false }), 0, 0, 0, 15, 15, 15).castShadow = false; for (const s of [-1, 1]) { box(a, dark, s * 5, 2, 12, 5, 1.4, 1, -s * .45); box(a, dark, s * 5, -1, 12, 5, 1.4, 1, s * .45); } put(a, TOR(.25, Math.PI), dark, 0, -7, 12, 3, 3, 3); ball(a, flat('#ffffff'), -6, 7, 11, 3, 1.8, 1, .6); }
  else if (T === 'laser') { ball(a, flat('#ff2d2d'), 0, 0, 0, 9); ball(a, flat('#ffd0d0'), 3, 2, 7, 3.5); put(a, SPH(), flat('#ff3030', { transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, 20, 20, 20).castShadow = false; }
  else if (T === 'squirrel') { const m = cloth('#b5703a'), d = cloth('#7e4a22'), c = cloth('#f6e2c0'); ball(a, m, 0, 11, 0, 12, 10, 9); ball(a, c, 3, 8, 4, 6, 6, 6); ball(a, m, 9, 21, 0, 8); for (const s of [-1, 1]) { cone(a, d, 6, 29.5, s * 4.5, 3, 8); eye(a, 13.5, 23, s * 3.6, 2.5); } ball(a, std('#5a3416'), 16.5, 19, 0, 1.8); box(a, std('#ffffff'), 15.4, 14.6, 0, 1.6, 4, 3.4); P.tail = grp(a, -10, 9, 0); [[-7, 3, 6], [-13, 10, 8], [-15, 19, 8.6], [-12, 27, 8], [-6, 31, 6]].forEach(([x, y, r]) => ball(P.tail, m, x, y, 0, r)); P.legs = [[-4, 5], [-4, -5], [6, 5], [6, -5]].map(([x, z]) => ball(a, d, x, 2.5, z, 4.4, 3, 3)); }
  else if (T === 'skunk') { const m = cloth('#23232f'), w = cloth('#f6f6fa'); ball(a, m, 0, 12, 0, 15, 10, 9.5); ball(a, w, -1, 20.5, 0, 13, 2.6, 3.4); ball(a, m, 14, 15, 0, 7.6); ball(a, w, 15, 21.6, 0, 6, 1.6, 2); for (const s of [-1, 1]) { cone(a, m, 11.5, 22, s * 4.6, 2.6, 6); eye(a, 19, 17, s * 3.3, 2.3); } ball(a, cloth('#ff9ab8'), 21.6, 12.5, 0, 1.9); P.tail = grp(a, -12, 11, 0); [[-6, 5, 6], [-10, 13, 7.6], [-10, 22, 8], [-6, 30, 7]].forEach(([x, y, r]) => { ball(P.tail, m, x, y, 0, r); ball(P.tail, w, x + 1.5, y, r * .72, r * .34, r * .72, r * .34); }); P.legs = [[-7, 6], [-7, -6], [8, 6], [8, -6]].map(([x, z]) => ball(a, std('#101016'), x, 2.5, z, 4, 3, 3.4)); }
  else if (T === 'porcupine') { const m = cloth('#7a5c40'), c = cloth('#ecd3a6'); ball(a, m, -2, 12, 0, 12, 10, 9.5); ball(a, c, 9, 9, 0, 8, 5.6, 6.5); ball(a, std('#14101c'), 17, 9.5, 0, 2); for (const s of [-1, 1]) eye(a, 10.5, 13.5, s * 4.6, 2.3); const up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 70; i++) { const y = 1 - i / 69 * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), t = i * 2.39996, v = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r); if (v.x > .45 && v.y < .6) continue; const q = cone(a, std(i % 2 ? '#4a3a2a' : '#b89a74'), -2 + v.x * 13, 12 + v.y * 11, v.z * 10.5, 1.2, 9); q.quaternion.setFromUnitVectors(up, v); } P.legs = [[-7, 5], [-7, -5], [5, 5], [5, -5]].map(([x, z]) => ball(a, cloth('#4e3a26'), x, 2.5, z, 3.6, 2.6, 3)); }
  else if (T === 'toy') { const tilt = grp(a); tilt.rotation.x = 1.05; const o = std('#ff6a3a', { roughness: .35, emissive: '#801800', emissiveIntensity: .5 }); tilt.scale.setScalar(.72); cyl(tilt, o, 0, 0, 0, 14, 3); put(tilt, TOR(.2), o, 0, 0, 0, 13, 13, 13).rotation.x = Math.PI / 2; put(tilt, TOR(.18), std('#ffffff'), 0, 1.8, 0, 8, 8, 8).rotation.x = Math.PI / 2; put(a, SPH(), flat('#ff9628', { transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, 16, 16, 10).castShadow = false; P.spin = tilt; }
  else return null;
  return { g, a, P };
}
function powModel(k) { const g = new THREE.Group(); if (k === 'mag') { const red = std('#e83a40', { roughness: .25 }), tip = std('#dfe5f0', { metalness: .9, roughness: .2 }); put(g, TOR(.34, Math.PI), red, 0, -1, 0, 10, 10, 10).rotation.z = Math.PI; for (const s of [-1, 1]) { box(g, red, s * 10, 3, 0, 6.8, 8, 6.8); box(g, tip, s * 10, 10, 0, 6.8, 6, 6.8); } } else if (k === 'shield') { const sh = geo('shield', () => { const s = new THREE.Shape(); s.moveTo(0, 14); s.lineTo(12, 9); s.quadraticCurveTo(11, -8, 0, -14); s.quadraticCurveTo(-11, -8, -12, 9); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 2, bevelSegments: 2 }); }); put(g, sh, std('#3f8ee8', { metalness: .7, roughness: .3 }), 0, 0, -3); put(g, sh, std('#dff0ff', { metalness: .8, roughness: .2 }), 0, 0, 1.5, .55, .55, 1); } else { ball(g, std('#ff5a5a', { roughness: .2, emissive: '#801010', emissiveIntensity: .4 }), 0, 3, 0, 10, 12, 10); cone(g, std('#ff5a5a'), 0, -10, 0, 3, 4); ball(g, flat('#ffffff'), -4, 8, 8.5, 2, 3, 1); } put(g, SPH(), flat('#fff08c', { transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, 24, 24, 12).castShadow = false; return g; }
const crownModel = () => { const g = new THREE.Group(), m = std('#ffd84a', { metalness: .85, roughness: .25, emissive: '#6a4a00' }); cyl(g, m, 0, 3, 0, 14, 7); for (let i = 0; i < 6; i++) { cone(g, m, Math.cos(i * 1.047) * 12, 12, Math.sin(i * 1.047) * 12, 3.6, 12); ball(g, std('#e83a50', { roughness: .1 }), Math.cos(i * 1.047) * 12, 19, Math.sin(i * 1.047) * 12, 2.4); } return g; };

/* ---------- small things ---------- */
function fishModel(bare) { const g = new THREE.Group(), o = std('#ff9f2e', { roughness: .3, emissive: '#c85a00', emissiveIntensity: .45 }); ball(g, o, -1, 0, 0, 9.5, 6.5, 4.5); cone(g, o, 10, 0, 0, 6, 8, Math.PI / 2); eye(g, -6, 1.5, 2.6, 1.7); if (bare) return g; const all = new THREE.Group(); g.scale.setScalar(.92); all.add(g); const b = put(all, SPH(), std('#2a92f0', { transparent: true, opacity: .55, roughness: .1, emissive: '#0c5cc8', emissiveIntensity: .6, depthWrite: false, side: THREE.BackSide }), 0, 0, 0, 12.5, 12.5, 12.5); b.castShadow = false; put(all, TOR(.07), flat('#d4f2ff'), 0, 0, 0, 12.4, 12.4, 12.4).castShadow = false; ball(all, flat('#ffffff'), -4.5, 6, 10, 2.6, 1.6, 1).castShadow = false; return all; }
function tinModel() { const g = new THREE.Group(), s = std('#cfd6e4', { metalness: .9, roughness: .25, emissive: '#333844' }); cyl(g, s, 0, 0, 0, 11, 24); cyl(g, std('#ff6f4a', { emissive: '#802000', emissiveIntensity: .5 }), 0, -1, 0, 11.4, 13); for (const y of [5, -7]) cyl(g, std('#ffd84a'), 0, y, 0, 11.6, 2.4); ball(g, std('#fff'), -1, -1, 11.4, 6, 3.4, 1); cone(g, std('#fff'), 6, -1, 11.4, 3, 5, Math.PI / 2); return g; }
function nipModel() { const g = new THREE.Group(), l = std('#58d874', { emissive: '#1a8a3a', emissiveIntensity: .6 }); cyl(g, std('#2a8a3a'), 0, 0, 0, 1.6, 26); [[-7, -4, .9], [7, -1, -.9], [-6, 5, .6], [6, 8, -.6]].forEach(([x, y, a]) => ball(g, l, x, y, 0, 3.8, 8.5, 2, a)); ball(g, std('#c08bff', { emissive: '#7a30d0', emissiveIntensity: .8 }), 0, 15, 0, 4.5, 7.5, 3); return g; }
function shotModel() { const g = new THREE.Group(), w = std('#7fd0ff', { roughness: .05, emissive: '#2070b0', emissiveIntensity: .7 }); ball(g, w, 0, 0, 0, 6, 4, 4); cone(g, w, -6, 0, 0, 3.6, 8, Math.PI / 2); return g; }

/* ---------- ground themes ---------- */
const THEME = [
  { sky: ['#4cb4f5', '#a8e2ff', '#e8f8ff'], top: '#58bb52', fill: '#8d5b2e', plank: '#d29244', ground: 'soil', hemi: ['#dcefff', '#6a8a48', 1.15], sun: ['#fff2cc', 2.2, -300, 700, 500], fog: ['#c8ecff', 1500, 3600] },
  { sky: ['#54408e', '#f0708a', '#ffd896'], top: '#b9b0bc', fill: '#a2564e', plank: '#c88c62', ground: 'brick', hemi: ['#ffc4a0', '#4a2a55', .95], sun: ['#ff9a50', 2.6, -600, 340, 420], fog: ['#f09a8c', 1300, 3400] },
  { sky: ['#060920', '#1d1f56', '#453888'], top: '#6f7ac8', fill: '#3c4278', plank: '#8c74c0', ground: 'brick', hemi: ['#8aa0ff', '#1a1030', .95], sun: ['#b8ccff', 1.4, -200, 800, 500], fog: ['#1e2058', 1100, 3200] },
  { sky: ['#fff2d8', '#fbdcae', '#f2c27f'], top: '#eef1f6', fill: '#8a8f9c', plank: '#d8a860', ground: 'checker', hemi: ['#fff6e4', '#9a7450', 1.25], sun: ['#fff0d8', 1.7, -300, 700, 600], fog: ['#f8dcb0', 1800, 4000] }
];
function fillTex(T) { return canvasTex(128, 128, g => { g.fillStyle = T.fill; g.fillRect(0, 0, 128, 128);
  if (T.ground === 'soil') { for (let i = 0; i < 260; i++) { g.fillStyle = pick(['rgba(60,30,10,.45)', 'rgba(230,180,120,.3)', 'rgba(40,20,5,.3)']); g.beginPath(); g.ellipse(rr_(0, 128), rr_(0, 128), rr_(1, 5), rr_(1, 4), rr_(0, 3), 0, 7); g.fill(); } }
  else if (T.ground === 'brick') { for (let r = 0; r < 4; r++) for (let x = (r % 2) * -32; x < 128; x += 64) { g.fillStyle = `rgba(255,255,255,${rr_(0, .14)})`; g.fillRect(x + 3, r * 32 + 3, 58, 26); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.strokeRect(x, r * 32, 64, 32); } }
  else { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#3a3a48' : '#e8ebf2'; g.fillRect(x * 64, y * 64, 64, 64); } } }); }

/* ---------- backdrops ---------- */
function backdrop(ti, w) {
  const g = world, far = z => { const half = 420 * (D - z) / D; return [400 - half + B0, w - 400 + half]; };
  const along = (z, step, fn) => { const [a, b] = far(z); for (let x = a, i = 0; x < b + step; x += step, i++) fn(x, i); };
  const nocast = m => { m.castShadow = m.receiveShadow = false; return m; };
  const groundPlane = (mat, y) => { const [a, b] = far(-2600); const p = nocast(put(g, PLN(), mat, (a + b) / 2, y, -1700, b - a + 800, 2000, 1)); p.rotation.x = -Math.PI / 2; };
  const cloudAt = (x, y, z, s, m) => { const c = grp(g, x, y, z); for (const [dx, dy, r] of [[0, 0, 40], [38, 8, 30], [-40, -4, 28], [70, -8, 20], [-68, -12, 18]]) nocast(ball(c, m, dx * s, dy * s, 0, r * s, r * .7 * s, r * .5 * s)); c.userData.drift = rr_(.05, .14); c.userData.x0 = x; return c; };
  if (ti === 0) {
    groundPlane(std('#6cbc58'), -40);
    along(-2100, 560, (x, i) => { nocast(ball(g, std(i % 2 ? '#8fd08a' : '#7cc47c'), x + rr_(-90, 90), -70, -2100 - rr_(0, 200), 440, rr_(190, 330), 200)); });
    along(-900, 250, (x, i) => { const t = grp(g, x + rr_(-60, 60), -40, -900 - rr_(0, 220)), s = rr_(.8, 1.3); cyl(t, cloth('#7a5030'), 0, 60 * s, 0, 14 * s, 120 * s); for (const [dx, dy, r] of [[0, 160, 70], [-48, 130, 50], [46, 136, 54], [6, 210, 44]]) ball(t, std(pick(['#3f9a3a', '#55ae42', '#338a34']), { flatShading: true }), dx * s, dy * s, 0, r * s); if (i % 2) for (let k = 0; k < 7; k++) ball(t, std('#e0352e', { roughness: .3 }), rr_(-60, 60) * s, rr_(110, 200) * s, 62 * s, 8 * s); });
    const sunny = grp(g, 0, 620, -2400); sunny.userData.follow = 560; nocast(ball(sunny, flat('#fff3b0', { fog: false }), 0, 0, 0, 105)); nocast(put(sunny, SPH(), flat('#ffe680', { transparent: true, opacity: .25, depthWrite: false, fog: false }), 0, 0, 0, 160, 160, 20));
    along(-560, 170, x => { const b = grp(g, x + rr_(-50, 50), 6, -560 - rr_(0, 60)); for (const [dx, dy, r] of [[-30, -6, 26], [0, 6, 36], [32, -4, 28]]) ball(b, std(pick(['#47a63c', '#3d9838']), { flatShading: true }), dx, dy, 0, r); for (let k = 0; k < 5; k++) ball(b, std(pick(['#ff8ab4', '#ffffff', '#ffd84a'])), rr_(-45, 45), rr_(-5, 30), 34, 5); });
    along(-420, 430, x => { const f = grp(g, x + rr_(0, 200), 150, -420), m = std(pick(['#ff7fb0', '#ffd84a', '#7fd0ff']), { side: THREE.DoubleSide }); for (const d of [-1, 1]) { const w = grp(f); nocast(put(w, SPH(), m, d * 8, 0, 0, 8, 10, 1.2)); } f.userData.fly = rr_(0, 6); f.userData.x0 = f.position.x; f.userData.y0 = rr_(110, 260); });
    const wood = std('#f4ead6'); along(-720, 46, x => { box(g, wood, x, 6, -720, 24, 92, 8); box(g, wood, x, 56, -720, 17, 17, 8, Math.PI / 4); }); along(-726, 600, x => { box(g, wood, x + 300, 30, -728, 610, 10, 6); box(g, wood, x + 300, -8, -728, 610, 10, 6); });
    along(-1200, 1150, x => { const h = grp(g, x + 420, -40, -1200); box(h, std('#f6e2b8'), 0, 100, 0, 280, 200, 150); const roof = put(h, geo('roof', () => new THREE.ConeGeometry(1, 1, 4)), std('#c8473c'), 0, 265, 0, 235, 140, 150); roof.rotation.y = Math.PI / 4; box(h, std('#8a4a2a'), 0, 55, 77, 54, 110, 6); for (const dx of [-90, 90]) { box(h, std('#fff'), dx, 118, 76, 68, 68, 4); box(h, std('#7ac4f0', { roughness: .1, metalness: .3 }), dx, 118, 79, 56, 56, 2); box(h, std('#fff'), dx, 118, 81, 5, 56, 2); box(h, std('#fff'), dx, 118, 81, 56, 5, 2); } box(h, std('#a8605a'), 80, 300, 0, 34, 80, 34); });
    along(-1700, 520, x => cloudAt(x + rr_(-100, 100), rr_(330, 520), -1700, rr_(1, 1.8), std('#ffffff', { emissive: '#aab8cc', emissiveIntensity: .5 })));
    along(-62, 70, x => { for (let k = 0; k < 2; k++) if (rnd() < .5) { const f = grp(g, x + rr_(0, 60), -12, -70 - rr_(0, 30)); cyl(f, std('#3a8a34'), 0, 0, 0, 2, 44); ball(f, std(pick(['#ffffff', '#ffd84a', '#ff8ab4', '#b9a0ff'])), 0, 24, 0, 8, 6, 8); ball(f, std('#ffb020'), 0, 26, 6, 3); f.userData.sway = rr_(0, 6); } });
  } else if (ti === 1 || ti === 2) {
    const night = ti === 2;
    groundPlane(std(night ? '#1a1a3c' : '#6a4460'), -260);
    const windows = (base, lit, dim) => { const t = canvasTex(128, 256, c => { c.fillStyle = base; c.fillRect(0, 0, 128, 256); for (let y = 12; y < 240; y += 34) for (let x = 12; x < 112; x += 32) { c.fillStyle = rnd() < (night ? .5 : .35) ? pick(lit) : dim; c.fillRect(x, y, 18, 22); } }); return t; };
    const walls = (night ? ['#232a5e', '#1a1f4c', '#2c2460'] : ['#8b5f8f', '#6e4878', '#a0607e']).map(b => { const t = windows(b, night ? ['#ffd86b', '#7ee8ff', '#ff8ac8'] : ['#ffd890', '#ffb870'], night ? '#10143a' : '#5a3866'); return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: night ? .24 : .1, roughness: .9 }); });
    for (const [z, step, lo, hi] of [[-1900, 230, 300, 560], [-1150, 210, 220, 460], [-640, 270, 90, 220]]) along(z, step, x => { const bw = rr_(.55, .85) * step, top = rr_(lo, hi), m = pick(walls); box(g, m, x + rr_(-20, 20), (top - 260) / 2, z - rr_(0, 120), bw, top + 260, 90); box(g, std(night ? '#10122e' : '#4a2a50'), x, top + 6, z - 40, bw + 14, 14, 110); if (rnd() < .3 && z > -1500) { const wt = grp(g, x, top + 14, z - 30); for (const dx of [-22, 22]) box(wt, std('#3a2a34'), dx, 20, 0, 7, 44, 7); cyl(wt, cloth(night ? '#4a3a5a' : '#9a6a44'), 0, 70, 0, 38, 62); cone(wt, std('#5a3a3a'), 0, 118, 0, 46, 36); } else if (rnd() < .4) { box(g, std('#2a1e34'), x + rr_(-30, 30), top + 46, z - 30, 4, 80, 4); } });
    if (night) {
      along(-700, 380, x => { const c = pick(['#ff3caa', '#3ce6ff', '#ffe04a']), sg = grp(g, x + rr_(-80, 80), rr_(90, 230), -590); for (let k = 0; k < 2; k++) nocast(box(sg, flat(c), 0, k * 30, 0, rr_(40, 90), 9, 4)); nocast(put(sg, PLN(), flat(c, { transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 15, -3, 170, 120, 1)); sg.userData.flicker = rr_(0, 6); });
      const moon = grp(g, 0, 560, -2400); moon.userData.follow = 650; nocast(ball(moon, flat('#fff6d8', { fog: false }), 0, 0, 0, 90)); for (const [dx, dy, r] of [[30, 30, 18], [-28, -16, 14], [12, -40, 9]]) nocast(ball(moon, flat('#e8dcc0', { fog: false }), dx, dy, 80, r));
      const [a, b] = far(-2500), pts = []; for (let i = 0; i < 700; i++) pts.push(rr_(a - 200, b + 200), rr_(180, 1200), -2500); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 3, sizeAttenuation: false, fog: false })));
      along(-150, 520, x => { cyl(g, std('#2a2c48', { metalness: .7, roughness: .4 }), x + 200, 40, -150, 6, 300); box(g, std('#2a2c48'), x + 220, 190, -150, 46, 7, 7); nocast(ball(g, flat('#ffe2a0'), x + 240, 180, -150, 11)); nocast(put(g, CONE(), flat('#ffd890', { transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false }), x + 240, 70, -150, 90, 230, 90)); });
    } else {
      const low = grp(g, 0, 260, -2300); low.userData.follow = 380; nocast(ball(low, flat('#ffe2a0', { fog: false }), 0, 0, 0, 170));
      along(-1600, 620, x => cloudAt(x, rr_(380, 540), -1600, rr_(1, 1.7), std('#ffb8a8', { emissive: '#d86a80', emissiveIntensity: .45 })));
      const bl = grp(g, 700, 330, -1000); nocast(ball(bl, std('#ff6f6f', { roughness: .4 }), 0, 0, 0, 62, 72, 62)); for (const a of [0, 1.05, 2.1]) put(bl, TOR(.06), std('#ffd84a'), 0, 0, 0, 63, 73, 63).rotation.y = a; box(bl, cloth('#9a6330'), 0, -104, 0, 36, 24, 30); for (const dx of [-16, 16]) box(bl, std('#3a2a20'), dx, -76, 0, 2, 40, 2); bl.userData.drift = .18; bl.userData.x0 = 700;
    }
  } else {
    const [a, b] = far(-300), W = b - a + 200, mid = (a + b) / 2;
    const tile = canvasTex(128, 128, c => { c.fillStyle = '#fbe3b4'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#e8c48c'; c.lineWidth = 4; for (let i = 0; i <= 128; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }); tile.repeat.set(W / 90, 1100 / 90);
    put(g, PLN(), new THREE.MeshStandardMaterial({ map: tile, roughness: .45 }), mid, 150, -300, W, 1100, 1).castShadow = false;
    const wood = cloth('#c08040'), woodD = cloth('#9a6330'), knob = std('#ffd77a', { metalness: .9, roughness: .25 });
    along(-240, 130, (x, i) => { box(g, woodD, x, -60, -250, 124, 280, 90); box(g, wood, x, -40, -203, 104, 200, 8); ball(g, knob, x + 36, 30, -196, 7); });
    box(g, std('#f4f0e8', { roughness: .25 }), mid, 90, -240, W, 20, 130);
    along(-260, 520, (x, i) => { const wx = x + 180; box(g, std('#ffffff'), wx, 290, -297, 150, 170, 6); put(g, PLN(), flat('#a8dcff'), wx, 290, -293, 132, 152, 1); box(g, std('#fff'), wx, 290, -292, 7, 152, 3); box(g, std('#fff'), wx, 290, -292, 132, 7, 3); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) cyl(g, cloth('#e8605a'), wx + s * (68 + k * 12), 290, -284, 7, 180); });
    along(-258, 520, x => { const cx = x + 190; for (const dx of [-62, 62]) { box(g, woodD, cx + dx, 436, -268, 118, 150, 60); box(g, wood, cx + dx, 436, -236, 96, 126, 6); ball(g, knob, cx + dx - Math.sign(dx) * 34, 392, -228, 7); } });
    along(-262, 520, x => { const bar = grp(g, x + 450, 340, -250); box(bar, std('#8a8f9c', { metalness: .8, roughness: .3 }), 0, 0, 0, 190, 8, 8); [[-60, 55, 30, '#d9564b'], [10, 40, 24, '#8d93a3'], [75, 62, 27, '#d9564b']].forEach(([dx, len, r, c]) => { const s = grp(bar, dx, 0, 0); box(s, std('#555'), 0, -len / 2, 0, 3, len, 3); const pan = cyl(s, std(c, { metalness: .6, roughness: .3 }), 0, -len - r, 0, r, 9); pan.rotation.x = Math.PI / 2; s.userData.sway = rr_(0, 6); }); });
    along(-230, 260, (x, i) => { const kind = i % 4, p = grp(g, x + rr_(-40, 40), 100, -225); if (kind === 0) { cyl(p, std('#8d93a3', { metalness: .85, roughness: .25 }), 0, 30, 0, 36, 60); cyl(p, std('#b9bfce', { metalness: .85, roughness: .2 }), 0, 62, 0, 39, 7); ball(p, std('#333'), 0, 72, 0, 8); p.userData.steam = 1; } else if (kind === 1) for (let k = 0; k < 3; k++) { cyl(p, std(['#e8605a', '#60b0e8', '#f0c040'][k], { roughness: .2 }), -40 + k * 40, 22 + k * 4, 0, 15, 44 + k * 8); cyl(p, woodD, -40 + k * 40, 47 + k * 8, 0, 16, 8); } else if (kind === 2) { ball(p, std('#f4f0e8', { roughness: .2 }), 0, 12, 0, 46, 18, 30); for (let k = 0; k < 6; k++) ball(p, std(pick(['#e83a40', '#f0a020', '#8ac040']), { roughness: .3 }), rr_(-30, 30), rr_(24, 36), rr_(-10, 14), 14); } });
  }
}

/* ---------- build one level ---------- */
const Y = y => VH - y;
function build() {
  if (world) { scene.remove(world); world.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isPoints || o.userData.own || o.userData.merged) o.geometry.dispose(); }); }
  world = new THREE.Group(); scene.add(world); seed = 11 + L.W;
  for (const t of MADE.splice(0)) t.dispose();               // free the last level's pictures (anything still in use uploads again)
  const cfg = L.theme.cfg, ti = cfg ? -1 : THEMES.indexOf(L.theme), T = cfg ? KIT.style(cfg) : THEME[ti];
  fxList = [];
  const from = RUN ? Math.max(0, cam) : 0, to = RUN ? Math.min(from + 13600, L.goal ? L.goal.x + 2000 : Infinity) : L.W * TS;
  built = { L, theme: L.theme, from, to, T, tiles: new Map(), items: new Map(), foes: new Map(), shots: [], anim: [], segs: [], cols: 0, ti, pows: new Map(), chaser: null };
  scene.background = canvasTex(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, T.sky[0]); g.addColorStop(.6, T.sky[1]); g.addColorStop(1, T.sky[2]); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
  hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2]; sun.color.set(T.sun[0]); sun.intensity = T.sun[1]; built.sunAt = [T.sun[2], T.sun[3], T.sun[4]];
  if (cfg) {
    const first = world.children.length;
    KIT.scenery(world, cfg, to, fxList, from);
    const holder = new THREE.Group(); for (const c of world.children.slice(first)) if (!c.userData.anim) holder.add(c);
    /* join still pieces in slices of the level, so what is off screen is skipped */
    const slices = new Map(); for (const c of [...holder.children]) { const k = Math.round(c.position.z / 50) + ':' + Math.floor(c.position.x / 900); (slices.get(k) || slices.set(k, new THREE.Group()).get(k)).add(c); }
    for (const sl of slices.values()) { world.add(sl); mergeScenery(THREE, sl, 0); sl.traverse(o => { if (o.isMesh) o.userData.merged = 1; }); }
    KIT.effects(world, cfg.fx, fxList);
  } else { B0 = from; backdrop(ti, to); }
  world.traverse(o => { if (o.userData.drift !== undefined || o.userData.sway !== undefined || o.userData.flicker !== undefined || o.userData.follow !== undefined || o.userData.fly !== undefined) built.anim.push(o); });

  built.fill = new THREE.MeshStandardMaterial({ map: T.tex ? T.tex() : fillTex(T), roughness: .92 });
  built.pitTex = canvasTex(4, 64, c => { const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(10,6,20,.25)'); g.addColorStop(.55, 'rgba(10,6,20,.8)'); g.addColorStop(1, 'rgba(10,6,20,.95)'); c.fillStyle = g; c.fillRect(0, 0, 4, 64); });
  built.pitMat = new THREE.MeshBasicMaterial({ map: built.pitTex, transparent: true, depthWrite: false, fog: false });
  terrain(RUN ? Math.max(0, Math.floor(cam / TS) - 12) : 0, L.W);
  /* goal bowl and the halfway banner */
  if (L.goal) {
    const g = grp(world, L.goal.x + 16, Y(L.goal.y) - TS, 0); built.goal = g;
    cyl(g, std('#e8485e', { roughness: .25 }), 0, 11, 0, 23, 22); cyl(g, std('#fff0f3', { roughness: .2 }), 0, 23, 0, 25, 4); const sign = canvasTex(256, 64, c => { c.fillStyle = '#fff'; c.font = '900 40px system-ui'; c.textAlign = 'center'; c.fillText('♥ FISH ♥', 128, 46); });
    put(g, PLN(), new THREE.MeshBasicMaterial({ map: sign, transparent: true }), 0, 11, 24.2, 40, 10, 1);
    built.goalFish = fishModel(true); built.goalFish.scale.set(1.8, 1.8, 1.8); g.add(built.goalFish);
    built.arrow = cone(g, std('#ffd84a', { emissive: '#c08800', emissiveIntensity: .7 }), 0, 68, 0, 10, 16, Math.PI);
    built.beam = put(g, CYL(), flat('#ffe29a', { transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 60, 0, 30, 120, 30); built.beam.castShadow = false;
  }
  if (L.half) {
    const g = grp(world, L.half + 16, Y(12 * TS), -28);
    for (const dx of [-46, 46]) { cyl(g, cloth('#8a5a2a'), dx, 65, 0, 4.5, 130); ball(g, std('#ffd84a', { metalness: .8, roughness: .3 }), dx, 133, 0, 7); }
    const t = canvasTex(256, 96, c => { c.fillStyle = '#ffd84a'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#8a5a00'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 88); c.fillStyle = '#17121f'; c.font = '900 38px system-ui'; c.textAlign = 'center'; c.fillText('HALFWAY!', 128, 62); });
    built.banner = put(g, PLN(), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .9 }), 0, 112, 0, 92, 32, 1);
  }
}

/* the ground, platforms and props of columns from..to (the runner adds more as you go) */
function terrain(from, to) {
  const T = built.T, ti = built.ti, seg = grp(world);
  built.segs.push({ g: seg, to }); built.cols = to; seed = 17 + from * 7;
  /* solid ground: one instanced mesh for the body and one for the lip on top */
  const cells = [], tops = [], pits = [];
  for (let ty = 0; ty < ROWS; ty++) for (let tx = from; tx < to; tx++) if (L.g[ty][tx] === '#') { cells.push([tx, ty]); if (!ty || L.g[ty - 1][tx] !== '#') tops.push([tx, ty]); }
  for (let tx = from; tx < to; tx++) if (L.g[ROWS - 1][tx] !== '#') pits.push(tx);
  const fill = built.fill, o = new THREE.Object3D();
  const inst = (gm, mat, list, fn, cast = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(gm, mat, list.length); list.forEach((c, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); fn(o, c, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); seg.add(im); return im; };
  inst(BOX(), fill, cells, (o, [tx, ty]) => { o.position.set(tx * TS + 16, Y(ty * TS) - 16, -6); o.scale.set(TS, TS, 60); });
  inst(BOX(), std(T.top, { roughness: ti === 3 || T.gloss ? .25 : .8 }), tops, (o, [tx, ty]) => { o.position.set(tx * TS + 16, Y(ty * TS) - 3.5, -5); o.scale.set(TS + .4, 7.4, 66); });
  if (ti === 0 || T.tufts) { const tufts = []; for (const [tx, ty] of tops) for (let k = 0; k < 7; k++) tufts.push([tx * TS + rr_(1, 31), Y(ty * TS), rr_(-34, 24)]); inst(CONE(), std(T.top), tufts, (o, p) => { o.position.set(p[0], p[1] + 2, p[2]); o.scale.set(2.2, rr_(5, 9), 2.2); o.rotation.z = rr_(-.3, .3); }, false); }
  if ((ti >= 0 && ti < 3) || T.lip) { const lip = []; for (const [tx, ty] of tops) for (let k = 0; k < 3; k++) lip.push([tx * TS + 6 + k * 10.6, Y(ty * TS) - 6]); inst(SPH(), std(T.top), lip, (o, p) => { o.position.set(p[0], p[1], 25); o.scale.set(6.4, rr_(4, 7), 4); }, false); }
  if (pits.length) inst(PLN(), built.pitMat, pits, (o, tx) => { o.position.set(tx * TS + 16, 30, -34); o.scale.set(TS, 64, 1); }, false);

  /* platforms, crates, spikes, springs, checkpoints: one group per tile */
  const plank = cloth(T.plank), plankD = cloth('#8a5a2c');
  for (let ty = 0; ty < ROWS; ty++) for (let tx = from; tx < to; tx++) {
    const ch = L.g[ty][tx]; if ('=b^yC'.indexOf(ch) < 0) continue;
    const g = grp(seg, tx * TS + 16, Y(ty * TS) - TS, 0), e = { g, ch, tx, ty };
    if (ch === '=') { box(g, plank, 0, 25, 0, 31.4, 13, 46); box(g, plankD, 0, 14, 0, 31, 9, 38); for (const dx of [-10, 10]) ball(g, std('#3a2a20', { metalness: .6 }), dx, 26, 23.4, 2); if (ti === 2 || T.neon) put(g, PLN(), flat('#60d8ff', { transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 4, 0, 32, 14, 1).castShadow = false; }
    else if (ch === 'b') { box(g, cloth('#e8ac48'), 0, 16, 0, 30, 30, 34); for (const [y, h] of [[3, 4], [29, 4]]) box(g, plankD, 0, y, 0, 31.6, h, 35.6); for (const a of [.785, -.785]) box(g, plankD, 0, 16, 17.4, 34, 3, 1.4, a); ball(g, std('#fff6dc'), 0, 16, 18.4, 9, 6.5, 1.6); ball(g, std('#4aa8e8', { emissive: '#104080' }), -1, 16, 19.8, 5.4, 3.2, 1.2); cone(g, std('#4aa8e8'), 6, 16, 19.8, 3.6, 5, Math.PI / 2); }
    else if (ch === '^') for (const dx of [-8, 8]) for (const dz of [-13, 7]) cone(g, std('#c4cad8', { metalness: .85, roughness: .3 }), dx, 12, dz, 7.6, 24);
    else if (ch === 'y') { e.top = grp(g, 0, 0, 0); const red = cloth('#e8426a'); ball(e.top, red, 0, 13, 0, 14, 13, 14); for (const a of [0, .9, -.9]) put(e.top, TOR(.07), std('#a01840'), 0, 13, 0, 14.2, 13.2, 14.2).rotation.set(1.1, a, a); put(g, TOR(.3, 4), std('#a01840'), 13, 2, 8, 6, 3, 6); }
    else { box(g, cloth('#6b4423'), 0, 2, 0, 26, 7, 30); cyl(g, cloth('#e3c795'), 0, 24, 0, 6, 46); for (let k = 0; k < 9; k++) put(g, TOR(.2), std('#b89860'), 0, 6 + k * 4.6, 0, 6.3, 6.3, 6.3).rotation.x = 1.4; ball(g, cloth('#8a5a2c'), 0, 49, 0, 9, 4, 9); e.flagOff = std('#c8ccd6', { side: THREE.DoubleSide }); e.flagOn = std('#7bea6a', { side: THREE.DoubleSide, emissive: '#2a9a30', emissiveIntensity: .7 }); e.flag = put(g, geo('flag', () => { const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([0, 7, 0, 0, -7, 0, 18, 0, 0], 3)); s.computeVertexNormals(); return s; }), e.flagOff, 6, 42, 0); }
    built.tiles.set(tx * 16 + ty, e);
  }
}

/* ---------- every frame ---------- */
function init() {
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(1); R.shadowMap.enabled = SHADOW > 0; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera();
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); scene.add(hemi, sun, sun.target);
  sun.castShadow = SHADOW > 0; if (SHADOW) { sun.shadow.mapSize.set(SHADOW, SHADOW); Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 420, bottom: -420, near: 100, far: 2200 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.5; sun.shadow.radius = 3; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; });
  cv.addEventListener('webglcontextrestored', () => { broken = false; });
}
const near = x => x > cam - 260 && x < cam + VW + 260;
function syncItems(list, make, size) {
  for (const it of list) {
    let m = built.items.get(it); if (!m) { if (it.got || !near(it.x)) continue; m = make(); m.scale.setScalar(size); world.add(m); built.items.set(it, m); }
    m.visible = !it.got && near(it.x); if (!m.visible) continue;
    m.position.set(it.x, Y(it.y) + Math.sin(tick * .08 + it.ph) * 3, 4); m.rotation.y = Math.sin(tick * .045 + it.ph) * .6;
  }
}
const SKIN = { mouse: 'squirrel', cucumber: 'skunk', hairball: 'porcupine', laser: 'toy' };
const dogSkin = t => P && P.cat.dog && (t === 'mouse' || t === 'cucumber' || t === 'hairball' || t === 'laser');   // dog-themed foes keep their own art
function syncFoes(flatList) {
  const alive = new Set();
  for (const en of L.enemies) {
    const boss = en.t === 'boss', T = boss ? en.kind : en.t;
    const x = en.x + en.w / 2;
    const skin = dogSkin(T) ? SKIN[T] : null;
    if (!near(x)) continue;
    let m = built.foes.get(en);
    if (!m) { m = T === 'rival' ? catModel(RIVAL_CAT, en.w * ES * (boss ? en.sc / 1.4 : 1), en.h * ES * (boss ? en.sc / 1.4 : 1)) : T === 'pet' ? PETS3.pet(en.spc, en.role) : T === 'crit' ? PETS3.crit(en.v, en.w * 1.3, en.h * 1.25) : foeModel(skin || T); if (!m) { flatList.push(en); continue; } if (boss) { m.crown = crownModel(); world.add(m.crown); const s0 = T === 'rival' ? 1 : ES * en.sc; m.g.scale.setScalar(s0); m.top = new THREE.Box3().setFromObject(m.g).max.y - m.g.position.y; } world.add(m.g); built.foes.set(en, m); }
    alive.add(en);
    const tm = en.tm, s = T === 'pet' ? ES * .82 : T === 'crit' ? 1 : ES * (boss ? en.sc : 1), face = en.dir < 0 && T !== 'bubble' ? Math.PI + .5 : -.5, show = !(boss && en.inv > 0 && Math.floor(en.inv / 4) % 2);
    m.g.visible = show;
    m.g.position.set(x, Y(T === 'laser' ? en.y + en.h / 2 : en.y + en.h), 0);
    if (m.P && m.P.spin) m.P.spin.rotation.y = tm * .25;
    if (T === 'rival') poseCat(m, 1, 0, tm, 1);
    else {
      m.g.scale.setScalar(s); const Q = m.P, run = Math.sin(tm * .38);
      if (Q.legs) Q.legs.forEach((l, i) => { l.rotation.z = run * (i % 2 ? .7 : -.7); });
      if (Q.tail) Q.tail.rotation.z = Math.sin(tm * .4) * .3;
      if (Q.flap) Q.flap.forEach((w, i) => { w.position.y = w.userData.y0 ?? (w.userData.y0 = w.position.y); w.position.y += Math.sin(tm * .5) * (i ? -3 : 3); });
      if (Q.pet && !en.gr) m.g.position.y += Math.sin(tm * .15) * 2.9 + 6;
      if (Q.crit) m.a.position.y = Math.abs(Math.sin(tm * .22)) * (en.gr ? 2 : 4);
      if (Q.wings) Q.wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * Math.sin(tm * (T === 'bee' ? 1.1 : .32)) * .8; });
      if (Q.brush) Q.brush.rotation.y = tm * .6;
      if (Q.lamp) Q.lamp.visible = Math.floor(tm / 12) % 2 === 0;
      if (Q.roll && !skin) Q.roll.rotation.z = -en.x * .09 * en.dir;
      if (T === 'cucumber' && !skin) m.a.rotation.x = Math.sin(tm * .12) * .09;
    }
    m.g.rotation.y = T === 'bubble' || T === 'laser' ? 0 : face;
    if (m.crown) { m.crown.visible = show; m.crown.position.set(x + en.dir * en.w * .12, m.g.position.y + m.top - 6, 6); m.crown.rotation.y = tm * .03; }
  }
  for (const [en, m] of built.foes) if (!alive.has(en)) { world.remove(m.g); if (m.crown) world.remove(m.crown); built.foes.delete(en); }
}
let RIVAL_CAT = null;
const PM = new Map(); let player = null;
function syncPlayer() {
  const p = P, puff = p.puffT > 0, key = p.cat.id;
  let m = PM.get(key); if (!m) { m = catModel(p.cat, p.cat.w / .7 * 1.22, p.cat.h / .7 * 1.22); PM.set(key, m); }
  if (player !== m) { if (player) scene.remove(player.g); player = m; scene.add(m.g); }
  m.g.visible = !(p.inv > 0 && Math.floor(p.inv / 4) % 2 && state === 'play');
  const air = p.onGround ? 0 : (p.vy < 0 ? -1 : 1);
  poseCat(m, p.onGround && Math.abs(p.vx) > .4, air, tick, p.sy);
  m.g.scale.multiplyScalar(puff ? 2 : 1);
  m.g.position.set(p.x + p.w / 2, Y(p.y + p.h), 2);
  m.g.rotation.y = p.face < 0 ? Math.PI + .4 : -.4;
}
/* runner: add the new ground, drop what is behind, place the pick-ups and the chasing dog */
function runKeep() {
  if (L.W > built.cols) terrain(built.cols, L.W);
  while (built.segs.length && built.segs[0].to * TS < cam - 500) {
    const s = built.segs.shift(); world.remove(s.g); s.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
    for (const [k, e] of built.tiles) if (e.tx < s.to) built.tiles.delete(k);
  }
  for (const [it, m] of built.items) if (it.x < cam - 500) { world.remove(m); built.items.delete(it); }
  for (const w of L.pows || []) {
    let m = built.pows.get(w); if (!m) { if (w.got || !near(w.x)) continue; m = powModel(w.k); world.add(m); built.pows.set(w, m); }
    m.visible = !w.got && near(w.x); m.position.set(w.x, Y(w.y + Math.sin(tick * .08 + w.ph) * 5), 6); m.rotation.y = Math.sin(tick * .05 + w.ph) * .7;
  }
  for (const [w, m] of built.pows) if (w.x < cam - 500) { world.remove(m); built.pows.delete(w); }
  if (!built.chaser) { built.chaser = foeModel('dog'); world.add(built.chaser.g); }
  const c = built.chaser, sz = ESZ.dog, rx = RS.runX, lift = tile(Math.floor(rx / TS), 12) === ' ' ? Math.abs(Math.sin(tick * .2)) * 24 : 0, tm = tick * (RS.lunge ? 1.6 : 1.2), run = Math.sin(tm * .38);
  c.g.scale.setScalar(ES * 1.5); c.g.position.set(rx - 86 + sz[0] / 2, Y(12 * TS - lift), 8); c.g.rotation.y = -.5;
  c.P.legs.forEach((l, i) => { l.rotation.z = run * (i % 2 ? .7 : -.7); }); c.P.tail.rotation.z = Math.sin(tm * .4) * .3;
}
function frame3d() {
  if (!R) { init(); RIVAL_CAT = { body: '#e8913d', stripe: '#a35a17', eye: '#ff3b3b', collar: '#333', hs: 1, fat: .5 }; }
  const c = ctx.canvas; if (cv.width !== c.width || cv.height !== c.height) R.setSize(c.width, c.height, false);
  if (!built || built.L !== L || built.theme !== L.theme || (RUN && cam + VW + 500 > built.to && (!L.goal || built.to < L.goal.x + 1500))) build();
  if (RUN) runKeep();
  const flatList = [];
  for (const [k, e] of built.tiles) {
    const ch = L.g[e.ty][e.tx]; if (ch !== e.ch) { e.g.removeFromParent(); built.tiles.delete(k); continue; }
    e.g.visible = near(e.g.position.x); if (!e.g.visible) continue;
    if (ch === 'y') { const sq = state === 'play' && Math.abs(P.x + P.w / 2 - e.g.position.x) < 24 && P.y + P.h > e.ty * TS - 6; e.top.scale.y = sq ? .72 : 1; }
    if (ch === 'C') { const on = !!(cp && cp.tx === e.tx); e.flag.material = on ? e.flagOn : e.flagOff; e.flag.rotation.y = Math.sin(tick * .12) * .3; }
  }
  syncItems(L.coins, () => fishModel(), 1.05); syncItems(L.tins, tinModel, 1); syncItems(L.nips, nipModel, 1.1);
  syncFoes(flatList); syncPlayer();
  for (const fn of fxList) fn(tick);
  while (built.shots.length < L.shots.length) { const m = shotModel(); world.add(m); built.shots.push(m); }
  built.shots.forEach((m, i) => { const s = L.shots[i]; m.visible = !!s; if (s) { m.position.set(s.x, Y(s.y), 4); m.rotation.z = Math.atan2(-s.vy, s.vx); } });
  if (built.goalFish) { built.goalFish.position.y = 34 + Math.sin(tick * .1) * 3; built.goalFish.rotation.y = Math.sin(tick * .04); built.arrow.position.y = 70 + Math.sin(tick * .12) * 4; built.beam.material.opacity = .1 + .05 * Math.sin(tick * .08); }
  if (built.banner) built.banner.rotation.x = Math.sin(tick * .08) * .12;
  for (const o of built.anim) {
    const u = o.userData;
    if (u.drift !== undefined) o.position.x = u.x0 + Math.sin(tick * .004 * u.drift * 10) * 90;
    if (u.sway !== undefined) o.rotation.z = Math.sin(tick * .03 + u.sway) * .09;
    if (u.follow !== undefined) o.position.x = cam + VW / 2 + u.follow;
    if (u.fly !== undefined) { o.position.x = u.x0 + Math.sin(tick * .012 + u.fly) * 130; o.position.y = u.y0 + Math.sin(tick * .045 + u.fly * 2) * 40; o.children.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * Math.abs(Math.sin(tick * .3 + u.fly)) * 1.2; }); }
    if (u.flicker !== undefined) o.visible = Math.sin(tick * .11 + u.flicker) > -.93;
  }
  const mid = cam + VW / 2;
  sun.position.set(mid + built.sunAt[0], built.sunAt[1], built.sunAt[2]); sun.target.position.set(mid, 120, 0);
  /* straight-ahead camera with a shifted lens, so the play plane maps pixel for pixel */
  camera.position.set(mid, CY, D);
  const n = 100, k = n / D; camera.projectionMatrix.makePerspective(-VW / 2 * k, VW / 2 * k, (VH - CY) * k, -CY * k, n, 13000); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
  R.render(scene, camera);
  return flatList;
}
window.CQ3D = {
  on: false,
  draw() {
    this.on = false;
    if (broken || !L || !P || state === 'menu' || (!L.theme.cfg && THEMES.indexOf(L.theme) < 0)) return false;
    let flatList;
    try { flatList = frame3d(); } catch (e) { broken = true; console.error('story3d', e); return false; }
    this.on = true; ctx.drawImage(cv, 0, 0, VW, VH);
    if (L.half) { const a = Math.max(0, Math.min(1, (cam + VW / 2 - L.half) / 260)); if (a > 0) { ctx.fillStyle = 'rgba(' + VARTINT[L.var] + ',' + (.12 * a) + ')'; ctx.fillRect(0, 0, VW, VH); } }
    if (P.nipT > 0) { ctx.save(); ctx.globalAlpha = .4; drawTieDye(); ctx.restore(); }
    for (const en of flatList) drawEnemy(en);                       // foes without a 3D model yet keep their original art
    for (const en of L.enemies) {                                    // warnings and dizzy stars
      const cx = en.x - cam + en.w / 2; ctx.font = '900 26px system-ui'; ctx.textAlign = 'center';
      if (((en.t === 'rival' || en.t === 'pet') && en.charge) || (en.t === 'boss' && en.tele > 0 && en.st > 0)) { ctx.fillStyle = '#ff3b3b'; ctx.fillText('!', cx, en.y - 30); }
      if (en.t === 'boss' && en.stun > 0) for (let i = 0; i < 3; i++) { const a = en.tm * .15 + i * 2.1; ctx.fillStyle = '#ffe14a'; ctx.fillText('★', cx + Math.cos(a) * 24, en.y - 22 + Math.sin(a) * 6); }
    }
    return true;
  }
};

/* shared with the other 3D modes */
window.CQ3DKit = { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, PLN, TOR, canvasTex, geo, catModel, poseCat, fishModel, nipModel, PETS3, mergeScenery, SHADOW };
