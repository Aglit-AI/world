// The title screen's cast: the four playable heroes stand together on the meadow south of the village, with the village and
// the mountain behind them and two slimes at their feet. They are the same models the game plays with, so nothing is loaded
// twice. Until they are ready (or if they cannot load) the title keeps its slow orbit over the village.
import { G, heightAt } from '../core.js';
import { WORLD } from '../data.js';
import * as slimes from './slimes.js';
import * as opening from './opening.js';
import * as titlepick from './titlepick.js';

// place in the line-up: x to the right, z towards the camera, yaw offset from facing it
const CAST = [
  { id: 'tock', x: -0.62, z: -0.75, yaw: 0.1, start: 0.6 },
  { id: 'maren', x: 0.72, z: -0.85, yaw: -0.12, start: 1.7 },
  { id: 'niv', x: 1.5, z: 0.0, yaw: -0.36, start: 2.6 },
  { id: 'sorrel', x: 0.06, z: 0.42, yaw: 0.04, start: 0 },
];
const SLIMES = [{ x: -1.12, z: 0.5, yaw: 0.35, size: 0.78 }, { x: 0.86, z: 0.3, yaw: -0.15, size: 0.66 }];
const PATIENCE = 14;                       // seconds before showing whoever has arrived
const FILM_SLIMES = [{ x: -2.05, z: 0.95, yaw: 0.5, size: 0.78 }, { x: 2.35, z: 0.55, yaw: -0.45, size: 0.66 }];   // out of the heroes' way while choosing
let on = false, t = 0, asked = 0, waveT = 2.2, waveI = 2, mx = 0, my = 0, sx = 0, sy = 0, filmed = false;

if (typeof window !== 'undefined') window.addEventListener('pointermove', (e) => { mx = e.clientX / window.innerWidth * 2 - 1; my = e.clientY / window.innerHeight * 2 - 1; }, { passive: true });

function place() {
  const c = WORLD.titleCam, P = G.sys.player;
  for (const m of CAST) {
    const h = P.loadHero(m.id), x = c.x + m.x, z = c.z + m.z;
    h.root.position.set(x, heightAt(x, z), z); h.root.rotation.set(0, m.yaw, 0);
    h.root.visible = !!h.skin; m.h = h;
    h.setAnim('idle', { restart: true }); h.setFace('neutral');
  }
  slimes.pose(SLIMES.map((s) => ({ x: c.x + s.x, z: c.z + s.z, yaw: s.yaw, size: s.size }))); filmed = false;
}

/** After the usual title camera: true while the cast is on screen. */
export function update(dt) {
  if (G.mode !== 'title') {
    opening.meet(dt);                                                                            // the slime and the Creator line, in the game
    titlepick.hide();
    if (on) { on = false; t = 0; for (const m of CAST) if (m.h && G.player.model !== m.h.root) m.h.root.visible = false; }
    return false;
  }
  const P = G.sys.player, camera = G.three && G.three.camera;
  if (!P || !P.loadHero || !camera) return false;
  t += dt;
  const film = opening.active();                                                                 // the new-journey opening owns the camera
  if (!on) {
    if (asked < CAST.length && t > 0.3) P.loadHero(CAST[CAST.length - 1 - asked++].id);          // one request per frame, Sorrel first
    if (asked < CAST.length) return film ? opening.update(dt, null) : false;
    const ready = CAST.filter((m) => P.loadHero(m.id).skin).length;
    if (ready < CAST.length && !(t > PATIENCE && ready)) {
      if (!film && !ready && t > PATIENCE + 4) titlepick.update(dt, CAST);                      // no figure came at all: the row still works, and says so
      return film ? opening.update(dt, null) : false;
    }
    on = true; t = 0; place();
  }
  waveT -= dt;
  if (waveT <= 0 && !film) { waveT = 7 + Math.random() * 5; waveI = (waveI + 1) % CAST.length; const h = CAST[waveI].h; h.setAnim('wave', { once: true, restart: true }); h.setFace('happy'); CAST[waveI].back = 1.9; }
  for (const m of CAST) {
    if (m.mine) continue;                                                                        // stepping forward in the opening
    if (!m.h.root.visible && m.h.skin) m.h.root.visible = true;
    if (m.start > 0 && t < 0.05) m.h.update(m.start, 0);                                         // not all breathing in step
    if (m.back > 0 && (m.back -= dt) <= 0) { m.h.setAnim('idle'); m.h.setFace('neutral'); }
    m.h.update(dt, 0);
  }
  if (film !== filmed) { filmed = film; const c = WORLD.titleCam; slimes.pose((film ? FILM_SLIMES : SLIMES).map((s) => ({ x: c.x + s.x, z: c.z + s.z, yaw: s.yaw, size: s.size }))); }
  slimes.breathe(dt);
  if (film) titlepick.hide();
  if (film && opening.update(dt, CAST)) return true;
  // camera: low and close, drifting a little and leaning with the pointer
  sx += (mx - sx) * Math.min(1, dt * 2.5); sy += (my - sy) * Math.min(1, dt * 2.5);
  const c = WORLD.titleCam, wide = camera.aspect > 1.1, fov = 34, half = Math.tan(fov * Math.PI / 360);
  const need = wide ? 5.7 : 3.45, dist = Math.min(11, Math.max(4.6, need / (2 * half * camera.aspect))), ease = 1 + 0.35 * Math.exp(-t * 1.1);
  const side = wide ? -(half * dist * camera.aspect) * 0.2 : 0.42, g = heightAt(c.x, c.z);
  const cx = c.x + side + Math.sin(t * 0.22) * 0.14 + sx * 0.3, cz = c.z + dist * ease, cy = Math.max(g + 1.0 - sy * 0.12, heightAt(cx, cz) + 0.5);
  const lx = c.x + side, ly = g + (wide ? 0.98 : 0.9), lz = c.z;
  camera.position.set(cx, cy, cz); camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const l = Math.hypot(lx - cx, ly - cy, lz - cz) || 1, k = G.cam;
  k.x = cx; k.y = cy; k.z = cz; k.fx = (lx - cx) / l; k.fy = (ly - cy) / l; k.fz = (lz - cz) / l; k.fov = fov;
  if (!film) titlepick.update(dt, CAST);                        // choosing the first hero (or showing the last one), after the camera so its labels sit on the figures
  return true;
}
export const showing = () => on;
