// What the timed defence looks and sounds like. Everything is built once and reused: a few glint sprites over
// enemies about to strike, two frozen afterimages of the hero, and one thin overlay (edge glow, chain marks).
//
// The glint tells the answer by shape as well as colour, so it reads without colour vision:
//   parry - a four-point spark that closes to a dot at the moment of impact
//   dodge - two brackets that slide apart (cannot be parried)
//   jump  - a flat bar with a tick above it (a wave along the ground)
import * as THREE from 'three';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import { G } from '../core.js';
import { canvasTexture } from '../toon.js';
import { TUNE, TINT } from './rules.js';

const GLINT_COL = { parry: '#ffd98a', dodge: '#ff7fb0', jump: '#5fd6e0' };
let scene = null, camera = null, hud = null, vig = null, pips = null, guardBar = null, ready = null;
const tex = {};
const glints = [];                       // pooled sprites
const heard = new Map();                 // threat key -> true once its sound played
const seen = new Set();
const ghosts = [];                       // { root, nodes, mat, t, model }
let ghostModel = null, ghostSrcNodes = null;
let vigT = 0, vigMax = 0, vigCol = '#fff';

const reduced = () => G.settings.flashes === 'reduced';
const sfx = (name) => { const a = G.sys.audio; if (a && a.play) a.play(name); };
const fx = (type, o) => { const f = G.sys.fx; return f && f.spawn ? f.spawn(type, o) : 0; };
const shake = (a, d) => { const f = G.sys.fx; if (f && f.shake) f.shake(a, d); };
const tint = () => TINT[(G.sys.timing && G.sys.timing.element && G.sys.timing.element()) || 'none'] || TINT.none;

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
  scene.add(s); glints.push(s);
  return s;
}

const CSS = `
.tm-hud{position:absolute;inset:0;pointer-events:none;z-index:6}
.tm-vig{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 18vmin 4vmin var(--tm-c,#fff)}
.tm-pips{position:absolute;left:50%;top:calc(50% + 34px);transform:translateX(-50%);display:flex;gap:3px;opacity:0;transition:opacity .25s}
.tm-pips.on{opacity:1}
.tm-pips i{display:block;width:14px;height:3px;background:rgba(232,236,244,.22)}
.tm-pips i.lit{background:#ffd98a}
.tm-pips.full i.lit{background:#fff}
.tm-guard{position:absolute;left:50%;top:calc(50% + 42px);transform:translateX(-50%);height:2px;width:50px;background:rgba(232,236,244,.14);opacity:0;transition:opacity .3s}
.tm-guard b{display:block;height:100%;width:0;background:#ff9b5a}
.tm-guard.on{opacity:1}
.tm-ready{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:1px solid rgba(255,217,138,.0);transition:border-color .06s}
.tm-ready.on{border-color:rgba(255,217,138,.85)}
`;

export function init(ctx) {
  scene = ctx && ctx.scene; camera = ctx && ctx.camera;
  if (!scene) return;
  for (const k of Object.keys(GLINT_COL)) tex[k] = drawGlint(k);
  for (let i = 0; i < 6; i++) makeGlint();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  hud = document.createElement('div'); hud.className = 'tm-hud';
  hud.innerHTML = '<div class="tm-vig"></div><div class="tm-ready"></div><div class="tm-pips"><i></i><i></i><i></i></div><div class="tm-guard"><b></b></div>';
  ((ctx && ctx.uiRoot) || document.body).appendChild(hud);
  vig = hud.querySelector('.tm-vig'); pips = hud.querySelector('.tm-pips'); guardBar = hud.querySelector('.tm-guard'); ready = hud.querySelector('.tm-ready');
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
/** The parry was pressed: the small square at the crosshair lights while the press is live. */
export function pose() { if (ready) ready.classList.add('on'); }
export function miss() { if (ready) ready.classList.remove('on'); sfx('tm:miss'); }
export function wrongKind() { sfx('tm:miss'); }

function flash(col, max, dur) {
  if (!vig) return;
  vigCol = col; vigMax = reduced() ? max * 0.35 : max; vigT = dur;
  vig.style.setProperty('--tm-c', col);
}
function heroAt() { const p = G.player.pos; return { x: p.x, y: p.y + 1.0, z: p.z }; }

export function parry(enemy, perfect, broke, proj) {
  if (ready) ready.classList.remove('on');
  const h = heroAt(), s = proj || enemy || h;
  const x = h.x + ((s.x !== undefined ? s.x : h.x) - h.x) * 0.35, z = h.z + ((s.z !== undefined ? s.z : h.z) - h.z) * 0.35;
  fx('hitSpark', { x, y: h.y + 0.25, z, color: perfect ? '#ffffff' : '#ffd98a', scale: perfect ? 1.6 : 1.15, heavy: true });
  fx('ring', { x: h.x, z: h.z, y: G.player.pos.y + 0.05, color: '#ffd98a', radius: perfect ? 2.6 : 1.8, dur: 0.28, width: 0.08 });
  shake(perfect ? 0.22 : 0.14, 0.14);
  flash('#ffd98a', perfect ? 0.5 : 0.28, 0.22);
  sfx(perfect ? 'tm:parryPerfect' : 'tm:parry');
}

export function dodge(enemy, liveRoom) {
  const h = heroAt(), col = tint();
  afterimage(1);
  fx('elemBurst', { x: h.x, y: h.y, z: h.z, color: col, radius: reduced() ? 1.4 : 2.2 });
  fx('ring', { x: h.x, z: h.z, y: G.player.pos.y + 0.05, color: col, radius: 3.2, dur: 0.4, width: 0.06 });
  flash(col, liveRoom ? 0.45 : 0.7, liveRoom ? 0.5 : 0.75);
  sfx('tm:dodge');
}

export function dash(x0, y0, z0) {
  afterimage(0.7);
  fx('ring', { x: x0, z: z0, y: y0 + 0.05, color: tint(), radius: 1.2, dur: 0.22, width: 0.05 });
}

export function counter(foe, finisher) {
  const col = tint(), y = foe.y + (foe.height || 1.4) * 0.6, yaw = G.player.yaw || 0;
  fx('slash', { x: foe.x, y, z: foe.z, yaw, color: finisher ? '#ffffff' : col, radius: finisher ? 3.6 : 2.6, arc: 2.6, dur: 0.24 });
  if (finisher) {
    fx('elemBurst', { x: foe.x, y, z: foe.z, color: col, radius: reduced() ? 2 : 3.4 });
    fx('ring', { x: foe.x, z: foe.z, y: foe.y + 0.05, color: col, radius: 4.5, dur: 0.45, width: 0.1 });
    shake(0.4, 0.25); flash(col, 0.55, 0.4);
  } else shake(0.2, 0.12);
  sfx(finisher ? 'tm:finisher' : 'tm:counter');
}

export function chain(n, at) {
  if (!pips) return;
  const marks = pips.children;
  for (let i = 0; i < marks.length; i++) marks[i].classList.toggle('lit', i < n);
  pips.classList.toggle('on', n > 0);
  pips.classList.toggle('full', n >= at);
}
let guardHide = 0;
export function guard(enemy, n, need) {
  if (!guardBar) return;
  guardBar.firstChild.style.width = (n / need * 100).toFixed(0) + '%';
  guardBar.classList.add('on'); guardHide = 2.5;
}

// ---------------------------------------------------------------------------------------------- frame
export function update(dt, threats) {
  if (!scene) return;
  // glints
  seen.clear();
  let used = 0;
  for (const th of threats) {
    if (used >= glints.length) break;
    seen.add(th.key);
    if (th.inSec > TUNE.glintLead) continue;
    const s = glints[used++], ans = th.answer;
    if (!heard.has(th.key)) { heard.set(th.key, true); sfx(ans === 'parry' ? 'tm:glint' : ans === 'jump' ? 'tm:glintUp' : 'tm:glintLow'); }
    if (s.material.map !== tex[ans]) { s.material.map = tex[ans]; s.material.needsUpdate = true; }
    const k = Math.max(0, Math.min(1, th.inSec / TUNE.glintLead));   // 1 far, 0 at impact
    let sx = 0.9, sy = 0.9, op = 1;
    if (ans === 'parry') { sx = sy = 0.35 + 0.85 * k; s.material.rotation = k * 1.2; }
    else if (ans === 'dodge') { sx = 0.6 + 0.9 * (1 - k); sy = 0.75; s.material.rotation = 0; }
    else { sx = 1.0; sy = 0.55 + 0.4 * (1 - k); s.material.rotation = 0; }
    if (th.inSec < 0) op = Math.max(0, 1 + th.inSec * 12);
    s.material.opacity = op;
    s.position.set(th.x, th.y, th.z);
    s.scale.set(sx, sy, 1);
    s.visible = true;
  }
  for (let i = used; i < glints.length; i++) glints[i].visible = false;
  for (const k of heard.keys()) if (!seen.has(k)) heard.delete(k);
  // afterimages fade in real time
  for (const g of ghosts) {
    if (g.t <= 0) continue;
    g.t -= dt;
    if (g.t <= 0) { g.root.visible = false; g.mat.opacity = 0; continue; }
    g.mat.opacity = (reduced() ? 0.25 : 0.5) * (g.t / g.max);
  }
  // overlay
  if (vig) {
    if (vigT > 0) { vigT -= dt; vig.style.opacity = (Math.max(0, vigT) > 0 ? vigMax * Math.min(1, vigT * 4) : 0).toFixed(3); }
    else if (vig.style.opacity !== '0') vig.style.opacity = '0';
  }
  if (ready && ready.classList.contains('on')) { const st = G.sys.timing && G.sys.timing.state(); if (!st || !st.ready) ready.classList.remove('on'); }
  if (guardHide > 0) { guardHide -= dt; if (guardHide <= 0 && guardBar) guardBar.classList.remove('on'); }
}
