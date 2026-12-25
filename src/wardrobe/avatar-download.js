// Classic, single-use worker. Never send URL, model metadata or exception text
// back to the UI. Transfer the original bytes only after all checks pass.
'use strict';

const MiB = 1024 * 1024;
const limit = 24 * MiB;
const sizeError = 'Choose a nonempty VRM file up to 24 MB.';
const formatError = 'Choose a complete, self-contained VRM 0.x or 1.0 file.';
const detailError = 'This avatar is too detailed. Try fewer meshes, bones or expressions.';
const imageError = 'Use smaller embedded PNG or JPEG textures, up to 4096 pixels per side.';
const linkError = 'Use a direct HTTPS link without credentials or a fragment.';
const fetchError = 'Could not fetch this avatar. Check the direct link and cross-origin access.';
class InvalidAvatar extends Error {}

function check(ok, message = formatError) {
  if (!ok) throw new InvalidAvatar(message);
}
function integer(value, min, max) {
  return Number.isSafeInteger(value) && value >= min && value <= max;
}
function at(items, index) {
  check(Array.isArray(items) && integer(index, 0, items.length - 1));
  return items[index];
}

async function sourceStream(source) {
  if (source instanceof File) {
    check(source.size > 0 && source.size <= limit, sizeError);
    return source.stream();
  }
  check(typeof source === 'string' && /^https?:\/\/[^/]/i.test(source) &&
    !/[\\#\s]/.test(source) && !/^https?:\/\/[^/?]*@/i.test(source), linkError);
  let url;
  try { url = new URL(source); } catch { throw new InvalidAvatar(linkError); }
  const local = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  check((local || url.protocol === 'https:') && !url.username && !url.password, linkError);
  const response = await fetch(url.href, {
    mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
  });
  check(response.status === 200 && !response.redirected && response.body, fetchError);
  if (Number(response.headers.get('Content-Length')) > limit) {
    response.body.cancel().catch(() => {});
    throw new InvalidAvatar(sizeError);
  }
  return response.body;
}

// The GLB header provides an exact allocation even for chunked, compressed
// responses. Bound the decoded stream independently of Content-Length.
async function read(source) {
  const reader = (await sourceStream(source)).getReader();
  const header = new Uint8Array(12);
  let bytes, used = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      let start = 0;
      if (!bytes) {
        start = Math.min(value.length, header.length - used);
        header.set(value.subarray(0, start), used);
        used += start;
        if (used < header.length) continue;
        const glb = new DataView(header.buffer);
        check(glb.getUint32(0, true) === 0x46546c67 && glb.getUint32(4, true) === 2);
        const length = glb.getUint32(8, true);
        check(length <= limit, sizeError);
        check(length >= 32 && length % 4 === 0);
        bytes = new Uint8Array(length);
        bytes.set(header);
      }
      check(used + value.length - start <= bytes.length);
      bytes.set(value.subarray(start), used);
      used += value.length - start;
    }
    check(bytes && used === bytes.length);
    return bytes.buffer;
  } catch (error) {
    reader.cancel().catch(() => {});
    throw error;
  }
}

function texturePixels(view, type) {
  let width, height;
  if (type === 'image/png') {
    check(view.byteLength >= 33 && view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a &&
      view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452);
    width = view.getUint32(16);
    height = view.getUint32(20);
  } else if (type === 'image/jpeg' && view.byteLength >= 4 && view.getUint16(0) === 0xffd8) {
    // Walk full JPEG segments so thumbnail bytes in EXIF cannot supply dimensions.
    let pos = 2;
    while (pos + 4 <= view.byteLength) {
      check(view.getUint8(pos++) === 0xff);
      while (pos < view.byteLength && view.getUint8(pos) === 0xff) pos++;
      check(pos + 3 <= view.byteLength);
      const marker = view.getUint8(pos++);
      const size = view.getUint16(pos);
      check(marker !== 0xda && marker !== 0xd9 && size >= 2 && pos + size <= view.byteLength);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        check(size >= 8);
        height = view.getUint16(pos + 3);
        width = view.getUint16(pos + 5);
        break;
      }
      pos += size;
    }
  }
  check(integer(width, 1, 4096) && integer(height, 1, 4096), imageError);
  return width * height;
}

function checkResources(model, binary) {
  const { buffers, bufferViews, accessors, images = [], textures = [] } = model;
  check(buffers?.length === 1 && integer(at(buffers, 0).byteLength, binary.byteLength - 3, binary.byteLength));
  check(Array.isArray(bufferViews) && Array.isArray(accessors) && Array.isArray(images) && Array.isArray(textures));
  check(bufferViews.length <= 8192 && accessors.length <= 8192 && images.length <= 96 && textures.length <= 128, detailError);
  let viewBytes = 0;
  for (const view of bufferViews) {
    const offset = view.byteOffset ?? 0;
    check(view.buffer === 0 && integer(offset, 0, buffers[0].byteLength) &&
      integer(view.byteLength, 1, buffers[0].byteLength - offset));
    if (view.byteStride != null) check(integer(view.byteStride, 4, 252) && view.byteStride % 4 === 0);
    viewBytes += view.byteLength;
    check(viewBytes <= 48 * MiB, detailError);
  }
  const pixels = images.map(image => {
    const view = at(bufferViews, image.bufferView);
    return texturePixels(new DataView(binary.buffer, binary.byteOffset + (view.byteOffset ?? 0), view.byteLength), image.mimeType);
  });
  // Count repeated texture bindings too. Different sampler configurations
  // may cause the renderer to allocate multiple copies of the same source.
  check(pixels.reduce((sum, n) => sum + n, 0) <= 32 * MiB &&
    textures.reduce((sum, t) => sum + at(pixels, t.source), 0) <= 32 * MiB, imageError);

  const sizes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
  const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
  let decoded = 0;
  function fits(ref, count, width, packed = false) {
    const view = at(bufferViews, ref.bufferView);
    const stride = packed ? width : view.byteStride ?? width;
    check(stride >= width && integer(ref.byteOffset ?? 0, 0, view.byteLength - (count - 1) * stride - width));
  }
  for (const a of accessors) {
    const width = sizes[a.componentType] * components[a.type];
    check(integer(width, 1, 64) && integer(a.count, 1, 1800000));
    decoded += width * a.count; // Sparse and zero-filled accessors expand on load.
    check(decoded <= 96 * MiB, detailError);
    if (a.bufferView != null) fits(a, a.count, width);
    if (a.sparse) {
      const { indices, values, count } = a.sparse;
      check(integer(count, 1, a.count) && [5121, 5123, 5125].includes(indices.componentType));
      fits(indices, count, sizes[indices.componentType], true);
      fits(values, count, width, true);
    }
  }
}

function checkScene(model) {
  const { nodes, scenes, meshes, skins = [], materials = [], accessors, extensions } = model;
  check(Array.isArray(nodes) && Array.isArray(meshes) && meshes.length && Array.isArray(skins) && Array.isArray(materials));
  check(nodes.length <= 2048 && meshes.length <= 256 && skins.length <= 128 && materials.length <= 192, detailError);
  const legacy = extensions?.VRM;
  const vrm = legacy || extensions?.VRMC_vrm;
  check(vrm && (legacy ? !extensions.VRMC_vrm && (vrm.specVersion == null || /^0\.\d+$/.test(vrm.specVersion)) :
    vrm.specVersion === '1.0'));
  const bones = vrm.humanoid?.humanBones;
  check(bones && Array.isArray(bones) === !!legacy);
  for (const name of ['hips', 'spine', 'head']) {
    at(nodes, (legacy ? bones.find(b => b.bone === name) : bones[name])?.node);
  }

  // A valid glTF scene is a forest. Reject duplicate parents and cycles,
  // even in disconnected nodes, before the renderer recursively clones it.
  const parent = new Uint8Array(nodes.length);
  const seen = new Uint8Array(nodes.length);
  const instances = new Uint16Array(meshes.length);
  for (const node of nodes) {
    if (node.mesh != null) { at(meshes, node.mesh); instances[node.mesh]++; }
    if (node.skin != null) at(skins, node.skin);
    check(node.children == null || Array.isArray(node.children));
    for (const child of node.children ?? []) {
      at(nodes, child);
      check(!parent[child]);
      parent[child] = 1;
    }
  }
  function visit(index, depth) {
    check(!seen[index] && depth <= 128);
    seen[index] = 1;
    for (const child of nodes[index].children ?? []) visit(child, depth + 1);
  }
  nodes.forEach((_, i) => { if (!parent[i]) visit(i, 0); });
  check(!seen.includes(0));
  const roots = at(scenes, model.scene ?? 0).nodes;
  check(scenes.length === 1 && Array.isArray(roots) && roots.length && new Set(roots).size === roots.length);
  for (const root of roots) { at(nodes, root); check(!parent[root]); }
  for (const skin of skins) {
    check(Array.isArray(skin.joints) && skin.joints.length <= 512, detailError);
    for (const joint of skin.joints) at(nodes, joint);
  }
  let draws = 0, vertices = 0, indices = 0, morphs = 0;
  meshes.forEach((mesh, index) => {
    const copies = Math.max(1, instances[index]);
    check(Array.isArray(mesh.primitives) && mesh.primitives.length);
    for (const p of mesh.primitives) {
      const position = at(accessors, p.attributes?.POSITION);
      check(position.type === 'VEC3');
      const count = position.count;
      const targets = p.targets ?? [];
      check(Array.isArray(targets) && targets.length <= 128 && Object.keys(p.attributes).length <= 16, detailError);
      draws += copies;
      vertices += count * copies;
      indices += (p.indices == null ? count : at(accessors, p.indices).count) * copies;
      morphs += count * targets.length * copies;
      check(draws <= 512 && vertices <= 500000 && indices <= 1800000 && morphs <= 5 * MiB, detailError);
      for (const group of [p.attributes, ...targets]) {
        for (const attr of Object.values(group)) check(at(accessors, attr).count === count);
      }
    }
  });
}

function validate(buffer) {
  const view = new DataView(buffer);
  const jsonSize = view.getUint32(12, true);
  const binStart = 28 + jsonSize;
  check(view.getUint32(16, true) === 0x4e4f534a && jsonSize % 4 === 0 && jsonSize <= 3 * MiB &&
    binStart < buffer.byteLength && view.getUint32(binStart - 4, true) === 0x004e4942 &&
    view.getUint32(binStart - 8, true) === buffer.byteLength - binStart);
  const model = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(buffer, 20, jsonSize)));
  check(model.asset?.version === '2.0');
  // No URI resolution after validation. Exclude extensions that can expand
  // geometry or textures outside the plain glTF byte and instance budgets.
  const blocked = new Set(['uri', '__proto__', 'EXT_meshopt_compression', 'KHR_draco_mesh_compression',
    'EXT_mesh_gpu_instancing', 'KHR_texture_basisu', 'EXT_texture_webp', 'EXT_texture_avif']);
  let entries = 0;
  function scan(obj, depth) {
    check(depth <= 48 && ++entries <= 200000, detailError);
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        check(!blocked.has(key));
        scan(obj[key], depth + 1);
      }
    }
  }
  scan(model, 0);
  checkResources(model, new DataView(buffer, binStart));
  checkScene(model);
}

self.onmessage = async ({ data }) => {
  let buffer;
  try {
    buffer = await read(data);
    validate(buffer);
    self.postMessage({ buffer }, [buffer]);
  } catch (error) {
    self.postMessage({ error: error instanceof InvalidAvatar ? error.message :
      !buffer && typeof data === 'string' ? fetchError : formatError });
  }
};
