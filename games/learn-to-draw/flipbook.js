/* A small flipbook lying on a desk. FLIP.desk paints what never moves, FLIP.book paints one moment of the flipping.
   The picture at the top of the page (flipbook.gif) is made with this file, and the page uses it to flip through every drawing live.
   Produced by Jack Orville Rose Jr */
const FLIP = (() => {
  const W = 640, H = 350, P = 262, X = 320, Y = 62, PAPER = '#fcfcfb';   /* the page is P wide and P high, bound along its left side at X */
  const pseudo = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  function desk(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#62676a'); g.addColorStop(1, '#53585a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* a soft shadow under both halves of the book. Safari has no blur filter on a canvas, so the box is painted out of sight and only its shadow falls on the desk */
    const k = c.getTransform ? c.getTransform().a : 1; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 18 * k; c.shadowOffsetX = 2 * W * k; c.fillStyle = '#000'; c.fillRect(X - P + 10 - 2 * W, Y + 12, 2 * P + 6, P + 8); c.restore();
  }
  /* a pile of paper seen from the front and a little from the side */
  function pile(c, x, dir, thick) {
    for (let i = Math.round(thick); i >= 0; i--) { const o = i * .9; c.fillStyle = i ? (i % 3 === 0 ? '#c9cbc9' : i % 3 === 1 ? '#f0f0ee' : '#dddfdd') : PAPER; c.fillRect(dir > 0 ? x : x - P - o * .8 - (i % 2) * .7, Y + o, P + o * .8 + (i % 2) * .7, P); }
    c.strokeStyle = 'rgba(60,64,66,.35)'; c.lineWidth = .8; c.strokeRect(dir > 0 ? x : x - P, Y, P, P);
  }
  const Q = 3, sheet = (() => { let m = null; return () => m || (m = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(P * Q, P * Q) : Object.assign(document.createElement('canvas'), { width: P * Q, height: P * Q })); })();   /* Q times as fine as the page, so that a page on its way over stays sharp on a 4K screen */
  /* a picture on its page, as large as it fits */
  const print = (c, im, x, y, s = P) => { if (!im) return; const k = Math.min((s - 16) / im.width, (s - 16) / im.height); c.drawImage(im, x + (s - im.width * k) / 2, y + (s - im.height * k) / 2, im.width * k, im.height * k); };
  /* one sheet on its way over. t goes from 0 (lying on the right) to 1 (lying on the left). It bends: the free edge trails behind */
  function turn(c, im, t) {
    if (t <= .01 || t >= .99) return; const s = sheet(), d = s.getContext('2d'); d.setTransform(Q, 0, 0, Q, 0, 0); d.fillStyle = PAPER; d.fillRect(0, 0, P, P); print(d, im, 0, 0); const n = 87, w = P / n, A = Math.PI * t; let x = 0, z = 0; const S = [];
    for (let i = 0; i < n; i++) { const a = A - Math.sin(Math.PI * t) * .95 * (i / n - .3), dx = Math.cos(a) * w, dz = Math.sin(a) * w; S.push([x, z, x + dx, z + dz, a]); x += dx; z += dz; }
    /* the shadow it throws on the page below */
    c.save(); c.globalAlpha = .2 * Math.sin(Math.PI * t); c.fillStyle = '#16181a'; const far = S[n - 1][2]; c.fillRect(X + Math.min(0, far) + (far > 0 ? 0 : -6), Y + 3, Math.abs(far) + 14, P - 2); c.restore();
    /* every strip begins and ends on a whole dot of the screen, or thin lines show between them */ const kk = c.getTransform ? c.getTransform().a : 1, dot = v => Math.round(v * kk) / kk, lift = 1 / 1350, order = S.map((q, i) => i).sort((a, b) => S[a][1] - S[b][1]);
    for (const i of order) { const [x0, z0, x1, z1, a] = S[i], back = Math.cos(a) < 0, f0 = 1 + z0 * lift, f1 = 1 + z1 * lift, L = dot(X + Math.min(x0 * f0, x1 * f1)), R = Math.max(L + 1 / kk, dot(X + Math.max(x0 * f0, x1 * f1))), f = (f0 + f1) / 2, h = P * f, top = Y + P / 2 - h / 2 - (z0 + z1) / 2 * .085, wide = R - L; if (Math.abs(x1 * f1 - x0 * f0) < .02 && i < n - 1) continue;
      if (back) { c.fillStyle = '#f4f4f2'; c.fillRect(L, top, wide, h); c.globalAlpha = .1; c.drawImage(s, i * w * Q, 0, w * Q, P * Q, L, top, wide, h); c.globalAlpha = 1; } else c.drawImage(s, i * w * Q, 0, w * Q, P * Q, L, top, wide, h);
      const dark = back ? .05 + .2 * Math.abs(Math.sin(a)) : .3 * Math.abs(Math.sin(a)); c.fillStyle = `rgba(28,31,33,${dark.toFixed(3)})`; c.fillRect(L, top, wide, h); if (i === n - 1) { c.fillStyle = 'rgba(60,64,66,.55)'; c.fillRect(x1 * f1 + X - .6, top, 1.2, h); } }
  }
  /* pictures: now is on top on the right, air is a list of [picture, t], done says how far through the book we are */
  function book(c, now, air, done) {
    pile(c, X, 1, 15 - 11 * done); pile(c, X, -1, 4 + 11 * done);
    c.fillStyle = 'rgba(60,64,66,.05)'; c.fillRect(X - P, Y, P, P); print(c, now, X, Y);
    /* the gutter: paper dips towards the binding */
    let g = c.createLinearGradient(X, 0, X + 40, 0); g.addColorStop(0, 'rgba(30,33,35,.34)'); g.addColorStop(.35, 'rgba(30,33,35,.1)'); g.addColorStop(1, 'rgba(30,33,35,0)'); c.fillStyle = g; c.fillRect(X, Y, 40, P); g = c.createLinearGradient(X, 0, X - 40, 0); g.addColorStop(0, 'rgba(30,33,35,.34)'); g.addColorStop(.35, 'rgba(30,33,35,.1)'); g.addColorStop(1, 'rgba(30,33,35,0)'); c.fillStyle = g; c.fillRect(X - 40, Y, 40, P);
    /* two staples */
    for (const y of [Y + 62, Y + P - 88]) { c.fillStyle = 'rgba(40,30,20,.4)'; c.fillRect(X - 1.6, y + 1.4, 4, 27); c.fillStyle = '#c3c8ce'; c.fillRect(X - 1.8, y, 3.4, 26); c.fillStyle = '#eef1f4'; c.fillRect(X - 1.1, y + 1, 1.1, 24); }
    for (const [im, t] of air.slice().sort((a, b) => b[1] - a[1])) turn(c, im, t);
  }
  return { W, H, P, X, Y, desk, book };
})();
