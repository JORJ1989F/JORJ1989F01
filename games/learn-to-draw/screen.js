/* 4K screens. The app is designed for a screen of 1920 by 1080. On a larger one everything grows together, so it fills a 4K screen (3840 by 2160) and all
   lines, words and pictures are drawn with every dot the screen has. On phones, tablets and ordinary computers nothing here changes anything.
   BIG.z      how much larger the page is shown. 1 on an ordinary screen, 2 on a 4K one
   BIG.w, BIG.h    the width and height of the window in the sizes that the styles use
   BIG.len(v) turns a length on the screen (getBoundingClientRect, clientX) into those sizes
   BIG.dots(most)  how many dots of the screen lie on one of those sizes: how sharp a canvas has to be
   Load it after the styles and before every other script of the app. Produced by Jack Orville Rose Jr */
const BIG = (() => {
  const W = 1920, H = 1080, root = document.documentElement, framed = (() => { try { return self !== top; } catch { return true; } })(), kept = new Map(), asked = new Set(), real = window.matchMedia.bind(window); let z = 1, per = 1, watching = false;
  /* the window from outside, so that the visitor can still zoom in and out with the browser */
  const want = () => { const w = (!framed && outerWidth) || innerWidth, h = (!framed && outerHeight) || innerHeight, k = Math.min(w / W, h / H); return k < 1.08 || !CSS.supports('zoom', '2') ? 1 : Math.round(Math.min(k, 4) * 1000) / 1000; };
  /* the styles say at which width something changes, and use parts of the window's width and height. Both have to know about z */
  const media = s => s.replace(/((?:min|max)-(?:device-)?(?:width|height)\s*:\s*)([\d.]+)px/g, (m, a, n) => `${a}${Math.round(n * z * 100) / 100}px`), units = s => s.replace(/(-?[\d.]+)([sld]?v(?:w|h|min|max))\b/g, (m, n, u) => `calc(${n}${u}/${per})`), has = /[\d.](?:[sld]?v(?:w|h|min|max))\b/;
  /* 100vw grows with the page in Chrome, and does not in Safari. So it is measured, not guessed */
  const measure = () => { if (z === 1) return 1; const e = document.createElement('i'); e.style.cssText = 'position:absolute;visibility:hidden;width:100vw'; root.append(e); const v = e.offsetWidth * z / innerWidth; e.remove(); return !v || Math.abs(v - 1) < .03 ? 1 : v; };
  const rules = L => { for (const r of L) { const o = kept.get(r); if (r.media && r.cssRules && /px/.test(o || r.media.mediaText)) { if (!o) kept.set(r, r.media.mediaText); r.media.mediaText = media(o || r.media.mediaText); } else if (r.style && (o || has.test(r.style.cssText))) { if (!o) kept.set(r, r.style.cssText); r.style.cssText = units(o || r.style.cssText); } if (r.cssRules) rules(r.cssRules); } };
  const sheets = () => { for (const s of document.styleSheets) try { rules(s.cssRules); } catch { /* styles from somewhere else */ } };
  function size() {
    const k = want(); if (k === z) return; z = k; root.style.zoom = z === 1 ? '' : z; root.style.setProperty('--z', z); per = measure(); sheets();
    if (!watching) { watching = true; new MutationObserver(M => { for (const m of M) for (const n of m.addedNodes) if (n.tagName === 'STYLE') sheets(); else if (n.tagName === 'LINK') n.addEventListener('load', sheets); }).observe(document.head, { childList: true }); }
    asked.forEach(q => q.look());
  }
  /* "is the window narrower than ..." asked by a script gets the same answer as in the styles */
  window.matchMedia = s => { if (!/(?:width|height)\s*:/.test(s)) return real(s); const T = new EventTarget(), q = { was: false, look() { const m = real(media(s)).matches; if (m === q.was) return; q.was = m; const e = new Event('change'); e.matches = m; e.media = s; T.dispatchEvent(e); T.onchange?.(e); } }; q.was = real(media(s)).matches; Object.defineProperty(T, 'matches', { get: () => real(media(s)).matches }); T.media = s; T.addListener = f => T.addEventListener('change', f); T.removeListener = f => T.removeEventListener('change', f); asked.add(q); return T; };
  size(); addEventListener('resize', () => { size(); asked.forEach(q => q.look()); }, true);
  const ratio = () => { const b = document.body; return z === 1 || !b?.offsetWidth ? 1 : b.getBoundingClientRect().width / b.offsetWidth; };
  return { get z() { return z; }, get w() { return innerWidth / z; }, get h() { return innerHeight / z; }, len: v => v / ratio(), dots: (most = 4) => Math.min(most, Math.max(1, (devicePixelRatio || 1) * z)), /* small pictures by the hundred: phones get as many dots as they can carry */ small: () => Math.min(Math.min(screen.width, screen.height) < 700 ? 2 : 3, Math.max(1, (devicePixelRatio || 1) * z)) };
})();
