// =============================================================================
// World: chapel/index.js
// What lives in the Church of the Kept Light: the colours of the windows on the floor, the bell and its ringing, and Matt Ryan's word for whoever
// comes in (CHAPEL.md). The house itself is chapel/model.js, he himself chapel/matt.js (his days) and anime/folk/looks-chapel.js (his body).
//   init({ scene }) once · update(dt) every frame, after everybody moved
// The bell follows the shared clock, so everybody hears it at the same moment and nothing is sent.
// =============================================================================
import * as THREE from 'three';
import { G, heightAt, angleDelta } from '../../../../core.js';
import { soundAt, note } from '../../../../audio/sounds/index.js';
import { timeAt } from '../../../../characters/look/palette.js';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { MOVES } from '../../../../mechanics/gestures/moves.js';
import { play as gesture, playing, stop as rest } from '../../../../mechanics/gestures/engine.js';
import { setJob } from '../../../../mechanics/gestures/jobs.js';
import { secondsBetween, DAY_SECONDS } from '../../../../rendering/daylight/clock.js';
import { CHAPEL, NAVE, TOWER, RINGS, ROPE, inside, strokesBy, strokeAt, at, turn } from './plan.js';
import { LOOK } from './matt.js';
import { floorLight, lightPanes } from './glass.js';

const SEE = 70, HEAR = 120, ID = 'matt_ryan', SKY = { clear: 1, mist: 0.35, rain: 0.16, snow: 0.3, storm: 0.06, ashfall: 0.25 };
let root = null, rope = null, pull = 0, face = null, bell = null, clapper = null, light = null, slow = 0, swing = 0, sw = 0, rang = { h: -1, n: 0 }, was = false, metAt = -1e9, sky = 1, clear = 1;
const sun = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

function build(scene) {
  root = new THREE.Group(); root.name = 'chapel'; root.position.set(CHAPEL.x, CHAPEL.y, CHAPEL.z); root.rotation.y = CHAPEL.yaw; scene.add(root);
  light = floorLight(); const f = new THREE.Mesh(new THREE.PlaneGeometry(NAVE.W - 0.4, NAVE.D - 0.4 - 2.7).rotateX(-Math.PI / 2).translate(0, NAVE.FLOOR + 0.024, 1.35), light.mat); f.renderOrder = 3; f.userData.noOutline = true; root.add(f);
  const brass = pairMat('prop', ['#e2ae55', '#9c6a4c'], {}), pts = [[0.02, 0.62], [0.14, 0.62], [0.26, 0.54], [0.31, 0.38], [0.35, 0.14], [0.42, -0.06], [0.54, -0.2], [0.56, -0.27], [0.5, -0.27], [0.36, -0.1], [0.3, 0.1]];
  bell = new THREE.Group(); bell.position.set(TOWER.x, TOWER.TOP + TOWER.OPEN - 0.36, TOWER.z); const b = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 20), brass); b.material.side = THREE.DoubleSide; b.position.y = -0.72; b.scale.setScalar(1.25); bell.add(b);
  clapper = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), pairMat('prop', ['#6d6478', '#453a58'], {})); clapper.position.y = -1.04; bell.add(clapper); root.add(bell); b.castShadow = true;
  rope = new THREE.Group(); rope.position.set(ROPE.x, 0, ROPE.z); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.4, 6), pairMat('prop', ['#e6cfa0', '#a98a70'], {})); cord.position.y = 3.3; rope.add(cord);
  [['#eeb044', '#b87a4a'], ['#d8624a', '#96405a'], ['#f8ecd4', '#c4aeb4'], ['#d8624a', '#96405a'], ['#eeb044', '#b87a4a']].forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 9), pairMat('prop', c, {})); m.position.y = 1.62 - i * 0.13; rope.add(m); }); root.add(rope);
}
/** One stroke in G, the key of the village song: hum, note, fifth, octave, a faint high fifth. No minor third, which real bells have: it rubs against the song. */
export const stroke = (s) => {
  s.end = 5.2;
  for (const [f, v, len] of [[98, 0.07, 5], [195.8, 0.07, 5], [196.2, 0.06, 4.6], [293.7, 0.045, 3.2], [392, 0.045, 2.6], [587.3, 0.015, 1.5]]) { const o = s.ac.createOscillator(), e = s.ac.createGain(); o.frequency.value = f; e.gain.setValueAtTime(0, s.t); e.gain.linearRampToValueAtTime(v, s.t + 0.005); e.gain.exponentialRampToValueAtTime(0.0003, s.t + len); o.connect(e); e.connect(s.g); o.start(s.t); o.stop(s.t + len + 0.05); }
};
const LOUD = 0.4;                                                   // measured in the game: at 0.25 it was lost in the music before the village square
/** The bell keeps quiet in a talk, a menu or a fight; whoever misses a stroke misses it. */
const mayRing = () => G.mode === 'play' && !(G.boss && G.boss.active) && !(G.combat && G.combat.inCombat);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Both hands on the rope: up with it, down with it. pull 0..1 comes from the clock, so his arms, the rope and the sound agree. */
MOVES.bellrope = { id: 'bellrope', name: 'Ring the bell', props: [], in: 0.5, out: 0.5,
  body(c) { c.bend('spine', 0.05 + 0.13 * pull, 0, 0); c.bend('head', -0.16 + 0.2 * pull, 0, 0.05); c.F.happy = 0.55; },
  hands(c) { const y = 0.24 - 0.33 * pull; c.hand('R', c.at('chest', -0.035, y, 0.27), [0.45, 0.35, 0.8], [0.8, 0, -0.5], 1.1); c.hand('L', c.at('chest', 0.035, y - 0.11, 0.27), [-0.45, 0.35, 0.8], [-0.8, 0, -0.5], 1.1); } };
/** He is at the rope from a few seconds before the hour until the last stroke has gone. */
function hands(s, n, dt) {
  const m = him(), hum = m && m.humanoid; pull = 0; for (let k = 0; k <= n; k++) { const x = s - strokeAt(k, n); pull = Math.max(pull, (k < n ? 1 : 0.7) * smooth(-0.8, 0, x) * (1 - smooth(0.15, 1.3, x))); }
  if (!hum || !hum.skin) return; const [x, z] = at(ROPE.x, ROPE.z), there = m.visible && !m.down && Math.hypot(m.x - x, m.z - z) < 0.7 && !(G.dialogue && G.dialogue.active), now = playing(hum), on = there && s > -4 && s < strokeAt(n, n) + 1.6;
  if (on) {                                                                                              // he looks at the rope, not at whoever came in
    if (face === null) face = m.yaw; face += angleDelta(face, turn(LOOK)) * Math.min(1, dt * 5); m.yaw = face; m._turnV = 0; m._turning = false; hum.root.rotation.y = face;
  } else face = null;
  if (on) { if (m._hands) { m._hands.on = 3; m._hands.wait = 3; } if (now !== 'bellrope') gesture(hum, 'bellrope', { quiet: true }); } else if (now === 'bellrope') rest(hum);
}
function ring(dt, d) {
  const h = G.time.hours; let at7 = RINGS[0], sec = 1e9;
  for (const q of RINGS) { let s = secondsBetween(q[0], h); if (s > DAY_SECONDS / 2) s -= DAY_SECONDS; if (Math.abs(s) < Math.abs(sec)) { sec = s; at7 = q; } }
  if (d < 45) hands(sec, at7[1], dt); if (rope) rope.position.y = -0.33 * pull;
  for (const [hour, n] of RINGS) {
    const s = secondsBetween(hour, h); if (s > 40) { if (rang.h === hour) rang = { h: -1, n: 0 }; continue; }
    const k = strokesBy(s, n); if (rang.h !== hour) rang = { h: hour, n: s < 1.5 ? 0 : k };              // somebody who arrives in the middle hears only what is left
    if (k > rang.n + 1) rang.n = k;                                                                         // the clock jumped (sleep, travel): never late
    if (k > rang.n) { const extra = k > n; rang.n = k; sw = extra ? 0.16 : 0.34; swing = 0; if (mayRing()) { const [x, z] = at(TOWER.x, TOWER.z); soundAt(stroke, { x, z, vol: LOUD * (extra ? 0.6 : 1), reach: HEAR }); } if (extra) sorry(d); }
  }
  swing += dt; sw *= Math.exp(-dt * 0.32); const a = Math.sin(swing * 2.5) * sw; if (bell) { bell.rotation.x = a; clapper.position.z = Math.sin(swing * 2.5 - 0.7) * sw * 1.1; }
}
const him = () => G.npcs.find((n) => n.id === ID);
function speak(text, t = 4) { const n = him(); if (!n || !n.visible || n.down || !n._bark || n.bark || G.mode !== 'play' || (G.combat && G.combat.inCombat)) return false; n._bark.text = text; n._bark.t = t; n.bark = n._bark; n._barkCd = Math.max(n._barkCd || 0, 9); return true; }
/** The one pull too many: he never can help it. */
const SORRY = ['One more, for luck.', 'That last one was for the bell. It likes it.', 'Was that seven? It felt like six.', 'And one for whoever lost count. Me.'];
function sorry(d) { if (d < 22) setTimeout(() => speak(SORRY[(G.time.day | 0) % SORRY.length], 4), 900); }
const HI = [['Come in, come in. The door is only for the wind.', 'Sit anywhere. The third bench creaks, but it means well.', 'You found us. Get warm first, talk later.', 'Oh good, somebody. I was explaining things to a candle.'], ['Still out so late? The dwamp is on. It is always on.', 'Come out of the dark. There is room on every bench.'], ['Good morning. Mind the colours on the floor, they are fresh.', 'Up early! The big window is best at this hour. Look down.'], ['In you come, you are dripping. Good. The floor likes it.']];
function greet(p, now) {
  const here = inside(p.x, p.z) && p.y < CHAPEL.y + 3; if (here && !was && now - metAt > 90) { const n = him(); if (n && inside(n.x, n.z, 2) && Math.hypot(n.x - p.x, n.z - p.z) < 16) { const h = G.time.hours, wet = /rain|storm|snow/.test(G.env.weather), l = HI[wet ? 3 : h > 20 || h < 5 ? 1 : h < 10 ? 2 : 0]; if (speak(l[(Math.random() * l.length) | 0], 4.2)) { metAt = now; n._waveT = 1.6; if (n.humanoid) { n._anim = 'wave'; n.humanoid.setAnim('wave', { once: true }); } } else return; } }
  was = here;
}

// A short two-part hum in G. Play one syllable at a time, so dialogue interrupts the phrase.
const choir = [
  ['dave', [98, 123.47, 130.81, 146.83, 123.47, 98]],
  ['julie', [392, 493.88, 523.25, 440, 392, 293.66]],
];
let beat = 0, wait = 1;
function rehearse(dt) {
  const h = G.time.hours;
  if (!mayRing() || G.dialogue?.active || !(h >= 7.8 && h < 12 || h >= 13.7 && h < 18.65 || h >= 19.9 && h < 21.8)) {
    beat = 0; wait = 1; return;
  }
  if ((wait -= dt) > 0) return;
  for (const [id, melody] of choir) {
    const singer = G.npcs.find(n => n.id === id);
    if (!singer?.visible || singer.down || !inside(singer.x, singer.z)) continue;
    const hz = melody[beat], len = beat === 5 ? 1.65 : 0.84;
    soundAt(s => {
      note(s, 'triangle', [hz * 0.99, hz, hz], 0, len, 0.13, { cut: 1200, rise: 0.11, wob: 0.004, rate: 5 });
      note(s, 'sine', [2 * hz], 0, len, 0.04, { rise: 0.12 });
    }, { x: singer.x, z: singer.z, reach: 15, vol: 0.5 });
  }
  beat = (beat + 1) % 6;
  wait = beat ? 0.66 : 32;
}

export function init({ scene }) { build(scene); setJob(ID, { work: ['lantern', 'think', 'sweep', 'letter'], talk: ['think', 'bow', 'laugh'] }); }
export function update(dt) {
  if (!root) return; const p = G.player.pos, d = Math.hypot(p.x - CHAPEL.x, p.z - CHAPEL.z), c = G.mode === 'title' ? 0 : d;
  root.visible = c < 400; ring(dt, d);
  sky += ((SKY[G.env.weather] ?? 0.4) - sky) * Math.min(1, dt * 0.5);
  if ((slow -= dt) <= 0) { slow = 0.2; const t = timeAt(G.time.hours); const night = G.env.night || 0; clear = 1 - 0.9 * night; sun.fromArray(t.sunDir).applyAxisAngle(UP, -CHAPEL.yaw); light.light(sun, d < SEE ? 0.62 * t.swap * clear * sky : 0, 0.05 + 0.3 * t.window); lightPanes((1 - 0.88 * night) * (0.35 + 0.65 * sky), t.window); }
  const under = inside(p.x, p.z, -0.1) && p.y < CHAPEL.y + 3.5; if (under) G.env.indoors = true;            // no rain round somebody who stands under its roof
  const m = him(); if (m) m.def.rainHat = inside(m.x, m.z);                                              // and no umbrella for him in there (gestures/)
  if (d < 18) rehearse(dt); else { beat = 0; wait = 1; }
  if (G.mode === 'play') greet(p, G.time.now);
}
/** For the checks. */
export const debug = () => ({ rang, sw, sky, sun: sun.toArray(), floor: at(0, 0), ground: heightAt(CHAPEL.x, CHAPEL.z) });
