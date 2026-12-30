/* made by build.js; change the original file instead */
PACK("five-strokes-1", () => {
const FLOWERS = [];
/* Five strokes: drawings of exactly five pencil strokes each. Every stroke is one unbroken line, from the moment the pencil touches the paper until it leaves.
   put(name, group, tip, [five strokes], [colour patches]) makes one. A stroke is [points, what to say, how to do it, thickness].
   Produced by Jack Orville Rose Jr */
(() => {
/* ---------- the pen: every stroke is one unbroken line ---------- */
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, cos = a => Math.cos(a * RAD), sin = a => Math.sin(a * RAD);
const curve = (P, n = 9) => { if (P.length < 3) return P; const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c, m = Math.max(2, Math.min(n, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3))); for (let j = 0; j < m; j++) { const t = j / m, u = t * t, v = u * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } } o.push(P[P.length - 1]); return o; };
const ring = (P, n = 9) => { const L = P.length, o = []; for (let i = 0; i < L; i++) { const a = P[(i + L - 1) % L], b = P[i], c = P[(i + 1) % L], d = P[(i + 2) % L]; for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } } o.push(o[0]); return o; };
/* parts of one line joined end to end: each part is smooth, and there is a corner where they meet */
const go = (...S) => S.flatMap((s, i) => { const c = curve(s); return i ? c.slice(1) : c; });
const oval = (x, y, a, b = a, tilt = 0, f = 0, t = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const g = f + (t - f) * i / n, X = a * sin(g), Y = -b * cos(g); return [x + X * cos(tilt) - Y * sin(tilt), y + X * sin(tilt) + Y * cos(tilt)]; });
const coil = (x, y, r, n, f = 0, k = 0) => Array.from({ length: Math.ceil(n * 26) + 1 }, (_, i) => { const t = i / Math.ceil(n * 26), g = f + 360 * n * t, q = r * (1 - t * (1 - k)); return [x + q * sin(g), y - q * cos(g)]; });
const move = (P, x, y) => P.map(p => [p[0] + x, p[1] + y]), flip = P => P.map(p => [-p[0], p[1]]), turn = (P, a, x = 0, y = 0) => P.map(([X, Y]) => [x + (X - x) * cos(a) - (Y - y) * sin(a), y + (X - x) * sin(a) + (Y - y) * cos(a)]), size = (P, a, b = a) => P.map(p => [p[0] * a, p[1] * b]);
const zig = (a, b, n, h) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; P.push([x, y]); if (i < n) P.push([mix(a[0], b[0], (i + .5) / n) + dy / l * h, mix(a[1], b[1], (i + .5) / n) - dx / l * h]); } return P; };
const bumps = (a, b, n, h) => { const P = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let i = 0; i < n; i++) for (let j = 0; j <= 6; j++) { const t = (i + j / 6) / n, q = Math.sin(j / 6 * Math.PI) * h; P.push([a[0] + dx * t + dy / l * q, a[1] + dy * t - dx / l * q]); } return P; };
const lineOf = S => S.filter(s => s.length > 1).reduce((o, s) => { const c = curve(s); return o.length ? o.concat(c.slice(Math.hypot(c[0][0] - o[o.length - 1][0], c[0][1] - o[o.length - 1][1]) < .5 ? 1 : 0)) : c; }, []);
const BN = s => s[0].toUpperCase() + s.slice(1);
const wavy = (a, b, n, h) => { const P = []; for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = Math.sin(t * n * Math.PI * 2) * h; P.push([a[0] + dx * t + dy / l * q, a[1] + dy * t - dx / l * q]); } return P; };
const star = (r0, r1, n, rot = 0, soft = 0) => { const P = []; for (let i = 0; i < n * 2; i++) { const g = rot + i * 180 / n, r = i % 2 ? r0 : r1; P.push([r * sin(g), -r * cos(g)]); } return soft ? ring(P, 8) : [...P, P[0]]; };
const petals = (n, r0, r1, rot = 0, pinch = 1) => { const P = []; for (let i = 0; i <= n * 14; i++) { const g = i / (n * 14) * 360, k = Math.pow(Math.abs(sin(g * n / 2)), pinch); const r = r0 + (r1 - r0) * k; P.push([r * sin(g + rot), -r * cos(g + rot)]); } return P; };
const INK = { r: '#ee5a52', o: '#ff9a3c', y: '#ffd23f', g: '#8fc77a', d: '#4f9d62', b: '#6fa8ec', l: '#bfe0f7', v: '#b08be6', p: '#ffb3c7', m: '#e0508f', n: '#b98552', k: '#8d8796', w: '#f3efe6', c: '#ffeab0', s: '#efc79a', e: '#c3c9d1', t: '#6cc7b8', a: '#ffc08a', i: '#4b6cb7', z: '#8a5a3a' };
const OUT = [], names = new Set();
/* five strokes S = [points, what to say, hint, weight], colours C = [points, colour]. The picture is brought to the middle of the page, as large as it fits */
function put(name, group, tip, S, C, o = {}) {
  if (S.length !== 5) throw Error(name + ' has ' + S.length + ' strokes'); if (names.has(name)) throw Error('twice: ' + name); names.add(name);
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [P] of S) for (const p of P) { if (!(p[0] > -1e5 && p[1] > -1e5)) throw Error(name + ': a stroke is broken'); a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
  const w = c - a, h = d - b, W = o.W || (w > h * 1.08 ? 500 : 400), H = 900 - W, k = Math.min((W - 2 * (o.pad || 46)) / w, (H - 2 * (o.pad || 46)) / h, o.max || 9), at = p => [W / 2 + (p[0] - (a + c) / 2) * k, H / 2 + (p[1] - (b + d) / 2) * k], r = v => Math.round(v * 10) / 10, path = P => 'M' + P.map(p => at(p).map(r).join(' ')).join('L'), len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s * k; };
  OUT.push({ id: 'st5-' + name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, latin: '', group: 'Five strokes: ' + group, tip, draw: s => { s.finish = () => ({ W, H, grads: [], clips: [], fills: (C || []).filter(Boolean).map(([P, c, dx = -5, dy = 6]) => ({ d: path(P).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => r(+x + dx) + ' ' + r(+y + dy)) + 'Z', c: INK[c] || c, e: false, k: -1 })), steps: S.map(([P, say, hint, w = 1.55]) => { const l = len(P); return { say, hint, guide: false, lines: [l < 9 && w > 2 ? { d: path(P), l: 3, w, dot: 1 } : { d: path(P), l, w, dot: undefined }] }; }) }); } });
}
/* ---------- four-legged animals: one line over the top, one under the chin, one for the belly, one for the legs behind, and the eye ---------- */
/* name: colour, body length, depth, legs, neck, neck angle, head length, head depth, nose angle, ear kind, ear size, tail kind, tail length, leg width, extra */
const BEASTS = Object.fromEntries(`fox:o,84,34,42,24,42,32,20,18,pt,19,brush,52,8
wolf:e,92,38,52,28,38,34,22,16,pt,16,brush,40,9
house cat:a,74,30,36,16,48,20,21,10,pt,15,up,52,8
lion:s,100,44,46,24,40,30,30,14,rd,9,tuft,56,12,mane
tiger:o,104,44,44,24,30,28,27,14,rd,9,s,54,12
cheetah:y,98,34,58,26,36,22,20,14,rd,7,s,58,8
panther:k,102,38,42,24,22,27,23,14,rd,8,s,58,10
greyhound:l,90,36,60,36,46,36,15,20,back,12,s,46,7,tuck
sausage dog:n,122,28,16,20,42,33,18,18,flop,22,s,32,9
bulldog:c,72,42,26,8,30,20,30,4,fold,10,nub,8,13
poodle:p,68,32,50,28,62,28,18,14,puff,18,pom,26,8
husky:l,86,38,46,22,42,28,22,14,pt,16,curl,36,9
corgi:a,86,34,20,18,46,26,21,14,pt,20,nub,8,10
great dane:e,92,40,68,36,52,34,20,16,flop,13,s,42,9
bear:n,104,58,38,16,22,34,30,16,rd,11,nub,6,18,hump
polar bear:w,112,56,44,26,18,36,24,14,rd,8,nub,6,18
panda:w,92,58,32,12,24,28,34,14,rd,13,nub,5,19
badger:e,92,38,20,14,14,36,20,20,rd,6,brush,20,11
otter:n,100,28,18,20,28,22,19,10,rd,5,thick,50,9
weasel:a,106,20,18,24,44,18,14,10,rd,6,s,34,7
skunk:k,72,34,24,12,20,26,18,22,rd,6,plume,58,8
raccoon:e,78,40,30,12,24,26,23,18,pt,11,brush,36,9
hedgehog:n,72,40,14,2,14,30,20,22,rd,7,nub,3,8,spines
porcupine:k,82,46,18,4,16,26,22,22,rd,6,nub,8,9,quills
mouse:e,58,32,14,6,24,26,20,20,rd,15,thin,60,5
rat:e,72,32,18,10,20,32,18,18,rd,10,thin,70,6
rabbit:c,62,36,20,8,44,22,22,16,long,38,puff,12,8
hare:n,72,30,40,12,56,24,20,16,long,42,puff,10,7
squirrel:o,50,28,18,8,46,22,19,16,pt,10,plume,60,6
beaver:z,82,46,16,6,16,28,26,16,rd,6,paddle,42,10
capybara:n,96,50,32,16,34,36,26,14,rd,5,no,0,11
horse:n,96,42,70,48,54,42,22,48,pt,11,hair,54,9,mane2
donkey:e,86,40,58,36,52,40,21,44,long,24,tuft,36,8,mane2
zebra:w,92,42,60,40,54,38,21,44,rd,11,tuft,38,9,mane2
foal:s,64,30,72,36,58,32,18,42,pt,10,hair,26,6,mane2
cow:w,112,54,48,24,22,40,26,40,side,16,tuft,56,11,horns
bull:z,116,60,48,18,20,38,30,42,side,14,tuft,54,13,horns
bison:z,110,62,42,14,6,36,34,46,no,0,tuft,34,12,bighump
yak:k,108,62,30,14,14,34,30,42,side,10,hair,46,12,horns
sheep:w,82,52,34,12,36,28,20,38,side,13,nub,8,8,wool
goat:w,76,38,44,24,50,30,19,34,side,13,up,12,7,horns
ibex:n,82,40,50,26,52,30,18,36,side,11,up,10,7,bighorns
deer:a,80,36,64,40,56,32,18,32,side,17,nub,9,6,antlers
fawn:a,58,28,58,28,58,26,16,28,side,17,nub,8,5
moose:z,104,50,72,24,26,48,24,38,side,15,nub,6,9,palm
antelope:s,84,36,62,34,56,30,17,32,side,14,tuft,22,6,spear
camel:s,96,42,72,58,50,34,19,18,rd,7,tuft,38,9,camel
llama:c,78,44,54,54,74,28,18,14,ban,17,puff,14,8
giraffe:y,78,40,92,104,66,34,17,28,side,13,tuft,40,8,knobs
elephant:e,114,72,60,6,20,30,44,30,ele,42,thin,40,20,trunk
rhino:e,118,60,40,14,8,46,32,26,rd,11,tuft,28,17,rhino
hippo:v,122,64,28,10,8,48,38,16,rd,7,nub,9,18
pig:p,96,52,28,6,14,32,30,14,pt,14,curl2,14,11,snout
wild boar:z,94,52,34,4,2,42,30,26,pt,12,tuft,24,10,bristle
kangaroo rat:s,50,30,22,6,30,26,20,18,rd,9,tuft,78,5
tapir:k,100,48,40,16,22,42,24,30,rd,10,nub,6,12
armadillo:e,78,42,16,4,4,34,16,28,long,15,thin,46,8,plates
anteater:e,98,40,30,16,2,66,17,26,rd,5,plume,70,11
sloth bear:k,92,54,36,14,16,36,28,20,rd,14,nub,5,16
warthog:n,92,46,36,8,8,42,28,30,pt,11,up,34,9,bristle
crocodile:d,150,30,14,10,-2,58,17,4,no,0,croc,86,11,scutes
iguana:g,96,28,16,14,18,30,19,10,no,0,croc,92,8,spines2
tortoise:g,84,50,14,24,14,18,14,4,no,0,nub,10,12,shell
tyrannosaurus:d,92,54,66,30,34,46,32,8,no,0,croc,86,16,rex
triceratops:t,112,60,34,4,4,46,34,28,no,0,croc,56,16,frill
stegosaurus:o,116,58,34,16,-8,28,16,14,no,0,croc,66,15,plates2
long-necked dinosaur:b,118,60,58,116,46,24,16,14,no,0,croc,112,18
unicorn:w,94,42,66,46,58,40,21,44,pt,11,hair,56,9,unicorn
baby dragon:g,86,46,30,40,60,32,22,10,pt,12,croc,72,12,wings`.split('\n').map(l => { const [n, r] = l.split(':'), v = r.split(','), q = i => +v[i]; return [n, { n, c: v[0], L: q(1), D: q(2), leg: q(3), neck: q(4), a: q(5), hl: q(6), hd: q(7), h: q(8), ear: v[9], es: q(10), tail: v[11], tl: q(12), lw: q(13), x: v[14] || '' }]; }));
/* the line of the ear or horns, from the brow at a to the back of the head at b */
function earLine(q, a, b) {
  const s = q.es, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x = m[0], y = m[1];
  const E = { pt: () => [[a, [x - s * .28, y - s * .55], [x - s * .05, y - s]], [[x - s * .05, y - s], [x + s * .34, y - s * .45], b]], rd: () => [[a, [x - s * .55, y - s * .55], [x, y - s], [x + s * .6, y - s * .5], b]], long: () => [[a, [x - s * .1, y - s * .5], [x + s * .22, y - s], [x + s * .34, y - s * .5], b]], back: () => [[a, [x + s * .5, y - s * .4], [x + s * 1.2, y - s * .3]], [[x + s * 1.2, y - s * .3], b]], flop: () => [[a, [x + s * .1, y - 2], [x + s * .45, y + s * .5], [x + s * .3, y + s], [x - s * .12, y + s * .75], [x + s * .05, y + s * .2], b]], fold: () => [[a, [x - s * .2, y - s * .6], [x + s * .5, y - s * .5], [x + s * .5, y + s * .3], b]], side: () => [[a, [x + s * .3, y - s * .7], [x + s * 1.1, y - s * .5]], [[x + s * 1.1, y - s * .5], [x + s * .6, y + s * .1], b]], ban: () => [[a, [x - s * .5, y - s * .5], [x - s * .2, y - s]], [[x - s * .2, y - s], [x + s * .3, y - s * .4], b]], puff: () => [bumps(a, [a[0] - 1, a[1] - s * .6], 1, 6), bumps([a[0] - 1, a[1] - s * .6], [b[0] + 3, b[1] - s * .5], 2, 7), bumps([b[0] + 3, b[1] - s * .5], b, 1, 6)], ele: () => [[a, [x + s * .3, y - s * .28], [x + s * .95, y], [x + s * .9, y + s * .8], [x + s * .35, y + s * 1.05], [x + s * .1, y + s * .5], [x + s * .2, y + s * .15], b]], no: () => [[a, b]] };
  let P = E[q.ear](); const up = (h, dx, k = .5) => [[a, [a[0] - dx * .2 - 2, a[1] - h * k], [a[0] + dx, a[1] - h]], [[a[0] + dx, a[1] - h], [a[0] + 5, a[1] - h * k * .8], [a[0] + 4, a[1] - 1]]];
  const horn = { horns: () => up(17, -9), bighorns: () => [[a, [a[0] - 4, a[1] - 26], [a[0] + 14, a[1] - 48], [a[0] + 40, a[1] - 40]], [[a[0] + 40, a[1] - 40], [a[0] + 17, a[1] - 40], [a[0] + 4, a[1] - 22], [a[0] + 4, a[1] - 1]]], spear: () => up(40, 14), knobs: () => up(12, 0, .7), unicorn: () => up(36, -20), antlers: () => [[a, [a[0] - 5, a[1] - 16]], [[a[0] - 5, a[1] - 16], [a[0] - 16, a[1] - 25]], [[a[0] - 16, a[1] - 25], [a[0] - 4, a[1] - 22]], [[a[0] - 4, a[1] - 22], [a[0] - 6, a[1] - 40]], [[a[0] - 6, a[1] - 40], [a[0] + 3, a[1] - 29]], [[a[0] + 3, a[1] - 29], [a[0] + 14, a[1] - 46]], [[a[0] + 14, a[1] - 46], [a[0] + 8, a[1] - 20], [a[0] + 4, a[1] - 1]]], palm: () => [[a, [a[0] - 6, a[1] - 10]], [[a[0] - 6, a[1] - 10], [a[0] - 22, a[1] - 24]], [[a[0] - 22, a[1] - 24], [a[0] - 9, a[1] - 23]], [[a[0] - 9, a[1] - 23], [a[0] - 14, a[1] - 38]], [[a[0] - 14, a[1] - 38], [a[0] + 2, a[1] - 28]], [[a[0] + 2, a[1] - 28], [a[0] + 8, a[1] - 42]], [[a[0] + 8, a[1] - 42], [a[0] + 14, a[1] - 26]], [[a[0] + 14, a[1] - 26], [a[0] + 30, a[1] - 34]], [[a[0] + 30, a[1] - 34], [a[0] + 18, a[1] - 12], [a[0] + 4, a[1] - 1]]], frill: () => [[a, [a[0] - 14, a[1] - 26]], [[a[0] - 14, a[1] - 26], [a[0] + 2, a[1] - 10]], zig([a[0] + 2, a[1] - 10], [b[0] + 26, b[1] - 30], 2, 5), zig([b[0] + 26, b[1] - 30], [b[0] + 30, b[1] + 8], 3, 6), [[b[0] + 30, b[1] + 8], b]] }[q.x];
  if (horn) { const h = horn(), z = h[h.length - 1], e = z[z.length - 1]; if (q.x === 'frill') return h; P = [...h, ...E[q.ear]().map((s, i) => i ? s : [e, ...s.slice(1)])]; } return P;
}
/* the tail, from its root r. d is the way the back points there */
function tailLine(q, r, lift = 0) {
  const l = q.tl, [x, y] = r, T = { brush: () => [[r, [x + l * .35, y + l * .05 - lift], [x + l * .8, y + l * .3 - lift], [x + l, y + l * .62 - lift]], [[x + l, y + l * .62 - lift], [x + l * .7, y + l * .62 - lift], [x + l * .35, y + l * .42 - lift * .6], [x + 1, y + l * .22]]], up: () => [[r, [x + l * .3, y - l * .2], [x + l * .34, y - l * .7], [x + l * .2, y - l], [x + l * .42, y - l * 1.02]]], s: () => [[r, [x + l * .4, y + l * .35 - lift], [x + l * .5, y + l * .7 - lift], [x + l * .8, y + l * .75 - lift], [x + l * .95, y + l * .5 - lift]]], tuft: () => [[r, [x + l * .22, y + l * .3 - lift], [x + l * .2, y + l * .78 - lift]], [[x + l * .2, y + l * .78 - lift], [x + l * .34, y + l * .9 - lift], [x + l * .2, y + l * 1.12 - lift], [x + l * .06, y + l * .92 - lift], [x + l * .2, y + l * .78 - lift]]], nub: () => [[r, [x + l * .8, y - l * .2], [x + l, y + l * .5], [x + l * .2, y + l]]], curl: () => [[r, [x + l * .5, y - l * .2], [x + l * .6, y - l * .8], [x + l * .05, y - l * .95], [x - l * .25, y - l * .55], [x + l * .02, y - l * .3]]], curl2: () => [[r, [x + l, y - l * .3], [x + l * .9, y - l * 1.1], [x + l * .3, y - l * .7], [x + l * .9, y - l * .1], [x + l * 1.7, y - l * .6]]], pom: () => [[r, [x + l * .4, y - l * .5], [x + l * .55, y - l * .8]], oval(x + l * .75, y - l * 1.15, l * .42, l * .42, 0, 200, 550, 18)], thick: () => [[r, [x + l * .5, y + l * .2], [x + l, y + l * .5]], [[x + l, y + l * .5], [x + l * .45, y + l * .48], [x - 2, y + l * .28]]], thin: () => [[r, [x + l * .35, y + l * .3 - lift], [x + l * .7, y + l * .15 - lift], [x + l, y + l * .3 - lift]]], plume: () => [[r, [x + l * .25, y - l * .15], [x + l * .3, y - l * .7], [x - l * .02, y - l * .98], [x + l * .4, y - l * 1.12], [x + l * .75, y - l * .75], [x + l * .62, y - l * .2], [x + l * .1, y + l * .16]]], puff: () => [bumps(r, [x + l, y - l * .3], 1, l * .3), bumps([x + l, y - l * .3], [x + l * .8, y + l * .6], 2, l * .3), [[x + l * .8, y + l * .6], [x, y + l * .7]]], paddle: () => [[r, [x + l * .3, y + l * .3], [x + l * .7, y + l * .25], [x + l * 1.1, y + l * .5], [x + l * .7, y + l * .72], [x + l * .25, y + l * .5], [x - 2, y + l * .42]]], hair: () => [[r, [x + l * .3, y + l * .1 - lift], [x + l * .42, y + l * .55 - lift], [x + l * .3, y + l - lift]], [[x + l * .3, y + l - lift], [x + l * .16, y + l * .6 - lift * .6], [x + l * .02, y + l * .26]]], croc: () => [[r, [x + l * .4, y + q.D * .34], [x + l * .8, y + q.D * .62], [x + l, y + q.D * .5]], [[x + l, y + q.D * .5], [x + l * .7, y + q.D * .86], [x + l * .3, y + q.D * .72], [x - 4, y + q.D * .6]]], no: () => [[r, [x + 3, y + q.D * .3]]] };
  return T[q.tail]();
}
/* a leg down from x at height y0 to the ground: dx is how far the foot is carried forward (left is forward), bend is the knee */
const leg = (x, y0, w, l, dx, bend, hoof = 1.35) => { const kx = x - dx * .45 - bend, ky = y0 + l * .5, fx = x - dx, fy = y0 + l; return [[[x - w * .1, y0], [kx - w * .38, ky], [fx - w * .32, fy - 3], [fx - w * hoof * .62, fy]], [[fx - w * hoof * .62, fy], [fx + w * .5, fy]], [[fx + w * .5, fy], [kx + w * .46, ky], [x + w * .95, y0 - 1]]]; };
function beast(q, pose) {
  const { L, D } = q, run = pose === 'run', graze = pose === 'low', na = graze ? -Math.max(18, 52 - q.neck * .25) : run ? q.a * .62 : q.a, H = [-cos(na) * q.neck - q.hd * .1, -sin(na) * q.neck + (q.neck < 12 ? D * .22 : 4)], ha = graze ? 62 : run ? q.h * .6 : q.h, f = [-cos(ha), sin(ha)], u = [-sin(ha), -cos(ha)], pt = (a, b) => [H[0] + f[0] * a * q.hl + u[0] * b * q.hd, H[1] + f[1] * a * q.hl + u[1] * b * q.hd];
  const nose = pt(1, .02), brow = pt(.18, .5), back = pt(-.3, .36), top = { hump: [[L * .16, -7], [L * .5, 0]], bighump: [[L * .2, -20], [L * .55, 2]], camel: [[L * .22, -4], [L * .42, -30], [L * .64, -4]], tuck: [[L * .3, 2], [L * .62, -5]], rex: [[L * .4, -3]], '': [[L * .3, 2], [L * .66, -1]] }[q.x] || [[L * .3, 2], [L * .66, -1]];
  const wither = [2, 0], rump = [L * .93, 3], root = [L, D * .16]; let nape = [[mix(back[0], 0, .45) + 2, mix(back[1], 0, .45) - (q.neck > 20 ? 0 : 3)]], spine;
  const covers = { spines: () => [zig(back, [L * .5, -14], 6, 6), zig([L * .5, -14], root, 7, 6)], quills: () => [zig(back, [L * .45, -26], 5, 15), zig([L * .45, -26], [L, D * .3], 6, 16)], wool: () => [bumps(back, [6, -8], 2, 6), bumps([6, -8], [L * .92, -6], 5, 8), bumps([L * .92, -6], root, 1, 6)], plates: () => [bumps(back, [L * .5, -14], 4, 4), bumps([L * .5, -14], root, 5, 4)], bristle: () => [zig(back, [L * .4, -3], 6, 7), [[L * .4, -3], [L * .7, 0], rump, root]], scutes: () => [[back, [4, 0]], zig([4, 0], root, 11, 4)], spines2: () => [zig(back, [L * .6, -2], 10, 8), [[L * .6, -2], root]], shell: () => [[back, [2, D * .3]], [[2, D * .3], [L * .2, -D * .42], [L * .55, -D * .56], [L * .86, -D * .2], [L, D * .3]]], plates2: () => [[back, [2, 2]], zig([2, 2], [L * .5, -22], 3, 22), zig([L * .5, -22], root, 4, 20)], mane2: () => [zig(back, wither, 6, 5), [wither, ...top, rump, root]], unicorn: () => [bumps(back, wither, 4, 7), [wither, ...top, rump, root]], mane: () => [bumps(back, [L * .2, -8], 4, 9), bumps([L * .2, -8], [L * .26, 1], 1, 5), [[L * .26, 1], [L * .66, -1], rump, root]], wings: () => [[back, ...nape, wither, [L * .22, 0]], [[L * .22, 0], [L * .2, -46], [L * .62, -78]], bumps([L * .62, -78], [L * .5, 0], 3, -9), [[L * .5, 0], [L * .8, 0], root]] }[q.x];
  spine = covers ? covers() : [[back, ...nape, wither, ...top, rump, root]];
  const face = { trunk: [[pt(1.15, 2.1), pt(1.35, 1.2), pt(1.05, .35), brow]], rhino: [[nose, pt(.98, .34)], [pt(.98, .34), pt(.93, 1.15)], [pt(.93, 1.15), pt(.76, .44)], [pt(.76, .44), brow]], snout: [[nose, pt(1.04, .4), pt(.8, .36), brow]] }[q.x] || [[nose, pt(.92, .27), pt(.55, .36), brow]];
  if (q.x === 'trunk') { const t = pt(.95, .1); face[0] = [[t[0] - 22, t[1] + 62], [t[0] - 30, t[1] + 40], [t[0] - 22, t[1] + 12], t, brow]; }
  const start = face[0][0], one = lineOf([...face, ...earLine(q, brow, back), ...spine, ...tailLine(q, q.x === 'shell' ? [L, D * .3] : root, run ? q.tl * .5 : 0)]);
  const lg = q.leg, w = q.lw, fx = L * .1, hx = L * .82, by = D * .94, two0 = q.x === 'trunk' ? [[start, [start[0] + 8, start[1] - 4], [start[0] + 1, start[1] - 26], pt(.82, -.38), pt(.2, -.55)]] : [[nose, pt(.98, -.28), pt(.5, -.4), pt(.02, -.52)]];
  const chest = [[...two0[0].slice(-1), [mix(pt(.02, -.52)[0], -D * .1, .55), mix(pt(.02, -.52)[1], D * .5, .55)], [-D * .06, D * .55], [fx - w * .4, by]]];
  const F = run ? leg(fx, by, w, lg * .82, lg * .62, -2) : leg(fx, by, w, lg, 0, 0), B = run ? leg(hx, by, w, lg * .82, -lg * .62, 4) : leg(hx, by, w, lg, -2, -4);
  if (q.x === 'rex') { const arm = [[-D * .02, D * .62], [-16, D * .74], [-20, D * .9], [-10, D * .84], [2, D * .8]], big = leg(L * .5, by, w * 1.5, lg, run ? 18 : 4, 8, 1.7), far = leg(L * .74, by - 6, w * 1.3, lg * (run ? .8 : .97), run ? -26 : -4, 8, 1.7); return [one, lineOf([...two0, [...two0[0].slice(-1), [-4, D * .36], arm[0]], arm, [arm[4], [L * .25, by + 2], [L * .5 - w * .2, by]]]), lineOf(big.concat([[big[2][2], [L * .8, D * .84], [L * .98, D * .62]]])), lineOf(far), pt(.38, .2)]; }
  const two = lineOf([...two0, ...chest, ...F]), three = lineOf([[F[2][2], [L * .45, by + (q.x === 'tuck' ? -4 : 4)], [L * .68, by - (q.x === 'tuck' ? 12 : 3)], [hx - w * .1, by]], ...B, [B[2][2], [L * 1.0, by - D * .35], [L * .99, D * .3]]]);
  const F2 = run ? leg(fx + 9, by - 2, w * .9, lg * .72, lg * .28, -9) : leg(fx + w * 1.7, by - 1, w * .85, lg * .93, 3, 1), B2 = run ? leg(hx - 12, by - 2, w * .9, lg * .74, -lg * .2, 9) : leg(hx - w * 1.9, by - 1, w * .85, lg * .93, 4, -3);
  const four = lineOf([...F2, [F2[2][2], [L * .5, by + 1], B2[0][0]], ...B2]); return [one, two, three, four, pt(.38, .2)];
}
const HOW = ['One line, from the nose to the tip of the tail. Ears and all.', 'Back to the nose. Under the chin, down the chest, and round the front leg.', 'Along the belly, down the back leg and up again.', 'The two legs on the far side, without lifting the pencil.', 'Press once, and turn the pencil a little.'];
const POSE = { stand: n => n[0].toUpperCase() + n.slice(1) + ' standing', run: n => n[0].toUpperCase() + n.slice(1) + ' running', low: n => n[0].toUpperCase() + n.slice(1) + ' with its head down' };
for (const q of Object.values(BEASTS)) for (const pose of ['stand', 'run', 'low']) { if (pose === 'low' && /mouse|rat|kangaroo|crocodile|iguana|weasel|frill|elephant/.test(q.n + q.x)) continue;
  const [a, b, c, d, e] = beast(q, pose), eye = oval(e[0], e[1], q.hd * .075, q.hd * .09); put(POSE[pose](q.n), 'animals', { stand: 'Look for the one long line over the back. It does most of the work.', run: 'Tilt your paper if it helps the long line to flow.', low: 'The neck hangs down in one easy curve.' }[pose], [[a, 'Nose, ears, back and tail', HOW[0]], [b, 'Chin, chest and front leg', HOW[1]], [c, 'Belly and back leg', HOW[2]], [d, 'The legs behind', HOW[3], 1.15], [eye, 'The eye', HOW[4], 1.9]], [[a.concat(c.slice().reverse(), b.slice().reverse()), q.c]]); }
/* ---------- animal faces from the front: head and ears in one line, two eyes, nose and mouth in one line, and one thing more ---------- */
/* name: colour, half width, height, chin width, ear kind, ear size, ear place, nose kind, muzzle, own mark, colour of the mark */
const FACES = `cat:a,44,72,22,pt,34,26,tri,8,whisk
kitten:c,46,66,24,pt,28,30,tri,6,brow
tiger:o,48,76,28,rd,20,34,tri,10,stripes
lion:y,40,68,26,rd,14,28,tri,10,mane,n
leopard:y,46,74,26,rd,20,32,tri,9,brow
lynx:n,46,72,20,tuft,38,28,tri,8,ruff
fox:o,48,70,7,pt,38,28,dot,4,mask,w
wolf:e,46,80,13,pt,36,24,dot,8,mask,w
dog:n,42,78,28,flop,48,34,dot,12,tongue,p
beagle:s,40,82,30,flop,56,32,dot,14,blaze,w
bulldog:c,54,72,46,fold,20,40,dot,18,jowl
pug:s,48,70,38,fold,24,36,dot,15,mask,k
sheepdog:w,48,78,34,flop,44,38,dot,10,fringe
corgi:a,46,72,18,pt,42,30,dot,8,blaze,w
bear:n,52,76,36,rd,20,40,dot,16,muzzle,s
panda:w,54,76,38,rd,20,42,dot,10,patches,k
koala:e,48,68,34,rd,34,44,big,6,brow
polar bear:w,46,78,30,rd,15,34,dot,15,muzzle
raccoon:e,50,68,14,pt,24,36,dot,8,mask,k
red panda:o,50,68,22,pt,26,40,dot,8,mask,w
badger:w,40,82,16,rd,12,32,dot,8,bands,k
otter:n,46,64,34,rd,9,42,dot,12,whisk
mouse:e,38,60,12,rd,38,36,dot,5,whisk
hamster:a,52,64,42,rd,18,36,dot,6,cheeks,w
rabbit:w,38,68,24,long,72,16,tri,6,teeth,w
hare:n,36,72,18,long,86,16,tri,6,ruff
squirrel:o,42,64,18,tuft,28,28,dot,6,teeth,w
hedgehog:n,46,60,14,rd,12,34,dot,5,spikes,z
sloth:s,46,66,30,no,0,20,big,10,patches,n
monkey:n,42,70,28,side,24,46,wide,14,face,s
gorilla:k,50,82,42,side,15,50,wide,18,brows
pig:p,48,72,34,pt,24,34,snout,12,snoutring,m
boar:z,46,78,26,pt,24,32,snout,12,tusks,w
cow:w,40,84,26,side,30,42,wide,14,muzzle,p
bull:z,46,84,28,side,24,46,wide,14,horns
goat:w,32,88,12,side,34,34,tri,6,backhorns
ram:c,34,84,14,no,0,24,tri,6,curlhorns,s
sheep:k,30,78,16,side,28,30,tri,6,wool,w
horse:n,30,104,20,pt,24,20,wide,12,blaze,w
donkey:e,32,102,22,long,56,20,wide,12,muzzle,w
zebra:w,30,104,20,rd,24,20,wide,12,stripes
deer:s,34,88,13,side,36,28,dot,6,antlers
moose:z,34,104,28,side,26,32,wide,14,palms
giraffe:y,30,100,17,side,30,28,wide,10,knobs,z
camel:s,34,90,24,rd,12,30,wide,12,lashes
llama:c,30,92,18,ban,38,20,tri,8,fringe
elephant:e,46,80,24,ele,56,40,no,0,trunk
hippo:v,46,92,58,rd,12,34,wide,24,tusks,w
rhino:e,40,92,28,rd,18,32,wide,14,horn,w
frog:g,58,58,44,eyes,22,34,no,34,spots,d
owl:n,48,80,30,pt,20,40,beak,0,disc,c
penguin:k,44,72,34,no,0,20,beak,0,face,w
chick:y,46,66,38,no,0,20,beak,0,tuft
parrot:g,42,82,30,no,0,20,hook,0,crest,r
eagle:w,44,74,24,no,0,20,hook,0,brows
crocodile:d,34,104,24,eyes,16,22,wide,18,teethline,w
bat:z,40,56,18,pt,46,30,tri,6,fangs,w
kangaroo:s,34,84,15,long,46,20,dot,8,brow
otterhound:n,42,84,32,flop,50,34,dot,12,beard
unicorn:w,32,98,20,pt,24,20,wide,10,horn,y
dragon:g,40,92,24,pt,30,28,wide,14,backhorns`.split('\n').map(l => { const [n, r] = l.split(':'), v = r.split(','); return { n, c: v[0], w: +v[1], h: +v[2], j: +v[3], ear: v[4], es: +v[5], ep: +v[6], nose: v[7], m: +v[8], x: v[9], xc: v[10] }; });
function headLine(q) {
  const { w, h, j, es: s, ep } = q, top = -h * .5, bot = h * .5, sideY = -h * .06, ex = ep, ey = top + (1 - Math.sqrt(Math.max(0, 1 - (ex / w) ** 2))) * h * .42;
  /* the right half, from the middle of the brow to the chin; the left half is the same line backwards */
  const E = { pt: () => [[[ex * .45, top + 1], [ex + s * .3, ey - s * .82]], [[ex + s * .3, ey - s * .82], [w * .93, sideY - h * .16]]], tuft: () => [[[ex * .45, top + 1], [ex + s * .15, ey - s * .7], [ex + s * .3, ey - s * 1.15]], [[ex + s * .3, ey - s * 1.15], [ex + s * .42, ey - s * .5], [w * .93, sideY - h * .16]]], rd: () => [[[ex - s * .7, ey - 1], [ex - s * .5, ey - s * .85], [ex + s * .3, ey - s * 1.05], [ex + s * .85, ey - s * .4], [Math.min(w * .97, ex + s * .5), Math.max(ey + s * .3, sideY - h * .22)]]], long: () => [[[ex - 9, top + 2], [ex - 6, top - s * .5], [ex + 7, top - s], [ex + 16, top - s * .5], [ex + 12, top + 9]]], ban: () => [[[ex - 7, top + 2], [ex - 5, top - s * .55], [ex - 1, top - s]], [[ex - 1, top - s], [ex + 13, top - s * .45], [ex + 9, top + 8]]], flop: () => [[[ex * .7, top + 2], [ex + s * .28, top + 4], [ex + s * .52, top + s * .6], [ex + s * .4, top + s * 1.12], [ex + s * .1, top + s * .9], [w * .9, sideY]]], fold: () => [[[ex * .6, top + 1], [ex + s * .5, top - s * .2]], [[ex + s * .5, top - s * .2], [ex + s * .6, top + s * .9], [ex + s * .1, top + s * .7]], [[ex + s * .1, top + s * .7], [w * .97, sideY]]], side: () => [[[ex * .5, top + 1], [ex * .86, ey + 2]], [[ex * .86, ey + 2], [ex + s * .55, ey - s * .3], [ex + s, ey + s * .05]], [[ex + s, ey + s * .05], [ex + s * .5, ey + s * .52], [w * .98, ey + s * .4]]], ele: () => [[[ex * .4, top], [ex * .8, top + 6]], [[ex * .8, top + 6], [ex + s * .5, top - s * .15], [ex + s * 1.05, top + s * .35], [ex + s * .85, top + s * 1.15], [ex + s * .3, top + s * 1.3], [w * .82, sideY + h * .16]]], eyes: () => [[[ex - s * .9, ey + 3], [ex - s * .7, ey - s * .7], [ex + s * .1, ey - s], [ex + s * .85, ey - s * .5], [ex + s * .75, ey + s * .35]]], no: () => [[[ex, top + 1.5], [w * .8, top + h * .2]]] }[q.ear]();
  const last = E[E.length - 1], z = last[last.length - 1], R = [[[0, top], E[0][0]], ...E, [z, [w, sideY + (q.ear === 'ele' ? h * .16 : 0)], [mix(w, j, .52), h * .26], [j, bot - h * .07], [j * .45, bot], [0, bot]]];
  const r = lineOf(R), l = flip(r).reverse(); return [...l, ...r.slice(1)];
}
const MOODS = { happy: (x, y, r) => oval(x, y, r, r * 1.15), sleepy: (x, y, r) => curve([[x - r * 1.9, y - r * .3], [x, y + r], [x + r * 1.9, y - r * .3]]), merry: (x, y, r) => curve([[x - r * 1.9, y + r * .6], [x, y - r * .9], [x + r * 1.9, y + r * .6]]), surprised: (x, y, r) => coil(x, y, r * 2, 2, 0, .2), sly: (x, y, r, s) => lineOf([[[x - r * 1.9, y - s * r * .8], [x + r * 1.9, y + s * r * .8]], [[x + r * 1.9, y + s * r * .8], [x + s * r * .4, y + r * 1.5], [x - r * 1.9, y - s * r * .8]]]) };
function noseLine(q, y) {
  const m = q.m, smile = [[0, y + 3], [0, y + 3 + m * .55]], w = Math.max(5, m), mouth = [[-w, y + 1 + m * .55], [-w * .5, y + 5 + m * .85], [0, y + 3 + m * .55], [w * .5, y + 5 + m * .85], [w, y + 1 + m * .55]];
  const N = { tri: [[[-5, y - 3], [5, y - 3]], [[5, y - 3], [0, y + 3]], [[0, y + 3], [-5, y - 3]], [[-5, y - 3], [0, y + 3]], smile], dot: [oval(0, y - 1, 6.5, 4.6, 0, 180, 540, 22), smile], big: [oval(0, y - 6, 8, 12, 0, 180, 540, 26), [[0, y + 6], [0, y + 9 + m * .3]]], wide: [[[-m * .5, y - 2], [-m * .72, y - 6], [-m * .3, y - 7], [0, y - 2], [m * .3, y - 7], [m * .72, y - 6], [m * .5, y - 2], [0, y + 3]], smile], snout: [[[0, y - 9], [-13, y - 6], [-14, y + 5], [0, y + 8], [14, y + 5], [13, y - 6], [0, y - 9]], [[0, y - 9], [0, y + 4 + m * .5]]], beak: [[[0, y - 7], [-9, y]], [[-9, y], [0, y + 11]], [[0, y + 11], [9, y]], [[9, y], [0, y - 7]]], hook: [[[-7, y - 5], [0, y - 12], [8, y - 5], [5, y + 6], [0, y + 14]], [[0, y + 14], [-5, y + 4], [-7, y - 5]]], no: [] }[q.nose];
  if (q.nose === 'beak' || q.nose === 'hook') return lineOf(N); if (q.nose === 'no') return q.m ? curve([[-q.m, y - 4], [-q.m * .5, y + 6], [0, y + 9], [q.m * .5, y + 6], [q.m, y - 4]]) : curve([[-14, y + 10], [0, y + 18], [14, y + 10]]);
  const e = N[N.length - 1], z = e[e.length - 1]; return lineOf([...N, [z, [-w * .5, z[1] + 4], [-w, z[1] - 1]], [[-w, z[1] - 1], [-w * .5, z[1] + 4], z, [w * .5, z[1] + 4], [w, z[1] - 1]]]);
}
/* its own mark: [line, words, hint, colour patch?] */
function markLine(q, y) {
  const { w, h, j } = q, t = -h * .5, b = h * .5, M = {
    whisk: [lineOf([[[-w * 1.3, y - 4], [-w * .5, y + 1]], [[-w * .5, y + 1], [-w * 1.28, y + 9]], [[-w * 1.28, y + 9], [0, b + 9], [w * 1.28, y + 9]], [[w * 1.28, y + 9], [w * .5, y + 1]], [[w * .5, y + 1], [w * 1.3, y - 4]]]), 'Whiskers', 'Flick out, back in, round under the chin, and do the other side.'], brow: [lineOf([[[-11, t + 7], [-6, t + 19]], [[-6, t + 19], [0, t + 8]], [[0, t + 8], [6, t + 19]], [[6, t + 19], [11, t + 7]]]), 'Mark on the brow', 'A letter W between the ears.'], stripes: [lineOf([[[-w * .92, -h * .1], [-w * .5, -h * .04]], [[-w * .5, -h * .04], [-w * .8, -h * .3], [-14, t + 4]], [[-14, t + 4], [0, t + 22]], [[0, t + 22], [14, t + 4]], [[14, t + 4], [w * .8, -h * .3], [w * .5, -h * .04]], [[w * .5, -h * .04], [w * .92, -h * .1]]]), 'Stripes', 'In from one side, over the brow and out at the other side.'], mane: [(() => { const P = []; for (let i = 0; i <= 130; i++) { const g = i / 130 * 360, k = 1 + .1 * Math.abs(sin(g * 6.5)); P.push([w * 1.72 * k * sin(g + 180), -h * .92 * k * cos(g + 180) - 2]); } return P; })(), 'The mane', 'Big loose bumps all the way round.', 1], ruff: [lineOf([[[-w * .98, 2], [-w * 1.25, h * .22]], [[-w * 1.25, h * .22], [-w * .72, h * .2]], [[-w * .72, h * .2], [-w * .7, h * .5]], [[-w * .7, h * .5], [-j * .4, h * .42]], [[-j * .4, h * .42], [0, h * .68]], [[0, h * .68], [j * .4, h * .42]], [[j * .4, h * .42], [w * .7, h * .5]], [[w * .7, h * .5], [w * .72, h * .2]], [[w * .72, h * .2], [w * 1.25, h * .22]], [[w * 1.25, h * .22], [w * .98, 2]]]), 'Shaggy cheeks', 'Down one cheek in spikes, up the other.'], mask: [curve([[-w * .96, -2], [-w * .55, y - 11], [-w * .24, y - 20], [0, -h * .24], [w * .24, y - 20], [w * .55, y - 11], [w * .96, -2]]), 'The mask', 'One wave from cheek to cheek.', 0, () => curve([[-w * .96, -2], [-w * .55, y - 11], [-w * .24, y - 20], [0, -h * .24], [w * .24, y - 20], [w * .55, y - 11], [w * .96, -2], [w * .5, h * .28], [0, b], [-w * .5, h * .28]])], tongue: [lineOf([[[-5, y + 14], [-6, y + 27], [1, y + 33], [8, y + 27], [7, y + 13]], [[7, y + 13], [1, y + 15], [1, y + 26]]]), 'Tongue out', 'A long U with a line down the middle.', 1], blaze: [curve([[-4, t + 1], [-7, -h * .16], [-w * .34, y - 6], [0, y - 15], [w * .34, y - 6], [7, -h * .16], [4, t + 1]]), 'White blaze', 'Down one side of the nose and up the other.', 1], jowl: [curve([[-w * .72, h * .12], [-w * .82, h * .5], [-w * .3, h * .56], [0, y + 8], [w * .3, h * .56], [w * .82, h * .5], [w * .72, h * .12]]), 'Heavy cheeks', 'Two bags that meet under the nose.'], fringe: [(() => { const P = [[-w * .8, -h * .3]]; for (let i = 0; i < 6; i++) P.push([mix(-w * .72, w * .72, (i + .3) / 6), -h * .02 + (i % 2) * 5], [mix(-w * .72, w * .72, (i + 1) / 6), -h * .36]); return lineOf(P.slice(1).map((p, i) => [P[i], p])); })(), 'Shaggy fringe', 'Zigzag down over the brow.'], muzzle: [oval(0, y + 5, w * .56, h * .24, 0, 200, 565), 'The muzzle', 'A wide oval round the nose.', 1], patches: [lineOf([oval(-w * .42, -4, 13, 16, 25, 90, 440, 26), [[-w * .42 + 13, -8], [0, -h * .16], [w * .42 - 13, -8]], oval(w * .42, -4, 13, 16, -25, 270, 620, 26)]), 'Eye patches', 'Two ovals, joined by one line over the nose.', 1], bands: [lineOf([[[-w * .5, t + 5], [-w * .62, -4], [-w * .2, y - 4]], [[-w * .2, y - 4], [-w * .16, -h * .2], [0, t + 3], [w * .16, -h * .2], [w * .2, y - 4]], [[w * .2, y - 4], [w * .62, -4], [w * .5, t + 5]]]), 'Bands', 'Three loops down the face.', 1], cheeks: [lineOf([oval(-w * .62, y + 5, 15, 13, 0, 90, 450, 24), [[-w * .62 + 15, y + 5], [0, y + 16], [w * .62 - 15, y + 5]], oval(w * .62, y + 5, 15, 13, 0, 270, 630, 24)]), 'Full cheeks', 'Two round bags, full of seeds.', 1], teeth: [lineOf([[[-6, y + 9], [-6, y + 21]], [[-6, y + 21], [6, y + 21]], [[6, y + 21], [6, y + 9]], [[6, y + 9], [0, y + 9]], [[0, y + 9], [0, y + 21]]]), 'Two front teeth', 'A box with a line down the middle.', 1], spikes: [(() => { const P = []; for (let i = 0; i <= 34; i++) { const g = 100 + i / 34 * 340, k = i % 2 ? 1.72 : 1.32; P.push([w * k * sin(g + 90 + 0), -h * .62 * k * cos(g + 90) - 6]); } return P; })(), 'The spines', 'Sharp zigzag, round and over.', 1], face: [curve([[0, -h * .16], [-w * .34, -h * .36], [-w * .78, -h * .18], [-w * .66, h * .12], [-w * .7, h * .3], [0, h * .47], [w * .7, h * .3], [w * .66, h * .12], [w * .78, -h * .18], [w * .34, -h * .36], [0, -h * .16]]), 'The light part of the face', 'A heart shape round the eyes and mouth.', 1], brows: [curve([[-w * .8, -h * .02], [-w * .42, -h * .23], [0, -h * .1], [w * .42, -h * .23], [w * .8, -h * .02]]), 'A stern brow', 'One line like a flying bird.'], snoutring: [oval(0, y, 19, 13, 0, 180, 545), 'Round the snout', 'One wide oval.', 1], tusks: [lineOf([[[-w * .4, y + 8], [-w * .46, y - 10], [-w * .28, y + 7]], [[-w * .28, y + 7], [0, y + 14], [w * .28, y + 7]], [[w * .28, y + 7], [w * .46, y - 10], [w * .4, y + 8]]]), 'Tusks', 'A point, along the lip, and a point.', 1], horns: [curve([[-w * 1.1, t - 34], [-w * 1.25, t - 8], [-w * .55, t + 4], [0, t - 4], [w * .55, t + 4], [w * 1.25, t - 8], [w * 1.1, t - 34]]), 'The horns', 'One line from tip to tip.'], backhorns: [lineOf([[[-w * 1.15, t - 40], [-w * .5, t - 28], [-7, t + 3]], [[-7, t + 3], [7, t + 3]], [[7, t + 3], [w * .5, t - 28], [w * 1.15, t - 40]]]), 'The horns', 'Sweep in, across, and out again.'], curlhorns: [lineOf([coil(-w * 1.25, -h * .2, 21, 1.4, 90, .15).reverse(), [[-w * 1.25 + 21, -h * .2], [-w * .6, t - 6], [0, t - 3], [w * .6, t - 6], [w * 1.25 - 21, -h * .2]], flip(coil(-w * 1.25, -h * .2, 21, 1.4, 90, .15))]), 'Curly horns', 'Start inside one curl and finish inside the other.'], wool: [(() => { const P = []; for (let i = 0; i <= 120; i++) { const g = i / 120 * 360 + 180, k = 1 + .13 * Math.abs(sin(g * 5.5)); P.push([w * 1.5 * k * sin(g), -h * .56 * k * cos(g) - h * .13]); } return P; })(), 'Woolly cloud', 'Fat bumps, right round the head.', 1], antlers: [(() => { const s = [[6, t + 1], [14, t - 20], [32, t - 24], [17, t - 25], [22, t - 48], [44, t - 54], [25, t - 55], [24, t - 78]], r = s.slice(1).map((p, i) => [s[i], p]); return lineOf([...flip(s).reverse().slice(1).map((p, i, A) => [i ? A[i - 1] : [-24, t - 78], p]), [[-6, t + 1], [6, t + 1]], ...r]); })(), 'The antlers', 'Down one branch, over the brow, up the other.'], palms: [lineOf([[[-6, t + 2], [-34, t - 6]], [[-34, t - 6], [-62, t - 34]], [[-62, t - 34], [-48, t - 22]], [[-48, t - 22], [-52, t - 50]], [[-52, t - 50], [-36, t - 27]], [[-36, t - 27], [-32, t - 48]], [[-32, t - 48], [-18, t - 14], [0, t + 1], [18, t - 14], [32, t - 48]], [[32, t - 48], [36, t - 27]], [[36, t - 27], [52, t - 50]], [[52, t - 50], [48, t - 22]], [[48, t - 22], [62, t - 34]], [[62, t - 34], [34, t - 6]], [[34, t - 6], [6, t + 2]]]), 'Wide antlers', 'Like two open hands.'], knobs: [lineOf([[[-9, t + 2], [-11, t - 16]], oval(-11, t - 21, 6, 6, 0, 180, 540, 18), [[-11, t - 15], [0, t - 1], [11, t - 15]], oval(11, t - 21, 6, 6, 0, 180, 540, 18), [[11, t - 15], [9, t + 2]]]), 'Two little horns', 'Up to a ball, down, and up to the other ball.'], lashes: [lineOf([[[-w * .85, -h * .2], [-w * .42, -h * .3], [-6, -h * .16]], [[-6, -h * .16], [6, -h * .16]], [[6, -h * .16], [w * .42, -h * .3], [w * .85, -h * .2]]]), 'Heavy eyelids', 'Two sleepy arches.'], trunk: [curve([[-15, -6], [-12, 22], [-15, 46], [-22, 64], [-8, 74], [6, 60], [14, 40], [13, 20], [15, -6]]), 'The trunk', 'A long loop that hangs down and curls.', 1], horn: [lineOf([[[-9, t + 9], [-2, t - 20], [2, t - 38]], [[2, t - 38], [6, t - 18], [10, t + 9]]]), 'The horn', 'Straight up and straight down.', 1], spots: [lineOf([oval(-26, h * .12, 6, 5, 0, 90, 450, 14), [[-20, h * .12], [0, h * .05]], oval(0, -h * .02, 5, 4, 0, 180, 540, 14), [[0, h * .05], [20, h * .12]], oval(26, h * .12, 6, 5, 0, 270, 630, 14)]), 'Spots', 'Three spots on one string.'], disc: [curve([[0, y - 12], [-w * .24, -h * .3], [-w * .74, -h * .28], [-w * .86, 0], [-w * .55, h * .26], [0, y + 8], [w * .55, h * .26], [w * .86, 0], [w * .74, -h * .28], [w * .24, -h * .3], [0, y - 12]]), 'Round the eyes', 'One line that makes two big rings.', 1], tuft: [curve([[-6, t + 1], [-16, t - 15], [-3, t - 8], [2, t - 24], [6, t - 8], [18, t - 13], [7, t + 1]]), 'A tuft', 'Three loose feathers.'], crest: [curve([[-8, t + 1], [-16, t - 24], [0, t - 14], [8, t - 38], [13, t - 14], [32, t - 24], [16, t + 3]]), 'The crest', 'Feathers standing up.', 1], teethline: [lineOf(Array.from({ length: 12 }, (_, i) => { const p = k => [mix(-j * .95, j * .95, k / 12), h * .3 + (k % 2 ? 7 : 0) + 6 * Math.sin(k / 12 * Math.PI)]; return [p(i), p(i + 1)]; })), 'Teeth', 'Zigzag, from one side to the other.', 1], fangs: [lineOf([[[-14, y + 8], [-9, y + 21]], [[-9, y + 21], [-5, y + 10]], [[-5, y + 10], [5, y + 10]], [[5, y + 10], [9, y + 21]], [[9, y + 21], [14, y + 8]]]), 'Two fangs', 'Point, across, point.', 1], beard: [zig([-w * .8, h * .16], [w * .8, h * .16], 7, -h * .34), 'A bristly beard', 'Long zigzags hanging down.'] };
  const m = M[q.x]; return [m[0], m[1], m[2], m[4] ? m[4]() : m[3] ? m[0] : null];
}
/* things to wear: [line, words, hint, colour, how it changes the name] */
const WEAR = {
  'round glasses': q => [lineOf([[[-q.w * 1.02, -h0(q) - 4], [-q.w * .42 - 15, -h0(q)]], oval(-q.w * .42, -h0(q), 15, 15, 0, 270, 630, 30), oval(-q.w * .42, -h0(q), 15, 15, 0, 270, 450, 14), [[-q.w * .42 + 15, -h0(q)], [0, -h0(q) - 5], [q.w * .42 - 15, -h0(q)]], oval(q.w * .42, -h0(q), 15, 15, 0, 270, 630, 30), oval(q.w * .42, -h0(q), 15, 15, 0, 270, 450, 14), [[q.w * .42 + 15, -h0(q)], [q.w * 1.02, -h0(q) - 4]]]), 'Glasses', 'Two rings and a bridge, in one go.', null],
  'a crown': q => { const t = -q.h * .5, a = 24; return [lineOf([[[-a, t + 3], [-a - 5, t - 26]], [[-a - 5, t - 26], [-a * .45, t - 12]], [[-a * .45, t - 12], [0, t - 34]], [[0, t - 34], [a * .45, t - 12]], [[a * .45, t - 12], [a + 5, t - 26]], [[a + 5, t - 26], [a, t + 3]], [[a, t + 3], [0, t - 2], [-a, t + 3]]]), 'A crown', 'Three points and a curved base.', 'y']; },
  'a party hat': q => { const t = -q.h * .5; return [lineOf([[[-20, t + 4], [0, t - 48]], oval(0, t - 53, 6, 6, 0, 180, 540, 16), [[0, t - 48], [20, t + 4]], [[20, t + 4], [0, t + 9], [-20, t + 4]]]), 'A party hat', 'Up, round the bobble, down and across.', 'm']; },
  'a scarf': q => { const b = q.h * .5, w = Math.max(30, q.j + 10); return [lineOf([[[-w, b - 9], [0, b + 6], [w, b - 9]], [[w, b - 9], [w + 5, b + 5]], [[w + 5, b + 5], [0, b + 23], [-w - 5, b + 5]], [[-w - 5, b + 5], [-w, b - 9]], [[-w, b - 9], [-w * .5, b + 14]], [[-w * .5, b + 14], [-w * .7, b + 50]], [[-w * .7, b + 50], [-w * .2, b + 52]], [[-w * .2, b + 52], [-w * .1, b + 20]]]), 'A scarf', 'Round the neck, then let one end hang.', 'r']; },
  'a bow tie': q => { const b = q.h * .5 + 9; return [lineOf([[[0, b], [-28, b - 13]], [[-28, b - 13], [-31, b], [-28, b + 13]], [[-28, b + 13], [0, b]], [[0, b], [28, b - 13]], [[28, b - 13], [31, b], [28, b + 13]], [[28, b + 13], [0, b]]]), 'A bow tie', 'A figure eight lying on its side.', 'b']; },
  'a top hat': q => { const t = -q.h * .5; return [lineOf([[[-34, t + 3], [0, t + 9], [34, t + 3]], [[34, t + 3], [20, t - 1]], [[20, t - 1], [23, t - 42]], [[23, t - 42], [0, t - 46], [-23, t - 42]], [[-23, t - 42], [-20, t - 1]], [[-20, t - 1], [-34, t + 3]]]), 'A top hat', 'The brim, up the side, across, and down.', 'k']; },
  'headphones': q => { const w = q.w * .98, t = -q.h * .5; return [lineOf([oval(-w, -2, 9, 15, 0, 0, 360, 24), [[-w, -17], [-w * .82, t - 8], [0, t - 22], [w * .82, t - 8], [w, -17]], oval(w, -2, 9, 15, 0, 0, 360, 24)]), 'Headphones', 'Round one ear, over the top, round the other.', null]; },
  'a flower': q => { const x = q.w * .52, y = -q.h * .42; return [(() => { const P = []; for (let i = 0; i <= 90; i++) { const g = i / 90 * 360, k = 15 + 5 * cos(g * 5); P.push([x + k * sin(g), y - k * cos(g)]); } return [...P, ...coil(x, y, 6, 1.2, 0, .2)]; })(), 'A flower by the ear', 'Five petals, then curl into the middle.', 'p']; },
  'a chef hat': q => { const t = -q.h * .5; return [lineOf([[[-20, t + 5], [-19, t - 16]], bumps([-19, t - 16], [-20, t - 34], 1, 11), bumps([-20, t - 34], [20, t - 34], 2, 12), bumps([20, t - 34], [19, t - 16], 1, 11), [[19, t - 16], [20, t + 5]], [[20, t + 5], [0, t + 9], [-20, t + 5]]]), 'A chef hat', 'A band with a cloud on top.', 'w']; },
  'a halo': q => { const t = -q.h * .5 - Math.max(16, /long|pt|tuft|ban/.test(q.ear) ? q.es * .7 : 16); return [oval(0, t, 32, 8, 0, 200, 575), 'A halo', 'A flat ring that floats.', null]; },
  'a woolly hat': q => { const t = -q.h * .5, w = q.w * .8; return [lineOf([[[-w, t + 15], [-w * .9, t - 14], [-7, t - 28]], oval(0, t - 34, 9, 9, 0, 220, 500, 18), [[7, t - 28], [w * .9, t - 14], [w, t + 15]], [[w, t + 15], [0, t + 7], [-w, t + 15]]]), 'A woolly hat', 'Up, round the bobble, down, and along the brim.', 't']; },
  'a pirate scarf': q => { const t = -q.h * .5, w = q.w; return [lineOf([[[-w * .94, t + 20], [-w * .6, t - 5], [0, t - 9], [w * .6, t - 5], [w * .94, t + 20]], [[w * .94, t + 20], [0, t + 13], [-w * .94, t + 20]], [[-w * .94, t + 20], [-w * 1.35, t + 14]], [[-w * 1.35, t + 14], [-w * 1.05, t + 26]], [[-w * 1.05, t + 26], [-w * 1.3, t + 42]], [[-w * 1.3, t + 42], [-w * .94, t + 20]]]), 'A pirate scarf', 'Over the head, back along the brow, and tie it at the side.', 'r']; }
};
const h0 = q => q.h * .1, WN = Object.keys(WEAR), MN = Object.keys(MOODS);
FACES.forEach((q, i) => {
  const cap = q.n[0].toUpperCase() + q.n.slice(1), make = (name, mood, fifth, moodB) => {
    const y = q.h * (q.ear === 'eyes' ? -.02 : q.m > 13 ? .16 : .17), up = q.ear === 'eyes', ey = up ? -q.h * .5 - q.es * .02 : -q.h * .1, ex = up ? q.ep : q.w * (q.nose === 'beak' || q.x === 'patches' ? .42 : .4), r = up ? q.es * .3 : 4.4, head = headLine(q);
    put(name, 'animal faces', 'Fold the paper down the middle to get both sides alike.', [[head, 'Head and ears', 'One line all the way round. The ears are part of it.'], [MOODS[mood](-ex, ey, r, 1), 'The left eye', 'Small and dark.', mood === 'happy' ? 2.2 : 1.5], [MOODS[moodB || mood](ex, ey, r, -1), 'The right eye', 'As far from the nose as the other one.', (moodB || mood) === 'happy' ? 2.2 : 1.5], [noseLine(q, y), 'Nose and mouth', 'Do not lift the pencil between the nose and the smile.'], fifth.slice(0, 3)], [fifth[3] && /mane|wool|spikes/.test(q.x) && fifth[4] === 'own' ? [fifth[0], q.xc] : null, [head, q.c], fifth[3] && !(/mane|wool|spikes/.test(q.x) && fifth[4] === 'own') ? [fifth[4] === 'own' ? fifth[3] : fifth[0], fifth[4] === 'own' ? q.xc || 'w' : fifth[3]] : null]);
  };
  const own = markLine(q, q.h * (q.ear === 'eyes' ? -.02 : q.m > 13 ? .16 : .17)); own[4] = 'own';
  make(`${cap} face`, 'happy', own);
  const a = WN[(i * 5) % WN.length], b = WN[(i * 5 + 7) % WN.length]; make(`${cap} with ${a}`, a === 'round glasses' ? 'happy' : MN[(i + 2) % 5], WEAR[a](q)); make(`Winking ${q.n} with ${b}`, 'happy', WEAR[b](q), 'merry');
});
FLOWERS.push(...OUT);
})();

;return FLOWERS; });
