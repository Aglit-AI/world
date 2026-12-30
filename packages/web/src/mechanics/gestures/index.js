// =============================================================================
// gestures/index.js - everyday movements: holding and using things, and gestures. GESTURES.md describes it.
//   G.sys.gestures.act(who, id, opts)   one simple call for every other part of the game. who: a Humanoid, or 'me'
//   G.sys.gestures.stop(who)            ends it softly          .playing(who) -> id or ''
//   G.sys.gestures.start(id)            what the wheel does: the movement, or in a fight or on the run only its picture; the others see the same
//   G.sys.gestures.toggle()             opens or closes the row of faces (quick.js), from where the wheel is one step away
// main.js loads this file on its own: without it nobody gestures and nothing else changes.
// =============================================================================
import { G, on, emit } from '../../core.js';
import { stowWeapon } from '../../characters/player.js';
import { MOVES } from './moves.js';
import * as engine from './engine.js';
import * as wheel from './wheel.js';
import * as heads from './heads.js';
import * as quick from './quick.js';
import { faceOf } from './faces.js';
import { jobOf, setJob } from './jobs.js';

export { setJob };
export const toggle = quick.toggle;
export { quick, heads };
const say = (text) => emit('toast', { text, kind: 'info' });
const me = () => G.player.hum, body = (who) => (who === 'me' ? me() : who && who.humanoid ? who.humanoid : who);
const live = () => { const n = G.sys.net; return n && n.live && n.link ? n : null; };
const tell = (o) => { const n = live(); return !!n && n.link.send({ t: 'gest', ...o }) !== false; };
const mine = { h: null, id: '', told: false, meet: null, mate: null, npc: null };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let asked = -1, askedId = '';

export function act(who, id, opts) { const h = body(who); return !!h && engine.play(h, id, opts); }
export const playing = (who) => engine.playing(body(who));
export function stop(who, fast) { const h = body(who); if (!h) return; engine.stop(h, fast); }

// ---- the player's own ------------------------------------------------------------------------------------------------------------
/** The body is busy: a fight, a run, the air, water, a ride, full hands, another shape. Then a gesture is only its picture over the head. */
function busy(m) {
  const P = G.player, h = me(), v = P.vel;
  return !h || !h.skin || G.mode !== 'play' || !!P.shape || P.state !== 'ground' || (!!P.ride && !m.walk) || !!P.seat || !!(G.combat && G.combat.inCombat) || !!h.heldArms || (!m.walk && !!v && Math.hypot(v.x, v.z) > 1.5);
}
/** Never a refusal and never a message; only the rate has a limit. */
const picture = (id) => G.mode === 'play' && heads.say(faceOf(id));
export function start(id) {
  const m = MOVES[id]; if (!m) return false;
  if (mine.id === id) { end(); return true; }                                              // choosing it again puts it away
  if (busy(m)) return picture(id);
  if (m.two) return invite(id);
  if (!begin(id, null)) return picture(id);
  mine.told = tell({ a: 'do', id }); return true;
}
function begin(id, mate) {
  const h = me(); if (!h.stowed) stowWeapon(h, true);
  G.player.vel && ((G.player.vel.x = 0), (G.player.vel.z = 0));
  if (!engine.play(h, id, { mate })) return false;
  mine.h = h; mine.id = id; mine.mate = mate; return true;
}
function end(fast) {
  if (!mine.id) return; if (mine.h) engine.stop(mine.h, fast);
  if (mine.told || mine.mate) tell({ a: 'do', id: 0 });
  if (mine.npc && mine.npc.humanoid) engine.stop(mine.npc.humanoid, fast);
  mine.id = ''; mine.h = mine.meet = mine.mate = mine.npc = null; mine.told = false;
}
const tall = (h) => h.height * h.root.scale.y;

// ---- gestures for two --------------------------------------------------------------------------------------------------------------
/** Offer it to whoever stands in front: a player answers for themselves, townsfolk are glad of a high five or a toast. */
function invite(id) {
  const P = G.player, n = live(); let best = null, bs = 3.3;
  const look = (pos, who, kind) => { const dx = pos.x - P.pos.x, dz = pos.z - P.pos.z, d = Math.hypot(dx, dz); if (d > 3.3 || Math.abs(pos.y - P.pos.y) > 1) return; const s = d + Math.abs(wrap(Math.atan2(dx, dz) - P.yaw)) * 0.5; if (s < bs + 1.6 && (!best || s < best.s)) best = { s, who, kind }; };
  if (n) for (const f of n.heroes.all()) if (f.shown && f.visible && !f.dead && f.state === 'ground' && !f.rideH) look(f.pos, f, 'player');
  if (id !== 'hug') for (const q of G.npcs || []) if (q.visible && q.humanoid && q.humanoid.skin) look(q, q, 'npc');
  if (!best) return picture(id);                                                            // nobody close: they still see it from afar
  if (best.kind === 'player') { if (tell({ a: 'ask', to: best.who.slot, id })) { asked = best.who.slot; askedId = id; say('You offer ' + best.who.name + ' ' + WORDS[id] + '.'); } return true; }
  const q = best.who, yaw = Math.atan2(q.x - P.pos.x, q.z - P.pos.z), two = MOVES[id].two * (tall(me()) + tall(q.humanoid)) / 3.2, mate = { d: two, k: 1 }, other = { d: two, k: 1 };
  if (!begin(id, mate)) return picture(id);
  mate.k = tall(q.humanoid) / tall(me()); other.k = 1 / mate.k; q.yaw = yaw + Math.PI; engine.play(q.humanoid, id, { mate: other, quiet: true });
  mine.npc = q; mine.meet = { x: q.x - Math.sin(yaw) * two, z: q.z - Math.cos(yaw) * two, yaw, t: 0.5, of: () => q, other }; return true;
}
const WORDS = { highfive: 'a high five', hug: 'a hug', toast: 'a toast' };
let from = -1;
function together(m) {
  const n = live(); if (!n) return; const a = m.p === n.you, b = m.q === n.you;
  if (!a && !b) { pair(n.heroes.get(m.p), n.heroes.get(m.q), m.id); return; }
  const f = n.heroes.get(a ? m.q : m.p); asked = -1; wheel.forget();
  if (!f || !f.shown || busy(MOVES[m.id])) { tell({ a: 'do', id: 0 }); return; }
  end(); const yaw = a ? m.m[2] : wrap(m.m[2] + Math.PI), two = MOVES[m.id].two * (tall(me()) + tall(f.shown)) / 3.2, mate = { d: two, k: tall(f.shown) / tall(me()) };
  if (!begin(m.id, mate)) { tell({ a: 'do', id: 0 }); return; }
  mine.meet = { x: m.m[0] - Math.sin(yaw) * two / 2, z: m.m[1] - Math.cos(yaw) * two / 2, yaw, t: 0.5, of: () => f.pos, slot: f.slot };
  f.gs = { id: m.id, mate: { d: two, k: 1 / mate.k, of: () => G.player.pos }, fresh: true };
}
function pair(a, b, id) { if (!a || !b) return; const d = MOVES[id].two; a.gs = { id, mate: { d, k: 1, of: () => b.pos, other: b }, fresh: true }; b.gs = { id, mate: { d, k: 1, of: () => a.pos, other: a }, fresh: true }; }
/** The last step towards each other, then the distance as it really is. */
function meet(dt) {
  const g = mine.meet, P = G.player; if (!g) return;
  if (g.t > 0) { const k = Math.min(1, dt / g.t); g.t -= dt; P.pos.x += (g.x - P.pos.x) * k; P.pos.z += (g.z - P.pos.z) * k; P.yaw = wrap(P.yaw + wrap(g.yaw - P.yaw) * k); }
  const o = g.of(); if (o && mine.mate) { mine.mate.d = Math.max(0.15, Math.hypot(o.x - P.pos.x, o.z - P.pos.z)); if (g.other) g.other.d = mine.mate.d; if (mine.mate.d > 2.6 && g.t <= 0) end(); }
}

on('net:gest', (m) => {
  const n = live(); if (!n) return;
  if (m.t === 'emo') { const f = n.heroes.get(m.p); if (f && !f.hidden) heads.show(m.p, m.n); return; }
  if (m.t === 'gestask') { const f = n.heroes.get(m.p); if (!f || f.hidden || !MOVES[m.id] || busy(MOVES[m.id])) { tell({ a: 'no', to: m.p }); return; } from = m.p; wheel.offer(f.name + ' offers you ' + WORDS[m.id] + '.'); return; }
  if (m.t === 'gestno') { if (m.p === asked) { asked = -1; say('Not this time.'); } return; }
  if (!MOVES[m.id] && m.id !== 0) return;
  if (m.q !== undefined) { together(m); return; }
  const f = n.heroes.get(m.p); if (!f) return;
  f.gs = m.id ? { id: m.id, fresh: true } : null;
  if (!m.id && mine.meet && mine.meet.slot === m.p && MOVES[mine.id] && mine.h && mine.h.gest && mine.h.gest.raw < 0.99) end(true);     // they stepped back before it began
});

/** Friends: whatever they said they do, on the body that stands for them now. */
function friends() {
  const n = live(); if (!n) return;
  for (const f of n.heroes.all()) {
    const h = f.shown, g = f.gs; if (f.gsH && f.gsH !== h) { engine.clear(f.gsH); f.gsH = null; }
    if (!h || !h.skin) continue; const now = engine.playing(h);
    if (f.rideH) { if (!now && f.dist < 45) { engine.play(h, 'reins', { quiet: true }); f.gsH = h; } continue; }
    if (now === 'reins') engine.stop(h);
    if (!g || f.dead || f.hidden) { if (now && f.gsH === h && f.gsNow) { engine.stop(h); f.gsNow = ''; } continue; }
    if (g.mate && g.mate.of) { const o = g.mate.of(); g.mate.d = Math.max(0.15, Math.hypot(o.x - f.pos.x, o.z - f.pos.z)); if (g.mate.other && g.mate.other.shown) g.mate.k = tall(g.mate.other.shown) / tall(h); }
    if (f.dist > 60) continue;
    if (g.fresh) { g.fresh = false; if (!h.stowed && !(f.actT > 0)) stowWeapon(h, true); if (engine.play(h, g.id, { mate: g.mate })) { f.gsH = h; f.gsNow = g.id; } }
    else if (!now && !MOVES[g.id].dur && f.state === 'ground' && (f.speed < 0.3 || MOVES[g.id].walk) && !h.atk && !h.gest) { if (engine.play(h, g.id)) { f.gsH = h; f.gsNow = g.id; } }
  }
}

// ---- townsfolk ----------------------------------------------------------------------------------------------------------------------
// Art visitors take in the sculpture between walks. Their ordinary jobs
// resume as soon as the resident is released from the installation.
const admiring = {work:['think','point'],talk:['think','point','laugh']};
const MOST = 5, REACH = 34; let folkT = 0, lineWas = '';
function folk(dt) {
  if ((folkT -= dt) > 0) return; folkT = 0.4;
  const p = G.player.pos, near = [], sky = G.sys.weather, rain = !!(sky && sky.now && sky.now().rain > 0.25);
  const talks = G.dialogue && G.dialogue.active, line = talks ? G.dialogue.speaker + '|' + G.dialogue.text.slice(0, 24) : '', fresh = line !== lineWas; lineWas = line;
  for (const q of G.npcs || []) {
    const h = q.humanoid; if (!h || !h.skin || !q.visible || !h.root.visible) continue; const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (mine.npc === q) continue;
    if (d > REACH) { if (h.gest) engine.clear(h); continue; } near.push([d, q, h]);
  }
  near.sort((a, b) => a[0] - b[0]);
  near.forEach(([d, q, h], i) => {
    const s = q._hands || (q._hands = { wait: 1 + Math.random() * 5, last: '', on: 0 }), J = q.def?.routine?.artVisitor ? admiring : jobOf(q.id, q.def && q.def.title), now = engine.playing(h), speaking = talks && (q._anim === 'talk' || G.dialogue.speaker === q.id);
    if (h.chatBeat) {
      if (now && !s.talk) engine.stop(h);
      s.wait = 2.5;
      return;
    }
    if (speaking || (d < 6 && q._anim === 'talk')) {                                        // a gesture with some lines, never the same twice running
      if (now && !s.talk) { engine.stop(h); return; }
      if (fresh && !h.gest && Math.random() < 0.55) { const l = J.talk.filter((x) => x !== s.last), id = l[Math.random() * l.length | 0]; if (id && engine.play(h, id, { dur: MOVES[id].dur || 3, quiet: true })) { s.last = id; s.talk = true; } }
      return;
    }
    if (talks && d < 4) { if (now) engine.stop(h); s.wait = 2.5 + Math.random() * 4; return; }      // listening: work rests until the talk is over
    if (h.gest) { s.on -= 0.4; if (now && (s.on <= 0 || i >= MOST) && !s.talk) { engine.stop(h); s.wait = 2.5 + Math.random() * 5; } return; }
    if (s.on > 0.4) s.wait = 3 + Math.random() * 4; s.on = 0;                                 // knocked out of it (a hit): not again at once
    s.talk = false; s.wait -= 0.4; if (s.wait > 0 || i >= MOST || h.heldArms || (h.anim !== 'idle' && h.anim !== 'talk')) return;       // nobody takes out a bell while falling over
    const l = J.work.filter((x) => x !== s.last || J.work.length < 2); let id = l[Math.random() * l.length | 0]; if (rain && !(q.def && q.def.rainHat) && !/smith|cook/i.test(q.def && q.def.title || '')) id = Math.random() < 0.7 ? 'umbrella' : 'cloak';
    if (engine.play(h, id)) { s.last = id; s.on = MOVES[id].dur || 11 + Math.random() * 12; } else s.wait = 3;
  });
}

// ---- every frame ----------------------------------------------------------------------------------------------------------------------
export function init() {
  heads.init((n) => { const w = live(); if (w) w.link.send({ t: 'emo', n }); }, (slot, out) => {
    const n = live(), f = n && n.heroes.get(slot), h = f && f.shown; if (!f || f.hidden || !(f.seen || f.far)) return null;
    if (h && h.root.visible && h.headPos && !f.dead) { h.headPos(out); out.y += 0.3; return out; } return n.heroes.headOf(f, out);
  });
  quick.init(wheel.toggle);
  wheel.init(start, (yes) => { if (from >= 0) tell({ a: yes ? 'yes' : 'no', to: from }); from = -1; });
  on('mode:changed', () => { if (G.mode !== 'play' && G.mode !== 'menu') end(true); if (G.mode === 'title') wheel.close(); });
  for (const e of ['player:jump', 'player:dash', 'player:teleport', 'hero:down']) on(e, () => end(true));
}
let hpWas = 0, whoWas = '';
export function update(dt) {
  wheel.update(dt); heads.update(dt); quick.update(dt);
  const P = G.player, h = me();
  const id = P.heroId, st = G.party && G.party.heroes && G.party.heroes[id], hp = st ? st.hp : 0; if (id === whoWas && hp < hpWas - 0.5) end(true); hpWas = hp; whoWas = id;     // a blow ends it at once
  if (mine.id) {
    const m = MOVES[mine.id];
    if (mine.h !== h) { engine.clear(mine.h); end(); }
    else if (!h.gest) { mine.told = mine.told && !m.dur; end(); }
    else if (P.state !== 'ground' || h.heldArms || (P.ride && !m.walk) || (P.speed > 0.6 && !m.walk && !(mine.meet && mine.meet.t > 0))) end(P.state !== 'ground');
    else meet(dt);
  }
  if (h && h.skin) { const now = engine.playing(h); if (P.ride && !now && !h.gest && !h.heldArms) engine.play(h, 'reins', { quiet: true }); else if (!P.ride && now === 'reins') engine.stop(h); }
  friends(); if (G.mode === 'play' || G.mode === 'dialogue') folk(dt);
}
/** For the Try things panel and for tests. */
export const names = () => Object.keys(MOVES);
