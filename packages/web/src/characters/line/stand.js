// =============================================================================
// World - anime/line/stand.js
// Nobody is ever only a name. While somebody's own body is being made, a plain-clothed one stands there: one ready body per base file, shared
// by everybody, in each person's own colours for hair, skin and clothes. It is moved by the same animation code, so when the finished body
// takes over it goes on in the same pose.
//   giveStand(h, { file, head })     h: a Humanoid without a skin. h.stand is there soon after and leaves when wear() puts the body on.
// =============================================================================
import * as THREE from 'three';
import { G } from '../../core.js';
import { ask } from './line.js';
import { busyFrames, compactGraphics } from '../../rendering/quality/index.js';
import { copySkin } from './copy.js';

const bases=new Map(), crowd=new Set(); let make=null;
/** vrmhero.js and villagers.js hand over what is needed to make a base: { buildSkin, ready, bake }. */
export function useMaker(m) { make = { ...make, ...m }; }

// The lower detail crowd shares one rig definition and material. Each
// instance has its own geometry, palette, bone matrices and gesture phase.
export function prepareStands() {
  if (bases.has('human')) return;
  bases.set('human',null);
  ask({key:'stand:human',files:['moves.bin'],order:()=>-5000,work:async late=>{
    const h={height:1.7,k:1,wtype:'none',weapon:null,model:{},lights:[]};
    const sk=await make.buildSkin('stand:human',h,{head:1,walk:'walk',small:true});
    if(late())return;
    await make.ready(sk,late);
    if(!late())bases.set('human',sk);
  }});
}
function dress(h,look){
  const base=bases.get('human'); if(!base)return false;
  const sk=copySkin(base,h);
  sk.vrmScale=(h.height||1.7)/1.7;
  sk.stature=sk.vrmScale;
  sk.bones.head.scale.setScalar(look.head||1);
  let acc = 0, seen = null; h.rig.visible = false; h.root.add(sk.group);
  // Both the first pose and later frames can fail. Retire just this copy so
  // round() cannot rebuild it every 50 ms. The full outfit can still arrive.
  function pose(dt, move) {
    try { sk.update(dt, move); }
    catch (err) {
      h.rig.visible = true;
      releaseStand(h);
      console.warn('[stand] Using the built-in figure', err);
    }
  }
  h.stand = {
    skin: sk, since: performance.now(),
    update(dt, move) {
      h.rig.visible = false;
      const cam = G.three.camera, p = h.root.position, d = cam ? Math.hypot(p.x - cam.position.x, p.z - cam.position.z) : 0; if (cam && at !== G.time.frame) { at = G.time.frame; frustum.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); light(cam); }
      ball.center.set(p.x, p.y + 1, p.z); const vis = h.playable || frustum.intersectsSphere(ball); if (vis !== seen) sk.group.visible = seen = vis;
      acc += dt; if (acc < (!vis ? 0.4 : d < 13 ? 0 : d < 28 ? 0.032 : 0.09)) return; pose(Math.min(acc, 0.12), move); acc = 0;
    },
    /** The real body is on: it goes on from the pose this one had. */
    leave(to) {
      h.stand = null; sk.group.removeFromParent(); sk.dispose?.();
      if (to) { to.t = sk.t; to.plant = sk.plant; Object.assign(to.face, sk.face); }
    },
  };
  pose(1 / 60, 0);
  return !!h.stand;
}
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 2.6); let at = -1;
function light(cam) { const p = G.player && G.player.pos ? G.player.pos : cam.position; for (const b of bases.values()) if (b && b.light) b.light.update(p.x, p.y, p.z, 1 / 60); }

/** player.js updateHumanoid moves the stand-in with everything else the figure does. */
export function releaseStand(h) { crowd.delete(h); h.stand?.leave(); }
export function giveStand(h, look) { h.standLook ||= look; crowd.add(h); }
// World fits at most one stand-in per round. When frames are slow, reserve
// the next round for nearby people and pace the more distant geometry cuts.
let nextDistant = 0;
function round() {
  if (document.hidden || !bases.get('human')) return;
  const c = G.player?.pos || { x: 0, z: 0 }, t0 = performance.now(), L = [];
  const real = !!G.sys.real, busy = real && (G.mode === 'play' || G.mode === 'dialogue') && busyFrames();
  const cam = busy && G.three.camera;
  if (cam) frustum.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const far = (h) => Math.hypot(h.root.position.x - c.x, h.root.position.z - c.z, real ? h.root.position.y - c.y : 0);
  let best, rank = Infinity, nearest = Infinity;
  for (const h of crowd) {
    if (h.root.parent) h.lone = 0;
    else { if ((h.lone ||= t0) < t0 - 60000) crowd.delete(h); continue; }
    if (h.skin || h.stand || h.standErr > 2 || (real && !h.root.visible && !h.playable && !h.must)) continue;
    const distance = far(h);
    if (!(distance <= (compactGraphics ? 48 : 110))) continue;
    if (!busy) { L.push(h); continue; }
    const important = h.playable || h.must || h.who === G.player.heroId || (G.dialogue?.active && h.who === G.dialogue.npcId);
    let priority = important ? 0 : 1;
    if (!important && distance > 8) {
      if (t0 < nextDistant) continue;
      const p = h.root.position;
      ball.center.set(p.x, p.y + 1, p.z);
      priority = !cam || frustum.intersectsSphere(ball) ? 2 : 3;
    }
    if (priority < rank || (priority === rank && distance < nearest)) {
      best = h; rank = priority; nearest = distance;
    }
  }
  if (best) {
    L.push(best);
    if (rank > 1) nextDistant = t0 + (rank === 2 ? 150 : 350);
  } else if (!busy) L.sort((a, b) => far(a) - far(b));
  for (const h of L) {
    try { dress(h, h.standLook); } catch (err) { h.standErr = (h.standErr || 0) + 1; console.error('[stand] ' + (h.who || ''), err); } if (spent.length >= 128) spent.shift(); spent.push(Math.round(performance.now() - t0)); if (G.sys.real || performance.now() - t0 > 4) break;
  }
}
export const spent = [];                                      // for tests: ms per hand-out
if (typeof document !== 'undefined') setInterval(round, 50);
