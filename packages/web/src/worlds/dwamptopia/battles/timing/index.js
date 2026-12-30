// Timed defence: the parry, the perfect dodge and the counter that follows either.
//
// combat.js asks defend() just before an enemy blow would land; a parry pressed in time stops it, throws the enemy off balance
// and opens a counter. A dash started just before a blow is a perfect dodge: a short slow-down (only shown, never applied, in a
// shared room), a burst in the hero's element with an afterimage, and the same opening. Parries and perfect dodges in a row
// build to a finisher. Registered as G.sys.defence (the name src/worlds/dwamptopia/creatures/hunt.js looks for) and G.sys.timing.
// reads.js says when each blow lands, rules.js holds the numbers, look.js the signs and effects, hud.js the row of keys,
// lesson.js Nanny Knock's practice, TIMING.md how to mark an attack.
import { G, on, emit, activeHeroId } from '../../../../core.js';
import { HEROES } from '../../content/data.js';
import { canParry, equippedType, weaponTypeOf } from '../../equipment/arms.js';
import { BEAST_MOVES, WINDOWS, TUNE, TRAITS, TRAIT_RANGE, COUNTERS, COMBO, marksFor, narrow } from './rules.js';
import { threats as read, answerOf } from './reads.js';
import * as look from './look.js';
import * as hud from './hud.js';
import * as lesson from './lesson.js';
import * as combo from './combo.js';
import * as tally from './tally.js';
export { answerOf, lesson };

const S = {
  pressT: -1e9,          // when the parry was last pressed
  readyUntil: -1e9,      // the press is live until then
  restUntil: -1e9,       // a press that met nothing rests the parry until then
  spent: true,           // the current press already met a blow
  dashT: -1e9, dashUsed: true,
  leapT: -1e9, leapUsed: true,
  openUntil: -1e9, openFoe: null, openPerfect: false,
  chain: 0, chainT: -1e9, row: 0,
  slowT: 0, slow: null,  // [speed, held, eased back]
  owed: null,            // an opening kept for the end of a run of blows: { foe, perfect, at }
  debt: null,            // a blow that landed a moment ago and may still be turned by a late press
  hitT: -1e9,            // when a blow last landed on the hero
  missT: -1e9,           // when a press last ran out without meeting a blow
  padHeld: false,
};
/** Counts for testing and tuning (window.__game.sys.timing.stats). row: parries without being hit, best: the longest such run. */
export const stats = { press: 0, parry: 0, perfect: 0, early: 0, late: 0, saved: 0, miss: 0, wrongKind: 0, hitOpen: 0, dodge: 0, leap: 0, counter: 0, finisher: 0, hurt: 0, row: 0, best: 0 };
const guards = new Map();            // big enemy -> { n, t }: parries taken towards a stagger
const cues = new Map();              // blows announced by hand: id -> { src, at, x, y, z, answer, kind }
let cueId = 0, list = [];

const now = () => G.time.now;
const live = () => !!(G.sys.net && G.sys.net.live);
const heroDef = () => HEROES[activeHeroId()] || null;
export const element = () => { const h = heroDef(); return (h && h.element) || 'none'; };
/** Traits follow the weapon in the hand, not the hero; a type without traits yet counts as a sword. */
const traitType = () => { const w = weaponTypeOf(activeHeroId()); return TRAITS[w] ? w : 'sword'; };
const trait = () => TRAITS[traitType()];
export const windows = () => WINDOWS[G.settings.parryWindow] || WINDOWS.steady;
const far = (enemy) => (enemy && enemy._net && !enemy._net.mine ? windows().far : 0);

/** More blows of the same run to come (TIMING.md): the zoom and the opening wait for the last one. */
const more = (e) => !!(e && e._atk && e._atk.more);
/** How much of the parry window this blow leaves. */
export const tight = (e) => { const v = e && e._atk && e._atk.tight; return v ? narrow(v, G.settings.parryWindow, G.intent.device === 'touch' || document.documentElement.classList.contains('tc-on')) : 1; };

/** Kind of the blow an enemy is throwing (the beast reports its move instead of an attack record). */
function kindOf(enemy, kind) {
  if (kind) return kind;
  if (!enemy) return null;
  if (enemy._atk && enemy._atk.kind) return enemy._atk.kind;
  const m = enemy._move && BEAST_MOVES[enemy._move];
  return m ? m.kind : 'melee';
}
function answerFor(enemy, kind) {
  const a = enemy && enemy._atk;
  if (a && a.answer && a.kind === kind) return a.answer;
  const m = enemy && enemy.external && enemy._move && BEAST_MOVES[enemy._move];
  return m && m.answer ? m.answer : answerOf(kind);
}
const big = (e) => !!e && (e.boss || e.elite || e.external || (e.radius || 0) >= 1.6);

// ---- input ------------------------------------------------------------------------------------------------------------------
function typing(t) { return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
export const armedForParry = () => canParry(equippedType(activeHeroId()));
function lowerGuard() {
  S.spent = true; S.debt = null; S.readyUntil = S.pressT = -1e9;
}
function canPress() {
  if (G.sys.real || !armedForParry()) return false;
  const p = G.player;
  if (G.mode !== 'play' || !p || p.state === 'dead') return false;
  const home = G.sys.home;
  return !(home && home.tending);                       // the homestead's own keys are in use
}
/** The parry button: R, the right mouse button, the left trigger, or the thumb button. */
export function press() {
  if (!canPress()) return false;
  const t = now(), d = S.debt;
  if (t < S.restUntil) return false;
  if (d && t - d.t <= windows().late + far(d.enemy) && d.id === activeHeroId()) {      // a breath too late: it still counts, as a good one
    const h = G.party.heroes[d.id];
    S.debt = null;
    if (h && h.hp > 0) {
      h.hp = Math.max(h.hp, d.hp); G.player.hitstunT = 0; G.player.iframeT = 0.25;
      S.spent = true; stats.press++; stats.saved++; stats.hurt--; stats.row = S.row = d.row;
      parried(d.enemy, d.kind, false, null);
      return true;
    }
  }
  if (t - S.hitT < 0.3) stats.late++;
  if (!S.spent) return false;                          // the last press is still up
  stats.press++;
  S.pressT = t; S.spent = false;
  S.readyUntil = t + windows().parry * trait().window;
  raise(0.34, 0.16);
  look.pose(); hud.pressed();
  return true;
}
/** The hero brings the weapon up. An art or a burst that has begun is not broken off. */
function raise(dur, cancel) {
  const p = G.player, pl = G.sys.player, a = p.action, src = list[0] && list[0].src;
  if (!pl || !pl.act || p.state === 'air' || (a && (a.kind === 'skill' || a.kind === 'ult' || combo.busy()))) return;
  if (a && G.sys.combat) G.sys.combat.cancelAction();
  pl.act({ kind: 'parry', anim: 'n2', dur, cancel, t: 0, motion: null, iframes: null, heroId: activeHeroId(), index: 0,
    faceYaw: src && src.x !== undefined ? Math.atan2(src.x - p.pos.x, src.z - p.pos.z) : null });
}
function onKey(e) {
  if (e.code !== 'KeyR' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
  press();
}
function onMouse(e) {
  // without a captured pointer the right button also turns the view: then it parries only while something is about to strike
  if (e.button !== 2 || !(document.pointerLockElement || list.length || G.combat.inCombat)) return;
  if (e.target && e.target.closest && e.target.closest('button, input, .L-menu, .L-modal')) return;
  press();
}
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : null;
  let held = false;
  if (pads) for (const gp of pads) { if (gp && gp.buttons[6] && (gp.buttons[6].pressed || gp.buttons[6].value > 0.5)) { held = true; break; } }
  if (held && !S.padHeld) press();
  S.padHeld = held;
}

// ---- judging: combat.js calls this right before an enemy blow lands on the hero ---------------------------------------------
/**
 * True when the blow is stopped (parried). A perfect dodge returns false and lets combat count the ordinary
 * dodge as well. proj: the projectile when the blow is a shot (combat removes it when this returns true).
 */
export function defend(enemy, kind, shape, proj) {
  if (G.mode !== 'play') return false;
  const p = G.player, t = now();
  const k = kindOf(enemy, kind), ans = answerFor(enemy, k);
  if (ans === 'none') return false;
  if (ans === 'jump' && t - S.leapT <= TUNE.leap) {       // the feet left the ground in time: the whole wave passes below
    if (!S.leapUsed) { S.leapUsed = true; stats.leap++; }
    return true;
  }
  if (armedForParry() && !S.spent && t <= S.readyUntil + far(enemy) - windows().parry * trait().window * (1 - tight(enemy))) {
    if (ans === 'parry') {
      S.spent = true;
      if (proj) proj._parried = true;
      parried(enemy, k, t - S.pressT <= windows().perfect * trait().window + 1 / 60, proj);
      // the rest of the same swing passes harmlessly, and so does the rest of a whole spin
      const a = enemy && enemy._atk, rest = k === 'spin' && a && enemy.state === 'active' ? Math.min(1.6, Math.max(0, (enemy._actDur || a.active || 0) - (enemy.stateT || 0))) : 0;
      if (rest > 0) enemy._turnedT = t + rest;
      p.iframeT = Math.max(p.iframeT || 0, 0.2, rest);
      return true;
    }
    stats.wrongKind++;
    missGuard(t);
    look.wrongKind(enemy, ans); hud.wrong(ans);
  }
  if (combo.safe()) return true;                         // while the hero answers, nobody else's blow lands
  if (p.iframeT > 0 && !S.dashUsed && t - S.dashT <= windows().dodge && enemy) {
    S.dashUsed = true;
    perfectDodge(enemy, k);
    return false;
  }
  if (!(p.iframeT > 0)) {
    const id = activeHeroId(), h = G.party.heroes[id];
    if (armedForParry() && ans === 'parry' && h && h.hp > 0) S.debt = { t, enemy, kind: k, id, hp: h.hp, row: S.row };
    S.owed = null;
    S.hitT = t; stats.hurt++; stats.row = S.row = 0;
    if (t - S.missT < 0.45) stats.early++;               // pressed, ran out, and then the blow came
    if (t < S.openUntil) stats.hitOpen++;
    lesson.hurt(enemy, ans, t - S.missT < 0.45);
  }
  return false;
}

function parried(enemy, kind, perfect, proj) {
  const t = now(), tr = trait(), p = G.player;
  stats.parry++; if (perfect) stats.perfect++;
  stats.row = ++S.row; stats.best = Math.max(stats.best, S.row);
  let broke = false;
  if (enemy && enemy.alive) {
    if (!big(enemy)) {                                     // small ones reel at once, in a shared world too: the room is told below
      broke = true;
      enemy.staggerT = Math.max(enemy.staggerT || 0, (perfect ? TUNE.staggerPerfect : TUNE.stagger) * tr.stagger);
      const dx = enemy.x - p.pos.x, dz = enemy.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
      if (d < 6 && !(enemy._net && !enemy._net.mine)) { enemy.knockX = dx / d * TUNE.push; enemy.knockZ = dz / d * TUNE.push; }
    } else if (!enemy._net) {
      let g = guards.get(enemy);
      if (!g || t - g.t > TUNE.guardsFade) { g = { n: 0, t }; guards.set(enemy, g); }
      g.n += marksFor(perfect); g.t = t;
      const need = enemy.boss ? TUNE.guardsBoss : TUNE.guardsBig;
      if (g.n >= need) { g.n = 0; broke = true; enemy.staggerT = Math.max(enemy.staggerT || 0, TUNE.staggerBig * tr.stagger); }
      look.guard(enemy, broke ? need : g.n, need);
    }
  }
  if (enemy && enemy._net) report(0, enemy, perfect);
  const run = more(enemy), hs = perfect && !run ? 0.11 : 0.06, great = big(enemy);
  if (G.time.hitstop < hs) G.time.hitstop = hs;
  if (!run) { slowDown((great ? COMBO.slow : TUNE.parrySlow)[perfect ? 'perfect' : 'good']); if (enemy && enemy.x !== undefined) combo.zoom(enemy, perfect, great); }
  const cb = G.sys.combat;
  if (cb && cb.addEnergy) cb.addEnergy(activeHeroId(), perfect ? TUNE.energyPerfect : TUNE.energyGood);
  if (perfect && p.stamina !== undefined) p.stamina = Math.min(p.maxStamina || p.stamina, p.stamina + TUNE.staminaPerfect);
  chainUp(enemy, perfect, run);
  look.parry(enemy, perfect, broke, proj, S.row);
  hud.parried(perfect, S.row);
  if (enemy && typeof enemy.onParry === 'function') { try { enemy.onParry({ perfect, row: S.row }); } catch (err) { console.warn('[timing] onParry', err); } }
  emit('defence:parry', { enemy, perfect, kind, broke, row: S.row });
}

function perfectDodge(enemy, kind) {
  stats.dodge++;
  slowDown([TUNE.slowScale, TUNE.slowHold, TUNE.slowEase]);
  if (enemy && enemy._net) report(1, enemy, false);
  chainUp(enemy, false);
  look.dodge(enemy, live()); hud.dodged();
  emit('defence:clean', { enemy, kind });
}
/** Really slower when alone. In a shared room time belongs to everybody: look.js shows it with the camera and the edges instead. */
function slowDown(how) { if (live()) look.slowShown(how); else { S.slow = how; S.slowT = 0; } }

function chainUp(enemy, perfect, wait) {
  const t = now();
  if (t - S.chainT > TUNE.chainFade) S.chain = 0;
  S.chain = Math.min(TUNE.finisherAt, S.chain + marksFor(perfect)); S.chainT = t;
  S.owed = wait ? { foe: enemy, perfect, at: t + COMBO.owed } : null;
  if (wait) S.openUntil = -1e9; else open(enemy, perfect);
}
function open(enemy, perfect) {
  const t = now();
  S.openFoe = enemy && (enemy.alive || enemy.onCounter) ? enemy : nearestFoe(TUNE.reach);
  S.openUntil = S.openFoe ? t + TUNE.opening : -1e9; S.openPerfect = perfect;
}
/** For a special moment (TIMING.md): call it while handling 'defence:parry' or 'defence:clean'. opening: seconds more for this one
 *  counter, at most 1. marks: finisher marks more; not against foes of the shared world's server, which counts its own. */
export function lift({ opening = 0, marks = 0 } = {}) {
  if (now() > S.openUntil || !S.openFoe) return false;
  S.openUntil += Math.max(0, Math.min(1, +opening || 0));
  if (!S.openFoe._net) S.chain = Math.min(TUNE.finisherAt, S.chain + Math.max(0, Math.floor(+marks || 0)));
  return true;
}

// ---- a shared world: the server checks the parry, tells whoever moves the monster, and makes room for the counter's damage --------
function report(what, enemy, perfect) {
  const net = G.sys.net;
  if (net && net.live && net.link && enemy._net.id) net.link.send({ t: 'parry', e: enemy._net.id, c: what, q: perfect ? 1 : 0, w: heroWeapon() });
}
const heroWeapon = () => Object.keys(TRAITS).indexOf(traitType());
/** 'parry' from the room: p turned a blow of e. b: it lost its balance for s seconds. n of m: how near a big one is to it. */
function heard(m) {
  const net = G.sys.net;
  const e = net && net.mobs && net.mobs.byNet ? net.mobs.byNet(m.e) : null, own = net && net.link && m.p === net.link.you;
  if (!e || !e.alive) return;
  if (m.s > 0) e.staggerT = Math.max(e.staggerT || 0, m.s);
  if (own) { if (m.m) look.guard(e, m.n, m.m); return; }
  const f = net.heroes && net.heroes.get(m.p);
  if (!f) return;
  look.others(f.pos, e, !!m.q);
  if (m.s > 0 && e._net.mine && !big(e)) { const dx = e.x - f.pos.x, dz = e.z - f.pos.z, d = Math.hypot(dx, dz) || 1; e.knockX = dx / d * TUNE.push; e.knockZ = dz / d * TUNE.push; }
}

// ---- the counter ------------------------------------------------------------------------------------------------------------------
function nearestFoe(maxD, but) {
  const p = G.player.pos; let best = null, bd = maxD * maxD;
  for (const e of G.enemies) {
    if (!e || e === but || !e.alive || e.removed || e.hidden) continue;
    const d = (e.x - p.x) ** 2 + (e.z - p.z) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
const up = (e) => !!e && !e.removed && (e.alive || !!e.onCounter);
function counter() {
  if (now() > S.openUntil || combo.busy()) return;
  const foe = up(S.openFoe) ? S.openFoe : nearestFoe(TUNE.reach);
  if (!foe) return;
  const id = activeHeroId(), c = COUNTERS[id] || COUNTERS.sorrel, finisher = S.chain >= TUNE.finisherAt, perfect = S.openPerfect;
  const strength = (finisher ? TUNE.finisherMult : TUNE.counterMult) * (perfect ? TUNE.perfectMult : 1) * trait().counter;
  const strike = (e, mult, o) => blow(e, mult, { ...o, finisher, perfect, c, id });
  if (!combo.start({ id, foe, c, strength, grand: finisher, big: big(foe), slow: slowDown, find: () => nearestFoe(TUNE.reach), strike })) return;
  S.openUntil = -1e9; S.openFoe = null;
  hud.countered(finisher ? c.big : c.name, finisher);
}
/** One hit of the combo. The last one carries the weight: the push, the splash, what the hero leaves on the foe. */
function blow(foe, mult, { last, hits, beats, finisher, perfect, c, id }) {
  const tr = trait(), cb = G.sys.combat;
  const hit = (e, m, poise, quiet) => cb.damageEnemy(e, { heroId: id, mult: m, element: element(), kind: 'normal', poise, heavy: !quiet, noAura: !!quiet, x: e.x, y: e.y + (e.height || 1.4) * 0.6, z: e.z });
  const plain = cb && cb.damageEnemy && typeof foe.onCounter !== 'function';
  if (!last) { if (plain) hit(foe, mult, 6, true); return; }
  if (finisher) S.chain = 0;
  stats.counter++; if (finisher) stats.finisher++;
  if (typeof foe.onCounter === 'function') foe.onCounter({ finisher, perfect, hits, beats });
  else if (plain) {
    const near = G.enemies.filter((e) => e !== foe && up(e) && !e.hidden && Math.hypot(e.x - foe.x, e.z - foe.z) < c.around * (finisher ? 1.6 : 1) + (e.radius || 0)).slice(0, 4);
    hit(foe, mult, (finisher ? TUNE.finisherPoise : TUNE.counterPoise) * tr.stagger);
    for (const e of near) { if (c.motion === 'arc') look.leap(foe, e); hit(e, mult * TUNE.splash, 20); }
    if (c.extra && up(foe) && cb.applyStatus) cb.applyStatus(foe, c.extra[0], c.extra[1] * (finisher ? 1.5 : 1), c.extra[2] || (c.extra[0] === 'burn' ? 6 : 0));
  }
  emit('defence:counter', { enemy: foe, finisher, perfect, hits, beats });
}
/** The combo that runs now, or null: { n, max, beats, last, total, hits }. */
export const answer = combo.info;
/** ui.js: true when this hit belongs to the combo, whose numbers are drawn in tally.js. */
export const numbers = (e) => combo.took(e);
/** main.js, after the camera: the zoom. */
export const view = (dt) => combo.view(dt, G.three.camera);

// ---- for others -------------------------------------------------------------------------------------------------------------------
/** The blows about to reach this hero, soonest first (reads.js). */
export const threats = () => list;
/** Announce one blow by hand: { src, inSec, kind or answer, x?, y?, z? }. Shows the same sign and count. Returns an id for cancelCue. */
export function cue(o) {
  if (!o || !o.src) return 0;
  const id = ++cueId;
  cues.set(id, { src: o.src, at: now() + (o.inSec || 0), x: o.x, y: o.y, z: o.z, answer: o.answer || answerOf(o.kind), kind: o.kind });
  return id;
}
export function cancelCue(id) { cues.delete(id); }
/** Weapon up but not in time: src/worlds/dwamptopia/battles/push/ shoves such a hero less. */
export const guarding = () => armedForParry() && now() - S.pressT < 0.45;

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
const again = () => { const q = combo.info(); return !!q && !q.last && q.n < q.max; };
export const state = () => ({ canParry: armedForParry(), ready: armedForParry() && now() <= S.readyUntil && !S.spent, open: now() <= S.openUntil, openLeft: Math.max(0, S.openUntil - now()), chain: S.chain, finisherAt: TUNE.finisherAt, row: S.row,
  parry: windows().parry * trait().window, tight, resting: now() < S.restUntil, answering: combo.safe(), again: again() });

// ---- frame --------------------------------------------------------------------------------------------------------------------------
function missGuard(t) {
  if (S.spent) return;
  S.spent = true; S.missT = t; S.debt = null; stats.miss++;
  S.restUntil = t + windows().miss;
  if (G.combat.inCombat) {
    S.restUntil += 1.25;
    S.openUntil = -1e9; S.owed = null; S.row = stats.row = 0;
    G.player.stamina = Math.max(0, G.player.stamina - TUNE.missStamina);
    emit('toast', {text:'Guard broken · +50% monster damage for 1.25s',kind:'warn'});
  }
  look.miss();
}
// Monsters can punish an exposed player. Keep player duels and environmental damage unchanged.
const exposed = () => now() < S.restUntil && now() - S.missT < 1.25 && S.restUntil - S.missT >= 1.25;
export function update(dt) {
  const t = now();
  if (!armedForParry() && (!S.spent || S.debt)) lowerGuard();
  pollPad();
  if (!S.spent && t > S.readyUntil + 0.05) missGuard(t);
  if (S.debt && t - S.debt.t > 0.3) S.debt = null;
  if (S.owed && t >= S.owed.at) { const q = S.owed; S.owed = null; if (up(q.foe)) open(q.foe, q.perfect); }
  const press = !!(G.intent && G.intent.attack);
  if (!combo.update(dt, press) && press && t <= S.openUntil && G.mode === 'play') counter();
  if (t - S.chainT > TUNE.chainFade && S.chain) S.chain = 0;
  if (S.slow) {
    const [speed, held, ease] = S.slow;
    S.slowT += dt;
    const k = S.slowT <= held ? 0 : Math.min(1, (S.slowT - held) / ease);
    if (live() || G.mode !== 'play' || k >= 1) { G.time.scale = 1; S.slow = null; }
    else G.time.scale = speed + (1 - speed) * k * k * (3 - 2 * k);
  }
  list = read(cues, live(), dt);
  const st = state();
  if (!st.canParry) for (const cue of list) if (cue.answer === 'parry') cue.answer = 'dodge';
  look.update(dt, list, st);
  hud.update(dt, list, st);
  lesson.update(dt, list);
}

export function init(ctx) {
  const st = G.settings;
  if (st.parryWindow === undefined) st.parryWindow = 'steady';
  if (st.flashes === undefined) st.flashes = 'full';
  G.sys.defence = api;
  look.init(ctx); tally.init(ctx && ctx.uiRoot); lesson.init(ctx, api);
  on('game:start', () => { lowerGuard(); S.restUntil = S.missT = -1e9; }); on('party:switch', lowerGuard);
  on('equip:changed', (e) => { if (!e?.heroId || e.heroId === activeHeroId()) lowerGuard(); });
  on('game:start', combo.reset); on('player:teleport', combo.reset);
  window.addEventListener('keydown', onKey);
  window.addEventListener('mousedown', onMouse);
  on('player:jump', () => { S.leapT = now(); S.leapUsed = false; });
  on('player:dash', () => { S.dashT = now(); S.dashUsed = false; });
  on('enemy:despawn', (e) => { if (e && e.enemy) guards.delete(e.enemy); });
  on('net:parry', heard);
}
// Only deliberate, fresh inputs count for the Creator's marked finishers.
function lastStand(enemy) {
  const t=now();
  if (armedForParry() && !S.spent && t<=S.readyUntil && t-S.pressT<=.115) {
    S.spent=true; parried(enemy,'melee',true); return true;
  }
  if (!S.dashUsed && G.player.iframeT>0 && t-S.dashT<=.14) {
    S.dashUsed=true; perfectDodge(enemy,'melee'); return true;
  }
  return false;
}
const api = { lastStand, exposed, armedForParry, press, defend, cue, cancelCue, lift, setTrait, state, stats, threats, windows, update, guarding, lesson, answer: combo.info };
