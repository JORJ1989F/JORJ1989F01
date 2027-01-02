'use strict';
/* Photographed surfaces (tex/, see tex/LICENSES.txt). A photograph gives the grain, a table or a board gives the colours.
   n pixels wide, its mean colour, k how strongly its light and dark count, cm how wide a tile lies on a table, s slopes */
const PHOTOS = {
  veneer: { n: 512, m: [.5412, .4143, .3164], k: 7.4, cm: 14, s: 0 }, ash: { n: 512, m: [.5643, .4759, .3855], k: 6, cm: 15, s: 0 }, oak: { n: 1024, m: [.636, .4623, .328], k: 5.2, cm: 27, s: .8 }, pale: { n: 512, m: [.8042, .7186, .6395], k: 9, cm: 15, s: 0 },
  leather: { n: 512, m: [.3183, .178, .0613], k: 1.7, cm: 9, s: 1.25 }, barn: { n: 1024, m: [.3984, .3413, .2896], k: .95, cm: 46, s: 1 }, concrete: { n: 1024, m: [.417, .3894, .345], k: 2.6, cm: 30, s: .9 }, wool: { n: 512, m: [.4743, .4607, .4408], k: 3, cm: 9, s: .8 }
};
const photoLib = (() => {
  const got = {}, going = {}, tiles = new Map(); const one = src => new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => ok(null); i.src = src; });
  /* load a photograph once: its colours and its slopes */
  const load = k => going[k] ||= Promise.all([one(`tex/${k}_c.webp`), PHOTOS[k].s ? one(`tex/${k}_n.webp`) : null]).then(([c, n]) => { if (c) got[k] = { c, n }; else delete going[k]; return got[k] || null; });
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  /* a photograph in the colours of a wood: dark a, light b */
  function tile(k, a, b, wide = 1) {
    const key = k + a + b + wide; let t = tiles.get(key); if (t) return t; const g = got[k]; if (!g) return null; const P = PHOTOS[k], n = P.n, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(g.c, 0, 0, n, n); let d; try { d = c.getImageData(0, 0, n, n); } catch (e) { return null; } const p = d.data, A = hex(a), B = hex(b), m = P.m, M = [0, 1, 2].map(i => (A[i] + B[i]) / 2), lo = A.map((v, i) => M[i] + (v - M[i]) * wide), hi = B.map((v, i) => M[i] + (v - M[i]) * wide);
    for (let i = 0; i < p.length; i += 4) { const r = p[i] / 255 / m[0], q = p[i + 1] / 255 / m[1], s = p[i + 2] / 255 / m[2], l = r * .3 + q * .5 + s * .2, x = cl(.5 + (l - 1) * P.k * .5), f = .5 / Math.max(l, .05); p[i] = cl((lo[0] + (hi[0] - lo[0]) * x) * (.5 + r * f)) * 255; p[i + 1] = cl((lo[1] + (hi[1] - lo[1]) * x) * (.5 + q * f)) * 255; p[i + 2] = cl((lo[2] + (hi[2] - lo[2]) * x) * (.5 + s * f)) * 255; }
    c.putImageData(d, 0, 0); tiles.set(key, cv); if (tiles.size > 26) tiles.delete(tiles.keys().next().value); return cv;
  }
  const shade = (h, k) => '#' + hex(h).map(v => Math.round(cl(v * k) * 255).toString(16).padStart(2, '0')).join('');
  /* wood on a canvas: a piece of the photograph with the grain along x (or y), fine fibres on top. size: units a tile covers */
  function wood(c, x, y, w, h, a, b, R, up, size = 1) {
    const q = hex(a), lum = q[0] * .3 + q[1] * .59 + q[2] * .11, k = lum < .3 ? 'veneer' : lum > .66 ? 'ash' : 'oak', t = tile(k, shade(a, lum < .3 ? .66 : .8), shade(b, lum < .3 ? 1.42 : 1.14)); if (!t) return false; const u = (k === 'oak' ? 860 : 430) * size / t.width;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const p = c.createPattern(t, 'repeat'); c.save(); c.translate(x + R() * 900, y + R() * 900); if (up) c.rotate(Math.PI / 2); c.scale(u, u); c.fillStyle = p; c.fillRect(-4000, -4000, 8000, 8000); c.restore();
    /* light and dark bands, so that the repeat does not show */
    const L = up ? w : h, W = up ? h : w; c.translate(x, y); if (up) { c.translate(w, 0); c.rotate(Math.PI / 2); } for (let i = 0, n = Math.max(3, Math.round(L / 90)); i < n; i++) { const v = R() * L, s = 20 + R() * 70, g = c.createLinearGradient(0, v - s, 0, v + s), o = .05 + R() * .09, z = R() > .5 ? '26,10,2' : '255,226,180'; g.addColorStop(0, `rgba(${z},0)`); g.addColorStop(.5, `rgba(${z},${o})`); g.addColorStop(1, `rgba(${z},0)`); c.fillStyle = g; c.fillRect(0, v - s, W, s * 2); }
    c.lineWidth = .55; for (let i = 0, n = Math.min(1500, W * L / 420); i < n; i++) { const X = R() * W, Y = R() * L, l = 8 + R() * 34; c.strokeStyle = R() > .36 ? 'rgba(24,9,2,.17)' : 'rgba(255,232,196,.11)'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + l, Y + (R() - .5) * .8); c.stroke(); } c.restore(); return true;
  }
  return { load, got, tile, wood, shade, ready: Promise.all(['oak', 'veneer', 'ash', 'leather'].map(load)) };
})();
if (typeof window !== 'undefined') window.photoLib = photoLib;
