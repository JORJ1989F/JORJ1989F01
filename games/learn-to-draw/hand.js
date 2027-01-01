/* The hand that draws. A drawing comes in as perfect lines and flat colours, and goes out the way a person would put it on paper:
   the pencil presses harder in the middle of a stroke and lets go at its end, a long line wanders a little and is sometimes gone over twice,
   a round shape does not close exactly, and the colouring in misses the line here and there and shows the strokes of the coloured pencil.
   The same drawing always comes out the same. engine.js uses it for the pictures, harmony.js for the page, build.js for the covers.
   Produced by Jack Orville Rose Jr */
const HAND = (() => {
  const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
  const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* drawings made with a ruler and compasses, and maps: a steadier hand */
  const STEADY = /^(technical-drawings|perspective-drawings|3d-shapes|showpiece-3d-shapes|shapes-2d|us-states|country-|where-is|geography|pipes-|puzzles|visual-tools|educational|symbols|game-heroes-pixels|game-3d-letters|game-3d-shapes|game-2d-shapes)/;

  /* what the colour is put on with. Everything not named here is coloured pencil */
  const WASH = /^(ink-wash|line-and-wash|notan-study|stippling|technical-drawings)$/, BRUSH = /^(ancient-art|empire-art|renaissance-art|nineteenth-century|modern-art)-?styles$|^tribal-symbols$/;
  const mediumOf = pack => WASH.test(pack) ? 'wash' : BRUSH.test(pack) ? 'brush' : 'fill';
  /* studies of one object on an empty page. One that runs off the paper is made a little smaller instead of being cut off */
  const STUDY = /^((cross-|tick-|woven-)?hatching|stippling|dashing|scribble-shading|scumbling|feathering|side-shading|gradation|layering|burnishing|smudging|stump-blending|powder-shading|lifting-out|mass-drawing|line-weight|(cross|modified|tilted|blind)-contour|gesture|calligraphic-line|implied-line|indented-line|underdrawing|envelope-method|grid-method|sighting|lost-and-found-edges|value-blocking|construction-drawing|foreshortening|frottage|negative-space-drawing|notan-study|pen-flicking|line-and-wash|perspective-drawings)$/;
  function fitted(d) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const s of d.steps) for (const l of s.lines) for (const P of flat(l.d)) for (const p of P) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    const W = d.W, H = d.H; if (!(c > a) || Math.max(-a, -b, c - W, e - H) < 3) return null; const k = Math.min(1, (W - 24) / (c - a), (H - 24) / (e - b)), hw = (c - a) / 2 * k, hh = (e - b) / 2 * k, X = Math.max(12 + hw, Math.min(W - 12 - hw, (a + c) / 2)), Y = Math.max(12 + hh, Math.min(H - 12 - hh, (b + e) / 2)); return p => [X + (p[0] - (a + c) / 2) * k, Y + (p[1] - (b + e) / 2) * k];
  }

  /* ---------- a path as lists of points ---------- */
  function flat(d) {
    const out = []; let P = null, x = 0, y = 0, sx = 0, sy = 0, m; const re = /([A-Za-z])([^A-Za-z]*)/g, to = (a, b) => { x = a; y = b; P.push([x, y]); };
    const arc = (rx, ry, rot, big, sweep, x2, y2) => {
      const x1 = x, y1 = y; rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || (x1 === x2 && y1 === y2)) return to(x2, y2); const f = rot * Math.PI / 180, cf = Math.cos(f), sf = Math.sin(f), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = cf * dx + sf * dy, yp = -sf * dx + cf * dy, L = xp * xp / rx / rx + yp * yp / ry / ry; if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
      const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp))) * (big === sweep ? -1 : 1), cxp = q * rx * yp / ry, cyp = -q * ry * xp / rx, cx = cf * cxp - sf * cyp + (x1 + x2) / 2, cy = sf * cxp + cf * cyp + (y1 + y2) / 2, a0 = Math.atan2((yp - cyp) / ry, (xp - cxp) / rx); let da = Math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx) - a0; if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
      const n = Math.max(3, Math.ceil(Math.abs(da) * Math.max(rx, ry) / 2.5)); for (let i = 1; i <= n; i++) { const a = a0 + da * i / n, X = rx * Math.cos(a), Y = ry * Math.sin(a); to(cf * X - sf * Y + cx, sf * X + cf * Y + cy); }
    };
    while ((m = re.exec(d))) {
      const c = m[1], C = c.toUpperCase(), rel = c !== C, n = (m[2].match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || []).map(Number), X = v => rel ? x + v : v, Y = v => rel ? y + v : v; let i = 0; if (!P && C !== 'M') continue;
      if (C === 'M') { x = X(n[0]); y = Y(n[1]); sx = x; sy = y; P = [[x, y]]; out.push(P); for (i = 2; i + 1 < n.length; i += 2) to(X(n[i]), Y(n[i + 1])); }
      else if (C === 'L') for (; i + 1 < n.length; i += 2) to(X(n[i]), Y(n[i + 1])); else if (C === 'H') for (; i < n.length; i++) to(X(n[i]), y); else if (C === 'V') for (; i < n.length; i++) to(x, Y(n[i]));
      else if (C === 'Q') for (; i + 3 < n.length; i += 4) { const a = X(n[i]), b = Y(n[i + 1]), e = X(n[i + 2]), f = Y(n[i + 3]), x0 = x, y0 = y, k = Math.min(8, Math.max(1, Math.ceil((Math.hypot(a - x0, b - y0) + Math.hypot(e - a, f - b)) / 5))); for (let t = 1; t <= k; t++) { const u = t / k, v = 1 - u; P.push([v * v * x0 + 2 * u * v * a + u * u * e, v * v * y0 + 2 * u * v * b + u * u * f]); } x = e; y = f; }
      else if (C === 'C') for (; i + 5 < n.length; i += 6) { const a = X(n[i]), b = Y(n[i + 1]), e = X(n[i + 2]), f = Y(n[i + 3]), g = X(n[i + 4]), h = Y(n[i + 5]), x0 = x, y0 = y, k = Math.min(24, Math.max(3, Math.ceil((Math.hypot(a - x0, b - y0) + Math.hypot(e - a, f - b) + Math.hypot(g - e, h - f)) / 4))); for (let t = 1; t <= k; t++) { const u = t / k, v = 1 - u; P.push([v * v * v * x0 + 3 * v * v * u * a + 3 * v * u * u * e + u * u * u * g, v * v * v * y0 + 3 * v * v * u * b + 3 * v * u * u * f + u * u * u * h]); } x = g; y = h; }
      else if (C === 'A') for (; i + 6 < n.length; i += 7) arc(n[i], n[i + 1], n[i + 2], !!n[i + 3], !!n[i + 4], X(n[i + 5]), Y(n[i + 6]));
      else if (C === 'Z') { P.push([sx, sy]); P.shut = true; x = sx; y = sy; const q = P; P = [[sx, sy]]; P.lead = q; /* what follows a Z starts here */ out.push(P); }
    }
    return out.filter(q => q.length > 1 || !q.lead);
  }
  const long = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
  /* a list of points as a path without facets, so that a line is round in 4K too: from the middle between two points to the next middle, with the point itself pulling the curve. Corners stay corners */
  const round2 = (P, closed, every) => {
    const n = P.length; if (n < 3) return 'M' + P.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + (closed ? 'Z' : ''); const at = i => P[(i + n) % n], bends = i => { if (every) return true; const a = at(i - 1), b = at(i), c = at(i + 1), x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; return (x * u + y * v) / (Math.hypot(x, y) * Math.hypot(u, v) || 1) > .72; }, half = (a, b) => r2((a[0] + b[0]) / 2) + ' ' + r2((a[1] + b[1]) / 2);
    let d = closed ? 'M' + half(P[0], P[1]) : 'M' + r2(P[0][0]) + ' ' + r2(P[0][1]); for (let i = 1; i < (closed ? n + 1 : n - 1); i++) { const p = at(i); d += bends(i) ? 'Q' + r2(p[0]) + ' ' + r2(p[1]) + ' ' + half(p, at(i + 1)) : 'L' + r2(p[0]) + ' ' + r2(p[1]) + (closed && i === n ? 'L' + half(p, at(i + 1)) : ''); } return closed ? d + 'Z' : d + 'L' + r2(P[n - 1][0]) + ' ' + r2(P[n - 1][1]);
  };
  /* the same line with a point every so often. Corners stay where they are */
  function walk(P, gap) {
    const o = [P[0]]; let rest = gap; for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue; let t = rest; while (t < l) { o.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); t += gap; } rest = t - l;
      const c = P[i + 1]; if (c) { const m = Math.hypot(c[0] - b[0], c[1] - b[1]); if (m > .5 && l > .5 && ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / l / m < .72) { o.push([b[0], b[1]]); rest = gap; } }
    } const z = P[P.length - 1], q = o[o.length - 1]; if (Math.hypot(z[0] - q[0], z[1] - q[1]) > gap * .35 || o.length < 2) o.push([z[0], z[1]]); else o[o.length - 1] = [z[0], z[1]]; return o;
  }
  /* a line that only runs along the edge of the sheet is where a shape was cut off, and nobody would draw it. A picture with a whole frame keeps it */
  const rim = (a, b, W, H) => (a[0] < 2 && b[0] < 2 && 1) || (a[0] > W - 2 && b[0] > W - 2 && 2) || (a[1] < 2 && b[1] < 2 && 3) || (a[1] > H - 2 && b[1] > H - 2 && 4) || 0;
  function framed(steps, W, H) { const e = [0, 0, 0, 0, 0]; for (const s of steps) if (!s.guide) for (const l of s.lines) for (const P of flat(l.d)) for (let i = 1; i < P.length; i++) e[rim(P[i - 1], P[i], W, H)] += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return e[1] > H * .8 && e[2] > H * .8 && e[3] > W * .8 && e[4] > W * .8; }
  function unrim(P, W, H) { if (!P.some((p, i) => i && rim(P[i - 1], p, W, H))) return [P]; const out = []; let c = [P[0]]; for (let i = 1; i < P.length; i++) { if (rim(P[i - 1], P[i], W, H)) { if (c.length > 1) out.push(c); c = [P[i]]; } else c.push(P[i]); } if (c.length > 1) out.push(c); return out.filter(q => long(q) > 5); }
  /* the part of a line that lies on the page */
  function trim(P, W, H) { if (P.every(p => p[0] >= -1 && p[1] >= -1 && p[0] <= W + 1 && p[1] <= H + 1)) return [P]; const out = []; let c = null; for (const p of walk(P, 2)) { if (p[0] < 1 || p[1] < 1 || p[0] > W - 1 || p[1] > H - 1) { c = null; continue; } if (!c) out.push(c = []); c.push(p); } return out.filter(q => q.length > 1); }

  /* ---------- the outline of a pencil stroke. q is x, y, half width, x, y, half width...; part 0 to 1 is how much of it is drawn ---------- */
  function outline(q, part = 1, fat = 0) {
    let d = ''; for (const s of q) {
      if (s.dot) { d += s.dot; continue; }
      const n = s.length / 3, from = s.from || 0, to = s.to || 1; let m = n; if (part < 1) { const k = (part - from) / (to - from || 1); if (k <= 0) continue; m = Math.max(2, Math.min(n, Math.ceil(n * Math.min(1, k)))); }
      const A = [], B = []; for (let i = 0; i < m; i++) { const x = s[i * 3], y = s[i * 3 + 1], w = s[i * 3 + 2] + fat, a = Math.max(0, i - 1) * 3, b = Math.min(m - 1, i + 1) * 3; let dx = s[b] - s[a], dy = s[b + 1] - s[a + 1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (!i) A.push([x - dx * w * .7, y - dy * w * .7]); A.push([x - dy * w, y + dx * w]); B.push([x + dy * w, y - dx * w]); if (i === m - 1) A.push([x + dx * w * .7, y + dy * w * .7]); } d += round2([...A, ...B.reverse()], true); }
    return d;
  }

  /* ---------- a whole drawing ---------- */
  function draw(d, name, pack = '') {
    const seed = seedOf(name), R = dice(seed), calm = STEADY.test(pack) ? .42 : 1, W = d.W, H = d.H, f = Array.from({ length: 8 }, () => R() * 6.283), n = d.steps.reduce((a, s) => a + s.lines.length, 0), busy = n > 260 ? 2 : n > 110 ? 1 : 0;
    /* nobody draws both halves of a face alike: the whole sheet is pulled about a little. Lines that meet still meet */
    const amp = 2.1 * calm, bend = p => [p[0] + amp * (Math.sin(p[1] * .031 + f[0]) + .55 * Math.sin(p[0] * .043 + p[1] * .021 + f[1])), p[1] + amp * (Math.sin(p[0] * .029 + f[2]) + .55 * Math.sin(p[1] * .047 - p[0] * .018 + f[3]))];
    /* the colour goes on after the lines, and not exactly inside them */
    const slip = calm < 1 ? 1 : 1.7, sx = (R() - .5) * slip * 1.4, sy = (R() - .5) * slip * 1.4, colour = p => { const q = bend(p); return [q[0] + sx + slip * Math.sin(p[1] * .057 + p[0] * .012 + f[4]), q[1] + sy + slip * Math.sin(p[0] * .061 + f[5])]; };
    const move = STUDY.test(pack) ? fitted(d) : null, pull = L => { if (move) for (const P of L) for (let i = 0; i < P.length; i++) P[i] = move(P[i]); return L; };
    const area = (s, how) => pull(flat(s)).map(P => { const Q = walk(P, Math.max(.8, Math.min(7, long(P) / 16))).map(how), a = Q[0], z = Q[Q.length - 1]; if (Q.length > 3 && Math.hypot(a[0] - z[0], a[1] - z[1]) < .5) Q.pop(); return round2(Q, true); }).join('');
    const page = [[-6, -6], [W + 6, -6], [W + 6, H + 6], [-6, H + 6]];
    const sheet = s => /^M0 0H\d+V\d+H0Z$/.test(s) ? 'M' + page.map(p => p.join(' ')).join('L') + 'Z' : null;
    const stroke = (P0, l, guide) => {
      const total = long(P0), w0 = Math.max(.2, l.w > 0 ? l.w : .3) * 1.42, out = [];
      /* a dot is pressed on and turned a little, so no two are alike */
      if (l.dot || total < 1.6) { let x = 0, y = 0; for (const p of P0) { x += p[0] / P0.length; y += p[1] / P0.length; } const wide = P0.reduce((a, p) => Math.max(a, Math.hypot(p[0] - x, p[1] - y)), 0), c = bend([x, y]), r = (wide + w0) * (.9 + R() * .24), a = R() * 6.283, k = r * .2, m = r < 1.6 ? 6 : 11, Q = [c[0] - k, c[1], r, c[0] + k, c[1], r].map(r2); const o = []; for (let i = 0; i < m; i++) { const t = a + i / m * 6.283, u = r * (.92 + R() * .18) * (1 + .1 * Math.cos(2 * t + a)); o.push([c[0] + u * Math.cos(t), c[1] + u * Math.sin(t)]); } Q.dot = round2(o, true, true); out.push(Q); return out; }
      const a = P0[0], z = P0[P0.length - 1], round = total > 26 && Math.hypot(a[0] - z[0], a[1] - z[1]) < 1.6; let P = walk(P0, total > 30 && !busy ? 3 : total > 12 ? 3.6 : Math.max(1.2, total / 4));
      /* a closed shape runs on a little past where it began, just beside it */
      if (round && !guide) { const more = Math.min(3 + R() * 6, total * .07) * (calm < 1 ? .5 : 1), side = (R() - .35) * 1.9 * calm; let s = 0; const add = []; for (let i = 1; i < P.length && s < more; i++) { s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], q = Math.hypot(dx, dy) || 1, k = Math.min(1, s / more) * side; add.push([P[i][0] - dy / q * k, P[i][1] + dx / q * k]); } P = [...P, ...add]; }
      const m = P.length, A = Math.min(1.15, total * .011) * calm * (busy ? .6 : 1), a1 = R() * 6.283, a2 = R() * 6.283, a3 = R() * 6.283, b1 = R() * 6.283, b2 = R() * 6.283, lean = .9 + R() * .24, Q = []; let s = 0; const T = long(P) || 1, near = calm * Math.min(1, total / 34), off = [(R() - .5) * .7 * near, (R() - .5) * .7 * near];   /* small writing keeps its shape */
      for (let i = 0; i < m; i++) {
        const p = P[i], u = P[Math.max(0, i - 1)], v = P[Math.min(m - 1, i + 1)]; if (i) s += Math.hypot(p[0] - u[0], p[1] - u[1]); let dx = v[0] - u[0], dy = v[1] - u[1]; const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q;
        const end = Math.min(1, Math.min(s, T - s) / 22), k = A * end * (Math.sin(s / 21 + a1) + .55 * Math.sin(s / 8.5 + a2)) + (total > 14 ? .16 * calm * Math.sin(s / 1.9 + a3) : 0), c = bend(p);
        /* pressing: harder in the middle, soft where the pencil lands and softer where it leaves */
        const soft = Math.min(1, T / 40) * (calm < 1 ? .5 : 1), land = Math.min(1, 1 - soft * .4 * (1 - Math.min(1, s / Math.min(9, T * .3)))), leave = Math.min(1, 1 - (.16 + soft * .56) * (1 - Math.min(1, (T - s) / Math.min(16, T * .42)))), press = lean * (1 + .17 * Math.sin(s / 27 + b1) + .1 * Math.sin(s / 9.5 + b2)) * (guide ? 1 : land * leave);
        Q.push(r2(c[0] + off[0] - dy * k), r2(c[1] + off[1] + dx * k), r2(w0 * press));
      }
      out.push(Q);
      /* now and then a long line is gone over again, lightly */
      if (!guide && !busy && calm === 1 && total > 75 && l.w >= .75 && R() < .42) { const i0 = Math.floor(m * R() * .4), i1 = Math.min(m, i0 + Math.max(8, Math.floor(m * (.22 + R() * .3)))), g = (R() < .5 ? -1 : 1) * (1 + R() * .9), S = []; for (let i = i0; i < i1; i++) { const u = Math.max(0, i - 1) * 3, v = Math.min(m - 1, i + 1) * 3, dx = Q[v] - Q[u], dy = Q[v + 1] - Q[u + 1], q = Math.hypot(dx, dy) || 1, e = (i - i0) / (i1 - i0 - 1 || 1), k = g * Math.sin(Math.PI * Math.min(1, .25 + e * .9)); S.push(r2(Q[i * 3] - dy / q * k), r2(Q[i * 3 + 1] + dx / q * k), r2(w0 * .5 * Math.sin(Math.PI * (.12 + e * .76)))); } S.from = i0 / m; S.to = i1 / m; S.again = 1; out.push(S); }
      return out;
    };
    const whole = framed(d.steps, W, H), steps = d.steps.map(s => ({ ...s, lines: Array.from(s.lines).flatMap(l => {
      const L = pull(flat(l.d)).filter(P => l.dot || s.lines.length < 2 || long(P) > .05).flatMap(P => whole ? [P] : unrim(P, W, H)).flatMap(P => trim(P, W, H)); if (!L.length) return [];
      const q = L.flatMap((P, i) => { const S = stroke(P, l, s.guide); if (L.length > 1) S.forEach(x => { x.from = (i + (x.from || 0)) / L.length; x.to = (i + (x.to || 1)) / L.length; }); return S; }), main = q[0];
      const c = []; for (let i = 0; i < main.length; i += 3) c.push(r1(main[i]) + ' ' + r1(main[i + 1]));
      return [{ d: 'M' + c.join('L'), l: l.l, w: Math.max(.16, l.w > 0 ? l.w : .3), dot: l.dot, o: outline(q), q: q.map(x => ({ p: Array.from(x), from: x.from || 0, to: x.to || 1, ...(x.again ? { again: 1 } : {}) })) }];
    }) })).filter(s => s.lines.length);
    return { ...d, steps, fills: d.fills.map(q => ({ ...q, d: sheet(q.d) || area(q.d, colour) })), clips: d.clips.map(c => sheet(c) || area(c, colour)), ...(move ? { grads: d.grads.map(g => { const p = move([g.x, g.y]); return { ...g, x: p[0], y: p[1] }; }) } : {}), paper: mediumOf(pack), hand: 1 };
  }
  const part = (q, k, fat) => outline(q.map(s => Object.assign(s.p.slice(), { from: s.from, to: s.to })), k, fat);

  /* where the tip of the pencil is when part k of a line is done */
  const at = (l, k) => { const M = l.q.filter(s => !s.again), s = M.find(s => k <= s.to) || M[M.length - 1], n = s.p.length / 3, t = Math.max(0, Math.min(1, (k - s.from) / (s.to - s.from || 1))) * (n - 1), i = Math.min(n - 2, Math.floor(t)), u = t - i, a = i * 3; return n < 2 ? { x: s.p[0], y: s.p[1] } : { x: s.p[a] + (s.p[a + 3] - s.p[a]) * u, y: s.p[a + 1] + (s.p[a + 4] - s.p[a + 1]) * u }; };

  /* ---------- the tooth of the paper. Two little pictures that hold only how much of the paper shows through ---------- */
  const N = 256, smooth = t => t * t * (3 - 2 * t);
  const noise = (seed, step) => { const R = dice(seed), g = Math.round(N / step), L = Float32Array.from({ length: g * g }, R); return (x, y) => { x = ((x / step) % g + g) % g; y = ((y / step) % g + g) % g; const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), i2 = (i + 1) % g, j2 = (j + 1) % g; return (L[j * g + i] * (1 - u) + L[j * g + i2] * u) * (1 - v) + (L[j2 * g + i] * (1 - u) + L[j2 * g + i2] * u) * v; }; };
  let tooth = null;
  /* kind 'line': fine grain for graphite. 'fill': the slanting strokes of a coloured pencil. 'wash': pale pools where the water stood, with a rim where it dried. 'brush': long marks of a paint brush. Gives see-through values 0 to 255.
     q: how many dots lie on one unit. The same paper, only finer, so that it does not go soft on a 4K screen or in a 4K picture */
  const grain = (kind, q = 1) => { const key = kind + q; tooth = tooth || {}; if (tooth[key]) return tooth[key]; const M = N * q, o = new Uint8ClampedArray(M * M), a = noise(11, 2), b = noise(12, 4), c = noise(13, 32), e = noise(14, 64), R = dice(5);
    if (kind === 'line') for (let i = 0; i < M * M; i++) { const x = i % M / q, y = (i / M | 0) / q, v = a(x, y) * .55 + b(x, y) * .3 + R() * .35; o[i] = v > .7 ? Math.min(120, (v - .7) * 520) : 0; }
    else if (kind === 'wash') { const f = noise(31, 16), g = noise(32, 8); for (let i = 0; i < M * M; i++) { const x = i % M / q, y = (i / M | 0) / q, X = x + 12 * (c(x, y) - .5), Y = y + 12 * (f(x, y) - .5), v = .46 * e(X, Y) + .28 * c(X, Y) + .16 * f(x, y) + .1 * g(x, y), rim = Math.max(0, 1 - Math.abs(v - .5) / .012) * 26; o[i] = Math.max(0, Math.min(105, (v - .47) * 420) + rim + (a(x, y) - .5) * 16 + (R() - .5) * 6); } }
    else if (kind === 'brush') { const rows = 128, tone = Array.from({ length: rows }, () => R()), at0 = Array.from({ length: rows }, () => R() * 6.283); for (let i = 0; i < M * M; i++) { const x = i % M / q, y = (i / M | 0) / q, k = (((y + 5 * (e(x, y) - .5) * 2 + 1.5 * Math.sin(x / N * 6.283)) / 2) % rows + rows) % rows, r = Math.floor(k), u = smooth(k - r), n2 = (r + 1) % rows, kk = r => tone[r] * (.55 + .45 * Math.sin(x / N * 6.283 * (1 + r % 3) + at0[r])), v = kk(r) * (1 - u) + kk(n2) * u; o[i] = Math.max(0, Math.min(92, (v - .42) * 170 + (e(x, y) - .5) * 40 + (b(x, y) - .5) * 26 + (R() - .5) * 8)); } }
    else { /* strokes run up to the right. The sums are whole numbers of turns across the picture, so that it repeats without a seam */
      const rows = 64, tone = Array.from({ length: rows }, () => R()), dr = Array.from({ length: rows }, () => R() * 6.283); for (let i = 0; i < M * M; i++) { const x = i % M / q, y = (i / M | 0) / q, t = (x + y * 1) / N * 1, across = ((x * 1 + y * 2) / N * 32 + 1.1 * (c(x, y) - .5) * 2) % rows, k = ((across % rows) + rows) % rows, r = Math.floor(k), u = k - r, edge = Math.min(u, 1 - u) * 2, w = .5 + .5 * Math.sin(t * 6.283 * 2 + dr[r]); const v = (1 - smooth(Math.min(1, edge * 1.6))) * (.35 + .65 * w) * (.4 + .6 * tone[r]) + (a(x, y) * .6 + R() * .4 - .62) * 1.1 + (e(x, y) - .45) * .5; o[i] = Math.max(0, Math.min(150, v * 190)); } }
    return tooth[key] = o; };
  /* as a canvas of one colour, to lay over a drawing or to take away from it */
  const paper = (kind, make, q = 1, rgb = [253, 253, 251]) => { const M = N * q, g = grain(kind, q), c = make(M, M), x = c.getContext('2d'), p = x.createImageData(M, M); for (let i = 0; i < M * M; i++) { p.data[i * 4] = rgb[0]; p.data[i * 4 + 1] = rgb[1]; p.data[i * 4 + 2] = rgb[2]; p.data[i * 4 + 3] = g[i]; } x.putImageData(p, 0, 0); return c; };
  /* Shading instead of coloring. Every color gets a graphite of its own: as light or dark as the color is, a red a little darker and a green a little lighter so that the two stay apart,
     and with a breath of the color left in it, the way tinted graphite pencils have it. White stays paper */
  const leads = new Map(); let ask = null;
  function lead(c) {
    const was = leads.get(c); if (was) return was; let s = c;
    if (!/^#[0-9a-f]{6}$/i.test(s)) { if (!ask) ask = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')).getContext('2d'); ask.fillStyle = '#888888'; ask.fillStyle = c; s = ask.fillStyle; }
    const m = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : (s.match(/[\d.]+/g) || [136, 136, 136]).map(Number), [r, g, b] = m.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), p = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const L = .2104542553 * l + .793617785 * p - .0040720468 * q, A = 1.9779984951 * l - 2.428592205 * p + .4505937099 * q, B = .0259040371 * l + .7827717662 * p - .808675766 * q, C = Math.hypot(A, B), H = Math.atan2(B, A);
    const t = Math.max(0, Math.min(1, L - C * .42 * Math.cos(H - .17))), T = .31 + .675 * t ** 1.4, K = Math.min(.019, C * .115), a = K * Math.cos(H) - .001, e = K * Math.sin(H) - .003 * (1 - t);
    const x = (T + .3963377774 * a + .2158037573 * e) ** 3, y = (T - .1055613458 * a - .0638541728 * e) ** 3, z = (T - .0894841775 * a - 1.291485548 * e) ** 3;
    const out = [4.0767416621 * x - 3.3077115913 * y + .2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - .3413193965 * z, -.0041960863 * x - .7034186147 * y + 1.707614701 * z].map(v => Math.round(255 * Math.max(0, Math.min(1, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))));
    const k = m.length > 3 ? `rgba(${out},${m[3]})` : '#' + out.map(v => v.toString(16).padStart(2, '0')).join(''); leads.set(c, k); return k;
  }
  const shade = d => ({ ...d, fills: d.fills.map(q => q.c[0] === '@' ? q : { ...q, c: lead(q.c) }), grads: d.grads.map(g => ({ ...g, c: g.c.map(lead) })) });
  return { draw, outline, part, at, paper, flat, N, lead, shade };
})();
if (typeof module !== 'undefined') module.exports = HAND;
