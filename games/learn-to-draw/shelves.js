/* The drop-down over a drawing: every category on the left (on a phone in a list), and its pictures on the right, in a grid that scrolls inside itself.
   Only the pictures that can be seen exist, so a category may have thousands. harmony.js hands over what is needed in `api`. Produced by Jack Orville Rose Jr */
const SHELVES = api => {
  const { $, crew, refOf, canvas, free, esc, SHELF, INDEX, ORDER, MINE, FAV, hueOn, inColor, done, keysOf, listed, row, slowly, whole, here, list } = api;
  const P = $('shelves'), C = $('shCats'), S = $('shCat'), G = $('shGrid'), A = $('shAll'), kept = new Map(), live = new Map(); let t = -1, L = [], w = 0, h = 0, cols = 1, mid = 0, asked = 0; const GAP = 12;
  UI.fold($('listBtn'), P, true); $('listBtn').addEventListener('click', () => P.classList.contains('open') ? show() : wipe());
  const wipe = () => { live.forEach(b => { b.job?.drop?.(); b.remove(); }); live.clear(); };

  /* the list of categories, in the order of the gallery. A search or a small group that the drawing was opened from stands above them */
  let now = null;
  function names() {
    const at = new Map(SHELF.map((s, i) => [s.name, i])), one = (i, img) => `<button data-t="${i}"><img src="${img}" alt="" loading="lazy" decoding="async"><span>${esc(SHELF[i].name)}</span><small>${(i === FAV || i === MINE ? row(i).length : SHELF[i].n).toLocaleString()}</small></button>`, opt = i => `<option value="${i}">${esc(SHELF[i].name)}</option>`;
    const G1 = INDEX.map(([n, l]) => [n, l.split('|').map(x => at.get(x)).filter(i => i !== undefined)]), rest = ORDER.filter(i => i !== MINE && !G1.some(([, l]) => l.includes(i))), own = [FAV, MINE].filter(i => row(i).length); if (rest.length) G1.push(['More', rest]);
    const mine = now && !(now.t >= 0) ? now : null;
    C.innerHTML = (mine ? `<h3>Where you came from</h3><button data-t="ctx"><i></i><span>${esc(mine.name)}</span><small>${mine.L.length.toLocaleString()}</small></button>` : '') + (own.length ? '<h3>Yours</h3>' + own.map(i => one(i, i === FAV ? 'covers/favorites.webp' : 'mine-cover.webp')).join('') : '') + G1.map(([n, l]) => `<h3>${esc(n)}</h3>${l.map(i => one(i, 'built/' + SHELF[i].cover)).join('')}`).join('');
    S.innerHTML = (mine ? `<option value="ctx">${esc(mine.name)}</option>` : '') + own.map(opt).join('') + G1.map(([n, l]) => `<optgroup label="${esc(n)}">${l.map(opt).join('')}</optgroup>`).join('');
  }
  async function show() {
    const my = ++asked; if (!C.children.length) A.innerHTML = '<p>Getting the list of drawings…</p>'; await listed; if (my !== asked || !P.classList.contains('open')) return;
    now = list(); names(); pick(now ? now.t >= 0 ? now.t : 'ctx' : ORDER[0]); const b = C.querySelector('[aria-current]'); if (b) C.scrollTop = b.offsetTop - C.clientHeight / 2; A.querySelector('[aria-current]')?.focus({ preventScroll: true });
  }
  function pick(k) {
    t = k; L = k === 'ctx' ? now.L : row(k); for (const b of C.querySelectorAll('button')) b.dataset.t === String(k) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); S.value = k; A.innerHTML = ''; wipe(); size(true); A.style.height = Math.max(0, Math.ceil(L.length / cols) * h - GAP) + 'px';
    const i = L.findIndex(f => f.id === here()?.id); G.scrollTop = i < 0 ? 0 : Math.max(0, Math.floor(i / cols) * h - G.clientHeight / 2 + h / 2); draw();
  }
  function size(force) { const W = G.clientWidth - 28; if (W <= 0) return false; const c = Math.max(3, Math.floor((W + GAP) / (112 + GAP))), n = (W - GAP * (c - 1)) / c; if (!force && Math.abs(n - w) < .5 && c === cols) return false; cols = c; w = n; h = Math.round(n) + 22 + GAP; return true; }
  function draw() {
    if (!P.classList.contains('open') || !w) return; A.style.height = Math.max(0, Math.ceil(L.length / cols) * h - GAP) + 'px'; const top = G.scrollTop - 14, V = G.clientHeight, a = Math.max(0, Math.floor((top - V * .5) / h)) * cols, z = Math.min(L.length, Math.ceil((top + V * 1.6) / h) * cols), want = new Set(); mid = (top + V / 2) / h;
    for (let i = a; i < z; i++) want.add(L[i].id); live.forEach((b, id) => { if (!want.has(id) && b !== document.activeElement) { b.job?.drop?.(); b.remove(); live.delete(id); } });
    const add = document.createDocumentFragment(), me = here()?.id; for (let i = a; i < z; i++) { const f = L[i]; let b = live.get(f.id); if (!b) { b = cell(f); live.set(f.id, b); add.append(b); } b.row = Math.floor(i / cols); b.style.cssText = `width:${w}px;transform:translate(${(i % cols) * (w + GAP)}px,${b.row * h}px)`; b.firstChild.style.height = Math.round(w) + 'px'; f.id === me ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); } A.append(add);
  }
  function cell(f) {
    const b = document.createElement('button'); b.f = f; b.innerHTML = `<span class="cv"></span><b>${esc(f.n)}</b>`; b.title = f.n; const had = kept.get(f.id); if (had && had.width >= w) { b.firstChild.append(had); return b; }
    const k = Math.min(2, devicePixelRatio || 1), px = Math.round(w * k), rank = () => -2e6 + Math.abs((b.row ?? 0) - mid), one = () => crew.ask({ job: 'thumb', r: refOf(f), w: px, h: px }, rank), job = b.job = f.own ? slowly(f, one, rank) : f.mix?.placed ? Object.assign(whole(f).then(one), { drop() { } }) : one();
    job.then(im => { if (!b.isConnected) return free(im); const c = canvas(im); kept.set(f.id, c); if (kept.size > 400) kept.delete(kept.keys().next().value); b.firstChild.replaceChildren(c); }, () => { }); return b;
  }
  let due = 0; const soon = () => { if (!due) due = requestAnimationFrame(() => { due = 0; draw(); }); }; G.addEventListener('scroll', soon, { passive: true }); new ResizeObserver(() => { if (size()) { wipe(); draw(); } else soon(); }).observe(G);
  C.onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.t === 'ctx' ? 'ctx' : +b.dataset.t); }; S.onchange = () => pick(S.value === 'ctx' ? 'ctx' : +S.value);
  A.onclick = e => { const b = e.target.closest('button'); if (!b) return; $('listBtn').click(); $('listBtn').focus({ preventScroll: true }); if (t === 'ctx') api.keep(b.f); else t === FAV ? api.fav(b.f) : api.open(b.f); };
  hueOn(A, 'button', (b, c) => [b.f.id, inColor(b.f, undefined, c)]);
  return { forget() { kept.clear(); if (P.classList.contains('open')) { wipe(); draw(); } } };
};
