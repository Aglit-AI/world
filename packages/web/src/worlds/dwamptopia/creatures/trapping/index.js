import { RECRUITMENT_ENABLED } from '../wildlife/rules.js';
import { direction } from '../../../../mechanics/controls/menu-keys.js';
// =============================================================================
// trapping/index.js - laying traps and showing what they hold (TRAPPING.md). Tab uses what is chosen in the belt, a trap or a potion;
// holding Tab opens the row to choose, 5 takes the next. Potions stay in potions/: this file only calls quick() and choose().
// It asks the referee: the server's in a shared world, one of its own when alone. Both say the same words back.
//   init(ctx) once   update(dt) late in the frame, after everything that walks has been placed   press(), release() for buttons
// =============================================================================
import { G, on, emit, grant, itemCount, removeItem, heightAt, heroStats } from '../../../../core.js';
import { ENEMIES } from '../../content/data.js';
import { atHome } from '../../housing/home/travel.js';
import { colorOf } from '../../../../net/heroes.js';
import { FOES } from '../../battles/worldboss/foes.js';
import { MONSTERS } from '../monsters/kinds.js';
import { KIND } from '../wildlife/kinds.js';
import { anySeed } from '../../equipment/loot/table.js';
import { TRAPS, TRAP_IDS, TRAP_ITEMS, TRAP_RECIPES, FIRST_KIT, HUSH, holdTime, isWorn } from './rules.js';
import { POTION_IDS } from '../../equipment/potions/list.js';
import { Traps, gift, openGround } from './referee.js';
import * as look from './look.js';
import * as belt from './belt.js';
import * as hush from './hush.js';
import * as first from './first.js';

const KEEP = 'aglitica.trap', KEEP_SIDE = 'aglitica.belt', HOLD_MS = 260, SEE = 130;
const traps = new Map();                    // id -> { i, k, p, x, z, ready, view, held: [], left }
let judge = null, clock = 1000, live = false, chosen = 'snare', laying = null, asked = 0, downAt = 0, opened = false, lookT = 0, fedT = 0, snack = null, nowNear = false, wantT = 0, downTs = 0, ids = 0, told = '';
let side = 'trap';                          // which half of the belt is chosen: 'trap' or 'potion'
try { if (localStorage.getItem(KEEP_SIDE) === 'potion') side = 'potion'; const c = localStorage.getItem(KEEP); if (c && Object.hasOwn(TRAPS, c)) chosen = c; } catch { /* storage closed */ }
const net = () => { const n = G.sys.net; return !G.sys.real && n && n.live && n.link && !atHome() ? n : null; };
const ms = () => { const n = net(); return n ? n.link.now() : clock; };
const you = () => { const n = net(); return n ? n.you : 0; };
const say = (text, kind = 'warn') => emit('toast', { text, kind });
const sound = (name, x, z, vol = 1, pitch = 1) => { const a = G.sys.audio; if (a && a.play) a.play(name, { x, z, vol, pitch }); };
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };
const countOf = (k) => itemCount(TRAPS[k].item);
const me = { slot: 0, x: 0, z: 0, here: true, dead: false, away: false };

// ---- alone: the same referee, over the creatures of this game ------------------------------------------------------------------------
const foeOf = (e) => (e._monster ? (Object.hasOwn(FOES, 'mon_' + e._monster) ? 'mon_' + e._monster : e.defId) : e.defId);
const big = (e) => e.boss || (e.external && !e._wild && (e.radius || 0) >= 1.3) || e.defId === 'veyrhowl';
const size = (e) => (e._wild ? 'small' : big(e) ? 'great' : e.elite || (e.radius || 0) >= 1.2 ? 'strong' : 'small');
const catchable = (e) => e.alive && !e.removed && !e._dying && !e.hidden && !e.invuln && !['hidden', 'dormant', 'intro', 'dead', 'return'].includes(e.state);
const own = {
  ground: openGround,
  prey(x, z, r) {
    const l = [];
    for (const e of G.enemies) if (!e._wild && catchable(e) && Math.hypot(e.x - x, e.z - z) <= r + (e.radius || 0.4) * 0.5) l.push({ k: 'e', i: e._trapId || (e._trapId = ++ids), x: e.x, z: e.z, fly: (e.hover || 0) > 0.6, size: size(e) });
    for (const a of animals()) if (!a.held && !a.trapped && Math.hypot(a.x - x, a.z - z) <= r) l.push({ k: 'w', i: a.i, x: a.x, z: a.z, fly: !!a.airborne, size: 'small' });
    return l;
  },
  animal: () => null, hold() {}, calm() {},
  about(k, i) {
    if (k === 'w') { const a = animals().find((q) => q.i === i); return a ? { x: a.x, z: a.z, size: 'animal', share: 1 } : null; }
    const e = find('e', i); return e && e.alive ? { x: e.x, z: e.z, size: hushable(e) ? size(e) : 'great', share: e.hp / e.maxHp } : null;
  },
  take(k, i) {
    if (k === 'w') { const a = animals().find((q) => q.i === i); return a ? { d: a.k.id, x: a.x, z: a.z, l: [], after: () => G.sys.wildlife.tame(i) } : null; }
    const e = find('e', i); return e && e.alive ? { d: e.defId, x: e.x, z: e.z, l: [[0, giftOf(e)]], after: () => fell(e) } : null;
  },
};
/** Only my game knows this one (it is not in the shared list), so it is hushed here. */
const hushable = (e) => !big(e) && !e._made && !Object.hasOwn(FOES, foeOf(e)) && !(e.defId || '').startsWith('hi_');
const giftOf = (e) => { const l = gift(e.defId, anySeed()), M = e._monster && MONSTERS[e._monster]; return l.length || !M || !M.mats ? l : gift({ size: 'small', common: M.mats[0].id, second: M.mats[1].id, rare: M.mats[2].id }, anySeed()); };
function fell(e) { e.invuln = false; if (e.alive && G.sys.combat) G.sys.combat.damageEnemy(e, { heroId: G.player.heroId, amount: e.maxHp * 60, element: 'none', kind: 'normal', noAura: true }); }
/** Wild animals near enough to be drawn, grown up and free. */
const animals = () => {
  if (G.sys.real) return G.sys.real.wildlife?.animals || [];
  const w = G.sys.wildlife;
  return w ? w.all().filter((a) => a.i >= 0 && !a.baby && !a.held && a.fig && a.root && a.root.visible && a.x === a.x) : [];
};
const out = { tell: (p, m) => hear(m), cast: (m) => hear(m) };
function tell(o) { const n = net(); if (n) { n.link.send({ t: 'tr', ...o }); return; } if (judge) judge.hear(me, o, clock); }

// ---- laying one ------------------------------------------------------------------------------------------------------------------------
export function choose(k) { if (!Object.hasOwn(TRAPS, k)) return; chosen = k; side = 'trap'; keep(); }
const keep = () => { try { localStorage.setItem(KEEP, chosen); localStorage.setItem(KEEP_SIDE, side); } catch { /* this visit only */ } };
const mayOpen = () => !G.sys.real && G.mode === 'play' && !G.uiHold && !(G.sys.home && G.sys.home.tending);
const mayUse = () => mayOpen() && !atHome();
// ---- the belt: traps and potions behind one key
const hunting = () => !!(G.world.hunt && G.world.hunt.run);                              // on a hunt, Tab and 5 belong to the hunt's own tools
const potions = () => (G.sys.potions ? POTION_IDS.filter((id) => G.sys.potions.countOf(id) > 0) : []);
const half = () => (side === 'potion' && potions().length ? 'potion' : 'trap');
/** What is in the row: every trap, then the potions in the satchel. */
export function things() {
  const list = potions(), selected = side === 'potion' && list.length ? G.sys.potions.view().id : null;
  return [...TRAP_IDS.map((k) => ({ k, kind: 'trap', n: countOf(k), at: !selected && k === chosen })),
    ...list.map((k) => ({ k, kind: 'potion', n: G.sys.potions.countOf(k), at: selected === k }))];
}
function take(o) { if (!o) return; if (o.kind === 'trap') { choose(o.k); return; } side = 'potion'; keep(); G.sys.potions.choose(o.k); }
/** The satchel (src/potions/): a potion picked there is what Tab uses next, if there is one left. */
export function holdPotion(id) { const o = things().find((q) => q.kind === 'potion' && q.k === id && q.n > 0); if (o) { take(o); belt.flash(); } }
function next(step) { const l = things().filter((o) => o.n > 0); if (!l.length) return; const i = l.findIndex((o) => o.at); take(l[(i + step + l.length) % l.length]); sound('ui:click', undefined, undefined, 0.6); belt.flash(); }
const handsFree = () => { const P = G.player; return ['ground', 'action', 'dash', 'hitstun'].includes(P.state) && !P.ride && !P.seat && !(P.carryMul < 1) && !(P.hum && P.hum.heldArms); };
function lay() {
  if (!mayUse() || laying || asked > 0) return;
  const P = G.player, T = TRAPS[chosen];
  if (!countOf(chosen)) {
    const other = TRAP_IDS.find((k) => countOf(k) > 0); belt.shake();
    if (!other) { say('No traps left. Craft some from wheat, spores and masks.'); return; }
    choose(other); lay(); return;
  }
  if (P.state !== 'ground' || P.ride || P.seat) { belt.shake(); return; }
  const x = P.pos.x + Math.sin(P.yaw) * 1.5, z = P.pos.z + Math.cos(P.yaw) * 1.5;
  if (!openGround(x, z) || Math.abs(heightAt(x, z) - P.pos.y) > 1.2) { belt.shake(); say('The ground is too steep or too wet for a trap here.'); return; }
  laying = { k: chosen, x, z, t: 0, x0: P.pos.x, z0: P.pos.z };
  if (G.sys.gestures && !P.shape) G.sys.gestures.act('me', chosen === 'pit' ? 'dig' : 'hammer');
  sound('land', x, z, 0.4, 1.5); fx('dust', { x, y: heightAt(x, z) + 0.1, z, count: 4, scale: 0.7 });
}
function stopLaying() { if (!laying) return; laying = null; if (G.sys.gestures && !G.player.shape) G.sys.gestures.stop('me'); }
function stepLaying(dt) {
  if (asked > 0) asked -= dt;
  if (wantT > 0) { wantT -= dt; if (!busy()) { wantT = 0; lay(); } }
  if (!laying) return;
  const P = G.player; laying.t += dt;
  if (G.mode !== 'play' || P.state === 'dead' || Math.hypot(P.pos.x - laying.x0, P.pos.z - laying.z0) > 1.6) { stopLaying(); return; }       // walked off, or was knocked away
  if (laying.t * 1000 < TRAPS[laying.k].lay) return;
  const { k, x, z } = laying; stopLaying(); asked = 2.5; tell({ a: 'set', k, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 });
}
const busy = () => ['action', 'dash', 'hitstun'].includes(G.player.state);          // in the middle of a swing: laid as soon as it ends
export function press() { if (!mayOpen()) return; downAt = performance.now(); opened = false; }
export function release(touch = true, cancelled = false) {
  if (!downAt) return; downAt = 0;
  if (cancelled) { belt.show(false); return; }
  if (!opened) { if (belt.isOpen()) belt.show(false); use(touch); } else if (!touch) belt.show(false);      // a finger still has to tap one
}
/** A tired creature within reach comes first, unless a hurt player has a potion in hand. */
export function quickTrap() { use(true); }
/** An explicit inventory choice must never substitute another trap or a bun. */
export function placeFromInventory(itemId) {
  const k = TRAP_IDS.find(id => TRAPS[id].item === itemId);
  if (!k || !countOf(k)) { say('You have no more of that trap.'); return false; }
  if (!mayUse() || G.sys.build?.isOpen?.() || !handsFree()) {
    say('Set traps on foot in the open world with both hands free.'); return false;
  }
  if (laying || asked > 0 || busy()) { say('Finish your current action before setting a trap.'); return false; }
  wantT = 0; choose(k); lay();
  return !!laying;
}
function use(directTrap = false) {
  if (!mayOpen() || G.sys.build?.isOpen?.()) return;
  const h = G.party.heroes[G.player.heroId], potion = !directTrap && half() === 'potion';
  if (!(potion && h && h.hp < heroStats(G.player.heroId).maxHp * 0.5) && feed()) return;
  if (potion) { G.sys.potions.quick(); return; }
  if (!handsFree() || atHome()) { belt.shake(); say('Set traps on foot in the open world with both hands free.'); }
  else if (busy()) wantT = 0.9;
  else lay();
}
function pick(o, tap = false) {
  take(o); sound('ui:click', undefined, undefined, 0.6);
  if (!downAt) belt.show(false);
  if (tap && o.kind === 'potion') G.sys.potions.quick();
}

// ---- a bun for a tired one ----------------------------------------------------------------------------------------------------------------
/** The nearest creature in a trap that would take a bun now, or null. */
function hungry() {
  const P = G.player.pos; let best = null, d = HUSH.REACH - 0.5;
  for (const t of traps.values()) for (const H of t.held) {
    if (H.a && (!RECRUITMENT_ENABLED || H.a.native)) continue;
    const o = H.e || H.a; if (H.calm || H.until <= ms() || H.k === 'f' || (H.e && !(H.e.alive && hushable(H.e) && isWorn(size(H.e), H.e.hp / H.e.maxHp)))) continue;
    const q = Math.hypot(o.x - P.x, o.z - P.z); if (q < d) { d = q; best = { t, H, o }; }
  }
  return best;
}
const full = () => { const w = G.sys.wildlife; return !w || (w.pets && w.pets.full && w.pets.full()); };
function feed() {
  const q = hungry(); if (!q) return false;
  if (fedT > 0) return true;
  if (!itemCount(HUSH.item)) { belt.shake(); say('No Hush Buns left. Make some with ; from a sunberry and wheat.'); return true; }
  if (RECRUITMENT_ENABLED && full()) { say('You have as many pets as you can look after. Open Your pets (P) to release one.'); return true; }
  const P = G.player; fedT = 1; P.yaw = Math.atan2(q.o.x - P.pos.x, q.o.z - P.pos.z);
  hush.toss({ x: P.pos.x, y: P.pos.y + 1.3, z: P.pos.z }, { x: q.o.x, y: (q.o.y || 0) + tall(q.H) * 0.7, z: q.o.z }); sound('gather', P.pos.x, P.pos.z, 0.6, 1.3);
  tell({ a: 'bait', k: q.H.k, i: q.H.k === 'o' ? q.t.i : q.H.id }); return true;
}
const tall = (H) => (H.e ? H.e.height || 1.2 : H.a.k.size * 0.95), wide = (H) => (H.e ? H.e.radius || 0.5 : H.a.k.size * 0.45);
function heldBy(k, i) { for (const t of traps.values()) for (const H of t.held) if (H.k === k && (k === 'o' ? t.i : H.id) === i) return { t, H }; return null; }
function calmed(m) {
  if (m.p === you()) removeItem(HUSH.item, 1);
  const q = heldBy(m.k, m.i); if (!q) return; const { H } = q, o = H.e || H.a, now = ms();
  H.calm = now; H.until = Math.max(H.until, now + m.ms + 400); if (H.e) H.e.invuln = true;
  H.bud = hush.bud(o.x, o.z, wide(H), tall(H), m.ms); sound('chime', o.x, o.z, 0.8, 0.8);
}
/** It sleeps. Those who helped get what the referee named; only it says what and how much. */
function hushed(m) {
  const q = heldBy(m.k, m.i), H = q && q.H, o = H && (H.e || H.a), mine = m.p === you(), x = o ? o.x : m.x, z = o ? o.z : m.z, y = Math.max(heightAt(x, z), 0);
  if (H && H.bud) H.bud.open(); if (H && H.e) H.e.invuln = false;
  fx('ring', { x, y, z, radius: 2.6, dur: 0.7, color: '#b7f09a' }); sound('sparkle', x, z, 1); sound('chime', x, z, 0.9, 1.25);
  let got = (m.l || []).find((r) => r[0] === you()), d = m.d, name = d;
  if (o) { d = H.a ? H.a.k.id : H.e.defId; name = H.a ? H.a.k.name : H.e.name; } else if (ENEMIES[d]) name = ENEMIES[d].name;
  if (m.k === 'o' && mine && H) { got = [0, giftOf(H.e)]; fell(H.e); }
  if (got && got[1].length) emit('drop:spawn', { x, y, z, glint: 0, starseeds: 0, items: got[1].map(([ref, count]) => ({ ref, count })) });
  if (!mine && !got) return;
  const f = G.quests.flags, key = 'hush.' + d, n = f[key] = (f[key] || 0) + 1;
  const caught = RECRUITMENT_ENABLED && mine && m.k !== 'w' && !!d && G.sys.wildlife?.pets.add(d.startsWith('mon_') ? d.slice(4) : 'enemy_'+d, false) >= 0;
  hush.card('Hushed!', name + (caught ? ' joins your pack' : RECRUITMENT_ENABLED && H && H.a ? (mine ? ' comes home with you' : ' found a friend') : n === 1 ? ', the first one ever' : ', number ' + n));
  emit('trap:hushed', { id: d, name, n, mine, animal: !!(H && H.a) }); emit('save:request', {});
}

// ---- the referee's word ------------------------------------------------------------------------------------------------------------------
const NO = { far: 'Too far away.', ground: 'The ground is too steep or too wet for a trap here.', close: 'Too close to another trap.', full: 'There are enough traps in the world right now.', rate: 'One moment.', loose: 'It got away.', great: 'Too proud for a bun. Strike while it is held!', strong: 'Not tired enough yet.' };
function add(c) {
  if (traps.has(c.i)) return null;
  const t = { i: c.i, k: c.k, p: c.p, x: c.x, z: c.z, at: c.at, ready: c.y, view: null, held: [], said: false }; traps.set(c.i, t); return t;
}
export function hear(m) {
  if (m.a === 'all') { const l = new Set(m.l.map((c) => c.i)); for (const t of [...traps.values()]) if (!l.has(t.i)) { if (t.view) t.view.done(); traps.delete(t.i); } for (const c of m.l) if (Object.hasOwn(TRAPS, c.k)) add(c); return; }
  if (m.a === 'no') { asked = 0; belt.shake(); if (NO[m.why]) say(NO[m.why]); return; }
  if (m.a === 'set') {
    if (!Object.hasOwn(TRAPS, m.k)) return; const t = add(m); if (!t) return;
    if (m.p === you()) {
      asked = 0; removeItem(TRAPS[m.k].item, 1); emit('trap:laid', { kind: m.k });
      if (!G.quests.flags.trapGuide) {
        G.quests.flags.trapGuide = true;
        say('Lead a creature into the trap to hold it briefly.', 'info');
      }
    }
    sound('chest', m.x, m.z, 0.5, 1.3); return;
  }
  if (m.a === 'calm') { calmed(m); return; }
  if (m.a === 'hush') { hushed(m); return; }
  const t = traps.get(m.i); if (!t) return;
  if (m.a === 'snap') snap(t, m);
  else if (m.a === 'end') {
    if (t.p === you() && (m.why === 'old' || m.why === 'more')) grant(TRAPS[t.k].item, 1, 'trap', { silent: true });       // an unused one goes back into the bag
    letGo(t); traps.delete(t.i); if (t.view) { t.view.fold(); going.push(t.view); }
  }
}
const going = [];
function find(k, id, t) {
  if (k === 'e') return G.enemies.find((e) => e._trapId === id) || null;
  if (k === 'm') { const e = G.enemies.find((q) => q._net && q._net.id === id); return e || null; }
  if (k === 'f') {                           // those of the heights share a name and differ by a number: the nearest one
    const near = (q) => Math.hypot(q.x - t.x, q.z - t.z), l = G.enemies.filter((q) => q.external && !q._wild && (foeOf(q) === id || (id.startsWith('hi_') && id.startsWith(foeOf(q) + '_'))));
    return l.sort((a, b) => near(a) - near(b))[0] || null;
  }
  return null;
}
function snap(t, m) {
  const now = ms(); let best = null, r = 0.5, h = 0.9, up = 0, late = Math.max(0, now - m.at);
  t.ready = 0; t.sprung = true;
  for (const [k, id, d, lead] of m.l) {
    const a = k === 'w' ? animals().find((q) => q.i === id) : k === 'o' ? t.little : null, e = k === 'w' ? null : k === 'o' ? t.little : find(k, id, t), o = a || e;
    const time = k === 'o' && !d ? holdTime(t.k, 'small', 0) : d;
    if (!o) continue;
    const H = { e, a: k === 'w' ? a : null, k, id, until: m.at + time, from: now, x: o.x, z: o.z, yaw: o.yaw || 0, lead: k !== 'f' || lead === you() || lead < 0, great: e ? big(e) : false };
    const R = e ? e.radius || 0.5 : a.k.size * 0.45, T = e ? e.height || 1.2 : a.k.size * 0.95;
    if (R > r || !best) { best = o; r = Math.max(R, 0.35); h = T; up = e ? e.hover || 0 : 0; }
    if (time > 0) {
      t.held.push(H);
      if (H.a?.native) H.a.trapped = true;
    }
    emit('trap:caught', { kind: t.k, mine: t.p === you(), enemy: e, animal: H.a, ms: time });
  }
  if (t.held.length && t.p === you()) {
    const H = t.held[0];
    if (H.a) say('The animal will escape shortly.', 'info');
    else if (H.e && hushable(H.e)) say('Lower its health to ' + Math.round(HUSH.WORN[size(H.e)] * 100) + '% or less, then give it a bun.', 'info');
    else say('It can only be held. Strike now!', 'info');
  }
  if (t.held.length > 1) r = TRAPS[t.k].r * 0.8;
  if (t.view) { t.view.snap(r, h, up); t.view.shutT = Math.min(1, late / 1000); }
  const y = Math.max(heightAt(t.x, t.z), 0), held = t.held.length > 0;
  fx('dust', { x: t.x, y: y + 0.2, z: t.z, count: 10, scale: 1.4 }); fx('ring', { x: t.x, y, z: t.z, radius: TRAPS[t.k].r * 1.7, dur: 0.45, color: TRAPS[t.k].color });
  sound('land', t.x, t.z, 0.9, t.k === 'pit' ? 0.7 : 1.35); sound('chest', t.x, t.z, 0.7, t.k === 'net' ? 1.6 : 1.2);
  if (G.sys.fx && G.sys.fx.shake && Math.hypot(G.player.pos.x - t.x, G.player.pos.z - t.z) < 14) G.sys.fx.shake(0.1, 0.25);
  if (!held && m.l.length) { t.over = true; if (t.p === you()) say('It knew that trick and tore the trap apart.', 'info'); }
}
function letGo(t) { for (const H of t.held) free(t, H); t.held.length = 0; }
function free(t, H) {
  if (H.a?.native) { H.a.trapped = false; if (H.a.held) return; }
  if (H.calm) { if (H.e) H.e.invuln = false; if (H.bud && (H.e ? H.e.alive : true) && ms() < H.calm + HUSH.MS - 200) H.bud.drop(); return; }
  const o = H.e || H.a; if (!o) return;
  if (H.e && H.e.staggerT > 0 && H.k !== 'f') H.e.staggerT = Math.min(H.e.staggerT, 0.15);
  if (H.a) { H.a.fleeT = Math.max(H.a.fleeT, 0); }
  if (H.e ? H.e.alive : true) { fx('dust', { x: o.x, y: (o.y || 0) + 0.2, z: o.z, count: 6, scale: 1 }); sound('denied', t.x, t.z, 0.5, 1.4); }
}

// ---- every frame -----------------------------------------------------------------------------------------------------------------------
/** What is held stands still, is drawn towards the middle, and struggles against it more and more until it is out. */
function hold(t, H, now, dt) {
  const left = H.until - now, k = Math.min(1, (now - H.from) / 260), nap = H.calm ? Math.min(1, (now - H.calm) / 900) : 0, wild = Math.max(0.35, 1 - left / 2600) * (1 - nap), g = G.time.now;
  if (H.a) {
    const a = H.a; if (!a.root || a.held) return false;
    const x = H.x + (t.x - H.x) * k, z = H.z + (t.z - H.z) * k; a.offx += x - a.x; a.offz += z - a.z; a.x = x; a.z = z; a.y = heightAt(x, z); a.fleeT = -1e9; a.mad = null; if (a.herd) a.herd.scareT = 0;
    a.root.position.set(x, a.y - (t.k === 'pit' ? look.sinkOf(a.k.size) * k : 0) + Math.abs(Math.sin(g * 9)) * 0.05 * wild, z); a.root.rotation.set(Math.sin(g * 11) * 0.07 * wild, H.yaw + Math.sin(g * 5) * 0.25 * wild, Math.sin(g * 13) * 0.1 * wild + nap * 0.12); if (H.bud) H.bud.rest(x, a.y, z);
    return left > 0;
  }
  const e = H.e; if (!e.alive || e.removed || e._dying) return false;
  if (H.bud) H.bud.rest(e.x, Math.max(heightAt(e.x, e.z), 0), e.z);
  if (left <= 0) return false;
  if (H.k === 'f' || e.external) { if (H.lead && left > 700 && e.state !== 'stagger') e.staggerT = Math.max(e.staggerT, 0.2); }      // those who move it make it stagger again
  else {
    e.staggerT = Math.max(e.staggerT || 0, Math.min(left / 1000, 0.3));
    if (!H.great && (!e._net || e._net.mine)) { const s = t.held.length > 1 ? 0.45 : 1; e.x = H.x + (t.x - H.x) * k * s; e.z = H.z + (t.z - H.z) * k * s; e.knockX = e.knockZ = 0; }
  }
  if (e.mesh && !H.great) {
    if (t.k === 'pit') e.mesh.position.y -= look.sinkOf(e.height || 1.2) * k;
    const rig = e._rig && e._rig.root; if (rig) { rig.rotation.z += Math.sin(g * 14 + e.x) * 0.1 * wild; rig.rotation.y += Math.sin(g * 6) * 0.3 * wild; rig.position.y += Math.abs(Math.sin(g * 9)) * 0.07 * wild; if (nap) { rig.rotation.x += 0.42 * nap; rig.rotation.z += Math.sin(g * 1.8) * 0.09 * nap; rig.scale.y *= 1 - (0.12 + Math.sin(g * 2.6) * 0.03) * nap; } }
  }
  return true;
}
function reset() { for (const t of traps.values()) if (t.view) t.view.done(); traps.clear(); laying = null; asked = 0; judge = net() ? null : new Traps(out, own); }
/** After the geographic origin moves, old local coordinates are no longer valid. */
export function resetLocal(refund = true) {
  if (!G.sys.real) return;
  for (const t of traps.values()) {
    for (const H of t.held) if (H.a?.native) H.a.trapped = false;
    if (refund && !live && !t.sprung) grant(TRAPS[t.k].item, 1, 'trap', { silent: true });
  }
  for (const view of going) view.done();
  going.length = 0; wantT = 0; snack = null; stopLaying(); reset();
}
/** Animals and the little creatures only this game moves: say when one steps on a trap (in a shared world). */
function steps(now) {
  const P = G.player.pos;
  for (const t of traps.values()) {
    if (t.sprung || t.told > now || now < t.ready || Math.hypot(P.x - t.x, P.z - t.z) > 45) continue;
    const r = TRAPS[t.k].r, a = animals().find((q) => Math.hypot(q.x - t.x, q.z - t.z) < r);
    if (a) { t.told = now + 1500; tell({ a: 'step', i: t.i, w: a.i }); continue; }
    if (t.p !== you()) continue;
    const e = G.enemies.find((q) => q.external && !q._wild && !q._net && catchable(q) && !Object.hasOwn(FOES, foeOf(q)) && !(q.defId || '').startsWith('hi_') && !q.boss && Math.hypot(q.x - t.x, q.z - t.z) < r + (q.radius || 0) * 0.5);
    if (e) { t.told = now + 1500; t.little = e; tell({ a: 'step', i: t.i }); }
  }
}
/** Worn down: it limps, hangs its head and pants, and a loop of vine turns over it. In a trap the loop becomes a bun. */
function tired(dt) {
  const P = G.player.pos, g = G.time.now; let n = 0;
  for (const e of G.enemies) {
    if (e._wild || !e.alive || e.removed || e._dying || e.hidden || n > 7 || !hushable(e) || !isWorn(size(e), e.hp / e.maxHp) || Math.hypot(e.x - P.x, e.z - P.z) > 40) continue;
    n++; const H = holdOf(e); if (H && H.calm) continue;
    if (!e._winded && !H) { e._winded = true; if (!e._net || e._net.mine) e.staggerT = Math.max(e.staggerT || 0, size(e) === 'strong' ? 2 : 3.2); }       // it stops for breath: the moment to lay a trap
    const rig = !H && e.mesh && e._rig && e._rig.root, s = Math.sin(g * 6 + e.x);
    if (rig) { rig.rotation.x += 0.2; rig.rotation.z += s * 0.13; rig.position.y -= Math.max(0, s) * 0.09 * (e.height || 1.2); rig.scale.y *= 0.95 + Math.sin(g * 9) * 0.025; }
    if ((e._pant = (e._pant || 0) - dt) <= 0) { e._pant = 0.75; fx('dust', { x: e.x + Math.sin(e.yaw || 0) * (e.radius || 0.5), y: (e.y || 0) + (e.height || 1.2) * 0.65, z: e.z + Math.cos(e.yaw || 0) * (e.radius || 0.5), count: 2, scale: 0.45 }); }
    hush.sign(e, e.x, (e.y || 0) + (e.hover || 0) + (e.height || 1.2) + 1.3, e.z, !!H);
  }
  for (const t of traps.values()) for (const H of t.held) if (H.a && !H.a.native && !H.calm) hush.sign(H.a, H.a.x, (H.a.y || 0) + H.a.k.size + 0.6, H.a.z, true);
}
export const holdOf = (e) => { for (const t of traps.values()) for (const H of t.held) if (H.e === e) return H; return null; };
/** A fighter worth a trap is close: the button glows. */
function worth() { const p = G.player.pos; return G.enemies.some((e) => catchable(e) && e.aggro && Math.hypot(e.x - p.x, e.z - p.z) < 14); }
export function view() { return { left: snack ? Math.max(1, Math.ceil((snack.H.until - ms()) / 1000)) : 0,
  laying: !!laying, hunting: hunting(), bun: !!snack, buns: itemCount(HUSH.item), k: chosen, half: half(), n: countOf(chosen), now: nowNear && !laying, hide: G.mode !== 'play' || !TRAP_IDS.some((k) => countOf(k) > 0) && !told }; }

export function update(dt) {
  if (G.mode === 'title' || G.mode === 'boot') return;
  clock += dt * 1000;
  const n = net(), room = n ? n.room + ':' + n.you : ''; if (room !== live) { live = room; const keep = n ? [...early] : []; reset(); early.length = 0; for (const m of keep) hear(m); }
  if (!judge && !n) judge = new Traps(out, own);
  const now = ms(), P = G.player.pos;
  me.x = P.x; me.z = P.z; me.dead = G.mode === 'dead';
  if (judge) judge.tick(clock); else if ((lookT -= dt) <= 0) { lookT = 0.12; steps(now); }
  stepLaying(dt); if (fedT > 0) fedT -= dt; snack = hungry(); tired(dt); hush.update(dt);
  if (downAt && !opened && performance.now() - downAt > HOLD_MS) { opened = true; belt.show(true); }
  for (const t of traps.values()) {
    const near = Math.hypot(P.x - t.x, P.z - t.z) < SEE;
    if (near && !t.view) t.view = look.view(t.k, t.x, t.z, colorOf(t.p)); else if (!near && t.view && !t.held.length) { t.view.done(); t.view = null; }
    if (!t.view && !t.held.length) continue;
    for (let i = t.held.length - 1; i >= 0; i--) if (!hold(t, t.held[i], now, dt)) { free(t, t.held[i]); t.held.splice(i, 1); }
    if (t.sprung && !t.held.length && t.view && t.view.shutT > 0.9) t.view.fold();
    if (t.view) { t.view.pull = t.held.length ? Math.min(3, 1 + 2 * Math.max(0, 1 - (t.held[0].until - now) / 2600)) : 0; t.view.update(dt, Math.min(1, (now - t.at) / Math.max(1, t.ready - t.at))); }
  }
  for (let i = going.length - 1; i >= 0; i--) { going[i].update(dt); if (going[i].over) going.splice(i, 1); }
  nowNear = countOf(chosen) > 0 && traps.size < 40 && worth();
  belt.update(dt); first.update(dt);
}
const early = [];                            // what a new room says before this file has seen the change

/** Make traps from the crafting list (craft/make.js). */
export function make(id) {
  const r = Object.hasOwn(TRAP_RECIPES, id) ? TRAP_RECIPES[id] : null;
  if (!r) return { ok: false, why: 'That is not something you can make.' };
  if (r.items.some(([i, n]) => itemCount(i) < n)) return { ok: false, why: 'Missing materials.' };
  for (const [i, n] of r.items) removeItem(i, n);
  grant(id, r.n, 'craft'); return { ok: true };
}
/** Each journey finds a few in the bag, once. */
function kit() {
  if (G.sys.real) return;
  const f = G.quests.flags; told = '1';
  if (f.trapSupplies) return;
  // Existing journeys keep their original kit. Top up only missing essentials once.
  const items = f.trapkit ? [['trap_snare', 2], ['hush_bun', 2]] : FIRST_KIT;
  for (const [id, n] of items) {
    const amount = f.trapkit ? n - itemCount(id) : n;
    if (amount > 0) grant(id, amount, 'start', { silent: true });
  }
  f.trapkit = f.trapSupplies = true;
  emit('save:request', {});
}

const typing = (t) => t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
export function init(ctx) {
  look.init(ctx); hush.init(ctx); first.init(); belt.init({ press, release, view, pick, things, use, feed: () => mayUse() && feed() });
  on('net:tr', (m) => { if (G.sys.real) return; const n = net(); if (n && n.room + ':' + n.you !== live) early.push(m); else hear(m); });
  on('game:start', kit); if (G.mode !== 'boot' && G.mode !== 'title') kit();
  on('mode:changed', () => { if (G.mode === 'title') { reset(); live = false; belt.show(false); } });
  on('player:teleport', stopLaying);
  window.addEventListener('keydown', (e) => {
    if (G.sys.real) return;
    if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    if (e.code === 'Backslash' && mayOpen() && !G.sys.build?.isOpen?.()) {
      e.preventDefault();
      if (!e.repeat) use(true);
      return;
    }
    if (!hunting() && belt.isOpen()) {
      const d = direction(e);
      if (d) {
        e.preventDefault(); e.stopImmediatePropagation();
        const list = things(), i = list.findIndex(q=>q.at);
        if (list.length) take(list[(Math.max(i,0)+d[0]+d[1]+list.length)%list.length]);
        return;
      }
    }
    if (!hunting() && belt.isOpen() && /^Digit[1-9]$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); const o = things()[Number(e.code[5]) - 1]; if (o) pick(o); return; }
    if ((e.code !== 'Tab' && e.code !== 'Digit5') || !mayOpen() || hunting()) return;
    e.preventDefault(); if (e.repeat) return;
    if (e.code === 'Tab') { press(); downTs = e.timeStamp; } else next(e.shiftKey ? -1 : 1);
  }, true);
  window.addEventListener('keyup', (e) => { if (G.sys.real || e.code !== 'Tab') return; if (opened && e.timeStamp - downTs < HOLD_MS) { opened = false; belt.show(false); } release(false); }, true);      // a frame that hung is not a long press
  window.addEventListener('blur', () => { if (downAt) release(false, true); });
}
/** The journal's section about hushed creatures (wildlife/journal.js). */
export const page = () => hush.page(G.quests.flags, (d) => (Object.hasOwn(ENEMIES, d) ? ENEMIES[d].name : Object.hasOwn(MONSTERS, d) ? MONSTERS[d].name : Object.hasOwn(KIND, d) ? KIND[d].name : ''));
/** potions/index.js: this file answers Tab and 5 for both. */
export const holdsTab = true;
/** For the console and tests. */
export const debug = () => ({ chosen, half: half(), count: Object.fromEntries(TRAP_IDS.map((k) => [k, countOf(k)])), laying: !!laying, live, traps: [...traps.values()].map((t) => ({ i: t.i, k: t.k, p: t.p, x: t.x, z: t.z, sprung: !!t.sprung, held: t.held.map((H) => ({ calm: !!H.calm, hp: H.e ? H.e.hp / H.e.maxHp : 1, k: H.k, id: H.e ? H.e.defId : H.a.k.id, left: Math.round(H.until - ms()), at: [H.e ? H.e.x : H.a.x, H.e ? H.e.z : H.a.z] })) })) });
export const NAMES = Object.fromEntries(Object.values(TRAP_ITEMS).map((i) => [i.id, i.name]));
