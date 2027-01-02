'use strict';
/* The slot machines of the card room: eight machines, their reels and prizes, and the play-money jackpots they share.
   The machine itself is built in slot-table.js. */
const slotRoom = (() => {
  const R = Math.random, L20 = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0], [2, 1, 1, 1, 2], [1, 0, 1, 0, 1], [1, 2, 1, 2, 1], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2], [1, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 2, 0, 2, 0], [2, 0, 2, 0, 2], [0, 2, 2, 2, 0]], L5 = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
  /* The prizes, in coins for every coin on a line. They are worked out so that 88.5% comes back from the reels
     and about 6.5% from the jackpots: 95% in the long run. */
  const PAY = {lucky:{lantern:[0,0,0,700],seven:[0,0,0,100],bell:[0,0,0,35],bar3:[0,0,0,28],bar2:[0,0,0,17],bar1:[0,0,0,8],cherry:[0,0,4,10],anybar:[0,0,0,3]},diamond:{diamond:[0,0,0,300],seven2:[0,0,0,60],crown:[0,0,0,35],seven:[0,0,0,24],bar3:[0,0,0,11],bar2:[0,0,0,8],bar1:[0,0,0,3],anybar:[0,0,0,2]},harbor:{wheel:[0,0,6,65,270,1100],anchor:[0,0,0,40,160,525],compass:[0,0,0,30,110,325],fish:[0,0,0,21,80,210],ace:[0,0,0,13,45,160],king:[0,0,0,11,35,140],queen:[0,0,0,8,27,110],jack:[0,0,0,6,21,80],ten:[0,0,0,6,16,65]},canyon:{hat:[0,0,5,60,250,1000],boot:[0,0,0,40,150,500],horseshoe:[0,0,0,28,100,300],cactus:[0,0,0,19,75,200],ace:[0,0,0,12,45,150],king:[0,0,0,10,35,120],queen:[0,0,0,8,25,100],jack:[0,0,0,6,20,75],ten:[0,0,0,5,15,60]},garden:{owl:[0,0,6,65,270,1100],butterfly:[0,0,0,40,160,525],rose:[0,0,0,30,110,325],mushroom:[0,0,0,21,80,210],ace:[0,0,0,13,45,160],king:[0,0,0,11,35,140],queen:[0,0,0,8,27,110],jack:[0,0,0,6,21,80],ten:[0,0,0,6,16,65]},orchard:{melon:[0,0,5,60,250,1000],grapes:[0,0,0,40,150,500],plum:[0,0,0,28,100,300],lemon:[0,0,0,20,75,200],ace:[0,0,0,12,45,150],king:[0,0,0,10,35,120],queen:[0,0,0,8,25,100],jack:[0,0,0,6,20,75],ten:[0,0,0,5,15,60]},diner:{burger:[0,0,6,65,270,1100],shake:[0,0,0,40,160,525],donut:[0,0,0,30,110,325],cherry:[0,0,0,21,80,210],ace:[0,0,0,13,45,160],king:[0,0,0,11,35,140],queen:[0,0,0,8,27,110],jack:[0,0,0,6,21,80],ten:[0,0,0,6,16,65]},sand:{pyramid:[0,0,5,50,210,850],urn:[0,0,0,30,130,450],ankh:[0,0,0,26,90,260],coin:[0,0,0,19,65,180],ace:[0,0,0,10,35,130],king:[0,0,0,8,30,110],queen:[0,0,0,6,21,90],jack:[0,0,0,6,18,65],ten:[0,0,0,5,13,50]}};
  /* video machines: a wild, a scatter, four pictures and the card letters */
  const video = (o, pics) => ({ reels: 5, lines: L20, coins: [1, 2, 5, 10, 25, 50, 100, 250, 500], wild: pics[0], scatter: pics[1], free: [0, 0, 0, 8, 12, 20], times: 2, syms: [...pics, 'ace', 'king', 'queen', 'jack', 'ten'], count: [1, 1, 2, 2, 2, 3, 3, 3, 3, 2, 2], pay: PAY[o.id], ...o });
  const classic = (o, syms, count) => ({ reels: 3, lines: L5, coins: [5, 10, 20, 50, 100, 200, 500, 1000, 2000], syms, count, pay: PAY[o.id], ...o });
  const M = [
    classic({ id: 'lucky', n: 'Lucky Lantern', risk: 'Medium', body: '#8e0f1c', trim: '#ffc24a', strip: ['#fffaf0', '#efe6d2'], sign: ['Sign Limelight', '#fff0b8', '#ffb01e'], bg: ['#7a0814', '#2a0206'], wild: 'lantern', sides: ['lantern', 'seven', 'bell'] }, ['lantern', 'seven', 'bell', 'bar3', 'bar2', 'bar1', 'cherry', ''], [1, 2, 2, 3, 3, 4, 2, 7]),
    classic({ id: 'diamond', n: 'Diamond Row', risk: 'High', body: '#122a5c', trim: '#bcd8ff', strip: ['#f4f8ff', '#dce6f4'], sign: ['Sign Chango', '#eaf6ff', '#5aa6f0'], bg: ['#143a86', '#050c24'], wild: 'diamond', double: 2, sides: ['diamond', 'seven2', 'crown'] }, ['diamond', 'seven2', 'crown', 'seven', 'bar3', 'bar2', 'bar1', ''], [1, 2, 2, 2, 3, 3, 4, 7]),
    video({ id: 'harbor', n: 'Harbor Lights', risk: 'Medium', body: '#0f3c5a', trim: '#ffd27a', strip: ['#123f63', '#0a2740'], sign: ['Sign Lobster', '#fff6dc', '#ffb84a'], bg: ['#0f5c86', '#04182c'], sides: ['lighthouse', 'anchor', 'wheel'] }, ['lighthouse', 'chest', 'wheel', 'anchor', 'compass', 'fish']),
    video({ id: 'canyon', n: 'Copper Canyon', risk: 'High', body: '#7a3414', trim: '#ffcf7a', strip: ['#7c3a18', '#4a1e0a'], sign: ['Sign Rye', '#ffeec2', '#e88a2a'], bg: ['#b8561c', '#3a1206'], sides: ['badge', 'boot', 'horseshoe'], free: [0, 0, 0, 7, 12, 25], times: 3 }, ['badge', 'nugget', 'hat', 'boot', 'horseshoe', 'cactus']),
    video({ id: 'garden', n: 'Midnight Garden', risk: 'Medium', body: '#3a1a5c', trim: '#d8b8ff', strip: ['#321a58', '#170a30'], sign: ['Sign Lobster', '#fbe9ff', '#c07af0'], bg: ['#4a2484', '#0e0424'], sides: ['moon', 'rose', 'butterfly'] }, ['moon', 'key', 'owl', 'butterfly', 'rose', 'mushroom']),
    video({ id: 'orchard', n: 'Orchard Days', risk: 'Low', body: '#1c6a34', trim: '#ffe28a', strip: ['#fdfbe9', '#e9e6c4'], sign: ['Sign Chango', '#fff8c8', '#ff9a2a'], bg: ['#3aa048', '#0a3a1a'], sides: ['clover', 'melon', 'grapes'], free: [0, 0, 0, 10, 15, 20] }, ['clover', 'bell', 'melon', 'grapes', 'plum', 'lemon']),
    video({ id: 'diner', n: 'Neon Diner', risk: 'Low', body: '#b01458', trim: '#8af0ff', strip: ['#fff6fa', '#f4dce6'], sign: ['Sign Fugaz One', '#ffe8f2', '#ff5aa0'], bg: ['#0c7a8a', '#04222c'], sides: ['jukebox', 'burger', 'shake'] }, ['jukebox', 'cup', 'burger', 'shake', 'donut', 'cherry']),
    video({ id: 'sand', n: 'Sand and Gold', risk: 'High', body: '#8a6420', trim: '#fff0b0', strip: ['#1c3a58', '#0c1c30'], sign: ['Sign Cinzel Decorative', '#fff6d0', '#e0a430'], bg: ['#c8902c', '#4a2a08'], sides: ['scarab', 'pyramid', 'ankh'], free: [0, 0, 0, 10, 15, 25], times: 3 }, ['scarab', 'eye', 'pyramid', 'urn', 'ankh', 'coin'])
  ];
  /* every reel holds 24 places. The same pictures in another order on every reel, and no picture next to itself */
  function strips(m) {
    const out = [], h = s => { let a = 5381; for (const c of s) a = a * 33 ^ c.charCodeAt(0); return a >>> 0; }; let x = h(m.id); const r = () => (x = Math.imul(x ^ x >>> 15, 1 | x) + 0x6D2B79F5 | 0, ((x ^ x >>> 14) >>> 0) / 4294967296);
    for (let i = 0; i < m.reels; i++) { const bag = []; m.syms.forEach((s, j) => { let n = m.count[j]; if (m.reels === 5 && s === m.wild && (i === 0 || i === 4)) n = 0; for (let k = 0; k < n; k++) bag.push(s); }); while (bag.length < 24) bag.push(m.syms[m.syms.length - 1]); let best = null, bad = 99; for (let t = 0; t < 400 && bad; t++) { for (let a = 23; a > 0; a--) { const b = r() * (a + 1) | 0; [bag[a], bag[b]] = [bag[b], bag[a]]; } let n = 0; for (let a = 0; a < 24; a++) for (const d of [1, 2]) if (bag[a] && bag[a] === bag[(a + d) % 24]) n++; if (n < bad) { bad = n; best = bag.slice(); } } out.push(best); }
    return out;
  }
  for (const m of M) { m.strips = strips(m); m.place = m.reels === 5 ? 'Five reels, 20 lines' : 'Three reels, 5 lines'; }
  const grid = (m, stops) => stops.map((s, i) => [-1, 0, 1].map(d => m.strips[i][(s + d + 24) % 24]));
  const BAR = /^bar/;
  /* prizes of one spin in coins per line */
  function judge(m, g) {
    const wins = []; m.lines.forEach((ln, no) => {
      const l = ln.map((row, i) => g[i][row]); let sym = null, n = 0, w = 0; for (const s of l) { if (!s) break; if (s === m.wild) { n++; w++; continue; } if (sym === null) { sym = s; n++; continue; } if (s === sym) { n++; continue; } break; }
      let p = 0, at = n; if (m.reels === 3) { if (n === 3) p = (m.pay[sym || m.wild] || [])[3] || 0; else if (sym === 'cherry' && n === 2) p = m.pay.cherry ? m.pay.cherry[2] : 0; if (!p && l.every(s => s && (BAR.test(s) || s === m.wild)) && l.some(s => BAR.test(s))) { p = m.pay.anybar[3]; at = 3; } if (p && m.double && w && sym) p *= Math.pow(m.double, w); } else { const q = sym || m.syms[2]; p = (m.pay[q] || [])[n] || 0; if (w === n && w) p = Math.max(p, (m.pay[m.syms[2]] || [])[n] || 0); }
      if (p) wins.push({ line: no, n: at, p, sym: sym || m.wild, rows: ln });
    });
    let sc = 0; const spots = []; if (m.scatter) g.forEach((c, i) => c.forEach((s, j) => { if (s === m.scatter) { sc++; spots.push([i, j]); } })); return { wins, sc, spots, sum: wins.reduce((a, w) => a + w.p, 0), bonus: [0, 0, 0, 2, 10, 50][Math.min(5, sc)] };
  }
  const spinStops = m => m.strips.map(() => R() * 24 | 0);
  /* ---------- the four jackpots: they climb with the clock, and somebody wins them now and then ---------- */
  const JACK = [{ n: 'Grand', base: 25000000, per: 61, every: 97 * 36e5, p: 1 / 3e7 }, { n: 'Major', base: 1500000, per: 9.3, every: 11.3 * 36e5, p: 1 / 1.5e6 }, { n: 'Minor', base: 100000, per: 1.9, every: 1.9 * 36e5, p: 1 / 6e4 }, { n: 'Mini', base: 10000, per: .46, every: 19 * 6e4, p: 1 / 4000 }]; const lastWon = JACK.map(() => 0);
  /* what a jackpot holds now, in cents; it starts again when somebody has won it */
  const round = (i, now) => Math.floor(now / JACK[i].every), jackpot = (i, now = Date.now()) => { const j = JACK[i], from = Math.max(lastWon[i], round(i, now) * j.every); return Math.round(j.base + j.per * (now - from) / 1000); };
  /* who won it last: always the same answer for the same hour */
  function winner(i, now = Date.now()) { const j = JACK[i], r = round(i, now); let a = Math.imul(r, 2654435761) + i * 977 | 0; const q = () => (a = Math.imul(a ^ a >>> 15, 1 | a) + 0x6D2B79F5 | 0, ((a ^ a >>> 14) >>> 0) / 4294967296); q(); return { n: RoomWorld.NAMES[q() * RoomWorld.NAMES.length | 0], v: Math.round(j.base + j.per * j.every / 1000), t: r * j.every, m: M[q() * M.length | 0].n, r }; }
  /* the jackpots one spin wins: the larger the bet in cents, the better the chance */
  const lucky = bet => JACK.findIndex(j => R() < j.p * bet / 100);
  return { M, grid, judge, spinStops, JACK, jackpot, lastWon, winner, lucky };
})();
if (typeof module !== 'undefined') module.exports = slotRoom; if (typeof window !== 'undefined') window.slotRoom = slotRoom;
