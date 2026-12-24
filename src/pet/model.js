// =============================================================================
// Aglitica: pet/model.js
// buildSlime(look): one slime that looks as asked. Shapes are shared by all slimes; colours and the painted pattern are its own.
// Draws: body, its ink line, face, droplet, shadow, and two more when it wears something. figure.root stands at the ground, face to +z.
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, outlineMat, outlineGeometry, part, mergeGeometries } from '../toon.js';
import { cleanLook, hexToHsl, hslToHex, luminance } from './look.js';
import { wearShape, keepsCurl, dropPlace, showsShine, sweep } from './wear.js';

export const SCALE = 1.02;                                   // a slime of size 1 is 0.96 m wide
const INK = '#30182b', GLEAM = '#fff7f0', clock = { value: 0 };
const radius = (v) => 0.45 * Math.sin(Math.PI * v) * (1.12 - 0.28 * v);

function bodyShape(curlK) {                                  // the jelly of anime/slimes.js, with places for a painted pattern
  const around = 32, up = 26, p = [], uv = [], idx = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
    const v = j / up, a = i / around * Math.PI * 2, r = radius(v), curl = Math.pow(v, 8) * curlK;
    p.push(r * Math.sin(a) - 0.32 * curl, 0.32 * (1 - Math.cos(Math.PI * v)) + 0.09 * curl, r * Math.cos(a)); uv.push(i / around, v);
  }
  for (let j = 0; j < up; j++) for (let i = 0; i < around; i++) { const a = j * (around + 1) + i, b = a + around + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, d = new THREE.Vector3(), e = new THREE.Vector3();
  for (let j = 0; j <= up; j++) { const a = j * (around + 1), b = a + around; d.fromBufferAttribute(n, a).add(e.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, d.x, d.y, d.z); n.setXYZ(b, d.x, d.y, d.z); }
  return g;
}

// ---------- the face ----------
const ball = new THREE.SphereGeometry(1, 14, 10);
/** How far the skin stands out in front at (x, y). */
const front = (x, y) => { const v = Math.acos(1 - Math.min(0.62, Math.max(0.02, y)) / 0.32) / Math.PI, r = radius(v); return Math.sqrt(Math.max(0.0004, r * r - x * x)); };
const dab = (c, x, y, sx, sy, out = 0, deep = 0.014) => { const z = front(x, y); return part(part(ball, c, { sx, sy, sz: deep }), null, { x: x * (1 + out), y, z: z * (1 + out), ry: Math.atan2(x, z), rx: -(y - 0.3) * 1.5 }); };
const line = (pts, r = 0.011, c = INK) => sweep(pts.map(([x, y]) => { const z = front(x, y), k = 1.012; return [x * k, y, z * k, r]; }), c, { sides: 6, steps: 16 });
const both = (fn) => [-1, 1].flatMap(fn);
const EX = 0.158, EY = 0.393;
const EYES = {
  bead: () => both((s) => [part(ball, INK, { x: s * EX, y: EY, z: 0.374, sx: 0.048, sy: 0.063, sz: 0.044 }), part(ball, GLEAM, { x: s * EX - 0.013, y: EY + 0.019, z: 0.413, sx: 0.016, sy: 0.017, sz: 0.01 })]),
  wide: () => both((s) => [dab(INK, s * 0.2, EY, 0.078, 0.086, 0, 0.034), dab(GLEAM, s * 0.2 - 0.024, EY + 0.032, 0.027, 0.029, 0.075), dab(GLEAM, s * 0.2 + 0.026, EY - 0.034, 0.013, 0.014, 0.075)]),
  star: () => both((s) => { const x = s * 0.196, g = [dab(INK, x, EY, 0.07, 0.077, 0, 0.034)]; for (const [a, b] of [[0.044, 0.0085], [0.0085, 0.05], [0.021, 0.022]]) g.push(dab('#ffe28a', x, EY + 0.004, a, b, 0.08, 0.008)); return g; }),
  sleepy: () => both((s) => [dab(INK, s * EX, EY - 0.014, 0.056, 0.036, 0, 0.034), dab(GLEAM, s * EX - 0.018, EY - 0.008, 0.013, 0.011, 0.075), line([[s * EX - 0.072, EY + 0.012], [s * EX, EY + 0.024], [s * EX + 0.072, EY + 0.012]], 0.0125)]),
  tall: () => both((s) => [dab(INK, s * 0.158, EY, 0.036, 0.084, 0, 0.034), dab(GLEAM, s * 0.158 - 0.007, EY + 0.037, 0.014, 0.021, 0.08)]),
  dot: () => both((s) => [dab(INK, s * 0.176, EY - 0.008, 0.029, 0.031, 0, 0.026)]),
};
const CURL = [[-0.118, 0.295], [-0.065, 0.259], [0, 0.284], [0.065, 0.259], [0.118, 0.295]];
const grin = () => [dab('#7a2338', 0, 0.272, 0.074, 0.046, -0.004, 0.02), dab('#ff8a94', 0, 0.25, 0.043, 0.02, 0.022, 0.014), line([[-0.082, 0.297], [0, 0.306], [0.082, 0.297]])];
const MOUTHS = {
  curl: () => [line(CURL, 0.01)], grin, line: () => [line([[-0.055, 0.276], [0, 0.274], [0.055, 0.276]], 0.011)],
  tooth: () => [line([[-0.1, 0.292], [-0.05, 0.27], [0, 0.265], [0.05, 0.27], [0.1, 0.292]], 0.0105), dab(INK, 0.05, 0.252, 0.025, 0.028, 0.004, 0.01), dab('#fffdf4', 0.05, 0.255, 0.016, 0.021, 0.02, 0.01)],
  oh: () => [dab('#5a1c30', 0, 0.272, 0.03, 0.035, 0, 0.018)],
  tongue: () => [dab('#ff7f8e', 0.018, 0.244, 0.034, 0.034, 0.008, 0.018), line([[-0.085, 0.288], [-0.03, 0.269], [0.03, 0.268], [0.085, 0.288]], 0.0105), line([[0.018, 0.257], [0.018, 0.238]], 0.004, '#c94f62')],
};
const shut = (dir) => both((s) => [line([[s * EX - 0.056, EY - 0.014 * dir], [s * EX, EY + 0.026 * dir], [s * EX + 0.056, EY - 0.014 * dir]], 0.0135)]);
const CHEEKS = {
  none: () => [], rosy: () => both((s) => [dab('#f4617f', s * 0.298, 0.283, 0.05, 0.03, 0.002, 0.008)]),
  freckles: () => both((s) => [[0.25, 0.302], [0.3, 0.29], [0.272, 0.268]].map(([x, y]) => dab('#96483f', s * x, y, 0.0105, 0.0105, 0.004, 0.007))),
  strokes: () => both((s) => [0, 1, 2].map((i) => { const x = s * 0.29 + (i - 1) * 0.032; return line([[x - 0.01, 0.268], [x + 0.01, 0.3]], 0.0065, '#e0446a'); })),
};
/** calm | blink | happy | worry | sleep */
const MOODS = {
  calm: (l) => [...EYES[l.eyes](), ...MOUTHS[l.mouth]()], blink: (l) => [...shut(-0.6), ...MOUTHS[l.mouth]()], happy: () => [...shut(1.25), ...grin()],
  worry: (l) => [...EYES[l.eyes](), ...both((s) => [line([[s * 0.13, 0.482], [s * 0.18, 0.474], [s * 0.232, 0.452]], 0.011)]), line([[-0.075, 0.268], [-0.038, 0.284], [0, 0.266], [0.038, 0.284], [0.075, 0.268]], 0.0105)],
  sleep: () => [...shut(-1), dab('#5a1c30', 0, 0.272, 0.019, 0.021, 0, 0.014)],
};
const faces = new Map();
function faceShape(l, mood) {
  const key = (mood === 'happy' || mood === 'sleep' ? '' : l.mouth + (mood === 'blink' ? '' : l.eyes)) + mood + l.cheeks + (showsShine(l.hat) ? '+' : '-') + (l.finish === 'clear' ? 'o' : ''), hit = faces.get(key); if (hit) return hit;
  const g = [...MOODS[mood](l), ...CHEEKS[l.cheeks]()]; if (showsShine(l.hat)) g.push(part(ball, GLEAM, { x: 0.122, y: 0.529, z: 0.264, sx: 0.041, sy: 0.032, sz: 0.03 }), part(ball, GLEAM, { x: 0.207, y: 0.497, z: 0.247, sx: 0.019, sy: 0.019, sz: 0.021 }));
  if (l.finish === 'clear') for (const [x, y, z, s] of [[0.13, 0.44, -0.05, 0.032], [0.2, 0.36, -0.12, 0.02], [-0.02, 0.5, 0.02, 0.024], [-0.21, 0.22, 0.05, 0.026], [0.06, 0.16, 0.12, 0.018], [-0.12, 0.33, -0.1, 0.016]]) g.push(part(ball, GLEAM, { x, y, z, s }));          // air caught in the jelly
  const geo = mergeGeometries(g); if (faces.size > 60) { const [k, old] = faces.entries().next().value; faces.delete(k); old.dispose(); } faces.set(key, geo); return geo;
}

// ---------- skin ----------
const PW = 512, PH = 256;
const at = (a, v) => [((a / (Math.PI * 2)) % 1 + 1) % 1 * PW, (1 - v) * PH];
/** Draw at angle a (0 = the face) and height v, as wide as it should look there, and again across the seam. */
function stamp(c, a, v, fn) { const [x, y] = at(a, v), k = PW / (Math.PI * 2 * Math.max(0.09, radius(v))), u = PH / 1.35; for (const o of [-PW, 0, PW]) { c.save(); c.translate(x + o, y); c.scale(k, u); fn(c); c.restore(); } }
const dot = (r) => (c) => { c.beginPath(); c.ellipse(0, 0, r, r, 0, 0, 7); c.fill(); };
const star = (r, t) => (c) => { c.rotate(t); c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.5 : r, a = i / 10 * Math.PI * 2; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.3; c.stroke(); c.fill(); };
const PAINT = {
  spots(c) { for (const [a, v, r] of [[1.0, 0.7, 0.085], [1.62, 0.5, 0.105], [2.25, 0.72, 0.07], [2.5, 0.42, 0.075], [3.2, 0.6, 0.11], [3.95, 0.4, 0.08], [4.1, 0.74, 0.075], [4.7, 0.55, 0.1], [5.35, 0.72, 0.06], [1.12, 0.35, 0.05], [5.25, 0.34, 0.06], [3.1, 0.84, 0.05], [0.1, 0.76, 0.05], [2.05, 0.3, 0.05], [3.4, 0.3, 0.06]]) stamp(c, a, v, dot(r)); },
  bands(c) { for (const [v, h] of [[0.86, 0.045], [0.72, 0.05], [0.32, 0.055], [0.18, 0.05]]) { c.beginPath(); for (let x = 0; x <= PW; x += 8) c.lineTo(x, (1 - v - h) * PH + 3 * Math.sin(x / PW * Math.PI * 6 + v * 9)); for (let x = PW; x >= 0; x -= 8) c.lineTo(x, (1 - v + h) * PH + 3 * Math.sin(x / PW * Math.PI * 6 + v * 9 + 0.7)); c.fill(); } },
  belly(c) { stamp(c, 0, 0.3, (q) => { q.beginPath(); q.ellipse(0, 0.06, 0.32, 0.3, 0, 0, 7); q.fill(); }); },
  dipped(c) { c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= PW; x += 4) { const u = x / PW * Math.PI * 2; c.lineTo(x, PH * (0.29 + 0.045 * Math.sin(u * 5 + 0.6) + 0.02 * Math.sin(u * 3))); } c.lineTo(PW, 0); c.fill(); },
  stars(c) { for (const [a, v, r, t] of [[1.05, 0.66, 0.085, 0.2], [1.75, 0.44, 0.1, -0.3], [2.45, 0.68, 0.075, 0.5], [3.1, 0.45, 0.11, 0.1], [3.8, 0.7, 0.085, -0.2], [4.45, 0.46, 0.1, 0.35], [5.2, 0.67, 0.085, -0.15], [0.08, 0.77, 0.05, 0.1], [1.15, 0.33, 0.05, 0.4], [5.15, 0.33, 0.05, 0.1], [2.4, 0.3, 0.05, 0], [3.85, 0.3, 0.05, 0.3]]) stamp(c, a, v, star(r, t)); },
  swirl(c) { c.lineWidth = 15; c.lineCap = 'round'; for (let i = -4; i < 5; i++) { c.beginPath(); for (let k = 0; k <= 60; k++) { const v = 0.08 + k / 60 * 0.9; c.lineTo(i * PW / 4 + PW * 0.17 + v * PW * 0.36 + 9 * Math.sin(v * 9), (1 - v) * PH); } c.stroke(); } },
};
const HOOK = '#include <opaque_fragment>';
/** toon.js material with one more step at the end of its own shader. The key keeps three.js from mixing the programs up. */
function finishMat(finish, map) {
  const m = toonMat('#ffffff', { unique: true, emissive: '#ffffff', emissiveIntensity: 0.3, transparent: finish === 'clear' }), base = m.onBeforeCompile; if (map) m.map = map;
  if (finish === 'solid') return m;
  const code = finish === 'clear'
    ? `float petF = 1.0 - saturate( dot( normalize( vViewPosition ), normal ) );
diffuseColor.a = 0.44 + 0.5 * smoothstep( 0.3, 0.85, petF );
outgoingLight *= 1.08 - 0.42 * smoothstep( 0.62, 0.95, petF );
`
    : `float petF = 1.0 - saturate( dot( normalize( vViewPosition ), normal ) );
vec3 petP = 0.5 + 0.5 * cos( 6.2832 * ( petF * 0.95 + normal.y * 0.3 + normal.x * 0.12 + uPet * 0.05 + vec3( 0.0, 0.33, 0.67 ) ) );
outgoingLight = mix( outgoingLight, outgoingLight * ( 0.55 + 0.9 * petP ) + 0.05 * petP, 0.62 );
outgoingLight += 0.3 * smoothstep( 0.93, 0.965, sin( petF * 5.0 + normal.y * 4.0 - uPet * 0.9 ) ) * ( 1.0 - petF ) * smoothstep( 0.0, 0.35, normal.y );
`;
  m.onBeforeCompile = (s, r) => { base(s, r); s.uniforms.uPet = clock; s.fragmentShader = 'uniform float uPet;\n' + s.fragmentShader.replace(HOOK, code + HOOK); };
  m.customProgramCacheKey = () => 'pet-' + finish; return m;
}
/** The ink line takes the hue of the body, from a small set so that trying colours does not pile up materials. */
function inkFor(hex) { const [h, s] = hexToHsl(hex); return hslToHex(Math.round(h / 30) * 30 % 360, s < 0.18 ? 0.12 : 0.5, 0.235); }

let kit = null;
function shared() {
  if (kit) return kit;
  const shadow = new THREE.CircleGeometry(0.4, 20); shadow.rotateX(-Math.PI / 2);
  kit = {
    curled: bodyShape(1), round: bodyShape(0), shadow, drop: part(ball, '#ffffff', { s: 0.079 }), gleam: part(ball, GLEAM, { x: -0.023, y: 0.029, z: 0.068, sx: 0.018, sy: 0.018, sz: 0.011 }),
    paint: toonMat('#ffffff', { vertexColors: true }), shade: new THREE.MeshBasicMaterial({ color: 0x3a2a4a, transparent: true, opacity: 0.22, depthWrite: false }), wearInk: outlineMat(0.0125, '#3a2436'),
  };
  return kit;
}

/** One slime. figure: { root, body, look, setLook(look), setMood(mood), squash(k), lift, glow(k), dispose() } */
export function buildSlime(look) {
  const K = shared(), root = new THREE.Group(), body = new THREE.Group(), blank = new THREE.BufferGeometry();
  const skin = new THREE.Mesh(K.curled, null), hull = new THREE.Mesh(K.curled, outlineMat(0.016, INK)), face = new THREE.Mesh(blank, K.paint), drop = new THREE.Mesh(K.drop, null), wear = new THREE.Mesh(blank, K.paint), wearHull = new THREE.Mesh(blank, K.wearInk), shadow = new THREE.Mesh(K.shadow, K.shade);
  root.name = 'Pet slime'; skin.castShadow = drop.castShadow = true; shadow.position.y = 0.02; hull.userData.isOutline = wearHull.userData.isOutline = true; hull.raycast = wearHull.raycast = () => {};
  body.add(skin, hull, face, drop, wear, wearHull); root.add(body, shadow);
  let mats = null, tex = null, canvas = null, painted = '', mood = 'calm', glow = 0;
  const fig = {
    root, body, drop, shadow, look: null, dropAt: [-0.45, 0.76, 0],
    /** Change the look. Cheap enough to call on every move of a slider. */
    setLook(next) {
      const l = cleanLook(next), was = fig.look; fig.look = l;
      if (!was || was.finish !== l.finish || (was.pattern === 'plain') !== (l.pattern === 'plain')) {
        if (mats) for (const m of mats) m.dispose(); if (l.pattern !== 'plain' && !tex) { canvas = Object.assign(document.createElement('canvas'), { width: PW, height: PH }); tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; painted = ''; }
        mats = [finishMat(l.finish, l.pattern === 'plain' ? null : tex), finishMat(l.finish, null)]; skin.material = mats[0]; drop.material = mats[1];
      }
      if (l.pattern !== 'plain') { const sig = l.body + l.mark + l.pattern; if (sig !== painted) { painted = sig; const c = canvas.getContext('2d'); c.fillStyle = l.body; c.fillRect(0, 0, PW, PH); c.fillStyle = c.strokeStyle = l.mark; PAINT[l.pattern](c); tex.needsUpdate = true; } }
      mats[0].color.set(l.pattern === 'plain' ? l.body : '#ffffff'); mats[1].color.set(l.pattern === 'dipped' ? l.mark : l.body);
      const [h, s, li] = hexToHsl(l.body); for (const m of mats) m.emissive.set(hslToHex(h, s, Math.max(0.2, li * 0.86)));          // light of its own, as the wild ones have
      fig.glow(glow);
      const curl = keepsCurl(l.hat); skin.geometry = curl ? K.curled : K.round; hull.geometry = outlineGeometry(skin.geometry); hull.material = outlineMat(0.016, inkFor(l.body)); hull.visible = l.finish !== 'clear';
      fig.dropAt = dropPlace(l.hat);
      const w = wearShape(l.hat, l.neck); wear.visible = wearHull.visible = !!w; if (w) { wear.geometry = w; wearHull.geometry = outlineGeometry(w); }
      face.geometry = faceShape(l, mood); root.scale.setScalar(SCALE * l.size); return l;
    },
    setMood(m) { if (m === mood || !MOODS[m]) return; mood = m; if (fig.look) face.geometry = faceShape(fig.look, m); },
    get mood() { return mood; },
    /** 1 = at rest, less = flatter and wider. */
    squash(y) { const w = 1 / Math.sqrt(y); body.scale.set(w, y, w); },
    /** 0..1: more light of its own, for the night. */
    glow(k) { glow = k; const pale = Math.min(1, luminance(fig.look.body) / 0.8); for (const m of mats) m.emissiveIntensity = (0.34 - 0.2 * pale) + k * 0.16; },
    dispose() { root.removeFromParent(); for (const m of mats) m.dispose(); if (tex) tex.dispose(); },
  };
  const spark = new THREE.Mesh(K.gleam, K.paint); drop.add(spark);
  fig.setLook(look); return fig;
}
export const tick = (dt) => { clock.value = (clock.value + dt) % 1000; };

// ---------- what trails behind, and hearts ----------
const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-1.5, 0.2, -0.85, 1.25, 0, 0.5); s.bezierCurveTo(0.85, 1.25, 1.5, 0.2, 0, -0.9); return part(new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 8 }), '#ff5d86', { z: -0.12 }); };
const spike = () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.34 : 1.15, a = i / 8 * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); const g = part(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), '#ffd36b', { z: -0.1 }); const c = g.getAttribute('color').array; for (let i = 0; i < c.length; i++) c[i] *= 1.4; return g; };
/** id -> shape, size, how it moves: rise (m/s), sway, spin, life (s), and whether it takes the colour of the slime. */
const TRAILS = {
  dew: { make: () => part(ball, '#ffffff', { sy: 1.15 }), size: 0.055, rise: 0.75, fall: 3.2, sway: 0, spin: 0, life: 0.8, tint: true },
  bubbles: { make: () => mergeGeometries([part(ball, '#cdefff', {}), part(ball, '#ffffff', { x: -0.4, y: 0.45, z: 0.75, s: 0.24 })]), size: 0.07, rise: 0.55, fall: 0, sway: 0.25, spin: 0, life: 1.7, soft: true },
  petals: { make: () => part(ball, '#ff9dbd', { sx: 0.62, sy: 0.1 }), size: 0.075, rise: 0.75, fall: 0.85, sway: 0.5, spin: 3, life: 1.9 },
  sparks: { make: spike, size: 0.062, rise: 0.5, fall: 0, sway: 0.12, spin: 2.2, life: 1.1 },
  leaves: { make: () => part(ball, '#86bd5b', { sx: 0.45, sy: 0.08 }), size: 0.095, rise: 0.85, fall: 1.1, sway: 0.45, spin: 2.4, life: 1.8 },
  snow: { make: () => mergeGeometries([0, 1, 2].map((i) => part(new THREE.BoxGeometry(2, 0.3, 0.3), '#f2fbff', { rz: i * Math.PI / 3 }))), size: 0.048, rise: 0.4, fall: 0.5, sway: 0.35, spin: 1.2, life: 1.9 },
  hearts: { make: heart, size: 0.075, rise: 0.95, fall: 0, sway: 0.22, spin: 0, life: 1.5 },
};
const trailShapes = {}, MAX = 14, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
/** Little things in the air, one draw while any are there. */
export function makeTrail(parent) {
  let mesh = null, kind = 'none', T = null, next = 0; const bits = Array.from({ length: MAX }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vz: 0, up: 0, a: 0, s: 1 }));
  return {
    set(id, color) {
      if (id !== kind) { kind = id; T = TRAILS[id] || null; for (const b of bits) b.t = 9; if (mesh) { mesh.removeFromParent(); if (mesh.userData.own) mesh.material.dispose(); mesh.dispose(); mesh = null; } if (T) { const g = trailShapes[id] ||= T.make(), m = T.tint ? toonMat(color, { unique: true }) : T.soft ? toonMat('#ffffff', { vertexColors: true, transparent: true, opacity: 0.6 }) : shared().paint; mesh = new THREE.InstancedMesh(g, m, MAX); mesh.userData.own = !!T.tint; mesh.frustumCulled = false; mesh.visible = false; parent.add(mesh); } }
      if (T && T.tint) mesh.material.color.set(color);
    },
    drop(x, y, z, vx = 0, vz = 0) { if (!T) return; const b = bits[next = (next + 1) % MAX]; b.t = 0; b.x = x; b.y = y; b.z = z; b.vx = vx; b.vz = vz; b.up = T.rise * (0.8 + Math.random() * 0.4); b.a = Math.random() * 6; b.s = 0.75 + Math.random() * 0.5; },
    update(dt) {
      if (!T || !mesh) return; let any = false;
      for (let i = 0; i < MAX; i++) {
        const b = bits[i]; b.t += dt; const k = b.t / T.life; if (k >= 1) { M4.makeScale(0, 0, 0); mesh.setMatrixAt(i, M4); continue; } any = true;
        b.up -= T.fall * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += Math.max(b.up, T.fall > 2 ? -9 : -0.55) * dt; b.vx *= 1 - 1.5 * dt; b.vz *= 1 - 1.5 * dt;
        const w = b.a + b.t * 2.4, s = T.size * b.s * Math.min(1, b.t * 9) * Math.min(1, (1 - k) * 3.5); P.set(b.x + Math.sin(w) * T.sway * 0.3, b.y, b.z + Math.cos(w * 0.8) * T.sway * 0.3);
        if (T.spin) E.set(b.a + b.t * T.spin * 0.6, b.a * 2, b.t * T.spin); else E.set(0, T.faceYaw || 0, Math.sin(w) * 0.2); mesh.setMatrixAt(i, M4.compose(P, Q.setFromEuler(E), S.setScalar(s)));
      }
      mesh.visible = any; if (any) mesh.instanceMatrix.needsUpdate = true;
    },
    /** Hearts and stars look at the camera. */
    face(yaw) { if (T) T.faceYaw = yaw; },
    dispose() { this.set('none'); },
  };
}
