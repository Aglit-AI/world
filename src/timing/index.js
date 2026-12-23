// Timed defence: the parry, the perfect dodge and the counter that follows either.
//
// combat.js asks defend() just before an enemy blow would land; a parry pressed in time stops it, staggers the
// enemy and opens a counter. A dash started just before a blow is a perfect dodge: a short slow-down (only shown,
// never applied, in a shared room), a burst in the hero's element with an afterimage, and the same opening.
// Parries and perfect dodges in a row build to a finisher. Registered as G.sys.defence (the name src/hunt.js
// looks for) and G.sys.timing. Visuals live in look.js; the numbers in rules.js.
import { G, on, emit, activeHeroId } from '../core.js';
import { HEROES } from '../data.js';
import { ANSWER, BEAST_MOVES, WINDOWS, TUNE, TRAITS, TRAIT_RANGE } from './rules.js';
import * as look from './look.js';

const S = {
  pressT: -1e9,          // when the parry was last pressed
  readyUntil: -1e9,      // the press is live until then
  restUntil: -1e9,       // a press that met nothing rests the parry until then
  spent: true,           // the current press already met a blow
  dashT: -1e9, dashUsed: true,
  openUntil: -1e9, openFoe: null,
  chain: 0, chainT: -1e9,
  slowT: -1, slowing: false,
  hitT: -1e9,            // when a blow last landed on the hero
  missT: -1e9,           // when a press last ran out without meeting a blow
  padHeld: false,
};
/** Counts for testing and tuning (window.__game.sys.timing.stats). */
export const stats = { press: 0, parry: 0, perfect: 0, early: 0, late: 0, miss: 0, wrongKind: 0, hitOpen: 0, dodge: 0, counter: 0, finisher: 0 };
const guards = new Map();            // big enemy -> { n, t }: parries taken towards a stagger
const cues = new Map();              // hunt cues: id -> { src, at, x, y, z, answer, kind }
let cueId = 0;

const now = () => G.time.now;
const live = () => !!(G.sys.net && G.sys.net.live);
const heroDef = () => HEROES[activeHeroId()] || null;
export const element = () => { const h = heroDef(); return (h && h.element) || 'none'; };
function trait() {
  const h = heroDef(), t = (h && TRAITS[h.weaponType]) || TRAITS.sword;
  return t;
}
export function windows() { return WINDOWS[G.settings.parryWindow] || WINDOWS.steady; }
export function answerOf(kind) { return ANSWER[kind] || 'parry'; }

/** Kind of the blow an enemy is throwing (the beast reports its move instead of an attack record). */
function kindOf(enemy, kind) {
  if (kind) return kind;
  if (!enemy) return null;
  if (enemy._atk && enemy._atk.kind) return enemy._atk.kind;
  const m = enemy._move && BEAST_MOVES[enemy._move];
  return m ? m.kind : 'melee';
}
function answerFor(enemy, kind) {
  const m = enemy && enemy.external && enemy._move && BEAST_MOVES[enemy._move];
  if (m && m.answer) return m.answer;
  return answerOf(kind);
}
const big = (e) => !!e && (e.boss || e.elite || e.external || (e.radius || 0) >= 1.6);

// -----------------------------------------------------------------------------------------------------------
// input
// -----------------------------------------------------------------------------------------------------------
function typing(t) { return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
function canPress() {
  const p = G.player;
  if (G.mode !== 'play' || !p || p.state === 'dead') return false;
  const home = G.sys.home;
  if (home && home.tending) return false;              // the homestead's own keys are in use
  return true;
}
/** The parry button: R, the right mouse button while the pointer is captured, the left trigger, or the thumb button. */
export function press() {
  if (!canPress()) return false;
  const t = now();
  if (t - S.hitT < 0.3) stats.late++;                  // the blow already landed: too late
  if (t < S.restUntil) return false;                   // resting after a press that met nothing: short, never long
  stats.press++;
  S.pressT = t; S.spent = false;
  S.readyUntil = t + windows().parry * trait().window;
  look.pose(t);
  return true;
}
function onKey(e) {
  if (e.code !== 'KeyR' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
  press();
}
function onMouse(e) {
  if (e.button !== 2 || !document.pointerLockElement) return;
  press();
}
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : null;
  let held = false;
  if (pads) for (const gp of pads) { if (gp && gp.buttons[6] && (gp.buttons[6].pressed || gp.buttons[6].value > 0.5)) { held = true; break; } }
  if (held && !S.padHeld) press();
  S.padHeld = held;
}

// -----------------------------------------------------------------------------------------------------------
// judging: combat.js calls this right before an enemy blow lands on the hero
// -----------------------------------------------------------------------------------------------------------
/**
 * True when the blow is stopped (parried). A perfect dodge returns false and lets combat count the ordinary
 * dodge as well. proj: the projectile when the blow is a shot (combat removes it when this returns true).
 */
export function defend(enemy, kind, shape, proj) {
  if (G.mode !== 'play') return false;
  const p = G.player, t = now();
  const k = kindOf(enemy, kind), ans = answerFor(enemy, k);
  if (ans === 'none') return false;
  // parry
  if (!S.spent && t <= S.readyUntil) {
    if (ans === 'parry') {
      S.spent = true;
      const perfect = isPerfect(t);
      parried(enemy, k, perfect, proj);
      p.iframeT = Math.max(p.iframeT || 0, 0.2);      // the rest of the same swing passes harmlessly
      return true;
    }
    stats.wrongKind++;
    look.wrongKind(enemy, ans);
  }
  // perfect dodge
  if (p.iframeT > 0 && !S.dashUsed && t - S.dashT <= windows().dodge && enemy) {
    S.dashUsed = true;
    perfectDodge(enemy, k);
    return false;
  }
  if (!(p.iframeT > 0)) {
    S.hitT = t;
    if (t - S.missT < 0.45) stats.early++;               // pressed, ran out, and then the blow came
    if (t < S.openUntil) stats.hitOpen++;
  }
  return false;
}
/** Perfect: the blow lands in the last part of the press window, right after the press. */
function isPerfect(t) { return t - S.pressT <= windows().perfect * trait().window + 1 / 30; }

function parried(enemy, kind, perfect, proj) {
  const t = now();
  stats.parry++; if (perfect) stats.perfect++;
  const tr = trait();
  let broke = false;
  if (enemy && enemy.alive && !enemy._net) {
    if (big(enemy)) {
      let g = guards.get(enemy);
      if (!g || t - g.t > TUNE.guardsFade) { g = { n: 0, t }; guards.set(enemy, g); }
      g.n += perfect ? 2 : 1; g.t = t;
      const need = enemy.boss ? TUNE.guardsBoss : TUNE.guardsBig;
      if (g.n >= need) { g.n = 0; broke = true; enemy.staggerT = Math.max(enemy.staggerT || 0, TUNE.staggerBig * tr.stagger); }
      look.guard(enemy, broke ? 0 : g.n, need);
    } else {
      broke = true;
      enemy.staggerT = Math.max(enemy.staggerT || 0, (perfect ? TUNE.staggerPerfect : TUNE.stagger) * tr.stagger);
    }
  }
  if (proj && proj.src && proj.src.alive && !proj.src._net && !big(proj.src)) proj.src.staggerT = Math.max(proj.src.staggerT || 0, 0.5 * tr.stagger);
  if (enemy && enemy._net) report('parry', enemy, perfect);
  if (G.time.hitstop < 0.07) G.time.hitstop = 0.07;
  chainUp(enemy);
  emit('defence:parry', { enemy, perfect, kind, broke });
  look.parry(enemy, perfect, broke, proj);
}

function perfectDodge(enemy, kind) {
  stats.dodge++;
  if (!live()) { S.slowT = 0; S.slowing = true; }
  if (enemy && enemy._net) report('clean', enemy, true);
  chainUp(enemy);
  emit('defence:clean', { enemy, kind });
  look.dodge(enemy, live());
}

function chainUp(enemy) {
  const t = now();
  if (t - S.chainT > TUNE.chainFade) S.chain = 0;
  S.chain++; S.chainT = t;
  S.openUntil = t + TUNE.opening; S.openFoe = enemy && enemy.alive ? enemy : null;
  look.chain(S.chain, TUNE.finisherAt);
}
/** In a shared room the server owns the enemies: tell it, it decides (see the request to team Together). */
function report(what, enemy, perfect) {
  const net = G.sys.net;
  try { if (net && typeof net.defence === 'function') net.defence(what, enemy, !!perfect); } catch (err) { /* the room has no such message yet */ }
}

// -----------------------------------------------------------------------------------------------------------
// the counter
// -----------------------------------------------------------------------------------------------------------
function nearestFoe(maxD) {
  const p = G.player.pos; let best = null, bd = maxD * maxD;
  for (const e of G.enemies) {
    if (!e || !e.alive || e.removed || e.hidden) continue;
    const d = (e.x - p.x) ** 2 + (e.z - p.z) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function counter() {
  const t = now();
  if (t > S.openUntil) return;
  let foe = S.openFoe && S.openFoe.alive && !S.openFoe.removed ? S.openFoe : nearestFoe(TUNE.reach);
  if (!foe) return;
  const p = G.player, pos = p.pos, combat = G.sys.combat;
  const dx = foe.x - pos.x, dz = foe.z - pos.z, d = Math.hypot(dx, dz);
  if (d > TUNE.reach + (foe.radius || 0)) return;
  const finisher = S.chain >= TUNE.finisherAt;
  // close the gap: stop just short of the enemy, never through walls
  const stop = (foe.radius || 0.6) + 1.1;
  if (d > stop) {
    const k = (d - stop) / d, world = G.sys.world;
    let x = pos.x + dx * k, z = pos.z + dz * k;
    if (world && world.resolveCircle) { const r = world.resolveCircle(x, z, 0.4, _spot); if (r) { x = r.x; z = r.z; } }
    look.dash(pos.x, pos.y, pos.z, x, z);
    pos.x = x; pos.z = z;
  }
  p.yaw = Math.atan2(dx, dz);
  if (p.model) p.model.rotation.y = p.yaw;
  const tr = trait();
  if (combat && combat.damageEnemy) combat.damageEnemy(foe, {
    heroId: activeHeroId(), mult: (finisher ? TUNE.finisherMult : TUNE.counterMult) * tr.counter, element: element(),
    kind: 'normal', poise: (finisher ? TUNE.finisherPoise : TUNE.counterPoise) * tr.stagger, heavy: true,
    x: foe.x, y: foe.y + (foe.height || 1.4) * 0.6, z: foe.z,
  });
  if (G.time.hitstop < (finisher ? 0.12 : 0.06)) G.time.hitstop = finisher ? 0.12 : 0.06;
  stats.counter++;
  if (finisher) { stats.finisher++; S.chain = 0; }
  S.openUntil = -1e9; S.openFoe = null;
  emit('defence:counter', { enemy: foe, finisher });
  look.counter(foe, finisher);
  look.chain(S.chain, TUNE.finisherAt);
}
const _spot = { x: 0, z: 0, hit: false };

// -----------------------------------------------------------------------------------------------------------
// threats the look shows a glint for
// -----------------------------------------------------------------------------------------------------------
const _threats = [];
// a lunge strikes where its dash ends (enemies.js active()): game seconds of dash still to run
function dashLeft(e, p) {
  const a = e._atk, sp = (e._dash || 0) / Math.max(0.05, a.active || 0.15);
  if (sp <= 0) return 0;
  const run = e.state === 'active' ? (e._dashLeft || 0) : e._dash;
  const go = Math.max(0, Math.min(run, Math.hypot(e.x - p.x, e.z - p.z) - (a.reach || 1) * 0.55 - (e.radius || 0.5) * 0.3));
  return Math.min(go / sp, Math.max(0, (a.active || 0.15) - (e.state === 'active' ? e.stateT || 0 : 0)));
}
// a slam that misses up close sends a ring outward (enemies.js addRing): its travel to the hero
function ringLeft(e, p) {
  const a = e._atk, g = a.ring;
  const d = Math.hypot(e.x - p.x, e.z - p.z);
  if (!g || d <= (a.radius || 2) + 0.4) return 0;
  return 0.05 + Math.max(0, d - (a.radius || 2) * 0.6 - (g.width || 1.2) / 2 - 0.4) / (g.speed || 8);
}

// a big beast's moves (src/anime/beasts): wind-up shortens with rage; a bite then dashes the gap, a tail
// sweep reaches the hero partway round. Moves without a known shape fall back to the rule's lead.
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
/** Blows about to land near the hero: { src, inSec (real seconds), x, y, z, answer }. Reused list. */
export function threats() {
  _threats.length = 0;
  const p = G.player.pos, R2 = TUNE.glintRange * TUNE.glintRange, scale = live() ? 1 : Math.max(0.05, G.time.scale);
  for (const e of G.enemies) {
    if (!e || !e.alive || e.removed || e.hidden) continue;
    if ((e.x - p.x) ** 2 + (e.z - p.z) ** 2 > R2) continue;
    let inSec = -1, kind = null;
    if (e._atk && e.state === 'windup') { kind = e._atk.kind; inSec = ((e._atk.windup || 0) - (e.stateT || 0) + (kind === 'lunge' ? dashLeft(e, p) : kind === 'slam' ? ringLeft(e, p) : 0)) / (e._net ? 1 : scale); }
    else if (e._atk && e.state === 'active' && e._atk.kind === 'lunge' && e._dashLeft > 0) { kind = 'lunge'; inSec = dashLeft(e, p) / (e._net ? 1 : scale); }
    else if (e.external && e._move && BEAST_MOVES[e._move] && BEAST_MOVES[e._move].lead > 0) {
      const m = BEAST_MOVES[e._move];
      kind = m.kind; inSec = (beastLead(e, m, Math.hypot(e.x - p.x, e.z - p.z)) - (e._moveT || 0)) / scale;
    }
    if (inSec < -0.08 || inSec > TUNE.glintLead + 0.3) continue;
    const ans = answerFor(e, kind);
    if (ans === 'none') continue;
    _threats.push({ src: e, inSec, x: e.x, y: (e.y || 0) + (e.height || 1.6) + 0.35, z: e.z, answer: ans, key: e });
  }
  const t = now();
  for (const [id, c] of cues) {
    const inSec = c.at - t;
    if (inSec < -0.1) { cues.delete(id); continue; }
    if (inSec > TUNE.glintLead + 0.3) continue;
    const s = c.src;
    _threats.push({ src: s, inSec, x: c.x !== undefined ? c.x : s.x, y: c.y !== undefined ? c.y : (s.y || 0) + (s.height || 2) + 0.4, z: c.z !== undefined ? c.z : s.z, answer: c.answer || 'parry', key: 'cue' + id });
  }
  return _threats;
}
/** The hunt (src/hunt.js) announces its beast's blows: shows the same glint. Returns an id for cancelCue. */
export function cue(o) {
  if (!o || !o.src) return 0;
  const id = ++cueId;
  cues.set(id, { src: o.src, at: now() + (o.inSec || 0), x: o.x, y: o.y, z: o.z, answer: o.answer || answerOf(o.kind), kind: o.kind });
  return id;
}
export function cancelCue(id) { cues.delete(id); }

/** Team Gear: set the parry traits of a weapon type ('sword', 'glaive', 'bow', 'focus'). */
export function setTrait(type, values) {
  if (!type || !values) return false;
  const cur = TRAITS[type] || (TRAITS[type] = { window: 1, counter: 1, stagger: 1 });
  for (const k in TRAIT_RANGE) {
    const v = Number(values[k]);
    if (Number.isFinite(v)) cur[k] = Math.min(TRAIT_RANGE[k][1], Math.max(TRAIT_RANGE[k][0], v));
  }
  return true;
}
export const state = () => ({ ready: now() <= S.readyUntil && !S.spent, open: now() <= S.openUntil, chain: S.chain, finisherAt: TUNE.finisherAt });

// -----------------------------------------------------------------------------------------------------------
// frame
// -----------------------------------------------------------------------------------------------------------
export function update(dt) {
  const t = now();
  pollPad();
  // a press that ran out without meeting a blow: a short rest and a sip of stamina
  if (!S.spent && t > S.readyUntil) {
    S.spent = true; S.missT = t; stats.miss++;
    S.restUntil = t + windows().miss;
    const p = G.player;
    if (p && p.stamina !== undefined) p.stamina = Math.max(0, p.stamina - TUNE.missStamina);
    look.miss();
  }
  if (G.intent && G.intent.attack && t <= S.openUntil && G.mode === 'play') counter();
  if (t - S.chainT > TUNE.chainFade && S.chain) { S.chain = 0; look.chain(0, TUNE.finisherAt); }
  // the slow-down: real time, eased back; never in a shared room, never outside play
  if (S.slowing) {
    S.slowT += dt;
    const k = S.slowT <= TUNE.slowHold ? 0 : Math.min(1, (S.slowT - TUNE.slowHold) / TUNE.slowEase);
    if (live() || G.mode !== 'play' || k >= 1) { G.time.scale = 1; S.slowing = false; }
    else G.time.scale = TUNE.slowScale + (1 - TUNE.slowScale) * k * k * (3 - 2 * k);
  }
  look.update(dt, threats());
}

export function init(ctx) {
  const st = G.settings;
  if (st.parryWindow === undefined) st.parryWindow = 'steady';
  if (st.flashes === undefined) st.flashes = 'full';
  look.init(ctx);
  window.addEventListener('keydown', onKey);
  window.addEventListener('mousedown', onMouse);
  on('player:dash', () => { S.dashT = now(); S.dashUsed = false; });
  on('enemy:despawn', (e) => { if (e && e.enemy) guards.delete(e.enemy); });
  G.sys.defence = api;
}
/** Braced: the parry was raised a moment ago, even if it did not stop the blow. Pushes are weaker then (src/push/). */
function guarding() { return now() - S.pressT < 0.6; }
const api = { press, defend, guarding, cue, cancelCue, setTrait, state, stats, threats, windows, update };
