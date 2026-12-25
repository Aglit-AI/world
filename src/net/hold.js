// =============================================================================
// Aglitica: net/hold.js
// Loading after a reload can take longer than the server holds a seat.
// Keep the seat until gameplay starts, then release this temporary socket
// even when the player chooses another map or channel.
// =============================================================================
import { PROTOCOL, PF, encodeState, cleanCode } from './protocol.js';
import { readSeat, socketUrl } from './link.js';

const BEAT = 5000, LONGEST = 600000, AGAIN = 4000;
// this file loads early at boot, so it also starts keeping a copy of the journey on the server (net/keep.js); play never waits for it
if (typeof window !== 'undefined') import('./keep.js').then((k) => k.start()).catch(() => {});
let released = false, stop;
export function releaseHold() {
  released = true;
  stop?.();
}
export function hold(tries = 6) {
  if (released || stop) return;
  const kept = readSeat(), asked = cleanCode(new URLSearchParams(location.search).get('room') || '');
  if (!kept || (asked && asked !== kept.room)) return;
  let ws, beat = 0, seq = 0;
  try { ws = new WebSocket(socketUrl()); } catch { return; }
  // A non-normal close preserves the server seat for the gameplay handshake.
  const close = () => { if (ws.readyState < 2) ws.close(3001); };
  stop = close;
  const end = setTimeout(close, LONGEST);
  ws.binaryType = 'arraybuffer';
  ws.onopen = () => ws.send(JSON.stringify({ t: 'back', v: PROTOCOL, room: kept.room, seat: kept.seat, globe: !!kept.globe, hold: 1 }));   // no reward is confirmed here: they come again
  ws.onmessage = (e) => {
    if (typeof e.data !== 'string') return;
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === 'no') { ws.close(3001); if (m.code === 'taken' && tries > 1) setTimeout(() => { if (window.__game && /^(boot|title)$/.test(window.__game.mode)) hold(tries - 1); }, AGAIN); }   // the old line is not gone yet, or a copied tab still plays there
    if (m.t !== 'welcome' || beat) return;
    const [x, y, z] = m.at, me = m.players.find((p) => p.p === m.you) || {};
    const say = () => { if (ws.readyState === 1) ws.send(encodeState({ seq: ++seq, x, y, z, yaw: 0, speed: 0, state: 0, hero: me.h || 0, flags: PF.AWAY | PF.GROUNDED, hp: 1, enemies: [] })); };
    say(); beat = setInterval(say, BEAT);
  };
  ws.onclose = () => { if (stop === close) stop = null; clearInterval(beat); clearTimeout(end); };
}
