// =============================================================================
// World: earth/index.js — the wide world in the browser (WORLD.md). One update per frame, after the camera.
// On the first island nothing here costs more than a few checks and the shapes on the horizon. Once the player leaves its square the
// ground window, plants and places of the lands are made, and given back some time after the player has come home.
// =============================================================================
import * as THREE from 'three';
import { G, emit, on, grant } from '../../../../core.js';
import * as stage from '../../../../rendering/environment/stage.js';
import { grassField } from '../../../../characters/look/cohesion.js';
import { QUALITY } from '../../../../characters/look/palette.js';
import { CHUNK, landId, openDist, chunkCount } from './shape.js';
import { PLACES, LANDS } from './lands.js';
import { PLOTS } from './plots.js';
import { createWindow, SPAN } from './window.js';
import { onRestored } from '../../../../rendering/daylight/restored.js';
import { createCrowd, extras, glow } from './plants.js';
import { makeShapes, makeMend, makeFog } from './horizon.js';
import * as towns from './towns.js';
import * as folk from './folk.js';   // people
import * as herds from './herds.js';
import * as sound from './sound.js';
import * as gates from './gates.js';
import { openWorld } from '../../map.js';

const AWAY = 632, BACK = 610, KEEP_S = 40, root = new THREE.Group(); root.name = 'earth';
let ctx = null, win = null, crowd = null, lawn = null, shapes = null, mend = null, fog = null, water = null, waterOwn = null, isleLawn = null, guests = [], away = false, homeT = 0, hideT = '', grassR = -1, areaT = 0, here = '', fogSaid = 0, feet = [], ready = false;
const box = (p) => Math.max(Math.abs(p.x), Math.abs(p.z));

export function init(c) {
  ctx = c; ctx.scene.add(root); shapes = makeShapes(); root.add(shapes.group); mend = makeMend(); root.add(mend.group); fog = makeFog(); root.add(fog);
  ctx.scene.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'lk-water' && o.geometry.parameters && o.geometry.parameters.width > 6000) water = o; if (o.name === 'lk-grass') isleLawn ||= o; });
  if (water) waterOwn = { uGN: water.material.uniforms.uGN, uGR: water.material.uniforms.uGR };
  towns.init(ctx); herds.init(); gates.init(ctx, openWorld);
  try { folk.init(); } catch (err) { console.error('[earth] the people of the far shores stay home:', err); }   // people
  for (const q of PLOTS) (q.load ? q.load() : import('./realms.js').then(({createRealm}) => createRealm())).then((m) => { m.init(ctx, q); guests.push(m); }).catch((err) => console.warn('[earth] what stands on ' + q.name + ' is not available', err));
  on('settings:changed', () => { grassR = -1; }); onRestored(ctx.renderer, () => { if (win) win.again(extras); }); ready = true;
}

const plantGround = { uniforms: {} };
function leave() {                       // the first island's own lawn and shore colours rest while the player is elsewhere
  if (!win) {
    const q = G.settings.quality; win = createWindow(ctx.renderer, q === 'high' ? 1536 : 1024); root.add(win.group);
    // Kinds and their materials are cached across visits. Point their stable
    // uniform slots at this window instead of sampling the first, retired one.
    for (const [key, u] of Object.entries(win.ground.uniforms)) (plantGround.uniforms[key] ??= {}).value = u.value;
    crowd = createCrowd(plantGround); root.add(crowd.group); extras.more = () => towns.spots();
    lawn = grassField({ ground: plantGround, density: QUALITY[stage.getLook().stats.tier].grassMul }); lawn.group.name = 'earth-grass'; root.add(lawn.group); grassR = -1;
  }
  away = true;
}
function useWater(mine) {
  if (!water) return; const u = water.material.uniforms, s = mine ? win.ground.uniforms : waterOwn; u.uGN = s.uGN; u.uGR = s.uGR;
}
function arrive() { away = false; homeT = 0; useWater(false); if (water) { water.position.x = water.position.z = 0; water.updateMatrix(); } if (isleLawn) isleLawn.visible = true; if (win) { win.group.visible = false; crowd.group.visible = false; lawn.group.visible = false; crowd.clear(G.sys.world.removeObstacle); } hideT = ''; }
function giveBack() {
  win.dispose();
  // Cached materials keep the uniform slots alive, including the height texture.
  for (const ground of [win.ground, plantGround]) for (const u of Object.values(ground.uniforms)) u.value = null;
  if (crowd) {
    crowd.group.removeFromParent();
    for (const s of crowd.sets.values()) {
      for (const l of s.levels) for (const m of l.meshes) m.dispose();
      // Unlike the model kit, the merged shadow geometry belongs to this crowd.
      if (s.sh) { s.sh.mesh.dispose(); s.sh.mesh.geometry.dispose(); }
    }
  }
  lawn?.dispose();
  win = crowd = lawn = null;
  extras.more = () => ({ shade: [], clear: [] });
  towns.giveBack();
}

// Called before geographic travel replaces the Dream Land obstacle store.
// Its normal 40-second cleanup clock stops while the other world is active.
export function suspend() {
  if (!win || G.sys.real) return;
  if (away) arrive();
  // A null ground tells each plot to drop its scene, sky and blockers.
  for (const m of guests) {
    try { m.update(0, G.player.pos, 0, null); }
    catch (err) { console.warn('[earth] Could not release a plot', err); }
  }
  giveBack();
}

function places(p) {
  const land = landId(p.x, p.z); if (land && LANDS[land] && !G.world.areas['land_' + land]) G.world.areas['land_' + land] = true;      // set foot there: the map fills it in
  let now = ''; for (const a of PLACES) if (Math.hypot(p.x - a.x, p.z - a.z) < a.r) { now = a.id; break; }
  if (now === here) return; here = now; if (!now) return; const a = PLACES.find((q) => q.id === now), first = !G.world.areas[now]; G.world.areas[now] = true;
  if (first && a.gift) {
    grant(a.gift, 3, 'exploration');
    emit('save:request', {});
  }
  emit('area:entered', { id: a.id, name: a.name, subtitle: a.subtitle, first });
}

export function update(dt) {
  // The far islands and fog explicitly disable frustum culling. Leaving
  // their parent visible would still draw them under the geographic map.
  root.visible = !G.sys.real;
  if (G.sys.real) { G.sys.real.update(); return; }
  if (!ready || G.mode === 'boot') return;
  const title = G.mode === 'title', p = G.player.pos, cam = ctx.camera, d = title ? 0 : box(p);
  // The picker overlooks the first island. Defer the outer continents'
  // geometry and index buffer until someone actually enters Dream Land.
  if (!title && !G.sys.enteringWorld && !shapes.ready && shapes.work(2)) hideT = '';
  if (!away && d > AWAY) leave(); else if (away && d < BACK) arrive();
  if (away) {
    const first = !win.ready; if (win.follow(p.x, p.z, 3, extras)) { crowd.take(Math.round(win.ground.rect.x / CHUNK), Math.round(win.ground.rect.y / CHUNK), SPAN); hideT = ''; }
    if (first && win.ready || win.ready && !lawn.group.visible) { win.group.visible = crowd.group.visible = lawn.group.visible = true; useWater(true); if (isleLawn) isleLawn.visible = false; }
    if (water) { const x = Math.round(p.x / 200) * 200, z = Math.round(p.z / 200) * 200; if (x !== water.position.x || z !== water.position.z) { water.position.x = x; water.position.z = z; water.updateMatrix(); } }
    const look = stage.getLook(), R = look.stats.grassRadius * (G.settings.quality === 'high' ? 1 : G.settings.quality === 'medium' ? 0.8 : 0.5); if (R !== grassR) { grassR = R; lawn.setRadius(R); crowd.setDensity(R > 45 ? 1 : 0.7); }
    crowd.update(cam, p); crowd.block(p.x, p.z, G.sys.world.addObstacle, G.sys.world.removeObstacle);
  } else if (win && (homeT += dt) > KEEP_S) giveBack();
  const isle = box(cam.position) < 640 + 330, key = (win && away ? win.ground.rect.x + ',' + win.ground.rect.y : '-') + isle; if (shapes.ready && key !== hideT) { hideT = key; shapes.hide(win && away && win.ready ? win.ground.rect : null, win ? win.SIZE : 0, isle); }
  const night = G.env.night || 0; mend.light(night); for (const [v, c] of glow) v.set(c[0], c[1], c[2]).multiplyScalar(0.08 + 1.5 * night);
  mend.group.visible = Math.abs(cam.position.x + 905) < 1450; fog.visible = openDist(cam.position.x, cam.position.z) < 1450;
  towns.update(dt, p, win && away ? win.ground : null, night); gates.update(dt, p, night);
  if (!title) for (const m of guests) try { m.update(dt, p, night, win && away ? win.ground : null); } catch (err) { console.error('[earth] a land stopped:', err); guests.splice(guests.indexOf(m), 1); break; }
  if (title || G.mode === 'dead') return;
  if (d > 600) { herds.update(dt, p); sound.update(dt, p); }
  areaT -= dt; if (areaT <= 0) { areaT = 0.4; if (d > 600) { places(p); if (!feet.length || !away) feet = feet.length ? feet : mend.feet().map((f) => G.sys.world.addObstacle(f)); } else here = '';
    if (d > 640 && openDist(p.x, p.z) < 9 && performance.now() - fogSaid > 20000) { fogSaid = performance.now(); emit('toast', { text: 'The Hem Fog. It turns every bow back the way it came.', kind: 'info' }); } }
}
/** For the map, the Try things panel and tests. */
export const info = () => ({ away, land: landId(G.player.pos.x, G.player.pos.z), chunks: chunkCount(), window: win && { moves: win.moves, ms: win.ms, meshes: win.meshes.size }, plants: crowd && crowd.stats(), shapes: shapes && shapes.ready });
export { LANDS, PLACES };
export { mount, mini } from '../../map.js';
