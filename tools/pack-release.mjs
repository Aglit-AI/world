// Packs the files a hosted server needs into a new folder: the page, src/, assets/ and server/. No notes, tools or dotfiles.
//   node tools/pack-release.mjs OUT --origin https://host[:port] [--frame https://console.example]... [--preview] [--forwarded] [--version TEXT]
//                               [--environment production|dev] [--public] [--login https://login.example] [--edge-key-hash HEX] [--from FOLDER]
//   --forwarded: the proxy in front writes the player's address last in X-Forwarded-For, so limits count per player
//   --environment: which server this release is for; the secure Production installer refuses a release for another one
//   --public: this is the Production server that may be reached from the internet (see server/hosted.mjs)
//   --login: the Aglit login service's exact origin; turns Production sign-in on (server/auth.mjs). Left out, there is no sign-in
//   --edge-key-hash: the SHA-256 (64 hex digits) of the key our own public proxy sends; with it the server believes the visitor address
//     that proxy passes on (server/hosted.mjs visitorOf). Only the hash is packed, never the key
//   --from: pack the game files in FOLDER (such as a git archive of one commit) instead of this checkout
import { clientAssets, stampPage } from './client-assets.mjs';
import { cp, mkdir, readdir, readFile, writeFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { exactOrigin, loginOf, visitorOf } from '../server/hosted.mjs';

const [out, ...args] = process.argv.slice(2);
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const root = all('--from')[0] ? path.resolve(all('--from')[0]) : path.dirname(path.dirname(fileURLToPath(import.meta.url)));
if (!out || out.startsWith('--')) { console.error('Say where to put the release.'); process.exit(1); }
const origin = exactOrigin(all('--origin')[0]), frame = all('--frame').map(exactOrigin);
const environment = all('--environment')[0] || '';
if (environment && !/^[a-z]{2,16}$/.test(environment)) { console.error('Not an environment name.'); process.exit(1); }
const settings = { origin, frame, preview: args.includes('--preview'), forwarded: args.includes('--forwarded'), version: all('--version')[0] || '', ...(environment ? { environment } : {}), public: args.includes('--public'),
  ...(args.includes('--login') ? { login: all('--login')[0] || '' } : {}), ...(args.includes('--edge-key-hash') ? { edgeKeyHash: all('--edge-key-hash')[0] || '' } : {}) };
try { visitorOf(settings); } catch { console.error('--edge-key-hash needs --forwarded and the SHA-256 of the key: 64 hex digits in lower case.'); process.exit(1); }
loginOf(settings, 'given when it runs');                        // the same test as at the start: settings that do not fit are not packed
await mkdir(out);                                              // refuses a folder that already exists
const keep = (src) => { const b = path.basename(src); return !b.startsWith('.') && !b.startsWith('_') && !/\.env(?:\.|$)/i.test(b) && b !== 'tools' && !/\.(md|log|map)$/.test(b) && b !== 'check.mjs'; };
for (const part of ['index.html', 'src', 'assets', 'server']) await cp(path.join(root, part), path.join(out, part), { recursive: true, filter: keep });
if (settings.public && settings.environment === 'production' && !settings.preview) {
  // The static CDN leaves binary files uncompressed. Keep the originals for
  // older browsers and fingerprint the smaller representations with the rest.
  const sizes = {};
  for (const name of ['world/world.bin', 'moves.bin', 'tock.vrm', 'maren.vrm', 'niv.vrm', 'sorrel.vrm']) {
    const file = path.join(out, 'assets/anime', name);
    if (!(await lstat(file)).isFile()) throw Error('Unexpected model path: ' + name);
    const model = await readFile(file);
    const packed = gzipSync(model, { level: 6 });
    if (!gunzipSync(packed).equals(model)) throw Error('Model compression failed: ' + name);
    await writeFile(file + '.gz.bin', packed, { flag: 'wx' });
    sizes[path.basename(name)] = model.length;
  }
  settings.clientPrefix = (await clientAssets(out)).prefix;
  const page = path.join(out, 'index.html');
  const html = (await readFile(page, 'utf8'))
    .replace('<html lang="en">', '<html lang="en" data-model-bytes=\'' + JSON.stringify(sizes) + '\'>')
    .replace('href="assets/anime/world/world.bin"', 'href="assets/anime/world/world.bin.gz.bin"');
  if (!html.includes('data-model-bytes=') || !html.includes('world.bin.gz.bin')) throw Error('Missing packed scenery preload');
  await writeFile(page, stampPage(html, settings.clientPrefix));
}
await writeFile(path.join(out, 'server', 'hosted.json'), JSON.stringify(settings));
let files = 0, bytes = 0;
for (const e of await readdir(out, { recursive: true })) {
  const st = await lstat(path.join(out, e));
  if (st.isFile()) { files++; bytes += st.size; } else if (!st.isDirectory()) throw new Error('Only plain files may be packed: ' + e);
}
console.log(files + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB');
