'use strict';
/* Two devices, one board. Loaded last in a board game's page, and only awake when two devices play.
   The parent's duo (duo.js) carries one small note each way; here the notes become moves. A note says:
   g the number of the game, o its rules, m all its moves so far, each a short list of whole numbers.
   Both pages know the rules, so a move that is not allowed is never played. */
(() => {
  const P = window.parent, D = P.duo, go = P.playing || {}; if (!go.duo || !D || D.role < 0) { /* alone again: back to the computer */ try { if (ST.opp === 'net') ST.opp = 'cpu'; } catch (e) { } return; }
  const me = D.role, same = (a, b) => JSON.stringify(a) === JSON.stringify(b); let g = 0, L = [], far = false, rules = null;
  /* chance falls the same way on both devices: the number of the game is the seed */
  function dice(n, f) { const old = Math.random; let a = 0; for (const c of String(D.code)) a = a * 31 + c.charCodeAt(0) | 0; a = a + n * 7919 | 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; try { f(); } finally { Math.random = old; } }
  /* ---- how each page starts a game, makes a move and gives up ---- */
  const duel = () => ({
    rules() { const o = {}; (GAME.opts || []).forEach(d => { o[d.k] = ST['o_' + d.k]; }); return o; },
    begin(o, side) { for (const d of GAME.opts || []) if (d.v.some(v => same(v[0], o[d.k]))) ST['o_' + d.k] = o[d.k]; ST.opp = 'net'; ST.clock = 0; B.hs = side; B.fresh(); },
    play(m) { const l = GAME.moves(B.s), x = l[m[0]]; if (B.over || x === undefined) return false; B.apply(x); }, pack: (s, m) => [GAME.moves(s).findIndex(x => same(x, m))], quit(side) { if (!B.over) B.giveUp(side); }
  });
  const KIT = {
    chess: () => ({ rules: () => ({ mode: ST.mode }), begin(o, side) { if (MODES.some(m => m[0] === o.mode)) ST.mode = o.mode; ST.opp = 'net'; NET.on = true; NET.side = side; closeModal(); newGame(); }, play(m) { const x = legal(S).find(q => q.f === m[0] && q.t === m[1] && (q.p || 0) === (m[2] || 0)); if (over || !x) return false; apply(x, true); }, pack: (s, m) => [m.f, m.t, m.p || 0], quit(side) { if (!over) finish(side === NET.side ? 'You lose' : 'You win!', side === NET.side ? 'You resigned.' : 'Your friend resigned.'); } }),
    checkers: () => ({ rules: () => { const o = {}; for (const k of ['mode', 'first', 'force', 'fly', 'back', 'maj']) o[k] = ST[k]; return o; }, begin(o, side) { for (const k of ['mode', 'first', 'force', 'fly', 'back', 'maj']) if (o[k] !== undefined) ST[k] = o[k]; ST.opp = 'net'; NET.on = true; NET.side = side; closeModal(); newGame(); }, play(m) { const x = genMoves(B, turn).find(q => same([...q.from, ...q.path.flat()], m)); if (over || !x) return false; commit(x, true); }, pack: (s, m) => [...m.from, ...m.path.flat()], quit(side) { if (!over) resultFor(1 - side, side === NET.side ? 'You resigned.' : 'Your friend resigned.'); } }),
    chinese: () => ({ rules: () => ({ mode: ST.mode }), begin(o, side) { if (MODES.some(m => m[0] === o.mode)) ST.mode = o.mode; ST.opp = 'net'; NET.on = true; NET.side = side; closeModal(); newGame(); }, play(m) { const w = moves(m[0]); if (over || G.own[m[0]] !== G.turn || !w[m[1]]) return false; doMv({ f: m[0], t: m[1], p: w[m[1]] }, true); }, pack: (s, m) => [m.f, m.t], quit(side) { if (over) return; over = true; draw(); modal(side === NET.side ? 'You resigned' : 'Your friend resigned', side === NET.side ? 'Your friend wins.' : 'You win.', [{ l: 'Play again', p: true, f: () => DUO.again() }, { l: 'Look at the board', f() { } }]); } })
  }, kit = (KIT[go.id] || duel)();
  const shut = () => { try { menuOpen = false; } catch (e) { } const m = document.getElementById('menu'); if (m) m.classList.remove('on'); };
  const tell = () => D.tell({ g, o: rules, m: L });
  function begin(n, o, list) { g = n; rules = o || {}; L = []; DUO.side = (me + n + 1) % 2; far = true; try { shut(); dice(n, () => kit.begin(rules, DUO.side)); } catch (e) { console.error(e); } far = false; for (const m of list) if (take(m) === false) break; tell(); }
  function take(m) { if (!Array.isArray(m) || !m.every(Number.isInteger)) return false; far = true; let ok; try { ok = m[0] < 0 && m.length === 1 ? kit.quit(-1 - m[0]) : kit.play(m); } catch (e) { console.error(e); ok = false; } far = false; if (ok === false) return false; L.push(m); return true; }
  const DUO = window.DUO = {
    side: 0, host: me === 0, /* a move made here */ sent(s, m) { if (far) return; L.push(kit.pack(s, m)); tell(); }, resign() { if (far) return; const s = DUO.side; L.push([-1 - s]); tell(); far = true; kit.quit(s); far = false; },
    /* another game: the players change sides */ again() { begin(g + 1, rules || kit.rules(), []); }, get far() { return far; }
  };
  D.hear(n => { if (!n.g || !Array.isArray(n.m)) { if (me === 0 && g) tell(); return; } if (n.g > g) { begin(n.g, n.o, n.m); return; } if (n.g === g) for (let i = L.length; i < n.m.length; i++) if (take(n.m[i]) === false) break; });
  /* the one who made the code chooses the rules and begins */
  DUO.start = () => { shut(); if (me === 0 && !g) begin(1, kit.rules(), []); };
})();
