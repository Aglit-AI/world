// =============================================================================
// carry/relay.js — who carries what in a shared world (server/rooms.mjs loads it). Pure: no three.js, no DOM.
//   up    cy { a: 'take', k, i, w, s, l? }     I lift thing i of kind k in way w on side s; l: the look of my own slime
//            { a: 'way', w, s }                I hold it another way
//            { a: 'put', x, y, z, r }          I set it down
//            { a: 'toss', x, y, z, vx, vy, vz } I throw it from here; { a: 'land', x, y, z, r }  and there it came to rest
//            { a: 'aim', n }                   I draw back to throw (n 1), or not after all (0)      { a: 'hit', q }  what I threw met player q
//            { a: 'catch', p }                 I catch what p threw
//            { a: 'offer', p } { a: 'accept', p }   I hold it out to p; p takes it from me
//            { a: 'pal', l }                   the look of my own slime that follows me, or 0: it stays at home (pet/friends.js)
//            { a: 'help', p } { a: 'part' }    I take the other end of p's heavy thing; I let go of my end
//   down  the same with p: who, to everybody else; 'take' carries f: the seat it came from; 'back': the thing is at its own place again
//            { a: 'all', h: [[slot, k, i, w, s, l, second]], o: [[i, x, y, z, r]], s: [[slot, look]] } to a newcomer      { a: 'no', k, i } to who came too late
// One thing is held by one player (two with 'help'). Whoever loses the connection sets it down on that spot at once.
// Nothing here gives an item or money. A throw is limited by the weight the server knows (throw.js); a blow at a player goes to server/duel.mjs.
// =============================================================================
import { heightAt } from '../../core.js';
import { KIND } from '../../worlds/dwamptopia/creatures/wildlife/kinds.js';
import { KINDS, SPOTS } from './kinds.js';
import { WAY_IDS } from './ways.js';
import { cleanLook } from '../../pets/look.js';
import { GRAV, mostSpeed, shareOf, isHeavy } from './throw.js';

const PER_SEC = 5, BURST = 14, REACH = 5, FLY_MS = 6000, AWAY_MS = 240000, OFFER_MS = 9000, PAIR = 4.5, THROW_MS = 450, AIM_MS = 150, HITS = 3, LATE_MS = 450, PAL_MS = 700;
const num = Number.isFinite, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, r2 = (v) => Math.round(v * 100) / 100;
const book = (room) => room.carry || (room.carry = { held: new Map(), out: new Map(), air: new Map(), at: 0 });   // held: player -> thing, air: thrower -> flight, out: prop number -> place
const same = (a, b) => a.k === b.k && a.i === b.i && (a.k !== 'own' && a.k !== 'pet' || a.o === b.o);
function taken(c, t) { for (const h of c.held.values()) if (same(h, t)) return true; for (const f of c.air.values()) if (same(f.t, t)) return true; return false; }
const wire = (p, t, more) => ({ t: 'cy', a: 'take', p: p.slot, k: t.k, i: t.i, w: t.w, s: t.s, ...(t.o === undefined ? {} : { o: t.o }), ...(t.l ? { l: t.l } : {}), ...more });
const away = (p, x, z) => Math.hypot(p.x - x, p.z - z);
/** A height a thing may have there: from the ground up to a few crates. */
const level = (x, y, z, most = 5) => { const g = Math.max(heightAt(x, z), -1.2); return Math.min(g + most, Math.max(g, y)); };
const helps = (c, p) => { for (const t of c.held.values()) if (t.two === p) return true; return false; };
const fit = (p) => p.here && !p.dead && !p.away;

/** [kg, living] as the server knows it, whatever a client says. */
const weigh = (t) => (t.k === 'prop' ? [KINDS[SPOTS[t.i][0]].kg, false] : [5, true]);
/** Did flight f come by this player in the last moment? A late message still counts. */
function passes(f, p, now) {
  for (let ms = 0; ms <= 500; ms += 50) { const s = Math.max(0, now - ms - f.at) / 1000; if (away(p, f.x + f.vx * s, f.z + f.vz * s) < 3.2 && Math.abs(f.y + f.vy * s - GRAV * s * s / 2 - p.y) < 5) return true; }
  return false;
}

function which(m, p) {
  if (m.k === 'prop') return int(m.i, 0, SPOTS.length - 1) ? { k: 'prop', i: m.i } : null;
  if (m.k === 'wild') return int(m.i, 0, 63) ? { k: 'wild', i: m.i } : null;
  if (m.k === 'animal') return int(m.i, 0, 65535) ? { k: 'animal', i: m.i } : null;
  if (m.k === 'own') return { k: 'own', i: 0, o: p.slot, l: slimeLook(m.l) };
  if (m.k === 'pet') return typeof m.i === 'string' && Object.hasOwn(KIND, m.i) ? { k: 'pet', i: m.i, o: p.slot, l: m.l === 1 ? 1 : 0 } : null;      // i: which kind of animal, l: 1 for a baby
  return null;
}
function slimeLook(raw) { const l = cleanLook(raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}); delete l.name; return l; }
/** Down at (x, y, z); told to everybody. */
function put(room, c, p, t, x, y, z, r, kind = 'put') {
  if (t.k === 'prop') c.out.set(t.i, { x: r2(x), y: r2(y), z: r2(z), r: r2(r), at: room.now || 0 });
  room.cast({ t: 'cy', a: kind, p: p.slot, k: t.k, i: t.i, x: r2(x), y: r2(y), z: r2(z), r: r2(r) });
}
function letGo(room, c, p) {
  const t = c.held.get(p); if (!t) return;
  c.held.delete(p); put(room, c, p, t, p.x, level(p.x, p.y, p.z), p.z, 0);
}

export function addCarry(SAY) {
  SAY.cy = (link, p, room, m, now) => {
    const b = p.carryB || (p.carryB = { n: BURST, at: now });
    b.n = Math.min(BURST, b.n + Math.max(0, now - b.at) / 1000 * PER_SEC); b.at = now;
    if (b.n < 1) return link.trouble(1, 'carry rate');
    b.n--;
    const c = book(room), mine = c.held.get(p), other = int(m.p, 0, 255) ? room.players[m.p] : null, way = WAY_IDS.includes(m.w) ? m.w : null, side = m.s === 1 ? 1 : -1;
    const spot = () => num(m.x) && num(m.y) && num(m.z);
    switch (m.a) {
      case 'take': {
        const t = which(m, p); if (!t || !way) return link.trouble(5, 'carry thing');
        const no = () => link.send({ t: 'cy', a: 'no', k: t.k, i: t.i });
        if (!fit(p) || mine || helps(c, p) || c.air.has(p) || taken(c, t)) return no();
        if (t.k === 'prop') { const o = c.out.get(t.i), x = o ? o.x : SPOTS[t.i][1], z = o ? o.z : SPOTS[t.i][2]; if (away(p, x, z) > REACH + 2) return no(); }
        t.w = way; t.s = side; c.held.set(p, t); if (t.k === 'prop') c.out.delete(t.i);
        return room.cast(wire(p, t), p);
      }
      case 'way':
        if (!mine || !way) return undefined;
        mine.w = way; mine.s = side; return room.cast({ t: 'cy', a: 'way', p: p.slot, w: way, s: side }, p);
      case 'put': {
        if (!mine) return undefined;
        c.held.delete(p);
        const ok = spot() && away(p, m.x, m.z) < REACH; const x = ok ? m.x : p.x, z = ok ? m.z : p.z;
        return put(room, c, p, mine, x, level(x, ok ? m.y : p.y, z), z, num(m.r) ? m.r % 6.2832 : 0);
      }
      case 'toss': {
        if (!mine) return undefined;
        if (!spot() || !num(m.vx) || !num(m.vy) || !num(m.vz) || away(p, m.x, m.z) > REACH || Math.hypot(m.vx, m.vy, m.vz) > mostSpeed(...weigh(mine))) return link.trouble(3, 'carry throw');
        if (now - (p.threwAt || -1e9) < THROW_MS) return link.trouble(0.5, 'carry throw rate');
        p.threwAt = p.lastAct = now; c.held.delete(p); mine.two = null; mine.to = null;
        const f = { t: mine, x: m.x, y: level(m.x, m.y, m.z, 8), z: m.z, vx: m.vx, vy: m.vy, vz: m.vz, at: now }; c.air.set(p, f);
        return room.cast({ t: 'cy', a: 'toss', p: p.slot, x: r2(f.x), y: r2(f.y), z: r2(f.z), vx: r2(m.vx), vy: r2(m.vy), vz: r2(m.vz) }, p);
      }
      case 'aim':
        if (!mine || now - (p.aimAt || -1e9) < AIM_MS && m.n === 1) return undefined;
        p.aimAt = now; return room.cast({ t: 'cy', a: 'aim', p: p.slot, n: m.n === 1 ? 1 : 0 }, p);
      case 'hit': {                                                          // it met a player. Whether they may be hurt, and how it ends, is the duel's business (server/duel.mjs)
        const f = c.air.get(p), q = int(m.q, 0, 255) ? room.players[m.q] : null; if (!f || !q || q === p || !p.ffAt || !q.ffAt || !SAY.blow) return undefined;
        const [kg, live] = weigh(f.t), met = f.met || (f.met = new Set()); if (live || met.has(q) || met.size >= HITS || !passes(f, q, now)) return undefined; met.add(q);
        const key = p.hero + 'normal' + 7, was = p.did && p.did[key]; (p.did || (p.did = Object.create(null)))[key] = { at: now, mv: { life: 1000, areaLife: 0, hits: [{ f: shareOf(kg, live), reach: 20, count: 1, heavy: isHeavy(kg) }], area: null }, met: new Map(), free: 0 };
        SAY.blow(link, p, room, { t: 'blow', p: q.slot, k: 'normal', h: p.hero, i: 7, n: 0 }, now); if (was) p.did[key] = was; else delete p.did[key]; return undefined;
      }
      case 'land': {
        const f = c.air.get(p); if (!f) return undefined;                    // somebody caught it first
        c.air.delete(p); f.down = now; p.threw = f; const ok = spot() && Math.hypot(m.x - f.x, m.z - f.z) < 20, x = ok ? m.x : f.x, z = ok ? m.z : f.z;
        if (m.g === 1 && f.t.k === 'prop') { c.out.delete(f.t.i); return room.cast({ t: 'cy', a: 'back', p: p.slot, k: 'prop', i: f.t.i }); }   // it broke, was eaten or sank
        return put(room, c, p, f.t, x, level(x, ok ? m.y : 0, z), z, num(m.r) ? m.r % 6.2832 : 0, 'land');
      }
      case 'catch': {
        let f = other && c.air.get(other); if (!other || mine || helps(c, p) || !fit(p) || !way) return undefined;
        if (!f) { f = other.threw; if (!f || now - f.down > LATE_MS || c.held.has(other) || taken(c, f.t) || (f.t.k === 'prop' && !c.out.has(f.t.i))) return undefined; }   // the catcher sees the flight a little later than the thrower
        if (!passes(f, p, now)) return undefined;
        c.air.delete(other); other.threw = null; if (f.t.k === 'prop') c.out.delete(f.t.i); f.t.w = way; f.t.s = side; c.held.set(p, f.t);
        return room.cast(wire(p, f.t, { f: other.slot, c: 1 }));
      }
      case 'offer':
        if (!mine || !other || other === p || !fit(other) || c.held.has(other) || away(p, other.x, other.z) > REACH) return undefined;
        mine.to = other; mine.toAt = now; return room.tell(other, { t: 'cy', a: 'offer', p: p.slot });
      case 'accept': {
        const t = other && c.held.get(other); if (!t || t.to !== p || now - t.toAt > OFFER_MS || mine || helps(c, p) || !fit(p) || !way || away(p, other.x, other.z) > REACH) return undefined;
        c.held.delete(other); t.to = null; t.two = null; t.w = way; t.s = side; c.held.set(p, t);
        return room.cast(wire(p, t, { f: other.slot }));
      }
      case 'help': {
        const t = other && c.held.get(other); if (!t || t.k !== 'prop' || KINDS[SPOTS[t.i][0]].kg < 14 || t.two || mine || !fit(p) || other === p || away(p, other.x, other.z) > PAIR) return undefined;
        if (helps(c, p)) return undefined;
        t.two = p; return room.cast({ t: 'cy', a: 'help', p: p.slot, q: other.slot });
      }
      case 'part':
        for (const [q, t] of c.held) if (t.two && (t.two === p || q === p)) { t.two = null; room.cast({ t: 'cy', a: 'part', q: q.slot }); }
        return undefined;
      case 'pal':
        if (now - (p.palAt || -1e9) < PAL_MS) return link.trouble(0.5, 'slime look rate');
        p.palAt = now; p.pal = m.l && typeof m.l === 'object' ? slimeLook(m.l) : null; return room.cast({ t: 'cy', a: 'pal', p: p.slot, l: p.pal || 0 }, p);
      default: return link.trouble(5, 'carry');
    }
  };
}
/** Once to a newcomer or somebody who is back. */
export function carryWelcome(room, p) {
  const c = book(room);
  room.tell(p, { t: 'cy', a: 'all', h: [...c.held].filter(([q]) => q !== p).map(([q, t]) => [q.slot, t.k, t.i, t.w, t.s, t.l || 0, t.two ? t.two.slot : -1, t.o === undefined ? -1 : t.o]), o: [...c.out].map(([i, o]) => [i, o.x, o.y, o.z, o.r]), s: room.players.filter((q) => q && q !== p && q.pal).map((q) => [q.slot, q.pal]) });
}
/** A few times a second: whoever is gone sets things down, throws end, and what lies about goes home. */
export function carryTick(room, now) {
  const c = room.carry; if (!c || now - c.at < 200) return;
  c.at = now;
  const gone = (p) => !p || p.gone || !p.here || p.away;
  for (const [p, t] of [...c.held]) {
    if (gone(p) || p.dead) { letGo(room, c, p); continue; }
    if (t.k === 'own' || t.k === 'pet') { const o = room.players[t.o]; if (!o || o.gone) { c.held.delete(p); room.cast({ t: 'cy', a: 'back', p: p.slot, k: t.k, i: t.i }); continue; } }   // its owner went away, and it with them
    if (t.two && (gone(t.two) || away(p, t.two.x, t.two.z) > PAIR + 1.5)) { t.two = null; room.cast({ t: 'cy', a: 'part', q: p.slot }); }
  }
  for (const [p, f] of [...c.air]) if (gone(p) || now - f.at > FLY_MS) {
    c.air.delete(p); const s = Math.min(1, f.vy > 0 ? 2 * f.vy / GRAV : 0.3), x = f.x + f.vx * s, z = f.z + f.vz * s; put(room, c, p, f.t, x, level(x, -9, z), z, 0, 'land');
  }
  for (const [i, o] of c.out) if (now - o.at > AWAY_MS) { c.out.delete(i); room.cast({ t: 'cy', a: 'back', p: -1, k: 'prop', i }); }
}
