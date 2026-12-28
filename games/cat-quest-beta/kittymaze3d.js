/* Kitty Maze drawn in 3D. The mazes, movement and hit checks are untouched: this file only reads them.
   A tilted straight-on view: the floor lines up pixel for pixel with the 2D maze, and height leans up the screen.
   Produced by Jack Orville Rose Jr. */
import './story3d.js';

const K = window.CQ3DKit;
const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, PLN, TOR, canvasTex, geo } = K;
const T = 32, LEAN = .75, WH = 13, SHADOW = K.SHADOW;
const cv = document.createElement('canvas');
let R = null, scene, camera, sun, hemi, W = null, broken = false;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
const BOXG = () => geo('b', () => new THREE.BoxGeometry(1, 1, 1));
const glowMat = (c, o = .25) => flat(c, { transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

/* ---------- wall and floor pictures for the ten worlds ---------- */
function wallTex(w, base) {
  return canvasTex(128, 128, g => {
    g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    const blot = (n, cols, r0, r1) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(rr(0, 128), rr(0, 128), rr(r0, r1), rr(r0, r1) * .7, rr(0, 3), 0, 7); g.fill(); } };
    const blocks = (rows, cw, line) => { g.strokeStyle = line; g.lineWidth = 5; const h = 128 / rows; for (let r = 0; r < rows; r++) { g.strokeRect(0, r * h, 128, h); for (let x = (r % 2) * cw / 2; x <= 128; x += cw) { g.beginPath(); g.moveTo(x, r * h); g.lineTo(x, r * h + h); g.stroke(); } } };
    if (w === 0 || w === 5) blot(420, ['rgba(20,70,20,.45)', 'rgba(190,255,150,.22)', 'rgba(0,30,0,.3)'], 3, 9);
    else if (w === 1) { blot(300, ['rgba(120,70,20,.2)', 'rgba(255,230,180,.2)'], 1, 4); blocks(3, 64, 'rgba(90,50,15,.55)'); }
    else if (w === 2) { blot(60, ['rgba(255,255,255,.3)', 'rgba(30,90,160,.18)'], 6, 22); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = rr(0, 110), y = rr(0, 110); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(8, 26), y + rr(-14, 22)); g.stroke(); } }
    else if (w === 3 || w === 6) { blot(260, ['rgba(0,0,0,.35)', 'rgba(255,255,255,.1)'], 2, 8); blocks(3, 52, 'rgba(0,0,0,.6)'); if (w === 3) { g.strokeStyle = '#ff8a2a'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { let x = rr(10, 118), y = rr(10, 100); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rr(-14, 14); y += rr(3, 12); g.lineTo(x, y); } g.stroke(); } } }
    else if (w === 4) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let x = -128; x < 128; x += 42) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 20, 128); g.lineTo(x + 148, 0); g.lineTo(x + 128, 0); g.fill(); } }
    else if (w === 7) blot(90, ['rgba(255,255,255,.55)', 'rgba(150,180,240,.3)'], 8, 20);
    else if (w === 8) { blocks(2, 64, 'rgba(0,0,0,.55)'); g.fillStyle = '#46e0ff'; g.fillRect(8, 58, 112, 4); g.fillStyle = 'rgba(255,255,255,.45)'; for (let x = 10; x < 128; x += 64) for (let y = 10; y < 128; y += 64) g.fillRect(x, y, 4, 4); }
    else blot(200, ['rgba(255,111,97,.45)', 'rgba(255,255,255,.22)', 'rgba(0,40,70,.3)'], 3, 9);
  });
}
function floorTex(w, base) {
  return canvasTex(64, 64, g => {
    g.fillStyle = base; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 90; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.1)'; g.fillRect(rr(0, 62), rr(0, 62), rr(1, 4), rr(1, 3)); }
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; if (w !== 0 && w !== 5 && w !== 7) g.strokeRect(1, 1, 62, 62);
  });
}

/* ---------- loose things ---------- */
function treat(kind) {
  const g = new THREE.Group();
  if (kind === 0) { const f = K.fishModel(true); f.scale.setScalar(.95); g.add(f); }
  else if (kind === 1) { box(g, cloth('#f2c27a'), 0, -4, 0, 17, 9, 15); box(g, cloth('#ff9ad0'), 0, 3, 0, 17, 6, 15); ball(g, std('#e63946', { roughness: .2 }), 0, 9, 0, 3.6); }
  else if (kind === 2) { const d = grp(g); d.rotation.x = -.9; put(d, TOR(.45), cloth('#d99a52'), 0, 0, 0, 7, 7, 7); put(d, TOR(.36), std('#ff77b7', { roughness: .3 }), 0, 0, 1.6, 7, 7, 6); }
  else if (kind === 3) { box(g, std('#ffffff', { roughness: .3 }), 0, -1, 0, 11, 15, 10); box(g, std('#6ec8ff'), 0, -2, 0, 11.4, 5, 10.4); cone(g, std('#ffffff'), 0, 9, 0, 7.6, 5).rotation.y = Math.PI / 4; box(g, std('#e63946'), 0, 12, 0, 4, 2.4, 4); }
  else { put(g, geo('gem', () => new THREE.OctahedronGeometry(1, 0)), std('#6ee7ff', { roughness: .05, metalness: .4, emissive: '#1a90c0', emissiveIntensity: .7, flatShading: true }), 0, 1, 0, 9, 12, 9); put(g, SPH(), glowMat('#6ee7ff', .22), 0, 0, 0, 18, 18, 18).castShadow = false; }
  return g;
}
function keyModel(col) { const g = new THREE.Group(), m = std(col, { metalness: .7, roughness: .25, emissive: col, emissiveIntensity: .25 }), flatg = grp(g); flatg.rotation.x = -.7; put(flatg, TOR(.34), m, -6, 0, 0, 6, 6, 6); box(flatg, m, 5, 0, 0, 13, 3.6, 3.6); box(flatg, m, 8, -4, 0, 2.6, 6, 3); box(flatg, m, 12, -3, 0, 2.6, 4, 3); return g; }
function doorModel(col) { const g = new THREE.Group(), m = std(col, { roughness: .4 }), dk = std('#1c1420'), gold = std('#ffd84a', { metalness: .8, roughness: .3 }); box(g, m, 0, 11, 0, 29, 22, 26); for (const x of [-9, 0, 9]) box(g, dk, x, 22.4, 0, 1.4, 1, 26); box(g, gold, 0, 11, 13.4, 31, 3.4, 1.4); ball(g, gold, 0, 12, 14, 4.6); box(g, dk, 0, 10.4, 18.2, 2.2, 6, 1); put(g, PLN(), gold, 0, 22.8, 2, 8, 8, 1).rotation.x = -Math.PI / 2; return g; }
function portal() { const g = new THREE.Group(), rings = [['#6ee7ff', 13], ['#c08bff', 9], ['#ffffff', 5]].map(([c, r], i) => { const h = grp(g, 0, 2 + i * 2.4, 0), m = put(h, TOR(.14, 4.4), std(c, { emissive: c, emissiveIntensity: .9 }), 0, 0, 0, r, r, r); m.rotation.x = -Math.PI / 2; return h; }); put(g, geo('disc', () => new THREE.CircleGeometry(1, 24)), flat('#1a0f3a'), 0, .8, 0, 14, 14, 1).rotation.x = -Math.PI / 2; g.userData.rings = rings; return g; }
function spikes() { const g = new THREE.Group(), plate = put(g, BOXG(), std('#3a3440'), 0, .8, 0, 25, 1.6, 25), warn = put(g, BOXG(), flat('#ff4646'), 0, 1.9, 9, 16, 1, 4), up = grp(g); for (const x of [-8, 0, 8]) for (const z of [-7, 5]) cone(up, std('#c9d3e0', { metalness: .85, roughness: .25 }), x, 9, z, 4, 18); g.userData = { up, warn }; return g; }
function goal(t) {
  const g = new THREE.Group(), bowl = std('#cfeaff', { roughness: .15, metalness: .2 });
  cyl(g, bowl, 0, 5, 0, 12, 10); put(g, TOR(.2), std('#8fd0ff'), 0, 10, 0, 12, 12, 12).rotation.x = -Math.PI / 2;
  const f = K.fishModel(true); g.add(f); g.userData.fish = f;
  cyl(g, std('#3a2a20'), 14, 20, -6, 1.5, 40); box(g, std('#e63946', { side: THREE.DoubleSide }), 21, 35, -6, 13, 10, 1.6);
  put(g, geo('beam', () => new THREE.CylinderGeometry(1, 1, 1, 18, 1, true)), glowMat('#ffe29a', .16), 0, 40, 0, 15, 80, 15).castShadow = false;
  return g;
}
/* decorations that sit on wall tops, two shapes per world */
function decor(w) {
  const q = (c, o) => std(c, o);
  return [
    [[SPH(), q('#3f9a3a', { flatShading: true }), 7, 6, 7], [SPH(), q('#ff8ab4'), 2.6, 2.6, 2.6]],
    [[BOXG(), cloth('#d9a864'), 13, 7, 13], [geo('cone', () => new THREE.ConeGeometry(1, 1, 4)), q('#e8bc74', { flatShading: true }), 8, 11, 8]],
    [[geo('cone6', () => new THREE.ConeGeometry(1, 1, 6)), q('#d8f2ff', { roughness: .08, metalness: .25, flatShading: true }), 5, 15, 5], [SPH(), q('#ffffff'), 8, 4, 8]],
    [[geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), q('#4a2a24', { flatShading: true }), 7, 6, 7], [SPH(), q('#ff7a1c', { emissive: '#ff5000', emissiveIntensity: 1.3 }), 3, 2, 3]],
    [[SPH(), q('#ff4f9a', { roughness: .15 }), 6, 6, 6], [SPH(), q('#6ee7ff', { roughness: .15 }), 5, 5, 5]],
    [[SPH(), q('#1f6a44', { flatShading: true }), 7, 6, 7], [SPH(), flat('#ffe27a'), 1.8, 1.8, 1.8]],
    [[BOXG(), q('#8a7aa0'), 11, 17, 5], [SPH(), q('#ff8a2a', { emissive: '#a04000', emissiveIntensity: .8 }), 6, 5, 6]],
    [[SPH(), q('#ffffff', { emissive: '#7088c0', emissiveIntensity: .25 }), 11, 8, 11], [SPH(), q('#ffd86a', { metalness: .7, roughness: .3 }), 3.4, 3.4, 3.4]],
    [[BOXG(), q('#7a869f', { metalness: .8, roughness: .3 }), 12, 5, 12], [SPH(), flat('#46e0ff'), 3, 3, 3]],
    [[geo('cyl', () => new THREE.CylinderGeometry(.6, 1, 1, 8)), q('#ff6f61'), 4, 16, 4], [SPH(), q('#ffb43a', { flatShading: true }), 7, 5, 7]]
  ][w];
}

/* ---------- one maze ---------- */
function build(Z) {
  if (W) { scene.remove(W.root); W.root.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const o of W.own) o.dispose(); }
  const M = Z.M, w = M.w, t = WT[w], dark = w === 3 || w === 5 || w === 6 || w === 8, root = new THREE.Group(); scene.add(root); seed = 7 + Z.i * 131;
  W = { Z, root, own: [], items: new Map(), foes: new Map(), cat: null, ang: 0, px: Z.px, py: Z.py };
  scene.background = new THREE.Color(shd(t.wall, -.55));
  hemi.color.set(dark ? '#c0c8ff' : '#f4f8ff'); hemi.groundColor.set(shd(t.wall, -.2)); hemi.intensity = dark ? 2 : 1.3;
  sun.color.set(w === 3 ? '#ffb070' : dark ? '#d0d8ff' : '#fff2d6'); sun.intensity = dark ? 2.1 : 2;
  const wt = wallTex(w, t.wall), ft = floorTex(w, t.floor); W.own.push(wt, ft);
  const side = new THREE.MeshStandardMaterial({ map: wt, roughness: w === 2 || w === 4 ? .25 : .85 }), top = new THREE.MeshStandardMaterial({ map: wt, color: '#ffffff', emissive: '#ffffff', emissiveMap: wt, emissiveIntensity: .12, roughness: side.roughness }), fm = new THREE.MeshStandardMaterial({ map: ft, roughness: w === 2 || w === 8 ? .3 : .9 });
  W.own.push(side, top, fm);
  const walls = [], floors = [];
  for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) (M.g[y][x] === '#' ? walls : floors).push([x, y]);
  const o = new THREE.Object3D();
  const inst = (gm, mat, list, fn, cast = true) => { if (!list.length) return null; const im = new THREE.InstancedMesh(gm, mat, list.length); list.forEach((c, i) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); fn(o, c, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); root.add(im); return im; };
  const plane = geo('floorp', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const f = inst(plane, fm, floors, (q, [x, y]) => { q.position.set(x * T + 16, 0, y * T + 16); q.scale.set(T, 1, T); }, false);
  if (f) { const col = new THREE.Color(); floors.forEach(([x, y], i) => f.setColorAt(i, col.setScalar((x + y) % 2 ? 1 : .87))); }
  inst(BOXG(), [side, side, top, side, side, side], walls, (q, [x, y]) => { q.position.set(x * T + 16, WH / 2, y * T + 16); q.scale.set(T, WH, T); });
  const D = decor(w);
  D.forEach(([gm, mat, sx, sy, sz], j) => {
    const list = [];
    for (const [x, y] of walls) { const n = j ? (rnd() < .22 ? 1 : 0) : (w === 0 || w === 5 || w === 7 ? 3 : rnd() < .3 ? 1 : 0); for (let k = 0; k < n; k++) list.push([x * T + 16 + rr(-10, 10), y * T + 16 + rr(-9, 9), rr(.75, 1.15)]); }
    inst(gm, mat, list, (q, [x, z, s]) => { q.position.set(x, WH + sy * s * (j && w === 0 ? 3.4 : .42), z); q.scale.set(sx * s, sy * s, sz * s); q.rotation.y = (x + z) % 1.2 - .6; });
  });
  /* mud and moving belts */
  const mudM = std('#6a4a2e', { roughness: .35 }), blot = [];
  for (const k of M.mud) { const [x, y] = k.split(',').map(Number); blot.push([x * T + 16, y * T + 16, 14, 13]); for (let i = 0; i < 3; i++) blot.push([x * T + 16 + rr(-9, 9), y * T + 16 + rr(-9, 9), rr(3, 6), rr(3, 6)]); }
  inst(SPH(), mudM, blot, (q, [x, z, rx, rz]) => { q.position.set(x, .3, z); q.scale.set(rx, 1.1, rz); }, false);
  const belt = canvasTex(64, 64, g => { g.fillStyle = '#3a3a5c'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#ffd84a'; g.lineWidth = 7; for (const x of [6, 38]) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 16, 32); g.lineTo(x, 50); g.stroke(); } }); W.belt = belt; W.own.push(belt);
  const bm = new THREE.MeshStandardMaterial({ map: belt, roughness: .5, emissive: '#ffffff', emissiveMap: belt, emissiveIntensity: .25 }); W.own.push(bm);
  for (const [k, dr] of M.conv) { const [x, y] = k.split(',').map(Number), m = put(root, plane, bm, x * T + 16, .5, y * T + 16, 28, 1, 28); m.rotation.y = Math.atan2(-dr[1], dr[0]); m.castShadow = false; }
  /* fixtures */
  W.doors = M.doors.map(d => { const g = doorModel(DKC[d.c]); g.position.set(d.x * T + 16, 0, d.y * T + 16); root.add(g); return [d, g]; });
  W.spikes = M.spikes.map(s => { const g = spikes(); g.position.set(s.x * T + 16, 0, s.y * T + 16); root.add(g); return [s, g]; });
  W.portals = []; for (const p of M.portals) for (const a of [p.a, p.b]) { const g = portal(); g.position.set(a[0] * T + 16, 0, a[1] * T + 16); root.add(g); W.portals.push(g); }
  W.goal = goal(t); W.goal.position.set(M.gx * T + 16, 0, M.gy * T + 16); root.add(W.goal);
  W.ring = put(root, TOR(.09), flat('#ffe45a'), 0, 1.6, 0, 14, 9, 14); W.ring.rotation.x = -Math.PI / 2; W.ring.castShadow = false;
  W.blob = put(root, geo('disc', () => new THREE.CircleGeometry(1, 24)), flat('#000000', { transparent: true, opacity: .3, depthWrite: false }), 0, 1.2, 0, 12, 7, 1); W.blob.rotation.x = -Math.PI / 2; W.blob.castShadow = false;
}
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function frame() {
  const Z = MZ, M = Z.M;
  if (!R) init();
  const c = ctx.canvas; if (cv.width !== c.width || cv.height !== c.height) R.setSize(c.width, c.height, false);
  if (!W || W.Z !== Z) build(Z);
  const cx = Math.round(Z.cam[0]), cy = Math.round(Z.cam[1]), t = Z.t;
  const seen = x => x > cx - 60 && x < cx + 860, seenY = y => y > cy - 60 && y < cy + 520;
  /* pick-ups */
  const show = (list, make, lift, spin) => { for (const q of list) { let m = W.items.get(q); const x = q.x * T + 16, z = q.y * T + 16, on = !q.got && seen(x) && seenY(z); if (!m) { if (!on) continue; m = make(q); W.items.set(q, m); W.root.add(m); } m.visible = on; if (on) { m.position.set(x, lift + Math.sin(t * .09 + q.x) * 2.4, z); if (spin) m.rotation.y = Math.sin(t * .05 + q.y) * .8; } } };
  show(M.treats, q => treat(q.kind), 13, true);
  show(M.keys, q => keyModel(DKC[q.c]), 15, true);
  show(M.nips, () => { const n = K.nipModel(); n.scale.setScalar(.95); const g = new THREE.Group(); g.add(n); put(g, SPH(), glowMat('#c08bff'), 0, 4, 0, 19, 19, 19).castShadow = false; return g; }, 14, false);
  for (const [d, g] of W.doors) g.visible = !d.open;
  for (const [s, g] of W.spikes) { const p = (t + s.ph) % 120, up = p < 60; g.userData.up.visible = up; g.userData.warn.visible = !up && p > 100; }
  W.portals.forEach((g, i) => g.userData.rings.forEach((r, j) => { r.rotation.y = t * .1 * (j % 2 ? 1 : -1) + i; }));
  const fish = W.goal.userData.fish; fish.position.y = 17 + Math.abs(Math.sin(t * .12)) * 6; fish.rotation.y = Math.sin(t * .05) * .7;
  W.belt.offset.x = -(t * .8 / 32) % 1;
  /* critters */
  for (const f of M.foes) {
    let m = W.foes.get(f);
    if (!m) { if (f.dead) continue; const sz = critSz(f.v); m = K.PETS3.crit(f.v, sz[0] * 1.15, sz[1] * 1.15); W.foes.set(f, m); W.root.add(m.g); }
    m.g.visible = !f.dead && seen(f.x) && seenY(f.y); if (!m.g.visible) continue;
    m.g.position.set(f.x, Math.abs(Math.sin(f.tm * .22)) * 3, f.y);
    m.g.rotation.y = turnTo(m.g.rotation.y, f.dy > 0 ? -1.3 : f.dy < 0 ? 1.3 : (f.dir || 1) < 0 ? Math.PI + .5 : -.5, .18);
  }
  /* the cat */
  const cat = CATS[sel];
  if (!W.cat || W.cat.id !== cat.id) { if (W.cat) W.root.remove(W.cat.m.g); const h = cat.h / .7 * 1.22, m = K.catModel(cat, cat.w / .7 * 1.22, h); W.cat = { id: cat.id, m, s: 29 / h }; W.root.add(m.g); }
  const C = W.cat, dx = Z.px - W.px, dz = Z.py - W.py; W.px = Z.px; W.py = Z.py;
  if (Math.abs(dx) + Math.abs(dz) > .2 && Math.abs(dx) + Math.abs(dz) < 20) W.ang = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? -.45 : Math.PI + .45) : (dz > 0 ? -1.35 : 1.35);
  K.poseCat(C.m, Z.mv > 0, 0, t, 1); C.m.g.scale.multiplyScalar(C.s);
  C.m.g.position.set(Z.px, 6, Z.py + 2); C.m.g.rotation.y = turnTo(C.m.g.rotation.y, W.ang, .3);
  C.m.g.visible = !(Z.inv > 0 && Math.floor(Z.inv / 4) % 2); W.blob.position.set(Z.px, 1.2, Z.py + 5); W.ring.position.set(Z.px, 1.6, Z.py + 5);
  /* view */
  const mx = cx + 400, mz = cy + 224;
  sun.position.set(mx - 190, 620, mz + 170); sun.target.position.set(mx, 0, mz);
  camera.projectionMatrix.set(
    1 / 400, 0, 0, -cx / 400 - 1,
    0, LEAN / 224, -1 / 224, cy / 224 + 1,
    0, -1 / 2000, -LEAN / 2000, LEAN * mz / 2000,
    0, 0, 0, 1);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  R.render(scene, camera);
}
function init() {
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  R.setPixelRatio(1); R.shadowMap.enabled = SHADOW > 0; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); camera = new THREE.OrthographicCamera(); camera.updateMatrixWorld();
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); scene.add(hemi, sun, sun.target);
  sun.castShadow = SHADOW > 0; if (SHADOW) { sun.shadow.mapSize.set(SHADOW, SHADOW); Object.assign(sun.shadow.camera, { left: -520, right: 520, top: 420, bottom: -420, near: 100, far: 1600 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 3; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); broken = true; });
  cv.addEventListener('webglcontextrestored', () => { broken = false; W = null; });
}
window.CQM3DKit = { wallTex, floorTex, decor, treat, keyModel, doorModel, portal, spikes, goal };
window.CQM3D = {
  on: false,
  draw() {
    this.on = false;
    if (broken || !MZ) return false;
    try { frame(); } catch (e) { broken = true; console.error('kittymaze3d', e); return false; }
    this.on = true; ctx.drawImage(cv, 0, 0, 800, 448);
    return true;
  }
};
