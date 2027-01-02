'use strict';
/* The 3D table. 1 unit = 1 cm. A card is 6.35 x 8.89 x 0.03.
   deck[] runs bottom to top. loose holds cards lying on the felt. shoe[] holds
   the rest when several decks are in play. */
{
const $ = id => document.getElementById(id);
const fail = m => { $('wait').hidden = false; $('bar').hidden = true; $('waittext').textContent = m; };
const touch = matchMedia('(pointer:coarse)').matches, clampN = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- graphics: how much this machine gets, and a way back when 3D goes away ----------
   Three levels. Automatic picks one from the name of the graphics card. When the browser
   takes 3D graphics away the table is made again on a fresh surface, one level lighter,
   and the next visit starts there. The card game itself keeps running meanwhile. */
const LEVELS = [
  /* drawn by the processor, when the browser gives no 3D graphics (soft.js) */
  { name: 'Simple', long: 1920, mp: 2.4, bake: 1024, rail: 192, shadow: 0, face: 420, hi: 1200, print: 1024, mirror: 0, near: 8, soft: 12 },
  { name: 'Light', long: 0, mp: 2.4, bake: 1536, rail: 512, shadow: 1024, face: 512, hi: 2048, print: 1536, mirror: 0, near: 8, soft: 12 },
  { name: 'Normal', long: 2560, mp: 5.3, bake: 2048, rail: 1024, shadow: 2048, face: 704, hi: 3072, print: 2048, mirror: 1, near: 12, soft: 20 },
  { name: 'Full 4K', long: 3840, mp: 9.5, bake: 4096, rail: 1024, shadow: 3072, face: 960, hi: 4096, print: 4096, mirror: 1, near: 16, soft: 30 }];
const gpu = (() => { let m = null; try { m = JSON.parse(localStorage.getItem('cards-3d')); } catch (e) { } return m && typeof m === 'object' ? m : {}; })();
const remember = o => { Object.assign(gpu, o); for (const k in gpu) if (gpu[k] === null) delete gpu[k]; try { localStorage.setItem('cards-3d', JSON.stringify(gpu)); } catch (e) { } };
const levelNow = () => clampN(Math.round(+gpu.pick || Math.min(+gpu.top || 3, +gpu.rate || 2)), 1, 3);
/* what the card is called says enough: 1 software drawing, 3 a separate graphics card, 2 everything else */
function rate(gl) {
  let n = ''; try { n = String(gl.getParameter(gl.RENDERER) || ''); if (!n || /^webkit webgl$/i.test(n)) { const x = gl.getExtension('WEBGL_debug_renderer_info'); if (x) n = String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL) || ''); } } catch (e) { }
  if (/swiftshader|llvmpipe|softpipe|software|basic render|vmware|svga3d|virgl|parallels/i.test(n) || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192 || navigator.deviceMemory <= 2) return 1;
  return !touch && /\brtx\b|gtx 1[06]\d\d|radeon(\(tm\))? (rx|pro)\b|intel.*\barc\b|apple m\d+ (pro|max|ultra)/i.test(n) ? 3 : 2;
}
/* the drawing surface can be exchanged; whoever listens to it moves along */
let canvas = $('view'), why = '', lostNow = null; const ears = [], hear = (type, f, o) => { ears.push([type, f, o]); canvas.addEventListener(type, f, o); };
function freshCanvas() { const c = canvas.cloneNode(false); canvas.replaceWith(c); canvas = c; for (const e of ears) c.addEventListener(...e); }
const drop3d = gl => { try { const x = gl.getExtension('WEBGL_lose_context'); if (x && !gl.isContextLost()) x.loseContext(); } catch (e) { } };
function grab(lv) {
  const ask = o => {
    let said = ''; const c = canvas, f = e => { said = e.statusMessage || said; }; c.addEventListener('webglcontextcreationerror', f); let g = null; try { g = c.getContext('webgl2', o); } catch (e) { said = String(e.message || e); } c.removeEventListener('webglcontextcreationerror', f);
    if (g && !g.isContextLost()) return g; if (said) why = said; if (g) freshCanvas(); return null;
  };
  return ask({ antialias: gpu.rate !== 1, powerPreference: lv > 1 ? 'high-performance' : 'default' }) || ask({ antialias: false, powerPreference: 'default' }) || ask({ antialias: false, powerPreference: 'low-power' });
}
hear('webglcontextlost', e => { if (e.target !== canvas) return; e.stopImmediatePropagation(); if (lostNow) lostNow(); });
/* ask for 3D a few times; without it the processor draws the table, and the page keeps asking */
let asking = null;
function open3d() { return asking || (asking = (async () => { await null; for (let n = 0; n < 4; n++) { const g = grab(levelNow()); if (g) { asking = null; return g; } if (n < 3) await new Promise(r => setTimeout(r, 300 * (n + 1))); } asking = null; return null; })()); }
/* a try beside the running table: true when the browser would give 3D graphics again */
function back3d() { const keep = canvas; canvas = document.createElement('canvas'); let g = null; try { g = grab(levelNow()); } finally { canvas = keep; } if (g) drop3d(g); return !!g; }

/* the files for drawing without a graphics card are fetched only when they are needed */
const fetched = {}, fetchJs = f => fetched[f] || (fetched[f] = new Promise((r, no) => { const e = document.createElement('script'); e.src = f; e.onload = r; e.onerror = () => { delete fetched[f]; e.remove(); no(new Error(f + ' did not load')); }; document.head.append(e); }));
const needSoft = async () => { for (let n = 0; ; n++) try { await fetchJs('soft-surf.js'); await fetchJs('soft.js'); return; } catch (e) { if (n > 4) throw e; await new Promise(r => setTimeout(r, 1500)); } };

if (!window.THREE) fail('The 3D library did not load. Check your connection and reload.');
else (async () => {
  /* the last visit ended in the middle of setting up: start lighter */
  if (gpu.open) remember({ top: clampN(levelNow() - 1, 1, 3), open: null, fails: levelNow() === 1 ? (+gpu.fails || 0) + 1 : null });
  let g = gpu.fails > 1 ? null : await open3d(); if (!g) { try { await needSoft(); } catch (e) { return fail('The table did not load. Check your connection and reload.'); } return start(null); } remember({ rate: rate(g), open: 1 }); if (gpu.rate === 1 && g.getContextAttributes()?.antialias) { drop3d(g); freshCanvas(); g = await open3d(); }
  start(g);
})();

function start(gl) {
const T = .03, GAP = .031, W = 6.35, H = 8.89, CR = .34, PI = Math.PI;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let L = LEVELS[gl ? levelNow() : 0];
const speed = calm ? .04 : 1;
const V = (x, y, z) => new THREE.Vector3(x, y, z), AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1);
const Q = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
const UP = Q(AX, -PI / 2), DOWN = Q(AZ, PI).multiply(UP);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3), smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const wait = ms => run(ms, () => { });
const pause = (ms = 0) => new Promise(r => setTimeout(r, ms));

/* ---------- saved preferences ---------- */
const set = { back: 'Crimson', deck: 0, board: 0, decks: 1, hands: 4, each: 5, uhd: true, sound: true, jokers: false, tab: 'Shuffle' };
try { const old = JSON.parse(localStorage.getItem('cards-setup') || '{}'); if (old.felt && old.board === undefined) old.board = Math.max(0, ['Green', 'Blue', 'Burgundy', 'Charcoal'].indexOf(old.felt)); Object.assign(set, old); } catch (e) { }
if (!BACKS[set.back]) set.back = 'Crimson'; if (!DECKS[set.deck]) set.deck = 0; if (!BOARDS[set.board]) set.board = 0; set.decks = clamp(Math.round(+set.decks) || 1, 1, 20);
const keep = () => { try { localStorage.setItem('cards-setup', JSON.stringify(set)); } catch (e) { } };
const styleNow = () => DECKS[set.deck].id ? DECKS[set.deck] : null; setStyle(styleNow());

/* ---------- soft shadows that sharpen where a card touches the table ---------- */
THREE.ShaderChunk.tonemapping_pars_fragment += `
#if defined( TONE_MAPPING )
vec3 clubTone(vec3 c){c*=toneMappingExposure;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float q=1.-.0576/(p-.52);c*=q/p;return mix(c,vec3(q),1.-1./(.15*(p-q)+1.));}
#endif`;
THREE.ShaderChunk.tonemapping_fragment = `#if defined( TONE_MAPPING )
 gl_FragColor.rgb=clubTone(gl_FragColor.rgb);float lm=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=max(vec3(0.),mix(vec3(lm),gl_FragColor.rgb,1.06));gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.18);
#endif`;
if (!THREE.ShaderChunk.opaque_fragment.includes('lampW')) THREE.ShaderChunk.opaque_fragment = `#ifdef STANDARD
 {vec3 lampW=(-vViewPosition-viewMatrix[3].xyz)*mat3(viewMatrix);float lampD=smoothstep(7.,50.,length((lampW.xz-vec2(0.,1.))*vec2(.82,1.)));outgoingLight*=mix(vec3(1.075,1.05,1.015),vec3(.66,.69,.74),lampD);}
#endif
` + THREE.ShaderChunk.opaque_fragment;
const SHADOWS = THREE.ShaderChunk.shadowmap_pars_fragment, softShadows = () => { THREE.ShaderChunk.shadowmap_pars_fragment = SHADOWS
  .replace('float getShadow(', `
  #define BN ${touch ? Math.min(9, L.near) : L.near}
  #define PN ${touch ? Math.min(14, L.soft) : L.soft}
  vec2 vog(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996+a;return r*vec2(cos(t),sin(t));}
  float pcss(sampler2D m,vec2 sz,vec3 c){
    vec3 dx=dFdx(c),dy=dFdy(c);float det=dx.x*dy.y-dx.y*dy.x;
    vec2 g=abs(det)<1e-13?vec2(0.):vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det;g=clamp(g,-2.5,2.5);
    float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),b=0.,n=0.;
    for(int i=0;i<BN;i++){vec2 v=vog(i,float(BN),a),o=v*dot(v,v)*.03;float d=unpackRGBAToDepth(textureLod(m,c.xy+o,0.)),r=c.z+dot(g,o);if(d<r-.0004){b+=r-d;n+=1.;}}
    if(n<.5)return 1.;
    float w=clamp(b/n*.3,1.3/sz.x,.035),s=0.;
    for(int i=0;i<PN;i++){vec2 o=vog(i,float(PN),a)*w;s+=step(c.z+dot(g,o)-.00022,unpackRGBAToDepth(textureLod(m,c.xy+o,0.)));}
    return s/float(PN);
  }
  float getShadow(`)
  .replace('#if defined( SHADOWMAP_TYPE_PCF )', '#if 1\n shadow = pcss( shadowMap, shadowMapSize, shadowCoord.xyz );\n#elif defined( SHADOWMAP_TYPE_PCF )'); };

/* ---------- renderer, camera, light ---------- */
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 3, 600), BACKDROP = new THREE.Color(0x000000); scene.background = BACKDROP;
let renderer, aniso, maxTex, gone = false, covered = false;
/* a dim club room, used only for reflections: a shaded lamp, a tall window, warm wall lights */
const room = new THREE.Scene(); {
  const box = (w, h, x, y, z, v, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.background = new THREE.Color(.05, .046, .042); box(40, 9, 0, -6, -14, .05, 0x8a6a4a); box(7, 6, -10, 7.4, -6, 7.5, 0xfff1dc);
  for (const [x, y] of [[-1.15, 1.5], [1.15, 1.5], [-1.15, -1.5], [1.15, -1.5]]) box(2, 2.7, 10, 4 + y, 1 + x, 2.3, 0xcfe0ff); box(8, 1.6, 0, 3.2, -11, .8, 0xffe0b4); for (let i = -4; i < 5; i++) box(.5, .8, i * 2.6, 2 + (i & 1) * .7, -12, 3.4, 0xffc98a); box(8, 3, 0, 6, 10, 1.2); for (const x of [-3.1, 0, 3.1]) { box(1.5, 1.05, x, 8.7, -3.3, 15, 0xffe3bd); box(2.3, 1.6, x, 8.9, -3.4, 1.6, 0x8a5a2c); }
}
function makeRenderer() {
  if (!gl) { renderer = new softDraw(canvas, { get pulse() { return pulse; }, Matrix4: THREE.Matrix4, Box3: THREE.Box3, now: () => ({ cards, pools, ao, aoAttr, glowAttr, mats, table, TB, ctr: light.ctr.value, sun, fill, dim, lens, held: insp && insp.c, marks: markSet }) }); aniso = 1; maxTex = 4096; gone = false; return; }
  renderer = new THREE.WebGLRenderer({ canvas, context: gl }); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.5; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  aniso = Math.min(L === LEVELS[1] ? 4 : 16, renderer.capabilities.getMaxAnisotropy()); maxTex = renderer.capabilities.maxTextureSize; softShadows();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, .03).texture; pm.dispose(); gone = false;
}
makeRenderer();
const sun = new THREE.DirectionalLight(0xfff3e2, 2.5); sun.castShadow = true;
const shadowSize = () => { if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.setScalar(Math.min(maxTex, L.shadow)); }; shadowSize();
Object.assign(sun.shadow.camera, { left: -37, right: 37, top: 37, bottom: -37, near: 12, far: 125 }); sun.shadow.bias = 0;
const fill = new THREE.DirectionalLight(0xdfe9ff, .55), bounce = new THREE.Color(1, 1, 1); fill.position.set(20, 40, 46); scene.add(sun, sun.target, fill);

/* ---------- surfaces: each table's formula is baked once, tile by tile ---------- */
const bakeScene = new THREE.Scene(), bakeCam = new THREE.Camera(), bakeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); bakeQuad.frustumCulled = false; bakeScene.add(bakeQuad);
const rgb = h => { const n = parseInt(h.slice(1), 16); return V((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const MAIN = {
  color: 'void main(){vec3 c;float h,r;surf(reg.xy+(vU-.5)*reg.zw,c,h,r);gl_FragColor=vec4(clamp(c,0.,1.),clamp(r,.04,1.));}',
  normal: 'void main(){vec3 c;float h,r;surf(reg.xy+(vU-.5)*reg.zw,c,h,r);vec2 g=clamp(vec2(dFdx(h),dFdy(h))/px,-3.,3.)-gN;gl_FragColor=vec4(normalize(vec3(-g,1.))*.5+.5,1.);}',
  thumb: 'void main(){vec3 c;float h,r;surf(reg.xy+(vU-.5)*reg.zw,c,h,r);vec2 g=clamp(vec2(dFdx(h),dFdy(h))/px,-3.,3.)-gN*.6;vec3 n=normalize(vec3(-g,1.)),l=normalize(vec3(-.5,.6,.9));float d=max(0.,dot(n,l)),s=pow(max(0.,dot(n,normalize(l+vec3(.25*(vU.x-.5),.5*(vU.y-.5),1.)))),mix(90.,6.,r))*(1.-r);gl_FragColor=vec4(pow(pow(clamp(c,0.,1.),vec3(2.2))*(.25+1.25*d)+s*.45+gw*pow(clamp(c,0.,1.),vec3(2.2))*smoothstep(.4,.9,max(c.r,max(c.g,c.b))),vec3(.4545)),1.);}'
};
const surfMats = {};
function surfMaterial(f, mode) {
  const k = f + mode; if (surfMats[k]) return surfMats[k];
  return surfMats[k] = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, uniforms: { c1: { value: V(0, 0, 0) }, c2: { value: V(0, 0, 0) }, c3: { value: V(0, 0, 0) }, c4: { value: V(0, 0, 0) }, a: { value: new THREE.Vector4() }, tb: { value: new THREE.Vector4() }, reg: { value: new THREE.Vector4() }, px: { value: 1 }, tC: { value: null }, tN: { value: null }, pm: { value: new THREE.Vector4() }, pa: { value: new THREE.Vector4(1, 1, 1, 1) }, gw: { value: 0 } },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: GLSL_BASE + `void surf(vec2 p,out vec3 c,out float h,out float r){h=0.;r=.5;c=c1;\n${GLSL_SURF[f]}\n}\n` + MAIN[mode] });
}
const photoTex = {}; function photoOf(k) { const g = k && photoLib.got[k]; if (!g) return null; if (photoTex[k]) return photoTex[k]; const mk = i => { const t = new THREE.Texture(i); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }; return photoTex[k] = { c: mk(g.c), n: g.n ? mk(g.n) : null }; }
function loadSurface(f, mode, cols, a, reg, tb, n, ph, glow = 0) { const m = surfMaterial(f, mode), u = m.uniforms; u.gw.value = glow; const t = photoOf(ph), P = PHOTOS[ph]; u.tC.value = t && t.c; u.tN.value = t && t.n; u.pm.value.set(t ? 1 : 0, P ? P.cm : 1, P ? P.n : 1, t && t.n ? P.s : 0); if (P) u.pa.value.set(...P.m, P.k); ['c1', 'c2', 'c3', 'c4'].forEach((k, i) => u[k].value.copy(rgb(cols[i] || cols[0]))); u.a.value.fromArray(a); u.reg.value.fromArray(reg); u.tb.value.fromArray(tb); u.px.value = reg[2] / n; bakeQuad.material = m; }
function bakeTarget(n, wrap) { const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy: aniso }); return t; }
async function bake(f, cols, a, reg, tb, n, keepGoing, tiles = 8, ph = null) {
  if (ph && gl) await photoLib.load(ph);
  if (!gl) return softSurface(f, cols.map(rgb), a, reg, tb, n, () => gone || keepGoing && !keepGoing(), pause);
  if (gone) return null; const A = bakeTarget(n, THREE.MirroredRepeatWrapping), N = bakeTarget(n, THREE.MirroredRepeatWrapping), step = n / tiles; let t = performance.now();
  for (const [rt, mode] of [[A, 'color'], [N, 'normal']]) for (let i = 0; i < tiles * tiles; i++) {
    loadSurface(f, mode, cols, a, reg, tb, n, ph); rt.texture.generateMipmaps = i === tiles * tiles - 1; rt.scissorTest = true; rt.scissor.set(i % tiles * step, (i / tiles | 0) * step, step, step); renderer.setRenderTarget(rt); renderer.render(bakeScene, bakeCam); renderer.setRenderTarget(null);
    if (tiles > 2 && i % 4 === 3) { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let w = 0; f && !gone && w < 400 && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED; w++) await pause(3); if (f) gl.deleteSync(f); if (performance.now() - t > 10) { await pause(); t = performance.now(); } if (gone || keepGoing && !keepGoing()) { A.dispose(); N.dispose(); return null; } }
  }
  return { A, N };
}

/* a lit material that reads a baked surface; the table top also mirrors the cards */
const light = { ctr: { value: new THREE.Vector2() } }, mirrorU = { tRef: { value: null }, mRef: { value: new THREE.Matrix4() } };
const SPREAD = `#include <clipping_planes_fragment>
float rvE=99.;if(rv.w!=0.){vec2 q=(vW.xz-rv.xy)*vec2(.88,1.);float an=atan(q.y,q.x+1e-4);rvE=length(q)+.5*sin(an*7.+rv.z*.35)+.35*sin(an*13.-rv.z*.5)-rv.z;if(rvE*rv.w>0.)discard;}`;
const spreads = m => { m.rv = { value: new THREE.Vector4() }; m.onBeforeCompile = s => { s.uniforms.rv = m.rv; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec4 rv;').replace('#include <clipping_planes_fragment>', SPREAD); }; m.customProgramCacheKey = () => 'spread'; return m; };
function surfaceLit(extra = {}) {
  const k = { value: 0 }, gl2 = { value: 0 }, lit1 = { value: 1 }, m = new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 0, ...extra }); m.kRef = k; m.kGlow = gl2; m.kLit = lit1; m.rv = { value: new THREE.Vector4() };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kRef: k, kGlow: gl2, kLit: lit1, ctr: light.ctr, rv: m.rv, ...mirrorU });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float kRef;uniform float kGlow;uniform float kLit;uniform vec2 ctr;uniform vec4 rv;uniform sampler2D tRef;uniform mat4 mRef;float bkR;vec3 bkC;').replace('#include <clipping_planes_fragment>', SPREAD)
      .replace('#include <map_fragment>', 'vec4 bk=texture2D(map,vMapUv);bkC=pow(bk.rgb,vec3(2.2));diffuseColor.rgb*=bkC;bkR=bk.a;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bkR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-smoothstep(.55,.8,bkR));')
      .replace('#include <opaque_fragment>', `if(kGlow>0.)outgoingLight+=bkC*kGlow*smoothstep(.13,.8,max(bkC.r,max(bkC.g,bkC.b)));if(kRef>0.){vec4 q=mRef*vec4(vW,1.);vec2 w=q.xy/q.w+normal.xy*0.;float f=.035+.965*pow(1.-saturate(dot(normalize(vViewPosition),normalize(vNormal))),5.);f=mix(f,.75,metalnessFactor);vec4 rf=textureLod(tRef,w,clamp(bkR,0.,1.)*7.);outgoingLight=mix(outgoingLight,rf.rgb/max(rf.a,.001),rf.a*clamp(f*kRef*2.2,0.,.8));}
       if(rv.w!=0.)outgoingLight+=vec3(1.,.8,.46)*exp(-abs(rvE)*1.7)*.6;
       outgoingLight*=kLit*mix(1.04,.15,smoothstep(12.,58.,length((vW.xz-ctr)*vec2(.82,1.))));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'surf'; return m;
}

/* ---------- the table: a top, a rail or rim around it, and a dark room below ---------- */
const table = new THREE.Group(); table.renderOrder = -3; scene.add(table); const TB = { x: 27, z0: -18.5, z1: 20.5, R: 13 };
{ const g = new THREE.RingGeometry(0, 700, 48, 14), P = g.attributes.position, K = []; for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)), v = Math.max(.02, 1 - r / 330) ** 1.6; K.push(v, v, v); } g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const f = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: BACKDROP })); f.rotation.x = -PI / 2; f.position.y = -72; f.name = 'floor'; scene.add(f); scene.floor = f;
  /* a parquet floor far below, out of focus and in the dark of the room */
  const i = new Image(); i.onload = () => { const x = new THREE.Texture(i); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(26, 26); x.needsUpdate = true; f.material.map = x; f.material.vertexColors = true; f.material.color.setRGB(.2, .165, .155); f.material.needsUpdate = true; dirty = true; }; i.src = 'tex/floor_c.webp'; }
let boardTex = null, boardRun = 0; const railCache = {};
/* the table that is wanted now: the player's own, or the one that suits the game */
const boardWanted = () => { const g = stage.on && stage.game; if (!g || g.id === 'room' || g.id === 'pit' || set.own === false) return set.board; const k = (set.tables || {})[g.id] ?? HOUSE[g.id] ?? HOUSE['*' + g.sec]; return BOARDS[k] ? k : set.board; };
function tableSize() { const f = stage.frame; if (f) return { ...f }; const many = set.decks > 1; return VW > 20 ? { x: 27.5, z0: many ? -25.5 : -18.5, z1: 20.5, R: 13 } : VW > 15 ? { x: 25, z0: many ? -26 : -19, z1: 22, R: 11 } : { x: 26, z0: many ? -28 : -21, z1: 33, R: 9 }; }
function rim() { const { x, z0, z1, R } = TB, P = [], k = 18, arc = (cx, cz, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + i / k * PI / 2, nx = Math.cos(a), nz = Math.sin(a); P.push([cx + R * nx, cz + R * nz, nx, nz]); } }, seg = (to) => { const a = P[P.length - 1], n = 10; for (let i = 1; i < n; i++) P.push([lerp(a[0], to[0], i / n), lerp(a[1], to[1], i / n), a[2], a[3]]); };
  arc(x - R, z1 - R, 0); seg([-x + R, z1]); arc(-x + R, z1 - R, PI / 2); seg([-x, z0 + R]); arc(-x + R, z0 + R, PI); seg([x - R, z0]); arc(x - R, z0 + R, PI * 1.5); seg([x, z1 - R]); return P; }
function sweep(profile, scale, flatUV) {
  const P = rim(), n = P.length, m = profile.length, pos = [], uv = [], idx = []; let L = 0;
  for (let i = 0; i <= n; i++) { const p = P[i % n], q = P[(i + n - 1) % n]; if (i) L += Math.hypot(p[0] - q[0], p[1] - q[1]); let t = 0; for (let j = 0; j < m; j++) { const [o, y] = profile[j]; if (j) t += Math.hypot(o - profile[j - 1][0], y - profile[j - 1][1]); const X = p[0] + p[2] * o, Z = p[1] + p[3] * o; pos.push(X, y, Z); if (flatUV) uv.push((X - scale[0]) / scale[2] + .5, (Z - y - scale[1]) / scale[3] + .5); else uv.push(L / scale, t / scale); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const PROFILE = {
  trim: [[-.03, -.06], [0, .3], [.1, .52], [.32, .62], [.98, .62], [1.2, .5]], pad: [[1.02, .2], [1.1, .85], [1.4, 1.6], [2, 2.3], [2.9, 2.85], [4, 3.08], [5.1, 2.95], [6.1, 2.4], [6.9, 1.4], [7.25, .2], [7.3, -1.2], [7.2, -4]],
  wood: [[-.03, -.06], [0, .66], [.1, .9], [.32, 1.02], [2.4, 1.05], [4.5, 1.02], [4.9, .9], [5.1, .62], [5.15, -4]], metal: [[-.03, -.06], [0, .22], [.06, .32], [.18, .36], [.62, .36], [.78, .3], [.84, .16], [.86, -3.5]], edge: [[0, 0], [.45, -.02], [.8, -.14], [1.05, -.4], [1.17, -.85], [1.2, -1.5], [1.2, -5.5]]
};
async function railSurface(f, cols, a) { const k = f + cols + a; if (!railCache[k]) railCache[k] = await bake(f, cols, a, [0, 0, 22, 22], [0, 0, 99, 99], touch ? 512 : L.rail, null, 2, f === 'leather' ? 'leather' : f === 'wood' ? 'veneer' : null); return railCache[k]; }
let spreadEnd = null;
let boardNow = -1, baked = null;
async function applyBoard(id, show) {
  const mine = ++boardRun, b = BOARDS[id], go = () => mine === boardRun; Object.assign(TB, tableSize()); const cz = (TB.z0 + TB.z1) / 2, hz = (TB.z1 - TB.z0) / 2, S = Math.max(TB.x * 2, hz * 2) + 5, reg = [0, cz, S, S], fin = finishOf(b), N = Math.min(maxTex, L.bake);
  boardNow = id; const framed = !!stage.frame, A4 = framed && b.f === 'felt' && b.a[0] === 3 ? [3, b.a[1], .62, 3.5] : b.a, sized = b.f === 'felt' && (b.a[0] === 3 || b.a[0] === 6) || b.f === 'leather' && b.a[1] === 2 || b.f === 'rug' || b.f === 'tile', key = [id, N, S.toFixed(2), cz, sized ? [TB.x, hz, framed].join() : ''].join();
  /* the same surface on a table of another size does not have to be made again */
  const keep2 = baked && baked.key === key && boardTex === baked.t, t = keep2 ? boardTex : await bake(b.f, b.c, A4, reg, [0, cz, TB.x, hz], N, go, 8, b.ph); if (!t) return; const lit = (tex, extra, rep) => { const m = surfaceLit({ map: tex.A.texture, normalMap: gl ? tex.N.texture : null, ...extra }); return m; };
  const top = lit(t, { metalness: fin.metal, clearcoat: fin.coat, clearcoatRoughness: .07, sheen: fin.sheen, sheenRoughness: .6, sheenColor: new THREE.Color(b.c[0]).lerp(new THREE.Color('#fff'), .25), envMapIntensity: fin.nap ? .45 : fin.metal ? .6 : .34 }); top.kRef.value = L.mirror ? fin.refl : 0; top.kGlow.value = fin.glow || 0; top.kLit.value = LIGHT[id] || 1; top.normalScale.set(1, 1);
  const parts = [], shape = new THREE.Shape(), { x, z0, z1, R } = TB; shape.moveTo(-x + R, -z0); shape.lineTo(x - R, -z0); shape.absarc(x - R, -z0 - R, R, PI / 2, 0, true); shape.lineTo(x, -z1 + R); shape.absarc(x - R, -z1 + R, R, 0, -PI / 2, true); shape.lineTo(-x + R, -z1); shape.absarc(-x + R, -z1 + R, R, -PI / 2, -PI, true); shape.lineTo(-x, -z0 - R); shape.absarc(-x + R, -z0 - R, R, PI, PI / 2, true);
  const g = new THREE.ShapeGeometry(shape, 24); g.rotateX(-PI / 2); const P = g.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = (P.getX(i) - reg[0]) / reg[2] + .5; uv[i * 2 + 1] = (P.getZ(i) - reg[1]) / reg[3] + .5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const topMesh = new THREE.Mesh(g, top); topMesh.receiveShadow = true; parts.push(topMesh);
  const ring = (profile, mat, uvScale, flatUV) => { const m = new THREE.Mesh(sweep(profile, uvScale, flatUV), mat); m.castShadow = m.receiveShadow = true; parts.push(m); }, [kind, r1, r2] = b.fr;
  if (kind === 'b') { const e = top.clone(); const m2 = surfaceLit({ map: t.A.texture, normalMap: gl ? t.N.texture : null, metalness: fin.metal, clearcoat: fin.coat, clearcoatRoughness: .1 }); m2.kGlow.value = fin.glow || 0; m2.kLit.value = LIGHT[id] || 1; e.dispose(); ring(PROFILE.edge, m2, reg, true); }
  else if (kind === 'p') { const lea = await railSurface('leather', [r1, r1, '#0a0605', r1], [4.6, 0, 0, 1]), wd = await railSurface('wood', [r2, r2, '#000000', '#000000'], [0, .4, .8, 21]); ring(PROFILE.trim, lit(wd, { clearcoat: .6, clearcoatRoughness: .12 }), 22); ring(PROFILE.pad, lit(lea, { clearcoat: .18, clearcoatRoughness: .4, envMapIntensity: .8 }), 22);
    const st = rim(), n = []; let L = 0, next = 0; for (let i = 0; i < st.length; i++) { const p = st[i], q = st[(i + 1) % st.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); while (next < L + l) { const f = (next - L) / Math.max(l, 1e-6); n.push([lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f), lerp(p[3], q[3], f)]); next += .74; } L += l; }
    const sg = new THREE.CapsuleGeometry(.052, .36, 2, 6), sm = new THREE.InstancedMesh(sg, spreads(new THREE.MeshStandardMaterial({ color: new THREE.Color(r1).lerp(new THREE.Color('#e8d9bc'), .72), roughness: .8 })), n.length * 2), M1 = new THREE.Matrix4(); n.forEach((p, i) => [[1.66, 2.0], [6.28, 2.3]].forEach(([o, y], k) => { M1.makeRotationFromEuler(new THREE.Euler(PI / 2, 0, Math.atan2(p[2], p[3]), 'XYZ')); const d = V(-p[3], 0, p[2]); M1.compose(V(p[0] + p[2] * o, y, p[1] + p[3] * o), new THREE.Quaternion().setFromUnitVectors(AY, d), V(1, 1, 1)); sm.setMatrixAt(i * 2 + k, M1); })); sm.receiveShadow = true; parts.push(sm); }
  else if (kind === 'w') ring(PROFILE.wood, lit(await railSurface('wood', [r1, r2, '#000000', '#000000'].slice(0, 2).reverse().concat(['#000000', '#000000']), [0, .42, .7, 23]), { clearcoat: .5, clearcoatRoughness: .14 }), 22);
  else ring(PROFILE.metal, lit(await railSurface('metal', [r1, r1, r2, '#ffffff'], [0, 0, .3, 1]), { metalness: 1 }), 22);
  if (!go()) { if (!keep2) { t.A.dispose(); t.N.dispose(); } return; } baked = { key, t }; if (spreadEnd) spreadEnd(); const olds = [...table.children], was = keep2 ? null : boardTex, mirror = kMirror; table.add(...parts); boardTex = t; kMirror = fin.refl;
  { const own = new THREE.Color(b.c[fin.glow ? 2 : 0]), hi = Math.max(own.r, own.g, own.b, .02), w = fin.glow ? .55 : .2; bounce.setRGB(1 - w + w * own.r / hi, 1 - w + w * own.g / hi, 1 - w + w * own.b / hi); }
  let over = false; const tidy = () => { if (over) return; over = true; if (spreadEnd === tidy) spreadEnd = null; for (const m of olds) { table.remove(m); m.geometry.dispose(); m.material.dispose(); } if (was) { was.A.dispose(); was.N.dispose(); } for (const m of parts) if (m.material.rv) m.material.rv.value.w = 0; kMirror = fin.refl; dirty = true; };
  if (show && !keep2 && started && !calm && olds.length && gl) { spreadEnd = tidy; kMirror = Math.max(mirror, fin.refl); const set2 = r => { for (const [l, w] of [[parts, 1], [olds, -1]]) for (const m of l) if (m.material.rv) m.material.rv.value.set(0, cz, r, w); }; set2(-3); slide(.9, .8); run(1050, u => { if (over) return; set2(-3 + 52 * Math.pow(u, 1.5)); dirty = true; if (u === 1) tidy(); }); } else tidy(); light.ctr.value.set(0, cz - 1); sun.target.position.set(0, 0, cz * .6); sun.position.set(-27, 62, -19 + cz * .6); sun.target.updateMatrixWorld(); dirty = true;
}

/* ---------- reflections: the cards seen from below the table, for polished surfaces ---------- */
let kMirror = 0, mirrorWas = 0; const mirrorCam = new THREE.PerspectiveCamera(), mirrorRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); mirrorU.tRef.value = mirrorRT.texture; const clearWas = new THREE.Color();
function renderMirror() {
  const s = renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(4, s.x >> 1), h = Math.max(4, s.y >> 1); if (mirrorRT.width !== w || mirrorRT.height !== h) mirrorRT.setSize(w, h);
  const f = V(0, 0, -1).applyQuaternion(camera.quaternion), u = V(0, 1, 0).applyQuaternion(camera.quaternion); f.y *= -1; u.y *= -1; mirrorCam.position.copy(camera.position); mirrorCam.position.y *= -1; mirrorCam.up.copy(u); mirrorCam.lookAt(mirrorCam.position.clone().add(f)); mirrorCam.updateMatrixWorld(); mirrorCam.projectionMatrix.copy(camera.projectionMatrix); mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirrorU.mRef.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  const hide = [table, scene.floor, ao, markSet, dim].map(o => [o, o.visible]); hide.forEach(q => q[0].visible = false); scene.background = null; renderer.getClearColor(clearWas); const al = renderer.getClearAlpha(); renderer.setClearColor(0, 0); mirrorU.tRef.value = null; renderer.setRenderTarget(mirrorRT); renderer.clear(); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null); mirrorU.tRef.value = mirrorRT.texture; renderer.setClearColor(clearWas, al); scene.background = BACKDROP; hide.forEach(q => q[0].visible = q[1]);
}

/* ---------- card geometry: a rounded sheet fine enough to bend ---------- */
function cardGeometry(nx, mid, arc) {
  const ys = [], hw = W / 2, hh = H / 2; for (let i = 0; i <= arc; i++) ys.push(-hh + CR - Math.cos((i / arc) * PI / 2) * CR); for (let i = 1; i < mid; i++) ys.push(lerp(-hh + CR, hh - CR, i / mid)); for (let i = 0; i <= arc; i++) ys.push(hh - CR + Math.sin((i / arc) * PI / 2) * CR);
  const half = y => { const d = Math.abs(y) - (hh - CR); return d <= 0 ? hw : hw - CR + Math.sqrt(Math.max(0, CR * CR - d * d)); }, make = (pos, nor, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  const sheet = side => { const pos = [], nor = [], uv = [], idx = []; for (const y of ys) for (let i = 0; i <= nx; i++) { const x = (i / nx * 2 - 1) * half(y); pos.push(x, y, side * T / 2); nor.push(0, 0, side); uv.push(side * x / W + .5, y / H + .5); } for (let r = 0; r < ys.length - 1; r++) for (let i = 0; i < nx; i++) { const a = r * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; side > 0 ? idx.push(a, b, d, a, d, c) : idx.push(a, d, b, a, c, d); } return make(pos, nor, uv, idx); };
  const rimP = [], pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= nx; i++) rimP.push([(i / nx * 2 - 1) * half(ys[0]), ys[0]]); for (let r = 1; r < ys.length; r++) rimP.push([half(ys[r]), ys[r]]); for (let i = nx - 1; i >= 0; i--) rimP.push([(i / nx * 2 - 1) * half(hh), hh]); for (let r = ys.length - 2; r > 0; r--) rimP.push([-half(ys[r]), ys[r]]);
  const n = rimP.length; rimP.forEach((p, i) => { const a = rimP[(i + n - 1) % n], b = rimP[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); for (const s of [1, -1]) { pos.push(p[0], p[1], s * T / 2); nor.push(ty / l, -tx / l, 0); uv.push(i * .37, s > 0 ? 1 : 0); } }); for (let i = 0; i < n; i++) { const a = i * 2, b = ((i + 1) % n) * 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  return { face: sheet(1), back: sheet(-1), edge: make(pos, nor, uv, idx) };
}
const FINE = cardGeometry(18, 26, 7), COARSE = cardGeometry(6, 10, 4);
/* each card carries its own two curvatures: aBX/aBY = (pivot, curl on the + side, curl on the - side) */
const BEND = `attribute vec3 aBX;attribute vec3 aBY;attribute float aTone;attribute float aNew;varying float vTone;varying float vNew;
void bendC(inout vec3 p,inout vec3 n){
 float s=p.y-aBY.x,k=s>0.?aBY.y:aBY.z;
 if(abs(k)>1e-5){float a=k*s,q=1./k-p.z,S=sin(a),C=cos(a);p.y=aBY.x+S*q;p.z=1./k-C*q;n=vec3(n.x,n.y*C-n.z*S,n.y*S+n.z*C);}
 s=p.x-aBX.x;k=s>0.?aBX.y:aBX.z;
 if(abs(k)>1e-5){float a=k*s,q=1./k-p.z,S=sin(a),C=cos(a);p.x=aBX.x+S*q;p.z=1./k-C*q;n=vec3(n.x*C-n.z*S,n.y,n.x*S+n.z*C);}
}`;
function bendable(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 bp=vec3(position);bendC(bp,objectNormal);')
      .replace('#include <begin_vertex>', m.isMeshDepthMaterial ? 'vTone=1.;vNew=1.;vec3 transformed=vec3(position);vec3 bn=vec3(0.,0.,1.);bendC(transformed,bn);' : 'vTone=aTone;vNew=aNew;vec3 transformed=bp;');
    if (!m.isMeshDepthMaterial) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTone;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vTone;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,metalnessFactor);');
    if (m.fades) {
      Object.assign(s.uniforms, fade.u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNew;uniform sampler2D tOld;uniform sampler2D tOldM;uniform float kOld;float wNew=1.;float wEdge=0.;')
        .replace('#include <map_fragment>', `#ifdef USE_MAP
 vec4 sampledDiffuseColor=texture2D(map,vMapUv);
 if(kOld>.5){float d=(vMapUv.x+(1.-vMapUv.y)*1.4)/2.4;wNew=clamp((vNew*1.34-d)/.34,0.,1.);wNew=wNew*wNew*(3.-2.*wNew);sampledDiffuseColor=mix(texture2D(tOld,vMapUv),sampledDiffuseColor,wNew);wEdge=wNew*(1.-wNew)*4.;}
 diffuseColor*=sampledDiffuseColor;
#endif`).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n#ifdef USE_MAP\n if(kOld>.5)metalnessFactor=mix(texture2D(tOldM,vMapUv).b,metalnessFactor,wNew);\n#endif').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.8,.45)*wEdge*.45;');
    }
  };
  m.customProgramCacheKey = () => m.isMeshDepthMaterial ? 'bd' : m.fades ? 'bk' : 'bm'; return m;
}
/* while a card back changes, the old one stays underneath */
const fade = { u: { tOld: { value: null }, tOldM: { value: null }, kOld: { value: 0 } }, old: null }, backOf = m => { m.fades = true; return bendable(m); };
function linen() {
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n), h = (i, j) => { const a = i / n * 4 * PI, b = j / n * 4 * PI; return Math.pow(Math.abs(Math.sin(a / 2) * Math.sin(b / 2)), .6); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const gx = h(i + 1, j) - h(i - 1, j), gy = h(i, j + 1) - h(i, j - 1), k = 2.2, l = Math.hypot(gx * k, gy * k, 1), o = (j * n + i) * 4; d.data[o] = (-gx * k / l * .5 + .5) * 255; d.data[o + 1] = (gy * k / l * .5 + .5) * 255; d.data[o + 2] = (1 / l * .5 + .5) * 255; d.data[o + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(54, 76); t.anisotropy = aniso; return t;
}
const weave = linen();
const edgeTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 32; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#8d877c'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.7, '#ffffff'); g.addColorStop(1, '#8d877c'); x.fillStyle = g; x.fillRect(0, 0, 4, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
function texture(cv, free, raw) { const t = new THREE.CanvasTexture(cv); if (!raw) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; if (gone) return t; renderer.initTexture(t); if (free) { cv.width = cv.height = 1; } return t; }

/* ---------- cards: one draw call per design, however many decks are out ---------- */
const faceH = () => touch ? Math.min(704, L.face) : L.face;
const paper = () => ({ roughness: .62, envMapIntensity: .34, clearcoat: .32, clearcoatRoughness: .34, clearcoatNormalMap: weave, clearcoatNormalScale: new THREE.Vector2(.1, .1), normalMap: weave, normalScale: new THREE.Vector2(.06, .06) });
const mats = { face: [...Array(54)].map(() => bendable(new THREE.MeshPhysicalMaterial(paper()))), back: backOf(new THREE.MeshPhysicalMaterial(paper())), edge: bendable(new THREE.MeshStandardMaterial({ map: edgeTex, roughness: .85 })), depth: bendable(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })) };
let cards = [], deck = [], loose = [], shoe = [], mode = 'deck', showing = false, riffles = 0, washed = false, slot = 0, dealt = null, note = '';
const pose0 = () => ({ p: V(0, 0, 0), q: DOWN.clone(), bx: [0, 0, 0], by: [0, 0, 0], ao: [0, 1] });
const copy = a => ({ p: a.p.clone(), q: a.q.clone(), bx: [...a.bx], by: [...a.by], ao: [...a.ao] });

/* contact shading under each resting card, one draw call */
const aoGeo = new THREE.PlaneGeometry(W + 4, H + 4), aoAttr = new THREE.InstancedBufferAttribute(new Float32Array(1080 * 2), 2), glowAttr = new THREE.InstancedBufferAttribute(new Float32Array(1080 * 4), 4), pulse = { value: 1 }; aoGeo.setAttribute('ao', aoAttr); aoGeo.setAttribute('glow', glowAttr);
const ao = new THREE.InstancedMesh(aoGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { pulse },
  vertexShader: 'attribute vec2 ao;attribute vec4 glow;varying vec2 vP;varying vec2 vA;varying vec4 vG;void main(){vP=position.xy;vA=ao;vG=glow;vec4 e=viewMatrix*instanceMatrix*vec4(position,1.);e.z+=.013*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*e;if(ao.x<.004&&glow.a<.004)gl_Position=vec4(9.,9.,9.,1.);}',
  fragmentShader: `varying vec2 vP;varying vec2 vA;varying vec4 vG;uniform float pulse;void main(){vec2 q=abs(vP)-vec2(${(W / 2 - CR).toFixed(3)},${(H / 2 - CR).toFixed(3)});float d=length(max(q,0.))+min(max(q.x,q.y),0.)-${CR.toFixed(2)};float a=clamp(1.-d/vA.y,0.,1.),b=clamp(1.-d/1.05,0.,1.),g=vG.a*pulse*max(b*b,step(d,.2))*smoothstep(-.5,-.2,d);gl_FragColor=vec4(vG.rgb*g,g+vA.x*a*a*(1.-g)*smoothstep(-.42,-.1,d));}`
}), 1080); ao.frustumCulled = false; ao.material.side = THREE.DoubleSide; scene.add(ao);
const M = new THREE.Matrix4(), M0 = new THREE.Matrix4().makeScale(0, 0, 0), ONE = V(1, 1, 1), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);

const inst = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
function pool(base, mat, n, like) {
  const g = new THREE.BufferGeometry(); g.setIndex(base.index); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); const u = like || { m: inst(n, 16), bx: inst(n, 3), by: inst(n, 3), t: inst(n, 1), n: inst(n, 1) }; g.setAttribute('aNew', u.n); g.setAttribute('aBX', u.bx); g.setAttribute('aBY', u.by); g.setAttribute('aTone', u.t);
  const mesh = new THREE.InstancedMesh(g, mat, n); mesh.instanceMatrix = u.m; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = mat !== mats.edge; mesh.customDepthMaterial = mats.depth; mesh.u = u; return mesh;
}
const lens = { on: null, meshes: null }, pools = { D: 0, back: null, edge: null, face: [] };
function write(u, i, m, P, curl, tone, neu = 1) { if (u.n.array[i] !== neu) { u.n.setX(i, neu); u.n.needsUpdate = true; } m.toArray(u.m.array, i * 16); u.bx.setXYZ(i, P.bx[0], P.bx[1] + curl, P.bx[2] + curl); u.by.setXYZ(i, P.by[0], P.by[1] + curl, P.by[2] + curl); u.t.setX(i, tone); u.m.needsUpdate = u.bx.needsUpdate = u.by.needsUpdate = u.t.needsUpdate = true; }
/* make cards for D decks; the first deck is always uid 0..53 */
function stockCards(D) {
  const cap = [1, 2, 4, 8, 20].find(n => n >= D); if (pools.D !== cap) { for (const m of [pools.back, pools.edge, ...pools.face]) if (m) { scene.remove(m); m.dispose(); } const G = cap > 2 ? COARSE : FINE; pools.back = pool(G.back, mats.back, cap * 54); pools.edge = pool(G.edge, mats.edge, cap * 54, pools.back.u); pools.face = mats.face.map(m => pool(G.face, m, cap)); pools.D = cap; scene.add(pools.back, pools.edge, ...pools.face); }
  for (let uid = cards.length; uid < D * 54; uid++) { const g = Math.sqrt(-2 * Math.log(rnd(.001, 1))); cards[uid] = { uid, id: uid % 54, d: uid / 54 | 0, on: true, pose: pose0(), k: 0, h: 0, hot: false, tone: rnd(.93, 1), curl: 0, jit: [g * Math.cos(rnd(7)) * .022, g * Math.sin(rnd(7)) * .022, rnd(-.006, .006)] }; }
  for (const c of cards) if (c.uid >= D * 54) { c.on = false; } cards = cards.slice(0, cap * 54); ao.count = Math.min(1080, cap * 54); pools.back.count = pools.edge.count = cap * 54; for (let i = 0; i < cap * 54; i++) { M0.toArray(pools.back.u.m.array, i * 16); aoAttr.setXY(i, 0, 1); } pools.face.forEach(f => { for (let i = 0; i < cap; i++) M0.toArray(f.u.m.array, i * 16); f.u.m.needsUpdate = true; }); pools.back.u.m.needsUpdate = aoAttr.needsUpdate = true; cards.forEach(apply);
}
const GLOW = { sel: [1, .83, .3, .95], hint: [.62, 1, .74, .95], win: [1, .83, .3, 1], gold: [1, .83, .3, .8], ok: [1, .95, .8, .42], lit: [1, .83, .3, .95] };
function put(c, pose) { if (!pose.bx) { pose.bx = [0, 0, 0]; pose.by = [0, 0, 0]; } c.pose = pose; apply(c); }
/* forget which face a card shows, and free that face's place in its pool */
function clearFace(c) { M0.toArray(pools.face[c.id].u.m.array, c.d * 16); pools.face[c.id].u.m.needsUpdate = true; }
function apply(c) {
  const P = c.pose, sc = c.sc || 1, pos = tmp2.copy(P.p); if (c.h > .001) { if (stage.on) { if (c.way) pos.add(tmp.set(0, c.h * .9 * sc, 0).applyQuaternion(P.q)); else pos.y += c.h * .4 * sc; } else { tmp.set(0, c.h, 0).applyQuaternion(P.q); pos.add(tmp); } } M.compose(pos, P.q, ONE.setScalar(sc)); const shown = c.on ? M : M0, here = lens.on === c ? M0 : shown;
  if (c.uid < pools.D * 54) { write(pools.back.u, c.uid, here, P, c.curl, c.tone * (c.dim || 1), c.neu ?? 1); if (c.id >= 0) write(pools.face[c.id].u, c.d, here, P, c.curl, c.dim || 1); } if (lens.on === c) for (const m of lens.meshes) write(m.u, 0, shown, P, 0, 1);
  tmp.copy(pos); tmp.y -= T * .46 * sc; M.compose(tmp, P.q, ONE); ONE.setScalar(1); if (c.uid < 1080) { const g = c.on && c.glow && GLOW[c.glow]; ao.setMatrixAt(c.uid, M); aoAttr.setXY(c.uid, c.on ? P.ao[0] * (1 - c.h) : 0, P.ao[1]); if (g || glowAttr.array[c.uid * 4 + 3]) { glowAttr.setXYZW(c.uid, ...(g || [0, 0, 0, 0])); glowAttr.needsUpdate = true; } ao.instanceMatrix.needsUpdate = aoAttr.needsUpdate = true; } dirty = true;
}

/* ---------- time ---------- */
const anims = new Set(); let now = 0, dirty = true;
function run(dur, fn, delay = 0) { return new Promise(r => anims.add({ t: now + delay * speed, dur: Math.max(1, dur * speed), fn, r })); }
function move(c, to, { delay = 0, dur = 420, arc = 0, ease = io, bend = 0, spin = 0, axis = AY } = {}) {
  const k = ++c.k; let f = null; c.to = to;
  return run(dur, u => {
    if (c.k !== k) return; if (!f) f = copy(c.pose); if (u === 1) c.to = null;
    const e = ease(u), s = Math.sin(PI * u), P = c.pose; P.p.lerpVectors(f.p, to.p, e); P.p.y += arc * s; P.q.slerpQuaternions(f.q, to.q, e);
    if (spin) P.q.premultiply(Q(axis, spin * 2 * PI * (1 - out(u))));
    for (let i = 0; i < 3; i++) { P.bx[i] = lerp(f.bx[i], to.bx[i], e) + (i ? bend * s : 0); P.by[i] = lerp(f.by[i], to.by[i], e); }
    const a = u < .5 ? f.ao : to.ao, lift = arc > .2 || spin ? Math.abs(2 * u - 1) : 1; P.ao[0] = (arc > .2 || spin ? a[0] : lerp(f.ao[0], to.ao[0], e)) * lift * lift; P.ao[1] = lerp(f.ao[1], to.ao[1], e); apply(c);
  }, delay);
}

/* ---------- sound: short bursts of filtered noise, no recordings ---------- */
let AC = null, noise = null, master = null;
function wake() { if (!set.sound) return; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd(-1, 1); master = AC.createGain(); master.gain.value = .55; master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume().catch(() => { }); } catch (e) { AC = null; } }
function burst(freq, q, len, vol, type = 'bandpass', at = 0, sweep = 1) {
  if (!AC || !set.sound || AC.state !== 'running') return; const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * sweep, t + len); f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.002, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(master); s.start(t, rnd(.7), len + .02);
}
/* a bell: a tone with a few overtones that dies away */
function tone(f, len = .5, vol = .2, at = 0, type = 'sine') { if (!AC || !set.sound || AC.state !== 'running') return; const t = AC.currentTime + at; for (const [k, v] of type === 'sine' ? [[1, 1], [2.01, .42], [3.02, .2], [5.4, .07]] : [[1, 1]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len / Math.sqrt(k)); o.connect(g).connect(master); o.start(t); o.stop(t + len + .02); } }
const flick = (v = 1) => { burst(rnd(2600, 4200), 1.1, rnd(.02, .035), .5 * v); burst(rnd(500, 800), 1, .03, .3 * v); };
const slide = (len = .25, v = 1) => burst(rnd(3200, 4200), .6, len, .16 * v, 'bandpass', 0, .55);
const thud = (v = 1) => { burst(260, .7, .09, 1.1 * v, 'lowpass'); burst(1800, .8, .03, .3 * v); };

/* ---------- where things go ---------- */
let VW = 21, VD = 12.5, home = V(0, 0, 0);
const ry = (a, x, y, z) => V(x, y, z).applyAxisAngle(AY, a);
const flat = (x, z, y, yaw, up, s = .42, w = .7) => ({ p: V(x, y + T / 2, z), q: Q(AY, yaw).multiply(up ? UP : DOWN), bx: [0, 0, 0], by: [0, 0, 0], ao: [s, w] });
const PK = () => set.jokers ? 54 : 52, SHOE = 260;
/* spare decks wait in tall stacks at the back of the table */
function shoePose(c, i) { const P = Math.ceil(shoe.length / SHOE), p = i / SHOE | 0; return flat((p - (P - 1) / 2) * 7.1 + c.jit[0], TB.z0 + 5.4 + c.jit[1], i % SHOE * GAP, c.jit[2], false, i % SHOE ? 0 : .6, 1.6); }
const restPose = (c, i, n) => set.decks > 1 && i < n - PK() ? shoePose(c, i) : inDeck(c, set.decks > 1 ? i - (n - PK()) : i);
function split(full) { const n = set.decks > 1 ? Math.max(0, full.length - PK()) : 0; shoe = full.slice(0, n); deck = full.slice(n); }
function takeAll() { if (!shoe.length) return; deck = [...shoe, ...deck]; shoe = []; setPlay(); }
const inDeck = (c, i) => flat(home.x + c.jit[0], home.z + c.jit[1], i * GAP, c.jit[2], false, i ? 0 : .62, 1.5);
const isUp = c => tmp.set(0, 0, 1).applyQuaternion(c.pose.q).y > 0;

const rib = { dx: .6, S: 30, R: 74, z: -5.5, th: .05 };
function ribSetup(n) { rib.dx = Math.min(.66, (2 * VW - W - 1.5) / Math.max(1, n - 1)); rib.S = (n - 1) * rib.dx; rib.R = VW > 15 ? 74 : 44; rib.z = VW > 15 ? -5 : -6; rib.th = Math.asin(Math.min(.5, GAP / rib.dx)); }
function ribPose(s, phi, lift = 0) {
  const a = s / rib.R, ox = rib.R * Math.sin(a), oz = rib.z + rib.R * (1 - Math.cos(a)), slip = -.3 * W * Math.cos(phi);
  const d = ry(-a, slip + W / 2 * Math.cos(phi), 0, 0), sn = Math.sin(phi);
  return { p: V(ox + d.x, W / 2 * sn + T / 2 + lift, oz + d.z), q: Q(AY, -a).multiply(Q(AZ, phi + PI)).multiply(UP), bx: [0, sn * .035, sn * .035], by: [0, 0, 0], ao: [.5 * (1 - sn * .9), .34] };
}
/* cards held up to be looked at lean towards the camera above */
const fan = { beta: 0 }, FACING = -1.4;
function fanPose(k, n, spread, beta) {
  const A = (VW > 15 ? 2.95 : 2.75) * spread, psi = (k / Math.max(1, n - 1) - .5) * A, r = 5.5, plane = Q(AX, FACING).multiply(Q(AY, beta));
  const off = V(Math.sin(psi) * r, Math.cos(psi) * r, (k - n / 2) * GAP).applyQuaternion(plane);
  return { p: V(0, 4.2, 3.6).add(off), q: plane.multiply(Q(AZ, -psi)), bx: [0, 0, 0], by: [0, 0, 0], ao: [0, .5] };
}
/* end-to-end packets for the riffle: side -1/1, d = centre offset, K = curl, k = bridge arch */
const Y90 = Q(AY, PI / 2).multiply(DOWN);
function packet(side, d, K, outer, inner, k) {
  if (k > .0005) { const a = k * side * d, amax = k * (d + H / 2), R = 1 / k + outer; return { p: V(R * Math.sin(a), R * Math.cos(a) - Math.cos(amax) / k + T / 2, home.z), q: Q(AZ, -a).multiply(Y90), bx: [0, 0, 0], by: [0, k, k], ao: [0, 1] }; }
  const b = -side * Math.asin(clamp((inner - outer) / H, -.5, .5));
  return { p: V(side * d, (outer + inner) / 2 + T / 2, home.z), q: Q(AZ, b).multiply(Y90), bx: [0, 0, 0], by: side > 0 ? [-1.6, -K, 0] : [1.6, 0, -K], ao: [outer < .001 ? .5 : 0, 1.3] };
}
/* how high a card must rest to clear what is already under it */
function restHeight(x, z, yaw, self, skip) {
  const corners = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => { const px = u * W / 2, pz = v * H / 2; return [x + px * c + pz * s, z - px * s + pz * c]; }); };
  const A = corners(x, z, yaw); let y = 0;
  for (const c of cards) {
    if (!c || !c.on || c === self || skip && skip.includes(c)) continue; const p = c.pose.p; if (p.y > 3 || Math.hypot(p.x - x, p.z - z) > 10.95) continue;
    tmp.set(0, 1, 0).applyQuaternion(c.pose.q); const a2 = Math.atan2(-tmp.x, -tmp.z), B = corners(p.x, p.z, a2); let hit = true;
    for (const t of [yaw, yaw + PI / 2, a2, a2 + PI / 2]) { const ux = Math.cos(t), uz = -Math.sin(t), pr = P => { const q = P.map(v => v[0] * ux + v[1] * uz); return [Math.min(...q), Math.max(...q)]; }, [a, b] = pr(A), [e, f] = pr(B); if (b < e || f < a) { hit = false; break; } }
    if (hit) y = Math.max(y, p.y + T / 2 + .001);
  }
  return y;
}
function nextSlot() {
  const cols = Math.max(1, Math.floor((2 * VW + .5) / (W + .5))), k = slot++, r = Math.floor(k / cols) % 4, col = k % cols, mid = (cols - 1) / 2, order = [...Array(cols).keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
  return [(order[col] - mid) * (W + .5) + r * .7, (VW > 15 ? 8.3 : 12) + r * 1.3, rnd(-.03, .03)];
}

/* ---------- moves ---------- */
const all = (list, f) => Promise.all(list.map(f)), inOrder = () => [...shoe, ...deck].every((c, i, a) => !i || c.uid < a[i - 1].uid);
function say() {
  const t = loose.length, k = riffles === 1 ? 'iffled once' : `iffled ${riffles} times`, mixed = riffles >= 7 || washed, b = inOrder() ? 'New deck order' : washed ? 'Fully mixed' + (riffles ? `, then r${k}` : '') : riffles ? 'R' + k : 'Order changed';
  $('status').textContent = note || `${deck.length} in ${shoe.length ? 'hand' : 'the deck'}${t ? `, ${t} on the table` : ''}${shoe.length ? `, ${shoe.length} waiting` : ''}. ${b}${mixed && !washed && !shoe.length && !inOrder() ? ', well mixed.' : '.'}`;
}
async function gather(fast) {
  note = ''; dealt = null; if (insp) await closeLens();
  endGames();
  const pk = PK(); if (mode === 'deck' && !loose.length && home.x === 0 && home.z === 0 && (set.decks < 2 || deck.length === pk)) return;
  const was = mode; home.set(0, 0, 0); loose.sort((a, b) => a.pose.p.y - b.pose.p.y); split([...shoe, ...deck, ...loose]); loose = []; slot = 0; mode = 'deck'; showing = false; setPlay(); say();
  const n = deck.length + shoe.length, step = Math.min(fast ? 3 : 7, 460 / n); slide(.4); let last = 0;
  await all([...shoe, ...deck], (c, i) => { c.hot = false; const parked = i < shoe.length, P = parked ? shoePose(c, i) : inDeck(c, i - shoe.length), far = c.pose.p.distanceTo(P.p); if (far < .3 && !isUp(c)) { if (parked) { put(c, P); return; } return move(c, P, { dur: 200 }); } const turn = isUp(c) || was === 'fan' || c.pose.p.y > 3; return move(c, P, { delay: i * step, dur: turn ? 460 : 380, arc: turn ? 3.6 : .5 + Math.min(i, 60) * .01, bend: turn ? .03 : 0 }).then(() => { if (now - last > 45) { last = now; flick(.35); } }); });
  thud(.5);
}
async function swapPacket() { await gather(); if (!shoe.length) return; split([...deck, ...shoe]); slide(.5); const n = shoe.length; await all([...shoe, ...deck], (c, i) => { const P = i < n ? shoePose(c, i) : inDeck(c, i - n), far = c.pose.p.distanceTo(P.p); return move(c, P, { delay: far > 4 ? 90 + (i % 54) * 3 : 0, dur: far > 4 ? 520 : 300, arc: far > 4 ? 4 : 0 }); }); thud(.7); riffles = 0; note = `The next ${deck.length} cards from the stacks.`; say(); }
async function riffle() {
  await gather(true); const n = deck.length; let cut = 0; for (let i = 0; i < n; i++) cut += Math.random() < .5; cut = clamp(cut, n * .36 | 0, n * .64 | 0);
  const L = deck.slice(0, n - cut), Rt = deck.slice(n - cut), merged = []; let a = 0, b = 0;
  /* Gilbert-Shannon-Reeds: the next card falls from a packet in proportion to its size */
  while (a < L.length || b < Rt.length) { const left = Math.random() * (L.length - a + Rt.length - b) < L.length - a; const c = left ? L[a] : Rt[b]; c.r = { side: left ? -1 : 1, j: left ? a++ : b++, m: merged.length }; merged.push(c); }
  const D0 = H / 2 - .75, all = merged; slide(.3);
  await Promise.all(all.map(c => move(c, packet(c.r.side, D0 + 1.5, 0, c.r.j * GAP, c.r.j * GAP, 0), { dur: 420, arc: c.r.side > 0 ? 1.6 : .12 })));
  const step = 20, t0 = 260, total = t0 + n * step + 140; let heard = 0; for (const c of all) c.r.t = t0 + c.r.m * step + rnd(8);
  await run(total, u => {
    const t = u * total, open = smooth(0, t0, t), d = D0 + 1.5 * (1 - open);
    for (const c of all) { const { side, j, m } = c.r, f = clamp((t - c.r.t) / 105, 0, 1), e = f * f; put(c, packet(side, d, .15 * open * (1 - e), j * GAP, lerp(j, m, e) * GAP, 0)); }
    while (heard < n && t > all[heard].r.t + 70) { flick(rnd(.35, .7)); heard++; }
  });
  /* arch the interlaced halves, then let the bridge fall */
  heard = 0; const T2 = 980;
  await run(T2, u => {
    const arch = smooth(0, .36, u);
    for (const c of all) { const { side, j, m } = c.r, q = .4 + .3 * m / n, f = smooth(q, q + .27, u), k = .155 * arch * (1 - f), d = lerp(D0 - .9 * arch, 0, f), o = lerp(j, m, smooth(0, .12, u)) * GAP; put(c, packet(side, d, 0, k > .0005 ? m * GAP : o, m * GAP, k)); }
    while (heard < n && u > .5 + .3 * heard / n) { if (heard % 2) flick(.3); heard++; }
  });
  deck = merged; riffles++; say(); thud(.7);
  await Promise.all(deck.map((c, i) => move(c, inDeck(c, i), { dur: 330 })));
}
async function cutDeck() {
  await gather(); const n = deck.length, k = Math.round(clamp(n / 2 + rnd(-9, 9), 5, n - 5)), top = deck.slice(n - k), low = deck.slice(0, n - k), x = 8.2;
  slide(.3); await Promise.all(top.map((c, i) => { const P = inDeck(c, i); P.p.x += x; return move(c, P, { dur: 480, arc: 3.2 }); })); thud(.7);
  deck = [...top, ...low]; slide(.3); await Promise.all(low.map((c, i) => { const P = inDeck(c, i + k); P.p.x += x; return move(c, P, { dur: 500, arc: 2.8 }); })); thud(.9);
  await Promise.all(deck.map((c, i) => move(c, inDeck(c, i), { dur: 330 }))); note = `Cut ${k} cards from the top.`; say();
}
async function ribbon() {
  if (mode === 'ribbon' && !loose.length) return turnOver(); await gather(); const n = deck.length; ribSetup(n); deck.forEach((c, i) => c.s = rib.S / 2 - i * rib.dx);
  await Promise.all(deck.map((c, i) => move(c, ribPose(rib.S / 2, rib.th, i * GAP), { dur: 380, arc: .4 }))); mode = 'ribbon'; showing = false; slide(.8, 1.5); let heard = 0;
  await run(880, u => { const head = rib.S / 2 - io(u) * rib.S, k = (rib.S / 2 - head) / rib.dx; deck.forEach((c, i) => put(c, ribPose(Math.max(c.s, head), rib.th, Math.max(0, i - k) * GAP))); while (heard < k) { if (heard++ % 3 === 0) flick(.22); } }); say();
}
async function turnOver() {
  if (insp) return flipLens(); if (house) return topple(); if (kl || py) return; endGames(); note = '';
  if (mode === 'ribbon' && deck.length) {
    const up = !showing, n = deck.length, st = 21, d = 560, total = st * n + d; showing = up; let heard = 0; const list = up ? [...deck].reverse() : [...deck];
    await run(total, u => { const t = u * total; list.forEach((c, i) => { const e = smooth(0, 1, (t - i * st) / d), a = lerp(rib.th, PI - rib.th, up ? e : 1 - e); put(c, ribPose(c.s, a)); }); while (heard < n && t > heard * st + d * .8) { if (heard++ % 2) flick(.32); } });
  } else if (mode === 'fan' && deck.length) { const a = fan.beta, b = showing ? PI : 0; showing = !showing; slide(.3); await run(620, u => { fan.beta = lerp(a, b, io(u)); deck.forEach(c => put(c, fanOf(c, 1, fan.beta))); }); }
  else if (LAID[mode] && deck.length) {
    const n = deck.length, st = 16, d = 520, total = st * n + d, a = showing ? 0 : 1, list = [...deck].sort((p, q) => mode === 'rows' ? q.L.j - p.L.j : q.L.k - p.L.k); showing = !showing; let heard = 0;
    await run(total, u => { const t = u * total; list.forEach((c, i) => { const e = lerp(a, 1 - a, smooth(0, 1, (t - i * st) / d)); put(c, lean(c.L, -lerp(c.L.th, PI - c.L.th, e))); }); while (heard < n && t > heard * st + d * .8) { if (heard++ % 2) flick(.3); } });
  } else if (loose.length) {
    const down = loose.some(c => !isUp(c)), list = loose.filter(c => isUp(c) !== down); list.sort((a, b) => a.pose.p.x - b.pose.p.x);
    await Promise.all(list.map((c, i) => flip(c, i * Math.min(60, 900 / list.length)))); if (dealt && down) { showdown(); setPlay([['Deal again', deal, 1]]); }
  } else return ribbon().then(turnOver);
  say();
}
function flip(c, delay = 0) { const P = copy(c.pose), up = !isUp(c); const y = P.p.y; tmp.set(0, 1, 0).applyQuaternion(P.q); const yaw = Math.atan2(-tmp.x, -tmp.z), to = flat(P.p.x, P.p.z, y - T / 2, yaw, up); return move(c, to, { delay, dur: 430, arc: 3.5, bend: .035 }).then(() => flick(.7)); }
async function fanOut() {
  if (mode === 'fan' && !loose.length) return turnOver(); await gather(); const n = deck.length; deck.forEach((c, i) => { c.f = n - 1 - i; c.fn = n; c.wing = 0; }); fan.beta = 0; slide(.35);
  await Promise.all(deck.map(c => move(c, fanPose(c.f, n, 0, 0), { dur: 560, arc: 1.5 }))); mode = 'fan'; showing = true; slide(.6, 1.6); let h = 0;
  await run(760, u => { deck.forEach(c => put(c, fanPose(c.f, n, io(u), 0))); while (h < io(u) * 26) { h++; flick(.2); } }); say();
}
async function spring() {
  await gather(); const n = deck.length, X = VW * .52, from = i => { const o = V(0, 0, i * -GAP).applyAxisAngle(AZ, -1.05); return { p: V(-X, 8, 4).add(o), q: Q(AZ, -1.05).multiply(DOWN), bx: [0, 0, 0], by: [0, .1, .1], ao: [0, 1] }; };
  await Promise.all(deck.map((c, i) => { const P = from(0); P.p.y += i * GAP * .5; P.p.x += i * GAP * .87; return move(c, P, { dur: 480 }); })); let t = 0;
  await Promise.all(deck.map((c, i) => { const A = copy(c.pose), B = inDeck(c, i); B.p.x += X; if (i) B.ao[0] = 0; const k = ++c.k; return run(560, u => { if (c.k !== k) return; const P = c.pose, v = 1 - u; P.p.set(v * v * A.p.x + 2 * u * v * X * .25 + u * u * B.p.x, v * v * A.p.y + 2 * u * v * 14 + u * u * B.p.y, lerp(A.p.z, B.p.z, u)); P.q.slerpQuaternions(A.q, B.q, smooth(.1, .95, u)); const b = .1 * (1 - u * u); P.by = [0, b, b]; P.ao = [u > .96 ? B.ao[0] : 0, 1.5]; apply(c); }, i * 27).then(() => flick(.5)); }));
  slide(.3); await Promise.all(deck.map((c, i) => move(c, inDeck(c, i), { dur: 420, arc: .3 }))); thud(.5);
}
async function wash() {
  await gather(); takeAll(); const n = deck.length, thin = Math.min(.012, 1.6 / n), X = VW * .74, Z = VD * .6, layer = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[layer[i], layer[j]] = [layer[j], layer[i]]; }
  const par = deck.map((c, i) => ({ c, a: rnd(7), b: rnd(7), w: rnd(1.6, 2.6) * (i & 1 ? 1 : -1), v: rnd(1.5, 2.6), y0: rnd(-.3, .3), y: rnd(-3.5, 3.5), h0: i * GAP, h: layer[i] * thin, f: copy(c.pose), r: Math.sqrt(rnd(.25, 1)) })); let h = 0;
  await run(3000, (u) => { const t = u * 3, g = smooth(0, .2, u), e = t - .5 * (1 - u); for (const q of par) { const P = flat(Math.sin(q.a + q.w * e) * X * q.r * g, Math.sin(q.b + q.v * e) * Z * q.r * g, q.h, (q.y0 + q.y * smooth(0, 1, u)) * g, false, .1 * Math.min(1, 60 / n), .5); const k = smooth(0, .14, u); if (k < 1) { const w = q.f.p; P.p.set(lerp(w.x, P.p.x, k), lerp(w.y, P.p.y, k), lerp(w.z, P.p.z, k)); } put(q.c, P); } if (t * 1000 > h * 130) { h++; slide(.2, 1.3); if (h % 2) flick(.35); } });
  for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[deck[i], deck[j]] = [deck[j], deck[i]]; }
  riffles = 0; washed = true; home.x = .01; await gather(); note = 'Washed. Every order is equally likely.'; say();
}
async function pickup() {
  await gather(); takeAll(); const n = deck.length, list = [...deck].reverse(), thin = Math.min(.012, 2 / n), lag = Math.min(13, 900 / n); deck = []; loose = list; slide(.3, 2); let last = 0;
  await Promise.all(list.map((c, i) => { const P = flat(rnd(-1, 1) * (VW - 3), rnd(-1, 1) * (VD - 1.5), i * thin, rnd(-PI, PI), Math.random() < .5, .22 * Math.min(1, 80 / n), .5); return move(c, P, { delay: i * lag, dur: rnd(900, 1400), arc: rnd(5, 15), ease: out, bend: rnd(-.08, .08), spin: rnd(-2, 2), axis: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize() }).then(() => { if (now - last > 30) { last = now; flick(rnd(.3, .8)); } }); }));
  note = `${n} pickup. Press Gather when you are ready to clean up.`; say();
}
async function deal() {
  await gather(); let hands = set.hands, each = set.each; each = Math.min(each, deck.length / hands | 0); const rx = VW < 15 ? 7.7 : VW - (hands > 2 ? 7 : 4), rz = VW > 15 ? 8.9 : 15, mine = Math.min(hands > 4 ? 2.6 : W + .35, (2 * VW - W - .5) / Math.max(1, each - 1)), groups = Array.from({ length: hands }, () => []), jobs = []; let k = 0;
  if (hands === 1) { home.set(0, 0, -4.6); await Promise.all(deck.map((c, i) => move(c, inDeck(c, i), { dur: 260 }))); }
  for (let r = 0; r < each; r++) for (let h = 0; h < hands; h++) {
    const c = deck.pop(); loose.push(c); groups[h].push(c); const a = h * 2 * PI / hands, gap = h ? 1.55 : mine, o = ry(a, (r - (each - 1) / 2) * gap, 0, 0);
    jobs.push(move(c, flat(rx * Math.sin(a) + o.x + rnd(-.1, .1), rz * Math.cos(a) + o.z - (hands > 2 ? 3.4 * Math.abs(Math.sin(a)) : 0) + rnd(-.1, .1), (h || mine < W) ? r * GAP : 0, a + rnd(-.02, .02), !h), { delay: k++ * 95, dur: 430, arc: h ? 1.1 : 3.4, ease: out, bend: h ? 0 : .03, spin: h ? .5 : 0 }).then(() => flick(.8)));
  }
  say(); await Promise.all(jobs); dealt = groups; if (each === 5) { const e = rate(groups[0]); if (e) note = `Your hand: ${e.name}.`; } if (hands > 1) setPlay([['Show all hands', turnOver, 1]]); say();
}
/* poker rating for five cards */
const KINDS = ['high card', 'a pair', 'two pair', 'three of a kind', 'a straight', 'a flush', 'a full house', 'four of a kind', 'a straight flush', 'five of a kind'];
function rate(h) {
  if (h.length !== 5 || h.some(c => c.id > 51)) return null; const v = h.map(c => (c.id % 13 + 12) % 13 + 2).sort((a, b) => b - a), n = {}; v.forEach(x => n[x] = (n[x] || 0) + 1); const g = Object.entries(n).map(([x, k]) => [k, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), fl = h.every(c => (c.id / 13 | 0) === (h[0].id / 13 | 0)); let st = g.length === 5 && v[0] - v[4] === 4 ? v[0] : 0; if (v.join() === '14,5,4,3,2') st = 5;
  const k = g[0][0] > 4 ? 9 : st && fl ? 8 : g[0][0] === 4 ? 7 : g[0][0] === 3 && g[1][0] === 2 ? 6 : fl ? 5 : st ? 4 : g[0][0] === 3 ? 3 : g[0][0] === 2 && g[1][0] === 2 ? 2 : g[0][0] === 2 ? 1 : 0; return { s: [k, ...(st ? [st] : g.map(x => x[1]))], name: k === 8 && st === 14 ? 'a royal flush' : KINDS[k] };
}
function showdown() {
  const e = dealt.map(rate); if (e.length < 2 || e.some(x => !x)) return; const cmp = (a, b) => { for (let i = 0; i < a.s.length; i++) if (a.s[i] !== b.s[i]) return (a.s[i] || 0) - (b.s[i] || 0); return 0; }; let b = 0; e.forEach((x, i) => { if (cmp(x, e[b]) > 0) b = i; }); const tie = e.filter(x => cmp(x, e[b]) === 0).length > 1;
  note = tie ? `Split pot: ${e[b].name}.` : b ? `Hand ${b + 1} wins with ${e[b].name}.` : `You win with ${e[b].name}.`;
}
async function newDeck() {
  await gather(); const many = set.decks > 1, pk = PK(); stockCards(set.decks); cards.forEach(c => { const on = c.d < set.decks && c.id < pk; if (on && !c.fresh) { c.fresh = true; put(c, inDeck(c, 50)); } if (c.on !== on) { c.on = on; if (on) put(c, inDeck(c, 50)); else apply(c); } });
  split(cards.filter(c => c.on).sort((a, b) => b.uid - a.uid)); riffles = 0; washed = false; setPlay(); slide(.3); if (many !== (TB.z0 < -24)) { fit(); } await all([...shoe, ...deck], (c, i) => move(c, restPose(c, i, shoe.length + deck.length), { delay: many ? i * Math.min(2, 500 / cards.length) : 0, dur: 360, arc: many ? 1.5 : 0 })); thud(.7); note = ''; say();
}
function draw(c) {
  const i = deck.indexOf(c); if (i < 0) return; if (mode === 'deck') c = deck[deck.length - 1]; deck.splice(deck.indexOf(c), 1); loose.push(c); c.hot = false; if (!deck.length) mode = 'deck'; note = ''; cam.ease = 260; cam.auto = 1;
  if (mode === 'deck' && home.z === 0 && slot === 0) { home.set(0, 0, -4.6); deck.forEach((d, n) => move(d, inDeck(d, n), { dur: 300 })); }
  const [x, z, yaw] = nextSlot(); say(); slide(.15); return move(c, flat(x, z, restHeight(x, z, yaw, c, mode === 'deck' ? deck : null), yaw, true), { dur: 520, arc: 4, ease: out, bend: .03 }).then(() => flick(.9));
}

/* ---------- eleven more moves ---------- */
let house = null, monte = null, weave8 = { run: 0, sig: '' };
const sig = () => deck.map(c => c.id).join();
/* a card lying flat but propped on its neighbour; phi runs from -th (face up) to -(PI - th) (face down) */
function lean(L, phi, lift = 0) { return { p: V(L.x, W / 2 * Math.abs(Math.sin(phi)) + T / 2 + (L.y || 0) + lift, L.z), q: Q(AY, L.yaw).multiply(Q(AZ, phi)).multiply(UP), bx: [0, 0, 0], by: [0, 0, 0], ao: [.45 * (1 - Math.abs(Math.sin(phi)) * .9), .34] }; }
function swing(P, pivot, q, off) { P.p.sub(pivot).applyQuaternion(q).add(pivot); if (off) P.p.add(off); P.q.premultiply(q); return P; }
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

async function overhand() {
  await gather(); const x = 4.3, src = [...deck], out2 = []; slide(.25);
  await all(src, (c, i) => { const P = inDeck(c, i); P.p.x -= x; P.p.y += 1.4; P.ao = [0, 1]; return move(c, P, { dur: 300 }); });
  const jobs = []; let d = 0;
  while (src.length) { const k = Math.min(src.length, 3 + Math.random() * 7 | 0), pack = src.splice(src.length - k, k), base = out2.length; out2.push(...pack); jobs.push(all(pack, (c, j) => { const P = inDeck(c, base + j); P.p.x += x + rnd(-.03, .03); return move(c, P, { delay: d, dur: 300, arc: 2.6, bend: .02 }); }).then(() => thud(.45))); d += 165; }
  await Promise.all(jobs); deck = out2; slide(.3); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 330 })); thud(.6); say();
}
async function faro() {
  await gather(); const n = deck.length, half = n >> 1, fresh = inOrder(), chain = fresh || (weave8.run && weave8.sig === sig());
  const merged = []; for (let j = 0; j < half; j++) { const a = deck[j], b = deck[half + j]; a.r = { side: -1, j, m: 2 * j }; b.r = { side: 1, j, m: 2 * j + 1 }; merged.push(a, b); } if (n & 1) { const c = deck[n - 1]; c.r = { side: 1, j: half, m: n - 1 }; merged.push(c); }
  slide(.3); await all(merged, c => move(c, packet(c.r.side, H / 2 + 1, 0, c.r.j * GAP, c.r.j * GAP, 0), { dur: 430, arc: c.r.side > 0 ? 1.6 : .12 }));
  /* the ends open out to double height, mesh one by one, then slide home */
  await run(420, u => { const e = smooth(0, 1, u); for (const c of merged) put(c, packet(c.r.side, H / 2 + 1 - .96 * e, 0, c.r.j * GAP, lerp(c.r.j, c.r.m, e) * GAP, 0)); }); let h = 0;
  await run(1500, u => { const e = u < .45 ? .16 * smooth(0, .45, u) : lerp(.16, 1, io((u - .45) / .55)); for (const c of merged) put(c, packet(c.r.side, (H / 2 + .04) * (1 - e), 0, lerp(c.r.j, c.r.m, smooth(0, .5, e)) * GAP, c.r.m * GAP, 0)); while (h < 26 && u > h / 26 * .45) { h++; flick(.28); } if (u > .45 && h === 26) { h++; slide(.5, 2); } });
  deck = merged; weave8 = { run: chain ? (fresh ? 1 : weave8.run + 1) : 0, sig: sig() }; thud(.7); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 330 }));
  note = n === 52 && weave8.run ? (inOrder() ? 'Eight perfect weaves, and the deck is back in new deck order.' : `Perfect weave ${weave8.run}. Eight in a row restore a new deck.`) : 'A perfect weave, every other card.'; say();
}
async function oneHand() {
  await gather(); const n = deck.length, k = Math.round(n / 2 + rnd(-3, 3)), low = deck.slice(0, k), top = deck.slice(k), m = top.length, Y0 = .5;
  await all(deck, (c, i) => { const P = inDeck(c, i); P.p.y += Y0; P.ao = [0, 1]; return move(c, P, { dur: 320 }); }); slide(.3); let click = false;
  await run(1750, u => {
    const a = 1.72 * (smooth(0, .25, u) - smooth(.58, .87, u)), rise = smooth(.2, .5, u), drop = smooth(.79, 1, u), sink = smooth(.3, .58, u), y = Y0 + k * GAP * (1 - sink), q = Q(AZ, -a), piv = V(W / 2, y, 0);
    top.forEach((c, j) => { const P = inDeck(c, j); P.p.y = y + T / 2 + j * GAP; P.ao = [0, 1]; put(c, swing(P, piv, q)); });
    low.forEach((c, j) => { const P = inDeck(c, j), t = .34 * Math.sin(PI * smooth(.2, .8, u)); P.p.y = Y0 + T / 2 + lerp(j, m + j, rise) * GAP + 6.9 * (rise - drop); P.ao = [0, 1]; put(c, swing(P, V(0, P.p.y, 0), Q(AZ, t))); });
    if (!click && u > .86) { click = true; thud(.8); }
  });
  deck = [...top, ...low]; await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 300 })); thud(.7); note = `One-hand cut at ${m} cards.`; say();
}
async function dribble() {
  await gather(); const n = deck.length, hold = i => ({ p: V(0, 7.4 + i * GAP, .5), q: Q(AX, .22).multiply(DOWN), bx: [0, 0, 0], by: [0, .05, .05], ao: [0, 1] });
  await all(deck, (c, i) => move(c, hold(i), { dur: 460 }));
  await all(deck, (c, i) => { const P = flat(rnd(-.55, .55), rnd(-.5, .7), i * GAP, rnd(-.1, .1), false, i ? 0 : .6, 1.4); return move(c, P, { delay: i * 31, dur: 340, ease: t => t * t, bend: rnd(-.02, .02) }).then(() => flick(rnd(.35, .7))); });
  await wait(160); slide(.25); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 300 })); thud(.6); say();
}
async function boomerang() {
  await gather(); const n = deck.length, k = 5, taken = deck.slice(n - k).reverse(), rest = deck.slice(0, n - k), A = VW * .66, B = VD * 1.02;
  await all(taken, (c, i) => { const y0 = (n - 1 - i) * GAP + T / 2, y1 = (n - k + i) * GAP + T / 2; c.k++; const key = c.k; let off = false;
    return run(1900, u => { if (c.k !== key) return; if (!off) { off = true; flick(.9); slide(.5, 1.2); } const t = 2 * PI * smooth(0, 1, lerp(u, u * u * (3 - 2 * u), .15)), s = Math.sin(PI * u);
      const spin = Q(AY, 2 * PI * 7 * u); put(c, { p: V(-A * Math.sin(t), lerp(y0, y1, u) + 4.6 * Math.pow(s, .8), B * (1 - Math.cos(t)) / 2), q: Q(AX, .3 * s).multiply(Q(AZ, .55 * Math.sin(t) * s)).multiply(spin).multiply(DOWN), bx: [0, .012 * s, .012 * s], by: [0, 0, 0], ao: [0, 1] }); }, i * 210).then(() => flick(.9)); });
  deck = [...rest, ...taken]; await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 180 })); thud(.4); note = 'Five cards out and back.'; say();
}
async function tornado() {
  await gather(); takeAll(); const n = deck.length, old = [...deck], mix = shuffled(deck), R = Math.min(11, VW - 3); old.forEach((c, i) => c.r = { f: (n - 1 - i) / n, s: copy(c.pose), i, to: 0, w: rnd(7), v: rnd(.8, 1.3) }); mix.forEach((c, i) => c.r.to = i); let h = 0;
  await run(4800, u => {
    const t = u * 4.8; for (const c of old) { const q = c.r, up = smooth(q.f * .2, q.f * .2 + .2, u), back = smooth(.64 + q.to / n * .2, .8 + q.to / n * .2, u), g = up * (1 - back), base = u < .5 ? copy(q.s) : restPose(c, q.to, n); base.ao = [0, 1];
      const a = q.f * 31 + t * 4.4 * (1.25 - .45 * q.f), r = 2.4 + q.f * (R - 2.4) + Math.sin(t * 2 + q.w) * .5, V1 = V(Math.sin(a) * r, .9 + q.f * 9.4 + Math.sin(t * 3 * q.v + q.w) * .7, 1.5 + Math.cos(a) * r * .8);
      base.p.lerp(V1, g); base.q.slerp(Q(AY, a + .6).multiply(Q(AX, .75 + .45 * Math.sin(t * 2.6 * q.v + q.w))).multiply(Q(AZ, .4)).multiply(DOWN), g); const b = .035 * g * Math.sin(t * 4 + q.w); base.bx = [0, b, b]; put(c, base); }
    if (t * 1000 > h * 150) { h++; slide(.3, 1.6); if (h % 3 === 0) flick(.4); }
  });
  split(mix); setPlay(); washed = true; riffles = 0; thud(.8); await all([...shoe, ...deck], (c, i) => move(c, restPose(c, i, n), { dur: 220 })); note = 'The wind mixed the deck.'; say();
}
const ring = { r: 7.4, z: .6, da: .12, rot: 0 };
function ringPose(k, phi, lift, n) { const a = k * ring.da + ring.rot; return { x: ring.r * Math.sin(a), z: ring.z - ring.r * Math.cos(a), yaw: -a, th: ring.th }; }
function ringSetup() { const n = deck.length; ring.r = VW > 15 ? 7.4 : 7; ring.da = 2 * PI / n; ring.th = Math.asin(GAP / (ring.r * ring.da)); deck.forEach((c, i) => c.L = { ...ringPose(n - 1 - i), k: n - 1 - i }); }
async function circle() {
  if (mode === 'circle' && !loose.length) return turnOver(); await gather(); const n = deck.length; ring.rot = -1.5; ringSetup(); const start = ringPose(0);
  await all(deck, c => move(c, lean(start, -ring.th, c.L.k * GAP), { dur: 560, arc: 3.6 })); mode = 'circle'; showing = true; slide(.9, 1.6); let h = 0;
  await run(1300, u => { const head = io(u) * n; deck.forEach(c => put(c, lean(ringPose(Math.min(c.L.k, head)), -ring.th, Math.max(0, c.L.k - head) * GAP))); while (h < head) if (h++ % 3 === 0) flick(.22); });
  slide(.6, 1.2); await run(1000, u => { ring.rot = -1.5 * (1 - io(u)); deck.forEach(c => put(c, lean(ringPose(c.L.k), -ring.th))); }); ringSetup(); say();
}
function rowSetup() { const seen = {}; const m = deck.some(c => c.id > 51) ? 14 : 13, dx = Math.min(W + .1, (2 * VW - W - .4) / (m - 1)), dz = VW > 15 ? 5.1 : 8.4, th = Math.asin(GAP / dx); deck.forEach(c => { const row = c.id > 51 ? c.id - 52 : c.id / 13 | 0, j = c.id > 51 ? 13 : c.id % 13; const dup = seen[c.id] = (seen[c.id] || 0) + 1; c.L = { x: (j - (m - 1) / 2) * dx, z: (row - 1.5) * dz + .6 + (dup - 1) * 1.1, y: row * .05 + (dup - 1) * .09, yaw: 0, th, j, k: row * 14 + j }; }); }
async function sortDeck() {
  if (mode === 'rows' && !loose.length) return turnOver(); await gather(); deck.sort((a, b) => b.id - a.id || b.uid - a.uid); rowSetup(); slide(.4); const list = [...deck].reverse();
  await all(list, (c, i) => move(c, lean(c.L, -c.L.th), { delay: i * 24, dur: 520, arc: 3.4, ease: out, bend: .03 }).then(() => flick(.45))); mode = 'rows'; showing = true; riffles = 0; washed = false; say();
}
/* card house: six tents and three floors, cards standing on their long edges */
const TILT = .3, HB = W * Math.sin(TILT), TH = W * Math.cos(TILT), FLOOR = TH + GAP * 2;
const PLAN = []; [[-2, 0, 2], [-1, 1], [0]].forEach((row, l) => { for (const x of row) PLAN.push([x, l, -1], [x, l, 1]); (l === 0 ? [-W / 2, W / 2] : l === 1 ? [0] : []).forEach(x => PLAN.push([x, l, 0])); });
function housePose(i) { const [x, l, s] = PLAN[i], y = l * FLOOR; if (!s) return { ...flat(x, 0, y + TH + GAP * .4, 0, false, 0, 1) }; return { p: V(x * HB + s * (HB / 2 + .02), y + TH / 2 + .01, 0), q: Q(AZ, -s * (PI / 2 - TILT)).multiply(UP), bx: [0, 0, 0], by: [0, 0, 0], ao: [0, 1] }; }
async function build() {
  await gather(); VW > 15 ? home.set(12.5, 0, 4) : home.set(0, 0, 10.8); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 360 })); const h = [], jobs = []; let d = 0;
  PLAN.forEach((p, i) => { const c = deck.pop(); loose.push(c); h.push(c); jobs.push(move(c, housePose(i), { delay: d, dur: 760, arc: 5 + p[1] * 1.5, ease: out }).then(() => flick(.6))); if (p[2] >= 0) d += 300; }); say(); await Promise.all(jobs); house = h; setPlay([['Knock it down', topple, 1]]); note = 'Tap the house to knock it down.'; say();
}
async function topple() {
  const h = house; if (!h) return; house = null; setPlay(); const lay = shuffled(h.map((c, i) => i)); slide(.5, 2); thud(1);
  await all(h, (c, i) => { const p = c.pose.p, up = Math.random() < .5; return move(c, flat(clamp(p.x * 1.5 + rnd(-5, 5), 3 - VW, VW - 3), rnd(-9, 1.4), lay[i] * .014, rnd(-1.4, 1.4), up, .25, .5), { delay: rnd(160) + (18 - p.y) * 9, dur: 420 + p.y * 26, ease: t => t * t, spin: rnd(-.2, .2), axis: AZ, bend: rnd(-.03, .03) }).then(() => flick(rnd(.5, 1))); }); note = 'Down it goes.'; say();
}
async function playMonte() {
  await gather(); if (shoe.length) await mixUp(true); home.set(0, 0, VW > 15 ? -5.6 : -9); const q = cards[24], trio = [cards[10], q, cards[36]], g = VW > 15 ? 8.2 : 7.6, z = VW > 15 ? 6.6 : 5; deck = deck.filter(c => !trio.includes(c)); loose = [...trio];
  deck.forEach((c, i) => move(c, inDeck(c, i), { dur: 360 })); await all(trio, (c, i) => move(c, flat((i - 1) * g, z, 0, 0, true), { delay: i * 130, dur: 560, arc: 4 }).then(() => flick(.8))); note = 'Watch the queen of hearts.'; say(); await wait(1000);
  await all(trio, (c, i) => flip(c, i * 110)); let s = [...trio]; const rounds = 8 + Math.random() * 3 | 0;
  for (let k = 0; k < rounds; k++) { const [i, j] = [[0, 1], [1, 2], [0, 2]][Math.random() * 3 | 0], a = s[i], b = s[j], mid = (i + j - 2) / 2 * g, r = (j - i) / 2 * g; a.k++; b.k++; slide(.2, 1.2); const sg = Math.random() < .5 ? 1 : -1;
    await run(Math.max(230, 420 - k * 22), u => { const t = PI * smooth(0, 1, u), v = Math.sin(t); put(a, flat(mid - r * Math.cos(t), z + sg * 2.8 * v, .5 * v, sg * .16 * v, false)); put(b, flat(mid + r * Math.cos(t), z - sg * 2.8 * v, 0, sg * .16 * v, false)); }); s[i] = b; s[j] = a; }
  monte = s; note = 'Where is the queen? Tap a card.'; say();
}
async function guess(c) { const m = monte; if (!m) return; monte = null; await flip(c); const at = m.findIndex(x => x.id === 24); note = c.id === 24 ? 'You found the queen.' : `Not that one. She was ${['on the left', 'in the middle', 'on the right'][at]}.`; say(); await all(m.filter(x => x !== c), (x, i) => flip(x, 200 + i * 120)); setPlay([['Play again', playMonte, 1]]); }
async function magic() {
  await gather(); const n = deck.length, star = deck[n - 1], k = n >> 1, show = { p: V(0, 9, 3.2), q: Q(AX, FACING), bx: [0, .006, .006], by: [0, 0, 0], ao: [0, 1] }, name = cardName(star.id);
  slide(.2); await move(star, copy(show), { dur: 620, arc: 1.5 }); note = `Remember this card: ${name}.`; say(); await wait(1300);
  /* open the deck, slide the card into the middle, close it */
  const low = deck.slice(0, k), high = deck.slice(k, n - 1), lifted = (c, j) => { const P = inDeck(c, k + 1 + j); P.p.y += 3; P.ao = [0, 1]; return swing(P, V(0, P.p.y, -H / 2), Q(AX, -.16)); };
  high.forEach((c, j) => move(c, lifted(c, j), { dur: 420 })); await move(star, flat(0, 9.8, 1.5 + k * GAP, 0, false, 0, 1), { dur: 620, arc: 1 }); slide(.3); await move(star, flat(0, 0, k * GAP, 0, false, 0, 1), { dur: 480 });
  await all(high, (c, j) => move(c, inDeck(c, k + 1 + j), { dur: 300 })); thud(.7); note = `${name} is lost in the middle.`; say(); await wait(900);
  /* the secret: the backs all match, so nobody sees the order change */
  deck = [...low, ...high, star]; deck.forEach((c, i) => { c.k++; put(c, inDeck(c, i)); }); burst(2400, 3, .05, 1.4); burst(900, 2, .06, .9); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 220, arc: .19 })); await wait(300);
  await move(star, copy(show), { dur: 640, arc: 1.5 }); note = `${name}, back on top.`; say(); await wait(900); deck.pop(); loose.push(star); await move(star, flat(7.3, .2, 0, -.05, true), { dur: 480 }); flick(.9); say();
}

/* ---------- and eleven more ---------- */
let bj = null, mem = null, hc = null;
const basis = (y, z) => { const x = y.clone().cross(z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
function setPlay(list = []) { if (!list.length && shoe.length) list = [[`Next ${PK()} cards`, swapPacket]]; const box = $('play'); box.replaceChildren(...list.map(([t, f, main]) => { const b = document.createElement('button'); b.textContent = t; if (main) b.className = 'main'; b.onclick = () => act(f); return b; })); box.hidden = !list.length; $('hint').hidden = !!list.length || !!insp; }

/* lay the deck along a path, the pile travelling and dropping cards as it goes */
async function trail(name, path, up) {
  if (mode === name && !loose.length) return turnOver(); await gather(); const n = deck.length; LAID[name](); const at = k => path(k, n), phi = th => up ? -th : th - PI, first = at(0);
  await all(deck, c => move(c, lean({ ...first, y: 0 }, phi(first.th), c.L.k * GAP), { dur: 520, arc: up ? 3.6 : 1 })); mode = name; showing = up; slide(1, 1.6); let h = 0;
  await run(1700, u => { const head = smooth(0, 1, u) * (n - 1); deck.forEach(c => { const L = at(Math.min(c.L.k, head)); put(c, lean(L, phi(L.th), Math.max(0, c.L.k - head) * GAP)); }); while (h < head) if (h++ % 3 === 0) flick(.22); }); deck.forEach(c => put(c, lean(c.L, phi(c.L.th)))); say();
}
function spiralPath(k, n) { const R = VW > 15 ? 8.3 : 7.1, a = k * .345, q = R - k * (R - 1.5) / (n - 1); return { x: q * Math.sin(a), z: .6 - q * Math.cos(a), yaw: -a - .32, y: k * .012, th: .006 }; }
const heartLine = (() => { const P = []; let L = 0; for (let i = 0; i <= 720; i++) { const t = i * PI / 360, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2.5; if (i) L += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, L]); } return P; })();
function heartPath(k, n) { const P = heartLine, want = (k + .5) / n * P[720][2]; let i = 1; while (i < 720 && P[i][2] < want) i++; const a = P[i - 1], b = P[i], f = (want - a[2]) / Math.max(1e-6, b[2] - a[2]), sc = VW > 15 ? .93 : .72, tx = b[0] - a[0], tz = b[1] - a[1]; return { x: lerp(a[0], b[0], f) * sc, z: lerp(a[1], b[1], f) * sc + 1, yaw: Math.atan2(-tz, tx), y: k * .012, th: .006 }; }
const LAID = { circle: ringSetup, rows: rowSetup, spiral: () => deck.forEach((c, i) => { const k = deck.length - 1 - i; c.L = { ...spiralPath(k, deck.length), k }; }), heart: () => deck.forEach((c, i) => c.L = { ...heartPath(i, deck.length), k: i }), star: () => layBy(starPath), infinity: () => layBy(loopPath) };
function layBy(path) { const n = deck.length; deck.forEach((c, i) => { const k = n - 1 - i; c.L = { ...path(k, n), k }; }); }
const spiral = () => trail('spiral', spiralPath, true), heart = () => trail('heart', heartPath, false);

/* butterfly: two fans, each half the deck, beating like wings */
function fanOf(c, spread, beta, flap = 0) {
  if (!c.wing) return fanPose(c.f, c.fn, spread, beta); const s = c.wing, n = c.fn, A = (VW > 15 ? 2.3 : 2) * spread, psi = (c.f / (n - 1) - .5) * A, plane = Q(AX, FACING + .06).multiply(Q(AY, -s * flap)).multiply(Q(AY, beta)).multiply(Q(AZ, -s * (beta > PI / 2 ? -1 : 1) * .5));
  return { p: V(s * (VW > 15 ? 4.2 : 3.6) * (.35 + .65 * spread), 4.4, 5.4).add(V(Math.sin(psi) * 5.5, Math.cos(psi) * 5.5, (c.f - n / 2) * GAP).applyQuaternion(plane)), q: plane.multiply(Q(AZ, -psi)), bx: [0, 0, 0], by: [0, 0, 0], ao: [0, .5] };
}
async function butterfly() {
  if (mode === 'fan' && deck[0] && deck[0].wing && !loose.length) return turnOver(); await gather(); const n = deck.length, half = n >> 1; deck.forEach((c, i) => { c.wing = i < half ? 1 : -1; c.f = i < half ? half - 1 - i : n - 1 - i; c.fn = i < half ? half : n - half; }); fan.beta = 0; slide(.35);
  await all(deck, c => move(c, fanOf(c, 0, 0), { dur: 560, arc: 1.5 })); mode = 'fan'; showing = true; slide(.6, 1.6); await run(700, u => deck.forEach(c => put(c, fanOf(c, io(u), 0))));
  let h = 0; await run(2600, u => { const f = .75 * Math.sin(u * 8 * PI) * (1 - u * .35) * smooth(0, .08, u) * smooth(1, .9, u); deck.forEach(c => put(c, fanOf(c, 1, 0, f))); if (u * 8 > h) { h++; slide(.16, 1); } }); say();
}
async function piles() {
  await gather(); const n = deck.length, p = VW > 15 ? 5 : 3, g = VW > 15 ? 7.5 : 7.4, heap = Array.from({ length: p }, () => []), src = [...deck].reverse(); home.set(0, 0, -5.2); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 }));
  await all(src, (c, k) => { const h = k % p, y = heap[h].length; heap[h].push(c); const P = flat((h - (p - 1) / 2) * g + c.jit[0] * 2, 5 + c.jit[1] * 2, y * GAP, c.jit[2] * 3, false, y ? 0 : .5, 1); return move(c, P, { delay: k * 46, dur: 300, arc: .7, ease: out }).then(() => flick(.55)); });
  const order = shuffled([...heap.keys()]); deck = []; home.set(0, 0, 0); slide(.3); for (const h of order) { const base = deck.length; deck.push(...heap[h]); await all(heap[h], (c, j) => move(c, inDeck(c, base + j), { dur: 260, arc: .6 + base * GAP })); thud(.5); } note = `Dealt into ${p} piles, then stacked.`; say();
}

/* fountain: up through the middle, out in every direction, back along the felt */
async function fountain() {
  await gather(); const n = deck.length, src = [...deck].reverse(), R = Math.min(10.5, VW - 4), life = 2100, lag = 52, total = life + n * lag; deck = src; src.forEach((c, k) => { c.r = { k, a: k * 2.39996, h: rnd(8.5, 11), far: R * rnd(.72, 1), up: false, home: false }; }); let gone = 0;
  await run(total, u => { const t = u * total; gone = Math.min(n, t / lag); for (const c of src) { const q = c.r, v = clamp((t - q.k * lag) / life, 0, 1); if (v <= 0) { const P = inDeck(c, n - 1 - q.k); put(c, P); continue; } if (!q.up) { q.up = true; flick(.4); }
      const end = inDeck(c, q.k); if (v >= 1) { if (!q.home) { q.home = true; flick(.3); } put(c, end); continue; }
      const f = Math.min(1, v / .66), b = io(clamp((v - .68) / .32, 0, 1)), rad = q.far * smooth(.18, 1, f) * (1 - b), y = lerp(lerp((n - 1 - q.k) * GAP, .03 + q.k * .004, f), q.k * GAP, b) + q.h * 4 * f * (1 - f) * (f < 1 ? 1 : 0), tum = Q(AY, q.a).multiply(Q(AX, -2 * PI * smooth(.05, .97, f))).multiply(DOWN), k2 = .05 * Math.sin(PI * f);
      put(c, { p: V(Math.sin(q.a) * rad, y + T / 2, Math.cos(q.a) * rad), q: b > 0 ? tum.slerp(end.q, b) : tum, bx: [0, k2, k2], by: [0, 0, 0], ao: [f >= 1 ? .2 * (1 - b) : 0, .5] }); } });
  await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 200 })); thud(.6); note = 'Out the top and back in at the bottom.'; say();
}
/* snake: the deck leaves from the bottom, flies two figure eights nose to tail, and lands in the same order */
async function snake() {
  await gather(); const n = deck.length, A = VW * .72, B = VD * .62, lag = 44, life = 5200, total = life + n * lag, at = s => { const e = smooth(0, .1, s) * smooth(1, .9, s), a = 4 * PI * s; return V(A * Math.sin(a) * (.25 + .75 * e), (3.4 + 2.2 * Math.sin(a * 1.5 + 1)) * e, B * Math.sin(2 * a) * (.25 + .75 * e)); }; let h = 0;
  await run(total, u => { const t = u * total, left = Math.min(n, Math.max(0, t / lag)); deck.forEach((c, i) => { const s = clamp((t - i * lag) / life, 0, 1); if (s <= 0) { const P = inDeck(c, 0); P.p.y = T / 2 + Math.max(0, i - left) * GAP; P.ao = [i - left < 1 ? .5 : 0, 1.3]; put(c, P); return; } const end = inDeck(c, i); if (s >= 1) { put(c, end); return; }
      const P = at(s), d = at(Math.min(1, s + .004)).sub(at(Math.max(0, s - .004))), flatLen = Math.hypot(d.x, d.z) || 1e-4, yaw = Math.atan2(-d.x, -d.z), d2 = at(Math.min(1, s + .016)).sub(at(Math.min(1, s + .008))), turn = Math.atan2(-d2.x, -d2.z) - yaw, bank = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)) * 3, -.9, .9), e = smooth(0, .06, s) * smooth(1, .94, s); P.y += T / 2 + lerp(0, i * GAP, smooth(.5, 1, s));
      put(c, { p: P, q: end.q.clone().slerp(Q(AY, yaw).multiply(Q(AX, Math.atan2(d.y, flatLen))).multiply(Q(AZ, bank)).multiply(DOWN), e), bx: [0, 0, 0], by: [0, .02 * e * Math.sin(t * .01 + i * .4), .02 * e * Math.sin(t * .01 + i * .4)], ao: [0, 1] }); }); if (t > h * 120) { h++; slide(.2, .9); if (h % 2) flick(.25); } });
  thud(.6); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 200 })); note = 'Same order, after two figure eights.'; say();
}
/* globe: the deck wraps itself around a turning ball */
async function globe() {
  await gather(); const n = deck.length, R = 7.2, mid = V(0, 10.2, 1); deck.forEach((c, i) => c.r = { f: (n - 1 - i) / n }); let h = 0;
  await run(7200, u => { const t = u * 7.2; deck.forEach((c, i) => { const q = c.r.f, g = smooth(q * .14, q * .14 + .16, u) * (1 - smooth(.7 + (1 - q) * .12, .86 + (1 - q) * .12, u)), base = inDeck(c, i); base.ao = [base.ao[0] * (1 - g), 1.5]; if (g > 0) { const y = 1 - 2 * (i + .5) / n, w = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 1.5, N = V(w * Math.sin(a), y, w * Math.cos(a)), up = V(0, 1, 0).addScaledVector(N, -y).normalize(); const P = mid.clone().addScaledVector(N, R + 5 * Math.sin(PI * g) * (g < 1 ? .4 : 0)); base.p.lerp(P, g); base.q.slerp(basis(up, N), g); const b = -.055 * g; base.bx = [0, b, b]; base.by = [0, b, b]; } put(c, base); }); if (t > h * .3) { h++; slide(.3, .8); if (u < .3 || u > .7) flick(.35); } });
  thud(.6); note = ''; say();
}
/* dominoes: each falling card is stopped by the back of the next, so the lean is solved backwards from the front of the wave */
async function dominoes() {
  await gather(); const n = deck.length, wide = VW > 15, pts = [], curve = v => wide ? V(lerp(-17, 11.5, v), 0, 6.2 * Math.sin(v * 2 * PI) + .5) : V(5.6 * Math.sin(v * 2.2 * PI), 0, lerp(-15, 6, v)); let L = 0, prev = curve(0); const lut = [[0, 0]]; for (let i = 1; i <= 400; i++) { const q = curve(i / 400); L += q.distanceTo(prev); prev = q; lut.push([L, i / 400]); }
  for (let i = 0, j = 0; i < n; i++) { const want = i / (n - 1) * L; while (j < 400 && lut[j][0] < want) j++; const v = lut[j][1], d = curve(Math.min(1, v + .004)).sub(curve(Math.max(0, v - .004))).normalize(); pts.push({ p: curve(v), d }); }
  const gap = L / (n - 1), most = PI / 2 - Math.asin(GAP / gap), up = V(0, 1, 0), stand = (i, a) => { const { p, d } = pts[i], y = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(d, Math.sin(a)), z = up.clone().multiplyScalar(Math.sin(a)).addScaledVector(d, -Math.cos(a)); return { p: p.clone().addScaledVector(y, H / 2).add(V(0, T * .6, 0)), q: basis(y, z), bx: [0, 0, 0], by: [0, 0, 0], ao: [a > 1.3 ? .4 : 0, .35] }; };
  const line = [...deck].reverse(); await all(line, (c, i) => move(c, stand(i, 0), { delay: i * 34, dur: 560, arc: 3, ease: out }).then(() => flick(.35))); mode = 'domino'; await wait(450);
  const run1 = n * 42, lean1 = Math.asin(gap / H); let heard = 0; const set1 = (front, last) => { let a = last, k = Math.min(n - 1, Math.floor(front)); for (let i = k; i >= 0; i--) { if (i < k || front >= n) a = i === k ? last : Math.min(most, a + Math.asin(gap / H * Math.cos(a))); put(line[i], stand(i, a)); } };
  await run(run1, u => { const front = (u * .85 + u * u * .15) * n; if (front < n) set1(front, (front % 1) * lean1); while (heard < Math.min(front, n)) { heard++; flick(rnd(.45, .8)); } });
  await run(420, u => set1(n, lerp(lean1, most, u * u))); thud(.8); showing = true; note = `${n} dominoes down.`; say();
}

/* ---------- twenty-five more: eight shuffles, eight spreads, nine flourishes ---------- */
const mixPose = (A, B, e, arc = 0) => ({ p: A.p.clone().lerp(B.p, e).add(V(0, arc * Math.sin(PI * e), 0)), q: A.q.clone().slerp(B.q, e), bx: [0, 0, 0], by: [0, 0, 0], ao: [lerp(A.ao[0], B.ao[0], e) * (arc > .2 ? (1 - 2 * Math.min(e, 1 - e)) ** 2 : 1), lerp(A.ao[1], B.ao[1], e)] });
const settle2 = async (text, dur = 300) => { slide(.2); await all(deck, (c, i) => move(c, inDeck(c, i), { dur })); thud(.6); note = text; say(); };
/* packets stay behind while the hand draws the deck back and forth; 'side': the casino way, lengthwise */
async function packets(side, lo, hi, st, text) {
  await gather(); const n = deck.length, src = [...deck], out2 = []; let i = n, g = 0, heard = 0; while (i > 0) { const k = Math.min(i, lo + Math.random() * (hi - lo) | 0); for (let j = i - k; j < i; j++) { const c = src[j]; c.r = { i: j, t: 420 + g * st, m: out2.length }; out2.push(c); } i -= k; g++; }
  const total = 420 + g * st + 280, turn = Q(AY, side ? PI / 2 : 0); slide(.3);
  await run(total, u => { const t = u * total, up = smooth(0, 300, t), pull = t > 420 ? Math.sin(PI * ((t - 420) % st) / st) : 0; for (const c of src) { const q = c.r, v = out(clamp((t - q.t) / (side ? 260 : 210), 0, 1)), A = inDeck(c, q.i), B = inDeck(c, q.m), s = Q(AY, (side ? PI / 2 : 0) * up); A.q.premultiply(s); B.q.premultiply(turn); A.p.y += (side ? .5 : 1.7) * up; if (side) { A.p.x += (4.6 + .8 * pull) * up; B.p.x -= 4.9; B.p.z += c.jit[0] * 6; } else { A.p.z += (3.4 + 2.2 * pull) * up; A.q.premultiply(Q(AX, -.1 * up)); B.p.z -= 1.6; B.p.x += c.jit[1] * 8; } A.ao = [A.ao[0] * (1 - up), 1.5]; put(c, v ? mixPose(A, B, v, side ? 1.5 : 0) : A); } if (heard < g && t > 420 + heard * st + 150) { heard++; thud(.5); slide(.08, 1.2); } });
  deck = out2; await settle2(text);
}
const hindu = () => packets(false, 3, 9, 170, 'Hindu shuffle, packet by packet.'), strip = () => packets(true, 5, 11, 215, 'Strip cut, the way a casino does it.');
/* the top and the bottom card leave together, again and again */
async function milk() {
  await gather(); const n = deck.length, m = Math.ceil(n / 2), st = 74, out2 = [], x = VW > 15 ? 4.6 : 3.7; for (let k = 0; k < m; k++) { const b = deck[k], t = deck[n - 1 - k]; b.r = { k, i: k, m: out2.length }; out2.push(b); if (t !== b) { t.r = { k, i: n - 1 - k, m: out2.length }; out2.push(t); } } const total = 320 + m * st + 340; let h = 0;
  await run(total, u => { const t = u * total, up = smooth(0, 300, t); for (const c of out2) { const q = c.r, v = smooth(0, 320, t - 320 - q.k * st), A = inDeck(c, q.i), B = inDeck(c, q.m); A.p.x += x * up; A.p.y += 1.3 * up; A.ao = [A.ao[0] * (1 - up), 1.5]; B.p.x -= x; const P = mixPose(A, B, v, v ? .7 : 0); if (v > 0 && v < 1) P.q.premultiply(Q(AZ, .16 * Math.sin(PI * v))); put(c, P); } while (h < m && t > 560 + h * st) { h++; flick(.5); } });
  deck = out2; await settle2('Top and bottom, pair after pair.');
}
/* one card down, one under the deck, until none is left */
async function downUnder() {
  await gather(); const n = deck.length, q = [...deck].reverse(), ops = [], out2 = [], x = VW > 15 ? 5.2 : 3.7, hold = 3.2, st = Math.min(46, 4700 / (2 * n)); while (q.length) { ops.push([q.shift(), 1]); if (q.length) { const c = q.shift(); q.push(c); ops.push([c, 0]); } }
  slide(.3); await all(deck, (c, i) => { const P = inDeck(c, i); P.p.x += x; P.p.z += 2.3; P.p.y += hold; P.ao = [0, 1]; return move(c, P, { dur: 340 }); }); let under = 0;
  await Promise.all(ops.map(([c, down], k) => { if (down) { const P = inDeck(c, out2.length); P.p.x -= x; out2.push(c); return wait(k * st).then(() => { flick(.5); return move(c, P, { dur: 240, arc: .7, ease: out }); }); } const y = hold - ++under * GAP; return wait(k * st).then(() => { const A = inDeck(c, 0); A.p.x += x; A.p.z -= 4.6; A.p.y += hold + .7; A.ao = [0, 1]; const job = move(c, A, { dur: 105, ease: out }), key = c.k; return job.then(() => { if (c.k !== key) return; const B = inDeck(c, 0); B.p.x += x; B.p.z += 2.3; B.p.y = y; B.ao = [0, 1]; return move(c, B, { dur: 120 }); }); }); }));
  deck = out2; await settle2('One down, one under.');
}
/* four blades turn round the middle and feed it in turn */
async function pinwheel() {
  await gather(); const n = deck.length, packs = [[], [], [], []], out2 = [], R = VW > 15 ? 8.6 : 7.1; deck.forEach((c, i) => packs[Math.min(3, i * 4 / n | 0)].push(c)); deck.forEach((c, i) => { c.r = { i }; }); for (let j = 0; out2.length < n; j++) packs.forEach((p, k) => { if (p[j]) { Object.assign(p[j].r, { p: k, j, m: out2.length }); out2.push(p[j]); } }); let h = 0; slide(.5, 1.4);
  await run(4000, u => { const rot = 2 * PI * 2.25 * smooth(0, 1, u); for (const c of deck) { const { p, j, m, i } = c.r, g = smooth(0, .15, u), w = .28 + .56 * m / n, b = smooth(w, w + .12, u), a = p * PI / 2 + rot, A = flat(R * Math.sin(a), -R * Math.cos(a), j * GAP, -a, false, j ? 0 : .6, 1.5); put(c, g < 1 ? mixPose(inDeck(c, i), A, g, 1.1) : b > 0 ? mixPose(A, inDeck(c, m), b, 2.2) : A); } while (h < n && u > .37 + .56 * h / n) { if (h++ % 2) flick(.4); } if (u * 30 > h * .2 + 1 && Math.random() < .04) slide(.25, .7); });
  deck = out2; await settle2('Four blades, one deck.');
}
/* three strands cross over and under each other, then draw tight */
async function braid() {
  await gather(); const n = deck.length, wd = VW > 15, m = Math.ceil(n / 3), L = wd ? 15.6 : 13.6, B = wd ? 4.9 : 4.3, turns = wd ? 3.4 : 3; deck.forEach((c, i) => { const j = n - 1 - i; c.r = { i, k: j % 3, j: j / 3 | 0, o: j }; }); const at = (k, s) => { const a = turns * PI * s + k * 2 * PI / 3, x = lerp(-L, L, s), z = B * Math.sin(a), dz = B * turns * PI / (2 * L) * Math.cos(a), y = .5 + .46 * Math.sin(2 * a); return wd ? { x, z: z + .6, yaw: -Math.atan2(dz, 1), y, th: .03 } : { x: z, z: x + .6, yaw: -Math.atan2(1, dz), y, th: .03 }; }; let h = 0; slide(.6, 1.4);
  await run(5200, u => { const flow = .07 * Math.sin(2 * PI * smooth(.42, .8, u)); for (const c of deck) { const q = c.r, s = q.j / (m - 1), g = smooth(.36 * s, .36 * s + .12, u), e = smooth(.8 + .06 * (1 - s), .94 + .06 * (1 - s), u), D = inDeck(c, q.i), P = lean(at(q.k, clamp(s + flow, 0, 1)), .03 - PI); put(c, e > 0 ? mixPose(P, D, e, .9) : g < 1 ? mixPose(D, P, g, 1.6) : P); } while (h < n && u > .1 + .36 * h / n) if (h++ % 2) flick(.35); });
  const cols = [0, 1, 2].map(k => deck.filter(c => c.r.k === k)); deck = cols.flat(); await settle2('Three strands, one braid.');
}
/* everything flies apart, hangs in the air, and snaps back in another order */
async function magnet() {
  await gather(); takeAll(); const n = deck.length, mix = shuffled(deck), list = [...deck]; list.forEach((c, i) => { c.r = { i, x: rnd(-1, 1) * (VW - 4), z: rnd(-1, 1) * (VD - 1), y: rnd(3, 8.5), q: Q(V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), rnd(-1.1, 1.1)).multiply(DOWN), w: rnd(7), v: rnd(.7, 1.4) }; }); mix.forEach((c, i) => { c.r.m = i; }); let h = 0; burst(90, .8, .3, 1.6, 'lowpass'); slide(.6, 2);
  await run(4300, u => { const t = u * 4.3; for (const c of list) { const q = c.r, g = out(clamp(u / .16, 0, 1)), w = .42 + .5 * q.m / n, b = clamp((u - w) / .075, 0, 1), S = restPose(c, q.i, n), F = { p: V(q.x, q.y + .5 * Math.sin(t * 2 * q.v + q.w), q.z), q: Q(AX, .22 * Math.sin(t * 1.7 * q.v + q.w)).multiply(q.q), ao: [0, 1] }, pull = .1 * smooth(w - .12, w, u); F.p.lerp(V(0, 2, 0), pull); put(c, b > 0 ? mixPose(F, restPose(c, q.m, n), b * b * b) : mixPose(S, F, g)); } while (h < n && u > .495 + .5 * h / n) { h++; if (h % 2) { flick(.7); burst(1900, 4, .02, .5); } } });
  split(mix); setPlay(); washed = true; riffles = 0; await all([...shoe, ...deck], (c, i) => move(c, restPose(c, i, n), { dur: 200 })); thud(.8); note = 'The magnet mixed the deck.'; say();
}
/* up in one throw, down like leaves */
async function rain() {
  await gather(); const n = deck.length, mix = shuffled(deck), lay = [...Array(n).keys()], top = 19; deck.forEach((c, i) => { c.r = { i, x: rnd(-1, 1) * (VW - 4.5), z: rnd(-1, 1) * (VD - 2) + .5, a: rnd(7), w: rnd(1.6, 2.5), b: rnd(1, 2.1), yaw: rnd(-1.4, 1.4), t: rnd(0, .3), h: 0 }; }); [...deck].sort((a, b) => a.r.t - b.r.t).forEach((c, i) => { c.r.l = lay[i]; }); let h = 0; slide(.5, 2);
  await run(5600, u => { const t = u * 5.6; for (const c of deck) { const q = c.r, up = out(clamp(u / .13, 0, 1)), f = clamp((u - .13 - q.t) / .5, 0, 1), sway = Math.sin(PI * f) ** .5, D = inDeck(c, q.i); if (f <= 0) { const P = mixPose(D, { p: V(q.x * .3, top + q.i * .03, q.z * .3), q: Q(AX, 2 * PI * up).multiply(DOWN), ao: [0, 1] }, up); put(c, P); continue; } const G = flat(q.x, q.z, .01 + q.l * .012, q.yaw, false, .2, .5), y = lerp(top, G.p.y, f), sp = smooth(0, .45, f), P = { p: V(lerp(q.x * .3, q.x, sp) + sway * q.b * Math.sin(t * q.w * 2 + q.a), y, lerp(q.z * .3, q.z, sp) + sway * q.b * .7 * Math.cos(t * q.w * 1.7 + q.a)), q: Q(AZ, -.62 * sway * Math.cos(t * q.w * 2 + q.a)).multiply(Q(AX, .5 * sway * Math.sin(t * q.w * 1.7 + q.a))).multiply(G.q), bx: [0, .02 * sway, .02 * sway], by: [0, 0, 0], ao: [f > .97 ? .2 : 0, .5] }; if (f === 1 && !q.h) { q.h = 1; flick(.4); } put(c, P); } });
  deck = mix; washed = true; riffles = 0; await wait(260); slide(.6, 2); await all(deck, (c, i) => move(c, inDeck(c, i), { delay: i * 7, dur: 420, arc: .5 + i * .01 }).then(() => { if (h++ % 3 === 0) flick(.35); })); thud(.7); note = 'It rained cards. The order is random.'; say();
}

/* a figure drawn with one line: cards lie along it at equal distances */
function lined(make) { const kept = {}; return (k, n) => { const wd = VW > 15, P = kept[wd] ||= (() => { const o = []; let L = 0; make(wd).forEach(([x, z], i, a) => { if (i) L += Math.hypot(x - a[i - 1][0], z - a[i - 1][1]); o.push([x, z, L]); }); return o; })(), want = (k + .5) / n * P[P.length - 1][2]; let i = 1; while (i < P.length - 1 && P[i][2] < want) i++; const a = P[i - 1], b = P[i], f = (want - a[2]) / Math.max(1e-6, b[2] - a[2]), e = P[Math.min(P.length - 1, i + 3)], s = P[Math.max(0, i - 4)], tx = e[0] - s[0], tz = e[1] - s[1]; return { x: lerp(a[0], b[0], f), z: lerp(a[1], b[1], f) + .7, yaw: Math.atan2(-tz, tx), y: k * .012, th: .006 }; }; }
const corners = (P, m = 40) => P.flatMap((p, i) => i ? Array.from({ length: m }, (_, k) => [lerp(P[i - 1][0], p[0], (k + 1) / m), lerp(P[i - 1][1], p[1], (k + 1) / m)]) : [p]);
const diamondPath = lined(wd => corners(wd ? [[0, -8.6], [13.6, 0], [0, 8.6], [-13.6, 0], [0, -8.6]] : [[0, -12.6], [7.4, 0], [0, 12.6], [-7.4, 0], [0, -12.6]])), zigPath = lined(wd => corners(wd ? [[-16.4, 6.4], [-9.8, -6.2], [-3.3, 6.4], [3.3, -6.2], [9.8, 6.4], [16.4, -6.2]] : [[-7.4, -12.4], [7.4, -7], [-7.4, -1.4], [7.4, 4.2], [-7.4, 9.8], [5, 13]])),
  moonPath = lined(wd => { const k = wd ? .92 : .86, o = []; for (let a = 51; a <= 309; a += 1) { const q = a * PI / 180; o.push([(9.6 * Math.cos(q) + 1.2) * k, -9.6 * Math.sin(q) * k]); } for (let a = 281; a >= 79; a -= 1) { const q = a * PI / 180; o.push([(4.6 + 7.6 * Math.cos(q) + 1.2) * k, -7.6 * Math.sin(q) * k]); } return o; });
/* laid out by rank and suit: rays of a sun, four arcs of a rainbow */
const place2 = f => () => { const seen = {}; deck.forEach(c => { const d = seen[c.id] = (seen[c.id] || 0) + 1, L = c.id > 51 ? { x: (c.id - 52.5) * 3, z: .6, yaw: (c.id - 52.5) * -.3, y: .5, th: .01, k: 60 + c.id } : f(c.id % 13, c.id / 13 | 0); L.y = (L.y || 0) + (d - 1) * .1; c.L = L; }); };
const sunSetup = place2((j, r) => { const wd = VW > 15, R = (wd ? 3.6 : 2.6) + r * (wd ? 1.72 : 1.5), a = j * 2 * PI / 13; return { x: R * Math.sin(a), z: .7 - R * Math.cos(a), yaw: -a, y: (3 - r) * .07, th: Math.asin(Math.min(.5, GAP / (R * 2 * PI / 13))), k: j * 4 + r }; }), bowSetup = place2((j, r) => { const wd = VW > 15, R = (wd ? 17 : 10.4) - r * (wd ? 3.5 : 2.4), span = wd ? 1.16 : 1.02, a = (j / 6 - 1) * span; return { x: R * Math.sin(a), z: (wd ? 9.4 : 7.4) - R * Math.cos(a), yaw: -a, y: r * .07, th: Math.asin(Math.min(.5, GAP / (R * span / 6))), k: r * 13 + j }; });
function tierSetup() { const n = deck.length, wd = VW > 15, dx = wd ? 3.9 : 1.88, dz = wd ? 1.86 : 2.7; let from = 0, size = 1; for (let a = 1; a < 9; a++) for (let s = 0, b = a; s < n; b++) { s += b; if (s === n && b - a > 3) { from = a; size = b - a + 1; } } if (!from) { from = 1; size = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2); } let r = 0, j = 0; [...deck].reverse().forEach((c, k) => { const m = from + r; c.L = { x: (j - (m - 1) / 2) * dx, z: (r - (size - 1) / 2) * dz + .8, yaw: 0, y: r * .05, th: Math.asin(Math.min(.5, GAP / dx)), k }; if (++j === m) { j = 0; r++; } }); }
/* five fans of cards are the petals */
function flowerSetup() { const n = deck.length, wd = VW > 15, s = wd ? 1 : .8; deck.forEach((c, i) => { const k0 = n - 1 - i, p = k0 * 5 / n | 0, from = Math.ceil(p * n / 5), m = Math.ceil((p + 1) * n / 5) - from, k = k0 - from, A = p * 2 * PI / 5, a = A + (k - (m - 1) / 2) * .072, r = 3.1 * s; c.L = { x: r * Math.sin(A) + 5.2 * s * Math.sin(a), z: .8 - r * Math.cos(A) - 5.2 * s * Math.cos(a), yaw: -a, y: p * .05 + k * .004, th: .035, k: k0 }; }); }
Object.assign(LAID, { flower: flowerSetup, diamond: () => layBy(diamondPath), zigzag: () => layBy(zigPath), moon: () => layBy(moonPath), sun: sunSetup, bow: bowSetup, tiers: tierSetup });
const diamondLine = () => trail('diamond', diamondPath, true), zigzag = () => trail('zigzag', zigPath, true), moon = () => trail('moon', moonPath, false);
async function laidOut(name, sorted, lag, text) { if (mode === name && !loose.length) return turnOver(); await gather(); if (sorted) { deck.sort((a, b) => b.id - a.id || b.uid - a.uid); riffles = 0; washed = false; } LAID[name](); slide(.4); await all([...deck].sort((a, b) => a.L.k - b.L.k), (c, i) => move(c, lean(c.L, -c.L.th), { delay: i * lag, dur: 540, arc: 3.6, ease: out, bend: .03 }).then(() => { if (i % 2) flick(.42); })); mode = name; showing = true; note = text; say(); }
const sunburst = () => laidOut('sun', true, 26, 'Thirteen rays, from ace to king.'), rainbow = () => laidOut('bow', true, 26, 'Four arcs, one for every suit.'), tiers = () => laidOut('tiers', false, 28, ''), flower = () => laidOut('flower', false, 27, 'Five fans, one flower.');
async function checkers2() { await gather(); const n = deck.length, wd = VW > 15, m = wd ? 13 : 7, rows = Math.ceil(n / m), dx = (2 * VW - W - 1.6) / (m - 1), dz = Math.min(wd ? 5 : 3.5, (2 * VD - H) / Math.max(1, rows - 1)), list = [...deck].reverse(); deck = []; loose = list; slide(.4); await all(list, (c, i) => { const r = i / m | 0, j = i % m, up = !((r + j) & 1); return move(c, flat((j - (m - 1) / 2) * dx, (r - (rows - 1) / 2) * dz + .7, j * .012 + r * .05, 0, up, .3, .5), { delay: i * 27, dur: 500, arc: up ? 3.4 : 1.2, bend: up ? .03 : 0, ease: out }).then(() => flick(.42)); }); note = 'Face up, face down, all the way across.'; say(); }

/* high from one side, down in a stream to the other, and back again */
async function waterfall() {
  await gather(); const n = deck.length, X = VW > 15 ? 11 : 7, lag = 34, life = 1150, hold = (c, i, s) => ({ p: V(s * X, 12.2 + i * GAP, .8), q: Q(AZ, -s * .35).multiply(DOWN), bx: [0, 0, 0], by: [0, .03, .03], ao: [0, 1] }); let list = [...deck];
  for (const s of [-1, 1]) { slide(.4); await all(list, (c, i) => move(c, hold(c, i, s), { dur: 560, arc: 1 })); const m = list.length, total = life + m * lag; let h = 0; list.forEach((c, i) => { c.r = { j: s < 0 ? i : i }; }); await run(total, u => { const t = u * total; list.forEach((c, j) => { const v = clamp((t - j * lag) / life, 0, 1), A = hold(c, j, s); if (!v) { put(c, A); return; } const B = inDeck(c, j); B.p.x = -s * X + c.jit[0]; if (v === 1) { put(c, B); return; } const e = v * v * (3 - 2 * v) * .35 + v * .65, y = lerp(A.p.y, B.p.y, v * v) + 2.6 * Math.sin(PI * v), b = .055 * Math.sin(PI * v); put(c, { p: V(lerp(A.p.x, B.p.x, e), y, lerp(.8, 0, v)), q: Q(AZ, s * 2 * PI * smooth(.04, .96, v)).multiply(A.q.clone().slerp(B.q, v)), bx: [0, b, b], by: [0, 0, 0], ao: [0, 1] }); }); while (h < m && t > h * lag + life) { h++; if (h % 2) flick(.45); } }); thud(.4); }
  deck = list; await settle2('Over and back again.', 420);
}
/* two strands climb round each other */
async function helix() {
  await gather(); const n = deck.length, up = V(0, 1, 0), m = n / 2; deck.forEach((c, i) => { c.r = { i, s: i & 1, f: (i >> 1) / m }; }); let h = 0;
  await run(7600, u => { const t = u * 7.6, open = smooth(.1, .4, u) * (1 - smooth(.72, .94, u)); for (const c of deck) { const q = c.r, g = smooth(q.f * .16, q.f * .16 + .16, u) * (1 - smooth(.74 + (1 - q.f) * .1, .9 + (1 - q.f) * .1, u)), base = inDeck(c, q.i); if (g > 0) { const R = 5.4, tall = 18, w = 2 * PI * 1.06 * (.25 + .75 * open), a = q.f * w + q.s * PI + t * 1.35, N = V(Math.sin(a), 0, Math.cos(a)), P = V(N.x * R, 3.4 + q.f * tall, N.z * R), tan = V(N.z * R * w, tall, -N.x * R * w).normalize(); base.p.lerp(P, g); base.q.slerp(basis(tan, N), g); base.bx = [0, -.03 * g, -.03 * g]; base.by = [0, -.06 * g * open, -.06 * g * open]; base.ao = [base.ao[0] * (1 - g), 1.4]; } put(c, base); } if (t > h * .34) { h++; slide(.3, .7); if (u < .3 || u > .74) flick(.35); } });
  await settle2('');
}
/* three packets in the air */
async function juggle() {
  await gather(); const n = deck.length, T2 = 1450, total = 7400, wd = VW > 15 ? 1 : .72; deck.forEach((c, i) => { const p = Math.min(2, i * 3 / n | 0); c.r = { i, p, j: i - Math.ceil(p * n / 3), m: Math.ceil((p + 1) * n / 3) - Math.ceil(p * n / 3) }; }); let was = [0, 0, 0];
  const at = (p, t) => { const f = (t / T2 + p / 3) % 1, half = f < .5 ? 0 : 1, v = (f % .5) / .5, s = half ? 1 : -1; if (v < .74) { const q = v / .74; return { x: lerp(s * 2.6, -s * 7.2, q) * wd, y: 3 + 38 * q * (1 - q), turn: -s * 2 * PI * q, hit: half * 2 }; } const q = (v - .74) / .26; return { x: lerp(-s * 7.2, -s * 2.6, smooth(0, 1, q)) * wd, y: 3 - 1.5 * Math.sin(PI * q), turn: 0, hit: half * 2 + 1 }; };
  await run(total, u => { const t = u * total, g = smooth(0, .07, u) * (1 - smooth(.93, 1, u)); for (const c of deck) { const { i, p, j, m } = c.r, a = at(p, t), q = Q(AZ, a.turn).multiply(DOWN), P = { p: V(a.x, a.y, 1).add(V(0, (j - m / 2) * GAP, 0).applyQuaternion(Q(AZ, a.turn))), q, ao: [0, 1] }; put(c, g < 1 ? mixPose(inDeck(c, i), P, g) : P); } for (let p = 0; p < 3; p++) { const k = at(p, t).hit; if (k !== was[p]) { was[p] = k; if (k & 1) thud(.55); else slide(.2, 1.1); } } });
  await settle2('Three packets, none dropped.');
}
/* the deck grows into a tower that winds itself up and down */
async function twist() {
  await gather(); const n = deck.length; let h = 0; await run(6400, u => { const t = u * 6.4, g = smooth(0, .2, u) * (1 - smooth(.84, 1, u)), w = 4.6 * Math.sin(2 * PI * 1.25 * smooth(.08, .92, u)) * smooth(.05, .25, u) * (1 - smooth(.8, .95, u)); deck.forEach((c, i) => { const f = i / n, P = inDeck(c, i), a = w * f + t * .7 * g, r = 1.5 * g * Math.sin(PI * f); P.p.x += r * Math.sin(a * 1.4 + t); P.p.z += r * Math.cos(a * 1.4 + t); P.p.y += i * .27 * g; P.q.premultiply(Q(AY, a * g)); P.ao = [P.ao[0] * (i ? 1 - g : 1), 1.5]; if (i && g > .2) P.ao = [.5 * g, 1.1]; put(c, P); }); if (t > h * .26) { h++; slide(.26, .6 + Math.abs(w) * .1); } }); await settle2('');
}
/* four flights of birds */
async function flock() {
  await gather(); const n = deck.length, X = VW * .74, Z = VD * .66, life = 6400, at = s => { const a = 2 * PI * s; return V(X * Math.sin(a), 0, .6 + Z * Math.sin(2 * a)); }; let h = 0; deck.forEach((c, i) => { const j = n - 1 - i, q = j / 13 | 0, k = j % 13, row = Math.ceil(k / 2); c.r = { i, side: k & 1 ? 1 : -1, row, t: q * 560 + row * 95, h: 4.2 + q * .9 + row * .24, w: rnd(1) }; }); const total = life + Math.max(...deck.map(c => c.r.t)) + 40;
  await run(total, u => { const t = u * total; for (const c of deck) { const q = c.r, s = clamp((t - q.t) / life, 0, 1), end = inDeck(c, q.i); if (!s || s === 1) { put(c, end); continue; } const e = smooth(0, .08, s) * smooth(1, .92, s), P = at(s), d = at(Math.min(1, s + .004)).sub(at(Math.max(0, s - .004))).normalize(), d2 = at(Math.min(1, s + .03)).sub(at(Math.min(1, s + .022))), yaw = Math.atan2(-d.x, -d.z), turn = Math.atan2(-d2.x, -d2.z) - yaw, bank = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)) * 1.5, -.75, .75), f = Math.sin(2 * PI * (t / 430 + q.w * .3 + q.row * .12)), y = (q.h + .35 * f) * e; P.add(V(-d.z * q.side * q.row * 1.75 * e, lerp(end.p.y, y, e), d.x * q.side * q.row * 1.75 * e)); const b = .085 * f * e; put(c, { p: P, q: end.q.clone().slerp(Q(AY, yaw).multiply(Q(AZ, bank)).multiply(DOWN), e), bx: [0, b, b], by: [0, 0, 0], ao: [0, 1] }); } if (t > h * 215) { h++; burst(rnd(700, 1100), .8, .09, .16); if (h % 3 === 0) slide(.2, .5); } });
  await settle2('Out for a flight, and home in the same order.');
}
/* a curtain of cards: every column swings a little faster than the one before it */
async function pendulum() {
  await gather(); const n = deck.length, m = VW > 15 ? 13 : 9, dx = (2 * VW - W - 3) / (m - 1) * .82, top = 19.5; deck.forEach((c, i) => { const j = n - 1 - i, col = j % m, row = j / m | 0; c.r = { i, col, row, d: col * .006 + row * .016 }; }); let h = 0;
  await run(10500, u => { const t = u * 10.5, amp = 1.02 * smooth(.14, .2, u) * (1 - smooth(.84, .93, u)), T0 = Math.max(0, t - 1.6); for (const c of deck) { const q = c.r, g = smooth(q.d, q.d + .09, u) * (1 - smooth(.88 + (.09 - q.d) * .3, .97 + (.09 - q.d) * .3, u)), D = inDeck(c, q.i); if (!g) { put(c, D); continue; } const a = amp * Math.cos(2 * PI * T0 * (7.5 + q.col * .5) / 15), L = 5 + q.row * (n / m > 4.5 ? 2 : 2.7), P = { p: V((q.col - (m - 1) / 2) * dx, top - L * Math.cos(a), -L * Math.sin(a) + 1 + q.row * .06), q: Q(AX, a), bx: [0, 0, 0], by: [0, -.02 * Math.sin(a), -.02 * Math.sin(a)], ao: [0, 1] }; put(c, g < 1 ? mixPose(D, P, g, 1) : P); } if (t > h * .5) { h++; slide(.34, .8); } });
  await settle2('');
}
/* thirteen gondolas of four, always upright */
async function ferris() {
  await gather(); const n = deck.length, m = 13, R = VW > 15 ? 8.4 : 7.6, mid = 12.2; deck.forEach((c, i) => { const j = n - 1 - i; c.r = { i, g: j % m, k: j / m | 0 }; }); const per = Math.ceil(n / m); let h = 0;
  await run(8200, u => { const t = u * 8.2, rot = 2 * PI * 2 * smooth(.06, .94, u), sp = Math.sin(PI * clamp((u - .06) / .88, 0, 1)); for (const c of deck) { const q = c.r, f = q.g / m, o = smooth(f * .14, f * .14 + .1, u) * (1 - smooth(.84 + f * .05, .94 + f * .05, u)), D = inDeck(c, q.i); c.dim = 1 - .3 * o * (1 - (q.k + (q.g & 1) * .5) / per); if (!o) { put(c, D); continue; } const a = f * 2 * PI + rot, tilt = (q.k - (per - 1) / 2) * .2 + .12 * Math.sin(t * 3 + q.g) * sp, hang = V(0, -H * .32, 0).applyQuaternion(Q(AZ, -tilt)), P = { p: V(R * Math.sin(a) * 1.06, mid + R * Math.cos(a) + 2, (q.g & 1) * .5 + q.k * .05).add(hang), q: Q(AZ, -tilt), ao: [0, 1] }; put(c, o < 1 ? mixPose(D, P, o, 1) : P); } if (t > h * .42) { h++; burst(420, 2, .05, .3); if (u < .25 || u > .84) flick(.4); } });
  for (const c of deck) c.dim = 1; await settle2('');
}
/* three orbits round one card */
async function atom() {
  await gather(); const n = deck.length, mid = V(0, 10.4, .6), R = VW > 15 ? 10.2 : 7.6; deck.forEach((c, i) => { const j = n - 1 - i; c.r = { i, core: j === 0, k: (j - 1) % 3, f: ((j - 1) / 3 | 0) / Math.ceil((n - 1) / 3) }; }); const planes = [0, 1, 2].map(k => Q(AZ, k * PI / 3 + .1).multiply(Q(AX, .42))); let h = 0;
  await run(7800, u => { const t = u * 7.8; for (const c of deck) { const q = c.r, g = q.core ? smooth(0, .12, u) * (1 - smooth(.88, 1, u)) : smooth(.04 + q.f * .14, .18 + q.f * .14, u) * (1 - smooth(.74 + q.f * .1, .88 + q.f * .1, u)), D = inDeck(c, q.i); if (!g) { put(c, D); continue; } let P; if (q.core) P = { p: mid.clone(), q: Q(AY, t * 2.6), ao: [0, 1] }; else { const a = q.f * 2 * PI + t * (q.k & 1 ? -1.7 : 1.7), N = V(Math.sin(a), 0, Math.cos(a)).applyQuaternion(planes[q.k]), tan = V(Math.cos(a), 0, -Math.sin(a)).applyQuaternion(planes[q.k]); P = { p: mid.clone().addScaledVector(N, R), q: basis(tan, N), ao: [0, 1] }; } const M2 = g < 1 ? mixPose(D, P, g, .6) : { ...P, bx: [0, 0, 0], by: [0, -.045, -.045] }; if (q.core) M2.by = [0, 0, 0]; put(c, M2); } if (t > h * .3) { h++; slide(.3, .7); if (u < .32 || u > .74) flick(.3); } });
  await settle2('');
}
/* the deck walks across the table like a spring toy, and back */
async function slinky() {
  await gather(); const n = deck.length, wd = VW > 15, D2 = wd ? 7.4 : 9.6, steps = wd ? [[0, 1], [1, 2], [2, 1], [1, 0]] : [[0, 1], [1, 0], [0, -1], [-1, 0]], ax = wd ? AZ : AX; let list = [...deck], face = DOWN;
  for (const [a, b] of steps) { const s = Math.sign(b - a), x0 = a * D2, x1 = b * D2, lag = 11, life = 540, total = life + n * lag, m = list.length, from = list.map(c => c.pose.q.clone()); let h = 0; slide(.3, 1.3); await run(total, u => { const t = u * total; list.forEach((c, i) => { const j = m - 1 - i, v = smooth(0, 1, (t - j * lag) / life), th = PI * v, x = lerp(x0, x1, .5 - .5 * Math.cos(th)), y = lerp(i * GAP, j * GAP, v) + T / 2 + 6.4 * Math.sin(th), b2 = .05 * Math.sin(th); put(c, { p: wd ? V(x + c.jit[0] * .6, y, c.jit[1]) : V(c.jit[0], y, x + c.jit[1] * .6), q: Q(ax, wd ? -s * th : s * th).multiply(from[i]), bx: wd ? [0, b2, b2] : [0, 0, 0], by: wd ? [0, 0, 0] : [0, b2, b2], ao: [v === 0 && i === 0 || v === 1 && j === 0 ? .6 : 0, 1.5] }); }); while (h < m && t > life + h * lag) { h++; if (h % 3 === 0) flick(.5); } }); thud(.5); list.reverse(); }
  deck = list; await settle2('Down the stairs and up again.');
}

/* ---------- games ---------- */
/* spare cards are face down with matching backs, so they can trade places unseen; one = deal from a single complete deck */
async function mixUp(one) { if (shoe.length) { const full = [...shoe, ...deck]; if (one) { shoe = shuffled(full.filter(c => c.d)); deck = full.filter(c => !c.d); } else { const q = shuffled(full); shoe = q.slice(0, shoe.length); deck = q.slice(shoe.length); } shoe.forEach((c, i) => put(c, shoePose(c, i))); deck.forEach((c, i) => put(c, inDeck(c, i))); } deck = shuffled(deck); washed = true; riffles = 0; slide(.35, 1.5); await all(deck, (c, i) => move(c, flat(rnd(-7, 7), rnd(-5, 5), i * .012, rnd(-2, 2), false, .1, .5), { dur: 300 })); slide(.3); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 340 })); thud(.5); }
function takeTop() { while (deck[deck.length - 1].id > 51) deck.unshift(deck.pop()); const c = deck.pop(); loose.push(c); return c; }
const rankWord = c => c.id > 51 ? 'joker' : ['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'][c.id % 13], an = w => (/^(ace|8)/.test(w) ? 'an ' : 'a ') + w;
const count = h => { let t = 0, a = 0; for (const c of h) { const k = c.id % 13; t += k ? Math.min(10, k + 1) : 11; if (!k) a++; } while (t > 21 && a--) t -= 10; return t; };
const row = (h, z) => h.map((c, i) => { const g = Math.min(W + .4, (VW > 15 ? 16 : 16.5) / Math.max(1, h.length - 1)); return [c, (i - (h.length - 1) / 2) * g, z, i * GAP * (g < W ? 1 : 0)]; });
const bjRows = () => VW > 15 ? [7.6, -7.2] : [10.4, -10.4];
const seat = (h, z, down) => all(row(h, z), ([c, x, zz, y]) => { const fresh = Math.abs(c.pose.p.x - home.x) < .3 && Math.abs(c.pose.p.z - home.z) < .3, up = c !== down; return move(c, flat(x, zz, y, 0, up), { dur: fresh ? 480 : 260, arc: fresh ? 3.6 : 0, ease: out }).then(() => { if (fresh) flick(.85); }); });
async function blackjack() {
  await gather(true); await mixUp(); const [zm, zd] = bjRows(); VW > 15 ? home.set(14.8, 0, -3.2) : home.set(0, 0, 0); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 })); const me = [], dl = [];
  for (let k = 0; k < 2; k++) { me.push(takeTop()); await seat(me, zm); dl.push(takeTop()); await seat(dl, zd, dl[1]); } bj = { me, dl }; const t = count(me);
  if (t === 21 || count(dl) === 21) return settle(); note = `You have ${t}. Dealer shows ${an(rankWord(dl[0]))}.`; setPlay([['Hit', hit, 1], ['Stand', settle]]); say();
}
async function hit() { if (!bj) return; const { me, dl } = bj; me.push(takeTop()); await seat(me, bjRows()[0]); const t = count(me); if (t >= 21) return settle(); note = `You have ${t}. Dealer shows ${an(rankWord(dl[0]))}.`; say(); }
async function settle() {
  const g = bj; if (!g) return; bj = null; setPlay(); const { me, dl } = g, zd = bjRows()[1], m = count(me); await flip(dl[1]); if (m <= 21 && !(m === 21 && me.length === 2)) while (count(dl) < 17) { await wait(260); dl.push(takeTop()); await seat(dl, zd); }
  const d = count(dl), nm = m === 21 && me.length === 2, nd = d === 21 && dl.length === 2; note = m > 21 ? `Bust at ${m}. Dealer wins.` : nm && nd ? 'Two blackjacks. A push.' : nm ? 'Blackjack! You win.' : nd ? 'Dealer has blackjack.' : d > 21 ? `Dealer busts at ${d}. You win with ${m}.` : m > d ? `You win, ${m} to ${d}.` : m < d ? `Dealer wins, ${d} to ${m}.` : `A push at ${m}.`; setPlay([['Deal again', blackjack, 1]]); say();
}
async function memory() {
  await gather(true); await mixUp(true); const wide = VW > 15, pairs = wide ? 6 : 4, ranks = shuffled([...Array(13).keys()]).slice(0, pairs), picks = shuffled(ranks.flatMap(k => shuffled([0, 1, 2, 3]).slice(0, 2).map(q => cards[q * 13 + k]))); deck = deck.filter(c => !picks.includes(c)); loose = picks;
  const spot = wide ? picks.map((c, i) => [(i % 6 - 2.5) * 6.85, i < 6 ? .1 : 9.2]) : [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([x, z]) => [x * 7.4, z * 10]); home.set(0, 0, wide ? -9.2 : 0); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 }));
  await all(picks, (c, i) => move(c, flat(spot[i][0], spot[i][1], 0, rnd(-.02, .02), false), { delay: i * 70, dur: 380, arc: 1.2, ease: out }).then(() => flick(.6))); mem = { cards: picks, open: [], tries: 0, left: pairs }; note = `Find ${pairs} pairs. Tap two cards.`; say();
}
async function peek(c) {
  const g = mem; if (!g || isUp(c)) return; await flip(c); g.open.push(c); if (g.open.length < 2) return; const [a, b] = g.open; g.open = []; g.tries++;
  if (a.id % 13 === b.id % 13) { g.left--; thud(.4); await all([a, b], x => move(x, copy(x.pose), { dur: 360, arc: 1.3 })); note = g.left ? `A pair of ${rankWord(a)}${rankWord(a) === '6' ? 'es' : 's'}. ${g.left} to go.` : `All pairs found in ${g.tries} tries.`; if (!g.left) { mem = null; setPlay([['Play again', memory, 1]]); } }
  else { note = 'No match.'; say(); await wait(700); await all([a, b], (x, i) => flip(x, i * 60)); note = `${g.left} ${g.left === 1 ? 'pair' : 'pairs'} to go. ${g.tries} ${g.tries === 1 ? 'try' : 'tries'} so far.`; } say();
}
async function highCard() {
  const wide = VW > 15, px = wide ? 4.2 : 3.7, pz = wide ? 5.4 : 1, hx = wide ? 14 : 7.4, hz = wide ? 5.4 : 12.4;
  if (!hc || deck.length < 2) { await gather(true); await mixUp(); home.set(0, 0, wide ? -6 : -10.5); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 })); hc = { me: [], tb: [], on: null }; }
  else if (hc.on) { const [a, b, w] = hc.on, to = [w < 0 ? hc.tb : hc.me, w > 0 ? hc.me : hc.tb]; await all([a, b], (c, i) => { const pile = to[i], y = pile.length; pile.push(c); return move(c, flat(pile === hc.me ? hx : -hx, hz, y * GAP, rnd(-.05, .05), false, y ? 0 : .5, .8), { delay: i * 70, dur: 360, arc: 2.4 }); }); flick(.6); }
  const g = hc, a = deck.pop(), b = deck.pop(); loose.push(a, b); await all([a, b], (c, i) => move(c, flat(i ? -px : px, pz, 0, rnd(-.03, .03), true), { delay: i * 160, dur: 480, arc: 4, ease: out }).then(() => flick(.9)));
  const v = c => c.id > 51 ? 20 : (c.id % 13 + 12) % 13, w = Math.sign(v(a) - v(b)); g.w = (g.w || 0) + (w > 0); g.l = (g.l || 0) + (w < 0); g.on = [a, b, w]; const score = g.w === g.l ? `Level at ${g.w} each.` : g.w > g.l ? `You lead ${g.w} to ${g.l}.` : `The table leads ${g.l} to ${g.w}.`;
  note = (w ? `Your ${rankWord(a)} ${w > 0 ? 'beats' : 'loses to'} ${an(rankWord(b))}. ` : `Two ${rankWord(a)}${rankWord(a) === '6' ? 'es' : 's'}, a tie. `) + score; setPlay([[deck.length < 2 ? 'New game' : 'Next card', highCard, 1]]); say();
}

/* ---------- a third set ---------- */
let py = null, kl = null, dp = null, hl = null, past = [], mong = { run: 0, sig: '' };
const playing = () => bj || mem || py || kl || dp || hl;
function endGames() { house = monte = bj = mem = hc = py = kl = dp = hl = null; marks([]); setPlay(); }
/* printed outlines that show where cards belong */
const markGeo = new THREE.PlaneGeometry(W, H), markTex = {}, markSet = new THREE.Group(); scene.add(markSet);
function marks(list) {
  if (!list.length && !markSet.children.length) return; markSet.children.forEach(m => m.material.dispose()); markSet.clear(); dirty = true;
  for (const [x, z, t = ''] of list) { if (!markTex[t]) markTex[t] = texture(cardCanvas(440, c => { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 8; c.beginPath(); c.roundRect(9, 9, CW - 18, CH - 18, 34); c.stroke(); if (t) { c.globalAlpha = .36; pip(c, t, CW / 2, CH / 2, 220, false, '#fff'); } })); const m = new THREE.Mesh(markGeo, new THREE.MeshBasicMaterial({ map: markTex[t], transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .006, z); m.renderOrder = -1; markSet.add(m); }
}
function bench(x, z) { const js = deck.filter(c => c.id > 51); if (!js.length) return Promise.resolve(); deck = deck.filter(c => c.id < 52); loose.push(...js); return all(js, (c, i) => move(c, flat(x, z, i * GAP, 0, false), { dur: 300 })); }

/* every new card goes on top, then underneath, then on top again */
async function mongean() {
  await gather(); const n = deck.length, src = [...deck].reverse(), fresh = inOrder(), chain = fresh || (mong.run && mong.sig === sig()), X = 4.7, lag = 50, dur = 300, total = n * lag + dur; slide(.3); home.set(0, 0, 0);
  await all(deck, (c, i) => { const P = inDeck(c, i); P.p.x -= X; return move(c, P, { dur: 320 }); }); let h = 0;
  await run(total, u => { const t = u * total, go = k => smooth(0, 1, (t - k * lag) / dur); let under = 0; for (let k = n - 1; k >= 0; k--) { const c = src[k], g = go(k), low = k > 0 && k % 2 === 0, base = low ? 0 : k, P = inDeck(c, 0), from = (n - 1 - k) * GAP; P.p.x += lerp(-X, X, g); P.p.y = T / 2 + lerp(from, (base + under) * GAP, low ? smooth(0, .45, g) : g) + (low ? 0 : Math.sin(PI * g) * 1.9); P.ao = [(k === n - 1 && g < .1) || (g > .9 && base + under < .5) ? .55 : 0, 1.3]; put(c, P); if (low) under += g; } while (h < n && t > h * lag + dur * .8) { h++; flick(.45); } });
  const pile = []; src.forEach((c, k) => k > 0 && k % 2 === 0 ? pile.unshift(c) : pile.push(c)); deck = pile; mong = { run: chain ? (fresh ? 1 : mong.run + 1) : 0, sig: sig() }; await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 340 })); thud(.6);
  note = n === 52 && mong.run ? (inOrder() ? 'Twelve Mongean shuffles, and the deck is back in order.' : `Mongean shuffle ${mong.run}. Twelve in a row restore a new deck.`) : 'Over, under, over, under.'; say();
}
/* two halves twisted into rosettes and pushed through each other */
async function rosette() {
  await gather(); const n = deck.length; let cut = 0; for (let i = 0; i < n; i++) cut += Math.random() < .5; cut = clamp(cut, n * .4 | 0, n * .6 | 0); const A = deck.slice(0, n - cut), B = deck.slice(n - cut), merged = []; let a = 0, b = 0;
  while (a < A.length || b < B.length) { const left = Math.random() * (A.length - a + B.length - b) < A.length - a, c = left ? A[a] : B[b]; c.r = { s: left ? -1 : 1, j: left ? a++ : b++, m: merged.length, n: left ? A.length : B.length }; merged.push(c); }
  const X = VW > 15 ? 7.4 : 6.1, at = (c, x, tw, m) => { const q = c.r; return flat(q.s * x, 0, lerp(q.j, q.m, m) * GAP, q.s * tw * q.j * PI / q.n, false, q.j ? .03 * tw : .5, .6); };
  slide(.3); await all(merged, c => move(c, at(c, X, 0, 0), { dur: 420, arc: c.r.s > 0 ? 1.6 : .1 })); slide(.7, 1.4); await run(800, u => merged.forEach(c => put(c, at(c, X, io(u), 0)))); let h = 0;
  await run(1250, u => { const e = io(u); merged.forEach(c => put(c, at(c, X * (1 - e), 1, smooth(0, .3, u)))); while (h < u * 26) { h++; flick(rnd(.2, .45)); } }); slide(.6, 1.3); await run(760, u => merged.forEach(c => put(c, at(c, 0, 1 - io(u), 1))));
  deck = merged; riffles++; thud(.7); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 220 })); note = 'A rosette mixes as well as one riffle.'; say();
}
/* two ribbons close into one, like a zip */
async function zipper() {
  await gather(); const n = deck.length, half = n >> 1, merged = []; for (let j = 0; j < half; j++) merged.push(deck[j], deck[half + j]); if (n & 1) merged.push(deck[n - 1]); ribSetup(n);
  const at = (c, e) => { const P = ribPose(c.s, rib.th); P.p.z += -rib.z - 1 + (c.r.m & 1 ? -1 : 1) * 5 * (1 - e); return P; }; merged.forEach((c, m) => { c.r = { m }; c.s = rib.S / 2 - m * rib.dx; }); slide(.9, 1.5);
  await all(merged, c => move(c, at(c, 0), { delay: (c.r.m >> 1) * 22, dur: 420, arc: .9 }).then(() => { if (c.r.m % 3 === 0) flick(.3); })); await wait(200); let h = 0;
  await run(1700, u => { merged.forEach(c => put(c, at(c, smooth(0, 1, (u * 1.28 - c.r.m / n) / .28)))); while (h < n && u * 1.28 > h / n + .24) { h++; flick(.3); } }); deck = merged; slide(.5, 1.5); await all(deck, (c, i) => move(c, inDeck(c, i), { delay: i * 5, dur: 400, arc: .3 + i * .008 })); thud(.6); note = 'Two ribbons, zipped into one.'; say();
}
/* more shapes to lay */
function lineOf(pts) { let L = 0; return pts.map((p, i) => { if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return [p[0], p[1], L]; }); }
function along(P, f) { const want = f * P[P.length - 1][2]; let i = 1; while (i < P.length - 1 && P[i][2] < want) i++; const a = P[i - 1], b = P[i], t = (want - a[2]) / Math.max(1e-6, b[2] - a[2]); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), b[0] - a[0], b[1] - a[1]]; }
const STAR = lineOf([...Array(11).keys()].map(i => { const q = i & 1 ? 5.6 : 14, a = i * PI / 5; return [q * Math.sin(a), -q * Math.cos(a)]; })), LOOP = lineOf([...Array(361).keys()].map(i => { const t = (i * 2 - 180) * PI / 360 * 1, a = t * 1, d = 1 + Math.sin(a) ** 2; return [Math.cos(a) / d, Math.sin(a) * Math.cos(a) / d]; }));
function starPath(k, n) { const [x, z] = along(STAR, (k + .5) / n); return { x, z: z + .6, yaw: Math.atan2(-x, -z), y: k * .012, th: .006 }; }
function loopPath(k, n) { const a = VW > 20 ? 16.4 : 12, [x, z, tx, tz] = along(LOOP, k / n); return VW > 15 ? { x: x * a, z: z * a * 1.25 + .6, yaw: Math.atan2(-tz, tx), y: k * .012, th: .006 } : { x: z * a * 1.1, z: x * a + .6, yaw: Math.atan2(-tx, tz), y: k * .012, th: .006 }; }
const star = () => trail('star', starPath, true), infinity = () => trail('infinity', loopPath, true);
async function waveRibbon() {
  if (mode !== 'ribbon' || loose.length) await ribbon(); if (!showing) await turnOver(); let h = 0; slide(.8, 1.2);
  await run(4200, u => { const k = u < .5 ? io(u * 2) : 1 - io(u * 2 - 1), head = lerp(-.16, 1.16, k), s = u < .5 ? 1 : -1; deck.forEach(c => { const P = ribPose(c.s, PI - rib.th), d = c.s / rib.S + .5 - head, b = s * 3.4 * Math.exp(-d * d / .0048), a = c.s / rib.R; P.p.x += Math.sin(a) * b; P.p.z -= Math.cos(a) * b; put(c, P); }); if (u * 60 > h) { h++; flick(.14); } }); say();
}
/* rockets of thirteen cards that burst and rain down */
async function fireworks() {
  await gather(); const n = deck.length, src = [...deck].reverse(), G = Math.ceil(n / 13), gap = 720, up = 620, fall = 1700, total = (G - 1) * gap + up + fall, B = [...Array(G).keys()].map(g => V((g % 2 ? 1 : -1) * rnd(.2, .42) * VW, rnd(9.5, 12.5), rnd(-4, 2))), boom = B.map(() => 0); if (G % 2) B[G - 1].x = 0; deck = []; loose = src;
  src.forEach((c, i) => { const g = i / 13 | 0, k = i % 13, y = 1 - 2 * (k + .5) / 13, w = Math.sqrt(1 - y * y), a = k * 2.39996; c.r = { g, k, i, d: V(w * Math.sin(a), y, w * Math.cos(a)), end: flat(rnd(-1, 1) * (VW - 3), rnd(-1, 1) * (VD - 1.5), i * .012, rnd(-PI, PI), Math.random() < .5, .22, .5), ax: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), w: rnd(1.5, 3) }; }); let low = 0;
  await run(total, u => { const t = u * total; for (const c of src) { const q = c.r, t0 = q.g * gap, rest = inDeck(c, n - 1 - q.i), b = B[q.g]; if (t < t0) { rest.ao = [q.i === n - 1 ? .55 : 0, 1.4]; put(c, rest); continue; } const v = (t - t0) / up;
      if (v < 1) { if (boom[q.g] === 0) { boom[q.g] = 1; burst(700, 6, up / 1000, .5, 'bandpass', 0, 4); } const e = out(v), P = rest; P.p.lerp(b, e); P.p.y += (q.k - 6) * GAP * 3 * v; P.q.premultiply(Q(AY, v * 9)); P.ao = [0, 1]; put(c, P); continue; }
      if (boom[q.g] === 1) { boom[q.g] = 2; thud(1.3); burst(1400, .4, .9, .5, 'bandpass', 0, .25); } const f = Math.min(1, (t - t0 - up) / fall), s = Math.sin(PI * Math.min(1, f * 1.1)), e = out(f); const P = { p: b.clone().lerp(q.end.p, smooth(0, 1, f)).addScaledVector(q.d, 5.4 * s * (1 - f * .4)), q: q.end.q.clone().premultiply(Q(q.ax, q.w * 2 * PI * (1 - e))), bx: [0, .03 * s, .03 * s], by: [0, 0, 0], ao: f > .97 ? q.end.ao : [0, .5] }; P.p.y = Math.max(q.end.p.y, lerp(b.y, q.end.p.y, f * f) + q.d.y * 5.4 * s * (1 - f)); put(c, f >= 1 ? copy(q.end) : P); } while (low < n && t > (low / 13 | 0) * gap + up + fall * .93) { low++; if (low % 2) flick(rnd(.3, .6)); } });
  cam.over = null; cam.lift = 0; cam.auto = 1; dirty = true; note = 'Happy New Year. Press Gather to clean up.'; say();
}

/* ---------- solitaire (Klondike, draw one) ---------- */
const KX = i => (i - 3) * 6.8, KZ = -9.6, redId = i => { const q = i / 13 | 0; return q === 1 || q === 3; };
const klButtons = () => setPlay([['Draw card', klDraw, 1], ['Undo', klUndo], ['New game', solitaire]]), klMarks = () => marks([[KX(0), KZ], [KX(1), KZ], ...SUITS.map((q, f) => [KX(3 + f), KZ, q]), ...[0, 1, 2, 3, 4, 5, 6].map(i => [KX(i), -.2])]);
async function solitaire() {
  await gather(true); await mixUp(true); await bench(KX(2), KZ); cards.forEach(c => c.key = null); const ids = deck.map(c => c.uid), cols = [...Array(7).keys()].map(() => ({ d: [], u: [] })); for (let r = 0; r < 7; r++) for (let j = r; j < 7; j++) (r === j ? cols[j].u : cols[j].d).push(ids.pop());
  kl = { stock: ids, waste: [], found: [[], [], [], []], cols, moves: 0 }; past = []; klMarks(); klButtons(); await klSync(true); klSay();
}
function klSay(t) { const home52 = kl.found.reduce((a, f) => a + f.length, 0); note = t || `${kl.moves} ${kl.moves === 1 ? 'move' : 'moves'}, ${home52} of 52 home.`; say(); }
async function klSync(first) {
  const jobs = [], go = (id, key, P) => { const c = cards[id]; if (c.key === key) return; c.key = key; jobs.push([c, P()]); }; home.set(KX(0), 0, KZ);
  kl.stock.forEach((id, i) => go(id, 's' + i, () => inDeck(cards[id], i))); kl.waste.forEach((id, i) => go(id, 'w' + i, () => flat(KX(1), KZ, i * GAP, 0, true, i ? 0 : .5))); kl.found.forEach((f, q) => f.forEach((id, i) => go(id, `f${q}-${i}`, () => flat(KX(3 + q), KZ, i * GAP, 0, true, i ? 0 : .5))));
  kl.cols.forEach((C, j) => { const room = VW > 15 ? 12.4 : 25, D = .85, U = 2, f = Math.min(1, room / Math.max(.1, C.d.length * D + (C.u.length - 1) * U)); [...C.d, ...C.u].forEach((id, i) => { const up = i >= C.d.length, z = -.2 + f * (Math.min(i, C.d.length) * D + Math.max(0, i - C.d.length) * U); go(id, `c${j}-${i}-${up}-${f.toFixed(3)}`, () => flat(KX(j), z, i * GAP, 0, up, .34, .4)); }); });
  deck = kl.stock.map(i => cards[i]); const away = new Set([...deck, ...shoe]); loose = cards.filter(c => c.on && !away.has(c));
  await all(jobs, ([c, P], i) => { const a = isUp(c), b = tmp.set(0, 0, 1).applyQuaternion(P.q).y > 0, far = c.pose.p.distanceTo(P.p); return move(c, P, { delay: first ? i * 26 : Math.min(i * 14, 260), dur: first ? 380 : 230, arc: a !== b ? 3.3 : far > 1 ? 1 : 0, ease: out }).then(() => { if (i < 30) flick(.5); }); });
}
function klAt(id) { if (kl.waste[kl.waste.length - 1] === id) return { z: 'w' }; for (let f = 0; f < 4; f++) if (kl.found[f][kl.found[f].length - 1] === id) return { z: 'f', f }; for (let j = 0; j < 7; j++) { const k = kl.cols[j].u.indexOf(id); if (k >= 0) return { z: 'c', j, k }; } return null; }
function klMove(id, to) {
  const a = klAt(id); if (!a) return false; const pack = a.z === 'c' ? kl.cols[a.j].u.slice(a.k) : [id], okF = pack.length === 1 && a.z !== 'f' && kl.found[id / 13 | 0].length === id % 13, okC = j => { if (a.z === 'c' && a.j === j) return false; const u = kl.cols[j].u, t = u[u.length - 1]; return t === undefined ? id % 13 === 12 : redId(t) !== redId(id) && t % 13 === id % 13 + 1; };
  let d = null; if (to) d = to.f ? (okF ? 'f' : null) : okC(to.c) ? to.c : null; else if (okF) d = 'f'; else { const o = [0, 1, 2, 3, 4, 5, 6].filter(okC), full = o.find(j => kl.cols[j].u.length); d = full !== undefined ? full : o.length && (a.z !== 'c' || a.k > 0 || kl.cols[a.j].d.length) ? o[0] : null; }
  if (d === null) return false; past.push(JSON.stringify(kl)); if (a.z === 'c') { const C = kl.cols[a.j]; C.u.length = a.k; if (!C.u.length && C.d.length) C.u.push(C.d.pop()); } else if (a.z === 'w') kl.waste.pop(); else kl.found[a.f].pop();
  if (d === 'f') kl.found[id / 13 | 0].push(id); else kl.cols[d].u.push(...pack); kl.moves++; return true;
}
async function klAfter() {
  if (!kl.stock.length && !kl.waste.length && kl.cols.every(C => !C.d.length)) for (let on = true; on && kl;) { on = false; for (const C of kl.cols) { const id = C.u[C.u.length - 1]; if (id !== undefined && klMove(id, { f: 1 })) { on = true; await klSync(); break; } } }
  if (kl && kl.found.every(f => f.length === 13)) { const m = kl.moves; kl = null; marks([]); note = `Solved in ${m} moves.`; setPlay([['New game', solitaire, 1]]); say(); } else if (kl) klSay();
}
async function klDraw() { if (!kl) return; if (!kl.stock.length && !kl.waste.length) return klSay('No cards left to draw.'); past.push(JSON.stringify(kl)); if (kl.stock.length) kl.waste.push(kl.stock.pop()); else { kl.stock = kl.waste.reverse(); kl.waste = []; } kl.moves++; await klSync(); klSay(); }
async function klUndo() { if (!kl) return; if (!past.length) return klSay('Nothing to undo.'); kl = JSON.parse(past.pop()); await klSync(); klSay(); }
async function klTap(c) { if (!kl) return; if (deck.includes(c)) return klDraw(); if (klMove(c.id)) { await klSync(); await klAfter(); } else klSay('No move for that card.'); }
function klLift() { const c = drag.c, a = klAt(c.id); if (!a) return false; drag.run = (a.z === 'c' ? kl.cols[a.j].u.slice(a.k) : [c.id]).map(i => cards[i]); drag.run.forEach(x => { x.k++; x.key = null; }); aim(drag.x, drag.y); const g = atHeight(2.6), p = c.pose.p; drag.off = V(clamp(p.x - g.x, -3, 3), 0, clamp(p.z - g.z, -4.4, 4.4)); canvas.style.cursor = 'grabbing'; slide(.12); return true; }
function klCarry(dt) { aim(drag.px, drag.py); const g = atHeight(2.6).add(drag.off), k = 1 - Math.exp(-dt / 40); drag.run.forEach((c, i) => { const P = c.pose; P.p.lerp(tmp.set(g.x, 2.6 + i * GAP, g.z + i * 2), k); P.ao = [0, 1]; apply(c); }); }
function klDrop(d) { canvas.style.cursor = 'grab'; if (!kl) return; const { x, z } = d.run[0].pose.p, to = z < -5 ? { f: 1 } : { c: clamp(Math.round(x / 6.8) + 3, 0, 6) }, ok = klMove(d.run[0].id, to); act(async () => { await klSync(); if (ok) await klAfter(); }); }

/* ---------- pyramid solitaire: clear pairs that add up to 13 ---------- */
const PYX = [-20, -13.2, 20], PYZ = -8.7, pyButtons = () => setPlay([['Draw card', pyDraw, 1], ['New game', pyramid]]);
async function pyramid() {
  await gather(true); await mixUp(true); await bench(PYX[2], PYZ); home.set(PYX[0], 0, PYZ); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 300 })); const cells = []; marks([[PYX[0], PYZ], [PYX[1], PYZ]]);
  for (let r = 0; r < 7; r++) for (let c = 0; c <= r; c++) { const card = takeTop(); cells.push({ card, r, c, gone: false }); } await all(cells, (q, i) => { q.card.rest = flat((q.c - q.r / 2) * 6.5, -7 + q.r * 2.5, q.r * .045, 0, true, .4, .45); return move(q.card, copy(q.card.rest), { delay: i * 62, dur: 420, arc: 3.6, ease: out }).then(() => flick(.6)); });
  py = { cells, waste: [], out: loose.filter(c => c.id > 51).length, sel: null }; pyButtons(); pySay('Clear pairs that add up to 13. Kings go alone.');
}
function pySay(t) { const left = py.cells.filter(q => !q.gone).length; note = t || `${left} ${left === 1 ? 'card' : 'cards'} left in the pyramid.`; say(); }
const pip13 = c => c.id % 13 + 1;
async function pyDrop() { const c = py && py.sel; if (!c) return; py.sel = null; await move(c, copy(c.rest), { dur: 160 }); }
async function pyOut(list) { py.sel = null; for (const c of list) { const q = py.cells.find(x => x.card === c); if (q) q.gone = true; else py.waste = py.waste.filter(x => x !== c); } await all(list, (c, i) => move(c, flat(PYX[2], PYZ, py.out++ * GAP, c.jit[2] * 3, false, .2, .5), { delay: i * 70, dur: 420, arc: 3.4 }).then(() => flick(.7))); if (py.cells.every(q => q.gone)) { py = null; marks([]); note = 'Pyramid cleared. Well played.'; setPlay([['New game', pyramid, 1]]); say(); } else pySay(); }
async function pyTap(c) {
  if (!py) return; if (deck.includes(c)) return pyDraw(); const q = py.cells.find(x => x.card === c), open = q ? !q.gone && !py.cells.some(x => !x.gone && x.r === q.r + 1 && (x.c === q.c || x.c === q.c + 1)) : c === py.waste[py.waste.length - 1]; if (q && q.gone || !q && !py.waste.includes(c)) return; if (!open) return pySay('That card is still covered.');
  if (pip13(c) === 13) { await pyDrop(); return pyOut([c]); } if (py.sel === c) return pyDrop(); if (py.sel && pip13(py.sel) + pip13(c) === 13) return pyOut([py.sel, c]); await pyDrop(); py.sel = c; const P = copy(c.rest); P.p.y += 1.1; P.p.z -= .5; P.ao = [0, .5]; flick(.4); await move(c, P, { dur: 160 }); pySay(`${rankWord(c)[0].toUpperCase() + rankWord(c).slice(1)} needs ${an(rankWord({ id: 12 - pip13(c) }))}.`);
}
async function pyDraw() { if (!py) return; await pyDrop(); if (!deck.length) { if (!py.waste.length) return pySay('The stock is empty.'); deck = [...py.waste].reverse(); loose = loose.filter(c => !py.waste.includes(c)); py.waste = []; slide(.3); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 360, arc: 3 })); return pySay('Stock turned over.'); } const c = takeTop(); c.rest = flat(PYX[1], PYZ, py.waste.length * GAP, 0, true, py.waste.length ? 0 : .5); py.waste.push(c); await move(c, copy(c.rest), { dur: 340, arc: 3.4 }); flick(.8); pySay(); }

/* ---------- higher or lower, and draw poker ---------- */
const cap = t => t[0].toUpperCase() + t.slice(1), high = c => (c.id % 13 + 12) % 13;
async function hiLo() { await gather(true); await mixUp(); const x = VW > 15 ? 5.4 : 4.3; home.set(-x, 0, 0); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 })); const c = takeTop(); await move(c, flat(x, 0, 0, 0, true), { dur: 460, arc: 3.8, ease: out }); flick(.9); hl = { c, run: 0, n: 1 }; hlAsk(''); }
function hlAsk(t) { note = `${t}${cap(rankWord(hl.c))}. Higher or lower?`; setPlay([['Higher', () => hlCall(1), 1], ['Lower', () => hlCall(-1)]]); say(); }
async function hlCall(d) { if (!hl) return; const c = takeTop(), w = Math.sign(high(c) - high(hl.c)); await move(c, flat(VW > 15 ? 5.4 : 4.3, 0, hl.n++ * GAP, rnd(-.03, .03), true, .2, .4), { dur: 480, arc: 3.8, ease: out }); flick(.9); hl.c = c; if (w === d) hl.run++; set.hilo = Math.max(set.hilo || 0, hl.run); keep(); if ((w === d || !w) && deck.some(x => x.id < 52)) return hlAsk(w ? `Right, ${hl.run} in a row. ` : 'The same, no harm done. '); note = w === d ? `You ran out the deck with ${hl.run} in a row!` : `${cap(an(rankWord(c)))}. Your run was ${hl.run}, your best is ${set.hilo}.`; hl = null; setPlay([['Play again', hiLo, 1]]); say(); }
const dpAt = (i, held) => { const g = Math.min(W + .4, (2 * VW - W - .6) / 4); return flat((i - 2) * g, (VW > 15 ? 6.4 : 7) - (held ? 1.9 : 0), g < W ? i * GAP : 0, 0, true); };
async function drawPoker() { await gather(true); await mixUp(true); home.set(0, 0, VW > 15 ? -5.4 : -8); await all(deck, (c, i) => move(c, inDeck(c, i), { dur: 260 })); const h = [0, 1, 2, 3, 4].map(takeTop); await all(h, (c, i) => move(c, dpAt(i), { delay: i * 120, dur: 440, arc: 3.6, ease: out }).then(() => flick(.8))); dp = { h, held: new Set(), draw: false }; note = `${cap(rate(h).name)}. Tap the cards to keep, then press Draw.`; setPlay([['Draw', dpDraw, 1]]); say(); }
async function dpTap(c) { const i = dp ? dp.h.indexOf(c) : -1; if (i < 0) return; dp.held.has(c) ? dp.held.delete(c) : dp.held.add(c); flick(.5); await move(c, dpAt(i, dp.held.has(c)), { dur: 170 }); note = dp.held.size ? `Keeping ${dp.held.size}. Press Draw for ${5 - dp.held.size ? (5 - dp.held.size) + ' new' : 'the result'}.` : 'Tap the cards to keep, then press Draw.'; say(); }
async function dpDraw() { if (!dp) return; const { h, held } = dp, x = VW > 15 ? -9 : -7.8; dp = null; setPlay(); const out2 = h.filter(c => !held.has(c)); await all(out2, (c, i) => move(c, flat(x, home.z, i * GAP, rnd(-.05, .05), false, i ? 0 : .5), { delay: i * 60, dur: 360, arc: 3 })); const now5 = h.map(c => held.has(c) ? c : takeTop()); await all(now5, (c, i) => move(c, dpAt(i), { delay: held.has(c) ? 0 : i * 110, dur: 420, arc: held.has(c) ? 0 : 3.6, ease: out }).then(() => { if (!held.has(c)) flick(.8); })); note = `You finish with ${rate(now5).name}.`; setPlay([['Deal again', drawPoker, 1]]); say(); }

/* ---------- 4K close-up ---------- */
let insp = null, hiBack = null, hiFoil = null; const hiH = () => Math.min(maxTex, touch ? 3072 : 4096, L.hi);
const dim = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x020604, transparent: true, opacity: 0, depthWrite: false })); dim.visible = false; scene.add(dim);
function lensPose() {
  const s = insp, t = Math.tan(camera.fov * PI / 360), D = Math.max(H / 2 / (t * .74), W / 2 / (t * camera.aspect * .84)) / s.zoom, q = camera.quaternion.clone(), f = V(0, 0, -1).applyQuaternion(q);
  const off = V(s.ox, s.oy + .15 / s.zoom, 0).applyQuaternion(q); return { p: camera.position.clone().addScaledVector(f, D).add(off), q: q.multiply(Q(AX, s.rx)).multiply(Q(AY, s.ry)), bx: [0, .004, .004], by: [0, 0, 0], ao: [0, 1] };
}
async function openLens(c) {
  if (insp || !c) return; insp = { c, back: null, rx: -.06, ry: .1, zoom: 1, ox: 0, oy: 0, live: false }; tuneShow(false); insp.back = copy(c.pose); c.k++; c.hot = false; c.h = 0;
  $('dock').hidden = true; $('lens').hidden = false; $('hint').hidden = true; $('lenstext').textContent = cardName(c.id); dim.visible = true; slide(.2);
  run(380, u => { dim.material.opacity = .78 * u; dirty = true; }); await move(c, lensPose(), { dur: 560, ease: out }); if (insp && insp.c === c) { insp.live = true; await sharpen(); }
}
async function sharpen() {
  const s = insp; await pause(30); if (insp !== s) return; const d = DECKS[set.deck], cv = cardCanvas(hiH(), x => drawFace(x, s.c.id)), size = `${cv.width} × ${cv.height}`; s.hi = texture(cv, true);
  if (!lens.meshes) { const f = bendable(new THREE.MeshPhysicalMaterial(paper())), b = bendable(new THREE.MeshPhysicalMaterial(paper())), e = bendable(new THREE.MeshStandardMaterial({ map: edgeTex, roughness: .85 })); for (const m of [f, b]) { m.normalScale.set(.3, .3); m.clearcoatNormalScale.set(.42, .42); } lens.mats = [f, b, e]; const A = pool(FINE.face, f, 1); lens.meshes = [A, pool(FINE.back, b, 1, A.u), pool(FINE.edge, e, 1, A.u)]; scene.add(...lens.meshes); }
  if (!hiBack) { hiBack = texture(cardCanvas(hiH(), x => deckBack(x, d, set.back, 1)), true); if (d.foil) hiFoil = texture(cardCanvas(2048, x => deckBack(x, d, set.back, 1, true)), true, true); }
  const [f, b, e] = lens.mats; f.map = s.hi; b.map = hiBack; b.metalnessMap = hiFoil; b.metalness = hiFoil ? 1 : 0; e.color.copy(mats.edge.color); f.needsUpdate = b.needsUpdate = true; lens.on = s.c; lens.meshes.forEach(m => m.visible = true); apply(s.c); $('lenstext').textContent = `${cardName(s.c.id)}. Artwork at ${size} pixels. Drag to tilt, scroll or pinch to zoom.`; dirty = true;
}
function soften(s) { if (lens.on) { lens.on = null; lens.meshes.forEach(m => m.visible = false); } apply(s.c); if (s.hi) s.hi.dispose(); }
function flipLens() { const s = insp; if (!s) return; const a = s.ry, b = a + PI; flick(.8); return run(460, u => { if (insp === s) { s.ry = lerp(a, b, io(u)); put(s.c, lensPose()); } }); }
async function stepLens(d) {
  const s = insp; if (!s || !s.live) return; s.live = false; const list = cards.filter(c => c.on && c.d === s.c.d), n = list[(list.indexOf(s.c) + d + list.length) % list.length]; soften(s); s.hi = null; move(s.c, s.back, { dur: 360 }); s.c = n; s.back = copy(n.pose); n.k++; s.rx = -.06; s.ry = .1; s.zoom = 1; s.ox = s.oy = 0; $('lenstext').textContent = cardName(n.id); slide(.2); await move(n, lensPose(), { dur: 440, ease: out }); if (insp === s && s.c === n) { s.live = true; await sharpen(); }
}
async function closeLens() {
  const s = insp; if (!s) return; insp = null; soften(s); if (hiBack) { hiBack.dispose(); hiBack = null; } if (hiFoil) { hiFoil.dispose(); hiFoil = null; } $('dock').hidden = false; $('lens').hidden = true; $('hint').hidden = !$('play').hidden; run(300, u => { dim.material.opacity = .78 * (1 - u); if (u === 1) dim.visible = !!insp; dirty = true; }); await move(s.c, s.back, { dur: 440 }); flick(.5);
}

/* ---------- camera ---------- */
/* in the game library the buttons Smaller and Full screen belong to the library's own page: they get a place of their own, so they never lie on ours */
const shell = (() => { try { return parent !== window && parent.__screenShell || null; } catch (e) { return null; } })();
function corner() {
  let w = 0; try { const c = shell && shell.doc.body.classList.contains('whole') && shell.doc.getElementById('corner'); if (c) w = Math.ceil(c.offsetWidth * (innerWidth / parent.innerWidth || 1)); } catch (e) { } const s = document.documentElement.style, was = s.getPropertyValue('--cornerx') + s.getPropertyValue('--cornery'), wide = innerWidth > 1240, top = $('top'), a = w && wide ? w + 14 + 'px' : '0px', b = w && !wide ? '46px' : '0px';
  const pan = w ? '42px' : '0px'; if (s.getPropertyValue('--panely') !== pan) s.setProperty('--panely', pan); if (s.getPropertyValue('--cornerx') !== a) s.setProperty('--cornerx', a); if (s.getPropertyValue('--cornery') !== b) s.setProperty('--cornery', b); const u = top && !top.hidden ? Math.round(top.getBoundingClientRect().bottom + 6) + 'px' : '60px'; if (s.getPropertyValue('--under') !== u) s.setProperty('--under', u); if (was !== a + b && started) fit();
}
setInterval(corner, 700); addEventListener('resize', () => setTimeout(corner, 60)); setTimeout(corner, 0);
const ABOVE = PI / 2 - 1e-4, cam = { auto: 1, over: null, h: 0, yaw: 0, pitch: ABOVE, zoom: 1, y: 0, p: ABOVE, z: 1, dist: 50, ease: 260, tz: 0, off: 0, oy: 0 }; let size = [0, 0], dockH = 110;
function fit() {
  const w = innerWidth, h = innerHeight, a = w / h; size = [w, h]; if (other) { other.fit(w, h, ...other.room()); resolution(true); dirty = true; return; } camera.aspect = a; VW = a > 1.2 ? 21 : a > .85 ? 16.5 : 11.8; VD = a > 1.2 ? 12 : a > .85 ? 13 : 17; if (stage.on) { stage.fit(w, h); resolution(true); dirty = true; checkTable(); return; }
  const t = Math.tan(camera.fov * PI / 360); cam.dist = Math.max((VW + .8) / (t * a) * 1.1, VD * .93 / t); cam.bias = (VW > 15 ? 1.7 : 1) - (set.decks > 1 ? 2.3 : 0); if (!$('dock').hidden) dockH = $('dock').offsetHeight; const top = VW > 15 ? 46 : 150, room = Math.max(h * .4, h - dockH - top); cam.dist = Math.max(cam.dist, VD * .98 / t * h / room) * (set.decks > 1 ? 1.14 : 1); cam.oy = (dockH - top) / 2; camera.setViewOffset(w, h, 0, cam.oy + cam.off, w, h); camera.updateProjectionMatrix(); resolution(true); dirty = true; checkTable();
}
function checkTable() { if (!started) return; const q = tableSize(); if (q.x !== TB.x || q.z0 !== TB.z0 || q.z1 !== TB.z1 || boardWanted() !== boardNow) { clearTimeout(refit); refit = setTimeout(() => applyBoard(boardWanted(), boardWanted() !== boardNow).then(() => { if (stage.on) fit(); }), 120); } }
let started = false, refit = 0;
let sheen = -1; function gloss(p) { const g = 1 - smooth(1, 1.5, p); if (Math.abs(g - sheen) < .01) return; sheen = g; for (const m of [mats.back, ...mats.face]) { m.clearcoat = .05 + .27 * g; m.specularIntensity = .28 + .72 * g; m.envMapIntensity = .2 + .14 * g; } }
function look() { if (other) return other.look(); gloss(stage.on ? stage.geo.p : cam.p); if (stage.on) { fill.intensity = .6; fill.color.setHex(0xdfe9ff).multiply(bounce); return stage.look(); } const d = cam.dist / cam.z, c = Math.cos(cam.p), tz = cam.bias + cam.tz; if (camera.view && Math.abs(camera.view.offsetY - cam.oy - cam.off) > .01) camera.setViewOffset(size[0], size[1], 0, cam.oy + cam.off, size[0], size[1]); camera.position.set(Math.sin(cam.y) * c * d, Math.sin(cam.p) * d + cam.h, Math.cos(cam.y) * c * d + tz); camera.lookAt(0, cam.h, tz); camera.updateMatrixWorld(); { const near = dim.visible ? 3 : clamp((camera.position.y - 26) * .6, 3, 40); if (Math.abs(near - camera.near) > camera.near * .04) { camera.near = near; camera.updateProjectionMatrix(); } } { const k = 1 - smooth(.45, 1.25, cam.p); fill.intensity = .55 + 1.3 * k; fill.color.setRGB(lerp(.738, 1, k), lerp(.815, .9, k), lerp(1, .78, k)).multiply(bounce); } if (dim.visible) { dim.quaternion.copy(camera.quaternion); dim.position.copy(camera.position).addScaledVector(tmp.set(0, 0, -1).applyQuaternion(camera.quaternion), Math.min(cam.dist * .62, 30)); } }

/* stills are drawn at full 4K; while things move the size adapts to the graphics card */
let ratio = 0, moving = 0, ceiling = 9, samples = [], slow = 0;
const fullRatio = () => { const m = Math.max(...size), dpr = Math.min(devicePixelRatio, 2), long = touch && gpu.pick !== 3 || set.uhd === false ? 0 : L.long; return Math.min(Math.min(maxTex, 4096) / m, Math.max(long / m, dpr), Math.sqrt(L.mp * 1e6 / (size[0] * size[1]))); };
function resolution(full) { const f = fullRatio(); if (gone) return; if (!moving) moving = Math.min(f, Math.max(1, Math.min(devicePixelRatio, L.long ? 2 : 1))); const r = full ? f : Math.min(f, moving); if (Math.abs(r - ratio) > .01 || full === true && renderer.domElement.width !== Math.floor(size[0] * r)) { ratio = r; renderer.setPixelRatio(r); renderer.setSize(size[0], size[1], false); } if (full) $('res').textContent = `Drawing ${canvas.width} × ${canvas.height} pixels when still.`; }

/* ---------- hands on ---------- */
const ray = { o: V(0, 0, 0), d: V(0, 0, 0) }; let hover = null, drag = null, lastTap = { t: 0 }; const fingers = new Map(); let pinch = 0;
function aim(x, y) { ray.o.copy(camera.position); ray.d.set(x / size[0] * 2 - 1, 1 - y / size[1] * 2, .5).unproject(camera).sub(ray.o).normalize(); }
function atHeight(y) { const k = (y - ray.o.y) / ray.d.y; return V(ray.o.x + ray.d.x * k, y, ray.o.z + ray.d.z * k); }
function pick() {
  let best = null, bt = 1e9; const o = V(0, 0, 0), d = V(0, 0, 0), q = new THREE.Quaternion();
  for (const c of cards) { if (!c || !c.on) continue; q.copy(c.pose.q).invert(); o.copy(ray.o).sub(c.pose.p).applyQuaternion(q); d.copy(ray.d).applyQuaternion(q); if (Math.abs(d.z) < 1e-4) continue; const t = -o.z / d.z; if (t <= 0 || t >= bt) continue; const x = o.x + d.x * t, y = o.y + d.y * t; if (Math.abs(x) < W / 2 && Math.abs(y) < H / 2) { bt = t; best = c; } }
  if (best && mode === 'deck' && deck.includes(best)) best = deck[deck.length - 1]; return best;
}
hear('pointerdown', e => {
  wake(); tuneShow(false); if (stage.on) return; try { canvas.setPointerCapture(e.pointerId); } catch (x) { } fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); if (drag && drag.c && drag.on) drag.run ? klDrop(drag) : drop(); drag = null; return; }
  aim(e.clientX, e.clientY); drag = { c: insp || busy ? null : pick(), x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, on: false, t: performance.now() };
});
hear('pointermove', e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomBy(d / pinch); pinch = d; return; }
  if (!drag) { if (e.pointerType === 'mouse' && !insp && !stage.on) { aim(e.clientX, e.clientY); const c = busy ? null : pick(); canvas.style.cursor = c ? 'pointer' : 'grab'; if (hover !== c) { if (hover) hover.hot = false; hover = c; if (c && mode !== 'deck' && deck.includes(c)) { c.hot = true; } dirty = true; } } return; }
  const dx = e.clientX - drag.px, dy = e.clientY - drag.py; drag.px = e.clientX; drag.py = e.clientY;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.on = true; if (drag.c && shoe.includes(drag.c)) { drag = null; return; } if (drag.c && playing()) { if (!(kl && klLift())) { drag = null; return; } } else if (drag.c && house && house.includes(drag.c)) { drag = null; act(topple); return; } if (drag.c) { if (monte && monte.includes(drag.c)) monte = null; lift(); } }
  if (!drag.on) return;
  if (insp) { if (insp.live) { const s = insp; if (s.zoom > 1.4 && !e.shiftKey) { const k = 2 * Math.tan(camera.fov * PI / 360) * (s.c.pose.p.distanceTo(camera.position)) / size[1]; s.ox = clamp(s.ox + dx * k, -4, 4); s.oy = clamp(s.oy - dy * k, -5, 5); } else { s.ry += dx * .008; s.rx = clamp(s.rx + dy * .008, -1.2, 1.2); } put(s.c, lensPose()); } }
  else if (!drag.c) { cam.ease = 80; if (cam.over) { cam.yaw = cam.over.y; cam.pitch = cam.over.p; cam.over = null; } cam.yaw = clamp(cam.yaw - dx * .005, -1.3, 1.3); cam.pitch = clamp(cam.pitch + dy * .005, .32, ABOVE); dirty = true; }
});
function lift() { let c = drag.c; cam.ease = 260; cam.auto = 1; const i = deck.indexOf(c); if (i >= 0) { deck.splice(i, 1); loose.push(c); note = ''; if (!deck.length) mode = 'deck'; say(); } c.k++; c.hot = false; c.h = 0; canvas.style.cursor = 'grabbing'; aim(drag.x, drag.y); const g = atHeight(Math.max(2.4, c.pose.p.y)); drag.up = isUp(c) || mode === 'fan' && showing && i >= 0; tmp.set(0, 1, 0).applyQuaternion(c.pose.q); drag.yaw = i >= 0 ? 0 : Math.atan2(-tmp.x, -tmp.z); drag.off = V(clamp(c.pose.p.x - g.x, -2.5, 2.5), 0, clamp(c.pose.p.z - g.z, -3.5, 3.5)); drag.v = V(0, 0, 0); slide(.12); }
function carry(dt) { const c = drag.c; aim(drag.px, drag.py); const g = atHeight(2.4).add(drag.off), P = c.pose, k = 1 - Math.exp(-dt / 45), old = P.p.clone(); P.p.lerp(g, k); const v = P.p.clone().sub(old).divideScalar(Math.max(1, dt)); drag.v.lerp(v, .35); const s = drag.v; P.q.slerp(Q(AZ, clamp(-s.x * 4, -.5, .5)).multiply(Q(AX, clamp(s.z * 4, -.5, .5))).multiply(Q(AY, drag.yaw)).multiply(drag.up ? UP : DOWN), k); const b = clamp(s.length() * .5, 0, .05) * (drag.up ? -1 : 1); P.bx = [0, b, b]; P.by = [0, 0, 0]; P.ao[0] *= .8; apply(c); }
function drop() {
  const c = drag.c, far = clamp(drag.v.length() * 900, 0, 16), x = clamp(c.pose.p.x + drag.v.x * 170, -VW - 1, VW + 1), z = clamp(c.pose.p.z + drag.v.z * 170, -VD - 2, VD + 4); canvas.style.cursor = 'grab';
  if (mode === 'deck' && deck.length && Math.hypot(x - home.x, z - home.z) < 2.6) { loose.splice(loose.indexOf(c), 1); deck.push(c); move(c, inDeck(c, deck.length - 1), { dur: 300, arc: drag.up ? 3 : 0 }).then(() => flick(.8)); say(); return; }
  move(c, flat(x, z, restHeight(x, z, drag.yaw, c), drag.yaw, drag.up), { dur: 240 + far * 14, ease: out }).then(() => flick(.8)); if (far > 2) slide(.25);
}
function release(e) {
  fingers.delete(e.pointerId); const d = drag; if (!d) return; if (d.on) { if (d.run) { drag = null; return klDrop(d); } if (d.c) drop(); drag = null; return; } drag = null; if (e.type === 'pointercancel' || insp) return; const c = d.c, t = performance.now(); if (busy) return; if (!c) { if (kl || py) { aim(d.x, d.y); const g = atHeight(0); if (Math.abs(g.x - home.x) < W / 2 && Math.abs(g.z - home.z) < H / 2) act(kl ? klDraw : pyDraw); } return; }
  if (shoe.includes(c)) { if (!playing()) act(swapPacket); return; } if (lastTap.c === c && t - lastTap.t < 340 && !playing()) { lastTap = { t: 0 }; if (!isUp(c) || anims.size) flat0(c); openLens(c); return; }
  if (kl) act(() => klTap(c)); else if (py) act(() => pyTap(c)); else if (dp) act(() => dpTap(c)); else if (hl) return; else if (bj && deck.includes(c)) act(hit); else if (mem) { if (mem.cards.includes(c)) act(() => peek(c)); } else if (deck.includes(c)) { const top = c; draw(c); lastTap = { c: top, t }; } else if (monte && monte.includes(c)) act(() => guess(c)); else if (house && house.includes(c)) act(topple); else { flip(c); lastTap = { c, t }; }
}
/* a double tap interrupts the flip it started: settle the card face up first */
function flat0(c) { c.k++; tmp.set(0, 1, 0).applyQuaternion(c.pose.q); const yaw = Math.atan2(-tmp.x, -tmp.z), i = loose.indexOf(c); if (i < 0) return; const p = c.pose.p; put(c, flat(p.x, clamp(p.z, -VD, VD + 4), restHeight(p.x, p.z, yaw, c), Number.isFinite(yaw) ? yaw : 0, true)); }
hear('pointerup', release); hear('pointercancel', release);
hear('pointerleave', () => { if (hover) { hover.hot = false; hover = null; dirty = true; } });
function zoomBy(k) { if (stage.on) return; if (insp) { if (!insp.live) return; insp.zoom = clamp(insp.zoom * k, .7, 7); if (insp.zoom < 1.4) { insp.ox *= .8; insp.oy *= .8; } put(insp.c, lensPose()); } else { cam.ease = 80; cam.zoom = clamp(cam.zoom * k, .6, 3.2); } dirty = true; }
hear('wheel', e => { e.preventDefault(); zoomBy(Math.exp(-clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
hear('contextmenu', e => e.preventDefault());

/* ---------- buttons ---------- */
let busy = false, next = null;
async function act(f) { wake(); if (busy) { next = f; return; } busy = true; if (hover) hover.hot = false; if (insp) await closeLens(); cam.ease = 260; const w = VIEW.get(f) || (!ACTS.some(a => a[1] === f) && (kl ? VIEW.get(solitaire) : py && VIEW.get(pyramid))) || [1, 1], z = w[VW < 15 ? 1 : 0]; cam.auto = typeof z === 'function' ? z() : z; const o = w[2]; cam.over = o ? { y: o.y, p: o.p } : null; cam.lift = o ? o.h : 0; try { await f(); } catch (e) { console.error(e); } busy = false; if (next) { const g = next; next = null; act(g); } }
function start49(id) { return async () => gamesPanel.play(id, { auto: true }); }
const GROUPS = {
  Shuffle: [['Riffle', riffle, 'r'], ['Overhand', overhand, 'o'], ['Faro', faro, 'p'], ['Wash', wash, 'w'], ['Piles', piles, 'e'], ['Cut', cutDeck, 'c'], ['One-hand', oneHand, 'h'], ['Mongean', mongean, '8'], ['Rosette', rosette, '9'], ['Zipper', zipper, '0'], ['Hindu', hindu, '^h'], ['Strip', strip, '^s'], ['Milk', milk, '^m'], ['Down under', downUnder, '^u'], ['Pinwheel', pinwheel, '^p'], ['Braid', braid, '^b'], ['Magnet', magnet, '^g'], ['Rain', rain, '^r']],
  Spread: [['Ribbon', ribbon, 'b'], ['Fan', fanOut, 'f'], ['Circle', circle, 'i'], ['Butterfly', butterfly, 'u'], ['Spiral', spiral, 'j'], ['Heart', heart, 'v'], ['Star', star, '-'], ['Infinity', infinity, '='], ['Wave', waveRibbon, '['], ['Sort', sortDeck, 'a'], ['Rainbow', rainbow, '^a'], ['Flower', flower, '^f'], ['Diamond', diamondLine, '^d'], ['Zigzag', zigzag, '^z'], ['Sunburst', sunburst, '^o'], ['Moon', moon, '^n'], ['Checkers', checkers2, '^c'], ['Pyramid', tiers, '^y']],
  Flourish: [['Spring', spring, 's'], ['Dribble', dribble, 'l'], ['Boomerang', boomerang, 'm'], ['Tornado', tornado, 'n'], ['Fountain', fountain, '1'], ['Snake', snake, '2'], ['Globe', globe, '3'], ['Dominoes', dominoes, '4'], ['Fireworks', fireworks, ']'], ['Card house', build, 'k'], ['Toss all', pickup, 'x'], ['Waterfall', waterfall, '^w'], ['Helix', helix, '^x'], ['Juggle', juggle, '^j'], ['Twist', twist, '^t'], ['Flock', flock, '^k'], ['Pendulum', pendulum, '^e'], ['Ferris wheel', ferris, '^i'], ['Atom', atom, '^v'], ['Slinky', slinky, '^l']],
  Tricks: [['Deal', deal, 'd'], ['High card', highCard, '5'], ['Monte', playMonte, 'q'], ['Magic trick', magic, 'y']]
};
const ALWAYS = [['Turn over', turnOver, 't'], ['Gather', () => gather(), 'g'], ['Close-up', null, 'z']], ACTS = [...Object.values(GROUPS).flat(), ...ALWAYS, ['All games', async () => gamesPanel.toggle(true), ';'], ['Klondike', start49('klondike'), ','], ['FreeCell', start49('freecell'), '/'], ['Spider', start49('spider'), '.'], ['Blackjack', start49('blackjack'), '6'], ["Hold'em", start49('holdem'), '7']];
/* how far the camera moves in for each move: [wide screen, phone] */
const wide = w => () => Math.min(1.1, (VW + .5) / w), VIEW = new Map([[solitaire, [wide(24), wide(24)]], [pyramid, [wide(23.6), wide(23.6)]], [star, [.74, .67]], [infinity, [.96, .95]], [mongean, [1.4, 1]], [rosette, [1.35, 1]], [fireworks, [.98, .95, { y: 0, p: .56, h: 4.8 }]], [riffle, [1.75, 1.12]], [faro, [1.7, 1.08]], [oneHand, [1.12, 1.15]], [cutDeck, [1.4, 1]], [overhand, [1.4, 1]], [dribble, [1.05, 1.05]], [magic, [1.15, 1]], [build, [1.02, .95, { y: -.6, p: .36, h: 6.6 }]], [globe, [1.1, .95, { y: 0, p: .34, h: 8.2 }]], [dominoes, [1, .92, { y: -.42, p: .62, h: 1 }]], [heart, [.74, .72]], [butterfly, [1, .8]], [fountain, [1.02, .95, { y: 0, p: .58, h: 4.6 }]], [hindu, [1.5, 1.05]], [strip, [1.4, 1]], [milk, [1.4, 1]], [downUnder, [1.08, .92]], [pinwheel, [1.12, .98]], [braid, [1.02, .95]], [rain, [.98, .92, { y: 0, p: .74, h: 4 }]], [moon, [1.05, .9]], [diamondLine, [.98, .88]], [flower, [1.04, .88]], [sunburst, [.98, .92]], [waterfall, [1, .9, { y: 0, p: .42, h: 6.4 }]], [helix, [1, .88, { y: 0, p: .32, h: 9.2 }]], [juggle, [1, .9, { y: 0, p: .36, h: 6.6 }]], [twist, [1.12, .95, { y: -.35, p: .42, h: 6.4 }]], [flock, [.98, .9, { y: 0, p: .82, h: 2.6 }]], [pendulum, [.98, .9, { y: -.3, p: .36, h: 8.6 }]], [ferris, [.96, .84, { y: 0, p: .24, h: 11.2 }]], [atom, [1, .88, { y: 0, p: .3, h: 9.6 }]], [slinky, [1.02, .92, { y: -.3, p: .5, h: 2.6 }]]]);
const closeUp = () => openLens(loose.length ? loose[loose.length - 1] : deck[deck.length - 1]);
const fire = a => a[1] ? act(a[1]) : act(async () => { closeUp(); });
const button = a => { const b = document.createElement('button'); b.textContent = a[0]; b.id = 'do-' + a[0].toLowerCase().replace(/[^a-z]+/g, '-'); b.title = `${a[0]} (press ${a[2].replace('^', 'Shift and ').toUpperCase().replace('SHIFT AND', 'Shift and')})`; b.onclick = () => { wake(); if (innerWidth < 900) tuneShow(false); fire(a); }; return b; };
function openTab(name) { if (!GROUPS[name]) name = 'Shuffle'; set.tab = name; $('acts').replaceChildren(...GROUPS[name].map((a, i) => { const b = button(a); b.style.setProperty('--i', i); return b; })); { const n = GROUPS[name].length; $('acts').style.setProperty('--n', n > 11 ? Math.ceil(n / 2) : n); document.documentElement.style.setProperty('--more', n > 11 ? '53px' : '0px'); if (started && !stage.on) fit(); } $('acts').scrollLeft = 0; edge(); for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.textContent === name); }
function edge() { const d = $('acts'); d.classList.toggle('end', d.scrollLeft + d.clientWidth > d.scrollWidth - 8); }
for (const name in GROUPS) { const b = document.createElement('button'); b.textContent = name; b.id = 'tab-' + name.toLowerCase(); b.onclick = () => { openTab(name); keep(); }; $('tabs').append(b); }
$('utils').append(...ALWAYS.map(button)); $('acts').addEventListener('scroll', edge, { passive: true }); openTab(set.tab);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /SELECT|INPUT/.test(e.target.tagName)) return; if (insp) { if (e.key === 'Escape') closeLens(); if (e.key === 'ArrowLeft') stepLens(-1); if (e.key === 'ArrowRight') stepLens(1); if (e.key === 't' || e.key === 'f') flipLens(); return; }
  if (e.key === 'Escape') { if (picking) openPicker(picking); return tuneShow(false); } if (stage.on) return; const key = (e.shiftKey && /^[a-z]$/i.test(e.key) ? '^' : '') + e.key.toLowerCase(); if (bj && !busy && (key === 'h' || key === 's')) return act(key === 'h' ? hit : settle); const a = ACTS.find(x => x[2] === key); if (!a) return; e.preventDefault(); const tab = Object.keys(GROUPS).find(g => GROUPS[g].includes(a)); if (tab && tab !== set.tab) openTab(tab); fire(a);
});
$('prev').onclick = () => stepLens(-1); $('next').onclick = () => stepLens(1); $('turn').onclick = flipLens; $('done').onclick = closeLens;
function tuneShow(on) { if (on && picking) openPicker(picking); $('settings').hidden = !on; $('openset').setAttribute('aria-expanded', on); }
$('openset').onclick = () => { wake(); tuneShow($('settings').hidden); };
const press = (box, v) => [...$(box).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
for (const k in BACKS) { const b = document.createElement('button'); b.dataset.v = k; b.style.setProperty('--c', BACKS[k][0]); b.setAttribute('aria-label', k); b.title = k; b.onclick = () => { set.back = k; press('backs', k); keep(); changeBack(); }; $('backs').append(b); } press('backs', set.back); $('backset').hidden = set.deck > 0;

/* ---------- deck styles and tables ---------- */
let styleRun = 0;
async function loadFont(d) { if (!d.font) return; try { await Promise.race([document.fonts.load(`${d.fw} 40px "${d.font}"`, 'A10JQK'), pause(2500)]); } catch (e) { } }
function paintBack(slowly) { const d = DECKS[set.deck], m = mats.back, old = [m.map, m.metalnessMap]; fadeEnd(); m.map = texture(cardCanvas(faceH(), c => deckBack(c, d, set.back, .68)), true); m.metalnessMap = d.foil ? texture(cardCanvas(faceH(), c => deckBack(c, d, set.back, .68, true)), true, true) : null; m.metalness = d.foil ? 1 : 0; m.needsUpdate = true; mats.edge.color.set(d.paper || '#fbf8f0').multiplyScalar(.95); if (slowly && old[0]) { fade.old = old; fade.u.tOld.value = old[0]; fade.u.tOldM.value = old[1] || NOFOIL; fade.u.kOld.value = 1; } else old.forEach(t => t && t.dispose()); dirty = true; }
const NOFOIL = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); NOFOIL.needsUpdate = true;
function fadeEnd() { if (!fade.old) return; fade.old.forEach(t => t && t.dispose()); fade.old = null; fade.u.kOld.value = 0; fade.u.tOld.value = fade.u.tOldM.value = null; dirty = true; }
const printFace = id => { const m = mats.face[id], old = m.map; m.map = texture(cardCanvas(faceH(), c => drawFace(c, id)), true); if (old) old.dispose(); else m.needsUpdate = true; dirty = true; };
async function paintDeck(tell) {
  const me = ++styleRun, d = DECKS[set.deck]; await loadFont(d); if (me !== styleRun) return; if (insp) await closeLens(); setStyle(styleNow()); paintBack(); if (!stage.special) await printRest(me, new Set(), tell);
}
async function printRest(me, done, tell) {
  const ups = new Set([...loose, ...deck, ...(stage.on ? stage.live : [])].filter(isUp).map(c => c.id)), ids = [...Array(54).keys()].filter(i => !done.has(i)).sort((a, b) => ups.has(b) - ups.has(a)); let t = performance.now(), n = 0;
  for (const id of ids) { printFace(id); n++; if (performance.now() - t > (tell ? 60 : 14)) { if (tell) tell(n); await pause(); t = performance.now(); if (me !== styleRun) return; } }
}
/* ---------- in between: nothing on the table just jumps ----------
   Another deck: every card that lies face up turns over once and comes back with its new
   face, printed while only its back shows. A card that lies face down keeps its secret and
   gets its new back under a passing band of light. */
let wave = null; const turnEase = a => a < 0 ? -Math.pow(-a, 1.7) : a < 1 ? Math.pow(a, 1.7) : 2 - Math.pow(2 - a, 1.7), halves = a => a < 1 ? smooth(0, 1, a) : 1 + smooth(0, 1, a - 1);
const settled = c => c.turn && c.turn.k === c.k ? c.turn.base : c.to || c.pose;
function rolled(e, s) { const A = PI * s, sn = Math.sin(A), v = Math.abs(sn), sc = e.c.sc || 1, P = copy(e.base), b = .024 * sn / sc; P.q = Q(e.axis, A).multiply(e.base.q); P.p.y += v * W / 2 * sc; P.bx = [0, b, b]; P.ao[0] *= (1 - v) * (1 - v); return P; }
function turnAll(faces) {
  const was = new Map(); if (wave) { for (const e of wave.list) if (e.face && !e.end && e.c.k === e.k) was.set(e.c, e); wave.done(); }
  const play = stage.on, on = (play ? stage.live : [...shoe, ...deck, ...loose]).filter(c => c.on), inDeck2 = new Set(play ? [] : deck), home2 = new Set(!play && house || []), xs = on.map(c => settled(c).p.x), lo = Math.min(...xs, 0), span = Math.max(14, Math.max(...xs, 0) - lo), list = [], now2 = [], late = c => (settled(c).p.x - lo) / span * 520;
  const order = !play && LAID[mode] ? [...deck].sort((p, q) => mode === 'rows' ? q.L.j - p.L.j : q.L.k - p.L.k) : deck, rank = new Map(order.map((c, i) => [c, i]));
  paintBack(true); for (const c of on) {
    const o = was.get(c), base = copy(o ? o.base : settled(c)), up = tmp.set(0, 0, 1).applyQuaternion(base.q).y > 0;
    if (c.held || c.rolling || home2.has(c)) { c.neu = 1; apply(c); if (up && faces) now2.push(c.id); continue; }
    if (!up || !faces) { c.neu = up ? 1 : 0; if (!up) list.push({ c, k: c.k, t0: late(c), a: 0, wipe: 1 }); apply(c); continue; }
    const e = { c, id: c.id, k: ++c.k, face: 1, t0: late(c), a: 0, half: 290, base, ease: turnEase, draw: rolled, ready: w => w.done2.has(e.id) }; if (c.to) { e.from = copy(c.pose); e.sc = [c.sc || 1, c.to.sc ?? c.sc ?? 1]; } c.to = null; c.neu = 1; c.turn = { k: e.k, base };
    if (inDeck2.has(c) && mode === 'ribbon') Object.assign(e, { rib: 1, t0: rank.get(c) * 11, half: 470, ease: halves, draw: (e, s) => ribPose(c.s, lerp(PI - rib.th, rib.th, s <= 1 ? s : 2 - s)), ready: w => w.up !== undefined && w.t >= w.up + (deck.length - 1 - rank.get(c)) * 11 });
    else if (inDeck2.has(c) && LAID[mode]) Object.assign(e, { t0: rank.get(c) * 12, half: 330, draw: (e, s) => lean(c.L, -c.L.th - PI * s) });
    else if (inDeck2.has(c) && mode === 'fan') Object.assign(e, { t0: 0, half: 430, ease: halves, draw: (e, s) => fanOf(c, 1, fan.beta + PI * s), ready: w => w.fan });
    else e.axis = V(0, 1, 0).applyQuaternion(base.q);
    if (e.from) e.t0 = 0; if (o && o.a > 0) { e.a = o.a > 1.5 ? o.a - 2 : o.a; e.t0 = 0; } list.push(e);
  }
  if (!list.length) { fadeEnd(); return Promise.resolve(new Set()); }
  return new Promise(r => { const w = wave = { me: styleRun, t: 0, list, queue: now2, done2: new Set(), heard: 0, done() { if (wave === w) wave = null; for (const e of list) { e.c.neu = 1; if (e.c.turn && e.c.turn.k === e.k) e.c.turn = null; } r(w.done2); } }; slide(.5, .9); });
}
function waveTick(dt) {
  const w = wave, mine = w.me === styleRun, t0 = performance.now(); w.t += dt; let open = 0, rib = 0, fans = 0; const seen = new Set();
  for (const e of w.list) {
    const c = e.c; if (e.end) continue;
    if (e.wipe) { if (w.t >= e.t0) { e.a = Math.min(1, e.a + dt / 430); c.neu = e.a; apply(c); if (e.a === 1) e.end = true; } if (!e.end) open++; continue; }
    if (c.k !== e.k) { e.end = true; if (!w.done2.has(e.id) && !w.queue.includes(e.id)) w.queue.push(e.id); continue; }
    if (w.t >= e.t0) { const go = !mine || e.ready(w); e.a = Math.min(go ? 2 : 1, e.a + dt / e.half); const P = e.draw(e, e.ease(e.a)); if (e.from) { const m = smooth(0, 1, e.a); P.p.lerp(e.from.p, 1 - m); P.q.slerp(e.from.q, 1 - m); c.sc = lerp(e.sc[0], e.sc[1], m); } c.pose = P; apply(c); if (e.a > .52 && !e.ask) { e.ask = true; if (!w.done2.has(e.id) && !w.queue.includes(e.id)) w.queue.push(e.id); } }
    if (e.a >= 2) { e.end = true; if (c.turn && c.turn.k === c.k) c.turn = null; put(c, e.base); if (w.t - w.heard > 45) { w.heard = w.t; flick(.4); } continue; }
    open++; if (e.a <= .52) seen.add(e.id); if (!w.done2.has(e.id)) { fans++; if (e.rib) rib++; } else if (e.rib && e.a < 1) rib++;
  }
  /* a face is printed only while no copy of it can be seen */
  if (mine) for (const id of [...w.queue]) { if (seen.has(id)) continue; w.queue.splice(w.queue.indexOf(id), 1); if (!w.done2.has(id)) { printFace(id); w.done2.add(id); } if (performance.now() - t0 > 9) break; }
  if (!rib && w.up === undefined) w.up = w.t; if (!fans) w.fan = true;
  if (!open && (!mine || !w.queue.length)) { if (mine) fadeEnd(); w.done(); }
}
/* other moves wait until the cards are still again */
async function hold(f) { busy = true; try { await f(); } catch (e) { console.error(e); } if (wave) return; busy = false; if (next) { const g = next; next = null; act(g); } }
async function changeDeck() {
  const me = ++styleRun, d = DECKS[set.deck]; await loadFont(d); if (me !== styleRun) return; if (insp) await closeLens(); if (calm || !started || !stage.on && busy && !wave) return paintDeck();
  setStyle(styleNow()); let done; const go = async () => { done = await turnAll(!stage.special); }; stage.on ? await go() : await hold(go); if (me === styleRun && !stage.special) printRest(me, done);
}
function changeBack() { if (calm || !started || !stage.on && busy) return paintBack(); stage.on ? turnAll(false) : hold(() => turnAll(false)); }
/* cards fly from where they are (a game that was just left, or a squared pack) to their places */
function unfold(from) {
  if (calm) return; const list = [...deck, ...loose], by = new Map(), any = [], n = list.length; for (const f of from) f.id >= 0 && !by.has(f.id) ? by.set(f.id, f) : any.push(f);
  return hold(() => Promise.all(list.map((c, i) => {
    const to = copy(c.pose), f = by.get(c.id) || any.pop(), A = f ? copy(f.pose) : flat(c.jit[0], c.jit[1], i * GAP, c.jit[2], false, i ? 0 : .6, 1.4), s0 = f ? f.sc : 1, k = ++c.k, far = A.p.distanceTo(to.p), arc = f && f.up ? 1 + Math.min(3, far * .1) : 3.6; c.to = to; c.pose = copy(A); c.sc = s0; apply(c);
    return run(f ? 620 : 560, u => { if (c.k !== k) return; const e = io(u), v = Math.sin(PI * u), P = c.pose; P.p.lerpVectors(A.p, to.p, e); P.p.y += arc * v; P.q.slerpQuaternions(A.q, to.q, e); P.bx = [0, .02 * v, .02 * v]; P.by = [0, 0, 0]; P.ao[0] = (u < .5 ? A : to).ao[0] * (1 - v) ** 2; P.ao[1] = to.ao[1]; c.sc = lerp(s0, 1, e); if (u === 1) { c.pose = copy(to); c.sc = 1; c.to = null; } apply(c); }, (n - 1 - i) * Math.min(11, 560 / n)).then(() => { if (i % 4 === 0) flick(.35); });
  })));
}
/* the picker: one panel, two collections, thumbnails drawn a few at a time */
let picking = '', thumbRun = 0; const thumbs = { decks: {}, tables: {} };
function drawDeckThumb(cv, d) { const c = cv.getContext('2d'), k = cv.height / 200; c.scale(k, k); const card = (x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-50, -70, 100, 140, 6); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 9 * k; c.shadowOffsetY = 3 * k; c.fillStyle = d.paper || '#fdfcf7'; c.fill(); c.shadowColor = 'transparent'; c.clip(); c.translate(-50, -70); c.scale(100 / CW, 140 / CH); f(); c.restore(); }; card(61, 94, -.1, () => deckBack(c, d, set.back, 1)); withStyle(d.id ? d : null, () => card(107, 107, .08, () => drawFace(c, [12, 24, 36][d.id % 3]))); }
const thumbRT = new THREE.WebGLRenderTarget(360, 224, { depthBuffer: false }), thumbBuf = new Uint8Array(360 * 224 * 4);
function drawBoardThumb(cv, b) { const reg = b.big ? [0, 0, 54, 33.6] : [0, 0, 27, 16.8], tb = b.big ? [0, 0, 26.6, 16.4] : [0, 0, 13.4, 8.3]; if (!gl) return softThumb(cv, b.f, b.c.map(rgb), b.a, reg, tb); loadSurface(b.f, 'thumb', b.c, b.a, reg, tb, 360, b.ph, finishOf(b).glow); renderer.setRenderTarget(thumbRT); renderer.render(bakeScene, bakeCam); renderer.readRenderTargetPixels(thumbRT, 0, 0, 360, 224, thumbBuf); renderer.setRenderTarget(null); const d = new ImageData(360, 224); d.data.set(thumbBuf); const q = document.createElement('canvas'); q.width = 360; q.height = 224; q.getContext('2d').putImageData(d, 0, 0); cv.getContext('2d').drawImage(q, 0, 0, cv.width, cv.height); }
async function openPicker(kind) {
  const same = picking === kind; picking = same ? '' : kind; $('picker').hidden = same; tuneShow(false); for (const k of ['decks', 'tables']) $('open' + k).setAttribute('aria-expanded', picking === k); if (same) return;
  const isDeck = kind === 'decks', list = isDeck ? DECKS : BOARDS, groups = isDeck ? [] : [...new Set(BOARDS.map(b => b.g))]; $('picktitle').textContent = isDeck ? `${DECKS.length} decks` : `${BOARDS.length} tables`; $('pickgroup').hidden = isDeck; $('pickgroup').replaceChildren(...['All', ...groups].map(g => new Option(g === 'All' ? 'All materials' : g, g))); $('pickgrid').className = kind;
  const show = g => { $('pickgrid').replaceChildren(...list.filter(x => g === 'All' || x.g === g).map(x => { const b = document.createElement('button'), s = document.createElement('span'); b.append(thumbs[kind][x.id] || (thumbs[kind][x.id] = Object.assign(document.createElement('canvas'), isDeck ? { width: 255, height: 300 } : { width: 270, height: 168 }))); s.textContent = x.n; b.append(s); b.title = x.t || x.g; b.dataset.id = x.id; b.setAttribute('aria-pressed', x.id === (isDeck ? set.deck : boardWanted())); b.onclick = () => choose(kind, x.id); return b; })); $('pickgrid').scrollTop = 0; fillThumbs(kind); };
  $('pickgroup').onchange = () => show($('pickgroup').value); show('All'); const on = $('pickgrid').querySelector('[aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'nearest' });
}
async function fillThumbs(kind) { const me = ++thumbRun, list = kind === 'decks' ? DECKS : BOARDS; if (kind === 'decks') await Promise.all(DECKS.map(loadFont)); else await Promise.all([...new Set(BOARDS.map(b => b.ph).filter(Boolean))].map(photoLib.load)); for (const b of [...$('pickgrid').children]) { while (gone) await pause(200); if (me !== thumbRun || picking !== kind) return; const cv = b.firstChild; if (cv.done) continue; try { (kind === 'decks' ? drawDeckThumb : drawBoardThumb)(cv, list[b.dataset.id]); cv.done = true; } catch (e) { console.error(e); } await pause(); } }
function choose(kind, id) { if (kind !== 'decks' && stage.on && stage.game.id === 'room' && !cardRoom.A.own) { cardRoom.A.own = true; cardRoom.save(); setTimeout(fit, 0); } [...$('pickgrid').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.id === id)); if (kind === 'decks') { if (set.deck !== id) { set.deck = id; $('backset').hidden = id > 0; changeDeck(); } } else if (boardWanted() !== id) { if (stage.on && stage.game.id !== 'room' && set.own !== false) (set.tables = set.tables || {})[stage.game.id] = id; else set.board = id; applyBoard(id, true); } keep(); if (innerWidth < 700) openPicker(kind); }
$('opendecks').onclick = () => openPicker('decks'); $('opentables').onclick = () => openPicker('tables'); $('pickclose').onclick = () => openPicker(picking);
$('count').value = set.decks; const countText = () => { $('countout').textContent = `${$('count').value} ${$('count').value === '1' ? 'deck' : 'decks'}, ${$('count').value * PK()} cards`; }; countText(); $('count').oninput = countText; $('count').onchange = () => { set.decks = +$('count').value; keep(); act(newDeck); };
const fillSel = (id, n, v) => { $(id).innerHTML = Array.from({ length: n }, (_, i) => `<option>${i + 1}</option>`).join(''); $(id).value = v; $(id).onchange = () => { set[id] = +$(id).value; keep(); }; };
fillSel('hands', 6, set.hands); fillSel('each', 7, set.each);
function tellLevel() { $('gfxhelp').hidden = !!gl; $('gfx').value = gpu.pick || 0; const lv = LEVELS.indexOf(L); $('gfxnote').textContent = !lv ? '3D graphics are off in this browser, so the table is drawn in a simpler way.' : gpu.pick ? '' : gpu.lost && lv < gpu.lost ? `Automatic uses ${L.name} here, because 3D graphics stopped at ${LEVELS[gpu.lost].name}.` : `Automatic uses ${L.name} here.`; }
$('gfx').append(...['Automatic', 'Light', 'Normal', 'Full 4K'].map((t, i) => new Option(t, i))); tellLevel();
$('gfx').onchange = () => { const v = +$('gfx').value; remember({ pick: v || null }); set.uhd = true; keep(); tellLevel(); if (!gl || L !== LEVELS[levelNow()]) rebuild('Changing the graphics', 60, true); else { moving = 0; resolution(true); dirty = true; } };
for (const id of ['sound', 'jokers']) { $(id).checked = set[id]; $(id).onchange = () => { set[id] = $(id).checked; keep(); if (id === 'jokers') { countText(); act(newDeck); } if (id === 'sound') wake(); }; }
$('shuffle').checked = set.shuffle !== false; $('shuffle').onchange = () => { set.shuffle = $('shuffle').checked; keep(); }; $('own').checked = set.own !== false; $('own').onchange = () => { set.own = $('own').checked; keep(); checkTable(); };
$('neworder').onclick = () => { tuneShow(false); act(newDeck); };

/* ---------- frame loop ---------- */
let last = 0, calmFor = 0, sharp = false;
/* the slot machines have a room of their own; while one is open, it is drawn instead of the table */
let other = null, lamps = false;
function paint() { if (gone || covered) return; if (other) { renderer.render(other.scene, other.camera); return; } const m = kMirror > 0 && !insp && L.mirror; if (m) { renderMirror(); renderer.shadowMap.autoUpdate = false; } renderer.render(scene, camera); renderer.shadowMap.autoUpdate = true; }
function frame(ts) {
  requestAnimationFrame(frame); const raw = ts - last, dt = Math.min(raw, 50); last = ts; now += dt;
  for (const a of [...anims]) { if (now < a.t) continue; const u = Math.min(1, (now - a.t) / a.dur); a.fn(u); if (u === 1) { anims.delete(a); a.r(); } }
  if (other) { const q = other.tick(dt); if (q === 2) dirty = true; else if (q === 1) lamps = true; } else stage.tick(dt); if (wave) waveTick(dt); if (drag && drag.on && drag.c) drag.run ? klCarry(dt) : carry(dt);
  for (const c of cards) { const t = c.hot ? 1 : 0; if (Math.abs(t - c.h) > .004) { c.h = lerp(c.h, t, 1 - Math.exp(-dt / 60)); if (Math.abs(t - c.h) <= .004) c.h = t; apply(c); } }
  for (const [a, b, k] of [['y', cam.over ? cam.over.y : cam.yaw, cam.ease], ['p', cam.over ? cam.over.p : cam.pitch, cam.ease], ['h', cam.lift || 0, 260], ['z', cam.zoom * cam.auto, cam.ease], ['tz', 0, 240], ['off', 0, 240]]) { const d = b - cam[a]; if (Math.abs(d) > .0006) { cam[a] += d * (1 - Math.exp(-dt / k)); if (Math.abs(b - cam[a]) <= .0006) cam[a] = b; dirty = true; } }
  if (dirty) {
    dirty = false; calmFor = 0; sharp = false; resolution(false); look(); paint();
    samples.push(raw); if (samples.length >= 14) { const avg = samples.sort((a, b) => a - b)[7]; samples = []; if (gl && avg > 80 && moving <= .8 && !document.hidden && ++slow === 6 && !gpu.pick) remember({ top: Math.max(1, LEVELS.indexOf(L) - 1) }); const low = gl ? .8 : .5; if (avg > (gl ? 27 : 42) && moving > low) { moving = Math.max(low, moving * .78); ceiling = moving; } else if (avg < (gl ? 17.6 : 24) && moving < Math.min(ceiling, fullRatio())) moving = Math.min(moving * 1.2, fullRatio()); }
  } else if (lamps && sharp) { lamps = false; paint(); } else if (!sharp && (calmFor += dt) > (L === LEVELS[3] ? 120 : gl ? 240 : 420)) { sharp = true; samples = []; resolution(true); look(); paint(); }
}

/* ---------- open the deck ---------- */
const snapshot = () => stage.on ? { ...stage.saved, play: stage.game.id === 'room' || stage.game.id === 'pit' ? undefined : stage.game.id } : ({ v: 1, n: set.decks, shoe: shoe.map(c => c.uid), deck: deck.map(c => c.uid), mode, showing, riffles, washed, slot, house: house && house.map(c => c.uid), monte: monte && monte.map(c => c.uid), kl, home: [home.x, home.z], loose: loose.map(c => { const b = insp && insp.c === c ? insp.back : settled(c); tmp.set(0, 1, 0).applyQuaternion(b.q); const yaw = Math.atan2(-tmp.x, -tmp.z); tmp.set(0, 0, 1).applyQuaternion(b.q); return [c.uid, b.p.x, b.p.z, Math.max(0, b.p.y - T / 2), yaw, tmp.y > 0]; }) });
function restore(s) {
  deck = s.deck.map(i => cards[i]); loose = s.loose.map(a => cards[a[0]]); mode = s.mode === 'domino' ? 'deck' : s.mode; showing = s.showing; riffles = s.riffles; washed = !!s.washed; slot = s.slot; home.set(s.home[0], 0, s.home[1]); shoe = (s.shoe || []).map(i => cards[i]); const on = new Set([...deck, ...loose, ...shoe]); setPlay(); shoe.forEach((c, i) => put(c, shoePose(c, i)));
  cards.forEach(c => { c.on = on.has(c); if (!on.has(c)) { const P = pose0(); P.p.y = -9; put(c, P); } });
  s.loose.forEach(a => put(cards[a[0]], flat(a[1], a[2], a[3], a[4], a[5]))); const n = deck.length;
  if (mode === 'ribbon') { ribSetup(n); deck.forEach((c, i) => { c.s = rib.S / 2 - i * rib.dx; put(c, ribPose(c.s, showing ? PI - rib.th : rib.th)); }); }
  else if (mode === 'fan') { fan.beta = showing ? 0 : PI; deck.forEach((c, i) => { c.f = n - 1 - i; c.fn = n; put(c, fanPose(c.f, n, 1, fan.beta)); }); }
  else if (LAID[mode]) { ring.rot = 0; LAID[mode](); deck.forEach(c => put(c, lean(c.L, showing ? -c.L.th : c.L.th - PI))); }
  else { mode = 'deck'; deck.forEach((c, i) => put(c, inDeck(c, i))); }
  house = s.house ? s.house.map(i => cards[i]) : null; if (house) house.forEach((c, i) => put(c, housePose(i))); monte = s.monte ? s.monte.map(i => cards[i]) : null; kl = s.kl || null; if (kl) { klMarks(); klButtons(); cam.auto = wide(24)(); klSay(); } say();
}
function opening() {
  const show = [48, 36, 24, 12, 0], ids = [...Array(set.jokers ? 54 : 52).keys()].reverse().filter(i => !show.includes(i)), g = VW > 15 ? 4.9 : 3.5, z = VW > 15 ? 7 : 7.6;
  const rest = []; for (let d = set.decks - 1; d > 0; d--) for (let i = PK() - 1; i >= 0; i--) rest.push(d * 54 + i); return { shoe: rest, deck: ids, mode: 'ribbon', showing: true, riffles: 0, slot: 0, home: [0, 0], loose: show.map((id, i) => { const k = i - 2; return [id, k * g, z + k * k * .32, i * GAP, -k * .085, true]; }) };
}
/* what stage.js and games-menu.js need from the table */
const engine = {
  THREE, scene, camera, cam, TB, T, GAP, W, H, V, Q, AX, AY, AZ, UP, DOWN, io, out, clamp, rnd, copy, run, pause, apply, clearFace, pools, wake, flick, slide, thud, tock(v) { burst(rnd(1500, 2300), 3, .018, .5 * v); burst(rnd(380, 520), 1.2, .05, .7 * v, 'lowpass'); }, whirr(v) { burst(700 + 500 * v, 1.3, .09, .1 * v); }, maxTex: Math.min(maxTex, L.print), touch: touch || !gl, soft: !gl, calm, fit, snapshot, paintDeck, set,
  get cards() { return cards; }, get size() { return size; }, dirty() { dirty = true; }, still() { if (sharp) lamps = true; else dirty = true; }, get renderer() { return renderer; }, burst, tone, get other() { return other; }, set other(v) { other = v; fit(); dirty = true; }, pulse(v) { pulse.value = v; }, stock: stockCards,
  enter() { endGames(); marks([]); loose = []; deck = []; shoe = []; dealt = null; if (hover) { hover.hot = false; hover = null; } for (const c of cards) { c.on = false; c.hot = false; c.h = 0; apply(c); } },
  /* the cards lying on the table, as another game can take them over */
  onTable() { return [...deck.slice(-54), ...loose].slice(-54).filter(c => c.on).map(c => ({ pose: copy(c.pose), sc: c.sc || 1, id: c.id, up: isUp(c) })); },
  exit(s, from = []) { stockCards(set.decks); cards.forEach(c => { if (c.id >= 0 && c.sc !== undefined) clearFace(c); c.id = c.uid % 54; c.d = c.uid / 54 | 0; c.sc = c.dim = 1; c.glow = null; c.h = 0; c.hot = false; c.k++; }); cam.over = null; cam.auto = 1; cam.lift = cam.h = cam.y = 0; fit(); const g = stage.geo; if (calm) cam.tz = cam.off = 0; else { cam.p = g.p; cam.z = cam.dist / g.D; cam.tz = g.cz - cam.bias; cam.off = g.oy - cam.oy; } restore(s && !s.play ? s : opening()); unfold(from); dirty = true; },
  paintFace(i, draw) { const m = mats.face[i], old = m.map; m.map = texture(cardCanvas(faceH(), c => draw(c)), true); if (old) old.dispose(); else m.needsUpdate = true; dirty = true; },
  fourColour(on) { setFour(on); paintDeck(); }, surf: { lit: surfaceLit, rail: railSurface, bake, get L() { return L; }, max: () => maxTex }, hideTable(v) { if (v === !table.visible) return; table.visible = !v; if (v) { mirrorWas = kMirror; kMirror = 0; } else kMirror = mirrorWas || kMirror; dirty = true; }, celebrate(style, live) { celebrate(style, live); }
};
/* a win: the cards on the table leap up like a fountain and come down where they were */
function celebrate(style, live) {
  if (style === 'off' || calm) return; const list = live.filter(c => c.on).slice(-60); if (!list.length) return; slide(.5); list.forEach((c, i) => { const k = ++c.k, a = copy(c.pose), dx = rnd(-7, 7), dz = rnd(-5, 5), top = rnd(7, 13) * (c.sc || 1), turn = Math.round(rnd(1, 3)), ax = V(rnd(-1, 1), rnd(-.3, .3), rnd(-1, 1)).normalize(); run(1900, u => { if (c.k !== k) return; const s = Math.sin(PI * u), P = c.pose; P.p.copy(a.p); P.p.x += dx * s; P.p.z += dz * s; P.p.y += top * s; P.q.copy(a.q).premultiply(Q(ax, turn * 2 * PI * io(u))); P.ao[0] = a.ao[0] * Math.abs(1 - 2 * Math.min(1, s)) * (u < .02 || u > .98 ? 1 : 0); if (u === 1) c.pose = a; apply(c); }, i * 22).then(() => i % 5 || flick(.5)); });
}
async function boot(saved) {
  try { await Promise.race([Promise.all([document.fonts.load('600 100px Rokkitt', 'A10JQK'), document.fonts.load('600 18px Rokkitt')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  stockCards(set.decks); await paintDeck(n => { $('bar').value = n; $('waittext').textContent = `Printing card ${n} of 54`; }); $('waittext').textContent = 'Setting the table'; fit(); await applyBoard(set.board); started = true;
  const known = s => s && s.v === 1 && Array.isArray(s.deck) && (s.n || 1) === set.decks && [...s.deck, ...(s.shoe || []), ...s.loose.map(a => a[0])].every(i => cards[i]), s = known(saved) ? saved : opening(); restore(s); look(); $('wait').hidden = true; stage.init(engine); cardRoom.init(engine); diceRoom.init(engine); slotPlay.init(engine); gamesMenu(engine, { closePicker: () => { if (picking) openPicker(picking); }, tuneShow }); if (saved && saved.play) stage.open(saved.play); else unfold([]); addEventListener('resize', () => { fit(); edge(); }); edge(); last = performance.now(); requestAnimationFrame(frame); gl ? steady(making) : watch3d();
  try { window.claude?.hot?.snapshot(snapshot); } catch (e) { }
  window.cardTable = { choose, pools, act: n => act(ACTS.find(a => a[0] === n)[1]), idle: () => !busy && !anims.size, lens: id => openLens(cards[id]), tap: id => act(() => kl ? klTap(cards[id]) : pyTap(cards[id])), press: t => [...$('play').children].find(b => b.textContent === t).click(), state: snapshot };
}

/* ---------- 3D graphics went away: make everything the graphics card held again ----------
   The cards, the game and its page stay as they are; only the drawing starts over. */
let making = 0, drops = [], seenSince = performance.now();
const steady = me => setTimeout(() => { if (me === making && !gone) remember({ open: null, fails: null }); }, 6000);
async function rebuild(text, delay = 60, asked = false) {
  const me = ++making, mine = () => me === making; gone = covered = true; $('wait').hidden = false; $('bar').hidden = true; $('waittext').textContent = text; if (insp) closeLens(); fadeEnd();
  try { renderer.dispose(); } catch (e) { } drop3d(gl); await pause(delay); if (!mine()) return; freshCanvas(); if (asked) drops = []; const g = drops.length > 2 && performance.now() - drops[drops.length - 1] < 60000 ? null : await open3d(); if (!g) await needSoft(); if (!mine()) return;
  gl = g; L = LEVELS[gl ? levelNow() : 0]; if (gl) remember({ open: 1 }); for (const m of [...table.children]) { table.remove(m); m.geometry.dispose(); m.material.dispose(); } if (boardTex) { boardTex.A.dispose(); boardTex.N.dispose(); boardTex = null; } makeRenderer(); shadowSize(); engine.maxTex = Math.min(maxTex, L.print); engine.touch = touch || !gl; engine.soft = !gl;
  if (other) other.lost();
  for (const k in railCache) { const r = railCache[k]; delete railCache[k]; r.A.dispose(); r.N.dispose(); } for (const k in markTex) markTex[k].needsUpdate = true;
  $('bar').hidden = false; $('bar').value = 0; $('waittext').textContent = text; await paintDeck(n => { $('bar').value = n; }); if (!mine()) return; if (stage.special) await stage.reprint(); if (!mine()) return;
  baked = null; await applyBoard(boardWanted()); if (!mine() || gone) return; ratio = moving = 0; ceiling = 9; samples = []; sheen = -1; covered = false; fit(); look(); dirty = true; paint(); $('wait').hidden = true; gl ? steady(me) : watch3d(); tellLevel();
}
/* while the processor draws: look now and then whether 3D graphics are back */
let watching = 0;
function watch3d() {
  clearTimeout(watching); if (gl) $('plain').hidden = true; else if (!plainShut) { plainShut = true; $('plain').hidden = false; setTimeout(() => { $('plain').hidden = true; }, 12000); } let n = 0; const look2 = () => { if (gl || gone) return; if (!document.hidden && !busy && !anims.size && !drag && performance.now() - stage.touchedAt > 3000 && back3d()) return rebuild('3D graphics are back. Setting the table'); watching = setTimeout(look2, ++n < 60 ? 5000 : 30000); };
  watching = setTimeout(look2, drops.length > 2 || gpu.fails > 1 ? 120000 : 5000);
}
let plainShut = false; $('plainshut').onclick = () => { $('plain').hidden = true; }; $('plainhow').onclick = $('gfxhelp').onclick = () => { $('plain').hidden = true; tuneShow(false); $('waitwhy').textContent = why ? 'What the browser says: ' + why.slice(0, 220) : ''; $('help3d').hidden = false; }; $('helpshut').onclick = () => { $('help3d').hidden = true; };
$('waitagain').onclick = () => { $('help3d').hidden = true; rebuild('Looking for 3D graphics', 60, true); };
lostNow = () => {
  if (gone) return; const t = performance.now(), slept = document.hidden || t - seenSince < 4000; drops = drops.filter(x => t - x < 180000); drops.push(t);
  /* a computer that slept is no reason for lighter graphics, a full graphics card is */
  if (!slept || drops.length > 1) { const lv = LEVELS.indexOf(L); remember({ top: Math.max(1, lv - 1), pick: null, lost: lv }); }
  rebuild('3D graphics stopped. Setting the table again', [900, 2500, 900][Math.min(drops.length - 1, 2)]);
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) seenSince = performance.now(); });
/* a page that is being closed or exchanged gives its graphics memory back at once */
addEventListener('pagehide', () => { remember({ open: null }); gone = true; making++; drop3d(gl); });
addEventListener('pageshow', e => { if (e.persisted) rebuild('Setting the table again'); });
const hot = window.claude?.hot; if (hot?.ready) hot.ready(d => boot(d)); else boot(hot?.data);
}
}
