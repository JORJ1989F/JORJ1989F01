
/* ================= THE LEDGER: every door, a random door, photos and the way out ================= */
const LEDPARTS = /*PARTS*/[];
const LED = { q: '', part: -1 };
/* every door has a picture: your own photo once you have opened it, a surveyor's sketch from its notes before that */
const THUMBS = store.get('thumbs', {});
function snapDoor(n) {
  try { composer.render(0.001); const c = renderer.domElement, w = Math.min(c.width, c.height * 16 / 9), h = w * 9 / 16, k = document.createElement('canvas'); k.width = 160; k.height = 90; k.getContext('2d').drawImage(c, (c.width - w) / 2, (c.height - h) / 2, w, h, 0, 0, 160, 90); THUMBS[n] = k.toDataURL('image/jpeg', 0.62); store.set('thumbs', THUMBS); } catch (e) { }
}
function sketch(n) {
  const sp = SPEC[n] || {}, t = DATA.names[n - 1].toLowerCase(), a = sp.a || (/pool|water|flood|lake|bath/.test(t) ? 'pool' : /stair/.test(t) ? 'stair' : /street|field|forest|road|roof|beach|lot|store|station/.test(t) ? 'out' : /corridor|tunnel|hall/.test(t) ? 'corridor' : 'rooms');
  const wc = sp.wc || ['#c8b878', '#8f9a94', '#a08a70', '#7d8592'][n % 4], fc = sp.fc || ['#6b5a36', '#4d5452', '#5a3a30', '#3f4650'][n % 4], dim = clamp(0.55 - (sp.lux ?? 160) / 380, 0, 0.5);
  const R = (x, y, w, h, f, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" opacity="${o}"/>`, P = (p, f, o = 1) => `<polygon points="${p}" fill="${f}" opacity="${o}"/>`;
  const room = (x, y, w, h) => R(0, 0, 160, 90, '#d9d4c4') + P(`0,0 ${x},${y} ${x},${y + h} 0,90`, wc) + P(`160,0 ${x + w},${y} ${x + w},${y + h} 160,90`, wc) + P(`0,0 ${x},${y} ${x},${y + h} 0,90`, '#000', .22) + P(`160,0 ${x + w},${y} ${x + w},${y + h} 160,90`, '#000', .12) + R(x, y, w, h, wc) + P(`0,90 ${x},${y + h} ${x + w},${y + h} 160,90`, fc) + R(x, y, w, 2, '#000', .15);
  let s;
  if (a === 'out') s = R(0, 0, 160, 58, sp.night ? '#141c30' : '#b9c4c8') + R(0, 58, 160, 32, fc) + [18, 46, 112, 140].map((x, i) => R(x, 30 + (i * n % 17), 3 + i % 2 * 5, 30, wc, .9)).join('') + (sp.night ? '<circle cx="124" cy="18" r="5" fill="#f4ecd0"/>' : '');
  else if (a === 'corridor') s = room(66, 30, 28, 30) + R(74, 38, 12, 22, '#1b1712') + [14, 24].map((y, i) => R(70 - i * -3, y, 20 - i * 6, 2, '#fff6d8')).join('');
  else if (a === 'plain') s = room(14, 34, 132, 24) + [0, 1, 2, 3, 4].map(i => R(12 + i * 30, 12 + (i % 2) * 8, 18, 3, '#fff6d8') + R(20 + i * 28, 34, 3, 24, '#000', .2)).join('');
  else if (a === 'aisle') s = room(58, 26, 44, 38) + [0, 1, 2].map(i => R(2 + i * 18, 16 + i * 8, 14, 66 - i * 16, '#4a3a28') + R(144 - i * 18, 16 + i * 8, 14, 66 - i * 16, '#4a3a28')).join('');
  else if (a === 'seats') s = room(30, 22, 100, 36) + [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(i => R(22 + i * 24 + r * 2, 56 + r * 11, 16 - r, 8, '#2b2a30')).join('')).join('');
  else if (a === 'stair') s = room(40, 16, 80, 50) + [0, 1, 2, 3, 4, 5].map(i => R(38 + i * 6, 78 - i * 9, 84 - i * 12, 9, i % 2 ? '#8b877c' : '#a9a498')).join('');
  else if (a === 'pool') s = room(30, 24, 100, 30) + P('6,90 36,56 124,56 154,90', '#2f8a93') + [64, 72, 80].map((y, i) => R(40 + i * 8, y, 60, 1.5, '#cfeef0', .7)).join('');
  else if (a === 'car') s = R(0, 0, 160, 90, '#2a2622') + [0, 1, 2].map(i => R(14 + i * 48, 14, 36, 30, '#0c1626') + R(14 + i * 48, 14, 36, 4, wc)).join('') + R(0, 62, 160, 28, fc);
  else if (a === 'void') s = R(0, 0, 160, 90, '#050505') + '<circle cx="80" cy="45" r="2" fill="#eee"/>';
  else { s = room(36, 20, 88, 46) + R(64 + (n % 3 - 1) * 16, 34, 18, 32, '#241d14') + R(70, 7, 20, 3, '#fff6d8'); if (a === 'hall') s += R(44, 34, 10, 14, '#3a2c1c') + R(108, 34, 10, 14, '#3a2c1c'); }
  return `<svg viewBox="0 0 160 90" aria-hidden="true">${s}${R(0, 0, 160, 90, '#000', dim)}</svg>`;
}
/* twenty sections of the survey; five doors opened in one earns its stamp */
const STAMP = 5, seenIn = ns => ns.filter(n => n !== 500 && visited.has(n)).length, stamps = () => LEDPARTS.filter(([, ns]) => seenIn(ns) >= STAMP).length;
/* what Sam says from the other side of the door, one message at a time as the count climbs */
const SAM = [
  [1, 'Can you hear me? You went into the bathroom. That was nine minutes ago.'],
  [3, 'The last door has a counting lock. Mine did too. It only wants to know that you looked.'],
  [8, 'I found the tin the tea came in. It was my gran\u2019s. The label just says five hundred.'],
  [15, 'I drank it once. I was gone six minutes. It felt like I walked the whole winter.'],
  [25, 'Some of those rooms are mine. If you see a yellow raincoat, I was six. Leave it there.'],
  [40, 'Gran wrote inside the lid: keep the kettle on, they find the way back by the sound. I\u2019ve boiled it eleven times.'],
  [60, 'Your hand moved. Whatever you\u2019re doing in there, your fingers are counting.'],
  [100, 'A hundred. Gran stopped at a hundred. She said after that you start remembering rooms you haven\u2019t been in yet.'],
  [200, 'I\u2019ve stopped asking you to come out. I think you\u2019re finishing the map for both of us.'],
  [350, 'The window\u2019s getting light. No hurry. I\u2019m still here.'],
  [499, 'That\u2019s every door I was ever afraid of. Come and have breakfast.']
];
function samSpeaks(tries = 0) {
  const i = save.heard || 0; if (i >= SAM.length || hallUnlockedEnd() < SAM[i][0]) return;
  if (!started || paused || transitioning || subQueue.length) { if (tries < 120) setTimeout(() => samSpeaks(tries + 1), 1500); return; }
  save.heard = i + 1; persist(); say('Sam', SAM[i][1], 7, { muffled: true });
}
function refreshOut() { const open = hallUnlockedEnd() >= 3; $('tOut').hidden = $('pOut').hidden = !open; }
/* called by loadScene once you are actually standing in a place */
function afterArrive(key, S, opts) {
  if (BUILT.has(S.no) && S.no !== 500 && key.startsWith('s')) snapDoor(S.no);
  const n = hallUnlockedEnd();
  if (n >= 3 && !save.outTold) { save.outTold = true; persist(); setTimeout(() => card('The last door is unlocked', 'Walk to the end of the hall, or choose The way out from the pause menu.', 8), 6500); }
  const part = LEDPARTS.find(([, ns]) => ns.includes(S.no));
  if (part && seenIn(part[1]) >= STAMP) { const got = save.stamped || (save.stamped = []); if (!got.includes(part[0])) { got.push(part[0]); persist(); setTimeout(() => card('Section stamped', `${part[0]} \u00b7 ${stamps()} of ${LEDPARTS.length}`, 6), 17000); } }
  setTimeout(samSpeaks, 5000);
}
function ledgerDraw() {
  const box = $('ledList'); box.innerHTML = ''; const q = LED.q.trim().toLowerCase(), seen = hallUnlockedEnd(); $('ledCount').textContent = `${seen} of ${BUILT.size - 1} opened \u00b7 ${stamps()} of ${LEDPARTS.length} sections stamped`;
  if (!q) {
    const row = document.createElement('div'); row.className = 'stamps'; row.innerHTML = LEDPARTS.map(([name, ns], i) => `<span class="${seenIn(ns) >= STAMP ? 'got' : ''}" title="${name}">${i + 1}</span>`).join('') + `<small>Open ${STAMP} doors in a section to stamp it.</small>`; box.append(row);
    if (save.heard) { const d = document.createElement('details'); d.innerHTML = `<summary>Messages from Sam (${save.heard})</summary>` + SAM.slice(0, save.heard).map(m => `<p>${m[1]}</p>`).join(''); box.append(d); }
  }
  LEDPARTS.forEach(([name, ns]) => {
    const L = ns.filter(n => !q || DATA.names[n - 1].toLowerCase().includes(q) || String(n) === q || name.toLowerCase().includes(q)); if (!L.length) return;
    const h = document.createElement('h3'); h.textContent = name; const c = document.createElement('small'), k = seenIn(ns); c.textContent = k >= STAMP ? ` stamped \u00b7 ${k} of ${ns.length}` : ` ${k} of ${STAMP} to stamp`; h.append(c);
    const fresh = ns.filter(n => n !== 500 && BUILT.has(n) && !visited.has(n)); if (fresh.length && !q) { const a = document.createElement('button'); a.type = 'button'; a.className = 'tile next'; a.textContent = 'OPEN A NEW ONE HERE'; a.onclick = () => openDoor(pick(fresh)); h.append(a); }
    const g = document.createElement('div'); g.className = 'ledg';
    for (const n of L) { const b = document.createElement('button'), was = visited.has(n), shut = n === 500 && seen < 3; b.type = 'button'; b.className = (was ? 'seen' : 'new') + (shut ? ' shut' : ''); b.disabled = shut;
      b.innerHTML = `<figure>${was && THUMBS[n] ? `<img src="${THUMBS[n]}" alt="" loading="lazy">` : sketch(n)}</figure><span><i>${n}</i> </span>`; b.lastChild.append(shut ? `Locked: open ${3 - seen} more` : DATA.names[n - 1]); b.onclick = () => openDoor(n); g.append(b); }
    box.append(h, g);
  });
}
async function openDoor(n) { if (n === 500 && hallUnlockedEnd() < 3) return; show('ledger', false); show('pause', false); if (!started) { audioInit(); started = true; show('title', false); document.body.classList.add('playing'); if (save.stage === 'house') save.stage = 'hall'; } paused = false; if (AU.ctx) AU.out.gain.setTargetAtTime(settings.vol, AU.ctx.currentTime, 0.1); if (!IS_TOUCH) lockPointer(); enterSpace(n); }
function openLedger() { LED.q = ''; $('ledQ').value = ''; ledgerDraw(); show('ledger', true); $('ledQ').focus({ preventScroll: true }); }
const anyDoor = () => { const L = [...BUILT].filter(n => n !== 500 && !visited.has(n)), P = L.length ? L : [...BUILT].filter(n => n !== 500); return P[Math.floor(Math.random() * P.length)]; };
$('ledQ').oninput = e => { LED.q = e.target.value; ledgerDraw(); };
$('tOut').onclick = $('pOut').onclick = () => openDoor(500);
refreshOut();
$('tLedger').onclick = $('pLedger').onclick = openLedger; $('tAny').onclick = $('pAny').onclick = () => openDoor(anyDoor());
$('tLeave').onclick = $('pLeave').onclick = () => { persist(); Library.leave(); };
$('pPhoto').onclick = () => { composer.render(0.001); const c = renderer.domElement, k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); Library.save(k, 'Steeped'); };
/* the title screen looks into a different room every little while */
let showT = 0, showN = 0; const SHOW = [24, 17, 126, 326, 2, 10, 15, 494, 1, 3];
async function titleRoom() { if (started || transitioning) return; const n = SHOW.filter(k => SCENES['s' + k])[showN++ % SHOW.length] || anyDoor(); await loadScene('s' + n, { fadeIn: 2 }); visited.delete(n); for (const v of save.visited || []) visited.add(v); $('tWhere').textContent = 'Door ' + n + ', ' + DATA.names[n - 1]; }
setInterval(() => { if (!started && !document.hidden && $('title').classList.contains('on') && !document.querySelector('#ledger.on,#settings.on,#help.on') && (showT += 1) >= 16) { showT = 0; titleRoom().catch(() => {}); } }, 1000);
