// =============================================================================
// Aglit World  creator/lucas.js
// Lucas, the figure of The Creator (CREATOR.md 4, CONTRACT.md): a boy who stands
// beside the Tending Post on the home lot. Interact ("Ask") opens his panel
// (ask.js). The small light beside him tells the truth about the assistant link:
// dark = nothing connected, steady = connected, bright = a change is being made.
// He never speaks for an assistant; when none is connected he says so.
// Budget: the figure (shared toon body or one VRM skin) + 2 draws for the light.
// =============================================================================
import * as THREE from 'three';
import { G, on, heightAt } from '../core.js';
import { createVrmHero, registerCostume } from '../anime/vrmhero.js';

const ID = 'creator:lucas';
const LOT = { x: 35.5, z: 3.5 };                 // lot coordinates, beside the Tending Post
const SEE = 70;                                  // farther than this he is not drawn
const NAVY = '#222a5c', SKY = '#86c9ff', WHITE = '#f3f5f9', VIOLET = '#7a64d8';
const MODEL = {
  height: 1.2, headScale: 1.16, build: 'slim', skin: '#f2d3c0',
  hair: { color: NAVY, style: 'short', shade: '#141838' },
  eyes: { color: '#3a8dff' },
  outfit: { style: 'tunic', top: WHITE, trim: SKY, bottom: NAVY, boots: WHITE, gloves: null, accent: SKY },
};

let own = null, home = null, scene = null, fig = null, glow = null, core = null, it = null, asked = false, wait = 0, t = 0, yT = 0;
let link = { open: false, connected: false, name: '', busy: false };
const changes = [];                              // changes made by an assistant since the game started: { id, label, undone }

/** What the light and the panel know about the assistant link. Read from team Connector's G.sys.link when it exists. */
export function linkState() {
  const L = G.sys && G.sys.link;
  if (!L) return { ready: false, open: false, connected: false, name: '', busy: false };
  let s = null; try { s = typeof L.state === 'function' ? L.state() : L; } catch (err) { s = null; }
  s = s || {};
  return { ready: true, open: !!s.open, connected: !!s.connected, name: typeof s.name === 'string' ? s.name.slice(0, 40) : '', busy: !!s.busy, connect: typeof L.connect === 'function' ? () => L.connect() : null };
}
export const madeChanges = () => changes.slice();
export const where = () => (fig ? fig.root.position : null);

export function init(api) {
  own = api.own; home = api.home; scene = api.ctx && api.ctx.scene;
  if (!scene || !home || !home.toWorld) return;
  registerCostume(dress);
  import('../player.js').then((p) => { if (p.buildHumanoid) build(p.buildHumanoid); }).catch((err) => console.warn('[creator] Lucas has no body:', err));
  on('link:changed', () => { link = linkState(); });
}

function build(buildHumanoid) {
  try { fig = buildHumanoid(Object.assign({}, MODEL), { npc: true }); } catch (err) { console.warn('[creator] Lucas could not be built:', err); return; }
  fig.root.name = 'Lucas'; fig.root.visible = false; if (fig.rig) fig.rig.visible = false;
  scene.add(fig.root); place();
  // the light: a small core and a soft halo, floating by his right hand
  core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: '#2b2744' }));
  glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: SKY, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.scale.setScalar(0.5); core.add(glow); fig.root.add(core); core.position.set(0.32, 0.86, 0.18);
  it = { id: 'creator_lucas', kind: 'creator', x: 0, y: 0, z: 0, radius: 1.6, prompt: 'Ask', label: 'Lucas', enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => own.openCreator('now') };
  place(); G.interactables.push(it); link = linkState();
}

function place() {
  if (!fig) return; const [x, z] = home.toWorld(LOT.x, LOT.z), y = heightAt(x, z);
  fig.root.position.set(x, y, z); if (it) { it.x = x; it.y = y; it.z = z; }
}

function halo() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

/** The wardrobe of the VRM skin: white hoodie with sky trim, navy track pants, white and blue trainers, navy hair with a violet light, and the small dark A. */
async function dress(sk) {
  if (!sk || sk.id !== ID) return;
  sk.tint(/Tops/, ['#b9c3d6', WHITE, '#ffffff'], 1);
  sk.tint(/Bottoms/, ['#121735', NAVY, '#3a4688'], 1);
  sk.tint(/Shoes/, ['#5c8fd0', WHITE, '#ffffff'], 1);
  sk.tint(/HAIR|HairBack/, ['#121530', NAVY, VIOLET], 1);
  sk.tint(/EyeIris/, ['#1d4fb8', '#3a8dff', '#a9dcff'], 1);
  if (sk.hide) sk.hide(/AccessoryNeck/);
  const chest = sk.attach && sk.attach.chest; if (!chest) return;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#1b1f3a'; g.font = '700 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', 32, 35);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const a = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
  a.name = 'lucas-A'; a.position.set(0.055, 0.06, 0.105); chest.add(a);
}

export function changed(e) {
  if (!e) return;
  if (e.by === 'creator' && !e.undone) { changes.unshift({ id: e.id, label: String(e.label || 'a change').slice(0, 80), undone: false }); if (changes.length > 30) changes.pop(); }
  if (e.undone) for (const c of changes) if (c.id === e.id) c.undone = true;
}

export function update(dt) {
  if (!fig) return;
  const p = fig.root.position, cam = G.three && G.three.camera, play = G.mode === 'play' || G.mode === 'menu';
  const near = !!cam && play && cam.position.distanceToSquared(p) < SEE * SEE;
  if (fig.root.visible !== near) fig.root.visible = near;
  if (it) it.enabled = near && !(home && home.tending);
  if (!near) return;
  if ((yT -= dt) <= 0) { yT = 1; place(); link = linkState(); if (it && !G.interactables.includes(it)) G.interactables.push(it); }   // a new game starts the list afresh
  if (!asked) { asked = true; createVrmHero(ID, fig.model || MODEL, fig, { npc: true, set: { file: 'tock.vrm', head: 1.24, walk: 'walk', idleAlt: null } }); }
  if (!fig.skin && fig.rig) { wait += dt; if (wait > 1.2) fig.rig.visible = true; }
  // turn slowly toward a hero who comes close, otherwise look out over the lot
  const hp = G.player && G.player.pos; let want = 0.6;
  if (hp) { const dx = hp.x - p.x, dz = hp.z - p.z; if (dx * dx + dz * dz < 64) want = Math.atan2(dx, dz); }
  let d = want - fig.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); fig.root.rotation.y += d * Math.min(1, dt * 3);
  try { fig.update(dt, 0); } catch (err) { /* a figure that fails to move still stands */ }
  // the light
  t += dt; const on_ = link.connected, busy = link.busy;
  core.position.y = 0.86 + Math.sin(t * 1.6) * 0.03;
  core.material.color.set(busy ? '#e8f6ff' : on_ ? SKY : '#2b2744');
  glow.material.opacity = busy ? 0.75 + Math.sin(t * 9) * 0.2 : on_ ? 0.45 : 0;
}
