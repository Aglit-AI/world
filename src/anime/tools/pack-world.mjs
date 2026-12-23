// Packs the CC0 kit models used by the world into one binary + one JSON index, and copies the textures (opaque ones as JPEG).
// node pack-world.mjs <charlab dir> <out dir>
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const [root, out] = process.argv.slice(2), man = JSON.parse(fs.readFileSync(path.join(root, 'world-assets/manifest.json')));
const USE = `tree_round_a tree_round_b tree_round_c pine_a pine_b pine_c tree_twisted_a tree_twisted_b tree_dead_a tree_dead_b rock_a rock_b rock_c pebble_round pebble_square_a stepping_round bush bush_flowers
fern plant_broad plant_low clover flower_a_group flower_b_group grass_tall mushroom
wall_plaster wall_plaster_base wall_plaster_grid wall_plaster_door wall_plaster_window_wide wall_plaster_window_thin wall_stone wall_stone_door wall_stone_window_wide wall_stone_window_thin corner_wood_wide corner_stone
door_glazed door_plank doorframe_wood doorframe_stone window_wide window_thin shutters_wide shutters_thin roof_4x4 roof_4x6 roof_6x6 roof_6x8 roof_tower gable_4 gable_6 roof_dormer roof_porch roof_lean_to chimney balcony stairs stone_platform
fence_wood vine_hang vine_eave vine_roof wagon crate_big stall stall_cart barrel barrel_apples crate farm_crate_apple farm_crate_carrot sack bench table lantern banner_a banner_b bucket vase_wide vase_tall weapon_stand`.split(/\s+/);
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, CT = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const chunks = []; let off = 0; const put = (ta) => { const pad = (4 - off % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } const o = off; chunks.push(Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength)); off += ta.byteLength; return o; };
const tex = new Set(), models = {};
function pack(url) {
  const f = path.join(root, url), g = JSON.parse(fs.readFileSync(f)), bin = fs.readFileSync(path.join(path.dirname(f), g.buffers[0].uri)), parts = [];
  const read = (i) => { const a = g.accessors[i], b = g.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type], el = n * T.BYTES_PER_ELEMENT, st = b.byteStride || el, o = (b.byteOffset || 0) + (a.byteOffset || 0), r = new T(a.count * n), rb = Buffer.from(r.buffer); for (let k = 0; k < a.count; k++) bin.copy(rb, k * el, o + k * st, o + k * st + el); return { r, n, norm: !!a.normalized }; };
  const nodes = g.scenes[0].nodes.map((n) => g.nodes[n]);
  for (const nd of nodes) { if (nd.mesh === undefined) throw new Error('nested nodes in ' + url); if (nd.translation || nd.rotation || nd.scale || nd.matrix || nd.children) throw new Error('transform in ' + url);
    for (const p of g.meshes[nd.mesh].primitives) { const m = g.materials[p.material], t = m.pbrMetallicRoughness?.baseColorTexture, name = t ? g.images[g.textures[t.index].source].name : null; if (name) tex.add(name); const o = { m: m.name, t: name, ds: m.doubleSided ? 1 : 0, at: m.alphaMode === 'MASK' ? m.alphaCutoff || 0.5 : 0, c: m.pbrMetallicRoughness?.baseColorFactor };
      const pos = read(p.attributes.POSITION).r, nor = read(p.attributes.NORMAL).r; o.n = pos.length / 3; o.p = put(pos); const q = new Int8Array(o.n * 4); for (let i = 0; i < o.n; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(nor[i * 3 + k] * 127); o.nr = put(q);
      if (p.attributes.TEXCOORD_0 !== undefined) o.u = put(read(p.attributes.TEXCOORD_0).r);
      if (p.attributes.COLOR_0 !== undefined && man.models) { const c = read(p.attributes.COLOR_0), d = new Uint8Array(o.n * 4).fill(255), k1 = c.r instanceof Float32Array ? 255 : c.r instanceof Uint16Array ? 1 / 257 : 1; for (let i = 0; i < o.n; i++) for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, c.r[i * c.n + k] * k1); o.k = put(d); }
      const ix = read(p.indices).r; o.i = put(ix); o.ic = ix.length; o.i32 = ix instanceof Uint32Array ? 1 : 0; parts.push(o); } }
  return parts;
}
for (const k of USE) { const m = man.models[k]; if (!m) throw new Error('no model ' + k); models[k] = { kind: m.kind, min: m.min, max: m.max, r: m.r, lods: [pack(m.url), ...(m.lods || []).map((l) => pack(l.url))] }; }
fs.mkdirSync(path.join(out, 'tex'), { recursive: true });
const texs = {}; for (const t of tex) { const T = man.textures[t], src = path.join(root, T.url); const alpha = T.alpha, dst = `tex/${t}.${alpha ? 'png' : 'jpg'}`; if (alpha) fs.copyFileSync(src, path.join(out, dst)); else execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', src, '--out', path.join(out, dst)], { stdio: 'ignore' }); texs[t] = dst; }
fs.writeFileSync(path.join(out, 'world.bin'), Buffer.concat(chunks)); fs.writeFileSync(path.join(out, 'world.json'), JSON.stringify({ v: 1, textures: texs, models }));
console.log(USE.length, 'models', (off / 1e6).toFixed(2), 'MB', [...tex].join(' '));
