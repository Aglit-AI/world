// =============================================================================
// World: sounds/index.js
// Sounds of the living world, all made in code (WebAudio) into the shared effects bus:
//   - voices for the eight first monsters (src/worlds/dwamptopia/creatures/monsters/kinds.js); the heights and lowlands monsters and the animals have their own files
//   - places heard as you walk by: the forge, the stew pot, the well, the star altar, the windmill, the Mirror Lake and the sea
//   - a second layer under each footstep: wood on boards and indoors, a splash on wet ground, grit after a run on stone
// It only reads the game's state and listens to its events. barks.js starts it together with the voices.
// =============================================================================
import { G, on, clamp, surfaceAt } from '../../core.js';
import { initDrama } from './drama.js';

let getOut = () => null, buf = null, live = 0;
const MAX = 14;                                                    // sounds at once, so a crowd of monsters stays readable
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

// --- the two building blocks: a note and a breath of filtered noise ---------------------------------------------------
function noise(ac) {
  if (buf && buf.sampleRate === ac.sampleRate) return buf;
  buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
function shape(s, node, at, len, vol, rise) {
  const e = s.ac.createGain(), t = s.t + at;
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + rise); e.gain.setValueAtTime(vol, t + Math.max(rise, len * 0.45)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  node.connect(e); e.connect(s.g); s.end = Math.max(s.end, at + len);
}
/** A note. hz: the pitches it glides through, evenly spaced. wob: vibrato depth (part of the pitch), rate in hertz. cut: low-pass. */
function note(s, type, hz, at, len, vol, { cut = 0, wob = 0, rate = 6, rise = Math.min(0.05, len * 0.25) } = {}) {
  const o = s.ac.createOscillator(), t = s.t + at; o.type = type;
  o.frequency.setValueAtTime(hz[0] * s.p, t); for (let i = 1; i < hz.length; i++) o.frequency.exponentialRampToValueAtTime(hz[i] * s.p, t + len * i / (hz.length - 1));
  if (wob) { const l = s.ac.createOscillator(), d = s.ac.createGain(); l.frequency.value = rate; d.gain.value = hz[0] * s.p * wob; l.connect(d); d.connect(o.frequency); l.start(t); l.stop(t + len + 0.03); }
  let out = o; if (cut) { const f = s.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); out = f; }
  shape(s, out, at, len, vol, rise); o.start(t); o.stop(t + len + 0.03);
}
/** Breath, steam, splash or gravel: noise through a filter that moves from f0 to f1. */
function air(s, f0, f1, at, len, vol, { q = 1, type = 'bandpass', rise = Math.min(0.03, len * 0.2) } = {}) {
  const n = s.ac.createBufferSource(), f = s.ac.createBiquadFilter(), t = s.t + at; n.buffer = noise(s.ac); n.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  n.connect(f); shape(s, f, at, len, vol, rise); n.start(t, Math.random() * 0.9); n.stop(t + len + 0.03);
}
const thud = (s, at, v, p = 1) => { note(s, 'sine', [130 * p, 42], at, 0.28, v, { rise: 0.004 }); air(s, 480, 120, at, 0.2, v * 0.5, { type: 'lowpass', rise: 0.004 }); };
const bell = (s, f, at, v, len = 1.1) => { for (const [r, a] of [[1, 1], [2.01, 0.4], [2.76, 0.28], [5.4, 0.1]]) note(s, 'sine', [f * r, f * r * 0.998], at, len / Math.sqrt(r), v * a, { rise: 0.003 }); };
const drip = (s, at, v, f = 900) => note(s, 'sine', [f, f * 1.7], at, 0.07, v, { rise: 0.004 });

// --- monsters: call (idle or noticing you), tell (winding up), blow, hurt, fall --------------------------------------------
const VOICE = {
  thistlehop: {                                                    // a squeaky, proud little hopper
    call: (s) => { note(s, 'triangle', [720, 980], 0, 0.09, 0.2); note(s, 'triangle', [860, 1180, 1040], 0.13, 0.13, 0.2); },
    tell: (s) => { for (let i = 0; i < 5; i++) note(s, 'triangle', [620 + i * 90, 760 + i * 110], i * 0.07, 0.07, 0.16); },
    blow: (s) => { note(s, 'triangle', [1250, 700], 0, 0.14, 0.24); air(s, 3200, 1400, 0, 0.12, 0.18); },
    hurt: (s) => note(s, 'triangle', [1150, 640], 0, 0.13, 0.28), fall: (s) => { note(s, 'triangle', [1080, 1250, 420], 0, 0.55, 0.24, { wob: 0.05, rate: 11 }); air(s, 2600, 900, 0.35, 0.35, 0.14); },
  },
  haybellow: {                                                     // a slow meadow giant with a bellflower at its heart
    call: (s) => { note(s, 'sawtooth', [98, 131, 104], 0, 1.1, 0.34, { cut: 520, wob: 0.015, rate: 5 }); bell(s, 587, 0.5, 0.07); },
    tell: (s) => { note(s, 'sawtooth', [82, 124], 0, 0.8, 0.32, { cut: 600, wob: 0.03, rate: 9 }); air(s, 500, 1100, 0.1, 0.6, 0.14); },
    blow: (s) => { note(s, 'sawtooth', [165, 92], 0, 0.45, 0.4, { cut: 900 }); thud(s, 0.02, 0.6, 0.8); },
    hurt: (s) => { note(s, 'sawtooth', [150, 105], 0, 0.24, 0.32, { cut: 700 }); bell(s, 784, 0, 0.05, 0.5); }, fall: (s) => { note(s, 'sawtooth', [139, 110, 55], 0, 1.7, 0.36, { cut: 480, wob: 0.02, rate: 4 }); thud(s, 1.2, 0.7, 0.7); bell(s, 440, 1.3, 0.1, 1.6); },
  },
  conebrisk: {                                                     // dry scales and a quick chirrup
    call: (s) => { for (let i = 0; i < 4; i++) air(s, 3400, 2400, i * 0.045, 0.03, 0.3, { q: 4 }); note(s, 'square', [900, 1250, 1000], 0.2, 0.12, 0.06, { cut: 2600 }); },
    tell: (s) => { for (let i = 0; i < 11; i++) air(s, 2400 + i * 160, 2000 + i * 160, i * 0.05 - i * i * 0.0015, 0.03, 0.26, { q: 4 }); },
    blow: (s) => { air(s, 4200, 1300, 0, 0.16, 0.34); note(s, 'square', [1300, 760], 0, 0.1, 0.07, { cut: 2600 }); },
    hurt: (s) => { note(s, 'square', [1180, 820], 0, 0.09, 0.1, { cut: 2600 }); air(s, 3000, 2200, 0.02, 0.05, 0.3, { q: 3 }); }, fall: (s) => { note(s, 'square', [1000, 1200, 380], 0, 0.5, 0.09, { cut: 2200, wob: 0.05, rate: 14 }); for (let i = 0; i < 8; i++) air(s, 3200 - i * 200, 2000, 0.2 + i * 0.05 + i * i * 0.006, 0.03, 0.24, { q: 4 }); },
  },
  cragwhistle: {                                                   // the wind through a flute of stone
    call: (s) => { [0, 7, 12].forEach((n, i) => note(s, 'sine', [440 * 2 ** (n / 12)], i * 0.2, 0.34, 0.2, { wob: 0.01, rate: 5 })); air(s, 1500, 1900, 0, 0.8, 0.06, { q: 3 }); },
    tell: (s) => { note(s, 'sine', [392, 880], 0, 0.8, 0.24, { wob: 0.02, rate: 7 }); air(s, 700, 2600, 0, 0.8, 0.2, { q: 2 }); },
    blow: (s) => { note(s, 'triangle', [1050, 420], 0, 0.36, 0.3); air(s, 2800, 500, 0, 0.42, 0.4); },
    hurt: (s) => { note(s, 'triangle', [990, 660], 0, 0.18, 0.28); air(s, 2200, 1200, 0, 0.1, 0.14); }, fall: (s) => { [12, 8, 5, 0].forEach((n, i) => note(s, 'sine', [440 * 2 ** (n / 12), 430 * 2 ** (n / 12)], i * 0.26, 0.42, 0.22, { wob: 0.02 })); thud(s, 1.15, 0.6, 0.8); },
  },
  wickfrog: {                                                      // a pulsing croak round a warm little hum
    call: (s) => { for (let i = 0; i < 6; i++) note(s, 'sawtooth', [150, 185], i * 0.045, 0.04, 0.26, { cut: 900 }); note(s, 'sine', [392], 0.1, 0.5, 0.05); },
    tell: (s) => { note(s, 'sine', [260, 520], 0, 0.6, 0.18, { wob: 0.05, rate: 12 }); for (let i = 0; i < 4; i++) note(s, 'sawtooth', [130 + i * 20, 170 + i * 20], i * 0.13, 0.05, 0.22, { cut: 900 }); },
    blow: (s) => { note(s, 'sine', [220, 760], 0, 0.1, 0.36); air(s, 1500, 600, 0.03, 0.14, 0.24); },
    hurt: (s) => note(s, 'sawtooth', [290, 170], 0, 0.14, 0.26, { cut: 1200 }), fall: (s) => { for (let i = 0; i < 7; i++) note(s, 'sawtooth', [190 - i * 14, 150 - i * 10], i * 0.06 + i * i * 0.006, 0.05, 0.24, { cut: 900 }); note(s, 'sine', [520, 180], 0.2, 0.7, 0.12); },
  },
  mossmantle: {                                                    // old wood, deep water
    call: (s) => { note(s, 'sawtooth', [58, 72, 50], 0, 1.5, 0.4, { cut: 340, wob: 0.03, rate: 4 }); drip(s, 0.5, 0.14); drip(s, 0.95, 0.12, 1150); },
    tell: (s) => { note(s, 'sawtooth', [48, 88], 0, 1, 0.4, { cut: 420, wob: 0.06, rate: 11 }); air(s, 260, 700, 0, 0.9, 0.2, { type: 'lowpass' }); },
    blow: (s) => { thud(s, 0, 0.85, 0.7); air(s, 1600, 350, 0.02, 0.5, 0.36, { q: 0.7 }); note(s, 'sawtooth', [104, 52], 0, 0.5, 0.34, { cut: 500 }); },
    hurt: (s) => { note(s, 'sawtooth', [116, 74], 0, 0.28, 0.36, { cut: 480 }); air(s, 900, 400, 0, 0.12, 0.22); }, fall: (s) => { note(s, 'sawtooth', [92, 66, 34], 0, 2, 0.4, { cut: 360, wob: 0.04, rate: 5 }); thud(s, 1.4, 0.8, 0.6); for (let i = 0; i < 5; i++) drip(s, 1.5 + i * 0.13, 0.12, 700 + i * 130); },
  },
  cinderpip: {                                                     // a kettle that is nearly boiling
    call: (s) => { for (let i = 0; i < 3; i++) air(s, 3800, 3000, i * 0.13, 0.08, 0.2, { q: 1.5 }); note(s, 'sine', [1300, 1500], 0.36, 0.14, 0.1); },
    tell: (s) => { air(s, 2600, 5200, 0, 0.75, 0.22, { q: 1.5 }); note(s, 'sine', [900, 1900], 0.15, 0.6, 0.14, { wob: 0.015, rate: 16 }); },
    blow: (s) => { note(s, 'sine', [2050, 1500], 0, 0.3, 0.18, { wob: 0.02, rate: 18 }); air(s, 5200, 1200, 0, 0.32, 0.36); },
    hurt: (s) => { note(s, 'triangle', [1500, 900], 0, 0.1, 0.24); air(s, 4200, 2600, 0, 0.08, 0.2); }, fall: (s) => { note(s, 'sine', [1900, 1400, 380], 0, 0.8, 0.16, { wob: 0.03, rate: 13 }); air(s, 5000, 700, 0.1, 0.9, 0.24); note(s, 'triangle', [1900, 1850], 0.85, 0.18, 0.14, { rise: 0.003 }); },
  },
  kilnhorn: {                                                      // a ram with a furnace in its chest
    call: (s) => { note(s, 'sawtooth', [139, 165, 123], 0, 0.8, 0.34, { cut: 800, wob: 0.06, rate: 13 }); air(s, 320, 200, 0, 0.9, 0.2, { type: 'lowpass' }); },
    tell: (s) => { air(s, 900, 500, 0, 0.16, 0.42); air(s, 900, 500, 0.28, 0.16, 0.42); note(s, 'sawtooth', [62, 98], 0.1, 0.8, 0.32, { cut: 420, wob: 0.05, rate: 15 }); },
    blow: (s) => { note(s, 'sawtooth', [220, 110], 0, 0.4, 0.38, { cut: 1100, wob: 0.05, rate: 17 }); thud(s, 0.02, 0.85, 0.9); air(s, 2600, 400, 0.02, 0.5, 0.32); },
    hurt: (s) => { note(s, 'sawtooth', [196, 139], 0, 0.22, 0.34, { cut: 900, wob: 0.05, rate: 18 }); note(s, 'triangle', [880, 860], 0, 0.16, 0.1, { rise: 0.003 }); }, fall: (s) => { note(s, 'sawtooth', [175, 131, 49], 0, 1.6, 0.36, { cut: 700, wob: 0.06, rate: 9 }); thud(s, 1.1, 0.85, 0.7); air(s, 3600, 300, 1.15, 1, 0.24); },
  },
};
const BIG = new Set(['haybellow', 'cragwhistle', 'mossmantle', 'kilnhorn']), LOUD = { conebrisk: 1.1, cinderpip: 0.75, haybellow: 0.65, mossmantle: 0.6, kilnhorn: 0.6 };   // evened out by measuring

const told = new Set();
/** Play one recipe at a place in the world (or at the hero without x and z). Returns true when it sounded. who: named once in the console when its place is not a number. */
function sound(make, vol, x, z, reach = 45, pitch = 1, who = 'a sound') {
  const o = getOut(); if (!o || live >= MAX) return false;
  let k = vol, pan = 0;
  if (x !== undefined) {
    const p = G.player.pos, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); k *= Math.max(0, 1 - d / reach) ** 1.4; if (k < 0.012) return false;
    const cam = G.three && G.three.camera, m = cam && cam.matrixWorld && cam.matrixWorld.elements; if (m && d > 1) pan = clamp((dx * m[0] + dz * m[2]) / d * 0.7 * Math.min(1, d / 8), -0.7, 0.7);
  }
  if (!Number.isFinite(k) || !Number.isFinite(pan) || !Number.isFinite(pitch)) {      // the fault is where the place comes from: silent here, but not hidden
    if (!told.has(who)) { told.add(who); console.warn('[sounds] ' + who + ' has no real place or volume, so it stays silent', { x, z, vol, pitch, hero: [G.player.pos.x, G.player.pos.z] }); }
    return false;
  }
  const g = o.ac.createGain(); g.gain.value = k; let last = g;
  if (pan && o.ac.createStereoPanner) { last = o.ac.createStereoPanner(); last.pan.value = pan; g.connect(last); }
  last.connect(o.out);
  const s = { ac: o.ac, g, t: o.ac.currentTime + 0.01, p: pitch, end: 0 }; make(s);
  live++; setTimeout(() => { live--; g.disconnect(); last.disconnect(); }, (s.end + 0.15) * 1000);
  return true;
}
/** For other folders: a sound of your own from the building blocks, placed in the world. Example: wood.js. */
export function soundAt(make, { x, z, vol = 0.6, reach = 45, pitch = 1 } = {}) { return sound(make, vol, x, z, reach, pitch); }
export { note, air, thud };
/** A monster's sound: ev is call, tell, blow, hurt or fall. */
export function cry(kind, ev, x, z, pitch = 1) { const v = VOICE[kind]; return !!(v && v[ev]) && sound(v[ev], LOUD[kind] || 0.65, x, z, BIG.has(kind) ? 60 : 40, pitch, 'monster ' + kind); }

// --- watching the monsters: their state says what they do ----------------------------------------------------------------
const seen = new Map();                                            // enemy -> { state, x, z, call, hurt, p }
const last = {};                                                   // kind -> where one was last, for its fall
let bigTold = 0;
function monsters(now) {
  const list = G.enemies || [];
  for (const e of list) {
    const kind = e && e._monster; if (!kind || !VOICE[kind] || e.alive === false) continue;
    let w = seen.get(e);
    if (!w) { w = { state: e.state, call: now + rnd(2, 9), hurt: 0, p: rnd(0.93, 1.08) }; seen.set(e, w); }
    w.x = e.x; w.z = e.z; last[kind] = w;
    if (e.state !== w.state) {
      const was = w.state; w.state = e.state;
      if (e.state === 'windup') { cry(kind, 'tell', e.x, e.z, w.p); w.call = now + rnd(5, 10); }
      else if (e.state === 'active') cry(kind, 'blow', e.x, e.z, w.p);
      else if (e.state === 'chase' && (was === 'idle' || was === 'sleep') && now - bigTold > 0.4) { bigTold = now; cry(kind, 'call', e.x, e.z, w.p * 1.06); w.call = now + rnd(6, 11); }
    } else if (now > w.call && e.state === 'idle') { w.call = now + rnd(7, 16); cry(kind, 'call', e.x, e.z, w.p); }
  }
  for (const e of seen.keys()) if (e.removed || e.alive === false || !list.includes(e)) seen.delete(e);
}

// --- places --------------------------------------------------------------------------------------------------------------
const day = () => !(G.env && G.env.night > 0.5);
const PLACES = [
  { x: -11.2, z: 285.6, reach: 38, vol: 0.4, gap: [5, 11], when: day, make: (s) => { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { bell(s, 1240, i * 0.52, i % 2 ? 0.1 : 0.17, 0.45); air(s, 3600, 1800, i * 0.52, 0.04, 0.2); } } },   // the forge
  { x: -27.4, z: 304.4, reach: 15, vol: 0.4, gap: [0.5, 1.3], make: (s) => { for (let i = 0; i < 3; i++) note(s, 'sine', [rnd(170, 260), rnd(330, 460)], i * rnd(0.09, 0.2), 0.07, 0.24); } },       // the stew pot
  { x: -24, z: 297.4, reach: 12, vol: 0.35, gap: [2, 5], make: (s) => { const f = rnd(620, 900); drip(s, 0, 0.26, f); drip(s, 0.19, 0.1, f); drip(s, 0.38, 0.04, f); } },                               // the well
  { x: 6, z: 322, reach: 20, vol: 0.3, gap: [3, 6], make: (s) => { const f = [587, 698, 880][Math.random() * 3 | 0]; note(s, 'sine', [f], 0, 2.4, 0.1, { rise: 0.9 }); note(s, 'sine', [f * 2.003], 0.5, 1.7, 0.04, { rise: 0.6 }); } },   // the star altar
  { x: 106, z: 180, reach: 42, vol: 0.4, gap: [2.6, 3.4], make: (s) => { note(s, 'sawtooth', [84, 108, 92], 0, 0.5, 0.1, { cut: 700, wob: 0.09, rate: 21 }); air(s, 260, 520, 0.4, 1.5, 0.3, { rise: 0.6 }); } },   // the windmill
];
const LAKE = { x: -165, z: 205, r: 34 };
const nextAt = PLACES.map(() => 0); let lakeAt = 0, seaAt = 0;
function places(now) {
  const p = G.player.pos;
  PLACES.forEach((q, i) => { if (now < nextAt[i] || Math.hypot(q.x - p.x, q.z - p.z) > q.reach) return; nextAt[i] = now + rnd(q.gap[0], q.gap[1]); if (!q.when || q.when()) sound(q.make, q.vol, q.x, q.z, q.reach, rnd(0.97, 1.03)); });
  const lake = Math.hypot(LAKE.x - p.x, LAKE.z - p.z) - LAKE.r;
  if (now > lakeAt && lake < 22) { lakeAt = now + rnd(1.6, 3.2); sound((s) => { air(s, 500, 900, 0, 0.7, 0.16, { rise: 0.25 }); drip(s, rnd(0.2, 0.6), 0.05, rnd(420, 640)); }, 0.45 * clamp(1 - lake / 22, 0, 1)); }
  const far = Math.hypot(p.x, p.z);
  if (now > seaAt && far > 400) {                                   // the shore: long, slow waves, louder near the water's height
    const near = clamp((far - 400) / 80, 0, 1) * clamp(1 - (p.y - 2) / 30, 0, 1); seaAt = now + rnd(4, 6.5);
    if (near > 0.05) sound((s) => { air(s, 320, 1100, 0, 2.4, 0.42, { q: 0.5, rise: 1.3 }); air(s, 2600, 1100, 1.6, 2.4, 0.16, { q: 0.4, rise: 0.4 }); }, 0.5 * near);
  }
}

// --- the second layer of a footstep ----------------------------------------------------------------------------------------
const WALK = { x: 235.9, z: 243.6, l: 12.6, w: 1.9 };              // the boardwalk
let foot = 0;
const onBoards = (p) => Math.abs(p.x - WALK.x) < WALK.l && Math.abs(p.z - WALK.z) < WALK.w;
function step(surface, hard) {
  const p = G.player.pos, wet = G.env ? +G.env.wetness || 0 : 0, inside = G.env && G.env.indoors; foot ^= 1;
  const wood = inside || onBoards(p), pitch = (foot ? 1.05 : 0.96) * rnd(0.96, 1.04), v = hard ? 0.55 : 0.3;
  if (surface === 'water') return;
  if (wood) sound((s) => { note(s, 'triangle', [190, 120], 0, 0.07, 0.4, { rise: 0.003 }); air(s, 900, 600, 0.03, 0.03, 0.2, { q: 2 }); if (Math.random() < 0.08) note(s, 'sawtooth', [240, 300, 260], 0.03, 0.2, 0.03, { cut: 900, wob: 0.05, rate: 30 }); }, v, undefined, undefined, 0, pitch);
  else if (surface === 'stone') sound((s) => { air(s, 2600, 1800, 0.045, 0.03, 0.3, { q: 2 }); note(s, 'triangle', [340, 220], 0, 0.03, 0.16, { rise: 0.002 }); }, v, undefined, undefined, 0, pitch);
  else if (surface === 'snow') sound((s) => { for (let i = 0; i < 3; i++) air(s, 1900 + i * 300, 1500, 0.02 + i * 0.022, 0.03, 0.2, { q: 3 }); }, v, undefined, undefined, 0, pitch);
  else if (surface === 'grass') sound((s) => air(s, 3400, 5200, 0.03, 0.08, 0.13, { q: 0.8 }), v, undefined, undefined, 0, pitch);
  if (wet > 0.35 && !inside && surface !== 'snow') sound((s) => { air(s, 1500, 3000, 0.01, 0.1, 0.24 * wet, { q: 0.9 }); drip(s, 0.06, 0.06 * wet, rnd(700, 1100)); }, v, undefined, undefined, 0, pitch);
}

// --- start ----------------------------------------------------------------------------------------------------------------
const quietPlace = () => G.mode !== 'play' || (G.env && G.env.indoors) || (G.sys.homemade && G.sys.homemade.inside);
let started = false;
export function initSounds(getOutFn) {
  if (started) return; started = true; getOut = getOutFn || getOut;
  initDrama(getOutFn);
  on('hit', (p) => {
    const e = p && p.target === 'enemy' ? p.enemy : null, w = e && seen.get(e); if (!w) return;
    const now = performance.now() / 1000; if (now - w.hurt < 0.35) return;
    w.hurt = now; cry(e._monster, 'hurt', e.x, e.z, w.p * rnd(0.96, 1.05));
  });
  on('monster:fallen', (p) => { const w = p && last[p.id]; if (w) cry(p.id, 'fall', w.x, w.z, w.p); });
  on('player:footstep', (p) => { if (!G.player.ride) step(p && p.surface, !!(p && p.sprint)); });
  on('player:land', (p) => { if (!G.player.ride) step(surfaceAt(G.player.pos.x, G.player.pos.z), !!(p && p.hard)); });
  setInterval(() => {                                               // a slow look round is enough, and costs nothing while the page is hidden
    if (document.hidden || !G.player || !G.player.pos || !getOut()) return;
    const now = performance.now() / 1000;
    if (G.mode === 'play' && !(G.sys.homemade && G.sys.homemade.inside)) monsters(now);
    if (!quietPlace()) places(now);
  }, 80);
}
export const SOUND_KINDS = Object.keys(VOICE);
/** For the sound bench: render one monster sound into any audio context. */
export function renderCry(ac, out, kind, ev, t = 0, pitch = 1) { const s = { ac, g: out, t, p: pitch, end: 0 }; VOICE[kind][ev](s); return s.end; }
