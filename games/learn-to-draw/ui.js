/* The controls of the page that a browser does not have: a row of choices instead of a list that must be opened, the shading scale for the difficulty, pencil stubs, and the menus at the top.
   The rest of the app goes on using the plain lists behind them. Produced by Jack Orville Rose Jr */
const UI = (() => {
  const $ = id => document.getElementById(id), V = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'), H = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
  /* the list stays, out of sight. Whoever sets its value or hides it changes what is shown */
  const behind = (s, show, box) => { s.style.display = 'none'; s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); Object.defineProperty(s, 'value', { configurable: true, get() { return V.get.call(this); }, set(x) { V.set.call(this, x); show(); } }); Object.defineProperty(s, 'hidden', { configurable: true, get() { return H.get.call(this); }, set(x) { H.set.call(this, x); box.hidden = x; } }); box.hidden = H.get.call(s); s.addEventListener('change', show); show(); };
  const pick = (s, v) => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); };

  /* a few choices side by side */
  function choice(s, names = {}) {
    if (!s) return; const g = document.createElement('span'); g.className = 'choice'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', s.getAttribute('aria-label') || ''); g.innerHTML = [...s.options].map(o => `<button type="button" role="radio" data-v="${o.value}">${names[o.value] || o.textContent}</button>`).join(''); s.after(g);
    const B = [...g.children]; behind(s, () => B.forEach(b => { const on = b.dataset.v === V.get.call(s); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }), g);
    g.onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.v !== s.value) pick(s, b.dataset.v); };
    g.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const n = B[(B.findIndex(b => b.dataset.v === s.value) + d + B.length) % B.length]; pick(s, n.dataset.v); n.focus(); };
    return g;
  }

  /* how much there is to draw: the boxes of a shading scale, from one line to a full box. Pressing the marked one again takes the choice back */
  const HATCH = ['M5 23 23 5', 'M3 15 15 3M9 25 25 9', 'M3 9 9 3M3 17 17 3M3 25 25 3M11 25 25 11M19 25 25 19', 'M3 9 9 3M3 17 17 3M3 25 25 3M11 25 25 11M19 25 25 19M3 19 9 25M3 11 17 25M3 3 25 25M11 3 25 17M19 3 25 9'];
  function scale(box, s) {
    const L = [...s.options].filter(o => o.value), word = document.createElement('span'); box.innerHTML = L.map((o, i) => `<button type="button" data-v="${o.value}" aria-label="${o.textContent}" title="${o.textContent}"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="${HATCH[i]}"/></svg></button>`).join(''); box.append(word); const B = [...box.querySelectorAll('button')];
    behind(s, () => { const v = V.get.call(s); B.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); word.textContent = s.options[s.selectedIndex]?.textContent || ''; }, box); box.onclick = e => { const b = e.target.closest('button'); if (b) pick(s, b.dataset.v === s.value ? '' : b.dataset.v); };
  }

  /* one to ten, as ten strokes of a pencil that get longer. Behind them lies an ordinary slider */
  function ten(input, word) {
    const box = document.createElement('span'), n = document.createElement('b'), say = document.createElement('span'), bars = document.createElement('span'); box.className = 'ten'; say.className = 'say'; say.textContent = word; bars.className = 'bars'; input.before(box); bars.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="height:${7 + i * 1.7}px"></i>`).join(''); bars.append(input); box.append(say, bars, n); input.setAttribute('aria-label', input.getAttribute('aria-label') || word);
    const P = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), show = () => { const v = +P.get.call(input); [...bars.querySelectorAll('i')].forEach((b, i) => b.classList.toggle('on', i < v)); n.textContent = v; input.setAttribute('aria-valuetext', `${v} of 10`); };
    Object.defineProperty(input, 'value', { configurable: true, get() { return P.get.call(this); }, set(x) { P.set.call(this, x); show(); } }); input.addEventListener('input', show); input.addEventListener('keydown', e => e.stopPropagation()); show(); return box;
  }

  /* the wire of a pad as a timeline: a hole for every step, and a loop of wire through each one that is done */
  function wire(svg, w, n, step) {
    if (!w || !n) return; const r = v => Math.round(v * 10) / 10, m = Math.min(n, Math.floor((w - 24) / 13)), at = Math.min(m - 1, Math.floor((step - 1) / Math.max(1, n - 1) * (m - 1) + 1e-6)), gap = (w - 24) / m, k = Math.min(1.35, Math.max(1, gap / 16)); let d = '';
    for (let i = 0; i < m; i++) { const x = r(12 + gap * (i + .5)); d += `<rect class="hole" x="${r(x - 3 * k)}" y="${27 - 3.5 * k}" width="${6 * k}" height="${7 * k}"/>`; if (i <= at) for (const o of [-1.7 * k, 1.7 * k]) d += `<path class="loop${i === at ? ' here' : ''}" d="M${r(x + o)} 27C${r(x + o - 7 * k)} 18 ${r(x + o - 6 * k)} -9 ${r(x + o + .5)} -9S${r(x + o + 5 * k)} 4 ${r(x + o + 3 * k)} 9"/>`; } svg.innerHTML = d;
  }

  /* a colored pencil, cut with a knife and standing up */
  const stub = c => `<svg viewBox="0 0 14 60" aria-hidden="true"><path d="M7 0 13 20H1Z" fill="#f2dcc0"/><path d="M7 0 13 20H9Z" fill="#d6b388"/><path d="M7 0 9.200 7.400H4.800Z" fill="${c}"/><path d="M1 19 5 15 9 18.500 13 14.500V60H1Z" fill="${c}"/><path d="M1 19 5 15V60H1Z" fill="#fff" opacity=".22"/><path d="M9 18.500 13 14.500V60H9Z" opacity=".18"/></svg>`;

  /* things that fold out: they close again with Esc, with a press beside them, and when something in them is chosen */
  const open = new Set(), menu = document.querySelector('script[data-game]')?.dataset;
  const shut = (o, back) => { if (!open.delete(o)) return; o.p.classList.remove('open'); o.b.setAttribute('aria-expanded', 'false'); if (back) o.b.focus(); if (!open.size && menu) menu.esc = '1'; };
  function fold(b, p, stay) { const o = { b, p, shut: () => shut(o) }; b.onclick = () => { if (open.has(o)) return shut(o); open.add(o); p.classList.add('open'); b.setAttribute('aria-expanded', 'true'); if (menu) menu.esc = ''; }; if (!stay) p.addEventListener('click', e => { const x = e.target.closest('a,button'); if (x && !x.hasAttribute('aria-expanded')) [...open].forEach(o => shut(o)); }); return o; }
  addEventListener('pointerdown', e => [...open].forEach(o => { if (!o.p.contains(e.target) && !o.b.contains(e.target)) shut(o); }), true);
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !open.size) return; e.preventDefault(); e.stopPropagation(); shut([...open].pop(), true); }, true);

  /* at the top there is one row. What does not fit goes into one menu: on a phone everything but the search. The heart then moves down to the speed */
  if ($('menu')) {
    fold($('makesBtn'), $('makes')); fold($('menuBtn'), $('menu'));
    const small = matchMedia('(max-width:760px),(max-height:520px) and (min-width:560px)'), mid = matchMedia('(max-width:1319px)'), up = matchMedia('(max-width:760px),(max-width:900px) and (min-height:900px),(max-height:520px) and (min-width:560px)'), ALL = [...$('browse').children, ...$('ways').children];
    const put = () => { $('askQ').placeholder = innerWidth < 1181 ? 'Find a drawing' : 'What do you want to draw?'; [...open].forEach(o => shut(o)); for (const e of ALL) (small.matches || (mid.matches && !e.hasAttribute('data-keep')) ? $('menu') : $(e.dataset.at)).append(e); if (up.matches) $('optBtn').before($('fav')); else $('who').append($('fav')); };
    put(); for (const m of [small, mid, up, matchMedia('(max-width:1180px)')]) m.addEventListener('change', put);
  }
  return { choice, scale, stub, ten, fold, wire };
})();
