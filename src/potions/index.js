// =============================================================================
// potions/index.js — choosing and using potions, and showing every heal. POTIONS.md describes it.
// Alone, this file applies the numbers of list.js itself. In a shared world it only asks: server/heals.mjs answers how much each hero
// gets, and a potion leaves the satchel when that answer arrives.
// main.js loads this file on its own: without it the game has no potions and nothing else changes.
// =============================================================================
import { G, on, emit, itemCount, removeItem, addBuff, grant, activeHeroId, heroStats, heightAt } from '../core.js';
import { ITEMS } from '../data.js';
import { POTIONS, POTION_IDS, BY_ITEM, SKILL_HEALS } from './list.js';
import { atHome } from '../home/travel.js';
import * as look from './look.js';
import * as bar from './bar.js';

const KEEP = 'aglitica.potion', ASK_MS = 2500, FLIGHT = 0.55;
const now = () => performance.now() / 1000;
const rest = Object.create(null);           // group -> { until, cd }
const coming = new Map();                   // seat, or 'me' -> [{ id, share, left, until }]: healing still on its way
const later = [];                           // alone: what happens in a moment, { t, fn }
let chosen = 'dewpetal', asked = null, sip = null;
try { const c = localStorage.getItem(KEEP); if (POTIONS[c]) chosen = c; } catch { /* storage closed */ }

/** In a shared world the server heals. In one's own house nobody else is there, so it works as when playing alone. */
export const shared = () => !!(G.sys.net && G.sys.net.live) && !atHome();
const live = shared;
export const countOf = (id) => itemCount(POTIONS[id].item);
const owned = () => POTION_IDS.filter((id) => countOf(id) > 0);
const hunting = () => !!(G.world.hunt && G.world.hunt.run);        // on a hunt, Tab and 5 belong to the tool belt
const say = (text) => emit('toast', { text, kind: 'warn' });
const no = (reason) => ({ ok: false, reason });
export const restLeft = (id) => { const r = rest[POTIONS[id].group]; return r ? Math.max(0, r.until - now()) : 0; };

/** What the button shows. */
function buttonView(id) {
  const d = POTIONS[id], r = rest[d.group];
  return { id, name: ITEMS[d.item].name, note: d.key, color: d.color, kind: d.kind, n: countOf(id), left: restLeft(id), cd: r ? r.cd : d.cd };
}
export function view() {
  const stock = owned().length;
  return { ...buttonView(chosen), any: stock > 0, more: stock > 1, hunting: hunting() };
}
// These controls always do what their labels promise, even after a different belt selection.
const healing = () => countOf('dewpetal') || !countOf('slowbell') ? 'dewpetal' : 'slowbell';
function remedy(team) {
  if (!mayUse() || G.sys.build?.isOpen?.()) return;
  const id = team ? 'petalflask' : healing();
  if (!countOf(id)) { say('Out of ' + (team ? 'team flasks' : 'healing potions') + '. Brew at a cookpot or visit Gen.'); return; }
  const r = use(id);
  if (!r.ok && r.reason) say(r.reason === 'rest' ? 'Healing ready in ' + Math.ceil(restLeft(id)) + ' s.' : r.reason);
}
function supplies() {
  const f = G.quests.flags;
  if (f.healingKit) return;
  f.healingKit = true;
  grant(POTIONS.dewpetal.item, 3, 'start', { silent: true });
  grant(POTIONS.petalflask.item, 2, 'start', { silent: true });
  emit('save:request', {});
}
export function choose(id) { if (!POTIONS[id]) return; chosen = id; try { localStorage.setItem(KEEP, id); } catch { /* this visit only */ } }
export function next(step = 1) {
  const l = owned(); if (!l.length) return;
  const i = l.indexOf(chosen); choose(l[i < 0 ? 0 : (i + step + l.length) % l.length]);
  look.tick();
}

// ---- using one ------------------------------------------------------------------------------------------------------------
const me = () => G.party.heroes[activeHeroId()];
const lacking = () => 1 - me().hp / Math.max(1, heroStats(activeHeroId()).maxHp);
function mayUse() {
  if (G.mode !== 'play' || G.uiHold) return false;
  if (G.sys.home && G.sys.home.tending) return false;
  return true;
}
/** The key and the buttons: the chosen potion. */
export function quick() {
  if (!mayUse()) return;
  if (!countOf(chosen)) { const l = owned(); if (!l.length) { say('No potions in the satchel. Brew some at a cookpot, or buy them from Gen.'); return; } choose(l.find((id) => POTIONS[id].group === POTIONS[chosen].group) || l[0]); }
  const r = use(chosen);
  if (!r.ok) { if (r.reason === 'rest') bar.shake(); else if (r.reason) say(r.reason); }
}
/** Tab belongs to the belt that traps and potions share (src/trapping/): what was picked in the satchel is what Tab uses next. */
const inBelt = (id) => { const t = G.sys.trapping; if (t && t.holdPotion) t.holdPotion(id); };
/** From the satchel (quests.useItem): the same rules, and it becomes the chosen one. */
export function drink(itemId) {
  const d = BY_ITEM[itemId]; if (!d) return no('That cannot be used.');
  if (d.kind === 'throw') { choose(d.id); inBelt(d.id); return no('Close the satchel and press ] or tap Team to throw.'); }
  const r = use(d.id);
  if (r.ok) { choose(d.id); inBelt(d.id); } else if (r.reason === 'rest') return no('Not yet: ' + Math.ceil(restLeft(d.id)) + ' s until the next one.');
  return r;
}
export function use(id) {
  const d = POTIONS[id], h = me();
  if (!d || !h || h.hp <= 0 || G.mode === 'dead' || G.mode === 'title') return no('Not right now.');
  if (G.player.state === 'swim' || G.player.state === 'climb') return no('Both hands are busy.');
  if (!countOf(id)) return no('You have none left.');
  if (asked && now() - asked.at < ASK_MS / 1000) return no('');
  if (restLeft(id) > 0) return no('rest');
  if ((d.kind === 'heal' || d.kind === 'over') && lacking() < 0.006) return no(HERO_NAME() + ' is already at full health.');
  const at = d.kind === 'throw' ? aim(d.range) : null;
  if (live()) {
    if (!G.sys.net.link.send({ t: 'heal', id, ...(at ? { x: Math.round(at.x * 100) / 100, z: Math.round(at.z * 100) / 100 } : {}) })) return no('The world does not answer right now.');
    asked = { id, at: now() };
  } else {
    spend(d); show(me_(), d, at);
    if (d.kind === 'heal') heal('active', d.frac);
    else if (d.kind === 'over') { sip = { d, left: d.ticks, t: 1 }; expect('me', d.id, d.frac, d.ticks); }
    else if (d.kind === 'throw') later.push({ t: FLIGHT, fn: () => { burst(at, d); const p = G.player.pos; if (Math.hypot(p.x - at.x, p.z - at.z) <= d.radius && Math.abs(p.y - at.y) < 7) heal('active', d.frac); } });
  }
  return { ok: true };
}
const HERO_NAME = () => { const n = G.sys.names; return n ? n.nameOf(activeHeroId()) : activeHeroId()[0].toUpperCase() + activeHeroId().slice(1); };
/** It is really used: out of the satchel, the rest begins, and what only its drinker feels happens. */
function spend(d) {
  removeItem(d.item, 1);
  rest[d.group] = { until: now() + d.cd, cd: d.cd };
  const u = ITEMS[d.item].use;
  if (d.kind === 'wind') { const p = G.player; p.stamina = p.maxStamina; p.staminaLockT = 0; }
  if (u.buff) addBuff({ ...u.buff, icon: 'phial' });
  emit('item:used', { id: d.item, heroId: activeHeroId() });
}
const heal = (who, frac) => G.sys.combat && G.sys.combat.heal(who, { frac, source: 'potion' });
/** A share the server worked out already holds every bonus: take combat's own out again. */
const given = (share) => G.sys.combat && G.sys.combat.heal('active', { frac: share / heroStats(activeHeroId()).healBonus, source: 'server' });

/** Where a flask goes: a hurt friend in view, else the middle of the screen's direction, else (nobody near and hurt oneself) one's own feet. */
function aim(range) {
  const p = G.player.pos, yaw = G.cam.yaw; let best = null, bs = 1e9;
  if (live()) for (const f of G.sys.net.heroes.all()) {
    if (!f.seen || f.dead || f.hidden || f.hp > 0.97) continue;
    const dx = f.pos.x - p.x, dz = f.pos.z - p.z, d = Math.hypot(dx, dz), a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - yaw), Math.cos(Math.atan2(dx, dz) - yaw)));
    if (d > range || (d > 4 && a > 1.1) || Math.abs(f.pos.y - p.y) > 6) continue;
    const s = f.hp * 10 + d * 0.2 + a * 2; if (s < bs) { bs = s; best = f.pos; }
  }
  const o = best ? { x: best.x, z: best.z } : lacking() > 0.03 ? { x: p.x, z: p.z } : { x: p.x + Math.sin(yaw) * 8, z: p.z + Math.cos(yaw) * 8 };
  o.y = Math.max(heightAt(o.x, o.z), 0); if (Math.abs(o.y - p.y) > 7) o.y = p.y;
  return o;
}

// ---- what others see ------------------------------------------------------------------------------------------------------
const me_ = () => ({ hum: G.player.hum, pos: G.player.pos, yaw: () => G.player.yaw, follow: G.player });
const them = (f) => ({ hum: f.shown, pos: f.pos, yaw: () => f.yaw, follow: f });
function show(who, d, at) { if (d.kind === 'throw') look.toss(who, d, at, FLIGHT); else look.sip(who, d); }
function burst(at, d) { look.burst(at, d); }

/** Healing on its way: `left` more shares of `share`, one a second. Shown as the pale part of the health bar. */
function expect(key, id, share, left) {
  const l = (coming.get(key) || []).filter((c) => c.id !== id);
  if (left > 0) l.push({ id, share, left, until: now() + 1.6 });
  if (l.length) coming.set(key, l); else coming.delete(key);
}
export function incoming(key) { const l = coming.get(key); let n = 0; if (l) for (const c of l) n += c.share * c.left; return n; }

// ---- the server's word ----------------------------------------------------------------------------------------------------
function hear(m) {
  const net = G.sys.net; if (!net) return;
  if (m.t === 'healno') {
    asked = null; const d = POTIONS[m.id]; if (!d) return;
    if (m.code === 'rest') { rest[d.group] = { until: now() + (m.left || 1), cd: d.cd }; bar.shake(); }
    else say(m.code === 'full' ? 'Already at full health.' : m.code === 'far' ? 'Too far to throw.' : 'Not right now.');
    return;
  }
  const mine = m.p === net.you, d = POTIONS[m.id], f = mine ? null : net.heroes.get(m.p), who = mine ? me_() : f && f.shown && !f.hidden ? them(f) : null;
  const at = m.x === undefined ? null : { x: m.x, z: m.z, y: Math.max(heightAt(m.x, m.z), 0) };
  if (!m.on && d) {                                             // somebody opens one
    if (mine) { asked = null; spend(d); }
    if (who) show(who, d, at);
    if (d.kind === 'over') expect(mine ? 'me' : m.p, d.id, d.frac, d.ticks);
  } else if (d && d.kind === 'throw' && at) burst(at, d);
  const skill = d ? null : SKILL_HEALS.maren[m.id];
  for (const [slot, share, benched] of m.l) {
    const self = slot === net.you, q = self ? null : net.heroes.get(slot);
    if (self) {
      if (share > 0) given(share);
      if (benched) for (const id of G.party.members) if (id !== activeHeroId() && G.party.heroes[id].hp > 0) heal(id, benched);
    } else if (q && share > 0 && q.seen && !q.hidden) look.healed(q, share);
    if (m.on && m.n !== undefined) expect(self ? 'me' : slot, m.id, d ? d.frac : skill ? skill.frac : 0, m.n);
  }
}

// ---- every frame ----------------------------------------------------------------------------------------------------------
export function init(ctx) {
  look.init(ctx); bar.init({ remedy, healing, view: buttonView, incoming });
  on('game:start', supplies);
  if (G.mode !== 'boot' && G.mode !== 'title') supplies();
  on('net:heal', hear);
  on('mode:changed', () => { if (G.mode === 'dead' || G.mode === 'title') { sip = null; later.length = 0; coming.clear(); asked = null; } });
  // alone, Maren's garden: the bar shows what it will still give (combat.js does the healing)
  on('action:start', (e) => { const s = !live() && e.kind === 'ult' && SKILL_HEALS[e.heroId] && SKILL_HEALS[e.heroId].ult; if (s) { const p = G.player.pos, x = p.x, z = p.z;
    for (let i = 0; i <= s.ticks; i++) later.push({ t: s.delay + i * s.tick + 0.05, fn: () => expect('me', 'ult', s.frac, Math.hypot(G.player.pos.x - x, G.player.pos.z - z) <= s.radius ? s.ticks - i : 0) }); } });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
      if (!mayUse() || e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || G.sys.build?.isOpen?.()) return;
      if (e.target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      e.preventDefault(); remedy(e.code === 'BracketRight'); return;
    }
    if ((e.code !== 'Tab' && e.code !== 'Digit5') || e.repeat || e.metaKey || e.ctrlKey || e.altKey || hunting() || (G.sys.trapping && G.sys.trapping.holdsTab) || !mayUse()) return;      // trapping/: one belt for both
    const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t && t.isContentEditable) return;
    e.preventDefault();
    if (e.code === 'Tab') quick(); else next(e.shiftKey ? -1 : 1);
  });
}
export function update(dt) {
  if (sip) {
    if (live() || !me() || me().hp <= 0) sip = null;
    else if (G.mode === 'play' && (sip.t -= dt) <= 0) { sip.t += 1; sip.left--; heal('active', sip.d.frac); expect('me', sip.d.id, sip.d.frac, sip.left); if (!sip.left) sip = null; }
  }
  if (G.mode === 'play') for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].fn();
  const t = now();
  if (asked && t - asked.at > ASK_MS / 1000) asked = null;      // no answer: nothing was used up
  if (G.mode === 'play') for (const [k, l] of coming) { const keep = l.filter((c) => c.until > t); if (keep.length) coming.set(k, keep); else coming.delete(k); }
  look.update(dt); bar.update(dt);
}
/** For the Try things panel. */
export function sample() { for (const id of POTION_IDS) grant(POTIONS[id].item, 5, 'debug'); }
export function hurt() { for (const id of G.party.members) { const h = G.party.heroes[id]; if (h.hp > 0) h.hp = Math.max(1, Math.round(heroStats(id).maxHp * 0.3)); } }
