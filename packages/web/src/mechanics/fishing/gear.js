// =============================================================================
// fishing/gear.js - rod, line, float and the fish itself, for whoever is fishing: this player or a friend.
// =============================================================================
import * as THREE from 'three';
import { G } from '../../core.js';
import { toonMat, outlineTree } from '../../rendering/toon.js';
import { FISH_BY_ID } from './fish.js';

// body, belly and fins of every fish, and how long its body is for its height
export const LOOK = {
  fish_crayfish:['#b44132','#ffaf68','#762932',1.2],
  fish_glassback: ['#9ed8d2', '#e8f6ee', '#5fa8a8', 1], fish_moonbelly: ['#6f7fb8', '#fff3c4', '#4d5a94', 0.85], fish_lanternfin: ['#3f5f8a', '#ffd77a', '#ffb347', 1],
  fish_mirrorminnow: ['#c4d2de', '#ffffff', '#8fa4b8', 1.3], fish_combray: ['#8b8f98', '#dcdcd6', '#686c78', 0.8], fish_tidewhistle: ['#3f8fc0', '#d8f0f4', '#2a6a9a', 1.2],
  fish_gullgulp: ['#a8683f', '#f0d8b0', '#7a4428', 0.7], fish_starspine: ['#4a3f86', '#c8b8f4', '#ffe08a', 2.3], fish_mudsnoot: ['#7a6248', '#d8c49a', '#5a4632', 1.7],
  fish_reedkisser: ['#7fa04a', '#eef0b8', '#c9803f', 1.4], fish_bogbell: ['#5f7f4a', '#d8dc9a', '#3f5a36', 0.62], fish_pebblecheek: ['#a89a78', '#f4e8cc', '#c9604a', 1.15],
  fish_brookdart: ['#4fa0a8', '#f0f4e0', '#e0783c', 1.45], fish_cinderscale: ['#c9503a', '#ffc27a', '#6a2a2a', 0.9], fish_emberkoi: ['#f07a38', '#fff0dc', '#d8402e', 1],
  fish_frostwhisker: ['#8fc4e4', '#f4fbff', '#5f94c4', 1.2], fish_hushfin: ['#b8b0d8', '#f6f0ff', '#8a80b4', 1.1], fish_shiverling: ['#d4ecf4', '#ffffff', '#7fb8d8', 1.35] };
const flat = (pts, m) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }); g.translate(0, 0, -0.006); return new THREE.Mesh(g, m); };
/** A fish about a metre long, nose to +x. */
export function fishModel(id) {
  const [back, belly, fin, long] = LOOK[id] || LOOK.fish_combray, g = new THREE.Group(), h = 0.2 / Math.sqrt(long);
  const mB = toonMat(back), mW = toonMat(belly), mF = toonMat(fin);
  if(id==='fish_crayfish'){
    const shell=new THREE.SphereGeometry(1,10,7), claws=[];
    function part(x,y,z,w,h,d,mat){
      const m=new THREE.Mesh(shell,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
    }
    part(.035,0,0,.246,.127,.13,mB);
    for(let i=0;i<5;i++)part(-.153-.061*i,-.004*i,0,.082,.103-.009*i,.116-.008*i,i%2?mF:mB);
    for(const s of [-1,1]){
      part(-.435,-.028,.062*s,.103,.023,.075,mW);
      part(.174,.078,.079*s,.028,.028,.028,toonMat('#241f3d'));
      for(let i=0;i<4;i++)part(.109-i*.077,-.072,.149*s,.018,.019,.124,mW).rotation.y=s*(i-1)*.22;
      part(.207,0,.142*s,.141,.036,.033,mF).rotation.y=-s*.55;
      part(.344,.02,.194*s,.119,.064,.071,mB);
      claws.push(part(.42,.034,.131*s,.089,.025,.021,mW));
    }
    g.userData.swim=t=>claws.forEach((q,i)=>q.rotation.y=(i?1:-1)*(.24+.22*Math.sin(9*t)));
    return g;
  }
  const fins=[];
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mB); body.scale.set(0.42, h, h * 0.55); g.add(body);
  const low = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mW); low.scale.set(0.385, h * 0.8, h * 0.53); low.position.set(0.015, -h * 0.24, 0); g.add(low);
  const tail = flat([[0, 0.02], [-0.22, 0.17], [-0.15, 0], [-0.22, -0.17], [0, -0.02]], mF); tail.position.x = -0.38; g.add(tail);
  const top = flat([[0.12, 0], [0.0, h * 0.75], [-0.16, h * 0.5], [-0.2, 0]], mF); top.position.y = h * 0.86; g.add(top);
  for (const z of [1, -1]) {
    const f = flat([[0, 0], [-0.14, 0.03], [-0.12, -0.08]], mF); f.position.set(0.12, -h * 0.25, h * 0.52 * z); f.rotation.y = 0.5 * z; g.add(f); fins.push(f);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), toonMat('#ffffff')); w.position.set(0.285, h * 0.22, h * 0.36 * z); w.scale.z = 0.6; g.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), toonMat('#241f3d')); p.position.set(0.298, h * 0.22, h * 0.36 * z + 0.017 * z); p.scale.z = 0.6; g.add(p);
  }
  if (id === 'fish_lanternfin') { const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), toonMat('#ffe9a0', { emissive: '#ffc84a', emissiveIntensity: 0.7 })); l.position.set(0.4, h + 0.06, 0); g.add(l); }
  const rate=(long>1.25?17:long<.9?7:11)+(FISH_BY_ID[id]?.pull||1);
  g.userData.swim=t=>{
    const vigor=.22+.78*Math.exp(-t*1.2);
    tail.rotation.y=Math.sin(t*rate)*vigor*.88;
    top.rotation.x=.18*Math.sin(t*rate-.68)*vigor;
    fins.forEach((f,i)=>f.rotation.y=(i?-1:1)*(.5+.37*Math.sin(t*rate*.62)*vigor));
  };
  outlineTree(g, 0.007); return g;
}
/** How big a fish is held up: true to its size, within what two hands can hold. */
const heldScale = (id, cm) => { const f = FISH_BY_ID[id]; return Math.min(1.05, Math.max(0.34, (cm || (f ? (f.size[0] + f.size[1]) / 2 : 40)) / 78)); };

// ---- the shared movements (gestures/): real grips on the rod, the reel and the fish. A body without them gets the plain poses below.
const OURS = new Set(['cast', 'fish', 'reel', 'catch']), at_ = new THREE.Vector3();
/** Keep h doing one of OURS; from one to the next the hands stay on the rod. false: this body cannot, or does something else. */
export function hold(h, id, { things = null, rate = 1, quiet = true } = {}) {
  const g = G.sys.gestures; if (!g || !g.act || !h || !h.skin) return false;
  const now = g.playing(h); if (now === id) { h.gest.rate = rate; return true; } if (now && !OURS.has(now)) return false;
  const raw = h.gest && OURS.has(h.gest.m.id) && id !== 'catch' ? h.gest.raw : 0; if (!g.act(h, id, { things, rate, quiet, dur: id === 'cast' ? 60 : 0 })) return false;
  if (h.gest) h.gest.raw = raw; return true;
}
export function letGo(h) { const g = G.sys.gestures; if (g && g.stop && h && OURS.has(g.playing(h))) g.stop(h); }
/** Is h busy with a movement that is not fishing? */
export const elsewhere = (h) => { const g = G.sys.gestures, now = g && g.playing && h ? g.playing(h) : ''; return !!now && !OURS.has(now); };
/** The tip of the rod in h's hands, or null. */
function heldTip(h) { const q = h && h.gest, p = q && OURS.has(q.m.id) && q.m.id !== 'catch' && q.props[0]; if (!p || !p.o.visible) return null; p.o.updateWorldMatrix(true, false); return at_.fromArray(p.at.tip || [0, 1.68, 0]).applyMatrix4(p.o.matrixWorld); }
/** A catch of its true size, lying on two open hands. */
export function handFish(id, cm) { const k = Math.min(0.85, heldScale(id, cm)), g = new THREE.Group(), f = fishModel(id); f.scale.setScalar(k); f.position.y = k * 0.2 / Math.sqrt((LOOK[id] || LOOK.fish_combray)[3]) - 0.05; g.add(f); return g; }

const _tip = new THREE.Vector3(), _l = new THREE.Vector3(), _r = new THREE.Vector3(), _d = new THREE.Vector3();
/** Where a figure's hand really is (its skin's hand, or the plain body's), or null. */
function handAt(h, side, out) { const a = h && ((h.skin && h.skin.attach && h.skin.attach[side]) || h[side]); if (!a) return null; a.getWorldPosition(out); return out; }
export function makeSet(scene) {
  const rod = new THREE.Group(), bob = new THREE.Group(), pos = new Float32Array(27), geo = new THREE.BufferGeometry();
  const add = (g, geom, c, x, y, z) => { const m = new THREE.Mesh(geom, toonMat(c)); m.position.set(x, y, z); g.add(m); return m; };
  add(rod, new THREE.CylinderGeometry(0.007, 0.022, 1.9, 8), '#a8703f', 0, 0.95, 0); add(rod, new THREE.CylinderGeometry(0.032, 0.03, 0.34, 10), '#3f6a5a', 0, 0.2, 0);
  for (const y of [0.38, 0.9, 1.4, 1.86]) add(rod, new THREE.TorusGeometry(0.022, 0.006, 6, 12), '#e0b45a', 0, y, 0).rotation.x = Math.PI / 2;
  add(rod, new THREE.CylinderGeometry(0.055, 0.055, 0.045, 14), '#e0b45a', 0.05, 0.42, 0).rotation.z = Math.PI / 2;
  add(bob, new THREE.SphereGeometry(0.08, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#e0503c', 0, 0, 0); add(bob, new THREE.SphereGeometry(0.08, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#fff6e4', 0, 0, 0); add(bob, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), '#3a3450', 0, 0.12, 0);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.75 })); line.frustumCulled = false;
  outlineTree(rod, 0.005); outlineTree(bob, 0.006); rod.visible = bob.visible = line.visible = false; scene.add(rod, bob, line);
  let fish = null, fishId = '', shown = false;
  const set = {
    bob, tip: _tip,
    show(want) { shown = want; rod.visible = bob.visible = line.visible = want; },
    /** The rod in the hands of h, who stands at p and faces yaw. */
    rod(p, yaw, bend, h) {
      const real = heldTip(h); rod.visible = shown && !real; if (real) return _tip.copy(real);
      const s = Math.sin(yaw), c = Math.cos(yaw), at = handAt(h, 'handL', _l); rod.rotation.set(bend, yaw, 0, 'YXZ');
      if (at) rod.position.copy(at).addScaledVector(_d.set(s * Math.sin(bend), Math.cos(bend), c * Math.sin(bend)), -0.2).addScaledVector(_d.set(s, 0, c), 0.03); else rod.position.set(p.x + s * 0.32, p.y + 0.95, p.z + c * 0.32);
      rod.updateMatrixWorld(true); return _tip.set(0, 1.9, 0).applyMatrix4(rod.matrixWorld);
    },
    line(slack) { const b = bob.position; for (let i = 0; i < 9; i++) { const t = i / 8; pos[i * 3] = _tip.x + (b.x - _tip.x) * t; pos[i * 3 + 1] = _tip.y + (b.y + 0.03 - _tip.y) * t - Math.sin(t * Math.PI) * slack; pos[i * 3 + 2] = _tip.z + (b.z - _tip.z) * t; } geo.attributes.position.needsUpdate = true; },
    /** A catch held out in both hands; '' puts it away. */
    catch(id, p, yaw, t, cm, h) {
      if (id !== fishId) { if (fish) { scene.remove(fish); fish.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } fish = id ? fishModel(id) : null; fishId = id; if (fish) scene.add(fish); }
      if (!fish) return; const k = heldScale(id, cm), s = Math.sin(yaw), c = Math.cos(yaw), out = 0.36 + k * 0.08, two = handAt(h, 'handL', _l) && handAt(h, 'handR', _r);
      fish.scale.setScalar(k * Math.min(1, 0.3 + t * 4)); fish.position.set(p.x + s * out, p.y + 1.12 + Math.sin(t * 5) * 0.012, p.z + c * out); if (two) { fish.position.copy(_l).add(_r).multiplyScalar(0.5); fish.position.x += s * 0.05; fish.position.z += c * 0.05; fish.position.y += 0.05 + k * 0.1; }
      fish.userData.swim?.(t);
      fish.rotation.set(Math.sin(t * 13) * 0.07 * Math.max(0, 1.6 - t), yaw, Math.sin(t * 17) * 0.12 * Math.max(0, 1.6 - t), 'YXZ');
    },
    dispose() { set.catch(''); scene.remove(rod, bob, line); for (const g of [rod, bob]) g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); geo.dispose(); line.material.dispose(); },
  };
  return set;
}
/** Both hands forward on the rod, the right a little higher (player.js pose channels). reel: how far the hand is round. */
export const rodPose = (p, reel = 0) => { p[10] = 0.95; p[11] = 0.26; p[12] = 0.06; p[13] = 0.75; p[14] = 1.2 + reel; p[15] = 0.6; p[16] = 0.06; p[17] = 0.85 + reel; };
/** Both hands out in front, holding something up. */
export const showPose = (p) => { p[10] = p[14] = 1.1; p[11] = p[15] = 0.3; p[12] = p[16] = 0.05; p[13] = p[17] = 0.7; };
