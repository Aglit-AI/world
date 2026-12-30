// craft/playcheck.mjs - the whole life of a weapon, a tool and an armour piece in a journey without a screen:
//   node src/worlds/dwamptopia/equipment/craft/playcheck.mjs [save.json]     with a file: that save is opened first and must keep everything in it
import { readFileSync } from 'node:fs';
import * as core from '../../../../core.js';
import { WEAPONS, HEROES } from '../../content/data.js';
import * as H from '../../creatures/huntdata.js';
import { useHuntTables } from '../gearparts.js';
import { HUNT_CAMPS } from '../../creatures/huntdata.js';
import * as wear from './wear.js';
import { rows, doMake, putOn } from './make.js';
import { WEAR, refundOf, weaponLife } from './table.js';
useHuntTables(H);
const { G } = core; let bad = 0, good = 0;
const ok = (name, yes, why = '') => { if (yes) good++; else { bad++; console.log('  FAIL ' + name + ' ' + why); } };
const had = {}; core.on('gear:broke', (e) => { had.broke = e; }); core.on('toast', (e) => { (had.said || (had.said = [])).push(e.text); });
core.newGame();
if (process.argv[2]) {
  const s = JSON.parse(readFileSync(process.argv[2], 'utf8')), keep = JSON.parse(JSON.stringify(s)); ok('the old save is usable', core.isUsableSave(s)); core.applySave(s);
  ok('it keeps every weapon', keep.inv.weapons.every((w) => { const n = core.weaponByUid(w.uid); return n && n.id === w.id && JSON.stringify(n.design || 0) === JSON.stringify(w.design || 0); }));
  ok('it keeps every item', Object.entries(keep.inv.items).every(([id, n]) => core.itemCount(id) === n)); ok('and its glint', G.inv.glint === keep.inv.glint);
  ok('weapons without wear are in full condition', wear.all().filter((t) => t.kind === 'weapon').every((t) => t.wear === ((keep.inv.weapons.find((w) => w.uid === t.key) || {}).wear || 0)));
  const a = (keep.world.hunt && keep.world.hunt.armor) || { owned: {} }; for (const id in a.owned) if (H.ARMOR_PIECES[id]) ok('armour ' + id, wear.thing('armour', id) && wear.thing('armour', id).wear === 0);
}
G.mode = 'play'; const me = G.player.heroId || G.party.members[0]; G.player.heroId = me;
ok('a rod in full condition', wear.toolOf('rod').id === 'rod_reed' && wear.slice().tools.rod.wear === 0);
const give = (id, n) => core.grant(id, n, 'gather', { silent: true });
const row = (key) => rows().find((r) => r.key === key), first = rows().find((r) => r.key.startsWith('design:') && r.name && r.icon === HEROES[me].weaponType);
give('skyiron_ore', 12); give('cracked_mask', 12); give('meadow_wheat', 12); give('lamp_oil', 6);
ok('a first weapon can be made', row(first.key).can); const before = core.itemCount('skyiron_ore'), made = doMake(first.key), w = core.weaponByUid(made.uid);
ok('it is made and paid for', made.ok && w && core.itemCount('skyiron_ore') < before, JSON.stringify(made));
G.party.heroes[me].weapon = w.uid; const rarity = WEAPONS[w.id].rarity;
let t = 0; while ((w.wear || 0) < 1 && t < 9e4) { wear.landed(me, t); t += 1.1; if (t % 600 < 1.1) G.combat.inCombat = true; }
ok('steady fighting wears it out in its time', Math.abs(t / weaponLife(rarity) - 1) < 0.03, (t / 60).toFixed(1) + ' min');
ok('two warnings and the last word', had.said.filter((s) => s.includes(WEAPONS[w.id].name) && /showing wear|nearly broken|worn out/.test(s)).length === 3, had.said.join(' | '));
G.combat.inCombat = true; ok('nothing breaks in a fight', wear.checkBreaks() === 0 && core.weaponByUid(w.uid));
const cost = wear.thing('weapon', w.uid).cost, n0 = core.itemCount(cost[0][0]); G.combat.inCombat = false; wear.checkBreaks();
ok('after it, it breaks', !core.weaponByUid(w.uid) && had.broke); ok('half comes back', JSON.stringify(had.broke.refund) === JSON.stringify(refundOf(cost)) && core.itemCount(cost[0][0]) === n0 + (refundOf(cost).find((r) => r[0] === cost[0][0]) || [0, 0])[1]);
ok('the hero holds the starting weapon', core.weaponByUid(G.party.heroes[me].weapon).id === HEROES[me].startWeapon); ok('it is offered again, first', rows()[0].again && rows()[0].key === first.key);
const re = doMake(first.key); G.sys.quests = { equipWeapon: (h, uid) => { G.party.heroes[h].weapon = uid; return { ok: true }; } }; putOn(re); const w2 = core.weaponByUid(re.uid);
ok('and no longer offered as broken', !row(first.key).again); ok('made again and back in hand', re.ok && w2.id === w.id && G.party.heroes[me].weapon === w2.uid && !w2.wear);
w2.wear = 0.8; G.player.pos.x = 9000; ok('no repair in the wilds', !wear.repair('weapon', w2.uid).ok && w2.wear === 0.8);
const c = Object.values(HUNT_CAMPS)[0]; G.player.pos.x = c.x; G.player.pos.z = c.z; const fix = wear.repairCost(wear.thing('weapon', w2.uid)), h0 = core.itemCount(fix[0][0]);
ok('repaired at a camp for a little', wear.repair('weapon', w2.uid).ok && w2.wear === 0 && core.itemCount(fix[0][0]) === h0 - fix[0][1], JSON.stringify(fix));
ok('a repair of something whole is refused', !wear.repair('weapon', w2.uid).ok); ok('a starting weapon never wears', wear.wears(G.inv.weapons.find((x) => x.id === HEROES[me].startWeapon)) === false);
// armour and tools
const piece = Object.values(H.ARMOR_PIECES).find((p) => p.set === 'lampwarden').id, a = doMake('armour:' + piece); ok('the first armour can be made', a.ok, JSON.stringify(a)); putOn(a);
const arm = G.world.hunt.armor; arm.owned[piece] = 3; for (let i = 0; i <= WEAR.armourBlows[0]; i++) wear.struck(me); wear.checkBreaks(); ok('armour breaks after its blows', !arm.owned[piece] && had.broke.id === piece, JSON.stringify([arm.owned, wear.slice().armour]));
give('cracked_mask', 9); give('meadow_wheat', 9); give('lamp_oil', 5); doMake('armour:' + piece); ok('and keeps its tempering when remade', arm.owned[piece] === 3 && !wear.slice().armour[piece]);
for (let i = 0; i < 46; i++) wear.used('rod'); wear.checkBreaks(); ok('the rod breaks after 45 fish', !wear.toolOf('rod')); ok('and can be made again', doMake('tool:rod_reed').ok && wear.toolOf('rod'));
// what a save may hold
const s = JSON.parse(JSON.stringify(core.serialize())); core.newGame(); core.applySave(s); ok('wear and tools are saved', wear.slice().tools.rod && core.weaponByUid(w2.uid));
G.inv.craft = { armour: { __proto__x: 5, [piece]: 'x' }, tools: { rod: { id: 'constructor', wear: 9 }, pick: 7 }, last: [1, { kind: 'weapon', id: 'coalbiter' }], notches: [] }; const q = wear.slice();
ok('nonsense in a save is dropped', !q.tools.rod && !q.tools.pick && q.last.length === 1 && Object.keys(q.armour).every((k) => H.ARMOR_PIECES[k]));
console.log((bad ? bad + ' failed, ' : 'OK - ') + good + ' checks'); process.exit(bad ? 1 : 0);
