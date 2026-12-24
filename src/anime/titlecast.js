// The title screen's cast: the four playable heroes stand together on the meadow south of the village, with the village and
// the mountain behind them and two slimes at their feet. They are the same models the game plays with, so nothing is loaded
// twice. Keep the same framing while skins arrive so choosing early never shows the aerial view.
import { G, heightAt } from '../core.js';
import { WORLD } from '../data.js';
import * as slimes from './slimes.js';
import * as opening from './opening.js';
import * as titlepick from './titlepick.js';

// place in the line-up: x to the right, z towards the camera, yaw offset from facing it
const CAST = [
  { id: 'tock', x: -0.99, z: -0.1, yaw: 0.1, start: 0.6 },
  { id: 'maren', x: 0.89, z: -0.15, yaw: -0.12, start: 1.7 },
  { id: 'niv', x: 1.83, z: 0.0, yaw: -0.36, start: 2.6 },
  { id: 'sorrel', x: -0.05, z: 0.04, yaw: 0.04, start: 0 },
];
const SLIMES = [{ x: -1.85, z: 0.5, yaw: 0.35, size: 0.78 }, { x: 2.66, z: 0.3, yaw: -0.15, size: 0.66 }];
const FILM_SLIMES = [{ x: -2.05, z: 0.95, yaw: 0.5, size: 0.78 }, { x: 2.35, z: 0.55, yaw: -0.45, size: 0.66 }];   // out of the heroes' way while choosing
let on = false, filmed = false;

function place() {
  const c = WORLD.titleCam, P = G.sys.player;
  for (const m of CAST) {
    const h = P.loadHero(m.id), x = c.x + m.x, z = c.z + m.z;
    h.root.position.set(x, heightAt(x, z), z); h.root.rotation.set(0, m.yaw, 0);
    h.root.visible = !!h.skin; m.h = h; m.offset = m.start; P.stowWeapon(h, true);
    h.setAnim('idle', { restart: true }); h.setFace('neutral');
  }
  slimes.pose(SLIMES.map((s) => ({ x: c.x + s.x, z: c.z + s.z, yaw: s.yaw, size: s.size }))); filmed = false;
}

/** After the usual title camera: true while the cast is on screen. */
export function update(dt) {
  if (G.mode !== 'title') {
    opening.meet(dt);                                                                            // the slime and the Creator line, in the game
    titlepick.hide();
    if (on) { on = false; for (const m of CAST) if (m.h && G.player.model !== m.h.root) m.h.root.visible = false; }
    return false;
  }
  const P = G.sys.player, camera = G.three && G.three.camera;
  if (!P || !P.loadHero || !camera) return false;

  const film = opening.active();                                                                 // the new-journey opening owns the camera
  if (!on) {
    on = true; place();
  }
  for (const m of CAST) {
    if (m.mine) continue;                                                                        // stepping forward in the opening
    if (!film && !m.h.root.visible) continue;
    if (film && !m.h.root.visible && m.h.skin) m.h.root.visible = true;
    if (m.offset && m.h.skin) { m.h.update(m.offset, 0); m.offset = 0; }

    m.h.update(dt, 0);
  }
  if (film !== filmed) { filmed = film; const c = WORLD.titleCam; slimes.pose((film ? FILM_SLIMES : SLIMES).map((s) => ({ x: c.x + s.x, z: c.z + s.z, yaw: s.yaw, size: s.size }))); }
  slimes.breathe(dt);
  if (film) titlepick.hide();
  if (film && opening.update(dt, CAST)) return true;
  // Frame the selected figure between the logo and the controls. On short landscape
  // displays the controls sit at the left, so reserve that part of the viewport.
  const c = WORLD.titleCam, fov = 34, half = Math.tan(fov * Math.PI / 360);
  const split = innerHeight <= 600 && camera.aspect > 1.1;
  const width = split ? camera.aspect * 0.54 : camera.aspect;
  const dist = Math.max(split ? 4.35 : 6.45, 2.6 / (2 * half * width));
  const g = heightAt(c.x, c.z), side = split ? half * dist * camera.aspect * 0.45 : 0;
  const cx = c.x + 0.42 - side, cz = c.z + dist, cy = Math.max(g + 1.3, heightAt(cx, cz) + 0.5);
  const short = Math.min(1, Math.max(0, (1.66 - (titlepick.previewHeight() || 1.8)) / .4));
  const drop = Math.min(.66, Math.max(0, (965 - innerHeight) / 450)) * short;
  const lx = cx, ly = g + (split ? 0.92 : 0.92 - half * dist * 0.13 - drop), lz = c.z;
  camera.position.set(cx, cy, cz); camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const l = Math.hypot(lx - cx, ly - cy, lz - cz) || 1, k = G.cam;
  k.x = cx; k.y = cy; k.z = cz; k.fx = (lx - cx) / l; k.fy = (ly - cy) / l; k.fz = (lz - cz) / l; k.fov = fov;
  if (!film) titlepick.update(dt, CAST);                        // choosing the first hero (or showing the last one), after the camera so its labels sit on the figures
  return true;
}
export const showing = () => on;
