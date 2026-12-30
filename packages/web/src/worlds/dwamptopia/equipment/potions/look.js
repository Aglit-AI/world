// potions/look.js — the small bottle, the arm that lifts it, the throw, the glow and the sounds. All of it made in code.
import * as THREE from 'three';
import { G, emit } from '../../../../core.js';
import { sfxOut } from '../../../../audio/audio.js';
import { headOf } from '../../../../net/heroes.js';

const DRINK = 0.95;
let scene = null;
const sips = [], flights = [], geo = {};
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };
const reduced = () => G.settings.flashes === 'reduced';

export function init(ctx) {
  scene = ctx.scene;
  // a round-bellied flask with a long neck: one turned outline, and what is in it a little smaller
  const cut = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 12);
  geo.glass = cut([[0, 0], [0.04, 0.004], [0.066, 0.04], [0.062, 0.075], [0.03, 0.11], [0.02, 0.13], [0.02, 0.165], [0.027, 0.172]]);
  geo.fill = cut([[0, 0.006], [0.036, 0.01], [0.058, 0.042], [0.053, 0.074], [0.024, 0.104], [0, 0.106]]);
  geo.cork = new THREE.CylinderGeometry(0.021, 0.017, 0.03, 8); geo.cork.translate(0, 0.182, 0);
}
const mats = new Map(), glass = new THREE.MeshBasicMaterial({ color: '#eafff6', transparent: true, opacity: 0.34, depthWrite: false }), cork = new THREE.MeshBasicMaterial({ color: '#9a6b43' });
function bottle(color, corked) {
  let m = mats.get(color); if (!m) mats.set(color, m = new THREE.MeshBasicMaterial({ color }));
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo.fill, m), new THREE.Mesh(geo.glass, glass));
  if (corked) g.add(new THREE.Mesh(geo.cork, cork));
  g.traverse((o) => { o.frustumCulled = false; });
  return g;
}
const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

/** Lift a bottle to the mouth: with the right hand when the weapon is put away (src/mechanics/gestures/), else with the left arm. Works on the run. */
export function sip(who, d) {
  const h = who.hum; sound('cork', who.pos);
  if (!h) { glow(who, d); return; }
  for (const s of sips) if (s.h === h) s.t = 9;
  const s = { h, who, d, t: 0, lit: false, gulps: 0, b: bottle(d.color, false), arms: null, held: false };
  const ges = G.sys.gestures;
  if (h.stowed && !h.heldArms && !h.atk && ges && !ges.playing(h)) s.held = ges.act(h, 'drink', { rate: 2.5, quiet: true, things: [s.b] });
  if (!s.held) scene.add(s.b);
  if (!s.held && !h.heldArms) {                                            // hands full (carry/): the bottle alone will do
    s.arms = h.heldArms = (p) => { const k = ease(0, 0.2, s.t) * (1 - ease(DRINK - 0.22, DRINK, s.t)), mix = (i, v) => { p[i] += (v - p[i]) * k; };
      mix(7, -0.32); mix(10, 1.3); mix(11, 0.62); mix(12, 0.12); mix(13, 2.05); };
  }
  sips.push(s);
}
/** The colour of the potion runs up the body. */
function glow(who, d) {
  const p = who.pos;
  fx('ring', { x: p.x, y: p.y, z: p.z, radius: 1.5, dur: 0.5, color: d.color });
  if (!reduced()) fx('aura', { follow: who.follow, color: d.color, dur: d.kind === 'over' ? d.ticks : d.kind === 'heal' ? 1.2 : 2.5, count: d.kind === 'over' ? 5 : 9 });
}
/** A flask in a short arc from the hand to `at`. */
export function toss(who, d, at, dur) {
  const p = who.pos, h = who.hum, b = bottle(d.color, true); sound('throw', p);
  b.scale.setScalar(1.5); scene.add(b);
  const f = { b, t: 0, dur, x: p.x, y: p.y + 1.35, z: p.z, at, h, arms: null };
  if (h && !h.heldArms) f.arms = h.heldArms = (q) => { const k = ease(0, 0.08, f.t) * (1 - ease(0.28, 0.5, f.t)), up = 1 - ease(0.08, 0.22, f.t), mix = (i, v) => { q[i] += (v - q[i]) * k; }; mix(10, 1.2 + up * 1.5); mix(11, 0); mix(12, 0.2); mix(13, 0.15 + up * 1.1); };
  flights.push(f);
}
export function burst(at, d) {
  sound('burst', at);
  fx('elemBurst', { x: at.x, y: at.y + 0.4, z: at.z, radius: 1.8, element: 'bloom' });
  fx('ring', { x: at.x, y: at.y, z: at.z, radius: d.radius, dur: 0.7, color: d.color });
  fx('zone', { x: at.x, y: at.y, z: at.z, radius: d.radius, dur: 0.9, element: 'bloom' });
}
const _h = { x: 0, y: 0, z: 0 };
/** Somebody else was healed: a green share over their head, petals round their feet. */
export function healed(f, share) {
  headOf(f, _h);
  emit('heal:seen', { text: '+' + Math.max(1, Math.round(share * 100)) + '%', x: _h.x, y: _h.y - 0.25, z: _h.z });
  if (f.dist < 60) fx('heal', { x: f.pos.x, y: f.pos.y, z: f.pos.z, follow: f });
}

const _v = new THREE.Vector3(), _e = new THREE.Euler();
export function update(dt) {
  for (let i = sips.length - 1; i >= 0; i--) {
    const s = sips[i], p = s.who.pos, yaw = s.who.yaw(); s.t += dt;
    if (s.t > DRINK || !s.h.root.visible) { if (s.arms && s.h.heldArms === s.arms) delete s.h.heldArms; if (!s.held) scene.remove(s.b); sips.splice(i, 1); if (!s.lit) glow(s.who, s.d); continue; }
    if (!s.held) {
    if (s.h.handL) { s.h.handL.getWorldPosition(_v); } else _v.set(p.x + Math.sin(yaw) * 0.25, p.y + s.h.height * 0.8, p.z + Math.cos(yaw) * 0.25);
    s.b.position.copy(_v);
    const tip = ease(0.12, 0.34, s.t) * (1 - ease(DRINK - 0.25, DRINK - 0.05, s.t));       // upright in the hand, then tipped towards the mouth
    s.b.quaternion.setFromEuler(_e.set(-1.9 * tip, yaw, 0, 'YXZ'));
    s.b.visible = s.t < DRINK - 0.1;
    }
    if (s.t > 0.3 + s.gulps * 0.17 && s.gulps < 3) { s.gulps++; sound('gulp', p); }
    if (!s.lit && s.t > 0.42) { s.lit = true; glow(s.who, s.d); }
  }
  for (let i = flights.length - 1; i >= 0; i--) {
    const f = flights[i]; f.t += dt; const u = Math.min(1, f.t / f.dur);
    if (u >= 1) f.b.visible = false;
    if (f.t > 0.55) { if (f.arms && f.h.heldArms === f.arms) delete f.h.heldArms; }
    if (u >= 1 && f.t > 0.55) { scene.remove(f.b); flights.splice(i, 1); continue; }
    f.b.position.set(f.x + (f.at.x - f.x) * u, f.y + (f.at.y + 0.2 - f.y) * u + Math.sin(u * Math.PI) * 1.7, f.z + (f.at.z - f.z) * u);
    f.b.rotation.set(f.t * 13, 0, f.t * 4);
  }
}

// ---- sounds: a cork, swallows, a throw, breaking glass with a warm chord ----------------------------------------------------
export function tick() { sound('tick', G.player.pos); }
function sound(kind, at) {
  const o = sfxOut(); if (!o) return;
  const { ac, out } = o, t = ac.currentTime + 0.005, d = Math.hypot(at.x - G.player.pos.x, at.z - G.player.pos.z), v = 1 / (1 + d * d / 90);
  if (v < 0.04) return;
  const tone = (type, f0, f1, len, vol, wait = 0) => { const s = ac.createOscillator(), g = ac.createGain(), a = t + wait; s.type = type; s.frequency.setValueAtTime(f0, a); s.frequency.exponentialRampToValueAtTime(f1, a + len);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol * v, a + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, a + len); s.connect(g); g.connect(out); s.start(a); s.stop(a + len + 0.02); };
  if (kind === 'cork') { tone('sine', 320, 980, 0.07, 0.3); tone('triangle', 1500, 700, 0.03, 0.1); }
  else if (kind === 'gulp') tone('sine', 240, 130, 0.1, 0.24);
  else if (kind === 'tick') tone('triangle', 1250, 1500, 0.05, 0.1);
  else if (kind === 'throw') tone('triangle', 260, 620, 0.2, 0.08);
  else { for (let i = 0; i < 6; i++) tone('sine', 2300 + i * 460 + Math.random() * 300, 1900 + i * 420, 0.16, 0.05, i * 0.018); for (const [i, f] of [392, 494, 587, 784].entries()) tone('sine', f, f * 1.003, 0.7, 0.09, 0.05 + i * 0.05); }
}
