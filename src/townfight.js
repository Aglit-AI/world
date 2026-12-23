// Townsfolk under attack, and townsfolk who get hit by the player.
//
// When monsters come close to someone in the village, the people who can fight step out and use what they
// carry: the Warden captain her halberd, the smith his hammer, the cook her broom, the hermit her herb jars,
// and heroes who have not joined yet their own tools. Everyone else runs behind a fighter, or indoors when no
// fighter is near. Children and timid people never fight. Nobody dies: someone who takes too much sits down
// exhausted. The player can help them up once it is safe; otherwise they get up by themselves once it is calm,
// then walk back to their post.
//
// If the player swings at a villager: a warning, a sterner line, then a defender shoves the player away while a
// timid person or a child runs off. A defender who keeps getting hit answers with a few light blows (never
// enough to knock the hero out). After a while everyone calms down and forgets it. Prices, quests and dialogue
// are never touched. NPC strength is fixed (no levels, no XP: see CONTRACT.md, NO LEVELS).
//
// Other teams can make any NPC a defender by giving its def a `fighter` entry shaped like the ones in TOOLS
// (for example companions in the player's own world). Heroes standing in the world (def.hero) fight by default,
// and `timid: true` keeps anyone out. The player's own companion slime (pet/index.js companion()) defends itself
// without any setting: when a monster comes within reach it puffs up, hops and bumps it for a small fixed amount.
// It is never hurt (enemies do not aim at it) and is left alone while carried or hidden.
//
// Cost when no villager is near the player: one 12-entry distance check per second. Near the village: an enemy
// scan every 0.25 s. Switched off in shared rooms; the room needs are written in TEAMS.md (Together).
//
// Hooks: enemies.update() calls update(dt, shared); enemies.strikeHero() calls struck(e, shape, dmg, heavy).

import { G, on, angleDelta, yawTo, heightAt, inArc, inLine, activeHeroId } from './core.js';
import { VILLAGE } from './data.js';
import * as barks from './barks.js';
import { companion } from './pet/index.js';

// Fixed strength. atk: damage per blow; cd: seconds between blows; reach: extra reach of the tool;
// range: throws from this far instead of closing in; cap: how much they take before sitting down exhausted.
const TOOLS = {
  ilse:    { tool: 'halberd', atk: 15, cd: 1.3, reach: 1.0, cap: 80, anims: ['n2', 'n3'],
    line: 'Wardens, to me! Keep behind the lantern line!', provoke: 'Lower that weapon. Now.' },
  brannoc: { tool: 'hammer', atk: 20, cd: 1.7, reach: 0.2, cap: 85, anims: ['n3', 'n1'],
    line: 'Off my street! I have a hammer and a temper.', provoke: 'I shoe horses that kick harder than you.' },
  pella:   { tool: 'broom', atk: 7, cd: 0.8, reach: 0.6, cap: 45, anims: ['n1', 'n2'],
    line: 'Out! Out of my kitchen yard, the lot of you!', provoke: 'Not in front of my inn, you do not.' },
  hesper:  { tool: 'herb jar', atk: 9, cd: 1.5, reach: 0, range: 7, cap: 50, anims: ['n1'],
    line: 'Here, have some nettle-pepper. Mind your eyes.', provoke: 'I have a jar for rude guests too.' },
};
const HERO_TOOLS = {
  niv:   { tool: 'surveying pole', atk: 13, cd: 1.1, reach: 0.9, cap: 70, anims: ['n1', 'n2'], line: 'Stay behind me, I have the measure of this one.' },
  tock:  { tool: 'spark wrench', atk: 16, cd: 1.3, reach: 0.3, cap: 75, anims: ['n2', 'n3'], line: 'Right. Time to tighten some loose bolts.' },
  maren: { tool: 'thorn staff', atk: 14, cd: 1.2, reach: 0.8, cap: 75, anims: ['n1', 'n3'], line: 'The hedge keeps out worse than you.' },
};
const HERO_DEFAULT = { tool: 'blade', atk: 14, cd: 1.2, reach: 0.4, cap: 70, anims: ['n1', 'n2'], line: 'Stay back, I have this one.' };
const NEVER_FIGHT = new Set(['juno', 'elder_wick', 'fenwick', 'orrin', 'brindle']);

const VILLAGE_CHECK = 1.0;  // seconds between "is any villager near the player" checks
const SCAN = 0.25;          // seconds between enemy scans while near villagers
const NEAR_PLAYER = 40;     // nothing happens unless villagers and threats are this close to the player
const FIGHT_R = 16;         // fighters engage threats this close to their post
const LEASH = 18;           // and never chase farther from the post than this
const FLEE_R = 13;          // non-fighters run when a threat is this close to them
const COVER_R = 20;         // a fighter this close counts as cover; otherwise they head indoors
const DOOR_R = 32;          // houses farther than this from the post are not an option
const RUN = 4.2, WALK = 2.4;
const CALM_NEEDED = 6;      // seconds without a threat before tired, hidden or fled people head home
const GROUND_SEAT = 0.1;    // hip height for sitting on the ground (player.js poseSit reads humanoid.seatH)
const SIT_MIN = 12;         // exhausted people sit at least this long unless the player helps them up
const ANNOY = 9;            // seconds a hit villager stays cross; then the count is forgotten
const MAX_BLOWS = 3;        // light blows a provoked defender gives before only scolding
const BLOW_LEAD = 0.45;     // seconds from a villager drawing back to the blow landing: time to parry or dodge (src/timing)
const BLOW_REACH = 2.6;     // a player who stepped farther away than this when it lands is not touched
const PET = { atk: 5, cd: 1.8, see: 4.5, reach: 1.8, lunge: 2.5 };  // the companion slime: fixed, small, a bump every 1.8 s

const HIT_LINES = [
  ['Hey! Watch where you swing that.', 'Oi! That hurt.', 'Careful with that!'],
  ['I said stop it.', 'Do that again and see what happens.', 'Enough!'],
];
const SHOVE_LINES = ['Right, that is it. Off with you.', 'Go cool your head somewhere else.', 'Hands to yourself!'];
const BLOW_LINES = ['You asked for that.', 'Had enough yet?', 'There. Now stop.'];
const SCOLD_LINES = ['I am not wasting more effort on you.', 'Go on, get it out of your system.', 'Are you quite finished?'];
const TIMID_RUN = ['I am going inside until you calm down!', 'Leave me alone!', 'Help! Wardens!'];
const CHILD_RUN = ['Hey! I am telling the captain!', 'Ow! Mean!'];
const SIT_LINES = ['I need... a moment.', 'Just... catching my breath.', 'Still standing. Mostly.'];
const HELP_LINES = ['Thank you. I owe you one.', 'Up we go. Thanks, friend.', 'Kind of you. I am all right now.'];
const HELP_WAIT = ['Not yet, they are still about!', 'Deal with them first!'];
const FLEE_LINES = ['Monsters! Get inside!', 'Run, run!', 'Behind the Wardens!'];
const HIDE_LINES = ['Doors shut! Everybody in!', 'I am not staying out here!'];
const CALM_LINES = ['Fine. Just do not do it again.', 'Hmph. We are done here.'];

let on_ = false, shared = false, wasShared = false;
let villT = 0, villageNear = false, scanT = 0, now = 0, busy = 0, annoyedN = 0;
let petT = 0, petBumps = 0;
const recs = new Map();                       // npc id -> record (made lazily)
const threats = [];                           // dangerous enemies near the player (refreshed each scan)
const blows = [];                             // villager blows on their way to the player: { src, t, dirX, dirZ, speed, hurt, cueId }
const _bs = { type: 'circle', x: 0, z: 0, radius: 0.5 };
const _rc = { x: 0, z: 0, hit: false };
let doors = null;                             // village doors [{x, z}], made on first use

const pick = (a) => a[(Math.random() * a.length) | 0];
const live = () => { if (shared) return true; const n = G.sys && G.sys.net; return !!(n && n.live); };
function isChild(npc) { const d = npc.def || {}; return npc.id === 'juno' || !!d.child || d.age < 14; }

function roleOf(npc) {
  const def = npc.def || {};
  if (NEVER_FIGHT.has(npc.id) || isChild(npc) || def.timid) return null;
  if (def.fighter && typeof def.fighter === 'object') return { ...HERO_DEFAULT, ...def.fighter };
  if (TOOLS[npc.id]) return TOOLS[npc.id];
  if (def.hero) return HERO_TOOLS[def.hero] || HERO_DEFAULT;
  return null;
}

function rec(npc) {
  let r = recs.get(npc.id);
  if (!r) {
    r = { npc, role: roleOf(npc), state: 'post', x: npc.x, z: npc.z, yaw: npc.yaw, postX: npc.x, postZ: npc.z, postYaw: npc.yaw,
      tired: 0, calm: 0, sitT: 0, blowT: 0, target: null, anim: '', orig: null, hadOwn: false, inside: false,
      hitN: 0, hitT: -99, annoyT: 0, blows: 0, runTo: null, door: null, help: null };
    recs.set(npc.id, r);
  }
  return r;
}

function say(npc, text, mood) {
  if (!text) return;
  npc.bark = { text, t: 3.2 };
  npc._barkCd = Math.max(npc._barkCd || 0, 7);       // keep the idle chatter from talking over it
  try { barks.bark(npc.id, mood || 'alarm', { x: npc.x, z: npc.z }); } catch (_) { /* voice is optional */ }
}

function anim(r, name, opts) {
  const npc = r.npc, h = npc.humanoid;
  if (!h) return;
  if (r.anim === name && npc._anim === name && !(opts && opts.restart)) return;
  r.anim = name; npc._anim = name;
  h.seatH = name === 'sit' ? GROUND_SEAT : null;          // exhausted people sit on the ground, not on an invisible chair
  try { h.setAnim(name, opts); } catch (_) { /* unknown names fall back inside */ }
}
function face(npc, mood) { try { if (npc.humanoid) npc.humanoid.setFace(mood); } catch (_) { /* optional */ } }

// --- leaving / returning to the post ------------------------------------------------------------------

function leavePost(r) {
  if (r.state !== 'post') return;
  const npc = r.npc, h = npc.humanoid;
  r.postX = npc.x; r.postZ = npc.z;
  r.postYaw = npc.def && Number.isFinite(npc.def.yaw) ? npc.def.yaw : npc.yaw;
  r.x = npc.x; r.z = npc.z; r.yaw = npc.yaw;
  if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* stale */ } npc._obs = 0; }
  if (npc._it) npc._it.enabled = false;                 // no talking or shopping while they are out
  r.hadOwn = Object.prototype.hasOwnProperty.call(h, 'update');
  const orig = r.orig = h.update;
  h.update = function (dt, s) {                         // quests calls this after setting its own yaw
    const out = orig.call(this, dt, s);
    npc.yaw = r.yaw; h.root.rotation.y = r.yaw;
    h.root.position.set(r.x, npc.y, r.z);
    if (r.inside) h.root.visible = false;
    return out;
  };
  r.state = 'out';
  busy++;
}

function backAtPost(r) {
  const npc = r.npc, h = npc.humanoid;
  if (h) h.seatH = null;
  if (h && r.orig) { if (r.hadOwn) h.update = r.orig; else delete h.update; }
  r.orig = null;
  if (r.inside && h) h.root.visible = !!npc.visible;
  r.inside = false;
  dropHelp(r);
  npc.x = r.postX; npc.z = r.postZ; npc.yaw = r.postYaw;
  npc.y = heightAt(npc.x, npc.z);
  r.x = npc.x; r.z = npc.z; r.yaw = npc.yaw;
  if (h) { h.root.position.set(npc.x, npc.y, npc.z); h.root.rotation.y = npc.yaw; }
  if (npc._it) { npc._it.x = npc.x; npc._it.y = npc.y; npc._it.z = npc.z; npc._it.enabled = !!npc.visible; }
  if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* stale */ } npc._obs = 0; }
  if (npc.visible) { try { npc._obs = G.sys.world.addObstacle({ x: npc.x, z: npc.z, r: 0.4 }); } catch (_) { /* ok */ } }
  r.state = 'post'; r.target = null; r.tired = 0; r.runTo = null; r.door = null;
  anim(r, 'idle', { restart: true }); face(npc, r.annoyT > 0 ? 'angry' : 'neutral');
  busy = Math.max(0, busy - 1);
}

function syncPos(r) {
  const npc = r.npc;
  npc.x = r.x; npc.z = r.z; npc.y = heightAt(r.x, r.z);
  if (npc._it) { npc._it.x = r.x; npc._it.y = npc.y; npc._it.z = r.z; }
  if (r.help) { r.help.x = r.x; r.help.y = npc.y; r.help.z = r.z; }
}
function turnTo(r, yaw, dt, rate) { r.yaw += angleDelta(r.yaw, yaw) * Math.min(1, dt * rate); }
/** Step toward (tx, tz), stopping `stopAt` short. Returns true once there. */
function moveTo(r, tx, tz, speed, dt, stopAt) {
  const dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
  if (d <= stopAt + 0.05) return true;
  const step = Math.min(d - stopAt, speed * dt);
  let nx = r.x + dx / d * step, nz = r.z + dz / d * step;
  try { const o = G.sys.world.resolveCircle(nx, nz, 0.35, _rc); nx = o.x; nz = o.z; } catch (_) { /* no collision */ }
  r.x = nx; r.z = nz;
  turnTo(r, Math.atan2(dx, dz), dt, 10);
  syncPos(r);
  return false;
}

// --- shelter ---------------------------------------------------------------------------------------------

function villageDoors() {
  if (doors) return doors;
  doors = [];
  const list = (VILLAGE && VILLAGE.buildings) || [];
  for (const b of list) {
    if (!['house', 'inn', 'hall', 'smithy'].includes(b.kind)) continue;
    const out = (b.d - 1) / 2 + 1.0;                    // the step in front of the door
    doors.push({ x: b.x + Math.sin(b.yaw || 0) * out, z: b.z + Math.cos(b.yaw || 0) * out });
  }
  return doors;
}
function nearestDoor(r, threat) {
  let best = null, bs = 1e9;
  for (const d of villageDoors()) {
    const fromPost = Math.hypot(d.x - r.postX, d.z - r.postZ);
    if (fromPost > DOOR_R) continue;
    const me = Math.hypot(d.x - r.x, d.z - r.z), them = threat ? Math.hypot(d.x - threat.x, d.z - threat.z) : 99;
    if (them < 4) continue;                              // not into the monster's arms
    const score = me - Math.min(them, 12) * 0.5;
    if (score < bs) { bs = score; best = d; }
  }
  return best;
}
function goInside(r) {
  r.inside = true; r.state = 'inside'; r.calm = 0;
  if (r.npc.humanoid) r.npc.humanoid.root.visible = false;
}
function comeOut(r) {
  r.inside = false;
  if (r.npc.humanoid) r.npc.humanoid.root.visible = !!r.npc.visible;
  r.state = 'return'; r.door = null; face(r.npc, 'neutral');
}

// --- helping a seated person up --------------------------------------------------------------------------

function addHelp(r) {
  if (r.help) return;
  const npc = r.npc;
  const it = r.help = { id: 'tf_help_' + npc.id, kind: 'help', x: r.x, y: npc.y, z: r.z, radius: 0.6, prompt: 'Help up',
    label: (npc.def && npc.def.name) || npc.id, enabled: true, auto: false, obj: null, ref: npc, _m: null, use: () => helpUp(r) };
  if (Array.isArray(G.interactables)) G.interactables.push(it);
}
function dropHelp(r) {
  const it = r.help;
  if (!it) return;
  r.help = null; it.enabled = false;
  const list = G.interactables, j = list ? list.indexOf(it) : -1;
  if (j >= 0) { list[j] = list[list.length - 1]; list.pop(); }
  if (G.focus === it) G.focus = null;
}
function helpUp(r) {
  if (r.state !== 'tired') return false;
  if (nearestThreat(r.x, r.z, 9)) { say(r.npc, pick(HELP_WAIT), 'alarm'); return true; }
  dropHelp(r);
  r.state = 'return'; r.tired = 0; r.calm = CALM_NEEDED;
  face(r.npc, 'happy');
  turnTo(r, yawTo(r.x, r.z, G.player.pos.x, G.player.pos.z), 1, 1);
  say(r.npc, pick(HELP_LINES), 'happy');
  return true;
}

// --- threats -------------------------------------------------------------------------------------------

const QUIET = new Set(['dormant', 'hidden', 'dead', 'intro', 'return']);
function dangerous(e) {
  return !!e && e.alive && !e.removed && !e.hidden && !e._made && !QUIET.has(e.state) && (!!e.aggro || e.state !== 'idle');
}
function checkVillage() {
  const p = G.player.pos, list = G.npcs || [], r2 = NEAR_PLAYER * NEAR_PLAYER;
  for (let i = 0; i < list.length; i++) {
    const n = list[i];
    if (!n || !n.visible) continue;
    const dx = n.x - p.x, dz = n.z - p.z;
    if (dx * dx + dz * dz < r2) return true;
  }
  return false;
}
function scanThreats() {
  threats.length = 0;
  const p = G.player.pos, list = G.enemies || [], r2 = (NEAR_PLAYER + FIGHT_R) * (NEAR_PLAYER + FIGHT_R);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!dangerous(e)) continue;
    const dx = e.x - p.x, dz = e.z - p.z;
    if (dx * dx + dz * dz < r2) threats.push(e);
  }
}
function nearestThreat(x, z, maxD) {
  let best = null, bd = maxD * maxD;
  for (const e of threats) {
    if (!dangerous(e)) continue;
    const dx = e.x - x, dz = e.z - z, d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; best = e; }
  }
  return best;
}

/** The player's own companion slime stands up for itself: a hop and a small bump at a monster in reach. */
function petGuard(dt) {
  petT -= dt;
  if (petT > 0) return;
  let pet = null;
  try { pet = companion(); } catch (_) { pet = null; }
  if (!pet || !pet.s || pet.s.held || !pet.fig || !pet.fig.root || !pet.fig.root.visible) { petT = 0.5; return; }
  const s = pet.s, e = nearestThreat(s.x, s.z, PET.see);
  if (!e) { petT = 0.3; return; }
  petT = PET.cd;
  try { pet.mood('worry', 1.6); pet.jump(4.2); pet.wobble(0.6); } catch (_) { /* only looks */ }
  let d = Math.hypot(e.x - s.x, e.z - s.z);
  const lunge = Math.min(PET.lunge, Math.max(0, d - 1.0));   // a hop toward it; the pet's own follow pulls it back after
  if (lunge > 0 && d > 0) { s.x += ((e.x - s.x) / d) * lunge; s.z += ((e.z - s.z) / d) * lunge; d -= lunge; }
  if (d > PET.reach + (e.radius || 0.6)) return;   // still not close enough: it only puffs up
  try { pet.burst(4); } catch (_) { /* only looks */ }
  try { G.sys.combat.damageEnemy(e, { heroId: activeHeroId(), amount: PET.atk, kind: 'dot', element: 'none' }); petBumps++; } catch (_) { /* combat not ready */ }
}

// --- per-frame -----------------------------------------------------------------------------------------

/** shared: true in a shared room (enemies.js passes coop.on). Everyone stands down and the feature sleeps. */
export function update(dt, sharedRoom) {
  if (!on_ || !(dt > 0)) return;
  shared = !!sharedRoom;
  if (live()) { blows.length = 0; if (!wasShared) { wasShared = true; standDownAll(); } return; }
  wasShared = false;
  now += dt;
  if (blows.length) landBlows(dt);
  villT -= dt;
  if (villT <= 0) { villT = VILLAGE_CHECK; villageNear = checkVillage(); }
  const fighting = !!(G.combat && G.combat.inCombat);    // out in the wild the slime still stands up for itself
  if (villageNear || busy || fighting) {
    scanT -= dt;
    if (scanT <= 0) { scanT = SCAN; scanThreats(); }
  } else if (threats.length) threats.length = 0;
  if (!threats.length && !busy && !annoyedN) return;    // the cheap path: nothing near, nobody out
  if (threats.length) petGuard(dt);
  const list = G.npcs || [];
  for (let i = 0; i < list.length; i++) {
    const npc = list[i];
    if (!npc) continue;
    let r = recs.get(npc.id);
    if (!npc.humanoid || !npc.visible) { if (r && r.state !== 'post') backAtPost(r); continue; }
    if (!r) {
      if (!threats.length || !nearestThreat(npc.x, npc.z, FIGHT_R + 2)) continue;
      r = rec(npc);
    }
    stepNpc(r, dt);
  }
}

function stepNpc(r, dt) {
  const npc = r.npc;
  if (r.annoyT > 0) {
    r.annoyT -= dt;
    if (r.annoyT <= 0) {                                 // calmed down: the count is forgotten
      annoyedN = Math.max(0, annoyedN - 1);
      if (r.hitN >= 2 && r.state === 'post') say(npc, pick(CALM_LINES), 'sad');
      r.hitN = 0; r.blows = 0;
      if (r.state === 'post') face(npc, 'neutral');
    }
  }
  const atPost = r.state === 'post';
  const px = atPost ? npc.x : r.postX, pz = atPost ? npc.z : r.postZ;
  const mx = atPost ? npc.x : r.x, mz = atPost ? npc.z : r.z;

  if (r.state === 'tired') {
    r.sitT += dt;
    r.calm = nearestThreat(r.x, r.z, 8) ? 0 : r.calm + dt;
    anim(r, 'sit');
    if (r.sitT >= SIT_MIN && r.calm >= CALM_NEEDED) { dropHelp(r); r.state = 'return'; r.tired = 0; face(npc, 'neutral'); }
    return;
  }
  if (r.state === 'inside') {
    const t = nearestThreat(r.x, r.z, FLEE_R);
    r.calm = t ? 0 : r.calm + dt;
    if (r.calm >= CALM_NEEDED && !(r.annoyT > 0)) comeOut(r);
    return;
  }
  if (r.runTo) {                                         // running off after being hit by the player
    if (moveTo(r, r.runTo.x, r.runTo.z, RUN, dt, r.runTo.door ? 1.0 : 0.3)) {
      const door = r.runTo.door;
      r.runTo = null; r.calm = 0;
      if (door) goInside(r); else anim(r, 'idle');
    } else anim(r, 'run');
    return;
  }

  if (r.role) {
    const t = r.tired < r.role.cap ? nearestThreat(px, pz, FIGHT_R) : null;
    if (t) {
      if (atPost) { leavePost(r); say(npc, r.role.line, 'alarm'); face(npc, 'angry'); }
      r.state = 'fight'; r.target = t; r.calm = 0;
      fight(r, dt, px, pz);
      return;
    }
  } else {
    const t = nearestThreat(mx, mz, FLEE_R);
    if (t) {
      if (atPost) leavePost(r);
      if (r.state !== 'flee' && r.state !== 'shelter') {
        const cover = coverNear(r);
        r.door = cover ? null : nearestDoor(r, t);
        r.state = r.door ? 'shelter' : 'flee'; r.calm = 0;
        say(npc, isChild(npc) ? 'Eek! Monsters!' : pick(r.door ? HIDE_LINES : FLEE_LINES), 'alarm'); face(npc, 'hurt');
      }
      if (r.state === 'shelter') {
        if (moveTo(r, r.door.x, r.door.z, RUN, dt, 1.0)) goInside(r); else anim(r, 'run');
      } else flee(r, dt, t, px, pz);
      return;
    }
  }

  if (atPost) return;
  // no threat for this person: wait for calm, then walk home
  r.calm += dt;
  if (r.state !== 'return') {
    anim(r, 'idle');
    if (r.calm >= (r.state === 'fight' ? 1.5 : CALM_NEEDED)) { r.state = 'return'; face(npc, 'neutral'); }
    return;
  }
  anim(r, 'walk');
  if (moveTo(r, r.postX, r.postZ, WALK, dt, 0.1)) backAtPost(r);
}

function coverNear(r) {
  let best = null, bd = COVER_R * COVER_R;
  for (const o of recs.values()) {
    if (o.state !== 'fight') continue;
    const dx = o.x - r.x, dz = o.z - r.z, d2 = dx * dx + dz * dz;
    if (d2 < bd) { bd = d2; best = o; }
  }
  return best;
}

function fight(r, dt, px, pz) {
  const e = r.target, role = r.role;
  const reach = role.range || ((e.radius || 0.6) + 1.2 + (role.reach || 0));
  const dPost = Math.hypot(e.x - px, e.z - pz);
  r.blowT -= dt;
  const d = Math.hypot(e.x - r.x, e.z - r.z);
  if (d > reach + 0.15) {
    // stay inside the leash: aim at the edge of it if the enemy is far out
    if (dPost > LEASH) {
      const k = LEASH / dPost;
      if (moveTo(r, px + (e.x - px) * k, pz + (e.z - pz) * k, RUN, dt, 0.2)) { anim(r, 'idle'); turnTo(r, yawTo(r.x, r.z, e.x, e.z), dt, 10); }
      else anim(r, 'run');
    } else { anim(r, 'run'); moveTo(r, e.x, e.z, RUN, dt, Math.max(0.5, reach - 0.3)); }
  } else {
    turnTo(r, yawTo(r.x, r.z, e.x, e.z), dt, 12);
    if (r.blowT <= 0) {
      r.blowT = role.cd || 1.2;
      anim(r, pick(role.anims || ['n1']), { once: true, restart: true });
      try { G.sys.combat.damageEnemy(e, { heroId: activeHeroId(), amount: role.atk, kind: 'dot', element: 'none' }); } catch (_) { /* combat not ready */ }
      if (role.range) try { G.sys.fx.spawn('hit', { x: e.x, y: (e.y || 0) + 1, z: e.z, color: '#9be07a' }); } catch (_) { /* fx optional */ }
    } else if (r.blowT < (role.cd || 1.2) - 0.6) anim(r, 'idle');
  }
  // the player stays the main target: only draw an enemy that is not a boss and is clearly nearer to us
  if (!e.boss && e.alive) {
    const p = G.player.pos;
    if (Math.hypot(e.x - p.x, e.z - p.z) > d + 4) {
      if (e.taunt && e.taunt._tf) { e.taunt.x = r.x; e.taunt.z = r.z; e.taunt.t = 0.5; }
      else e.taunt = { x: r.x, z: r.z, t: 0.5, _tf: true };
    }
  }
}

function flee(r, dt, threat, px, pz) {
  // behind the nearest fighter who is out, else straight away from the danger, never far from home
  const best = coverNear(r);
  const from = best || r;
  const ax = from.x - threat.x, az = from.z - threat.z, l = Math.hypot(ax, az) || 1;
  const far = best ? 3 : 9;
  let tx = from.x + ax / l * far, tz = from.z + az / l * far;
  const hx = tx - px, hz = tz - pz, hl = Math.hypot(hx, hz);
  if (hl > 14) { tx = px + hx / hl * 14; tz = pz + hz / hl * 14; }
  if (moveTo(r, tx, tz, RUN, dt, 0.4)) { anim(r, 'idle'); turnTo(r, yawTo(r.x, r.z, threat.x, threat.z), dt, 8); }
  else anim(r, 'run');
}

// --- enemy blows that land near townsfolk --------------------------------------------------------------

function inShape(s, x, z, pad) {
  switch (s.type) {
    case 'circle': { const dx = x - s.x, dz = z - s.z, rr = s.radius + pad; return dx * dx + dz * dz <= rr * rr; }
    case 'arc': return inArc(s.x, s.z, s.yaw, s.range, s.arc, x, z, pad);
    case 'line': return inLine(s.x, s.z, s.yaw, s.length, s.width, x, z, pad);
    case 'ring': { const d = Math.hypot(x - s.x, z - s.z); return Math.abs(d - s.radius) <= s.width * 0.5 + pad; }
    default: return false;
  }
}

export function struck(e, shape, dmg, heavy) {
  if (!on_ || !busy || !shape || !e) return;
  for (const r of recs.values()) {
    if (r.state === 'post' || r.state === 'tired' || r.inside) continue;
    if (!inShape(shape, r.x, r.z, 0.35)) continue;
    const npc = r.npc;
    const add = 12 * (dmg > 0 ? Math.min(dmg, 3) : 1) * (heavy ? 1.5 : 1);
    r.tired += r.role ? add : add * 0.5;
    const ax = r.x - e.x, az = r.z - e.z, l = Math.hypot(ax, az) || 1;  // a small push away from the blow
    r.x += ax / l * 0.6; r.z += az / l * 0.6; syncPos(r);
    anim(r, 'hit', { once: true, restart: true }); face(npc, 'hurt');
    if (r.tired >= (r.role ? r.role.cap : 40)) {
      r.state = 'tired'; r.sitT = 0; r.calm = 0; r.target = null; r.runTo = null; r.door = null;
      anim(r, 'sit', { restart: true });
      say(npc, pick(SIT_LINES), 'sad');
      addHelp(r);
    }
  }
}

// --- the player swinging at townsfolk ------------------------------------------------------------------

function onSwing(ev) {
  if (!on_ || !ev || !ev.shape || live()) return;
  const sh = ev.shape, list = G.npcs || [];
  const s = Math.sin(ev.yaw || 0), c = Math.cos(ev.yaw || 0);
  for (let i = 0; i < list.length; i++) {
    const npc = list[i];
    if (!npc || !npc.visible || !npc.humanoid) continue;
    const r0 = recs.get(npc.id);
    if (r0 && r0.inside) continue;
    const dx = npc.x - ev.x, dz = npc.z - ev.z;
    if (dx * dx + dz * dz > 64) continue;
    let hit = false;
    if (sh.type === 'arc') hit = inArc(ev.x, ev.z, ev.yaw, sh.range || 2, sh.arc || 2, npc.x, npc.z, 0.4);
    else if (sh.type === 'circle') {
      const o = sh.offset || 0, cx = ev.x + s * o, cz = ev.z + c * o, rr = (sh.radius || 1.5) + 0.4;
      hit = (npc.x - cx) ** 2 + (npc.z - cz) ** 2 <= rr * rr;
    } else if (sh.type === 'line') hit = inLine(ev.x, ev.z, ev.yaw, sh.length || 3, sh.width || 1, npc.x, npc.z, 0.4);
    if (hit) hitByPlayer(npc);
  }
}

function hitByPlayer(npc) {
  const r = rec(npc);
  if (r.state === 'tired' || r.inside || r.runTo) return; // leave an exhausted or fleeing person alone
  if (now - r.hitT < 0.35) return;                        // one swing counts once
  r.hitT = now; r.hitN++;
  if (r.annoyT <= 0) annoyedN++;
  r.annoyT = ANNOY;
  if (r.state === 'post') { try { npc.humanoid.setAnim('hit', { once: true, restart: true }); npc._anim = 'hit'; } catch (_) { /* ok */ } }
  else anim(r, 'hit', { once: true, restart: true });
  face(npc, 'angry');
  if (r.state === 'fight') { if (r.hitN <= 2) say(npc, pick(HIT_LINES[0]), 'startle'); return; }   // busy with monsters: words only
  if (r.hitN <= 2) { say(npc, pick(HIT_LINES[r.hitN - 1]), r.hitN === 1 ? 'startle' : 'alarm'); return; }
  const p = G.player.pos;
  const ax = npc.x - p.x, az = npc.z - p.z, l = Math.hypot(ax, az) || 1;
  if (!r.role) {                                          // children and timid people run off, indoors if they can
    say(npc, pick(isChild(npc) ? CHILD_RUN : TIMID_RUN), 'sad');
    if (r.state === 'post') leavePost(r);
    r.state = 'flee'; r.calm = 0;
    const door = nearestDoor(r, null);
    r.runTo = door && Math.hypot(door.x - r.x, door.z - r.z) < 18
      ? { x: door.x, z: door.z, door: true }
      : { x: npc.x + ax / l * 5, z: npc.z + az / l * 5, door: false };
    return;
  }
  if (r.hitN === 3) {                                     // a defender: a shove first
    say(npc, r.role.provoke || pick(SHOVE_LINES), 'alarm');
    throwBlow(npc, ax / l, az / l, 7, false);
    return;
  }
  if (r.blows < MAX_BLOWS) {                              // then a few light blows, never enough to knock the hero out
    r.blows++;
    const turn = Math.atan2(-ax, -az);
    if (r.state === 'post') { npc.yaw = turn; if (npc.humanoid) npc.humanoid.root.rotation.y = turn; } else r.yaw = turn;
    try { npc.humanoid.setAnim(pick(r.role.anims || ['n1']), { once: true, restart: true }); npc._anim = 'n1'; } catch (_) { /* ok */ }
    say(npc, pick(BLOW_LINES), 'alarm');
    throwBlow(npc, ax / l, az / l, 5, true);
    return;
  }
  say(npc, pick(SCOLD_LINES), 'sad');                     // out of patience for blows: only words now
}

function shovePlayer(dirX, dirZ, speed) {
  try { const pl = G.sys.player; if (pl && pl.knockback) pl.knockback(-dirX, -dirZ, speed); } catch (_) { /* no shove then */ }
}
// A villager's shove or blow is an ordinary melee blow for src/timing: the glint shows BLOW_LEAD before it lands,
// and a parry in time (or a dash) stops it. Villagers are never staggered: they are not enemies.
function throwBlow(npc, dirX, dirZ, speed, hurt) {
  const src = { x: npc.x, y: npc.y || 0, z: npc.z, height: 1.6, radius: 0.4 };
  let cueId = 0;
  try { const d = G.sys.defence; if (d && d.cue) cueId = d.cue({ src, inSec: BLOW_LEAD, kind: 'melee' }); } catch (_) { /* no glint then */ }
  blows.push({ src, t: BLOW_LEAD, dirX, dirZ, speed, hurt, cueId });
}
function landBlows(dt) {
  for (let i = blows.length - 1; i >= 0; i--) {
    const b = blows[i];
    b.t -= dt;
    if (b.t > 0) continue;
    blows.splice(i, 1);
    const d = G.sys.defence, p = G.player;
    try { if (d && d.cancelCue) d.cancelCue(b.cueId); } catch (_) { /* fine */ }
    if (!p || !p.pos || Math.hypot(p.pos.x - b.src.x, p.pos.z - b.src.z) > BLOW_REACH) continue;   // stepped out of reach
    _bs.x = b.src.x; _bs.z = b.src.z;
    let stopped = false;
    try { stopped = !!(d && d.defend && d.defend(b.src, 'melee', _bs)); } catch (_) { /* no parry then */ }
    if (stopped || p.iframeT > 0) continue;              // parried, or dashed clear
    if (b.hurt) lightBlow();
    shovePlayer(b.dirX, b.dirZ, b.speed);
  }
}
function lightBlow() {
  const cb = G.sys.combat, h = G.party && G.party.heroes && G.party.heroes[activeHeroId()];
  if (!cb || !cb.hurtHero || !h || !(h.hp > 1)) return;
  const amount = Math.min(h.hp - 1, Math.max(3, Math.round(h.hp * 0.03)));
  if (amount > 0) try { cb.hurtHero({ amount, kind: 'env' }); } catch (_) { /* fine */ }
}

function standDownAll() {
  for (const r of recs.values()) {
    if (r.state !== 'post') backAtPost(r);
    if (r.annoyT > 0) { r.annoyT = 0; annoyedN = Math.max(0, annoyedN - 1); }
    r.hitN = 0; r.blows = 0;
  }
  threats.length = 0;
}

// --- demo / debug --------------------------------------------------------------------------------------

/** Spawn a small monster raid (showcase/debug). Monsters keep their own default strength. */
function raid(x = -10, z = 335, n = 4) {
  const en = G.sys.enemies;
  if (!en || !en.spawnAt) return 0;
  const kinds = ['gloomkin_scrapper', 'gloomkin_slinger', 'gloomkin_scrapper', 'gloomkin_scrapper', 'gloomkin_slinger'];
  let made = 0;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    if (en.spawnAt(kinds[i % kinds.length], x + Math.cos(a) * 3, z + Math.sin(a) * 3, undefined, { aggro: true })) made++;
  }
  villT = 0; scanT = 0;
  return made;
}

export const debug = {
  get recs() { return [...recs.values()].map((r) => ({ id: r.npc.id, state: r.state, tool: r.role ? r.role.tool : '', tired: Math.round(r.tired), hitN: r.hitN, blows: r.blows, x: +r.x.toFixed(1), z: +r.z.toFixed(1) })); },
  get threats() { return threats.length; },
  get petBumps() { return petBumps; },
  get busy() { return busy; },
  get villageNear() { return villageNear; },
  raid, standDownAll, hit: (id) => { const n = (G.npcs || []).find((x) => x.id === id); if (n) hitByPlayer(n); return !!n; },
};

export function init() {
  if (on_) return;
  on_ = true;
  on('action:swing', onSwing);
  if (G.sys) G.sys.townfight = debug;
}
