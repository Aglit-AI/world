// Die Glockenmutter, the Bell Mother: world foe of Sunmeadow Vale. A giant keeper of drowned bells, woven from
// willow roots, river weed and old green bronze, with a cracked bell for a heart, a veil of falling water and small
// hand-bells hanging from her branches. She rises from Mirror Lake at dusk and rings for a village everyone else
// forgot. She is not evil: the fight is helping her finish her song, and it ends with her falling silent and
// ringing once, never with a death.
//
// The fight follows the music. 66 beats a minute in three: every blow lands on beat one, and the bar before it a
// bell tone says which blow is coming (low: root sweep, middle: veil slam, high: falling hand-bells, chord: the
// ring of her heart). A parry in time rings a bell back at her. Three phases change with the song: Waking, Storm,
// Lament. Until the real song exists every bell is made in code; the cue names below are agreed with the Music chat
// and sent as 'music:cue' events { id, bar, beat, boss } so the song can follow her (or she it, later).
import * as THREE from 'three';
import { G, on, emit, heightAt, grant, enemyStats } from '../core.js';
import { ITEMS } from '../data.js';
import { spawn, shake } from '../fx.js';
import { toonMat, glowMat, addOutline } from '../toon.js';
import { dangerWord } from '../gear.js';
import * as heroes from '../net/heroes.js';
import * as audio from '../audio.js';
import { FOES } from './foes.js';
import { share, guardHp, inReach, bossBar, POKE } from './share.js';

/** Mirror Lake. Team Start may move her: only these numbers. She stands in the water by the shore toward TOWARD. */
export const LAKE = { x: -165, z: 205 };
const TOWARD = { x: -211.6, z: 268.2 };

const DEF = {
  id: 'bellmother', name: 'The Bell Mother', title: 'Keeper of the Drowned Bells', tag: 'boss', ai: 'external', external: true, element: 'none',
  level: FOES.bellmother.level, hp: FOES.bellmother.hp, atk: 120, def: 70, poise: 900, radius: 4.2, height: 15, xp: 0, glint: [300, 420], resist: {},
  shield: null, attacks: [], drops: [],
};
const MATS = {
  bronze: { id: 'bellmother_bronze', name: 'Drowned Bell-bronze', rarity: 4, n: 3, icon: 'ore', trait: 'toll',
    desc: 'Old green bronze from the Bell Mother\'s drowned bells. It suits any weapon and lends it Toll: a heavy blow rings out and staggers foes beside the one struck.' },
  clapper: { id: 'bellmother_clapper', name: 'Mended Clapper', rarity: 5, n: 1, icon: 'core', trait: 'toll',
    desc: 'The clapper of her cracked heart-bell, given when the crack rang clear or her bells were answered in time. A weapon forged with it rings a bell of its own on a perfect parry.' },
};

// ---- the song clock (agreed with Music) --------------------------------------------------------------------------
export const BPM = 66, BEAT = 60 / BPM, BAR = BEAT * 3;
export const CUES = { wake: 'bm_wake', storm: 'bm_storm', lament: 'bm_lament', silence: 'bm_silence', last: 'bm_last_ring', parry: 'bm_parry_ring' };
const SONG = [null, CUES.wake, CUES.storm, CUES.lament];
const MOVES = {
  sweep: { kind: 'melee', cue: 'bm_toll_low', tones: [73.42], range: 14, arc: 2.4, dmg: 1.0 },
  veil: { kind: 'beam', cue: 'bm_toll_mid', tones: [110], range: 22, width: 5, dmg: 1.1 },
  bells: { kind: 'rain', cue: 'bm_toll_high', tones: [146.83], range: 40, dmg: 0.85 },
  chord: { kind: 'nova', cue: 'bm_toll_chord', tones: [146.83, 174.61, 220], range: 16, dmg: 1.15 },
};
const STAGE_MOVES = [null, ['sweep', 'veil', 'bells'], ['sweep', 'veil', 'bells', 'chord'], ['sweep', 'veil', 'bells', 'chord']];
const STAGE_LOOK = [null, { heart: '#7fe0c0', glow: 0.45, veil: 0.26, droop: 0 }, { heart: '#9fd8ff', glow: 0.85, veil: 0.46, droop: 0.05 }, { heart: '#c9a8ff', glow: 1.0, veil: 0.14, droop: 0.28 }];

const SEE_FAR = 320, WAKE_NEAR = 20, GIVE_UP = 75, HELP_NEAR = 60, RISE_TIME = 6;

let scene = null, rig = null, beacon = null, home = null, fight = null;
let e = null;
const B = { bar0: null, seq: 0, seenSeq: -1, told: '', phase: 'under', t: 0, rise: 0, yaw: 0, stage: 1, clock: 0, beat: -1, bar: 0, pending: null, lastStrike: -10, roarUntil: 0, stagUntil: 0,
  activeT: 0, openT: 0, heartHp: 0, heartMax: 0, broke: false, perfect: 0, helped: false, helpers: 0, rang: false, sing: 0, speed: 1,
  flash: 0, jingleT: 1, forced: false, lastMove: null };
const ground = (x, z) => Math.max(heightAt(x, z), 0);

function save() { const w = G.world; if (!w.worldboss) w.worldboss = {}; if (!w.worldboss[DEF.id]) w.worldboss[DEF.id] = { kills: 0, day: 0 }; return w.worldboss[DEF.id]; }
function gone() { if (S.live) return S.gone; const s = save(); return s.kills > 0 && (G.time.day - (s.day || 0)) < 1; }
const dark = () => B.forced || (S.live && !S.lead && !!farWord && farWord[3] >= 2) || G.time.phase === 'dusk' || G.time.phase === 'night';
const fighting = () => B.phase === 'roar' || B.phase === 'fight' || B.phase === 'stagger';

function findHome() {
  const dx = TOWARD.x - LAKE.x, dz = TOWARD.z - LAKE.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
  let s = 32;
  for (let r = 4; r < 90; r++) if (heightAt(LAKE.x + ux * r, LAKE.z + uz * r) >= 0.3) { s = r; break; }
  home = { x: LAKE.x + ux * (s - 3), z: LAKE.z + uz * (s - 3) };      // close enough in that a hero can stand on her shore side: a swimmer cannot swing a sword
  fight = { x: LAKE.x + ux * (s + 8), z: LAKE.z + uz * (s + 8) };
  B.yaw = Math.atan2(ux, uz);
}

// ---- together (share.js; the server's half is referee.js) ----------------------------------------------------------
// The lead's game picks the blows. The others hear each one the bar before it lands, start her song on that bar and play the blow.
const PH = ['under', 'risen', 'roar', 'fight', 'stagger', 'home'], MV = Object.keys(MOVES);
let farWord = null;
const S = share(DEF.id, {
  hp(hp, max, d, by, weak, mine) { if (!e) return; e.maxHp = max; e.hp = hp; if (weak && !mine) hurtHeart(d); },
  act(a) { farWord = a; follow(); },
  poke(c, v) {
    if (!e || !S.lead) return;
    if (c === POKE.WAKE) wake(); else if (c === POKE.STAGGER) e.staggerT = Math.max(e.staggerT, 1);
    else if (c === POKE.PARRY && (B.pending || B.activeT > 0)) { B.pending = null; e._atk = null; B.activeT = 0; e.state = 'recover'; B.flash = 1; bell(587.3, 0.4, 3, true); }
  },
  take() { B.seq = Math.max(B.seq, B.seenSeq); B.bar0 = null; B.lastStrike = B.bar; B.roarUntil = Math.min(B.roarUntil, B.bar + 2); B.stagUntil = Math.min(B.stagUntil, B.bar + 2); },
  fall(n) { B.helpers = n - 1; beginSilence(true); },
  fell() { beginSilence(false); },
});
function tellAll() {
  const ph = PH.indexOf(B.phase); if (ph < 0) return;
  const a = [home.x, home.z, B.yaw, ph, B.seq, B.stage, B.pending ? MV.indexOf(B.pending.name) : -1, B.broke ? 1 : 0];
  if (B.pending) for (const q of B.pending.spots) a.push(q.x, q.z);
  const sig = B.phase + B.seq + B.stage + B.broke + !!B.pending, soon = sig !== B.told; B.told = sig;
  S.tell(a, soon);
}
function follow() {
  if (!farWord || S.lead || !home || B.phase === 'silence') return;
  const [, , yaw, ph, seq, stage, mv, broke] = farWord, phase = PH[ph];
  if (!e) { if (phase === 'under' || B.rise < 1) return; makeEnemy(); if (B.phase === 'rising' || B.phase === 'under') B.phase = 'risen'; }
  if (broke && !B.broke) breakHeart();
  if (stage > B.stage && phase === 'roar') { B.stage = stage; stageFx(); return; }
  B.stage = stage || 1;
  if (phase === 'roar' && !fighting()) { rise(); return; }
  if (mv >= 0 && seq !== B.seenSeq) {
    B.seenSeq = B.seq = seq; if (B.phase !== 'fight') { B.phase = 'fight'; e.invuln = false; e.aggro = true; }
    const spots = []; for (let i = 8; i + 1 < farWord.length; i += 2) spots.push({ x: farWord[i], z: farWord[i + 1] });
    B.yaw = yaw; warn(MV[mv], yaw, spots); return;
  }
  if (phase === 'stagger' && B.phase !== 'stagger') { B.phase = 'stagger'; B.pending = null; e._atk = null; e.state = 'stagger'; }
  else if (phase === 'fight' && (B.phase === 'stagger' || B.phase === 'roar')) { B.phase = 'fight'; e.invuln = false; e.aggro = true; e.state = 'chase'; }
  else if ((phase === 'home' || phase === 'risen') && fighting()) { goHome(); B.phase = phase; }
  if (phase === 'risen') { B.broke = false; B.heartHp = B.heartMax; B.perfect = 0; }
}

// ---- bells made in code -------------------------------------------------------------------------------------------
const PARTIALS = [[0.5, 0.55, 1.5], [1, 1, 1], [1.19, 0.5, 0.75], [1.5, 0.42, 0.6], [2, 0.34, 0.5], [2.51, 0.2, 0.35], [2.66, 0.17, 0.3], [3.01, 0.13, 0.24], [4.17, 0.08, 0.15]];
function bell(f, vol, dur, bright) {
  let o = null; try { o = audio.sfxOut && audio.sfxOut(); } catch (err) { o = null; }
  if (!o || !o.ac || !o.out) return;
  const p = G.player && G.player.pos, at = home || LAKE;
  const d = p ? Math.hypot(p.x - at.x, p.z - at.z) : 0, k = Math.max(0, 1 - d / 170);
  if (k <= 0.01) return;
  const { ac, out } = o, t0 = ac.currentTime + 0.01, g = ac.createGain();
  g.gain.value = vol * k; g.connect(out);
  for (const [r, a, dd] of PARTIALS) {
    if (!bright && r > 3) continue;
    const os = ac.createOscillator(), gg = ac.createGain(), T = Math.max(0.2, dur * dd);
    os.type = 'sine'; os.frequency.value = f * r; os.detune.value = (Math.random() - 0.5) * 6;
    gg.gain.setValueAtTime(0.0001, t0); gg.gain.exponentialRampToValueAtTime(a * 0.3, t0 + 0.006); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + T);
    os.connect(gg); gg.connect(g); os.start(t0); os.stop(t0 + T + 0.05);
  }
}
function cue(id, extra) { emit('music:cue', { id, bar: B.bar, beat: 1, boss: DEF.id, bpm: BPM, ...(extra || {}) }); }
// The boss song (src/bossong.js, team Music) follows 'music:boss' { id, phase }: 1-3 the sections, 4 the ending, 0 stop.
// Its 'music:bar' arrives on every beat one; we snap our clock to it so blows stay on the song's downbeat.
// Repeated every second while this hero is near her fight: the song stops by itself when nobody asks for it any more.
let songNow = 0, songAt = 0;            // songAt in real time: a slow computer's game clock falls behind the music
function song(phase) { songNow = phase; songAt = performance.now(); emit('music:boss', { id: DEF.id, phase }); }
function keepSong() {
  if (B.phase === 'silence') return;
  const p = G.player.pos, want = fighting() && Math.hypot(p.x - fight.x, p.z - fight.z) < GIVE_UP ? B.stage : 0;
  if (want !== songNow || (want && performance.now() - songAt > 1000)) song(want);
}
/** The song's bar lines carry the fight: on a slow computer her clock is pulled along, so blows always come and always on beat one. */
function onBar(p) {
  if (!p || p.id !== DEF.id || !fighting()) return;
  const mine = Math.round(B.clock / BAR);
  if (B.bar0 === null || Math.abs((p.bar - B.bar0) * BAR - B.clock) > BAR * 1.5) B.bar0 = p.bar - mine;
  B.clock = Math.max((p.bar - B.bar0) * BAR, Math.floor(B.clock / BAR) * BAR) + 0.001;      // never back into a bar that has begun
}

// ---- look -----------------------------------------------------------------------------------------------------------
function bellGeo(s, seg) {
  const pts = [[0, 1], [0.3, 0.98], [0.4, 0.86], [0.44, 0.58], [0.52, 0.28], [0.7, 0.06], [0.74, 0]].map(([x, y]) => new THREE.Vector2(x * s, y * s));
  return new THREE.LatheGeometry(pts, seg || 16);
}
function buildRig() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(1.25);
  const bark = toonMat('#5b4631'), barkDark = toonMat('#3e2f22'), weed = toonMat('#557a3c'), bronze = toonMat('#6f9a7c'), bronzeDark = toonMat('#41604f');
  const heartMat = toonMat('#7fae92', { unique: true, emissive: '#7fe0c0', emissiveIntensity: 0.45 });
  const eyeMat = toonMat('#e9fff6', { unique: true, emissive: '#bff7e6', emissiveIntensity: 1.2 });
  const add = (geo, mat, x, y, z, p, ol) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (ol !== false) addOutline(m, 0.04); (p || body).add(m); return m; };
  // roots spreading into the water, and a woven skirt of willow
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, r = add(new THREE.CylinderGeometry(0.18, 0.5, 5, 7), i % 2 ? bark : barkDark, Math.sin(a) * 2.6, 0.6, Math.cos(a) * 2.6);
    r.rotation.set(Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15);
  }
  add(new THREE.CylinderGeometry(1.5, 3.2, 6, 14, 1, true), bark, 0, 3, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new THREE.BoxGeometry(0.22, 3.2 + (i % 3), 0.06), weed, Math.sin(a) * 2.3, 3.2, Math.cos(a) * 2.3, body, false).rotation.y = a; }
  // the upper body leans and bows from the waist
  const upper = new THREE.Group(); upper.position.y = 6; body.add(upper);
  add(new THREE.CylinderGeometry(1.25, 1.55, 4.2, 12), bark, 0, 2, 0, upper);
  const shoulders = add(new THREE.SphereGeometry(1.6, 14, 10), barkDark, 0, 3.9, 0, upper); shoulders.scale.set(1.5, 0.55, 1);
  // the cracked heart-bell, hung in her chest
  const heart = new THREE.Group(); heart.position.set(0, 0.9, 1.25); upper.add(heart);
  const hb = add(bellGeo(1.7, 18), heartMat, 0, 0, 0, heart); hb.material.side = THREE.DoubleSide;
  add(new THREE.BoxGeometry(0.07, 1.25, 0.05), toonMat('#1d2a24'), 0.18, 0.62, 0.86, heart, false).rotation.z = 0.35;
  add(new THREE.BoxGeometry(0.06, 0.5, 0.05), toonMat('#1d2a24'), 0.05, 0.25, 0.95, heart, false).rotation.z = -0.5;
  const core = add(new THREE.SphereGeometry(0.42, 10, 8), glowMat('#d9fff2', { opacity: 0.85, unique: true }), 0, 0.35, 0, heart, false);
  // the head: a hood like a great bell, a shadowed face and two soft eyes
  const head = new THREE.Group(); head.position.set(0, 4.3, 0.1); upper.add(head);
  add(new THREE.SphereGeometry(1.05, 12, 10), toonMat('#1e2925'), 0, 0.9, 0.25, head);
  const hood = add(bellGeo(3.0, 20), bronze, 0, 0, 0, head); hood.material.side = THREE.DoubleSide;
  add(new THREE.TorusGeometry(2.2, 0.12, 6, 24), bronzeDark, 0, 0.08, 0, head).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.16, 8, 6), eyeMat, s * 0.42, 1.0, 1.15, head, false);
  // willow branches from the crown, each with a small hand-bell at its tip
  const branches = [], bells = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2 + 0.1, br = new THREE.Group(); br.position.set(Math.sin(a) * 0.6, 2.8, Math.cos(a) * 0.6); br.rotation.y = a; head.add(br);
    const len = 4 + (i % 4) * 1.3;
    const s1 = add(new THREE.CylinderGeometry(0.06, 0.12, 2.4, 5), bark, 0, 0.9, 0.5, br, false); s1.rotation.x = 0.7;
    const s2 = add(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 5), bark, 0, 1.5, 2.2, br, false); s2.rotation.x = 1.9;
    const drop = new THREE.Group(); drop.position.set(0, 1.0, 3.2); br.add(drop);
    add(new THREE.CylinderGeometry(0.035, 0.05, len, 4), weed, 0, -len / 2, 0, drop, false);
    for (let k = 0; k < 3; k++) add(new THREE.BoxGeometry(0.05, 0.6, 0.18), weed, 0, -len * (0.3 + k * 0.2), 0.08, drop, false);
    const hbell = new THREE.Group(); hbell.position.y = -len; drop.add(hbell);
    add(bellGeo(0.42, 10), bronze, 0, -0.32, 0, hbell);
    branches.push({ br, drop, a }); bells.push(hbell);
  }
  // long root-arms that reach down to the water
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 2.2, 3.6, 0); upper.add(arm);
    add(new THREE.CylinderGeometry(0.32, 0.45, 4.4, 8), bark, 0, -2.2, 0, arm);
    const fore = new THREE.Group(); fore.position.y = -4.3; arm.add(fore);
    add(new THREE.CylinderGeometry(0.22, 0.32, 4.6, 8), barkDark, 0, -2.3, 0, fore);
    for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(0.12, 1.6, 5), bark, (k - 1.5) * 0.18, -5.2, 0.1, fore, false).rotation.z = (k - 1.5) * 0.25;
    arm.rotation.z = s * 0.25; fore.rotation.x = -0.25;
    arms.push({ arm, fore, s });
  }
  // the veil: falling water from the rim of the hood down to the lake
  const veil = new THREE.Group(); veil.position.set(0, 4.3, 0.1); upper.add(veil);
  const veilMats = [];
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.28, m = glowMat('#a8e6ff', { opacity: 0.26, unique: true }); m.side = THREE.DoubleSide; veilMats.push(m);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 10.2), m); pl.position.set(Math.sin(a) * 2.25, -5.1, Math.cos(a) * 2.25); pl.rotation.y = a; veil.add(pl);
  }
  root.visible = false;
  scene.add(root);
  return { root, body, upper, heart, heartMat, core, head, hood, eyeMat, branches, bells, arms, veil, veilMats };
}
function buildBeacon() {
  const g = new THREE.Group(), mat = glowMat('#a8f0dc', { opacity: 0.2, unique: true });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 7, 140, 16, 1, true), mat); col.position.y = 70; g.add(col);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.35, 6, 32), glowMat('#e8fff8', { opacity: 0.32, unique: true })); ring.rotation.x = Math.PI / 2; g.add(ring);
  g.visible = false; scene.add(g);
  return { g, col, ring, mat };
}

// ---- the enemy record (only while she stands above the water) ------------------------------------------------------
function makeEnemy() {
  const es = enemyStats(DEF, DEF.level), x = home.x, z = home.z;
  e = {
    id: 0, defId: DEF.id, def: DEF, name: DEF.name, tag: DEF.tag, level: DEF.level, elite: false, boss: true, external: true,
    x, y: ground(x, z), z, yaw: B.yaw, radius: DEF.radius, height: DEF.height, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def,
    poise: DEF.poise, maxPoise: DEF.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false,
    campId: null, group: 'worldboss', spawnX: x, spawnZ: z, mesh: null, _worldboss: DEF.id,
  };
  Object.assign(B, { stage: 1, pending: null, broke: false, perfect: 0, helped: false, helpers: 0, openT: 0, activeT: 0 });
  B.heartMax = B.heartHp = Math.round(es.maxHp * 0.15);
  guardHp(e, S);
  G.sys.enemies.adopt(e);
}
function removeEnemy() { const x = e; e = null; if (x && !x.removed && G.sys.enemies) G.sys.enemies.despawn(x); bossBar(null, DEF, false); }

const _f = [];
function fighters() {
  _f.length = 0;
  if (G.player.state !== 'dead') _f.push(G.player.pos);
  let n = 0;
  try { for (const f of heroes.all()) if (f && f.pos && !f.dead) { _f.push(f.pos); if (Math.hypot(f.pos.x - fight.x, f.pos.z - fight.z) < HELP_NEAR) n++; } } catch (err) { /* not in a room */ }
  B.helpers = n;
  return _f;
}
function nearest() {
  let best = null, bd = 1e9;
  for (const q of fighters()) { const d = Math.hypot(q.x - home.x, q.z - home.z); if (d < bd) { bd = d; best = q; } }
  return best ? { q: best, d: bd } : null;
}
function scaleForHelpers() {
  if (S.live) { B.helpers = S.helpers; return; }        // the server keeps her health
  const base = enemyStats(DEF, DEF.level).maxHp, want = Math.round(base * (1 + 0.7 * B.helpers));
  if (want === e.maxHp) return;
  const f = e.hp / e.maxHp; e.maxHp = want; e.hp = Math.max(1, Math.round(want * f));
}

function wake() {
  if (!e || B.phase !== 'risen') return;
  if (!S.lead) { S.poke(POKE.WAKE); return; }
  rise();
}
function rise() {
  B.phase = 'roar'; B.clock = 0; B.beat = -1; B.bar = 0; B.roarUntil = 2; B.lastStrike = -10; B.stage = 1; B.bar0 = null;
  e.aggro = true; e.invuln = true; e.state = 'roar';
  bell(55, 0.9, 7, true); bell(110, 0.5, 5, false);
  spawn('ring', { x: e.x, z: e.z, radius: 16, speed: 14, dur: 1.2, width: 2 });
  shake(0.3, 0.9);
  cue(SONG[1]);
  song(1);
  emit('toast', { text: 'The Bell Mother lifts her veil. Her bells begin to ring.', kind: 'warn', icon: 'boss' });
}
function goHome() {
  B.phase = 'home'; B.t = 0; B.pending = null;
  song(0);
  if (e) { e.aggro = false; e.state = 'idle'; e._atk = null; e.invuln = false; }
}

// ---- the blows, one bar ahead ----------------------------------------------------------------------------------------
function toll() {
  const t = nearest(); if (!t || t.d > 46) return;
  const list = STAGE_MOVES[B.stage], fit = list.filter((m) => MOVES[m].range + DEF.radius >= t.d);
  const name = fit.length ? fit[(Math.random() * fit.length) | 0] : 'bells';
  const yaw = Math.atan2(t.q.x - home.x, t.q.z - home.z);
  const spots = [];
  if (name === 'bells') {
    for (const q of _f.slice(0, 4)) if (Math.hypot(q.x - home.x, q.z - home.z) < 50) spots.push({ x: q.x, z: q.z });
    for (let i = 0; i < 1 + B.stage; i++) { const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 7; spots.push({ x: t.q.x + Math.cos(a) * r, z: t.q.z + Math.sin(a) * r }); }
  }
  B.seq++; B.yaw = yaw;
  warn(name, yaw, spots);
}
/** One bar before a blow: its bell, and its place on the ground. */
function warn(name, yaw, spots) {
  const m = MOVES[name], pend = { name, yaw, spots };
  e.yaw = yaw;
  e._atk = { kind: m.kind, windup: BAR, active: 0.3, reach: m.range, radius: m.range }; e.state = 'windup'; e.stateT = 0;
  if (name === 'sweep') spawn('telegraph', { x: e.x, z: e.z, shape: 'cone', yaw, radius: m.range, arc: m.arc, dur: BAR });
  else if (name === 'veil') spawn('telegraph', { x: e.x, z: e.z, shape: 'line', yaw, length: m.range, width: m.width, dur: BAR });
  else if (name === 'chord') spawn('telegraph', { x: e.x, z: e.z, shape: 'circle', radius: m.range, dur: BAR });
  else {
    for (const s of pend.spots) spawn('telegraph', { x: s.x, z: s.z, shape: 'circle', radius: 3, dur: BAR });
  }
  B.pending = pend; B.lastMove = name;
  for (const f of m.tones) bell(f, name === 'chord' ? 0.45 : 0.7, 4.5, true);
  cue(m.cue, { move: name });
}
function strike() {
  const pend = B.pending; B.pending = null; if (!pend) return;
  const m = MOVES[pend.name], cb = G.sys.combat, yaw = pend.yaw;
  const o = { dmg: m.dmg, element: 'none', knock: 7, heavy: true, kind: m.kind };
  e.state = 'active'; e.stateT = 0; B.activeT = 0.3; B.openT = 1.3; B.lastStrike = B.bar;
  if (pend.name === 'sweep') {
    cb.enemyAttack(e, { type: 'arc', x: e.x, z: e.z, yaw, range: m.range, arc: m.arc }, o);
    spawn('dust', { x: e.x + Math.sin(yaw) * 9, z: e.z + Math.cos(yaw) * 9, radius: 5 });
  } else if (pend.name === 'veil') {
    cb.enemyAttack(e, { type: 'line', x: e.x, z: e.z, yaw, length: m.range, width: m.width }, { ...o, knock: 11 });
    spawn('beam', { x: e.x, y: e.y + 6, z: e.z, yaw, length: m.range, radius: 2, dur: 0.45 });
  } else if (pend.name === 'chord') {
    cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, { ...o, grounded: true });
    spawn('ring', { x: e.x, z: e.z, radius: m.range, speed: 20, dur: 0.6, width: 2 }); shake(0.35, 0.45);
  } else {
    for (const s of pend.spots) { cb.enemyAttack(e, { type: 'circle', x: s.x, z: s.z, radius: 3 }, o); spawn('pillar', { x: s.x, y: ground(s.x, s.z), z: s.z, radius: 1.2, height: 3, dur: 0.4 }); }
    bell(1174.7, 0.18, 1.2, true); bell(880, 0.14, 1.2, true);
  }
  bell(m.tones[0] / 2, 0.35, 1.6, false);
}
function downbeat() {
  if (B.phase === 'roar') { if (B.bar < B.roarUntil) return; B.phase = 'fight'; e.invuln = false; e.state = 'chase'; }
  if (B.phase === 'stagger') { if (B.bar < B.stagUntil) return; B.phase = 'fight'; e.state = 'chase'; }
  const f = e.hp / e.maxHp, want = f < 0.34 ? 3 : f < 0.67 ? 2 : 1;
  if (want > B.stage) {
    B.stage = want; stageFx(); return;
  }
  if (B.pending) strike();
  const chain = B.stage === 3, gap = B.stage === 1 ? 1 : 0;
  if (!B.pending && (chain || B.bar - B.lastStrike > gap)) toll();
}

function stageFx() {
  B.pending = null; e._atk = null; B.phase = 'roar'; B.roarUntil = B.bar + 2; e.invuln = true; e.state = 'roar';
  spawn('ring', { x: e.x, z: e.z, radius: 18, speed: 16, dur: 1.2, width: 2.5 }); shake(0.35, 0.8);
  bell(B.stage === 2 ? 98 : 65.4, 0.8, 6, true);
  cue(SONG[B.stage]);
  song(B.stage);
  emit('toast', { text: B.stage === 2 ? 'The Bell Mother\'s song rises into a storm: her veil pours and all her bells ring.' : 'Her song turns to a lament. Her branches bow; every bar now brings a blow.', kind: 'warn', icon: 'boss' });
}

// ---- hits, the heart, parries ------------------------------------------------------------------------------------------
function onHit(p) {
  if (!e || !p || p.target !== 'enemy' || p.enemy !== e || !(p.amount > 0)) return;
  B.helped = true;
  if (B.phase === 'risen') wake();
  const open = B.openT > 0 || B.phase === 'stagger';       // her heart is open for a moment after each blow
  S.hit(p.amount, open);
  if (open) hurtHeart(p.amount);
}
/** Only the lead's game says when the crack rings clear; the others hear it. */
function hurtHeart(d) { if (B.broke) return; B.heartHp -= d; if (B.heartHp <= 0 && S.lead) breakHeart(); }
function breakHeart() {
  B.broke = true; B.heartHp = 0; e.defense = Math.round(e.defense * 0.8);
  B.phase = 'stagger'; B.stagUntil = B.bar + 2; B.pending = null; e._atk = null; e.state = 'stagger'; B.flash = 1;
  bell(293.7, 0.8, 5, true); bell(440, 0.5, 4, true);
  emit('toast', { text: 'The crack in her heart-bell rings clear. She sways, listening.', kind: 'good', icon: 'boss' });
}
function onParry(p) {
  if (!e || !p || p.enemy !== e) return;
  B.helped = true;
  if (p.perfect) B.perfect++;
  if (!S.lead) S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  if (!(B.pending || B.activeT > 0)) return;
  B.pending = null; e._atk = null; B.activeT = 0; e.state = 'recover';
  const hurt = Math.round(e.maxHp * (p.perfect ? 0.03 : 0.015));
  e.hp = Math.max(1, e.hp - hurt); S.hit(hurt, true); hurtHeart(hurt);
  B.flash = 1;
  bell(587.3, 0.55, 3, true); if (p.perfect) bell(880, 0.35, 3, true);
  spawn('ring', { x: e.x, z: e.z, radius: 7, speed: 12, dur: 0.6, width: 1 });
  cue(CUES.parry, { perfect: !!p.perfect });
}

// ---- the ending: silence, then one ring --------------------------------------------------------------------------------
/** paid: in a shared world the server says who helped; alone it is worked out here. */
function beginSilence(paid) {
  if (B.phase === 'silence' || !home) return;
  const p = G.player.pos, near = Math.hypot(p.x - home.x, p.z - home.z) < HELP_NEAR;
  B.endHelped = paid === undefined ? B.helped || near : paid; B.rise = 1; farWord = null; B.endRare = B.broke || B.perfect >= 3;
  B.phase = 'silence'; B.t = 0; B.rang = false; B.pending = null;
  removeEnemy();
  if (B.endHelped) { const s = save(); s.kills = (s.kills || 0) + 1; s.day = G.time.day; }
  cue(CUES.silence);
  if (near) song(4);
  emit('toast', { text: 'The bells fall quiet, one by one.', kind: 'info', icon: 'boss' });
}
function lastRing() {
  B.rang = true; B.flash = 1.5;
  bell(73.42, 1.0, 12, true); bell(146.83, 0.4, 9, true);
  spawn('ring', { x: home.x, z: home.z, radius: 30, speed: 10, dur: 3, width: 1.5 });
  cue(CUES.last);
  if (B.endHelped) {
    grant(MATS.bronze.id, MATS.bronze.n, 'worldboss');
    if (B.endRare) grant(MATS.clapper.id, MATS.clapper.n, 'worldboss');
    if (G.quests) { if (!G.quests.flags) G.quests.flags = {}; G.quests.flags.bellmother_sung = true; }
    save().lastRare = B.endRare;
    emit('toast', { text: 'She rings once, for the village no one remembered, and sinks to rest. Her song is finished.' + (B.endRare ? '' : ' Ring her heart clear, or answer three bells perfectly, for her clapper.'), kind: 'good', icon: 'boss' });
  }
  emit('worldboss:fallen', { id: DEF.id, helpers: B.helpers, silent: true });
  emit('save:request', {});
}

// ---- frame ----------------------------------------------------------------------------------------------------------------
/** On the other screens: the blow the lead chose lands one bar after its bell. */
function followStep(dt) {
  if (e.staggerT > 0) { e.staggerT = 0; S.poke(POKE.STAGGER); }
  if (B.activeT > 0) { B.activeT -= dt; if (B.activeT <= 0 && !B.pending) { e._atk = null; e.state = 'recover'; } }
  if (B.openT > 0) B.openT -= dt;
  e.yaw = B.yaw; e.stateT += dt; B.clock += dt; B.bar = Math.floor(B.clock / BAR);
  if (B.phase === 'roar' && B.bar >= B.roarUntil) { B.phase = 'fight'; e.invuln = false; e.state = 'chase'; }
  if (B.pending && e.stateT >= BAR) strike();
}
function fightStep(dt) {
  scaleForHelpers();
  if (!S.lead) { followStep(dt); return; }
  if (!S.live && (e.hp <= e.maxHp * FOES.bellmother.floor || !e.alive)) { beginSilence(); return; }
  const t = nearest();
  if (!t || Math.min(t.d, Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z)) > GIVE_UP) { goHome(); return; }
  if (e.staggerT > 0 && B.phase === 'fight') { e.staggerT = 0; B.phase = 'stagger'; B.stagUntil = B.bar + 1; B.pending = null; e._atk = null; e.state = 'stagger'; }
  if (B.activeT > 0) { B.activeT -= dt; if (B.activeT <= 0 && !B.pending) { e._atk = null; e.state = 'recover'; } }
  if (B.openT > 0) B.openT -= dt;
  if (!B.pending && B.phase === 'fight') B.yaw = turnTo(B.yaw, Math.atan2(t.q.x - home.x, t.q.z - home.z), 0.6 * dt);
  e.yaw = B.yaw; e.stateT += dt;
  B.clock += dt;
  const bi = Math.floor(B.clock / BEAT);
  if (bi !== B.beat) { B.beat = bi; if (bi % 3 === 0) { B.bar = bi / 3; downbeat(); } }
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-k, Math.min(k, d)); }

function pose(dt) {
  if (!rig) return;
  const p = G.player.pos, far = Math.hypot(p.x - home.x, p.z - home.z) > SEE_FAR;
  rig.root.visible = B.rise > 0.01 && !far;
  if (!rig.root.visible) return;
  const sil = B.phase === 'silence';
  B.speed = sil ? Math.max(0.05, 1 - B.t / 4) : 1;
  B.sing += dt * B.speed * (fighting() ? 1.6 : 0.8);
  const s = B.sing, L = STAGE_LOOK[fighting() ? B.stage : 1];
  const r = B.rise, ease = r * r * (3 - 2 * r), sink = sil ? Math.max(0, B.t - 6) * 1.3 : 0;
  rig.root.position.set(home.x, -1.4 - 19 * (1 - ease) - sink, home.z);
  rig.root.rotation.y = B.yaw;
  const pend = B.pending, w = pend ? Math.min(1, e ? e.stateT / BAR : 0) : 0, act = B.activeT > 0;
  // the body: breathes with the song, leans into her blows, bows in the silence
  let lean = 0.04 * Math.sin(s * 0.9);
  if (pend && pend.name === 'veil') lean = -0.22 * w; else if (act && B.lastMove === 'veil') lean = 0.3;
  if (B.phase === 'stagger') lean = 0.1 + Math.sin(B.clock * 6) * 0.05;
  if (sil) lean = Math.min(0.42, Math.max(0, B.t - 4.5) * 0.12);
  rig.upper.rotation.x = lean;
  rig.head.rotation.x = sil ? Math.min(0.5, Math.max(0, B.t - 4.5) * 0.15) : B.stage === 3 && fighting() ? 0.18 : 0.05 * Math.sin(s * 0.5);
  // arms: the right one rises for the sweep and swings across the water
  for (const a of rig.arms) {
    let z = a.s * (0.25 + 0.05 * Math.sin(s + a.s)), y = 0;
    if (a.s > 0 && pend && pend.name === 'sweep') z = a.s * (0.25 + 1.2 * w);
    if (a.s > 0 && act && B.lastMove === 'sweep') { z = a.s * 0.9; y = -1.4; }
    if (pend && pend.name === 'chord') z = a.s * (0.25 + 0.6 * w);
    a.arm.rotation.z = z; a.arm.rotation.y = y;
  }
  // branches sway, droop in the lament and shake their bells before the bells fall
  const jig = pend && pend.name === 'bells' ? 0.5 + w * 0.6 : fighting() ? 0.15 : 0.08;
  for (let i = 0; i < rig.branches.length; i++) {
    const b = rig.branches[i];
    b.drop.rotation.x = -0.1 + L.droop + Math.sin(s * 0.8 + i) * 0.05 * (B.stage === 2 && fighting() ? 2 : 1);
    rig.bells[i].rotation.x = Math.sin(s * 7 + i * 1.7) * jig * B.speed;
    rig.bells[i].rotation.z = Math.cos(s * 6 + i) * jig * 0.6 * B.speed;
  }
  // heart and eyes glow with the phase, flash on a parry and on the last ring
  B.flash = Math.max(0, B.flash - dt * 0.8);
  rig.heartMat.emissive.set(L.heart);
  const quiet = sil ? (B.rang ? 0.25 : Math.max(0.05, 1 - B.t / 3)) : 1;
  rig.heartMat.emissiveIntensity = (L.glow + (pend && pend.name === 'chord' ? w * 1.5 : 0)) * quiet + B.flash * 1.6;
  rig.core.scale.setScalar(0.8 + 0.25 * Math.sin(s * 2) + B.flash);
  rig.eyeMat.emissiveIntensity = (0.8 + 0.4 * Math.sin(s * 0.7)) * quiet + B.flash;
  // the veil: thick in the storm, thin in the lament, still in the silence
  for (let i = 0; i < rig.veilMats.length; i++) rig.veilMats[i].opacity = L.veil * (sil ? Math.max(0, 1 - B.t / 5) : 1) * (0.75 + 0.25 * Math.sin(s * 7 + i * 1.3));
  rig.veil.rotation.x = pend && pend.name === 'veil' ? -0.25 * w : act && B.lastMove === 'veil' ? 0.45 : 0;
}
function poseBeacon() {
  if (!beacon) return;
  const show = B.rise > 0.5 && B.phase !== 'silence' && !gone();
  beacon.g.visible = show; if (!show) return;
  const p = G.player.pos, d = Math.hypot(p.x - home.x, p.z - home.z), fade = Math.max(0, Math.min(1, (d - 45) / 60));
  beacon.mat.color.set(fighting() ? '#c9b8ff' : '#a8f0dc');
  beacon.mat.opacity = 0.2 * fade; beacon.col.visible = fade > 0.01;
  beacon.ring.position.y = 120 - ((G.time.now * 8) % 110);
  beacon.g.position.set(home.x, 0, home.z);
}
const HANDBELLS = [587.3, 698.5, 880, 1046.5, 1174.7];
function jingle(dt) {
  if (B.rise < 0.5 || B.phase === 'silence' || B.phase === 'under') return;
  B.jingleT -= dt; if (B.jingleT > 0) return;
  B.jingleT = BEAT * (fighting() ? 1.5 : 2 + Math.random() * 2);
  bell(HANDBELLS[(Math.random() * HANDBELLS.length) | 0], fighting() ? 0.05 : 0.035, 1.4, true);
}

// ---- public -----------------------------------------------------------------------------------------------------------------
export function word() {
  if (gone() || B.phase === 'silence') return 'silent for now';
  if (fighting()) return Math.hypot(G.player.pos.x - home.x, G.player.pos.z - home.z) < 45 ? 'singing to you' : 'singing, awake';
  if (B.phase === 'risen' || B.phase === 'home') return 'standing in the lake';
  return 'under the lake until dusk';
}
export function mapHtml(mk, icon) {
  const at = home || LAKE, off = gone();
  return mk(at.x, at.z, 'mk-boss' + (off ? ' done' : ''), icon('boss', off ? '#b9b4c8' : '#7fd8c0'), 'wb:' + DEF.id,
    DEF.name + ', ' + DEF.title + ' (' + dangerWord(DEF.level) + ', ' + word() + ')');
}
export function mapCard(id) {
  if (id !== DEF.id) return '';
  const s = save(), w = word();
  return '<div class="q-type">World foe · ' + dangerWord(DEF.level) + '</div><div class="q-name">' + DEF.name + '</div>' +
    '<p class="flavour">' + DEF.title + '. Woven of willow root, river weed and old green bronze, she rises from Mirror Lake at dusk and rings for a village everyone else forgot.</p>' +
    '<p>Her blows land on the beat, and each bell tells you, one bar ahead, which blow is coming. Parry in time to ring a bell back to her. Help her finish her song.</p>' +
    '<p>She is ' + w + '.' + (w === 'silent for now' ? ' She rises again after a day.' : ' Friends nearby make her song longer, and every helper shares her bronze.') + '</p>' +
    (s.kills ? '<p>Her song finished ' + s.kills + (s.kills === 1 ? ' time.' : ' times.') + '</p>' : '');
}
export const info = () => ({ id: DEF.id, name: DEF.name, x: home ? home.x : LAKE.x, z: home ? home.z : LAKE.z, word: word(), phase: B.phase, stage: B.stage, bar: B.bar,
  pending: B.pending ? B.pending.name : null, broke: B.broke, perfect: B.perfect, hp: e ? e.hp : 0, maxHp: e ? e.maxHp : 0, rise: B.rise });
/** Testing: rise now whatever the hour, wake, set her health, run the ending. */
export const debug = {
  rise() { B.forced = true; const s = save(); s.kills = 0; s.day = 0; if (B.phase === 'under' || B.phase === 'sinking') B.phase = 'rising'; },
  wake() { debug.rise(); if (!home) findHome(); B.rise = 1; if (!e) makeEnemy(); B.phase = 'risen'; wake(); },
  hurt(f) { if (e) e.hp = Math.max(1, Math.round(e.maxHp * f)); },
  end() { if (e) e.hp = 1; },
  calm() { B.forced = false; },
  get state() { return B; },
};

function registerItems() {
  for (const k in MATS) {
    const m = MATS[k];
    if (!ITEMS[m.id]) ITEMS[m.id] = { id: m.id, name: m.name, type: 'material', rarity: m.rarity, icon: m.icon, desc: m.desc, sell: m.rarity * 90, worldboss: DEF.id, trait: m.trait, anyWeapon: true };
  }
}

export function init(ctx) {
  scene = ctx.scene;
  registerItems();
  rig = buildRig(); beacon = buildBeacon();
  on('hit', onHit);
  on('defence:parry', onParry);
  on('music:bar', onBar);
  on('enemy:despawn', (p) => {
    if (!e || !p || p.enemy !== e) return;
    if (fighting() && (e.hp <= 0 || !e.alive)) beginSilence(); else e = null;
  });
  on('game:start', () => { if (fighting()) song(0); removeEnemy(); B.phase = 'under'; B.rise = 0; B.forced = false; });
}

export function update(dt) {
  const live = !!(G.sys.net && G.sys.net.live && G.mode !== 'title' && G.mode !== 'boot');   // others are fighting on while this player reads a menu
  if (!(dt > 0) || !scene || (G.mode !== 'play' && !live) || !G.world || !G.player) return;
  if (!home) findHome();
  S.tick(inReach(DEF.id, G.player.pos.x, G.player.pos.z));
  if (S.asking) return;                                    // the room is about to say how she stands
  B.t += dt;
  switch (B.phase) {
    case 'under':
      B.rise = 0;
      if (dark() && !gone() && G.sys.enemies) { B.phase = 'rising'; B.t = 0; }
      break;
    case 'rising':
      B.rise = Math.min(1, B.rise + dt / RISE_TIME);
      if (!dark() || gone()) B.phase = 'sinking';
      else if (B.rise >= 1) { makeEnemy(); B.phase = 'risen'; bell(73.42, 0.4, 6, false); }
      break;
    case 'risen': {
      if (!e) { makeEnemy(); break; }
      if (!S.live) e.hp = e.maxHp;
      if (!dark() || gone()) { removeEnemy(); B.phase = 'sinking'; break; }
      const p = G.player.pos, opened = Object.keys(G.world.waypoints || {}).length >= 2;   // new players can walk past her
      if (opened && G.player.state !== 'dead' && Math.hypot(p.x - home.x, p.z - home.z) < WAKE_NEAR) wake();
      break;
    }
    case 'sinking':
      B.rise = Math.max(0, B.rise - dt / RISE_TIME);
      if (B.rise <= 0) B.phase = 'under';
      else if (dark() && !gone()) B.phase = 'rising';
      break;
    case 'home':
      if (!e) { B.phase = 'risen'; break; }
      if (!S.live) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.2 * dt);
      if (S.live ? B.t > 3 : e.hp >= e.maxHp) { S.rest(); B.helped = false; B.phase = 'risen'; B.stage = 1; B.broke = false; B.heartHp = B.heartMax; B.perfect = 0; e.defense = enemyStats(DEF, DEF.level).def; }
      break;
    case 'roar': case 'fight': case 'stagger':
      if (!e) { B.phase = 'risen'; break; }
      fightStep(dt);
      break;
    case 'silence':
      if (!B.rang && B.t >= 4) lastRing();
      if (B.t > 20) { B.phase = 'under'; B.rise = 0; B.forced = false; }
      break;
  }
  if (S.live && B.phase !== 'silence') { if (S.lead) tellAll(); else follow(); }
  if (e) bossBar(e, DEF, fighting() && Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z) < GIVE_UP, B.stage - 1);
  keepSong();
  pose(dt); poseBeacon(); jingle(dt);
}
