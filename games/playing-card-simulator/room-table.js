'use strict';
/* The card room's own table: an oval with a padded leather rail, a polished wooden racetrack with cup holders,
   a brass line, speed cloth in the colour of the game, the dealer's chip tray, and a dark carpet around it. */
function makeRoomTable(E) {
  const T3 = E.THREE, PI = Math.PI, S = E.surf, V = E.V, AY = V(0, 1, 0); let grp = null, sig = '', run = 0, on = false;
  /* cloth, rail, wood and carpet for every kind of game */
  const LOOKS = {
    nl: { cloth: ['#0e5a41', '#12674b', '#083526', '#ffffff'], rail: '#211a17', wood: ['#2e160b', '#6a351a'], floor: ['#1d1014', '#2b171c', '#47292a'] }, plo: { cloth: ['#14457c', '#1a518e', '#0b2a50', '#ffffff'], rail: '#17181c', wood: ['#26170e', '#5b3a22'], floor: ['#10151f', '#19212f', '#2c3a50'] },
    plo8: { cloth: ['#641a33', '#73213d', '#3c0d1d', '#ffffff'], rail: '#2a1512', wood: ['#2c140c', '#6c321a'], floor: ['#171116', '#241a22', '#3d2a38'] }, blitz: { cloth: ['#2b2f35', '#353a41', '#181b1f', '#ffffff'], rail: '#121315', wood: ['#1b1513', '#40322a'], floor: ['#120f10', '#1e1718', '#402a22'] },
    mtt: { cloth: ['#172a52', '#1e3462', '#0c1730', '#ffffff'], rail: '#14151a', wood: ['#2a160c', '#643a1e'], floor: ['#0f1218', '#181d27', '#2d3648'] }, final: { cloth: ['#8a1526', '#9b1c2e', '#530a15', '#ffffff'], rail: '#17110f', wood: ['#34180b', '#7c4320'], floor: ['#16100c', '#241a13', '#4a3722'] }
  };
  function path(X, Z, R, cz) {
    const P = [], k = 30, arc = (x, z, a0) => { for (let i = 0; i <= k; i++) { const a = a0 + i / k * PI / 2, c = Math.cos(a), s = Math.sin(a); P.push([x + R * c, cz + z + R * s, c, s]); } }, seg = (x, z) => { const a = P[P.length - 1], n = 14, d = Math.hypot(x - a[0], cz + z - a[1]); if (d < .05) return; for (let i = 1; i < n; i++) P.push([a[0] + (x - a[0]) * i / n, a[1] + (cz + z - a[1]) * i / n, a[2], a[3]]); };
    arc(X - R, Z - R, 0); seg(-X + R, Z); arc(-X + R, Z - R, PI / 2); seg(-X, -Z + R); arc(-X + R, -Z + R, PI); seg(X - R, -Z); arc(X - R, -Z + R, PI * 1.5); seg(X, Z - R); return P;
  }
  function sweep(P, profile, scale) {
    const n = P.length, m = profile.length, pos = [], uv = [], idx = []; let L = 0; for (let i = 0; i <= n; i++) { const p = P[i % n], q = P[(i + n - 1) % n]; if (i) L += Math.hypot(p[0] - q[0], p[1] - q[1]); let t = 0; for (let j = 0; j < m; j++) { const [o, y] = profile[j]; if (j) t += Math.hypot(o - profile[j - 1][0], y - profile[j - 1][1]); pos.push(p[0] + p[2] * o, y, p[1] + p[3] * o); uv.push(L / scale, t / scale); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /* points along the path, the same distance apart: [x, z, nx, nz] */
  function along(P, step, at = 0) { const o = []; let L = 0, next = at; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); while (next < L + l) { const f = (next - L) / Math.max(l, 1e-6); o.push([0, 1, 2, 3].map(k => p[k] + (q[k] - p[k]) * f)); next += step; } L += l; } o.L = L; return o; }
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }, tex = (cv, rep) => { const t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(...rep); } return t; };
  /* a woven carpet: rows of lanterns and diamonds, hardly lighter than the ground */
  const carpet = ([a, b, d]) => canvas(1024, 1024, (c, w) => {
    c.fillStyle = a; c.fillRect(0, 0, w, w); const u = w / 4; for (let y = -1; y < 9; y++) for (let x = -1; x < 5; x++) { const X = (x + (y & 1) / 2) * u, Y = y * u / 2; c.save(); c.translate(X, Y); c.strokeStyle = b; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -u * .5); c.lineTo(u * .5, 0); c.lineTo(0, u * .5); c.lineTo(-u * .5, 0); c.closePath(); c.stroke(); c.fillStyle = d; c.globalAlpha = .55; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); for (let k = 0; k < 4; k++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(15, -44, 0, -68); c.quadraticCurveTo(-15, -44, 0, -22); c.fill(); } c.restore(); }
    const q = c.getImageData(0, 0, w, w), p = q.data; for (let i = 0; i < p.length; i += 4) { const x = i / 4 % w, y = i / 4 / w | 0, n = (.72 + .5 * Math.random()) * (((x >> 1) + (y >> 1)) & 1 ? 1.08 : .9); p[i] *= n; p[i + 1] *= n; p[i + 2] *= n; } c.putImageData(q, 0, 0);
  });
  /* polished veneer: fine grain that runs along the table. It repeats without a seam */
  const veneer = ([a, b]) => canvas(2048, 256, (c, w, h) => {
    c.fillStyle = b; c.fillRect(0, 0, w, h); const mix = (col, al) => { c.strokeStyle = col; c.globalAlpha = al; }; for (let i = 0; i < 1500; i++) { const y = Math.random() * h, f = 1 + (Math.random() * 3 | 0), p = Math.random() * 7, m = 2 + Math.random() * 9, k = Math.random(); mix(k < .62 ? a : k < .8 ? '#120804' : '#c98a52', k < .62 ? .1 + Math.random() * .22 : k < .8 ? .1 + Math.random() * .16 : .04 + Math.random() * .1); c.lineWidth = .5 + Math.random() * (k < .62 ? 3.4 : 1.3); c.beginPath(); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + m * Math.sin(x / w * 2 * PI * f + p) + 2 * Math.sin(x / w * 2 * PI * (f + 3) + p * 2)); c.stroke(); }
    for (let i = 0; i < 5200; i++) { const x = Math.random() * w, l = 5 + Math.random() * 20; c.globalAlpha = .1 + Math.random() * .2; c.fillStyle = '#140904'; c.fillRect(x, Math.random() * h, l, .9); } c.globalAlpha = 1;
  });
  const CHIPS = ['#e9e4d6', '#c01526', '#14703f', '#17161a', '#5b2a86', '#c8961e', '#1d4fa8', '#c01526', '#14703f', '#17161a'];
  /* the dealer's tray: rows of chips standing on edge in a steel box */
  function tray(g, x, z, k) {
    const n = 10, r = .42, len = 2.15, w = n * (r * 2 + .1) + .34, steel = new T3.MeshStandardMaterial({ color: '#8f949c', metalness: 1, roughness: .34 }), dark = new T3.MeshStandardMaterial({ color: '#1a1b1e', metalness: .6, roughness: .5 }), G = new T3.Group(); const add = (geo, m, X, Y, Z2) => { const o = new T3.Mesh(geo, m); o.position.set(X, Y, Z2); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    add(new T3.BoxGeometry(w + .3, .2, len + .62), steel, 0, .1, 0); add(new T3.BoxGeometry(w, .03, len + .32), dark, 0, .205, 0); for (const s of [-1, 1]) { add(new T3.BoxGeometry(w + .3, .32, .13), steel, 0, .2, s * (len / 2 + .245)); add(new T3.BoxGeometry(.13, .32, len + .62), steel, s * (w / 2 + .085), .2, 0); }
    for (let i = 0; i < n; i++) { const m = 13 - (i * 7 % 5), L = m * .165, t = tex(canvas(256, 512, (c, W2, H2) => { const q = H2 / m; for (let j = 0; j < m; j++) { c.fillStyle = CHIPS[i]; c.fillRect(0, j * q, W2, q); const o = (j * 37 + i * 51) % 43; c.fillStyle = i ? '#f3eddd' : '#2c5c9a'; for (let s = -1; s < 7; s++) c.fillRect(s * 43 + o, j * q, 15, q); const h = c.createLinearGradient(0, j * q, 0, (j + 1) * q); h.addColorStop(0, 'rgba(0,0,0,.62)'); h.addColorStop(.16, 'rgba(0,0,0,0)'); h.addColorStop(.84, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,.62)'); c.fillStyle = h; c.fillRect(0, j * q, W2, q); } })), geo = new T3.CylinderGeometry(r, r, L, 36, 1); geo.rotateX(PI / 2); add(geo, new T3.MeshPhysicalMaterial({ map: t, roughness: .48, clearcoat: .3, clearcoatRoughness: .35 }), (i - (n - 1) / 2) * (r * 2 + .1), .36, (len - L) / 2 - .02); }
    G.scale.setScalar(k); G.position.set(x, 0, z); g.add(G);
  }
  async function build(o) {
    const me = ++run, { A, B, cz, look } = o, K = LOOKS[look] || LOOKS.nl, g = new T3.Group(), wT = 1.25, wP = 2.55, edge = .32, X = A - edge - wT - wP, Z = B - edge - wT - wP, R = Math.min(X, Z) * (A > B ? .995 : .9), P = path(X, Z, R, cz), ok = () => me === run && on;
    const size = 2 * Math.max(X, Z) + 2, N = Math.min(S.max(), S.L.bake), cloth = await S.bake('felt', K.cloth, [2, 0, 0, 0], [0, cz, size, size], [0, cz, X, Z], N, ok); if (!cloth || !ok()) return; const lea = await S.rail('leather', [K.rail, K.rail, '#050404', K.rail], [4.6, 0, 0, 1]); if (!lea || !ok()) { cloth.A.dispose(); cloth.N.dispose(); return; }
    const lit = (t, x) => { const m = S.lit({ map: t.A.texture, normalMap: t.N.texture, ...x }); m.rv.value.w = 0; return m; }, mesh = (geo, m, cast = true) => { const q = new T3.Mesh(geo, m); q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; };
    /* cloth */
    const sh = new T3.Shape(); P.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); const fg = new T3.ShapeGeometry(sh, 2); fg.rotateX(-PI / 2); const at = fg.attributes.position, uv = new Float32Array(at.count * 2); for (let i = 0; i < at.count; i++) { uv[i * 2] = at.getX(i) / size + .5; uv[i * 2 + 1] = (at.getZ(i) - cz) / size + .5; } fg.setAttribute('uv', new T3.BufferAttribute(uv, 2)); const top = mesh(fg, lit(cloth, { sheen: .5, sheenRoughness: .55, sheenColor: new T3.Color(K.cloth[1]).lerp(new T3.Color('#fff'), .3), envMapIntensity: .4 }), false); top.own = cloth;
    /* brass line, racetrack, rail */
    mesh(sweep(P, [[-.06, 0], [-.05, .09], [.02, .13], [.13, .13], [.19, .07]], 9), new T3.MeshStandardMaterial({ color: '#d1a552', metalness: 1, roughness: .24, envMapIntensity: 1.3 }));
    mesh(sweep(P, [[.15, .05], [.2, .15], [.3, .19], [wT - .1, .19], [wT + .02, .15], [wT + .1, .02]], 26), new T3.MeshPhysicalMaterial({ map: tex(veneer(K.wood), [1, 1]), roughness: .42, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.15 })); const pad = [[-.06, .02], [.02, .62], [.26, 1.16], [.66, 1.5], [1.2, 1.64], [1.72, 1.55], [2.14, 1.22], [2.42, .66], [2.53, 0], [2.5, -1.4], [2.3, -4]].map(([a, y]) => [a + wT, y]); mesh(sweep(P, pad, 15), lit(lea, { clearcoat: .3, clearcoatRoughness: .36, envMapIntensity: 1 }));
    const st = along(P, .5), sg = new T3.CapsuleGeometry(.036, .24, 2, 6), sm = new T3.InstancedMesh(sg, new T3.MeshStandardMaterial({ color: new T3.Color(K.rail).lerp(new T3.Color('#ecd9b0'), .78), roughness: .75 }), st.length * 2), M = new T3.Matrix4(), q0 = new T3.Quaternion(); st.forEach((p, i) => [[.4, 1.34], [2.06, 1.33]].forEach(([a, y], k) => { M.compose(V(p[0] + p[2] * (a + wT), y, p[1] + p[3] * (a + wT)), q0.setFromUnitVectors(AY, V(-p[3], 0, p[2])), V(1, 1, 1)); sm.setMatrixAt(i * 2 + k, M); })); sm.receiveShadow = true; g.add(sm);
    /* cup holders in the racetrack */
    const len = along(P, 1e9).L, n = o.cups, cups = along(P, len / n, len / n * (A > B ? .5 : .62)).slice(0, n), rg = new T3.LatheGeometry([[.6, .17], [.62, .25], [.56, .31], [.47, .31], [.42, .24], [.415, .2]].map(p => new T3.Vector2(...p)), 56), steel = new T3.MeshStandardMaterial({ color: '#c9ced6', metalness: 1, roughness: .2, envMapIntensity: 1.2 }), well = new T3.MeshStandardMaterial({ roughness: .7, map: tex(canvas(256, 256, (c, w) => { const q = c.createRadialGradient(w * .46, w * .42, w * .05, w / 2, w / 2, w / 2); q.addColorStop(0, '#26272a'); q.addColorStop(.5, '#131315'); q.addColorStop(.8, '#060607'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(190,196,206,.34)'; c.lineWidth = 5; c.beginPath(); c.arc(w / 2, w / 2, w * .41, .5, 2.1); c.stroke(); })) });
    for (const p of cups) { const x = p[0] + p[2] * (wT * .56), z = p[1] + p[3] * (wT * .56), a = mesh(rg, steel), b = mesh(new T3.CircleGeometry(.43, 40).rotateX(-PI / 2), well, false); a.position.set(x, 0, z); b.position.set(x, .215, z); }
    if (o.tray) tray(g, 0, cz - Z + 1.02, .58);
    const fl = mesh(new T3.PlaneGeometry(240, 240).rotateX(-PI / 2), new T3.MeshStandardMaterial({ map: tex(carpet(K.floor), [17, 17]), roughness: 1, envMapIntensity: .25 }), false); fl.position.set(0, -7.5, cz);
    if (!ok()) { drop(g); return; } const old = grp; grp = g; E.scene.add(g); E.hideTable(true); if (old) drop(old); E.dirty();
  }
  function drop(g) { E.scene.remove(g); g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.own) { m.own.A.dispose(); m.own.N.dispose(); } if (m.material) { const t = m.material; if (t.map && t.map.isCanvasTexture) t.map.dispose(); t.dispose(); } }); }
  return {
    get on() { return on; },
    /* o: half width and half depth of what can be seen, the middle, the look, cup holders, the dealer's tray */
    show(o) { if (E.soft) return; on = true; const s = [o.A.toFixed(1), o.B.toFixed(1), o.cz.toFixed(1), o.look, o.cups, o.tray].join(); if (s === sig) { if (grp) { grp.visible = true; E.hideTable(true); } return; } sig = s; build(o).catch(e => console.error(e)); },
    hide() { if (!on) return; on = false; run++; sig = ''; if (grp) { drop(grp); grp = null; } E.hideTable(false); E.dirty(); },
    lost() { sig = ''; if (grp) { E.scene.remove(grp); grp = null; } }
  };
}
