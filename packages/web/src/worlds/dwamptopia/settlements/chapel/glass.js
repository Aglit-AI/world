// =============================================================================
// World: chapel/glass.js
// The coloured windows of the Church of the Kept Light, and the colours they throw on its floor. Four tall windows and one round one, all our
// own pictures: a road, a ferry, a mountain and a mill, each with a lamp somebody left burning. No picture files: they are worked out here.
// The light on the floor needs no lamp: for every point of the floor the shader looks back along the sun and asks which pane it meets.
// =============================================================================
import * as THREE from 'three';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { NAVE, GLASS } from './plan.js';

const W = 1024, H = 256, CELL = 192, ROSE = 768;                  // one strip: four windows of 192, then the round one of 256
const C = { night: [38, 58, 150], blue: [58, 118, 214], sky: [112, 186, 236], teal: [36, 152, 158], green: [74, 164, 92], leaf: [142, 200, 84], gold: [255, 196, 62], pale: [255, 236, 178], coral: [240, 104, 84], rose: [226, 88, 138], plum: [126, 68, 172], lilac: [186, 150, 234], wood: [172, 92, 52], white: [244, 244, 255] };
const lamp = (u, v, x, y) => { const d = Math.hypot(u - x, (v - y) * 1.5); return d < 0.09 ? C.pale : d < 0.2 ? C.gold : null; };
/** u to the right, v up, both 0..1 -> a colour. */
const PICTURE = [
  (u, v, k) => { const hill = 0.34 + 0.1 * Math.sin(u * 4 + 0.4), road = 0.5 + 0.22 * Math.sin(v * 11) * (0.5 - v); return lamp(u, v, 0.62, 0.6) || (v < hill ? (Math.abs(u - road) < 0.17 - v * 0.3 ? C.pale : k > 0.5 ? C.green : C.leaf) : v < 0.72 ? (k > 0.5 ? C.plum : C.rose) : k > 0.4 ? C.night : C.blue); },
  (u, v, k) => lamp(u, v, 0.4, 0.56) || (v < 0.32 ? (k > 0.6 ? C.sky : k > 0.25 ? C.teal : C.blue) : v < 0.44 && Math.abs(u - 0.5) < 0.18 + (v - 0.32) * 1.7 ? C.wood : v < 0.6 ? (k > 0.5 ? C.gold : C.coral) : v < 0.78 ? (k > 0.5 ? C.coral : C.rose) : k > 0.5 ? C.lilac : C.plum),
  (u, v, k) => { const top = 0.7 - Math.abs(u - 0.46) * 1.15; return lamp(u, v, 0.74, 0.3) || (v < 0.17 ? (k > 0.5 ? C.green : C.teal) : v < top ? (v > top - 0.17 ? C.white : k > 0.5 ? C.lilac : C.plum) : v > 0.66 ? (k > 0.6 ? C.blue : C.night) : k > 0.5 ? C.sky : C.blue); },
  (u, v, k) => { const dx = u - 0.5, dy = (v - 0.6) * 1.33, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy), sail = r < 0.36 && Math.abs(Math.sin(a * 2 + 0.5)) < 0.34; return lamp(u, v, 0.5, 0.18) || (sail ? C.white : v < 0.3 ? (k > 0.55 ? C.gold : k > 0.2 ? C.leaf : C.coral) : v < 0.6 && Math.abs(dx) < 0.1 ? C.wood : k > 0.55 ? C.sky : C.blue); },
];
const PETAL = [C.coral, C.plum, C.blue, C.teal, C.rose, C.night];
function paint() {
  const d = new Uint8Array(W * H * 4); let s = 90210; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const put = (x, y, c, k) => { const o = (y * W + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = Math.min(255, c[i] * k); d[o + 3] = 255; }, LEAD = [26, 22, 36];
  for (let n = 0; n < 4; n++) {
    const nx = 6, ny = 11, P = []; for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const x = (i + 0.5 + (r() - 0.5) * 0.7) / nx, y = (j + 0.5 + (r() - 0.5) * 0.7) / ny; P.push({ x, y, c: PICTURE[n](Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)), r()), k: 0.86 + r() * 0.2 }); }
    for (let y = 0; y < H; y++) for (let x = 0; x < CELL; x++) {
      // Compare squared distances. Only the closest two seeds need actual
      // distances for the lead width, preserving the same drawing and grain.
      const u = x / CELL, v = y / H;
      let a = Infinity, b = Infinity, p = null;
      for (const q of P) {
        const dx = u - q.x, dy = (v - q.y) * 1.6, e = dx*dx + dy*dy;
        if (e < a) { b = a; a = e; p = q; } else if (e < b) b = e;
      }
      a = Math.sqrt(a); b = Math.sqrt(b);
      const edge = Math.abs(u - 0.5) > 0.472 || v < 0.016; put(n * CELL + x, y, b - a < 0.017 || edge ? LEAD : p.c, b - a < 0.017 || edge ? 1 : p.k * (0.92 + 0.12 * Math.sin(x * 0.21 + y * 0.13 + p.x * 40)));
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < 256; x++) {   // the round one: a flame in the middle, two rings of petals
    const u = (x + 0.5) / 128 - 1, v = (y + 0.5) / 128 - 1, R = Math.hypot(u, v), a = Math.atan2(u, v) / Math.PI / 2 + 1, out = R > 0.62, n = out ? 12 : 6, f = (a * n + (out ? 0.5 : 0)) % 1, i = Math.floor(a * n + (out ? 0.5 : 0)) % n, flame = Math.hypot(u * (1.5 + Math.max(0, v) * 2.4), v - 0.03) / 0.3;
    const lead = R > 0.95 || Math.abs(R - 0.62) < 0.018 || (R > 0.34 && Math.min(f, 1 - f) * R / n * 6.28 < 0.02) || Math.abs(R - 0.34) < 0.016 || (R < 0.34 && Math.abs(flame - 1) < 0.07);
    put(ROSE + x, y, lead ? LEAD : R < 0.34 ? (flame < 0.55 ? C.white : flame < 1 ? C.gold : C.coral) : out ? PETAL[(i * 5) % 6] : i % 2 ? C.gold : C.sky, lead ? 1 : 0.9 + 0.14 * Math.sin(R * 30 + i));
  }
  const t = new THREE.DataTexture(d, W, H); t.name = 'chapel-glass'; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
let tex = null; const glow = { in: { value: 0.6 }, out: { value: 0.1 } }, mats = {};
/** side 'in': seen from the benches, lit by the day. 'out': seen from the lane, lit by the lamps at night. */
export function glassMat(side) {
  if (mats[side]) return mats[side]; tex ||= paint();
  const m = pairMat('prop', null, { map: tex, detail: side === 'in' ? 0 : 0.001 }), base = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.customProgramCacheKey = () => key() + 'chapel' + side;
  m.onBeforeCompile = (s, r) => { base(s, r); s.uniforms.uPane = glow[side]; if (!s.fragmentShader.includes('outgoing += uEmis;')) throw new Error('chapel: shader changed'); s.fragmentShader = 'uniform float uPane;\n' + s.fragmentShader.replace('outgoing += uEmis;', 'outgoing = outgoing*.35 + tx.rgb*uPane;'); };
  return (mats[side] = m);
}
/** An arched pane (n 0..3) or the round one (n 4), facing +z, its middle bottom (or middle) at the origin. */
export function paneGeo(n) {
  let g, w = GLASS.w, h = GLASS.y1 - GLASS.y0;
  if (n === 4) g = new THREE.CircleGeometry(GLASS.rose.r, 28); else g = new THREE.ShapeGeometry(archShape(w, h), 10);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = n === 4 ? p.getX(i) / GLASS.rose.r / 2 + 0.5 : p.getX(i) / w + 0.5, v = n === 4 ? p.getY(i) / GLASS.rose.r / 2 + 0.5 : p.getY(i) / h; uv.setXY(i, n === 4 ? (ROSE + 1 + u * 254) / W : (n * CELL + 1 + u * (CELL - 2)) / W, v); }
  return g;
}
export function archShape(w, h, y = 0, x = 0, Kind = THREE.Shape) { const s = new Kind(), r = w / 2; s.moveTo(x - r, y); s.lineTo(x + r, y); s.lineTo(x + r, y + h - r); s.absarc(x, y + h - r, r, 0, Math.PI, false); s.lineTo(x - r, y); return s; }

/** The colours on the floor. light(sunDir in the church's frame, strength 0..1, night 0..1) each frame somebody is near. */
export function floorLight() {
  tex ||= paint(); const u = { tex: { value: tex }, sun: { value: new THREE.Vector3(0, 1, 0) }, k: { value: 0 }, warm: { value: 0 }, wz: { value: GLASS.z } }, f = (v) => v.toFixed(4);
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec3 P; void main() { P = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tex; uniform vec3 sun; uniform float k, warm; uniform float wz[4]; varying vec3 P;
      vec3 pane(vec2 q, float n) { vec2 e = smoothstep(vec2(0.), vec2(.09), q)*smoothstep(vec2(0.), vec2(.09), 1. - q); return textureLod(tex, vec2((n + .02 + q.x*.96)*${f(CELL / W)}, q.y), 1.6).rgb*e.x*e.y; }
      void main() { vec3 c = vec3(0.); float sx = sun.x > 0. ? 1. : -1.;
        { float t = (sx*${f(NAVE.W / 2)} - P.x)/sun.x; vec3 h = P + sun*t; float v = (h.y - ${f(GLASS.y0)})/${f(GLASS.y1 - GLASS.y0)};
          if (v > 0. && v < 1.) for (int i = 0; i < 4; i++) { float a = (h.z - wz[i])*-sx/${f(GLASS.w)} + .5; if (a <= 0. || a >= 1.) continue; float up = max(0., (v - ${f(1 - GLASS.w / 2 / (GLASS.y1 - GLASS.y0))})*${f((GLASS.y1 - GLASS.y0) / GLASS.w)}), r = length(vec2(a - .5, up)); c += pane(vec2(a, v), float(i))*(1. - smoothstep(.45, .5, r*step(.001, up))); } }
        if (sun.z < -.02) { float t = (${f(-NAVE.D / 2)} - P.z)/sun.z; vec3 h = P + sun*t; vec2 q = vec2(h.x, h.y - ${f(GLASS.rose.y)})/${f(GLASS.rose.r)}; if (length(q) < 1.) c += textureLod(tex, vec2(${f((ROSE + 128) / W)} + q.x*.122, q.y*.5 + .5), 1.6).rgb*(1. - smoothstep(.85, 1., length(q))); }
        float g = .9*exp(-dot(P.xz - vec2(0., -4.2), P.xz - vec2(0., -4.2))*.09) + .55*exp(-dot(P.xz - vec2(0., 2.1), P.xz - vec2(0., 2.1))*.16) + .4*exp(-dot(P.xz - vec2(0., -2.1), P.xz - vec2(0., -2.1))*.16);
        gl_FragColor = vec4(c*k + vec3(1., .58, .24)*g*warm, 1.); }` });
  return { mat: m, light(sun, k, warm) { u.sun.value.copy(sun); u.k.value = k; u.warm.value = warm; } };
}
export function lightPanes(day, lamps) { glow.in.value = 0.1 + 1.15 * day; glow.out.value = 0.06 + 0.8 * lamps; }
