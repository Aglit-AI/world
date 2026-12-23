// Offline: bake the handful of CC0 clips the heroes use into one compact file, assets/anime/moves.bin.
// Layout: uint32 LE header length, JSON header { bones, clips: { name: { dur, n, off, loop } } }, then int16 frames:
// 22 quaternions (x 32767) + hips xyz in hip heights (x 8192). Rotations are relative to a T-pose facing +Z.
import { writeFileSync } from 'node:fs';
import { openLib, LIBS, BONES } from './animlib.mjs';
const [A, B] = LIBS.map(openLib), FPS = 30;
const WANT = {                                 // name: [library, clip, from, to]
  idle: [A, 'Idle_Loop'], idleFold: [B, 'Idle_FoldArms_Loop'], idleSword: [A, 'Sword_Idle'], talk: [A, 'Idle_Talking_Loop'],
  walk: [A, 'Walk_Loop'], walkFormal: [A, 'Walk_Formal_Loop'], jog: [A, 'Jog_Fwd_Loop'], sprint: [A, 'Sprint_Loop'],
  jump: [A, 'Jump_Start', 0.1, 0.75], air: [A, 'Jump_Loop'], land: [A, 'Jump_Land'], roll: [A, 'Roll', 0, 1.1],
  swim: [A, 'Swim_Fwd_Loop'], tread: [A, 'Swim_Idle_Loop'], hit: [A, 'Hit_Chest'], knock: [B, 'Hit_Knockback'], death: [A, 'Death01'],
  swordA: [B, 'Sword_Regular_A'], swordB: [B, 'Sword_Regular_B'], swordC: [B, 'Sword_Regular_C', 0, 1.4], swordHeavy: [B, 'Sword_Heavy_Combo', 0, 3.3],
  swordDash: [B, 'Sword_Dash', 0, 1.3], overhead: [A, 'Sword_Attack', 0, 1.0], toss: [B, 'OverhandThrow', 0, 1.1],
};
const clips = {}, data = []; let off = 0;
for (const name in WANT) {
  const [lib, src, t0 = 0, t1] = WANT[name], c = lib.clips[src], end = t1 === undefined ? c.dur : Math.min(t1, c.dur), dur = end - t0, n = Math.max(2, Math.round(dur * FPS) + 1);
  clips[name] = { dur: +dur.toFixed(5), n, off, loop: /_Loop$/.test(src) || src === 'Sword_Idle', src };
  const prev = [];
  for (let f = 0; f < n; f++) { const s = c.at(Math.min(end, t0 + dur * f / (n - 1)));
    s.local.forEach((q, i) => { const p = prev[i]; if (p && p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] < 0) q = q.map((x) => -x); prev[i] = q; for (const x of q) data.push(Math.round(x * 32767)); });
    for (const x of s.hips) data.push(Math.round(x * 8192)); }
  off += n * (BONES.length * 4 + 3);
}
let head = Buffer.from(JSON.stringify({ bones: BONES, hipsRest: A.rest[0].map((x) => +(x / A.hipsH).toFixed(4)), hipsH: A.hipsH, clips }));
head = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 32)]);
const len = Buffer.alloc(4); len.writeUInt32LE(head.length); const body = Buffer.from(Int16Array.from(data).buffer);
const out = new URL('../../../assets/anime/moves.bin', import.meta.url).pathname;
writeFileSync(out, Buffer.concat([len, head, body]));
console.log(out, ((4 + head.length + body.length) / 1024).toFixed(0) + ' KB', Object.entries(clips).map(([k, v]) => k + ':' + v.dur).join(' '));
