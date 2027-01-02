'use strict';
/* Lantern Street Card Room: the player's play-money account and the table the player sits at.
   The rules are in room-rules.js, everybody else in room-world.js, the lobby in room-lobby.js and the
   picture of the table in play/room.js. All the other players are computer players. */
const cardRoom = (() => {
  const RR = RoomRules, W = RoomWorld, usd = W.usd, R = Math.random, pick = W.pick, clamp = W.clamp; let E = null;
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const A = Object.assign({ v: 1, bal: 1000000, hands: 0, played: 0, won: 0, top: 0, points: 0, fast: false, topup: true, clock: true, hist: [], open: null, tour: null, reg: [] }, load('card-room', {})), save = () => store('card-room', A);
  /* chips that were on a table when the page was closed come back to the account */
  if (A.open) { A.bal += A.open.stack; if (A.open.stack) A.back = A.open.stack; A.open = null; save(); }

  let T = null, X = null, run = 0, ask = null, wake = null, timer = 0;
  const live = () => stage.on && stage.game && stage.game.id === 'room', draw = () => { const w = stage.win; if (live() && w && w.roomDraw) try { w.roomDraw(); } catch (e) { console.error(e); } };
  const chips = v => Math.round(v).toLocaleString('en-US'), tour = () => !!X, amount = v => tour() ? chips(v) : usd(v), you = () => T && T.seats[T.you], nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  /* a pause that can be cut short; it also waits while the page is out of sight */
  const pause = ms => new Promise(ok => { let t = setTimeout(done, ms); function done() { clearTimeout(t); if (wake === done) wake = null; if (document.hidden) { const back = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', back); ok(); } }; document.addEventListener('visibilitychange', back); } else ok(); } wake = done; });
  const bot = (n, s) => ({ name: n, stack: s, st: W.styleOf(n) }), pace = () => (A.fast ? .42 : 1) * (T && T.hand && you() && T.hand.folded[T.you] && !T.hand.over ? .5 : 1);

  /* ---------- sitting down ---------- */
  function begin(t, name) { T = Object.assign({ hands: 0, said: [], msg: '', btn: -1, hand: null, log: [], missed: 0, bank: 60000, since: Date.now() }, t); ask = null; roomLobby.close(); const me = ++run; stage.open({ id: 'room', n: name, sec: 'Poker & Casino', css: ['room'], body: 'room', fit: false, tall: 470 }); loop(me).catch(e => console.error(e)); }
  function cash(t, buy, seat = -1) {
    if (!quit()) return; buy = Math.min(buy, A.bal); if (buy < t.bb * 10) return; A.bal -= buy; const free = t.seats.map((p, s) => p ? -1 : s).filter(s => s >= 0); if (!free.length) { const s = R() * t.max | 0; W.names.delete(t.seats[s].n); t.seats[s] = null; free.push(s); } const at = free.includes(seat) ? seat : pick(free); W.held[t.id] = true; X = null;
    const seats = t.seats.map(p => p ? bot(p.n, Math.max(t.bb * 12, p.s)) : null); seats[at] = { name: 'You', stack: buy, you: true }; A.open = { kind: 'cash', stack: buy }; save(); begin({ kind: 'cash', w: t, game: t.g, sb: t.sb, bb: t.bb, ante: 0, seats, you: at, buy, paid: buy }, `${t.name}, ${usd(t.sb)}/${usd(t.bb)}`);
  }
  function blitz(b, buy) { if (!quit()) return; buy = Math.min(buy, A.bal); if (buy < b.bb * 10) return; A.bal -= buy; X = null; A.open = { kind: 'blitz', stack: buy }; save(); begin({ kind: 'blitz', w: b, game: b.g, sb: b.sb, bb: b.bb, ante: 0, seats: Array(6).fill(null), you: 0, buy, paid: buy }, `${b.name}, ${usd(b.sb)}/${usd(b.bb)}`); }
  function reseat() { const me = you() || { name: 'You', stack: T.buy, you: true }, taken = new Set(['You']), bb = T.bb; T.seats = Array.from({ length: 6 }, (_, i) => i ? bot(W.other(taken), Math.round(bb * (R() < .22 ? 35 + R() * 60 : R() < .75 ? 100 : 100 + R() * 150))) : { ...me, away: false }); T.you = 0; T.btn = R() * 6 | 0; T.said = []; }

  /* ---------- tournaments and sit and gos ---------- */
  const setLevel = () => { const l = RR.level(X.lv), k = X.chips < 1000 ? .5 : 1; T.sb = Math.round(l.sb * k); T.bb = Math.round(l.bb * k); T.ante = Math.round(l.ante * k); };
  function sitgo(s, pals = []) {
    if (!quit()) return; A.bal -= s.buy + s.fee; const taken = new Set(['You', ...pals]), all = pals.slice(0, s.max - 1); while (all.length < s.max - 1) all.push(W.other(taken)); const seats = [{ name: 'You', stack: s.chips, you: true }, ...all.map(n => bot(n, s.chips))]; for (let i = 0; i < s.max; i++) { const j = R() * s.max | 0; [seats[i], seats[j]] = [seats[j], seats[i]]; }
    X = { kind: 'sng', id: s.id, name: `${s.name} ${W.SPEED[s.sp][0].toLowerCase()}`, g: s.g, max: s.max, buy: s.buy, fee: s.fee, chips: s.chips, lvMs: s.lv * 60000, lv: 0, lvLeft: s.lv * 60000, entrants: s.max, total: s.max, pool: s.pool, prizes: RR.prizes(s.pool, s.max), field: [], outs: [], late: 0, hands: 0, ko: 0, kos: 0 }; enter(seats);
  }
  function mtt(t) {
    if (!quit()) return; const v = W.look(t), n = Math.max(0, v.left - 1), taken = new Set(['You']), paid = A.reg.some(r => r.id === t.id); if (!paid) A.bal -= t.buy + t.fee; A.reg = A.reg.filter(r => r.id !== t.id); const all = Array.from({ length: n }, () => ({ n: W.other(taken), s: Math.exp((R() + R() + R() - 1.5) * (v.e > 0 ? .9 : 0)) })), sum = all.reduce((a, p) => a + p.s, 0) || 1, tot = v.reg * t.chips; all.forEach(p => { p.s = Math.max(25, Math.round(p.s / sum * tot / 25) * 25); });
    X = { kind: 'mtt', id: t.id, name: t.name, g: t.g, max: t.max, buy: t.buy, fee: t.fee, chips: t.chips, lvMs: t.lvMs, lv: v.lv, lvLeft: v.next || t.lvMs, entrants: v.reg + 1, total: Math.max(t.total, v.reg + 1), gtd: t.gtd, field: all, outs: [], late: v.e < t.late ? 6 : 0, hands: 0, ko: t.ko ? Math.round(t.buy / 2) : 0, kos: 0, tpl: t.p.k }; money(); const seats = Array(t.max).fill(null), at = R() * t.max | 0; seats[at] = { name: 'You', stack: t.chips, you: true }; enter(seats); T.room = 1 + (R() * tables() | 0);
  }
  const money = () => { X.pool = Math.max(X.gtd || 0, X.entrants * (X.ko ? X.buy - X.ko : X.buy)); X.prizes = RR.prizes(X.pool, X.entrants); }, left = () => X.field.length + T.seats.filter(p => p && p.stack > 0).length, tables = () => Math.max(1, Math.ceil((X.field.length + (T ? T.seats.filter(Boolean).length : 1)) / X.max));
  function enter(seats) { const at = seats.findIndex(p => p && p.you); A.open = null; begin({ kind: X.kind, game: X.g, seats, you: at, sb: 10, bb: 20, ante: 0 }, X.name); setLevel(); balance(); keep(); W.say(`You take a seat in ${X.name}`, 'you'); }
  /* the seat is kept when you leave, until the tournament is over */
  const keep = () => { if (!X) return; A.tour = { X, seats: T.seats, you: T.you, btn: T.btn, room: T.room || 1 }; save(); };
  function resume() { const k = A.tour; if (!k || !quit()) return; X = k.X; A.open = null; begin({ kind: X.kind, game: X.g, seats: k.seats, you: k.you, btn: k.btn, sb: 10, bb: 20, ante: 0, room: k.room }, X.name); setLevel(); }
  /* empty seats are filled from the other tables, and the last ones come together at the final table */
  function balance() {
    const k = tables(), want = Math.min(X.max, Math.ceil(left() / k)), gaps = () => T.seats.map((p, s) => p && p.stack > 0 ? -1 : s).filter(s => s >= 0); T.seats = T.seats.map(p => p && p.stack > 0 ? p : null); let n = X.max - gaps().length; while (X.field.length && (n < want - (k > 1 && R() < .6 ? 1 : 0) || k === 1)) { const g = gaps(); if (!g.length) break; const p = X.field.splice(R() * X.field.length | 0, 1)[0], b = bot(p.n, p.s); if (X.ko) b.ko = X.ko; T.seats[pick(g)] = b; n++; }
    if (k === 1 && !X.final && X.entrants > X.max) { X.final = true; T.note = 'Final table'; }
  }
  const allIn = m => clamp(.85 * Math.exp(-m / 9) + .012, 0, .85);
  /* one hand at every other table: blinds move round, and now and then somebody loses everything */
  function others() {
    const f = X.field, bb = RR.level(X.lv).bb; for (let i = f.length - 1; i > 0; i--) if (R() < .12) { const j = R() * (i + 1) | 0; [f[i], f[j]] = [f[j], f[i]]; }
    for (let i = 0; i < f.length; i += X.max) { const t = f.slice(i, i + X.max); if (t.length < 2) continue; const a = pick(t), b = pick(t.filter(p => p !== a)), eff = Math.min(a.s, b.s), x = Math.min(eff, R() < allIn(eff / bb) ? eff : Math.round(bb * (1.5 - Math.log(R() + .01) * 2.6) / 5) * 5); a.s -= x; b.s += x; if (a.s < 1) out(a.n); }
    X.field = f.filter(p => p.s > 0); if (X.late > X.lv && X.entrants < X.total) { const n = Math.min(X.total - X.entrants, R() * Math.max(1.6, X.total / 90) | 0), taken = new Set(X.field.map(p => p.n).concat(T.seats.filter(Boolean).map(p => p.name))); for (let i = 0; i < n; i++) X.field.push({ n: W.other(taken), s: X.chips }); X.entrants += n; if (n) money(); }
  }
  function out(n) { X.outs.unshift({ n, at: X.entrants - X.outs.length }); }
  function rank() { const s = you().stack; return 1 + X.field.filter(p => p.s > s).length + T.seats.filter(p => p && !p.you && p.stack > s).length; }
  function finish(place) {
    const prize = X.prizes[place - 1] || 0, cost = X.buy + X.fee, got = prize + X.kos; A.bal += prize; A.points += Math.round(Math.sqrt(X.entrants / place) * (4 + X.buy / 300)); note(X.name, X.kind, got - cost, `${nth(place)} of ${X.entrants}`); W.say(place === 1 ? `You win ${X.name} and ${usd(prize)}` : `You finish ${nth(place)} of ${X.entrants} in ${X.name}`, 'you'); A.tour = null; save(); const again = X.kind === 'sng' ? X.id : X.late > X.lv && place > 1 ? X.id : null, K = X; run++; if (place === 1 && stage.on) stage.effect('confetti');
    roomLobby.result(place === 1 ? 'You won it!' : `You finished ${nth(place)}`, `${K.name}, ${K.entrants} players, ${K.hands} hands`, prize ? `You win ${usd(prize)}` + (K.kos ? ` and ${usd(K.kos)} in bounties` : '') : K.kos ? `${usd(K.kos)} in bounties` : `The first ${K.prizes.length} were paid`, again);
  }
  const note = (n, k, v, x = '') => { A.hist.unshift({ t: Date.now(), n, k, v, x }); A.hist.length = Math.min(A.hist.length, 60); A.won += v; };

  /* ---------- leaving ---------- */
  function quit() { if (T) left0(); return true; }
  function left0() {
    if (!T) return; run++; clearInterval(timer); const H = T.hand, p = you(); if (ask) ask = null; if (X) { if (A.tour && p && p.stack > 0) { if (H && !H.over) { const o = RR.alive(H).filter(s => s !== T.you); if (o.length) H.S[o[0]].stack += RR.total(H); H.over = true; } keep(); } }
    else { const v = p ? p.stack : 0; A.bal += v; note(T.w.name || 'Cash game', T.kind, v - T.paid, `${T.hands} ${T.hands === 1 ? 'hand' : 'hands'}`); A.open = null; if (T.kind === 'cash') { T.w.seats = T.seats.map(q => q && !q.you && q.stack > 0 ? { n: q.name, s: q.stack } : null); delete W.held[T.w.id]; } save(); }
    T = X = null; if (wake) wake();
  }

  const SHORT = { Folds: 'Fold', Checks: 'Check', Calls: 'Call', Bets: 'Bet', 'Raises to': 'Raise' };
  /* ---------- hand after hand ---------- */
  const SAY = ['nh', 'gg', 'wow', 'ty', 'so close', 'nice river', 'vnh', 'ouch', 'well played', 'again?', 'lol'];
  async function loop(me) {
    const on = () => me === run && T; for (let i = 0; i < 200 && on() && !(live() && stage.win && stage.win.roomDraw); i++) await pause(90); clearInterval(timer); timer = setInterval(second, 250);
    while (on()) {
      if (T.kind === 'blitz') reseat(); else if (X) { setLevel(); if (T.note) { draw(); await pause(1500); if (!on()) return; } } else comeAndGo(); T.note = ''; T.said = []; T.quick = false; T.pre = T.keepPre || null; T.keepPre = null; for (const p of T.seats) if (p && !p.you) p.away = false;
      const H = RR.start(T); if (!H) { T.hand = null; T.note = X ? '' : 'Waiting for another player'; T.msg = ''; draw(); await pause(1400); if (X && left() < 2) return finish(1); continue; }
      T.hand = H; T.hands++; if (X) X.hands++; H.reveal = []; const inIt = H.in[T.you]; if (inIt) A.hands++; T.msg = inIt ? 'Dealing' : ''; draw(); await pause((700 + H.n * RR.N(H.game) * 42) * (A.fast ? .6 : 1));
      let paidIn = false;
      while (on() && !H.over) {
        if (T.quick) break;
        if (H.close) {
          await pause(380); if (!on()) return; const c = RR.street(H); T.said = T.said.map((x, s) => H.all[s] && !H.folded[s] ? 'All in' : ''); if (H.over) { draw(); break; }
          if (H.run && !H.shown) { H.shown = true; for (const s of RR.alive(H)) H.reveal[s] = true; draw(); await pause(900); if (!on()) return; } draw(); await pause(H.run ? 1250 : 620 * (A.fast ? .6 : 1)); continue;
        }
        const s = H.turn, p = H.S[s]; let a; if (p.you) { a = await turn(H); if (!on()) return; if (T.quick) break; if (a.type === 'call' || a.type === 'raise') { if (!H.street && !paidIn) { paidIn = true; A.played++; } } } else { a = RR.think(H, !!X); const ms = ([420, 850, 1500][a.slow] + R() * [800, 1300, 2300][a.slow]) * pace(); T.clock = { s, ms: 15000, t0: Date.now() }; T.msg = `${p.name} is thinking`; draw(); await pause(ms); if (!on()) return; if (T.quick) break; }
        const e = RR.act(H, a.type, a.to), v = e.type === 'fold' || e.type === 'check' ? '' : ' ' + amount(e.type === 'call' ? e.amount : H.bet[s]); T.said[s] = e.said === 'All in' ? 'All in' : SHORT[e.said] + v; T.clock = null; if (e.type === 'check') E.tock(.3); if (p.you && e.type === 'fold' && T.kind === 'blitz') T.quick = true; draw(); await pause(190 * (A.fast ? .5 : 1));
      }
      if (!on()) return; if (T.quick && !H.over) { /* blitz: on to the next table */ A.open.stack = you().stack; save(); draw(); await pause(260); if (!on()) return; if (!refill()) return; continue; }
      const w = RR.settle(H), names = w.pots.length ? w.pots[0].win.map(s => H.S[s].name) : [], big = w.pots[0], lit = []; if (w.show) { for (const s of RR.alive(H)) H.reveal[s] = true; for (const s of big.win) for (const c of RR.using(H.game, H.hole[s], H.board)) if (!lit.includes(c)) lit.push(c); } w.lit = lit;
      const sum = big ? big.win.reduce((n, s) => n + w.got[s], 0) : 0, who = names.length > 1 ? 'Split pot' : names[0], mine = w.got[T.you] || 0; w.text = names.length > 1 ? `Split pot ${amount(sum)}` : who === 'You' ? `You win ${amount(mine)}` : `${who} wins ${amount(sum)}`; T.msg = w.show ? w.text + ' with ' + RR.name(w.hi[big.win[0]]).toLowerCase() + (big.low ? `, low ${RR.lowName(w.lo[big.low[0]])}` : '') : w.text; T.said = []; if (mine > A.top && !X) A.top = mine; T.log.unshift(write(H)); T.log.length = Math.min(T.log.length, 40);
      if (w.show && R() < .2) { const l = RR.alive(H).filter(s => s !== T.you); if (l.length) T.talk = { s: pick(l), t: pick(SAY), until: Date.now() + 2600 }; } draw(); await pause((w.show ? 3300 : 1350) * (A.fast ? .6 : 1)); if (!on()) return;
      const bust = T.seats.map((p, s) => p && p.stack <= 0 && H.in[s] ? s : -1).filter(s => s >= 0);
      if (X) { for (const s of bust) if (s !== T.you) { out(T.seats[s].name); if (X.ko && w.pots.some(p => p.who.includes(s) && p.win.includes(T.you))) { X.kos += X.ko; A.bal += X.ko; W.say(`You collect a ${usd(X.ko)} bounty from ${T.seats[s].name}`, 'you'); } } const dead = bust.includes(T.you); others(); const l = left(); if (dead) { T.hand = null; draw(); return finish(l + 1); } if (l < 2) return finish(1); balance(); T.hand = null; breakUp(); keep(); }
      else { A.open.stack = you().stack; save(); if (!refill()) return; }
    }
  }
  /* when a table closes, its players are spread over the others */
  function breakUp() { const k = tables(); if (X.tab === undefined) X.tab = k; if (k < X.tab && k > 0 && R() < 1 / X.tab * 1.6 && X.field.length >= X.max - 1) { const old = T.room; for (const p of T.seats) if (p && !p.you) X.field.push({ n: p.name, s: p.stack }); const me = you(); T.seats = Array(X.max).fill(null); T.you = R() * X.max | 0; T.seats[T.you] = me; T.room = 1 + (R() * k | 0); balance(); T.note = `Table ${old} closes. You move to table ${T.room}`; } X.tab = k; }
  /* at a cash table people come, go and buy more chips */
  function comeAndGo() {
    const taken = new Set(T.seats.filter(Boolean).map(p => p.name)); T.seats.forEach((p, s) => { if (p && !p.you) { if (p.stack < T.bb) { if (R() < .55) p.stack = T.bb * 100; else { T.seats[s] = null; W.names.delete(p.name); } } else if (p.stack < T.bb * 40 && R() < .3) p.stack = T.bb * 100; else if (T.hands && R() < .012) { T.seats[s] = null; W.names.delete(p.name); } } });
    const free = T.seats.map((p, s) => p ? -1 : s).filter(s => s >= 0), few = T.seats.filter(p => p && !p.you).length; if (free.length && (few < 1 || R() < .22 + (few < 3 ? .3 : 0))) T.seats[pick(free)] = bot(W.other(taken), T.bb * (R() < .7 ? 100 : 40 + R() * 60 | 0));
  }
  /* more chips when you run low; false when the game is over for you */
  function refill() {
    const p = you(); if (p.stack >= T.bb * (A.topup ? 60 : 1)) return true; const want = T.buy - p.stack; if (A.topup && A.bal >= want && want > 0) { A.bal -= want; T.paid += want; p.stack += want; A.open.stack = p.stack; save(); return true; } if (p.stack >= T.bb) return true;
    T.hand = null; T.note = 'You are out of chips'; draw(); const me = run; roomLobby.rebuy(T, n => { if (me !== run || !T) return; if (!n) return leave(); A.bal -= n; T.paid += n; you().stack = n; A.open = { kind: T.kind, stack: n }; save(); T.note = ''; loop(++run); }); return false;
  }
  const leave = () => { if (live()) stage.leave(); else left0(); roomLobby.open(); };

  /* ---------- your turn ---------- */
  function turn(H) {
    const s = H.turn, L = RR.legal(H, s), bb = H.bb, pre = T.pre; if (pre && (pre === 'fold' || L.call <= (T.preMax ?? 1e15))) { T.pre = null; return pause(260).then(() => pre === 'fold' ? { type: L.check ? 'check' : 'fold' } : { type: L.check ? 'check' : 'call' }); } T.pre = null;
    return new Promise(ok => { const to = clamp(H.street ? H.cur + Math.round((L.total + L.call) * .5) : H.raises ? H.cur * 3 : bb * 2.5 + bb * RR.alive(H).filter(q => q !== H.bbAt && H.bet[q] === bb).length, L.min, L.max); ask = { ...L, s, to: tidy(to, L), ok: a => { if (!ask) return; ask = null; T.clock = null; if (!a.late) T.missed = 0; ok(a); } }; T.clock = { s, ms: A.clock ? 30000 : 9e8, t0: Date.now(), you: true, left: A.clock ? 30000 : 9e8 }; T.msg = L.check ? 'Your turn' : `Your turn, ${amount(L.call)} to call`; E.tock(.9); draw(); });
  }
  const tidy = (v, L = ask) => { const q = X ? T.bb >= 100 ? 25 : 5 : T.bb < 20 ? 1 : T.bb < 200 ? 5 : T.bb < 2000 ? 50 : T.bb / 2; v = Math.round(v / q) * q; return v <= L.min ? L.min : v >= L.max ? L.max : v; };
  /* four times a second: blinds, the clock of your turn */
  function second() {
    if (!T || document.hidden) return; const c = T.clock; let need = false; if (c && c.you && ask) { c.left -= 250; if (c.left <= 0) { if (!c.bank && T.bank > 0) { c.bank = true; c.ms = c.left = T.bank; c.t0 = Date.now(); T.msg = 'Time bank'; draw(); } else { T.missed++; const a = ask; if (!X && T.missed > 1) you().away = true; a.ok({ type: a.check ? 'check' : 'fold', late: true }); } } else if (c.bank) T.bank = c.left; }
    if (X) { const was = Math.ceil(X.lvLeft / 1000); X.lvLeft -= 250; if (X.lvLeft <= 0) { X.lv++; X.lvLeft += X.lvMs; const l = RR.level(X.lv); W.say(`${X.name}: blinds are ${chips(l.sb)}/${chips(l.bb)}`); need = true; } if (Math.ceil(X.lvLeft / 1000) !== was) need = true; } if (T.talk && T.talk.until < Date.now()) { T.talk = null; need = true; } if (need) draw();
  }

  /* ---------- what the page asks for ---------- */
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
  function cells() {
    if (!T) return []; const p = you(); if (X) { const l = left(), prize = X.prizes[l - 1]; return [[`Level ${X.lv + 1}`, `${chips(T.sb)}/${chips(T.bb)}`], ['Next level', mmss(X.lvLeft), X.lvLeft < 15000], ['Players left', `${l}/${X.entrants}`], p && p.stack ? ['Your place', nth(rank())] : ['Your place', '-'], X.kind === 'mtt' ? l <= X.prizes.length ? ['In the money', usd(prize)] : ['Paid', `${X.prizes.length}`] : ['First prize', usd(X.prizes[0])]]; }
    const net = (p ? p.stack : 0) + (T.hand && !T.hand.over ? T.hand.put[T.you] : 0) - T.paid; return [['Blinds', `${usd(T.sb)}/${usd(T.bb)}`], ['Hands', String(T.hands)], ['Win or loss', (net > 0 ? '+' : net < 0 ? '−' : '') + usd(Math.abs(net)), net < 0], ['Balance', usd(A.bal)]];
  }
  function buttons() {
    const o = []; if (!T) return o; const H = T.hand, p = you(); if (ask) { if (!ask.check) o.push({ do: 'fold', t: 'Fold' }); o.push(ask.check ? { do: 'check', t: 'Check', main: !ask.raise } : { do: 'call', t: `Call ${amount(ask.call)}`, main: !ask.raise }); if (ask.raise) o.push({ do: 'raise', t: ask.to >= ask.max && ask.max >= p.stack + H.bet[T.you] ? `All in ${amount(ask.to)}` : `${H.cur ? 'Raise to' : 'Bet'} ${amount(ask.to)}`, main: true }); }
    else if (H && !H.over && H.in[T.you] && !H.folded[T.you] && !H.all[T.you]) { if (T.kind === 'blitz') o.push({ do: 'now', t: 'Fold now' }); o.push({ do: 'pf', t: 'Check or fold', main: T.pre === 'fold' }, { do: 'pc', t: 'Call any', main: T.pre === 'call' }); }
    if (T.kind === 'cash' && p) o.push({ do: 'away', t: p.away ? 'Deal me in' : 'Sit out', main: !!p.away }); o.push({ do: 'lobby', t: 'Lobby' }, { do: 'menu', t: 'Menu' }); return o;
  }
  function press(d) {
    if (!T) return; if (ask && /^(fold|check|call|raise)$/.test(d)) return ask.ok({ type: d, to: ask.to }); if (d === 'now') { T.quick = true; RR.alive(T.hand); if (wake) wake(); } else if (d === 'pf' || d === 'pc') { const k = d === 'pf' ? 'fold' : 'call'; T.pre = T.pre === k ? null : k; draw(); } else if (d === 'away') { you().away = !you().away; T.missed = 0; draw(); } else if (d === 'lobby') roomLobby.open(); else if (d === 'menu') roomLobby.tableMenu(); else if (d === 'sit') return;
  }
  function size(i) { if (!ask) return; const H = T.hand, all = ask.total + ask.call, v = [ask.min, H.cur + all * .5, H.cur + all, ask.max, ask.to - T.bb, ask.to + T.bb][i]; ask.to = i === 0 ? ask.min : i === 3 ? ask.max : tidy(v); draw(); }
  const sizeTo = v => { if (ask) { ask.to = tidy(v); draw(); } };
  function sidePots(G) { const put = G.put.map((x, s) => x - G.bet[s]), l = RR.alive(G), o = []; if (!l.some(s => G.all[s])) return [{ amt: G.pot }]; let prev = 0, had = 0; for (const lv of [...new Set(l.map(s => put[s]))].sort((a, b) => a - b)) { const amt = put.reduce((n, x) => n + Math.min(x, lv) - Math.min(x, prev), 0), n = l.filter(s => put[s] >= lv).length, z = o[o.length - 1]; if (z && z.n === n) z.amt += amt; else if (amt) o.push({ amt, n }); had += amt; prev = lv; } if (o.length && G.pot > had) o[o.length - 1].amt += G.pot - had; return o.length ? o : [{ amt: G.pot }]; }
  /* the chips in front of a player: a few columns, mostly the values that are used for the blinds */
  const VAL = { k: [1, 5, 25, 100, 500, 2500, 10000, 50000, 100000, 500000, 2500000], t: [5, 25, 100, 500, 1000, 5000, 25000, 100000, 500000] };
  function stackOf(v) { if (!v || !T) return ''; const set = X ? 't' : 'k', l = VAL[set]; let i = 0; while (i < l.length - 1 && l[i + 1] <= T.bb) i++; i = Math.max(0, i - (l[i] * 2 > T.bb ? 1 : 0)); const o = []; for (let k = i, n = [7, 9, 11, 14, 14][0]; k < l.length && v > 0 && o.length < 4; k++) { const q = l[k], next = l[k + 1], most = [6, 9, 12, 14][o.length]; n = Math.min(most, Math.floor(v / q)); if (next && v > q * most) n = Math.max(2, Math.min(most, Math.round(v / q * .25))); if (n > 0) { o.push(`${set}${q}*${n}`); v -= n * q; } } return o.reverse().join(','); }
  const handText = (G, s) => G.board.length < 3 ? '' : RR.name(RR.score(G.game, G.hole[s], G.board));
  /* a hand in words, for the history */
  const SUIT = '\u2660\u2665\u2663\u2666', FACE = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], cards = l => l.map(c => FACE[c % 13] + SUIT[c / 13 | 0]).join(' ');
  function write(H) { const at = ['Before the flop', 'Flop', 'Turn', 'River'], rows = at.map(() => []); for (const e of H.log) { const me = e.s === T.you, v = e.said === 'All in' ? me ? 'go all in with' : 'goes all in with' : me ? (e.said === 'Raises to' ? 'raise to' : SHORT[e.said].toLowerCase()) : e.said.toLowerCase(); rows[e.street].push(`${H.S[e.s] ? H.S[e.s].name : ''} ${v}${e.amount ? ' ' + amount(e.amount) : ''}`); } return { no: T.hands, mine: H.hole[T.you] ? cards(H.hole[T.you]) : '', board: cards(H.board), rows: rows.map((r, i) => r.length ? [i ? `${at[i]} ${cards(H.board.slice(i === 1 ? 0 : i + 1, i + 2))}` : at[0], r.join(', ')] : null).filter(Boolean), end: T.msg, net: H.won.got[T.you] - H.put[T.you] }; }

  /* ---------- the clock of the room: registered tournaments start by themselves ---------- */
  setInterval(() => {
    if (document.hidden && !T) return; W.tick(); const now = Date.now(); for (const r of A.reg.slice()) { const t = W.programme(now).find(t => t.id === r.id); if (!t || W.look(t, now).state === 'done') { A.reg = A.reg.filter(x => x !== r); A.bal += r.paid; save(); continue; } if (now >= t.start && !r.told) { r.told = true; if (T || A.tour) roomLobby.banner(`${t.name} is starting`, 'Take your seat', () => mtt(t)); else if (roomLobby.on || live()) mtt(t); else roomLobby.banner(`${t.name} is starting`, 'Take your seat', () => mtt(t)); } } if (roomLobby.on) roomLobby.beat();
  }, 800);
  function register(t) { const c = t.buy + t.fee; if (A.bal < c || A.reg.some(r => r.id === t.id)) return false; A.bal -= c; A.reg.push({ id: t.id, paid: c, at: t.start }); t.keep = true; save(); W.say(`You are in for ${t.name}`, 'you'); return true; }
  function unregister(t) { const r = A.reg.find(r => r.id === t.id); if (!r) return; A.bal += r.paid; A.reg = A.reg.filter(x => x !== r); save(); }

  return { A, save, init(e) { E = e; }, get table() { return T; }, get tour() { return X; }, get ask() { return ask; }, live, cash, blitz, sitgo, mtt, resume, register, unregister, leave, left: left0, draw, amount, usd, chips, nth, mmss, cells, buttons, press, size, sizeTo, sidePots, handText, stackOf, look: () => ({ look: X ? X.final ? 'final' : 'mtt' : T && T.kind === 'blitz' ? 'blitz' : T ? T.game : 'nl', cups: innerWidth < innerHeight ? 8 : 10, tray: !!T && T.seats.length !== 6 && innerWidth > innerHeight }), chipSet: () => X ? 't' : 'k', rank, count: () => X ? left() : 0, rate: () => X };
})();
window.cardRoom = cardRoom;
