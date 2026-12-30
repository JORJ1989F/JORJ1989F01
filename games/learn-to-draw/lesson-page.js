/* The lesson on the page. engine.js works a lesson out in the background with lesson.js; this file shows it in seven parts: look, warm up, plan, draw, check, color, your turn.
   harmony.js draws the lines and hands over what is needed in `api`. Produced by Jack Orville Rose Jr */
const TEACH = api => {
  const { $, store, esc, calm, tool } = api, NS = 'http://www.w3.org/2000/svg', opt = api.opt, stage = $('stage'), layer = $('teach'), more = $('more');
  const PARTS = [['look', 'Look'], ['warm', 'Warm up'], ['plan', 'Plan'], ['draw', 'Draw'], ['check', 'Check'], ['color', 'Color'], ['turn', 'Your turn']], no = p => PARTS.findIndex(q => q[0] === p);
  let L = null, part = 'look', at = 0, key = '', traced = null, ink = {}, peek = false, thumbs = [], busy = 0, lost = false, eager = false;   /* eager: the lesson was started before it was here */
  /* which parts of which lessons are finished */
  const seen = () => store.get('lessons', {}), bits = () => +seen()[key] || 0, tick = p => { if (!key || bits() & 1 << no(p)) return; const s = seen(); s[key] = bits() | 1 << no(p); store.set('lessons', s); tabs(); };
  const pages = p => !L ? 1 : p === 'warm' ? L.warm.length : p === 'plan' ? L.plan.length : p === 'check' ? L.checks.length : p === 'color' ? L.color.length : p === 'turn' ? L.alone.length : 1;
  const Tabs = $('parts'); Tabs.innerHTML = PARTS.map(([p, n]) => `<button class="btn" data-p="${p}">${n}</button>`).join('');
  function tabs() { const b = bits(); [...Tabs.children].forEach((x, i) => { const on = x.dataset.p === part; on ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); x.classList.toggle('ok', !!(b & 1 << i)); x.disabled = !L && !/look|draw/.test(x.dataset.p); if (on && Tabs.scrollWidth > Tabs.clientWidth) Tabs.scrollTo({ left: x.offsetLeft - (Tabs.clientWidth - x.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }); }
  tabs();
  Tabs.onclick = e => { const b = e.target.closest('button'); if (b && api.ready()) b.dataset.p === 'draw' ? (api.go(1), api.play()) : to(b.dataset.p); };

  /* ---------- the pad ---------- */
  const el = (tag, a, into = layer) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); into.append(e); return e; }, text = (x, y, s, a = {}) => { const t = el('text', { x, y, ...a }); t.textContent = s; return t; };
  const paths = (D, cls) => { const g = el('g', { class: cls }); D.forEach(d => el('path', { d }, g)); return g; };
  /* each part has its own sheet for what you draw on top, so nothing gets mixed up */
  const sheet = () => part === 'warm' ? 'warm' + at : part === 'turn' ? 'turn' : 'draw';
  let leaf = 'draw'; function swap() { const n = sheet(); if (n === leaf) return; ink[leaf] = api.mine(); leaf = n; api.mine(ink[n] || []); }
  const trace = on => { if (opt.trace === on) return; opt.trace = on; $('trace').setAttribute('aria-pressed', on); };
  /* the pages where you draw yourself switch "Draw on top" on, and give it back as it was */
  function hand(on) { if (on) { if (traced === null) traced = [opt.trace, opt.only]; trace(true); opt.only = false; } else if (traced) { trace(traced[0]); opt.only = traced[1]; traced = null; } $('only').setAttribute('aria-pressed', opt.only); $('traceOpts').hidden = !opt.trace; }
  function clean() { layer.replaceChildren(); more.replaceChildren(); thumbs.splice(0).forEach(p => p.drop?.()); for (const c of [...stage.classList]) if (/^t-/.test(c)) stage.classList.remove(c); [...$('fills').children].forEach(f => f.style.opacity = ''); }
  const row = (head, items) => { const d = document.createElement('div'); d.innerHTML = `<h3>${head}</h3><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`; more.append(d); };
  const button = (s, f, on) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = s; if (on !== undefined) b.setAttribute('aria-pressed', on); b.onclick = () => f(b); more.append(b); return b; };

  /* ---------- showing one page of the lesson ---------- */
  function to(p, i = 0) {
    if (!api.ready() || (!L && p !== 'look' && p !== 'draw')) return; if (part !== p && no(p) > no(part) && at >= pages(part) - 1 && part !== 'draw') tick(part);
    api.stop(); part = p; at = Math.max(0, Math.min(pages(p) - 1, i)); peek = false; clean(); swap(); hand(p === 'warm' || (p === 'turn' && at === 0)); $('panel').dataset.part = p; $('panel').dataset.at = at; stage.classList.add('t-' + p + (p === 'turn' && at ? '-done' : '')); tabs();
    if (p !== 'draw') { tool.away(); api.still(); }
    ({ look, warm, plan, check, color, turn })[p]?.();
  }
  /* the pencils you need stand there in their own colors */
  const stubs = L => L.flatMap(c => c.swatches || (c.swatch ? [c.swatch] : [])).slice(0, 12).map(UI.stub).join('');
  function look() { if (!L) return; row('You will learn', L.learn); row('You need', L.need); const s = stubs(L.color.filter(c => c.swatch)); if (s) { const d = document.createElement('div'); d.className = 'stubs'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = s; more.append(d); } }
  function warm() {
    const w = L.warm[at]; paths(w.ghost, 'ghost'); if (w.kind === 'hardest') paths(w.paths, 'ghost'); for (const [x, y] of w.dots || []) el('circle', { cx: x, cy: y, r: 4.5, class: 'mark' }); again();
  }
  /* the pencil shows the exercise */
  function again() { layer.querySelector('.show')?.remove(); const w = L.warm[at], d = api.hand(w.paths), g = el('g', { class: 'show now' }); d.lines.forEach(l => el('path', { d: l.o }, g)); api.trail(g, d); }
  function plan() {
    const P = L.plan.slice(0, at + 1), f = L.plan[0], b = f.box, X = (b.x + b.X) / 2, Y = (b.y + b.Y) / 2; if (at === 0) { el('path', { class: 'frame', d: `M${b.x} ${b.y}H${b.X}V${b.Y}H${b.x}Z` }); el('path', { class: 'thin', d: `M${X} ${b.y}V${b.Y}M${b.x} ${Y}H${b.X}` }); if (f.size) { const top = b.y > 22; text(X, top ? b.y - 8 : b.y + 20, f.size[0], { 'text-anchor': 'middle' }); const left = b.x > 26, x = left ? b.x - 9 : b.x + 18; text(x, Y, f.size[1], { 'text-anchor': 'middle', transform: `rotate(-90 ${x} ${Y})` }); } }
    else { el('path', { class: 'frame faint', d: `M${b.x} ${b.y}H${b.X}V${b.Y}H${b.x}Z` }); P.slice(1).forEach((q, i) => el('path', { d: q.form, class: 'form' + (i === at - 1 ? ' here' : '') })); }
  }
  function check() {
    const c = L.checks[at], line = (d, cls = 'rule') => el('path', { d, class: cls }), frame = b => line(`M${b.x} ${b.y}H${b.X}V${b.Y}H${b.x}Z`);
    if (c.kind === 'box') { frame(c.box); } else if (c.kind === 'half') { line(`M${c.x - 14} ${c.y}H${c.X + 14}`); } else if (c.kind === 'plumb') { line(`M${c.x} ${c.y - 16}V${c.Y + 16}`); for (const y of [c.y, c.Y]) el('circle', { cx: c.x, cy: y, r: 5, class: 'mark' }); }
    else if (c.kind === 'pair') for (const b of [c.A, c.B]) c.along === 'h' ? line(`M${b.X + 10} ${b.y}V${b.Y}M${b.X + 3} ${b.y}H${b.X + 17}M${b.X + 3} ${b.Y}H${b.X + 17}`, 'rule solid') : line(`M${b.x} ${b.Y + 10}H${b.X}M${b.x} ${b.Y + 3}V${b.Y + 17}M${b.X} ${b.Y + 3}V${b.Y + 17}`, 'rule solid');
    else if (c.kind === 'twin') line(`M${c.x} ${c.y - 14}V${c.Y + 14}`); else if (c.kind === 'corners') for (const [x, y] of c.dots) el('circle', { cx: x, cy: y, r: 7, class: 'ring' });
  }
  function color() {
    const F = $('fills').children, on = new Set([...L.loose, ...L.color.slice(0, at + 1).flatMap(c => c.at)]); [...F].forEach((f, i) => { if (!on.has(i)) f.style.opacity = 0; });
    const P = L.color.filter(c => c.swatch); if (P.length) { const d = document.createElement('div'); d.className = 'swatches'; d.innerHTML = L.color.map((c, i) => c.at.length ? `<button data-i="${i}"${i === at ? ' aria-current="true"' : i > at ? ' class="later"' : ''} aria-label="${esc(c.say)}">${(c.swatches || [c.swatch]).slice(0, 4).map(s => UI.stub(esc(s))).join('')}</button>` : '').join(''); d.onclick = e => { const b = e.target.closest('button'); if (b) to('color', +b.dataset.i); }; more.append(d); }
  }
  function turn() {
    if (at === 0) { button('Show the drawing', b => { peek = !peek; b.setAttribute('aria-pressed', peek); stage.classList.toggle('t-peek', peek); }, false); return; }
    if (at === 1) { row('Try one of these', L.alone[1].dare); return; }
    const d = document.createElement('div'); d.className = 'nextup'; more.append(d); const mine = ++busy; api.others().then(N => { if (mine !== busy || !d.isConnected) return; N.forEach(({ f, v, why }) => { const b = document.createElement('button'); b.innerHTML = `<span></span><small>${why}</small><b>${esc(f.n)}</b>`; b.f = f; b.v = v; b.onclick = () => api.open(f, v); d.append(b); const p = api.thumb(f, v); thumbs.push(p); p.then(im => b.isConnected && b.firstChild.append(api.canvas(im)), () => { }); }); });
  }

  /* where to put the pencil, and which way to go */
  function mark(i) { layer.replaceChildren(); const s = L?.starts[i]; if (!s || !opt.guides) return; const P = s.P, z = P[P.length - 1], y = P[Math.max(0, P.length - 4)], a = Math.atan2(z[1] - y[1], z[0] - y[0]) * 180 / Math.PI; el('circle', { cx: s.x, cy: s.y, r: 7, class: 'begin' }); el('path', { d: 'M-8-6 2 0-8 6', class: 'begin', transform: `translate(${z[0]} ${z[1]}) rotate(${a})` }); }

  /* ---------- moving through it ---------- */
  const end = () => api.step() === api.last();
  const watch = () => { api.go(1); api.play(); };   /* without a lesson it is still a drawing that shows how it is made */
  function next() { if (part === 'draw' && !end()) return api.go(api.step() + 1); if (part === 'look' && !end()) return api.more(); if (!L) return part === 'draw' || lost ? watch() : void (eager = true); if (part === 'draw') return to('check'); if (at < pages(part) - 1) return to(part, at + 1); if (part === 'turn') return tick('turn'), api.surprise(); const n = PARTS[no(part) + 1][0]; n === 'draw' ? (tick('plan'), api.go(1), api.play()) : to(n); }
  function prev() { if (part === 'draw' && api.step() > 1) return api.go(api.step() - 1); if (part !== 'draw' && at > 0) return to(part, at - 1); if (part === 'look') { if (!first()) api.at(api.step() - 1); return; } const n = PARTS[no(part) - 1][0]; if (n === 'draw') return api.go(1e9, false); L ? to(n, pages(n) - 1) : to('look'); }
  /* the yellow button: always the next thing to do */
  const lines = () => (part === 'draw' || part === 'look') && !end(), first = () => part === 'look' && (end() || api.step() === 1);
  function press() { if (lines()) return false; next(); return true; }
  const label = () => part === 'draw' ? (L ? 'Check your drawing' : 'Watch again') : part === 'look' ? (lost ? 'Draw it' : 'Start the lesson') : at < pages(part) - 1 ? { warm: 'Next warm-up', plan: at ? 'Next shape' : 'The big shapes', check: 'Next check', color: 'Next color', turn: ['I have drawn it', 'What comes next?'][at] }[part] : { warm: 'Make a plan', plan: 'Draw it', check: 'Color it', color: 'Try it alone', turn: 'Surprise me' }[part];
  function words() {
    const n = pages(part), of = n > 1 ? ` ${at + 1} of ${n}` : ''; let c = '', s = '', h = '';
    if (part === 'look' && !end()) { const i = api.step() - 1, q = api.steps()[i]; c = `${api.word()} ${i + 1} of ${api.last() - 1}`; s = q.say; h = L?.hints[i] ?? q.hint; }
    else if (part === 'look') { c = L ? `Lesson, about ${L.minutes} minutes` : 'Lesson'; s = 'Look first'; h = L ? L.idea : ''; }
    else { const q = { warm: 'warm', plan: 'plan', check: 'checks', color: 'color', turn: 'alone' }[part], w = L[q][at]; c = `${{ warm: 'Warm-up', plan: 'Plan', check: 'Check', color: 'Color', turn: 'Your turn' }[part]}${of}`; s = w.say; h = w.hint; if (part === 'turn' && at === 2 && (bits() | 64) === 127) c = 'Lesson finished'; }
    $('count').textContent = c; $('say').textContent = s; $('say').className = s.length > 26 ? 'long' : ''; $('hint').textContent = h; $('aim').textContent = part === 'warm' ? 'Go over the pale lines here, or copy them on paper.' : '';
  }

  /* a new drawing: show it finished, or let the pencil race through it once */
  function open(k, lesson, go, stay) {
    api.stop(); key = k; L = null; lost = eager = false; ink = {}; leaf = 'draw'; traced && hand(false); busy++; lesson.then(v => { if (key !== k || !api.ready()) return; L = v; if (part === 'draw') { api.show(); tabs(); } else if (eager) to('warm'); else { more.replaceChildren(); words(); look(); tabs(); api.label(); } }, e => { if (key !== k) return; console.warn('no lesson', e); lost = true; if (eager && part === 'look') watch(); else if (api.ready()) api.label(); });
    if (stay) { part = 'draw'; clean(); $('panel').dataset.part = 'draw'; tabs(); return; }
    part = 'look'; at = 0; clean(); $('panel').dataset.part = 'look'; stage.classList.add('t-look'); tabs(); if (go && !calm.matches) api.play(); else api.still();
  }
  /* the teacher's note arrives when the list of drawings does */
  const renew = (k, lesson) => lesson.then(v => { if (key !== k) return; L = v; if (part === 'look') { more.replaceChildren(); words(); look(); tabs(); api.label(); } }, () => { });
  /* the pencil was showing something and is interrupted: finish its lines */
  const settle = () => { const g = layer.querySelector('.show'); if (g?.live) { g.live = 0; for (const p of g.children) { if (p.full) p.setAttribute('d', p.full); p.style.visibility = ''; } } tool.away(); };
  const redo = () => { if (part === 'warm') { settle(); again(); } else if (part === 'look') end() ? api.rerun() : api.still(); else { api.go(1); api.play(); } };
  return { open, renew, settle, redo, shows: () => part === 'warm' || part === 'look', lines, to, next, prev, press, label, words, mark, again, get part() { return part; }, get L() { return L; }, drawing: () => part === 'draw', flood: () => (part === 'look' && end()) || (part === 'turn' && at > 0) || (part === 'color' && at === pages('color') - 1), fills: () => (part === 'look' && end()) || part === 'color' || part === 'turn', draw() { if (part === 'draw') return; if (part === 'plan') tick('plan'); part = 'draw'; at = 0; clean(); swap(); hand(false); $('panel').dataset.part = 'draw'; tabs(); }, finished: () => tick('draw'), first };
};
