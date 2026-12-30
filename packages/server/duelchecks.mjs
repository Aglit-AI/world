// World server — duelchecks.mjs: the part of check.mjs that is about friendly fire (server/duel.mjs). It tries to hurt people who did
// not agree, in places that are safe, from too far, too often, without a move, and with amounts of its own.
import { AREAS, HERO_IDS } from '#game/worlds/dwamptopia/content/data.js';
import { PF, PLAYER_STATES } from '#game/net/protocol.js';
import { BOUT, DUEL } from '#game/worlds/dwamptopia/battles/duel/rules.js';
import { MOVES } from './duel.mjs';

export async function duelling({ Bot, hero, hub, check, wait, until }) {
  const all = [hero('sorrel'), hero('niv')], a = new Bot('Ada', { prof: all }), b = new Bot('Bo', { prof: all }), c = new Bot('Cy', { prof: all });
  const first = await a.enter({ t: 'make' }); await b.enter({ t: 'join', room: first.room });
  const room = () => hub.rooms.get(first.room), seat = (q) => room().players[q.me], v = AREAS.find((r) => r.id === DUEL.VILLAGE);
  const X = 92, Z = 230, jump = (q, x, z) => { q.put(x, z); }, calm = () => { for (const q of [a, b]) { const p = seat(q); p.calmT = 0; p.satNow = -1e9; } };
  const clear = () => { a.log.length = b.log.length = 0; for (const q of [a, b]) { const p = seat(q); p.link.heat = 0; p.flow = new Map(); p.hurtT = p.turnT = -1e9; p.bout = null; p.taking = []; p.guards = null; p.used.forEach((u) => { for (const k in u) delete u[k]; }); p.acts.v = p.acts.burst; } };
  const swing = (n = 0, more = {}, k = 'normal', h = 0) => { a.act(k, h); a.send({ t: 'blow', p: b.me, k, h, i: 0, n, ...more }); };
  const none = async (why) => { await wait(180); return !b.got('blow'); }, bad = (w) => hub.troubles.get(w) || 0;
  const set = (q, on) => { seat(q).ffT = -1e9; q.send({ t: 'ff', on }); };
  jump(a, X, Z); jump(b, X + 2, Z); await wait(250); calm(); clear();

  swing(); check('off for everybody at first: nobody is hurt', await none());
  set(a, 1); const told = await until(() => b.got('ff', (m) => m.p === a.me && m.on === 1));
  check('everybody is told who has it on, and that it counts a little later', told && told.in > DUEL.ARM - 0.5, told && JSON.stringify(told));
  await c.enter({ t: 'join', room: first.room }); const card = c.got('welcome').players.find((q) => q.p === a.me); check('who joins later sees the mark as well', card && card.d === 1 && !c.got('welcome').players.find((q) => q.p === b.me).d); c.bye();
  seat(a).ffAt = 1; clear(); swing(); check('one side alone hurts nobody', await none());
  set(b, 1); await until(() => a.got('ff', (m) => m.p === b.me)); clear(); swing(); check('nor before the few seconds are over', await none());
  seat(b).ffAt = 1; clear(); swing(0, { f: 1, dmg: 99999, amount: 1e9 }); const hit = await until(() => b.got('blow')), f = MOVES[0].normal[0].hits[0].f;
  check('both on: the blow lands, with the server\'s amount and not the one in the message', hit && hit.p === a.me && Math.abs(hit.f - f) < 1e-3 && f <= DUEL.MOST.normal, hit && JSON.stringify(hit));
  b.send({ t: 'took', n: hit ? hit.n : 0, r: 0 }); const back = await until(() => a.got('struck')); check('the other player is told how it ended', back && back.q === b.me && back.r === 0 && Math.abs(back.f - f) < 1e-3);
  b.log.length = 0; a.log.length = 0; b.send({ t: 'took', n: hit ? hit.n : 0, r: 2 }); await wait(120); check('only once', !a.got('struck'));

  const t0 = bad('blow rate'); seat(b).hurtT = -1e9; a.send({ t: 'blow', p: b.me, k: 'normal', h: 0, i: 0, n: 0 }); check('the same blow does not count twice', await none() && bad('blow rate') > t0);
  clear(); const t1 = bad('blow unannounced'); seat(a).did = null; a.send({ t: 'blow', p: b.me, k: 'ult', h: 0, i: 0, n: 0 }); check('a blow without its move does nothing', await none() && bad('blow unannounced') > t1);
  clear(); for (let i = 0; i < 12; i++) { seat(a).did = null; seat(a).acts.v = 5; seat(a).used[0] = Object.create(null); seat(b).hurtT = -1e9; swing(0, {}, 'ult'); await wait(25); }
  const sum = b.log.filter((m) => m.t === 'blow').reduce((n, m) => n + m.f, 0); check('however fast, one player takes only so much', sum > 0.2 && sum <= DUEL.STORE + DUEL.FLOW * 1.2, sum.toFixed(2));
  check('no move fells anybody at once', HERO_IDS.every((_, h) => Object.values(MOVES[h]).flat().every((m) => m.hits.every((x) => !x || x.f <= 0.25) && (!m.area || m.area.f <= 0.25))));

  // a borrowed weapon: its reach counts, not the hero's own
  const sheet = seat(a).prof.heroes[0], own = sheet.type; jump(b, X + 14, Z); await wait(200); calm(); clear(); swing(); const short = await none();
  sheet.type = 'bow'; clear(); swing(); check('with a bow in hand the same hero reaches 14 m, with a sword not', short && await until(() => b.got('blow'), 600)); sheet.type = own;
  jump(b, X + 2, Z); await wait(200); calm();
  // the server's own count
  const again = () => { const p = seat(a), q = seat(b); p.did = null; p.used[0] = Object.create(null); p.acts.v = 5; q.hurtT = q.turnT = -1e9; q.flow = new Map(); };
  const left = () => seat(b).bout && seat(b).bout.left[0];
  clear(); swing(0, {}, 'ult'); await until(() => b.got('blow')); await wait(900); check('a blow nobody answers stands', a.got('struck', (m) => m.r === 0) && Math.abs(left() - (1 - MOVES[0].ult[0].hits[0].f)) < 1e-3, String(left()));
  b.hp = 1; await wait(150); again(); b.log.length = 0; swing(0, {}, 'ult'); const g1 = await until(() => b.got('blow')); b.send({ t: 'took', n: g1.n, r: 2 }); const lie = await until(() => b.got('struck'));
  check('"parried" without a press: it stands all the same', lie && lie.r === 0 && lie.l < 0.6, lie && JSON.stringify(lie));
  again(); b.log.length = 0; swing(0, {}, 'ult'); const g2 = await until(() => b.got('blow')); b.send({ t: 'took', n: g2.n, r: 1 }); const lie2 = await until(() => b.got('struck'));
  check('"dodged" without a dash too, and a report of full health changes nothing', lie2 && lie2.r === 0 && lie2.l < lie.l, lie2 && JSON.stringify(lie2));
  b.send({ t: 'heal', id: 'dewpetal' }); await until(() => b.got('heal')); check('a heal the server gave counts', left() > lie2.l + 0.3, String(left()));
  again(); b.log.length = 0; b.send({ t: 'guard', k: 0 }); swing(0, {}, 'ult'); const g3 = await until(() => b.got('blow')), l3 = left(); b.send({ t: 'took', n: g3.n, r: 2 }); const real = await until(() => b.got('struck'));
  check('a press in time turns the blow', real && real.r === 2 && real.f === 0 && left() === l3);
  again(); b.log.length = 0; b.send({ t: 'guard', k: 1 }); swing(0, {}, 'ult'); const g4 = await until(() => b.got('blow')); b.send({ t: 'took', n: g4.n, r: 1 }); const ran = await until(() => b.got('struck')); check('so does a dash', ran && ran.r === 1 && left() === l3);
  again(); b.log.length = 0; b.send({ t: 'guard', k: 0 }); await wait(BOUT.PARRY + 150); swing(0, {}, 'ult'); const g5 = await until(() => b.got('blow')); b.send({ t: 'took', n: g5.n, r: 2 }); const old = await until(() => b.got('struck')); check('a press long before does not', old && old.r === 0);
  const t6 = bad('guard rate'); seat(b).guards = null; for (let i = 0; i < 9; i++) b.send({ t: 'guard', k: 0 }); await wait(120); check('pressing without end is not believed', bad('guard rate') >= t6 + 3);
  b.hp = 1; b.log.length = 0; for (let i = 0; i < 9 && !b.got('fell'); i++) { again(); swing(0, {}, 'ult'); const w = b.log.length; await until(() => b.log.slice(w).some((m) => m.t === 'blow') || b.got('fell'), 400); const l = b.log.filter((m) => m.t === 'blow').at(-1); if (l) b.send({ t: 'took', n: l.n, r: 0 }); await wait(40); }
  check('a game that ignores its damage still loses the hero', b.got('fell', (m) => m.h === 0 && m.out === 0) && left() === 0 && b.hp === 1);
  again(); b.log.length = 0; swing(); check('and the fallen hero is left alone', await none());
  a.log.length = 0; b.act('normal'); b.send({ t: 'blow', p: a.me, k: 'normal', h: 0, i: 0, n: 0 }); await wait(150); check('and strikes nobody', !a.got('blow'));
  b.hero = 1; await wait(200); for (let i = 0; i < 9 && !b.got('fell'); i++) { again(); const w = b.log.length; swing(0, {}, 'ult'); await until(() => b.log.slice(w).some((m) => m.t === 'blow') || b.got('fell'), 400); const l = b.log.filter((m) => m.t === 'blow').at(-1); if (l) b.send({ t: 'took', n: l.n, r: 0 }); await wait(40); }
  const end = b.got('fell'); check('with the last one the bout is over, nothing is paid', end && end.out === 1 && !seat(b).bout && !seat(a).bout && !seat(a).owed.length && !seat(b).owed.length, end && JSON.stringify(end));
  b.hero = 0; await wait(200); calm(); clear(); swing(); await until(() => b.got('blow'));

  a.log.length = b.log.length = 0; for (const q of [a, b]) seat(q).foughtT = hub.now(); set(a, 0); const stay = await until(() => a.got('ff', (m) => m.p === a.me)); check('off is refused shortly after a blow, for both', stay && stay.on === 1 && stay.left > 5 && !b.got('ff'), stay && JSON.stringify(stay));
  set(b, 0); check('  the one who was hit as well', await until(() => b.got('ff', (m) => m.p === b.me && m.on === 1 && m.left > 0)));

  jump(b, X + 30, Z); await wait(200); calm(); clear(); const t2 = bad('blow range'); swing(); check('too far away: nothing', await none() && bad('blow range') > t2);
  jump(b, X + 2, Z); await wait(200); calm(); b.send({ t: 'tp', why: 'free', x: X + 2, z: Z }); await wait(200); clear(); swing(); check('just after a journey nobody can be hurt', await none());
  calm(); clear(); b.flags = PF.GROUNDED | PF.BUSY; await wait(200); swing(); check('nor with a menu open', await none());
  b.flags = PF.GROUNDED | PF.HOME | PF.AWAY; await wait(200); clear(); swing(); check('nor in their own house', await none());
  b.flags = PF.GROUNDED; a.flags = PF.GROUNDED | PF.BUSY; await wait(200); clear(); swing(); check('nor by somebody who has a menu open themself', await none()); a.flags = PF.GROUNDED;
  b.state = PLAYER_STATES.indexOf('dead'); b.hp = 0; await wait(200); calm(); clear(); swing(); const lying = await none(); b.state = 0; b.hp = 1; await wait(200); clear(); swing(); check('nor on the ground, nor just after getting up', lying && await none());
  calm(); seat(b).satNow = hub.now(); clear(); swing(); check('nor just after joining', await none());
  jump(a, v.x, v.z); jump(b, v.x + 2, v.z); await wait(250); calm(); clear(); swing(); check('nor in the village', await none());
  jump(a, X, Z); jump(b, X + 2, Z); await wait(250); calm(); clear(); swing(); check('back outside it counts again', await until(() => b.got('blow')));

  seat(a).link.heat = 0; const t3 = bad('blow'); for (const m of [{ p: a.me }, { p: 99 }, { k: 'smite' }, { n: 7 }, { h: 77 }]) a.send({ t: 'blow', p: b.me, k: 'normal', h: 0, i: 0, n: 0, ...m }); await wait(150);
  check('moves and players that do not exist are refused and counted', bad('blow') === t3 + 5);
  for (const q of [a, b]) { seat(q).foughtT = -1e9; set(q, 0); } check('later it goes off, and everybody is told', await until(() => a.got('ff', (m) => m.p === b.me && m.on === 0)) && await until(() => b.got('ff', (m) => m.p === a.me && m.on === 0)));
  clear(); calm(); swing(); check('and nobody is hurt any more', await none());
  for (const q of [a, b]) set(q, 1); await wait(150); for (const q of [a, b]) seat(q).ffAt = 1; calm(); clear(); swing(); await until(() => b.got('blow')); const open = !!seat(a).bout; b.bye(); await until(() => a.got('out'));
  a.log.length = 0; set(a, 0); check('when one leaves the bout just ends: no winner, no waiting', open && !seat(a).bout && !seat(a).owed.length && await until(() => a.got('ff', (m) => m.on === 0)) && !a.got('fell'));
  a.bye(); await until(() => !hub.rooms.has(first.room));
}
