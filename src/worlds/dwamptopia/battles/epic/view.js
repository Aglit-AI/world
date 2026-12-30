// src/epic/view.js: what the camera does in a great fight, and the name on the screen. Works after player.js has placed the camera, so
// turning stays the player's. With the shake setting at 0 nothing here moves the camera; the name still appears.
import * as THREE from 'three';
import { G, on, heightAt } from '../../../../core.js';
import { shakes, live, smooth } from './set.js';

const K = { y: 0, v: 0, fov: 0, slow: 0, from: 1, shot: null, back: new Map(), room: 0, t: 0, dom: null, cardT: 0 };
const a = new THREE.Vector3(), b = new THREE.Vector3(), dir = new THREE.Vector3(), at = new THREE.Vector3();

/** A blow lands: the picture drops, springs back, and widens for a moment. power 0..1.5 */
export function kick(power = 0.5) { const k = shakes() * Math.min(1.5, power); K.v -= 7 * k; K.fov = Math.max(K.fov, 5 * k); if (k * 0.32 > G.cam.shake) G.cam.shake = k * 0.32; }
/** A great hit: the world holds its breath. In a shared world only the hero's own movement does. */
export function hold(power = 0.5) { G.time.hitstop = Math.max(G.time.hitstop || 0, 0.05 + 0.08 * Math.min(1.5, power)); if (power >= 0.8 && !live() && (G.time.scale === 1 || K.slow > 0)) { K.slow = 0.0001; K.from = power >= 1.2 ? 0.25 : 0.4; } }
/** The camera stands m metres further back. Call it every frame; it eases, and lets go when the calls stop. */
export function back(key, m) { K.back.set(key, { m, t: K.t }); }

/** Shows a place once: from {x,y,z}, look at {x,y,z}, for dur seconds; to and lookTo: where it glides meanwhile. The hero keeps his freedom:
 *  a blow, a hurt or an attack ends it. */
const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
function steering(i) {
  return i && (i.attack || i.attackHeld || i.dash || i.jump || i.skill || i.ult || i.interact || i.lockOn || i.cancel ||
    i.zoom || Math.abs(i.lookX) + Math.abs(i.lookY) > 0.001);
}
export function shot({ from, to, look, lookTo, dur = 3.4, ease = 0.7, phase = false }) {
  if (!shakes() || reduced?.matches || G.mode !== 'play' || steering(G.intent) || G.player.lockOn) return false;
  // Walking into the trigger is normal. A fresh movement, a turn or combat input gives the view back.
  const { moveX, moveZ } = G.intent;
  if (live()) { dur = Math.min(dur, 1.05); ease = Math.min(ease, 0.26); }
  else if (Math.hypot(moveX, moveZ) > 0.16) ease = Math.min(ease, 0.32);
  K.shot = { moveX, moveZ, from, to: to || from, look, lookTo: lookTo || look, dur, ease, t: 0, out: null };
  // Keep the live controls and combat warnings visible through multiplayer and phase changes.
  document.body.classList.toggle('epic-shot', !phase && !live());
  document.body.classList.toggle('boss-reveal', !phase);
  return true;
}
export function phaseShot(options) {
  const dur = Math.min(options.dur, live() ? 1.05 : 1.48);
  return shot({ ...options, dur, ease: Math.min(0.34, dur * 0.4), phase: true });
}
export const showing = () => !!K.shot;
function endShot(interrupt = true) {
  const s = K.shot;
  if (!s || s.out !== null) return;
  // Return from the actual blend reached, even when the player turns during the first frame.
  s.out = s.t;
  s.weight = smooth(s.t / s.ease);
  s.returnTime = interrupt ? 0.14 : s.ease;
  document.body.classList.remove('epic-shot', 'boss-reveal');
}

function dom() {
  if (K.dom) return K.dom; const root = document.getElementById('ui-root'); if (!root) return null;
  const css = document.createElement('style'); css.textContent = `
.epic-card{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden}
.epic-card i{position:absolute;left:0;right:0;height:9vh;background:#0c0818;transition:transform .55s cubic-bezier(.2,.8,.2,1)}
.epic-card i:first-child{top:0;transform:translateY(-101%)}.epic-card i:nth-child(2){bottom:0;transform:translateY(101%)}
.epic-shot .epic-card i{transform:none}
.boss-reveal .hud-area{visibility:hidden}
.boss-reveal .hud-narr{bottom:8%}
.epic-shot #ui-root>*:not(.epic-card):not(.drama){opacity:0!important;transition:opacity .25s}
.epic-name{position:absolute;left:50%;bottom:17%;transform:translateX(-50%);text-align:center;opacity:0;width:92vw;color:var(--c,#ffe9c0);text-shadow:0 2px 0 #120c22,0 0 1.2em rgba(12,8,24,.9)}
.epic-name b{display:block;font:700 clamp(30px,6.4vmin,68px)/1.05 var(--f-display,serif);letter-spacing:.06em}
.epic-name span{display:block;margin-top:.35em;font:600 clamp(13px,2.3vmin,22px) var(--f-body,sans-serif);color:#fff8ea;letter-spacing:.08em}
.epic-name.on{animation:epic-name var(--d,3.6s) both}
@keyframes epic-name{0%{opacity:0;letter-spacing:.3em}14%{opacity:1;letter-spacing:0}82%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){@keyframes epic-name{0%,100%{opacity:0}14%,82%{opacity:1}}.epic-card i{transition:none}}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.className = 'epic-card'; el.innerHTML = '<i></i><i></i><div class="epic-name"><b></b><span></span></div>'; root.appendChild(el);
  return (K.dom = { el, box: el.querySelector('.epic-name'), name: el.querySelector('b'), title: el.querySelector('span') });
}
/** The foe's name, large, for a few seconds. */
export function card(name, title = '', { color = '#ffe9c0', dur = 3.6 } = {}) {
  const d = dom(); if (!d) return; d.name.textContent = name; d.title.textContent = title; d.box.style.setProperty('--c', color); d.box.style.setProperty('--d', dur + 's');
  d.box.classList.remove('on'); void d.box.offsetWidth; d.box.classList.add('on');
}

// The local boss bar also covers shared fights already underway when we join.
// Hunts have their own HUD, and a map arrival can be outside the aggro radius.
let observed = null, trip = null;
const seen = new Map();
function available(e) {
  return e?.alive && !e.hidden && !e.removed && (!e._dying || e.hunt) && e.hp > 0 &&
    Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < 82;
}
function reveal(e, framing = e) {
  if (!available(e) || G.mode !== 'play' || K.t < seen.get(e.defId)) return;
  seen.set(e.defId, K.t + 20);
  // A hand-directed wake sequence wins. Never obscure an incoming attack.
  if (K.shot || e._atk || e.state === 'windup' || e.state === 'active') return;
  const h = Math.max(2, framing.height || 0), y = framing.y + (framing.hover || 0);
  const long = e.defId === 'mon_megalodon' || e.defId === 'mon_mammoth';
  const distance = Math.max(long ? 11 : 4, 1.24 * h, 2.9 * (e.radius || 0));
  const { x, z, yaw = 0 } = framing;
  function eye(angle, lift, scale) {
    return { x: x + Math.sin(yaw + angle) * distance * scale, y: y + lift * h,
      z: z + Math.cos(yaw + angle) * distance * scale };
  }
  if (e.defId?.startsWith('mon_')) card(e.name, e.def?.title, { dur: 2 });
  if (shot({ from: eye(0.53, 0.31, 1.18), to: eye(0.19, 0.57, 1),
    look: { x, y: y + h * 0.62, z }, lookTo: { x, y: y + h * 0.74, z },
    dur: 1.44, ease: 0.32, phase: true })) {
    K.shot.focus = e;
    document.body.classList.add('boss-reveal');
  }
}
function entrances() {
  if (trip && K.t > trip.until) trip = null;
  if (G.mode !== 'play') return;
  if (trip?.ready) {
    const target = G.enemies.find(e => e.defId === trip.defId && available(e));
    if (target) { trip = null; reveal(target); }
  }
  const enemy = G.boss.active && G.boss.enemy;
  if (!enemy) observed = null;
  else if (enemy !== observed && available(enemy)) { observed = enemy; reveal(enemy); }
}
export function build() {
  on('hero:hurt', () => endShot());
  on('mode:changed', () => { if (G.mode !== 'play') endShot(); });
  on('hunt:start', ({ enemy, framing }) => reveal(enemy, framing));
  on('boss:travel', target => { trip = { ...target, until: K.t + 2 }; });
  on('travel:arrived', () => {
    if (trip && Math.hypot(trip.x - G.player.pos.x, trip.z - G.player.pos.z) < 24) trip.ready = true;
    else trip = null;
  });
  on('player:teleport', () => {
    if (trip?.ready) trip = null;
    observed = null; K.shot = null; document.body.classList.remove('epic-shot', 'boss-reveal');
  });
}
/** After the game's own camera. */
export function step(dt, camera) {
  K.t += dt;
  entrances();
  if (K.slow > 0) { K.slow += dt; const k = smooth((K.slow - 0.12) / 0.4); if (k >= 1 || live() || G.mode !== 'play') { K.slow = 0; G.time.scale = 1; } else G.time.scale = K.from + (1 - K.from) * k; }
  let want = 0; for (const [n, q] of K.back) { if (K.t - q.t > 0.3) K.back.delete(n); else want = Math.max(want, q.m); }
  K.room += (want - K.room) * (1 - Math.exp(-1.8 * dt)); if (K.room < 0.01 && !want) K.room = 0;
  for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120); K.v += (-210 * K.y - 15 * K.v) * h; K.y += K.v * h; }
  K.fov *= Math.exp(-6 * dt); if (K.fov < 0.02) K.fov = 0; if (Math.abs(K.y) < 0.0005 && Math.abs(K.v) < 0.005) K.y = K.v = 0;
  const s = K.shot, i = G.intent; if (!camera || (G.mode !== 'play' && !s)) return;
  let moved = false;
  if (K.room > 0) { camera.getWorldDirection(dir); at.copy(camera.position).addScaledVector(dir, -K.room); const g = Math.max(heightAt(at.x, at.z), 0) + 0.5; if (at.y > g) { camera.position.copy(at); moved = true; } }
  if (K.y) { camera.position.y += K.y; moved = true; }
  if (s) {
    // Opposite sides of a giant require a cut. A linear dolly would pass through its body.
    if (s.focus && !s.t) {
      const dx = camera.position.x - s.look.x, dz = camera.position.z - s.look.z;
      s.cut = dx * (s.from.x - s.look.x) + dz * (s.from.z - s.look.z) < 0;
    }
    const moving = Math.hypot(i.moveX, i.moveZ) > 0.16;
    const redirect = moving && (s.t > 0.95 || Math.hypot(i.moveX - s.moveX, i.moveZ - s.moveZ) > 0.32);
    if (!moving) s.moveX = s.moveZ = 0;
    if (redirect || (s.focus && (!available(s.focus) || s.focus._atk)) || steering(i) || G.player.lockOn || G.mode !== 'play' || !shakes() || reduced?.matches) endShot();
    s.t += dt;
    if (s.t >= s.dur) endShot(false);
    const k = s.cut ? Number(s.out === null) : s.out !== null ? s.weight * (1 - smooth((s.t - s.out) / s.returnTime)) : smooth(s.t / s.ease);
    if (s.out !== null && k <= 0) K.shot = null;
    else {
      const q = smooth((s.out ?? s.t) / s.dur); camera.getWorldDirection(dir); b.copy(camera.position).addScaledVector(dir, 12);
      a.set(s.from.x + (s.to.x - s.from.x) * q, s.from.y + (s.to.y - s.from.y) * q, s.from.z + (s.to.z - s.from.z) * q); a.y = Math.max(a.y, heightAt(a.x, a.z) + 0.6); camera.position.lerp(a, k); if (K.y) camera.position.y += K.y;
      at.set(s.look.x + (s.lookTo.x - s.look.x) * q, s.look.y + (s.lookTo.y - s.look.y) * q, s.look.z + (s.lookTo.z - s.look.z) * q); camera.lookAt(b.lerp(at, k)); moved = true;
    }
  }
  if (K.fov) { camera.fov = G.cam.fov + K.fov; camera.updateProjectionMatrix(); }
  if (moved) camera.updateMatrixWorld();
}
export function reset() { seen.clear(); observed = trip = null; K.shot = null; K.back.clear(); K.room = K.y = K.v = K.fov = 0; if (K.slow) { K.slow = 0; G.time.scale = 1; } document.body.classList.remove('epic-shot', 'boss-reveal'); }
