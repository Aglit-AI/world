// =============================================================================
// townlife/index.js - villagers can be hurt: which of my blows met whom, how much health everybody has, who is down and when they are back.
// The rules are in rules.js. In a shared world the server runs them (referee.js) and this file only reports and shows; alone they run here.
// How people behave (words, shoves, running, falling, getting up) stays in townfight.js, which gets it through `T` (start()).
//
// combat.js tells: swing(), shot(), area(). carry/ tells: 'carry:struck'. ui.js draws `bars` like the bars of monsters.
// Nobody who is attacked stops talking or trading. Only while they are down does their prompt say when they are back.
// =============================================================================
import { G, on, emit, angleDelta, heroStats, skillScale, activeHeroId } from '../../../../core.js';
import { HERO_IDS } from '../../content/data.js';
import { ELEMENTS_NET, HIT_KINDS } from '../../../../net/protocol.js';
import { LIFE, Town, isYoung } from './rules.js';
import { Justice, isBrave } from './witness.js';

const BODY = 0.4, HIGH = 1.7;
const net = () => { const n = G.sys.net; return n && n.live ? n : null; };
const me = () => { const n = net(); return n ? n.you : 0; };
let own = null, T = null, wasLive = false, tickT = 0, sentRun = -9, justice = new Justice(), enoughT = -9999;
const view = new Map();                              // id -> { hp, back, since }  what is known now; back and since in performance.now() ms, 0 = up
/** Shaped like monsters, for ui.js: everybody who is hurt and up. */
export const bars = [];

export const isDown = (id) => { const v = view.get(id); return !!v && v.back > 0; };
/** Villagers who are down: [[id, ms since they fell]] */
export function* downs() { const t = performance.now(); for (const [id, v] of view) if (v.back) yield [id, t - v.since]; }
export const share = (id) => { const v = view.get(id); return v ? v.hp / LIFE.MAX : 1; };
export const backIn = (id) => { const v = view.get(id); return v && v.back ? Math.max(1, Math.ceil((v.back - performance.now()) / 1000)) : 0; };
const find = (id) => { for (const n of G.npcs || []) if (n.id === id) return n; return null; };
function mine() { if (!own || own.size !== G.npcs.length) { const t = new Town(G.npcs.map((n) => ({ id: n.id, child: isYoung(n.def) }))); if (own) t.hurt = own.t.hurt; own = { t, size: G.npcs.length }; } return own.t; }

// ---- my blows ----------------------------------------------------------------------------------------------------------------
const open = (n) => n && n.visible && n.humanoid && n.humanoid.root.visible && !isDown(n.id);
const top = (n) => n.y + ((n.humanoid && n.humanoid.height) || HIGH);
/** The hero's normal damage, as combat.js works it out for a monster without armour. x, z: where the push comes from. */
function blow(n, heroId, kind, mult, amount, element, x, z) {
  const st = heroStats(heroId), h = G.party.heroes[heroId]; if (!st || !h) return;
  const el = element || 'none', plain = kind === 'reaction' || kind === 'dot', crit = !plain && Math.random() < st.crit;
  const raw = amount !== undefined && amount !== null ? amount : st.atk * (mult || 0) * (kind === 'skill' ? skillScale(h.skillLv || 1) : kind === 'ult' ? skillScale(h.ultLv || 1) : 1);
  const dmg = Math.round(raw * (1 + (el === 'none' ? st.physBonus : st.elem[el] || 0)) * (crit ? 1 + st.critDmg : 1) * (0.95 + Math.random() * 0.1));
  if (!(dmg > 0)) return;
  const y = Math.atan2(n.x - x, n.z - z), k = HIT_KINDS.indexOf(kind), hi = HERO_IDS.indexOf(heroId); if (k < 0 || hi < 0) return;
  spark(n, el, crit);
  const N = net();
  if (N) { if (N.vh) N.vh({ i: n.id, k, h: hi, el: Math.max(0, ELEMENTS_NET.indexOf(el)), n: dmg, f: crit ? 1 : 0, y }); return; }
  if (isYoung(n.def)) { if (performance.now() - sentRun > 1500) { sentRun = performance.now(); hear({ a: 'run', i: n.id, y, p: 0 }); } return; }
  const r = mine().hit(n.id, 0, dmg, st.level, kind, Date.now());
  if (r && !r.fell) hear({ a: 'hit', i: n.id, hp: r.hp, d: r.d, p: 0, f: crit ? 1 : 0 });
  if (!r || !r.fell) return;
  hear({ a: 'down', i: n.id, p: 0, d: r.d, ms: 0 });
  const saw = justice.fell(n, 0, upAndAbout(), Date.now()); if (saw) hear({ a: 'saw', ...saw });
}
/** Alone: everybody who can see something, where they really are. */
function* upAndAbout() { for (const n of G.npcs) if (open(n)) yield { id: n.id, child: isYoung(n.def), brave: isBrave(n.def), x: n.x, z: n.z, yaw: n.yaw }; }
/** The hero of this window has had a fair beating: the lesson is over. */
export function enough() {
  const N = net(), t = performance.now(); if (t - enoughT < 2500) return; enoughT = t;
  if (N) { if (N.vh) N.vh({ b: 1 }); } else { const over = justice.end(0, 'beaten'); if (over) hear({ a: 'calm', ...over }); }
}
function spark(n, element, crit) {
  try { G.sys.fx.spawn('hitSpark', { x: n.x, y: n.y + 1.1, z: n.z, element, crit, scale: 0.9 }); } catch (_) { /* only looks */ }
  try { G.sys.audio.play('hit', { x: n.x, z: n.z, vol: 0.8 }); } catch (_) { /* only sound */ }
  if (G.time.hitstop < 0.03) G.time.hitstop = 0.03;
}
/** Only assist a deliberate attack aimed straight at a visible adult. Keep the point
 * separate from enemy ids so quest villagers never enter the monster/loot systems. */
export function ahead(yaw, ranged = false) {
  const p = G.player.pos;
  let best = null, score = Infinity;
  for (const n of G.npcs) {
    if (!open(n) || isYoung(n.def) || Math.abs(n.y - p.y) > 3) continue;
    const dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz);
    if (d > (ranged ? 16 : 3.6)) continue;
    const angle = Math.abs(angleDelta(yaw, Math.atan2(dx, dz)));
    if (angle > (ranged ? Math.min(0.45, 1.5 / d) : 0.7)) continue;
    const rank = d + angle * (ranged ? 12 : 2);
    if (rank < score) { best = n; score = rank; }
  }
  return best && { x: best.x, y: best.y + (top(best) - best.y) * 0.55, z: best.z, radius: BODY };
}
/** One hit of a move with a shape: inside(x, z, pad) is combat.js's own test. */
export function swing(act, hit, element, y, inside) {
  if (G.mode !== 'play' || !(hit.mult > 0)) return;
  G.sys.wildlife?.pets.hitPet(y,inside);
  for (const n of G.npcs) if (open(n) && Math.abs(n.y - y) < 3.5 && inside(n.x, n.z, BODY)) blow(n, act.heroId, act.kind, hit.mult, undefined, element, G.player.pos.x, G.player.pos.z);
}
/** A shot of mine moved from (x, y, z) by (sx, sy, sz). Returns how far along (0..1) it met somebody before `before`, or -1. */
export function shot(pr, x, y, z, sx, sy, sz, before) {
  if (G.mode !== 'play') return -1;
  let best = null, bt = before; const l2 = sx * sx + sz * sz, r = pr.radius + BODY;
  for (const n of G.npcs) {
    if (!open(n)) continue;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((n.x - x) * sx + (n.z - z) * sz) / l2)) : 1, cy = y + sy * t;
    if (t >= bt || Math.hypot(x + sx * t - n.x, z + sz * t - n.z) > r || cy < n.y - pr.radius - 0.2 || cy > top(n) + pr.radius) continue;
    bt = t; best = n;
  }
  if (!best && !(pr.aoe>0) && G.sys.wildlife?.pets.hitPet(y,(px,pz,pad)=>{
    const t=l2>0 ? Math.max(0,Math.min(1,((px-x)*sx+(pz-z)*sz)/l2)) : 1;
    if (t>=bt || Math.hypot(x+sx*t-px,z+sz*t-pz)>pad+pr.radius) return false;
    bt=t; return true;
  },true)) return bt;
  if (!best) return -1;
  if (!(pr.aoe > 0)) blow(best, pr.heroId, pr.kind, pr._mult, pr._amount, pr.element, x, z);      // a bursting shot hurts through area() alone
  return bt;
}
/** A burst or one beat of a lasting field. spec: combat.js's { heroId, mult, amount, element, kind }. */
export function area(x, y, z, radius, spec) {
  if (G.mode !== 'play' || !(spec.mult > 0 || spec.amount > 0)) return;
  for (const n of G.npcs) if (open(n) && Math.hypot(n.x - x, n.z - z) <= radius + BODY && Math.abs(n.y - y) < radius + 3) blow(n, spec.heroId, spec.kind || 'normal', spec.mult, spec.amount, spec.element, x, z);
}
/** Something I threw met them (src/mechanics/carry/impact.js). Soft, living things do not hurt. */
function thrown(e) {
  if (!e || e.live || !open(e.npc)) return;
  const p = G.player.pos; blow(e.npc, activeHeroId(), 'proc', Math.min(1.4, 0.15 + (e.kg || 1) * (e.speed || 5) / 160), undefined, 'none', p.x, p.z);
}

// ---- what the rules decided -----------------------------------------------------------------------------------------------------
const seen = (id) => { let v = view.get(id); if (!v) view.set(id, v = { hp: LIFE.MAX, back: 0, since: 0 }); return v; };
function fill(rows, fresh) { const t = performance.now(); view.clear(); for (const [id, hp, ms] of rows) Object.assign(seen(id), { hp, back: ms ? t + ms : 0, since: ms ? (fresh ? t : t - LIFE.DOWN + ms) : 0 }); }
/** Where a player is, for those who are after them; null when they are not here. */
export function whereIs(slot) { const n = net(); if (!n || slot === n.you) return G.player.pos; const f = n.heroes.get(slot); return f ? f.pos : null; }
export function hear(m) {
  if (m.a === 'all') {
    // Welcome data can arrive before the first shared frame. Don't clear it on that frame.
    wasLive = true; justice = new Justice();
    return fill(m.l, false);
  }
  if (m.a === 'mend') { for (const [id, hp] of m.l) if (hp >= LIFE.MAX) view.delete(id); else seen(id).hp = hp; return undefined; }
  if (m.a === 'back') { for (const id of m.l) view.delete(id); return undefined; }           // townfight.js sees it and lets them get up
  if (m.a === 'saw') return T.saw(m, m.p === me());
  if (m.a === 'calm') return T.calm(m, m.p === me());
  const n = find(m.i), by = m.p === me(), p = whereIs(m.p); if (!n) return undefined;
  if (m.a === 'run') return T.run(n, m.y, by);
  const v = seen(m.i), was = v.hp; v.hp = m.a === 'down' ? 0 : m.hp;
  if (by && G.settings.dmgNumbers) emit('townlife:hurt', { d: m.d, crit: !!m.f, x: n.x, y: top(n) - 0.3, z: n.z });
  if (m.a === 'down' && !m.ms) { view.delete(m.i); return T.fell(n, by, true); }
  if (m.a === 'down') { v.since = performance.now(); v.back = v.since + m.ms; return T.fell(n, by); }
  return T.hurt(n, { by, from: p, was: was / LIFE.MAX, now: v.hp / LIFE.MAX });
}

function lessons() {
  if (!justice.after.size) return;
  const at = { x: G.player.pos.x, z: G.player.pos.z, dead: G.mode === 'dead' };
  for (const over of justice.tick(Date.now(), () => at)) hear({ a: 'calm', ...over });
}
// ---- once a frame ----------------------------------------------------------------------------------------------------------------
export function update(dt) {
  const live = !!net();
  if (live !== wasLive) { wasLive = live; justice = new Justice(); if (live) view.clear(); else if (G.npcs.length) fill(mine().rows(Date.now()), false); }
  if (!live && G.npcs.length && (tickT -= dt) <= 0) { tickT = 1; const r = mine().tick(Date.now()); if (r.mend.length) hear({ a: 'mend', l: r.mend }); if (r.back.length) hear({ a: 'back', l: r.back }); lessons(); }
  bars.length = 0;
  for (const [id, v] of view) {
    if (v.back || v.hp >= LIFE.MAX) continue;
    const n = find(id); if (!n || !open(n)) continue;
    const b = v.bar || (v.bar = { id: 'npc_' + id, alive: true, aggro: true, elite: false, maxHp: LIFE.MAX, name: n.def.name });
    b.x = n.x; b.y = n.y; b.z = n.z; b.height = ((n.humanoid && n.humanoid.height) || HIGH) - 0.45; b.hp = v.hp; bars.push(b);
  }
}
/** Townfight: { hurt(npc, how), run(npc, yaw, mine), fell(npc, mine), saw(message, mine), calm(message, mine) } */
export function start(hooks) {
  T = hooks;
  on('net:vh', hear); on('carry:struck', thrown);
  on('game:start', () => { own = null; justice = new Justice(); if (!net()) view.clear(); });
  G.sys.townlife = { ahead, swing, shot, area, bars, isDown, share, backIn };
}
