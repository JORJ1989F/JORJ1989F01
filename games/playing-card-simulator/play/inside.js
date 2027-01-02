'use strict';
/* Runs first inside every game page. It gives the page the helpers it had in
   PlaySomething! Beta and tells the table (stage.js, in the parent) what changed. */
(() => {
  const P = window.parent, go = P.playing || {}, $ = i => document.getElementById(i);
  window.__cur = go.id; document.documentElement.dataset.g = go.id || ''; if (go.adv) window.__ADV = go.adv; /* board games for two: against the computer, or the second player sits at the same device */
  const foe = !go.pair || go.adv || go.rand ? null : go.here ? ['two', 'pvp'] : go.auto ? ['cpu'] : null;
  if (go.auto && !go.rand && !foe) window.__AUTOPLAY = true; if (go.rand) window.__RANDMODE = true;
  const tell = (name, ...a) => { try { return P.stage && P.stage[name] && P.stage[name](...a); } catch (e) { console.error(e); } };
  window.__advWin = () => tell('won');
  /* a big casino win also plays a win effect, but only the chip goal finishes those levels */
  window.__fxw = (fx, style) => { if (!(window.__ADV && window.__ADV.goal)) window.__advWin(); tell('effect', style, fx); };
  window.__sfx = { flick() { } }; window.__dealSnd = () => tell('dealt');
  window.__T = window.__T || null;
  /* Random mode: any mode, any board, any option */
  const any = a => a[Math.floor(Math.random() * a.length)];
  window.__rnd = () => {
    if (!window.__RANDMODE) return; window.__RANDMODE = false; const m = $('menu'); if (!m) return;
    try {
      const modes = [...m.querySelectorAll('[data-mode]')]; if (modes.length) any(modes).click();
      const boards = [...m.querySelectorAll('button')].find(b => b.dataset.rand); if (boards) boards.click();
      if (!modes.length) for (const s of [...m.querySelectorAll('.seg')].filter(s => s.children.length > 1 && s.dataset.k)) any([...s.children]).click();
      const pick = m.querySelectorAll('[data-board]'); if (!boards && pick.length) any([...pick]).click();
    } catch (e) { console.error(e); }
  };

  /* ---- plain words: the app has no picture icons ---- */
  const ICON = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{265F}\u{2667}-\u{26FF}\u{2700}-\u{2712}\u{2717}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{25A0}-\u{25B7}\u{25B9}-\u{25FF}\u{21C4}\u{21BA}\u{21BB}\u{21B6}\u{2934}\u{FE0F}\u{200D}\u{20E3}]/gu;
  const clean = t => t.replace(/[0-9]\uFE0F?\u20E3/g, '').replace(/\u2764\uFE0F?/g, '\u2665').replace(ICON, '').replace(/\bYou (re-roll|roll|score|stay|lose|win|reach|keep|open|think|move|bank|hold|pass|take|play|draw|finish|challenge|bid|bring|call|raise|check|fold|bet|post|show|act|ante|complete)(e?s)\b/g, 'You $1').replace(/\bYou is\b/g, 'You are').replace(/\bYou has\b/g, 'You have').replace(/ {2,}/g, ' ');
  const plain = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (n.parentElement.closest('.cd,.uc,.card,.pc')) continue; const v = clean(n.data); if (/^\s*[\u21bb\u21ba]\s*$/.test(n.data) && n.parentElement.classList.contains('slot')) n.parentElement.dataset.again = '1'; if (v !== n.data) n.data = /^\s/.test(n.data) && n.previousSibling ? ' ' + v.trimStart() : v.trimStart(); } };
  window.insideClean = clean;

  /* ---- small layouts are enlarged until they fill the table ---- */
  let zoom = 1, fits = false; const field = () => $('felt') || $('table');
  const setZ = z => { zoom = z; document.documentElement.style.setProperty('--z', z.toFixed(4)); };
  const spills = t => {
    /* the trays and boards around solid pieces need room as well */
    if (document.body.classList.contains('sol')) { const b = t.getBoundingClientRect(), m = document.body.classList.contains('peg') ? b.height * .125 : 21; for (const e of t.children) { if (e.id === 'kmsg' || e.id === 'ctl' || e.id === 'msg') continue; const r = e.getBoundingClientRect(); if (r.width > 2 && (r.left < b.left + m || r.right > b.right - m || r.top < b.top + m || r.bottom > b.bottom - m)) return true; } return false; }
    if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) return true;
    /* at the poker tables your own hand must fit between the edges */
    if (t.id !== 'table') { const c = t.querySelectorAll('#me .pc'), a = c[0], z = c[c.length - 1]; return !!a && a.offsetTop === z.offsetTop && z.offsetLeft + z.offsetWidth - a.offsetLeft > t.clientWidth - 8; }
    /* the memory games scroll inside a box that is as tall as the table */
    for (const e of t.children) if (e.style.height === '100%' && e.scrollHeight > e.clientHeight + 1) return true;
    /* centred rows can also stick out to the left or the top, which does not scroll */
    const b = t.getBoundingClientRect(), out = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.left < b.left - 1 || r.top < b.top - 1); };
    for (const e of t.children) { if (e.id === 'kmsg' || e.id === 'ctl' || e.id === 'msg') continue; if (out(e)) return true; for (const c of e.children) if (out(c)) return true; } return false;
  };
  function fit(fresh) {
    if (!fits) return; const t = field(); if (!t || !t.firstElementChild || !innerWidth) return;
    if (!fresh && !spills(t)) return; let lo = .4, hi = fresh ? ($('felt') ? innerWidth < innerHeight ? 1.45 : 1.75 : 2.3) : zoom; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; setZ(m); if (spills(t)) hi = m; else lo = m; } setZ(lo);
  }

  const OVER = ['menu', 'picker', 'modal', 'd5', 'qp', 'sp', 'lpbox', 'pxsh', 'tsx', 'jxx'], open = () => OVER.some(i => { const e = $(i); return e && e.classList.contains('on'); });
  let was = null, due = false, fresh = true;
  function report() {
    due = false; const flat = open(); if (flat !== was) { if (was && !flat) fresh = true; was = flat; document.body.classList.toggle('flat', flat); }
    for (const i of OVER) { const e = $(i); if (e && e.classList.contains('on')) plain(e); } const t = field(), blocks3 = !!(window.B3 && B3.on); if (t && !blocks3) plain(t);
    if (!flat) { if (!blocks3) fit(fresh); else if (zoom !== 1) setZ(1); fresh = false; } look.takeRecords(); tell('sync', { flat, zoom });
  }
  const ask = () => { if (!due) { due = true; requestAnimationFrame(report); } };
  const look = new MutationObserver(ask);
  window.insideReady = () => {
    if (window.solidHook) window.solidHook(go.id);
    fits = !!go.fit || !!window.__puz3 && !(window.B3 && B3.on); document.body.classList.toggle('fit', fits);
    look.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'disabled'] });
    addEventListener('resize', () => { fresh = true; ask(); });
    /* links to other games open them on this table */
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-go]'); if (a) { e.preventDefault(); e.stopPropagation(); tell('link', a.dataset.go); } }, true);
    document.addEventListener('pointerdown', () => tell('touched'), true);
    document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tell('hover', e.target.closest ? e.target.closest('.card,.cd,.pc,.uc') : null); }, { passive: true });
    document.addEventListener('contextmenu', e => e.preventDefault());
    /* two devices: the code is made, or typed in, in the app's own panel */
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.seg[data-k="opp"] button[data-v="net"]'); if (!b) return; e.preventDefault(); e.stopPropagation(); P.gamesPanel.friends(go.id); }, true);
    if (window.DUO) DUO.start();
    else if ((go.auto || go.rand || go.here) && open()) { window.__rnd(); for (const v of foe || []) { const b = document.querySelector(`#menu .seg[data-k="opp"] button[data-v="${v}"]`); if (b) { b.click(); break; } } const b = $('mStart'); if (b) b.click(); }
    tell('ready', window); ask();
  };
  window.insideAsk = ask; window.insideRefit = () => { fresh = true; ask(); };
})();
