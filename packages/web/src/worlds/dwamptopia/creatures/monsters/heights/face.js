// monsters/heights/face.js: one face, five expressions. Both eyes of an expression are one mesh and only one is drawn at a time, so a
// face that feels something costs less than two plain eyes. It slides round the body to look at you.
//   const f = face(parent, mat, { a: angle of each eye from the front, R: distance from the axis, y, r: size, iris, lid });
//   f.show('open' | 'cross' | 'ouch' | 'dizzy' | 'shut', lids 0..1, look -1..1, up -1..1)
import { ball, small, oval, limb, group, solid, part, INK, GLEAM } from './shape.js';

const { sin, cos, PI, max } = Math;
const line = (pts, r) => limb(pts.map(([x, y]) => [x, y, 0, r]), INK, { sides: 6, steps: 4 });

/** One eye, looking along +z. s is -1 for its right eye and 1 for its left. */
function eye(kind, s, r, { tall, iris, lid }) {
  if (kind === 'ouch') return [line([[-s * 0.95 * -r, 0.75 * r], [-s * 0.75 * r, 0], [-s * 0.95 * -r, -0.75 * r]], r * 0.17)];
  if (kind === 'shut') return [line([[-1.05 * r, 0.25 * r], [-0.55 * r, -0.2 * r], [0, -0.36 * r], [0.55 * r, -0.2 * r], [1.05 * r, 0.25 * r]], r * 0.16)];
  if (kind === 'dizzy') { const q = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI * 4 * s, l = r * (0.08 + i / 16 * 1.0); q.push([sin(a) * l, cos(a) * l]); } return [limb(q.map(([x, y]) => [x, y, 0, r * 0.13]), INK, { sides: 5, steps: 2 })]; }
  const list = [oval(INK, 0, 0, 0, r, r * tall, r * 0.45), part(small, iris, { y: -r * tall * 0.3, z: r * 0.19, sx: r * 0.74, sy: r * tall * 0.56, sz: r * 0.32 }),
    oval(GLEAM, -r * 0.3, r * tall * 0.4, r * 0.42, r * 0.33, r * 0.35, r * 0.14), oval(GLEAM, r * 0.34, -r * tall * 0.42, r * 0.44, r * 0.15, r * 0.15, r * 0.1)];
  if (kind === 'cross') list.push(part(ball, lid, { x: -s * r * 0.1, y: r * tall * 0.92, z: r * 0.1, sx: r * 1.4, sy: r * 0.62, sz: r * 0.62, rz: s * 0.42 }), limb([[-s * r * 1.15, r * tall * 0.32, r * 0.42, r * 0.1], [0, r * tall * 0.66, r * 0.62, r * 0.16], [s * r * 1.2, r * tall * 1.08, r * 0.3, r * 0.1]], INK, { sides: 6, steps: 4 }));
  return list;
}
export function face(parent, mat, { a = 0.36, R, y, r = 0.1, tall = 1.25, iris = '#c8792c', lid = '#d9709a', pitch = 0 }) {
  const g = group(parent, 0, y, 0), all = {};
  for (const kind of ['open', 'cross', 'ouch', 'dizzy', 'shut']) {
    const list = []; for (const s of [-1, 1]) for (const q of eye(kind, s, r, { tall, iris, lid })) { q.rotateX(pitch); q.translate(0, 0, R); q.rotateY(s * a); list.push(q); }
    all[kind] = solid(g, mat, list, 0); all[kind].visible = kind === 'open';
  }
  let now = 'open', turn = 0, tip = 0;
  return { g, show(kind, lids = 1, look = 0, up = 0, dt = 0.016) {
    if (kind !== now) { all[now].visible = false; all[kind].visible = true; now = kind; }
    const k = 1 - Math.exp(-9 * dt); turn += (look * 0.24 - turn) * k; tip += (up * r * 0.55 - tip) * k;
    g.rotation.y = turn; g.position.y = y + tip; g.scale.y = now === 'open' || now === 'cross' ? max(0.08, lids) : 1;
  } };
}
/** What a face shows, from the state of its body. */
export function feeling(s, seed) {
  if (s.sleep) return ['shut', 1]; if (s.dead) return [s.dead < 0.12 ? 'ouch' : 'dizzy', 1]; if (s.ouch > 0) return ['ouch', 1]; if (s.ph === 'stagger') return ['dizzy', 1];
  if (s.ph === 'windup' || s.ph === 'active' || s.warn) return ['cross', 1];
  return ['open', ((s.b + seed) % 3.7) < 0.12 || ((s.b + seed) % 11.1) < 0.36 && ((s.b + seed) % 11.1) > 0.24 ? 0 : 1];
}
