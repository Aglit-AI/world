// World server — healerchecks.mjs: the part of check.mjs that is about "Heal us" (server/healer.mjs). It asks from too far away, too
// often, in a fight, while lying down and with made-up fields, and reads who is told that they are healed.
import { PF, PLAYER_STATES } from '../src/net/protocol.js';
import { HEAL_US, JICHEN } from '../src/worlds/dwamptopia/settlements/healer/who.js';

export async function healerChecks({ Bot, hero, hub, check, wait, until }) {
  const all = [hero('sorrel'), hero('niv')], a = new Bot('Ada', { prof: all, hp: 0.2 }), b = new Bot('Bo', { prof: all, hp: 0.3 }), c = new Bot('Cy', { prof: all, hp: 0.3 });
  const first = await a.enter({ t: 'make' }); await b.enter({ t: 'join', room: first.room }); await c.enter({ t: 'join', room: first.room });
  const seat = (q) => hub.rooms.get(first.room).players[q.me], X = JICHEN.x, Z = JICHEN.z;
  const fresh = () => { for (const q of [a, b, c]) { const p = seat(q); p.jichenT = undefined; p.lastAct = p.foughtT = -1e9; p.mends = []; p.link.heat = 0; q.log.length = 0; } };
  const ask = (q, more) => q.send({ t: 'jichen', ...more }), healed = (q) => q.got('jichen', (m) => m.l), no = (q, code) => until(() => q.got('jichen', (m) => m.no === code), 1200);
  a.put(X + 2, Z); b.put(X - 2, Z + 1); c.put(X + 30, Z); await wait(300);

  fresh(); ask(a, { l: [c.me], p: c.me, share: 99, wait: 0 }); const one = await until(() => healed(b));
  check('who asks and the friend beside them are healed, nobody further away, whatever the message names', one && one.p === a.me && one.l.length === 2 && one.l.includes(a.me) && one.l.includes(b.me), one && JSON.stringify(one));
  const m = seat(a).mends; check('the server counts what it gave, so a potion right after gives nothing more', m && m.length === 1 && Math.abs(m[0].f - 0.8) < 0.02, m && JSON.stringify(m));
  b.log.length = a.log.length = 0; for (let i = 0; i < 5; i++) ask(a, { left: 0 }); const rest = await no(a, 'rest'); await wait(150);
  check('asking again is refused with the time that is left', rest && rest.left > HEAL_US.WAIT - 3 && rest.left <= HEAL_US.WAIT && !healed(b), rest && JSON.stringify(rest));
  ask(b); check('the friend\'s own wait has not begun', await until(() => healed(b)));
  fresh(); ask(c, { x: X, z: Z }); check('from 30 m away nobody is healed', await no(c, 'far') && !healed(a));
  fresh(); a.flags = PF.GROUNDED | PF.COMBAT; await wait(200); ask(a); check('not in a fight', await no(a, 'fight') && !healed(b)); a.flags = PF.GROUNDED; await wait(200);
  fresh(); a.act('normal', 0); await wait(60); ask(a); check('a game that hides its fight is seen by its own blows', await no(a, 'fight') && !healed(b));
  fresh(); seat(b).lastAct = 1e15; ask(a); const alone = await until(() => healed(a)); check('a friend who is fighting is left out', alone && alone.l.length === 1 && alone.l[0] === a.me, alone && JSON.stringify(alone));
  fresh(); const t = hub.rooms.get(first.room).town.t, was = t.down; let asked = null; t.down = (id, now) => { asked = [id, now]; return id === JICHEN.id && now > 0; };
  ask(a); check('nor while Jichen is down', await no(a, 'down') && asked[0] === JICHEN.id && asked[1] > 0 && !healed(b)); t.down = was;
  fresh(); a.hp = 0; a.state = PLAYER_STATES.indexOf('dead'); await wait(250); ask(a); check('who lies on the ground cannot ask', await no(a, 'down') && !healed(b));
  for (const q of [a, b, c]) q.bye(); await until(() => !hub.rooms.has(first.room));
}
