/* Kitty Pong, World 1: a real living room around the table. Produced by Jack Orville Rose Jr.
   Scenery and light only: the table, ball, paddles and rules are untouched. */
export function livingRoom({ THREE, scene, add, floor, hemi, sun, spot, rimL, stars, FY, cheering }) {
  const R = (a, b) => a + Math.random() * (b - a);
  function tex(w, h, fn, rx = 1, ry = 1, color = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
  const weave = base => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.10)'; const x = Math.random() * w, y = Math.random() * h; g.fillRect(x, y, Math.random() < .5 ? 5 : 1, 2); } }, 2, 2);
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .85 }, o));
  const cloth = hex => { const t = weave(hex); return new THREE.MeshStandardMaterial({ map: t, roughness: .97, bumpMap: t, bumpScale: 1.2 }); };
  const put = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  function rbox(w, h, d, r = .25) { r = Math.min(r, w / 2 - .01, h / 2 - .01, d / 2 - .01); const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, iw = w - 2 * r, ih = h - 2 * r; s.moveTo(x, y - r); s.lineTo(x + iw, y - r); s.quadraticCurveTo(x + iw + r, y - r, x + iw + r, y); s.lineTo(x + iw + r, y + ih); s.quadraticCurveTo(x + iw + r, y + ih + r, x + iw, y + ih + r); s.lineTo(x, y + ih + r); s.quadraticCurveTo(x - r, y + ih + r, x - r, y + ih); s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; }
  const group = (x, z, ry = 0, y = FY) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  const wood = tex(512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) { let x = -R(0, 200); while (x < w) { const len = R(140, 320); g.fillStyle = `hsl(${R(24, 31)},${R(40, 55)}%,${R(24, 34)}%)`; g.fillRect(x, r * 64, len, 64); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(40,18,6,${R(.08, .28)})`; g.beginPath(); const y = r * 64 + R(3, 61); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + R(-4, 4), x + len * .6, y + R(-4, 4), x + len, y); g.stroke(); } g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(x, r * 64, 2, 64); x += len; } g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(0, r * 64, w, 2); } }, 9, 9);
  const oak = std('#ffffff', { map: wood, roughness: .5 }), dark = std('#4a2a17', { roughness: .55 }), cream = std('#f1e4c8'), brass = std('#c79a4a', { metalness: 1, roughness: .35 });
  floor.material.color.set('#ffffff'); floor.material.map = wood; floor.material.roughness = .55; floor.material.needsUpdate = true;
  scene.background = new THREE.Color('#2a1a14'); scene.fog.color.set('#3a2418'); scene.fog.near = 55; scene.fog.far = 120; stars.visible = false;

  // rug with border, medallion and fringe
  const rug = tex(1024, 768, (g, w, h) => { g.fillStyle = '#8e2f2a'; g.fillRect(0, 0, w, h); for (const [i, c] of [[24, '#e7cf9a'], [44, '#23405a'], [92, '#e7cf9a'], [104, '#8e2f2a']]) { g.fillStyle = c; g.fillRect(i, i, w - 2 * i, h - 2 * i); } g.fillStyle = '#e7cf9a'; for (let x = 68; x < w - 60; x += 42) for (const y of [68, h - 68]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } for (let y = 110; y < h - 100; y += 42) for (const x of [68, w - 68]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } for (let i = 0; i < 30000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 4); } });
  const rg = put(scene, new THREE.PlaneGeometry(27, 19), std('#ffffff', { map: rug, roughness: 1 }), 0, FY + .03, 0, -Math.PI / 2); rg.rotation.z = 0; rg.castShadow = false;
  for (let z = -9.3; z <= 9.3; z += .42) for (const x of [-13.75, 13.75]) put(scene, new THREE.BoxGeometry(.5, .04, .1), cream, x, FY + .05, z, 0, R(-.2, .2), 0);

  // walls: striped paper above panelled wood
  const paper = rep => std('#ffffff', { map: tex(256, 256, (g, w, h) => { g.fillStyle = '#2f5d54'; g.fillRect(0, 0, w, h); g.fillStyle = '#376b60'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 30, h); g.fillStyle = '#d9b56a'; for (let x = 47; x < w; x += 64) for (let y = 20; y < h; y += 64) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, rep, 3), roughness: .95 });
  const wall = (len, x, z, ry) => { const g = group(x, z, ry); put(g, new THREE.BoxGeometry(len, 11, .4), paper(len / 4), 0, 7.4, 0); put(g, new THREE.BoxGeometry(len, 2.4, .5), dark, 0, 1.2, .05); put(g, new THREE.BoxGeometry(len, .22, .75), oak, 0, 2.5, .15); put(g, new THREE.BoxGeometry(len, .4, .7), oak, 0, .2, .12); for (let i = -len / 2 + 1.6; i < len / 2 - 1; i += 2.8) put(g, rbox(2.1, 1.4, .16, .06), std('#5d371f'), i, 1.3, .33); };
  wall(38, 19, 0, -Math.PI / 2); wall(36, 3, -18.5, 0); wall(36, 3, 18.5, Math.PI);

  // fireplace on the far wall
  const fp = group(18.2, 0, -Math.PI / 2);
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9b8a4'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let x = (r % 2) * -32; x < w; x += 64) { g.fillStyle = `hsl(${R(8, 18)},${R(45, 60)}%,${R(30, 40)}%)`; g.fillRect(x + 3, r * 32 + 3, 58, 26); } }, 2, 1);
  const bm = std('#ffffff', { map: brick }); put(fp, rbox(2, 5, 1.6, .1), bm, -3.2, 2.5, 0); put(fp, rbox(2, 5, 1.6, .1), bm, 3.2, 2.5, 0); put(fp, rbox(4.6, 1.6, 1.6, .1), bm, 0, 4.2, 0);
  put(fp, new THREE.BoxGeometry(4.6, 3.6, .2), std('#120a08'), 0, 1.8, -.4); put(fp, rbox(9.6, .45, 2.4, .12), oak, 0, 5.25, .2); put(fp, rbox(9.6, .3, 3, .1), std('#6b6058'), 0, .15, .5);
  for (const a of [-.35, .3]) put(fp, new THREE.CylinderGeometry(.28, .28, 3, 9), dark, 0, .55, .2, 0, a, Math.PI / 2);
  const fire = new THREE.PointLight('#ff8a2a', 60, 26, 1.6); fire.position.set(16.2, FY + 2, 0); scene.add(fire);
  for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(R(.25, .5), R(1, 2), 7), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd24a' : '#ff7a1a', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(17.5, FY + 1.3, -1.4 + i * .46); add(f, (m, t, o) => { m.scale.set(1, 1 + Math.sin(t * (7 + i) + o.p) * .22, 1); if (!i) fire.intensity = 55 + Math.sin(t * 9) * 6 + Math.sin(t * 23) * 4; }); }
  // mantel: clock and framed cats
  const catPic = (hue) => std('#ffffff', { map: tex(128, 128, (g) => { g.fillStyle = `hsl(${hue},45%,70%)`; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3a2a22'; g.beginPath(); g.arc(64, 74, 30, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 10, 48); g.lineTo(64 + s * 32, 28); g.lineTo(64 + s * 30, 66); g.fill(); g.fillStyle = '#9fe870'; g.beginPath(); g.arc(64 + s * 11, 70, 5, 0, 7); g.fill(); g.fillStyle = '#3a2a22'; } }) });
  for (const [x, hue] of [[-3.4, 40], [3.4, 200]]) { put(fp, rbox(1.6, 1.9, .25, .06), brass, x, 6.45, .2); put(fp, new THREE.PlaneGeometry(1.25, 1.55), catPic(hue), x, 6.45, .34); }
  put(fp, new THREE.CylinderGeometry(.85, .85, .5, 28), dark, 0, 6.35, .2, Math.PI / 2); put(fp, new THREE.CircleGeometry(.68, 28), cream, 0, 6.35, .46);
  const hand = put(fp, new THREE.BoxGeometry(.07, .55, .04), dark, 0, 6.35, .5); add(new THREE.Object3D(), (m, t) => { hand.rotation.z = -t * .35; });
  // bookshelves either side of the fire
  for (const z of [-11, 11]) { const b = group(18, z, -Math.PI / 2); put(b, rbox(6, 8.4, .3, .05), dark, 0, 4.2, -.6); for (const s of [-1, 1]) put(b, rbox(.35, 8.4, 1.6, .08), oak, s * 3, 4.2, 0); for (let k = 0; k < 5; k++) { put(b, rbox(6.2, .25, 1.7, .06), oak, 0, .3 + k * 2, 0); if (k < 4) for (let x = -2.7; x < 2.5;) { const w = R(.22, .48), h = R(1, 1.65); put(b, rbox(w, h, R(1, 1.3), .04), std(`hsl(${R(0, 360)},${R(35, 60)}%,${R(30, 55)}%)`), x + w / 2, .43 + k * 2 + h / 2, .1); x += w + .05; if (Math.random() < .08) x += .7; } } }

  // window light falling across the floor
  const pane = tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.filter = 'blur(9px)'; g.fillStyle = '#ffd9a0'; for (const x of [28, 136]) for (const y of [28, 136]) g.fillRect(x, y, 92, 92); });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: pane, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.set(-Math.PI / 2, 0, .55); patch.position.set(5, FY + .07, 11); scene.add(patch);
  const win = group(8, -18.1); put(win, rbox(8.4, 6.4, .3, .08), oak, 0, 6.6, 0); put(win, new THREE.PlaneGeometry(7.6, 5.6), new THREE.MeshBasicMaterial({ map: tex(256, 192, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#6a7ec4'); s.addColorStop(.7, '#ffb36a'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#3d4a3a'; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(70, 105, 140, 148); g.quadraticCurveTo(200, 120, 256, 140); g.lineTo(256, 192); g.lineTo(0, 192); g.fill(); }) }), 0, 6.6, .17);
  put(win, new THREE.BoxGeometry(.18, 5.6, .12), oak, 0, 6.6, .22); put(win, new THREE.BoxGeometry(7.6, .18, .12), oak, 0, 6.6, .22);
  const curtain = cloth('#b5503a'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(win, new THREE.CylinderGeometry(.32, .42, 7.4, 10), curtain, s * (4.4 + i * .48), 5.9, .45 + (i % 2) * .12);

  // plush friends (the crowd)
  const button = std('#141018', { roughness: .2 }), thread = std('#3a2a20');
  function plush(colour, kind) { const g = new THREE.Group(), m = cloth(colour), belly = cloth('#f0dcc0'); const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const b = put(g, new THREE.SphereGeometry(r, 20, 16), mat, x, y, z); b.scale.set(sx, sy, sz); return b; };
    ball(.85, m, 0, .85, 0, 1, 1.1, .9); ball(.55, belly, 0, .75, .5, 1, 1.15, .6); ball(.66, m, 0, 2.15, .05); ball(.3, belly, 0, 1.98, .58, 1.25, .8, .8); ball(.08, button, 0, 2.08, .83);
    for (const s of [-1, 1]) { ball(.09, button, s * .24, 2.3, .63); ball(.3, m, s * .82, 1.15, .2, .7, 1.25, .7); ball(.38, m, s * .5, .22, .7, .85, .7, 1.25); ball(.18, belly, s * .5, .24, 1.14, 1, 1, .4);
      if (kind === 'bear') { ball(.26, m, s * .5, 2.7, 0, 1, 1, .6); ball(.14, belly, s * .5, 2.7, .14, 1, 1, .4); }
      if (kind === 'bunny') { ball(.2, m, s * .3, 3.15, -.05, .9, 3.2, .6).rotation.z = -s * .18; }
      if (kind === 'mouse') { ball(.42, m, s * .58, 2.65, -.05, 1, 1, .25); ball(.28, cloth('#e89aa8'), s * .58, 2.65, .05, 1, 1, .2); } }
    for (let i = -3; i <= 3; i++) put(g, new THREE.BoxGeometry(.035, .13, .035), thread, 0, 1.2 + i * .17, .84 - Math.abs(i) * .035);
    put(g, new THREE.TorusGeometry(.52, .09, 10, 28), cloth('#c23b3b'), 0, 1.62, .02, Math.PI / 2); return g; }

  // sofa down one long side, with the crowd on it
  const fabric = cloth('#3f6f9f'), sofa = group(1, -13.2);
  put(sofa, rbox(17, 1.5, 4.6, .5), fabric, 0, 1.15, 0); put(sofa, rbox(17, 3.6, 1.4, .65), fabric, 0, 2.9, -2.2);
  for (const s of [-1, 1]) { put(sofa, rbox(1.7, 2.8, 4.8, .7), fabric, s * 9.1, 1.9, 0); for (const z of [-1.7, 1.7]) put(sofa, new THREE.CylinderGeometry(.25, .18, .5, 10), dark, s * 8.6, .25, z); }
  for (let i = -1; i <= 1; i++) put(sofa, rbox(5.4, .8, 3.6, .38), fabric, i * 5.6, 2.2, .35);
  put(sofa, rbox(2.2, 2.2, .9, .42), cloth('#e0a83a'), -6.9, 3.5, -1.2, -.25, .25, .12); put(sofa, rbox(2.2, 2.2, .9, .42), cloth('#8a4f7a'), 6.9, 3.5, -1.2, -.25, -.25, -.12);
  [['#a9713f', 'bear', -4.4], ['#e7ddd0', 'bunny', -.3], ['#8d8d99', 'mouse', 4]].forEach(([c, k, x], i) => { const p = plush(c, k); p.position.set(1 + x, FY + 2.55, -12.6); p.scale.setScalar(1.15); add(p, (m, t, o) => { const e = cheering() ? 1 : .12; m.position.y = o.b.y + Math.abs(Math.sin(t * (2.5 + e * 4) + o.p)) * .5 * e; m.rotation.y = Math.sin(t * .7 + i * 2) * .18; }); });

  // armchair, side table and floor lamp on the other side
  const green = cloth('#8a3f36'), chair = group(7, 12.6, Math.PI);
  put(chair, rbox(5, 1.6, 4.2, .55), green, 0, 1.2, 0); put(chair, rbox(5, 3.8, 1.3, .6), green, 0, 3, -1.9); for (const s of [-1, 1]) put(chair, rbox(1.2, 2.6, 4.2, .55), green, s * 2.75, 1.9, 0); put(chair, rbox(3.8, .7, 3, .33), green, 0, 2.25, .4);
  const friend = plush('#d9963f', 'bear'); friend.position.set(7, FY + 2.55, 12.4); friend.rotation.y = Math.PI; add(friend, (m, t, o) => { m.rotation.z = Math.sin(t * 1.3 + o.p) * .05; });
  const tbl = group(1, 12.2); put(tbl, new THREE.CylinderGeometry(1.7, 1.7, .25, 36), oak, 0, 2.2, 0); put(tbl, new THREE.CylinderGeometry(.18, .25, 2.1, 12), dark, 0, 1.1, 0); put(tbl, new THREE.CylinderGeometry(.8, 1, .2, 24), dark, 0, .1, 0);
  put(tbl, new THREE.CylinderGeometry(.42, .36, .9, 20), std('#e8e0d0', { roughness: .25 }), .5, 2.8, .2); put(tbl, new THREE.TorusGeometry(.26, .07, 8, 20), std('#e8e0d0'), .97, 2.8, .2);
  ['#2f5d8a', '#b8862f', '#6a3a6a'].forEach((c, i) => put(tbl, rbox(1.4, .25, 1.9, .05), std(c), -.55, 2.47 + i * .26, -.1, 0, i * .25, 0));
  const lamp = group(12.5, 11.5); put(lamp, new THREE.CylinderGeometry(.9, 1.1, .25, 24), brass, 0, .12, 0); put(lamp, new THREE.CylinderGeometry(.09, .09, 6, 10), brass, 0, 3.1, 0);
  put(lamp, new THREE.CylinderGeometry(.9, 1.6, 1.7, 30, 1, true), std('#f3d9a4', { side: THREE.DoubleSide, emissive: '#ffb860', emissiveIntensity: .65 }), 0, 6.3, 0).castShadow = false;
  const bulb = new THREE.PointLight('#ffc070', 45, 24, 1.6); bulb.position.set(12.5, FY + 6, 11.5); scene.add(bulb);

  // yarn basket, loose balls, plants
  const basket = group(-6.5, 11.2), wicker = cloth('#a97c46'); put(basket, new THREE.CylinderGeometry(1.7, 1.35, 1.4, 28, 1, true), wicker, 0, .7, 0).material.side = THREE.DoubleSide; put(basket, new THREE.TorusGeometry(1.7, .16, 10, 40), wicker, 0, 1.4, 0, Math.PI / 2);
  const yarn = (g, c, x, y, z, r) => { put(g, new THREE.SphereGeometry(r, 18, 14), cloth(c), x, y, z); for (let i = 0; i < 4; i++) put(g, new THREE.TorusGeometry(r * .97, r * .07, 6, 28), std(c), x, y, z, R(0, 3), R(0, 3), 0); };
  [['#e05a8a', -.6, 1.2, -.2, .75], ['#4aa8c8', .65, 1.15, .3, .7], ['#e8b83a', .1, 1.7, -.4, .62]].forEach(a => yarn(basket, ...a));
  const loose = group(-9.5, 9.2); yarn(loose, '#5fae5a', 0, .55, 0, .55);
  for (let i = 0; i < 26; i++) put(loose, new THREE.SphereGeometry(.07, 6, 5), std('#5fae5a'), .5 + i * .2, .08, Math.sin(i * .55) * .5);
  for (const [x, z] of [[15.5, -15.5], [15.5, 15.5], [-7, -16]]) { const p = group(x, z); put(p, new THREE.CylinderGeometry(1.1, .8, 1.8, 20), std('#b5623a'), 0, .9, 0); put(p, new THREE.TorusGeometry(1.1, .14, 8, 30), std('#c9774a'), 0, 1.8, 0, Math.PI / 2);
    const leaf = new THREE.SphereGeometry(.55, 10, 8); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = R(.3, 1.6), l = put(p, leaf, std(`hsl(${R(105, 135)},45%,${R(22, 38)}%)`, { roughness: .6 }), Math.cos(a) * r, R(2.3, 5), Math.sin(a) * r, R(-.7, .7), a, R(-.7, .7)); l.scale.set(1.5, .16, .8); } }

  // warm evening light
  hemi.intensity = .75; hemi.groundColor.set('#6a4228'); rimL.color.set('#8fb4ff'); rimL.intensity = .5; spot.intensity = 55;
  sun.color.set('#ffcf90'); sun.intensity = 1.7; sun.position.set(-4, 16, -11);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
}
