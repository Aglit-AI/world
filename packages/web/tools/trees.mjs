// Where every tree of the island stands, for the server and for felling (WOOD.md). Runs the very lines of src/worlds/dwamptopia/geography/world.js that scatter the plants, without drawing.
//   node tools/trees.mjs            compares src/worlds/dwamptopia/settlements/wood/trees.js with the island
//   node tools/trees.mjs --write    writes it anew. Run it after moving people, chests, roads or trees.
import { readFileSync, writeFileSync } from 'node:fs';
import * as core from '../src/core.js';
import * as data from '../src/worlds/dwamptopia/content/data.js';
import * as town from '../src/worlds/dwamptopia/geography/lanternrest.js';
import * as yards from '../src/worlds/dwamptopia/adventure/hours/yards.js';
import { LIBRARY } from '../src/worlds/dwamptopia/settlements/rachel/who.js';
import { KINDS } from '../src/worlds/dwamptopia/settlements/wood/rules.js';

const FILE = new URL('../src/worlds/dwamptopia/settlements/wood/trees.js', import.meta.url), src = readFileSync(new URL('../src/worlds/dwamptopia/geography/world.js', import.meta.url), 'utf8').split('\n');
/** The lines from the one that starts with `head` to the next closing line. */
const cut = (head, end) => { const a = src.findIndex((l) => l.startsWith(head)); if (a < 0) throw new Error('src/worlds/dwamptopia/geography/world.js has no "' + head + '" any more'); let b = a; while (!end.test(src[b])) b++; return src.slice(a, b + 1).join('\n'); };
export function trees() {
  core.buildTerrain();
  const names = { ...data, ...core, ...town, LIBRARY, YARDS: yards.YARDS, YARD: yards.HALF, inYard: yards.inYard, THREE: { DoubleSide: 2 }, stage: { kitReady: () => true }, addStaticCircle() {}, addStaticBox() {} };
  const code = ['const HALF = WORLD.half, SIZE = WORLD.size; let roadSeg = null;', cut('const ROADS = ', /^\];/), cut('function buildRoads', /^}/), cut('function roadDist', /^}/), cut('const keepList', /;/), cut('function buildKeepList', /^}/), cut('function keepClear', /^}/),
    cut('const VEG = {', /^};/), cut('const VEG_REGIONS', /;/), cut('const DECOR_BOOST', /;/), cut('const ROCKY', /;/), cut('function scatterVegetation', /^}/), cut('function villagePlants', /^}/), 'buildRoads(); buildKeepList(); return scatterVegetation();'].join('\n');
  const keys = Object.keys(names).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== 'default' && !new RegExp('^(const|let|function) ' + k.replace('$', '\\$') + '\\b', 'm').test(code) && !['HALF', 'SIZE'].includes(k));
  const at = new Function(...keys, code)(...keys.map((k) => names[k])), cm = (v) => Math.round(v * 100) / 100, V = data.VILLAGE, kept = new Set(town.TREES.map((t) => cm(t[1]) + ',' + cm(t[2]))), rows = [];
  for (const [key, a] of at) { const k = KINDS.indexOf(key.split('|')[2]); if (k >= 0) for (let i = 0; i < a.length; i += 6) { const x = cm(a[i]), z = cm(a[i + 2]); rows.push([x, z, k, cm(a[i + 3]), ...(kept.has(x + ',' + z) || Math.hypot(x - V.x, z - V.z) < 58 ? [1] : [])]); } }
  return rows.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const rows = trees(), n = {}; for (const r of rows) n[KINDS[r[2]]] = (n[KINDS[r[2]]] || 0) + 1; console.log(rows.length + ' trees', JSON.stringify(n), rows.filter((r) => r[4]).length + ' of them stay');
  if (process.argv.includes('--write')) { const l = []; for (let i = 0; i < rows.length; i += 8) l.push(rows.slice(i, i + 8).map((r) => JSON.stringify(r)).join(',') + ','); writeFileSync(FILE, '// Written by tools/trees.mjs: [x, z, kind (KINDS in rules.js), size, 1 = never felled]. Do not edit by hand.\nexport const TREES = [\n' + l.join('\n') + '\n];\n'); console.log('written'); }
  else { const { TREES } = await import(FILE), was = new Set(TREES.map((r) => r[0] + ',' + r[1])), now = new Set(rows.map((r) => r[0] + ',' + r[1])); const gone = [...was].filter((k) => !now.has(k)).length, more = [...now].filter((k) => !was.has(k)).length; console.log(gone || more ? gone + ' rows have no tree, ' + more + ' trees have no row: run it with --write' : 'src/worlds/dwamptopia/settlements/wood/trees.js is up to date'); process.exitCode = gone + more > rows.length / 20 ? 1 : 0; }
}
