// Minimal GLB reader / writer used by the offline bake tools (node only, no dependencies).
import { readFileSync } from 'node:fs';
const TYPES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
export function readGlb(path) {
  const b = readFileSync(path); const jl = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jl).toString('utf8'));
  const bin = b.subarray(20 + jl + 8, 20 + jl + 8 + b.readUInt32LE(20 + jl));
  return { json, bin };
}
export function accessor(g, i) {
  const a = g.json.accessors[i], v = g.json.bufferViews[a.bufferView], n = TYPES[a.type], out = new Float64Array(a.count * n);
  const size = { 5126: 4, 5123: 2, 5125: 4, 5121: 1, 5122: 2, 5120: 1 }[a.componentType], st = v.byteStride || size * n, o0 = (v.byteOffset || 0) + (a.byteOffset || 0);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = o0 + k * st + c * size;
    out[k * n + c] = a.componentType === 5126 ? g.bin.readFloatLE(o) : a.componentType === 5123 ? g.bin.readUInt16LE(o) : a.componentType === 5125 ? g.bin.readUInt32LE(o) : a.componentType === 5122 ? Math.max(-1, g.bin.readInt16LE(o) / 32767) : g.bin.readUInt8(o); }
  return out;
}
export function writeGlb(json, bin) {
  let j = Buffer.from(JSON.stringify(json)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]);
  bin = Buffer.concat([bin, Buffer.alloc((4 - bin.length % 4) % 4)]);
  const h = Buffer.alloc(20); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + bin.length, 8); h.writeUInt32LE(j.length, 12); h.write('JSON', 16);
  const b = Buffer.alloc(8); b.writeUInt32LE(bin.length, 0); b.write('BIN\0', 4);
  return Buffer.concat([h, j, b, bin]);
}
