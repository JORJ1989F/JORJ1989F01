'use strict';
/* The rules of the two dice tables in the card room: craps and sic bo.
   A player's bets are a plain list { name of the bet: amount in cents }. After a roll, settle() says for every bet
   what happens: win (and how much is paid on top of it), lose, or push. It changes nothing by itself. */
const DiceRules = (() => {
  const NUM = [4, 5, 6, 8, 9, 10], cents = (b, n, d = 1) => Math.floor(b * n / d + 1e-9);
  /* what the odds behind a line bet pay: seven comes more often than the point, by exactly this much */
  const ODDS = { 4: [2, 1], 5: [3, 2], 6: [6, 5], 8: [6, 5], 9: [3, 2], 10: [2, 1] }, PLACE = { 4: [9, 5], 5: [7, 5], 6: [7, 6], 8: [7, 6], 9: [7, 5], 10: [9, 5] }, MAXODDS = { 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3 };

  /* ---------- craps ----------
     pass dp: the line.  odds lay: behind it.  come dc: the two boxes, and c4..c10 d4..d10 once they have moved to a number.
     p4..p10: place bets.  h4 h6 h8 h10: the hard ways.  field any7 anyc x2 x3 x11 x12: one roll */
  function craps(b, point, a, c) {
    const t = a + c, hard = a === c, win = {}, lose = {}, push = {}, move = {}, off = {}; const W = (k, n = 1, d = 1) => { if (b[k]) win[k] = cents(b[k], n, d); }, L = k => { if (b[k]) lose[k] = b[k]; }, U = k => { if (b[k]) push[k] = b[k]; };
    t === 2 ? W('field', 2) : t === 12 ? W('field', 3) : [3, 4, 9, 10, 11].includes(t) ? W('field') : L('field'); t === 7 ? W('any7', 4) : L('any7'); t < 4 || t === 12 ? W('anyc', 7) : L('anyc'); for (const [n, x] of [[2, 30], [3, 15], [11, 15], [12, 30]]) t === n ? W('x' + n, x) : L('x' + n);
    for (const n of [4, 6, 8, 10]) if (t === n) hard ? W('h' + n, n === 4 || n === 10 ? 7 : 9) : L('h' + n); else if (t === 7) L('h' + n);
    if (!point) { if (t === 7 || t === 11) { W('pass'); L('dp'); } else if (t === 2 || t === 3) { L('pass'); W('dp'); } else if (t === 12) { L('pass'); U('dp'); } }
    else {
      if (t === point) { W('pass'); W('odds', ...ODDS[t]); L('dp'); L('lay'); } else if (t === 7) { L('pass'); L('odds'); W('dp'); W('lay', ODDS[point][1], ODDS[point][0]); }
      if (t === 7 || t === 11) { W('come'); L('dc'); } else if (t === 2 || t === 3) { L('come'); W('dc'); } else if (t === 12) { L('come'); U('dc'); } else { if (b.come) move.come = 'c' + t; if (b.dc) move.dc = 'd' + t; }
    }
    for (const n of NUM) { if (t === n) { W('c' + n); L('d' + n); if (point) W('p' + n, ...PLACE[n]); } else if (t === 7) { L('c' + n); W('d' + n); if (point) L('p' + n); } if (!point && b['p' + n]) off['p' + n] = 1; }
    const made = !!point && t === point, out = !!point && t === 7, next = point ? made || out ? 0 : point : NUM.includes(t) ? t : 0; return { t, hard, win, lose, push, move, off, made, out, next, set: !point && next > 0 };
  }
  /* winning bets that are finished come home; the others stay where they are, and only the prize is paid */
  const HOME = k => k === 'odds' || k === 'lay' || /^[cd]\d/.test(k) || k === 'come' || k === 'dc';
  /* may this bet be made, or taken down, right now? */
  function may(k, point, bets, min) {
    if (k === 'pass' || k === 'dp') { if (point) return 'The line is open again when the puck is off'; const o = k === 'pass' ? 'dp' : 'pass'; return bets[o] ? 'Bet with the dice or against them, not both' : ''; }
    if (k === 'odds') { const m = bets.pass || 0; return !point ? 'Odds need a point' : !m ? 'Odds go behind a pass line bet' : (bets.odds || 0) >= m * MAXODDS[point] ? `That is the most for this point: ${MAXODDS[point]} times your line bet` : ''; }
    if (k === 'lay') { const m = bets.dp || 0; return !point ? 'Odds need a point' : !m ? 'Odds go behind a don\u2019t pass bet' : (bets.lay || 0) >= m * 6 ? 'That is the most: 6 times your line bet' : ''; }
    if (k === 'come' || k === 'dc') return point ? '' : 'Come bets need a point. Use the line now'; return '';
  }
  const fixed = (k, point) => k === 'pass' && !!point || /^c\d/.test(k), room = (k, point, bets) => k === 'odds' ? (bets.pass || 0) * (MAXODDS[point] || 0) - (bets.odds || 0) : k === 'lay' ? (bets.dp || 0) * 6 - (bets.lay || 0) : 1e15;
  const CALL = { 2: ['Two craps, aces'], 3: ['Three craps, ace deuce'], 4: ['Four, easy four', 'Hard four, two deuces'], 5: ['Five, no field five', 'Fever five'], 6: ['Six, easy six', 'Hard six, double threes'], 8: ['Eight, easy eight', 'Hard eight, two squares'], 9: ['Nine, centre field nine', 'Nina from Pasadena'], 10: ['Ten, easy ten', 'Hard ten, puppy paws'], 11: ['Yo eleven'], 12: ['Twelve craps, boxcars'] };
  function call(r, point) { const t = r.t; if (t === 7) return point ? 'Seven out. Line away' : 'Seven, front line winner'; const l = CALL[t], s = [4, 6, 8, 10].includes(t) ? l[r.hard ? 1 : 0] : l[Math.random() * l.length | 0]; return r.made ? `${s}. Winner, pay the line` : t === 11 && !point ? `${s}, front line winner` : (t < 4 || t === 12) && !point ? `${s}. Line away` : r.set ? `${s}. The point is ${t}` : s; }

  /* ---------- sic bo ----------
     small big odd even.  s4..s17: the total.  n1..n6: one number.  b1..b6: a double.  t1..t6: a triple.  any: any triple.  v12..v56: two numbers */
  const TOTAL = { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 6, 10: 6, 11: 6, 12: 6, 13: 8, 14: 12, 15: 17, 16: 30, 17: 60 }, PAIRS = []; for (let i = 1; i < 6; i++) for (let j = i + 1; j < 7; j++) PAIRS.push(`v${i}${j}`);
  function sicWin(k, d) {
    const t = d[0] + d[1] + d[2], n = v => d.filter(x => x === v).length, trip = d[0] === d[1] && d[1] === d[2], v = +k.slice(1);
    if (k === 'small') return !trip && t < 11 ? 1 : 0; if (k === 'big') return !trip && t > 10 ? 1 : 0; if (k === 'odd') return !trip && t & 1 ? 1 : 0; if (k === 'even') return !trip && !(t & 1) ? 1 : 0; if (k === 'any') return trip ? 30 : 0;
    if (k[0] === 's') return t === v && !trip ? TOTAL[v] : t === v ? TOTAL[v] : 0; if (k[0] === 'n') return n(v); if (k[0] === 'b') return n(v) > 1 ? 10 : 0; if (k[0] === 't') return n(v) === 3 ? 180 : 0; if (k[0] === 'v') return n(+k[1]) && n(+k[2]) ? 5 : 0; return 0;
  }
  const SIC = ['small', 'big', 'odd', 'even', 'any', ...Object.keys(TOTAL).map(t => 's' + t), ...[1, 2, 3, 4, 5, 6].flatMap(n => ['n' + n, 'b' + n, 't' + n]), ...PAIRS];
  function sicbo(b, d) { const win = {}, lose = {}; for (const k in b) { if (!b[k]) continue; const m = sicWin(k, d); if (m) win[k] = b[k] * m; else lose[k] = b[k]; } return { t: d[0] + d[1] + d[2], trip: d[0] === d[1] && d[1] === d[2], win, lose, push: {}, move: {}, hit: SIC.filter(k => sicWin(k, d)) }; }

  const BET = { pass: 'Pass line', dp: 'Don\u2019t pass', odds: 'Odds', lay: 'Odds against', come: 'Come', dc: 'Don\u2019t come', field: 'Field', any7: 'Any seven', anyc: 'Any craps', x2: 'Two', x3: 'Three', x11: 'Eleven', x12: 'Twelve', small: 'Small', big: 'Big', odd: 'Odd', even: 'Even', any: 'Any triple' };
  const name = k => BET[k] || (k[0] === 'c' ? `Come ${k.slice(1)}` : k[0] === 'd' ? `Don\u2019t come ${k.slice(1)}` : k[0] === 'p' ? `Place ${k.slice(1)}` : k[0] === 'h' ? `Hard ${k.slice(1)}` : k[0] === 's' ? `Total ${k.slice(1)}` : k[0] === 'n' ? `Number ${k.slice(1)}` : k[0] === 'b' ? `Double ${k.slice(1)}` : k[0] === 't' ? `Triple ${k.slice(1)}` : `${k[1]} and ${k[2]}`);
  return { NUM, ODDS, PLACE, MAXODDS, TOTAL, PAIRS, SIC, craps, HOME, may, fixed, room, call, sicbo, sicWin, name };
})();
if (typeof window !== 'undefined') window.DiceRules = DiceRules;
if (typeof module !== 'undefined') module.exports = DiceRules;
