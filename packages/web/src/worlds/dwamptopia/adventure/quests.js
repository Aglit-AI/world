import { distantWalkers } from '../../../characters/distantWalkers.js';
import { buildHumanoid } from '../../../characters/player.js';
import { loadoutLock } from '../equipment/loadout.js';
import { nearbyBench, benchPrompt } from '../../earth/benches.js';
// =============================================================================
// Lumenreach: Shards of the Hollow Sky — quests.js
// Quest state machine, NPC entities, dialogue runner, landmark interactions
// (Waylamps, chests, Hollow Shards, Resonance Shrines, gather nodes, service
// props, quest objects), loot pickups, shops, cooking, upgrades and
// commissions (no wishing: CONTRACT.md NO WISHES). Logic only: no DOM. Meshes come from G.sys.world.makeProp and
// G.sys.player.buildHumanoid (tiny toon fallbacks keep the game playable if
// either is missing). See CONTRACT.md §10.8.
// =============================================================================
import * as THREE from 'three';
import {
  G, C, TAU, on, emit, setMode, rand, makeRng, hashStr, clamp,
  dist2, distSq2, dist3, yawTo, dampAngle, angleDelta,
  heightAt, slopeAt, gatherNodes,
  checkCond, questState, objectiveTarget, speakerInfo,
  refInfo, itemCount, hasItems, removeItem, spend, grant, recipeKnown,
  grantXp, grantPartyXp, unlockHero, addBuff, heroStats,
  weaponByUid, relicByUid, equippedBy, activeHeroId, maxStamina,
} from '../../../core.js';
import {
  HEROES, WEAPONS, RELICS, ITEMS, RECIPES, SHOPS, NPCS, DIALOGUES, QUEST_ORDER, QUESTS, COMMISSIONS,
  CHEST_TIERS, GATHER, LEVELS, WEAPON_UPGRADE, RELIC_UPGRADE, SKILL_UPGRADE, LOOM,
  VILLAGE, TEMPLE, AREAS, WAYPOINTS, SHRINES, CHESTS, SHARDS, QUEST_OBJECTS, WAYPOINT_MAP, RARITY,
} from '../content/data.js';
import { toonMat, addOutline, disposeTree } from '../../../rendering/toon.js';
import { offerPlant } from '../../../journal/fieldJournal.js';
import { t as translate } from '../../../i18n.js';
import { streetTheft } from './pickpocket.js';
import { losePocketAgles, pocketAgles } from '../../../pets/shop.js';
import { captureLoss } from './custody.js';
const pockets=streetTheft({G,C,emit,grant,heightAt,t:translate,pocketAgles,
  onCapture:details=>captureLoss(details,{removeItem,losePocketAgles,t:translate})});

// -----------------------------------------------------------------------------
// Module state
// -----------------------------------------------------------------------------
const EMPTY = Object.freeze({});
const NOOP = () => {};

let scene = null;
let root = null;                 // container for every object this module adds to the scene
let inited = false;

/** Landmark records ("marks"): one per static prop. Props are built lazily when the hero comes into range. */
const marks = [];
const visMarks = [];             // marks currently shown (their props are ticked)
let scanCursor = 0;
let burstScan = 0;               // frames of full-speed scanning left (after game start / teleport)

const near = [];                 // focusable interactables close to the hero (rebuilt a few times per second)
const autos = [];                // nearby auto-collect shards
const depleted = [];             // gather marks waiting to regrow
const lockedChests = [];         // chest marks whose lock is still unmet
const questObjMarks = [];        // marks of QUEST_OBJECTS
const serviceMarks = {};         // kind -> mark (loom, cookpot, anvil, starAltar, board)
const timedStates = [];          // { m, t, back } temporary prop states (loom weave, anvil strike ...)
const shrines = [];              // shrine runtimes
let activeShrine = null;         // shrine challenge in progress (timetrial / trial / element timer)
const pickups = [];              // live loot orbs
const pickupFree = {};           // colour -> spare pickup entities
let gateMark = null;
const gateObstacles = [];
let petMark = null;

// throttles / dirty flags
let tNear = 0, tQuest = 0, tCond = 0, tArea = 0, tSlow = 0, npcBuildCd = 0, globalBarkCd = 4;
let questsDirty = false, condDirty = false, markersDirty = false;
let errCount = 0;

// dialogue runner
const dlg = {
  active: false, rootId: null, id: null, npcId: null, npc: null, def: null, index: 0,
  choiceDefs: null, played: [], lastAdvT: -9,
};
const sayQueue = [];             // { id, npcId, t } dialogues waiting for play mode
let pendingMenu = null;          // { menu, arg } to open once the dialogue has closed
const _focus = { x: 0, y: 0, z: 0 };
const _v = { x: 0, y: 0, z: 0 };
const _res = { x: 0, z: 0, hit: false };

// reusable event payloads (listeners copy what they keep)
const _progEv = { id: '', step: 0, objective: 0, cur: 0, max: 0 };
const _shrineEv = { id: '', cur: 0, max: 0, ok: true, timeLeft: 0, tick: false };

// lookups
const COMMISSION_MAP = {};
for (const c of COMMISSIONS.pool) COMMISSION_MAP[c.id] = c;
const BIOME_GATHER = {};         // biome -> distinct gatherable item ids (chest flavour loot)
for (const g of GATHER) { const l = BIOME_GATHER[g.biome] || (BIOME_GATHER[g.biome] = []); if (l.indexOf(g.item) < 0) l.push(g.item); }

const SERVICES = {
  loom:      { menu: 'loom',        prompt: 'Weave', label: 'The Skyloom',      radius: 1.6 },
  cookpot:   { menu: 'cooking',     prompt: 'Cook or brew', label: 'Cookpot & potion station',          radius: 0.8 },
  anvil:     { menu: 'forge',       prompt: 'Forge', label: 'Anvil',            radius: 0.8 },
  board:     { menu: 'commissions', prompt: 'Read',  label: 'Warden Board'    , radius: 0.7 },
};
const QO_RADIUS = { crownGate: 3.6, brollyCrate: 0.6, reedPile: 0.8, lampmoth: 0.3 };
const GATHER_PROMPT = { oreVein: 'Mine', fishRipple: 'Catch', nest: 'Collect' };
const PLANT_MODELS = new Set(['berryBush', 'wheat', 'glowcap', 'lotus', 'emberroot', 'pepperBush', 'frostmint', 'pearTree', 'iris']);
const PICKUP_COLORS = { glint: '#ffd84a', starseeds: '#c9b8ff' };
const MAX_PICKUPS = 64, BURST_ORBS = 20;
const NEAR_RADIUS = 14;

const ok = () => ({ ok: true });
const fail = (reason) => ({ ok: false, reason });
const toast = (text, kind) => emit('toast', { text, kind: kind || 'info' });
const refKind = (ref) => { const i = ref.indexOf(':'); return i > 0 ? ref.slice(0, i) : (ref === 'glint' || ref === 'starseeds' || ref === 'shards') ? ref : 'item'; };
const refId = (ref) => { const i = ref.indexOf(':'); return i > 0 ? ref.slice(i + 1) : ref; };

function logErr(where, err) {
  if (errCount++ < 8) console.error('[quests] ' + where + ':', err);
}
function fxSpawn(type, o) {
  const fx = G.sys.fx;
  if (!fx || typeof fx.spawn !== 'function') return 0;
  try { return fx.spawn(type, o) || 0; } catch (err) { logErr('fx.spawn ' + type, err); return 0; }
}

// -----------------------------------------------------------------------------
// Props (world.makeProp with a plain toon fallback)
// -----------------------------------------------------------------------------
const FALLBACK = {
  waypoint: ['#ffc83a', 0.5, 2.6], chest: ['#c9a06a', 0.6, 0.8], shard: ['#c9b8ff', 0, 0.5], shrine: ['#b8b4c8', 1.2, 1.0],
  pillar: ['#a9a6b8', 0.5, 2.4], totem: ['#8d87a3', 0.5, 1.6], mote: ['#ff8a3a', 0, 0.3], loom: ['#8a5a3c', 1.6, 3.0],
  cookpot: ['#5a5a6e', 0.8, 1.0], anvil: ['#3a3a48', 0.8, 0.9], starAltar: ['#6f5fd0', 1.4, 1.0], board: ['#c9a06a', 0.7, 1.8],
  gather: ['#7fd46a', 0, 0.6], pickup: ['#ffd84a', 0, 0.3], questObject: ['#e0a03a', 0, 0.8], packSnail: ['#e6d8c8', 1.3, 1.6],
};
let _fbGeo = null;
/** Minimal stand-in used only if world.makeProp is unavailable or throws: an outlined toon post. */
function fallbackProp(kind, opts) {
  const spec = FALLBACK[kind] || ['#ffffff', 0, 1];
  const g = new THREE.Object3D();
  if (!_fbGeo) { _fbGeo = new THREE.CylinderGeometry(0.32, 0.4, 1, 10); _fbGeo.translate(0, 0.5, 0); }
  const color = (opts && opts.color) || spec[0];
  const mesh = new THREE.Mesh(_fbGeo, toonMat(color));
  mesh.scale.set(Math.max(0.5, spec[1] || 0.5) * 1.6, spec[2], Math.max(0.5, spec[1] || 0.5) * 1.6);
  if (kind === 'shard' || kind === 'mote' || kind === 'pickup') mesh.scale.set(0.5, 0.5, 0.5);
  mesh.castShadow = true;
  mesh.userData.sharedGeometry = true;
  addOutline(mesh, 0.04);
  g.add(mesh);
  g.userData.radius = spec[1];
  g.userData.height = spec[2];
  g.userData.setState = (s) => { mesh.visible = s !== 'hidden'; };
  g.userData.tick = NOOP;
  return g;
}
function makeProp(kind, opts) {
  let obj = null;
  const w = G.sys.world;
  if (w && typeof w.makeProp === 'function') {
    try { obj = w.makeProp(kind, opts); } catch (err) { logErr('makeProp ' + kind, err); obj = null; }
  }
  if (!obj || typeof obj !== 'object' || !obj.position) obj = fallbackProp(kind, opts);
  const ud = obj.userData || (obj.userData = {});
  if (typeof ud.setState !== 'function') ud.setState = NOOP;
  if (typeof ud.tick !== 'function') ud.tick = NOOP;
  if (typeof ud.radius !== 'number') ud.radius = 0;
  return obj;
}
function addObstacle(x, z, r, h) {
  const w = G.sys.world;
  if (!w || typeof w.addObstacle !== 'function') return 0;
  try { return w.addObstacle({ x, z, r, h }) || 0; } catch (err) { logErr('addObstacle', err); return 0; }
}
function removeObstacle(handle) {
  const w = G.sys.world;
  if (!handle || !w || typeof w.removeObstacle !== 'function') return;
  try { w.removeObstacle(handle); } catch (err) { logErr('removeObstacle', err); }
}

// -----------------------------------------------------------------------------
// Marks (static landmark props) and interactables
// -----------------------------------------------------------------------------
function addMark(kind, id, x, y, z, propKind, propOpts, range) {
  const m = {
    kind, id, x, y, z, yaw: 0, range: Math.min(range || C.LANDMARK_VIS_RANGE, C.LANDMARK_VIS_RANGE),
    propKind, propOpts: propOpts || undefined,
    obj: null, shown: false, want: true, state: null, it: null, data: null, obstacle: 0, shrine: null,
  };
  marks.push(m);
  return m;
}
function addInteractable(m, id, kind, radius, prompt, label, ref, auto) {
  const it = {
    id, kind, x: m.x, y: m.y, z: m.z, radius, prompt, label, enabled: true, auto: !!auto, obj: m.obj || null, ref,
    _m: m,
  };
  m.it = it;
  G.interactables.push(it);
  return it;
}
function setState(m, state) {
  if (m.state === state) return;
  m.state = state;
  if (m.obj) { try { m.obj.userData.setState(state); } catch (err) { logErr('setState ' + m.kind, err); } }
}
function syncObstacle(m) {
  const need = m.want && m.obj && m.obj.userData.radius > 0;
  if (need && !m.obstacle) m.obstacle = addObstacle(m.x, m.z, m.obj.userData.radius, m.obj.userData.height);
  else if (!need && m.obstacle) { removeObstacle(m.obstacle); m.obstacle = 0; }
}
function buildMark(m) {
  const obj = makeProp(m.propKind, m.propOpts);
  obj.position.set(m.x, m.y, m.z);
  obj.rotation.y = m.yaw;
  m.obj = obj;               // joins the scene when shown (scanMarks): hidden props must not cost a matrix update per frame
  if (m.it) m.it.obj = obj;
  if (m.state) { try { obj.userData.setState(m.state); } catch (err) { logErr('setState ' + m.kind, err); } }
  syncObstacle(m);
}
// Only loaded, visible veins take hits. A depleted vein must stop catching arrows immediately.
function syncVein(m) {
  if (!m.vein) return;
  const targets = G.strikeTargets, i = targets.indexOf(m.vein);
  if (m.shown && m.it.enabled) {
    if (i < 0) targets.push(m.vein);
  } else if (i >= 0) targets.splice(i, 1);
}
function hideMark(m) {
  m.shown = false;
  if (m.vein) syncVein(m);
  if (m.obj && m.obj.parent) m.obj.parent.remove(m.obj);
  const i = visMarks.indexOf(m);
  if (i >= 0) { visMarks[i] = visMarks[visMarks.length - 1]; visMarks.pop(); }
}
function setWant(m, want) {
  if (m.want === want) return;
  m.want = want;
  if (!want && m.shown) hideMark(m);
  syncObstacle(m);
}
/** Round-robin visibility pass: show/build marks in range, hide the rest. */
function scanMarks(count, buildBudget) {
  const n = marks.length;
  if (!n) return;
  const px = G.player.pos.x, pz = G.player.pos.z;
  if (count > n) count = n;
  for (let k = 0; k < count; k++) {
    if (scanCursor >= n) scanCursor = 0;
    const m = marks[scanCursor++];
    const d2 = distSq2(px, pz, m.x, m.z), r2 = m.range * m.range;
    if (m.want && d2 < r2) {
      if (!m.obj) {
        if (buildBudget <= 0) continue;
        buildBudget--;
        buildMark(m);
      }
      if (!m.shown) { m.shown = true; root.add(m.obj); visMarks.push(m); if (m.vein) syncVein(m); }
    } else if (m.shown && (!m.want || d2 > r2 * 1.21)) hideMark(m);
  }
}
function setTimedState(m, state, dur, back) {
  if (!m) return;
  for (let i = 0; i < timedStates.length; i++) if (timedStates[i].m === m) { timedStates[i].t = dur; timedStates[i].back = back; setState(m, state); return; }
  timedStates.push({ m, t: dur, back });
  setState(m, state);
}

// ---- Waylamps ----------------------------------------------------------------
function applyWaypoint(m) {
  const lit = !!G.world.waypoints[m.data.id];
  setState(m, lit ? 'active' : 'dormant');
  m.it.prompt = lit ? 'Rest' : 'Light';
}
function buildWaypoints() {
  for (const w of WAYPOINTS) {
    const m = addMark('waypoint', w.id, w.x, heightAt(w.x, w.z), w.z, 'waypoint', null, C.LANDMARK_VIS_RANGE);
    m.data = w;
    m.yaw = (hashStr(w.id) % 628) / 100;
    addInteractable(m, w.id, 'waypoint', 0.5, 'Light', w.name, w, false);
    applyWaypoint(m);
  }
}

// ---- Chests ------------------------------------------------------------------
function campEverCleared(id) { const w = G.world; return !!(w.campsEver[id] || w.camps[id] !== undefined); }
function bossEverDefeated(id) { const b = G.world.bosses[id]; return !!(b && b.kills > 0); }
function chestStatus(c) {
  if (G.world.chests[c.id]) return 'open';
  const l = c.lock;
  if (!l) return 'closed';
  if (l.camp) return campEverCleared(l.camp) ? 'closed' : 'locked';
  if (l.shrine) return G.world.shrines[l.shrine] ? 'closed' : 'hidden';
  if (l.boss) return bossEverDefeated(l.boss) ? 'closed' : 'hidden';
  return 'closed';
}
/** Sync a chest's prop state / prompt with G.world. Returns true while its lock is still unmet. */
function applyChest(m) {
  const st = chestStatus(m.data), it = m.it;
  if (st === 'hidden') { setWant(m, false); it.enabled = false; return true; }
  setWant(m, true);
  setState(m, st);
  it.enabled = st !== 'open';
  it.prompt = st === 'locked' ? 'Sealed' : 'Open';
  return st === 'locked';
}
function buildChests() {
  for (const c of CHESTS) {
    const tier = CHEST_TIERS[c.tier] || CHEST_TIERS.wicker;
    const m = addMark('chest', c.id, c.x, heightAt(c.x, c.z), c.z, 'chest', { tier: c.tier }, 150);
    m.data = c;
    m.yaw = (hashStr(c.id) % 628) / 100;
    addInteractable(m, c.id, 'chest', 0.6, 'Open', tier.name, c, false);
    if (applyChest(m)) lockedChests.push(m);
  }
}
function refreshChestLocks() {
  for (let i = lockedChests.length - 1; i >= 0; i--) {
    const m = lockedChests[i];
    const was = m.want;
    if (!applyChest(m)) {
      lockedChests[i] = lockedChests[lockedChests.length - 1]; lockedChests.pop();
      if (!was) fxSpawn('unlock', { x: m.x, y: m.y + 0.6, z: m.z });   // a hidden reward chest just appeared
    }
  }
}

// ---- Hollow Shards -----------------------------------------------------------
function buildShards() {
  for (const s of SHARDS) {
    const y = Math.max(heightAt(s.x, s.z), 0) + (s.yOff || 1.4);
    const m = addMark('shard', s.id, s.x, y, s.z, 'shard', null, 160);
    m.data = s;
    const it = addInteractable(m, s.id, 'shard', 0, '', 'Hollow Shard', s, true);
    const taken = !!G.world.shards[s.id];
    it.enabled = !taken;
    m.want = !taken;
    m.state = 'idle';
  }
}

// ---- Gather nodes ------------------------------------------------------------
function applyGather(m) {
  const until = G.world.gather[m.data.id];
  const ready = until === undefined || G.time.playSec >= until;
  if (ready && until !== undefined) delete G.world.gather[m.data.id];
  setState(m, ready ? 'ready' : 'depleted');
  m.it.enabled = ready;
  if (m.vein) syncVein(m);
  return ready;
}
function buildGather() {
  let nodes = null;
  try { nodes = gatherNodes(); } catch (err) { logErr('gatherNodes', err); nodes = []; }
  for (const n of nodes) {
    const m = addMark('gather', n.id, n.x, Math.max(heightAt(n.x, n.z), 0), n.z, 'gather', { model: n.model, item: n.item }, 90);
    m.data = n;
    m.yaw = (hashStr(n.id) % 628) / 100;
    const item = ITEMS[n.item];
    addInteractable(m, n.id, 'gather', 0.5, GATHER_PROMPT[n.model] || 'Gather', item ? item.name : n.item, n, false);
    if (PLANT_MODELS.has(n.model)) offerPlant(m.it);
    if (n.model === 'oreVein') {
      m.vein = { id: n.id, x: m.x, y: m.y + 0.6, z: m.z, r: 0.65,
        onStrike: () => { if (G.mode === 'play' && m.shown) useGather(m, true); } };
    }
    if (!applyGather(m)) depleted.push(m);
  }
}

// ---- Village services ----------------------------------------------------------
function buildServices() {
  for (const kind in SERVICES) {
    const spot = VILLAGE.props[kind];
    if (!spot) continue;
    const s = SERVICES[kind];
    const m = addMark(kind, 'svc_' + kind, spot.x, heightAt(spot.x, spot.z), spot.z, kind, null, C.LANDMARK_VIS_RANGE);
    m.yaw = spot.yaw || 0;
    m.state = 'idle';
    addInteractable(m, 'svc_' + kind, kind, s.radius, s.prompt, s.label, spot, false);
    serviceMarks[kind] = m;
  }
}

// ---- Quest objects -------------------------------------------------------------
function buildQuestObjects() {
  for (const q of QUEST_OBJECTS) {
    const y = heightAt(q.x, q.z) + (q.yOff || 0);
    const m = addMark('questObject', q.id, q.x, y, q.z, 'questObject', { model: q.model }, q.kind === 'gate' ? C.LANDMARK_VIS_RANGE : 130);
    m.data = q;
    m.yaw = q.kind === 'gate' ? 0 : (hashStr(q.id) % 628) / 100;
    m.want = false;
    const it = addInteractable(m, q.id, 'questObject', QO_RADIUS[q.model] || 0.6, q.prompt || 'Use', q.name, q, false);
    it.enabled = false;
    questObjMarks.push(m);
    if (q.kind === 'gate') gateMark = m;
  }
}
function syncGateObstacles() {
  const closed = !G.quests.flags.crown_open;
  if (closed && gateObstacles.length === 0) {
    // the 7 m double door: a row of blockers across the top of the causeway
    for (let k = -3; k <= 3; k += 2) { const h = addObstacle(TEMPLE.gate.x + k, TEMPLE.gate.z, 1.15); if (h) gateObstacles.push(h); }
  } else if (!closed && gateObstacles.length) {
    for (const h of gateObstacles) removeObstacle(h);
    gateObstacles.length = 0;
  }
}
function applyQuestObjects() {
  const used = G.world.questObjects;
  for (const m of questObjMarks) {
    const q = m.data, isUsed = !!used[q.id], show = checkCond(q.showWhen);
    if (q.kind === 'gate') {
      const open = !!G.quests.flags.crown_open;
      setWant(m, true);
      setState(m, open ? 'open' : isUsed ? 'used' : 'idle');
      m.it.enabled = show && !isUsed && !open;
    } else {
      setWant(m, show && !(isUsed && q.kind === 'critter'));
      setState(m, isUsed ? 'used' : 'idle');
      m.it.enabled = show && !isUsed;
    }
  }
  syncGateObstacles();
}

// -----------------------------------------------------------------------------
// NPCs
// -----------------------------------------------------------------------------
function buildHumanoidFor(npc) {
  const def = npc.def, model = def.hero ? HEROES[def.hero].model : def.model;
  let h = null;
  const p = G.sys.player;
  // A failed costume should still leave a complete, animated person.
  if (!def.hero && p?.buildVillager) {
    try { h = p.buildVillager(npc.id, model); }
    catch (err) { logErr('buildVillager ' + npc.id, err); }
  }
  if (!h?.root?.position) {
    try { h = buildHumanoid(model, { npc: true }); }
    catch (err) {
      logErr('buildHumanoid ' + npc.id, err);
      h = buildHumanoid(HEROES.sorrel.model, { npc: true });
    }
  }
  if (def.hero && p?.dressHero) p.dressHero(def.hero, h);
  h.root.position.set(npc.x, npc.y, npc.z);
  h.root.rotation.y = npc.yaw;
  // Three updates every bone of invisible NPCs unless we stop at their root.
  // The root uses automatic matrices and recomputes the subtree when shown.
  const updateMatrices=h.root.updateMatrixWorld;
  h.root.updateMatrixWorld=function(force){
    if(this.visible)updateMatrices.call(this,force);
  };
  root.add(h.root);
  npc.humanoid = h;
  npc._full = true;
  npc._it.obj = h.root;
  npc._anim = '';
  try { if (typeof h.setWeaponVisible === 'function') h.setWeaponVisible(!!def.hero); } catch (err) { logErr('setWeaponVisible', err); }
  npcAnim(npc, 'idle');
}
/** Close by an NPC has ink outlines and a shadow; from afar both are dropped (each is one more draw call per part). */
function npcDetail(npc, full) {
  npc._full = full;
  npc.humanoid.root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.isOutline) o.visible = full;
    else if (!full && o.castShadow) { o.castShadow = false; o.userData.castsNear = true; }
    else if (full && o.userData.castsNear) o.castShadow = true;
  });
}
function npcAnim(npc, name, opts) {
  const h = npc.humanoid;
  if (!h || npc._anim === name || typeof h.setAnim !== 'function') return;
  npc._anim = name;
  try { h.setAnim(name, opts); } catch (err) { logErr('setAnim', err); }
}
function npcFace(npc, mood) {
  const h = npc.humanoid;
  if (!h || typeof h.setFace !== 'function') return;
  try { h.setFace(mood); } catch (err) { logErr('setFace', err); }
}
function findNpc(id) {
  if (!id) return null;
  const list = G.npcs;
  for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}
function buildNpcs() {
  for (const id in NPCS) {
    if (findNpc(id)) continue;
    const def = NPCS[id], y = heightAt(def.x, def.z);
    const npc = {
      id, def, x: def.x, y, z: def.z, yaw: def.yaw || 0, humanoid: null, visible: false, marker: null, bark: null,
      _it: null, _obs: 0, _barkCd: rand.range(1, 8), _bark: { text: '', t: 0 }, _anim: '', _waveT: 0, _greeted: false,
    };
    const it = {
      id: 'npc_' + id, kind: 'npc', x: def.x, y, z: def.z, radius: 0.5, prompt: 'Talk', label: def.name,
      enabled: false, auto: false, obj: null, ref: npc, _m: null,
    };
    npc._it = it;
    G.interactables.push(it);
    G.npcs.push(npc);
    if (def.pet && !petMark) {
      const px = def.x + (def.pet.dx || 0), pz = def.z + (def.pet.dz || 0);
      petMark = addMark('pet', 'pet_' + id, px, heightAt(px, pz), pz, def.pet.kind || 'packSnail', null, 170);
      petMark.yaw = (def.yaw || 0) + 0.5;
      petMark.want = false;
      petMark.state = 'idle';
      petMark.data = npc;
    }
  }
}
function applyNpcVisibility() {
  const list = G.npcs;
  for (let i = 0; i < list.length; i++) {
    const npc = list[i], vis = checkCond(npc.def.showWhen);
    if (vis === npc.visible) continue;
    npc.visible = vis;
    npc._it.enabled = vis;
    if (npc.humanoid) npc.humanoid.root.visible = vis;
    if (vis && !npc.def.routine && !npc._obs) npc._obs = addObstacle(npc.x, npc.z, 0.4);
    else if (!vis && npc._obs) { removeObstacle(npc._obs); npc._obs = 0; }
    if (!vis) npc.bark = null;
  }
  if (petMark) setWant(petMark, !!petMark.data.visible);
}
/** Map / overhead markers: 'turnin' (advances a quest) > 'quest' (offers one) > 'shop' > null. */
function refreshMarkers() {
  markersDirty = false;
  const list = G.npcs, active = G.quests.active;
  for (let i = 0; i < list.length; i++) list[i].marker = list[i].def.shop ? 'shop' : null;
  for (let qi = 0; qi < QUEST_ORDER.length; qi++) {
    const id = QUEST_ORDER[qi], q = QUESTS[id], a = active[id];
    if (a) {
      const step = q.steps[a.step];
      if (!step) continue;
      for (let i = 0; i < step.objectives.length; i++) {
        const o = step.objectives[i];
        if (o.type === 'talk' && !(a.prog[i] >= 1)) { const npc = findNpc(o.npc); if (npc) npc.marker = 'turnin'; }
      }
    } else if (q.offer && !G.quests.done[id]) {
      const npc = findNpc(q.giver);
      if (npc && npc.marker !== 'turnin' && questState(id) === 'available') npc.marker = 'quest';
    }
  }
}
/** They look first, then turn on the spot with real steps (anime/look/turnsteps.js): never faster than feet can follow, easing in and out. */
function turnNpc(npc, want, looks, dt) {
  const h = npc.humanoid, d = angleDelta(npc.yaw, want), far = Math.abs(d);
  h.turnSteps = true; h.lookYaw = looks ? d : undefined;
  if (npc._turning ? far < 0.02 && Math.abs(npc._turnV) < 0.1 : far < 0.3) { npc._turning = false; npc._turnV = 0; return; }        // a small step of the hero is followed by the eyes alone
  npc._turning = true;
  const go = Math.sign(d) * Math.min(2.4, Math.sqrt(2 * 7 * far)), v = npc._turnV || 0;
  npc._turnV = v + Math.max(-9 * dt, Math.min(9 * dt, go - v));
  npc.yaw += npc._turnV * dt; h.root.rotation.y = npc.yaw;
}
// Defer the phrase collection until the player actually goes near someone.
let comments,loadingComments,checkAfter=0;
function prepareComments() {
  if(!comments&&G.time.playSec>=checkAfter){
    if(!loadingComments)loadingComments=import('../../../talk/nearbyRemarks.js').then(m=>{
      comments=m.nearbyRemark;
    }).catch(error=>{
      loadingComments=null;checkAfter=G.time.playSec+60;
      console.warn('Local reactions unavailable',error);
    });
  }
}
function comment(npc) {
  const now=G.time.playSec;
  if(!comments||now<checkAfter||npc.down||npc.saw||G.combat?.inCombat||G.uiHold||Math.abs(npc.y-G.player.pos.y)>3)return '';
  // Preserve the resident's original observations and scripted lines.
  if(npc.def.barks?.length&&Math.random()>.55)return '';
  checkAfter=now+.65;
  return comments(npc);
}
let lateCd = 1;
let walkers=null;
const studentView=new THREE.Frustum(),studentProjection=new THREE.Matrix4();
const studentBounds=new THREE.Sphere(new THREE.Vector3(),3.5);
function updateNpcs(dt) {
  const bumps=G.sys.real?.bumps,bumped=bumps?.begin();
  const camera=G.sys.real&&G.three.camera;
  if(camera)studentView.setFromProjectionMatrix(studentProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const p = G.player.pos, list = G.npcs;
  if (npcBuildCd > 0) npcBuildCd -= dt;
  // whoever joined after the game began (their file came late on a slow line) is added now, not at the next start
  if ((lateCd -= dt) <= 0) { lateCd = 1; if (Object.keys(NPCS).length !== list.length) { buildNpcs(); applyNpcVisibility(); } }
  if (globalBarkCd > 0) globalBarkCd -= dt;
  const talking = dlg.active ? dlg.npc : null;
  // A close-up can turn the camera toward a new crowd. Keep the speaker,
  // nearby actors and existing rigs, but defer distant builds until play resumes.
  const closeUp = G.mode === 'dialogue' && G.sys.quality?.handheld;
  const belowCampus = G.sys.real?.belowCampus;
  walkers?.begin();
  for (let i = 0; i < list.length; i++) {
    const npc = list[i];
    if (npc.bark) { npc.bark.t -= dt; if (npc.bark.t <= 0) npc.bark = null; }
    if (!npc.visible) continue;
    const routine = npc.def.routine;
    if(npc!==bumped&&!pockets.owns(npc))routine?.move(npc);
    // Keep the outdoor routes moving overhead, but don't draw their feet
    // through the ceiling. Library readers belong to the current floor.
    if(belowCampus && npc!==talking && !npc.id.startsWith('cal_reader_') && npc.y>p.y+2.4){
      if(npc.humanoid)npc.humanoid.root.visible=false;
      npc.bark=null;
      continue;
    }
    // An overflight should not build, animate or trigger greetings from
    // people several storeys below the rider.
    const dy = camera && npc !== talking ? p.y - npc.y : 0;
    const d2 = distSq2(p.x, p.z, npc.x, npc.z) + dy * dy;
    const campus=!!(G.sys.real && routine && npc!==talking);
    let h = npc.humanoid;
    const deferRig = closeUp && !h && npc !== talking && npc !== bumped && !npc.down && d2 > 25*25;
    // Local guest trial. Build the current 105 m neighbourhood before
    // view culling. Keep the normal animation and visibility rules.
    if(!h&&camera&&d2<=105*105&&G.sys.guestFrameCosts?.loadArea){
      const sample=G.sys.guestFrameCosts,start=performance.now();
      buildHumanoidFor(npc);
      sample.npc+=performance.now()-start;sample.builds++;
      h=npc.humanoid;
    }
    // The route above is authoritative even while the detailed rig is
    // outside the view. Never substitute a standing pose for a seated actor.
    if (campus && routine.pedestrian && routine.distantStanding !== false &&
        !npc.down && npc !== bumped && d2 < 112*112 &&
        (d2 > (h?.root.visible ? 56*56 : 49*49) || (!h && (npcBuildCd > 0 || deferRig) && d2 > 25*25))) {
      if (h) h.root.visible=false;
      studentBounds.center.set(npc.x,npc.y+1,npc.z);
      if (studentView.intersectsSphere(studentBounds)) {
        walkers ??= distantWalkers(root);
        walkers.add(npc);
      }
      continue;
    }
    // Routes and interaction points are current. Reject distant actors before
    // frustum work or spending the shared build slot on an invisible figure.
    if (campus && d2 >= (h && !h.root.visible ? 58*58 : 65*65)) {
      if (h) h.root.visible = false;
      continue;
    }
    if (!h && (deferRig || npcBuildCd > 0 || d2 > 105 * 105)) continue;
    if(campus && camera && d2>12*12){
      studentBounds.center.set(npc.x,npc.y+1,npc.z);
      if(!studentView.intersectsSphere(studentBounds)){
        if(h)h.root.visible=false;
        continue;
      }
    }
    if (!h) {
      npcBuildCd = 0.05;                    // at most one humanoid build every few frames
      const meter=G.sys.guestFrameCosts,start=meter?performance.now():0;
      buildHumanoidFor(npc);
      if(meter){meter.builds++;meter.npc+=performance.now()-start}
      h = npc.humanoid;
    }
    const shown = h.root.visible, show = campus || d2 < (shown ? 100*100 : 90*90);
    if (shown !== show) h.root.visible = show;
    if (!show) continue;
    const full = d2 < (npc._full ? 25 * 25 : 21 * 21);
    if (npc._full !== full) npcDetail(npc, full);
    if (d2 > 75 * 75 && !routine) continue;
    // turn toward the hero when close, back to the post otherwise
    const nearHero = d2 < 49 || npc === talking;
    if (!routine) {
      const want = nearHero ? yawTo(npc.x, npc.z, p.x, p.z) : (npc.def.yaw || 0);
      turnNpc(npc, want, nearHero, dt);
    }
    // a wave for the hero when this NPC has business with them
    if (npc._waveT > 0) { npc._waveT -= dt; if (npc._waveT <= 0 && npc !== talking) npcAnim(npc, 'idle'); }
    if (nearHero && !npc._greeted && npc !== talking && (npc.marker === 'quest' || npc.marker === 'turnin')) {
      npc._greeted = true; npc._waveT = 1.6; npcAnim(npc, 'wave', { once: true });
    } else if (!nearHero && d2 > 400) npc._greeted = false;
    // barks: a short bubble now and then while the hero is around (ui.js draws npc.bark)
    if (!comments && !loadingComments && d2 < 144 && G.mode==='play') prepareComments();
    if (npc._barkCd > 0) npc._barkCd -= dt;
    else if (d2 < 81 && !dlg.active && globalBarkCd <= 0 && G.mode === 'play' && !npc.bark && !npc.down && !npc.saw) {
      const reaction = comment(npc);
      const text = reaction || (npc.def.barks?.length ? rand.pick(npc.def.barks) : '');
      if (text) {
        const b = npc._bark;
        b.text = text; b.t = reaction ? 4.2 : 3.6;
        npc.bark = b;
        npc._barkCd = npc.id === 'rachel' || npc.id === 'vik' ? 8 : rand.range(24, 44);
        globalBarkCd = reaction ? 10 : 7;
      } else npc._barkCd = rand.range(2, 5);
    }
    // Keep routes and interaction coordinates current, stagger distant poses.
    let poseDt=dt;
    if(campus && !routine.rally && d2>20*20 && !npc.down){
      npc.poseTime=(npc.poseTime??0)+dt;
      npc.poseDue=(npc.poseDue??(i%7)*.009)-dt;
      // A stationary handheld draws at 15 Hz. Only pace distant poses.
      // Walking, contacts and dialogue already ran at simulation rate.
      const period=d2>36*36 ? 1/12 : G.sys.quality?.resting ? 1/15 : 1/24;
      if(npc.poseDue>0)continue;
      poseDt=Math.min(.1,npc.poseTime);
      npc.poseTime=0;
      npc.poseDue=period+npc.poseDue%period;
    }else {npc.poseTime=0;npc.poseDue=undefined;}
    try {
      if(pockets.animate(npc,h,poseDt))continue;
      // Keep animating the fall even after the player's recoil separates them.
      if((npc===bumped||campus&&d2<36||G.player.ride?.bumped===npc) && bumps?.animate(npc,h,dt))continue;
      if (routine && !npc.down) routine.animate(h, poseDt); else if (typeof h.update === 'function') h.update(dt, 0); } catch (err) { logErr('humanoid.update', err); }
  }
  walkers?.finish();
}

// -----------------------------------------------------------------------------
// Dialogue runner
// -----------------------------------------------------------------------------
/** Which conversation an NPC offers right now (CONTRACT: quest talk > quest offer > idle talk). */
function talkTo(npc) {
  if (!npc || !npc.visible) return false;
  const fact = G.sys.real?.locals.fact(npc);
  if (fact) {
    // A place-specific story is already a complete turn. Don't append
    // the same two lines from the speaker's regular campus routine.
    const lines = G.sys.real.locals.source?.single ? [] : npc.def.line?.map(text=>[npc.id,text]) || [];
    DIALOGUES.real_nearby = {lines:[[npc.id, fact], ...lines]};
    return startDialogue('real_nearby', npc.id);
  }
  if (paused && paused.npcId === npc.id && !dlg.active && G.mode === 'play') { const p = paused; paused = null; if (DIALOGUES[p.id]) { beginDialogue(p.rootId, npc.id, p); return true; } }
  const active = G.quests.active;
  for (let qi = 0; qi < QUEST_ORDER.length; qi++) {
    const id = QUEST_ORDER[qi], a = active[id];
    if (!a) continue;
    const step = QUESTS[id].steps[a.step];
    if (!step) continue;
    for (let i = 0; i < step.objectives.length; i++) {
      const o = step.objectives[i];
      if (o.type === 'talk' && o.npc === npc.id && !(a.prog[i] >= 1) && DIALOGUES[o.dialogue]) return startDialogue(o.dialogue, npc.id);
    }
  }
  for (let qi = 0; qi < QUEST_ORDER.length; qi++) {
    const id = QUEST_ORDER[qi], q = QUESTS[id];
    if (q.giver === npc.id && q.offer && DIALOGUES[q.offer] && questState(id) === 'available') return startDialogue(q.offer, npc.id);
  }
  const talk = npc.def.talk || [];
  for (let i = 0; i < talk.length; i++) if (checkCond(talk[i].when) && DIALOGUES[talk[i].dialogue]) return startDialogue(talk[i].dialogue, npc.id);
  return false;
}

/** Start (or, when one is running / the game is not in play mode, queue) a dialogue. */
export function startDialogue(dialogueId, npcId) {
  const def = DIALOGUES[dialogueId];
  if (!def || !def.lines || !def.lines.length) return false;
  if (G.mode === 'boot' || G.mode === 'title') return false;
  if (dlg.active || G.mode !== 'play') { sayQueue.push({ id: dialogueId, npcId: npcId || null, t: 0 }); return true; }
  beginDialogue(dialogueId, npcId || null);
  return true;
}
let paused = null;               // a talk cut short because the villager fell (townfight.js): it goes on at the same line when they are back
function beginDialogue(id, npcId, from) {
  dlg.active = true;
  dlg.rootId = id;
  dlg.npcId = npcId;
  dlg.npc = findNpc(npcId);
  dlg.played.length = 0;
  dlg.choiceDefs = null;
  dlg.lastAdvT = G.time.now;
  G.focus = null;
  setMode('dialogue');
  emit('dialogue:open', { id, npcId });
  if (from) dlg.played.push(...from.played);
  if (from) enterDialogue(from.id, from.index); else enterDialogue(id);
}
function enterDialogue(id, at = 0) {
  const def = DIALOGUES[id];
  if (!def || !def.lines || !def.lines.length) { closeDialogue(); return; }
  dlg.id = id;
  dlg.def = def;
  showLine(Math.min(at, def.lines.length - 1));
}
function showLine(i) {
  const def = dlg.def, line = def.lines[i];
  dlg.index = i;
  dlg.choiceDefs = null;
  let choices = null;
  if (i === def.lines.length - 1 && def.choices && def.choices.length) {
    const open = [];
    for (const c of def.choices) if (checkCond(c.when)) open.push(c);
    if (open.length) { dlg.choiceDefs = open; choices = open.map((c) => ({ text: c.text, endsTalk: !c.goto && !c.actions?.length && !c.reportPlace })); }
  }
  const sp = speakerInfo(line[0]);
  const d = G.dialogue;
  d.active = true; d.id = dlg.id; d.npcId = dlg.npcId; d.index = i;
  d.speaker = line[0]; d.name = sp.name; d.color = sp.color; d.text = line[1]; d.choices = choices;
  setSpeaker(line[0]);
  emit('dialogue:line', { speaker: line[0], name: sp.name, color: sp.color, text: line[1], choices });
}
function setSpeaker(speakerId) {
  const npc = dlg.npc;
  if (!npc) { G.cam.focus = null; return; }
  const talking = speakerId === npc.id || npc.def.hero === speakerId;
  npc._waveT = 0;
  npcAnim(npc, talking ? 'talk' : 'idle');
  npcFace(npc, talking ? 'talk' : 'neutral');
  let got = false;
  const h = npc.humanoid;
  if (h && typeof h.headPos === 'function') {
    try { h.headPos(_focus); got = Number.isFinite(_focus.x) && Number.isFinite(_focus.y) && Number.isFinite(_focus.z); } catch (err) { got = false; }
  }
  if (!got) { _focus.x = npc.x; _focus.y = npc.y + ((h && h.height) || 1.6) * 0.88; _focus.z = npc.z; }
  G.cam.focus = _focus;
}
// Guest chat is a single greeting with no quest actions. Leave must work even
// inside the ordinary dialogue's first 100 ms input debounce.
export function endGuestTalk() {
  if (dlg.active && dlg.id === 'talk_meet' && !dlg.npcId) closeDialogue();
}

/** Next line, or finish the dialogue. Ignored while choices are offered. */
export function advance() {
  if (!dlg.active || dlg.choiceDefs) return false;
  if (G.time.now - dlg.lastAdvT < 0.1 && G.time.now >= dlg.lastAdvT) return false;   // one advance per key press / click
  dlg.lastAdvT = G.time.now;
  if (dlg.index < dlg.def.lines.length - 1) { showLine(dlg.index + 1); return true; }
  finishCurrent(null);
  return true;
}
/** Pick one of the offered choices (index into G.dialogue.choices). */
export function choose(index) {
  if (!dlg.active || !dlg.choiceDefs) return false;
  const c = dlg.choiceDefs[index | 0];
  if (!c) return false;
  dlg.lastAdvT = G.time.now;
  finishCurrent(c);
  if(c.reportPlace)emit('menu:open',{menu:'survey'});
  return true;
}
function finishCurrent(choice) {
  const def = dlg.def;
  dlg.played.push(dlg.id);
  dlg.choiceDefs = null;
  let goto = null;
  if (choice) { runActions(choice.actions); goto = choice.goto || null; }
  else { runActions(def.actions); goto = def.next || null; }
  if (goto && DIALOGUES[goto]) { enterDialogue(goto); return; }
  closeDialogue();
}
function closeDialogue() {
  const id = dlg.rootId, npcId = dlg.npcId, npc = dlg.npc;
  dlg.active = false;
  dlg.choiceDefs = null;
  dlg.npc = null;
  const d = G.dialogue;
  d.active = false; d.choices = null; d.text = '';
  G.cam.focus = null;
  if (npc) { npcAnim(npc, 'idle'); npcFace(npc, 'neutral'); }
  if (G.mode === 'dialogue') setMode('play');
  emit('dialogue:close', { id });
  // a queued step dialogue has now run its end actions: it no longer needs to survive a reload
  const pend = G.quests.pendingSay;
  if (Array.isArray(pend)) { const i = pend.indexOf(id); if (i >= 0) pend.splice(i, 1); }
  // talk objectives complete when their dialogue has been played to the end with that NPC
  for (let i = 0; i < dlg.played.length; i++) completeTalk(dlg.played[i], npcId);
  dlg.played.length = 0;
  evalAllQuests();
  refreshConditional();
  flushPendingMenu();
}
/** The villager I am talking to fell: end the talk without finishing anything, and go on from this line the next time. */
export function pauseTalk(npcId) {
  if (!dlg.active || !npcId || dlg.npcId !== npcId) return false;
  paused = { npcId, rootId: dlg.rootId, id: dlg.id, index: dlg.index, played: dlg.played.slice() };
  dlg.played.length = 0;
  const pend = (G.quests.pendingSay || []).slice();
  if (G.sys.talk) G.sys.talk.close();                      // the open field, if there is one
  closeDialogue();
  G.quests.pendingSay = pend;                              // not said to the end: it must still survive a reload
  return true;
}
function flushPendingMenu() {
  if (!pendingMenu || dlg.active) return;
  const m = pendingMenu;
  pendingMenu = null;
  emit('menu:open', m);
}
function abortDialogue() {
  dlg.active = false; dlg.choiceDefs = null; dlg.npc = null; dlg.played.length = 0;
  sayQueue.length = 0;
  pendingMenu = null;
  const d = G.dialogue;
  d.active = false; d.choices = null; d.text = '';
  G.cam.focus = null;
}
/** The party fell in the middle of a talk: end it, and queue again whatever still has to be said. */
function onWipeWhileTalking() {
  if (!dlg.active) return;
  abortDialogue();
  for (const id of G.quests.pendingSay || []) if (DIALOGUES[id]) sayQueue.push({ id, npcId: null, t: 1.2 });
}
/** Queue a step's `say` dialogue. Remembered in the save so its end actions (key items!) cannot be lost. */
function queueSay(id, delay) {
  if (!DIALOGUES[id]) return;
  const qs = G.quests;
  if (!Array.isArray(qs.pendingSay)) qs.pendingSay = [];
  if (qs.pendingSay.indexOf(id) < 0) qs.pendingSay.push(id);
  sayQueue.push({ id, npcId: null, t: delay });
}
export function updateDialogue(dt) {
  if (dlg.active) {
    if (G.mode === 'play') setMode('dialogue');        // a menu was opened and closed mid-conversation
    if (G.mode !== 'dialogue' || (G.sys.talk && G.sys.talk.active())) return;
    const it = G.intent;
    if (dlg.choiceDefs) {
      if (it.switchTo >= 1 && it.switchTo <= dlg.choiceDefs.length) { choose(it.switchTo - 1); return; }
    }
    // a press first completes the line that is still being typed, the next one moves on (advance() waits at choices)
    if (it.interact || it.confirm || it.attack) {
      const ui = G.sys.ui;
      if (!(ui && typeof ui.skipTyping === 'function' && ui.skipTyping())) advance();
    }
    return;
  }
  if (sayQueue.length && G.mode === 'play') {
    const q = sayQueue[0];
    q.t -= dt;
    // never take the controls away in mid-air, in deep water or in a fight: wait for solid ground
    if (q.t <= 0 && G.player.grounded && !G.combat.inCombat) { sayQueue.shift(); if (DIALOGUES[q.id]) beginDialogue(q.id, q.npcId); }
  }
}

/** Dialogue / step actions (list above DIALOGUES in data.js). */
function runActions(list) {
  if (!list || !list.length) return;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    try {
      switch (a[0]) {
        case 'startQuest': startQuest(a[1]); break;
        case 'flag': G.quests.flags[a[1]] = true; break;
        case 'give': grant(a[1], a[2] || 1, 'quest'); break;
        case 'take': { const n = Math.min(itemCount(a[1]), a[2] || 1); if (n > 0) removeItem(a[1], n); break; }
        case 'glint': grant('glint', a[1] || 0, 'quest'); break;
        case 'starseeds': grant('starseeds', a[1] || 0, 'quest'); break;
        case 'unlockHero': unlockHero(a[1]); break;
        case 'teach': if (RECIPES[a[1]] && !recipeKnown(a[1])) grant('recipe:' + a[1], 1, 'quest'); break;
        case 'healParty': if (G.sys.combat && typeof G.sys.combat.reviveAll === 'function') G.sys.combat.reviveAll(1); break;
        case 'openShop': pendingMenu = { menu: 'shop', arg: a[1] }; break;
        case 'openMenu': pendingMenu = { menu: a[1] }; break;
        case 'setTime': {
          // waiting for an hour that has only just passed would skip a whole day (and restock every shop) for nothing
          const since = G.time.hours - a[1];
          if (since >= 0 && since < 5) { toast(translate('story.sameTime', 'It is already that time of day.'), 'info'); break; }
          if (G.sys.world && typeof G.sys.world.setTime === 'function') G.sys.world.setTime(a[1]);
          break;
        }
        default: console.warn('[quests] unknown action', a[0]);
      }
    } catch (err) { logErr('action ' + a[0], err); }
  }
  questsDirty = condDirty = markersDirty = true;
  if (!dlg.active) flushPendingMenu();
}

// -----------------------------------------------------------------------------
// Quest state machine
// -----------------------------------------------------------------------------
function zeros(n) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = 0; return a; }
/** Baselines captured when a step begins (boss kill counts, so "since the step began" survives reloads). */
function makeBase(step) {
  let base = null;
  for (const o of step.objectives) {
    if (o.type !== 'boss') continue;
    base = base || {};
    const rec = G.world.bosses[o.boss];
    base[o.boss] = rec ? rec.kills | 0 : 0;
  }
  return base;
}
/** Current value of objectives that are read from the world; -1 for event-counted ones. */
function liveValue(o, a, i) {
  const w = G.world;
  switch (o.type) {
    case 'collect': return Math.min(itemCount(o.item), o.count);
    case 'clearCamp': return campEverCleared(o.camp) ? 1 : 0;
    case 'activate': return w.waypoints[o.waypoint] ? 1 : 0;
    case 'shrine': return w.shrines[o.shrine] ? 1 : 0;
    case 'interact': return w.questObjects[o.target] ? 1 : 0;
    case 'flag': return G.quests.flags[o.flag] ? 1 : 0;
    case 'shards': return Math.min(w.shardsTotal | 0, o.count);
    case 'loom': return Math.min(w.loomLevel | 0, o.level);
    case 'chests': return chestsLeft() > 0 ? -1 : o.count;     // every chest on the island is open: nothing more to ask for
    case 'reach': {
      if (a.prog[i] >= 1) return 1;
      const p = G.player.pos;
      return distSq2(p.x, p.z, o.x, o.z) <= o.r * o.r ? 1 : 0;
    }
    case 'boss': {
      if (a.prog[i] >= 1) return 1;
      const rec = w.bosses[o.boss], k = rec ? rec.kills | 0 : 0;
      const b = a.base && a.base[o.boss] !== undefined ? a.base[o.boss] : 0;
      return k > b ? 1 : 0;
    }
    default: return -1;
  }
}
function emitProgress(id, step, i, cur, max) {
  _progEv.id = id; _progEv.step = step; _progEv.objective = i; _progEv.cur = cur; _progEv.max = max;
  emit('quest:progress', _progEv);
}
/** Refresh one quest's objectives; complete steps (possibly several in a row) and the quest itself. */
function evalQuest(id) {
  const q = QUESTS[id];
  for (let guard = 0; guard < 16; guard++) {
    const a = G.quests.active[id];
    if (!a) return;
    const step = q.steps[a.step];
    if (!step) { finishQuest(id); return; }
    if (!Array.isArray(a.prog)) a.prog = zeros(step.objectives.length);
    let all = true;
    for (let i = 0; i < step.objectives.length; i++) {
      const o = step.objectives[i], target = objectiveTarget(o);
      const cur = a.prog[i] || 0, v = liveValue(o, a, i);
      if (v >= 0 && v !== cur) {
        a.prog[i] = v;
        if (v > cur) emitProgress(id, a.step, i, v, target);
        if (o.type === 'reach' || o.type === 'talk') markersDirty = true;
      } else if (a.prog[i] === undefined) a.prog[i] = 0;
      if ((a.prog[i] || 0) < target) all = false;
    }
    if (!all) return;
    // step complete: actions, advance immediately, then the step's dialogue (if any) plays
    const hadBoss = step.objectives.some((o) => o.type === 'boss');
    if (step.onComplete) runActions(step.onComplete);
    if (step.say) queueSay(step.say, hadBoss ? 2.6 : 0.7);
    if (a.step + 1 < q.steps.length) {
      a.step++;
      const next = q.steps[a.step];
      a.prog = zeros(next.objectives.length);
      a.base = makeBase(next);
      emit('quest:step', { id, step: a.step });
    } else finishQuest(id);
    markersDirty = condDirty = true;
  }
}
function evalAllQuests() {
  questsDirty = false;
  const active = G.quests.active;
  for (let i = 0; i < QUEST_ORDER.length; i++) {
    const id = QUEST_ORDER[i];
    if (active[id]) { try { evalQuest(id); } catch (err) { logErr('quest ' + id, err); } }
  }
  evalCommissions();
}
function pickTracked() {
  const active = G.quests.active;
  let side = null;
  for (const id of QUEST_ORDER) {
    if (!active[id]) continue;
    if (QUESTS[id].type === 'main') return id;
    if (!side) side = id;
  }
  return side;
}
function finishQuest(id) {
  const q = QUESTS[id], qs = G.quests;
  delete qs.active[id];
  qs.done[id] = true;
  const r = q.rewards || EMPTY;
  if (r.xp) grantPartyXp(r.xp);
  if (r.glint) grant('glint', r.glint, 'quest');
  if (r.starseeds) grant('starseeds', r.starseeds, 'quest');
  if (r.items) for (const e of r.items) grant(e[0], e[1] || 1, 'quest');
  emit('quest:completed', { id, rewards: r });
  if (q.next) startQuest(q.next);
  if (qs.tracked === id || !qs.active[qs.tracked]) {
    qs.tracked = pickTracked();
    emit('quest:tracked', { id: qs.tracked });
  }
  markersDirty = condDirty = true;
  emit('save:request', EMPTY);
}
/** Start a quest (ignores `requires`: used by dialogue actions, `next` chains and autoStart). */
export function startQuest(id) {
  const q = QUESTS[id], qs = G.quests;
  if (!q || qs.done[id] || qs.active[id]) return false;
  const first = q.steps[0];
  qs.active[id] = { step: 0, prog: zeros(first ? first.objectives.length : 0), base: first ? makeBase(first) : null };
  emit('quest:started', { id });
  // the newest main quest is tracked by default; a side quest only when nothing else is
  if (q.type === 'main' || !qs.tracked || !qs.active[qs.tracked]) { qs.tracked = id; emit('quest:tracked', { id }); }
  markersDirty = condDirty = true;
  evalQuest(id);                 // conditions that are already met count at once
  return true;
}
/** Choose the quest shown in the HUD tracker (null clears it). */
export function trackQuest(id) {
  const qs = G.quests;
  if (id && !qs.active[id]) return false;
  qs.tracked = id || null;
  emit('quest:tracked', { id: qs.tracked });
  return true;
}
function completeTalk(dialogueId, npcId) {
  const active = G.quests.active;
  for (let qi = 0; qi < QUEST_ORDER.length; qi++) {
    const id = QUEST_ORDER[qi], a = active[id];
    if (!a) continue;
    const step = QUESTS[id].steps[a.step];
    if (!step) continue;
    for (let i = 0; i < step.objectives.length; i++) {
      const o = step.objectives[i];
      if (o.type !== 'talk' || o.dialogue !== dialogueId || (npcId && o.npc !== npcId) || a.prog[i] >= 1) continue;
      a.prog[i] = 1;
      emitProgress(id, a.step, i, 1, 1);
      questsDirty = markersDirty = true;
    }
  }
}
function objectiveMatches(o, type, p) {
  if (o.type !== type) return false;
  switch (type) {
    case 'kill': return (o.tag === undefined || o.tag === p.tag) && (o.def === undefined || o.def === p.defId) && (!o.elite || !!p.elite);
    case 'boss': return o.boss === p.id;
    case 'cook': return !o.recipe || o.recipe === p.recipe;
    default: return true;      // clearCamps, upgradeWeapon, chests
  }
}
/** Count an event toward every matching "since the step began" objective and commission. */
function notify(type, p, n) {
  const active = G.quests.active;
  for (let qi = 0; qi < QUEST_ORDER.length; qi++) {
    const id = QUEST_ORDER[qi], a = active[id];
    if (!a) continue;
    const step = QUESTS[id].steps[a.step];
    if (!step) continue;
    for (let i = 0; i < step.objectives.length; i++) {
      const o = step.objectives[i];
      if (!objectiveMatches(o, type, p)) continue;
      const target = objectiveTarget(o), cur = a.prog[i] || 0;
      if (cur >= target) continue;
      a.prog[i] = Math.min(target, cur + n);
      emitProgress(id, a.step, i, a.prog[i], target);
    }
  }
  const list = G.commissions.list;
  for (let i = 0; i < list.length; i++) {
    const c = list[i], def = COMMISSION_MAP[c.id];
    if (c.done || !def || !objectiveMatches(def.objective, type, p)) continue;
    c.prog = Math.min(objectiveTarget(def.objective), (c.prog || 0) + n);
  }
  questsDirty = true;
}

// -----------------------------------------------------------------------------
// Commissions
// -----------------------------------------------------------------------------
function commissionReward(c) {
  const r = COMMISSIONS.reward || EMPTY;
  c.claimed = true;
  if (r.xp) grantPartyXp(r.xp);
  if (r.glint) grant('glint', r.glint, 'commission');
  if (r.starseeds) grant('starseeds', r.starseeds, 'commission');
  if (r.items) for (const e of r.items) grant(e[0], e[1] || 1, 'commission');
}
const chestsLeft = () => CHESTS.length - Object.keys(G.world.chests).length;
/** Chests never refill, so a chest round is only posted while enough of them are still shut. */
function roundPossible(def, prog) {
  return def.objective.type !== 'chests' || chestsLeft() >= def.objective.count - (prog || 0);
}
/** Swap a posted round that can no longer be finished (saves from before the check above). */
function replaceImpossibleRounds() {
  const list = G.commissions.list;
  for (let i = 0; i < list.length; i++) {
    const c = list[i], def = COMMISSION_MAP[c.id];
    if (!def || c.done || roundPossible(def, c.prog)) continue;
    const alt = COMMISSIONS.pool.find((p) => checkCond(p.requires) && roundPossible(p, 0) && !list.some((x) => x.id === p.id));
    if (alt) list[i] = { id: alt.id, prog: 0, done: false, claimed: false };
  }
}
/** Gathering rounds count what the party finds from the moment they are posted, not what is already in the satchel. */
const FOUND = { gather: 1, drop: 1, chest: 1 };
function onItemGained(p) {
  if (!p || p.kind !== 'item' || !FOUND[p.source]) return;
  const list = G.commissions.list;
  for (let i = 0; i < list.length; i++) {
    const c = list[i], def = COMMISSION_MAP[c.id], o = def && def.objective;
    if (!o || c.done || o.type !== 'collect' || o.item !== p.id) continue;
    c.prog = Math.min(objectiveTarget(o), (c.prog || 0) + p.count);
    questsDirty = true;
  }
}
/** Roll the day's postings (seeded by the day number, so a reload shows the same board). */
function rollCommissions(day) {
  const cs = G.commissions;
  if (!Array.isArray(cs.list)) cs.list = [];
  let late = 0;
  for (const c of cs.list) if (c.done && !c.claimed) { commissionReward(c); late++; }   // yesterday's finished work is still paid
  if (late) toast(translate('story.late', 'Captain Verrow sent on the pay for yesterday\'s rounds.'), 'reward');
  const rng = makeRng((day * 7919 + 104729) >>> 0);
  const pool = COMMISSIONS.pool.filter((c) => checkCond(c.requires) && roundPossible(c, 0));
  const list = [];
  for (let k = 0; k < COMMISSIONS.perDay && pool.length; k++) {
    const i = Math.floor(rng() * pool.length);
    list.push({ id: pool[i].id, prog: 0, done: false, claimed: false });
    pool.splice(i, 1);
  }
  cs.day = day;
  cs.list = list;
  cs.bonusClaimed = false;
}
function evalCommissions() {
  const list = G.commissions.list;
  for (let i = 0; i < list.length; i++) {
    const c = list[i], def = COMMISSION_MAP[c.id];
    if (c.done || !def) continue;
    const o = def.objective, target = objectiveTarget(o);
    if (o.type === 'shards') c.prog = Math.min(G.world.shardsTotal | 0, target);
    else if (o.type === 'loom') c.prog = Math.min(G.world.loomLevel | 0, target);
    if ((c.prog || 0) >= target) {
      c.prog = target;
      c.done = true;
      emit('commission:done', { id: c.id });
    }
  }
}
/** Collect the reward of a finished commission. */
export function claimCommission(id) {
  const list = G.commissions.list;
  let c = null;
  for (let i = 0; i < list.length; i++) if (list[i].id === id) c = list[i];
  if (!c) return fail('That posting is no longer on the board.');
  if (!c.done) return fail('That round is not finished yet.');
  if (c.claimed) return fail('Already claimed.');
  commissionReward(c);
  emit('commission:claimed', { id });
  emit('save:request', EMPTY);
  return ok();
}
/** Bonus for claiming every commission of the day. */
export function claimCommissionBonus() {
  const cs = G.commissions;
  if (cs.bonusClaimed) return fail('Today\'s bonus is already claimed.');
  if (!cs.list.length) return fail('No rounds are posted today.');
  for (const c of cs.list) if (!c.claimed) return fail('Collect the pay for all of today\'s rounds first.');
  cs.bonusClaimed = true;
  const b = COMMISSIONS.bonus || EMPTY;
  if (b.xp) grantPartyXp(b.xp);
  if (b.glint) grant('glint', b.glint, 'commission');
  if (b.starseeds) grant('starseeds', b.starseeds, 'commission');
  if (b.items) for (const e of b.items) grant(e[0], e[1] || 1, 'commission');
  emit('commission:claimed', { id: 'bonus' });
  emit('save:request', EMPTY);
  return ok();
}

/** Re-evaluate everything that depends on quest state / flags (NPC presence, quest objects, gate, markers). */
function refreshConditional() {
  condDirty = false;
  applyNpcVisibility();
  applyQuestObjects();
  refreshChestLocks();
  refreshMarkers();
}

/** Evaluate quests right now (used after player-initiated operations that may happen inside a menu). */
function flushQuests() {
  evalAllQuests();
  if (condDirty) refreshConditional();
  else if (markersDirty) refreshMarkers();
}

// -----------------------------------------------------------------------------
// World interactions
// -----------------------------------------------------------------------------
/** Use the interactable currently offered in G.focus. */
export function interact() {
  const it = G.focus;
  if (!it || !it.enabled || G.mode !== 'play') return false;
  const m = it._m;
  // Campus residents supply their own authored dialogue via use().
  if (it.kind === 'npc') {
    const started = typeof it.use === 'function' ? it.use(it) : talkTo(it.ref);
    if (started && it.prompt === 'Talk') G.sys.talk?.open(it.ref);
    return !!started;
  }
  if (typeof it.use === 'function') return !!it.use(it);
  switch (it.kind) {
    case 'waypoint': return useWaypoint(m);
    case 'chest': return useChest(m);
    case 'shrine': return useShrine(m.shrine);
    case 'gather': return useGather(m);
    case 'questObject': return useQuestObject(m);
    case 'loom': case 'cookpot': case 'anvil': case 'board':
      emit('menu:open', { menu: SERVICES[it.kind].menu });
      return true;
    default: return false;
  }
}

/** A dry, level spot `r` metres from (x,z) to stand on (prefers the south side). Fills out {x,z}. */
function standSpot(x, z, r, out) {
  const h0 = heightAt(x, z);
  let best = 1e9;
  out.x = x; out.z = z + r;
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    const sx = x + Math.sin(a) * r, sz = z + Math.cos(a) * r, h = heightAt(sx, sz);
    const score = Math.abs(h - h0) + (h < 0.3 ? 50 : 0) + slopeAt(sx, sz) * 4 + k * 0.01;
    if (score < best) { best = score; out.x = sx; out.z = sz; }
  }
  const w = G.sys.world;
  if (w && typeof w.resolveCircle === 'function') {
    try { _res.x = out.x; _res.z = out.z; _res.hit = false; w.resolveCircle(out.x, out.z, C.HERO_RADIUS + 0.1, _res); if (_res.hit) { out.x = _res.x; out.z = _res.z; } } catch (err) { logErr('resolveCircle', err); }
  }
  return out;
}

function useWaypoint(m) {
  const w = m.data, world = G.world;
  if (!world.waypoints[w.id]) {
    world.waypoints[w.id] = true;
    world.lastWaypoint = w.id;
    applyWaypoint(m);
    G.sys.combat?.reviveAll?.(1);
    emit('waypoint:activated', { id: w.id, x: m.x, y: m.y, z: m.z });
    grant('starseeds', 4, 'waypoint');
    questsDirty = markersDirty = true;
    emit('save:request', EMPTY);
    return true;
  }
  if (G.combat.inCombat) { toast(translate('story.danger', 'You cannot rest while foes are near.'), 'warn'); return false; }
  const combat = G.sys.combat;
  if (combat && typeof combat.reviveAll === 'function') { try { combat.reviveAll(1); } catch (err) { logErr('reviveAll', err); } }
  world.lastWaypoint = w.id;
  toast(translate('story.rested', 'Rested at the {name}. Party restored. You can change weapons and elements here.', {name:w.name}), 'info');
  emit('save:request', EMPTY);
  return true;
}

/** Fast travel to any Waylamp, lit or not. */
export function teleport(waypointId) {
  const w = WAYPOINT_MAP[waypointId];
  if (!w) return fail('Unknown Waydwamp.');
  if (G.mode !== 'play' && G.mode !== 'menu') return fail('You cannot travel right now.');
  if (dlg.active) return fail('You cannot travel right now.');
  const pl = G.sys.player;
  if (!pl || typeof pl.teleport !== 'function') return fail('You cannot travel right now.');
  standSpot(w.x, w.z, 2.4, _v);
  const tx = _v.x, tz = _v.z;
  try { pl.teleport(tx, tz, yawTo(tx, tz, w.x, w.z)); } catch (err) { logErr('player.teleport', err); return fail('You cannot travel right now.'); }
  G.world.lastWaypoint = waypointId;
  G.sys.combat?.reviveAll?.(1);
  emit('teleport', { id: waypointId, x: tx, z: tz });
  emit('area:entered', { id: waypointId, name: w.name, subtitle: 'Dream Land' });
  burstScan = 4; tNear = 0; tArea = 0;
  emit('save:request', EMPTY);
  return ok();
}

// ---- chests ------------------------------------------------------------------
const _loot = new Map();
function addLoot(ref, n) { if (n > 0) _loot.set(ref, (_loot.get(ref) || 0) + n); }
function useChest(m) {
  const c = m.data;
  if (G.world.chests[c.id]) return false;
  const st = chestStatus(c);
  if (st !== 'closed') {
    toast(c.lock && c.lock.camp ? translate('story.guarded', 'Sealed. Drive off the camp that guards it.') : translate('story.sealed', 'Sealed.'), 'warn');
    return false;
  }
  const tier = CHEST_TIERS[c.tier] || CHEST_TIERS.wicker;
  G.world.chests[c.id] = true;
  G.stats.chests++;
  applyChest(m);
  emit('chest:opened', { id: c.id, tier: c.tier, x: m.x, y: m.y, z: m.z });
  _loot.clear();
  addLoot('glint', rand.int(tier.glint[0], tier.glint[1]));
  addLoot('starseeds', tier.starseeds || 0);
  for (const e of tier.always || []) addLoot(e[0], e[1] || 1);
  for (let r = 0; r < (tier.rolls || 0); r++) { const e = rand.weighted(tier.table); if (e) addLoot(e.ref, rand.int(e.min || 1, e.max || e.min || 1)); }
  if (c.tier !== 'starbound') {                      // a little local produce in the humbler chests
    const local = BIOME_GATHER[c.biome];
    if (local && local.length) addLoot(rand.pick(local), rand.int(1, 2));
  }
  for (const [ref, n] of _loot) grant(ref, n, 'chest');
  _loot.clear();
  notify('chests', null, 1);
  emit('save:request', EMPTY);
  return true;
}

// ---- Hollow Shards -----------------------------------------------------------
function collectShard(it) {
  const m = it._m, s = m.data;
  if (G.world.shards[s.id]) { it.enabled = false; return; }
  G.world.shards[s.id] = true;
  it.enabled = false;
  setState(m, 'hidden');
  setWant(m, false);
  grant('shards', 1, 'shard');
  emit('shard:collected', { id: s.id, total: G.world.shardsTotal, x: m.x, y: m.y, z: m.z });
  questsDirty = true;
}
function updateAutos() {
  const p = G.player.pos, cy = p.y + 1.0, r = C.SHARD_RANGE;
  for (let i = 0; i < autos.length; i++) {
    const it = autos[i];
    if (it.enabled && dist3(p.x, cy, p.z, it.x, it.y, it.z) < r) collectShard(it);
  }
}

// ---- the Skyloom -------------------------------------------------------------
/** Offer every full set of Hollow Shards at the Skyloom: each LOOM.perLevel shards weaves one level. */
export function offerShards() {
  const w = G.world;
  if (w.loomLevel >= LOOM.maxLevel) return { ok: false, levels: 0, reason: 'The Skyloom has woven all it can.' };
  const levels = Math.min(Math.floor((G.inv.shards || 0) / LOOM.perLevel), LOOM.maxLevel - w.loomLevel);
  if (levels <= 0) return { ok: false, levels: 0, reason: 'The Skyloom needs ' + LOOM.perLevel + ' Hollow Shards for a new thread.' };
  if (!spend('shards', levels * LOOM.perLevel)) return { ok: false, levels: 0, reason: 'Not enough Hollow Shards.' };
  for (let k = 0; k < levels; k++) {
    w.loomLevel++;
    const r = LOOM.rewards || EMPTY;
    if (r.starseeds) grant('starseeds', r.starseeds, 'loom');
    if (r.glint) grant('glint', r.glint, 'loom');
    const ms = LOOM.milestones && LOOM.milestones[w.loomLevel];
    if (ms) for (const e of ms) grant(e[0], e[1] || 1, 'loom');
  }
  emit('loom:upgraded', { level: w.loomLevel, stamina: maxStamina() });
  setTimedState(serviceMarks.loom, 'weave', 3.2, 'idle');
  flushQuests();
  emit('save:request', EMPTY);
  return { ok: true, levels };
}

// ---- gather nodes ------------------------------------------------------------
function useGather(m, struck = false) {
  const node = m.data;
  if (!m.it.enabled) return false;
  const n = rand.int(node.yield[0], node.yield[1]);
  G.world.gather[node.id] = G.time.playSec + node.respawn;
  applyGather(m);
  depleted.push(m);
  if (struck) emit('drop:spawn', { x: m.x, y: m.y, z: m.z, items: [{ ref: node.item, count: n }] });
  else grant(node.item, n, 'gather');
  emit('gather:done', { item: node.item, x: m.x, y: m.y, z: m.z });
  return true;
}
function updateRegrow() {
  for (let i = depleted.length - 1; i >= 0; i--) {
    if (applyGather(depleted[i])) { depleted[i] = depleted[depleted.length - 1]; depleted.pop(); }
  }
}

// ---- quest objects -----------------------------------------------------------
function useQuestObject(m) {
  const q = m.data;
  if (G.world.questObjects[q.id]) return false;
  if (!checkCond(q.requires)) { toast(q.lockedText || translate('story.nothing', 'Nothing happens.'), 'warn'); return false; }
  G.world.questObjects[q.id] = true;
  m.it.enabled = false;
  setState(m, 'used');
  fxSpawn('pickup', { x: m.x, y: m.y + 0.6, z: m.z });
  questsDirty = condDirty = true;
  return true;
}

// -----------------------------------------------------------------------------
// Resonance Shrines
// -----------------------------------------------------------------------------
function buildShrines() {
  for (const def of SHRINES) {
    const y = heightAt(def.x, def.z);
    const m = addMark('shrine', def.id, def.x, y, def.z, 'shrine', { type: def.type }, C.LANDMARK_VIS_RANGE);
    m.data = def;
    const solved = !!G.world.shrines[def.id];
    const s = {
      def, id: def.id, type: def.type, x: def.x, y, z: def.z, mark: m, parts: [], phase: solved ? 'solved' : 'idle',
      k: 0, t: 0, demoK: -1, lockT: 0, lit: 0, hintT: 0, timeLeft: 0, tickT: 0, cur: 0, motes: null, enemies: [], wave: 0, waveT: 0,
    };
    m.shrine = s;
    const prompt = def.type === 'sequence' ? 'Listen' : def.type === 'element' ? 'Inspect' : 'Begin';
    const it = addInteractable(m, def.id, 'shrine', 1.2, prompt, def.name, def, false);
    it.enabled = !solved;
    m.state = solved ? 'solved' : 'idle';
    const count = def.type === 'sequence' ? (def.pillars | 0) : def.type === 'element' ? def.totems.length : 0;
    const ringR = def.type === 'sequence' ? 5.5 : 5;
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) / count) * TAU;       // half a step off south, clear of the reward chest
      const px = def.x + Math.sin(a) * ringR, pz = def.z + Math.cos(a) * ringR, py = heightAt(px, pz);
      const element = def.type === 'element' ? def.totems[i].element : null;
      const pm = addMark('shrinePart', def.id + '_p' + i, px, py, pz, element ? 'totem' : 'pillar', element ? { element } : null, C.LANDMARK_VIS_RANGE);
      pm.yaw = yawTo(px, pz, def.x, def.z);
      pm.state = solved ? 'lit' : 'off';
      const part = { mark: pm, element, lit: solved, cd: 0, strike: null };
      s.parts.push(part);
      if (!solved) {
        part.strike = { id: pm.id, element, x: px, y: py + 1.2, z: pz, r: 0.8, onStrike: (info) => onPartStrike(s, i, info) };
        G.strikeTargets.push(part.strike);
      }
    }
    shrines.push(s);
  }
}
function shrineProgress(s, cur, max, tick) {
  _shrineEv.id = s.id; _shrineEv.cur = cur; _shrineEv.max = max; _shrineEv.ok = true;
  _shrineEv.timeLeft = Math.max(0, s.timeLeft); _shrineEv.tick = !!tick;
  emit('shrine:progress', _shrineEv);
}
function shrineMax(s) {
  const d = s.def;
  return s.type === 'sequence' ? d.order.length : s.type === 'element' ? s.parts.length : s.type === 'timetrial' ? d.motes : d.waves.length;
}
function onPartStrike(s, i, info) {
  if (s.phase === 'solved' || G.mode !== 'play') return;
  const part = s.parts[i], now = G.time.now;
  if (now < part.cd && now > part.cd - 1) return;      // one strike per swing
  part.cd = now + 0.3;
  if (s.type === 'sequence') strikePillar(s, i, part);
  else strikeTotem(s, part, info, now);
}
function strikePillar(s, i, part) {
  if (s.phase === 'demo' || s.lockT > 0 || part.lit) return;
  const order = s.def.order;
  if (i === order[s.k]) {
    part.lit = true;
    setState(part.mark, 'lit');
    s.k++;
    if (s.phase !== 'input') { s.phase = 'input'; emit('shrine:started', { id: s.id }); }
    shrineProgress(s, s.k, order.length, false);
    if (s.k >= order.length) solveShrine(s);
  } else {
    for (const p of s.parts) { p.lit = false; setState(p.mark, 'wrong'); }
    s.k = 0;
    s.lockT = 0.9;
    emit('shrine:failed', { id: s.id });
    toast(translate('story.sour', 'A sour note. The pillars fall silent: listen again.'), 'warn');
  }
}
function strikeTotem(s, part, info, now) {
  if (part.lit) return;
  if (!info || info.element !== part.element) {
    if (now > s.hintT || now < s.hintT - 10) { s.hintT = now + 6; toast(translate('story.totem', 'This totem answers only to {element}.', {element:elementName(part.element)}), 'info'); }
    return;
  }
  part.lit = true;
  setState(part.mark, 'lit');
  s.lit++;
  if (s.lit === 1) {
    s.phase = 'run'; s.timeLeft = s.def.time || 15; s.tickT = 5;
    setState(s.mark, 'active');
    emit('shrine:started', { id: s.id });
  }
  shrineProgress(s, s.lit, s.parts.length, false);
  if (s.lit >= s.parts.length) solveShrine(s);
}
function elementName(id) { return id ? id.charAt(0).toUpperCase() + id.slice(1) : 'an element'; }

function useShrine(s) {
  if (!s || s.phase === 'solved') return false;
  if (s.type === 'sequence') {
    if (s.phase === 'demo') return true;
    for (const p of s.parts) { p.lit = false; setState(p.mark, 'off'); }
    s.k = 0; s.lockT = 0; s.t = 0; s.demoK = -1; s.phase = 'demo';
    setState(s.mark, 'active');
    emit('shrine:started', { id: s.id });
    toast(s.def.hint, 'info');
    return true;
  }
  if (s.type === 'element') { toast(s.def.hint, 'info'); return true; }
  // timetrial / trial
  if (s.phase === 'run') return false;
  if (activeShrine && activeShrine !== s) { toast(translate('story.activeShrine', 'Another shrine is already stirring.'), 'warn'); return false; }
  activeShrine = s;
  s.phase = 'run'; s.timeLeft = s.def.time || 60; s.tickT = 1; s.cur = 0;
  s.mark.it.enabled = false;
  setState(s.mark, 'active');
  emit('shrine:started', { id: s.id });
  toast(s.def.hint, 'info');
  if (s.type === 'timetrial') placeMotes(s);
  else { s.wave = 0; s.waveT = 1.0; s.enemies.length = 0; }
  shrineProgress(s, 0, shrineMax(s), false);
  return true;
}
function failShrine(s, text) {
  if (s.phase === 'solved') return;
  if (s.type === 'element' || s.type === 'sequence') { for (const p of s.parts) { p.lit = false; setState(p.mark, 'off'); } s.lit = 0; s.k = 0; }
  if (s.type === 'timetrial') hideMotes(s);
  if (s.type === 'trial') despawnTrial(s);
  s.phase = 'idle';
  s.mark.it.enabled = true;
  setState(s.mark, 'idle');
  if (activeShrine === s) activeShrine = null;
  emit('shrine:failed', { id: s.id });
  if (text) toast(text, 'warn');
}
function solveShrine(s) {
  const def = s.def;
  s.phase = 'solved';
  if (activeShrine === s) activeShrine = null;
  G.world.shrines[s.id] = true;
  s.mark.it.enabled = false;
  setState(s.mark, 'solved');
  for (const p of s.parts) {
    p.lit = true;
    setState(p.mark, 'lit');
    if (p.strike) { const i = G.strikeTargets.indexOf(p.strike); if (i >= 0) G.strikeTargets.splice(i, 1); p.strike = null; }
  }
  if (s.type === 'timetrial') hideMotes(s);
  if (s.type === 'trial') despawnTrial(s);
  emit('shrine:solved', { id: s.id, x: s.x, y: s.y, z: s.z });
  toast(translate('story.resonates', '{name} resonates. A chest answers!', {name:def.name}), 'quest');
  const r = def.reward || EMPTY;
  if (r.starseeds) grant('starseeds', r.starseeds, 'shrine');
  if (r.items) for (const e of r.items) grant(e[0], e[1] || 1, 'shrine');
  refreshChestLocks();
  questsDirty = true;
  emit('save:request', EMPTY);
}

// ---- time trial motes ----------------------------------------------------------
function placeMotes(s) {
  const def = s.def, n = def.motes | 0, R = def.radius || 24;
  if (!s.motes) {
    s.motes = [];
    for (let k = 0; k < n; k++) {
      const obj = makeProp('mote', null);
      obj.visible = false;
      root.add(obj);
      const it = { id: s.id + '_m' + k, kind: 'mote', x: 0, y: 0, z: 0, radius: 0, prompt: '', label: 'Ember Mote', enabled: false, auto: true, obj, ref: def, _m: null };
      G.interactables.push(it);
      s.motes.push({ obj, it, alive: false });
    }
  }
  // a loop of reachable spots around the altar; every third mote sits a small hop up
  const rng = makeRng(hashStr(def.id) + ((G.time.playSec | 0) % 7));
  const a0 = rng() * TAU;
  for (let k = 0; k < n; k++) {
    const mo = s.motes[k], a = a0 + (k / n) * TAU;
    let r = R * (0.5 + 0.38 * rng()), x = s.x, z = s.z, h = s.y;
    for (let tries = 0; tries < 12; tries++) {
      x = s.x + Math.sin(a) * r; z = s.z + Math.cos(a) * r; h = heightAt(x, z);
      if (h > 0.4 && Math.abs(h - s.y) < 5 && slopeAt(x, z) < 0.55) break;
      r = Math.max(5, r - R * 0.08);
    }
    const it = mo.it;
    it.x = x; it.z = z; it.y = h + (k % 3 === 2 ? 3.0 : 1.2);
    it.enabled = true;
    mo.alive = true;
    mo.obj.position.set(it.x, it.y, it.z);
    mo.obj.visible = true;
    try { mo.obj.userData.setState('idle'); } catch (err) { logErr('mote state', err); }
  }
}
function hideMotes(s) {
  if (!s.motes) return;
  for (const mo of s.motes) {
    mo.alive = false;
    mo.it.enabled = false;
    mo.obj.visible = false;
  }
}
function updateMotes(s, dt) {
  const p = G.player.pos, cy = p.y + 1.0, now = G.time.now;
  for (let k = 0; k < s.motes.length; k++) {
    const mo = s.motes[k];
    if (!mo.alive) continue;
    const it = mo.it;
    mo.obj.userData.tick(dt, now);
    if (dist3(p.x, cy, p.z, it.x, it.y, it.z) < 1.5) {
      mo.alive = false;
      it.enabled = false;
      mo.obj.visible = false;
      s.cur++;
      fxSpawn('pickup', { x: it.x, y: it.y, z: it.z, element: 'ember' });
      shrineProgress(s, s.cur, s.motes.length, false);
    }
  }
}

// ---- combat trial --------------------------------------------------------------
function spawnWave(s) {
  const def = s.def, wave = def.waves[s.wave] || [], en = G.sys.enemies;
  let total = 0, made = 0;
  for (const e of wave) total += e.count || 1;
  if (en && typeof en.spawnAt === 'function') {
    let k = 0;
    for (const e of wave) {
      for (let c = 0; c < (e.count || 1); c++, k++) {
        const a = (k / Math.max(1, total)) * TAU + s.wave * 0.9, r = 6.5 + (k % 2) * 1.8;
        try {
          const enemy = en.spawnAt(e.def, s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, def.level || 1, { group: 'trial', aggro: true });
          if (enemy) { s.enemies.push(enemy); made++; }
        } catch (err) { logErr('spawnAt ' + e.def, err); }
      }
    }
  }
  return made;
}
function despawnTrial(s) {
  const en = G.sys.enemies;
  for (const e of s.enemies) {
    if (!e || !e.alive || e.removed) continue;
    if (en && typeof en.despawn === 'function') { try { en.despawn(e); } catch (err) { logErr('despawn', err); } }
  }
  s.enemies.length = 0;
}
function updateTrial(s, dt) {
  const p = G.player.pos;
  if (distSq2(p.x, p.z, s.x, s.z) > 40 * 40) { failShrine(s, 'You left the shrine. The echoes fade.'); return; }
  if (s.waveT > 0) {
    s.waveT -= dt;
    if (s.waveT <= 0) {
      s.enemies.length = 0;
      if (spawnWave(s) === 0) failShrine(s, 'The shrine stays silent.');
    }
    return;
  }
  let alive = 0;
  for (let i = 0; i < s.enemies.length; i++) { const e = s.enemies[i]; if (e && e.alive && !e.removed) alive++; }
  if (alive > 0) return;
  s.wave++;
  shrineProgress(s, s.wave, s.def.waves.length, false);
  if (s.wave >= s.def.waves.length) solveShrine(s);
  else s.waveT = 1.6;
}

function updateShrines(dt) {
  for (let i = 0; i < shrines.length; i++) {
    const s = shrines[i];
    if (s.phase === 'solved') continue;
    if (s.type === 'sequence') {
      if (s.lockT > 0) { s.lockT -= dt; if (s.lockT <= 0) for (const p of s.parts) setState(p.mark, 'off'); }
      if (s.phase !== 'demo') continue;
      // play the order: each pillar lit for 0.6 s, 0.8 s apart
      const order = s.def.order, n = order.length;
      s.t += dt;
      const k = Math.floor((s.t - 0.5) / 0.8);
      if (k !== s.demoK) {
        if (s.demoK >= 0 && s.demoK < n) setState(s.parts[order[s.demoK]].mark, 'off');
        s.demoK = k;
        if (k >= 0 && k < n) { setState(s.parts[order[k]].mark, 'lit'); shrineProgress(s, k + 1, n, false); }
      } else if (k >= 0 && k < n && s.t - 0.5 - k * 0.8 > 0.6) setState(s.parts[order[k]].mark, 'off');
      if (k >= n) { s.phase = 'input'; s.demoK = -1; s.k = 0; }
      continue;
    }
    if (s.phase !== 'run') continue;
    s.timeLeft -= dt;
    if (s.type === 'timetrial') {
      updateMotes(s, dt);
      if (s.cur >= s.motes.length) { solveShrine(s); continue; }
    } else if (s.type === 'trial') {
      updateTrial(s, dt);
      if (s.phase !== 'run') continue;
    }
    if (s.timeLeft <= 0) {
      failShrine(s, s.type === 'element' ? 'The first light gutters out. All of them must burn together.'
        : s.type === 'timetrial' ? 'The embers scatter. Too slow!' : 'The echoes outlast you. Try again.');
      continue;
    }
    // countdown for the HUD: every second for the mote race and the final ten seconds, else every five
    s.tickT -= dt;
    if (s.tickT <= 0) {
      s.tickT += (s.type === 'timetrial' || s.timeLeft <= 10) ? 1 : 5;
      shrineProgress(s, s.type === 'element' ? s.lit : s.type === 'timetrial' ? s.cur : s.wave, shrineMax(s), true);
    }
  }
}
function failActiveChallenges(text) {
  for (const s of shrines) if (s.phase === 'run' && s.type !== 'element') failShrine(s, text);
}

// -----------------------------------------------------------------------------
// Loot pickups ('drop:spawn')
// -----------------------------------------------------------------------------
let pickupSeq = 0;
function spawnPickup(x, y, z, ref, count) {
  if (!(count > 0) || !ref) return;
  if (!root || pickups.length >= MAX_PICKUPS) { grant(ref, count, 'drop'); return; }
  const kind = refKind(ref);
  const info = kind === 'glint' || kind === 'starseeds' ? null : refInfo(ref);
  const color = PICKUP_COLORS[kind] || (info && info.color) || RARITY[1].color;
  const free = pickupFree[color];
  let pk = free && free.length ? free.pop() : null;
  if (!pk) {
    const obj = makeProp('pickup', { color });
    root.add(obj);
    pk = {
      obj, color, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, phase: 0, t: 0, life: 0, ref: '', count: 0,
      it: { id: '', kind: 'pickup', x: 0, y: 0, z: 0, radius: 0, prompt: '', label: '', enabled: false, auto: true, obj, ref: null, _m: null },
    };
  }
  const a = rand() * TAU, sp = rand.range(1.4, 3.4);
  pk.x = x; pk.y = y + 0.7; pk.z = z;
  pk.vx = Math.sin(a) * sp; pk.vz = Math.cos(a) * sp; pk.vy = rand.range(6, 9);
  pk.phase = 0; pk.t = 0; pk.life = 0; pk.ref = ref; pk.count = count;
  const it = pk.it;
  it.id = 'pk' + (++pickupSeq);
  it.label = kind === 'glint' ? 'Glint' : kind === 'starseeds' ? 'Starseeds' : info.name;
  it.ref = ref; it.enabled = true; it.x = pk.x; it.y = pk.y; it.z = pk.z;
  pk.obj.position.set(pk.x, pk.y, pk.z);
  pk.obj.visible = true;
  try { pk.obj.userData.setState('idle'); } catch (err) { logErr('pickup state', err); }
  G.interactables.push(it);
  pickups.push(pk);
}
/** Loot not yet picked up, as [ref, count] pairs: core.serialize() stores it so that no save can lose a drop. */
export function pendingLoot() { return pickups.map((pk) => [pk.ref, pk.count]); }
/** After loading: hand over what lay on the ground when the game was saved. */
function grantPendingLoot() {
  const list = G.quests.pendingLoot;
  delete G.quests.pendingLoot;
  if (!Array.isArray(list) || !list.length) return;
  for (const e of list) if (Array.isArray(e) && e[0] && e[1] > 0) grant(e[0], e[1], 'drop');
  toast(translate('story.gathered', 'The loot you left on the ground has been gathered for you.'), 'reward');
}
function onDrop(p) {
  if (!p) return;
  const x = p.x, y = p.y !== undefined ? p.y : heightAt(p.x, p.z), z = p.z;
  const glint = p.glint | 0;
  if (glint > 0) {
    const n = glint >= 40 ? 3 : glint >= 12 ? 2 : 1;
    let left = glint;
    for (let k = 0; k < n; k++) { const part = k === n - 1 ? left : Math.floor(glint / n); left -= part; spawnPickup(x, y, z, 'glint', part); }
  }
  if (p.starseeds > 0) spawnPickup(x, y, z, 'starseeds', p.starseeds | 0);
  // one orb for each piece while there is room, fewer and fuller orbs when there is not: never fewer pieces
  const items = p.items || []; let n = 0; for (const it of items) n += it.count || 1;
  const room = Math.max(items.length, Math.min(BURST_ORBS, MAX_PICKUPS - pickups.length)), per = Math.max(1, Math.ceil(n / Math.max(1, room)));
  for (const it of items) for (let left = it.count || 1; left > 0; left -= per) spawnPickup(x, y, z, it.ref, Math.min(per, left));
}
function collectPickup(i) {
  const pk = pickups[i], it = pk.it;
  pickups[i] = pickups[pickups.length - 1];
  pickups.pop();
  const list = G.interactables, j = list.indexOf(it);
  if (j >= 0) { list[j] = list[list.length - 1]; list.pop(); }
  it.enabled = false;
  pk.obj.visible = false;
  (pickupFree[pk.color] || (pickupFree[pk.color] = [])).push(pk);
  gathered.set(pk.ref, (gathered.get(pk.ref) || 0) + pk.count); gatheredAt = G.time.now;
  grant(pk.ref, pk.count, 'drop');
  emit('pickup:collected', { x: pk.x, y: pk.y, z: pk.z, glint: pk.ref === 'glint' ? pk.count : 0 });
  fxSpawn('pickup', { x: pk.x, y: pk.y, z: pk.z, color: pk.color });
}
/** Pop out, land, wait, then fly to the hero inside the magnet range. */
const gathered = new Map(); let gatheredAt = 0;
/** One short line for everything just picked up, rarest first, once the last piece has come in. */
function sayGathered() {
  if (!gathered.size || (G.time.now - gatheredAt < 0.8 && G.time.now >= gatheredAt)) return;
  const list = [...gathered].map(([ref, n]) => ({ n, info: refInfo(ref) })).filter((q) => q.info && !(q.info.kind === 'glint' && q.n < 5)).sort((a, b) => (b.info.rarity || 0) - (a.info.rarity || 0));
  gathered.clear(); if (!list.length) return;
  toast(list.slice(0, 5).map((q) => (q.n > 1 ? q.n + ' ' : '') + q.info.name).join(', ') + (list.length > 5 ? translate('story.more', ' and more') : ''), 'reward');
}
function updatePickups(dt) {
  sayGathered();
  if (!pickups.length) return;
  const p = G.player.pos, cy = p.y + 1.0, now = G.time.now;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    pk.life += dt;
    if (pk.phase === 0) {
      pk.vy -= 26 * dt;
      pk.x += pk.vx * dt; pk.y += pk.vy * dt; pk.z += pk.vz * dt;
      const g = Math.max(heightAt(pk.x, pk.z), 0) + 0.35;
      if (pk.y <= g && pk.vy < 0) {
        pk.y = g;
        if (pk.vy < -5) { pk.vy *= -0.35; pk.vx *= 0.5; pk.vz *= 0.5; }
        else { pk.phase = 1; pk.t = 0; }
      }
    } else if (pk.phase === 1) {
      pk.t += dt;
      const d = dist3(p.x, cy, p.z, pk.x, pk.y, pk.z);
      if (pk.t > 0.25 && d < C.MAGNET_RANGE) { pk.phase = 2; pk.t = 0; }
      else if (pk.life > 75 || d > 160) { collectPickup(i); continue; }     // never lose loot the hero walked away from
    } else {
      pk.t += dt;
      const dx = p.x - pk.x, dy = cy - pk.y, dz = p.z - pk.z, d = Math.hypot(dx, dy, dz);
      const step = (9 + 34 * pk.t) * dt;
      if (d <= Math.max(step, 0.7)) { collectPickup(i); continue; }
      const k = step / d;
      pk.x += dx * k; pk.y += dy * k; pk.z += dz * k;
    }
    const it = pk.it;
    it.x = pk.x; it.y = pk.y; it.z = pk.z;
    pk.obj.position.set(pk.x, pk.y, pk.z);
    pk.obj.userData.tick(dt, now);
  }
}

// -----------------------------------------------------------------------------
// Focus, areas
// -----------------------------------------------------------------------------
function rebuildNear() {
  near.length = 0;
  autos.length = 0;
  nearbyBench();
  const list = G.interactables, p = G.player.pos, r2 = NEAR_RADIUS * NEAR_RADIUS;
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (!it.enabled) continue;
    const dx = it.x - p.x, dz = it.z - p.z;
    if (dx * dx + dz * dz > r2) continue;
    if (!it.auto) near.push(it);
    else if (it.kind === 'shard') autos.push(it);
  }
}
/** G.focus = nearest enabled interactable in reach, preferring what the hero faces. */
function pickFocus() {
  let pocket=null, pocketScore=Infinity;
  const p = G.player.pos, yaw = G.player.yaw;
  const choices = G.focusChoices;
  choices.length = 0;
  G.numberedChoices.length = 0;
  const bench = benchPrompt();
  if (G.player.seat?.bench) { G.focus = bench; return; }
  let best = null, bs = 1e9;
  let speaker = null, speakerScore = Infinity;
  let aimedGuide = null, guideScore = Infinity;
  for (let i = 0; i < near.length + (bench ? 1 : 0); i++) {
    const it = i === near.length ? bench : near[i];
    if (!it.enabled || it.kind === 'mount') continue;
    const dx = it.x - p.x, dz = it.z - p.z, d = Math.hypot(dx, dz);
    if (d > C.INTERACT_RANGE + it.radius || Math.abs(it.y - p.y) > 3.6) continue;
    if(it.kind==='npc'&&it.ref?.def?.guideVisible?.()===false)continue;
    let score = Math.max(0, d - it.radius);
    if (d > 0.5) score += Math.abs(angleDelta(yaw, Math.atan2(dx, dz))) * 0.9;
    // Flowers at the player's feet can score zero. Use the camera so a
    // stationary player can switch between a guide and the plant by turning.
    if (G.sys.real && it.kind === 'npc' && d < 2.3 && Math.abs(it.y - p.y) < 1.3 &&
        (it.ref?.def?.routine?.pedestrian || it.ref?.def?.localGuide)) {
      const angle = Math.abs(angleDelta(G.cam.yaw, Math.atan2(dx, dz)));
      if (angle < .52 && d + angle < guideScore) {
        aimedGuide = it;
        guideScore = d + angle;
      }
    }
    // Artworks with a wide footprint follow the player at distance
    // zero. Allow a nearby visitor we're facing to win that tie, but
    // preserve normal focus for seats, lifts and unrelated actions.
    if (it.kind === 'npc' && d < 2.3 && Math.abs(it.y - p.y) < 1.3 &&
        (it.ref?.def.routine?.artVisitor || it.ref?.def.localGuide || it.ref?.def.routine) &&
        (d < .7 || Math.abs(angleDelta(yaw, Math.atan2(dx, dz))) < .97) && score < speakerScore) {
      speaker = it;
      speakerScore = score;
    }
    // The Campanile's broad recording zone follows the player at distance
    // zero. Keep Lucas selectable while facing him, and let turning away
    // immediately restore the landmark prompt.
    if (it.kind === 'npc' && it.ref?.def.lucasSeat && d < 3 &&
        (d < 0.5 || Math.abs(angleDelta(yaw, Math.atan2(dx, dz))) < 0.95)) score = -1;
    // Glade games and landmarks can own F while people are in reach.
    if(it.kind==='npc'&&it.ref?.def&&score<pocketScore){
      const action=pockets.offer(it.ref);
      if(action){pocket=action;pocketScore=score}
    }
    if (G.sys.real) choices.push(it);
    if (score < bs) { bs = score; best = it; }
  }
  if (best?.id === 'world_plant' && aimedGuide) best = aimedGuide;
  if (best?.kind === 'artwork' && speaker &&
      (speaker.ref.def.routine?.artVisitor || best.ref === 'berkeley-campanile')) best = speaker;
  // A tool the player deliberately equipped gets the primary action.
  // Keep other reachable objects available through the numbered prompts.
  if(G.sys.real?.activities?.busy){
    const tool=choices.find(item=>item.kind==='sport'&&/^(field_net|trail_race|pocket_roundnet|campfire_toast|pocket_bubbles|pip_fetch|wisp_trail_light|world_solo_dance|wind_weaver_reel|wind_weaver_loop|pocket_blocks_0)$/.test(item.id));
    if(tool)best=tool;
  }
  const ride = G.sys.mount?.ridePrompt();
  G.focus = best || ride || null;
  if (G.sys.real && best) {
    // Default first, then the saddle, then other actions in registration order.
    if (choices[0] !== best) {
      choices.splice(choices.indexOf(best), 1);
      choices.unshift(best);
    }
    if(pocket)choices.splice(1,0,pocket);
    // The first action keeps F. Number only later F actions before inserting the R saddle.
    for (let i = 1; i < choices.length && i <= 9; i++) G.numberedChoices.push(choices[i]);
    if (ride) choices.splice(1, 0, ride);
  } else if (best && (ride || pocket)) {
    // Clickable in Dream World without taking over the quick bar.
    choices.push(best);
    if(pocket)choices.push(pocket);
    if(ride)choices.splice(1,0,ride);
  }
}
function updateArea() {
  const p = G.player.pos, cur = G.env.area;
  let best = null, br = 1e9;
  for (let i = 0; i < AREAS.length; i++) {
    const a = AREAS[i], pad = a.id === cur ? 8 : 0, rr = a.r + pad;   // a little hysteresis at the rim
    if (a.r < br && distSq2(p.x, p.z, a.x, a.z) <= rr * rr) { best = a; br = a.r; }
  }
  const id = best ? best.id : null;
  if (id === cur) return;
  G.env.area = id;
  if (!best) return;
  const first = !G.world.areas[id];
  G.world.areas[id] = true;
  emit('area:entered', { id, name: best.name, subtitle: best.subtitle, first });
}

// -----------------------------------------------------------------------------
// Items: food, XP books, cooking
// -----------------------------------------------------------------------------
function heroName(id) { return HEROES[id] ? HEROES[id].name : id; }
function unlockedHero(id) { const h = id && G.party.heroes[id]; return h && h.unlocked ? h : null; }

/** Use a food / XP item on a hero (default: the active hero). */
export function useItem(itemId, heroId) {
  const def = ITEMS[itemId];
  if (!def) return fail('Unknown item.');
  if (def.type === 'potion') return G.sys.potions ? G.sys.potions.drink(itemId) : fail('Not right now.');   // src/potions/
  if (itemId === 'tree_seed') { const r = G.sys.wood ? G.sys.wood.plant() : null; return r && r.ok ? ok() : fail(r ? r.reason : 'Not right now.'); }   // src/wood/
  if (itemCount(itemId) < 1) return fail('You have none left.');
  if (G.mode === 'dead' || G.mode === 'title' || G.mode === 'boot') return fail('Not right now.');
  const party = G.party;
  let hid = unlockedHero(heroId) ? heroId : activeHeroId();
  // --- experience books
  if (def.xp) return fail('Heroes no longer learn from books. Old books were turned into forge materials.');   // GEAR.md
  const use = def.use;
  if (!use) return fail('That cannot be used.');
  const combat = G.sys.combat;
  if (!combat || typeof combat.heal !== 'function') return fail('Not right now.');
  const wholeParty = use.target === 'party';
  // --- work out what the item would actually do, and refuse when that is nothing
  let reviveId = null;
  if (use.revive) {
    if (unlockedHero(heroId) && party.heroes[heroId].hp <= 0) reviveId = heroId;
    else for (const id of party.members) if (party.heroes[id].hp <= 0) { reviveId = id; break; }
    if (!reviveId) return fail('Nobody has fallen.');
    hid = reviveId;
  }
  let canHeal = false;
  if (use.heal) {
    if (wholeParty) { for (const id of party.members) { const h = party.heroes[id]; if (h.hp > 0 && h.hp < heroStats(id).maxHp) canHeal = true; } }
    else { const h = party.heroes[hid]; canHeal = h.hp > 0 && h.hp < heroStats(hid).maxHp; }
    if (!canHeal && !use.buff && !use.revive) {
      if (!wholeParty && party.heroes[hid].hp <= 0) return fail(heroName(hid) + ' has fallen. Only a reviving dish will help.');
      return fail(wholeParty ? 'Everyone is already at full health.' : heroName(hid) + ' is already at full health.');
    }
  }
  if (!use.revive && !use.heal && !use.buff) return fail('That cannot be used.');
  if (!removeItem(itemId, 1)) return fail('You have none left.');
  try {
    if (reviveId && typeof combat.reviveHero === 'function') combat.reviveHero(reviveId, use.revive);
    if (use.heal && canHeal) combat.heal(wholeParty ? 'all' : hid, { frac: use.heal.frac || 0, flat: use.heal.flat || 0, source: 'food' });
    if (use.buff) addBuff({ id: use.buff.id, name: use.buff.name, stats: use.buff.stats, dur: use.buff.dur, icon: def.icon });
  } catch (err) { logErr('useItem ' + itemId, err); }
  emit('item:used', { id: itemId, heroId: hid });
  return ok();
}

/** Cook a known recipe `count` times. */
export function cook(recipeId, count) {
  const r = RECIPES[recipeId];
  if (!r) return fail('Unknown recipe.');
  if (!recipeKnown(recipeId)) return fail('You have not learned that recipe yet.');
  count = Math.max(1, (count | 0) || 1);
  if (!hasItems(r.ingredients, count)) return fail('Missing ingredients.');
  for (const ing of r.ingredients) removeItem(ing[0], ing[1] * count);
  const made = r.result[1] * count;
  grant(r.result[0], made, 'cook');
  G.stats.cooked += count;
  emit('cook:done', { recipe: recipeId, count });
  setTimedState(serviceMarks.cookpot, 'cooking', 2.5, 'idle');
  notify('cook', { recipe: recipeId }, count);
  flushQuests();
  return { ok: true, item: r.result[0], made };
}

// -----------------------------------------------------------------------------
// Shops
// -----------------------------------------------------------------------------
function ensureShopDay() {
  const w = G.world;
  if (w.shopDay !== G.time.day || !w.shop || typeof w.shop !== 'object') { w.shop = {}; w.shopDay = G.time.day; }
}
function shopLeft(shop, index) {
  const e = shop.stock[index];
  if (!e) return 0;
  if (refKind(e.item) === 'recipe' && recipeKnown(refId(e.item))) return 0;
  const st = G.world.shop[shop.id];
  const left = st && st[index] !== undefined ? st[index] : e.stock;
  return Math.max(0, left | 0);
}
/** Today's stock of a shop: [{ index, item (ref), price, left, info }]. */
export function shopStock(shopId) {
  const shop = SHOPS[shopId];
  if (!shop) return [];
  ensureShopDay();
  const out = [];
  for (let i = 0; i < shop.stock.length; i++) {
    const e = shop.stock[i];
    out.push({ index: i, item: e.item, price: e.price, left: shopLeft(shop, i), info: refInfo(e.item) });
  }
  return out;
}
/** Buy `count` of a stock entry. Recipes are learned on purchase. */
export function buy(shopId, index, count) {
  const shop = SHOPS[shopId];
  if (!shop) return fail('That shop is closed.');
  index |= 0;
  const e = shop.stock[index];
  if (!e) return fail('That is not for sale.');
  count = Math.max(1, (count | 0) || 1);
  ensureShopDay();
  const left = shopLeft(shop, index);
  if (left <= 0) return fail(refKind(e.item) === 'recipe' ? 'You already know that recipe.' : 'Sold out. Come back tomorrow.');
  if (count > left) return fail('Only ' + left + ' left today.');
  const cost = e.price * count;
  if (!spend('glint', cost)) return fail('Not enough Glint.');
  const st = G.world.shop[shopId] || (G.world.shop[shopId] = {});
  st[index] = left - count;
  grant(e.item, count, 'shop');
  emit('shop:bought', { shop: shopId, ref: e.item, count });
  flushQuests();
  return { ok: true, cost };
}
/** Sell items (ref + count) or one weapon / relic instance (uid). */
export function sell(ref, count, uid) {
  if (uid) {
    let inst = weaponByUid(uid), list = G.inv.weapons, def = inst ? WEAPONS[inst.id] : null;
    if (!inst) { inst = relicByUid(uid); list = G.inv.relics; def = inst ? RELICS[inst.id] : null; }
    if (!inst || !def) return fail('That is not in your pack.');
    const owner = equippedBy(uid);
    if (owner) return fail(heroName(owner) + ' is using that. Unequip it first.');
    const value = def.rarity * def.rarity * 60;
    const i = list.indexOf(inst);
    if (i >= 0) list.splice(i, 1);
    grant('glint', value, 'sell');
    return { ok: true, glint: value };
  }
  if (!ref || refKind(ref) !== 'item') return fail('That cannot be sold.');
  const def = ITEMS[ref];
  if (!def) return fail('That cannot be sold.');
  if (def.type === 'key') return fail('Key items cannot be sold.');
  count = Math.max(1, (count | 0) || 1);
  if (itemCount(ref) < count) return fail('You do not have that many.');
  const each = def.sell !== undefined ? def.sell : Math.floor((def.price || 0) * 0.3);
  if (!(each > 0)) return fail('Nobody will buy that.');
  if (!removeItem(ref, count)) return fail('You do not have that many.');
  const value = each * count;
  grant('glint', value, 'sell');
  flushQuests();
  return { ok: true, glint: value };
}

// -----------------------------------------------------------------------------
// Equipment and upgrades
// -----------------------------------------------------------------------------
function clampHp(heroId) {
  const h = G.party.heroes[heroId];
  if (!h) return;
  const max = heroStats(heroId).maxHp;
  if (h.hp > max) h.hp = max;       // max HP may shrink when gear with HP% comes off
}
/** Equip a weapon: any hero, any type (src/worlds/dwamptopia/equipment/arms.js). A weapon held by someone else is swapped. Not in the middle of a swing. */
export function equipWeapon(heroId, uid) {
  const h = G.party.heroes[heroId], inst = weaponByUid(uid);
  if (!h || !HEROES[heroId]) return fail('Unknown hero.');
  if (!inst) return fail('That weapon is not in your pack.');
  if (h.weapon === uid) return ok();
  // The opening picker equips the initial choice before play starts.
  if (G.mode !== 'title' && G.mode !== 'boot') {
    const lock = loadoutLock();
    if (lock) return fail(lock);
  }
  const prevOwner = equippedBy(uid), old = h.weapon;
  if (prevOwner && prevOwner !== heroId) {
    if (!weaponByUid(old)) return fail(heroName(prevOwner) + ' needs that weapon.');
    G.party.heroes[prevOwner].weapon = old;
  }
  h.weapon = uid;
  clampHp(heroId);
  emit('equip:changed', { heroId, weapon: true });
  if (prevOwner && prevOwner !== heroId) { clampHp(prevOwner); emit('equip:changed', { heroId: prevOwner, weapon: true }); }
  return ok();
}
/** Equip a relic into 'charm' or 'sigil' (uid null = unequip). A relic worn by someone else is swapped. */
export function equipRelic(heroId, slot, uid) {
  const h = G.party.heroes[heroId];
  if (!h) return fail('Unknown hero.');
  if (slot !== 'charm' && slot !== 'sigil') return fail('Unknown relic slot.');
  const old = h.relics[slot] || null;
  if (!uid) {
    if (!old) return ok();
    h.relics[slot] = null;
    clampHp(heroId);
    emit('equip:changed', { heroId });
    return ok();
  }
  const inst = relicByUid(uid);
  if (!inst) return fail('That relic is not in your pack.');
  if (RELICS[inst.id].slot !== slot) return fail('That relic belongs in the ' + RELICS[inst.id].slot + ' slot.');
  if (old === uid) return ok();
  const prevOwner = equippedBy(uid);
  if (prevOwner && prevOwner !== heroId) G.party.heroes[prevOwner].relics[slot] = old;
  h.relics[slot] = uid;
  clampHp(heroId);
  emit('equip:changed', { heroId });
  if (prevOwner && prevOwner !== heroId) { clampHp(prevOwner); emit('equip:changed', { heroId: prevOwner }); }
  return ok();
}

const copyItems = (items) => items.map((e) => [e[0], e[1]]);
const MAXED = () => ({ glint: 0, items: [], maxed: true });
function payCost(cost) {
  if (cost.maxed) return 'Already at the highest level.';
  if ((G.inv.glint || 0) < cost.glint) return 'Not enough Glint.';
  if (!hasItems(cost.items, 1)) return 'Missing materials.';
  if (!spend('glint', cost.glint)) return 'Not enough Glint.';
  for (const e of cost.items) removeItem(e[0], e[1]);
  return null;
}
/** Cost of the next weapon level: { glint, items:[[id,n]], maxed }. */
export function weaponUpgradeCost(uid) {
  const inst = weaponByUid(uid);
  if (!inst || inst.level >= LEVELS.maxWeapon) return MAXED();
  const tiers = WEAPON_UPGRADE.tiers;
  let tier = tiers[tiers.length - 1];
  for (const t of tiers) if (t.upTo >= inst.level) { tier = t; break; }
  return { glint: WEAPON_UPGRADE.glintPerLevel * inst.level, items: copyItems(tier.items), maxed: false };
}
// GEAR.md: gear is as strong as it was made. Honing, polishing and studying are gone; stronger pieces are forged.
const NO_HONE = 'A piece is as strong as it was made. Forge a stronger one instead.';
export function upgradeWeapon(uid) {
  return fail(NO_HONE);
  const inst = weaponByUid(uid);
  if (!inst) return fail('That weapon is not in your pack.');
  const err = payCost(weaponUpgradeCost(uid));
  if (err) return fail(err);
  inst.level++;
  emit('upgrade:done', { kind: 'weapon', id: inst.id, level: inst.level });
  emit('inv:changed', { id: inst.id });
  const owner = equippedBy(uid);
  if (owner) emit('equip:changed', { heroId: owner });
  setTimedState(serviceMarks.anvil, 'strike', 1.8, 'idle');
  notify('upgradeWeapon', null, 1);
  flushQuests();
  return { ok: true, level: inst.level };
}
/** Cost of the next relic level: { glint, items:[[id,n]], maxed }. */
export function relicUpgradeCost(uid) {
  const inst = relicByUid(uid);
  if (!inst || inst.level >= LEVELS.maxRelic) return MAXED();
  const L = inst.level;
  return { glint: RELIC_UPGRADE.glintPerLevel * L, items: RELIC_UPGRADE.items.map((e) => [e[0], Math.ceil((e[1] * L) / 2)]), maxed: false };
}
export function upgradeRelic(uid) {
  return fail(NO_HONE);
  const inst = relicByUid(uid);
  if (!inst) return fail('That relic is not in your pack.');
  const err = payCost(relicUpgradeCost(uid));
  if (err) return fail(err);
  inst.level++;
  emit('upgrade:done', { kind: 'relic', id: inst.id, level: inst.level });
  emit('inv:changed', { id: inst.id });
  const owner = equippedBy(uid);
  if (owner) emit('equip:changed', { heroId: owner });
  setTimedState(serviceMarks.anvil, 'strike', 1.8, 'idle');
  flushQuests();
  return { ok: true, level: inst.level };
}
/** Cost of the next skill ('skill') or ultimate ('ult') rank of a hero. */
export function skillUpgradeCost(heroId, which) {
  const h = G.party.heroes[heroId];
  if (!h) return MAXED();
  const cur = (which === 'ult' ? h.ultLv : h.skillLv) | 0 || 1;
  const step = SKILL_UPGRADE[cur - 1];
  if (cur >= LEVELS.maxSkill || !step) return MAXED();
  return { glint: step.glint, items: copyItems(step.items), maxed: false };
}
export function upgradeSkill(heroId, which) {
  return fail('Skills grow with the weapon a hero carries, not with study.');
  const h = G.party.heroes[heroId];
  if (!h || !h.unlocked) return fail('That hero has not joined yet.');
  const kind = which === 'ult' ? 'ult' : 'skill';
  const err = payCost(skillUpgradeCost(heroId, kind));
  if (err) return fail(err);
  const level = kind === 'ult' ? ++h.ultLv : ++h.skillLv;
  emit('upgrade:done', { kind, id: heroId, level });
  flushQuests();
  return { ok: true, level };
}

// -----------------------------------------------------------------------------
// Lifecycle
// -----------------------------------------------------------------------------
function teardown() {
  pockets.reset();
  walkers?.dispose(); walkers=null;
  paused = null;
  for (const m of marks) if (m.obstacle) removeObstacle(m.obstacle);
  for (const h of gateObstacles) removeObstacle(h);
  gateObstacles.length = 0;
  for (const npc of G.npcs) {
    if (npc?._obs) removeObstacle(npc._obs);
    npc?.humanoid?.releaseVillager?.();
  }
  for (const m of marks) if (m.obj && !m.obj.parent) { try { disposeTree(m.obj); } catch (err) { logErr('dispose mark', err); } }
  if (root) {
    try { disposeTree(root); } catch (err) { logErr('dispose', err); }
    if (root.parent && typeof root.parent.remove === 'function') root.parent.remove(root);
    root = null;
  }
  marks.length = 0; visMarks.length = 0; near.length = 0; autos.length = 0; depleted.length = 0;
  lockedChests.length = 0; questObjMarks.length = 0; timedStates.length = 0; shrines.length = 0; pickups.length = 0;
  for (const k in serviceMarks) delete serviceMarks[k];
  for (const k in pickupFree) delete pickupFree[k];
  activeShrine = null; gateMark = null; petMark = null; scanCursor = 0;
  G.npcs.length = 0;
  G.interactables.length = 0;
  G.strikeTargets.length = 0;
  G.focus = null;
  abortDialogue();
}
/** 'game:start': throw away every live entity and rebuild from G (new game or loaded save). */
function rebuild() {
  teardown();
  if (!scene) scene = G.three.scene;
  if (!scene) return;
  root = new THREE.Object3D();
  root.name = 'quests';
  scene.add(root);

  buildWaypoints();
  buildChests();
  buildShards();
  buildShrines();
  buildGather();
  buildServices();
  buildQuestObjects();
  buildNpcs();
  G.sys.real?.seatLucas?.();

  // persistent-state hygiene (old or partial saves)
  const qs = G.quests;
  for (const id in qs.active) {
    const q = QUESTS[id], a = qs.active[id];
    if (!q || !a) { delete qs.active[id]; continue; }
    a.step = clamp(a.step | 0, 0, q.steps.length - 1);
    if (!Array.isArray(a.prog)) a.prog = zeros(q.steps[a.step].objectives.length);
  }
  if (!Array.isArray(qs.pendingSay)) qs.pendingSay = [];
  for (const id of qs.pendingSay) if (DIALOGUES[id]) sayQueue.push({ id, npcId: null, t: 1.2 });   // interrupted by a reload
  if (!Array.isArray(G.commissions.list)) G.commissions.list = [];
  ensureShopDay();
  if (G.commissions.day !== G.time.day) rollCommissions(G.time.day);
  else replaceImpossibleRounds();

  // quests: autoStart on a fresh game, and never leave the main chain without its next link
  for (const id of QUEST_ORDER) if (QUESTS[id].autoStart && !qs.done[id] && !qs.active[id]) startQuest(id);
  for (const id of QUEST_ORDER) { const nx = QUESTS[id].next; if (qs.done[id] && nx && !qs.done[nx] && !qs.active[nx]) startQuest(nx); }
  if (!qs.tracked || !qs.active[qs.tracked]) qs.tracked = pickTracked();

  grantPendingLoot();
  G.env.area = null;
  tNear = tQuest = tCond = tArea = tSlow = 0;
  evalAllQuests();
  refreshConditional();
  scanMarks(marks.length, 9999);       // everything in view exists on the first frame
  burstScan = 2;
}
function onNewDay(p) {
  const day = (p && p.day) || G.time.day;
  G.world.shop = {};
  G.world.shopDay = day;
  rollCommissions(day);
  questsDirty = condDirty = true;
  if (G.mode === 'play' || G.mode === 'dialogue') toast(translate('story.newDay', 'A new day. Shops have restocked and fresh rounds are posted.'), 'info');
}

export function init(ctx) {
  if (inited) return;
  inited = true;
  scene = (ctx && ctx.scene) || G.three.scene || null;
  on('game:start', () => { try { rebuild(); } catch (err) { console.error('[quests] rebuild failed:', err); } });
  on('env:newDay', onNewDay);
  on('drop:spawn', onDrop);
  on('enemy:killed', (p) => { if (p) notify('kill', p, 1); });
  on('camp:cleared', () => { notify('clearCamps', null, 1); if (root) refreshChestLocks(); });
  on('boss:defeated', (p) => { if (p) notify('boss', p, 1); condDirty = true; });
  on('gear:forged', () => notify('upgradeWeapon', null, 1));   // GEAR.md: forging replaces weapon levels
  on('hunt:gear', (p) => { if (p && p.what === 'forge') notify('upgradeWeapon', null, 1); });
  on('inv:changed', () => { questsDirty = true; });
  on('item:gained', onItemGained);
  on('hero:unlocked', () => { condDirty = true; });
  on('party:wiped', () => { onWipeWhileTalking(); failActiveChallenges('The dwamps went dark. The shrine falls quiet.'); });
  on('player:teleport', () => {
    failActiveChallenges('You left the shrine. The echoes fade.');
    burstScan = 4; tNear = 0; tArea = 0;
  });
  on('mode:changed', (p) => {
    if (!p) return;
    if (p.mode === 'title' || p.mode === 'boot') abortDialogue();
    if (p.mode !== 'play') G.focus = null;
  });
}

/** Only the people, while a menu is open and the world goes on behind it. */
export function people(dt) { if (root) updateNpcs(dt); }
export function update(dt) {
  const choice = G.pendingChoice;
  G.pendingChoice = null;
  if (!root) return;
  const mode = G.mode;
  if (mode !== 'play' && mode !== 'dialogue') return;
  const now = G.time.now;

  try { updateDialogue(dt); } catch (err) { logErr('dialogue', err); }

  // landmark props: a slice of the visibility scan per frame, tick what is shown
  try {
    if (burstScan > 0) { burstScan--; scanMarks(marks.length, 16); } else scanMarks(48, 2);
    for (let i = 0; i < visMarks.length; i++) {
      const obj = visMarks[i].obj;
      try { obj.userData.tick(dt, now); } catch (err) { obj.userData.tick = NOOP; logErr('prop tick ' + visMarks[i].kind, err); }
    }
    for (let i = timedStates.length - 1; i >= 0; i--) {
      const ts = timedStates[i];
      ts.t -= dt;
      if (ts.t <= 0) { setState(ts.m, ts.back); timedStates[i] = timedStates[timedStates.length - 1]; timedStates.pop(); }
    }
  } catch (err) { logErr('landmarks', err); }

  try { pockets.tick(dt); updateNpcs(dt); } catch (err) { logErr('npcs', err); }
  try { updatePickups(dt); } catch (err) { logErr('pickups', err); }

  if (G.mode !== 'play') { G.focus = null; return; }

  try { updateShrines(dt); } catch (err) { logErr('shrines', err); }

  try {
    tSlow -= dt;
    if (tSlow <= 0) { tSlow = 1; if (depleted.length) updateRegrow(); condDirty = true; }
    tQuest -= dt;
    if (questsDirty || tQuest <= 0) { tQuest = 0.4; evalAllQuests(); }
    if (condDirty) refreshConditional();
    else if (markersDirty) refreshMarkers();
    tArea -= dt;
    if (tArea <= 0) { tArea = 0.5; updateArea(); }
  } catch (err) { logErr('quests', err); }

  try {
    tNear -= dt;
    if (tNear <= 0) { tNear = 0.2; rebuildNear(); }
    updateAutos();
    if(G.sys.matchAction||pockets.tackling){
      G.focus=null;G.focusChoices.length=G.numberedChoices.length=0;return;
    }
    pickFocus();
    // only a press that began in play mode interacts (the press that closes a dialogue must not reopen it)
    if (mode === 'play' && G.mode === 'play') {
      if (choice) {
        // Ignore a target that left reach or changed its action since the press.
        const { item, prompt, label } = choice;
        if (!G.uiHold && G.focusChoices.includes(item) && item.prompt === prompt && item.label === label) {
          G.focus = item;
          interact();
        }
      } else if (G.intent.interact) interact();
    }
  } catch (err) { logErr('focus', err); }
}
