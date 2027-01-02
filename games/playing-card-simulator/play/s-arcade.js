'use strict';
/* The arcade games on the table: a screen in a lacquered frame, with a joystick and real buttons beside it
   (or under it on a phone). The page keeps its own invisible pads there, so a finger on the stick moves the game. */
(() => {
  const $ = id => document.getElementById(id), root = document.documentElement, LABEL = { l: '', r: '', u: '', d: '' }; document.body.classList.add('arc');
  window.PSB = { level: () => { try { return parent.stage.arcadeLevel(); } catch (e) { return 'medium'; } }, get: () => undefined };
  /* the games draw themselves as little lit worlds (play/arcade3d.js); where that is not possible they keep their flat picture */
  window.__r3d = window.__cur;
  let L = null;
  const at = (e, x, y, w, h) => { const s = e.style; for (const [k, v] of [['position', 'absolute'], ['left', x - w / 2 + 'px'], ['top', y - h / 2 + 'px'], ['width', w + 'px'], ['height', h + 'px'], ['margin', '0']]) s.setProperty(k, v, 'important'); };
  function lay() {
    const c = $('ctl'); if (!c) return; const pad = c.querySelector('.dpad'), acts = [...c.querySelectorAll('.act')], W = innerWidth, H = innerHeight, wide = W > H * 1.15, lefty = c.classList.contains('lefty'), any = pad || acts.length; let s, P, B, panels = [];
    if (wide) {
      const side = any ? Math.round(Math.max(118, Math.min(196, W * .2))) : 30; s = { x: side, y: 24, w: W - side * 2, h: H - 48 }; const a = { x: side / 2 - 2, y: H * .56, w: side - 44, h: Math.min(H - 70, side * 1.5) }, b = { ...a, x: W - a.x }; P = lefty ? b : a; B = lefty ? a : b; if (any) panels = [a, b];
    } else { const foot = any ? Math.round(Math.max(126, Math.min(176, H * .27))) : 14, y = H - foot / 2 - 2; s = { x: 20, y: 20, w: W - 40, h: H - foot - 42 }; const a = { x: W * .26, y, w: foot, h: foot }, b = { ...a, x: W * .74 }; P = lefty ? b : a; B = lefty ? a : b; if (any) panels = [{ x: W / 2, y, w: W - 20, h: foot - 14 }]; }
    for (const [k, v] of Object.entries(s)) root.style.setProperty('--s' + k, v + 'px'); const d = Math.min(150, P.w, P.h) * (wide ? 1.1 : .94);
    if (pad) at(pad, P.x, P.y, d, d); const n = acts.length, q = Math.min(wide ? 92 : 78, (wide ? B.w : B.h) * (n > 1 ? .56 : .74)), spots = n === 1 ? [[0, wide ? 0 : -.08, 1]] : wide ? n === 2 ? [[.2, -.36, 1], [-.2, .36, .92]] : [[.34, -.3, .86], [-.34, -.1, .86], [.2, .42, .86]] : n === 2 ? [[.27, -.16, 1], [-.27, 0, .92]] : [[.36, -.1, .66], [0, -.1, .66], [-.36, -.1, .66]], gap = wide ? [B.w * .62, B.h * .62] : [B.w * .86, B.h * .62];
    acts.forEach((e, i) => { const t = spots[i] || [0, 0, .8]; at(e, B.x + t[0] * gap[0], B.y + t[1] * gap[1], q * t[2], q * t[2]); }); L = { s, P, B, d, pad, acts, panels, wide }; if (window.A && A.g && A.cv) A.fit();
  }
  const CAP = { a: '#cf1f30', b: '#1f5bd0', c: '#e0a310' };
  /* what each button does, in a word: the page gives the list */
  const word = k => { const b = window.A && A.g && A.g.ctl.find(x => x[0] === k), t = b && b[1] || ''; return t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : ''; };
  SO.on = () => {
    if (!L) return []; const o = [], { s, d, pad, acts } = L, cx = s.x + s.w / 2, cy = s.y + s.h / 2;
    /* seen from straight above, a tall thing leans outwards: move it in by as much, so that the knob stays over its pad */
    const g = parent.stage.geo, eye = parent.stage.above ? g.D / g.k : 0, over = (x, y, z) => eye ? [innerWidth / 2 + (x - innerWidth / 2) * (1 - z / eye), innerHeight / 2 + (y - innerHeight / 2) * (1 - z / eye)] : [x, y];
    o.push({ k: 'frame', s: 'rim', open: 1, m: 'dark', x: cx, y: cy, w: s.w + 34, h: s.h + 34, rim: 17, t: 17, r: 20, e: 5, sh: 1, by: 'none' }, { k: 'trim', s: 'rim', open: 1, m: 'brass', x: cx, y: cy, w: s.w + 7, h: s.h + 7, rim: 3.5, t: 11, r: 8, e: 1.5, sh: 0, by: 'none' });
    L.panels.forEach((p, i) => o.push({ k: 'panel' + i, m: 'dark', x: p.x, y: p.y, w: p.w + 6, h: p.h + 6, t: 10, r: 17, e: 3, by: 'none' }, { k: 'plate' + i, m: 'plastic', c: '#121215', x: p.x, y: p.y, w: p.w - 8, h: p.h - 8, z: 9.6, t: 1.6, r: 12, e: .6, sh: 0, by: 'none' }));
    if (pad) { const r = pad.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, c = pad.classList, dx = (c.contains('pr') ? 1 : 0) - (c.contains('pl') ? 1 : 0), dy = (c.contains('pd') ? 1 : 0) - (c.contains('pu') ? 1 : 0), v = d * .1; const A1 = over(x + dx * v * .4, y + dy * v * .4, 20), A2 = over(x + dx * v * .8, y + dy * v * .8, 30), A3 = over(x + dx * v * 1.6, y + dy * v * 1.6, 30 + d * .2); o.push({ k: 'ring', s: 'dome', m: 'steel', x, y, w: d * .66, h: d * .66, r: d * .33, z: 11, t: 5, by: 'none' }, { k: 'boot', s: 'dome', m: 'rubber', c: '#1b1b1f', x: A1[0], y: A1[1], w: d * .5, h: d * .5, r: d * .25, z: 14, t: 9, sh: 0, ms: 1, by: 'none' }, { k: 'stick', s: 'pin', m: 'steel', x: A2[0], y: A2[1], w: d * .13, h: d * .13, r: d * .065, z: 20, t: 14, sh: 0, ms: 1, by: 'none' }, { k: 'knob', s: 'ball', m: 'plastic', c: '#cf1f30', x: A3[0], y: A3[1], w: d * .36, h: d * .36, r: d * .18, z: 30, t: d * .36, sh: 0, ms: 1, by: 'none' }); }
    /* a loudspeaker where there is nothing to press */
    if (!acts.length !== !pad) { const p = pad ? L.B : L.P, n = L.wide ? [5, 9] : [9, 5], a = 11; for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const u = (i - (n[0] - 1) / 2) / (n[0] / 2), w = (j - (n[1] - 1) / 2) / (n[1] / 2); if (u * u + w * w > 1.02) continue; o.push({ k: 'hole' + i + '_' + j, s: 'dome', m: 'steel', x: p.x + (i - (n[0] - 1) / 2) * a * 1.25, y: p.y + (j - (n[1] - 1) / 2) * a * 1.25, w: a * .62, h: a * .62, r: a * .31, z: 11, t: 2, sh: 0, by: 'none' }); } }
    for (const e of acts) { const k = e.dataset.k, r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = r.width, dn = e.classList.contains('on'), t = word(k); o.push({ k: 'nut' + k, s: 'dome', m: 'plastic', c: '#08080a', x, y, w: q * 1.06, h: q * 1.06, r: q * .53, z: 11, t: 6, by: 'none' }, { k: 'cap' + k, s: 'dome', m: dn ? 'lamp' : 'plastic', c: CAP[k] || CAP.c, on: dn ? 1 : 0, x, y, w: q * .84, h: q * .84, r: q * .42, z: dn ? 11 : 15, t: q * .2, sh: 0, ms: 1, by: 'none' }); if (t) o.push({ k: 'word' + k, s: 'print', x, y: y + q * .53 + 11, w: q * 1.3, h: 20, z: 11.6, t: 1, l: { t, f: 15, c: '#f0dcae' }, sh: 0, by: 'none' }); }
    return o;
  };
  /* the picture keeps the size that the game gives it */
  const keep = () => { const fit0 = A.fit; A.fit = function () { fit0(); for (const k of ['width', 'height']) A.cv.style.setProperty(k, A.cv.style[k], 'important'); }; };
  window.solidHook = () => { if (window.A) keep(); lay(); addEventListener('resize', lay); new MutationObserver(l => { if (l.some(m => m.type === 'childList' || m.target.id === 'ctl')) lay(); }).observe($('ctl'), { childList: true, attributes: true, attributeFilter: ['class'] }); };
})();
