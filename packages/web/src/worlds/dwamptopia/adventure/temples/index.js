// Temples (TEMPLES.md). Each temple is one idea taught, combined and tested in its own small space, with a tool
// that is also useful outside, a shortcut, hidden extras and a guardian. Everything here is the player's own: a
// friend's temple progress is theirs, nothing locks anyone out, and it can always be finished alone.
//
// The first one is Dawnwell, the Temple of Turning Light, reached by a sun door on the ridge path west of the
// village. Its rooms float over the western sea so they never touch the shared world. The idea is light that
// bends (beams.js): mirrors, a crystal that parts the beam, a screen to push. Its guardian, the Umbral Warden,
// can only be hurt while it stands in the light, and leaves the Dawn Lens: a light at night and a flash on a
// perfect parry.
import * as THREE from 'three';
import { G, on, emit, grant, enemyStats, TERRAIN } from '../../../../core.js';
import { burst, anySeed } from '../../equipment/loot/table.js';
import { warden } from '../../battles/worldboss/figures.js';
import { ITEMS } from '../../content/data.js';
import { spawn, shake } from '../../../../rendering/fx.js';
import { toonMat, glowMat, addOutline } from '../../../../rendering/toon.js';
import { dangerWord } from '../../equipment/gear.js';
import { heightAt } from '../../../../core.js';
import { teleport } from '../../../../characters/player.js';
import { FOES } from '../../battles/worldboss/foes.js';
import { share, guardHp, bossBar, POKE } from '../../battles/worldboss/share.js';
import * as heroes from '../../../../net/heroes.js';
import * as drama from '../../battles/worldboss/drama.js';
import * as shade from './shade.js';
import { seeThrough } from '../../battles/worldboss/bodies.js';
import { ROOMS, HALL, SOLVE, N, BOUNDS, trace, solved, cellOf } from './beams.js';

/** The sun door in the open world. Team Start may move it: only these numbers. */
export const DOOR = { x: -244, z: 130, yaw: Math.PI / 2 };

const BX = -584, FY = 20, T = 4, W = N * T;          // rooms: x BX..BX+28, floor height FY, 4 m tiles
const ENTRY = { x0: BX + 4, z0: -590, x1: BX + 24, z1: -574 };
const HALL_R = { x0: BX, z0: HALL.z0, x1: BX + W, z1: HALL.z0 + W };
const STORE = { x0: BX - 8, z0: -503, x1: BX, z1: -497 };   // behind the west wall of the third room
const DOOR_X0 = BX + 12, DOOR_X1 = BX + 16, MID_X = BX + 14;
const ALL = [...ROOMS, HALL];

const MATS = {
  lens: { id: 'dawn_lens', name: 'Dawn Lens', rarity: 5, icon: 'core', desc: 'A disc of caught morning from Dawnwell. Carried, it glows around you at night, and a perfect parry flashes from it and dazzles the foe.' },
  mote: { id: 'dawn_mote', name: 'Dawn Mote', rarity: 4, icon: 'filament', desc: 'A speck of temple light. It suits any weapon and lends it Glare: blows that briefly blind.' },
};
const WARDEN = {
  id: 'umbral_warden', name: 'Umbral Warden', title: 'keeper of Dawnwell', tag: 'boss', ai: 'external', external: true, element: 'none',
  level: FOES.umbral_warden.level, hp: FOES.umbral_warden.hp, atk: 90, def: 60, poise: 420, radius: 1.4, height: 3.6, xp: 0, glint: [120, 160], resist: {},
  shield: null, attacks: [], drops: [],
};
const MOVES = {
  sweep: { kind: 'melee', windup: 0.8, active: 0.2, recover: 0.7, range: 5, dmg: 1.15 },
  dash:  { kind: 'lunge', windup: 1.0, active: 0.35, recover: 1.0, range: 14, dmg: 1.35 },
  nova:  { kind: 'nova', windup: 1.2, active: 0.2, recover: 0.9, range: 7, dmg: 1.3 },
  // it claps the light out: the middle mirror jumps to another way, so the hall has to be lit anew
  snuff: { kind: 'nova', windup: 1.3, active: 0.2, recover: 0.8, range: 6, dmg: 1.05 },
  // the last resort (drama.js), from a dark corner. Light on it wears it down, so do blows while it is lit, and a parry throws it back. It fills
  // the hall: only who stands in the light is spared
  eclipse: { kind: 'melee', windup: 5, active: 0.25, recover: 2.4, range: 34, dmg: 7.5 },
};
const NEXT = { sweep: 'sweep', dash: 'sweep' };     // from the second part on, a blow may carry on into the next one
const LIGHT = 1.3, OPEN = 1.7;                      // seconds of light that end the eclipse; how long a parry tears its shadow open
const PATIENCE = [0, 1e9, 15, 10];                  // seconds in the light before it claps it out, in each part
const BEAM_NEAR = 1.6;        // the Warden can be hurt this close to the light

let scene = null, root = null, beamMat = null, lamp = null, door = null;
const S = {};                 // room id -> { st, segs, lit, meshes: {pieceId: obj}, socketMats }
const boxes = [];             // { x0, z0, x1, z1, on() } walls, doors and pedestals
const its = [];               // interactables inside (only listed while the hero is inside)
let doorIts = [], inside = false, roomNow = null, seenRoom = {}, beamPool = [], beamUsed = 0;
let e = null, rig = null;
const B = { phase: 'rest', t: 0, move: null, tx: 0, tz: 0, lit: false, seq: 0, seenSeq: -1, told: '', helped: false, hinted: false, deadT: 0, breath: 0,
  stage: 1, open: 0, seen: 0, lastAt: -1e9, goal: null, chained: false, turned: 0, from: 0, fallen: null, owed: null, word: null, side: 1, round: 0 };

const wx = (i) => BX + 2 + i * T;
const wz = (room, j) => room.z0 + 2 + j * T;
const inRect = (r, x, z, pad = 0) => x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;

function save() {
  const w = G.world; if (!w.temples) w.temples = {};
  const s = w.temples.dawnwell || (w.temples.dawnwell = { open: [], found: {}, beaten: false, lens: false, st: {} });
  if (!s.open) s.open = []; if (!s.found) s.found = {}; if (!s.st) s.st = {};
  return s;
}
const isOpen = (id) => save().open.includes(id);

// ---- the ground: floors where the rooms are, empty air between them -------------------------------------------
const FLOORS = [ENTRY, HALL_R, STORE];
for (const r of ROOMS) FLOORS.push({ x0: BX, z0: r.z0, x1: BX + W, z1: r.z0 + W });
for (const z of [-574, ...ROOMS.map((r) => r.z0 + W)]) FLOORS.push({ x0: DOOR_X0, z0: z, x1: DOOR_X1, z1: z + 4 });
const PATCH = {
  x0: BOUNDS.x0, z0: BOUNDS.z0, x1: BOUNDS.x1, z1: BOUNDS.z1, temple: 'dawnwell',
  at(x, z) { for (let i = 0; i < FLOORS.length; i++) if (inRect(FLOORS[i], x, z, 0.05)) return FY; return -40; },
  waterAt() { return 0; },
};
function ensurePatch() { if (!TERRAIN.patches.includes(PATCH)) TERRAIN.patches.push(PATCH); }

// ---- walls -----------------------------------------------------------------------------------------------------
const TH = 0.3;
function wallX(z, x0, x1, gaps, on) {          // a wall along x at z, with gaps [[a, b], ...]
  let a = x0;
  for (const [g0, g1] of [...(gaps || []), [x1, x1]]) { if (g0 > a) boxes.push({ x0: a, z0: z - TH, x1: g0, z1: z + TH, on, wall: true }); a = g1; }
}
function wallZ(x, z0, z1, gaps, on) {
  let a = z0;
  for (const [g0, g1] of [...(gaps || []), [z1, z1]]) { if (g0 > a) boxes.push({ x0: x - TH, z0: a, x1: x + TH, z1: g0, on, wall: true }); a = g1; }
}
function buildWalls() {
  const gap = [[DOOR_X0, DOOR_X1]];
  wallX(ENTRY.z0, ENTRY.x0, ENTRY.x1); wallX(ENTRY.z1, ENTRY.x0, ENTRY.x1, gap);
  wallZ(ENTRY.x0, ENTRY.z0, ENTRY.z1); wallZ(ENTRY.x1, ENTRY.z0, ENTRY.z1);
  for (const z of [-574, ...ROOMS.map((r) => r.z0 + W)]) { wallZ(DOOR_X0, z, z + 4); wallZ(DOOR_X1, z, z + 4); }
  for (const r of ROOMS) {
    wallX(r.z0, BX, BX + W, gap); wallX(r.z0 + W, BX, BX + W, gap);
    wallZ(BX, r.z0, r.z0 + W, r.id === 'r3' ? [[STORE.z0, STORE.z1]] : null); wallZ(BX + W, r.z0, r.z0 + W);
    boxes.push({ x0: DOOR_X0, z0: r.z0 + W - TH, x1: DOOR_X1, z1: r.z0 + W + TH, on: () => !isOpen(r.id), door: r.id });
  }
  boxes.push({ x0: BX - TH, z0: STORE.z0, x1: BX + TH, z1: STORE.z1, on: () => !save().found.store, door: 'store' });
  wallX(STORE.z0, STORE.x0, BX); wallX(STORE.z1, STORE.x0, BX); wallZ(STORE.x0, STORE.z0, STORE.z1);
  wallX(HALL_R.z0, BX, BX + W, gap); wallX(HALL_R.z1, BX, BX + W); wallZ(BX, HALL_R.z0, HALL_R.z1); wallZ(BX + W, HALL_R.z0, HALL_R.z1);
}
/** Push a circle out of every active box. Returns true when it moved. */
function pushOut(o, r) {
  let moved = false;
  for (let k = 0; k < boxes.length; k++) {
    const b = boxes[k];
    if (b.on && !b.on()) continue;
    const qx = Math.max(b.x0, Math.min(b.x1, o.x)), qz = Math.max(b.z0, Math.min(b.z1, o.z));
    const dx = o.x - qx, dz = o.z - qz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), f = (r - d) / d; o.x += dx * f; o.z += dz * f; }
    else {                                            // centre inside the box: out by the shortest side
      const l = o.x - b.x0, rr = b.x1 - o.x, n = o.z - b.z0, s = b.z1 - o.z, m = Math.min(l, rr, n, s);
      if (m === l) o.x = b.x0 - r; else if (m === rr) o.x = b.x1 + r; else if (m === n) o.z = b.z0 - r; else o.z = b.z1 + r;
    }
    moved = true;
  }
  return moved;
}

// ---- look ------------------------------------------------------------------------------------------------------
const stone = () => toonMat('#d9cdb4'), stoneDark = () => toonMat('#a99d86'), gold = () => toonMat('#e6b75a');
function box(w, h, d, mat, x, y, z, parent, outline = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  if (outline) addOutline(m, 0.04); (parent || root).add(m); return m;
}
function buildFloors() {
  const a = stone(), b = toonMat('#cbbd9f');
  const geo = new THREE.BoxGeometry(T - 0.12, 1, T - 0.12);
  const grid = [...ROOMS, HALL];
  const ia = new THREE.InstancedMesh(geo, a, grid.length * 25), ib = new THREE.InstancedMesh(geo, b, grid.length * 25);
  const m4 = new THREE.Matrix4(); let na = 0, nb = 0;
  for (const r of grid) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    m4.makeTranslation(wx(i), FY - 0.5, wz(r, j));
    if ((i + j) % 2) ib.setMatrixAt(nb++, m4); else ia.setMatrixAt(na++, m4);
  }
  ia.count = na; ib.count = nb; root.add(ia, ib);
  const under = stoneDark();
  for (const f of FLOORS) {
    const w = f.x1 - f.x0, d = f.z1 - f.z0;
    box(w, 6, d, under, (f.x0 + f.x1) / 2, FY - 4.05, (f.z0 + f.z1) / 2, root, false);
    if (f === ENTRY || f === STORE || w === 4) box(w, 1, d, a, (f.x0 + f.x1) / 2, FY - 0.5, (f.z0 + f.z1) / 2, root, false);
  }
}
function buildWallMeshes() {
  const mat = toonMat('#efe4cc'), cap = gold(), dm = toonMat('#7b6a9e', { emissive: '#ffd98a', emissiveIntensity: 0.15 });
  for (const b of boxes) {
    if (!b.wall && !b.door) continue;
    const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    if (b.door) { b.mesh = box(w, 4, d, dm, cx, FY + 2, cz); continue; }
    box(w, 4.2, d, mat, cx, FY + 2.1, cz);
    box(w + 0.2, 0.3, d + 0.2, cap, cx, FY + 4.3, cz, root, false);
  }
}
function pedestal(x, z, mat) { box(1.1, 0.6, 1.1, mat || stoneDark(), x, FY + 0.3, z); boxes.push({ x0: x - 0.6, z0: z - 0.6, x1: x + 0.6, z1: z + 0.6 }); }
function buildPieces() {
  for (const room of ALL) {
    const s = S[room.id], sx = wx(room.src[0]), sz = wz(room, room.src[1]);
    pedestal(sx, sz);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), glowMat('#ffe7a0', { opacity: 1 })); sun.position.set(sx, FY + 1.2, sz); root.add(sun);
    for (const p of room.pieces) {
      const [i, j] = cellOf(p, s.st), x = wx(i), z = wz(room, j);
      if (p.t === 'mirror') {
        pedestal(x, z);
        const g = new THREE.Group(); g.position.set(x, FY + 0.6, z); root.add(g);
        box(1.9, 1.5, 0.16, toonMat('#bfe6ff', { emissive: '#dff4ff', emissiveIntensity: 0.35 }), 0, 0.85, 0, g);
        box(2.0, 0.12, 0.22, gold(), 0, 1.65, 0, g, false);
        s.meshes[p.id] = g;
      } else if (p.t === 'crystal') {
        pedestal(x, z);
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), toonMat('#f7d6ff', { emissive: '#ffb7f0', emissiveIntensity: 0.5 }));
        c.position.set(x, FY + 1.3, z); addOutline(c, 0.04); root.add(c); s.meshes[p.id] = c;
      } else if (p.t === 'socket') {
        const mat = toonMat('#6f6488', { unique: true, emissive: '#ffd98a', emissiveIntensity: 0 });
        const g = new THREE.Group(); g.position.set(x, FY, z); root.add(g);
        box(1.2, 0.5, 1.2, stoneDark(), 0, 0.25, 0, g);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 8, 20), mat); ring.position.y = 1.2; ring.rotation.y = Math.PI / 4; addOutline(ring, 0.03); g.add(ring);
        if (p.secret) g.scale.setScalar(0.7);
        boxes.push({ x0: x - 0.6, z0: z - 0.6, x1: x + 0.6, z1: z + 0.6 });
        s.meshes[p.id] = g; s.socketMats[p.id] = mat;
      } else if (p.t === 'screen') {
        const g = box(0.6, 2.6, 3.6, toonMat('#8d7fae'), x, FY + 1.3, z);
        const bx = { x0: 0, z0: 0, x1: 0, z1: 0 }; boxes.push(bx); s.screenBox = bx; s.meshes[p.id] = g;
      }
    }
  }
}
function buildDoor() {
  const g = new THREE.Group(), y = heightAt(DOOR.x, DOOR.z);
  g.position.set(DOOR.x, y, DOOR.z); g.rotation.y = DOOR.yaw;
  const m = toonMat('#efe4cc');
  box(0.9, 5, 0.9, m, -2, 2.5, 0, g); box(0.9, 5, 0.9, m, 2, 2.5, 0, g); box(5.4, 0.8, 1.1, gold(), 0, 5.2, 0, g);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), glowMat('#ffe7a0', { opacity: 0.9, unique: true }));
  sun.position.set(0, 2.6, 0); g.add(sun);
  const back = sun.clone(); back.rotation.y = Math.PI; g.add(back);
  scene.add(g);
  return { g, y, sun };
}

// ---- beams -----------------------------------------------------------------------------------------------------
function beamMesh() {
  if (beamUsed < beamPool.length) return beamPool[beamUsed++];
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 8, 1, true), beamMat);
  root.add(m); beamPool.push(m); beamUsed++; return m;
}
function drawBeams() {
  beamUsed = 0;
  for (const room of ALL) for (const [i0, j0, i1, j1] of S[room.id].segs) {
    const x0 = wx(i0), z0 = wz(room, j0), x1 = wx(i1), z1 = wz(room, j1), len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.05) continue;
    const m = beamMesh(); m.visible = true;
    m.position.set((x0 + x1) / 2, FY + 1.2, (z0 + z1) / 2);
    m.scale.set(1, len, 1);
    m.rotation.set(0, 0, 0);
    if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2;
  }
  for (let k = beamUsed; k < beamPool.length; k++) beamPool[k].visible = false;
}
function poseRoom(room) {
  const s = S[room.id];
  for (const p of room.pieces) {
    const o = s.meshes[p.id]; if (!o) continue;
    if (p.t === 'mirror') {
      const k = p.states[s.st[p.id] !== undefined ? s.st[p.id] : p.s];
      o.rotation.y = k === '/' ? Math.PI / 4 : -Math.PI / 4;
      o.position.y = k === '-' ? FY - 1.1 : FY + 0.6;
    } else if (p.t === 'screen') {
      const [i, j] = cellOf(p, s.st), x = wx(i), z = wz(room, j);
      o.position.set(x, FY + 1.3, z);
      Object.assign(s.screenBox, { x0: x - 0.35, x1: x + 0.35, z0: z - 1.85, z1: z + 1.85 });
      const it = its.find((q) => q.ref && q.ref.room === room.id && q.ref.piece === p.id); if (it) { it.x = x - 1.2; it.z = z; }
    } else if (p.t === 'socket') s.socketMats[p.id].emissiveIntensity = s.lit.has(p.id) ? 1.4 : 0;
  }
}
function retrace(room, quiet) {
  const s = S[room.id], r = trace(room, s.st);
  s.segs = r.segs; s.lit = r.lit;
  poseRoom(room);
  const sv = save();
  if (room !== HALL && !sv.open.includes(room.id) && solved(room, s.st)) {
    sv.open.push(room.id);
    if (!quiet) {
      const last = room.id === 'r4';
      emit('toast', { text: last ? 'The last door opens. Beyond it, something stirs in the dark.' : 'A door of light opens.', kind: 'good', icon: 'quest' });
      spawn('ring', { x: MID_X, z: room.z0 + W, radius: 5, speed: 8, dur: 0.7, width: 1 });
    }
  }
  if (room.id === 'r3' && r.lit.has('store') && !sv.found.store) {
    sv.found.store = true;
    if (!quiet) emit('toast', { text: 'Stone grinds behind the west wall: a hidden store.', kind: 'good', icon: 'quest' });
  }
  if (room === HALL && r.lit.has('eye') && !sv.found.eye) {
    sv.found.eye = true;
    if (!quiet) { grant(MATS.mote.id, 1, 'temple'); grant('glint', 300, 'temple'); emit('toast', { text: 'A sun-eye in the corner wakes and lets fall a Dawn Mote.', kind: 'good', icon: 'quest' }); }
  }
  sv.st[room.id] = { ...s.st };
  drawBeams();
}

// ---- interactables ---------------------------------------------------------------------------------------------
function addIt(id, x, z, prompt, label, use, ref, enabled) {
  const it = { id, kind: 'temple', x, y: FY, z, radius: 1.1, prompt, label, enabled: enabled !== false, auto: false, obj: null, ref: ref || null, use };
  its.push(it); return it;
}
function buildIts() {
  for (const room of ALL) {
    for (const p of room.pieces) {
      if (p.t !== 'mirror' && p.t !== 'screen') continue;
      const [i, j] = cellOf(p, S[room.id].st);
      const prompt = p.t === 'screen' ? 'Push the screen' : p.states[0] === '-' ? 'Raise or turn the mirror' : 'Turn the mirror';
      addIt('tp_' + room.id + '_' + p.id, wx(i) - (p.t === 'screen' ? 1.2 : 0), wz(room, j) - (p.t === 'screen' ? 0 : 1.2), prompt, room.name,
        () => { const s = S[room.id], L = (p.states || p.pos).length, cur = s.st[p.id] !== undefined ? s.st[p.id] : p.s; s.st[p.id] = (cur + 1) % L; retrace(room);
          if (room === HALL && p.t === 'mirror') { turnedAt = performance.now(); W1.poke(POKE.MIRROR + hallMirrors().indexOf(p), s.st[p.id]); } emit('save:request', {}); return true; },
        { room: room.id, piece: p.id });
    }
    if (room !== HALL) addIt('tp_reset_' + room.id, DOOR_X1 - 0.9, room.z0 - 2, 'Touch the reset stone', room.name, () => { resetRoom(room); return true; });
  }
  addIt('tp_leave', ENTRY.x0 + 2, ENTRY.z0 + 2, 'Leave Dawnwell', 'Dawnwell', () => { leave(); return true; });
  addIt('tp_lift_up', ENTRY.x1 - 2, ENTRY.z0 + 2, 'Ride the lift to the Warden\'s hall', 'Dawnwell', () => { if (!isOpen('r4')) return false; toHall(); return true; });
  addIt('tp_lift_down', HALL_R.x1 - 2, HALL_R.z0 + 2, 'Ride the lift to the entrance', 'Dawnwell', () => { enter(); return true; });
  addIt('tp_store', STORE.x0 + 1.5, (STORE.z0 + STORE.z1) / 2, 'Open the old chest', 'Hidden store', () => {
    const s = save(); if (s.found.chest) return false;
    s.found.chest = true; grant(MATS.mote.id, 2, 'temple'); grant('glint', 600, 'temple');
    emit('toast', { text: 'Inside: two Dawn Motes and a pouch of glint.', kind: 'good', icon: 'quest' }); emit('save:request', {}); return true;
  });
  for (const lift of [[ENTRY.x1 - 2, ENTRY.z0 + 2], [HALL_R.x1 - 2, HALL_R.z0 + 2]]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.25, 20), toonMat('#e6b75a', { emissive: '#ffd98a', emissiveIntensity: 0.4 }));
    pad.position.set(lift[0], FY + 0.12, lift[1]); root.add(pad);
  }
  for (const room of ROOMS) { const st = box(0.7, 1.2, 0.7, toonMat('#9fd3c7', { emissive: '#bff5e6', emissiveIntensity: 0.3 }), DOOR_X1 - 0.9, FY + 0.6, room.z0 - 2); st.name = 'reset stone'; }
  box(1.2, 0.9, 0.8, toonMat('#8a5a3a'), STORE.x0 + 1.2, FY + 0.45, (STORE.z0 + STORE.z1) / 2);
  const out = addIt('tp_door', DOOR.x, DOOR.z, 'Enter Dawnwell', 'The sun door', () => { enter(); return true; });
  out.y = door.y; out.radius = 2.2; doorIts = [out];
  const outLift = addIt('tp_door_lift', DOOR.x, DOOR.z + 2.5, 'Take the lift to the Warden\'s hall', 'The sun door', () => { if (!isOpen('r4')) return false; toHall(); return true; });
  outLift.y = door.y; doorIts.push(outLift);
  its.splice(its.indexOf(out), 1); its.splice(its.indexOf(outLift), 1);
}
function listIts() {
  const L = G.interactables; if (!L) return;
  for (const it of doorIts) { if (it.id === 'tp_door_lift') it.enabled = isOpen('r4'); if (!L.includes(it)) L.push(it); }
  const want = inside;
  for (const it of its) {
    const has = L.includes(it);
    if (it.id === 'tp_lift_up') it.enabled = isOpen('r4');
    if (it.id === 'tp_store') it.enabled = !!save().found.store && !save().found.chest;
    if (want && !has) L.push(it); else if (!want && has) { L.splice(L.indexOf(it), 1); if (G.focus === it) G.focus = null; }
  }
}
function resetRoom(room) {
  const s = S[room.id]; s.st = {};
  for (const p of room.pieces) if (p.states || p.pos) s.st[p.id] = p.s;
  retrace(room, true);
  spawn('ring', { x: DOOR_X1 - 0.9, z: room.z0 - 2, radius: 3, speed: 6, dur: 0.5, width: 0.6 });
  emit('toast', { text: 'The room settles back as it was. Doors you opened stay open.', kind: 'info' });
}

// ---- moving in and out -----------------------------------------------------------------------------------------
export function enter() { teleport(MID_X, ENTRY.z0 + 4, 0); }
export function toHall() { teleport(MID_X, HALL_R.z0 + 2.5, 0); }
export function leave() { const a = DOOR.yaw; teleport(DOOR.x + Math.sin(a) * 3.5, DOOR.z + Math.cos(a) * 3.5, a); }
function roomAt(x, z) {
  for (const r of ROOMS) if (z >= r.z0 - 4 && z < r.z0 + W) return r;
  if (z >= HALL_R.z0 - 4) return HALL;
  return null;
}
function respawnPoint() {
  const r = roomNow;
  if (!r) return [MID_X, ENTRY.z0 + 4];
  return [MID_X, r.z0 - 2];
}

// ---- together: rooms and doors are each player's own; the Warden and the mirrors of its hall are the same for everybody in it ----
const PH = ['rest', 'roar', 'chase', 'windup', 'active', 'recover', 'stagger', 'dead'], MV = Object.keys(MOVES);
const hallMirrors = () => HALL.pieces.filter((p) => p.t === 'mirror');
let far = null;
const W1 = share(WARDEN.id, {
  hp(hp, max) { if (!e || B.phase === 'dead') return; e.maxHp = max; e.hp = hp; },
  act(a) { far = a; follow(); },
  poke(c, v) {
    if (c >= POKE.MIRROR) { const m = hallMirrors()[c - POKE.MIRROR]; if (m && v >= 0 && v < m.states.length) { S.hall.st[m.id] = v; retrace(HALL); } return; }
    if (!e || !W1.lead) return;
    if (c === POKE.PARRY) parried(); else if (c === POKE.STAGGER) e.staggerT = Math.max(e.staggerT, 1);
  },
  take() { B.seq = Math.max(B.seq, B.seenSeq); },
  fall() { if (!e) makeWarden(); wardenDies(true); },
  fell() { if (e) wardenDies(false); },
});
function tellAll() {
  const a = [e.x, e.z, e.yaw, PH.indexOf(B.phase), B.seq, MV.indexOf(B.move), B.lit ? 1 : 0];
  for (const m of hallMirrors()) a.push(S.hall.st[m.id] || 0);
  a.push(B.move === 'eclipse' ? drama.last.from(e) : 0);
  const sig = B.phase + B.seq + B.lit + a.slice(7), soon = sig !== B.told; B.told = sig;
  W1.tell(a, soon);
}
function follow() {
  if (!far || !e || W1.lead || B.phase === 'dead') return;
  const [x, z, yaw, ph, seq, mv, lit] = far, phase = PH[ph];
  let turned = false;
  hallMirrors().forEach((m, i) => { const v = far[7 + i]; if (v !== undefined && S.hall.st[m.id] !== v && performance.now() - turnedAt > 1000) { S.hall.st[m.id] = v; turned = true; } });
  if (turned) retrace(HALL);
  B.lit = !!lit; e.invuln = phase === 'roar' || phase === 'rest' || !lit;
  if (phase === 'windup' && seq !== B.seenSeq) { B.seenSeq = B.seq = seq; e.x = x; e.z = z; e.aggro = true; B.from = far[7 + hallMirrors().length]; beginMove(MV[mv] || 'sweep', null, yaw); return; }
  const busy = B.phase === 'windup' || B.phase === 'active' || (B.phase === 'recover' && phase !== 'chase');
  if (busy && (phase === 'windup' || phase === 'active' || phase === 'recover')) return;
  if (phase === B.phase || phase === 'windup' || phase === 'active' || phase === 'dead') return;
  if (phase === 'stagger') drama.last.end(e, true);
  B.phase = phase; B.t = 0; B.turned = 0; e._atk = null; e.state = phase; e.aggro = phase !== 'rest';
}
function followStep(dt) {
  if (e.staggerT > 0) { e.staggerT = 0; W1.poke(POKE.STAGGER); }
  if (B.phase === 'windup' || B.phase === 'active' || (B.phase === 'recover' && B.t < (B.move === 'eclipse' ? 2.5 : 1.5))) { swing(dt); return; }
  if (far) { const k = Math.min(1, dt * 7); e.x += (far[0] - e.x) * k; e.z += (far[1] - e.z) * k; e.yaw = turnTo(e.yaw, far[2], 4 * dt); }
}
/** Everybody in the hall, this hero first. The Warden goes after the nearest. */
function nearest() {
  let best = null, bd = 1e9;
  const see = (q) => { if (!inRect(HALL_R, q.x, q.z, 4)) return; const d = Math.hypot(q.x - e.x, q.z - e.z); if (d < bd) { bd = d; best = q; } };
  if (G.player.state !== 'dead') see(G.player.pos);
  if (W1.live) for (const f of heroes.all()) if (f && f.pos && !f.dead) see(f.pos);
  return best ? { q: best, d: bd } : null;
}
/** It stands here until it is beaten, and again a day later, so a friend can always be helped and motes can be won again. */
const stands = () => { if (W1.live) return !W1.gone; const s = save(); return !s.beaten || G.time.day - (s.day || 0) >= 1; };
let turnedAt = -1e9;

// ---- the Umbral Warden -----------------------------------------------------------------------------------------
function buildRig() { const r = warden(); root.add(r.g); return r; }
function makeWarden() {
  const es = enemyStats(WARDEN, WARDEN.level), x = MID_X, z = HALL_R.z0 + 20;
  e = {
    id: 0, defId: WARDEN.id, def: WARDEN, name: WARDEN.name, tag: WARDEN.tag, level: WARDEN.level, elite: false, boss: true, external: true,
    x, y: FY, z, yaw: Math.PI, radius: WARDEN.radius, height: WARDEN.height, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def,
    poise: WARDEN.poise, maxPoise: WARDEN.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: true, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false,
    campId: null, group: 'temple', spawnX: x, spawnZ: z, mesh: null, _temple: 'dawnwell',
  };
  Object.assign(B, { phase: 'rest', t: 0, move: null, lit: false, deadT: 0, helped: false, stage: 1, open: 0, seen: 0, lastAt: -1e9, goal: null, chained: false, turned: 0, from: 0, fallen: null });
  shade.forget(rig);
  guardHp(e, W1);
  G.sys.enemies.adopt(e);
  follow();
}
function dropNow() { const o = B.owed; if (!o) return; B.owed = null; emit('drop:spawn', o); emit('toast', B.word); emit('temple:cleared', { id: 'dawnwell' }); emit('save:request', {}); }
function removeWarden() { dropNow(); if (e && !e.removed && G.sys.enemies) G.sys.enemies.despawn(e); e = null; if (rig) rig.g.visible = false; bossBar(null, WARDEN, false); }
function distToBeam(x, z) {
  let best = 1e9;
  for (const [i0, j0, i1, j1] of S.hall.segs) {
    const ax = wx(i0), az = wz(HALL, j0), bx = wx(i1), bz = wz(HALL, j1);
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l2));
    best = Math.min(best, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return best;
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-k, Math.min(k, d)); }
function moveWarden(x, z, sp, dt, round = true) {
  const dx = x - e.x, dz = z - e.z, l = Math.hypot(dx, dz); if (l < 0.05) return;
  const s = Math.min(l, sp * dt), o = { x: e.x + dx / l * s, z: e.z + dz / l * s };
  o.x = Math.max(HALL_R.x0 + 1.6, Math.min(HALL_R.x1 - 1.6, o.x)); o.z = Math.max(HALL_R.z0 + 1.6, Math.min(HALL_R.z1 - 1.6, o.z));
  pushOut(o, 1.2);
  // a pedestal in its way: it slides round it, on the side it began with
  if (round && s > 0.001 && (o.x - e.x) * dx / l + (o.z - e.z) * dz / l < s * 0.5) {
    if (!(B.round > G.time.now)) B.side = Math.random() < 0.5 ? 1 : -1;
    B.round = G.time.now + 0.6;
    o.x = Math.max(HALL_R.x0 + 1.6, Math.min(HALL_R.x1 - 1.6, e.x + (dz * B.side + dx * 0.2) / l * s)); o.z = Math.max(HALL_R.z0 + 1.6, Math.min(HALL_R.z1 - 1.6, e.z + (-dx * B.side + dz * 0.2) / l * s)); pushOut(o, 1.2);
  }
  e.x = o.x; e.z = o.z;
}
function beginMove(name, q, faced) {
  const m = MOVES[name]; B.move = name; B.phase = 'windup'; B.t = 0;
  if (q) B.seq++;
  e.yaw = q ? Math.atan2(q.x - e.x, q.z - e.z) : faced; B.turned = 0; B.goal = null;
  if (name === 'eclipse') { B.lastAt = G.time.now; drama.last.begin(e, { focus: 0.03, by: 'Turn the light on it, or stand in it', from: q ? 0 : B.from }); }
  B.sx = e.x; B.sz = e.z;
  e._atk = { kind: m.kind, windup: m.windup * fast(), active: m.active, reach: m.range, radius: m.range }; e.state = 'windup'; e.stateT = 0;
  if (name === 'sweep') spawn('telegraph', { x: e.x, z: e.z, shape: 'cone', yaw: e.yaw, radius: m.range, arc: 2.0, dur: m.windup * fast() });
  else if (name === 'dash') spawn('telegraph', { x: e.x, z: e.z, shape: 'line', yaw: e.yaw, length: m.range, width: 3, dur: m.windup * fast() });
  else spawn('telegraph', { x: e.x, z: e.z, shape: 'circle', radius: m.range, dur: m.windup * fast() });
}
function strikeMove() {
  const m = MOVES[B.move], cb = G.sys.combat, o = { dmg: m.dmg, element: 'none', knock: 6, heavy: true, kind: m.kind };
  if (B.move === 'sweep') cb.enemyAttack(e, { type: 'arc', x: e.x, z: e.z, yaw: e.yaw, range: m.range, arc: 2.0 }, o);
  else if (B.move === 'dash') cb.enemyAttack(e, { type: 'line', x: e.x, z: e.z, yaw: e.yaw, length: m.range, width: 3 }, o);
  else if (B.move === 'eclipse') {
    const h = G.player.pos;
    if (distToBeam(h.x, h.z) < BEAM_NEAR) spawn('elemBurst', { x: h.x, y: FY + 1, z: h.z, element: 'none', radius: 2 });
    else cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, { ...o, knock: 13 });
    if (B.phase === 'active') drama.last.end(e, false);
    spawn('ring', { x: e.x, z: e.z, radius: m.range + 4, speed: 38, dur: 0.8, width: 2.6 }); shake(0.5, 0.6);
  } else {
    if (B.move === 'snuff') { clapOut(); cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, o); }
    else cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, { ...o, grounded: true });
    spawn('ring', { x: e.x, z: e.z, radius: m.range, speed: 18, dur: 0.45, width: 1.3 }); shake(0.25, 0.3); }
}
/** Its last part is faster, all but the eclipse. */
const fast = () => (B.stage === 3 && B.move !== 'eclipse' ? 0.85 : 1);
const part = () => (e.hp / e.maxHp > 2 / 3 ? 1 : e.hp / e.maxHp > 1 / 3 ? 2 : 3);
const swinging = () => B.phase === 'windup' || B.phase === 'active';
/** Where the light would fall if only the middle mirror were turned: one dark place for each of its other ways. */
function darkPlaces() {
  const c = hallMirrors()[0], at = S.hall.st[c.id] || 0, out = [];
  for (let k = 0; k < c.states.length; k++) {
    if (k === at) continue;
    const segs = trace(HALL, { ...S.hall.st, [c.id]: k }).segs, end = segs[segs.length - 1], x = wx(end[2] > 3 ? 5 : 1), z = wz(HALL, Math.round(end[3]));
    if (distToBeam(x, z) > BEAM_NEAR + 0.6) out.push({ x, z, k });
  }
  return out;
}
/** Only the lead turns the mirror; the others hear it as they hear a hand on it. */
function clapOut() {
  spawn('elemBurst', { x: e.x, y: FY + 2, z: e.z, element: 'none', radius: 3 });
  if (!W1.lead) return;
  const c = hallMirrors()[0], n = c.states.length, k = ((S.hall.st[c.id] || 0) + 1 + Math.floor(Math.random() * (n - 1))) % n;
  S.hall.st[c.id] = k; turnedAt = performance.now(); retrace(HALL); W1.poke(POKE.MIRROR, k); B.seen = 0;
}
/** Parried: thrown back, and for a moment its shadow is torn open, light or no light. */
function parried() {
  if (!e || B.phase === 'dead') return;
  drama.last.turned(e);
  if (drama.last.late(e) || B.move === 'eclipse' && swinging()) { stopEclipse(); return; }
  if (!swinging()) return;
  B.open = OPEN; B.phase = 'recover'; B.t = 0; B.turned = 1; B.chained = true; e._atk = null; e.state = 'recover';
}
function stopEclipse() {
  drama.last.end(e, true); B.open = 3.2; B.phase = 'stagger'; B.t = -0.9; B.turned = 0; B.goal = null; e._atk = null; e.state = 'stagger'; e.staggerT = 0;
  spawn('elemBurst', { x: e.x, y: FY + 3, z: e.z, element: 'none', radius: 5 }); shake(0.4, 0.4);
}
function wardenStep(dt) {
  const t = nearest(), p = t ? t.q : G.player.pos, d = t ? t.d : 1e9;
  B.t += dt; e.stateT += dt;
  if (B.phase === 'dead') { B.deadT += dt; if (B.deadT > 3.2) dropNow(); if (B.deadT > 6.5) removeWarden(); return; }
  B.stage = Math.max(B.phase === 'rest' ? 1 : B.stage, part());
  if (!e.alive || e.hp <= 0) { wardenDies(); return; }
  if (!W1.lead) { followStep(dt); return; }
  if (B.phase === 'rest') {
    if (!W1.live) e.hp = e.maxHp;
    B.stage = 1; B.seen = 0; B.goal = null;
    if (t && inRect(HALL_R, p.x, p.z, -3)) {
      B.phase = 'roar'; B.t = 0; e.aggro = true;
      spawn('ring', { x: e.x, z: e.z, radius: 10, speed: 14, dur: 0.8, width: 1.5 });
      emit('toast', { text: 'The Umbral Warden rises. Blows pass through its shadow: catch it in the light.', kind: 'warn', icon: 'boss' });
    }
    return;
  }
  if (!t) { drama.last.end(e); W1.rest(); B.phase = 'rest'; e.aggro = false; e._atk = null; e.x = MID_X; e.z = HALL_R.z0 + 20; return; }
  // in the light it can be hurt, and it slows
  B.open = Math.max(0, B.open - dt);
  const beam = distToBeam(e.x, e.z) < BEAM_NEAR, lit = beam || B.open > 0;
  if (lit && !B.lit) spawn('elemBurst', { x: e.x, y: FY + 2, z: e.z, element: 'none', radius: 2 });
  B.lit = lit; e.invuln = B.phase === 'roar' || !lit;
  const slow = beam ? 0.5 : 1; if (beam && B.phase !== 'stagger') B.seen += dt;
  if (B.phase === 'roar') { if (B.t > 1.4) { B.phase = 'chase'; B.t = 0; e.state = 'chase'; } return; }
  if (B.move === 'eclipse' && swinging()) {
    e.staggerT = 0;                                           // nothing but the light, blows in it, or a parry ends the last resort
    if (beam) drama.last.wear(e, dt / LIGHT);
    if (drama.last.broken(e)) { stopEclipse(); return; }
  }
  if (e.staggerT > 0 && B.phase !== 'stagger') { e.staggerT = 0; B.turned = 0; B.phase = 'stagger'; B.t = 0; e._atk = null; e.state = 'stagger'; }
  if (B.phase === 'stagger') { if (B.t > 1.4) { B.phase = 'chase'; B.t = 0; e.state = 'chase'; } return; }
  if (B.phase === 'chase') {
    e.yaw = turnTo(e.yaw, Math.atan2(p.x - e.x, p.z - e.z), 3 * dt);
    B.chained = false; B.turned = 0;
    if (B.goal) {                                              // on its way into the dark
      e.yaw = turnTo(e.yaw, Math.atan2(B.goal.x - e.x, B.goal.z - e.z), 6 * dt); moveWarden(B.goal.x, B.goal.z, 11, dt);
      if (Math.hypot(B.goal.x - e.x, B.goal.z - e.z) < 0.5 || B.t > 3) beginMove('eclipse', p);
      return;
    }
    if (B.t > 0.35 && B.stage === 3 && G.time.now - B.lastAt > 28) { const L = darkPlaces(); if (L.length) { B.goal = L[Math.floor(Math.random() * L.length)]; B.t = 0; return; } }
    const pause = B.stage === 3 ? 0.45 : B.stage === 2 ? 0.6 : 0.8;
    if (B.t > pause && B.seen > PATIENCE[B.stage]) { beginMove('snuff', p); return; }
    if (B.t > pause && (d < 5 || B.t > 2.4)) { beginMove(d < 5 ? (Math.random() < 0.4 ? 'nova' : 'sweep') : 'dash', p); return; }
    if (d > 3.5) moveWarden(p.x, p.z, 3.6 * slow, dt);
  } else {
    if (B.phase === 'recover' && !B.chained && B.stage > 1 && B.t > 0.3 && NEXT[B.move] && d < 6) { B.chained = true; if (Math.random() < (B.stage === 3 ? 0.7 : 0.45)) { beginMove(NEXT[B.move], p); return; } }
    swing(dt);
  }
}
/** A blow from its warning to its end, on every screen alike: it lands when its mark on the floor is full. */
function swing(dt) {
  const m = MOVES[B.move];
  if (B.phase === 'windup') {
    if (!W1.lead && B.move === 'eclipse' && B.lit) drama.last.wear(e, dt / LIGHT);        // the lead decides when it is enough
    if (B.t >= m.windup * fast()) { B.phase = 'active'; B.t = 0; e.state = 'active'; strikeMove(); }
  } else if (B.phase === 'active') {
    if (B.move === 'dash') moveWarden(e.x + Math.sin(e.yaw) * 40, e.z + Math.cos(e.yaw) * 40, m.range / m.active, dt, false);
    if (B.t >= m.active) { B.phase = 'recover'; B.t = 0; e.state = 'recover'; e._atk = null; }
  } else if (B.phase === 'recover') { if (B.t >= m.recover * fast()) { B.turned = 0; B.phase = 'chase'; B.t = 0; e.state = 'chase'; } }
}
/** paid: in a shared world the server says who helped. */
function wardenDies(paid) {
  if (!e || B.phase === 'dead') return;
  B.phase = 'dead'; B.deadT = 0; e.alive = false; e.hp = 0; e._atk = null; e.invuln = true;
  bossBar(e, WARDEN, false);
  drama.last.end(e, true); drama.fall(e); B.fallen = null; B.turned = 0;
  if (paid === false) return;
  const s = save(), first = !s.beaten;
  s.beaten = true; s.day = G.time.day;
  s.lens = true;
  // what it leaves lies there once its sundial has come to rest (dropNow)
  B.owed = { x: e.x, y: FY, z: e.z, glint: 80, starseeds: 0, items: burst('warden', (paid && W1.seed) || anySeed(), first) };
  B.word = { text: first ? 'The Warden fades into morning. You hold the Dawn Lens and three Dawn Motes for your forge. The lifts now run between the door and this hall.' : 'The Warden fades again and leaves two Dawn Motes.', kind: 'good', icon: 'boss' };
  emit('save:request', {});
}
const now = {};                       // the blow as it really runs: the last part is faster
function poseWarden(dt) {
  if (!rig || !e) return;
  const m = B.move && MOVES[B.move]; if (m) { now.windup = m.windup * fast(); now.active = m.active; now.recover = m.recover * fast(); }
  shade.pose(rig, e, B, m ? now : null, dt, FY); seeThrough(e, rig, dt);
  // the hall's light sinks while it gathers the dark, unless the light is on it
  const dim = B.move === 'eclipse' && B.phase === 'windup' && !B.lit ? 0.45 : 0.85; beamMat.opacity += (dim - beamMat.opacity) * Math.min(1, dt * 5);
}
function onHit(p) {
  if (!e || !p || p.enemy !== e) return;
  if (p.amount > 0) W1.hit(p.amount, false);
  if (B.hinted) return;
  if (e.invuln && B.phase !== 'roar' && B.phase !== 'rest') { B.hinted = true; emit('toast', { text: 'Your blow passes through its shadow. Turn the mirrors so the light falls on it.', kind: 'info' }); }
}

// ---- the lens, outside ---------------------------------------------------------------------------------------
function poseLamp() {
  if (!lamp) return;
  const s = G.world && G.world.temples && G.world.temples.dawnwell;
  const night = (G.env && G.env.night) || 0, on = !!(s && s.lens) && night > 0.25 && !inside;
  lamp.intensity = on ? 2.2 * night : 0;
  if (on) { const p = G.player.pos; lamp.position.set(p.x, p.y + 2.4, p.z); }
}
function onParry(p) {
  if (e && p && p.enemy === e) { if (!W1.lead) W1.poke(POKE.PARRY, p.perfect ? 1 : 0); parried(); }
  const s = G.world && G.world.temples && G.world.temples.dawnwell;
  if (!p || !p.perfect || !s || !s.lens || !p.enemy) return;
  const en = p.enemy;
  spawn('elemBurst', { x: en.x, y: (en.y || 0) + 1.5, z: en.z, element: 'none', radius: 2.5 });
  if (!en.boss) en.staggerT = Math.max(en.staggerT || 0, 1.0);      // the flash dazzles; great foes only flinch
}

// ---- public ----------------------------------------------------------------------------------------------------
function progressWord() {
  const s = save();
  if (s.beaten) return 'cleared';
  const n = s.open.length;
  return n === 0 ? 'unexplored' : n >= ROOMS.length ? 'the guardian waits' : 'partly explored';
}
export function mapHtml(mk, icon) {
  const done = save().beaten;
  return mk(DOOR.x, DOOR.z, 'mk-quest' + (done ? ' done' : ''), icon('quest', done ? '#b9b4c8' : '#e6b75a'), 'tp:dawnwell',
    'Dawnwell, the Temple of Turning Light (' + dangerWord(WARDEN.level) + ', ' + progressWord() + ')');
}
export function mapCard(id) {
  if (id !== 'dawnwell') return '';
  const s = save();
  return '<div class="q-type">Temple · ' + dangerWord(WARDEN.level) + '</div><div class="q-name">Dawnwell</div>' +
    '<p class="flavour">The Temple of Turning Light. A sun door on the ridge path opens onto rooms of mirrors floating over the western sea.</p>' +
    '<p>' + (s.beaten ? 'Cleared. The Dawn Lens is yours; the lifts run straight to the Warden\'s hall.' : 'Rooms opened: ' + ['none', 'one', 'two', 'three', 'all four'][s.open.filter((r) => r[0] === 'r').length] + '. Progress stays when you leave.') + '</p>' +
    '<p>Secrets found: ' + (['store', 'eye'].filter((k) => s.found[k]).length) + ' of 2.</p>';
}
export const info = () => {
  const s = save();
  return { inside, room: roomNow && roomNow.id, open: [...s.open], found: { ...s.found }, beaten: s.beaten, lens: s.lens, door: DOOR,
    warden: e ? { hp: e.hp, maxHp: e.maxHp, invuln: e.invuln, lit: B.lit, phase: B.phase, x: e.x, z: e.z } : null,
    lit: Object.fromEntries(ALL.map((r) => [r.id, [...S[r.id].lit]])) };
};
/** Testing (the U panel and the check page). */
export const debug = {
  beams: () => S.hall.segs.map(([i0, j0, i1, j1]) => [wx(i0), wz(HALL, j0), wx(i1), wz(HALL, j1)]),
  enter, toHall, leave,
  solve(id) { for (const r of ROOMS) if (!id || r.id === id) { Object.assign(S[r.id].st, SOLVE[r.id]); retrace(r); } emit('save:request', {}); },
  set(room, piece, v) { const r = ALL.find((q) => q.id === room); if (r) { S[room].st[piece] = v; retrace(r); } },
  put(q) { if (e) { if (q.stage) { B.stage = q.stage; e.hp = Math.min(e.hp, Math.round(e.maxHp * (q.stage === 3 ? 0.32 : 0.6))); } if (q.soon) B.lastAt = -1e9; if (q.seen) B.seen = 99; } },
  hurt(f) { if (e) e.hp = Math.max(1, Math.round(e.maxHp * f)); },
  reset() { G.world.temples && delete G.world.temples.dawnwell; removeWarden(); load(); },
};

function registerItems() {
  for (const k in MATS) {
    const m = MATS[k];
    if (!ITEMS[m.id]) ITEMS[m.id] = { id: m.id, name: m.name, type: 'material', rarity: m.rarity, icon: m.icon, desc: m.desc, sell: k === 'lens' ? 0 : m.rarity * 80, temple: 'dawnwell', trait: k === 'mote' ? 'glare' : undefined, anyWeapon: k === 'mote' };
  }
}
function load() {
  const sv = save();
  for (const room of ALL) {
    const s = S[room.id]; s.st = {};
    for (const p of room.pieces) if (p.states || p.pos) s.st[p.id] = p.s;
    Object.assign(s.st, sv.st[room.id] || {});
    retrace(room, true);
  }
}

export function init(ctx) {
  scene = ctx.scene;
  HALL.pieces.push({ id: 'eye', t: 'socket', at: [6, 6], secret: true });      // the hall's hidden sun-eye
  registerItems();
  root = new THREE.Group(); root.name = 'Dawnwell'; scene.add(root);
  beamMat = glowMat('#fff0a8', { opacity: 0.85, unique: true });
  for (const room of ALL) { S[room.id] = { st: {}, segs: [], lit: new Set(), meshes: {}, socketMats: {} }; for (const p of room.pieces) if (p.states || p.pos) S[room.id].st[p.id] = p.s; }
  buildWalls(); buildFloors(); buildPieces(); buildWallMeshes();
  door = buildDoor(); buildIts(); rig = buildRig();
  lamp = new THREE.PointLight('#ffe3a0', 0, 18, 1.6); scene.add(lamp);   // always present so lights never change count
  ensurePatch();
  on('hit', onHit);
  on('defence:parry', onParry);
  on('enemy:despawn', (p) => { if (e && p && p.enemy === e) e = null; });
  on('game:start', () => { removeWarden(); load(); });
}

/** After the player camera has moved (main.js): keep it on this side of the walls. */
export function frame() { if (inside) { fixCamera(); noFishing(); } }
/** The temple stands over the sea: without this the fishing prompt takes the button from the mirrors. */
function noFishing() { for (const i of G.interactables || []) if (i.id === 'fishing') i.enabled = false; }

export function update(dt) {
  if (!(dt > 0) || !root || !G.world || !G.player) return;
  ensurePatch();
  const p = G.player.pos, was = inside;
  W1.tick(inRect(HALL_R, p.x, p.z, 4));
  inside = inRect(BOUNDS, p.x, p.z);
  root.visible = Math.hypot(p.x - (BX + 14), p.z - (-500)) < 320;
  if (inside) {
    noFishing();
    if (pushOut(p, 0.45)) { /* walls and closed doors */ }
    const r = roomAt(p.x, p.z);
    if (r && r !== roomNow && r !== HALL && !seenRoom[r.id] && p.z > r.z0 + 1) { seenRoom[r.id] = true; emit('toast', { text: r.name + '. ' + r.hint, kind: 'info', icon: 'quest' }); }
    if (r) roomNow = r;
    if (p.y < FY - 6) { const [x, z] = respawnPoint(); teleport(x, z, 0); emit('toast', { text: 'The temple catches you and sets you back at the door.', kind: 'info' }); }
    if (!was) { emit('toast', { text: 'Dawnwell. Turn the mirrors to carry the light from room to room.', kind: 'info', icon: 'quest' }); }
    if (!e && !W1.asking && stands() && G.sys.enemies && inRect(HALL_R, p.x, p.z, 4)) makeWarden();
    if (e && B.phase === 'rest' && !stands()) removeWarden();
  } else if (was) { roomNow = null; if (e) removeWarden(); }
  if (e && !e.removed && !W1.asking) {
    wardenStep(dt);
    if (e && W1.live && W1.lead && B.phase !== 'dead') tellAll();
    if (e) { bossBar(e, WARDEN, B.phase !== 'rest' && B.phase !== 'dead' && inRect(HALL_R, p.x, p.z, 4), B.stage - 1); poseWarden(dt); }
  }
  for (const b of boxes) if (b.mesh) b.mesh.visible = !b.on || b.on();
  listIts();
  poseLamp();
  if (door) door.sun.material.opacity = 0.65 + 0.25 * Math.sin((G.time.now || 0) * 2);
}

/** The player camera does not know the temple walls: pull it in front of the first wall between head and lens. */
function inWall(x, z, m) {
  for (let k = 0; k < boxes.length; k++) {
    const b = boxes[k];
    if (!(b.wall || b.door) || (b.on && !b.on())) continue;
    if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) return true;
  }
  return false;
}
function fixCamera() {
  const cam = G.three && G.three.camera, p = G.player && G.player.pos;
  if (!cam || !p) return;
  const c = cam.position, hx = p.x, hy = p.y + 1.5, hz = p.z;
  if (c.y > FY + 9) return;
  const N = 24;
  for (let i = 1; i <= N; i++) {
    const t = i / N, x = hx + (c.x - hx) * t, z = hz + (c.z - hz) * t;
    if (!inWall(x, z, 0.35)) continue;
    const f = Math.max(0.12, (i - 1) / N);
    c.set(hx + (c.x - hx) * f, hy + (c.y - hy) * f, hz + (c.z - hz) * f);
    if (G.cam) { G.cam.x = c.x; G.cam.y = c.y; G.cam.z = c.z; }
    cam.updateMatrixWorld();
    return;
  }
}
