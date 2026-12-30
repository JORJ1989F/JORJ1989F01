/* Works the drawings out and paints the small pictures. It runs in the background so the page never has to wait.
   Where a browser does not allow that, the page runs this same file itself. Files of drawings are fetched only when first needed. */
const ENGINE = (() => {
  const page = typeof document !== 'undefined', packs = {}, coming = {}, made = new Map();
  /* a file of drawings also leaves its list in a global that nothing reads. Taking that away lets the whole file go when it is no longer needed */
  self.PACK = (name, make) => { const had = new Set(Object.keys(self)), L = make(); for (const k of Object.keys(self)) if (!had.has(k)) delete self[k]; packs[name] = new Map(L.map(f => [f.id, f])); };
  const script = src => page ? new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(Error('could not load ' + src)); }; document.head.append(s); }) : new Promise(ok => { importScripts(src + (/^built/.test(src) ? '' : self.location.search)); ok(); });   /* the same number behind the name as this file has, so that old and new parts are never mixed */
  /* on the page itself these two may be here already */
  const here = { 'hand.js': () => typeof HAND !== 'undefined', 'scene.js': () => typeof SCENE !== 'undefined' };
  const file = src => here[src]?.() ? Promise.resolve() : coming[src] || (coming[src] = script(src).catch(e => { delete coming[src]; throw e; }));
  /* only the packs used last stay in memory. The others are fetched again from the browser's store if they are needed */
  const KEEP = 10, need = async name => {
    if (packs[name]) { const p = packs[name]; delete packs[name]; packs[name] = p; return; }
    await file('sketch.js'); await file(`built/pack-${name}.js`); for (const old of Object.keys(packs).slice(0, -KEEP)) { delete packs[old]; delete coming[`built/pack-${old}.js`]; }
  };
  const find = r => packs[r.p].get(r.id) || packs[r.p].get(r.id.replace(/-drawing$/, ''));

  const keep = (key, d) => { made.set(key, d); if (made.size > 24) made.delete(made.keys().next().value); };
  /* r = { p: pack, id, v: version, k: kind } */
  /* as it is drawn by hand: hand.js gives every line its pressure and its small slips */
  const drawn = new Map(); async function drawing(r) {
    const key = r.id + '/' + (r.v || 0), was = !r.d && drawn.get(key); if (was) return was; await file('hand.js'); const d = HAND.draw(await perfect(r), key, r.p); if (r.d) return d;
    drawn.set(key, d); if (drawn.size > 24) drawn.delete(drawn.keys().next().value); return d;
  }
  /* as the file of drawings has it, before the hand */
  async function perfect(r) {
    const key = r.id + '/' + (r.v || 0); if (!r.d && made.has(key)) return made.get(key);
    if (r.d) return r.d;   /* somebody's own picture, already turned into lines */
    if (r.mix) { if (typeof SCENE === 'undefined') await file('scene.js'); const d = await SCENE.compose(r.mix, perfect, sheet); keep(key, d); return d; }   /* a scene: several drawings on one page */
    await need(r.p); const f = find(r), wide = r.k === 'animal' || r.k === 'scene', s = new Sketch(f.views ? f.id + (r.v || 0) : f.id);
    (f.views ? f.views[r.v || 0] : f).draw(s); const d = { W: 400, H: 500, clips: [], ...(wide ? s.finish(500, 400) : s.finish()) };
    d.fills = d.fills.filter(f => /\d/.test(f.d));   /* a limb that is wholly inside another leaves a shape with no points */
    d.steps = Array.from(d.steps, t => ({ say: t.say, hint: t.hint, guide: t.guide, lines: Array.from(t.lines, l => ({ ...l, w: Math.max(.12, l.w || 1) })) }));   /* plain copies: the portraits hand back a list that cannot leave a worker */
    d.tip = f.tip || ''; d.views = f.views ? f.views.map(v => v.name) : null; keep(key, d); return d;
  }
  const sheet = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const fit = (c, d, x, y, w, h, m = .04) => { const s = Math.min(w * (1 - 2 * m) / d.W, h * (1 - 2 * m) / d.H); c.translate(x + (w - d.W * s) / 2, y + (h - d.H * s) / 2); c.scale(s, s); };
  function colours(c, d) {
    const G = d.grads.map(g => { const q = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r); g.c.forEach((k, i) => q.addColorStop(i / (g.c.length - 1), k)); return q; }), K = d.clips.map(p => new Path2D(p));
    for (const f of d.fills) { c.fillStyle = f.c[0] === '@' ? G[+f.c.slice(1)] : f.c; const p = new Path2D(f.d), rule = f.e ? 'evenodd' : 'nonzero'; if (f.k >= 0) { c.save(); c.clip(K[f.k]); c.fill(p, rule); c.restore(); } else c.fill(p, rule); }
  }
  const GRAPHITE = '#33363a', teeth = {}, tooth = (kind, q) => teeth[kind + q] || (teeth[kind + q] = HAND.paper(kind, sheet, q));
  /* one layer of the picture, with the paper showing through it */
  const layer = (w, h, at, kind, paint) => { const s = sheet(w, h), c = s.getContext('2d'); at(c); paint(c); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; /* on a big picture the grain grows with it, as on the page, and is made finer so that it stays crisp */ const k = kind === 'line' ? Math.max(1, Math.min(w, h) / 800) : Math.max(.75, Math.min(w, h) / 420) * (kind === 'wash' ? 1.5 : 1), q = k > 2.6 ? 4 : k > 1.3 ? 2 : 1; c.fillStyle = c.createPattern(tooth(kind, q), 'repeat'); c.scale(k / q, k / q); c.fillRect(0, 0, w * 2 * q, h * 2 * q); return s; };
  const pen = (c, L, w) => { for (const l of L) { c.lineWidth = w * l.w; c.stroke(new Path2D(l.d)); } };
  const ink = c => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = GRAPHITE; };
  const pencil = (c, d, fat) => { ink(c); c.lineWidth = fat; for (const t of d.steps) if (!t.guide) for (const l of t.lines) { const p = new Path2D(l.o); c.fill(p); if (fat) c.stroke(p); } };
  /* the whole finished picture on a sheet of its own */
  const picture = (d, w, h, at, fat) => { const s = sheet(w, h), c = s.getContext('2d'), crop = c => { at(c); c.beginPath(); c.rect(0, 0, d.W, d.H); c.clip(); }; if (d.fills.length) c.drawImage(layer(w, h, crop, d.paper || 'fill', c => colours(c, d)), 0, 0); c.drawImage(layer(w, h, crop, 'line', c => pencil(c, d, fat)), 0, 0); return s; };

  /* one finished picture, in color or shaded with graphite (lead) */
  const shown = async (r, lead) => { const d = await drawing(r); return lead ? HAND.shade(d) : d; };
  async function thumb({ r, w, h, only, lead }) { let d = await shown(r, lead); /* the lines or the colours alone, for files with layers */ if (only) d = only === 'lines' ? { ...d, fills: [] } : { ...d, steps: [] }; const k = Math.min(w / d.W, h / d.H); return picture(d, w, h, c => fit(c, d, 0, 0, w, h), k > 1 ? 0 : Math.min(1.1, .55 / k)); }
  /* a drawing cut out along its edges, to be placed on a page by hand (arrange.js) */
  async function sprite({ r, size, lead }) {
    const d = await shown(r, lead), L = []; if (typeof SCENE === 'undefined') await file('scene.js'); let b = [1e9, 1e9, -1e9, -1e9]; for (const t of d.steps) if (!t.guide) for (const l of t.lines) for (const P of HAND.flat(l.d)) { L.push(P); for (const p of P) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; } }
    if (!(b[2] > b[0])) b = [0, 0, d.W, d.H]; const w = Math.max(b[2] - b[0], 4), h = Math.max(b[3] - b[1], 4), k = size / Math.max(w, h), m = 3; const at = c => { c.scale(k, k); c.translate(m - b[0], m - b[1]); }, p = picture(d, Math.round((w + 2 * m) * k), Math.round((h + 2 * m) * k), at, k > 1 ? 0 : Math.min(1.1, .5 / k)); const O = SCENE.silhouette(L, d.fills.map(f => ({ e: f.e, L: HAND.flat(f.d) })), b, sheet);
    /* the grain of the paper is no window: what lies behind the drawing does not show through it */
    const s = sheet(p.width, p.height), c = s.getContext('2d'); c.save(); at(c); colours(c, { ...d, grads: [], fills: [...O.map(P => ({ d: 'M' + P.map(p => p.join(' ')).join('L') + 'Z', k: -1 })), ...d.fills].map(f => ({ ...f, c: '#fdfdfb' })) }); c.restore(); c.drawImage(p, 0, 0); return s;
  }
  /* every stage side by side on one long sheet: earlier lines in pencil, the newest in colour */
  async function strip({ r, w, h, top, gap, now, lead }) {
    const d = await shown(r, lead), n = d.steps.length, s = sheet((w + gap) * (n + 1), h), c = s.getContext('2d'), base = sheet(w, h), b = base.getContext('2d'); fit(b, d, 0, top, w, h - top, .05); ink(b);
    d.steps.forEach((t, i) => { const x = i * (w + gap); c.drawImage(base, x, 0); c.save(); c.beginPath(); c.rect(x, 0, w, h); c.clip(); fit(c, d, x, top, w, h - top, .05); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = t.guide ? '#6fb1dc' : now; pen(c, t.lines, t.guide ? 5 : 9); c.restore(); if (t.guide) b.strokeStyle = '#a9d0ea'; pen(b, t.lines, t.guide ? 4 : 5.5); b.strokeStyle = GRAPHITE; });
    c.drawImage(picture(d, w, h, c => fit(c, d, 0, top, w, h - top, .05), 2.2), n * (w + gap), 0); return s;
  }
  /* turn a photo or picture into lines */
  async function trace(m) { await file('trace.js'); return TRACE(m); }
  /* open a rare kind of picture file. Huge ones come back smaller: 2560 dots is far more than the lines need */
  async function decode({ b, name }) {
    await file('decode.js'); const d = await DECODE(b, name), k = Math.ceil(Math.max(d.w, d.h) / 2560); if (k < 2) return d;
    const w = Math.max(1, Math.floor(d.w / k)), h = Math.max(1, Math.floor(d.h / k)), px = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { let t = 0, n = 0; for (let j = y * k; j < Math.min(d.h, y * k + k); j++) for (let i = x * k; i < Math.min(d.w, x * k + k); i++) { t += d.px[(j * d.w + i) * 4 + c]; n++; } px[(y * w + x) * 4 + c] = t / n; }
    return { w, h, px };
  }
  /* a whole lesson for one drawing: lesson.js measures it, lesson-notes.js has the advice for its category */
  async function lesson({ r, o }) { await file('lesson.js'); await file('lesson-notes.js'); return LESSON.make(r, await drawing(r), { ...o, note: LESSON_NOTES.of(o.cat, o.sub, o.name) }); }
  return { drawing: m => drawing(m.r), lesson, trace, decode, thumb, strip, sprite, warm: m => need(m.r.p) };
})();
if (typeof document === 'undefined') {
  onmessage = async ({ data: m }) => {
    try { const v = await ENGINE[m.job](m); if (v && v.transferToImageBitmap) { const b = v.transferToImageBitmap(); postMessage({ n: m.n, v: b }, [b]); } else postMessage({ n: m.n, v }, v && v.px ? [v.px.buffer] : []); }
    catch (e) { postMessage({ n: m.n, error: String(e && e.message || e) }); }
  };
  postMessage({ ready: typeof OffscreenCanvas !== 'undefined' && !!new OffscreenCanvas(1, 1).getContext('2d') });
}
