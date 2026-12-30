// Systems content check. Run: node tools/validate-systems.mjs [path to systems/data.js]   (exit code 1 on any error)
import * as D from '../src/worlds/dwamptopia/content/data.js';
import * as core from '../src/core.js';
import { pathToFileURL } from 'node:url';
const S = await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : '../src/mechanics/systems/data.js');
const errs = [], warn = [], E = (m) => errs.push(m), W = (m) => warn.push(m);
const HEX = /^#[0-9a-f]{6}$/i;
const icons = new Set('ore ingot core crown dust scroll board plate pot wheat gem lamp gear hand arrow bag quest loom anvil'.split(' '));

// what the other systems/index.js registration does, done here on the live data tables
const baseNodes = {};
for (const id in S.SYS_ITEMS) if (D.ITEMS[id]) E('item id clash ' + id);
for (const id in S.SYS_NPCS) if (D.NPCS[id]) E('npc id clash ' + id);
for (const id in S.SYS_DIALOGUES) if (D.DIALOGUES[id]) E('dialogue id clash ' + id);
for (const id in S.SYS_QUESTS) if (D.QUESTS[id]) E('quest id clash ' + id);
Object.assign(D.ITEMS, S.SYS_ITEMS); Object.assign(D.NPCS, S.SYS_NPCS); Object.assign(D.DIALOGUES, S.SYS_DIALOGUES); Object.assign(D.QUESTS, S.SYS_QUESTS);
D.QUEST_ORDER.push(...S.SYS_QUEST_ORDER); D.GATHER.push(...S.SYS_GATHER);
for (const q of S.QUARRIES) D.TERRAIN_ZONES.push({ type: 'flat', id: q.id, x: q.x, z: q.z, r: q.r, fall: q.fall, h: q.h });
const t0 = performance.now(); core.buildTerrain(); const nodes = core.gatherNodes(); const ms = performance.now() - t0;
const H = core.heightAt;

// ids
const idOf = (tbl, name) => { for (const k in tbl) { if (tbl[k].id !== k) E(name + ' id mismatch ' + k); if (!tbl[k].name) E(name + ' no name ' + k); if (!tbl[k].desc && !tbl[k].text) E(name + ' no text ' + k); } };
idOf(S.SYS_ITEMS, 'item'); idOf(S.BLOCKS, 'block'); idOf(S.SIGNALS, 'signal'); idOf(S.PARTS, 'part'); idOf(S.TOOLS, 'tool'); idOf(S.UPGRADES, 'upgrade'); idOf(S.PATTERNS, 'pattern');
const all = [...Object.keys(S.BLOCKS), ...Object.keys(S.SIGNALS), ...Object.keys(S.PARTS)];
if (new Set(all).size !== all.length) E('stock id used twice');
for (const id of all) if (D.ITEMS[id]) E('stock id clashes with item ' + id);
const names = new Map(); for (const t of [D.ITEMS, S.STOCKABLE, S.TOOLS, S.UPGRADES]) for (const k in t) { const n = t[k].name; if (names.has(n)) W('name used twice: ' + n); names.set(n, k); }
const costOk = (w, cost) => { if (!cost.length) E(w + ' free'); for (const [i, n] of cost) { if (!D.ITEMS[i]) E(w + ' unknown material ' + i); if (!(n > 0)) E(w + ' count'); } };
const flags = new Set(S.FLAGS);
for (const id in S.SYS_ITEMS) if (!icons.has(S.SYS_ITEMS[id].icon)) E('icon ' + id);
for (const id in S.SYS_RECIPES) { const r = S.SYS_RECIPES[id]; if (!S.STOCKABLE[r.out[0]]) E('recipe out ' + id); costOk('recipe ' + id, r.cost); if (r.needs && !flags.has(r.needs)) E('recipe flag ' + id); if (!S.BENCH_TABS.some((t) => t.id === r.tab)) E('recipe tab ' + id); const want = S.BLOCKS[id] ? 'build' : S.SIGNALS[id] ? 'signal' : 'machine'; if (r.tab !== want) E('recipe tab wrong ' + id); }
for (const id of all) if (!S.SYS_RECIPES[id] && !(S.BLOCKS[id] && S.BLOCKS[id].group === 'natural')) E('no recipe for ' + id);
for (const id in S.UPGRADES) { const u = S.UPGRADES[id]; if (!S.TOOLS[u.tool]) E('upgrade tool ' + id); u.levels.forEach((l) => { costOk('upgrade ' + id, l.cost); for (const k in l.set) if (k !== 'digMul' && S.TOOLS[u.tool].base[k] === undefined) E('upgrade sets unknown ' + id + '.' + k); }); }
for (const id in S.TOOLS) if (S.TOOLS[id].needs && !flags.has(S.TOOLS[id].needs)) E('tool flag ' + id);
// blocks and signals
for (const id in S.PLACEABLE) { const b = S.PLACEABLE[id]; for (const k of ['base', 'shade', 'accent']) if (!HEX.test(b.look[k])) E('colour ' + id + ' ' + k); if (!['full', 'half', 'ramp', 'post', 'thin', 'door', 'none'].includes(b.solid)) E('solid ' + id); if (b.gives && !D.ITEMS[b.gives[0]]) E('gives ' + id); if (b.grows) for (const g in b.grows) if (!D.ITEMS[g]) E('grows ' + g); if (b.status && !D.STATUSES[b.status]) E('status ' + id);
  if (b.group === 'signal') { for (const f of [...b.inp, ...b.out]) if (!'FBLRUD*'.includes(f)) E('face ' + id); for (const p of b.params) if (p.names && p.names.length !== p.values.length) E('param names ' + id); if (b.role !== 'source' && !b.inp.length && !b.out.length) E('dead signal ' + id); } }
for (const g of S.SYS_GATHER) { if (!D.ITEMS[g.item]) E('gather item ' + g.item); if (!S.GATHER_LOOKS[g.model] || !S.GATHER_PROMPTS[g.model]) E('gather model ' + g.model); if (!D.BIOMES[g.biome]) E('gather biome ' + g.biome); }
const base = D.GATHER.length - S.SYS_GATHER.length;
S.SYS_GATHER.forEach((g, i) => { const n = nodes.filter((o) => o.id.startsWith('g' + (base + i) + '_')).length; if (n < g.count * 0.6) W(`gather ${g.item}/${g.biome}: only ${n} of ${g.count} fit`); });
// every craftable material can be found
const found = new Set([...D.GATHER.map((g) => g.item), ...Object.values(S.BLOCKS).filter((b) => b.gives).map((b) => b.gives[0])]);
for (const t of Object.values({ ...D.ENEMIES, ...D.BOSSES })) for (const d of t.drops) found.add(d.id); for (const s of Object.values(D.SHOPS)) for (const i of s.stock) found.add(i.item);
for (const r of [...Object.values(S.SYS_RECIPES), ...Object.values(S.UPGRADES).flatMap((u) => u.levels)]) for (const [i] of r.cost) if (!found.has(i)) W('material with no known source: ' + i);
// parts + patterns
const ext = (p, yaw, pitch) => { let e = p.shape === 'box' ? p.size.slice() : p.size.axis === 'x' ? [p.size.len, p.size.r * 2, p.size.r * 2] : p.size.axis === 'y' ? [p.size.r * 2, p.size.len, p.size.r * 2] : [p.size.r * 2, p.size.r * 2, p.size.len]; if (Math.abs(Math.sin(pitch || 0)) > 0.7) e = [e[0], e[2], e[1]]; if (Math.abs(Math.sin(yaw || 0)) > 0.7) e = [e[2], e[1], e[0]]; return e; };
for (const id in S.PARTS) { const p = S.PARTS[id]; if (p.kind !== 'rope' && (!(p.mass > 0) || !p.snaps.length)) E('part ' + id); if (p.element && !D.ELEMENTS[p.element]) E('part element ' + id); for (const c of p.colors) if (!HEX.test(c)) E('part colour ' + id); for (const s of p.snaps) if (s.length !== 6 || s.some((n) => !Number.isFinite(n))) E('snap ' + id); }
for (const id in S.PATTERNS) { const pt = S.PATTERNS[id], b = pt.parts.map((q) => { const p = S.PARTS[q[0]]; if (!p) { E('pattern part ' + id + ' ' + q[0]); return null; } const e = ext(p, q[4], q[5]); return { lo: [q[1] - e[0] / 2, q[2] - e[1] / 2, q[3] - e[2] / 2], hi: [q[1] + e[0] / 2, q[2] + e[1] / 2, q[3] + e[2] / 2] }; });
  const seen = new Set([0]); for (const [i, j] of pt.joins) { let gap = -9; for (let k = 0; k < 3; k++) gap = Math.max(gap, Math.max(b[i].lo[k], b[j].lo[k]) - Math.min(b[i].hi[k], b[j].hi[k])); if (gap > 0.02) E(`pattern ${id}: parts ${i},${j} are ${gap.toFixed(2)} apart`); seen.add(i); seen.add(j); }
  if (seen.size !== pt.parts.length) E('pattern ' + id + ' has a loose part'); if (Math.min(...b.map((q) => q.lo[1])) < -0.011) E('pattern below ground ' + id);
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { let g = -9; for (let k = 0; k < 3; k++) g = Math.max(g, Math.max(b[i].lo[k], b[j].lo[k]) - Math.min(b[i].hi[k], b[j].hi[k])); if (g < -0.02) E(`pattern ${id}: parts ${i} and ${j} overlap by ${(-g).toFixed(2)}`); }
  if (pt.parts.length > S.LIMITS.partsPerRig || pt.joins.length > S.TOOLS.shuttle.base.joins) E('pattern too big ' + id); }
// quarries
for (const q of S.QUARRIES) { if (q.x % 3 || q.z % 3 || q.half % 3) E('quarry not on the 3 m grid ' + q.id); if (q.r < q.half * Math.SQRT2) E('quarry corner outside its flat ' + q.id); if (q.h - q.depth < 2) E('quarry floor under water ' + q.id); if (q.strata.reduce((a, s) => a + s[1], 0) !== q.depth) E('quarry strata do not add up ' + q.id); for (const s of [...q.strata.map((a) => a[0]), ...q.seams.map((a) => a.cell)]) if (!S.BLOCKS[s] || S.BLOCKS[s].group !== 'natural') E('quarry cell ' + q.id + ' ' + s); if (q.strata.at(-1)[0] !== 'heelstone') E('quarry has no floor ' + q.id);
  for (let x = q.x - 9; x <= q.x + 9; x += 3) for (let z = q.z - 9; z <= q.z + 9; z += 3) if (Math.abs(H(x, z) - q.h) > 0.01) E(`quarry ${q.id} not flat at ${x},${z}: ${H(x, z)}`);
  let sl = 0; for (let a = 0; a < 24; a++) for (const r of [16, 20, 24]) sl = Math.max(sl, core.slopeAt(q.x + Math.sin(a * 0.2618) * r, q.z + Math.cos(a * 0.2618) * r)); let near = 1e9, who = ''; for (const o of core.reservedZones()) { if (o.id === q.id) continue; const d = Math.hypot(o.x - q.x, o.z - q.z) - o.r - q.r - q.fall; if (d < near) { near = d; who = o.id; } } if (near < 0) E('quarry ' + q.id + ' touches ' + who); let ways = 0; for (let a = 0; a < 24; a++) { let ok = true; for (let r = 13; r <= 30; r++) if (core.slopeAt(q.x + Math.sin(a * 0.2618) * r, q.z + Math.cos(a * 0.2618) * r) > 0.7) ok = false; if (ok) ways++; } if (ways < 4) E('quarry hard to reach ' + q.id); console.log(`  ${q.id}: ${core.biomeAt(q.x, q.z)}, steepest apron ${sl.toFixed(2)} rad, open approaches ${ways}/24, clear of ${who} by ${near.toFixed(0)} m`); }
// yard
const Y = S.YARD, used = new Map(), key = (x, y, z) => x + ',' + y + ',' + z, inY = (x, z) => x >= Y.rect.x0 && x <= Y.rect.x1 && z >= Y.rect.z0 && z <= Y.rect.z1;
const put = (x, y, z, id, w) => { if (!S.PLACEABLE[id]) E(w + ' unknown ' + id); if (!inY(x, z) || !inY(x + 1, z + 1)) E(w + ' outside the yard ' + key(x, y, z)); const n = S.PLACEABLE[id] && S.PLACEABLE[id].tall || 1; for (let i = 0; i < n; i++) { const k = key(x, y + i, z); if (used.has(k)) E(w + ' overlap at ' + k + ' ' + id + ' / ' + used.get(k)); used.set(k, id); } };
for (const f of Y.fixtures) { put(f[0], f[1], f[2], f[3], 'fixture'); if (f[5]) for (const k in f[5]) if (!S.SIGNALS[f[3]].params.some((p) => p.key === k && p.values[f[5][k]] !== undefined)) E('fixture param'); }
for (const g in Y.ghosts) for (const f of Y.ghosts[g]) { put(f[0], f[1], f[2], f[3], 'ghost ' + g); for (const n of Y.noBuild) if (f[0] >= n[0] && f[0] < n[2] && f[2] >= n[1] && f[2] < n[3]) E('ghost in noBuild'); }
for (let x = Y.rect.x0; x <= Y.rect.x1; x++) for (let z = Y.rect.z0; z <= Y.rect.z1; z++) if (Math.abs(H(x, z) - Y.y) > 0.01) E('yard not flat ' + x + ',' + z);
for (const b of Y.bodies) { const p = S.PARTS[b[0]]; if (!p) { E('yard body ' + b[0]); continue; } const e = ext(p, b[4]); for (let x = Math.floor(b[1] - e[0] / 2 + 0.01); x <= Math.floor(b[1] + e[0] / 2 - 0.01); x++) for (let z = Math.floor(b[3] - e[2] / 2 + 0.01); z <= Math.floor(b[3] + e[2] / 2 - 0.01); z++) if (used.has(key(x, 10, z)) && S.PLACEABLE[used.get(key(x, 10, z))].solid !== 'none') E(`yard body ${b[0]} inside ${used.get(key(x, 10, z))} at ${x},${z}`); }
for (const p of [Y.npc, Y.sparring, Y.tidy, Y.shuttleAt]) if (used.has(key(Math.floor(p.x), 10, Math.floor(p.z)))) E('yard spot blocked ' + JSON.stringify(p));
for (const h of Y.heaps) { if (!D.ITEMS[h.item] || !S.GATHER_LOOKS[h.model]) E('heap ' + h.id); }
for (const f in Y.gifts) { if (!flags.has(f)) E('gift flag ' + f); for (const [i] of Y.gifts[f]) if (!S.STOCKABLE[i]) E('gift ' + i); }
{ const m = {}; for (const f of Y.ghosts.loft) m[f[3]] = (m[f[3]] || 0) + 1; let wood = 0; for (const k in m) { const r = S.SYS_RECIPES[k]; wood += Math.ceil(m[k] / r.out[1]) * r.cost[0][1]; } const heap = Y.heaps.find((h) => h.item === 'lampwood').n; if (wood > heap) E(`loft stairs need ${wood} lampwood, heap has ${heap}`); }
if (S.PARTS.caskdrum.mass < S.SIGNALS.footstone.params[0].values[1] || S.LIMITS.heroLoad >= S.SIGNALS.footstone.params[0].values[1]) E('the drum lesson can be skipped or not solved');
// npc, dialogue, quest, tutorial
const spk = (s) => D.NPCS[s] || D.HEROES[s] || D.SPEAKERS[s];
const setFlags = new Set(['sys_craft', 'sys_loft', 'sys_door', 'sys_shuttle', 'sys_cart', 'sys_plate', 'sys_ride', 'sys_parry', 'sys_reprise']);   // set by code
for (const id in S.SYS_DIALOGUES) { const d = S.SYS_DIALOGUES[id]; for (const [s, t] of d.lines) { if (!spk(s)) E('speaker ' + id); if (!t || t.length > 330) E('line length ' + id); } for (const a of [...(d.actions || []), ...(d.choices || []).flatMap((c) => c.actions || [])]) { if (a[0] === 'flag') { if (!flags.has(a[1])) E('dialogue flag ' + a[1]); setFlags.add(a[1]); } else if (a[0] === 'startQuest') { if (!D.QUESTS[a[1]]) E('dialogue quest'); } else E('dialogue action ' + a[0]); } }
for (const f of flags) if (!setFlags.has(f)) E('flag nobody sets ' + f);
for (const id in S.SYS_NPCS) for (const t of S.SYS_NPCS[id].talk) if (!D.DIALOGUES[t.dialogue]) E('npc dialogue ' + t.dialogue);
for (const id in S.SYS_QUESTS) { const q = S.SYS_QUESTS[id]; if (!D.NPCS[q.giver] || !D.DIALOGUES[q.offer]) E('quest head ' + id); for (const s of q.steps) { if (s.say && !D.DIALOGUES[s.say]) E('quest say ' + s.say); for (const o of s.objectives) { if (o.type === 'flag') { if (!flags.has(o.flag) || !o.label) E('quest flag ' + o.flag); } else if (o.type === 'talk') { if (!D.NPCS[o.npc] || !D.DIALOGUES[o.dialogue]) E('quest talk'); } else if (o.type === 'collect') { if (!D.ITEMS[o.item]) E('quest item'); } else E('quest objective ' + o.type); } } for (const [r] of q.rewards.items) if (!D.ITEMS[r]) E('quest reward ' + r); }
let at = -1; for (const t of S.TUTORIAL) { if (t.at <= at || t.at >= 10) E('tutorial order ' + t.id); at = t.at; for (const k of t.keys) if (!S.BINDINGS[k]) E('tutorial key ' + t.id + ' ' + k); const d = t.done; if (d.flag ? !flags.has(d.flag) : d.item ? !D.ITEMS[d.item[0]] : !D.QUESTS[d.quest]) E('tutorial done ' + t.id); if (!['index', 'blocks', 'machines', 'defence', 'score'].includes(t.owner)) E('tutorial owner ' + t.id); }
// attack strings
const foes = { ...D.ENEMIES, ...D.BOSSES };
const seenS = new Set();
for (const s of S.STRINGS) { if (seenS.has(s.id)) E('string twice ' + s.id); seenS.add(s.id); let first = true; for (const f of s.foes) { if (!foes[f]) { E('string foe ' + s.id + ' ' + f); continue; } for (const b of s.beats) { const a = foes[f].attacks.find((x) => x.id === b.a); if (!a) E(`string ${s.id}: ${f} has no attack ${b.a}`); else if (!b.feint && S.DEFENCE.answers[a.kind] !== 'parry') E('string beat not parryable ' + s.id); } if (foes[f].phases && !foes[f].phases.some((p) => s.beats.every((b) => p.attacks.includes(b.a)))) E('string never fits one phase ' + s.id); }
  for (const b of s.beats) { if (b.w < (first ? 0.45 : b.feint ? 0.35 : 0.36) && !(first && b.feint)) E(`string ${s.id}: beat too short ${b.w}`); if (!['quick', 'steady', 'held', 'false'].includes(b.tell)) E('tell'); if (!!b.feint !== (b.tell === 'false')) E('feint tell ' + s.id); first = false; } if (s.beats.at(-1).feint) E('string ends in a feint ' + s.id); if (s.opener !== s.beats[0].a) E('opener'); }
for (const k of new Set(Object.values(foes).flatMap((f) => f.attacks.map((a) => a.kind)))) if (S.DEFENCE.answers[k] === undefined) E('no answer for attack kind ' + k);
for (const id in S.HUNT_RHYTHMS) { const b = S.HUNT_RHYTHMS[id].beats; if (b.at(-1) < 0 || b[0] < 0.45) E('hunt rhythm ' + id); }
if (!S.ASSIST[S.DEFENCE.assistDefault]) E('assist default');
// score
if (S.THEME.bars.length !== 16 || S.THEME.chords.length !== 16) E('theme length'); S.THEME.bars.forEach((b, i) => { const n = b.reduce((a, x) => a + x[1], 0); if (Math.abs(n - 3) > 1e-9) E('theme bar ' + (i + 1) + ' has ' + n + ' beats'); for (const [m] of b) if (m < 60 || m > 88) E('theme range'); });
for (const b in D.BIOMES) if (!S.SCORE_CUES[S.CUE_FOR.biome[b]]) E('cue for biome ' + b); for (const k in S.CUE_FOR) if (k !== 'biome' && !S.SCORE_CUES[S.CUE_FOR[k]]) E('cue for ' + k);
// input: no key or pad button used twice in the same context, none taken by src/mechanics/controls/input.js except where `takes` says so
const taken = new Set('KeyW KeyA KeyS KeyD KeyE KeyQ Space ShiftLeft ShiftRight KeyF KeyT Enter KeyM KeyC KeyB KeyJ KeyG KeyP Escape Digit1 Digit2 Digit3 Digit4'.split(' '));
for (const id in S.BINDINGS) { const b = S.BINDINGS[id]; if (b.key && taken.has(b.key)) E('key clash ' + id); if (b.key === 'KeyX' && !(b.takes || []).includes('drop')) E('KeyX must take drop'); }
const ctxs = { hands: ['parry', 'belt'], tool: ['belt', 'primary', 'secondary', 'turn', 'cycle', 'shake'] }; for (const c in ctxs) for (const f of ['key', 'pad', 'mouse']) { const v = ctxs[c].map((i) => S.BINDINGS[i][f]).filter((x) => x !== null); if (new Set(v).size !== v.length) E('binding used twice in ' + c + ' ' + f); }
JSON.parse(JSON.stringify(S.freshSave()));

console.log(`terrain + ${nodes.length} gather nodes in ${ms.toFixed(0)} ms (${nodes.length - nodes.filter((n) => +n.id.slice(1).split('_')[0] < base).length} new)`);
console.log(`blocks ${Object.keys(S.BLOCKS).length}, signals ${Object.keys(S.SIGNALS).length}, parts ${Object.keys(S.PARTS).length}, recipes ${Object.keys(S.SYS_RECIPES).length}, patterns ${Object.keys(S.PATTERNS).length}, strings ${S.STRINGS.length}, tutorial ${S.TUTORIAL.length}`);
for (const w of warn) console.log('warn  ' + w); for (const e of errs) console.log('ERROR ' + e);
console.log(errs.length ? errs.length + ' errors' : 'OK'); process.exit(errs.length ? 1 : 0);
