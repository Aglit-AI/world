// kevins/talk.js: a few words above somebody's head. Plain text over the picture, gone after a moment.
import { G } from '../../../../core.js';

const MOST = 6, list = []; let box = null, v = null;
function room() {
  if (box) return; box = document.createElement('div'); box.id = 'kevin-talk'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden'; document.body.appendChild(box);
}
/** at: anything with x, y, z; it is followed. */
export function say(at, text, secs = 2) {
  room(); if (list.length >= MOST) end(list[0]); const el = document.createElement('div'); el.textContent = text;
  el.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap;font:700 17px/1.2 var(--f-body,"Alegreya Sans"),sans-serif;color:#fff8ea;text-shadow:0 1px 2px rgba(20,16,40,.95),0 0 6px rgba(20,16,40,.75);will-change:transform;opacity:0'; box.appendChild(el); list.push({ el, at, t: 0, secs });
}
function end(q) { q.el.remove(); const i = list.indexOf(q); if (i >= 0) list.splice(i, 1); }
export function hush() { for (const q of [...list]) end(q); }
export function talkUpdate(dt) {
  if (!list.length) return; const cam = G.three.camera; if (!v) v = cam.position.clone();
  for (const q of [...list]) {
    q.t += dt; if (q.t > q.secs) { end(q); continue; } v.set(q.at.x, q.at.y + (q.at.kind === 1 ? 1.65 : q.at.kind === undefined ? 0 : 0.95), q.at.z).project(cam); const seen = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
    q.el.style.opacity = seen && G.mode === 'play' ? Math.min(1, q.t * 6, (q.secs - q.t) * 4).toFixed(2) : '0'; if (seen) q.el.style.transform = 'translate(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px) translate(-50%,-100%)';
  }
}
