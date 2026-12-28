/* Kitty Pong drawn in 3D. The paddles, yarn balls, bumpers and hit checks are untouched: this file only reads them.
   A tilted straight-on view, as in Kitty Maze: each thing is placed so it appears where the 2D game puts it.
   Produced by Jack Orville Rose Jr. */
import './kittymaze3d.js';

const K = window.CQ3DKit, D = window.CQM3DKit;
const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, TOR, canvasTex, geo } = K;
const LEAN = .75, SHADOW = K.SHADOW;
const cv = document.createElement('canvas');
let R = null, scene, camera, sun, hemi, W = null, broken = false;
/* a thing of height h is pushed down the screen by half its lean, so its middle lands on the 2D spot */
const at = (o, x, y, h = 0, lift = 0) => o.position.set(x, lift, y + LEAN * (lift + h / 2));
const mine = m => { W.own.push(m); return m; };

function courtTex(t) {
  return canvasTex(512, 288, g => {
    g.fillStyle = shd(t.wall, -.42); g.fillRect(0, 0, 512, 288);
    for (let x = 0; x < 512; x += 32) for (let y = 0; y < 288; y += 32) { g.fillStyle = (x + y) / 32 % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, 32, 32); }
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.14)'; g.fillRect(i * 97.3 % 512, i * 53.7 % 288, 2, 2); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(256, 144, 36, 0, 7); g.stroke(); g.setLineDash([12, 10]); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 288); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(110,231,255,.2)'; g.fillRect(0, 0, 22, 288); g.fillStyle = 'rgba(255,119,183,.2)'; g.fillRect(490, 0, 22, 288);
  });
}
function paddle(col) { const g = new THREE.Group(), body = flat(col, { toneMapped: false }); const bar = grp(g); box(bar, body, 0, 7, 0, 14, 12, 1); const ends = [-.5, .5].map(() => cyl(g, std('#ffffff', { roughness: .3 }), 0, 7, 0, 8, 12)); g.userData = { bar, ends }; return g; }
function setPaddle(g, x, y, len) { at(g, x, y, 14); g.userData.bar.scale.z = len - 8; g.userData.ends.forEach((e, i) => { e.position.z = (i ? 1 : -1) * (len / 2 - 4); e.scale.z = .55; }); }
function yarn(r) { const g = new THREE.Group(), roll = grp(g); ball(roll, std('#ff4f9a', { roughness: .7 }), 0, 0, 0, r); const s = std('#a80f5c', { roughness: .6 }); [[0, 0], [1.2, .4], [.4, 1.5]].forEach(([a, b]) => { const m = put(roll, TOR(.14), s, 0, 0, 0, r * .92, r * .9, r * .9); m.rotation.set(a, b, 0); }); g.userData.roll = roll; return g; }
function bumper(col, r) {
  const g = new THREE.Group(), body = cloth(col), white = flat('#ffffff'), dark = flat('#17121f'), pink = std('#ff9db4');
  cyl(g, std('#ffffff', { roughness: .3 }), 0, 2, 0, r, 4); ball(g, body, 0, 8, 1, r * .86, r * .55, r * .82);
  for (const s of [-1, 1]) {
    const ear = cone(g, body, s * r * .56, 14, -r * .72, r * .34, r * .8, -s * .45); ear.rotation.x = -1.1;
    ball(g, white, s * r * .32, 8 + r * .45, r * .4, r * .2, r * .2, r * .14); ball(g, dark, s * r * .32, 8 + r * .53, r * .46, r * .11, r * .12, r * .1);
  }
  ball(g, pink, 0, 8 + r * .25, r * .8, r * .13, r * .1, r * .09);
  return g;
}
function mouse() { const g = new THREE.Group(), m = cloth('#b9b9c4'), pink = std('#e8a0b0'); ball(g, m, -2, 0, 0, 11, 7, 7); ball(g, m, 8, 0, 0, 5, 4.6, 4.6); for (const z of [-4, 4]) ball(g, pink, 7, 6, z, 3.2, 3.2, 1.2); eye(g, 11, 1.5, 3, 1.5); for (let i = 0; i < 5; i++) ball(g, pink, -14 - i * 3, Math.sin(i) * 2, 0, 1.6); return g; }
function fan(col) { const g = new THREE.Group(), m = cloth(col); ball(g, m, 0, 6, 0, 8, 7, 7); for (const s of [-1, 1]) { cone(g, m, s * 5, 13, 0, 3, 6, -s * .3); eye(g, s * 3, 7, 6, 1.6); } return g; }

function build(P) {
  if (W) { scene.remove(W.root); for (const o of W.own) o.dispose(); }
  const C = P.C, w = C.w, t = WT[w], dark = w === 3 || w === 5 || w === 6 || w === 8, root = new THREE.Group(); scene.add(root);
  W = { P, root, own: [], balls: [], pups: new Map() };
  scene.background = new THREE.Color(shd(t.wall, -.55));
  hemi.color.set(dark ? '#c0c8ff' : '#f4f8ff'); hemi.groundColor.set(shd(t.wall, -.2)); hemi.intensity = dark ? 2 : 1.4;
  sun.color.set(w === 3 ? '#ffb070' : dark ? '#d0d8ff' : '#fff2d6'); sun.intensity = 2;
  const floor = put(root, mine(new THREE.PlaneGeometry(800, 448).rotateX(-Math.PI / 2)), mine(new THREE.MeshStandardMaterial({ map: mine(courtTex(t)), roughness: .8 })), 400, 0, 224); floor.castShadow = false;
  const wt = mine(D.wallTex(w, t.wall)); wt.wrapS = THREE.RepeatWrapping; wt.repeat.x = 20;
  const rail = mine(new THREE.MeshStandardMaterial({ map: wt, roughness: .7 }));
  for (const [z, d] of [[10, 10], [447, 10]]) put(root, geo('b', () => new THREE.BoxGeometry(1, 1, 1)), rail, 400, 5, z, 820, 10, d);
  const decor = D.decor(w)[0], [gm, mat, sx, sy, sz] = decor;
  for (let i = 0; i < 26; i++) for (const z of [8, 449]) { const s = .7 + (i * 7 % 5) * .08, m = put(root, gm, mat, 16 + i * 31, 10 + sy * s * .35, z, sx * s, sy * s, sz * s); m.rotation.y = i * 1.3; }
  const fur = ['#f2a65a', '#8a8a96', '#f6f1ea', '#3a3440', '#c98f5a'];
  W.fans = []; for (let i = 0; i < 12; i++) for (const [z, j] of [[13, 0], [444, 1]]) { const f = fan(fur[(i * 2 + j + w) % 5]); f.position.set(40 + i * 65 + j * 30, 8, z); f.scale.setScalar(.85); root.add(f); W.fans.push(f); }
  W.bumpers = C.bumpers.map(b => { const g = bumper(t.acc, b.r); at(g, b.x, b.y, 16); root.add(g); return [b, g]; });
  if (C.mover) { const g = new THREE.Group(); box(g, rail, 0, 11, 0, 14, 22, 80); for (let i = 0; i < 4; i++) box(g, std(t.acc, { emissive: t.acc, emissiveIntensity: .5 }), 0, 22.6, -30 + i * 20, 10, 1.4, 6); root.add(g); W.mover = g; }
  W.mine = paddle('#6ee7ff'); W.theirs = paddle('#ff77b7'); root.add(W.mine, W.theirs);
  const sz2 = critSz(C.v), k = C.boss ? 1.6 : 1.25; W.rival = K.PETS3.crit(C.v, sz2[0] * k, sz2[1] * k); root.add(W.rival.g);
  const cat = CATS[sel], h = cat.h / .7 * 1.22, m = K.catModel(cat, cat.w / .7 * 1.22, h); W.cat = { m, s: 42 / h }; root.add(m.g);
  W.last = P.py;
}
function frame() {
  const P = PG;
  if (!R) init();
  const c = ctx.canvas; if (cv.width !== c.width || cv.height !== c.height) R.setSize(c.width, c.height, false);
  if (!W || W.P !== P) build(P);
  const C = P.C, t = P.t, ph = P.ph * (P.pw.grow > 0 ? 1.35 : 1), aph = P.aph * (P.pw.shrink > 0 ? .6 : 1);
  setPaddle(W.mine, 31, P.py, ph); setPaddle(W.theirs, 769, P.ay, aph);
  const moving = Math.abs(P.py - W.last) > .5; W.last = P.py;
  K.poseCat(W.cat.m, moving, 0, t, 1); W.cat.m.g.scale.multiplyScalar(W.cat.s); at(W.cat.m.g, 19, P.py, 34); W.cat.m.g.rotation.y = -.45;
  at(W.rival.g, 784, P.ay, 30, Math.abs(Math.sin(t * .1)) * 3); W.rival.g.rotation.y = Math.PI + .5;
  W.fans.forEach((f, i) => { f.position.y = 8 + Math.max(0, Math.sin(t * .12 + i * 1.7)) * 3; });
  for (const [b, g] of W.bumpers) g.scale.setScalar(1 + (b.hit || 0) * .02);
  if (W.mover) at(W.mover, 400, P.mover.y, 22);
  while (W.balls.length < P.balls.length) { const g = yarn(P.balls[W.balls.length].r * 1.12); W.root.add(g); W.balls.push(g); }
  W.balls.forEach((g, i) => { const b = P.balls[i]; g.visible = !!b; if (!b) return; at(g, b.x, b.y, 0, b.r); g.userData.roll.rotation.set(b.y / b.r * .6, t * .05, -b.x / b.r * .6); });
  for (const [u, g] of W.pups) g.visible = P.pups.includes(u);
  for (const u of P.pups) {
    let g = W.pups.get(u);
    if (!g) { g = u.k === 0 ? K.fishModel(true) : u.k === 1 ? K.nipModel() : mouse(); g.scale.setScalar(1.1); W.pups.set(u, g); W.root.add(g); }
    g.visible = true; at(g, u.x, u.y, 0, 13 + Math.sin(u.t * .1) * 3); g.rotation.y = Math.sin(u.t * .05) * .7;
  }
  sun.position.set(210, 620, 394); sun.target.position.set(400, 0, 224);
  camera.projectionMatrix.set(
    1 / 400, 0, 0, -1,
    0, LEAN / 224, -1 / 224, 1,
    0, -1 / 2000, -LEAN / 2000, LEAN * 224 / 2000,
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
window.CQG3DKit = { mouse };
window.CQG3D = {
  on: false,
  draw() {
    this.on = false;
    if (broken || !PG) return false;
    try { frame(); } catch (e) { broken = true; console.error('kittypong3d', e); return false; }
    this.on = true; ctx.drawImage(cv, 0, 0, 800, 448);
    return true;
  }
};
