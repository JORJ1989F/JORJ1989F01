/* A 4K video of a drawing that draws itself: 3840 by 2160, 30 pictures a second, as an MP4 file. export.js fetches this file when somebody asks for a video.
   The pictures are painted here one after the other, the browser packs them (WebCodecs), and the last part of this file writes the MP4 around them. Nothing leaves this device.
   Produced by Jack Orville Rose Jr */
const VIDEO = (() => {
  const FPS = 30, SIZES = [[3840, 2160, 24e6], [2560, 1440, 14e6], [1920, 1080, 9e6]];
  /* the largest size this browser can pack. H.264 plays everywhere, VP9 is for browsers that do not have it */
  async function choose() {
    if (typeof VideoEncoder === 'undefined') return null; for (const [w, h, bitrate] of SIZES) for (const codec of [w > 2560 ? 'avc1.640033' : 'avc1.640032', w > 2560 ? 'avc1.4d0033' : 'avc1.4d0032', w > 2560 ? 'vp09.00.51.08' : 'vp09.00.50.08']) { const c = { codec, width: w, height: h, bitrate, framerate: FPS, ...(codec[0] === 'a' ? { avc: { format: 'avc' } } : {}) }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { /* the next one */ } } return null;
  }

  /* ---------- the pictures ---------- */
  const PENCIL = [['M0 0-6-39H6Z', '#f2dcc0'], ['M0 0 2-39H6Z', '#d6b388'], ['M0 0-2.300-15H2.300Z', '#232628'], ['M-6-37-2-43 2-38 6-44V-176H-6Z', '#c8321f'], ['M-6-37-2-43V-176H-6Z', 'rgba(255,255,255,.24)'], ['M2-38 6-44V-176H2Z', 'rgba(0,0,0,.2)'], ['M-6-176H6V-190Q6-193 3-193H-3Q-6-193-6-190Z', '#232628'], ['M-6-176H6V-178.500H-6Z', '#e4e6e5']];
  /* D: the drawing. done: the finished picture, painted. tell(part) says how far it is */
  async function make({ D, done, ink, paper, name, tell }) {
    const conf = await choose(); if (!conf) throw Error('no video here'); const { width: W, height: H } = conf, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const k = Math.min(W * .86 / D.W, H * .9 / D.H), X = (W - D.W * k) / 2, Y = (H - D.H * k) / 2, base = cv(W, H), b = base.getContext('2d'), out = cv(W, H), c = out.getContext('2d', { alpha: false }), at = x => x.setTransform(k, 0, 0, k, X, Y);
    /* a sheet of paper on the gray desk */
    const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a4e50'); g.addColorStop(1, '#3c4042'); b.fillStyle = g; b.fillRect(0, 0, W, H); b.shadowColor = 'rgba(0,0,0,.45)'; b.shadowBlur = H * .025; b.shadowOffsetY = H * .008; b.fillStyle = paper; b.fillRect(X, Y, D.W * k, D.H * k); b.shadowColor = 'transparent'; at(b);
    const pen = PENCIL.map(([d, f]) => [new Path2D(d), f]), hold = p => { const a = (34 + (p.x / D.W - .5) * 16) * Math.PI / 180, s = .92; c.save(); at(c); c.translate(p.x, p.y); c.save(); c.rotate(a + .26); c.fillStyle = 'rgba(27,28,36,.14)'; c.fill(new Path2D('M0 0-5-39V-182Q0-190 5-182V-39Z')); c.restore(); c.rotate(a); c.scale(s, s); for (const [d, f] of pen) { c.fillStyle = f; c.fill(d); } c.restore(); };
    const lines = D.steps.filter(s => !s.guide).flatMap(s => s.lines), all = lines.reduce((s, l) => s + l.l + 14, 0), time = Math.max(6, Math.min(30, lines.length * .5)), fast = all / time;   /* how far the pencil comes in a second */
    /* ---------- packing ---------- */
    const L = []; let setup = null, bad = null, n = 0; const enc = new VideoEncoder({ output(q, m) { const d = new Uint8Array(q.byteLength); q.copyTo(d); L.push({ d, key: q.type === 'key', t: Math.round(q.timestamp * FPS / 1e6) }); if (m?.decoderConfig?.description) setup = new Uint8Array(m.decoderConfig.description.buffer || m.decoderConfig.description).slice(); }, error(e) { bad = e; } }); enc.configure(conf);
    const total = Math.round((time + 5.2) * FPS), shot = async () => { if (bad) throw bad; const f = new VideoFrame(out, { timestamp: Math.round(n * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: n % (FPS * 2) === 0 }); f.close(); n++; if (n % 10 === 0) tell(Math.min(.99, n / total)); while (enc.encodeQueueSize > 3 && !bad) await new Promise(r => { const t = setTimeout(r, 60); enc.addEventListener('dequeue', () => { clearTimeout(t); r(); }, { once: true }); }); };
    const sheet = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); };
    try {
      b.fillStyle = ink; let i = 0, u = 0; const first = lines[0] && HAND.at(lines[0], 0); for (let j = 0; j < FPS * .5; j++) { sheet(); if (first) hold(first); await shot(); }
      /* every picture moves the pencil the same way along, through as many lines as it takes. A line that is done goes onto the sheet and stays there */
      while (i < lines.length) { let go = fast / FPS; while (i < lines.length && go > 0) { const l = lines[i], long = l.l + 14, left = (1 - u) * long; if (go >= left) { go -= left; b.fill(new Path2D(l.o)); i++; u = 0; } else { u += go / long; go = 0; } } sheet(); const l = lines[Math.min(i, lines.length - 1)], v = i < lines.length ? Math.min(1, u * (l.l + 14) / Math.max(1, l.l)) : 1; if (i < lines.length && v > 0 && l.q.length) { at(c); c.fillStyle = ink; c.fill(new Path2D(HAND.part(l.q, v))); } if (l.q.length) hold(HAND.at(l, v)); await shot(); }
      /* the shading comes in, and the finished picture stays for a while */
      for (let j = 0; j < FPS * 4.7; j++) { const a = Math.min(1, j / (FPS * 1.1)); sheet(); if (a < 1) c.globalAlpha = a; c.fillStyle = paper; c.fillRect(X, Y, D.W * k, D.H * k); c.drawImage(done, X, Y, D.W * k, D.H * k); c.globalAlpha = 1; await shot(); }
      await enc.flush(); if (bad) throw bad;
    } finally { if (enc.state !== 'closed') enc.close(); }
    return new Blob(mp4(L, conf, setup, name), { type: 'video/mp4' });
  }

  /* ---------- the MP4 file: boxes in boxes ---------- */
  function mp4(L, conf, setup, name) {
    const n8 = (...v) => Uint8Array.from(v), n16 = (...v) => Uint8Array.from(v.flatMap(x => [x >> 8 & 255, x & 255])), n32 = (...v) => { const d = new DataView(new ArrayBuffer(v.length * 4)); v.forEach((x, i) => x < 0 ? d.setInt32(i * 4, x) : d.setUint32(i * 4, x)); return new Uint8Array(d.buffer); }, txt = s => new TextEncoder().encode(s), mac = s => Uint8Array.from([...s].map(c => c.charCodeAt(0) & 255)), sum = A => A.reduce((s, a) => s + a.length, 0), join = A => { const o = new Uint8Array(sum(A)); let i = 0; for (const a of A) { o.set(a, i); i += a.length; } return o; }, box = (t, ...A) => join([n32(8 + sum(A)), mac(t), ...A]), full = (t, v, f, ...A) => box(t, n32(v * 0x1000000 + f), ...A);
    const N = L.length, w = conf.width, h = conf.height, T = 90000, one = T / FPS, long = N * one, unit = n32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000), late = L.map((q, i) => (q.t - i) * one), avc = conf.codec[0] === 'a', runs = late.reduce((R, v) => { const z = R[R.length - 1]; if (z && z[1] === v) z[0]++; else R.push([1, v]); return R; }, []);
    const look = box(avc ? 'avc1' : 'vp09', n32(0), n16(0, 1), n32(0, 0, 0, 0), n16(w, h), n32(0x480000, 0x480000, 0), n16(1), new Uint8Array(32), n16(24, 0xffff), avc ? box('avcC', setup) : full('vpcC', 1, 0, n8(0, +conf.codec.slice(8, 10), 8 << 4 | 1 << 1, 1, 1, 1), n16(0)));
    const tag = (t, s) => box(t, box('data', n32(1, 0), txt(s))), about = box('udta', full('meta', 0, 0, full('hdlr', 0, 0, n32(0), mac('mdirappl'), n32(0, 0), n8(0)), box('ilst', tag('\xa9nam', name), tag('\xa9ART', 'Produced by Jack Orville Rose Jr'), tag('\xa9too', 'Harmony Draws Everything'))));
    const moov = start => { let at = start; return box('moov', full('mvhd', 0, 0, n32(0, 0, T, long, 0x10000), n16(0x100, 0), n32(0, 0), unit, n32(0, 0, 0, 0, 0, 0, 2)), box('trak', full('tkhd', 0, 3, n32(0, 0, 1, 0, long, 0, 0), n16(0, 0, 0, 0), unit, n32(w * 65536, h * 65536)), box('mdia', full('mdhd', 0, 0, n32(0, 0, T, long), n16(0x55c4, 0)), full('hdlr', 0, 0, n32(0), mac('vide'), n32(0, 0, 0), mac('Video\0')), box('minf', full('vmhd', 0, 1, n16(0, 0, 0, 0)), box('dinf', full('dref', 0, 0, n32(1), full('url ', 0, 1))), box('stbl', full('stsd', 0, 0, n32(1), look), full('stts', 0, 0, n32(1, N, one)), ...(runs.length > 1 ? [full('ctts', 1, 0, n32(runs.length, ...runs.flat()))] : []), full('stss', 0, 0, n32(L.filter(q => q.key).length, ...L.flatMap((q, i) => q.key ? [i + 1] : []))), full('stsc', 0, 0, n32(1, 1, 1, 1)), full('stsz', 0, 0, n32(0, N, ...L.map(q => q.d.length))), full('stco', 0, 0, n32(N, ...L.map(q => { const p = at; at += q.d.length; return p; }))))))), about); };
    const head = box('ftyp', mac('isom'), n32(512), mac(avc ? 'isomiso2avc1mp41' : 'isomiso2mp41')), size = moov(0).length, data = sum(L.map(q => q.d)); return [head, moov(head.length + size + 8), n32(8 + data), mac('mdat'), ...L.map(q => q.d)];
  }
  return { choose, make };
})();
