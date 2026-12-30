// =============================================================================
// kevins/index.js: the slime factory in the game (KEVINS.md). Alone it talks to a Kevins of its own (rules.js); in a shared world the same words
// go to the server (server/kevins.mjs), so everybody sees the same machine at work and the same Kevins.
//   init(ctx) once · update(dt) every frame, after everybody moved
// Lifting goes through carry/ (addKind). Kevins that live with the player are in the save: G.world.kevins { list: [{ k: 0 Kevin, 1 Tong }], out: who is with you, or -1 }.
// =============================================================================
import { G, on, emit, heightAt, itemCount, removeItem } from '../../../../core.js';
import { buildSlime } from '../../../../pets/model.js';
import { atHome } from '../../housing/home/travel.js';
import { Kevins, placeAt, spot, NAMES, ROAM, FOLLOW, HELD, STACK, LEAVE, SITE, CHUTE, LEVER, HOPPER, POND, MAKE, ARC, FOODS, CHEW, FEEDS } from './rules.js';
import { LOOKS } from './look.js';
import { makeCrowd } from './crowd.js';
import { makeMachine } from './machine.js';
import { sound } from './sound.js';
import { say, talkUpdate, hush } from './talk.js';
import * as fight from './foes.js';
import { tag, tagsDone } from './tags.js';
import { soar, rest } from '../../../../pets/soar.js';

const FAR = 90, PALS = 12, RISE = 0.87, GRAV = 18;
const all = new Map(), pals = [], friends = new Map(), jobs = [];     // id -> a Kevin of the world; mine; seat -> the one with a friend; the machine's work
let scene = null, crowd = null, machine = null, own = null, house = null, playing = false, wasLive = false, tick = 0, popAt = -1e9, asked = null, hand = null, told = '', tellT = 0, wasHome = false, postT = 0, quiet = 0, jokeT = 25, lately = 0, blocks = [];
const me = { slot: 0, x: 0, z: 0, here: true, dead: false, away: false }, P = { x: 0, z: 0, y: 0, yaw: 0, act: '', hop: 0 }, V = { kind: 0, x: 0, y: 0, z: 0, yaw: 0, sq: 1, lean: 0, roll: 0, mood: 'calm', drop: 0, ground: 0, size: 1 }, R = { x: 0, z: 0, hit: false };
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null), mySlot = () => { const n = net(); return n ? n.you : 0; };
const now = () => { const n = net(); return n ? n.link.now() : performance.now(); };
const toast = (text, kind = 'info') => emit('toast', { text, kind }), fx = (type, o) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(type, o); };
const host = { get slot() { return mySlot(); }, x: 0, z: 0, here: true, dead: false, away: false };   // me among the slimes of my own meadow
const homeRules = () => new Kevins({ cast: (m) => hear(m), tell() {}, players: () => [host] });
const send = (a, o = {}) => { const n = net(); if (n) n.kv({ a, ...o }); else own.hear(me, { t: 'kv', a, ...o }, performance.now()); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), food = () => { for (const f of FOODS) if (itemCount(f) > 0) return f; return null; };
const heroDist = (x, z) => Math.hypot(x - G.player.pos.x, z - G.player.pos.z), whoIs = (slot) => { const n = net(); if (slot === mySlot()) return { x: G.player.pos.x, y: G.player.pos.y, z: G.player.pos.z, yaw: G.player.yaw, slot }; const f = n && n.heroes.get(slot); return f ? { x: f.pos.x, y: f.pos.y, z: f.pos.z, yaw: f.yaw, slot } : null; };

// ---------------------------------------------------------------- one slime on this screen
const fresh = (kind) => ({ kind, r: null, was: null, x: NaN, z: NaN, y: 0, up: 0, yaw: Math.random() * 6, ox: 0, oy: 0, oz: 0, s: 1, v: 0, sq: 1, hop: 0, blink: Math.random() * 4, glad: 0, look: 0, lookYaw: 0, jump: 0, jv: 0, fedAt: -1e12, n: 0, still: 0, act: 'rest', size: 1, goal: null, wait: 0, seed: Math.random() * 9 });
function put(r) {
  let e = all.get(r[0]); const t = now(); if (!e) { e = fresh(r[1]); all.set(r[0], e); }
  if (e.fig && !(r[2] === HELD && r[6] === e.by)) free(e); const shown = Number.isFinite(e.x) && e.r && !(hand && hand.i === r[0]); e.r = r; e.was = null;
  if (shown && placeAt(r, t, P)) { const dx = e.x - P.x, dz = e.z - P.z; if (Math.hypot(dx, dz) < 9) { e.ox = dx; e.oz = dz; e.oy = e.up - P.y * RISE; } }
  if (hand && hand.i === r[0] && !(r[2] === HELD && r[6] === mySlot())) { G.sys.carry.letGo('kevin'); dropHand(); } return e;
}
function glad(e, t = 2.2, jump = 3) { e.glad = t; if (e.jump <= 0.01) e.jv = jump; e.v -= 2.5; }
function hearts(e, n) { fx('heal', { x: e.x, y: e.y + 0.5, z: e.z, color: e.kind ? '#b6ff9a' : '#ff9cc4', scale: 0.4 + n * 0.1 }); }

/** After somebody: beside or behind them, hopping faster the further it is. */
function chase(e, h, n, dt) {
  if (soar(e, h.slot, n, LOOKS[e.kind], dt)) return;           // the hero flies: along on wings (pet/soar.js)
  const a = h.yaw + Math.PI + (n % 2 ? -1 : 1) * (0.55 + n * 0.32), d0 = 1.7 + n * 0.45, gx = h.x + Math.sin(a) * d0, gz = h.z + Math.cos(a) * d0; if (!Number.isFinite(e.x) || Math.hypot(h.x - e.x, h.z - e.z) > 22) { e.x = gx; e.z = gz; e.size = 0; }
  const d = Math.hypot(h.x - e.x, h.z - e.z); e.go = d > 3 || (e.go && Math.hypot(gx - e.x, gz - e.z) > 0.5); step(e, gx, gz, e.go ? Math.min(12, 2 + Math.max(0, d - 2.2) * 1.7) : 0, dt); if (!e.go) turn(e, Math.atan2(h.x - e.x, h.z - e.z), dt);
}
function turn(e, to, dt) { e.yaw += wrap(to - e.yaw) * (1 - Math.exp(-dt * 7)); }
function step(e, gx, gz, v, dt) {
  const dx = gx - e.x, dz = gz - e.z, d = Math.hypot(dx, dz); if (v > 0 && d > 0.05) {
    e.hop = (e.hop + dt * (1.7 + v * 0.12)) % 1; const air = e.hop > 0.18 ? 1.22 : 0, m = Math.min(d, v * air * dt); let x = e.x + dx / d * m, z = e.z + dz / d * m; const w = G.sys.world; if (w && w.resolveCircle) { const o = w.resolveCircle(x, z, 0.3, R) || R; if (o.hit) { x = o.x; z = o.z; } } e.x = x; e.z = z; turn(e, Math.atan2(dx, dz), dt); e.act = 'hop';
    const f = Math.max(0, (e.hop - 0.18) / 0.82); e.up = 4 * f * (1 - f) * Math.min(0.75, 0.36 + v * 0.03);
  } else { e.hop = 0; e.act = 'rest'; e.up = Math.max(0, e.up - dt * 3); }
}
/** Its shape and face, then into the crowd. */
function draw(e, dt) {
  if (e.kind === 1 && G.mode === 'play' && heroDist(e.x, e.z) < 9 && !(e.nextO > G.time.now)) {
    say(e, 'o', 1.7);
    e.nextO = G.time.now + 3;
  }
  if (e.jv || e.jump > 0) { e.jump += e.jv * dt; e.jv -= 15 * dt; if (e.jump <= 0) { e.jump = 0; e.jv = 0; e.v -= 2.4; } } e.v += (-150 * (e.s - 1) - 9 * e.v) * Math.min(dt, 0.034); e.s = Math.max(0.7, Math.min(1.3, e.s + e.v * Math.min(dt, 0.034)));
  const t = G.time.now + e.seed, hop = e.act === 'hop', nap = e.act === 'nap' && !(e.look > 0), crouch = hop && e.hop < 0.18, air = hop && !crouch ? Math.sin((e.hop - 0.18) / 0.82 * Math.PI) : 0, want = e.crouch > 0 ? 0.68 : crouch ? 0.76 : e.act === 'fly' ? 1.14 : hop ? 0.96 + 0.17 * air : nap ? 0.87 + Math.sin(t * 1.5) * 0.045 : 0.98 + Math.sin(t * 2.8) * 0.028;
  e.sq += (want - e.sq) * (1 - Math.exp(-dt * 24)); e.size = Math.min(1, e.size + dt * 3.5); e.glad -= dt; e.look -= dt; if ((e.blink -= dt) < -0.13) e.blink = 1.8 + Math.random() * 4;
  if (e.look > 0) turn(e, e.lookYaw, dt * 1.6); const g = heightAt(e.x, e.z); e.ground = g; if (!e.high) e.y = g + e.up + e.jump;
  V.kind = e.kind; V.x = e.x; V.y = e.y; V.z = e.z; V.yaw = e.yaw; V.sq = Math.max(0.6, e.sq * e.s); V.size = e.size; V.lean = hop ? 0.1 * air : 0; V.roll = nap ? 0.07 : e.act === 'stack' ? Math.sin(G.time.now * 1.9 + e.r[7]) * 0.035 * e.r[6] : 0; V.drop = Math.sin(t * 2.2) * 0.018 - (e.s - 1) * 0.25; V.ground = g;
  if (e.act === 'soar') { V.lean = e.lean; V.roll = e.roll; V.y += e.bob || 0; }
  if (e.crouch > 0) e.crouch -= dt; if (e.ouch > 0) e.ouch -= dt; V.mood = e.ouch > 0 || e.crouch > 0 ? 'worry' : e.glad > 0 ? 'happy' : nap ? 'sleep' : e.blink < 0 ? 'blink' : e.act === 'fly' ? 'happy' : 'calm'; if (heroDist(e.x, e.z) < FAR) crowd.put(V); if (!(e.r && fight.hurt(e.r[0]))) tag(NAMES[e.kind], e.x, e.y, e.z);
}
function world(e, t, dt, turnOf) {
  const r = e.r; e.high = false; if (t < r[5] && r[8] > 0 && r[2] === ROAM) return false;       // still in the machine
  if (r[2] === HELD) {
    if (r[6] === mySlot()) return !(hand && hand.i === r[0]) && (hover(e, whoIs(r[6]), dt), true); const h = whoIs(r[6]); if (!h) { free(e); return false; } return friendly(e, r[6], h, dt);
  }
  if (r[2] === FOLLOW) { const h = whoIs(r[6]); if (h) { const n = turnOf.get(r[6]) || 0; turnOf.set(r[6], n + 1); chase(e, h, n, dt); } e.ox = e.oz = e.oy = 0; return true; }
  placeAt(r, t, P); if (P.act === 'gone') { bye(e); return false; }
  const f = Math.exp(-dt * 5); e.ox *= f; e.oz *= f; e.oy = e.oy > 2 ? e.oy - Math.min(Math.max(14, e.oy * 0.6), e.oy * 5) * dt : e.oy * f; if (e.fly) rest(e); const act = e.act; e.x = P.x + e.ox; e.z = P.z + e.oz; e.up = P.y * RISE + e.oy; e.act = e.oy > 1 ? 'fly' : P.act; e.hop = P.hop;      // let go high up in the air: it sails down
  if (!(e.look > 0) && P.yaw !== undefined) turn(e, P.yaw, dt);
  if (act === 'fly' && e.act !== 'fly') { e.v -= 6; sound('boing', e.x, e.z, 0.35); fx('dust', { x: e.x, y: e.y + 0.05, z: e.z, count: 5, scale: 0.6 }); if (r[1] && t - r[5] < 4000) e.glad = 5; } return true;
}
/** In a friend's arms: carry/ poses the friend and moves the figure. Until it can, the Kevin floats before their chest. */
function friendly(e, slot, h, dt) {
  const c = G.sys.carry; if (!e.fig && c && c.friendHolds && (e.wait -= dt) <= 0) { e.wait = 1; const fig = buildSlime(LOOKS[e.kind]); fig.root.position.set(h.x, h.y + 0.8, h.z); fig.shadow.visible = false; if (c.friendHolds(slot, { obj: fig.root, look: LOOKS[e.kind], r: 0.42, h: 0.6, kg: 4, live: 1, soft: 1, squash: (_w, y) => fig.squash(y) })) { scene.add(fig.root); e.fig = fig; e.by = slot; } else fig.dispose(); }
  if (!e.fig) { hover(e, h, dt); return true; } const p = e.fig.root.position; e.x = p.x; e.z = p.z; e.up = 0; e.blink = (e.blink || 0) - dt; if (e.blink < -0.13) e.blink = 2 + Math.random() * 3; e.fig.setMood(e.blink < 0 ? 'blink' : 'happy'); e.fig.glow(G.env.night || 0); return false;
}
function free(e) { if (!e.fig) return; const c = G.sys.carry; if (c && c.friendHolds) c.friendHolds(e.by, null); scene.remove(e.fig.root); e.fig.dispose(); e.fig = null; e.wait = 0; }
function clear() { for (const e of all.values()) free(e); all.clear(); friends.clear(); jobs.length = 0; }
/** Before somebody's chest. */
function hover(e, h, dt) { if (!h) return; e.x = h.x + Math.sin(h.yaw) * 0.52; e.z = h.z + Math.cos(h.yaw) * 0.52; e.y = h.y + 0.72; e.high = true; e.yaw = h.yaw; e.act = 'rest'; e.up = 0; e.ox = e.oz = 0; e.glad = Math.max(e.glad, 0.2); void dt; }
function bye(e) {
  free(e); all.delete(e.r[0]); if (heroDist(e.x, e.z) > FAR) return;
  if (e.r[8] === 1) { machine.ripple(); sound('plop', e.x, e.z, 0.45); fx('splash', { x: POND.x, y: heightAt(POND.x, POND.z) + 0.1, z: POND.z, scale: 0.5 }); } else { fx('dust', { x: e.x, y: e.y + 0.3, z: e.z, count: 7 }); if (heroDist(e.x, e.z) < 20) say({ x: e.x, y: e.y + 0.9, z: e.z }, e.kind === 1 ? 'o' : 'Bye!', 1.6); }
}

// ---------------------------------------------------------------- what the rules answer
const WHY = { breath: 'The machine is catching its breath.', busy: 'The machine has its belly full. One moment.', full: 'Still chewing.', wary: 'He is still a little cross. Give him a moment.', held: 'Somebody else is holding this one.', far: 'Go a little closer.' };
const HEAR = {
  all(m) { clear(); for (const r of m.l) put(r); for (const [i, s, p, h] of m.j) jobs.push({ i, s, p, h, heard: 9 }); for (const [p, k] of m.w || []) friends.set(p, fresh(k)); house = homeRules(); fight.wounds(m.h); },
  new(m) { const e = put(m.r); e.size = 1; jobs.push({ i: m.r[0], s: m.s, p: m.p, h: m.h, heard: 0 }); if (m.p === mySlot() && m.h === 'food') eaten('put'); if (m.p >= 0 && m.h === 'lever' && m.p !== mySlot()) { machine.pull(); sound('clunk', LEVER.x, LEVER.z, 0.4); } if (m.h === 'food') machine.gulp(); },
  is(m) { for (const r of m.l) { const old = all.get(r[0]), was = old && old.r ? old.r[2] : -1, e = put(r); if (r[2] === FOLLOW && was !== FOLLOW) glad(e, 1.4, 2.4); if (was === STACK && r[2] === ROAM) glad(e, 1, 2 + Math.random() * 2); if (r[2] === LEAVE && Number.isFinite(e.x) && heroDist(e.x, e.z) < 18 && Math.random() < 0.4) say(e, e.kind === 1 ? 'o' : 'So long!', 1.8); } },
  fed(m) { const e = all.get(m.i); if (!e) return; glad(e, 3, 3.4); hearts(e, 3); sound('munch', e.x, e.z, 0.5); if (m.p === mySlot()) { eaten('feed'); e.n = m.n; e.fedAt = performance.now(); toast(NAMES[e.kind] + ' likes you. ' + (m.of - m.n === 1 ? 'One more bite' : m.of - m.n + ' more bites') + ' and he stays with you.', 'good'); } },
  mine(m) {
    const e = all.get(m.i); if (e) free(e); all.delete(m.i); if (e && Number.isFinite(e.x)) { hearts(e, 5); sound('munch', e.x, e.z, 0.5); } if (m.p !== mySlot()) return;
    eaten('feed'); if (hand && hand.i === m.i) { G.sys.carry.letGo('kevin'); dropHand(); } const w = mine(); if (w.list.length >= PALS) { toast('Your home is full of Kevins. This one waves and goes on its way.'); return; }
    w.list.push({ k: m.k }); const q = fresh(m.k); if (e && Number.isFinite(e.x)) { q.x = e.x; q.z = e.z; } glad(q, 3, 3.5); pals.push(q); if (!atHome()) w.out = w.list.length - 1; told = ''; toast(atHome() ? NAMES[m.k] + ' lives with you now.' : NAMES[m.k] + ' stays with you from now on. At home he looks after himself.', 'reward'); emit('kevins:mine', { kind: m.k }); emit('save:request', {});
  },
  hit(m) { fight.hit(m, all.get(m.i)); }, mad(m) { fight.mad(m, all.get(m.i)); }, well(m) { fight.well(m.l); },
  won(m) { const e = all.get(m.i); if (e) { if (hand && hand.i === m.i) { G.sys.carry.letGo('kevin'); dropHand(); } free(e); all.delete(m.i); } fight.won(m, e); },
  pal(m) { if (m.k === undefined) friends.delete(m.p); else friends.set(m.p, fresh(m.k)); },
  no(m) {
    asked = null; if (m.of === 'lever' || m.of === 'put') { sound('wheeze', SITE.x, SITE.z, 0.5); machine.puff(3); } if (m.of === 'take') { const e = all.get(m.i); if (e && e.was) { e.r = e.was; e.was = null; } if (hand && hand.i === m.i) { G.sys.carry.letGo('kevin'); dropHand(); } }
    if (WHY[m.why]) toast(WHY[m.why]);
  },
};
function hear(m) { if (playing && typeof m.a === 'string' && Object.hasOwn(HEAR, m.a)) HEAR[m.a](m); }
function eaten(what) { if (asked && asked.what === what) { removeItem(asked.f, 1); asked = null; } }
function offer(what, o = {}) { const f = food(); if (!f || (asked && performance.now() - asked.at < 4000)) return false; asked = { what, f, at: performance.now() }; send(what, { f, ...o }); return true; }

// ---------------------------------------------------------------- in the arms: carry/ does the lifting
function dropHand() { if (hand) { hand.fig.dispose(); hand = null; } }
const KIND = {
  kind: 'kevin',
  near(reach) { let best = null, bd = 9; if (hand) return null; for (const [i, e] of all) { if (!Number.isFinite(e.x) || !e.r || e.r[2] === HELD || e.r[2] === LEAVE || e.act === 'fly' || (feedPost.enabled && feedPost.ref === e) || e.up > 1.2) continue; const d = reach(e.x, heightAt(e.x, e.z), e.z); if (d >= 0 && d < bd) { bd = d; best = { ref: i, x: e.x, y: heightAt(e.x, e.z), z: e.z, name: NAMES[e.kind] }; } } return best; },
  take(i) { const e = all.get(i); if (!e || hand) return null; const fig = buildSlime(LOOKS[e.kind]); scene.add(fig.root); fig.root.position.set(e.x, e.y, e.z); fig.setMood('happy'); hand = { i, kind: e.kind, fig, t: 0 }; e.was = e.r; e.r = [i, e.kind, HELD, e.x, e.z, now(), mySlot(), 0, 0, 0, 0, 0]; send('take', { i }); sound('boing', e.x, e.z, 0.3); return { ref: i, obj: fig.root, name: NAMES[e.kind], heavy: false, r: 0.42, h: 0.6, kg: 4, live: 1, soft: 1, squash: (_w, y) => fig.squash(y) }; },
  use() { return false; }, input() {},
  hold(i, s, dt) { if (!hand) return; hand.t += dt; const k = hand.t; hand.fig.shadow.visible = false; hand.fig.setMood(k < 1.6 ? 'happy' : k > 12 && G.player.speed < 0.3 ? 'sleep' : k % 3.7 < 0.13 ? 'blink' : 'calm'); hand.fig.glow(G.env.night || 0); },
  put(i, s) {
    const e = all.get(i); dropHand(); if (atHome()) { send('home'); return; } if (!e) return; const p = s || G.player.pos; e.x = p.x; e.z = p.z; e.r = [i, e.kind, FOLLOW, p.x, p.z, now(), mySlot(), 0, 0, 0, 0, 0]; glad(e, 2, 2.6); quiet = 0; send('down', { x: p.x, z: p.z });
  },
  toss(i, s) {
    const e = all.get(i); dropHand(); if (!e) return; const h = Math.max(0, s.y - heightAt(s.x, s.z)), T = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * GRAV * h))) / GRAV, tx = s.x + s.vx * T, tz = s.z + s.vz * T, d = Math.hypot(tx - s.x, tz - s.z); e.x = s.x; e.z = s.z; e.r = [i, e.kind, ROAM, tx, tz, now(), tx, tz, 420 + d * 75, s.x, s.z, h]; e.glad = 2; send('toss', { x: s.x, z: s.z, h, tx, tz });
  },
};

// ---------------------------------------------------------------- the three things one can do: lever, funnel, feeding
const post = (id, use) => ({ id, kind: 'kevins', x: 0, y: -999, z: 0, radius: 0.5, prompt: '', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use });
const leverPost = post('kevins_lever', () => { machine.pull(); sound('clunk', LEVER.x, LEVER.z, 0.6); send('lever'); return true; });
const hopperPost = post('kevins_funnel', () => offer('put'));
const feedPost = post('kevins_feed', () => { const e = feedPost.ref; if (!e) return false; quiet = 5; if (e.mine) { const w = mine(), i = pals.indexOf(e); w.out = w.out === i ? -1 : i; glad(e, 2.4, 3); sound('boing', e.x, e.z, 0.35); told = ''; emit('save:request', {}); return true; } return offer('feed', { i: e.r[0] }); });
const posts = [leverPost, hopperPost, feedPost];
function aim() {
  const p = G.player.pos, play = G.mode === 'play' && !G.combat.inCombat, near = heroDist(SITE.x, SITE.z) < 12; for (const q of posts) if (!G.interactables.includes(q)) G.interactables.push(q); const g = heightAt(SITE.x, SITE.z);
  Object.assign(leverPost, { x: LEVER.x, y: g, z: LEVER.z, enabled: play && near && !hand, prompt: 'Pull', label: 'The lever' }); const f = near ? food() : null; Object.assign(hopperPost, { x: HOPPER.x, y: g, z: HOPPER.z, enabled: play && near && !!f && !hand, prompt: 'Feed', label: 'The machine' });
  let best = null, bd = 2.3; if (play && !hand && quiet <= 0) {
    if (atHome()) for (const e of pals) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } }
    else if (food()) for (const e of all.values()) if (e.r && e.act !== 'soar' && (e.n > 0 || (e.r[2] === FOLLOW && e.r[6] === mySlot())) && e.r[2] !== HELD && e.r[2] !== LEAVE && performance.now() - e.fedAt > CHEW) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } }
  }
  feedPost.ref = best; feedPost.enabled = !!best; if (best) { feedPost.x = best.x; feedPost.z = best.z; feedPost.y = heightAt(best.x, best.z); const home = !!best.mine; feedPost.prompt = home ? (mine().out === pals.indexOf(best) ? 'Stay here,' : 'Come along,') : 'Feed'; feedPost.label = NAMES[best.kind] + (home ? '' : ' ' + '♥'.repeat(best.n) + '♡'.repeat(FEEDS - best.n)); } else feedPost.y = -999;
}

// ---------------------------------------------------------------- those that live with me
function clean(raw) { const list = (raw && Array.isArray(raw.list) ? raw.list : []).filter((q) => q && (q.k === 0 || q.k === 1)).slice(0, PALS).map((q) => ({ k: q.k })), o = raw && raw.out; return { list, out: Number.isInteger(o) && o >= 0 && o < list.length ? o : -1 }; }
const mine = () => G.world.kevins || (G.world.kevins = { list: [], out: -1 });
function myPals(dt) {
  const w = mine(), home = atHome(), h = whoIs(mySlot()), H = G.sys.home, inside = G.env && G.env.indoors;
  while (pals.length < w.list.length) pals.push(fresh(w.list[pals.length].k)); pals.length = w.list.length;
  pals.forEach((e, i) => {
    e.mine = true; e.high = false; if (w.out === i) { if (!inside) { chase(e, h, 0, dt); draw(e, dt); } return; } if (!home) { e.x = NaN; return; }
    if (!Number.isFinite(e.x)) { const a = i * 2.4, d = 3 + i * 0.7; e.x = h.x + Math.sin(a) * d; e.z = h.z + Math.cos(a) * d; e.goal = null; }
    if ((e.wait -= dt) <= 0 && !e.goal) for (let n = 0; n < 6; n++) { const a = Math.random() * 6.283, d = 1.5 + Math.random() * 4, x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d; if (!H.owns(x, z, -1) || H.waterAt(x, z) > 0.2) continue; const o = G.sys.world.resolveCircle(x, z, 0.5, R) || R; if (o.hit) continue; e.goal = [x, z]; e.wait = 7; break; }
    if (e.goal && e.wait > 0 && Math.hypot(e.goal[0] - e.x, e.goal[1] - e.z) > 0.2) step(e, e.goal[0], e.goal[1], 1.7, dt); else { if (e.goal) { e.goal = null; e.wait = 2 + Math.random() * 8; e.nap = Math.random() < 0.3; } step(e, e.x, e.z, 0, dt); if (e.nap) e.act = 'nap'; } draw(e, dt);
  });
  const n = net(); if (!n) { told = ''; return; } tellT -= dt; const q = w.list[w.out], line = n.room + ':' + n.you + ':' + (q ? q.k : '-'); if (line !== told && tellT <= 0) { tellT = 1.5; if (told || q) send('pal', q ? { k: q.k } : {}); told = line; }
}

// ---------------------------------------------------------------- the joke: everybody here is called Kevin
const LINES = [(n) => 'Morning, Kevin.' + ' Kevin.'.repeat(Math.min(5, n - 1)), () => 'Kevin! No, the other Kevin.', (n) => 'All ' + n + ' of you are Kevin? That does make it easy.', () => 'Has anybody seen Kevin?', () => 'Kevin. You have something on your, ah. No. That is you.'];
function joke(dt) {
  if ((jokeT -= dt) > 0) return; jokeT = 4; if (G.mode !== 'play' || G.combat.inCombat) return; let best = null;
  for (const q of G.npcs || []) { if (!q || !Number.isFinite(q.x) || q.hidden || heroDist(q.x, q.z) > 16) continue; const l = [...all.values()].filter((e) => !e.kind && Number.isFinite(e.x) && e.act !== 'fly' && Math.hypot(e.x - q.x, e.z - q.z) < 17); if (l.length > 1 && (!best || l.length > best.l.length)) best = { q, l }; }
  if (!best) return; jokeT = 70 + Math.random() * 60; lately = (lately + 1 + Math.floor(Math.random() * (LINES.length - 1))) % LINES.length; const { q, l } = best; say({ x: q.x, y: heightAt(q.x, q.z) + 2.15, z: q.z }, LINES[lately](l.length), 4.2);
  l.forEach((e, i) => setTimeout(() => { if (!all.has(e.r[0]) || e.r[2] === HELD) return; e.look = 2.6; e.lookYaw = Math.atan2(q.x - e.x, q.z - e.z); glad(e, 0, 2); if (i < 3) say(e, e.kind === 1 ? 'o' : i ? 'Hm?' : 'Yes?', 1.5); }, 700 + i * 160));
}

// ---------------------------------------------------------------- the frame
function work(t, dt) {
  const site = heroDist(SITE.x, SITE.z); while (jobs.length && t > jobs[0].s + MAKE + 300) jobs.shift(); let at = -1; const j = jobs[0];
  if (j && t >= j.s) {
    at = Math.min(1, (t - j.s) / MAKE); if (j.heard < 1) { j.heard = 1; sound('gulp', HOPPER.x, HOPPER.z, 0.45); } if (at > 0.77 && j.heard < 2) { j.heard = 2; sound('swell', SITE.x, SITE.z, 0.45); }
    if (at >= 1) { if (j.heard < 3) { j.heard = 3; popAt = G.time.now; sound('pop', CHUTE.x, CHUTE.z, 0.6); machine.puff(5); fx('dust', { x: CHUTE.x, y: heightAt(CHUTE.x, CHUTE.z) + 0.8, z: CHUTE.z, count: 6 }); const e = all.get(j.i); if (e && e.kind) fanfare(e); } at = -1; }
  }
  machine.root.visible = site < 170; if (site > 170) return; const a = Math.atan2(G.player.pos.x - SITE.x, G.player.pos.z - SITE.z) - SITE.yaw; machine.update(dt, at, G.time.now - popAt, site < 14 ? [Math.max(-0.9, Math.min(0.9, Math.sin(a))), 0.3] : null);
}
/** One in twenty: everybody near looks round, the Kevins first of all. */
function fanfare(e) {
  if (heroDist(SITE.x, SITE.z) > 70) return; sound('tong', SITE.x, SITE.z, 0.7, 80); const x = e.r[3], z = e.r[4], y = heightAt(x, z);
  setTimeout(() => { if (!playing) return; fx('ring', { x, z, radius: 3.4, dur: 0.8, color: '#8df06a' }); fx('unlock', { x, y, z, color: '#8df06a' }); fx('ring', { x, z, radius: 5, dur: 1.1, color: '#ffe28a' }); say(e, 'o', 1.7); }, ARC);
  toast('A Tong! The machine makes a green one now and then.', 'reward'); for (const q of all.values()) if (q !== e && Number.isFinite(q.x) && q.r[2] !== HELD) { q.look = 3.5; q.lookYaw = Math.atan2(x - q.x, z - q.z); setTimeout(() => glad(q, 2, 3 + Math.random()), ARC + Math.random() * 500); }
}
let nextPlayerO = 0;
const playerTong = { kind: 1, get x() { return G.player.pos.x; }, get y() { return G.player.pos.y; }, get z() { return G.player.pos.z; } };
export function update(dt) {
  if (!playing || !crowd) return; const live = !!net();
  if (live !== wasLive) { wasLive = live; asked = null; if (hand) { G.sys.carry.letGo('kevin'); dropHand(); } if (!live) { clear(); own.welcome(me, performance.now()); } }
  host.x = G.player.pos.x; host.z = G.player.pos.z; host.dead = G.mode === 'dead'; house.fightTick(now());
  if (!live) { const p = G.player; me.x = p.pos.x; me.z = p.pos.z; me.dead = G.mode === 'dead'; me.away = atHome(); if ((tick -= dt) <= 0) { tick = 0.25; own.tick(performance.now()); } }
  const t = now(), home = atHome(); if (home && !wasHome && G.player.grounded) { send('home'); wasHome = true; } if (!home) wasHome = false; quiet -= dt; if ((postT -= dt) <= 0) { postT = 0.12; aim(); }
  work(t, dt); crowd.begin(); const turnOf = new Map(); if (mine().out >= 0) turnOf.set(mySlot(), 1); for (const [p] of friends) turnOf.set(p, 1);
  for (const e of [...all.values()]) if (world(e, t, dt, turnOf)) { draw(e, dt); const m = e.r[2]; if (m !== HELD && m !== LEAVE && t > e.r[5] - 1 && e.act !== 'soar' && !(e.oy > 1) && !(hand && hand.i === e.r[0])) fight.near(e.r[0], e.kind, e.x, e.y, e.z, e.yaw, dt); }
  fight.settle(dt); fight.ride(dt, (r) => { V.kind = r.kind; V.x = r.x; V.y = r.y; V.z = r.z; V.yaw = r.yaw; V.sq = r.sq; V.size = r.size; V.lean = 0; V.roll = r.roll; V.drop = 0; V.ground = heightAt(r.x, r.z); V.mood = r.mood; crowd.put(V); });
  myPals(dt); if (live) for (const [slot, e] of friends) { const f = G.sys.net.heroes.get(slot); if (f && f.visible !== false) { e.high = false; chase(e, whoIs(slot), 0, dt); draw(e, dt); } }
  const pet = G.sys.pet && G.sys.pet.companion && G.sys.pet.companion(); if (pet && pet.fig.root.visible && !pet.s.held) tag(G.sys.pet.getLook().name, pet.s.x, pet.s.y, pet.s.z);      // the hero's own slime
  if (G.world.shape?.s === 'tong' && G.mode === 'play' && G.time.now >= nextPlayerO) {
    say(playerTong, 'o', 1.7);
    nextPlayerO = G.time.now + 3;
  }
  crowd.end(G.env.night || 0); tagsDone(); joke(dt); talkUpdate(dt);
}
function start() {
  playing = true; nextPlayerO = 0; G.world.kevins = clean(G.world.kevins); pals.length = 0; clear(); fight.clear(); hush(); dropHand(); told = ''; wasLive = false; wasHome = atHome(); own = new Kevins({ cast: (m) => hear(m), tell: (_p, m) => hear(m), players: () => [me] }, Math.random, true); own.welcome(me, performance.now());
  const w = G.sys.world; if (!blocks.length && w && w.addObstacle) { const a = spot(-2.95, 0), l = spot(2, 1.35); blocks = [{ x: SITE.x, z: SITE.z, r: 1.75 }, { x: a.x, z: a.z, r: 0.75 }, { x: l.x, z: l.z, r: 0.25 }, { x: POND.x, z: POND.z, r: 1.75 }].map((o) => w.addObstacle(o)); }
}
/** Try things and checks: stand before the machine; who is here. */
export const visit = () => { const p = spot(3.4, 6.5); G.sys.player.teleport(p.x, p.z, Math.atan2(SITE.x - p.x, SITE.z - p.z)); };
export const state = () => ({ live: !!net(), kevins: [...all].map(([i, e]) => ({ i, name: NAMES[e.kind], mode: e.r[2], x: +(+e.x).toFixed(2), z: +(+e.z).toFixed(2), act: e.act })), jobs: jobs.length, mine: mine(), friends: friends.size, fight: fight.state() });
export function init(ctx) {
  scene = ctx.scene; crowd = makeCrowd(scene); machine = makeMachine(scene); machine.root.visible = false; machine.onChug = () => sound('chug', SITE.x, SITE.z, 0.3);
  fight.link({ now, me: mySlot, who: whoIs, send, own: () => (net() ? null : own), self: me, house: () => house, host, sound, say }); on('net:kv', hear); on('game:start', start); on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; hush(); fight.clear(); crowd.begin(); crowd.end(0); machine.root.visible = false; } });
  const hook = () => { const c = G.sys.carry; if (c && c.addKind) c.addKind(KIND); else setTimeout(hook, 1000); }; hook();
  if (G.mode !== 'boot' && G.mode !== 'title') start();
}
