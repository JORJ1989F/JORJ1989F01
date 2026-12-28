/* Little modelled toys for the puzzle pieces (in place of emoji pictures).
   Each toy is one mesh with painted corners, about one unit wide, facing the camera.
   Produced by Jack Orville Rose Jr. */
import * as THREE from './vendor/three.module.js';

const SPH = new THREE.SphereGeometry(1, 14, 10).toNonIndexed();
const CON = new THREE.ConeGeometry(1, 1, 12).toNonIndexed();
const CYL = new THREE.CylinderGeometry(1, 1, 1, 14).toNonIndexed();
const TOR = new THREE.TorusGeometry(1, .13, 6, 22).toNonIndexed();
const O = new THREE.Object3D(), V = new THREE.Vector3(), N = new THREE.Matrix3(), COL = new THREE.Color();
let pos, nor, col;
function part(g, c, x, y, z, sx, sy = sx, sz = sx, rz = 0, rx = 0, ry = 0) {
  O.position.set(x, y, z); O.scale.set(sx, sy, sz); O.rotation.set(rx, ry, rz); O.updateMatrix(); N.getNormalMatrix(O.matrix); COL.set(c);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i).applyMatrix4(O.matrix); pos.push(V.x, V.y, V.z);
    V.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(V.x, V.y, V.z);
    col.push(COL.r, COL.g, COL.b);
  }
}
const ball = (c, x, y, z, rx, ry = rx, rz = rx, a = 0) => part(SPH, c, x, y, z, rx, ry, rz, a);
const eyes = (x1, x2, y, z, r) => { for (const x of [x1, x2]) { ball('#ffffff', x, y, z, r); ball('#17121f', x, y, z + r * .7, r * .55); ball('#ffffff', x - r * .2, y + r * .25, z + r * 1.2, r * .18); } };
const nose = (x, y, z) => ball('#ff7fa8', x, y, z, .05, .04, .04);

const TOYS = {
  fish() { ball('#ff9f2e', -.06, 0, 0, .34, .24, .18); part(CON, '#ff7a1c', .34, 0, 0, .21, .24, .08, Math.PI / 2); ball('#ffd07a', -.04, -.1, .09, .2, .1, .1); part(CON, '#ff7a1c', 0, .25, 0, .12, .14, .05); eyes(-.22, -.04, .06, .14, .075); ball('#c8501a', -.38, -.04, .06, .04, .025, .04); },
  yarn() { ball('#e8327f', 0, .02, 0, .32); for (const [a, b] of [[.3, 0], [1.3, .5], [.6, 1.6], [1.9, 1.1]]) part(TOR, '#ffd3ea', 0, .02, 0, .31, .31, .31, 0, a, b); part(CYL, '#e8327f', .26, -.3, .08, .035, .22, .035, 1.1); eyes(-.1, .1, .06, .3, .07); },
  mouse() { ball('#8d93a6', 0, -.06, 0, .3, .24, .2); for (const s of [-1, 1]) { ball('#8d93a6', s * .22, .2, 0, .15, .15, .06); ball('#ffa9bd', s * .22, .2, .05, .09, .09, .04); } eyes(-.1, .1, .0, .18, .065); nose(0, -.1, .22); for (const s of [-1, 1]) for (const a of [-.2, .15]) part(CYL, '#f4f2ff', s * .24, -.11 + a * .3, .17, .008, .2, .008, Math.PI / 2 + s * a); part(TOR, '#ffa9bd', .26, -.26, 0, .14); },
  paw() { const c = '#8a4a20'; ball(c, 0, -.11, 0, .25, .2, .13); for (const [x, y, a] of [[-.29, .08, .5], [-.11, .24, .15], [.11, .24, -.15], [.29, .08, -.5]]) ball(c, x, y, 0, .09, .12, .1, a); ball('#ffa9bd', 0, -.12, .1, .14, .1, .06); },
  milk() { part(CYL, '#ffffff', 0, -.08, 0, .2, .46, .16); ball('#ffffff', 0, .15, 0, .2, .1, .16); part(CYL, '#ffffff', 0, .25, 0, .1, .1, .1); part(CYL, '#2f8fe0', 0, .34, 0, .125, .09, .125); part(CYL, '#4fb4ff', 0, -.1, 0, .205, .17, .166); eyes(-.07, .07, .09, .15, .05); },
  heart() { const c = '#fff0f4'; ball(c, -.14, .08, 0, .2, .2, .13); ball(c, .14, .08, 0, .2, .2, .13); part(CON, c, 0, -.14, 0, .31, .34, .125, Math.PI); eyes(-.1, .1, .06, .13, .06); ball('#ff7fa8', -.21, -.02, .1, .05, .03, .03); ball('#ff7fa8', .21, -.02, .1, .05, .03, .03); },
  star() { const c = '#ffa400'; ball(c, 0, 0, 0, .2, .2, .13); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; part(CON, c, -Math.sin(a) * .27, Math.cos(a) * .27, 0, .13, .26, .09, a); } eyes(-.08, .08, .02, .12, .055); nose(0, -.07, .13); },
  drumstick() { ball('#8a3a10', -.08, .08, 0, .27, .23, .18, -.7); ball('#d87a32', -.13, .14, .1, .14, .11, .08, -.7); part(CYL, '#fff3dc', .17, -.17, 0, .065, .28, .065, .79); for (const [x, y] of [[.3, -.23], [.23, -.3]]) ball('#fff3dc', x, y, 0, .085); eyes(-.18, .01, .06, .18, .055); },
  shrimp() { const c = '#ff5a30'; for (let i = 0; i < 7; i++) { const a = 2.6 - i * .72; ball(i % 2 ? '#ffd0b8' : c, Math.cos(a) * .22, Math.sin(a) * .22, 0, .15 - i * .012); } part(CON, c, .02, -.3, 0, .1, .2, .05, -1.9); eyes(-.25, -.12, .13, .14, .055); for (const a of [.5, .9]) part(CYL, c, -.28, .28, 0, .01, .24, .01, a); }
};

const cache = {};
export function toyGeo(name) {
  if (cache[name]) return cache[name];
  pos = []; nor = []; col = []; TOYS[name]();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return cache[name] = g;
}
export const toyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, emissive: '#ffffff', emissiveIntensity: .05 });
export function toyMesh(name, size) { const m = new THREE.Mesh(toyGeo(name), toyMat); m.scale.setScalar(size); m.renderOrder = 2; return m; }

/* a flat picture of a toy, for the small "next" and "hold" boxes */
let iR = null, iS, iC; const icons = {};
export function toyIcon(name) {
  if (icons[name]) return icons[name];
  if (!iR) {
    iR = new THREE.WebGLRenderer({ antialias: true, alpha: true }); iR.setSize(64, 64, false);
    iS = new THREE.Scene(); iC = new THREE.OrthographicCamera(-.5, .5, .5, -.5, .1, 10); iC.position.z = 3;
    const sun = new THREE.DirectionalLight('#fff2dc', 2.2); sun.position.set(-1, 2, 3); iS.add(new THREE.HemisphereLight('#ffffff', '#554488', 1.4), sun);
  }
  const m = toyMesh(name, 1.08); iS.add(m); iR.render(iS, iC); iS.remove(m);
  const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(iR.domElement, 0, 0);
  return icons[name] = c;
}
