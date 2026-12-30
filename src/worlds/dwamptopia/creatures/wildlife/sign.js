// World: wildlife/sign.js
// The name over an animal that has one of its own (kind.named: from how many metres it can be read). It looks like the villagers' (ui.css .ntag-name).
import { G } from '../../../../core.js';

const signs = new Map();                 // animal -> its label
let v = null;
function make(a) {
  const el = document.createElement('div'), n = document.createElement('div');
  el.className = 'ntag'; el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;opacity:0;will-change:transform'; n.className = 'ntag-name on'; n.textContent = a.k.name;
  el.append(n); signs.set(a, el); return el;
}
/** Once a frame, for every named animal: is it there to be seen? */
export function sign(a, shown) {
  let el = signs.get(a); const cam = G.three && G.three.camera, root = document.getElementById('ui-root');
  if (!shown || !cam || !root || !(a.dist < a.k.named)) { if (el) el.style.opacity = '0'; return; }
  if (!el) el = make(a); if (el.parentNode !== root) root.append(el);
  if (!v) v = cam.position.clone();
  v.set(a.x, a.y + 1.35 * a.k.size, a.z).project(cam);
  if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) { el.style.opacity = '0'; return; }
  el.style.transform = 'translate3d(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px,0) translate(-50%,-100%)';
  el.style.opacity = Math.min(1, (a.k.named - a.dist) / 2).toFixed(2);
}
