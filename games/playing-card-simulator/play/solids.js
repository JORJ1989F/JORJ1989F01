'use strict';
/* Turns the boxes of a page into solid things for the table: reads where each box lies and hands
   the list to the table (solids.js there). A page sets SO.on = () => [things]. */
const SO = (() => {
  const $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.documentElement, zoom = () => parseFloat(getComputedStyle(root).getPropertyValue('--z')) || 1; let z = 1, lastTap = null;
  const WOOD = { mat: 'maple' };
  /* a box of the page as a thing: k its name, o the rest */
  function box(el, k, o = {}) { if (!el) return null; const r = el.getBoundingClientRect(); if (r.width < 1.5 || r.height < 1.5) return null; const g = o.g || 0; return { k, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width - g * z, h: r.height - g * z, ...scaled(o) }; }
  /* lengths are given for a page that is not enlarged */
  const LEN = ['t', 'z', 'r', 'e', 'rim', 'fh', 'hole', 'up']; function scaled(o) { const q = { ...o }; for (const k of LEN) if (typeof q[k] === 'number') q[k] *= z; if (q.l && q.l.f) q.l = { ...q.l, f: q.l.f * z }; return q; }
  /* a tray around a box: pad is the room between the box and the rim */
  function tray(el, k, o = {}) { if (!el) return null; const r = el.getBoundingClientRect(), rim = (o.rim || 12) * z, p = (o.pad == null ? 5 : o.pad) * z; if (r.width < 2) return null; return { s: 'rim', m: 'walnut', sh: 1, ...scaled(o), k, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + (rim + p) * 2, h: r.height + (rim + p) * 2, rim, t: (o.t || 13) * z, r: (o.r == null ? 12 : o.r) * z, fh: (o.fh || 1.5) * z, by: 'none' }; }
  /* a flat board under a box */
  function board(el, k, o = {}) { if (!el) return null; const r = el.getBoundingClientRect(), p = (o.pad == null ? 8 : o.pad) * z; if (r.width < 2) return null; return { m: 'walnut', ...scaled(o), k, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + p * 2, h: r.height + p * 2, t: (o.t || 9) * z, r: (o.r == null ? 9 : o.r) * z, by: 'none' }; }
  const text = el => (el.textContent || '').trim(), fs = el => parseFloat(getComputedStyle(el).fontSize) || 16, css = el => getComputedStyle(el);
  const hex = c => { const m = /rgba?\(([\d.]+), ?([\d.]+), ?([\d.]+)(?:, ?([\d.]+))?/.exec(c); return m && (m[4] === undefined || +m[4] > .5) ? '#' + [1, 2, 3].map(i => Math.round(+m[i]).toString(16).padStart(2, '0')).join('') : null; }, bg = el => hex(css(el).backgroundColor);
  /* the keys under the boards: numbers, letters, signs */
  const KEY = { back: 'Delete', enter: 'Enter' }; function keys(q, o = {}) { return $$(q).map((b, i) => { let t = b.dataset.t || text(b); const sel = b.classList.contains('sel') || b.classList.contains('pri'); if (b.dataset.v === '0' && b.dataset.a === 'd') t = 'Clear'; return box(b, 'key' + (b.dataset.v || b.dataset.o || b.dataset.i || i), { s: 'key', m: sel ? 'plastic' : 'ivory', c: sel ? '#c4122b' : '', t: 11, r: 7, e: 3, g: 2, dn: lastTap === b ? 1 : 0, up: lastTap === b ? -4 : 0, l: { t, f: Math.min(fs(b) * 1.05, t.length > 2 ? 13 : 30), c: sel ? '#fff8ec' : '#231812', st: 'cut' }, ...o }); }); }
  const api = { $$, box, tray, board, keys, text, fs, css, bg, hex, on: null, get z() { return z; }, get tap() { return lastTap; } };
  window.solids = () => { z = zoom(); if (!api.on) return []; try { return (api.on() || []).flat(9).filter(Boolean); } catch (e) { console.error(e); return []; } };
  /* a pressed key goes down and comes up again */
  addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; lastTap = b; window.insideAsk && window.insideAsk(); }, true); addEventListener('pointerup', () => { if (lastTap) setTimeout(() => { lastTap = null; window.insideAsk && window.insideAsk(); }, 90); }, true);
  /* the page measures its table as if nothing were enlarged, so a board keeps its size from one move to the next */
  const field = document.getElementById('table'); if (field && !document.getElementById('cv')) { Object.defineProperty(field, 'clientWidth', { get: () => innerWidth }); Object.defineProperty(field, 'clientHeight', { get: () => innerHeight }); }
  const shape = () => { document.body.classList.add('sol'); document.body.classList.toggle('wide', innerWidth > innerHeight * 1.15); }; shape(); addEventListener('resize', shape);
  return api;
})();
