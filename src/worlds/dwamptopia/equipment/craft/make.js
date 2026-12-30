// =============================================================================
// craft/make.js - the list behind quick crafting: everything that can be made, whether it can be made now, what is
// missing and who drops it. No DOM. Each row calls the maker that owns it: craft/wear.js (weapons with a name, tools),
// gearforge.js (designs), huntgear.js (beast weapons, armour, belt tools), quests.js (food and potions).
//   rows()      -> [{ key, tab, name, icon, rarity, note, cost: [[id, n]], glint, have, can, locked, again }]
//   doMake(key) -> { ok, why?, text?, uid?, wait? }
// =============================================================================
import { G, emit, itemCount, recipeKnown, weaponByUid } from '../../../../core.js';
import { WEAPONS, ITEMS, RECIPES } from '../../content/data.js';
import { ARMOR_PIECES, ARMOR_SETS, FORGE_TREE, HUNT_TOOLS, BELT_ORDER, BEASTS } from '../../creatures/huntdata.js';
import * as hunt from '../huntgear.js';
import { designStats, designId, matName } from '../gearparts.js';
import { forge as forgeDesign, keptDesigns } from '../gearforge.js';
import { TOOLS } from './table.js';
import { FOUND, FIRST } from './recipes.js';
import * as wear from './wear.js';
import { TRAP_ITEMS, TRAP_RECIPES } from '../../creatures/trapping/rules.js';

const merged = (l) => { const t = new Map(); for (const [id, n] of l) t.set(id, (t.get(id) || 0) + n); return [...t]; };
const WORD = { sword: 'Sword', bow: 'Bow', focus: 'Focus', glaive: 'Glaive', spear: 'Spear' };
const designs = new Map();
function design(d, again) {
  const s = designStats(d); if (!s.ok) return null;
  const key = 'design:' + designId(d); designs.set(key, d);
  return { key, tab: 'weapons', name: s.name, icon: s.type, rarity: s.rarity, note: WORD[s.type] + ' · ATK ' + s.atk, cost: s.cost, again };
}
export function rows() {
  const out = [], push = (r) => { if (r) out.push(r); }, kept = keptDesigns(), have = (id) => G.inv.weapons.filter((w) => w.id === id).length;
  designs.clear();
  for (const d of kept) push(design(d, true));
  for (const d of FIRST) if (!kept.some((k) => designId(k) === designId(d))) push(design(d, false));
  for (const id in FOUND) { const w = WEAPONS[id]; push({ key: 'weapon:' + id, tab: 'weapons', name: w.name, icon: w.type, rarity: w.rarity, note: WORD[w.type] + ' · ATK ' + w.atk, cost: FOUND[id], have: have(id) }); }
  const lead = new Set(G.party.members);
  for (const hero of lead) for (const n of hunt.forgeNodes(hero)) {
    if (n.state === 'owned') continue;
    const w = WEAPONS[n.node.weapon]; push({ key: 'beast:' + n.node.weapon, tab: 'weapons', name: w.name, icon: w.type, rarity: w.rarity, note: WORD[w.type] + ' · ATK ' + w.atk, cost: n.cost.items, glint: n.cost.glint, locked: n.state === 'locked' ? 'Defeat the ' + BEASTS[n.node.beast].name + ' first.' : '' });
  }
  for (const n of hunt.harnessNodes()) if (!n.level) {
    const p = n.piece, b = ARMOR_SETS[p.set].beast; push({ key: 'armour:' + p.id, tab: 'armour', name: p.name, icon: 'crest', rarity: Math.min(5, p.tier + 1), note: 'DEF ' + p.def, cost: n.cost.items, glint: n.cost.glint, locked: n.state === 'locked' && b ? 'Defeat the ' + BEASTS[b].name + ' first.' : '' });
  }
  for (const id in TOOLS) { const t = TOOLS[id], mine = wear.toolOf(t.kind); push({ key: 'tool:' + id, tab: 'tools', name: t.name, icon: t.icon, rarity: t.rarity, note: t.desc, cost: t.items, have: mine && mine.id === id ? 1 : 0 }); }
  for (const id in TRAP_RECIPES) { const t = TRAP_ITEMS[id], r = TRAP_RECIPES[id]; push({ key: 'trap:' + id, tab: 'tools', name: t.name + (r.n > 1 ? ' ×' + r.n : ''), icon: t.icon, rarity: t.rarity, note: t.desc, cost: r.items, have: itemCount(id) }); }
  for (const id of BELT_ORDER) { const t = HUNT_TOOLS[id]; if (!t.craft) continue; const n = hunt.beltCount(id); push({ key: 'belt:' + id, tab: 'tools', name: t.name, icon: t.icon, rarity: t.mark || 1, note: t.desc, cost: t.craft.items, gives: t.craft.yields, have: n, locked: t.mark > (hunt.slice().mark || 1) ? 'For a later Trail Mark.' : n >= t.max && t.max > 0 ? 'Your belt is full of these.' : '' }); }
  for (const id in RECIPES) { const r = RECIPES[id], i = ITEMS[r.result[0]]; if (!i || !recipeKnown(id)) continue; push({ key: 'food:' + id, tab: 'food', name: i.name, icon: i.icon, rarity: i.rarity, note: i.desc, cost: r.ingredients, gives: r.result[1], have: itemCount(i.id) }); }
  for (const r of out) { r.cost = merged(r.cost); r.glint = r.glint || 0; r.missing = r.cost.filter(([id, n]) => itemCount(id) < n).map(([id, n]) => [id, n - itemCount(id)]); r.can = !r.locked && !r.missing.length && (G.inv.glint || 0) >= r.glint; }
  const last = new Set(wear.slice().last.map((l) => (l.kind === 'weapon' ? (l.design ? 'design:' + designId(l.design) : FORGE_TREE[l.id] ? 'beast:' + l.id : 'weapon:' + l.id) : l.kind + ':' + l.id)));
  for (const r of out) r.again = last.has(r.key);
  const near = (r) => (r.again ? 0 : r.can ? 1 : r.locked ? 3 : 2);
  return out.sort((a, b) => near(a) - near(b) || (near(a) === 2 ? a.missing.length - b.missing.length : 0) || a.rarity - b.rarity);
}

const fail = (why) => ({ ok: false, why });
export function doMake(key) {
  const i = key.indexOf(':'), kind = key.slice(0, i), id = key.slice(i + 1), r = rows().find((x) => x.key === key);
  if (!r) return fail('That is not something you can make.');
  if (r.locked) return fail(r.locked);
  if (r.missing.length) return fail('You need ' + r.missing.map(([m, n]) => n + ' more ' + matName(m)).join(', ') + '.');
  if (!r.can) return fail('You need ' + (r.glint - (G.inv.glint || 0)) + ' more glint.');
  if (kind === 'weapon' || kind === 'tool') return wear.make(kind, id);
  const q = G.sys.quests, done = (res, extra) => (res && res.ok ? (wear.sound('make'), emit('save:request', {}), { ok: true, text: r.name + ' is made.', ...extra }) : fail((res && (res.why || res.reason)) || 'That did not work.'));
  if (kind === 'design') { const f = forgeDesign(designs.get(key)); return done(f, { uid: f.inst && f.inst.uid }); }
  if (kind === 'beast') { const f = hunt.forge(id, null); return done(f, { uid: f.uid }); }
  if (kind === 'armour') {
    const f = hunt.craftPiece(id); if (!f.ok) return done(f);
    const s = wear.slice(); if (s.notches[id]) { hunt.slice().armor.owned[id] = s.notches[id]; delete s.notches[id]; }
    delete s.armour[id];
    return done(f, { piece: id });
  }
  if (kind === 'trap') return done(G.sys.trapping && G.sys.trapping.make(id));
  if (kind === 'belt') return done(hunt.craftTool(id));
  if (kind === 'food') return done(q && q.cook(id, 1));
  return fail('That did not work.');
}
/** Hand a fresh weapon or piece to the hero who had it before, else to the one on the field. */
export function putOn(res) {
  const me = G.player.heroId, q = G.sys.quests;
  if (res.uid) { const w = weaponByUid(res.uid), was = wear.slice().last.find((l) => l.kind === 'weapon' && l.id === (w && w.id)); if (!q || !w) return null; const r = q.equipWeapon((was && was.by) || me, res.uid); if (was && r && r.ok) wear.slice().last = wear.slice().last.filter((l) => l !== was); return r; }
  if (res.piece) { const was = wear.slice().last.find((l) => l.kind === 'armour' && l.id === res.piece); for (const h of (was && was.by && was.by.length ? was.by : [me])) hunt.wear(h, ARMOR_PIECES[res.piece].slot, res.piece); return { ok: true }; }
  return null;
}
