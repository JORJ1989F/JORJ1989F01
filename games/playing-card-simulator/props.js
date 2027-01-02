'use strict';
/* Casino pieces on the 3D table: betting chips, numbered balls, a roulette wheel and a money wheel.
   The game page says where each one is and what it shows (data-prop); this file draws and moves it. */
function makeProps(E) {
  const T3 = E.THREE, PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new T3.Vector3(x, y, z), group = new T3.Group(), M = new T3.Matrix4(), Z = new T3.Matrix4().makeScale(0, 0, 0), q1 = new T3.Quaternion(), tmp = V(0, 0, 0), one = V(1, 1, 1);
  E.scene.add(group); let time = 0; const lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = E.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }, tex = (cv, srgb = true) => { const t = new T3.CanvasTexture(cv); if (srgb) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; }, rgb = h => { const c = new T3.Color(h); return [c.r, c.g, c.b]; };
  const attr = (n, k) => { const a = new T3.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(T3.DynamicDrawUsage); return a; }, lathe = (pts, n = 96) => { const g = new T3.LatheGeometry(pts.map(p => new T3.Vector2(p[0], p[1])), n); return g; };
  /* labels are written into one sheet of squares as they are needed */
  function labels(cols, rows, px, draw) { const cv = canvas(cols * px, rows * px, () => { }), t = tex(cv), at = new Map(); return { t, cols, rows, get(k) { if (!at.has(k)) { const i = at.size % (cols * rows), c = cv.getContext('2d'); at.set(k, i); c.save(); c.translate((i % cols + .5) * px, ((i / cols | 0) + .5) * px); c.clearRect(-px / 2, -px / 2, px, px); draw(c, k, px); c.restore(); t.needsUpdate = true; } return at.get(k); } }; }
  const fit = (c, t, size, max, face = '700') => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${face} ${size}px Rokkitt,Georgia,serif`; const w = c.measureText(t).width; if (w > max) c.font = `${face} ${size * max / w}px Rokkitt,Georgia,serif`; };

  /* ---------- chips ---------- */
  const TAG = { k1: ['#8d9aa3', '1\u00a2'], k5: ['#b3402a', '5\u00a2'], k25: ['#2f7d5b', '25\u00a2'], k100: ['#e9e4d6', '$1'], k500: ['#c01526', '$5'], k2500: ['#14703f', '$25'], k10000: ['#17161a', '$100'], k50000: ['#5b2a86', '$500'], k100000: ['#c8961e', '$1K'], k500000: ['#8a3a12', '$5K'], k2500000: ['#1d4fa8', '$25K'], t5: ['#e9e4d6', '5'], t25: ['#14703f', '25'], t100: ['#17161a', '100'], t500: ['#5b2a86', '500'], t1000: ['#c8961e', '1K'], t5000: ['#c01526', '5K'], t25000: ['#1d4fa8', '25K'], t100000: ['#8a3a12', '100K'], t500000: ['#3c8a8a', '500K'], d1: ['#f6f2e6', 'D'], d2: ['#f6f2e6', 'ON'], d3: ['#17161a', 'OFF'] };
  const CHIP = { 1: '#e9e4d6', 5: '#c01526', 10: '#1d4fa8', 25: '#14703f', 50: '#d9701c', 100: '#17161a', 500: '#5b2a86', 1000: '#c8961e' }, MAXC = 480, THICK = .17, chips = []; let cm = null, cw = null, cCol, cInk, cCell, cGlow, cLab;
  function buildChips() {
    cLab = labels(8, 8, 128, (c, k, px) => { fit(c, k, px * .5, px * .82); c.fillStyle = '#fff'; c.fillText(k, 0, px * .03); });
    const h = THICK / 2, g = lathe([[0, -h], [.5, -h], [.935, -h], [.978, -h * .8], [1, -h * .42], [1, 0], [1, h * .42], [.978, h * .8], [.935, h], [.9, h], [.5, h], [0, h]], E.touch ? 32 : 56); cCol = attr(MAXC, 3); cInk = attr(MAXC, 3); cCell = attr(MAXC, 1); g.setAttribute('aCol', cCol); g.setAttribute('aInk', cInk); g.setAttribute('aCell', cCell);
    const m = new T3.MeshPhysicalMaterial({ roughness: .46, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .6 });
    m.soft = { lab: cLab.t }; m.onBeforeCompile = s => { s.uniforms.lab = { value: cLab.t };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCol;attribute vec3 aInk;attribute float aCell;varying vec3 vL;varying vec3 vCo;varying vec3 vIn;varying float vCe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vCo=aCol;vIn=aInk;vCe=aCell;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lab;varying vec3 vL;varying vec3 vCo;varying vec3 vIn;varying float vCe;').replace('#include <color_fragment>', `#include <color_fragment>
 {float r=length(vL.xz),a=atan(vL.z,vL.x),e=max(fwidth(r),.004),seg=(fract(a/6.28318*6.)-.5)/6.*6.28318,spot=1.-smoothstep(.2-e,.2+e,abs(seg));
  float edge=smoothstep(.72-e,.72+e,r);vec3 c=mix(vCo,vIn,spot*edge);
  float dash=(1.-smoothstep(.035-e,.035+e,abs(abs(seg)-.33)))*smoothstep(.8-e,.8+e,r)*(1.-smoothstep(.92-e,.92+e,r));c=mix(c,vIn,dash*.9);
  float ring=smoothstep(.655-e,.655+e,r)*(1.-smoothstep(.69-e,.69+e,r));c=mix(c,vIn,ring*.95);
  if(vL.y>.05&&r<.66){vec3 face=mix(vec3(.9,.85,.72),vec3(.97,.94,.86),.5+.5*sin(a*36.)*smoothstep(.5,.62,r));c=mix(face,vCo*.55+.02,smoothstep(.63-e,.63+e,r));vec2 q=vL.xz/1.06+.5;vec2 cell=vec2(mod(vCe,8.),floor(vCe/8.));float t=texture2D(lab,vec2((cell.x+clamp(q.x,.01,.99))/8.,1.-(cell.y+clamp(q.y,.01,.99))/8.)).a;c=mix(c,vCo.r+vCo.g+vCo.b>1.9?vec3(.06):vCo*.6,smoothstep(.35,.65,t));}
  diffuseColor.rgb=c;}`); };
    m.customProgramCacheKey = () => 'chip'; cm = new T3.InstancedMesh(g, m, MAXC); cm.castShadow = cm.receiveShadow = true; cm.frustumCulled = false; cm.count = 0;
    const sg = new T3.PlaneGeometry(4, 4); sg.rotateX(-PI / 2); cGlow = attr(MAXC, 2); sg.setAttribute('aG', cGlow);
    cw = new T3.InstancedMesh(sg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, vertexShader: 'attribute vec2 aG;varying vec2 vP;varying vec2 vG;void main(){vP=position.xz;vG=aG;vec4 e=viewMatrix*instanceMatrix*vec4(position,1.);e.z+=.01;gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec2 vP;varying vec2 vG;void main(){float d=length(vP)-1.,a=clamp(1.-d/.42,0.,1.),b=clamp(1.-(d-.02)/.3,0.,1.),g=vG.y*b*b;gl_FragColor=vec4(vec3(1.,.83,.3)*g,g+vG.x*a*a*(1.-g)*smoothstep(-.4,-.1,d));}' }), MAXC); cw.frustumCulled = false; cw.count = 0; group.add(cw, cm);
  }
  /* casino sets: a poker table has 5, 25, 100, 500 and 1,000; the other tables use 1, 5, 10, 50 and 100 */
  const SETS = { k: [2500000, 500000, 100000, 50000, 10000, 2500, 500, 100, 25, 5, 1], t: [500000, 100000, 25000, 5000, 1000, 500, 100, 25, 5], d: [1], b: [1000, 500, 100, 25, 5, 1], a: [1000, 500, 100, 50, 10, 5, 1], c: [1000, 500, 100, 25, 10, 5, 1], u: [1] }, split = (v, max = 14, set = 'a') => { const o = []; for (const d of SETS[set] || SETS.a) while (v >= d && o.length < max) { o.push(TAG[set + d] ? set + d : d); v -= d; } return o; }, stacks = new Map(); let hand = null;
  const edgeOf = to => to && to.x !== undefined ? V(to.x, .5, to.z) : to === 'bank' ? V(0, 2, E.TB.z0 - 4) : V(0, 2, E.TB.z1 + 4), HEX = [0, 1, 2, 3, 4, 5, 6].map(i => [-2.08 * i, 0]);
  function slide(c, to, o = {}) { c.a = { t0: time + (o.late || 0), dur: o.dur || 330, from: c.p.clone(), to, y0: c.yaw, y1: o.yaw ?? c.yaw, s0: c.s, s1: o.s ?? c.s, arc: o.arc ?? 1, gone: o.gone }; }
  /* where the i-th chip of a stack rests; the pot is a heap with one column for each value */
  function seats(w, list) { const col = new Map(), n = {}; if (w.pile) for (const v of [...new Set(list)].reverse()) col.set(v, col.size); return list.map((v, i) => { if (!col.has(v)) col.set(v, col.size % 7); const q = w.pile ? HEX[col.get(v)] : HEX[0], h = w.pile ? n[v] = (n[v] ?? -1) + 1 : i, l = w.pile ? h * .05 : (i - (list.length - 1) / 2) * Math.min(.13, .9 / list.length); return { x: w.x + (q[0] + l) * w.s, y: (h + .5) * THICK * w.s + (w.on ? .42 * w.s : 0), z: w.z + (q[1] - l) * w.s, low: h === 0 }; }); }
  function chipsSync(want, hint, win) {
    if (!want.length && !chips.length) return; if (!cm) buildChips(); const on = new Set(want.map(w => w.key)), out = [], born = []; hand = want.find(w => w.on) || null; let n = 0;
    for (const [key, k] of stacks) if (!on.has(key)) { k.c.forEach((c, i) => out.push({ c, k, late: (k.c.length - i) * 18 })); stacks.delete(key); }
    for (const w of want) {
      let k = stacks.get(w.key); if (!k) stacks.set(w.key, k = { c: [] }); const list = w.list ? w.list.split(',').flatMap(x => { const [v, n] = x.split('*'); return Array(Math.min(24, +n || 1)).fill(v); }) : w.face ? [w.v] : split(w.v, w.pile ? 40 : w.set === 'u' ? 25 : 14, w.set), at = seats(w, list), put = (c, q) => { c.low = q.low; c.sel = !!w.on; return V(q.x + (w.face ? 0 : c.jx * w.s), q.y, q.z + (w.face ? 0 : c.jz * w.s)); }; let keep = 0; while (keep < list.length && keep < k.c.length && k.c[keep].v === list[keep]) keep++;
      k.to = w.to; k.pile = w.pile; for (const c of k.c.splice(keep)) out.push({ c, k, late: 0, cut: true });
      k.c.forEach((c, i) => { const to = put(c, at[i]), was = c.a ? c.a.to : c.p; if (was.distanceTo(to) > .01 * w.s || Math.abs((c.a ? c.a.s1 : c.s) - w.s) > .001) slide(c, to, { s: w.s, arc: .3, dur: 200 }); });
      for (let i = keep; i < list.length; i++) born.push({ w, k, v: list[i], q: at[i], put });
    }
    /* chips that leave one place can be the ones that arrive at another: bets go into the pot */
    for (const b of born) if (b.w.take) { const j = out.findIndex(o => o.c.v === b.v); if (j >= 0) b.c = out.splice(j, 1)[0].c; }
    for (const b of born) {
      const w = b.w; if (b.c) { b.k.c.push(b.c); slide(b.c, b.put(b.c, b.q), { s: w.s, late: n++ * 22, dur: 400, arc: .9 }); continue; } if (chips.length >= MAXC) continue;
      const c = { v: b.v, s: w.s, jx: E.rnd(-.05, .05), jz: E.rnd(-.05, .05), yaw: w.face ? 0 : E.rnd(-3, 3), p: V(0, 0, 0) }, to = b.put(c, b.q); b.k.c.push(c); chips.push(c);
      if (w.face) { c.p.copy(to); if (w.first) { c.p.z = E.TB.z1 + 3; slide(c, to, { late: n++ * 45, dur: 420, arc: .6 }); } continue; }
      c.p.copy(w.from && w.from.x !== undefined ? edgeOf(w.from) : w.from === 'bank' ? edgeOf('bank') : w.from === 'here' ? V(w.x, .4, w.z - 5 * w.s) : hand ? V(hand.x, .6, hand.z) : edgeOf('me')); slide(c, to, { late: n++ * 55, dur: 380, arc: 1.5 * w.s + 1, yaw: E.rnd(-.2, .2) }); c.land = true;
    }
    const pot = want.find(w => w.pile); for (const o of out) slide(o.c, o.k.pile ? win ? V(win.x, .5, win.z) : edgeOf('bank') : pot && !o.k.to ? V(pot.x, .3, pot.z) : edgeOf(o.cut ? o.k.to || 'me' : o.k.to || hint), { gone: true, late: o.late, dur: 440, arc: .4 });
    chipsDraw();
  }
  function chipsDraw() {
    cm.count = cw.count = Math.min(MAXC, chips.length);
    chips.forEach((c, i) => { if (i >= MAXC) return; M.compose(tmp.copy(c.p), q1.setFromAxisAngle(E.AY, c.yaw), one.setScalar(c.s)); cm.setMatrixAt(i, M); const tag = TAG[c.v], col = rgb(tag ? tag[0] : CHIP[c.v] || '#c8961e'), pale = c.v === 1 || c.v === 'k100' || c.v === 't5' || c.v === 'd1' || c.v === 'd2'; cCol.setXYZ(i, ...col); cInk.setXYZ(i, ...(pale ? rgb('#2c5c9a') : rgb('#f6f0e0'))); cCell.setX(i, cLab.get(tag ? tag[1] : c.v >= 1000 && c.v % 1000 === 0 ? c.v / 1000 + 'K' : String(c.v))); const f = Math.max(0, 1 - (c.p.y - THICK * c.s / 2) / (c.s * 1.2)); M.compose(tmp.set(c.p.x, .004, c.p.z), q1.identity(), one.setScalar(c.s)); cw.setMatrixAt(i, c.low || c.a ? M : Z); cGlow.setXY(i, .62 * f, c.sel && !(c.a && c.a.gone) ? .9 : 0); });
    for (const a of [cm.instanceMatrix, cw.instanceMatrix, cCol, cInk, cCell, cGlow]) a.needsUpdate = true; E.dirty();
  }
  function chipsTick() {
    let busy = false; for (const c of chips) { const a = c.a; if (!a) continue; busy = true; const t = E.clamp((time - a.t0) / a.dur, 0, 1), fall = Math.min(1, t / .8), e = 1 - Math.pow(1 - t, 2.5); c.p.lerpVectors(a.from, a.to, e); c.p.y += t < .8 ? Math.sin(PI * fall) * a.arc : Math.sin(PI * (t - .8) / .2) * a.arc * .09; c.yaw = lerp(a.y0, a.y1, e); c.s = lerp(a.s0, a.s1, e); if (t === 1) { c.a = null; if (a.gone) c.dead = true; else if (c.land) { c.land = false; E.tock(.5); } } }
    if (busy) { for (let i = chips.length - 1; i >= 0; i--) if (chips[i].dead) chips.splice(i, 1); chipsDraw(); }
  }

  /* ---------- numbered balls ---------- */
  const BALL = ['#1f5fc0', '#c9182b', '#6a655c', '#157a3c', '#e0a01c', '#7a35b0', '#e0641c', '#149a9a'], MAXB = 96, balls = []; let bm = null, bs = null, bCol, bCell, bGlow, bLab;
  function buildBalls() {
    bLab = labels(16, 10, 128, (c, k, px) => { const [l, n] = k.split(' '); c.fillStyle = '#14110f'; if (n) { fit(c, l, px * .28, px * .5); c.fillText(l, 0, -px * .24); fit(c, n, px * .52, px * .78); c.fillText(n, 0, px * .13); } else { fit(c, l, px * .62, px * .8); c.fillText(l, 0, px * .04); } });
    const g = new T3.SphereGeometry(1, E.touch ? 26 : 40, E.touch ? 18 : 28); bCol = attr(MAXB, 3); bCell = attr(MAXB, 1); g.setAttribute('aCol', bCol); g.setAttribute('aCell', bCell); const m = new T3.MeshPhysicalMaterial({ roughness: .22, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 });
    m.soft = { lab: bLab.t }; m.onBeforeCompile = s => { s.uniforms.lab = { value: bLab.t }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCol;attribute float aCell;varying vec3 vL;varying vec3 vCo;varying float vCe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vCo=aCol;vCe=aCell;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lab;varying vec3 vL;varying vec3 vCo;varying float vCe;').replace('#include <color_fragment>', `#include <color_fragment>
 {vec3 n=normalize(vL),k=abs(n);vec2 q=k.y>=k.x&&k.y>=k.z?vec2(n.x,n.z*sign(n.y)):k.x>k.z?vec2(-n.z*sign(n.x),-n.y):vec2(n.x*sign(n.z),-n.y);float r=length(q)/.58,e=max(fwidth(r),.01);
  vec3 c=vCo;c=mix(c,vec3(.97,.95,.9),1.-smoothstep(1.-e,1.+e,r));c=mix(c,vec3(.97,.95,.9),(1.-smoothstep(.05,.05+e,abs(r-1.16)))*.9);
  if(r<1.){vec2 cell=vec2(mod(vCe,16.),floor(vCe/16.)),u=q/.58*.5/.86+.5;float t=texture2D(lab,vec2((cell.x+clamp(u.x,.01,.99))/16.,1.-(cell.y+clamp(u.y,.01,.99))/10.)).a;c=mix(c,vec3(.03),smoothstep(.35,.65,t));}diffuseColor.rgb=c;}`); };
    m.customProgramCacheKey = () => 'ball'; bm = new T3.InstancedMesh(g, m, MAXB); bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false; bm.count = 0;
    const sg = new T3.PlaneGeometry(4, 4); sg.rotateX(-PI / 2); bGlow = attr(MAXB, 2); sg.setAttribute('aG', bGlow); bs = new T3.InstancedMesh(sg, new T3.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, vertexShader: 'attribute vec2 aG;varying vec2 vP;varying vec2 vG;void main(){vP=position.xz;vG=aG;vec4 e=viewMatrix*instanceMatrix*vec4(position,1.);e.z+=.01;gl_Position=projectionMatrix*e;}', fragmentShader: 'varying vec2 vP;varying vec2 vG;void main(){float d=length(vP),a=clamp(1.-d/1.05,0.,1.),b=clamp(1.-(d-1.02)/.42,0.,1.),g=vG.y*b*b;gl_FragColor=vec4(vec3(1.,.83,.3)*g,g+vG.x*a*(1.-g));}' }), MAXB); bs.frustumCulled = false; bs.count = 0; group.add(bs, bm);
  }
  function ballsSync(want) {
    if (!want.length && !balls.length) return; if (!bm) buildBalls(); const left = new Set(balls.filter(b => !b.bye)); let n = 0;
    for (const w of want) {
      let b = null; for (const o of left) if (o.key === w.key) { b = o; break; } if (b) left.delete(b); const to = V(w.x, w.s, w.z);
      if (!b) { if (balls.length >= MAXB) continue; b = { key: w.key, p: V(w.fx ?? w.x - 12, w.s, w.fz ?? E.TB.z0 - 3), s: w.s, yaw: E.rnd(-.25, .25), q: new T3.Quaternion() }; balls.push(b); b.a = { t0: time + n++ * 40, dur: w.slow || 620, from: b.p.clone(), to, s0: w.s, s1: w.s, drop: 1 }; }
      else if (Math.abs(b.w.x - w.x) + Math.abs(b.w.z - w.z) > .02 || Math.abs(b.w.s - w.s) > .005) b.a = { t0: time, dur: 460, from: b.p.clone(), to, s0: b.s, s1: w.s };
      b.w = w;
    }
    for (const b of left) { b.bye = true; b.a = { t0: time + Math.random() * 160, dur: 480, from: b.p.clone(), to: V(b.p.x + E.rnd(-4, 4), b.s, E.TB.z0 - 4), s0: b.s, s1: b.s }; } ballsDraw();
  }
  function ballsDraw() {
    bm.count = bs.count = balls.length; balls.forEach((b, i) => { M.compose(b.p, b.a ? b.q : q1.setFromAxisAngle(E.AY, b.yaw), one.setScalar(b.s)); bm.setMatrixAt(i, M); bCol.setXYZ(i, ...rgb(BALL[b.w ? b.w.c % 8 : 0])); bCell.setX(i, bLab.get(b.w.t)); M.compose(tmp.set(b.p.x, .004, b.p.z), q1.identity(), one.setScalar(b.s)); bs.setMatrixAt(i, M); bGlow.setXY(i, .6 * Math.max(0, 1 - (b.p.y - b.s) / b.s), b.w.on && !b.a ? .95 : 0); });
    for (const a of [bm.instanceMatrix, bs.instanceMatrix, bCol, bCell, bGlow]) a.needsUpdate = true; E.dirty();
  }
  const ax = V(0, 0, 0);
  function ballsTick() {
    let busy = false; for (const b of balls) { const a = b.a; if (!a) continue; busy = true; const t = E.clamp((time - a.t0) / a.dur, 0, 1), e = a.drop ? 1 - Math.pow(1 - t, 2.2) : E.io(t); b.s = lerp(a.s0, a.s1, e); b.p.lerpVectors(a.from, a.to, e); const dx = a.to.x - a.from.x, dz = a.to.z - a.from.z, far = Math.hypot(dx, dz) || 1, turn = -far * (1 - e) / b.s; ax.set(dz / far, 0, -dx / far); b.q.setFromAxisAngle(ax, turn).multiply(q1.setFromAxisAngle(E.AY, b.yaw)); b.p.y = b.s + (a.drop ? Math.abs(Math.sin(t * PI * 2.5)) * (1 - t) * (1 - t) * 2.2 * b.s : 0); if (t === 1) { b.a = null; if (b.bye) b.dead = true; else if (a.drop) E.tock(.35); } }
    if (busy) { for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead) balls.splice(i, 1); ballsDraw(); }
  }

  /* ---------- shared looks for the two wheels ---------- */
  const brass = () => new T3.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 1, roughness: .22, envMapIntensity: 1.2 }), chrome = () => new T3.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: .16, envMapIntensity: 1.2 });
  const planks = (dark, light, n) => tex(canvas(2048, 512, (c, w, h) => { const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7); for (let i = 0; i < n; i++) { const g = c.createLinearGradient(i * w / n, 0, (i + 1) * w / n, 0); g.addColorStop(0, i & 1 ? dark : light); g.addColorStop(1, i & 1 ? light : dark); c.fillStyle = g; c.fillRect(i * w / n, 0, w / n + 1, h); } for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${R() > .5 ? '20,6,2' : '255,190,120'},${R() * .12})`; c.lineWidth = .5 + R() * 2; c.beginPath(); const x = R() * w, y = R() * h; c.moveTo(x, y); c.bezierCurveTo(x + 60, y + R() * 14 - 7, x + 140, y + R() * 14 - 7, x + 200 + R() * 200, y + R() * 10 - 5); c.stroke(); } for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(i * w / n - 1, 0, 2, h); } }));
  const flatUV = (g, r) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (2 * r) + .5, .5 - p.getZ(i) / (2 * r)); return g; }, mesh = (g, m, cast = true) => { const o = new T3.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }, shadeOf = () => { const o = new T3.Mesh(new T3.PlaneGeometry(3, 3), new T3.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vP;void main(){float a=clamp(1.-(length(vP)-.98)/.2,0.,1.);gl_FragColor=vec4(0.,0.,0.,.62*a*a);}' })); o.rotation.x = -PI / 2; o.position.y = .002; return o; };

  /* ---------- roulette ---------- */
  const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], PK = TAU / 37, REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]); let rw = null;
  function buildRoulette() {
    const g = new T3.Group(), rotor = new T3.Group(), wood = planks('#3a140a', '#5c2412', 16), gold = brass(), steel = chrome(), lac = (map, o) => new T3.MeshPhysicalMaterial({ map, roughness: .34, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .8, ...o }); wood.wrapS = T3.RepeatWrapping;
    g.add(shadeOf(), mesh(lathe([[1, 0], [1, .05], [.998, .11], [.985, .135], [.96, .147], [.92, .145], [.895, .132], [.886, .118], [.882, .1], [.872, .088], [.85, .083], [.826, .088], [.812, .098], [.8, .1], [.79, .098], [.625, .04], [.615, .02]], 160), lac(wood)));
    for (const [r, y, w] of [[.89, .128, .0055], [.805, .102, .004], [.622, .04, .0045]]) { const t = mesh(new T3.TorusGeometry(r, w, 8, 160), gold); t.rotation.x = PI / 2; t.position.y = y; g.add(t); }
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, d = mesh(new T3.OctahedronGeometry(1, 1), steel), r = .715; d.scale.set(i & 1 ? .034 : .012, .011, i & 1 ? .012 : .034); d.position.set(Math.cos(a) * r, .078, Math.sin(a) * r); d.rotation.y = -a; g.add(d); }
    const face = tex(canvas(Math.min(2048, E.maxTex), Math.min(2048, E.maxTex), (c, w) => { const k = w / 1.26, at = i => -PI / 2 + i * PK; c.translate(w / 2, w / 2); c.scale(k, k); const ring = (r0, r1, f) => ORDER.forEach((n, i) => { c.beginPath(); c.arc(0, 0, r1, at(i) - PK / 2, at(i) + PK / 2); c.arc(0, 0, r0, at(i) + PK / 2, at(i) - PK / 2, true); c.closePath(); c.fillStyle = f(n); c.fill(); });
      ring(.46, .63, n => n === 0 ? '#0d7a3a' : REDS.has(n) ? '#b50d1f' : '#121013'); ring(.3, .47, n => n === 0 ? '#0a5f2d' : REDS.has(n) ? '#8d0716' : '#0a090b'); c.strokeStyle = '#e6c878'; c.lineWidth = .003; ORDER.forEach((n, i) => { c.beginPath(); c.moveTo(Math.cos(at(i) + PK / 2) * .3, Math.sin(at(i) + PK / 2) * .3); c.lineTo(Math.cos(at(i) + PK / 2) * .63, Math.sin(at(i) + PK / 2) * .63); c.stroke(); }); for (const r of [.47, .612]) { c.lineWidth = .005; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
      ORDER.forEach((n, i) => { c.save(); c.rotate(i * PK); c.translate(0, -.542); c.scale(1 / 1000, 1 / 1000); c.fillStyle = '#fffaf0'; fit(c, String(n), 84, 74); c.fillText(n, 0, 4); c.restore(); }); })), paint = lac(face, { roughness: .55, clearcoat: 0, specularIntensity: .2, envMapIntensity: .25 });
    rotor.add(mesh(flatUV(lathe([[.612, .018], [.606, .04], [.6, .044], [.48, .056], [.47, .056], [.466, .05], [.462, .02], [.45, .012], [.35, .012], [.342, .02], [.338, .06], [.332, .066]], 148), .63), paint)); { const t = mesh(new T3.TorusGeometry(.337, .007, 8, 120), gold); t.rotation.x = PI / 2; t.position.y = .066; rotor.add(t); }
    const fr = new T3.InstancedMesh(new T3.BoxGeometry(.132, .05, .0055), steel, 37); for (let i = 0; i < 37; i++) { const a = -PI / 2 + (i + .5) * PK; M.compose(V(Math.cos(a) * .404, .036, Math.sin(a) * .404), q1.setFromAxisAngle(E.AY, -a), one.setScalar(1)); fr.setMatrixAt(i, M); } fr.castShadow = fr.receiveShadow = true; rotor.add(fr);
    const cone = planks('#4a1a0d', '#7a3218', 8); cone.wrapS = T3.RepeatWrapping; rotor.add(mesh(lathe([[.334, .066], [.31, .078], [.2, .104], [.1, .128], [.07, .136]], 120), lac(cone)), mesh(lathe([[.085, .128], [.088, .15], [.07, .165], [.036, .178], [.03, .2], [.03, .25], [.05, .268], [.056, .285], [.046, .305], [.02, .318], [.014, .335], [0, .34]], 48), gold));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4, b = mesh(new T3.CylinderGeometry(.0095, .0095, .17, 12), gold), k = mesh(new T3.SphereGeometry(.02, 20, 14), gold); b.rotation.z = PI / 2; const h = new T3.Group(); h.rotation.y = a; b.position.set(.105, .225, 0); k.position.set(.195, .225, 0); h.add(b, k); rotor.add(h); }
    const ball = mesh(new T3.SphereGeometry(.026, 28, 20), new T3.MeshPhysicalMaterial({ color: 0xfffdf6, roughness: .2, clearcoat: 1, clearcoatRoughness: .05 })); g.add(rotor, ball); group.add(g); g.visible = false;
    return { g, rotor, ball, rho: 0, n: null, go: -1, a: null };
  }
  /* height of the bowl under the ball at a given distance from the middle */
  const BOWL = [[.88, .1], [.85, .083], [.79, .098], [.625, .04], [.605, .044], [.47, .056], [.455, .014], [.35, .012]], bowl = r => { for (let i = 1; i < BOWL.length; i++) if (r >= BOWL[i][0]) { const [a, b] = [BOWL[i - 1], BOWL[i]]; return lerp(b[1], a[1], E.clamp((r - b[0]) / (a[0] - b[0]), 0, 1)); } return .012; };
  const pocket = n => -PI / 2 + ORDER.indexOf(n) * PK;
  function rouletteSync(w) {
    if (!w) { if (rw) rw.g.visible = false; return; } if (!rw) rw = buildRoulette(); const r = rw; if (!r.g.visible) { r.g.visible = true; r.a = null; r.go = w.go; r.n = w.n; } r.g.position.set(w.x, 0, w.z); r.g.scale.setScalar(w.s);
    if (w.go !== r.go) { r.go = w.go; r.n = w.n; r.a = { t0: time, T: w.ms || 7200, rho0: r.rho, turns: TAU * 2.35 + Math.random() * 2, K: TAU * (12 + Math.random() * 2), last: 0, roll: 0, wob: E.rnd(.7, .78) }; } else if (!r.a) r.n = w.n; rouletteDraw();
  }
  function rouletteDraw() {
    const r = rw, a = r.a; let b = null; if (a) {
      const t = time - a.t0, u = E.clamp(t / (a.T + 1100), 0, 1), v = E.clamp(t / a.T, 0, 1); r.rho = a.rho0 - a.turns * (1 - Math.pow(1 - u, 1.9)); const psi = -a.K * Math.pow(1 - v, 2.15), q = Math.abs(psi) / PK; let rad = v < .58 ? .85 : v < .8 ? lerp(.85, .6, Math.pow((v - .58) / .22, 1.7)) : lerp(.6, .405, sm(.8, .93, v)); if (v > .58 && v < .8) rad += .02 * Math.sin((v - a.wob) * 90) * Math.exp(-Math.abs(v - a.wob) * 60);
      const hop = v > .78 && v < 1 ? Math.abs(Math.sin(PI * q)) * .075 * Math.min(1, (1 - v) * 7) : v > a.wob && v < a.wob + .05 ? Math.sin((v - a.wob) / .05 * PI) * .05 : 0; b = [pocket(r.n) + r.rho + psi, rad, hop];
      if (v > .78 && Math.floor(q) !== a.last) { a.last = Math.floor(q); E.tock(.25 + .5 * (1 - v) * 4); } if (v < .8 && time - a.roll > 62) { a.roll = time; E.whirr(1 - v * .6); } if (u === 1) { r.a = null; r.rho %= TAU; }
    } else if (r.n !== null) b = [pocket(r.n) + r.rho, .405, 0];
    r.rotor.rotation.y = -r.rho; r.ball.visible = !!b; if (b) { r.ball.position.set(Math.cos(b[0]) * b[1], bowl(b[1]) + .026 + b[2], Math.sin(b[0]) * b[1]); } E.dirty();
  }

  /* ---------- the money wheel ---------- */
  let sw = null; const SIX = { 1: ['#f2e6c8', '#14110f'], 2: ['#1f5fc0', '#fff'], 5: ['#157a3c', '#fff'], 10: ['#e0701c', '#fff'], 20: ['#6d2f9c', '#fff'], Joker: ['#14110f', '#ffd561'], Star: ['#b50d1f', '#ffd561'] }, SG = TAU / 54;
  function buildSix(list) {
    const g = new T3.Group(), rotor = new T3.Group(), gold = brass(), wood = planks('#4a1c0e', '#6e2c16', 18); wood.wrapS = T3.RepeatWrapping;
    const face = tex(canvas(Math.min(2048, E.maxTex), Math.min(2048, E.maxTex), (c, w) => { c.translate(w / 2, w / 2); c.scale(w / 2, w / 2); const at = i => -PI / 2 + i * SG; list.forEach((k, i) => { const [bg] = SIX[k]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, .96, at(i) - SG / 2, at(i) + SG / 2); c.closePath(); const q = c.createRadialGradient(0, 0, .3, 0, 0, .96); q.addColorStop(0, bg); q.addColorStop(.8, bg); q.addColorStop(1, bg); c.fillStyle = q; c.fill(); c.strokeStyle = '#d9a441'; c.lineWidth = .0045; c.stroke(); });
      list.forEach((k, i) => { const [, fg] = SIX[k]; c.save(); c.rotate(i * SG); c.translate(0, -.8); c.scale(1 / 1000, 1 / 1000); c.fillStyle = fg; if (k === 'Star') { c.beginPath(); for (let j = 0; j < 10; j++) { const r = j & 1 ? 19 : 46, a = j * PI / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); } else if (k === 'Joker') { c.rotate(-PI / 2); fit(c, 'JOKER', 60, 190); c.fillText('JOKER', 0, 4); } else { fit(c, '$' + k, k > 9 ? 58 : 72, 76); c.fillText('$' + k, 0, 0); } c.restore(); });
      c.fillStyle = '#5a0a16'; c.beginPath(); c.arc(0, 0, .52, 0, 7); c.fill(); c.strokeStyle = '#d9a441'; for (const [r, q] of [[.52, .012], [.49, .004], [.3, .008]]) { c.lineWidth = q; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < 18; i++) { c.save(); c.rotate(i * TAU / 18); c.fillStyle = i & 1 ? '#d9a441' : '#f6efdc'; c.beginPath(); c.moveTo(0, -.46); c.lineTo(.034, -.34); c.lineTo(0, -.31); c.lineTo(-.034, -.34); c.closePath(); c.fill(); c.restore(); } }));
    rotor.add(mesh(flatUV(lathe([[.975, .03], [.97, .08], [.96, .088], [.55, .096], [.5, .1], [0, .1]], 160), 1), new T3.MeshPhysicalMaterial({ map: face, roughness: .55, specularIntensity: .25, envMapIntensity: .3 })), mesh(lathe([[.3, .098], [.29, .13], [.26, .15], [.12, .175], [.09, .2], [.06, .225], [0, .235]], 80), gold));
    const pegs = new T3.InstancedMesh(new T3.CylinderGeometry(.0075, .0085, .07, 12), gold, 54); for (let i = 0; i < 54; i++) { const a = -PI / 2 + (i + .5) * SG; M.makeTranslation(Math.cos(a) * .935, .12, Math.sin(a) * .935); pegs.setMatrixAt(i, M); } rotor.add(pegs);
    g.add(shadeOf(), mesh(lathe([[1.06, 0], [1.06, .07], [1.045, .1], [1.01, .11], [.985, .1], [.978, .06], [.978, .02]], 160), new T3.MeshPhysicalMaterial({ map: wood, roughness: .34, clearcoat: 1, clearcoatRoughness: .05 })), rotor);
    const flap = new T3.Group(), strap = mesh(new T3.BoxGeometry(.022, .05, .17), new T3.MeshPhysicalMaterial({ color: 0x7a3a18, roughness: .6 })), pin = mesh(new T3.CylinderGeometry(.034, .04, .17, 24), gold), plate = mesh(new T3.BoxGeometry(.15, .1, .08), new T3.MeshPhysicalMaterial({ color: 0x3a140a, roughness: .4, clearcoat: 1 })); strap.position.z = .1; flap.position.set(0, .13, -1.085); flap.add(strap); pin.position.set(0, .12, -1.085); plate.position.set(0, .06, -1.1); g.add(plate, pin, flap); group.add(g);
    return { g, rotor, flap, rho: 0, pos: 0, go: -1, a: null, list };
  }
  function sixSync(w) {
    if (!w) { if (sw) sw.g.visible = false; return; } if (!sw) sw = buildSix(w.list); const r = sw; if (!r.g.visible || r.go === -1) { r.g.visible = true; r.a = null; r.go = w.go; r.pos = w.pos; r.rho = -w.pos * SG; } r.g.position.set(w.x, 0, w.z); r.g.scale.setScalar(w.s);
    if (w.go !== r.go) { const from = r.rho, to0 = -w.pos * SG + E.rnd(-.36, .36) * SG; let to = to0; while (to < from + TAU * 3.2) to += TAU; r.go = w.go; r.pos = w.pos; r.a = { t0: time, T: w.ms || 7000, from, to, last: Math.floor(from / SG + .5) }; } sixDraw();
  }
  function sixDraw() { const r = sw, a = r.a; if (a) { const u = E.clamp((time - a.t0) / a.T, 0, 1), e = 1 - Math.pow(1 - u, 2.9); r.rho = lerp(a.from, a.to, e); const n = Math.floor(r.rho / SG + .5); if (n !== a.last) { a.last = n; E.tock(.3); r.kick = time; } if (u === 1) { r.a = null; r.rho %= TAU; } } r.rotor.rotation.y = -r.rho; const f = r.rho / SG + .5, x = f - Math.floor(f), spd = a ? 1 - E.clamp((time - a.t0) / a.T, 0, 1) : 0; r.flap.rotation.y = -(x > .78 ? (x - .78) / .22 * .34 : 0) - spd * .16; E.dirty(); }

  /* ---------- follow the page ---------- */
  /* ---------- a glass dome in a steel ring; the dice are shaken under it ---------- */
  let dome = null; function domeSync(w) {
    if (!w) { if (dome && dome.visible) { dome.visible = false; E.dirty(); } return; }
    if (!dome) {
      dome = new T3.Group(); const add = (g, m, cast) => { const o = new T3.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = true; dome.add(o); return o; }, lath = l => new T3.LatheGeometry(l.map(p => new T3.Vector2(...p)), 96);
      add(lath([[.9, .012], [0, .012]]), new T3.MeshStandardMaterial({ color: '#16171a', roughness: .85 })); add(lath([[1.04, 0], [1.03, .06], [1, .11], [.95, .125], [.9, .11], [.87, .07], [.86, 0]]), new T3.MeshStandardMaterial({ color: '#d9b25c', metalness: 1, roughness: .2, envMapIntensity: 1.25 }), true);
      const arc = []; for (let i = 28; i >= 0; i--) { const q = i / 28 * PI / 2; arc.push([Math.sin(q) * .89, .1 + Math.cos(q) * .8]); } const g = add(lath(arc), new T3.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .1, roughness: .03, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.7, depthWrite: false })); g.renderOrder = 5;
      const rim = add(lath(arc), new T3.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN;varying vec3 vE;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vE=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 vN;varying vec3 vE;void main(){float f=1.-abs(dot(normalize(vN),normalize(vE)));float a=pow(f,3.2)*.62+smoothstep(.965,.985,dot(normalize(vN),normalize(vec3(-.42,.5,.76))))*.5;gl_FragColor=vec4(.93,.97,1.,a);}' })); rim.renderOrder = 6; rim.receiveShadow = false; E.scene.add(dome);
    }
    dome.visible = true; dome.position.set(w.x, 0, w.z); dome.scale.setScalar(w.s / 1.04); E.dirty();
  }

  /* ---------- the puck of the craps table: white side ON, black side OFF ---------- */
  let puck = null; function puckSync(w) {
    if (!w) { if (puck && puck.g.visible) { puck.g.visible = false; E.dirty(); } return; }
    if (!puck) {
      const face = (t, bg, fg) => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 512, 512); x.strokeStyle = fg; x.lineWidth = 12; x.beginPath(); x.arc(256, 256, 214, 0, 7); x.stroke(); x.fillStyle = fg; x.font = `700 ${t.length > 2 ? 190 : 232}px Rokkitt,Georgia,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 272); const m = new T3.CanvasTexture(c); m.colorSpace = T3.SRGBColorSpace; m.anisotropy = 8; return m; }, mat = (m, c) => new T3.MeshPhysicalMaterial({ map: m, color: c || '#ffffff', roughness: .32, clearcoat: .8, clearcoatRoughness: .12 });
      const g = new T3.Group(), on = new T3.Mesh(new T3.CylinderGeometry(1, 1, .34, 72), [mat(null, '#e9e4d6'), mat(face('ON', '#f7f3e8', '#15130f')), mat(face('OFF', '#131215', '#f4efe2'))]); on.castShadow = on.receiveShadow = true; on.rotation.order = 'YXZ'; g.add(on); E.scene.add(g); puck = { g, on, a: null, side: w.on, p: V(w.x, 0, w.z) }; g.position.copy(puck.p); on.rotation.set(w.on ? 0 : PI, PI / 2, 0);
    }
    const first = !puck.g.visible, to = V(w.x, 0, w.z); puck.g.visible = true; puck.g.scale.setScalar(w.s); if (first) { puck.g.position.copy(to); puck.p.copy(to); puck.side = w.on; puck.a = null; puckSet(w.on ? 0 : 1, 0); E.dirty(); } else if (to.distanceTo(puck.p) > .05 || puck.side !== w.on) { puck.a = { t0: time, from: puck.g.position.clone(), to, f: puck.side ? 0 : 1, e: w.on ? 0 : 1 }; puck.p.copy(to); puck.side = w.on; }
  }
  function puckSet(turn, up) { puck.on.rotation.set(0, turn > .5 ? PI / 2 : PI / 2, turn * PI); puck.on.position.y = .17 + up; }
  function puckTick() { const a = puck.a, t = Math.min(1, (time - a.t0) / (E.calm ? 1 : 620)), e = E.io(t); puck.g.position.lerpVectors(a.from, a.to, e); puckSet(a.f + (a.e - a.f) * e, Math.sin(PI * t) * (a.f !== a.e ? 2.4 : .9)); if (t >= 1) { puck.a = null; E.tock(.5); } E.dirty(); }

  return {
    sync(w) { chipsSync(w.chips, w.hint, w.win); ballsSync(w.balls); rouletteSync(w.roulette); sixSync(w.six); domeSync(w.dome); puckSync(w.puck); },
    tick(dt) { time += dt; if (cm) chipsTick(); if (puck && puck.a) puckTick(); if (bm) ballsTick(); if (rw && rw.a && rw.g.visible) rouletteDraw(); if (sw && sw.a && sw.g.visible) sixDraw(); },
    clear(softly) { if (dome) dome.visible = false; if (puck) { puck.g.visible = false; puck.a = null; } if (rw) rw.g.visible = false; if (sw) sw.g.visible = false; if (softly && !E.calm) { if (cm) chipsSync([], 'me'); if (bm) ballsSync([]); } else { chips.length = balls.length = 0; stacks.clear(); if (cm) chipsDraw(); if (bm) ballsDraw(); } E.dirty(); },
    get state() { return { chips: chips.filter(c => !(c.a && c.a.gone)).length, balls: balls.filter(b => !b.bye).map(b => b.w.t), roulette: rw && rw.g.visible ? { n: rw.n, spinning: !!rw.a } : null, six: sw && sw.g.visible ? { pos: sw.pos, spinning: !!sw.a, at: ((Math.round(-sw.rho / SG) % 54) + 54) % 54 } : null }; }
  };
}
