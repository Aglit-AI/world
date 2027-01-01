// =============================================================================
// Lumenreach: Shards of the Hollow Sky — main.js
// Entry point: boot order, renderer, the frame loop, pause rules, save / load
// and the title -> game -> title flow. Contains no gameplay (see CONTRACT §8).
// =============================================================================
import * as THREE from 'three';
// Only the dedicated Chrome QA frame gets a disposable solo journey.
// Never fall back to ordinary play if the frame lost its storage isolation.
const guestQA=(location.origin==='http://localhost:8801'||location.origin==='https://world.dev.aglit.ai') &&
  window!==window.top &&
  (window.name==='world-guest-qa'||document.referrer===location.origin+'/src/guestQA.html');
// Only the existing isolated guest review frame. Never cap a player's game.
const sessionQuery=new URLSearchParams(location.search);
const requestedFPS=Number(sessionQuery.get('fps'));
// Permit the idle-review rate and above only on the isolated guest frame.
const sessionFPS=Number.isInteger(requestedFPS)&&requestedFPS>=(guestQA?6:10)&&requestedFPS<=120?requestedFPS:Infinity;
const economyQA=guestQA&&sessionQuery.get('qaRate')!=='full';
let reviewActiveUntil=0;
if(guestQA){
  if(window.credentialless!==true||!document.getElementById('dev-version')||
     !/^\/v\/[a-f0-9]{10}\/src\/main\.js$/.test(new URL(import.meta.url).pathname))
    throw Error('QA requires a credentialless Dev frame');
  // Defense in depth for optional tools. This realm only reads data and
  // assets. Keep the real guest status check and never send a save or survey.
  const read=window.fetch.bind(window);
  window.fetch=async (input,options)=>{
    const url=new URL(input instanceof Request?input.url:input,location.href);
    const method=options?.method||(input instanceof Request?input.method:'GET');
    if(!/^(GET|HEAD)$/i.test(method)||
       (url.origin===location.origin&&(/^\/save(?:\/|$)/.test(url.pathname)||
        (url.pathname.startsWith('/auth/')&&url.pathname!=='/auth/status'))))
      throw Error('Read-only QA preview');
    return read(input,{...options,credentials:'omit'});
  };
  window.WebSocket=class { constructor(){throw Error('QA is offline for multiplayer')} };
  choose('alone');
  if(economyQA){
    const wake=()=>{reviewActiveUntil=performance.now()+8000};
    wake();
    for(const event of ['pointerdown','pointermove','keydown','wheel','focus'])
      window.addEventListener(event,wake,{capture:true,passive:true});
  }
}
// Mark an isolated hosted guest as read only without enabling live reload.
// Keep pinned captures and isolated hosted guests on their original build.
if(guestQA)globalThis.worldPreview={revision:0,guestQA:true,economyQA};
const sharedPreview=location.origin==='https://world.dev.aglit.ai'&&!guestQA&&!sessionQuery.has('qaVersion');
if((sharedPreview||['localhost','127.0.0.1','[::1]'].includes(location.hostname))&&document.getElementById('dev-version')){
  if(!guestQA)globalThis.worldPreview={revision:0,sharedPreview};
  if(!sessionQuery.has('qaVersion'))
    import('./worldPreview.js').then(m=>m.watch(globalThis.worldPreview,core.G)).catch(console.warn);
  else if(sessionQuery.get('dev')==='1')
    import('./worldPreview.js').then(m=>m.observeBuild()).catch(console.warn);
}else if(location.origin==='https://world.dev.aglit.ai'&&document.getElementById('dev-version')&&
  sessionQuery.get('dev')==='1'){
  // Only opt-in Dev styles. No scene swaps or navigation.
  import('./worldPreview.js').then(m=>m.observeBuild()).catch(console.warn);
}
import * as core from './core.js';
import { t as translate } from './i18n.js';
import { registerOffline } from './offline-client.js';
import { stability, prepareRecovery } from './session.js';
import { account, dreamSelected, check as checkAccount } from './account.js';
import { choice, choose, channel } from './net/choice.js';
import { compactGraphics, recordCost } from './rendering/quality/index.js';
import './mechanics/gestures/first.js';   // the open row of faces gets its number keys first
import './worlds/dwamptopia/geography/lands/shape.js';   // the wide world (WORLD.md): the ground outside the first island
import * as data from './worlds/dwamptopia/content/data.js';
import * as world from './worlds/dwamptopia/geography/world.js';
import * as veyrhowl from './worlds/dwamptopia/creatures/veyrhowl.js';
import * as slimes from './worlds/dwamptopia/creatures/slimes.js';
import * as pet from './pets/index.js';           // the player's own slime
import * as mount from './mechanics/mount/index.js';       // everybody's own Cat Horse (MOUNT.md)
import * as gear from './worlds/dwamptopia/equipment/gear.js';               // strength from built gear instead of levels (GEAR.md)
import * as appearance from './characters/appearance.js';
import * as titlepick from './characters/titlepick.js';
import * as titlecast from './characters/titlecast.js';
import * as trybox from './ui/trybox.js';
import * as stage from './rendering/environment/stage.js';   // light, post chain and the painted world
import * as climb from './mechanics/climb/index.js';
import './worlds/dwamptopia/settlements/rachel/look.js';                       // Professor Rachel's body and table
import * as player from './characters/player.js';
import * as input from './mechanics/controls/input.js';
import * as combat from './worlds/dwamptopia/battles/combat.js';
import * as enemies from './worlds/dwamptopia/creatures/enemies.js';
import * as fx from './rendering/fx.js';
import * as epic from './worlds/dwamptopia/battles/epic/index.js';
import * as audio from './audio/audio.js';
import * as quests from './worlds/dwamptopia/adventure/quests.js';
import * as ui from './ui.js';
import { worldLink } from './ui/worldLinks.js';
import { initHunts, updateHunts } from './worlds/dwamptopia/creatures/hunt.js';

const { G, C, on, emit, setMode } = core;

const PIXEL_RATIO = { high: 2, medium: 1.5, low: 1 };
const HITSTOP_SCALE = 0.08;        // speed of actors while a heavy hit freezes the action
const SAVE_THROTTLE_MS = 2000;

let renderer = null, scene = null, camera = null, canvas = null;
let started = false;               // a game has been started or continued this session
let hotData = null;                // state handed over by the host when it reloads the page
let adventure = null;              // immutable return point while exploring Full World

// -----------------------------------------------------------------------------
// 1. SMALL HELPERS
// -----------------------------------------------------------------------------
const failed = Object.create(null);
/** Run one module step. The first error of each module is logged; the loop always survives. */
let measuring=null;
function guard(name, fn, arg) {
  const profile=measuring,start=profile?performance.now():0;
  if(profile&&name==='real world')profile.beginWorld(start);
  try { fn(arg); } catch (err) {
    if (!failed[name]) { failed[name] = true; stability.exception(err); console.error('[main] ' + name + ' failed:', err); }
  }
  if(profile){
    const end=performance.now(),ms=end-start;
    if(name==='real world')profile.finishWorld(end);
    profile.guarded+=ms;
    if(name==='render')profile.render+=ms;
    else if(name==='ui')profile.ui+=ms;
    else if(ms>profile.slowest){profile.slowest=ms;profile.step=name}
  }
}
/** Let the browser paint. A timer, not requestAnimationFrame, so boot also finishes in a background tab. */
const breathe = () => new Promise((done) => setTimeout(done, 16));

/** Replace the boot card's progress bar with a plain explanation. */
function bootFailure(text) {
  const label = document.getElementById('boot-label');
  const bar = document.querySelector('#boot-screen .boot-bar');
  if (bar) bar.style.display = 'none';
  if (label) label.textContent = text;
}

// -----------------------------------------------------------------------------
// 2. RENDERER
// -----------------------------------------------------------------------------
let graphicsLost = false;
function createRenderer() {
  canvas = document.getElementById('game-canvas');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(C.CAM_FOV, 1, 0.25, 1500);
  G.three.renderer = renderer; G.three.scene = scene; G.three.camera = camera; G.three.canvas = canvas;
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    graphicsLost = true;
    if (started) save(true);
    stability.graphicsLost();
    const notice = document.createElement('div');
    notice.id = 'graphics-recovery';
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#1e1a3a;color:white';
    notice.textContent = 'Restoring graphics…';
    document.body.appendChild(notice);
  });
  // three.js restores its own context first. Other listeners repaint the
  // procedural textures before the next frame. Never reload the journey.
  canvas.addEventListener('webglcontextrestored', () => {
    graphicsLost = false;
    lastT = performance.now(); nextFrame = 0;
    document.getElementById('graphics-recovery')?.remove();
    resize();
  });
  stage.attach(renderer, scene, camera, G.settings.quality);
  resize();
}
function resize() {
  if (!renderer || graphicsLost) return;
  // The canvas tracks the visible viewport as Safari shows its browser bars.
  const w = Math.max(1, canvas.clientWidth || window.innerWidth);
  const h = Math.max(1, canvas.clientHeight || window.innerHeight);
  stage.resize(w, h, PIXEL_RATIO[G.settings.quality] || 2);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

// -----------------------------------------------------------------------------
// 3. SAVE
// -----------------------------------------------------------------------------
let lastSaveAt = -1e9, saveQueued = false, autosaveT = 0, nextFlightFix = 0;
let memSave = null;                // the latest save, held here only while the browser refuses to store it
const continueSave = () => memSave || core.loadFromStorage() || hotData;
const canSave = () => (!G.sys.real || !!G.sys.real.returnPoint) && started && G.mode !== 'boot' && G.mode !== 'title';

/** Write the save now, or (unless `now`) at most once per SAVE_THROTTLE_MS with a trailing write. */
function save(now) {
  if (!canSave()) return;
  if (!now && performance.now() - lastSaveAt < SAVE_THROTTLE_MS) { saveQueued = true; return; }
  saveQueued = false; autosaveT = 0;
  lastSaveAt = performance.now();
  G.sys.real?.remember();
  memSave = core.saveToStorage() ? null : core.serialize();
}

// Native warm launches and pasted party views use the same path. Reboot the
// session even for fragment-only changes so a prior room cannot win at boot.
window.__agliticaOpenLink = value => {
  const link = worldLink(value);
  if (!link || guestQA || G.sys.enteringWorld) return false;
  try {
    if (started) {
      if (!canSave()) return false;
      save(true);
    }
    if (memSave) return false;
    stability.clearCheckpoint();
    history.replaceState(null, '', link.url.href);
    location.reload();
    return true;
  } catch { return false; }
};
window.addEventListener('hashchange', () => {
  if (/^#(?:party|secret|channel)=/.test(location.hash)) window.__agliticaOpenLink(location.href);
});

// -----------------------------------------------------------------------------
// 4. TITLE -> GAME -> TITLE
// -----------------------------------------------------------------------------
function startGame(saveData, returning = false) {
  // Settings changed on the title screen are newer than the copy inside the save.
  const settings = Object.assign({}, G.settings);
  const loaded = !!saveData && core.applySave(saveData);
  if (!loaded) core.newGame();
  Object.assign(G.settings, settings);
  if (!started) core.installHotSnapshot(core.serialize);
  started = true;
  autosaveT = 0; saveQueued = false;
  G.time.hitstop = 0;
  emit('game:start', { isNew: !loaded, returning });
  setMode('play');
}
function visitEarth({ real, destination, recover = false, link = null }) {
  if (G.sys.real || (G.mode !== 'play' && G.mode !== 'title')) return;
  const direct = G.mode === 'title';
  if (!direct) {
    const checkpoint = core.serialize();
    if (!core.isUsableSave(checkpoint)) {
      emit('toast', { text: 'Cannot save your return point yet. Try again in World.', kind: 'warn' });
      return;
    }
    save(true);
    adventure = checkpoint;
  }
  try {
    // Coordinate links start with the same character selection, without joining
    // a multiplayer room for one frame or replacing the stored adventure.
    if (G.sys.earth?.suspend) guard('suspend Dream Land', G.sys.earth.suspend);
    real.activate();
    document.documentElement.classList.add('exploring-earth');
    if (direct) { startGame(continueSave(), recover); adventure = core.serialize(); }
    real.enter(destination, adventure.player, {hours:adventure.time.hours,day:adventure.time.day,env:adventure.env}, link);
    if (direct && destination?.home && !link) titlecast.enterFromTitle(real.loginView);
    save(true);
  } catch (err) {
    stability.exception(err, 'world');
    console.error('[Full World] entering failed', err);
    if (G.sys.real) {
      guard('leave failed World entry', G.sys.real.deactivate);
      document.documentElement.classList.remove('exploring-earth');
    }
    if (direct) {
      started = false;
      adventure = null;
      setMode('title');
      emit('boot:ready', { hasSave: !!continueSave() });
    } else if (adventure) startGame(adventure, true);
    emit('toast', { text: 'Full World could not load. Please try again.', kind: 'warn' });
  }
}
function quitToTitle() {
  if(G.sys.real){save(true);stability.clearCheckpoint();location.reload();return}
  if (G.sys.net) guard('net leave', G.sys.net.leave);
  save(true);
  enemies.clearAll();
  stability.clearCheckpoint();
  setMode('title');
  emit('boot:ready', { hasSave: !!continueSave() });
  if (memSave) emit('toast', { text: 'This browser blocks saving. Your journey is kept until you close the page.', kind: 'warn' });
}
/** A free, walkable spot a couple of metres from (x, z). */
const _spot = { x: 0, z: 0, hit: false };
function besideOf(x, z, out) {
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + i * 0.52, px = x + Math.sin(a) * 2.4, pz = z + Math.cos(a) * 2.4;
    world.resolveCircle(px, pz, C.HERO_RADIUS + 0.1, _spot);
    if (_spot.hit || core.slopeAt(px, pz) > 0.6 || core.heightAt(px, pz) < 0.3) continue;
    out.x = px; out.z = pz;
    return out;
  }
  out.x = x; out.z = z;
  return out;
}
/** After a wipe: wake at the last Waylamp with everyone at half health. */
function respawn() {
  if (G.mode !== 'dead') return;
  const lamp = data.WAYPOINT_MAP[G.world.lastWaypoint], spawn = data.WORLD.spawn;
  combat.reviveAll(0.5);
  if (G.sys.real) G.sys.real.respawn();
  else if (lamp) {
    const s = besideOf(lamp.x, lamp.z, { x: 0, z: 0 });
    player.teleport(s.x, s.z, core.yawTo(lamp.x, lamp.z, s.x, s.z));
  } else player.teleport(spawn.x, spawn.z, spawn.yaw);
  setMode('play');
  save();
}

// -----------------------------------------------------------------------------
// 5. FRAME LOOP (order fixed by CONTRACT §8)
// -----------------------------------------------------------------------------
let openingPainted = false;
let lastChatDraw = -Infinity;
const draw = dt => {
  // Leave GPU time for on-device inference without slowing input or network simulation.
  if (G.mode === 'dialogue' && G.sys.talk?.replying?.()) {
    const now = performance.now();
    if (now - lastChatDraw < 100) return;
    lastChatDraw = now;
  }
  if (G.sys.space && !(G.mode === 'menu' && G.menu === 'character')) return G.sys.space.draw(renderer,scene,camera);
  if (G.mode === 'menu' && G.sys.fittingRoom?.draw(renderer)) return;
  if (G.mode==='title' && G.sys.titlepick?.fittingView(renderer, stage.renderPortrait)) return;
  const subject = G.mode === 'title' ? G.sys.titlepick?.portraitGroup?.() : null;
  if (G.sys.real?.underwater && (G.mode === 'play' || G.mode === 'menu' || (G.mode === 'dialogue' && G.dialogue.id === 'world_species')))
    return G.sys.real.underwater.draw(renderer,G.mode==='play'?dt:0,stage.render);
  if (stage.render(dt, G.sys.real?.capturePreview, subject, G.mode === 'title' && !started)) {
    openingPainted = true;
    // stage.render returns true only after a normal draw, never on a skipped frame.
    ui.releaseArrivalChart?.();
    G.sys.real?.tours?.capture();
    if (G.mode === 'play') globalThis.worldPreview?.agentFrame?.(canvas);
  }
};
/** The tending view of the homestead. True when it placed the camera this frame. */
function homeCamera(dt) { let ok = false; guard('home camera', (d) => { ok = G.sys.home.camera(d); }, dt); return ok; }

function frame(rawDt) {
  const dt = Math.min(rawDt, C.MAX_DT), T = G.time;
  // Retain elapsed physical time on slow displays without extending
  // combat, animation or horizontal collision steps.
  T.fallDt=G.sys.real&&!document.hidden?Math.min(.35,rawDt):dt;
  const net = G.sys.net, live = !!(net && net.live);        // in a shared room (src/net/) nothing may stop or slow the world for the others
  const frozen = G.mode === 'menu' && !live;
  T.frame++;
  if (!frozen) {
    T.dt = dt; T.now += dt;
    if (G.mode === 'play' || G.mode === 'dialogue') T.playSec += dt;
  }
  const sdt = dt * T.scale * (T.hitstop > 0 ? HITSTOP_SCALE : 1);
  if (!frozen && T.hitstop > 0) T.hitstop = Math.max(0, T.hitstop - dt);

  // G.mode can change inside any step (a line of dialogue opens, the party falls), so it is re-read every time.
  guard('input', input.update, dt);
  // Space uses the normal play HUD and input. Leave the parked Earth player
  // out of locomotion, combat and interactions while keeping the room connected.
  const examining = G.mode === 'dialogue' && G.dialogue.id === 'world_species';
  if (G.sys.space && (G.mode === 'play' || G.mode === 'menu' || examining)) {
    if (net) guard('net begin', net.begin, dt);
    if (examining) guard('dialogue', quests.updateDialogue, dt);
    else if (G.mode === 'play' && !G.uiHold) guard('space input', G.sys.space.input, dt);
    if (net) guard('net end', net.end, dt);
    guard('audio', audio.update, dt);
    guard('ui', ui.update, dt);
    guard('render', draw, dt);
    guard('input end', input.endFrame);
    if (G.mode==='play'&&!G.uiHold) autosaveT += dt;
    if (autosaveT >= C.AUTOSAVE_SEC) save(true);
    else if (saveQueued) save(false);
    if (G.sys.space && T.now >= nextFlightFix) {
      nextFlightFix=T.now+2;
      G.sys.real?.remember();
    }
    return;
  }
  if (G.sys.space) G.sys.space.close();
  if (G.sys.raise) guard('raise input', G.sys.raise.input, dt);            // raise/: walls, floors, ramps and roofs that snap (RAISE.md)
  if (G.sys.carry) guard('carry input', G.sys.carry.input, dt);              // carry/: attack throws while carrying (TEAMS.md)
  if (G.sys.fishing) guard('fishing', G.sys.fishing.input, dt);            // fishing/: cast, strike, reel (TEAMS.md)
  const home = G.sys.home;                                  // the homestead (src/home/), when it loaded
  if (home) guard('home input', home.input, dt);
  if (G.sys.build) guard('build input', G.sys.build.input, dt);   // build/: shared building in the start area (BUILD.md)
  if (net) guard('net begin', net.begin, dt);
  const exploring = !!G.sys.real;
  // Preserve the aircraft action before clearing combat inputs on Earth.
  G.intent.trackAircraft=exploring&&G.mode==='play'&&G.player.state==='glide'&&G.intent.lockOn;
  // Fishing and placement can use a tap. No combat action should follow it
  // on Earth, whether it came from touch, keyboard, mouse or controller.
  if (exploring) {
    const it = G.intent;
    it.attack = it.attackHeld = it.attackReleased = it.skill = it.ult = it.lockOn = false;
    it.attackHeldT = 0;
  }
  const environmentStart = performance.now();
  if (G.mode !== 'menu' || live) guard('world', world.update, dt);
  if (G.sys.weather && (G.mode !== 'menu' || live)) guard('weather', G.sys.weather.update, dt);   // weather/: the forecast, puddles, petals (WEATHER.md)
  recordCost('sky & weather', environmentStart);
  if (home && (G.mode !== 'menu' || live)) guard('home', home.update, dt);
  if (G.sys.build && (G.mode !== 'menu' || live)) guard('build', G.sys.build.update, dt);
  if (G.sys.visit) guard('visits', G.sys.visit.update, dt);      // visit/: guests at home (HOME.md)
  if (G.sys.homemade && (G.mode !== 'menu' || live)) guard('own world', G.sys.homemade.update, dt);
  if (G.sys.sea) guard('sea', G.sys.sea.update, dt);        // sea/: skiffs, ice and the islets (SEA.md)
  if (G.sys.invent && (G.mode !== 'menu' || live)) guard('invent', G.sys.invent.input, dt);   // invent/: inventions run, riders sit (INVENT.md)
  if (G.sys.hours) guard('hours input', G.sys.hours.input, dt);   // hours/: the hour bell takes click and Q, E while it is out (HOURS.md)
  if (G.mode === 'play' || G.mode === 'dialogue' || G.mode === 'dead' || (live && G.mode === 'menu')) guard('player', player.update, sdt);
  // A time stop holds hostile simulations only. Heroes, camera, input, networking
  // and the combat resolver keep running, so strikes can still land.
  const stopped = exploring || T.frozenUntil > T.now;
  if (!stopped && (G.mode === 'play' || live)) guard('enemies', enemies.update, live ? dt : sdt);
  if (!stopped && (G.mode === 'play' || live)) guard('veyrhowl', veyrhowl.update, live ? dt : sdt);
  if (slimes.all().length && (G.mode === 'play' || G.mode === 'dialogue')) guard('slimes', slimes.update, dt);
  guard('pet', pet.update, dt);
  guard('mount', mount.update, dt);
  if (G.sys.wildlife) guard('wildlife', G.sys.wildlife.update, dt);
  if (!exploring && G.sys.village) guard('village', G.sys.village.update, dt);
  if (G.sys.strays) guard('strays', G.sys.strays.update, dt);   // strays/: Kaya and Toro (STRAYS.md)
  if (G.sys.carry) guard('carry', G.sys.carry.update, dt);
  if (!exploring && G.sys.potions) guard('potions', G.sys.potions.update, dt);
  if (G.sys.craft) guard('craft', G.sys.craft.update, dt);
  if (!exploring && G.sys.duel) G.sys.duel.update();                                       // friendly fire
  if (!stopped) guard('hunts', updateHunts, sdt);
  if (G.mode === 'play' || live) guard('combat', combat.update, sdt);
  if (!exploring && G.sys.timing) guard('timing', G.sys.timing.update, dt);
  if (!stopped && G.sys.worldboss) guard('worldboss', G.sys.worldboss.update, sdt);
  if (!stopped && G.sys.monsters) guard('monsters', G.sys.monsters.update, sdt);
  if (!stopped && G.sys.heights) guard('heights', G.sys.heights.update, sdt);
  if (!exploring && G.sys.temples) guard('temples', G.sys.temples.update, sdt);
  if (G.sys.talk) guard('talk', G.sys.talk.update, dt);
  if (G.mode === 'play' || G.mode === 'dialogue') guard('quests', quests.update, dt);
  else if (live && G.mode === 'menu') guard('people', quests.people, dt);        // a shop is open in a shared room: whoever sells keeps moving
  if (G.sys.healer) guard('healer', G.sys.healer.update, dt);   // healer/: Jichen (JICHEN.md)
  if (G.sys.cafe) guard('cafe', G.sys.cafe.update, dt);   // cafe/: steam, chairs and the counter of Seb's Cafe
  if (G.sys.vik) guard('vik', G.sys.vik.update, dt);   // vik/: steam and a welcome at The Open Secret
  if (!exploring && G.sys.folk) guard('folk', G.sys.folk.update, dt);   // after quests, which turns and animates people in place
  if (!exploring && G.sys.carshiv) guard('carshiv', G.sys.carshiv.update, dt);   // carshiv/: runs through the village, late for something
  if (G.sys.chapel) guard('chapel', G.sys.chapel.update, dt);   // chapel/: window light, bell, a word for whoever comes in
  if (net) guard('net end', net.end, dt);
  if (G.sys.invent && (G.mode !== 'menu' || live)) guard('invent late', G.sys.invent.update, dt);
  if (G.sys.hours) guard('hours', G.sys.hours.update, dt);
  if (G.sys.raise) guard('raise', G.sys.raise.update, dt);
  if (G.sys.gestures) guard('gestures', G.sys.gestures.update, dt);   // gestures/: holding and using things, gestures, the wheel (GESTURES.md)
  if (!exploring && G.sys.trapping) guard('trapping', G.sys.trapping.update, dt);   // trapping/: traps and what they hold (TRAPPING.md)
  if (!exploring && G.sys.spears) guard('spears', G.sys.spears.update, dt);
  if (G.sys.carry) guard('carry late', G.sys.carry.late, dt);   // carry/: what friends hold, after they moved
  if (G.sys.sea) guard('sea late', G.sys.sea.late, dt);     // everybody aboard sits where the skiff is drawn
  if (G.sys.wood) guard('wood', G.sys.wood.update, dt);   // wood/: felling trees (WOOD.md)
  if (G.mode !== 'menu' || live) {
    guard('fx', fx.update, dt);
    if (!(home && home.tending && homeCamera(dt)) && !(G.sys.build && G.sys.build.camera(dt))) guard('camera', player.updateCamera, dt);
    if (!exploring && G.sys.temples) guard('temple camera', G.sys.temples.frame, dt);     // its walls, after the camera has moved
    guard('title cast', titlecast.update, dt);
  }
  guard('pet page', pet.frame, dt);                         // changing its look: its own camera, after the game's
  guard('mount page', mount.frame, dt);
  guard('player appearance', appearance.update, dt);
  if (!exploring) guard('hunts late', updateHunts.late, dt);
  if (G.sys.earth) guard('earth', G.sys.earth.update, dt);  // also hides the far islands during geographic travel
  else if (G.sys.real) guard('real world', G.sys.real.update);
  guard('epic', epic.update, dt);                           // epic/: the spectacle of great fights, after the camera (src/worlds/dwamptopia/battles/epic/EPIC.md)
  if (!exploring && G.sys.timing) guard('answer view', G.sys.timing.view, dt);   // timing/: in on the hero and the foe after a parry
  guard('audio', audio.update, dt);
  guard('ui', ui.update, dt);
  guard('render', draw, dt);
  guard('input end', input.endFrame);

  if (G.mode === 'play') {
    autosaveT += dt;
    if (autosaveT >= C.AUTOSAVE_SEC) save(true);
  }
  if (saveQueued) save(false);
}

let lastLiveFrame = -Infinity;
let lastT = 0, drivenT = -1e9;     // drivenT: when a test last stepped the game by hand (__dbg.step)
/** Frames per second to aim for: the player's limit, and far fewer when little is to be seen. */
function frameLimit(t) {
  // Keep the frame cadence through a brief reconnect, without treating a
  // disconnected seat as live for simulation, input or menu pause rules.
  const net=G.sys.net;
  if(net?.live)lastLiveFrame=t;
  const keepPace=net?.live||(G.sys.real&&G.mode==='play'&&net?.recovering&&t-lastLiveFrame<10000);
  const requested=keepPace?Math.max(24,sessionFPS):sessionFPS;
  let cap = Math.min(requested,G.settings.fps === 'max' ? 1000 : Number(G.settings.fps) || 60);
  if(economyQA){
    if(!document.hasFocus()&&!document.pointerLockElement){
      // Keep quality's requestedCap in sync with the actual guest cadence.
      const background=Math.min(cap,3);
      return G.sys.quality?.frames(background,t)??background;
    }
    cap=Math.min(cap,t<reviewActiveUntil?24:6);
  }
  if (t - drivenT < 120000 && !document.hasFocus()) return 2;          // a test tab in the background: it draws its own frames
  // Visible background windows still receive animation frames on macOS.
  // Preserve the network simulation cadence when sharing a room.
  if (!document.hasFocus() && !keepPace && !document.pointerLockElement)
    return Math.min(cap, G.mode === 'title' ? 3 : 8);
  return G.sys.quality ? G.sys.quality.frames(cap, t) : cap;            // fewer in menus, on the title and behind another window (src/rendering/quality/)
}
let nextFrame = 0, lastLimit = 0;
document.addEventListener('visibilitychange', () => { nextFrame = 0; });
function loop(t) {
  requestAnimationFrame(loop);
  if (graphicsLost || t <= lastT) return;
  const limit = frameLimit(t), interval = 1000 / limit;
  // Retain the fractional remainder on displays whose refresh rate isn't a multiple of the cap.
  if (lastLimit !== limit || t - nextFrame >= interval) nextFrame = t;
  lastLimit = limit;
  if (t + Math.min(2, interval * 0.15) < nextFrame) return;
  nextFrame += interval;
  const raw = (t - lastT) / 1000;
  lastT = t;
  if (document.hidden || !(raw > 0)) return;   // the clock stands still while the tab is hidden
  const start=reviewMeter?performance.now():0;
  if(reviewMeter){
    measuring=G.sys.guestFrameCosts;
    // Attribute synchronous calls only. Music can request the same index.
    measuring.visitMs=measuring.roadMs=measuring.indexMs=measuring.visitIndexMs=measuring.indexRuns=0;
    measuring.contactMs=0;
    measuring.titlePrep=measuring.titleFacades=measuring.titleGround=0;
    measuring.castAnimation=measuring.castCamera=measuring.castPicker=measuring.castPet=0;
    measuring.roadSlices.fill(0);
    measuring.worldParts.clear();
    measuring.timingArrivals=true;
  }
  frame(raw > 0.5 ? 1 / 60 : raw);
  if(measuring)measuring.timingArrivals=false;
  measuring=null;
  if(reviewMeter)reviewMeter(t,performance.now()-start);
}

// Local, opt-in readout of actual synchronous work. No telemetry or storage.
const reviewMeter=guestQA&&sessionQuery.get('meter')==='1'?(()=>{
  const label=document.createElement('output');
  label.style.cssText='position:fixed;bottom:2px;right:4px;background:#101722e0;color:white;padding:4px;z-index:2147483647;pointer-events:none;font:12px monospace';
  label.style.whiteSpace='pre-line';
  label.style.maxWidth='calc(100vw - 16px)';
  document.body.appendChild(label);
  // Attribute the single slowest synchronous frame, not independent
  // subsystem maxima. NPC creation is included in the quests step.
  // No identity, coordinates, history or network output.
  const sample={npc:0,builds:0,render:0,ui:0,guarded:0,step:'',slowest:0,
    loadArea:guestQA&&location.origin==='http://localhost:8801'&&sessionQuery.get('loadArea')==='1'};
  // Ends of contiguous synchronous intervals inside real.update's roads.follow.
  // No player, scene, tile, coordinate or block references.
  const roadNames=['entry','traffic','sources','tiles','decks','outlines','queue','houses','planting',
    'sites','shells','street','trees','buildings','bake','lighting','finish','swap','tail','fallback'];
  const queueNames=['scan','shops','canopy','fits','remove'];
  // Slot 6 is the scan remainder. Slots 20–23 contain its four named subpasses.
  const slices=sample.roadSlices=new Float64Array(roadNames.length+queueNames.length-1);
  let roadClock=0;
  sample.beginRoad=t=>{roadClock=t};
  sample.endRoad=(i,t=performance.now())=>{slices[i]+=t-roadClock;roadClock=t};
  // Partition the exact guard interval, including early returns and the tail.
  // Only fixed code labels and elapsed times survive until the next frame.
  const worldParts=sample.worldParts=new Map();
  let phase,stamp;
  function worldMark(next,t=performance.now()){
    worldParts.set(phase,(worldParts.get(phase)||0)+t-stamp);
    stamp=t;phase=next;
  }
  sample.beginWorld=t=>{phase='entry';stamp=t;sample.worldMark=worldMark};
  sample.finishWorld=t=>{worldMark(null,t);sample.worldMark=null};
  G.sys.guestFrameCosts=sample;
  let since=0,count=0,work=0,peak=0,npc=0,builds=0,detail='';
  let trafficTotal=0,trafficPeak=0,contactTotal=0,contactPeak=0;
  // Reset only for visibility changes. A long foreground frame is the
  // most useful sample here, even if it spans the reporting interval.
  document.addEventListener('visibilitychange',()=>{since=0});
  return (t,cost)=>{
    if(!since){
      since=t;count=work=peak=npc=builds=trafficTotal=trafficPeak=contactTotal=contactPeak=0;
    }
    if(cost>peak){
      peak=cost;
      detail=' · slowest '+Math.round(cost)+' ms (NPC '+sample.npc.toFixed(1)+' · UI '+Math.round(sample.ui)+' · draw '+Math.round(sample.render)+')'
        +' · longest update '+sample.step+' '+Math.round(sample.slowest)
        +' · outside steps '+Math.round(Math.max(0,cost-sample.guarded))+' ms'
        +'\nPeak frame ms · visits '+sample.visitMs.toFixed(1)
        +' (incl. index '+sample.visitIndexMs.toFixed(1)+') · roads '+sample.roadMs.toFixed(1)
        +' · all index '+sample.indexMs.toFixed(1)+' ('+sample.indexRuns+' builds)';
      if(sample.titlePrep+sample.titleFacades+sample.titleGround>0){
        detail+='\nLogin ms · prep '+Math.round(sample.titlePrep)+' · facades '+Math.round(sample.titleFacades)+' · ground '+Math.round(sample.titleGround);
      }
      if(sample.step==='title cast'&&sample.castAnimation+sample.castCamera+sample.castPicker>0){
        const other=Math.max(0,sample.slowest-sample.castAnimation-sample.castCamera-sample.castPicker);
        detail+='\nTitle ms · anim '+Math.round(sample.castAnimation)+' · camera '+Math.round(sample.castCamera)
          +' · picker '+Math.round(Math.max(0,sample.castPicker-sample.castPet))+' · pet '+Math.round(sample.castPet)
          +' · rest '+Math.round(other);
      }
      if(worldParts.size){
        const ranked=[...worldParts].sort((a,b)=>b[1]-a[1]);
        const total=ranked.reduce((sum,p)=>sum+p[1],0);
        const top=ranked.slice(0,4).filter(p=>p[1]>=.1);
        const rest=total-top.reduce((sum,p)=>sum+p[1],0);
        detail+='\nWorld peak frame '+total.toFixed(1)+' ms'+top
          .map(([label,ms])=>' · '+label+' '+ms.toFixed(1)).join('')
          +' · rest '+Math.max(0,rest).toFixed(1);
      }
      if(sample.roadMs>0){
        const parts=queueNames.map((_,i)=>slices[i?roadNames.length+i-1:6]);
        const queueMs=parts.reduce((sum,v)=>sum+v,0);
        const top=roadNames.map((name,i)=>({name,ms:i===6?queueMs:slices[i]})).sort((a,b)=>b.ms-a.ms);
        detail+='\nRoads peak frame ms · '+top.slice(0,5).filter(p=>p.ms>0)
          .map(p=>p.name+' '+p.ms.toFixed(1)).join(' · ');
        if(queueMs>=1)detail+='\nQueue '+queueMs.toFixed(1)+' ms · '+queueNames
          .map((name,i)=>name+' '+parts[i].toFixed(1)).join(' · ');
      }
    }
    builds+=sample.builds;npc+=sample.npc;
    sample.builds=sample.npc=sample.render=sample.ui=0;
    sample.guarded=sample.slowest=0;sample.step='';
    contactTotal+=sample.contactMs;contactPeak=Math.max(contactPeak,sample.contactMs);
    trafficTotal+=slices[1];trafficPeak=Math.max(trafficPeak,slices[1]);
    count++;work+=cost;
    const end=performance.now();
    if(end-since<3000)return;
    const seconds=(end-since)/1000;
    label.textContent=(count/seconds).toFixed(1)+' fps · requested '+(Number.isFinite(sessionFPS)?sessionFPS:'unset')+' · cap '+lastLimit+' · '+Math.round(work/seconds)+' ms/s main thread'+detail+' · '+builds+' NPC builds '+npc.toFixed(1)+' ms total'+(sample.loadArea?' · upfront '+(sample.rooms??'…'):'');
    label.textContent+='\nTraffic (road + rail) ms/frame · mean '+(trafficTotal/count).toFixed(2)+' · peak '+trafficPeak.toFixed(2);
    label.textContent+=' · contact mean '+(contactTotal/count).toFixed(3)+' · peak '+contactPeak.toFixed(2);
    if(sample.fleet&&end-sample.fleetAt<1500)label.textContent+='\nFleet · '+sample.fleet;
    since=end;count=work=peak=npc=builds=trafficTotal=trafficPeak=contactTotal=contactPeak=0;
  };
})():null;

// -----------------------------------------------------------------------------
// 6. DEBUG HOOKS (always on; built from the public module APIs)
// -----------------------------------------------------------------------------
const PRACTICE = ['gloomkin_lampbreaker', 'rimefang_stalker', 'glasswright_sentinel'];
let practiceI = 0;
function installDebug() {
  window.__game = G;
  window.__core = core;
  window.__data = data;
  window.__dbg = {
    /** All heroes, all Waylamps, the Windkite and every recipe. */
    unlockAll() {
      for (const id of data.HERO_IDS) core.unlockHero(id);
      for (const w of data.WAYPOINTS) G.world.waypoints[w.id] = true;
      for (const id in data.RECIPES) G.inv.recipes[id] = true;
      G.quests.flags.windkite = true;
    },
    give: (ref, n = 1) => core.grant(ref, n, 'debug'),
    tp: (x, z, yaw) => player.teleport(x, z, yaw),
    time: (h) => (G.sys.net && G.sys.net.live ? G.sys.net.setTime(h) : world.setTime(h)),
    level(n) {
      for (const id of G.party.members) {
        const h = G.party.heroes[id];
        h.level = core.clamp(Math.round(n), 1, data.LEVELS.maxHero); h.xp = 0;
        h.hp = core.heroStats(id).maxHp;
      }
    },
    killAll() {
      for (const e of G.enemies.slice()) {
        if (!e.alive || e.removed || e.group === 'boss') continue;
        e.invuln = false;
        if (e.shield) e.shield.hp = 0;
        combat.damageEnemy(e, { heroId: core.activeHeroId(), amount: 1e7, element: 'none', kind: 'proc', noAura: true });
      }
    },
    /** Call a monster of the hero's level to a dry, flat spot nearby (also on the L key). Returns its name or null. */
    foe(defId) {
      if (G.mode !== 'play' || G.enemies.filter((e) => e.alive && !e.removed && e._practice).length >= 3) return null;
      const id = defId || PRACTICE[practiceI++ % PRACTICE.length], p = G.player.pos;
      const lvl = Math.max(1, G.party.heroes[core.activeHeroId()].level);
      for (let i = 0; i < 24; i++) {   // ahead of the camera first, then fan out to both sides and further away
        const a = G.cam.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.27, d = 9 + (i % 3) * 2;
        const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = core.heightAt(x, z);
        if (y < 0.4 || Math.abs(y - p.y) > 3 || !core.inWorld(x, z)) continue;
        if (G.sys.net && G.sys.net.live) return G.sys.net.call(id, x, z);          // in a shared room the server brings it, for everybody
        const e = enemies.spawnAt(id, x, z, lvl, { group: 'summon', aggro: true });
        if (e) { e._practice = true; return e.name; }
      }
      return null;
    },
    /** Bring Veyrhowl to the widest open ground nearby. Returns its name or null. */
    beast() {
      if (G.mode !== 'play') return null;
      const p = G.player.pos;
      for (let i = 0; i < 48; i++) {
        const a = G.cam.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.27, d = 17 + (i % 3) * 3;
        const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = core.heightAt(x, z);
        if (y < 0.4 || Math.abs(y - p.y) > 5 || core.slopeAt(x, z) > 0.5 || !core.inWorld(x, z, 10)) continue;
        world.resolveCircle(x, z, 2.2, _spot);
        if (_spot.hit) continue;
        if (G.sys.net && G.sys.net.live) return G.sys.net.call('veyrhowl', x, z);
        const e = veyrhowl.summon(x, z, G.party.heroes[core.activeHeroId()].level);
        if (e) return e.name;
      }
      return null;
    },
    /** Advance n frames by hand (works while the tab is in the background). */
    step(n = 1, dt = 1 / 60) {
      drivenT = performance.now(); for (let i = 0; i < n; i++) frame(dt); },
  };
}

// -----------------------------------------------------------------------------
// 7. BOOT
// -----------------------------------------------------------------------------
async function boot(hot) {
  try { sessionStorage.removeItem('world.lastBootRetry'); } catch {}
  await prepareRecovery();
  const recovery = new AbortController();
  if (stability.pending()) {
    // The player always wins if they use the picker during boot.
    for (const type of ['pointerdown', 'keydown', 'input']) {
      window.addEventListener(type, () => recovery.abort(), { capture:true, signal:recovery.signal });
    }
  }
  on('save:done', ({ok,savedAt}) => {
    if (ok && canSave()) stability.saved(savedAt, account.who, !!G.sys.real, choice() !== 'world' || typeof channel() === 'string');
  });
  try { registerOffline(); } catch { /* Optional on restricted browsers. */ }
  hotData = core.isUsableSave(hot) ? hot : null;
  if(!guestQA) import('./net/hold.js').then((m) => m.hold()).catch(() => { /* playing together is an extra */ });     // a seat in a room survives a slow reload
  if (hotData && hotData.settings) Object.assign(G.settings, hotData.settings);
  core.loadSettings();
  try { createRenderer(); } catch (err) {
    console.warn('[main] WebGL is not available', err);
    bootFailure('This game needs WebGL, and this browser has it turned off. Try another browser, or switch on hardware acceleration.');
    return;
  }
  Object.assign(G.sys, { world, player, input, combat, enemies, fx, audio, quests, ui, pet });
  installDebug();

  const progress = async (label, frac) => { emit('boot:progress', { label, frac }); await breathe(); };
  const ctx = { G, scene, camera, renderer, canvas, uiRoot: document.getElementById('ui-root') };
  // Fetch the environment kit while terrain is being calculated.
  const kitReady = G.sys.sceneryReady = stage.preload();
  // The actual picker, sign-in and name editor work while scenery streams.
  // Keep one selection and one Play action across the transition to 3D.
  let finishBoot;
  G.sys.playReady = new Promise(resolve => { finishBoot = resolve; });
  guard('ui init', ui.init, ctx);
  if (!hotData) {
    stability.titleReady();
    document.body.classList.add('preparing-world');
    setMode('title');
    emit('boot:ready', { hasSave: !!core.getBootSave() });
    guard('picker', () => titlepick.update(0, []));
  }
  let openingReady;
  const warmWorld = !dreamSelected && !hotData;
  if (warmWorld) {
    import('./worlds/earth/districts/surveyAssets.js').then(m => m.preload()).catch(() => {});
    // Start the same cached district job used by Play. Wait only for the shared
    // model kit so the roofs reuse its decoded textures. Activation still waits
    // for the player, handlers and collision system, even on a very fast click.
    // Compact devices wait for playReady inside prepareOpeningWorld.
    openingReady = ui.prepareOpeningWorld().then(real => {
      // Keep the picker, consent, Play and the real prepared destination.
      // Only the verified guest can opt into titlecast's existing overlook.
      const minimal=guestQA&&(location.origin==='http://localhost:8801'?location.hash==='#dev':economyQA)&&
        sessionQuery.getAll('qaTitle').length===1&&sessionQuery.get('qaTitle')==='minimal';
      if(!minimal)G.sys.loginCampus = real.loginView;
    }).catch(err => console.warn('[title] Campus preview unavailable', err));
  }
  await progress('Shaping the hills…', 0.08);
  core.buildTerrain();
  await progress('Planting the meadows…', 0.3);
  await kitReady;
  guard('world init', world.init, ctx);
  await progress('Lighting the paths…', 0.66);
  guard('fx init', fx.init, ctx);
  guard('epic init', epic.init, ctx);
  guard('player init', player.init, ctx);
  if (!hotData) guard('portrait', () => {
    const hero = player.loadHero(titlepick.chosen().id);
    hero.titleSelected = true;
    hero.setWeaponVisible(false);
  });
  guard('climb init', climb.init); G.sys.climb = climb;                // walls, roofs and edges (climb/)
  guard('input init', input.init, ctx);
  guard('combat init', combat.init, ctx);
  await progress('Getting everyone ready…', 0.78);
  guard('enemies init', enemies.init, ctx);
  guard('veyrhowl init', veyrhowl.init, ctx);
  guard('quests init', quests.init, ctx);
  guard('audio init', audio.init, ctx);
  guard('slimes init', slimes.init, ctx);
  guard('pet init', pet.init, ctx);
  guard('mount init', mount.init, ctx);
  guard('gear init', gear.init, ctx);
  guard('hunts init', initHunts, ctx);
  guard('quest travel', trybox.init);
  core.newGame();
  await progress('Finishing the scene…', 0.9);
  // Start controls, personal avatars and networking before the optional editors and towns.
  import('./mechanics/controls/touch.js').then((m) => { m.init(); G.sys.touch = m; }).catch((err) => console.warn('[main] thumb controls are not available', err));
  guard('player appearance', appearance.init, ctx);
  // playing together is an extra: if it cannot load, the game is simply a single-player game
  if(!guestQA) import('./net/index.js').then((m) => m.init({ scene, camera, enemies, combat, veyrhowl, player, fx })).then((n) => { if (n) G.sys.net = n; })
    .catch((err) => console.warn('[main] playing together is not available', err));

  // The live campus preview has no home editing controls. Load the editor
  // chain once after Play. Hot reload and the island keep their early setup.
  let editorJob, lastStart;
  function prepareEditors() {
    if (editorJob) return editorJob;
    const homeReady = import('./worlds/dwamptopia/housing/home/index.js').then(async (home) => { if (await home.init(ctx)) { G.sys.home = home; home.join(); } }).catch((err) => console.error('[home] not available:', err));
    homeReady.then(() => G.sys.home && import('./buildings/construction/index.js')).then(async (m) => { if (m && await m.init(ctx)) G.sys.build = m; }).catch((err) => console.error('[build] not available:', err));   // BUILD.md
    homeReady.then(() => G.sys.home && import('./worlds/dwamptopia/housing/visit/index.js')).then((m) => { if (m) { m.init(ctx); G.sys.visit = m; } }).catch((err) => console.error('[visit] not available:', err));   // guests at home
    const ownReady = homeReady.then(() => import('./buildings/creator/index.js')).then(async (m) => { if (await m.init(ctx)) { G.sys.homemade = m; m.join(lastStart); } }).catch((err) => console.error('[own world] not available:', err));
    if(!guestQA) ownReady.then(() => G.sys.homemade && import('./link/index.js').then((m) => m.init(ctx))).catch((err) => console.error('[link] not available:', err));   // The Creator link (LINK.md)
    ownReady.then(() => import('./mechanics/carry/index.js')).then((m) => { m.init(ctx); G.sys.carry = m; }).catch((err) => console.error('[carry] not available:', err));   // Picking things up (TEAMS.md, Carry)
    return editorJob = ownReady;
  }
  on('game:start', event => { lastStart = event; prepareEditors(); });
  if (hotData) await Promise.race([prepareEditors(), new Promise((ok) => setTimeout(ok, 5000))]);
  else if (dreamSelected) prepareEditors();
  if (hotData) guard('compile', stage.compile);

  // Only a launch with the explicit world ID may install or start Dream.
  // A failed download leaves the current world playable and can be retried.
  let dreamJob, retryDownload = false;
  // Browsers may cache a failed module fetch for the life of the page.
  // Only change the URL on an explicit retry, and share the same installation.
  const loadDream = () => (retryDownload ? import('./worlds/dwamptopia/index.js?retry=1') : import('./worlds/dwamptopia/index.js'))
    .catch(err => { retryDownload = true; throw err; });
  const prepareDream = G.sys.prepareDream = () => !dreamSelected || G.sys.real ? Promise.resolve(false) : (dreamJob ??= loadDream()
    .then(async m => { await Promise.all([world.prepareDream(), m.prepareTown(ctx)]); await m.install(ctx); }).then(() => { G.sys.dreamReady = true; return true; })
    .catch(err => { dreamJob = null; stability.exception(err, 'world'); console.warn('[Dream Land] loading failed', err); return false; }));
  if (dreamSelected) {
    if (hotData) await prepareDream();
    on('ui:newGame', async () => {
      if (!await prepareDream() || G.sys.real) return;
      memSave = null; hotData = null;
      startGame(null);
    });
    on('ui:continue', async () => {
      if (await prepareDream() && !G.sys.real) startGame(continueSave());
    });
  }
  on('ui:fullWorld', visitEarth);
  on('ui:quitToTitle', quitToTitle);
  on('ui:respawn', respawn);
  on('save:request', () => save(false));
  // A missing area can also mean a temporary network failure. Check the
  // page's own entry point, bypassing the immutable browser cache.
  let versionCheck;
  function expiredBuild() {
    if (!/^https?:/.test(import.meta.url)) return Promise.resolve(false);
    return versionCheck ??= fetch(import.meta.url, {
      method:'HEAD', cache:'no-store', signal:AbortSignal.timeout(4000)
    }).then(r => r.status === 404 || r.status === 410)
      .catch(() => false).finally(() => { versionCheck = null; });
  }
  async function checkUpdate(fallback) {
    if (await expiredBuild()) emit('world:update', {expired:true});
    else if (fallback) emit('toast', {text:fallback});
  }
  window.addEventListener('world:missing-scenery', () => checkUpdate());
  on('world:loadError', checkUpdate);
  on('world:update', (event) => {
    const expired = event?.expired === true;
    const existing = document.getElementById('world-update');
    if (existing && (!expired || existing.getAttribute('role') === 'alert')) return;
    existing?.remove();
    const notice=document.createElement('aside');
    notice.id='world-update'; notice.setAttribute('role',expired ? 'alert' : 'status');
    const refresh=document.createElement('button'), later=document.createElement('button');
    refresh.textContent=translate('update.refresh','Refresh');
    later.textContent=translate('update.later','Later');
    refresh.onclick=()=>{ save(true); location.reload(); };
    later.onclick=()=>notice.remove();
    const message = expired
      ? translate('update.expired','This app received an update. Refresh or reopen the app to continue.')
      : translate('update.available','World updated. Refresh when you’re ready.');
    notice.append(message,refresh,later);
    document.body.append(notice);
  });
  on('settings:changed', (e) => { if (e && e.key === 'quality') resize(); });
  // Safari's address bar animates through many intermediate heights. Avoid
  // replacing the full post-processing chain at every intermediate size.
  let pendingResize;
  const viewportChanged = compactGraphics ? () => {
    clearTimeout(pendingResize);
    pendingResize = setTimeout(resize, 120);
  } : resize;
  window.addEventListener('resize', viewportChanged);
  if (compactGraphics && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(viewportChanged).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });
  window.addEventListener('pagehide', () => save(true));
  window.addEventListener('pageshow', e => { if (e.persisted) save(true); });

  // talking freely with the characters is an extra too: only devices with a ready local model offer free text
  import('./talk/index.js').then((m) => { m.init(); G.sys.talk = m; }).catch((err) => console.warn('[main] open conversations are not available', err));
  import('./mechanics/move/teleport.js').then((m) => m.init(ctx)).catch((err) => console.warn('[main] one-click travel is not available', err));   // MOVE.md
  import('./mechanics/gestures/index.js').then((m) => { m.init(ctx); G.sys.gestures = m; }).catch((err) => console.warn('[main] gestures are not available', err));   // GESTURES.md
  import('./mechanics/fishing/index.js').then((m) => { m.init(ctx); G.sys.fishing = m; }).catch((err) => console.warn('[main] fishing is not available', err));
  import('./worlds/dwamptopia/equipment/craft/index.js').then((m) => { m.init(ctx); G.sys.craft = m; }).catch((err) => console.warn('[main] making and mending are not available', err));   // GEAR.md
  import('./worlds/dwamptopia/creatures/wildlife/index.js').then((m) => { m.init(ctx); G.sys.wildlife = m; }).catch((err) => console.warn('[main] wild animals are not available', err));
  import('./worlds/dwamptopia/settlements/strays/index.js').then((m) => { m.init(ctx); G.sys.strays = m; }).catch((err) => console.warn('[main] Kaya and Toro are not available', err));   // src/worlds/dwamptopia/settlements/strays/STRAYS.md
  import('./worlds/dwamptopia/equipment/weaponswap.js').then((m) => { m.init(); G.sys.weaponswap = m; }).catch((err) => console.warn('[main] changing weapons in play is not available', err));
  import('./worlds/dwamptopia/equipment/invent/index.js').then((m) => { m.init(ctx); G.sys.invent = m; }).catch((err) => console.warn('[main] inventions are not available', err));   // INVENT.md
  import('./worlds/dwamptopia/housing/raise/index.js').then((m) => { m.init(ctx); G.sys.raise = m; }).catch((err) => console.warn('[main] quick building is not available', err));   // src/worlds/dwamptopia/housing/raise/RAISE.md
  import('./worlds/dwamptopia/adventure/hours/index.js').then((m) => { m.init(ctx); G.sys.hours = m; }).catch((err) => console.warn('[main] time powers are not available', err));   // src/worlds/dwamptopia/adventure/hours/HOURS.md
  import('./rendering/weather/index.js').then((m) => { m.init(ctx); G.sys.weather = m; }).catch((err) => console.warn('[main] living weather is not available', err));

  if (hotData || G.mode === 'boot') {
    setMode('title');
    emit('boot:ready', { hasSave: !!(core.getBootSave() || hotData) });
  }
  finishBoot();
  if (openingReady) {
    // Compact graphics waits for playReady, so release it before awaiting the district.
    await progress('Finding your starting point…', .95);
    await openingReady;
  }
  emit('boot:progress', { label: 'Ready', frac: 1 });
  // A skipped frame or pending shader pass has not painted the camera yet.
  const revealDeadline = performance.now() + 3500;
  function revealOpening() {
    if (!openingPainted && G.mode === 'title' && !graphicsLost && performance.now() < revealDeadline) {
      return requestAnimationFrame(revealOpening);
    }
    document.body.classList.remove('preparing-world');
    ui.hideBoot();
  }
  requestAnimationFrame(() => requestAnimationFrame(revealOpening));
  lastT = performance.now();
  requestAnimationFrame(loop);
  if (core.staleSaveText()) emit('toast', { text: 'A journey from another version of the game was found. A copy is kept, but it cannot be continued here.', kind: 'warn' });
  if (!hotData && stability.pending()) {
    // Never reselect a character, claim a tag, dismiss a dialog or load a
    // different account's save automatically. Normal refresh still shows Play.
    if (account.state === 'checking') await checkAccount();
    const saveData = continueSave();
    const owner = account.who;
    const restore = stability.takeRecovery(saveData?.savedAt, owner);
    const eligible = () => !recovery.signal.aborted && !account.waiting && account.who === owner &&
      !started && G.mode === 'title' && !G.menu;
    const commit = () => {
      if (!eligible() || continueSave()?.savedAt !== saveData.savedAt) return false;
      if (restore.solo) choose('alone');
      return true;
    };
    if (restore && !!restore.real !== dreamSelected && eligible() && ui.canRecover()) {
      if (restore.real) await ui.recoverWorld(commit);
      else if (await prepareDream() && ui.canRecover() && commit()) startGame(saveData, true);
      if (started && !recovery.signal.aborted) emit('toast', {text:'Resumed from your last local save.',kind:'info'});
    }
  }
  recovery.abort();
  if (hotData && dreamSelected && G.sys.dreamReady) startGame(hotData);
  else if (hotData && !dreamSelected) {
    memSave = hotData;
    await ui.recoverWorld(() => !started && !account.waiting);
  }
}

// The host may offer the state of the page it just replaced; without a host this boots at once.
const hot = window.claude && window.claude.hot;
if (!guestQA && window===window.top && location.search==='?studio=outfits' &&
    ['https://world.dev.aglit.ai','http://localhost:8801'].includes(location.origin)) {
  import('./characters/wardrobe/studio.js').catch(error=>{
    console.error(error);
    const label=document.getElementById('boot-label');
    if(label)label.textContent='Could not open the wardrobe. Check WebGL and reload.';
  });
} else if (hot && typeof hot.ready === 'function') {
  let begun = false;
  const begin = (d) => { if (!begun) { begun = true; boot(d || hot.data); } };
  try { hot.ready(begin); } catch (err) { begin(null); }
  setTimeout(() => begin(null), 2500);
} else boot(hot ? hot.data : null);
