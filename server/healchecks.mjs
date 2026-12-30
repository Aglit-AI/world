// World server — healchecks.mjs: the part of check.mjs that is about healing (server/heals.mjs). It asks the running server for too much,
// from too far, too often, and for things that do not exist, and reads what the other players are told.
import { POTIONS, SKILL_HEALS } from '../src/worlds/dwamptopia/equipment/potions/list.js';
import { PLAYER_STATES } from '../src/net/protocol.js';

export async function healing({ Bot, hero, hub, check, wait, until }) {
  const all = [hero('sorrel'), hero('niv'), hero('maren')], M = 3;
  const a = new Bot('Ada', { prof: all, hp: 0.3 }), b = new Bot('Bo', { prof: all, hp: 0.4 }), c = new Bot('Cy', { prof: all, hp: 0.4 });
  const at = { x: -18, z: 312 }, first = await a.enter({ t: 'make' }); await b.enter({ t: 'join', room: first.room }); await c.enter({ t: 'join', room: first.room });
  const seat = (q) => hub.rooms.get(first.room).players[q.me], fresh = (...l) => { for (const q of l) { const p = seat(q); p.potionRest = undefined; p.mends = []; } for (const q of [a, b, c]) q.log.length = 0; hub.rooms.get(first.room).mends = []; };
  const near = (v, w) => Math.abs(v - w) < 0.012, share = (q, m) => { const r = m && m.l.find((e) => e[0] === q.me); return r ? r[1] : 0; };
  const heals = (q, f = () => true) => q.log.filter((m) => m.t === 'heal' && f(m)), use = (q, id, o) => q.send({ t: 'heal', id, ...o });
  a.put(at.x, at.z); b.put(at.x + 3, at.z); c.put(at.x + 30, at.z); await wait(250);

  fresh(a); use(a, 'dewpetal', { frac: 5, n: 99999, l: [[a.me, 1]], p: b.me });
  const one = await until(() => b.got('heal'));
  check('a draught heals its own share, whatever amount or player the message names', one && one.p === a.me && one.l.length === 1 && near(share(a, one), POTIONS.dewpetal.frac), one && JSON.stringify(one.l));
  use(a, 'dewpetal'); use(a, 'slowbell'); await wait(150);
  check('a second one at once is refused, a cordial of the same kind too', heals(b).length === 1 && a.log.filter((m) => m.t === 'healno' && m.code === 'rest' && m.left > 10).length === 2);
  use(a, 'coalsip'); check('a potion of another kind is not held up by it', await until(() => b.got('heal', (m) => m.id === 'coalsip' && !m.l.length)));

  a.hp = 0.9; await wait(200); fresh(a); use(a, 'dewpetal'); const cap = await until(() => b.got('heal'));
  check('nobody is healed above full health', cap && share(a, cap) > 0.08 && share(a, cap) <= 0.105, cap && String(share(a, cap)));
  a.hp = 1; await wait(200); fresh(a); use(a, 'dewpetal'); check('at full health it stays in the satchel', await until(() => a.got('healno', (m) => m.code === 'full')) && !b.got('heal'));

  a.hp = 0.3; await wait(200); fresh(a); use(a, 'petalflask', { x: at.x + 60, z: at.z }); await wait(150);
  check('a flask cannot be thrown too far', a.got('healno', (m) => m.code === 'far') && !b.got('heal'));
  fresh(a); use(a, 'petalflask', { x: at.x + 2, z: at.z, radius: 500, frac: 1 }); const pop = await until(() => b.got('heal', (m) => m.on));
  check('it heals the friends in its circle, not the one 30 m away', pop && near(share(b, pop), POTIONS.petalflask.frac) && near(share(a, pop), POTIONS.petalflask.frac) && !share(c, pop), pop && JSON.stringify(pop.l));

  fresh(a, b, c); a.hp = b.hp = c.hp = 0.2; a.hero = M; await wait(250); a.act('skill', M); const ward = await until(() => b.got('heal', (m) => m.id === 'skill')), s = SKILL_HEALS.maren;
  check('Maren\'s ward heals her, her waiting heroes and the friend beside her only', ward && near(share(a, ward), s.skill.frac) && ward.l.find((r) => r[0] === a.me)[2] === s.skill.frac && near(share(b, ward), s.skill.frac) && !share(c, ward), ward && JSON.stringify(ward.l));
  const n0 = heals(b, (m) => m.id === 'skill').length; a.act('skill', M); await wait(500); check('cast again at once it heals nobody', heals(b, (m) => m.id === 'skill').length === n0);
  a.act('ult', M); await wait(1350); b.put(at.x + 25, at.z); await wait(1100); const g = heals(a, (m) => m.id === 'ult');
  check('her garden heals who stands in it and stops when they walk out', g.length >= 2 && near(share(b, g[0]), s.ult.frac) && !share(b, g.at(-1)) && near(share(a, g.at(-1)), s.ult.frac), g.length + ' parts');
  a.hero = 0; b.put(at.x + 3, at.z); await wait(150);

  fresh(a, b); use(b, 'slowbell'); await until(() => heals(a, (m) => m.on).length >= 2, 2600); const sip = heals(a, (m) => m.on);
  check('a cordial heals a little every second', sip.length >= 2 && sip.every((m) => near(share(b, m), POTIONS.slowbell.frac)) && sip[1].n === sip[0].n - 1);
  b.hp = 0; b.state = PLAYER_STATES.indexOf('dead'); await wait(200); const k = heals(a, (m) => m.on).length; use(b, 'larkwater'); await wait(1150);
  check('the fallen drink nothing and are not healed', heals(a, (m) => m.on).length === k && b.got('healno', (m) => m.code === 'down'));

  const t0 = hub.troubles.get('potion') || 0; use(c, 'elixir_of_everything'); use(c, '__proto__'); use(c, 7); use(c, 'petalflask', { x: 'here', z: null }); await wait(150);
  check('unknown potions and broken aims are refused and counted', (hub.troubles.get('potion') || 0) === t0 + 3 && hub.troubles.get('potion aim') >= 1 && !a.got('heal', (m) => m.p === c.me) && c.ws.readyState === 1);
  for (const q of [a, b, c]) q.bye(); await until(() => !hub.rooms.has(first.room));
}
