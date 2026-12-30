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

  /* a colored pencil, cut with a knife and standing up */
  const stub = c => `<svg viewBox="0 0 14 60" aria-hidden="true"><path d="M7 0 13 20H1Z" fill="#f2dcc0"/><path d="M7 0 13 20H9Z" fill="#d6b388"/><path d="M7 0 9.200 7.400H4.800Z" fill="${c}"/><path d="M1 19 5 15 9 18.500 13 14.500V60H1Z" fill="${c}"/><path d="M1 19 5 15V60H1Z" fill="#fff" opacity=".22"/><path d="M9 18.500 13 14.500V60H9Z" opacity=".18"/></svg>`;

  /* things that fold out: they close again with Esc, with a press beside them, and when something in them is chosen */
  const open = new Set(), menu = document.querySelector('script[data-game]')?.dataset;
  const shut = (o, back) => { if (!open.delete(o)) return; o.p.classList.remove('open'); o.b.setAttribute('aria-expanded', 'false'); if (back) o.b.focus(); if (!open.size && menu) menu.esc = '1'; };
  function fold(b, p) { const o = { b, p }; b.onclick = () => { if (open.has(o)) return shut(o); open.add(o); p.classList.add('open'); b.setAttribute('aria-expanded', 'true'); if (menu) menu.esc = ''; }; p.addEventListener('click', e => { const x = e.target.closest('a,button'); if (x && !x.hasAttribute('aria-expanded')) [...open].forEach(o => shut(o)); }); return o; }
  addEventListener('pointerdown', e => [...open].forEach(o => { if (!o.p.contains(e.target) && !o.b.contains(e.target)) shut(o); }), true);
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !open.size) return; e.preventDefault(); e.stopPropagation(); shut([...open].pop(), true); }, true);

  /* at the top: on a phone everything but the search goes into one menu */
  if ($('menu')) {
    fold($('makesBtn'), $('makes')); fold($('menuBtn'), $('menu')); const small = matchMedia('(max-width:760px),(max-height:520px) and (min-width:560px)'), put = () => { $('askQ').placeholder = small.matches || innerWidth < 1181 ? 'Find a drawing' : 'What do you want to draw?'; [...open].forEach(o => shut(o)); if (small.matches) $('menu').append(...$('browse').children, ...$('ways').children); else if ($('menu').children.length) { const M = [...$('menu').children]; $('browse').append(...M.filter(e => e.dataset.at === 'browse')); $('ways').append(...M.filter(e => e.dataset.at === 'ways')); } }; put(); small.addEventListener('change', put); matchMedia('(max-width:1180px)').addEventListener('change', put);
  }
  return { choice, scale, stub };
})();
