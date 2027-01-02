'use strict';
/* 3D dice for the play stage. One rounded cube drawn once per die, with sunken
   pips painted from a small atlas. The page says which value each die shows and
   where it lies; here it is thrown, bounces, and comes to rest on that value. */
function makeDice(E) {
  const T3 = E.THREE, PI = Math.PI, MAX = 120, COLS = 6, ROWS = 4, V = E.V, Q = E.Q, list = [], group = new T3.Group(); let time = 0, ready = null;
  /* value v faces up when the die is turned by TURN[v]; opposite sides add up to 7 */
  const TURN = [null, new T3.Quaternion(), Q(E.AX, -PI / 2), Q(E.AZ, PI / 2), Q(E.AZ, -PI / 2), Q(E.AX, PI / 2), Q(E.AX, PI)], SIDE = [3, 4, 1, 6, 2, 5];
  const INK = [.07, .06, .055], BODY = { white: [.93, .915, .87], ruby: [.62, .012, .035], red: [.66, .025, .06], hid: [.23, .1, .46], q0: [.8, .07, .11], q1: [.93, .62, .05], q2: [.07, .5, .2], q3: [.08, .27, .72], num: [.9, .5, .06] };
  const SPOT = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];

  /* atlas: red = how much ink, green and blue = the slope of the sunken surface */
  function atlas() {
    const n = 256, cv = document.createElement('canvas'); cv.width = n * COLS; cv.height = n * ROWS; const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const dots = (x, y, v, r) => { for (const p of SPOT[v]) { c.beginPath(); c.arc(x + n * (.5 + ((p - 1) % 3 - 1) * .255), y + n * (.5 + ((p - 1) / 3 | 0) * .255 - .255), r, 0, 7); c.fill(); } };
    for (let i = 0; i < 6; i++) { dots(i * n, 0, i + 1, n * .095); dots(i * n, n, i + 1, n * .095); c.font = `700 ${n * .62}px Rokkitt,Georgia,serif`; const t = ['L', 'R', 'C'][i]; if (t) { c.save(); c.translate((i + .5) * n, n * 2.5); if (i === 2) c.rotate(PI / 2); c.fillText(t, 0, n * .04); c.restore(); } else if (i === 5) { c.save(); c.translate((i + .5) * n, n * 2.5); c.rotate(PI / 4); for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.rotate(PI / 4); c.fillRect(-n * .022, -n * .3, n * .044, n * .52); c.fillRect(-n * .1, n * .1, n * .2, n * .04); c.restore(); } c.restore(); } else dots(i * n, n * 2, 1, n * .1); c.fillText(i + 7, (i + .5) * n, n * 3.54); }
    const src = c.getImageData(0, 0, cv.width, cv.height), W = cv.width, H = cv.height, a = new Float32Array(W * H), b = new Float32Array(W * H); for (let i = 0; i < W * H; i++) a[i] = src.data[i * 4] / 255;
    /* soften the ink mask into a bowl, then store its slope */
    b.set(a); for (let pass = 0; pass < 3; pass++) { const R = 5, t = new Float32Array(W * H); for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -R; k <= R; k++) s += b[Math.min(H - 1, Math.max(0, y + k * dy)) * W + Math.min(W - 1, Math.max(0, x + k * dx))]; t[y * W + x] = s / (2 * R + 1); } b.set(t); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, gx = b[y * W + Math.min(W - 1, x + 1)] - b[y * W + Math.max(0, x - 1)], gy = b[Math.min(H - 1, y + 1) * W + x] - b[Math.max(0, y - 1) * W + x]; src.data[i * 4 + 1] = 128 + Math.max(-127, Math.min(127, gx * 900)); src.data[i * 4 + 2] = 128 + Math.max(-127, Math.min(127, -gy * 900)); }
    c.putImageData(src, 0, 0); const t = new T3.CanvasTexture(cv); t.colorSpace = T3.NoColorSpace; t.anisotropy = 8; return t;
  }
  function cube() {
    const g = new T3.BoxGeometry(1, 1, 1, ...(E.soft ? [5, 5, 5] : [9, 9, 9])), P = g.attributes.position, N = g.attributes.normal, n = P.count, tan = new Float32Array(n * 3), bit = new Float32Array(n * 3), side = new Float32Array(n), r = .15, inn = .5 - r, p = new T3.Vector3(), q = new T3.Vector3(), per = n / 6;
    for (let i = 0; i < n; i++) { const f = i / per | 0, ax = [[0, 0, -1, 0, 1, 0], [0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1], [1, 0, 0, 0, 0, 1], [1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0]][f]; tan.set(ax.slice(0, 3), i * 3); bit.set(ax.slice(3), i * 3); side[i] = SIDE[f]; p.fromBufferAttribute(P, i); q.copy(p).clampScalar(-inn, inn); p.sub(q).normalize(); N.setXYZ(i, p.x, p.y, p.z); q.addScaledVector(p, r); P.setXYZ(i, q.x, q.y, q.z); }
    g.clearGroups(); g.setAttribute('aT', new T3.BufferAttribute(tan, 3)); g.setAttribute('aB', new T3.BufferAttribute(bit, 3)); g.setAttribute('aSide', new T3.BufferAttribute(side, 1)); return g;
  }
  let body, shade, colour, kind, ink, glow, ao;
  function build() {
    const g = cube(), at = (n, k) => { const a = new T3.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(T3.DynamicDrawUsage); return a; }; colour = at(MAX, 3); kind = at(MAX, 1); ink = at(MAX, 3); g.setAttribute('aCol', colour); g.setAttribute('aKind', kind); g.setAttribute('aInk', ink);
    const m = new T3.MeshPhysicalMaterial({ roughness: .3, clearcoat: .9, clearcoatRoughness: .07, envMapIntensity: .75 }), tex = { value: atlas() };
    m.soft = { atlas: tex.value }; m.onBeforeCompile = s => {
      s.uniforms.dTex = tex; const head = 'attribute vec3 aT;attribute vec3 aB;attribute float aSide;attribute vec3 aCol;attribute float aKind;attribute vec3 aInk;varying vec3 vT;varying vec3 vB;varying vec3 vC;varying vec3 vI;varying vec2 vD;varying float vK;varying float vS;';
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <begin_vertex>', '#include <begin_vertex>\nmat3 dm=mat3(instanceMatrix);vT=normalize(normalMatrix*dm*aT);vB=normalize(normalMatrix*dm*aB);vC=aCol;vI=aInk;vD=uv;vK=aKind;vS=aSide;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D dTex;varying vec3 vT;varying vec3 vB;varying vec3 vC;varying vec3 vI;varying vec2 vD;varying float vK;varying float vS;vec3 dK;
vec3 cellAt(float x,float y){vec2 u=vec2(x+clamp(vD.x,.01,.99),${ROWS}.-1.-y+clamp(vD.y,.01,.99))/vec2(${COLS}.,${ROWS}.);return texture2D(dTex,u).rgb;}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sd=floor(vS+.5),kd=floor(vK+.5);dK=kd<-.5?vec3(0.,.5,.5):kd<1.5?cellAt(sd-1.,kd):kd<2.5?cellAt(sd-1.,2.):kd<3.5?cellAt(sd>5.5?5.:sd-1.,2.):cellAt(kd-10.,3.);if(kd>1.5&&kd<2.5&&sd>5.5)dK=cellAt(3.,2.);diffuseColor.rgb=mix(vC,vI,smoothstep(.25,.7,dK.r));')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 sl=(dK.gb-.50196)*2.6;normal=normalize(normal+vT*sl.x+vB*sl.y);')
        .replace('#include <clearcoat_normal_fragment_maps>', 'clearcoatNormal=normal;')
        /* clear plastic: light goes in and glows at the edges and on the far side */
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vC.r>.5&&vC.r<.64&&vC.g<.02){vec2 e=abs(vD-.5)*2.;float rim=pow(max(e.x,e.y),5.),deep=.5+.5*dot(normalize(vec3(.4,-.7,.3)),normal);totalEmissiveRadiance+=vec3(.62,.012,.03)*(.16+.5*rim+.34*deep)*(1.-smoothstep(.25,.7,dK.r));}');
    };
    m.customProgramCacheKey = () => 'die'; body = new T3.InstancedMesh(g, m, MAX); body.castShadow = body.receiveShadow = true; body.frustumCulled = false;
    const sg = new T3.PlaneGeometry(3, 3); sg.rotateX(-PI / 2); glow = at(MAX, 4); ao = at(MAX, 1); sg.setAttribute('glow', glow); sg.setAttribute('ao', ao);
    shade = new T3.InstancedMesh(sg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, vertexShader: 'attribute vec4 glow;attribute float ao;varying vec2 vP;varying vec4 vG;varying float vA;void main(){vP=position.xz;vG=glow;vA=ao;vec4 e=viewMatrix*instanceMatrix*vec4(position,1.);e.z+=.01;gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec2 vP;varying vec4 vG;varying float vA;void main(){vec2 q=abs(vP)-.3;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.17;float a=clamp(1.-d/.42,0.,1.),b=clamp(1.-(d-.03)/.28,0.,1.),g=vG.a*b*b;gl_FragColor=vec4(vG.rgb*g,g+vA*a*a*(1.-g)*smoothstep(-.3,-.08,d));}' }), MAX); shade.frustumCulled = false;
    body.count = shade.count = 0; group.add(shade, body); E.scene.add(group);
  }
  const M = new T3.Matrix4(), one = V(1, 1, 1), tmp = V(0, 0, 0), tq = new T3.Quaternion();
  /* how far a turned cube reaches below its centre */
  const reach = q => { const { x, y, z, w } = q, a = Math.abs(2 * (x * y + w * z)), b = Math.abs(1 - 2 * (x * x + z * z)), c = Math.abs(2 * (y * z - w * x)); return (a + b + c - .22 * (a + b + c - 1)) / 2; };
  const hop = t => t < .5 ? 4 * t * (.5 - t) * 4 * 1 : t < .76 ? (t - .5) * (.76 - t) * 4 / .0676 * .3 : t < .9 ? (t - .76) * (.9 - t) * 4 / .0196 * .09 : 0;
  const para = (t, a, b) => (t - a) * (b - t) * 4 / ((b - a) * (b - a)), hop2 = u => u < .34 ? (1 - u / .34) * (.55 + u / .34 * 1.1) : u < .62 ? para(u, .34, .62) * .5 : u < .82 ? para(u, .62, .82) * .2 : u < .93 ? para(u, .82, .93) * .07 : 0, mix = (a, b, t) => a + (b - a) * t;
  const quatFor = o => tq.setFromAxisAngle(E.AY, o.yaw).multiply(TURN[o.v || 1]).clone();
  function draw() { body.count = shade.count = list.length; list.forEach((o, i) => { M.compose(tmp.copy(o.p), o.q, one.setScalar(o.s)); body.setMatrixAt(i, M); const h = Math.max(0, o.p.y - o.s * .5 - o.base), ground = Math.max(o.base, o.top || 0), f = Math.max(0, 1 - h / (o.s * 1.6)); M.compose(tmp.set(o.p.x, .002 + ground, o.p.z), tq.setFromAxisAngle(E.AY, o.yaw), one.setScalar(o.s)); shade.setMatrixAt(i, M); const c = BODY[o.col] || BODY.white, d = o.dim; colour.setXYZ(i, c[0] * d, c[1] * d, c[2] * d); kind.setX(i, o.kind); const w = o.col === 'red' || o.col === 'hid' || o.col === 'ruby' ? [.95, .93, .88] : INK; ink.setXYZ(i, w[0], w[1], w[2]); ao.setX(i, .6 * f * f); glow.setXYZW(i, ...(o.held || o.lit ? [1, .83, .3, .95 * f] : [0, 0, 0, 0])); }); for (const a of [colour, kind, ink, ao, glow, body.instanceMatrix, shade.instanceMatrix]) a.needsUpdate = true; E.dirty(); }

  /* a die that is no longer needed slides off the near edge of the page */
  function bye(o) { const e = E.stageEdge() + 6; o.bye = true; o.held = false; o.roll = { kind: 'set', t0: time + Math.abs(o.p.x) * 4, dur: 420, from: o.p.clone(), q: o.q.clone(), s: o.s, arc: 0 }; o.x = o.p.x < 0 ? -e : e; }

  /* ---------- follow the page ---------- */
  function sync(want, rolling) {
    if (!want.length && !list.length) return; if (!body) build(); const left = new Set(list.filter(o => !o.bye)), got = new Map();
    for (const d of want) { let b = null, bs = d.s * .55; for (const o of left) { const s = Math.hypot(o.x - d.x, o.z - d.z); if (s < bs) { bs = s; b = o; } } if (b) { got.set(d, b); left.delete(b); } }
    for (const d of want) if (!got.has(d)) { let b = null, bs = 1e9; for (const o of left) { if (o.v !== d.v || o.col !== d.col) continue; const s = Math.hypot(o.x - d.x, o.z - d.z); if (s < bs) { bs = s; b = o; } } if (b) { got.set(d, b); left.delete(b); } }
    for (const d of want) if (!got.has(d) && left.size && rolling) { const b = left.values().next().value; got.set(d, b); left.delete(b); }
    let thrown = 0; for (const o of left) bye(o);
    for (const d of want) {
      let o = got.get(d), born = !o; if (born) { if (list.length >= MAX) continue; o = { yaw: E.rnd(-.14, .14), p: V(d.x, 4, d.z), q: new T3.Quaternion(), base: 0, v: 0 }; list.push(o); }
      const changed = o.v !== d.v, moved = born || Math.hypot(o.x - d.x, o.z - d.z) > d.s * .04 || Math.abs(o.s0 - d.s) > .01, lift = o.held !== d.held; Object.assign(o, { x: d.x, z: d.z, s0: d.s, held: d.held, dim: d.dim, lit: d.lit, col: d.col, kind: d.kind, base: d.y || 0, top: d.top || 0 });
      if (d.go && d.go !== o.go) {
        o.go = d.go; o.v = d.v; o.v0 = false; const k = thrown++; if (born) { o.p.set(d.x, d.s * .5, d.z); o.s = d.s; } if (d.way === 'toss') o.yaw = E.rnd(-3.1, 3.1); o.roll = { kind: d.way, n: k, t0: time + (d.way === 'toss' ? k * 30 : 0), dur: E.calm ? 500 : d.way === 'toss' ? 1560 : 2280, p0: o.p.clone(), q: o.q.clone(), s: d.s, from: d.from, wall: d.wall, mid: d.mid, rad: d.rad, top: d.s * E.rnd(1.7, 2.3), ax: V(E.rnd(-1, 1), E.rnd(-.3, .3), E.rnd(-1, 1)).normalize(), turn: E.rnd(2.6, 3.8) * (Math.random() < .5 ? -1 : 1), ph: [E.rnd(0, 6), E.rnd(0, 6), E.rnd(0, 6)], hits: 0, tick: 0 }; continue;
      }
      if (rolling && (changed || born)) { const late = o.roll && time - o.roll.t0 > o.roll.dur * .55; o.v = d.v; if (!o.roll || o.roll.kind !== 'throw' || late) { const far = born || o.v0; o.yaw = E.rnd(-.28, .28); o.roll = { kind: 'throw', t0: time + thrown++ * 35, dur: E.rnd(980, 1180), from: far ? V(-E.stageEdge() - 5 + E.rnd(-2, 1) + d.x * .1, 2.5, d.z + E.rnd(-1.6, 1.6)) : o.p.clone(), q: o.q.clone(), ax: V(E.rnd(-1, 1), E.rnd(-.35, .35), E.rnd(-1, 1)).normalize(), turn: E.rnd(2.2, 3.4) * (Math.random() < .5 ? -1 : 1), top: d.s * E.rnd(1.9, 2.8), s: born ? d.s : o.s, hits: 0 }; } o.v0 = false; continue; }
      o.v = d.v; o.v0 = !d.v; if (o.roll && o.roll.kind !== 'set' && !born) continue;
      if (born) { o.s = d.s; o.roll = { kind: 'set', t0: time, dur: 260, from: V(d.x, d.s * 2.2, d.z), q: quatFor(o), s: d.s, arc: 0 }; } else if (changed || moved || lift) o.roll = { kind: 'set', t0: time, dur: changed ? 320 : 240, from: o.p.clone(), q: o.q.clone(), s: o.s, arc: changed ? d.s * .9 : Math.min(1.5, Math.hypot(o.p.x - d.x, o.p.z - d.z) * .2) };
    }
    draw();
  }
  function tick(dt) {
    time += dt; let busy = false, gone = false;
    for (const o of list) {
      const r = o.roll; if (!r) continue; busy = true; const t = E.clamp((time - r.t0) / r.dur, 0, 1), goal = quatFor(o), up = (o.held ? o.s0 * .16 : 0);
      if (r.kind === 'throw') {
        const e = 1 - Math.pow(1 - t, 2.4), a = r.turn * 2 * PI * Math.pow(1 - Math.min(1, t / .93), 1.7); o.s = E.clamp(r.s + (o.s0 - r.s) * t * 3, Math.min(r.s, o.s0), Math.max(r.s, o.s0)); o.p.set(r.from.x + (o.x - r.from.x) * e, 0, r.from.z + (o.z - r.from.z) * e);
        o.q.setFromAxisAngle(r.ax, a).multiply(goal); if (t < .12) o.q.slerp(r.q, 1 - t / .12); const y0 = Math.max(0, r.from.y - o.s * .5) * Math.max(0, 1 - t / .42); o.p.y = o.base + reach(o.q) * o.s + hop(t) * r.top + y0 + up * t;
        const hit = t > .9 ? 3 : t > .76 ? 2 : t > .5 ? 1 : 0; if (hit > r.hits) { r.hits = hit; E.tock([0, .8, .45, .25][hit]); }
      } else if (r.kind === 'toss') {
        /* picked up, thrown against the far wall, and tumbling back to where they stop */
        const a = .15, b = .5, f = r.from || o.p, w = r.wall || o.p; o.s = r.s; let x, y, z; if (t < a) { const u = E.io(t / a); x = mix(r.p0.x, f.x, u); z = mix(r.p0.z, f.z, u); y = mix(r.p0.y, 3.6, u); } else if (t < b) { const u = (t - a) / (b - a); x = mix(f.x, w.x, u); z = mix(f.z, w.z, u); y = mix(3.6, o.s * .5 + r.top * .55, u) + Math.sin(PI * u) * 1.2; } else { const u = (t - b) / (1 - b), e = 1 - Math.pow(1 - u, 2.2); x = mix(w.x, o.x, e); z = mix(w.z, o.z, e); y = hop2(u) * r.top; }
        o.q.setFromAxisAngle(r.ax, r.turn * 2 * PI * Math.pow(1 - Math.min(1, t / .95), 1.35)).multiply(goal); if (t < a) o.q.slerp(r.q, 1 - t / a); o.p.set(x, t < b ? y : o.base + reach(o.q) * o.s + y, z); const hit = t > .965 ? 4 : t > .81 + .1 ? 4 : t > .81 ? 3 : t > .67 ? 2 : t > b ? 1 : 0; if (hit > r.hits) { r.hits = hit; E.tock([0, 1, .6, .35, .2][hit]); }
      } else if (r.kind === 'shake') {
        const m = r.mid || o.p, c = .76, k = Math.min(t, c), th = r.n * 2.0944 + k * 9 + .5 * Math.sin(k * 21 + r.ph[0]), ro = r.rad * (.52 + .34 * Math.sin(k * 26 + r.ph[1])), X = m.x + Math.cos(th) * ro, Z2 = m.z + Math.sin(th) * ro, hopy = Math.abs(Math.sin(k * 30 + r.ph[2])) * o.s * 1.5; o.s = r.s; o.q.setFromAxisAngle(r.ax, r.turn * 6 * PI * Math.pow(1 - Math.min(1, t / .97), 1.5)).multiply(goal); if (t < .05) o.q.slerp(r.q, 1 - t / .05);
        if (t < c) { const u = Math.min(1, t / .06); o.p.set(mix(r.p0.x, X, u), o.base + reach(o.q) * o.s + hopy * u, mix(r.p0.z, Z2, u)); if (time > r.tick) { r.tick = time + 70 + Math.random() * 90; E.tock(.12 + Math.random() * .4); } } else { const u = (t - c) / (1 - c), e = E.out(u); o.p.set(mix(X, o.x, e), o.base + reach(o.q) * o.s + hopy * (1 - u) * (1 - u) + para(u, 0, 1) * o.s * .5 * (1 - u), mix(Z2, o.z, e)); if (!r.hits && u > .6) { r.hits = 1; E.tock(.5); } }
      } else { const e = E.io(t); o.s = r.s + (o.s0 - r.s) * e; o.p.set(r.from.x + (o.x - r.from.x) * e, 0, r.from.z + (o.z - r.from.z) * e); o.q.slerpQuaternions(r.q, goal, e); o.p.y = Math.max(o.base + reach(o.q) * o.s, r.from.y + (o.base + o.s0 * .5 + up - r.from.y) * e) + Math.sin(PI * t) * r.arc; if (t === 1 && r.arc > .4) E.tock(.25); }
      if (t === 1) { o.roll = null; if (o.bye) gone = true; }
    }
    if (gone) for (let i = list.length - 1; i >= 0; i--) if (list[i].bye && !list[i].roll) list.splice(i, 1);
    if (busy) draw();
  }
  return { sync, tick, clear(softly) { if (softly && !E.calm) return list.forEach(o => o.bye || bye(o)); list.length = 0; if (body) draw(); }, get list() { return list.filter(o => !o.bye); }, show(v) { group.visible = v; } };
}
