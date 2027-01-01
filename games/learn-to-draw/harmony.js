/* The page: the lesson player, its colours and notes, and the gallery.
   The drawings themselves are worked out by engine.js in the background, one at a time, when they are needed.
   A drawing's key is its id, like 'sunflower'. An animal has five versions, so its keys are 'lion-1' to 'lion-5'. */
{
const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('flowers-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('flowers-' + k, JSON.stringify(v)); } catch { } } };
const LEVEL = ['Very easy', 'Easy', 'Medium', 'Detailed'], ONE = { flower: 'drawing', animal: 'animal', scene: 'landscape', symbol: 'symbol' };
const isTech = f => /^(tech|contour|circulism|comic|mix|arr|mine|pic)-/.test(f.id), unit = f => f.k === 'animal' || isTech(f) ? 'Step' : 'Line';
const keyOf = (f, v = 0) => f.k === 'animal' ? `${f.id}-${v + 1}` : f.id, keysOf = f => f.k === 'animal' ? [0, 1, 2, 3, 4].map(v => keyOf(f, v)) : [f.id];
$('total').textContent = $('total2').textContent = TOTAL.toLocaleString('en-US');
for (const id of ['tool', 'detail']) UI.choice($(id)); UI.ten($('speed'), 'Speed'); UI.ten($('flipSpeed'), 'Speed'); const options = UI.fold($('optBtn'), $('extra'), true); UI.scale($('howmuch'), $('level'));

/* ---------- asking the engine ---------- */
/* how finished pictures are shown: shaded with graphite, or in color. The color part of a lesson and the pages for the printer always have their true colors */
let lead = store.get('tone', 'graphite') !== 'color'; const PART = '?v=' + (document.querySelector('script[data-updated]')?.dataset.updated || '').replace(/\D/g, '');
const crew = (() => {
  const jobs = [], hands = []; let n = 0, own = null;
  const alone = () => own || (own = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'engine.js' + PART; s.onload = () => ok(ENGINE); s.onerror = e => { own = null; no(e); }; document.head.append(s); }));
  const next = h => {
    if (h.busy) return; let j = null;
    if (h.first) { const i = jobs.findIndex(j => j.first); if (i >= 0) j = jobs.splice(i, 1)[0]; }
    if (!j && jobs.length) { let b = -1; jobs.forEach((q, i) => { if (q.first && hands.some(o => o !== h && o.first && !o.busy)) return; if (b < 0 || q.rank() < jobs[b].rank()) b = i; }); if (b >= 0) j = jobs.splice(b, 1)[0]; }
    if (!j) return; h.busy = j; h.run(j);
  };
  const kick = () => hands.forEach(next), done = (h, j, v, e) => { clearTimeout(h.t); h.busy = null; e ? j.no(Error(e)) : j.ok(v); if (h.old) retire(h); else { next(h); if (h.used?.size > 30 && !h.renewed) { h.renewed = true; hire(h.first, h); } } };
  /* a browser never quite forgets a script it has run, so a helper that has opened many files of drawings hands over to a fresh one */
  const retire = h => { const i = hands.indexOf(h); if (i >= 0) hands.splice(i, 1); clearTimeout(h.t); h.w.terminate(); };
  const inPage = () => { if (hands.some(h => h.page)) return; hands.push({ page: 1, first: 1, busy: null, run(j) { setTimeout(async () => { try { const E = await alone(); done(this, j, await E[j.m.job](j.m)); } catch (e) { done(this, j, null, String(e)); } }, 4); } }); kick(); };
  const lose = h => { const i = hands.indexOf(h); if (i < 0) return; clearTimeout(h.t); hands.splice(i, 1); if (h.busy) { if (h.busy.tried) h.busy.no(Error('this one stops the engine')); else { h.busy.tried = 1; jobs.unshift(h.busy); } h.busy = null; } h.w.terminate(); if (!hands.length) inPage(); else { hands[0].first = 1; kick(); } };
  let spare = 8;   /* how many helpers may be replaced before giving up on helpers */
  const hire = (first, instead) => {
    let w; try { w = new Worker('engine.js' + PART); } catch { return false; }
    const h = { w, first, busy: true, used: new Set(), run(j) { j.m.n = ++n; if (j.m.r) { h.used.add(j.m.r.p); j.m.r.mix?.cast?.forEach(c => h.used.add(c.p)); } if (j.limit) h.t = setTimeout(() => { h.busy = null; j.no(Error('took too long')); if (spare-- > 0) hire(0); lose(h); }, j.limit); w.postMessage(j.m); } }; hands.push(h);
    w.onmessage = ({ data: d }) => { if ('ready' in d) { h.busy = null; if (!d.ready) lose(h); else { if (instead && hands.includes(instead)) { if (instead.busy) instead.old = true; else retire(instead); } next(h); } return; } const j = h.busy; done(h, j, d.v, d.error); };
    w.onerror = e => { e.preventDefault?.(); if (h.busy === true) h.busy = null; else if (spare-- > 0) hire(0); lose(h); }; return true;
  };
  if (!hire(1)) inPage(); else if ((navigator.hardwareConcurrency || 2) > 2) { hire(0); if (navigator.hardwareConcurrency > 5) hire(0); }
  return { ask(m, rank = () => 0, first = false, limit = 0) { if (m.lead === undefined && /^(thumb|strip|sprite)$/.test(m.job)) m.lead = lead; let j; const p = new Promise((ok, no) => { j = { m, ok, no, rank, first, limit }; jobs.push(j); }); kick(); p.drop = () => { const i = jobs.indexOf(j); if (i >= 0) jobs.splice(i, 1); return i >= 0; }; return p; } };
})();
/* pictures that will never be shown again give their memory back at once */
const free = im => { if (im && im.close) im.close(); };
const refOf = (f, v = 0) => ({ p: f.p, id: f.id, k: f.k, v, mix: f.mix, d: f.data });

/* ---------- notes: every colour has its own key, and every line plays the next note of its scale ---------- */
const music = { on: store.get('sound', true), at: 0, c: null };
const wake = () => { if (!music.on) return; try { if (!music.c) { const A = window.AudioContext || window.webkitAudioContext, c = music.c = new A(), out = music.out = c.createGain(), echo = c.createDelay(1), back = c.createGain(), soft = c.createBiquadFilter(); out.gain.value = .3; soft.type = 'lowpass'; soft.frequency.value = 2600; echo.delayTime.value = .27; back.gain.value = .24; out.connect(soft); soft.connect(c.destination); soft.connect(echo); echo.connect(back); back.connect(echo); back.connect(c.destination); } if (music.c.state === 'suspended') music.c.resume(); doze(); } catch { music.on = false; } };
const root = () => 50 + Math.round(hue / 30) % 12;
/* the sound engine costs power even when it is silent, so it sleeps after a while and wakes with the next note */
const doze = () => { clearTimeout(music.nap); music.nap = setTimeout(() => { if (music.c?.state === 'running') music.c.suspend().catch(() => { }); }, 12000); };
const pluck = (m, when = 0, vol = .5, len = .9) => { const c = music.c; if (!music.on || !c || document.hidden) return; doze(); if (c.state !== 'running') { if (c.state === 'suspended' && navigator.userActivation?.hasBeenActive) c.resume().catch(() => { }); return; } const t = c.currentTime + when, g = c.createGain(), f = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(music.out); for (const [type, k, v] of [['triangle', 1, 1], ['sine', 2, .3]]) { const o = c.createOscillator(), q = c.createGain(); o.type = type; o.frequency.value = f * k; q.gain.value = v; o.connect(q); q.connect(g); o.start(t); o.stop(t + len + .05); } };
const lineNote = () => { const now = performance.now(); if (now - music.at < 95) return; music.at = now; const i = music.i = (music.i ?? -1) + 1, k = Math.floor(step / last() * 8) + [0, 2, 1, 3, 2, 4, 1, 2][i % 8]; pluck(root() + 12 * Math.floor(k / 5) + [0, 2, 4, 7, 9][k % 5], 0, .42); };
const chord = () => [0, 7, 12, 16, 19, 24].forEach((d, i) => pluck(root() + d, i * .1, .4, 2.6));
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
const soundLabel = () => { $('sound').setAttribute('aria-pressed', music.on); };
$('sound').onclick = () => { music.on = !music.on; store.set('sound', music.on); soundLabel(); if (music.on) { wake(); setTimeout(() => pluck(root() + 12), 80); } }; soundLabel();

/* ---------- the colour of the sheet, and the wire ---------- */
let hue = 40;
const hueDeg = (c, id) => { if (c && c !== 'x') return parseInt(c, 36) * 10 + 5; let h = 0; for (const x of id) h = (h * 31 + x.charCodeAt(0)) % 36; return h * 10 + 5; };
/* a finished drawing tints the desk. There are ten tints, all of them equally dark and quiet, so the words beside the drawing stay readable, and the closest one is taken. A drawing without colors gets a plain lighter gray and is drawn with a red pencil */
const PACK = [[12, '#5f494b'], [52, '#5e4b41'], [88, '#574f3d'], [122, '#4d5340'], [152, '#445548'], [190, '#3d5553'], [238, '#41525f'], [282, '#4d4e60'], [322, '#584b5a'], [352, '#5d4951']];
const setHue = (h, plain) => { hue = h; const S = document.documentElement.style, far = q => Math.min(Math.abs(q[0] - h), 360 - Math.abs(q[0] - h)); S.setProperty('--h', plain ? 25 : h); const tint = plain ? '#4e5255' : PACK.reduce((a, q) => far(q) < far(a) ? q : a)[1]; S.setProperty('--tint', tint); S.setProperty('--done', lead ? '#4e5255' : tint); };
const r1 = v => Math.round(v * 10) / 10;
/* the wire of the pad is the timeline: a hole for every step, and a loop of wire through each one that is drawn. Long drawings share a loop between a few steps */
function scrub() {
  if (draw) UI.wire($('scrub').firstElementChild, $('scrub').clientWidth, last(), step);
}
new ResizeObserver(() => { scrub(); lay(); fit(); }).observe($('top')); new ResizeObserver(() => { scrub(); frame(); fit(); }).observe($('board')); let fits = 0; new MutationObserver(() => { if (!fits) fits = requestAnimationFrame(() => { fits = 0; fit(); }); }).observe($('mid'), { childList: true, subtree: true, characterData: true });
/* the view of a drawing never scrolls. When the window is small, what matters least gets smaller and then goes, one thing at a time, until everything fits */
function fit() { const P = $('panel'), M = $('mid'); if (place.now !== 'view' || !M.clientHeight) return; for (let i = 0; i < 9; i++) { P.dataset.fit = i; if (M.scrollHeight <= M.clientHeight + 1) break; } }

/* ---------- player ---------- */
let live = null, item = null, view = 0, draw = null, step = 1, playing = false, raf = 0, timer = 0, mine = [], mend = k => k.replace(/^(fish-[a-z-]+)undefined$/, '$1-in-open-water') /* four fish once had a broken name */, done = new Set([].concat(store.get('done', [])).filter(k => typeof k === 'string').map(mend)), turn = 0;
const opt = { colour: false, guides: true, trace: false, only: false }, last = () => draw.steps.length + 1;   /* the extra step is the finished, coloured drawing */
/* favorites stay in this browser, the newest last. The chosen ones are only for the next picture */
const favs = new Set([].concat(store.get('favs', [])).filter(k => typeof k === 'string').map(mend)), chosen = new Set(), love = f => {
  const on = !favs.has(f.id); favs.clear(); for (const k of [].concat(store.get('favs', []))) if (typeof k === 'string') favs.add(mend(k)); /* pressed in another tab meanwhile */ if (on) favs.add(f.id); else favs.delete(f.id); if (on && f.mix && !f.made) remember(f); store.set('favs', [...favs]);
  hearts(); wall.live.get(f.id)?.classList.toggle('fav', on); if (pack === FAV) { if (!on && group && !from().some(x => SHELF[x.t].name === group)) group = ''; subs(); again(); } if (on) pluck(root() + 19, 0, .4, 1.2);
}, hearts = () => { const on = !!item && favs.has(item.id); $('fav').setAttribute('aria-pressed', on); $('fav').textContent = on ? 'A favorite' : 'Add to favorites'; };
const ICON = { play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h4v14H3zM9 1h4v14H9z"/></svg>' };
const paint = c => c[0] === '@' ? `url(#s${c.slice(1)})` : c, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* the paper is a little rough, so pencil and colour do not cover it completely. Two rectangles in the colour of the pad, see-through except for its tooth, lie over the colours and over the lines */
const papers = {}, tooth = kind => { const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), dense = ($('pad').clientWidth || 400) * BIG.dots() / 400, q = dense > 5 ? 4 : dense > 2.2 ? 2 : 1, get = k => papers[k + q] || (papers[k + q] = HAND.paper(k, make, q).toDataURL()); if (tooth.now === kind + q) return; tooth.now = kind + q; $('paperL').setAttribute('href', get('line')); const size = kind === 'wash' ? 384 : 256; for (const id of ['patF', 'paperF']) { $(id).setAttribute('width', size); $(id).setAttribute('height', size); } $('paperF').setAttribute('href', get(kind)); };   /* coloured pencil, wash or brush: hand.js says which */
/* a word on the paper while a drawing is on its way, or when it did not arrive */
const waiting = (s, again) => { const w = $('wait'); w.hidden = !s; w.textContent = s; $('stage').style.opacity = s ? .15 : ''; $('ctl').inert = !!s; if (again) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Try again'; b.onclick = again; w.append(document.createElement('br'), b); } };
let tied = [];   /* work asked for by the drawing on the page. The next drawing cancels what has not started */
const tie = p => { tied.push(p); return p; };
/* the lesson for a drawing is worked out in the background. Before the list of drawings is here its category is not known, so then the teacher's note follows a little later */
function lessonOf(f, v) {
  const ask = () => { const q = byId.get(f.id) || f, g = G[q.g]; return tie(crew.ask({ job: 'lesson', r: refOf(f, v), o: { word: unit(f), name: f.n, cat: f.own ? '' : f.mix ? { comic: 'Stick comics', card: 'Greeting cards', flower: 'Garden' }[f.mix.theme] || 'Naturescapes' : g ? SHELF[g.t].name : '', sub: g ? g.s : '' } }, () => -9e8, true)); };
  if (!G.length && !f.own) { const my = turn; listed.then(() => my === turn && teach.renew(keyOf(f, v), ask())); } return ask();
}
async function load(f, v = 0, at = 1, go = false, stay = false) {
  const my = ++turn; stop(); live = null; tied.splice(0).forEach(p => p.drop()); const slow = setTimeout(() => my === turn && waiting('Getting the drawing…'), 500); let d; try { if (f.own) { if (!f.data) f.now = true; await lines(f); } if (f.mix?.placed) await whole(f); d = await tie(crew.ask({ job: 'drawing', r: refOf(f, v) }, () => -1e9, true)); } catch (e) { console.error(e); clearTimeout(slow); if (my !== turn) return; if (f.own) { waiting(''); told(why(e)); } else waiting(`“${f.n}” did not load. Check your internet connection.`, () => load(f, v, at, go)); return false; } clearTimeout(slow); if (my !== turn) return; waiting('');
  const other = !item || item.id !== f.id; item = f; view = v; draw = d; mine = []; music.i = -1; setHue(hueDeg(f.c, f.id), !f.c || f.c === 'x');
  const wide = d.W > d.H; $('stage').setAttribute('viewBox', `0 0 ${d.W} ${d.H}`); $('hands').setAttribute('viewBox', [-.2 * d.W, -.6 * d.H, 1.8 * d.W, 1.6 * d.H].map(r1).join(' ')); $('paper').classList.toggle('wide', wide); $('paper').style.aspectRatio = d.W * 4 === d.H * 5 || d.W * 5 === d.H * 4 ? '' : `${d.W}/${d.H}`; $('pad').style.setProperty('--ar', d.W / d.H); $('paper').classList.toggle('scene', f.k === 'scene' || /^(city|nature|mix|arr|sunrise|sunset|ocean|winter|spring|summer|fall|campfire|camping|christian)-/.test(f.id));
  tooth(d.paper || 'fill'); for (const id of ['sheet', 'toothF', 'toothL']) { $(id).setAttribute('width', d.W); $(id).setAttribute('height', d.H); }
  $('defs').innerHTML = [['s', c => c], ['l', HAND.lead]].map(([n, to]) => d.grads.map((g, i) => `<radialGradient id="${n}${i}" gradientUnits="userSpaceOnUse" cx="${g.x}" cy="${g.y}" r="${g.r}">${g.c.map((c, k) => `<stop offset="${k / (g.c.length - 1)}" stop-color="${to(c)}"/>`).join('')}</radialGradient>`).join('')).join('') + d.clips.map((c, i) => `<clipPath id="sc${i}"><path d="${c}"/></clipPath>`).join('');
  $('fills').innerHTML = d.fills.map((q, i) => `<path d="${q.d}"${q.e ? ' fill-rule="evenodd"' : ''}${q.k >= 0 ? ` clip-path="url(#sc${q.k})"` : ''} style="--c:${paint(q.c)};--l:${q.c[0] === '@' ? `url(#l${q.c.slice(1)})` : HAND.lead(q.c)};--d:${r1(i / d.fills.length * 1.1)}s"/>`).join('');
  $('lines').innerHTML = d.steps.map(s => `<g class="${s.guide ? 'guide' : ''}">${s.lines.map(l => `<path d="${l.o}"/>`).join('')}</g>`).join('');
  const N = $('name'); N.textContent = f.n; N.className = f.n.length > 34 ? 'xl' : f.n.length > 17 ? 'long' : ''; $('latin').textContent = (f.l || '').replace(/  also .*/, ''); $('tip').textContent = d.tip; $('mixer').hidden = !f.mix; for (const k of ['again', 'theme']) $(k).hidden = !!f.mix?.placed; for (const k of ['rework', 'alive', 'unmake']) $(k).hidden = !f.mix?.placed; $('put').hidden = !!f.mix; hearts(); hints(f); $('mineOpts').hidden = !f.own; if (f.own) { $('detail').value = f.detail; $('drop').hidden = f.url; } if (f.mix) $('theme').value = f.mix.wish || '';
  whereAmI(); $('bar').max = last(); $('stage').setAttribute('aria-label', `Line drawing: ${f.n}${d.views ? ', ' + d.views[v] : ''}`);
  step = Math.max(1, Math.min(at > 0 && at < 1 ? Math.ceil(d.steps.length * at) : at, last())); versions(other); reel(my); drawMine(); store.set('last', keyOf(f, v)); store.set('lastref', f.own ? null : { ...slim(f), v });
  document.querySelectorAll('#wall .open').forEach(b => b.classList.remove('open')); wall.live.get(f.id)?.classList.add('open'); teach.open(keyOf(f, v), lessonOf(f, v), go, stay); if (stay) show(); return true;
}
/* in graphite mode a drawing that has just been finished is shown in color for five seconds, and then settles into graphite. The five seconds begin when the last color is in */
const BLOOM = 5000, bloom = { t: 0, was: false, key: '', start() { clearTimeout(this.t); if (!lead) return; $('top').classList.add('bloom'); this.t = setTimeout(() => { this.stop(); /* a mouse that happens to lie on the drawing does not hold the color: it has to leave and come back */ $('stage').classList.remove('peek'); }, BLOOM + (calm.matches ? 0 : 1600)); }, stop() { clearTimeout(this.t); $('top').classList.remove('bloom'); },
  look(full, drawn) { const key = keyOf(item, view); if (!full) { if (this.was) this.stop(); this.was = false; return; } if (this.was && this.key === key) return; const fresh = drawn || this.key !== key; this.was = true; this.key = key; if (fresh) this.start(); } };
/* paint the page as it should look at the current step */
function show(animate = false, then) {
  cancelAnimationFrame(raf); const end = step === last(), on = teach.drawing(); if (!animate || end) tool.away(); const G = $('lines').children;
  for (let i = 0; i < G.length; i++) { const g = G[i], hide = i >= step || (g.classList.contains('guide') && (end || !opt.guides)); g.style.display = hide ? 'none' : ''; g.classList.toggle('now', i === step - 1); if (g.live) { g.live = 0; for (const p of g.children) { if (p.full) p.setAttribute('d', p.full); p.style.visibility = ''; } } }
  const was = $('top').classList.contains('done'); $('top').classList.toggle('done', on ? end : teach.flood()); $('fills').classList.toggle('on', on ? end || opt.colour : teach.fills()); $('stage').classList.toggle('trace', opt.trace); $('stage').classList.toggle('mine', opt.trace && opt.only); bloom.look(on ? end : teach.part === 'look' && teach.flood(), animate);
  const s = draw.steps[step - 1], word = unit(item);
  if (!on) teach.words(); else {
  $('count').textContent = end ? last() === 2 ? `${word} done` : `All ${last() - 1} ${word.toLowerCase()}s done` : `${word} ${step} of ${last() - 1}`;
  $('say').textContent = end ? 'Finished' : s.say; $('say').className = !end && s.say.length > 30 ? 'long' : '';
  $('hint').textContent = end ? item.k === 'animal' ? 'Check it now, or try another version.' : 'Now look at it the way a teacher would.' : (teach.L?.hints[step - 1] ?? s.hint); $('aim').textContent = end ? '' : teach.L?.where[step - 1] || ''; teach.mark(end ? -1 : step - 1); }
  $('bar').value = step; $('bar').setAttribute('aria-valuetext', end ? 'Finished' : `${word} ${step}: ${s.say}`); scrub(); $('prev').disabled = teach.first(); $('redo').hidden = !(on ? end : teach.shows()); $('redo').textContent = teach.part === 'look' && !end ? 'Show it finished' : 'Show me again'; playLabel(); frame(); fit();
  if (end && on) { teach.finished(); const key = keyOf(item, view); if (!done.has(key)) { for (const k of [].concat(store.get('done', []))) if (typeof k === 'string') done.add(mend(k)); /* finished in another tab meanwhile */ done.add(key); store.set('done', [...done]); ticks(); } } if (end && animate && !was) party();
  if (animate && !end) trail(G[step - 1], s, then);
}
/* the pencil or pen. Its tip follows the line; between lines it lifts off the paper and glides over */
const tool = {
  x: 200, y: 200,
  put(x, y, lift = 0, wob = 0) { this.x = x; this.y = y; const a = 34 + (x / (draw ? draw.W : 400) - .5) * 14 + wob; $('held').setAttribute('transform', `translate(${r1(x)} ${r1(y - lift)}) rotate(${r1(a)})`); $('shade').setAttribute('transform', `translate(${r1(x + lift * .7)} ${r1(y + lift * .2)}) rotate(${r1(a + 15)})`); },
  here() { return !$('pencil').classList.contains('off'); }, come() { $('pencil').classList.remove('off'); }, away() { $('pencil').classList.add('off'); },
  pick(k) { $('hands').classList.toggle('pen', k === 'pen'); $('hands').classList.toggle('none', k === 'none'); $('tool').value = k; }
};
/* ten speeds. 4 is about as fast as a hand that draws along. 1 is for following every stroke, 10 is for looking */
const PACE = [.08, .13, .2, .3, .42, .58, .8, 1.2, 1.8, 2.8], FLIPGAP = [2600, 1900, 1400, 1000, 700, 480, 320, 200, 120, 65];
{ const v = +store.get('pace', 4); $('speed').value = v >= 1 && v <= 10 ? Math.round(v) : 4; $('speed').addEventListener('input', e => store.set('pace', +e.target.value)); const f = +store.get('flippace', 4); $('flipSpeed').value = f >= 1 && f <= 10 ? Math.round(f) : 4; $('flipSpeed').addEventListener('input', e => store.set('flippace', +e.target.value)); }
tool.pick(store.get('tool', 'pencil')); $('tool').onchange = e => { store.set('tool', e.target.value); tool.pick(e.target.value); };
/* draw the new line stroke by stroke; returns how long it takes */
function trail(g, s, then) {
  const speed = pace(), L = s.lines.reduce((a, l) => a + l.l, 0) || 1, P = [...g.children], n = P.length, ms = Math.min(isTech(item) ? 5000 : n > 40 ? 5000 : 2400, Math.max(260, L * 2.1)) / speed;
  if (g.style.display === 'none') { tool.away(); lineNote(); timer = setTimeout(() => then?.(), calm.matches ? 500 / speed : 0); return; }
  const len = s.lines.map(l => l.l || .1), spot = (i, q) => HAND.at(s.lines[i], q), guide = !opt.trace, whole = p => { p.setAttribute('d', p.full); p.style.visibility = ''; }; if (!guide) tool.away();
  if (calm.matches) { if (guide) { const e = spot(n - 1, 1); tool.put(e.x, e.y); tool.come(); } lineNote(); timer = setTimeout(() => then?.(), 500 / speed); return; }
  /* when each stroke starts, and the hop through the air before it */
  let end = 0, from = guide && tool.here() ? [tool.x, tool.y] : null; const begin = [], hop = [], took = [];
  P.forEach((p, i) => { const a = spot(i, 0), gap = from ? Math.hypot(a.x - from[0], a.y - from[1]) : 0; hop[i] = !from ? 220 / speed : gap > 5 && (n <= 14 || !i) ? Math.min(420, 110 + gap * 1.1) / Math.max(1, speed) : 0; begin[i] = end; took[i] = s.lines[i].l / L * ms; end += hop[i] + took[i]; const z = n <= 14 ? spot(i, 1) : a; from = [z.x, z.y]; });
  g.live = 1; P.forEach((p, i) => { p.full = s.lines[i].o; p.style.visibility = 'hidden'; });
  let clock = 0, seen = performance.now(); const first = spot(0, 0); let on = 0, was = [tool.x, tool.y], off = [0, 0], since = 0;
  if (guide && !tool.here()) { tool.put(first.x, first.y); was = [first.x, first.y]; tool.come(); } lineNote();
  const tick = now => {
    clock += Math.min(200, now - seen) * pace() / speed; seen = now; /* the speed can be changed in the middle of a line */ const t = clock, old = on; while (on < n - 1 && t >= begin[on + 1]) { whole(P[on]); on++; if (n <= 60 || on % 6 === 0) lineNote(); }
    if (on !== old) was = [tool.x, tool.y];
    const p = P[on], u = t - begin[on], q = Math.max(0, Math.min(1, (u - hop[on]) / (took[on] || 1)));
    if (u < hop[on]) { const a = spot(on, 0), e = u / hop[on], k = e * e * (3 - 2 * e); if (guide) tool.put(was[0] + (a.x - was[0]) * k, was[1] + (a.y - was[1]) * k, Math.sin(Math.PI * e) * Math.min(22, Math.hypot(a.x - was[0], a.y - was[1]) * .16)); }
    else {
      p.style.visibility = ''; if (!s.lines[on].dot) p.setAttribute('d', q < 1 ? HAND.part(s.lines[on].q, q) || 'M0 0' : p.full);
      if (guide) { const c = spot(on, q); if (on !== old && !hop[on]) { off = [was[0] - c.x, was[1] - c.y]; since = now; } const k = Math.exp((since - now) / 45), w = Math.min(1, len[on] / 40); tool.put(c.x + off[0] * k, c.y + off[1] * k, 0, Math.sin(now / 95) * 1.6 * w); }
    }
    if (t < end) raf = requestAnimationFrame(tick); else { P.forEach(whole); if (guide) { const c = spot(n - 1, 1); tool.put(c.x, c.y, playing ? 0 : 7); } then?.(); }
  };
  raf = requestAnimationFrame(tick);
}
/* the finish */
function party() { chord(); }   /* the desk takes the color of the drawing (that is in the style sheet), and the chord sounds */
const pace = () => PACE[+$('speed').value - 1];
/* the pencil draws one line and waits. Continue draws the next one, and so does a tap on the paper. Play all goes on by itself */
let all = false; const lines_ = () => !!draw && teach.lines();
function playLabel() { const run = playing && all; $('play').innerHTML = !lines_() ? teach.label() : run ? ICON.pause + 'Pause' : 'Continue'; $('next').hidden = !lines_() || run; $('paper').classList.toggle('tap', lines_() && !opt.trace); }
function stop() { playing = false; clearTimeout(timer); cancelAnimationFrame(raf); if (draw) playLabel(); }
/* a page nobody can see does not draw or play notes. It carries on when it is looked at again */
let away = false; document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) { stop(); away = true; } if (music.c?.state === 'running') music.c.suspend().catch(() => { }); } else if (away) { away = false; if (draw) play(all); } });
function play(on = false, on2 = false) {
  all = on; if (document.hidden) { away = true; return; } away = false; if (step === last() && !on2) step = 1; playing = true; if (step === 1) music.i = -1;
  const run = () => { const me = step; show(true, () => { if (!playing || step !== me) return; if (all) timer = setTimeout(() => { step++; run(); }, Math.min(1600, 260 / pace())); else stop(); }); if (step === last()) stop(); }; run();
}
const more = on => { if (step >= last()) return; if (on && playing && !all) { all = true; return playLabel(); } /* the line that is being drawn goes on */ stop(); step++; play(on, true); };
function go(n, animate = true) { if (!draw) return; teach.draw(); const fwd = n > step; stop(); away = false; step = Math.max(1, Math.min(last(), n)); show(animate && fwd); }

/* the seven parts of a lesson: lesson-page.js */
const teach = TEACH({
  $, store, esc, calm, tool, opt, ready: () => !!draw, step: () => step, last: () => last(), steps: () => draw.steps, stop, go, play, show, label: playLabel, trail, canvas: b => canvas(b), open: (f, v) => open(f, v), surprise: () => surprise(), word: () => unit(item),
  mine: v => { if (v) { mine = v; drawMine(); } return mine; }, more: on => more(on), at(n) { stop(); step = Math.max(1, Math.min(last(), n)); show(); }, still() { stop(); step = last(); show(); }, rerun() { step = 1; play(); },
  hand: D => HAND.draw({ W: draw.W, H: draw.H, steps: [{ lines: D.map(d => ({ d, w: 1.7, l: 1 })) }], fills: [], grads: [], clips: [] }, 'warm-up').steps[0],
  thumb: (f, v) => tie(crew.ask({ job: 'thumb', r: refOf(f, v), w: Math.round(160 * BIG.small()), h: Math.round(200 * BIG.small()) }, () => -1e7)),
  /* three lessons to go on with: one more like this, a harder one, and something else */
  async others() {
    await listed; const me = byId.get(item.id) || item, lv = f => +f.d[0], free = f => f.id !== me.id && !f.own && !keysOf(f).some(k => done.has(k)), any = L => L[Math.floor(Math.random() * L.length)], near = ITEMS.filter(f => f.g === me.g && !f.own), i = near.indexOf(me), like = [...near.slice(i + 1), ...near.slice(0, Math.max(0, i))].find(free), up = ITEMS.filter(f => f.t === me.t && f !== like && free(f) && lv(f) > lv(me)), low = Math.min(...up.map(lv)), T = SHELF.map((_, t) => t).filter(t => t !== me.t && t !== MINE && t !== FAV), t = any(T), else1 = any(ITEMS.filter(f => f.t === t && free(f)));
    const kin = up.length ? null : any(ITEMS.filter(f => f.t === me.t && f.g !== me.g && free(f)));
    return [[like, 'One more like this'], [any(up.filter(f => lv(f) === low)), 'A little harder'], [kin, 'From the same shelf'], [else1, 'Something else']].filter(q => q[0]).map(([f, why]) => ({ f, v: 0, why }));
  }
});
$('redo').onclick = () => teach.redo();
$('prev').onclick = () => teach.prev(); $('next').onclick = () => more(true); $('play').onclick = () => { if (!draw || teach.press()) return; if (playing && all) { stop(); show(); } else more(); };
{ let down = 0; $('paper').addEventListener('pointerdown', () => down = performance.now()); $('paper').addEventListener('click', e => { if (opt.trace || !lines_() || performance.now() - down > 260 || e.target.closest('button')) return; $('play').click(); }); } $('bar').oninput = e => go(+e.target.value, false);
for (const k of ['colour', 'guides', 'trace', 'only']) $(k).onclick = () => { opt[k] = !opt[k]; $(k).setAttribute('aria-pressed', opt[k]); if (k === 'trace') { $('traceOpts').hidden = !opt.trace; if (opt.trace) { stop(); tool.away(); } } if (!draw) return; if (!playing) show(); else $('fills').classList.toggle('on', opt.colour); };
const inView = () => place.now === 'view';   /* in the gallery the space bar scrolls, as on any page */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.closest?.('#shelves')) return;
  if (!inView() && e.key !== 'f') return; if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); beside(e.key === 'PageDown' ? 1 : -1); } else if (e.key === 'ArrowRight') { e.preventDefault(); if (draw) teach.next(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); if (draw) teach.prev(); } else if (e.key === 'f') { const c = document.activeElement?.f; if (c) love(c); else if (item && inView()) love(item); } else if (e.key === ' ' && !/^(BUTTON|A)$/.test(e.target.tagName) && inView()) { e.preventDefault(); $('play').click(); }
});

/* every stage as a small picture, painted as one long sheet */
const GAP = 9;
async function reel(my) {
  const wide = draw.W > draw.H, w = wide ? 116 : 88, h = wide ? 93 : 110, n = last(), R = $('reel'), k = Math.min(BIG.small(), 15500 / ((w + GAP) * n)), W = Math.round(w * k), H = Math.round(h * k), G = Math.round(GAP * k);
  R.style.cssText = `width:${(w + GAP) * n - GAP}px;--fw:${w}px;--fh:${h}px`; R.innerHTML = draw.steps.map((s, i) => `<button data-n="${i + 1}" style="left:${i * (w + GAP)}px" aria-label="${unit(item)} ${i + 1}: ${esc(s.say)}">${i + 1}</button>`).join('') + `<button data-n="${n}" style="left:${(n - 1) * (w + GAP)}px" aria-label="Finished"></button>`; frame(true);
  let b; try { b = await tie(crew.ask(R.job = { job: 'strip', r: refOf(item, view), w: W, h: H, top: Math.round(11 * k), gap: G, now: getComputedStyle($('held').querySelector('.body')).fill || '#ef3e6d' }, () => -1e8, true)); } catch { return; } if (my !== turn) return free(b);
  const c = canvas(b); c.style.width = `${(w + GAP) * n}px`; /* the same pitch as the numbers, whatever the screen's zoom */ R.prepend(c);
}
/* the steps under the drawing: as many whole ones as fit side by side, with the one that is being drawn in the middle. They move along by themselves */
function frame(now) { const R = $('reel'), S = $('strip'), B = R.querySelectorAll('button'), was = R.querySelector('[aria-current]'), b = B[step - 1]; if (!b || !draw) return; const p = (parseFloat(R.style.getPropertyValue('--fw')) || 88) + GAP, m = Math.max(1, Math.min(B.length, Math.floor(($('board').clientWidth + GAP) / p))); S.style.width = `${m * p - GAP}px`; if (was && was !== b) was.removeAttribute('aria-current'); b.setAttribute('aria-current', true); S.scrollTo({ left: Math.max(0, Math.min(B.length - m, step - 1 - (m - 1 >> 1))) * p, behavior: now === true || calm.matches ? 'auto' : 'smooth' }); }
$('reel').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); };
const canvas = b => { if (b instanceof HTMLCanvasElement) return b; if (b.transferToImageBitmap) b = b.transferToImageBitmap(); const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('bitmaprenderer'); if (x) x.transferFromImageBitmap(b); else c.getContext('2d').drawImage(b, 0, 0); return c; };

/* the five versions of an animal */
let views = [];
function versions(fresh) {
  if (fresh) views.splice(0).forEach(p => p.drop());
  $('versions').hidden = !draw.views; if (!draw.views) return;
  if (fresh) { $('vlist').innerHTML = draw.views.map((w, v) => `<button data-v="${v}"><canvas width="10" height="8"></canvas>${esc(w)}</button>`).join(''); [...$('vlist').children].forEach((b, v) => { const p = crew.ask({ job: 'thumb', r: refOf(item, v), w: Math.round(110 * BIG.small()), h: Math.round(88 * BIG.small()) }, () => -1e7); views.push(p); p.then(im => b.isConnected ? b.firstChild.replaceWith(canvas(im)) : free(im), () => { }); }); }
  ticks();
}
$('vlist').onclick = e => { const b = e.target.closest('button'); if (b) open(item, +b.dataset.v, false); };
function ticks() { if (item?.k === 'animal') [...$('vlist').children].forEach((b, v) => { b.setAttribute('aria-pressed', v === view); b.classList.toggle('ok', done.has(keyOf(item, v))); }); wall.live.forEach((b, id) => b.classList.toggle('ok', keysOf(b.f).every(k => done.has(k)))); }

/* ---------- drawing on top ---------- */
const pathOf = P => 'M' + P.map(p => p.join(' ')).join('L') + (P.length === 1 ? 'l.1 .1' : '');
function drawMine() { live = null; $('mine').innerHTML = mine.map(P => `<path d="${pathOf(P)}"/>`).join(''); }
const spot = e => { const b = $('stage').getBoundingClientRect(); return [r1((e.clientX - b.left) / b.width * draw.W), r1((e.clientY - b.top) / b.height * draw.H)]; };
$('stage').addEventListener('pointerdown', e => { if (!opt.trace || e.button || !draw || live) return; e.preventDefault(); const moving = playing || [...$('lines').children].some(g => g.live); stop(); teach.settle(); if (moving) show(); /* the line that was being drawn is finished, not left half done */ const P = [spot(e)]; mine.push(P); try { $('stage').setPointerCapture(e.pointerId); } catch { } const p = document.createElementNS(NS, 'path'); p.setAttribute('d', pathOf(P)); $('mine').append(p); live = { P, p, id: e.pointerId, d: 'M' + P[0].join(' '), due: 0 }; });
$('stage').addEventListener('pointermove', e => { const L = live; if (!L || e.pointerId !== L.id) return; const all = e.getCoalescedEvents?.() || []; for (const q of all.length ? all : [e]) { const a = spot(q), b = L.P[L.P.length - 1]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .8) continue; L.P.push(a); L.d += 'L' + a.join(' '); } if (!L.due) L.due = requestAnimationFrame(() => { L.due = 0; if (L.P.length > 1) L.p.setAttribute('d', L.d); }); });
for (const n of ['pointerup', 'pointercancel']) $('stage').addEventListener(n, e => { if (live && e.pointerId === live.id) live = null; });
$('undo').onclick = () => { mine.pop(); drawMine(); }; $('clear').onclick = () => { mine = []; drawMine(); };

/* ---------- gallery: tiles on the front, then one pack at a time. Only the cards on screen exist ---------- */
let G = [], ITEMS = [], byId = new Map(), pack = -1, group = '';
const wall = { L: [], live: new Map(), kept: new Map(), cols: 1, w: 0, h: 0, th: 0 };
/* the index: every category under a heading. A category that is not named here goes under Learn a technique */
const INDEX = [
  ['Coloring book', 'Coloring book: animals|Coloring book: fairy tales|Coloring book: food|Coloring book: places|Coloring book: letters'],
  ['Art through history', 'Ancient art|Medieval and world art|Renaissance to Rococo|Nineteenth century art|Modern art|Tribal symbols|Art styles'],
  ['People and stories', 'People|Portraits|Realistic face guide|Facial expressions|Human eyes|Noses, mouths and ears|Hairstyles|Hands|Feet and shoes|Body poses|Dancers|Athletes|Christian|Mermaids and fairies|Dragons and unicorns|Monsters|Robots|Pirates'],
  ['Animals', 'Animals|Showpiece animals|Dogs|Cats|Cat line drawings|Horses|Farm animals|Baby animals|Birds|Birds in flight|Butterflies and moths|Bugs and spiders|Fish|Coral reef fish|Reptiles and frogs|Goofy sea friends|Dinosaurs|Animal eyes|Animal tracks|Animal skeletons|Plush animals|Plush toys'],
  ['Flowers and trees', 'Flowers|Showpiece flowers|Wildflowers|Leaves|Trees|Forest|Garden|Mushrooms|Houseplants|Cacti and succulents|Herbs and vegetables'],
  ['Outdoors', 'Landscapes|Mountains|Waterfalls|Deserts|Naturescapes|Nature scenes|Nature line drawings|River scenes|Ocean drawings|Camping|Sunrises|Sunsets|Spring|Summer|Fall|Winter|Weather|Sun and moon|Space'],
  ['Places and machines', 'Cityscapes|City skylines|Famous landmarks|Houses|Buildings|Castles|Barns|Lighthouses|Bridges|Doors and windows|Vehicles|Technical drawings|Pipes and valves'],
  ['Things', 'Around the house|Showpiece household|Toys|Clothes|Jewelry|Instruments|Sports gear|Tools'],
  ['Food', 'Food|Showpiece food|Sweets|Fruit and veg|Plush fruit and veg'],
  ['Worlds from my games', 'Seamrippers|Plush Hill|Hollow Woods|Hollow Woods II|Post, the game|Farm, the game|LockDown|Duskbell|Kitefur|Cardboard Hero|Tumblewick|Tumblefell'],
  ['More from my games', 'More creatures|More plants and rocks|More buildings|More vehicles|More things to find|Game things A to C|Game things D to H|Game things I to L|Game things M to P|Game things Q to S|Game things T to Z'],
  ['Heroes in 80 art styles', 'Heroes: pixels and screens|Heroes: comics and street art|Heroes: drawing and painting|Heroes: prints and paper|Heroes: cloth and thread|Heroes: toys and sweets|Heroes: carved and built|Heroes: metal and machines|Heroes: old world and modern art|Heroes: light and elements'],
  ['Enemies in 80 art styles', 'Enemies: pixels and screens|Enemies: comics and street art|Enemies: drawing and painting|Enemies: prints and paper|Enemies: cloth and thread|Enemies: toys and sweets|Enemies: carved and built|Enemies: metal and machines|Enemies: old world and modern art|Enemies: light and elements'],
  ['Ground and platforms in 80 art styles', 'Ground: pixels and screens|Ground: comics and street art|Ground: drawing and painting|Ground: prints and paper|Ground: cloth and thread|Ground: toys and sweets|Ground: carved and built|Ground: metal and machines|Ground: old world and modern art|Ground: light and elements'],
  ['Game pieces in 3D', 'Game shapes|Game platforms|Game nature|Game buildings|Game racing|Game farm|Game arena|Game pickups|Game characters|Game vehicles|Game lights and effects|Game city|Game trees|Game plants|Game crops|Game stones|Game furniture|Game houses|Game building parts|Game home|Game food|Game people|Game animals|Game sea life|Game monsters|Game cars and trucks|Game trains|Game planes and spaceships|Game boats|Game rolling balls|Game letters|Game tools and weapons|Game sports|Game toys|Game music|Game town|Game land pieces|Game fighters|Game karts'],
  ['Game pieces in 2D', '2D game heroes|2D game enemies|2D game ground|2D game pick-ups|2D game level|2D game scenery|2D game shapes|2D game power-ups|2D game machines|2D game sound|2D game backdrops|Speech bubbles'],
  ['Learn a technique', '2D shapes|3D|Showpiece shapes|Perspective'],
  ['Science and school', 'Biology|Chemistry|Physics|Astronomy|Educational diagrams|Visual tools'],
  ['The world', 'Countries and flags|US states|Geography'],
  ['Letters and signs', 'Alphabets|Graffiti|Everyday signs|Arrows and shapes|Maths and numbers|Games and faces'],
  ['Slow and relaxing', 'Relaxing drawings|Hippy drawings|Psychedelic|Mandalas|Stained glass|Two lines|Three lines|Five lines|Ten strokes|Five strokes|Fifteen strokes|Twenty strokes'],
  ['Holidays and hearts', 'Christmas|Halloween|Holidays|Greeting cards|Hearts|Stars'],
  ['Just for fun', 'Funny|Funnier|Fun drawings|Surreal ink|Cartoon skulls|Fun things to draw|Stick comics|Illusions and mazes']
];
{
  const spot = new Map(INDEX.flatMap(([, L], i) => L.split('|').map((n, j) => [n, [i, j]]))), rows = INDEX.map(() => []); SHELF.forEach((t, i) => { const [a, j] = spot.get(t.name) || [INDEX.findIndex(r => r[0] === 'Learn a technique'), 99 + i]; rows[a].push([j, i, t]); });
  const entry = (k, n, c, img) => `<button data-t="${k}"><img src="${img}" alt="" loading="lazy" decoding="async"><b>${n}</b> <small>${c}</small></button>`, drawer = (n, L) => `<section class="drawer"><h3>${n}</h3><div class="row">${L}</div></section>`;
  $('tiles').innerHTML = '<div class="makers">' + entry('flower', 'Flower scene', 'Plant your own flowers', 'covers/flower-scene.webp') + entry('own', 'Make a scene', 'Put anything anywhere', 'covers/own-scene.webp') + entry('comic', 'Comic strip', 'With speech bubbles', 'covers/comic-strip.webp') + entry('card', 'Card maker', 'Write it, then print it', 'covers/card.webp') + entry('fav', 'Favorites', 'Everything with a heart', 'covers/favorites.webp') + entry('mix', 'Random scene', 'A new one every time', 'scene-cover.webp') + entry('mine', 'My pictures', 'Import your own', 'mine-cover.webp') + entry('any', 'Surprise me', 'Any one of them', 'built/cover-dragons-and-unicorns.svg') + '</div>' + rows.map((L, a) => drawer(INDEX[a][0], L.sort((p, q) => p[0] - q[0]).map(([, i, t]) => entry(i, t.name, t.n.toLocaleString('en-US'), 'built/' + t.cover)).join(''))).join('');
}
/* the last tile is the visitor's own: imported pictures and the ones in the folder my-pictures */
const MINE = SHELF.push({ name: 'My pictures', n: 0 }) - 1, FAV = SHELF.push({ name: 'Favorites', n: 0 }) - 1;
function lay() {
  const W = $('wall').clientWidth; if (!W) return; const gap = W < 700 ? 16 : 28, min = W < 700 ? 148 : 178, cols = Math.max(2, Math.floor((W + gap) / (min + gap))), w = (W - gap * (cols - 1)) / cols, th = Math.round(w), h = th + 72;
  if (w !== wall.w || cols !== wall.cols) { Object.assign(wall, { w, cols, th, h, gap }); wall.live.forEach(b => { b.job?.drop(); b.remove(); }); wall.live.clear(); } look();
}
let due = 0; const look = () => { if (!due) due = requestAnimationFrame(() => { due = 0; cards(); }); };
addEventListener('scroll', look, { passive: true }); addEventListener('resize', look);
function cards() {
  if ($('wall').hidden) return;   /* the Quick Gallery is showing instead */
  const { L, cols, w, h, gap, th } = wall, el = $('wall'); if (!w || !L.length) { wall.live.forEach(b => { b.job?.drop(); b.remove(); }); wall.live.clear(); el.style.height = 0; return; }
  const H = h + gap; el.style.height = `${Math.ceil(L.length / cols) * H - gap}px`; const top = -BIG.len(el.getBoundingClientRect().top), V = BIG.h, a = Math.max(0, Math.floor((top - V * .7) / H)) * cols, z = Math.min(L.length, Math.ceil((top + V * 1.8) / H) * cols), want = new Set(); wall.mid = (top + V / 2) / H;
  for (let i = a; i < z; i++) want.add(L[i].id); wall.live.forEach((b, id) => { if (!want.has(id) && b !== document.activeElement) { b.job?.drop(); b.remove(); wall.live.delete(id); } });
  const add = document.createDocumentFragment(); for (let i = a; i < z; i++) { const f = L[i]; let b = wall.live.get(f.id); if (!b) { b = card(f); wall.live.set(f.id, b); add.append(b); } b.row = Math.floor(i / cols); b.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(i % cols) * (w + gap)}px,${b.row * H}px);`; b.firstChild.style.height = `${th}px`; } el.append(add);
}
/* a picture of your own has to be turned into lines first, which takes about a second. It waits until the scrolling has settled, takes its turn with the other cards, and is dropped when it is scrolled away */
function slowly(f, ask, rank) {
  let gone = false, t; const p = new Promise((ok, no) => { t = setTimeout(() => { f.rank = rank; lines(f).then(() => gone ? new Promise(() => { }) : ask()).then(ok, no); }, f.data ? 0 : 180); });
  p.drop = () => { gone = true; clearTimeout(t); if (f.rank === rank) f.rank = null; if (!f.now && f.trace?.drop()) f.busy = f.trace = null; }; return p;
}
function card(f) {
  const b = document.createElement('button'), n = f.s.split(','); b.f = f; b.innerHTML = `<span class="cv"></span><b>${esc(f.n)}</b><small>${f.own ? f.url ? 'From the folder' : 'Imported by you' : f.k === 'animal' ? (m => m === 5 ? 'Five versions' : `${m} of its five versions`)(suits(f, $('level').value).length) : f.made ? 'Made by you' : `${n[0]} ${unit(f).toLowerCase()}${n[0] === '1' ? '' : 's'}, ${LEVEL[f.d[0]].toLowerCase()}`}</small><span class="heart" title="Favorite (F)"></span>`; b.className = (favs.has(f.id) ? 'fav ' : '') + (chosen.has(f.id) ? 'pick ' : '') + (keysOf(f).every(k => done.has(k)) ? 'ok ' : '') + (item && item.id === f.id ? 'open' : '');
  const had = wall.kept.get(f.id); if (had) { wall.kept.delete(f.id); wall.kept.set(f.id, had); b.firstChild.append(had); return b; }
  const k = BIG.small(), ask = async () => { if (f.mix?.placed) await whole(f); return small(); }, small = () => crew.ask({ job: 'thumb', r: refOf(f), w: Math.round(wall.w * k), h: Math.round(wall.th * k) }, () => Math.abs((b.row ?? 0) - wall.mid + .5)), job = b.job = f.own ? slowly(f, small, () => Math.abs((b.row ?? 0) - wall.mid + .5)) : f.mix?.placed ? Object.assign(ask(), { drop() { } }) : small();
  const was = lead; job.then(p => { b.job = null; if (was !== lead) return free(p); const c = canvas(p); b.firstChild.append(c); wall.kept.set(f.id, c); if (wall.kept.size > (Math.min(screen.width, screen.height) < 700 ? 60 : 140)) wall.kept.delete(wall.kept.keys().next().value); }, () => { b.job = null; }); return b;
}
/* capitals, accents and curly quotes make no difference */
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019`\u00b4]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ');
const words = f => f.q || (f.q = fold(`${f.n}  ${f.l}  ${G[f.g].s} ${SHELF[f.t].name}`)), bare = s => ` ${s.replace(/'s?\b/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
/* best matches first: the exact name or sign, then names that start with it, then whole words, then anything */
const score = (f, q, raw) => { if (f.k === 'symbol') { const [sign, , , ...also] = f.l.toLowerCase().split(/\s+/); if (sign === raw || (raw && [...raw].length === 1 && also.join('').includes(raw))) return sign === raw ? 0 : .5; } if (!words(f).includes(q)) return 9; const n = fold(f.n); if (n === q || (/^[a-z]{4,}$/.test(q) && f.l && fold(f.l).split(' ')[0] === q)) return 0; if ((' ' + n + ' ').includes(` ${q} `)) return 1; if (n.startsWith(q)) return 3; return n.includes(q) ? (n.includes(' ' + q) ? 4 : 5) : 6; };
/* and then the words one by one, in any order, one or many: "lions" finds Lion, "dog golden" finds Golden retriever dog */
const ODD = { men: 'man', women: 'woman', mice: 'mouse', geese: 'goose', feet: 'foot', teeth: 'tooth', children: 'child', people: 'person', knives: 'knife', trex: 'tyrannosaurus' },
  SAME = { jewellery: 'jewelry', donut: 'doughnut', doughnut: 'donut', airplane: 'aeroplane', aeroplane: 'airplane', plane: 'aeroplane', gray: 'grey', grey: 'gray', color: 'colour', colour: 'color', ladybug: 'ladybird', ladybird: 'ladybug', bunny: 'rabbit', kitty: 'kitten', santa: 'father christmas', autumn: 'fall', ladybugs: 'ladybird', donuts: 'doughnut', airplanes: 'aeroplane', bunnies: 'rabbit' }, one = w => [w, ...(SAME[w] ? [SAME[w]] : []), ...(ODD[w] ? [ODD[w]] : w.length > 3 && /[^su]s$/.test(w) ? [w.slice(0, -1), ...(/ies$/.test(w) ? [w.slice(0, -3) + 'y'] : []), ...(/ves$/.test(w) ? [w.slice(0, -3) + 'f', w.slice(0, -3) + 'fe'] : []), ...(/(ch|sh|x|s|z|o)es$/.test(w) ? [w.slice(0, -2)] : [])] : /(ss|x)es$/.test(w) ? [w.slice(0, -2)] : [])];
const loose = q => { const L = bare(q.replace(/\bt[ .-]{1,2}rex\b/, 'trex')).trim().split(' ').filter(Boolean).filter((w, i, A) => A.length === 1 || !/^(a|an|the|of|and|with|in|on)$/.test(w)).map(w => one(w).map(x => ` ${x} `)); const all = w => L.every(A => A.some(x => w.includes(x))); return f => { if (!L.length || !all(f.b || (f.b = bare(words(f))))) return 9; const n = bare(fold(f.n)); return L.length === 1 && L[0].includes(n) ? 2 : all(n) ? 4.5 : 8; }; };
let near = '';
/* the versions of an animal that are as difficult as asked. The limits are the ones in build.js */
const suits = (f, lv) => f.k !== 'animal' ? [0] : f.s.split(',').map((n, v) => [+n <= 8 ? 0 : +n <= 12 ? 1 : +n <= 16 ? 2 : 3, v]).filter(([d]) => lv === '' || d === +lv).map(([, v]) => v);
const from = () => [...favs].reverse().map(k => byId.get(k)).filter(Boolean);   /* the newest favorite first */
function filter() {
  const raw = $('q').value.trim().toLowerCase(), q = fold(raw).trim() || raw, lv = $('level').value, front = pack < 0 && !q && !lv; $('level').classList.toggle('set', !!lv); $('tiles').hidden = !front; $('choose').hidden = front && !choosing; $('back').hidden = pack < 0 && !q && !lv;
  let L = []; if (!front) { L = (pack === FAV ? from() : ITEMS).filter(f => (pack < 0 || pack === FAV || f.t === pack) && (!group || (pack === FAV ? SHELF[f.t].name : G[f.g].g) === group) && (!lv || f.d.includes(lv))); if (q) { const also = loose(q), tag = tagged(q); L.forEach(f => { f.z = score(f, q, raw); if (f.z > 4) f.z = Math.min(f.z, also(f)); f.z = Math.min(f.z, tag(f)); }); const All = L, found = () => All.filter(f => f.z < 9), only = w => { const s = loose(w); All.forEach(f => f.z = s(f)); return found(); }; L = found(); near = '';
    /* nothing has all of these words: "lady bug" may be ladybug, and for "red rose" a rose is the next best thing */
    if (!L.length && /\S\s+\S/.test(q)) { const one1 = q.replace(/\s+/g, ''); L = only(one1); if (L.length) near = one1; else { for (const w of q.split(/\s+/)) if (w.length > 2) { const F = only(w); if (F.length && (!near || F.length < L.length)) { L = F; near = w; } } if (near) L = only(near); } }
    L.sort((a, b) => a.z - b.z || a.n.length - b.n.length); } else near = ''; }
  wall.L = L; wall.live.forEach(b => { b.job?.drop(); b.remove(); }); wall.live.clear(); empty(!front && !L.length && !!ITEMS.length, q, lv); const n = L.reduce((a, f) => a + suits(f, lv).length, 0);
  $('pick').textContent = pack >= 0 ? SHELF[pack].name : q ? `Found for “${$('q').value.trim()}”` : lv ? `${LEVEL[lv]} drawings` : 'All the drawings';
  const ok = L.reduce((a, f) => a + suits(f, lv).filter(v => done.has(keyOf(f, v))).length, 0); $('prog').textContent = front ? '' : near && near !== q.replace(/\s+/g, '') ? `Nothing has all of those words. Here ${n === 1 ? 'is' : 'are'} ${n.toLocaleString('en-US')} for “${near}”` : !G.length ? 'Getting the list of drawings…' : `${n.toLocaleString('en-US')} drawing${n === 1 ? '' : 's'}${ok ? `, ${ok} finished` : ''}`; quick.show(front, L, q, lv); lay();
}
/* nothing to show: say why, and offer the way out */
function empty(on, q, lv) {
  const N = $('none'); N.hidden = !on; if (!on) return; const typed = $('q').value.trim(), at = pack >= 0 ? SHELF[pack].name : '', part = group && G.find(g => g.t === pack && g.g === group)?.s; N.innerHTML = '<p></p>'; const add = (s, f) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = s; b.onclick = f; N.append(b); };
  N.firstChild.textContent = !q && !lv && pack === FAV ? 'No favorites yet. Press the heart on any drawing, and you find it here again.' : !q && pack === MINE ? 'No pictures here yet. Import one and Harmony works out how to draw it, line by line.' : `${lv ? `No “${LEVEL[lv].toLowerCase()}” drawings` : 'No drawings'}${q ? ` called “${typed}”` : ''}${part ? ` in ${at}, ${part}` : at ? ` in ${at}` : ''}. ${q ? 'Try one short word, like “cat”.' : ''}`;
  if (!q && !lv && pack === FAV) add('Find something to draw', () => enter(-1)); if (!q && !lv && pack === MINE) add('Import a picture', () => $('file').click()); if (part) add(`Look in all of ${at}`, () => { group = ''; subs(); filter(); }); if (q && pack >= 0) add('Search every category instead', () => { pack = -1; group = ''; subs(); filter(); }); if (lv) add('Show any difficulty', () => { $('level').value = ''; filter(); }); if (q) add('Clear the search', () => { $('q').value = ''; filter(); $('q').focus(); });
}
/* the buttons for the sub-categories, and what the search box says it searches */
function subs() {
  const t = pack, L = t < 0 ? [] : G.filter(g => g.t === t); $('q').placeholder = t < 0 ? 'Search, like lion' : `Search ${SHELF[t].name.toLowerCase()}`;
  $('groups').innerHTML = t === FAV ? (N => N.length > 1 ? ['', ...N].map(n => `<button class="btn" data-g="${esc(n)}" aria-pressed="${n === group}">${esc(n || 'All')}</button>`).join('') : '')([...new Set(from().map(f => SHELF[f.t].name))].sort()) : t === MINE ? '<button class="btn main" data-g="+">Import image</button>' : L.length > 1 ? [['', 'All'], ...L.map(g => [g.g, g.s])].map(([g, s]) => `<button class="btn" data-g="${esc(g)}" aria-pressed="${g === group}">${esc(s)}</button>`).join('') : '';
}
const picked = () => pack >= 0 || !!$('q').value.trim() || !!$('level').value;   /* the gallery shows a choice, not the front page */
function enter(t) {
  clearTimeout(typing);
  pack = t; group = ''; $('q').value = ''; subs(); filter(); toGallery(); $('pick').focus({ preventScroll: true });
}
$('tiles').onclick = e => { const b = e.target.closest('button'); if (!b) return; /^(flower|own|comic|card)$/.test(b.dataset.t) ? studio(b.dataset.t === 'own' ? 'any' : b.dataset.t) : b.dataset.t === 'fav' ? enter(FAV) : b.dataset.t === 'any' ? surprise() : b.dataset.t === 'mix' ? scenery() : b.dataset.t === 'mine' ? enter(MINE) : enter(+b.dataset.t); };
$('groups').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g === '+') return $('file').click(); group = b.dataset.g; [...$('groups').children].forEach(x => x.setAttribute('aria-pressed', x === b)); filter(); };
$('back').onclick = () => { $('level').value = ''; enter(-1); }; let typing = 0; const sift = () => { clearTimeout(typing); filter(); const g = $('find').getBoundingClientRect().top; if (g < 4) toGallery(); }; $('level').onchange = sift; $('q').oninput = () => { clearTimeout(typing); typing = setTimeout(sift, 120); };
$('wall').onclick = e => { const b = e.target.closest('button'); if (b && e.target.closest('.heart')) return love(b.f); if (b && choosing) return pickOne(b.f); if (b) { const V = suits(b.f, $('level').value), v = V.find(v => !done.has(keyOf(b.f, v))); ctx = nowList(); open(b.f, v ?? V[0] ?? 0); } };
/* the list in the gallery that a drawing is opened from. A whole category needs no list of its own */
const nowList = () => pack >= 0 && pack !== FAV && !group && !$('q').value.trim() && !$('level').value ? null : { name: group && pack >= 0 && pack !== FAV ? G.find(g => g.t === pack && g.g === group)?.s || SHELF[pack].name : $('pick').textContent, L: wall.L.slice() };
/* the switch between graphite and color. There is one beside the drawing, one above the gallery and one in the maker, and they always say the same */
const tones = [], toneChoice = (s, then) => { s.innerHTML = '<option value="graphite">Graphite</option><option value="color">Color</option>'; UI.choice(s); tones.push([s, then]); s.value = lead ? 'graphite' : 'color'; s.onchange = () => setTone(s.value); };
const sayTone = () => { document.documentElement.classList.toggle('lead', lead); $('colour').textContent = lead ? 'Show the shading' : 'Show the colors'; for (const [s] of tones) s.value = lead ? 'graphite' : 'color'; };
/* pointing at a picture in graphite brings out its colors: the same picture in color is laid over it for as long as the pointer, or the keyboard, stays there */
const hues = new Map();
function hueOn(root, sel, job, find = b => [...b.querySelectorAll('canvas')].find(c => !c.classList.contains('hue'))) {
  const warm = b => {
    const base = find(b); if (!lead || b.hue || !base) return; const me = b.hue = { base };
    me.t = setTimeout(async () => { try { const [key, ask] = job(b, base), k = `${key} ${base.width}`; let c = hues.get(k); if (!c) { c = canvas(await ask()); hues.set(k, c); if (hues.size > 40) hues.delete(hues.keys().next().value); }
      if (b.hue !== me || !base.isConnected) return; const s = getComputedStyle(base); c.className = 'hue'; c.style.cssText = `left:${base.offsetLeft}px;top:${base.offsetTop}px;width:${base.offsetWidth}px;height:${base.offsetHeight}px;object-fit:${s.objectFit}`; me.c = c; base.after(c); c.offsetWidth; c.classList.add('in'); base.classList.add('under'); } catch { } }, 80);
  }, cool = b => { const me = b.hue; if (!me) return; b.hue = null; clearTimeout(me.t); me.base.classList.remove('under'); if (me.c) { me.c.classList.remove('in'); setTimeout(() => { if (!me.c.classList.contains('in')) me.c.remove(); }, 260); } };
  const at = e => { const b = e.target.closest?.(sel); return b && root.contains(b) ? b : null; };
  root.addEventListener('pointerover', e => { const b = e.pointerType !== 'touch' && at(e); if (b) warm(b); }); root.addEventListener('pointerout', e => { const b = at(e); if (b && !b.contains(e.relatedTarget)) cool(b); });
  root.addEventListener('focusin', e => { const b = e.target.matches(':focus-visible') && at(e); if (b) warm(b); }); root.addEventListener('focusout', e => { const b = at(e); if (b) cool(b); });
}
const inColor = (f, v, c) => async () => { if (f.own) await lines(f); if (f.mix?.placed) await whole(f); return crew.ask({ job: 'thumb', r: refOf(f, v), w: c.width, h: c.height, lead: false }, () => -5e8); };
hueOn($('wall'), 'button', (b, c) => [b.f.id, inColor(b.f, undefined, c)]); hueOn($('vlist'), 'button', (b, c) => [`${item.id}/${b.dataset.v}`, inColor(item, +b.dataset.v, c)]);
hueOn($('quick'), '.qc,.qjump button', (b, c) => { const f = b.f || b.querySelector('[data-i]').f; return [f.id, inColor(f, undefined, c)]; }); hueOn($('more'), '.nextup button', (b, c) => [`${b.f.id}/${b.v}`, inColor(b.f, b.v, c)]);
/* the last of the steps under the drawing is the finished picture */
hueOn($('reel'), 'button:last-child', (b, c) => [`strip ${keyOf(item, view)}`, () => crew.ask({ ...$('reel').job, n: undefined, lead: false }, () => -5e8)], () => $('reel').querySelector('canvas:not(.hue)'));
/* the drawing itself: a mouse only has to rest on it, a finger has to stay on it */
{ const P = $('paper'), S = $('stage'); let t = 0; const off = () => { clearTimeout(t); S.classList.remove('peek'); }; P.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') S.classList.add('peek'); }); P.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !opt.trace) { clearTimeout(t); t = setTimeout(() => S.classList.add('peek'), 220); } }); for (const n of ['pointerleave', 'pointercancel']) P.addEventListener(n, off); P.addEventListener('pointerup', e => { if (e.pointerType === 'touch') off(); }); P.addEventListener('contextmenu', e => { if (S.classList.contains('peek') && lead && e.pointerType === 'touch') e.preventDefault(); }); }
{ const F = $('flipLive'); let t = 0; const set = v => { clearTimeout(t); t = setTimeout(() => flip.hue(v), v ? 140 : 60); }; F.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') set(true); }); F.addEventListener('pointerleave', () => set(false)); }
function setTone(v) {
  if (lead === (v !== 'color')) return; lead = v !== 'color'; store.set('tone', lead ? 'graphite' : 'color'); sayTone(); setHue(hue, !item?.c || item.c === 'x');
  bloom.stop(); wall.kept.clear(); quick.forget(); shelves.forget(); filter(); flip.again(); if (draw) { reel(turn); versions(true); } for (const [, then] of tones) then?.();
}
toneChoice($('tone')); toneChoice($('toneG')); sayTone();
let hoping = false; const surprise = async () => { if (!G.length) { if (hoping) return; hoping = true; told('Getting the list of drawings…'); await listed; hoping = false; told(''); } const L = (wall.L.length > 1 && !$('wall').hidden && place.now === 'gallery' ? wall.L : ITEMS).filter(f => f !== item && !f.own && !f.made); if (!L.length) return; /* pick a pack first, so the big alphabets do not take over */ const T = [...new Set(L.map(f => f.t))], t = T[Math.floor(Math.random() * T.length)], P = L.filter(f => f.t === t), f = P[Math.floor(Math.random() * P.length)]; open(f, f.k === 'animal' ? Math.floor(Math.random() * 5) : 0); };
$('lucky').onclick = surprise; $('askForm').onsubmit = e => { e.preventDefault(); const s = $('askQ').value.trim(); $('askQ').blur(); $('askQ').value = ''; quick.set(false); pack = -1; group = ''; $('level').value = ''; $('q').value = s; subs(); filter(); toGallery(); }; document.querySelector('.browse').onclick = e => { e.preventDefault(); quick.set(false); if (picked()) { $('level').value = ''; enter(-1); } toGallery(); };

/* ---------- scenes: things that belong together, on a background that suits them ---------- */
const mixer = (() => { let p; return () => p || (p = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'scene.js'; const come = s.onload = () => { $('theme').innerHTML = '<option value="">Any theme</option>' + SCENE.themes.map(t => `<option value="${t.id}">${t.name}</option>`).join(''); $('theme').value = item?.mix?.wish || ''; ok(SCENE); }; s.onerror = () => { p = null; s.remove(); no(Error('scene.js did not load')); }; typeof SCENE === 'object' ? come() : document.head.append(s); })); })();
const mixed = (id, seed, wish) => { const m = SCENE.pick(id, seed, ITEMS); return m && Object.assign(m, { wish }) && { n: `${m.name} scene`, l: '', s: '', d: '2', c: m.back.own ? { sea: 'm', space: 's', spooky: 't', kitchen: 'f', room: '5', party: '0', stage: 'v', shop: '6', xmas: '2' }[m.back.own] : byId.get(m.back.id)?.c || 'c', id: `mix-${id}-${seed}`, p: 'mix', k: 'flower', mix: m }; };
async function scenery(wish = '') { if (scenery.busy) return; scenery.busy = true; try { const S = await mixer(); await listed; const L = S.themes.filter(t => t.id !== item?.mix?.theme), id = wish || L[Math.floor(Math.random() * L.length)].id, f = mixed(id, 1 + Math.floor(Math.random() * 99999), wish); if (f) open(f); } catch (e) { console.warn(e); told(OFFLINE); } finally { scenery.busy = false; } }
$('again').onclick = () => scenery($('theme').value); $('theme').onchange = e => scenery(e.target.value);

/* ---------- pictures put together by hand: flower scenes, scenes, comic strips and cards (arrange.js), and printing and saving (export.js) ---------- */
let made = [].concat(store.get('made', [])).filter(f => f && f.mix && typeof f.id === 'string' && Array.isArray(f.mix.cast));
const baseOf = id => id.replace(/^(arr-[a-z0-9]+)-\d+$/, '$1'), slim = f => f.mix?.placed ? { ...f, mix: { ...f.mix, cast: f.mix.cast.map(({ d, ...c }) => c) } } : f, bareItem = f => { const { t, g, q, b, z, made, w, ...o } = slim(f); return o; };   /* your own pictures are kept once, not once more in every scene */
/* the lines of your own pictures are worked out again when a scene with them is opened */
const whole = async f => { for (const c of f.mix.cast) if (c.p === 'mine' && !c.d) { await (/^mine/.test(c.id) ? mineKept : mineReady); await listed; const o = byId.get(c.id); if (o) { await lines(o).catch(() => { }); c.d = o.data; } } };
const shelveMade = f => { if (!G.length || byId.has(f.id)) return; f.t = MINE; f.g = G.findIndex(g => g.t === MINE); f.made = true; f.q = f.b = null; ITEMS.unshift(f); byId.set(f.id, f); if (picked()) again(); }, unshelve = f => { const i = ITEMS.indexOf(f); if (i >= 0) ITEMS.splice(i, 1); byId.delete(f.id); wall.kept.delete(f.id); };
/* a finished picture goes to "My pictures". When it is changed it takes the place of the older one, and keeps its heart */
function remember(f) { const old = made.filter(m => m.id !== f.id && f.mix.placed && baseOf(m.id) === baseOf(f.id)); old.forEach(m => { unshelve(byId.get(m.id) || m); if (favs.delete(m.id)) favs.add(f.id); }); if (old.length) store.set('favs', [...favs]); made = [f, ...made.filter(m => m.id !== f.id && !old.includes(m))]; while (made.length > 60) { const i = made.findLastIndex ? made.findLastIndex(m => !favs.has(m.id)) : made.length - 1; if (i < 1) break; unshelve(byId.get(made[i].id) || made[i]); made.splice(i, 1); } store.set('made', made.map(bareItem)); shelveMade(f); }
function seek(L, text) { const raw = text.trim().toLowerCase(), q = fold(raw).trim() || raw, also = loose(q), tag = tagged(q); return L.map(f => { let z = score(f, q, raw); if (z > 4) z = Math.min(z, also(f)); return [Math.min(z, tag(f)), f]; }).filter(p => p[0] < 9).sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length).map(p => p[1]); }
async function exporter(f, v = 0) { try { await extra('export.js'); if (f.own) await lines(f); if (f.mix?.placed) await whole(f); const d = item && f.id === item.id && v === view && draw ? draw : await crew.ask({ job: 'drawing', r: refOf(f, v) }, () => -1e9, true); stop(); await EXPORT.open(kit, f, v, d); } catch (e) { console.warn(e); told(OFFLINE); } }
const menu = document.querySelector('script[data-game]')?.dataset, kit = { esc, store, crew, free, canvas: b => canvas(b), refOf, calm, favs, chosen, byId, SHELF, INDEX, MINE, G: () => G, ITEMS: () => ITEMS.filter(f => !f.made), lines: f => lines(f), get listed() { return listed; }, seek, told: s => told(s), open(f) { remember(f); open(f); }, exporter, shut() { document.querySelector('main').inert = false; if (menu) menu.esc = '1'; }, get lead() { return lead; }, hueOn, inColor, toneChoice: (s, then) => toneChoice(s, then) };
/* the maker lies over the page like a second sheet. Esc closes it, so meanwhile Esc does not open the menu */
async function studio(mode, o = {}) { if (studio.busy) return; studio.busy = true; const slow = setTimeout(() => told('Getting the paper ready\u2026'), 400); try { await Promise.all([mixer(), extra('arrange.js')]); stop(); away = false; mode = mode || store.get('studio', 'any'); store.set('studio', mode); document.querySelector('main').inert = true; if (menu) menu.esc = ''; clearTimeout(slow); told(''); await ARRANGE.open(kit, mode, o); } catch (e) { console.warn(e); kit.shut(); told(OFFLINE); } finally { clearTimeout(slow); studio.busy = false; } }
$('make').onclick = () => studio('any'); $('plant').onclick = () => studio('flower'); $('strips').onclick = () => studio('comic'); $('cards').onclick = () => studio('card'); $('loved').onclick = () => enter(FAV); $('fav').onclick = () => item && love(item); $('put').onclick = () => item && studio(null, { put: [item] }); $('keep').onclick = () => item && draw && exporter(item, view);
$('rework').onclick = () => studio(item.mix.theme, { again: baseOf(item.id).slice(4) }); $('alive').onclick = () => studio(item.mix.theme, { again: baseOf(item.id).slice(4), live: true });
$('unmake').onclick = async () => { const f = item; made = made.filter(m => m.id !== f.id); store.set('made', made.map(bareItem)); if (favs.delete(f.id)) store.set('favs', [...favs]); unshelve(byId.get(f.id) || f); try { await Promise.all([mixer(), extra('arrange.js')]); ARRANGE.forget(kit, baseOf(f.id).slice(4)); } catch { } if (picked()) { subs(); filter(); } const n = made.map(m => byId.get(m.id)).find(Boolean); n ? open(n) : open(byId.get(FIRST.id) || ITEMS[0], FIRST.v || 0); };
/* choose several in the gallery, then make something with all of them */
let choosing = false; const pickOne = f => { if (f.made) return told('A finished picture can not go into another one.'); chosen.has(f.id) ? chosen.delete(f.id) : chosen.size < 40 ? chosen.add(f.id) : told('Forty is the most for one picture.'); wall.live.get(f.id)?.classList.toggle('pick', chosen.has(f.id)); bar(); }, bar = () => { $('tray').hidden = !choosing; document.body.classList.toggle('choosing', choosing); $('choose').setAttribute('aria-pressed', choosing); $('many').textContent = chosen.size ? `${chosen.size} chosen` : 'Tap the drawings you want'; $('tray').querySelectorAll('[data-m],#loveAll').forEach(b => b.disabled = !chosen.size); }, choose = on => { choosing = on; if (!on) { chosen.clear(); wall.live.forEach(b => b.classList.remove('pick')); } bar(); if (!picked()) filter(); };
$('choose').onclick = () => choose(!choosing); $('unpick').onclick = () => choose(false); $('loveAll').onclick = () => { for (const id of chosen) if (!favs.has(id)) { const f = byId.get(id); if (f) love(f); } told('They are in your favorites.'); choose(false); }; $('tray').onclick = async e => { const m = e.target.closest('[data-m]'); if (!m || !chosen.size) return; const put = [...chosen].map(id => byId.get(id)).filter(Boolean); await studio(m.dataset.m, { put }); choose(false); };

/* ---------- five more words for every drawing. They are a file of their own, fetched when somebody searches or a drawing has been open for a moment ---------- */
let tags = null; const tagsNow = () => extra('built/keywords.js').catch(() => { }); window.KEYWORDS = (W, codes) => { const at = c => c > 92 ? c - 36 : c - 35; /* two signs for every word */ listed.then(() => { let i = 0; const T = new Map(); for (const f of ITEMS) if (!f.own && !f.made) { const o = []; for (let k = 0; k < 5; k++) { const p = (i * 5 + k) * 2; o.push(W[at(codes.charCodeAt(p)) * 91 + at(codes.charCodeAt(p + 1))]); } T.set(f.id, o); i++; } tags = T; if (item) hints(item); if ($('q').value.trim()) again(); }); };
const wordsOf = f => f.tags || tags?.get(f.id) || [], tagged = q => { const L = bare(q).trim().split(' ').filter(Boolean).map(one); return f => { const T = L.length ? wordsOf(f) : []; if (!T.length) return 9; if (T.includes(q)) return 5.5; /* one of its five words, letter for letter */ const all = f.j || (f.j = ` ${T.join('  ')} ${bare(words(f))} `); return L.every(A => A.some(x => all.includes(` ${x} `))) ? 7.5 : 9; }; };
const hints = f => { const T = wordsOf(f), H = $('tags'); H.hidden = !T.length; H.innerHTML = T.length ? 'More like this: ' + T.map(w => `<button class="btn">${esc(w)}</button>`).join(' ') : ''; if (!tags && !f.own && !f.made) { clearTimeout(hints.t); hints.t = setTimeout(tagsNow, 2500); } }; $('tags').onclick = e => { const b = e.target.closest('button'); if (!b) return; pack = -1; group = ''; $('level').value = ''; options.shut(); $('q').value = b.textContent; subs(); filter(); toGallery(); };
$('q').addEventListener('focus', tagsNow);

/* ---------- the flipbook at the top. The moving picture shows a page of every kind; this flips through every single drawing, live ---------- */
const FLIPSAY = `Every one of the ${TOTAL.toLocaleString('en-US')} drawings, or just one category.`; $('flipSay').textContent = FLIPSAY;
const flip = (() => {
  let over = false, P = [], at = 0, on = false, held = false, desk = null, X = null, born = 0, raf = 0, air = [], shown = null, blank = false, opening = false, dirty = true, seen = true, bin = [], S = 0; const sharp = () => Math.min(4, Math.max(1.5, ($('book').clientWidth || 640) * BIG.small() / FLIP.W)), pics = new Map();
  /* old pages give their memory back as soon as they are neither on the book nor in the air */
  const sweep = () => { bin = bin.filter(im => { if (im === shown || air.some(a => a.im === im)) return true; free(im); return false; }); }, toss = q => { q.gone = true; if (q.im === null) q.job.drop?.(); else if (q.im) bin.push(q.im); }, tossAll = () => { pics.forEach(toss); pics.clear(); };
  const label = i => { const [f, v] = P[i]; return f.n; };
  const get = i => { let q = pics.get(i); if (q) return q; const [f, v] = P[i], wide = f.k === 'animal' || f.k === 'scene'; q = { im: null }; const px = Math.round(Math.min(2.5, Math.max(1, S / 1.5)) * 100); q.job = crew.ask({ job: 'thumb', r: refOf(f, v), w: px * (wide ? 5 : 4), h: px * (wide ? 4 : 5), lead: lead && !over }, () => -5e6 + Math.max(0, i - at)); q.job.then(im => { if (q.gone) free(im); else q.im = im; }, () => q.im = false); pics.set(i, q); return q; };
  const ahead = () => { for (let i = at; i < Math.min(P.length, at + 14); i++) get(i); for (const [i, q] of pics) if (i < at - 4 || i > at + 16) { toss(q); pics.delete(i); } sweep(); };
  const paintBook = now => { X.setTransform(S, 0, 0, S, 0, 0); X.drawImage(desk, 0, 0, FLIP.W, FLIP.H); FLIP.book(X, shown, air.map(a => [a.im, Math.min(1, (now - a.t) / a.d)]), at / Math.max(1, P.length - 1)); };
  const tell = () => { $('flipName').textContent = label(at); $('flipSay').textContent = `Page ${(at + 1).toLocaleString('en-US')} of ${P.length.toLocaleString('en-US')}${$('flipCat').value === '' ? '' : `, ${SHELF[+$('flipCat').value].name}`}`; $('flipAt').value = at; $('flipAt').setAttribute('aria-valuetext', label(at)); };
  /* the book is painted only when something on it moves, and never while it is off the screen. When nothing can change the loop stops */
  const run = () => { if (on && seen && !raf) raf = requestAnimationFrame(tick); }, stir = () => { dirty = true; run(); };
  const tick = now => {
    raf = 0; if (!on || !seen) return; const gap = FLIPGAP[+$('flipSpeed').value - 1], flying = air.length; air = air.filter(a => now - a.t < a.d); if (air.length !== flying) dirty = true;
    if (!held && !document.hidden && now - born >= gap) { const n = shown === null && !blank ? at : at + 1, q = P[n] && get(n);   /* a page that did not load is turned over like any other */
      if (!q) { held = true; $('flipPause').textContent = 'Play'; } else if (q.im !== null) { if (shown) air.push({ im: shown, t: now, d: Math.max(230, gap * 1.7) }); at = n; shown = q.im || null; blank = !shown; born = now; dirty = true; tell(); ahead(); } }
    if (dirty || air.length) { dirty = false; paintBook(now); } if (!held || air.length) run();
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(L => { seen = L[L.length - 1].isIntersecting; if (seen) stir(); }).observe($('flipLive'));
  const jump = async i => { at = Math.max(0, Math.min(P.length - 1, i)); air = []; tell(); ahead(); const me = at, q = get(at); await q.job.catch(() => { }); if (me === at && on && !q.gone) { shown = q.im || null; blank = !shown; born = performance.now(); sweep(); stir(); } };
  /* the pages of the book: everything, one category, or one sub-category */
  const fill = () => { const c = $('flipCat').value, s = $('flipSub').value; P = ITEMS.filter(f => !f.own && !f.made && (c === '' || f.t === +c) && (c === '' || s === '' || f.g === +s)).map((f, i) => [f, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).flatMap(([f]) => f.k === 'animal' ? [0, 1, 2, 3, 4].map(v => [f, v]) : [[f, 0]]); at = Math.min(at, P.length - 1); $('flipAt').max = P.length - 1; };
  return {
    async pick() { await listed; at = 0; if (!on) return this.open(); tossAll(); shown = null; blank = false; air = []; sweep(); fill(); this.hold(false); await jump(0); },
    async open() {
      if (on || opening) return; opening = true; const b = $('flipGo'); b.disabled = true; try { await Promise.all([listed, extra('flipbook.js')]); } catch (e) { console.warn(e); told(OFFLINE); return; } finally { b.disabled = false; opening = false; }
      /* in the order of the gallery, every version of every drawing */
      fill();
      $('flipGif').parentElement.hidden = true; $('flipLive').hidden = false;   /* first the size it has on the page, then as many dots as that needs */
      if (!desk || Math.abs(sharp() - S) > .2) { S = sharp(); desk = document.createElement('canvas'); desk.width = Math.round(FLIP.W * S); desk.height = Math.round(FLIP.H * S); const d = desk.getContext('2d'); d.scale(S, S); FLIP.desk(d); const c = $('flipLive'); c.width = desk.width; c.height = desk.height; X = c.getContext('2d'); }
      $('flipBtns').hidden = true; $('flipCtl').hidden = false; on = true; held = calm.matches; $('flipPause').textContent = held ? 'Play' : 'Pause'; shown = null; blank = false; paintBook(0); seen = true; $('flipPause').focus({ preventScroll: true }); stir(); jump(at);
    },
    /* while somebody points at the book its pages are in color */
    hue(v) { if (over === v) return; over = v; if (lead) this.again(); },
    again() { if (!on) return; tossAll(); air = []; sweep(); jump(at); },
    shut() { on = false; cancelAnimationFrame(raf); raf = 0; tossAll(); air = []; shown = null; blank = false; sweep(); $('flipGif').parentElement.hidden = false; $('flipLive').hidden = true; $('flipBtns').hidden = false; $('flipCtl').hidden = true; $('flipName').textContent = 'The flipbook'; $('flipSay').textContent = FLIPSAY; $('flipGo').focus({ preventScroll: true }); },
    hold(v = !held) { held = v; $('flipPause').textContent = held ? 'Play' : 'Pause'; born = 0; if (!held && at > 0 && at >= P.length - 1) jump(0); /* played to the end: start again from the front */ stir(); }, jump, here: () => P[at]
  };
})();
SHELF.forEach((t, i) => { if (i !== MINE && i !== FAV) $('flipCat').add(new Option(`${t.name} (${t.n.toLocaleString('en-US')})`, i)); });
$('flipCat').onchange = async e => { await listed; const c = e.target.value, S = $('flipSub'), L = c === '' ? [] : G.map((g, i) => [g, i]).filter(([g]) => g.t === +c); S.innerHTML = ''; S.add(new Option('All of them', '')); L.forEach(([g, i]) => S.add(new Option(g.s, i))); S.hidden = L.length < 2; flip.pick(); }; $('flipSub').onchange = () => flip.pick();
$('flipGo').onclick = $('flipGif').onclick = () => flip.open(); $('flipShut').onclick = () => flip.shut(); $('flipPause').onclick = () => flip.hold(); $('flipLive').onclick = () => flip.hold(); $('flipAt').oninput = e => flip.jump(+e.target.value);
$('flipDraw').onclick = () => { const [f, v] = flip.here(); flip.hold(true); ctx = null; open(f, v); };

const find = key => { key = mend(key || ''); const mx = /^mix-([a-z]+)-(\d{1,6})$/.exec(key || ''); if (mx && typeof SCENE === 'object') { const f = mixed(mx[1], +mx[2], ''); return f && [f, 0]; } let f = byId.get(key); if (f) return [f, 0]; const m = /^(.+)-([1-5])$/.exec(key || ''); f = m && byId.get(m[1]); return f && f.k === 'animal' ? [f, m[2] - 1] : null; };
const setHash = key => { try { if (location.hash !== '#' + key) history.replaceState(history.state, '', key ? '#' + key : location.pathname + location.search); } catch { } };   /* Safari refuses more than 100 changes in 30 seconds */
/* ---------- the screens. 'view' is one drawing and never scrolls; 'gallery' is the flipbook and every drawing. The browser's own Back button goes from one to the other ---------- */
const place = { now: '', at: {}, go(m, hash, push = true) {
  const was = this.now; if (was === m) { if (hash !== undefined) setHash(hash); return; } if (was) this.at[was] = scrollY; if (push && was) try { history.pushState({ m }, '', hash ? '#' + hash : location.pathname + location.search); } catch { } else if (hash !== undefined) setHash(hash);
  this.now = m; document.documentElement.dataset.mode = m; this.credit?.(); if (m !== 'view') { stop(); away = false; tool.away(); } $('resume').hidden = !(m === 'gallery' && item); scrollTo(0, m === 'view' ? 0 : this.at[m] || 0); if (m === 'home') home(); else if (m === 'view') { scrub(); if (draw) frame(); fit(); } else { lay(); look(); }
} };
/* ---------- the opening screen: two sketchbooks ---------- */
const book = (b, then) => { if (b.classList.contains('open')) return; b.classList.add('open'); setTimeout(() => { then(); setTimeout(() => b.classList.remove('open'), 400); }, calm.matches ? 0 : 400); };
$('bookD').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); book(e.currentTarget, () => { place.go('view', item ? keyOf(item, view) : ''); if (!item) start(null, true); }); };
$('bookL').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const to = e.currentTarget.href; book(e.currentTarget, () => location.assign(to)); }; addEventListener('pageshow', () => document.querySelectorAll('.book.open').forEach(b => b.classList.remove('open')));
const home = () => { for (const s of document.querySelectorAll('.book .wire')) UI.wire(s, s.clientWidth, 15, 15); const q = store.get('tech', {}), n = [].concat(q.done || []).length, d = item?.n || store.get('lastref', null)?.n; if (n) $('saysL').textContent = `You have done ${n}`; if (typeof d === 'string' && d) $('saysD').textContent = `You were drawing “${d}”`; };
$('homeBtn').onclick = e => { e.preventDefault(); place.go('home', ''); }; addEventListener('resize', () => place.now === 'home' && home());
const toGallery = (keep = false) => { place.go('gallery', 'gallery'); if (!keep) $('gallery').scrollIntoView(); };
$('resume').onclick = () => item && place.go('view', keyOf(item, view));
addEventListener('popstate', e => { const h = location.hash; if (!h && e.state?.m === 'view' && item) place.go('view', undefined, false); else if (h === '#gallery') place.go('gallery', undefined, false); else if (!h) place.go('home', undefined, false); else if (item && h === '#' + keyOf(item, view)) place.go('view', undefined, false); });
function open(f, v = 0) { const key = keyOf(f, v); place.go('view', key); setHash(key); load(f, v, 1, true); }
/* ---------- the drawing before and after this one, in the order of the gallery. A drawing opened from a search, the favorites or a small group goes on through that list; every other one goes on through its category, and then into the next category ---------- */
let ctx = null; const ORDER = INDEX.flatMap(([, L]) => L.split('|')).map(n => SHELF.findIndex(t => t.name === n)).filter(t => t >= 0); SHELF.forEach((t, i) => { if (!ORDER.includes(i) && i !== FAV) ORDER.push(i); });
const row = t => t === FAV ? from() : ITEMS.filter(f => f.t === t), listOf = () => { if (ctx && item && ctx.L.some(f => f.id === item.id)) return ctx; const me = item && byId.get(item.id); return me ? { name: SHELF[me.t].name, t: me.t, L: row(me.t) } : null; };
const best = f => { const V = suits(f, ''), v = V.find(v => !done.has(keyOf(f, v))); return v ?? 0; };
async function beside(d) { if (!item) return; await listed; let q = listOf(); if (!q) return; const i = q.L.findIndex(f => f.id === item.id); let j = i + d; if (q.t >= 0 && (j < 0 || j >= q.L.length)) { let k = ORDER.indexOf(q.t), L; do { k = (k + d + ORDER.length) % ORDER.length; L = row(ORDER[k]); } while (!L.length); return open(d > 0 ? L[0] : L[L.length - 1], 0); } j = (j + q.L.length) % q.L.length; if (q.L[j]) open(q.L[j], best(q.L[j])); }
$('prevD').onclick = () => beside(-1); $('nextD').onclick = () => beside(1);
const whereAmI = () => { if (!item) return; const q = G.length ? listOf() : null, i = q ? q.L.findIndex(f => f.id === item.id) : -1; $('hereName').textContent = item.n; $('hereIn').textContent = q ? `${q.name}, ${(i + 1).toLocaleString('en-US')} of ${q.L.length.toLocaleString('en-US')}` : ''; for (const k of ['prevD', 'nextD']) $(k).disabled = !!q && q.L.length < 2 && !(q.t >= 0); };
addEventListener('hashchange', async () => { if (!item && !draw && location.hash.length > 1 && !/^#(gallery|quick-gallery)$/.test(location.hash)) { place.go('view', undefined, false); return start(null, true); } if (/^#mix-/.test(location.hash)) { try { await mixer(); } catch { return told(OFFLINE); } } if (/^#(mine|pic)-/.test(location.hash)) await mineReady; await listed; for (let i = 0; !item && i < 200; i++) await new Promise(ok => setTimeout(ok, 50)); /* the first drawing is still on its way */ const r = find(location.hash.slice(1)); if (!r || !item) return; if (keyOf(...r) !== keyOf(item, view)) { ctx = null; load(...r, 1, true); } place.go('view', undefined, false); });

/* ---------- your own pictures: turned into lines on this device, and never sent anywhere ---------- */
const OFFLINE = 'That part did not load. Check your internet connection and try again.', SORRY = 'That file could not be opened. Try saving it as a JPG or PNG.', NOTHING = 'There is nothing to draw in that picture. Try one with clear shapes or lines.', why = e => /nothing to draw/.test(e?.message) ? NOTHING : SORRY, myOwn = [], told = s => { $('told').textContent = s; $('told').hidden = !s; clearTimeout(told.t); if (s && !/…$/.test(s)) told.t = setTimeout(() => told(''), 8000); };
const TYPE = /\.(jpe?g|jfif|png|webp|gif|bmp|svg|avif|ico|tiff?|tga|psd|p[pgb]m|qoi|pcx|hei[cf])$/i, title = s => { const t = s.replace(/\.[a-z0-9]+$/i, '').replace(/[-_+.]+/g, ' ').trim(), left = /^[0-9a-f ]{12,}$/i.test(t) ? '' : t.replace(/\b(mvimg|img|dsc[a-z]?|pxl|image|photo|picture|screen ?shot|untitled|whatsapp|received|scan|copy|hdr|at|am|pm|\d+x\d+)(?=\d|\b)/gi, ''); return /^\s*\p{L}|\p{L}{2}|[^\p{ASCII}]/u.test(left) ? (t[0].toUpperCase() + t.slice(1)).slice(0, 60) : 'My picture'; };   /* a camera's number is not a name, but "Photo of my dog" is */
let soon = 0; const again = () => { clearTimeout(soon); soon = setTimeout(filter, 40); };   /* many pictures arriving together refresh the gallery once */
const shelve = f => { if (!G.length || byId.has(f.id)) return; f.g = G.findIndex(g => g.t === MINE); f.q = fold(f.n + ' my pictures'); f.b = null; ITEMS.unshift(f); byId.set(f.id, f); if (picked()) again(); };
const ownItem = o => ({ l: '', s: '', d: '2', c: 'x', p: 'mine', k: 'flower', t: MINE, own: true, detail: 1, ...o });
/* a small box in this browser keeps them. Where that is not allowed they last until the page is closed */
const boxOf = (name, mode, fn) => new Promise(ok => { try { const q = indexedDB.open(name, 1); q.onupgradeneeded = () => q.result.createObjectStore('p', { keyPath: 'id' }); q.onerror = q.onblocked = () => ok(null); q.onsuccess = () => { try { const t = q.result.transaction('p', mode), v = fn(t.objectStore('p')); t.oncomplete = () => { ok(v && v.result); q.result.close(); }; t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }; } catch { ok(null); } });
const box = (mode, fn) => boxOf('harmony-pictures', mode, fn);
const save = f => box('readwrite', s => s.put({ id: f.id, n: f.n, detail: f.detail, blob: f.blob }));
const fetched = {}, extra = src => fetched[src] || (fetched[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src + PART; s.onload = ok; s.onerror = () => { delete fetched[src]; s.remove(); no(Error(src + ' did not load')); }; document.head.append(s); }));
/* ---------- the Quick Gallery: the same drawings in small groups that are easy to skim. quick-gallery.js makes it and is fetched the first time it is wanted.
   Everything that chooses drawings (a category, the search, the difficulty) works in it as it does in the big gallery, because filter() hands it the same list ---------- */
const quick = {
  on: store.get('quick', false) === true, view: null, coming: null,
  show(front, L, q, lv) {
    $('gallery').classList.toggle('quick', this.on); $('asBig').setAttribute('aria-pressed', !this.on); $('asQuick').setAttribute('aria-pressed', this.on); $('quick').hidden = !this.on; $('wall').hidden = this.on; if (!this.on) return this.view?.hide(); $('tiles').hidden = true;
    if (this.view) return this.view.show({ front, L, pack, q, lv, near: !!near });
    this.coming = this.coming || extra('quick-gallery.js').then(() => { this.view = QUICK.start({ $, crew, SHELF, MINE, esc, canvas, enter, done, keysOf, G: () => G, item: () => item, favs, chosen, choosing: () => choosing, tone: () => lead, thumb: (f, w, h, rank) => { const ask = () => crew.ask({ job: 'thumb', r: refOf(f), w, h }, rank); return f.own ? slowly(f, ask, rank) : f.mix?.placed ? Object.assign(whole(f).then(ask), { drop() { } }) : ask(); }, take: f => { if (choosing) return pickOne(f); const V = suits(f, $('level').value), v = V.find(v => !done.has(keyOf(f, v))); ctx = nowList(); open(f, v ?? V[0] ?? 0); } }); filter(); }, e => { console.warn(e); this.coming = null; this.set(false); told(OFFLINE); });
  },
  set(on) { if (on === this.on) return; this.on = on; store.set('quick', on); group = ''; subs(); filter(); },
  forget() { this.view?.forget(); },
  /* the link at the top: back to the small group a drawing was opened from, or else to the front page of the Quick Gallery */
  go() { const was = this.on; if (was) { toGallery(true); if (this.view?.back()) return; } this.set(true); if (!was) { $('level').value = ''; enter(-1); } else toGallery(); }
};
$('asBig').onclick = () => quick.set(false); $('asQuick').onclick = () => quick.set(true); $('quickGo').onclick = e => { e.preventDefault(); quick.go(); };
/* the address index.html#quick-gallery opens it straight away */
const quickly = () => { if (location.hash !== '#quick-gallery') return; try { history.replaceState(null, '', location.pathname + location.search); } catch { } quick.go(); }; addEventListener('hashchange', quickly);
if (quick.on) filter(); quickly();
/* any picture file to a canvas of 640 at most */
async function openPicture(blob, name) {
  if (blob.size > 2e8) throw Error('too big');
  let w, h, from; const url = URL.createObjectURL(/\.svg$/i.test(name) && blob.type !== 'image/svg+xml' ? new Blob([blob], { type: 'image/svg+xml' }) : blob);
  try { const i = new Image(); i.src = url; await i.decode(); w = i.naturalWidth; h = i.naturalHeight; from = i; if (/svg/.test(blob.type) || /\.svg$/i.test(name)) { const t = await blob.text(), m = /viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(t); if (m) { w = +m[1]; h = +m[2]; } else { w = w || 300; h = h || 150; } const k = 640 / Math.max(w, h); w *= k; h *= k; } if (!w || !h) throw 0; }
  catch { /* in the background, with a time limit: a damaged file can never freeze the page */ let d; try { d = await crew.ask({ job: 'decode', b: new Uint8Array(await blob.arrayBuffer()), name }, () => -1e9, false, 20000); } catch (e) { URL.revokeObjectURL(url); throw e; } from = document.createElement('canvas'); from.width = w = d.w; from.height = h = d.h; from.getContext('2d').putImageData(new ImageData(d.px, w, h), 0, 0); }
  /* halve it step by step, so that thin lines do not break up */
  let c = from, cw = w, ch = h; const k = Math.min(1, 640 / Math.max(w, h)), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), put = (a, b) => { const q = document.createElement('canvas'); q.width = a; q.height = b; const x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, a, b); c = q; cw = a; ch = b; }; { const m = Math.max(cw, ch); if (m > 2560) put(Math.max(1, Math.round(cw * 2560 / m)), Math.max(1, Math.round(ch * 2560 / m))); } while (cw > 2 * W && ch > 2 * H) put(Math.ceil(cw / 2), Math.ceil(ch / 2)); put(W, H); URL.revokeObjectURL(url); return c;
}
/* the drawing of one of these pictures. It is worked out once, when it is first needed */
const lines = f => f.busy || (f.busy = (my => (async () => {
  if (!f.blob) { const r = await fetch(f.url); if (!r.ok) throw Error(r.status); f.blob = await r.blob(); }
  const c = await openPicture(f.blob, f.file || ''), px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; if (!f.url && !f.small) { f.small = await new Promise(ok => c.toBlob(ok, 'image/png')); if (f.small) { f.blob = f.small; f.file = 'a.png'; } }
  f.trace = crew.ask({ job: 'trace', px, w: c.width, h: c.height, detail: f.detail }, () => f.now ? -1e9 : f.rank ? f.rank() + .25 : 1e6, !!f.now, 60000); const d = await f.trace; if (my !== f.run) return f.busy || lines(f); /* the detail was changed meanwhile */ f.trace = null; f.now = false; if (!d) throw Error('nothing to draw'); f.data = d; f.s = String(d.steps.length); f.c = d.c; return d;
})().catch(e => { if (my === f.run) f.busy = null; throw e; }))(f.run = (f.run || 0) + 1));
async function bring(files) {
  const L = [...files].filter(f => /^image\//.test(f.type) || TYPE.test(f.name)); if (!L.length) return told(files.length ? SORRY : ''); told('Working out how to draw it…'); let first = null, bad = 0, say = SORRY;
  for (const file of L.slice(0, 30)) { const f = ownItem({ id: 'mine-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), n: title(file.name), file: file.name, blob: file, now: true }); try { await lines(f); } catch (e) { bad++; say = why(e); continue; } myOwn.push(f); await listed; shelve(f); save(f); first = first || f; }
  told([bad ? bad === 1 && !first ? say : `${bad} of them could not be opened.` : '', L.length > 30 ? 'Only the first 30 were imported. Import the rest in a second go.' : ''].filter(Boolean).join(' ')); if (first) open(first); }
$('import').onclick = () => $('file').click(); $('file').onchange = async e => { const L = [...e.target.files]; e.target.value = ''; if (L.length) bring(L); };
$('detail').onchange = e => { item.detail = +e.target.value; item.busy = item.data = null; wall.kept.delete(item.id); if (!item.url) save(item); load(item, 0, 1, true); wall.live.get(item.id)?.remove(); wall.live.delete(item.id); look(); };
$('drop').onclick = () => { const f = item; myOwn.splice(myOwn.indexOf(f), 1); ITEMS.splice(ITEMS.indexOf(f), 1); byId.delete(f.id); box('readwrite', s => s.delete(f.id)); if (picked()) filter(); const n = ITEMS.find(x => x.own); n ? open(n) : open(byId.get(FIRST.id) || ITEMS[0], FIRST.v || 0); };
addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); bring(e.dataTransfer.files); } });
addEventListener('paste', e => { const L = [...(e.clipboardData?.files || [])]; if (L.length) { e.preventDefault(); bring(L); } });
let mineHere; const mineKept = new Promise(ok => mineHere = ok);   /* the pictures kept in this browser are here long before GitHub answers */
const mineReady = (async () => {
  const add = f => { if (!myOwn.some(o => o.id === f.id)) { myOwn.push(f); shelve(f); } }, slugOf = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (/[^\x00-\x7f]/.test(s) ? '-' + [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7).toString(36) : ''),   /* names in other alphabets stay different */ pic = n => add(ownItem({ id: 'pic-' + slugOf(n), n: title(n), file: n, url: 'my-pictures/' + encodeURIComponent(n) }));
  PICTURES.forEach(pic); const kept = await box('readonly', s => s.getAll()); (kept || []).forEach(o => add(ownItem({ ...o, file: 'a.png', small: o.blob }))); mineHere();
  /* on GitHub Pages, ask GitHub what is in the folder now, so that a new picture shows up without building anything */
  const m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname); if (m) { const P = location.pathname.split('/').filter(Boolean); if (P.length && /\.html$/.test(P[P.length - 1])) P.pop(); const repo = P.shift() || location.hostname; try { const r = await fetch(`https://api.github.com/repos/${m[1]}/${repo}/contents/${[...P, 'my-pictures'].join('/')}`); if (r.ok) (await r.json()).forEach(q => q.type === 'file' && TYPE.test(q.name) && pic(q.name)); } catch { } }
})();

/* the list of every drawing arrives after the first picture is already on its way */
let ready; const listed = new Promise(ok => ready = ok);
window.CATALOG = groups => {
  G = groups; groups.forEach((g, gi) => g.r.split('\n').forEach(row => { const [n, l = '', s = '1', d = '0', c = 'x', id, p] = row.split('\t'), f = { n, l, s, d, c, id: id || g.pre + n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), p: p || g.p, k: g.k, g: gi, t: g.t }; ITEMS.push(f); byId.set(f.id, f); })); groups.forEach(g => delete g.r); G.push({ g: 'My pictures', s: 'My pictures', t: MINE, k: 'flower' }); myOwn.forEach(shelve); made.slice().reverse().forEach(shelveMade);
  if (pack >= 0) subs(); if (picked()) filter(); ready(); whereAmI();
};

/* the list is a separate file. If it does not arrive, ask again a few times before saying so */
let asked = 0; window.NOCATALOG = () => { if (++asked > 3) return told('The list of drawings did not load. Check your internet connection and reload the page.'); setTimeout(() => { const s = document.createElement('script'); s.src = 'built/catalog.js'; s.onerror = NOCATALOG; document.head.append(s); }, 1500 * asked ** 2); };

/* on a small screen the credit line would lie over the drawing, so there it stands at the very end of the page */
{ const small = matchMedia('(max-width:760px),(max-height:480px)'), put = () => { const e = $('jorj-made-by'); if (e) { e.style.setProperty('position', small.matches && place.now !== 'home' ? 'static' : 'fixed', 'important'); e.style.setProperty('display', small.matches && place.now === 'view' ? 'none' : 'block', 'important'); } }; place.credit = put; small.addEventListener?.('change', put); addEventListener('load', put); put(); }

/* the drop-down with pictures from every category: shelves.js */
const shelves = SHELVES({ $, crew, refOf, canvas: b => canvas(b), free, esc, SHELF, INDEX, ORDER, MINE, FAV, hueOn, inColor, done, keysOf, listed, tone: () => lead, row, slowly: (f, a, r) => slowly(f, a, r), whole, here: () => item && byId.get(item.id), list: listOf, open: f => { ctx = null; open(f, best(f)); }, keep: f => open(f, best(f)), fav: f => { ctx = { name: 'Favorites', L: from() }; open(f, best(f)); } });
/* ---------- start, or pick up where a page update left off ---------- */
const start = async (d, now) => {
  if (location.hash === '#gallery' || (!now && !location.hash && !d?.key)) return;   /* the sketchbooks, or the gallery: a drawing comes when it is asked for */
  const saved = d && d.key, want = saved || location.hash.slice(1), ref = store.get('lastref', null), known = r => r && [r.p, r.id, r.n].every(x => x && typeof x === 'string') && r.k in ONE && typeof (r.s ?? '') === 'string', ver = r => r.k === 'animal' && r.v >= 0 && r.v < 5 ? Math.floor(r.v) : 0;
  const begin = async (f, v) => { if (saved) { await load(f, v, d.step || 1, false, true); mine = d.mine || []; Object.assign(opt, d.opt || {}); for (const k in opt) $(k)?.setAttribute('aria-pressed', opt[k]); $('traceOpts').hidden = !opt.trace; drawMine(); show(); return; } const my = turn + 1, ok = await load(f, v, calm.matches ? 1e9 : 1, !calm.matches);
    /* the drawing from last time may be gone since an update */
    if (ok === false && my === turn && f.id !== FIRST.id) { await listed; const now = f.mix ? null : byId.get(f.id); /* or it may have moved to another file */ if (my === turn) { if (now && now.p !== f.p) load(now, now.k === 'animal' ? v : 0, 1, !calm.matches); else if (!now) load(FIRST, FIRST.v || 0, 1, !calm.matches); } } };
  if (ref?.mix) mixer().catch(() => { }); if (ref) delete ref.made; if (known(ref) && (!want || want === keyOf(ref, ver(ref)))) return begin(ref, ver(ref));
  if (!want && !store.get('last', '')) return begin(FIRST, FIRST.v || 0);
  if (/^mix-/.test(want)) await mixer().catch(() => { }); const key = want || store.get('last', ''); if (/^(mine|pic)-/.test(key)) await mineKept; await listed; if (/^pic-/.test(key) && !find(key)) await mineReady; const r = find(want) || find(store.get('last', '')); r ? begin(...r) : begin(FIRST, FIRST.v || 0);
};
if (location.hash === '#gallery') toGallery(); else if (/quick-gallery/.test(location.hash)) { } else if (!place.now) place.go(location.hash ? 'view' : 'home', undefined, false);
const hot = window.claude?.hot; hot?.snapshot?.(() => item && { key: keyOf(item, view), step, mine, opt }); if (hot?.ready) hot.ready(start); else start(hot?.data);
}
