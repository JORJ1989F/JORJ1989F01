'use strict';
/* Trick games. TR.add makes a whole game out of a few words: how the cards are dealt, what is trumps, what may be
   played, how the players bid and how a deal is scored. All of them share one computer player: it deals the cards it
   cannot see at random, plays the rest of the deal many times and takes the card that does best. */
const TR = (() => {
  const C = CT, { su, rk, hi, after, SUIT, SYM, WORD } = C, now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
  const suit = (S, u) => S.g.suit ? S.g.suit(S, u) : su(u), pow = (S, u) => S.g.pow ? S.g.pow(S, u) : hi(u), val = (S, u) => S.g.val ? S.g.val(S, u) : 0, led = S => S.trick.length ? suit(S, S.trick[0][1]) : -1;
  const beats = (S, a, b) => { const x = suit(S, a), y = suit(S, b); return x === y ? pow(S, a) > pow(S, b) : x === S.trump; }, top = S => { let w = S.trick[0]; for (const t of S.trick) if (t !== w && beats(S, t[1], w[1])) w = t; return w; };
  const on = (S, s) => !S.sit || !S.sit[s], nx = (S, s) => { let i = s; do i = (i + 1) % S.n; while (!on(S, i) || S.out && S.out[i]); return i; }, players = S => { let n = 0; for (let s = 0; s < S.n; s++) if (on(S, s) && !(S.out && S.out[s])) n++; return n; };
  const suitName = (S, s) => s < 0 ? 'no trumps' : SUIT[s], S1 = s => SYM[s] === undefined ? 'None' : SYM[s];

  function legal(S, s) {
    const h = S.hands[s], g = S.g; if (!S.trick.length) { if (!g.canLead) return h; const l = h.filter(u => g.canLead(S, s, u)); return l.length ? l : h; } if (g.legal) return g.legal(S, s); if (g.free && g.free(S)) return h;
    const L = led(S), f = h.filter(u => suit(S, u) === L), w = top(S)[1], better = a => { const b = a.filter(u => beats(S, u, w)); return b.length ? b : a; }; if (f.length) return g.beat ? suit(S, w) === L ? better(f) : f : f; if (g.ruff) { const t = h.filter(u => suit(S, u) === S.trump); if (t.length) return g.beat ? better(t) : t; } return h;
  }
  function play(S, u) {
    const s = S.turn; C.take(S.hands[s], [u]); if (S.trick.length && suit(S, u) !== led(S)) S.void[s][led(S)] = 1; S.trick.push([s, u]); S.seen.push(u); if (S.g.onPlay) S.g.onPlay(S, s, u);
    if (S.trick.length === players(S)) { S.won1 = top(S)[0]; S.turn = -1; after(S, 1050, 'trick'); } else S.turn = nx(S, s);
  }
  const fx = {
    trick(S) { const w = S.won1, l = S.trick.map(t => t[1]); S.won1 = -1; S.lead = w; S.taken[w].push(...l); S.got[w]++; S.pts[w] += C.sum(l.map(u => val(S, u))); S.trick = []; S.turn = w; S.last = w; if (S.g.afterTrick && S.g.afterTrick(S, w, l) === true) return; if (S.hands.every(h => !h.length) || S.g.stop && S.g.stop(S)) { S.turn = -1; after(S, 450, 'endHand'); } },
    endHand(S) { S.g.endHand(S); },
    deal(S) { deal(S); }, over(S) { S.g.over(S); }
  };
  function deal(S) {
    const g = S.g, k = g.size(S); S.sit = null; S.hand++; S.fresh = true; S.dealer = S.hand === 1 ? C.die(S, S.n) : nx(S, S.dealer); S.all = C.deck(S, g.deck ? g.deck(S) : {}); const d = [...S.all]; S.hands = S.hands.map((_, s) => on(S, s) && !(S.out && S.out[s]) ? d.splice(0, k) : []); S.piles = {}; S.rest = d; S.trick = []; S.taken = S.taken.map(() => []); S.got = Array(S.n).fill(0); S.pts = Array(S.n).fill(0); S.void = Array.from({ length: S.n }, () => [0, 0, 0, 0, 0]); S.seen = []; S.said = S.said.map(() => ''); S.bid = Array(S.n).fill(null); S.won1 = -1; S.trump = -1; S.last = -1; S.open = {}; S.turn = -1; S.phase = 'play'; S.x = { ...S.x, ...(g.fresh ? g.fresh(S) : {}) }; g.begin(S, d);
  }

  /* ---------- the computer player ---------- */
  const unseen = (S, s) => { const k = new Set([...S.hands[s], ...S.seen]); for (const q in S.open) if (q[0] !== 's') k.add(+q); S.hands.forEach((h, i) => { if (S.open['s' + i] || S.g.sees && S.g.sees(S, s, i)) h.forEach(u => k.add(u)); }); return S.all.filter(u => !k.has(u)); };
  const boss = (S, s, u, left) => { const x = suit(S, u), p = pow(S, u); return !left.some(q => suit(S, q) === x && pow(S, q) > p); };
  const friend = (S, a, b) => S.teams && a % 2 === b % 2 || !!(S.g.allies && S.g.allies(S, a, b)), aim = (S, s) => S.g.aim ? S.g.aim(S, s) : 'take', cheap = (S, u) => val(S, u) * 3 + pow(S, u) + (suit(S, u) === S.trump ? 20 : 0), hate = (S, u) => S.g.hate ? S.g.hate(S, u) : pow(S, u);
  /* a quick choice by rule of thumb: used inside the many trial games */
  function quick(S, s) {
    const l = legal(S, s); if (l.length === 1) return l[0]; if (!S.trick.length && S.g.lead) { const u = S.g.lead(S, s, l); if (u !== undefined) return u; } if (S.g.free && S.g.free(S)) return loose(S, s, l); const duck = aim(S, s) === 'duck', tr = S.trump, left = unseen(S, s);
    if (!S.trick.length) { if (duck) return C.least(l, u => pow(S, u) + (S.g.hate ? hate(S, u) : 0) * .2); const win = l.filter(u => suit(S, u) !== tr && boss(S, s, u, left)); if (win.length && (tr < 0 || C.rnd(S) < .75)) return C.best(win, u => val(S, u) * 2 + pow(S, u)); const t = l.filter(u => suit(S, u) === tr); if (t.length > 2 && t.length * 1.4 > S.hands[s].length * .6) return C.best(t, u => pow(S, u)); const by = C.group(l.filter(u => suit(S, u) !== tr), u => suit(S, u)); if (!by.size) return C.least(l, u => cheap(S, u)); let a = null; for (const q of by.values()) if (!a || q.length > a.length) a = q; return C.least(a, u => cheap(S, u)); }
    const w = top(S), win = l.filter(u => beats(S, u, w[1])), lose = l.filter(u => !beats(S, u, w[1])), last = S.trick.length === players(S) - 1, fol = suit(S, l[0]) === led(S);
    if (duck) { if (!fol) return C.best(l, u => hate(S, u)); if (lose.length) return C.best(lose, u => hate(S, u)); return last ? C.best(l, u => pow(S, u)) : C.least(l, u => pow(S, u)); }
    const pal = friend(S, w[0], s); if (pal && (last || boss(S, s, w[1], left)) && lose.length) return S.g.val ? C.best(lose, u => val(S, u) * 4 - pow(S, u) - (suit(S, u) === tr ? 30 : 0)) : C.least(lose, u => cheap(S, u));
    const pot = C.sum(S.trick.map(t => val(S, t[1]))); if (!win.length) return C.least(l, u => cheap(S, u)); if (last) { const q = C.best(win, u => S.g.val ? val(S, u) * 2 - pow(S, u) * .5 - (suit(S, u) === tr ? 12 : 0) : -cheap(S, u)); return S.g.val && !S.g.beat && pot + val(S, q) < 3 && suit(S, q) === tr && lose.length ? C.least(lose, u => cheap(S, u)) : q; }
    if (pal && !fol) return C.least(lose.length ? lose : l, u => cheap(S, u)); const sure = win.filter(u => boss(S, s, u, left)); if (sure.length) return C.least(sure, u => cheap(S, u)); if (!fol) return pot > 2 || !S.g.val ? C.least(win, u => cheap(S, u)) : C.least(lose.length ? lose : win, u => cheap(S, u)); return S.trick.length >= 2 || !lose.length ? C.best(win, u => pow(S, u) - val(S, u) * .5) : C.least(lose, u => cheap(S, u));
  }
  /* games where nobody has to follow suit: take what is worth it, give away what is not */
  function loose(S, s, l) { const tr = S.trump, c = u => val(S, u) * 2 + pow(S, u) * .4 + (suit(S, u) === tr ? 9 : 0); if (!S.trick.length) return C.least(l, c); const w = top(S), pot = C.sum(S.trick.map(t => val(S, t[1]))), win = l.filter(u => beats(S, u, w[1])), last = S.trick.length === players(S) - 1, low = C.least(l, c); if (friend(S, w[0], s)) return last || suit(S, w[1]) === tr ? C.best(l, u => val(S, u) - (suit(S, u) === tr ? 12 : 0)) : low; if (!win.length) return low; const same = win.filter(u => suit(S, u) !== tr), t = win.filter(u => suit(S, u) === tr); if (same.length && (last || pot > 3)) return C.best(same, u => val(S, u)); if (t.length && pot > 7) return C.least(t, c); return val(S, low) > 3 && win.length && pot + val(S, low) > 7 ? C.least(win, c) : low; }
  /* deal the cards that s cannot see again, in a way that fits what everybody has shown */
  function imagine(S, s) {
    const X = C.clone(S), free = []; X.fast = true; X.seed = C.rnd(S) * 2 ** 31 | 0; const hid = []; X.hands.forEach((h, i) => { if (i !== s && !X.open['s' + i] && !(X.g.sees && X.g.sees(X, s, i))) { hid.push(i); free.push(...h); } }); const piles = Object.keys(X.piles).filter(k => X.piles[k].length && !(X.g.shown || []).includes(k)); for (const k of piles) free.push(...X.piles[k].filter(u => !X.open[u])); const fixed = S.g.knows ? S.g.knows(S) : [];
    for (let t = 0; t < 12; t++) { const p = C.shuffle(X, [...free]), got = hid.map(() => []); let ok = true; for (const [q, u] of fixed) { const i = hid.indexOf(q); if (i >= 0 && p.includes(u)) got[i].push(...p.splice(p.indexOf(u), 1)); } const need = hid.map((i, k) => X.hands[i].length - got[k].length), rank = hid.map((_, k) => k).sort((a, b) => C.sum(X.void[hid[b]]) - C.sum(X.void[hid[a]])); for (const k of rank) { const v = X.void[hid[k]]; for (let j = p.length - 1; j >= 0 && need[k] > 0; j--) if (!v[suit(X, p[j])] || t > 9) { got[k].push(...p.splice(j, 1)); need[k]--; } if (need[k] > 0) ok = false; } if (!ok) continue; hid.forEach((i, k) => { X.hands[i] = got[k]; }); for (const q of piles) X.piles[q] = X.piles[q].map(u => X.open[u] ? u : p.pop()); return X; }
    return null;
  }
  const worth = (X, s, was) => { const t = C.team(X, s), o = X.score.filter((_, i) => i !== t); return (X.g.low ? -1 : 1) * (X.score[t] - was[t] - C.sum(o.map((v, i) => v - was.filter((_, j) => j !== t)[i])) / Math.max(1, o.length)); };
  function playOut(X, s, was) { let n = 0; while (!X.sum && !X.over && n++ < 400) { if (X.q.length) { C.step(X); continue; } if (X.turn < 0) break; C.apply(X, X.phase === 'play' ? { k: 'play', c: [quick(X, X.turn)] } : X.g.ai(X)); } return worth(X, s, was); }
  function think(S, s) {
    const l = legal(S, s); if (l.length === 1 || S.fast) return l.length === 1 ? l[0] : quick(S, s); const t0 = now(), lim = S.g.think || 110, pts = l.map(() => 0), was = [...S.score]; let n = 0; const base = quick(S, s);
    while (n < 26 && now() - t0 < lim) { const D = imagine(S, s); if (!D) break; l.forEach((u, i) => { const X = C.clone(D); try { C.apply(X, { k: 'play', c: [u] }); pts[i] += playOut(X, s, was); } catch (e) { if (!think.bad) { think.bad = 1; console.error(e); } } }); n++; }
    if (!n) return base; let b = l.indexOf(base); pts.forEach((v, i) => { if (v > pts[b] + 1e-6) b = i; }); return l[b];
  }
  /* why this card: only things that are true for it */
  function why(S, s, u) {
    const l = legal(S, s), h = S.hands[s], x = suit(S, u), left = unseen(S, s), n = C.name(u), tr = S.trump, duck = aim(S, s) === 'duck', bad = S.g.cost ? S.g.cost(S, u) : 0, sn = SUIT[x], me = s === 0 ? 'you' : 'it';
    if (!S.trick.length) { if (h.length === 1) return `The last card: ${n}.`; if (boss(S, s, u, left) && !duck) return x === tr ? `Leads ${n}, the highest trump left, to draw trumps from the others.` : hi(u) === 14 && !S.g.pow ? `Leads ${n}. Nothing beats an ace in its own suit${tr >= 0 ? ', only a trump can' : ''}.` : `Leads ${n}. No higher ${sn.slice(0, -1)} is left${tr >= 0 ? ', so only a trump can beat it' : ''}.`; if (x === tr) return `Leads a trump, so that the others have to spend theirs.`; if (duck) return `Leads ${n}, a low card, so that somebody else wins the trick.`; const k = h.filter(q => suit(S, q) === x).length; return k > 2 ? `Leads ${n} from a long suit and keeps the strong cards for later.` : k === 1 ? `Leads ${n}, the only ${sn.slice(0, -1)}. After that a trump can win in that suit.`.replace(tr < 0 ? /After.*$/ : /$^/, '') : `Leads ${n} and sees who has the high ${sn}.`; }
    const L = led(S), w = top(S), fol = x === L, wins = beats(S, u, w[1]), pal = friend(S, w[0], s), wn = w[0] === 0 ? 'your' : `${(S.names || C.NAMES)[w[0]]}\u2019s`, top1 = `${wn} ${WORD[rk(w[1])]}`;
    if (l.length === 1) return h.length === 1 ? `The last card: ${n}.` : fol ? `Has to follow suit, and ${n} is the only card that may be played.` : `${n[0].toUpperCase() + n.slice(1)} is the only card that may be played.`;
    if (fol) { if (wins) { const o = l.filter(q => beats(S, q, w[1])); return o.length > 1 && o.every(q => pow(S, q) >= pow(S, u)) ? `Beats ${top1} with the lowest card that is enough.` : boss(S, s, u, left) ? `Plays ${n}. It beats ${top1}, and no higher ${sn.slice(0, -1)} is left.` : `Plays ${n} and goes above ${top1}.`; } if (duck) return `Follows suit below ${top1}, so this trick goes to somebody else.`; if (pal) return val(S, u) > 2 ? `${s === 0 ? 'Your partner' : 'The partner'} wins this trick, so ${n} adds its points to it.` : `${s === 0 ? 'Your partner' : 'The partner'} already has this trick, so a low card is enough.`; return l.some(q => beats(S, q, w[1])) ? `Stays low and keeps the higher ${sn} for a better moment.` : `Cannot beat ${top1} in ${SUIT[L]}, so gives away a low card.`; }
    if (x === tr && wins) return `Has no ${SUIT[L]}, so a trump takes the trick.`; if (bad) return `Has no ${SUIT[L]} and gets rid of ${n}, which costs ${bad} ${bad === 1 ? 'point' : 'points'}.`; if (duck) return `Has no ${SUIT[L]}: a good moment to throw away the dangerous ${n.slice(4)}.`; if (pal && val(S, u) > 2) return `Has no ${SUIT[L]}. The partner wins this trick, so ${n} adds its points.`; return tr >= 0 && h.some(q => suit(S, q) === tr) ? `Has no ${SUIT[L]} but saves the trumps, and throws away ${n}.` : `Has no ${SUIT[L]}, so throws away ${n}.`;
  }

  function add(id, g) {
    const G = C.add(id, { n: 4, size: S => 52 / S.n | 0, start(S) { if (g.first) g.first(S); deal(S); }, kind: 'trick', ...g,
      moves(S) { return S.phase === 'play' ? [...legal(S, S.turn).map(c => ({ k: 'play', c: [c] })), ...(g.extra ? g.extra(S) : [])] : g.bids(S); },
      apply(S, m) { if (S.phase === 'play' && m.k === 'play') play(S, m.c[0]); else g.onBid(S, m); },
      ai(S) { const s = S.turn; if (S.phase !== 'play') return g.bidAI(S); if (g.pre) { const m = g.pre(S); if (m) return m; } const c = think(S, s); return { k: 'play', c: [c], why: S.fast ? '' : why(S, s, c) }; },
      check(S, m) { if (S.phase === 'play' && m.k === 'play' && !legal(S, S.turn).includes(m.c[0])) throw Error('not allowed: ' + C.short(m.c[0])); },
      why(S, u) { if (S.phase !== 'play' || !S.hands[S.turn].includes(u)) return ''; const L = led(S); return !S.trick.length ? g.leadWhy || 'You can\u2019t lead this card yet' : suit(S, u) !== L && S.hands[S.turn].some(q => suit(S, q) === L) ? `You have to follow suit: ${SUIT[L]}` : 'You have to play a higher card or a trump if you can'; },
      fx: { ...fx, ...(g.fx || {}) } }); return G;
  }
  /* bidding helpers: how many tricks a hand should win */
  function strength(S, h, tr) { let t = 0; const by = C.group(h, u => suit(S, u)); for (const [x, l] of by) { const p = l.map(hi).sort((a, b) => b - a), n = p.length; if (x === tr) { p.forEach((v, i) => { t += v === 14 ? 1 : v === 13 ? n > 1 ? .95 : .7 : v === 12 ? n > 2 ? .8 : .4 : i >= 3 ? .8 : v > 9 && n > 3 ? .5 : .12; }); } else { if (p[0] === 14) t += n > 7 ? .5 : .95; if (p.includes(13)) t += n > 1 && n < 6 ? p[0] === 14 ? .8 : .62 : .25; if (p.includes(12) && n > 2 && n < 6) t += p[0] === 14 || p.includes(13) ? .45 : .22; } } if (tr >= 0) { const k = (by.get(tr) || []).length; for (let x = 0; x < 4; x++) if (x !== tr) { const n = (by.get(x) || []).length; if (n === 0) t += Math.min(k, 2) * .6; else if (n === 1 && k) t += .45; } } return t; }
  const hcp = h => C.sum(h.map(u => Math.max(0, hi(u) - 10)));
  return { add, legal, play, deal, think, quick, why, suit, pow, val, led, beats, top, nx, on, players, strength, hcp, suitName, S1, fx, unseen, boss, imagine, playOut };
})();
/* words and tables that all the trick games share */
(() => {
  const C = CT, T = TR, { su, hi, SUIT, SYM, NUM, list } = C;
  const nm = (S, s) => (S.names || C.NAMES)[s], side = (S, t) => S.teams ? t ? 'Iris and Ruth' : 'You and Theo' : nm(S, t), tr = (S, t = S.trump) => t < 0 ? 'None' : SYM[t], sgn = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n), cap = t => t[0].toUpperCase() + t.slice(1), winner = S => S.score.indexOf(S.g.low ? Math.min(...S.score) : Math.max(...S.score)), tied = S => S.score.filter(v => v === S.score[winner(S)]).length > 1;
  /* the end of a deal: show the table; the game is over when somebody has reached the goal and nobody shares the lead */
  function close(S, cols, rows, o = {}) { const end = o.end !== undefined ? o.end : Math.max(...S.score) >= S.o.goal && !tied(S); C.tally(S, o.title || `Deal ${S.hand}`, cols, rows, end ? 'over' : 'deal', { last: end, text: o.text, say: o.say || o.text || '', wide: o.wide }); }
  const over = S => { const w = winner(S), me = S.teams ? 0 : 0; if (tied(S)) return C.finish(S, null, `Both sides have ${S.score[w]} points.`); const o = S.score.filter((_, i) => i !== w); C.finish(S, w === me, `${w === 0 ? S.teams ? 'You and Theo win' : 'You win' : S.teams ? 'Iris and Ruth win' : nm(S, w) + ' wins'} with ${S.score[w]} points${o.length === 1 ? ` to ${o[0]}` : ''}.`); };
  const hudTeams = S => S.teams ? [['You + Theo', S.score[0]], ['Iris + Ruth', S.score[1]]] : S.n > 4 ? [['You', S.score[0]], ['Best other', Math.max(...S.score.slice(1))]] : S.score.map((v, i) => [nm(S, i), v]);
  const strong = (S, h, t) => { const a = h.filter(u => hi(u) === 14 && su(u) !== t).map(C.name), k = h.filter(u => hi(u) === 13 && su(u) !== t && h.filter(q => su(q) === su(u)).length > 1).map(C.name), n = h.filter(u => su(u) === t).length; return list([...a, ...k].slice(0, 3).concat(n > 2 && t >= 0 ? [`${NUM[n]} trumps`] : [])); };
  Object.assign(T, { nm, side, tr, sgn, cap, close, over, hudTeams, strong, winner, tied });
})();
if (typeof module !== 'undefined') module.exports = TR; if (typeof window !== 'undefined') window.TR = TR;
