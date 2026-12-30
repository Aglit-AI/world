// craft/check.mjs - proves that everything can be made and nothing useful is a dead end:   node src/craft/check.mjs [--list]
// Every material has a source and a use; every weapon, armour piece, tool, food and potion a recipe; the first ones come from ore and the
// first camp; wear lasts as long as table.js promises; repairs cost less than making new; the server's referee cannot be talked into anything.
import { readFileSync } from 'node:fs';
import * as D from '../worlds/dwamptopia/content/data.js';
import * as H from '../worlds/dwamptopia/creatures/huntdata.js';
import * as P from '../worlds/dwamptopia/equipment/gearparts.js';
import { WEAR, TOOLS, weaponLife, blowSeconds, armourStep, refundOf, repairOf } from '../worlds/dwamptopia/equipment/craft/table.js';
import { FOUND, FIRST, costOf, isStarter } from '../worlds/dwamptopia/equipment/craft/recipes.js';
import { ROAM_PARTS } from '../worlds/dwamptopia/equipment/craft/wildparts.js';
import { addCraft, gearBlow, OVER } from '../worlds/dwamptopia/equipment/craft/referee.js';
P.useHuntTables(H);
const { sourceOf } = await import('../worlds/dwamptopia/equipment/gearsource.js');
let bad = 0, good = 0; const ok = (name, yes, why = '') => { if (yes) good++; else { bad++; console.log('  FAIL ' + name + (why ? ': ' + why : '')); } };
const none = (name, list) => ok(name, !list.length, list.slice(0, 12).join(', '));

// ---- materials
const uses = {}, use = (id, what) => { (uses[id] || (uses[id] = new Set())).add(what); }, add = (l, what) => l && l.forEach(([id]) => use(id, what));
const parts = P.forgeMaterials(); for (const id in parts) use(id, 'forge');
for (const id in FOUND) add(FOUND[id], 'weapons'); for (const id in H.FORGE_TREE) add(H.FORGE_TREE[id].cost.items, 'weapons');
for (const id in H.ARMOR_PIECES) add(H.ARMOR_PIECES[id].cost.items, 'armour'); for (const s of H.ARMOR_UPGRADE.steps) add(s.items, 'tempering');
for (const id in TOOLS) add(TOOLS[id].items, 'tools'); for (const id in H.HUNT_TOOLS) if (H.HUNT_TOOLS[id].craft) add(H.HUNT_TOOLS[id].craft.items, 'belt');
for (const id in D.RECIPES) add(D.RECIPES[id].ingredients, 'food');
const mats = new Set([...Object.values(D.ITEMS).filter((i) => ['material', 'scroll', 'gather'].includes(i.type)).map((i) => i.id), ...Object.keys(parts), ...Object.keys(uses)]);
if (process.argv.includes('--list')) for (const id of [...mats].sort()) console.log(P.matName(id).padEnd(24) + [...(uses[id] || ['-'])].join(', ').padEnd(34) + (sourceOf(id) || '-'));
none('every material has a source', [...mats].filter((id) => !sourceOf(id)));
none('every material has a use', [...mats].filter((id) => !uses[id]));
none('no material is unknown to the game', [...mats].filter((id) => !D.ITEMS[id] && P.matName(id) === id));
// the animals that load late: their files need three.js, so their ids are read as text
const late = ['first', 'second', 'third'].flatMap((f) => [...readFileSync(new URL('../worlds/dwamptopia/creatures/wildlife/wild/' + f + '.js', import.meta.url), 'utf8').matchAll(/(?:drop|rare): \{ id: '([a-z_]+)'/g)].map((m) => m[1]));
none('the forge knows what every wild animal leaves', late.filter((id) => !ROAM_PARTS[id] && !D.ITEMS[id]));

// ---- recipes
none('every weapon but the starting ones can be made', Object.keys(D.WEAPONS).filter((id) => !isStarter(id) && !costOf('weapon', id)));
none('every hunt weapon can be made', Object.keys(H.HUNT_WEAPONS).filter((id) => !H.FORGE_TREE[id]));
none('every armour piece can be made', Object.keys(H.ARMOR_PIECES).filter((id) => !(costOf('armour', id) || []).length));
const made = new Set(Object.values(D.RECIPES).map((r) => r.result[0]));
none('every food and potion can be made', Object.values(D.ITEMS).filter((i) => (i.type === 'food' || i.type === 'potion') && i.use && !made.has(i.id)).map((i) => i.id));
none('every belt tool can be made', H.BELT_ORDER.filter((id) => !H.HUNT_TOOLS[id].craft && H.HUNT_TOOLS[id].max > 0));
const first = new Set(['skyiron_ore', 'cracked_mask', 'meadow_wheat', 'sunberry', 'lamp_oil']);
for (const d of FIRST) { const s = P.designStats(d); ok('first ' + d.type, s.ok && s.cost.every(([id]) => first.has(id)), JSON.stringify(s.cost)); }
for (const id of ['rod_reed', 'pick_iron']) ok('first tool ' + id, TOOLS[id].items.every(([i]) => first.has(i)));
ok('first armour without a beast', Object.values(H.ARMOR_PIECES).filter((p) => p.set === 'lampwarden').length === 3);

// ---- wear
for (let r = 1; r <= 5; r++) for (const gap of [0.25, 0.8, 2.2]) {
  let t = 0, w = 0, last = -1e9; while (w < 1) { w += blowSeconds(t - last) / weaponLife(r); last = t; t += gap; }
  const min = t / 60; ok('rarity ' + r + ' at a blow every ' + gap + ' s lasts ' + WEAR.weaponMinutes[r] + ' min', Math.abs(min / WEAR.weaponMinutes[r] - 1) < 0.02, min.toFixed(1));
}
ok('common 45 minutes, best two hours', WEAR.weaponMinutes[1] === 45 && WEAR.weaponMinutes[5] === 120);
ok('armour outlasts forty minutes of blows', WEAR.armourBlows.every((n, i) => n / 3 >= 40 && armourStep(i) === 1 / n));
const every = [...Object.keys(FOUND).map((id) => costOf('weapon', id)), ...Object.keys(H.FORGE_TREE).map((id) => costOf('weapon', id)), ...Object.keys(H.ARMOR_PIECES).map((id) => costOf('armour', id)), ...Object.values(TOOLS).map((t) => t.items), ...FIRST.map((d) => P.designCost(d))];
const sum = (l) => l.reduce((a, [, n]) => a + n, 0);
none('a break gives half back, nothing that did not go in', every.filter((c) => sum(refundOf(c)) !== Math.max(1, Math.floor(sum(c) / 2)) || refundOf(c).some(([id, n]) => !c.some(([i, k]) => i === id && n <= k))).map(String));
none('a repair is cheaper than breaking and making new', every.filter((c) => sum(repairOf(c, 1)) >= sum(c) - sum(refundOf(c))).map(String));
none('a repair asks only for what the thing is made of', every.filter((c) => repairOf(c, 1).some(([id, n]) => !c.some(([i, k]) => i === id && n <= k))).map(String));

// ---- the referee
{
  const SAY = {}; addCraft(SAY); const out = [], cry = [], link = { send: (m) => out.push(m), trouble: (n, why) => { cry.push(why); } };
  const c = Object.values(H.HUNT_CAMPS)[0], p = { x: c.x, z: c.z, prof: { heroes: [{ atk: 100, made: ['coalbiter', 3] }] } };
  let now = 1e6; const say = (m, at = p) => { out.length = 0; cry.length = 0; now += 4000; SAY.gear(link, at, null, { t: 'gear', ...m }, now); return out[0]; };
  const a = say({ k: 'mend', w: 'weapon', id: 'coalbiter', i: 1, v: 1000 }); ok('a repair at a camp is allowed', a && a.i === 1 && a.l && JSON.stringify(a.l) === JSON.stringify(repairOf(FOUND.coalbiter, 1)), JSON.stringify(a));
  ok('far from a camp it is not', say({ k: 'mend', w: 'weapon', id: 'coalbiter', i: 2 }, { ...p, x: 9000, gearBook: undefined }).no === 'far');
  ok('a break gives the table\'s half, whatever is asked', JSON.stringify(say({ k: 'broke', w: 'weapon', id: 'coalbiter', i: 3, l: [['crown_fragment', 99]], n: 500 }).l) === JSON.stringify(refundOf(FOUND.coalbiter)));
  for (const id of ['__proto__', 'constructor', 'toString', 'no_such_thing', HERO_START()]) ok('no making ' + id, say({ k: 'made', w: 'weapon', id, i: 4 }).no === 'none');
  ok('no made-up design', say({ k: 'made', w: 'weapon', id: 'fw_x', i: 5, d: { type: 'sword', head: 'constructor', grip: 'cracked_mask' } }).no === 'none');
  for (const m of [{ k: 'eval', w: 'weapon', id: 'coalbiter' }, { k: 'mend', w: 'gold', id: 'x' }, { k: 'mend', w: 'weapon', id: 7 }, { k: 'mend', w: 'weapon', id: 'x'.repeat(99) }, { k: 'mend', w: 'weapon', id: 'coalbiter', v: -5 }, { k: 'mend', w: 'weapon', id: 'coalbiter', i: 1.5 }]) { say(m); ok('refused and counted ' + JSON.stringify(m).slice(0, 60), !out.length && cry.length === 1); }
  const read = () => ({ heroes: [{ atk: 20 }] }), q = { prof: { heroes: [{ atk: 100, made: ['coalbiter', 3] }] } }; let t = 0, n = 0;
  while (t < weaponLife(3) * OVER * 1000) { n = gearBlow(q, 0, 500, t, read); t += 2500; if (n !== 500) break; }
  ok('a weapon keeps its strength while it should last', t >= weaponLife(3) * OVER * 1000 - 3000, String(t)); for (let k = 0; k < 4; k++) n = gearBlow(q, 0, 500, t += 2500, read);
  ok('far beyond its life it strikes like a starting weapon', n === 100, String(n));
}
function HERO_START() { return D.HEROES.sorrel.startWeapon; }
console.log((bad ? bad + ' failed, ' : 'OK - ') + good + ' checks, ' + mats.size + ' materials'); process.exit(bad ? 1 : 0);
