// =============================================================================
// World — net/link.js
// One seat in one room: the socket, the greeting, reconnecting to the same seat, the room clock. No game code in here.
// =============================================================================
import { guestProof } from './guest.js';
import { PROTOCOL, NET, PF, decodeSnapshot } from './protocol.js';
import { createPace } from './play.js';
import { exception } from '../session.js';

const KEY = 'aglit-world.seat', RETRY = [200, 600, 1200, 2500, 4000, 6000];
const BEAT = 2000, DEAD = 9000;             // ms between pings; a seated player hears something every second, so this much silence is a dead line
const FULL = 2048;                          // bytes still waiting to leave: positions are skipped, they would only arrive stale
// Mirror server/rooms.mjs. Once seated, Dream Land systems still run locally
// but their packets would consume the socket's frame budget before being ignored.
const globeMessages = new Set(['glade','leave','ping','prof','chat','ears','hush','globalMute','emote','report','ride','wpet','shape','mark','party','travel','fit']);
const GLOBE_REFRESH = 15000;
function sameState(a, b) {
  // encodeState puts the sequence in bytes 1 and 2. Compare every other field.
  if (!a || a.length !== b.length || a[0] !== b[0]) return false;
  for (let i = 3; i < b.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
const store = () => { try { return window.sessionStorage; } catch { return null; } };
/** { room, seat, paid (number of the last reward this game has had) } or null. */
export const readSeat = () => { try { const v = JSON.parse(store().getItem(KEY)); return v && v.room && v.seat ? v : null; } catch { return null; } };
const writeSeat = (v) => { try { if (v) store().setItem(KEY, JSON.stringify(v)); else store().removeItem(KEY); } catch { /* private window: reconnecting after a reload will not work */ } };
export const socketUrl = () => (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + NET.PATH;

/** on: { state(status, text), welcome(m), message(m), snapshot(s), closed(text, code, room) } */
export function createLink(on) {
  let ws = null, hello = null, lostAt = 0, tries = 0, retryT = 0, pingT = 0, seat = null;
  let deadline = 0, fallback = 0, probe = 0, received = 0;
  let lastState = null, stateAt = 0;
  const earthRows = new Map();
  let offset = 0, haveOffset = false, exact = false, rtt = 0, trips = [], heardAt = 0, beatAt = 0, beats = 0, paid = 0;
  const pace = createPace();
  const link = {
    welcomeCount: 0, // A resumed seat reuses this object, even in the same room.
    status: 'off',            // off | connecting | on | lost
    room: '', you: -1, lock: false,
    get globe() { return !!seat?.globe; },
    get rtt() { return rtt; },
    get buffered() { return ws ? ws.bufferedAmount : 0; },
    /** Room clock, in ms, as the snapshots count it. */
    now() { return performance.now() + offset; },
    /** The moment on the room clock that is on screen: a little in the past, so that there is always something to show. */
    frameTime: 0, localTime: 0,
    beginFrame() {
      link.localTime = performance.now();
      link.frameTime = pace.view(link.localTime + offset, link.localTime);
    },
    get delay() { return pace.delay; },
    /** How long a message has been under way, about. */
    get trip() { return trips.length ? Math.min(...trips) / 2 : 0; },
    kept: readSeat,
    open(message) { shut(); hello = message; tries = 0; lostAt = 0; dial(); },
    back(kept, me) { shut(); seat = kept; paid = kept.paid || 0; hello = { t: 'back', room: kept.room, seat: kept.seat, ...me }; lostAt = performance.now(); tries = 0; dial(); },
    send(m) {
      if (link.status !== 'on' || !ws || ws.readyState !== 1 || (seat?.globe && !globeMessages.has(m.t))) return false;
      if (seat?.globe && m.t === 'fit') {
        if (m.l === undefined) return true; // Dream-only weapons and fishing
        m = { t: 'fit', l: m.l };
      }
      ws.send(JSON.stringify(m));
      return true;
    },
    raw(buf) {
      if (link.status !== 'on' || !ws || ws.readyState !== 1 || ws.bufferedAmount >= FULL) return false;
      if (seat?.globe) {
        // The server retains the last position for nearby arrivals. Refresh it
        // while idle. Transmit pose changes immediately, coalesce walking packets.
        const now = performance.now(), next = new Uint8Array(buf);
        if (now - stateAt < GLOBE_REFRESH && sameState(lastState, next)) return true;
        if (lastState && lastState[15]===next[15] && lastState[13]===next[13] &&
            lastState[12]===next[12] && lastState[11]===next[11] && lastState[14]===next[14]) {
          const a=new DataView(lastState.buffer), b=new DataView(next.buffer);
          const moved=Math.max(Math.abs(a.getInt32(3,true)-b.getInt32(3,true)),
            Math.abs(a.getInt32(7,true)-b.getInt32(7,true)));
          const interval=next[15]&PF.COMBAT ? 0 : !earthRows.size ? 500 : next[12]>60 ? 95 : 190;
          if (now-stateAt<interval && moved<1500) return true;
        }
        lastState = next; stateAt = now;
      }
      ws.send(buf);
      return true;
    },
    /** Rewards are numbered and repeated until they are confirmed: true for one this game has not had yet. */
    fresh(m) {
      if (!m.pay || !(m.r > 0)) return true;             // other messages have an r of their own (a ride, a turn, a row)
      if (m.r <= paid) return false;
      paid = m.r; if (seat) writeSeat({ ...seat, paid });
      return true;
    },
    leave() { writeSeat(null); if (ws && ws.readyState === 1 && link.status === 'on') { try { ws.send('{"t":"leave"}'); } catch { /* closing anyway */ } } shut(); hello = seat = null; set('off'); },
    retrySeat() { if (link.status === 'lost' && !ws && hello?.t === 'back') dial(); },
    /** Test hook: cut the line the way a bad network does. */
    drop() { if (ws) ws.close(3999, 'test'); },
  };
  function set(status, text) { link.status = status; on.state(status, text || ''); }
  function clearTimers() {
    clearTimeout(retryT); clearTimeout(pingT); clearTimeout(deadline);
    clearTimeout(fallback); clearTimeout(probe);
  }
  function shut(code = 1000) {
    clearTimers();
    if (ws) { const w = ws; ws = null; w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(code); } catch { /* never opened */ } }
  }
  function dial() {
    if (ws || !hello) return;
    clearTimeout(retryT);
    if (!lostAt || link.status !== 'lost') set(lostAt ? 'lost' : 'connecting');
    let w;
    try { w = new WebSocket(socketUrl()); } catch { ended(1006); return; }
    ws = w; w.binaryType = 'arraybuffer';
    // The browser can queue the upgrade behind the initial game downloads.
    // Give the challenge its own window once the socket actually opens.
    const expire = () => { if (ws === w && link.status !== 'on') { shut(3002); ended(1006); } };
    deadline = setTimeout(expire, 15000);
    let sent = false;
    const greet = proof => {
      if (sent || ws !== w || w.readyState !== 1) return;
      sent = true; clearTimeout(fallback);
      w.send(JSON.stringify({ v:PROTOCOL, ...hello, earthDelta:1, proof, ...(hello.t === 'back' ? { r: paid } : {}) }));
    };
    w.onopen = () => {
      if (ws !== w) return;
      clearTimeout(deadline);
      deadline = setTimeout(expire, 12000);
      fallback = setTimeout(greet, 1800);
    };
    w.onerror = () => {};
    w.onclose = (e) => { if (ws === w) { ws = null; ended(e.code, e.reason); } };
    w.onmessage = (e) => {
      if (ws !== w) return;
      received++; heardAt = performance.now();
      if (typeof e.data !== 'string') {
        const s=decodeSnapshot(e.data);
        if (!s) return;
        if (s.globe) {
          if (!s.delta) earthRows.clear();
          for (const row of s.players) earthRows.set(row.slot,row);
          // placeVisitor converts to local coordinates in place.
          s.players=Array.from(earthRows.values(),row=>({...row}));
        }
        clock(s.time,0); pace.note(link.now()-s.time,heardAt); on.snapshot(s);
        return;
      }
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'challenge') { if (!sent) guestProof(m.nonce).then(greet, () => greet()); return; }
      if (m.t === 'welcome') {
        if (link.status === 'on') return;
        clearTimeout(deadline);
        lastState = null; earthRows.clear();
        if (hello.t !== 'back') paid = 0;
        seat = { room: m.room, seat: m.seat, globe: !!m.globe, channel: m.channel }; writeSeat({ ...seat, paid });
        hello = { t: 'back', room: m.room, seat: m.seat, globe: !!m.globe };
        link.welcomeCount++;
        link.gladeEnabled=m.glade===true;link.glade=null;
        link.room = m.room; link.you = m.you; link.lock = !!m.lock; link.shut = !!m.shut;
        haveOffset = exact = false; trips = []; pace.reset(); clock(m.now, 0);
        try {
          set('on');
          if (ws !== w || link.status !== 'on') return;
          on.welcome(m);
        } catch (error) {
          // The join deadline is gone and no heartbeat is running yet. Give
          // back control locally and retry this seat with the existing backoff.
          exception(error, 'welcome');
          console.error('[net] Could not finish joining the room', error);
          if (ws === w) { shut(3002); ended(1006); }
          return;
        }
        if (ws !== w || link.status !== 'on') return; // switched worlds while processing welcome
        tries = 0; lostAt = 0;
        beats = 0; beatAt = performance.now(); beat();
      } else if(m.t==='glade'&&link.gladeEnabled)link.glade=m;
      else if (m.t === 'pong') pong(m);
      else if (m.t === 'door') {
        // the room got a new code or its door was closed: keep the seat under the new code so a lost line still finds its way back
        const before = link.room; link.shut = !!m.shut;
        if (typeof m.room === 'string' && m.room !== link.room) { link.room = m.room; if (seat) { seat = { ...seat, room: m.room }; writeSeat({ ...seat, paid }); } if (hello) hello = { ...hello, room: m.room }; }
        on.message({ ...m, was: before });
      } else if (m.t === 'no' && link.status !== 'on') {
        if (lostAt && (m.code === 'rate' || m.code === 'busy')) { shut(3002); ended(1013); return; }     // the seat is still ours: try again a little later
        shut(); if (['seat', 'room', 'taken', 'barred'].includes(m.code)) writeSeat(null); refused(m);
      } else on.message(m);
    };
  }
  /** Ask for the time, confirm rewards, and notice a line that has gone dead without a word (another Wi-Fi, a laptop waking up). */
  function beat() {
    clearTimeout(pingT);
    const now = performance.now(), wait = beats++ < 5 ? 1000 : BEAT;
    if (now - beatAt > 2 * BEAT) heardAt = now;              // this page itself was asleep: listen first
    else if (now - heardAt > DEAD) { shut(3002); ended(1006); return; }
    beatAt = now;
    link.send({ t: 'ping', c: now, r: paid });
    pingT = setTimeout(beat, wait);
  }
  function pong(m) {
    rtt = performance.now() - m.c; trips.push(rtt); if (trips.length > 8) trips.shift();
    if (rtt > Math.min(...trips) * 1.25 + 10) return;        // it was held up somewhere: it says little about the time
    const o = m.now + rtt / 2 - performance.now();
    offset = exact ? offset + (o - offset) * 0.3 : o; exact = true;
  }
  /** Follow the room clock: a snapshot can never come from the future. How much earlier it was sent, a pong tells. */
  function clock(t) { const o = t - performance.now(); if (!haveOffset || o > offset) { offset = o; haveOffset = true; } }
  function refused(m) {
    const was = lostAt > 0, room = hello && hello.room || '';
    hello = seat = null;
    set('off');
    on.closed(!was ? m.m || 'The server said no.' : m.code === 'seat' ? 'Your place in room ' + room + ' was given up, but the room is still open. Join it again.'
      : m.code === 'room' ? 'The room has closed. You are back in your own world.' : m.m || 'The server said no.', m.code, room);
  }
  function over(text, code) { writeSeat(null); shut(); hello = seat = null; set('off'); on.closed(text, code); }
  function ended(code, reason) {
    // shut() has already detached previous sockets. A refusal on an old
    // connection must never suppress close handling on a new one.
    clearTimers();
    // leave() detaches its own socket. Only the server's explicit farewell
    // means leave here. A proxy can close normally while the seat is still ours.
    if (code === 1000 && reason === 'Goodbye') { over('You left the room.', 'left'); return; }
    if (code === 4001) { over('This seat was opened in another window.', 'other'); return; }
    if (code === 4002) { over('You were sent out of this room. You are back in your own world.', 'removed'); return; }
    if (code === 4003) { over('The room closed your connection. You are back in your own world.', 'removed'); return; }
    if (code === 4004) { over('Nobody played in the room for a long time, so it closed. You are back in your own world.'); return; }
    if (!hello || hello.t !== 'back') { over('No game server answers here. You can keep playing on your own.', 'unreachable'); return; }
    if (!lostAt) lostAt = performance.now();
    if (performance.now() - lostAt > NET.SEAT_HOLD_MS) { over('The connection did not come back. You are back in your own world.', 'lost'); return; }
    retryT = setTimeout(dial, RETRY[Math.min(tries++, RETRY.length - 1)] * (0.8 + Math.random() * 0.5));   // not everybody at the same moment
    if (link.status !== 'lost') set('lost');
  }
  // Mobile Safari can resume with an OPEN socket whose network disappeared
  // while the page was suspended. Probe the current connection before
  // reclaiming the seat, and leave a healthy or superseded socket alone.
  const wake = () => {
    if (document.hidden) return;
    if (link.status === 'lost' && !ws) { tries = 0; dial(); return; }
    if (link.status !== 'on' || !ws) return;
    // beat() adjusts its clock on resume. Only a received frame proves life.
    const current = ws, before = received;
    clearTimeout(probe);
    link.send({ t: 'ping', c: performance.now(), r: paid });
    probe = setTimeout(() => {
      if (ws !== current || document.hidden || link.status !== 'on' || received !== before) return;
      shut(3002); ended(1006);
    }, 4000);
  };
  window.addEventListener('offline', () => {
    // A WebSocket can look OPEN for many seconds after the network drops.
    // Let an already-closing socket deliver its actual close code instead.
    if (!ws || ws.readyState > 1) return;
    shut(3002);
    ended(1006);
  });
  window.addEventListener('online', wake);
  window.addEventListener('pageshow', wake);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  return link;
}
