// =============================================================================
// monsters/camps.js - the bodies of the camp foes: Gloomkin and their cousins, Shellbacks, wisps, Puffcaps, Rimefangs, Lurkers, Sentinels.
// Round, soft and readable, with eyes that blink, narrow before a blow and squeeze shut when beaten. src/worlds/dwamptopia/creatures/enemies.js runs them and keeps
// their motions: a body here must name the same parts, at the same joints, as the motion in ANIM of that file expects.
// =============================================================================
import * as THREE from 'three';
import { toonMat, part, softDotTexture } from '../../../../rendering/toon.js';

const { sin, cos, abs, min, max, PI } = Math, HALF = PI / 2, TAU = PI * 2;
const INK = '#2a1a33', LIGHT = '#fffaf2', ROSE = '#f29aa8';
const ball = new THREE.SphereGeometry(1, 16, 11), bead = new THREE.SphereGeometry(1, 8, 6), rod = new THREE.CylinderGeometry(1, 1, 1, 10), hoop = new THREE.TorusGeometry(1, 0.2, 6, 20);   // about the slime's 5000 triangles each, twice that for the big ones
const pill = new THREE.CapsuleGeometry(1, 1, 3, 10), gem = new THREE.CylinderGeometry(0.12, 1, 1, 6);
const V2 = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
/** A lock of hair, a petal, a drop: round at the top, a blunt tip below. One high, one wide. */
const lock = new THREE.LatheGeometry(V2([[0, -0.5], [0.09, -0.47], [0.26, -0.25], [0.45, 0.02], [0.5, 0.2], [0.41, 0.38], [0.22, 0.47], [0, 0.5]]), 8);
function turned(pts, seg = 24) { const c = new THREE.SplineCurve(V2(pts)).getPoints(Math.round(pts.length * 1.8)); for (const q of c) q.x = max(0, q.x); return new THREE.LatheGeometry(c, Math.round(seg * 0.85)); }
const tube = (pts, r, seg = 12) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), Math.round(seg * 0.75), r, 6);
const _a = new THREE.Color(), _b = new THREE.Color();
const mix = (a, b, t) => '#' + _a.set(a).lerp(_b.set(b), t).getHexString();
/** The turn that lays a part's up along (x, y, z). */
const along = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return { rz: -Math.asin(max(-1, min(1, x / l))), rx: Math.atan2(z, y) }; };

/** Two shining eyes as parts around their own middle, so squeezing the mesh flat closes them. */
function eyePair({ x, r, iris, turn = 0.3, white }) {
  const L = [];
  for (const s of [-1, 1]) {
    const cs = cos(s * turn), sn = sin(s * turn), put = (g, c, px, py, pz, sx, sy, sz) => L.push(part(g, c, { x: s * x + px * cs + pz * sn, y: py, z: pz * cs - px * sn, sx, sy, sz, ry: s * turn }));
    if (white) put(ball, '#ffffff', 0, 0, -r * 0.2, r * 1.2, r * 1.34, r * 0.5);
    put(ball, INK, 0, 0, 0, r * 0.86, r * 1.12, r * 0.5);
    if (iris) put(ball, iris, 0, -r * 0.34, r * 0.16, r * 0.56, r * 0.56, r * 0.37);
    put(bead, LIGHT, -r * 0.24, r * 0.44, r * 0.42, r * 0.32, r * 0.34, r * 0.14); put(bead, LIGHT, r * 0.28, -r * 0.42, r * 0.46, r * 0.14, r * 0.14, r * 0.1);
  }
  return L;
}

function kit(rig, geo) {
  const keep = (o) => { rig.nodes.push({ o, px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z }); return o; };
  const at = (o, p, x = 0, y = 0, z = 0, turn) => { o.position.set(x, y, z); if (turn) o.rotation.set(turn[0], turn[1], turn[2]); p.add(o); return keep(o); };
  const k = {
    keep,
    group: (p, x, y, z, turn) => at(new THREE.Group(), p, x, y, z, turn),
    mesh: (p, name, make, x, y, z, turn, mat = rig.mat) => at(new THREE.Mesh(geo(name, make), mat), p, x, y, z, turn),
    plain: (p, name, make, x, y, z, turn, mat = rig.mat) => { const m = k.mesh(p, name, make, x, y, z, turn, mat); m.userData.noOutline = true; return m; },
    halo(p, color, opacity, x, y, z, sx, sy = sx) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.scale.set(sx, sy, 1); return at(m, p, x, y, z);
    },
    /** Two shining eyes (iris: the colour that glows low in them), rosy cheeks and brows. x: half the gap, turn: how far they look apart. */
    eyes(p, { x, y, z, r, iris, turn = 0.3, brow, white, cheeks = true }) {
      rig.p.eye = k.plain(p, 'eyes', () => eyePair({ x, r, iris, turn, white }), 0, y, z);
      if (cheeks) k.plain(p, 'cheeks', () => [-1, 1].map((s) => part(ball, ROSE, { x: s * (x + r * 1.05), y: -r * 1.35, z: -r * 0.35, sx: r * 0.8, sy: r * 0.42, sz: r * 0.35, ry: s * (turn + 0.35) })), 0, y, z);
      if (brow) { rig.p.brow = k.plain(p, 'brows', () => [-1, 1].map((s) => part(ball, brow, { x: s * x, z: r * 0.1, sx: r * 1.05, sy: r * 0.25, sz: r * 0.4, ry: s * turn, rz: s * 0.12 })), 0, y + r * 1.62, z); rig.p.browR = r; }
    },
  };
  return k;
}
const smile = (y, z, w, h, r) => part(tube([[-w, y, z - w * 0.25], [-w * 0.5, y - h, z], [0, y - h * 0.35, z + w * 0.06], [w * 0.5, y - h, z], [w, y, z - w * 0.25]], r), INK);

const BUILD = {};

// ---- Gloomkin: a knee-high soot imp behind a ceramic mask, with two bent wicks for horns
const PROPS = {
  coalClub: () => [part(pill, '#9a6a48', { y: 0.2, sx: 0.034, sy: 0.15, sz: 0.034 }), part(ball, '#4a3a42', { y: 0.47, s: 0.13 }), part(ball, '#66505a', { x: 0.07, y: 0.53, z: 0.05, s: 0.075 }), part(ball, '#5a464e', { x: -0.07, y: 0.42, z: 0.06, s: 0.07 })],
  icicleClub: () => [part(pill, '#9a6a48', { y: 0.1, sx: 0.034, sy: 0.1, sz: 0.034 }), part(ball, '#f2fcff', { y: 0.24, s: 0.095 }), part(lock, '#bfefff', { y: 0.5, sx: 0.24, sy: 0.56, sz: 0.24, rx: PI })],
  sling: () => [part(pill, '#9a6a48', { y: 0.14, sx: 0.028, sy: 0.1, sz: 0.028 }), part(hoop, '#e6d6b8', { y: 0.29, sx: 0.06, sy: 0.06, sz: 0.08, rx: HALF }), part(ball, '#a8a2b6', { y: 0.32, s: 0.075 })],
  lampPost: () => [part(pill, '#6a6598', { y: 0.55, sx: 0.05, sy: 0.42, sz: 0.05 }), part(tube([[0, 1.0, 0], [0, 1.2, 0.03], [0, 1.24, 0.14], [0, 1.16, 0.22]], 0.032), '#6a6598'), part(rod, '#55507e', { y: 0.92, z: 0.22, sx: 0.1, sy: 0.03, sz: 0.1 }),
    part(ball, '#55507e', { y: 1.13, z: 0.22, sx: 0.13, sy: 0.06, sz: 0.13 }), part(ball, '#8a6650', { y: -0.12, s: 0.15 }), part(ball, '#7fa35f', { y: -0.02, z: 0.05, sx: 0.14, sy: 0.07, sz: 0.13 })],
  lampClub: () => [part(pill, '#9a6a48', { y: 0.18, sx: 0.034, sy: 0.15, sz: 0.034 }), part(rod, '#7d76a0', { y: 0.4, sx: 0.085, sy: 0.04, sz: 0.085 }), part(ball, '#7d76a0', { y: 0.6, sx: 0.1, sy: 0.05, sz: 0.1 }), part(bead, '#ffe9a8', { y: 0.66, s: 0.03 })],
};
BUILD.gloomkin = (rig, def, c, geo) => {
  const k = kit(rig, geo), m = def.model, R = rig.root, p = rig.p, skin = mix(c.body, c.accent, 0.3), pale = mix(c.belly, c.accent, 0.55), dark = mix(c.body, c.accent, 0.1);
  p.body = k.mesh(R, 'body', () => {
    const L = [part(turned([[0, 0.12], [0.25, 0.13], [0.385, 0.28], [0.41, 0.46], [0.35, 0.68], [0.22, 0.84], [0.08, 0.9], [0, 0.905]]), skin), part(ball, pale, { y: 0.33, z: 0.15, sx: 0.29, sy: 0.2, sz: 0.265 }),
      part(ball, c.mask, { y: 0.6, z: 0.215, sx: 0.3, sy: 0.24, sz: 0.215 })];
    for (const s of [-1, 1]) L.push(part(tube([[s * 0.13, 0.78, 0], [s * 0.2, 0.94, 0], [s * 0.27, 1.0, 0.01], [s * 0.33, 0.97, 0.03]], 0.042, 10), c.accent), part(ball, c.eye, { x: s * 0.345, y: 0.96, z: 0.035, s: 0.062 }));
    if (m.hat === 'funnel') L.push(part(turned([[0, 1.32], [0.045, 1.31], [0.05, 1.18], [0.09, 1.06], [0.2, 0.94], [0.27, 0.86], [0.27, 0.83], [0, 0.85]].reverse()), '#d6d0e2', { x: 0.02, rz: -0.06 }), part(hoop, c.accent, { y: 0.87, rx: HALF, sx: 0.225, sy: 0.225, sz: 0.16 }));
    else if (m.hat === 'mushroom') { L.push(part(turned([[0, 0.8], [0.3, 0.8], [0.41, 0.83], [0.4, 0.9], [0.3, 1.03], [0.14, 1.12], [0, 1.13]]), c.accent)); for (const [x, y, z, r] of [[0.15, 1.05, 0.16, 0.075], [-0.2, 1.0, 0.14, 0.06], [-0.02, 1.11, -0.06, 0.07], [0.28, 0.94, -0.08, 0.05]]) L.push(part(ball, '#ffd0e2', { x, y, z, s: r })); }
    else L.push(part(lock, dark, { y: 0.93, z: 0.0, sx: 0.13, sy: 0.2, sz: 0.13, rx: PI }));
    if (m.scarf) L.push(part(hoop, '#ef6f58', { y: 0.36, rx: HALF, sx: 0.375, sy: 0.375, sz: 0.4 }), part(lock, '#ef6f58', { x: 0.2, y: 0.22, z: 0.41, sx: 0.17, sy: 0.32, sz: 0.09, rz: -0.2 }), part(ball, '#f48b74', { x: 0.16, y: 0.36, z: 0.42, s: 0.065 }));
    if (m.masks === 2) L.push(part(ball, c.mask, { x: 0.34, y: 0.66, z: -0.06, sx: 0.07, sy: 0.15, sz: 0.16, rz: 0.35 }), part(bead, INK, { x: 0.4, y: 0.69, z: -0.12, sx: 0.02, sy: 0.04, sz: 0.026 }), part(bead, INK, { x: 0.41, y: 0.69, z: 0, sx: 0.02, sy: 0.04, sz: 0.026 }));
    return L;
  });
  k.eyes(p.body, { x: 0.118, y: 0.625, z: 0.402, r: 0.066, iris: c.eye, turn: 0.36, brow: dark });
  k.plain(p.body, 'mouth', () => [smile(0.525, 0.421, 0.045, 0.018, 0.0085), part(lock, LIGHT, { x: 0.03, y: 0.497, z: 0.418, sx: 0.022, sy: 0.036, sz: 0.02 })]);
  const arm = () => [part(pill, skin, { y: -0.12, sx: 0.072, sy: 0.09, sz: 0.072 }), part(ball, pale, { y: -0.27, s: 0.094 })];
  p.armL = k.mesh(R, 'arm', arm, -0.36, 0.55, 0, [0, 0, -0.34]); p.armR = k.mesh(R, 'arm', arm, 0.36, 0.55, 0, [0, 0, 0.34]);
  const leg = () => [part(pill, skin, { y: -0.08, sx: 0.09, sy: 0.05, sz: 0.09 }), part(ball, dark, { y: -0.165, z: 0.04, sx: 0.125, sy: 0.075, sz: 0.165 })];
  p.legL = k.mesh(R, 'leg', leg, -0.16, 0.22, 0); p.legR = k.mesh(R, 'leg', leg, 0.16, 0.22, 0);
  const prop = PROPS[m.prop] ? m.prop : 'lampClub';
  p.prop = k.mesh(p.armR, 'prop', PROPS[prop], 0, -0.28, 0.03, [prop === 'lampPost' ? -2.2 : prop === 'sling' ? PI : 1.1, 0, 0]);
  if (prop === 'lampClub' || prop === 'coalClub' || prop === 'lampPost') {
    const col = prop === 'coalClub' ? '#ff7a4a' : c.eye, s = prop === 'lampPost' ? 0.115 : prop === 'coalClub' ? 0.07 : 0.082;
    p.bulb = k.plain(p.prop, 'bulb', () => [part(ball, null, { s })], prop === 'coalClub' ? 0.05 : 0, prop === 'lampPost' ? 1.02 : 0.5, prop === 'lampPost' ? 0.22 : prop === 'coalClub' ? 0.09 : 0, null, toonMat(col, { emissive: col, emissiveIntensity: 0.8, rim: 0 }));
  }
};

// ---- Shellback: a stout tortoise-beast that peers over a slab of its own shell
BUILD.shellback = (rig, def, c, geo) => {
  const k = kit(rig, geo), R = rig.root, p = rig.p, skin = mix(c.body, c.belly, 0.28), deep = mix(c.shell, c.body, 0.45);
  p.body = k.mesh(R, 'body', () => {
    const L = [part(ball, skin, { y: 0.8, sx: 0.58, sy: 0.54, sz: 0.52 }), part(ball, c.belly, { y: 0.74, z: 0.2, sx: 0.47, sy: 0.44, sz: 0.39 }),
      part(ball, c.shell, { y: 0.94, z: -0.24, sx: 0.72, sy: 0.66, sz: 0.56 }), part(hoop, deep, { y: 0.9, z: -0.02, rx: 0.12, sx: 0.62, sy: 0.6, sz: 0.5 }),
      part(ball, skin, { y: 1.36, z: 0.32, sx: 0.36, sy: 0.32, sz: 0.33 }), part(ball, c.belly, { y: 1.28, z: 0.52, sx: 0.2, sy: 0.13, sz: 0.17 }), part(lock, skin, { y: 0.5, z: -0.76, sx: 0.24, sy: 0.4, sz: 0.24, rx: 1.0 })];
    // plates on the shell, each with a rounded crystal
    for (const [x, y, z, s] of [[0, 0.9, -0.35, 1], [0.48, 0.62, -0.5, 0.85], [-0.48, 0.62, -0.5, 0.85], [0.32, 0.1, -0.85, 0.8], [-0.32, 0.1, -0.85, 0.8], [0, 0.45, -0.85, 0.9]]) {
      const l = Math.hypot(x, y, z), o = along(x / l, y / l, z / l), X = x / l * 0.7, Y = 0.94 + y / l * 0.64, Z = -0.24 + z / l * 0.54;
      L.push(part(ball, mix(c.shell, '#ffffff', 0.25), { x: X, y: Y, z: Z, sx: 0.19 * s, sy: 0.06, sz: 0.19 * s, ...o }), part(gem, c.crystal, { x: X + x / l * 0.1, y: Y + y / l * 0.1, z: Z + z / l * 0.1, sx: 0.085 * s, sy: 0.24 * s, sz: 0.085 * s, ...o }));
    }
    for (const s of [-1, 1]) L.push(part(ball, deep, { x: s * 0.3, y: 1.6, z: 0.22, sx: 0.09, sy: 0.07, sz: 0.09 }));
    return L;
  });
  k.eyes(p.body, { x: 0.165, y: 1.42, z: 0.6, r: 0.078, iris: c.eye, turn: 0.42, brow: deep });
  k.plain(p.body, 'mouth', () => [smile(1.27, 0.69, 0.06, 0.022, 0.011)]);
  const leg = () => [part(pill, skin, { y: -0.17, sx: 0.18, sy: 0.12, sz: 0.18 }), part(ball, c.belly, { y: -0.36, z: 0.06, sx: 0.23, sy: 0.11, sz: 0.28 }), ...[-1, 0, 1].map((i) => part(bead, LIGHT, { x: i * 0.1, y: -0.38, z: 0.3 - abs(i) * 0.03, s: 0.045 }))];
  p.legL = k.mesh(R, 'leg', leg, -0.3, 0.46, 0); p.legR = k.mesh(R, 'leg', leg, 0.3, 0.46, 0);
  const arm = () => [part(pill, skin, { y: -0.19, sx: 0.12, sy: 0.18, sz: 0.12 }), part(ball, c.belly, { y: -0.44, s: 0.135 })];
  p.armL = k.mesh(R, 'arm', arm, -0.56, 0.98, 0.15, [-1.15, 0, 0]); p.armR = k.mesh(R, 'arm', arm, 0.56, 0.98, 0.15, [-1.15, 0, 0]);
  // the slab: shown only while the elemental shield holds; low enough that it can peer over the rim
  p.slab = k.mesh(R, 'slab', () => {
    const L = [part(ball, c.shell, { sx: 0.68, sy: 0.62, sz: 0.13 }), part(hoop, c.crystal, { sx: 0.6, sy: 0.55, sz: 0.4 }), part(ball, c.crystal, { z: 0.09, sx: 0.23, sy: 0.24, sz: 0.09 })];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52; L.push(part(ball, mix(c.shell, '#ffffff', 0.35), { x: sin(a) * 0.38, y: cos(a) * 0.35, z: 0.085, sx: 0.14, sy: 0.13, sz: 0.055 })); }
    for (const [x, y, r] of [[0, 0.68, 0], [-0.32, 0.57, 0.5], [0.32, 0.57, -0.5]]) L.push(part(gem, c.crystal, { x, y, sx: 0.09, sy: 0.24, sz: 0.07, rz: r }));
    return L;
  }, 0, 0.66, 0.78, null, toonMat('#ffffff', { vertexColors: true, emissive: c.shell, emissiveIntensity: 0.25 }));
};

// ---- Driftwisp: a paper lantern adrift; it dozes until somebody comes near
BUILD.wisp = (rig, def, c, geo) => {
  const k = kit(rig, geo), R = rig.root, p = rig.p, trim = mix(c.ribbon, '#ffffff', 0.12);
  p.bell = k.mesh(R, 'bell', () => {
    const L = [part(turned([[0.2, -0.37], [0.36, -0.26], [0.45, -0.02], [0.42, 0.2], [0.28, 0.39], [0.13, 0.46], [0, 0.47]], 28), c.body), part(turned([[0.0, -0.3], [0.22, -0.35], [0.3, -0.41], [0.26, -0.45], [0, -0.42]].reverse(), 24), trim),
      part(ball, trim, { y: 0.45, sx: 0.17, sy: 0.075, sz: 0.17 }), part(tube([[0, 0.48, 0], [0.02, 0.6, 0], [0.1, 0.68, 0], [0.19, 0.64, 0]], 0.035), trim), part(ball, c.glow, { x: 0.215, y: 0.6, s: 0.07 })];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L.push(part(ball, trim, { x: sin(a) * 0.27, y: -0.43, z: cos(a) * 0.27, s: 0.055 })); }
    return L;
  }, 0, 0.58, 0);
  k.eyes(p.bell, { x: 0.155, y: 0.02, z: 0.4, r: 0.066, iris: c.glow, turn: 0.38, cheeks: true });
  p.doze = k.plain(p.bell, 'doze', () => [-1, 1].map((s) => part(tube([[s * 0.09, 0.03, 0.435], [s * 0.125, -0.012, 0.44], [s * 0.18, -0.018, 0.422], [s * 0.225, 0.02, 0.39]], 0.0125), INK)));
  k.plain(p.bell, 'mouth', () => [part(ball, INK, { y: -0.095, z: 0.437, sx: 0.024, sy: 0.028, sz: 0.012 })]);
  p.glow = k.halo(R, c.glow, 0.3, 0, 0.58, 0, 1.7);
  const rib = () => [part(lock, trim, { y: -0.17, sx: 0.15, sy: 0.42, sz: 0.06 })];
  p.rib = []; p.rib2 = [];
  for (let i = 0; i < 4; i++) {
    const a = i * HALF + 0.78, r1 = k.mesh(R, 'rib', rib, sin(a) * 0.19, 0.24, cos(a) * 0.19);
    r1.rotation.order = 'YXZ'; r1.rotation.y = a; rig.nodes[rig.nodes.length - 1].ry = a;
    const r2 = k.mesh(r1, 'rib2', () => [part(lock, mix(c.ribbon, c.glow, 0.5), { y: -0.13, sx: 0.12, sy: 0.32, sz: 0.05 })], 0, -0.3, 0);
    p.rib.push(r1); p.rib2.push(r2);
  }
};

// ---- Puffcap: a plump mushroom that worries about its own fuse
BUILD.puffcap = (rig, def, c, geo) => {
  const k = kit(rig, geo), R = rig.root, p = rig.p, cap = def.id === 'cinderpuff' ? mix(c.cap, c.spots, 0.22) : c.cap;
  p.stem = k.mesh(R, 'stem', () => [part(turned([[0, 0.08], [0.24, 0.09], [0.345, 0.2], [0.34, 0.36], [0.27, 0.54], [0.22, 0.66], [0, 0.67]]), c.stem), ...[-1, 1].map((s) => part(ball, c.stem, { x: s * 0.33, y: 0.32, z: 0.06, sx: 0.08, sy: 0.12, sz: 0.08, rz: s * 0.5 }))]);
  k.eyes(p.stem, { x: 0.118, y: 0.375, z: 0.292, r: 0.072, iris: mix(c.glow, c.eye, 0.45), turn: 0.38, white: true, brow: c.eye });
  k.plain(p.stem, 'mouth', () => [part(tube([[-0.05, 0.225, 0.337], [-0.025, 0.25, 0.345], [0, 0.228, 0.35], [0.025, 0.25, 0.345], [0.05, 0.225, 0.337]], 0.0095), INK)]);
  p.cap = k.mesh(R, 'cap', () => {
    const L = [part(turned([[0, -0.02], [0.3, -0.03], [0.5, -0.07], [0.6, -0.03], [0.6, 0.07], [0.5, 0.25], [0.3, 0.41], [0.12, 0.47], [0, 0.48]], 30), cap), part(turned([[0, -0.03], [0.24, -0.045], [0.47, -0.095], [0.5, -0.06], [0, 0]].reverse(), 26), c.stem)];
    for (const [x, y, z, r] of [[0, 1, 0.12, 0.15], [0.62, 0.55, 0.4, 0.11], [-0.55, 0.6, 0.45, 0.125], [0.2, 0.55, -0.7, 0.13], [-0.55, 0.45, -0.55, 0.1], [0.8, 0.3, -0.3, 0.09], [0.1, 0.42, 0.85, 0.085], [-0.9, 0.22, 0, 0.08]]) {
      const l = Math.hypot(x, y, z), X = x / l * 0.555, Y = y / l * 0.475, Z = z / l * 0.555; L.push(part(ball, c.spots, { x: X, y: Y, z: Z, sx: r, sy: 0.035, sz: r, ...along(X / 0.31, Y / 0.226, Z / 0.31) }));
    }
    return L;
  }, 0, 0.65, 0);
  p.glow = k.halo(p.cap, c.glow, 0.9, 0, 0.12, 0, 1.9, 1.6); p.glow.visible = false;
  const leg = () => [part(pill, c.stem, { y: -0.06, sx: 0.08, sy: 0.05, sz: 0.08 }), part(ball, cap, { y: -0.135, z: 0.05, sx: 0.12, sy: 0.07, sz: 0.16 })];
  p.legL = k.mesh(R, 'leg', leg, -0.14, 0.2, 0); p.legR = k.mesh(R, 'leg', leg, 0.14, 0.2, 0);
};

// ---- Rimefang: a fox-wolf rolled out of fresh snow, with a ruff and a brush of icicles
BUILD.rimefang = (rig, def, c, geo) => {
  const k = kit(rig, geo), R = rig.root, p = rig.p, shade = mix(c.body, c.mane, 0.35), ice = c.mane, deep = mix(c.mane, c.nose, 0.35);
  p.body = k.mesh(R, 'body', () => {
    const L = [part(ball, c.body, { z: -0.02, sx: 0.3, sy: 0.29, sz: 0.52 }), part(ball, c.body, { y: 0.04, z: 0.34, sx: 0.32, sy: 0.35, sz: 0.3 }), part(ball, c.body, { y: 0.01, z: -0.38, sx: 0.29, sy: 0.29, sz: 0.28 }), part(ball, shade, { y: -0.13, z: 0.02, sx: 0.23, sy: 0.2, sz: 0.46 })];
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, up = cos(a); L.push(part(lock, i % 2 ? ice : LIGHT, { x: sin(a) * 0.27, y: 0.16 + up * 0.25, z: 0.44 - up * 0.06, sx: 0.2, sy: 0.38, sz: 0.15, ...along(-sin(a) * 0.55, -up * 0.55 + 0.1, 0.62) })); }
    for (let i = 0; i < 5; i++) L.push(part(lock, i % 2 ? ice : deep, { y: 0.3 - i * 0.01, z: 0.14 - i * 0.14, sx: 0.13, sy: 0.3 - i * 0.02, sz: 0.13, rx: PI - 0.95 }));
    return L;
  }, 0, 0.74, 0);
  p.head = k.mesh(p.body, 'head', () => {
    const L = [part(ball, c.body, { sx: 0.31, sy: 0.275, sz: 0.275 }), part(ball, c.body, { y: -0.08, z: 0.21, sx: 0.155, sy: 0.115, sz: 0.17 }), part(ball, c.nose, { y: -0.035, z: 0.375, sx: 0.05, sy: 0.038, sz: 0.035 })];
    for (const s of [-1, 1]) L.push(part(lock, c.body, { x: s * 0.2, y: 0.32, z: -0.04, sx: 0.22, sy: 0.44, sz: 0.13, rx: PI, rz: s * 0.28 }), part(lock, ice, { x: s * 0.2, y: 0.31, z: 0.015, sx: 0.12, sy: 0.32, sz: 0.09, rx: PI, rz: s * 0.28 }),
      part(lock, ice, { x: s * 0.3, y: -0.1, z: 0.0, sx: 0.15, sy: 0.27, sz: 0.12, rz: s * 0.75 }), part(lock, LIGHT, { x: s * 0.05, y: -0.17, z: 0.29, sx: 0.035, sy: 0.075, sz: 0.035 }));
    L.push(part(lock, ice, { y: 0.27, z: 0.13, sx: 0.12, sy: 0.24, sz: 0.1, rx: -0.9 }));
    return L;
  }, 0, 0.36, 0.56);
  k.eyes(p.head, { x: 0.145, y: 0.04, z: 0.235, r: 0.062, iris: c.eye, turn: 0.42, brow: deep });
  const leg = () => [part(pill, c.body, { y: -0.2, sx: 0.088, sy: 0.24, sz: 0.088 }), part(ball, c.claws, { y: -0.52, z: 0.03, sx: 0.115, sy: 0.075, sz: 0.145 })];
  p.legFL = k.mesh(R, 'leg', leg, -0.17, 0.6, 0.34); p.legFR = k.mesh(R, 'leg', leg, 0.17, 0.6, 0.34); p.legBL = k.mesh(R, 'leg', leg, -0.17, 0.6, -0.38); p.legBR = k.mesh(R, 'leg', leg, 0.17, 0.6, -0.38);
  p.tail = k.mesh(p.body, 'tail', () => [part(ball, c.body, { z: -0.14, sx: 0.15, sy: 0.15, sz: 0.24 }), part(ball, c.body, { z: -0.33, sx: 0.19, sy: 0.19, sz: 0.2 })], 0, 0.08, -0.56, [0.55, 0, 0]);
  p.tail2 = k.mesh(p.tail, 'tail2', () => [part(lock, ice, { z: -0.2, sx: 0.36, sy: 0.6, sz: 0.36, rx: HALF }), ...[-1, 1].map((s) => part(lock, deep, { x: s * 0.1, z: -0.12, sx: 0.15, sy: 0.36, sz: 0.15, rx: HALF, rz: s * 0.4 }))], 0, 0, -0.36);
};

// ---- Mire Lurker: a broad newt with a frill, a wide smile and a lamp on a stalk
BUILD.lurker = (rig, def, c, geo) => {
  const k = kit(rig, geo), p = rig.p, skin = mix(c.body, c.fin, 0.28), dark = c.body;
  p.sink = k.group(rig.root);
  p.body = k.mesh(p.sink, 'body', () => {
    const L = [part(ball, skin, { y: 0.33, z: -0.1, sx: 0.52, sy: 0.3, sz: 0.66 }), part(ball, c.belly, { y: 0.24, sx: 0.47, sy: 0.22, sz: 0.62 }), part(ball, skin, { y: 0.45, z: 0.52, sx: 0.58, sy: 0.27, sz: 0.46 }),
      part(ball, skin, { y: 0.25, z: -0.78, sx: 0.24, sy: 0.17, sz: 0.36 }), part(lock, c.fin, { y: 0.31, z: -1.26, sx: 0.14, sy: 0.72, sz: 0.5, rx: HALF })];
    for (let i = 0; i < 6; i++) L.push(part(ball, i % 2 ? c.fin : mix(c.fin, '#ffffff', 0.3), { y: 0.62 - i * 0.045, z: 0.16 - i * 0.18, sx: 0.045, sy: 0.17 - i * 0.012, sz: 0.12, rx: -0.4 }));
    for (const s of [-1, 1]) {
      for (const z of [0.36, -0.42]) L.push(part(ball, skin, { x: s * 0.52, y: 0.17, z, sx: 0.2, sy: 0.13, sz: 0.19 }), ...[-1, 0, 1].map((i) => part(ball, c.fin, { x: s * (0.68 + (i ? 0 : 0.04)), y: 0.06, z: z + 0.1 + i * 0.1, s: 0.07 })));
      for (let i = 0; i < 3; i++) L.push(part(lock, i % 2 ? c.fin : c.lure, { x: s * 0.62, y: 0.52 - i * 0.12, z: 0.28 - i * 0.02, sx: 0.15, sy: 0.4, sz: 0.09, rz: s * (2.2 - i * 0.42), ry: s * 0.4 }));     // the frill behind its cheeks
      L.push(part(ball, skin, { x: s * 0.27, y: 0.68, z: 0.62, s: 0.17 }));
    }
    for (const [x, y, z, r] of [[0.25, 0.58, -0.2, 0.07], [-0.28, 0.55, -0.35, 0.08], [0.2, 0.5, -0.52, 0.055], [-0.18, 0.62, 0.02, 0.055]]) L.push(part(ball, dark, { x, y, z, sx: r, sy: 0.03, sz: r }));
    return L;
  });
  k.eyes(p.body, { x: 0.28, y: 0.71, z: 0.755, r: 0.092, iris: c.eye, turn: 0.28, cheeks: false });
  k.plain(p.body, 'cheeks2', () => [-1, 1].map((s) => part(ball, ROSE, { x: s * 0.42, y: 0.47, z: 0.82, sx: 0.085, sy: 0.05, sz: 0.04, ry: s * 0.7 })));
  p.jaw = k.mesh(p.body, 'jaw', () => [part(ball, c.belly, { y: -0.01, z: 0.18, sx: 0.55, sy: 0.17, sz: 0.44 }), part(ball, '#8a3350', { y: 0.075, z: 0.18, sx: 0.49, sy: 0.075, sz: 0.39 }), part(ball, '#f08aa0', { y: 0.11, z: 0.2, sx: 0.25, sy: 0.06, sz: 0.28 }),
    ...[-1, 1].map((s) => part(lock, LIGHT, { x: s * 0.27, y: 0.17, z: 0.5, sx: 0.06, sy: 0.12, sz: 0.06, rx: PI }))], 0, 0.27, 0.38);
  p.stalk = k.mesh(p.body, 'stalk', () => [part(tube([[0, 0, 0], [0, 0.26, 0], [0, 0.5, 0.06], [0, 0.72, 0.2], [0, 0.76, 0.33]], 0.032, 16), skin)], 0, 0.62, 0.42);
  k.plain(p.stalk, 'lure', () => [part(ball, null, { s: 0.115 })], 0, 0.74, 0.36, null, toonMat(c.lure, { emissive: c.lure, emissiveIntensity: 0.6, rim: 0 }));
  p.halo = k.halo(p.stalk, c.lure, 0.5, 0, 0.74, 0.36, 0.7);
};

// ---- Glasswright Sentinel: a walking lantern of stained glass, with its two lights for eyes and a crystal turning over it
BUILD.sentinel = (rig, def, c, geo) => {
  const k = kit(rig, geo), R = rig.root, p = rig.p, lead = mix(c.frame, c.glass2, 0.22), rim = mix(c.frame, c.glass2, 0.45);
  const leg = () => [part(pill, lead, { y: -0.36, sx: 0.12, sy: 0.32, sz: 0.12 }), part(ball, rim, { s: 0.16 })];
  const shin = () => [part(ball, rim, { s: 0.165 }), part(turned([[0, -0.7], [0.27, -0.68], [0.3, -0.56], [0.2, -0.26], [0.15, -0.02], [0, 0.04]]), c.glass), part(hoop, rim, { y: -0.06, rx: HALF, sx: 0.155, sy: 0.155, sz: 0.24 })], foot = () => [part(ball, lead, { y: -0.04, z: 0.07, sx: 0.31, sy: 0.12, sz: 0.38 })];
  p.legL = k.mesh(R, 'leg', leg, -0.32, 1.5, 0); p.legR = k.mesh(R, 'leg', leg, 0.32, 1.5, 0);
  p.shins = [p.legL, p.legR].map((g) => k.mesh(g, 'shin', shin, 0, -0.72, 0)); p.feet = p.shins.map((g) => k.mesh(g, 'foot', foot, 0, -0.62, 0));      // knees and ankles: worldboss/sentinel.js bends them
  p.upper = k.group(R, 0, 1.5, 0);
  k.mesh(p.upper, 'torso', () => {
    const prof = [[0.34, 0.12], [0.58, 0.32], [0.75, 0.68], [0.77, 0.98], [0.64, 1.3], [0.42, 1.48]], L = [part(turned([[0, 0.08], ...prof, [0, 1.52]], 32), c.glass), part(ball, lead, { y: 0.08, sx: 0.44, sy: 0.17, sz: 0.44 }), part(ball, lead, { y: 1.5, sx: 0.6, sy: 0.17, sz: 0.6 }), part(turned([[0, 1.5], [0.4, 1.56], [0.24, 1.72], [0.12, 1.86], [0, 1.88]]), rim)];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * TAU, back = cos(a) < 0.35; L.push(part(tube(prof.map(([r, y]) => [sin(a) * (r + 0.01), y, cos(a) * (r + 0.01)]), 0.04, 14), lead));
      if (back) L.push(part(ball, i % 2 ? c.glass2 : rim, { x: sin(a + 0.39) * 0.73, y: 0.85, z: cos(a + 0.39) * 0.73, sx: 0.15, sy: 0.26, sz: 0.05, ry: a + 0.39 }));
    }
    for (const s of [-1, 1]) L.push(part(ball, rim, { x: s * 0.84, y: 1.36, sx: 0.26, sy: 0.21, sz: 0.27 }), part(gem, c.glass2, { x: s * 0.95, y: 1.6, sx: 0.1, sy: 0.3, sz: 0.1, rz: -s * 0.45 }));
    return L;
  });
  k.eyes(p.upper, { x: 0.27, y: 0.92, z: 0.69, r: 0.135, iris: c.glass2, turn: 0.36, brow: lead });
  k.plain(p.upper, 'mouth', () => [smile(0.68, 0.755, 0.07, 0.026, 0.014)]);
  p.lens = k.mesh(p.upper, 'lens', () => [part(new THREE.CylinderGeometry(0.03, 0.2, 0.3, 6), null, { y: 0.15 }), part(new THREE.CylinderGeometry(0.2, 0.03, 0.26, 6), null, { y: -0.13 })], 0, 2.2, 0, null, toonMat(c.glass2, { emissive: c.glass2, emissiveIntensity: 0.6 }));
  const arm = () => [part(ball, rim, { s: 0.15 }), part(pill, lead, { y: -0.44, sx: 0.095, sy: 0.4, sz: 0.095 })];
  const blade = () => [part(ball, rim, { s: 0.165 }), part(lock, c.glass, { y: -0.7, z: 0.04, sx: 0.34, sy: 1.35, sz: 0.52 }), part(lock, c.glass2, { y: -0.6, z: 0.1, sx: 0.38, sy: 0.85, sz: 0.24 }), part(hoop, lead, { y: -0.1, rx: HALF, sx: 0.13, sy: 0.15, sz: 0.24 })];
  p.armL = k.mesh(p.upper, 'arm', arm, -0.88, 1.36, 0, [0, 0, -0.16]); p.armR = k.mesh(p.upper, 'arm', arm, 0.88, 1.36, 0, [0, 0, 0.16]);
  p.blades = [p.armL, p.armR].map((g) => k.mesh(g, 'blade', blade, 0, -0.92, 0));
  p.core = k.halo(p.upper, c.glass, 0.75, 0, 0.85, 0, 3.6);
};

// ---------------------------------------------------------------- softness -----------------------------------------------
/** On top of a foe's own motion: it breathes, gathers before a blow and stretches into it, gives when hit, and says it all with its eyes. */
function soften(e, rig, a) {
  const p = rig.p, R = rig.root, big = e.elite || e.height > 2 ? 0.6 : 1, w = a.wu * a.wu * (3 - 2 * a.wu), hit = min(1, e.hitFlash || 0), dead = e._dying ? min(1, e._deathT / e._deathDur) : 0;
  const q = dead > 0 ? 0 : (0.018 * sin(a.t * 2.4) + 0.05 * a.mv * (abs(sin(a.ph)) - 0.5) - 0.1 * w + 0.1 * a.st - 0.13 * hit) * big + (w > 0.85 ? 0.01 * sin(a.t * 60) : 0);
  R.scale.y *= 1 + q; R.scale.x *= 1 - q * 0.5; R.scale.z *= 1 - q * 0.5;
  rig.soft = true;
  if (dead > 0) {                                                // a plop, a spring up with its eyes shut, a twirl, and it is gone
    const plop = dead < 0.35 ? sin(dead / 0.35 * PI) : 0, up = max(0, (dead - 0.3) / 0.7), k = up < 0.45 ? 1 : max(0.001, 1 - ((up - 0.45) / 0.55) ** 2);
    R.scale.y *= (1 - 0.38 * plop + 0.12 * sin(min(1, up * 2.5) * PI)) * k; R.scale.x *= (1 + 0.24 * plop) * k; R.scale.z *= (1 + 0.24 * plop) * k;
    R.position.y += sin(min(1, up) * PI * 0.75) * 0.55 * min(2.2, e.height); R.rotation.y += up * up * 8;
  }
  const beat = (a.t + (e.id || 0) * 0.7) % 3.9, awake = e.aggro || e._atk, doze = p.doze && !awake;
  if (p.doze) { p.doze.visible = doze || dead > 0; p.eye.visible = !p.doze.visible; }
  if (p.eye) p.eye.scale.y *= dead > 0 || a.sg > 0.4 ? 0.14 : beat < 0.13 ? 0.12 : 1 - 0.28 * w;
  if (p.brow) p.brow.position.y -= p.browR * (0.55 * w + (awake ? 0.2 : 0));
}

/** Its fall takes a little longer: enemies.js asks. */
export const soft = (e) => !!(e.def && e.def.model && BUILD[e.def.model.kind]);
/** enemies.js calls this once, with its tables of bodies, motions and ink widths. */
export function install({ BUILD: B, ANIM, OUTLINE }) {
  Object.assign(B, BUILD); Object.assign(OUTLINE, { gloomkin: 0.022, shellback: 0.03, wisp: 0.02, puffcap: 0.022, rimefang: 0.022, lurker: 0.024, sentinel: 0.04 });
  for (const kind of Object.keys(BUILD)) { const move = ANIM[kind]; ANIM[kind] = (e, rig, a) => { move(e, rig, a); soften(e, rig, a); }; }
}
/** For bigger figures made the same way (worldboss/figures.js). */
export const shapes = { ball, bead, rod, hoop, pill, gem, lock, turned, tube, mix, along, eyePair, smile, INK, LIGHT, ROSE };
