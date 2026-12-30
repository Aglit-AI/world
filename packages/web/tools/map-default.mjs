// World: tools/map-default.mjs — make a shaped land the one every new world starts from (BUILD.md).
//   node tools/map-default.mjs <world-land.json>            check the file and say what is in it
//   node tools/map-default.mjs <world-land.json> --write    also make it the default (the old one is kept as default-map.prev.json)
//   node tools/map-default.mjs --restore                       bring the previous default back
// The file comes from More > Export as a file in the game. It is read as data only: size, kind, version, every height, surface and
// thing are checked against the same limits as the live game (src/buildings/construction/map.js), and what is written is the checked copy.
import { readFileSync, writeFileSync, renameSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createMap, BUILD_LIMIT } from '../src/buildings/construction/map.js';

const args = process.argv.slice(2), write = args.includes('--write'), restore = args.includes('--restore'), file = args.find((a) => !a.startsWith('--')), odd = args.find((a) => a.startsWith('--') && a !== '--write' && a !== '--restore');
const at = (name) => fileURLToPath(new URL('../src/buildings/construction/' + name, import.meta.url)), NOW = at('default-map.json'), PREV = at('default-map.prev.json');
const stop = (text) => { console.error(text); process.exit(1); };
const read = (path) => { let raw; try { if (statSync(path).size > BUILD_LIMIT.bytes) stop('Too large: a land file has at most ' + BUILD_LIMIT.bytes + ' bytes.'); raw = JSON.parse(readFileSync(path, 'utf8')); } catch (err) { stop('Cannot read that file as a land file: ' + err.message); } const map = createMap(), r = map.load(raw); if (!r.ok) stop('Refused: ' + r.dropped.join(', ') + '.'); return { map, dropped: r.dropped }; };
const tell = ({ map, dropped }) => {
  let ground = 0, water = 0, painted = 0, things = 0, open = 0;
  for (const t of map.every()) { for (const v of t.plot.mod) if (v !== 255) ground++; for (const v of t.plot.cell) { if (v & 0x80) water++; else if (v) painted++; } things += t.plot.items.length; if (t.n > 5) open++; }
  console.log('  ' + ground + ' m² of ground shaped, ' + water + ' m² of water, ' + painted + ' m² painted, ' + things + ' plants and things, ' + open + ' stretches of open land'); for (const d of dropped) console.log('  left out: ' + d);
};
const put = (path, map) => { writeFileSync(path + '.tmp', JSON.stringify(map.save()) + '\n'); renameSync(path + '.tmp', path); };

if (odd || (!file && !restore) || (file && restore)) stop('Use: node tools/map-default.mjs <land file> [--write]   or   node tools/map-default.mjs --restore');
if (restore) { if (!existsSync(PREV)) stop('There is no previous default to bring back.'); const was = read(PREV), now = existsSync(NOW) ? read(NOW) : null; put(NOW, was.map); if (now) put(PREV, now.map); console.log('The previous default is back:'); tell(was); }
else {
  const next = read(file); console.log('The file fits:'); tell(next);
  if (!write) console.log('Nothing was changed. Add --write to make it the default.');
  else { if (existsSync(NOW)) put(PREV, read(NOW).map); put(NOW, next.map); console.log('New worlds now start from this land. --restore brings the old one back. Commit src/buildings/construction/default-map.json to keep it.'); }
}
