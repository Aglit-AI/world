// Fingerprint the public client, independent of timestamps and private settings.
// The packer and the optional edge export must agree on the exact bytes.
import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { route } from '../server/static.mjs';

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
      hash.update(JSON.stringify([name, info.size]) + '\n').update(await readFile(file));
      files.push({ name, file, size: info.size });
    }
  }
  return { prefix: '/r/' + hash.digest('hex').slice(0, 24), files };
}

// Rewrite entry points in the package before the host computes CSP hashes.
// Relative module, stylesheet and import.meta.url references inherit the prefix.
export function stampPage(html, prefix) {
  if (!html.includes('src="src/main.js"')) throw Error('Missing game entry point');
  return html.replace(/((?:href|src)="|":\s*")\.?\/?(?=(?:src|assets)\/)/g, '$1' + prefix + '/');
}
