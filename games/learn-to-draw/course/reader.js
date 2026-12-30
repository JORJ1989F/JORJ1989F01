/* Reads the lessons of How to Draw. They are written as plain text in level-01.txt and so on, so that anybody can add or change one.
   ## Level | what it is about
   # Unit | what it is about
   = Lesson | what you learn | what to look for when you have finished
   - Do this. | How, and why. | shapes
   ! What often goes wrong | the wrong shapes | the right shapes | how to put it right
   @ Name | words        a project: a drawing from ../fifteen-strokes.js, line by line (projects.js)
   Shapes are parted by ";". The sheet is 500 wide and 400 high.
     L x y x y...  straight lines      P the same, closed      S smooth line      B smooth and closed ("/" makes a corner in S and B)
     C x y a b turn  circle or oval    E x y a b from sweep turn  part of one (0 is the top, it goes round like a clock)
     W x y r turns from  spiral        D x y x y...  dots       H angle,gap shape [& shape] [- shape]  pencil strokes inside a shape
     K f x y w h d turn tip    a box round the point x y: f 1 front, 2 side, 3 top (or underneath when tip is below 0), 4 the edges you cannot see
     Y f x y r h k             a can: f 1 the oval on top, 2 the sides and the front of the bottom, 3 the back of the bottom. k is how open the oval is
     O f vx vy x y w h t       a box in one-point perspective: f 1 front, 2 side, 3 top or underneath, 4 back
     T f xl xr hy x y h tl tr  a box in two-point perspective: its near edge goes down from x y. f 1 left side, 2 right side, 3 top or underneath
     V vx vy t x y x y...      lines from each point towards the vanishing point, t of the way
     in front of the letter:  g light guide line   t thin   b bold   r red   ~y coloured in (letters as in INK)
     at the end:  *5 40 0  the same thing five times, each 40 to the right and 0 down
   Produced by Jack Orville Rose Jr */
const COURSE = (() => {
  const INK = { r: '#d94f45', o: '#ee8a3a', y: '#f7c548', g: '#86b06a', d: '#4a7d5a', b: '#5f93cf', l: '#c3def0', v: '#9477c4', p: '#f2a3ba', m: '#c9467a', n: '#94663f', k: '#37353d', w: '#ffffff', c: '#f8e9c8', s: '#ecc096', e: '#b9c0c8', t: '#58aca0', a: '#f6b98d', h: '#737b87', q: '#4a4176', i: '#2f5a86', j: '#6f432c', u: '#cda55f', x: '#cfe3b4', z: '#8f8a92', f: '#e58a72' };
  const two = a => range(a.length >> 1).map(i => [a[2 * i], a[2 * i + 1]]), num = t => t.map(Number);
  const curve = (t, shut) => { const runs = t.join(' ').split('/').map(s => two(num(s.trim().split(/\s+/)))); if (runs.length === 1) return shut ? loop(runs[0]) : spline(runs[0]); const out = []; let last = null; for (const r of runs) { const P = last ? [last, ...r] : r; out.push(...(P.length > 1 ? spline(P, 10) : P)); last = r[r.length - 1]; } if (shut && Math.hypot(out[0][0] - last[0], out[0][1] - last[1]) > .5) out.push(...spline([last, out[0]], 6)); return out; };
  const SHAPE = {
    L: t => two(num(t)), P: t => { const P = two(num(t)); return [...P, P[0]]; }, S: t => curve(t, false), B: t => curve(t, true),
    C: t => { const [x, y, a, b = a, q = 0] = num(t); return ell(x, y, a, b, q); }, E: t => { const [x, y, a, b, f, w, q = 0] = num(t); return ell(x, y, a, b, q, f, w); },
    W: t => { const [x, y, r, n, a = 0] = num(t); return range(Math.ceil(n * 26)).map(i => { const k = i / (Math.ceil(n * 26) - 1); return polar(x, y, a + k * 360 * n, r * (.05 + .95 * k)); }); }
  };
  /* solids. Every one gives back one line for each number f */
  Object.assign(SHAPE, {
    K: t => { const [f, x, y, w, h, d, a, b] = num(t), ca = Math.cos(a * DEG), sa = Math.sin(a * DEG), cb = Math.cos(b * DEG), sb = Math.sin(b * DEG), p = (i, j, k) => { const X = i * w / 2, Y = j * h / 2, Z = k * d / 2, u = X * ca + Z * sa, v = -X * sa + Z * ca; return [x + u, y + Y * cb + v * sb]; }, q = sa > 0 ? -1 : 1, T = sb >= 0 ? -1 : 1; const F = f === 1 ? [p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)] : f === 2 ? [p(q, -1, 1), p(q, -1, -1), p(q, 1, -1), p(q, 1, 1)] : f === 3 ? [p(-1, T, 1), p(1, T, 1), p(1, T, -1), p(-1, T, -1)] : [p(-q, -T, 1), p(-q, -T, -1), p(-q, T, -1), p(-q, -T, -1), p(q, -T, -1)]; return f === 4 ? F : [...F, F[0]]; },
    Y: t => { const [f, x, y, r, h, k] = num(t); return f === 1 ? ell(x, y, r, r * k) : f === 2 ? [[x - r, y], ...ell(x, y + h, r, r * k * 1.12, 0, -90, -180), [x + r, y]] : ell(x, y + h, r, r * k * 1.12, 0, -90, 180); },
    O: t => { const [f, vx, vy, x, y, w, h, u] = num(t), P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], B = P.map(p => [lerp(p[0], vx, u), lerp(p[1], vy, u)]), right = vx > x + w / 2, above = vy < y + h / 2; const F = f === 1 ? P : f === 4 ? B : f === 2 ? (right ? [P[1], B[1], B[2], P[2]] : [P[0], B[0], B[3], P[3]]) : above ? [P[0], P[1], B[1], B[0]] : [P[3], P[2], B[2], B[3]]; return [...F, F[0]]; },
    T: t => { const [f, xl, xr, hy, x, y, h, tl, tr] = num(t), a = [x, y], b = [x, y + h], go = (p, v, u) => [lerp(p[0], v, u), lerp(p[1], hy, u)], la = go(a, xl, tl), lb = go(b, xl, tl), ra = go(a, xr, tr), rb = go(b, xr, tr); if (f === 1) return [a, la, lb, b, a]; if (f === 2) return [a, ra, rb, b, a]; const up = hy < y, [m, l, r] = up ? [a, la, ra] : [b, lb, rb], X = (p, v, q, w) => { const d1 = [v - p[0], hy - p[1]], d2 = [w - q[0], hy - q[1]], D = d1[0] * d2[1] - d1[1] * d2[0], s = ((q[0] - p[0]) * d2[1] - (q[1] - p[1]) * d2[0]) / D; return [p[0] + d1[0] * s, p[1] + d1[1] * s]; }; return [m, l, X(l, xr, r, xl), r, m]; }
  });
  const poly = s => { const t = s.trim().split(/\s+/); return SHAPE[t[0]](t.slice(1)); };
  /* pencil strokes inside one shape, inside another and outside a third */
  const hatch = (ang, gap, yes, no, R) => {
    const c = Math.cos(ang * DEG), s = Math.sin(ang * DEG), T = yes[0].map(([x, y]) => [x * c + y * s, y * c - x * s]), bb = bbox(T), out = [], ok = p => yes.every(P => inside(P, p[0], p[1])) && !no.some(P => inside(P, p[0], p[1]));
    for (let v = bb[1] + gap * .5; v < bb[3]; v += gap * (.86 + R() * .28)) { let run = null; const put = () => { if (run && run.length > 2) { const a = run[0], z = run[run.length - 1]; out.push([[a[0] + R() - .5, a[1] + R() - .5], [(a[0] + z[0]) / 2 + (R() - .5) * 1.6, (a[1] + z[1]) / 2 + (R() - .5) * 1.6], [z[0] + (R() - .5) * 2, z[1] + (R() - .5) * 2]]); } run = null; }; for (let u = bb[0]; u <= bb[2] + 2; u += 2) { const p = [u * c - v * s, u * s + v * c]; if (ok(p)) (run = run || []).push(p); else put(); } put(); }
    return out;
  };
  /* one piece of the text to lines: { P points, w weight, g guide, r red, c colour, dot } */
  function shapes(text, seed = 'a') {
    let a = 7; for (const ch of seed + text) a = (a * 31 + ch.charCodeAt(0)) >>> 0; const R = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296), out = [];
    for (const part of (text || '').split(';')) {
      let s = part.trim(); if (!s) continue; let times = 1, dx = 0, dy = 0; const m = /\*(\d+)((?:\s+-?[\d.]+){2})\s*$/.exec(s); if (m) { times = +m[1]; [dx, dy] = num(m[2].trim().split(/\s+/)); s = s.slice(0, m.index).trim(); }
      const o = { w: 1 }; for (;;) { if (s[0] === '~') { o.c = INK[s[1]]; if (!o.c) throw Error('no colour ' + s[1]); s = s.slice(2); } else if (s[0] === 'g') { o.g = 1; s = s.slice(1); } else if (s[0] === 't') { o.w = .55; s = s.slice(1); } else if (s[0] === 'b') { o.w = 1.7; s = s.slice(1); } else if (s[0] === 'r') { o.r = 1; s = s.slice(1); } else break; }
      let L; if (s[0] === 'H') { const h = /^H(-?[\d.]+),([\d.]+)\s+(.*)$/.exec(s); if (!h) throw Error('hatch: ' + s); const no = h[3].split(/\s-\s/), yes = no.shift().split('&'); L = hatch(+h[1], +h[2], yes.map(poly), no.map(poly), R).map(P => ({ ...o, w: o.w * .62, P })); }
      else if (s[0] === 'D') L = two(num(s.slice(1).trim().split(/\s+/))).map(p => ({ ...o, w: 1.9, dot: true, P: [p, [p[0] + .4, p[1] + .4]] })); else { if (s[0] === 'V') { const [vx, vy, t, ...q] = num(s.slice(1).trim().split(/\s+/)); L = two(q).map(p => ({ ...o, P: [p, [lerp(p[0], vx, t), lerp(p[1], vy, t)]] })); } else { if (!SHAPE[s[0]]) throw Error('no shape ' + s); L = [{ ...o, P: poly(s) }]; } }
      for (let i = 0; i < times; i++) for (const l of L) out.push(i ? { ...l, P: l.P.map(p => [p[0] + dx * i, p[1] + dy * i]) } : l);
    }
    for (const l of out) if (l.P.some(p => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) throw Error('bad number in ' + text.slice(0, 80)); return out;
  }
  const cut = s => s.split('|').map(x => x.trim());
  function parse(text) {
    const levels = []; let U = null, L = null; const all = [];
    for (const line of text.split('\n')) {
      const s = line.trim(); if (!s) continue; const k = s[0];
      if (s.startsWith('##')) { const [n, about] = cut(s.slice(2)); levels.push({ n, about, units: [] }); }
      else if (k === '#') { const [n, about] = cut(s.slice(1)); levels[levels.length - 1].units.push(U = { n, about, lessons: [] }); }
      else if (k === '=') { const [n, goal, look] = cut(s.slice(1)); L = { n, goal, look, steps: [], level: levels.length - 1, unit: levels[levels.length - 1].units.length - 1, i: all.length }; U.lessons.push(L); all.push(L); }
      else if (k === '-') { const [say, how, sh] = cut(s.slice(1)); L.steps.push({ k: 'do', say, how, sh: sh || '' }); }
      else if (k === '!') { const [say, bad, good, fix] = cut(s.slice(1)); L.steps.push({ k: 'oops', say, bad, sh: good, fix }); }
      else if (k === '@') { const [n, how] = cut(s.slice(1)); L = { n, goal: how, look: '', project: n, steps: [], level: levels.length - 1, unit: levels[levels.length - 1].units.length - 1, i: all.length }; U.lessons.push(L); all.push(L); }
      else throw Error('what is this? ' + s.slice(0, 60));
    }
    return { levels, all };
  }
  return { parse, shapes, INK };
})();
if (typeof module !== 'undefined') module.exports = COURSE;
