// =============================================================================
// gearmodel.js - what a forged weapon looks like, on the forge's stage and in a hero's hands.
// =============================================================================
import * as THREE from 'three';
import { toonMat } from '../../../rendering/toon.js';
import { ELEMENT_TINT } from './gearparts.js';

const forge = (hex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(hex), roughness: 0.55, metalness: 0.35, flatShading: true }, o));
// in the world the weapon is lit like everything else there (toon.js); on the forge's own stage it gets that stage's lights
const world = (hex, o = {}) => toonMat(hex, o.emissive ? { emissive: '#' + o.emissive.getHexString(), emissiveIntensity: Math.min(0.6, o.emissiveIntensity || 0) } : {});
let mat = forge;

/** Outline of a blade of a given shape, base at y=0, tip at y=len. */
function bladeShape(shape, len, w) {
  const s = new THREE.Shape();
  const h = w / 2;
  if (shape === 'leaf') {
    s.moveTo(-h * 0.6, 0); s.quadraticCurveTo(-h * 1.6, len * 0.55, 0, len); s.quadraticCurveTo(h * 1.6, len * 0.55, h * 0.6, 0);
  } else if (shape === 'curved') {
    s.moveTo(-h, 0); s.quadraticCurveTo(-h + w * 0.9, len * 0.6, w * 0.9, len); s.quadraticCurveTo(h + w * 0.8, len * 0.45, h, 0);
  } else if (shape === 'hooked') {
    s.moveTo(-h, 0); s.lineTo(-h, len * 0.82); s.lineTo(-h - w * 0.7, len * 0.9); s.lineTo(0, len); s.lineTo(h, len * 0.8); s.lineTo(h, 0);
  } else if (shape === 'jagged') {
    s.moveTo(-h, 0);
    for (let i = 1; i <= 5; i++) s.lineTo(i % 2 ? -h * 1.45 : -h, len * 0.17 * i);
    s.lineTo(0, len);
    for (let i = 5; i >= 1; i--) s.lineTo(i % 2 ? h * 1.45 : h, len * 0.17 * i);
    s.lineTo(h, 0);
  } else if (shape === 'crown') {
    s.moveTo(-h, 0); s.lineTo(-h * 1.3, len * 0.8); s.lineTo(-h * 0.9, len * 0.9); s.lineTo(-h * 0.5, len * 0.84); s.lineTo(0, len);
    s.lineTo(h * 0.5, len * 0.84); s.lineTo(h * 0.9, len * 0.9); s.lineTo(h * 1.3, len * 0.8); s.lineTo(h, 0);
  } else {
    const tip = shape === 'fine' ? 0.16 : shape === 'heavy' || shape === 'broad' ? 0.06 : 0.11;
    s.moveTo(-h, 0); s.lineTo(-h, len * (1 - tip)); s.lineTo(0, len); s.lineTo(h, len * (1 - tip)); s.lineTo(h, 0);
  }
  s.lineTo(-h, 0);
  return s;
}

const mixed = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
/** A ground edge around a darker middle, a line of the element's light down it, and rivets of the trim. */
function blade(g, s, len, w, y, elemTint) {
  const lit = mixed(s.tint, '#ffffff', 0.42), core = mixed(s.tint, '#241f3d', 0.28);
  const layer = (k, l, d, m, y0 = 0) => { const q = new THREE.ExtrudeGeometry(bladeShape(s.shape, len * l, w * k), { depth: d, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014 * k, bevelSegments: 1, curveSegments: 12 }); q.translate(0, y + y0, -d / 2); const o = new THREE.Mesh(q, m); g.add(o); return o; };
  layer(1, 1, 0.012, mat(lit)); layer(0.62, 0.86, 0.03, mat(core), 0.0);
  const line = new THREE.Mesh(new THREE.CapsuleGeometry(w * 0.055, len * 0.5, 4, 8), mat(elemTint, { emissive: new THREE.Color(elemTint), emissiveIntensity: 0.9 })); line.scale.z = 1.1; line.position.set(s.shape === 'curved' ? w * 0.18 : 0, y + len * 0.36, 0); line.scale.z = 0.055 / (w * 0.055) * 0.55; line.userData.noOutline = true; g.add(line);
  if (s.shape === 'heavy' || s.shape === 'broad') for (const t of [0.16, 0.3, 0.44]) for (const x of [1, -1]) { const r = new THREE.Mesh(new THREE.SphereGeometry(w * 0.07, 8, 6), mat(trimOf(s))); r.position.set(x * w * 0.36, y + len * t, 0); r.scale.z = 1.6; g.add(r); }
}
const trimOf = (s) => (s.colour === s.tint ? mixed(s.tint, '#ffcf70', 0.62) : s.colour);
/** Cord or leather around a handle. */
function wrapped(g, s, y0, y1, r, m) { const n = s.wrap === 'corded' ? 9 : s.wrap === 'scaled' ? 6 : s.wrap === 'carved' ? 3 : 5; for (let i = 0; i < n; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, r * 0.3, 6, 14), m); o.position.y = y0 + (y1 - y0) * (i + 0.5) / n; o.rotation.set(Math.PI / 2, s.wrap === 'scaled' || s.wrap === 'carved' ? 0 : 0.28, 0); g.add(o); } }

function gemMesh(elem, r) {
  const c = ELEMENT_TINT[elem || 'none'];
  return new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), mat(elem ? mixed(c, '#ffffff', 0.3) : c, { emissive: new THREE.Color(c), emissiveIntensity: elem ? 0.9 : 0.15, metalness: 0.1, roughness: 0.3 }));
}

/** What a design looks like, small enough to tell others: [shape, wrap, head colour, trim colour, element]. */
export const armOf = (s) => [s.shape, s.wrap, s.tint, s.colour, s.elem || 'none'];
const WRAP_TINT = { carved: '#6e5a44', corded: '#a08a62', scaled: '#4f7f78', wrapped: '#5a4a3a', bound: '#4a3a52' };

/** A model of a weapon: s = { type, shape, wrap, tint, colour, elem, reach }. Sizes roughly in metres. floating: a focus without its handle. */
export function buildModel(s, { toon = false, floating = false } = {}) { mat = toon ? world : forge; try { return build(s, floating); } finally { mat = forge; } }
function build(s, floating) {
  const mHead = mat(mixed(s.tint, '#ffffff', 0.12), { metalness: 0.6, roughness: 0.35 });
  const mTrim = mat(trimOf(s), { metalness: 0.5, roughness: 0.45 }), glow = ELEMENT_TINT[s.elem || 'none'], light = s.elem ? mixed(glow, '#ffffff', 0.35) : mixed(s.tint, '#ffffff', 0.6);
  const mGrip = mat(WRAP_TINT[s.wrap] || '#5a4a3a', { metalness: 0.05, roughness: 0.85 });
  const g = new THREE.Group();
  const reach = s.reach || 1, heavy = s.shape === 'heavy' || s.shape === 'broad';
  const cyl = (r1, r2, h, m, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  if (s.type === 'sword') {
    const len = 1.05 * reach, w = heavy ? 0.2 : s.shape === 'fine' ? 0.085 : 0.13;
    blade(g, s, len, w, 0.04, light);
    const gw = w * 1.25 + 0.06; for (const x of [1, -1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(gw * 0.7 * x, -0.02, 0), new THREE.Vector3(gw * x, heavy ? 0.03 : 0.085, 0)), arm = new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.024, 8), mTrim), end = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 9), mTrim); end.position.set(gw * x, heavy ? 0.03 : 0.085, 0); g.add(arm, end); }
    const boss = cyl(0.052, 0.052, 0.07, mTrim, 14); boss.rotation.x = Math.PI / 2; g.add(boss);
    const hilt = cyl(0.026, 0.03, 0.27, mGrip); hilt.position.y = -0.16; g.add(hilt); wrapped(g, s, -0.28, -0.05, 0.029, mat(mixed(WRAP_TINT[s.wrap] || '#5a4a3a', '#ffffff', 0.22)));
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.043, 14, 10), mTrim); pommel.position.y = -0.32; g.add(pommel);
    const gem = gemMesh(s.elem, 0.032); gem.position.set(0, 0, 0.045); g.add(gem);
    g.position.y = -0.3;
  } else if (s.type === 'glaive') {
    const haft = cyl(0.024, 0.028, 1.55 * reach, mGrip); haft.position.y = -0.2; g.add(haft);
    const top = 0.575 * reach;
    const collar = cyl(0.045, 0.04, 0.08, mTrim); collar.position.y = top; g.add(collar);
    blade(g, s, 0.56, heavy ? 0.21 : 0.15, top + 0.03, light); wrapped(g, s, -0.42, -0.1, 0.027, mat(mixed(WRAP_TINT[s.wrap] || '#5a4a3a', '#ffffff', 0.22)));
    for (const x of [1, -1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.13, 8), mTrim); f.position.set(0.075 * x, top + 0.03, 0); f.rotation.z = -1.15 * x; g.add(f); }
    const butt = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 8), mTrim); butt.rotation.x = Math.PI; butt.position.y = -0.2 - 0.775 * reach - 0.04; g.add(butt);
    const gem = gemMesh(s.elem, 0.03); gem.position.set(0, top, 0.045); g.add(gem);
    g.position.y = -0.15;
  } else if (s.type === 'bow') {
    // the string sits where the hero's hand draws it (anime/vrmhero.js addBowString), so every bow has the same span
    const half = 0.62, th = heavy ? 0.03 : 0.022, belly = s.shape === 'curved' || s.shape === 'hooked' ? 0.05 : heavy ? -0.02 : 0.015, xEnd = -0.307;
    for (const sgn of [1, -1]) {
      const pts = [[0, 0.1], [-0.03 + belly, half * 0.5], [-0.15 + belly, half * 0.82], [xEnd, half]]; if (s.shape === 'hooked' || s.shape === 'crown') pts.push([xEnd + 0.035, half + 0.07]);
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y * sgn, 0)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, th, 6, false), mHead));
      const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.028, 0), mTrim);
      tip.position.copy(curve.getPoint(1)); g.add(tip);
    }
    g.add(cyl(0.032, 0.032, 0.22, mGrip)); wrapped(g, s, -0.1, 0.1, 0.034, mat(mixed(WRAP_TINT[s.wrap] || '#5a4a3a', '#ffffff', 0.22)));
    for (const y of [0.13, -0.13]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.012, 8, 16), mTrim); c.rotation.x = Math.PI / 2; c.position.y = y; g.add(c); }
    const str = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(xEnd, half, 0), new THREE.Vector3(xEnd, -half, 0)]);
    g.add(new THREE.Line(str, new THREE.LineBasicMaterial({ color: 0xe8e1cf })));
    const gem = gemMesh(s.elem, 0.03); gem.position.set(0.04, 0, 0); g.add(gem);
    g.position.x = floating ? 0 : 0.15;
  } else {
    // focus: a handle and a lens ring with the core floating in it
    if (!floating) { const handle = cyl(0.026, 0.034, 0.5, mGrip); handle.position.y = -0.3; g.add(handle); const cap = cyl(0.05, 0.035, 0.07, mTrim); cap.position.y = -0.02; g.add(cap); }
    else { const b = cyl(0.03, 0.012, 0.07, mTrim); b.position.y = 0.0; g.add(b); }
    const r = 0.17 * reach, spiky = s.shape === 'jagged' || s.shape === 'crown';
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, heavy ? 0.035 : 0.024, 10, spiky ? 7 : 36), mHead);
    ring.position.y = 0.05 + r; g.add(ring);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(r * 0.68, 0.011, 8, 30), mTrim); inner.position.y = 0.05 + r; inner.rotation.y = 0.9; g.add(inner);
    if (spiky) for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i - 2) * 0.45, sp = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 5), mHead);
      sp.position.set(Math.cos(a) * (r + 0.04), 0.05 + r + Math.sin(a) * (r + 0.04), 0); sp.rotation.z = a - Math.PI / 2; g.add(sp);
    }
    const gem = gemMesh(s.elem, 0.06); gem.position.y = 0.05 + r; gem.userData.spin = true; g.add(gem);
    g.position.y = -0.05;
  }
  return g;
}
