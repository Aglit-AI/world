// =============================================================================
// World: vik/index.js
// What moves at The Open Secret besides Vik: steam over the pots and bowls, and his welcome when somebody walks in. He himself walks,
// talks and sells with the other townsfolk (folk/), the building stands in the land (house.js). init(ctx) once, update(dt) every frame.
// =============================================================================
import * as THREE from 'three';
import { G } from '../../../../core.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { SITE, VIK_JOB, at, inside } from './who.js';
import { STEAM } from './house.js';

const PER = 5, LIFE = 2.6, NEAR = 45, AWAY = 40, M = new THREE.Matrix4(), day = new THREE.Color('#fffaf4'), dark = new THREE.Color('#8d8fb4');
const HELLO = ['Come in, come in! There is no door!', 'A guest! Sit, sit, anywhere!', 'You smell that? That is for you.', 'Big table is free! Every table is a big table!'];
let steam = null, t = 0, spots = [], npc = null, was = false, seen = -1e9, told = 0;

export function init(ctx) {
  setJob('vik', VIK_JOB);
  spots = STEAM.map(([x, y, z, s]) => { const [X, Z] = at(x, z); return [X, SITE.ground + y, Z, s]; });
  steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false }), spots.length * PER);
  steam.name = 'kitchen steam'; steam.frustumCulled = false; steam.matrixAutoUpdate = false; steam.raycast = () => {}; steam.userData.noOutline = true; steam.visible = false; ctx.scene.add(steam);
}
export function update(dt) {
  if (!steam) return; const p = G.player.pos, near = G.mode !== 'title' && Math.hypot(p.x - SITE.x, p.z - SITE.z) < NEAR; steam.visible = near; if (!near) { was = false; return; }
  t += dt; steam.material.color.copy(day).lerp(dark, G.env.night || 0); let k = 0;
  spots.forEach(([x, y, z, s], i) => { for (let j = 0; j < PER; j++) { const u = (t / LIFE + j / PER + i * 0.41) % 1, r = s * (0.05 + 0.13 * u) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 2.2); M.makeScale(r, r * 1.15, r); M.setPosition(x + Math.sin(t * 1.3 + i * 2 + j * 1.9) * 0.07 * u, y + u * 0.75 * s, z + Math.cos(t * 1.1 + j) * 0.05 * u); steam.setMatrixAt(k++, M); } });
  steam.instanceMatrix.needsUpdate = true;
  // the welcome: once when you come in, not again while you walk in and out
  const [lx, lz] = inside(p.x, p.z), here = Math.abs(lx) < SITE.w / 2 && Math.abs(lz) < SITE.d / 2 && p.y < SITE.ground + 2; if (here) { if (!was && t - seen > AWAY) welcome(); seen = t; } was = here;
}
function welcome() {
  if (G.mode !== 'play' || G.combat.inCombat) return; if (!npc || !G.npcs.includes(npc)) npc = G.npcs.find((n) => n.id === 'vik'); if (!npc || !npc.visible || npc.down || !npc._bark) return;
  const b = npc._bark; b.text = HELLO[told++ % HELLO.length]; b.t = 3.6; npc.bark = b; npc._barkCd = Math.max(npc._barkCd || 0, 12);
}
