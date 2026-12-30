// monsters/heights/impact.js: what their blows and falls do to the ground and the air, with the shared kit of great fights
// (src/worlds/dwamptopia/battles/epic/EPIC.md), which follows the quality, flash and shake settings. It only watches: index.js calls frame() once a frame for a
// monster that is drawn, and what is seen comes from the phase it is in, on every player's screen alike. Nothing here changes a fight.
import * as THREE from 'three';
import { G, heightAt } from '../../../../../core.js';
import * as epic from '../../../battles/epic/index.js';

const { sin, cos, PI, max, min, hypot, floor } = Math, NEAR = 46, FAR = 95;
const LIGHT = { rime: '#9fe6ff', volt: '#ffe25a', bloom: '#c4f07a', ember: '#ffb27a', none: '#ffe0a0' }, GROUND = { peak: '#f3f8ff', highlands: '#dcd8cc' };
const a = new THREE.Vector3(), b = new THREE.Vector3(), ground = (x, z) => max(0, heightAt(x, z));
const dust = (M, x, z, r, power, n) => epic.dust(x, z, { r, power, n, up: 1.2, color: GROUND[M.k.region] });
const jolt = (M, power) => { if (M.pd < 18) epic.kick(power * (1 - M.pd / 18)); };
const slam = (M, x, z, power, r, color) => epic.impact(x, z, { power, r, color, stone: M.k.region === 'peak' ? '#a9d4ee' : '#8d88a0', dusty: GROUND[M.k.region] });
/** Something of theirs meets the ground: small ones raise dust and a ring, great ones shake it. */
function thud(M, x, z, r, color, power = 0.4) {
  if (M.k.big) { slam(M, x, z, power, r, color); return; }
  epic.ring(x, z, { r, dur: 0.38, color }); dust(M, x, z, r * 0.3, 0.42, 9); epic.sparks(x, ground(x, z) + 0.3, z, { n: 9, power: 0.45, color }); jolt(M, 0.16);
}

/** The blow lands: where the mark lay, and as large. */
function blow(M, m) {
  const color = LIGHT[m.element] || LIGHT.none, s = sin(M.yaw), c = cos(M.yaw), at = (d) => [M.x + s * d, M.z + c * d];
  if (m.shape === 'target') thud(M, M.tx, M.tz, m.r, color, 0.75);
  else if (m.shape === 'ring' || m.shape === 'circle') thud(M, M.x, M.z, m.range, color, 0.85);
  else if (m.shape === 'rain') for (const q of M.spots) { epic.ring(q.x, q.z, { r: m.r, dur: 0.35, color }); dust(M, q.x, q.z, 0.5, 0.4, 5); epic.sparks(q.x, ground(q.x, q.z) + 0.3, q.z, { n: 6, power: 0.5, color }); if (q === M.spots[0]) jolt(M, M.k.big ? 0.3 : 0.12); }
  else if (m.shape === 'arc') { const [x, z] = at(M.k.stats.radius + 0.6); epic.sparks(x, ground(x, z) + M.up + M.k.stats.height * 0.5, z, { n: M.k.big ? 34 : 16, power: M.k.big ? 1.2 : 0.8, color, dx: s * 1.3, dy: 0.1, dz: c * 1.3 }); for (const d of [0.35, 0.7]) { const [u, v] = at(m.range * d); dust(M, u, v, m.range * d * 0.35, M.k.big ? 0.9 : 0.5, 7); } jolt(M, M.k.big ? 0.45 : 0.14); }
  else if (m.rush) { const [x, z] = at(M.k.stats.radius * 0.7); thud(M, x, z, M.k.big ? 5 : 1.8, color, 0.5); }
  else { for (let i = 1; i <= (M.k.big ? 5 : 3); i++) { const [x, z] = at(m.range * i / (M.k.big ? 5 : 3)); dust(M, x, z, m.width * 0.3, M.k.big ? 0.8 : 0.4, 6); epic.sparks(x, ground(x, z) + 0.5, z, { n: 7, power: 0.7, color, dx: s, dz: c }); } if (M.k.big) epic.cracks(...at(m.range * 0.55), { r: m.width, dur: 5, color }); jolt(M, M.k.big ? 0.7 : 0.14); }
}

/** kind -> [seconds into the fall, what is seen] */
const FALL = {
  skirlsack: [[0.62, (M) => thud(M, M.x, M.z, 2, LIGHT.none)]],
  tottercairn: [[0.55, (M) => thud(M, M.x, M.z, 2.4, LIGHT.none)], [0.95, (M) => dust(M, M.x, M.z, 1, 0.4, 7)]],
  stonelull: [[0.42, (M) => thud(M, M.x, M.z, 1.8, LIGHT.none)]],
  glissel: [[0.45, (M) => thud(M, M.x, M.z, 1.8, LIGHT.rime)], [0.8, (M) => dust(M, M.x, M.z, 0.8, 0.4, 6)]],
  thunderloaf: [[0.3, (M) => epic.sparks(M.x, M.y + 1, M.z, { n: 16, power: 0.5, color: LIGHT.volt })], [1.3, (M) => epic.ring(M.x, M.z, { r: 1.8, dur: 0.5, color: '#86c8ff' })]],
  twirlsam: [[0.82, (M) => thud(M, M.x, M.z, 1.6, LIGHT.none)], [1.45, (M) => dust(M, M.x, M.z, 0.4, 0.4, 7)]],
  hushcap: [[0.95, (M) => thud(M, M.x, M.z, 2.1, LIGHT.rime)]],
  floehold: [[0.5, (M) => slam(M, M.x, M.z, 0.45, 5, LIGHT.rime)], [1.32, (M) => { slam(M, M.x, M.z, 1.1, 12, LIGHT.rime); epic.hold(0.9); epic.flash(LIGHT.rime, 0.4); epic.embers(M.x, M.z, { r: 6, n: 26, color: '#dff6ff', h: 4 }); }]],
  galleoon: [[0.5, () => epic.hold(0.9)], [1.45, (M) => { slam(M, M.x, M.z, 1, 11, LIGHT.none); epic.embers(M.x, M.z, { r: 6, n: 24, color: '#ffe0a0', h: 4 }); }], [2.1, (M) => { epic.ring(M.x, M.z, { r: 5, dur: 0.7, color: LIGHT.none }); dust(M, M.x, M.z, 1.6, 0.9, 12); }]],
};
/** The two great ones: a name, a sky and a light that gathers. */
const GREAT = {
  floehold: { title: 'The arch that walks', color: '#c8f1ff', sky: { sun: '#cfeaff', shade: '#5b78b8', haze: '#a9cdee', low: '#bfe2f8', high: '#3f66a8', rim: '#d8f6ff', dark: 0.14, thick: 1.15, k: 0.5 }, glow: (M) => (M.mv === 'breath' ? [3.1, 2.3, 2.2] : [0, 2.0, 1.8]) },
  galleoon: { title: 'It has never once been late', color: '#ffe3a6', sky: { sun: '#ffe2ae', shade: '#7c86b4', haze: '#f0d2b0', low: '#ffd9a8', high: '#4a7cc0', rim: '#fff0cc', dark: 0.03, thick: 1, k: 0.35 }, glow: (M) => (M.mv === 'gust' ? [1.6, 2.6, 2.2] : M.mv === 'ram' ? [2.6, 3.8, 1.8] : [0, 1.1, 1.6]) },
};
const FIGHT = { chase: 1, windup: 1, active: 1, recover: 1, stagger: 1 };

/** Once a frame, after the body has taken its pose. */
export function frame(M, B) {
  const k = M.k, was = M.seenPh, m = M.mv && k.moves[M.mv], id = k.id + M.i; M.seenPh = M.ph;
  if (M.pd > (k.big ? FAR : NEAR)) { M.felt = M.deadT; return; }
  const low = G.settings.quality === 'low';
  if (M.gone) { const t0 = M.felt || 0; for (const [t, show] of FALL[k.id] || []) if (t0 < t && M.deadT >= t && M.deadT < t + 0.5) show(M); M.felt = M.deadT; return; }
  M.felt = 0;
  // a rush lands at its end, everything else as the warning ends (index.js: swing)
  const end = m && (m.rush || m.over || m.kind === 'lob'); if (m && ((!end && was === 'windup' && M.ph === 'active') || (end && was === 'active' && M.ph === 'recover'))) blow(M, m);
  const g = GREAT[k.id]; if (g) {
    if (was === 'calm' && FIGHT[M.ph] && M.pd < 50 && G.time.now - (M.named || -99) > 60) { M.named = G.time.now; epic.card(k.name, g.title, { color: g.color, dur: 3 }); epic.ring(M.x, M.z, { r: 9, dur: 0.7, color: g.color }); epic.kick(0.4); }
    if (FIGHT[M.ph] && M.pd < 45) { epic.mood(g.sky); epic.back(id, 3); }
    if (M.ph === 'windup' && m) { const w = min(1, M.t / m.windup), [f, h, r] = g.glow(M); epic.glow(id, M.x + sin(M.yaw) * f, M.y + M.up + h, M.z + cos(M.yaw) * f, w * w * 0.8, { color: LIGHT[m.element] || LIGHT.none, r }); }
    if (!k.flies && M.run > 0.25) { const st = floor(M.b * 4.4 / PI); if (st !== M.stepped) { M.stepped = st; if (!low) { const s = st % 2 ? 1 : -1; dust(M, M.x + cos(M.yaw) * 1.5 * s, M.z - sin(M.yaw) * 1.5 * s, 0.8, 0.5, 5); jolt(M, 0.12); } } }
  }
  // the trail of what is swung: the body names its limbs, from the inner to the outer end
  const T = B.trail; if (T && T.moves[M.mv] && (M.ph === 'active' || (T.early && M.ph === 'windup' && m && M.t > m.windup * 0.8))) T.limbs.forEach(([p, q], i) => { p.getWorldPosition(a); q.getWorldPosition(b); epic.trail(id + i, a.x, a.y, a.z, b.x, b.y, b.z, { color: T.color, life: 0.2 }); });
}
/** It is gone for good. */
export function gone(M) { dust(M, M.x, M.z, M.k.big ? 2 : 0.6, M.k.big ? 0.9 : 0.4, M.k.big ? 14 : 7); }
/** It has had enough of you. */
export function roused(M) { epic.ring(M.x, M.z, { r: M.k.big ? 7 : 2.6, dur: 0.45, color: LIGHT.none }); }
