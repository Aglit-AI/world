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
// shares data. Never alias modules, or families with a changed, new or missing file.
export function staticUpload(versions, current, count) {
  const omit = new Set(), rules = [], probes = [];
  const previous = [...versions.keys()].find(key => key !== current);
  if (previous && count > 20000) {
    const stems = ['life-', 'cube-', 'sea-', 'alias-', 'zone-', 'marine-', 'field-', 'names-', 'ref-']
      .map(family => 'assets/species/' + family);
    // Prefer one rule for an identical species directory. If a species
    // file changed, keep sharing only the individually verified families.
    stems.unshift('assets/species/');
    stems.push('assets/space/', 'src/worlds/earth/districts/heightGrid/', 'assets/art-index/outlines/', 'assets/geography/');
    const shared = [];
    for (const stem of stems) {
      if (shared.some(parent => stem.startsWith(parent))) continue;
      const group = key => versions.get(key).filter(f => f.name.startsWith(stem));
      const a = group(current), b = group(previous);
      if (!a.length || a.length !== b.length || a.some(file => /\.m?js$/i.test(file.name)) ||
          a.some((file, i) => file.name !== b[i].name || file.digest !== b[i].digest)) continue;
      shared.push(stem);
      rules.push(previous + '/' + stem + '* ' + current + '/' + stem + ':splat 200');
      for (const file of b) omit.add(previous.slice(1) + '/' + file.name);
      probes.push({ url: previous + '/' + b[0].name, digest: b[0].digest });
    }
  }
  if (count - omit.size > 20000) throw Error('Client export would exceed the free static file limit');
  return { omit, rules, probes };
}

// Rewrite entry points in the package before the host computes CSP hashes.
// Relative module, stylesheet and import.meta.url references inherit the prefix.
export function stampPage(html, prefix) {
  if (!html.includes('src="src/main.js"')) throw Error('Missing game entry point');
  return html.replace(/((?:href|src)="|":\s*")\.?\/?(?=(?:src|assets)\/)/g, '$1' + prefix + '/');
}
