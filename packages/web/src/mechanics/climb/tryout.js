// =============================================================================
// World — climb/tryout.js
// Tries walls in the running game with the hero's real steps, faster than the clock. Nothing loads it by itself. In the game's console:
//   load src/mechanics/climb/tryout.js as t, then t.all()       t.measure() compares heights with what is drawn
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../../core.js';
import * as player from '../../characters/player.js';
import { VILLAGE } from '../../worlds/dwamptopia/content/data.js';
import { WALLS, FENCES, HEDGES } from '../../worlds/dwamptopia/geography/lanternrest.js';
import { land, solids } from './index.js';
import { surfaceOf } from './solids.js';

const P = G.player, mid = (run, k = 0) => ({ x: (run[k][0] + run[k + 1][0]) / 2, z: (run[k][1] + run[k + 1][1]) / 2, yaw: Math.atan2(run[k][1] - run[k + 1][1], run[k + 1][0] - run[k][0]) });
const near = (x, z, f = () => true) => land.all.filter(f).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
const house = (id) => { const b = VILLAGE.buildings.find((q) => q.id === id); return { x: b.x, z: b.z, yaw: b.yaw }; };
export const TEN = () => ({
  'low stone wall': { at: mid(WALLS[0]), run: 7 }, fence: { at: mid(FENCES[1]), run: 7 }, hedge: { at: mid(HEDGES[1]), run: 7 },
  well: { at: house('well'), run: 5, jump: 1 }, bench: { at: near(-25.6, 288.4, (q) => q.top - heightAt(q.x, q.z) < 0.6 && q.kind === 'thing'), run: 4, jump: 0.8 }, 'wood pile': { at: near(-25.8, 320.6, (q) => q.kind === 'thing' && q.hx > 1.2), run: 5, jump: 1.2, side: Math.PI / 2 },
  'house roof': { at: house('house_f'), run: 9, jump: 1, secs: 7, side: Math.PI / 2 }, 'watch post': { at: house('post'), run: 7, jump: 1, secs: 6 }, boulder: { at: near(-20, 300, (q) => q.kind === 'rock' && q.top - heightAt(q.x, q.z) < 2), run: 6, jump: 1.2 },
  'ruined wall': { at: near(0, 0, (q) => q.kind === 'wall' && Math.abs(q.hx - 4.3) < 0.01), run: 6, jump: 1, secs: 5 }, 'palace pillar': { at: near(0, 0, (q) => q.kind === 'smooth' && q.r === 1.25), run: 6, jump: 1 },
});
/** Run at a thing from its front (or side: radians round it), jump `jump` metres before its middle's edge. One line of what happened. */
export function go(o, old = false) {
  const a = (o.at.yaw || Math.atan2(o.at.s || 0, o.at.c || 1)) + (o.side || 0), dx = -Math.sin(a), dz = -Math.cos(a), keep = { climb: P.climb, floors: P.floors.slice(), stamina: P.stamina }, it = G.intent, was = { ...it }, mode = G.mode; G.mode = 'play';
  player.teleport(o.at.x - dx * o.run, o.at.z - dz * o.run, Math.atan2(dx, dz)); if (old) { P.climb = null; P.floors.length = 0; } P.stamina = P.maxStamina; const y0 = P.pos.y, seen = new Set(); let top = 0, topD = 0, t = 0, inside = 0, jumped = false, floorAt = 0;
  for (; t < (o.secs || 2.6); t += 1 / 60) {
    Object.assign(it, { moveX: 0, moveZ: 1, jump: false, jumpHeld: true, sprint: !!o.sprint, drop: false, attack: false, dash: false, skill: false, ult: false, attackHeld: false, switchTo: 0, zoom: 0, lookX: 0, lookY: 0 }); G.cam.yaw = Math.atan2(dx, dz);
    if (o.jump && P.state === 'ground' && !jumped) { const q = solids.at(P.pos.x + dx * (o.jump + 0.4), P.pos.z + dz * (o.jump + 0.4), P.pos.y + 0.5); if (q && q.kind !== 'folk') { it.jump = true; jumped = true; } }
    player.update(1 / 60); const c = G.sys.climb.debug(); if (c.move) seen.add(c.move); const up = P.pos.y - heightAt(P.pos.x, P.pos.z); if (up > top) top = up; if (P.state === 'ground' && up > 0.15) { floorAt = Math.max(floorAt, up); topD += 1 / 60; }
    const q = solids.at(P.pos.x, P.pos.z, P.pos.y + 0.5); if (q && !c.move && q.kind !== 'folk') inside++; if (o.stop && o.stop(P)) break;
  }
  const past = (P.pos.x - o.at.x) * dx + (P.pos.z - o.at.z) * dz; Object.assign(it, was); P.climb = keep.climb; P.floors.length = 0; P.floors.push(...keep.floors); P.stamina = keep.stamina; G.mode = mode;
  return `${past > 0.3 ? 'over' : 'stopped before the middle'} (${past.toFixed(1)} m), highest ${top.toFixed(1)} m, stood ${topD.toFixed(1)} s at up to ${floorAt.toFixed(1)} m, moves ${[...seen].join('+') || '-'}${inside ? ', INSIDE ' + inside : ''}, y ${(P.pos.y - y0).toFixed(1)}`;
}
export function all(old = false) { const out = {}; for (const [k, o] of Object.entries(TEN())) { try { out[k] = go(o, old); } catch (e) { out[k] = 'error ' + e.message; } } return out; }

const rc = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
/** What is drawn highest at (x, z). */
export function drawn(x, z, from = 60) { const hits = []; rc.set(new THREE.Vector3(x, heightAt(x, z) + from, z), down); G.three.scene.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.position || m.isSkinnedMesh || m.material.transparent) return; for (let p = m; p; p = p.parent) if (!p.visible) return; try { (m.isInstancedMesh ? THREE.InstancedMesh : THREE.Mesh).prototype.raycast.call(m, rc, hits); } catch { /* not a plain mesh */ } }); hits.sort((a, b) => b.point.y - a.point.y); return hits.length ? hits[0].point.y : null; }
/** Our height against the drawn one at the middle and near two edges of the solids chosen: [what, drawn - ours...] above the ground. */
export function measure(list) { return list.map((q) => { const p = (u, v) => (q.r !== undefined ? [q.x + u * q.r, q.z + v * q.r] : [q.x + u * q.hx * q.c + v * q.hz * q.s, q.z - u * q.hx * q.s + v * q.hz * q.c]); return [q.kind, (q.r || q.hx).toFixed(1), ...[[0, 0], [0.8, 0], [0, 0.8], [0.05, 0.4]].map(([u, v]) => { const [x, z] = p(u, v), h = drawn(x, z), g = heightAt(x, z); return h === null ? '-' : (h - g).toFixed(2) + '/' + (surfaceOf(q, x, z) - g).toFixed(2); })].join(' '); }); }
