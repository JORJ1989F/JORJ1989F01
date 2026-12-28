/* Cat Quest Beta: own save names, chosen graphics level, Beta label. Produced by Jack Orville Rose Jr.
   First script in <head> on every game page. */
(() => {
  'use strict';
  const OURS = /^(cq_|catcousins_|cj-|ct3-|cr3-|cf3-|cp3-|truelight$|pop$)/, P = 'cqb:';
  const S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, k2 = k => OURS.test(k) ? P + k : k;
  S.getItem = function (k) { return get.call(this, k2(String(k))); };
  S.setItem = function (k, v) { set.call(this, k2(String(k)), v); };
  S.removeItem = function (k) { del.call(this, k2(String(k))); };
  let ok = false, level = 'auto', asked = false;
  try {
    if (!get.call(localStorage, P + 'copied')) {   // bring old progress over once; the old saves are left alone
      for (let i = 0, keys = Object.keys(localStorage); i < keys.length; i++) { const k = keys[i]; if (OURS.test(k) && k !== 'truelight' && k !== 'pop' && get.call(localStorage, P + k) === null) set.call(localStorage, P + k, get.call(localStorage, k)); }
      set.call(localStorage, P + 'copied', '1');
    }
    level = get.call(localStorage, P + 'level') || 'auto';
    asked = !!get.call(sessionStorage, P + 'asked') || get.call(localStorage, P + 'noask') === '1';
    sessionStorage.setItem(P + 'probe', '1'); ok = true;
  } catch (e) {}
  const page = location.pathname.split('/').pop() || 'index.html';
  if (ok && !asked) { location.replace('start.html?next=' + encodeURIComponent(page + location.search + location.hash)); }
  const real = window.devicePixelRatio || 1;
  const touch = matchMedia('(pointer: coarse)').matches, weak = (navigator.hardwareConcurrency || 4) <= 4;
  const eff = level !== 'auto' ? level : weak ? 'quick' : touch ? 'medium' : 'high';
  const ratio = { quick: Math.min(real, 1) * .75, medium: Math.min(real, 1), high: Math.min(real, 1.5), ultra: Math.min(2, Math.max(real, 3840 / Math.max(screen.width, screen.height))) }[eff] || 1;
  try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => ratio }); } catch (e) {}
  try { localStorage.setItem('truelight', eff === 'ultra' || eff === 'high' ? 'auto' : 'off'); } catch (e) {}
  window.CQB = { level, effective: eff, shadow: { quick: 0, medium: 1024, high: 2048, ultra: 4096 }[eff] };
  addEventListener('DOMContentLoaded', () => {
    const a = document.createElement(page === 'index.html' ? 'a' : 'span');
    a.id = 'cqb-badge'; a.textContent = 'BETA 0.9' + (page === 'index.html' ? ' · Graphics: ' + level : '');
    if (page === 'index.html') a.href = 'start.html?ask=1';
    a.style.cssText = 'position:fixed;left:6px;top:46%;z-index:60;font:800 12px system-ui,sans-serif;color:#fff;background:#3b2a66;border:2px solid #ffd84a;padding:3px 8px;text-decoration:none;' + (page === 'index.html' ? '' : 'pointer-events:none;opacity:.8');
    document.body.appendChild(a);
  });
})();
