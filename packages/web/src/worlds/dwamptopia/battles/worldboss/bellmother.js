// Mother Hen and her choir at the Hollow Crown. Keep the original save, network
// and audio keys. The first hen wakes the flock before Noctyra starts her fight.
//  Until the real song exists every bell is made in code; the cue names below are agreed with the Music chat
// and sent as 'music:cue' events { id, bar, beat, boss } so the song can follow her (or she it, later).
import * as THREE from 'three';
import { G, on, emit, heightAt, enemyStats } from '../../../../core.js';
import { burst, anySeed } from '../../equipment/loot/table.js';
import { weaponTypeOf } from '../../equipment/arms.js';
import { ITEMS } from '../../content/data.js';
import { spawn, kill } from '../../../../rendering/fx.js';
import { toonMat, glowMat, addOutline } from '../../../../rendering/toon.js';
import { dangerWord } from '../../equipment/gear.js';
import * as heroes from '../../../../net/heroes.js';
import * as audio from '../../../../audio/audio.js';
import * as drama from './drama.js';
import { mover, spring, wrap, clamp01, smooth } from './motion.js';
import { FOES } from './foes.js';
import { share, guardHp, inReach, bossBar, POKE } from './share.js';
import { build as buildBody, henGeo } from './bellbody.js';
import * as epic from '../epic/index.js';

/** The middle of the Hollow Crown. BELL and the map mark lie outside Noctyra's arena (24 m around 30, -34), so arriving never starts Noctyra. She stands at HOME; the bell that starts her stands at BELL; the fight is around FIGHT. */
const HOME = FOES.bellmother.home, BELL = { x: 30, z: -6 }, FIGHT = { x: 30, z: -27 }, MID = { x: 30, z: -30 };
const REST_MS = FOES.bellmother.back * 1000;

const DEF = {
  id: 'bellmother', name: 'Mother Hen', title: 'Conductor of the Roost', tag: 'boss', ai: 'external', external: true, element: 'none',
  level: FOES.bellmother.level, hp: FOES.bellmother.hp, atk: 108, def: 70, poise: 1500, radius: 4.2, height: 15, xp: 0, glint: [300, 420], resist: {},
  shield: null, attacks: [], drops: [],
};
const MATS = {
  bronze: { id: 'bellmother_bronze', name: 'Bronze Feather', rarity: 4, n: 3, icon: 'ore', trait: 'toll',
    desc: 'A feather from Mother Hen’s mantle. It lends any weapon Toll, a heavy blow that staggers nearby foes.' },
  clapper: { id: 'bellmother_clapper', name: 'Heart Egg', rarity: 5, n: 1, icon: 'core', trait: 'toll',
    desc: 'A warm egg from the Hollow Crown. A weapon forged with it sings on a perfect parry.' },
};

// ---- the song clock (agreed with Music) --------------------------------------------------------------------------
export const BPM = 66, BEAT = 60 / BPM, BAR = BEAT * 3;
export const CUES = { wake: 'bm_wake', storm: 'bm_storm', lament: 'bm_lament', silence: 'bm_silence', last: 'bm_last_ring', parry: 'bm_parry_ring' };
const SONG = [null, CUES.wake, CUES.storm, CUES.lament];
// hits: the beats on which it lands, for each stage. Beat 3 is the next bar line.
const MOVES = {
  sweep: { kind: 'melee', cue: 'bm_toll_low', tones: [73.42], range: 14, arc: 2.4, dmg: 1.0, hits: [, [3], [3, 4], [3, 4]] },
  veil: { kind: 'beam', cue: 'bm_toll_mid', tones: [110], range: 26, width: 5, dmg: 1.1, hits: [, [3], [3, 4], [3, 4, 5]] },
  bells: { kind: 'rain', cue: 'bm_toll_high', tones: [146.83], range: 40, dmg: 0.8, hits: [, [3], [3, 4], [3, 4, 5]] },
  chord: { kind: 'nova', cue: 'bm_toll_chord', tones: [146.83, 174.61, 220], range: 17, dmg: 1.1, hits: [, [3], [3], [3, 5]] },
  chain: { kind: 'melee', cue: 'bm_toll_low', tones: [98], range: 14, arc: 2.6, dmg: 0.85, hits: [, [3], [3, 4], [3, 4, 5]] },       // right, left, both hands
  final: { kind: 'slam', cue: 'bm_toll_chord', tones: [55, 73.42], range: 46, dmg: 1.9, hits: [, [12], [12], [12]] },                  // four bars of dread
};
const STAGE_MOVES = [null, ['sweep', 'veil', 'bells'], ['sweep', 'veil', 'bells', 'chord', 'chain'], ['chain', 'veil', 'bells', 'chord', 'chain']];
const FOCUS = 0.05, WIDE = 34, TIGHT = 18;          // health that breaks the last toll; how far the silence stays away, and how near it comes
const STAGE_LOOK = [null, { heart: '#7fe0c0', glow: 0.7, droop: 0, wind: 2.5, spin: 0.16 }, { heart: '#8fd4ff', glow: 1.0, droop: 0, wind: 10, spin: 0.55 }, { heart: '#d49bff', glow: 1.3, droop: 0.2, wind: 6, spin: 0.3 }];
// sky and light: dusk, storm, the lament, and the morning that comes when her song is finished
const SKY = [null, { sun: '#ffd6a0', shade: '#655c94', haze: '#5a4a90', low: '#a5679a', high: '#1b1744', rim: '#ffd98a', dark: 0.6, thick: 1.4 },
  { sun: '#bfe4ff', shade: '#46568c', haze: '#23456f', low: '#3f7fa8', high: '#0a1130', rim: '#9fe0ff', dark: 0.72, thick: 2 },
  { sun: '#e6b8ff', shade: '#54407e', haze: '#3a1a55', low: '#a03a74', high: '#090417', rim: '#ff9fe6', dark: 0.8, thick: 2.3 }];
const NIGHT = { sun: '#8fa0ff', shade: '#3a3860', haze: '#15133a', low: '#2a2a66', high: '#05040f', rim: '#c9b8ff', dark: 0.86, thick: 2.2 }, DAWN = { sun: '#ffe2b0', shade: '#8a86c8', haze: '#ffcf9f', low: '#ffd9a6', high: '#6f8fd8', rim: '#fff0c8', dark: 0, thick: 0.8 };

const SEE_FAR = 520, HINT_NEAR = 34, GIVE_UP = 58, HELP_NEAR = 60, RISE_TIME = 6;

let scene = null, rig = null, beacon = null, props = null, starter = null, hinted = false, home = null, fight = null;
let e = null;
const B = { bar0: null, seq: 0, seenSeq: -1, told: '', phase: 'under', t: 0, rise: 0, yaw: 0, stage: 1, clock: 0, beat: -1, bar: 0, pending: null, lastStrike: -10, roarUntil: 0, stagUntil: 0,
  activeT: 0, openT: 0, heartHp: 0, heartMax: 0, broke: false, perfect: 0, helped: false, helpers: 0, rang: false, sing: 0, speed: 1,
  flash: 0, jingleT: 1, forced: false, lastMove: null, nextBar: 0, phrases: 0, finals: 0, wall: WIDE, wallBar: -1, look: null };
const ground = (x, z) => Math.max(heightAt(x, z), 0);

function save() { const w = G.world; if (!w.worldboss) w.worldboss = {}; if (!w.worldboss[DEF.id]) w.worldboss[DEF.id] = { kills: 0, day: 0 }; return w.worldboss[DEF.id]; }
function gone() { if (S.live) return S.gone; const s = save(), d = Date.now() - (s.at || 0); return s.kills > 0 && d >= 0 && d < REST_MS; }
/** Noctyra waits here in the story: while she does, Mother Hen stays away. While Mother Hen fights, enemies.js and the server hold Noctyra back. */
const falling = () => G.enemies.some((q) => q.defId === 'noctyra' && q._dying && !q.removed);
let quiet = 0;                                             // seconds left of the hush after Noctyra's fall
const taken = () => quiet > 0 || falling() || G.enemies.some((q) => q.defId === 'noctyra' && q.alive && !q.removed);
const noctyraUp = () => G.boss.active || quiet > 0 || falling() || G.enemies.some((q) => q.defId === 'noctyra' && q.alive && !q.removed && q.state !== 'dormant');
const free = () => B.forced || fighting() || (S.live && !S.lead && !!farWord && farWord[3] >= 2 && farWord[3] <= 4) || !taken();
/** The first bell is rung: she is standing there and wakes, or she is called up from under the Crown. */
function ring() {
  if (gone() || noctyraUp()) return false;
  if (!S.lead) { S.poke(POKE.WAKE); return true; }
  if (!e) { if (B.phase !== 'under' && B.phase !== 'rising' && B.phase !== 'sinking') return false; makeEnemy(); B.phase = 'risen'; }
  if (B.phase !== 'risen') return false;
  rise(); return true;
}
const fighting = () => B.phase === 'roar' || B.phase === 'fight' || B.phase === 'stagger';

function findHome() { home = { ...HOME }; fight = { ...FIGHT }; B.yaw = 0; }

// ---- together (share.js; the server's half is referee.js) ----------------------------------------------------------
// The lead's game picks the blows. The others hear each one the bar before it lands, start her song on that bar and play the blow.
// A swarm is a bells phrase with doubled side and one extra elapsed-time word.
// All clients derive the same circles without transmitting 120 pairs of coordinates.
const FLOCK = [3, 5, 7, 9, 11, 13], DOWN = 4;
const signature = move => { if (near(60)) emit('boss:signature', { name: 'Mother Hen', move }); };
const PH = ['under', 'risen', 'roar', 'fight', 'stagger', 'home'], MV = Object.keys(MOVES);
let farWord = null;
const S = share(DEF.id, {
  hp(hp, max, d, by, weak, mine) { if (!e) return; e.maxHp = max; e.hp = hp; if (weak && !mine) hurtHeart(d); },
  act(a) { farWord = a; follow(); },
  poke(c, v) {
    if (c === POKE.WAKE && S.lead && !fighting()) { ring(); return; }
    if (!e || !S.lead) return;
    if (c === DOWN && B.pending?.flock && v === B.seq % 1000) { land(true); return; }
    if (c === POKE.WAKE) wake(); else if (c === POKE.STAGGER) e.staggerT = Math.max(e.staggerT, 1);
    else if (c === POKE.PARRY) {
      drama.last.turned(e);                                // word travels: a friend's parry may come just after the toll has landed here
      if (drama.last.late(e) && B.phase === 'fight') breakFinal();
      else if (B.pending || B.activeT > 0) { answered(); bell(587.3, 0.4, 3, true); }
    }
  },
  take() { if (B.pending?.flock) { unmark(); rig.hush(); } B.flightAt = B.bar + 7; B.seq = Math.max(B.seq, B.seenSeq); B.bar0 = null; B.nextBar = B.bar + 1; B.pending = null; e && drama.last.end(e); B.roarUntil = Math.min(B.roarUntil, B.bar + 2); B.stagUntil = Math.min(B.stagUntil, B.bar + 2); },
  fall(n) { B.helpers = n - 1; beginSilence(true); },
  fell() { beginSilence(false); },
});
function tellAll() {
  const ph = PH.indexOf(B.phase); if (ph < 0) return;
  const a = [home.x, home.z, B.yaw, ph, B.seq, B.stage, B.pending ? MV.indexOf(B.pending.name) : -1, B.broke ? 1 : 0, e ? drama.last.from(e) : 0, B.pending ? B.pending.side : 0];
  if (B.pending?.flock) {
    a[9] *= 2;
    // Keep a valid three-impact rain pattern for a teammate on an older build.
    for (const w of B.pending.waves.slice(0,3)) a.push(w[7].x,w[7].z);
    a.push(B.pending.t);
  }
  else if (B.pending) for (const q of B.pending.spots) a.push(q.x, q.z);
  const sig = B.phase + B.seq + B.stage + B.broke + !!B.pending, soon = sig !== B.told; B.told = sig;
  S.tell(a, soon);
}
function follow() {
  if (!farWord || S.lead || !home || B.phase === 'silence') return;
  const [, , yaw, ph, seq, stage, mv, broke, from, side] = farWord, phase = PH[ph];
  if (!e) { if (phase === 'under' || (B.rise < 1 && phase !== 'roar')) return; makeEnemy(); if (B.phase === 'rising' || B.phase === 'under') B.phase = 'risen'; }
  if (broke && !B.broke) breakHeart();
  if (stage > B.stage && phase === 'roar') { B.stage = stage; stageFx(); return; }
  B.stage = stage || 1;
  if (B.pending?.flock && mv < 0 && phase === 'fight') { unmark(); rig.hush(); B.pending = null; e._atk = null; }
  if (phase === 'roar' && !fighting()) { rise(); return; }
  if (mv >= 0 && seq !== B.seenSeq) {
    B.seenSeq = B.seq = seq; if (B.phase !== 'fight') { B.phase = 'fight'; e.invuln = false; e.aggro = true; }
    const spots = []; for (let i = 10; i + 1 < farWord.length; i += 2) spots.push({ x: farWord[i], z: farWord[i + 1] });
    const swarm = MV[mv] === 'bells' && Math.abs(side) === 2;
    B.yaw = yaw; warn(MV[mv], yaw, spots, side < 0 ? -1 : 1, from, swarm, swarm ? farWord.at(-1) : 0); return;
  }
  if (phase === 'stagger' && B.phase !== 'stagger') {
    if (B.pending?.flock && near()) emit('toast', { text: 'She’s down! Strike the heart egg.', kind:'good', icon:'boss' });
    reel(99);
  }
  else if (phase === 'fight' && (B.phase === 'stagger' || B.phase === 'roar')) { B.phase = 'fight'; e.invuln = false; e.aggro = true; e.state = 'chase'; guard(); }
  else if ((phase === 'home' || phase === 'risen') && fighting()) { goHome(); B.phase = phase; }
  if (phase === 'risen') { B.broke = false; B.heartHp = B.heartMax; B.perfect = 0; }
}

// ---- bells made in code -------------------------------------------------------------------------------------------
const PARTIALS = [[0.5, 0.55, 1.5], [1, 1, 1], [1.19, 0.5, 0.75], [1.5, 0.42, 0.6], [2, 0.34, 0.5], [2.51, 0.2, 0.35], [2.66, 0.17, 0.3], [3.01, 0.13, 0.24], [4.17, 0.08, 0.15]];
function bell(f, vol, dur, bright) {
  let o = null; try { o = audio.sfxOut && audio.sfxOut(); } catch (err) { o = null; }
  if (!o || !o.ac || !o.out) return;
  const p = G.player && G.player.pos, at = home || HOME;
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
// The boss song (src/worlds/dwamptopia/battles/bossong.js, team Music) follows 'music:boss' { id, phase }: 1-3 the sections, 4 the ending, 0 stop.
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
  if (p && p.id === DEF.id && p.section === 'bm_silence' && B.phase === 'silence' && !B.rang && ++B.endBars === 2) { lastRing(); return; }   // her last ring is the song's
  if (!p || p.id !== DEF.id || !fighting()) return;
  const mine = Math.round(B.clock / BAR);
  if (B.bar0 === null || Math.abs((p.bar - B.bar0) * BAR - B.clock) > BAR * 1.5) B.bar0 = p.bar - mine;
  B.clock = Math.max((p.bar - B.bar0) * BAR, Math.floor(B.clock / BAR) * BAR) + 0.001;      // never back into a bar that has begun
}

// ---- look -----------------------------------------------------------------------------------------------------------
const henPaint = (glow, light) => toonMat('#ffffff', { unique: true, vertexColors: true, emissive: glow, emissiveIntensity: light, rim: 0.5 });
function buildBeacon() {
  const g = new THREE.Group(), mat = glowMat('#ffe2a0', { opacity: 0.2, unique: true });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 7, 160, 16, 1, true), mat); col.position.y = 80; g.add(col);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.35, 6, 32), glowMat('#fff6dc', { opacity: 0.32, unique: true })); ring.rotation.x = Math.PI / 2; g.add(ring);
  g.visible = false; scene.add(g);
  return { g, col, ring, mat };
}
/** Her floor on the Crown: golden rings in the stone, eight bells on crooks around it, and the bell that starts the fight. */
function buildProps() {
  const g = new THREE.Group(), gold = toonMat('#e2b25a', { emissive: '#8a5a1e', emissiveIntensity: 0.25 }), stone = toonMat('#cfc6dc'), posts = [];
  g.position.set(MID.x, ground(MID.x, MID.z), MID.z);
  const add = (geo, mat, x, y, z, p, ol) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (ol !== false) addOutline(m, 0.035); p.add(m); return m; };
  const inlay = glowMat('#ffd98a', { opacity: 0.35, unique: true });
  for (const [a, b] of [[23.6, 24], [24.5, 24.62], [9.8, 10]]) { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 96), inlay); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; g.add(m); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), inlay); m.rotation.set(-Math.PI / 2, 0, a); m.position.set(Math.sin(a) * 22, 0.06, -Math.cos(a) * 22); g.add(m); }
  const crook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, 3.4, 0], [0, 4.9, 0.4], [0, 5.3, 1.3], [0, 4.7, 1.9]].map((v) => new THREE.Vector3(...v))), 20, 0.14, 7);
  const singer = henGeo(1.35);
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * Math.PI * 2, post = new THREE.Group(); post.position.set(Math.sin(a) * 31, 0, Math.cos(a) * 31); post.rotation.y = a + Math.PI; g.add(post);
    add(new THREE.CylinderGeometry(0.55, 0.75, 0.6, 10), stone, 0, 0.3, 0, post); add(crook, gold, 0, 0, 0, post);
    const swing = new THREE.Group(); swing.position.set(0, 4.7, 1.9); post.add(swing);
    const mat = henPaint('#7fc4e6', 0.3); add(singer, mat, 0, -1.35, 0, swing);
    posts.push({ swing, mat, i });
  }
  const st = new THREE.Group(); st.position.set(BELL.x - MID.x, 0, BELL.z - MID.z); g.add(st);
  add(new THREE.CylinderGeometry(0.7, 0.95, 0.5, 12), stone, 0, 0.25, 0, st); add(new THREE.CylinderGeometry(0.3, 0.45, 0.7, 12), stone, 0, 0.8, 0, st);
  const bellMat = henPaint('#ffd98a', 0.7), hang = new THREE.Group(); hang.position.y = 2.75; st.add(hang);
  add(singer, bellMat, 0, -1.5, 0, hang);
  const arch = add(new THREE.TorusGeometry(0.95, 0.1, 8, 20, Math.PI), gold, 0, 1.85, 0, st); arch.scale.y = 1.1;
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.7, 40), glowMat('#ffe9b0', { opacity: 0.5, unique: true })); halo.rotation.x = -Math.PI / 2; halo.position.y = 0.08; st.add(halo);
  const hush = new THREE.Group(); hush.position.set(FIGHT.x - MID.x, 0, FIGHT.z - MID.z); g.add(hush);
  const edge = glowMat('#c9a8ff', { opacity: 0, unique: true }), veilMat = new THREE.MeshBasicMaterial({ color: '#221a44', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.008, 6, 90), edge); rim.rotation.x = Math.PI / 2; rim.position.y = 0.15; hush.add(rim);
  const pall = new THREE.Mesh(new THREE.RingGeometry(1, 2.6, 80), veilMat); pall.rotation.x = -Math.PI / 2; pall.position.y = 0.1; hush.add(pall);
  const curtain = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 1, 72, 1, true), edge); curtain.position.y = 0.9; curtain.scale.y = 1.8; hush.add(curtain);
  g.visible = false; scene.add(g);
  return { g, hush, edge, veilMat, inlay, posts, st, hang, bellMat, halo, rung: 0 };
}
function poseProps(dt) {
  if (!props) return;
  const p = G.player.pos, away = noctyraUp() && !fighting();
  props.g.visible = !away && Math.hypot(p.x - MID.x, p.z - MID.z) < 260;
  starter.enabled = !gone() && !noctyraUp() && !fighting() && B.phase !== 'silence' && B.phase !== 'home';
  if (!props.g.visible) return;
  const on = fighting(), beat = on ? 1 - (B.clock / BEAT) % 1 : 0, first = on && B.beat % 3 === 0, L = STAGE_LOOK[on ? B.stage : 1];
  props.inlay.opacity = on ? 0.25 + beat * (first ? 0.5 : 0.18) : 0.3 + 0.08 * Math.sin(G.time.now * 1.5);
  props.inlay.color.set(on ? L.heart : '#ffd98a');
  for (const q of props.posts) { q.swing.rotation.x = Math.sin(G.time.now * 2.4 + q.i * 0.8) * (on ? 0.12 + 0.12 * B.stage : 0.04); q.mat.emissive.set(on ? L.heart : '#7fc4e6'); q.mat.emissiveIntensity = on ? 0.3 + beat * (first ? 0.9 : 0.3) : 0.3; }
  const near = clamp01((WIDE - B.wall) / 4) * (on ? 1 : 0); props.hush.visible = near > 0.01;
  if (near > 0.01) { props.hush.scale.set(B.wall, 1, B.wall); props.edge.opacity = near * (0.22 + 0.3 * beat); props.veilMat.opacity = near * 0.55; }
  props.rung = Math.max(0, props.rung - dt * 0.5);
  props.hang.rotation.x = Math.sin(G.time.now * 9) * props.rung * 0.7;
  props.bellMat.emissiveIntensity = starter.enabled ? 0.2 + 0.15 * Math.sin(G.time.now * 3) + props.rung : 0.15 + props.rung;
  B.sunk = (B.sunk || 0) + ((on || B.phase === 'silence' ? 1 : 0) - (B.sunk || 0)) * Math.min(1, dt * 1.5); props.st.position.y = -5 * B.sunk; props.st.visible = B.sunk < 0.97;     // the bell that called her makes room
  props.halo.visible = starter.enabled; props.halo.scale.setScalar(1 + 0.12 * Math.sin(G.time.now * 3));
}
/** The clear way to begin: the glass bell in front of her. */
function buildStarter() {
  starter = { id: 'bm_first_bell', kind: 'worldboss', x: BELL.x, y: ground(BELL.x, BELL.z), z: BELL.z, radius: 2.4, prompt: 'Greet the choir hen', label: 'Mother Hen', enabled: false, auto: false, obj: null, ref: null,
    use: () => { if (!starter.enabled || !ring()) return false; props.rung = 1; bell(587.3, 0.6, 5, true); return true; } };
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
  Object.assign(B, { stage: 1, pending: null, nextBar: 0, phrases: 0, finals: 0, wall: WIDE, broke: false, perfect: 0, helped: false, helpers: 0, openT: 0, activeT: 0 });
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
  B.phase = 'roar'; B.clock = 0; B.beat = -1; B.bar = 0; B.roarUntil = 2; B.nextBar = 2; B.phrases = B.finals = 0; B.wall = WIDE; B.stage = 1; B.bar0 = null;
  e.aggro = true; e.invuln = true; e.state = 'roar';
  bell(55, 0.9, 7, true); bell(110, 0.5, 5, false);
  entrance();
  cue(SONG[1]);
  song(1);
}
const near = (r = 50) => Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z) < r;
/** Where the camera stands to show her: low on the floor, side metres off the middle and out metres in front of her. */
const spot = (side, up, out) => ({ x: home.x + side, y: ground(home.x, home.z) + up, z: home.z + out });
/** She wakes: her chains pull tight, the camera climbs from her hem to her face, and her name stands under it. */
function entrance() {
  if (!near()) return;
  epic.impact(home.x, home.z, { power: 1.3, r: 20, color: STAGE_LOOK[1].heart, crack: false }); epic.flash('#ffe2a0', 0.4);
  epic.shot({ from: spot(9, 1.2, 13), to: spot(6, 2.4, 25), look: spot(0, 4, 0), lookTo: spot(0, 15.5, 0), dur: 4.7 });
  epic.card(DEF.name, 'She rings for a village no one remembers', { color: '#ffe2a0', dur: 4.6 });
}
function goHome() {
  rig.hush(); B.phase = 'home'; B.t = 0; B.pending = null; B.wall = WIDE; unmark();
  song(0);
  if (e) { drama.last.end(e); guard(); e.aggro = false; e.state = 'idle'; e._atk = null; e.invuln = false; }
}

// ---- the blows, one bar ahead ----------------------------------------------------------------------------------------
/** Her heart lies open while she reels: blows count half as much again. */
function guard() { const d = enemyStats(DEF, DEF.level).def; e.defense = B.phase === 'stagger' ? -0.35 * (150 + 10 * DEF.level) : Math.round(d * (B.broke ? 0.8 : 1)); }
function reel(bars) {
  drama.last.end(e, !!B.pending && B.pending.name === 'final'); unmark();
  B.phase = 'stagger'; B.stagUntil = B.bar + bars; B.pending = null; B.activeT = 0; e._atk = null; e.state = 'stagger'; B.flash = 1; guard(); rig.hush();
  epic.sparks(rig.at.heart.x, rig.at.heart.y, rig.at.heart.z, { n: 34, power: 1.5, color: '#ffd27a' });
}
function toll() {
  const t = nearest(); if (!t || t.d > 46) return;
  const flock = !B.next && B.stage >= 2 && B.bar >= B.flightAt;
  let name = B.next;
  if (name) B.next = null;
  else if (flock) { name = 'bells'; B.flightAt = B.bar + 13; }
  else if (B.stage === 3 && B.phrases >= (B.finals ? 7 : 2)) { name = 'final'; B.phrases = 0; B.finals++; }
  else {
    const fit = STAGE_MOVES[B.stage].filter((m) => MOVES[m].range + DEF.radius >= t.d), fresh = fit.filter((m) => m !== B.lastMove), pick = fresh.length ? fresh : fit;
    name = pick.length ? pick[(Math.random() * pick.length) | 0] : 'bells'; B.phrases++;
  }
  const near = _f.filter((q) => Math.hypot(q.x - home.x, q.z - home.z) < 46), q0 = near.length > 1 && Math.random() < 0.4 ? near[(Math.random() * near.length) | 0] : t.q;      // nobody only watches
  const yaw = Math.atan2(q0.x - home.x, q0.z - home.z), side = Math.random() < 0.5 ? -1 : 1, spots = [];
  if (name === 'bells' && !flock) {
    const waves = MOVES.bells.hits[B.stage].length;
    for (const q of near.slice(0, 2)) for (let w = 0; w < waves; w++) { const a = Math.random() * Math.PI * 2, r = w * (1.5 + Math.random() * 2); spots.push({ x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r }); }
    for (let i = 0; i < waves * 2; i++) { const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 7; spots.push({ x: t.q.x + Math.cos(a) * r, z: t.q.z + Math.sin(a) * r }); }
  }
  B.seq++; B.yaw = yaw;
  warn(name, yaw, spots, side, 0, flock);
}
const marks = [];
/** A phrase that is broken off takes its marks from the ground. */
function unmark() { for (const h of marks) kill(h); marks.length = 0; }
/** The shapes of blow i on the ground. */
function shapesOf(q, i) {
  if (q.flock) return q.waves[i];
  const m = MOVES[q.name], at = { x: e.x, z: e.z };
  if (q.name === 'bells') return q.spots.filter((s, k) => k % q.hits.length === i).map((s) => ({ type: 'circle', x: s.x, z: s.z, radius: 3 }));      // wave after wave
  if (q.name === 'veil') return [{ type: 'line', ...at, yaw: q.yaw + (i === 1 ? q.side * 0.42 : 0), length: m.range, width: m.width }];
  if (q.name === 'chord' || q.name === 'final') return [{ type: 'circle', ...at, radius: m.range }];
  return [{ type: 'arc', ...at, yaw: q.yaw, range: m.range, arc: m.arc }];
}
const inside = (s, p) => {
  const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz);
  if (s.type === 'circle') return d < s.radius + 1.2;
  if (s.type === 'arc') return d < s.range + 1 && Math.abs(wrap(Math.atan2(dx, dz) - s.yaw)) < s.arc / 2 + 0.1;
  const f = dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw), r = Math.abs(dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)); return f > -1 && f < s.length + 1 && r < s.width / 2 + 1;
};
/** One bar before a blow: its bell, and its place on the ground. from: her health when another game began the last toll. */
// Alternating gaps between rows let melee players survive without a bow.
// Rotate the carpet each wave so the safe spaces walk across the arena.
function wave(i, side) {
  const angle = i * side * Math.PI / 7, c = Math.cos(angle), s = Math.sin(angle), out = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
    const x = (col - 2) * 8 + ((row + i) % 2 ? 2 : -2), z = (row - 1.5) * 8;
    out.push({ type:'circle', x:fight.x + x*c - z*s, z:fight.z + x*s + z*c, radius:2.45 });
  }
  return out;
}
function land(shot) {
  if (!B.pending?.flock) return;
  reel(shot ? 3 : 2);
  if (near()) emit('toast', { text: shot ? 'Shot down! Strike the exposed heart egg.' : 'She’s landed. Close in!', kind:'good', icon:'boss' });
}
function warn(name, yaw, spots, side, from, flock = false, elapsed = 0) {
  const m = MOVES[name];
  marks.length = 0;
  B.pending = { name, yaw, spots, side, hits: m.hits[B.stage] || m.hits[1], i: 0, told: 0, rung: 0, t: 0, at: B.clock, bar: B.bar }; B.lastMove = name;
  if (flock) {
    const q = B.pending;
    q.flock = true; q.hits = FLOCK; q.waves = FLOCK.map((_,i) => wave(i,side));
    q.t = Math.max(0,Math.min(elapsed || 0, FLOCK.at(-1)*BEAT));
    // A late arrival never receives a hit before seeing its warning.
    while (q.i < FLOCK.length && FLOCK[q.i]*BEAT < q.t + 0.65) q.i++;
    q.told = q.i;
    rig.letGo();
    signature('Skyfall Roost');
    if (near()) emit('toast', {text:'Dodge the circles! Hit her with a bow or wait for her to land.',kind:'warn',icon:'boss'});
  }
  e.yaw = yaw; e._atk = null; e.state = 'windup'; e.stateT = 0;
  if (name === 'final') {
    signature('Final Chorus');
    drama.last.begin(e, { focus: FOCUS, by: 'Break her last toll, or parry it', from });
    emit('toast', { text: 'Final Chorus! Deal 5% of her max HP or parry the last beat.', kind: 'warn', icon: 'boss' }); epic.kick(0.5);
  }
  if (!flock) cue(m.cue, { move: name });
  phrase(0);
}
/** Runs the blows of one phrase: the bells that call them, their marks on the ground, the sign, and the blows. */
function phrase(dt) {
  const q = B.pending, m = MOVES[q.name], n = q.hits.length; q.t = S.lead ? Math.max(q.t, B.clock - q.at) : q.t + dt;
  const beat = q.t / BEAT;
  if (q.i >= n) { land(false); return; }
  while (!q.flock && q.rung < n && beat >= q.hits[q.rung] - (q.name === 'final' ? 12 : 3) - 0.01) { for (const f of m.tones) bell(f * (1 + q.rung * 0.1225), q.name === 'chord' ? 0.45 : 0.7, 4, true); q.rung++; }
  while (q.told < n && beat >= q.hits[q.told] - (q.told ? 2 : 99)) {
    const dur = q.hits[q.told] * BEAT - q.t;
    for (const s of shapesOf(q, q.told)) marks.push(spawn('telegraph', s.type === 'arc' ? { x: s.x, z: s.z, shape: 'cone', yaw: s.yaw, radius: s.range, arc: s.arc, dur } : s.type === 'line' ? { x: s.x, z: s.z, shape: 'line', yaw: s.yaw, length: s.length, width: s.width, dur } : { x: s.x, z: s.z, shape: 'circle', radius: s.radius, dur }));
    if (q.flock) for (const c of q.waves[q.told]) rig.dropBell(c.x,c.z,Math.max(0.01,dur),{ size:0.68, stay:0.2, swarm:true });
    else if (q.name === 'bells') shapesOf(q, q.told).forEach((c, k) => rig.dropBell(c.x, c.z, dur, { size: 0.8, stay: 3.5, land: () => epic.impact(c.x, c.z, { power: k < 2 ? 0.55 : 0.4, r: 4, crack: k < 3, color: STAGE_LOOK[B.stage].heart }) }));
    q.told++;
  }
  if (q.name === 'final') {
    const b = Math.floor(beat / 3); if (b !== q.count) { q.count = b; if (b > 0 && b < 4) { bell(55 * (1 + b * 0.189), 0.8, 4, true); epic.kick(0.3 + b * 0.2); B.flash = 0.5 + b * 0.2; epic.ring(e.x, e.z, { r: 14 + b * 7, dur: 0.9, color: STAGE_LOOK[3].heart }); epic.dust(e.x, e.z, { r: 6, power: 0.6 + b * 0.2, n: 14 }); } }
    if (S.lead && drama.last.broken(e)) { breakFinal(); return; }
  }
  // the sign shows only when the next blow would find this hero
  const lands = q.hits[q.i] * BEAT;
  if (shapesOf(q, q.i).some((s) => inside(s, G.player.pos))) { e._atk = { kind: m.kind, windup: lands, active: 0.2, lands, reach: 99, radius: 99, arc: 9 }; e._atkI = B.seq * 8 + q.i; e.state = 'windup'; e.stateT = q.t; } else e._atk = null;
  if (q.t < lands) return;
  strike(q, q.i++);
  if (B.pending === q && q.flock && q.i >= n) { land(false); return; }
  if (B.pending === q && q.i >= n) { if (q.name === 'final') drama.last.end(e, drama.last.broken(e)); B.pending = null; B.openT = 1.8; B.nextBar = B.bar + (B.stage === 1 ? 2 : q.name === 'final' ? 2 : 1); }
}
function strike(q, i) {
  const m = MOVES[q.name], cb = G.sys.combat, o = { dmg: m.dmg * (q.name === 'chain' && i === 2 ? 1.35 : 1), element: 'none', knock: q.name === 'veil' || q.name === 'final' ? 11 : 6, heavy: true, kind: m.kind, grounded: q.name === 'chord' };
  const shapes = shapesOf(q, i), hit = shapes.find((s) => inside(s, G.player.pos)), s = shapes[0];
  e.state = 'active'; B.activeT = 0.3; q.last = i;
  const color = STAGE_LOOK[B.stage].heart, sx = Math.sin(s.yaw || 0), sz = Math.cos(s.yaw || 0);
  if (q.flock) {
    if (near()) epic.kick(0.25);
    if (hit) cb.enemyAttack(e,hit,{...o,dmg:0.62,knock:3,heavy:false});
    return;
  }
  if (q.name === 'bells') { bell(1174.7, 0.18, 1.2, true); bell(880, 0.14, 1.2, true); }
  else if (q.name === 'veil') {                      // a wall of sound rolls down the floor, and her cloth is thrown after it
    spawn('beam', { x: e.x, y: e.y + 5, z: e.z, yaw: s.yaw, length: m.range, radius: 2, dur: 0.45 }); rig.blow(sx * 120, 10, sz * 120);
    for (let k = 0; k < 4; k++) epic.cracks(e.x + sx * (7 + k * 6), e.z + sz * (7 + k * 6), { r: 3.4, dur: 5, color, wait: k * 0.05 });
    epic.impact(e.x + sx * 8, e.z + sz * 8, { power: 0.7, color, crack: false }); epic.dust(e.x + sx * 18, e.z + sz * 18, { r: 2, power: 0.9, n: 14 });
  } else if (q.name === 'chord') { epic.impact(e.x, e.z, { power: 1, r: m.range, color }); epic.flash(color, 0.25); rig.blow(0, 60, 0); if (near(30)) epic.hold(0.4); }
  else if (q.name === 'final') { epic.impact(e.x, e.z, { power: 1.5, r: 34, color }); epic.flash('#ffe9ff', 0.8); epic.debris(e.x + 8, e.z + 14, { r: 9, n: 14, power: 1.4 }); if (near(48)) epic.hold(1.3); bell(36.7, 1, 8, true); B.flash = 1.4; rig.blow(0, 160, 40); }
  else { epic.impact(e.x + sx * 8.5, e.z + sz * 8.5, { power: i === 2 ? 1.05 : 0.65, color }); if (near(24)) epic.hold(i === 2 ? 0.6 : 0.3); }
  bell(m.tones[0] / 2, 0.35, 1.6, false);
  if (hit) cb.enemyAttack(e, hit, o);             // a parry answers from in here (onParry). One blow hurts once, wherever its marks overlap
}
/** The last toll was parried, or enough of her strength was taken: she sinks down with her heart open. */
function breakFinal() {
  reel(3); bell(293.7, 0.8, 5, true); bell(440, 0.6, 4, true); bell(587.3, 0.5, 4, true);
  epic.impact(e.x, e.z, { power: 1.2, r: 22, color: '#ffd27a' }); epic.flash('#ffd27a', 0.5); if (near()) epic.hold(1);
  emit('toast', { text: 'The last toll breaks! Her heart lies open.', kind: 'good', icon: 'boss' });
}
/** Somebody turned a blow: she flinches. The last toll ends with it; other phrases go on. */
function answered() { B.flash = 1; flinch.kick(5); if (B.pending && B.pending.name === 'final' && S.lead) breakFinal(); }
function downbeat() {
  if (B.phase === 'roar') { if (B.bar < B.roarUntil) return; B.phase = 'fight'; e.invuln = false; e.state = 'chase'; }
  if (B.phase === 'stagger') { if (B.bar < B.stagUntil) return; B.phase = 'fight'; e.state = 'chase'; guard(); B.nextBar = B.bar; }
  if (B.pending) return;
  const f = e.hp / e.maxHp, want = f < 0.34 ? 3 : f < 0.67 ? 2 : 1;
  if (want > B.stage) { B.stage = want; stageFx(); return; }
  if (B.bar >= B.nextBar) toll();
}
/** In the lament silence closes in around the floor. Every game works it out for itself, and it wears only its own hero down. */
function wall(dt) {
  const goal = B.stage < 3 ? WIDE : B.phase === 'stagger' ? WIDE - 6 : TIGHT;
  B.wall += Math.max(-1.1 * dt, Math.min(9 * dt, goal - B.wall));
  if (B.stage < 3 || B.phase === 'roar') return;
  const p = G.player.pos, dx = p.x - fight.x, dz = p.z - fight.z, d = Math.hypot(dx, dz), beat = Math.floor(B.clock / BEAT);
  if (beat === B.wallBar) return; B.wallBar = beat;
  if (d > B.wall + 0.5 && d < 60) G.sys.combat.enemyAttack(e, { type: 'circle', x: p.x + dx / d * 1.2, z: p.z + dz / d * 1.2, radius: 2 }, { dmg: 0.16, element: 'none', knock: 5, heavy: false, kind: 'summon' });
}

/** From one part of her song to the next her body and the floor change: chains break, a second wheel opens, at last her gown bursts. */
// Local animation only. The network phase, attack clock and hit volume stay authoritative.
let charge = 0, mantle = 1;
function turnPage() {
  const L = STAGE_LOOK[B.stage];
  charge = near(70) ? 0.44 : 0;
  B.flash = epic.calm() ? 0.25 : 1.2;
  epic.impact(e.x, e.z, { power: 1.4, r: 26, color: L.heart }); epic.flash(L.heart, 0.6); rig.blow(B.stage === 2 ? 110 : -110, 25, -70);
  epic.cracks(home.x, home.z, { r: B.stage === 2 ? 20 : 27, dur: 90, color: L.heart });      // the floor stays broken under her
  if (!near()) return;
  if (B.stage === 2) epic.phaseShot({ from: spot(-13, 1.5, 22), to: spot(-9, 2, 26), look: spot(0, 11, 0), lookTo: spot(0, 15.5, 0), dur: 2.7 });
  else epic.phaseShot({ from: spot(5, 1.3, 15), to: spot(8, 2, 24), look: spot(0, 5, 0), lookTo: spot(0, 14, 0), dur: 2.7 });
}
function stageFx() {
  drama.last.end(e); unmark(); B.pending = null; e._atk = null; B.phase = 'roar'; B.phrases = 0; guard(); B.nextBar = B.bar + 2; B.roarUntil = B.bar + 2; e.invuln = true; e.state = 'roar';
  B.flightAt = B.nextBar;
  turnPage();
  bell(B.stage === 2 ? 98 : 65.4, 0.8, 6, true);
  cue(SONG[B.stage]);
  song(B.stage);
  emit('toast', { text: B.stage === 2 ? 'Mother Hen\'s song rises into a storm. Her whole flock joins in!' : 'Stay inside the purple ring. Outside, each beat deals damage.', kind: 'warn', icon: 'boss' });
}

// ---- hits, the heart, parries ------------------------------------------------------------------------------------------
function onHit(p) {
  if (!e || !p || p.target !== 'enemy' || p.enemy !== e || !(p.amount > 0)) return;
  B.helped = true;
  if (B.phase === 'risen') wake();
  flinch.kick(Math.min(1.2, 40 * p.amount / e.maxHp));
  const open = B.openT > 0 || B.phase === 'stagger';       // her heart is open for a moment after each blow
  S.hit(p.amount, open);
  if (B.pending?.flock && lift > 1 && weaponTypeOf(p.heroId) === 'bow' && ['normal','charged'].includes(p.kind)) {
    if (S.lead) land(true);
    else S.poke(DOWN, B.seq % 1000);
  }
  if (open) hurtHeart(p.amount);
}
/** Only the lead's game says when the crack rings clear; the others hear it. */
function hurtHeart(d) { if (B.broke) return; B.heartHp -= d; if (B.heartHp <= 0 && S.lead) breakHeart(); }
function breakHeart() {
  B.broke = true; B.heartHp = 0;
  if (B.pending && B.pending.name === 'final') guard(); else reel(2);
  bell(293.7, 0.8, 5, true); bell(440, 0.5, 4, true);
  emit('toast', { text: 'Her heart egg cracks. She sways, listening.', kind: 'good', icon: 'boss' });
}
function onParry(p) {
  if (!e || !p || p.enemy !== e) return;
  B.helped = true;
  if (p.perfect) B.perfect++;
  if (!S.lead) S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  if (!(B.pending || B.activeT > 0)) return;
  const hurt = Math.round(e.maxHp * (p.perfect ? 0.02 : 0.01));
  e.hp = Math.max(1, e.hp - hurt); S.hit(hurt, true); hurtHeart(hurt);
  answered();
  bell(587.3, 0.55, 3, true); if (p.perfect) bell(880, 0.35, 3, true);
  const P = G.player.pos; epic.sparks(P.x, P.y + 1.5, P.z, { n: p.perfect ? 30 : 16, power: p.perfect ? 1.4 : 0.9, color: '#ffe9b0' }); epic.ring(P.x, P.z, { r: p.perfect ? 7 : 4, dur: 0.4, color: '#ffe9b0' }); if (p.perfect) epic.flash('#ffe9b0', 0.25);
  cue(CUES.parry, { perfect: !!p.perfect });
}

// ---- the ending: silence, then one ring --------------------------------------------------------------------------------
/** paid: in a shared world the server says who helped; alone it is worked out here. */
function beginSilence(paid) {
  if (B.phase === 'silence' || !home) return;
  const p = G.player.pos, near = Math.hypot(p.x - home.x, p.z - home.z) < HELP_NEAR;
  B.endHelped = paid === undefined ? B.helped || near : paid; B.rise = 1; farWord = null; B.endRare = B.broke || B.perfect >= 3;
  B.phase = 'silence'; B.t = 0; B.rang = false; B.endBars = 0; B.pending = null; B.wall = WIDE; unmark();
  if (e) drama.fall(e);
  rig.hush(); rig.letGo(); B.shed = 0; B.rangAt = 0; epic.impact(home.x, home.z, { power: 1.1, r: 18, color: STAGE_LOOK[3].heart });
  removeEnemy();
  if (B.endHelped) { const s = save(); s.kills = (s.kills || 0) + 1; s.day = G.time.day; s.at = Date.now(); }
  cue(CUES.silence);
  if (near) song(4);
  emit('toast', { text: 'The hens settle on their perches, one by one.', kind: 'info', icon: 'boss' });
}
function lastRing() {
  B.rang = true; B.rangAt = B.t; B.flash = 1.5;
  bell(73.42, 1.0, 12, true); bell(146.83, 0.4, 9, true);
  epic.ring(home.x, home.z, { r: 34, dur: 2.6, color: '#ffe9b0' }); epic.ring(home.x, home.z, { r: 24, dur: 2.2, color: '#ffe9b0', wait: 0.5 }); epic.flash('#ffe2a0', 0.7); epic.kick(0.6);
  if (near()) { epic.shot({ from: spot(10, 1.4, 20), to: spot(13, 3, 27), look: spot(0, 11, 0), lookTo: spot(0, 8, 0), dur: 5 }); epic.card('Her song is finished', '', { color: '#ffe9b0', dur: 5 }); }
  cue(CUES.last);
  if (B.endHelped) {
    emit('drop:spawn', { x: home.x, y: ground(home.x, home.z) + 1, z: home.z + 5, glint: 80, starseeds: 0, items: burst('bellmother', (S.live && S.seed) || anySeed(), B.endRare) });
    if (G.quests) { if (!G.quests.flags) G.quests.flags = {}; G.quests.flags.bellmother_sung = true; }
    save().lastRare = B.endRare;
    emit('toast', { text: 'Mother Hen rounds up her choir and settles down to roost.' + (B.endRare ? '' : ' Crack her heart egg or parry three times perfectly for extra Heart Eggs.'), kind: 'good', icon: 'boss' });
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
  e.yaw = B.yaw; if (!e._atk) e.stateT += dt; B.clock += dt; B.bar = Math.floor(B.clock / BAR);
  if (B.phase === 'roar' && B.bar >= B.roarUntil) { B.phase = 'fight'; e.invuln = false; e.state = 'chase'; }
  if (B.pending) phrase(dt);
  wall(dt);
}
function fightStep(dt) {
  scaleForHelpers();
  if (!S.lead) { followStep(dt); return; }
  if (!S.live && (e.hp <= e.maxHp * FOES.bellmother.floor || !e.alive)) { beginSilence(); return; }
  const t = nearest();
  if (!t || Math.min(t.d, Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z)) > GIVE_UP) { goHome(); return; }
  if (e.staggerT > 0 && B.phase === 'fight') { e.staggerT = 0; if (B.pending && B.pending.name === 'final') breakFinal(); else reel(1); }
  if (B.activeT > 0) { B.activeT -= dt; if (B.activeT <= 0 && !B.pending) { e._atk = null; e.state = 'recover'; } }
  if (B.openT > 0) B.openT -= dt;
  if (!B.pending && B.phase === 'fight') B.yaw = turnTo(B.yaw, Math.atan2(t.q.x - home.x, t.q.z - home.z), 0.6 * dt);
  e.yaw = B.yaw; if (!e._atk) e.stateT += dt;
  B.clock += dt;
  const bi = Math.floor(B.clock / BEAT);
  if (bi !== B.beat) { B.beat = bi; if (bi % 3 === 0) { B.bar = bi / 3; downbeat(); } }
  if (B.pending) phrase(dt);
  if (e) wall(dt);
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-k, Math.min(k, d)); }

/** She is as tall as a house: while she fights this hero the view stands further back and keeps her face in the picture (player.js reads
 *  G.cam.back and G.boss.tall). Turning and tilting stay the player's. */
let room = 0, face = null;
function view(dt) {
  const p = G.player.pos, near = Math.hypot(p.x - fight.x, p.z - fight.z) < GIVE_UP, on = near && (fighting() || (B.phase === 'silence' && B.t < 13));
  if (on) { face = face || { x: home.x, z: home.z, r: DEF.radius + 0.8 }; face.x = e?.x ?? home.x; face.z = e?.z ?? home.z; face.y = e?.y ?? ground(home.x, home.z); face.h = 22 + Math.max(-2, M.p.up) * 0.8 - (B.phase === 'silence' ? 2 : 0); G.boss.tall = face; }
  else if (face) { if (G.boss.tall === face) G.boss.tall = null; face = null; }
  if (!on && !room) return;
  room += ((on ? 13.5 : 0) - room) * (1 - Math.exp(-1.6 * dt)); if (!on && room < 0.01) room = 0;
  G.cam.back = room;
}
// Her body. 1 is the arm on her left, 2 the other. r: raised sideways, h: swung forward at that height, p: swung forward from below.
const CH = ['up', 'lean', 'twist', 'roll', 'head', 'tilt', 'sq', 'r1', 'h1', 'p1', 'r2', 'h2', 'p2', 'lid', 'mouth', 'veil', 'flare', 'jig', 'heart'];
const M = mover(CH), flinch = spring(70, 9), sway = spring(26, 5), swing = spring(22, 2.6);
const both = (r, h, p = 0) => ({ r1: r, h1: h, p1: p, r2: r, h2: h, p2: p });
const flip = (q) => { const o = { ...q }; for (const k of ['r', 'h', 'p']) { o[k + '1'] = q[k + '2'] || 0; o[k + '2'] = q[k + '1'] || 0; } for (const k of ['twist', 'roll', 'tilt']) o[k] = -(q[k] || 0); return o; };
const mirror = (c) => ({ ...c, ready: flip(c.ready), blow: flip(c.blow), after: flip(c.after) });
const SWING = { snap: 0.2, hold: 0.14, set: 0.62, quiver: { r1: 0.02, head: 0.01 },
  ready: { up: 0.6, lean: -0.12, twist: 0.6, roll: -0.12, tilt: -0.15, r1: 1.4, h1: -0.8, r2: 0.25, h2: 0.4, lid: 0.3, mouth: 0.4, sq: 0.05 },
  blow: { up: -0.7, lean: 0.62, twist: -0.8, roll: 0.14, tilt: 0.12, r1: 1.2, h1: 1.5, r2: 0.7, h2: -0.6, lid: 0.15, mouth: 1, sq: -0.07, jig: 0.8 },
  after: { up: -0.3, lean: 0.34, twist: -0.4, r1: 0.6, h1: 0.8, sq: -0.02 } };
const CLIPS = {
  sweep: [SWING, mirror(SWING)],
  veil: [{ snap: 0.18, hold: 0.18, set: 0.7, quiver: { lean: 0.012 }, ready: { up: 1.1, lean: -0.42, head: -0.22, sq: 0.08, ...both(1.1, -0.7), veil: -0.6, lid: 0.35, mouth: 0.3 },
    blow: { up: -0.6, lean: 0.5, head: 0.05, sq: -0.08, ...both(0.9, 1.2), veil: 0.8, mouth: 1.2, jig: 0.8 }, after: { up: -0.3, lean: 0.25, ...both(0.5, 0.6), veil: 0.3 } }],
  bells: [{ snap: 0.24, hold: 0.1, set: 0.6, quiver: { flare: 0.03 }, ready: { up: 0.8, lean: -0.16, head: -0.4, ...both(2.4, -0.1), flare: 0.24, jig: 1, mouth: 0.9 },
    blow: { up: -0.25, lean: 0.14, head: 0.25, ...both(0.8, 0.5), flare: -0.2, jig: 1.6, mouth: 0.4, sq: -0.04 }, after: { lean: 0.06, ...both(0.4, 0.3), jig: 0.6 } }],
  chord: [{ snap: 0.22, hold: 0.22, set: 0.75, quiver: { heart: 0.1, up: 0.03 }, ready: { up: 1.8, lean: -0.32, head: -0.3, ...both(1.55, -0.6), heart: 1.2, sq: 0.1, mouth: 0.6, jig: 0.4 },
    blow: { up: -0.8, lean: 0.3, head: 0.2, ...both(0.45, 1.3, 0.4), heart: 2, sq: -0.13, mouth: 1.3, jig: 1.2 }, after: { up: -0.4, lean: 0.15, ...both(0.3, 0.5), heart: 0.4, sq: -0.04 } }],
  final: [{ snap: 0.3, hold: 0.5, set: 0.8, quiver: { up: 0.07, lean: 0.015, r1: 0.03, r2: 0.03 }, ready: { up: 2.8, lean: -0.24, head: -0.2, ...both(2.2, -0.5), heart: 2.5, flare: 0.35, jig: 1.6, veil: -0.7, sq: 0.14, mouth: 1.4, lid: 0.2 },
    blow: { up: -1.5, lean: 0.55, head: 0.3, ...both(1.0, 1.2, 0.5), heart: 3, flare: -0.3, jig: 2, veil: 0.9, sq: -0.18, mouth: 1.5 }, after: { up: -1, lean: 0.4, head: 0.35, ...both(0.2, 0.3, 0.4), sq: -0.05, lid: 0.5 } }],
};
CLIPS.chain = [SWING, mirror(SWING), { snap: 0.2, hold: 0.26, set: 0.6, ready: { up: 1.6, lean: -0.3, head: -0.25, ...both(2.5, 0), sq: 0.1, mouth: 0.8, lid: 0.2 },
  blow: { up: -1, lean: 0.85, head: -0.1, ...both(0.5, 0.7, 1.0), sq: -0.14, mouth: 1.3, jig: 1.3 }, after: { up: -0.5, lean: 0.35, head: 0.15, ...both(0.3, 0.3, 0.6), sq: -0.04, lid: 0.3 } }];
const REEL = { up: -1.3, lean: 0.3, head: -0.05, tilt: 0.24, roll: 0.08, ...both(0.1, 0, 0.35), lid: 0.6, flare: 0.22, heart: 1.4, mouth: 0.5 };
const ROAR = { up: 1.6, lean: -0.3, head: -0.38, ...both(1.7, -0.4), flare: 0.25, jig: 1.2, heart: 1, sq: 0.08, mouth: 1.5 };
const TIRED = { up: -0.25, lean: 0.16, head: 0.16, tilt: 0.06, ...both(0.05, 0.1, 0.2), lid: 0.28 };
const HUSH = { lean: 0.42, head: 0.5, ...both(0, 0.2, 0.45), lid: 1 };
let act = null, yawV = null, yawD = 0;
/** Which clip her body plays: the blow that is coming, and after the last one its follow-through. */
function clipNow(dt) {
  const q = B.pending;
  if (q?.flock) { act = null; M.hold('soar', ROAR, 0.65); return; }
  if (q) { act = { q, i: q.i, t: q.t }; } else if (act) act.t += dt;
  if (B.phase === 'silence') { act = null; M.hold('hush', B.t > 2 ? HUSH : { lean: 0.05 }, B.t > 2 ? 3 : 1.5); if (B.t > 2 && M.key === 'hush') M.hold('hush2', HUSH, 3.5); return; }
  if (B.phase === 'stagger') { act = null; M.hold('reel', REEL, 0.45); return; }
  if (B.phase === 'roar') { act = null; M.hold('roar', ROAR, 0.7); return; }
  if (!act || !fighting()) { act = null; rest(); return; }
  const c = CLIPS[act.q.name], h = act.q.hits;
  // a blow keeps its follow-through for a moment before the next is drawn back
  let i = Math.min(act.i, h.length - 1); if (act.i > 0 && act.i < h.length && act.t < h[act.i - 1] * BEAT + 0.24) i = act.i - 1;
  const from = i ? h[i - 1] * BEAT + 0.24 : 0, W = h[i] * BEAT - from, len = W + (act.q.name === 'final' ? 2.4 : 1.3), t = act.t - from;
  if (t > len) { act = null; rest(); return; }
  M.play(act.q.name + act.q.at + '.' + i, act.q.side < 0 && (act.q.name === 'sweep' || act.q.name === 'chain') && i < 2 ? c[1 - i % 2] : c[i % c.length], t, W, len);
}
function rest() { if (fighting() && B.stage === 3) M.hold('tired', TIRED, 0.5); else M.rest(0.5); }
// The model, aim target and collision cylinder share one moving origin.
let lift = 0;
function fly(dt) {
  if (!e || !fighting()) { lift=0; if (e) { e.x=home.x; e.z=home.z; e.y=ground(e.x,e.z); } return; }
  const q=B.pending, t=q?.flock ? q.t : 0, arc=t*0.65;
  const k = t ? smooth(t/1.25) * smooth((FLOCK.at(-1)*BEAT-t)/1.25) : 0;
  const ease = t ? 1 : 1-Math.exp(-8*dt);
  const falling = !t && lift>0.05;
  lift += (k*(7+0.55*Math.sin(t*5))-lift)*ease;
  e.x += (home.x + k*6*Math.sin(arc)*(q?.side || 1) - e.x)*ease;
  e.z += (home.z + k*(7+5*Math.cos(arc)) - e.z)*ease;
  e.y = ground(e.x,e.z)+lift;
  if (falling && lift<=0.05 && near()) epic.impact(e.x,e.z,{power:0.9,r:8,color:'#ffd27a'});
}
function pose(dt) {
  if (!rig) return;
  view(dt);
  const p = G.player.pos, far = Math.hypot(p.x - home.x, p.z - home.z) > SEE_FAR;
  rig.late(dt); rig.near = Math.hypot(p.x - home.x, p.z - home.z) < 170; const seen = B.rise > 0.01 && !far;
  if (rig.level > 1 && (B.phase === 'under' || B.phase === 'rising' || B.phase === 'risen')) rig.reset();
  rig.show(seen); if (!seen) return;
  const sil = B.phase === 'silence', on = fighting(), hurt = on && B.stage === 3 ? 1 : 0;
  B.speed = sil ? Math.max(0.05, 1 - B.t / 4) : 1;
  B.sing += dt * B.speed * (on ? 1.6 : 0.8);
  const s = B.sing, L = STAGE_LOOK[on ? B.stage : 1];
  clipNow(dt); const q = M.step(dt), fl = flinch.to(0, dt);
  // she turns with weight: slowly off, slowly on, and her gown follows a moment later
  if (yawV === null) yawV = B.yaw;
  const off = wrap(B.yaw - yawV); yawD += (off * 9 - yawD * 6) * Math.min(dt, 0.05); yawV = wrap(yawV + yawD * dt);
  const r = B.rise, ease = r * r * (3 - 2 * r), sink = sil && B.rang ? 20 * smooth((B.t - B.rangAt - 1.2) / 7) : 0, breath = Math.sin(s * (1.1 + hurt * 1.3));
  rig.root.position.set(e?.x ?? home.x, (e?.y ?? ground(home.x, home.z)) + (sil ? 0 : 0.18 * breath) + Math.max(-1, q.up) - 34 * (1 - ease) - sink * 1.4, e?.z ?? home.z);
  rig.root.rotation.y = yawV;
  const sq = q.sq + Math.min(0, q.up + 0.35) * 0.06 + (0.014 + hurt * 0.012) * breath - 0.03 * fl;
  if (!on || B.phase !== 'roar') charge = 0;
  if (charge > 0) {
    charge = Math.max(0, charge - dt);
    if (!charge) {
      epic.surge(home.x, rig.root.position.y + 16, home.z, L.heart, 8);
      rig.blow(B.stage === 2 ? 95 : -95, 40, -35);
    }
  }
  // Pull the chains taut, then release into a taller silhouette. Late joiners catch up
  // directly from the current stage without replaying the strike.
  const target = on && !charge ? 1 + 0.065 * (B.stage - 1) : charge ? 0.96 : 1;
  mantle += (target - mantle) * (1 - Math.exp(-6 * dt));
  const scale = 1.25 * mantle;
  rig.body.scale.set(scale * (1 - sq * 0.6), scale * (1 + sq), scale * (1 - sq * 0.6));
  sway.to(-yawD * 0.09 - q.twist * 0.1, dt); rig.body.rotation.set(0.03 * q.lean, 0, sway.v * 0.5 + 0.02 * Math.sin(s * 0.7));
  swing.to(q.lean * 1.1 + q.twist * 0.5, dt);
  rig.heart.rotation.set(0.1 - swing.v * 0.35, 0, 0.06 * Math.sin(s * 1.7) + 0.1 * fl);
  rig.upper.rotation.set(q.lean + 0.03 * Math.sin(s * 0.9) - 0.09 * fl, q.twist, q.roll + 0.05 * fl);
  // her face stays with whoever is before her
  const t = on && !sil ? p : null, want = t ? Math.max(-0.7, Math.min(0.7, wrap(Math.atan2(t.x - home.x, t.z - home.z) - yawV))) - q.twist * 0.8 : 0;
  B.look = (B.look || 0) + (want - (B.look || 0)) * (1 - Math.exp(-5 * dt));
  rig.head.rotation.set(q.head + (on ? 0.12 : 0) + 0.04 * Math.sin(s * 0.5) - 0.12 * fl, B.look, q.tilt + 0.03 * Math.sin(s * 0.6) + 0.1 * fl);
  const k = s % 5, blink = Math.max(clamp01(q.lid), sil ? 0 : k < 0.3 ? Math.sin(k / 0.3 * Math.PI) * 0.95 : 0, clamp01(Math.abs(fl) * 0.9));
  // heart, seams and eyes glow with the beat, flash on a parry and on the last ring; her heart is gold while it lies open
  B.flash = Math.max(0, B.flash - dt * 0.8);
  const quiet = sil ? (B.rang ? 0.5 : Math.max(0.08, 1 - B.t / 5)) : 1, open = B.phase === 'stagger' || B.openT > 0, pulse = on ? Math.exp(-((B.clock / BEAT) % 1) * 3) * (B.beat % 3 === 0 ? 1 : 0.5) : 0.3 + 0.3 * Math.sin(s * 1.3), last = B.pending && B.pending.name === 'final';
  B.droop = (B.droop || 0) + ((sil ? 0.45 : L.droop) - (B.droop || 0)) * Math.min(1, dt);
  LOOK.flap = B.pending?.flock ? 0.55*Math.sin(5*B.pending.t) : 0;
  LOOK.t = s; LOOK.stage = sil && !B.rang ? 3 : on ? B.stage : 1; LOOK.color = open ? '#ffd27a' : sil && B.rang ? '#ffe9b0' : L.heart; LOOK.heartK = (L.glow + 0.5 * pulse + q.heart * (0.8 + 0.3 * Math.sin(s * 5))) * quiet + B.flash * 1.8;
  LOOK.quiet = quiet; LOOK.pulse = pulse; LOOK.blink = blink; LOOK.swing = swing.v; LOOK.tip = q.flare - swing.v * 0.25; LOOK.flash = B.flash; LOOK.droop = B.droop; LOOK.jig = ((on ? 0.14 : 0.07) + q.jig * 0.4 + Math.abs(fl) * 0.4) * B.speed;
  LOOK.spin = (on ? L.spin * (last ? 4 : 1) : 0.05) * B.speed; LOOK.wind = last ? 16 : sil ? 1 : on ? L.wind : 2; LOOK.tight = B.phase === 'roar' ? 1 : last ? 0.9 : on ? 0.55 : 0.2;
  if (on && !charge) rig.stage(B.stage); rig.pose(q, LOOK, dt); spectacle(dt, sil, on, L);
}
const LOOK = {};
/** What the eyes and the ground say about her next blow, and the sky over the fight. Every player's game draws it for itself. */
let bolt = 4;
function spectacle(dt, sil, on, L) {
  if (sil) {                                                 // her bells come down one by one, and the light returns with her last ring
    if (B.shed < 12 && B.t > 0.6 + B.shed * 0.32) { const i = B.shed++ * 5 % 12; rig.shed(i, () => { bell(HANDBELLS[i % HANDBELLS.length] / 2, 0.16, 2.5, true); }); }
    if (near(90) && B.t < 17) epic.mood(B.rang ? DAWN : NIGHT);
    if (B.rang && Math.random() < dt * 14) epic.embers(home.x, home.z, { r: 6, n: 3, h: 14, rise: 5, color: '#ffe9b0' });
    return;
  }
  if (!on || !near(70)) return;
  epic.mood(SKY[B.stage]); if (Math.random() < dt * (2 + B.stage)) epic.embers(home.x, home.z, { r: 24, n: 2, color: L.heart });
  if (B.stage === 2 && (bolt -= dt) < 0) { bolt = 4 + Math.random() * 6; epic.flash('#bfe4ff', 0.35); }
  for (const a of rig.arms) if (a.fast > 11 && a.fast < 200 && (B.pending || act)) { const x = a.at, w = a.in; epic.trail('bm' + a.s, w.x, w.y, w.z, x.x + (x.x - w.x) * 0.4, x.y + (x.y - w.y) * 0.4, x.z + (x.z - w.z) * 0.4, { color: L.heart, life: 0.3 }); }
  const q = B.pending; if (!q) return;
  const from = q.i ? q.hits[q.i - 1] * BEAT : 0, k = clamp01((q.t - from) / (q.hits[q.i] * BEAT - from)), o = { color: L.heart, r: 3.4 };
  if (q.name === 'sweep' || q.name === 'chain') { const both = q.i === 2, s = (q.side < 0) !== (q.i % 2 === 1) ? -1 : 1; for (const a of rig.arms) if (both || a.s === s) epic.glow('bm' + a.s, a.at.x, a.at.y, a.at.z, k * k, o); }
  else { const at = q.name === 'veil' ? rig.at.head : q.name === 'bells' ? rig.at.wheel : rig.at.heart; o.r = q.name === 'final' ? 5 + 6 * k : q.name === 'veil' ? 4 : 6; epic.glow('bm', at.x, at.y, at.z, q.name === 'final' ? k : k * k, o); }
}
function poseBeacon() {
  if (!beacon) return;
  const show = B.phase !== 'silence' && !gone() && !noctyraUp();
  beacon.g.visible = show; if (!show) return;
  const p = G.player.pos, d = Math.hypot(p.x - home.x, p.z - home.z), fade = Math.max(0, Math.min(1, (d - 45) / 60));
  beacon.mat.color.set(fighting() ? '#c9b8ff' : '#ffe2a0');
  beacon.mat.opacity = 0.2 * fade; beacon.col.visible = fade > 0.01;
  beacon.ring.position.y = 120 - ((G.time.now * 8) % 110);
  beacon.g.position.set(home.x, ground(home.x, home.z), home.z);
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
  if (fighting()) return Math.hypot(G.player.pos.x - FIGHT.x, G.player.pos.z - FIGHT.z) < 45 ? 'singing to you' : 'singing, awake';
  if (noctyraUp()) return 'waiting until Noctyra has left the Crown';
  return 'waiting on the Hollow Crown';
}
/** The mark lies on the open floor in front of her, so travel by map arrives beside the first bell. */
export function mapHtml(mk, icon) {
  const off = gone();
  return mk(BELL.x, BELL.z + 4, 'mk-boss' + (off ? ' done' : ''), icon('boss', off ? '#b9b4c8' : '#ffd98a'), 'wb:' + DEF.id,
    DEF.name + ', ' + DEF.title + ' (' + dangerWord(DEF.level) + ', ' + word() + ')');
}
export function mapCard(id) {
  if (id !== DEF.id) return '';
  const s = save(), w = word();
  return '<div class="q-type">Final boss · ' + dangerWord(DEF.level) + '</div><div class="q-name">' + DEF.name + '</div>' +
    '<p class="flavour">' + DEF.title + '. A giant hen on the Hollow Crown conducts a choir of twelve flying hens.</p>' +
    '<p>Greet the hen under the arch to begin. Listen for the chimes a bar before each attack. When her chains break, dodge six waves of hens. A bow hit brings her down early. Otherwise strike after she lands. Parry on the beat to answer the choir.</p>' +
    '<p>She is ' + w + '.' + (w === 'silent for now' ? ' She returns after a few minutes.' : ' Friends nearby make her song longer, and every helper gets Bronze Feathers.') + '</p>' +
    (s.kills ? '<p>Her song finished ' + s.kills + (s.kills === 1 ? ' time.' : ' times.') + '</p>' : '');
}
export const info = () => ({ id: DEF.id, name: DEF.name, x: HOME.x, z: HOME.z, word: word(), phase: B.phase, stage: B.stage, bar: B.bar,
  pending: B.pending?.flock ? 'flock' : B.pending ? B.pending.name : null, broke: B.broke, perfect: B.perfect, hp: e ? e.hp : 0, maxHp: e ? e.maxHp : 0, rise: B.rise });
/** Testing: rise now whatever the hour, wake, set her health, run the ending. */
export const debug = {
  rise() { B.forced = true; const s = save(); s.kills = 0; s.day = 0; s.at = 0; if (B.phase === 'under' || B.phase === 'sinking') B.phase = 'rising'; },
  wake() { debug.rise(); if (!home) findHome(); B.rise = 1; if (!e) makeEnemy(); B.phase = 'risen'; wake(); },
  hurt(f) { if (e) e.hp = Math.max(1, Math.round(e.maxHp * f)); },
  end() { if (e) e.hp = 1; },
  last() { if (e) { e.hp = Math.min(e.hp, Math.round(e.maxHp * 0.33)); B.phrases = 9; } },
  blow(name, stage) { if (stage) B.stage = stage; B.next = name; B.phase = 'fight'; e.invuln = false; B.nextBar = 0; },
  calm() { B.forced = false; },
  get state() { return B; },
  get rig() { return rig; },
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
  rig = buildBody(scene); beacon = buildBeacon(); props = buildProps(); buildStarter();
  rig.posts(props.posts.slice(1, 7).map(({ i }) => { const a = (i + 0.5) / 8 * Math.PI * 2; return { x: MID.x + Math.sin(a) * 30.6, y: ground(MID.x, MID.z) + 5.2, z: MID.z + Math.cos(a) * 30.6 }; }));
  on('hit', onHit);
  on('defence:parry', onParry);
  on('music:bar', onBar);
  on('enemy:despawn', (p) => {
    if (!e || !p || p.enemy !== e) return;
    if (fighting() && (e.hp <= 0 || !e.alive)) beginSilence(); else e = null;
  });
  on('game:start', () => { lift = 0; unmark(); rig.hush(); quiet = 0; if (fighting()) song(0); removeEnemy(); if (face) { G.boss.tall = face = null; } B.phase = 'under'; B.rise = 0; B.forced = false; G.crownTaken = false; hinted = false; });
}

export function update(dt) {
  const live = !!(G.sys.net && G.sys.net.live && G.mode !== 'title' && G.mode !== 'boot');   // others are fighting on while this player reads a menu
  if (!(dt > 0) || !scene || (G.mode !== 'play' && !live) || !G.world || !G.player) return;
  if (!home) findHome();
  S.tick(inReach(DEF.id, G.player.pos.x, G.player.pos.z));
  if (S.asking) return;                                    // the room is about to say how she stands
  B.t += dt;
  if (falling()) quiet = 3; else if (quiet > 0) quiet -= dt;
  switch (B.phase) {
    case 'under':
      B.rise = 0;
      if (free() && !gone() && G.sys.enemies) { B.phase = 'rising'; B.t = 0; }
      break;
    case 'rising':
      B.rise = Math.min(1, B.rise + dt / RISE_TIME);
      if (!free() || gone()) B.phase = 'sinking';
      else if (B.rise >= 1) { makeEnemy(); B.phase = 'risen'; bell(73.42, 0.4, 6, false); }
      break;
    case 'risen': {
      if (!e) { makeEnemy(); break; }
      if (!S.live) e.hp = e.maxHp;
      if (!free() || gone()) { removeEnemy(); B.phase = 'sinking'; break; }
      const p = G.player.pos;
      if (!hinted && G.player.state !== 'dead' && Math.hypot(p.x - BELL.x, p.z - BELL.z) < HINT_NEAR) { hinted = true; emit('toast', { text: 'Mother Hen waits. Greet the hen beneath the arch to begin.', kind: 'info', icon: 'boss' }); }
      break;
    }
    case 'sinking':
      B.rise = Math.max(0, B.rise - dt / RISE_TIME);
      if (B.rise <= 0) B.phase = 'under';
      else if (free() && !gone()) B.phase = 'rising';
      break;
    case 'home':
      if (!e) { B.phase = 'risen'; break; }
      if (!S.live) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.2 * dt);
      if (S.live ? B.t > 3 : e.hp >= e.maxHp) { S.rest(); B.helped = false; B.phase = 'risen'; B.stage = 1; B.broke = false; B.heartHp = B.heartMax; B.perfect = 0; e.defense = enemyStats(DEF, DEF.level).def; }
      break;
    case 'roar': case 'fight': case 'stagger':
      B.rise = Math.min(1, B.rise + dt / 4);                 // called up from under the Crown: she rises while she draws breath
      if (!e) { B.phase = 'risen'; break; }
      fightStep(dt);
      break;
    case 'silence':
      if (!B.rang && B.t >= (songNow === 4 ? 9 : 4)) lastRing();         // the song calls it on its bar line (onBar); this is for when no sound plays
      if (B.t > 20) { B.phase = 'under'; B.rise = 0; B.forced = false; }
      break;
  }
  if (S.live && B.phase !== 'silence') { if (S.lead) tellAll(); else follow(); }
  if (e) {
    e.ringHint = '';
    if (B.stage === 3 && fighting()) {
      const outside = Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z) > B.wall + 0.5;
      e.ringHint = outside ? 'Get inside the purple ring! Each beat hurts.'
        : B.pending?.name === 'final' ? 'Stay inside · Interrupt or parry Final Chorus!'
        : 'Stay inside the purple ring to avoid beat damage.';
    }
  }
  if (e) bossBar(e, DEF, fighting() && Math.hypot(G.player.pos.x - fight.x, G.player.pos.z - fight.z) < GIVE_UP, B.stage - 1);
  keepSong();
  G.crownTaken = fighting() || (B.phase === 'silence' && B.t < 16);
  if (G.interactables && !G.interactables.includes(starter)) G.interactables.push(starter);
  fly(dt); pose(dt); poseBeacon(); poseProps(dt); jingle(dt);
}
