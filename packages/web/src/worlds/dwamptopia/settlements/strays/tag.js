// strays/tag.js: their names over their heads, with the villagers' own style (.ntag in the page's style). ui.js keeps the people's; these two are ours.
import { breedName } from '../../../../journal/dogGuide.js';
import { G } from '../../../../core.js';

const NEAR = 14, tags = new Map(); let v = null;
export function tag(id, name, x, y, z, far) {
  let q = tags.get(id); const cam = G.three.camera, on = far < NEAR && G.mode === 'play' && !!cam;
  if (!on) { if (q && q.on) { q.on = false; q.el.style.opacity = 0; } return; }
  if (!q || !q.el.isConnected) { const near = document.querySelector('.ntag'); if (!near) return; const el = near.cloneNode(true); el.children[0].textContent = ''; el.children[0].classList.remove('on'); el.children[1].innerHTML = ''; el.children[1].style.display = 'none'; el.children[2].textContent = id===0?name+' · '+breedName('stray_0'):name; el.children[2].classList.add('on'); el.style.opacity = 0; near.parentNode.append(el); q = { el, on: false }; tags.set(id, q); }
  if (!v) v = cam.position.clone(); v.set(x, y, z).project(cam); const seen = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
  if (seen) q.el.style.transform = 'translate3d(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px,0) translate(-50%,-100%)'; if (seen !== q.on) { q.on = seen; q.el.style.opacity = seen ? 1 : 0; }
}
export function hideTags() { for (const q of tags.values()) { q.on = false; q.el.style.opacity = 0; } }
