// Offline: read the Quaternius libraries and express every clip as rotations of a T-posed, +Z-facing humanoid
// (the VRM "normalized" convention). Used by bake-anim.mjs and analyse.mjs. Node only.
import { readGlb, accessor } from './glb.mjs';
export const BONES = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'leftToes',
  'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'rightToes'];
export const SRC = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l',
  'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
export const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qi = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qv = (q, v) => { const r = qm(qm(q, [v[0], v[1], v[2], 0]), qi(q)); return [r[0], r[1], r[2]]; };
export const qn = (q) => { const l = Math.hypot(...q); return q.map((x) => x / l); };
export const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d = Math.abs(d); if (d > 0.9995) return qn(a.map((x, i) => x + (s * b[i] - x) * t)); const h = Math.acos(d), k = Math.sin(h), u = Math.sin((1 - t) * h) / k, v = s * Math.sin(t * h) / k; return a.map((x, i) => x * u + b[i] * v); };
function sampler(g, anim) {
  const ch = new Map();
  for (const c of anim.channels) { const s = anim.samplers[c.sampler]; ch.set(c.target.node + '/' + c.target.path, { t: accessor(g, s.input), v: accessor(g, s.output), step: s.interpolation === 'STEP' }); }
  return (node, path, time) => { const c = ch.get(node + '/' + path); if (!c) return null; const n = path === 'rotation' ? 4 : 3, T = c.t; let i = 0; while (i < T.length - 1 && T[i + 1] <= time) i++;
    const a = Array.from(c.v.slice(i * n, i * n + n)); if (i >= T.length - 1 || time <= T[i]) return a; const u = c.step ? 0 : (time - T[i]) / (T[i + 1] - T[i]); const b = Array.from(c.v.slice(i * n + n, i * n + 2 * n)); return n === 4 ? slerp(a, b, u) : a.map((x, k) => x + (b[k] - x) * u); };
}
export function openLib(path) {
  const g = readGlb(path), N = g.json.nodes, par = N.map(() => -1); N.forEach((n, i) => (n.children || []).forEach((c) => { par[c] = i; }));
  const idx = SRC.map((s) => N.findIndex((n) => n.name === s));
  const world = (samp, t) => { const W = N.map(() => null); const get = (i) => { if (W[i]) return W[i]; const n = N[i]; const q = (samp && samp(i, 'rotation', t)) || n.rotation || [0, 0, 0, 1], p = (samp && samp(i, 'translation', t)) || n.translation || [0, 0, 0], s = n.scale || [1, 1, 1];
    if (par[i] < 0) return (W[i] = { q, p, s }); const P = get(par[i]); const r = qv(P.q, p.map((x, k) => x * P.s[k])); return (W[i] = { q: qm(P.q, q), p: [P.p[0] + r[0], P.p[1] + r[1], P.p[2] + r[2]], s: s.map((x, k) => x * P.s[k]) }); }; return N.map((_, i) => get(i)); };
  const tp = g.json.animations.find((a) => a.name === 'A_TPose'); const rest = world(sampler(g, tp), 0);
  const hipsH = rest[idx[0]].p[1];
  const clips = {};
  for (const a of g.json.animations) { const dur = Math.max(...a.samplers.map((s) => g.json.accessors[s.input].max[0])); const samp = sampler(g, a);
    clips[a.name] = { dur, at(t) { const W = world(samp, t); const wq = idx.map((i) => qm(W[i].q, qi(rest[i].q)));      // world rotation relative to the T-pose
      const local = wq.map((q, k) => (PARENT[k] < 0 ? q : qm(qi(wq[PARENT[k]]), q))); return { local, world: wq, pos: idx.map((i) => W[i].p), hips: W[idx[0]].p.map((x) => x / hipsH) }; } }; }
  return { clips, rest: idx.map((i) => rest[i].p), hipsH };
}
const R = new URL('../../../../assets/', import.meta.url).pathname;
export const LIBS = [R + 'anim-ual1/x/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb', R + 'anim-ual2/x/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'];
