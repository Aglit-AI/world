// kevins/tags.js: "Kevin" and "Tong" over them when one is near, in the look of the villagers' names (.ntag-name in ui.css). The box is not an .ntag: strays/tag.js copies the first of those.
import { G } from '../../../../core.js';

const NEAR = 14, MOST = 10, HIGH = 1.18, near = [], tags = []; let box = null, v = null;
function build() {
  const root = document.getElementById('ui-root'); if (!root) return false; if (box && box.isConnected) return true;
  box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0'; tags.length = 0;
  for (let n = 0; n < MOST; n++) { const el = document.createElement('div'), nm = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;opacity:0;will-change:transform'; nm.className = 'ntag-name on'; el.append(nm); box.append(el); tags.push({ el, nm, name: '', on: false }); }
  root.prepend(box); return true;
}
/** For each slime of this frame that has a name to show. */
export function tag(name, x, y, z) { const d = Math.hypot(x - G.player.pos.x, z - G.player.pos.z); if (d < NEAR) near.push({ name, x, y, z, d }); }
export function tagsDone() {
  if (!near.length && !(box && tags.some((t) => t.on))) return; if (!build()) { near.length = 0; return; }
  const cam = G.three.camera; if (!v) v = cam.position.clone(); if (near.length > MOST) near.sort((a, b) => a.d - b.d); let n = 0;
  if (G.mode === 'play') for (const q of near) {
    if (n >= MOST) break; v.set(q.x, q.y + HIGH, q.z).project(cam); if (v.z >= 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue;
    const t = tags[n++]; if (t.name !== q.name) t.nm.textContent = t.name = q.name; if (!t.on) { t.on = true; t.el.style.opacity = '1'; }
    t.el.style.transform = 'translate3d(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px,0) translate(-50%,-100%)';
  }
  for (; n < MOST; n++) if (tags[n].on) { tags[n].on = false; tags[n].el.style.opacity = '0'; } near.length = 0;
}
