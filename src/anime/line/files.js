// =============================================================================
// Aglit World - anime/line/files.js
// The files of the bodies. Each is fetched once and kept. A download counts as stalled when nothing arrives for a while, however large the
// file and however slow the line is, and starts again by itself.
//   file(name) -> Promise<ArrayBuffer>      pictures(gltfLoader, name): bodies on the same file share its decoded pictures
// =============================================================================
import { compactGraphics } from '../../quality/index.js';
import { compactImage } from '../compactTextures.js';

const ASSETS = new URL('../../../assets/anime/', import.meta.url).href, QUIET = 9000, TRIES = 4;
export const BASES = ['tock.vrm', 'maren.vrm', 'niv.vrm', 'sorrel.vrm'];
const kept = new Map(), shared = new Map(), rest = (ms) => new Promise((q) => setTimeout(q, ms));

// Only the production packer advertises compressed versions. Stream into
// one buffer of the original length instead of retaining all chunks and
// then allocating a second copy on phones. No external avatar URLs here.
const sizes = JSON.parse(globalThis.document?.documentElement?.dataset?.modelBytes || '{}');
export async function modelBytes(url, signal, progress) {
  const size = sizes[url.slice(url.lastIndexOf('/') + 1)];
  if (Number.isSafeInteger(size) && size > 0 && size <= 12 * 1024 * 1024 && globalThis.DecompressionStream) {
    try {
      const unzip = new DecompressionStream('gzip');
      const response = await fetch(url + '.gz.bin', { signal });
      if (!response.ok || !response.body) throw Error('Compressed model unavailable');
      const reader = response.body.pipeThrough(unzip).getReader();
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (;;) {
        progress?.();
        const { value, done } = await reader.read();
        if (done) break;
        if (value.length > size - offset) {
          await reader.cancel();
          throw Error('Model larger than expected');
        }
        bytes.set(value, offset);
        offset += value.length;
      }
      if (offset !== size) throw Error('Incomplete model');
      return bytes.buffer;
    } catch (error) {
      if (signal.aborted) throw error;
      // A missing sidecar or unsupported decoder must never block Play.
    }
  }
  progress?.();
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error('HTTP ' + response.status);
  if (!progress || !response.body?.getReader) return response.arrayBuffer();
  const reader = response.body.getReader(), parts = [];
  let length = 0;
  for (;;) {
    progress();
    const { value, done } = await reader.read();
    if (done) break;
    parts.push(value);
    length += value.length;
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) { bytes.set(part, offset); offset += part.length; }
  return bytes.buffer;
}

async function once(name) {
  const stop = new AbortController(); let t = 0; const alive = () => { clearTimeout(t); t = setTimeout(() => stop.abort(new Error('nothing arrived for ' + QUIET / 1000 + ' s')), QUIET); };
  try {
    alive();
    return await modelBytes(ASSETS + name, stop.signal, alive);
  } finally { clearTimeout(t); }
}
async function download(name) {
  for (let i = 1; ; i++) { try { return await once(name); } catch (err) { if (i >= TRIES) throw new Error(name + ': ' + (err && err.message || err)); await rest(600 * i); } }
}
/** One file. A failure is not kept: whoever asks next starts it again. */
export function file(name) { let p = kept.get(name); if (!p) { p = download(name); kept.set(name, p); p.catch(() => kept.delete(name)); } return p; }
/** Additional stand-in rigs reuse files requested by an actual visible character. */
export const requested = name => kept.has(name);

/** Decoding the pictures is most of the work of reading a body: the second body on a file takes those of the first. */
export function pictures(loader, name) {
  let S = shared.get(name); if (!S) shared.set(name, S = new Map());
  loader.register((parser) => ({ name: 'shared-pictures', loadTexture(i) {
    const have = S.get(i); if (have) return have.then((t) => { const c = t.clone(); parser.associations.set(c, { textures: i }); return c; });
    const def = parser.json.textures[i], src = parser.json.images[def.source]; if (!src || (def.extensions && Object.keys(def.extensions).length)) return null;
    let p = parser.loadTextureImage(i, def.source, parser.textureLoader);
    if (compactGraphics && BASES.includes(name) && /_(?:Body|Tops|Bottoms)_\d+$/i.test(src.name || '')) {
      p = p.then(async (t) => {
        if (!t?.image || t.flipY || t.premultiplyAlpha) return t;
        const small = await compactImage(t.image);
        // Keep the parser's texture object, sampler, UVs and colour space.
        // The first rig and all subsequent clones share this source.
        if (small !== t.image) { t.image = small; t.needsUpdate = true; }
        return t;
      });
    }
    S.set(i, p.then((t) => { if (!t || !t.image) throw new Error('no picture'); return t; }));
    S.get(i).catch(() => S.delete(i));
    return p;
  } }));
}
