import { mayDestroy } from '../../../../net/editors.js';
// =============================================================================
// wood/index.js - felling trees for wood (WOOD.md): the hero's blows on a trunk, what everybody sees of it, logs, seeds and the hints.
// It asks the referee: the server's in a shared world, one of its own when alone. Both say the same words back.
//   init(ctx) once   update(dt) late in the frame   plant() from the bag   left(x, z): is that tree standing
// =============================================================================
import { G, on, emit, grant, itemCount, removeItem, heightAt, slopeAt, isReserved, biomeAt } from '../../../../core.js';
import * as world from '../../geography/world.js';
import * as flora from '../../../../rendering/environment/flora.js';
import { atHome } from '../../housing/home/travel.js';
import { damageEnemy } from '../../battles/combat.js';
import { startQuest } from '../../adventure/quests.js';
import { wood as sound } from '../../../../audio/sounds/wood.js';
import { toolOf, used } from '../../equipment/craft/wear.js';
import { WOOD, TREE, KINDS, lengthOf, hpOf } from './rules.js';
import { Trees, PLANTED, kindFor } from './referee.js';
import { TREES } from './trees.js';
import * as look from './look.js';

const { sin, cos, atan2, hypot, min, max, PI } = Math, SEE = 120, NEAR = 3.1;
const rows = new Trees(TREES, null, null);          // only to look trees up by place
const cut = new Map(), hurt = new Map(), saps = new Map(), logs = new Map(), early = [];
let judge = null, clock = 1000, live = null, slow = 0, aim = null, seen = false, armT = 0, retry = 0, ready = false;
const net = () => { const n = G.sys.net; return n && n.live && n.link && !atHome() ? n : null; };
const ms = () => { const n = net(); return n ? n.link.now() : clock; };
const you = () => { const n = net(); return n ? n.you : 0; };
const say = (text, kind = 'info') => emit('toast', { text, kind });
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };
const me = { slot: 0, x: 0, z: 0, here: true, dead: false, away: false };
const axe = () => { const t = toolOf('axe'); return t ? t.bite : 0; };
const treeOf = (i) => { if (i < PLANTED) return TREES[i] || null; const s = saps.get(i); return s ? s.t : null; };
const plantable = (x, z) => heightAt(x, z) > 0.8 && slopeAt(x, z) < 0.5 && !isReserved(x, z, 2);

// ---- alone: the same referee ------------------------------------------------------------------------------------------------------------
const own = {
  blocked: (x, z) => !!(G.sys.raise && G.sys.raise.raisedAt(x, z, 1)),
  ground: plantable, kindAt: (x, z) => kindFor(biomeAt(x, z)), chance: Math.random, who: () => 'me',
  crush(p, x, z, yaw, len) {
    for (const e of G.enemies.slice()) {
      if (!e.alive || e.removed || e.boss || e.external || e.hidden || e.invuln) continue; const dx = e.x - x, dz = e.z - z, along = dx * sin(yaw) + dz * cos(yaw);
      if (along < 0.5 || along > len + 0.5 || Math.abs(dx * cos(yaw) - dz * sin(yaw)) > WOOD.CRUSH_WIDE + (e.radius || 0.5)) continue;
      const n = min(Math.round(e.maxHp * WOOD.CRUSH), Math.floor(e.hp) - 1); if (n > 0) damageEnemy(e, { heroId: G.player.heroId, amount: n, element: 'none', kind: 'proc', poise: 30, heavy: true, noAura: true, x: e.x, y: e.y + 1, z: e.z, ox: x, oz: z });
    }
  },
};
const out = { tell: (p, m) => hear(m), cast: (m) => hear(m), pay: (p, m) => hear(m) };
function tell(o) { const n = net(); if (n) n.link.send({ t: 'wd', ...o }); else if (judge) judge.hear(me, o, clock); }

// ---- the hero's blows ----------------------------------------------------------------------------------------------------------------------
const post = { x: 0, y: undefined, z: 0, r: 0.4, onStrike: () => strike() };
const free = () => G.mode === 'play' && !G.uiHold && !atHome() && !(G.sys.home && G.sys.home.tending) && !(G.sys.carry && G.sys.carry.state());
/** The tree in front of the hero, or -1. Combat can stay active long after a nearby enemy leaves. */
function pick() {
  if (!free()) return -1;
  const P = G.player, x = P.pos.x, z = P.pos.z, now = ms(); let best = -1, bs = 1e9;
  const look1 = (i, t) => { const dx = t[0] - x, dz = t[1] - z, d = hypot(dx, dz) - look.girth(t[2], t[3]), turn = Math.abs(atan2(sin(atan2(dx, dz) - P.yaw), cos(atan2(dx, dz) - P.yaw))); if (d > NEAR || turn > 1.25 || Math.abs(heightAt(t[0], t[1]) - P.pos.y) > 2) return; const s = d + turn * 1.4 - (i === aim ? 0.4 : 0); if (s < bs) { bs = s; best = i; } };
  rows.near(x, z, NEAR + 1, (i) => { if (!cut.has(i) && (hurt.get(i)?.fig || flora.standing(TREES[i][0], TREES[i][1]))) look1(i, TREES[i]); });
  for (const [i, s] of saps) if (!cut.has(i) && now > s.ready) look1(i, s.t);
  return best;
}
// Share one contextual action across nearby trunks. This also works with a bow or touch controls.
const trunk = { id: 'wood:trunk', kind: 'wood', prompt: 'Chop', label: 'Tree', auto: false, enabled: false,
  use() {
    if (!trunk.enabled || aim === null || pick() !== aim) return false;
    strike();
    return true;
  }
};
function target() {
  const i = pick(), L = G.strikeTargets, n = L.indexOf(post);
  if (i < 0) { trunk.enabled = false; if (G.focus === trunk) G.focus = null; aim = null; if (n >= 0) L.splice(n, 1); return; }
  aim = i; const t = treeOf(i); post.x = t[0]; post.z = t[1]; post.r = max(0.3, look.girth(t[2], t[3])); if (n < 0) L.push(post);
  const wasEnabled = trunk.enabled;
  trunk.enabled = !t[4] && mayDestroy();
  if (trunk.enabled) {
    trunk.x = post.x; trunk.z = post.z; trunk.y = heightAt(post.x, post.z); trunk.radius = post.r;
    const left = hurt.get(i)?.left;
    trunk.label = left == null ? 'Tree' : 'Tree · ' + Math.ceil(left * 100) + '%';
    if ((!wasEnabled || slow <= 0) && !G.interactables.includes(trunk)) G.interactables.push(trunk);
    if (!seen && G.quests.flags.woodfirst !== true) {
      seen = true;
      say('Use Chop or attack repeatedly to fell the tree. An axe makes it faster.');
    }
  } else if (G.focus === trunk) G.focus = null;
}
let struck = -Infinity, blockedAt = -Infinity;
function strike() {
  if (aim === null || cut.has(aim) || performance.now() - struck < WOOD.GAP) return; struck = performance.now();
  const t = treeOf(aim), P = G.player.pos; if (!t) return;
  if (!mayDestroy() || t[4]) {
    if (struck - blockedAt > 2800) {
      blockedAt = struck;
      say(!mayDestroy() ? 'Tree cutting is disabled for you in this channel.' : NO.kept, 'warn');
    }
    return;
  }
  const k = axe();
  chop(aim, t, atan2(P.x - t[0], P.z - t[1]), k);
  tell({ a: 'hit', i: aim, k });
}
/** Seen and heard at once; how deep the cut is comes from the referee. */
function chop(i, t, yaw, k) {
  const r = look.girth(t[2], t[3]), y = heightAt(t[0], t[1]) + look.CUT, x = t[0] + sin(yaw) * r, z = t[1] + cos(yaw) * r;
  sound('wood_chop', { x, z, vol: k ? 1 : 0.75, pitch: k ? 1 : 1.15 }); look.chip(t[2], x, y, z, yaw, k ? 9 : 4); if (Math.random() < 0.7) look.shed(t[2], t[0], y + lengthOf(t[2], t[3]) * 0.5, t[1], 1.4 * t[3], 4);
  const h = hurt.get(i); if (h) h.shake = 1; else open(i, t, yaw, 1).shake = 1;
}
function open(i, t, yaw, left) { const h = { t, yaw, left, shake: 0, cut: look.notch(t, yaw), fig: null, at: ms() }; h.cut.set(left); hurt.set(i, h); return h; }
function close(i) { const h = hurt.get(i); if (!h) return; h.cut.done(); if (h.fig) { h.fig.free(); show(i, true); } hurt.delete(i); }

// ---- the referee's word ---------------------------------------------------------------------------------------------------------------------
const NO = {
  kept: 'Village trees are protected. Chop a tree outside World for wood.', young: 'Still growing. Give it a few minutes.', grove: 'This grove is thin already. Let it grow back and try another.',
  theirs: 'Whoever felled the tree picks up first. A moment.', far: 'Too far away.', ground: 'Nothing would grow here.', close: 'Too close to another tree.', many: 'Five of your trees are growing already.', full: 'Enough trees are planted for now.',
};
let noT = 0;
export function hear(m) {
  if (m.a === 'all') { clear(); for (const s of m.saps) sap(s); for (const [i, at, back, yaw] of m.cut) fell(i, at, back, yaw); for (const [i, left] of m.hurt) { const t = treeOf(i); if (t && !cut.has(i)) open(i, t, 0, left); } for (const l of m.logs) lay(l, 0, true); return; }
  if (m.a === 'no') { if (performance.now() - noT < 2500) return; noT = performance.now(); if (aim !== null && m.why !== 'theirs') close(aim); say(m.why === 'tired' ? 'That is enough felling for now. Rest your arms for ' + m.left + (m.left === 1 ? ' minute.' : ' minutes.') : NO[m.why] || 'Not now.', 'warn'); return; }
  if (m.a === 'chip') {
    const t = treeOf(m.i); if (!t) return; const f = m.p === you() ? null : friend(m.p), yaw = f ? atan2(f.pos.x - t[0], f.pos.z - t[1]) : 0; let h = hurt.get(m.i);
    if (f && hypot(G.player.pos.x - t[0], G.player.pos.z - t[1]) < 60) { chop(m.i, t, yaw, m.k); if (m.k && f.shown) { look.arm(f.shown, m.k); f.axeT = performance.now() + 1600; armed.add(f); } h = hurt.get(m.i); }
    if (m.p === you() && (!h?.reported || (h.left > 0.5 && m.left <= 0.5))) {
      say('Tree · ' + Math.round(hpOf(t[3]) * m.left) + ' / ' + hpOf(t[3]) + ' strength left');
    }
    h ||= open(m.i, t, yaw, m.left); h.reported = true; h.left = m.left; h.at = ms(); h.cut.set(m.left); return;
  }
  if (m.a === 'fall') { if (m.p === you()) { if (axe()) used('axe'); if (!G.quests.flags.woodfirst) { G.quests.flags.woodfirst = true; startQuest('sq_roof'); } } fell(m.i, m.at, m.back, m.yaw, m.p); if (m.p === you() && cut.has(m.i)) cut.get(m.i).mine = true; emit('wood:fall', { mine: m.p === you() }); return; }
  if (m.a === 'logs') { const c = cut.get(m.i), t = treeOf(m.i); m.l.forEach((l, k) => lay(l, t ? t[2] : 0, false)); if (c) c.split = true;
    if (c?.mine && m.l.length) {
      // Only request a nearby log. The referee checks ownership and distance before paying.
      const p = G.player.pos, first = m.l.find(([, x, z]) => hypot(p.x - x, p.z - z) <= WOOD.TAKE);
      if (first) tell({ a: 'take', n: first[0] });
      say(first ? 'Pick up the remaining logs for more wood.' : 'Walk up to the fallen logs and take them for wood.');
    }
    return;
  }
  if (m.a === 'gone') { const l = logs.get(m.n); if (!l) return; if (m.p >= 0) { fx('pickup', { x: l.x, y: l.y + 0.4, z: l.z, color: '#f2cf94' }); sound('wood_log', { x: l.x, z: l.z, vol: 0.7 }); } unlay(m.n, l); return; }
  if (m.a === 'back') { stand(m.i); return; }
  if (m.a === 'sap') { const s = sap(m.s); if (m.s[7] === you()) { removeItem('tree_seed', 1); say('Planted. It will be a tree in about ' + Math.round(WOOD.GROW / 60000) + ' minutes.'); } if (s) { fx('dust', { x: s.t[0], y: heightAt(s.t[0], s.t[1]) + 0.1, z: s.t[1], count: 5, scale: 0.7 }); sound('wood_log', { x: s.t[0], z: s.t[1], vol: 0.4, pitch: 1.4 }); } return; }
  if (m.a === 'dead') { unsap(m.i); return; }
  if (m.a === 'got') { for (const [id, n] of m.l) grant(id, n, 'wood'); if (m.n) emit('wood:got', {}); }
}
const armed = new Set();
const friend = (slot) => { const n = net(); const f = n && n.heroes ? n.heroes.get(slot) : null; return f && f.pos && Number.isFinite(f.pos.x) ? f : null; };

function show(i, v) { const t = treeOf(i); if (i < PLANTED) flora.showTree(t[0], t[1], v); }
function solid(i, v) { const t = treeOf(i); if (i < PLANTED) { world.treeSolid(t[0], t[1], v); return; } const s = saps.get(i); if (v && !s.wall) s.wall = world.addObstacle({ x: t[0], z: t[1], r: 0.42 * t[3] }); else if (!v && s.wall) { world.removeObstacle(s.wall); s.wall = 0; } }
function fell(i, at, back, yaw) {
  const t = treeOf(i), was = cut.get(i); if (was && !at) { was.at = 0; was.gone = true; was.back = back; if (was.fig) was.fig.free(); if (was.stump) was.stump.done(); was.fig = was.stump = null; } if (!t || was) return; const h = hurt.get(i); if (h && h.fig) { h.fig.free(); h.fig = null; } if (h) close(i);
  cut.set(i, { t, at, back, yaw, fig: null, stump: null, lean: look.lying(t, yaw), said: 0, gone: ms() - at > WOOD.CREAK + WOOD.FALL + WOOD.LIE + 600 }); show(i, false); const s = saps.get(i); if (s && s.fig) { s.fig.free(); s.fig = null; } if (ms() - at > WOOD.CREAK) solid(i, false);
}
/** It is back: whole, with a little stretch. */
function stand(i) {
  const c = cut.get(i); if (!c) return; if (c.fig) c.fig.free(); if (c.stump) c.stump.done(); cut.delete(i); solid(i, true);
  if (hypot(G.player.pos.x - c.t[0], G.player.pos.z - c.t[1]) < SEE) { const fig = look.figure(c.t); if (fig) { rising.push({ i, t: c.t, fig, k: 0 }); return; } } show(i, true);
}
const rising = [];
function lay([n, x, z, r], k, there) {
  if (logs.has(n)) return; const g = look.log(k), y = heightAt(x, z) + 0.17, dy = heightAt(x + sin(r) * 0.6, z + cos(r) * 0.6) - heightAt(x - sin(r) * 0.6, z - cos(r) * 0.6);
  g.position.set(x, y, z); g.rotation.set(-atan2(dy, 1.2), r, 0, 'YXZ'); root.add(g);
  const it = { id: 'wood:' + n, kind: 'wood', x, y, z, radius: 0.7, prompt: 'Take', label: 'Log', enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => { tell({ a: 'take', n }); return true; } };
  logs.set(n, { x, y, z, g, it, t: there ? 1 : 0 }); G.interactables.push(it);
}
function unlay(n, l) { l.g.removeFromParent(); logs.delete(n); const j = G.interactables.indexOf(l.it); if (j >= 0) G.interactables.splice(j, 1); if (G.focus === l.it) G.focus = null; }
function sap([i, x, z, k, s, at, rdy]) { if (saps.has(i)) return null; const q = { t: [x, z, k, s], at, ready: rdy, fig: null, small: null, wall: 0 }; saps.set(i, q); return q; }
function unsap(i) { const s = saps.get(i); if (!s) return; close(i); const c = cut.get(i); if (c) { if (c.fig) c.fig.free(); if (c.stump) c.stump.done(); cut.delete(i); } solid(i, false); if (s.fig) s.fig.free(); if (s.small) s.small.done(); saps.delete(i); }
function clear() {
  for (const i of [...hurt.keys()]) close(i); for (const [n, l] of [...logs]) unlay(n, l); for (const r of rising.splice(0)) { r.fig.free(); show(r.i, true); }
  for (const [i, c] of [...cut]) if (i < PLANTED) { if (c.fig) c.fig.free(); if (c.stump) c.stump.done(); cut.delete(i); show(i, true); solid(i, true); } for (const i of [...saps.keys()]) unsap(i);
}

// ---- every frame ------------------------------------------------------------------------------------------------------------------------------
function falling(i, c, now, dt) {
  const age = now - c.at, t = c.t, P = G.player.pos, d = hypot(P.x - t[0], P.z - t[1]), len = lengthOf(t[2], t[3]);
  if (!c.stump && c.at && d < SEE && age > WOOD.CREAK) c.stump = look.stump(t, c.yaw + PI);
  if (c.gone) { if (c.stump && d > SEE + 20) { c.stump.done(); c.stump = null; } else if (c.stump && c.back) c.stump.sprout(((now - c.at) / (c.back - c.at) - WOOD.SPROUT) / (1 - WOOD.SPROUT)); return; }
  if (!c.fig) { c.fig = look.figure(t); if (!c.fig) { c.gone = true; solid(i, false); return; } }
  if (c.said < 1) { c.said = 1; if (age < 600) sound('wood_creak', { x: t[0], z: t[1] }); }
  const f = (age - WOOD.CREAK) / WOOD.FALL; let lean = 0.05 * look.soft(max(0, min(1, age / WOOD.CREAK))) + sin(age * 0.05) * 0.006, size = 1, sink = 0;
  if (f > 0) {
    if (c.said < 2) { c.said = 2; solid(i, false); if (f < 0.4) sound('wood_rush', { x: t[0], z: t[1] }); }
    lean = 0.05 + (c.lean - 0.05) * min(1, f) ** 2.7; if (f < 1 && Math.random() < dt * 60) { const h = len * rnd(0.5, 0.95); look.shed(t[2], t[0] + sin(c.yaw) * sin(lean) * h, heightAt(t[0], t[1]) + cos(lean) * h, t[1] + cos(c.yaw) * sin(lean) * h, 1.2, 2); }
    if (f >= 1) {
      const b = (f - 1) * WOOD.FALL / 1000; lean = c.lean - Math.abs(sin(b * 9)) * 0.09 * Math.exp(-b * 6); if (c.said < 3) { c.said = 3; if (f < 1.5) land(t, c.yaw, len, d); }
      const g = (age - WOOD.CREAK - WOOD.FALL - WOOD.LIE + 350) / 500; if (g > 0) { size = max(0.02, 1 - look.soft(min(1, g))); if (c.said < 4) { c.said = 4; for (let k = 0; k < 3; k++) { const h = len * (0.45 + k * 0.2), x = t[0] + sin(c.yaw) * h, z = t[1] + cos(c.yaw) * h; look.shed(t[2], x, heightAt(x, z) + 0.7, z, 1.6 * t[3], 16, 1.6); fx('dust', { x, y: heightAt(x, z) + 0.2, z, count: 4, scale: 1.2 }); } } if (g >= 1) { c.fig.free(); c.fig = null; c.gone = true; return; } }
    }
  }
  look.pose(c.fig, t, c.yaw, lean, { size, sink });
}
const rnd = (a, b) => a + Math.random() * (b - a);
function land(t, yaw, len, d) {
  sound('wood_fall', { x: t[0] + sin(yaw) * len * 0.5, z: t[1] + cos(yaw) * len * 0.5 });
  for (let k = 1; k <= 5; k++) { const h = len * k / 5.4, x = t[0] + sin(yaw) * h, z = t[1] + cos(yaw) * h; fx('dust', { x, y: heightAt(x, z) + 0.15, z, count: 7, scale: 1.1 + k * 0.16 }); if (k > 2) look.shed(t[2], x, heightAt(x, z) + 1, z, 1.7 * t[3], 12, 2.4); }
  fx('landing', { x: t[0] + sin(yaw) * len * 0.7, y: heightAt(t[0] + sin(yaw) * len * 0.7, t[1] + cos(yaw) * len * 0.7), z: t[1] + cos(yaw) * len * 0.7, scale: 1.5 });
  if (G.sys.fx && G.sys.fx.shake && d < 28) G.sys.fx.shake(0.22 * (1 - d / 32), 0.4);
}
const seat = (h, fig) => { if (h.seated) return; h.seated = true; h.cut.seat(fig.bark(h.yaw, look.CUT, look.girth(h.t[2], h.t[3]) * 3.5)); };
/** A blow goes through the whole tree. */
function shaking(i, h, dt, now) {
  h.cut.update(dt); if (now - h.at > WOOD.HEAL) { close(i); return; }
  if (h.shake <= 0) { if (h.fig) { h.fig.free(); h.fig = null; show(i, true); } return; }
  h.shake = max(0, h.shake - dt * 2.6); if (i >= PLANTED) { const s = saps.get(i); if (s && s.fig) seat(h, s.fig); return; }
  if (!h.fig) { h.fig = look.figure(h.t); if (!h.fig) return; show(i, false); look.pose(h.fig, h.t, 0, 0); seat(h, h.fig); } look.pose(h.fig, h.t, h.yaw + PI, sin((1 - h.shake) * 21) * 0.03 * h.shake * (1.6 - h.left * 0.6));
}
function growing(i, s, now) {
  if (cut.has(i)) return; const d = hypot(G.player.pos.x - s.t[0], G.player.pos.z - s.t[1]), v = min(1, max(0, (now - s.at) / (s.ready - s.at))), far = d > SEE;
  if (far || v > 0.3) { if (s.small) { s.small.done(); s.small = null; } } else { s.small ||= look.seedling(s.t[0], s.t[1]); s.small.size(v / 0.3); }
  if (far || v <= 0.3) { if (s.fig) { s.fig.free(); s.fig = null; } } else { s.fig ||= look.figure(s.t); if (s.fig && s.drawn !== v) { s.drawn = v; look.pose(s.fig, s.t, 0, 0, { size: 0.16 + 0.84 * look.soft((v - 0.3) / 0.7) }); } if (!s.fig) s.drawn = -1; }
  if (v >= 1 && !s.wall) solid(i, true);
}
function reset() { clear(); trunk.enabled = false; aim = null; judge = net() ? null : new Trees(TREES, out, own); }
export function update(dt) {
  if (G.mode === 'title' || G.mode === 'boot') return;
  if (!ready) {
    if ((retry -= dt) > 0) return;
    retry = 1;
    ready = TREES.length > 0 && flora.treeList().length > 0;
    if (!ready) return;
  }
  clock += dt * 1000; const n = net(), room = n ? n.room + ':' + n.you : ''; if (room !== live) { live = room; reset(); for (const m of early.splice(0)) if (n) hear(m); }
  const now = ms(), P = G.player.pos; me.x = P.x; me.z = P.z; me.dead = G.mode === 'dead'; if (judge) judge.tick(clock, [me]);
  target(); const lv = aim !== null && !treeOf(aim)?.[4] && mayDestroy() && !G.combat.inCombat ? axe() : 0; if (lv && performance.now() - struck < 1500) armT = performance.now() + 900; look.arm(G.player.hum, performance.now() < armT && !G.combat.inCombat ? max(1, axe()) : 0);
  for (const f of armed) if (performance.now() > f.axeT) { armed.delete(f); if (f.shown) look.arm(f.shown, 0); }
  for (const [i, h] of hurt) shaking(i, h, dt, now);
  for (const [i, c] of cut) falling(i, c, now, dt);
  for (const [i, s] of saps) growing(i, s, now);
  for (let k = rising.length - 1; k >= 0; k--) { const r = rising[k]; r.k += dt / 1.1; if (r.k >= 1) { r.fig.free(); show(r.i, !cut.has(r.i)); rising.splice(k, 1); continue; } look.pose(r.fig, r.t, 0, sin(r.k * 14) * 0.02 * (1 - r.k), { size: 0.2 + 0.8 * look.back(r.k) }); }
  if ((slow -= dt) <= 0) { slow = 0.5; for (const l of logs.values()) if (!G.interactables.includes(l.it)) G.interactables.push(l.it); }
  look.update(dt);
}
/** From the bag: a seed goes into the ground in front of the hero. */
export function plant() {
  const P = G.player, x = P.pos.x + sin(P.yaw) * 1.6, z = P.pos.z + cos(P.yaw) * 1.6;
  if (itemCount('tree_seed') < 1) return { ok: false, reason: 'You have no tree seeds. Felled trees drop one now and then.' };
  if (atHome() || P.state !== 'ground' || !plantable(x, z)) return { ok: false, reason: NO.ground };
  tell({ a: 'plant', x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 }); return { ok: true };
}
/** The first house (quest sq_roof): one in my own village, or one I gave materials to. */
const gave = new Set();
function house(m) {
  if (G.quests.flags.woodhouse || !m) return; if (m.a === 'gave' && !m.mend) { gave.add(m.i + ':' + m.n); return; } if (m.a !== 'built') return;
  const V = G.sys.village, v = V && V.get ? V.get(m.i) : null, b = v && v.b.find((q) => q.n === m.n); if (b && b.k === 'house' && (v.me || gave.has(m.i + ':' + m.n))) {
    G.quests.flags.woodhouse = true; const q = G.quests.active.sq_roof;
    if (q && q.step === 0) { q.step = 1; q.prog = [0]; }          // whoever gave the wood away as they found it never held 16 at once: the house counts
    emit('inv:changed', {});
  }
}
let root = null;
export function init(ctx) {
  root = ctx.scene; look.init(ctx);
  on('net:wd', (m) => { const n = net(); if (n && n.room + ':' + n.you !== live) early.push(m); else hear(m); });
  on('net:vil', house);
  on('mode:changed', () => { if (G.mode === 'title') { clear(); live = null; } });
}
/** For the console and tests. */
export const debug = {
  state: () => ({ live, aim, cut: [...cut].map(([i, c]) => ({ i, x: c.t[0], z: c.t[1], yaw: c.yaw, back: c.back, gone: c.gone })), hurt: [...hurt].map(([i, h]) => [i, h.left]), saps: saps.size, logs: [...logs].map(([k, l]) => [k, l.x, l.z]) }),
  near: (x = G.player.pos.x, z = G.player.pos.z, r = 40) => { const l = []; rows.near(x, z, r, (i) => l.push([i, ...TREES[i]])); return l.sort((a, b) => hypot(a[1] - x, a[2] - z) - hypot(b[1] - x, b[2] - z)); },
  bake, judge: () => judge,
};
/** The trees that really stand here, as rows of trees.js: to compare with tools/trees.mjs. */
export function bake() { return flora.treeList().map((q) => [Math.round(q.x * 100) / 100, Math.round(q.z * 100) / 100, KINDS.indexOf(q.kind), Math.round(q.scale * 100) / 100]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); }
export { TREE };
