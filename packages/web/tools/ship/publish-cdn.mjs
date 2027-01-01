import { moduleBytes } from '../previous-modules.mjs';
// Only the dedicated output of tools/pack-cdn.mjs may be published.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, cp, lstat, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { clientAssets, staticUpload } from '../client-assets.mjs';
import { appLinks } from '../app-links.mjs';

const [mode, dir, prefix] = process.argv.slice(2);
const worker = 'aglitica-world-address';
const cwd = fileURLToPath(new URL('../../../infra/cloudflare/world-address/', import.meta.url));
const config = path.join(cwd, 'wrangler.toml');
const version = /^\/r\/[a-f0-9]{24}$/;
const entry = prefix + '/src/main.js';
const marker = 'src="' + entry + '"';
const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, WRANGLER_BIN: bin } = process.env;

function check(ok, message) {
  if (!ok) throw Error(message);
}

async function validate(root) {
  const expected = new Set(['index.html', 'offline.js', '_headers', 'src/analytics/visits.html', 'src/legal/terms.html', 'src/legal/privacy.html', 'src/legal/policy.css']);
  for (const name of appLinks.keys()) expected.add(name);
  const actual = new Set(), releases = new Set();
  async function walk(rel) {
    const file = path.join(root, rel);
    const stat = await lstat(file);
    if (stat.isFile()) {
      check(stat.nlink === 1 && stat.size <= 25 * 1024 * 1024, 'Linked or oversized asset');
      actual.add(rel);
      return;
    }
    check(stat.isDirectory(), 'Only regular files and directories allowed');
    if (/^r\/[^/]+$/.test(rel)) {
      check(version.test('/' + rel), 'Invalid release directory');
      releases.add('/' + rel);
    }
    for (const name of await readdir(file)) {
      const child = rel ? rel + '/' + name : name;
      // Only two generated association files may live under this one hidden root.
      if (child === '.well-known' || rel === '.well-known') {
        check(child === '.well-known' || appLinks.has(child), 'Unexpected association file');
        await walk(child);
        continue;
      }
      // Public scenery and in-game locations have reserved directory names.
      check(/^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(name) &&
        (!/(^|[._-])(env|private|secrets?|credentials?|hosted)([._-]|$)/i.test(name) ||
          /^r\/[a-f0-9]{24}\/src\/(secrets|anime\/env)$/.test(child)), 'Unexpected private or hidden path');
      await walk(child);
    }
  }
  await walk('');
  for (const [name, body] of appLinks) {
    check(actual.has(name) && (await readFile(path.join(root, name))).equals(Buffer.from(body)),
      'Missing or changed association file: ' + name);
  }
  check(releases.has(prefix) && releases.size <= 2, 'Expected current and optional previous release');
  const versions = new Map();
  for (const release of releases) {
    const client = await clientAssets(path.join(root, release));
    versions.set(release, client.files);
    check(client.prefix === release, 'Client fingerprint mismatch');
    for (const { name } of client.files) {
      check(!name.startsWith('src/secrets/') || name === 'src/secrets/places.js', 'Unexpected secrets file');
      expected.add(release.slice(1) + '/' + name);
    }
  }
  check((await readFile(path.join(root, 'offline.js'))).equals(await readFile(path.join(root, prefix.slice(1), 'src/offline.js'))),
    'Offline worker does not match the current client');
  check(actual.size === expected.size && [...expected].every(f => actual.has(f)),
    'Incomplete export or unexpected files');
  check((await readFile(path.join(root, 'src/analytics/visits.html'), 'utf8'))
    .includes('src="' + prefix + '/src/analytics/visits.js"'), 'Analytics page has wrong release');
  check(actual.has(entry.slice(1)) && (await readFile(path.join(root, 'index.html'), 'utf8')).includes(marker),
    'Export has wrong entry point');
  return staticUpload(versions, prefix, actual.size - 1); // _headers is configuration
}

// Wrangler reads only this temporary tree. The signed-off export remains
// unchanged for verification, retries and the other half of paired publication.
async function upload(root, plan) {
  if (!plan.rules.length && !plan.bundles.size) return deploy(root);
  const tmp = await mkdtemp(path.join(path.dirname(root), 'static-'));
  try {
    const target = path.join(tmp, 'public');
    await cp(root, target, { recursive: true, mode: constants.COPYFILE_FICLONE,
      filter: src => !plan.omit.has(path.relative(root, src).split(path.sep).join('/')) });
    for (const [key, files] of plan.bundles) {
      const index = Object.create(null), parts = [];
      let offset = 0;
      for (const file of files) {
        const bytes = await readFile(file.file);
        index[file.name] = [offset, bytes.length];
        parts.push(bytes);
        offset += bytes.length;
      }
      const directory = Buffer.from(JSON.stringify(index)), header = Buffer.alloc(4);
      header.writeUInt32BE(directory.length);
      const archive = Buffer.concat([header, directory, ...parts]);
      check(archive.length <= 25 * 1024 * 1024, 'Previous module bucket too large');
      for (const file of files) {
        const body = moduleBytes(archive, file.name);
        check(body && createHash('sha256').update(body).digest('hex') === file.digest,
          'Previous module mismatch: ' + file.name);
      }
      await writeFile(path.join(target, key), archive, { flag: 'wx' });
    }
    if (plan.rules.length) await writeFile(path.join(target, '_redirects'), plan.rules.join('\n') + '\n', { flag: 'wx' });
    deploy(target);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

async function confirmTarget() {
  check(/^[a-f0-9]{32}$/.test(account || '') && token, 'Inherited Cloudflare credentials required');
  // Pin the reviewed name, route, entry point and absence of resource provisioning.
  const toml = (await readFile(config, 'utf8')).replaceAll('\r\n', '\n');
  check(createHash('sha256').update(toml).digest('hex') ===
    'a96852f06b93e2ef689cae005b36470f14943b2f4f97a5e253148f45ae263b7e', 'Review changed Worker config');
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/' + account +
    '/workers/scripts/' + worker + '/settings', {
    headers: { Authorization: 'Bearer ' + token }, redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  check(response.ok, 'Existing Worker lookup failed, HTTP ' + response.status);
  const data = await response.json();
  // The visitor header is used only on installations with a shared
  // edge key. Preserve that setting exactly as provisioned.
  const bindings = data.result?.bindings || [];
  check(data.success === true && bindings.some(b => b.name === 'GAME_ORIGIN' && b.type === 'secret_text')
    && bindings.some(b => b.name === 'WORLD_CITY_SECRET' && b.type === 'secret_text')
    && bindings.every(b => b.name !== 'EDGE_KEY' || b.type === 'secret_text'),
    'Existing World Worker bindings not confirmed');
}

function deploy(root) {
  check(bin === undefined || path.isAbsolute(bin), 'WRANGLER_BIN must be absolute');
  const args = ['deploy', '--config', config, '--name', worker, '--assets', root, '--keep-vars'];
  if (mode === 'preflight') args.push('--dry-run');
  const result = spawnSync(bin ?? 'wrangler', args, {
    cwd, stdio: 'ignore', timeout: 600000,
    env: {
      PATH: process.env.PATH, HOME: process.env.HOME, CI: 'true',
      WRANGLER_LOAD_DOT_ENV: 'false', CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
      WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token
    }
  });
  check(result.status === 0, 'Wrangler ' + mode + ' failed (' + (result.error?.code ?? result.signal ?? result.status) + ')');
}

async function verify(root, plan) {
  const version = process.env.WORLD_SERVER_VERSION;
  check(/^[0-9a-f]{12}$/.test(version || ''), 'Expected a checked server revision');
  const local = await readFile(path.join(root, entry));
  for (let i = 0; i < 6; i++) {
    // One deadline covers all previous-client assets, both app links and health.
    const signal = AbortSignal.timeout(120000);
    const get = url => fetch('https://world.aglit.ai' + url, { signal, redirect: 'error', cache: 'no-store' });
    try {
      const js = await get(entry);
      check(js.status === 200 && js.headers.get('x-world-client') === prefix && /\bimmutable\b/i.test(js.headers.get('cache-control')) &&
        local.equals(Buffer.from(await js.arrayBuffer())), 'Live immutable module mismatch');
      for (const probe of plan.probes) {
        const response = await get(probe.url);
        check(response.status === 200 &&
          createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex') === probe.digest,
          'Previous client asset mismatch');
      }
      const page = await get('/');
      check(page.status === 200 && page.headers.get('x-world-client') === prefix && (await page.text()).includes(marker), 'Live page version mismatch');
      for (const [name, body] of appLinks) {
        const link = await get('/' + name);
        check(link.status === 200 && /^application\/json(?:\s*;|$)/i.test(link.headers.get('content-type')) &&
          (await link.text()) === body, 'Live association mismatch: ' + name);
      }
      const health = await get('/health');
      const result = health.ok && await health.json();
      check(result?.ok === true && result.version === version, 'Live server revision mismatch');
      return;
    } catch (error) {
      if (i === 5) throw error;
      await delay(3000);
    }
  }
}

try {
  check(process.argv.length === 5 && ['preflight', 'publish', 'verify'].includes(mode) && dir && version.test(prefix),
    'Usage: node tools/ship/publish-cdn.mjs preflight|publish|verify DIR /r/<24 lowercase hex>');
  const root = path.resolve(dir);
  const plan = await validate(root);
  if (mode === 'verify') await verify(root, plan);
  else {
    await confirmTarget();
    await upload(root, plan);
  }
  console.log('World CDN ' + mode + ' succeeded for ' + prefix);
} catch (error) {
  console.error(error.constructor === Error ? error.message : 'CDN operation failed, check export and connectivity');
  process.exitCode = 1;
}
