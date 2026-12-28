/* The costumed pets and the critters in 3D, from the same tables the 2D art uses. Produced by Jack Orville Rose Jr. */
export function petBuilders(H) {
  const { THREE, ball, box, cyl, cone, put, grp, std, cloth, flat, eye, SPH, TOR } = H;
  const dark = () => std('#1a1424');
  const tint = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const glass = () => std('#cfeeff', { transparent: true, opacity: .2, roughness: .02, metalness: .2, depthWrite: false });

  function pet(spc, role) {
    const D = PETSP[spc], col = D[1], bel = D[2], ear = D[3], wm = D[4], fx = D[6] || '';
    const g = new THREE.Group(), a = grp(g), P = { pet: 1 }, m = cloth(col), b = cloth(bel), pink = cloth('#ffa3bb'), dk = cloth(tint(col, .65));
    ball(a, m, -1, 10, 0, 13 * wm, 9, 9 * wm); ball(a, b, 1, 7, 3.5, 9 * wm, 5, 6.5);
    const head = grp(a, 9, 15.5, 0); head.rotation.y = -.4;
    ball(head, m, 0, 0, 0, 8.6);
    if (fx === 'frog') for (const s of [-1, 1]) { ball(head, m, 1, 7, s * 4.2, 3.8); eye(head, 3.5, 7.6, s * 4.2, 2.4); }
    else for (const s of [-1, 1]) eye(head, 6.4, 2, s * 3.6, 2.2);
    if (fx === 'snout' || fx === 'dark') { ball(head, fx === 'dark' ? cloth('#6a4a3a') : b, 7, -2.6, 0, 4.4, 3.2, 4.2); ball(head, dark(), 11, -2, 0, 1.5); }
    else if (fx === 'pig') { const n = cyl(head, cloth('#ff8fae'), 8.8, -2.4, 0, 3.4, 3); n.rotation.z = Math.PI / 2; for (const s of [-1, 1]) ball(head, std('#b04a68'), 10.4, -2.4, s * 1.3, .7, 1.2, .6); }
    else if (fx === 'beak' || fx === 'bill') { const k = cone(head, std(fx === 'bill' ? '#ff9a1a' : '#ffb21f', { roughness: .4 }), 11, -1.8, 0, 3.4, 8, -Math.PI / 2); if (fx === 'bill') k.scale.z = 5; }
    else if (fx !== 'frog') { ball(head, pink, 8.4, -2, 0, 1.5); }
    if (ear === 'cat' || ear === 'round' || ear === 'long') for (const s of [-1, 1]) for (const k of [-1, 1]) { const w = box(head, flat('#3a2c40'), 8, -2.4 + k * .8, s * 5.4, .4, .4, 6); w.rotation.x = -s * k * .18; w.castShadow = false; }
    for (const s of [-1, 1]) {
      if (ear === 'round') { ball(head, m, -2, 7.6, s * 5, 2, 3.8, 3.8); ball(head, pink, -.6, 7.6, s * 5, 1, 2.2, 2.2); }
      else if (ear === 'long') { ball(head, m, -1.5, 13, s * 3.4, 2, 9, 3).rotation.x = s * .18; ball(head, pink, .2, 13, s * 3.4, .9, 6.6, 1.6).rotation.x = s * .18; }
      else if (ear === 'flop') ball(head, dk, -1, 0, s * 8.6, 3.2, 7, 2, .35);
      else if (ear === 'point' || ear === 'cat') { cone(head, m, -1, 9.4, s * 4.8, 3.6, 8).rotation.x = s * .28; cone(head, pink, .8, 9, s * 4.7, 1.9, 5).rotation.x = s * .28; }
    }
    if (ear === 'tuft') for (let i = -1; i <= 1; i++) ball(head, b, i * 2.4, 10, i * 1.2, 1.4, 4.4, 1.4, -i * .5 - .2);
    if (fx === 'spikes') for (let i = 0; i < 26; i++) { const u = (i % 7) / 6, v = (Math.floor(i / 7) - 1.5) * .5; const s = cone(a, cloth('#4a3524'), -12 + u * 17, 17 - Math.abs(u - .5) * 6 - Math.abs(v) * 4, v * 9, 1.8, 7, .35); s.rotation.x = v; }
    if (fx === 'wool') for (let i = 0; i < 16; i++) ball(a, cloth('#ffffff'), -11 + (i % 6) * 4, 15 - (i % 3) * 2.5, Math.sin(i * 2.4) * 7, 4.4);
    if (fx === 'shell') { put(a, SPH(), cloth('#4f8f4f'), -3, 13, 0, 11.5, 9, 10.5); put(a, TOR(.1), cloth('#3a6a3a'), -3, 12, 0, 11, 11, 11).rotation.x = Math.PI / 2; }
    if (fx === 'mane') for (const [x, y] of [[6, 24], [2, 19], [0, 14]]) ball(a, cloth('#5a3a1c'), x, y, 0, 3.6);
    P.tail = grp(a, -13 * wm, 11, 0);
    if (fx === 'longtail' || ear === 'cat' || fx === 'dark') for (let i = 0; i < 6; i++) ball(P.tail, m, -i * 1.6, i * 2.6, 0, 2.4 - i * .12);
    else if (fx === 'fish') cone(P.tail, std('#ff7a1a', { roughness: .4 }), -5, 0, 0, 7.5, 10, -Math.PI / 2).scale.z = 2;
    else ball(P.tail, b, -1, 0, 0, 3.8);
    const flies = role === 2 || role === 4;
    if (flies) { a.position.y = 6; P.wings = [-1, 1].map(s => { const w = grp(a, -3, 17, s * 6); ball(w, std('#ffffff', { transparent: true, opacity: .85 }), -2, 2, s * 6, 7, 2, 9).castShadow = false; return w; }); }
    else P.legs = [[-6, 1], [-4, -1], [5, -1], [6, 1]].map(([x, z]) => { const l = grp(a, x, 5, z * 5 * wm); ball(l, dk, 0, -2.6, 0, 4, 3, 3.2); return l; });
    if (role === 0) { put(head, TOR(.14), cloth('#d01c2c'), 0, 4.2, 0, 8, 8, 8).rotation.x = Math.PI / 2; for (const k of [-1, 1]) box(head, cloth('#d01c2c'), -12, 4 + k * 2, 2, 8, 2, 2, k * .45); }
    else if (role === 1) { cyl(head, cloth('#3d3d52'), 0, 7, 0, 11.5, 2); cone(head, cloth('#2b2b3a'), 0, 12.5, 0, 9, 10); ball(head, std('#ffffff'), 6, 11.5, 0, 2); ball(head, dark(), 8, 2.4, 3.8, 1.4, 3, 3); }
    else if (role === 2) { cyl(head, cloth('#4e2aa6'), 0, 7.4, 0, 11, 1.8); cone(head, cloth('#7a45dd'), -.5, 18, 0, 7.6, 20, .08); ball(head, std('#ffd84a', { emissive: '#c08800', emissiveIntensity: .8 }), 5, 15, 3, 2); }
    else if (role === 3) { cyl(head, cloth('#ffffff'), 0, 10, 0, 6, 8); for (const [x, y, z, r] of [[-4, 16, 0, 5], [2, 18, 2, 5.6], [4, 16, -3, 4.6], [0, 16, -2, 5]]) ball(head, cloth('#ffffff'), x, y, z, r); }
    else { put(head, SPH(), glass(), 0, 1, 0, 13.5, 13.5, 13.5).castShadow = false; put(head, TOR(.12), std('#c8d0e0', { metalness: .9, roughness: .3 }), 0, -8, 0, 9, 9, 9).rotation.x = Math.PI / 2; }
    return { g, a, P };
  }

  function crit(v, w, h) {
    const I = critInfo(v), s = I.s, mod = I.m, hex = c => '#' + new THREE.Color().setStyle(c).getHexString();
    const g = new THREE.Group(), a = grp(g), P = { crit: 1 }, B = cloth(hex(I.body)), Dk = cloth(hex(I.dark)), A = cloth(hex(I.acc)), W = w / 2, white = cloth('#f4f2ff');
    let ex = [W * .34, W * .5], ey = [.55, .52, .62, .5, .72, .66, .55, .62, .62, .6][s] * h, front = W * .82;
    const horn = (x, y, z, r, len, mat, tilt = 0) => cone(a, mat, x, y, z, r, len, tilt);
    if (s === 0) { ball(a, B, 0, h * .46, 0, W, h * .46, W * .85); ball(a, A, -W * .2, h * .14, W * .6, W * .25, h * .1, W * .2); front = W * .86; }
    else if (s === 1) { put(a, H.DOME(), B, 0, h * .28, 0, W, h * .72, W * .9); ball(a, Dk, 0, h * .28, 0, W * .96, h * .1, W * .86); for (const z of [-1, 1]) { for (const i of [-1, 0, 1]) box(a, dark(), i * W * .45, h * .12, z * W * .8, 2, h * .3, 2, i * .5); ball(a, A, -W * .3, h * .66, z * W * .62, 3.2); } front = W * .84; }
    else if (s === 2) { put(a, H.DOME(), white, 0, h * .55, 0, W, h * .52, W * .9); cyl(a, white, 0, h * .34, 0, W, h * .44, 0, W * .9); for (let i = 0; i < 9; i++) cone(a, white, Math.cos(i * .7) * W * .78, h * .1, Math.sin(i * .7) * W * .7, W * .24, h * .2, Math.PI); for (const z of [-1, 1]) ball(a, B, W * .2, h * .3, z * W * .95, W * .24, 4, 4); front = W * .9; }
    else if (s === 3) { ball(a, B, 0, h * .46, 0, W * .78, h * .4, W * .78); P.roll = grp(a, 0, h * .46, 0); const up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 26; i++) { const y = 1 - i / 25 * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996, d = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r); const c = cone(P.roll, Dk, d.x * W * .8, d.y * h * .42, d.z * W * .8, W * .14, h * .26); c.quaternion.setFromUnitVectors(up, d); } front = W * .72; }
    else if (s === 4) { ball(a, B, 0, h * .2, 0, W, h * .2, W * .6); ball(a, B, W * .6, h * .44, 0, W * .32, h * .3, W * .36); for (const z of [-1, 1]) { box(a, Dk, W * .6, h * .76, z * W * .2, 2.4, h * .3, 2.4, -z * .15); ball(a, A, W * .6, h * .9, z * W * .22, 3); } ball(a, A, -W * .2, h * .58, 0, W * .62, h * .48, W * .46); put(a, TOR(.14), Dk, -W * .2, h * .58, W * .44, W * .3, W * .3, W * .3); ex = [W * .78, W * .34]; front = W * .9; ey = h * .5; }
    else if (s === 5) { ball(a, B, 0, h * .38, 0, W, h * .36, W * .85); for (const z of [-1, 1]) { ball(a, Dk, W * .1, h * .08, z * W * .72, W * .45, h * .1, W * .28); ball(a, cloth('#ffffff'), W * .3, h * .76, z * W * .42, W * .28); ball(a, dark(), W * .56, h * .77, z * W * .44, 2.8); } ey = 0; }
    else if (s === 6) { ball(a, B, 0, h * .42, 0, W * .76, h * .38, W * .7); for (const z of [-1, 1]) { for (const i of [-1, 0, 1]) box(a, dark(), i * W * .4, h * .1, z * W * .6, 2, h * .3, 2, i * .6); } P.wings = [-1, 1].map(z => { const wg = grp(a, -W * .2, h * .66, z * W * .5); ball(wg, A, -W * .2, h * .14, z * W * .5, W * .3, h * .08, W * .55); return wg; }); front = W * .72; }
    else if (s === 7) { ball(a, B, 0, h * .64, 0, W * .82, h * .38, W * .8); P.legs = [0, 1, 2, 3, 4, 5].map(i => { const t = i * 1.047, l = grp(a, Math.cos(t) * W * .5, h * .42, Math.sin(t) * W * .5); for (let j = 0; j < 4; j++) ball(l, Dk, Math.cos(t) * j * 2, -j * h * .11, Math.sin(t) * j * 2, 3 - j * .35); return l; }); front = W * .78; }
    else if (s === 8) { box(a, std('#3b3f55', { metalness: .7, roughness: .4 }), 0, h * .1, 0, W * 1.64, h * .2, W * 1.3); box(a, std(hex(I.body), { metalness: .5, roughness: .35 }), 0, h * .52, 0, W * 1.5, h * .64, W * 1.2); box(a, std('#10202a', { roughness: .1 }), W * .75, h * .54, 0, 2, h * .34, W); ex = [W * .82, W * .82]; front = W * .82; }
    else { ball(a, B, 0, h * .5, 0, W * .34, h * .42, W * .34); P.wings = [-1, 1].map(z => { const wg = grp(a, 0, h * .55, z * W * .2); ball(wg, A, -W * .1, 0, z * W * .66, W * .2, h * .44, W * .62); return wg; }); front = W * .36; }
    const er = Math.max(3, h * .12);
    if (ey > 0) for (const z of [-1, 1]) { const x = s === 8 ? front + 1.5 : front - er * .2; eye(a, x, ey, z * W * .26, er * .92); const br = box(a, dark(), x + er * .8, ey + er * 1.25, z * W * .28, 1.6, 1.8, er * 2); br.rotation.x = -z * .4; }
    const top = [1, 1, 1.06, 1.16, .9, 1.02, .86, 1.02, .84, .9][s] * h, tx = s === 4 ? W * .6 : 0;
    if (mod === 0) for (const z of [-1, 1]) horn(tx, top, z * W * .36, W * .14, 12, cloth('#f3ead2'), 0).rotation.x = z * .4;
    else if (mod === 1) { box(a, dark(), tx + 1, top + 5, 0, 2, 12, 2, -.2); ball(a, A, tx + 3, top + 12, 0, 3.6); }
    else if (mod === 2) { const gold = std('#ffd84a', { metalness: .85, roughness: .25 }); cyl(a, gold, tx, top, 0, W * .4, 5); for (let i = 0; i < 5; i++) horn(tx + Math.cos(i * 1.256) * W * .34, top + 6, Math.sin(i * 1.256) * W * .34, 3, 8, gold); }
    else if (mod === 3 && ey > 0) { ball(a, std('#14121c'), front + er * .7, ey, W * .26, 1.5, er * 1.4, er * 1.4); put(a, TOR(.05), std('#14121c'), 0, ey + 3, 0, front, front, front).rotation.x = 1.45; }
    else if (mod === 4) { put(a, H.DOME(), A, tx, top - h * .06, 0, W * .62, h * .22, W * .62); box(a, A, tx + W * .62, top - h * .05, 0, W * .6, 3, W * .7); }
    else if (mod === 5) { put(a, TOR(.12), A, 0, h * .4, 0, W * .86, W * .86, W * .86).rotation.x = Math.PI / 2; horn(-W * .9, h * .28, 0, W * .2, h * .3, A, 2.2); }
    else if (mod === 6) for (const i of [-1, 0, 1]) horn(tx + i * W * .36, top + 2, 0, 4, 11, Dk);
    else if (mod === 7) P.flap = [-1, 1].map(z => ball(a, cloth('#ffffff'), -W * .2, h * .6, z * W * 1.0, 4, 7, 2.6));
    else if (mod === 8) { for (const z of [-1, 1]) horn(front, h * .12, z * 5, 3.6, 8, cloth('#e63946'), 0).rotation.x = z * Math.PI / 2; ball(a, std('#ffd84a', { metalness: .8 }), front + 1, h * .12, 0, 3); }
    else if (mod === 9 && ey > 0) for (const z of [-1, 1]) put(a, TOR(.14), std('#ffd84a', { metalness: .9, roughness: .2 }), front + er * .9, ey, z * W * .26, er * 1.35, er * 1.35, er * 1.35).rotation.y = Math.PI / 2;
    return { g, a, P };
  }
  return { pet, crit };
}
