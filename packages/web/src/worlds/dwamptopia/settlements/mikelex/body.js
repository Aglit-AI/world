// =============================================================================
// World: mikelex/body.js
// The body of Mikelex, all made here: a pleated cloth belly that folds like a bellows, a face of frosted glass, a wide wooden lid with a cloth
// edge, long brass arms, wooden clogs. mikelex/figure.js moves the pieces. Metres; it looks along +z; about 1.55 high.
// =============================================================================
import * as THREE from 'three';
import { toonMat, glowMat, addOutline, part, mergeGeometries, softDotTexture } from '../../../../rendering/toon.js';

const BRASS = '#d9a441', BRASS_D = '#a8742f', WOOD = '#657da0', WOOD_D = '#24314a', TEAL = '#3aa7a3', TEAL_D = '#237f82', CREAM = '#fff0cf', CORAL = '#f0705a', DARK = '#80ffef', APRICOT = '#4c8eae', FOLD = '#1a314a';
const TAU = Math.PI * 2, V = (x, y) => new THREE.Vector2(x, y), clamp = (v) => Math.max(0, Math.min(1, v));
const ball = (r = 1, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b), rod = (r, l, n = 10) => new THREE.CylinderGeometry(r, r, l, n), hoop = (r, t, n = 36) => new THREE.TorusGeometry(r, t, 8, n);
/** Turn a profile [[radius, height], …] round, coloured by fn(radius, height, angle). */
function turned(points, seg, fn) {
  const g = new THREE.LatheGeometry(points.map((p) => V(p[0], p[1])), seg), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); k.set(fn(Math.hypot(x, z), p.getY(i), Math.atan2(x, z))); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g;
}
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(t)).getHexString();

export const SIZE = { belly: 0.56, hip: 0.31, face: 0.27, glass: 0.245, arm: 0.29 };

export function buildBody() {
  const root = new THREE.Group(), rig = new THREE.Group(); root.name = 'mikelex'; root.add(rig);
  const solid = toonMat('#ffffff', { vertexColors: true, rim: 0.3 }), own = [];
  const lamp = (glow) => { const m = toonMat('#ffffff', { vertexColors: true, rim: 0.2, emissive: glow, emissiveIntensity: 0.2, unique: true }); own.push(m); return m; };
  const cloth = lamp('#0584ac'), glass = lamp('#02182e');
  const group = (at, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); at.add(g); return g; };
  const mesh = (at, parts, mat = solid, line = 0.012) => { const m = new THREE.Mesh(Array.isArray(parts) ? mergeGeometries(parts) : parts, mat); m.castShadow = true; at.add(m); if (line) addOutline(m, line); return m; };

  // ---- clogs and legs: a leg is a brass rod between the clog and the ring, so it can grow shorter
  const feet = [], legs = [];
  for (const s of [1, -1]) {
    const f = group(rig, s * 0.135, 0, 0.02);
    mesh(f, [part(ball(), WOOD, { y: 0.065, z: 0.045, sx: 0.092, sy: 0.07, sz: 0.145 }), part(ball(), WOOD_D, { y: 0.022, z: 0.04, sx: 0.098, sy: 0.026, sz: 0.15 }), part(ball(), WOOD, { y: 0.09, z: 0.155, sx: 0.05, sy: 0.045, sz: 0.045 }), part(hoop(0.056, 0.014, 20), BRASS, { y: 0.115, rx: Math.PI / 2 })]);
    feet.push(f);
    const l = group(rig, s * 0.135, 0, 0); mesh(l, [part(rod(0.026, 1), BRASS_D, { y: 0.5 })], solid, 0.01); legs.push(l);
  }
  // ---- the ring it stands on, and the belly that folds
  const hip = group(rig, 0, SIZE.hip, 0);
  mesh(hip, [part(turned([[0.001, -0.05], [0.2, -0.05], [0.262, -0.02], [0.268, 0.02], [0.235, 0.05], [0.001, 0.05]], 30, () => WOOD), null), part(hoop(0.268, 0.016), BRASS, { rx: Math.PI / 2 })]);
  const belly = group(hip, 0, 0.04, 0), N = 11, steps = 4, DEEP = 0.034, P = [], wide = (t) => 0.225 + 0.155 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.86)), 0.8);
  for (let i = 0; i <= N * steps; i++) { const t = i / (N * steps), u = (t * N) % 1, q = 1 - Math.abs(u * 2 - 1); P.push([wide(t) - DEEP * (1 - q), t * SIZE.belly]); }
  mesh(belly, turned(P, 40, (r, y) => { const t = y / SIZE.belly, in_ = (wide(t) - r) / DEEP; return t < 0.075 || t > 0.925 ? mix(CORAL, '#b9483f', in_) : mix(mix('#bddcf4', APRICOT, Math.abs(t - 0.45) * 2.4), FOLD, in_ * 0.85); }), cloth, 0.011);
  // the cords that hold the cloth together run down the outside, each with a knot in the middle
  const cords = []; for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, Q = []; for (let j = 0; j <= 10; j++) { const t = j / 10, r = wide(t) + 0.004; Q.push(new THREE.Vector3(Math.sin(a) * r, t * SIZE.belly, Math.cos(a) * r)); } cords.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 20, 0.0085, 6), TEAL), part(ball(0.021, 10, 8), TEAL, { x: Math.sin(a) * (wide(0.5) + 0.008), y: SIZE.belly * 0.5, z: Math.cos(a) * (wide(0.5) + 0.008) })); }
  mesh(belly, cords, solid, 0.005);

  // ---- what sits on top of the belly: collar, shoulders, the glass face
  const top = group(hip, 0, 0.04 + SIZE.belly, 0);
  mesh(top, [part(turned([[0.001, -0.02], [0.225, -0.02], [0.262, 0.012], [0.255, 0.05], [0.2, 0.062], [0.001, 0.062]], 30, () => BRASS), null), part(rod(0.03, 0.62), BRASS_D, { y: 0.02, rz: Math.PI / 2 }), part(ball(0.05), BRASS, { x: 0.31, y: 0.02 }), part(ball(0.05), BRASS, { x: -0.31, y: 0.02 })]);
  const head = group(top, 0, 0.055, 0), G = SIZE.glass, H = SIZE.face;
  mesh(head, turned([[G * 0.86, 0], [G * 0.97, 0.035], [G * 1.03, H * 0.35], [G * 1.03, H * 0.65], [G * 0.97, H - 0.035], [G * 0.86, H]], 40, (r, y) => mix('#07122c', '#174265', Math.abs(y / H - 0.5) * 1.5)), glass, 0.013);
  mesh(head, [part(hoop(G * 0.92, 0.02), BRASS, { y: 0.008, rx: Math.PI / 2 }), part(hoop(G * 0.92, 0.02), BRASS, { y: H - 0.004, rx: Math.PI / 2 })]);

  // ---- the face. Everything lies on the glass: at(angle) turns a piece to its place
  const at = (a, y, out = 0) => { const g = group(head, 0, y, 0), q = group(g, 0, 0, G * 1.03 + out); g.rotation.y = a; return q; };
  const flat = (list, line = 0) => { const m = new THREE.Mesh(mergeGeometries(list), face); if (line) addOutline(m, line); return m; }, face = new THREE.MeshBasicMaterial({ vertexColors: true }); own.push(face);
  const eyes = [], arcs = [], brows = [];
  const arc = (r, t, from, len, col) => part(new THREE.TorusGeometry(r, t, 7, 18, len), col, { rz: from });
  for (const s of [1, -1]) {
    const e = at(s * 0.4, H * 0.53); mesh(e, [part(hoop(0.066, 0.0095, 28), BRASS)], solid, 0.006);
    const eye = group(e); eye.add(flat([part(new THREE.BoxGeometry(1.5,1.7,1), DARK, { sx: 0.043, sy: 0.057, sz: 0.018 }), part(ball(1, 12, 8), '#ffffff', { x: -0.016, y: 0.021, z: 0.015, sx: 0.0165, sy: 0.018, sz: 0.007 }), part(ball(1, 10, 8), '#ffd9a0', { x: 0.017, y: -0.022, z: 0.0145, sx: 0.0095, sy: 0.0095, sz: 0.006 })])); eyes.push(eye);
    const a = group(e, 0, -0.016, 0.006); a.add(flat([arc(0.036, 0.0105, 0.3, Math.PI - 0.6, DARK)])); a.visible = false; arcs.push(a);
    const b = at(s * 0.42, H * 0.53 + 0.092, 0.004); mesh(b, [part(ball(1, 12, 8), WOOD_D, { sx: 0.036, sy: 0.0095, sz: 0.011 })], solid, 0.004); brows.push(b);
    at(s * 0.76, H * 0.31, -0.002).add(flat([part(ball(1, 14, 8), '#ff9a80', { sx: 0.034, sy: 0.022, sz: 0.004 })]));
  }
  const mouths = {}, M = (name, list) => { const g = at(0, H * 0.27, 0.002); g.add(flat(list)); g.visible = name === 'smile'; mouths[name] = g; };
  M('smile', [part(new THREE.TorusGeometry(0.03, 0.0072, 7, 18, Math.PI - 0.7), DARK, { y: 0.02, rz: Math.PI + 0.35 })]);
  M('open', [part(ball(1, 16, 10), DARK, { sx: 0.034, sy: 0.026, sz: 0.007 }), part(ball(1, 12, 8), CORAL, { y: -0.011, z: 0.003, sx: 0.02, sy: 0.011, sz: 0.006 })]);
  M('oh', [part(ball(1, 14, 10), DARK, { sx: 0.017, sy: 0.021, sz: 0.007 })]);
  M('worry', [part(new THREE.TorusGeometry(0.026, 0.0068, 7, 16, Math.PI - 1), DARK, { y: -0.022, rz: 0.5 })]);

  // ---- the lid: painted wood outside, bare wood below, brass ribs, a cloth edge, a ring to carry it by, a tassel
  const lidAt = group(head, 0, H + 0.012, 0), lid = group(lidAt), R = 0.47;
  const curve = (u) => 0.2 * Math.pow(1 - u, 1.25) + 0.03 * u * u * u - 0.004, prof = [[0.001, curve(0)]];
  for (let i = 1; i <= 12; i++) prof.push([R * i / 12, curve(i / 12)]); prof.push([R + 0.008, 0.008], [R - 0.012, -0.006], [R * 0.6, 0.012], [0.12, 0.05], [0.001, 0.05]);
  const list = [part(turned(prof.reverse(), 48, (r, y) => (y > curve(r / R) - 0.012 && r < R + 0.002 ? mix(TEAL, '#5cc4b8', r / R) : WOOD)), null), part(hoop(R, 0.0125, 56), BRASS, { y: 0.018, rx: Math.PI / 2 }), part(ball(1, 14, 10), BRASS, { y: 0.205, sx: 0.06, sy: 0.035, sz: 0.06 }), part(hoop(0.05, 0.0125, 22), BRASS, { y: 0.275 })];
  for (let i = 0; i < 8; i++) { const Q = []; for (let j = 1; j <= 9; j++) { const u = j / 9 * 0.98; Q.push(new THREE.Vector3(Math.sin(i / 8 * TAU) * R * u, curve(u) + 0.004, Math.cos(i / 8 * TAU) * R * u)); } list.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 12, 0.007, 5), TEAL_D)); }
  for (const s of [-1,1]) {
    list.push(part(rod(.013,.23),WOOD_D,{x:s*.215,y:.2,rz:-s*.26}),part(ball(.043,12,8),DARK,{x:s*.245,y:.315}));
    list.push(part(rod(.083,.071),WOOD,{x:s*.268,y:-.13,rz:Math.PI/2}),part(rod(.046,.077),DARK,{x:s*.274,y:-.13,rz:Math.PI/2}));
  }
  mesh(lid, list, solid, 0.013);
  const edge = []; for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; edge.push(part(ball(1, 12, 8), i % 2 ? CREAM : '#f7d9a4', { x: Math.sin(a) * (R - 0.006), z: Math.cos(a) * (R - 0.006), y: -0.012, ry: a, sx: 0.079, sy: 0.052, sz: 0.009 })); }
  mesh(lid, edge, solid, 0.007);
  const tassel = [group(lid, R * 0.82, -0.005, -R * 0.52)];
  mesh(tassel[0], [part(rod(0.006, 0.09, 6), BRASS_D, { y: -0.045 }), part(ball(0.026, 12, 8), BRASS, { y: -0.095 })], solid, 0.006);
  tassel.push(group(tassel[0], 0, -0.1, 0)); mesh(tassel[1], [part(new THREE.ConeGeometry(0.036, 0.13, 10), CORAL, { y: -0.07 }), part(hoop(0.02, 0.007, 12), CREAM, { y: -0.03, rx: Math.PI / 2 })], solid, 0.007);

  // ---- arms: two brass rods with a joint, a cloth cuff and a wooden mitten
  const arms = [];
  for (const s of [1, -1]) {
    const L = SIZE.arm, up = group(top, s * 0.31, 0.02, 0); up.rotation.order = 'YXZ'; mesh(up, [part(rod(0.021, L), BRASS, { y: -L / 2 }), part(ball(0.036, 14, 10), BRASS_D, { y: -L })], solid, 0.009);
    const low = group(up, 0, -L, 0); mesh(low, [part(rod(0.021, L - 0.04), BRASS, { y: -L / 2 + 0.02 }), part(new THREE.CylinderGeometry(0.033, 0.056, 0.085, 16), CORAL, { y: -L + 0.045 }), part(hoop(0.052, 0.009, 18), CREAM, { y: -L + 0.004, rx: Math.PI / 2 })], solid, 0.009);
    const hand = group(low, 0, -L, 0); mesh(hand, [part(ball(), WOOD, { y: -0.062, sx: 0.057, sy: 0.077, sz: 0.045 }), part(ball(1, 12, 8), WOOD, { x: -s * 0.05, y: -0.045, z: 0.014, rz: -s * 0.6, sx: 0.021, sy: 0.042, sz: 0.022 })], solid, 0.01);
    arms.push({ up, low, hand, s });
  }

  // ---- light by night: a halo round the belly and a pool on the grass
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color: '#ffa64a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.setScalar(2.1); rig.add(halo);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), glowMat('#ff9c3f', { map: softDotTexture(), opacity: 0 })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.05; pool.renderOrder = 2; root.add(pool); own.push(halo.material, pool.material);
  return { root, rig, feet, legs, hip, belly, top, head, lidAt, lid, tassel, arms, eyes, arcs, brows, mouths, cloth, glass, halo, pool, own };
}
