// One-click travel with a poof (Movement team, src/mechanics/move/MOVE.md).
// A click or tap on a lit Waylamp, your house or a friend folds the hero into a small burst of lantern light and petals,
// moves them, and pops them out at the other end with a little bounce. Under one second, no loading screen.
// The places themselves are checked by their owners: quests.teleport (lamps), home/travel.js (the house), net goTo (friends),
// and the server checks every 'tp' message. Other players see the puff at both ends through net/heroes.js jump().
import * as THREE from 'three';
import { G, emit, heightAt, slopeAt, inWorld } from '../../core.js';
import { recordTeleport } from '../../maps/teleportHistory.js';
import { WAYPOINTS } from '../../worlds/dwamptopia/content/data.js';
import * as audio from '../../audio/audio.js';   // sfxOut may be missing in older audio.js: then travel is silent
import { whyNot as homeWhyNot, goHome } from '../../worlds/dwamptopia/housing/home/travel.js';
import { traveled, travelWait } from './cooldown.js';
import { PF } from '../../net/protocol.js';

const FOLD = 0.2, POP = 0.36, PUFF = 0.7, FAR = 90;   // seconds, seconds, seconds, metres (no puff past this: PERF.md)
const MOTES = 22, PETALS = 14;

let scene = null, camera = null, raf = 0, last = 0;
let job = null;                                       // the hero's own fold / pop
const puffs = [];                                     // small pool, reused

const say = (text) => { emit('toast', { text, kind: 'warn' }); return 'no'; };
const sys = (n) => G.sys[n] || null;

// ---- can we go? ----------------------------------------------------------------------------------------------------------------
/** '' when travel is possible now, otherwise a few plain words. */
export function whyNot() {
  const P = G.player;
  if (!P) return 'Not yet.';
  if (job) return 'Already on the way.';
  if (G.mode === 'dead' || P.state === 'dead' || P.hp <= 0) return 'Not while knocked out.';
  if (G.mode !== 'play' && G.mode !== 'menu') return 'Not right now.';
  if (G.dialogue && G.dialogue.active) return 'Finish talking first.';
  const t = sys('temples'); try { if (t && t.info && t.info().inside) return 'Not from inside a temple.'; } catch { /* half-booted */ }
  return travelWait();
}

/** A map marker was clicked. Returns 'go' (travel started), 'no' (refused, already said why) or null (not a place to travel). */
export function pick(arg) {
  if (typeof arg !== 'string') return null;
  if (arg.startsWith('wp:')) {
    const id = arg.slice(3), wp = WAYPOINTS.find((w) => w.id === id);
    if (!wp) return null;
    return start({ kind: 'lamp', id });
  }
  if (arg.startsWith('at:')) {                              // any place on the island
    const [x, z] = arg.slice(3).split(',').map(Number);
    return Number.isFinite(x) && Number.isFinite(z) ? start({ kind: 'place', x, z }) : null;
  }
  if (arg === 'home') { const no = homeWhyNot(); return no ? say(no) : start({ kind: 'home' }); }
  if (arg.startsWith('friend:')) {
    const slot = +arg.slice(7), net = sys('net');
    if (!net || !net.live || !Number.isFinite(slot)) return null;
    const f = net.heroes && net.heroes.get ? net.heroes.get(slot) : null;
    if (f && (f.flags & (PF.HOME || 32))) return say((f.name || 'They') + ' is at home just now.');
    return start({ kind: 'friend', slot });
  }
  return null;
}

/** A click on the small map at world (x,z): travel to a lamp or the house within r metres. True when handled. */
export function pickAt(x, z, r) {
  let best = null, bd = r * r;
  for (const wp of WAYPOINTS) {
    const d = (wp.x - x) ** 2 + (wp.z - z) ** 2;
    if (d < bd) { bd = d; best = 'wp:' + wp.id; }
  }
  const h = sys('home'); let q = null;
  try { q = h && h.mapMark ? h.mapMark() : null; } catch { q = null; }
  if (q && (q.x - x) ** 2 + (q.z - z) ** 2 < bd) best = 'home';
  return best ? !!pick(best) : false;
}

// ---- the trip -----------------------------------------------------------------------------------------------------------------
function start(target) {
  const no = whyNot();
  if (no) return say(no);
  const P = G.player, m = P.model;
  job = { target, t: 0, phase: 'fold', x: P.pos.x, z: P.pos.z, model: m, s0: m ? m.scale.x || 1 : 1, ride: isRiding() };
  puff(P.pos.x, P.pos.y, P.pos.z, 'out');
  sound('poof');
  loop();
  return 'go';
}
export const busy = () => !!job;

function isRiding() { const m = sys('mount'); try { return !!(m && m.isRiding && m.isRiding()); } catch { return false; } }

/** Dry ground at or near a place, or null in open water. */
function dryNear(x, z) {
  for (let r = 0; r <= 60; r += 4) for (let i = 0, n = r ? 12 : 1; i < n; i++) {
    const a = i / n * Math.PI * 2, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r;
    if (inWorld(u, v, 4) && heightAt(u, v) > 0.3 && slopeAt(u, v) < 0.9) return [u, v];
  }
  return null;
}
/** Move the hero. True when they really arrived somewhere new. */
function jump(target) {
  const P = G.player, x0 = P.pos.x, z0 = P.pos.z;
  let ok = false;
  try {
    if (target.kind === 'lamp') { const q = sys('quests'), r = q && q.teleport ? q.teleport(target.id) : null; ok = !!(r && (r === true || r.ok)); if (!ok) say((r && (r.reason || r.error)) || 'That Waydwamp cannot be reached now.'); }
    else if (target.kind === 'home') ok = goHome() === true;
    else if (target.kind === 'place') { const q = dryNear(target.x, target.z); if (q) { sys('player').teleport(q[0], q[1]); ok = true; } else say('That is open water. Pick a place on land.'); }
    else if (target.kind === 'friend') { const n = sys('net'); ok = !!(n && n.goTo && n.goTo(target.slot)); if (!ok) say('There is no room to stand beside them.'); }
  } catch (err) { console.warn('[travel] jump failed', err); ok = false; }
  return ok && Math.hypot(P.pos.x - x0, P.pos.z - z0) > 0.5;
}

/** Never land inside another player: step aside if one stands on the spot. */
function clearOfFriends() {
  const n = sys('net'), P = G.player;
  if (!n || !n.live || !n.heroes || !n.heroes.all) return;
  for (let i = 0; i < 6; i++) {
    let hit = null;
    for (const f of n.heroes.all()) if (f.pos && Math.hypot(f.pos.x - P.pos.x, f.pos.z - P.pos.z) < 1) { hit = f; break; }
    if (!hit) return;
    const a = Math.atan2(P.pos.x - hit.pos.x, P.pos.z - hit.pos.z) + i * 0.9, x = hit.pos.x + Math.sin(a) * 1.3, z = hit.pos.z + Math.cos(a) * 1.3;
    if (heightAt(x, z) < -0.4) continue;                 // dry ground only
    P.pos.x = x; P.pos.z = z; P.pos.y = Math.max(P.pos.y, heightAt(x, z)); P.safeX = x; P.safeZ = z;
  }
}

function setScale(m, k) { if (m) m.scale.setScalar(Math.max(0.001, k)); }

function stepJob(dt) {
  const P = G.player;
  job.t += dt;
  if (job.phase === 'fold') {
    P.pos.x = job.x; P.pos.z = job.z;                   // hold still while folding
    if (P.vel) { P.vel.x = 0; P.vel.z = 0; }
    const k = 1 - Math.min(1, job.t / FOLD);
    setScale(P.model, job.s0 * (k * k * (3 - 2 * k)) * (1 + 0.15 * Math.sin(job.t / FOLD * Math.PI)));
    if (job.t < FOLD) return;
    const ok = jump(job.target);
    if (!ok) { job.phase = 'pop'; job.t = 0; job.failed = true; return; }  // refused: unfold where we stood
    const lamp = job.target.kind === 'lamp' && WAYPOINTS.find(w => w.id === job.target.id);
    recordTeleport(P.pos.x, P.pos.z, lamp?.name, true);
    if (job.target.kind !== 'friend') traveled();
    if (job.target.kind !== 'home') emit('travel:arrived');
    clearOfFriends();
    if (job.ride) { const m = sys('mount'); try { if (m && m.call) m.call(); } catch { /* it waits to be called */ } }
    puff(P.pos.x, P.pos.y, P.pos.z, 'in');
    sound('pop');
    job.phase = 'pop'; job.t = 0;
    return;
  }
  // pop: 0 -> 1.15 -> 1, a little bounce
  const u = Math.min(1, job.t / POP), c = 2.4;
  const k = 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);   // back-out ease
  if (P.model !== job.model) setScale(job.model, job.s0);                  // the hero was swapped mid-trip
  setScale(P.model, job.s0 * k);
  if (u >= 1) { setScale(P.model, job.s0); job = null; }
}

// ---- the puff: warm lantern motes and petals, our own -----------------------------------------------------------------------------
function dotTex(petal) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  if (petal) {
    g.translate(16, 16); g.rotate(0.5);
    const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#fff0f6'); gr.addColorStop(1, '#ffb3d1');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -13); g.quadraticCurveTo(11, -2, 0, 13); g.quadraticCurveTo(-11, -2, 0, -13); g.fill();
  } else {
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.35, 'rgba(255,214,120,.85)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let texMote = null, texPetal = null;
function makePuff() {
  if (!texMote) { texMote = dotTex(false); texPetal = dotTex(true); }
  const part = (n, tex, size, add) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({ map: tex, size, transparent: true, depthWrite: false, sizeAttenuation: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5;
    return { pts, vel: new Float32Array(n * 3), n };
  };
  const p = { motes: part(MOTES, texMote, 0.55, true), petals: part(PETALS, texPetal, 0.32, false), t: 9, kind: 'out', grp: new THREE.Group() };
  p.grp.add(p.motes.pts, p.petals.pts); p.grp.visible = false;
  scene.add(p.grp);
  puffs.push(p);
  return p;
}

/** A puff at (x,y,z). kind 'out' gathers in and rises; 'in' bursts outward. Exported so other players' trips can show it too. */
export function puff(x, y, z, kind = 'in') {
  if (!scene) return;
  if (camera && camera.position.distanceToSquared(new THREE.Vector3(x, y, z)) > FAR * FAR) return;
  let p = puffs.find((q) => q.t >= PUFF);
  if (!p) p = puffs.length < 6 ? makePuff() : puffs[0];
  p.t = 0; p.kind = kind; p.grp.position.set(x, y + 0.9, z); p.grp.visible = true;
  const seed = (a) => {
    const pos = a.pts.geometry.attributes.position.array;
    for (let i = 0; i < a.n; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), r = kind === 'out' ? 0.9 + Math.random() * 0.4 : 0.15 * Math.random();
      const dx = Math.sin(ph) * Math.cos(th), dy = Math.cos(ph) * 0.7, dz = Math.sin(ph) * Math.sin(th);
      pos[i * 3] = dx * r; pos[i * 3 + 1] = dy * r; pos[i * 3 + 2] = dz * r;
      const sp = kind === 'out' ? -1.4 : 2.2 + Math.random() * 1.6;
      a.vel[i * 3] = dx * sp; a.vel[i * 3 + 1] = dy * sp + (kind === 'out' ? 0.8 : 1.2); a.vel[i * 3 + 2] = dz * sp;
    }
    a.pts.geometry.attributes.position.needsUpdate = true;
  };
  seed(p.motes); seed(p.petals);
  loop();
}

function stepPuff(p, dt) {
  p.t += dt;
  if (p.t >= PUFF) { p.grp.visible = false; return; }
  const u = p.t / PUFF, drag = Math.exp(-3.2 * dt);
  for (const a of [p.motes, p.petals]) {
    const pos = a.pts.geometry.attributes.position.array, petal = a === p.petals;
    for (let i = 0; i < a.n; i++) {
      const j = i * 3;
      a.vel[j] *= drag; a.vel[j + 2] *= drag;
      a.vel[j + 1] = a.vel[j + 1] * drag + (petal ? -1.1 : 0.5) * dt;      // petals drift down, light floats up
      if (petal) { a.vel[j] += Math.sin(p.t * 9 + i) * 0.6 * dt; }        // a little flutter
      pos[j] += a.vel[j] * dt; pos[j + 1] += a.vel[j + 1] * dt; pos[j + 2] += a.vel[j + 2] * dt;
    }
    a.pts.geometry.attributes.position.needsUpdate = true;
    a.pts.material.opacity = petal ? Math.min(1, (1 - u) * 1.8) : (1 - u) * (1 - u);
  }
  const s = p.kind === 'out' ? 1 - 0.3 * u : 0.8 + 0.5 * u; p.grp.scale.setScalar(s);
}

// ---- sound, made in code --------------------------------------------------------------------------------------------------------
let noiseBuf = null;
function sound(kind) {
  const o = audio.sfxOut ? audio.sfxOut() : null; if (!o) return;
  const { ac, out } = o, t = ac.currentTime;
  try {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4 | 0, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const pop = kind === 'pop';
    // a soft breath of air through a falling (poof) or rising (pop) band
    const n = ac.createBufferSource(); n.buffer = noiseBuf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(pop ? 700 : 1900, t); bp.frequency.exponentialRampToValueAtTime(pop ? 2400 : 320, t + (pop ? 0.16 : 0.26));
    const gn = ac.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(pop ? 0.22 : 0.34, t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + (pop ? 0.2 : 0.32));
    n.connect(bp); bp.connect(gn); gn.connect(out); n.start(t); n.stop(t + 0.36);
    // and a round little tone under it
    const s = ac.createOscillator(); s.type = 'sine';
    s.frequency.setValueAtTime(pop ? 520 : 210, t); s.frequency.exponentialRampToValueAtTime(pop ? 980 : 95, t + (pop ? 0.12 : 0.22));
    const gs = ac.createGain(); gs.gain.setValueAtTime(0.0001, t); gs.gain.exponentialRampToValueAtTime(pop ? 0.16 : 0.22, t + 0.015); gs.gain.exponentialRampToValueAtTime(0.0001, t + (pop ? 0.16 : 0.26));
    s.connect(gs); gs.connect(out); s.start(t); s.stop(t + 0.3);
  } catch (err) { console.warn('[travel] sound', err); }
}

// ---- own small loop, only while something is moving --------------------------------------------------------------------------------
function loop() {
  if (raf) return;
  last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try { if (job) stepJob(dt); } catch (err) { console.warn('[travel]', err); if (job) { setScale(job.model, job.s0); job = null; } }
    let live = !!job;
    for (const p of puffs) if (p.t < PUFF) { stepPuff(p, dt); live = true; }
    raf = live ? requestAnimationFrame(tick) : 0;
  };
  raf = requestAnimationFrame(tick);
}

export function init(ctx) {
  scene = ctx.scene; camera = ctx.camera;
  G.sys.travel = { whyNot, pick, pickAt, puff, get busy() { return !!job; } };
  return G.sys.travel;
}
