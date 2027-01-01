'use strict';
/* Card faces for the fifty themed decks. Every deck has its own paper, suit shapes, corner lettering, side
   ornaments and three court pictures; the decks themselves are in faces-a.js, faces-b.js and faces-c.js.
   Units are those of art.js (a card is 635 x 889). Court pictures are drawn with 0,0 in the middle of the card,
   for the upper half only: the lower half is the same picture turned round. */
const FX = (() => {
  const FACE = {}, T = Math.PI * 2;
  /* ---------- colour ---------- */
  const hex = h => (h.length === 4 ? [...h.slice(1)].map(q => q + q) : [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)]).map(q => parseInt(q, 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lite = (a, t = .3) => mix(a, '#ffffff', t), dark = (a, t = .3) => mix(a, '#000000', t), fade = (a, t) => `rgba(${hex(a)},${t})`;
  const isDark = a => { const [r, g, b] = hex(a); return r * .3 + g * .59 + b * .11 < 110; };
  const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- the brush every picture is drawn with ---------- */
  const P2 = d => typeof d === 'string' ? new Path2D(d) : d;
  const ngon = (n, r, a = 0, x = 0, y = 0) => 'M' + [...Array(n).keys()].map(i => `${(x + r * Math.sin(a + i * T / n)).toFixed(1)} ${(y - r * Math.cos(a + i * T / n)).toFixed(1)}`).join('L') + 'Z';
  const star = (n, R, r, a = 0, x = 0, y = 0) => 'M' + [...Array(n * 2).keys()].map(i => { const q = i & 1 ? r : R, t = a + i * Math.PI / n; return `${(x + q * Math.sin(t)).toFixed(1)} ${(y - q * Math.cos(t)).toFixed(1)}`; }).join('L') + 'Z';
  const arcs = (x, y, r, a, b) => `M${x + r * Math.sin(a)} ${y - r * Math.cos(a)}A${r} ${r} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${b > a ? 1 : 0} ${x + r * Math.sin(b)} ${y - r * Math.cos(b)}`;
  const grad = (g, k) => { k.forEach((v, i) => g.addColorStop(i / Math.max(1, k.length - 1), v)); return g; };
  function brush(c, q) {
    const f = {
      c, q,
      v: (y0, y1, ...k) => grad(c.createLinearGradient(0, y0, 0, y1), k), h: (x0, x1, ...k) => grad(c.createLinearGradient(x0, 0, x1, 0), k),
      r: (x, y, r, ...k) => grad(c.createRadialGradient(x, y, 0, x, y, r), k), g: (x0, y0, x1, y1, ...k) => grad(c.createLinearGradient(x0, y0, x1, y1), k),
      p(d, fill, w = 3, s = q.ink) { const p = P2(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = s; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } },
      l(d, w = 2, s = q.ink) { f.p(d, 0, w, s); },
      o(x, y, rx, ry, fill, w = 3, s = q.ink, a = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, 7); f.p(p, fill, w, s); },
      d(x, y, r, fill, w = 0, s = q.ink) { f.o(x, y, r, r, fill, w, s); },
      b(x, y, w, h, fill, lw = 0, s = q.ink, r = 0) { const p = new Path2D(); p.roundRect(x, y, w, h, r); f.p(p, fill, lw, s); },
      m(fn) { fn(1); c.save(); c.scale(-1, 1); fn(-1); c.restore(); },
      at(x, y, k, a, fn) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (k !== 1) c.scale(k, k); fn(); c.restore(); },
      ring(n, fn, a = 0) { for (let i = 0; i < n; i++) { c.save(); c.rotate(a + i * T / n); fn(i); c.restore(); } },
      clip(d, fn, w = 0, s = q.ink) { const p = P2(d); c.save(); c.clip(p); fn(); c.restore(); if (w) f.p(p, 0, w, s); },
      /* a line that follows the edge on the inside, `o` in from it */
      rim(d, o, w, k, base) { const p = P2(d); c.save(); c.clip(p); c.lineJoin = 'round'; c.strokeStyle = k; c.lineWidth = 2 * (o + w); c.stroke(p); c.strokeStyle = base; c.lineWidth = 2 * o; c.stroke(p); c.restore(); },
      a(t, fn) { const o = c.globalAlpha; c.globalAlpha = o * t; fn(); c.globalAlpha = o; },
      glow(k, r, fn) { c.save(); c.shadowColor = k; c.shadowBlur = r * c.getTransform().a; fn(); c.restore(); },
      t(t, x, y, h, w, k, o) { word(c, t, x, y, h, w, k, o); },
      suit(s, x, y, size, flip, k) { pip(c, s, x, y, size, flip, k); }
    };
    return f;
  }
  /* letters with a fixed height, whatever the typeface. A back is drawn without its deck being in use, so it brings its own */
  let own = '';
  function word(c, t, x, y, h, w, k, o = {}) {
    c.save(); c.font = own || `${STYLE ? STYLE.fw : 600} 100px ${INDEX_FONT}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const a = c.measureText('A'), m = c.measureText(t), L = m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight, U = m.actualBoundingBoxAscent, D = m.actualBoundingBoxDescent;
    const ky = Math.min(h / (U + D), 1.18 * h / a.actualBoundingBoxAscent), kx = Math.min(ky * 1.06, w / (L + R)); c.translate(x, y); c.scale(kx, ky); c.lineJoin = 'round';
    if (o.rim) { c.lineWidth = o.rim * 2 / ky; c.strokeStyle = o.rimc; c.strokeText(t, -(R - L) / 2, -D); } if (o.bold) { c.lineWidth = o.bold / ky; c.strokeStyle = k; c.strokeText(t, -(R - L) / 2, -D); } c.fillStyle = k; if (!o.hollow) c.fillText(t, -(R - L) / 2, -D); else { c.lineWidth = o.hollow / ky; c.strokeStyle = k; c.strokeText(t, -(R - L) / 2, -D); } c.restore();
  }

  /* paint a court picture small and read its colours back, for mosaic, engraving and other copies made of small marks:
     at(x, y) gives [r, g, b, a] in court units (-232..232 across, -388..4 down) */
  function sample(u, q, paint) {
    const w = Math.ceil(464 / u), h = Math.ceil(392 / u), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(1 / u, 1 / u); x.translate(232, 388); paint(brush(x, q)); const d = x.getImageData(0, 0, w, h).data;
    return (X, Y) => { const i = Math.min(w - 1, Math.max(0, (X + 232) / u | 0)), j = Math.min(h - 1, Math.max(0, (Y + 388) / u | 0)), k = (j * w + i) * 4; return [d[k], d[k + 1], d[k + 2], d[k + 3]]; };
  }
  /* ---------- cuts: the outline of the four suits ---------- */
  const CUTS = { ...pathsOf }, cut = (n, o) => { CUTS[n] = {}; for (const s in o) CUTS[n][s] = P2(o[s]); };
  const join = (...l) => { const p = new Path2D(); for (const [d, m] of l) p.addPath(P2(d), m || new DOMMatrix()); return p; }, turn = (a, x = 0, y = 0, k = 1) => new DOMMatrix().translate(x, y).rotate(a).scale(k);
  const stretch = (n, from, sx, sy) => { CUTS[n] = {}; for (const s in CUTS[from]) CUTS[n][s] = join([CUTS[from][s], new DOMMatrix().scale(sx, sy)]); };
  const big = rows => { const w = 102 / Math.max(rows.length, rows[0].length); return rows.map((q, y) => [...q].map((v, x) => v === '#' ? `M${((x - q.length / 2) * w).toFixed(1)} ${((y - rows.length / 2) * w).toFixed(1)}h${(w + .3).toFixed(1)}v${(w + .3).toFixed(1)}h-${(w + .3).toFixed(1)}Z` : '').join('')).join(''); };
  cut('deco', { H: 'M0 54L-46 4V-28L-31-46H-14L0-30L14-46H31L46-28V4Z', D: 'M0-58L36-13V13L0 58L-36 13V-13Z', S: 'M0-58L46-4V22L31 37H16L6 26L18 56H-18L-6 26L-16 37H-31L-46 22V-4Z', C: 'M-15-55H15L29-40V-20L20-9L34-12L49 2V22L35 37H17L6 25L18 56H-18L-6 25L-17 37H-35L-49 22V2L-34-12L-20-9L-29-20V-40Z' });
  cut('tower', { H: 'M0 56V46H-12V34H-24V22H-36V8H-46V-28H-36V-42H-12V-30H0H12V-42H36V-28H46V8H36V22H24V34H12V46H0Z', D: 'M-8-58H8V-44H18V-30H28V-16H38V16H28V30H18V44H8V58H-8V44H-18V30H-28V16H-38V-16H-28V-30H-18V-44H-8Z', S: 'M-6-58H6V-44H16V-30H28V-16H40V-2H48V26H38V38H14V28H7V46H20V56H-20V46H-7V28H-14V38H-38V26H-48V-2H-40V-16H-28V-30H-16V-44H-6Z', C: 'M-14-56H14V-46H26V-18H16V-10H38V-2H50V26H40V36H14V26H7V46H20V56H-20V46H-7V26H-14V36H-40V26H-50V-2H-38V-10H-16V-18H-26V-46H-14Z' });
  cut('leaf', { H: 'M0 56C-6 30-46 24-52-10C-55-34-38-52-16-44C-7-40-3-32 0-20C3-32 7-40 16-44C38-52 55-34 52-10C46 24 6 30 0 56Z', D: 'M0-58C5-42 20-36 24-22C36-18 42-9 46 0C42 9 36 18 24 22C20 36 5 42 0 58C-5 42-20 36-24 22C-36 18-42 9-46 0C-42-9-36-18-24-22C-20-36-5-42 0-58Z', S: 'M0-58C10-34 48-18 46 14C44 36 18 38 4 24C5 38 8 48 16 56H-16C-8 48-5 38-4 24C-18 38-44 36-46 14C-48-18-10-34 0-58Z', C: join(['M0-4C-10-18-32-24-28-42C-25-54-8-56 0-44C8-56 25-54 28-42C32-24 10-18 0-4Z', turn(0, 0, 0)], ['M0-4C-10-18-32-24-28-42C-25-54-8-56 0-44C8-56 25-54 28-42C32-24 10-18 0-4Z', turn(116, 2, 2)], ['M0-4C-10-18-32-24-28-42C-25-54-8-56 0-44C8-56 25-54 28-42C32-24 10-18 0-4Z', turn(-116, -2, 2)], ['M-4-4C-4 30-8 46-16 56H16C8 46 4 30 4-4Z']) });
  const petal = 'M0 0C-20-12-24-38-9-52L0-43L9-52C24-38 20-12 0 0Z';
  cut('sakura', { H: 'M0 54C-34 34-54 12-52-16C-50-36-38-46-26-48L-24-38L-12-46C-5-42-2-34 0-26C2-34 5-42 12-46L24-38L26-48C38-46 50-36 52-16C54 12 34 34 0 54Z', D: join([petal, turn(0, 0, 3, 1.16)], [petal, turn(90, -3, 0, .98)], [petal, turn(180, 0, -3, 1.16)], [petal, turn(270, 3, 0, .98)]), S: 'M0-58L8-46C34-30 54-8 50 16C46 40 16 42 5 24C5 38 10 48 20 56H-20C-10 48-5 38-5 24C-16 42-46 40-50 16C-54-8-34-30-8-46Z', C: join([petal, turn(0, 0, -6, .98)], [petal, turn(72, 0, -6, .98)], [petal, turn(144, 0, -6, .98)], [petal, turn(216, 0, -6, .98)], [petal, turn(288, 0, -6, .98)], ['M-4 0L-3 38C-6 48-12 52-20 56H20C12 52 6 48 3 38L4 0Z']) });
  cut('block', { H: big(['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...']), D: big(['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...']), S: big(['...#...', '..###..', '.#####.', '#######', '#######', '#..#..#', '..###..']), C: big(['...###...', '..#####..', '...###...', '.##.#.##.', '#########', '#########', '.##.#.##.', '...###...', '..#####..']) });
  cut('spur', { H: join([PIP.H], ['M-60-6L-46-15L-46 3ZM60-6L46-15L46 3ZM0-46L-7-34L0-22L7-34Z']), D: join([PIP.D], ['M-46-34L-34-34L-34-22ZM46-34L34-34L34-22ZM-46 34L-34 34L-34 22ZM46 34L34 34L34 22Z']), S: join([PIP.S], ['M-60 10L-46 1L-46 19ZM60 10L46 1L46 19ZM-34-34L-22-34L-28-22ZM34-34L22-34L28-22Z']), C: join([PIP.C], ['M-61 13L-48 4L-48 22ZM61 13L48 4L48 22ZM-40-30L-28-34L-30-20ZM40-30L28-34L30-20Z']) });
  cut('blob', { H: 'M-4 54C-22 38-58 22-52-14C-48-44-16-52-2-26C10-56 52-44 52-10C52 20 18 30-4 54Z', D: 'M4-56C12-30 24-20 48-4C28 10 14 24-2 56C-12 30-26 18-48 4C-28-12-10-26 4-56Z', S: 'M2-56C20-34 54-16 50 16C46 42 16 40 6 24C4 40 14 48 24 56C8 50-10 52-24 54C-10 46-6 36-8 22C-20 42-52 38-50 10C-48-14-14-30 2-56Z', C: 'M-22 55C-10 46-6 36-6 22C-18 42-52 36-50 8C-48-12-26-18-14-8C-30-26-24-56 2-54C28-52 32-24 14-8C28-20 52-8 50 14C48 38 18 42 6 22C6 38 12 46 24 54C8 50-8 50-22 55Z' });
  cut('ball', { H: 'M0 54L-45 2A27 27 0 0 1 0-28A27 27 0 0 1 45 2Z', D: 'M0-56L42 0L0 56L-42 0Z', S: 'M0-58L46 10A24 24 0 0 1 5 24L16 56H-16L-5 24A24 24 0 0 1-46 10Z', C: join(['M0-56a26 26 0 1 0 .1 0Z'], ['M-25-14a25 25 0 1 0 .1 0Z'], ['M25-14a25 25 0 1 0 .1 0Z'], ['M-6-8H6L16 56H-16Z'], ['M-12-14H12V14H-12Z']) });
  const hx = l => l.map(([x, y]) => ngon(6, 15.6, 0, x * 13.2, y * 11.6)).join('');
  cut('comb', { H: hx([[-3, -3], [-1, -3], [1, -3], [3, -3], [-4, -1], [-2, -1], [0, -1], [2, -1], [4, -1], [-3, 1], [-1, 1], [1, 1], [3, 1], [-2, 3], [0, 3], [2, 3], [-1, 5], [1, 5]].filter(([x, y]) => y < 5).concat([[0, 4.6]])), D: hx([[0, -4.3], [-1, -2.2], [1, -2.2], [-2, 0], [0, 0], [2, 0], [-1, 2.2], [1, 2.2], [0, 4.3]]), S: hx([[0, -4.4], [-1, -2.4], [1, -2.4], [-2, -.4], [0, -.4], [2, -.4], [-3, 1.5], [-1, 1.5], [1, 1.5], [3, 1.5], [0, 3.4]]) + 'M-18 54L-7 34H7L18 54Z', C: hx([[-1, -4], [1, -4], [0, -2.1], [-3, .6], [-1, -.1], [1, -.1], [3, .6], [-2, 2.3], [2, 2.3], [-3.6, 2.4], [3.6, 2.4], [0, 1.8]]) + 'M-18 54L-7 24H7L18 54Z' });
  stretch('tall', 'classic', .86, 1.06); stretch('slim', 'gothic', .84, 1.03); stretch('wide', 'round', 1.04, .96);

  /* ---------- corner lettering ---------- */
  const IX = {
    plain(f, r, s, k) { f.t(r, 50, 94, 66, 60, k); f.suit(s, 50, 132, 48); },
    tab(f, r, s, k, pap) { f.b(17, -20, 64, 196, k, 0, 0, 10); f.t(r, 49, 94, 62, 52, pap); f.suit(s, 49, 134, 46, 0, pap); },
    disc(f, r, s, k, pap) { f.d(50, 60, 42, k); f.t(r, 50, 85, 50, 54, pap); f.suit(s, 50, 133, 48); },
    flag(f, r, s, k, pap) { f.p('M17-10H81V178L49 158L17 178Z', k, 0); f.t(r, 49, 88, 60, 52, pap); f.suit(s, 49, 122, 42, 0, pap); },
    box(f, r, s, k) { f.b(16, 20, 66, 84, 0, 4, k); f.t(r, 49, 92, 58, 50, k); f.suit(s, 49, 138, 50); },
    rules(f, r, s, k) { f.l('M18 20H80M18 28H80', 2.4, k); f.t(r, 49, 100, 62, 62, k); f.l('M18 110H80', 2.4, k); f.suit(s, 49, 145, 48); },
    under(f, r, s, k) { f.suit(s, 49, 48, 50); f.t(r, 49, 150, 68, 64, k); }
  };

  /* ---------- putting a card together ---------- */
  const qOf = s => { const d = STYLE, [A, B, E] = d.cp, red = s === 'H' || s === 'D'; return { A, B, E, p: d.p, ink: INK, paper: PAPER, bg: COURT, skin: SKIN, hair: HAIR2, c: suitColor(s), red, m: red ? A : B, n: red ? B : A, s, metal: d.metal || E }; };
  function facePip(c, s, x, y, size, flip, color) {
    const F = STYLE.face; c.save(); c.translate(x, y); if (flip) c.rotate(Math.PI); c.scale(size / 100, size / 100); const P = size < 60 && F.small ? CUTS[F.small][s] : pipPath[s], k = color || suitColor(s);
    if (size < 60 || color || !F.fin) { c.fillStyle = k; c.fill(P); } else F.fin(brush(c, qOf(s)), P, k, s); c.restore();
  }
  const PANEL = [92, 66, CW - 184, CH - 132];
  const FRAMES = {
    line(f, q) { const [x, y, w, h] = PANEL; f.b(x, y, w, h, 0, 3.4, q.c); f.b(x - 7, y - 7, w + 14, h + 14, 0, 1.3, q.c); },
    none() { }
  };
  function courtCard(c, r, s) {
    const F = STYLE.face, q = qOf(s), f = brush(c, q), [x, y, w, h] = PANEL, shape = new Path2D(); if (F.panel) shape.addPath(P2(F.panel(x, y, w, h))); else shape.rect(x, y, w, h);
    c.save(); c.clip(shape); c.fillStyle = COURT; c.fillRect(x, y, w, h);
    twice(c, () => { c.save(); c.beginPath(); c.rect(0, 0, CW, CH / 2 + .4); c.clip(); c.translate(CW / 2, CH / 2); if (F.bg) F.bg(f, r, s); F[r](f, s); c.restore(); });
    c.save(); c.translate(CW / 2, CH / 2); (F.seam || seam)(f); c.restore(); c.restore();
    (typeof F.frame === 'function' ? F.frame : FRAMES[F.frame || 'line'])(f, q, shape);
    const [px, py, ps, ha] = F.at || [50, 54, 74]; twice(c, () => { c.save(); c.translate(x + px, y + py); c.scale(ps / 100, ps / 100); c.lineWidth = 20; c.lineJoin = 'round'; c.strokeStyle = ha || F.halo || COURT; c.stroke(pipPath[s]); c.restore(); f.suit(s, x + px, y + py, ps, 0, F.mark ? F.mark(q) : undefined); });
  }
  function seam(f) { const q = f.q; f.b(-240, -9, 480, 18, q.metal, 2.4); for (let x = -220; x <= 220; x += 22) f.d(x, 0, 4, q.c, 1.4); }
  function jokerCard(c, second) {
    const q = qOf(second ? 'S' : 'H'), f = brush(c, q), [x, y, w, h] = PANEL;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.save(); c.translate(CW / 2, CH / 2); c.scale(.86, .86); c.translate(-CW / 2, -CH / 2); STYLE.back(c, STYLE.p); c.restore(); if (second) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#777'; c.fillRect(x, y, w, h); } c.restore();
    c.save(); c.translate(CW / 2, CH / 2); const a = second ? '#55565a' : q.A, b = second ? '#c9c9cc' : q.B, e = second ? '#8b8d92' : q.E; f.d(0, 0, 176, q.paper, 9, e); f.d(0, 0, 160, 0, 2.5, q.c);
    /* a jester's mask and cap in the colours of the deck */
    f.p('M-62-6C-100-60-148-70-142 14C-128-22-104-16-84 18Z', b, 4); f.p('M62-6C100-60 148-70 142 14C128-22 104-16 84 18Z', a, 4); f.p('M-66 8C-60-60-36-104 2-146C30-106 60-60 66 8Z', a, 4); f.clip('M-66 8C-60-60-36-104 2-146C30-106 60-60 66 8Z', () => { f.p('M2-150V20H80V-150Z', b, 3); for (let i = 0; i < 5; i++) f.p(ngon(4, 9, 0, i & 1 ? -24 : 30, -92 + i * 22), e, 1.6); }, 4);
    f.p('M-58 2C-66 60-44 112 0 130C44 112 66 60 58 2C20-8-20-8-58 2Z', '#fffaf0', 4); f.p('M0-4C20-6 40-4 58 2C66 60 44 112 0 130Z', '#e6ddcc', 0); f.p('M-68 12C-20-6 20-6 68 12L64-8C20-24-20-24-64-8Z', e, 3); for (const [X, Y] of [[-140, 18], [140, 18], [2, -150]]) { f.d(X, Y, 13, e, 3); f.l(`M${X - 9} ${Y + 3}H${X + 9}M${X} ${Y + 3}V${Y + 11}`, 2); }
    f.m(() => { f.p('M14 40C22 26 42 26 50 40C40 50 24 50 14 40Z', '#fff', 2.6); f.d(32, 39, 6, q.ink); f.l('M12 24C24 12 40 12 52 24', 4); f.d(44, 66, 10, fade('#d8432f', .5)); }); f.l('M0 44L-8 70L4 72', 3); f.p('M-32 84C-12 102 12 102 32 84C22 116-22 116-32 84Z', q.A, 3); f.p(star(4, 15, 5, 0, -32, 62), e, 1.6); c.restore();
    f.b(x, y, w, h, 0, 5, q.c); twice(c, () => { f.b(19, 24, 60, 258, q.paper, 3, q.c, 8); 'JOKER'.split('').forEach((l, i) => word(c, l, 49, 74 + i * 48, 37, 44, q.c)); });
  }
  /* paper, background and side ornaments are the same on every card of a deck, so they are drawn once and kept */
  let kept = {};
  function ground(c, q) {
    const F = STYLE.face, m = c.getTransform(), k = Math.hypot(m.a, m.b), key = STYLE.id + '/' + k.toFixed(4);
    if (kept.key !== key) {
      const cv = document.createElement('canvas'); cv.width = Math.ceil(CW * k); cv.height = Math.ceil(CH * k); const x = cv.getContext('2d'), f = brush(x, q); x.scale(k, k); x.fillStyle = PAPER; x.fillRect(0, 0, CW + 2, CH + 2);
      if (F.sheet) { x.save(); F.sheet(f); x.restore(); } if (F.side) twice(x, () => { x.save(); F.side(f); x.restore(); }); kept = { key, cv };
    }
    c.drawImage(kept.cv, 0, 0, kept.cv.width / k, kept.cv.height / k);
  }
  /* the whole card */
  function face(c, id) {
    const F = STYLE.face, s = id < 52 ? SUITS[id / 13 | 0] : 'S', r = RANKS[id % 13], q = qOf(s), f = brush(c, q); ground(c, q);
    if (id >= 52) return jokerCard(c, id === 53);
    if (r === 'A') { if (F.ace) { c.save(); c.translate(CW / 2, CH / 2); F.ace(f, s); c.restore(); } else themedAce(c, s); }
    else if (LAYOUT[r] && F.num) { c.save(); F.num(f, r, s); c.restore(); }
    else if (LAYOUT[r]) { if (F.field) { c.save(); F.field(f, +r, s); c.restore(); } for (const [x, y] of LAYOUT[r]) pip(c, s, CW / 2 + (x - 1) * 148, 141 + y * (CH - 282) / 6, F.size || 120, y > 3); }
    else courtCard(c, r, s);
    twice(c, () => { c.save(); c.translate(50, -6); c.scale(1.15, 1.15); c.translate(-50, 0); (typeof F.ix === 'function' ? F.ix : IX[F.ix || 'plain'])(f, r, s, q.c, PAPER); c.restore(); });
  }
  /* crowns: n tips of one shape on a jewelled band */
  const TIPS = { spear: 'M-11 2L0-44L11 2Z', ball: 'M-9 2L-3-30A8 8 0 1 1 3-30L9 2Z', leaf: 'M-5 2C-22-12-16-34 0-50C16-34 22-12 5 2Z', step: 'M-12 2V-18H-7V-32H-3V-46H3V-32H7V-18H12V2Z', flame: 'M-10 2C-20-18 2-24-4-52C18-36 20-12 10 2Z', ice: 'M-11 2L-5-36L1-50L5-26L11 2Z', petal: 'M0 2C-22-10-18-40 0-48C18-40 22-10 0 2Z', round: 'M-14 2A14 24 0 0 1 14 2Z', cross: 'M-4 2V-26H-13V-35H-4V-46H4V-35H13V-26H4V2Z', star: star(5, 17, 7, 0, 0, -28) + 'M-5 2V-16H5V2Z', horn: 'M-12 2C-16-20-6-36 8-52C4-30 14-16 12 2Z' };
  function crown(f, x, y, w, n, tip, k, gem, o = {}) {
    f.at(x, y, w / 100, o.a || 0, () => {
      const bend = o.bend === undefined ? 10 : o.bend, d = TIPS[tip], yy = X => -bend * (1 - (X / 50) ** 2);
      for (let i = 0; i < n; i++) { const X = n > 1 ? -44 + 88 * i / (n - 1) : 0, kk = (1.02 - .3 * Math.abs(X) / 50) * (o.h || 1); f.at(X, yy(X) - 6, 1, X * .0042, () => f.at(0, 0, kk, 0, () => f.p(d, k, 2.6))); }
      const band = `M-50 0Q0-${bend * 2} 50 0L48 17Q0 ${17 - bend * 2}-48 17Z`; f.p(band, k, 3); for (let i = -2; i <= 2; i++) f.d(i * 20, yy(i * 20) + 9, i & 1 ? 3.6 : 5, gem, 1.5);
    });
  }
  /* give a deck its faces, and any new paper, ink or lettering that goes with them */
  function deck(name, over, F) { const d = DECKS.find(x => x.n === name); if (!d) throw Error('no deck ' + name); Object.assign(d, { fw: 400, c4: undefined, d4: undefined }, over); d.face = F; FACE[d.id] = F; }
  /* a whole new deck: palette p for the back, court colours cp, then how the back and the faces are drawn */
  function add(name, t, p, cp, over, back, F) { const d = { n: name, t, p, cp, m: 0, fs: 1, fw: 400, ...over, id: DECKS.length }; d.back = (c, pal) => { const was = own; own = `${d.fw} 100px "${d.font}", "Rokkitt", Georgia, serif`; try { back(brush(c, { ink: d.ink || '#14110f', p: pal }), pal); } finally { own = was; } }; d.face = F; FACE[d.id] = F; DECKS.push(d); }
  /* an animal seen from the front. w, h: half the head; the rest says how it differs from the next one */
  function beast(f, o) {
    const { k, w = 92, h = 96, y = -186, jaw = .6, d = f.q.ink, ear, inn = '#e8a8a0' } = o, top = y - h, bot = y + h;
    if (o.body) { f.p(`M${-w * 1.3} 14C${-w * 1.25} ${bot + 20} ${-w * .7} ${bot - 20} 0 ${bot - 26}C${w * .7} ${bot - 20} ${w * 1.25} ${bot + 20} ${w * 1.3} 14Z`, o.body, 3.2, d); if (o.chest) f.p(`M${-w * .62} 14C${-w * .6} ${bot + 10} ${-w * .4} ${bot - 16} 0 ${bot - 22}C${w * .4} ${bot - 16} ${w * .6} ${bot + 10} ${w * .62} 14Z`, o.chest, 0); }
    if (o.behind) o.behind();
    if (ear) f.m(() => { const X = w * .7, Y = y - h * .78;
      if (ear === 'round') { f.d(X, Y, w * .36, o.ek || k, 3.2, d); f.d(X, Y, w * .2, inn); }
      if (ear === 'cat') { f.p(`M${w * .2} ${top + 16}L${w * .86} ${top - h * .42}L${w * 1.02} ${y - h * .22}Z`, o.ek || k, 3.2, d); f.p(`M${w * .42} ${top + 10}L${w * .8} ${top - h * .22}L${w * .9} ${y - h * .36}Z`, inn, 0); }
      if (ear === 'flop') f.p(`M${w * .5} ${top + 8}C${w * 1.1} ${top - 10} ${w * 1.5} ${y - h * .2} ${w * 1.34} ${y + h * .5}C${w * 1.24} ${y + h * .72} ${w * .96} ${y + h * .5} ${w * .8} ${y - h * .1}Z`, o.ek || dark(k, .3), 3.2, d);
      if (ear === 'tall') { f.p(`M${w * .16} ${top + 14}C${w * .2} ${top - h * .5} ${w * .5} ${top - h * .86} ${w * .72} ${top - h * .86}C${w * 1.02} ${top - h * .4} ${w * .98} ${y - h * .6} ${w * .88} ${y - h * .34}Z`, o.ek || k, 3.2, d); f.p(`M${w * .42} ${top + 6}C${w * .44} ${top - h * .36} ${w * .58} ${top - h * .6} ${w * .68} ${top - h * .62}C${w * .84} ${top - h * .3} ${w * .8} ${y - h * .6} ${w * .74} ${y - h * .46}Z`, inn, 0); }
    });
    const head = `M${-w} ${y}C${-w} ${y - h * 1.32} ${w} ${y - h * 1.32} ${w} ${y}C${w} ${y + h * .62} ${w * jaw} ${bot} 0 ${bot}C${-w * jaw} ${bot} ${-w} ${y + h * .62} ${-w} ${y}Z`;
    f.p(head, f.r(-w * .3, y - h * .45, w * 2.1, lite(k, .24), k, dark(k, .2)), 3.4, d); if (o.marks) f.clip(head, o.marks, 3.4, d);
    const my = o.my ?? y + h * .5; if (o.muz) { const [mk, mw, mh] = o.muz; f.m(() => f.o(mw * .44, my, mw * .62, mh, mk, 2.6, d)); f.o(0, my, mw * .5, mh * .9, mk, 0); }
    const ny = o.ny ?? my - (o.muz ? o.muz[2] * .62 : 14), nw = o.nw || 17; f.p(`M${-nw} ${ny - 7}C${-nw * .6} ${ny - 16} ${nw * .6} ${ny - 16} ${nw} ${ny - 7}C${nw * .8} ${ny + 5} ${nw * .3} ${ny + 12} 0 ${ny + 13}C${-nw * .3} ${ny + 12} ${-nw * .8} ${ny + 5} ${-nw} ${ny - 7}Z`, o.nose || '#1a1210', 2.2, d); f.d(-nw * .35, ny - 7, nw * .18, fade('#ffffff', .6));
    f.l(`M0 ${ny + 13}V${ny + 24}M0 ${ny + 24}C-8 ${ny + 38}-26 ${ny + 38}-32 ${ny + 27}M0 ${ny + 24}C8 ${ny + 38} 26 ${ny + 38} 32 ${ny + 27}`, 3, d); if (o.tongue) f.p(`M-10 ${ny + 33}C-12 ${ny + 62} 12 ${ny + 62} 10 ${ny + 33}C4 ${ny + 37}-4 ${ny + 37}-10 ${ny + 33}Z`, '#ef7a8a', 2.4, d);
    const ex = o.ex || w * .44, ey = o.ey ?? y - h * .1, er = o.er || 17; f.m(() => { if (o.eye === 'shut') f.l(`M${ex - er} ${ey}C${ex - er * .4} ${ey + er * .8} ${ex + er * .4} ${ey + er * .8} ${ex + er} ${ey}`, 4.4, d); else { if (o.eye) { f.d(ex, ey, er, '#ffffff', 2.8, d); f.d(ex, ey, er * .8, o.eye); } o.slit ? f.o(ex, ey, er * .24, er * .7, '#0d0a08', 0) : f.d(ex, ey, er * (o.eye ? .46 : .72), '#0d0a08'); } if (o.brow) f.l(`M${ex - er} ${ey - er * 1.3}C${ex - 4} ${ey - er * 1.9} ${ex + er * .7} ${ey - er * 1.7} ${ex + er * 1.2} ${ey - er * 1.1}`, o.brow, o.bk || d); }); if (o.eye !== 'shut') for (const s of [-1, 1]) f.d(s * ex - er * .28, ey - er * .34, er * .2, '#ffffff');
    if (o.whisk) f.m(() => { for (const q of [-9, 2, 13]) f.l(`M${w * .34} ${my + q * .5}L${w * 1.2} ${my + q * 1.6}`, 1.7, o.whisk); });
  }
  return { deck, add, beast, sample, FACE, CUTS, IX, FRAMES, PANEL, TIPS, T, P2, hex, mix, lite, dark, fade, isDark, rand, ngon, star, arcs, brush, word, cut, join, turn, stretch, crown, seam, qOf, facePip, face, courtCard };
})();
