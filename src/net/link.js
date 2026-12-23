// =============================================================================
// Aglit World — net/link.js
// One seat in one room: the socket, the greeting, reconnecting to the same seat, the room clock. No game code in here.
// =============================================================================
import { PROTOCOL, NET, decodeSnapshot } from './protocol.js';

const KEY = 'aglit-world.seat', RETRY = [500, 1000, 2000, 4000, 6000, 8000, 10000];
const store = () => { try { return window.sessionStorage; } catch { return null; } };
const readSeat = () => { try { const v = JSON.parse(store().getItem(KEY)); return v && v.room && v.seat ? v : null; } catch { return null; } };
const writeSeat = (v) => { try { if (v) store().setItem(KEY, JSON.stringify(v)); else store().removeItem(KEY); } catch { /* private window: reconnecting after a reload will not work */ } };

/** on: { state(status, text), welcome(m), message(m), snapshot(s), closed(text) } */
export function createLink(on) {
  let ws = null, hello = null, lostAt = 0, tries = 0, retryT = 0, pingT = 0, seat = null, quiet = false;
  let offset = 0, haveOffset = false, rtt = 0;
  const link = {
    status: 'off',            // off | connecting | on | lost
    room: '', you: -1,
    get rtt() { return rtt; },
    get buffered() { return ws ? ws.bufferedAmount : 0; },
    /** Room clock, in ms, as the snapshots count it. */
    now() { return performance.now() + offset; },
    kept: readSeat,
    open(message) { shut(); hello = message; tries = 0; lostAt = 0; dial(); },
    back(kept, me) { shut(); seat = kept; hello = { t: 'back', room: kept.room, seat: kept.seat, prof: me.prof, open: me.open }; lostAt = performance.now(); tries = 0; dial(); },
    send(m) { if (link.status === 'on' && ws && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; },
    raw(buf) { if (link.status === 'on' && ws && ws.readyState === 1 && ws.bufferedAmount < 65536) { ws.send(buf); return true; } return false; },
    leave() { writeSeat(null); if (ws && ws.readyState === 1 && link.status === 'on') { try { ws.send('{"t":"leave"}'); } catch { /* closing anyway */ } } shut(); set('off'); },
    /** Test hook: cut the line the way a bad network does. */
    drop() { if (ws) ws.close(3999, 'test'); },
  };
  function set(status, text) { link.status = status; on.state(status, text || ''); }
  function shut() {
    clearTimeout(retryT); clearInterval(pingT);
    if (ws) { const w = ws; ws = null; w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(1000); } catch { /* never opened */ } }
  }
  function dial() {
    clearTimeout(retryT);
    if (link.status !== 'lost') set(lostAt ? 'lost' : 'connecting');
    const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + NET.PATH;
    let w;
    try { w = new WebSocket(url); } catch { over('This page cannot reach a game server.'); return; }
    ws = w; w.binaryType = 'arraybuffer';
    const slow = setTimeout(() => { if (ws === w && link.status !== 'on') { w.onclose = null; try { w.close(); } catch { /* ignore */ } ended(1006); } }, 9000);
    w.onopen = () => { quiet = false; w.send(JSON.stringify({ v: PROTOCOL, ...hello })); };
    w.onerror = () => {};
    w.onclose = (e) => { clearTimeout(slow); if (ws === w) { ws = null; ended(e.code); } };
    w.onmessage = (e) => {
      if (ws !== w) return;
      if (typeof e.data !== 'string') { const s = decodeSnapshot(e.data); if (s) { clock(s.time, 0); on.snapshot(s); } return; }
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'welcome') {
        clearTimeout(slow);
        seat = { room: m.room, seat: m.seat }; writeSeat(seat);
        hello = { t: 'back', room: m.room, seat: m.seat };
        link.room = m.room; link.you = m.you; tries = 0; lostAt = 0; haveOffset = false; clock(m.now, 0);
        set('on'); on.welcome(m);
        clearInterval(pingT); ping(); pingT = setInterval(ping, 4000);
      } else if (m.t === 'pong') { rtt = performance.now() - m.c; clock(m.now, rtt / 2, true); }
      else if (m.t === 'no' && link.status !== 'on') { clearTimeout(slow); quiet = true; shut(); if (m.code === 'seat' || m.code === 'room') writeSeat(null); refused(m); }
      else on.message(m);
    };
  }
  const ping = () => link.send({ t: 'ping', c: performance.now() });
  /** Follow the room clock gently: snapshots come late by the trip time, a pong says how much. */
  function clock(t, trip, exact) {
    const o = t + trip - performance.now();
    if (!haveOffset) { offset = o; haveOffset = true; return; }
    if (exact) offset += (o - offset) * 0.3; else if (o > offset) offset = o;     // a snapshot can never come from the future
  }
  function refused(m) { const was = lostAt > 0; set('off'); on.closed(was && (m.code === 'seat' || m.code === 'room') ? 'The room has closed. You are back in your own world.' : m.m || 'The server said no.', m.code); }
  function over(text) { writeSeat(null); shut(); set('off'); on.closed(text); }
  function ended(code) {
    clearInterval(pingT);
    if (quiet) return;
    if (code === 1000) { over('You left the room.'); return; }
    if (code === 4001) { over('This seat was opened in another window.'); return; }
    if (code === 4003) { over('The room closed your connection. You are back in your own world.'); return; }
    if (!hello || hello.t !== 'back') { over('No game server answers here. You can keep playing on your own.'); return; }
    if (!lostAt) lostAt = performance.now();
    if (performance.now() - lostAt > NET.SEAT_HOLD_MS) { over('The connection did not come back. You are back in your own world.'); return; }
    set('lost');
    retryT = setTimeout(dial, RETRY[Math.min(tries++, RETRY.length - 1)]);
  }
  return link;
}
