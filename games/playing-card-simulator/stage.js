'use strict';
/* The play stage. A game page from PlaySomething! Beta lies flat on the 3D table
   inside an iframe. The page keeps its own rules, boards and modes; its cards are
   invisible. This file reads where they are and moves real 3D cards to the same
   places, so a tap or a drag on a card still lands on the page beneath it.

   page pixel (x, y)  ->  table (geo.cx + (x - w/2) * k, 0, geo.cz + (y - h/2) * k) */
const stage = (() => {
  const $ = id => document.getElementById(id), PI = Math.PI;
  const SUIT = { '\u2660': 0, '\u2665': 1, '\u2663': 2, '\u2666': 3 }, CLS = [0, 1, 3, 2], RANK = { A: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, J: 10, Q: 11, K: 12 };
  const CARDS = '#table .card,#table .cd,#table .uc,#felt .pc', PLACES = '#table .slot,#table .pile';
  const GLOW = { sel: [1, .83, .3, .95], hint: [.62, 1, .74, .9], win: [1, .83, .3, 1], gold: [1, .83, .3, .8], ok: [1, .95, .8, .34], lit: [1, .83, .3, .95] };
  const VIEWS = [['Seen from a chair', 1.05], ['Seen standing up', 1.25], ['Seen from straight above', PI / 2 - 1e-4]];
  let oval = null, E, T3, on = false, game = null, adv = null, frame = null, win = null, doc = null, saved = null, flat = true, zoom = 1, page = 0;
  let view = 2, tween = null, live = [], spare = [], used = [], fresh = false, special = '', four = false, hot = null, raised = [], pulses = false, clock = 0, barSig = '', hudSig = '', placeSig = '', tipRun = 0, lastTouch = 0;
  const geo = { w: 390, h: 640, k: .1, cx: 0, cz: 0, p: 1.25, D: 60, oy: 0, top: 0, left: 0, aw: 0, ah: 0 };
  try { view = Math.min(2, Math.max(0, +(localStorage.getItem('cards-view') ?? 2) || 0)); } catch (e) { }

  /* ---------- the camera: the page's rectangle fills the space between the two bars ---------- */
  function fit(w, h) {
    if (!on) return; const k0 = geo.k, c0 = E.camera, top = Math.ceil($('top').getBoundingClientRect().bottom), foot = $('gamebar').offsetHeight, framed = w > 900 && w > h && !E.soft && !!game && game.id !== 'pit' && !(game.id === 'room' && !cardRoom.A.own), side = framed ? Math.round(w * .05 + 12) : w > 900 ? 24 : 0, aw = w - side * 2, ah = Math.max(200, h - top - foot - 4);
    const p = geo.p = VIEWS[view][1], s = Math.sin(p), c = Math.cos(p), F = h / 2 / Math.tan(c0.fov * PI / 360), B = F * s, b = ah / (B + Math.sqrt(B * B + ah * ah * c * c)), a = aw / 2 * (1 - b * c) / F;
    const TB = E.TB, hz = (TB.z1 - TB.z0) / 2, own = game && !E.soft && (game.id === 'pit' || game.id === 'room' && !cardRoom.A.own); let D = Math.min((TB.x - 1.3) / a, (hz - 1.3) / b); if (own) D = 27 / Math.max(a, b); if (framed) D = Math.min(26.6 / a, 23 / b);
    for (let i = 0; i < 60 && !own && !framed; i++) { const x = a * D - (TB.x - TB.R), z = b * D - (hz - TB.R); if (x > 0 && z > 0 && Math.hypot(x, z) > TB.R - .7) D *= .985; else break; }
    const tall = game && game.tall || 470, sc = w < 700 ? 1 : Math.max(1, ah / tall); Object.assign(geo, { D, aw, ah, top, left: side, cx: 0, cz: framed ? 1 : (TB.z0 + TB.z1) / 2, w: Math.round(aw / sc), h: Math.round(aw / sc * b / a), oy: h / 2 - top - B * b / (1 + b * c) }); geo.k = 2 * a * D / geo.w; if (own) { if (!oval) oval = makeRoomTable(E); oval.show({ A: a * D, B: b * D, cz: geo.cz, ...(game.id === 'pit' ? diceRoom : cardRoom).look() }); } else if (oval && oval.on) oval.hide(); document.body.classList.toggle('ownoval', !!own); document.body.classList.toggle('framed', framed);
    /* the table ends just outside the page, so that its rail can be seen; small changes of the page do not move it */
    const f = geo.frame, X0 = a * D + .8, Z0 = b * D + .8; geo.frame = !framed ? null : f && Math.abs(f.x - X0) < .7 && Math.abs(f.z1 - 1 - Z0) < .7 ? f : { x: +X0.toFixed(2), z0: +(1 - Z0).toFixed(2), z1: +(1 + Z0).toFixed(2), R: 4 };
    if (frame && (frame.w !== geo.w || frame.h !== geo.h)) { frame.w = geo.w; frame.h = geo.h; frame.style.width = geo.w + 'px'; frame.style.height = geo.h + 'px'; placeSig = ''; }
    if (Math.abs(geo.k - k0) > 1e-6 && win && win.insideAsk) win.insideAsk();
  }
  function look() {
    const cam = E.camera, [w, h] = E.size, s = Math.sin(geo.p), c = Math.cos(geo.p), to = { p: E.V(geo.cx, s * geo.D, geo.cz + c * geo.D), t: E.V(geo.cx, 0, geo.cz), oy: geo.oy }; let f = to;
    if (tween) { const e = E.io(Math.min(1, tween.u)); f = { p: tween.p.clone().lerp(to.p, e), t: tween.t.clone().lerp(to.t, e), oy: tween.oy + (to.oy - tween.oy) * e }; }
    cam.position.copy(f.p); cam.lookAt(f.t); cam.near = Math.max(3, (f.p.y - 15) * .75); cam.setViewOffset(w, h, 0, f.oy, w, h); cam.updateMatrixWorld(); pin();
  }
  /* lay the page on the table: the camera's own matrix, written as a CSS transform */
  function pin() {
    if (!frame) return; const [w, h] = E.size; frame.style.visibility = tween && !flat ? 'hidden' : '';
    if (flat) { const s = Math.min(geo.aw / geo.w, geo.ah / geo.h); frame.style.transform = `translate(${geo.left + (geo.aw - geo.w * s) / 2}px,${geo.top + (geo.ah - geo.h * s) / 2}px) scale(${s})`; return; }
    const e = new T3.Matrix4().multiplyMatrices(E.camera.projectionMatrix, E.camera.matrixWorldInverse).elements, k = geo.k, x0 = geo.cx - geo.w / 2 * k, z0 = geo.cz - geo.h / 2 * k;
    const scr = (X, Z, I) => { const x = e[0] * X + e[8] * Z + e[12] * I, y = e[1] * X + e[9] * Z + e[13] * I, q = e[3] * X + e[11] * Z + e[15] * I; return [w / 2 * (x + q), h / 2 * (q - y), q]; }, A = scr(k, 0, 0), B = scr(0, k, 0), C = scr(x0, z0, 1), q = 1 / C[2];
    /* seen from straight above the page is only moved and enlarged: then the browser draws its letters at full sharpness */
    if (Math.abs(A[2] * q) * geo.w + Math.abs(B[2] * q) * geo.h < .0012) { const u = 1 + (A[2] * geo.w + B[2] * geo.h) * q / 2; frame.style.transform = `matrix(${[A[0], A[1], B[0], B[1], C[0], C[1]].map((v, i) => +(v * q / (i < 4 ? u : 1)).toFixed(7)).join()})`; return; }
    frame.style.transform = `matrix3d(${[A[0], A[1], 0, A[2], B[0], B[1], 0, B[2], 0, 0, 1 / q, 0, C[0], C[1], 0, C[2]].map(v => +(v * q).toFixed(9)).join()})`;
  }

  /* ---------- cards: objects from the table's own pool, given a face when one is known ---------- */
  function setFace(c, id) {
    if (c.id === id) return; if (c.id >= 0) { E.clearFace(c); used[c.id].delete(c.d); c.id = -1; } if (id < 0) return;
    const cap = E.pools.D; let d = 0; while (d < cap && used[id].has(d)) d++;
    if (d >= cap) { const o = live.find(x => x.id === id && !x.up) || spare.find(x => x.id === id); if (!o) return; E.clearFace(o); d = o.d; o.id = -1; }
    used[id].add(d); c.id = id; c.d = d;
  }
  function take() { const c = spare.pop(); if (!c) return null; c.on = true; c.key = c.el = c.at = null; c.up = false; c.dim = 1; c.glow = null; c.h = 0; c.hot = c.held = false; c.rock = 0; return c; }
  function free(c) { setFace(c, -1); c.on = false; c.k++; c.glow = null; c.hot = false; E.apply(c); spare.push(c); }
  /* a card on its way. Over a distance it is thrown: it climbs with the leading edge up, bends in the air, drifts a little
     to one side, touches the cloth after four fifths of the time and slides out to its place. Turned over on the spot it
     rolls across its long edge and springs flat. */
  function go(c, to, { delay = 0, dur = 360, arc = 0, spin = 0, bend = 0, ease = E.io, then } = {}) {
    const k = ++c.k; let f = null, dx = 0, dz = 0, len = 0, fly = false, side = 0, ax = null, over = false; c.to = to;
    E.run(dur, u => {
      if (c.k !== k) return; if (!f) { f = E.copy(c.pose); f.sc = c.sc; dx = to.p.x - f.p.x; dz = to.p.z - f.p.z; len = Math.hypot(dx, dz); fly = len > 1.6 * to.sc * E.W * .35 && arc > .2 * to.sc; side = (c.uid * 7919 % 13) / 6 - 1; ax = len > .01 ? E.V(dz / len, 0, -dx / len) : E.AX; over = Math.abs(f.q.dot(to.q)) < .72; }
      if (u === 1) c.to = null; const P = c.pose, touch = .8, air = fly ? Math.min(1, u / touch) : u, e = fly ? 1 - Math.pow(1 - u, 2.7) : ease(u), s = Math.sin(PI * air), sc2 = c.sc = f.sc + (to.sc - f.sc) * e;
      P.p.lerpVectors(f.p, to.p, e); if (fly) { const q = Math.sin(PI * e) * len * .03 * side / len; P.p.x -= dz * q; P.p.z += dx * q; }
      const turn = over ? fly ? E.io(Math.min(1, air * 1.06)) : e : e; P.q.slerpQuaternions(f.q, to.q, turn); if (spin) P.q.premultiply(E.Q(E.AY, spin * 2 * PI * (1 - E.out(u))));
      /* rolling over its long edge the card stands on that edge; thrown, the front edge rides up */
      P.p.y += fly ? arc * s * (1 - .25 * (1 - air)) : over ? Math.max(arc, E.W * .5 * sc2) * Math.abs(Math.sin(PI * turn)) : arc * s; if (fly && !over) P.q.premultiply(E.Q(ax, (.2 + .05 * side) * s * (1 - u * .4)));
      const wob = fly ? s + .32 * Math.sin(u * 19) * (1 - u) : over ? Math.sin(PI * turn) * 1.7 - .35 * Math.sin(PI * 3 * u) * (1 - u) : s, b = bend * wob + (fly && u > touch ? bend * .5 * Math.sin(PI * (u - touch) / (1 - touch)) : 0);
      for (let i = 0; i < 3; i++) { P.bx[i] = i ? b * (fly ? .8 : 1) : 0; P.by[i] = i && fly ? b * .55 : 0; } const hi = Math.max(0, P.p.y - to.p.y) / sc2, a = u < .5 ? f.ao : to.ao, up = arc > .2 * sc2 || over ? Math.exp(-hi * 1.5) * (u < .12 ? 1 - u * 4 : Math.min(1, .5 + u * .5)) : 1; P.ao[0] = a[0] * up; P.ao[1] = a[1] + Math.min(.6, hi * .2); if (u === 1) { P.ao[0] = to.ao[0]; P.ao[1] = to.ao[1]; for (let i = 0; i < 3; i++) P.bx[i] = P.by[i] = 0; P.p.copy(to.p); P.q.copy(to.q); } E.apply(c); if (u === 1 && then) then();
    }, delay);
  }
  const X = x => geo.cx + (x - geo.w / 2) * geo.k, Z = y => geo.cz + (y - geo.h / 2) * geo.k;
  const poseAt = (x, y, h, rot, up, sc, ao) => ({ p: E.V(X(x), h + E.T * sc / 2, Z(y)), q: E.Q(E.AY, rot).multiply(up ? E.UP : E.DOWN), bx: [0, 0, 0], by: [0, 0, 0], ao, sc });

  /* cards left on the table by the deck or by the last game: the next game takes them over,
     so they fly from where they lie to their new places; the ones it does not need are cleared away */
  const lying = () => live.filter(c => c.on).map(c => ({ pose: E.copy(c.pose), sc: c.sc, id: c.face, up: c.up && c.face >= 0 }));
  function adopt(list) { for (const g of list) { const c = take(); if (!c) break; c.sc = g.sc; c.pose = g.pose; c.face = g.up ? g.id : -1; c.up = g.up; if (g.up) setFace(c, g.id); c.at = { ghost: true, n: -1, x: 0, y: 0, w: 0, key: null, up: g.up, rot: 0, lift: 0, dim: 1 }; live.push(c); E.apply(c); } }
  function clearOff(list) { let i = 0; for (const c of [...list]) { live.splice(live.indexOf(c), 1); c.glow = null; c.held = c.rolling = false; const to = E.copy(c.pose); to.p.set(-5 + c.jit[0] * 20, 3, E.TB.z0 - 9); to.ao = [0, 1]; to.sc = c.sc; if (c.at.same && c.at.n > 2 && !c.at.up) free(c); else go(c, to, { delay: Math.min(260, i++ * 9), dur: 430, arc: 1.2 * c.sc, then: () => free(c) }); } }

  /* ---------- reading the page ---------- */
  function readCard(el) {
    const l = el.classList; let face = -1, up = true;
    if (l.contains('card')) { up = !l.contains('down'); const f = el.firstElementChild; if (f) { if (l.contains('joker')) face = 52 + (/[13579]$/.test(el.dataset.id || '') ? 1 : 0); else { const s = /\bs([0-3])\b/.exec(f.className), b = f.querySelector('b'); if (s && b && b.textContent in RANK) face = CLS[s[1]] * 13 + RANK[b.textContent]; } } if (el.id === 'stk' || l.contains('pl')) face = -1; }
    else if (l.contains('uc')) { up = !l.contains('back'); if (up) { const t = el.textContent, c = 'RYGB'.search((/\b([RYGB])\b/.exec(el.className) || [])[1] || '#'), v = { '\u2298': 10, '\u21c4': 11, '+2': 12 }[t] ?? +t; face = t === '\u2605' ? 52 : t === '+4' ? 53 : c * 13 + v; } }
    else if (l.contains('pc')) { up = !l.contains('dn'); const r = el.querySelector('.rk'), s = el.querySelector('.su'); if (up) { if (!r) return null; face = r.textContent === 'JK' ? 52 : SUIT[s.textContent] * 13 + RANK[r.textContent]; } }
    else { if (l.contains('empty')) return null; up = !l.contains('back'); if (up) { if (el.dataset.e) face = +el.dataset.e; else { const r = el.querySelector('b'), s = el.querySelector('i'); if (!r || !s) return null; face = SUIT[s.textContent] * 13 + RANK[r.textContent]; } } }
    return { face: face >= 0 ? face : -1, up };
  }
  function scan() {
    const out = [], holes = [], rows = [...doc.querySelectorAll(CARDS)].map((el, i) => [el, (+el.style.zIndex || 0) * 1e4 + i]).sort((a, b) => a[1] - b[1]);
    for (const [el] of rows) {
      if (el.dataset.n === '0') continue; const r = el.getBoundingClientRect(); if (r.width < 4) continue; const q = readCard(el), rot = /rotate\((-?[\d.]+)deg/.exec(el.style.transform), x = r.left + r.width / 2, y = r.top + r.height / 2, w = rot ? el.offsetWidth * zoom : r.width;
      if (!q) { holes.push([x, y, r.width, r.height, '']); continue; }
      const cl = el.classList, pa = el.parentElement.classList, glow = cl.contains('sel') ? 'sel' : cl.contains('hint') ? 'hint' : cl.contains('win') ? 'win' : cl.contains('gold') || cl.contains('glow') ? 'gold' : cl.contains('ok') ? 'ok' : pa.contains('lit') || pa.contains('held') ? 'lit' : pa.contains('ok') ? 'hint' : null;
      const d = { el, x, y, w, rot: rot ? -rot[1] * PI / 180 : 0, face: q.face, up: q.up, glow, lift: glow === 'sel' || glow === 'lit' ? 1 : 0, dim: cl.contains('dim') || cl.contains('disc') ? .6 : 1, drag: cl.contains('drag'), key: el.dataset.k || pa.contains('slotc') && el.parentElement.dataset.k || null, spin: cl.contains('spn'), shake: !!(el.firstElementChild && el.firstElementChild.classList.contains('shake')) || cl.contains('shake'), wait: parseFloat(el.style.transitionDelay) || 0, from: el.__from || (cl.contains('in') ? poker(el, x, y) : null) };
      for (let n = Math.min(90, +el.dataset.n || 1) - 1; n > 0; n--) out.push({ ...d, el: null, face: -1, up: false, under: true, glow: null, lift: 0, key: null, from: null }); out.push(d);
    }
    for (const el of doc.querySelectorAll(PLACES)) { const r = el.getBoundingClientRect(); if (r.width > 4) holes.push([r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, win.insideClean(el.textContent) || (el.dataset.again === '1' || /[\u21bb\u21ba]/.test(el.textContent) ? 'again' : ''), el.classList.contains('hint')]); }
    /* stack heights: a card rests on whatever it overlaps */
    for (let i = 0; i < out.length; i++) { const a = out[i], hw = a.w / 2 - 1.2, hh = a.w * .7 - 1.2; a.n = 0; a.same = false; for (let j = i - 1; j >= 0; j--) { const b = out[j]; if (b.n + 1 <= a.n || Math.abs(a.x - b.x) > hw + b.w / 2 - 1.2 || Math.abs(a.y - b.y) > hh + b.w * .7 - 1.2) continue; a.n = b.n + 1; if (Math.abs(a.x - b.x) < 1.5 && Math.abs(a.y - b.y) < 1.5) a.same = true; } }
    return { out, holes };
  }
  /* the poker pages describe their deal style with four CSS variables */
  function poker(el, x, y) { const v = n => el.style.getPropertyValue(n), at = (s, W) => /v[wh]/.test(s) ? parseFloat(s) / 100 * W : parseFloat(s) || 0; return [x + at(v('--tx'), geo.w) - el.offsetWidth * zoom / 2, y + at(v('--ty'), geo.h) - el.offsetHeight * zoom / 2, parseFloat(v('--r')) || 0, v('--s') === '' ? 1 : +v('--s')]; }

  /* ---------- match what the page shows to the cards on the table, then move only what changed ---------- */
  /* ---------- shuffled before every game ---------- */
  let decks = null, mixing = false, mixed = false, skipMix = false; const CARDY = new Set(['blackjack', 'holdem', 'omaha', 'draw', 'stud', 'vpoker', 'baccarat', 'tcpoker', 'caribbean', 'letitride', 'casinowar', 'reddog', 'deuces', 'mhilo', 'mcard']), wantsMix = g => !E.calm && !E.soft && E.set.shuffle !== false && (g.sec === 'Solitaire' || g.sec === 'Card Games' || CARDY.has(g.id));
  addEventListener('pointerdown', e => { if (mixing && !(e.target.closest && e.target.closest('header,#gamebar,#games,#picker,#settings'))) skipMix = true; }, true);
  async function mix(me, n = 52) {
    if (!decks) decks = makeShuffles(E); mixing = true; skipMix = false; for (const c of live) { c.glow = null; c.held = c.rolling = false; if (!c.at || !c.at.ghost) c.at = { ghost: true, x: 0, y: 0, w: 0, key: null, rot: 0, lift: 0, dim: 1 }; c.el = null; c.dim = 1; }
    while (live.length > 54) { const c = live.pop(); free(c); } while (live.length < n) { const c = take(); if (!c) break; c.sc = .9; const P = { p: E.V(-6 + c.jit[0] * 60 + (live.length % 9 - 4) * .5, 2 + live.length * .03, E.TB.z0 - 8), q: E.DOWN.clone(), bx: [0, 0, 0], by: [0, 0, 0], ao: [0, 1] }; c.pose = P; c.face = -1; c.up = false; c.at = { ghost: true, x: 0, y: 0, w: 0, key: null, up: false, rot: 0, lift: 0, dim: 1 }; live.push(c); }
    const half = geo.w / 2 * geo.k, sc = E.clamp(half / 17, .55, 1.45), list = [...live]; await decks.play(list, sc, { x: geo.cx, z: geo.cz }, () => skipMix || me !== page, () => { for (const c of list) { if (c.id >= 0) setFace(c, -1); c.face = -1; c.up = false; } }); if (me !== page) { mixing = false; return; }
    list.forEach((c, i) => { c.at.n = i; c.at.up = false; }); mixing = false; mixed = true;
  }
  function cardsNow() {
    if (mixing) return;
    for (const c of live) if (c.at.ghost) { const n0 = c.at.n; c.at.x = (c.pose.p.x - geo.cx) / geo.k + geo.w / 2; c.at.y = (c.pose.p.z - geo.cz) / geo.k + geo.h / 2; c.at.w = c.sc * E.W / geo.k; }
    const gs = [geo.w, geo.h, geo.k.toFixed(5)].join(), shifted = gs !== geoSig; geoSig = gs;
    const { out, holes } = scan(), first = !live.length, deal = fresh || first; if (fresh && !first && !mixed && game.sec === 'Solitaire' && wantsMix(game) && out.length > 20) { const me = page; print(holes, out); mix(me, Math.min(52, out.length)).then(() => { if (me === page && win) { fresh = true; cardsNow(); } }); return; } mixed = false; fresh = false; print(holes, out); if (!out.length && !live.length) return;
    const left = new Set(live), todo = new Set(out), pair = (d, c) => { d.c = c; left.delete(c); todo.delete(d); }, dist = (d, c) => Math.hypot(d.x - c.at.x, d.y - c.at.y);
    const best = (d, ok) => { let b = null, bs = 1e9; for (const c of left) { if (!ok(c)) continue; const s = dist(d, c) - c.at.n * .01; if (s < bs) { bs = s; b = c; } } return b; };
    const held = new Map(), nodes = new Map(); for (const c of live) { if (c.at.key) held.set(c.at.key, c); if (c.el) nodes.set(c.el, c); }
    for (const d of out) { const c = d.key ? held.get(d.key) : d.el && nodes.get(d.el); if (c && left.has(c) && (d.key || d.face < 0 || c.face === d.face || c.face < 0)) pair(d, c); }
    for (const d of todo) if (d.face >= 0) { const c = best(d, c => c.face === d.face); if (c) pair(d, c); }
    for (const d of [...todo]) if (d.face < 0) { const near = d.w * .55; let b = null; for (const c of left) if (c.face < 0 && dist(d, c) < near && (!b || c.at.n < b.at.n)) b = c; if (b) pair(d, b); }
    for (const d of [...todo]) if (d.face >= 0) { const c = best(d, c => c.face < 0); if (c) pair(d, c); }
    for (const d of [...todo]) if (d.face < 0) { const c = best(d, c => c.face < 0) || best(d, () => true); if (c) pair(d, c); }
    const stock = out.reduce((a, d) => !d.up && d.n > 3 && (!a || d.n > a.n) ? d : a, null), dealer = E.V(0, 4.5, E.TB.z0 - 7);
    let moved = 0, flips = 0, order = 0, far = 0;
    for (const d of out) {
      let c = d.c, born = false; if (!c) { c = take(); if (!c && left.size) { const g = [...left].pop(); left.delete(g); live.splice(live.indexOf(g), 1); free(g); c = take(); } if (!c) continue; born = true; live.push(c); }
      const sc = d.w * geo.k / E.W, tilt = d.rot + c.jit[2] * 1.3, ao = d.same ? [0, .6] : d.n ? [.34, .62] : [d.under || stock && stock.x === d.x && stock.y === d.y ? .6 : .46, .9], to = poseAt(d.x, d.y, d.n * E.GAP * sc, tilt, d.up, sc, ao); to.p.x += c.jit[0] * sc * .7; to.p.z += c.jit[1] * sc * .7; to.p.y += d.lift * .42 * sc;
      const was = c.at, turned = !born && c.up !== d.up;
      if (born) {
        const s = d.from, st = { ...to, q: to.q.clone(), ao: [0, 1] }; if (d.face >= 0) setFace(c, d.face);
        if (s) { st.p = E.V(X(s[0] + d.w / 2), 1.5 + (s[3] > 1 ? s[3] * 7 : 0), Z(s[1] + d.w * .7)); st.q = E.Q(E.AY, tilt - s[2] * PI / 180 % (2 * PI)).multiply(E.DOWN); st.sc = sc * (s[3] > 1 ? 1 : Math.max(.02, s[3])); }
        else if (stock && !d.same && d !== stock && !deal) { st.p = E.V(X(stock.x), stock.n * E.GAP * sc + .3, Z(stock.y)); st.q = E.DOWN.clone(); } else { st.p = dealer.clone(); st.p.x += c.jit[0] * 20; st.p.y += d.n * .03; st.q = E.DOWN.clone(); }
        c.sc = st.sc; c.pose = st; E.apply(c);
      }
      const key = d.face; c.face = key; c.el = d.el; c.up = d.up; c.at = d; c.dim = d.dim; if (c.glow !== d.glow || was && was.dim !== d.dim) { c.glow = d.glow; E.apply(c); }
      if (d.drag) { if (!c.held) { c.held = true; c.k++; c.vx = 0; if (key >= 0) setFace(c, key); } c.goal = to; continue; }
      const back = c.held; c.held = false; if (d.spin) { if (key >= 0) { setFace(c, key); E.apply(c); } if (!c.rolling) { c.rolling = true; c.k++; } c.goal = to; continue; } const stop = c.rolling; c.rolling = false;
      const same = was && !shifted && !back && !stop && Math.abs(was.x - d.x) < .6 && Math.abs(was.y - d.y) < .6 && was.n === d.n && Math.abs(was.w - d.w) < .4 && was.lift === d.lift && was.rot === d.rot;
      if (d.shake && !c.rock) { c.rock = 1; const k = ++c.k, x = to.p.x; E.run(320, u => { if (c.k !== k) return; c.pose.p.x = x + Math.sin(u * PI * 5) * .28 * sc * (1 - u); E.apply(c); }); } else if (!d.shake) c.rock = 0;
      if (same && !turned && !born) { if (key >= 0 && c.id !== key) { setFace(c, key); E.apply(c); } continue; }
      const len = Math.hypot(c.pose.p.x - to.p.x, c.pose.p.z - to.p.z) / sc, wait = d.wait || (deal && !d.under && !d.same && (born || len > 1) ? order++ * (out.length > 60 ? 16 : 26) : 0), flying = len > 2.2 || born, lift = turned || stop ? E.W * .56 * sc : 0;
      if (key >= 0 && d.up) setFace(c, key); const arc = Math.max(lift, flying ? (.9 + Math.min(3, len * .09)) * sc : 0), dur = born ? 520 : flying ? Math.min(680, 320 + len * 13) : turned ? 380 : 210;
      go(c, to, { delay: wait, dur, arc, bend: flying || turned ? (d.up ? .03 : -.03) / sc : 0, ease: flying && !turned ? E.out : E.io, then: key < 0 ? () => { if (c.face < 0) setFace(c, -1); } : key >= 0 && !d.up ? () => setFace(c, key) : null });
      if (flying) { moved++; far = Math.max(far, len); if (moved <= (deal ? 30 : 4)) setTimeout(() => E.flick(deal ? .35 : .6), wait + dur * .8); } else if (turned && flips++ < 3) setTimeout(() => E.flick(.7), wait + 60);
    }
    if (moved && far > 6) E.slide(.18, deal ? .7 : 1); if (moved > 4 && !deal) E.slide(.35);
    /* cards the page no longer shows are swept off to the dealer's side */
    clearOff(left);
    pulses = live.some(c => c.glow === 'hint' && c.at.el && c.at.el.classList.contains('card')); E.dirty();
  }

  /* ---------- dice: the page rolls the numbers, the table throws the dice ---------- */
  let dice = null;
  /* a die on a board lies as high as the board; in a pocket (data-in) it sits partly below the wood */
  function onBoard(el, size) { const b = el.closest('[data-prop=board]'); if (!b) return { y: 0, top: 0 }; const t = b.getBoundingClientRect().width * geo.k * +(el.dataset.lift || b.dataset.lift || .013); return { y: t - size * (+el.dataset.in || 0), top: t }; }
  function diceNow() {
    const els = [...doc.querySelectorAll('#table .die')]; if (!els.length && !dice) return; if (!dice) dice = makeDice(E); const rolling = !!(win.K && win.K.busy || win.S && (win.S.rolling || win.S.busy && (game.id === 'craps' || game.id === 'sicbo')));
    dice.sync(els.map((el, i) => { const r = el.getBoundingClientRect(), l = el.classList, raw = +el.dataset.v || 0, v = raw || 1 + (i * 7 + 3) % 6, col = ['red', 'ruby', 'hid', 'num', 'q0', 'q1', 'q2', 'q3'].find(c => l.contains(c)) || (game.id === 'craps' || game.id === 'sicbo' ? 'ruby' : 'white'); return { x: X(r.left + r.width / 2), z: Z(r.top + r.height / 2), s: r.width * geo.k * .92, v, col, kind: +el.dataset.k || 0, held: l.contains('held'), dim: l.contains('dim') ? .5 : raw ? 1 : .62, lit: l.contains('lit'), ...(el.dataset.go !== undefined ? { go: +el.dataset.go, way: el.dataset.way, from: spotOf(el.dataset.from), wall: spotOf(el.dataset.wall), mid: spotOf(el.dataset.mid), rad: (+el.dataset.rad || 0) * geo.k } : {}), ...onBoard(el, r.width * geo.k * .92) }; }).filter(d => d.s > .05), rolling);
  }

  /* ---------- chips, numbered balls and wheels: the page says where, the table has the pieces ---------- */
  let props = null, men = null, before = false;
  const spotOf = s => { if (!s || !s.includes(',')) return s; const [a, b] = s.split(',').map(Number); return { x: X(a), z: Z(b) }; };
  function propsNow() {
    const els = [...doc.querySelectorAll('#table [data-prop],#felt [data-prop]')]; if (!els.length && !before) return; if (!props) props = makeProps(E); const want = { chips: [], balls: [], roulette: null, six: null, hint: 'bank', board: null, men: [], houses: [], tiles: [], cups: [], bugs: [], marks: [], armies: [], tools: [], beads: [] }; let n = 0;
    for (const el of els) {
      const d = el.dataset; if (d.prop === 'hint') { want.hint = d.v; continue; } if (d.prop === 'man') { want.men.push({ key: d.k, kind: d.kind || 'pawn', c: +d.c || 0, face: +d.face || 0, at: +d.at, slot: +d.slot || 0, of: +d.of || 1, way: d.way || '', go: +d.go || 0, on: d.on === '1', gone: d.gone === '1' }); continue; } if (d.prop === 'tile') { want.tiles.push({ at: +d.at, open: d.open === '1', sel: d.sel === '1' }); continue; } if (d.prop === 'plot') { want.houses.push({ at: +d.at, o: d.o === undefined ? -1 : +d.o, n: +d.n || 0, m: d.m === '1' }); continue; } if (d.prop === 'bug') { want.bugs.push({ k: +d.k, v: d.v.split(',').map(Number), won: +d.won || 0 }); continue; } if (d.prop === 'bead') { want.beads.push({ k: +d.k, v: +d.v, t: +d.t }); continue; } if (d.prop === 'mark') { want.marks.push({ key: d.k, at: +d.at, t: d.t || 'x', c: +d.c || 0, by: d.by }); continue; } if (d.prop === 'army') { want.armies.push({ k: +d.k, n: +d.n, up: +d.up || 0, rows: +d.rows || 1, lost: d.lost ? d.lost.split(',').map(Number) : [], go: +d.go || 0 }); continue; } if (d.prop === 'chip' && !+d.v) continue; const r = el.getBoundingClientRect(), s = r.width / 2 * geo.k, x = X(r.left + r.width / 2), z = Z(r.top + r.height / 2); if (d.prop === 'win') { want.win = want.win || { x, z }; continue; } if (s < .02) continue;
      if (d.prop === 'puck') { want.puck = { x, z, s, on: d.on === '1' }; continue; } if (d.prop === 'dome') { want.dome = { x, z, s, go: +d.go || 0 }; continue; } if (d.prop === 'cup') { want.cups.push({ key: d.k, x, z, s, up: d.up === '1', shake: +d.shake || 0, yaw: +d.yaw || 0 }); continue; }
      if (d.prop === 'tool') { want.tools.push({ key: d.k, kind: d.kind, x, z, s: r.width * geo.k, yaw: +d.yaw || 0, c: +d.c || 0 }); continue; }
      if (d.prop === 'board') { want.board = { kind: d.k, spec: JSON.parse(d.spec), state: d.state, x, z, w: r.width * geo.k }; continue; }
      if (d.prop === 'chip') want.chips.push({ key: d.k, x, z, s, v: +d.v, on: d.on === '1', face: d.face === '1', first: !before, from: spotOf(d.from), to: spotOf(d.to), take: d.take === '1', pile: d.pile === '1', set: d.set || 'a', list: d.l });
      else if (d.prop === 'ball') want.balls.push({ key: d.k, x, z, s, t: d.t, c: +d.c || 0, on: d.on === '1', slow: +d.slow || 0 });
      else if (d.prop === 'roulette') want.roulette = { x, z, s, n: d.n === '' ? null : +d.n, go: +d.go, ms: +d.ms }; else if (d.prop === 'six') want.six = { x, z, s, pos: +d.pos, go: +d.go, ms: +d.ms, list: d.list.split(',') };
    }
    before = els.length > 0; props.sync(want); if (want.board || want.cups.length || men) { if (!men) men = makePieces(E); men.sync(want); }
  }

  /* ---------- tiles, keys, lamps and trays: play/solids.js lists them ---------- */
  let solid = null, solidSig = '';
  function solidsNow() { const list = win.solids && (!flat || solid && solid.n) ? win.solids() : null; if (!list || !list.length && !solid) return; if (!solid) { solid = makeSolids(E); fresh2 = true; } const gs = [geo.w, geo.h, geo.k.toFixed(5), zoom.toFixed(4)].join(), shifted = gs !== solidSig; solidSig = gs; solid.sync(list, { k: geo.k, w: geo.w, h: geo.h, X, Z, px: geo.aw / geo.w * (E.soft ? 1 : E.renderer.getPixelRatio()), shifted }, fresh2); if (list.length) fresh2 = false; }
  let fresh2 = true;
  /* the sets that came with the word, number, quiz, memory and reflex games: play/b3.js moves them, b3.js draws them */
  let blocks = null; const blocksNow = dt => { if (!win || !win.B3 || !win.B3.on) return; if (!blocks) blocks = makeBlocks(E); try { blocks.tick(dt, win.B3, geo, view > 1 && !tween); } catch (e) { console.error(e); win.B3.fail('draw'); blocks.clear(); } };

  /* ---------- outlines, letters and betting layouts printed on the felt ---------- */
  let sheet = null, lint = null;
  const inkNow = () => [...doc.querySelectorAll('#table [data-ink],#felt [data-ink]')].map(el => { const r = el.getBoundingClientRect(), d = el.dataset; return [+r.left.toFixed(1), +r.top.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1), d.ink, d.t || '', +d.f || 18, d.sub || '', d.shape || '', d.col || '#fffaf0', d.hi === '1']; }).filter(v => v[2] > 2 && v[3] > 2);
  /* a lantern between two lines of lettering, printed in one colour */
  function crest(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 25px Rokkitt,Georgia,serif'; c.fillText('LANTERN', -82, -2); c.fillText('STREET', 78, -2); c.font = '600 12.5px Rokkitt,Georgia,serif'; c.fillText('CARD  ROOM', 0, 42); c.lineWidth = 1.2; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 46, 42); c.lineTo(q * 118, 42); c.stroke(); }
    c.lineWidth = 2.2; c.beginPath(); c.arc(0, -33, 5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-9, -19); c.quadraticCurveTo(0, -31, 9, -19); c.closePath(); c.fill(); c.fillRect(-13, -19, 26, 3.4); c.beginPath(); c.moveTo(-12, -13); c.lineTo(-15, 14); c.lineTo(15, 14); c.lineTo(12, -13); c.closePath(); c.stroke(); c.fillRect(-17, 15.5, 34, 4); c.fillRect(-11, 21, 22, 3); c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(8, 1, 6, 10, 0, 11); c.bezierCurveTo(-6, 10, -8, 1, 0, -9); c.fill(); c.restore();
  }
  function inkOn(c, list, W2, H2) {
    const z = zoom, star2 = (x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i & 1 ? r * .42 : r, a = i * PI / 5; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); };
    const lines = (t, max) => { const o = []; let l = ''; for (const w of t.split(' ')) { const n = l ? l + ' ' + w : w; if (l && c.measureText(n).width > max) { o.push(l); l = w; } else l = n; } o.push(l); return o; };
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y, w, h, ink, t, f, sub, shape, col, hi] of list) {
      if (ink !== '-') { c.fillStyle = ink; c.fillRect(x, y, w, h); } c.strokeStyle = 'rgba(255,250,236,.9)'; c.lineWidth = Math.max(.8, 1.3 * z); if (shape === 'paint') { win.pitPaint && win.pitPaint(c); continue; } if (shape === 'crest') { crest(c, x + w / 2, y + h / 2, Math.min(w / 260, h / 90), col || 'rgba(240,214,140,.34)'); continue; } if (shape === 'oval') { const r = Math.min(w, h) / 2; c.strokeStyle = 'rgba(233,203,120,.62)'; c.lineWidth = 2.2 * z; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); c.lineWidth = .9 * z; c.beginPath(); c.roundRect(x + 6 * z, y + 6 * z, w - 12 * z, h - 12 * z, r - 6 * z); c.stroke(); continue; } if (shape !== 'ring' && shape !== 'word') c.strokeRect(x, y, w, h); const mx = x + w / 2, my = y + h / 2; c.fillStyle = col;
      if (shape === 'ring') { c.beginPath(); c.arc(mx, my, Math.min(w, h) / 2 - z, 0, 7); c.fillStyle = 'rgba(0,0,0,.16)'; c.fill(); c.strokeStyle = hi ? '#ffd34d' : 'rgba(255,211,77,.8)'; c.lineWidth = (hi ? 4.4 : 2.2) * z; c.stroke(); if (t) { c.fillStyle = 'rgba(255,225,130,.9)'; let size = f * z; c.font = `700 ${size}px Rokkitt,Georgia,serif`; const l = t.split('|'); l.forEach((q, i) => c.fillText(q, mx, my + (i - (l.length - 1) / 2) * size * .96 + size * .05)); } continue; }
      if (shape[0] === '#') { const a = Math.min(w * .34, h * .78), b = h * .34; c.fillStyle = shape; c.beginPath(); c.moveTo(mx - a, my); c.lineTo(mx, my - b); c.lineTo(mx + a, my); c.lineTo(mx, my + b); c.closePath(); c.fill(); c.stroke(); }
      else if (shape.startsWith('pips')) { const s = Math.min(w, h) * .6, n = +shape[4], g = s * .27, mx = t ? x + h * .5 : x + w * .38; c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(mx - s / 2, my - s / 2, s, s, s * .16); c.fill(); c.fillStyle = '#14110f'; for (const p of [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n]) { c.beginPath(); c.arc(mx + (p % 3 - 1) * g, my + ((p / 3 | 0) - 1) * g, s * .095, 0, 7); c.fill(); } if (t) { let size = f * z; c.fillStyle = col; c.font = `700 ${size}px Rokkitt,Georgia,serif`; const room = w - h * 1.1, long = c.measureText(t + ' ' + sub).width; if (long > room) { size *= room / long; c.font = `700 ${size}px Rokkitt,Georgia,serif`; } c.textAlign = 'left'; c.fillText(t, x + h * .94, my + size * .05); if (sub) { c.textAlign = 'right'; c.fillText(sub, x + w - h * .16, my + size * .05); } c.textAlign = 'center'; } }
      else { let size = f * z; c.font = `700 ${size}px Rokkitt,Georgia,serif`; const tw = c.measureText(t).width; if (tw > w * .92 && t.includes(' ') && h > size * 2) { const l = lines(t, w * .9); l.forEach((q, i) => c.fillText(q, mx, my + (i - (l.length - 1) / 2) * size * 1.02)); } else { if (tw > w * .92) { size *= w * .92 / tw; c.font = `700 ${size}px Rokkitt,Georgia,serif`; } c.fillText(t, mx, my + (sub ? -size * .28 : size * .05)); if (sub) { const q = Math.max(9 * z, f * z * .5); c.font = `600 ${q}px Rokkitt,Georgia,serif`; const l = lines(sub, w * .9); l.forEach((v, i) => c.fillText(v, mx, my + size * .5 + i * q * 1.05)); } } }
      if (hi) { c.strokeStyle = '#ffd34d'; c.lineWidth = 3.4 * z; c.strokeRect(x + 1.7 * z, y + 1.7 * z, w - 3.4 * z, h - 3.4 * z); }
    }
    /* the nap of the felt shows through the ink */
    if (!lint) { lint = document.createElement('canvas'); lint.width = lint.height = 256; const q = lint.getContext('2d'), d = q.createImageData(256, 256); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.random() * 74; q.putImageData(d, 0, 0); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.createPattern(lint, 'repeat'); c.fillRect(0, 0, W2, H2); c.restore();
  }
  function print(holes, out) { const ink = inkNow();
    const list = holes.filter(h => h[4] === '' || !out.some(d => Math.abs(d.x - h[0]) < 3 && Math.abs(d.y - h[1]) < 3)).concat(holes.filter(h => h[4] !== '' && out.some(d => Math.abs(d.x - h[0]) < 3 && Math.abs(d.y - h[1]) < 3)).map(h => [h[0], h[1], h[2], h[3], '', h[5]])), sig = geo.w + 'x' + geo.h + 'x' + geo.k.toFixed(5) + JSON.stringify(ink) + JSON.stringify(list.map(h => h.map(v => typeof v === 'number' ? Math.round(v) : v))); if (sig === placeSig) return; placeSig = sig;
    if (!sheet) { const cv = document.createElement('canvas'); sheet = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshStandardMaterial({ transparent: !!E.soft, blending: E.soft ? T3.NormalBlending : T3.CustomBlending, blendSrc: T3.SrcAlphaFactor, blendDst: T3.OneMinusSrcAlphaFactor, depthWrite: false, roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); sheet.rotation.x = -PI / 2; sheet.receiveShadow = true; sheet.renderOrder = -1; sheet.cv = cv; E.scene.add(sheet); }
    const q = Math.min(E.maxTex, E.touch ? 2048 : 4096) / Math.max(geo.w, geo.h), cv = sheet.cv; cv.width = Math.round(geo.w * q); cv.height = Math.round(geo.h * q); const c = cv.getContext('2d'); c.scale(q, q); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (ink.length) inkOn(c, ink, cv.width, cv.height);
    for (const [x, y, w, h, t, hint] of list) {
      const r = w * .055; c.strokeStyle = hint ? 'rgba(157,247,182,.95)' : 'rgba(255,251,238,.5)'; c.lineWidth = Math.max(1, w * .022) * (hint ? 2 : 1); c.beginPath(); c.roundRect(x - w / 2 + 1.5, y - h / 2 + 1.5, w - 3, h - 3, r); c.fillStyle = 'rgba(0,0,0,.09)'; c.fill(); c.stroke();
      if (!t) continue; c.fillStyle = c.strokeStyle = 'rgba(255,251,238,.46)'; if (t === 'again') { c.lineWidth = w * .06; c.beginPath(); c.arc(x, y, w * .2, -.2, PI * 1.55); c.stroke(); const a = PI * 1.55, ax = x + Math.cos(a) * w * .2, ay = y + Math.sin(a) * w * .2; c.beginPath(); c.moveTo(ax + w * .13, ay + w * .015); c.lineTo(ax - w * .03, ay - w * .11); c.lineTo(ax - w * .03, ay + w * .13); c.fill(); continue; }
      const suit = SUIT[t[0]]; if (suit !== undefined && t.length === 1) { c.save(); c.globalAlpha = .46; pip(c, SUITS[suit], x, y, w * .5, false, '#fffbee'); c.restore(); } else { c.font = `600 ${Math.min(w * .5, w * 1.5 / t.length)}px Rokkitt,Georgia,serif`; c.fillText(t, x, y + w * .03); }
    }
    if (sheet.material.map) sheet.material.map.dispose(); sheet.material.map = new T3.CanvasTexture(cv); sheet.material.map.colorSpace = T3.SRGBColorSpace; sheet.material.map.anisotropy = 8; sheet.material.needsUpdate = true; sheet.position.set(geo.cx, .004, geo.cz); sheet.scale.set(geo.w * geo.k, geo.h * geo.k, 1); sheet.visible = true; E.dirty();
  }

  /* ---------- every frame: held cards follow the finger, reels roll, hints breathe ---------- */
  function tick(dt) {
    if (dice) dice.tick(dt); if (props) props.tick(dt); if (men) men.tick(dt); if (solid) solid.tick(dt); if (!on) return; blocksNow(dt); clock += dt; if (tween) { tween.u += dt / 900; if (tween.u >= 1) tween = null; E.dirty(); }
    for (const c of live) {
      if (c.held && c.goal) { const P = c.pose, g = c.goal.p, k = 1 - Math.exp(-dt / 26), ox = P.p.x; P.p.x += (g.x - ox) * k; P.p.z += (g.z - P.p.z) * k; P.p.y += (1.7 * c.sc + g.y - P.p.y) * (1 - Math.exp(-dt / 70)); c.vx = c.vx * .7 + (P.p.x - ox) / Math.max(1, dt) * .3; P.q.slerp(E.Q(E.AZ, E.clamp(-c.vx * 5, -.3, .3)).multiply(c.goal.q), k); P.ao[0] *= .85; E.apply(c); }
      else if (c.rolling && c.goal) { const P = c.pose, a = clock / 62 + c.uid; P.p.copy(c.goal.p); P.p.y += .35 * c.sc + Math.abs(Math.sin(a)) * .5 * c.sc; P.q.copy(E.Q(E.AX, Math.sin(a) * .5)).multiply(c.goal.q); P.ao[0] = .15; E.apply(c); }
    }
    if (pulses) { E.pulse(.55 + .45 * Math.sin(clock / 130)); E.dirty(); } else E.pulse(1);
  }

  /* ---------- the page's own bars, shown by the app ---------- */
  const shown = el => el && win.getComputedStyle(el).display !== 'none';
  function bars() {
    const cells = [...doc.querySelectorAll('#hud .cell')].map(c => { const s = c.querySelector('small'), b = c.querySelector('b'); const l = s ? s.textContent : ''; return [win.insideClean(l).replace('\u25b8', '').trim(), win.insideClean(b ? b.textContent : ''), b && b.classList.contains('warn') ? 'warn' : l.includes('\u25b8') ? 'turn' : '']; }), sig = JSON.stringify(cells);
    if (sig !== hudSig) { const same = $('cells').children.length === cells.length; hudSig = sig; if (!same) $('cells').replaceChildren(...cells.map(() => { const d = document.createElement('div'); d.append(document.createElement('small'), document.createElement('b')); return d; })); cells.forEach(([s, b, w], i) => { const d = $('cells').children[i]; d.firstChild.textContent = s; d.lastChild.textContent = b; d.className = w; }); if (!same) E.fit(); }
    const msg = doc.querySelector('#kmsg') || doc.querySelector('#msg'), t = msg && !(win.B3 && win.B3.on) ? win.insideClean(msg.textContent).trim() : '', tour = adv ? adv.label : ''; const line = t || tour; if ($('status').textContent !== line) $('status').textContent = line;
    const tip = $('tip'), q = doc.querySelector('#toast.on'); if (q) { const s = win.insideClean(q.textContent).trim(); if (tip.textContent !== s || tip.hidden) { tip.textContent = s; tip.hidden = !s; } clearTimeout(tipRun); tipRun = setTimeout(() => { tip.hidden = true; }, 1900); }
    const list = []; for (const [sel, kind] of [['#pxs', 'info'], ['#boardbar', 'board'], ['#pickbar', 'board'], ['#raisewrap', 'bet'], ['#bar', ''], ['body>#ctl', ''], ['#table>#ctl', '']]) {
      const box = doc.querySelector(sel); if (!shown(box)) continue; if (kind === 'info') for (const s of box.querySelectorAll('.ch span')) list.push({ t: win.insideClean(s.textContent).trim(), kind: 'info', good: s.classList.contains('g'), bad: s.classList.contains('r') });
      for (const r of box.querySelectorAll('input[type=range]')) if (shown(r)) list.push({ t: '', range: r, kind });
      for (const b of box.querySelectorAll('button')) { if (b.classList.contains('act') || !shown(b) && b.id !== 'bMute' && b.id !== 'bMenu') continue; const em = b.querySelector('em'), words = [...b.childNodes].filter(n => n !== em).map(n => win.insideClean(n.textContent).replace(/[\u2713-\u2718\u21a9\u21b6\u21b7]/g, '').trim()).filter(Boolean).join(' ') || b.title; if (!words) continue; if (b.id === 'bMute') { list.push({ t: win.eval('ST').music === false ? 'Music off' : 'Music on', b, n: '', off: false, main: false, kind }); continue; } list.push({ t: words, b, n: em ? em.textContent : '', off: b.disabled, main: /\b(pri|go|pulse)\b/.test(b.className), kind }); }
    }
    if (win.__menu && !list.some(b => b.t === 'Menu')) list.push({ t: 'Menu', b: { click: () => win.__menu() }, kind: '' });
    const bs = JSON.stringify(list.map(b => b.range ? ['', +b.range.min, +b.range.max, +b.range.value] : [b.t, b.n, b.off, b.main, b.kind, b.good, b.bad])), bar = $('gamebar'), h = bar.offsetHeight, info = list.filter(b => b.kind === 'info' && !b.b && !b.range), rest = list.filter(b => !info.includes(b)), sets = [['Board', 'board', b => b.kind === 'board'], ['', '', b => !setOf(b)], ['Bet size', 'bet', b => b.kind === 'bet'], ['More', 'more', b => b.kind !== 'board' && b.kind !== 'bet' && setOf(b)]].map(([n, k, f]) => [n, k, rest.filter(f)]).filter(s => s[2].length), order = [info, ...sets.map(s => s[2])].filter(r => r.length), flatList = order.flat(), shape = JSON.stringify([info.length, sets.map(s => [s[0], s[2].map(b => b.range ? 'r' : [!!b.b, !!b.n, b.kind])])]); buttons = flatList; if (bs === barSig) return; barSig = bs;
    const dress = (e, b) => { if (b.range) { const r = b.range; if (e.min !== r.min) e.min = r.min; if (e.max !== r.max) e.max = r.max; if (e.value !== r.value) e.value = r.value; return; } const t = e.firstChild; if (t.data !== b.t) t.data = b.t; const i = e.lastChild; if (b.n && i.textContent !== b.n) i.textContent = b.n; const c = b.main ? 'main' : b.good ? 'good' : b.bad ? 'bad' : ''; if (e.className !== c) e.className = c; if (b.b && e.disabled !== !!b.off) e.disabled = !!b.off; };
    const parts = () => bar.querySelectorAll('button:not(.dt),span,input'); if (shape === barShape && parts().length === flatList.length) { parts().forEach((e, i) => dress(e, flatList[i])); return; } barShape = shape; let n = 0;
    const make = b => { const k = n++; if (b.range) { const e = document.createElement('input'); e.type = 'range'; e.step = 1; e.setAttribute('aria-label', b.range.getAttribute('aria-label') || 'Size'); dress(e, b); e.oninput = () => { const r = buttons[k] && buttons[k].range; if (r) { r.value = e.value; r.dispatchEvent(new win.Event('input', { bubbles: true })); win.insideAsk(); } }; return e; }
      const e = document.createElement(b.b ? 'button' : 'span'); e.append(document.createTextNode(b.t)); if (b.n) { const i = document.createElement('i'); i.textContent = b.n; e.append(i); } dress(e, b); if (b.b) e.onclick = () => { E.wake(); const now = buttons[k]; if (now && now.b) now.b.click(); if (!e.closest('.bet')) dropShut(); if (win && !E.touch) win.focus(); win && win.insideAsk && win.insideAsk(); }; return e; };
    const row = document.createElement('div'), top = document.createElement('div'); top.append(...info.map(make)); sets.forEach(([name, kind, l], at) => { if (!name || l.length < 2) return row.append(...l.map(make)); const d = document.createElement('div'), t = document.createElement('button'), m = document.createElement('div'); d.className = 'dd up' + (sets.length > 1 && at === 0 ? ' first' : at === sets.length - 1 ? ' last' : ''); t.className = 'dt'; t.textContent = name; t.setAttribute('aria-haspopup', true); m.className = 'dm ' + kind; m.append(...l.map(make)); m.hidden = dropOpen !== name; t.setAttribute('aria-expanded', !m.hidden); t.onclick = () => { E.wake(); const on2 = m.hidden; dropShut(); m.hidden = !on2; dropOpen = on2 ? name : ''; t.setAttribute('aria-expanded', on2); }; d.append(t, m); row.append(d); });
    bar.replaceChildren(...[info.length && top, sets.length && row].filter(Boolean)); if (bar.offsetHeight !== h) E.fit();
  }
  /* menu, lobby, rules, sound and the like stand together behind one button */
  const setOf = b => b.kind === 'board' || b.kind === 'bet' || !b.main && /^(menu|lobby|sit out|sit back|stand up|leave|music|sound|rules|how to|help|restart|give up|resign|share|new game|new deal|random|two |change|settings|paytable|pay table|history|notes|statistics|stats)/i.test(b.t); let dropOpen = ''; function dropShut() { if (!dropOpen) return; dropOpen = ''; for (const d of document.querySelectorAll('#gamebar .dd')) { d.lastChild.hidden = true; d.firstChild.setAttribute('aria-expanded', false); } } addEventListener('pointerdown', e => { if (dropOpen && !e.target.closest('#gamebar .dd')) dropShut(); }, true);
  let buttons = [], geoSig = '', barShape = '';

  /* ---------- special packs ---------- */
  async function pack(kind) {
    special = kind; if (!kind) return E.paintDeck(); const me = page;
    for (let i = 0; i < 54; i++) { const draw = kind === 'rush' ? c => rushFace(c, i) : kind === 'jumbo' ? c => withStyle(null, () => jumboFace(c, i)) : i < PICTURES.length ? c => pictureFace(c, i) : null; if (!draw) break; E.paintFace(i, draw); if (i % 6 === 5) { await E.pause(); if (me !== page) return; } }
  }

  /* ---------- opening and leaving ---------- */
  async function open(id, how = {}) {
    const g = id && id.body ? id : GAMES.find(x => x.id === id); if (!g) return; id = g.id; if (on && game && game.id === 'room' && id !== 'room') cardRoom.left(); if (on && game && game.id === 'pit' && id !== 'pit') diceRoom.left(); const me = ++page, kind = id === 'colorrush' ? 'rush' : id === 'memory' ? 'pictures' : id === 'room' ? 'jumbo' : '', lie = on ? lying() : E.onTable(); game = g; adv = how.adv || null; if (!how.duo) duo.stop(); E.wake();
    if (!on) { saved = E.snapshot(); const cam = E.camera, t = E.V(0, E.cam.h, E.cam.bias); tween = { u: 0, p: cam.position.clone(), t, oy: cam.view ? cam.view.offsetY : 0 }; if (E.soft) tween = null; on = true; E.enter(); document.body.classList.add('playing'); $('dock').hidden = $('hint').hidden = true; $('gamebar').hidden = $('cells').hidden = $('leave').hidden = $('viewset').hidden = false; }
    if (dice) dice.clear(true); if (props) props.clear(true); if (men) men.clear(); if (solid) solid.clear(); if (blocks) blocks.clear(); fresh2 = true; solidSig = ''; before = false; sweep(); E.stock(id === 'spider' || id === 'blackjack' ? 8 : id === 'colorrush' ? 4 : 2); live = []; used = Array.from({ length: 54 }, () => new Set()); spare = [...E.cards].reverse(); for (const c of spare) { c.on = false; c.id = -1; c.sc = 1; c.glow = c.to = null; c.h = 0; c.hot = false; c.k++; E.apply(c); } if (!E.calm) adopt(lie); pulses = false; barSig = barShape = hudSig = placeSig = dropOpen = ''; if (sheet) sheet.visible = false; $('gamebar').replaceChildren(); $('cells').replaceChildren(); $('status').textContent = ''; $('title').textContent = g.n; $('tip').hidden = true; fresh = true; flat = true; hot = null;
    if (frame) frame.remove(); frame = win = doc = null; E.fit(); if (four) { four = false; E.fourColour(false); } if (kind !== special) { if (live.length) { clearOff(live); await E.pause(700); if (me !== page) return; } $('tip').textContent = kind === 'jumbo' ? 'Opening the table' : 'Printing the cards'; $('tip').hidden = false; await pack(kind); if (me !== page) return; $('tip').hidden = true; }
    mixed = mixing = false; if (!how.duo && !how.adv && id !== 'room' && id !== 'pit' && id !== 'colorrush' && id !== 'memory' && wantsMix(g)) { $('status').textContent = 'Shuffling'; await mix(me); if (me !== page) return; mixed = true; $('status').textContent = ''; }
    frame = document.createElement('iframe'); frame.title = g.n; frame.setAttribute('allow', 'clipboard-write'); $('field').hidden = false; $('field').append(frame); win = doc = null; E.fit();
    window.playing = { id, fit: g.fit, auto: how.auto, rand: how.rand, watch: how.watch, here: how.here, pair: gamesPanel.pairs.includes(id), adv: adv ? adv.data : null, duo: how.duo ? { role: duo.role } : null }; const d = frame.contentDocument; d.open(); d.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${g.n}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rokkitt:wght@500;600;700&display=swap">${[...g.css, 'inside', 'ui'].map(f => `<link rel="stylesheet" href="play/${f}.css">`).join('')}<style>:root{color-scheme:light}</style></head><body class="${g.id}${g.sec === 'Memory Lab' ? ' memlab' : ''}">${BODIES[g.body]}${['inside', ...[].concat(g.kit || []), g.file || g.id, ...(g.after || []), ...(gamesPanel.pairs.includes(g.id) ? ['duo'] : [])].map(f => `<script src='play/${f}.js'><\/script>`).join('')}<script>insideReady()<\/script></body></html>`); d.close();
    setTimeout(() => { if (me === page && !win) { $('tip').textContent = 'This game did not load. Check your connection, then choose it again.'; $('tip').hidden = false; } }, 15000); E.dirty();
  }
  function sweep() { E.cards.forEach(c => { c.on = false; c.k++; if (c.id < 0) { c.id = c.uid % 54; c.d = c.uid / 54 | 0; } }); }
  function leave() {
    if (!on) return; if (game && game.id === 'room') cardRoom.left(); if (game && game.id === 'pit') diceRoom.left(); duo.stop(); page++; const lie = special ? lying().map(f => ({ ...f, id: -1, up: false })) : lying(); if (dice) dice.clear(true); if (props) props.clear(true); if (men) men.clear(); if (solid) solid.clear(); if (blocks) blocks.clear(); before = false; if (frame) frame.remove(); frame = win = doc = null; game = adv = null; live = []; spare = []; on = false; pulses = false; tween = null; if (sheet) sheet.visible = false; if (oval) oval.hide(); document.body.classList.remove('playing', 'ownoval'); $('field').hidden = $('gamebar').hidden = $('cells').hidden = $('leave').hidden = $('viewset').hidden = $('tip').hidden = true; $('dock').hidden = $('hint').hidden = false; $('title').textContent = 'Playing card simulator';
    if (four) { four = false; E.fourColour(false); } pack(''); E.exit(saved, lie); saved = null;
  }

  /* ---------- called from inside the page ---------- */
  const api = {
    init(e) { E = e; T3 = E.THREE; E.stageEdge = () => geo.w / 2 * geo.k; E.above = () => view > 1; }, get calm() { return E.calm; }, get oval() { return oval; }, fit, look, tick, open, leave, get frame() { return on ? geo.frame : null; }, get on() { return on; }, get game() { return game; }, get saved() { return saved; }, get win() { return win; }, get live() { return live; }, get special() { return special; }, get touchedAt() { return lastTouch || -1e9; }, reprint: () => special && pack(special), get dice() { return dice; }, get props() { return props; }, get men() { return men; }, get solid() { return solid; }, get above() { return view > 1; }, get blocks() { return blocks; }, /* how finely the arcade draws its little worlds */ arcadeLevel: () => E.soft ? 'quick' : E.touch ? 'medium' : 'high', blocksOk: () => !!(E && !E.soft && E.renderer && E.renderer.capabilities.isWebGL2), blockPx: () => Math.min(4, geo.aw / geo.w * (E.soft ? 1 : E.renderer.getPixelRatio())), geo,
    ready(w) { win = w; doc = w.document; if (!E.touch) w.focus(); if (adv && adv.label) $('status').textContent = adv.label; },
    sync(s) { if (!win || !on) return; const ch = flat !== s.flat; flat = s.flat; zoom = s.zoom || 1; const f4 = doc.body.classList.contains('four'); if (f4 !== four) { four = f4; E.fourColour(f4); } try { bars(); cardsNow(); diceNow(); propsNow(); solidsNow(); } catch (e) { console.error(e); } if (ch) { pin(); E.dirty(); } $('field').classList.toggle('flat', flat); },
    dealt() { fresh = fresh2 = true; }, touched() { lastTouch = performance.now(); E.wake(); closePanels(); dropShut(); }, /* the card under the mouse: a card that nothing covers is lifted a little; a covered one keeps its place, so it never hides the card on top of it.
       In a column the cards lying on it rise with it, in a hand it slides out a little way */
    hover(el) {
      const c = el && live.find(x => x.el === el) || null; if (c === hot) return; for (const x of raised) x.hot = false; raised = []; hot = c && c.up && !c.held ? c : null; if (!hot) { E.dirty(); return; }
      raised = [hot]; let first = null; for (let i = 0; i < raised.length && i < 60; i++) { const a = raised[i].at; for (const x of live) if (x.at && x.at.n > a.n && !raised.includes(x) && Math.abs(x.at.x - a.x) < (x.at.w + a.w) / 2 - 2 && Math.abs(x.at.y - a.y) < (x.at.w + a.w) * .7 - 2) { if (!i && (!first || x.at.n < first.at.n)) first = x; raised.push(x); } }
      hot.way = 0; if (first && Math.abs(first.at.x - hot.at.x) > Math.abs(first.at.y - hot.at.y)) { raised = [hot]; hot.way = 1; } for (const x of raised) { if (x !== hot) x.way = 0; x.hot = true; } E.dirty();
    },
    link(id) { id === 'hub' ? leave() : open(id); }, won() { if (adv && adv.won) adv.won(); }, effect(style) { E.celebrate(style, live); },
    view() { view = (view + 1) % 3; try { localStorage.setItem('cards-view', view); } catch (e) { } const cam = E.camera; tween = { u: .35, p: cam.position.clone(), t: E.V(geo.cx, 0, geo.cz), oy: cam.view.offsetY }; $('tip').textContent = VIEWS[view][0]; $('tip').hidden = false; clearTimeout(tipRun); tipRun = setTimeout(() => { $('tip').hidden = true; }, 1300); E.fit(); E.dirty(); }
  };
  return api;
})();
window.stage = stage;
