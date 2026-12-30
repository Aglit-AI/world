// =============================================================================
// World: cafe/index.js
// What changes at Seb's Cafe: steam, the panes of the cake case, chalk on the slates, the chairs one can sit on, ordering at the counter, and the
// "back soon" sign with the honesty box while nobody stands behind it. The house itself is house.js, its walls plan.js, the food menu.js.
//   init({ scene }) once · update(dt) every frame, after the townsfolk moved
// Who works there comes from the townsfolk: this file only looks whether Cindy is at her place, so every player sees the same.
// =============================================================================
import * as THREE from 'three';
import { G, emit } from '../../../../core.js';
import { SHOPS, ITEMS } from '../../content/data.js';
import { toonMat } from '../../../../rendering/toon.js';
import { pairMat } from '../../../../characters/look/cohesion.js';
import { CAFE, HOUSE, COUNTER, CASE, SHELF, CHAIRS, SEAT, COUNTER_SPOT, at, local } from './plan.js';
import * as stage from '../../../../rendering/environment/stage.js';
import { STEAM, glow } from './house.js';
import { CAFE_SHOP } from './menu.js';

const KEEPER = 'cindy', NEAR = 48, PER = 5, LIFE = 2.8, M = new THREE.Matrix4(), day = new THREE.Color('#fffaf4'), dark = new THREE.Color('#a596b8');
let scene = null, root = null, note = null, steam = null, t = 0, slow = 0, away = null, npc = null, sat = null, order = null, chair = null, near = null;
SHOPS[CAFE_SHOP.id] = CAFE_SHOP;

/** Chalk on a board: draw(ctx, w, h) */
function chalk(w, h, px, draw, back) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext('2d'); x.fillStyle = back; x.fillRect(0, 0, c.width, c.height); draw(x, c.width, c.height); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toonMat('#ffffff', { map: m, ramp: 'terrain', rim: 0 })); q.userData.noOutline = true; return q; }
const font = (px, bold = true) => (bold ? '700 ' : '400 ') + Math.round(px) + 'px Philosopher, Georgia, serif', WHITE = '#fbeed6', PINK = '#eeb0a6', GOLD = '#efc672';
function cup(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * 0.5, y); c.quadraticCurveTo(x - s * 0.45, y + s * 0.6, x, y + s * 0.6); c.quadraticCurveTo(x + s * 0.45, y + s * 0.6, x + s * 0.5, y); c.closePath(); c.stroke(); c.beginPath(); c.arc(x + s * 0.55, y + s * 0.2, s * 0.17, -1.4, 1.7); c.stroke(); for (const d of [-0.2, 0.12]) { c.beginPath(); c.moveTo(x + d * s, y - s * 0.15); c.quadraticCurveTo(x + (d + 0.18) * s, y - s * 0.35, x + d * s, y - s * 0.55); c.stroke(); } }
function bike(c, x, y, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.05; c.lineCap = c.lineJoin = 'round'; for (const d of [-0.42, 0.42]) { c.beginPath(); c.arc(x + d * s, y, s * 0.24, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - s * 0.42, y); c.quadraticCurveTo(x - s * 0.05, y - s * 0.5, x + s * 0.33, y - s * 0.32); c.lineTo(x + s * 0.42, y); c.moveTo(x + s * 0.33, y - s * 0.32); c.lineTo(x + s * 0.29, y - s * 0.5); c.lineTo(x + s * 0.42, y - s * 0.53); c.moveTo(x - s * 0.42, y); c.lineTo(x - s * 0.04, y - s * 0.02); c.lineTo(x - s * 0.18, y - s * 0.44); c.moveTo(x - s * 0.28, y - s * 0.46); c.lineTo(x - s * 0.08, y - s * 0.46); c.stroke(); }

function build() {
  root = new THREE.Group(); root.name = 'sebs cafe'; root.position.set(CAFE.x, CAFE.y, CAFE.z); root.rotation.y = CAFE.yaw; scene.add(root);
  const board = '#463d54';
  const menu = chalk(1.38, 0.98, 512, (c, w, h) => { c.textBaseline = 'middle'; c.fillStyle = GOLD; c.textAlign = 'left'; c.font = font(h * 0.135); c.fillText('Today', w * 0.08, h * 0.15); cup(c, w * 0.84, h * 0.15, h * 0.15, PINK);
    CAFE_SHOP.stock.forEach((s, i) => { const y = h * (0.4 + i * 0.215); c.fillStyle = WHITE; c.textAlign = 'left'; c.font = font(h * 0.115); c.fillText(ITEMS[s.item].name, w * 0.08, y); c.textAlign = 'right'; c.fillStyle = GOLD; c.fillText(String(s.price), w * 0.93, y); }); }, board);
  menu.position.set(SHELF.x + 1.45, 1.88, -HOUSE.D / 2 + 0.165); root.add(menu);
  for (const s of [-1, 1]) { const q = chalk(0.46, 0.72, 256, (c, w, h) => { cup(c, w * 0.47, h * 0.25, w * 0.4, GOLD); c.fillStyle = WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h * 0.115); ['coffee', 'tea', 'cake'].forEach((l, i) => c.fillText(l, w / 2, h * (0.56 + i * 0.14))); }, board); const g = new THREE.Group(); g.position.set(-1.7, 0.5, 5.15 + s * 0.13); g.rotation.x = -s * 0.2; q.position.set(0, 0.03, s * 0.03); q.rotation.y = s > 0 ? 0 : Math.PI; g.add(q); root.add(g); }
  // panes of the cake case: a breath of light on glass, nothing more
  const glass = new THREE.MeshBasicMaterial({ color: '#dfeaf6', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }), h = CASE.h - COUNTER.h, pane = (w, d, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), glass); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.userData.noOutline = true; q.raycast = () => {}; root.add(q); };
  for (const s of [-1, 1]) pane(CASE.w - 0.04, h, CASE.x, COUNTER.h + h / 2, COUNTER.z + s * 0.27, 0, 0); for (const s of [-1, 1]) pane(0.54, h, CASE.x + s * (CASE.w / 2 - 0.02), COUNTER.h + h / 2, COUNTER.z, 0, Math.PI / 2); pane(CASE.w - 0.04, 0.54, CASE.x, CASE.h, COUNTER.z, -Math.PI / 2, 0);
  // while nobody is behind the counter
  note = new THREE.Group(); note.position.set(0.55, COUNTER.h, COUNTER.z + 0.1); root.add(note);
  const soon = chalk(0.5, 0.36, 384, (c, w, h2) => { c.fillStyle = '#6b3558'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h2 * 0.27); c.fillText('Back soon', w / 2, h2 * 0.27); bike(c, w / 2, h2 * 0.75, h2 * 0.62, '#6b3558'); }, '#fbeed6'); soon.position.set(-0.08, 0.2, 0); soon.rotation.x = -0.16; const B = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.4, 0.025), pairMat('prop', ['#86436b', '#512c56'], {})); B.position.set(-0.08, 0.2, -0.018); B.rotation.x = -0.16; B.castShadow = true; note.add(soon, B);
  const wood = pairMat('prop', ['#a8714f', '#6b4256'], {}), brass = pairMat('prop', ['#e5b355', '#99664a'], {}), box = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.19, 0.2), wood), slot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.02), pairMat('prop', ['#38202e', '#241522'], {})), lid = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.22), brass); box.position.set(0.37, 0.095, 0.08); lid.position.set(0.37, 0.2, 0.08); slot.position.set(0.37, 0.215, 0.08); box.castShadow = true;
  const label = chalk(0.22, 0.1, 192, (c, w, h2) => { c.fillStyle = '#6b3558'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h2 * 0.52); c.fillText('Pay here', w / 2, h2 * 0.54); }, '#fbeed6'); label.position.set(0.37, 0.1, 0.182); note.add(box, lid, slot, label);
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 12), brass); q.position.set(0.53 + i * 0.035, 0.005 + (i === 1 ? 0.008 : 0), 0.14 - (i % 2) * 0.05); note.add(q); }
  root.traverse((o) => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false }), STEAM.length * PER);
  steam.name = 'coffee steam'; steam.frustumCulled = false; steam.matrixAutoUpdate = false; steam.raycast = () => {}; steam.userData.noOutline = true; scene.add(steam);
}
const thing = (id, kind, use) => ({ id, kind, x: 0, y: -99, z: 0, radius: 0.5, prompt: '', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use });
function sit() {
  const c = near; if (!c || G.player.seat) return false; const p = G.player.pos, [x, z] = at(c[0], c[1]); sat = { x, z, back: { x: p.x, z: p.z } };
  G.player.seat = { x, z, y: CAFE.y, h: SEAT + 0.02, yaw: CAFE.yaw + c[2], bed: false, t: 0, back: sat.back }; const a = G.sys.audio; if (a && a.play) a.play('ui_click'); return true;
}
/** Is Cindy at her place behind the counter? */
export function served() {
  if (!npc || !G.npcs.includes(npc)) npc = G.npcs.find((n) => n.id === KEEPER) || null;
  return !!(npc && npc.visible && !npc.down && Math.hypot(npc.x - COUNTER_SPOT.x, npc.z - COUNTER_SPOT.z) < 1.3);
}
function offers(lx, lz) {
  if (G.interactables) for (const q of [order, chair]) if (!G.interactables.includes(q)) G.interactables.push(q);
  const free = !G.player.seat, y = CAFE.y;
  { const px = Math.max(-0.9, Math.min(2.6, lx)), [x, z] = at(px, COUNTER.z + 0.3); order.x = x; order.y = y; order.z = z; order.enabled = free && lz > COUNTER.z && lz < 2.6 && lx > -1.5; order.radius = 0.35; order.prompt = away ? 'Help yourself' : 'Order'; order.label = CAFE.sign; }
  near = null; let bd = 1.3; if (free) for (const c of CHAIRS) { const d = Math.hypot(c[0] - lx, c[1] - lz); if (d < bd) { bd = d; near = c; } }
  chair.enabled = !!near; if (near) { const [x, z] = at(near[0], near[1]); chair.x = x; chair.y = y; chair.z = z; chair.prompt = 'Sit'; chair.label = 'Chair'; }
}

export function init(ctx) {
  scene = ctx.scene; order = thing('cafe_order', 'cafe', () => { emit('menu:open', { menu: 'shop', arg: CAFE_SHOP.id }); return true; }); chair = thing('cafe_chair', 'cafe', sit);
}
export function update(dt) {
  if (!scene) return; const p = G.player.pos, close = G.mode !== 'title' && Math.hypot(p.x - CAFE.x, p.z - CAFE.z) < NEAR;
  if (sat && !G.player.seat) { if (Math.hypot(p.x - sat.x, p.z - sat.z) < 0.3) G.sys.player.teleport(sat.back.x, sat.back.z); sat = null; }
  if (!close) { if (root) root.visible = steam.visible = false; if (order.enabled) order.enabled = false; if (chair.enabled) chair.enabled = false; return; }
  if (!root) build(); root.visible = steam.visible = true;
  slow -= dt; if (slow <= 0) { slow = 0.15; const a = !served(); if (a !== away) { away = a; note.visible = a; } const [lx, lz] = local(p.x, p.z); offers(lx, lz); }
  t += dt; const look = stage.getLook(), night = look && look.time ? look.time.window : G.env.night || 0; glow(night); steam.material.color.copy(day).lerp(dark, night); steam.material.opacity = 0.2 + 0.16 * night; let k = 0; const f = 0.75 + 0.45 * night;
  STEAM.forEach(([lx, y, lz, s], i) => { const [x, z] = at(lx, lz), rest = away && i < 2 ? 0.45 : 1; for (let j = 0; j < PER; j++) { const u = (t / LIFE + j / PER + i * 0.37) % 1, r = s * f * rest * (0.04 + 0.12 * u) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 2.2); M.makeScale(r, r * 1.2, r); M.setPosition(x + Math.sin(t * 1.1 + j * 2.1 + i) * 0.05 * u, CAFE.y + y + u * (0.45 + s * 0.75), z + Math.cos(t * 0.9 + j * 1.7 + i) * 0.05 * u); steam.setMatrixAt(k++, M); } });
  steam.instanceMatrix.needsUpdate = true;
}
