// World server — healer.mjs
// "Heal us" at Jichen's place in a shared world (src/worlds/dwamptopia/settlements/healer/). A client only asks; whether anybody is healed is decided here, from
// where the server saw them, how long ago they asked, and whether they are in a fight. Loaded by rooms.mjs.
//
// Client says:  jichen {}                 please. Any field is ignored: there is nothing to name.
// Server says:  jichen {p, l}             p asked; l: the slots whose whole party is full again, up and free of harmful effects
//               jichen {no, left?}        'rest' (seconds left), 'fight', 'far', 'down'
import { NET, PF } from '../src/net/protocol.js';
import { HEAL_US, JICHEN } from '../src/worlds/dwamptopia/settlements/healer/who.js';
import { DUEL } from '../src/worlds/dwamptopia/battles/duel/rules.js';
import { mendAll } from './heals.mjs';

const SLACK = 350;                  // ms forgiven: messages bunch up on a slow line
const near = (q) => Math.hypot(q.x - JICHEN.x, q.z - JICHEN.z) <= HEAL_US.REACH;
/** The game's own word about a fight, or what the server saw itself: a move just made, or a blow between players. */
const fights = (q, now) => !!(q.flags & PF.COMBAT) || now - (q.lastAct || -1e9) < HEAL_US.CALM * 1000 || now - (q.foughtT || -1e9) < DUEL.HOLD * 1000;
const up = (q) => q.here && !q.gone && !q.dead && !q.away && q.hp > 0;

export function addHealer(SAY, groundAt) {
  let y = null;
  SAY.jichen = (link, p, room, m, now) => {
    if (y === null) y = groundAt(JICHEN.x, JICHEN.z);
    const no = (code, left) => link.send({ t: 'jichen', no: code, ...(left ? { left: Math.round(left / 100) / 10 } : {}) }), left = (p.jichenT || -1e9) + HEAL_US.WAIT * 1000 - now;
    if (left > SLACK) { link.trouble(0.2, 'healer rest'); return no('rest', left); }
    if (!up(p) || (room.town && room.town.t && room.town.t.down(JICHEN.id, now))) return no('down');
    if (!near(p) || Math.abs(p.y - y) > HEAL_US.UP) { link.trouble(0.5, 'healer range'); return no('far'); }
    if (fights(p, now)) return no('fight');
    p.jichenT = now;
    const l = [...room.present()].filter((q) => up(q) && near(q) && Math.abs(q.y - y) <= HEAL_US.UP && !fights(q, now)); for (const q of l) mendAll(q, now);
    const s = JSON.stringify({ t: 'jichen', p: p.slot, l: l.map((q) => q.slot) });
    for (const q of room.present()) if (q === p || Math.hypot(q.x - JICHEN.x, q.z - JICHEN.z) <= NET.SEE_PLAYER) q.link.raw(s);
    return undefined;
  };
}
