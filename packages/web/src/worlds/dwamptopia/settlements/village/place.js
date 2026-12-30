// Choosing a spot for a banner or a building: a see-through model walks ahead of the hero, a ring shows how much land it takes, and a line of
// words says why it cannot stand there. Nothing is sent until the player presses Place here.
import * as THREE from 'three';
import { G, heightAt } from '../../../../core.js';
import { resolveCircle } from '../../geography/world.js';
import { dress, el, button, shield } from '../../../../buildings/creator/look.js';
import { PROJECTS, VIL, shoreYaw, siteProblem } from './rules.js';
import * as M from './models.js';

const GOOD = '#8fe3c0', BAD = '#ff7a66';
let ctx = null, job = null, bar = null, line = null, go = null, tint = null, ring = null, hint = null;
const out = { x: 0, z: 0, hit: false };

export function init(c) {
  ctx = c; dress();
  window.addEventListener('keydown', (e) => {
    if (!job || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyF' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); put(); } else if (e.code === 'Escape' || e.code === 'KeyX') { e.preventDefault(); e.stopImmediatePropagation(); stop(); }
  }, true);
}
/** A ring that lies on the ground: a strip whose points are set to the land's height. */
function makeRing() { const n = 72, g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 5; m.userData.noOutline = true; return m; }
function layRing(x, z, r) { const a = ring.geometry.attributes.position, w = r > 10 ? 0.35 : 0.14; for (let i = 0; i <= 72; i++) { const t = i / 72 * Math.PI * 2; for (const k of [0, 1]) { const q = r + (k ? w : 0), u = x + Math.sin(t) * q, v = z + Math.cos(t) * q; a.setXYZ(i * 2 + k, u, Math.max(heightAt(u, v), 0) + 0.12, v); } } a.needsUpdate = true; }

/** o: { kind: 'banner' | project, village?, label, test?(x, z), done(x, z, yaw) } */
export function start(o) {
  stop(); if (G.mode !== 'play') return;
  tint ||= new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: true, fog: false, toneMapped: false }); ring ||= makeRing();
  const g = o.kind === 'banner' ? M.banner(0) : M.building({ k: o.kind, n: (o.village.b.filter((b) => b.k === o.kind).length + 1), x: 0, z: 0, w: 0 }, 0.3);
  M.ghostly(g, tint); job = { ...o, g, r: o.kind === 'banner' ? VIL.R : PROJECTS[o.kind].r, far: o.kind === 'banner' ? 4.5 : PROJECTS[o.kind].r + 3.2, why: 'x', yaw: 0 }; ctx.scene.add(g, ring);
  if (!bar) {
    bar = el('div', 'ow ow-panel'); bar.id = 'vil-place'; bar.style.cssText = 'left:50%;bottom:max(96px,calc(env(safe-area-inset-bottom) + 84px));transform:translateX(-50%);padding:10px 14px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;border:1px solid rgba(255,226,160,.35);max-width:94vw';
    line = el('b', ''); line.style.cssText = 'flex:1 0 100%;text-align:center;font-size:17px'; hint = el('span', '', 'Walk to move it'); hint.style.opacity = '.8'; go = button('Place here', put, { key: 'F' }); bar.append(line, hint, go, button('Cancel', stop, { key: 'X' })); shield(bar); document.body.append(bar);
  }
  bar.hidden = false; update(0);
}
export const active = () => !!job;
export function stop() { if (!job) return; M.dispose(job.g); ring.removeFromParent(); job = null; if (bar) bar.hidden = true; }
/** The village changed while its owner was choosing: judge by the new one. */
export function changed(v) { if (job && job.village && job.village.i === v.i) job.village = v; }
function put() { if (!job || job.why) return; const j = job, { x, z, yaw } = j; stop(); j.done(x, z, yaw); }

export function update() {
  if (!job) return; if (G.mode === 'title' || G.mode === 'boot') { stop(); return; }
  const p = G.player.pos, a = G.player.yaw, x = Math.round((p.x + Math.sin(a) * job.far) * 10) / 10, z = Math.round((p.z + Math.cos(a) * job.far) * 10) / 10, v = job.village;
  if (x === job.x && z === job.z && job.v === v) return;
  job.x = x; job.z = z; job.v = v;
  const shore = job.kind !== 'banner' && PROJECTS[job.kind].shore; job.yaw = shore ? shoreYaw(x, z) ?? a : v ? Math.atan2(v.x - x, v.z - z) : 0;
  let why = v ? siteProblem(v, job.kind, x, z, job.yaw) : job.test(x, z);
  if (!why && v && G.sys.raise && G.sys.raise.raisedAt(x, z, job.r)) why = 'Walls or floors stand there already.';
  if (!why && !shore) { resolveCircle(x, z, v ? job.r * 0.72 : 1.2, out); if (out.hit) why = 'Something is in the way.'; }
  job.why = why; const y = Math.max(heightAt(x, z), 0); job.g.position.set(x, y, z); job.g.rotation.y = job.yaw; layRing(x, z, job.r);
  tint.color.set(why ? BAD : GOOD); ring.material.color.set(why ? BAD : GOOD); line.textContent = why || job.label; line.style.color = why ? '#ffb3a6' : '#fff8ea'; go.disabled = !!why; go.style.opacity = why ? '.45' : '1';
}
