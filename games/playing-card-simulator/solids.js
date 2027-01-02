'use strict';
/* Solid things for the puzzle, word, number and memory games: tiles, keys, cards, lamps,
   stones, marbles and trays. A game page lists what lies where (window.solids, play/solids.js);
   this file makes it from wood, ivory, glass, brass or paper and moves it.

   One thing: k its name, x y w h its place on the page, z how high it lies, t how thick it is,
   s its shape, m what it is made of, c its colour, r the radius of its corners, l what is
   printed on it, go a coloured edge of light, f when this changes the thing turns over. */
function makeSolids(E) {
  const T3 = E.THREE, PI = Math.PI, group = new T3.Group(), M = new T3.Matrix4(), M2 = new T3.Matrix4(), M3 = new T3.Matrix4(), Q = new T3.Quaternion(), Q2 = new T3.Quaternion(), P0 = new T3.Vector3(), S0 = new T3.Vector3(), AX = new T3.Vector3(1, 0, 0), AY = new T3.Vector3(0, 1, 0);
  E.scene.add(group); let time = 0, busy = false, seen = 0, late = false; const items = new Map(), groups = new Map(), geos = new Map(), mats = new Map(), prints = new Map(), blurs = new Map();
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tex = (cv, rep) => { const t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

  /* ---------- shapes: a rounded outline that follows a profile [inset, height, outward, upward] ---------- */
  function body(w, h, r, prof, { cap = true, n = 5, seed = 0, ux = 7 } = {}) {
    if (!E.soft) n = Math.max(n, Math.min(28, Math.round(3 + r * 3.2)));
    const P = [], N = [], U = [], I = [], m = 4 * (n + 1), ox = seed * .37, oy = seed * .61, turn = seed % 2 && Math.abs(w - h) < .01;
    const put = (x, y, z, a, b, c) => { P.push(x, y, z); N.push(a, b, c); const q = b > .5 ? 0 : y; if (turn) U.push((z + q) / ux + ox, x / ux + oy); else U.push((x + q) / ux + ox, (z + q) / ux + oy); };
    const ring = ([d, y, a, b]) => { const W = Math.max(.0004, w / 2 - d), H = Math.max(.0004, h / 2 - d), R = Math.min(Math.max(.0004, r - d), W, H), l = Math.hypot(a, b) || 1; for (let i = 0; i < 4; i++) for (let j = 0; j <= n; j++) { const q = (i + j / n) * PI / 2, c = Math.cos(q), s = Math.sin(q); put((i === 0 || i === 3 ? 1 : -1) * (W - R) + R * c, y, (i < 2 ? 1 : -1) * (H - R) + R * s, c * a / l, b / l, s * a / l); } };
    prof.forEach(ring); for (let k = 0; k < prof.length - 1; k++) for (let j = 0; j < m; j++) { const a = k * m + j, c = k * m + (j + 1) % m, b = a + m, d = c + m; I.push(a, b, c, b, d, c); }
    if (cap) { const last = prof[prof.length - 1], s = P.length / 3; ring([last[0], last[1], 0, 1]); const o = P.length / 3; put(0, last[1], 0, 0, 1, 0); for (let j = 0; j < m; j++) I.push(o, s + (j + 1) % m, s + j); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  function merge(L) { const P = [], N = [], U = [], I = []; for (const g of L) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(o + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(o + i); g.dispose(); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
  const edge = (t, e, foot = e * .5) => { const o = [[foot, 0, .6, -.8], [0, foot, 1, 0], [0, t - e, 1, 0]], k = E.soft ? 2 : 4; for (let i = 1; i <= k; i++) { const q = i / k * PI / 2; o.push([e - e * Math.cos(q), t - e + e * Math.sin(q), Math.cos(q), Math.sin(q)]); } return o; };
  const SHAPE = {
    box: o => body(o.w, o.h, o.r, edge(o.t, Math.min(o.t * .42, o.e, o.r * .9 + .004)), o),
    /* a thin card */
    card: o => body(o.w, o.h, o.r, [[0, 0, 1, 0], [0, o.t * .7, 1, .1], [o.t * .3, o.t, .3, 1]], o),
    /* a key: its top is hollowed for a finger */
    key: o => { const e = Math.min(o.t * .4, o.e), d = Math.min(o.w, o.h) * .05; return body(o.w, o.h, o.r, [...edge(o.t, e), [e * 1.5, o.t - d * .1, -.3, 1], [e * 1.5 + Math.min(o.w, o.h) * .1, o.t - d * .8, -.28, 1], [e * 1.5 + Math.min(o.w, o.h) * .2, o.t - d, -.1, 1]], o); },
    /* a round button */
    dome: o => { const R = Math.min(o.w, o.h) / 2, b = o.t * .28, c = o.t - b, p = [[R * .03, 0, 1, 0], [0, b * .3, 1, 0], [0, b, 1, 0]], k = E.soft ? 5 : 9; for (let i = 1; i <= k; i++) { const q = i / k * PI / 2; p.push([R * (1 - Math.cos(q)), b + c * Math.sin(q), c * Math.cos(q), R * Math.sin(q)]); } return body(o.w, o.h, o.r, p, { ...o, cap: false, n: E.soft ? 4 : 10 }); },
    ball: o => { const g = new T3.SphereGeometry(o.w / 2, E.soft ? 14 : 34, E.soft ? 9 : 22); g.translate(0, o.w / 2, 0); return g; },
    /* a disc with a hole: the rings of a tower */
    ring: o => { const e = o.t * .46, a = edge(o.t, e, e), R = o.w / 2, i = R - (o.hole || .2), b = a.slice().reverse().map(([d, y, p, q]) => [i - d, y, -p, q]); return body(o.w, o.h, R, [...a, ...b], { ...o, cap: false, n: E.soft ? 5 : 14 }); },
    /* the raised rim of a tray; its floor is a thing of its own */
    rim: o => { const k = o.rim, e = Math.min(k * .42, o.t * .45), a = edge(o.t, e, e * .4), b = []; for (let i = 0; i <= 4; i++) { const q = PI / 2 - i / 4 * PI / 2; b.push([k - e + e * Math.cos(q), o.t - e + e * Math.sin(q), -Math.cos(q), Math.sin(q)]); } return body(o.w, o.h, o.r, [...a, ...b, [k, 0, -1, 0]], { ...o, cap: false, n: 8 }); },
    pin: o => { const R = o.w / 2; return body(o.w, o.h, R, [[0, 0, 1, 0], [0, o.t - R, 1, 0], ...[1, 2, 3, 4].map(i => { const q = i / 4 * PI / 2; return [R * (1 - Math.cos(q)) * .999, o.t - R + R * Math.sin(q), Math.cos(q), Math.sin(q)]; })], { ...o, cap: false, n: 6 }); },
    /* pipes: arms to the sides named by four bits (up 1, right 2, down 4, left 8) */
    pipe: o => { const R = Math.min(o.w, o.h) * .17, y = R * 1.12, H = o.w / 2, L = [], n = E.soft ? 7 : 18; for (let d = 0; d < 4; d++) if (o.mask >> d & 1) { const a = [0, -PI / 2, PI, PI / 2][d], arm = new T3.CylinderGeometry(R, R, H, n, 1, true); arm.rotateX(PI / 2); arm.translate(0, 0, -H / 2); const col = new T3.CylinderGeometry(R * 1.3, R * 1.3, H * .22, n); col.rotateX(PI / 2); col.translate(0, 0, -H * .89); for (const g of [arm, col]) { g.rotateY(a); L.push(g); } } const b = new T3.SphereGeometry(R * (o.mask & o.mask - 1 ? 1.16 : 1.5), n, E.soft ? 5 : 12); L.push(b); const g = merge(L); g.translate(0, y, 0); return g; },
    queen: o => { const s = Math.min(o.w, o.h), q = [[0, 0], [.4, 0], [.42, .05], [.4, .11], [.33, .15], [.3, .2], [.2, .3], [.15, .5], [.14, .72], [.22, .78], [.22, .83], [.15, .87], [.19, 1], [.27, 1.16], [.24, 1.18], [.14, 1.1], [0, 1.12]].map(([x, y]) => new T3.Vector2(x * s, y * s)), L = [new T3.LatheGeometry(q, E.soft ? 12 : 30)]; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, b = new T3.SphereGeometry(.05 * s, 8, 6); b.translate(Math.cos(a) * .25 * s, 1.2 * s, Math.sin(a) * .25 * s); L.push(b); } const t = new T3.SphereGeometry(.08 * s, 12, 8); t.translate(0, 1.18 * s, 0); L.push(t); return merge(L); },
    pawn: o => { const s = Math.min(o.w, o.h); return new T3.LatheGeometry([[0, 0], [.34, 0], [.36, .04], [.34, .1], [.25, .15], [.19, .26], [.13, .42], [.13, .5], [.2, .54], [.2, .58], [.12, .61], [.2, .68], [.23, .78], [.19, .9], [.1, .97], [0, .99]].map(([x, y]) => new T3.Vector2(x * s, y * s)), E.soft ? 12 : 28); },
    /* a cut stone */
    gem: o => { const a = o.sides || 8, R = o.w / 2, t = o.t, P = [], lv = [[R * .98, 0], [R, t * .25], [R * .68, t * .86], [R * .55, t]], at = (k, j) => { const q = (j + (k === 2 ? .5 : 0)) / a * 2 * PI + PI / a; return [Math.cos(q) * lv[k][0], lv[k][1], Math.sin(q) * lv[k][0] * (o.h / o.w)]; }, tri = (p, q, r) => P.push(...p, ...q, ...r); for (let j = 0; j < a; j++) { tri(at(0, j), at(1, j), at(0, j + 1)); tri(at(1, j), at(1, j + 1), at(0, j + 1)); tri(at(1, j), at(2, j), at(1, j + 1)); tri(at(2, j), at(2, j + 1), at(1, j + 1)); tri(at(2, j), at(3, j + 1), at(2, j + 1)); tri(at(2, j), at(3, j), at(3, j + 1)); tri([0, t, 0], at(3, j + 1), at(3, j)); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(P.length / 3 * 2, 2)); g.computeVertexNormals(); return g; }
  };
  function geo(o) { const k = [o.s, o.w.toFixed(2), o.h.toFixed(2), o.t.toFixed(3), o.r.toFixed(2), o.seed || 0, o.rim ? o.rim.toFixed(2) : '', o.hole ? o.hole.toFixed(2) : '', o.sides || '', o.mask || ''].join(); let g = geos.get(k); if (!g) { g = SHAPE[o.s](o); g.key = k; geos.set(k, g); } g.seen = seen; return g; }

  /* ---------- what things are made of ---------- */
  const WOOD = { maple: ['#cfa36a', '#f2d8ab'], oak: ['#9b6530', '#cb975a'], walnut: ['#3a2012', '#6d4529'], mahogany: ['#5c2013', '#95432a'], ebony: ['#17110e', '#322720'], birch: ['#dcc08f', '#f7e8ca'], cherry: ['#86431f', '#bd7342'], dark: ['#22140c', '#3d2717'] };
  const grain = (k, a, b) => { const t = photoLib.tile(k, a, b); if (!t) late = true; return t && tex(t, true); };
  const noise = (c, k, n = 256) => tex(canvas(n, n, (x, w, h) => { const R = seeded(5), d = x.createImageData(w, h), p = hex(c); for (let i = 0; i < w * h; i++) { const v = 1 + (R() - .5) * k; for (let j = 0; j < 3; j++) d.data[i * 4 + j] = Math.min(255, p[j] * v); d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }), true);
  const bone = c => tex(canvas(512, 512, (x, w, h) => { const R = seeded(9); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const y = R() * h; x.strokeStyle = R() > .5 ? 'rgba(120,84,30,.07)' : 'rgba(255,255,255,.12)'; x.lineWidth = .6 + R() * 2.4; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + (R() - .5) * 14, w * .7, y + (R() - .5) * 14, w, y); x.stroke(); } }), true);
  function matOf(m, c, on) {
    const k = m + c + (on || ''); let q = mats.get(k); if (q) { q.seen = seen; return q; } let o = {}, std = false;
    if (WOOD[m]) { const [a, b] = WOOD[m], l = hex(a)[0]; o = { map: grain(l < 90 ? 'veneer' : l > 190 ? 'ash' : 'oak', a, b), roughness: .44, clearcoat: .3, clearcoatRoughness: .42 }; if (!o.map) o.color = mix(a, b, .5); }
    else if (m === 'paint') { o = { map: grain('ash', mix(c, '#000000', .14), mix(c, '#ffffff', .09)), roughness: .36, clearcoat: .65, clearcoatRoughness: .2 }; if (!o.map) o.color = c; }
    else if (m === 'ivory') o = { map: bone(c || '#f0e5ca'), roughness: .34, clearcoat: .4, clearcoatRoughness: .3 };
    else if (m === 'stone') { o = { map: grain('concrete', mix(c || '#8d8a84', '#000000', .2), mix(c || '#8d8a84', '#ffffff', .18)), roughness: .84 }; std = true; if (!o.map) o.color = c || '#8d8a84'; }
    else if (m === 'slate') { o = { map: noise(c || '#2c3a36', .14), roughness: .93 }; std = true; }
    else if (m === 'paper') { o = { map: noise(c || '#f8f2e4', .035), roughness: .9 }; std = true; }
    else if (m === 'felt') { o = { map: grain('wool', mix(c, '#000000', .2), mix(c, '#ffffff', .1)), roughness: 1 }; std = true; if (!o.map) o.color = c; }
    else if (m === 'leather') { o = { map: grain('leather', mix(c || '#4a2415', '#000000', .3), mix(c || '#4a2415', '#ffffff', .12)), roughness: .6 }; std = true; if (!o.map) o.color = c || '#4a2415'; }
    else if (m === 'glass') o = { color: c || '#dfeef2', roughness: .06, transparent: true, opacity: .34, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.5, depthWrite: false };
    else if (m === 'jewel') o = { color: c, roughness: .07, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.7, emissive: c, emissiveIntensity: on ? .9 : .16, flatShading: true };
    else if (m === 'marble') o = { color: c, roughness: .09, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.25, emissive: c, emissiveIntensity: on ? .7 : .1 };
    else if (m === 'lamp') o = on ? { color: mix(c, '#000000', .42), emissive: c, emissiveIntensity: .5, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 } : { color: mix(c, '#000000', .62), roughness: .16, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.3 };
    else if (m === 'brass' || m === 'steel' || m === 'copper') { o = { color: { brass: '#d8a748', steel: '#c9ced3', copper: '#c9764a' }[m], metalness: 1, roughness: .27, envMapIntensity: 1.2 }; std = true; }
    else if (m === 'rubber') { o = { color: c, roughness: .78 }; std = true; }
    else o = { color: c || '#dddddd', roughness: .31, clearcoat: .35, clearcoatRoughness: .25 };
    if (o.map == null) delete o.map; q = std || E.soft ? new T3.MeshStandardMaterial(Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('clearcoat')))) : new T3.MeshPhysicalMaterial(o); q.key = k; q.seen = seen; mats.set(k, q); return q;
  }

  /* ---------- printing: letters, numbers and small pictures ---------- */
  const FACE = { chalk: '"Cabin Sketch",Rokkitt,Georgia,serif' };
  function lettering(c, l, w, h, q) {
    const lines = String(l.t).split('\n'), f0 = (l.f || h * .5) * q, W = w * q, H = h * q, face = l.face || 'Rokkitt,Georgia,serif', wt = l.b || 700; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = f0; const set = s => { c.font = `${wt} ${s}px ${face}`; };
    set(f); const wide = Math.max(...lines.map(t => c.measureText(t).width)), room = W * (l.room || .9); if (wide > room) { f *= room / wide; set(f); } const lh = f * (l.lh || 1.06); if (lh * lines.length > H * .96) { f *= H * .96 / (lh * lines.length); set(f); }
    const put = (dx, dy, col) => { c.fillStyle = col; lines.forEach((t, i) => c.fillText(t, W / 2 + dx, H / 2 + (i - (lines.length - 1) / 2) * f * (l.lh || 1.06) + f * .045 + dy + (l.dy || 0) * q)); }, u = Math.max(.7, f * .022), col = l.c || '#1b120b';
    if (l.st === 'burn') { put(0, u * 1.1, 'rgba(255,236,200,.5)'); put(0, 0, col); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, H / 2 - f * .5, 0, H / 2 + f * .5); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(120,60,20,.25)'); c.globalCompositeOperation = 'source-over'; }
    else if (l.st === 'cut') { put(-u * .6, -u * .8, 'rgba(0,0,0,.45)'); put(u * .7, u * .9, 'rgba(255,255,255,.4)'); put(0, 0, col); }
    else if (l.st === 'gold') { const g = c.createLinearGradient(0, H / 2 - f * .5, 0, H / 2 + f * .5); g.addColorStop(0, '#fff0b8'); g.addColorStop(.45, '#e8b94e'); g.addColorStop(.55, '#b8811f'); g.addColorStop(1, '#f2d27a'); put(0, u * 1.2, 'rgba(0,0,0,.5)'); put(0, 0, g); }
    else if (l.st === 'chalk') { put(0, 0, col); const R = seeded(31 + lines[0].length); c.globalCompositeOperation = 'destination-out'; for (let i = 0, n = W * H / 9; i < n; i++) { c.fillStyle = `rgba(0,0,0,${R() * .55})`; c.fillRect(R() * W, R() * H, 1.2, 1.2); } c.globalCompositeOperation = 'source-over'; }
    else put(0, 0, col);
  }
  const pictures = window.SOLID_PICS || {}, sheets = {};
  /* a picture sheet from tex/ (flags, tile faces): loaded once, then whatever waits for it is printed again */
  function sheetOf(name) { const s = sheets[name]; if (s) return s.ok ? s.im : null; const im = new Image(), o = sheets[name] = { im, ok: false }; im.onload = () => { o.ok = true; for (const p of prints.values()) if (p.waits === name) drawPrint(p); E.dirty(); }; im.src = 'tex/' + name; return null; }
  function drawPrint(p) {
    const { l, w, h, q, cv } = p, c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); p.waits = null; c.save();
    if (l.bg) { c.fillStyle = l.bg; c.fillRect(0, 0, cv.width, cv.height); }
    if (l.pic) { const d = pictures[l.pic]; if (d) { c.scale(q, q); p.waits = d(c, w, h, l, { sheetOf, lettering: (L, a, b) => lettering(c, L, a, b, 1) }) || null; } }
    else if (l.svg) { const im = new Image(); im.onload = () => { const k = Math.min(w / l.sw, h / l.sh) * (l.k || .9), a = l.sw * k * q, b = l.sh * k * q; c.drawImage(im, (cv.width - a) / 2, (cv.height - b) / 2, a, b); p.tex.needsUpdate = true; E.dirty(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(l.svg); }
    if (l.t != null && l.t !== '') lettering(c, l, w, h, q); c.restore(); p.tex.needsUpdate = true;
  }
  function printOf(l, w, h, dens) {
    const k = JSON.stringify(l) + w.toFixed(0) + 'x' + h.toFixed(0) + '@' + dens; let p = prints.get(k); if (!p) { const q = Math.min(dens, 2048 / Math.max(w, h)), cv = canvas(Math.max(8, Math.round(w * q)), Math.max(8, Math.round(h * q)), () => { }); p = { key: k, l, w, h, q, cv, tex: tex(cv) }; drawPrint(p); p.mat = new T3.MeshStandardMaterial({ map: p.tex, transparent: true, depthWrite: false, roughness: l.st === 'gold' ? .3 : .72, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); if (l.lit) { p.mat.emissive = new T3.Color('#ffffff'); p.mat.emissiveMap = p.tex; p.mat.emissiveIntensity = l.lit; } p.mat.key = 'p' + k; prints.set(k, p); } p.seen = seen; return p;
  }

  /* ---------- the dark line where a thing touches the table, and the light around a chosen one ---------- */
  function blurOf(w, h, r, kind) {
    const m = kind === 'glow' ? .55 : Math.min(.34, .1 + Math.min(w, h) * .12), k = [w.toFixed(2), h.toFixed(2), r.toFixed(2), kind].join(); let b = blurs.get(k); if (b) { b.seen = seen; return b; } const W = w + m * 2, H = h + m * 2, q = Math.min(64, 300 / Math.max(W, H)), a = Math.ceil(W * q), d = Math.ceil(H * q);
    const cv = canvas(a, d, c => { const I = c.createImageData(a, d); for (let y = 0; y < d; y++) for (let x = 0; x < a; x++) { const X = Math.abs(x + .5 - a / 2) / q - (w / 2 - r), Y = Math.abs(y + .5 - d / 2) / q - (h / 2 - r), e = Math.hypot(Math.max(0, X), Math.max(0, Y)) - r, i = (y * a + x) * 4; if (kind === 'glow') { const v = e < 0 ? 0 : Math.max(0, 1 - e / m); I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = e < 0 ? 0 : e < .11 ? 255 : 210 * v ** 2; } else I.data[i + 3] = 190 * Math.max(0, 1 - Math.max(0, e + .05) / (m + .05)) ** 2.2; } c.putImageData(I, 0, 0); });
    const t = new T3.CanvasTexture(cv); t.anisotropy = 4; b = { key: k, W, H, tex: t, seen, geo: new T3.PlaneGeometry(W, H).rotateX(-PI / 2), mats: {} }; blurs.set(k, b); return b;
  }
  const blurMat = (b, c) => b.mats[c] ||= Object.assign(new T3.MeshBasicMaterial({ map: b.tex, color: c, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), { key: b.key + c });
  /* the shade inside a tray */
  function wellOf(w, h, r, a = .62) { const k = 'well' + [w.toFixed(2), h.toFixed(2), r.toFixed(2), a].join(); let b = blurs.get(k); if (b) { b.seen = seen; return b; } const q = Math.min(48, 420 / Math.max(w, h)), W = Math.ceil(w * q), H = Math.ceil(h * q), cv = canvas(W, H, c => { const I = c.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = Math.abs(x + .5 - W / 2) / q - (w / 2 - r), Y = Math.abs(y + .5 - H / 2) / q - (h / 2 - r), e = -(Math.hypot(Math.max(0, X), Math.max(0, Y)) + Math.min(0, Math.max(X, Y)) - r), top = y / q < 1.1 ? .25 * (1 - y / q / 1.1) : 0; I.data[(y * W + x) * 4 + 3] = e < 0 ? 0 : 255 * Math.min(.9, a * Math.exp(-e / .32) + top * a); } c.putImageData(I, 0, 0); }); b = { key: k, tex: new T3.CanvasTexture(cv), seen, geo: new T3.PlaneGeometry(w, h).rotateX(-PI / 2), mats: {} }; blurs.set(k, b); return b; }

  /* ---------- things that look alike are drawn together ---------- */
  function add(g, mat, m4, order, cast) {
    const k = (g.key || g.uuid) + '|' + (mat.key || mat.uuid); let b = groups.get(k); if (!b) groups.set(k, b = { n: 0, cap: 0, g, mat, order, cast, mesh: null }); b.seen = seen;
    if (b.n >= b.cap) { const old = b.mesh, cap = b.cap ? b.cap * 2 : 4, o = new T3.InstancedMesh(g, mat, cap); o.instanceMatrix.setUsage(T3.DynamicDrawUsage); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = order; if (old) { for (let i = 0; i < b.n; i++) { old.getMatrixAt(i, M3); o.setMatrixAt(i, M3); } group.remove(old); old.dispose(); } b.mesh = o; b.cap = cap; group.add(o); } b.mesh.setMatrixAt(b.n++, m4);
  }
  const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  function draw() {
    for (const b of groups.values()) b.n = 0;
    for (const o of items.values()) {
      const d = o.look, u = o.now; if (!d || u.s < .004) continue; const t = d.t; P0.set(u.x, u.y + t / 2, u.z); Q.setFromAxisAngle(AY, u.a); if (u.f) Q.multiply(Q2.setFromAxisAngle(AX, u.f)); S0.setScalar(u.s); M.compose(P0, Q, S0); M.multiply(M2.makeTranslation(0, -t / 2, 0));
      if (d.s !== 'print') add(geo(d), matOf(d.m, d.c, d.on), M, d.m === 'glass' ? 3 : 0, d.m !== 'glass' && d.cast !== false);
      if (d.s === 'rim' && !d.open) { const k = d.rim, w = d.w - k * 2, h = d.h - k * 2, r = Math.max(.02, d.r - k), f = geo({ s: 'card', w: w + .02, h: h + .02, r, t: d.fh, seed: 0 }); add(f, matOf(d.fm || 'felt', d.fc || '#1d5a3c'), M, 0, false); if (!E.soft) { const b = wellOf(w, h, r, d.deep || .62); M3.copy(M).multiply(M2.makeTranslation(0, d.fh + .004, 0)); add(b.geo, blurMat(b, '#000000'), M3.clone(), 1, false); } }
      if (d.l) { const p = printOf(d.l, d.pw, d.ph, d.dens); M3.copy(M).multiply(M2.makeTranslation(0, d.top + .0035, 0)); M3.scale(S0.set(d.w, 1, d.h)); add(plane, p.mat, M3.clone(), 2, false); }
      const low = u.y - o.base < .12; if (d.sh !== 0 && low && !E.soft && d.s !== 'print' && d.s !== 'pipe') { const b = blurOf(d.w, d.h, d.s === 'ball' ? d.w / 2 : d.r, 'foot'); P0.set(u.x + .012, o.base + .0025, u.z + .018); M3.compose(P0, Q.setFromAxisAngle(AY, u.a), S0.setScalar(u.s * (d.s === 'ball' ? .8 : d.s === 'pawn' || d.s === 'queen' ? .76 : 1))); add(b.geo, blurMat(b, '#000000'), M3.clone(), -1, false); }
      if (d.go) { const b = blurOf(d.w, d.h, d.s === 'ball' ? d.w / 2 : d.r, 'glow'); P0.set(u.x, u.y + (d.goy != null ? d.goy : .012), u.z); M3.compose(P0, Q.setFromAxisAngle(AY, u.a), S0.setScalar(u.s)); add(b.geo, blurMat(b, d.go), M3.clone(), 4, false); }
    }
    for (const [k, b] of groups) { if (b.mesh) { b.mesh.count = b.n; b.mesh.visible = b.n > 0; b.mesh.instanceMatrix.needsUpdate = true; if (!b.n && seen - b.seen > 12) { group.remove(b.mesh); b.mesh.dispose(); groups.delete(k); } } } E.dirty();
  }
  const plane = new T3.PlaneGeometry(1, 1).rotateX(-PI / 2); plane.key = 'plane';
  /* throw away what has not been used for a while */
  function tidy() { const used = new Set(); for (const b of groups.values()) { used.add(b.g); used.add(b.mat); } const old = (m, max, kill) => { if (m.size > max) for (const [k, v] of m) if (seen - v.seen > 20 && m.size > max * .7) { if (kill(v)) m.delete(k); } }; old(geos, 90, g => !used.has(g) && (g.dispose(), true)); old(prints, 260, p => !used.has(p.mat) && (p.tex.dispose(), p.mat.dispose(), true)); old(blurs, 60, b => !used.has(b.geo) && (b.tex.dispose(), b.geo.dispose(), true)); old(mats, 90, m => !used.has(m) && (m.map && m.map.dispose(), m.dispose(), true)); }

  /* ---------- the page's list: what is new, what moved, what turned over ---------- */
  function sync(list, G, fresh) {
    seen++; const k = G.k, left = new Set(items.keys()), dens = Math.min(4, Math.max(1, Math.round(G.px * 1.15 * 2) / 2)); let n = 0, turned = 0, changed = false, hits = 0;
    for (const d of list) {
      const w = d.w * k, h = d.h * k, t = Math.max(.01, (d.t || 8) * k), z = (d.z || 0) * k, s = d.s || 'box', o = { ...d, s, w, h, t, pw: d.w, ph: d.h, r: s === 'ball' || s === 'ring' || s === 'pin' || s === 'queen' || s === 'pawn' ? Math.min(w, h) / 2 : Math.min(w / 2, h / 2, (d.r == null ? 6 : d.r) * k), e: (d.e || 3) * k, m: d.m || 'maple', c: d.c || '', seed: d.seed || 0, dens, top: s === 'print' ? 0 : s === 'dome' ? t * 1.01 : t }; if (d.rim) { o.rim = d.rim * k; o.fh = (d.fh || 2) * k; } if (d.hole) o.hole = d.hole * k;
      const at = { x: G.X(d.x), z: G.Z(d.y), y: z + (d.up || 0) * k, a: -(d.a || 0) * PI / 180 }, sig = JSON.stringify([s, o.w.toFixed(3), o.h.toFixed(3), o.t.toFixed(3), o.m, o.c, o.on, o.l, o.go, o.r.toFixed(3), d.fc, d.fm, o.seed, dens]); let i = items.get(d.k);
      if (!i) {
        const calm = E.calm, by = calm ? 'none' : d.by || (fresh ? 'drop' : 'pop'); i = { k: d.k, look: o, sig, base: z, to: at, now: { ...at, f: 0, s: 1 }, a: null }; items.set(d.k, i); changed = true;
        if (by === 'drop') { i.a = { kind: 'drop', t0: time + Math.min(520, n * 14), dur: 330 }; i.now.s = 0; } else if (by === 'pop') { i.a = { kind: 'pop', t0: time, dur: 190 }; i.now.s = .01; } else if (by === 'deal') { i.a = { kind: 'deal', t0: time + n * 60, dur: 430, from: { x: G.X(G.w * 1.12), z: G.Z(-G.h * .2) } }; i.now.s = 0; } n++; continue;
      }
      left.delete(d.k); i.base = z; const moved = Math.abs(i.to.x - at.x) > .004 || Math.abs(i.to.z - at.z) > .004 || Math.abs(i.to.y - at.y) > .004 || Math.abs(i.to.a - at.a) > .002;
      if (i.off) { i.off = false; i.a = null; i.now = { ...at, f: 0, s: 1 }; changed = true; }
      if (moved) { const far = Math.hypot(i.to.x - at.x, i.to.z - at.z) / Math.max(.3, w), jump = d.mv === 'jump' && far > .3; i.to = at; if (G.shifted || E.calm) { Object.assign(i.now, at); if (i.a && i.a.kind === 'move') i.a = null; } else if (!i.a || i.a.kind === 'move' || i.a.kind === 'pop') { i.a = { kind: 'move', t0: time + (d.wait || 0), dur: d.ms || (far > .3 ? Math.min(420, 130 + far * 55) : 90), from: { ...i.now, s: 1 }, arc: jump ? Math.min(3, .5 + far * .28) : 0, roll: s === 'ball' }; i.now.s = 1; } changed = true; }
      if (sig !== i.sig) { const flip = d.f !== undefined && i.look.f !== d.f && !E.calm; i.sig = sig; changed = true; if (flip) { i.a = { kind: 'flip', t0: time + (d.wait || 0), dur: 340, next: o, from: { ...i.now } }; turned++; } else { if (d.dn && !i.look.dn) hits++; if (i.a && i.a.kind === 'flip') i.a.next = o; else i.look = o; } } else if (i.a && i.a.kind === 'flip') { i.a.next = o; } else i.look = o;
    }
    for (const key of left) { const i = items.get(key); if (i.off) continue; changed = true; if (E.calm || G.shifted) { items.delete(key); continue; } i.off = true; i.a = { kind: i.look.bye === 'fly' ? 'fly' : 'gone', t0: time, dur: i.look.bye === 'fly' ? 420 : 130, from: { ...i.now } }; }
    if (changed) { busy = true; draw(); } if (n && fresh) E.slide(.3); else if (n) E.flick(.25); if (turned) E.flick(.5); if (hits) E.tock(.35); if (late && photoLib.ready) { late = false; const all = ['concrete', 'wool', 'leather', 'ash', 'oak', 'veneer']; Promise.all(all.map(photoLib.load)).then(() => { for (const [q, m] of mats) if (!m.map && m.key) { mats.delete(q); } for (const b of groups.values()) b.n = 0; for (const [q, b] of [...groups]) { group.remove(b.mesh); b.mesh.dispose(); groups.delete(q); } draw(); }); } if (!(seen % 30)) tidy();
  }
  function tick(dt) {
    time += dt; if (!busy) return; let on = false, hit = 0;
    for (const [key, i] of items) {
      const a = i.a, u = i.now; if (!a) continue; on = true; const t = Math.min(1, (time - a.t0) / a.dur); if (t < 0) continue;
      if (a.kind === 'drop') { u.s = 1; Object.assign(u, { x: i.to.x, z: i.to.z, a: i.to.a }); u.y = i.to.y + 2.6 * (1 - t) ** 2 * (1 - t); if (t === 1) { u.y = i.to.y; hit++; } }
      else if (a.kind === 'pop') { Object.assign(u, i.to); u.s = Math.max(.01, back(t)); }
      else if (a.kind === 'deal') { const e = E.out(t); u.s = 1; u.x = a.from.x + (i.to.x - a.from.x) * e; u.z = a.from.z + (i.to.z - a.from.z) * e; u.y = i.to.y + 2.4 * Math.sin(PI * t) * (1 - t * .5); u.a = i.to.a + (1 - e) * 1.1; if (t === 1) { Object.assign(u, i.to); hit++; } }
      else if (a.kind === 'move') { const e = E.io(t); for (const q of ['x', 'z', 'y', 'a']) u[q] = a.from[q] + (i.to[q] - a.from[q]) * e; u.y += a.arc * Math.sin(PI * t); u.s = 1; if (t === 1 && a.arc) hit++; }
      else if (a.kind === 'flip') { const e = E.io(t), h = i.look.h; if (e < .5) u.f = e * PI; else { if (a.next) { i.look = a.next; a.next = null; } u.f = (e - 1) * PI; } u.s = 1; Object.assign(u, { x: i.to.x, z: i.to.z, a: i.to.a }); u.y = i.to.y + Math.abs(Math.sin(u.f)) * h * .52; if (t === 1) { u.f = 0; hit++; } }
      else if (a.kind === 'gone') { u.s = Math.max(0, a.from.s * (1 - t)); } else if (a.kind === 'fly') { const e = t * t; u.y = a.from.y + 5 * e; u.z = a.from.z - 30 * e; u.a = a.from.a + e * 2; u.s = 1 - t * .3; }
      if (t === 1) { if (i.a === a) i.a = null; if (i.off) items.delete(key); else if (a.kind !== 'gone') u.s = 1; }
    }
    if (hit) E.tock(Math.min(.5, .16 + hit * .05)); draw(); busy = on;
  }
  function clear() { items.clear(); busy = false; draw(); for (const [k, b] of groups) { group.remove(b.mesh); b.mesh.dispose(); groups.delete(k); } }
  return { sync, tick, clear, pictures, get n() { return items.size; }, get busy() { return busy; }, get draws() { return [...groups.values()].filter(b => b.n).length; } };
}
