// monsters/lowlands/marsh.js — bodies and motion of the marsh monsters: Lillop, Tottereed, Mirebellow.
// ANIM(e, rig, a): a.t time, a.ph step phase, a.mv 0..1 walking, a.wu 0..1 warning, a.act 0..1 blow under way, a.st 1..0 just struck, a.sg reeling.
// f = feel(rig, e, a): what the body remembers (kit.js). f.once(word) tells impact.js of a moment: a foot down, a leg stuck, a body on the ground.
import { sin, cos, abs, min, max, PI, TAU, clamp01, ease, ball, bead, rod, ring, turned, tube, part, fade, tools, look, squash, feel, vanish, habit, swell } from './kit.js';

export const BUILD = {}, ANIM = {};
const rest = (e) => (e.state === 'recover' && e._atk ? clamp01(e.stateT / e._atk.recover) : 1);     // 0..1 through its recovery
const gone = (e) => (e._dying ? clamp01(e._deathT / e._deathDur) : 0);
/** Up, over and down again: a hop from 0 to 1. */
const hop = (x) => (x > 0 && x < 1 ? 4 * x * (1 - x) : 0);

// ---------------------------------------------------------------- Lillop: a pond-water dumpling under a lily pad
BUILD.lillop = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.feet = [-1, 1].map((s) => k.mesh(rig.root, 'foot', () => [part(ball, '#2f9d86', { y: 0.05, z: 0.05, sx: 0.13, sy: 0.075, sz: 0.17 })], s * 0.2, 0, 0.16));
  p.body = k.group(rig.root);
  k.mesh(p.body, 'body', () => [
    fade(turned([[0, 0.03], [0.3, 0.03], [0.5, 0.14], [0.54, 0.32], [0.46, 0.53], [0.28, 0.69], [0, 0.74]]), '#35b59c', '#a4f2d2', 0.05, 0.62),
    part(ball, '#e4fff0', { y: 0.21, z: 0.2, sx: 0.4, sy: 0.17, sz: 0.36 }),
  ]);
  k.plain(p.body, 'face', () => [
    ...[-1, 1].map((s) => part(ball, '#ff8fb0', { x: s * 0.35, y: 0.3, z: 0.415, sx: 0.078, sy: 0.046, sz: 0.03, ry: s * 0.7 })),
    part(bead, '#ffffff', { x: -0.33, y: 0.555, z: 0.2, sx: 0.075, sy: 0.05, sz: 0.03, ry: -0.9, rx: -0.6 }), part(bead, '#ffffff', { x: -0.42, y: 0.46, z: 0.17, s: 0.026 }),
    ...[[-0.45, 0.2, 0.24, 0.032], [0.47, 0.24, 0.2, 0.04], [0.41, 0.15, 0.32, 0.022], [-0.36, 0.13, 0.36, 0.02]].map(([x, y, z, r]) => part(bead, '#c9ffec', { x, y, z, s: r })),       // bubbles in the pond water
  ]);
  k.eyes(p.body, { x: 0.19, y: 0.42, z: 0.468, r: 0.104, brow: '#2f9d86', turn: 0.38, iris: '#2f9fa8' });
  k.mouth(p.body, { y: 0.295, z: 0.558, w: 0.06 });
  p.fins = [-1, 1].map((s) => { const g = k.group(p.body, s * 0.48, 0.3, 0.04); k.mesh(g, 'fin' + s, () => [part(ball, '#46c2a6', { x: s * 0.1, y: -0.04, sx: 0.15, sy: 0.06, sz: 0.1, rz: s * -0.5 })]); return g; });
  p.hat = k.group(p.body, 0, 0.67, -0.02);
  k.mesh(p.hat, 'hat', () => {
    const pad = turned([[0, -0.02], [0.3, -0.02], [0.6, 0.04], [0.75, 0.16], [0.765, 0.21], [0.725, 0.2], [0.58, 0.11], [0.3, 0.06], [0, 0.055]], 38, PI + 0.24, TAU - 0.48), out = [fade(pad, '#2f7f4e', '#86cc62', -0.02, 0.2)];
    for (let i = 0; i < 7; i++) { const a = PI + 0.62 + i * 0.84; out.push(part(tube([[0, 0.07, 0], [sin(a) * 0.32, 0.075, cos(a) * 0.32], [sin(a) * 0.64, 0.152, cos(a) * 0.64]], (u) => 0.019 * (1.1 - u), 10, 6), '#c2ec8e')); }
    return out;
  });
  const petal = () => turned([[0, 0], [0.075, 0.05], [0.085, 0.13], [0.04, 0.23], [0, 0.27]], 14, 0, TAU, 14);
  p.bud = k.mesh(p.hat, 'bud', () => { const q = petal(), out = [part(q, '#ffd0e0', { s: 1.05 })]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; out.push(part(q, i % 2 ? '#ff7fb0' : '#ff9fc4', { x: sin(a) * 0.065, z: cos(a) * 0.065, y: -0.01, s: 0.86, rx: cos(a) * 0.34, rz: -sin(a) * 0.34 })); } return out; }, 0, 0.06, 0);
  p.bloom = k.mesh(p.hat, 'bloom', () => {                                                       // the flower springs open before a blow
    const q = petal(), out = [part(ball, '#ffd45e', { y: 0.07, sx: 0.1, sy: 0.07, sz: 0.1 })];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; out.push(part(q, i % 2 ? '#ff5f9e' : '#ff86b8', { x: sin(a) * 0.07, z: cos(a) * 0.07, s: 1.18, rx: cos(a) * 1.05, rz: -sin(a) * 1.05 })); }
    return out;
  }, 0, 0.06, 0);
  p.bloom.visible = false;
  p.dew = k.plain(p.hat, 'dew', () => [part(ball, '#d8fbff', { sx: 0.055, sy: 0.045, sz: 0.055 }), part(bead, '#ffffff', { x: -0.015, y: 0.03, z: 0.025, s: 0.014 })], 0, 0.13, 0.4);
  p.small = [...p.feet, p.dew];
  p.water = k.light(p.hat, 'water', () => [part(ball, '#ffffff', {})], '#5fc9ff', 0, 0.3, 0.05); p.water.material.blending = 1;      // what it is about to pour over somebody
};
ANIM.lillop = (e, rig, a) => {
  const p = rig.p, f = feel(rig, e, a), id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), hit = a.act ? 1 : 0, busy = e.state === 'windup' || hit;
  const beat = sin(a.t * 3.2), pat = a.ph * 1.1; let lift = 0, wave = 0, tall = 1 + beat * 0.035 + f.wob;
  // it patters along, stretching and gathering
  tall += sin(pat * 2) * 0.09 * a.mv; lift += abs(sin(pat)) * 0.12 * a.mv; p.body.rotation.x += (0.12 + 0.08 * sin(pat * 2)) * a.mv; p.body.rotation.z += sin(pat) * 0.14 * a.mv;
  for (let i = 0; i < 2; i++) { const q = sin(pat + i * PI); p.feet[i].position.z += q * 0.13 * a.mv; p.feet[i].position.y += max(0, cos(pat + i * PI)) * 0.1 * a.mv; }
  // somebody is there: a jump with both fins up
  if (f.seen < 1) { const j = clamp01(f.seen * 1.5); lift += 0.42 * hop(j); tall += 0.2 * sin(j * PI) - 0.2 * hop((f.seen - 0.66) * 3); wave = 1.2 * hop(f.seen); }
  // left alone it dances from side to side, or tilts the pad to see what is on it
  const jig = habit(e, a, 7.3, 2.2), peek = habit(e, a, 11, 2.4, 5);
  if (jig) { const w = swell(jig), q = jig * TAU * 4; p.body.rotation.z += sin(q) * 0.2 * w; lift += abs(sin(q)) * 0.1 * w; wave += 0.7 * w * (0.6 + 0.4 * sin(q * 2)); p.body.rotation.y += sin(q * 0.5) * 0.35 * w; }
  if (peek) { const w = swell(peek); p.hat.rotation.x -= 0.45 * w; p.hat.position.y += 0.07 * w; p.body.rotation.x -= 0.18 * w; wave += 0.5 * w; }
  // blows
  let pour = 0, open = 0;
  if (busy) open = ease(a.wu * 2.4 - 0.4); if (hit) open = 1;
  if (id === 'tip') {                                                                              // the pad fills with water, leans back, and is emptied over you
    pour = e.state === 'windup' ? u : 0; p.hat.rotation.x += -0.8 * u * (1 - hit) * (e.state === 'windup' ? 1 : 0) + 1.35 * a.st; p.hat.position.y += 0.08 * u + 0.16 * a.st; p.body.rotation.x += -0.28 * (e.state === 'windup' ? u : 0) + 0.45 * a.st; tall += 0.16 * (e.state === 'windup' ? u : 0) - 0.16 * a.st; wave = max(wave, 0.9 * (e.state === 'windup' ? u : 0));
  } else if (id === 'skid') {                                                                      // it presses itself flat, scrapes with its feet, and shoots off on its belly
    const r = rest(e); if (e.state === 'windup') { tall -= 0.42 * u; p.body.rotation.x -= 0.2 * u; p.body.position.z -= 0.16 * u; p.body.position.x += sin(a.t * 45) * 0.022 * u; for (let i = 0; i < 2; i++) p.feet[i].position.z += sin(a.t * 30 + i * PI) * 0.14 * u; }
    if (hit) { tall -= 0.4; p.body.rotation.x += 0.5; p.hat.position.y += 0.16; p.hat.rotation.x -= 0.5; wave = -0.8; }
    if (e.state === 'recover') { const w = 1 - ease(r * 1.15 - 0.1); p.body.rotation.y += sin(r * 11) * 1.1 * w; p.hat.rotation.z += 0.6 * w; p.hat.position.x += 0.14 * w; p.body.rotation.z += sin(a.t * 9) * 0.14 * w; }
  } else if (id === 'bonk') {                                                                      // up on a leap, and down on you hat first
    if (e.state === 'windup') { const crouch = ease(a.wu * 2.6), up = ease(a.wu * 1.9 - 0.75); tall += -0.32 * crouch * (1 - up) + 0.24 * up; lift += 0.75 * up; p.body.rotation.x -= 0.5 * up; wave = max(wave, 1.1 * up); }
    else { f.once('down'); p.body.rotation.x += 0.95 * a.st; p.body.position.z += 0.3 * a.st; tall -= 0.36 * a.st; }
  }
  if (a.sg) { wave = max(wave, 0.5 * a.sg); }
  // the fall: the pad flies off, the water splashes flat, and the pad sails down on top like a leaf
  if (dk) {
    const s = ease(dk * 3.2), up = clamp01(dk / 0.72); lift += 0.35 * hop(dk * 4.2); if (dk > 0.24) f.once('splat'); tall = 1 + 0.25 * hop(dk * 4) * (1 - s);
    p.hat.position.y += 2.0 * hop(up * 0.94 + 0.03); p.hat.rotation.y += dk * 9; p.hat.rotation.x += sin(dk * 13) * 0.5 * (1 - dk); p.hat.position.x += sin(dk * 9) * 0.35 * (1 - up); wave = 1.3; open = 1; for (const q of p.feet) q.visible = false;
  }
  squash(p.body, max(0.2, tall)); p.body.position.y += lift; for (const q of p.feet) q.position.y += lift * 0.96;
  if (dk) { const s = ease(dk * 3.2), B = p.body.scale, y = 1 - 0.8 * s, x = 1 + 0.5 * s; B.y *= y; B.x *= x; B.z *= x; p.hat.scale.set(1 / x, 1 / y, 1 / x); p.hat.position.y = 0.67 + (p.hat.position.y - 0.67) / y; }       // a puddle, but the pad keeps its shape
  // pad and flower come after the body
  p.hat.rotation.z += f.lag('hz', -p.body.rotation.z * 0.9, 90, 7); p.hat.rotation.x += f.lag('hx', -p.body.rotation.x * 0.45, 90, 8); p.hat.position.y += max(-0.02, f.lag('hy', lift, 130, 9) - lift) * 0.5;
  if (!dk) p.hat.position.y += 0.2 * min(0.8, abs(p.hat.rotation.x) + abs(p.hat.rotation.z));                     // a tilted pad rides on the crown, not in it
  p.bloom.visible = open > 0.05; p.bud.visible = !p.bloom.visible; if (p.bloom.visible) p.bloom.scale.multiplyScalar(0.35 + 0.65 * open + 0.25 * hop(open)); p.bud.rotation.z += f.lag('bud', p.hat.rotation.z * -1.2, 140, 6);
  const roll = a.t * 0.7 + e.id; if (pour || dk) p.dew.visible = false; p.dew.position.x = sin(roll) * 0.34 - p.hat.rotation.z * 0.5; p.dew.position.z = cos(roll * 1.3) * 0.22 + 0.18;
  p.water.visible = pour > 0.05; if (p.water.visible) { const w = 0.34 * pour; p.water.scale.set(w * (1 + 0.1 * sin(a.t * 17)), w * (0.85 + 0.1 * cos(a.t * 17)), w); p.water.position.y = 0.16 + w * 0.8; }
  for (let i = 0; i < 2; i++) p.fins[i].rotation.z += (i ? 1 : -1) * (sin(a.t * 3.2 + 1) * 0.12 + 0.35 * a.mv * sin(a.ph * 2 + i) + wave);
  if (dk) vanish(rig, f, dk);
  look(rig, e, a);
};

// ---------------------------------------------------------------- Tottereed: a round body on three long reeds
const TURN = 0.62, STILT = [TURN, TURN + TAU / 3, TURN - TAU / 3], HIP = 1.72;
BUILD.tottereed = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.body = k.group(rig.root, 0, HIP, 0);
  k.mesh(p.body, 'body', () => {
    const out = [fade(turned([[0, -0.46], [0.22, -0.43], [0.5, -0.22], [0.59, 0.07], [0.48, 0.35], [0.25, 0.56], [0.12, 0.69], [0.1, 0.78], [0, 0.8]]), '#b9652f', '#ffcf7c', -0.42, 0.5), part(ball, '#fff3d6', { y: -0.1, z: 0.2, sx: 0.42, sy: 0.31, sz: 0.41 })];
    for (const y of [0.55, 1.35, 2.1, 2.9, 3.7, 5.78]) out.push(part(tube([[sin(y) * 0.2, 0.6, cos(y) * 0.2], [sin(y) * 0.43, 0.38, cos(y) * 0.43], [sin(y) * 0.555, 0.1, cos(y) * 0.555]], (q) => 0.03 * sin(q * PI) + 0.004, 12, 7), '#a2542a'));      // the seams of an onion
    for (let i = 0; i < 6; i++) { const y = i / 6 * TAU + 0.4; out.push(part(tube([[sin(y) * 0.1, 0.68, cos(y) * 0.1], [sin(y) * 0.27, 0.7, cos(y) * 0.27], [sin(y) * 0.42, 0.52, cos(y) * 0.42]], (q) => 0.075 * sin(PI * (0.25 + q * 0.75)) + 0.006, 12, 8), i % 2 ? '#7fae46' : '#9ccc5a')); }       // a ruff of leaves
    return out;
  });
  k.plain(p.body, 'face', () => [part(ball, '#30182b', { y: -0.07, z: 0.612, sx: 0.05, sy: 0.038, sz: 0.022 }), ...[-1, 1].map((s) => part(ball, '#ff8d7a', { x: s * 0.4, y: -0.11, z: 0.43, sx: 0.072, sy: 0.045, sz: 0.028, ry: s * 0.75 }))]);
  k.eyes(p.body, { x: 0.255, y: 0.08, z: 0.515, r: 0.122, brow: '#7a3d1e', turn: 0.46, iris: '#d9702c' });
  k.mouth(p.body, { y: -0.2, z: 0.6, w: 0.07 });
  p.tuft = k.group(p.body, 0, 0.74, 0);
  k.mesh(p.tuft, 'tuft', () => {
    const cat = turned([[0, 0], [0.085, 0.03], [0.108, 0.15], [0.108, 0.38], [0.08, 0.48], [0, 0.51]], 16, 0, TAU, 18), leaf = (a, h) => part(tube([[0, 0, 0], [sin(a) * 0.14, h * 0.6, cos(a) * 0.14], [sin(a) * 0.4, h * 0.86, cos(a) * 0.4]], (q) => 0.045 * (1 - q) + 0.005, 12, 7), '#9ccc5a');
    return [part(rod, '#7fae46', { y: 0.06, sx: 0.034, sy: 0.2, sz: 0.034 }), fade(cat.translate(0, 0.12, 0), '#5a2f22', '#a5663c', 0.12, 0.62), part(rod, '#e2c878', { y: 0.7, sx: 0.015, sy: 0.2, sz: 0.015 }), leaf(0.9, 0.5), leaf(3, 0.62), leaf(5, 0.46)];
  });
  p.fluff = k.mesh(p.tuft, 'fluff', () => Array.from({ length: 8 }, (_, i) => { const y = i * 2.4, h = 0.18 + i * 0.055; return part(ball, i % 2 ? '#fff9ec' : '#ffe9c2', { x: sin(y) * 0.13, y: h, z: cos(y) * 0.13, s: 0.14 + 0.03 * sin(i * 2) }); }));     // the cattail gone to seed
  p.fluff.visible = false;
  p.gust = k.light(rig.root, 'gust', () => [0, 1, 2].map((i) => { const y0 = i / 3 * TAU; return part(tube(Array.from({ length: 9 }, (_, j) => { const y = y0 + j / 8 * 1.5; return [sin(y) * 2.2, 0.28 + 0.1 * i + 0.1 * sin(j), cos(y) * 2.2]; }), (q) => 0.075 * sin(q * PI) + 0.004, 24, 7), '#ffffff'); }), '#fff0c8');
  p.legs = STILT.map((y) => {
    const out = k.group(rig.root, sin(y) * 0.32, HIP - 0.16, cos(y) * 0.32); out.rotation.y = y; rig.nodes[rig.nodes.length - 1].ry = y; out.rotation.order = 'YXZ';
    k.mesh(out, 'thigh', () => [part(ball, '#a2542a', { s: 0.125 }), part(tube([[0, 0, 0], [0, 0.2, 0.26], [0, 0.13, 0.5]], (q) => 0.074 - 0.012 * q, 14, 10), '#a9d062'), part(ball, '#5f8f38', { y: 0.13, z: 0.5, s: 0.1 }), part(tube([[0, 0.18, 0.5], [0, 0.36, 0.6], [0, 0.4, 0.78]], (q) => 0.05 * sin(PI * (0.2 + q * 0.8)) + 0.004, 10, 7), '#9ccc5a')]);
    const shin = k.group(out, 0, 0.13, 0.5);
    k.mesh(shin, 'shin', () => [fade(tube([[0, 0, 0], [0, -0.8, 0.12], [0, -1.68, 0.05]], (q) => 0.064 - 0.008 * q, 16, 10), '#6d9a3e', '#b9dc70', -1.6, -0.1), ...[[-0.62, 0.105], [-1.14, 0.105]].map(([h, z]) => part(ring, '#5f8f38', { y: h, z, s: 0.066, rx: PI / 2 })), part(turned([[0, -0.1], [0.085, -0.06], [0.12, 0.03], [0.065, 0.13], [0, 0.15]], 16, 0, TAU, 14), '#5d4235', { y: -1.6, z: 0.055 })]);
    return { out, shin };
  });
};
ANIM.tottereed = (e, rig, a) => {
  const p = rig.p, f = feel(rig, e, a), id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), warn = e.state === 'windup', hit = a.act ? 1 : 0, r = rest(e), sway = sin(a.t * 1.7) * 0.06, B = p.body, step = a.ph * 0.8;
  let fluff = 0, gust = 0, tall = 1 + sin(a.t * 3.4) * 0.03 + f.wob;
  B.position.x += sway + sin(step) * 0.13 * a.mv; B.position.y += sin(a.t * 3.4) * 0.035 + abs(sin(step)) * 0.13 * a.mv; B.rotation.z -= sway * 1.8 + sin(step) * 0.2 * a.mv; B.rotation.x += 0.1 * a.mv;
  for (let i = 0; i < 3; i++) { const q = sin(step + i * TAU / 3); p.legs[i].out.rotation.x -= max(0, q) * 0.62 * a.mv; p.legs[i].shin.rotation.x += max(0, q) * 0.85 * a.mv; p.legs[i].out.rotation.y += cos(step + i * TAU / 3) * 0.18 * a.mv; }
  if (f.seen < 1) { const w = hop(f.seen); B.position.y += 0.34 * w; tall += 0.14 * w; B.position.z -= 0.18 * w; }                                                        // it starts back on its toes
  const shake = habit(e, a, 8.1, 1.9), gaze = habit(e, a, 12.3, 2.8, 5);
  if (shake) { const w = swell(shake), L = p.legs[2]; L.out.rotation.x -= 0.7 * w; L.shin.rotation.x += 0.9 * w + sin(a.t * 26) * 0.22 * w; B.rotation.z -= 0.2 * w; B.position.x += 0.14 * w; }                  // mud on a foot
  if (gaze) { const w = swell(gaze); B.rotation.y += sin(gaze * TAU) * 0.75 * w; B.rotation.x -= 0.12 * w; B.position.y += 0.1 * w; }
  if (id === 'spike') {                                                                        // the front reed draws up high, stabs, and sticks
    const L = p.legs[0], stuck = e.state === 'recover' ? 1 - ease(r * 3.2 - 2.2) : 0, down = max(hit, stuck), w = warn ? u : 0, tug = stuck * max(0, sin(r * 30)) * (r > 0.18 ? 1 : 0), shiver = sin(a.t * 48) * 0.05 * ease(a.wu * 3 - 2) * w;
    if (down) f.once('down'); if (e.state === 'recover' && r > 0.72) f.once('free');
    L.out.rotation.y -= TURN * max(w, down); L.out.position.x -= sin(TURN) * 0.32 * max(w, down); L.out.rotation.x += -1.35 * w - 0.05 * down + shiver; L.shin.rotation.x += 1.75 * w - 0.9 * down; L.out.position.z += 0.55 * down; L.out.position.y += 0.18 * w - 0.25 * down;
    B.rotation.x += -0.4 * w + 0.42 * down - tug * 0.5; B.position.z += -0.26 * w + 0.36 * down - tug * 0.16; B.position.y += 0.1 * w - 0.28 * down + tug * 0.12; tall += 0.1 * w - 0.16 * a.st + tug * 0.14; L.shin.rotation.x += tug * 0.08;
  } else if (id === 'twirl') {                                                                 // it winds itself up the other way, then lets go
    if (warn) { B.position.y -= 0.42 * u; tall -= 0.18 * u; B.rotation.y -= 1.5 * u; for (const L of p.legs) { L.out.rotation.x += 0.28 * u; L.shin.rotation.x -= 0.4 * u; } }
    if (hit) { rig.root.rotation.y += a.act * TAU * 3; gust = min(1, a.act * 6, (1 - a.act) * 5); for (const L of p.legs) { L.out.rotation.x -= 0.5; L.shin.rotation.x -= 0.62; } B.position.y += 0.24; tall += 0.1; for (let i = 0; i < 5; i++) if (a.act > i * 0.2) { f.once('sweep' + i); } }
    if (e.state === 'recover') { const w = 1 - ease(r); rig.root.rotation.z += sin(r * 15) * 0.17 * w; rig.root.rotation.x += cos(r * 15) * 0.13 * w; B.rotation.y += sin(r * 9) * 0.6 * w; }
  } else if (id === 'fluff') {                                                                 // the cattail goes to seed and is shaken out
    const s = hit ? 1 : warn ? u : 0; fluff = s; if (hit) fluff = 1 - 0.6 * a.act; B.position.y -= 0.16 * (warn ? u : 0); B.rotation.x += -0.22 * (warn ? u : 0) + (hit ? 0.28 + 0.2 * sin(a.t * 24) : 0); p.tuft.rotation.z += sin(a.t * 30) * 0.34 * s * (warn ? a.wu : 1);
  }
  if (dk) {                                                                                    // one reed after another gives way; the body drops, bounces and rolls over
    const g = [ease(dk * 5), ease(dk * 5 - 0.8), ease(dk * 5 - 1.5)], fall = clamp01(dk / 0.42), bounce = hop((dk - 0.42) / 0.2) * 0.42 + hop((dk - 0.62) / 0.13) * 0.14; if (dk > 0.1) f.once('knee'); if (dk > 0.42) f.once('thud');
    for (let i = 0; i < 3; i++) { p.legs[i].out.rotation.x += 0.5 * g[i]; p.legs[i].shin.rotation.x -= 1.95 * g[i]; p.legs[i].out.position.y -= 1.28 * ease(dk * 2.4 - 0.05); p.legs[i].out.position.x += sin(STILT[i]) * 0.3 * fall; }
    B.position.y += -1.26 * fall * fall + bounce; B.rotation.z += 0.35 * g[1] * (1 - fall) - 1.25 * ease((dk - 0.42) * 3.2); B.rotation.x += 0.25 * fall; B.position.x += 0.35 * ease((dk - 0.42) * 3); tall += -0.34 * hop((dk - 0.38) / 0.2); fluff = ease((dk - 0.4) * 5) * (1 - ease((dk - 0.6) * 3.4));
    vanish(rig, f, dk);
  }
  squash(B, max(0.4, tall));
  p.tuft.rotation.z += f.lag('tz', -B.rotation.z * 1.5 - f.x * f.hurt * 0.6, 70, 5) + sin(a.t * 1.7 - 0.7) * 0.06; p.tuft.rotation.x += f.lag('tx', -B.rotation.x * 1.1, 70, 5);
  if (id === 'spike' && (hit || (e.state === 'recover' && r < 0.08))) f.swing('leg', p.legs[0].shin, [0, -0.3, 0.05], [0, -1.68, 0.06], '#fff0c0');
  p.fluff.visible = fluff > 0.04; if (p.fluff.visible) p.fluff.scale.multiplyScalar(0.3 + 1.0 * fluff + 0.05 * sin(a.t * 30));
  p.gust.visible = gust > 0.02; if (p.gust.visible) { p.gust.material.opacity = 0.75 * gust; p.gust.rotation.y = -a.t * 3; p.gust.scale.setScalar(0.85 + 0.25 * gust); }
  look(rig, e, a);
};

// ---------------------------------------------------------------- Mirebellow: a squeezebox that crawls
const FOLDS = 6, WIDE = [0.62, 0.72, 0.75, 0.7, 0.59, 0.43];
BUILD.mirebellow = (rig, def) => {
  const k = tools(rig, def), p = rig.p;
  p.all = k.group(rig.root);
  p.folds = [];
  for (let i = 0; i < FOLDS; i++) {
    const g = k.group(p.all, 0, 0.64, 0.42 - i * 0.27), w = WIDE[i];
    k.mesh(g, 'fold' + i, () => {
      const f = turned([[0.3, -0.165], [w * 0.8, -0.16], [w * 0.98, -0.075], [w, 0], [w * 0.98, 0.075], [w * 0.8, 0.16], [0.3, 0.165]], 34, 0, TAU, 19).rotateX(PI / 2).scale(1, 1, 0.9), out = [i % 2 ? fade(f, '#8c62c4', '#d6b4ff', -w * 0.7, w * 0.9) : fade(f, '#55379a', '#9a74dc', -w * 0.7, w * 0.9)];
      out.push(part(turned([[0, -0.1], [w * 0.5, -0.12], [w * 0.62, 0], [w * 0.5, 0.12], [0, 0.1]], 16, 0, TAU, 12), '#ffe2ee', { rx: PI / 2, y: -w * 0.42, sz: 0.8 }));
      if (i % 2 === 0) for (const s of [-1, 0, 1]) out.push(part(bead, '#ffc94f', { x: sin(s * 0.75) * w * 0.99, y: cos(s * 0.75) * w * 0.99, s: s ? 0.062 : 0.078 }));       // brass studs over its back
      else for (const s of [-1, 1]) out.push(part(bead, '#5fd0d8', { x: sin(s * 1.15) * w * 0.985, y: cos(s * 1.15) * w * 0.985, sx: 0.045, sy: 0.075, sz: 0.09, rz: -s * 1.15 }));            // and sound holes along its sides
      return out;
    });
    p.folds.push(g);
  }
  p.tail = k.mesh(p.folds[FOLDS - 1], 'tail', () => [part(turned([[0, 0], [0.18, 0.03], [0.19, 0.12], [0.11, 0.2], [0.15, 0.3], [0.1, 0.39], [0, 0.4]], 18, 0, TAU, 20), '#ffc94f', { rx: -PI / 2 })], 0, 0.06, -0.1);
  p.head = k.group(p.all, 0, 0.72, 0.74);
  k.mesh(p.head, 'head', () => [fade(part(ball, null, { sx: 0.63, sy: 0.57, sz: 0.5 }), '#6a48b4', '#c19cf4', -0.4, 0.5), part(ball, '#ffe8f2', { y: -0.2, z: 0.1, sx: 0.49, sy: 0.33, sz: 0.42 }), part(ball, '#e3cbff', { x: -0.2, y: 0.46, z: 0.2, sx: 0.12, sy: 0.05, sz: 0.08, rz: 0.4 })]);
  p.feelers = [-1, 1].map((s) => { const g = k.group(p.head, s * 0.26, 0.44, -0.02); k.mesh(g, 'feeler' + s, () => [part(tube([[0, 0, 0], [s * 0.13, 0.24, -0.02], [s * 0.07, 0.44, 0.06], [-s * 0.05, 0.46, 0.13]], (q) => 0.085 - 0.03 * q, 16, 10), '#ffc94f'), part(ball, '#fff3b8', { x: -s * 0.06, y: 0.46, z: 0.14, s: 0.085 })]); return g; });
  k.eyes(p.head, { x: 0.3, y: 0.14, z: 0.405, r: 0.125, brow: '#4a2f86', turn: 0.52, iris: '#8d4fe0' });
  p.horn = k.group(p.head, 0, -0.12, 0.42);
  k.mesh(p.horn, 'horn', () => [fade(turned([[0, 0], [0.14, 0.0], [0.105, 0.1], [0.12, 0.2], [0.235, 0.32], [0.265, 0.36], [0.225, 0.355], [0.1, 0.22], [0, 0.2]], 24, 0, TAU, 30), '#e8862e', '#ffd676', 0, 0.36).rotateX(PI / 2), part(ring, '#fff0b0', { z: 0.352, s: 0.245 }), part(ball, '#4a1f40', { z: 0.232, sx: 0.12, sy: 0.12, sz: 0.02 })]);
  p.cheeks = [-1, 1].map((s) => k.mesh(p.head, 'cheek', () => [part(ball, '#ff8fb6', { sx: 0.14, sy: 0.12, sz: 0.1 })], s * 0.4, -0.13, 0.27));
  // its voice, to be seen: rings out of the horn, or drawn into it
  p.rings = [0, 1].map((i) => k.light(p.head, 'ring', () => [part(tube(Array.from({ length: 17 }, (_, j) => [sin(j / 16 * TAU), cos(j / 16 * TAU), 0]), 0.055, 40, 7), '#ffffff')], '#9ff0ff', 0, -0.12, 0.8));
};
ANIM.mirebellow = (e, rig, a) => {
  const p = rig.p, f = feel(rig, e, a), id = e._atk ? e._atk.id : '', u = ease(a.wu), dk = gone(e), r = rest(e), warn = e.state === 'windup', hit = a.act ? 1 : 0, w = warn ? u : 0, breath = sin(a.t * 1.9);
  let len = 1 + breath * 0.06, fat = 1 - breath * 0.035 - f.wob * 0.5, arch = 0, drop = 0, puff = 0, wave = 0, flow = 0, flare = 0;
  const step = sin(a.ph * 0.9); len += step * 0.3 * a.mv; arch += max(0, -step) * 0.55 * a.mv; if (a.mv > 0.5) { if (step > 0.95) f.once('step'); else if (step < 0) f.said.delete('step'); }        // an inchworm's step
  if (f.seen < 1) { const q = hop(f.seen); len -= 0.25 * q; fat += 0.12 * q; p.head.position.y += 0.22 * q; p.head.rotation.x -= 0.3 * q; flare += 0.25 * q; }
  const yawn = habit(e, a, 9.7, 2.8), toot = habit(e, a, 13.1, 2.2, 6);
  if (yawn) { const q = swell(yawn); len += 0.3 * q; p.head.rotation.x -= 0.32 * q; p.head.position.y += 0.1 * q; flare += 0.2 * q; }                                                                      // a long stretch
  if (toot) { const q = swell(toot), b = max(0, sin(toot * TAU * 3)); puff = 0.5 * q * b; flare += 0.24 * q * b; len -= 0.12 * q * b; p.head.rotation.z += sin(toot * TAU * 1.5) * 0.2 * q; }                     // three notes to itself
  if (id === 'blast') {                                                                        // in, and in, and in: then everything at once
    const empty = e.state === 'recover' ? 1 - ease(r * 3 - 2) : 0; fat += 0.42 * w; len -= 0.36 * w; puff = 1.15 * w; p.head.rotation.x -= 0.34 * w; p.head.position.z -= 0.1 * w; p.all.position.x += sin(a.t * 50) * 0.03 * ease(a.wu * 2 - 1) * (warn ? 1 : 0); if (warn) flow = -1;
    if (hit) { flow = 1; len += 0.62; fat -= 0.1; p.head.rotation.x += 0.1; p.all.position.z -= 0.12; } flare += 0.12 * w + 0.75 * a.st;
    if (empty) { fat -= 0.24 * empty; len += 0.28 * empty; drop = 0.55 * empty; p.head.rotation.x += 0.3 * empty; p.head.rotation.z += sin(a.t * 3) * 0.1 * empty; wave = sin(a.t * 8) * 0.08 * empty; }
  } else if (id === 'gasp') {
    const empty = e.state === 'recover' ? 1 - ease(r * 3 - 2) : 0; len += 0.22 * w; p.head.rotation.x -= 0.1 * w + 0.16 * hit; if (hit) { flow = -1; fat += 0.45 * a.act; len -= 0.2 * a.act; flare = 0.42 + sin(a.t * 40) * 0.07; puff = 0.8 * a.act; p.all.position.x += sin(a.t * 44) * 0.02 * a.act; }
    if (empty) { fat += 0.18 * empty * (1 - r * 2); drop = 0.4 * empty; wave = sin(a.t * 9) * 0.08 * empty; }
  } else if (id === 'flump') {                                                                 // up like a cat's back, off the ground, and flat
    const up = ease(a.wu * 2 - 1) * (warn ? 1 : 0); arch += 0.95 * w; len -= 0.3 * w; p.all.position.y += 0.85 * up; p.head.rotation.x += 0.25 * w; puff = 0.6 * w; if (hit || e.state === 'recover') { f.once('down'); drop += 0.62 * a.st; fat += 0.22 * a.st; len += 0.2 * a.st; wave = sin(a.st * 20) * 0.1 * a.st; }
  }
  if (dk) {                                                                                    // the air goes out of it: up it flutters, round and round, and down flat
    const fly = clamp01(dk / 0.56), out = ease(fly); if (dk > 0.56) f.once('flop'); fat += 0.3 * hop(dk * 5) - 0.3 * out; len += 0.35 * out; p.all.position.y += 1.15 * hop(fly) ; p.all.rotation.z += sin(fly * TAU * 2) * 0.4 * (1 - fly); p.all.rotation.y += TAU * out; arch = sin(fly * 15) * 0.4 * (1 - fly);
    drop = 0.95 * ease((dk - 0.5) * 7); flare = 0.4 * (1 - fly) + 0.25 * sin(dk * 60) * (1 - fly); flow = dk < 0.56 ? 1 : 0; vanish(rig, f, dk);
  }
  const mid = (FOLDS - 1) / 2;
  for (let i = 0; i < FOLDS; i++) {
    const g = p.folds[i], q = 1 - abs(i - mid) / mid, ripple = 1 + sin(a.t * 3.8 - i * 0.8) * 0.03 + wave * sin(i * 1.7 + a.t * 6);
    g.position.z = -0.25 + (g.position.z + 0.25) * len; g.position.y += arch * q * 0.75 + (fat - 1) * 0.5 - drop * 0.42; g.rotation.x += (i - mid) * -0.16 * arch; g.rotation.z += sin(a.t * 1.3 - i * 0.6) * 0.03;
    g.scale.x *= fat * ripple * (1 + 0.3 * drop); g.scale.y *= fat * ripple * (1 - drop * 0.72); g.scale.z *= max(0.72, len);
  }
  p.tail.rotation.y += sin(a.t * 3.1) * 0.35; p.tail.rotation.x += sin(a.t * 2.3) * 0.15;
  p.head.position.z = -0.25 + (p.head.position.z + 0.25) * len; p.head.position.y += -drop * 0.5 + breath * 0.025 + 0.14 * arch; p.head.rotation.y += sin(a.t * 0.8 + e.id) * 0.12 * (e._atk ? 0 : 1); squash(p.head, 1 - 0.3 * drop + 0.04 * breath + f.wob);
  const nod = f.lag('nod', -p.head.rotation.x * 1.2 - f.z * f.hurt * 0.7, 80, 5), tilt = f.lag('tilt', -p.head.rotation.z, 80, 5);
  for (let i = 0; i < 2; i++) { p.feelers[i].rotation.x += nod - 0.35 * w + sin(a.t * 2.2 + i) * 0.07 + drop * 0.7; p.feelers[i].rotation.z += tilt + (i ? -1 : 1) * (0.1 * sin(a.t * 1.6) + 0.5 * drop); }
  p.horn.scale.multiplyScalar(1 + max(-0.3, flare)); p.horn.scale.z *= 1 + 0.35 * a.st; for (const c of p.cheeks) c.scale.multiplyScalar(1 + puff);
  for (let i = 0; i < 2; i++) {
    const g = p.rings[i], on = flow !== 0 && (flow > 0 || a.wu > 0.08 || hit); g.visible = on; if (!on) continue;
    let q = (a.t * (flow > 0 ? 3.2 : 1.7) + i / 2) % 1; if (flow < 0) q = 1 - q; g.position.z = 0.8 + q * (flow > 0 ? 2.6 : 1.5); g.scale.setScalar(0.24 + q * (flow > 0 ? 0.8 : 0.6)); g.material.opacity = (flow > 0 ? 0.8 : 0.55) * sin(PI * (flow > 0 ? 1 - q * 0.9 : q));
  }
  look(rig, e, a);
};
