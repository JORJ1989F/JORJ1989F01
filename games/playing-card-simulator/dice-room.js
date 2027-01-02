'use strict';
/* The dice tables of the Lantern Street Card Room: craps and sic bo with the card room's play money.
   The rules are in dice-rules.js; this file seats the players, takes the bets, rolls and pays.
   play/pit.js shows it all on the 3D table. All the other players are computer players. */
const diceRoom = (() => {
  const W = RoomWorld, D = DiceRules, usd = W.usd, R = Math.random, pick = W.pick, clamp = W.clamp, A = () => cardRoom.A; let E = null;
  const TABLES = [['cr1', 'craps', 'Cobble Lane', 100, 50000], ['cr2', 'craps', 'Ferry Landing', 500, 200000], ['cr3', 'craps', 'Clocktower', 2500, 1000000], ['cr4', 'craps', 'Lamplighter', 10000, 5000000], ['sb1', 'sicbo', 'Paper Lantern', 100, 50000], ['sb2', 'sicbo', 'Jade Court', 500, 200000], ['sb3', 'sicbo', 'Golden Koi', 2500, 1000000], ['sb4', 'sicbo', 'Nine Dragons', 10000, 5000000]]
    .map(([id, k, n, min, max], i) => ({ id, k, n, min, max, lo: min * 20, hi: min * 200, now: 3 + (R() * 9 | 0), cap: k === 'craps' ? 14 : 10, hot: Array.from({ length: 12 }, () => k === 'craps' ? 2 + (R() * 6 | 0) + (R() * 6 | 0) : 3 + (R() * 6 | 0) + (R() * 6 | 0) + (R() * 6 | 0)), i }));
  const CHIPS = { 100: [100, 500, 2500, 10000], 500: [500, 2500, 10000, 50000], 2500: [2500, 10000, 50000, 100000], 10000: [10000, 50000, 100000, 500000] };
  let T = null, run = 0, wake = null, answer = null;
  const live = () => stage.on && stage.game && stage.game.id === 'pit', draw = () => { const w = stage.win; if (live() && w && w.pitDraw) try { w.pitDraw(); } catch (e) { console.error(e); } };
  const pause = ms => new Promise(ok => { let t = setTimeout(done, ms); function done() { clearTimeout(t); if (wake === done) wake = null; if (document.hidden) { const back = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', back); ok(); } }; document.addEventListener('visibilitychange', back); } else ok(); } wake = done; });
  const sum = b => { let t = 0; for (const k in b) t += b[k]; return t; }, me = () => T.seats[T.you], keep = v => { A().open = { kind: 'dice', stack: v ?? me().stack + sum(me().bets) }; cardRoom.save(); };

  /* ---------- the other players ---------- */
  const units = t => t.min * pick([1, 1, 1, 2, 2, 4, 10]), tidy = (v, t) => Math.max(t.min, Math.round(v / t.min) * t.min);
  /* every player has a way to bet; each is a list of [bet, amount] for this moment */
  const WAYS = {
    line: (b, p, u) => p ? [['odds', u * (R() < .5 ? 1 : 2)]] : [['pass', u]], place: (b, p, u) => p ? [['odds', u], ...b.p6 || p === 6 ? [] : [['p6', u]], ...b.p8 || p === 8 ? [] : [['p8', u]]] : [['pass', u]], dark: (b, p, u) => p ? R() < .5 ? [['lay', u * 2]] : [] : [['dp', u]],
    field: (b, p, u) => [...p || b.pass ? [] : R() < .5 ? [['pass', u]] : [], ...b.field ? [] : [['field', u]]], props: (b, p, u) => [...p ? [] : [['pass', u]], ...['h6', 'h8'].filter(k => !b[k] && R() < .5).map(k => [k, u]), ...b.x11 || R() < .6 ? [] : [['x11', u]]], come: (b, p, u) => p ? [['come', u]] : [['pass', u]], across: (b, p, u) => p ? [4, 5, 6, 8, 9, 10].filter(n => n !== p && !b['p' + n] && R() < .7).map(n => ['p' + n, u]) : [['pass', u]]
  };
  const SIDES = ['small', 'big', 'odd', 'even'], SWAYS = { sides: u => [[pick(SIDES), u * 2], ...R() < .3 ? [[pick(SIDES), u]] : []], totals: u => [9, 10, 11, 12, 8, 13, 7, 14].filter(() => R() < .32).map(n => ['s' + n, u]), ones: u => [1, 2, 3, 4, 5, 6].filter(() => R() < .3).map(n => ['n' + n, u]), pairs: u => [0, 1, 2].map(() => [pick(D.PAIRS), u]), wild: u => [['any', u], [pick(['b', 't']) + (1 + (R() * 6 | 0)), u], [pick(SIDES), u]] };
  const guest = taken => { const u = units(T.t), cr = T.k === 'craps'; return { name: W.other(taken), stack: tidy(u * (18 + R() * 60), T.t), u, way: pick(Object.keys(cr ? WAYS : SWAYS)), bets: {}, said: '' }; };
  function comeAndGo() {
    const taken = new Set(T.seats.filter(Boolean).map(p => p.name)); T.seats.forEach((p, s) => { if (!p || p.you) return; const on = sum(p.bets); if (!on && (p.stack < T.t.min || T.rolls && R() < .012)) { T.seats[s] = null; W.names.delete(p.name); if (T.shooter === s) T.shooter = nextOf(s); } });
    const free = T.seats.map((p, s) => p ? -1 : s).filter(s => s >= 0); if (free.length && R() < (free.length > 2 ? .5 : .16)) T.seats[pick(free)] = guest(taken);
  }
  const nextOf = s => { for (let i = 1; i <= T.seats.length; i++) { const q = (s + i) % T.seats.length; if (T.seats[q]) return q; } return T.you; };
  function put(p, k, v) { v = Math.min(v, p.stack, T.k === 'craps' ? Math.max(0, D.room(k, T.point, p.bets)) : 1e15); if (v < T.t.min || T.k === 'craps' && D.may(k, T.point, p.bets)) return false; p.bets[k] = (p.bets[k] || 0) + v; p.stack -= v; return true; }

  /* ---------- sitting down and getting up ---------- */
  function play(id, buy) {
    const t = TABLES.find(x => x.id === id); if (!t) return; if (cardRoom.table) cardRoom.leave(); if (T) left(); buy = Math.min(buy || t.hi, t.hi, A().bal); if (buy < t.min) return roomLobby.refill(); A().bal -= buy;
    T = { t, k: t.k, seats: Array(6).fill(null), you: 0, point: 0, d: t.k === 'craps' ? [3, 4] : [1, 2, 3], go: 0, phase: 'bet', msg: '', call: '', chip: CHIPS[t.min][1], last: {}, undo: [], rolls: 0, paid: buy, shooter: 0, lit: [], pays: [], gone: {}, hist: [], clock: null, best: 0 }; T.seats[0] = { name: 'You', you: true, stack: buy, bets: {}, said: '' }; const taken = new Set(['You']); for (let s = 1; s < 6; s++) if (s < 3 || R() < .8) T.seats[s] = guest(taken); T.shooter = t.k === 'craps' ? R() < .5 ? 0 : nextOf(0) : 0; if (!T.seats[T.shooter]) T.shooter = 0; keep();
    roomLobby.close(); W.say(`You step up to ${t.n}, ${t.k === 'craps' ? 'craps' : 'sic bo'}`, 'you'); const mine = ++run; stage.open({ id: 'pit', n: `${t.n}, ${t.k === 'craps' ? 'craps' : 'sic bo'}`, sec: 'Dice', css: ['room', 'pit'], body: 'room', file: 'pit', fit: false, tall: 470 }); loop(mine).catch(e => console.error(e));
  }
  function left() {
    if (!T) return; run++; answer = null; const p = me(), v = T.after ?? p.stack + sum(p.bets); A().bal += v; A().open = null; if (T.rolls) { A().hist.unshift({ t: Date.now(), n: T.t.n, k: 'dice', v: v - T.paid, x: `${T.rolls} ${T.rolls === 1 ? 'roll' : 'rolls'}` }); A().hist.length = Math.min(A().hist.length, 60); A().won += v - T.paid; } for (const q of T.seats) if (q && !q.you) W.names.delete(q.name); cardRoom.save(); T = null; if (wake) wake();
  }
  const leave = () => { if (live()) stage.leave(); else left(); roomLobby.open('dice'); };

  /* ---------- roll after roll ---------- */
  async function loop(mine) {
    const on = () => mine === run && T; for (let i = 0; i < 200 && on() && !(live() && stage.win && stage.win.pitDraw); i++) await pause(90); if (on()) T.t.now = T.seats.filter(Boolean).length + 2;
    while (on()) {
      /* bets */
      const cr = T.k === 'craps', p = me(); T.phase = 'bet'; T.lit = []; T.pays = []; T.undo = []; T.after = null; T.gone = {}; comeAndGo(); for (const q of T.seats) if (q) q.said = ''; const mineRoll = !cr || T.shooter === T.you; T.ready = false; T.msg = cr ? T.point ? `The point is ${T.point}` : 'Come-out roll' : 'Place your bets';
      T.clock = { ms: cr ? 14000 : 16000, t0: Date.now(), hold: cr && mineRoll }; T.sub = cr ? mineRoll ? 'You have the dice' : `${T.seats[T.shooter].name} has the dice` : ''; draw(); bots(mine);
      await new Promise(ok => { answer = ok; const tick = () => { if (!on() || answer !== ok) return; if (!T.clock.hold && Date.now() - T.clock.t0 > T.clock.ms) { if (document.hidden) T.clock.t0 = Date.now(); else return ok(); } setTimeout(tick, 250); }; tick(); }); answer = null; if (!on()) return;
      if (p.stack < T.t.min && !sum(p.bets) && !await more(mine)) return; if (!on()) return;
      /* the roll: the account knows the result at once, the dice take their time to show it */
      T.ready = true; T.clock = null; T.phase = 'roll'; T.rolls++; T.go++; T.d = (cr ? [0, 0] : [0, 0, 0]).map(() => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * 6 | 0)); T.last = { ...p.bets }; T.was = T.point; T.msg = cr ? mineRoll ? 'Dice are out' : `${T.seats[T.shooter].name} throws` : 'No more bets'; T.sub = '';
      const res = T.seats.map(q => q ? cr ? D.craps(q.bets, T.point, ...T.d) : D.sicbo(q.bets, T.d) : null), r = res[T.you] || res.find(Boolean); T.after = p.stack + sum(p.bets) - sum(res[T.you].lose) + sum(res[T.you].win); keep(T.after); draw(); await pause(cr ? 1750 : 2500); if (!on()) return;
      /* what it means */
      const net = sum(res[T.you].win) - sum(res[T.you].lose); T.phase = 'pay'; T.call = cr ? D.call(r, T.point) : `${r.t}${r.trip ? ', a triple' : ''}: ${T.d.join(', ')}`; T.t.hot.unshift(r.t); T.t.hot.length = 12; T.hist.unshift(r.t); T.hist.length = Math.min(T.hist.length, 24); T.res = res; T.lit = cr ? [...new Set(res.flatMap(x => x ? Object.keys(x.win) : []))] : r.hit; T.msg = T.call; if (cr && r.set) T.point = r.next; else if (cr) T.point = r.next; T.net = net; say(net, r); draw(); await pause(820); if (!on()) return;
      /* lost chips go to the bank; prizes come out next to the bets that won */
      T.seats.forEach((q, s) => { if (!q) return; const x = res[s]; for (const k in x.lose) { T.gone[s + k] = 1; } for (const k in x.win) if (x.win[k]) T.pays.push({ s, k, v: x.win[k] }); const n = sum(x.win) - sum(x.lose); q.said = n ? (n > 0 ? '+' : '−') + usd(Math.abs(n)) : ''; q.up = n > 0; }); draw(); await pause(90); if (!on()) return;
      T.seats.forEach((q, s) => { if (!q) return; const x = res[s]; for (const k in x.lose) delete q.bets[k]; for (const k in x.move) { q.bets[x.move[k]] = (q.bets[x.move[k]] || 0) + q.bets[k]; delete q.bets[k]; } }); if (T.pays.length) E.clink && E.clink(); draw(); await pause(T.pays.length ? 1350 : 500); if (!on()) return;
      T.seats.forEach((q, s) => { if (!q) return; const x = res[s]; q.stack += sum(x.win); for (const k in x.win) if (D.HOME(k) && q.bets[k]) { q.stack += q.bets[k]; delete q.bets[k]; } for (const k in x.push) { if (q.you) continue; } }); T.pays = []; T.after = null; T.best = Math.max(T.best, net); if (net > A().top) A().top = net; A().points += sum(T.last) ? .2 : 0; keep(); if (net >= T.t.min * 40) { W.say(`You win ${usd(net)} at ${T.t.n}`, 'win'); stage.effect('confetti'); }
      if (cr && r.out) { const was = T.shooter; T.shooter = nextOf(T.shooter); T.msg = was === T.you ? 'Seven out. The dice move on' : `Seven out. New shooter: ${T.seats[T.shooter].name}`; draw(); await pause(900); if (!on()) return; } draw(); await pause(220);
    }
  }
  /* the computer players put their chips down one after the other */
  async function bots(mine) {
    const l = T.seats.filter(p => p && !p.you); for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } const go = T.go;
    for (const p of l) { await new Promise(r => setTimeout(r, 180 + R() * 620)); if (mine !== run || !T || T.phase !== 'bet' || T.go !== go) return; const want = T.k === 'craps' ? WAYS[p.way](p.bets, T.point, p.u) : SWAYS[p.way](p.u); let n = 0; for (const [k, v] of want) if (put(p, k, tidy(v, T.t))) n++; if (n) { draw(); E.tock(.25); } }
  }
  function say(net, r) { if (T.k === 'craps' && r.out) E.burst(140, .8, .25, .5, 'lowpass'); if (net > 0) (net >= sum(T.last) * 5 ? [0, 4, 7, 12, 16] : [0, 4, 7]).forEach((n, i) => E.tone(523.25 * 2 ** (n / 12), .5, .1, i * .09)); }
  /* out of chips: buy in again or go */
  function more(mine) { return new Promise(ok => { const a = A(), v = Math.min(T.t.hi / 2, a.bal), take = x => { if (mine !== run || !T) return ok(false); a.bal -= x; T.paid += x; me().stack += x; keep(); draw(); ok(true); }, no = () => { ok(false); leave(); }; if (v < T.t.min * 5) roomLobby.dialog('Out of chips', `<p>Your balance is ${usd(a.bal)}.</p>`, [['Add $10,000 free', () => { a.bal += 1000000; take(Math.min(T.t.hi / 2, a.bal)); }, 1], ['Leave the table', no]]); else roomLobby.dialog('Out of chips', `<p>Buy in again for ${usd(v)}? Your balance is ${usd(a.bal)}.</p>`, [['Buy in again', () => take(v), 1], ['Leave the table', no]]); }); }

  /* ---------- what the page asks for ---------- */
  const toast = t => { const w = stage.win, e = w && w.document.getElementById('toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 1900); w.insideAsk && w.insideAsk(); };
  function bet(k) {
    if (!T) return; if (T.phase !== 'bet') return toast('The dice are out. Bet again after this roll'); const p = me(), cr = T.k === 'craps'; if (k === 'odds' && p.bets.dp) k = 'lay'; const no = cr ? D.may(k, T.point, p.bets) : ''; if (no) return toast(no);
    let v = Math.min(T.chip, cr ? D.room(k, T.point, p.bets) : 1e15, T.t.max - (p.bets[k] || 0)); if (T.t.max - (p.bets[k] || 0) < T.t.min) return toast(`The most for one bet here is ${usd(T.t.max)}`); if (p.stack < T.t.min) return toast('You are out of chips. Buy in again with the button below'); v = Math.min(v, p.stack); if (v <= 0) return; p.bets[k] = (p.bets[k] || 0) + v; p.stack -= v; T.undo.push([k, v]); keep(); draw();
  }
  const mayClear = () => T && T.phase === 'bet' && Object.keys(me().bets).some(k => !(T.k === 'craps' && D.fixed(k, T.point)));
  function press(d) {
    if (!T) return; const p = me(); if (d === 'lobby') return roomLobby.open('dice'); if (d === 'rules') return rules(); if (d.startsWith('chip:')) { T.chip = +d.slice(5); return draw(); } if (T.phase !== 'bet') return;
    if (d === 'roll') { if (answer) answer(); } else if (d === 'undo') { const l = T.undo.pop(); if (l && p.bets[l[0]] >= l[1]) { p.bets[l[0]] -= l[1]; if (!p.bets[l[0]]) delete p.bets[l[0]]; p.stack += l[1]; } keep(); draw(); } else if (d === 'clear') { for (const k of Object.keys(p.bets)) if (!(T.k === 'craps' && D.fixed(k, T.point))) { p.stack += p.bets[k]; delete p.bets[k]; } if (!p.bets.pass && p.bets.odds) { p.stack += p.bets.odds; delete p.bets.odds; } T.undo = []; keep(); draw(); }
    else if (d === 'again') { for (const k of ['pass', 'dp', ...Object.keys(T.last)]) { const v = (T.last[k] || 0) - (p.bets[k] || 0); if (v <= 0 || /^[cd]\d/.test(k) || T.k === 'craps' && D.may(k, T.point, p.bets)) continue; const q = Math.min(v, p.stack, T.k === 'craps' ? D.room(k, T.point, p.bets) : 1e15); if (q <= 0) continue; p.bets[k] = (p.bets[k] || 0) + q; p.stack -= q; T.undo.push([k, q]); } keep(); draw(); }
    else if (d === 'pass') { T.shooter = nextOf(T.shooter); const mineRoll = T.shooter === T.you; T.clock = { ms: 9000, t0: Date.now(), hold: mineRoll }; T.sub = mineRoll ? 'You have the dice' : `${T.seats[T.shooter].name} has the dice`; draw(); } else if (d === 'buy') { const v = Math.min(T.t.hi / 2, A().bal); if (v < T.t.min) return roomLobby.refill(); A().bal -= v; T.paid += v; p.stack += v; keep(); draw(); }
  }
  function buttons() {
    if (!T) return []; const p = me(), on = sum(p.bets), b = T.phase === 'bet', shoot = T.k !== 'craps' || T.shooter === T.you, o = []; o.push({ do: 'roll', t: b ? shoot ? 'Roll' : 'Ready' : 'Roll', main: true, off: !b || shoot && !on }); const again = b && Object.keys(T.last).some(k => !/^[cd]\d/.test(k) && T.last[k] > (p.bets[k] || 0) && !(T.k === 'craps' && D.may(k, T.point, p.bets)));
    o.push({ do: 'again', t: 'Same again', off: !again }, { do: 'undo', t: 'Undo', off: !b || !T.undo.length }, { do: 'clear', t: 'Clear', off: !mayClear() }); if (T.k === 'craps' && shoot && !T.point && T.seats.filter(Boolean).length > 1) o.push({ do: 'pass', t: 'Pass the dice', off: !b }); if (p.stack < T.t.min * 5) o.push({ do: 'buy', t: 'Buy chips', off: !b, main: !on && p.stack < T.t.min }); o.push({ do: 'rules', t: 'Rules' }, { do: 'lobby', t: 'Lobby' }); return o;
  }
  function cells() { if (!T) return []; const p = me(), on = sum(p.bets), net = (T.phase === 'pay' && T.after !== null ? T.after : p.stack + on) - T.paid; return [innerWidth < 700 ? ['Lowest bet', usd(T.t.min)] : ['Table', `${usd(T.t.min)} to ${usd(T.t.max)}`], T.k === 'craps' ? ['Point', T.point ? String(T.point) : 'Off'] : ['Last', T.hist.length ? T.hist.slice(0, 4).join('  ') : '-'], ['On the table', usd(on)], ['Win or loss', (net > 0 ? '+' : net < 0 ? '−' : '') + usd(Math.abs(net)), net < 0], ['Balance', usd(A().bal)]]; }
  function rules() {
    const cr = T.k === 'craps', row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, t = cr ? [['Pass line', '1 to 1'], ['Don\u2019t pass, 12 is a push', '1 to 1'], ['Odds on 4 and 10', '2 to 1'], ['Odds on 5 and 9', '3 to 2'], ['Odds on 6 and 8', '6 to 5'], ['Come, don\u2019t come', '1 to 1'], ['Place 6 and 8', '7 to 6'], ['Place 5 and 9', '7 to 5'], ['Place 4 and 10', '9 to 5'], ['Field 3, 4, 9, 10, 11', '1 to 1'], ['Field 2', '2 to 1'], ['Field 12', '3 to 1'], ['Hard 6 and hard 8', '9 to 1'], ['Hard 4 and hard 10', '7 to 1'], ['Any craps', '7 to 1'], ['3 or 11', '15 to 1'], ['2 or 12', '30 to 1'], ['Any seven', '4 to 1']] : [['Small, big, odd, even', '1 to 1'], ['One number', '1, 2 or 3 to 1'], ['Two numbers', '5 to 1'], ['Totals 9 to 12', '6 to 1'], ['Totals 8 and 13', '8 to 1'], ['Totals 7 and 14', '12 to 1'], ['Totals 6 and 15', '17 to 1'], ['Totals 5 and 16', '30 to 1'], ['Totals 4 and 17', '60 to 1'], ['A double', '10 to 1'], ['Any triple', '30 to 1'], ['A chosen triple', '180 to 1']];
    roomLobby.dialog(cr ? 'How craps works' : 'How sic bo works', cr ? '<p><b>Come-out roll.</b> Bet on the pass line. 7 or 11 wins at once; 2, 3 or 12 loses. Any other number becomes the point.</p><p><b>The point.</b> The shooter rolls until the point comes again, and the pass line wins, or a 7 comes, and it loses. Then the dice go to the next player.</p><p>Don\u2019t pass is the other way round. Odds go behind your line bet once there is a point; they pay exactly what they are worth. Come works like a new pass line in the middle of a round. Place bets, the field, the hard ways and the one-roll bets can be made at any time; place bets rest on the come-out.</p>' : '<p>Three dice are shaken under the glass. Bet on the total, on one number, on two numbers together, on doubles or triples, or on small (4 to 10), big (11 to 17), odd or even. Small, big, odd and even lose when all three dice are the same.</p>', [['Good', null, 1]]).querySelector('.acts').insertAdjacentHTML('beforebegin', `<table class="pays">${t.map(x => row(...x)).join('')}</table>`);
  }
  /* the chips of a bet, as the 3D table wants them */
  const look = () => { const tall = innerWidth < innerHeight; return { look: T ? T.k + (T.t.i % 4 + 1) : 'craps1', cups: 0, tray: false, tub: tall ? 1.9 : 3.1, seats: T ? T.seats.filter(Boolean).length : 6 }; };
  /* in the lobby the tables fill up and empty all the time */
  setInterval(() => { if (!roomLobby.on) return; for (const t of TABLES) { if (T && T.t === t) continue; if (R() < .16) t.now = clamp(t.now + (R() < .52 ? 1 : -1), 2, t.cap); if (R() < .2) { t.hot.unshift(t.k === 'craps' ? 2 + (R() * 6 | 0) + (R() * 6 | 0) : 3 + (R() * 6 | 0) + (R() * 6 | 0) + (R() * 6 | 0)); t.hot.length = 12; } } if (R() < .018) { const t = pick(TABLES); W.say(t.k === 'craps' ? `${pick(W.NAMES)} holds the dice for ${14 + (R() * 30 | 0)} rolls at ${t.n}` : `${pick(W.NAMES)} hits a triple at ${t.n} for ${usd(t.min * 180)}`, 'win'); } }, 900);
  return { TABLES, CHIPS, init(e) { E = e; }, get table() { return T; }, live, play, left, leave, bet, press, buttons, cells, look, usd, sum, draw };
})();
window.diceRoom = diceRoom;
