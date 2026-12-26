// Translator inventory. Reads the same data and published index as World,
// without rendering, mutating source data or contacting a translation service.
import { readFile } from 'node:fs/promises';
import { artworks } from '../src/berkeley/publicArt.js';
import { FISH, WATERS } from '../src/fishing/fish.js';
import { QUESTS, COMMISSIONS } from '../src/data.js';

const lang = process.argv[2] || 'es';
if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(lang)) throw Error('Expected a catalog language tag');
const {default: messages} = await import('../src/locales/' + lang + '.js');
const counts = new Map(), missing = [];
function field(group, key, source, translated = messages[key]) {
  const count = counts.get(group) || {translated:0, fields:0};
  counts.set(group, count);
  count.fields++;
  if (typeof translated === 'string' && translated.trim()) count.translated++;
  else missing.push({group, key, source});
}
for (const fish of FISH) {
  for (const key of ['name','note']) field('fish', 'fish.' + fish.id + '.' + key, fish[key]);
}
for (const [id, water] of Object.entries(WATERS)) field('water', 'water.' + id + '.name', water.name);
for (const [id, record] of Object.entries(artworks)) {
  for (const key of ['hint','fact']) field('art', 'art.' + id + '.' + key, record[key]);
}
for (const [id, quest] of Object.entries(QUESTS)) {
  field('quests', 'quest.' + id + '.name', quest.name);
  field('quests', 'quest.' + id + '.desc', quest.summary);
  quest.steps.forEach(({text}, i) => field('quests', 'quest.' + id + '.step.' + i, text));
}
for (const task of COMMISSIONS.pool) {
  for (const key of ['name','text']) field('commissions', 'commission.' + task.id + '.' + key, task[key]);
}

async function json(path) {
  try { return JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
const index = 'assets/art-index/';
const directory = await json(index + 'directory.json');
if (!directory) console.error('Regional index absent. Regional text was not counted.');
else {
  const packs = new Map();
  for (let i = 0; i < Math.ceil(directory.total / directory.chunk); i++) {
    const rows = await json(index + (directory.folder || '') + 'p' + i + '.json');
    if (!rows) throw Error('Missing published art page ' + i);
    for (const [id, work] of rows) {
      const path = 'src/locales/' + lang + '/art/' + work.model + '.json';
      if (!packs.has(path)) packs.set(path, await json(path) || {});
      for (const key of ['hint','fact']) {
        field('regional', path + '#' + id + '.' + key, work[key], packs.get(path)[id]?.[key] || null);
      }
    }
  }
}
console.log(JSON.stringify({lang, groups:Object.fromEntries(counts), missing}, null, 2));
