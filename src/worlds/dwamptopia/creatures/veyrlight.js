// src/anime/veyrlight.js: the spectacle of Veyrhowl. beasts/wolf.js moves the animal and veyrhowl.js makes it an enemy; this file only shows.
// It has been running ahead of the dawn since the beginning. While it weakens the dawn climbs over the horizon behind it, its last howl
// tries to hold it down, and when it falls the sun is up. Nothing here changes a blow: each player's game draws it from what it sees.
import { G, heightAt } from '../../../core.js';
import * as epic from '../battles/epic/index.js';
import { THREE } from '../battles/worldboss/clay.js';
import { sap, along, veins, wind, meadow, calm } from '../battles/worldboss/grown.js';

const { sin, cos, min, max, PI, hypot, atan2, random } = Math, FAR = 240, TITLE = 'the wolf before the dawn';
const ease = (k) => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, ground = (x, z) => max(heightAt(x, z), 0);
const TONE = [null, ['#b88cff', '#f4eaff'], ['#ff5a3c', '#ffe3b0'], ['#ffb03a', '#fff6d8']];
const SKY = [null, { sun: '#d8ccff', shade: '#4e4a94', haze: '#9a8ccc', low: '#d6a8d8', high: '#3a3a86', rim: '#d8b8ff', dark: 0.26, thick: 1.3, k: 0.9 }, { sun: '#ffb09a', shade: '#54285e', haze: '#a04a66', low: '#f0685a', high: '#2e1644', rim: '#ff8a5a', dark: 0.38, thick: 1.6, k: 1 }, { sun: '#ffcf8a', shade: '#3e2458', haze: '#a8604e', low: '#ffa04a', high: '#241238', rim: '#ffc05a', dark: 0.42, thick: 1.6, k: 1 }],
  DAWN = { sun: '#fff0c8', shade: '#a890c8', haze: '#ffd8b8', low: '#ffe6a8', high: '#8fb8e8', rim: '#fff0c0', dark: 0, thick: 1, k: 1 };
let W = null;

export function build(scene) {
  if (W) return; const sun = new THREE.Group(); sun.visible = false; scene.add(sun);
  const flat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.fog = false; return m; };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(40, 48), flat('#ffe9a8', 1)), ring = new THREE.Mesh(new THREE.RingGeometry(46, 49, 64), flat('#ffc46a', 0.7)), wide = new THREE.Mesh(new THREE.RingGeometry(60, 61.5, 64), flat('#ff9a6a', 0.45));
  const ray = []; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, w = 0.035 + 0.03 * (i % 3), l = i % 2 ? 150 : 105, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([cos(a - w) * 52, sin(a - w) * 52, 0, cos(a + w) * 52, sin(a + w) * 52, 0, cos(a - w) * l, sin(a - w) * l, 0, cos(a + w) * l, sin(a + w) * l, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); ray.push(along(g, (x, y) => 0.08 + 0.92 * max(0, hypot(x, y) - 52) / (l - 52))); }
  const beam = sap({ through: true, warm: '#ffc46a', hot: '#fff2c8', waves: 1 }); beam.fog = false; const rays = new THREE.Mesh(veins(...ray), beam); rays.position.z = -1; for (const m of [disc, ring, wide, rays]) { m.frustumCulled = false; sun.add(m); }
  const motes = wind(scene, 130, [[], ['#e8d8ff', '#b88cff', '#ffcbe0'], ['#ff8a5a', '#ffd08a', '#ff5a4a'], ['#ffd27a', '#fff0c0', '#ff9a4a']]);
  W = { scene, sun, disc, ring, wide, rays, beam, motes, field: null, up: 0, gust: 0, id: null, s: null, blow: -1, was: 0, t: 0, shown: false, x: 0, z: 0 };
}
const spot = (e) => { const y = ground(e.x, e.z), s = sin(e.yaw), c = cos(e.yaw); return (side, up, fwd) => ({ x: e.x + s * fwd + c * side, y: y + up, z: e.z + c * fwd - s * side }); };

/** Every frame while the animal is there. b: the animal, e: its entry among the enemies. peaceful: a guest that nobody has struck. */
export function live(e, b, dt, peaceful) {
  if (!W || !(dt > 0)) return; if (peaceful) { hide(); return; }
  const p = G.player.pos, d = hypot(p.x - e.x, p.z - e.z), see = d < 70, s = b.s, n = s.name, S = spot(e), stage = b.dead ? 3 : b.low ? 3 : b.enraged ? 2 : 1, tone = TONE[stage], near = (r) => d < r;
  if (W.id !== e) { W.id = e; W.s = null; W.shown = false; W.up = 0; const l = hypot(e.x - p.x, e.z - p.z) || 1; W.x = e.x; W.z = e.z; W.ax = (e.x - p.x) / l; W.az = (e.z - p.z) / l; if (W.field) { W.scene.remove(W.field.mesh); W.field = null; } }
  if (W.s !== s) { W.s = s; W.was = 0; W.done = false; W.once = false; }
  const at = (t) => W.was < t && s.t >= t, hits = (t) => !W.done && t && (W.done = true), land = (x, z, power, r) => epic.impact(x, z, { power, r, color: tone[0], stone: '#7a6f94', dusty: '#d8cfe6' });
  const last = n === 'dawn' && s.t < b.DAWN ? ease(s.t / b.DAWN) : 0;
  if (!b.dead && d < 80) epic.mood(last ? { ...SKY[3], dark: 0.42 + 0.2 * last } : SKY[stage]); else if (b.dead && d < 120) epic.mood(s.t < 2 ? SKY[3] : DAWN);

  // The violet current moves with the shoulders. Use the shared trail pool
  // for the afterimage, and discharge only at a roar or a landing.
  if (see && !b.dead && !epic.calm()) {
    if ((n === 'roar' && at(.75 + (s.back || 0))) || (n === 'pounce' && s.g && !W.done))
      epic.surge(e.x,e.y+3.6,e.z,'#b28aff',5);
    if (b.speed > 9 && epic.rich() >= .65) {
      const side = cos(e.yaw), front = sin(e.yaw), h = e.y + b.air + 2.9;
      for (let sign = -1; sign <= 1; sign += 2) {
        const x = e.x + side*sign, z = e.z - front*sign;
        epic.trail('veyr-mane'+sign,x,h,z,x-.22*sign*side,h+.52,z+.22*sign*front,
          {color:stage===1 ? '#b998ff' : tone[0], life:.16, k:.6});
      }
    }
  }
  // ---- it arrives, it changes, it falls
  if (n === 'roar') {
    const go = 0.75 + (s.back || 0);
    if (W.was === 0 && see) epic.shot(W.shown ? { from: S(6.5, 1.2, 8), to: S(9, 2, 12), look: S(0, 3, 0), lookTo: S(0, 5, 0), dur: 2.1 } : { from: S(-5, 0.9, 9), to: S(-8, 1.6, 14), look: S(0, 3, 0), lookTo: S(0, 6, -6), dur: 2.6 });
    if (at(go)) { land(e.x, e.z, 1.2, 24); epic.flash(tone[1], 0.6); epic.embers(e.x, e.z, { r: 11, n: 36, color: tone[0], h: 3 }); W.gust = 18; if (!W.shown && see) epic.card(e.name, TITLE, { color: tone[1], dur: 3 }); W.shown = true; }
  } else if (n === 'dead') {
    if (W.was === 0 && see) epic.shot({ from: S(10, 1.6, 8), to: S(13, 3.4, 13), look: S(0, 2.6, 0), lookTo: S(0, 4.5, 0), dur: 5.4 });
    if (at(0.45)) W.gust = 10; if (at(2)) { epic.flash('#ffe9b0', 0.7); epic.ring(e.x, e.z, { r: 26, dur: 1.6, color: '#ffe0a0' }); epic.embers(e.x, e.z, { r: 7, n: 46, color: '#ffe0a0', h: 3, rise: 4 }); W.gust = 16; if (!W.field) { W.field = meadow(W.scene, { x: e.x, z: e.z }, 20, 260, ground, ['#ffe6b0', '#ffd1e3', '#e8dcff', '#fff6dc']); W.field.u.at.value.set(e.x, 0, e.z); } W.open = 0; }
  }
  // ---- its blows: a glow while it gathers, an impact where they land
  const wait = b.lands >= 0 && n !== 'dead' ? b.lands - s.t : 9, k = wait > 0 && wait < 0.9 ? 1 - wait / 0.9 : 0;
  if (n !== 'dawn' && k > 0.05 && see) { const f = n === 'whip' ? -3.6 : n === 'pounce' ? 0.4 : 2.9; epic.glow('veyrhowl', e.x + sin(e.yaw) * f, e.y + (n === 'rake' ? 1.3 : n === 'pounce' ? 3 : 3.6), e.z + cos(e.yaw) * f, k * 0.8, { color: tone[0], r: 2.1 }); }
  if (n === 'rake' && hits(s.f)) { const x = e.x + sin(e.yaw) * 3.4, z = e.z + cos(e.yaw) * 3.4; land(x, z, 0.6, 6); if (near(9)) epic.hold(0.3); }
  else if (n === 'whip' && hits(s.f)) { epic.ring(e.x, e.z, { r: 9, dur: 0.45, color: tone[0] }); epic.dust(e.x, e.z, { r: 5, power: 0.9, n: 16, color: '#d8cfe6' }); epic.kick(near(16) ? 0.4 : 0.1); W.gust = 7; }
  else if (n === 'pounce' && hits(s.g)) { land(e.x, e.z, 1, 11); if (near(14)) epic.hold(0.5); W.gust = 9; }
  else if ((n === 'bite' || n === 'weave') && hits(s.hit)) { epic.sparks(p.x, p.y + 1.2, p.z, { n: 22, power: 1.2, color: tone[0] }); epic.kick(0.5); }
  else if (n === 'howl' && s.t > 0.9 && !W.once) { W.once = true; epic.ring(e.x, e.z, { r: 18, dur: 0.9, color: tone[0] }); epic.kick(near(30) ? 0.3 : 0); W.gust = 8; }
  else if (n === 'dawn') {
    if (last > 0.05 && see) epic.glow('veyrhowl', e.x + sin(e.yaw) * 1.2, e.y + 7.2, e.z + cos(e.yaw) * 1.2, last, { color: '#ffc46a', r: 6 });
    if (hits(s.f)) { land(e.x, e.z, 1.5, 26); epic.flash('#fff0c0', 0.9); if (near(40)) epic.hold(1.3); for (let i = 0; i < 5; i++) epic.cracks(e.x + sin(i * 1.26) * 9, e.z + cos(i * 1.26) * 9, { r: 5, dur: 8, color: '#ffb03a', wait: 0.08 }); W.gust = 26; }
  } else if (n === 'topple' && !W.once) { W.once = true; land(e.x, e.z, 0.8, 9); }
  if (b.speed > 9 && see && (W.puff = (W.puff || 0) - dt) <= 0) { W.puff = 0.07; epic.dust(e.x - sin(e.yaw) * 2, e.z - cos(e.yaw) * 2, { r: 1.2, power: 0.5, n: 4, color: '#d8cfe6' }); if (stage > 1) epic.sparks(e.x, e.y + 0.3, e.z, { n: 3, power: 0.6, color: tone[0] }); }
  if (stage === 3 && !b.dead && see && random() < dt * 6) epic.embers(e.x, e.z, { r: 18, n: 2, color: tone[0], h: 1 });

  // ---- the dawn behind it: a thread of light, a quarter, a half; its last howl pushes it down; at the end it is free
  const goal = b.dead ? (s.t > 1.6 ? 1 : 0.42) : last ? 0.42 - 0.3 * last : [0, 0.1, 0.27, 0.42][stage]; W.up += (goal - W.up) * min(1, dt * (b.dead ? 0.9 : 0.8)); W.t += dt;
  W.sun.visible = d < 120; const sx = W.x + W.ax * FAR, sz = W.z + W.az * FAR; W.sun.position.set(sx, ground(W.x, W.z) - 42 + 100 * W.up, sz); W.sun.rotation.y = atan2(-W.ax, -W.az); W.rays.rotation.z = W.t * 0.03; W.ring.scale.setScalar(1 + 0.02 * sin(W.t * 1.4)); W.wide.scale.setScalar(1 + 0.03 * sin(W.t * 1.1 + 1));
  const lit = min(1, W.up * 3.2) * (b.dead ? 1 - ease((s.t - 8.5) / 2) : 1); W.disc.material.opacity = lit; W.disc.material.color.set(b.dead && s.t > 2 ? '#fff4cc' : stage === 1 ? '#e6b8f0' : '#ffb45a'); W.ring.material.opacity = 0.7 * lit; W.wide.material.opacity = 0.45 * lit;
  { const u = W.beam.userData.u; u.t.value += dt * 0.12; u.power.value = lit * (b.dead ? 0.8 : 0.32) * (calm() ? 0.7 : 1); u.warm.value.set(stage === 1 ? '#c89aff' : '#ffc46a'); }
  // sparks of its mane on the wind, and the first flowers of the day
  W.gust *= Math.exp(-1.2 * dt); const w = W.motes.u; w.at.value.set(e.x, ground(e.x, e.z), e.z); w.high.value = 8; w.wide.value = 6; w.storm.value += ((stage === 3 && !b.dead ? 0.8 : 0) - w.storm.value) * min(1, dt); w.burst.value += (W.gust - w.burst.value) * min(1, dt * 9); w.much.value += ((d > 120 ? 0 : b.dead ? 1 - ease((s.t - 7) / 3) : 0.3 + 0.2 * stage) - w.much.value) * min(1, dt * 2.5); W.motes.update(dt, stage);
  if (W.field) { W.open += dt; W.field.u.front.value = W.open * 7; W.field.u.fade.value = ease((s.t - 9) / 1.8); W.field.update(dt); }
  W.was = max(1e-4, s.t);
}
export function hide() { if (!W || !W.id && !W.sun.visible) return; W.sun.visible = false; W.id = null; W.motes.u.much.value = 0; W.motes.update(0.01, 1); if (W.field) { W.scene.remove(W.field.mesh); W.field.mesh.geometry.dispose(); W.field.mesh.material.dispose(); W.field = null; } }
