// =============================================================================
// craft/wear.js - weapons, armour and tools wear, break, are repaired and are made again (GEAR.md "Wear, repair and breaking").
//
//   Every weapon wears except each hero's plain starting weapon; armour wears with the blows it takes, tools with use.
//   Nothing breaks during a fight: a worn-out piece keeps its full strength until the fight is over.
//   A break gives back half of the materials and keeps the pattern, so the panel can make it again with one press.
//   Repairs need a forge or a camp; making does not.
//   Alone the numbers of table.js decide here. In a shared world the server is asked first and answers with its own
//   amounts (craft/referee.js); what it cannot check is said in server/PROTOCOL.md.
//
// Kept in the save: weapon instance .wear, and G.inv.craft = { armour: { piece: wear }, tools: { rod, pick: { id, wear } }, notches: { piece: n }, last: [...] }.
// An old save has none of it, which reads as full condition; it is handed a reed rod because it could always fish.
// =============================================================================
import { G, on, emit, grant, removeItem, hasItems, weaponByUid, equippedBy, makeRng } from '../../../../core.js';
import { WEAPONS, HEROES, HERO_IDS, ITEMS } from '../../content/data.js';
import { ARMOR_PIECES } from '../../creatures/huntdata.js';
import * as hunt from '../huntgear.js';
import { WEAR, TOOLS, blowSeconds, wearAfter, armourStep, repairOf, refundOf, wearWord } from './table.js';
import { costOf, isStarter } from './recipes.js';
import { nearFire } from './places.js';

const toast = (text, kind = 'info') => emit('toast', { text, kind });
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const has = (t, id) => typeof id === 'string' && Object.hasOwn(t, id);
const unit = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

// ---------------------------------------------------------------- the slice of the save
let seen = null;
/** G.inv.craft, always whole. A journey from before crafting starts with a reed rod in full condition. */
export function slice() {
  const cur = G.inv.craft;
  if (cur && cur === seen) return cur;
  const s = isObj(cur) ? cur : { tools: { rod: { id: 'rod_reed', wear: 0 }, pick: null } };
  for (const k of ['armour', 'tools', 'notches']) if (!isObj(s[k])) s[k] = {};
  for (const id of Object.keys(s.armour)) if (has(ARMOR_PIECES, id)) s.armour[id] = unit(s.armour[id]); else delete s.armour[id];
  for (const id of Object.keys(s.notches)) if (!has(ARMOR_PIECES, id) || !Number.isInteger(s.notches[id])) delete s.notches[id];
  if (s.tools.axe === undefined) s.tools.axe = { id: 'axe_wood', wear: 0 };       // everybody owns one plain axe to begin with; a broken one is null
  for (const k of ['rod', 'pick', 'axe']) { const t = s.tools[k]; s.tools[k] = isObj(t) && has(TOOLS, t.id) && TOOLS[t.id].kind === k ? { id: t.id, wear: unit(t.wear) } : null; }
  s.last = Array.isArray(s.last) ? s.last.filter((r) => isObj(r) && typeof r.kind === 'string' && typeof r.id === 'string').slice(0, 6) : [];
  return (G.inv.craft = seen = s);
}

// ---------------------------------------------------------------- one view of everything that wears
const defOf = (w) => WEAPONS[w.id] || { name: 'weapon', rarity: 1 };
export const wears = (inst) => !!inst && !isStarter(inst.id) && !!WEAPONS[inst.id];
const weaponThing = (w) => ({ kind: 'weapon', key: w.uid, id: w.id, name: defOf(w).name, rarity: defOf(w).rarity, wear: unit(w.wear), cost: costOf('weapon', w.id, w.design), set: (v) => { w.wear = v; }, by: equippedBy(w.uid) });
/** { kind, key, id, name, rarity, wear, cost, set(v) } of a worn thing, or null. key: weapon uid, armour piece id, 'rod' | 'pick'. */
export function thing(kind, key) {
  const s = slice();
  if (kind === 'weapon') { const w = weaponByUid(+key); return wears(w) ? weaponThing(w) : null; }
  if (kind === 'armour') { const p = has(ARMOR_PIECES, key) && hunt.slice().armor.owned[key] ? ARMOR_PIECES[key] : null; return p && { kind, key, id: key, name: p.name, rarity: p.tier + 1, wear: unit(s.armour[key]), cost: costOf(kind, key), set: (v) => { if (v > 0) s.armour[key] = v; else delete s.armour[key]; }, by: wearers(key)[0] || null }; }
  if (kind === 'tool') { const t = (key === 'rod' || key === 'pick' || key === 'axe') && s.tools[key]; return t ? { kind, key, id: t.id, name: TOOLS[t.id].name, rarity: TOOLS[t.id].rarity, wear: t.wear, cost: costOf(kind, t.id), set: (v) => { t.wear = v; }, by: null } : null; }
  return null;
}
export const wearers = (piece) => { const a = hunt.slice().armor, slot = ARMOR_PIECES[piece].slot; return HERO_IDS.filter((id) => a.worn[id] && a.worn[id][slot] === piece); };
/** Everything owned that wears, worst first. */
export function all() {
  const out = G.inv.weapons.filter(wears).map(weaponThing);
  for (const id in hunt.slice().armor.owned) out.push(thing('armour', id));
  for (const k of ['rod', 'pick', 'axe']) { const t = thing('tool', k); if (t) out.push(t); }
  return out.filter(Boolean).sort((a, b) => b.wear - a.wear);
}

// ---------------------------------------------------------------- wearing
/** Add wear and warn once at each step. Returns the new wear. */
function wearBy(t, step) {
  const before = t.wear, after = Math.min(1, before + step);
  t.set(after);
  const [a, b] = WEAR.warn;
  if (before < a && after >= a && after < b) toast(`Your ${t.name} is showing wear. Repair it at a forge or a camp.`);
  else if (before < b && after >= b && after < 1) { toast(`Your ${t.name} is nearly broken. Repair it soon.`, 'warn'); sound('creak'); }
  else if (before < 1 && after >= 1 && t.kind !== 'tool') toast(`Your ${t.name} is worn out. It breaks when this fight ends.`, 'warn');
  if (Math.floor(before * 50) !== Math.floor(after * 50) || after >= 1) emit('gear:wear', { kind: t.kind, key: t.key, wear: after });
  return after;
}
const lastBlow = {};
/** One landed blow by this hero. Several foes struck at once count as one. */
export function landed(heroId, now) {
  const h = G.party.heroes[heroId], w = h && weaponByUid(h.weapon);
  if (!wears(w)) return -1;
  const since = now - (lastBlow[heroId] === undefined ? -Infinity : lastBlow[heroId]); lastBlow[heroId] = now;
  const s = blowSeconds(since); if (!(s > 0)) return +w.wear || 0;
  const t = weaponThing(w);
  return wearBy(t, wearAfter(0, s, t.rarity));
}
/** One blow taken by this hero: every worn piece takes its share. */
export function struck(heroId) {
  const worn = hunt.slice().armor.worn[heroId]; if (!worn) return;
  for (const slot in worn) { const t = worn[slot] && thing('armour', worn[slot]); if (t) wearBy(t, armourStep(ARMOR_PIECES[t.id].tier)); }
}
/** One use of a tool. */
export function used(kind) { const t = thing('tool', kind); if (t) wearBy(t, 1 / TOOLS[t.id].uses); }
export const toolOf = (kind) => { const t = slice().tools[kind]; return t ? TOOLS[t.id] : null; };

// ---------------------------------------------------------------- asking the server, when there is one
const net = () => (!G.sys.real && G.sys.net && G.sys.net.live && G.sys.net.gear ? G.sys.net : null);
let asking = null, askN = 0;
/** Alone, go(null) at once. In a shared world the server answers first: go(answer), or its reason. One question at a time. */
function ask(msg, go) {
  const n = net(); if (!n) return go(null);
  if (asking) return { ok: false, why: 'One thing at a time.' };
  const i = askN = askN % 9999 + 1;
  asking = { i, go, t: setTimeout(() => { asking = null; emit('craft:done', { ok: false, why: 'The world did not answer. Nothing was used. Try again.' }); }, 4000) };
  n.gear({ ...msg, i });
  return { ok: true, wait: true };
}
const NO = { far: 'You need a forge or a camp for that.', fight: 'Not in the middle of a fight.', rate: 'One moment, then try again.', none: 'That cannot be made here.' };
function hear(m) {
  if (!asking || m.i !== asking.i) return;
  const a = asking; clearTimeout(a.t); asking = null;
  emit('craft:done', m.no ? { ok: false, why: NO[m.no] || NO.none } : a.go(m));
}
/** What this weapon is, for the server: its id, and its design when the player made it up. */
const wire = (t) => { if (t.kind !== 'weapon') return { w: t.kind, id: t.id }; const w = weaponByUid(t.key); return { w: 'weapon', id: t.id, ...(w && w.design ? { d: w.design } : {}) }; };
const listed = (l) => Array.isArray(l) && l.length <= 8 && l.every((r) => Array.isArray(r) && has(ITEMS, r[0]) && Number.isInteger(r[1]) && r[1] > 0 && r[1] < 100);

// ---------------------------------------------------------------- breaking
export const safe = () => !(G.combat && G.combat.inCombat);
function starterFor(heroId) {
  const sid = HEROES[heroId].startWeapon;
  return G.inv.weapons.find((w) => w.id === sid && (!equippedBy(w.uid) || equippedBy(w.uid) === heroId)) || grant('weapon:' + sid, 1, 'break', { silent: true });
}
/** Break one worn-out thing now. Returns { refund } or null. */
export function breakThing(kind, key) {
  const t = thing(kind, key), s = slice(); if (!t) return null;
  const tell = wire(t), pattern = { kind, id: t.id }, holders = [];
  if (kind === 'weapon') {
    const at = G.inv.weapons.findIndex((w) => w.uid === t.key), inst = G.inv.weapons[at];
    if (inst.design) pattern.design = inst.design;
    for (const id of HERO_IDS) if (G.party.heroes[id].weapon === t.key) holders.push(id);
    G.inv.weapons.splice(at, 1);
    for (const id of holders) { const w = starterFor(id); G.party.heroes[id].weapon = w ? w.uid : 0; }
    if (holders.length) pattern.by = holders[0];
  } else if (kind === 'armour') {
    const a = hunt.slice().armor;
    for (const id of wearers(key)) { holders.push(id); hunt.wear(id, ARMOR_PIECES[key].slot, null); }
    if (a.owned[key] > 1) s.notches[key] = a.owned[key];           // its tempering comes back with it
    delete a.owned[key]; delete s.armour[key]; pattern.by = holders.slice();
  } else s.tools[key] = null;
  const refund = t.cost ? refundOf(t.cost) : [];
  for (const [id, n] of refund) grant(id, n, 'break', { silent: true });
  s.last = [pattern, ...s.last.filter((r) => r.kind !== kind || r.id !== t.id)].slice(0, 6);
  const n = net(); if (n) n.gear({ k: 'broke', ...tell });
  emit('gear:broke', { kind, key, id: t.id, name: t.name, refund, pattern, held: holders.indexOf(G.player.heroId) >= 0, design: pattern.design || null });
  if (kind === 'weapon') for (const heroId of holders) emit('equip:changed', { heroId, weapon: true });      // the starting weapon may be of another type: combat.js starts the combo afresh
  else emit('equip:changed', { heroId: holders[0] || null });
  emit('inv:changed', {}); emit('save:request', {});
  return { refund };
}
/** Break whatever is worn out, when the moment is safe. Never in a fight, a scene or a menu. */
export function checkBreaks() {
  if (!G.inv || !safe() || G.mode !== 'play') return 0;
  const t = all()[0];
  return t && t.wear >= 1 && breakThing(t.kind, t.key) ? 1 : 0;      // one at a time, so each is seen
}

// ---------------------------------------------------------------- repair
export const atFire = () => nearFire(G.player.pos.x, G.player.pos.z);
export const repairCost = (t) => (t && t.cost ? repairOf(t.cost, t.wear) : []);
const pay = (items) => { for (const [id, n] of items) removeItem(id, n); };
export function repair(kind, key) {
  const t = thing(kind, key);
  if (!t) return { ok: false, why: 'That does not wear.' };
  if (!(t.wear > 0)) return { ok: false, why: 'It is as good as new.' };
  if (!safe()) return { ok: false, why: NO.fight };
  if (!atFire()) return { ok: false, why: NO.far };
  const cost = repairCost(t);
  if (!hasItems(cost)) return { ok: false, why: 'You are short of materials.' };
  return ask({ k: 'mend', ...wire(t), v: Math.round(t.wear * 1000) }, (m) => {
    const now = thing(kind, key), c = m && listed(m.l) ? m.l : cost;
    if (!now || !hasItems(c)) return { ok: false, why: 'You are short of materials.' };
    pay(c); now.set(0); sound('mend');
    emit('gear:cared', { kind, key }); emit('inv:changed', {}); emit('save:request', {});
    return { ok: true, text: now.name + ' is as good as new.' };
  });
}

// ---------------------------------------------------------------- making weapons of a name, and tools
/** Make a found weapon or a tool from its materials. Designs, beast weapons, armour and food keep their own makers (craft/make.js). */
export function make(kind, id) {
  const cost = costOf(kind, id), name = kind === 'tool' ? has(TOOLS, id) && TOOLS[id].name : has(WEAPONS, id) && WEAPONS[id].name;
  if (!cost || !name) return { ok: false, why: NO.none };
  if (!hasItems(cost)) return { ok: false, why: 'You are short of materials.' };
  const T = kind === 'tool' ? TOOLS[id] : null, s = slice();
  if (T && s.tools[T.kind] && s.tools[T.kind].id === id && s.tools[T.kind].wear < WEAR.warn[0]) return { ok: false, why: 'Yours still has plenty of life in it.' };
  return ask({ k: 'made', w: kind, id }, (m) => {
    const c = m && listed(m.l) ? m.l : cost;
    if (!hasItems(c)) return { ok: false, why: 'You are short of materials.' };
    pay(c);
    let uid = 0;
    if (T) {
      const old = thing('tool', T.kind);                             // the old one goes back to its materials
      if (old) for (const [i, n] of refundOf(old.cost)) if (old.wear < 1) grant(i, Math.max(0, Math.floor(n * (1 - old.wear))), 'break', { silent: true });
      s.tools[T.kind] = { id, wear: 0 };
    } else { const w = grant('weapon:' + id, 1, 'forge'); if (!w) return { ok: false, why: NO.none }; uid = w.uid; }
    sound('make'); emit('craft:made', { kind, id, uid }); emit('inv:changed', {}); emit('save:request', {});
    return { ok: true, uid, text: name + ' is made.' };
  });
}

// ---------------------------------------------------------------- sound: a crack, falling pieces, a small settling note
/** All made in code, into the game's own effects bus. */
export function sound(what) {
  const a = G.sys.audio && G.sys.audio.sfxOut && G.sys.audio.sfxOut(); if (!a) return;
  const { ac, out } = a, t0 = ac.currentTime;
  const note = (f, at, len, vol, type = 'triangle', to = f) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); o.frequency.exponentialRampToValueAtTime(to, t0 + at + len); g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len); o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + len + 0.02); };
  if (what === 'break') {
    const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.16), ac.sampleRate), d = b.getChannelData(0), rng = makeRng('crack');
    for (let i = 0; i < d.length; i++) d[i] = (rng() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.7; g.gain.value = 0.5; n.buffer = b; n.connect(f).connect(g).connect(out); n.start(t0);
    note(190, 0, 0.22, 0.3, 'triangle', 70);
    [1870, 2490, 1560, 2090].forEach((h, i) => note(h, 0.13 + i * 0.075, 0.24, 0.07 - i * 0.01, 'sine'));
    note(392, 0.5, 0.5, 0.06, 'sine'); note(523, 0.62, 0.6, 0.06, 'sine');
  } else if (what === 'creak') { note(240, 0, 0.2, 0.08, 'sawtooth', 150); note(200, 0.16, 0.2, 0.06, 'sawtooth', 130); }
  else if (what === 'mend' || what === 'make') { [0, 0.17].forEach((at) => { note(1240, at, 0.3, 0.12, 'triangle'); note(3100, at, 0.12, 0.04, 'sine'); }); note(what === 'make' ? 784 : 659, 0.36, 0.5, 0.08, 'sine'); }
}

let on_ = false;
export function init() {
  if (on_) return; on_ = true;
  on('hit', (e) => {
    if (!e || e.blocked || !e.heroId) return;
    if (e.target === 'enemy') landed(e.heroId, G.time.now);
    else if (e.target === 'hero' && e.kind === 'enemy') struck(e.heroId);
  });
  on('fish:caught', e => { if(e?.method!=='net')used('rod'); });
  on('gather:done', (e) => {
    const t = toolOf('pick'); if (!t || !e || e.item !== 'skyiron_ore') return;
    grant(e.item, t.bonus, 'gather'); used('pick');
  });
  on('net:gear', hear);
  if (typeof window !== 'undefined') setInterval(checkBreaks, 700);
}
export { wearWord };
