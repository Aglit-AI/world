// Timed defence: when will each blow land? Reads the enemies' own state every frame and lists the blows about to reach this
// hero, so the sign, the count and the button all agree with the moment combat.js asks defend(). One entry per true impact.
// How an enemy describes its blow is written down in TIMING.md.
import { G, angleDelta } from '../../../../core.js';
import { ANSWER, BEAST_MOVES, TUNE } from './rules.js';

const HERO_R = 0.4;
const RAIN_FALL = 0.85;          // enemies.js RAIN_WARN: from the circle on the ground to the strike
const DIRECT = { melee: 1, lunge: 1, swoop: 1, shoot: 1 };
export const answerOf = (kind) => ANSWER[kind] || 'parry';

const uids = new WeakMap(); let uid = 0;
const idOf = (o) => { let n = uids.get(o); if (!n) uids.set(o, n = ++uid); return n; };

/** A lunge strikes where its dash ends (enemies.js active()): seconds of dash still to run. */
function dashLeft(e, a, p) {
  const sp = (e._dash || 0) / Math.max(0.05, a.active || 0.15);
  if (sp <= 0) return 0;
  const run = e.state === 'active' ? (e._dashLeft || 0) : e._dash;
  const go = Math.max(0, Math.min(run, Math.hypot(e.x - p.x, e.z - p.z) - (a.reach || 1) * 0.55 - (e.radius || 0.5) * 0.3));
  return Math.min(go / sp, Math.max(0, (a.active || 0.15) - (e.state === 'active' ? e.stateT || 0 : 0)));
}
/** A big beast's moves (src/anime/beasts): wind-ups shorten with rage; some then cross the gap. */
function beastLead(e, m, d) {
  const r = Math.max(0.5, e._rage || 1);
  switch (e._move) {
    case 'rake': return 0.76 / Math.min(r, 1.2) + 0.02;
    case 'bite': return 0.9 / (r * 0.97) + Math.max(0, d - 2.2) / 34;
    case 'whip': return 0.95 / r + 0.3;
    case 'pounce': return 0.92 / r + 0.66;
    default: return m.lead / r;
  }
}
/** Can this blow reach the hero at all? Signs over enemies that cannot would teach the wrong thing. */
function reaches(e, a, d, p) {
  const far = Math.max(a.reach || 0, a.radius || 0, a.length || 0, a.emergeRadius || 0, a.maxR || 0, (a.ring && a.ring.maxR) || 0,
    a.kind === 'lunge' ? (e._dash || 0) + (a.reach || 0) : 0, a.kind === 'swoop' ? a.dist || 0 : 0, a.then ? a.then.radius : 0);
  if (far > 0 && a.kind !== 'shoot' && a.kind !== 'volley' && a.kind !== 'burrow' && a.kind !== 'pull' && d > far + (e.radius || 0.5) + 1.2) return false;
  if (a.kind === 'spin' && d > (a.radius || 3) + 2.5) return false;
  if (DIRECT[a.kind] && d > (e.radius || 0.5) + 1.2) {
    const yaw = e._aimYaw !== undefined ? e._aimYaw : e.yaw || 0;
    if (Math.abs(angleDelta(yaw, Math.atan2(p.x - e.x, p.z - e.z))) > (a.kind === 'melee' ? (a.arc || 1.6) / 2 : 0.25) + 0.45) return false;
  }
  return true;
}
/** Seconds of game time until this enemy's current attack strikes the hero, or -1. Sets _n: which strike of the attack it is. */
let _n = 0;
function untilStrike(e, a, d, p) {
  const t = e.stateT || 0, wind = e.state === 'windup', left = (a.windup || 0) - t, act = a.active || 0.15;
  _n = 0;
  if (a.lands !== undefined) return a.lands - (wind ? t : (a.windup || 0) + t);
  if (wind) {
    switch (a.kind) {
      case 'lunge': return left + dashLeft(e, a, p);
      case 'swoop': return left + (a.dist ? Math.max(0, d - (a.width || 1) / 2 - HERO_R) / (a.dist / act) : 0);
      case 'slam': return left + (a.ring && d > (a.radius || 2) + HERO_R ? 0.05 + Math.max(0, d - (a.radius || 2) * 0.6 - (a.ring.width || 1.2) / 2 - HERO_R) / (a.ring.speed || 8) : 0);
      case 'nova': return left + (a.speed ? Math.max(0, d - (e.radius || 0.5) * 0.5 - (a.width || 1.2) / 2 - HERO_R) / a.speed : 0);
      case 'burrow': case 'pull': return a.id ? left + act : left;
      case 'shoot': case 'volley': return left + (a.speed ? Math.max(0, d - (e.radius || 0.5)) / a.speed : 0);
      case 'lob': return left + (a.flight || 0);
      case 'rain': return left + (a.id ? RAIN_FALL : 0);
      case 'beam': return left + sweepLeft(e, a, p, act);
      default: return left;
    }
  }
  if (e.state !== 'active' || !a.id) return -1;
  switch (a.kind) {
    case 'lunge': return e._dashLeft > 0 ? dashLeft(e, a, p) : -1;
    case 'swoop': { const ahead = (p.x - e.x) * Math.sin(e._aimYaw) + (p.z - e.z) * Math.cos(e._aimYaw); return e._hitDone || ahead < 0 ? -1 : Math.max(0, d - (a.width || 1) / 2 - HERO_R) / ((a.dist || 6) / act); }
    case 'spin': _n = (e._sub || 0) + 1; return (e._sub || 0) < (a.ticks || 4) ? Math.max(0, e._subT || 0) : -1;
    case 'burrow': case 'pull': return (e._actDur || act) - t;
    case 'beam': return a.sweep ? sweepLeft(e, a, p, e._actDur || act) : -1;
    default: return -1;
  }
}
/** A sweeping beam reaches the hero when it has turned that far. */
function sweepLeft(e, a, p, act) {
  if (!a.sweep) return 0;
  const dir = e._sweepDir || 1, to = Math.atan2(p.x - e.x, p.z - e.z), d = Math.hypot(p.x - e.x, p.z - e.z);
  const turn = angleDelta(e._beamYaw || 0, to) * dir - Math.asin(Math.min(1, ((a.width || 1) / 2 + HERO_R) / Math.max(1, d)));
  return turn < -0.3 ? 99 : Math.max(0, turn) / (a.sweep / act);
}

const out = [], pool = [];
const LEAP = 0.1;               // a jump needs this long to clear the ground: its sign is that much ahead of the wave
function add(src, id, inSec, answer, x, y, z) {
  if (answer === 'jump') { inSec -= LEAP; if (inSec < 0) return; }
  const o = pool[out.length] || (pool[out.length] = {});
  o.src = src; o.key = id; o.inSec = inSec; o.answer = answer; o.x = x; o.y = y; o.z = z;
  out.push(o);
}
/** Above its head, or as high as the view still shows when a tall one stands close. */
const cap = (e) => { const p = G.player.pos, d = Math.hypot(e.x - p.x, e.z - p.z); return (e.y || 0) + Math.min(e.height || 1.6, 2 + d * 0.22) + 0.45; };

/** Blows about to land on this hero, soonest first: { src, key, inSec (real seconds), answer, x, y, z }. The list is reused. */
export function threats(cues, live, dt = 0) {
  out.length = 0;
  if (G.mode !== 'play') return out;
  const p = G.player.pos, scale = live ? 1 : Math.max(0.05, G.time.scale), most = TUNE.glintLead;
  for (const e of G.enemies) {
    if (!e || !e.alive || e.removed || (e.staggerT || 0) > 0 || (e._turnedT || 0) > G.time.now) continue;
    const d = Math.hypot(e.x - p.x, e.z - p.z);
    if (d > TUNE.glintRange) continue;
    const a = e._atk;
    let inSec = -1, kind = null, ans = null;
    if (a && (e.state === 'windup' || e.state === 'active')) {
      kind = a.kind; ans = a.answer || answerOf(kind);
      if (ans === 'none' || !reaches(e, a, d, p)) continue;
      if (kind === 'shoot' && e._net && e._net.aim) continue;            // aimed at somebody else
      inSec = untilStrike(e, a, d, p);
    } else if (e.external && e._move && BEAST_MOVES[e._move] && BEAST_MOVES[e._move].lead > 0) {
      const m = BEAST_MOVES[e._move];
      _n = 0; kind = m.kind; ans = m.answer || answerOf(kind); inSec = beastLead(e, m, d) - (e._moveT || 0);
    }
    if (inSec < 0) continue;
    if (e.external) inSec = Math.max(0, inSec - dt * scale);          // these move right after this is read (main.js)
    inSec /= scale;
    if (inSec <= most) add(e, 'e' + idOf(e) + ':' + (e._atkI || 0) + ':' + _n, inSec, ans, e.x, e.hidden ? (e.y || 0) + 1.2 : cap(e), e.z);
  }
  // shots in the air: the sign flies with them
  for (const q of G.projectiles) {
    if (!q || !q.alive || q.owner !== 'enemy') continue;
    const rx = p.x - q.x, ry = p.y + 0.9 - q.y, rz = p.z - q.z, d = Math.hypot(rx, rz), v = Math.hypot(q.vx, q.vz);
    if (d > TUNE.glintRange || v < 0.5) continue;
    let t;
    if (q._lob) {
      t = q.life - 0.6 - q.age;
      if (Math.hypot(q.x + q.vx * t - p.x, q.z + q.vz * t - p.z) > (q.aoe || 1.5) + 0.8) continue;
    } else {
      t = (rx * q.vx + rz * q.vz) / (v * v);
      const off = Math.hypot(rx - q.vx * t, rz - q.vz * t);
      if (t <= 0 || off > (q.radius || 0.3) + HERO_R + (q.homing > 0 ? 1.5 : 0.35) || Math.abs(ry - q.vy * t) > 2.4) continue;
      t = Math.max(0, t - ((q.radius || 0.3) + HERO_R) / v);
    }
    if (t >= 0 && t / scale <= most) add(q.src || q, 'p' + idOf(q) + ':' + Math.round((q.life || 0) * 100), t / scale, q._lob ? 'dodge' : 'parry', q.x, q.y + 0.5, q.z);
  }
  // waves along the ground and strikes from above (enemies.js)
  const hz = G.sys.enemies && G.sys.enemies.hazardList ? G.sys.enemies.hazardList() : null;
  if (hz) for (const h of hz) {
    const d = Math.hypot(h.x - p.x, h.z - p.z);
    let t;
    if (h.type === 'ring') {
      if (h.hit || d > h.maxR + 1) continue;
      const gap = d - h.r - h.width / 2 - HERO_R;
      if (gap < 0) continue;
      t = Math.max(0, h.delay) + gap / h.speed;
    } else { if (d > h.radius + 0.8) continue; t = h.delay; }
    if (t / scale <= most) add(h.src || h, 'h' + idOf(h) + ':' + Math.round(h.x * 10) + ':' + Math.round(h.z * 10), t / scale, answerOf(h.a && h.a.kind), p.x + (h.x - p.x) * 0.3, p.y + 2.3, p.z + (h.z - p.z) * 0.3);
  }
  // blows announced by hand: hunts, villagers, other players (G.sys.defence.cue)
  const now = G.time.now;
  for (const [id, c] of cues) {
    const inSec = c.at - now, s = c.src;
    if (inSec < -0.1) { cues.delete(id); continue; }
    if (inSec >= 0 && inSec <= most) add(s, 'c' + id, inSec, c.answer || 'parry', c.x !== undefined ? c.x : s.x, c.y !== undefined ? c.y : cap(s), c.z !== undefined ? c.z : s.z);
  }
  out.sort((a, b) => a.inSec - b.inSec);
  return out;
}
