// Build offline. Only the output tree may be mutated. Keep the artwork and
// source code in the authoring tree and publish one runtime representation.
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { unpack } from '../src/characters/line/unpack.js';
import './vendor/terser-5.47.1.mjs';
import { compileMap } from './compile-map.mjs';
import { compileGeography } from './compile-geography.mjs';

const names = ['world/world.bin', 'world/world.json', 'moves.bin', 'tock.vrm', 'maren.vrm', 'niv.vrm', 'sorrel.vrm'];

function encode(name,raw) {
  const digest = createHash('sha256').update(name).update(raw).digest();
  const file = digest.toString('hex', 0, 16) + '.bin';
  const bytes = gzipSync(raw, { level: 6 });
  const stride = digest.readUInt32LE(16) | 1, shift = digest.readUInt32LE(20);
  const entry = [file, bytes.length, stride, shift];
  for (let i = bytes.length - 1; i >= 0; i--) {
    const j = (shift + Math.imul(i, stride)) >>> 0;
    const k = i + j % (bytes.length - i);
    const temp = bytes[k];
    bytes[k] = bytes[i];
    bytes[i] = temp;
  }
  if (!raw.equals(unpack(Uint8Array.from(bytes), entry))) throw Error('Invalid model ' + name);
  return [bytes,entry];
}

export async function runtimeAssets(out) {
  await compileMap(out,encode);
  await compileGeography(out);
  const dir = path.join(out, 'assets/anime'), catalog = {};
  for (const name of names) {
    const source = path.join(dir, name), raw = await readFile(source);
    const [bytes,entry] = encode(name,raw);
    const [file] = entry;
    await writeFile(path.join(dir, file), bytes, { flag: 'wx' });
    await unlink(source);
    catalog[name] = entry;
  }
  // Fail closed on newly added raw models or forgotten legacy sidecars.
  for (const file of await readdir(out, { recursive: true })) {
    if (/\.(?:vrm|glb|gltf|blend|fbx|obj|psd|gz\.bin|map)$/i.test(file)) {
      throw Error('Unexpected authoring asset in release: ' + file);
    }
  }
  const src = path.join(out, 'src');
  await writeFile(path.join(src, 'characters/line/catalog.js'), 'export const catalog = ' + JSON.stringify(catalog));
  // Preserve module paths, public exports, class names and property keys.
  // No network, source maps or runtime code generation.
  for (const name of (await readdir(src, { recursive: true })).sort()) {
    if (!name.endsWith('.js') || name === 'offline.js') continue;
    const file = path.join(src, name);
    const { code } = await globalThis.Terser.minify(await readFile(file, 'utf8'), {
      module: true, compress: false, mangle: true, keep_classnames: true,
      format: { comments: 'some' }
    });
    await writeFile(file, code);
  }
  return catalog;
}
