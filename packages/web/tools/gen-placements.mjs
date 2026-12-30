// Generates tools/parts/e_places.js content (stdout) by snapping hand-authored landmark wishes onto the terrain
// from src/core.js. Run through tools/gen-placements.sh (which first rebuilds data.js with empty placements).
import * as core from '../src/core.js';
import { BIOMES, UPDRAFTS, VILLAGE, TEMPLE, NPCS } from '../src/worlds/dwamptopia/content/data.js';
core.buildTerrain();
const rng = core.makeRng(771177);
const H = core.heightAt, R1 = (v) => Math.round(v * 10) / 10;
const taken = []; // {x,z,r}
function relief(x, z, rad) { let m = 0; const h = H(x, z); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; m = Math.max(m, Math.abs(H(x + Math.sin(a) * rad, z + Math.cos(a) * rad) - h)); } return m; }
function free(x, z, r) { for (const t of taken) if (Math.hypot(t.x - x, t.z - z) < t.r + r) return false; return true; }
function ok(x, z, o) {
  if (!core.inWorld(x, z, 30)) return false;
  const h = H(x, z);
  if (h < (o.minH ?? 1.5) || h > (o.maxH ?? 999)) return false;
  if (relief(x, z, o.rad ?? 4) > (o.relief ?? 1.6)) return false;
  if (o.biome && core.biomeAt(x, z) !== o.biome) return false;
  if (o.space && !free(x, z, o.space)) return false;
  if (Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < (o.villagePad ?? 0)) return false;
  const cw = TEMPLE.causeway; if (!o.allowCauseway && Math.abs(x - cw.x0) < 14 && z > cw.z1 - 6 && z < cw.z0 + 6) return false;
  return true;
}
function snap(x, z, o = {}) {
  if (ok(x, z, o)) return { x: R1(x), z: R1(z) };
  for (let r = 3; r <= (o.search ?? 60); r += 3) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + r; const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (ok(px, pz, o)) return { x: R1(px), z: R1(pz) }; }
  if ((o._relax || 0) < 4) { console.error('relax', x, z, (o.relief ?? 1.6) * 1.6); return snap(x, z, Object.assign({}, o, { relief: (o.relief ?? 1.6) * 1.6, _relax: (o._relax || 0) + 1 })); }
  throw new Error('cannot place near ' + x + ',' + z + ' ' + JSON.stringify(o));
}
const claim = (p, r) => { taken.push({ x: p.x, z: p.z, r }); return p; };
const biomeOf = (p) => core.biomeAt(p.x, p.z);
// fixed zones to keep clear
claim({ x: VILLAGE.x, z: VILLAGE.z }, VILLAGE.radius + 6); claim({ x: TEMPLE.x, z: TEMPLE.z }, TEMPLE.plateauR + 4);
claim({ x: 372, z: 300 }, 34); claim({ x: -165, z: 205 }, 40);
for (const id in NPCS) claim({ x: NPCS[id].x, z: NPCS[id].z }, 5);

// ---- waypoints
const WP = [
  ['wl_village', 'World Waylamp', -10, 248, { start: true, villagePad: 0, space: 0 }],
  ['wl_meadow', 'Windmill Rise Waylamp', 90, 190], ['wl_lake', 'Mirror Lake Waylamp', -205, 262],
  ['wl_ridge', 'Pinecrown Gate Waylamp', -232, 122], ['wl_highlands', "Tinker's Bluff Waylamp", -350, -12],
  ['wl_fen', 'Glimmerfen Boardwalk Waylamp', 244, 262, { minH: 0.8 }], ['wl_fen_deep', 'Drowned Lantern Waylamp', 396, 204, { minH: 0.8 }],
  ['wl_cinder', 'Cinderscar Rim Waylamp', 228, -86], ['wl_forge', 'Forge Hollow Waylamp', 352, -214],
  ['wl_peak_base', 'Halcyon Foothold Waylamp', -118, -226], ['wl_summit', 'Quiet Summit Waylamp', -32, -350, { relief: 3 }],
  ['wl_crown', 'Crownfoot Waylamp', 44, 152, { allowCauseway: true }],
];
const waypoints = WP.map(([id, name, x, z, o]) => { const s = id === 'wl_village' ? { x, z } : snap(x, z, Object.assign({ space: 8, relief: 1.4 }, o)); claim(s, 8); const w = { id, name, x: s.x, z: s.z, biome: biomeOf(s) }; if (o && o.start) w.start = true; return w; });

// ---- structures
const ST = [
  ['st_windmill', 'windmill', 106, 180, 0.6], ['st_workshop', 'workshop', -368, -30, 1.2], ['st_boardwalk', 'boardwalk', 246, 250, 0, { minH: 0.6 }],
  ['st_forge', 'forgeRuin', 372, -246, 0, { relief: 4 }], ['st_tent', 'tent', -114, -212, 0.4], ['st_stall', 'stall', 30.5, 308.2, 3.14],
  ['st_lighthouse', 'lighthouse', -150, 452, 0, { minH: 3 }], ['st_jetty', 'jetty', -113, 213.5, -1.6, { fixed: true }],
  ['st_arch_a', 'ruinArch', 96, 22, 0.3], ['st_arch_b', 'ruinArch', -92, -64, 1.1], ['st_arch_c', 'ruinArch', 150, -24, 2.0], ['st_arch_d', 'ruinArch', -252, -122, 0.7],
  ['st_arch_e', 'ruinArch', 30, 162, 0, { allowCauseway: true, space: 0 }],
];
const structures = ST.map(([id, kind, x, z, yaw, o]) => { const s = o && o.fixed ? { x, z } : snap(x, z, Object.assign({ space: 9, relief: 2.4 }, o)); claim(s, 9); return { id, kind, x: s.x, z: s.z, yaw }; });

// ---- shrines
const SH = [
  { id: 'sh_meadow', name: 'Shrine of First Steps', x: -42, z: 188, type: 'sequence', pillars: 4, order: [2, 0, 3, 1], hint: 'Strike the pillars in the order they chime.',
    reward: { chest: 'gilded', starseeds: 10, items: [['insight_scroll', 1]] } },
  { id: 'sh_ridge', name: 'Shrine of Kindled Stone', x: -302, z: 58, type: 'element', totems: [{ element: 'ember' }, { element: 'ember' }, { element: 'ember' }], time: 14, hint: 'Light all three braziers with Ember before the first one gutters.',
    reward: { chest: 'gilded', starseeds: 10, items: [['insight_scroll', 1]] } },
  { id: 'sh_fen', name: 'Shrine of Three Rains', x: 204, z: 306, o: { minH: 0.8 }, type: 'element', totems: [{ element: 'rime' }, { element: 'volt' }, { element: 'bloom' }], time: 22, hint: 'Each totem wants its own element. Wake all three before the first sleeps.',
    reward: { chest: 'gilded', starseeds: 12, items: [['insight_scroll', 1], ['fen_lotus', 3]] } },
  { id: 'sh_cinder', name: 'Shrine of Racing Embers', x: 300, z: -108, type: 'timetrial', motes: 8, time: 40, radius: 32, hint: 'Touch the altar, then catch every ember mote before the time runs out.',
    reward: { chest: 'gilded', starseeds: 12, items: [['insight_scroll', 1], ['starsteel_ingot', 1]] } },
  { id: 'sh_summit', name: 'Shrine of the Quiet Summit', x: -40, z: -362, o: { space: 0, relief: 3 }, type: 'sequence', pillars: 5, order: [3, 1, 4, 0, 2], hint: 'Five pillars. Listen first; ring them in the order they light.',
    reward: { chest: 'starbound', starseeds: 20, items: [['insight_scroll', 2]] } },
  { id: 'sh_crown', name: 'Shrine of Hollow Echoes', x: 132, z: -4, type: 'trial', level: 24, time: 120, waves: [[{ def: 'driftwisp', count: 3 }, { def: 'frostkin_scrapper', count: 2 }], [{ def: 'glasswright_sentinel', count: 1 }]], hint: 'Touch the altar and outlast what answers.',
    reward: { chest: 'starbound', starseeds: 20, items: [['insight_scroll', 2], ['hollow_core', 1]] } },
];
const shrines = SH.map((s) => { const p = snap(s.x, s.z, Object.assign({ space: 14, relief: 2.2, rad: 6 }, s.o)); claim(p, 14); const out = Object.assign({}, s, { x: p.x, z: p.z, biome: biomeOf(p) }); delete out.o; return out; });

// ---- camps
const CP = [
  ['c_meadow_1', 'Windmill Rise Raiders', 126, 166, 1, [['gloomkin_scrapper', 3]], 'wicker'],
  ['c_meadow_2', 'Lakeside Pilferers', -96, 150, 2, [['gloomkin_scrapper', 3], ['gloomkin_slinger', 1]], 'wicker'],
  ['c_meadow_3', 'East Road Ambush', 150, 290, 3, [['gloomkin_scrapper', 2], ['gloomkin_slinger', 2], ['puffcap_popper', 1]], 'wicker'],
  ['c_meadow_4', "Lampbreaker's Hollow", -235, 335, 5, [['gloomkin_lampbreaker', 1], ['gloomkin_scrapper', 3]], 'gilded'],
  ['c_meadow_5', 'South Down Lanterns', 40, 410, 3, [['driftwisp', 3]], 'wicker'],
  ['c_meadow_6', 'Crownfoot Squatters', 98, 72, 5, [['gloomkin_scrapper', 3], ['gloomkin_slinger', 2]], 'wicker'],
  ['c_ridge_1', 'Pinecrown Gate Camp', -262, 92, 6, [['gloomkin_scrapper', 4], ['gloomkin_slinger', 2]], 'gilded'],
  ['c_ridge_2', 'Whistling Shelf', -405, 65, 8, [['driftwisp', 3], ['gloomkin_slinger', 2]], 'wicker'],
  ['c_ridge_3', 'Old Quarry', -335, -95, 9, [['gloomkin_lampbreaker', 1], ['gloomkin_scrapper', 3]], 'gilded'],
  ['c_ridge_4', 'Thunderhead Knoll', -445, -45, 10, [['shellback_volt', 1], ['gloomkin_slinger', 2]], 'gilded'],
  ['c_ridge_5', 'Sporefall Glade', -228, -18, 7, [['puffcap_popper', 4]], 'wicker'],
  ['c_fen_1', 'Lurker Nest', 262, 196, 10, [['mire_lurker', 3]], 'wicker'],
  ['c_fen_2', 'Popper Patch', 345, 160, 11, [['puffcap_popper', 4], ['sporekin_slinger', 2]], 'wicker'],
  ['c_fen_3', 'Fen Road Blockade', 402, 252, 12, [['shellback_bulwark', 1], ['mire_lurker', 2]], 'gilded'],
  ['c_fen_4', 'Drowned Lantern Shoal', 292, 352, 13, [['tidewisp', 4]], 'wicker'],
  ['c_fen_5', "Reedking's Court", 440, 190, 14, [['gloomkin_lampbreaker', 1], ['mire_lurker', 2], ['sporekin_slinger', 2]], 'gilded'],
  ['c_cinder_1', 'Rimwatch', 255, -125, 15, [['cinderkin_scrapper', 3], ['cinderkin_slinger', 2]], 'wicker'],
  ['c_cinder_2', 'Puffvent Terrace', 335, -62, 16, [['cinderpuff', 5]], 'wicker'],
  ['c_cinder_3', 'Slagshell Ledge', 405, -145, 17, [['shellback_ember', 1], ['cinderkin_slinger', 2]], 'gilded'],
  ['c_cinder_4', 'Kiln Row', 282, -255, 18, [['driftwisp', 3], ['gloomkin_lampbreaker', 1]], 'gilded'],
  ['c_cinder_5', "Coalpickers' Camp", 222, -205, 17, [['cinderkin_scrapper', 4], ['cinderpuff', 2]], 'wicker'],
  ['c_forge', 'Forge Hollow', 372, -232, 19, [['ashen_sentinel', 1]], 'starbound', { fixed: true, r: 18, respawn: 1800 }],
  ['c_peak_1', 'Foothold Pack', -135, -245, 20, [['rimefang_stalker', 3]], 'wicker'],
  ['c_peak_2', 'Icefall Pickets', -5, -268, 21, [['frostkin_slinger', 3], ['shellback_rime', 1]], 'gilded'],
  ['c_peak_3', 'Howling Shelf', -155, -345, 23, [['rimefang_stalker', 4]], 'gilded'],
  ['c_peak_4', 'The Stilled Guard', 45, -385, 24, [['frostbound_sentinel', 1], ['driftwisp', 2]], 'starbound', { respawn: 1800 }],
  ['c_peak_5', 'Summit Stair', -72, -305, 25, [['frostkin_scrapper', 3], ['frostkin_slinger', 2], ['rimefang_stalker', 1]], 'gilded'],
  ['c_crown_1', 'Crown Approach', -45, 8, 26, [['glasswright_sentinel', 1], ['driftwisp', 2]], 'starbound', { respawn: 1800 }],
  ['c_crown_2', 'Fallen Colonnade', 112, -74, 27, [['glasswright_sentinel', 1], ['frostkin_scrapper', 2], ['cinderkin_scrapper', 2]], 'gilded', { respawn: 1800 }],
];
const camps = CP.map(([id, name, x, z, level, spawns, chest, o]) => {
  o = o || {};
  const wet = id.startsWith('c_fen');
  const p = o.fixed ? { x, z } : snap(x, z, { space: 22, relief: wet ? 2.2 : 3.2, rad: 8, minH: wet ? 0.5 : 2, search: 80 });
  claim(p, 22);
  return { id, name, x: p.x, z: p.z, r: o.r || 12, level, biome: biomeOf(p), spawns: spawns.map(([def, count]) => ({ def, count })), respawn: o.respawn || (level >= 15 ? 600 : 420), chest };
});

// ---- chests
const chests = [];
for (const c of camps) { const p = snap(c.x + 5, c.z - 4, { relief: 5, minH: 0.4, search: 12, space: 0 }); chests.push({ id: 'ch_' + c.id, tier: c.chest, x: p.x, z: p.z, biome: c.biome, lock: { camp: c.id } }); }
for (const s of shrines) { chests.push({ id: 'ch_' + s.id, tier: s.reward.chest, x: R1(s.x), z: R1(s.z + 3.5), biome: s.biome, lock: { shrine: s.id } }); }
const FREE = [
  ['gilded', 'ch_tarn', -375, 128, {}], ['gilded', 'ch_windmill', 112, 190, {}], ['gilded', 'ch_lakeshore', -200, 170, {}],
  ['gilded', 'ch_fen_islet', 330, 232, { minH: 0.5 }], ['gilded', 'ch_mesa', 300, -190, {}], ['gilded', 'ch_peak_ledge', -100, -330, { relief: 5 }],
  ['gilded', 'ch_crown_base', -36, -86, { relief: 5 }], ['gilded', 'ch_lighthouse', -144, 446, {}],
  ['starbound', 'ch_summit', -30, -368, { relief: 6, space: 0 }], ['starbound', 'ch_west_cape', -500, 20, { relief: 5 }], ['starbound', 'ch_ember_cape', 470, -150, { relief: 5 }],
];
for (const [tier, id, x, z, o] of FREE) { const p = snap(x, z, Object.assign({ space: 4, relief: 2.5, search: 50 }, o)); claim(p, 4); chests.push({ id, tier, x: p.x, z: p.z, biome: biomeOf(p), lock: null }); }
chests.push({ id: 'ch_crown_vault', tier: 'starbound', x: 30, z: -64, biome: 'crown', lock: { boss: 'noctyra' } });
chests.push({ id: 'ch_wallow', tier: 'starbound', x: 372, z: 322, biome: 'marsh', lock: { boss: 'bramblemaw' } });
function scatter(biome, n, o, make) {
  const anchors = BIOMES[biome].anchors; let placed = 0, tries = 0;
  while (placed < n && tries++ < 20000) {
    const a = anchors[Math.floor(rng() * anchors.length)];
    const ang = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * a.r;
    const x = a.x + Math.sin(ang) * rad, z = a.z + Math.cos(ang) * rad;
    if (!ok(x, z, Object.assign({ biome }, o))) continue;
    if (make({ x: R1(x), z: R1(z) }, placed)) placed++;
  }
  if (placed < n) console.error('WARN scatter', biome, placed, '/', n);
}
const wick = { meadow: 5, highlands: 4, marsh: 3, badlands: 4, peak: 3 };
for (const b in wick) scatter(b, wick[b], { space: 30, relief: 2.5, villagePad: 90, minH: b === 'marsh' ? 0.5 : 2 }, (p, i) => { claim(p, 30); chests.push({ id: 'ch_' + b + '_' + (i + 1), tier: 'wicker', x: p.x, z: p.z, biome: b, lock: null }); return true; });

// ---- shards
const shards = [];
let sn = 0;
const addShard = (x, z, yOff, kind) => { shards.push({ id: 'hs_' + String(++sn).padStart(2, '0'), x: R1(x), z: R1(z), yOff: R1(yOff), biome: core.biomeAt(x, z), kind }); taken.push({ x, z, r: 16 }); };
for (const u of UPDRAFTS) addShard(u.x, u.z, Math.round(u.h * 0.62), 'updraft');
[[-165, 205], [-150, 222], [350, 268], [300, 240]].forEach(([x, z]) => { let best = null; for (let r = 0; r < 30 && !best; r += 3) for (let k = 0; k < 12 && !best; k++) { const px = x + Math.sin(k) * r, pz = z + Math.cos(k) * r; if (H(px, pz) < -0.4) best = [px, pz]; } if (best) addShard(best[0], best[1], 1.0, 'water'); });
addShard(VILLAGE.x + 4, VILLAGE.z - 46, 1.4, 'ground'); addShard(TEMPLE.x - 20, TEMPLE.z + 24, 1.4, 'ground'); addShard(-40, -346, 1.4, 'ground');
const quota = { meadow: 12, highlands: 10, marsh: 6, badlands: 9, peak: 8, crown: 3 };
for (const b in quota) {
  let high = Math.round(quota[b] * 0.3);
  scatter(b, quota[b], { space: 16, relief: 99, minH: b === 'marsh' ? 0.4 : 2, villagePad: 70 }, (p, i) => {
    if (high > 0) {
      // a "high" shard needs higher ground within 18 m to glide from
      const yOff = 4 + Math.floor(rng() * 5); const h = H(p.x, p.z); let reach = false;
      for (let k = 0; k < 12 && !reach; k++) for (const r of [8, 13, 18]) if (H(p.x + Math.sin(k * 0.52) * r, p.z + Math.cos(k * 0.52) * r) > h + yOff + 1.5) reach = true;
      if (!reach) return false;
      high--; addShard(p.x, p.z, yOff, 'glide'); return true;
    }
    if (relief(p.x, p.z, 3) > 6) return false;
    addShard(p.x, p.z, 1.4, 'ground'); return true;
  });
}

// ---- quest objects
const campBy = Object.fromEntries(camps.map((c) => [c.id, c])), wpBy = Object.fromEntries(waypoints.map((w) => [w.id, w]));
const questObjects = [
  { id: 'brolly_crate', kind: 'crate', name: 'Suspicious Crate', prompt: 'Search', x: R1(campBy.c_ridge_1.x - 4), z: R1(campBy.c_ridge_1.z + 3), model: 'brollyCrate', showWhen: { questActive: 'mq2', step: 2 }, requires: { campCleared: 'c_ridge_1' }, lockedText: 'The Gloomkin are still guarding it.' },
  { id: 'moth_crumb', kind: 'critter', name: 'Crumb the Lampmoth', prompt: 'Scoop up', x: -61, z: 284, yOff: 1.6, model: 'lampmoth', showWhen: { questActive: 'sq_moths' } },
  { id: 'moth_dumpling', kind: 'critter', name: 'Dumpling the Lampmoth', prompt: 'Scoop up', x: 21, z: 336, yOff: 1.6, model: 'lampmoth', showWhen: { questActive: 'sq_moths' } },
  { id: 'moth_flaps', kind: 'critter', name: 'Sir Flaps the Lampmoth', prompt: 'Scoop up', x: R1(wpBy.wl_village.x + 2.5), z: R1(wpBy.wl_village.z - 1.5), yOff: 1.6, model: 'lampmoth', showWhen: { questActive: 'sq_moths' } },
  { id: 'float_reeds', kind: 'pile', name: 'Heap of Shiny Things', prompt: 'Search', x: R1(campBy.c_fen_1.x + 4), z: R1(campBy.c_fen_1.z + 4), model: 'reedPile', showWhen: { questActive: 'sq_float', step: 1 } },
  { id: 'crown_gate', kind: 'gate', name: 'Crown Gate', prompt: 'Place the Sigils', x: TEMPLE.gate.x, z: TEMPLE.gate.z, model: 'crownGate', showWhen: { notFlag: 'crown_open' },
    requires: [{ questActive: 'mq6', stepMin: 1 }, { hasItem: ['crown_sigil_ember', 1] }, { hasItem: ['crown_sigil_frost', 1] }], lockedText: 'Two round hollows in the stone: one warm, one cold. Both are empty.' },
];

// ---- emit
const lines = (name, list) => 'export const ' + name + ' = [\n' + list.map((e) => '  ' + JSON.stringify(e).replace(/"([a-zA-Z_][a-zA-Z0-9_]*)":/g, '$1: ').replace(/,(?=[a-zA-Z_{\["\-0-9])/g, ', ') + ',').join('\n') + '\n];\n';
let out = '\n// -----------------------------------------------------------------------------\n// PLACEMENTS (generated by tools/gen-placements.mjs against the terrain in core.js; do not hand-edit)\n// -----------------------------------------------------------------------------\n';
out += '// Waylamps (teleport waypoints). start:true = lit in a new game.\n' + lines('WAYPOINTS', waypoints);
out += '// Resonance shrines. type: sequence | element | timetrial | trial (see CONTRACT quests.js). Reward chest id = "ch_" + shrine id.\n' + lines('SHRINES', shrines);
out += '// Enemy camps. spawns are placed inside radius r; respawn = play seconds after being cleared. Camp chest id = "ch_" + camp id.\n' + lines('CAMPS', camps);
out += '// Chests. lock: null | {camp} | {shrine} | {boss} = hidden/sealed until that is cleared/solved/defeated.\n' + lines('CHESTS', chests);
out += '// Hollow Shards. Float at max(ground, sea level) + yOff. kind is a hint: ground | glide | updraft | water.\n' + lines('SHARDS', shards);
out += '// Quest objects: interactables that exist only while showWhen holds; `requires` must hold to use them.\n' + lines('QUEST_OBJECTS', questObjects);
out += '// Scenic structures world.js builds (kind decides the model). Ground around each is flattened by core.js.\n' + lines('STRUCTURES', structures);
process.stdout.write(out);
console.error('waypoints', waypoints.length, 'shrines', shrines.length, 'camps', camps.length, 'chests', chests.length, 'shards', shards.length, 'structures', structures.length);
for (const id in NPCS) { const n = NPCS[id]; console.error('npc', id.padEnd(12), 'h', H(n.x, n.z).toFixed(1), core.biomeAt(n.x, n.z)); }
