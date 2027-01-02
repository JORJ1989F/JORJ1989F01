/* Card artwork. Everything is vector, drawn to a canvas at any size.
   Units: 0.1 mm, so a card is 635 x 889. Original designs. */
const CW = 635, CH = 889;
/* These change with the deck style; see setStyle below. */
let INK = '#14110f', RED = '#c4122b', BLUE = '#1c449c', GOLD = '#f0b429', SKIN = '#fbe9d6', PAPER = '#fdfcf7', COURT = '#fffef9', HAIR2 = '#e9e4da', SUITC = { S: '#14110f', H: '#c4122b', C: '#14110f', D: '#c4122b' }, STYLE = null;
let INDEX_FONT = '"Rokkitt", "Rockwell", "Roboto Slab", Georgia, serif';
const SUITS = ['S', 'H', 'C', 'D'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUIT_NAMES = { S: 'spades', H: 'hearts', C: 'clubs', D: 'diamonds' };
const RANK_NAMES = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };

/* Suit shapes in a box of about -50..50 */
const PIP = {
  H: 'M0 52C-7 36-50 12-50-18C-50-38-36-50-22-50C-10-50-3-42 0-31C3-42 10-50 22-50C36-50 50-38 50-18C50 12 7 36 0 52Z',
  D: 'M0-55C10-34 24-15 41 0C24 15 10 34 0 55C-10 34-24 15-41 0C-24-15-10-34 0-55Z',
  S: 'M0-54C8-36 49-10 49 17C49 33 37 42 25 42C15 42 8 37 4 29C5 41 9 49 20 54L-20 54C-9 49-5 41-4 29C-8 37-15 42-25 42C-37 42-49 33-49 17C-49-10-8-36 0-54Z',
  C: 'M-20 54C-9 49-5 38-4 23C-9 33-17 37-26 37C-40 37-50 27-50 13C-50-1-40-11-27-11C-23-11-19-10-16-8C-21-13-24-20-24-28C-24-42-14-52 0-52C14-52 24-42 24-28C24-20 21-13 16-8C19-10 23-11 27-11C40-11 50-1 50 13C50 27 40 37 26 37C17 37 9 33 4 23C5 38 9 49 20 54Z'
};
/* other cuts of the four suits */
const bits = rows => rows.map((q, y) => [...q].map((v, x) => v === '#' ? `M${x * 9.4 - 51.7} ${y * 9.4 - rows.length * 4.7}h9.6v9.6h-9.6Z` : '').join('')).join('');
const PIPSETS = {
  classic: PIP,
  geo: { H: 'M0 54L-50 4L-50-22L-28-46L0-22L28-46L50-22L50 4Z', D: 'M0-56L40 0L0 56L-40 0Z', S: 'M0-56L48 6L48 26L28 42L8 30L18 54L-18 54L-8 30L-28 42L-48 26L-48 6Z', C: 'M-18 54L-7 28L-30 40L-50 22L-50-2L-30-16L-18-14L-24-30L-10-52L10-52L24-30L18-14L30-16L50-2L50 22L30 40L7 28L18 54Z' },
  round: { H: 'M0 50C-30 34-52 14-52-14C-52-40-16-52 0-26C16-52 52-40 52-14C52 14 30 34 0 50Z', D: 'M0-54C12-26 20-16 46 0C20 16 12 26 0 54C-12 26-20 16-46 0C-20-16-12-26 0-54Z', S: 'M0-52C30-30 52-8 52 16C52 42 16 48 6 26C7 42 12 50 24 54L-24 54C-12 50-7 42-6 26C-16 48-52 42-52 16C-52-8-30-30 0-52Z', C: 'M-22 54C-10 48-5 38-4 24C-16 44-52 38-52 10C-52-10-32-18-18-10C-34-30-20-54 0-54C20-54 34-30 18-10C32-18 52-10 52 10C52 38 16 44 4 24C5 38 10 48 22 54Z' },
  gothic: { H: 'M0 56C-4 34-22 24-38 10C-58-8-50-40-26-44C-12-46-3-38 0-24C3-38 12-46 26-44C50-40 58-8 38 10C22 24 4 34 0 56Z', D: 'M0-58C4-30 14-12 38 0C14 12 4 30 0 58C-4 30-14 12-38 0C-14-12-4-30 0-58Z', S: 'M0-58C3-34 20-24 38-6C58 14 46 42 24 40C14 39 8 34 5 26C6 42 12 50 26 56L-26 56C-12 50-6 42-5 26C-8 34-14 39-24 40C-46 42-58 14-38-6C-20-24-3-34 0-58Z', C: 'M-26 56C-10 50-5 40-5 22C-12 36-22 42-32 38C-52 32-56 6-38-4C-30-9-20-8-12-2C-22-16-28-30-18-44C-10-56 10-56 18-44C28-30 22-16 12-2C20-8 30-9 38-4C56 6 52 32 32 38C22 42 12 36 5 22C5 40 10 50 26 56Z' },
  pixel: { H: bits(['..##...##..', '.####.####.', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....']), D: bits(['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....']), S: bits(['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '###########', '###########', '####.#.####', '.....#.....', '....###....']), C: bits(['....###....', '...#####...', '...#####...', '....###....', '.###.#.###.', '###########', '###########', '.###.#.###.', '.....#.....', '....###....']) }
};
const pathsOf = {}; for (const k in PIPSETS) { pathsOf[k] = {}; for (const q in PIPSETS[k]) pathsOf[k][q] = new Path2D(PIPSETS[k][q]); }
let pipPath = pathsOf.classic;
const suitColor = s => SUITC[s];

function pip(c, s, x, y, size, flip, color) {
  if (STYLE && STYLE.face) return FX.facePip(c, s, x, y, size, flip, color);
  c.save(); c.translate(x, y); if (flip) c.rotate(Math.PI); c.scale(size / 100, size / 100);
  const mode = STYLE && STYLE.draw; c.fillStyle = c.strokeStyle = color || suitColor(s);
  if (mode === 'outline' && size > 60) { c.save(); c.clip(pipPath[s]); c.globalAlpha *= .2; c.fill(pipPath[s]); c.globalAlpha /= .2; c.lineWidth = 15; c.stroke(pipPath[s]); c.restore(); }
  else { c.fill(pipPath[s]); if (mode === 'inline' && size > 60) { c.save(); c.scale(.76, .76); c.translate(0, s === 'S' || s === 'C' ? -3 : 0); c.lineWidth = 3.4; c.strokeStyle = PAPER; c.stroke(pipPath[s]); c.restore(); } if (mode === 'engraved' && size > 60) { c.clip(pipPath[s]); c.strokeStyle = PAPER; c.lineWidth = 1.7; c.globalAlpha *= .75; c.beginPath(); for (let y = -60; y < 62; y += 6.5) { c.moveTo(6, y + 14); c.lineTo(62, y - 14); } c.stroke(); } }
  c.restore();
}
function twice(c, f) { f(); c.save(); c.translate(CW, CH); c.rotate(Math.PI); f(); c.restore(); }

/* ---------- helpers for the court figures ---------- */
function pen(c) {
  const api = {
    shape(d, fill, lw = 2.6, stroke = INK) {
      const p = new Path2D(d);
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
      return p;
    },
    line(d, lw = 1.8, color = INK) { c.lineWidth = lw; c.strokeStyle = color; c.lineJoin = c.lineCap = 'round'; c.stroke(new Path2D(d)); },
    dot(x, y, r, fill, lw = 1.4) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } },
    both(f) { f(1); c.save(); c.scale(-1, 1); f(-1); c.restore(); },
    /* fill a shape with cloth: base colour plus a woven pattern */
    cloth(d, kind, a, b, e, lw = 2.8) {
      const p = new Path2D(d);
      c.save(); c.clip(p); c.fillStyle = a; c.fillRect(-340, -420, 680, 640);
      patterns[kind](c, api, a, b, e); c.restore();
      c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p);
    },
    /* a trimmed ribbon with beads along a polyline curve */
    trim(d, w, fill, bead, gap = 15) {
      const p = new Path2D(d); c.lineCap = 'butt'; c.lineJoin = 'round';
      c.lineWidth = w; c.strokeStyle = INK; c.stroke(p);
      c.lineWidth = w - 5; c.strokeStyle = fill; c.stroke(p);
      if (bead) { c.save(); c.lineCap = 'round'; c.setLineDash([0.01, gap]); c.lineWidth = w * .42; c.strokeStyle = INK; c.stroke(p); c.lineWidth = w * .42 - 2.6; c.strokeStyle = bead; c.stroke(p); c.restore(); }
    }
  };
  return api;
}
const patterns = {
  lozenge(c, p, a, b, e) {
    const w = 40, h = 54;
    for (let r = -9; r < 6; r++) for (let k = -7; k < 8; k++) {
      const x = k * w + (r & 1 ? w / 2 : 0), y = r * h / 2;
      c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x + w / 2, y); c.lineTo(x, y + h / 2); c.lineTo(x - w / 2, y); c.closePath();
      c.fillStyle = (r & 1) ? b : a; c.fill(); c.lineWidth = 1.7; c.strokeStyle = INK; c.stroke();
      p.dot(x, y, 5.2, e, 1.3); p.dot(x, y, 1.6, INK, 0);
    }
  },
  scales(c, p, a, b, e) {
    for (let r = -10; r < 9; r++) for (let k = -9; k < 10; k++) {
      const x = k * 32 + (r & 1 ? 16 : 0), y = r * 19;
      for (const [q, f] of [[17, (r & 1) ? b : a], [11, e], [5, (r & 1) ? a : b]]) { c.beginPath(); c.arc(x, y, q, 0, Math.PI); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    }
  },
  stripes(c, p, a, b, e) {
    c.save(); c.rotate(-.34);
    for (let k = -12; k < 13; k++) { const x = k * 34; c.fillStyle = b; c.fillRect(x, -460, 13, 760); c.fillStyle = e; c.fillRect(x + 18, -460, 5, 760); c.lineWidth = 1.5; c.strokeStyle = INK; for (const q of [0, 13, 18, 23]) { c.beginPath(); c.moveTo(x + q, -460); c.lineTo(x + q, 300); c.stroke(); } for (let y = -450; y < 300; y += 15) p.dot(x + 6.5, y, 2.5, e, 1); }
    c.restore();
  },
  chevron(c, p, a, b, e) {
    for (let r = -18; r < 9; r++) {
      c.beginPath(); for (let k = -10; k <= 10; k++) c.lineTo(k * 24, r * 24 + (k & 1 ? 15 : 0)); for (let k = 10; k >= -10; k--) c.lineTo(k * 24, r * 24 + 12 + (k & 1 ? 15 : 0)); c.closePath();
      c.fillStyle = r % 2 ? b : e; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    }
  },
  rosette(c, p, a, b, e) {
    for (let r = -8; r < 5; r++) for (let k = -6; k < 7; k++) {
      const x = k * 46 + (r & 1 ? 23 : 0), y = r * 40;
      for (let q = 0; q < 6; q++) { const t = q * Math.PI / 3; p.dot(x + Math.cos(t) * 8.5, y + Math.sin(t) * 8.5, 5.4, b, 1.3); }
      p.dot(x, y, 4.6, e, 1.3); p.dot(x + 23, y, 2.2, e, 1);
    }
  },
  ermine(c, p, a) {
    for (let r = -14; r < 8; r++) for (let k = -12; k < 13; k++) { const x = k * 27 + (r & 1 ? 13.5 : 0), y = r * 24; c.fillStyle = INK; c.beginPath(); c.moveTo(x, y - 7); c.quadraticCurveTo(x + 2, y, x + 5.5, y + 8); c.lineTo(x, y + 5); c.lineTo(x - 5.5, y + 8); c.quadraticCurveTo(x - 2, y, x, y - 7); c.fill(); for (const [u, v] of [[0, -11], [-4, -8], [4, -8]]) { c.beginPath(); c.arc(x + u, y + v, 1.5, 0, 7); c.fill(); } }
  }
};

/* palettes and props: one look per suit */
const KINDS6 = ['lozenge', 'scales', 'stripes', 'chevron', 'rosette', 'lozenge', 'scales'];
const makeLook = (shift = 0) => { const look = {
  S: { A: BLUE, B: RED, E: GOLD, cloak: 'lozenge', chest: 'scales', sleeve: 'stripes', hair: GOLD, K: 'sword', Q: 'lily', J: 'halberd' },
  H: { A: RED, B: BLUE, E: GOLD, cloak: 'rosette', chest: 'chevron', sleeve: 'lozenge', hair: GOLD, K: 'sceptre', Q: 'rose', J: 'arrow' },
  C: { A: GOLD, B: BLUE, E: RED, cloak: 'scales', chest: 'rosette', sleeve: 'chevron', hair: HAIR2, K: 'orb', Q: 'tulip', J: 'lute' },
  D: { A: RED, B: GOLD, E: BLUE, cloak: 'chevron', chest: 'lozenge', sleeve: 'rosette', hair: GOLD, K: 'axe', Q: 'daisy', J: 'staff' }
}; if (shift) for (const q in look) for (const part of ['cloak', 'chest', 'sleeve']) look[q][part] = KINDS6[(KINDS6.indexOf(look[q][part]) + shift) % 5]; return look; };
let LOOK = makeLook();

function face(c, p, rank, look) {
  const fem = rank === 'Q', w = fem ? .93 : 1;
  c.save(); c.scale(w, 1);
  p.shape('M-43-268C-47-232-44-198-27-175C-13-158 13-158 27-175C44-198 47-232 43-268Z', SKIN);
  /* cheeks and modelling lines */
  c.fillStyle = 'rgba(214,70,60,.26)'; for (const x of [-25, 25]) { c.beginPath(); c.ellipse(x, -202, 10, 7, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 6; i++) p.line(`M${33 - i * .4} ${-216 + i * 5}l${6 - i * .9} ${1.4}`, .9);
  /* eyes */
  p.both(s => {
    p.shape('M8-226C13-234 25-234 31-225C25-220 14-220 8-226Z', '#fff', 1.7);
    p.dot(19.5 + s * 1.6, -226.5, 4.7, rank === 'X' ? '#2f6b3c' : look.A === RED ? '#3a5f9e' : '#5a3a1e', 1);
    p.dot(19.5 + s * 1.6, -226.5, 2.1, INK, 0); p.dot(20.8 + s * 1.6, -228.2, 1, '#fff', 0);
    p.line('M7-226C12-235 26-236 33-226', 2.6); p.line('M11-238C17-241 24-241 30-238', .9);
    p.line(fem ? 'M7-243C14-250 25-250 34-242' : 'M6-242C14-249 26-249 36-239', fem ? 2 : 3.2);
    p.line('M12-218C18-216 24-216 29-219', .8);
  });
  /* nose turned slightly to one side */
  p.line('M6-236C4-226 6-214 11-206C13-201 8-198 3-199', 1.8); p.line('M-5-200C-9-201-9-205-6-207', 1.3); p.line('M2-227L4-212', .8);
  /* mouth */
  if (rank === 'X') { p.shape('M-20-190C-10-176 12-176 22-191C12-185-10-185-20-190Z', '#fff', 1.6); p.line('M-22-192C-12-180 12-180 24-193', 2.4, RED); }
  else { p.shape('M-12-187C-7-192-3-191 0-189C3-191 7-192 12-187C6-180-6-180-12-187Z', RED, 1.2); p.line('M-12-187C-5-185.500 5-185.500 12-187', 1.3); }
  p.line('M-5-172C-2-170 3-170 6-172', 1);
  c.restore();
}
function strands(c, p, d, n, dx, dy, lw = 1.3) { for (let i = 1; i <= n; i++) { c.save(); c.translate(dx * i, dy * i); p.line(d, lw); c.restore(); } }
function curl(p, x, y, r, fill) { p.dot(x, y, r, fill, 2.4); p.line(`M${x + r * .62} ${y}A${r * .62} ${r * .62} 0 1 0 ${x} ${y + r * .62}A${r * .32} ${r * .36} 0 1 0 ${x - r * .1} ${y - r * .1}`, 1.5); }

function hair(c, p, rank, look) {
  const h = rank === 'X' ? '#d9772b' : look.hair;
  p.both(() => {
    if (rank === 'Q') {
      p.shape('M20-282C78-284 84-226 76-196C70-172 96-158 88-126C80-104 52-112 46-134C40-160 50-196 40-262Z', h);
      for (const q of [0, 1, 2, 3]) p.line(`M${40 + q * 9}-${268 - q * 3}C${62 + q * 6}-236 ${46 + q * 9}-192 ${50 + q * 9}-${150 - q * 4}C${52 + q * 8}-134 ${58 + q * 7}-124 ${62 + q * 7}-120`, 1.3);
      curl(p, 72, -124, 15, h);
    } else {
      p.shape('M30-276C72-274 84-232 82-196C82-176 72-160 58-164C44-168 48-210 40-262Z', h);
      for (const q of [0, 1, 2, 3]) p.line(`M${42 + q * 7}-${266 - q}C${54 + q * 7}-236 ${50 + q * 8}-204 ${52 + q * 8}-180`, 1.3);
      curl(p, 66, -172, 17, h); curl(p, 82, -190, 11, h);
    }
  });
}
function beard(c, p, look) {
  const h = look.hair;
  p.shape('M-42-212C-46-172-34-136-14-122C-8-110-4-106 0-98C4-106 8-110 14-122C34-136 46-172 42-212C36-196 26-194 18-194C8-192-8-192-18-194C-26-194-36-196-42-212Z', h);
  p.both(() => { for (let i = 0; i < 6; i++) p.line(`M${36 - i * 6}-${200 - i * 1.5}C${36 - i * 6.3}-${172 - i * 2} ${26 - i * 4.6}-${146 - i * 3} ${14 - i * 2.4}-${128 - i * 4.5}`, 1.3); });
  p.shape('M-12-182C-7-187-3-186 0-184C3-186 7-187 12-182C6-175-6-175-12-182Z', RED, 1.3);
  p.both(() => { p.shape('M0-198C10-202 22-198 36-186C26-184 10-184 0-192Z', h, 1.8); p.line('M4-195C14-196 22-192 30-188', 1); });
}
function crown(c, p, rank, look) {
  if (rank === 'K') {
    p.shape('M-50-284C-56-330 -20-346 0-346C20-346 56-330 50-284Z', look.B === GOLD ? BLUE : look.B);
    for (const x of [-28, -10, 10, 28]) p.line(`M${x}-288C${x * 1.15}-318 ${x * .6}-336 ${x * .2}-344`, 1);
    p.shape('M-54-270L-66-332L-38-302L-24-340L0-304L24-340L38-302L66-332L54-270C20-258-20-258-54-270Z', GOLD);
    for (const [x, y] of [[-66, -336], [-24, -345], [24, -345], [66, -336]]) p.dot(x, y, 6.5, RED, 2);
    p.dot(0, -352, 7.5, GOLD, 2); p.line('M0-370L0-358M-6-364L6-364', 3);
    p.line('M-55-286C-20-274 20-274 55-286', 2); for (const x of [-38, -19, 0, 19, 38]) p.dot(x, -274 + Math.abs(x) * -.12, 4.6, x % 38 ? BLUE : RED, 1.4);
  } else if (rank === 'Q') {
    p.shape('M-44-272L-54-312L-32-294L-20-324L0-298L20-324L32-294L54-312L44-272C16-262-16-262-44-272Z', GOLD);
    for (const [x, y] of [[-54, -316], [-20, -330], [20, -330], [54, -316]]) p.dot(x, y, 6, '#fff', 1.9);
    p.shape('M0-346C7-338 9-328 0-316C-9-328-7-338 0-346Z', RED, 1.9);
    p.line('M-46-283C-16-273 16-273 46-283', 1.8); for (const x of [-30, -10, 10, 30]) p.dot(x, -271 - Math.abs(x) * .1, 4, x % 20 ? RED : BLUE, 1.3);
  } else if (rank === 'J') {
    p.shape('M40-304C70-350 118-352 132-318C120-328 108-322 104-312C96-326 84-318 82-306C72-314 56-306 48-292Z', '#fff');
    p.line('M46-298C72-330 104-338 126-324', 1.4); for (let i = 0; i < 7; i++) p.line(`M${58 + i * 10}-${308 + i * 3.4}l${6}-12`, 1);
    p.cloth('M-66-276C-80-322-30-346 20-340C66-334 80-304 62-274C20-260-24-260-66-276Z', 'stripes', look.A, look.B, look.E);
    p.trim('M-60-272C-22-258 20-258 58-270', 16, GOLD, RED, 17); p.dot(44, -296, 9, GOLD, 2); p.dot(44, -296, 4, RED, 1.3);
  } else {
    p.cloth('M-50-268C-70-330-130-330-136-250C-112-284-92-270-82-248Z', 'chevron', RED, GOLD, RED);
    p.cloth('M50-268C70-330 130-330 136-250C112-284 92-270 82-248Z', 'chevron', BLUE, GOLD, BLUE);
    p.cloth('M-54-266C-40-312-26-334 10-366C6-336 44-310 54-266Z', 'lozenge', GOLD, RED, BLUE);
    p.trim('M-56-266C-20-252 20-252 56-266', 16, INK, GOLD, 15);
    for (const [x, y] of [[-136, -244], [136, -244], [10, -362]]) { p.dot(x, y, 11, GOLD, 2.2); p.line(`M${x - 9} ${y + 2}L${x + 9} ${y + 2}M${x} ${y + 3}L${x} ${y + 10}`, 1.6); }
  }
}
function prop(c, p, kind, look) {
  const petals = (x, y, n, r, pr, f, m) => { for (let q = 0; q < n; q++) { c.save(); c.translate(x, y); c.rotate(q * 2 * Math.PI / n); p.shape(`M0-4C${pr}-${r * .5} ${pr}-${r} 0-${r}C-${pr}-${r}-${pr}-${r * .5} 0-4Z`, f, 1.8); p.line(`M0-8L0-${r * .7}`, .9); c.restore(); } p.dot(x, y, r * .3, m, 1.8); };
  const stem = (x, y) => { p.line(`M${x} ${y}C${x + 4}-180 ${x - 8}-120 ${x - 4}-20`, 7); p.line(`M${x} ${y}C${x + 4}-180 ${x - 8}-120 ${x - 4}-20`, 3, '#2f7d46'); for (const [u, s] of [[-170, 1], [-128, -1]]) p.shape(`M${x - 1} ${u}c${10 * s}-22 ${30 * s}-28 ${38 * s}-24c${-4 * s} 16 ${-18 * s} 28 ${-38 * s} 24Z`, '#2f7d46', 1.8); };
  const pole = (x, w, f) => { c.fillStyle = f; c.fillRect(x - w / 2, -330, w, 440); p.line(`M${x - w / 2}-330L${x - w / 2} 110M${x + w / 2}-330L${x + w / 2} 110`, 2.2); p.line(`M${x + w / 4}-330L${x + w / 4} 110`, .8); };
  const X = 158;
  if (kind === 'sword') {
    p.shape(`M${X}-364L${X + 12}-338L${X + 11}-62L${X - 11}-62L${X - 12}-338Z`, '#dfe6ee'); p.shape(`M${X}-360L${X + 12}-338L${X + 11}-62L${X}-62Z`, '#a9bccf', 0); p.line(`M${X}-356L${X}-62`, 1.5);
    p.shape(`M${X - 46}-66C${X - 30}-56 ${X + 30}-56 ${X + 46}-66L${X + 46}-50C${X + 30}-42 ${X - 30}-42 ${X - 46}-50Z`, GOLD); p.dot(X - 46, -58, 9, RED, 2); p.dot(X + 46, -58, 9, RED, 2); pole2(X);
  } else if (kind === 'sceptre') {
    pole(X, 13, GOLD); p.dot(X, -318, 23, RED, 2.6); p.line(`M${X - 23}-318L${X + 23}-318M${X}-341C${X - 14}-330 ${X - 14}-306 ${X}-295M${X}-341C${X + 14}-330 ${X + 14}-306 ${X}-295`, 1.7); p.shape(`M${X}-368L${X + 7}-356L${X + 17}-352L${X + 7}-347L${X}-338L${X - 7}-347L${X - 17}-352L${X - 7}-356Z`, GOLD, 2); for (const y of [-286, -262, -120]) p.shape(`M${X - 15} ${y}h30v10h-30Z`, BLUE, 2);
  } else if (kind === 'orb') {
    pole(X, 12, BLUE); p.dot(X, -292, 36, BLUE, 2.8); p.trim(`M${X - 35}-292C${X - 15}-282 ${X + 15}-282 ${X + 35}-292`, 13, GOLD, RED, 12); p.trim(`M${X}-328C${X + 3}-312 ${X + 3}-300 ${X}-288`, 11, GOLD); p.shape(`M${X - 5}-330v-12h-12v-10h12v-14h10v14h12v10h-12v12Z`, GOLD, 2);
  } else if (kind === 'axe') {
    pole(X, 13, '#b98545'); p.shape(`M${X + 6}-322C${X + 26}-326 ${X + 42}-344 ${X + 52}-352C${X + 66}-310 ${X + 62}-262 ${X + 46}-232C${X + 36}-248 ${X + 22}-258 ${X + 6}-260Z`, '#dfe6ee'); p.line(`M${X + 44}-340C${X + 54}-306 ${X + 52}-266 ${X + 40}-242`, 1.5); p.shape(`M${X - 6}-316L${X - 34}-292L${X - 6}-270Z`, GOLD); p.shape(`M${X - 8}-332h16l-8-30Z`, GOLD, 2.2);
  } else if (kind === 'halberd') {
    pole(X, 11, '#b98545'); p.shape(`M${X}-368L${X + 11}-320L${X}-304L${X - 11}-320Z`, '#dfe6ee', 2.2); p.line(`M${X}-364L${X}-306`, 1.2); p.shape(`M${X + 6}-304C${X + 30}-310 ${X + 40}-300 ${X + 48}-310C${X + 52}-284 ${X + 44}-264 ${X + 32}-254C${X + 26}-266 ${X + 16}-268 ${X + 6}-268Z`, '#c5d2df', 2.2); p.shape(`M${X - 6}-298L${X - 36}-284L${X - 6}-276Z`, '#c5d2df', 2.2); p.shape(`M${X - 9}-256h18l6 34l-9-8l-6 12l-6-12l-9 8Z`, RED, 1.8);
  } else if (kind === 'arrow') {
    pole(X, 9, '#b98545'); p.shape(`M${X}-368L${X + 19}-318L${X + 5}-326L${X - 5}-326L${X - 19}-318Z`, '#dfe6ee', 2.3); for (let i = 0; i < 5; i++) { p.shape(`M${X + 4}-${196 - i * 16}l20-14v14l-20 14Z`, i & 1 ? GOLD : BLUE, 1.5); p.shape(`M${X - 4}-${196 - i * 16}l-20-14v14l20 14Z`, i & 1 ? GOLD : BLUE, 1.5); }
  } else if (kind === 'staff') {
    pole(X, 12, BLUE); for (const y of [-240, -180, -120]) p.trim(`M${X - 9} ${y}L${X + 9} ${y - 16}`, 11, GOLD); p.dot(X, -318, 25, GOLD, 2.6); p.shape(`M${X}-340L${X + 15}-318L${X}-296L${X - 15}-318Z`, RED, 2); p.shape(`M${X - 17}-294h34v10h-34Z`, RED, 2.2); p.dot(X, -351, 8, BLUE, 2);
  } else if (kind === 'lute') {
    pole(X, 15, '#8a5526'); for (let i = 0; i < 9; i++) p.line(`M${X - 7}-${300 - i * 22}h14`, 1.4, GOLD); p.shape(`M${X - 12}-318h24l6-40l-16-8h-14Z`, RED); for (const y of [-350, -336, -324]) { p.dot(X - 20, y, 4.6, GOLD, 1.5); p.dot(X + 21, y, 4.6, GOLD, 1.5); }
  } else if (kind === 'rose') { stem(X, -270); petals(X, -296, 5, 42, 24, RED, GOLD); petals(X, -296, 5, 25, 14, '#e5596a', GOLD); }
  else if (kind === 'daisy') { stem(X, -270); petals(X, -296, 12, 44, 9, '#fff', GOLD); }
  else if (kind === 'tulip') { stem(X, -262); p.shape(`M${X}-262C${X - 42}-266 ${X - 38}-318 ${X - 30}-346L${X - 13}-318L${X}-356L${X + 13}-318L${X + 30}-346C${X + 38}-318 ${X + 42}-266 ${X}-262Z`, RED); p.shape(`M${X}-264C${X - 20}-286 ${X - 14}-324 ${X}-352C${X + 14}-324 ${X + 20}-286 ${X}-264Z`, GOLD, 2); p.line(`M${X}-272L${X}-330M${X - 24}-280L${X - 27}-326M${X + 24}-280L${X + 27}-326`, 1.2); }
  else if (kind === 'lily') { stem(X, -262); p.shape(`M${X}-258C${X - 12}-284 ${X - 44}-286 ${X - 46}-322C${X - 30}-318 ${X - 20}-314 ${X - 14}-306C${X - 16}-328 ${X - 8}-348 ${X}-362C${X + 8}-348 ${X + 16}-328 ${X + 14}-306C${X + 20}-314 ${X + 30}-318 ${X + 46}-322C${X + 44}-286 ${X + 12}-284 ${X}-258Z`, '#fff'); p.line(`M${X}-264L${X}-340M${X - 8}-280C${X - 22}-292 ${X - 32}-302 ${X - 38}-314M${X + 8}-280C${X + 22}-292 ${X + 32}-302 ${X + 38}-314`, 1.3); for (const q of [-10, 0, 10]) { p.line(`M${X}-286L${X + q}-310`, 1.3, GOLD); p.dot(X + q, -313, 3.4, GOLD, 1.1); } }
  else if (kind === 'marotte') { pole(X, 10, GOLD); petals(X, -300, 8, 40, 12, GOLD, RED); p.dot(X, -300, 15, '#fff', 2); p.line(`M${X - 6}-303h2M${X + 4}-303h2M${X - 7}-296C${X - 3}-290 ${X + 3}-290 ${X + 7}-296`, 1.8); }
  function pole2(x) { c.fillStyle = INK; c.fillRect(x - 8, -46, 16, 150); for (let y = -40; y < 100; y += 9) p.line(`M${x - 8} ${y}L${x + 8} ${y - 6}`, 1.4, GOLD); }
}
function hand(c, p, x, y, flip) {
  c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
  p.shape('M-24-20C-10-30 16-30 24-22C31-18 31-9 26-7C32-4 31 6 25 7C30 11 28 19 22 20C24 26 18 32 10 31C-4 32-18 30-28 24Z', SKIN, 2.4);
  p.line('M26-7C18-9 8-9 0-7M25 7C18 5 8 5 0 7M22 20C16 18 8 18 1 20', 1.6); p.shape('M-24-20C-16-34 4-36 12-28C10-21 0-20-8-16Z', SKIN, 2); c.restore();
}

/* one half of a double-ended court figure, centred on the card's middle */
function figure(c, rank, suit) {
  const p = pen(c), L = rank === 'X' ? { A: BLUE, B: RED, E: GOLD, cloak: 'chevron', chest: 'lozenge', sleeve: 'stripes', hair: GOLD } : LOOK[suit];
  /* fine engraved background */
  c.save(); c.globalAlpha = .17; for (let y = -364; y < 120; y += 7) p.line(`M-230 ${y}L230 ${y}`, 1, BLUE); c.restore();
  const k = rank === 'X' ? 'marotte' : L[rank];
  hair(c, p, rank, L);
  /* cloak */
  p.cloth('M-26-150C-96-150-170-124-240-72L-240 130L240 130L240-72C170-124 96-150 26-150Z', L.cloak, L.A, L.B, L.E);
  p.both(() => { p.line('M104-136C120-90 118-20 104 90', 3.4); p.line('M112-132C130-90 128-20 114 90', 1.3); });
  /* chest panel and trims */
  p.cloth('M-52-146L52-146L92 130L-92 130Z', L.chest, L.B, L.A, L.E);
  p.both(() => p.trim('M54-146L96 130', 21, L.E === GOLD ? GOLD : L.E, L.E === GOLD ? RED : GOLD, 17));
  p.trim('M0-120L0 130', 15, '#fff', L.A === GOLD ? RED : L.A, 22);
  prop(c, p, k, L);
  /* near arm: sleeve, cuff and hand on the prop */
  p.cloth('M240-44C196-66 150-52 128-26C112-6 108 24 122 46C150 66 200 74 240 70Z', L.sleeve, L.E, L.A, L.B);
  p.line('M232-30C196-44 166-32 150-10M236 52C204 54 176 46 160 30', 1.6);
  p.trim('M124 50C146 74 186 82 232 78', 15, '#fff', null); hand(c, p, 152, 14, false);
  /* far arm across the chest */
  p.cloth('M-240-20C-206-50-150-44-118-14C-96 8-84 34-82 58C-124 84-190 86-240 74Z', L.sleeve, L.A, L.E, L.B);
  p.line('M-226-8C-190-30-152-18-128 8M-230 56C-190 66-140 62-110 44', 1.6);
  p.trim('M-98-10C-74 8-62 34-64 64', 18, '#fff', L.B, 15); hand(c, p, -42, 28, false);
  /* neck, collar */
  p.shape('M-20-184L-24-138C-10-126 10-126 24-138L20-184Z', SKIN, 2.2);
  if (rank === 'K') p.cloth('M-34-160C-84-158-124-138-146-112C-120-92-84-84-52-88C-30-100-14-112 0-112C14-112 30-100 52-88C84-84 120-92 146-112C124-138 84-158 34-160C20-142-20-142-34-160Z', 'ermine', '#fff');
  else if (rank === 'Q') { p.shape('M-28-158C-70-150-98-132-112-108C-84-112-60-108-44-94C-30-106-14-112 0-112C14-112 30-106 44-94C60-108 84-112 112-108C98-132 70-150 28-158C14-138-14-138-28-158Z', '#fff'); p.both(() => { for (let i = 0; i < 6; i++) p.line(`M${20 + i * 5}-${146 + i * 1.5}C${36 + i * 6}-140 ${48 + i * 7}-${126 + i} ${52 + i * 9}-${108 + i * .6}`, 1.2); }); p.trim('M-24-142C-10-126 10-126 24-142', 11, GOLD, '#fff', 11); p.dot(0, -119, 7, RED, 1.8); }
  else { for (let i = -5; i <= 5; i++) { const t = i * .27, x = Math.sin(t) * 96, y = -158 + Math.cos(t) * 46; c.save(); c.translate(x * .42, -152 + Math.abs(i) * -1.4); c.rotate(-t * 1.25); p.shape('M-13 0L13 0L0 50Z', i & 1 ? L.E : (rank === 'X' ? RED : '#fff'), 2); if (rank === 'X') p.dot(0, 50, 5, GOLD, 1.6); c.restore(); } p.trim('M-30-152C-12-138 12-138 30-152', 14, L.A, GOLD, 13); }
  face(c, p, rank, L);
  if (rank === 'K') beard(c, p, L);
  /* fringe */
  const h = rank === 'X' ? '#d9772b' : L.hair;
  if (rank !== 'X') p.both(() => { p.shape(rank === 'Q' ? 'M0-274C-4-258-24-250-42-240C-48-262-36-280 0-280Z' : 'M0-276C-6-262-22-256-43-250C-48-266-36-282 0-282Z', h, 2); p.line('M-4-272C-12-262-26-256-38-252', 1.1); });
  crown(c, p, rank, L);
}

const mirror = { K: { S: 1, H: -1, C: -1, D: 1 }, Q: { S: -1, H: 1, C: 1, D: -1 }, J: { S: 1, H: -1, C: 1, D: -1 } };
function court(c, rank, suit) {
  const x0 = 92, y0 = 66, w = CW - 184, h = CH - 132;
  c.fillStyle = COURT; c.fillRect(x0, y0, w, h);
  const dir = rank === 'X' ? 1 : mirror[rank][suit];
  twice(c, () => {
    c.save(); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w, y0); c.lineTo(x0 + w, CH / 2 + 44 * dir); c.lineTo(x0, CH / 2 - 44 * dir); c.closePath(); c.clip();
    c.translate(CW / 2, CH / 2); c.scale(dir, 1); figure(c, rank, suit); c.restore();
  });
  /* diagonal sash where the two halves meet */
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  const p = pen(c); p.trim(`M${x0 - 10} ${CH / 2 - 45 * dir}L${x0 + w + 10} ${CH / 2 + 45 * dir}`, 20, GOLD, rank === 'X' ? BLUE : suitColor(suit) === RED ? BLUE : RED, 19); c.restore();
  if (rank !== 'X') twice(c, () => {
    const px = dir > 0 ? x0 + 50 : x0 + w - 50;
    c.save(); c.lineJoin = 'round'; c.translate(px, y0 + 56); c.scale(.78, .78); c.lineWidth = 15; c.strokeStyle = COURT; c.stroke(pipPath[suit]); c.restore(); pip(c, suit, px, y0 + 56, 78);
  });
  const fr = STYLE && STYLE.frame; c.strokeStyle = BLUE; c.lineJoin = 'miter';
  if (fr === 'deco') { c.strokeStyle = GOLD; for (const [o, l] of [[0, 5], [8, 1.6], [13, 1.6]]) { c.lineWidth = l; c.beginPath(); const k = 26 - o; const X0 = x0 - o, X1 = x0 + w + o, Y0 = y0 - o, Y1 = y0 + h + o; c.moveTo(X0 + k, Y0); c.lineTo(X1 - k, Y0); c.lineTo(X1 - k, Y0 + k / 2); c.lineTo(X1, Y0 + k); c.lineTo(X1, Y1 - k); c.lineTo(X1 - k, Y1 - k / 2); c.lineTo(X1 - k, Y1); c.lineTo(X0 + k, Y1); c.lineTo(X0 + k, Y1 - k / 2); c.lineTo(X0, Y1 - k); c.lineTo(X0, Y0 + k); c.lineTo(X0 + k, Y0 + k / 2); c.closePath(); c.stroke(); } }
  else if (fr === 'heavy') { c.strokeStyle = suitColor(suit); c.lineWidth = 9; c.strokeRect(x0, y0, w, h); }
  else if (fr === 'dots') { c.save(); c.lineCap = 'round'; c.lineWidth = 7; c.setLineDash([.01, 13]); c.strokeRect(x0, y0, w, h); c.restore(); }
  else if (fr !== 'none') { c.lineWidth = 3.2; c.strokeRect(x0, y0, w, h); c.lineWidth = 1.1; c.strokeRect(x0 - 6, y0 - 6, w + 12, h + 12); }
}

const LAYOUT = {
  2: [[1, 0], [1, 6]], 3: [[1, 0], [1, 3], [1, 6]], 4: [[0, 0], [2, 0], [0, 6], [2, 6]], 5: [[0, 0], [2, 0], [1, 3], [0, 6], [2, 6]],
  6: [[0, 0], [2, 0], [0, 3], [2, 3], [0, 6], [2, 6]], 7: [[0, 0], [2, 0], [1, 1.5], [0, 3], [2, 3], [0, 6], [2, 6]],
  8: [[0, 0], [2, 0], [1, 1.5], [0, 3], [2, 3], [1, 4.5], [0, 6], [2, 6]], 9: [[0, 0], [2, 0], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4], [0, 6], [2, 6]],
  10: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [0, 4], [2, 4], [1, 5], [0, 6], [2, 6]]
};
function indexMark(c, r, s) {
  c.fillStyle = suitColor(s); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.save(); c.translate(49, 101); c.font = (STYLE ? STYLE.fw : 600) + ' ' + 104 * (STYLE ? STYLE.fs : 1) + 'px ' + INDEX_FONT;
  const m = c.measureText(r).width, max = r === '10' ? 70 : 60; c.scale(Math.min(1.06, max / m), 1); c.fillText(r, 0, 0); c.restore();
  pip(c, s, 49, 143, 52);

}
function drawFace(c, id) {
  if (STYLE && STYLE.face) return FX.face(c, id); /* the themed decks: see faces.js */
  c.fillStyle = PAPER; c.fillRect(0, 0, CW, CH); if (STYLE && STYLE.tint) { c.save(); c.globalAlpha = .055; STYLE.back(c, STYLE.p); c.restore(); }
  if (id >= 52) {
    court(c, 'X', id === 52 ? 'S' : 'H');
    twice(c, () => { c.fillStyle = id === 52 ? SUITC.H : SUITC.S; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = (STYLE ? STYLE.fw : 600) + ' ' + 60 * (STYLE ? STYLE.fs : 1) + 'px ' + INDEX_FONT; 'JOKER'.split('').forEach((l, i) => c.fillText(l, 46, 74 + i * 49)); });
    if (id === 53) { c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#888'; c.fillRect(80, 50, CW - 160, CH - 100); c.restore(); }
    return;
  }
  const s = SUITS[id / 13 | 0], r = RANKS[id % 13];
  if (r === 'A') {
    if (STYLE && STYLE.id) themedAce(c, s); else if (s === 'S') aceOfSpades(c); else { pip(c, s, CW / 2, CH / 2, 190); }
  } else if (LAYOUT[r]) {
    for (const [x, y] of LAYOUT[r]) pip(c, s, CW / 2 + (x - 1) * 148, 141 + y * (CH - 282) / 6, 122, y > 3);
  } else court(c, r, s);
  twice(c, () => indexMark(c, r, s));
}
/* the card room's cards: white stock and a large index in the corners, the kind used in casinos */
function jumboFace(c, id) {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, CW, CH); if (id >= 52) { court(c, 'X', id === 52 ? 'S' : 'H'); return; } const s = SUITS[id / 13 | 0], r = RANKS[id % 13], paper = PAPER;
  if (r === 'A') pip(c, s, CW / 2 + 8, CH / 2, s === 'S' ? 350 : 290); else if (LAYOUT[r]) for (const [x, y] of LAYOUT[r]) pip(c, s, CW / 2 + (x - 1) * 100, 176 + y * (CH - 352) / 6, 92, y > 3); else { c.save(); c.translate(CW / 2, CH / 2); c.scale(.66, .8); c.translate(-CW / 2, -CH / 2); COURT = '#ffffff'; court(c, r, s); c.restore(); }
  twice(c, () => { c.fillStyle = suitColor(s); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.save(); c.translate(92, 202); c.font = '700 252px ' + INDEX_FONT; const m = c.measureText(r).width, max = r === '10' ? 158 : 146; c.scale(Math.min(1, max / m), 1); c.fillText(r, 0, 0); c.restore(); pip(c, s, 92, 278, 112); });
}
function aceOfSpades(c) {
  c.save(); c.translate(CW / 2, CH / 2 - 6);
  const S = 3.55, sp = new Path2D(PIP.S);
  c.save(); c.scale(S, S); c.fillStyle = INK; c.fill(sp); c.clip(sp);
  c.strokeStyle = PAPER; c.lineWidth = 4.4; c.globalAlpha = 1; c.stroke(sp); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(sp);
  /* guilloche rosette inside */
  c.translate(0, 9); c.strokeStyle = PAPER; c.lineWidth = .32;
  for (let k = 0; k < 18; k++) { c.beginPath(); for (let t = 0; t <= 360; t += 2) { const a = t * Math.PI / 180, q = 17 + 7 * Math.cos(8 * a + k * Math.PI / 9); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); }
  c.lineWidth = .7; for (const q of [9, 25.6]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke(); }
  c.restore();
  c.save(); c.translate(0, 32); pip(c, 'S', 0, 0, 44, false, PAPER); c.restore();
  /* scrolls each side of the stem */
  const p = pen(c); p.both(() => { p.line('M52 178C96 196 150 190 160 156C166 132 136 124 130 146C127 160 144 166 149 154', 4); p.line('M70 190C104 214 158 212 186 184', 2.2); p.dot(192, 178, 5, INK, 0); p.shape('M100 196C110 178 128 176 138 182C130 196 114 202 100 196Z', INK, 0); });
  c.fillStyle = INK; c.textAlign = 'center'; c.font = '600 25px ' + INDEX_FONT; c.fillText('LINEN FINISH', 0, 243);
  c.restore();
}

/* every themed ace is a window onto its own card back */
function themedAce(c, s) {
  c.save(); c.translate(CW / 2, CH / 2); const k = s === 'S' ? 3.7 : 2.7; c.save(); c.scale(k, k); c.lineJoin = 'round'; c.strokeStyle = suitColor(s); c.lineWidth = 7.5; c.stroke(pipPath[s]); c.strokeStyle = PAPER; c.lineWidth = 3.6; c.stroke(pipPath[s]); c.clip(pipPath[s]); c.scale(1 / k * .86, 1 / k * .86); c.translate(-CW / 2, -CH / 2); STYLE.back(c, STYLE.p); c.restore();
  c.save(); c.scale(k, k); c.strokeStyle = suitColor(s); c.lineWidth = 1.2; c.stroke(pipPath[s]); c.restore(); c.restore();
}
/* switch every colour, letter and suit shape to one deck style */
let FOUR = false; function setFour(on) { FOUR = on; }
function setStyle(st) {
  STYLE = st; const d = st || {}, q = d.court || {}; INK = d.ink || '#14110f'; RED = (d.cp || [])[0] || '#c4122b'; BLUE = (d.cp || [])[1] || '#1c449c'; GOLD = (d.cp || [])[2] || '#f0b429'; SKIN = (d.cp || [])[3] || '#fbe9d6'; HAIR2 = (d.cp || [])[4] || '#e9e4da';
  PAPER = d.paper || '#fdfcf7'; COURT = d.courtbg || (d.paper ? d.paper : '#fffef9'); const r = d.r || '#c4122b', k = d.k || '#14110f'; const night = d.id && FX.isDark(PAPER); SUITC = { S: k, H: r, C: d.c4 || (FOUR ? (night ? '#5fdc8c' : '#13743a') : k), D: d.d4 || (FOUR ? (night ? '#74b4ff' : '#1b57bd') : r) }; INDEX_FONT = (d.font ? `"${d.font}", ` : '') + '"Rokkitt", "Rockwell", "Roboto Slab", Georgia, serif'; pipPath = d.face ? FX.CUTS[d.face.cut || 'classic'] : pathsOf[d.pips || 'classic']; LOOK = makeLook(d.id ? d.id % 5 : 0);
}
function withStyle(st, f) { const old = STYLE; setStyle(st); try { return f(); } finally { setStyle(old); } }

/* ---------- card back ---------- */
const BACKS = { Crimson: ['#9a0a1f', '#6d0615'], Royal: ['#173c8c', '#0f2a66'], Ink: ['#1b1a1d', '#000'], Plum: ['#5c1f63', '#431448'] };
/* fine < 1 thins the linework so the back keeps its colour when seen small */
function drawBack(c, name, fine = 1) {
  const [col, deep] = BACKS[name], W = CW, H = CH, m = 34, cx = W / 2, cy = H / 2, white = '#fffdf6';
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  c.beginPath(); c.roundRect(m, m, W - 2 * m, H - 2 * m, 14); c.fillStyle = col; c.fill();
  c.save(); c.clip(); c.strokeStyle = white; c.lineCap = c.lineJoin = 'round';
  /* lattice */
  const g = 31.5; c.lineWidth = 1.5 * fine;
  for (let k = -40; k < 60; k++) for (const s of [1, -1]) { c.beginPath(); c.moveTo(cx + k * g - s * H * .36, cy - H / 2); c.lineTo(cx + k * g + s * H * .36, cy + H / 2); c.stroke(); }
  const dy = g / .72;
  for (let r = -24; r <= 24; r++) for (let k = -24; k <= 24; k++) { const x = cx + (k + (r & 1 ? .5 : 0)) * g, y = cy + r * dy / 2; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fillStyle = white; c.fill(); const yy = y, xx = x + g / 2; for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; c.beginPath(); c.ellipse(xx + Math.cos(a) * 4.6, yy + Math.sin(a) * 4.6, 2.9, 1.5, a, 0, 7); c.fill(); } }
  /* medallions */
  const rosette = (x, y, R, petals, rings) => {
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, R + 11, 0, 7); c.fillStyle = white; c.fill(); c.beginPath(); c.arc(0, 0, R + 6.5, 0, 7); c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = deep; c.fill(); c.strokeStyle = white;
    for (let i = 0; i < petals * 2; i++) { const a = i * Math.PI / petals; c.beginPath(); c.arc(Math.cos(a) * (R + 3.2), Math.sin(a) * (R + 3.2), 1.9, 0, 7); c.fillStyle = white; c.fill(); }
    c.lineWidth = Math.max(.9, R / 125) * fine;
    for (const [q0, q1, n, f] of rings) for (let k = 0; k < n; k++) { c.beginPath(); for (let t = 0; t <= 720; t++) { const a = t * Math.PI / 360, q = R * (q0 + q1 * Math.cos(f * a + k * 2 * Math.PI / n)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.stroke(); }
    for (let i = 0; i < petals; i++) { c.save(); c.rotate(i * 2 * Math.PI / petals); c.beginPath(); c.moveTo(0, -R * .05); c.bezierCurveTo(R * .1, -R * .12, R * .09, -R * .25, 0, -R * .33); c.bezierCurveTo(-R * .09, -R * .25, -R * .1, -R * .12, 0, -R * .05); c.fillStyle = white; c.fill(); c.beginPath(); c.moveTo(0, -R * .1); c.lineTo(0, -R * .24); c.strokeStyle = deep; c.stroke(); c.restore(); c.strokeStyle = white; }
    c.beginPath(); c.arc(0, 0, R * .07, 0, 7); c.fillStyle = white; c.fill(); c.beginPath(); c.arc(0, 0, R * .035, 0, 7); c.fillStyle = deep; c.fill(); c.restore();
  };
  rosette(cx, cy, 176, 12, [[.84, .13, 6, 24], [.56, .15, 7, 12], [.4, .05, 3, 24]]);
  for (const s of [-1, 1]) {
    rosette(cx, cy + s * 288, 82, 8, [[.8, .17, 5, 16], [.5, .13, 4, 8]]);
    for (const q of [-1, 1]) {
      rosette(cx + q * 190, cy + s * 332, 47, 6, [[.78, .18, 4, 12]]);
      c.save(); c.translate(cx, cy); c.scale(q, s); c.lineWidth = 9; c.strokeStyle = col; const sc = new Path2D('M96 226C140 214 172 232 186 262M104 300C130 292 138 312 126 324M196 170C236 176 246 212 222 226C204 236 190 216 204 206M226 150C232 120 222 96 200 84'); c.lineWidth = 15; c.stroke(sc); c.strokeStyle = white; c.lineWidth = 6; c.stroke(sc); c.restore();
    }
  }
  c.restore();
  c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.roundRect(m + 4, m + 4, W - 2 * m - 8, H - 2 * m - 8, 11); c.stroke(); c.strokeStyle = white; c.lineWidth = 3.4; c.beginPath(); c.roundRect(m + 11, m + 11, W - 2 * m - 22, H - 2 * m - 22, 8); c.stroke();
}

function cardCanvas(height, draw) {
  const cv = document.createElement('canvas'); cv.height = height; cv.width = Math.round(height * CW / CH);
  const c = cv.getContext('2d'); c.scale(cv.width / CW, cv.height / CH); draw(c); return cv;
}
function cardName(id) { if (id >= 52) return id === 52 ? 'Joker, colour' : 'Joker, black'; const r = RANKS[id % 13]; return (RANK_NAMES[r] || r) + ' of ' + SUIT_NAMES[SUITS[id / 13 | 0]]; }

/* ---------- Color Rush: 4 colours of 13, then the two wilds ---------- */
const RUSH = ['#c2182f', '#e2a90d', '#1d8345', '#2156b8'];
function rushFace(c, i) {
  const wild = i > 51, col = RUSH[i / 13 | 0], v = i % 13, cx = CW / 2, cy = CH / 2, ink = '#14110f', pale = '#fffbf0';
  c.fillStyle = pale; c.fillRect(0, 0, CW, CH); c.save(); c.beginPath(); c.roundRect(26, 26, CW - 52, CH - 52, 26); c.clip();
  if (wild) RUSH.forEach((k, q) => { c.fillStyle = k; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 900, q * Math.PI / 2 + .62, (q + 1) * Math.PI / 2 + .62); c.fill(); }); else { c.fillStyle = col; c.fillRect(0, 0, CW, CH); }
  /* speed lines */
  c.globalAlpha = .13; c.fillStyle = '#fff'; for (let k = -6; k < 12; k++) { c.beginPath(); c.moveTo(k * 92, 0); c.lineTo(k * 92 + 34, 0); c.lineTo(k * 92 + 34 - 330, CH); c.lineTo(k * 92 - 330, CH); c.fill(); } c.globalAlpha = 1; c.restore();
  c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = pale; c.beginPath(); c.roundRect(-172, -172, 344, 344, 34); c.fill(); c.restore();
  const sign = (x, y, h, k, rot) => {
    c.save(); c.translate(x, y); if (rot) c.rotate(Math.PI); c.fillStyle = c.strokeStyle = k; c.lineWidth = h * .13; c.lineCap = 'round'; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (wild && i === 52) { c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, r = h * (q % 2 ? .22 : .5); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (v === 10 && !wild) { c.beginPath(); c.arc(0, 0, h * .4, 0, 7); c.moveTo(-h * .28, h * .28); c.lineTo(h * .28, -h * .28); c.stroke(); }
    else if (v === 11 && !wild) { for (const d of [1, -1]) { c.save(); c.rotate(d < 0 ? Math.PI : 0); c.beginPath(); c.moveTo(-h * .36, -h * .17); c.lineTo(h * .3, -h * .17); c.moveTo(h * .12, -h * .37); c.lineTo(h * .34, -h * .17); c.lineTo(h * .12, h * .01); c.stroke(); c.restore(); } }
    else { c.font = `700 ${h * 1.16}px "Rokkitt", Georgia, serif`; c.fillText(wild ? '+4' : v === 12 ? '+2' : v, 0, h * .06); if (v === 6 && !wild || v === 9 && !wild) c.fillRect(-h * .2, h * .5, h * .4, h * .06); }
    c.restore();
  };
  sign(cx, cy, 210, wild ? ink : col); sign(94, 104, 84, pale); sign(CW - 94, CH - 104, 84, pale, true);
}
/* ---------- Memory Match: one picture a card ---------- */
const PICTURES = ['\u{1F34E}', '\u{1F34C}', '\u{1F352}', '\u{1F347}', '\u{1F349}', '\u{1F353}', '\u{1F95D}', '\u{1F34B}', '\u{1F965}', '\u{1F351}', '\u{1F34D}', '\u{1F955}', '\u{1F33D}', '\u{1F344}', '\u{1F9C0}', '\u{1F369}', '\u{1F36A}', '\u{1F355}'];
function pictureFace(c, i) {
  const tint = ['#f6dcd4', '#f8ecc4', '#dcebd0', '#d6e6ef', '#eadcf0', '#f7e1c8'][i % 6]; c.fillStyle = PAPER; c.fillRect(0, 0, CW, CH); c.fillStyle = tint; c.beginPath(); c.roundRect(38, 38, CW - 76, CH - 76, 22); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.font = '300px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillText(PICTURES[i], CW / 2, CH / 2 + 14);
}
