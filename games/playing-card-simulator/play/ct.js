'use strict';
/* One engine for fifty card games against computer players (play/ct-*.js).
   A game is a set of plain functions on a state S:
     start(S)            sets up the first deal
     moves(S)            what the player S.turn may do; a move is { k, c: [cards], at: pile, t: words for a button }
     apply(S, m)         does it.  after(S, ms, name, ...) says what happens next by itself: CT.fx or the game's own fx
     ai(S)               the move a computer player makes, with the reason in why
   Cards are numbers: copy * 54 + suit * 13 + rank - 1, suits spades hearts clubs diamonds, 52 and 53 are jokers.
   The state holds only plain data, so a computer player can copy it and try things out. */
const CT = (() => {
  const GAMES = {}, NAMES = ['You', 'Iris', 'Theo', 'Ruth', 'Hugo', 'Nell', 'Otis'], SUIT = ['spades', 'hearts', 'clubs', 'diamonds', 'jokers'], SYM = ['\u2660', '\u2665', '\u2663', '\u2666', '\u2605'], RK = ['Joker', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], WORD = ['joker', 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'], NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
  const su = u => { const i = u % 54; return i > 51 ? 4 : i / 13 | 0; }, rk = u => { const i = u % 54; return i > 51 ? 0 : i % 13 + 1; }, hi = u => { const r = rk(u); return r === 1 ? 14 : r || 15; }, red = u => su(u) === 1 || su(u) === 3, mk = (s, r, d = 0) => d * 54 + s * 13 + r - 1;
  const short = u => su(u) === 4 ? 'joker' : RK[rk(u)] + SYM[su(u)], name = u => su(u) === 4 ? 'a joker' : `the ${WORD[rk(u)]} of ${SUIT[su(u)]}`, many = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  /* chance: every state has its own seed, so a game can be played again exactly */
  const rnd = S => { let t = S.seed = S.seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, die = (S, n) => rnd(S) * n | 0, pick = (S, a) => a[die(S, a.length)], shuffle = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = die(S, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const deck = (S, o = {}) => { const a = []; for (let d = 0; d < (o.copies || 1); d++) { for (let s = 0; s < 4; s++) for (let r = 1; r < 14; r++) if (!o.ranks || o.ranks.includes(r)) { const u = mk(s, r, d); if (!o.skip || !o.skip(u)) a.push(u); } for (let j = 0; j < (o.jokers || 0); j++) a.push(d * 54 + 52 + j); } return shuffle(S, a); };
  const sum = a => a.reduce((x, y) => x + y, 0), best = (a, f) => { let b, v = -Infinity; for (const x of a) { const y = f(x); if (y > v) { v = y; b = x; } } return b; }, least = (a, f) => best(a, x => -f(x)), same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), group = (a, f) => { const m = new Map(); for (const x of a) { const k = f(x); m.has(k) ? m.get(k).push(x) : m.set(k, [x]); } return m; }, take = (a, l) => { for (const x of l) { const i = a.indexOf(x); if (i < 0) throw Error('card is not there: ' + short(x)); a.splice(i, 1); } return l; };
  const order = [0, 1, 2, 3, 4], bySuit = (a, b) => order[su(a)] - order[su(b)] || hi(b) - hi(a), byRank = (a, b) => hi(b) - hi(a) || su(a) - su(b), lowFirst = (a, b) => rk(a) - rk(b) || su(a) - su(b);
  const after = (S, ms, f, ...a) => { S.q.push([ms, f, a]); }, next = (S, s) => { let i = s; do i = (i + 1) % S.n; while (S.out && S.out[i] && i !== s); return i; }, who = (S, s) => s === 0 ? 'You' : NAMES[s], does = (S, s, you, they) => s === 0 ? `You ${you}` : `${NAMES[s]} ${they}`;
  const team = (S, s) => S.teams ? s % 2 : s, clone = S => { const g = S.g; S.g = 0; const c = JSON.parse(JSON.stringify(S)); S.g = g; c.g = g; return c; };

  /* ---------- running a game without a screen ---------- */
  function make(id, board = 0, seed = Math.random() * 2 ** 31 | 0, extra) {
    const g = GAMES[id], b = (g.boards && g.boards[board] || ['', '', {}])[2] || {}, o = { ...(g.set || {}), ...b, ...extra }, n = o.n || g.n || 4, teams = !!g.teams && !o.solo; const S = { g, teams, b: board, o, n, seed: seed | 0, hands: Array.from({ length: n }, () => []), piles: {}, trick: [], taken: Array.from({ length: n }, () => []), melds: [], table: [], said: Array(n).fill(''), score: Array(teams ? 2 : n).fill(0), q: [], turn: -1, phase: '', hand: 0, over: false, msg: '', x: {}, open: {}, sum: null, end: null };
    if (g.names) S.names = g.names; g.start(S); return S;
  }
  const fx = {};
  function step(S) { const [, f, a] = S.q.shift(); (S.g.fx && S.g.fx[f] || fx[f])(S, ...a); }
  function moves(S) { return S.sum ? [{ k: 'next', t: S.sum.last ? 'See the result' : S.sum.btn || 'Next deal', main: 1 }] : S.g.moves(S); }
  function apply(S, m) { if (S.sum) { const f = S.sum.then; S.sum = null; (S.g.fx && S.g.fx[f] || fx[f])(S); return; } S.g.apply(S, m); }
  const ai = S => S.sum ? { k: 'next' } : S.g.ai(S);
  /* for tests: computer players on every seat until the game is over */
  function sim(id, board, seed, lim = 20000) { const S = make(id, board, seed); let n = 0; while (!S.over && n++ < lim) { if (S.q.length) { step(S); continue; } const m = ai(S); if (!m) throw Error('no move for ' + S.turn + ' in ' + S.phase); if (S.g.check && !S.sum) S.g.check(S, m); apply(S, m); } S.steps = n; return S; }
  /* the end of a deal: a table with what happened; the game goes on with the function named in then */
  const tally = (S, title, cols, rows, then, o = {}) => { S.sum = { title, cols, rows, then, ...o }; S.turn = -1; };
  function finish(S, win, text, o = {}) { S.over = true; S.turn = -1; S.sum = null; S.end = { win, title: o.title || (win === null ? 'A draw' : win ? 'You win' : 'You lose'), text }; }

  const add = (id, g) => { GAMES[id] = { id, ...g }; return GAMES[id]; };
  return { GAMES, NAMES, SUIT, SYM, RK, WORD, NUM, su, rk, hi, red, mk, short, name, many, list, rnd, die, pick, shuffle, deck, sum, best, least, same, group, take, bySuit, byRank, lowFirst, after, next, who, does, team, clone, make, fx, step, moves, apply, ai, sim, tally, finish, add };
})();
if (typeof module !== 'undefined') module.exports = CT;
if (typeof window !== 'undefined') window.CT = CT;
