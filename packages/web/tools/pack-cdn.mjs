// node tools/pack-cdn.mjs NEW_DIRECTORY PUBLIC_PACKAGE [PREVIOUS_PUBLIC_PACKAGE]
// Offline export only. The first package supplies the title and public policy pages.
import { constants, copyFile, link, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clientAssets, staticUpload } from './client-assets.mjs';
import { appLinks } from './app-links.mjs';
import { policy, avatarPolicy, metricsPolicy } from '../../server/csp.mjs';
import { hintStartup } from '../../server/static.mjs';

const [out, ...packages] = process.argv.slice(2);
if (!out || !packages.length || packages.length > 2) throw Error('Expected an output directory and one or two packed public releases');
const versions = new Map();
let count = 0, bytes = 0;
for (const root of packages) {
  const cfg = JSON.parse(await readFile(path.join(root, 'server/hosted.json'), 'utf8'));
  if (cfg.public !== true || cfg.environment !== 'production' || cfg.preview) throw Error('Expected a public release package');
  const { prefix, files } = await clientAssets(root);
  if (prefix !== cfg.clientPrefix) throw Error('Public client fingerprint mismatch');
  if (versions.has(prefix)) continue;
  // Bundled audio is fetched as a whole file before local blob playback.
  for (const { name, size } of files) {
    if (size > 25 * 1024 * 1024) throw Error('Asset over 25 MiB: ' + name);
    count++; bytes += size;
  }
  versions.set(prefix, files);
}
const root = packages[0], [current] = versions.keys();
const pages = ['src/legal/terms.html', 'src/legal/privacy.html', 'src/legal/policy.css'];
// The optional analytics frame must use this client even when a busy
// multiplayer server still serves an older build.
const framePage = 'src/analytics/visits.html';
const frameHtml = (await readFile(path.join(root, framePage), 'utf8'))
  .replace('src="./visits.js"', 'src="' + current + '/src/analytics/visits.js"');
if (!frameHtml.includes('src="' + current + '/src/analytics/visits.js"')) throw Error('Unversioned analytics frame');
const page = { body: await readFile(path.join(root, 'index.html')), tag: '"page"' };
if (!page.body.includes('src="' + current + '/src/main.js"')) throw Error('Page and client do not match');
const modules = new Map([['index.html', page]]);
for (const { name, file } of versions.get(current)) {
  if (name.endsWith('.js')) modules.set(name, { body: await readFile(file) });
}
hintStartup(modules, current);
// The shared HTML must never preload the optional adventure or its roster.
if (page.body.includes(current + '/src/worlds/dwamptopia/')) {
  throw Error('Dwamptopia must stay out of the default client preloads');
}
// Retain approved public frame origins only. Never export the game host,
// its credentials or the release configuration.
const cfg = JSON.parse(await readFile(path.join(root, 'server/hosted.json'), 'utf8'));
const frames = (cfg.frame || []).filter(f => f !== cfg.origin && /^https:\/\/(?:[a-z0-9-]+\.)*aglit\.ai$/.test(f));
const csp = policy(root, frames, false, true);
// The CDN serves the entry page before requests reach the game server.
const entryCsp = cfg.public === true && cfg.environment === 'production' && !cfg.preview
  ? policy(root, ['https://console.aglit.ai'], false, true)
  : csp;
if (Math.max(csp.length, entryCsp.length) > 1950) throw Error('Review the CSP before exporting the CDN header');
const worker = modules.get('src/offline.js').body;
count += 3 + pages.length; bytes += page.body.length + worker.length + Buffer.byteLength(frameHtml);
count += appLinks.size;
for (const body of appLinks.values()) bytes += Buffer.byteLength(body);
staticUpload(versions, current, count);
await mkdir(out);
await mkdir(path.join(out, '.well-known'));
for (const [name, body] of appLinks) await writeFile(path.join(out, name), body);
await writeFile(path.join(out, 'index.html'), page.body);
await mkdir(path.join(out, 'src/analytics'), { recursive: true });
await writeFile(path.join(out, framePage), frameHtml);
await mkdir(path.join(out, 'src/legal'), { recursive: true });
for (const name of pages) {
  let content = await readFile(path.join(root, name));
  if (name === 'src/legal/terms.html' && versions.get(current).some(f=>f.name==='src/worlds/earth/districts/odbl.bin')) {
    content = Buffer.from(content.toString().replace('href="../worlds/earth/districts/odbl.bin"', 'href="'+current+'/src/worlds/earth/districts/odbl.bin"'));
  }
  bytes += content.length;
  await writeFile(path.join(out, name), content);
}
for (const [prefix, files] of versions) {
  for (const { name, file } of files) {
    const to = path.join(out, prefix.slice(1), name);
    await mkdir(path.dirname(to), { recursive: true });
    // Public packs two immutable, verified extractions on one volume.
    // Reuse their bytes until the scratch inputs are unlinked.
    if (process.env.WORLD_SHIP_SCRATCH_LINKS === '1') await link(file, to);
    else await copyFile(file, to, constants.COPYFILE_FICLONE);
  }
}
await writeFile(path.join(out, 'offline.js'), worker);
await writeFile(path.join(out, '_headers'), [
  '/*',
  '  X-World-Client: ' + current,
  '  Content-Security-Policy: ' + csp,
  '  X-Content-Type-Options: nosniff',
  '  Cross-Origin-Resource-Policy: same-origin',
  '  Referrer-Policy: same-origin',
  ...(entryCsp === csp ? [] : ['https://world.aglit.ai/', 'https://world.aglit.ai/index.html'].flatMap(route => [
    route,
    '  ! Content-Security-Policy',
    '  Content-Security-Policy: ' + entryCsp
  ])),
  ...[...appLinks.keys()].flatMap(name => [
    '/' + name,
    '  Content-Type: application/json',
    '  Cache-Control: public, max-age=300'
  ]),
  // Static hosts may canonicalize .html requests to an extensionless URL.
  ...['/src/analytics/visits', '/src/analytics/visits.html'].flatMap(route => [
    route,
    '  ! Content-Security-Policy',
    '  Content-Security-Policy: ' + metricsPolicy,
    '  Cache-Control: no-cache, must-revalidate'
  ]),
  '/offline.js',
  '  Cache-Control: no-cache, must-revalidate',
  '/r/*',
  '  Cache-Control: public, max-age=31536000, immutable',
  '/r/:release/src/characters/wardrobe/avatar-download.js',
  '  ! Content-Security-Policy',
  '  Content-Security-Policy: ' + avatarPolicy,
  ''
].join('\n'));
console.log(count + ' public assets, ' + (bytes / 1048576).toFixed(1) + ' MiB. ' + [...versions.keys()].join(' '));
