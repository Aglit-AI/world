// =============================================================================
// duel/index.js — friendly fire in the game: tells the server which move met which player, and lets a blow the server has accepted
// reach this player's own hero. Who may be hurt, and how much, is decided by server/duel.mjs. FRIENDLYFIRE.md describes it.
// Only a shared world has other players: alone, the switch in Settings is kept but does nothing.
// =============================================================================
import { G, C, on, emit, heightAt } from '../../../../core.js';
import { HEROES, HERO_IDS, AREAS } from '../../content/data.js';
import { ACTION_KINDS, PF } from '../../../../net/protocol.js';
import { playerBlow, playerCount } from '../combat.js';
import '../push/index.js';                           // sets G.sys.push, which takes the server's push
import { BOUT, DUEL, TOOK } from './rules.js';

const now = () => performance.now() / 1000, village = AREAS.find((a) => a.id === DUEL.VILLAGE);
const net = () => { const n = G.sys.net; return n && n.live ? n : null; };
const say = (text, kind = 'info') => emit('toast', { text, kind });
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };
let seat = null, mine = 0, asked = false, presses = 0, dashT = -9;            // mine: the moment my own switch counts from; 0 = off
const areaAt = new Map();                            // move + player -> when my lasting area last touched them

const CSS = `.net-tag.ff>div>span::before{content:'';display:inline-block;width:.62em;height:.62em;margin-right:.42em;vertical-align:.02em;background:#ff7a5c;box-shadow:0 0 0 1.5px rgba(20,16,40,.75);transform:rotate(45deg);border-radius:1px 1px .34em 1px}`;

export function init() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  on('net:duel', hear);
  on('player:dash', () => { dashT = now(); if (ready()) guard(1); });
  on('settings:changed', (e) => { if (e.key === 'friendlyFire') ask(!!e.value, true); });
}

// ---- the switch -----------------------------------------------------------------------------------------------------------
function ask(want, loud) {
  const n = net();
  if (!n) { if (loud) say(want ? 'Friendly fire will be on when you play in a shared world.' : 'Friendly fire is off.'); return; }
  asked = loud;
  n.link.send({ t: 'ff', on: want ? 1 : 0 });
}
function setSwitch(v) { if (!!G.settings.friendlyFire !== v) { G.settings.friendlyFire = v; emit('settings:changed', { key: 'friendlyFireShown', value: v }); } }
function switched(m, n) {
  if (m.p !== n.you) { const f = n.heroes.get(m.p); if (f) f.ff = !!m.on; return; }
  const was = mine;
  if (m.left !== undefined) { setSwitch(true); say('Friendly fire stays on for ' + Math.ceil(m.left) + ' more seconds after a fight.', 'warn'); return; }
  mine = m.on ? now() + (m.in || 0) : 0;
  if (m.on && (!was || asked)) say('Friendly fire is on in ' + Math.ceil(m.in || 0) + ' seconds. Only players who have it on too can hurt you.');
  else if (!m.on && was) say('Friendly fire is off.');
  asked = false;
}
export function update() {
  watch();
  const n = net(), id = n ? n.room + ':' + n.you : null;
  if (id === seat) return;
  seat = id; mine = 0; areaAt.clear();
  if (n) ask(!!G.settings.friendlyFire, false);      // a new seat starts with it off; one kept through a break is told again
}

// ---- my blows -------------------------------------------------------------------------------------------------------------
const inVillage = (p) => Math.hypot(p.x - village.x, p.z - village.z) <= village.r;
/** Whether any blow of mine could count now. Cheap: combat.js asks before every look at the other players. */
export const ready = () => mine > 0 && now() >= mine && G.mode === 'play' && !!net() && !inVillage(G.player.pos);
const open = (f) => f.ff && f.seen && !f.dead && !f.idle && !f.hidden && !(f.flags & (PF.BUSY | PF.AWAY | PF.HOME)) && !inVillage(f.pos);
/** What a projectile must remember to be somebody's blow. */
export const tag = (act, n) => ({ k: act.kind, h: HERO_IDS.indexOf(act.heroId), i: act.kind === 'normal' ? act.index : 0, n });
function send(f, b) { if (ACTION_KINDS.includes(b.k) && b.h >= 0) net().link.send({ t: 'blow', p: f.slot, k: b.k, h: b.h, i: b.i, n: b.n }); }

/** One hit of a move with a shape: inside(x, z, pad) is combat.js's own test. */
export function swing(act, n, y, inside) {
  if (!ready()) return;
  for (const f of net().heroes.all()) if (open(f) && Math.abs(f.pos.y - y) < 3.5 && inside(f.pos.x, f.pos.z, C.HERO_RADIUS)) { send(f, tag(act, n)); spark(f); }
}
/** A shot of mine moved from (x, y, z) by (sx, sy, sz). Returns how far along (0..1) it met a player before `before`, or -1. */
export function shot(pr, x, y, z, sx, sy, sz, before) {
  if (!ready()) return -1;
  let best = null, bt = before; const l2 = sx * sx + sz * sz, r = pr.radius + C.HERO_RADIUS;
  for (const f of net().heroes.all()) {
    if (!open(f) || (pr._met && pr._met.includes(f.slot))) continue;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((f.pos.x - x) * sx + (f.pos.z - z) * sz) / l2)) : 1, cy = y + sy * t;
    if (Math.hypot(x + sx * t - f.pos.x, z + sz * t - f.pos.z) > r || cy < f.pos.y - pr.radius - 0.2 || cy > f.pos.y + C.HERO_HEIGHT + pr.radius || t >= bt) continue;
    bt = t; best = f;
  }
  if (!best) return -1;
  (pr._met || (pr._met = [])).push(best.slot);
  if (!(pr.aoe > 0)) { send(best, pr._blow); spark(best); }        // a bursting shot hurts through burst() alone
  return bt;
}
export function burst(x, y, z, radius, blow) {
  if (!ready()) return;
  for (const f of net().heroes.all()) if (open(f) && Math.hypot(f.pos.x - x, f.pos.z - z) <= radius + C.HERO_RADIUS && Math.abs(f.pos.y - y) < radius + 2) { send(f, blow); spark(f); }
}
/** A tick of a lasting area of a skill or ultimate. */
export function area(x, y, z, radius, heroId, kind) {
  if ((kind !== 'skill' && kind !== 'ult') || !ready()) return;
  const h = HERO_IDS.indexOf(heroId), t = now();
  for (const f of net().heroes.all()) {
    if (!open(f) || Math.hypot(f.pos.x - x, f.pos.z - z) > radius + C.HERO_RADIUS || Math.abs(f.pos.y - y) > radius + 4) continue;
    const key = heroId + kind + f.slot;
    if (t - (areaAt.get(key) || -9) < 0.45) continue;               // the server takes one of these about every 0.35 s
    areaAt.set(key, t); send(f, { k: kind, h, i: 0, n: -1 });
  }
}
function spark(f) { fx('hitSpark', { x: f.pos.x, y: f.pos.y + 1.1, z: f.pos.z, color: '#ffd9c8', scale: 0.9 }); }

// ---- what the server decided -------------------------------------------------------------------------------------------------
function hear(m) {
  const n = net(); if (!n) return;
  if (m.t === 'ff') return switched(m, n);
  if (m.t === 'blow') return taken(m, n);
  if (m.t === 'struck') return struck(m, n);
  if (m.t === 'fell') return fell(m, n);
}
/** The server only believes a dodge or a parry whose press it was told of, so every press goes out at once. */
const guard = (k) => { const n = net(); if (n) n.link.send({ t: 'guard', k }); };
function watch() { const t = G.sys.timing, c = t && t.stats ? t.stats.press : 0; if (c !== presses) { if (c > presses && ready()) guard(0); presses = c; } }
function taken(m, n) {
  const f = n.heroes.get(m.p), p = G.player.pos; let open = true;
  const answer = (r) => { if (!open) return; open = false; watch(); n.link.send({ t: 'took', n: m.n, r }); };
  const foe = { x: f ? f.pos.x : p.x, y: f ? f.pos.y : p.y, z: f ? f.pos.z : p.z, radius: 0.45, height: 1.6, alive: false, player: true, name: f ? f.name : '', onParry: () => answer(TOOK.PARRIED) };
  const r = G.mode === 'play' ? playerBlow(foe, { frac: m.f, heavy: !!m.w, kind: m.k, x: m.x, z: m.z, dashed: now() - dashT <= C.DASH_IFRAME + 0.05 }) : 'hit';
  if (r === 'parried') answer(TOOK.PARRIED); else if (r === 'dodged') answer(TOOK.DODGED);
  else setTimeout(() => answer(TOOK.HIT), BOUT.LATE + 20);         // a press a breath too late may still turn it
}
function fell(m, n) {
  const name = (s) => { const f = n.heroes.get(s); return f ? f.name : 'Somebody'; };
  if (m.q === n.you) { playerCount(HERO_IDS[m.h], 0); if (m.out) say(name(m.p) + ' won this one. Nothing is lost.'); } else if (m.p === n.you && m.out) say(name(m.q) + ' has fallen. Well fought.');
}
/** How a blow between two others, or one of mine, ended. */
function struck(m, n) {
  if (m.q === n.you) { playerCount(HERO_IDS[m.h], m.l); return; }
  const f = n.heroes.get(m.q); if (!f || !f.seen || f.hidden) return;
  const y = Math.max(f.pos.y, heightAt(f.pos.x, f.pos.z)), at = { x: f.pos.x, y: y + 1.7, z: f.pos.z };
  if (m.r === TOOK.PARRIED) fx('ring', { x: f.pos.x, y, z: f.pos.z, radius: 1.6, dur: 0.3, color: '#ffe6a8' });
  if (m.p !== n.you) { if (m.r === TOOK.HIT) spark(f); return; }
  if (m.r === TOOK.HIT) { if (G.settings.dmgNumbers) emit('duel:seen', { ...at, text: '-' + Math.max(1, Math.round(m.f * 100)) + '%', color: '#ffb199' }); }
  else emit('duel:seen', { ...at, text: m.r === TOOK.PARRIED ? 'Parried' : 'Dodged', color: '#fff3d6' });
}
