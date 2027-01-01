'use strict';
/* The card room's world: who is online, which tables are open, what is running and when the next tournament starts.
   Everybody in it is a computer player. Most of it follows the clock, so it is the same after a reload and keeps
   moving while nobody looks. Money is counted in cents. */
const RoomWorld = (() => {
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const dice = seed => { let a = typeof seed === 'string' ? hash(seed) : seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const R = Math.random, pick = (a, r = R) => a[r() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), MIN = 60000, HOUR = 36e5;

  /* ---------- screen names ---------- */
  const A = 'River Cold Deep Quiet Lucky Rusty Velvet Copper Salty Midnight Sunny Crooked Silver Dusty Tilted Slow Nervous Smiling Hollow Paper Iron Lazy Golden Foggy Stubborn Polite Careful Wild Humble Windy'.split(' '), B = 'Otter Badger Rooster Heron Fox Mule Walrus Sparrow Kettle Anchor Lantern Harbor Bishop Dealer Gambit Pocket Ladder Wagon Compass Barber Farmer Tailor Pirate Nickel Biscuit Pickle Waffle Pretzel Turnip Mango'.split(' ');
  const F = 'Marlow Tess Benny Odette Hank Priya Gus Lena Omar Wes Yuki Dmitri Carla Theo Nadia Rufus Ines Walt Mina Jonah Petra Silas Bo Ada Felix Ruth Ivan Noor Elmer Zadie Cleo Arlo Greta Hugo Iris Lars Mabel Nico Opal Quinn'.split(' '), G = 'Raises Folds 4Bet Flush Gutshot TopPair Suited Offsuit Jacks Sets Calls Shoves River Rivers Button BigSlick Bluffs Checks NoPair Trips'.split(' ');
  const NAMES = (() => { const r = dice('names'), s = new Set(); while (s.size < 1400) { const k = r() * 7 | 0, n = 2 + r() * 97 | 0, a = pick(A, r), b = pick(B, r), f = pick(F, r), g = pick(G, r); const x = k === 0 ? a + b : k === 1 ? `${a}${b}${n}` : k === 2 ? `${f}_${n}` : k === 3 ? f + g : k === 4 ? `${f.toLowerCase()}${b.toLowerCase()}` : k === 5 ? `${a.toLowerCase()}_${b.toLowerCase()}` : `${b}${n}`; if (x.length <= 15) s.add(x); } return [...s]; })();
  const styleOf = n => RoomRules.STYLES[hash(n + 's') % RoomRules.STYLES.length], other = (taken, r = R) => { for (let i = 0; i < 60; i++) { const n = pick(NAMES, r); if (!taken.has(n)) { taken.add(n); return n; } } return 'Guest' + (r() * 9999 | 0); };

  /* ---------- cash tables ---------- */
  const STAKES = [[1, 2], [2, 5], [5, 10], [10, 25], [25, 50], [50, 100], [100, 200], [200, 500], [500, 1000], [1000, 2000], [2500, 5000], [5000, 10000], [10000, 20000]], BAND = i => i < 4 ? 'micro' : i < 7 ? 'low' : i < 10 ? 'mid' : 'high';
  const PLACE = 'Alder Birch Cinder Dunmore Ember Fallow Garnet Hazel Indigo Juniper Kestrel Larkspur Mercer Nutmeg Orchard Pewter Quarry Rosewood Saffron Thistle Umber Vesper Willow Yarrow Zephyr Amber Bramble Cobalt Driftwood Elm Foxglove Granite Hollis Ivory Jasper Kingsley Linden Marble Northgate Oxbow Pearl Quince Russet Sable Tamarack Upland Velvet Walnut Wisteria Yew Aspen Basalt Cedar Dover Eastgate Flint Gable Heather Ironwood Jade Keystone Laurel Magnolia Nettle Onyx Pinecone Ridge Slate Topaz Union Verbena Westgate Acorn Beacon Clover Delta Echo Ferry Grove Harbor Island Junction Kiln Lantern Meadow Nickel Opal Prairie Quill Raven Sycamore Terrace Union Valley Wharf'.split(' ');
  const GAMES = { nl: ["Hold'em", 'No limit'], plo: ['Omaha', 'Pot limit'], plo8: ['Omaha Hi-Lo', 'Pot limit'] };
  let uid = 0; const cash = [], names = new Set();
  function newTable(g, i, max, r = R) {
    const [sb, bb] = STAKES[i], base = PLACE[uid % PLACE.length], t = { id: 'c' + uid++, kind: 'cash', g, i, sb, bb, max, name: base + (uid > PLACE.length ? ' ' + ['II', 'III', 'IV'][(uid / PLACE.length | 0) - 1] : ''), lo: bb * 40, hi: bb * 100, seats: Array(max).fill(null), wait: 0, pot: 0, see: 0, hph: 0, hand: 1e5 + r() * 9e5 | 0 }, fill = r() < .2 ? 1 : clamp(1.06 - i * .045 + (r() - .5) * .7, 0, 1);
    for (let s = 0; s < max; s++) if (r() < fill) t.seats[s] = sitter(t, r); t.pot = bb * (g === 'nl' ? 9 : 17) * (.6 + r()); t.see = (g === 'nl' ? 24 : 38) + r() * 16 | 0; t.hph = (max === 2 ? 128 : max === 6 ? 88 : 66) + r() * 20 | 0; if (t.seats.every(Boolean)) t.wait = r() * 5 | 0; cash.push(t); return t;
  }
  const sitter = (t, r = R) => { const n = other(names, r); return { n, s: Math.round(t.bb * (r() < .3 ? 30 + r() * 60 : r() < .75 ? 100 : 100 + r() * 190)) }; };
  (() => { const r = dice('tables' + (Date.now() / HOUR | 0)); STAKES.forEach((_, i) => { const n = [5, 6, 7, 7, 6, 6, 5, 4, 4, 3, 2, 2, 1][i]; for (let k = 0; k < n; k++) newTable('nl', i, k % 4 === 3 ? 2 : k % 3 === 2 ? 9 : 6, r); const m = [2, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1][i]; for (let k = 0; k < m; k++) newTable('plo', i, k % 3 === 2 ? 9 : 6, r); if (i && i < 9) newTable('plo8', i, i % 3 ? 6 : 9, r); }); })();
  /* one moment at one table: a pot is won, a player leaves, another sits down */
  function stirCash(t, mine) {
    if (mine) return; const on = t.seats.map((p, s) => p ? s : -1).filter(s => s >= 0), k = R(); t.hand++;
    if (on.length > 1) { const a = pick(on), b = pick(on.filter(s => s !== a)), x = Math.round(Math.min(t.seats[a].s, t.seats[b].s, t.bb * (1 - Math.log(R() + .001) * (t.g === 'nl' ? 4.5 : 8)))); t.seats[a].s -= x; t.seats[b].s += x; t.pot = t.pot * .93 + x * 2.1 * .07; if (t.seats[a].s < t.bb) { if (R() < .6) t.seats[a].s = t.hi; else off(t, a); } }
    t.see = clamp(t.see + (R() - .5) * 2, 14, 62); t.hph = clamp(t.hph + (R() - .5) * 3, 45, 150); const gaps = t.seats.map((p, s) => p ? -1 : s).filter(s => s >= 0);
    if (k < .035 && on.length > 1) off(t, pick(on)); else if (gaps.length && (t.wait || R() < .07 + on.length * .012)) { t.seats[pick(gaps)] = sitter(t); if (t.wait) t.wait--; } if (gaps.length) t.wait = 0; else if (R() < .05) t.wait = clamp(t.wait + (R() < .55 ? 1 : -1), 0, 9);
  }
  const off = (t, s) => { names.delete(t.seats[s].n); t.seats[s] = null; };

  /* ---------- blitz pools: a new table every hand ---------- */
  const blitz = []; [[1, 2], [2, 5], [5, 10], [10, 25], [25, 50], [50, 100], [100, 200], [200, 500], [500, 1000]].forEach(([sb, bb], i) => { for (const g of i < 7 ? ['nl', 'plo'] : ['nl']) { const n = Math.round((g === 'nl' ? 260 : 96) / (1 + i * .55) * (.8 + R() * .4)); blitz.push({ id: 'b' + g + i, kind: 'blitz', g, sb, bb, max: 6, lo: bb * 40, hi: bb * 100, name: `Blitz ${GAMES[g][0]}`, n, base: n, hph: 236 + R() * 40 | 0, wait: 6 + R() * 9 | 0, pot: bb * (g === 'nl' ? 10 : 18) }); } });

  /* ---------- sit and go: it starts when the last seat is taken ---------- */
  const SPEED = { reg: ['Regular', 6], turbo: ['Turbo', 3], hyper: ['Hyper', 1.5] }, sng = [], ADD = (b) => b >= 2000 ? .05 : b >= 500 ? .08 : .1;
  [['nl', 9, 'reg', [50, 100, 200, 500, 1000, 2000, 5000, 10000]], ['nl', 6, 'turbo', [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]], ['nl', 2, 'turbo', [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000]], ['nl', 6, 'hyper', [100, 500, 1000, 2000, 5000]], ['plo', 6, 'turbo', [100, 200, 500, 1000, 2000, 5000]], ['plo', 2, 'hyper', [200, 1000, 5000]], ['plo8', 9, 'reg', [100, 500, 2000]]].forEach(([g, max, sp, l]) => l.forEach(b => { const fee = Math.round(b * ADD(b)); sng.push({ id: `s${g}${max}${sp}${b}`, kind: 'sng', g, max, sp, buy: b, fee, pool: b * max, name: `${b % 100 ? '$' + (b / 100).toFixed(2) : '$' + (b / 100).toLocaleString('en-US')} ${max === 2 ? 'Heads-up' : max === 6 ? 'Six-seat' : 'Full table'}`, n: R() * max | 0, run: R() * 6 | 0, no: 1000 + R() * 8000 | 0, chips: sp === 'hyper' ? 500 : 1500, lv: SPEED[sp][1] }); }));
  function stirSng(t, hold) { if (hold) return; const heat = 1 / (1 + t.buy / 4000); if (R() < .1 + .3 * heat) { if (R() < .9) t.n++; else if (t.n) t.n--; if (t.n >= t.max) { t.n = 0; t.run++; t.no++; t.just = Date.now(); say(`${t.name} ${SPEED[t.sp][0].toLowerCase()} No. ${t.no} starts with ${t.max} players`, 'go'); } } if (t.run && R() < .03) { t.run--; } }

  /* ---------- tournaments: the day's programme, by the clock ---------- */
  const PLAN = [
    { k: 'free', n: 'Front Porch Free Play', g: 'nl', buy: 0, gtd: 10000, every: 60, at: 0, lv: 4, chips: 3000, max: 9, f: 340 },
    { k: 'dime', n: 'Nickel and Dime', g: 'nl', buy: 50, gtd: 10000, every: 30, at: 10, lv: 3, chips: 3000, max: 9, f: 210 },
    { k: 'buck', n: 'One Buck Turbo', g: 'nl', buy: 100, gtd: 20000, every: 30, at: 20, lv: 2, chips: 2500, max: 9, f: 190 },
    { k: 'deuce', n: 'The Deuce', g: 'nl', buy: 200, gtd: 50000, every: 60, at: 15, lv: 5, chips: 5000, max: 9, f: 260 },
    { k: 'omaha', n: 'Omaha Evening', g: 'plo', buy: 500, gtd: 50000, every: 60, at: 35, lv: 4, chips: 5000, max: 6, f: 110 },
    { k: 'pail', n: 'Lunch Pail', g: 'nl', buy: 500, gtd: 150000, every: 60, at: 5, lv: 5, chips: 5000, max: 9, f: 300 },
    { k: 'ko', n: 'Bounty Porch', g: 'nl', buy: 1000, gtd: 250000, every: 60, at: 25, lv: 4, chips: 5000, max: 6, f: 250, ko: 1 },
    { k: 'hilo', n: 'Hi-Lo Hour', g: 'plo8', buy: 1000, gtd: 60000, every: 120, at: 50, lv: 4, chips: 5000, max: 9, f: 64 },
    { k: 'six', n: 'Six-Seat Sprint', g: 'nl', buy: 2000, gtd: 400000, every: 60, at: 40, lv: 2, chips: 3000, max: 6, f: 190 },
    { k: 'deep', n: 'Deep Water', g: 'nl', buy: 3000, gtd: 1000000, every: 120, at: 30, lv: 8, chips: 15000, max: 9, f: 330 },
    { k: 'plodeep', n: 'Pot Limit Night', g: 'plo', buy: 5000, gtd: 500000, every: 120, at: 55, lv: 5, chips: 10000, max: 6, f: 90 },
    { k: 'fifty', n: 'Lamplight Fifty', g: 'nl', buy: 5000, gtd: 1500000, every: 120, at: 45, lv: 5, chips: 7500, max: 9, f: 300 },
    { k: 'ton', n: 'The Heavy Hundred', g: 'nl', buy: 10000, gtd: 2500000, every: 180, at: 60, lv: 6, chips: 10000, max: 9, f: 250 },
    { k: 'quick', n: 'Ten-Minute Shove', g: 'nl', buy: 200, gtd: 10000, every: 15, at: 7, lv: 1, chips: 1000, max: 6, f: 60 },
    { k: 'sat', n: 'Short Table Turbo', g: 'nl', buy: 1000, gtd: 50000, every: 30, at: 27, lv: 2, chips: 2000, max: 6, f: 54 },
    { k: 'high', n: 'High Tide', g: 'nl', buy: 50000, gtd: 5000000, every: 360, at: 120, lv: 8, chips: 20000, max: 9, f: 110 },
    { k: 'main', n: 'Lantern Street Main Event', g: 'nl', buy: 100000, gtd: 20000000, every: 1440, at: 1200, lv: 8, chips: 25000, max: 9, f: 230 }
  ];
  const tours = new Map();
  function programme(now = Date.now()) {
    const day = new Date(now); day.setHours(0, 0, 0, 0); const d0 = +day, out = [];
    for (const p of PLAN) for (const D of [d0 - 24 * HOUR, d0, d0 + 24 * HOUR]) for (let m = p.at; m < 1440 + (p.at >= 1440 ? 1440 : 0); m += p.every) { const start = D + m * MIN; if (start < now - 3.2 * HOUR || start > now + 7 * HOUR && p.k !== 'main') continue; const id = p.k + Math.round(start / MIN); let t = tours.get(id); if (!t) tours.set(id, t = make(p, id, start)); out.push(t); }
    for (const [id, t] of tours) if (t.start < now - 4 * HOUR && !t.keep) tours.delete(id); return out.sort((a, b) => a.start - b.start);
  }
  function make(p, id, start) {
    const r = dice(id), h = new Date(start).getHours(), busy = .55 + .6 * Math.exp(-Math.pow((h < 6 ? h + 24 : h) - 20.5, 2) / 40), fee = Math.round(p.buy * ADD(p.buy)), total = Math.max(p.max + 3, Math.round(p.f * busy * (.8 + r() * .5))), lvMs = p.lv * MIN, late = lvMs * 6;
    /* how long it lasts: longer with more players and slower blinds */
    const long = lvMs * (8 + Math.log2(total) * 1.55) * (.92 + r() * .16); return { id, kind: 'mtt', p, name: p.n, g: p.g, buy: p.buy, fee, max: p.max, chips: p.chips, lvMs, start, total, late, long, seed: hash(id), ko: !!p.ko, gtd: p.gtd };
  }
  /* what a tournament looks like at a moment: entries, players left, level, prize money */
  function look(t, now = Date.now()) {
    const e = now - t.start, before = 100 * MIN, atStart = Math.round(t.total * .66); let reg; if (e < 0) { const u = clamp(1 + e / before, 0, 1); reg = Math.round(atStart * Math.pow(u, 2.1)); } else reg = Math.round(atStart + (t.total - atStart) * clamp(e / t.late, 0, 1));
    const pool = Math.max(t.gtd, reg * (t.ko ? t.buy / 2 : t.buy)), lv = e < 0 ? 0 : Math.floor(e / t.lvMs), done = e >= t.long, u = clamp(e / t.long, 0, 1); let left = reg; if (e > 0) left = done ? 1 : Math.max(2, Math.round(reg * Math.pow(1 - u, 1.55) * (1 - .12 * u) + 1));
    return { reg, pool, lv, next: e < 0 ? 0 : t.lvMs - e % t.lvMs, left: Math.min(left, reg), state: e < 0 ? 'open' : done ? 'done' : e < t.late ? 'late' : left <= t.max ? 'final' : 'run', e, paid: RoomRules.places(reg), avg: Math.round(reg * t.chips / Math.max(1, left)) };
  }
  /* who leads it, the same for everybody who looks */
  function leaders(t, v, n = 12) { const r = dice(t.seed + 7), all = []; for (let i = 0; i < 90; i++) all.push(pick(NAMES, r)); const seen = [...new Set(all)], k = Math.min(n, v.left), phase = Math.floor(v.e / 20000), o = []; for (let i = 0; i < k; i++) { const q = dice(t.seed + i * 977 + phase)(), b = dice(t.seed + i * 31)(); o.push({ n: seen[i], s: v.e <= 0 ? t.chips : Math.max(t.chips * .1, Math.round(v.avg * (k === 1 ? 1 : 2.9 / Math.pow(i + 1, .42) * (.82 + b * .25 + q * .06)) / 25) * 25) }); } return o.sort((a, b) => b.s - a.s); }

  /* ---------- the news line ---------- */
  const news = []; function say(text, kind = '') { news.unshift({ text, kind, at: Date.now() }); if (news.length > 40) news.pop(); }
  const HANDS = ['a straight flush', 'four aces', 'four kings', 'queens full', 'the nut flush', 'a set of tens', 'aces full', 'a straight on the river', 'four nines', 'kings full of jacks'], usd = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
  function gossip(now) {
    const l = programme(now), k = R(); if (k < .3) { const t = pick(l.filter(t => now - t.start < t.long && now > t.start)); if (t) { const v = look(t, now); say(v.left <= t.max ? `${t.name} is down to the final table` : `${v.left} of ${v.reg} players left in ${t.name}`); } }
    else if (k < .55) { const t = pick(cash), p = pick(t.seats.filter(Boolean)); if (p) say(`${p.n} wins ${usd(Math.round(t.pot * (1.6 + R() * 3) / 5) * 5)} with ${pick(HANDS)} at ${t.name}`, 'win'); } else if (k < .75) { const t = l.find(t => t.start > now); if (t) { const m = Math.ceil((t.start - now) / MIN); say(`${t.name} starts in ${m} ${m === 1 ? 'minute' : 'minutes'}`, 'go'); } } else { const t = pick(l.filter(t => now - t.start > t.long)); if (t) say(`${leaders(t, look(t, now), 3)[0].n} won ${t.name} and ${usd(Math.round(look(t, now).pool * .22 / 100) * 100)}`, 'win'); }
  }

  /* ---------- how many are here ---------- */
  function crowd(now = Date.now()) { const h = new Date(now).getHours() + new Date(now).getMinutes() / 60, x = h < 6 ? h + 24 : h, base = 2100 + 2900 * Math.exp(-Math.pow(x - 21, 2) / 30); return Math.round(base + 60 * Math.sin(now / 41000) + 34 * Math.sin(now / 9700) + 12 * Math.sin(now / 2300)); }

  let held = {}; /* tables and sit and gos that the player uses are left alone */
  function tick() {
    const now = Date.now(); for (let i = 0; i < 5; i++) { const t = pick(cash); stirCash(t, held[t.id]); } for (const b of blitz) { if (R() < .5) b.n = Math.max(7, Math.round(b.n + (b.base - b.n) * .05 + (R() - .5) * 7)); } for (let i = 0; i < 3; i++) { const t = pick(sng); stirSng(t, held[t.id]); } if (R() < .16) gossip(now);
    /* a full table with a waiting list opens another one like it */
    if (R() < .02) { const t = cash.find(t => t.wait > 4 && cash.filter(q => q.g === t.g && q.i === t.i && q.max === t.max && q.seats.some(p => !p)).length < 1); if (t) { const q = newTable(t.g, t.i, t.max); say(`A new ${usd(t.sb)}/${usd(t.bb)} ${GAMES[t.g][0]} table opens: ${q.name}`, 'go'); t.wait = 1; } }
  }
  for (let i = 0; i < 7; i++) gossip(Date.now() - i * 9000);
  return { hash, dice, pick, clamp, NAMES, styleOf, other, STAKES, BAND, GAMES, SPEED, cash, blitz, sng, programme, look, leaders, news, say, usd, crowd, tick, held, names, sitter, MIN, HOUR, ADD };
})();
if (typeof window !== 'undefined') window.RoomWorld = RoomWorld; if (typeof module !== 'undefined') module.exports = RoomWorld;
