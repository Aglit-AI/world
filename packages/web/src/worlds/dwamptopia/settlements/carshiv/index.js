// =============================================================================
// World: carshiv/index.js
// Carshiv in the game: joins the townsfolk at load (data.js stays as it is, so the land keeps its shape), runs the rounds of run.js, steps
// aside for people and bikes, never pushes anybody, and runs on the spot while somebody talks to them (CARSHIV.md).
// The place comes from the clock, so everybody sees the same. Whoever holds them up makes them late: the others are told by one short
// message (relay.js), and Carshiv makes it up by running a little faster. Hit, running off or down: townfight.js has the body, and the round waits.
// Main loop: update(dt), after quests.update. The body asks for its pose through onBody().
// =============================================================================
import { G, on, C, heightAt, angleDelta, reservedZones, gatherNodes } from '../../../../core.js';
import { NPCS, DIALOGUES } from '../../content/data.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import * as barks from '../../../../audio/barks.js';
import { CARSHIV } from './who.js';
import { runAt } from './run.js';
import { LATE, CATCH, HOLD_MS } from './relay.js';
import { MODEL, onBody, isOurs } from './look.js';
import { moves } from './pose.js';

const ID = CARSHIV.id, SEEN = 95, WIDE = 1.35, SLOW = 0.55, SLOW_FOR = 3.5, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), pick = (a) => a[(Math.random() * a.length) | 0];
const S = { late: 0, fix: 0, rate: 1, off: 0, want: 0, told: 0, toldL: 0, held: false, far: 0, wait: 0, slow: 0, slowCd: 0, yaw: 0, lean: 0, beat: 0, v: 0, ah: false, puff: 0, hour: -1, wet: 0, body: null, m: null, talk: false, taken: false, air: false };
const SAY = {
  pass: ['Late! Sorry! Late!', 'Coming through! I think!', 'Is it now? It might be now!', 'Not that pocket. Not that pocket either.', 'Good morning! Or whichever it is!', 'Do not get up! I am only passing!'],
  ah: ['Ah! It was ... no.', 'Ah! The thing! With the ... no. Gone.', 'Wait. Wait! ... No, that was yesterday.', 'I had it. It was right there.'],
  go: ['Right! Late!', 'Off again! Which way? That way!', 'Lovely talk! What was it about?', 'If anybody asks, I was on time!'],
  block: ['Sorry, sorry, may I? Late!', 'Left! No, your left!', 'I can wait. I can not wait!'],
};
const DEF = {
  id: ID, name: CARSHIV.name, title: CARSHIV.title, x: CARSHIV.home.x, z: CARSHIV.home.z, yaw: CARSHIV.home.yaw, showWhen: null, age: CARSHIV.age, timid: true, folk: true, rainHat: true, model: MODEL,
  talk: [{ when: null, dialogue: 'carshiv_hello' }], services: [], barks: ['Knot three. What was knot three?', 'I am nearly there. Wherever it is.', 'Left pocket, right pocket, nothing.', 'If I am early, somebody tell me!'],
};
const me = (...l) => l.map((t) => [ID, t]), bye = { text: 'Run, Carshiv. You are late.' };
DIALOGUES.carshiv_hello = {
  get lines() {
    const h = G.time.hours, w = G.env && G.env.weather;
    if (!G.quests.flags.met_carshiv) return me('Oh! Hello! Do you mind if I keep going? If I stop, my legs forget as well.', 'Carshiv. I am late. I do not know what for, but I can feel it in my knees.');
    if (w === 'rain' || w === 'storm') return me('It is raining! That means it is later than I thought! Does it? It feels like it does.');
    if (h < 8) return me('Good, you are up. Then it has not started yet. Whatever it is.');
    if (h > 18) return me('Nearly dark, and I still have not got there. But I have got everywhere else!');
    return me(['You! Were you the thing? Was I meeting you? No? Pity, you would have been nice.', 'Quick, tell me something. Anything. It might be it.', 'I passed here a moment ago, did I not? Was I in a hurry?'][(G.time.day + (h > 13 ? 1 : 0)) % 3]);
  },
  choices: [{ text: 'What are you late for?', goto: 'carshiv_late' }, { text: 'What are all the knots for?', goto: 'carshiv_knots' }, { text: 'Were you ever early?', goto: 'carshiv_early' }, bye],
};
DIALOGUES.carshiv_late = { lines: me('That is just it. I woke up one morning, sat straight up in bed and said: today! And then somebody asked me what I would like for breakfast.', 'So I run past everything. When I get to the right thing, I shall know it by its face.'), choices: [{ text: 'What are all the knots for?', goto: 'carshiv_knots' }, { text: 'Were you ever early?', goto: 'carshiv_early' }, bye] };
DIALOGUES.carshiv_knots = { lines: me('One knot for every thing I must not forget. This one is ... this one is a very good knot.', 'I should have tied one for what the knots mean. I did, actually. It is one of these.'), choices: [{ text: 'What are you late for?', goto: 'carshiv_late' }, { text: 'Were you ever early?', goto: 'carshiv_early' }, bye] };
DIALOGUES.carshiv_early = { lines: me('Once. By accident. I stood there for an hour with nothing in my legs.', 'Then everybody came and said how nice that I was there. I still do not know where that was.'), choices: [{ text: 'What are you late for?', goto: 'carshiv_late' }, bye] };

let npc = null, ready = false; const _r = { x: 0, z: 0, hit: false }, near = [];
const net = () => { const n = G.sys.net; return n && n.live && n.link ? n : null; };
function say(text, t = 3, mood = '') { const b = npc._bark; if (!b) return; b.text = text; b.t = t; npc.bark = b; npc._barkCd = Math.max(npc._barkCd || 0, 10); if (mood) try { barks.bark(ID, mood, { x: npc.x, z: npc.z }); } catch (_) { /* voice is optional */ } }
function clear() { if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* the world was rebuilt */ } npc._obs = 0; } }
function tell(held, dt) {
  const n = net(); S.told -= dt; if (!held) S.toldL = S.far > performance.now() ? Math.max(S.toldL, S.late) : Math.max(0, S.toldL - CATCH * dt);                               // the others make it up at the same pace, so only a new delay is news
  const news = held !== S.held ? S.told < 2.4 : held ? S.told <= 0 : S.told < 2.2 && S.late - S.toldL > 0.35; if (!news) return; S.held = held; if (!n) return;
  S.told = 3; S.toldL = S.late; n.link.send({ t: 'carshiv', l: Math.round(clamp(S.late, 0, LATE) * 10) / 10, h: held ? 1 : 0 });
}
on('net:carshiv', (m) => { S.toldL = clamp(+m.l || 0, 0, LATE); S.fix = S.toldL - S.late; if (Math.abs(S.fix) > 4) { S.late = S.toldL; S.fix = 0; } S.far = m.h ? performance.now() + HOLD_MS : 0; });

/** People, bikes and things on the way: how far to step aside, and whether there is no room at all. */
function look(w) {
  const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), lx = fz, lz = -fx, far = 1.8 + S.v * 1.25, P = G.player.pos, n = net(); near.length = 0; near.push(P);
  if (n && n.heroes) for (const f of n.heroes.all()) if (f.pos && !f.hidden) near.push(f.pos); for (const q of G.npcs) if (q !== npc && q.visible && Math.abs(q.x - w.x) < 9 && Math.abs(q.z - w.z) < 9) near.push(q);
  const wall = (o, d) => { const q = G.sys.world.resolveCircle && G.sys.world.resolveCircle(w.x + fx * d + lx * o, w.z + fz * d + lz * o, 0.3, _r); return !!(q && q.hit); };
  const free = (o, first) => Math.abs(o) <= WIDE && !wall(o, Math.min(first, 1.2)) && !wall(o, first) && near.every((q) => { const dx = q.x - w.x, dz = q.z - w.z, f = dx * fx + dz * fz; return f < -0.5 || f > far || Math.abs(dx * lx + dz * lz - o) > 0.8; });
  let first = 99, blocker = null, want = 0;
  for (const o of near) { const dx = o.x - w.x, dz = o.z - w.z, f = dx * fx + dz * fz, l = dx * lx + dz * lz; if (f < -0.5 || f > far || f > first || Math.abs(o.y - npc.y) > 2.2 || (Math.abs(l) > 0.85 && Math.abs(l - S.off) > 0.85)) continue; first = f; blocker = o; want = l; }
  if (!blocker) { S.want = w.hop >= 0 || !wall(0, 1.4) ? 0 : [0.7, -0.7, 1.2, -1.2].find((o) => !wall(o, 1.4)) || 0; return null; }
  const l = want, side = [l + 0.95, l - 0.95, l + 1.25, l - 1.25, 0].sort((a, b) => Math.abs(a - S.off) - Math.abs(b - S.off)).find((o) => free(o, first)); if (side !== undefined) S.want = side;
  const dx = blocker.x - npc.x, dz = blocker.z - npc.z, ahead = dx * fx + dz * fz, aside = dx * lx + dz * lz; return ahead > -0.1 && ahead < 0.75 + S.v * 0.22 && Math.abs(aside) < 0.62 ? blocker : null;
}

export function update(dt) {
  if (!ready || G.mode === 'title' || G.mode === 'boot') return;
  if (!npc || !G.npcs.includes(npc)) { npc = G.npcs.find((n) => n.id === ID) || null; S.body = null; S.m = null; if (!npc) return; }
  const h = npc.humanoid, P = G.player.pos, d = Math.hypot(npc.x - P.x, npc.z - P.z), hours = G.time.hours, talking = !!(G.dialogue && G.dialogue.active && G.dialogue.npcId === ID), close = d < SEEN;
  if (S.hour >= 0 && hours < S.hour - 1) S.late = S.fix = S.toldL = 0; S.hour = hours; if (h !== S.body) { if (S.m) S.m.off(); S.body = h; S.m = null; }
  const taken = !!npc.down || (!!h && !isOurs(h)); let w = runAt(G.time.day, hours, S.late);
  if (S.taken && !taken && S.m) S.m.set({ breath: 0 }); S.taken = taken;
  // --- held up, or only slower because somebody would like a word
  let stop = false; const run = w.on && !taken && !talking;
  if (run && close && G.mode === 'play') { stop = !!look(w); if (stop) { if (S.wait === 0 && d < 5) say(pick(SAY.block), 2.4); S.wait += dt; } else S.wait = Math.max(0, S.wait - dt); } else if (!close) S.want = S.off = 0;
  S.slowCd = Math.max(0, S.slowCd - dt); const ahead = (P.x - npc.x) * Math.sin(w.yaw) + (P.z - npc.z) * Math.cos(w.yaw) > -1.6;
  if (run && !w.stop && w.hop < 0 && d < 5.2 && ahead && S.slowCd <= 0 && !G.combat.inCombat && G.mode === 'play') { if (S.slow === 0 && !npc.bark && Math.random() < 0.7) say(pick(SAY.pass), 2.6, 'greet'); S.slow += dt; if (S.slow > SLOW_FOR) S.slowCd = 14; } else S.slow = 0;
  if (talking) { G.quests.flags.met_carshiv = true; S.talk = true; } else if (S.talk) { S.talk = false; S.slowCd = 14; if (w.on && !taken) say(pick(SAY.go), 2.6, 'greet'); }
  const held = talking || taken || stop; tell(held && w.on, dt); const wait = w.hop < 0 && (held || S.far > performance.now()), rate = wait ? 0 : S.slow > 0 ? SLOW : S.late > 0.2 ? 1 + CATCH : 1;
  S.rate = !close ? rate : rate < S.rate ? Math.max(rate, S.rate - dt * 5) : Math.min(rate, S.rate + dt * 1.6);
  if (w.on || talking || taken) S.late = clamp(S.late + dt * (1 - S.rate), 0, LATE); else S.late = 0; if (S.late < 0.02 && S.rate >= 1) S.late = 0;
  if (S.fix) { const q = clamp(S.fix, -0.6 * dt, 0.6 * dt); S.fix -= q; S.late = clamp(S.late + q, 0, LATE); }          // small differences between two screens are made up while running, never by a jump
  w = runAt(G.time.day, hours, S.late); if (taken) { S.v = 0; if (S.m) { S.m.off(); S.m = null; } if (h) h.root.rotation.z = 0; return; }
  // --- in or out of the house
  const inside = !w.on && !talking; if (npc.visible === inside) { npc.visible = !inside; npc._it.enabled = !inside; if (h) h.root.visible = !inside; if (inside) npc.bark = null; } clear(); if (inside) return;
  // --- the place
  S.v = w.v * S.rate; const pull = Math.max(0.35, Math.min(1, S.v / 2.5)) * 2.2 * dt; S.off += clamp((w.stop ? S.off : S.want) - S.off, -pull, pull);
  const x = w.x + Math.cos(w.yaw) * S.off, z = w.z - Math.sin(w.yaw) * S.off, drift = S.v > 0.5 && !w.stop ? clamp((S.want - S.off) * 0.7, -0.4, 0.4) : 0, up = w.hop >= 0 ? 4 * w.hop * (1 - w.hop) * 1.12 : 0;
  npc.x = x; npc.z = z; npc.y = heightAt(x, z); npc._it.x = x; npc._it.y = npc.y; npc._it.z = z; S.up = up; S.air = w.hop >= 0;
  const to = talking || (d < 6 && (w.stop || S.v < 0.4)) ? Math.atan2(P.x - x, P.z - z) : w.yaw + drift; S.yaw += angleDelta(S.yaw, to) * (close ? 1 - Math.exp(-9 * dt) : 1); npc.yaw = npc.def.yaw = S.yaw;
  S.lean += (clamp(Math.atan(S.v * S.v * w.bend / 9.8) * 0.9 + drift * 0.25, -0.34, 0.34) - S.lean) * (1 - Math.exp(-7 * dt)); S.beat += dt * (S.rate > 0 || w.stop || S.v < 0.3 ? 1 : 1);
  S.w = { stop: w.stop, into: w.into, left: w.left, talking, wait: S.v < 0.35 && !w.stop };
  // the thought that comes at the end of a rest
  const idea = w.stop && w.left > 0.45 && w.left < 2.5; if (idea && !S.ah && d < 15 && !talking && G.mode === 'play') say(pick(SAY.ah), 2.6, 'oh'); S.ah = idea;
  if (w.stop && !idea && !talking && d < 9 && (S.puff -= dt) <= 0) { S.puff = 2.3; try { barks.bark(ID, 'sigh', { x, z }); } catch (_) { /* optional */ } }
  if (h) place(h);
}
function place(h) { h.root.position.set(npc.x, npc.y + (S.up || 0), npc.z); h.root.rotation.set(0, S.yaw, -S.lean, 'YXZ'); }
/** Called by the body before every pose: which way of moving, and how fast. */
function live(h) {
  if (!npc || npc.humanoid !== h || npc.down || !S.w) return null; place(h); const w = S.w;
  if (h.skin && !S.m) S.m = moves(h); if (!npc._hands || npc._hands.wait < 9) npc._hands = { wait: 1e9, last: '', on: 0 };      // no idle gestures (gestures/): the arms are busy
  const run = S.v > 0.35, anim = S.air ? 'jump' : run ? (S.v > 2 ? 'run' : 'walk') : w.talking ? null : 'idle';
  if (anim && npc._anim !== anim) { npc._anim = anim; try { h.setAnim(anim); } catch (_) { /* a missing pose is no reason to stop */ } }
  if (w.idea !== S.ah) { w.idea = S.ah; h.setFace(S.ah ? 'surprised' : 'neutral'); }
  const P = G.player.pos, dx = P.x - npc.x, dz = P.z - npc.z, a = Math.hypot(dx, dz) < 8 ? angleDelta(S.yaw, Math.atan2(dx, dz)) : 0;
  if (S.m) S.m.set({ run: run && !S.air ? clamp((S.v - 1.5) / 2, 0, 1) : 0, jog: w.talking || w.wait ? 1 : 0, breath: w.stop && !w.talking && w.left > 0.4 ? 1 : 0, idea: S.ah && !w.talking ? 1 : 0, look: Math.abs(a) < 1.7 && !w.talking ? clamp(a, -1, 1) * 0.8 : 0, beat: S.beat });
  return S.v / C.SPRINT_SPEED;
}
onBody(live);

export function init() {
  try { reservedZones(); gatherNodes(); } catch (err) { console.warn('[carshiv] the land is not ready', err); }       // both are read from NPCS once: before Carshiv joins
  setJob(ID, { work: ['think'], talk: [] }); NPCS[ID] = DEF; ready = true;                                             // no gestures of the hands while the arms pump
  if (G.npcs.length && G.mode !== 'title') console.warn('[carshiv] the game began too early: Carshiv appears the next time it starts');
}
on('game:start', () => { npc = null; S.w = null; S.late = S.fix = S.toldL = S.off = S.want = 0; S.rate = 1; S.hour = -1; });
/** For checks and the console. */
export { runAt };
export const beat = () => S.beat;
export const report = () => ({ lean: S.lean, late: +S.late.toFixed(2), rate: +S.rate.toFixed(2), v: +S.v.toFixed(2), off: +S.off.toFixed(2), want: +S.want.toFixed(2), x: npc && +npc.x.toFixed(2), z: npc && +npc.z.toFixed(2), up: +(S.up || 0).toFixed(2), taken: S.taken, seen: !!(npc && npc.visible), body: !!(S.body && S.body.skin), anim: npc && npc._anim, w: S.w });
