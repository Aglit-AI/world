// =============================================================================
// World: sounds/drama.js
// Two sounds for the desperate part of a great fight, made in code:
//   - a heartbeat while the hero is close to falling
//   - a layer on top of the boss music while a great foe is on its last strength
// The fight asks for them (src/worldboss/drama.js) and repeats itself about once a second; after QUIET seconds without a word they stop,
// so a fight that ends in an unusual way can never leave a heart beating.
//   'drama:hero' { on, level }                 level 0 (danger) to 1 (almost down): 70 to 110 beats a minute
//   'drama:foe'  { id, stage: 'last' | 'off' }
// The Bell Mother's layer keeps to her song's bar lines. For everybody else it has no beat and no key, so it fits any song.
// =============================================================================
import { G, on, clamp } from '../../core.js';
import { bossClock } from '../../worlds/dwamptopia/battles/bossong.js';

const QUIET = 3, AHEAD = 0.35, FADE = 0.5;
let getOut = () => null, buf = null;
const heart = { on: false, heard: 0, level: 0, shown: 0, next: 0, bus: null };
const foe = { id: null, heard: 0, bus: null, bed: null, bar: -1 };
const secs = () => performance.now() / 1000;

function noise(ac) {
  if (buf && buf.sampleRate === ac.sampleRate) return buf;
  buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
/** A soft skin-drum stroke; the overtone keeps it audible on small speakers. */
function stroke(ac, out, t, f, vol, len) {
  for (const [r, a, l] of [[1, 1, 1], [2.3, 0.35, 0.5]]) {
    const o = ac.createOscillator(), e = ac.createGain(), end = t + len * l;
    o.frequency.setValueAtTime(f * r * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * r, t + 0.05);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol * a, t + 0.012); e.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(e); e.connect(out); o.start(t); o.stop(end + 0.02); o.onended = () => { o.disconnect(); e.disconnect(); };
  }
}
/** One heartbeat: two strokes, the second softer. */
export function beat(ac, out, t, level) { stroke(ac, out, t, 62, 0.34 + 0.16 * level, 0.2); stroke(ac, out, t + 0.2 - 0.05 * level, 78, 0.2 + 0.1 * level, 0.15); }
/** One bar of drums for the Bell Mother: a fall on beat one and a run up to the next. */
export function drumBar(ac, out, t, bar, b) {
  const q = bar / 12; stroke(ac, out, t, 55, 0.5, 0.55);
  for (const [i, v] of b % 2 ? [[4, 0.2], [6, 0.24], [8, 0.3], [9, 0.24], [10, 0.32], [11, 0.4]] : [[4, 0.24], [8, 0.3], [10, 0.2]]) stroke(ac, out, t + i * q, 92 + (i % 3) * 9, v, 0.18);
}
/** The bed: a deep rumble and a thin wind that breathe slowly. No pitch and no beat. */
export function bed(ac, out) {
  const all = [];
  for (const [type, f, Q, vol, hz, start] of [['lowpass', 150, 0.8, 0.5, 0.21, 0], ['bandpass', 2700, 1.2, 0.045, 0.13, 0.9]]) {
    const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), d = ac.createGain();
    n.buffer = noise(ac); n.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = Q; g.gain.value = vol; l.frequency.value = hz; d.gain.value = vol * 0.6;
    l.connect(d); d.connect(g.gain); n.connect(fl); fl.connect(g); g.connect(out); n.start(0, start); l.start(); all.push(n, l, fl, g, d);
  }
  return () => { for (const x of all) { if (x.stop) x.stop(); x.disconnect(); } };
}

const bus = (o) => { const g = o.ac.createGain(); g.gain.value = 0; g.connect(o.out); return g; };
function close(b, ac, end) { b.gain.cancelScheduledValues(ac.currentTime); b.gain.setTargetAtTime(0, ac.currentTime, FADE / 3); setTimeout(() => { if (end) end(); b.disconnect(); }, FADE * 3000); }
/** The effects bus carries it, so undo that volume: this is music and follows the music slider. */
function musicVol() { const st = G.settings || {}; return Math.min(1.6, (st.music == null ? 0.6 : st.music) / Math.max(0.05, st.sfx == null ? 0.85 : st.sfx)); }

function tick() {
  const o = getOut(); if (!o) return;
  const ac = o.ac, now = ac.currentTime, real = secs(), play = G.mode === 'play';
  const beating = heart.on && play && real - heart.heard < QUIET;
  if (beating) {
    if (!heart.bus) { heart.bus = bus(o); heart.next = now + 0.08; heart.shown = heart.level; }
    heart.bus.gain.setTargetAtTime(1, now, 0.15);
    if (heart.next < now) heart.next = now + 0.05;                  // the page slept: go on, do not catch up
    while (heart.next < now + AHEAD) { heart.shown += (heart.level - heart.shown) * 0.4; beat(ac, heart.bus, heart.next, heart.shown); heart.next += 60 / (70 + 40 * heart.shown); }
  } else if (heart.bus) { close(heart.bus, ac); heart.bus = null; }

  const last = foe.id && real - foe.heard < QUIET, vol = musicVol();
  if (last && vol > 0) {
    if (!foe.bus) { foe.bus = bus(o); foe.bed = bed(ac, foe.bus); foe.bar = -1; }
    foe.bus.gain.setTargetAtTime((play ? 0.5 : 0.12) * vol, now, 0.5);
    const c = foe.id === 'bellmother' ? bossClock() : null;
    if (c && c.section !== 'bm_silence') { const b = Math.ceil((now + 0.02 - c.t0) / c.bar), t = c.t0 + b * c.bar; if (b > foe.bar && t < now + AHEAD) { foe.bar = b; drumBar(ac, foe.bus, t, c.bar, b); } }
  } else { if (foe.bus) { close(foe.bus, ac, foe.bed); foe.bus = foe.bed = null; } if (!last) foe.id = null; }
}

let started = false;
export function initDrama(getOutFn) {
  if (started) return; started = true; getOut = getOutFn || getOut;
  on('drama:hero', (p) => { heart.on = !!(p && p.on); heart.heard = secs(); if (heart.on) heart.level = clamp(+p.level || 0, 0, 1); });
  on('drama:foe', (p) => { if (p && p.stage === 'last') { foe.id = p.id || 'foe'; foe.heard = secs(); } else if (!p || !p.id || p.id === foe.id) foe.id = null; });
  setInterval(tick, 100);
}
export const dramaState = () => ({ heart: !!heart.bus, bpm: Math.round(70 + 40 * heart.shown), foe: foe.id, layer: !!foe.bus, bar: foe.bar });
