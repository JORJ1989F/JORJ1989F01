/* What a technique lesson is made of. The lessons are in stage-01.js to stage-10.js; page.js shows them. README.md in this folder explains how to write one.
   A lesson is a list of steps. A step is a few words and the marks that the pencil makes on a sheet of 500 by 400.
   First come the shapes (lists of points), then the marks that can be made from a shape, then ready-made things to draw, then the painter.
   Produced by Jack Orville Rose Jr */
const KIT = (() => {
  const W = 500, H = 400, rad = Math.PI / 180, dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const LESSONS = [], add = (n, name, desc, practice, make) => { LESSONS[n] = { n, name, desc, practice, make }; };

  /* ---------- shapes: a list of points. shut says that it closes ---------- */
  const pairs = a => { const o = []; for (let i = 0; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; }, shut = P => { P.shut = true; return P; };
  const fine = (P, gap = 5) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  function curve(P, closed) {
    if (P.length < 3) return fine(P); const o = [], n = P.length, at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5)); for (let k = 0; k < m; k++) { const t = k / m, u = t * t, v = u * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } o.push(closed ? o[0].slice() : P[n - 1].slice()); return o;
  }
  const L = (...a) => fine(pairs(a)), G = (...a) => shut(fine([...pairs(a), [a[0], a[1]]])), C = (...a) => curve(pairs(a)), CC = (...a) => shut(curve(pairs(a), true)), R = (x, y, w, h) => G(x, y, x + w, y, x + w, y + h, x, y + h);
  /* an arc from a to b, in degrees: 0 is on the right, 90 at the bottom. rot turns the whole ellipse */
  const A = (x, y, rx, ry, a, b, rot = 0) => { const n = Math.max(4, Math.ceil(Math.abs(b - a) * rad * Math.max(rx, ry) / 4)), c = Math.cos(rot * rad), s = Math.sin(rot * rad), o = []; for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * rad, X = rx * Math.cos(t), Y = ry * Math.sin(t); o.push([x + X * c - Y * s, y + X * s + Y * c]); } return o; };
  const E = (x, y, rx, ry = rx, rot = 0, turns = 1, a = -110) => shut(A(x, y, rx, ry, a, a + 360 * turns, rot));
  const D = d => { const Q = HAND.flat(d); return Q.length === 1 ? (Q[0].shut ? shut(fine(Q[0])) : fine(Q[0])) : Q.map(q => q.shut ? shut(fine(q)) : fine(q)); };
  /* move, size, turn and mirror. They take one shape, or a list of them */
  const isP = g => Array.isArray(g) && Array.isArray(g[0]) && typeof g[0][0] === 'number', each = (g, f) => isP(g) ? Object.assign(g.map(f), g.shut ? { shut: true } : {}) : g.map(q => each(q, f));
  const mv = (dx, dy, g) => each(g, p => [p[0] + dx, p[1] + dy]), sc = (k, cx, cy, g, ky = k) => each(g, p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * ky]), ro = (d, cx, cy, g) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return each(g, p => [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c]); }, fl = (cx, g) => each(g, p => [2 * cx - p[0], p[1]]);
  const pt = (P, t) => P[Math.max(0, Math.min(P.length - 1, Math.round(t * (P.length - 1))))], part = (P, a, b) => P.slice(Math.round(a * (P.length - 1)), Math.round(b * (P.length - 1)) + 1);
  /* where two lines cross, a point part of the way, and from a point towards a vanishing point */
  const X = (a, b, c, d) => { const x = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]), p = a[0] * b[1] - a[1] * b[0], q = c[0] * d[1] - c[1] * d[0]; return [(p * (c[0] - d[0]) - (a[0] - b[0]) * q) / x, (p * (c[1] - d[1]) - (a[1] - b[1]) * q) / x]; }, to = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], P2 = (...p) => fine(p), PG = (...p) => shut(fine([...p, p[0]]));
  const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };

  /* ---------- marks ----------
     n normal   f faint, for guesses   b bold   k thin   h blue, what the teacher adds   r red, what to look at   w white, for dark or gray paper */
  const KIND = { n: ['#2f3236', 2.3, .92], f: ['#7f868b', 1.5, .62], b: ['#1c1f21', 3.9, 1], k: ['#33363a', 1.3, .85], h: ['#2f7fb4', 1.9, 1, 1], r: ['#c8321f', 2.6, 1, 1], w: ['#ffffff', 2.4, .95] };
  const flatten = a => { const o = [], go = v => { if (!v) return; if (isP(v)) o.push(v); else if (Array.isArray(v)) v.forEach(go); }; go(a); return o; };
  const mark = kind => (...a) => { let o = {}; const z = a[a.length - 1]; if (z && !Array.isArray(z)) { a.pop(); o = typeof z === 'string' ? { t: z } : z; } const K = KIND[kind]; return flatten(a).map(P => ({ k: 'S', P, w: o.w || K[1], c: o.c || K[0], a: o.a ?? K[2], L: o.L ?? K[3] ?? 0, t: o.t, dash: o.dash, press: o.press, loose: o.loose, slow: o.slow })); };
  const n = mark('n'), f = mark('f'), b = mark('b'), k = mark('k'), h = mark('h'), r = mark('r'), w = mark('w'), dashed = m => (...a) => m(...a).map(q => ({ ...q, dash: [7, 6] })), hd = dashed(h), rd = dashed(r);
  /* the pencil moves above the paper and touches nothing */
  const air = (...a) => flatten(a).map(P => ({ k: 'A', P }));
  const dot = (x, y, o = {}) => ({ k: 'P', x, y, r: o.r || 4.5, c: o.c || KIND.h[0], L: o.L ?? 1, t: o.t }), rdot = (x, y, o = {}) => dot(x, y, { c: KIND.r[0], ...o });
  /* words never run off the sheet */
  const wide = (s, z) => s.length * z * .53, inside = (x, s, z, an) => { const q = wide(s, z); return an === 'start' ? Math.max(5, Math.min(x, W - 5 - q)) : an === 'end' ? Math.min(W - 5, Math.max(x, 5 + q)) : Math.max(5 + q / 2, Math.min(W - 5 - q / 2, x)); };
  const t = (x, y, s, o = {}) => ({ k: 'T', x: inside(x, s, o.z || 17, o.an || 'middle'), y, s, c: o.c || '#256a98', z: o.z || 17, an: o.an || 'middle', t: o.t, L: o.L ?? 1, b: o.b ?? 600 }), rt = (x, y, s, o = {}) => t(x, y, s, { c: '#b32a18', ...o });
  /* a word with a thin line to what it is about */
  const lab = (x0, y, s, tx, ty, o = {}) => { const a = o.an || (tx < x0 ? 'start' : 'end'), x = inside(x0, s, o.z || 17, a), wd = wide(s, o.z || 17) + 6, sx = a === 'start' ? tx < x ? x - 5 : x + wd : a === 'end' ? tx > x ? x + 5 : x - wd : x, sy = a === 'middle' ? (ty > y ? y + 5 : y - 16) : y - 5; return [t(x, y, s, { an: a, ...o }), ...h(P2([sx, sy], [tx, ty]), { w: 1.3, t: o.t })]; };
  /* an arrow along a shape */
  const tip = P => { const z = P[P.length - 1], y = P[Math.max(0, P.length - 4)], a = Math.atan2(z[1] - y[1], z[0] - y[0]), q = (d, l = 10) => [z[0] - l * Math.cos(a + d), z[1] - l * Math.sin(a + d)]; return P2(q(.5), z, q(-.5)); }, ar = (...a) => { const z = a[a.length - 1], o = z && !Array.isArray(z) ? a.pop() : {}, m = o.r ? r : h, q = o.r ? { ...o, r: 0 } : o; return flatten(a).flatMap(P => [...m(P, q), ...m(tip(P), q)]); }, a2 = P => [...ar(P), ...h(tip(P.slice().reverse()))];
  /* right and wrong */
  const yes = (x, y, o = {}) => h(L(x - 9, y, x - 2, y + 8, x + 11, y - 10), { w: 3.4, ...o }), no = (x, y, o = {}) => r(L(x - 8, y - 8, x + 8, y + 8), L(x + 8, y - 8, x - 8, y + 8), { w: 3.2, ...o });

  /* ---------- tone ---------- */
  /* the parts of parallel lines that lie inside a shape */
  function rows(S, ang, gap, jit = 0, R0 = dice(7)) {
    const c = Math.cos(ang * rad), s = Math.sin(ang * rad), Q = (isP(S) ? [S] : S).map(q => q.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c])), out = []; let lo = 1e9, hi = -1e9; for (const q of Q) for (const p of q) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = lo + gap * .5; y < hi; y += gap) { const Y = y + (R0() - .5) * gap * jit, x = []; for (const q of Q) for (let i = 0; i < q.length; i++) { const a = q[i], e = q[(i + 1) % q.length]; if ((a[1] <= Y) !== (e[1] <= Y)) x.push(a[0] + (e[0] - a[0]) * (Y - a[1]) / (e[1] - a[1])); } x.sort((p, q) => p - q); for (let i = 0; i + 1 < x.length; i += 2) if (x[i + 1] - x[i] > .8) { const back = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; out.push([back([x[i] - (R0() - .3) * jit * 2, Y]), back([x[i + 1] + (R0() - .3) * jit * 2, Y])]); } }
    return out;
  }
  /* hatching: separate strokes that can be counted */
  const hat = (S, ang = -45, gap = 7, o = {}) => ({ k: 'H', Q: rows(S, ang, gap, .3), w: o.w || 1.7, c: o.c || KIND.n[0], a: o.a ?? .85, t: o.t, L: o.L || 0, v: o.v });
  /* shading: soft strokes side by side. v is how dark, 0 to 1, or a function of x and y that says it. o.fine makes it smooth, as if it was blended */
  const sh = (S, v, o = {}) => { const g = (o.g || (o.fine ? 3 : 4.2)) * (o.fine ? 1 : .72); return { k: 'V', Q: rows(S, o.a ?? -38, g, o.fine ? 0 : .5), v: typeof v === 'function' ? v : () => v, w: g * (o.fine ? 3 : 1.5), c: o.c || '#2b2e31', t: o.t, L: 0, fine: !!o.fine, S: o.fine ? S : null, k2: o.k || 1 }; };
  const lin = (x1, y1, x2, y2, v1, v2) => (x, y) => { const d = (x2 - x1) ** 2 + (y2 - y1) ** 2, u = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / d)); return v1 + (v2 - v1) * u; };
  /* how dark a ball is at a point: light from the direction la (degrees, 225 is the top left), with a core shadow and light that comes back from the table */
  const ball = (cx, cy, rr, la = 225, o = {}) => { const lx = Math.cos(la * rad) * .66, ly = Math.sin(la * rad) * .66, lz = .75; return (x, y) => { const X1 = (x - cx) / rr, Y1 = (y - cy) / (o.ry || rr), q = X1 * X1 + Y1 * Y1, z = Math.sqrt(Math.max(0, 1 - q)), d = X1 * lx + Y1 * ly + z * lz; let v = d > .93 ? 0 : d > 0 ? .06 + .62 * (1 - d) ** 1.1 : .74; if (d < .05) v = .76 - Math.min(.3, Math.max(0, -d) * .62); return v * (o.k || 1); }; };
  /* the same for a tube. (nx, ny) points across it */
  const tube = (cx, cy, rr, across = 0, la = 180, o = {}) => { const nx = Math.cos(across * rad), ny = Math.sin(across * rad), lx = Math.cos((la - across) * rad) * .72, lz = .68; return (x, y) => { const u = Math.max(-1, Math.min(1, ((x - cx) * nx + (y - cy) * ny) / rr)), d = u * lx + Math.sqrt(1 - u * u) * lz; return (d > .94 ? .02 : d > .03 ? .08 + .58 * (1 - d) : .72 - Math.min(.26, Math.max(0, -d) * .6)) * (o.k || 1); }; };

  /* ---------- taking away ----------
     drop('tag') takes away the marks with that tag, drop() everything the teacher added */
  const rub = (P, w1 = 14, o = {}) => ({ k: 'X', P: isP(P) ? P : P[0], w: w1, a: o.a ?? 1, S: o.S || null }), lift = (S, a = 1) => ({ k: 'XS', S, a }), drop = (...tags) => ({ k: 'O', drop: tags }), dim = (tag, a = .35) => ({ k: 'O', dim: tag, a }), wipe = () => ({ k: 'O', wipe: true }), paper = c => ({ k: 'O', paper: c });
  const wait = ms => ({ k: 'W', ms });

  /* ---------- space ---------- */
  /* a camera. at is where it stands, look is what it looks at, f is how much it enlarges. It gives a function from x, y (up), z to the paper */
  function cam({ at, look, f: F = 420, cx = 250, cy = 200 }) {
    const s = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], u = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = u(s(look, at)), rt1 = u(x([0, 1, 0], z)), up = x(z, rt1);
    const P = (a, b1, c) => { const q = s(Array.isArray(a) ? a : [a, b1, c], at), e = Math.max(.05, d(q, z)); return [cx + F * d(q, rt1) / e, cy - F * d(q, up) / e]; }; P.depth = q => d(s(q, at), z); return P;
  }
  const rot3 = (rx, ry, rz) => { const [a, b1, c] = [rx, ry, rz].map(v => v * rad); return ([x, y, z]) => { let y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a), x1 = x * Math.cos(b1) + z1 * Math.sin(b1); z1 = -x * Math.sin(b1) + z1 * Math.cos(b1); return [x1 * Math.cos(c) - y1 * Math.sin(c), x1 * Math.sin(c) + y1 * Math.cos(c), z1]; }; };
  /* a box with its corner at x, y, z. turn(p) may turn it. It gives the edges that can be seen, the hidden ones, and the faces */
  function box(P, x, y, z, w1, h1, d1, turn = p => p) {
    const V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(q => P(turn([x + q[0] * w1, y + q[1] * h1, z + q[2] * d1]))), F1 = { front: [0, 1, 2, 3], back: [5, 4, 7, 6], left: [4, 0, 3, 7], right: [1, 5, 6, 2], top: [3, 2, 6, 7], bottom: [4, 5, 1, 0] }, seen = {}, area = q => { let a = 0; for (let i = 0; i < 4; i++) { const p = V[q[i]], e = V[q[(i + 1) % 4]]; a += p[0] * e[1] - e[0] * p[1]; } return a; };
    for (const q in F1) if (area(F1[q]) < 0) seen[q] = PG(...F1[q].map(i => V[i])); const E1 = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], vis = [], hid = []; for (const [i, j] of E1) (Object.keys(seen).some(q => F1[q].includes(i) && F1[q].includes(j)) ? vis : hid).push(P2(V[i], V[j])); return { V, vis, hid, face: seen, all: vis.concat(hid) };
  }
  /* a circle in space: its middle, its radius, and two directions that span it */
  const ring = (P, c, rr, u = [1, 0, 0], v = [0, 0, 1], a = 0, b1 = 360) => { const o = [], n1 = 48; for (let i = 0; i <= n1; i++) { const q = (a + (b1 - a) * i / n1) * rad; o.push(P([0, 1, 2].map(j => c[j] + rr * (u[j] * Math.cos(q) + v[j] * Math.sin(q))))); } return b1 - a >= 360 ? shut(o) : o; };

  /* ---------- a lesson, worked out ---------- */
  function build(q) {
    if (q.steps) return q; const steps = [], s = (say, hint, ...m) => { const M = [], go = v => { if (!v) return; if (Array.isArray(v)) v.forEach(go); else M.push(v); }; go(m); steps.push({ say, hint, M }); }; q.make(s); q.cover = s.cover; let id = q.n * 1000; for (const p of steps) for (const m of p.M) m.id = ++id; q.steps = steps; return q;
  }
  /* what is on the sheet after a step: marks may have been taken away again */
  function state(q, upto) {
    let live = [], page = null; for (let i = 0; i <= upto; i++) for (const m of q.steps[i].M) { if (m.k === 'O') { if (m.wipe) live = []; if (m.drop) live = live.filter(x => m.drop.length ? !m.drop.includes(x.m.t) : x.m.L !== 1); if (m.dim) live = live.map(x => x.m.t === m.dim ? { m: x.m, a: m.a } : x); if (m.paper !== undefined) page = m.paper; } else if (m.k !== 'A' && m.k !== 'W') live.push({ m, a: 1 }); } return { live, page };
  }

  /* ---------- the painter ---------- */
  const rgb = {}, tint = (c, a) => { let q = rgb[c]; if (!q) { const v = parseInt(c.slice(1).length === 3 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16); q = rgb[c] = `${v >> 16},${v >> 8 & 255},${v & 255}`; } return `rgba(${q},${a})`; };
  /* the line as a hand draws it: it wanders a little, and it is thinner where the pencil lands and leaves */
  function hand(m) {
    if (m.Z) return m.Z; const R0 = dice(m.id || 1), l = len(m.P), am = Math.min(.85, .2 + l * .0024) * (m.loose || 1), p1 = R0() * 6.3, p2 = R0() * 6.3, fr = 1.3 + R0() * 1.3, n1 = m.P.length, Z = [], sh1 = m.P.shut, pr = m.press; let s = 0;
    for (let i = 0; i < n1; i++) { const p = m.P[i], q = m.P[Math.max(0, i - 1)]; s += Math.hypot(p[0] - q[0], p[1] - q[1]); const u = l ? s / l : 0, e = Math.min(1, Math.min(s, l - s) / Math.min(16, l * .3 + .01)), wd = pr ? pr[0] + (pr[1] - pr[0]) * u : (sh1 ? .82 + .18 * e : .5 + .5 * Math.sqrt(e)) * (.93 + .1 * Math.sin(u * 7 + p1)); Z.push([p[0] + am * Math.sin(u * fr * 3 + p1), p[1] + am * Math.sin(u * fr * 3.7 + p2), m.w / 2 * wd, s]); }
    Z.len = l || .1; return m.Z = Z;
  }
  /* a line through these points without facets, so that it is round in 4K too. Corners stay corners */
  function round2(x, P, on) { const n = P.length; on ? x.lineTo(P[0][0], P[0][1]) : x.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], e = b[0] - a[0], f = b[1] - a[1], g = c[0] - b[0], h1 = c[1] - b[1]; if ((e * g + f * h1) / (Math.hypot(e, f) * Math.hypot(g, h1) || 1) > .72) x.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); else x.lineTo(b[0], b[1]); } if (n > 1) x.lineTo(P[n - 1][0], P[n - 1][1]); }
  function stroke(x, m, u, a) {
    const Z = hand(m), end = Z.len * u; if (!Z.length) return; if (m.dash) { x.strokeStyle = tint(m.c, m.a * a); x.lineWidth = m.w; x.lineCap = 'round'; x.setLineDash(m.dash); x.beginPath(); x.moveTo(Z[0][0], Z[0][1]); for (const p of Z) { if (p[3] > end) break; x.lineTo(p[0], p[1]); } x.stroke(); x.setLineDash([]); return; }
    const l = [], q = []; for (let i = 0; i < Z.length; i++) { const p = Z[i]; if (p[3] > end && i > 1) break; const e = Z[Math.max(0, i - 1)], g = Z[Math.min(Z.length - 1, i + 1)]; let dx = g[0] - e[0], dy = g[1] - e[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; l.push([p[0] - dy * p[2], p[1] + dx * p[2]]); q.push([p[0] + dy * p[2], p[1] - dx * p[2]]); }
    if (m.press) { /* pressing changes how dark it is as well: small pieces, each with its own strength */ for (let i = 1; i < l.length; i++) { const v = m.press[0] + (m.press[1] - m.press[0]) * (Z[i][3] / Z.len); x.fillStyle = tint(m.c, m.a * a * Math.min(1, .12 + v * .8)); x.beginPath(); x.moveTo(...l[i - 1]); x.lineTo(...l[i]); x.lineTo(...q[i]); x.lineTo(...q[i - 1]); x.fill(); } return; }
    x.fillStyle = tint(m.c, m.a * a); x.beginPath(); round2(x, l); round2(x, q.reverse(), true); x.closePath(); x.fill(); const z = Z[Math.min(Z.length, l.length) - 1]; x.beginPath(); x.arc(z[0], z[1], z[2] * .96, 0, 7); x.arc(Z[0][0], Z[0][1], Z[0][2] * .96, 0, 7); x.fill();
  }
  function hatch(x, m, i, a, u = 1) { const [p, q] = m.Q[i], R0 = dice(m.id * 31 + i), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, w1 = m.w / 2 * (.85 + R0() * .3), bow = (R0() - .5) * Math.min(2, l * .02), e = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], c = [(p[0] + e[0]) / 2 + nx * bow, (p[1] + e[1]) / 2 + ny * bow]; x.fillStyle = tint(m.c, m.a * a * (.85 + R0() * .15)); x.beginPath(); x.moveTo(p[0] + nx * w1 * .8, p[1] + ny * w1 * .8); x.quadraticCurveTo(c[0] + nx * w1, c[1] + ny * w1, e[0], e[1]); x.quadraticCurveTo(c[0] - nx * w1, c[1] - ny * w1, p[0] - nx * w1 * .8, p[1] - ny * w1 * .8); x.fill(); }
  function soft(x, m, i, a) { const [p, q] = m.Q[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n1 = Math.max(1, Math.min(40, Math.ceil(l / 7))), R0 = dice(m.id * 17 + i), k1 = m.fine ? 1 : .86 + R0() * .26, g = x.createLinearGradient(p[0], p[1], q[0] + .01, q[1]); let most = 0; const ed = m.fine ? 0 : Math.min(.3, (3 + R0() * 5) / (l || 1)), U = ed ? [0, ed, ...Array.from({ length: Math.max(0, n1 - 1) }, (_, j) => (j + 1) / n1).filter(u => u > ed && u < 1 - ed), 1 - ed, 1] : Array.from({ length: n1 + 1 }, (_, j) => j / n1); for (const u of U) { const e2 = ed && (u === 0 || u === 1) ? .12 : 1, v = e2 * Math.max(0, Math.min(1, m.v(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u) * m.k2)); most = Math.max(most, v); g.addColorStop(u, tint(m.c, (m.fine ? 1 - Math.cbrt(1 - .88 * v) : Math.min(1, v * k1 * .9)) * a)); } if (most < .012) return; x.strokeStyle = g; x.lineWidth = m.w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
  const outline = (x, S) => { x.beginPath(); for (const q of isP(S) ? [S] : S) { round2(x, q); x.closePath(); } };
  const clipped = (x, m, f1) => { if (!m.S) return f1(); x.save(); outline(x, m.S); x.clip(); f1(); x.restore(); };
  function erase(x, m, from, till) { x.save(); if (m.S) { outline(x, m.S); x.clip(); } x.globalCompositeOperation = 'destination-out'; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = `rgba(0,0,0,${m.a})`; x.lineWidth = m.w; const P = m.P, a = Math.max(0, Math.floor(from * (P.length - 1)) - 1), z = Math.max(1, Math.ceil(till * (P.length - 1))); x.beginPath(); x.moveTo(...P[a]); round2(x, P.slice(a, z + 1), true); x.stroke(); x.restore(); }
  function words(x, m, a) { x.fillStyle = tint(m.c, a); x.font = `${m.b} ${m.z}px "Libre Franklin",Andika,sans-serif`; x.textAlign = m.an === 'middle' ? 'center' : m.an; x.fillText(m.s, m.x, m.y); }
  /* one whole mark. x has the context of the pencil and the one of the teacher */
  function whole(x2, m, a = 1) {
    const x = x2[m.L || 0]; if (m.k === 'S') stroke(x, m, 1, a); else if (m.k === 'H') m.Q.forEach((_, i) => hatch(x, m, i, a)); else if (m.k === 'V') clipped(x, m, () => m.Q.forEach((_, i) => soft(x, m, i, a))); else if (m.k === 'P') { x.fillStyle = tint(m.c, a); x.beginPath(); x.arc(m.x, m.y, m.r, 0, 7); x.fill(); } else if (m.k === 'T') words(x, m, a); else if (m.k === 'X') erase(x2[0], m, 0, 1); else if (m.k === 'XS') { const c = x2[0]; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0,0,0,${m.a})`; outline(c, m.S); c.fill(); c.restore(); }
  }
  return { W, H, LESSONS, add, build, state, whole, stroke, hatch, soft, clipped, erase, words, hand, len, tint, isP,
    tools: { L, G, C, CC, R, A, E, D, mv, sc, ro, fl, pt, part, X, to, P2, PG, len, n, f, b, k, h, r, w, hd, rd, air, dot, rdot, t, rt, lab, tip, ar, a2, yes, no, hat, sh, lin, ball, tube, rub, lift, drop, dim, wipe, paper, wait, cam, rot3, box, ring, rows, dice, shut, fine, rad } };
})();
