'use strict';
/* Two devices, one game. One player gets a 4-letter code, the other types it in. Each device keeps one
   small note up to date (its game, its rules, its last moves) and reads the other one's note, so a lost
   message does no harm: the next note says it again.
   On claude.ai the notes travel through the artifact's own live room. On any other website the two
   devices connect directly, and the PeerJS service only helps them find each other. */
const duo = (() => {
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ', PEER = 'vendor/peerjs.min.js'; let hub, line = null, mine = {}, theirs = null, role = -1, code = '', state = 'off', note = '', ear = null, run = 0, watch = 0; const shows = new Set();
  const say = (s, t) => { state = s; note = t || ''; for (const f of shows) try { f(); } catch (e) { shows.delete(f); } };
  const makeCode = () => { const a = crypto.getRandomValues(new Uint8Array(4)); return [...a].map(v => LETTERS[v % LETTERS.length]).join(''); };
  const onClaude = () => !!(window.claude && window.claude.use);
  /* what comes from the other device is only ever plain numbers, yes or no, and short words: nothing that could become page code */
  function plain(v, deep = 0) { if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'string') return /^[\w .,-]{0,40}$/.test(v) ? v : ''; if (deep > 6 || typeof v !== 'object') return null; if (Array.isArray(v)) return v.slice(0, 600).map(x => plain(x, deep + 1)); const o = {}; for (const k of Object.keys(v).slice(0, 60)) if (/^\w{1,16}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = plain(v[k], deep + 1); return o; }
  function heard(raw) { const n = plain(raw); if (!n || n.v !== 1 || n.role !== 1 - role) return; const first = !theirs; theirs = n; if (first) say('on'); clearTimeout(watch); if (ear) try { ear(n); } catch (e) { console.error(e); } }
  const lost = () => { if (state !== 'on') return; theirs = null; say('gone', 'Your friend\u2019s device is not connected any more. The game goes on when it comes back.'); };

  /* ---- the room of this artifact on claude.ai ---- */
  async function viaRoom(me) {
    if (hub === undefined) hub = await window.claude.use('room'); if (!hub) throw new Error('here'); const r = await hub.join('duo-' + code.toLowerCase()); if (me !== run) { r.leave(); return; }
    let friend = null; r.onPeers(({ peers }) => { const l = peers.filter(p => !p.sameTab && p.presence && p.presence.n && p.presence.n.role === 1 - role); let p = l.find(x => x.peer === friend); if (!p) { if (friend && theirs) lost(); p = l[0]; friend = p ? p.peer : null; } if (p) heard(p.presence.n); }, () => say('bad', 'The connection was closed.'));
    line = { send: n => r.presence({ n }).catch(() => { }), close: () => r.leave().catch(() => { }) };
  }
  /* ---- a direct connection on any other website ---- */
  function viaPeer(me) {
    return new Promise((ok, no) => {
      const go = () => {
        const id = 'pcs-duo-' + code.toLowerCase(), P = role ? new window.Peer() : new window.Peer(id); let con = null, tell = null, tries = 0; const send = n => { tell = n; if (con && con.open) con.send(n); };
        const use = c => { if (con && con.open) { c.close(); return; } con = c; c.on('open', () => { if (tell) c.send(tell); }); c.on('data', heard); c.on('close', () => { lost(); if (role) setTimeout(call, 1500); }); c.on('error', () => { }); }, call = () => { if (me === run && !P.destroyed) use(P.connect(id, { reliable: true })); };
        P.on('open', () => { if (me !== run) { P.destroy(); return; } if (role) call(); else P.on('connection', use); line = { send, close: () => P.destroy() }; ok(); }); P.on('disconnected', () => { if (me === run && !P.destroyed) P.reconnect(); });
        P.on('error', e => { if (e.type === 'unavailable-id') { P.destroy(); no(new Error('taken')); } else if (e.type === 'peer-unavailable') { if (++tries < 5) setTimeout(call, 1200); } else if (!line) no(e); });
      };
      if (window.Peer) return go(); const s = document.createElement('script'); s.src = PEER; s.onload = go; s.onerror = () => no(new Error('net')); document.head.append(s);
    });
  }
  async function open(asRole, c, game) {
    close(); const me = ++run; role = asRole; code = c; mine = { v: 1, role, game: game || '' }; say('wait'); try { await (onClaude() ? viaRoom : viaPeer)(me); } catch (e) { if (me !== run) return false; if (e.message === 'taken' && !asRole) return open(0, makeCode(), game); close(); say('bad', e.message === 'here' ? 'Two devices can\u2019t connect in this window. Open the simulator on its own page, signed in to Claude, on both devices.' : 'No connection. Check your internet and try again.'); return false; }
    if (me !== run) return false; line.send(mine); if (role) watch = setTimeout(() => { if (me === run && !theirs) { close(); say('bad', `Nobody is waiting with the code ${c}. Check the code and ask your friend to keep the game open.`); } }, 16000); return true;
  }
  function close() { run++; clearTimeout(watch); if (line) try { line.close(); } catch (e) { } line = null; theirs = null; role = -1; code = ''; state = 'off'; note = ''; }
  return {
    host: game => open(0, makeCode(), game), join: c => open(1, String(c).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), ''), stop() { close(); say('off'); },
    /* the game's page: what it wants to tell, and who listens */
    tell(n) { if (!line) return; Object.assign(mine, n); line.send(JSON.parse(JSON.stringify(mine))); }, hear(f) { ear = f; if (f && theirs) f(theirs); }, show(f) { shows.add(f); return () => shows.delete(f); },
    get role() { return role; }, get code() { return code; }, get state() { return state; }, get note() { return note; }, get theirs() { return theirs; }, get live() { return state === 'on' || state === 'gone'; }, get game() { return role === 1 ? theirs && theirs.game : mine.game; }, onClaude
  };
})();
window.duo = duo;
