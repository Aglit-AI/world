// =============================================================================
// carry/impact.js — what a thrown thing meets: monsters, players who allow it, villagers. Dust, a thud, a giggle.
//   meet(f)            something in the way of flight f: { kind: 'foe' | 'player' | 'npc', who, nx, nz } or null
//   strike(f, hit)     my own throw hits it. A villager is only told about: emit('carry:struck', { npc, kg, speed, live, heavy, x, y, z }),
//                      whoever owns villagers decides what follows. Children are told about in the same way.
//   thud(...)          it lands
// Damage in a shared world goes the usual way (combat.js -> the server's own cap); a blow at a player is decided by server/duel.mjs.
// =============================================================================
import { G, emit, activeHeroId } from '../../core.js';
import { damageEnemy } from '../../worlds/dwamptopia/battles/combat.js';
import * as audio from '../../audio/audio.js';
import { ready } from '../../worlds/dwamptopia/battles/duel/index.js';
import { blowOf, isHeavy } from './throw.js';
import * as share from './share.js';

const HIT = { kind: '', who: null, nx: 0, nz: 0 };
function found(kind, who, dx, dz, d) { HIT.kind = kind; HIT.who = who; HIT.nx = d > 0.01 ? dx / d : 0; HIT.nz = d > 0.01 ? dz / d : 1; return HIT; }
/** One thing is met once in a flight. */
export function meet(f) {
  const r = f.r * 0.8, low = f.y - f.h, high = f.y + f.h, was = f.met;
  for (const e of G.enemies || []) {
    if (!e || !e.alive || e.removed || e._dying || (was && was.includes(e))) continue; const dx = f.x - e.x, dz = f.z - e.z, d = Math.hypot(dx, dz), y = e.y || 0;
    if (d < (e.radius || 0.6) + r && high > y && low < y + (e.height || 1) + (e.hover || 0)) return found('foe', e, dx, dz, d);
  }
  for (const n of G.npcs || []) {
    if (!n || !n.visible || (was && was.includes(n))) continue; const dx = f.x - n.x, dz = f.z - n.z, d = Math.hypot(dx, dz), H = (n.humanoid && n.humanoid.height) || 1.6;
    if (d < 0.3 + r && high > n.y && low < n.y + H) return found('npc', n, dx, dz, d);
  }
  if (f.slot < 0 && ready() && !f.thing.live) for (const q of G.sys.net.heroes.all()) {
    if (!q.ff || !q.seen || q.dead || !q.visible || (was && was.includes(q))) continue; const dx = f.x - q.pos.x, dz = f.z - q.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.35 + r && high > q.pos.y && low < q.pos.y + 1.7) return found('player', q, dx, dz, d);
  }
  return null;
}
const spec = { heroId: '', mult: 0, element: 'none', kind: 'proc', poise: 0, heavy: false, x: 0, y: 0, z: 0, ox: 0, oz: 0, noAura: true };
export function strike(f, hit) {
  const speed = Math.hypot(f.vx, f.vy, f.vz), T = f.thing, kg = T.shape.kg, live = !!T.live, w = hit.who;
  if (hit.kind === 'npc') { emit('carry:struck', { npc: w, kg, speed, live, heavy: isHeavy(kg), x: f.x, y: f.y, z: f.z }); return; }
  if (live) return;
  if (hit.kind === 'player') { share.up({ a: 'hit', q: w.slot }); return; }
  Object.assign(spec, { heroId: activeHeroId(), mult: blowOf(kg, speed, live), poise: 8 + Math.min(kg, 40) * 0.9, heavy: isHeavy(kg), x: f.x, y: f.y, z: f.z, ox: f.x - f.vx, oz: f.z - f.vz });
  damageEnemy(w, spec);
}

// ---------------------------------------------------------------- dust and sound
const _fx = { x: 0, y: 0, z: 0, count: 6, color: '#e8dcc0', scale: 1 };
function puff(type, x, y, z, color, count) { const fx = G.sys.fx; if (!fx || !fx.spawn) return; Object.assign(_fx, { x, y, z, color, count, scale: 1 }); fx.spawn(type, _fx); }
/** hard: how fast it came down, m/s. */
export function thud(x, y, z, kg, live, hard, r) {
  const big = Math.min(1, (0.25 + Math.min(kg, 40) / 40) * hard / 6);
  if (live) { puff('dust', x, y + 0.06, z, '#fff1e0', 4); return; }
  const n = 2 + Math.round(big * 6); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + x; puff('dust', x + Math.sin(a) * (r * 0.8 + big * 0.35), y + 0.08, z + Math.cos(a) * (r * 0.8 + big * 0.35), '#e2d3b4', 4); }
  noise('thud', x, z, 0.25 + big * 0.6, kg);
  if (big > 0.45 && G.sys.fx && G.sys.fx.shake) { const d = Math.hypot(x - G.player.pos.x, z - G.player.pos.z); if (d < 12) G.sys.fx.shake(0.12 * big * (1 - d / 12), 0.18); }
}
export function smack(f, live) { puff(live ? 'dust' : 'hitSpark', f.x, f.y, f.z, '#fff4c8', 6); noise(live ? 'boing' : 'knock', f.x, f.z, 0.55, f.thing.shape.kg); }
/** It was thrown and does not mind, or minds a little. */
export function voice(x, z, cross) { noise(cross ? 'grumble' : 'giggle', x, z, 0.5, 1); }

let hiss = null;
function rush(ac) { if (hiss && hiss.sampleRate === ac.sampleRate) return hiss; const n = ac.sampleRate >> 1, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (hiss = b); }
function gain(s, at, len, v) { const g = s.ac.createGain(), t = s.t + at; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(s.g); return [g, t]; }
function tone(s, at, f, to, len, v, type = 'sine') { const [g, t] = gain(s, at, len, v), o = s.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(g); o.start(t); o.stop(t + len + 0.03); }
function air(s, at, f, to, len, v) { const [g, t] = gain(s, at, len, v), n = s.ac.createBufferSource(), b = s.ac.createBiquadFilter(); n.buffer = rush(s.ac); b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); n.connect(b); b.connect(g); n.start(t); n.stop(t + len + 0.03); }
const PLAY = {
  thud(s, kg) { const f = 150 - Math.min(kg, 40) * 2; tone(s, 0, f, f * 0.45, 0.2, 0.8); air(s, 0, 700, 180, 0.16, 0.35); },
  knock(s, kg) { const f = 330 - Math.min(kg, 40) * 4; tone(s, 0, f, f * 0.5, 0.1, 0.7, 'triangle'); air(s, 0, 1800, 500, 0.06, 0.4); },
  throw(s, kg) { air(s, 0, 420, 1500 - Math.min(kg, 40) * 20, 0.24, 0.5); },
  boing(s) { tone(s, 0, 190, 520, 0.18, 0.4); },
  giggle(s) { for (let i = 0; i < 4; i++) tone(s, i * 0.085, 620 + (i % 2) * 130 + i * 25, 900 + i * 30, 0.07, 0.3); },
  grumble(s) { tone(s, 0, 210, 150, 0.2, 0.35, 'triangle'); tone(s, 0.22, 170, 120, 0.26, 0.35, 'triangle'); },
};
export function noise(name, x, z, vol, kg) {
  const o = audio.sfxOut && audio.sfxOut(); if (!o) return; const v = vol * Math.max(0, 1 - Math.hypot(x - G.player.pos.x, z - G.player.pos.z) / 34); if (v < 0.015) return;
  const g = o.ac.createGain(); g.gain.value = v; g.connect(o.out); PLAY[name]({ ac: o.ac, g, t: o.ac.currentTime }, kg); setTimeout(() => g.disconnect(), 1200);
}
