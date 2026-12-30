// Townsfolk in the running game, for looking at them: const F = await import('/src/characters/tools/folk-game.js'); await F.start(); await F.row(['pella', 'wren_oddy'])
// Saving is switched off in this tab while it is in use.
import { getSkin } from '../vrmhero.js';
import { heightAt } from '../../core.js';
import * as stage from '../../rendering/environment/stage.js';
const G = window.__game, D = window.__dbg, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const npc = (id) => G.npcs.find((n) => n.id === id);
export const step = (n, dt = 1 / 30) => D.step(n, dt);
export async function start(hour = 10) {
  Storage.prototype.setItem = function () {}; Storage.prototype.removeItem = function () {};
  for (let i = 0; i < 300 && (G.mode === 'boot' || !G.sys.folk); i++) await wait(100);
  if (G.mode === 'title') { const b = [...document.querySelectorAll('button')], c = b.find((x) => /Continue/.test(x.innerText)) || b.find((x) => /New Game|Begin|Start/.test(x.innerText)); if (c) c.click(); }
  for (let i = 0; i < 160 && G.mode !== 'play'; i++) { step(1); await wait(40); }
  D.unlockAll(); D.time(hour); step(10); return G.mode + ' ' + G.npcs.length;
}
/** Stand these people in a row at (x, z) facing yaw, the hero hidden before them. Waits for their bodies (at most `ms`). */
export async function row(ids, { x = -45, z = 187, yaw = 0, gap = 0.95, dist = 6.2, ms = 40000, pitch = 0.06 } = {}) {
  D.tp(x + Math.sin(yaw) * 1.4, z + Math.cos(yaw) * 1.4, yaw + Math.PI); const list = ids.map(npc), n = ids.length;
  const put = () => list.forEach((q, i) => { const o = (i - (n - 1) / 2) * gap; q.x = x + Math.cos(yaw) * o; q.z = z - Math.sin(yaw) * o; q.y = heightAt(q.x, q.z); q.visible = true; q.yaw = yaw; if (q.humanoid) { const h = q.humanoid; h.root.visible = true; h.root.position.set(q.x, q.y, q.z); if (!h._row) { const u = h.update; h._row = 1; h.update = function (...a) { h.root.rotation.y = yaw; return u.apply(h, a); }; } } });
  const t = performance.now(); while (performance.now() - t < ms) { put(); step(1); if (list.every((q) => q.humanoid && q.humanoid.skin)) break; await wait(30); }
  view(yaw + Math.PI, dist, pitch, 30, put);
  return ids.map((id, i) => id + ':' + !!(list[i].humanoid && list[i].humanoid.skin)).join(' ') + ' ' + Math.round(performance.now() - t) + 'ms';
}
export function view(yaw, dist, pitch = 0.06, n = 20, each = () => {}) { for (let i = 0; i < n; i++) { each(); G.cam.yaw = yaw; G.cam.dist = dist; G.cam.pitch = pitch; step(1); hideHero(); }
  hideHero(); draw();
}
const hideHero = () => { const s = getSkin(G.player.heroId); if (s && s.h && s.h.root) s.h.root.visible = false; };
/** One more picture of the same moment, without the hero. */
const draw = () => stage.render(0);
