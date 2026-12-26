// The selected hero and slime share the overlook. The opening uses the
// same models in their village line-up, without loading another scene.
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
const SLIMES = [{ x: -.05, z: .97, yaw: -2.45, size: .86 }];
const FILM_SLIMES = [{ x: -2.05, z: 0.95, yaw: 0.5, size: 0.78 }, { x: 2.35, z: 0.55, yaw: -0.45, size: 0.66 }];   // out of the heroes' way while choosing
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let on = false, filmed = false;

function placeOpening() {
  const c = WORLD.titleCam, P = G.sys.player;
  for (const m of CAST) {
    const h = P.loadHero(m.id), x = c.x + m.x, z = c.z + m.z;
    h.root.position.set(x, heightAt(x, z), z); h.root.rotation.set(0, m.yaw, 0);
    h.root.visible = !!h.skin; m.h = h; m.offset = m.start; P.stowWeapon(h, true);
    h.setAnim('idle', { restart: true }); h.setFace('neutral');
  }
}

// Blend from the last portrait into the moving player camera. The player
// controller still owns its orbit and collision targets throughout the pullback.
let arrival;
function pullBack(dt) {
  const camera = G.three?.camera;
  if (G.sys.loginView && G.sys.real?.loginView === G.sys.loginView && portraitPose && !still?.matches) {
    arrival = { ...portraitPose, elapsed: 0 };
  }
  if (!arrival) return;
  if (G.mode !== 'play' || !camera || !G.sys.real || camera.position.distanceTo(arrival.position) > 18) {
    arrival = null;
    return;
  }
  const t = Math.min(1, (arrival.elapsed += dt) / .85);
  const remaining = 1 - t*t*(3-2*t);
  camera.position.lerp(arrival.position, remaining);
  camera.quaternion.slerp(arrival.rotation, remaining);
  camera.fov += (arrival.fov - camera.fov) * remaining;
  camera.updateProjectionMatrix();
  if (t === 1) arrival = null;
}
let portraitPose;

/** After the usual title camera: true while the cast is on screen. */
export function update(dt) {
  if (G.mode !== 'title') {
    pullBack(dt);
    if (G.sys.loginView) { G.sys.loginView.hide(); G.sys.loginView = null; }
    opening.meet(dt);                                                                            // the slime and the Creator line, in the game
    titlepick.hide();
    if (on) { on = false; for (const m of CAST) if (m.h && G.player.model !== m.h.root) m.h.root.visible = false; }
    return false;
  }
  const P = G.sys.player, camera = G.three && G.three.camera;
  if (!P || !P.loadHero || !camera) return false;

  const film = opening.active();                                                                 // the new-journey opening owns the camera
  const campus = G.sys.loginCampus;
  if (film) { campus?.hide(); G.sys.loginView = null; }
  else if (campus) {
    try { G.sys.loginView = campus.show() ? campus : null; }
    catch (err) {
      campus.hide(); G.sys.loginCampus = G.sys.loginView = null;
      console.warn('[title] Campus scenery unavailable', err);
    }
  }
  if (!on || film !== filmed) {
    on = true; filmed = film;
    if (film) placeOpening();
    const view = film ? WORLD.titleCam : WORLD.overlook;
    slimes.pose((film ? FILM_SLIMES : SLIMES).map((s) => ({ ...s, x: view.x + s.x, z: view.z + s.z })));
  }
  for (const m of CAST) {
    if (!m.h || m.mine) continue;                                                                        // stepping forward in the opening
    if (!film && !m.h.root.visible) continue;
    if (film && !m.h.root.visible && m.h.skin) m.h.root.visible = true;
    if (m.offset && m.h.skin) { m.h.update(m.offset, 0); m.offset = 0; }

    m.h.update(dt, 0);
  }
  slimes.breathe(dt);
  if (film) titlepick.hide();
  if (film && opening.update(dt, CAST)) return true;
  // The camera looks over the valley. Frame the hero beside the controls on
  // landscape displays, and above the login controls on narrow screens.
  const c = G.sys.loginView || WORLD.overlook, fov = 42, half = Math.tan(fov * Math.PI / 360);
  const split = camera.aspect > 1.1 && (innerWidth >= 850 || innerHeight <= 600);
  const tall = Math.max(1.55, titlepick.previewHeight() || 1.8);
  const portrait = titlepick.closeUp();
  const fill = split ? .67 : .39;
  const dist = Math.max(tall * (portrait ? .44 : 1) / (2 * half * fill), (portrait ? .65 : 1.3) / (2 * half * camera.aspect));
  const yaw = c.yaw + (still?.matches ? 0 : .035 * Math.sin(G.time.now * .16));
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  const x = c.x + .42, z = c.z + .2, g = c.y ?? heightAt(x, z);
  const side = split ? half * dist * camera.aspect * .39 : 0;
  const lx = x - dz * side, lz = z + dx * side;
  const ly = g + tall * (portrait ? .855 * titlepick.previewScale() : .53) + half * dist * (split ? 0 : -.50);
  const cx = lx + dx * dist, cz = lz + dz * dist;
  const cy = Math.max(ly + dist * .065, (c.y ?? heightAt(cx, cz)) + .45);
  camera.position.set(cx, cy, cz); camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const l = Math.hypot(lx - cx, ly - cy, lz - cz) || 1, k = G.cam;
  k.x = cx; k.y = cy; k.z = cz; k.fx = (lx - cx) / l; k.fy = (ly - cy) / l; k.fz = (lz - cz) / l; k.fov = fov;
  if (G.sys.loginView) {
    portraitPose ??= {position:camera.position.clone(),rotation:camera.quaternion.clone()};
    portraitPose.position.copy(camera.position);
    portraitPose.rotation.copy(camera.quaternion);
    portraitPose.fov = camera.fov;
  }
  if (!film) titlepick.update(dt, CAST);
  return true;
}
export const showing = () => on;
