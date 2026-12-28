/* Kitty Pac drawn in 3D. The mazes, movement and hit checks are untouched: this file only reads them.
   A tilted straight-on view: the floor lines up with the 2D maze, and height leans up the screen.
   Produced by Jack Orville Rose Jr. */
import './kittypong3d.js';

const K = window.CQ3DKit, D = window.CQM3DKit;
const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, canvasTex, geo } = K;
const LEAN = .75, WH = 9, SHADOW = K.SHADOW;
const cv = document.createElement('canvas');
let R = null, scene, camera, sun, hemi, W = null, broken = false;
const mine = m => { W.own.push(m); return m; };
const BOX = () => geo('b', () => new THREE.BoxGeometry(1, 1, 1));
const obj = new THREE.Object3D();
const cx = x => PGX + x * PTS + PTS / 2, cy = y => PGY + y * PTS + PTS / 2;
/* a thing of height h is pushed down the screen by half its lean, so its middle lands on the 2D spot */
const at = (o, x, y, h = 0, lift = 0) => o.position.set(x, lift, y + LEAN * (lift + h / 2));

function groundTex(t, w) {
  return canvasTex(800, 448, g => {
    g.fillStyle = shd(t.wall, -.72); g.fillRect(0, 0, 800, 448);
    g.fillStyle = shd(t.wall, -.55);
    for (let i = 0; i < 60; i++) { const x = hsh(i * 5.3 + w) * 800, y = hsh(i * 8.9 + w) * 448; g.beginPath(); g.arc(x, y, 6, 0, 7); g.arc(x - 8, y - 7, 3, 0, 7); g.arc(x, y - 11, 3, 0, 7); g.arc(x + 8, y - 7, 3, 0, 7); g.fill(); }
  });
}
function build(Z) {
  if (W) { scene.remove(W.root); W.root.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const o of W.own) o.dispose(); }
  const M = Z.M, w = M.w, t = WT[w], dark = w === 3 || w === 5 || w === 6 || w === 8, root = new THREE.Group(); scene.add(root);
  W = { Z, root, own: [], ghosts: new Map(), treat: null, cat: null, ang: 0 };
  scene.background = new THREE.Color(shd(t.wall, -.72));
  hemi.color.set(dark ? '#c0c8ff' : '#f4f8ff'); hemi.groundColor.set(shd(t.wall, -.2)); hemi.intensity = dark ? 2 : 1.4;
  sun.color.set(w === 3 ? '#ffb070' : dark ? '#d0d8ff' : '#fff2d6'); sun.intensity = 2;
  const flatPlane = (tex, x, y, wd, ht, lift) => { const m = put(root, mine(new THREE.PlaneGeometry(wd, ht).rotateX(-Math.PI / 2)), mine(new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })), x, lift, y); m.castShadow = false; return m; };
  flatPlane(mine(groundTex(t, w)), 400, 224, 800, 448, -.4);
  const ft = mine(D.floorTex(w, shd(t.wall, -.62))); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(M.W, M.H);
  flatPlane(ft, PGX + M.W * PTS / 2, PGY + M.H * PTS / 2, M.W * PTS, M.H * PTS, 0);
  const inst = (gm, mat, n, fn, cast = true) => { if (!n) return null; const im = new THREE.InstancedMesh(gm, mat, n); for (let i = 0; i < n; i++) { obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.scale.set(1, 1, 1); fn(obj, i); obj.updateMatrix(); im.setMatrixAt(i, obj.matrix); } im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; };
  const wt = mine(D.wallTex(w, t.wall)), side = mine(new THREE.MeshStandardMaterial({ map: wt, roughness: .75 })), top = mine(new THREE.MeshStandardMaterial({ map: wt, emissive: '#ffffff', emissiveMap: wt, emissiveIntensity: .1, roughness: .75 }));
  const walls = [], edges = [];
  for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (M.g[y][x] === '#') {
    walls.push([x, y]);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = M.g[y + b]; if (r && r[x + a] !== undefined && r[x + a] !== '#') edges.push([cx(x) + a * (PTS / 2 - 1), cy(y) + b * (PTS / 2 - 1), a]); }
  }
  inst(BOX(), [side, side, top, side, side, side], walls.length, (q, i) => { const [x, y] = walls[i]; q.position.set(cx(x), WH / 2, cy(y)); q.scale.set(PTS, WH, PTS); });
  const edge = shd(t.acc, .15);
  inst(BOX(), mine(new THREE.MeshBasicMaterial({ color: edge, toneMapped: false })), edges.length, (q, i) => { const [x, z, a] = edges[i]; q.position.set(x, WH + .8, z); q.scale.set(a ? 2.2 : PTS, 1.6, a ? PTS : 2.2); }, false);
  /* the dogs' house gate */
  box(root, std('#ff9ad5', { emissive: '#ff4fb0', emissiveIntensity: .8 }), cx(M.hx), 4, PGY + (M.hy - 1) * PTS + PTS - 3, PTS * 3 - 4, 3, 3);
  /* kibble: little golden fish */
  W.pel = [];
  for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (Z.pel[y][x] === 1) W.pel.push([x, y]);
  const gold = mine(new THREE.MeshStandardMaterial({ color: '#ffb23a', roughness: .3, emissive: '#c86a00', emissiveIntensity: .6 }));
  W.body = inst(SPH(), gold, W.pel.length, (q, i) => { const [x, y] = W.pel[i]; at(q, cx(x) - 1, cy(y), 0, 4); q.scale.set(3.6, 2.6, 2.4); }, false);
  W.tail = inst(geo('tail', () => new THREE.ConeGeometry(1, 1, 8).rotateZ(Math.PI / 2)), gold, W.pel.length, (q, i) => { const [x, y] = W.pel[i]; at(q, cx(x) + 3.4, cy(y), 0, 4); q.scale.set(3.6, 2.8, 1.4); }, false);
  W.gone = W.pel.map(() => false);
  W.nips = M.pw.map(([x, y]) => { const g = new THREE.Group(), n = K.nipModel(); n.scale.setScalar(.6); g.add(n); put(g, SPH(), flat('#9fe870', { transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, 11, 11, 11).castShadow = false; at(g, cx(x), cy(y), 0, 10); root.add(g); return [x, y, g]; });
  /* the cat */
  const cat = CATS[sel], h = cat.h / .7 * 1.22, m = K.catModel(cat, cat.w / .7 * 1.22, h); W.cat = { m, s: 27 / h }; root.add(m.g);
  W.ring = put(root, K.TOR(.16), flat('#ffe45a', { toneMapped: false }), 0, 1.4, 0, 13, 10, 13); W.ring.rotation.x = -Math.PI / 2; W.ring.castShadow = false;
}
function ghost(g) {
  const root = new THREE.Group(), m = K.PETS3.crit(g.v, 25, 23); root.add(m.g);
  const veilM = mine(new THREE.MeshBasicMaterial({ color: '#3a5cff', transparent: true, opacity: .62, depthWrite: false }));
  const veil = put(root, SPH(), veilM, 0, 12, 0, 14, 13, 13); veil.castShadow = false;
  const eyes = grp(root); for (const s of [-4.5, 4.5]) { ball(eyes, std('#ffffff', { emissive: '#9090a0' }), s, 12, 0, 4); ball(eyes, flat('#17121f'), s, 12, 3.6, 1.8); }
  return { root, m, veil, veilM, eyes };
}
function treatModel(k) { const g = k === 3 ? window.CQG3DKit.mouse() : D.treat([0, 3, 2, 0, 4][k]); g.scale.setScalar(.95); return g; }
const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function frame() {
  const Z = PC, M = Z.M;
  if (!R) init();
  const c = ctx.canvas; if (cv.width !== c.width || cv.height !== c.height) R.setSize(c.width, c.height, false);
  if (!W || W.Z !== Z) build(Z);
  const t = Z.t;
  let changed = false;
  W.pel.forEach(([x, y], i) => { const gone = !Z.pel[y][x]; if (gone === W.gone[i] || !gone) return; W.gone[i] = true; changed = true; obj.scale.set(0, 0, 0); obj.updateMatrix(); W.body.setMatrixAt(i, obj.matrix); W.tail.setMatrixAt(i, obj.matrix); });
  if (changed) { W.body.instanceMatrix.needsUpdate = true; W.tail.instanceMatrix.needsUpdate = true; }
  for (const [x, y, g] of W.nips) { g.visible = !!Z.pel[y][x]; g.scale.setScalar(1 + Math.sin(t * .15) * .15); }
  if (W.treat && (!Z.treat || W.treat.q !== Z.treat)) { W.root.remove(W.treat.g); W.treat = null; }
  if (Z.treat) { if (!W.treat) { W.treat = { q: Z.treat, g: treatModel(M.treat) }; W.root.add(W.treat.g); } at(W.treat.g, cx(Z.treat.x), cy(Z.treat.y), 0, 11 + Math.sin(t * .09) * 2); W.treat.g.rotation.y = Math.sin(t * .05) * .8; }
  /* dogs and friends */
  for (const g of Z.gh) {
    let G = W.ghosts.get(g);
    if (!G) { G = ghost(g); W.ghosts.set(g, G); W.root.add(G.root); }
    const [gx, gy] = pcPos(g), fr = g.mode === 'fright', eyes = g.mode === 'eyes';
    at(G.root, cx(gx), cy(gy), 22, eyes ? 2 : Math.abs(Math.sin((t + g.v) * .2)) * 2);
    G.m.g.visible = !eyes; G.eyes.visible = eyes; G.veil.visible = fr;
    if (fr) G.veilM.color.set(Z.fr < 90 && Math.floor(t / 8) % 2 ? '#ffffff' : '#3a5cff');
    G.m.g.rotation.y = turnTo(G.m.g.rotation.y, g.dy > 0 ? -1.3 : g.dy < 0 ? 1.3 : (g.dir || 1) < 0 ? Math.PI + .5 : -.5, .2);
  }
  /* the cat */
  const p = Z.p, [px, py] = pcPos(p), C = W.cat;
  if (p.dx || p.dy) W.ang = p.dx ? (p.dx > 0 ? -.45 : Math.PI + .45) : (p.dy > 0 ? -1.35 : 1.35);
  K.poseCat(C.m, !!(p.dx || p.dy), 0, t, 1); C.m.g.scale.multiplyScalar(C.s);
  const a = p.dead > 0 ? 1 - p.dead / 70 : 0;
  if (a) { C.m.g.scale.multiplyScalar(Math.max(.05, 1 - a * .8)); C.m.g.rotation.y += .35; } else C.m.g.rotation.y = turnTo(C.m.g.rotation.y, W.ang, .35);
  at(C.m.g, cx(px), cy(py), 20, 1); W.ring.position.set(cx(px), 1.4, cy(py) + 8);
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
window.CQP3D = {
  on: false,
  draw() {
    this.on = false;
    if (broken || !PC) return false;
    try { frame(); } catch (e) { broken = true; console.error('kittypac3d', e); return false; }
    this.on = true; ctx.drawImage(cv, 0, 0, 800, 448);
    return true;
  }
};
