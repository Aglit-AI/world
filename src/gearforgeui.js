// =============================================================================
// gearforgeui.js - the forge screen: design a weapon and see it before it is made
// =============================================================================
// A dark full-screen panel over the menu. Left: the weapon turning on a small stage of its
// own (its own renderer, freed on close). Right: weapon type, one row per part, the
// materials that fit it with how many you hold and where they come from, a free colour,
// the cost, and how it compares with the weapon in hand. Forging is instant and certain.
//   init()            inject the styles (gear.init)
//   open({ onClose }) show the screen
//   close()           hide it and free the stage
//   isOpen()          true while open, and for a moment after, so the same Esc does not
//                     also close the menu underneath
//   menuBits(inst)    wear line, Care and Design buttons for the menu's forge detail
//   care(uid)         care for a weapon, in the { ok, reason } shape the menu expects
// =============================================================================

import * as THREE from 'three';
import { G, itemCount, weaponByUid } from './core.js';
import { ITEMS, WEAPONS } from './data.js';
import { FORGE_TYPES, FORGE_SLOTS, SLOT_REQUIRED, SLOT_COST, ELEMENT_TINT, forgeMaterials, materialsForSlot, normDesign, cleanName } from './gearparts.js';
import { preview, forge, keptDesigns } from './gearforge.js';
import { sourceOf } from './gearsource.js';
import * as wear from './gearwear.js';

const TYPES = ['sword', 'bow', 'focus', 'glaive'];
// free colours for the trim. null keeps the colour the materials give.
const COLOURS = [null, '#2b2a33', '#e8e1cf', '#9b2f2f', '#c47a2c', '#d9b54a', '#3f6e46', '#2f5d7c', '#5a3f86', '#a3536f'];
const ELEM_WORD = { ember: 'Ember', rime: 'Rime', volt: 'Volt', bloom: 'Bloom', tide: 'Tide', lumen: 'Lumen' };

let root = null, openFlag = false, closedAt = 0, opts = null;
let design = null, slotOpen = 'head', tab = 'sword', note = '';
let stage = null; // { renderer, scene, camera, group, raf, yaw, drag }

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = (id) => (ITEMS[id] ? ITEMS[id].name : id);

// ---- styles -------------------------------------------------------------------
const CSS = `
#forgeui{position:fixed;inset:0;z-index:60;background:rgba(6,5,12,.82);display:flex;align-items:center;justify-content:center;font-family:var(--f-body);color:#f1e9d8}
#forgeui .fu-panel{width:min(1100px,96vw);height:min(680px,94vh);display:flex;background:rgba(14,11,26,.96);border-top:2px solid #ffc83a;box-shadow:0 18px 60px rgba(0,0,0,.6)}
#forgeui .fu-left{flex:1.15;display:flex;flex-direction:column;min-width:0;border-right:1px solid rgba(255,226,160,.12)}
#forgeui .fu-top{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(255,226,160,.12)}
#forgeui h2{margin:0;font:600 18px var(--f-display);color:#ffe2a0;letter-spacing:.04em}
#forgeui input.fu-name{flex:1;min-width:0;background:rgba(255,255,255,.04);border:1px solid rgba(255,226,160,.18);color:#f1e9d8;font:15px var(--f-body);padding:6px 8px;border-radius:0;outline:none}
#forgeui input.fu-name:focus{border-color:#ffc83a}
#forgeui .fu-x{background:none;border:1px solid rgba(255,226,160,.25);color:#ffe2a0;font:13px var(--f-body);padding:5px 10px;cursor:pointer;border-radius:0}
#forgeui .fu-stage{flex:1;position:relative;min-height:0;cursor:grab;background:radial-gradient(ellipse at 50% 60%,rgba(255,200,58,.07),transparent 65%)}
#forgeui .fu-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#forgeui .fu-hint{position:absolute;left:14px;bottom:10px;font-size:12px;color:rgba(241,233,216,.45)}
#forgeui .fu-facts{padding:12px 16px 14px;border-top:1px solid rgba(255,226,160,.12);font-size:14px;line-height:1.45}
#forgeui .fu-facts b{color:#ffe2a0;font-weight:600}
#forgeui .fu-big{font:600 20px var(--f-display);color:#ffe2a0;margin-bottom:2px}
#forgeui .fu-up{color:#8fd48a}#forgeui .fu-down{color:#e0806a}
#forgeui .fu-dim{color:rgba(241,233,216,.55)}
#forgeui .fu-right{width:430px;display:flex;flex-direction:column;min-height:0}
#forgeui .fu-tabs{display:flex;border-bottom:1px solid rgba(255,226,160,.12)}
#forgeui .fu-tabs button{flex:1;background:none;border:0;border-bottom:2px solid transparent;color:rgba(241,233,216,.6);font:14px var(--f-body);padding:11px 0 9px;cursor:pointer}
#forgeui .fu-tabs button.on{color:#ffe2a0;border-bottom-color:#ffc83a}
#forgeui .fu-scroll{flex:1;overflow:auto;padding:6px 14px 10px}
#forgeui .fu-slot{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;border-bottom:1px solid rgba(255,226,160,.08);color:#f1e9d8;text-align:left;padding:9px 2px;cursor:pointer;font:14px var(--f-body)}
#forgeui .fu-slot .lab{width:62px;color:rgba(241,233,216,.55);font-size:12px;text-transform:uppercase;letter-spacing:.06em}
#forgeui .fu-slot .val{flex:1}
#forgeui .fu-slot.on .val{color:#ffe2a0}
#forgeui .sw{display:inline-block;width:12px;height:12px;vertical-align:-1px;margin-right:6px;border:1px solid rgba(0,0,0,.4)}
#forgeui .fu-mats{padding:4px 0 8px 72px}
#forgeui .fu-mat{display:flex;align-items:center;width:100%;background:none;border:0;border-left:2px solid transparent;color:#f1e9d8;padding:5px 8px;cursor:pointer;font:13px var(--f-body);text-align:left}
#forgeui .fu-mat:hover{background:rgba(255,255,255,.04)}
#forgeui .fu-mat.on{border-left-color:#ffc83a;background:rgba(255,200,58,.07)}
#forgeui .fu-mat .n{flex:1}
#forgeui .fu-mat .h{font-variant-numeric:tabular-nums;color:rgba(241,233,216,.6)}
#forgeui .fu-mat .h.short{color:#e0806a}
#forgeui .fu-src{font-size:12px;color:rgba(241,233,216,.6);padding:4px 8px 2px;line-height:1.4}
#forgeui .fu-cols{display:flex;flex-wrap:wrap;gap:6px;padding:10px 2px}
#forgeui .fu-col{width:22px;height:22px;border:1px solid rgba(255,226,160,.2);cursor:pointer;padding:0;border-radius:0}
#forgeui .fu-col.on{outline:2px solid #ffc83a;outline-offset:1px}
#forgeui .fu-col.mat{background:linear-gradient(135deg,#8d97a6 50%,#c99a4a 50%)}
#forgeui .fu-h{font:600 12px var(--f-body);color:rgba(241,233,216,.55);text-transform:uppercase;letter-spacing:.06em;margin:12px 0 2px}
#forgeui .fu-foot{border-top:1px solid rgba(255,226,160,.12);padding:10px 14px 14px}
#forgeui .fu-cost{font-size:13px;line-height:1.6}
#forgeui .fu-cost span{display:inline-block;margin-right:12px}
#forgeui .fu-go{width:100%;margin-top:8px;background:#ffc83a;color:#1a1326;border:0;border-radius:0;font:600 15px var(--f-display);padding:10px;cursor:pointer;letter-spacing:.04em}
#forgeui .fu-go:disabled{background:rgba(255,200,58,.18);color:rgba(241,233,216,.5);cursor:default}
#forgeui .fu-why{font-size:12px;color:rgba(241,233,216,.6);margin-top:6px;min-height:16px}
#forgeui .fu-why.ok{color:#8fd48a}
#forgeui .fu-kept{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid rgba(255,226,160,.08);color:#f1e9d8;padding:9px 2px;cursor:pointer;font:14px var(--f-body)}
#forgeui .fu-kept small{display:block;color:rgba(241,233,216,.55);font-size:12px}
#forgeui .fu-empty{color:rgba(241,233,216,.55);font-size:13px;padding:16px 2px;line-height:1.5}
@media (max-width:760px){#forgeui .fu-panel{flex-direction:column;height:96vh}#forgeui .fu-left{flex:none;height:44%;border-right:0}#forgeui .fu-right{width:auto;flex:1}#forgeui .fu-facts{font-size:13px;padding:8px 12px}}
.fg-wear{color:#e0a35a}.fg-care{margin-right:8px}
`;

export function init() {
  if (typeof document === 'undefined' || document.getElementById('forgeui-css')) return;
  const s = document.createElement('style');
  s.id = 'forgeui-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

// ---- design state ---------------------------------------------------------------
function have(id) { return itemCount(id); }
/** A sensible design to start from: in each required part, the best material you can afford, else the first. */
function startDesign(type) {
  const d = { type };
  for (const slot of FORGE_SLOTS) {
    if (!SLOT_REQUIRED[slot]) continue;
    const list = materialsForSlot(slot);
    const can = list.filter((m) => have(m.id) >= SLOT_COST[slot]);
    const pick = can.length ? can[can.length - 1] : list.find((m) => have(m.id) > 0) || list[0];
    if (pick) d[slot] = pick.id;
  }
  return d;
}

// ---- the weapon model -----------------------------------------------------------
const mat = (hex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(hex), roughness: 0.55, metalness: 0.35, flatShading: true }, o));

/** Outline of a blade of a given shape, base at y=0, tip at y=len. */
function bladeShape(shape, len, w) {
  const s = new THREE.Shape();
  const h = w / 2;
  if (shape === 'leaf') {
    s.moveTo(-h * 0.6, 0); s.quadraticCurveTo(-h * 1.6, len * 0.55, 0, len); s.quadraticCurveTo(h * 1.6, len * 0.55, h * 0.6, 0);
  } else if (shape === 'curved') {
    s.moveTo(-h, 0); s.quadraticCurveTo(-h + w * 0.9, len * 0.6, w * 0.9, len); s.quadraticCurveTo(h + w * 0.8, len * 0.45, h, 0);
  } else if (shape === 'hooked') {
    s.moveTo(-h, 0); s.lineTo(-h, len * 0.82); s.lineTo(-h - w * 0.7, len * 0.9); s.lineTo(0, len); s.lineTo(h, len * 0.8); s.lineTo(h, 0);
  } else if (shape === 'jagged') {
    s.moveTo(-h, 0);
    for (let i = 1; i <= 5; i++) s.lineTo(i % 2 ? -h * 1.45 : -h, len * 0.17 * i);
    s.lineTo(0, len);
    for (let i = 5; i >= 1; i--) s.lineTo(i % 2 ? h * 1.45 : h, len * 0.17 * i);
    s.lineTo(h, 0);
  } else if (shape === 'crown') {
    s.moveTo(-h, 0); s.lineTo(-h * 1.3, len * 0.8); s.lineTo(-h * 0.9, len * 0.9); s.lineTo(-h * 0.5, len * 0.84); s.lineTo(0, len);
    s.lineTo(h * 0.5, len * 0.84); s.lineTo(h * 0.9, len * 0.9); s.lineTo(h * 1.3, len * 0.8); s.lineTo(h, 0);
  } else {
    const tip = shape === 'fine' ? 0.16 : shape === 'heavy' || shape === 'broad' ? 0.06 : 0.11;
    s.moveTo(-h, 0); s.lineTo(-h, len * (1 - tip)); s.lineTo(0, len); s.lineTo(h, len * (1 - tip)); s.lineTo(h, 0);
  }
  s.lineTo(-h, 0);
  return s;
}

function bladeMesh(shape, len, w, m) {
  const g = new THREE.ExtrudeGeometry(bladeShape(shape, len, w), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -0.0175);
  return new THREE.Mesh(g, m);
}

function gemMesh(elem, r) {
  const c = ELEMENT_TINT[elem || 'none'];
  return new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), mat(c, { emissive: new THREE.Color(c), emissiveIntensity: elem ? 0.9 : 0.15, metalness: 0.1, roughness: 0.3 }));
}

/** A model of the design. Sizes roughly in metres; the stage frames it. */
function buildModel(s, d) {
  const mats = forgeMaterials();
  const grip = mats[d.grip];
  const mHead = mat(s.tint, { metalness: 0.6, roughness: 0.35 });
  const mTrim = mat(s.colour, { metalness: 0.5, roughness: 0.45 });
  const mGrip = mat(grip ? grip.tint : '#5a4a3a', { metalness: 0.05, roughness: 0.85 });
  const g = new THREE.Group();
  const reach = s.reach || 1, heavy = s.shape === 'heavy' || s.shape === 'broad';
  const cyl = (r1, r2, h, m, seg = 10) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  if (s.type === 'sword') {
    const len = 1.05 * reach, w = heavy ? 0.2 : s.shape === 'fine' ? 0.085 : 0.13;
    const blade = bladeMesh(s.shape, len, w, mHead); blade.position.y = 0.04; g.add(blade);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(w * 2.6 + 0.08, 0.05, 0.07), mTrim); g.add(guard);
    const hilt = cyl(0.026, 0.03, 0.27, mGrip); hilt.position.y = -0.16; g.add(hilt);
    const pommel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), mTrim); pommel.position.y = -0.32; g.add(pommel);
    const gem = gemMesh(s.elem, 0.032); gem.position.set(0, 0, 0.045); g.add(gem);
    g.position.y = -0.3;
  } else if (s.type === 'glaive') {
    const haft = cyl(0.024, 0.028, 1.55 * reach, mGrip); haft.position.y = -0.2; g.add(haft);
    const top = 0.575 * reach;
    const collar = cyl(0.045, 0.04, 0.08, mTrim); collar.position.y = top; g.add(collar);
    const blade = bladeMesh(s.shape, 0.5, heavy ? 0.2 : 0.14, mHead); blade.position.y = top + 0.03; g.add(blade);
    const butt = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 8), mTrim); butt.rotation.x = Math.PI; butt.position.y = -0.2 - 0.775 * reach - 0.04; g.add(butt);
    const gem = gemMesh(s.elem, 0.03); gem.position.set(0, top, 0.045); g.add(gem);
    g.position.y = -0.15;
  } else if (s.type === 'bow') {
    const bend = s.shape === 'curved' || s.shape === 'hooked' ? 0.32 : heavy ? 0.2 : 0.26, half = 0.62 * reach, th = heavy ? 0.03 : 0.022;
    const xEnd = -bend * 0.25 + (s.shape === 'hooked' ? 0.08 : 0);
    for (const sgn of [1, -1]) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1 * sgn, 0), new THREE.Vector3(-bend * 0.7, half * 0.55 * sgn, 0), new THREE.Vector3(-bend * 0.55, half * 0.92 * sgn, 0), new THREE.Vector3(xEnd, half * sgn, 0)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, th, 6, false), mHead));
      const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.028, 0), mTrim);
      tip.position.copy(curve.getPoint(1)); g.add(tip);
    }
    g.add(cyl(0.034, 0.034, 0.22, mGrip));
    const str = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(xEnd, half, 0), new THREE.Vector3(xEnd, -half, 0)]);
    g.add(new THREE.Line(str, new THREE.LineBasicMaterial({ color: 0xe8e1cf })));
    const gem = gemMesh(s.elem, 0.03); gem.position.set(0.04, 0, 0); g.add(gem);
    g.position.x = 0.12;
  } else {
    // focus: a handle and a lens ring with the core floating in it
    const handle = cyl(0.026, 0.034, 0.5, mGrip); handle.position.y = -0.3; g.add(handle);
    const cap = cyl(0.05, 0.035, 0.07, mTrim); cap.position.y = -0.02; g.add(cap);
    const r = 0.17 * reach, spiky = s.shape === 'jagged' || s.shape === 'crown';
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, heavy ? 0.035 : 0.024, 6, spiky ? 7 : 18), mHead);
    ring.position.y = 0.05 + r; g.add(ring);
    if (spiky) for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i - 2) * 0.45, sp = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 5), mHead);
      sp.position.set(Math.cos(a) * (r + 0.04), 0.05 + r + Math.sin(a) * (r + 0.04), 0); sp.rotation.z = a - Math.PI / 2; g.add(sp);
    }
    const gem = gemMesh(s.elem, 0.06); gem.position.y = 0.05 + r; gem.userData.spin = true; g.add(gem);
    g.position.y = -0.05;
  }
  return g;
}

function disposeGroup(g) {
  g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
}

function makeStage(host) {
  const canvas = document.createElement('canvas');
  host.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  camera.position.set(0, 0.1, 3.4);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x2a2040, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(1.5, 2, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc83a, 0.7); rim.position.set(-2, 0.5, -1.5); scene.add(rim);
  const st = { renderer, scene, camera, group: null, raf: 0, yaw: 0.6, spin: true, drag: null, w: 0, h: 0, t: 0 };
  const size = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    if (w === st.w && h === st.h) return;
    st.w = w; st.h = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 4.3 : 3.4;
    camera.updateProjectionMatrix();
  };
  size();
  host.addEventListener('pointerdown', (e) => { st.drag = { x: e.clientX, yaw: st.yaw }; st.spin = false; host.setPointerCapture(e.pointerId); host.style.cursor = 'grabbing'; });
  host.addEventListener('pointermove', (e) => { if (st.drag) st.yaw = st.drag.yaw + (e.clientX - st.drag.x) * 0.012; });
  const up = () => { st.drag = null; host.style.cursor = ''; };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  const loop = () => {
    st.raf = requestAnimationFrame(loop);
    st.t += 1 / 60;
    if (st.spin) st.yaw += 0.006;
    if (st.group) {
      st.group.rotation.y = st.yaw;
      st.group.rotation.z = -0.12;
      st.group.traverse((o) => { if (o.userData.spin) o.rotation.y = st.t * 1.5; });
    }
    size();
    renderer.render(scene, camera);
  };
  loop();
  return st;
}

function setModel(s, d) {
  if (!stage) return;
  if (stage.group) { stage.scene.remove(stage.group); disposeGroup(stage.group); stage.group = null; }
  if (!s) return;
  const holder = new THREE.Group();
  holder.add(buildModel(s, d));
  stage.group = holder;
  stage.scene.add(holder);
}

function freeStage() {
  if (!stage) return;
  cancelAnimationFrame(stage.raf);
  if (stage.group) disposeGroup(stage.group);
  stage.renderer.dispose();
  try { stage.renderer.forceContextLoss(); } catch (e) { /* already gone */ }
  stage = null;
}

// ---- words ------------------------------------------------------------------------
function feel(s) {
  const r = s.reach >= 1.08 ? 'long reach' : s.reach <= 0.97 ? 'short reach' : 'even reach';
  const v = s.speed >= 1.06 ? 'quick in the hand' : s.speed <= 0.92 ? 'slow and weighty' : 'a steady swing';
  return r[0].toUpperCase() + r.slice(1) + ', ' + v + '.';
}

function factsHtml(p) {
  if (!p.ok) return '<div class="fu-big">' + esc(FORGE_TYPES[design.type].name) + '</div><div class="fu-dim">' + esc(p.why) + '</div>';
  const s = p.stats;
  let cmp = '';
  if (p.hand && p.delta) {
    const da = p.delta.atk;
    cmp = '<div>Against your ' + esc(p.hand.name) + ' (ATK ' + p.hand.atk + '): <b class="' + (da > 0 ? 'fu-up' : da < 0 ? 'fu-down' : '') + '">' + (da > 0 ? '+' : '') + da + ' ATK</b>' +
      (da < 0 ? ' <span class="fu-dim">Weaker than what you carry.</span>' : da === 0 ? ' <span class="fu-dim">As strong as what you carry.</span>' : '') + '</div>';
  }
  const elem = s.elem ? ELEM_WORD[s.elem] + ' ' : '';
  return '<div class="fu-big">' + esc(s.name) + '</div>' +
    '<div><b>ATK ' + (p.delta ? p.delta.newAtk : s.atk) + '</b> <span class="fu-dim">· ' + elem + esc(FORGE_TYPES[s.type].name.toLowerCase()) + ' · ' + feel(s) + '</span></div>' + cmp +
    '<div><b>' + esc(s.move.name) + '.</b> ' + esc(s.move.text) + '</div>' +
    (s.trait ? '<div><b>' + esc(s.trait.name) + '.</b> ' + esc(s.trait.text) + '</div>' : '');
}

function slotHtml(slot, label) {
  const id = design[slot], open = slotOpen === slot, mats = forgeMaterials();
  const m = id ? mats[id] : null;
  let h = '<button class="fu-slot' + (open ? ' on' : '') + '" data-f="slot" data-a="' + slot + '"><span class="lab">' + esc(label) + '</span><span class="val">' +
    (m ? '<i class="sw" style="background:' + m.tint + '"></i>' + esc(nameOf(id)) : '<span class="fu-dim">' + (SLOT_REQUIRED[slot] ? 'Choose one' : 'None') + '</span>') + '</span><span class="fu-dim">' + (open ? '–' : '+') + '</span></button>';
  if (!open) return h;
  h += '<div class="fu-mats">';
  if (!SLOT_REQUIRED[slot]) h += '<button class="fu-mat' + (!id ? ' on' : '') + '" data-f="mat" data-a=""><span class="n fu-dim">None</span></button>';
  const need = SLOT_COST[slot], list = materialsForSlot(slot), long = list.length > 14;
  for (const x of list) {
    const n = have(x.id);
    // a long list stays readable: beast parts you have never held stay hidden until you hold one
    if (long && n <= 0 && x.id !== id && x.beast && !x.boss) continue;
    h += '<button class="fu-mat' + (x.id === id ? ' on' : '') + '" data-f="mat" data-a="' + x.id + '"><i class="sw" style="background:' + x.tint + '"></i><span class="n">' + esc(nameOf(x.id)) + (x.boss ? ' <span class="fu-dim">· trait</span>' : '') + '</span><span class="h' + (n < need ? ' short' : '') + '">' + n + ' / ' + need + '</span></button>';
    if (x.id === id) h += '<div class="fu-src">' + esc(sourceOf(x.id) || 'Found in the world.') + '</div>';
  }
  return h + '</div>';
}

function keptHtml() {
  const list = keptDesigns();
  if (!list.length) return '<div class="fu-empty">Designs you forge are kept here, even when the weapon breaks. Forge one to start.</div>';
  let h = '';
  for (let i = 0; i < list.length; i++) {
    const p = preview(list[i]);
    if (!p.ok) continue;
    h += '<button class="fu-kept" data-f="kept" data-a="' + i + '">' + esc(p.stats.name) + '<small>' + esc(FORGE_TYPES[p.stats.type].name) + ' · ATK ' + p.stats.atk + ' · ' +
      (p.canForge ? 'You have the materials.' : p.missing.length + ' material' + (p.missing.length > 1 ? 's' : '') + ' short.') + '</small></button>';
  }
  return h;
}

function render() {
  if (!root) return;
  const p = preview(design);
  root.querySelector('.fu-facts').innerHTML = factsHtml(p);
  const t = FORGE_TYPES[design.type];
  root.querySelector('.fu-tabs').innerHTML = TYPES.map((k) => '<button class="' + (tab === k ? 'on' : '') + '" data-f="type" data-a="' + k + '">' + FORGE_TYPES[k].name + '</button>').join('') +
    '<button class="' + (tab === 'kept' ? 'on' : '') + '" data-f="type" data-a="kept">Kept</button>';
  const sc = root.querySelector('.fu-scroll'), top = sc.scrollTop;
  if (tab === 'kept') sc.innerHTML = keptHtml();
  else {
    let h = '';
    for (const slot of FORGE_SLOTS) h += slotHtml(slot, t[slot]);
    h += '<div class="fu-h">Colour</div><div class="fu-cols">' + COLOURS.map((c) => '<button class="fu-col' + (c ? '' : ' mat') + ((design.colour || null) === c ? ' on' : '') + '" data-f="col" data-a="' + (c || '') + '" title="' + (c ? 'Free' : 'As the materials give') + '"' + (c ? ' style="background:' + c + '"' : '') + '></button>').join('') + '</div>' +
      '<div class="fu-dim" style="font-size:12px">Colour and name are free. They never change how it fights.</div>';
    sc.innerHTML = h;
  }
  sc.scrollTop = top;
  let foot = '';
  if (p.ok) {
    const mats = forgeMaterials();
    foot = '<div class="fu-cost">' + p.cost.map((c) => '<span><i class="sw" style="background:' + (mats[c.id] ? mats[c.id].tint : '#777') + '"></i>' + esc(c.name) + ' <b class="' + (c.have < c.need ? 'fu-down' : '') + '">' + c.have + '/' + c.need + '</b></span>').join('') + '</div>';
  }
  const why = note || (!p.ok ? p.why : !p.canForge ? 'Need ' + p.missing.map((m) => m.short + ' more ' + m.name).join(', ') + '.' : '');
  foot += '<button class="fu-go" data-f="forge"' + (p.ok && p.canForge ? '' : ' disabled') + '>Forge</button><div class="fu-why' + (note && note.indexOf('Forged') === 0 ? ' ok' : '') + '">' + esc(why) + '</div>';
  root.querySelector('.fu-foot').innerHTML = foot;
  const nm = root.querySelector('.fu-name');
  if (document.activeElement !== nm) { nm.value = design.name || ''; nm.placeholder = p.ok ? p.stats.name : 'Name it'; }
  setModel(p.ok ? p.stats : null, design);
}

function onClick(e) {
  const b = e.target.closest('[data-f]');
  if (!b || !root.contains(b)) return;
  const f = b.getAttribute('data-f'), a = b.getAttribute('data-a');
  if (f === 'close') { close(); return; }
  note = '';
  if (f === 'type') {
    tab = a;
    if (a !== 'kept' && a !== design.type) {
      const keep = design.colour;
      design = startDesign(a);
      if (keep) design.colour = keep;
    }
  } else if (f === 'slot') slotOpen = slotOpen === a ? '' : a;
  else if (f === 'mat') { if (a) design[slotOpen] = a; else delete design[slotOpen]; }
  else if (f === 'col') { if (a) design.colour = a; else delete design.colour; }
  else if (f === 'kept') { const d = keptDesigns()[+a]; if (d) { design = JSON.parse(JSON.stringify(d)); tab = design.type; slotOpen = 'head'; } }
  else if (f === 'forge') {
    const r = forge(normDesign(design));
    note = r.ok ? 'Forged. ' + (WEAPONS[r.inst.id] ? WEAPONS[r.inst.id].name : 'It') + ' is in your bag. Equip it from the party menu.' : r.why;
  }
  render();
}

// ---- open / close ------------------------------------------------------------------
function onKey(e) {
  if (!openFlag) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
  if (e.target && e.target.classList && e.target.classList.contains('fu-name')) e.stopPropagation(); // typing a name is not a game key
}

export function open(o = {}) {
  if (typeof document === 'undefined') return;
  init();
  if (openFlag) close();
  opts = o;
  openFlag = true;
  note = '';
  const lead = G.party.heroes[G.party.members[0]];
  const hand = lead ? weaponByUid(lead.weapon) : null;
  const ht = hand && WEAPONS[hand.id] ? WEAPONS[hand.id].type : 'sword';
  tab = TYPES.indexOf(ht) >= 0 ? ht : 'sword';
  design = startDesign(tab);
  slotOpen = 'head';
  root = document.createElement('div');
  root.id = 'forgeui';
  root.innerHTML = '<div class="fu-panel"><div class="fu-left"><div class="fu-top"><h2>Forge</h2><input class="fu-name" maxlength="24" spellcheck="false" aria-label="Name"><button class="fu-x" data-f="close">Close · Esc</button></div>' +
    '<div class="fu-stage"><span class="fu-hint">Drag to turn</span></div><div class="fu-facts"></div></div>' +
    '<div class="fu-right"><div class="fu-tabs"></div><div class="fu-scroll"></div><div class="fu-foot"></div></div></div>';
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  const nm = root.querySelector('.fu-name');
  nm.addEventListener('input', () => {
    const v = cleanName(nm.value);
    if (v) design.name = v; else delete design.name;
    note = '';
    root.querySelector('.fu-facts').innerHTML = factsHtml(preview(design));
  });
  window.addEventListener('keydown', onKey, true);
  stage = makeStage(root.querySelector('.fu-stage'));
  render();
}

export function close() {
  if (!openFlag) return;
  openFlag = false;
  closedAt = Date.now();
  window.removeEventListener('keydown', onKey, true);
  freeStage();
  if (root) root.remove();
  root = null;
  const cb = opts && opts.onClose;
  opts = null;
  if (cb) cb();
}

export function isOpen() { return openFlag || Date.now() - closedAt < 250; }

// ---- menu pieces --------------------------------------------------------------------
/** Wear line, Care and Design buttons for the menu's forge detail. `sel` is the menu entry or a weapon instance. */
export function menuBits(sel) {
  const inst = sel && sel.inst ? sel.inst : sel;
  const isWeapon = sel && (sel.kind === undefined || sel.kind === 'weapon');
  let h = '';
  if (inst && isWeapon && wear.wears(inst)) {
    const r = (WEAPONS[inst.id] && WEAPONS[inst.id].rarity) || 1;
    const word = wear.wearWord((inst.wear || 0) / wear.wearBudget(r));
    h += '<p class="' + (word ? 'fg-wear' : 'fine') + '">' + (word || 'In good shape.') + '</p>';
    if (inst.wear > 0) h += '<button class="btn fg-care" data-act="fcare" data-arg="' + esc(inst.uid) + '">Care for it · ' + wear.careCost(r) + ' glint</button>';
  }
  return h + '<button class="btn" data-act="fdesign">Design a weapon</button>';
}

/** Care for a weapon, answered in the { ok, reason } shape the menu's result() reads. */
export function care(uid) {
  const r = wear.care(uid);
  return { ok: r.ok, reason: r.why || '' };
}
