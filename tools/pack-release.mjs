// Packs the files a hosted server needs into a new folder: the page, src/, assets/ and server/. No notes, tools or dotfiles.
//   node tools/pack-release.mjs OUT --origin https://host[:port] [--frame https://console.example]... [--preview] [--forwarded] [--version TEXT]
//                               [--environment production|dev] [--public] [--from FOLDER]
//   --forwarded: the proxy in front writes the player's address last in X-Forwarded-For, so limits count per player
//   --environment: which server this release is for; the secure Production installer refuses a release for another one
//   --public: this is the Production server that may be reached from the internet (see server/hosted.mjs)
//   --from: pack the game files in FOLDER (such as a git archive of one commit) instead of this checkout
import { cp, mkdir, readdir, writeFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exactOrigin } from '../server/hosted.mjs';

const [out, ...args] = process.argv.slice(2);
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const root = all('--from')[0] ? path.resolve(all('--from')[0]) : path.dirname(path.dirname(fileURLToPath(import.meta.url)));
if (!out || out.startsWith('--')) { console.error('Say where to put the release.'); process.exit(1); }
const origin = exactOrigin(all('--origin')[0]), frame = all('--frame').map(exactOrigin);
await mkdir(out);                                              // refuses a folder that already exists
const keep = (src) => { const b = path.basename(src); return !b.startsWith('.') && !b.startsWith('_') && b !== 'tools' && !/\.(md|log|map)$/.test(b) && b !== 'check.mjs'; };
for (const part of ['index.html', 'src', 'assets', 'server']) await cp(path.join(root, part), path.join(out, part), { recursive: true, filter: keep });
const environment = all('--environment')[0] || '';
if (environment && !/^[a-z]{2,16}$/.test(environment)) { console.error('Not an environment name.'); process.exit(1); }
await writeFile(path.join(out, 'server', 'hosted.json'), JSON.stringify({ origin, frame, preview: args.includes('--preview'), forwarded: args.includes('--forwarded'), version: all('--version')[0] || '', ...(environment ? { environment } : {}), public: args.includes('--public') }));
let files = 0, bytes = 0;
for (const e of await readdir(out, { recursive: true })) {
  const st = await lstat(path.join(out, e));
  if (st.isFile()) { files++; bytes += st.size; } else if (!st.isDirectory()) throw new Error('Only plain files may be packed: ' + e);
}
console.log(files + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB');
