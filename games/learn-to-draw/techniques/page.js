/* The lessons page: the list of 100 techniques, and the screen that draws one. The pencil draws one step and waits; Continue goes on.
   A lesson that is on the screen never scrolls. What a lesson is made of is in kit.js. Produced by Jack Orville Rose Jr */
(() => {
  const $ = id => document.getElementById(id), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('flowers-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('flowers-' + k, JSON.stringify(v)); } catch { } } };
  const { W, H, LESSONS } = KIT, calm = matchMedia('(prefers-reduced-motion:reduce)'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* the names of all lessons are known at once, the drawings come with their stage */
  const STAGES = [
    ['Line control', 'Holding the pencil|Drawing from the shoulder|Ghosting a line|Straight lines|Point to point|Curves and arcs|Ellipses|Pressure control|Parallel hatching lines|Light construction lines'],
    ['Seeing and shapes', 'Basic flat shapes|Contour drawing|Blind contour|Modified contour|Continuous line|Silhouettes|Negative space|Upside-down copying|Envelope method|Gesture drawing'],
    ['Proportion and measuring', 'Sight-size drawing|Pencil measuring|Unit of measure|Judging angles|Plumb lines|Horizontal alignment|Triangulation|Grid method|Thirds and halves|Checking with a mirror'],
    ['Form and basic perspective', 'Horizon line and eye level|Overlapping|Size and placement for depth|One-point perspective|Two-point perspective|Drawing boxes freely|Cylinders|Spheres and cones|Cross-contour lines|Combining forms'],
    ['Value and shading', 'Value scale|Smooth gradation|Squinting for values|Light direction|Parts of light and shadow|Cast shadows|Hatching for tone|Cross-hatching|Blending|Lifting highlights'],
    ['Advanced depth and perspective', 'Hard and soft edges|Lost and found edges|Atmospheric perspective|Circles in perspective|Dividing in perspective|Three-point perspective|Inclined planes|Foreshortening|Reflections|Interiors and scenes'],
    ['Composition', 'Thumbnail sketches|Framing with a viewfinder|Rule of thirds|Focal point|Leading lines|Balance|Positive and negative design|Value composition|Foreground, middle, background|Visual rhythm'],
    ['Texture and nature', 'Mark-making library|Stippling|Wood, stone and brick|Metal and glass|Fabric folds|Fur and feathers|Hair|Trees and foliage|Water and clouds|Simplifying detail'],
    ['Figures and faces', 'Animal construction|Figure proportions|Line of action|Mannequin figure|Weight and balance|Simplified anatomy|Head construction|Facial features|Expressions and likeness|Hands and feet'],
    ['Media, color and style', 'Ink line weight|Charcoal|Toned paper|Color wheel and harmony|Color value and temperature|Colored pencil layering|Master studies|Drawing from memory|Drawing from imagination|Stylizing and finding your voice']
  ].map(([name, L]) => ({ name, L: L.split('|') })), nameOf = n => STAGES[Math.ceil(n / 10) - 1].L[(n - 1) % 10], READY = +(document.documentElement.dataset.ready || 100), OPEN = STAGES.slice(0, Math.ceil(READY / 10));   /* data-ready on the page says how many lessons are written */
  const PART = '?v=' + (document.querySelector('script[data-updated]')?.dataset.updated || '').replace(/\D/g, ''), got = {};
  const stage = i => got[i] || (got[i] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = `stage-${String(i).padStart(2, '0')}.js${PART}`; s.onload = ok; s.onerror = () => { got[i] = null; s.remove(); no(Error('stage ' + i)); }; document.head.append(s); }));
  const lessonOf = async n => { await stage(Math.ceil(n / 10)); return KIT.build(LESSONS[n]); };

  /* ---------- what is finished ---------- */
  const saved = store.get('tech', {}), done = new Set([].concat(saved.done || []).filter(n => n >= 1 && n <= 100)); let last = saved.at >= 1 && saved.at <= READY ? saved.at : 0, lastStep = saved.step || 0;
  const keep = () => store.set('tech', { done: [...done], at: last, step: lastStep }), setDone = (n, v) => { const now = store.get('tech', {}); for (const x of [].concat(now.done || [])) if (x !== n) done.add(x); v ? done.add(n) : done.delete(n); keep(); marks(); };

  /* ---------- pictures: the finished sheet of a lesson, small ---------- */
  function sheet(c, q, upto, k) { c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d'), y = document.createElement('canvas'); y.width = c.width; y.height = c.height; const z = y.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); z.setTransform(k, 0, 0, k, 0, 0); const S = KIT.state(q, upto); for (const { m, a } of S.live) KIT.whole([x, z], m, a); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(y, 0, 0); if (S.page) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = S.page; x.fillRect(0, 0, c.width, c.height); } }
  const queue = []; let busy = false; async function work() { if (busy) return; busy = true; while (queue.length) { const [box, n] = queue.shift(); if (!box.isConnected) continue; try { const q = await lessonOf(n); await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 200 })); const c = document.createElement('canvas'); sheet(c, q, (q.cover || q.steps.length) - 1, .5 * Math.min(2, Math.max(1, devicePixelRatio || 1))); box.replaceChildren(c); } catch (e) { console.warn(e); } } busy = false; }
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { seen.unobserve(e.target); queue.push([e.target, +e.target.dataset.n]); } work(); }, { rootMargin: '300px' }) : { observe(b) { queue.push([b, +b.dataset.n]); work(); } };

  /* ---------- the list ---------- */
  let listed = false; function list() {
    if (listed) return marks(); listed = true; $('soon').hidden = READY >= 100; $('soon').textContent = `${READY} of the 100 lessons are here. The others are being drawn and are added stage by stage.`;
    $('stages').innerHTML = OPEN.map((s, i) => `<section class="stage"><h2>${esc(s.name)}<small data-s="${i}"></small></h2><div>${s.L.map((n, j) => `<div class="card"><button data-n="${i * 10 + j + 1}"><span class="cv" data-n="${i * 10 + j + 1}"></span><b>${i * 10 + j + 1}. ${esc(n)}</b><small></small></button><button class="btn" data-done="${i * 10 + j + 1}" aria-pressed="false">Done</button></div>`).join('')}</div></section>`).join('');
    $('stages').querySelectorAll('.cv').forEach(b => seen.observe(b)); OPEN.forEach((_, i) => { const S = $('stages').children[i]; new IntersectionObserver((L, o) => { if (!L.some(e => e.isIntersecting)) return; o.disconnect(); stage(i + 1).then(() => S.querySelectorAll('.card>button[data-n]').forEach(b => b.querySelector('small').textContent = LESSONS[+b.dataset.n]?.desc || ''), () => { }); }, { rootMargin: '600px' }).observe(S); });
    $('stages').onclick = e => { const d = e.target.closest('[data-done]'), b = e.target.closest('button[data-n]'); if (d) setDone(+d.dataset.done, !done.has(+d.dataset.done)); else if (b) open(+b.dataset.n); }; marks();
  }
  function marks() {
    $('prog').textContent = done.size ? `${done.size} of 100 done` : '100 techniques in ten stages. Each lesson is drawn for you step by step, and then it is your turn.'; const go = last && !done.has(last) ? last : [...Array(100)].map((_, i) => i + 1).find(n => n <= READY && !done.has(n)) || 1; $('goOn').dataset.n = go; $('goOn').textContent = last || done.size ? `Go on with ${go}. ${nameOf(go)}` : 'Start with lesson 1';
    document.querySelectorAll('[data-done]').forEach(b => b.setAttribute('aria-pressed', done.has(+b.dataset.done))); document.querySelectorAll('[data-s]').forEach(s => { const i = +s.dataset.s, k = STAGES[i].L.filter((_, j) => done.has(i * 10 + j + 1)).length; s.textContent = k ? `${k} of 10 done` : `Lessons ${i * 10 + 1} to ${i * 10 + 10}`; });
    if (q) { $('done').setAttribute('aria-pressed', done.has(q.n)); [...$('parts').children].forEach(b => b.classList.toggle('ok', done.has(+b.dataset.n))); }
  }
  $('goOn').onclick = () => open(+$('goOn').dataset.n);

  /* ---------- the screens ---------- */
  let mode = 'list', q = null, step = 1, turn = 0; const lastOf = () => q.steps.length + 1;   /* the extra step is yours */
  function show(m, hash, push) { const was = mode; mode = m; document.documentElement.dataset.mode = m; $('toList').classList.toggle('here', m === 'list'); if (hash !== undefined) try { history[push && was !== m ? 'pushState' : 'replaceState'](null, '', hash || location.pathname + location.search); } catch { } if (m === 'list') { stop(); list(); scrollTo(0, show.at || 0); } credit(); }
  const credit = () => { const e = $('jorj-made-by'), small = matchMedia('(max-width:760px),(max-height:520px)').matches; if (e) { e.style.setProperty('position', small ? 'static' : 'fixed', 'important'); e.style.setProperty('display', small && mode === 'view' ? 'none' : 'block', 'important'); } }; addEventListener('load', credit); addEventListener('resize', credit);
  $('toList').onclick = e => { e.preventDefault(); show('list', '', true); };
  async function open(n, at = 1, push = true) {
    const my = ++turn; if (mode === 'list') show.at = scrollY; stop(); show('view', '#technique-' + n, push); scrollTo(0, 0); $('hereName').textContent = nameOf(n); $('hereIn').textContent = `${n} of 100`; const slow = setTimeout(() => { $('wait').hidden = false; $('wait').textContent = 'Getting the lesson…'; }, 500); let L;
    try { L = await lessonOf(n); } catch (e) { console.error(e); clearTimeout(slow); if (my !== turn) return; $('wait').hidden = false; $('wait').innerHTML = 'The lesson did not load. Check your internet connection.<br>'; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Try again'; b.onclick = () => open(n, at, false); $('wait').append(b); return; } clearTimeout(slow); if (my !== turn) return; $('wait').hidden = true;
    q = L; mineAll = []; drawMine(); last = n; $('name').textContent = q.name; $('desc').textContent = q.desc; $('cG').setAttribute('aria-label', `Lesson: ${q.name}`); const i = Math.ceil(n / 10) - 1; document.documentElement.style.setProperty('--h', [250, 150, 25, 285, 215, 330, 120, 60, 5, 185][i]); $('parts').innerHTML = STAGES[i].L.map((s, j) => `<button class="btn" data-n="${i * 10 + j + 1}" title="${esc(s)}" aria-label="Lesson ${i * 10 + j + 1}: ${esc(s)}"${i * 10 + j + 1 === n ? ' aria-current="true"' : ''}>${i * 10 + j + 1}</button>`).join(''); $('bar').max = lastOf(); $('prevD').disabled = n === 1; $('nextD').disabled = n >= READY; marks(); reel(my);
    step = Math.max(1, Math.min(lastOf(), at)); size(); step === 1 && !calm.matches ? run(false) : still();
  }
  $('parts').onclick = e => { const b = e.target.closest('button'); if (b) open(+b.dataset.n); }; $('prevD').onclick = () => q && q.n > 1 && open(q.n - 1); $('nextD').onclick = () => q && q.n < READY && open(q.n + 1); $('done').onclick = () => q && setDone(q.n, !done.has(q.n));
  const fromHash = () => { const m = /^#technique-(\d+)$/.exec(location.hash), n = m && +m[1]; return n >= 1 && n <= READY ? n : 0; };
  addEventListener('popstate', () => { const n = fromHash(); if (n) { if (!q || q.n !== n || mode !== 'view') open(n, q?.n === n ? step : 1, false); } else show('list'); }); addEventListener('hashchange', () => { const n = fromHash(); if (n && (!q || q.n !== n)) open(n, 1, false); });

  /* ---------- the sheet ---------- */
  const ctx = id => $(id).getContext('2d'), base = [ctx('cG'), ctx('cH')], live = [ctx('cGl'), ctx('cHl')]; let K = 1;
  { const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }); const q = BIG.dots() > 1.4 ? 2 : 1; $('tooth').style.background = `url(${HAND.paper('line', make, q).toDataURL()}) 0 0/${HAND.N}px`; }
  const clear = x => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); x.restore(); };
  function size() { const w = $('paper').clientWidth; if (!w) return; const k = w * BIG.dots(4) / W; if (Math.abs(k - K) > .002 || $('cG').width < 10) { K = k; for (const x of [...base, ...live, my]) { x.canvas.width = Math.round(W * k); x.canvas.height = Math.round(H * k); x.setTransform(k, 0, 0, k, 0, 0); } if (q) { const at = task ? step - 1 : Math.min(step, q.steps.length); paint(at); if (task) { stop(); paint(Math.min(step, q.steps.length)); } } drawMine(); } }
  const PAGE = { 1: '' }, sheetColor = c => { $('paper').style.setProperty('--sheet-now', c || 'transparent'); $('tooth').style.opacity = c && c !== '#ffffff' ? .16 : ''; };
  function paint(upto) { for (const x of base) clear(x); for (const x of live) clear(x); if (upto < 1) return sheetColor(''); const S = KIT.state(q, upto - 1); sheetColor(S.page); for (const { m, a } of S.live) KIT.whole(base, m, a); }

  /* ---------- the pencil ---------- */
  const tool = { x: 420, y: 330, put(x, y, up = 0, turned = false) { this.x = x; this.y = y; const a = 34 + (x / W - .5) * 16, s = .92; $('held').setAttribute('transform', `translate(${x} ${y - up}) rotate(${a}) scale(${s}${turned ? ` -${s}) translate(0 194` : ''})`); $('shade').setAttribute('transform', `translate(${x + up * .8} ${y + up * .3}) rotate(${a + 15 - up * .1}) scale(${s})`); }, come() { $('pencil').classList.remove('off'); }, away() { $('pencil').classList.add('off'); } };

  /* ---------- playing. Speed 4 is the ordinary one ---------- */
  const PACE = [.3, .45, .7, 1, 1.4, 2, 2.9, 4.2, 6.5, 10], pace = () => PACE[+$('speed').value - 1]; { const v = +store.get('pace', 4); $('speed').value = v >= 1 && v <= 10 ? Math.round(v) : 4; UI.ten($('speed'), 'Speed'); $('speed').addEventListener('input', e => store.set('pace', +e.target.value)); }
  let task = null, raf = 0, timer = 0, all = false, away = false;
  const cap = (v, a, b) => Math.max(a, Math.min(b, v));
  const lengthOf = m => m.k === 'S' ? cap(130 + KIT.len(m.P) * 3.3, 190, 2700) * (m.slow || 1) : m.k === 'A' ? cap(150 + KIT.len(m.P) * 2.6, 300, 1700) : m.k === 'H' ? cap(m.Q.reduce((s, [a, b]) => s + Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.7 + 30, 0), 300, 4600) : m.k === 'V' ? cap(m.Q.reduce((s, [a, b]) => s + Math.hypot(b[0] - a[0], b[1] - a[1]) * .75 + 6, 0), 350, 3600) : m.k === 'T' ? 240 : m.k === 'P' ? 170 : m.k === 'X' ? cap(200 + KIT.len(m.P) * 4, 300, 2200) : m.k === 'XS' ? 700 : m.k === 'W' ? m.ms : 420;
  const begin = m => m.k === 'S' || m.k === 'A' || m.k === 'X' ? m.P[0] : m.k === 'H' || m.k === 'V' ? m.Q[0]?.[0] : m.k === 'P' ? [m.x, m.y] : null;
  function stop() { if (task) { cancelAnimationFrame(raf); task = null; } clearTimeout(timer); all = false; label(); }
  function still() { stop(); tool.away(); paint(Math.min(step, q.steps.length)); words(); }
  /* draw this step, and then wait, or go on after there was time to read */
  function run(on) {
    if (document.hidden) { away = true; all = on; return; } all = on; words(); if (step >= lastOf()) { stop(); tool.away(); paint(q.steps.length); words(); return; }
    paint(step - 1); const M = q.steps[step - 1].M, me = step, my1 = turn; if (calm.matches) { paint(step); return after(); }
    const T = []; let t = 120; for (const m of M) { const b = begin(m), d = lengthOf(m); T.push({ m, t0: t, t1: t + d, b }); t += d + 60; } const long = t > 11000 ? 11000 / t : 1; let clock = 0, was = performance.now(), i = 0; label();
    const frame = now => {
      if (task !== frame) return; clock += Math.min(120, now - was) * pace() / long; was = now;
      while (i < T.length) {
        const e = T[i], m = e.m, x = m.L || 0; if (!e.on) { if (e.b) { const d = Math.hypot(e.b[0] - tool.x, e.b[1] - tool.y); e.glide = cap(d * 1.5, 60, 460); e.from = [tool.x, tool.y]; } else e.glide = 0; e.start = clock; e.on = true; if (e.b) tool.come(); }
        const g = clock - e.start; if (g < e.glide) { const u = g / e.glide, s = u * u * (3 - 2 * u); tool.put(e.from[0] + (e.b[0] - e.from[0]) * s, e.from[1] + (e.b[1] - e.from[1]) * s, Math.sin(u * Math.PI) * 12, m.k === 'X'); break; }
        const u = Math.min(1, (g - e.glide) / (e.t1 - e.t0)); part(e, u); if (u < 1) break; clock = e.start + e.glide + (e.t1 - e.t0) + (clock - e.start - e.glide - (e.t1 - e.t0)); i++;
      }
      if (i >= T.length) { task = null; tool.put(tool.x, tool.y, 8); for (const x of live) clear(x); label(); timer = setTimeout(() => { if (!task) tool.away(); }, 1500); return after(clock); } raf = requestAnimationFrame(frame);
    };
    function after(took = 0) { if (turn !== my1 || step !== me) return; if (!all) return label(); const s = q.steps[me - 1], ms = cap((s.say.length + s.hint.length) * 42 - took * .45, 900, 6500) / Math.pow(pace(), .8); timer = setTimeout(() => { if (all && step === me && turn === my1) { step++; run(true); } }, ms); }
    task = frame; raf = requestAnimationFrame(frame);
  }
  /* part of a mark, u from 0 to 1. Single strokes are drawn afresh in every frame, tone is added stroke by stroke */
  function part(e, u) {
    const m = e.m, L = m.L || 0;
    if (m.k === 'S') { clear(live[L]); if (u >= 1) KIT.whole(base, m); else KIT.stroke(live[L], m, u, 1); const Z = KIT.hand(m), d = Z.len * u; let p = Z[0]; for (const z of Z) { p = z; if (z[3] >= d) break; } tool.put(p[0], p[1]); }
    else if (m.k === 'A') { const P = m.P, i = Math.min(P.length - 1, Math.floor(u * P.length)), x = live[1]; clear(x); if (u < 1) { x.strokeStyle = 'rgba(47,127,180,.5)'; x.lineWidth = 1.6; x.setLineDash([2, 7]); x.lineCap = 'round'; x.beginPath(); x.moveTo(...P[0]); for (let j = 1; j <= i; j++) x.lineTo(...P[j]); x.stroke(); x.setLineDash([]); } tool.put(P[i][0], P[i][1], 11); }
    else if (m.k === 'H') { const N = m.Q.length, z = Math.floor(u * N); e.i = e.i || 0; for (; e.i < z; e.i++) KIT.hatch(base[L], m, e.i, 1); const s = m.Q[Math.min(N - 1, z)]; if (s) { const v = u * N - z; clear(live[L]); if (z < N) KIT.hatch(live[L], m, z, 1, Math.max(.05, v)); tool.put(s[0][0] + (s[1][0] - s[0][0]) * v, s[0][1] + (s[1][1] - s[0][1]) * v); } }
    else if (m.k === 'V') { const N = m.Q.length, z = Math.floor(u * N); e.i = e.i || 0; if (e.i < z) KIT.clipped(base[0], m, () => { for (; e.i < z; e.i++) KIT.soft(base[0], m, e.i, 1); }); const s = m.Q[Math.min(N - 1, z)]; if (s) { let v = u * N - z; if (z % 2) v = 1 - v; tool.put(s[0][0] + (s[1][0] - s[0][0]) * v, s[0][1] + (s[1][1] - s[0][1]) * v); } }
    else if (m.k === 'T') { const x = live[L]; clear(x); u >= 1 ? KIT.whole(base, m) : KIT.words(x, m, u); } else if (m.k === 'P') { if (u >= 1) KIT.whole(base, m); }
    else if (m.k === 'X') { KIT.erase(base[0], m, e.u || 0, u); e.u = u; const p = m.P[Math.min(m.P.length - 1, Math.round(u * (m.P.length - 1)))]; tool.put(p[0], p[1], 0, true); } else if (m.k === 'XS') { if (u >= 1) KIT.whole(base, m); }
    else if (m.k === 'O') { if (!e.cut) { e.cut = true; const M = q.steps[step - 1].M; if (m.wipe || m.drop || m.dim) { for (const j of [0, 1]) { clear(live[j]); live[j].save(); live[j].setTransform(1, 0, 0, 1, 0, 0); live[j].drawImage(base[j].canvas, 0, 0); live[j].restore(); } } const S = KIT.state({ steps: [...q.steps.slice(0, step - 1), { M: M.slice(0, M.indexOf(m) + 1) }] }, step - 1); for (const x of base) clear(x); sheetColor(S.page); for (const v of S.live) KIT.whole(base, v.m, v.a); } for (const j of [0, 1]) live[j].canvas.style.opacity = u >= 1 ? '' : 1 - u; if (u >= 1) for (const x of live) clear(x); }
  }
  const go = (n, animate) => { stop(); step = cap(n, 1, lastOf()); lastStep = step; keep(); animate ? run(false) : still(); }, more = () => { if (!q) return; if (step >= lastOf()) return finish(); go(step + 1, true); }, back = () => { if (q && step > 1) go(step - 1, false); };
  const finish = () => { setDone(q.n, true); q.n < READY ? open(q.n + 1) : show('list', '', true); };

  /* ---------- the words ---------- */
  function words() {
    const end = step >= lastOf(), s = end ? { say: 'Your turn', hint: `${q.practice}${mine_.on ? '' : '\nDo it on paper, or press Draw on top in the options and do it here.'}` } : q.steps[step - 1]; $('count').textContent = end ? `All ${q.steps.length} steps done` : `Step ${step} of ${q.steps.length}`; $('say').textContent = s.say; $('say').className = s.say.length > 30 ? 'long' : ''; $('hint').textContent = s.hint; $('bar').value = step; $('bar').setAttribute('aria-valuetext', `${end ? 'Your turn' : 'Step ' + step}: ${s.say}`); $('redo').hidden = !end; $('prev').disabled = step === 1; $('top').classList.toggle('done', end); label(); UI.wire($('scrub').firstElementChild, $('scrub').clientWidth, lastOf(), step); frameAt(); fit();
  }
  const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h4v14H3zM9 1h4v14H9z"/></svg>'; function label() { if (!q) return; const end = step >= lastOf(); $('play').innerHTML = end ? q.n < READY ? 'Done, next lesson' : 'Done' : all ? PAUSE + 'Pause' : 'Continue'; $('next').hidden = end || all; $('paper').classList.toggle('tap', !end && !mine_.on); }
  /* the same rule as beside a drawing: when the window is small, what matters least gets smaller until everything fits */
  function fit() { const P = $('panel'), M = $('mid'); if (mode !== 'view' || !M.clientHeight) return; for (let i = 0; i < 9; i++) { P.dataset.fit = i; if (M.scrollHeight <= M.clientHeight + 1) break; } }
  $('play').onclick = () => { if (!q) return; if (all) { const drawing = !!task; stop(); if (drawing) paint(step); tool.away(); label(); } else more(); }; $('prev').onclick = back; $('next').onclick = () => { if (task) { all = true; label(); } else { step++; run(true); } }; $('redo').onclick = () => go(1, true); $('bar').oninput = e => go(+e.target.value, false);
  { let down = 0; $('paper').addEventListener('pointerdown', () => down = performance.now()); $('paper').addEventListener('click', e => { if (mine_.on || !q || step >= lastOf() || performance.now() - down > 400 || e.target.closest('button')) return; $('play').click(); }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (task || all) { const a = all; stop(); away = true; all = a; } } else if (away) { away = false; if (q && mode === 'view') run(all); } });
  addEventListener('keydown', e => { if (mode !== 'view' || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.closest?.('#shelves')) return; const k = e.key; if (k === 'ArrowRight') { e.preventDefault(); if (q && step < lastOf()) more(); } else if (k === 'ArrowLeft') { e.preventDefault(); back(); } else if (k === 'PageDown') { e.preventDefault(); $('nextD').click(); } else if (k === 'PageUp') { e.preventDefault(); $('prevD').click(); } else if (k === ' ' && !/^(BUTTON|A)$/.test(e.target.tagName)) { e.preventDefault(); $('play').click(); } });

  /* ---------- the steps under the sheet ---------- */
  const FW = 120, FH = 96, GAP = 9;
  async function reel(my1) { const R = $('reel'), N = lastOf(); R.style.cssText = `width:${(FW + GAP) * N - GAP}px;--fw:${FW}px;--fh:${FH}px`; R.innerHTML = [...q.steps.map((s, i) => `<button data-n="${i + 1}" style="left:${i * (FW + GAP)}px" aria-label="Step ${i + 1}: ${esc(s.say)}">${i + 1}</button>`), `<button data-n="${N}" style="left:${(N - 1) * (FW + GAP)}px" aria-label="Your turn">Your turn</button>`].join(''); if (!$('strip').clientWidth) return; const B = [...R.children], me = q; for (let i = 0; i < me.steps.length; i++) { await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 120 })); if (my1 !== turn) return; const c = document.createElement('canvas'); sheet(c, me, i, FW * Math.min(2, devicePixelRatio || 1) / W); c.style.width = '100%'; B[i].append(c); } }
  function frameAt(now) { const R = $('reel'), S = $('strip'), B = R.children, p = FW + GAP, b = B[step - 1]; if (!b) return; const m = Math.max(1, Math.min(B.length, Math.floor(($('board').clientWidth + GAP) / p))); S.style.width = `${m * p - GAP}px`; R.querySelector('[aria-current]')?.removeAttribute('aria-current'); b.setAttribute('aria-current', true); S.scrollTo({ left: cap(step - 1 - (m - 1 >> 1), 0, B.length - m) * p, behavior: now || calm.matches ? 'auto' : 'smooth' }); }
  $('reel').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n, false); };

  /* ---------- drawing on top ---------- */
  const mine_ = { on: false }, my = ctx('mine'); let mineAll = [], cur = null; function drawMine() { clear(my); my.strokeStyle = '#232628'; my.lineWidth = 2.8; my.lineCap = my.lineJoin = 'round'; for (const P of mineAll) { my.beginPath(); my.moveTo(...P[0]); for (const p of P) my.lineTo(...p); if (P.length === 1) my.lineTo(P[0][0] + .1, P[0][1]); my.stroke(); } }
  const spot = e => { const b = $('mine').getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
  $('mine').addEventListener('pointerdown', e => { if (!mine_.on || e.button || cur) return; e.preventDefault(); if (all) $('play').click(); try { $('mine').setPointerCapture(e.pointerId); } catch { } cur = { id: e.pointerId, P: [spot(e)] }; mineAll.push(cur.P); drawMine(); }); $('mine').addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; for (const v of e.getCoalescedEvents?.() || [e]) cur.P.push(spot(v)); drawMine(); }); for (const n of ['pointerup', 'pointercancel']) $('mine').addEventListener(n, e => { if (cur && e.pointerId === cur.id) cur = null; });
  $('trace').onclick = () => { mine_.on = !mine_.on; $('trace').setAttribute('aria-pressed', mine_.on); $('paper').classList.toggle('trace', mine_.on); $('traceOpts').hidden = !mine_.on; if (q) words(); }; $('undo').onclick = () => { mineAll.pop(); drawMine(); }; $('clear').onclick = () => { mineAll = []; drawMine(); };
  $('guides').onclick = () => { const v = $('guides').getAttribute('aria-pressed') !== 'true'; $('guides').setAttribute('aria-pressed', v); $('paper').classList.toggle('nohelp', !v); }; UI.fold($('optBtn'), $('extra'), true);

  /* ---------- the drop-down with every lesson ---------- */
  UI.fold($('listBtn'), $('shelves'), true); let filled = false; $('listBtn').addEventListener('click', () => {
    if (!$('shelves').classList.contains('open')) return; if (!filled) { filled = true; $('shCats').innerHTML = OPEN.map((s, i) => `<button data-i="${i}"><span>${esc(s.name)}</span><small>${i * 10 + 1} to ${i * 10 + 10}</small></button>`).join(''); $('shCat').innerHTML = OPEN.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join(''); $('shGrid').innerHTML = OPEN.map((s, i) => `<h3>${esc(s.name)}</h3><div class="ten10">${s.L.map((n, j) => `<button data-n="${i * 10 + j + 1}"><span class="cv" data-n="${i * 10 + j + 1}"></span>${i * 10 + j + 1}. ${esc(n)}</button>`).join('')}</div>`).join(''); $('shGrid').querySelectorAll('.cv').forEach(b => seen.observe(b)); }
    const n = q?.n || 1; $('shGrid').querySelectorAll('button').forEach(b => +b.dataset.n === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); const b = $('shGrid').querySelector('[aria-current]'); $('shGrid').scrollTop = b.offsetTop - $('shGrid').clientHeight / 2 + 60; b.focus({ preventScroll: true }); where();
  });
  const heads = () => [...$('shGrid').querySelectorAll('.ten10')], where = () => { const at = $('shGrid').scrollTop + 80, H1 = heads(); let i = 0; H1.forEach((h, j) => { if (h.offsetTop - 40 <= at) i = j; }); [...$('shCats').children].forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); $('shCat').value = i; }, jump = i => { $('shGrid').scrollTop = heads()[i].offsetTop - 44; };
  $('shGrid').addEventListener('scroll', where, { passive: true }); $('shCats').onclick = e => { const b = e.target.closest('button'); if (b) jump(+b.dataset.i); }; $('shCat').onchange = () => jump(+$('shCat').value); $('shGrid').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('listBtn').click(); open(+b.dataset.n); };

  new ResizeObserver(() => { size(); if (q && mode === 'view') { UI.wire($('scrub').firstElementChild, $('scrub').clientWidth, lastOf(), step); frameAt(true); fit(); } }).observe($('board'));
  document.fonts?.ready.then(() => { if (q && !task) paint(Math.min(step, q.steps.length)); });
  tool.put(420, 330); const n0 = fromHash(); if (n0) open(n0, 1, false); else show('list');
  window.TECH = { open, go, get q() { return q; }, get step() { return step; }, lessonOf, sheet };
})();
