/* The 100 settings-driven story themes (worlds 2 to 21 and the bonus maps) built as 3D scenery.
   Layout, sizes and scroll speed follow the game's own layer settings; only the drawing is new. Produced by Jack Orville Rose Jr. */
export function themeKit(H) {
  const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, TOR, DOME, canvasTex, geo, D, CY } = H;
  const Yw = y => VH - y;
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
  const lum = c => { const h = new THREE.Color(c).getHexString(); return (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .6 + parseInt(h.slice(4), 16) * .1) / 255; };
  const still = m => { m.castShadow = m.receiveShadow = false; return m; };

  /* ---- drawing in the 2D art's own coordinates (x right, y up is negative) ---- */
  const shiny = c => std(c, { roughness: .3, metalness: .25 }), matte = c => std(c, { roughness: .8 }), glowing = (c, k = .8) => std(c, { emissive: c, emissiveIntensity: k });
  const R = (g, px, py, w, h, c, d, m) => box(g, m || matte(c), px + w / 2, -(py + h / 2), 0, w, h, d || Math.max(6, Math.min(w, h, 44)));
  const E = (g, px, py, rx, ry, c, z = 0, rz) => ball(g, matte(c), px, -py, z, rx, ry, rz || Math.min(rx, ry));
  const T = (g, pts, c, d = 16, z = 0) => {
    const k = 'x' + pts.join(';') + d, gm = geo(k, () => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y))); const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 2, bevelSegments: 2 }); e.translate(0, 0, -d / 2); return e; });
    return put(g, gm, matte(c), 0, 0, z);
  };
  const line = (g, x1, y1, x2, y2, c, w = 3, z = 0) => cyl(g, matte(c), (x1 + x2) / 2, -(y1 + y2) / 2, z, w / 2, Math.hypot(x2 - x1, y2 - y1), Math.atan2(x2 - x1, y2 - y1) * -1 + Math.PI);
  const post = (g, x, top, bottom, r, c) => cyl(g, matte(c), x, -(top + bottom) / 2, 0, r, bottom - top);
  const ring = (g, x, y, z, r, t, c, mat) => put(g, TOR(t), mat || matte(c), x, -y, z, r, r, r);
  const moving = (g, anim, fn, x = 0, y = 0, z = 0) => { const m = grp(g, x, y, z); m.userData.anim = 1; anim.push(t => fn(m, t)); return m; };
  const lamp = (g, x, y, z, r, c) => { ball(g, flat(c), x, -y, z, r); still(put(g, SPH(), flat(c, { transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }), x, -y, z, r * 3.4, r * 3.4, r * 2)); };

  const ALIAS = { lamp: 'lantern', nip: 'tulip', fern: 'tulip', can: 'tin', shoe: 'sock', spool: 'yarn', block: 'gift', cat: 'catstatue', lucky: 'catstatue', castle: 'pagoda', barn: 'pagoda', tent: 'pagoda', lolly: 'cupcake', dumpster: 'tub', rock: 'tomb', igloo: 'tomb', soap: 'bubbles', barrel: 'tub', house: 'mansion' };

  const P = {
    window(g, a, c, d) { R(g, -35, -125, 70, 90, '#fff4e4', 10); R(g, -30, -120, 60, 80, c, 12, glowing(c, .35)); box(g, matte(d), 0, 80, 7, 4, 80, 2); box(g, matte(d), 0, 80, 7, 60, 4, 2); R(g, -40, -36, 80, 8, '#d8c8b0', 20); },
    shelf(g, a, c, d) { R(g, -60, -8, 120, 8, d, 40); R(g, -62, -70, 124, 6, d, 40); R(g, -50, -42, 16, 34, c, 16); E(g, -14, -22, 14, 14, d); R(g, 14, -34, 30, 26, c, 24); cyl(g, shiny(c), -30, 84, 0, 10, 26); E(g, -30, -99, 6, 4, d); R(g, 10, -96, 26, 26, d, 22); for (const x of [-56, 56]) R(g, x - 3, -76, 6, 76, mix(d, '#000000', .25), 8); },
    cup(g, a, c, d) { cyl(g, shiny(c), 0, 11, 0, 12, 22); ring(g, 14, -11, 0, 7, .25, c); ring(g, 0, -18, 0, 12.4, .12, d).rotation.x = 1.57; cyl(g, matte('#6a3a1c'), 0, 22, 0, 10.5, 1); moving(g, a, (m, t) => m.children.forEach((s, j) => { const u = (t * .7 + j * 17) % 50; s.position.set(Math.sin(u * .2) * 4, 26 + u, 0); s.scale.setScalar(2 + u * .09); })); const s = g.children[g.children.length - 1]; for (let j = 0; j < 3; j++) still(ball(s, std('#ffffff', { transparent: true, opacity: .3, depthWrite: false }), 0, 30, 0, 3)).userData.anim = 1; },
    yarn(g, a, c, d) { E(g, 0, -16, 16, 16, c); for (const [rx, ry] of [[1.2, 0], [.4, .7], [-.5, -.6], [1.57, .3]]) ring(g, 0, -16, 0, 15.6, .07, mix(c, '#000000', .22)).rotation.set(rx, ry, 0); line(g, 10, -4, 28, 1, d); line(g, 28, 1, 44, -2, d); },
    tin(g, a, c, d) { cyl(g, shiny(c), 0, 15, 0, 14, 30); cyl(g, matte(d), 0, 17, 0, 14.4, 11); cyl(g, std('#dfe5f0', { metalness: .85, roughness: .25 }), 0, 30.5, 0, 14.6, 2.4); ball(g, matte('#ffffff'), 0, 17, 14.4, 6, 3, 1); },
    bowl(g, a, c, d) { put(g, DOME(), shiny(c), 0, 16, 0, 18, 16, 18, Math.PI); ring(g, 0, -16, 0, 17, .14, d).rotation.x = 1.57; for (const [x, z] of [[-6, 3], [4, -4], [6, 6], [-2, -6]]) E(g, x, -18, 6, 3.4, '#ffb04d', z); },
    box(g, a, c, d) { R(g, -22, -28, 44, 28, c, 36); for (const s of [-1, 1]) { const f = box(g, matte(d), s * 24, 32, 0, 18, 2.4, 36, s * .55); f.userData.f = 1; } box(g, matte(mix(c, '#ffffff', .5)), 0, 14, 18.4, 8, 28, 1); },
    cross(g, a, c, d) { R(g, -26, -70, 52, 52, d, 10, shiny(d)); box(g, glowing(c, .4), 0, 44, 6, 8, 36, 4); box(g, glowing(c, .4), 0, 44, 6, 36, 8, 4); post(g, 0, -18, 0, 4, '#c8ccd6'); },
    jar(g, a, c, d) { still(cyl(g, std('#dff4ff', { transparent: true, opacity: .35, roughness: .05, depthWrite: false }), 0, 16, 0, 12, 32)); cyl(g, shiny(c), 0, 35, 0, 13.5, 8); for (const [x, y, z] of [[0, -8, 2], [-4, -18, -3], [5, -14, -2], [1, -24, 3]]) E(g, x, y, 5.4, 4.4, d, z); },
    spot(g, a, c) { R(g, -10, -10, 20, 14, '#2a2a33', 18); still(put(g, geo('beam', () => new THREE.CylinderGeometry(.1, 1, 1, 20, 1, true)), flat(c, { transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, -210, 0, 62, 420, 40)); lamp(g, 0, 4, 0, 5, c); },
    star(g, a, c) { const s = moving(g, a, (m, t) => { m.rotation.y = Math.sin(t * .03) * .7; }, 0, 16, 0); const pts = []; for (let j = 0; j < 10; j++) { const an = -1.57 + j * .628, r = j % 2 ? 7 : 16; pts.push([Math.cos(an) * r, Math.sin(an) * r]); } T(s, pts, c, 8).material = glowing(c, .45); },
    trophy(g, a, c, d) { const gold = std(c, { metalness: .9, roughness: .22, emissive: '#3a2600' }); cyl(g, gold, 0, 34, 0, 14, 12); put(g, DOME(), gold, 0, 28, 0, 14, 14, 14, Math.PI); for (const s of [-1, 1]) ring(g, s * 15, -32, 0, 7, .2, c, gold); post(g, 0, -16, -6, 3, d); R(g, -12, -6, 24, 6, d, 18); },
    acacia(g, a, c, d) { line(g, 0, 0, 0, -30, '#6b4a22', 7); line(g, 0, -30, -16, -58, '#6b4a22', 4); line(g, 0, -30, 12, -54, '#6b4a22', 4); E(g, 0, -56, 44, 12, c, 0, 32); E(g, -16, -63, 24, 9, d, 8, 18); E(g, 20, -61, 20, 8, c, -8, 16); },
    post(g, a, c, d) { R(g, -22, -8, 44, 8, d, 36); post(g, 0, -80, -8, 6, c); for (let j = 0; j < 9; j++) ring(g, 0, -(14 + j * 7), 0, 6.2, .18, mix(c, '#000000', .3)).rotation.x = 1.4; R(g, -18, -86, 36, 7, d, 30); },
    palm(g, a, c) { line(g, 0, 0, 5, -36, '#8a6030', 9); line(g, 5, -36, 2, -74, '#9a7040', 8); const top = moving(g, a, (m, t) => { m.rotation.z = Math.sin(t * .03) * .06; }, 2, 74, 0); for (let j = 0; j < 7; j++) { const an = j * .9; const leaf = grp(top, 0, 0, 0); leaf.rotation.set(0, an, -.35); ball(leaf, matte(c), 18, 0, 0, 20, 3, 8); ball(leaf, matte(mix(c, '#000000', .2)), 34, -6, 0, 10, 2.4, 5, -.5); } for (const s of [-1, 1]) E(g, 2 + s * 5, -68, 5, 5, '#7a5020', 4); },
    cactus(g, a, c, d) { const m = matte(c); cyl(g, m, 0, 28, 0, 8, 54); ball(g, m, 0, 55, 0, 8); for (const [s, y0] of [[-1, 24], [1, 34]]) { cyl(g, m, s * 12, y0, 0, 5, 18, 1.57); cyl(g, m, s * 18, y0 + 10, 0, 5.4, 22); ball(g, m, s * 18, y0 + 21, 0, 5.4); } for (let j = 0; j < 14; j++) ball(g, matte(d), rr(-7, 7), rr(6, 54), 7.6, .9); },
    pyramid(g, a, c, d) { const m = put(g, geo('pyr', () => new THREE.ConeGeometry(1, 1, 4)), std(c, { flatShading: true }), 0, 40, 0, 62, 80, 62); m.rotation.y = .62; },
    ball(g, a, c, d) { E(g, 0, -14, 14, 14, c); ring(g, 0, -14, 0, 14.2, .09, d).rotation.set(.9, .5, 0); ring(g, 0, -14, 0, 14.2, .09, d).rotation.set(-.6, -.9, 0); },
    paw(g, a, c) { E(g, 0, -10, 11, 9, c, 0, 7); for (const [x, y] of [[-12, -26], [-4, -32], [6, -32], [14, -26]]) E(g, x, y, 4.4, 5.6, c, 0, 4); },
    tulip(g, a, c, d) { const s = moving(g, a, (m, t) => { m.rotation.z = Math.sin(t * .03 + m.position.x) * .08; }); line(s, 0, 0, 1, -46, d, 3); for (const k of [-1, 1]) ball(s, matte(d), k * 7, 15, 0, 9, 3.5, 3, k * .6); put(s, DOME(), matte(c), 0, 53, 0, 9, 10, 9, Math.PI); for (const [x, z] of [[-6, 3], [6, 3], [0, -6]]) cone(s, matte(c), x, 58, z, 4, 10); },
    cheese(g, a, c, d) { T(g, [[-30, 0], [30, 0], [30, -14], [-30, -34]], c, 34); for (const [x, y, r] of [[-12, -10, 4], [8, -8, 3], [18, -4, 2], [-22, -18, 3]]) ball(g, matte(d), x, -y, 17.5, r, r, 2); },
    candle(g, a, c) { post(g, 0, -36, 0, 6, c); E(g, 0, -36, 6, 2, mix(c, '#000000', .15)); const f = moving(g, a, (m, t) => { m.scale.set(1, 1 + Math.sin(t * .3 + m.position.x) * .18, 1); }, 0, 38, 0); still(cone(f, flat('#ffb84a'), 0, 8, 0, 4, 14)); lamp(g, 0, -42, 0, 3, '#ffc870'); },
    lantern(g, a, c, d) { post(g, 0, -12, 0, 2.4, mix(d, '#000000', .3)); R(g, -12, -36, 24, 6, c, 22); R(g, -8, -30, 16, 22, '#ffd86b', 14, glowing('#ffd86b', .9)); for (const x of [-9, 9]) for (const z of [-8, 8]) box(g, matte(d), x, 19, z, 2.4, 23, 2.4); R(g, -10, -9, 20, 4, d, 18); cone(g, matte(c), 0, 40, 0, 10, 8); lamp(g, 0, -19, 0, 3, '#ffd890'); },
    plant(g, a, c, d) { cyl(g, matte(d), 0, 9, 0, 11, 18); ring(g, 0, -18, 0, 11.4, .14, d).rotation.x = 1.57; for (const [x, y, r, z] of [[-10, -36, .5, 4], [0, -44, 0, -4], [10, -34, -.5, 5], [-3, -32, .15, 9]]) ball(g, matte(c), x, -y + 4, z, 6, 17, 3, r); },
    duck(g, a, c, d) { const s = moving(g, a, (m, t) => { m.position.y = Math.sin(t * .05 + m.position.x) * 2; m.rotation.z = Math.sin(t * .04) * .07; }); E(s, 0, -14, 17, 12, c, 0, 12); E(s, 13, -28, 9.5, 9.5, c); cone(s, matte(d), 25, 27, 0, 3.6, 9, -1.57); for (const z of [-1, 1]) { ball(s, std('#14101c'), 18, 31, z * 6.4, 1.7); ball(s, matte(mix(c, '#000000', .1)), -3, 15, z * 11, 9, 6, 3, -.2); } cone(s, matte(c), -17, 20, 0, 6, 12, 1.1); },
    bubbles(g, a) { const s = moving(g, a, (m, t) => m.children.forEach((b, j) => { const u = (t * .4 + j * 30) % 120; b.position.set(Math.sin(j * 2 + t * .03) * 8, u, 0); })); for (let j = 0; j < 4; j++) { const b = grp(s); b.userData.anim = 1; still(ball(b, std('#cfeeff', { transparent: true, opacity: .34, roughness: .03, metalness: .3, depthWrite: false }), 0, 0, 0, 6 + j * 2)); ball(b, flat('#ffffff'), -2 - j * .6, 2 + j * .6, 5 + j * 2, 1.4); } E(g, 0, -6, 18, 7, '#f4fbff'); },
    kelp(g, a, c) { const s = moving(g, a, (m, t) => m.children.forEach((b, j) => { b.position.x = Math.sin(t * .04 + j * .7) * 10 * (j + 1) / 8; })); for (let j = 0; j < 8; j++) { const b = grp(s, 0, 6 + j * 11, 0); b.userData.anim = 1; ball(b, matte(c), 0, 0, 0, 4, 9, 4); ball(b, matte(mix(c, '#000000', .15)), j % 2 ? 7 : -7, 0, 0, 7, 3, 2, j % 2 ? .5 : -.5); } },
    coral(g, a, c, d) { for (const [x1, y1, x2, y2] of [[0, 0, 0, -34], [0, -14, -14, -30], [0, -22, 14, -40], [0, -10, 10, -20]]) line(g, x1, y1, x2, y2, c, 7); for (const [x, y] of [[0, -36], [-14, -32], [14, -42], [10, -20]]) E(g, x, y, 5, 5, d); },
    sail(g, a, c, d) { T(g, [[-30, -14], [30, -14], [22, 0], [-22, 0]], d, 24); post(g, 0, -74, -14, 2.4, '#5a3a1a'); T(g, [[3, -68], [3, -20], [30, -20]], c, 3); T(g, [[-3, -60], [-3, -24], [-24, -24]], c, 3); T(g, [[2, -74], [16, -70], [2, -66]], '#e63946', 2); },
    planet(g, a, c, d) { E(g, 0, -30, 28, 28, c); for (const [x, y, rx, ry] of [[-8, -36, 8, 4], [10, -22, 6, 3], [6, -44, 4, 3]]) ball(g, matte(d), x, -y, 24, rx, ry, 3.5); const s = put(g, TOR(.05), std('#e8ecff', { transparent: true, opacity: .7 }), 0, 30, 0, 44, 44, 20); s.rotation.set(1.3, .2, -.3); },
    rocket(g, a, c, d) { const s = moving(g, a, (m, t) => { m.position.y = Math.sin(t * .03 + m.position.x) * 6; }); cyl(s, shiny(c), 0, 32, 0, 10, 40); cone(s, shiny(c), 0, 61, 0, 10, 18); for (const k of [-1, 1]) T(s, [[k * 9, -24], [k * 21, -8], [k * 9, -8]], d, 4); ring(s, 0, -42, 9.4, 5, .3, d); ball(s, glowing('#7fe8ff', .7), 0, 42, 8.6, 4.4, 4.4, 2); const f = grp(s, 0, 8, 0); f.userData.anim = 1; a.push(t => f.scale.y = 1 + Math.sin(t * .5) * .25); still(cone(f, flat('#ffb04d'), 0, -6, 0, 6, 18, Math.PI)); },
    catstatue(g, a, c, d) { E(g, 0, -22, 16, 22, c, 0, 13); E(g, 0, -52, 14, 13, c); for (const k of [-1, 1]) { cone(g, matte(c), k * 8, 66, 0, 5, 13, -k * .25); ball(g, glowing(d, .5), k * 5, 53, 11.6, 2.4, 2.4, 2); E(g, k * 7, -4, 6, 4, c, 9); } ball(g, matte('#e8789a'), 0, 49, 13, 1.8); ring(g, 0, -40, 0, 11.4, .2, d).rotation.x = 1.57; },
    pagoda(g, a, c, d) { R(g, -26, -30, 52, 30, c, 40); R(g, -18, -60, 36, 24, c, 30); for (const [y, r, h] of [[-30, 44, 22], [-60, 34, 20]]) { const roof = put(g, geo('pag', () => new THREE.ConeGeometry(1, 1, 4)), std(d, { flatShading: true }), 0, -y + h / 2, 0, r, h, r * .82); roof.rotation.y = .785; } box(g, glowing('#ffd86b', .7), 0, 10, 20.6, 9, 20, 2); ball(g, matte('#ffd86b'), 0, 83, 0, 3); },
    potion(g, a, c) { still(ball(g, std(c, { transparent: true, opacity: .8, roughness: .05, emissive: c, emissiveIntensity: .35, depthWrite: false }), 0, 17, 0, 16, 16, 16)); cyl(g, std('#dff4ff', { transparent: true, opacity: .5 }), 0, 37, 0, 5.4, 14); cyl(g, matte('#8a5a2a'), 0, 47, 0, 6, 8); ball(g, flat('#ffffff'), -5, 22, 14, 2.4); },
    note(g, a, c) { const s = moving(g, a, (m, t) => { m.position.y = Math.sin(t * .06 + m.position.x) * 7; m.rotation.y = Math.sin(t * .03) * .5; }); E(s, -6, -8, 8.4, 6.4, c, 0, 5); line(s, 1, -8, 1, -44, c, 3.4); line(s, 1, -44, 16, -36, c, 5); },
    pine(g, a, c, d) { post(g, 0, -18, 0, 4, '#6b4423'); for (const [y, r, h] of [[31, 20, 30], [50, 16, 28], [69, 11, 26]]) cone(g, std(c, { flatShading: true }), 0, y, 0, r, h); cone(g, matte(d), 0, 77, 0, 6.4, 12); },
    tree(g, a, c, d) { post(g, 0, -50, 0, 5.4, '#6b4423'); line(g, 0, -34, -14, -52, '#6b4423', 4); const leaf = x => std(x, { flatShading: true }); ball(g, leaf(c), 0, 68, 0, 28, 26, 24); ball(g, leaf(d), -19, 55, 8, 17, 15, 15); ball(g, leaf(d), 19, 57, 6, 17, 15, 15); ball(g, leaf(c), 4, 84, -6, 15, 14, 14); },
    pumpkin(g, a, c, d) { for (const x of [-11, 0, 11]) E(g, x, -16, 13, 16, x ? mix(c, '#000000', .1) : c, x ? 0 : 3, 14); post(g, 0, -38, -30, 3, '#3a7a2a'); for (const k of [-1, 1]) T(g, [[k * 10, -20], [k * 4, -26], [k * 2, -18]], d, 3, 16.5).material = glowing(d, .7); T(g, [[-10, -11], [-4, -6], [0, -10], [4, -6], [10, -11], [4, -9], [0, -13], [-4, -9]], d, 3, 16.8).material = glowing(d, .7); },
    tomb(g, a, c, d) { ball(g, std(c, { flatShading: true }), 0, 10, 0, 29, 27, 20); ball(g, std(mix(c, '#000000', .15), { flatShading: true }), 17, 7, 8, 13, 13, 12); line(g, -10, -26, 2, -32, d, 2, 19); line(g, -4, -14, 9, -19, d, 2, 20); },
    gift(g, a, c, d) { R(g, -18, -28, 36, 28, c, 34); box(g, shiny(d), 0, 14, 0, 6.4, 28.8, 34.8); box(g, shiny(d), 0, 14, 0, 36.8, 6.4, 34.8); for (const k of [-1, 1]) ring(g, k * 6, -33, 0, 5, .35, d).rotation.z = k * .5; },
    cupcake(g, a, c, d) { put(g, geo('cup', () => new THREE.CylinderGeometry(1, .76, 1, 14)), std(d, { flatShading: true }), 0, 10, 0, 17, 20, 17); for (const [y, r] of [[23, 18], [31, 13], [38, 8]]) ball(g, matte(c), 0, y, 0, r, r * .5, r); E(g, 0, -44, 4, 4, '#ff4a6a'); },
    hay(g, a, c, d) { cyl(g, matte(c), 0, 16, 0, 16, 50, 1.57, 24); for (const x of [-14, 14]) ring(g, x, -16, 0, 16.6, .08, d).rotation.y = 1.57; for (let j = 0; j < 14; j++) line(g, -22 + rr(0, 44), rr(-28, -6), -18 + rr(0, 40), rr(-32, -8), d, 1.4, 22); },
    books(g, a, c, d) { for (const [x, y, w, col] of [[-20, -12, 40, c], [-16, -24, 34, d], [-22, -36, 38, c]]) { R(g, x, y, w, 11.4, col, 28); box(g, matte('#f8f0dc'), x + w - 1, -(y + 5.7), 1, 3, 8.6, 28); } },
    piano(g, a, c, d) { R(g, -40, -44, 80, 44, c, 30, shiny(c)); box(g, matte(d), 0, 17, 18, 80, 5, 10); for (let j = 0; j < 8; j++) box(g, matte('#14101c'), -30 + j * 9, 20.4, 16, 4, 2, 8); for (const x of [-34, 34]) box(g, matte(mix(c, '#000000', .4)), x, 3, 20, 6, 8, 8); },
    sock(g, a, c, d) { R(g, -8, -40, 17, 32, c, 12); E(g, 3, -7, 14, 7.6, c, 0, 8); R(g, -10, -46, 21, 8, d, 15); },
    tub(g, a, c, d) { R(g, -34, -26, 68, 24, c, 36, shiny(c)); R(g, -37, -32, 74, 8, d, 40); for (const x of [-24, 24]) E(g, x, -2, 5, 5, d, 14); },
    gear(g, a, c, d) { const s = moving(g, a, (m, t) => { m.rotation.z = t * .012 * m.userData.k; }, 0, 30, 0); s.userData.k = rnd() < .5 ? 1 : -1; const mt = std(c, { metalness: .75, roughness: .35 }); cyl(s, mt, 0, 0, 0, 24, 10).rotation.x = 1.57; for (let j = 0; j < 9; j++) { const an = j * .698; box(s, mt, Math.cos(an) * 26, Math.sin(an) * 26, 0, 10, 9, 10, an); } cyl(s, matte(d), 0, 0, 0, 8, 13).rotation.x = 1.57; },
    pillar(g, a, c, d) { post(g, 0, -122, -6, 11, c); for (let j = 0; j < 8; j++) box(g, matte(mix(c, '#000000', .2)), Math.cos(j * .785) * 11, 64, Math.sin(j * .785) * 11, 1.6, 112, 1.6); R(g, -17, -130, 34, 10, d, 30); R(g, -16, -8, 32, 8, d, 30); },
    cloud(g, a, c, d) { const s = moving(g, a, (m, t) => { m.position.x = Math.sin(t * .006 + m.position.y) * 14; }); for (const [x, y, r] of [[0, -20, 22], [24, -14, 17], [-24, -12, 16], [44, -8, 11], [-42, -8, 11]]) still(ball(s, std(c, { emissive: c, emissiveIntensity: .3 }), x, -y, 0, r, r, r * .7)); still(E(s, 0, -2, 46, 6, d, 0, 12)); },
    volcano(g, a, c, d) { put(g, geo('volc', () => new THREE.CylinderGeometry(.2, 1, 1, 16)), std(c, { flatShading: true }), 0, 40, 0, 70, 80, 40); E(g, 0, -80, 14, 5, d).material = glowing(d, 1); for (const x of [-6, 5]) line(g, x, -78, x * 2.4, -52, d, 4, 15); lamp(g, 0, -84, 0, 8, d); const s = moving(g, a, (m, t) => m.children.forEach((p, j) => { const u = (t * .5 + j * 20) % 60; p.position.set(Math.sin(u * .1 + j) * 10, 88 + u, 0); p.scale.setScalar(5 + u * .2); })); for (let j = 0; j < 3; j++) { const p = still(ball(s, std('#8a7a80', { transparent: true, opacity: .4, depthWrite: false }), 0, 0, 0, 6)); p.userData.anim = 1; } },
    ferris(g, a, c, d) { line(g, -28, 0, 0, -80, mix(c, '#000000', .25), 5); line(g, 28, 0, 0, -80, mix(c, '#000000', .25), 5); const w = moving(g, a, (m, t) => { m.rotation.z = t * .004; m.children.forEach(k => { if (k.userData.anim) k.rotation.z = -m.rotation.z; }); }, 0, 80, 0); put(w, TOR(.05), matte(c), 0, 0, 0, 60, 60, 60); for (let j = 0; j < 8; j++) { const an = j * .785, x = Math.cos(an) * 60, y = Math.sin(an) * 60; line(w, 0, 0, x, -y, c, 2.4); const car = grp(w, x, y, 4); car.userData.anim = 1; box(car, matte(j % 2 ? d : '#ffd84a'), 0, -9, 0, 15, 11, 14); cone(car, matte(c), 0, 1, 0, 10, 8); } ball(w, matte(d), 0, 0, 4, 7); },
    balloon(g, a, c) { const s = moving(g, a, (m, t) => { m.position.y = Math.sin(t * .03 + m.position.x) * 5; m.rotation.z = Math.sin(t * .02) * .1; }); ball(s, std(c, { roughness: .2 }), 0, 40, 0, 16, 20, 16); cone(s, matte(c), 0, 19, 0, 3.4, 5); line(s, 0, -18, 5, -9, '#5a5060', 1.2); line(s, 5, -9, 0, 0, '#5a5060', 1.2); ball(s, flat('#ffffff'), -7, 49, 13, 2, 4, 1); },
    bridge(g, a, c, d) { const s = new THREE.Shape(); s.moveTo(-96, 0); s.lineTo(-96, 52); s.lineTo(96, 52); s.lineTo(96, 0); s.lineTo(78, 0); s.absarc(48, 18, 30, 0, Math.PI, false); s.lineTo(18, 0); s.lineTo(-18, 0); s.absarc(-48, 18, 30, 0, Math.PI, false); s.lineTo(-78, 0); put(g, geo('bridge', () => { const e = new THREE.ExtrudeGeometry(s, { depth: 34, bevelEnabled: false }); e.translate(0, 0, -17); return e; }), matte(c), 0, 0, 0); R(g, -96, -64, 192, 12, d, 42); for (let x = -90; x <= 90; x += 20) box(g, matte(d), x, 69, 18, 4, 10, 4); box(g, matte(d), 0, 75, 18, 192, 3, 4); },
    refinery(g, a, c, d) { for (const [x, h, r] of [[-41, 74, 13], [-11, 108, 9]]) { cyl(g, shiny(c), x, h / 2, 0, r, h); for (let y = 18; y < h; y += 24) ring(g, x, -y, 0, r + .6, .12, d).rotation.x = 1.57; ball(g, shiny(c), x, h, 0, r, r * .5, r); } R(g, 8, -56, 38, 56, d, 34); line(g, -28, -50, 8, -40, '#8a8f9c', 4); line(g, -2, -70, 26, -70, '#8a8f9c', 4); line(g, 26, -70, 26, -56, '#8a8f9c', 4); const f = moving(g, a, (m, t) => m.scale.set(1, 1 + Math.sin(t * .3) * .25, 1), -11, 112, 0); still(cone(f, flat('#ffb040'), 0, 8, 0, 6, 18)); lamp(g, -11, -116, 0, 3, '#ff9a30'); },
    chilipot(g, a, c, d) { cyl(g, shiny(c), 0, 15, 0, 22, 28); ring(g, 0, -29, 0, 21.6, .09, c).rotation.x = 1.57; cyl(g, matte(d), 0, 29, 0, 20, 2); for (const k of [-1, 1]) ring(g, k * 25, -16, 0, 6, .28, '#2a2a33'); const s = moving(g, a, (m, t) => m.children.forEach((p, j) => { const u = (t * .5 + j * 13) % 40; p.position.set(-8 + j * 8 + Math.sin(t * .05 + j) * 3, 34 + u, 0); p.scale.setScalar(3 + u * .1); })); for (let j = 0; j < 3; j++) { const p = still(ball(s, std('#ffffff', { transparent: true, opacity: .3, depthWrite: false }), 0, 0, 0, 3)); p.userData.anim = 1; } },
    mothman(g, a, c) { const w = moving(g, a, (m, t) => m.children.forEach((k, i) => { k.rotation.y = (i ? 1 : -1) * Math.sin(t * .08) * .5; }), 0, 40, 0); for (const k of [-1, 1]) { const wg = grp(w); wg.userData.anim = 1; T(wg, [[0, -4], [k * 50, -52], [k * 44, -12], [k * 24, 12]], c, 3); } E(g, 0, -36, 9, 22, c); E(g, 0, -66, 8.4, 8.4, c); for (const k of [-1, 1]) { lamp(g, k * 3.4, -67, 7.6, 2.2, '#ff2a2a'); R(g, k * 6 - 3, -16, 6, 16, c, 6); } },
    bigfoot(g, a, c, d) { const m = cloth(c); ball(g, m, 0, 34, 0, 20, 27, 15); ball(g, m, 0, 66, 2, 12, 12, 11); ball(g, matte(d), 0, 63, 10, 8, 7, 4); for (const k of [-1, 1]) { ball(g, std('#ffffff'), k * 4, 68, 12.4, 2); ball(g, std('#14101c'), k * 4, 68, 14, 1); ball(g, m, k * 23, 36, 0, 7, 22, 7, k * .2); ball(g, m, k * 10, 8, 2, 8, 11, 9); } },
    gazebo(g, a, c, d) { R(g, -38, -8, 76, 8, d, 56); for (const x of [-30, 30]) for (const z of [-20, 20]) cyl(g, matte(d), x, 33, z, 2.8, 50); for (const z of [-20, 20]) box(g, matte(d), 0, 28, z, 60, 3, 2.4); const roof = put(g, geo('gaz', () => new THREE.ConeGeometry(1, 1, 8)), std(c, { flatShading: true }), 0, 72, 0, 48, 28, 40); roof.rotation.y = .39; E(g, 0, -89, 3.4, 4, d); },
    marquee(g, a, c, d) { post(g, 0, -48, 0, 5, d); R(g, -40, -84, 80, 38, c, 16); const t = canvasTex(256, 96, k => { k.fillStyle = d; k.font = '900 64px system-ui'; k.textAlign = 'center'; k.fillText('ROXY', 128, 72); }); put(g, geo('pln', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: t, transparent: true }), 0, 65, 8.6, 70, 26, 1); for (let j = 0; j < 9; j++) for (const y of [-80, -50]) { const l = ball(g, flat('#fff6a0'), -34 + j * 8.5, -y, 9, 2); l.userData.anim = 1; a.push(tk => l.visible = (Math.floor(tk / 12) + j) % 2 === 0); ball(g, matte('#ff9a3a'), -34 + j * 8.5, -y, 8, 1.6); } },
    sign(g, a, c, d) { post(g, 0, -52, 0, 3, '#5a3a22'); R(g, -22, -62, 44, 22, c, 8); T(g, [[-14, -54], [6, -54], [6, -60], [16, -51], [6, -42], [6, -48], [-14, -48]], d, 3, 5.6); },
    train(g, a, c, d) { R(g, -70, -40, 140, 30, c, 40, shiny(c)); R(g, -70, -44, 140, 6, d, 42); for (let j = 0; j < 4; j++) box(g, std('#bfe6ff', { roughness: .08, metalness: .4 }), -49 + j * 32, 27, 20.4, 18, 13, 1); for (const x of [-48, -30, 30, 48]) for (const z of [-18, 18]) { cyl(g, std('#2a2a33', { metalness: .6 }), x, 7, z, 7.4, 5).rotation.x = 1.57; ball(g, matte('#c8ccd6'), x, 7, z + Math.sign(z) * 3, 2.2); } for (const x of [-73, 73]) R(g, x - 3, -20, 6, 4, d, 8); box(g, matte('#4a4a55'), 0, .8, 14, 184, 1.6, 4); },
    kayak(g, a, c, d) { const s = moving(g, a, (m, t) => { m.position.y = Math.sin(t * .05 + m.position.x) * 2.4; m.rotation.z = Math.sin(t * .03) * .06; }); ball(s, shiny(c), 0, 14, 0, 46, 9, 13); E(s, 0, -21, 10, 4, '#2a2a33', 0, 8); E(s, 0, -28, 6, 8, d); E(s, 0, -40, 5.4, 5.4, '#e8a060'); line(s, -26, -34, 26, -6, '#8a5a2a', 3, 10); for (const [x, y] of [[-26, -34], [26, -6]]) E(s, x, y, 7, 3.6, d, 10, 2); },
    falls(g, a, c, d) { const rock = std('#6a7a6a', { flatShading: true }); for (let j = 0; j < 7; j++) ball(g, rock, -33 + j * 11, 92 + rr(-4, 8), -2, rr(9, 15), rr(8, 13), 16); for (const x of [-31, 31]) for (let j = 0; j < 6; j++) ball(g, rock, x + rr(-4, 4), 8 + j * 16, -2, rr(9, 14), rr(10, 14), 14); for (let j = 0; j < 22; j++) ball(g, rock, rr(-42, 42), rr(4, 86), -16, rr(14, 22), rr(12, 18), 8); box(g, std(mix(c, '#1c78d0', .65), { roughness: .2, emissive: '#1466b8', emissiveIntensity: .45 }), 0, 43, -2, 46, 88, 10); const s = moving(g, a, (m, t) => m.children.forEach((k, j) => { k.position.y = 86 - ((t * 3 + j * 16) % 86); })); for (let j = 0; j < 8; j++) { const k = still(box(s, flat(d), -20 + j * 5.6, 0, 5, 3.4, 17, 2)); k.userData.anim = 1; } for (let j = 0; j < 7; j++) still(ball(g, std('#ffffff', { transparent: true, opacity: .6, depthWrite: false }), rr(-28, 28), rr(1, 8), 6, rr(6, 12))); },
    mansion(g, a, c, d) { R(g, -56, -70, 112, 70, c, 46); T(g, [[-62, -70], [0, -108], [62, -70]], d, 52); box(g, matte('#3a2a22'), 0, 17, 23.6, 24, 34, 3); ball(g, matte('#ffd86b'), 7, 17, 26, 1.8); for (const x of [-44, -28, 18, 34]) box(g, glowing('#ffd86b', .65), x, 48, 23.6, 11, 15, 2); for (const x of [-20, 20]) cyl(g, matte(d), x, 35, 27, 3, 70); E(g, 0, -84, 5.4, 5.4, '#ffd86b', 27); },
    school(g, a, c, d) { R(g, -60, -56, 120, 56, c, 44); R(g, -14, -84, 28, 28, c, 28); T(g, [[-18, -84], [0, -100], [18, -84]], d, 32); cyl(g, matte('#fff6e0'), 0, 70, 15, 8, 2).rotation.x = 1.57; line(g, 0, -70, 0, -76, '#14101c', 1.4, 17); line(g, 0, -70, 5, -68, '#14101c', 1.4, 17); for (let j = 0; j < 5; j++) box(g, glowing(d, .25), -46 + j * 23, 34, 22.6, 12, 16, 2); box(g, matte('#5a3a22'), 0, 10, 23, 16, 20, 2); },
    flag(g, a, c, d) { post(g, 0, -70, 0, 2, '#d8d8e0'); E(g, 0, -71, 3.4, 3.4, '#ffd84a'); E(g, 0, -3, 11, 4, '#4fa04a', 0, 9); const s = moving(g, a, (m, t) => m.children.forEach((k, j) => { k.position.z = Math.sin(t * .12 + j * .8) * 3 * (j / 6); }), 2, 61, 0); for (let j = 0; j < 7; j++) { const k = grp(s, 2.4 + j * 4.6, 0, 0); k.userData.anim = 1; box(k, matte(c), 0, 0, 0, 5, 18, 2); if (j === 2 || j === 3) box(k, matte(d), 0, 0, 1.4, 5, 8, 1); } },
    apple(g, a, c) { for (const x of [-6, 6]) E(g, x, -14, 12, 12.4, c, 0, 11); post(g, 0, -32, -22, 1.8, '#5a3a22'); E(g, 8, -29, 7, 3, '#4fbf5a'); ball(g, flat('#ffffff'), -9, 20, 10.6, 2, 3.4, 1); },
    dome(g, a, c, d) { R(g, -50, -30, 100, 30, d, 48); put(g, DOME(), shiny(c), 0, 30, 0, 34, 34, 26); post(g, 0, -78, -62, 3, c); E(g, 0, -80, 4.4, 4.4, c); for (let j = 0; j < 5; j++) cyl(g, matte(c), -38 + j * 19, 15, 25, 3.6, 26); },
    other(g, a, c) { R(g, -14, -30, 28, 30, c, 26); }
  };

  /* ---- ground ---- */
  function fillTex(cfg) {
    const { a, b, edge, top } = cfg.pal, gs = cfg.gs;
    return canvasTex(128, 128, g => {
      g.fillStyle = a; g.fillRect(0, 0, 128, 128);
      const bricks = (h, w, col) => { for (let r = 0; r * h < 128; r++) for (let x = (r % 2) * -w / 2; x < 128; x += w) { g.fillStyle = `rgba(255,255,255,${rr(0, .14)})`; g.fillRect(x + 2, r * h + 2, w - 4, h - 4); g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(x, r * h, w, h); } };
      const spots = (n, col, lo, hi) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(rr(8, 120), rr(8, 120), rr(lo, hi), rr(lo, hi) * .8, rr(0, 3), 0, 7); g.fill(); } };
      if (gs === 'brick') bricks(32, 64, edge);
      else if (gs === 'stone') bricks(42.7, 42.7, b);
      else if (gs === 'planks' || gs === 'stripes') { for (let x = 0; x < 128; x += 32) { g.fillStyle = (x / 32) % 2 ? b : a; g.fillRect(x, 0, 32, 128); g.fillStyle = edge; g.fillRect(x, 0, gs === 'planks' ? 2 : 0, 128); if (gs === 'planks') { g.fillRect(x, rr(10, 110), 32, 2); g.fillStyle = 'rgba(0,0,0,.14)'; for (let k = 0; k < 4; k++) g.fillRect(x + rr(5, 25), 0, 1.5, 128); } } }
      else if (gs === 'checker' || gs === 'tile') { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = gs === 'checker' && (x + y) % 2 ? b : a; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = gs === 'tile' ? top : edge; g.lineWidth = 3; g.strokeRect(x * 64, y * 64, 64, 64); } }
      else if (gs === 'metal') { g.strokeStyle = edge; g.lineWidth = 3; g.strokeRect(1, 1, 126, 62); g.strokeRect(1, 65, 126, 62); g.fillStyle = top; for (const x of [10, 118]) for (const y of [10, 54, 74, 118]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(60, 0); g.lineTo(10, 128); g.lineTo(-20, 128); g.fill(); }
      else if (gs === 'keys') { g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2a2633'; for (let x = 0; x < 128; x += 32) { g.fillRect(x, 0, 2, 128); g.fillRect(x + 22, 0, 20, 78); } }
      else if (gs === 'carpet') { for (let i = 0; i < 1100; i++) { g.fillStyle = rnd() < .5 ? b : top; g.fillRect(rr(0, 126), rr(0, 126), 3, 3); } }
      else if (gs === 'cheese') spots(16, b, 5, 13);
      else if (gs === 'candy') { g.strokeStyle = '#ffffff'; g.lineWidth = 12; for (let i = -128; i < 256; i += 43) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); } }
      else if (gs === 'hay') { g.strokeStyle = b; g.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = rr(0, 128), y = rr(0, 128); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-16, 16), y + rr(-7, 7)); g.stroke(); } }
      else { spots(26, b, 3, 8); spots(gs === 'sand' ? 120 : 24, top, 1, gs === 'snow' || gs === 'cloud' ? 9 : 3); }
    });
  }
  const SOFT = { grass: 1, snow: 1, cloud: 1, candy: 1, hay: 1, cheese: 1 };

  function style(cfg) {
    const night = lum(cfg.sky[0]) < .28, neon = !!cfg.neon;
    return {
      sky: cfg.sky, top: cfg.pal.top, plank: cfg.plat, neon, lip: !!SOFT[cfg.gs], tufts: cfg.gs === 'grass', gloss: cfg.gs === 'tile' || cfg.gs === 'metal' || cfg.gs === 'keys' || cfg.gs === 'checker',
      tex: () => fillTex(cfg),
      hemi: night ? [mix(cfg.sky[2], '#c8d4ff', .6), mix(cfg.sky[0], '#000000', .2), 1.35] : [mix(cfg.sky[1], '#ffffff', .65), mix(cfg.pal.b, '#806850', .5), 1.2],
      sun: night ? ['#c4d0ff', 1.35, -250, 760, 500] : [mix(cfg.sky[2], '#fff4d8', .7), 2, -320, 700, 520],
      fog: [mix(cfg.sky[1], cfg.sky[2], .5), 1500, night ? 11000 : 12000]
    };
  }

  /* ---- the layers ---- */
  function scenery(world, cfg, len, anim, from = 0) {
    rs = 1000 + (cfg.seed || 1);
    const night = lum(cfg.sky[0]) < .28;
    const span = (par, pad) => (len - VW) * par + VW + pad;                       // how much of this layer can ever be seen, in screen pixels
    const toW = (sx, par) => VW / 2 + (sx - VW / 2) / par, wy = (sy, par) => CY + (Yw(sy) - CY) / par, wz = (par, i) => D * (1 - 1 / par) - 40 + i * 3;
    cfg.layers.forEach((l, li) => {
      const par = Math.max(.15, l.par), z = wz(par, li), k = 1 / par;
      if (l.k === 'h' || l.k === 'w') {
        const water = l.k === 'w', s = new THREE.Shape(), end = span(par, 500);
        const start = from * par - 400; s.moveTo(toW(start, par), wy(VH + 120, par));
        for (let sx = start; sx <= end; sx += 10) { const y = water ? l.base + Math.sin(sx * .02) * l.amp + Math.sin(sx * .05) * l.amp * .4 : l.base + Math.sin(sx * l.fq * 3) * l.amp * .6 + Math.sin(sx * l.fq * 8 + 1) * l.amp * .35; s.lineTo(toW(sx, par), wy(y, par)); }
        s.lineTo(toW(end, par), wy(VH + 120, par));
        const gm = new THREE.ExtrudeGeometry(s, { depth: 30, bevelEnabled: true, bevelSize: 6 * k, bevelThickness: 14, bevelSegments: 3, curveSegments: 1 });
        const mat = water ? std(l.col, { roughness: .12, metalness: .3 }) : std(mix(l.c1, l.c2, .35));
        const m = still(put(world, gm, mat, 0, 0, z - 30)); m.userData.own = 1;
        if (water) { m.userData.anim = 1; const per = Math.PI * 2 / .02 / par; anim.push(t => { m.position.x = -((t * .05 * (par + .5) / .02 / par) % per) * 1; }); }
        else for (let sx = start + 300; sx < end; sx += 90) still(ball(world, std(mix(l.c1, '#000000', .12), { flatShading: true }), toW(sx + rr(-30, 30), par), wy(l.base + l.amp * .5 + rr(20, 60), par), z + 6, rr(16, 34) * k, rr(12, 26) * k, 20));
      } else if (l.k === 'm') {
        const cw = 150;
        for (let i = Math.floor(from * par / cw) - 1; i * cw < span(par, 400); i++) { const h = l.hh * (.55 + rnd() * .6), x = toW(i * cw + cw / 2, par), top = wy(l.base - h, par), foot = wy(VH + 40, par), tall = top - foot, r = (cw / 2 + 60) * k * (tall / ((VH + 40 - l.base + h) * k)); const rock = still(put(world, geo('mtn', () => new THREE.ConeGeometry(1, 1, 7)), std(l.col, { flatShading: true }), x, foot + tall / 2, z - 60, r, tall, r * .4)); rock.rotation.y = rr(0, 6); const sn = still(put(world, geo('mtn', () => new THREE.ConeGeometry(1, 1, 7)), std('#eef3ff', { flatShading: true }), x, top - tall * .11, z - 60, r * .235, tall * .23, r * .1)); sn.rotation.y = rock.rotation.y; }
      } else if (l.k === 'c') {
        const lit = l.lit && l.lit.length ? l.lit : null;
        const walls = [0, 1, 2].map(n => { const t = canvasTex(128, 256, c => { c.fillStyle = mix(l.col, '#ffffff', n * .05); c.fillRect(0, 0, 128, 256); for (let y = 12; y < 240; y += 34) for (let x = 12; x < 112; x += 32) { c.fillStyle = lit && rnd() < .42 ? lit[rnd() * lit.length | 0] : mix(l.col, '#000000', .28); c.fillRect(x, y, 18, 22); } }); return new THREE.MeshStandardMaterial(lit ? { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .22 } : { map: t }); });
        for (let sx = from * par - 100; sx < span(par, 300);) { const w = rr(70, 130), h = rr(l.mn, l.mx), x = toW(sx + w / 2, par), top = wy(440 - h, par), foot = wy(VH + 60, par); still(box(world, walls[rnd() * 3 | 0], x, (top + foot) / 2, z - rr(0, 60), w * k * .94, top - foot, 70)); still(box(world, std(mix(l.col, '#000000', .25)), x, top + 5 * k, z, w * k, 10 * k, 90)); sx += w + rr(0, 14); }
      } else if (l.k === 'p') {
        const kind = ALIAS[l.prop] || l.prop, make = P[kind] || P.other;
        for (let i = Math.floor(from * par / l.gap) - 1; i * l.gap < span(par, l.gap * 2 + 200); i++) {
          if (rnd() < .12) continue;
          const g = grp(world, toW(i * l.gap + rnd() * l.gap * .45, par), wy(l.base, par), z); g.scale.setScalar(l.sc * k);
          const before = anim.length; make(g, anim, l.c1, l.c2);
          if (z < -250) g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
          if (anim.length > before) g.userData.live = 1;
        }
      }
    });
    /* sun or moon, stars, clouds */
    const follow = (sx, sy, par) => { const g = grp(world, 0, wy(sy, par), D * (1 - 1 / par)); g.userData.anim = 1; anim.push(() => { g.position.x = cam + VW / 2 + (sx - VW / 2) / par; }); return g; };
    if (cfg.cel) { const moon = cfg.cel === 'moon', p = .15, g = follow(moon ? 620 : 650, moon ? 95 : 90, p), r = (cfg.celR || (moon ? 40 : 36)) / p, col = cfg.celCol || (moon ? '#fff6d0' : '#fff7b8'); still(ball(g, flat(col, { fog: false }), 0, 0, 0, r)); still(put(g, SPH(), flat(col, { transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), 0, 0, 0, r * 1.7, r * 1.7, 30)); if (moon) for (const [dx, dy, s] of [[-.3, .2, .2], [.25, -.25, .25], [.2, .4, .13]]) still(ball(g, flat(mix(col, '#806850', .25), { fog: false }), dx * r, dy * r, r * .92, s * r, s * r, 6)); }
    if (cfg.stars || night) { const pts = [], p = .15, z = D * (1 - 1 / p) - 60, g = follow(VW / 2, VH / 2, p); g.position.y = 0; for (let i = 0; i < 160; i++) pts.push(rr(-VW, VW) / p * .9, rr(wy(300, p), wy(4, p)), z - g.position.z); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.6, sizeAttenuation: false, fog: false }))); }
    if (cfg.clouds) for (let i = 0; i < 7; i++) { const p = .2, g = grp(world, 0, wy(60 + (i % 3) * 50, p), D * (1 - 1 / p)); g.userData.anim = 1; const sc = (.9 + (i % 2) * .35) / p; for (const [dx, dy, r] of [[0, 0, 30], [28, 6, 22], [-30, -3, 21], [52, -6, 15], [-50, -9, 13]]) still(ball(g, std('#ffffff', { emissive: '#aab8cc', emissiveIntensity: .45 }), dx * sc, dy * sc, 0, r * sc, r * .75 * sc, r * .5 * sc)); anim.push(t => { g.position.x = VW / 2 + ((((i * 260 - cam * .12 - t * .15) % 1500) + 1500) % 1500 - 180 - VW / 2) / p + cam; }); }
  }

  /* ---- weather and sparkle, one instanced mesh per level ---- */
  function effects(world, fx, anim) {
    if (!fx) return;
    const N = 30, h = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const add = { sparkles: 1, stars: 1, fireflies: 1, embers: 1 }[fx];
    const col = { snow: '#ffffff', leaves: '#e0852a', petals: '#ffc2da', bubbles: '#cfeeff', embers: '#ff8a28', stars: '#ffffff', dust: '#fff8e8', confetti: '#ffffff', sparkles: '#ffffff', fireflies: '#d0ff78', steam: '#ffffff', rain: '#c4d6ff', hearts: '#ff78a0' }[fx] || '#ffffff';
    const op = { bubbles: .4, dust: .4, steam: .16, rain: .55 }[fx] || .95;
    const gm = fx === 'confetti' ? new THREE.BoxGeometry(6, 3, 1) : fx === 'rain' ? new THREE.BoxGeometry(1.2, 13, 1) : fx === 'sparkles' || fx === 'stars' ? new THREE.OctahedronGeometry(1) : new THREE.SphereGeometry(1, 8, 6);
    const im = new THREE.InstancedMesh(gm, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), N);
    im.frustumCulled = false; world.add(im);
    if (fx === 'confetti' || fx === 'leaves') { const c = new THREE.Color(); for (let i = 0; i < N; i++) im.setColorAt(i, fx === 'leaves' ? c.set(['#e0852a', '#c94a1f', '#f2b030', '#a8401a'][i % 4]) : c.setHSL(((i * 47) % 360) / 360, .9, .6)); }
    const o = new THREE.Object3D(), mod = (v, m) => ((v % m) + m) % m;
    anim.push(t => {
      for (let i = 0; i < N; i++) {
        const s = h(i * 3.7), s2 = h(i * 9.1), s3 = h(i * 5.3); let x = 0, y = 0, sx = 1, sy = 1, sz = 1, rz = 0;
        if (fx === 'snow') { x = mod(s * VW + Math.sin(t * .02 + i) * 22 - cam * .25 * (.5 + s2), VW); y = mod(t * (.7 + s3 * 1.3) + s2 * VH, VH); sx = sy = sz = 1.4 + s * 2.2; }
        else if (fx === 'leaves' || fx === 'petals') { x = mod(s * VW + t * (.7 + s3) - cam * .3, VW + 80) - 40; y = mod(t * (.6 + s2 * .6) + s3 * VH, VH); sx = 5; sy = 2.4; sz = 1; rz = t * .045 + i; }
        else if (fx === 'bubbles') { x = mod(s * VW + Math.sin(t * .03 + i) * 14 - cam * .2, VW); y = VH - mod(t * (.5 + s3 * 1.2) + s2 * VH, VH); sx = sy = sz = 3 + s * 6; }
        else if (fx === 'embers') { x = mod(s * VW + Math.sin(t * .04 + i) * 16 - cam * .2, VW); y = VH - mod(t * (.8 + s3 * 1.5) + s2 * VH, VH); sx = sy = sz = 1.2 + s * 2; }
        else if (fx === 'stars' || fx === 'sparkles') { x = s * VW; y = s2 * VH * .8; const b = Math.max(0, Math.sin(t * .06 + i * 2)) * 4.5; sx = b * .35; sy = b; sz = b * .35; }
        else if (fx === 'dust') { x = mod(s * VW + t * .25 * (.5 + s3) - cam * .5, VW); y = s2 * VH + Math.sin(t * .02 + i) * 14; sx = sy = sz = 1.2 + s * 1.8; }
        else if (fx === 'confetti') { x = mod(s * VW + Math.sin(t * .03 + i) * 20 - cam * .3, VW); y = mod(t * (.8 + s3 * 1.4) + s2 * VH, VH); rz = t * .1 + i; }
        else if (fx === 'fireflies') { x = mod(s * VW + Math.sin(t * .02 + i * 3) * 40 - cam * .4, VW); y = s2 * VH * .8 + Math.cos(t * .025 + i) * 30; sx = sy = sz = 1.4 + 2.2 * Math.max(0, Math.sin(t * .08 + i)); }
        else if (fx === 'steam') { x = mod(s * VW - cam * .5, VW) + Math.sin(t * .03 + i) * 8; y = VH - mod(t * (.4 + s3) + s2 * VH, VH); sx = sy = sz = 8 + (1 - y / VH) * 14; }
        else if (fx === 'rain') { x = mod(s * VW * 1.2 - cam * .6 + t * 2, VW + 40); y = mod(t * (9 + s3 * 5) + s2 * VH, VH); rz = -.32; }
        else { x = mod(s * VW + Math.sin(t * .03 + i) * 16 - cam * .3, VW); y = VH - mod(t * (.5 + s3) + s2 * VH, VH); sx = sy = sz = 4; }
        o.position.set(cam + x, Yw(y), -46); o.rotation.set(0, 0, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    });
  }
  return { style, scenery, effects };
}
