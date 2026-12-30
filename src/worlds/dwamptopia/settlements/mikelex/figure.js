// =============================================================================
// World: mikelex/figure.js
// How Mikelex moves. The same calls as every other figure (player.js buildHumanoid): update(dt), setAnim(name, opts), setFace(mood), headPos(out).
// The belly is a spring. The lid lies loose on the head: when the head drops, the lid stays in the air for a moment and lands with a hop.
// habit('fold') is what makes Mikelex Mikelex: flat as a box, a peek from under the lid, and up again.
// =============================================================================
import { G, clamp, lerp, angleDelta } from '../../../../core.js';
import { buildBody, SIZE } from './body.js';

const STEP = 1 / 120, FLAT = 0.2;                       // the belly keeps this share of its height when it is folded
const ease = (a, b, t) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
/** Up at a, there until b, gone again over the same time. */
const hold = (t, a, b, f = 0.2) => ease(a, a + f, t) * (1 - ease(b, b + f, t));
const LENGTH = { fold: 3.1, hello: 2.9, hit: 0.75, wave: 1.6 };

export function buildFigure(onUpdate) {
  const B = buildBody(), sin = Math.sin;
  const s = { fold: 0, foldV: 0, lidY: 0, lidV: 0, headY: 0, lx: 0, lz: 0, phase: 0, look: 0, nod: 0, blinkT: 2, blink: 0, mouthT: 0, dust: false, landed: 0, time: 0, glow: 0.2, dark: 0, squash: 0, spin: 0, tas: 0, tasV: 0, yaw: 0 };
  const arms = B.arms.map(() => ({ x: 0, z: 0.3, e: -0.4, y: 0 }));
  const h = {
    root: B.root, rig: B.rig, head: B.head, height: 1.6, anim: 'idle', animT: 0, once: false, mood: 'neutral', seatH: null, act: '', actT: 0, speed: 0, lookAt: null, weapon: null,
    setAnim(name, o = {}) {
      const known = ['idle', 'walk', 'run', 'talk', 'wave', 'sit', 'hit', 'death'].includes(name) ? name : 'idle';
      if (known === h.anim && !o.restart) return; h.anim = known; h.animT = 0; if (known !== 'idle') h.act = '';
    },
    setFace(mood) { h.mood = mood; },
    /** fold: the habit. hello: the same, quicker, and then a wave. */
    habit(name) { if (h.act || h.anim !== 'idle') return false; h.act = name; h.actT = 0; s.dust = false; return true; },
    headPos(out) { B.head.updateWorldMatrix(true, false); const e = B.head.matrixWorld.elements, y = SIZE.face * 0.5; out.x = e[12] + e[4] * y; out.y = e[13] + e[5] * y; out.z = e[14] + e[6] * y; return out; },
    setWeaponVisible() {}, dispose() { for (const m of B.own) m.dispose(); },
    update(dt) { if (onUpdate) onUpdate(dt); if (h.root.visible) pose(Math.min(dt, 0.1)); },
  };
  const show = (mouth) => { for (const k in B.mouths) B.mouths[k].visible = k === mouth; };

  function pose(dt) {
    s.time += dt; h.animT += dt; const t = s.time, A = h.anim, T = h.animT, night = (G.env && G.env.night) || 0;
    let fold = 0.03 * sin(t * 1.9), roll = sin(t * 0.9) * 0.02, pitch = 0, hop = 0, mood = h.mood, mouth = 'smile', closed = 0, glad = 0, brow = 0, look = s.look, nod = 0, turn = 0, flicker = 1, armK = 9;
    const want = B.arms.map(({ s: q }) => ({ x: sin(t * 1.9 + q) * 0.04, z: 0.26, e: -0.35, y: 0 })), both = (o) => { for (const w of want) Object.assign(w, o); };

    if (A === 'walk' || A === 'run') {
      const run = A === 'run'; s.phase += dt * (run ? 13 : 3.2 + h.speed * 5.2); const p = s.phase, big = run ? 1.5 : 1;
      roll = sin(p) * 0.075 * big; hop = Math.abs(sin(p)) * 0.022 * big; fold = 0.04 + Math.abs(Math.cos(p)) * 0.075 * big; pitch = run ? 0.16 : 0.03;
      want.forEach((w, i) => { const q = B.arms[i].s; w.x = sin(p) * q * 0.42 * big; w.e = -0.5 - (run ? 0.5 : 0); w.z = run ? 0.75 + 0.25 * sin(p * 2) : 0.24; });
      if (run) { mouth = 'worry'; brow = 0.8; }
    } else if (A === 'talk') {
      const beat = sin(t * 7.3) * sin(t * 3.1 + 1); fold = 0.05 + beat * 0.045; roll = sin(t * 2.1) * 0.045; nod = sin(t * 3.7) * 0.05; mouth = beat > -0.25 ? (beat > 0.5 ? 'oh' : 'open') : 'smile';
      want[0].x = -0.75 + sin(t * 2.6) * 0.22; want[0].e = -1.0 + sin(t * 3.3) * 0.2; want[0].z = 0.35; want[1].x = -0.15; want[1].e = -0.75; brow = -0.35 + 0.3 * sin(t * 1.3);
    } else if (A === 'wave') { wave(T); glad = 1; mouth = 'open'; }
    else if (A === 'sit') { fold = 0.52 + 0.05 * sin(t * 3); both({ x: -0.25, z: 0.75, e: -0.3 }); mouth = 'worry'; brow = 0.9; nod = 0.12; }
    else if (A === 'hit') {
      const q = Math.exp(-T * 5); fold = 0.75 * hold(T, 0, 0.12, 0.09); roll = sin(T * 30) * 0.16 * q; pitch = -0.2 * q; closed = T < 0.5 ? 1 : 0; brow = 1; mouth = 'oh'; armK = 20; both({ x: -0.5, z: 1.7, e: -0.5 }); flicker = 0.5 + 0.5 * Math.abs(sin(T * 40));
      if (T < dt * 1.5) { s.lidV += 2.6; s.spin += 2.4; } if (T > LENGTH.hit) h.anim = 'idle';
    } else if (A === 'death') { fold = ease(0, 0.35, T); closed = 1; mouth = 'oh'; both({ x: -0.1, z: 1.45, e: 0 }); flicker = Math.max(0, 1 - T * 0.9) * (0.6 + 0.4 * sin(T * 30)); }
    else if (h.act) {
      h.actT += dt; const q = h.actT, fast = h.act === 'hello', up = fast ? 1.15 : 2.0;
      if (q > LENGTH[h.act]) h.act = '';
      else {
        // arms up and a breath in, down flat, a look out from under the lid, up again
        fold = -0.13 * hold(q, 0, 0.2, 0.14) + ease(0.3, 0.42, q) * (1 - ease(up, up + 0.12, q)) - 0.12 * hold(q, up + 0.08, up + 0.2, 0.12);
        const down = q > 0.32 && q < up; armK = 16;
        if (q < 0.36 || (q > up && q < up + 0.45)) both({ x: -0.2, z: 2.5, e: -0.25 }); else if (down) both({ x: 0, z: 1.5, e: 0 });
        if (down && !fast) { const k = hold(q, 0.95, 1.7, 0.14); s.lx = Math.max(s.lx, 0.3 * k); look = k * 0.75 * sin((q - 0.95) * 5.2); closed = q < 0.95 ? 1 : 0; }
        if (q > up) { glad = 1; mouth = 'open'; } else mouth = down ? 'oh' : 'smile';
        if (fast && q > up + 0.4) wave(q - up - 0.4);
        if (q > 0.42 && !s.dust) { s.dust = true; puff(5); }
      }
    }
    function wave(q) { const w = want[1]; w.x = -0.15; w.z = 2.35 + sin(q * 11) * 0.28 * hold(q, 0.1, 1.2); w.e = -0.25; armK = 13; roll += sin(q * 5.5) * 0.05; }

    if (h.act !== 'fold' && h.lookAt && A !== 'death') {
      const p = h.lookAt, r = h.root.position, a = angleDelta(h.root.rotation.y, Math.atan2(p.x - r.x, p.z - r.z)), d = Math.hypot(p.x - r.x, p.z - r.z);
      if (Math.abs(a) < 1.9) { turn = clamp(a, -0.95, 0.95); nod += clamp(-(p.y + 1.35 - r.y - 1.12) / Math.max(d, 1), -0.32, 0.25); }
    } else if (!h.act && (A === 'idle')) turn = sin(t * 0.31) * sin(t * 0.13 + 2) * 0.6;
    if (h.act === 'fold') turn = look;
    if (mood === 'angry') { brow = Math.max(brow, 1); if (mouth === 'smile') mouth = 'worry'; } else if (mood === 'happy') glad = 1; else if (mood === 'hurt') { closed = Math.max(closed, 0.8); if (mouth === 'smile') mouth = 'oh'; }

    // springs, in small even steps so that a slow computer sees the same movement
    const ground = 0; let left = dt; while (left > 1e-5) {
      const q = Math.min(left, STEP); left -= q;
      s.foldV += ((fold - s.fold) * 520 - s.foldV * 26) * q; s.fold += s.foldV * q;
      const f = clamp(s.fold, -0.2, 1.05), y = SIZE.hip * (1 - 0.62 * Math.max(0, f)) + SIZE.belly * (1 - (1 - FLAT) * f), v = (y - s.headY) / q; s.headY = y;
      // the lid: carried up by the head, let go when the head stops or drops away under it
      const free = s.lidY > 0.003 || v < -1.1; s.lidV = free ? s.lidV - 9.8 * q : Math.max(v, 0); if (free) s.lidY += (s.lidV - v) * q; else if (v > 0.5) s.lidY = 0.0031;
      if (s.lidY <= ground) { if (free && s.lidV - v < -0.5) { s.landed = 1; s.lidV = v - (s.lidV - v) * 0.22; } else s.lidV = Math.max(v, 0); s.lidY = 0; }
      if (s.lidY > 0.34) { s.lidY = 0.34; s.lidV = Math.min(s.lidV, v); }
      s.tasV += (-s.tas * 60 - s.tasV * 4 + roll * 30 - s.lidV * 2.2) * q; s.tas += s.tasV * q;
    }
    s.landed *= Math.exp(-dt * 11); s.spin *= Math.exp(-dt * 2.6);
    const k = 1 - Math.exp(-dt * 7), f = clamp(s.fold, -0.2, 1.05), F = Math.max(0, f);
    s.yaw += (turn - s.yaw) * (h.act === 'fold' ? 1 - Math.exp(-dt * 16) : k); s.nod += (nod - s.nod) * k; s.lx *= Math.exp(-dt * 6);

    // ---- put it all in place
    const hipY = SIZE.hip * (1 - 0.62 * F) + hop, thick = 1 + 0.2 * F - 0.1 * Math.min(0, f) * -1;
    B.hip.position.y = hipY; B.hip.rotation.set(pitch, 0, roll); B.belly.scale.set(thick, 1 - (1 - FLAT) * f, thick); B.top.position.y = 0.04 + SIZE.belly * (1 - (1 - FLAT) * f); B.top.rotation.set(-pitch * 0.6, 0, -roll * 0.7);
    B.head.rotation.set(s.nod, s.yaw, 0); const step = A === 'walk' || A === 'run' ? (A === 'run' ? 1.5 : 1) : 0;
    B.feet.forEach((o, i) => { const p = s.phase + i * Math.PI, lift = Math.max(0, sin(p)) * step; o.position.y = lift * 0.075; o.position.z = 0.02 + Math.cos(p) * 0.115 * step; o.rotation.x = lift * -0.35; o.rotation.y = (i ? -1 : 1) * 0.16;
      const l = B.legs[i], top = hipY - 0.03; l.position.y = o.position.y + 0.09; l.scale.y = Math.max(0.03, top - l.position.y); l.position.z = o.position.z * 0.5; });
    const down = Math.max(0, F - 0.55) / 0.45;
    B.lidAt.position.y = SIZE.face + 0.012 + s.lidY + s.lx * 0.3; B.head.position.y = 0.055 - down * 0.17 + s.lx * 0.35;       // folded, the glass goes down into the collar B.lid.rotation.set(-0.15 + 0.12 * down - s.lx * 0.5 + s.lidY * 0.5, s.spin, 0.05 + roll * 0.8 + s.lidY * 0.4); const sq = 1 - s.landed * 0.16; B.lid.scale.set(1 + s.landed * 0.05, sq, 1 + s.landed * 0.05);
    B.tassel[0].rotation.set(s.tas * 0.7 + 0.15, 0, s.tas); B.tassel[1].rotation.set(s.tas * 0.5, 0, s.tas * 0.7);
    B.arms.forEach((a, i) => { const c = arms[i], w = want[i], e = 1 - Math.exp(-dt * armK); for (const n of ['x', 'z', 'e', 'y']) c[n] += (w[n] - c[n]) * e; a.up.rotation.set(c.x, 0, a.s * c.z); a.low.rotation.set(c.e, 0, a.s * -Math.min(0.5, c.z * 0.55)); a.hand.rotation.set(0.1, 0, a.s * 0.1); });

    // ---- the face
    if ((s.blinkT -= dt) < 0) { s.blinkT = 1.8 + Math.random() * 3.6; s.blink = 1; } s.blink = Math.max(0, s.blink - dt * 6.5);
    const lidded = Math.max(closed, s.blink > 0 ? sin(s.blink * Math.PI) : 0), smile = glad > 0.5 && closed < 0.5;
    B.eyes.forEach((e, i) => { e.visible = !smile; e.scale.y = Math.max(0.12, 1 - lidded * 0.9); e.position.set(0, 0, 0); B.arcs[i].visible = smile; B.brows[i].rotation.z = 0; const b = B.brows[i].children[0]; b.rotation.z = (i ? -1 : 1) * -0.45 * brow; b.position.y = (smile ? 0.012 : 0) - lidded * 0.012 + Math.max(0, -brow) * 0.012; });
    show(mouth);
    // ---- the light: low by day, warm by night, a breath of a flame in it
    s.dark += (night - s.dark) * Math.min(1, dt * 2); s.glow += ((0.93 + 0.07 * sin(t * 6.1) * sin(t * 2.7)) * flicker - s.glow) * Math.min(1, dt * 14);
    const g = s.glow; B.cloth.emissiveIntensity = lerp(0.12, 0.66, s.dark) * g; B.glass.emissiveIntensity = lerp(0.1, 0.55, s.dark) * g; B.halo.material.opacity = 0.42 * s.dark * g; B.pool.material.opacity = 0.34 * s.dark * g; B.halo.position.y = hipY + 0.3 * (1 - F * 0.6); B.halo.visible = B.pool.visible = s.dark > 0.02;
  }
  function puff(count) { const p = h.root.position; try { G.sys.fx.spawn('dust', { x: p.x, y: p.y + 0.08, z: p.z, count, scale: 0.8 }); } catch (_) { /* only looks */ } }
  h.state = s;
  return h;
}
