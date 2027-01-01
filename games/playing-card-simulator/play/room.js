'use strict';
/* A poker table of the card room, drawn flat on the 3D table. The hand itself is played in room.js, in the app;
   this page only shows it: where the cards, chips and name plates are, and which buttons can be pressed. */
(() => {
  const P = window.parent, R = P.cardRoom, RR = P.RoomRules, $ = i => document.getElementById(i), tb = $('table'), els = new Map(); let seen, W = 0, H = 0;
  /* seats in order of play, seen from your chair: first you, then clockwise. Numbers are percent of the page */
  const WIDE = { 9: [[50, 90], [26.5, 85], [9, 62], [10, 29], [34, 8], [66, 8], [90, 29], [91, 62], [73.5, 85]], 6: [[50, 90], [11, 70], [11, 25], [50, 8], [89, 25], [89, 70]], 2: [[50, 90], [50, 8]] }, TALL = { 9: [[50, 92.5], [14.5, 73], [14.5, 55.5], [14.5, 24], [31, 6.5], [69, 6.5], [85.5, 24], [85.5, 55.5], [85.5, 73]], 6: [[50, 92.5], [14.5, 68], [14.5, 25], [50, 6.5], [85.5, 25], [85.5, 68]], 2: [[50, 92.5], [50, 6.5]] };
  const BETW = { 9: [[46, 62], [33, 68], [22, 53], [22, 37], [32, 25], [64, 25], [75, 37], [75, 53], [63, 68]], 6: [[46, 62], [24, 60], [24, 36], [58, 24], [73, 36], [73, 60]], 2: [[46, 62], [58, 24]] }, BETT = { 9: [[44, 64], [33, 66], [33, 57], [33, 29], [33, 17.5], [60, 17.5], [60, 29], [60, 57], [60, 66]], 6: [[44, 64], [33, 64], [33, 29], [60, 17.5], [60, 29], [60, 64]], 2: [[44, 64], [60, 17.5]] };
  const set = (e, k, v) => { if (e[k] !== v) e[k] = v; };
  /* one element for each thing on the table; it is kept as long as the thing stays */
  function put(key, cls, x, y, w, h, o = {}) {
    let e = els.get(key); if (!e) { e = document.createElement(o.tag || 'div'); for (const k in o.data || {}) e.dataset[k] = o.data[k]; if (o.from) e.__from = o.from; if (o.wait) e.style.transitionDelay = o.wait + 'ms'; els.set(key, e); e.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px${o.z ? `;z-index:${o.z}` : ''}`; e.className = cls; if (o.html !== undefined) e.innerHTML = e.__h = o.html; tb.append(e); seen.add(key); return e; }
    seen.add(key); const s = e.style; set(s, 'left', x + 'px'); set(s, 'top', y + 'px'); set(s, 'width', w + 'px'); set(s, 'height', h + 'px'); if (o.z) set(s, 'zIndex', String(o.z)); for (const k in o.data || {}) if (e.dataset[k] !== String(o.data[k])) e.dataset[k] = o.data[k]; set(e, 'className', cls); if (o.html !== undefined && e.__h !== o.html) e.innerHTML = e.__h = o.html; return e;
  }
  const card = (key, id, x, y, w, o = {}) => put(key, 'cd' + (id < 0 ? ' back' : '') + (o.win ? ' win' : '') + (o.dim ? ' dim' : '') + (o.up ? ' sel' : ''), x, y, w, Math.round(w * 1.4), { data: { k: key, ...(id < 0 ? {} : { e: id }) }, wait: o.wait, z: o.z || 2 });
  const chip = (key, v, x, y, s, o = {}) => put(key, 'rc', x - s / 2, y - s / 2, s, s, { tag: 'i', data: { prop: 'chip', set: o.set || R.chipSet(), k: key, v, take: o.take ? 1 : 0, ...(o.from ? { from: o.from } : {}), ...(o.to ? { to: o.to } : {}), ...(o.pile ? { pile: 1 } : {}) } });

  function draw() {
    const T = R.table; if (!T) return; seen = new Set(); W = innerWidth; H = innerHeight; const tall = H > W, max = T.seats.length, me = Math.max(0, T.you), G = T.hand, at = (tall ? TALL : WIDE)[max], bt = (tall ? BETT : BETW)[max], k4 = G ? RR.N(G.game) : 2, fm = R.amount, won = G && G.won, show = G && G.reveal || {}, px = (v, d) => v / 100 * d;
    const pw = tall ? 92 : 124, ph = tall ? 37 : 40, mine = tall ? (k4 === 2 ? 62 : 49) : (k4 === 2 ? 58 : 52), bw = tall ? 47 : 52, gap = tall ? 4 : 6, bx = Math.round(W / 2 - (bw * 5 + gap * 4) / 2), by = Math.round(H * (tall ? .405 : .425) - bw * .7), key = 'h' + T.hands;
    put('oval', 'ink', W * (tall ? .05 : .19), H * (tall ? .145 : .175), W * (tall ? .9 : .62), H * (tall ? .6 : .56), { data: { ink: '-', shape: 'oval' } }); put('brand', 'ink', W / 2 - 130, by + bw * 1.4 + (tall ? 8 : 9), 260, 20, { data: { ink: '-', shape: 'word', t: 'Lantern Street', f: tall ? 15 : 16, col: 'rgba(255,244,214,.5)' } });
    if (won || G && G.pot) {
      const pots = won ? [] : R.sidePots(G); put('potl', 'potl', W / 2 - 90, by - (tall ? 52 : 46), 180, 24, { html: `<span>${won ? won.text || '' : 'Pot ' + fm(RR.total(G))}</span>` }); if (pots.length > 1) put('side', 'potl sm', W / 2 - 130, by - 22, 260, 17, { html: '<span>' + pots.map((p, i) => (i ? 'Side ' : 'Main ') + fm(p.amt)).join(' &nbsp; ') + '</span>' });
      if (!won) chip('pot', G.pot, W / 2 - (tall ? 62 : 74), by - (tall ? 40 : 34), tall ? 18 : 21, { take: 1, pile: 1 });
    } else if (G) put('potl', 'potl', W / 2 - 90, by - (tall ? 52 : 46), 180, 24, { html: `<span>Pot ${fm(RR.total(G))}</span>` }); else if (T.note) put('note', 'potl big', W / 2 - 170, by + 12, 340, 50, { html: `<span>${T.note}</span>` });
    if (G) G.board.forEach((c, i) => card(`${key}b${i}`, c, bx + i * (bw + gap), by, bw, { wait: i < 3 ? 1 + i * 110 : 1, win: won && won.lit && won.lit.includes(c), dim: won && won.lit && won.lit.length && !won.lit.includes(c) }));
    for (let v = 0; v < max; v++) {
      const s = (v + me) % max, p = T.seats[s], x = Math.round(px(at[v][0], W)), y = Math.round(px(at[v][1], H)), you = T.you === s, top = at[v][1] < 15, c = `p${s}`; if (!p) { put(c, 'pl free', x - pw / 2, y - ph / 2, pw, ph, { html: '<b>Empty seat</b>' }); continue; }
      const inn = G && G.in[s], out = inn && G.folded[s], turn = G && !G.over && G.turn === s && !G.close, got = won && won.got[s], said = T.said[s], w2 = you ? pw + 22 : pw; const secs = turn && T.clock && T.clock.s === s ? T.clock : null;
      put(c, 'pl' + (you ? ' me' : '') + (out || !inn && G ? ' out' : '') + (turn ? ' turn' : '') + (got ? ' won' : ''), x - w2 / 2, y - ph / 2, w2, ph, { html: `<b class="${said ? 'said' : ''}">${said || p.name}</b><em>${p.stack ? fm(p.stack) : inn && !out ? 'All in' : p.away ? 'Away' : 'Out'}</em>${secs ? `<u style="animation-duration:${secs.ms}ms;animation-delay:${secs.t0 - Date.now()}ms"></u>` : ''}` });
      if (T.btn === s && G) { const left = at[v][0] < 50, q = v === 0 || at[v][0] === 50 || at[v][1] > 80 && !tall || top; chip('btn', 1, q ? x + w2 / 2 + 15 : x + (left ? 1 : -1) * (pw / 2 + 15), y + (q ? 0 : 6), tall ? 18 : 20, { set: 'd' }); }
      if (p.ko && !you && !tall) put(c + 'k', 'ko', x - pw / 2, y + ph / 2 - 1, pw, 14, { html: 'Bounty ' + R.usd(p.ko) });
      const say = T.talk && T.talk.s === s && T.talk.until > Date.now(); if (say) put(c + 't', 'talk', x - 60, top ? y + ph / 2 + 46 : y - ph / 2 - 74, 120, 22, { z: 6, html: `<span>${T.talk.t}</span>` });
      /* the cards */
      if (inn && G.hole[s] && (!out || you)) {
        const open = you || show[s], h = G.hole[s], order = (s - G.btn - 1 + max) % max, lit = won && won.lit, used = open && lit && lit.length, n = h.length;
        if (you) { const g = n === 2 ? 6 : tall ? 3 : 4, x0 = x - (mine * n + g * (n - 1)) / 2, y0 = y - ph / 2 - 9 - Math.round(mine * 1.4); h.forEach((q, i) => card(`${key}s${s}c${i}`, q, x0 + i * (mine + g), y0, mine, { wait: 1 + (i * max + order) * 55, dim: out || used && !lit.includes(q), win: used && lit.includes(q) })); if (!out && G.board.length && !won) put('hv', 'hv', x - 150, y0 - 21, 300, 18, { html: `<span>${R.handText(G, s)}</span>` }); }
        else { const w = open ? n === 2 ? (tall ? 36 : 40) : (tall ? 30 : 34) : tall ? 27 : 30, st = open ? n === 2 ? w + 2 : w * .74 : n === 2 ? w * .62 : w * .5, full = w + st * (n - 1), x0 = x - full / 2, y0 = top ? y + ph / 2 + 4 : y - ph / 2 - 4 - Math.round(w * 1.4); h.forEach((q, i) => card(`${key}s${s}c${i}`, open ? q : -1, x0 + i * st, y0, w, { wait: 1 + (i * max + order) * 55, dim: used && !lit.includes(q), win: used && lit.includes(q), z: 2 + i })); }
      }
      if (G && G.bet[s]) { const X = Math.round(px(bt[v][0], W)), Y = Math.round(px(bt[v][1], H)); chip('b' + s, G.bet[s], X, Y, tall ? 18 : 21, { take: 1, from: `${x},${y}` }); put('ba' + s, 'amt2', X + (tall ? 14 : 16), Y - 10, 96, 20, { html: `<span>${fm(G.bet[s])}</span>` }); }
      if (got) { const X = v === 0 ? x + w2 / 2 + 46 : Math.round(px(bt[v][0], W)), Y = v === 0 ? y : Math.round(px(bt[v][1], H)); chip('w' + s, got, X, Y, tall ? 18 : 21, { take: 1, pile: 1, to: `${x},${y}` }); }
    }
    for (const [k, e] of els) if (!seen.has(k)) { e.remove(); els.delete(k); }
    $('hud').innerHTML = R.cells().map(([a, b, w]) => `<div class="cell"><small>${a}</small><b${w ? ' class="warn"' : ''}>${b}</b></div>`).join(''); $('msg').textContent = T.msg || ''; bars(T);
  }
  /* the buttons are shown by the app; here they only exist to be pressed */
  let sig = '';
  function bars(T) {
    const a = R.ask, b = R.buttons(), s = JSON.stringify([b, a && [a.min, a.max]]); if (s !== sig) { sig = s; $('bar').innerHTML = b.map(x => `<button data-do="${x.do}"${x.main ? ' class="pri"' : ''}${x.off ? ' disabled' : ''}>${x.t}</button>`).join(''); $('raisewrap').innerHTML = a && a.raise ? ['Min', '½ pot', 'Pot', 'All in', '−', '+'].map((t, i) => `<button data-size="${i}">${t}</button>`).join('') + `<input type="range" id="size" min="${a.min}" max="${a.max}" step="1" value="${a.to}" aria-label="Size of the bet">` : ''; $('raisewrap').style.display = a && a.raise ? '' : 'none'; } const r = $('size'); if (r && a && +r.value !== a.to) r.value = a.to;
  }
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.do) R.press(b.dataset.do); else if (b.dataset.size) R.size(+b.dataset.size); });
  document.addEventListener('input', e => { if (e.target.id === 'size') R.sizeTo(+e.target.value); });
  tb.addEventListener('click', e => { const p = e.target.closest('.pl.free'); if (p) R.press('sit'); });
  addEventListener('resize', () => draw()); window.roomDraw = draw; window.__menu = null; draw();
})();
