// =============================================================================
// gestures/heads.js - a small drawing over a head for two and a half seconds: my own, and those of everybody near.
// It only draws. It works in a fight, on the run, in the air, in water, on a mount and with full hands.
// =============================================================================
import { G } from '../../core.js';
import { FACES, PER_SEC, BURST } from './faces.js';
import { sound } from './sound.js';

const SHOWN = 2.5, CSS = `
.gface{position:fixed;left:0;top:0;width:72px;height:72px;margin:-72px 0 0 -36px;z-index:12;pointer-events:none;transform-origin:50% 100%;will-change:transform}
.gface svg{width:100%;height:100%;filter:drop-shadow(0 2px 4px #0e0b1a88)}
`;
const over = new Map();                                                      // whose -> { node, t, i }
let tokens = BURST - 1, send = null, who = null;
/** onSend(n) tells the others; headOf(slot, out) finds a friend's head, or null. */
export function init(onSend, headOf) { send = onSend; who = headOf; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
export function update(dt) { tokens = Math.min(BURST - 1, tokens + dt * PER_SEC * 0.95); }       // a little under the server's own limit
/** Mine: over my head, and told to the others. */
export function say(i) { if (!FACES[i] || tokens < 1) return false; tokens--; show('me', i); send(i); return true; }

let loop = 0, was = 0; const v = { x: 0, y: 0, z: 0 };
/** who: 'me' or a friend's seat. A new one takes the place of the one before. */
export function show(slot, i) {
  if (!FACES[i]) return; let o = over.get(slot); if (!o) { o = { node: document.createElement('div'), t: 0, i }; o.node.className = 'gface'; document.body.append(o.node); over.set(slot, o); }
  o.node.innerHTML = FACES[i][1];                                            // only the drawings of faces.js
  o.node.style.visibility = 'hidden'; o.t = 0; o.i = i; if (head(slot)) sound('pop', v);
  if (!loop) { was = performance.now(); loop = requestAnimationFrame(frame); }
}
export const showing = (slot) => (over.has(slot) ? over.get(slot).i : -1);
export function gone(slot) { const o = over.get(slot); if (o) { o.node.remove(); over.delete(slot); } }
function head(slot) {
  if (slot !== 'me') return who(slot, v);
  const P = G.player, h = P.hum; if (h && h.root.visible && h.headPos && !P.shape) { h.headPos(v); v.y += 0.3; } else { v.x = P.pos.x; v.y = P.pos.y + 2.1; v.z = P.pos.z; } return v;
}
/** After the game's own frame, when the camera stands where the picture was taken from. */
function frame(now) {
  const dt = Math.min(0.1, (now - was) / 1000), c = G.three.camera, m = c.matrixWorldInverse.elements, e = c.projectionMatrix.elements; was = now;
  for (const [slot, o] of over) {
    o.t += dt; const p = o.t < SHOWN && (G.mode === 'play' || G.mode === 'dialogue') ? head(slot) : null; if (!p) { if (o.t >= SHOWN || slot !== 'me') gone(slot); continue; }
    const x = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12], y = m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13], z = -(m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14]);
    if (z < 0.3) { o.node.style.visibility = 'hidden'; continue; }
    const size = z < 12 ? 1 : z < 30 ? 1 - (z - 12) / 18 * 0.28 : Math.max(0.42, 0.72 - (z - 30) / 130), q = o.t, pop = q < 0.12 ? q / 0.12 * 1.18 : q < 0.22 ? 1.18 - (q - 0.12) * 1.8 : 1, out = Math.min(1, (SHOWN - q) / 0.25);
    const up = slot === 'me' ? 0 : 44 * Math.max(0.72, size);                 // above the name
    o.node.style.visibility = ''; o.node.style.opacity = out.toFixed(2);
    o.node.style.transform = `translate(${((e[0] * x / z + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - e[5] * y / z) / 2 * innerHeight - up).toFixed(1)}px) scale(${(size * pop).toFixed(3)}) rotate(${(Math.sin(q * 9) * 5 * Math.max(0, 1 - q)).toFixed(1)}deg)`;
  }
  loop = over.size ? requestAnimationFrame(frame) : 0;
}
