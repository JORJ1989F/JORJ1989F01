/* How to Draw: the map of the 500 lessons, and the player that draws every step and then waits for you.
   The lessons come from lessons.js (reader.js turns the text into lines), the drawings at the end of a unit from projects.js, the look of the pencil from ../hand.js.
   Produced by Jack Orville Rose Jr */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)');
  const el = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const k in at) if (k === 'text') e.textContent = at[k]; else if (k.startsWith('on')) e[k] = at[k]; else if (at[k] != null) e.setAttribute(k, at[k]); e.append(...kids); return e; };
  const svg = (tag, at = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
  const { levels, all } = COURSE.parse(LESSONS), HUE = [210, 28, 285, 170, 138, 72, 250, 8, 325, 104], PAPER = '#fdfdfb';
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('how-to-draw-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('how-to-draw-' + k, JSON.stringify(v)); } catch { } } };
  const done = store.get('done', {}), key = l => l.n.toLowerCase(), isDone = l => !!done[key(l)], nextUp = () => { const last = store.get('last', -1); for (let i = 0; i < all.length; i++) { const l = all[(Math.max(0, last) + i) % all.length]; if (!isDone(l)) return l; } return all[0]; };
  const hue = l => document.documentElement.style.setProperty('--h', HUE[l % HUE.length]);

  /* ---------- the steps of a lesson: words, and lines as points ---------- */
  function stepsOf(l) {
    if (l.now) return l.now; const p = l.project && PROJECTS[l.project]; if (!p) return l.now = l.steps.map((s, i) => ({ ...s, L: COURSE.shapes(s.sh, l.n + i), B: s.bad ? COURSE.shapes(s.bad, l.n + 'x' + i) : null }));
    const S = p.steps.map(s => ({ k: 'do', say: s.say, how: '', L: [{ P: s.P, w: 1 }] })); S[0].how = p.tip; const F = p.steps.filter(s => s.F).map(s => ({ c: s.c, P: s.F, z: s.z })).sort((a, b) => a.z - b.z);
    if (F.length) S.push({ k: 'color', say: 'Color it in.', how: 'Go over everything lightly first. Press harder only where there is shadow.', L: [], F }); return l.now = S;
  }

  /* ---------- small pictures ---------- */
  /* finished pictures in the list are shaded with graphite unless color is chosen, here or in Harmony Draws Everything. A lesson itself always shows its true colors */
  const tone = { lead: true, key: 'flowers-tone', read() { try { this.lead = JSON.parse(localStorage.getItem(this.key)) !== 'color'; } catch { } }, set(v) { this.lead = v; try { localStorage.setItem(this.key, JSON.stringify(v ? 'graphite' : 'color')); } catch { } } }; tone.read();
  function small(c, l, upto = 99, hot = -1, hue = false) {
    const w = c.clientWidth || 160, k = BIG.dots(4); c.width = Math.round(w * k); c.height = Math.round(w * .8 * k); const x = c.getContext('2d'), z = c.width / 500, S = stepsOf(l), pop = getComputedStyle(document.documentElement).getPropertyValue('--pop'); x.scale(z, z); x.lineCap = x.lineJoin = 'round';
    const tint = c => upto === 99 && tone.lead && !hue ? HAND.lead(c) : c, path = P => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); };
    for (const s of S.slice(0, upto + 1)) if (s.F) for (const f of s.F) { path(f.P); x.fillStyle = tint(f.c); x.fill(); }
    S.slice(0, upto + 1).forEach((s, i) => { for (const o of s.L) { path(o.P); if (o.c) { x.fillStyle = o.c === '#ffffff' ? PAPER : tint(o.c); x.fill(); } x.strokeStyle = i === hot ? pop : o.r ? '#cf4338' : o.g ? '#6fb1dc' : '#33363a'; x.lineWidth = Math.max(1.15 / z * k * (o.w < .7 ? .6 : 1), 2.7 * o.w * (o.g ? .7 : 1)); x.stroke(); } });
  }
  const eye = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { eye.unobserve(e.target); e.target.paint(); } }, { rootMargin: '300px' });
  const picture = (l, upto, hot) => { const c = el('canvas', { width: 5, height: 4, 'aria-hidden': 'true' }); c.paint = hue => small(c, l, upto, hot, hue); eye.observe(c); return c; };

  /* ---------- a lesson as pencil strokes ---------- */
  const dOf = P => 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  function strokes(l, bad) {
    const S = stepsOf(l), in1 = [], F = []; S.forEach((s, i) => { for (const o of (bad ? s.B || [] : s.L)) { const m = { i, o }; in1.push({ m, guide: !!o.g, lines: [{ d: dOf(o.P), l: 1, w: o.w * (o.g ? .72 : .94), ...(o.dot ? { dot: true } : {}) }] }); if (o.c) F.push({ m, d: dOf(o.P) + 'Z' }); } if (!bad && s.F) for (const f of s.F) F.push({ i, c: f.c, d: dOf(f.P) + 'Z' }); });
    const steady = l.level === 6 ? 'technical-drawings' : 'how-to-draw', D = in1.length || F.length ? HAND.draw({ W: 500, H: 400, steps: in1, fills: F, clips: [], grads: [] }, 'how to draw ' + l.n, steady) : { steps: [], fills: [] };
    const out = S.map(() => ({ L: [], F: [] })); for (const f of D.fills) if (f.m) f.m.fill = f.d; else out[f.i].F.push(f);
    for (const s of D.steps) out[s.m.i].L.push({ ...s.lines[0], o0: s.m.o, fill: s.m.fill, len: Math.max(2, s.m.o.P.reduce((a, p, i, P) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0)) }); return out;
  }

  /* ---------- the paper and the pencil ---------- */
  let teeth = null; const tooth = kind => { teeth = teeth || {}; return teeth[kind] || (teeth[kind] = HAND.paper(kind, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), BIG.dots() > 1.4 ? 2 : 1).toDataURL()); };
  let papers = 0;
  class Paper {
    constructor(root) {
      this.id = 'p' + ++papers; const pat = k => svg('pattern', { id: this.id + k, width: 256, height: 256, patternUnits: 'userSpaceOnUse' }, svg('image', { href: tooth(k), width: 256, height: 256 }));
      this.root = root; this.colour = svg('g'); this.ink = svg('g', { class: 'ink' }); this.bad = svg('g', { class: 'bad' }); this.glow = svg('g', { class: 'glow' }); this.mine = svg('g', { class: 'mine' }); this.pencil = svg('g', { class: 'pencil off' });
      this.pencil.innerHTML = '<g class="hold"><g transform="rotate(32)"><path d="M0 0-6-39H6Z" fill="#f2dcc0"/><path d="M0 0 2-39H6Z" fill="#d6b388"/><path d="M0 0-2.300-15H2.300Z" fill="#232628"/><path class="body" d="M-6-37-2-43 2-38 6-44V-176H-6Z"/><path d="M-6-37-2-43V-176H-6Z" fill="#fff" opacity=".24"/><path d="M2-38 6-44V-176H2Z" fill="#000" opacity=".2"/><path d="M-6-176H6V-190Q6-193 3-193H-3Q-6-193-6-190Z" fill="#232628"/><path d="M-6-176H6V-178.500H-6Z" fill="#e4e6e5"/></g></g>';
      root.replaceChildren(svg('defs', {}, pat('fill'), pat('line')), svg('g', { class: 'ink' }, this.colour), this.ink, svg('rect', { width: 500, height: 400, fill: `url(#${this.id}line)`, 'pointer-events': 'none' }), this.bad, this.glow, this.mine, this.pencil); this.job = null; this.tip = [420, 60];
    }
    load(l) {
      this.stop(); this.l = l; this.S = strokes(l); this.B = null; for (const g of [this.colour, this.ink, this.bad, this.glow, this.mine]) g.replaceChildren(); this.bad.classList.add('gone');
      const area = (d, c) => [svg('path', { class: 'f', d, fill: c === '#ffffff' ? PAPER : c }), ...(c === '#ffffff' ? [] : [svg('path', { class: 't', d, fill: `url(#${this.id}fill)` })])];
      const line = o => { const g = svg('g', { class: (o.o0.g ? 'g' : '') + (o.o0.r ? ' r' : '') }); if (o.fill) g.append(...area(o.fill, o.o0.c)); o.p = svg('path', { class: 'i' }); g.append(o.p); o.e = g; return g; }; this.make = line;
      for (const s of this.S) { s.g = svg('g', {}, ...s.L.map(line)); this.ink.append(s.g); s.c = svg('g', {}, ...s.F.flatMap(f => area(f.d, f.c))); this.colour.append(s.c); }
    }
    /* every line of a step at once, or none of it */
    whole(o, on) { o.p.setAttribute('d', on ? o.o : ''); o.e.classList.toggle('on', on); }
    show(n, now = -1) { this.S.forEach((s, i) => { for (const o of s.L) this.whole(o, i < n); s.c.classList.toggle('on', i < n); s.g.classList.toggle('now', i === now); }); }
    /* when each line starts and ends. A lot of shading goes faster, line by line */
    plan(L, most = 13) { let t = .15, p = this.tip; const T = []; for (const o of L) { const a = o.q[0].p, m = o.o0.w < .65 && L.length > 14, go = Math.min(.5, Math.hypot(a[0] - p[0], a[1] - p[1]) / (m ? 1600 : 900) + (m ? .02 : .1)), len = o.o0.dot ? .16 : Math.max(m ? .07 : .22, o.len / (m ? 700 : 250)); T.push({ o, from: p, t0: t, t1: t + go, t2: t + go + len }); t += go + len; const e = HAND.at(o, 1); p = [e.x, e.y]; } const k = Math.min(1, most / (t || 1)); for (const x of T) { x.t0 *= k; x.t1 *= k; x.t2 *= k; } T.all = t * k; return T; }
    draw(L, { rate = 1, most, ghost, end } = {}) {
      this.job = null; if (!L.length) { end && end(); return 0; } const T = this.plan(L, most); if (calm.matches && !ghost) { for (const o of L) this.whole(o, true); end && end(); return T.all; }
      if (ghost) { this.glow.replaceChildren(...L.map(() => svg('path'))); } this.job = { T, i: 0, t: 0, rate, ghost, end }; this.pencil.classList.remove('off'); run(this); return T.all;
    }
    tick(dt) {
      const j = this.job; if (!j) return; j.t += dt * j.rate; this.busy = false;
      while (j.i < j.T.length) { const x = j.T[j.i]; if (j.t < x.t1) { const k = Math.max(0, (j.t - x.t0) / (x.t1 - x.t0 || 1)), a = x.o.q[0].p, u = k * k * (3 - 2 * k); this.move(x.from[0] + (a[0] - x.from[0]) * u, x.from[1] + (a[1] - x.from[1]) * u, Math.sin(Math.PI * k) * 14); return; }
        const path = j.ghost ? this.glow.children[j.i] : x.o.p; if (j.t < x.t2) { const k = (j.t - x.t1) / (x.t2 - x.t1), p = HAND.at(x.o, k); path.setAttribute('d', HAND.part(x.o.q, Math.max(.001, k), j.ghost ? .25 : 0)); this.move(p.x, p.y, 0); this.busy = true; return; }
        path.setAttribute('d', j.ghost ? HAND.part(x.o.q, 1, .25) : x.o.o); if (!j.ghost) x.o.e.classList.add('on'); const p = HAND.at(x.o, 1); this.move(p.x, p.y, 0); j.i++; }
      this.job = null; if (j.end) j.end();
    }
    move(x, y, up) { this.tip = [x, y]; this.pencil.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - up).toFixed(1)})`); }
    away() { this.pencil.classList.add('off'); }
    stop() { this.job = null; this.busy = false; this.glow.replaceChildren(); this.away(); }
  }
  /* one clock for everything that moves. It stands still when nothing does */
  const alive = new Set(); let clock = 0, before = 0; const run = x => { alive.add(x); if (!clock) { before = performance.now(); clock = requestAnimationFrame(beat); } };
  function beat(now) { const dt = Math.min(.1, (now - before) / 1000); before = now; for (const x of [...alive]) { if (x === turn) { if (!turn.tick(dt)) alive.delete(x); } else if (x.job) { if (!x.held) x.tick(dt); } else alive.delete(x); } scratch(stage.busy && !stage.held); clock = alive.size ? requestAnimationFrame(beat) : 0; if (!clock) scratch(false); }

  /* ---------- what you hear ---------- */
  let ac = null, hiss = null; const opt = store.get('opts', { speed: 1, pace: 1, voice: true, sound: true, here: false });
  const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!hiss) { const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / 90)); const s = ac.createBufferSource(), f = ac.createBiquadFilter(); hiss = ac.createGain(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = .8; hiss.gain.value = 0; s.connect(f).connect(hiss).connect(ac.destination); s.start(); } } catch { } };
  let was = false; const scratch = on => { on = on && opt.sound; if (on === was || !hiss) return; was = on; hiss.gain.setTargetAtTime(on ? .045 : 0, ac.currentTime, .025); };
  const chime = (...n) => { if (!opt.sound || !ac) return; n.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .13; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .015); g.gain.exponentialRampToValueAtTime(.0004, t + .7); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .75); }); };
  const mouth = window.speechSynthesis; let talk = 0, saying = false;
  const hush = () => { clearTimeout(talk); saying = false; try { mouth && mouth.cancel(); } catch { } };
  const tell = text => { hush(); if (!mouth || !opt.voice || !text) return; saying = true; talk = setTimeout(() => { try { const u = new SpeechSynthesisUtterance(text), V = mouth.getVoices().filter(v => /^en/i.test(v.lang)); u.voice = V.find(v => /natural|samantha|google us|aria|jenny/i.test(v.name)) || V.find(v => /US/i.test(v.lang)) || V[0] || null; u.lang = u.voice ? u.voice.lang : 'en-US'; u.rate = .95; u.onend = u.onerror = () => { saying = false; }; mouth.speak(u); if (S.held) mouth.pause(); } catch { saying = false; } talk = setTimeout(() => { saying = false; }, 2500 + text.length * 95); }, 60); };
  /* the screen stays on while your hands are busy */
  let lamp = null; const light = async on => { try { if (on && !lamp && navigator.wakeLock && document.visibilityState === 'visible') { lamp = await navigator.wakeLock.request('screen'); lamp.addEventListener('release', () => { lamp = null; }); } else if (!on && lamp) { const w = lamp; lamp = null; w.release(); } } catch { } };

  /* ---------- the lesson ---------- */
  const S = { l: null, i: -1, phase: 'off', held: false }; let stage, demo;
  const steps = () => stepsOf(S.l), step = () => steps()[S.i], text = (at, say, how) => { $('at').textContent = at; $('say').textContent = say; $('how').textContent = how || ''; $('how').hidden = !how; };
  const words = t => (t || '').split(/\s+/).length;
  const need = i => { const s = steps()[i], L = stage.S[i].L; return Math.round(Math.min(120, Math.max(s.k === 'color' ? 90 : 14, 9 + 4 * stage.plan(L).all + .15 * words(s.how || s.fix)))); };
  /* your turn: a ring that runs out, and the pencil that goes over the new lines again and again */
  const turn = {
    left: 0, all: 0, rest: 0, begin(i) { const pace = +opt.pace; this.free = !pace; this.all = this.left = need(i) * (pace || 1); this.rest = 1.6; $('turn').hidden = false; $('turn').classList.toggle('free', this.free); this.paint(); run(this); },
    paint() { const s = String(Math.ceil(this.left)); if ($('sec').textContent !== s) $('sec').textContent = s; document.querySelector('#turn .left').style.strokeDashoffset = 220 * (1 - this.left / (this.all || 1)); },
    tick(dt) {
      if (S.phase !== 'you') return false; if (S.held) return true;
      if (!stage.job && !calm.matches && step().k !== 'color') { this.rest -= dt; if (this.rest <= 0) { const L = stage.S[S.i].L; if (L.length) stage.draw(L, { rate: .62 * opt.speed, ghost: true, most: 12, end: () => { this.rest = 3; setTimeout(() => { if (!stage.job && S.phase === 'you') { stage.glow.replaceChildren(); stage.away(); } }, 900); } }); this.rest = 3; } }
      if (this.free) return true; this.left = Math.max(0, this.left - dt); this.paint(); if (this.left > 0 || saying) return true; forward(); return false;
    }
  };
  const looks = () => {
    const p = S.phase, n = steps().length, run1 = p !== 'ready' && p !== 'check'; document.body.classList.toggle('in', p !== 'off'); $('play').hidden = $('again').hidden = !run1; $('back').hidden = p === 'ready'; $('back').textContent = p === 'check' ? 'Last step' : 'Step back'; $('play').textContent = S.held ? 'Go on' : 'Pause'; $('turn').hidden = p !== 'you'; $('after').hidden = p !== 'check'; $('desk').classList.toggle('done', p === 'check');
    $('next').textContent = p === 'ready' ? 'Start' : p === 'check' ? (S.l.i + 1 < all.length ? 'Next lesson' : 'Back to the lessons') : p === 'you' ? (S.i + 1 < n ? 'I have drawn it' : 'I have finished') : 'Show it all now'; $('stage').classList.toggle('turn', p === 'you' || p === 'check'); const mine = !!stage.mine.childElementCount; $('undo').hidden = $('wipe').hidden = !opt.here || !mine; $('only').hidden = $('save').hidden = !mine;
    [...$('film').children].forEach((b, i) => b.toggleAttribute('aria-current', i === S.i && run1)); stage.held = S.held; light(run1 && !S.held);
  };
  function open(i, start) {
    if (demo) demo.stop(); hush(); const l = S.l = all[i], lv = levels[l.level], u = lv.units[l.unit]; hue(l.level); $('home').hidden = true; $('lesson').hidden = false; store.set('last', i); document.title = `${l.n} · How to Draw`;
    stage.load(l); S.held = false; S.i = -1; $('only').setAttribute('aria-pressed', 'false'); $('stage').classList.remove('only'); $('name').textContent = `Level ${l.level + 1}, ${u.n}`; $('home2').href = '#level-' + (l.level + 1);
    const near = (id, k, w) => { const o = all[i + k]; $(id).hidden = !o; if (o) { $(id).href = '#lesson-' + (o.i + 1); $(id).textContent = `${w}: ${o.n}`; } }; near('prevL', -1, 'Lesson before'); near('nextL', 1, 'Next lesson');
    $('film').replaceChildren(...stepsOf(l).map((s, k) => el('button', { 'aria-label': `Step ${k + 1}: ${s.say}`, onclick: () => { wake(); watch(k); } }, picture(l, k, k), el('b', { text: k + 1 + '. ' + (s.k === 'oops' ? 'What goes wrong' : s.say.replace(/\.$/, '')) }))));
    start ? watch(0) : ready();
  }
  function ready() {
    S.phase = 'ready'; S.i = -1; S.held = false; const l = S.l, n = stepsOf(l).length; stage.stop(); stage.show(0); let sec = 0; for (let k = 0; k < n; k++) sec += need(k) * (+opt.pace || 1) + stage.plan(stage.S[k].L).all / opt.speed;
    text(`Lesson ${l.i + 1} of ${all.length}`, l.n, l.project ? `A whole drawing, line by line. ${l.goal}` : l.goal); $('turn').hidden = true; looks(); replay(() => { }); $('at').textContent += `. ${n} steps, about ${Math.max(2, Math.round(sec / 60))} minutes. You need paper, a pencil and an eraser.`;
  }
  /* the whole picture in a few seconds */
  function replay(end) { stage.show(0); const L = stage.S.flatMap((s, i) => s.L); const colour = () => stage.S.forEach(s => s.c.classList.add('on')); if (calm.matches) { stage.show(99); return end(); } stage.draw(L, { rate: 1, most: Math.min(6, 2 + L.length * .12), end: () => { colour(); stage.away(); end(); } }); }
  function watch(i) {
    S.phase = 'watch'; S.i = i; S.held = false; const s = step(), n = steps().length; stage.stop(); stage.show(i, i); stage.bad.classList.add('gone'); const at = `Step ${i + 1} of ${n}`, go = () => { if (s.k === 'color') { stage.S[i].c.classList.add('on'); return you(); } stage.draw(stage.S[i].L, { rate: +opt.speed, end: you }); };
    if (s.k === 'oops') {
      S.phase = 'wrong'; text(at + '. What often goes wrong', s.say, ''); stage.B = stage.B || strokes(S.l, true); const B = stage.B[i].L; stage.bad.replaceChildren(...B.map(stage.make)); stage.bad.classList.remove('gone'); tell('What often goes wrong. ' + s.say);
      stage.draw(B, { rate: +opt.speed, end: () => { S.rest = 1.8 + words(s.say) * .2; hold(() => { stage.bad.classList.add('gone'); S.phase = 'watch'; text(at + '. How to put it right', s.fix, ''); tell(s.fix); looks(); go(); }); } });
    } else { text(at, s.say, s.how); tell(s.say); go(); }
    looks(); if (scrollY > 120) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  /* wait a little. Pause and stepping on stop it */
  const pause = { job: null, tick(dt) { const j = this.job; j.t -= dt; if (j.t <= 0 && !saying) { this.job = null; j.end(); } } }, hold = end => { pause.job = { t: S.rest, end }; run(pause); };
  function you() { if (S.phase !== 'watch') return; const s = step(); S.phase = 'you'; $('turnSay').textContent = +opt.pace ? 'Your turn. Draw it on your own paper.' : 'Your turn. Draw it on your own paper, and press the button when you have it.'; if (opt.here) $('turnSay').textContent = 'Your turn. Go over the pale lines.'; looks(); turn.begin(S.i); if (s.k !== 'oops') tell((s.k === 'color' ? 'Color it in. ' : '') + s.how); chime(660); }
  function check() {
    S.phase = 'check'; S.i = steps().length; S.held = false; pause.job = null; const l = S.l, lv = levels[l.level], mine = lv.units.flatMap(u => u.lessons), full = mine.every(isDone); done[key(l)] = Date.now(); store.set('done', done); stage.stop(); const now = mine.every(isDone), total = all.filter(isDone).length;
    if (now && !full) text(`All 50 lessons of level ${l.level + 1} are done`, total === all.length ? 'You have done all 500 lessons.' : `You have finished ${lv.n}.`, total === all.length ? 'Put your first drawing next to your last one, and look at how far you have come.' : `Next comes ${levels[l.level + 1] ? 'level ' + (l.level + 2) + ', ' + levels[l.level + 1].n + '. ' + levels[l.level + 1].about : 'whatever you want to draw'}`);
    else text(`Finished. ${total} of ${all.length} lessons done`, l.look || 'Hold your drawing at arm’s length. What do you like best about it?', 'Look at your own drawing and at this one. If something is not right yet, draw only that part again.');
    looks(); chime(523, 659, 784); tell(l.look || 'Finished. What do you like best about your drawing?'); replay(() => { });
  }
  function forward() {
    wake(); pause.job = null; if (S.phase === 'ready') return watch(0); if (S.phase === 'check') { location.hash = S.l.i + 1 < all.length ? '#lesson-' + (S.l.i + 2) : '#level-1'; return; }
    if (S.phase === 'you') return S.i + 1 < steps().length ? watch(S.i + 1) : check();
    /* still drawing: put the whole step there at once */
    S.held = false; stage.stop(); stage.bad.classList.add('gone'); const s = step(); if (s.k === 'oops') { text(`Step ${S.i + 1} of ${steps().length}. How to put it right`, s.fix, ''); tell(s.fix); } stage.show(S.i + 1, S.i); S.phase = 'watch'; you();
  }
  const backward = () => { pause.job = null; if (S.phase === 'ready') return; if (S.i <= 0) return ready(); watch(S.i - 1); };
  const holdIt = on => { if (!/^(watch|wrong|you)$/.test(S.phase)) return; S.held = on; stage.held = on; pause.held = on; try { mouth && (on ? mouth.pause() : mouth.resume()); } catch { } looks(); if (!on) { run(stage); if (S.phase === 'you') run(turn); if (pause.job) run(pause); } };

  /* ---------- drawing on the screen ---------- */
  function pen(e) {
    if (!opt.here || e.button > 0 || !e.isPrimary) return; e.preventDefault(); const at = ev => { const m = $('stage').getScreenCTM().inverse(), p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [p.x, p.y]; }, P = [at(e)], path = svg('path'); stage.mine.append(path); if (e.pressure && e.pointerType === 'pen') path.style.strokeWidth = 1.6 + 3.6 * e.pressure;
    const put = () => { path.setAttribute('d', P.length < 2 ? `M${P[0][0]} ${P[0][1]}h.1` : 'M' + P[0].map(v => v.toFixed(1)).join(' ') + P.slice(1).map((p, i) => { const q = P[i + 2] || p; return `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }).join('')); }; put();
    const go = ev => { for (const v of ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev]) { const p = at(v), q = P[P.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) P.push(p); } put(); }, end = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); looks(); }; addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  function saveMine() {
    const c = el('canvas'); /* 4K */ c.width = 3840; c.height = 3072; const x = c.getContext('2d'); x.fillStyle = PAPER; x.fillRect(0, 0, 3840, 3072); x.scale(7.68, 7.68); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#27508f'; for (const p of stage.mine.children) { x.lineWidth = parseFloat(p.style.strokeWidth) || 3.2; x.stroke(new Path2D(p.getAttribute('d'))); }
    c.toBlob(b => { const a = el('a', { href: URL.createObjectURL(b), download: 'my drawing - ' + S.l.n.replace(/[^\w -]/g, '') + '.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }
  function paperOut() { const l = S.l; $('print').replaceChildren(el('h1', { text: `${l.i + 1}. ${l.n}` }), el('p', { text: l.goal }), el('ol', {}, ...stepsOf(l).map((s, k) => { const c = el('canvas'); Object.defineProperty(c, 'clientWidth', { value: 340 }); small(c, l, k, k); return el('li', {}, c, el('b', { text: `${k + 1}. ${s.k === 'oops' ? s.fix : s.say}` }), s.how || '', ''); })), el('p', { text: l.look || '' })); print(); }

  /* ---------- the map ---------- */
  const tile = l => el('a', { class: 'tile' + (isDone(l) ? ' ok' : '') + (l === nextUp() ? ' next' : ''), href: '#lesson-' + (l.i + 1), style: `--h:${HUE[l.level]}` }, picture(l), el('span', { text: l.n }), el('small', { text: 'Lesson ' + (l.i + 1) }));
  let at = 0, seen = 0;
  function level(k) {
    at = k; const lv = levels[k]; hue(k); $('levels').replaceChildren(...levels.map((v, i) => { const L = v.units.flatMap(u => u.lessons), n = L.filter(isDone).length; return el('a', { href: '#level-' + (i + 1), style: `--h:${HUE[i]}`, 'aria-current': i === k ? 'true' : null }, el('b', { text: i + 1 }), el('span', { text: v.n }), el('i', { text: n ? `${n} of ${L.length} done` : `${L.length} lessons` })); }));
    $('open').replaceChildren(el('h2', { text: lv.n }), el('p', { text: lv.about }), ...lv.units.map(u => el('section', { class: 'unit' }, el('h3', { text: u.n }), el('p', { text: u.about }), el('div', { class: 'tiles' }, ...u.lessons.map(tile)))));
  }
  function find() {
    const q = $('q').value.toLowerCase().match(/[a-z0-9]+/g); if (!q) return level(at); const has = l => { const a = (l.n + ' ' + levels[l.level].units[l.unit].n).toLowerCase(), b = (l.goal + ' ' + l.steps.map(s => s.say).join(' ')).toLowerCase(); let s = 0; for (const w of q) { const v = w.length > 3 ? w.replace(/(es|s)$/, '') : w, r = new RegExp('\\b' + v); if (r.test(a)) s += 3; else if (r.test(b)) s += 1; else return 0; } return s; };
    const hit = all.map(l => [has(l), l]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).map(x => x[1]); $('open').replaceChildren(el('h2', { text: hit.length ? `${hit.length} ${hit.length === 1 ? 'lesson' : 'lessons'} found` : 'No lesson with that word' }), el('p', { text: hit.length ? '' : 'Try a shorter word, such as face, tree, box or shadow.' }), el('div', { class: 'tiles' }, ...hit.slice(0, 60).map(tile)));
  }
  function show(k) { const l = nextUp(), n = all.filter(isDone).length; demo.held = false; demo.load(l); const loop = i => { if ($('home').hidden) return; if (i >= demo.S.length) { demo.S.forEach(s => s.c.classList.add('on')); demo.away(); pauseDemo.job = { t: 3.5, end: () => loop(0) }; return run(pauseDemo); } if (!i) demo.show(0); demo.draw(demo.S[i].L, { rate: 1.15, most: 6, end: () => loop(i + 1) }); }; if (calm.matches) demo.show(99); else loop(0);
    $('go').href = $('demoLink').href = '#lesson-' + (l.i + 1); $('go').textContent = n || l.i ? `Go on with lesson ${l.i + 1}` : 'Start with lesson 1'; $('goSay').textContent = `${l.n}: ${l.goal[0].toLowerCase()}${l.goal.slice(1)}`; $('count').textContent = n ? `${n} of ${all.length} lessons done` : ''; }
  const pauseDemo = { job: null, tick(dt) { const j = this.job; j.t -= dt; if (j.t <= 0) { this.job = null; j.end(); } } };
  function home(k) { hush(); S.phase = 'off'; pause.job = null; stage.stop(); light(false); document.body.classList.remove('in'); const from = $('home').hidden; $('lesson').hidden = true; $('home').hidden = false; document.title = 'How to Draw'; const last = S.l; S.l = null; $('q').value = ''; level(k); if (from) { show(k); if (last && last.level === k && seen) scrollTo(0, seen); else if (last) scrollTo(0, 0); } }
  function route(first) { const m = /^#(lesson|level)-(\d+)$/.exec(location.hash), n = m ? +m[2] - 1 : 0; if (m && m[1] === 'lesson' && all[n]) { if (!$('home').hidden) seen = scrollY; pauseDemo.job = null; open(n); scrollTo(0, 0); } else { const there = !$('home').hidden; home(m && levels[n] ? n : nextUp().level); if (there && !first) { const big = innerWidth > 900, to = big ? $('map') : $('open'); if (!big || to.getBoundingClientRect().top < 0) to.scrollIntoView(); const a = $('levels').querySelector('[aria-current]'); if (a) a.focus({ preventScroll: true }); } } }

  /* ---------- go ---------- */
  for (const w of document.querySelectorAll('.wire')) { w.setAttribute('viewBox', '0 0 500 30'); w.setAttribute('preserveAspectRatio', 'none'); let h = ''; for (let i = 0; i < 24; i++) { const x = 16 + i * 20.35; h += `<circle cx="${x}" cy="21" r="3.1" fill="#4a4f52"/><path d="M${x} 21C${x - 5} 8 ${x - 2.5} 1 ${x + 1.5} 1S${x + 6.5} 10 ${x + 3} 20" fill="none" stroke="var(--wire)" stroke-width="1.9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; } w.innerHTML = h; }
  stage = new Paper($('stage')); demo = new Paper($('demo'));
  const keep = () => store.set('opts', opt), box = (id, f) => { $(id).setAttribute('aria-pressed', !!opt[id]); $(id).onclick = () => { opt[id] = !opt[id]; $(id).setAttribute('aria-pressed', opt[id]); keep(); f && f(); }; };
  { const B = [...$('tone').children], say = () => B.forEach(b => b.setAttribute('aria-pressed', (b.dataset.t === 'graphite') === tone.lead)); $('tone').onclick = e => { const b = e.target.closest('button'); if (!b || (b.dataset.t === 'graphite') === tone.lead) return; tone.set(b.dataset.t === 'graphite'); say(); document.querySelectorAll('#open canvas').forEach(c => { if (c.width > 5) c.paint?.(); }); }; say(); }
  /* pointing at a picture in graphite brings out its colors */
  { const at = (e, hue) => { const b = e.target.closest?.('.tile'), c = b?.querySelector('canvas'); if (c && tone.lead && c.width > 5 && !b.contains(e.relatedTarget)) c.paint?.(hue); }; $('open').addEventListener('pointerover', e => { if (e.pointerType !== 'touch') at(e, true); }); $('open').addEventListener('pointerout', e => at(e, false)); $('open').addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) at(e, true); }); $('open').addEventListener('focusout', e => at(e, false)); }
  if (!mouth) $('voice').hidden = true; const onHere = () => { $('stage').classList.toggle('here', opt.here); if (S.l) looks(); if (S.phase === 'you') $('turnSay').textContent = opt.here ? 'Your turn. Go over the pale lines.' : 'Your turn. Draw it on your own paper.'; };
  box('voice', () => { if (!opt.voice) hush(); else if (S.phase === 'you' || S.phase === 'watch') tell($('say').textContent + ' ' + $('how').textContent); }); box('sound', wake); box('here', onHere); onHere();
  for (const id of ['speed', 'pace']) { $(id).value = String(opt[id]).replace(/^0\./, '.'); if ($(id).selectedIndex < 0) $(id).value = '1'; $(id).onchange = () => { opt[id] = +$(id).value; keep(); if (id === 'pace' && S.phase === 'you') turn.begin(S.i); if (id === 'speed' && stage.job && !stage.job.ghost) stage.job.rate = opt.speed; if (S.phase === 'ready') ready(); }; }
  $('next').onclick = forward; $('back').onclick = backward; $('again').onclick = () => { wake(); pause.job = null; watch(S.i); }; $('play').onclick = () => { wake(); holdIt(!S.held); }; $('once').onclick = () => { stage.mine.replaceChildren(); watch(0); }; $('save').onclick = saveMine; $('paperOut').onclick = paperOut;
  $('only').onclick = () => { const on = $('stage').classList.toggle('only'); $('only').setAttribute('aria-pressed', on); }; $('undo').onclick = () => { stage.mine.lastChild && stage.mine.lastChild.remove(); looks(); }; $('wipe').onclick = () => { stage.mine.replaceChildren(); looks(); }; $('stage').addEventListener('pointerdown', pen); $('q').oninput = find;
  /* after a click with the mouse or a finger the space bar means pause again, not the same button once more */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#lesson button'); if (b && e.detail) b.blur(); });
  addEventListener('keydown', e => { if (!S.l || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === ' ' && !/^(BUTTON|A)$/.test(e.target.tagName)) { e.preventDefault(); S.phase === 'ready' || S.phase === 'check' ? forward() : holdIt(!S.held); } else if (e.key === 'ArrowRight') { e.preventDefault(); forward(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); backward(); } else if (e.key.toLowerCase() === 'r' && S.i >= 0 && S.phase !== 'check') watch(S.i); });
  addEventListener('hashchange', () => route()); document.addEventListener('visibilitychange', () => { if (document.hidden && S.l) holdIt(true); }); addEventListener('pagehide', hush); let wide = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - wide) < 60) return; wide = innerWidth; for (const c of document.querySelectorAll('.tile canvas,#film canvas')) eye.observe(c); });
  route(true); window.HOWTO = { S, stage, turn, all, levels, forward, opt };
})();
