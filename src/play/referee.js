// =============================================================================
// Aglitica — play/referee.js
// The referee for the Merry Mead games (src/play/PLAY.md). The server runs it for a shared room and keeps every score; the
// game runs the very same code against a small local room when there is no server. It reads only the positions the room has
// already checked, plus four kinds of small whole-number messages, and never runs or opens anything a player sends.
// Pure: imports only core.js and games.js (no three.js, no page), state lives on room.play, the way hunts keep room.hunts.
//
// A room needs: present() (players here), tell(p, msg). A player needs: slot, x, y, z, here, and gone / away when true.
// =============================================================================

import { heightAt } from '../core.js';
import { GAMES, GAME_IDS, MEAD, PLAY_TUNE as T, flat, stoneOf, barFrame } from './games.js';

const KINDS = new Set(['tap', 'prop', 'tag', 'out']);
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const live = (p) => p && !p.gone && p.here && !p.away;
const sec = (ms) => Math.max(0, Math.round(ms / 100) / 10);
const r2 = (v) => Math.round(v * 100) / 100;
const FAR = 250;                 // a player this far from their game's ring has wandered off and leaves it
const REST = 6000;               // after a game ends its ring rests this long (ms)
const LATE = 3000;               // a late runner's own count-in (ms)
const stepMs = 60000 / GAMES.music.bpm / 4;

function fresh(id) { return { id, ph: 'idle', at: 0, end: 0, who: new Map(), loud: false }; }
function state(room) {
  if (room.play) return room.play;
  const g = {};
  for (const id of GAME_IDS) g[id] = fresh(id);
  return (room.play = { g, b: new Map(), tickAt: 0, castAt: 0, ballAt: 0, turn: 0 });
}

/** Everyone near the Mead hears its games. */
function near(room, msg, except) {
  for (const q of room.present()) if (q !== except && live(q) && flat(q.x, q.z, MEAD.x, MEAD.z) <= T.near) room.tell(q, msg);
}
function inSpot(p, d) { return live(p) && !p.dead && flat(p.x, p.z, d.spot.x, d.spot.z) <= d.spot.r; }
const up = (p) => (Number.isFinite(p.y) ? p.y : 0) - heightAt(p.x, p.z);

// ---- what each game shows ----------------------------------------------------------------------------------------------
function view(G, now) {
  const left = G.ph === 'count' ? G.at - now : G.ph === 'on' ? G.end - now : 0;
  const m = { t: 'play', g: G.id, s: G.ph, left: sec(left) };
  const all = [...G.who.values()];
  if (G.ph === 'idle' || G.ph === 'count' || G.ph === 'rest') { m.w = all.map((e) => e.p.slot); return m; }
  if (G.id === 'race') m.r = all.map((e) => [e.p.slot, e.next, e.ms || 0, sec(e.t0 - now)]);
  else if (G.id === 'jump') m.r = all.map((e) => [e.p.slot, e.bar, e.flag, e.ms || 0, sec(e.t0 - now), e.miss]);
  else if (G.id === 'ball') { m.sc = G.sc.slice(); m.tm = all.map((e) => [e.p.slot, e.team]); }
  else if (G.id === 'hide') { m.sk = G.sk; m.sub = now < G.seekAt ? 'count' : 'seek'; m.h = all.filter((e) => e.p.slot !== G.sk).map((e) => [e.p.slot, e.prop, e.found ? 1 : 0]); }
  else if (G.id === 'music') { m.at = Math.round(now - G.t0); m.st = all.map((e) => [e.p.slot, e.part, e.hits]); }
  return m;
}

// ---- joining, starting, ending -----------------------------------------------------------------------------------------
function join(room, G, p, now) {
  const d = GAMES[G.id], e = { p };
  if (G.ph === 'on') {
    if (G.id === 'race' || G.id === 'jump') {
      if (now > G.end - 20000) return null;                       // too little time left for a fair run
      e.t0 = now + LATE;
    } else if (G.id === 'ball') {
      const n0 = [...G.who.values()].filter((x) => x.team === 0).length;
      e.team = n0 <= G.who.size - n0 ? 0 : 1;
    } else if (G.id === 'hide') {
      e.prop = (p.slot * 3) % d.props.length; e.found = false;
    } else if (G.id === 'music') {
      e.part = freeStone(G, p); e.hits = 0; e.taps = new Set();
    }
  }
  start1(G.id, e, G, now);
  G.who.set(p.slot, e);
  return e;
}
function start1(id, e, G, now) {
  if (id === 'race') { e.next = 0; e.ms = 0; if (e.t0 === undefined) e.t0 = now; }
  if (id === 'jump') { e.bar = 0; e.flag = 0; e.ms = 0; e.miss = 0; e.prev = undefined; if (e.t0 === undefined) e.t0 = now; }
}
function freeStone(G, p) {
  const taken = new Set([...G.who.values()].map((x) => x.part));
  const on = stoneOf(p.x, p.z);
  if (on >= 0 && !taken.has(on)) return on;
  for (let i = 0; i < GAMES.music.parts.length; i++) if (!taken.has(i)) return i;
  return G.who.size % GAMES.music.parts.length;
}

function begin(room, G, now) {
  const d = GAMES[G.id], all = [...G.who.values()];
  G.ph = 'on';
  if (G.id === 'race' || G.id === 'jump') { G.end = now + d.open * 1000; for (const e of all) { e.t0 = now; start1(G.id, e, G, now); } }
  if (G.id === 'ball') {
    G.end = now + d.long * 1000; G.sc = [0, 0];
    G.ball = { x: d.field.x, z: d.field.z, vx: 0, vz: 0, moved: true };
    all.forEach((e, i) => { e.team = i % 2; });
  }
  if (G.id === 'hide') {
    const order = all.sort((a, b) => a.p.slot - b.p.slot);
    G.sk = order[state(room).turn++ % order.length].p.slot;
    G.seekAt = now + d.count * 1000; G.end = G.seekAt + d.seek * 1000;
    for (const e of all) { e.prop = (e.p.slot * 3) % d.props.length; e.found = false; }
  }
  if (G.id === 'music') {
    G.t0 = now + 16 * stepMs;                                     // one bar to count in
    G.end = G.t0 + d.bars * 16 * stepMs + 400;
    for (const e of all) { e.part = -1; e.hits = 0; e.taps = new Set(); }
    for (const e of all) e.part = freeStone(G, e.p);
  }
  near(room, view(G, now));
}

function finish(room, G, now, sum) {
  const d = GAMES[G.id];
  for (const e of G.who.values()) {
    if (!live(e.p)) continue;
    const me = G.id === 'race' ? { ms: e.ms } : G.id === 'jump' ? { ms: e.ms, miss: e.miss }
      : G.id === 'ball' ? { team: e.team } : G.id === 'hide' ? { seeker: e.p.slot === G.sk, found: !!e.found }
      : { hits: e.hits, of: notesOf(e.part) };
    room.tell(e.p, { t: 'play', g: G.id, s: 'end', keep: d.keep, ...sum, me });
  }
  G.ph = 'rest'; G.end = now + REST; G.who.clear();
  near(room, view(G, now));
}
const notesOf = (part) => GAMES.music.bars * (GAMES.music.parts[part]?.notes.split('1').length - 1 || 0);

function leave(room, G, slot, now) {
  const e = G.who.get(slot);
  if (!e) return;
  G.who.delete(slot);
  if (G.ph !== 'on') return;
  if (G.id === 'hide' && slot === G.sk) return finish(room, G, now, { win: 'hiders', left: true });
  if (G.who.size === 0) { G.ph = 'rest'; G.end = now + REST; near(room, view(G, now)); }
}

// ---- each game, while it is on -----------------------------------------------------------------------------------------
function runRace(room, G, now) {
  const d = GAMES.race;
  for (const e of G.who.values()) {
    if (e.ms || now < e.t0) continue;
    const ring = d.path[e.next], p = e.p;
    if (flat(p.x, p.z, ring[0], ring[1]) <= d.ring && up(p) <= d.high) {
      e.next++;
      if (e.next >= d.path.length) e.ms = Math.round(now - e.t0);
      near(room, { t: 'play', g: 'race', s: 'ring', p: p.slot, n: e.next, ms: e.ms });
    }
  }
  const all = [...G.who.values()];
  if (now >= G.end || (all.length && all.every((e) => e.ms))) {
    const done = all.filter((e) => e.ms).sort((a, b) => a.ms - b.ms).map((e) => [e.p.slot, e.ms]);
    finish(room, G, now, { done });
  }
}

function runJump(room, G, now) {
  const d = GAMES.jump, last = d.path.length;
  for (const e of G.who.values()) {
    if (e.ms || now < e.t0) continue;
    const p = e.p, f = barFrame(e.bar), ax = p.x - f.x, az = p.z - f.z;
    const along = ax * f.ux + az * f.uz, across = Math.abs(ax * f.uz - az * f.ux);
    const close = across <= d.wide && Math.abs(along) <= d.near * 3;
    if (close && e.prev !== undefined && e.prev < 0 && along >= 0) {
      if (up(p) >= d.clear) {
        e.bar++;
        if (e.bar % 4 === 0) e.flag = Math.min(e.bar, last - 1);
        if (e.bar >= last) e.ms = Math.round(now - e.t0);
        near(room, { t: 'play', g: 'jump', s: 'over', p: p.slot, n: e.bar, ms: e.ms });
      } else {
        e.miss++; e.bar = e.flag;
        near(room, { t: 'play', g: 'jump', s: 'back', p: p.slot, n: e.bar });
      }
      e.prev = undefined;
      continue;
    }
    e.prev = close ? along : undefined;
  }
  const all = [...G.who.values()];
  if (now >= G.end || (all.length && all.every((e) => e.ms))) {
    const done = all.filter((e) => e.ms).sort((a, b) => a.ms - b.ms).map((e) => [e.p.slot, e.ms]);
    finish(room, G, now, { done });
  }
}

function runBall(room, G, now, dt) {
  const d = GAMES.ball, f = d.field, b = G.ball;
  for (const e of G.who.values()) {
    const p = e.p, dx = b.x - p.x, dz = b.z - p.z, dist = Math.hypot(dx, dz);
    if (dist > 0.05 && dist < d.kick + d.ballR && up(p) < 2.5) {
      const sp = Math.max(9, Math.hypot(b.vx, b.vz));
      b.vx = (dx / dist) * sp; b.vz = (dz / dist) * sp; b.moved = true;
    }
  }
  const keep = Math.pow(d.drag, dt);
  b.vx *= keep; b.vz *= keep;
  if (Math.hypot(b.vx, b.vz) < 0.15) { b.vx = 0; b.vz = 0; } else b.moved = true;
  b.x += b.vx * dt; b.z += b.vz * dt;
  const wz = f.hz - d.ballR, wx = f.hx - d.ballR;
  if (Math.abs(b.z - f.z) > wz) { b.z = f.z + Math.sign(b.z - f.z) * wz; b.vz = -b.vz * 0.8; }
  if (Math.abs(b.x - f.x) > wx) {
    if (Math.abs(b.z - f.z) < f.goal) {
      const team = b.x > f.x ? 0 : 1;                             // team 0 scores in the east goal, team 1 in the west
      G.sc[team]++;
      Object.assign(b, { x: f.x, z: f.z, vx: 0, vz: 0, moved: true });
      near(room, { t: 'play', g: 'ball', s: 'goal', team, sc: G.sc.slice() });
      if (G.sc[team] >= d.win) return finish(room, G, now, { sc: G.sc.slice(), win: team });
    } else { b.x = f.x + Math.sign(b.x - f.x) * wx; b.vx = -b.vx * 0.8; }
  }
  if (now >= G.end) finish(room, G, now, { sc: G.sc.slice(), win: G.sc[0] === G.sc[1] ? -1 : G.sc[0] > G.sc[1] ? 0 : 1 });
}

function runHide(room, G, now) {
  const d = GAMES.hide;
  if (now >= G.seekAt) {
    for (const e of G.who.values()) {
      if (e.p.slot === G.sk || e.found) continue;
      if (flat(e.p.x, e.p.z, d.area.x, d.area.z) > d.area.r) {
        e.found = true;
        near(room, { t: 'play', g: 'hide', s: 'found', p: e.p.slot, out: 1 });
      }
    }
  }
  const hiders = [...G.who.values()].filter((e) => e.p.slot !== G.sk);
  if (now >= G.seekAt && hiders.length && hiders.every((e) => e.found)) return finish(room, G, now, { win: 'seeker', sk: G.sk });
  if (!hiders.length && now >= G.seekAt) return finish(room, G, now, { win: 'seeker', sk: G.sk });
  if (now >= G.end) finish(room, G, now, { win: 'hiders', sk: G.sk, hid: hiders.filter((e) => !e.found).length });
}

function runMusic(room, G, now) {
  if (now < G.end) return;
  const all = [...G.who.values()];
  const hits = all.reduce((n, e) => n + e.hits, 0), of = all.reduce((n, e) => n + notesOf(e.part), 0);
  finish(room, G, now, { pct: of ? Math.round((hits / of) * 100) : 0 });
}

const RUN = { race: runRace, jump: runJump, ball: runBall, hide: runHide, music: runMusic };

// ---- the room's heartbeat ----------------------------------------------------------------------------------------------
export function playTick(room, now) {
  const P = state(room);
  if (now - P.tickAt < 1000 / T.ticksHz) return;
  const dt = Math.min(0.2, (now - (P.tickAt || now)) / 1000);
  P.tickAt = now;
  const players = [...room.present()].filter(live);
  const anyNear = players.some((p) => flat(p.x, p.z, MEAD.x, MEAD.z) <= T.near);
  let busy = false;
  for (const id of GAME_IDS) {
    const G = P.g[id], d = GAMES[id];
    if (G.ph === 'rest') { if (now >= G.end) { P.g[id] = fresh(id); near(room, view(P.g[id], now)); } busy = true; continue; }
    if (!anyNear && G.ph !== 'on') { if (G.who.size) G.who.clear(); continue; }
    if (G.ph === 'idle' || G.ph === 'count') {
      for (const p of players) {
        const inside = inSpot(p, d);
        if (inside && !G.who.has(p.slot)) G.who.set(p.slot, { p });
        if (!inside && G.who.has(p.slot)) G.who.delete(p.slot);
      }
      if (G.ph === 'idle' && G.who.size >= d.need) { G.ph = 'count'; G.at = now + d.wait * 1000; }
      else if (G.ph === 'count' && G.who.size < d.need) G.ph = 'idle';
      else if (G.ph === 'count' && now >= G.at) begin(room, G, now);
    } else if (G.ph === 'on') {
      for (const p of players) if (!G.who.has(p.slot) && inSpot(p, d)) join(room, G, p, now);
      for (const [slot, e] of G.who) if (!live(e.p) || flat(e.p.x, e.p.z, d.spot.x, d.spot.z) > FAR) leave(room, G, slot, now);
      if (G.ph === 'on') RUN[id](room, G, now, dt);
    }
    if (G.who.size || G.ph !== 'idle') busy = true;
  }
  if (now - P.castAt >= 1000 / T.castHz) {
    P.castAt = now;
    for (const id of GAME_IDS) {
      const G = P.g[id], loud = G.ph !== 'idle' || G.who.size > 0;
      if (loud || G.loud) near(room, view(G, now));
      G.loud = loud;
    }
  }
  const ball = P.g.ball;
  if (ball.ph === 'on' && ball.ball.moved && now - P.ballAt >= 1000 / T.ballHz) {
    P.ballAt = now; ball.ball.moved = false;
    near(room, { t: 'play', g: 'ball', s: 'ball', x: r2(ball.ball.x), z: r2(ball.ball.z), vx: r2(ball.ball.vx), vz: r2(ball.ball.vz) });
  }
  return busy;
}

/** A player who leaves the room leaves every game. */
export function playUnseat(room, p) {
  if (!room.play) return;
  const now = room.play.tickAt || 0;
  for (const id of GAME_IDS) leave(room, room.play.g[id], p.slot, now);
  room.play.b.delete(p.slot);
}

/** A player who arrives sees the games already going. */
export function playWelcome(room, p) {
  if (!room.play) return;
  const now = room.play.tickAt || 0;
  for (const id of GAME_IDS) { const G = room.play.g[id]; if (G.ph !== 'idle' || G.who.size) room.tell(p, view(G, now)); }
}

function allow(P, slot, now) {
  let b = P.b.get(slot);
  if (!b) P.b.set(slot, (b = { v: T.rate * 2, t: now }));
  b.v = Math.min(T.rate * 2, b.v + ((now - b.t) / 1000) * T.rate); b.t = now;
  if (b.v < 1) return false;
  b.v -= 1; return true;
}

/** The one message players send: { t:'play', k, ... } with whole numbers only. */
export function playSay(link, p, room, m, now) {
  if (!m || typeof m.k !== 'string' || !KINDS.has(m.k)) return link.trouble(2, 'play kind');
  const P = state(room);
  if (!allow(P, p.slot, now)) return link.trouble(0.5, 'play rate');
  if (m.k === 'out') { for (const id of GAME_IDS) leave(room, P.g[id], p.slot, now); return undefined; }
  if (m.k === 'tap') {
    const G = P.g.music, e = G.who.get(p.slot), d = GAMES.music;
    if (!isInt(m.b, 0, d.bars * 16 - 1)) return link.trouble(2, 'play tap');
    if (G.ph !== 'on' || !e || e.taps.has(m.b)) return undefined;
    if (d.parts[e.part].notes[m.b % 16] !== '1') return undefined;
    if (Math.abs(now - (G.t0 + m.b * stepMs)) > stepMs * 1.5 + 300) return undefined;
    e.taps.add(m.b); e.hits++;
    near(room, { t: 'play', g: 'music', s: 'tap', p: p.slot, b: m.b, part: e.part }, p);
    return undefined;
  }
  const G = P.g.hide, d = GAMES.hide, e = G.who.get(p.slot);
  if (m.k === 'prop') {
    if (!isInt(m.i, 0, d.props.length - 1)) return link.trouble(2, 'play prop');
    if (G.ph !== 'on' || !e || e.found || p.slot === G.sk) return undefined;
    e.prop = m.i;
    near(room, { t: 'play', g: 'hide', s: 'prop', p: p.slot, i: m.i });
    return undefined;
  }
  // tag
  if (!isInt(m.p, 0, 255)) return link.trouble(2, 'play tag');
  if (G.ph !== 'on' || p.slot !== G.sk || now < G.seekAt) return undefined;
  const h = G.who.get(m.p);
  if (h && !h.found && h.p.slot !== G.sk && flat(p.x, p.z, h.p.x, h.p.z) <= d.tag) {
    h.found = true;
    near(room, { t: 'play', g: 'hide', s: 'found', p: m.p });
  } else room.tell(p, { t: 'play', g: 'hide', s: 'miss' });
  return undefined;
}

/** For the server's message table: SAY.play. */
export function addPlay(SAY) { SAY.play = playSay; }
