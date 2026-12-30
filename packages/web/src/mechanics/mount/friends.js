// =============================================================================
// mount/friends.js — the other players' Cat Horses. Where a friend is comes from net/heroes.js; what their Cat Horse looks
// like and whether they are on it comes in `ride` messages (relay.js), kept on the friend as f.rd = { k, r }.
// While they ride, it is under them. While it is only out, it trots after them here: that walk is made on this screen.
// =============================================================================
import { G, heightAt } from '../../core.js';
import {poseFish} from '../../pets/travel.js';
import { buildMount, mountLook } from './companion.js';
import { sameLook } from './look.js';
import * as sfx from './sound.js';

const HIDE = 120, SHADOW = 32, DEEP = 1.35;
const damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const herd = new Map();              // slot -> { f, m, src, x, y, z, yaw, ... }
const _r = { x: 0, z: 0, hit: false };
let scene = null, odd = false;

export function init(sc) { scene = sc; }
export const all = () => herd;
function drop(slot) { const c = herd.get(slot); if (!c) return; if (c.m) c.m.dispose(); c.f.rideH = null; herd.delete(slot); }
export function clear() { for (const s of [...herd.keys()]) drop(s); }

function dress(c, k) {
  if (c.src === k) return;
  c.src = k; const look = mountLook(k);
  if (c.m && c.m.look.form === look.form && sameLook(c.m.look, look) && JSON.stringify(c.m.look.outfit)===JSON.stringify(look.outfit)) return;
  if (c.m) c.m.dispose();
  c.m = buildMount(look); c.m.root.name = 'cathorse:' + c.f.slot; c.cast = true; scene.add(c.m.root);
}
function beside(c, dt) {
  const p = c.f.pos, side = c.f.yaw - Math.PI / 2, d0 = Math.hypot(p.x - c.x, p.z - c.z);
  if (!(d0 < 45)) { c.x = p.x + Math.sin(side) * 2.4; c.z = p.z + Math.cos(side) * 2.4; c.vx = c.vz = 0; c.yaw = c.f.yaw; }
  const tx = p.x + Math.sin(side) * 2.4, tz = p.z + Math.cos(side) * 2.4, ax = tx - c.x, az = tz - c.z, l = Math.hypot(ax, az) || 1, d = Math.hypot(p.x - c.x, p.z - c.z);
  const want = d > 18 ? 13 : d > 8 ? 8 : d > 4 || (d < 1.6 && l > 0.6) ? 3 : 0;
  c.vx = damp(c.vx, ax / l * Math.min(want, l * 3), 3, dt); c.vz = damp(c.vz, az / l * Math.min(want, l * 3), 3, dt);
  let x = c.x + c.vx * dt, z = c.z + c.vz * dt;
  const w = G.sys.world; if (w && w.resolveCircle) { w.resolveCircle(x, z, 0.6, _r); x = _r.x; z = _r.z; }
  c.x = x; c.z = z; c.speed = Math.hypot(c.vx, c.vz);
  const g = heightAt(x, z); c.st.swim = -g > DEEP; c.y = c.st.swim ? -1.05 * c.m.look.size : Math.max(g, -0.4);
  if (c.speed > 0.3) c.yaw += wrap(Math.atan2(c.vx, c.vz) - c.yaw) * (1 - Math.exp(-dt * 6));
  c.st.air = false; c.st.vy = 0;
}
function under(c) {
  const f = c.f, p = f.pos;
  c.x = p.x; c.z = p.z; c.yaw = f.yaw; c.speed = f.speed; c.vx = c.vz = 0;
  c.st.swim = f.state === 'swim'; c.st.air = f.state === 'air' || f.state === 'glide'; c.st.vy = f.vy;
  c.y = c.st.swim ? -1.05 * c.m.look.size + Math.sin(G.time.now * 2.1 + f.slot) * 0.03 : p.y;
  f.rideH = c.y + c.m.seatY - p.y;
}

/** After the friends were moved this frame (main.js calls mount.frame behind net.end). */
export function update(dt) {
  const net = G.sys.net, live = !!(net && net.live && net.heroes);
  if (!live) { if (herd.size) clear(); return; }
  for (const [slot, c] of herd) if (net.heroes.get(slot) !== c.f) drop(slot);
  odd = !odd;
  for (const f of net.heroes.all()) {
    const rd = f.rd; let c = herd.get(f.slot);
    const want = !!(rd && rd.r) && f.visible && f.dist < HIDE && !f.dead;
    if (!want && c && (!rd?.r || f.cold || f.dist > HIDE + 25)) { drop(f.slot); continue; }
    if (!want) { f.rideH = null; if (c && c.m) { c.m.rider?.(null); c.m.root.visible = false; } if (c) c.x = NaN; continue; }
    if (!c) herd.set(f.slot, c = { f, m: null, src: null, x: NaN, y: 0, z: NaN, yaw: f.yaw, vx: 0, vz: 0, speed: 0, stepT: 0, stillT: 0, cast: true, r: 0, st: { speed: 0, air: false, vy: 0, swim: false, still: true, fight: false } });
    dress(c, rd.k);
    c.m.rider?.(rd.r === 1 ? f.shown : null);
    if (rd.r === 1) under(c); else { f.rideH = null; beside(c, dt); }
    if (rd.r === 1 && c.r !== 1 && c.m.look.form!=='winged_buffalo' && c.m.look.form!=='bike' && c.m.look.form!=='galactic_bear' && f.dist < 40 && !(G.settings && G.settings.voices === false)) sfx.trill(c.x, c.z, { pitch: 1.05 / c.m.look.size });
    c.r = rd.r;
    c.stillT = c.speed < 0.3 ? c.stillT + dt : 0;
    c.st.riding = rd.r === 1; c.st.speed = c.speed; c.st.still = c.stillT > 1;
    c.m.root.position.set(c.x, c.y, c.z); c.m.root.rotation.y = c.yaw; c.m.root.visible = true;
    if(c.m.look.form==='dolphin_cat')poseFish(c.m.root,c,dt,c.st.swim);
    const lvl = f.dist < 24 ? 0 : f.dist < 45 ? 1 : 2, cast = f.dist < SHADOW;
    c.m.ground?.(heightAt);
    c.m.setDetail(lvl);
    if (cast !== c.cast) { c.cast = cast; c.m.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) o.castShadow = cast; }); }
    if (lvl < 2 || odd) c.m.tick(lvl < 2 ? dt : dt * 2, c.st);
    if (c.m.look.form !== 'bike' && c.m.look.form !== 'galactic_bear' && c.m.look.form !== 'dolphin_cat' && c.speed > 0.6 && !c.st.air && !c.st.swim && f.dist < 30) {
      c.stepT -= dt * (c.speed > 7 ? 3.4 : 1.6 + c.speed * 0.45);
      if (c.stepT <= 0) { c.stepT = 1; sfx.step(c.x, c.z, { hard: c.speed > 7 ? 0.6 : 0.2, vol: 0.2 }); }
    }
  }
}
