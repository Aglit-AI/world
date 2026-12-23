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
import { G, on, emit, itemCount, weaponByUid, equippedBy } from './core.js';
import { WEAPONS, HEROES, DIALOGUES } from './data.js';
import { FORGE_TYPES, FORGE_SLOTS, SLOT_REQUIRED, SLOT_COST, ELEMENT_TINT, forgeMaterials, materialsForSlot, normDesign, cleanName, matName } from './gearparts.js';
import { preview, forge, keptDesigns, heroForType } from './gearforge.js';
import { buildModel } from './gearmodel.js';
import { outlineTree } from './toon.js';
import { sourceOf } from './gearsource.js';
import * as wear from './gearwear.js';

const TYPES = ['sword', 'bow', 'focus', 'glaive'];
// free colours for the trim. null keeps the colour the materials give.
const COLOURS = [null, '#2b2a33', '#e8e1cf', '#9b2f2f', '#c47a2c', '#d9b54a', '#3f6e46', '#2f5d7c', '#5a3f86', '#a3536f'];
const ELEM_WORD = { ember: 'Ember', rime: 'Rime', volt: 'Volt', bloom: 'Bloom', tide: 'Tide', lumen: 'Lumen' };

let root = null, openFlag = false, closedAt = 0, opts = null;
let made = 0, design = null, slotOpen = 'head', tab = 'sword', note = '';
let stage = null; // { renderer, scene, camera, group, raf, yaw, drag }

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = matName;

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
#forgeui .fu-go.two{background:none;border:1px solid #ffc83a;color:#ffe2a0}
#forgeui .fu-own{display:flex;align-items:center;gap:8px;padding:9px 2px;border-bottom:1px solid rgba(255,226,160,.08);font-size:14px}#forgeui .fu-own>div{flex:1;min-width:0}#forgeui .fu-own small{display:block;color:rgba(241,233,216,.7);font-size:12px;margin-top:4px}#forgeui .fu-x:disabled{opacity:.4;cursor:default}
.fu-bar{display:inline-block;width:88px;height:6px;margin-right:8px;background:rgba(255,226,160,.18);vertical-align:1px}.fu-bar b{display:block;height:100%;background:#ffc83a}
.fg-wear{color:#e0a35a}.fg-care{margin-right:8px}
`;

export function init() {
  if (typeof document === 'undefined' || document.getElementById('forgeui-css')) return;
  // Brannoc offers the forge itself, not a menu on the way to it
  const talk = DIALOGUES.brannoc_idle, at = talk && Array.isArray(talk.choices) ? talk.choices.findIndex((c) => /^Forge/.test(c.text)) : -1;
  if (at >= 0) { talk.choices[at].text = 'Look over my gear'; talk.choices.unshift({ text: 'Forge or repair a weapon', actions: [['flag', 'forge_now']] }); }
  on('dialogue:close', () => { const f = G.quests && G.quests.flags; if (!f || !f.forge_now) return; delete f.forge_now; const ui = G.sys.ui; if (ui && ui.openMenu) ui.openMenu('forge'); open({ onClose: () => { if (ui && ui.closeMenu) ui.closeMenu(); } }); });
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

// ---- the stage (the model itself: gearmodel.js) ---------------------------------------
function disposeGroup(g) {
  g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });       // the toon materials are shared with the world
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
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x8a7ab8, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(1.5, 2, 2.5); scene.add(key);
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

function setModel(s) {
  if (!stage) return;
  if (stage.group) { stage.scene.remove(stage.group); disposeGroup(stage.group); stage.group = null; }
  if (!s) return;
  const holder = new THREE.Group();
  holder.add(buildModel(s, { toon: true })); outlineTree(holder, 0.007);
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
const SUB_WORD = { hpPct: 'HP', defPct: 'DEF', atkPct: 'ATK', crit: 'crit rate', critDmg: 'crit damage', energyRate: 'energy gain' };
/** The bonus the grip, core and finish give, in words. */
function bonus(s) {
  const out = []; for (const k in s.sub || {}) out.push('+' + Math.round(s.sub[k] * 1000) / 10 + '% ' + (SUB_WORD[k] || (k.indexOf('elem_') === 0 ? ELEM_WORD[k.slice(5)] + ' damage' : k)));
  return out.join(', ');
}
const wearBar = (w) => { const left = Math.max(0, 1 - (w || 0)); return '<i class="fu-bar" title="' + Math.round(left * 100) + '% left"><b style="width:' + Math.round(left * 100) + '%' + (left <= 0.25 ? ';background:#e0806a' : '') + '"></b></i>'; };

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
    '<div><b>ATK ' + (p.delta ? p.delta.newAtk : s.atk) + '</b> <span class="fu-dim">· ' + elem + esc(FORGE_TYPES[s.type].name.toLowerCase()) + (bonus(s) ? ' · ' + bonus(s) : '') + '</span></div>' + cmp +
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
    // a long list stays readable: beast and monster parts you do not hold stay hidden until you hold one
    if (long && n <= 0 && x.id !== id && (x.beast || x.from) && !x.boss) continue;
    h += '<button class="fu-mat' + (x.id === id ? ' on' : '') + '" data-f="mat" data-a="' + x.id + '"><i class="sw" style="background:' + x.tint + '"></i><span class="n">' + esc(nameOf(x.id)) + (x.boss ? ' <span class="fu-dim">· trait</span>' : '') + '</span><span class="h' + (n < need ? ' short' : '') + '">' + n + ' / ' + need + '</span></button>';
    if (x.id === id) h += '<div class="fu-src">' + esc(sourceOf(x.id) || 'Found in the world.') + '</div>';
  }
  return h + '</div>';
}

/** Forged weapons in the bag: how worn, Repair, Equip. */
function mineHtml() {
  const list = G.inv.weapons.filter((w) => wear.wears(w)); if (!list.length) return '';
  return '<div class="fu-h">Your forged weapons</div>' + list.map((w) => {
    const d = WEAPONS[w.id], by = equippedBy(w.uid), hero = heroForType(d.type), cost = wear.careCost(d.rarity), uid = esc(w.uid);
    return '<div class="fu-own"><div><b>' + esc(d.name) + '</b><small>' + wearBar(w.wear) + esc(wear.wearWord(w.wear || 0) || (w.wear > 0.01 ? 'In good shape.' : 'As new.')) + '</small></div>' +
      (w.wear > 0 ? '<button class="fu-x" data-f="repair" data-a="' + uid + '"' + (G.inv.glint < cost ? ' disabled' : '') + '>Repair · ' + cost + ' glint</button>' : '') +
      (by ? '<span class="fu-dim">In ' + esc(who(by)) + '\u2019s hands</span>' : '<button class="fu-x" data-f="equip" data-a="' + uid + '">Give to ' + esc(who(hero)) + '</button>') + '</div>';
  }).join('');
}
const who = (id) => (G.sys.names ? G.sys.names.nameOf(id) : HEROES[id] && HEROES[id].name) || 'nobody';
function equip(uid) { const w = weaponByUid(uid), hero = w && WEAPONS[w.id] && heroForType(WEAPONS[w.id].type), q = G.sys.quests; if (!hero || !q || !q.equipWeapon) return 'Nobody can carry it.'; const r = q.equipWeapon(hero, w.uid); return r && r.ok ? who(hero) + ' carries it now.' : (r && r.reason) || 'That did not work.'; }

function keptHtml() {
  const list = keptDesigns();
  if (!list.length) return '<div class="fu-empty">Designs you forge are kept here, even when the weapon breaks. Forge one to start.</div>';
  let h = '<div class="fu-h">Kept designs</div>';
  for (let i = 0; i < list.length; i++) {
    const p = preview(list[i]);
    if (!p.ok) continue;
    h += '<button class="fu-kept" data-f="kept" data-a="' + i + '">' + esc(p.stats.name) + '<small>' + esc(FORGE_TYPES[p.stats.type].name) + ' · ATK ' + (p.delta ? p.delta.newAtk : p.stats.atk) + ' · ' +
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
    '<button class="' + (tab === 'mine' ? 'on' : '') + '" data-f="type" data-a="mine">Yours</button>';
  const sc = root.querySelector('.fu-scroll'), top = sc.scrollTop;
  if (tab === 'mine') sc.innerHTML = mineHtml() + keptHtml();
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
  foot += '<button class="fu-go" data-f="forge"' + (p.ok && p.canForge ? '' : ' disabled') + '>Forge</button>' + (made ? '<button class="fu-go two" data-f="equip" data-a="' + esc(made) + '">Give it to ' + esc(who(p.hero)) + '</button>' : '') + '<div class="fu-why' + (/^(Forged|Repaired)|carries it now/.test(note) ? ' ok' : '') + '">' + esc(why) + '</div>';
  root.querySelector('.fu-foot').innerHTML = foot;
  const nm = root.querySelector('.fu-name');
  if (document.activeElement !== nm) { nm.value = design.name || ''; nm.placeholder = p.ok ? p.stats.name : 'Name it'; }
  setModel(p.ok ? p.stats : null);
}

function onClick(e) {
  const b = e.target.closest('[data-f]');
  if (!b || !root.contains(b)) return;
  const f = b.getAttribute('data-f'), a = b.getAttribute('data-a');
  if (f === 'close') { close(); return; }
  note = ''; if (f !== 'equip' && f !== 'forge') made = 0;
  if (f === 'type') {
    tab = a;
    if (a !== 'mine' && a !== design.type) {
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
    made = r.ok ? r.inst.uid : 0; note = r.ok ? 'Forged. ' + (WEAPONS[r.inst.id] ? WEAPONS[r.inst.id].name : 'It') + ' is yours.' : r.why;
  } else if (f === 'equip') { note = equip(+a); made = 0; emit('save:request', {}); }
  else if (f === 'repair') { const r = wear.care(+a); note = r.ok ? 'Repaired, as good as new.' : r.why; if (r.ok) emit('save:request', {}); }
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
  design = startDesign(tab); made = 0;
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
    const word = wear.wearWord(inst.wear || 0);
    h += '<p class="' + (word ? 'fg-wear' : 'fine') + '">' + wearBar(inst.wear) + (word || 'In good shape.') + '</p>';
    if (inst.wear > 0) h += '<button class="btn fg-care" data-act="fcare" data-arg="' + esc(inst.uid) + '">Repair · ' + wear.careCost(r) + ' glint</button>';
  }
  return h + '<button class="btn" data-act="fdesign">Design a weapon</button>';
}

/** Care for a weapon, answered in the { ok, reason } shape the menu's result() reads. */
export function care(uid) {
  const r = wear.care(uid);
  return { ok: r.ok, reason: r.why || '' };
}
