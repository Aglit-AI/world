// =============================================================================
// Lumenreach — anime/look/personality.js   (Looks team)
// Small touches that make each hero feel like themselves. Everything here is cosmetic and additive: it bends the
// pose vrmhero.js already chose and nudges the face, so it never takes the controls away. Any movement or action
// cancels a moment, an emote or a victory pose on the same frame.
//
//   personaPose(sk, O, dt, move01)  vrmhero.js updateSkin, after blending and before forward kinematics
//   personaFace(sk, F, dt)          vrmhero.js updateSkin, sets the expression weights in F
//   playEmote(skOrHumanoid, name)   play one of EMOTES on a body (friends' bodies included)
//
// What it adds:
//   moods      joy at a find, worry at low health, a wink after a perfect dodge, sleepy at night, surprise at a foe
//   moments    three or four idle bits per hero, only when standing still and unarmed
//   gait       a little lean, sway or bob in each hero's walk and run, a landing flourish, a victory pose
//   comic      rare sprites: sweat drop, sparkles, steam puff, '!' and '?', zzz, a note
//   together   idle heroes glance at someone close by and wave once; emote wheel on the ` key
// Events out: hero:moment {hero, moment}, hero:mood {hero, mood}, for barks (TEAMS.md).
// Network: G.sys.net.emote(name) when present; 'net:emote' {e, h} plays it on that player's body.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, heroStats, activeHeroId } from '../../core.js';
import { fabric } from './fabric.js';

const DEG = Math.PI / 180;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const env = (t, dur, a = 0.35, b = 0.45) => clamp01(t / a) * clamp01((dur - t) / b);   // fade in and out
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const now = () => performance.now() / 1000;

export const EMOTES = ['wave', 'laugh', 'dance', 'sit', 'cheer'];

// bone indices (vrmhero.js BONES)
const HIPS = 0, SPINE = 1, CHEST = 2, NECK = 4, HEAD = 5, LUA = 7, LLA = 8, RUA = 11, RLA = 12, LUL = 14, LLL = 15, LFO = 16, RUL = 18, RLL = 19, RFO = 20;

const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _d = new THREE.Vector3(), _rest = new THREE.Vector3();
const Yax = new THREE.Vector3(0, 1, 0);

/** Turn bone i a little in its own frame: x bends forward, y turns to its left, z leans to its right (radians). */
function add(O, i, x, y, z) { if (!x && !y && !z) return; _e.set(x, y, z, 'YXZ'); _q.setFromEuler(_e); O.q[i].multiply(_q); }
/** Lead an arm toward a direction (out = away from the body, up, fwd), elbow bend in degrees, by weight w. */
function arm(O, left, out, up, fwd, elbow, w) {
  if (w <= 0.001) return;
  const s = left ? 1 : -1;
  _rest.set(s, 0, 0); _d.set(s * out, up, fwd).normalize();
  _qa.setFromUnitVectors(_rest, _d); O.q[left ? LUA : RUA].slerp(_qa, w);
  _qb.setFromAxisAngle(Yax, -s * elbow * DEG); O.q[left ? LLA : RLA].slerp(_qb, w);
}

// =============================================================================
// 1. COMIC SPRITES (drawn on small canvases once; no image files)
// =============================================================================
const _tex = {};
function tex(kind) {
  if (_tex[kind]) return _tex[kind];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#2b2440';
  const star = (x, y, r, col) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr); } g.closePath(); g.fillStyle = col; g.fill(); };
  const text = (s, col, size = 46) => { g.font = `900 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeText(s, 32, 34); g.fillStyle = col; g.fillText(s, 32, 34); };
  if (kind === 'sweat') { g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(48, 30, 52, 40, 52, 44); g.arc(32, 44, 20, 0, Math.PI); g.bezierCurveTo(12, 40, 16, 30, 32, 6); g.fillStyle = '#8fd6ff'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(26, 42, 4, 7, -0.3, 0, 7); g.fill(); }
  else if (kind === 'sparkle') { star(22, 24, 18, '#ffe46b'); star(46, 44, 12, '#fff4b0'); star(48, 14, 7, '#ffffff'); }
  else if (kind === 'snow') { star(24, 26, 16, '#e8f8ff'); star(46, 42, 11, '#bfe9ff'); }
  else if (kind === 'steam') { g.fillStyle = '#f4f2f8'; for (const [x, y, r] of [[22, 38, 14], [38, 30, 16], [46, 44, 11], [30, 48, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 0.35; g.fillStyle = '#b8b4c8'; g.beginPath(); g.arc(40, 36, 8, 0, 7); g.fill(); }
  else if (kind === 'bang') text('!', '#ff5a4a', 54);
  else if (kind === 'ask') text('?', '#7fb8ff', 50);
  else if (kind === 'zzz') text('z', '#c9b8ff', 40);
  else if (kind === 'note') text('♪', '#ff9ac0', 48);
  else if (kind === 'slime') { g.beginPath(); g.moveTo(6, 54); g.bezierCurveTo(6, 18, 58, 18, 58, 54); g.closePath(); g.fillStyle = '#7fe3b0'; g.fill(); g.stroke(); g.fillStyle = '#2b2440'; g.beginPath(); g.arc(24, 40, 3.5, 0, 7); g.arc(40, 40, 3.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(20, 30, 5, 3, -0.5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; _tex[kind] = t; return t;
}
// how each sprite sits and moves: offset from the head (body space), size, rise per second, duration, cooldown
const FX = {
  sweat:   { x: -0.16, y: 0.08, z: 0.02, s: 0.13, rise: -0.06, dur: 1.6, cd: 22 },
  sparkle: { x: 0.18, y: 0.14, z: 0.0, s: 0.2, rise: 0.04, dur: 1.2, cd: 18, spin: 2 },
  snow:    { x: 0.0, y: 0.0, z: 0.22, s: 0.18, rise: 0.12, dur: 1.0, cd: 0 },
  steam:   { x: 0.08, y: 0.22, z: -0.02, s: 0.22, rise: 0.25, dur: 1.3, cd: 22, grow: 0.8 },
  bang:    { x: 0.0, y: 0.3, z: 0.0, s: 0.2, rise: 0.0, dur: 0.9, cd: 14, pop: 1 },
  ask:     { x: 0.14, y: 0.26, z: 0.0, s: 0.18, rise: 0.02, dur: 1.6, cd: 0, pop: 1 },
  zzz:     { x: 0.14, y: 0.2, z: 0.0, s: 0.13, rise: 0.14, dur: 1.6, cd: 0, drift: 0.08 },
  note:    { x: 0.16, y: 0.2, z: 0.0, s: 0.15, rise: 0.1, dur: 1.5, cd: 0, drift: -0.06 },
};
function fx(sk, kind, force) {
  const P = sk.pp, d = FX[kind], t = now();
  if (!force && d.cd && (P.fxCd[kind] || 0) > t) return;
  if ((P.fxCd['_' + kind] || 0) > t) return;                       // never more than one of a kind every quarter second
  P.fxCd[kind] = t + d.cd; P.fxCd['_' + kind] = t + 0.25;
  let s = P.fx.find((f) => f.kind === kind && f.t >= f.dur);
  if (!s) {
    if (P.fx.length > 6) return;
    const m = new THREE.SpriteMaterial({ map: tex(kind), transparent: true, depthWrite: false, opacity: 0 });
    s = { kind, sp: new THREE.Sprite(m), t: 0, dur: d.dur }; s.sp.renderOrder = 5; s.sp.frustumCulled = false; sk.group.add(s.sp); P.fx.push(s);
  }
  s.t = 0; s.dur = d.dur; s.sp.visible = true;
}
function updateFx(sk, dt) {
  const P = sk.pp; if (!P.fx.length) return;
  let any = false; for (const f of P.fx) if (f.t < f.dur) { any = true; break; }
  if (!any) return;
  sk.nodes[HEAD].getWorldPosition(_v); sk.group.worldToLocal(_v);       // head, in the body's own space (it turns with the hero)
  for (const f of P.fx) {
    if (f.t >= f.dur) { f.sp.visible = false; continue; }
    f.t += dt; const d = FX[f.kind], u = f.t / f.dur, a = clamp01(f.t / 0.12) * clamp01((f.dur - f.t) / 0.3);
    const pop = d.pop ? 1 + 0.35 * Math.max(0, 1 - f.t * 8) : 1, sc = d.s * pop * (1 + (d.grow || 0) * u);
    f.sp.position.set(_v.x + d.x + (d.drift || 0) * Math.sin(f.t * 5), _v.y + d.y + d.rise * f.t, _v.z + d.z);
    f.sp.scale.set(sc, sc, 1); f.sp.material.opacity = a; f.sp.material.rotation = d.spin ? Math.sin(f.t * d.spin * 3) * 0.3 : 0;
  }
}
// small props for a moment (a pebble, the pet slime); built lazily, one per body
let _pebbleGeo = null, _pebbleMat = null;
function prop(sk, kind) {
  const P = sk.pp;
  if (P.prop && P.prop.kind !== kind) P.prop.o.visible = false;
  let p = P.props[kind];
  if (!p) {
    let o;
    if (kind === 'pebble') { _pebbleGeo = _pebbleGeo || new THREE.IcosahedronGeometry(0.035, 0); _pebbleMat = _pebbleMat || new THREE.MeshBasicMaterial({ color: 0x9a8f86 }); o = new THREE.Mesh(_pebbleGeo, _pebbleMat); }
    else { o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('slime'), transparent: true, depthWrite: false })); o.center.set(0.5, 0.1); }
    o.frustumCulled = false; sk.group.add(o); p = P.props[kind] = { kind, o };
  }
  p.o.visible = true; P.prop = p; return p.o;
}
function hideProp(sk) { const P = sk.pp; if (P.prop) { P.prop.o.visible = false; P.prop = null; } }

// =============================================================================
// 2. PER-HERO DEFINITIONS
// Each moment: dur (s) and fn(O, t, w, sk, face) — t is time into the moment, w its fade weight, face gets hints.
// =============================================================================
const HAND = (sk, right, v) => { sk.nodes[right ? 13 : 9].getWorldPosition(v); return sk.group.worldToLocal(v); };
const HEROES = {
  // Sorrel: a quick young courier who never stops. Springy, leans into everything.
  sorrel: {
    gait: (O, ph, run, w) => { add(O, SPINE, (0.05 + 0.08 * run) * w, 0, 0); add(O, CHEST, 0, Math.sin(ph) * 0.09 * w, 0); add(O, HEAD, -0.06 * w, 0, 0); },
    land: (O, t, w) => { const k = w * Math.exp(-t * 4); arm(O, true, 1, 0.25, 0.1, 15, k * 0.8); arm(O, false, 1, 0.25, 0.1, 15, k * 0.8); add(O, HEAD, -0.2 * k, 0, 0); },
    victory: (O, t, w, sk, f) => { const pump = Math.abs(Math.sin(t * 7)) * ease(t / 0.4); arm(O, false, 0.25, 1, 0.1, 25 + 30 * pump, w); arm(O, true, 0.35, -1, 0.15, 95, w * 0.8); add(O, SPINE, -0.08 * w, 0.15 * w, 0); add(O, HEAD, -0.15 * w, 0, 0); f.happy = 1; f.aa = 0.4 * w; },
    moments: {
      stretch: { dur: 2.8, fn: (O, t, w, sk, f) => { const r = Math.sin(clamp01(t / 2.4) * Math.PI); arm(O, true, 0.3, 1, -0.1, 30, w * r); arm(O, false, 0.3, 1, -0.1, 30, w * r); add(O, SPINE, -0.16 * w * r, 0, Math.sin(t * 2.5) * 0.08 * w * r); add(O, HEAD, -0.2 * w * r, 0, 0); f.blink = 0.9 * r; f.aa = 0.5 * r * (t > 0.6 && t < 1.8 ? 1 : 0); } },
      pebble: { dur: 3.6, fn: (O, t, w, sk, f) => {
        const hop = Math.abs(Math.sin(t * 4.2)); arm(O, false, 0.35, -0.6, 0.75, 85 - hop * 20, w); add(O, HEAD, (0.12 - hop * 0.3) * w, 0, 0);
        const p = prop(sk, 'pebble'); HAND(sk, true, _v2); p.position.set(_v2.x, _v2.y + 0.06 + hop * 0.38, _v2.z + 0.04); p.rotation.x = t * 9; p.visible = w > 0.3;
        if (t > 3.2) f.surprised = 0.6; else f.happy = 0.4; } },
      spar: { dur: 2.4, fn: (O, t, w, sk, f) => { const a = Math.sin(t * 11), L = Math.max(0, a), R = Math.max(0, -a); arm(O, true, 0.2, 0.15, 1, 110 - 90 * L, w); arm(O, false, 0.2, 0.15, 1, 110 - 90 * R, w); add(O, CHEST, 0.06 * w, a * 0.25 * w, 0); add(O, HEAD, 0, -a * 0.1 * w, 0); f.angry = 0.25; f.happy = 0.3; } },
    },
  },
  // Niv: a careful cartographer. Upright, chin up, small precise movements.
  niv: {
    gait: (O, ph, run, w) => { add(O, SPINE, -0.03 * w, 0, 0); add(O, CHEST, 0, -Math.sin(ph) * 0.04 * w, 0); add(O, HEAD, -0.07 * w, 0, Math.sin(ph) * 0.02 * w); },
    land: (O, t, w) => { const k = w * Math.exp(-t * 5); arm(O, true, 0.6, -0.4, 0.5, 30, k * 0.7); arm(O, false, 0.6, -0.4, 0.5, 30, k * 0.7); add(O, SPINE, -0.06 * k, 0, 0); },
    victory: (O, t, w, sk, f) => { const b = Math.sin(clamp01((t - 0.3) / 1.2) * Math.PI); arm(O, false, 0.1, -0.3, 1, 125, w); add(O, SPINE, 0.28 * b * w, 0, 0); add(O, HEAD, 0.15 * b * w, 0, 0); f.happy = 0.7; f.blink = b > 0.3 ? 1 : 0; },
    moments: {
      measure: { dur: 3.2, fn: (O, t, w, sk, f) => { arm(O, false, 0.15, 0.3, 1, 5, w); add(O, HEAD, -0.05 * w, 0.08 * w, -0.12 * w); add(O, NECK, 0, 0.05 * w, 0); f.blinkLeft = w; f.relaxed = 0.3; if (t > 1.8 && t < 2.0) fx(sk, 'ask', true); } },
      earmuffs: { dur: 2.6, fn: (O, t, w, sk, f) => { arm(O, true, 0.55, 0.85, 0.3, 150, w); arm(O, false, 0.55, 0.85, 0.3, 150, w); add(O, HEAD, 0.05 * w, 0, Math.sin(t * 2) * 0.12 * w); f.relaxed = 0.9 * w; f.blink = 0.85 * w; } },
      notes: { dur: 3.4, fn: (O, t, w, sk, f) => { arm(O, true, 0.2, -0.2, 1, 100, w); const s = Math.sin(t * 14) * 0.08; arm(O, false, 0.15 + s, -0.25, 1, 95, w); add(O, HEAD, 0.35 * w, 0.1 * w, 0); add(O, SPINE, 0.06 * w, 0, 0); f.relaxed = 0.4; } },
      sneeze: { dur: 2.2, fn: (O, t, w, sk, f) => { const pre = ease(t / 1.1), go = t > 1.1 ? Math.exp(-(t - 1.1) * 5) : 0; add(O, HEAD, (-0.3 * pre * (t < 1.1 ? 1 : 0) + 0.45 * go) * w, 0, 0); add(O, SPINE, 0.2 * go * w, 0, 0); arm(O, false, 0.1, 0.2, 1, 130, w * (t > 0.8 && t < 1.9 ? 1 : 0)); if (t < 1.1) { f.surprised = 0.5 * pre; f.aa = 0.3 * pre; } else f.blink = 1; if (t > 1.1 && t < 1.2) fx(sk, 'snow', true); } },
    },
  },
  // Tock: a small, scatterbrained tinkerer. Bouncy, wobbly, head first.
  tock: {
    gait: (O, ph, run, w) => { add(O, HEAD, 0.03 * w, 0, Math.sin(ph) * 0.12 * w); add(O, SPINE, 0.04 * w, 0, -Math.sin(ph) * 0.05 * w); add(O, CHEST, 0, Math.sin(ph) * 0.05 * w, 0); },
    land: (O, t, w) => { const k = w * Math.exp(-t * 3); add(O, HEAD, 0.1 * k, 0, Math.sin(t * 22) * 0.25 * k); add(O, SPINE, 0.12 * k, 0, Math.sin(t * 22 + 1) * 0.08 * k); },
    victory: (O, t, w, sk, f) => { const sh = Math.sin(t * 16) * 0.12; arm(O, true, 0.45 + sh, 1, 0.1, 20, w); arm(O, false, 0.45 - sh, 1, 0.1, 20, w); add(O, HEAD, -0.12 * w, 0, sh * w); f.happy = 1; f.aa = 0.5 * w; },
    moments: {
      doze: { dur: 5.2, fn: (O, t, w, sk, f) => {
        const sleep = ease((t - 0.3) / 2.6), jolt = t > 4.0 ? Math.exp(-(t - 4.0) * 4) : 0, s = t > 4.0 ? 0 : sleep;
        add(O, HEAD, (0.45 * s + Math.sin(t * 3) * 0.04 * s - 0.25 * jolt) * w, 0, 0.12 * s * w); add(O, SPINE, 0.08 * s * w, 0, 0); arm(O, true, 0.1, -1, 0.05, 5, s * w * 0.6); arm(O, false, 0.1, -1, 0.05, 5, s * w * 0.6);
        f.blink = s; if (t > 4.0) { f.surprised = jolt; f.blink = 0; } if (s > 0.8 && (t % 0.9) < 0.05) fx(sk, 'zzz', true); if (t > 4.0 && t < 4.1) fx(sk, 'sweat', true); } },
      pokeslime: { dur: 3.8, fn: (O, t, w, sk, f) => {
        const poke = Math.max(0, Math.sin(t * 6)) * (t > 0.6 && t < 3.0 ? 1 : 0); add(O, SPINE, 0.32 * w, 0, 0); add(O, CHEST, 0.12 * w, 0, 0); add(O, HEAD, 0.25 * w, 0, 0.1 * w);
        arm(O, false, 0.1, -0.8, 0.9 + poke * 0.4, 30 - poke * 25, w); arm(O, true, 0.35, -0.5, 0.4, 60, w * 0.8);
        const s = prop(sk, 'slime'), sq = 1 - poke * 0.3; s.position.set(-0.02, 0.0, 0.42); s.scale.set(0.3 * (2 - sq), 0.3 * sq, 1); s.material.opacity = w;
        f.happy = 0.5 + poke * 0.4; if (t > 3.0) f.surprised = 0.4; } },
      scratch: { dur: 2.6, fn: (O, t, w, sk, f) => { const s = Math.sin(t * 18) * 6; arm(O, false, 0.45, 0.95, 0.35, 135 + s, w); add(O, HEAD, 0.05 * w, 0, 0.2 * w); f.sad = 0.2; f.relaxed = 0.3; if (t > 0.5 && t < 0.6) fx(sk, 'ask', true); } },
    },
  },
  // Maren: a gentle hedge-warden. Calm, swaying, unhurried.
  maren: {
    gait: (O, ph, run, w) => { add(O, SPINE, 0.02 * w, 0, Math.sin(ph) * 0.05 * w); add(O, CHEST, 0, Math.sin(ph) * 0.05 * w, 0); add(O, HEAD, 0.03 * w, 0, -Math.sin(ph) * 0.03 * w); },
    land: (O, t, w) => { const k = w * Math.exp(-t * 4); add(O, SPINE, 0.14 * k, 0, 0); add(O, HEAD, 0.08 * k, 0, 0); },
    victory: (O, t, w, sk, f) => { arm(O, true, 0.6, -0.35, -0.3, 115, w); arm(O, false, 0.35 + Math.sin(t * 8) * 0.25, 1, 0.2, 40, w); add(O, SPINE, 0, 0, -0.08 * w); add(O, HEAD, 0, 0, 0.1 * w); f.happy = 0.9; },
    moments: {
      stretch: { dur: 3.2, fn: (O, t, w, sk, f) => { const r = Math.sin(clamp01(t / 2.8) * Math.PI), side = Math.sin(t * 2.2) * 0.15; arm(O, true, 0.15, 1, 0.1, 40, w * r); arm(O, false, 0.15, 1, 0.1, 40, w * r); add(O, SPINE, 0, 0, side * w * r); add(O, HEAD, -0.1 * w * r, 0, side * w * r); f.happy = 0.6 * r; f.blink = r; } },
      flower: { dur: 2.6, fn: (O, t, w, sk, f) => { arm(O, true, 0.5, 0.9, 0.4, 140 + Math.sin(t * 7) * 6, w); add(O, HEAD, -0.06 * w, -0.1 * w, -0.12 * w); f.happy = 0.6; f.relaxed = 0.3; } },
      hum: { dur: 4.2, fn: (O, t, w, sk, f) => { const s = Math.sin(t * 2.6); arm(O, true, 0.05, -0.6, 0.7, 70, w); arm(O, false, 0.05, -0.6, 0.7, 70, w); add(O, HIPS, 0, 0, s * 0.05 * w); add(O, SPINE, 0, 0, -s * 0.06 * w); add(O, HEAD, 0, 0, s * 0.12 * w); f.relaxed = 0.8; f.blink = 0.85; if ((t % 1.3) < 0.05 && t > 0.4) fx(sk, 'note', true); } },
    },
  },
};
const FALLBACK = HEROES.sorrel;

// emotes: shared shapes, each hero's tempo
const TEMPO = { sorrel: 1.25, niv: 0.8, tock: 1.1, maren: 0.7 };
const EMO = {
  wave: { dur: 2.4, fn: (O, t, w, sk, f) => { add(O, HEAD, 0, -0.08 * w, 0.06 * w); f.happy = 0.8; } },
  laugh: { dur: 2.4, fn: (O, t, w, sk, f) => { const sh = Math.sin(t * 26) * 0.035; add(O, SPINE, -0.08 * w, 0, 0); add(O, CHEST, sh * w, 0, 0); add(O, HEAD, (-0.22 + sh * 2) * w, 0, 0); arm(O, true, 0.1, -0.5, 0.7, 95, w * 0.8); arm(O, false, 0.1, -0.5, 0.7, 95, w * 0.8); f.happy = 1; f.aa = 0.35 + Math.abs(Math.sin(t * 13)) * 0.3; } },
  dance: { dur: 1e9, fn: (O, t, w, sk, f) => { const k = sk.pp.tempo, a = Math.sin(t * 5.5 * k), b = Math.sin(t * 11 * k); add(O, HIPS, 0, a * 0.2 * w, b * 0.06 * w); add(O, SPINE, 0, -a * 0.12 * w, -b * 0.05 * w); add(O, HEAD, 0, 0, b * 0.12 * w); arm(O, true, 0.5, 0.5 + 0.5 * a, 0.3, 50, w); arm(O, false, 0.5, 0.5 - 0.5 * a, 0.3, 50, w); f.happy = 0.9; } },
  sit: { dur: 1e9, fn: (O, t, w, sk, f) => {
    const k = ease(t / 0.6) * w;
    O.hy = lerp(O.hy, 0.2, k); O.stick = lerp(O.stick, 0, k);
    O.q[HIPS].slerp(_qa.identity(), k);
    _e.set(-85 * DEG, 0, -10 * DEG); _q.setFromEuler(_e); O.q[LUL].slerp(_q, k); _e.set(-85 * DEG, 0, 10 * DEG); _q.setFromEuler(_e); O.q[RUL].slerp(_q, k);
    _e.set(95 * DEG, 0, 0); _q.setFromEuler(_e); O.q[LLL].slerp(_q, k); O.q[RLL].slerp(_q, k);
    _e.set(-10 * DEG, 0, 0); _q.setFromEuler(_e); O.q[LFO].slerp(_q, k); O.q[RFO].slerp(_q, k);
    add(O, SPINE, 0.15 * k, 0, 0); arm(O, true, 0.35, -0.4, 0.85, 25, k); arm(O, false, 0.35, -0.4, 0.85, 25, k); f.relaxed = 0.6; } },
  cheer: { dur: 2.4, fn: (O, t, w, sk, f) => { const p = Math.abs(Math.sin(t * 6 * sk.pp.tempo)); arm(O, true, 0.35, 1, 0.15, 20 + 40 * p, w); arm(O, false, 0.35, 1, 0.15, 20 + 40 * p, w); add(O, HEAD, -0.15 * w, 0, 0); f.happy = 1; f.aa = 0.5; } },
};
const MOODS = { joy: { dur: 1.8 }, grin: { dur: 1.5 }, surprise: { dur: 1.0 } };

// =============================================================================
// 3. STATE, EVENTS AND THE LIVE BODIES
// =============================================================================
// A streaming character may vanish without ever getting another update.
// Keep only recent bodies here and hold peers by number, so a resting figure
// cannot keep a whole chain of old outfits and skeletons alive.
const live = new Map();
let nextSweep = 0;
function state(sk) {
  if (sk.pp) return sk.pp;
  sk.group.addEventListener('removed', () => live.delete(sk.group.id));
  return (sk.pp = {
    id: sk.id, def: HEROES[sk.id] || FALLBACK, tempo: TEMPO[sk.id] || 1, clock: 0, idleT: 0, lastSeen: 0,
    moment: null, mt: 0, mw: 0, nextMoment: 7 + Math.random() * 6, lastMoment: '', lastMo: '',
    emote: null, et: 0, ew: 0, lastEmo: '', vic: -1, vicWait: 0, vw: 0, gw: 0, lw: 0, seq: -1, hits: [],
    mood: null, moodT: 0, worry: 0, sleepy: 0, look: 0, near: null, greetCd: {}, greet: -1,
    face: {}, fx: [], fxCd: {}, props: {}, prop: null,
  });
}
function localSkin() { const id = activeHeroId(); for (const s of live.values()) if (!s.copy && s.id === id && s.group.parent) return s; return null; }
function neighbor(sk, p) {
  const current = live.get(p.peer);
  if (p.clock < p.nextPeer && (!current || current.group.parent)) return current;
  p.nextPeer = p.clock + 0.24;
  p.peer = null;
  let best = 25;
  sk.group.getWorldPosition(_v);
  for (const o of live.values()) {
    if (o === sk || !o.group.parent || p.lastSeen - o.pp.lastSeen > 0.55 || !o.group.visible || !o.h.root.visible) continue;
    o.group.getWorldPosition(_v2);
    const d = _v.distanceToSquared(_v2);
    if (d < best) { best = d; p.peer = o.group.id; }
  }
  return live.get(p.peer);
}
function say(kind, sk, what) { if (sk.copy) return; const P = sk.pp, t = now(); if ((P['say_' + what] || 0) > t) return; P['say_' + what] = t + 8; emit(kind, kind === 'hero:mood' ? { hero: sk.id, mood: what } : { hero: sk.id, moment: what }); }
function mood(name, sk = localSkin()) {
  if (!sk) return; const P = state(sk);
  P.mood = name; P.moodT = 0; say('hero:mood', sk, name);
  if (name === 'joy' && Math.random() < 0.5) fx(sk, 'sparkle');
  if (name === 'surprise') fx(sk, 'bang');
  if (name === 'grin' && Math.random() < 0.4) fx(sk, 'sparkle');
}
function victory() { const sk = localSkin(); if (!sk) return; const P = state(sk); P.vic = 0; P.vicWait = 5; mood('joy', sk); }

let _wired = false;
function wire() {
  if (_wired) return; _wired = true;
  for (const e of ['item:gained', 'pickup:collected', 'shard:collected', 'hero:revived', 'pet:stroked']) on(e, () => mood('joy'));
  on('defence:clean', () => mood('grin'));
  on('defence:parry', (p) => { if (!p || p.perfect) mood('grin'); });
  on('enemy:aggro', () => { const sk = localSkin(); if (sk && (sk.pp.surpriseCd || 0) < now()) { sk.pp.surpriseCd = now() + 15; mood('surprise', sk); } });
  for (const e of ['boss:defeated', 'camp:cleared', 'quest:completed', 'temple:cleared', 'worldboss:fallen']) on(e, victory);
  on('hunt:end', (p) => { if (!p || p.won !== false) victory(); });
  on('net:emote', (p) => { const sk = p && p.h && p.h.skin; if (sk && EMOTES.includes(p.e)) playEmote(sk, p.e); });
  wheel();
}

/** Play an emote on a body: a skin or a humanoid that wears one. Unknown names are ignored. */
export function playEmote(target, name) {
  const sk = target && (target.nodes ? target : target.skin);
  if (!sk || !sk.nodes || !sk.group || !EMO[name]) return false;
  const P = state(sk); P.emote = name; P.et = 0; P.moment = null;
  return true;
}
function sendEmote(name) {
  const sk = localSkin(); if (!sk || !playEmote(sk, name)) return;
  const net = G.sys && G.sys.net; if (net && typeof net.emote === 'function') { try { net.emote(name); } catch (err) { console.warn('[looks] emote not sent', err); } }
  say('hero:moment', sk, name);
}

// =============================================================================
// 4. POSE
// =============================================================================
export function personaPose(sk, O, dt, move01) {
  wire();
  const P = state(sk), h = sk.h, def = P.def, a = h.anim, F = P.face;
  P.clock += dt; P.lastSeen = now();
  if (P.lastSeen >= nextSweep) {
    nextSweep = P.lastSeen + 0.75;
    for (const [id, o] of live) if (!o.group.parent || P.lastSeen - o.pp.lastSeen > 1.5) live.delete(id);
  }
  if (sk.group.parent && !live.has(sk.group.id)) live.set(sk.group.id, sk);
  fabric(sk, P, dt, G.env, G.three?.camera);
  for (const k in F) F[k] = 0;
  // The lineup already directs the actors. Nearby cast members should not trigger greetings.
  if (G.mode === 'title' && a === 'idle') {
    P.greet = -1; P.moment = null; P.idleT = P.ew = P.mw = P.look = 0;
    if (P.prop) hideProp(sk);
    return;
  }
  if (P.greet >= 0 && (h.gesture || a !== 'idle' || h.atk || move01 >= 0.02)) { P.lastEmo = 'wave'; P.et = P.greet; P.ew = env(P.greet, 1.8, 0.2, 0.4); P.greet = -1; }      // interrupted while waving: the arm comes down, it does not vanish
  if (h.gesture) {                                                                         // what was on top fades out under the movement instead of being cut off
    P.mw = damp(P.mw, 0, 9, dt); P.ew = damp(P.ew, 0, 9, dt); P.look = damp(P.look, 0, 5, dt);
    if (P.mw > 0.01 && P.lastMo) def.moments[P.lastMo].fn(O, P.mt, P.mw, sk, F);
    if (P.ew > 0.01 && P.lastEmo) EMO[P.lastEmo].fn(O, P.et, P.ew, sk, F);
    if (Math.abs(P.look) > 0.005) { add(O, NECK, 0, P.look * 0.4, 0); add(O, HEAD, 0, P.look * 0.6, 0); }
  }
  if (h.gesture && h.gesture(sk, O, dt, move01, F)) { P.moment = P.emote = null; P.greet = -1; P.idleT = 0; if (P.prop) hideProp(sk); return; }   // gestures/: a movement has the whole body
  const still = a === 'idle' && !h.atk && move01 < 0.02;
  const armed = !!(h.wtype && h.wtype !== 'focus' && !h.stowed && h.weaponShown);
  P.idleT = still ? P.idleT + dt : 0;
  if (sk.seq !== P.seq) { P.seq = sk.seq; if (a === 'hit') { const t = now(); P.hits = P.hits.filter((x) => t - x < 4); P.hits.push(t); if (P.hits.length >= 3) { P.hits.length = 0; fx(sk, 'steam'); } } }

  // walk and run: each hero's own lean and sway on the shared stride clock
  const gait = a === 'walk' || a === 'run' || a === 'sprint';
  P.gw = damp(P.gw, gait && !h.atk ? 1 : 0, 8, dt);
  if (P.gw > 0.01) def.gait(O, h.phase || 0, sk.gRun || 0, P.gw);
  // landing flourish
  P.lw = damp(P.lw, a === 'land' ? 1 : 0, a === 'land' ? 30 : 6, dt);
  if (P.lw > 0.01) def.land(O, a === 'land' ? sk.t : 0.6, P.lw);

  // Brace over the lead knee. The weapon solver keeps the grip on the blade.
  if (h.parryPose && !h.heldArms) {
    const { weight: w, lift } = h.parryPose;
    const high = lift * (h.wtype === 'hammer' ? 0.68 : 1);
    add(O, SPINE, (0.16 - 0.24 * high) * w, (0.38 - 0.65 * high) * w, -0.08 * w);
    add(O, HEAD, -0.08 * w, (-0.31 + 0.52 * high) * w, 0.06 * w);
    add(O, LUL, -0.32 * w, 0, 0.16 * w); add(O, LLL, 0.46 * w, 0, 0);
    add(O, RUL, -0.12 * w, 0, -0.18 * w); add(O, RLL, 0.19 * w, 0, 0);
    arm(O, false, 0.2 + high * 0.55, -0.55 + high, 0.9, 68 - high * 40, w);
    if (h.wtype !== 'hammer') arm(O, true, 0.8, -0.65, -0.35, 28, w);
    F.happy = high * w * 0.6;
  }

  // victory, emote and idle moment: one at a time, any movement or action ends them
  const busy = !still;
  if (P.vic >= 0) {
    if (!busy) P.vic += dt;
    else if (P.vic < 0.05 && (P.vicWait -= dt) > 0) { /* won mid-fight: wait a moment for the hero to stand still */ }
    else P.vic = -1;
    if (P.vic > 2.6) P.vic = -1;
  }
  P.vw = damp(P.vw, P.vic > 0 ? env(P.vic, 2.6, 0.25, 0.5) : 0, 18, dt);
  if (P.vw > 0.01) def.victory(O, Math.max(P.vic, 0), P.vw, sk, F);

  if (P.emote) { P.et += dt; const e = EMO[P.emote]; if (P.et > e.dur || (busy && P.et > 0.15)) P.emote = null; }
  const em = P.emote && EMO[P.emote];
  P.ew = damp(P.ew, em ? env(P.et, em.dur, 0.3, 0.4) : 0, 16, dt);
  if (em) P.lastEmo = P.emote;
  if (P.ew > 0.01 && P.lastEmo) EMO[P.lastEmo].fn(O, P.et, P.ew, sk, F);

  if (P.moment && (busy || armed || h.heldArms || P.emote || P.vic >= 0)) P.moment = null;
  if (!P.moment && still && !armed && !h.heldArms && !P.emote && P.vic < 0 && P.idleT > P.nextMoment) {
    const names = Object.keys(def.moments).filter((n) => n !== P.lastMoment);
    P.moment = names[(Math.random() * names.length) | 0]; P.lastMoment = P.moment; P.mt = 0; P.idleT = 0; P.nextMoment = 8 + Math.random() * 8;
    say('hero:moment', sk, P.moment);
  }
  const mo = P.moment && def.moments[P.moment];
  if (mo) { P.mt += dt; if (P.mt > mo.dur) P.moment = null; }
  P.mw = damp(P.mw, P.moment ? env(P.mt, mo.dur) : 0, P.moment ? 10 : 20, dt);
  if (P.moment) P.lastMo = P.moment;
  if (P.mw > 0.01 && P.lastMo) def.moments[P.lastMo].fn(O, P.mt, P.mw, sk, F);
  else if (P.prop) hideProp(sk);

  // someone close by: glance at them, and wave the first time they come near
  const near = still || P.emote ? neighbor(sk, P) : null;
  let yaw = 0;
  if (near) {
    near.nodes[HEAD].getWorldPosition(_v2); sk.group.worldToLocal(_v2); const ang = Math.atan2(_v2.x, _v2.z);
    yaw = Math.abs(ang) > 2.2 ? 0 : Math.max(-1, Math.min(1, ang));                       // right behind: do not crane round
    const t = now();
    if (P.near !== near.group.id && (P.greetCd[near.id] || 0) < t && !P.moment && !P.emote && still && P.greet < 0 && P.ew < 0.02) { P.greetCd[near.id] = t + 40; P.greet = 0; say('hero:moment', sk, 'greet'); }
  }
  P.near = near?.group.id;
  // Let the existing gaze track the player through an acknowledgement or reply.
  const beat = h.chatBeat;
  if (beat && (still || a === 'talk' || a === 'sit') && !h.atk) {
    const t = (performance.now() - beat.start) / 1000;
    if (beat.listening) {
      const nod = env(t, .76, .28, .48);
      add(O, HEAD, .14 * nod, 0, .07 * env(t, 2));
      add(O, CHEST, .055 * nod, 0, 0);
    } else {
      const w = env(t, (beat.end - beat.start) / 1000);
      const accent = Math.max(0, Math.sin(5.4 * t + .4 * Math.sin(t * 3))) * w;
      add(O, HEAD, .085 * accent - (beat.question ? .07 * w : 0), 0, beat.side * (beat.question ? .15 : .045) * w);
      add(O, CHEST, .045 * accent, beat.side * .08 * w, 0);
      if (a !== 'sit' && !armed && !h.heldArms) arm(O, beat.side > 0, .38, -.8, .42, 65 + 17 * accent, .65 * w);
      if (beat.emphasis) F.happy = Math.max(F.happy || 0, .36 * w);
      if (beat.question) F.surprised = Math.max(F.surprised || 0, .22 * w);
    }
  }
  if (h.lookYaw !== undefined && (still || a === 'talk')) yaw = Math.max(-0.9, Math.min(0.9, h.lookYaw));       // townsfolk look at the player before the body turns (quests.js)
  if (P.greet >= 0) { P.greet += dt; if (P.greet > 1.8 || busy) P.greet = -1; else EMO.wave.fn(O, P.greet, env(P.greet, 1.8, 0.2, 0.4), sk, F); }
  P.look = damp(P.look, P.moment ? 0 : yaw, 4, dt);
  if (Math.abs(P.look) > 0.005) { add(O, NECK, 0, P.look * 0.4, 0); add(O, HEAD, 0, P.look * 0.6, 0); }
}

// =============================================================================
// 5. FACE
// =============================================================================
const FACE_KEYS = ['happy', 'sad', 'angry', 'relaxed', 'surprised', 'aa', 'ih', 'oh', 'blink', 'blinkLeft', 'blinkRight'];
// blinking: seconds between blinks (min, spread), chance of a double blink, resting lid
const BLINK = { sorrel: { gap: 2.0, spread: 2.6, dbl: 0.22, lid: 0 }, niv: { gap: 3.0, spread: 3.2, dbl: 0.08, lid: 0 }, tock: { gap: 1.6, spread: 2.4, dbl: 0.3, lid: 0.04 }, maren: { gap: 3.2, spread: 3.0, dbl: 0.1, lid: 0.1 } };
const REST = { lid: 0.05 };
const CLOSE = 0.055, SHUT = 0.035, OPEN = 0.11;                                       // a real blink: snap shut, rest, ease open
function blink(P, dt) {
  const b = P.def.blink || BLINK[P.id] || BLINK.sorrel, slow = b.slow || 1;
  if (P.bk === undefined) { P.bk = -1; P.bkNext = 0.5 + Math.random() * 2; P.bkTwice = false; P.lookWas = P.look || 0; }
  const turn = Math.abs((P.look || 0) - P.lookWas) / Math.max(dt, 1e-3); P.lookWas = P.look || 0;
  if (P.bk < 0) { P.bkNext -= dt; if (P.bkNext <= 0 || (turn > 2.5 && P.bkNext < b.gap * 0.6)) { P.bk = 0; P.bkTwice = Math.random() < b.dbl; } return 0; }
  P.bk += dt / slow; const t = P.bk;
  if (t < CLOSE) return t / CLOSE;
  if (t < CLOSE + SHUT) return 1;
  if (t < CLOSE + SHUT + OPEN) { const u = (t - CLOSE - SHUT) / OPEN; return 1 - u * u * (3 - 2 * u); }
  if (P.bkTwice) { P.bkTwice = false; P.bk = -1; P.bkNext = 0.09; return 0; }
  P.bk = -1; P.bkNext = b.gap + Math.random() * b.spread; return 0;
}
/**
 * The eyes: they rest on whoever is near, ahead of the head and a little further than it turns, with the small quick jumps real eyes make.
 * Nobody near: they wander. The two eyes meet on the person instead of staring in parallel.
 */
const _g = new THREE.Vector3(), _ge = new THREE.Euler(0, 0, 0, 'YXZ');
function gaze(sk, P, dt) {
  // VRM humanoid.update transfers normalized joints to the raw skeleton after
  // this step. Changes made directly to the raw eyes would get overwritten.
  if (P.eyes === undefined) {
    const hum = sk.vrm.humanoid;
    const l = hum?.getNormalizedBoneNode('leftEye') || sk.vrm.leftEye;
    const r = hum?.getNormalizedBoneNode('rightEye') || sk.vrm.rightEye;
    P.eyes = l && r ? { l, r, x: 0, y: 0, in: 0, jx: 0, jy: 0, next: 0 } : null;
  }
  if (!P.eyes || sk.vrm.lookAt?.target) return;
  const E = P.eyes; let x = 0, y = 0, meet = 0;
  const h = sk.h, title = G.mode === 'title', s = sk.v0 ? -1 : 1;
  const free = !h.atk && !h.gesture && !P.moment && (h.anim === 'idle' || h.anim === 'talk');
  const directed = free && Number.isFinite(h.lookYaw);
  const peer = free && !title && !directed && live.get(P.near);
  const focus = title || directed || !!peer;
  if ((E.next -= dt) <= 0 || focus !== E.focus) {
    E.focus = focus;
    const w = focus ? 0.021 : 0.075;
    E.jx = (Math.random() * 2 - 1) * w; E.jy = (Math.random() - 0.55) * w;
    E.next = focus ? 0.48 + Math.random() * 1.3 : 0.85 + Math.random() * 2;
  }
  if (directed) {
    // An explicit target from the dialogue system wins over a nearby bystander.
    x = h.lookYaw - P.look;
    if (Math.abs(x) > 1.3) x = 0;
    meet = 0.012;
  } else if (peer || (free && title && G.three?.camera)) {
    if (peer) peer.nodes[HEAD].getWorldPosition(_g);
    else G.three.camera.getWorldPosition(_g);
    sk.nodes[HEAD].worldToLocal(_g);
    const d = Math.hypot(_g.x, _g.z) || 1; x = Math.atan2(_g.x * s, _g.z * s); y = Math.atan2(_g.y - (peer ? 0 : 0.06), d);
    if (Math.abs(x) > 1.3) x = y = 0; else meet = Math.min(0.05, 0.032 / d);
  }
  x = clampTo(x + (free ? E.jx : 0), 0.155);
  y = Math.min(0.035, clampTo(y + (free ? E.jy : 0) - 0.05 * P.sleepy, 0.09));
  // The shared sculpt pivots its eyes near the centre of the skull.
  // Limit the title glance so the iris stays inside the visible opening.
  if(title && h.titleSelected && sk.humanMesh){
    x*=.32; y*=.35; meet*=.32;
  }
  const k = 1 - Math.exp(-26 * dt); E.x += (x - E.x) * k; E.y += (y - E.y) * k; E.in += (meet - E.in) * k;
  E.l.quaternion.setFromEuler(_ge.set(-E.y * s, E.x - E.in, 0));
  E.r.quaternion.setFromEuler(_ge.set(-E.y * s, E.x + E.in, 0));
}
const clampTo = (v, m) => Math.max(-m, Math.min(m, v));
export function personaFace(sk, F, dt) {
  const P = state(sk), h = sk.h, hint = P.face, m = h.mood;
  for (const k of FACE_KEYS) if (F[k] === undefined) F[k] = 0;
  // moods from events, worry from health, sleepiness from the clock
  if (P.mood) { P.moodT += dt; if (P.moodT > MOODS[P.mood].dur) P.mood = null; }
  if (!sk.copy && (P.hpT = (P.hpT || 0) - dt) <= 0) {
    P.hpT = 0.5;
    const st = G.party && G.party.heroes && G.party.heroes[sk.id];
    let max = 0; try { max = st ? heroStats(sk.id).maxHp : 0; } catch (err) { max = 0; }
    const low = !!(st && max && st.hp > 0 && st.hp / max < 0.3); if (low && !P.worried) say('hero:mood', sk, 'worry'); P.worried = low;
    const hr = G.time && G.time.hours, night = typeof hr === 'number' && (hr >= 22 || hr < 5), sleepy = night && P.idleT > 3;
    if (sleepy && !P.wasSleepy) say('hero:mood', sk, 'sleepy'); P.wasSleepy = sleepy; P.night = night;
  }
  if (P.worried && Math.random() < dt / 9) fx(sk, 'sweat');
  P.worry = damp(P.worry, P.worried ? 1 : 0, 3, dt);
  P.sleepy = damp(P.sleepy, P.night && P.idleT > 3 && !P.moment && !P.emote ? 1 : 0, 1.5, dt);

  // talking: every opening of the mouth a little different, and the face warms and settles with the words
  if (h.talkOpen && !P.wasOpen) {
    P.syl = 0.28 + Math.random() * 0.38; P.saidT = 0;
    P.vowel = (P.vowel || 0) + 1 + (Math.random() < 0.38 ? 1 : 0);
    P.vowel %= 3;
  }
  P.wasOpen = !!h.talkOpen; P.saidT = (P.saidT === undefined ? 9 : P.saidT) + dt; P.talkT = (P.talkT || 0) + dt;
  P.talk = damp(P.talk || 0, P.saidT < 0.6 ? 1 : 0, 5, dt);
  gaze(sk, P, dt);
  const mt = P.mood, u = P.moodT;
  const speech = h.talkOpen ? P.syl : 0;
  const ih = P.vowel === 1 ? speech * 0.68 : 0, oh = P.vowel === 2 ? speech * 0.72 : 0;
  const T = {
    happy: Math.max(m === 'happy' ? 0.85 : sk.model?.portrait === 'lucas' ? .46 : 0, mt === 'joy' ? 0.95 : 0, mt === 'grin' ? 0.55 : 0, hint.happy || 0),
    sad: Math.max(m === 'hurt' ? 0.8 : 0, 0.45 * P.worry, hint.sad || 0),
    angry: Math.max(h.atk ? 0.4 : 0, hint.angry || 0),
    relaxed: Math.max(0.6 * P.sleepy, P.talk * 0.28 * (0.5 + 0.5 * Math.sin(P.idleT * 1.3 + P.talkT * 1.7)), hint.relaxed || 0),
    surprised: Math.max(mt === 'surprise' ? 0.95 * clamp01((1 - u) * 3) : 0, hint.surprised || 0),
    aa: Math.max(speech - ih - oh, h.atk && (h.anim === 'ult' || h.anim === 'n4') ? 0.45 : 0, mt === 'surprise' ? 0.35 : 0, hint.aa || 0),
    ih, oh,
    blinkLeft: hint.blinkLeft || 0,
    blinkRight: Math.max(mt === 'grin' && u < 0.9 ? 1 : 0, hint.blinkRight || 0),
  };
  // eyes: each hero's own blink (quick close, slower open, sometimes twice, and on a quick turn of the head),
  // a heavier lid when sleepy, wide open when surprised, one eye when winking
  let bl = Math.max(blink(P, dt), (h.anim === 'death' && sk.t > 0.5) ? 1 : 0);
  if (T.happy > 0.5 && !P.def.openSmile) T.happy = Math.max(T.happy, 0.96);           // half-shut eyes look sly: smile with them closed
  if (T.happy > 0.5 && !P.def.openSmile) bl *= 0.3;                                                       // happy eyes are already half-moons
  bl = Math.max(bl, (P.def.blink || BLINK[sk.id] || REST).lid, 0.4 * P.sleepy, hint.blink || 0);
  if (T.surprised > 0.3) bl = 0;
  if (T.blinkRight > 0.5 || T.blinkLeft > 0.5) bl = Math.min(bl, 0.1);
  T.blink = bl;
  const sm = 1 - Math.exp(-16 * dt), fast = 1 - Math.exp(-28 * dt), eye = 1 - Math.exp(-45 * dt);
  for (const k of FACE_KEYS) F[k] = lerp(F[k], T[k], k === 'aa' || k === 'ih' || k === 'oh' ? fast : k.startsWith('blink') ? eye : sm);
  updateFx(sk, dt);
}

// =============================================================================
// 6. EMOTE WHEEL (` to open; click, or 1-5 while open; Esc or ` closes; nothing reaches the game while it is open)
// =============================================================================
let _wheel = null;
function wheel() {
  if (_wheel || typeof document === 'undefined') return;
  const el = document.createElement('div'); el.id = 'emote-wheel';
  el.style.cssText = 'position:fixed;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;z-index:60;display:none;pointer-events:none;font:700 14px system-ui,sans-serif';
  const LABEL = { wave: 'Wave', laugh: 'Laugh', dance: 'Dance', sit: 'Sit', cheer: 'Cheer' };
  let open = false;
  const close = () => { open = false; el.style.display = 'none'; };
  EMOTES.forEach((e, i) => {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / EMOTES.length), b = document.createElement('button');
    b.textContent = (i + 1) + '  ' + LABEL[e]; b.dataset.e = e;
    b.style.cssText = `position:absolute;left:${130 + Math.cos(a) * 92 - 46}px;top:${130 + Math.sin(a) * 92 - 20}px;width:92px;height:40px;border-radius:20px;border:2px solid #fff8;` +
      'background:#2b2440cc;color:#fff;cursor:pointer;pointer-events:auto;box-shadow:0 2px 8px #0006;font:inherit';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); close(); sendEmote(e); });
    el.appendChild(b);
  });
  (document.body || document.documentElement).appendChild(el);
  const typing = () => { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || a.isContentEditable || (a.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit)$/.test(a.type))); };
  window.addEventListener('keydown', (ev) => {
    if (G.sys.gestures) return;                                                      // gestures/wheel.js has the key
    if (ev.code === 'Backquote' && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !typing()) {
      if (!open && !localSkin()) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (open) close(); else { open = true; el.style.display = 'block'; if (document.pointerLockElement) document.exitPointerLock(); }
      return;
    }
    if (!open) return;
    const n = /^Digit([1-5])$/.exec(ev.code);
    if (n) { ev.preventDefault(); ev.stopImmediatePropagation(); close(); sendEmote(EMOTES[n[1] - 1]); }
    else if (ev.code === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); close(); }
  }, true);
  _wheel = { el, close };
}
