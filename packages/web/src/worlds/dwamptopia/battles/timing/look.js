// What the timed defence looks and sounds like in the world. Everything is built once and reused: a few signs over enemies about
// to strike, two frozen afterimages of the hero, a flare, and one thin overlay (edge glow, guard bar).
//
// The sign tells the answer by shape as well as colour, so it reads without colour vision:
//   parry - a gold four-point spark; a ring closes on it and touches it as the blow lands. Bright when a press would count.
//   dodge - two rose brackets that slide apart (no blade turns this one)
//   jump  - a teal bar with a tick above it (a wave along the ground)
// Two wooden knocks count it in, evenly: knock, knock, blow (BEATS in rules.js). Each answer has its own voice.
import * as THREE from 'three';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import { G } from '../../../../core.js';
import { canvasTexture } from '../../../../rendering/toon.js';
import { BEATS, TUNE, TINT } from './rules.js';

const GLINT_COL = { parry: '#ffd98a', dodge: '#ff7fb0', jump: '#5fd6e0' };
let scene = null, camera = null, hud = null, vig = null, guardBar = null, word = null;
const tex = {};
const glints = [];                       // pooled sprites
const heard = new Map();                 // threat key -> { last: seconds left when last seen, frame }
let tick = 0, shownT = 0, shownFor = 0, shownK = 0;
const ghosts = [];                       // { root, nodes, mat, t, model }
let ghostModel = null, ghostSrcNodes = null;
let vigT = 0, vigMax = 0;

const reduced = () => G.settings.flashes === 'reduced';
const sfx = (name, o) => { const a = G.sys.audio; if (a && a.play) a.play(name, o); };
const fx = (type, o) => { const f = G.sys.fx; return f && f.spawn ? f.spawn(type, o) : 0; };
const shake = (a, d) => { const f = G.sys.fx; if (f && f.shake) f.shake(a, d); };
const tint = () => TINT[(G.sys.timing && G.sys.timing.element && G.sys.timing.element()) || 'none'] || TINT.none;

function drawRing() {
  return canvasTexture(128, 128, (c, w) => {
    c.clearRect(0, 0, w, w);
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 54, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 5;                                        // four notches, where the spark's points will meet it
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42); c.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); c.stroke(); }
  });
}
function drawFlare() {                                      // a blade-shaped star: long level points, short upright ones
  return canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256); c.translate(128, 128);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    for (const [l, b, r] of [[124, 9, 0], [70, 8, Math.PI / 2], [44, 5, 0.7], [44, 5, -0.7]]) { c.save(); c.rotate(r); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, b * 0.4, 0, b); c.quadraticCurveTo(0, b * 0.4, l, 0); c.quadraticCurveTo(0, -b * 0.4, 0, -b); c.quadraticCurveTo(0, -b * 0.4, -l, 0); c.fill(); c.restore(); }
  });
}
function drawGlint(kind) {
  return canvasTexture(64, 64, (c, w, h) => {
    const col = GLINT_COL[kind];
    c.clearRect(0, 0, w, h);
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'square';
    if (kind === 'parry') {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = i % 2 ? 5 : 30;
        c.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r);
      }
      c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(29, 29, 6, 6);
    } else if (kind === 'dodge') {
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(22, 12); c.lineTo(12, 12); c.lineTo(12, 52); c.lineTo(22, 52); c.stroke();
      c.beginPath(); c.moveTo(42, 12); c.lineTo(52, 12); c.lineTo(52, 52); c.lineTo(42, 52); c.stroke();
    } else {
      c.fillRect(8, 40, 48, 6);
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(20, 30); c.lineTo(32, 18); c.lineTo(44, 30); c.stroke();
    }
  });
}

function makeGlint() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.parry, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.renderOrder = 999; s.visible = false; s.frustumCulled = false;
  const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.ring, transparent: true, depthTest: false, depthWrite: false }));
  r.renderOrder = 998; r.visible = false; r.frustumCulled = false;
  const dark = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.dark, transparent: true, depthTest: false, depthWrite: false, opacity: 0.5 }));   // keeps the sign readable against a bright sky
  dark.renderOrder = 997; dark.visible = false; dark.frustumCulled = false;
  s.userData.ring = r; s.userData.dark = dark;
  scene.add(dark, r, s); glints.push(s);
  return s;
}

const CSS = `
.tm-hud{position:absolute;inset:0;pointer-events:none;z-index:6}
.tm-vig{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 18vmin 4vmin var(--tm-c,#fff)}
.tm-guard{position:absolute;left:50%;top:calc(50% + 58px);transform:translateX(-50%);display:flex;gap:4px;opacity:0;transition:opacity .3s}
.tm-guard i{width:16px;height:4px;background:rgba(14,11,26,.7);box-shadow:0 0 0 1px rgba(255,216,170,.35)}
.tm-guard i.lit{background:#ff9b5a}
.tm-guard.on{opacity:1}
.tm-word{position:absolute;left:50%;top:27%;transform:translateX(-50%);font:700 2em/1 var(--f-display,serif);letter-spacing:.02em;color:#fff6df;text-shadow:0 0 .5em var(--tm-c,#fff),0 2px 0 rgba(20,14,30,.75);opacity:0;white-space:nowrap}
.tm-word.on{animation:tm-word .8s ease-out both}
.tm-word.small{font-size:1.35em}
@keyframes tm-word{0%{opacity:0;transform:translateX(-50%) scale(1.5)}14%{opacity:1;transform:translateX(-50%) scale(1)}70%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-.5em)}}
`;
let flares = [];

export function init(ctx) {
  scene = ctx && ctx.scene; camera = ctx && ctx.camera;
  if (!scene) return;
  for (const k of Object.keys(GLINT_COL)) tex[k] = drawGlint(k);
  tex.ring = drawRing(); tex.flare = drawFlare(); tex.dark = canvasTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(20,14,34,.9)'); g.addColorStop(0.6, 'rgba(20,14,34,.45)'); g.addColorStop(1, 'rgba(20,14,34,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  for (let i = 0; i < 6; i++) makeGlint();
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.flare, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
    f.renderOrder = 1000; f.visible = false; f.frustumCulled = false; f.userData = { t: 0, max: 1, size: 1 }; scene.add(f); flares.push(f);
  }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  hud = document.createElement('div'); hud.className = 'tm-hud';
  hud.innerHTML = '<div class="tm-vig"></div><div class="tm-guard"></div><div class="tm-word"></div>';
  ((ctx && ctx.uiRoot) || document.body).appendChild(hud);
  vig = hud.querySelector('.tm-vig'); guardBar = hud.querySelector('.tm-guard'); word = hud.querySelector('.tm-word');
}
/** One short word in the hero's colour, high in the picture. */
export function say(text, small, col = tint()) {
  if (!word) return;
  word.textContent = text; word.style.setProperty('--tm-c', col);
  word.className = 'tm-word' + (small ? ' small' : ''); void word.offsetWidth; word.classList.add('on');
}

// ---------------------------------------------------------------------------------------------- afterimage
/** Two frozen copies of the hero's current body, built once per body and posed by copying its joints. */
function ensureGhosts() {
  const P = G.player, model = P && P.model;
  if (!model || ghostModel === model) return !!model;
  for (const g of ghosts) { scene.remove(g.root); g.mat.dispose(); }
  ghosts.length = 0; ghostModel = model; ghostSrcNodes = [];
  model.traverse((o) => ghostSrcNodes.push(o));
  for (let i = 0; i < 2; i++) {
    let root;
    try { root = cloneRig(model); } catch (err) { return false; }
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const nodes = [];
    root.traverse((o) => {
      nodes.push(o);
      if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; }
      else if (o.isLine || o.isPoints || o.isSprite) o.visible = false;
    });
    root.matrixAutoUpdate = true; root.visible = false;
    scene.add(root);
    ghosts.push({ root, nodes, mat, t: 0 });
  }
  return true;
}
const _m = new THREE.Matrix4();
function afterimage(strength) {
  if (!ensureGhosts() || !ghosts.length) return;
  const g = ghosts[0].t <= ghosts[1].t ? ghosts[0] : ghosts[1];
  const src = ghostSrcNodes, n = Math.min(src.length, g.nodes.length);
  for (let i = 1; i < n; i++) { const a = src[i], b = g.nodes[i]; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); }
  ghostModel.updateWorldMatrix(true, false);
  _m.copy(ghostModel.matrixWorld); _m.decompose(g.root.position, g.root.quaternion, g.root.scale);
  g.mat.color.set(tint());
  g.t = 0.45 * strength; g.max = g.t; g.root.visible = true;
}

// ---------------------------------------------------------------------------------------------- events
export function pose() { sfx('tm:raise'); }
export function miss() { sfx('tm:miss'); }
export function wrongKind(enemy, ans) { sfx('tm:miss'); say(ans === 'jump' ? 'Jump that one' : 'Dodge that one', true, GLINT_COL[ans]); }

function flash(col, max, dur) {
  if (!vig) return;
  vigMax = reduced() ? max * 0.3 : max; vigT = dur;
  vig.style.setProperty('--tm-c', col);
}
/** The camera leans in and eases back (player.js brings the lens home by itself). */
function nudge(deg) { const k = G.settings.shake === undefined ? 1 : Math.min(1, +G.settings.shake || 0); G.cam.fov -= deg * k; }
function flare(x, y, z, col, size, dur) {
  const f = flares.reduce((a, b) => (a.userData.t <= b.userData.t ? a : b));
  f.position.set(x, y, z); f.material.color.set(col); f.material.rotation = (Math.random() - 0.5) * 0.7;
  f.userData.t = f.userData.max = dur; f.userData.size = size * (reduced() ? 0.55 : 1); f.visible = true;
}
function heroAt() { const p = G.player.pos; return { x: p.x, y: p.y + 1.0, z: p.z }; }

export function parry(enemy, perfect, broke, proj, row) {
  const h = heroAt(), s = proj || enemy || h, col = tint();
  const dx = (s.x !== undefined ? s.x : h.x) - h.x, dz = (s.z !== undefined ? s.z : h.z) - h.z, d = Math.hypot(dx, dz) || 1, k = Math.min(0.9, d * 0.5) / d;
  const x = h.x + dx * k, y = h.y + 0.3, z = h.z + dz * k;
  flare(x, y, z, col, perfect ? 3.6 : 2.1, perfect ? 0.28 : 0.18);
  if (perfect) flare(x, y, z, '#fff6df', 1.8, 0.16);
  fx('hitSpark', { x, y, z, color: col, scale: perfect ? 1.55 : 1, heavy: perfect });
  fx('ring', { x: h.x, z: h.z, y: G.player.pos.y + 0.05, color: col, radius: perfect ? 2.7 : 1.55, dur: perfect ? 0.34 : 0.24, width: perfect ? 0.09 : 0.05 });
  if (perfect && !reduced()) fx('elemBurst', { x, y, z, color: col, radius: 1.3 });
  if (broke && enemy && enemy.x !== undefined) fx('dust', { x: enemy.x, z: enemy.z, y: enemy.y || 0, radius: Math.min(3, (enemy.radius || 0.6) + 0.4) });
  shake(perfect ? 0.15 : 0.08, 0.1); nudge(perfect ? 4 : 2);
  flash(col, perfect ? 0.32 : 0.14, perfect ? 0.26 : 0.16);
  say(perfect ? 'Perfect' : 'Parried', !perfect);
  sfx(perfect ? 'tm:parryPerfect' : 'tm:parry', { vol: 0.78, pitch: Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, Math.max(0, (row || 1) - 1))] / 12) });   // a run climbs a scale
}
/** Another player turned a blow: a small spark in front of them. */
export function others(pos, e, perfect) {
  const x = pos.x + (e.x - pos.x) * 0.3, z = pos.z + (e.z - pos.z) * 0.3;
  fx('hitSpark', { x, y: pos.y + 1.2, z, color: '#ffe2a0', scale: perfect ? 1.4 : 1, heavy: perfect });
  sfx('tm:parry', { x, z, vol: 0.5 });
}
/** In a shared room nothing really slows. The lens draws in and the edges hold for as long as the pause would have been. */
export function slowShown(how) { shownT = 0; shownFor = how[1] + how[2]; shownK = (1 - how[0]) * 5; }

export function dodge(enemy, liveRoom) {
  const h = heroAt(), col = tint();
  afterimage(1);
  fx('elemBurst', { x: h.x, y: h.y, z: h.z, color: col, radius: reduced() ? 1.4 : 2.2 });
  fx('ring', { x: h.x, z: h.z, y: G.player.pos.y + 0.05, color: col, radius: 3.2, dur: 0.4, width: 0.06 });
  flash(col, liveRoom ? 0.45 : 0.7, liveRoom ? 0.5 : 0.75);
  say('Clean dodge', true);
  sfx('tm:dodge');
}

export function dash(x0, y0, z0) {
  afterimage(0.7);
  fx('ring', { x: x0, z: z0, y: y0 + 0.05, color: tint(), radius: 1.2, dur: 0.22, width: 0.05 });
}
export function counterStart(c, finisher) { if (finisher) { afterimage(1); flash(tint(), 0.4, 0.3); } sfx('tm:swing'); }

/** Each hero's answer has its own shape: a rising cut, a frozen shot, a spark that leaps on, a wheel of thorns. */
export function counter(foe, finisher, c) {
  const col = tint(), fy = foe.y || 0, y = fy + (foe.height || 1.4) * 0.6, yaw = G.player.yaw || 0, h = heroAt(), el = G.sys.timing.element();
  const big = finisher ? 1.5 : 1;
  if (c.motion === 'slash') {
    fx('slash', { x: foe.x, y, z: foe.z, yaw, color: col, radius: 2.8 * big, arc: 2.8, tilt: 0.7, dur: 0.26 });
    fx('slash', { x: foe.x, y: y + 0.2, z: foe.z, yaw, color: '#fff1d6', radius: 2.2 * big, arc: 2.4, tilt: -0.6, dir: -1, dur: 0.3 });
    if (finisher) fx('pillar', { x: foe.x, y: fy, z: foe.z, radius: 1.6, height: 5, dur: 0.6, element: el });
  } else if (c.motion === 'shot') {
    fx('beam', { x: h.x, y: h.y + 0.3, z: h.z, tx: foe.x, ty: y, tz: foe.z, radius: 0.16 * big, dur: 0.22, element: el });
    fx('elemBurst', { x: foe.x, y, z: foe.z, element: el, radius: 1.8 * big });
    if (finisher) for (let i = 0; i < 5; i++) { const a = i * 1.257 + yaw; fx('pillar', { x: foe.x + Math.sin(a) * 2, y: fy, z: foe.z + Math.cos(a) * 2, radius: 0.6, height: 2.6, dur: 0.5, element: el }); }
  } else if (c.motion === 'arc') {
    leap({ x: h.x, y: h.y, z: h.z, height: 0.4 }, foe);
    fx('elemBurst', { x: foe.x, y, z: foe.z, element: el, radius: 1.5 * big });
    if (finisher) fx('lightning', { x: foe.x, y: fy, z: foe.z, element: el });
  } else {
    for (let i = 0; i < (finisher ? 3 : 2); i++) fx('slash', { x: h.x, y: h.y - 0.2 + i * 0.3, z: h.z, yaw: yaw + i * 2.1, color: i ? '#ffc6da' : col, radius: 3.9 * big, arc: 5.6, dur: 0.3 + i * 0.05 });
    fx('ring', { x: foe.x, z: foe.z, y: fy + 0.05, color: col, radius: 2.4 * big, dur: 0.5, width: 0.14 });
  }
  if (finisher) {
    fx('elemBurst', { x: foe.x, y, z: foe.z, element: el, radius: reduced() ? 2 : 3.6 });
    fx('ring', { x: foe.x, z: foe.z, y: fy + 0.05, color: col, radius: 5, dur: 0.5, width: 0.12 });
    flare(foe.x, y, foe.z, col, 6, 0.36); nudge(8); shake(0.42, 0.26); flash(col, 0.6, 0.45);
  } else { flare(foe.x, y, foe.z, col, 2.6, 0.18); nudge(3); shake(0.2, 0.12); }
  sfx(finisher ? 'tm:finisher' : 'tm:counter');
}
export const colour = () => tint();
/** One hit of the combo, n (0 first): crossing cuts for a blade, straight lines of light for what shoots. */
export function strike(foe, n, ranged) {
  const col = tint(), y = (foe.y || 0) + Math.min((foe.height || 1.4) * 0.6, 2.4), yaw = G.player.yaw || 0, h = heroAt(), el = G.sys.timing.element(), r = foe.radius || 0.6;
  const x = foe.x - Math.sin(yaw) * r * 0.7, z = foe.z - Math.cos(yaw) * r * 0.7;
  if (ranged) { fx('beam', { x: h.x, y: h.y + 0.3, z: h.z, tx: x, ty: y, tz: z, radius: 0.09 + n * 0.015, dur: 0.16, element: el }); fx('elemBurst', { x, y, z, element: el, radius: 0.8 + n * 0.15 }); }
  else fx('slash', { x, y, z, yaw, color: n % 2 ? '#fff1d6' : col, radius: 1.8 + n * 0.2, arc: 2.6, tilt: [0.7, -0.6, 0.15, -1.1, 1.2][n % 5], dir: n % 2 ? -1 : 1, dur: 0.22 });
  fx('hitSpark', { x, y, z, color: col, scale: 1 + n * 0.15, heavy: n > 2 });
  flare(x, y, z, col, 1.7 + n * 0.3, 0.14); shake(0.07 + n * 0.02, 0.08); nudge(1.2);
}
/** A press right on the beat. */
export function beat(foe) { fx('ring', { x: foe.x, z: foe.z, y: (foe.y || 0) + 0.06, color: '#fff1c4', radius: (foe.radius || 0.6) + 1, dur: 0.25, width: 0.08 }); }
/** A thread of lightning from one foe to the next. */
export function leap(a, b) { fx('beam', { x: a.x, y: a.y + (a.height || 1.4) * 0.6, z: a.z, tx: b.x, ty: b.y + (b.height || 1.4) * 0.6, tz: b.z, radius: 0.12, dur: 0.2, element: 'volt' }); }

let guardHide = 0;
/** How near a big one is to losing its balance: one mark for each step. */
export function guard(enemy, n, need) {
  if (!guardBar) return;
  if (guardBar.children.length !== need) guardBar.innerHTML = '<i></i>'.repeat(need);
  for (let i = 0; i < need; i++) guardBar.children[i].classList.toggle('lit', i < n);
  guardBar.classList.add('on'); guardHide = 2.5;
}

// ---------------------------------------------------------------------------------------------- frame
/** The count: a knock when a blow passes each beat, so the ear learns when it lands. */
function count(th) {
  let r = heard.get(th.key);
  if (!r) {
    // a sign may change hands (a wind-up becomes a shot in the air): it goes on counting where it was
    let last = 9;
    for (const o of heard.values()) if (o.src === th.src && Math.abs(o.last - th.inSec) < 0.2) last = Math.min(last, o.last);
    heard.set(th.key, r = { last, src: th.src, frame: tick });
    if (last === 9) { r.last = th.inSec; if (th.inSec < BEATS[BEATS.length - 1] - 0.04 && th.inSec > 0.1) knock(th, BEATS.length - 1); }
  }
  for (let i = 0; i < BEATS.length; i++) if (r.last > BEATS[i] && th.inSec <= BEATS[i]) knock(th, i);
  r.last = th.inSec; r.frame = tick;
}
function knock(th, i) { sfx(th.answer === 'parry' ? 'tm:glint' : th.answer === 'jump' ? 'tm:glintUp' : 'tm:glintLow', { x: th.x, z: th.z, vol: th.answer === 'parry' ? 0.9 : 1.15, pitch: i ? 1.26 : 1 }); }

export function update(dt, threats, st) {
  if (!scene) return;
  tick++;
  const cam = camera ? camera.position : null, still = reduced();
  let used = 0;
  for (const th of threats) {
    if (used < 3) count(th);                                // three voices at most, the soonest first
    if (used >= glints.length) break;
    const s = glints[used++], ring = s.userData.ring, dark = s.userData.dark, ans = th.answer;
    if (s.material.map !== tex[ans]) { s.material.map = tex[ans]; s.material.needsUpdate = true; }
    const k = Math.min(1, th.inSec / TUNE.glintLead);       // 1 far, 0 at impact
    const far = cam ? Math.hypot(cam.x - th.x, cam.y - th.y, cam.z - th.z) : 8, size = Math.max(Math.min(0.95, far * 0.16), far * 0.115) * (ans === 'parry' ? 0.84 : 1);   // never smaller than a thumb on the screen, and not in the way up close
    const now = ans === 'parry' && th.inSec <= st.parry * (st.tight ? st.tight(th.src) : 1) && !st.ready;
    let sx = size, sy = size;
    if (ans === 'parry') { s.material.rotation = k * 0.8; if (now) sx = sy = size * 1.18; }
    else if (ans === 'dodge') { sx = size * (0.9 + 0.8 * (1 - k)); s.material.rotation = 0; }
    else { sy = size * (0.8 + 0.5 * (1 - k)); s.material.rotation = 0; }
    s.material.color.set(now && !still ? '#ffffff' : '#ffe9c4'); s.material.opacity = Math.min(1, (1 - k) * 6 + 0.25);
    s.position.set(th.x, th.y, th.z); s.scale.set(sx, sy, 1); s.visible = true;
    const r = size * (0.95 + 2.3 * k);
    ring.material.color.set(now && !still ? '#ffffff' : GLINT_COL[ans]); ring.material.opacity = Math.min(1, (1 - k) * 5 + 0.15);
    ring.position.copy(s.position); ring.scale.set(r, r, 1); ring.visible = true;
    dark.position.copy(s.position); dark.scale.set(size * 2.2, size * 2.2, 1); dark.visible = true;
  }
  for (let i = used; i < glints.length; i++) { const g = glints[i]; g.visible = g.userData.ring.visible = g.userData.dark.visible = false; }
  for (const [k, r] of heard) if (tick - r.frame > 6) heard.delete(k);
  for (const f of flares) {
    if (!f.visible) continue;
    const u = f.userData; u.t -= dt;
    if (u.t <= 0) { f.visible = false; continue; }
    const k = u.t / u.max; f.material.opacity = Math.min(1, k * 1.6) * (still ? 0.6 : 1); f.scale.setScalar(u.size * (0.65 + 0.5 * (1 - k)));
  }
  // afterimages fade in real time
  for (const g of ghosts) {
    if (g.t <= 0) continue;
    g.t -= dt;
    if (g.t <= 0) { g.root.visible = false; g.mat.opacity = 0; continue; }
    g.mat.opacity = (still ? 0.25 : 0.5) * (g.t / g.max);
  }
  if (shownFor > 0) { shownT += dt; if (shownT >= shownFor) shownFor = 0; else nudge(shownK * dt * 6 * (1 - shownT / shownFor)); }
  if (vig) {
    if (vigT > 0) { vigT -= dt; vig.style.opacity = (Math.max(0, vigT) > 0 ? vigMax * Math.min(1, vigT * 4) : 0).toFixed(3); }
    else if (vig.style.opacity !== '0') vig.style.opacity = '0';
  }
  if (guardHide > 0) { guardHide -= dt; if (guardHide <= 0 && guardBar) guardBar.classList.remove('on'); }
}
