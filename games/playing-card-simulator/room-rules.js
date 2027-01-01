'use strict';
/* The card room's rules: poker hands, betting, pots, and how the computer players think.
   No drawing and no clock in here, so it can be checked by itself.
   A card is suit * 13 + rank, suits in the order spades, hearts, clubs, diamonds, and rank 0 is the ace, 12 the king. */
const RoomRules = (() => {
  const HI = Array.from({ length: 52 }, (_, i) => (i % 13 + 12) % 13), SU = Array.from({ length: 52 }, (_, i) => i / 13 | 0), POP = Array.from({ length: 8192 }, (_, m) => { let n = 0; for (; m; m &= m - 1) n++; return n; });
  const ONE = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'], MANY = ONE.map(w => w === 'six' ? 'sixes' : w + 's'), cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- how good is a hand ---------- */
  const cnt = new Uint8Array(13), sm = [0, 0, 0, 0], five = [0, 0, 0, 0, 0];
  const run = m => { let x = m << 1 | m >> 12 & 1; x = x & x >> 1 & x >> 2 & x >> 3 & x >> 4; return x ? 34 - Math.clz32(x) : -1; };
  const kick = (m, k) => { let v = 0; for (let h = 12; h >= 0 && k; h--) if (m >> h & 1) { v = v << 4 | h; k--; } return v << 4 * k; };
  /* the best five of five, six or seven cards, as one number: the larger the better */
  function best(c, n = c.length) {
    cnt.fill(0); sm[0] = sm[1] = sm[2] = sm[3] = 0; let all = 0; for (let i = 0; i < n; i++) { const h = HI[c[i]]; cnt[h]++; sm[SU[c[i]]] |= 1 << h; all |= 1 << h; }
    let f = -1; for (let s = 0; s < 4; s++) if (POP[sm[s]] >= 5) f = s; if (f >= 0) { const t = run(sm[f]); if (t >= 0) return 8 << 20 | t << 16; }
    let q = -1, t1 = -1, t2 = -1, p1 = -1, p2 = -1; for (let h = 12; h >= 0; h--) { const k = cnt[h]; if (k === 4) q = h; else if (k === 3) { if (t1 < 0) t1 = h; else if (t2 < 0) t2 = h; } else if (k === 2) { if (p1 < 0) p1 = h; else if (p2 < 0) p2 = h; } }
    if (q >= 0) return 7 << 20 | q << 16 | kick(all & ~(1 << q), 1) << 12; if (t1 >= 0 && (t2 >= 0 || p1 >= 0)) return 6 << 20 | t1 << 16 | Math.max(t2, p1) << 12;
    if (f >= 0) return 5 << 20 | kick(sm[f], 5); const s = run(all); if (s >= 0) return 4 << 20 | s << 16;
    if (t1 >= 0) return 3 << 20 | t1 << 16 | kick(all & ~(1 << t1), 2) << 8; if (p2 >= 0) return 2 << 20 | p1 << 16 | p2 << 12 | kick(all & ~(1 << p1 | 1 << p2), 1) << 8;
    return p1 >= 0 ? 1 << 20 | p1 << 16 | kick(all & ~(1 << p1), 3) << 4 : kick(all, 5);
  }
  const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], TRIPS = { 3: [[0, 1, 2]], 4: [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]], 5: [] }; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) TRIPS[5].push([a, b, c]);
  /* Omaha: exactly two of your own cards with exactly three from the board */
  function omaha(h, b) { let m = 0; for (const [i, j] of PAIRS) { five[0] = h[i]; five[1] = h[j]; for (const [x, y, z] of TRIPS[b.length]) { five[2] = b[x]; five[3] = b[y]; five[4] = b[z]; const v = best(five, 5); if (v > m) m = v; } } return m; }
  /* the low half: five different cards of eight or lower, the ace counts as one; the smaller the better, 0 is no low */
  function low(h, b) { let m = 0; for (const [i, j] of PAIRS) { const p = h[i] % 13, q = h[j] % 13; if (p > 7 || q > 7 || p === q) continue; for (const [x, y, z] of TRIPS[b.length]) { const r = b[x] % 13, s = b[y] % 13, t = b[z] % 13; if (r > 7 || s > 7 || t > 7) continue; const v = 1 << p | 1 << q | 1 << r | 1 << s | 1 << t; if (POP[v] === 5 && (!m || v < m)) m = v; } } return m; }
  const score = (g, h, b) => g === 'nl' ? best(h.concat(b)) : omaha(h, b);
  function name(v) { const c = v >> 20, a = v >> 16 & 15, b = v >> 12 & 15; return c === 8 ? a === 12 ? 'Royal flush' : `Straight flush, ${ONE[a]} high` : c === 7 ? `Four ${MANY[a]}` : c === 6 ? `Full house, ${MANY[a]} full of ${MANY[b]}` : c === 5 ? `Flush, ${ONE[a]} high` : c === 4 ? `Straight, ${ONE[a]} high` : c === 3 ? `Three ${MANY[a]}` : c === 2 ? `Two pair, ${MANY[a]} and ${MANY[b]}` : c === 1 ? `Pair of ${MANY[a]}` : `${cap(ONE[a])} high`; }
  const lowName = m => { const o = []; for (let i = 7; i >= 0; i--) if (m >> i & 1) o.push(i ? i + 1 : 'A'); return o.join('-') + ' low'; };
  /* which five cards make the hand, so they can be lit up */
  function using(g, h, b) { const v = score(g, h, b), all = h.concat(b), n = all.length; if (b.length < 3) return []; if (g !== 'nl') { for (const [i, j] of PAIRS) for (const t of TRIPS[b.length]) { const c = [h[i], h[j], b[t[0]], b[t[1]], b[t[2]]]; if (best(c, 5) === v) return c; } return []; } for (let p = 0; p < n; p++) for (let q = p; q < n; q++) { const c = all.filter((_, i) => i !== p && i !== q); if (c.length >= 5 && best(c.slice(0, 5), 5) === v && c.length === 5) return c; } return all.slice(0, 5); }

  /* ---------- how good are the first cards: 0 is the best hand there is, 1 the worst ---------- */
  const chen = (a, b) => { let x = HI[a], y = HI[b]; if (x < y) [x, y] = [y, x]; const pt = h => h === 12 ? 10 : h === 11 ? 8 : h === 10 ? 7 : h === 9 ? 6 : (h + 2) / 2, g = x - y - 1; let v = pt(x); if (x === y) return Math.max(5, v * 2) + x * .01; if (SU[a] === SU[b]) v += 2; v -= g <= 0 ? 0 : g === 1 ? 1 : g === 2 ? 2 : g === 3 ? 4 : 5; if (g < 2 && x < 10) v++; return v + (x * 13 + y) * .0015; };
  const four = h => { let v = 0; const seen = {}, suit = [0, 0, 0, 0]; for (const c of h) { seen[HI[c]] = (seen[HI[c]] || 0) + 1; suit[SU[c]]++; } for (const [i, j] of PAIRS) if (HI[h[i]] !== HI[h[j]] || seen[HI[h[i]]] < 3) v += Math.max(0, chen(h[i], h[j])); for (const k in seen) if (seen[k] > 2) v -= 6; for (const n of suit) if (n > 2) v -= (n - 2) * 3.5; return v; };
  const sorted = { nl: [], plo: [] }; { for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) sorted.nl.push(chen(a, b)); let x = 12345; const r = () => (x = x * 1103515245 + 12345 & 0x7fffffff) / 0x7fffffff; for (let i = 0; i < 2400; i++) { const s = new Set(); while (s.size < 4) s.add(r() * 52 | 0); sorted.plo.push(four([...s])); } for (const k in sorted) sorted[k].sort((a, b) => b - a); }
  function pct(g, h) { const l = g === 'nl' ? sorted.nl : sorted.plo, v = g === 'nl' ? chen(h[0], h[1]) : four(h); let lo = 0, hi = l.length; while (lo < hi) { const m = lo + hi >> 1; if (l[m] > v) lo = m + 1; else hi = m; } return lo / l.length; }

  /* ---------- a hand, from the blinds to the last chip ----------
     T: { game, sb, bb, ante, btn, seats: [null | { name, stack, st, you }] }   amounts are whole numbers */
  const N = g => g === 'nl' ? 2 : 4, shuffled = rnd => { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = rnd() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const nextOf = (H, s, ok) => { for (let i = 1; i <= H.max; i++) { const q = (s + i) % H.max; if (H.in[q] && ok(q)) return q; } return -1; };
  function start(T, rnd = Math.random) {
    const max = T.seats.length, inn = T.seats.map(p => !!p && p.stack > 0 && !p.away), n = inn.filter(Boolean).length; if (n < 2) return null; const Z = () => Array(max).fill(0), deck = shuffled(rnd);
    const H = { T, S: T.seats, game: T.game, max, n, bb: T.bb, sb: T.sb, ante: T.ante || 0, deck, in: inn, hole: Array(max).fill(null), board: [], street: 0, bet: Z(), put: Z(), folded: inn.map(x => !x), all: Array(max).fill(false), acted: Array(max).fill(false), can: Array(max).fill(true), cur: 0, last: T.bb, raises: 0, pot: 0, turn: -1, over: false, log: [], rng: Array(max).fill(1), pfr: -1, agg: -1, won: null };
    H.btn = inn[T.btn] ? T.btn : nextOf(H, T.btn < 0 ? rnd() * max | 0 : T.btn, () => true); T.btn = H.btn;
    if (H.ante) for (let s = 0; s < max; s++) if (inn[s]) { const a = Math.min(H.ante, H.S[s].stack); H.S[s].stack -= a; H.put[s] += a; H.pot += a; if (!H.S[s].stack) H.all[s] = true; }
    H.sbAt = n === 2 ? H.btn : nextOf(H, H.btn, () => true); H.bbAt = nextOf(H, H.sbAt, () => true); pay(H, H.sbAt, Math.min(T.sb, H.S[H.sbAt].stack)); pay(H, H.bbAt, Math.min(T.bb, H.S[H.bbAt].stack)); H.cur = T.bb;
    const k = N(T.game); for (let i = 0; i < k; i++) { let s = H.btn; for (let j = 0; j < n; j++) { s = nextOf(H, s, () => true); (H.hole[s] ||= []).push(deck.pop()); } }
    H.turn = seek(H, H.bbAt); if (H.turn < 0) H.close = true; return H;
  }
  function pay(H, s, a) { const p = H.S[s]; p.stack -= a; H.bet[s] += a; H.put[s] += a; if (!p.stack) H.all[s] = true; }
  const alive = H => H.in.map((x, s) => x && !H.folded[s] ? s : -1).filter(s => s >= 0), sum = a => a.reduce((x, y) => x + y, 0), total = H => H.pot + sum(H.bet);
  /* who has to act next, or -1 when the round of betting is over */
  function seek(H, from) { const l = alive(H); if (l.length < 2) return -1; const free = l.filter(s => !H.all[s]); if (!free.length || free.length === 1 && H.bet[free[0]] >= Math.max(...l.map(s => H.bet[s])) && (H.acted[free[0]] || l.length - 1 === l.filter(s => H.all[s]).length)) return -1; return nextOf(H, from, s => !H.folded[s] && !H.all[s] && (!H.acted[s] || H.bet[s] < H.cur)); }
  function legal(H, s = H.turn) {
    const p = H.S[s], call = Math.min(Math.max(0, H.cur - H.bet[s]), p.stack), pot = total(H), pl = H.game !== 'nl', rich = alive(H).some(q => q !== s && !H.all[q]); let max = H.bet[s] + p.stack, min = Math.min(max, H.cur ? H.cur + Math.max(H.last, H.bb) : H.bb); const full = H.cur + pot + Math.max(0, H.cur - H.bet[s]); if (pl) { max = Math.min(max, full); min = Math.min(min, max); }
    return { check: !call, call, raise: H.can[s] && p.stack > call && rich && max > H.cur, min, max, pot: Math.min(max, full), total: pot };
  }
  function act(H, type, to = 0) {
    const s = H.turn, p = H.S[s], L = legal(H, s); let said = '', amount = 0; if (type === 'raise' && !L.raise) type = L.check ? 'check' : 'call'; if (type === 'check' && !L.check) type = 'fold';
    if (type === 'fold') { H.folded[s] = true; said = 'Folds'; } else if (type === 'check') said = 'Checks'; else if (type === 'call') { pay(H, s, L.call); amount = L.call; said = 'Calls'; if (!H.street) H.rng[s] = Math.min(H.rng[s], H.raises ? .32 : .6); else H.rng[s] *= .74; }
    else {
      to = Math.max(L.min, Math.min(L.max, Math.round(to))); const by = to - H.cur, whole = by >= Math.max(H.last, H.bb) || !H.cur; said = H.cur ? 'Raises to' : 'Bets'; pay(H, s, to - H.bet[s]); amount = to;
      for (const q of alive(H)) if (q !== s) { if (whole) { H.can[q] = true; H.acted[q] = false; } else if (H.acted[q]) { H.acted[q] = false; H.can[q] = false; } } if (whole) H.last = Math.max(by, H.bb); H.cur = to; H.raises++; H.agg = s; if (!H.street) { H.pfr = s; H.rng[s] = H.raises > 1 ? .07 : .22; } else H.rng[s] = Math.max(.04, H.rng[s] * .68);
    }
    H.acted[s] = true; if (H.all[s] && type !== 'fold') said = 'All in'; const e = { s, type, amount, said, street: H.street }; H.log.push(e); H.turn = seek(H, s); if (H.turn < 0) H.close = true; return e;
  }
  /* bets go to the middle; then the next card, or the end */
  function street(H) {
    H.close = false; const l = alive(H), put = H.put.slice().sort((a, b) => b - a); if (put[0] > put[1]) { const s = H.put.indexOf(put[0]), x = Math.min(put[0] - put[1], H.bet[s]); if (x > 0) { H.S[s].stack += x; H.put[s] -= x; H.bet[s] -= x; H.back = { s, x }; H.all[s] = H.all[s] && !H.S[s].stack; } } H.pot += sum(H.bet); H.bet.fill(0);
    if (l.length < 2 || H.street === 3) { H.over = true; return null; }
    H.street++; const k = H.street === 1 ? 3 : 1, c = []; H.deck.pop(); for (let i = 0; i < k; i++) c.push(H.deck.pop()); H.board.push(...c); H.cur = 0; H.last = H.bb; H.raises = 0; H.agg = -1; for (let s = 0; s < H.max; s++) { H.acted[s] = false; H.can[s] = true; } H.turn = seek(H, H.btn); if (H.turn < 0) H.close = true; H.run = H.close; return c;
  }
  /* pots, side pots and who takes them */
  function settle(H) {
    const l = alive(H), pots = [], order = s => (s - H.btn - 1 + H.max) % H.max, hi = {}, lo = {}; if (l.length > 1) for (const s of l) { hi[s] = score(H.game, H.hole[s], H.board); if (H.game === 'plo8') lo[s] = low(H.hole[s], H.board); }
    let prev = 0; for (const lv of [...new Set(l.map(s => H.put[s]))].sort((a, b) => a - b)) { const amt = sum(H.put.map(x => Math.min(x, lv) - Math.min(x, prev))), who = l.filter(s => H.put[s] >= lv), last = pots[pots.length - 1]; if (last && last.who.length === who.length) last.amt += amt; else if (amt) pots.push({ amt, who }); prev = lv; }
    const over = sum(H.put.map(x => Math.max(0, x - prev))); if (over && pots.length) pots[pots.length - 1].amt += over; const got = Array(H.max).fill(0), share = (amt, w) => { w.sort((a, b) => order(a) - order(b)); const q = Math.floor(amt / w.length); let r = amt - q * w.length; for (const s of w) { got[s] += q + (r > 0 ? 1 : 0); r--; } };
    for (const p of pots) { if (p.who.length === 1) { p.win = p.who.slice(); share(p.amt, p.win.slice()); continue; } const top = Math.max(...p.who.map(s => hi[s])), w = p.who.filter(s => hi[s] === top), lows = p.who.filter(s => lo[s]), m = lows.length ? Math.min(...lows.map(s => lo[s])) : 0; p.win = w; if (m) { p.low = lows.filter(s => lo[s] === m); const h = Math.ceil(p.amt / 2); share(h, w.slice()); share(p.amt - h, p.low.slice()); } else share(p.amt, w.slice()); }
    got.forEach((x, s) => { if (x) H.S[s].stack += x; }); H.won = { pots, got, hi, lo, show: l.length > 1 }; H.pot = 0; return H.won;
  }

  /* ---------- what a hand is worth against the hands the others may hold ---------- */
  function equity(H, s, n, rnd = Math.random) {
    const mine = H.hole[s], b0 = H.board, opp = alive(H).filter(q => q !== s), used = new Set([...mine, ...b0]), rest = []; for (let i = 0; i < 52; i++) if (!used.has(i)) rest.push(i); const k = N(H.game), need = 5 - b0.length, g = H.game, board = b0.slice(), m = rest.length; let w = 0;
    for (let t = 0; t < n; t++) {
      let at = 0; const draw = () => { const j = at + (rnd() * (m - at) | 0), x = rest[j]; rest[j] = rest[at]; rest[at++] = x; return x; }; board.length = b0.length; for (let i = 0; i < need; i++) board.push(draw());
      let top = score(g, mine, board), tie = 1, lose = false, lw = g === 'plo8' ? low(mine, board) : 0, lt = 1, ll = !lw;
      for (const q of opp) { let h; const keep = at; for (let y = 0; y < 5; y++) { at = keep; h = []; for (let i = 0; i < k; i++) h.push(draw()); if (H.rng[q] > .95 || pct(g, h) <= H.rng[q]) break; } const v = score(g, h, board); if (v > top) { lose = true; if (g !== 'plo8') break; } else if (v === top) tie++; if (g === 'plo8') { const z = low(h, board); if (z) { if (!lw || z < lw) ll = true; else if (z === lw) lt++; lw ||= z + 1e6; } } }
      if (g !== 'plo8') w += lose ? 0 : 1 / tie; else { const split = lw > 0; w += (lose ? 0 : 1 / tie) * (split ? .5 : 1) + (split && !ll ? .5 / lt : 0); }
    }
    return w / n;
  }

  /* ---------- the computer players ----------
     st: l how many hands they play (1 is usual), a how hard they bet, b how often they bluff, k skill */
  const OPEN = [0, .42, .46, .3, .23, .185, .155, .135, .12, .11];
  function think(H, tour = false, rnd = Math.random) {
    const s = H.turn, p = H.S[s], st = p.st, L = legal(H, s), bb = H.bb, g = H.game, nl = g === 'nl', hole = H.hole[s], opp = alive(H).filter(q => q !== s), tidy = v => { const q = tour ? Math.max(5, H.sb / 2) : bb < 20 ? 1 : bb < 100 ? 5 : bb / 4; return Math.max(1, Math.round(v / q)) * Math.round(q); };
    const go = (type, to = 0, slow = 0) => { if (type === 'raise') { if (!L.raise) return go(L.check ? 'check' : 'call', 0, slow); const all = H.bet[s] + p.stack; to = Math.max(L.min, Math.min(L.max, tidy(to))); if (to > all * .62) to = L.max; } return { type: type === 'fold' && L.check ? 'check' : type, to, slow }; };
    const rich = Math.max(...opp.map(q => H.S[q].stack + H.bet[q])), eff = Math.min(p.stack + H.bet[s], rich) / bb, odds = L.call / (L.total + L.call);
    if (!H.street) {
      const v = Math.min(1, pct(g, hole) * (1 + (rnd() - .5) * .25)), behind = H.in.reduce((n, x, q) => n + (x && q !== s && !H.folded[q] && !H.all[q] && !H.acted[q] ? 1 : 0), 0), duel = H.n === 2, wide = Math.min(.92, (duel ? .78 : OPEN[Math.min(9, Math.max(1, behind))]) * (duel ? Math.sqrt(st.l) : st.l) * (nl ? 1 : 1.2)), limp = H.raises ? 0 : alive(H).filter(q => H.bet[q] === H.cur && q !== H.bbAt).length, short = eff <= (tour ? 13 : 9) && nl, size = nl ? (tour ? 2.1 + rnd() * .5 : 2.4 + rnd() * .9) : 3 + rnd() * .5;
      if (!H.raises) {
        if (short && !L.check) return v < Math.min(.95, .62 / Math.pow(Math.max(1, behind), .75) * Math.pow(10 / Math.max(2, eff), .6)) * Math.sqrt(st.l) ? go('raise', 1e12, 1) : go('fold');
        if (L.check) return v < .1 * st.a * (limp > 2 ? .7 : 1) ? go('raise', bb * (3 + limp), 1) : go('check'); if (!limp) { if (v < wide) return rnd() < .78 + st.a * .14 ? go('raise', bb * size, 0) : go('call'); return v < wide * 1.5 && st.l > 1.15 && rnd() < .55 ? go('call') : go('fold'); }
        if (v < wide * .5 * st.a) return go('raise', bb * (3 + limp), 1); return v < wide * 1.7 || s === H.sbAt && v < .6 ? go('call') : go('fold');
      }
      const big = L.call >= p.stack * .42 || H.raises > 2; if (big) { const e = equity(H, s, nl ? 160 : 90, rnd); return e > odds + .03 + .05 / st.l ? L.raise && e > .6 && rnd() < .7 ? go('raise', 1e12, 2) : go('call', 0, 2) : go('fold', 0, 1); }
      const cost = L.call / bb, ip = s === H.btn ? .025 : 0, blind = s === H.bbAt ? duel ? .6 : cost < 2.3 ? .42 : .22 : s === H.sbAt ? .1 : .14 + ip * 1.6;
      if (H.raises === 1) { const tb = (nl ? .055 : .035) * st.a + ip * st.a * .6; if (tour && eff < 20 && nl) return v < .085 * st.l ? go('raise', 1e12, 1) : v < blind * st.l * .55 || odds < .2 && v < .5 ? go('call') : go('fold'); if (v < tb) return go('raise', H.cur * (3 + rnd() * .8) + (L.total - H.cur) * .5, 1); if (rnd() < .018 * st.b) return go('raise', H.cur * 3.1, 1); return v < blind * st.l * (nl ? 1 : 1.5) || odds < .17 && v < .6 ? go('call') : go('fold'); }
      if (v < .024 * st.a) return go('raise', H.cur * 2.3, 2); return v < (H.pfr === s || H.bet[s] > bb ? .1 : .05) * st.l * (nl ? 1 : 1.6) ? go('call', 0, 1) : go('fold', 0, 1);
    }
    const e = Math.max(0, Math.min(1, equity(H, s, nl ? 190 : 90, rnd) + (rnd() - .5) * .14 / st.k)), n = opp.length, pot = L.total, last = H.street === 3, more = (H.S[s].stack) / Math.max(1, pot);
    if (L.check) {
      const good = n === 1 ? .66 : n === 2 ? .56 : .48; if (e > good) { if (e > .9 && rnd() < .2) return go('check', 0, 1); return rnd() < .42 + .2 * st.a + (e > .8 ? .2 : 0) ? go('raise', pot * (.33 + rnd() * .36 + (last && e > .85 ? .25 : 0)), 1) : go('check'); }
      if (H.pfr === s && H.street === 1 && rnd() < (n === 1 ? .5 : n === 2 ? .22 : .06) * st.a) return go('raise', pot * (.28 + rnd() * .22)); if (!last && e > .34 && rnd() < .17 * st.a) return go('raise', pot * .5, 1); if (rnd() < (last ? .07 : .045) * st.b) return go('raise', pot * (.45 + rnd() * .35), 2); return go('check');
    }
    const heavy = Math.min(1.6, L.call / Math.max(1, pot - L.call)), f = e - .055 * heavy - .05 * Math.max(0, H.raises - 1); if (H.raises < 2 ? f > .84 && rnd() < .75 || f > .72 && rnd() < .16 * st.a : f > .93 || H.raises < 3 && f > .88 && rnd() < .5) return more < 1 ? go('raise', 1e12, 2) : go('raise', H.cur + (pot + L.call) * (.55 + rnd() * .35), 2);
    if (f > odds + .09 / st.l + .07 * heavy + .045 * (n - 1) + .03 * H.street) return go('call', 0, heavy > .6 ? 2 : 0); if (!last && e > odds * .8 && e > .24 && heavy < .8 && rnd() < .2 * st.l / n) return go('call', 0, 1); if (rnd() < .022 * st.b && more > 1) return go('raise', H.cur + pot * .8, 2); return go('fold', 0, heavy > .6 && e > .3 ? 2 : 0);
  }
  const STYLES = [{ l: .72, a: .9, b: .5, k: 1.2 }, { l: .95, a: 1.15, b: 1, k: 1.6 }, { l: 1.15, a: 1.35, b: 1.5, k: 1.5 }, { l: 1.5, a: .65, b: .6, k: .7 }, { l: 1.75, a: 1.5, b: 2.2, k: .8 }, { l: .85, a: .7, b: .3, k: .9 }, { l: 1.05, a: 1, b: 1, k: 1.1 }];

  /* ---------- tournaments: blinds and prizes ---------- */
  const BL = [[10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [125, 250], [150, 300], [200, 400], [300, 600], [400, 800], [500, 1000], [700, 1400], [1000, 2000], [1500, 3000], [2000, 4000], [3000, 6000], [4000, 8000], [6000, 12000], [8000, 16000], [10000, 20000], [15000, 30000], [20000, 40000], [30000, 60000], [40000, 80000], [60000, 120000], [80000, 160000], [100000, 200000], [150000, 300000], [200000, 400000]];
  const level = i => { const [sb, bb] = BL[Math.min(i, BL.length - 1)]; return { sb, bb, ante: i < 4 ? 0 : Math.max(5, Math.round(bb / 50) * 5) }; };
  const places = n => n < 3 ? 1 : n < 7 ? 2 : n < 11 ? 3 : n < 19 ? 4 : n < 28 ? 5 : Math.max(6, Math.round(n * .14));
  function prizes(pool, n) { const k = places(n), w = []; if (k === 1) return [pool]; if (k === 2) return [Math.round(pool * .65), pool - Math.round(pool * .65)]; if (k === 3) { const a = Math.round(pool * .5), b = Math.round(pool * .3); return [a, b, pool - a - b]; } for (let i = 0; i < k; i++) { const q = i < 9 ? i : i < 12 ? 10 : i < 15 ? 13 : i < 18 ? 16 : 18 + (((i - 18) / 9 | 0) * 9 + 4); w.push(1 / Math.pow(q + .75, 1.02)); } const t = sum(w), o = w.map(x => Math.floor(pool * x / t)); o[0] += pool - sum(o); return o; }
  return { best, omaha, low, score, name, lowName, using, pct, start, alive, total, legal, act, street, settle, equity, think, STYLES, level, places, prizes, BL, N };
})();
if (typeof window !== 'undefined') window.RoomRules = RoomRules; if (typeof module !== 'undefined') module.exports = RoomRules;
