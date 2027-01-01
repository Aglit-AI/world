import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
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
import { constants, cp, mkdir, readdir, readFile, writeFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { runtimeAssets } from './runtime-assets.mjs';
import { fileURLToPath } from 'node:url';
import { exactOrigin, loginOf, visitorOf } from '../../server/hosted.mjs';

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
// Dev retains earlier atlas revisions for open maps. Public tabs already
// have their own immutable client prefix, including the previous atlas.
const art = path.resolve(root, 'assets/art-index');
let activeArt;
const corrections = new Set();
if (settings.public && settings.environment === 'production' && !settings.preview) {
  const { folder, revision, recordPages = {} } = JSON.parse(await readFile(path.join(art, 'directory.json'), 'utf8'));
  if (!/^rev-[a-f0-9]{16}\/$/.test(folder) || folder !== 'rev-' + revision + '/') throw Error('Invalid atlas revision');
  activeArt = folder.slice(0, -1);
  for (const [page, id] of Object.entries(recordPages)) {
    if (!/^[0-9]+$/.test(page) || !/^[a-f0-9]{16}$/.test(id)) throw Error('Invalid atlas correction');
    const file = path.join(art, 'rev-' + id, 'p' + page + '.json');
    if (!(await lstat(file)).isFile()) throw Error('Missing atlas correction');
    corrections.add(file);
  }
  if (!(await lstat(path.join(art, activeArt))).isDirectory()) throw Error('Missing atlas revision');
}
const keep = (src) => {
  const b = path.basename(src);
  if (activeArt && path.dirname(path.resolve(src)) === art && /^rev-[a-f0-9]{16}$/.test(b)) return b === activeArt || [...corrections].some(file => path.dirname(file) === src);
  if (activeArt && path.dirname(path.dirname(src)) === art && /^rev-/.test(path.basename(path.dirname(src))) &&
      path.basename(path.dirname(src)) !== activeArt) return corrections.has(src);
  return !b.startsWith('.') && !b.startsWith('_') && !/\.env(?:\.|$)/i.test(b) && b !== 'tools' && !/\.(md|log|map)$/.test(b) && b !== 'check.mjs'; };
for (const part of ['index.html', 'src', 'assets', 'server']) {
  const src = path.join(root, part === 'server' ? '../server' : part);
  const dest = path.resolve(out, part);
  if (part === 'assets' && process.platform === 'darwin' && process.env.WORLD_SHIP_CLONE === '1') {
    // Use native APFS cloning on the verified asset tree, then apply the same exclusions.
    execFileSync('/bin/cp', ['-cR', src, dest]);
    async function filterTree(rel) {
      for (const entry of await readdir(path.join(dest, rel), { withFileTypes: true })) {
        const name = path.join(rel, entry.name);
        if (!keep(path.join(src, name))) await rm(path.join(dest, name), { recursive: true });
        else if (entry.isDirectory()) await filterTree(name);
        else if (!entry.isFile()) throw Error('Unexpected asset: ' + name);
      }
    }
    await filterTree('');
  } else await cp(src, dest, { recursive: true, filter: keep, mode: constants.COPYFILE_FICLONE });
}
if (settings.public && settings.environment === 'production' && !settings.preview) {
  const catalog = await runtimeAssets(out);
  settings.clientPrefix = (await clientAssets(out)).prefix;
  const page = path.join(out, 'index.html');
  let html = await readFile(page, 'utf8');
  for (const name of ['world/world.json','world/world.bin']) {
    const before = 'href="assets/anime/' + name + '"';
    if (!html.includes(before)) throw Error('Missing scenery preload ' + name);
    html = html.replace(before, 'href="assets/anime/' + catalog[name][0] + '"');
  }
  await writeFile(page, stampPage(html, settings.clientPrefix));
}
// The server imports shared .js modules, including translations with top-level await.
// Keep Node's module type explicit outside the public src and assets directories.
await writeFile(path.join(out, 'package.json'), JSON.stringify({ type: 'module', imports: { '#game/*': './src/*' } }));
await writeFile(path.join(out, 'server', 'hosted.json'), JSON.stringify(settings));
let files = 0, bytes = 0;
for (const e of await readdir(out, { recursive: true })) {
  const st = await lstat(path.join(out, e));
  if (st.isFile()) { files++; bytes += st.size; } else if (!st.isDirectory()) throw new Error('Only plain files may be packed: ' + e);
}
console.log(files + ' files, ' + (bytes / 1048576).toFixed(1) + ' MB');
