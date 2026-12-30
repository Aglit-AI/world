import { cleanMessage } from '../cleanMessage.js';
import { mention } from './mention.js';
import { loadoutLock } from '../worlds/dwamptopia/equipment/loadout.js';
let retryLoadout = false;
import { receive as editRules } from './editors.js';
// =============================================================================
// World — net/index.js
// Playing together: ties the connection (link.js), the other heroes (heroes.js), the shared monsters (mobs.js) and the panel (panel.js)
// to the running game. main.js loads this file on its own and wraps every call: if anything here fails, the game goes on alone.
// =============================================================================
import { power, soloPower } from './powers.js';
import { G, C, on, emit, setMode, heroStats, heightAt, checkCond, weaponByUid, relicByUid, inWorld, questStep } from '../core.js';
import { HERO_IDS, BOSSES, WAYPOINTS, WORLD, CAMP_MAP } from '../worlds/dwamptopia/content/data.js';
import { isRanged, weaponTypeOf } from '../worlds/dwamptopia/equipment/arms.js';
import { loadHero } from '../characters/player.js';
import { atHome, goHome } from '../worlds/dwamptopia/housing/home/travel.js';
import { NET, PF, LIFT_TIME, PLAYER_STATES, ACTION_KINDS, encodeState, cleanCode, cleanText } from './protocol.js';
import { traveled, travelWait } from '../mechanics/move/cooldown.js';
import { t } from '../i18n.js';
import { createLink } from './link.js';
import { exception } from '../session.js';
import { releaseHold } from './hold.js';
import * as heroes from './heroes.js';
import * as daylight from '../rendering/daylight/index.js';
import { advance } from '../rendering/daylight/clock.js';
import * as mobs from './mobs.js';
import * as panel from './panel.js';
import { arrival, assigned, channel, clearInvitation, rememberMode, isPartyCode, validCode, label, choice, choose as keepChoice, FIRST_WAIT, nextWait } from './choice.js';
import { words } from './phrases.js';

const STEP = 1 / NET.TICK_HZ, LIFT_RANGE = 3.6, RISE = 0.95;
let ctx = null, link = null, joined = false, seq = 0, sendT = 0, lastSent = 0, profT = 0, profSig = '', env = null, own = null, noTell = false, myName = '', lift = null;
let pins = [], poseT = 0, sandbox = false, broken = 0, returning = '', host = -1;
const mutes = new Map();                                       // seat -> name of a player this window does not want to hear
// shared worlds: whether this room is one, this seat's invite ticket, who came by invite, who is hidden, and the quiet search for a world
let world = false, ticket = '', auto = false, autoT = 0, autoWait = FIRST_WAIT, told = false, held = false, waitPlay = false, lostSaid = false;
// A slow upgrade or network handover is different from the server refusing a
// full room. Only transport failures are retried early on a network wake.
let transportWait = 0, inviteT = 0;
// A reserved seat isn't an active multiplayer session. Play locally while
// the socket tries that seat, then (if necessary) the same channel.
let recovering = false, traveledWhileJoining = false, showInvite = false;
const mates = new Set(), hides = new Map();

let seatAt = null, sentAt = null;                              // the spot the room keeps while we are at home, and the last one we told it
let chatAllowed = false, globalChat = false, directChat = false, canBroadcast = false;
let pendingTrip = null, tripId = 0;
function finishTrip(wait) {
  const trip = pendingTrip;
  if (!trip) return;
  clearTimeout(trip.timer);
  pendingTrip = null;
  if (wait > 0) traveled(wait);
  if (wait === 0 && joined && G.sys.real === trip.world) {
    trip.move();
    traveled();
    sendState(false);
  } else {
    trip.cancel?.();
    emit('toast', { kind: 'warn', text: travelWait() || t('map.unavailable', 'Travel unavailable. Try again.') });
  }
}

const net = {
  requestTravel(lat, lon, move, cancel) {
    if (pendingTrip) return false;
    const id = ++tripId;
    pendingTrip = { id, move, cancel, world: G.sys.real, timer: setTimeout(finishTrip, 5000) };
    if (!link.send({ t: 'travel', id, lat, lon })) { finishTrip(); return false; }
    return true;
  },
  get live() { return joined; },
  get recovering() { return !joined && (recovering || !!transportWait || link.status === 'lost'); },
  get retrying() { return !!autoT && transportWait > 0 && link.status === 'off'; },
  homeSeat: true,                                              // one may go home from a room: the seat waits, away, where we left (creator/index.js)
  get posing() { return poseT > 0; },
  /** While the room's clock is running: the hour and day of the player's own world, which is what the save keeps (core.serialize). */
  get ownTime() { return joined ? own : null; },
  link: null, heroes, mobs,
  begin, end, leave, call, mapHtml: () => (joined ? '<div class="net-marks"></div>' : ''), eachPin,
  // for the panel
  get you() { return link.you; }, get room() { return link.room; }, get status() { return link.status; }, get sandbox() { return sandbox; }, get name() { return myName; }, get pins() { return pins; }, get lift() { return lift; }, get lock() { return link.lock; }, get hosting() { return host === link.you; },
  muted, mute, remove: (slot) => link.send({ t: 'remove', p: slot }), door: (o) => link.send({ t: 'door', ...o }), get shut() { return !!link.shut; },
  inHouse: atHome,
  party: (op, data) => joined && link.send({ t: 'party', op, ...data }),
  enterMap: started, reconnect, make, join, chat, emote, point, goTo, holdLift, helper,
  get world() { return world; }, get ticket() { return ticket; }, get choice() { return choice(); }, get seeking() { return auto && !joined; },
  get globalChat() { return globalChat; },
  get capacity() { return capacity; },
  get canBroadcast() { return joined && canBroadcast; },
  get canTalk() { return joined && chatAllowed; }, get hasMates() { return [...mates].some((s) => heroes.get(s)); }, get ears() { return ears; }, setEars,
  /** The hour, for everybody in the room. */
  setTime: (h) => joined && link.send({ t: 'time', h }),
  ride: (o) => joined && link.send({ t: 'ride', ...o }),       // my Cat Horse (src/mechanics/mount/)
  vh: (o) => joined && link.send({ t: 'vh', ...o }),           // blows at villagers (src/townlife/)
  rs: (o) => joined && link.send({ t: 'rs', ...o }),           // walls and ramps that snap (src/worlds/dwamptopia/housing/raise/)
  kv: (o) => joined && link.send({ t: 'kv', ...o }),           // the slime factory (src/kevins/)
  st: (o) => joined && link.send({ t: 'st', ...o }),           // Kaya and Toro (src/worlds/dwamptopia/settlements/strays/)
  sea: (o) => joined && link.send({ t: 'sea', ...o }),         // skiffs and ice (src/worlds/dwamptopia/geography/sailing/)
  cy: (o) => joined && link.send({ t: 'cy', ...o }),           // what I carry (src/mechanics/carry/)
  wild: (t, o) => joined && link.send({ t, ...o }),            // hits, food and my pet (src/wildlife/bond.js, pets.js)
  gear: (o) => joined && link.send({ t: 'gear', ...o }),       // making, mending and breaking (src/worlds/dwamptopia/equipment/craft/)
  inv: (o) => joined && link.send({ t: 'inv', ...o }),         // inventions (src/worlds/dwamptopia/equipment/invent/)
  hr: (o) => joined && link.send({ t: 'hr', ...o }),           // time powers (src/worlds/dwamptopia/adventure/hours/)
  isMate: (slot) => mates.has(slot), say, report, hide, hidden, choose,
  createParty: () => choose('world','Party'+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),true),
  /** Shared building in the start area (server/build.mjs): what this player changes goes to the server. */
  bld: (o) => { if (joined) link.send({ t: 'bld', ...o }); }, bldUndo: (redo) => { if (joined) link.send({ t: 'bldundo', redo: redo ? 1 : 0 }); },
  visit: (o) => joined && link.send({ t: 'visit', ...o }),     // guests at home (src/visit/)
  nameOf: (slot) => (slot === link.you ? myName : (heroes.get(slot) || {}).name || 'A friend'),
};
export function init(c) {
  ctx = c;
  link = net.link = createLink({ state, welcome, message, snapshot, closed });
  heroes.init(c, link); mobs.init(c, link); panel.init(net);
  on('action:start', acted);
  on('player:teleport', teleported);
  on('game:start', started);
  on('mode:changed', () => { if (waitPlay && playing()) started(); });
  // Send the last position under the old hero, then the new profile before
  // any movement away from the waypoint. Both use the same ordered socket.
  on('party:changing', () => { if (joined) sendState(false); });
  on('party:changed', () => { if (joined) tellGear(); profT = 0; });
  on('equip:changed', e => {
    if (joined && e?.weapon && e.heroId === G.player.heroId) { sendState(false); tellGear(); }
    profT = 0;
  });
  const resumeJoin = () => {
    if (!document.hidden && net.retrying && playing()) autoJoin();
  };
  window.addEventListener('online', resumeJoin);
  window.addEventListener('pageshow', resumeJoin);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (joined) sendState(true); }
    else resumeJoin();
  });
  setInterval(() => { if (joined && performance.now() - lastSent > 600) sendState(document.hidden); }, 500);   // frames stop in a hidden tab, the seat must not
  // the game may already be running when this file arrives
  if (G.mode !== 'boot' && G.mode !== 'title') started();
  return net;
}

// ---- who I am ------------------------------------------------------------------------------------------------------------
function prof() {
  const gear = (i) => (i ? (i.design ? [i.id, i.level, i.design] : [i.id, i.level]) : null), out = [];      // a forged weapon tells its design: the server works out its strength
  for (const id of G.party.members) { const h = G.party.heroes[id]; if (h && h.unlocked) out.push({ id, lv: h.level, w: gear(weaponByUid(h.weapon)), c: gear(relicByUid(h.relics.charm)), s: gear(relicByUid(h.relics.sigil)), sk: h.skillLv || 1, ul: h.ultLv || 1 }); }
  return out;
}
const open = () => Object.keys(BOSSES).filter((id) => { const wb = G.world.bosses[id]; return checkCond(BOSSES[id].requires) && (!wb || !(wb.kills > 0) || G.time.day - (wb.day || 0) >= (BOSSES[id].respawnDays || 1)); });
/** Camps a step of the story asks for: the room brings them back for this player. */
function need() {
  const out = [];
  for (const id in G.quests.active) { const s = questStep(id); for (const o of (s && s.objectives) || []) if (o.type === 'clearCamp' && !G.world.campsEver[o.camp]) out.push(o.camp); }
  return out;
}
/** The own house is not part of a room: whoever joins from there arrives where they had come from. */
function place() {
  const p = G.player.pos, b = G.world.ownWorld && G.world.ownWorld.back;
  if (G.sys.real) return { globe: true };
  return !atHome() ? { x: p.x, z: p.z } : Array.isArray(b) && b.length === 3 && b.every(Number.isFinite) ? { x: b[0], z: b[1] } : { x: WORLD.spawn.x, z: WORLD.spawn.z };
}
const kit = () => ({ globe: !!G.sys.real, prof: prof(), open: open(), need: need() });
const me = () => ({ ...kit(), chatOn: ears, hero: G.player.heroId, ...place() });
const playing = () => (!G.sys.real || !!G.sys.real.returnPoint) && G.mode !== 'boot' && G.mode !== 'title';

function cancelSearch() {
  clearTimeout(autoT); clearTimeout(inviteT); clearTimeout(lostT);
  autoT = inviteT = lostT = transportWait = 0;
  auto = recovering = lostSaid = false;
  returning = '';
}
function make(name, pass) {
  if (!playing()) return;
  cancelSearch(); held = true;
  myName = cleanText(panel.nameToUse(), NET.NAME_MAX) || 'Warden';
  link.open({ t: 'make', name: myName, pass: pass || undefined, clock: { h: Math.min(23.99, Math.max(0, G.time.hours)), d: Math.max(1, G.time.day | 0) }, ...me() });
}
function join(code, name, pass, mate) {
  const room = cleanCode(code);
  if (!room) { panel.said('A room code has ' + NET.CODE_LEN + ' letters. Please check it.', 'code'); return; }
  if (!playing()) return;
  if (link.status === 'lost' && room === (returning || link.room)) { link.retrySeat(); return; }
  cancelSearch(); held = true; // an explicit room must never silently fall back to public matchmaking
  myName = cleanText(panel.nameToUse(), NET.NAME_MAX) || 'Warden';
  link.open({ t: 'join', room, channel:channel(), name: myName, pass: pass || undefined, with: mate || undefined, ...me() });
}
/** A journey was opened: go back to the seat this window had, or answer an invitation. */
function started() {
  // Joining is optional. A synchronous connection failure must never be
  // mistaken for a terrain loading failure or change the selected world.
  try { startSession(); }
  catch (error) {
    exception(error, 'network');
    console.error('[net] Playing locally after a connection error', error);
    panel.connectionNotice('offline');
  }
}
function startSession() {
  if (!playing()) { waitPlay = true; return; }             // 'game:start' can come just before the mode turns to play
  waitPlay = false;
  releaseHold();
  if (joined || autoT || inviteT || link.status !== 'off') leave();
  if (choice() === 'alone') { held = true; link.leave(); panel.connectionNotice(null); return; }
  held = false;
  const kept = link.kept(), asked = cleanCode(new URLSearchParams(location.search).get('room') || '');
  if (!asked && new URLSearchParams(location.search).has('room') && !validCode(channel())) {
    keepChoice('alone');
    held = true;
    link.leave();
    panel.connectionNotice('invite');
    return;
  }
  // Never resume a public seat when Private is selected. A tab may still
  // have its own private party seat after a mobile reload.
  if (choice() === 'private') {
    if (kept && isPartyCode(kept.channel) && !!kept.globe === !!G.sys.real) keepChoice('world', kept.channel);
    else {
      net.createParty();
      showInvite = link.status === 'connecting';
      return;
    }
  }
  // An automatically assigned public channel may not have been channel 1.
  const sameChannel = kept && (kept.channel === channel() || (arrival() === undefined && Number.isInteger(kept.channel)));
  if (sameChannel && !!kept.globe === !!G.sys.real && (!asked || asked === kept.room)) { returning = kept.room; link.back(kept, { ...kit(), name: panel.nameToUse() }); return; }
  const mate = String(new URLSearchParams(location.search).get('with') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  held = false; told = false; autoWait = FIRST_WAIT;
  if (asked && mate && !validCode(channel())) { auto = false; join(asked, panel.nameToUse(), '', mate); return; }     // a friend's invite: straight into their world
  if (asked && !validCode(channel())) {
    held = true;
    inviteT = setTimeout(() => { inviteT = 0; if (playing() && link.status === 'off') panel.open(asked); }, 600);
    return;
  }
  if (choice() === 'world') autoJoin();
}
function leave() { showInvite = false; cancelSearch(); link.leave(); solo(); panel.connectionNotice(null); }
function reconnect() {
  if (link.status === 'lost') link.retrySeat();
  else autoJoin();
}
/** Into a shared world, no code, no button: the server picks one with room, or opens a new one. Never holds up the game. */
function autoJoin(createParty=false) {
  clearTimeout(autoT); autoT = 0;
  if (!playing() || joined || held || choice() !== 'world' || link.status !== 'off') return;
  auto = true;
  myName = cleanText(panel.nameToUse(), NET.NAME_MAX) || 'Warden';
  link.open({ t: 'any', channel:createParty===true ? null : arrival(), createParty:createParty===true, name: myName, clock: { h: Math.min(23.99, Math.max(0, G.time.hours)), d: Math.max(1, G.time.day | 0) }, ...me() });
  panel.refresh();
}
function later(ms) { clearTimeout(autoT); autoT = setTimeout(autoJoin, ms * (0.8 + Math.random() * 0.4)); }
function choose(c, to = channel(), createParty=false) {
  const same = channel() === to;
  if (!keepChoice(c, to)) return;
  rememberMode(c, to);
  clearInvitation();
  held = c === 'alone'; told = false; autoWait = FIRST_WAIT; transportWait = 0;
  if (held) { leave(); panel.connectionNotice('solo'); return; }
  if (c === 'world' && same && (world || returning)) {
    if (joined) return;
    // Retain the existing seat if Join is tapped while the link recovers.
    if (link.status === 'lost') { link.retrySeat(); return; }
  }
  if (joined || autoT || inviteT || link.status !== 'off') leave();
  if (c === 'world') autoJoin(createParty); else make(panel.nameToUse());
}
function solo() {
  if (!joined) return;
  finishTrip();
  joined = false; editRules(null); lift = null; pins = []; host = -1; poseT = 0;
  heroes.clear(); mates.clear();
  // Only Dream Land borrowed a room clock and replaced local enemies.
  if (own) {
    mobs.stop();
    G.time.hours = own.hours; G.time.day = own.day; own = null;
    G.env.weatherT = Math.min(G.env.weatherT, 30); env = null; daylight.room(null);
  }
  panel.refresh();
}

// ---- what the link tells us --------------------------------------------------------------------------------------------------
let lostT = 0;
/** Let link.js keep the seat and retry, but immediately release remote simulation. */
function state(status) {
  // welcome() immediately follows 'on' and refreshes with the new seat.
  // Rendering an intermediate disconnected panel also resets party UI.
  if (status === 'on') return;
  if (status === 'connecting') traveledWhileJoining = false;
  if (status === 'lost' && (joined || returning)) {
    recovering = true;
    solo();
    G.sys.real?.remember?.();
    if (!lostSaid && !lostT) lostT = setTimeout(() => {
      lostT = 0;
      if (recovering) { lostSaid = true; panel.connectionNotice('retrying'); }
    }, 5000);
    return;
  }
  panel.refresh();
}
function closed(text, code) {
  const was = joined || recovering, seeking = auto, back = !!returning;
  solo(); returning = ''; auto = false;
  showInvite = false;
  if (code==='expiredParty' || (isPartyCode(channel()) && seeking && !was && !back)) {
    cancelSearch(); held = true;
    keepChoice('alone');
    panel.connectionNotice(code==='unreachable' ? 'offline' : 'invite');
    panel.said(text,code);
    return;
  }
  if (code === 'unreachable' || code === 'lost') {
    panel.connectionNotice(!held && choice() === 'world' ? 'retrying' : 'offline');
  }
  if (held || ['other', 'removed', 'taken', 'barred', 'version', 'left'].includes(code)) {
    cancelSearch(); held = true;
    if (code !== 'unreachable' && code !== 'lost') panel.connectionNotice('solo');
    if (code === 'version') emit('world:update');
    panel.said(text, code);
    return;
  }
  const expired = (was || back) && ['seat', 'room', 'lost'].includes(code);
  if ((expired || (seeking && code === 'unreachable')) && choice() === 'world') {
    recovering = true;
    transportWait = expired ? 300 : Math.min(300000, Math.max(5000, transportWait * 2));
    told = true;
    later(transportWait);
    panel.refresh();
    return;
  }
  transportWait = 0;
  if (code === 'full') {
    panel.said(label() + ' is full. Choose another channel.', code);
    if (choice() === 'world' && !held) {
      later(autoWait); autoWait = nextWait(autoWait);
    }
    return;
  }
  if (seeking) {                                                            // no shared world now: play alone at once, say so once, try again quietly
    if (!told) { told = true; emit('toast', { text: text || 'Joining the shared world again shortly.', kind: 'warn' }); }
    later(autoWait); autoWait = nextWait(autoWait); panel.refresh(); return;
  }
  panel.said(text, code);
  if (choice() === 'world') later(was || back ? 1500 : autoWait);
  panel.refresh(); }
let connectedVersion, capacity=NET.ROOM_SEATS;
function welcome(m) {
  capacity=m.capacity||NET.ROOM_SEATS;
  if (m.version) {
    if (connectedVersion && connectedVersion !== m.version) emit('world:update');
    connectedVersion = m.version;
  }
  if (!!m.globe !== !!G.sys.real) { leave(); later(4000); return; }
  panel.resetParty();
  chatAllowed = m.canTalk === true;
  globalChat = m.globalChat === true;
  directChat = m.directChat === true;
  canBroadcast = m.canBroadcast === true;
  const again = joined || recovering || !!returning;
  if (!again && atHome()) goHome();                          // still in the own world here, so the house closes and lets go as always
  if (!G.sys.real && !joined) { own = { hours: G.time.hours, day: G.time.day }; mobs.start(); } else if (!G.sys.real) mobs.reset();
  const said = lostSaid;
  cancelSearch();
  joined = true; told = false; autoWait = FIRST_WAIT;
  if (m.channel !== undefined) assigned(m.channel);
  world = m.world === 1 || m.world === true; ticket = typeof m.ticket === 'string' ? m.ticket.slice(0, 32) : '';
  held = !world;
  host = m.host === undefined ? -1 : m.host; sandbox = !!m.sandbox; retryLoadout = false; profSig = ''; profT = 0.2;
  heroes.clear(); mates.clear(); if (!again) hides.clear();
  for (const c of m.players) if (c.p !== m.you) { const f = heroes.add(c); if (c.f) mates.add(c.p); f.hidden = hidden(c.p); } else myName = c.n;
  if (myName.endsWith('#TRAV')) {
    try { localStorage.setItem('world.guest-name', myName.split('#')[0]); } catch { /* private browsing */ }
  }
  if (chatAllowed) syncEars();
  if (!G.sys.real) setEnv(m.env);
  else if (!again) G.sys.real.arriveTogether(m.you);
  if (!G.sys.real && !atHome() && Math.hypot(m.at[0] - G.player.pos.x, m.at[2] - G.player.pos.z) > 6) {
    // A late first welcome can predate a map teleport just as a reconnect
    // can. Send the destination through Dream Land's checked travel path.
    if (again || traveledWhileJoining) teleported(); else moveHero(m.at[0], m.at[2]);
  }
  if (again) tellGear();
  if (G.mode === 'play' || G.mode === 'menu' || G.mode === 'dialogue') sendState(false);
  for (const o of m.owed || []) message(o);
  if (world && Number.isInteger(m.channel)) {
    panel.connectionNotice('public');
  } else {
    panel.connectionNotice('private');
    if (!world && (!again || said)) panel.line('You are in room ' + m.room + '.');
  }
  // Both connection notices already refresh the panel.
}
function snapshot(s) {
  if (!joined || !!s.globe !== !!G.sys.real) return;
  if (s.globe) {
    for (const row of s.players) G.sys.real.placeVisitor(row);
  } else mobs.sample(s.time, s.enemies);
  heroes.sample(s.time, s.players);
}

const HEAR = {
  party: panel.partyMessage,
  power,
  in(m) {
    const f = heroes.add(m);
    if (m.f) mates.add(m.p); else mates.delete(m.p);
    f.hidden = hidden(m.p);
    // Only a fresh seat sends "in". Welcome also carries existing players on reconnect.
    if (!m.nearby && !f.hidden && !muted(m.p)) panel.announceJoin(m.n);
    panel.refresh();
  },
  out(m) { mates.delete(m.p); const f = heroes.get(m.p); if (f && m.why!=='range') panel.line(f.name + (m.why === 'lost' ? ' lost the way.' : m.why === 'removed' ? ' was sent away.' : ' has left.')); heroes.drop(m.p); panel.refresh(); },
  idle(m) { const f = heroes.get(m.p); if (!f) return; f.idle = !!m.on; panel.refresh(); },     // shown on their name tag and in the list, not as a line each time
  edits(m) { editRules(m); panel.refresh(); },
  host(m) { host = m.p; if (m.p === link.you) panel.line('You look after the room now.'); panel.refresh(); },
  door(m) { panel.line(m.room !== m.was ? 'The room has a new code: ' + m.room + '. Only people you give it to can find it.' : m.shut ? 'Nobody new can come in now.' : 'People with the code can come in again.'); panel.refresh(); },
  prof(m) { heroes.look(m.p, m.l); },
  act(m) { heroes.act(m); },
  chat(m) { receiveChat(m, m.m, m.w); },
  say(m) { receiveChat(m, words(m.id), 'phrase'); },
  bike(m) { emit('net:bike', m); },                    // somebody holds up one of the two on bikes: src/riders/
  shape(m) { emit('net:shape', m); },                  // being a creature: src/worlds/dwamptopia/creatures/shapes/
  gest(m) { if (!muted(m.p)) emit('net:gest', m); }, gestask(m) { if (!muted(m.p)) emit('net:gest', m); }, gestno(m) { emit('net:gest', m); }, emo(m) { if (!muted(m.p)) emit('net:gest', m); },     // gestures/
  ride(m) { const f = heroes.get(m.p); if (f) f.rd = m.r || m.k?.rank ? { k: m.k, r: m.r } : null; },     // their Cat Horse: src/mechanics/mount/friends.js
  emote(m) { if (muted(m.p)) return; heroes.emote(m.p, m.id); panel.emoted(m.p, m.id); },
  travel(m) { if (pendingTrip?.id === m.id) finishTrip(m.wait); },
  tp(m) { heroes.jump(m.p, m.x, m.y, m.z); },
  map(m) { heroes.farRows(m.l); },
  env(m) { setEnv(m); },
  fix(m) { if (G.sys.real) return; if (m.tp && Math.hypot(m.x - G.player.pos.x, m.z - G.player.pos.z) > 12) emit('toast', { text: 'One moment, then try again.', kind: 'warn' }); moveHero(m.x, m.z, m.y); },
  mob: mobs.group, gone: mobs.gone, sim: mobs.sim, h: mobs.struck, hp: mobs.health, sts: mobs.statuses, foe: mobs.foe, kill: mobs.kill, camp(m) { mobs.campCleared(m); if (CAMP_MAP[m.id] && !(m.who || []).includes(link.you) && need().includes(m.id)) panel.line('Others cleared ' + CAMP_MAP[m.id].name + '. It fills up again for your story once nobody stands near it.'); }, boss: mobs.boss, lure: mobs.lured,
  mark(m) {
    // The originator already placed their pin on input. A late echo must
    // neither replay the effects nor replace their newer mark.
    if (m.p === link.you || muted(m.p)) return;
    if (G.sys.real) {
      if (!Number.isFinite(m.lat + m.lon)) return;
      G.sys.real.placeVisitor(m);
      if (Math.hypot(m.x - G.player.pos.x, m.z - G.player.pos.z) >= 500) return;
    } else if (!Number.isFinite(m.x + m.z)) return;
    pin(m.p, m.x, m.z, m.y);
  },
  revive(m) { revived(m); },
  parry(m) { emit('net:parry', m); },                  // somebody turned a blow: src/timing/
  carshiv(m) { emit('net:carshiv', m); },              // somebody holds up Carshiv: src/carshiv/
  heal(m) { emit('net:heal', m); }, healno(m) { emit('net:heal', m); },     // potions and healing skills: src/potions/
  cy(m) { emit('net:cy', m); },                        // who carries what: src/mechanics/carry/share.js
  fit(m) { emit('net:fit', m); },                      // looks, forged weapons, fishing: src/characters/wardrobe/share.js
  jichen(m) { emit('net:jichen', m); },                  // the healer's answer: src/healer/
  ff(m) { emit('net:duel', m); }, blow(m) { emit('net:duel', m); }, struck(m) { emit('net:duel', m); }, fell(m) { emit('net:duel', m); },     // friendly fire: src/duel/
  vh(m) { emit('net:vh', m); },                        // villagers' health: src/townlife/
  rs(m) { emit('net:rs', m); },                        // walls and ramps that snap: src/worlds/dwamptopia/housing/raise/
  kv(m) { emit('net:kv', m); },                        // the slime factory: src/kevins/
  st(m) { emit('net:st', m); },                        // Kaya and Toro: src/worlds/dwamptopia/settlements/strays/
  sea(m) { emit('net:sea', m); },                      // skiffs and frozen water: src/worlds/dwamptopia/geography/sailing/
  wb(m) { emit('net:wb', m); },                        // great foes together: src/worldboss/share.js
  pethealth(m) { G.sys.wildlife?.pets.hurt(m.life,m.left); },
  wild(m) { emit('net:wild', m); }, wpet(m) { const f = heroes.get(m.p); if (f) f.pt = m.k ? { k: m.k, b: m.b, life:m.life, pack:m.pack } : null; },     // wild animals and pets: src/wildlife/
  vil(m) { emit('net:vil', m); },                      // player villages: src/worlds/dwamptopia/settlements/village/
  gear(m) { emit('net:gear', m); },                    // making and mending: src/worlds/dwamptopia/equipment/craft/
  inv(m) { emit('net:inv', m); },                      // inventions: src/worlds/dwamptopia/equipment/invent/
  tr(m) { emit('net:tr', m); },                        // traps: src/trapping/
  ...Object.fromEntries(['hunt', 'hin', 'hparty', 'hhp', 'hpos', 'htg', 'hh', 'hdo', 'hend', 'hreward'].map((t) => [t, (m) => emit('net:hunt', m)])),      // great beasts together: src/hunts/
  hr(m) { emit('net:hr', m); },                        // time powers and bell yards: src/worlds/dwamptopia/adventure/hours/
  wd(m) { emit('net:wd', m); },                        // felled trees: src/wood/
  play(m) { emit('net:play', m); },                    // Merry Mead games: src/mechanics/play/
  visit(m) { emit('net:visit', m); },                  // guests at home: src/visit/
  bldmap: toBuild, bldset: toBuild, bldwho: toBuild, bldno: toBuild, bldsteps: toBuild,
  no(m) {
    if (m.code === 'loadout') {
      retryLoadout = true; profSig = ''; profT = 1;
      emit('toast', { text: m.m, kind: 'warn' }); return;
    }
    if (m.code === 'call') emit('toast', { text: m.m, kind: 'warn' }); else if (m.code === 'chat') panel.chatFailed(m.m); else if (m.code === 'phrase') panel.line(m.m); else panel.said(m.m, m.code); },
};
function message(m) {
  const fn = Object.hasOwn(HEAR, m.t) ? HEAR[m.t] : null;
  if (!fn || !joined || !link.fresh(m)) return;
  try { fn(m); } catch (err) { if (broken++ < 5) console.error('[net] could not follow "' + m.t + '":', err); }
}
/** The shared start-area map (src/buildings/construction/index.js hears it; until that has loaded it asks for the whole map itself). */
function toBuild(m) { const b = G.sys.build; if (b && b.hear) b.hear(m, net); }
const spawnFx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };

function moveHero(x, z, y) {
  noTell = true;
  try {
    if (y !== undefined && Math.hypot(x - G.player.pos.x, z - G.player.pos.z) < 12) { G.player.pos.x = x; G.player.pos.z = z; G.player.pos.y = Math.max(y, heightAt(x, z)); }
    else ctx.player.teleport(x, z);
  } finally { noTell = false; }
}
/** Every jump is told to the room before the next position, with the reason that makes it a fair one. */
function teleported() {
  if (G.sys.real || noTell || atHome()) return; // At home the seat waits where we left.
  if (!joined) {
    if (link.status === 'connecting') traveledWhileJoining = true;
    return;
  }
  const p = G.player.pos, at = (o, r) => Math.hypot(o.x - p.x, o.z - p.z) < r, m = { t: 'tp', why: 'safe', x: p.x, z: p.z };
  if (seatAt && at(seatAt, 2)) return;                        // back from home to the very spot the room still has
  if (WAYPOINTS.some((w) => at(w, 8.8))) m.why = 'lamp';
  else if (at(WORLD.spawn, 8.8)) m.why = 'home';
  else { const f = [...heroes.all()].find((q) => q.seen && at(q.pos, 8)); if (f) { m.why = 'friend'; m.p = f.slot; } else m.why = 'free'; }
  link.send(m);
}
/** To a friend's side (from the panel). */
function goTo(slot) {
  const text = travelWait();
  if (text) { emit('toast', { kind: 'warn', text }); return false; }
  const f = heroes.get(slot);
  if (!joined || !f || (G.sys.real && !f.seen) || G.mode === 'dead') return false;
  const p = f.pos;
  for (let i = 0; i < 10; i++) {
    const a = i * 0.63, x = p.x + Math.sin(a) * 2.4, z = p.z + Math.cos(a) * 2.4;
    if (heightAt(x, z) < -0.4 || !inWorld(x, z)) continue;
    if (G.sys.real) {
      const [lat, lon] = G.sys.real.visitorCoords(x, z);
      return net.requestTravel(lat, lon, () => ctx.player.teleport(x, z));
    }
    noTell = true;
    try { link.send({ t: 'tp', why: 'friend', p: slot, x, z }); ctx.player.teleport(x, z); } finally { noTell = false; }
    traveled();
    return true;
  }
  return false;
}

// ---- clock and sky: the room's, for as long as we are in it -----------------------------------------------------------------------
function setEnv(m) { env = { h: m.h, w: m.w, f: m.f, at: m.at }; daylight.room(env, () => link.now()); }
function followSky(dt) {
  if (!env) return;
  const t = G.time, e = G.env;
  let want = advance(env.h, Math.max(0, link.now() - env.at) / 1000).h, d = want - t.hours;
  if (d > 12) d -= 24; else if (d < -12) d += 24;
  if (Math.abs(d) > 0.4) t.hours = want; else t.hours = Math.min(23.9999, Math.max(0, t.hours + d * Math.min(1, dt)));
  const w = env.w[e.biome] && daylight.roomName(e.biome);      // everybody's name for it changes with the first drops, by the room's clock
  if (w && w !== e.weather) { const prev = e.weather; e.weather = w; emit('env:weather', { weather: w, prev }); }
  e.weatherT = 60;
}

// ---- my hero --------------------------------------------------------------------------------------------------------------------
function acted(ev) {
  if (!joined || G.sys.real) return soloPower(ev);
  if (!joined || !ACTION_KINDS.includes(ev.kind)) return;
  const h = HERO_IDS.indexOf(ev.heroId), p = G.player, m = { t: 'act', k: ev.kind, i: ev.kind === 'normal' || ev.kind === 'charged' ? ev.index : 0, h, y: Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw)) };
  const t = p.targetId ? ctx.enemies.byId(p.targetId) : null;
  if (t && ev.kind !== 'plunge') { m.y = Math.atan2(t.x - p.pos.x, t.z - p.pos.z); if (isRanged(weaponTypeOf(ev.heroId))) m.a = [t.x, t.y + (t.height || 1) * 0.55, t.z]; }
  if (ev.kind === 'charged' && ev.index && G.sys.spears) { const at = G.sys.spears.spot(); if (at) m.a = at; else if (t) m.a = [t.x, t.y + (t.height || 1) * 0.55, t.z]; }      // a spear in the air (spears/)
  link.send(m);
}
function sendState(away) {
  // Never send the new map's coordinates to the old room during a switch.
  if (link.status !== 'on' || !joined || link.globe !== !!G.sys.real) return;
  const p = G.player, rec = G.party.heroes[p.heroId], busy = G.mode === 'menu' || G.mode === 'dialogue', now = performance.now();
  const home = atHome();                                      // at home: the room keeps the seat, standing still where we left
  if (!home) seatAt = null; else if (!seatAt) seatAt = sentAt || { ...place(), y: p.pos.y };
  const q = seatAt || p.pos; sentAt = { x: q.x, y: q.y, z: q.z };
  const st = PLAYER_STATES.indexOf(G.mode === 'dead' ? 'dead' : p.state);
  let flags = 0;
  if (p.grounded) flags |= PF.GROUNDED;
  if (p.sprinting) flags |= PF.SPRINT;
  if (G.combat.inCombat) flags |= PF.COMBAT;
  if (busy) flags |= PF.BUSY;
  if (away || home) flags |= PF.AWAY;
  if (home) flags |= PF.HOME | PF.GROUNDED;
  if (lift && lift.k > 0) flags |= PF.LIFT;
  lastSent = now;
  link.raw(encodeState({ seq: ++seq, x: q.x, y: q.y, z: q.z, ...G.sys.real?.visitorPosition(), yaw: p.yaw, speed: home ? 0 : Math.min(25, p.speed || 0), state: st < 0 || home ? 0 : st, hero: Math.max(0, HERO_IDS.indexOf(p.heroId)),
    flags, hp: rec ? Math.max(0, Math.min(1, rec.hp / Math.max(1, heroStats(p.heroId).maxHp))) : 1, enemies: away || home || G.sys.real ? [] : mobs.rows(now) }));
}
function tellGear() {
  if (retryLoadout && loadoutLock()) return;
  const l = prof(), o = open(), n = need(), sig = JSON.stringify([l, o, n]);
  if (sig === profSig) return;
  if (profSig === '' && link.status !== 'on') return;
  if (link.send({ t: 'prof', prof: l, open: o, need: n })) { profSig = sig; retryLoadout = false; }
}

// ---- every frame (main.js) ---------------------------------------------------------------------------------------------------------
function begin(dt) {
  if (!joined) return;
  if (showInvite && G.mode === 'play' && !G.sys.enteringWorld && !G.uiHold) {
    showInvite = false;
    if (isPartyCode(channel())) emit('menu:open', { menu: 'privateParty' });
  }
  link.beginFrame();
  if (!G.sys.real) followSky(dt);
  if (poseT > 0) { poseT -= dt; if (G.player.speed > 0.6 || G.player.state !== 'ground') poseT = 0; }
}
function end(dt) {
  if (joined) {
    if (!G.sys.real) { mobs.flush(); mobs.lures(dt); }
    sendT += dt;
    if (sendT >= STEP) { sendT = Math.min(sendT - STEP, STEP); sendState(false); }
    if ((profT -= dt) <= 0) { profT = 1; tellGear(); }
    heroes.update(dt);
    if (!G.sys.real) helpUp(dt);
    for (const p of pins) p.t -= dt;
    if (pins.length && pins[0].t <= 0) pins = pins.filter((p) => p.t > 0);
  }
  panel.update(dt);
}

// ---- together ------------------------------------------------------------------------------------------------------------------------
function call(d, x, z) { return link.send({ t: 'call', d, x, z }) ? d : null; }
function muted(slot) { const f = heroes.get(slot); return !!f && mutes.get(slot) === f.name; }
function mute(slot) { const f = heroes.get(slot); if (!f) return; if (muted(slot)) mutes.delete(slot); else { mutes.set(slot, f.name); pins = pins.filter((p) => p.slot !== slot); panel.hush(slot); } if (joined) link.send({ t: 'hush', p: slot, on: muted(slot) ? 1 : 0 }); panel.refresh(); }
function receiveChat(m, text, where) {
  if (!net.canTalk || !ears || !text) return;
  text = cleanMessage(text);
  if (where === 'direct') {
    if (directChat && (m.author || !muted(m.p))) panel.direct(m, text);
    return;
  }
  if (m.author) {
    if (globalChat && m.w === 'global') panel.remoteChat(m.author, m.n, text);
  } else if (!muted(m.p)) panel.chat(m.p, text, where);
}
function chat(text) {
  const m = cleanText(text, NET.CHAT_MAX), direct = mention(m);
  if (!m || !net.canTalk || !ears || (direct ? !directChat || direct.error || direct.guide : !canBroadcast)) return false;
  return link.send({ t: 'chat', m, to: direct ? 'direct' : globalChat ? 'global' : 'near' });
}
let ears = true; // Keep the player’s choice across reconnects for this session.
function syncEars() { link.send({ t: 'ears', on: ears ? 1 : 0, global: globalChat, direct: directChat }); }
function setEars(on) { ears = !!on; if (joined) syncEars(); panel.refresh(); }
function say(id) { return net.canTalk && canBroadcast && ears && !!words(id) && link.send({ t: 'say', id }); }
/** Report a player; enough reports from different players send them out of a shared world. The reporter stops seeing and hearing them at once. */
function report(slot) {
  const f = heroes.get(slot);
  if (!f || !joined) return false;
  link.send({ t: 'report', p: slot });
  if (!muted(slot)) mute(slot);
  if (!hidden(slot)) hide(slot);
  panel.line(f.name + ' is reported and hidden for you. Thank you.');
  return true;
}
function hidden(slot) { const f = heroes.get(slot); return !!f && hides.get(slot) === f.name; }
function hide(slot) { const f = heroes.get(slot); if (!f) return; if (hidden(slot)) { hides.delete(slot); f.hidden = false; } else { hides.set(slot, f.name); f.hidden = true; } panel.refresh(); }
function emote(id) {
  if (!joined || !link.send({ t: 'emote', id })) return;
  panel.emoted(link.you, id);
  if (G.mode === 'play' && G.player.state === 'ground' && G.player.speed < 0.5) { poseT = 1.8; heroes.gesture(loadHero(G.player.heroId), id); }
}
function pin(slot, x, z, y = Math.max(heightAt(x, z), 0)) {
  pins = pins.filter(p => p.slot !== slot);
  pins.push({ slot, x, y, z, t: 14 });
  const o = { x, y, z, color: heroes.colorOf(slot) };
  spawnFx('pillar', { ...o, radius: 0.8, dur: 1.4 });
  spawnFx('ring', { ...o, radius: 2.4, dur: 0.6 });
  panel.pinned(slot);
}
/** Point at what the middle of the screen looks at, or at (x, z) from the map. */
function point(x, z) {
  if (!joined) return;
  let top;
  if (x === undefined) {
    const o = ctx.camera.position, d = ctx.camera.getWorldDirection(o.clone());
    let hit = null;
    for (let s = 4; s < 260 && !hit; s += s < 60 ? 1.5 : 4) { const px = o.x + d.x * s, py = o.y + d.y * s, pz = o.z + d.z * s; if (!inWorld(px, pz)) break; const floor = Math.max(heightAt(px,pz), 0, G.sys.climb?.solids.floor(px,pz,py+3)??-Infinity);
      if (py <= floor) { hit = [px, pz]; top=floor; } }
    if (!hit) { const p = G.player.pos; hit = [p.x + d.x * 30, p.z + d.z * 30]; }
    [x, z] = hit;
  }
  if (!inWorld(x, z)) return;
  const marker = G.sys.real ? G.sys.real.marker(x, z, top ?? heightAt(x, z)) : { x, z };
  // Give immediate feedback even during reconnect. Peers still receive
  // only marks accepted by the server's range, mute and rate checks.
  pin(link.you, x, z, top);
  if (!link.send({ t: 'mark', ...marker })) panel.line('Reconnecting. Only you can see this point.');
}
let holding = false;
function holdLift(v) { holding = v; }
/** A fallen friend can be seen from afar: a ring of light goes out from where they lie, quicker while somebody kneels there. */
let beaconT = 0;
function beacons(dt) {
  if ((beaconT -= dt) > 0) return; beaconT = lift && lift.k > 0 ? 0.55 : 1.5;
  for (const f of heroes.all()) if (f.dead && f.seen && !f.idle && Math.hypot(f.pos.x - G.player.pos.x, f.pos.z - G.player.pos.z) < 70) spawnFx('ring', { x: f.pos.x, y: f.pos.y, z: f.pos.z, radius: 2.4, dur: 0.9, color: '#ffc83a' });
}
/** Who is kneeling by me while I am down: their name, or ''. */
function helper() {
  if (G.mode !== 'dead') return '';
  for (const f of heroes.all()) if (f.seen && !f.dead && f.flags & PF.LIFT && Math.hypot(f.pos.x - G.player.pos.x, f.pos.z - G.player.pos.z) < LIFT_RANGE + 1) return f.name;
  return '';
}
/** Kneel by a fallen friend: hold the key until they stand. A blow, or a step, and it starts over. */
function helpUp(dt) {
  let best = null, bd = LIFT_RANGE;
  if (G.mode === 'play') for (const f of heroes.all()) { if (!f.dead || !f.seen || f.idle) continue; const d = Math.hypot(f.pos.x - G.player.pos.x, f.pos.z - G.player.pos.z); if (d < bd && Math.abs(f.pos.y - G.player.pos.y) < 4) { bd = d; best = f; } }
  beacons(dt);
  if (!best) { lift = null; G.player.helping = false; return; }
  if (!lift || lift.slot !== best.slot) lift = { slot: best.slot, name: best.name, k: 0, asked: 0 };
  const p = G.player, kneel = holding && p.grounded && p.state === 'ground' && p.speed < 0.6 && !(p.hitstunT > 0);      // walking off, or a blow, breaks it
  if (kneel && !lift.k) p.yaw = Math.atan2(best.pos.x - p.pos.x, best.pos.z - p.pos.z);
  lift.k = kneel ? lift.k + dt / LIFT_TIME : 0; p.helping = kneel;
  if (lift.k >= 1) { lift.k = 0.001; link.send({ t: 'revive', p: best.slot }); }
}
function revived(m) {
  const f = heroes.get(m.p), by = m.by === link.you ? myName : (heroes.get(m.by) || {}).name || 'A friend', p = m.p === link.you ? G.player.pos : f && f.pos;
  if (p) { spawnFx('pillar', { x: p.x, y: p.y, z: p.z, radius: 1, dur: 0.9, color: '#ffc83a' }); spawnFx('ring', { x: p.x, y: p.y, z: p.z, radius: 3, dur: 0.6, color: '#ffc83a' }); }
  if (m.p === link.you) {
    if (G.mode !== 'dead') return;
    ctx.combat.reviveAll(0.4); G.player.iframeT = Math.max(G.player.iframeT || 0, 2); G.player.riseT = RISE;
    setMode('play'); emit('toast', { text: by + ' lit your dwamp again.', kind: 'reward' });
  } else if (f) f.riseT = RISE;
  if (m.p !== link.you && f) panel.line(by + ' helped ' + f.name + ' up.');
}
/** Pins for the small map: friends, then pointers. */
function eachPin(fn) {
  for (const f of heroes.all()) if (f.seen || f.far) fn(f.pos.x, f.pos.z, heroes.playerMapColor, false);
  for (const p of pins) fn(p.x, p.z, heroes.colorOf(p.slot), true);
}
