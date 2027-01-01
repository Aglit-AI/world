import { bucket } from './previous-modules.mjs';
// Fingerprint the public client, independent of timestamps and private settings.
// The packer and the optional edge export must agree on the exact bytes.
import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { route } from '../../server/static.mjs';

export async function clientAssets(root) {
  const hash = createHash('sha256'), files = [];
  for (const folder of ['src', 'assets']) {
    const base = path.join(root, folder);
    if (!(await lstat(base)).isDirectory()) throw Error('Expected a packed ' + folder + ' directory');
    for (const rel of (await readdir(base, { recursive: true })).sort()) {
      const file = path.join(base, rel), name = folder + '/' + rel.split(path.sep).join('/');
      const info = await lstat(file);
      if (/(^|\/)[._]|\.env(?:\.|$)|\.(?:pem|p12|key|crt|pfx)$/i.test(name)) throw Error('Private file in public package');
      // Fail packaging rather than expose artist working sets as static files.
      // Keep the published directory limited to gameplay assets.
      if (/(?:^|\/)(?:wtw-checkpoints|training-pairs|raw-captures|artist-photos|private-reviews|unpublished-plans)(?:\/|$)/i.test(name) ||
          /\.(?:safetensors|ckpt|pth|npz|pt|las|laz|blend|psd)$/i.test(name)) {
        throw Error('Private authoring data in public package');
      }
      if (info.isDirectory()) continue;
      if (!info.isFile()) throw Error('Unexpected link or device in client files');
      if (!route('/' + name) || /\.html$/i.test(name)) continue;
      const body = await readFile(file);
      hash.update(JSON.stringify([name, info.size]) + '\n').update(body);
      files.push({ name, file, size: info.size, digest: createHash('sha256').update(body).digest('hex') });
    }
  }
  return { prefix: '/r/' + hash.digest('hex').slice(0, 24), files };
}

// Both full clients stay in the verified archive. Only the final static upload
// shares data. Only share non-module files with matching names and bytes.
export function staticUpload(versions, current, count) {
  const omit = new Set(), rules = [], probes = [];
  const previous = [...versions.keys()].find(key => key !== current);
  if (previous && count > 20000) {
    const stems = ['life-', 'cube-', 'sea-', 'alias-', 'zone-', 'marine-', 'field-', 'names-', 'ref-']
      .map(family => 'assets/species/' + family);
    // Prefer one rule for an identical species directory. If a species
    // file changed, keep sharing only the individually verified families.
    stems.unshift('assets/species/', 'assets/art-index/', 'src/locales/es/art/',
      'src/worlds/earth/districts/roofColors/');
    stems.push('assets/space/', 'src/worlds/earth/districts/heightGrid/', 'assets/art-index/outlines/', 'assets/geography/');
    stems.push(...['music/districts','music/regions','anime','fonts','ski','museums','voice','woa23','italy','atlas','vendor']
      .map(dir => 'assets/' + dir + '/'));
    // Keep the mutable outline index versioned separately from hashed tiles.
    for (const digit of '0123456789abcdef') stems.push('assets/art-index/outlines/' + digit);
    stems.push('src/berkeley/heightGrid/');
    const currentFiles = new Map(versions.get(current).map(file => [file.name, file]));
    const shared = [];
    for (const stem of stems) {
      if (shared.some(parent => stem.startsWith(parent))) continue;
      const target = stem === 'src/berkeley/heightGrid/' && !versions.get(current).some(f => f.name.startsWith(stem))
        ? 'src/worlds/earth/districts/heightGrid/' : stem;
      const files = versions.get(previous).filter(f => f.name.startsWith(stem));
      // Extra files in the newer directory are fine. Every old URL must
      // still resolve to its exact content, including after directory moves.
      if (!files.length || files.some(file => /\.m?js$/i.test(file.name) ||
          currentFiles.get(target + file.name.slice(stem.length))?.digest !== file.digest)) continue;
      shared.push(stem);
      rules.push(previous + '/' + stem + '* ' + current + '/' + target + ':splat 200');
      for (const file of files) omit.add(previous.slice(1) + '/' + file.name);
      probes.push({ url: previous + '/' + files[0].name, digest: files[0].digest });
    }
    // A 200 rewrite counts against the dynamic rule budget even for
    // an exact URL. Only group data files when every old match is identical.
    if (count - omit.size > 20000) {
      const forms = versions.get(previous).filter(f =>
        /^src\/worlds\/earth\/regions\/[^/]+\/[^/]+\/form\.json$/.test(f.name));
      if (forms.length && forms.every(f => currentFiles.get(f.name)?.digest === f.digest)) {
        const pattern = '/src/worlds/earth/regions/:country/:city/form.json';
        rules.push(previous + pattern + ' ' + current + pattern + ' 200');
        for (const file of forms) omit.add(previous.slice(1) + '/' + file.name);
        probes.push({ url: previous + '/' + forms[0].name, digest: forms[0].digest });
      }
    }
  }
  const bundles = new Map();
  if (previous && count - omit.size > 20000) {
    // Package the older modules only. Each one keeps its own bytes, including
    // when the new release has a different file at the same relative path.
    for (const file of versions.get(previous)) {
      if (!file.name.startsWith('src/') || !file.name.endsWith('.js') ||
          file.name.endsWith('/avatar-download.js') || file.name === 'src/main.js') continue;
      const key = previous.slice(1) + '/' + bucket(file.name);
      if (!bundles.has(key)) bundles.set(key, []);
      bundles.get(key).push(file);
      omit.add(previous.slice(1) + '/' + file.name);
    }
    const sample = [...bundles.values()][0]?.[0];
    if (sample) probes.push({ url: previous + '/' + sample.name, digest: sample.digest });
    count += bundles.size;
  }
  if (rules.length > 100) throw Error('Client export would exceed the dynamic rewrite limit');
  if (count - omit.size > 20000) throw Error('Client export would exceed the free static file limit: ' + (count - omit.size));
  return { omit, rules, probes, bundles };
}

// Rewrite entry points in the package before the host computes CSP hashes.
// Relative module, stylesheet and import.meta.url references inherit the prefix.
export function stampPage(html, prefix) {
  if (!html.includes('src="src/main.js"')) throw Error('Missing game entry point');
  return html.replace(/((?:href|src)="|":\s*")\.?\/?(?=(?:src|assets)\/)/g, '$1' + prefix + '/');
}
