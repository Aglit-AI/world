// Minimal stand-in for three.js so tools/smoke-toon.mjs can execute src/rendering/toon.js in Node (logic check only).
export const NearestFilter = 1003, RGBAFormat = 1023, FrontSide = 0, BackSide = 1, DoubleSide = 2, NormalBlending = 1, AdditiveBlending = 2, SRGBColorSpace = 'srgb', RepeatWrapping = 1000;
export class Color { constructor(c) { this.r = 1; this.g = 1; this.b = 1; if (c !== undefined) this.set(c); } set(c) { if (c && c.isColor) { this.r = c.r; this.g = c.g; this.b = c.b; return this; } if (typeof c === 'string') c = parseInt(c.replace('#', ''), 16); this.r = ((c >> 16) & 255) / 255; this.g = ((c >> 8) & 255) / 255; this.b = (c & 255) / 255; return this; } getHexString() { return ((1 << 24) + (Math.round(this.r * 255) << 16) + (Math.round(this.g * 255) << 8) + Math.round(this.b * 255)).toString(16).slice(1); } get isColor() { return true; } }
export class Vector3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
export class Euler { set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
export class Quaternion { setFromEuler() { return this; } }
export class Matrix4 { compose(p, q, s) { this.p = { ...p }; this.s = { ...s }; return this; } }
export class BufferAttribute { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getX(i) { return this.array[i * this.itemSize]; } getY(i) { return this.array[i * this.itemSize + 1]; } getZ(i) { return this.array[i * this.itemSize + 2]; } }
export class BufferGeometry { constructor() { this.attributes = {}; this.index = null; } setAttribute(n, a) { this.attributes[n] = a; return this; } getAttribute(n) { return this.attributes[n]; } setIndex(i) { this.index = i; } clone() { const g = new BufferGeometry(); for (const k in this.attributes) g.attributes[k] = new BufferAttribute(this.attributes[k].array.slice(), this.attributes[k].itemSize); return g; } toNonIndexed() { return this; }
  applyMatrix4(m) { const p = this.attributes.position; for (let i = 0; i < p.count; i++) { p.array[i * 3] = p.array[i * 3] * m.s.x + m.p.x; p.array[i * 3 + 1] = p.array[i * 3 + 1] * m.s.y + m.p.y; p.array[i * 3 + 2] = p.array[i * 3 + 2] * m.s.z + m.p.z; } return this; } computeVertexNormals() {} computeBoundingSphere() {} computeBoundingBox() {} dispose() {} }
class Mat { constructor(o = {}) { Object.assign(this, o); this.userData = {}; } }
export class MeshToonMaterial extends Mat {} export class MeshBasicMaterial extends Mat {}
export class DataTexture { constructor(d, w, h) { this.data = d; this.w = w; this.h = h; } }
export class CanvasTexture { constructor(c) { this.image = c; } }
export class Object3D { constructor() { this.children = []; this.userData = {}; this.frustumCulled = true; this.matrixAutoUpdate = true; } add(o) { this.children.push(o); o.parent = this; } traverse(f) { f(this); for (const c of this.children) c.traverse(f); } updateWorldMatrix() {} getWorldScale(v) { v.set(1, 1, 1); return v; } }
export class Mesh extends Object3D { constructor(g, m) { super(); this.geometry = g; this.material = m; this.isMesh = true; } }
export class InstancedMesh extends Mesh { constructor(g, m, n) { super(g, m); this.isInstancedMesh = true; this.count = n; this.instanceMatrix = { count: n }; } }
