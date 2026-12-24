// One great foe, shared with the others in the room (worldboss/referee.js is the server's half). Alone, or without a server, `lead` is
// always true and nothing is sent, so the fight runs exactly as it does in a game played alone.
//   const S = share('wyndlass', { act, hp, poke, fall, fell });
//   S.tick(near)      every frame; near: this hero is close enough to take part
//   S.lead            this game decides what the foe does      S.live   the room keeps its health
//   S.tell(numbers)   the lead: how it stands ([x, z, ...])    S.hit(damage, weak)   S.poke(code, value)   S.rest()
import { G, on, enemyStats } from '../core.js';
import { FOES, PER_FRIEND } from './foes.js';

const all = new Map();
on('net:wb', (m) => { const s = m && all.get(m.f); if (s) s.hear(m); });
const now = () => performance.now();

export function share(id, hear) {
  let seeAt = 0, toldAt = 0, p = -2, heardAt = 0, near = false, owed = 0, owedWeak = 0, owedAt = 0, route = '';
  const net = () => (G.sys.net && G.sys.net.live && G.sys.net.link ? G.sys.net : null);
  const send = (o) => { const n = net(); return !!n && n.link.send({ t: 'wb', f: id, ...o }); };
  const s = {
    id, gone: false, helpers: 0,
    /** The room keeps this foe right now. */
    get live() { return near && !!net() && now() - heardAt < 7000; },
    get lead() { return !s.live || p === net().you; },
    /** In a room, but its answer has not come yet: wait a moment before starting anything. */
    get asking() { return near && !!net() && now() - heardAt >= 7000 && now() - seeAt < 2500 && p === -2; },
    tick(isNear) {
      const n = net();
      if (!isNear || !n) { if (near) { p = -2; heardAt = 0; s.gone = false; } near = false; return; }
      if (!near || now() - seeAt > 2000) { near = true; seeAt = now(); send({ k: 'see' }); }
      if (owed > 0 && now() - owedAt > 90) { send({ k: 'hit', ...(route ? {route} : {}), d: Math.max(1, Math.round(owed)), w: owedWeak > owed / 2 ? 1 : 0 }); owed = owedWeak = 0; }   // quick blows travel together
    },
    /** soon: something new happened, say it now; otherwise a few times a second is enough. */
    tell(a, soon) { if (!s.live || p !== net().you || (!soon && now() - toldAt < 220)) return; toldAt = now(); send({ k: 'act', a: a.map((v) => Math.round(v * 100) / 100) }); },
    hit(d, weak, via = '') { if (!s.live || !(d > 0)) return; if (!owed) { owedAt = now(); route = via; } owed += d; if (weak) owedWeak += d; },
    poke(c, v = 0) { if (s.live) send({ k: 'poke', c, v: Math.round(v) }); },
    rest() { if (s.live && p === net().you) send({ k: 'rest' }); },
    hear(m) {
      if (m.k === 'fall') { s.seed = m.sd || 0; hear.fall(m.n || 1); s.gone = true; return; }
      if (!near) return;
      if (m.k === 'on') {
        const mine = p === (net() || {}).you; heardAt = now(); p = m.p; s.gone = !!m.gone; size(m.max);
        if (!s.gone) { hear.hp(m.hp - owed, m.max, 0, -1, 0); if (m.a && p !== net().you) hear.act(m.a); if (!mine && p === net().you && hear.take) hear.take(); }
      } else if (m.k === 'hp') { size(m.max); hear.hp(m.hp - owed, m.max, m.d, m.by, m.w, m.by === net().you); }
      else if (m.k === 'act') { if (p !== net().you) hear.act(m.a); }
      else if (m.k === 'poke') { if (hear.poke) hear.poke(m.c, m.v, m.by); }
      else if (m.k === 'fell') { s.gone = true; hear.fell(); }
    },
  };
  const one = enemyStats({ hp: FOES[id].hp, atk: 1, def: 1, xp: 0, glint: [0, 0] }, FOES[id].level).maxHp;
  const size = (max) => { s.helpers = Math.max(0, Math.round((max / one - 1) / PER_FRIEND)); };
  all.set(id, s);
  return s;
}
/** In a room only the server says when the foe has fallen: its health on this screen never reaches nothing by itself. */
export function guardHp(e, s) {
  let v = e.hp;
  Object.defineProperty(e, 'hp', { enumerable: true, configurable: true, get: () => v, set: (n) => { v = s.live ? Math.max(1, n) : n; } });
}
export const inReach = (id, x, z) => Math.hypot(x - FOES[id].home.x, z - FOES[id].home.z) < 150;
/** The bar at the top of the screen and the boss song: on while this hero is in the fight, off for everyone else. */
export function bossBar(e, def, on, phase = 0) {
  const b = G.boss;
  if (on) { if (b.active && b.enemy && b.enemy !== e) return; b.active = true; b.enemy = e; b.id = def.id; b.name = def.name; b.title = def.title; b.phase = phase; }
  else if (b.id === def.id) { b.active = false; b.enemy = null; b.id = null; b.name = ''; b.title = ''; b.phase = 0; }
}
export const POKE = { WAKE: 1, PARRY: 2, STAGGER: 3, MIRROR: 8 };    // what one player tells the others' game besides blows; MIRROR + n: the n-th mirror
