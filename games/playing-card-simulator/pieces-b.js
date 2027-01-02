'use strict';
/* Four more boards for the 3D table: enamel beetles that grow part by part, a score pad with
   pencil crosses, paper bingo cards with ink dabs, and a battlefield with two toy armies. */
function morePieces(E, H) {
  const { plate, slab, tex, canvas, seeded, mesh, font, fit, TH, now, lerp, finish, stamp, group, at } = H, T3 = E.THREE, PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T3.Vector3(x, y, z), M = new T3.Matrix4(), q1 = new T3.Quaternion(), e1 = new T3.Euler(), p1 = V(0, 0, 0), s1 = V(1, 1, 1);
  const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  /* ---------- shapes ---------- */
  /* a bent limb: a tube along a curve whose thickness changes on the way */
  function limb(points, radii, n = 26, m = 10) {
    const c = new T3.CatmullRomCurve3(points.map(p => V(...p)), false, 'centripetal'), pos = [], idx = [], up = V(0, 1, 0), a = V(0, 0, 0), b = V(0, 0, 0);
    for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), f = t * (radii.length - 1), k = Math.min(radii.length - 2, f | 0), r = lerp(radii[k], radii[k + 1], f - k) * (t < .03 || t > .97 ? .55 : 1); a.copy(up).addScaledVector(d, -up.dot(d)); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(d, a); for (let j = 0; j <= m; j++) { const q = j / m * TAU, x = Math.cos(q) * r, y = Math.sin(q) * r; pos.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = i * (m + 1) + j, v = u + m + 1; idx.push(u, u + 1, v, v, u + 1, v + 1); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.curve = c; return g;
  }
  /* a domed shell: w(t) and h(t) are its half width and its height along its length, t from -1 to 1 */
  function dome(s, wm, nu = 44, nv = 64) {
    const pos = [], uv = [], idx = []; for (let i = 0; i <= nu; i++) { const t = -Math.cos(i / nu * PI), W = s.w(t), h = s.h(t); for (let j = 0; j <= nv; j++) { const a = j / nv * PI, x = -Math.cos(a) * W; pos.push(x, Math.sin(a) * h, s.z + t * s.l); uv.push(.5 + x / (2 * wm), .5 - t / 2); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /* several shapes as one, each in its own colour */
  function merge(list) {
    const pos = [], nor = [], col = [], idx = [], c = new T3.Color(); let n = 0; for (const [g, color] of list) { const p = g.attributes.position, q = g.attributes.normal; c.set(color); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(q.getX(i), q.getY(i), q.getZ(i)); col.push(c.r, c.g, c.b); } if (g.index) for (const i of g.index.array) idx.push(i + n); else for (let i = 0; i < p.count; i++) idx.push(i + n); n += p.count; g.dispose(); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  }
  /* a small printed die that says which number is meant */
  function pip(c, x, y, s, n) { c.save(); c.shadowColor = 'rgba(40,20,0,.35)'; c.shadowBlur = s * .1; c.shadowOffsetY = s * .05; c.fillStyle = '#fffef8'; c.beginPath(); c.roundRect(x - s / 2, y - s / 2, s, s, s * .17); c.fill(); c.restore(); c.strokeStyle = 'rgba(40,24,10,.55)'; c.lineWidth = s * .035; c.stroke(); c.fillStyle = '#1a1410'; for (const p of [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n]) { c.beginPath(); c.arc(x + (p % 3 - 1) * s * .26, y + ((p / 3 | 0) - 1) * s * .26, s * .095, 0, 7); c.fill(); } }
  const grain = (c, x, y, w, h, a, b, R, n) => { if (photoLib.wood(c, x, y, w, h, a, b, R)) return; const g = c.createLinearGradient(0, y, 0, y + h); for (let i = 0; i <= 14; i++) g.addColorStop(i / 14, i & 1 ? a : b); c.fillStyle = g; c.fillRect(x, y, w, h); for (let i = 0; i < n; i++) { c.strokeStyle = i % 3 ? 'rgba(40,16,4,.14)' : 'rgba(255,214,160,.13)'; c.lineWidth = .5 + R() * 2; const q = y + R() * h, d = (R() - .5) * 14; c.beginPath(); c.moveTo(x, q); c.bezierCurveTo(x + w * .3, q + d, x + w * .7, q - d, x + w, q + d * .4); c.stroke(); } };

  /* ========== Beetle: a tray of paper cards, and on each card a beetle grows ========== */
  const egg = (t, p) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), p))), SH = {
    body: { z: .1, l: .27, w: t => .18 * egg(t, t < 0 ? 3.4 : 2.1) * (1 - .05 * t), h: t => .115 * egg(t, t < 0 ? 3 : 2.2) },
    neck: { z: -.198, l: .078, w: t => .14 * egg(t, 2.8) * (1 + .1 * t), h: t => .092 * egg(t, 2.6) },
    head: { z: -.31, l: .062, w: t => .09 * egg(t, 2.5) * (1 + .12 * t), h: t => .064 * egg(t, 2.4) },
    tail: { z: .42, l: .1, w: t => .095 * (1 - (t + 1) / 2 * .92), h: t => .056 * (1 - (t + 1) / 2 * .8) }
  }, LEG = [[[.1, -.17], [.235, -.235], [.3, -.36], [.33, -.43]], [[.15, .03], [.3, .02], [.39, .11], [.425, .19]], [[.135, .2], [.275, .265], [.335, .4], [.372, .48]]], LH = [.035, .075, .024, .006], LR = [.021, .0175, .0105, .005], ANT = [[.036, -.35], [.085, -.44], [.175, -.5], [.275, -.465]], AH = [.045, .07, .06, .034], AR = [.0085, .0075, .007, .0075];
  const side = (l, h, u) => l.map(([x, z], i) => [x * u, h[i], z]), legAt = (n, i) => side(LEG[n > 4 ? i >> 1 : (i >> 1) * 2], LH, i & 1 ? -1 : 1), BUG = [['#12924f', '#06401f', '#e2c04a'], ['#c0262e', '#4f0810', '#f0a640'], ['#2261c4', '#0a1f5c', '#6fd3e6'], ['#d08a14', '#5e3606', '#ffe08a']];
  const beetle = {
    size: s => [s.cols + (s.cols + 1) * .07, s.rows * 1.24 + (s.rows + 1) * .07], ratio(s) { const [w, h] = beetle.size(s); return h / w; },
    /* the middle of a card and its width */
    card(s, i) { const [W] = beetle.size(s), r = Math.floor(i / s.cols), n = Math.min(s.cols, s.n - r * s.cols); return [(W / 2 + (i % s.cols - (n - 1) / 2) * 1.07) / W, (.69 + r * 1.31) / W, 1 / W]; }, cell: (s, i) => beetle.card(s, i).slice(0, 2),
    print(s) {
      return plate(beetle.ratio(s), 0x3a1c0e, (c, w, h) => {
        const R = seeded(43); grain(c, 0, 0, w, h, '#7c4626', '#8f5831', R, 420); c.strokeStyle = 'rgba(30,10,2,.7)'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); c.strokeStyle = 'rgba(255,220,170,.22)'; c.lineWidth = 1.2; c.strokeRect(9.5, 9.5, w - 19, h - 19);
        for (let i = 0; i < s.n; i++) {
          const [cx, cy, k] = beetle.card(s, i).map(v => v * 1000), x = cx - k / 2, y = cy - k * .62, hh = k * 1.24, b = k * .93, X = v => cx + v * b, Y = v => cy + v * b + k * .035;
          c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = k * .03; c.shadowOffsetY = k * .012; c.fillStyle = '#f2ead6'; c.fillRect(x, y, k, hh); c.restore(); const g = c.createLinearGradient(x, y, x + k, y + hh); g.addColorStop(0, '#f8f2e2'); g.addColorStop(1, '#ebe0c6'); c.fillStyle = g; c.fillRect(x, y, k, hh);
          for (let q = 0; q < 260; q++) { c.fillStyle = q & 1 ? 'rgba(120,90,50,.07)' : 'rgba(255,255,255,.3)'; c.fillRect(x + R() * k, y + R() * hh, k * .003 + R() * k * .012, k * .003); } c.strokeStyle = 'rgba(70,46,20,.6)'; c.lineWidth = k * .004; c.strokeRect(x + k * .03, y + k * .03, k * .94, hh - k * .06); c.lineWidth = k * .002; c.strokeRect(x + k * .04, y + k * .04, k * .92, hh - k * .08);
          /* a faint drawing shows what is still missing */
          const line = 'rgba(70,46,24,.5)', soft = '#e3d7bb', curve = (p, r) => { const q = new T3.CatmullRomCurve3(p.map(v => V(...v)), false, 'centripetal').getPoints(26), go = (ww, col) => { c.strokeStyle = col; c.lineWidth = ww; c.beginPath(); q.forEach(v => c.lineTo(X(v.x), Y(v.z))); c.stroke(); }; c.lineCap = c.lineJoin = 'round'; go(b * (r * 2 + .009), 'rgba(96,68,38,.62)'); go(b * r * 2, soft); };
          const shell = o => { c.beginPath(); for (let q = 0; q <= 40; q++) { const t = -Math.cos(q / 40 * PI); c.lineTo(X(o.w(t)), Y(o.z + t * o.l)); } for (let q = 40; q >= 0; q--) { const t = -Math.cos(q / 40 * PI); c.lineTo(X(-o.w(t)), Y(o.z + t * o.l)); } c.closePath(); c.fillStyle = soft; c.fill(); c.strokeStyle = line; c.lineWidth = k * .005; c.stroke(); };
          for (let q = 0; q < s.legs; q++) curve(legAt(s.legs, q), .0125); for (const u of [1, -1]) curve(side(ANT, AH, u), .007); shell(SH.tail); shell(SH.body); shell(SH.neck); shell(SH.head); c.beginPath(); c.moveTo(X(0), Y(-.12)); c.lineTo(X(0), Y(.37)); c.stroke(); for (const u of [1, -1]) { c.beginPath(); c.arc(X(.082 * u), Y(-.325), b * .027, 0, 7); c.fillStyle = soft; c.fill(); c.stroke(); }
          pip(c, X(0), Y(.1), k * .11, 1); pip(c, X(0), Y(-.31), k * .07, 2); pip(c, X(0), Y(.43), k * .056, 6); for (const u of [1, -1]) { pip(c, X((s.legs > 4 ? .415 : .36) * u), Y(s.legs > 4 ? .295 : .1), k * .056, 3); pip(c, X(.185 * u), Y(-.345), k * .05, 4); pip(c, X(.345 * u), Y(-.455), k * .056, 5); }
        }
      }, false);
    },
    build(s, g) {
      const st = g.st = { bugs: [] }, plain = (color, o) => new T3.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .8, clearcoatRoughness: .12, envMapIntensity: .8, ...o }), nu = E.touch ? 30 : 46, nv = E.touch ? 44 : 72;
      for (let i = 0; i < s.n; i++) {
        const [A, B, C] = BUG[i % 4], bug = { g: new T3.Group(), parts: [[], [], [], [], [], []], won: 0 }, [cx, cy, k] = beetle.card(s, i); bug.g.position.set(cx - .5, TH, cy + k * .035 - beetle.ratio(s) / 2); bug.g.scale.setScalar(k * .93); g.add(bug.g); st.bugs.push(bug);
        const add = (n, ...m) => { const p = new T3.Group(); p.add(...m); p.visible = false; bug.g.add(p); bug.parts[n].push({ g: p, on: false, a: null }); };
        /* the shell seen from above: colour, a golden rim, fine grooves and the seam between the wings */
        const draw = (sh, wm, wing) => (c, w, h) => {
          const X = x => (x / wm + 1) / 2 * w, Y = t => (t + 1) / 2 * h, g = c.createRadialGradient(w * .42, h * .36, 0, w / 2, h / 2, h * .62); g.addColorStop(0, A); g.addColorStop(.55, A); g.addColorStop(1, B); c.fillStyle = g; c.fillRect(0, 0, w, h);
          const rim = (f, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; for (const u of [1, -1]) { c.beginPath(); for (let q = 2; q <= 58; q++) { const t = -Math.cos(q / 60 * PI); c.lineTo(X(sh.w(t) * f * u), Y(t)); } c.stroke(); } };
          if (wing) { for (let q = 1; q < 9; q++) { rim(q / 9.2, 'rgba(0,0,0,.34)', w * .006); rim(q / 9.2 - .012, 'rgba(255,255,255,.13)', w * .004); } rim(.62, C + '66', w * .035); const R = seeded(9 + i); c.fillStyle = 'rgba(0,0,0,.22)'; for (let q = 0; q < 500; q++) { const t = R() * 2 - 1, x = (Math.floor(R() * 9) + .5) / 9.2 * sh.w(t) * (R() < .5 ? 1 : -1); c.beginPath(); c.arc(X(x), Y(t), w * .0035, 0, 7); c.fill(); } c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(w / 2 - w * .005, h * .03, w * .01, h); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(w / 2 + w * .006, h * .03, w * .005, h); c.fillStyle = B; c.beginPath(); c.moveTo(w * .42, 0); c.lineTo(w * .58, 0); c.lineTo(w / 2, h * .1); c.fill(); }
          else { const R = seeded(19 + i); c.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 0; q < 260; q++) { c.beginPath(); c.arc(R() * w, R() * h, w * .005, 0, 7); c.fill(); } const q = c.createLinearGradient(w * .47, 0, w * .53, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.45)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(w * .46, h * .15, w * .08, h * .7); }
          rim(.965, C, w * .03); rim(.93, 'rgba(0,0,0,.35)', w * .008);
        };
        const shell = (sh, wm, wing, px) => { const cv = canvas(px, Math.round(px * sh.l / wm), draw(sh, wm, wing)); return mesh(dome(sh, wm, nu, nv), new T3.MeshPhysicalMaterial({ map: tex(cv), bumpMap: tex(cv, { colorSpace: T3.NoColorSpace }), bumpScale: 1.1, metalness: .42, roughness: .25, clearcoat: 1, clearcoatRoughness: .05, iridescence: .5, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 420], envMapIntensity: .95 })); };
        add(0, shell(SH.body, .184, true, 512), shell(SH.neck, .156, false, 320));
        const dark = plain(B, { metalness: .35 }), gold = plain(C, { metalness: .75, roughness: .28 }), jaw = u => mesh(limb([[.03 * u, .024, -.36], [.052 * u, .026, -.398], [.016 * u, .022, -.428]], [.014, .011, .003], 14, 8), dark); add(1, shell(SH.head, .104, false, 256), jaw(1), jaw(-1));
        for (let q = 0; q < s.legs; q++) { const l = legAt(s.legs, q), knee = mesh(new T3.SphereGeometry(.0185, 14, 10), gold); knee.position.set(l[1][0], l[1][1] + .002, l[1][2]); add(2, mesh(limb(l, LR), dark), knee); }
        for (const u of [1, -1]) { const eye = mesh(new T3.SphereGeometry(.0275, 20, 14), plain('#fff6dc', { roughness: .15 })), ink = mesh(new T3.SphereGeometry(.0145, 16, 12), plain('#0b0908', { roughness: .08, clearcoat: 1 })); eye.position.set(.082 * u, .036, -.325); ink.position.set(.087 * u, .053, -.333); add(3, eye, ink); }
        for (const u of [1, -1]) { const l = limb(side(ANT, AH, u), AR, 28, 8), beads = [.3, .44, .57, .69, .8, .9, 1].map((t, j) => { const b = mesh(new T3.SphereGeometry(j > 5 ? .0165 : .0112, 12, 9), j > 5 ? gold : dark); b.position.copy(l.curve.getPoint(t)); return b; }); add(4, mesh(l, dark), ...beads); }
        add(5, mesh(dome(SH.tail, .1, 20, 30), gold), ...[-.35, .1, .5].map(t => { const r = mesh(new T3.TorusGeometry(1, .07, 8, 30, PI), dark), w = SH.tail.w(t); r.scale.set(w * 1.02, SH.tail.h(t) * 1.04, .09); r.position.set(0, 0, SH.tail.z + t * SH.tail.l); return r; }), ...[1, -1].map(u => mesh(limb([[.012 * u, .014, .505], [.026 * u, .016, .54], [.05 * u, .006, .572]], [.006, .005, .002], 12, 7), dark)));
      }
    },
    sync(_, w, b) {
      const st = b.g.st; let late = 0; for (const o of w.bugs) { const bug = st.bugs[o.k]; if (!bug) continue; if (bug.won !== o.won) { bug.won = o.won; bug.t0 = now() + 420; } o.v.forEach((n, j) => bug.parts[j].forEach((p, i) => { const on = i < n; if (p.on === on) return; p.on = on; if (E.calm) { p.a = null; p.g.visible = on; p.g.position.y = 0; p.g.scale.setScalar(1); } else p.a = { t0: now() + (on ? 60 + 150 * late++ : 0), on }; })); } E.dirty();
    },
    tick(b) {
      const time = now(); let busy = false; for (const bug of b.g.st.bugs) {
        for (const l of bug.parts) for (const p of l) { const a = p.a; if (!a) continue; busy = true; const t = (time - a.t0) / (a.on ? 340 : 240); if (t < 0) continue; if (!a.on) { p.g.position.y = .8 * t * t; p.g.scale.setScalar(Math.max(.01, 1 - t)); if (t >= 1) { p.g.visible = false; p.g.scale.setScalar(1); p.a = null; } continue; } p.g.visible = true; if (t < 1) p.g.position.y = .9 * (1 - t * t); else { if (!a.hit) { a.hit = true; E.tock(.55); } const u = (t - 1) / .45; p.g.position.y = u < 1 ? .035 * Math.sin(PI * u) : 0; if (u >= 1) p.a = null; } }
        if (bug.won && bug.t0) { const t = (time - bug.t0) / 1500; if (t >= 0) { busy = true; if (t >= 1 || E.calm) { bug.g.rotation.y = 0; bug.t0 = 0; } else bug.g.rotation.y = Math.sin(time / 46) * .075 * Math.sin(PI * t); } }
      } if (busy) E.dirty();
    }
  };

  /* ========== marks on paper, and what makes them: a pencil or a bingo dabber ========== */
  const tools = new Map(); let strokes = null, blots = null;
  const inkMat = (map, o) => new T3.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .75, envMapIntensity: .2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
  function strokeParts() {
    if (strokes) return strokes; const map = tex(canvas(512, 512, (c, w) => { const R = seeded(77); for (let r = 0; r < 4; r++) { const y0 = r * 128 + 64, bow = (R() - .5) * 26, w0 = 15 + R() * 4; for (let i = 0; i < 1500; i++) { const t = R(), x = 14 + t * (w - 28), y = y0 + Math.sin(t * PI) * bow + Math.sin(t * 9 + r) * 2, k = w0 * (t < .06 ? .5 + t * 8 : t > .9 ? 1 - (t - .9) * 5 : 1) * (.9 + .1 * Math.sin(t * 17 + r)); c.fillStyle = i % 4 ? 'rgba(26,27,34,.5)' : 'rgba(58,60,72,.4)'; c.beginPath(); c.ellipse(x, y + (R() - .5) * k, 5 + R() * 6, 1 + R() * 2.2, 0, 0, 7); c.fill(); } } }));
    const geo = [0, 1, 2, 3].map(r => { const g = new T3.PlaneGeometry(1, .25), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - (r + 1 - U.getY(i)) / 4); g.rotateX(-PI / 2); g.translate(.5, 0, 0); return g; }); return strokes = { geo, mat: inkMat(map) };
  }
  function blotParts() {
    if (blots) return blots; const draw = k => tex(canvas(256, 256, (c, w) => { const R = seeded(5 + k * 31), pts = []; for (let i = 0; i < 22; i++) pts.push(1 + (R() - .5) * .07); c.translate(w / 2, w / 2); const path = f => { c.beginPath(); for (let i = 0; i <= 88; i++) { const a = i / 88 * TAU, q = i / 4, n = q | 0, r = lerp(pts[n % 22], pts[(n + 1) % 22], q - n) * 112 * f; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }; path(1); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.globalCompositeOperation = 'destination-out'; const g = c.createRadialGradient(-10, -12, 10, 0, 0, 112); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(.72, 'rgba(0,0,0,.24)'); g.addColorStop(.9, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${.05 + R() * .12})`; c.beginPath(); c.arc((R() - .5) * 200, (R() - .5) * 200, 2 + R() * 9, 0, 7); c.fill(); } }));
    const g = new T3.PlaneGeometry(1, 1); g.rotateX(-PI / 2); return blots = { geo: g, maps: [0, 1, 2].map(draw), mats: new Map() };
  }
  const DAB = [0xd01038, 0x1b55c4];
  function markMake(w, K, spec, n) {
    const o = { t: w.t, at: w.at, g: new T3.Group(), done: false }, [x, y, ww, hh] = K.rect(spec, w.at), r = k => hash(w.at * 7 + k + n * 13) - .5; o.g.position.set(x + ww / 2 - .5, (K.th || TH) + .0004, y + hh / 2 - K.ratio(spec) / 2);
    if (w.t === 'w') { const a = ww * .3, b = hh * .22; o.s = [{ A: [-a, -b], B: [-a * .2, b] }, { A: [a * .2, -b], B: [a, b] }]; }
    else if (w.t === 'x') { const P = strokeParts(), a = ww * .36, b = hh * .34; o.s = [[-a, -b, a, b], [a, -b, -a, b]].map(([x0, y0, x1, y1], i) => { const A = [x0 + r(i * 4) * ww * .14, y0 + r(i * 4 + 1) * hh * .14], B = [x1 + r(i * 4 + 2) * ww * .16, y1 + r(i * 4 + 3) * hh * .16], l = Math.hypot(B[0] - A[0], B[1] - A[1]), m = new T3.Mesh(P.geo[(w.at + i * 2 + n) % 4], P.mat); m.position.set(A[0], i * .0002, A[1]); m.rotation.y = -Math.atan2(B[1] - A[1], B[0] - A[0]); m.receiveShadow = true; m.renderOrder = 3 + i; m.visible = false; o.g.add(m); return { m, A, B, l }; }); }
    else { const P = blotParts(), k = w.at % 3, key = w.c + ':' + k; if (!P.mats.has(key)) P.mats.set(key, inkMat(P.maps[k], { color: DAB[w.c % 2], opacity: .86 })); const m = new T3.Mesh(P.geo, P.mats.get(key)); m.scale.setScalar(Math.min(ww, hh) * .84); m.position.set(r(1) * ww * .07, 0, r(2) * hh * .07); m.rotation.y = r(3) * 6; m.receiveShadow = true; m.renderOrder = 3; m.visible = false; o.g.add(m); o.m = m; }
    o.size = Math.min(ww, hh); return o;
  }
  const show = (o, i, f) => { if (o.t === 'w') return; if (o.t === 'x') { const q = o.s[i]; q.m.visible = f > .02; q.m.scale.set(Math.max(.02, f) * q.l, 1, q.l * .95); } else { o.m.visible = f > 0; } };
  const whole = o => { if (o.t === 'x') { show(o, 0, 1); show(o, 1, 1); } else show(o, 0, 1); o.done = true; };
  function pencilMake() {
    const g = new T3.Group(), cyl = (r0, r1, x0, x1, m, n = 24, flat) => { const c = new T3.CylinderGeometry(r1, r0, x1 - x0, n, 1); c.rotateZ(-PI / 2); c.translate((x0 + x1) / 2, 0, 0); if (flat) m.flatShading = true; const o = mesh(c, m); g.add(o); return o; }, P = (color, o) => new T3.MeshPhysicalMaterial({ color, roughness: .4, clearcoat: .6, clearcoatRoughness: .15, envMapIntensity: .6, ...o });
    cyl(.002, .0085, 0, .026, P(0x17181c, { roughness: .45, clearcoat: 0 })); cyl(.0085, .0295, .026, .125, P(0xe2b982, { clearcoat: 0, roughness: .7 })); cyl(.033, .033, .125, .86, P(0xe0a211), 6, true); cyl(.0335, .0335, .845, .862, P(0x1a1a1a), 6, true); const brass = P(0xd9a441, { metalness: 1, roughness: .28 }); cyl(.0325, .0325, .862, .93, brass); for (const x of [.874, .886, .906, .918]) cyl(.0345, .0345, x - .002, x + .002, brass); cyl(.031, .031, .93, .985, P(0xd9727a, { clearcoat: 0, roughness: .8 })); cyl(.031, .024, .985, 1, P(0xd9727a, { clearcoat: 0, roughness: .8 })); return g;
  }
  function dabberMake(c) {
    const g = new T3.Group(), col = DAB[c % 2], P = (color, o) => new T3.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: .8, clearcoatRoughness: .12, envMapIntensity: .7, ...o }), turn = (l, m) => { const q = new T3.LatheGeometry(l.map(p => new T3.Vector2(...p)), 48); q.rotateZ(-PI / 2); g.add(mesh(q, m)); };
    turn([[0, 0], [.085, .004], [.112, .02], [.12, .05], [.12, .1]], P(new T3.Color(col).multiplyScalar(.8), { roughness: .9, clearcoat: 0 })); turn([[.12, .1], [.15, .1], [.158, .11], [.158, .2], [.15, .212], [.13, .214]], P(0xf3efe4));
    const label = tex(canvas(1024, 512, (x, w, h) => { const q = new T3.Color(col), css = k => '#' + q.clone().multiplyScalar(k).getHexString(); x.fillStyle = css(1); x.fillRect(0, 0, w, h); x.fillStyle = '#fbf6e8'; x.fillRect(0, h * .2, w, h * .6); x.fillStyle = css(.85); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 5; i++) { x.save(); x.translate(w * i / 4, h / 2); x.rotate(-PI / 2); font(x, 118); x.fillText('Bingo', 0, 6); x.restore(); } x.fillStyle = css(.7); x.fillRect(0, h * .2, w, 8); x.fillRect(0, h * .8 - 8, w, 8); }));
    turn([[.13, .214], [.17, .235], [.198, .27], [.205, .3]], P(col)); turn([[.205, .3], [.205, .9]], P(0xffffff, { map: label })); turn([[.205, .9], [.2, .95], [.17, .985], [.1, 1], [0, 1]], P(col)); return g;
  }
  const WRITE = new T3.Quaternion().setFromUnitVectors(V(1, 0, 0), V(.52, .76, .4).normalize()), STAND = new T3.Quaternion().setFromUnitVectors(V(1, 0, 0), V(0, 1, 0));
  const homeOf = w => ({ p: V(w.x, 0, w.z).add(V(-.5, 0, 0).applyAxisAngle(E.AY, w.yaw).multiplyScalar(w.s)).setY((w.kind === 'pencil' ? .029 : .206) * w.s + (w.base || 0)), q: new T3.Quaternion().setFromAxisAngle(E.AY, w.yaw) });
  function toolsSync(list, b) {
    const seen = new Set(); for (const w of list) {
      seen.add(w.key); let o = tools.get(w.key); const h = homeOf(w); if (!o) { tools.set(w.key, o = { g: w.kind === 'pencil' ? pencilMake() : dabberMake(w.c), kind: w.kind, jobs: [], steps: [], at: null, rest: true }); group.add(o.g); if (!E.calm) { o.p = h.p.clone().add(V(0, 3, -9)); o.q = h.q.clone(); o.steps.push({ p: h.p, q: h.q, dur: 460, arc: 0, late: 620, end: true }); o.rest = false; } }
      const moved = !o.home || o.home.p.distanceTo(h.p) > .01 || o.s !== w.s; o.home = h; o.s = w.s; if (E.calm || (moved && o.rest)) { o.p = h.p.clone(); o.q = h.q.clone(); o.steps = []; o.at = null; o.rest = true; } else if (moved) for (const s of o.steps) if (s.end) { s.p = h.p; s.q = h.q; }
    }
    for (const [k, o] of tools) if (!seen.has(k)) { group.remove(o.g); H.throwAway(o.g); for (const j of o.jobs) whole(j.m); tools.delete(k); } toolsDraw();
  }
  function toolsDraw() { for (const o of tools.values()) { o.g.position.copy(o.p); o.g.quaternion.copy(o.q); o.g.scale.setScalar(o.s); } E.dirty(); }
  const rel = (b, m, x, z, up = 0) => V(b.x + (m.g.position.x + x) * b.w, m.g.position.y * b.w + up, b.z + (m.g.position.z + z) * b.w);
  function toolsTick(b) {
    let busy = false; const time = now(); for (const o of tools.values()) {
      if (!o.steps.length) {
        const j = o.jobs.shift(); if (j && b && !b.a) { const far = o.p.distanceTo(rel(b, j.m, 0, 0)), dur = Math.min(300, 130 + far * 22); o.rest = false; if (o.kind === 'pencil') { const [s, t] = j.m.s; o.steps.push({ p: rel(b, j.m, ...s.A), q: WRITE, dur, arc: Math.min(1.4, far * .2) }, { p: rel(b, j.m, ...s.B), q: WRITE, dur: 110, arc: 0, m: j.m, i: 0 }, { p: rel(b, j.m, ...t.A), q: WRITE, dur: 90, arc: .3 }, { p: rel(b, j.m, ...t.B), q: WRITE, dur: 120, arc: 0, m: j.m, i: 1, last: true }); } else { const c = [j.m.m.position.x, j.m.m.position.z]; o.steps.push({ p: rel(b, j.m, ...c, .5 * o.s), q: STAND, dur: dur + 60, arc: Math.min(1.4, far * .16) }, { p: rel(b, j.m, ...c), q: STAND, dur: 80, arc: 0, m: j.m, i: 0, last: true, dab: true }, { p: rel(b, j.m, ...c, .45 * o.s), q: STAND, dur: 120, arc: 0 }); } }
        else if (j) o.jobs.unshift(j); else if (!o.rest) o.steps.push({ p: o.home.p, q: o.home.q, dur: 330, arc: .9, end: true }); else continue;
      }
      busy = true; const s = o.steps[0]; if (!s) continue; if (!o.at) { o.at = time + (s.late || 0); o.from = { p: o.p.clone(), q: o.q.clone() }; if (s.m && !s.dab) E.slide(.1, 2.4); } const t = E.clamp((time - o.at) / s.dur, 0, 1); if (time < o.at) continue;
      const e = s.m && !s.dab ? t : E.io(t); o.p.lerpVectors(o.from.p, s.p, e); o.p.y += Math.sin(PI * t) * s.arc; o.q.slerpQuaternions(o.from.q, s.q, e); if (s.m && !s.dab) show(s.m, s.i, t);
      if (t === 1) { if (s.dab) { whole(s.m); E.tock(.35); } else if (s.last) whole(s.m); o.steps.shift(); o.at = null; if (s.end) { o.rest = true; E.tock(.25); } }
    } if (busy) toolsDraw();
  }
  function marksSync(list, b) {
    const S = b.g.st, seen = new Set(); for (const w of list) { seen.add(w.key); if (S.marks.has(w.key)) continue; const m = markMake(w, b.K, b.spec, S.n); S.layer.add(m.g); S.marks.set(w.key, m); const t = tools.get(w.by); if (E.calm || S.first || !t) whole(m); else t.jobs.push({ m }); }
    let gone = false; for (const [k, m] of S.marks) if (!seen.has(k)) { gone = true; S.layer.remove(m.g); S.marks.delete(k); for (const t of tools.values()) { t.jobs = t.jobs.filter(j => j.m !== m); if (t.steps.some(s => s.m === m)) { t.steps = []; t.at = null; t.rest = false; } } } if (gone) S.n++; S.first = false; E.dirty();
  }
  const scribe = g => { g.st = { marks: new Map(), layer: new T3.Group(), first: true, n: 0 }; g.add(g.st.layer); };

  /* ========== Qwixx: a score pad with four coloured rows ========== */
  const QC = [['#c4202c', '#8e0f1a'], ['#ebb41c', '#7a5600'], ['#2b8f45', '#135327'], ['#2660b5', '#133a78']], UP = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], qwixx = {
    th: .0065, ratio: s => s.v ? 1.035 : .475,
    /* 0 to 79 the boxes of the four rows, 20 for each (11 is the lock), 100 the penalties, 200 the totals of the rows, 210 the score */
    rect(s, id) {
      const r = id % 100 / 20 | 0, i = id % 20; if (s.v) return id < 100 ? [.02 + i * .0803, .075 + r * .174, .0803, .16] : id < 200 ? [.455 + (id - 100) * .066, .932, .058, .058] : id < 210 ? [.02 + (id - 200) * .1, .909, .094, .1] : [.812, .909, .168, .1];
      return id < 100 ? [.022 + i * .0715, .054 + r * .083, .0715, .075] : id < 200 ? [.63 + (id - 100) * .043, .401, .036, .046] : id < 210 ? [.9, .054 + (id - 200) * .083, .078, .075] : [.872, .393, .106, .062];
    },
    cell(s, id) { const [x, y, w, h] = qwixx.rect(s, id); return [x + w / 2, y + h / 2]; },
    print(s) {
      return plate(qwixx.ratio(s), 0xe9e2cf, (c, w, h) => {
        const v = s.v, box = (r, fill, line, lw) => { const [x, y, a, b] = r.map(q => q * 1000); c.fillStyle = fill; c.fillRect(x, y, a, b); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.strokeRect(x, y, a, b); } }, DK = '#2a2118';
        const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fdfaf0'); g.addColorStop(1, '#f3ecd9'); c.fillStyle = g; c.fillRect(0, 0, w, h); const t = v ? 24 : 15; c.fillStyle = '#6a1420'; c.fillRect(0, 0, w, t); const u = c.createLinearGradient(0, 0, 0, t); u.addColorStop(0, 'rgba(255,255,255,.28)'); u.addColorStop(.5, 'rgba(255,255,255,0)'); u.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = u; c.fillRect(0, 0, w, t); c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 1.4; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, t + 5); c.lineTo(w, t + 5); c.stroke(); c.setLineDash([]);
        c.fillStyle = DK; c.textAlign = 'left'; font(c, v ? 34 : 23); c.fillText('Qwixx', v ? 22 : 23, v ? 53 : 38); c.textAlign = 'right'; font(c, v ? 30 : 16, 600); c.fillText(v ? `Last box of a row: ${s.need} crosses first` : `The last number of a row needs ${s.need} crosses before it and locks the row`, v ? 980 : 885, v ? 54 : 38); c.textAlign = 'center'; if (!v) { font(c, 16, 600); c.fillText('Points', 939, 38); }
        for (let r = 0; r < 4; r++) {
          const [col, dk] = QC[r], a = qwixx.rect(s, r * 20), l = qwixx.rect(s, r * 20 + 11); c.save(); c.shadowColor = 'rgba(40,20,0,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; box([a[0] - .007, a[1], l[0] + l[2] - a[0] + .014, a[3]], col); c.restore(); const q = c.createLinearGradient(0, a[1] * 1000, 0, (a[1] + a[3]) * 1000); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.14)'); box([a[0] - .007, a[1], l[0] + l[2] - a[0] + .014, a[3]], q);
          UP.forEach((_, i) => { const n = r < 2 ? i + 2 : 12 - i, [x, y, ww, hh] = qwixx.rect(s, r * 20 + i), e = v ? .0042 : .0045; box([x + e, y + e * 1.5, ww - e * 2, hh - e * 3], i === 10 ? '#fff7d9' : '#fffef8', dk, i === 10 ? 2.6 : 1.2); c.fillStyle = dk; font(c, v ? 47 : 43); c.fillText(n, (x + ww / 2) * 1000, (y + hh / 2) * 1000 + 3); });
          const [x, y] = qwixx.cell(s, r * 20 + 11).map(q => q * 1000), k = v ? 33 : 29; c.beginPath(); c.arc(x, y, k, 0, 7); c.fillStyle = '#fffef8'; c.fill(); c.strokeStyle = dk; c.lineWidth = 2; c.stroke(); stamp(c, 'lock', x, y - 1, k * 1.15, dk); box(qwixx.rect(s, 200 + r), '#fffef8', col, 4);
        }
        /* what the crosses are worth */
        const [tx, ty, tw, th, lab] = v ? [.02, .782, .96, .112, 0] : [.022, .393, .575, .062, .085], cw = (tw - lab) / 12; box([tx, ty, tw, th], 'rgba(255,255,255,.6)', DK, 1.4); c.beginPath(); c.moveTo(tx * 1000, (ty + th / 2) * 1000); c.lineTo((tx + tw) * 1000, (ty + th / 2) * 1000); c.stroke(); c.fillStyle = DK; if (lab) { font(c, 17, 600); c.fillText('Crosses', (tx + lab / 2) * 1000, (ty + th * .27) * 1000); c.fillText('Points', (tx + lab / 2) * 1000, (ty + th * .77) * 1000); }
        for (let i = 0; i < 12; i++) { const x = (tx + lab + (i + .5) * cw) * 1000; if (i || lab) { c.beginPath(); c.moveTo(x - cw * 500, ty * 1000); c.lineTo(x - cw * 500, (ty + th) * 1000); c.stroke(); } font(c, v ? 28 : 19, 600); c.fillText(v ? i + 1 + '×' : i + 1, x, (ty + th * .27) * 1000); font(c, v ? 32 : 21); c.fillText((i + 1) * (i + 2) / 2, x, (ty + th * .78) * 1000); }
        for (let i = 0; i < s.pen; i++) { const [x, y, ww, hh] = qwixx.rect(s, 100 + i); box([x, y, ww, hh], '#fffef8', DK, 1.8); font(c, v ? 24 : 16, 600); c.fillStyle = 'rgba(42,33,24,.6)'; c.fillText('\u22125', (x + ww / 2) * 1000, (y + hh / 2) * 1000 + 1); } c.fillStyle = DK; box(qwixx.rect(s, 210), '#fffef8', DK, 3.4);
      }, false, qwixx.th);
    },
    build(s, g) { scribe(g); }, sync(_, w, b) { toolsSync(w.tools, b); marksSync(w.marks, b); }, tick: toolsTick, writes: true
  };

  /* ========== Dice Bingo: two paper cards ========== */
  const dbingo = {
    th: .006, ratio: s => s.v ? 1.56 : .54,
    sheet(s, k) { const [x, y, w, hd] = s.v ? k ? [.01, 0, .5, .075] : [.08, .62, .84, .095] : k ? [.69, .085, .3, .06] : [.005, 0, .455, .08], m = w * .035, q = (w - m * 2) / s.n; return { x, y, w, hd, m, q, h: hd + q * s.n + m * 1.9 }; },
    rect(s, id) { const S = dbingo.sheet(s, id / 100 | 0), i = id % 100; return [S.x + S.m + i % s.n * S.q, S.y + S.hd + S.m * .5 + (i / s.n | 0) * S.q, S.q, S.q]; },
    cell(s, id) { const [x, y, w, h] = dbingo.rect(s, id); return [x + w / 2, y + h / 2]; },
    print(s) {
      const g = new T3.Group(), px = Math.min(E.maxTex, E.touch ? 2048 : 3072); for (const k of [0, 1]) {
        const S = dbingo.sheet(s, k), col = ['#a30f2c', '#1b4fae'][k], list = s.c[k], W = Math.round(px * S.w), map = tex(canvas(W, Math.round(W * S.h / S.w), (c, w, h) => {
          c.save(); c.scale(w / 1000, w / 1000); const u = 1000 / S.w, hh = 1000 * S.h / S.w, hd = S.hd * u, m = S.m * u, q = S.q * u; c.textAlign = 'center'; c.textBaseline = 'middle'; const b = c.createLinearGradient(0, 0, 1000, hh); b.addColorStop(0, '#fffdf4'); b.addColorStop(1, '#f4eddb'); c.fillStyle = b; c.fillRect(0, 0, 1000, hh);
          c.fillStyle = col; c.fillRect(m * .55, m * .55, 1000 - m * 1.1, hd - m * .5); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.strokeRect(m * .55 + 8, m * .55 + 8, 1000 - m * 1.1 - 16, hd - m * .5 - 16); c.fillStyle = '#fffaf0'; c.textAlign = 'left'; font(c, hd * .6); c.fillText(k ? 'Robo' : 'You', m * .55 + 34, hd * .56 + 4); c.textAlign = 'right'; font(c, hd * .36, 600); c.fillText('Dice Bingo', 1000 - m * .55 - 34, hd * .56 + 4); c.textAlign = 'center';
          list.forEach((v, i) => { const x = m + i % s.n * q, y = hd + m * .5 + (i / s.n | 0) * q; c.fillStyle = (i + (i / s.n | 0) * (s.n % 2 ? 0 : 1)) % 2 ? 'rgba(120,90,40,.05)' : 'rgba(255,255,255,.4)'; c.fillRect(x, y, q, q); c.strokeStyle = '#3a3024'; c.lineWidth = 2.6; c.strokeRect(x, y, q, q); if (s.f && i === (s.n * s.n - 1) / 2) { c.fillStyle = '#d9a11e'; c.beginPath(); for (let z = 0; z < 10; z++) { const r = z & 1 ? q * .16 : q * .38, a = z * PI / 5; c.lineTo(x + q / 2 + Math.sin(a) * r, y + q / 2 - Math.cos(a) * r); } c.closePath(); c.fill(); c.strokeStyle = '#7a5300'; c.stroke(); } else { c.fillStyle = '#1b1510'; font(c, q * .62); c.fillText(v, x + q / 2, y + q * .53); } });
          c.restore(); finish(c, w, h);
        })), o = new T3.Mesh(slab(S.w, S.h, .003, dbingo.th), [new T3.MeshPhysicalMaterial({ map, roughness: .7, specularIntensity: .22, envMapIntensity: .28 }), new T3.MeshStandardMaterial({ color: 0xe8dfc9, roughness: .9 })]); o.castShadow = o.receiveShadow = true; o.position.set(S.x + S.w / 2 - .5, 0, S.y + S.h / 2 - dbingo.ratio(s) / 2); g.add(o);
      } return g;
    },
    build(s, g) { scribe(g); }, sync(_, w, b) { toolsSync(w.tools, b); marksSync(w.marks, b); }, tick: toolsTick, writes: true
  };

  /* ========== Dice War: a battlefield with two toy armies ========== */
  const TEAM = [[0x1f4fa8, 0xf4f1e6], [0xb3141f, 0xf0c64a]], toy = [null, null];
  function soldier(k) {
    if (toy[k]) return toy[k]; const [coat, plume] = TEAM[k], n = E.touch ? 8 : 12, L = [], put = (g, c, x = 0, y = 0, z = 0, f) => { if (f) f(g); g.translate(x, y, z); L.push([g, c]); }, cyl = (a, b, h, s = n) => new T3.CylinderGeometry(a, b, h, s, 1), ball = (r, x, y, z) => { const g = new T3.SphereGeometry(r, n, n * .7 | 0); g.scale(x, y, z); return g; };
    put(cyl(.35, .38, .07, 24), 0x3d5c2c, 0, .035, 0); for (const u of [1, -1]) { put(cyl(.07, .062, .16), 0x15120f, .02, .15, .1 * u); put(cyl(.09, .072, .24), 0xf0ebdc, 0, .33, .1 * u); }
    put(ball(1, .17, .27, .22), coat, 0, .62, 0); put(cyl(.176, .2, .1), coat, 0, .44, 0); put(cyl(.19, .19, .035), 0xf4f0e4, 0, .5, 0); for (const u of [1, -1]) put(ball(1, .095, .045, .085), 0xe0b040, 0, .79, .21 * u);
    L.push([limb([[0, .76, -.24], [.1, .56, -.27], [.27, .62, -.06]], [.062, .056, .045], 10, n - 2), coat], [limb([[0, .76, .24], [.02, .54, .29], [.16, .52, .12]], [.062, .056, .045], 10, n - 2), coat]); put(ball(.05, 1, 1, 1), 0xe6b48e, .29, .63, -.04); put(ball(.05, 1, 1, 1), 0xe6b48e, .17, .52, .1);
    put(cyl(.021, .024, .34, 8), 0x8d9098, .36, .73, -.04, g => g.rotateZ(-PI / 2 + .55)); put(cyl(.036, .052, .4, 8), 0x7a4420, .08, .56, -.02, g => g.rotateZ(-PI / 2 + .55)); put(cyl(.003, .014, .12, 6), 0xe6e9ee, .555, .85, -.04, g => g.rotateZ(-PI / 2 + .55));
    put(ball(.115, 1, 1.05, 1), 0xe6b48e, .01, .95, 0); put(cyl(.15, .124, .24, n + 6), 0x17151a, 0, 1.13, 0); put(cyl(.155, .155, .03, n + 6), plume, 0, 1.25, 0); put(cyl(.13, .13, .02, n + 6), 0x26232b, 0, 1.262, 0); put(cyl(.13, .13, .02, n + 6), 0x0d0c0f, .07, 1.03, 0); put(ball(.05, 1, .8, 1), 0xe0b040, .145, 1.13, 0); put(ball(.055, .9, 1.5, .9), plume, .1, 1.32, 0);
    put(new T3.BoxGeometry(.13, .24, .25), 0x5a3a20, -.22, .66, 0); put(cyl(.058, .058, .32), 0xb9b2a0, -.21, .82, 0, g => g.rotateX(PI / 2)); return toy[k] = merge(L);
  }
  const files = n => n > 30 ? 10 : n > 15 ? 6 : 5, mid = (i, F) => { const k = F % 2 ? (i + 1 >> 1) * (i & 1 ? -1 : 1) : ((i >> 1) + .5) * (i & 1 ? 1 : -1); return k; };
  const dwar = {
    ratio: s => s.v ? 1.5 : .5, step: s => { const F = files(s.n), R = Math.ceil(s.n / F); return s.v ? Math.min(.94 / F, .47 / R) : Math.min(.44 / F, .31 / R); }, cell: () => [.5, .5],
    /* where soldier i of an army stands: in rank and file, or out in front beside the dice */
    spot(s, k, i, up, rows) { const F = files(s.n), q = dwar.step(s), r = dwar.ratio(s); if (i < up) return s.v ? [.5 + (i - (rows - 1) / 2) * .2, r / 2 + (k ? -1 : 1) * .205] : [.5 + (k ? 1 : -1) * .125, r / 2 + (i - (rows - 1) / 2) * .115]; const a = mid(i % F, F) * q, d = (i / F | 0) * q; return s.v ? [.5 + a, k ? .5 - d - .01 : r - .5 + d + .01] : [k ? .655 + d : .345 - d, r / 2 + a]; },
    print(s) {
      return plate(dwar.ratio(s), 0x4a2412, (c, w, h) => {
        const R = seeded(s.v ? 61 : 67), F = 13, blob = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }; c.fillStyle = '#4c7a34'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) blob(R() * w, R() * h, 30 + R() * 110, i % 3 ? 'rgba(30,70,18,.3)' : 'rgba(170,190,80,.2)');
        /* the bare ground between the armies, with wheel tracks */
        const v = s.v, n = 46, edge = k => { const o = []; for (let i = 0; i <= n; i++) o.push((k ? 1 : -1) * (88 + 9 * Math.sin(i * .55 + k * 2) + 6 * Math.sin(i * 1.3 + k))); return o; }, A = edge(0), B = edge(1), L = v ? w : h, C = v ? h / 2 : w / 2, pt = (i, d) => v ? c.lineTo(i / n * L, C + d) : c.lineTo(C + d, i / n * L), road = f => { c.beginPath(); for (let i = 0; i <= n; i++) pt(i, A[i] * f); for (let i = n; i >= 0; i--) pt(i, B[i] * f); c.closePath(); }; for (const [f, a] of [[1.12, .25], [1.06, .35], [1, 1]]) { road(f); c.fillStyle = f === 1 ? '#a98a58' : `rgba(150,128,74,${a})`; c.fill(); }
        c.save(); road(1); c.clip(); for (let i = 0; i < 70; i++) { const t = R() * L, d = (R() - .5) * 180; blob(v ? t : C + d, v ? C + d : t, 14 + R() * 44, i & 1 ? 'rgba(80,56,24,.22)' : 'rgba(232,206,150,.24)'); } for (const d of [-36, -28, 30, 38]) { c.strokeStyle = 'rgba(74,50,22,.26)'; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= n; i++) pt(i, d + 5 * Math.sin(i * .33)); c.stroke(); } for (let i = 0; i < 1300; i++) { const t = R() * L, d = (R() - .5) * 200; c.fillStyle = ['rgba(60,40,18,.35)', 'rgba(240,222,180,.4)', 'rgba(110,84,46,.5)'][i % 3]; c.beginPath(); c.ellipse(v ? t : C + d, v ? C + d : t, .6 + R() * 1.9, .5 + R() * 1.2, R() * 3, 0, 7); c.fill(); } c.restore();
        for (let i = 0; i < 15000; i++) { const x = R() * w, y = R() * h, d = Math.abs((v ? y : x) - C); if (d < 84 + R() * 22) continue; const t = R() * TAU, l = 2 + R() * 3.4; c.strokeStyle = ['rgba(150,190,80,.35)', 'rgba(24,62,16,.34)', 'rgba(96,140,52,.4)'][i % 3]; c.lineWidth = .6 + R() * .6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); c.stroke(); }
        const wd = (x, y, ww, hh, up) => { const g = up ? c.createLinearGradient(x, 0, x + ww, 0) : c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#7a4424'); g.addColorStop(.5, '#5a2e16'); g.addColorStop(1, '#6e3b1e'); c.fillStyle = g; c.fillRect(x, y, ww, hh); for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(30,10,2,.22)'; c.lineWidth = .5 + R(); c.beginPath(); if (up) { const q = x + R() * ww; c.moveTo(q, y); c.lineTo(q, y + hh); } else { const q = y + R() * hh; c.moveTo(x, q); c.lineTo(x + ww, q); } c.stroke(); } }; wd(0, 0, w, F); wd(0, h - F, w, F); wd(0, 0, F, h, 1); wd(w - F, 0, F, h, 1); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.strokeRect(F, F, w - F * 2, h - F * 2);
      }, false);
    },
    build(s, g) {
      const mat = new T3.MeshPhysicalMaterial({ vertexColors: true, roughness: .52, clearcoat: .22, clearcoatRoughness: .3, envMapIntensity: .45 }), st = g.st = { army: [0, 1].map(k => { const m = new T3.InstancedMesh(soldier(k).clone(), mat, s.n + 4); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; g.add(m); return { m, men: [], dead: [], go: -1, up: 0 }; }), puffs: [] }, r = dwar.ratio(s), R = seeded(71);
      /* bushes along the road, and a flag behind each army */
      const geo = new T3.SphereGeometry(1, 26, 18), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), f = 1 + .08 * Math.sin(x * 11 + z * 9 + 1) * Math.cos(y * 10) + .05 * Math.sin(x * 23 - z * 19) * Math.sin(y * 21 + z * 5); q.setXYZ(i, x * f, y * f, z * f); } geo.computeVertexNormals(); const spots = []; for (let i = 0; i < 12; i++) { const a = .03 + R() * .05, u = i & 1 ? 1 : -1, d = (i >> 1) % 2 ? 1 : -1, off = .09 + R() * .03; spots.push(s.v ? [u > 0 ? 1 - a : a, r / 2 + d * off] : [.5 + d * off * .95, u > 0 ? r - a : a]); }
      const bush = new T3.InstancedMesh(geo, new T3.MeshStandardMaterial({ roughness: .9 }), spots.length), C = new T3.Color(); bush.castShadow = bush.receiveShadow = true; spots.forEach(([x, y], i) => { const k = .013 + R() * .011; M.compose(p1.set(x - .5, TH + k * .6, y - r / 2), q1.setFromAxisAngle(E.AY, R() * 6), s1.set(k, k * .8, k)); bush.setMatrixAt(i, M); bush.setColorAt(i, C.set([0x3f7a2a, 0x557f2c, 0x2f6a2c][i % 3])); }); s1.set(1, 1, 1); g.add(bush);
      for (const k of [0, 1]) {
        const [x, y] = s.v ? [.145, r / 2 + (k ? -.036 : .05)] : [k ? .535 : .465, .058], f = new T3.Group(), pole = mesh(new T3.CylinderGeometry(.0021, .0021, .085, 10), new T3.MeshPhysicalMaterial({ color: 0xe9d9a8, roughness: .35, clearcoat: .5 })), cloth = new T3.PlaneGeometry(.072, .046, 18, 6), P = cloth.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / .072 + .5; P.setXYZ(i, u * .072, P.getY(i), Math.sin(u * 7.5) * .0045 * u); } cloth.computeVertexNormals();
        const map = tex(canvas(288, 184, (c, w, h) => { c.fillStyle = '#' + new T3.Color(TEAM[k][0]).getHexString(); c.fillRect(0, 0, w, h); c.fillStyle = k ? '#f0c64a' : '#f4f1e6'; c.fillRect(0, h * .4, w, h * .2); c.fillRect(w * .3, 0, w * .13, h); c.strokeStyle = '#d9a82c'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); })), fl = mesh(cloth, new T3.MeshStandardMaterial({ map, roughness: .75, side: T3.DoubleSide })), knob = mesh(new T3.SphereGeometry(.0042, 12, 8), new T3.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 1, roughness: .25 }));
        pole.position.y = .0425; knob.position.y = .087; fl.position.y = .066; fl.rotation.x = -1.12; fl.scale.x = s.v || !k ? -1 : 1; f.add(pole, knob, fl); f.position.set(x - .5, TH, y - r / 2); g.add(f);
      }
      const puff = tex(canvas(128, 128, (c, w) => { const P = seeded(3); for (let i = 0; i < 16; i++) { const a = P() * TAU, d = P() * 26, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d, r0 = 16 + P() * 18, z = c.createRadialGradient(x, y, 0, x, y, r0); z.addColorStop(0, 'rgba(255,252,244,.42)'); z.addColorStop(1, 'rgba(255,252,244,0)'); c.fillStyle = z; c.fillRect(0, 0, w, w); } })), pg = new T3.PlaneGeometry(1, 1); pg.rotateX(-PI / 2); for (let i = 0; i < 6; i++) { const m = new T3.Mesh(pg, new T3.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 6; g.add(m); st.puffs.push({ m, t0: -1 }); }
    },
    sync(_, w, b) {
      const s = b.spec, st = b.g.st, time = now(), yaw = k => s.v ? k ? -PI / 2 : PI / 2 : k ? PI : 0; for (const o of w.armies) {
        const A = st.army[o.k]; if (!A) continue; const fresh = !A.men.length && !A.dead.length; if (A.go !== o.go) { A.go = o.go; A.lost = null; }
        if (o.lost.length && !A.lost) { A.lost = o.lost; for (const i of [...o.lost].sort((x, y) => y - x)) { const m = A.men[i]; if (!m) continue; const e = A.men.length > o.n && A.men.pop(); if (e && e !== m) { A.men[i] = e; } if (E.calm) continue; m.fall = time + 110 + i * 60; m.a = null; A.dead.push(m); const f = st.army[1 - o.k].men[i]; if (f) { const P = st.puffs.find(p => p.t0 < 0 || time - p.t0 > 900); if (P) { P.t0 = time + i * 60; P.x = f.x + Math.cos(yaw(1 - o.k)) * dwar.step(s) * .85; P.z = f.z - Math.sin(yaw(1 - o.k)) * dwar.step(s) * .85; P.hit = false; } } } }
        while (A.men.length > o.n) A.men.pop(); while (A.men.length < o.n) { const [x, y] = dwar.spot(s, o.k, A.men.length, 0, 1); A.men.push({ x: x - .5, z: y - dwar.ratio(s) / 2, y: 0, a: null, in: E.calm ? 0 : time + (fresh ? 620 : 0) + A.men.length * (600 / s.n) + o.k * 60 }); }
        A.men.forEach((m, i) => { const gap = A.dead.length && i < o.up && o.lost.includes(i), [x, y] = dwar.spot(s, o.k, gap ? s.n + i : i, o.up, o.rows), X = x - .5, Z = y - dwar.ratio(s) / 2; if (m.tx === X && m.tz === Z) return; m.tx = X; m.tz = Z; if (gap) return; if (E.calm) { m.x = X; m.z = Z; m.a = null; } else m.a = { t0: time + i % 5 * 16, x: m.x, z: m.z, dur: 320 + Math.min(260, Math.hypot(X - m.x, Z - m.z) * 900) }; }); A.yaw = yaw(o.k);
      } dwar.draw(b, true);
    },
    draw(b, all) {
      const s = b.spec, st = b.g.st, time = now(), q = dwar.step(s) * .96; let busy = false; st.army.forEach((A, k) => {
        let n = 0, go = all; for (const m of A.men) if (m.a || m.in > 0 && time < m.in + 400) go = true; if (A.dead.length) go = true; if (!go) return; busy = true; const put = (x, y, z, lean, f) => { if (f <= .001 || n >= A.m.instanceMatrix.count) return; q1.setFromAxisAngle(E.AY, A.yaw || 0).multiply(new T3.Quaternion().setFromAxisAngle(E.AZ, lean)); M.compose(p1.set(x, TH + y, z), q1, s1.setScalar(q * f)); A.m.setMatrixAt(n++, M); };
        for (const m of A.men) { let y = 0; if (m.in) { const t = (time - m.in) / 320; if (t < 0) continue; if (t < 1) y = (1 - t * t) * .22; else { m.in = 0; if (Math.random() < .2) E.tock(.16); } } if (m.a) { const t = E.clamp((time - m.a.t0) / m.a.dur, 0, 1), e = E.io(t); m.x = lerp(m.a.x, m.tx, e); m.z = lerp(m.a.z, m.tz, e); y += Math.abs(Math.sin(t * PI * 3)) * q * .12; if (t === 1) m.a = null; } put(m.x, y, m.z, 0, 1); }
        for (const m of [...A.dead]) { const t = (time - m.fall) / 360, u = (time - m.fall - 1050) / 260, lean = t <= 0 ? 0 : t < 1 ? t * t * 1.5 : 1.5 - Math.max(0, Math.sin((t - 1) * 5)) * .12 * Math.max(0, 1.6 - t); if (t >= 1 && !m.down) { m.down = true; E.tock(.5); } if (u >= 1) { A.dead.splice(A.dead.indexOf(m), 1); continue; } put(m.x, t > 0 ? Math.min(1, t) * q * .1 : 0, m.z, lean, 1 - Math.max(0, u)); }
        A.m.count = n; A.m.instanceMatrix.needsUpdate = true;
      }); s1.set(1, 1, 1);
      for (const p of st.puffs) { if (p.t0 < 0) continue; const t = (time - p.t0) / 800; if (t < 0) { busy = true; continue; } if (!p.hit) { p.hit = true; E.thud(.28); } busy = true; p.m.visible = t < 1; p.m.position.set(p.x, TH + q * (.9 + t * .7), p.z); p.m.scale.setScalar(q * (.5 + 1.5 * Math.sqrt(Math.min(1, t)))); p.m.material.opacity = .95 * (1 - t) * (1 - t); if (t >= 1) p.t0 = -1; } if (busy) E.dirty(); return busy;
    },
    tick(b) { dwar.draw(b, false); }
  };
  return { kinds: { beetle, qwixx, dbingo, dwar, set: setPieces(E, { ...H, scribe, toolsSync, marksSync, toolsTick }) }, toolsSync, tools, bye() { if (tools.size) toolsSync([], null); } };
}
