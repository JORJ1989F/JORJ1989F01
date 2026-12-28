/* Kitty Temple Run drawn in 3D. The game's logic, courses and hit checks are untouched: this file only reads them.
   The camera reproduces the game's own projection, so every obstacle sits exactly where the 2D one did.
   Produced by Jack Orville Rose Jr. */
import './story3d.js';

const K = window.CQ3DKit;
const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, PLN, TOR, canvasTex, geo } = K;
const HZ = 168, BASE = 382, FOC = 300, LANE = 118, EYE = BASE - HZ, SLOT = 170, SHADOW = K.SHADOW;
const cv = document.createElement('canvas');
let R = null, scene, camera, sun, hemi, W = null, broken = false;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
const hsh2 = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const still = g => { K.mergeScenery(THREE, g, 0); return g; };
const glowMat = (c, o = .25) => flat(c, { transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

/* ---------- things beside the road, four looks for each of the ten worlds ---------- */
function prop(w, t, v) {
  const g = new THREE.Group(), h = rr(100, 175);
  const leaves = (c, x, y, z, r) => ball(g, std(c, { flatShading: true }), x, y, z, r);
  if (w === 0 || w === 5) { const night = w === 5; cyl(g, cloth(night ? '#3a281c' : '#7a5232'), 0, h * .32, 0, 9, h * .64); leaves(night ? '#1f5a3a' : '#2f9a45', 0, h * .72, 0, 42); leaves(night ? '#2a6a44' : '#3fb052', 22, h * .56, 12, 27); leaves(night ? '#235a3a' : '#48b456', -24, h * .6, 6, 25);
    if (night) for (let i = 0; i < 7; i++) ball(g, flat(t.acc), rr(-40, 40), rr(h * .4, h), rr(20, 46), 2.6); else if (v % 2) for (let i = 0; i < 6; i++) ball(g, std('#ffcf3a'), rr(-32, 32), rr(h * .55, h * .9), 38, 5); }
  else if (w === 1) { const m = std('#3f9a4a'); cyl(g, m, 0, h / 2, 0, 12, h); ball(g, m, 0, h, 0, 12); for (const s of v % 2 ? [-1, 1] : [-1]) { cyl(g, m, s * 20, h * .45, 0, 7, 30, Math.PI / 2); cyl(g, m, s * 33, h * .62, 0, 7.5, h * .34); ball(g, m, s * 33, h * .79, 0, 7.5); } ball(g, std('#ff6f8a'), 3, h + 12, 0, 6, 4, 6); }
  else if (w === 2 || w === 8) { const ice = w === 2, m = std(ice ? '#c8ecff' : '#4a5a8a', { roughness: .12, metalness: ice ? .15 : .6, flatShading: true }); cone(g, m, 0, h * .55, 0, 24, h * 1.1); cone(g, m, 24, h * .28, 10, 13, h * .55, -.3); cone(g, m, -22, h * .22, 6, 11, h * .44, .35);
    if (!ice) { ball(g, flat(t.acc), 0, h * 1.1, 0, 6); put(g, TOR(.08), flat(t.acc), 0, h * .5, 0, 20, 20, 20).rotation.x = Math.PI / 2; } else ball(g, std('#ffffff'), 0, 3, 0, 36, 9, 26); }
  else if (w === 3) { const m = std('#3a2626', { flatShading: true }); put(g, geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), m, 0, h * .3, 0, 38, h * .5, 32); put(g, geo('rock', 0), m, 30, h * .14, 14, 20, 24, 20); const lava = std('#ff7a1c', { emissive: '#ff5a00', emissiveIntensity: 1.4 }); box(g, lava, -4, h * .52, 30, 9, 30, 5, .3); box(g, lava, 12, h * .24, 30, 7, 24, 5, -.5); cone(g, lava, 0, h * .9, 0, 6, 20); }
  else if (w === 4) { const c = ['#ff4f9a', '#ffa63a', '#6ee7ff', '#9fe870'][v]; cyl(g, std('#f8f8f8'), 0, h * .42, 0, 5, h * .84); const top = grp(g, 0, h * .9, 0); ball(top, std(c, { roughness: .2 }), 0, 0, 0, 33, 33, 12); for (const r of [23, 12]) put(top, TOR(.12), std('#ffffff', { roughness: .2 }), 0, 0, 10, r, r, r * .6); put(g, TOR(.2), std('#ff4f9a'), 0, h * .3, 0, 8, 8, 8).rotation.x = Math.PI / 2; }
  else if (w === 6) { const stone = std('#8a7aa0'), dark = std('#4a3a60'); box(g, stone, 0, h * .3, 0, 46, h * .6, 16); cyl(g, stone, 0, h * .6, 0, 23, 16).rotation.x = Math.PI / 2; box(g, dark, 0, h * .55, 9, 7, 30, 3); box(g, dark, 0, h * .6, 9, 22, 7, 3); ball(g, std('#4a3a60'), 0, 3, 8, 34, 8, 18);
    if (v % 2) { cyl(g, std('#2a1c34'), 38, h * .55, -12, 5, h * 1.1); for (const [x, y, a] of [[26, .9, .9], [50, .75, -.9], [30, .62, .7]]) cyl(g, std('#2a1c34'), x, h * y, -12, 2.6, 30, a); ball(g, flat('#9fe870'), 30, h * .2, 4, 4); } }
  else if (w === 7) { const m = std('#ffffff', { emissive: '#8098c8', emissiveIntensity: .3 }); for (const [x, y, r] of [[0, h * .4, 36], [-30, h * .28, 26], [30, h * .28, 26], [12, h * .62, 22]]) ball(g, m, x, y, 0, r, r * .8, r * .7); if (v % 2) { const gold = std('#ffb43a', { metalness: .7, roughness: .3 }); cyl(g, gold, -6, h * .85, 0, 5, h * .6); ball(g, gold, -6, h * 1.16, 0, 9); } }
  else { const m = std(['#ff6f61', '#ff9ad0', '#ffb43a', '#ff6f61'][v]); cyl(g, m, 0, h * .35, 0, 7, h * .7); for (const [x, y, a] of [[-18, .5, .8], [17, .62, -.7], [-10, .8, .4], [12, .42, -1]]) { cyl(g, m, x, h * y, 0, 5, 40, a); ball(g, m, x - Math.sin(a) * 20, h * y + Math.cos(a) * 20, 0, 6); } for (let i = 0; i < 3; i++) ball(g, std('#2a9a7a'), rr(-35, 35), rr(6, 24), rr(5, 25), 5, rr(20, 34), 4); }
  return still(g);
}
function column(t, v) {
  const g = new THREE.Group(), m = cloth(t.wall), h = [58, 34, 74, 46][v];
  box(g, m, 0, 5, 0, 30, 10, 30); cyl(g, m, 0, h / 2 + 6, 0, 10, h); if (v % 2) box(g, m, 5, h + 9, 0, 22, 9, 22, .28); else { box(g, std(t.acc), 0, h + 10, 0, 28, 8, 28); ball(g, std(t.acc), 0, h + 20, 0, 7); }
  return still(g);
}

/* ---------- things on the road ---------- */
const heartGeo = () => geo('heart', () => { const s = new THREE.Shape(); s.moveTo(0, -14); s.bezierCurveTo(-22, 2, -14, 20, 0, 8); s.bezierCurveTo(14, 20, 22, 2, 0, -14); return new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 2, bevelSegments: 2 }); });
const gearGeo = () => geo('gear', () => { const s = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 23 : 32; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 1 }); });
function thing(o, t) {
  const g = new THREE.Group(), u = g.userData;
  if (o.k === 'fish') { const f = K.fishModel(); f.scale.setScalar(1.2); g.add(f); u.spin = f; }
  else if (o.k === 'heart') { u.spin = grp(g); put(u.spin, heartGeo(), std('#ff4d6d', { roughness: .2, emissive: '#80102a', emissiveIntensity: .5 }), 0, 0, -3); }
  else if (o.k === 'nip') { const n = K.nipModel(); n.scale.setScalar(1.25); g.add(n); put(g, SPH(), glowMat('#c08bff'), 0, 6, 0, 32, 32, 20).castShadow = false; u.spin = n; }
  else if (o.k === 'bar' || o.k === 'fire') { const m = cloth(t.acc), dk = std('#2a1a14'); box(g, m, 0, 22, 0, 96, 24, 26); for (let i = 0; i < 4; i++) box(g, dk, -36 + i * 24, 22, 13.4, 11, 24.4, 1); for (const x of [-38, 38]) box(g, std(t.wall), x, 6, 0, 12, 12, 30);
    if (o.k === 'fire') { u.flames = [-28, 0, 28].map((x, i) => { const f = grp(g, x, 34, 0); cone(f, std(i % 2 ? '#ffd84a' : '#ff7a1c', { emissive: i % 2 ? '#c08800' : '#e04000', emissiveIntensity: 1.3 }), 0, 16, 0, 11, 32); cone(f, flat('#fff3b0'), 0, 9, 7, 5, 16); put(f, SPH(), glowMat('#ff6a10', .22), 0, 12, 0, 20, 26, 14).castShadow = false; return f; }); } }
  else if (o.k === 'pillar') { const m = cloth(t.wall), a = std(t.acc, { metalness: .3, roughness: .45 }); box(g, m, 0, 59, 0, 64, 118, 46); for (const y of [34, 64, 94]) box(g, std('#1c1420', { transparent: true, opacity: .35 }), 0, y, 23.4, 64, 2.4, 1); box(g, a, 0, 124, 0, 90, 13, 60); box(g, a, 0, 5, 0, 90, 10, 60); ball(g, a, 0, 76, 24, 11, 13, 4); }
  else if (o.k === 'beam') { const m = cloth(t.wall), a = cloth(t.acc); for (const x of [-1.5 * LANE, 1.5 * LANE]) box(g, m, x, 42, 0, 18, 84, 22); box(g, a, 0, 62, 0, 3.1 * LANE, 28, 24); for (let i = 0; i < 10; i++) box(g, std('#2a1a14'), -1.47 * LANE + i * .31 * LANE + 8, 62, 12.4, 14, 28.4, 1); }
  else if (o.k === 'pit') { const d = o.zl; put(g, PLN(), flat('#0b0814'), 0, 1.2, -d / 2, 3.1 * LANE, d, 1).rotation.x = -Math.PI / 2; const lip = std('#ff783c', { emissive: '#c03a00', emissiveIntensity: 1 }); box(g, lip, 0, 2, 0, 3.1 * LANE, 4, 5); box(g, std('#5a3a2a'), 0, 2, -d, 3.1 * LANE, 4, 5); put(g, PLN(), glowMat('#ff5a20', .18), 0, 12, -d / 2, 2.9 * LANE, 22, 1).castShadow = false; }
  else if (o.k === 'saw') { const s = grp(g, 0, 36, 0); put(s, gearGeo(), std('#c9d3e0', { metalness: .9, roughness: .22 }), 0, 0, -2.5); cyl(s, std('#7a8798', { metalness: .8, roughness: .3 }), 0, 0, 4, 9, 8).rotation.x = Math.PI / 2; box(g, std('#3a3440'), 0, 3, 0, 66, 6, 16); u.saw = s; }
  else if (o.k === 'boulder') { const s = grp(g, 0, 30, 0); put(s, geo('boul', () => new THREE.DodecahedronGeometry(1, 1)), std('#8a7a68', { flatShading: true }), 0, 0, 0, 31, 31, 31); for (const [x, y, z] of [[-14, -8, 25], [13, 9, 25], [-3, 17, 22], [20, -17, 14]]) ball(s, std('#6a5c4c', { flatShading: true }), x, y, z, 7); u.roll = s; }
  else if (o.k === 'crit') { const m = K.PETS3.crit(o.v, 53, 49); m.g.rotation.y = -Math.PI / 2; g.add(m.g); u.hop = m.g; }
  return g;
}
function gate() {
  const g = new THREE.Group(), pole = std('#c9c9d8', { metalness: .8, roughness: .3 });
  for (const x of [-1.75 * LANE, 1.75 * LANE]) { cyl(g, pole, x, 62, 0, 8, 124); ball(g, std('#ffd84a', { metalness: .9, roughness: .25 }), x, 130, 0, 11); }
  const tex = canvasTex(384, 32, c => { for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#17121f' : '#ffffff'; c.fillRect(i * 16, j * 16, 16, 16); } });
  put(g, PLN(), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide }), 0, 106, 0, 3.5 * LANE, 30, 1);
  return g;
}
function bigDog() {
  const g = new THREE.Group(), fur = cloth('#5a4454'), dk = cloth('#3a2a38');
  ball(g, fur, 0, 0, 0, 150, 88, 60);
  for (const s of [-1, 1]) { cone(g, dk, s * 100, 82, 0, 38, 96, -s * .55); eye(g, s * 58, 30, 52, 17, '#e63946'); box(g, dk, s * 58, 52, 66, 46, 9, 8, s * .35); }
  ball(g, cloth('#8a6a72'), 0, -6, 46, 62, 34, 26); ball(g, std('#14101c', { roughness: .2 }), 0, 12, 72, 20, 13, 10);
  box(g, std('#2a0c14'), 0, -28, 66, 82, 20, 6);
  for (let i = 0; i < 6; i++) cone(g, std('#ffffff'), -34 + i * 13.6, -25, 72, 6, 16, Math.PI);
  return g;
}

/* ---------- the road and the ground: strips that bend with the course ---------- */
const DS = Array.from({ length: 71 }, (_, i) => -170 + Math.pow(i / 70, 2) * 7600);
function ribbon(x0, x1, y, tex) {
  const n = DS.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), nor = new Float32Array(n * 6), idx = [];
  for (let i = 0; i < n; i++) { uv.set([0, DS[i] / 220, 1, DS[i] / 220], i * 4); nor.set([0, 1, 0, 0, 1, 0], i * 6); if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: .92 })); m.receiveShadow = true; m.frustumCulled = false;
  m.userData.bend = bend => { for (let i = 0; i < n; i++) { const d = DS[i], b = bend(d); pos.set([x0 + b, y, -d, x1 + b, y, -d], i * 6); } g.attributes.position.needsUpdate = true; };
  return m;
}
function grain(c, x, y, w, h, n) { for (let i = 0; i < n; i++) { c.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.11)'; c.fillRect(x + rnd() * w, y + rnd() * h, rr(2, 7), rr(2, 5)); } }

/* ---------- one course ---------- */
function build(T) {
  if (W) { scene.remove(W.root); for (const o of W.own) o.dispose(); for (const p of [...W.protos, ...W.cols]) p.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  const w = T.w, t = WT[w], dark = w === 5 || w === 6 || w === 8 || w === 3, root = new THREE.Group(); scene.add(root); seed = 101 + T.i * 7;
  W = { T, root, own: [], objs: new Map(), slots: new Map(), protos: [0, 1, 2, 3].map(v => prop(w, t, v)), cols: [0, 1, 2, 3].map(v => column(t, v)), cat: null };
  const sky = canvasTex(8, 448, c => { const g = c.createLinearGradient(0, 0, 0, HZ + 12); g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]); c.fillStyle = g; c.fillRect(0, 0, 8, 448); }); sky.wrapT = THREE.ClampToEdgeWrapping; scene.background = sky;
  scene.fog = new THREE.Fog(t.sky[1], 1100, dark ? 4200 : 5600);
  hemi.color.set(dark ? '#aab4ff' : '#eef6ff'); hemi.groundColor.set(t.side2); const pale = w === 2 || w === 4 || w === 7; hemi.intensity = dark ? 1.75 : pale ? .9 : 1.25; sun.color.set(w === 3 ? '#ff9a50' : dark ? '#c0ccff' : '#fff0d0'); sun.intensity = dark ? 2.2 : pale ? 1.3 : 2.1;
  const road = canvasTex(256, 256, c => { [t.r1, t.r2].forEach((col, j) => { c.fillStyle = col; c.fillRect(0, j * 128, 256, 128); }); grain(c, 0, 0, 256, 256, 520); c.strokeStyle = 'rgba(0,0,0,.24)'; c.lineWidth = 3;
    for (let r = 0; r < 4; r++) { c.strokeRect(0, r * 64, 256, 64); for (let x = (r % 2) * 42 + 28; x < 256; x += 84) { c.beginPath(); c.moveTo(x, r * 64); c.lineTo(x, r * 64 + 64); c.stroke(); } }
    c.fillStyle = 'rgba(0,0,0,.34)'; c.fillRect(0, 0, 9, 256); c.fillRect(247, 0, 9, 256); c.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [256 * (1.05 / 3.1), 256 * (2.05 / 3.1)]) for (let y = 0; y < 256; y += 64) c.fillRect(x - 2, y + 10, 4, 34); });
  const land = canvasTex(256, 256, c => { c.fillStyle = t.side; c.fillRect(0, 0, 256, 128); c.fillStyle = t.side2; c.fillRect(0, 128, 256, 128); grain(c, 0, 0, 256, 256, 900); }); land.repeat.set(18, 1);
  const edge = canvasTex(32, 64, c => { c.fillStyle = shd(t.r2, -.35); c.fillRect(0, 0, 32, 64); c.fillStyle = shd(t.r2, -.15); c.fillRect(3, 4, 26, 26); c.fillRect(3, 36, 26, 24); });
  road.anisotropy = land.anisotropy = 8;
  W.tex = [road, land, edge]; W.own.push(sky, road, land, edge);
  W.strips = [ribbon(-5000, 5000, -.6, land), ribbon(-1.55 * LANE, 1.55 * LANE, 0, road), ribbon(-1.55 * LANE - 14, -1.55 * LANE, 3, edge), ribbon(1.55 * LANE, 1.55 * LANE + 14, 3, edge)];
  for (const s of W.strips) { root.add(s); W.own.push(s.geometry, s.material); }
  /* far hills, sun or moon, stars */
  W.far = grp(root);
  const mix = new THREE.Color(shd(t.side, -.16)).lerp(new THREE.Color(t.sky[1]), dark ? .18 : .42), hill = flat('#' + mix.getHexString(), { fog: false }), D = 6600;
  for (let i = 0; i < 22; i++) { const x = -5600 + i * 540 + rr(-180, 180), h = rr(420, 1400) * (Math.abs(x) < 900 ? .7 : 1); cone(W.far, hill, x, h / 2 - 30, -D - rr(0, 500), rr(380, 640), h).castShadow = false; if (w === 2) cone(W.far, flat('#ffffff', { fog: false }), x, h - 62, -D + 40 - rr(0, 1), 100, 110).castShadow = false; }
  W.orb = put(W.far, SPH(), flat(dark ? '#ecebff' : '#fff7c2', { fog: false }), 0, 0, 0, 1, 1, 1); W.orb.castShadow = false;
  W.halo = put(W.far, SPH(), flat(dark ? '#8890d0' : '#ffe680', { transparent: true, opacity: .2, fog: false, depthWrite: false }), 0, 0, 0, 1, 1, .1); W.halo.castShadow = false;
  if (dark) { const pts = []; for (let i = 0; i < 260; i++) { const d = 9000, k = (d + FOC) / FOC; pts.push(rr(-420, 420) * k, EYE + rr(20, HZ) * k, -d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const m = new THREE.PointsMaterial({ color: '#ffffff', size: 2.4, sizeAttenuation: false, fog: false }); W.far.add(new THREE.Points(g, m)); W.own.push(g, m); }
  W.gate = gate(); root.add(W.gate);
  W.dog = bigDog(); root.add(W.dog);
  W.pshadow = put(root, geo('disc', () => new THREE.CircleGeometry(1, 24)), flat('#000000', { transparent: true, opacity: .28, depthWrite: false }), 0, 1.6, 0, 34, 20, 1); W.pshadow.rotation.x = -Math.PI / 2; W.pshadow.castShadow = false;
}
function catFor() {
  const c = CATS[sel];
  if (W.cat && W.cat.id === c.id) return W.cat;
  if (W.cat) W.root.remove(W.cat.wrap);
  const m = K.catModel(c, c.w / .7 * 1.22, c.h / .7 * 1.22), wrap = grp(W.root), turn = grp(wrap);
  turn.rotation.y = Math.PI / 2; turn.add(m.g); turn.scale.setScalar(82 / (c.h / .7 * 1.22)); m.parts.head.rotation.y = 0;
  return (W.cat = { id: c.id, m, wrap });
}

function frame() {
  const T = TP;
  if (!R) init();
  const c = ctx.canvas; if (cv.width !== c.width || cv.height !== c.height) R.setSize(c.width, c.height, false);
  if (!W || W.T !== T) build(T);
  const cz = T.cz, bend = d => { const s = FOC / (Math.max(0, d) + FOC); return T.curve * T.cv * Math.pow(1 - s, 1.5) * 170 / s; };
  for (const tx of W.tex) tx.offset.y = (cz / 220) % 1;
  for (const s of W.strips) s.userData.bend(bend);
  /* scenery slots every 170 units, recycled as they pass */
  const first = Math.floor(cz / SLOT) - 1;
  for (const [j, g] of W.slots) if (j < first) { W.root.remove(g); W.slots.delete(j); }
  for (let j = Math.max(0, first); j < first + 20; j++) {
    let g = W.slots.get(j);
    if (!g) { g = new THREE.Group(); const side = j % 2 ? 1 : -1;
      const add = (proto, x, z, s) => { const o = proto.clone(); o.position.set(x, 0, z); o.scale.setScalar(s); g.add(o); };
      add(W.protos[j % 4], side * (2.3 + hsh2(j * 3.1) * 1.5) * LANE, 0, 1);
      add(W.protos[(j + 1) % 4], -side * (3.2 + hsh2(j * 5.7) * 2.6) * LANE, -70, .9);
      add(W.protos[(j + 2) % 4], side * (5.4 + hsh2(j * 1.9) * 3) * LANE, -40, 1.25);
      if (j % 2 === 0) for (const s of [-1, 1]) add(W.cols[(j / 2 + (s > 0)) % 4], s * (1.55 * LANE + 40), 0, 1);
      W.root.add(g); W.slots.set(j, g); }
    const d = j * SLOT - cz; g.position.set(bend(d), 0, -d);
  }
  /* obstacles and pick-ups */
  const seen = new Set();
  for (const o of T.obs) {
    if (o.dead) continue; const d = o.z - cz; if (d < (o.k === 'pit' ? -o.zl - 70 : -70) || d > 1750) continue;
    seen.add(o); let g = W.objs.get(o); if (!g) { g = thing(o, WT[T.w]); W.objs.set(o, g); W.root.add(g); }
    const l = o.k === 'saw' ? (o.lp || 0) : o.l, u = g.userData;
    let y = 0; if (o.k === 'fish') y = o.h + 8; else if (o.k === 'heart') y = 26 + Math.sin(T.t * .1) * 4; else if (o.k === 'nip') y = 20;
    g.position.set(l * LANE + bend(d), y, -d);
    if (u.spin) u.spin.rotation.y = Math.sin(T.t * .06 + o.z) * .7;
    if (u.saw) u.saw.rotation.z = T.t * .25;
    if (u.roll) u.roll.rotation.x = T.t * .18;
    if (u.hop) u.hop.position.y = Math.abs(Math.sin((T.t + o.z * .1) * .22)) * 6;
    if (u.flames) u.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(T.t * .3 + i * 2 + o.z) * .28; });
  }
  for (const [o, g] of W.objs) if (!seen.has(o)) { W.root.remove(g); W.objs.delete(o); }
  const gd = T.G.len - cz; W.gate.visible = gd > -70 && gd < 2600; W.gate.position.set(bend(gd), 0, -gd);
  /* the runner */
  const C = catFor(), px = T.pl * LANE, air = T.jy > 0 ? (T.jv > 0 ? -1 : 1) : 0;
  K.poseCat(C.m, !T.over && T.t >= 60 && T.jy <= 0, air, T.t, 1);
  C.m.parts.tail.forEach((s, i) => { s.rotation.z -= i ? .24 : .55; });
  C.wrap.position.set(px, T.jy, 0); C.wrap.rotation.z = -(T.tl - T.pl) * .18; C.wrap.scale.set(T.sl > 0 ? 1.25 : 1, T.sl > 0 ? .58 : 1, 1);
  C.wrap.visible = !(T.inv > 0 && Math.floor(T.inv / 4) % 2 && !T.over);
  W.pshadow.position.x = px; W.pshadow.scale.set(Math.max(12, 34 - T.jy * .14), Math.max(7, 20 - T.jy * .08), 1);
  /* the big dog at your heels */
  W.dog.visible = T.hp < 3 || T.G.boss;
  if (W.dog.visible) { const k = (T.hp <= 1 ? .8 : T.hp <= 2 ? .6 : .5) * 1.4, sy = 486 + Math.sin(T.t * .15) * 5 - (T.hp <= 1 ? 40 : 0) - (T.over === 'dead' ? 50 : 0), s = FOC / (FOC - 120);
    W.dog.position.set(0, EYE - (sy - HZ) / s, 120); W.dog.scale.setScalar(k / s); }
  /* sky */
  { const d = 8600, s = FOC / (d + FOC); W.orb.position.set((640 - T.cv * 40 - 400) / s, EYE + (HZ - 60) / s, -d); W.orb.scale.setScalar(26 / s); W.halo.position.copy(W.orb.position); W.halo.position.z += 50; W.halo.scale.set(44 / s, 44 / s, 4); }
  W.far.children.forEach(o => { if (o.userData.x0 === undefined) o.userData.x0 = o.position.x; if (o !== W.orb && o !== W.halo && !o.isPoints) o.position.x = o.userData.x0 - T.cv * 70 * 23; });
  sun.position.set(-320, 620, 260); sun.target.position.set(0, 0, -260);
  const n = 20, k = n / FOC; camera.position.set(0, EYE, FOC);
  camera.projectionMatrix.makePerspective(-400 * k, 400 * k, HZ * k, -(448 - HZ) * k, n, 16000); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
  R.render(scene, camera);
}
function init() {
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(1); R.shadowMap.enabled = SHADOW > 0; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera();
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); scene.add(hemi, sun, sun.target);
  sun.castShadow = SHADOW > 0; if (SHADOW) { sun.shadow.mapSize.set(SHADOW, SHADOW); Object.assign(sun.shadow.camera, { left: -560, right: 560, top: 700, bottom: -560, near: 50, far: 2200 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.5; sun.shadow.radius = 3; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; });
  cv.addEventListener('webglcontextrestored', () => { broken = false; W = null; });
}
window.CQT3D = {
  on: false,
  draw() {
    this.on = false;
    if (broken || !TP) return false;
    try { frame(); } catch (e) { broken = true; console.error('temple3d', e); return false; }
    this.on = true; ctx.drawImage(cv, 0, 0, 800, 448);
    return true;
  }
};
