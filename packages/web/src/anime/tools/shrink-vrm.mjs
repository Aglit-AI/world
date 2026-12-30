// Offline: turn a stock CC0 VRM into a compact game asset. Drops the 2048px thumbnail, shrinks textures (macOS `sips`), merges the
// ~60 hair primitives into one per material and drops morph normals. The VRM extension (humanoid, expressions, springs,
// materials) stays intact. Usage: node shrink-vrm.mjs <in.vrm> <out.vrm> [face-donor.vrm]
// (the donor's face texture replaces the original: all VRoid F00 faces share one UV layout, and it removes painted face markings)
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';
import { readGlb, writeGlb, accessor } from './glb.mjs';

const [src, dst, donor] = process.argv.slice(2);
const g = readGlb(src), j = g.json, vrm = j.extensions.VRM;
const tmp = mkdtempSync(join(tmpdir(), 'vrm-'));
const maxSize = (name) => (/_nml/.test(name) ? 512 : /_spe|_out|Matcap/.test(name) ? 256 : /Tops|Onepiece/.test(name) ? 1536 : 1024);

// thumbnail
if (vrm.meta.texture !== undefined && vrm.meta.texture >= 0) {
  const ti = vrm.meta.texture, ii = j.textures[ti].source;
  if (ti !== j.textures.length - 1 || ii !== j.images.length - 1) throw new Error('thumbnail is not the last texture');
  j.textures.pop(); j.images.pop(); vrm.meta.texture = -1;
}
/** Re-encode an RGBA8 PNG with the best of the five scanline filters per row and maximum deflate. */
function repack(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), bpp = { 6: 4, 2: 3 }[png[25]]; if (!bpp || png[24] !== 8 || png[28]) return png;
  const idat = []; for (let o = 8; o < png.length;) { const l = png.readUInt32BE(o), t = png.toString('latin1', o + 4, o + 8); if (t === 'IDAT') idat.push(png.subarray(o + 8, o + 8 + l)); o += 12 + l; }
  const raw = inflateSync(Buffer.concat(idat)), st = w * bpp, px = Buffer.alloc(st * h);
  const pae = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let i = 0; i < st; i++) { const a = i >= bpp ? px[y * st + i - bpp] : 0, b = y ? px[(y - 1) * st + i] : 0, c = y && i >= bpp ? px[(y - 1) * st + i - bpp] : 0;
    px[y * st + i] = raw[y * (st + 1) + 1 + i] + [0, a, b, (a + b) >> 1, pae(a, b, c)][f]; } }
  let opaque = bpp === 4; if (opaque) for (let i = 3; i < px.length; i += 4) if (px[i] < 255) { opaque = false; break; }
  const ob = opaque ? 3 : bpp, ost = w * ob, q = opaque ? Buffer.alloc(ost * h) : px;
  if (opaque) for (let i = 0, k = 0; i < px.length; i += 4) { q[k++] = px[i]; q[k++] = px[i + 1]; q[k++] = px[i + 2]; }
  const out = Buffer.alloc((ost + 1) * h), cand = [0, 1, 2, 3, 4].map(() => Buffer.alloc(ost));
  for (let y = 0; y < h; y++) { let best = 0, bs = Infinity; for (let f = 0; f < 5; f++) { let s = 0; for (let i = 0; i < ost; i++) { const a = i >= ob ? q[y * ost + i - ob] : 0, b = y ? q[(y - 1) * ost + i] : 0, c = y && i >= ob ? q[(y - 1) * ost + i - ob] : 0;
    const v = (q[y * ost + i] - [0, a, b, (a + b) >> 1, f === 4 ? pae(a, b, c) : 0][f]) & 255; cand[f][i] = v; s += v < 128 ? v : 256 - v; } if (s < bs) { bs = s; best = f; } }
    out[y * (ost + 1)] = best; cand[best].copy(out, y * (ost + 1) + 1); }
  const crcT = repack.t || (repack.t = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); let c = 0xffffffff; for (let i = 4; i < 8 + d.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); b.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + d.length); return b; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ob === 4 ? 6 : 2;
  const r = Buffer.concat([png.subarray(0, 8), chunk('IHDR', ih), chunk('IDAT', deflateSync(out, { level: 9, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]);
  return r;
}
const bytesOf = (bv) => { const v = j.bufferViews[bv]; return g.bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); };
const chunks = [], views = []; let at = 0;
const push = (buf, extra) => { const pad = (4 - at % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); at += pad; } views.push(Object.assign({ buffer: 0, byteOffset: at, byteLength: buf.length }, extra)); chunks.push(buf); at += buf.length; return views.length - 1; };

// geometry: merge primitives that share a material and the same vertex buffers, drop morph normals, keep used accessors only
const keep = new Map(), acc = [];
const useAcc = (i) => { if (keep.has(i)) return keep.get(i); const a = Object.assign({}, j.accessors[i]); const v = j.bufferViews[a.bufferView]; const old = a.bufferView; if (old !== undefined) { a.bufferView = viewFor(old, v); } acc.push(a); keep.set(i, acc.length - 1); return acc.length - 1; };
const vmap = new Map(); const viewFor = (i, v) => { if (!vmap.has(i)) { const e = {}; if (v.byteStride) e.byteStride = v.byteStride; if (v.target) e.target = v.target; vmap.set(i, push(bytesOf(i), e)); } return vmap.get(i); };
for (const m of j.meshes) {
  const by = new Map(); for (const p of m.primitives) { const k = p.material + '/' + JSON.stringify(p.attributes); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
  const prims = [];
  for (const list of by.values()) {
    const p = Object.assign({}, list[0]); p.attributes = Object.fromEntries(Object.entries(p.attributes).map(([k, i]) => [k, useAcc(i)]));
    if (p.targets) p.targets = p.targets.map((t) => ({ POSITION: useAcc(t.POSITION) }));
    if (list.length === 1) p.indices = useAcc(p.indices);
    else { const idx = []; for (const q of list) for (const x of accessor(g, q.indices)) idx.push(x); const a = new Uint32Array(idx); acc.push({ bufferView: push(Buffer.from(a.buffer), { target: 34963 }), componentType: 5125, count: a.length, type: 'SCALAR' }); p.indices = acc.length - 1; }
    prims.push(p);
  }
  m.primitives = prims;
}
for (const s of j.skins) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = useAcc(s.inverseBindMatrices);
const report = [];
let donorFace = null;
if (donor) { const d = readGlb(donor), im = d.json.images.find((x) => /_Face_00$/.test(x.name)), v = d.json.bufferViews[im.bufferView]; donorFace = d.bin.subarray(v.byteOffset, v.byteOffset + v.byteLength); }
j.images.forEach((im, i) => {
  let b = Buffer.from(donorFace && /_Face_00$/.test(im.name) ? donorFace : bytesOf(im.bufferView)); const w = b.readUInt32BE(16), h = b.readUInt32BE(20), mx = maxSize(im.name || ''), was = b.length;
  if (Math.max(w, h) > mx) { const f = join(tmp, i + '.png'); writeFileSync(f, b); execFileSync('sips', ['-Z', String(mx), f], { stdio: 'ignore' }); b = readFileSync(f); }
  b = repack(b); im.bufferView = push(b); im.mimeType = 'image/png'; if (was > 90000) report.push(im.name + ' ' + w + 'x' + h + ' ' + (was >> 10) + 'K -> ' + b.readUInt32BE(16) + 'x' + b.readUInt32BE(20) + ' ' + (b.length >> 10) + 'K');
});
j.accessors = acc; j.bufferViews = views; const bin = Buffer.concat(chunks); j.buffers = [{ byteLength: bin.length }];
const out = writeGlb(j, bin); writeFileSync(dst, out); rmSync(tmp, { recursive: true });
// verify: re-read and compare what the runtime relies on
const c = readGlb(dst), v2 = c.json.extensions.VRM, o = readGlb(src).json;
const same = (a, b, n) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('changed: ' + n); };
same(v2.humanoid, o.extensions.VRM.humanoid, 'humanoid'); same(v2.blendShapeMaster, o.extensions.VRM.blendShapeMaster, 'expressions'); same(v2.secondaryAnimation, o.extensions.VRM.secondaryAnimation, 'springs'); same(v2.materialProperties, o.extensions.VRM.materialProperties, 'materials'); same(c.json.nodes, o.nodes, 'nodes');
console.log(dst.split('/').pop(), (out.length / 1e6).toFixed(2) + ' MB', 'prims', c.json.meshes.map((m) => m.primitives.length).join('/'), '\n   ' + report.join('\n   '));
