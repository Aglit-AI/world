// Townsfolk under attack, and townsfolk who get hit by the player.
//
// When monsters come close to someone in the village, the people who can fight step out and use what they
// carry: the Warden captain her halberd, the smith his hammer, the cook her broom, the hermit her herb jars,
// and heroes who have not joined yet their own tools. Everyone else runs behind a fighter, or indoors when no
// fighter is near. Children and timid people never fight. Nobody dies: someone who takes too much sits down
// exhausted. The player can help them up once it is safe; otherwise they get up by themselves once it is calm,
// then walk back to their post.
//
// If the player hits a villager, it costs them health (src/townlife/: rules, who decides, bars). They answer: a warning, a sterner
// line, then a defender shoves the player away and strikes back, harder when little health is left (never enough to knock
// the hero out), while a timid person runs a few steps off now and then. At zero they fall, vanish in a puff and are back
// immediately, ready to talk. Children cannot be hurt: they run off. Being attacked never keeps anybody from talking,
// trading or giving quests, and nobody leaves a player who is talking to them. After a while everyone calms down and forgets
// it. NPC strength is fixed (no levels, no XP: see CONTRACT.md, NO LEVELS).
//
// Other teams can make any NPC a defender by giving its def a `fighter` entry shaped like the ones in TOOLS
// (for example companions in the player's own world). Heroes standing in the world (def.hero) fight by default,
// and `timid: true` keeps anyone out. The player's own companion slime (pet/index.js companion()) defends itself
// without any setting: when a monster comes within reach it puffs up, hops and bumps it for a small fixed amount.
// It is never hurt (enemies do not aim at it) and is left alone while carried or hidden.
//
// Cost when no villager is near the player: one 12-entry distance check per second. Near the village: an enemy
// scan every 0.25 s. In shared rooms the fights with monsters sleep (the room needs are written in TEAMS.md, Together);
// a villager you hit still answers you there, in your own game.
//
// Hooks: enemies.update() calls update(dt, shared); enemies.strikeHero() calls struck(e, shape, dmg, heavy).

import { G, C, emit, on, rand, enemyStats, angleDelta, yawTo, heightAt, inArc, inLine, activeHeroId, heroStats } from '../../../core.js';
import { VILLAGE, ENEMIES, BOSSES } from '../content/data.js';
import * as barks from '../../../audio/barks.js';
import { companion } from '../../../pets/index.js';
import * as life from '../settlements/townlife/index.js';
import { isYoung } from '../settlements/townlife/rules.js';
import { SEEN } from '../settlements/townlife/witness.js';
import { SAW, LEARNED, COOL, CHASE, SHOUT, KID_SAW } from '../settlements/townlife/lines.js';
import { pauseTalk } from '../adventure/quests.js';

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
const TURN_RUN = 9, TURN_WALK = 4;       // radians a second at most
const CALM_NEEDED = 6;      // seconds without a threat before tired, hidden or fled people head home
const GROUND_SEAT = 0.1;    // hip height for sitting on the ground (player.js poseSit reads humanoid.seatH)
const SIT_MIN = 12;         // exhausted people sit at least this long unless the player helps them up
const ANNOY = 9;            // seconds a hit villager stays cross; then the count is forgotten
const BLOW_CD = 1.7;        // seconds between the blows of a provoked defender
const LOW = 0.35;           // share of health below which they strike harder and faster
const RUN_OFF = 6;          // metres a frightened person runs, never further than RUN_FAR from their place
const RUN_FAR = 11;
const GASP = 0.9;           // seconds somebody who saw a killing stands and stares before they come
const AFTER = 5.0;          // how fast they come: a hero who runs gets away
const PUNCH = 0.05;         // share of full health one of their blows takes
const FLOOR = 0.2;          // they stop when the hero has this much of their health left ...
const BEATEN = 0.5;         // ... or has lost this much of it to them
const LIE = 1.5;            // seconds somebody who fell can be seen before the puff
const BLOW_LEAD = 0.7;     // seconds from a villager drawing back to the blow landing: time to parry or dodge (src/timing)
const BLOW_REACH = 2.6;     // a player who stepped farther away than this when it lands is not touched
const PET = { atk: 5, cd: 1.8, see: 4.5, reach: 1.8, lunge: 2.5 };  // the companion slime: fixed, small, a bump every 1.8 s

const HIT_LINES = [
  ['Hey! Watch where you swing that.', 'Oi! That hurt.', 'Careful with that!'],
  ['I said stop it.', 'Do that again and see what happens.', 'Enough!'],
];
const SHOVE_LINES = ['Right, that is it. Off with you.', 'Go cool your head somewhere else.', 'Hands to yourself!'];
const BLOW_LINES = ['You asked for that.', 'Had enough yet?', 'There. Now stop.'];
const LOW_LINES = ['Enough. Now I mean it.', 'You want it the hard way?', 'I have had worse from the weather!'];
const FALL_LINES = ['Oof. Right. That is me done.', 'I will... be right back.', 'Remember this. I will.'];
const BACK_LINES = ['Where were we? Ah, yes. You were being rude.', 'I had a lie-down. Ask me who paid for it.', 'Back. Do not make a habit of it.', 'Forty-five seconds of peace. Lovely, that was.', 'I am adding this to your bill.'];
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
let petT = 0, petBumps = 0, stirT = 0;       // stirT: somebody flinched just now, until this moment
const recs = new Map();                       // npc id -> record (made lazily)
const threats = [];                           // dangerous enemies near the player (refreshed each scan)
const blows = [];                             // villager blows on their way to the player: { src, t, dirX, dirZ, speed, hurt, cueId }
const _bs = { type: 'circle', x: 0, z: 0, radius: 0.5 };
const _rc = { x: 0, z: 0, hit: false };
let doors = null;                             // village doors [{x, z}], made on first use

const cool = new Map();                       // npc id -> until when they are cool towards the hero of this window (they saw what they did)
const marks = [];                             // [npc, seconds left]: an exclamation sign over their head
let beaten = 0, punchAt = 0;                  // share of health lost to those who came after me; when the next of them may strike

const pick = (a) => a[(Math.random() * a.length) | 0];
const live = () => { if (shared) return true; const n = G.sys && G.sys.net; return !!(n && n.live); };
const isChild = (npc) => isYoung(npc.def);
/** The player of this window is talking to them. */
const talkingTo = (npc) => !!(G.dialogue && G.dialogue.active && G.dialogue.npcId === npc.id);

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
  if (r && r.npc !== npc) { if (r.state !== 'post') busy = Math.max(0, busy - 1); if (r.annoyT > 0) annoyedN = Math.max(0, annoyedN - 1); r = null; }   // the world was built again
  if (!r) {
    r = { npc, role: roleOf(npc), state: 'post', x: npc.x, z: npc.z, yaw: npc.yaw, postX: npc.x, postZ: npc.z, postYaw: npc.yaw,
      tired: 0, calm: 0, sitT: 0, blowT: 0, target: null, anim: '', orig: null, hadOwn: false, inside: false,
      hitN: 0, hitT: -99, annoyT: 0, blowAt: 0, busyT: 0, flinchT: 0, standT: 0, from: null, runTo: null, runT: 0, door: null, help: null, downT: 0, sawT: 0, after: null, gaspT: 0, side: 0, body: null, said: '' };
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

/** talks: they can still be spoken to (everything but a raid of monsters). */
function leavePost(r, talks) {
  if (r.state !== 'post') return;
  const npc = r.npc, h = npc.humanoid;
  r.postX = npc.x; r.postZ = npc.z;
  r.postYaw = npc.def && Number.isFinite(npc.def.yaw) ? npc.def.yaw : npc.yaw;
  r.x = npc.x; r.z = npc.z; r.yaw = npc.yaw;
  if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* stale */ } npc._obs = 0; }
  if (npc._it && !talks) npc._it.enabled = false;       // no talking or shopping while monsters are about
  r.body = h;
  r.hadOwn = Object.prototype.hasOwnProperty.call(h, 'update');
  const orig = r.orig = h.update;
  h.update = function (dt, s) {                         // quests calls this after setting its own yaw
    const out = orig.call(this, dt, r.v > 0 ? r.v / C.SPRINT_SPEED : s);      // the legs step as fast as the body moves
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
  npc.x = r.postX; npc.z = r.postZ; npc.yaw = r.state === 'down' ? r.postYaw : r.yaw;      // quests.js turns them back to their usual side
  npc.y = heightAt(npc.x, npc.z);
  r.x = npc.x; r.z = npc.z; r.yaw = npc.yaw;
  if (h) { h.root.position.set(npc.x, npc.y, npc.z); h.root.rotation.y = npc.yaw; }
  if (npc._it) { npc._it.x = npc.x; npc._it.y = npc.y; npc._it.z = npc.z; npc._it.enabled = !!npc.visible; }
  if (npc._obs) { try { G.sys.world.removeObstacle(npc._obs); } catch (_) { /* stale */ } npc._obs = 0; }
  if (npc.visible) { try { npc._obs = G.sys.world.addObstacle({ x: npc.x, z: npc.z, r: 0.4 }); } catch (_) { /* ok */ } }
  r.state = 'post'; r.after = null; r.target = null; r.tired = 0; r.runTo = null; r.door = null; r.flinchT = 0; r.standT = 0;
  anim(r, 'idle', { restart: true }); face(npc, r.annoyT > 0 ? 'angry' : 'neutral');
  busy = Math.max(0, busy - 1);
}

function syncPos(r) {
  const npc = r.npc;
  npc.x = r.x; npc.z = r.z; npc.y = heightAt(r.x, r.z);
  if (npc._it) { npc._it.x = r.x; npc._it.y = npc.y; npc._it.z = r.z; }
  if (r.help) { r.help.x = r.x; r.help.y = npc.y; r.help.z = r.z; }
}
/** most: radians a second at most, so nobody flips round in one frame. */
function turnTo(r, yaw, dt, rate, most = TURN_RUN) { const d = angleDelta(r.yaw, yaw) * Math.min(1, dt * rate), m = most * dt; r.yaw += Math.max(-m, Math.min(m, d)); }
/** Step toward (tx, tz), stopping `stopAt` short. Returns true once there. */
function moveTo(r, tx, tz, speed, dt, stopAt) {
  const dx = tx - r.x, dz = tz - r.z, d = Math.hypot(dx, dz);
  if (d <= stopAt + 0.05) return true;
  const aim = Math.atan2(dx, dz), step = Math.min(d - stopAt, speed * dt * Math.max(0.3, Math.cos(angleDelta(r.yaw, aim))));      // slower while still turning round
  let nx = r.x + dx / d * step, nz = r.z + dz / d * step;
  try { const o = G.sys.world.resolveCircle(nx, nz, 0.35, _rc); nx = o.x; nz = o.z; } catch (_) { /* no collision */ }
  if (dt > 0) r.v = Math.max(0.5, Math.hypot(nx - r.x, nz - r.z) / dt);
  r.x = nx; r.z = nz;
  turnTo(r, aim, dt, 10, speed > WALK ? TURN_RUN : TURN_WALK);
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

/** shared: true in a shared room (enemies.js passes coop.on). There only people the player has hit are stepped, never monsters. */
export function update(dt, sharedRoom) {
  if (!on_ || !(dt > 0)) return;
  shared = !!sharedRoom;
  const together = live();
  if (together !== wasShared) { wasShared = together; blows.length = 0; standDownAll(); }
  now += dt;
  life.update(dt);
  if (creatorCall || guards.size) stepGuards();
  stepDowns(dt);
  if (blows.length) landBlows(dt);
  if (marks.length || cool.size) stepSaw(dt);
  if (together) {                                        // no threats here, so nobody fights monsters: only answers to the player
    if (!busy && !annoyedN && now > stirT) return;
    for (const r of recs.values()) {
      if (r.npc.humanoid && r.npc.visible) stepNpc(r, dt);
      else if (r.state !== 'post') backAtPost(r);
    }
    return;
  }
  villT -= dt;
  if (villT <= 0) { villT = VILLAGE_CHECK; villageNear = checkVillage(); }
  const fighting = !!(G.combat && G.combat.inCombat);    // out in the wild the slime still stands up for itself
  if (villageNear || busy || fighting) {
    scanT -= dt;
    if (scanT <= 0) { scanT = SCAN; scanThreats(); }
  } else if (threats.length) threats.length = 0;
  if (!threats.length && !busy && !annoyedN && now > stirT) return;    // the cheap path: nothing near, nobody out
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
  r.v = 0;                                               // moveTo() says how fast they really go
  if (r.state === 'down') return;                        // stepDowns()
  if (r.flinchT > 0 && (r.flinchT -= dt) <= 0 && npc._anim === 'hit') { npc._anim = r.anim = ''; anim(r, talkingTo(npc) ? 'talk' : 'idle'); }
  if (r.state === 'after') { comeAfter(r, dt); return; }
  if (r.annoyT > 0) {
    if (r.role && r.hitN > 3 && (r.state === 'post' || r.state === 'stand')) strikeBack(r);
    r.annoyT -= dt;
    if (r.annoyT <= 0) {                                 // calmed down: the count is forgotten
      annoyedN = Math.max(0, annoyedN - 1);
      if (r.hitN >= 2 && r.state === 'post') say(npc, pick(CALM_LINES), 'sad');
      r.hitN = 0;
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
  if (r.state === 'stand') {                             // somebody who walks about stops while they are being hit
    r.standT -= dt;
    const to = talkingTo(npc) ? G.player.pos : r.from;
    if (to) turnTo(r, yawTo(r.x, r.z, to.x, to.z), dt, 8);
    if (r.standT <= 0 && !(r.annoyT > 0) && !talkingTo(npc)) backAtPost(r);
    return;
  }
  if ((r.runTo || r.state === 'flee' || r.state === 'return') && talkingTo(npc)) {      // spoken to on the way: they stop and answer
    r.runTo = null; r.calm = 0; turnTo(r, yawTo(r.x, r.z, G.player.pos.x, G.player.pos.z), dt, 8);
    if (npc._anim === 'run' || npc._anim === 'walk') anim(r, 'talk');
    return;
  }
  if (r.runTo) {                                         // running off after being hit
    if ((r.runT -= dt) <= 0 || moveTo(r, r.runTo.x, r.runTo.z, RUN, dt, r.runTo.door ? 1.0 : 0.3)) {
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
    if (r.state === 'post' || r.state === 'tired' || r.state === 'down' || r.state === 'after' || r.inside) continue;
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

/** Somebody was hit (townlife/ decided it counts). how: { by: this window's player did it, from: { x, z }, was, now: shares of health } */
function onHurt(npc, how) {
  if (!npc.humanoid) return;
  const r = rec(npc), p = how.from || G.player.pos;
  r.from = p; stirT = now + 1;
  if (now >= r.busyT && r.state !== 'tired' && !r.runTo) {               // not in the middle of their own blow
    npc._anim = r.anim = ''; anim(r, 'hit', { once: true, restart: true }); r.flinchT = 0.45;
  }
  face(npc, r.role ? 'angry' : 'hurt');
  if (r.state === 'post' && npc.def && npc.def.folk) { leavePost(r, true); r.state = 'stand'; }
  if (r.state === 'stand') r.standT = 4;
  if (r.state === 'tired' || r.inside) return;
  if (!r.role && r.state !== 'after' && Math.ceil(how.was * 5) !== Math.ceil(how.now * 5)) {    // every fifth of their health, in every window alike
    if (how.by) say(npc, pick(TIMID_RUN), 'sad');
    runOff(r, Math.atan2(npc.x - p.x, npc.z - p.z));
  }
  if (how.by) answer(npc, r);
  else if (!npc.bark && Math.ceil(how.was * 3) !== Math.ceil(how.now * 3)) say(npc, pick(HIT_LINES[1]), 'alarm');
}
/** A few steps away from the blow, and home again later. Nobody walks away from the player who is talking to them. */
function runOff(r, yaw) {
  const npc = r.npc;
  if (talkingTo(npc) || r.runTo || r.state === 'fight' || r.state === 'after' || r.state === 'tired' || r.state === 'down' || r.inside || !npc.humanoid) return;
  if (r.state === 'post') leavePost(r, true);
  let x = r.x + Math.sin(yaw) * RUN_OFF, z = r.z + Math.cos(yaw) * RUN_OFF;
  const dx = x - r.postX, dz = z - r.postZ, d = Math.hypot(dx, dz);
  if (d > RUN_FAR) { x = r.postX + dx / d * RUN_FAR; z = r.postZ + dz / d * RUN_FAR; }
  r.state = 'flee'; r.calm = 0; r.runT = 2.5; r.runTo = { x, z, door: false };
}
/** A child was hit: unharmed, and gone. */
function onRun(npc, yaw, mine) {
  // In a shared room the referee broadcasts this to everybody. Only the attacker gets the encounter.
  if (mine && npc.id === 'lucas_npc' && !guards.size && !creatorCall && G.mode === 'play') {
    creatorCall = { x: npc.x, z: npc.z, hero: activeHeroId(), shared: live() };
  }
  if (!npc.humanoid) return;
  const r = rec(npc);
  if (mine) say(npc, pick(CHILD_RUN), 'sad');
  face(npc, 'hurt'); runOff(r, yaw);
}

// Lucas is unharmed. His ten bodyguards use ordinary enemy rigs and the first boss's stats,
// leaving story boss arenas, rewards and their shared health bar alone. Only allow attacks
// that end with their owner: no extra summons, lingering ground hazards or stray projectiles.
const guards = new Set();
const guardMoves = new Set(['melee', 'lunge', 'slam', 'spin', 'beam', 'burrow', 'shieldUp']);
let creatorCall = null;

function dismissGuards() {
  creatorCall = null;
  for (const e of guards) {
    if (G.player.targetId === e.id) { G.player.targetId = 0; G.player.lockOn = false; }
    if (!e.removed) G.sys.enemies.despawn(e);
  }
  guards.clear();
}

function stepGuards() {
  const call = creatorCall, p = G.player.pos;
  if (!call || call.shared !== live() || !(G.party.heroes[call.hero]?.hp > 0) ||
      Math.hypot(p.x - VILLAGE.x, p.z - VILLAGE.z) > VILLAGE.radius + 12) {
    dismissGuards();
    return;
  }
  if (guards.size) return;
  // Spawn after the attack has finished scanning targets so this hit cannot also hit the guards.
  const boss = BOSSES.bramblemaw, stats = enemyStats(boss, boss.level);
  // Ranged enemies would keep their distance without a projectile to throw.
  const choices = Object.values(ENEMIES).filter((d) => !d.boss && !d.hover && d.ai !== 'ranged' &&
    d.attacks?.some((a) => a.kind === 'melee'));
  if (choices.length < 10) { dismissGuards(); return; }
  const start = rand() * Math.PI * 2;
  try {
    for (let i = 0; i < 10; i++) {
      const d = choices.splice(rand.int(0, choices.length - 1), 1)[0];
      const a = start + i * Math.PI / 5, r = i % 2 ? 9 : 6;
      const e = G.sys.enemies.spawnAt(d.id, call.x + Math.cos(a) * r, call.z + Math.sin(a) * r, boss.level, { group: 'summon', aggro: true });
      if (!e) return;
      guards.add(e);
      e.name = 'Creator’s Guard · ' + e.name;
      e.elite = true;
      e.hp = e.maxHp = stats.maxHp;
      e.atk = stats.atk; e.defense = stats.def;
      e.poise = e.maxPoise = boss.poise;
      if (e.shield) e.shield.hp = e.shield.maxHp = Math.round(e.maxHp * d.shield.hpFrac);
      e._allowed = d.attacks.filter((move) => guardMoves.has(move.kind) && !move.ring && !move.last).map((move) => move.id);
      e._gcd += i * 0.13;
      if (i % 2 === 0) puff(e.x, e.y, e.z);
    }
  } finally {
    if (guards.size !== 10) dismissGuards();
  }
  villT = scanT = 0;
  emit('toast', { text: 'Lucas has summoned ten boss-strength bodyguards!', kind: 'warn' });
}

/** What they say and do to the player of this window. */
function answer(npc, r) {
  const again = now - r.hitT < 0.35;                      // one swing counts once
  if (r.annoyT <= 0) annoyedN++;
  r.annoyT = ANNOY;
  if (again) return;
  r.hitT = now; r.hitN++;
  if (r.state === 'fight' || r.state === 'after') { if (r.hitN <= 2) say(npc, pick(HIT_LINES[0]), 'startle'); return; }   // busy with monsters: words only
  if (r.hitN <= 2) { say(npc, pick(HIT_LINES[r.hitN - 1]), r.hitN === 1 ? 'startle' : 'alarm'); return; }
  if (!r.role) return;
  if (r.hitN === 3) {                                     // a defender: a shove first
    const p = G.player.pos, ax = npc.x - p.x, az = npc.z - p.z, l = Math.hypot(ax, az) || 1;
    say(npc, r.role.provoke || pick(SHOVE_LINES), 'alarm');
    r.blowAt = now + BLOW_CD;
    throwBlow(npc, ax / l, az / l, 7, 0);
  }
}
/** Then blows, as long as the player stays close: harder and quicker when little health is left. Never enough to knock the hero out. */
function strikeBack(r) {
  const npc = r.npc, p = G.player.pos;
  if (now < r.blowAt || G.mode !== 'play' || talkingTo(npc)) return;
  const ax = npc.x - p.x, az = npc.z - p.z, l = Math.hypot(ax, az) || 1;
  if (l > BLOW_REACH - 0.1) return;
  const low = life.share(npc.id) < LOW;                    // they already face the hero: quests.js (at their post) and 'stand' turn them
  r.blowAt = now + (low ? BLOW_CD * 0.7 : BLOW_CD); r.busyT = now + BLOW_LEAD + 0.1; r.flinchT = 0.9;
  npc._anim = r.anim = ''; anim(r, pick(r.role.anims || ['n1']), { once: true, restart: true }); npc._anim = 'hit';
  if (!npc.bark) say(npc, pick(low ? LOW_LINES : BLOW_LINES), 'alarm');
  throwBlow(npc, ax / l, az / l, low ? 9 : 5, low ? 0.07 : 0.03);
}

// --- falling, and coming back ---------------------------------------------------------------------------

function puff(x, y, z) {
  const fx = G.sys.fx; if (!fx) return;
  try { fx.spawn('dust', { x, y: y + 0.25, z, radius: 1.3 }); fx.spawn('dust', { x, y: y + 0.8, z, radius: 0.8 }); fx.spawn('ring', { x, z, radius: 1.4, speed: 3, dur: 0.5, width: 0.25 }); } catch (_) { /* only looks */ }
}
function onFell(npc, mine, instant) {
  if (instant) {
    const r = rec(npc);
    if (r.annoyT > 0) annoyedN = Math.max(0, annoyedN - 1);
    r.annoyT = r.hitN = r.sawT = r.busyT = r.flinchT = 0;
    r.hitT = -99; r.after = null;
    npc.down = false; npc.bark = null;
    if (r.state !== 'post') backAtPost(r);
    prompt(r, false);
    if (npc._it) npc._it.enabled = !!npc.visible;
    if (npc.visible && npc.humanoid) {
      npc.humanoid.root.visible = true;
      face(npc, 'neutral'); puff(npc.x, npc.y, npc.z);
    }
    return;
  }
  if (!mine && talkingTo(npc)) try { emit('toast', { text: 'Your talk goes on when they are back.', kind: 'info' }); } catch (_) { /* fine */ }
  pauseTalk(npc.id);
  if (npc.humanoid) say(npc, pick(FALL_LINES), 'sad');
}
/** Their prompt while they are down says when they are back; the talk itself is untouched. */
function prompt(r, on_) {
  const it = r.npc._it; if (!it) return;
  if (!on_) { if (it.use === r.wait) { delete it.use; it.kind = 'npc'; it.prompt = 'Talk'; } return; }
  if (!r.wait) r.wait = () => { emit('toast', { text: r.npc.def.name + ' is back in ' + life.backIn(r.npc.id) + ' s.', kind: 'info' }); return true; };
  it.use = r.wait; it.kind = 'wait'; it.prompt = 'Back in ' + life.backIn(r.npc.id) + ' s'; it.enabled = !!r.npc.visible;
}
/** Everybody who is down lies there; everybody who no longer is gets up. Works for somebody who arrives in the middle of it, too. */
function stepDowns(dt) {
  for (const [id, ms] of life.downs()) {
    const npc = (G.npcs || []).find((n) => n.id === id); if (!npc) continue;
    const r = rec(npc), h = npc.humanoid;
    npc.down = true; prompt(r, true);
    if (!h || !npc.visible) { r.sawT = 0; continue; }
    if (r.state === 'down' && r.body !== h) { r.state = 'post'; r.orig = null; busy = Math.max(0, busy - 1); r.sawT = 0; }      // a new body
    if (r.state !== 'down') {
      const late = ms > 2500;
      if (late && npc.def.folk && (r.sawT += dt) < 1.2) continue;       // folk/ must have met this body before it is ours
      dropHelp(r);
      const inside = r.inside;
      if (r.state === 'post') leavePost(r, true);
      if (r.annoyT > 0) { r.annoyT = 0; annoyedN = Math.max(0, annoyedN - 1); }
      r.state = 'down'; r.after = null; r.hitN = 0; r.target = null; r.runTo = null; r.door = null; r.flinchT = 0;
      r.downT = late || inside ? LIE + 1 : 0; r.inside = late || inside;
      if (!r.inside) { npc._anim = r.anim = ''; anim(r, 'death', { once: true, restart: true }); face(npc, 'hurt'); }
      continue;
    }
    r.downT += dt;
    if (!r.inside && r.downT >= LIE) { r.inside = true; h.root.visible = false; npc.bark = null; puff(r.x, npc.y, r.z); if (npc._it) { npc._it.x = r.postX; npc._it.z = r.postZ; npc._it.y = heightAt(r.postX, r.postZ); } }
  }
  for (const r of recs.values()) {
    if (!r.npc.down || life.isDown(r.npc.id)) continue;
    r.npc.down = false; prompt(r, false); r.sawT = 0;
    if (r.state !== 'down') continue;
    backAtPost(r);
    const n = r.npc;
    if (n.visible && Math.hypot(n.x - G.player.pos.x, n.z - G.player.pos.z) < NEAR_PLAYER) { puff(n.x, n.y, n.z); n._greeted = true; face(n, 'angry'); say(n, pick(BACK_LINES), 'sad'); }      // no friendly wave just now
  }
}

// --- somebody saw a killing ------------------------------------------------------------------------------
// townlife/witness.js decides who saw it and when it is over (the server does in a shared world); here is what they do.

const ownLine = (npc, own, any) => own[npc.id] || any[[...npc.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % any.length];
const byId = (id) => (G.npcs || []).find((n) => n.id === id && n.visible && n.humanoid && !n.down);
function notice(npc, at) {
  const r = rec(npc);
  marks.push([npc, 2.6]); npc.saw = true;
  if (r.state === 'post') leavePost(r, true);
  r.from = at;
  return r;
}
/** m: { p culprit, l come after them, s only shout, c children, ms }. mine: it was the hero of this window. */
function onSaw(m, mine) {
  const at = life.whereIs(m.p); if (!at) return;
  stirT = now + 1;
  if (mine) beaten = 0;
  m.l.forEach((id, k) => {
    const npc = byId(id); if (!npc) return;
    const old = recs.get(id);
    if (old && (old.inside || old.state === 'tired')) return;
    if (old && old.state === 'after') { old.after = { p: m.p, until: now + m.ms / 1000 + 3 }; return; }
    const r = notice(npc, at); dropHelp(r); r.runTo = null;
    r.state = 'after'; r.after = { p: m.p, until: now + m.ms / 1000 + 3 }; r.side = k; r.gaspT = GASP + k * 0.25; r.blowAt = now + r.gaspT + 0.4; r.busyT = 0;
    face(npc, 'angry'); gasp(r); later(npc, k * 0.35, ownLine(npc, SAW, SHOUT), 'startle');
  });
  m.s.forEach((id, k) => {
    const npc = byId(id), old = recs.get(id); if (!npc || (old && old.state !== 'post' && old.state !== 'stand')) return;
    const r = notice(npc, at); r.state = 'stand'; r.standT = 6;
    face(npc, 'hurt'); gasp(r); later(npc, 0.2 + k * 0.4, ownLine(npc, SAW, SHOUT), 'startle');
  });
  for (const id of m.c) {
    const npc = byId(id), old = recs.get(id); if (!npc || talkingTo(npc) || (old && old.state !== 'post')) continue;
    const r = notice(npc, at), to = refuge(r, at); r.state = 'flee'; r.calm = 0; r.runT = 6; r.runTo = { x: to.x, z: to.z, door: false };
    face(npc, 'hurt'); say(npc, pick(KID_SAW), 'alarm');
  }
}
function gasp(r) { if (talkingTo(r.npc)) return; r.npc._anim = r.anim = ''; anim(r, 'hit', { once: true, restart: true }); r.flinchT = 0.6; }
/** Not all of them in the same breath. */
function later(npc, sec, text, mood) { if (sec <= 0) say(npc, text, mood); else marks.push([npc, sec, text, mood]); }
/** The nearest grown-up, else the step of the nearest house, else away from it. */
function refuge(r, from) {
  let best = null, bd = 18;
  for (const n of G.npcs || []) { if (n === r.npc || !n.visible || n.down || isChild(n)) continue; const d = Math.hypot(n.x - r.x, n.z - r.z); if (d < bd && Math.hypot(n.x - from.x, n.z - from.z) > 5) { bd = d; best = n; } }
  if (best) { const a = yawTo(best.x, best.z, r.x, r.z); return { x: best.x + Math.sin(a) * 1.3, z: best.z + Math.cos(a) * 1.3 }; }
  const door = nearestDoor(r, from); if (door) return door;
  const a = yawTo(from.x, from.z, r.x, r.z); return { x: r.x + Math.sin(a) * RUN_OFF, z: r.z + Math.cos(a) * RUN_OFF };
}
function stepSaw(dt) {
  for (let i = marks.length - 1; i >= 0; i--) {
    const k = marks[i]; if ((k[1] -= dt) > 0) continue;
    marks.splice(i, 1);
    if (k[2]) { if (!k[0].down) say(k[0], k[2], k[3]); } else if (!marks.some((o) => o[0] === k[0] && !o[2])) k[0].saw = false;
  }
  for (const [id, c] of cool) {
    if (now > c.until) { cool.delete(id); const n = byId(id); if (n && (!recs.has(id) || recs.get(id).state === 'post')) face(n, 'neutral'); continue; }
    const n = byId(id); if (!n || now < c.said || talkingTo(n) || G.mode !== 'play') continue;
    if (Math.hypot(n.x - G.player.pos.x, n.z - G.player.pos.z) < 4) { c.said = now + 14; face(n, 'angry'); say(n, ownLine(n, {}, COOL), 'sad'); }
  }
}
/** One of up to four who come after the culprit, each from their own side and with their own tool. */
function comeAfter(r, dt) {
  const npc = r.npc, at = life.whereIs(r.after.p), role = r.role || HERO_DEFAULT, mine = at === G.player.pos;
  if (talkingTo(npc)) { turnTo(r, yawTo(r.x, r.z, G.player.pos.x, G.player.pos.z), dt, 8); if (npc._anim === 'run') anim(r, 'talk'); return; }
  npc._barkCd = Math.max(npc._barkCd || 0, 6);                       // no small talk now
  if (!at || now > r.after.until) { goHome(r); return; }             // the word that it is over never came
  const d = Math.hypot(at.x - r.x, at.z - r.z), to = yawTo(r.x, r.z, at.x, at.z), reach = role.range ? role.range - 1 : 1.7 + Math.min(0.5, role.reach || 0);
  if (r.gaspT > 0) { r.gaspT -= dt; turnTo(r, to, dt, 9); return; }
  if (now < r.busyT) { turnTo(r, to, dt, 9); return; }                // in the middle of their own blow
  if (d > reach + 0.15) {
    const a = yawTo(at.x, at.z, r.x, r.z) + (d < 6 ? [0, 0.7, -0.7, 1.4][r.side % 4] * 0.5 : 0);
    anim(r, 'run'); moveTo(r, at.x + Math.sin(a) * (reach - 0.2), at.z + Math.cos(a) * (reach - 0.2), AFTER, dt, 0.05);
    if (!npc.bark && Math.random() < dt * 0.25) say(npc, pick(CHASE), 'alarm');
    return;
  }
  turnTo(r, to, dt, 12);
  if (r.flinchT <= 0) anim(r, 'idle');
  if (now < r.blowAt || (mine && (now < punchAt || G.mode !== 'play'))) return;
  r.blowAt = now + (role.cd || 1.2) + 1.1; r.busyT = now + BLOW_LEAD + 0.15; r.flinchT = 0.95;
  npc._anim = r.anim = ''; anim(r, pick(role.anims || ['n1']), { once: true, restart: true }); npc._anim = 'hit';
  if (!mine) return;                                                  // the culprit's own window decides whether it lands
  punchAt = now + 0.55;
  const ax = r.x - at.x, az = r.z - at.z, l = Math.hypot(ax, az) || 1;
  throwBlow(npc, ax / l, az / l, role.range ? 2 : 3.5, PUNCH, { lesson: true, reach: role.range ? role.range + 0.8 : 0 });
}
/** A blow of theirs landed. It hurts, but they never finish anybody. */
function punch() {
  const id = activeHeroId(), h = G.party.heroes[id], full = heroStats(id).maxHp, was = h.hp;
  const n = Math.min(full * PUNCH, h.hp - full * FLOOR);
  if (n > 0) try { G.sys.combat.hurtHero({ amount: n, kind: 'env' }); } catch (_) { /* fine */ }
  beaten += Math.max(0, was - h.hp) / full;
  if (h.hp <= full * (FLOOR + 0.01) || beaten >= BEATEN) life.enough();
}
function goHome(r) { r.after = null; r.state = 'return'; r.calm = CALM_NEEDED; r.flinchT = 0; face(r.npc, 'neutral'); }
function onCalm(m, mine) {
  for (let i = blows.length - 1; i >= 0; i--) if (mine && blows[i].lesson) { try { G.sys.defence.cancelCue(blows[i].cueId); } catch (_) { /* fine */ } blows.splice(i, 1); }
  let k = 0;
  for (const id of m.l) {
    const r = recs.get(id); if (!r || r.state !== 'after' || r.after.p !== m.p) continue;
    goHome(r); if (m.w !== 'gone') later(r.npc, k++ * 0.5, pick(m.w === 'away' ? LEARNED.away : LEARNED.done), 'sad');
  }
  if (mine) for (const id of [...m.l, ...m.s]) cool.set(id, { until: now + SEEN.COOL / 1000, said: now + 8 });
}

function shovePlayer(dirX, dirZ, speed) {
  try { const pl = G.sys.player; if (pl && pl.knockback) pl.knockback(-dirX, -dirZ, speed); } catch (_) { /* no shove then */ }
}
// A villager's shove or blow is an ordinary melee blow for src/timing: the glint shows BLOW_LEAD before it lands,
// and a parry in time (or a dash) stops it. Villagers are never staggered: they are not enemies.
function throwBlow(npc, dirX, dirZ, speed, hurt, more) {
  const src = { x: npc.x, y: npc.y || 0, z: npc.z, height: 1.6, radius: 0.4 };
  let cueId = 0;
  try { const d = G.sys.defence; if (d && d.cue) cueId = d.cue({ src, inSec: BLOW_LEAD, kind: 'melee' }); } catch (_) { /* no glint then */ }
  blows.push({ src, t: BLOW_LEAD, dirX, dirZ, speed, hurt, cueId, ...more });
}
function landBlows(dt) {
  for (let i = blows.length - 1; i >= 0; i--) {
    const b = blows[i];
    b.t -= dt;
    if (b.t > 0) continue;
    blows.splice(i, 1);
    const d = G.sys.defence, p = G.player;
    try { if (d && d.cancelCue) d.cancelCue(b.cueId); } catch (_) { /* fine */ }
    if (!p || !p.pos || Math.hypot(p.pos.x - b.src.x, p.pos.z - b.src.z) > (b.reach || BLOW_REACH)) continue;   // stepped out of reach
    _bs.x = b.src.x; _bs.z = b.src.z;
    let stopped = false;
    try { stopped = !!(d && d.defend && d.defend(b.src, 'melee', _bs)); } catch (_) { /* no parry then */ }
    if (stopped || p.iframeT > 0 || G.mode !== 'play') continue;              // parried, or dashed clear
    if (b.lesson) punch(); else if (b.hurt) lightBlow(b.hurt);
    shovePlayer(b.dirX, b.dirZ, b.speed);
  }
}
function lightBlow(part) {
  const cb = G.sys.combat, h = G.party && G.party.heroes && G.party.heroes[activeHeroId()];
  if (!cb || !cb.hurtHero || !h || !(h.hp > 1)) return;
  const amount = Math.min(h.hp - 1, Math.max(3, Math.round(h.hp * part)));
  if (amount > 0) try { cb.hurtHero({ amount, kind: 'env' }); } catch (_) { /* fine */ }
}

function standDownAll() {
  for (const r of recs.values()) {
    if (r.state !== 'post') backAtPost(r);
    if (r.annoyT > 0) { r.annoyT = 0; annoyedN = Math.max(0, annoyedN - 1); }
    r.hitN = 0;
  }
  threats.length = 0; cool.clear();
  for (const k of marks) k[0].saw = false;
  marks.length = 0;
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
  get recs() { return [...recs.values()].map((r) => ({ id: r.npc.id, state: r.state, tool: r.role ? r.role.tool : '', tired: Math.round(r.tired), hitN: r.hitN, hp: life.share(r.npc.id), x: +r.x.toFixed(1), z: +r.z.toFixed(1) })); },
  get threats() { return threats.length; },
  get petBumps() { return petBumps; },
  get busy() { return busy; },
  get villageNear() { return villageNear; },
  raid, standDownAll,
};

export function init() {
  if (on_) return;
  on_ = true;
  on('enemy:despawn', ({ enemy }) => { if (guards.delete(enemy) && !guards.size) creatorCall = null; });
  on('hero:down', ({ heroId }) => { if (creatorCall?.hero === heroId) dismissGuards(); });
  for (const event of ['party:wiped', 'player:teleport', 'game:start']) on(event, dismissGuards);
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'dead') dismissGuards(); });
  life.start({ hurt: onHurt, run: onRun, fell: onFell, saw: onSaw, calm: onCalm });
  if (G.sys) G.sys.townfight = debug;
}
