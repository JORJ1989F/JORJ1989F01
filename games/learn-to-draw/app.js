/* The lesson player and the gallery. sketch.js is the drawing engine; the flowers, animals and landscapes live in their own files.
   A flower or a landscape is one drawing. An animal has five, numbered 1 to 5, so a drawing's key is 'rose' or 'lion-3'. */
{
const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('flowers-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('flowers-' + k, JSON.stringify(v)); } catch { } } };

/* every subject, flowers and animals alike */
const ITEMS = [...FLOWERS.map(f => ({ ...f, kind: 'flower', seed: f.id, id: ANIMALS.some(a => a.id === f.id) ? f.id + '-drawing' : f.id })), /* a few drawings share a name with an animal */ ...ANIMALS.map(a => ({ ...a, kind: 'animal', latin: '' })), ...SCENES.map(f => ({ ...f, kind: 'scene' })), ...SYMBOLS.map(f => ({ ...f, kind: 'symbol' }))];
const byId = new Map(ITEMS.map(f => [f.id, f]));
const KIND = { flower: { one: 'drawing', step: 'Line', title: 'Pick a drawing', levels: [12, 18, 28] }, animal: { one: 'animal', step: 'Step', title: 'Pick an animal', levels: [8, 12, 16] }, scene: { one: 'landscape', step: 'Line', title: 'Pick a landscape', levels: [7, 11, 16] }, symbol: { one: 'symbol', step: 'Line', title: 'Pick a symbol', levels: [3, 6, 12] } };
const tall = kind => kind === 'flower' || kind === 'symbol';
const keyOf = (f, v = 0) => f.views ? `${f.id}-${v + 1}` : f.id;
const keysOf = f => f.views ? f.views.map((_, v) => keyOf(f, v)) : [f.id];
const find = key => { let f = byId.get(key); if (f) return { f, v: 0 }; const m = /^(.+)-([1-5])$/.exec(key || ''); f = m && byId.get(m[1]); return f && f.views ? { f, v: m[2] - 1 } : null; };

/* drawings are worked out once, when first needed */
const made = new Map();
const drawing = (f, v = 0) => { const key = keyOf(f, v); if (!made.has(key)) { const s = new Sketch(f.views ? f.id + v : f.seed || f.id); if (f.views) { f.views[v].draw(s); made.set(key, s.finish(500, 400)); } else { f.draw(s); made.set(key, { W: 400, H: 500, clips: [], ...(f.kind === 'scene' ? s.finish(500, 400) : s.finish()) }); /* the art styles finish a drawing their own way and leave these out */ } } return made.get(key); };
const levelOf = (n, kind) => { const L = KIND[kind].levels; return n <= L[0] ? 'Very easy' : n <= L[1] ? 'Easy' : n <= L[2] ? 'Medium' : 'Detailed'; };
/* a technique drawing holds many pencil strokes in one step, so it is rated by its strokes */
const isTech = f => f.id.startsWith('tech-');
const lineCount = f => isTech(f) ? Math.ceil(drawing(f).steps.reduce((n, s) => n + s.lines.length, 0) / 4) : drawing(f).steps.length;
const unit = f => isTech(f) ? 'Step' : KIND[f.kind].step;
const levels = f => (COUNTS[f.id] || [lineCount(f)]).map(n => levelOf(n, f.kind));
const box = d => `viewBox="0 0 ${d.W} ${d.H}"`;
const paint = (c, id) => c[0] === '@' ? `url(#${id}${c.slice(1)})` : c;
const grads = (d, id) => d.grads.map((g, i) => `<radialGradient id="${id}${i}" gradientUnits="userSpaceOnUse" cx="${g.x}" cy="${g.y}" r="${g.r}">${g.c.map((c, k) => `<stop offset="${k / (g.c.length - 1)}" stop-color="${c}"/>`).join('')}</radialGradient>`).join('') + d.clips.map((c, i) => `<clipPath id="${id}c${i}"><path d="${c}"/></clipPath>`).join('');
const fillsOf = (d, id) => d.fills.map(f => `<path class="f" d="${f.d}"${f.e ? ' fill-rule="evenodd"' : ''}${f.k >= 0 ? ` clip-path="url(#${id}c${f.k})"` : ''} style="fill:${paint(f.c, id)}"/>`).join('');
const inked = (d, w) => d.steps.filter(s => !s.guide).flatMap(s => s.lines).map(l => `<path d="${l.d}"${l.w === 1 || !w ? '' : ` style="stroke-width:${(w * l.w).toFixed(1)}"`}/>`).join('');
const picture = (d, id, w) => `<defs>${grads(d, id)}</defs>${fillsOf(d, id)}${inked(d, w)}`;

/* ---------- player ---------- */
let item, view = 0, draw, step = 1, playing = false, raf = 0, timer = 0, mine = [], done = new Set(store.get('done', []));
const opt = { colour: false, guides: true, trace: false, only: false };
const last = () => draw.steps.length + 1;             /* the extra step is the finished, coloured drawing */
const TICK = '<i role="img" aria-label="Finished"></i>';
const ICON = { play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h4v14H3zM9 1h4v14H9z"/></svg>' };

function load(key, at = 1, go = false) {
  stop(); const was = item; ({ f: item, v: view } = find(key) || { f: ITEMS[0], v: 0 }); draw = drawing(item, view); mine = [];
  $('stage').setAttribute('viewBox', `0 0 ${draw.W} ${draw.H}`); $('paper').classList.toggle('wide', draw.W > draw.H); $('strip').classList.toggle('wide', draw.W > draw.H);
  $('defs').innerHTML = grads(draw, 's'); $('fills').innerHTML = fillsOf(draw, 's');
  $('lines').innerHTML = draw.steps.map(s => `<g class="${s.guide ? 'guide' : ''}">${s.lines.map(l => `<path d="${l.d}"${l.w === 1 ? '' : ` style="stroke-width:${(2.5 * l.w).toFixed(2)}"`}/>`).join('')}</g>`).join('');
  $('name').textContent = item.name; $('latin').textContent = item.latin; $('tip').textContent = item.tip; versions(was !== item);
  $('guides').hidden = !draw.steps.some(s => s.guide); $('bar').max = last(); $('stage').setAttribute('aria-label', `Line drawing: ${item.name}${item.views ? ', ' + item.views[view].name : ''}`);
  strip(); drawMine(); step = Math.min(at, last()); show();
  document.querySelectorAll('#grid .open').forEach(b => b.classList.remove('open'));
  document.querySelector(`#grid [data-id="${item.id}"]`)?.classList.add('open');
  if (go) play();
}
/* paint the page as it should look at the current step */
function show(animate = false) {
  cancelAnimationFrame(raf); $('pencil').setAttribute('visibility', 'hidden');
  const end = step === last(), G = [...$('lines').children];
  G.forEach((g, i) => {
    const hide = i >= step || (g.classList.contains('guide') && (end || !opt.guides));
    g.style.display = hide ? 'none' : ''; g.classList.toggle('now', i === step - 1);
    for (const p of g.children) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.visibility = ''; }
  });
  $('fills').classList.toggle('on', end || opt.colour);
  $('stage').classList.toggle('trace', opt.trace); $('stage').classList.toggle('mine', opt.trace && opt.only);
  const s = draw.steps[step - 1], word = unit(item);
  $('count').textContent = end ? `All ${last() - 1} ${word.toLowerCase()}s done` : `${word} ${step} of ${last() - 1}`;
  $('say').textContent = end ? (draw.steps.some(x => x.guide) ? 'Rub out the guides and colour it in' : 'Colour it in') : s.say; $('hint').textContent = end ? item.views ? 'Finished. Try another version, or pick the next animal below.' : `Your ${KIND[item.kind].one} is finished. Try it once more from memory, or pick another one below.` : s.hint;
  $('bar').value = step; $('bar').setAttribute('aria-valuetext', end ? 'Finished' : `${word} ${step}: ${s.say}`);
  $('prev').disabled = step <= 1; $('next').disabled = end; playLabel();
  [...$('strip').children].forEach((b, i) => b.setAttribute('aria-current', i === step - 1));
  const c = $('strip').children[step - 1]; if (c) $('strip').scrollTo({ left: c.offsetLeft - $('strip').clientWidth / 2 + c.offsetWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  const key = keyOf(item, view); if (end && !done.has(key)) { done.add(key); store.set('done', [...done]); mark(); versions(); }
  store.set('last', key);
  if (animate && !end) return trail(G[step - 1], s); return 0;
}
/* draw the new line stroke by stroke with the pencil; returns how long it takes */
function trail(g, s) {
  const speed = +$('speed').value, L = s.lines.reduce((a, l) => a + l.l, 0), ms = Math.min(isTech(item) ? 8000 : 2400, Math.max(260, L * 2.1)) / speed;
  if (calm.matches || g.style.display === 'none') return calm.matches ? 500 / speed : 0;
  const P = [...g.children], len = P.map(p => p.getTotalLength() || .1), t0 = performance.now(), pen = $('pencil'), showPen = !opt.trace;
  P.forEach((p, i) => { if (s.lines[i].dot) p.style.visibility = 'hidden'; else { p.style.strokeDasharray = `${len[i]} ${len[i] + 9}`; p.style.strokeDashoffset = len[i]; p.style.visibility = 'hidden'; } });
  const tick = now => {
    let at = Math.min(1, (now - t0) / ms) * L;
    for (let i = 0; i < P.length; i++) {
      const l = s.lines[i].l, q = Math.max(0, Math.min(1, at / l)); if (at > 0) { P[i].style.visibility = ''; if (!s.lines[i].dot) P[i].style.strokeDashoffset = len[i] * (1 - q); }
      if (at > 0 && at <= l + .01 && showPen) { const pt = P[i].getPointAtLength(len[i] * q); pen.setAttribute('transform', `translate(${pt.x} ${pt.y})`); pen.setAttribute('visibility', 'visible'); }
      at -= l;
    }
    if (now - t0 < ms) raf = requestAnimationFrame(tick); else { P.forEach(p => { p.style.strokeDasharray = ''; p.style.visibility = ''; }); if (!playing) pen.setAttribute('visibility', 'hidden'); }
  };
  raf = requestAnimationFrame(tick); return ms;
}
function playLabel() { $('play').innerHTML = playing ? ICON.pause + 'Pause' : ICON.play + (step === last() ? 'Watch again' : 'Play'); }
function stop() { playing = false; clearTimeout(timer); cancelAnimationFrame(raf); if (draw) playLabel(); }
function play() {
  if (step === last()) step = 1; playing = true;
  const run = () => { const ms = show(true); if (step === last()) return stop(); timer = setTimeout(() => { step++; run(); }, ms + 260 / +$('speed').value); };
  run();
}
function go(n, animate = true) { const fwd = n > step; stop(); step = Math.max(1, Math.min(last(), n)); show(animate && fwd); }

$('prev').onclick = () => go(step - 1); $('next').onclick = () => go(step + 1);
$('play').onclick = () => { if (playing) { stop(); show(); } else play(); };
$('bar').oninput = e => go(+e.target.value, false);
$('strip').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); };
for (const k of ['colour', 'guides', 'trace', 'only']) $(k).onclick = () => { opt[k] = !opt[k]; $(k).setAttribute('aria-pressed', opt[k]); if (k === 'trace') { $('traceOpts').hidden = !opt.trace; if (opt.trace) stop(); } if (!playing) show(); else { $('fills').classList.toggle('on', opt.colour); } };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); go(step + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(step - 1); }
  else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); }
});

/* every stage as a small picture, like the page of a how-to-draw book */
function strip() {
  const T = draw.steps.map((s, i) => s.lines.map(l => ({ d: l.d, c: s.guide ? 'g' : '', i })));
  $('strip').innerHTML = draw.steps.map((s, k) => `<button data-n="${k + 1}" aria-label="${unit(item)} ${k + 1}: ${s.say.replace(/"/g, '')}"><svg ${box(draw)} aria-hidden="true">${T.slice(0, k + 1).flat().map(l => `<path class="${l.i === k ? (l.c || 'n') : l.c}" d="${l.d}"/>`).join('')}</svg><b>${k + 1}</b></button>`).join('')
    + `<button data-n="${last()}" aria-label="Finished"><svg ${box(draw)} aria-hidden="true">${fillsOf(draw, 's')}${inked(draw)}</svg></button>`;
}

/* the five versions of an animal */
function versions(fresh) {
  $('versions').hidden = !item.views; if (!item.views) return;
  if (fresh) $('vlist').innerHTML = item.views.map((w, v) => { const d = drawing(item, v); return `<button data-v="${v}" aria-label="Version ${v + 1}: ${w.name}"><svg ${box(d)} aria-hidden="true">${picture(d, `v${v}-`)}</svg></button>`; }).join('');
  $('vname').textContent = `Version ${view + 1} of 5: ${item.views[view].name}`;
  [...$('vlist').children].forEach((b, v) => { b.setAttribute('aria-pressed', v === view); if (done.has(keyOf(item, v)) && !b.querySelector('i')) b.insertAdjacentHTML('beforeend', TICK); });
}
$('vlist').onclick = e => { const b = e.target.closest('button'); if (b) open(keyOf(item, +b.dataset.v), false); };

/* ---------- drawing on top ---------- */
const pathOf = P => 'M' + P.map(p => p.join(' ')).join('L') + (P.length === 1 ? `l.1 .1` : '');
function drawMine() { $('mine').innerHTML = mine.map(P => `<path d="${pathOf(P)}"/>`).join(''); }
let live = null;
const at = e => { const b = $('stage').getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * draw.W * 10) / 10, Math.round((e.clientY - b.top) / b.height * draw.H * 10) / 10]; };
$('stage').addEventListener('pointerdown', e => { if (!opt.trace || e.button) return; e.preventDefault(); stop(); live = [at(e)]; mine.push(live); try { $('stage').setPointerCapture(e.pointerId); } catch { } const p = document.createElementNS(NS, 'path'); p.setAttribute('d', pathOf(live)); $('mine').append(p); });
$('stage').addEventListener('pointermove', e => { if (!live) return; for (const q of e.getCoalescedEvents?.() || [e]) live.push(at(q)); $('mine').lastChild.setAttribute('d', pathOf(live)); });
for (const n of ['pointerup', 'pointercancel']) $('stage').addEventListener(n, () => live = null);
$('undo').onclick = () => { mine.pop(); drawMine(); }; $('clear').onclick = () => { mine = []; drawMine(); };

/* ---------- gallery ---------- */
let group = '', pack = '', kind = '';
/* the many groups are folded into packs: [pack, short name inside it] */
const PACKS = {
  Garden: ['Garden friends', 'Garden things'], Buildings: ['Houses', 'Shacks, cabins and barns', 'High rises', 'Places of worship', 'Town and landmarks'], People: ['Women', 'Men', 'Older people', 'Children', 'Hats and head coverings'],
  Flowers: ['Simple flowers', 'Daisy family', 'Open blooms', 'Layered blooms', 'Bulbs and lilies', 'Spikes and clusters', 'Exotics', 'More flowers'],
  Techniques: ['Drawing techniques', 'Painting techniques', 'Printmaking techniques', 'Ceramics and glass', 'Embroidery and stitching', 'Fiber and textile arts', 'Sculpture and carving', 'Metalwork and jewelry', 'Wood, leather and surfaces', 'Paper and photography'],
  'Everyday signs': ['Keyboard symbols', 'Punctuation and marks', 'Money and letterlike', 'Signs and fun symbols', 'Music, weather and zodiac', 'Keys and technical'], 'Arrows and shapes': ['Arrows', 'Shapes', 'Stars, flowers and sparkles', 'Lines and boxes', 'More symbols'], 'Maths and numbers': ['Maths', 'Maths letters', 'Numbers and fractions'], 'Games and faces': ['Cards, chess and dice', 'Game pieces and cards', 'Faces and pictures'],
  Alphabets: ['Latin letters', 'Accents and marks', 'Greek letters', 'Greek', 'Cyrillic', 'Armenian', 'Georgian', 'Hebrew', 'Arabic', 'Braille', 'Japanese, Korean and Bopomofo', 'Other alphabets'],
  'Mandalas': ["Simple mandalas", "Flower mandalas", "Lotus mandalas", "Star mandalas", "Sun and moon mandalas", "Heart and butterfly mandalas", "Leaf and feather mandalas", "Lace mandalas", "Classic star mandalas", "Layered star mandalas", "Compass star mandalas", "Woven star mandalas", "Blossom star mandalas", "Sparkle star mandalas", "Simple heart mandalas", "Flower heart mandalas", "Hearts within hearts mandalas", "Lace heart mandalas", "Lotus heart mandalas", "Garden heart mandalas", "Cat face mandalas", "Paw print mandalas", "Cat and fish mandalas", "Cat and wool mandalas", "Sitting cat mandalas"],
  'Weather': ["Clouds", "Rain", "Lightning", "Cloud characters", "Skies and storms"],
  'Sun and moon': ["Suns with faces", "Sun rays and patterns", "Moons", "Sun and moon together", "Sunsets and sunrises", "Moonlit nights"],
  'Fish': ["Cute cartoon fish", "Fish with patterns", "Kinds of fish", "Unusual fish", "Underwater scenes", "Fish bowls and ponds"],
  'Cartoon friends': ['Goofy turtles and axolotls', 'Goofy jellyfish and urchins', 'Goofy walruses and otters', 'Goofy penguins and whales', 'Goofy clams and narwhals'],
};
const ORDER = ['Flowers', 'Wildflowers', 'Leaves', 'Garden', 'Stained glass', 'Buildings', 'People', 'Mandalas', 'Weather', 'Sun and moon', 'Fish', 'Cartoon friends', '3D', 'Techniques', 'Art styles', 'Two lines', 'Three lines', 'Five lines', ...Object.keys(PACKS).slice(5)];
const cap = s => s[0].toUpperCase() + s.slice(1), packed = new Map();
const packOf = g => { if (!packed.has(g)) { const own = Object.keys(PACKS).find(p => PACKS[p].includes(g)), m = /^(.+?): (.+)$/.exec(g); packed.set(g, own ? [own, g.replace(/ mandalas$/, '')] : g.startsWith('3-line ') ? ['Three lines', cap(g.slice(7))] : m ? [m[1] === 'Art' ? 'Art styles' : m[1], cap(m[2])] : ['', g]); } return packed.get(g); };
const pills = (id, L, on) => $(id).innerHTML = L.map(([g, name]) => `<button class="pill" data-g="${g}" aria-pressed="${g === on}">${name}</button>`).join('');
/* first row: the packs. second row: what is inside the chosen pack. A kind with only a few groups just shows those */
function menus() {
  const G = [...new Set(ITEMS.filter(f => f.kind === kind).map(f => f.group))], P = [...new Set(G.map(g => packOf(g)[0]))].filter(Boolean).sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
  pills('packs', P.length ? [['', 'All'], ...P.map(p => [p, p])] : [], pack); $('packs').hidden = !P.length;
  const inside = P.length ? (pack ? G.filter(g => packOf(g)[0] === pack) : []) : G; pills('groups', inside.length ? [['', pack ? `All ${pack === '3D' ? pack : pack.toLowerCase()}` : 'All'], ...inside.map(g => [g, packOf(g)[1]])] : [], group);
}
$('grid').innerHTML = ITEMS.map(f => `<button data-id="${f.id}"${tall(f.kind) ? '' : ' class="wide"'}><svg viewBox="0 0 ${tall(f.kind) ? '400 500' : '500 400'}" aria-hidden="true"></svg><b>${f.name}</b><small></small></button>`).join('');
const cards = new Map([...$('grid').children].map(b => [b.dataset.id, b]));
function fill(b) { if (b.dataset.ok) return; b.dataset.ok = 1; const f = byId.get(b.dataset.id); b.querySelector('svg').innerHTML = picture(drawing(f), `t-${f.id}-`, 3.2); label(f, b); }
function label(f, b) {
  const n = keysOf(f).filter(k => done.has(k)).length;
  if (n === keysOf(f).length && !b.querySelector('i')) b.insertAdjacentHTML('beforeend', TICK);
  if (f.views) b.querySelector('small').textContent = n ? `${n} of 5 finished` : '5 versions';
  else if (b.dataset.ok) { const c = drawing(f).steps.length, w = unit(f) === 'Step' && isTech(f) ? 'step' : 'line'; b.querySelector('small').textContent = `${levelOf(lineCount(f), f.kind)}, ${c} ${w}${c === 1 ? '' : 's'}`; }
}
const seen = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { fill(e.target); seen.unobserve(e.target); } }), { rootMargin: '500px' });
cards.forEach(b => seen.observe(b));
function mark() {
  ITEMS.forEach(f => label(f, cards.get(f.id))); if (!kind) return;
  const K = ITEMS.filter(f => f.kind === kind).flatMap(keysOf), n = K.filter(k => done.has(k)).length; $('prog').textContent = n ? `${n} of ${K.length.toLocaleString()} drawings finished` : `${K.length.toLocaleString()} drawings`;
}
function setKind(k) {
  if (kind === k) return; kind = k; group = pack = ''; $('pick').textContent = KIND[k].title; $('grid').classList.toggle('wide', !tall(k));
  menus();
  document.querySelectorAll('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); mark(); filter();
}
/* typing a name looks through everything together; the group buttons narrow it to one kind */
function filter() {
  const q = $('q').value.trim().toLowerCase(), lv = $('level').value; let n = 0;
  ITEMS.forEach(f => { const ok = (f.kind === kind || (q && !group && !pack)) && (!pack || packOf(f.group)[0] === pack) && (!group || f.group === group) && (!q || `${f.name} ${f.latin} ${f.group}`.toLowerCase().includes(q)) && (!lv || levels(f).includes(lv)); cards.get(f.id).hidden = !ok; n += ok; });
  $('none').hidden = n > 0;
}
const setHash = key => { if (location.hash !== '#' + key) history.replaceState(null, '', '#' + key); };
const open = (key, top = true) => { load(key, 1, true); setHash(key); if (top) scrollTo(0, 0); };
$('q').oninput = $('level').onchange = filter;
$('kinds').onclick = e => { const b = e.target.closest('button'); if (b) setKind(b.dataset.k); };
$('packs').onclick = e => { const b = e.target.closest('button'); if (!b) return; pack = b.dataset.g; group = ''; const x = $('packs').scrollLeft; menus(); $('packs').scrollLeft = x; $('packs').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); filter(); };
$('groups').onclick = e => { const b = e.target.closest('button'); if (!b) return; group = b.dataset.g; [...$('groups').children].forEach(x => x.setAttribute('aria-pressed', x === b)); filter(); };
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = byId.get(b.dataset.id), K = keysOf(f); open(K.find(k => !done.has(k)) || K[0]); };
$('lucky').onclick = () => { const L = ITEMS.filter(f => f !== item && !cards.get(f.id).hidden); if (L.length) { const f = L[Math.floor(Math.random() * L.length)]; open(keyOf(f, f.views ? Math.floor(Math.random() * 5) : 0)); } };
document.querySelector('header a[data-k=flower]').textContent = `See all ${FLOWERS.length.toLocaleString()}`;
document.querySelectorAll('header a').forEach(a => a.onclick = e => { e.preventDefault(); setKind(a.dataset.k); $('gallery').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });
addEventListener('hashchange', () => { const r = find(location.hash.slice(1)); if (r && keyOf(r.f, r.v) !== keyOf(item, view)) load(keyOf(r.f, r.v), 1, true); });

/* ---------- start, or pick up where a page update left off ---------- */
const start = d => {
  if (d && d.id && find(d.id)) { load(d.id, d.step || 1); mine = d.mine || []; Object.assign(opt, d.opt || {}); for (const k in opt) $(k)?.setAttribute('aria-pressed', opt[k]); $('traceOpts').hidden = !opt.trace; drawMine(); show(); setKind(d.kind || item.kind); return; }
  const r = find(location.hash.slice(1)) || find(store.get('last', '')) || { f: ITEMS[0], v: 0 }; load(keyOf(r.f, r.v), 1, !calm.matches); setKind(item.kind);
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ id: keyOf(item, view), step, mine, opt, kind }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
