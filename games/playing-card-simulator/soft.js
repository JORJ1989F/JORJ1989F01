'use strict';
/* The table without a graphics card.
   When the browser gives no 3D graphics, the processor draws the same scene: every
   card, die, chip, board and piece, triangle by triangle, into an ordinary picture.
   The light is simpler, the table and the games are the same.

   One frame: the table (kept from the last frame while the view stands still), what
   is printed on it, boards, soft shadows, cards from the lowest to the highest, then
   everything that stands up. Nearer points win: depth is kept as 1 / distance. */
const softDraw = (() => {
  const M1 = 0xff00ff, imul = Math.imul, S1 = new Uint8Array(4097), K1 = new Float32Array(4097);
  for (let i = 0; i <= 4096; i++) { const x = i / 4096; K1[i] = Math.pow(x, 1 / 2.2); S1[i] = Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055)); }
  const srgb = x => S1[x <= 0 ? 0 : x >= 1 ? 4096 : x * 4096 | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  /* the same film curve as the graphics card: light a colour with the lamp from above, then ACES, a little more colour and contrast. In: 0..1 linear; out: 0..255 */
  const O = [0, 0, 0], curve = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081), end = v => srgb(v + (v * v * (3 - 2 * v) - v) * .35);
  function film(r, g, b, k = 1, gleam = .014) {
    /* gleam: the little light every surface throws back whatever its colour */
    k *= 1.12 / .6; gleam *= 1.12 / .6; r = r * k * .86 + gleam; g = g * k * .8 + gleam; b = b * k * .725 + gleam; const x = curve(.59719 * r + .35458 * g + .04823 * b), y = curve(.076 * r + .90834 * g + .01566 * b), z = curve(.0284 * r + .13383 * g + .83777 * b); r = clamp(1.60475 * x - .53108 * y - .07367 * z, 0, 1); g = clamp(-.10208 * x + 1.10813 * y - .00605 * z, 0, 1); b = clamp(-.00327 * x - .07276 * y + 1.07602 * z, 0, 1);
    const l = .2126 * r + .7152 * g + .0722 * b; O[0] = end(clamp(l + (r - l) * 1.22, 0, 1)); O[1] = end(clamp(l + (g - l) * 1.22, 0, 1)); O[2] = end(clamp(l + (b - l) * 1.22, 0, 1)); return O;
  }
  const LIN = Float32Array.from({ length: 256 }, (_, i) => i < 11 ? i / 255 / 12.92 : Math.pow((i / 255 + .055) / 1.055, 2.4)); let cube = null;
  function filmTable() { cube = new Uint32Array(262144); for (let r = 0; r < 64; r++) for (let g = 0; g < 64; g++) for (let b = 0; b < 64; b++) { const o = film(LIN[r * 4 + 1 + (r >> 5)], LIN[g * 4 + 1 + (g >> 5)], LIN[b * 4 + 1 + (b >> 5)]); cube[r << 12 | g << 6 | b] = (o[2] << 16 | o[1] << 8 | o[0]) >>> 0; } return cube; }

  /* ---------- pictures: kept as pixels, with smaller and smaller copies ---------- */
  function halves(d, w, h, mirror) {
    const out = [{ d, w, h }];
    while (w > 1 && h > 1 && out.length < 9) {
      const W = w >> 1, H = h >> 1, e = new Uint32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2, a = d[i], b = d[i + 1], c = d[i + w], f = d[i + w + 1]; e[y * W + x] = (((a & M1) + (b & M1) + (c & M1) + (f & M1) + 0x20002) >>> 2 & M1 | ((a >>> 8 & M1) + (b >>> 8 & M1) + (c >>> 8 & M1) + (f >>> 8 & M1) + 0x20002 >>> 2 & M1) << 8) >>> 0; }
      out.push({ d: d = e, w: w = W, h: h = H });
    } return { levels: out, w: out[0].w, h: out[0].h, mirror, alpha: false };
  }
  function pixels(cv, raw) {
    const w = cv.width, h = cv.height, d = new Uint32Array(cv.getContext('2d').getImageData(0, 0, w, h).data.buffer.slice(0)); let alpha = false;
    /* the film curve, with a fine pattern that hides the steps of the table */
    if (!raw) { const F = cube || filmTable(); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const p = d[i], t = (x ^ y) & 1 ? (y & 1 ? 1 : 3) : (y & 1 ? 2 : 0); let r = (p & 255) + t >> 2, g = (p >>> 8 & 255) + t >> 2, b = (p >>> 16 & 255) + t >> 2; if (r > 63) r = 63; if (g > 63) g = 63; if (b > 63) b = 63; d[i] = (F[r << 12 | g << 6 | b] | p & 0xff000000) >>> 0; } }
    for (let i = 0; i < d.length; i++) { const p = d[i], a = p >>> 24; if (a < 255) { alpha = true; d[i] = a ? (Math.round((p & 255) * a / 255) | Math.round((p >>> 8 & 255) * a / 255) << 8 | Math.round((p >>> 16 & 255) * a / 255) << 16 | a << 24) >>> 0 : 0; } }
    const t = halves(d, w, h); t.alpha = alpha; return t;
  }
  /* a bent card is drawn in small pieces: its picture then carries the round corners and a soft last pixel */
  function rounded(t) {
    if (!t) return t; if (t.round) return t.round; const { w, h } = t, d = t.levels[0].d.slice(), r = .34 / 6.35 * w; for (let y = 0; y < h; y++) { const ey = Math.min(y + .5, h - y - .5), qy = Math.max(0, r - ey); for (let x = 0; x < w; x++) { const ex = Math.min(x + .5, w - x - .5); if (ex > (qy ? r : 1.2) && ey > 1.2) { x = Math.max(x, Math.floor(w - (qy ? r : 1.2)) - 1); continue; } const qx = Math.max(0, r - ex), e = qx && qy ? r - Math.hypot(qx, qy) : Math.min(ex, ey), a = clamp(e / 1.1, 0, 1); if (a < 1) { const i = y * w + x, p = d[i]; d[i] = ((p & 255) * a | (p >>> 8 & 255) * a << 8 | (p >>> 16 & 255) * a << 16 | Math.round(a * 255) << 24) >>> 0; } } }
    t.round = halves(d, w, h); t.round.alpha = true; return t.round;
  }
  const paperLight = (sun, up, tone) => { const v = (.222 + .1 * up + (sun > 0 ? sun * .767 : 0)) * tone; return K1[v <= 0 ? 0 : v >= 1 ? 4096 : v * 4096 | 0]; };
  const NONE = halves(new Uint32Array([0xffffffff, 0xffffffff, 0xffffffff, 0xffffffff]), 2, 2);
  function picture(t, raw) { if (!t) return null; if (t.soft && t.softV === t.version) return t.soft; if (!t.image || !t.image.getContext || t.image.width < 2) return t.soft || NONE; t.soft = pixels(t.image, raw); t.soft.mirror = t.wrapS === 1002 ? 1 : t.wrapS === 1000 ? t.wrapT === 1000 ? 3 : 2 : 0; t.softV = t.version; return t.soft; }

  /* ---------- the drawing itself ---------- */
  return class {
    static halves(...q) { return halves(...q); } static film(r, g, b, k, gleam) { return film(r, g, b, k, gleam); }
    constructor(canvas, world) {
      this.domElement = canvas; this.world = world; this.ctx = canvas.getContext('2d', { alpha: false }); this.capabilities = { getMaxAnisotropy: () => 1, maxTextureSize: 4096 }; this.shadowMap = {}; this.ratio = 1; this.w = this.h = 0; this.size(300, 150); this.geos = new WeakMap(); this.key = ''; this.tv = 0;
    }
    size(w, h) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.img = new ImageData(w, h); this.C = new Uint32Array(this.img.data.buffer); this.Z = new Float32Array(w * h); this.BC = new Uint32Array(w * h); this.BZ = new Float32Array(w * h); this.key = ''; const q = this.q = 3; this.sw = Math.ceil(w / q) + 1; this.sh = Math.ceil(h / q) + 1; this.S = new Float32Array(this.sw * this.sh); this.S2 = new Float32Array(this.sw * this.sh); }
    setPixelRatio(r) { this.ratio = r; } setSize(w, h) { const c = this.domElement; c.width = Math.floor(w * this.ratio); c.height = Math.floor(h * this.ratio); this.size(c.width, c.height); }
    initTexture(t) { picture(t); } dispose() { this.img = this.C = this.Z = this.BC = this.BZ = this.S = this.S2 = null; this.w = this.h = 0; } clear() { } setRenderTarget() { }

    /* numbers of a shape, and room for its points on the screen */
    geo(g) {
      let o = this.geos.get(g); if (o && o.v === g.attributes.position.version) return o; const A = g.attributes, n = A.position.count, full = (a, k) => { if (!a) return null; if (!a.isInterleavedBufferAttribute && a.itemSize === k && !a.normalized) return a.array; const r = new Float32Array(n * k); for (let i = 0; i < n; i++) { r[i * k] = a.getX(i); r[i * k + 1] = a.getY(i); if (k > 2) r[i * k + 2] = a.getZ(i); } return r; };
      let I = g.index && g.index.array; if (!I) { I = new Uint32Array(n); for (let i = 0; i < n; i++) I[i] = i; }
      if (!A.normal) g.computeVertexNormals(); g.computeBoundingBox(); const b = g.boundingBox;
      o = { v: A.position.version, n, I, P: full(A.position, 3), N: full(g.attributes.normal, 3), U: full(A.uv, 2), K: full(A.color, 3), box: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z], groups: g.groups, X: new Float32Array(n), Y: new Float32Array(n), W: new Float32Array(n), L: new Float32Array(n), G: new Float32Array(n), R: new Float32Array(n), V: new Float32Array(n), B: new Float32Array(n), range: g.drawRange }; this.geos.set(g, o); return o;
    }
    /* where every point lands, and how much light it gets */
    place(o, m, gloss, sunny = 1) {
      const e = this.e, [S, F] = this.lamps, { P, N, X, Y, W, L, G, n } = o, hw = this.w / 2, hh = this.h / 2, a = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) a[c * 4 + r] = e[r] * m[c * 4] + e[4 + r] * m[c * 4 + 1] + e[8 + r] * m[c * 4 + 2] + e[12 + r] * m[c * 4 + 3];
      const a0 = a[0], a4 = a[4], a8 = a[8], a12 = a[12], a1 = a[1], a5 = a[5], a9 = a[9], a13 = a[13], a3 = a[3], a7 = a[7], a11 = a[11], a15 = a[15];
      /* turn of the surface: the inverse scale squared keeps it right for stretched shapes */
      const k0 = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2] || 1), k1 = 1 / (m[4] * m[4] + m[5] * m[5] + m[6] * m[6] || 1), k2 = 1 / (m[8] * m[8] + m[9] * m[9] + m[10] * m[10] || 1), H = this.half;
      for (let i = 0, j = 0; i < n; i++, j += 3) {
        const x = P[j], y = P[j + 1], z = P[j + 2], w = 1 / (a3 * x + a7 * y + a11 * z + a15); X[i] = (1 + (a0 * x + a4 * y + a8 * z + a12) * w) * hw; Y[i] = (1 - (a1 * x + a5 * y + a9 * z + a13) * w) * hh; W[i] = w;
        const nx = N[j] * k0, ny = N[j + 1] * k1, nz = N[j + 2] * k2; let p = m[0] * nx + m[4] * ny + m[8] * nz, q = m[1] * nx + m[5] * ny + m[9] * nz, r = m[2] * nx + m[6] * ny + m[10] * nz; const l = 1 / (Math.sqrt(p * p + q * q + r * r) || 1); p *= l; q *= l; r *= l;
        const s = p * S[0] + q * S[1] + r * S[2], f = p * F[0] + q * F[1] + r * F[2]; L[i] = .16 + .1 * q + (s > 0 ? s * .74 * sunny : 0) + (f > 0 ? f * .13 : 0); if (gloss) { const h = p * H[0] + q * H[1] + r * H[2], t = h > 0 ? h * h : 0, u = t * t * t * t; G[i] = gloss * (u * u * u * u * .8 + u * .07); } else G[i] = 0;
      }
    }

    /* a triangle with a picture on it. tint: [r, g, b] 0..1, or none.
       part: 1 = only solid points, 2 = only the see-through ones, 0 = all */
    textured(t, x0, y0, w0, u0, v0, l0, x1, y1, w1, u1, v1, l1, x2, y2, w2, u2, v2, l2, tint, opacity, write, near = 1, part = 0) {
      const e1x = x1 - x0, e2x = x2 - x0, e1y = y1 - y0, e2y = y2 - y0, A = e1x * e2y - e2x * e1y; if (A === 0) return; const W = this.w, H = this.h, C = this.C, Z = this.Z;
      let ay = y0 < y1 ? y0 : y1, by = y0 > y1 ? y0 : y1; if (y2 < ay) ay = y2; if (y2 > by) by = y2; let y_ = Math.ceil(ay - .5), Y_ = Math.ceil(by - .5) - 1; if (y_ < 0) y_ = 0; if (Y_ >= H) Y_ = H - 1; if (y_ > Y_) return;
      let ax = x0 < x1 ? x0 : x1, bx = x0 > x1 ? x0 : x1; if (x2 < ax) ax = x2; if (x2 > bx) bx = x2; if (bx < 0 || ax >= W || Math.ceil(ax - .5) > Math.ceil(bx - .5) - 1) return;
      const lv = t.levels, iA = 1 / A, k = Math.abs(((u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0)) * t.w * t.h * iA); let n = k <= 1.32 ? 0 : k <= 5.28 ? 1 : k <= 21.1 ? 2 : k <= 84.4 ? 3 : 4; if (n >= lv.length) n = lv.length - 1; const T = lv[n], d = T.d, tw = T.w, th = T.h;
      const hi = w0 > w1 ? w0 > w2 ? w0 : w2 : w1 > w2 ? w1 : w2, lo = w0 < w1 ? w0 < w2 ? w0 : w2 : w1 < w2 ? w1 : w2, persp = hi > lo * 1.003; u0 *= tw; u1 *= tw; u2 *= tw; v0 *= th; v1 *= th; v2 *= th; if (persp) { u0 *= w0; u1 *= w1; u2 *= w2; v0 *= w0; v1 *= w1; v2 *= w2; }
      let p = w1 - w0, q = w2 - w0; const wx = (p * e2y - q * e1y) * iA, wy = (q * e1x - p * e2x) * iA; p = u1 - u0; q = u2 - u0; const ux = (p * e2y - q * e1y) * iA, uy = (q * e1x - p * e2x) * iA; p = v1 - v0; q = v2 - v0; const vx = (p * e2y - q * e1y) * iA, vy = (q * e1x - p * e2x) * iA; l0 *= 256; p = l1 * 256 - l0; q = l2 * 256 - l0; const lx = (p * e2y - q * e1y) * iA, ly = (q * e1x - p * e2x) * iA;
      const tr = tint ? tint[0] : 1, tg = tint ? tint[1] : 1, tb = tint ? tint[2] : 1, plain = !t.alpha && opacity >= 1 && !tint, mir = t.mirror;
      for (let y = y_; y <= Y_; y++) {
        const cy = y + .5; let xa = 1e9, xb = -1e9; if (y0 <= cy !== y1 <= cy) { const x = x0 + (cy - y0) / (y1 - y0) * e1x; if (x < xa) xa = x; if (x > xb) xb = x; } if (y1 <= cy !== y2 <= cy) { const x = x1 + (cy - y1) / (y2 - y1) * (x2 - x1); if (x < xa) xa = x; if (x > xb) xb = x; } if (y2 <= cy !== y0 <= cy) { const x = x2 + (cy - y2) / (y0 - y2) * (x0 - x2); if (x < xa) xa = x; if (x > xb) xb = x; }
        let X = Math.ceil(xa - .5), E = Math.ceil(xb - .5); if (X < 0) X = 0; if (E > W) E = W; if (X >= E) continue; const ox = X + .5 - x0, oy = cy - y0; let iw = w0 + wx * ox + wy * oy, u = u0 + ux * ox + uy * oy, v = v0 + vx * ox + vy * oy, l = l0 + lx * ox + ly * oy;
        for (let i = y * W + X, j = y * W + E; i < j; i++, iw += wx, u += ux, v += vx, l += lx) {
          if (iw * near < Z[i]) continue; let s = u, r = v; if (persp) { const q = 1 / iw; s *= q; r *= q; } s -= .5; r -= .5; let sx = Math.floor(s), sy = Math.floor(r); const fx = (s - sx) * 256 | 0, fy = (r - sy) * 256 | 0; let sX = sx + 1, sY = sy + 1;
          if (mir > 1) { sx = (sx % tw + tw) % tw; sX = sx + 1 === tw ? 0 : sx + 1; if (mir > 2) { sy = (sy % th + th) % th; sY = sy + 1 === th ? 0 : sy + 1; } else { if (sy < 0) sy = 0; else if (sy >= th) sy = th - 1; if (sY < 0) sY = 0; else if (sY >= th) sY = th - 1; } } else if (mir) { const a = 2 * tw, b = 2 * th; sx = (sx % a + a) % a; if (sx >= tw) sx = a - 1 - sx; sX = (sX % a + a) % a; if (sX >= tw) sX = a - 1 - sX; sy = (sy % b + b) % b; if (sy >= th) sy = b - 1 - sy; sY = (sY % b + b) % b; if (sY >= th) sY = b - 1 - sY; } else { if (sx < 0) sx = 0; else if (sx >= tw) sx = tw - 1; if (sX < 0) sX = 0; else if (sX >= tw) sX = tw - 1; if (sy < 0) sy = 0; else if (sy >= th) sy = th - 1; if (sY < 0) sY = 0; else if (sY >= th) sY = th - 1; }
          const p = d[sy * tw + sx], q = d[sy * tw + sX], m = d[sY * tw + sx], n = d[sY * tw + sX], gX = 256 - fx, gY = 256 - fy;
          const a = (imul(p & M1, gX) + imul(q & M1, fx)) >>> 8 & M1, b = (imul(p >>> 8 & M1, gX) + imul(q >>> 8 & M1, fx)) >>> 8 & M1, c = (imul(m & M1, gX) + imul(n & M1, fx)) >>> 8 & M1, e = (imul(m >>> 8 & M1, gX) + imul(n >>> 8 & M1, fx)) >>> 8 & M1, rb = (imul(a, gY) + imul(c, fy)) >>> 8 & M1, ga = (imul(b, gY) + imul(e, fy)) >>> 8 & M1;
          let R = (rb & 255) * l >> 8, G = (ga & 255) * l >> 8, B = (rb >>> 16) * l >> 8; if (R > 255) R = 255; if (G > 255) G = 255; if (B > 255) B = 255;
          if (plain) { C[i] = 0xff000000 | B << 16 | G << 8 | R; if (write) Z[i] = iw; continue; }
          const al = (ga >>> 16) * opacity; if (al < 3 || part && al > 246 !== (part === 1)) continue; if (al > 246 && !tint) { C[i] = 0xff000000 | B << 16 | G << 8 | R; if (write) Z[i] = iw; continue; } const o = C[i], g = 1 - al / 255, f = opacity; C[i] = 0xff000000 | (o >>> 16 & 255) * g + B * tb * f << 16 | (o >>> 8 & 255) * g + G * tg * f << 8 | (o & 255) * g + R * tr * f; if (write && al > 128) Z[i] = iw;
        }
      }
    }

    /* a triangle with a colour at each corner */
    coloured(o, a, b, c, opacity, write, near = 1) {
      const { X, Y, W: Q, R: CR, V: CG, B: CB } = o, x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c], A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), W = this.w, H = this.h, C = this.C, Z = this.Z;
      const ax = Math.min(x0, x1, x2), bx = Math.max(x0, x1, x2), ay = Math.min(y0, y1, y2), by = Math.max(y0, y1, y2); if (A === 0 || bx < 0 || by < 0 || ax >= W || ay >= H) return; const y_ = Math.max(0, Math.ceil(ay - .5)), Y_ = Math.min(H - 1, Math.ceil(by - .5) - 1); if (y_ > Y_) return;
      const iA = 1 / A, e1x = x1 - x0, e2x = x2 - x0, e1y = y1 - y0, e2y = y2 - y0, w0 = Q[a], p1 = Q[b] - w0, p2 = Q[c] - w0, wx = (p1 * e2y - p2 * e1y) * iA, wy = (p2 * e1x - p1 * e2x) * iA, r0 = CR[a], r1 = CR[b] - r0, r2 = CR[c] - r0, rx = (r1 * e2y - r2 * e1y) * iA, ry = (r2 * e1x - r1 * e2x) * iA, g0 = CG[a], g1 = CG[b] - g0, g2 = CG[c] - g0, gx = (g1 * e2y - g2 * e1y) * iA, gy = (g2 * e1x - g1 * e2x) * iA, b0 = CB[a], b1 = CB[b] - b0, b2 = CB[c] - b0, bX = (b1 * e2y - b2 * e1y) * iA, bY = (b2 * e1x - b1 * e2x) * iA;
      for (let y = y_; y <= Y_; y++) {
        const cy = y + .5; let xa = 1e9, xb = -1e9; if (y0 <= cy !== y1 <= cy) { const x = x0 + (cy - y0) / (y1 - y0) * (x1 - x0); if (x < xa) xa = x; if (x > xb) xb = x; } if (y1 <= cy !== y2 <= cy) { const x = x1 + (cy - y1) / (y2 - y1) * (x2 - x1); if (x < xa) xa = x; if (x > xb) xb = x; } if (y2 <= cy !== y0 <= cy) { const x = x2 + (cy - y2) / (y0 - y2) * (x0 - x2); if (x < xa) xa = x; if (x > xb) xb = x; }
        let P = Math.ceil(xa - .5), E = Math.ceil(xb - .5); if (P < 0) P = 0; if (E > W) E = W; if (P >= E) continue; const ox = P + .5 - x0, oy = cy - y0; let iw = w0 + wx * ox + wy * oy, r = r0 + rx * ox + ry * oy, g = g0 + gx * ox + gy * oy, t = b0 + bX * ox + bY * oy;
        for (let i = y * W + P, j = y * W + E; i < j; i++, iw += wx, r += rx, g += gx, t += bX) { if (iw * near < Z[i]) continue; const R = r < 0 ? 0 : r > 255 ? 255 : r, G = g < 0 ? 0 : g > 255 ? 255 : g, B = t < 0 ? 0 : t > 255 ? 255 : t; if (opacity >= 1) C[i] = 0xff000000 | B << 16 | G << 8 | R; else { const s = C[i], k = 1 - opacity; C[i] = 0xff000000 | (s >>> 16 & 255) * k + B * opacity << 16 | (s >>> 8 & 255) * k + G * opacity << 8 | (s & 255) * k + R * opacity; } if (write) Z[i] = iw; }
      }
    }

    /* a triangle whose colour is worked out point by point from its place on the object.
       f(x, y, z, l, s) fills out[0..3]: red, green, blue, and how much of what is below stays */
    worked(o, a, b, c, f, write, near = 1, P = o.P, k = 3) {
      const { X, Y, W: Q, L, G } = o, x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c], A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), W = this.w, H = this.h, C = this.C, Z = this.Z, out = this.out;
      const ax = Math.min(x0, x1, x2), bx = Math.max(x0, x1, x2), ay = Math.min(y0, y1, y2), by = Math.max(y0, y1, y2); if (A === 0 || bx < 0 || by < 0 || ax >= W || ay >= H) return; const y_ = Math.max(0, Math.ceil(ay - .5)), Y_ = Math.min(H - 1, Math.ceil(by - .5) - 1); if (y_ > Y_) return;
      const iA = 1 / A, e1x = (x1 - x0) * iA, e2x = (x2 - x0) * iA, e1y = (y1 - y0) * iA, e2y = (y2 - y0) * iA; let m = a * k, n = b * k, h = c * k, d1, d2; const w0 = Q[a]; d1 = Q[b] - w0; d2 = Q[c] - w0; const wx = d1 * e2y - d2 * e1y, wy = d2 * e1x - d1 * e2x, p0 = P[m]; d1 = P[n] - p0; d2 = P[h] - p0; const px = d1 * e2y - d2 * e1y, py = d2 * e1x - d1 * e2x, q0 = P[m + 1]; d1 = P[n + 1] - q0; d2 = P[h + 1] - q0; const qx = d1 * e2y - d2 * e1y, qy = d2 * e1x - d1 * e2x, r0 = k > 2 ? P[m + 2] : 0; d1 = k > 2 ? P[n + 2] - r0 : 0; d2 = k > 2 ? P[h + 2] - r0 : 0; const rx = d1 * e2y - d2 * e1y, ry = d2 * e1x - d1 * e2x, l0 = L[a]; d1 = L[b] - l0; d2 = L[c] - l0; const lx = d1 * e2y - d2 * e1y, ly = d2 * e1x - d1 * e2x, s0 = G[a]; d1 = G[b] - s0; d2 = G[c] - s0; const sx = d1 * e2y - d2 * e1y, sy = d2 * e1x - d1 * e2x;
      for (let y = y_; y <= Y_; y++) {
        const cy = y + .5; let xa = 1e9, xb = -1e9; if (y0 <= cy !== y1 <= cy) { const x = x0 + (cy - y0) / (y1 - y0) * (x1 - x0); if (x < xa) xa = x; if (x > xb) xb = x; } if (y1 <= cy !== y2 <= cy) { const x = x1 + (cy - y1) / (y2 - y1) * (x2 - x1); if (x < xa) xa = x; if (x > xb) xb = x; } if (y2 <= cy !== y0 <= cy) { const x = x2 + (cy - y2) / (y0 - y2) * (x0 - x2); if (x < xa) xa = x; if (x > xb) xb = x; }
        let T = Math.ceil(xa - .5), E = Math.ceil(xb - .5); if (T < 0) T = 0; if (E > W) E = W; if (T >= E) continue; const oy = cy - y0; for (let x = T, i = y * W + T; x < E; x++, i++) {
          const ox = x + .5 - x0, iw = w0 + wx * ox + wy * oy; if (iw * near < Z[i]) continue; f(p0 + px * ox + py * oy, q0 + qx * ox + qy * oy, r0 + rx * ox + ry * oy, l0 + lx * ox + ly * oy, s0 + sx * ox + sy * oy); const k = out[3]; if (k >= 1) continue; const o = C[i], R = (o & 255) * k + out[0], G = (o >>> 8 & 255) * k + out[1], B = (o >>> 16 & 255) * k + out[2]; C[i] = 0xff000000 | (B > 255 ? 255 : B) << 16 | (G > 255 ? 255 : G) << 8 | (R > 255 ? 255 : R); if (write) Z[i] = iw;
        }
      }
    }

    /* ---------- materials that the graphics card paints with its own formula ---------- */
    special(mesh, mat) {
      const out = this.out, A = mesh.geometry.attributes;
      if (mat.isShaderMaterial) {
        const f = mat.fragmentShader, ring = (d, edge, soft, aK, g, rgb) => { const a = clamp(1 - d / soft, 0, 1), b = clamp(1 - (d - edge[0]) / edge[1], 0, 1), q = g * b * b, al = q + aK * a * a * (1 - q); out[0] = rgb[0] * q * 255; out[1] = rgb[1] * q * 255; out[2] = rgb[2] * q * 255; out[3] = 1 - al; }, GOLD = [1, .92, .58];
        if (f.includes('-.17')) return { soft: 1, set: i => { const g = A.glow.array, a = A.ao.array[i], w = g[i * 4 + 3]; return a + w < .01 ? null : (x, y, z) => { const qx = Math.abs(x) - .3, qz = Math.abs(z) - .3; ring(Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - .17, [.03, .28], .42, a, w, GOLD); }; } };
        if (f.includes('1.05')) return { soft: 1, set: i => { const g = A.aG.array, a = g[i * 2], w = g[i * 2 + 1]; return a + w < .01 ? null : (x, y, z) => { const d = Math.hypot(x, z), b = clamp(1 - (d - 1.02) / .42, 0, 1), q = w * b * b, al = q + a * clamp(1 - d / 1.05, 0, 1) * (1 - q); out[0] = 255 * q; out[1] = 235 * q; out[2] = 148 * q; out[3] = 1 - al; }; } };
        if (f.includes('.42,0.,1.)')) return { soft: 1, set: i => { const g = A.aG.array, a = g[i * 2], w = g[i * 2 + 1]; return a + w < .01 ? null : (x, y, z) => ring(Math.hypot(x, z) - 1, [.02, .3], .42, a, w, GOLD); } };
        return { soft: 1, set: () => (x, y) => { const a = clamp(1 - (Math.hypot(x, y) - .98) / .2, 0, 1); out[0] = out[1] = out[2] = 0; out[3] = 1 - .62 * a * a; } };
      }
      const key = mat.customProgramCacheKey(), lin = (a, i) => [...film(a[i * 3], a[i * 3 + 1], a[i * 3 + 2])], mix = (a, b, t) => { out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; }, more = (a, t) => { out[0] += (a[0] - out[0]) * t; out[1] += (a[1] - out[1]) * t; out[2] += (a[2] - out[2]) * t; }, lit = (l, s) => { const k = K1[l <= 0 ? 0 : l >= 1 ? 4096 : l * 4096 | 0], g = s * 255; out[0] = out[0] * k + g; out[1] = out[1] * k + g; out[2] = out[2] * k + g; out[3] = 0; };
      const look = (t, x, y, sh) => { const p = t.levels[1] || t.levels[0], u = clamp(x * p.w - .5, 0, p.w - 1.001), v = clamp(y * p.h - .5, 0, p.h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, d = p.d, o = j * p.w + i; return (((d[o] >>> sh & 255) * (1 - a) + (d[o + 1] >>> sh & 255) * a) * (1 - b) + ((d[o + p.w] >>> sh & 255) * (1 - a) + (d[o + p.w + 1] >>> sh & 255) * a) * b) / 255; };
      if (key === 'die') { const t = picture(mat.soft.atlas, true), side = A.aSide.array; return { uv: 1, gloss: .5, set: i => { const body = lin(A.aCol.array, i), ink = lin(A.aInk.array, i), kd = Math.round(A.aKind.array[i]); return tri => { const sd = Math.round(side[tri]); let cx = -1, cy = 0; if (kd >= 0) { if (kd < 2) { cx = sd - 1; cy = kd; } else if (kd < 3) { cx = sd > 5 ? 3 : sd - 1; cy = 2; } else if (kd < 4) { cx = sd > 5 ? 5 : sd - 1; cy = 2; } else { cx = kd - 10; cy = 3; } } return (u, v, _, l, s) => { const r = cx < 0 ? 0 : look(t, (cx + clamp(u, .01, .99)) / 6, (cy + 1 - clamp(v, .01, .99)) / 4, 0); mix(body, ink, ss(.25, .7, r)); lit(l, s * (1 - .9 * r)); }; }; } }; }
      if (key === 'chip') { return { gloss: .35, set: i => { const t = picture(mat.soft.lab, true); const co = lin(A.aCol.array, i), ink = lin(A.aInk.array, i), ce = A.aCell.array[i], cx = ce % 8, cy = ce / 8 | 0, pale = co[0] + co[1] + co[2] > 600, dark = pale ? [70, 70, 70] : co.map(v => v * .8), in2 = co.map(v => v * .76 + 20), e = this.edge; return () => (x, y, z, l, s) => { const r = Math.sqrt(x * x + z * z), a = Math.atan2(z, x), f = a / 6.28318 * 6, seg = (f - Math.floor(f) - .5) * 1.0472; mix(co, ink, (1 - ss(.2 - e, .2 + e, Math.abs(seg))) * ss(.72 - e, .72 + e, r)); more(ink, .9 * (1 - ss(.035 - e, .035 + e, Math.abs(Math.abs(seg) - .33))) * ss(.8 - e, .8 + e, r) * (1 - ss(.92 - e, .92 + e, r))); more(ink, .95 * ss(.655 - e, .655 + e, r) * (1 - ss(.69 - e, .69 + e, r))); if (y > .05 && r < .66) { const w = (.5 + .5 * Math.sin(a * 36) * ss(.5, .62, r)) * 8, g = ss(.63 - e, .63 + e, r); out[0] = 243 + w * .6; out[1] = 236 + w; out[2] = 220 + w * 1.6; more(in2, g); more(dark, ss(.35, .65, look(t, (cx + clamp(x / 1.06 + .5, .01, .99)) / 8, (cy + clamp(z / 1.06 + .5, .01, .99)) / 8, 24))); } lit(l, s); }; } }; }
      if (key === 'ball') { const CREAM = [...film(.97, .95, .9)], BLACK = [...film(.03, .03, .03)]; return { gloss: 1, set: i => { const t = picture(mat.soft.lab, true); const co = lin(A.aCol.array, i), ce = A.aCell.array[i], cx = ce % 16, cy = ce / 16 | 0, e = this.edge * 1.5; return () => (X, Y, Z, l, s) => { const n = 1 / Math.sqrt(X * X + Y * Y + Z * Z), x = X * n, y = Y * n, z = Z * n, kx = Math.abs(x), ky = Math.abs(y), kz = Math.abs(z); let u, v; if (ky >= kx && ky >= kz) { u = x; v = z * Math.sign(y); } else if (kx > kz) { u = -z * Math.sign(x); v = -y; } else { u = x * Math.sign(z); v = -y; } const r = Math.sqrt(u * u + v * v) / .58; mix(co, CREAM, 1 - ss(1 - e, 1 + e, r)); more(CREAM, .9 * (1 - ss(.05, .05 + e, Math.abs(r - 1.16)))); if (r < 1) more(BLACK, ss(.35, .65, look(t, (cx + clamp(u / .58 * .5 / .86 + .5, .01, .99)) / 16, (cy + clamp(v / .58 * .5 / .86 + .5, .01, .99)) / 10, 24))); lit(l, s); }; } }; }
      return null;
    }

    /* ---------- any object of the scene ---------- */
    object(mesh, { flat = false, near = 1 } = {}) {
      const g = mesh.geometry, o = this.geo(g), many = mesh.isInstancedMesh, count = many ? mesh.count : 1, mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material], W = mesh.matrixWorld.elements, M = new Float64Array(16);
      for (let n = 0; n < count; n++) {
        let m = W; if (many) { const q = mesh.instanceMatrix.array, b = n * 16; if (q[b] === 0 && q[b + 1] === 0 && q[b + 2] === 0) continue; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) M[c * 4 + r] = W[r] * q[b + c * 4] + W[4 + r] * q[b + c * 4 + 1] + W[8 + r] * q[b + c * 4 + 2] + W[12 + r] * q[b + c * 4 + 3]; m = M; }
        /* off the screen */
        { const e = this.e, x = m[12], y = m[13], z = m[14], w = e[3] * x + e[7] * y + e[11] * z + e[15], b = o.box, k = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])), R = Math.hypot(Math.max(-b[0], b[3]), Math.max(-b[1], b[4]), Math.max(-b[2], b[5])) * k / w * this.focal; if (w < 1) continue; const X = (1 + (e[0] * x + e[4] * y + e[8] * z + e[12]) / w) * this.w / 2, Y = (1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w) * this.h / 2; if (X + R < 0 || Y + R < 0 || X - R > this.w || Y - R > this.h || R < .4) continue; this.edge = Math.max(.012, 1.2 / (k / w * this.focal)); }
        const first = mats[0], sp = first.isShaderMaterial || first.soft ? (mesh.softSet || (mesh.softSet = this.special(mesh, first))) : null;
        if (sp) { const f = sp.set(n); if (!f) continue; this.place(o, m, sp.gloss || 0); const I = o.I, X = o.X, Y = o.Y; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if (!sp.soft && (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]) >= 0) continue; this.worked(o, a, b, c, sp.soft ? f : f(a), !sp.soft, sp.soft ? 1.0003 : 1, sp.uv ? o.U : o.P, sp.uv ? 2 : 3); } continue; }
        const parts = mats.length > 1 && o.groups.length ? o.groups : [{ start: 0, count: o.I.length, materialIndex: 0 }], shiny = mats.reduce((v, q) => Math.max(v, q.clearcoat || 0, q.roughness !== undefined ? 1 - q.roughness * 1.4 : 0, q.metalness || 0), 0); this.place(o, m, first.isMeshBasicMaterial ? 0 : clamp(shiny, 0, 1) * .55);
        for (const p of parts) this.part(mesh, o, mats[p.materialIndex] || first, p, n, near);
      }
    }
    part(mesh, o, mat, p, n, near) {
      if (!mat || mat.visible === false || mat.opacity < .01) return; const I = o.I, end = Math.min(I.length, p.start + p.count, (o.range.start || 0) + o.range.count), { X, Y, W, L, G, U, R, V, B, K } = o, both = mat.side === 2, inside = mat.side === 1, c = mat.color || { r: 1, g: 1, b: 1 }, ic = mesh.instanceColor && mesh.instanceColor.array, r = c.r * (ic ? ic[n * 3] : 1), g = c.g * (ic ? ic[n * 3 + 1] : 1), b = c.b * (ic ? ic[n * 3 + 2] : 1), t = mat.map && U ? picture(mat.map) : null, basic = mat.isMeshBasicMaterial, op = mat.transparent ? mat.opacity : 1, write = mat.depthWrite !== false; if (mat.polygonOffset) near *= 1.0004;
      const glow = mat.emissive && mat.emissiveIntensity ? [mat.emissive.r * mat.emissiveIntensity, mat.emissive.g * mat.emissiveIntensity, mat.emissive.b * mat.emissiveIntensity] : [0, 0, 0];
      if (t) {
        const white = r > .98 && g > .98 && b > .98, tint = white ? null : [srgb(r) / 255, srgb(g) / 255, srgb(b) / 255], fl = mat.map.flipY !== false, rep = mat.map.repeat, off = mat.map.offset; for (let q = 0; q < o.n; q++) { const k = L[q], v = U[q * 2 + 1] * rep.y + off.y; R[q] = U[q * 2] * rep.x + off.x; V[q] = fl ? 1 - v : v; B[q] = basic ? 1 : K1[k >= 1 ? 4096 : k <= 0 ? 0 : k * 4096 | 0] + G[q] * .8; }
        for (let i = p.start; i < end; i += 3) { const x = I[i], y = I[i + 1], z = I[i + 2]; if (!both) { const A = (X[y] - X[x]) * (Y[z] - Y[x]) - (X[z] - X[x]) * (Y[y] - Y[x]); if (inside ? A <= 0 : A >= 0) continue; } this.textured(t, X[x], Y[x], W[x], R[x], V[x], B[x], X[y], Y[y], W[y], R[y], V[y], B[y], X[z], Y[z], W[z], R[z], V[z], B[z], tint, op, write, near, 0); } return;
      }
      const vc = mat.vertexColors && K; for (let i = 0; i < o.n; i++) { const l = basic ? 1 : L[i], s = basic ? 0 : G[i] * 255, a = vc ? K[i * 3] : 1, d = vc ? K[i * 3 + 1] : 1, e = vc ? K[i * 3 + 2] : 1; const q = film(r * a + glow[0], g * d + glow[1], b * e + glow[2], l < 0 ? 0 : l); R[i] = q[0] + s; V[i] = q[1] + s; B[i] = q[2] + s; }
      for (let i = p.start; i < end; i += 3) { const x = I[i], y = I[i + 1], z = I[i + 2], A = (X[y] - X[x]) * (Y[z] - Y[x]) - (X[z] - X[x]) * (Y[y] - Y[x]); if (!both && (inside ? A <= 0 : A >= 0)) continue; this.coloured(o, x, y, z, op, write, near); }
    }

    /* ---------- cards ----------
       From the top card down, so that a covered card costs nothing; then once more from
       the lowest up for what is half see-through: the smooth edge, the dark rim, the glow. */
    bent(m, at, bx, by, tone, face, back, part) {
      const e = this.e, HW = 3.175, HH = 4.445, hw = this.w / 2, hh = this.h / 2, S = this.lamps[0], nx = bx[1] || bx[2] ? 8 : 1, ny = by[1] || by[2] ? 10 : 1, X = this.cx, Y = this.cy, Q = this.cw, L = this.cl; let i = 0;
      const sc = Math.hypot(m[at], m[at + 1], m[at + 2]); for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) {
        let x = (k / nx * 2 - 1) * HW, y = (j / ny * 2 - 1) * HH, z = 0, a = 0, b = 0, c = 1; { let s = y - by[0], q = s > 0 ? by[1] : by[2]; if (Math.abs(q) > 1e-5) { const t = q * s, d = 1 / q, sn = Math.sin(t), cs = Math.cos(t); y = by[0] + sn * d; z = d - cs * d; b = -sn; c = cs; } s = x - bx[0]; q = s > 0 ? bx[1] : bx[2]; if (Math.abs(q) > 1e-5) { const t = q * s, d = 1 / q - z, sn = Math.sin(t), cs = Math.cos(t); x = bx[0] + sn * d; z = 1 / q - cs * d; a = -c * sn; c = c * cs; } }
        const wx = m[at] * x + m[at + 4] * y + m[at + 8] * z + m[at + 12], wy = m[at + 1] * x + m[at + 5] * y + m[at + 9] * z + m[at + 13], wz = m[at + 2] * x + m[at + 6] * y + m[at + 10] * z + m[at + 14], w = 1 / (e[3] * wx + e[7] * wy + e[11] * wz + e[15]); X[i] = (1 + (e[0] * wx + e[4] * wy + e[8] * wz + e[12]) * w) * hw; Y[i] = (1 - (e[1] * wx + e[5] * wy + e[9] * wz + e[13]) * w) * hh; Q[i] = w;
        const p = (m[at] * a + m[at + 4] * b + m[at + 8] * c) / sc, q = (m[at + 1] * a + m[at + 5] * b + m[at + 9] * c) / sc, r = (m[at + 2] * a + m[at + 6] * b + m[at + 10] * c) / sc; L[i] = p * S[0] + q * S[1] + r * S[2]; this.cn[i] = q;
      }
      for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, b = a + 1, c = a + nx + 1, d = c + 1, A = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (Math.abs(A) < .01) continue; const up = A < 0, t = up ? face : back, s = up ? 1 : -1; if (!t) continue; const u0 = up ? k / nx : 1 - k / nx, u1 = up ? (k + 1) / nx : 1 - (k + 1) / nx, v0 = 1 - j / ny, v1 = 1 - (j + 1) / ny, la = paperLight(L[a] * s, this.cn[a] * s, tone), lb = paperLight(L[b] * s, this.cn[b] * s, tone), lc = paperLight(L[c] * s, this.cn[c] * s, tone), ld = paperLight(L[d] * s, this.cn[d] * s, tone);
        this.textured(t, X[a], Y[a], Q[a], u0, v0, la, X[b], Y[b], Q[b], u1, v0, lb, X[d], Y[d], Q[d], u1, v1, ld, null, 1, true, 1, part); this.textured(t, X[a], Y[a], Q[a], u0, v0, la, X[d], Y[d], Q[d], u1, v1, ld, X[c], Y[c], Q[c], u0, v1, lc, null, 1, true, 1, part); }
    }
    /* screen -> place on a flat card, in cm from its middle: (q0, q1) / q2, and q2 is also 1 / distance */
    flat(m, at) {
      const e = this.e, hw = this.w / 2, hh = this.h / 2, f = (c, k) => { const x = m[at + c], y = m[at + c + 1], z = m[at + c + 2], X = e[0] * x + e[4] * y + e[8] * z + e[12] * k, Y = e[1] * x + e[5] * y + e[9] * z + e[13] * k, W = e[3] * x + e[7] * y + e[11] * z + e[15] * k; return [(X + W) * hw, (W - Y) * hh, W]; }, [a, d, g] = f(0, 0), [b, E, h] = f(4, 0), [c, F, i] = f(12, 1);
      const A = E * i - F * h, B = F * g - d * i, D = d * h - E * g, det = a * A + b * B + c * D; if (Math.abs(det) < 1e-6) return null; const k = 1 / det, M = this.hm; M[0] = A * k; M[1] = (c * h - b * i) * k; M[2] = (b * F - c * E) * k; M[3] = B * k; M[4] = (a * i - c * g) * k; M[5] = (c * d - a * F) * k; M[6] = D * k; M[7] = (b * g - a * h) * k; M[8] = (a * E - b * d) * k; return det;
    }
    /* the part of a picture row where |x| < X and |y| < Y on the card */
    reach(y, X, Y) {
      const M = this.hm, r = this.span; let a = 0, b = this.w; const c0 = M[1] * y + M[2], c1 = M[4] * y + M[5], c2 = M[7] * y + M[8];
      for (let n = 0; n < 4; n++) { const s = n & 1 ? -1 : 1, L = n < 2 ? X : Y, k = (n < 2 ? M[0] : M[3]) * s + M[6] * L, q = (n < 2 ? c0 : c1) * s + c2 * L; if (k > 1e-12) { const x = -q / k; if (x > a) a = x; } else if (k < -1e-12) { const x = -q / k; if (x < b) b = x; } else if (q < 0) { r[0] = 1; r[1] = 0; return; } } r[0] = a; r[1] = b;
    }
    rows(m, at, r) { const e = this.e, hh = this.h / 2, X = 3.175 + r, Y = 4.445 + r; let a = 1e9, b = -1e9; for (let n = 0; n < 4; n++) { const x = n & 1 ? X : -X, y = n & 2 ? Y : -Y, wx = m[at] * x + m[at + 4] * y + m[at + 12], wy = m[at + 1] * x + m[at + 5] * y + m[at + 13], wz = m[at + 2] * x + m[at + 6] * y + m[at + 14], w = e[3] * wx + e[7] * wy + e[11] * wz + e[15]; if (w < .5) return false; const q = (1 - (e[1] * wx + e[5] * wy + e[9] * wz + e[13]) / w) * hh; if (q < a) a = q; if (q > b) b = q; } this.ya = Math.max(0, Math.ceil(a - .5)); this.yb = Math.min(this.h - 1, Math.ceil(b - .5) - 1); return this.ya <= this.yb; }
    solid(o) {
      const { m, at, t, side, l } = o; if (!this.flat(m, at) || !this.rows(m, at, 0)) return; const M = this.hm, W = this.w, C = this.C, Z = this.Z, sp = this.span, e = o.edge = 1 / o.ppc, lv = t.levels; let n = 0; while (n < lv.length - 1 && lv[n].h / 8.89 > o.ppc * 1.4) n++; const T = lv[n], d = T.d, tw = T.w, th = T.h, ku = tw / 6.35 * side, kv = -th / 8.89, hu = tw / 2 - .5, hv = th / 2 - .5, IX = 3.175 - .5 * e, IY = 4.445 - .5 * e, l8 = l * 256;
      for (let y = this.ya; y <= this.yb; y++) {
        const cy = y + .5; this.reach(cy, IX, IY); let X = Math.ceil(sp[0] - .5), E = Math.ceil(sp[1] - .5); if (X < 0) X = 0; if (E > W) E = W; if (X >= E) continue; const cx = X + .5; let q0 = M[0] * cx + M[1] * cy + M[2], q1 = M[3] * cx + M[4] * cy + M[5], q2 = M[6] * cx + M[7] * cy + M[8];
        for (let i = y * W + X, j = y * W + E; i < j; i++, q0 += M[0], q1 += M[3], q2 += M[6]) {
          if (q2 < Z[i]) continue; const k = 1 / q2, x = q0 * k, v = q1 * k, ax = x < 0 ? -x : x, ay = v < 0 ? -v : v; if (ax > 2.835 && ay > 4.105) { const p = ax - 2.835, q = ay - 4.105, r = .34 - .5 * e; if (p * p + q * q > r * r) continue; }
          let s = x * ku + hu, r = v * kv + hv; if (s < 0) s = 0; if (r < 0) r = 0; let sx = s | 0, sy = r | 0; if (sx > tw - 2) sx = tw - 2; if (sy > th - 2) sy = th - 2; const fx = (s - sx) * 256 | 0, fy = (r - sy) * 256 | 0, a = sy * tw + sx, p = d[a], q = d[a + 1], g = d[a + tw], n = d[a + tw + 1], gX = 256 - fx, gY = 256 - fy;
          const A = (imul(p & M1, gX) + imul(q & M1, fx)) >>> 8 & M1, B = (imul(p >>> 8 & M1, gX) + imul(q >>> 8 & M1, fx)) >>> 8 & M1, c = (imul(g & M1, gX) + imul(n & M1, fx)) >>> 8 & M1, h = (imul(g >>> 8 & M1, gX) + imul(n >>> 8 & M1, fx)) >>> 8 & M1, rb = (imul(A, gY) + imul(c, fy)) >>> 8 & M1, ga = (imul(B, gY) + imul(h, fy)) >>> 8 & 255; C[i] = 0xff000000 | (rb >>> 16) * l8 >> 8 << 16 | ga * l8 >> 8 << 8 | (rb & 255) * l8 >> 8; Z[i] = q2;
        }
      }
    }
    /* smooth edge (when the card is flat), dark rim and glow */
    ring(o, edge) {
      const { m, at, a, soft, g } = o; if (!this.flat(m, at)) return; const e = 1 / o.ppc, R = Math.max(a > .004 ? soft : 0, g ? 1.05 : 0, e); if (!this.rows(m, at, R)) return; const M = this.hm, W = this.w, C = this.C, Z = this.Z, sp = this.span, t = o.t, T = t && t.levels[Math.min(t.levels.length - 1, 2)], l = o.l, pulse = this.world.pulse.value, ia = soft ? 1 / soft : 0, in1 = 3.175 - e, in2 = 4.445 - e;
      for (let y = this.ya; y <= this.yb; y++) {
        const cy = y + .5; this.reach(cy, in1, 4.105); let s0 = sp[0], s1 = sp[1]; this.reach(cy, 2.835, in2); if (sp[1] - sp[0] > s1 - s0) { s0 = sp[0]; s1 = sp[1]; } const J = Math.ceil(s0 - .5), K = Math.ceil(s1 - .5); this.reach(cy, 3.175 + R, 4.445 + R); let X = Math.ceil(sp[0] - .5), E = Math.ceil(sp[1] - .5); if (X < 0) X = 0; if (E > W) E = W;
        for (let x = X; x < E; x++) {
          if (x === J && K > J) { x = K - 1; continue; } const i = y * W + x, cx = x + .5, q2 = M[6] * cx + M[7] * cy + M[8]; if (q2 * 1.00027 < Z[i]) continue; const k = 1 / q2, lx = (M[0] * cx + M[1] * cy + M[2]) * k, ly = (M[3] * cx + M[4] * cy + M[5]) * k, p = (lx < 0 ? -lx : lx) - 2.835, q = (ly < 0 ? -ly : ly) - 4.105, d = (p > 0 && q > 0 ? Math.sqrt(p * p + q * q) : p > q ? p : q) - .34; if (d > R || d < -e) continue;
          let c = C[i], r = c & 255, n = c >>> 8 & 255, b = c >>> 16 & 255; if (d > -.5 * e || !edge) { if (g) { const h = 1 - d / 1.05, v = h > 0 ? g[3] * pulse * (d <= .2 ? 1 : h * h) : 0, w = 1 - v; r = r * w + 255 * v; n = n * w + g[4] * v; b = b * w + g[5] * v; } if (a > .004) { let h = 1 - d * ia; if (h > 1) h = 1; if (h > 0) { h = 1 - a * h * h * .8; r *= h; n *= h; b *= h; } } }
          if (edge) { const v = .5 - d / e; if (v > 0) { const w = v > 1 ? 1 : v, u = Math.min(T.w - 1, Math.max(0, (lx * o.side / 6.35 + .5) * T.w | 0)), z = Math.min(T.h - 1, Math.max(0, (.5 - ly / 8.89) * T.h | 0)), s = T.d[z * T.w + u]; r += ((s & 255) * l - r) * w; n += ((s >>> 8 & 255) * l - n) * w; b += ((s >>> 16 & 255) * l - b) * w; if (w > .5 && q2 > Z[i]) Z[i] = q2; } }
          C[i] = 0xff000000 | b << 16 | n << 8 | r;
        }
      }
    }
    /* one card, ready to draw: which side shows, how much light it gets */
    ready(m, at, tone, face, back, a, soft, g) {
      const S = this.lamps[0], sc = Math.hypot(m[at + 8], m[at + 9], m[at + 10]) || 1, nx = m[at + 8] / sc, ny = m[at + 9] / sc, nz = m[at + 10] / sc, v = this.eye, up = (v.x - m[at + 12]) * nx + (v.y - m[at + 13]) * ny + (v.z - m[at + 14]) * nz > 0, s = up ? 1 : -1, size = Math.hypot(m[at], m[at + 1], m[at + 2]), e = this.e;
      return { m, at, side: s, t: up ? face : back, l: paperLight((nx * S[0] + ny * S[1] + nz * S[2]) * s, ny * s, tone), a, soft, g, ppc: this.focal * size / (e[3] * m[at + 12] + e[7] * m[at + 13] + e[11] * m[at + 14] + e[15]) };
    }
    cards() {
      const { cards, pools, aoAttr, glowAttr, mats } = this.world.now(); if (!pools.back) return; const u = pools.back.u, M = u.m.array, bx = u.bx.array, by = u.by.array, list = [], back = picture(mats.back.map), glow = glowAttr.array, dark = aoAttr.array;
      for (const c of cards) {
        if (!c || !c.on) continue; const i = c.uid, at = i * 16; if (M[at] === 0 && M[at + 1] === 0 && M[at + 2] === 0) continue; const g = i < 1080 && glow[i * 4 + 3] > .004 ? [glow[i * 4], glow[i * 4 + 1], glow[i * 4 + 2], glow[i * 4 + 3], 255 * Math.sqrt(glow[i * 4 + 1]), 255 * Math.sqrt(glow[i * 4 + 2])] : null, o = this.ready(M, at, u.t.array[i], c.id >= 0 ? picture(mats.face[c.id].map) : back, back, i < 1080 ? dark[i * 2] : 0, dark[i * 2 + 1], g); if (!(o.ppc > 0)) continue; { /* of two leaning cards the one whose face is higher over the same spot lies on top */ const sc = 1 / (Math.hypot(M[at + 8], M[at + 9], M[at + 10]) || 1), ny = Math.abs(M[at + 9]) * sc, q = M[at + 9] < 0 ? -sc : sc; o.h = M[at + 13] + (ny > .9 ? (M[at + 12] * M[at + 8] + M[at + 14] * M[at + 10]) * q / ny : 0); } o.c = c; const b = i * 3; if (Math.max(Math.abs(bx[b + 1]), Math.abs(bx[b + 2])) > .03 || Math.max(Math.abs(by[b + 1]), Math.abs(by[b + 2])) > .016) { o.bx = [bx[b], bx[b + 1], bx[b + 2]]; o.by = [by[b], by[b + 1], by[b + 2]]; o.face = c.id >= 0 ? picture(mats.face[c.id].map) : back; } list.push(o);
      }
      list.sort((a, b) => b.h - a.h);
      /* in a squared pack only the top card and a few edges can be seen */
      const top = new Map(); for (const o of list) { const m = o.m, at = o.at, k = Math.round(m[at + 12] * 4) * 1e6 + Math.round(m[at + 14] * 4) * 1e3 + Math.round(m[at] * 20) + Math.round(m[at + 2] * 20) * .01, n = top.get(k) || 0; top.set(k, n + 1); o.skip = n > 0 && n % 4 > 0 && !o.a && !o.g; }
      for (const o of list) if (!o.skip) o.bx ? this.bent(o.m, o.at, o.bx, o.by, u.t.array[o.c.uid], rounded(o.face), rounded(back), 1) : this.solid(o);
      for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; if (o.skip) continue; if (o.bx) { if (o.a > .004 || o.g) this.ring(o, false); this.bent(o.m, o.at, o.bx, o.by, u.t.array[o.c.uid], rounded(o.face), rounded(back), 2); } else this.ring(o, true); }
    }
    /* the card in the close-up */
    lensCard({ m, bx, by, face, back }, at) { const b = at / 16 * 3, B = [bx[b], bx[b + 1], bx[b + 2]], D = [by[b], by[b + 1], by[b + 2]]; this.Z.fill(0); for (const part of [1, 2]) this.bent(m, at, B.some(v => Math.abs(v) > 1e-5) ? B : [0, 1e-4, 1e-4], D.some(v => Math.abs(v) > 1e-5) ? D : [0, 1e-4, 1e-4], 1, rounded(face), rounded(back), part); }

    /* ---------- soft shadows on the table: the outlines of what stands there, thrown along the light ---------- */
    shade(mesh) {
      const o = this.geo(mesh.geometry), W = mesh.matrixWorld.elements, many = mesh.isInstancedMesh, count = many ? mesh.count : 1, M = new Float64Array(16), [S] = this.lamps, e = this.e, q = this.q, hw = this.w / 2 / q, hh = this.h / 2 / q, { P, I, X, Y } = o, sx = S[0] / S[1], sz = S[2] / S[1];
      for (let n = 0; n < count; n++) {
        let m = W; if (many) { const q = mesh.instanceMatrix.array, b = n * 16; if (q[b] === 0 && q[b + 1] === 0 && q[b + 2] === 0) continue; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) M[c * 4 + r] = W[r] * q[b + c * 4] + W[4 + r] * q[b + c * 4 + 1] + W[8 + r] * q[b + c * 4 + 2] + W[12 + r] * q[b + c * 4 + 3]; m = M; }
        for (let i = 0, j = 0; i < o.n; i++, j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2], h = Math.max(0, m[1] * x + m[5] * y + m[9] * z + m[13] - .1), a = m[0] * x + m[4] * y + m[8] * z + m[12] - h * sx, c = m[2] * x + m[6] * y + m[10] * z + m[14] - h * sz, w = 1 / (e[3] * a + e[7] * .1 + e[11] * c + e[15]); X[i] = (1 + (e[0] * a + e[4] * .1 + e[8] * c + e[12]) * w) * hw; Y[i] = (1 - (e[1] * a + e[5] * .1 + e[9] * c + e[13]) * w) * hh; }
        for (let i = 0; i < I.length; i += 3) this.blot(X[I[i]], Y[I[i]], X[I[i + 1]], Y[I[i + 1]], X[I[i + 2]], Y[I[i + 2]]);
      }
    }
    blot(x0, y0, x1, y1, x2, y2) {
      if ((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0) >= 0) return; const W = this.sw, H = this.sh, S = this.S, y_ = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), Y_ = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2) - .5) - 1); this.dark = true;
      for (let y = y_; y <= Y_; y++) { const cy = y + .5; let xa = 1e9, xb = -1e9; if (y0 <= cy !== y1 <= cy) { const x = x0 + (cy - y0) / (y1 - y0) * (x1 - x0); if (x < xa) xa = x; if (x > xb) xb = x; } if (y1 <= cy !== y2 <= cy) { const x = x1 + (cy - y1) / (y2 - y1) * (x2 - x1); if (x < xa) xa = x; if (x > xb) xb = x; } if (y2 <= cy !== y0 <= cy) { const x = x2 + (cy - y2) / (y0 - y2) * (x0 - x2); if (x < xa) xa = x; if (x > xb) xb = x; } const a = Math.max(0, Math.ceil(xa - .5)), b = Math.min(W, Math.ceil(xb - .5)); if (a < b) S.fill(1, y * W + a, y * W + b); }
    }
    /* soften the outlines and darken what has been drawn so far */
    shadows(strength = .5) {
      if (!this.dark) return; const W = this.sw, H = this.sh, r = Math.max(1, Math.round(this.focal / 60 * .22 / this.q)), blur = (a, b, n, m, s, t) => { const k = 1 / (2 * r + 1); for (let j = 0; j < m; j++) { let v = 0; const o = j * t; for (let i = -r; i <= r; i++) v += a[o + clamp(i, 0, n - 1) * s]; for (let i = 0; i < n; i++) { b[o + i * s] = v * k; v += a[o + Math.min(n - 1, i + r + 1) * s] - a[o + Math.max(0, i - r) * s]; } } }; for (let p = 0; p < 2; p++) { blur(this.S, this.S2, W, H, 1, W); blur(this.S2, this.S, H, W, W, 1); }
      const C = this.C, w = this.w, h = this.h, q = this.q, S = this.S; for (let y = 0; y < h; y++) { const v = Math.max(0, (y + .5) / q - .5), j = v | 0, b = v - j, o = j * W, o2 = Math.min(H - 1, j + 1) * W; for (let x = 0; x < w; x++) { const u = Math.max(0, (x + .5) / q - .5), i = u | 0, s0 = S[o + i], s1 = S[o2 + i], s2 = S[o + i + 1], s3 = S[o2 + i + 1]; if (s0 + s1 + s2 + s3 < .004) { x += q - 1; continue; } const a = u - i, k = 1 - strength * ((s0 * (1 - a) + s2 * a) * (1 - b) + (s1 * (1 - a) + s3 * a) * b), p = C[y * w + x]; C[y * w + x] = 0xff000000 | (p >>> 16 & 255) * k << 16 | (p >>> 8 & 255) * k << 8 | (p & 255) * k; } }
      S.fill(0); this.dark = false;
    }

    /* ---------- the table ---------- */
    top({ table, TB, ctr }) {
      const e = this.e, w = this.w, h = this.h, top = table.children[0], C = this.C, Z = this.Z; C.fill(0xff06080b); Z.fill(0); if (!top) return;
      const t = top.material.map && top.material.map.soft, reg = top.material.map && top.material.map.reg, { x: HX, z0, z1, R } = TB, mz = (z0 + z1) / 2, hz = (z1 - z0) / 2, far = this.far || (this.far = Float32Array.from({ length: 4097 }, (_, i) => 256 * K1[(1 - .87 * ss(17, 60, Math.sqrt(i))) * 4096 | 0]));
      if (t) {
        /* screen -> table: the inverse of the view on the plane of the table top */
        const a = [e[0], e[8], e[12], e[1], e[9], e[13], e[3], e[11], e[15]], D = [a[4] * a[8] - a[5] * a[7], a[2] * a[7] - a[1] * a[8], a[1] * a[5] - a[2] * a[4], a[5] * a[6] - a[3] * a[8], a[0] * a[8] - a[2] * a[6], a[2] * a[3] - a[0] * a[5], a[3] * a[7] - a[4] * a[6], a[1] * a[6] - a[0] * a[7], a[0] * a[4] - a[1] * a[3]], rows = Math.abs(D[6]) * 2 < 1e-7 * Math.abs(D[8]) + 1e-12 && Math.abs(D[3]) * 2 < 1e-6 * Math.abs(D[5]) + 1e-9;
        const lv = Math.max(0, Math.round(Math.log2(Math.max(1, 60 / this.focal / (reg[2] / t.w))))), T = t.levels[Math.min(t.levels.length - 1, lv)], tw = T.w, d = T.d, quick = this.swift, cx = ctr.x, cz = ctr.y, su = tw / reg[2], sv = tw / reg[3], u0 = (.5 - reg[0] / reg[2]) * tw - .5, v0 = (.5 - reg[1] / reg[3]) * tw - .5, lim = tw - 1.001;
        for (let y = 0; y < h; y++) {
          const Y = 1 - (y + .5) / h * 2, k0 = 1 / (D[7] * Y + D[8]); let A = 0, B = w, wz = 0, wx = 0, dx = 0, iw = 0; if (rows) { wz = (D[4] * Y + D[5]) * k0; const s = Math.abs(wz - mz) - hz + R; if (s > R) continue; iw = 1 / (e[11] * wz + e[15]); if (iw <= 0) continue; const X = s > 0 ? HX - R + Math.sqrt(R * R - s * s) : HX; dx = D[0] * 2 / w * k0; wx = (D[0] * (1 / w - 1) + D[1] * Y + D[2]) * k0; A = Math.max(0, Math.ceil((-X - wx) / dx)); B = Math.min(w, Math.floor((X - wx) / dx) + 1); wx += dx * A; }
          const vr = Math.min(lim, Math.max(0, wz * sv + v0)), br = vr | 0, fr = (vr - br) * 256 | 0, zz = (wz - cz) * (wz - cz);
          for (let x = A, i = y * w + A; x < B; x++, i++, wx += dx) {
            let X = wx, Zt = wz, b = br, fy = fr, q = zz; if (!rows) { const P = (x + .5) / w * 2 - 1, k = 1 / (D[6] * P + D[7] * Y + D[8]); X = (D[0] * P + D[1] * Y + D[2]) * k; Zt = (D[3] * P + D[4] * Y + D[5]) * k; const m = Math.abs(X) - HX + R, s = Math.abs(Zt - mz) - hz + R; if (m > R || s > R || m > 0 && s > 0 && m * m + s * s > R * R) continue; iw = 1 / (e[3] * X + e[11] * Zt + e[15]); if (iw <= 0) continue; const v = Math.min(lim, Math.max(0, Zt * sv + v0)); b = v | 0; fy = (v - b) * 256 | 0; q = (Zt - cz) * (Zt - cz); }
            let u = X * su + u0; if (u < 0) u = 0; else if (u > lim) u = lim; const a = u | 0, o = b * tw + a; q += (X - cx) * (X - cx) * .6724; const l = far[q > 4096 ? 4096 : q | 0]; let rb, g;
            if (quick) { const p = d[o]; rb = p & M1; g = p >>> 8 & 255; } else { const fx = (u - a) * 256 | 0, gx = 256 - fx, gy = 256 - fy, p = d[o], r = d[o + 1], m = d[o + tw], n = d[o + tw + 1], A = (imul(p & M1, gx) + imul(r & M1, fx)) >>> 8 & M1, B = (imul(p >>> 8 & M1, gx) + imul(r >>> 8 & M1, fx)) >>> 8 & M1, E = (imul(m & M1, gx) + imul(n & M1, fx)) >>> 8 & M1, F = (imul(m >>> 8 & M1, gx) + imul(n >>> 8 & M1, fx)) >>> 8 & M1; rb = (imul(A, gy) + imul(E, fy)) >>> 8 & M1; g = (imul(B, gy) + imul(F, fy)) >>> 8 & 255; }
            C[i] = 0xff000000 | (rb >>> 16) * l >> 8 << 16 | g * l >> 8 << 8 | (rb & 255) * l >> 8; Z[i] = iw;
          }
        }
      }
      for (const m of table.children) if (m !== top) this.rail(m, ctr);
    }
    /* what identifies the state of an object: as long as it stays the same the object need not be drawn again */
    sign(o) {
      const m = o.matrixWorld.elements, q = Array.isArray(o.material) ? o.material : [o.material]; let k = o.id + ':'; for (let i = 0; i < 16; i++) if (i % 4 < 3) k += Math.round(m[i] * 2000) + ','; for (const t of q) k += (t.map ? t.map.id + '/' + t.map.version : '') + (t.color ? t.color.getHex() : '') + '/' + t.opacity + (t.emissiveIntensity || '') + (t.emissive ? t.emissive.getHex() : ''); if (o.isInstancedMesh) { k += o.count + '/' + o.instanceMatrix.version; for (const a in o.geometry.attributes) k += '/' + (o.geometry.attributes[a].version || 0); if (o.instanceColor) k += 'c' + o.instanceColor.version; } return k;
    }
    /* table, print and everything that has not changed for a few frames are kept as one finished picture */
    layer(now, printed, low, tall) {
      const seen = this.seen || (this.seen = new Map()), still = o => { const k = this.sign(o), q = seen.get(o); if (q && q.k === k) { q.n++; q.t = this.tick; return q.n > 2; } seen.set(o, { k, n: 0, t: this.tick }); return false; }; this.tick = (this.tick || 0) + 1; for (const [o, q] of seen) if (q.t < this.tick - 2) seen.delete(o);
      const view = Array.from(this.e, v => v.toFixed(5)).join(); this.swift = this.view !== undefined && view !== this.view; this.view = view; const L = low.filter(still), T = tall.filter(still), top = now.table.children[0], key = [this.swift, this.w, this.h, ...now.table.children.map(c => c.id), top && top.material.map && top.material.map.v, view, ...printed.map(o => this.sign(o)), ...L.map(o => seen.get(o).k), ...T.map(o => seen.get(o).k)].join();
      if (key !== this.key) { this.key = key; this.top(now); for (const o of printed) this.object(o); for (const o of L) this.object(o); for (const o of T) if (o.castShadow) this.shade(o); this.shadows(); for (const o of T) this.object(o); this.BC.set(this.C); this.BZ.set(this.Z); } else { this.C.set(this.BC); this.Z.set(this.BZ); }
      return [low.filter(o => !L.includes(o)), tall.filter(o => !T.includes(o))];
    }
    rail(m, ctr) {
      if (m.isInstancedMesh) return this.object(m); const o = this.geo(m.geometry), mat = m.material, t = mat.map && mat.map.soft; if (!t) return; this.place(o, m.matrixWorld.elements, .5); const { X, Y, W, L, G, U, P, I } = o, l = new Float32Array(o.n); for (let i = 0; i < o.n; i++) l[i] = K1[clamp(L[i] * (1 - .87 * ss(17, 60, Math.hypot((P[i * 3] - ctr.x) * .82, P[i * 3 + 2] - ctr.y))), 0, 1) * 4096 | 0] + G[i] * .6; const top = mat.map.top;
      for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; if ((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]) >= 0) continue; this.textured(t, X[a], Y[a], W[a], U[a * 2], U[a * 2 + 1], l[a], X[b], Y[b], W[b], U[b * 2], U[b * 2 + 1], l[b], X[c], Y[c], W[c], U[c * 2], U[c * 2 + 1], l[c], null, 1, true); }
    }

    render(scene, camera) {
      if (!this.C || !this.w) return; const now = this.world.now(); scene.updateMatrixWorld(); camera.updateMatrixWorld(); const e = this.e = new this.world.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements.slice(), s = now.sun.position.clone().sub(now.sun.target.position).normalize(), f = now.fill.position.clone().normalize(), v = camera.position.clone().sub(now.sun.target.position).normalize(), hf = s.clone().add(v).normalize();
      this.lamps = [[s.x, s.y, s.z], [f.x, f.y, f.z]]; this.half = [hf.x, hf.y, hf.z]; this.focal = camera.projectionMatrix.elements[5] * this.h / 2; this.out = this.out || new Float64Array(4); if (!this.cx) for (const k of ['cx', 'cy', 'cw', 'cl', 'cn']) this[k] = new Float64Array(99); this.hm = this.hm || new Float64Array(9); this.span = this.span || new Float64Array(2); this.eye = camera.position;
      const skip = new Set([now.table, scene.floor, now.ao, now.dim, now.pools.back, now.pools.edge, ...now.pools.face, ...(now.lens.meshes || [])]), low_ = [], tall_ = [], clear = [], box = new this.world.Box3();
      const walk = o => { if (!o.visible || skip.has(o)) return; if (o.isMesh && o.material) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.isShaderMaterial || m.transparent && m.depthWrite === false) clear.push(o); else { let flat = false; if (!o.isInstancedMesh) { const g = this.geo(o.geometry), b = g.box; box.min.set(b[0], b[1], b[2]); box.max.set(b[3], b[4], b[5]); box.applyMatrix4(o.matrixWorld); flat = box.max.y < .8 && box.max.x - box.min.x > 5 && box.max.z - box.min.z > 2.2; } (flat ? low_ : tall_).push(o); } } for (const c of o.children) walk(c); }; for (const c of scene.children) walk(c);
      const printed = clear.filter(o => o.position.y < .02 && !o.isInstancedMesh && o.parent && (o.parent === scene || o.parent === now.marks)), [low, tall] = this.layer(now, printed, low_, tall_); for (const o of low) this.object(o);
      for (const o of tall) if (o.castShadow) this.shade(o); this.raised(now); this.shadows(); for (const o of clear) if (!printed.includes(o) && o.material.isShaderMaterial) this.object(o);
      this.cards(); for (const o of tall) this.object(o); for (const o of clear) if (!printed.includes(o) && !o.material.isShaderMaterial) this.object(o);
      if (now.dim.visible) { const k = 1 - now.dim.material.opacity, C = this.C; for (let i = 0; i < C.length; i++) { const p = C[i]; C[i] = 0xff000000 | (p >>> 16 & 255) * k + 2 << 16 | (p >>> 8 & 255) * k + 4 << 8 | (p & 255) * k + 1; } const N = now.lens, c = now.held; if (N.on && N.meshes) { const u = N.meshes[0].u; this.lensCard({ m: u.m.array, bx: u.bx.array, by: u.by.array, face: picture(N.mats[0].map), back: picture(N.mats[1].map) }, 0); } else if (c && c.on) { const u = now.pools.back.u, b = picture(now.mats.back.map); this.lensCard({ m: u.m.array, bx: u.bx.array, by: u.by.array, face: c.id >= 0 ? picture(now.mats.face[c.id].map) : b, back: b }, c.uid * 16); } }
      this.ctx.putImageData(this.img, 0, 0);
    }
    /* cards in the air throw a shadow too */
    raised({ cards, pools }) {
      if (!pools.back) return; const m = pools.back.u.m.array, e = this.e, [S] = this.lamps, hw = this.w / 2 / this.q, hh = this.h / 2 / this.q; for (const c of cards) { if (!c || !c.on) continue; const a = c.uid * 16, h = m[a + 13]; if (h < 1.2) continue; const P = [[-3.1, -4.3], [3.1, -4.3], [3.1, 4.3], [-3.1, 4.3]].map(([x, y]) => { const Y = Math.max(0, m[a + 1] * x + m[a + 5] * y + m[a + 13]), X = m[a] * x + m[a + 4] * y + m[a + 12] - Y * S[0] / S[1], Z = m[a + 2] * x + m[a + 6] * y + m[a + 14] - Y * S[2] / S[1], w = 1 / (e[3] * X + e[11] * Z + e[15]); return [(1 + (e[0] * X + e[8] * Z + e[12]) * w) * hw, (1 - (e[1] * X + e[9] * Z + e[13]) * w) * hh]; }); for (const [i, j, k] of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) this.blot(...P[i], ...P[j], ...P[k]); }
    }
  };
})();
