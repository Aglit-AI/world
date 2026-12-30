// =============================================================================
// barks.js: the wordless voices of the cast.
// Direct conversations play one short reaction. Combat keeps its own effort sounds.
//   * streamed replies get a short window for the opening phrase to arrive.
//   * every speaker has a voice of their own: pitch, mouth size, home vowel, pace, tune, roughness, breath;
//   * only the character the player is talking to speaks. Waves and overhead bubbles are silent.
//   * the hero in front makes quiet effort sounds: jump, hard landing, dash, attacks, being hit;
//   * advancing a line fades its voice; a new line fades the old one, so nothing piles up;
//   * plays on the effects bus (effects volume, master, mute, hidden tab all apply), quieter than the music;
//   * Settings > Character voices (G.settings.voices, on unless set to false).
// audio.js owns the AudioContext and hands it over through initBarks(getOut).
// =============================================================================
import { initSounds } from './sounds/index.js';
import { VIK_VOICE } from '../worlds/dwamptopia/settlements/vik/who.js';
import { G, on, hashStr, activeHeroId } from '../core.js';
import { tones } from '../worlds/dwamptopia/settlements/mikelex/tones.js';

// Vowel formants (Hz) for a mid-sized adult voice; each profile scales them by `size`.
const VOW = {
  a: [740, 1180, 2500], e: [500, 1750, 2500], i: [330, 2150, 2850], o: [500, 880, 2400],
  u: [350, 850, 2300], m: [270, 1000, 2250], h: [680, 1250, 2600], //  m = closed lips (nasal hum), h = open breath
};
// Short sounds. Syllable: [vowel, duration (s), start pitch ×, end pitch ×, loudness, breath 0..1, gap after (s)]
const S = {
  hey:     [['h', .05, 1, 1.08, .32, .78, 0], ['e', .19, 1.08, 1.26, .93, .08, 0], ['i', .11, 1.24, 1.05, .65, .06, 0]],
  growl:   [['u', .12, .84, .72, .9, .28, 0], ['m', .24, .72, .82, 1, .2, 0]],
  hum:     [['m', 0.15, 1.0, 1.04, 0.8, 0.05, 0.03], ['m', 0.2, 1.12, 1.04, 0.9, 0.05, 0]],         // "mm-hm"
  hm:      [['m', 0.22, 1.03, 0.94, 0.9, 0.08, 0]],                                                 // thinking "hm."
  ask:     [['m', 0.26, 0.98, 1.3, 0.95, 0.06, 0]],                                                 // "hm?"
  eh:      [['e', 0.2, 1.0, 1.26, 0.9, 0.1, 0]],                                                    // "eh?"
  greet:   [['a', 0.12, 1.06, 1.16, 0.9, 0.12, 0], ['i', 0.18, 1.18, 1.04, 0.8, 0.08, 0]],          // "ah-i!"
  oh:      [['o', 0.25, 1.12, 0.98, 0.9, 0.1, 0]],                                                  // pleased "oh!"
  ha:      [['h', 0.06, 1.15, 1.18, 0.35, 0.8, 0], ['a', 0.18, 1.2, 1.0, 0.95, 0.15, 0]],            // excited "ha!"
  chuckle: [['e', 0.08, 1.14, 1.06, 0.75, 0.3, 0.05], ['e', 0.08, 1.08, 1.0, 0.65, 0.35, 0.055], ['e', 0.1, 1.02, 0.92, 0.5, 0.4, 0]],
  gasp:    [['h', 0.13, 1.25, 1.35, 0.5, 0.95, 0], ['a', 0.1, 1.38, 1.28, 0.6, 0.45, 0]],           // breath in, then a cut "ah"
  whoa:    [['o', 0.12, 1.22, 1.36, 1.0, 0.12, 0], ['a', 0.18, 1.34, 1.08, 0.9, 0.15, 0]],          // alarm "wo-ah!"
  sigh:    [['h', 0.14, 1.0, 1.0, 0.35, 0.95, 0], ['a', 0.38, 0.98, 0.76, 0.6, 0.55, 0]],           // "haaah"
  sad:     [['o', 0.34, 1.02, 0.84, 0.7, 0.3, 0]],                                                  // falling "oh..."
  grunt:   [['u', 0.15, 0.98, 0.84, 0.9, 0.18, 0]],                                                 // "hnh"
  ow:      [['a', 0.09, 1.26, 1.36, 1.0, 0.2, 0], ['u', 0.15, 1.28, 0.96, 0.75, 0.25, 0]],          // hurt "a-uh!"
  huff:    [['h', 0.08, 1.0, 1.0, 0.45, 0.95, 0.02], ['u', 0.17, 1.04, 0.86, 0.85, 0.3, 0]],        // annoyed "hmph"
  blub:    [['u', 0.08, 0.9, 1.5, 0.9, 0.1, 0.03], ['o', 0.11, 1.2, 1.7, 0.8, 0.1, 0]],             // slime: wet "blo-op"
  blubq:   [['u', 0.2, 0.9, 1.8, 0.9, 0.1, 0]],
};
// What the hero in front lets out while moving and fighting; two of each, taken in turn.
const EFFORT = {
  jump:  [[['u', 0.13, 1.02, 1.22, 0.8, 0.3, 0]], [['e', 0.12, 1.05, 1.2, 0.7, 0.4, 0]]],                                            // "hup"
  land:  [[['u', 0.17, 1.0, 0.78, 0.9, 0.35, 0]], [['o', 0.16, 0.98, 0.8, 0.85, 0.35, 0]]],                                          // "oof"
  dash:  [[['h', 0.13, 1.0, 1.05, 0.5, 0.9, 0]], [['h', 0.11, 1.05, 1.0, 0.5, 0.85, 0]]],                                            // a quick breath
  swing: [[['a', 0.12, 1.12, 0.96, 0.7, 0.4, 0]], [['e', 0.11, 1.08, 0.98, 0.65, 0.4, 0]]],                                          // "hah"
  heavy: [[['h', 0.05, 1.05, 1.1, 0.4, 0.8, 0], ['a', 0.24, 1.18, 0.92, 1.0, 0.25, 0]], [['o', 0.08, 1.05, 1.18, 0.8, 0.25, 0], ['a', 0.2, 1.2, 0.94, 1.0, 0.25, 0]]],
  hurt:  [[['a', 0.16, 1.2, 0.96, 0.9, 0.3, 0]], [['u', 0.15, 1.12, 0.92, 0.9, 0.3, 0]]],
  down:  [[['h', 0.08, 1.05, 1.05, 0.4, 0.9, 0], ['a', 0.42, 1.06, 0.7, 0.8, 0.5, 0]]],
};
export const EFFORTS = Object.keys(EFFORT);
// What each mood may sound like, in order of preference (a speaker's favourites are tried first).
const MOOD = {
  cheer: ['whoa', 'ha', 'chuckle'], question: ['ask', 'eh'], alarm: ['whoa', 'gasp'], joke: ['chuckle', 'ha'], sad: ['sad', 'sigh'],
  greet: ['hey', 'greet'], excited: ['ha', 'oh', 'chuckle'], thinking: ['hm', 'hum'],
  neutral: ['hum', 'oh'], startle: ['gasp', 'whoa'], hurt: ['ow', 'grunt'], annoyed: ['growl', 'huff'],
};
// Voice profiles. f0 Hz · size = formant scale (bigger = smaller head) · home = the vowel their mouth rests in · rate = syllables a second ·
// tune = the little melody they speak in (semitones, repeated) · clip 0..1 = how separate the syllables are · tilt = how soft the tone is
// (higher = rounder) · rough, breath 0..1 · trem = old-age tremble (cents) · duet = a second tone, × pitch · speed = pace of the short sounds
const P = {
  sorrel:     { f0: 150, size: 1.02, home: 'a', rate: 6.2, tune: [0, 2, 4, 1], clip: 0.35, tilt: 1.35, rough: 0.05, breath: 0.16, speed: 1.12, fav: ['ha', 'chuckle', 'greet', 'whoa'] },   // a young man, quick and breathless
  niv:        { f0: 224, size: 1.12, home: 'e', rate: 4.6, tune: [1, 0.5, 0, -1], clip: 0.6, tilt: 1.6, rough: 0, breath: 0.14, speed: 1.0, fav: ['hm', 'ask', 'oh'] },                       // cool and exact, hardly any tune
  tock:       { f0: 318, size: 1.27, home: 'i', rate: 7.4, tune: [0, 3, -1, 4, 1], clip: 0.35, tilt: 1.5, rough: 0, breath: 0.08, speed: 1.3, fav: ['eh', 'gasp', 'chuckle', 'ha'] },            // a boy in a hurry
  maren:      { f0: 192, size: 1.08, home: 'o', rate: 3.8, tune: [0, 1.5, 0.5, -1], clip: 0.12, tilt: 1.8, rough: 0, breath: 0.28, speed: 0.85, fav: ['hum', 'hm', 'sigh'] },                  // slow, low and kind, one word flowing into the next
  elder_wick: { f0: 176, size: 1.05, home: 'u', rate: 3.4, tune: [2, 0, 1, -1.5], clip: 0.25, tilt: 1.55, rough: 0.16, breath: 0.24, trem: 38, speed: 0.8, fav: ['hum', 'chuckle', 'oh'] },     // small, old, a warm tremble
  noctyra:    { f0: 175, size: 1.0, home: 'u', rate: 2.8, tune: [0, 3, 5, 2], clip: 0.05, tilt: 1.7, rough: 0, breath: 0.38, duet: 1.5, speed: 0.8, fav: ['hm', 'sigh', 'chuckle'] },           // a star: two tones, a fifth apart
  ilse:       { f0: 170, size: 1.04, home: 'e', rate: 5.2, tune: [0, 0, -1], clip: 0.65, tilt: 1.3, rough: 0.08, breath: 0.06, speed: 1.05, fav: ['grunt', 'hm', 'huff'] },                     // clipped orders
  brannoc:    { f0: 88, size: 0.86, home: 'o', rate: 3.7, tune: [0, -1, 0.5], clip: 0.4, tilt: 1.25, rough: 0.34, breath: 0.1, speed: 0.92, fav: ['grunt', 'hm', 'huff'] },                    // big, low, gravel
  vik:        VIK_VOICE,   // warm and quick, laughs in the middle of it
  pella:      { f0: 212, size: 1.0, home: 'a', rate: 5.6, tune: [0, 4, 2, 5], clip: 0.3, tilt: 1.3, rough: 0.04, breath: 0.1, speed: 1.05, fav: ['chuckle', 'hum', 'oh'] },                     // loud and round, sings it
  orrin:      { f0: 122, size: 0.96, home: 'o', rate: 6.6, tune: [0, 6, 1, 8, -1], clip: 0.4, tilt: 1.4, rough: 0.03, breath: 0.24, speed: 1.15, fav: ['gasp', 'oh', 'ask'] },                 // tall and delighted, his voice jumps
  juno:       { f0: 362, size: 1.34, home: 'a', rate: 6.8, tune: [0, 2, 0, 3], clip: 0.3, tilt: 1.6, rough: 0, breath: 0.14, speed: 1.25, fav: ['gasp', 'chuckle', 'ha'] },                     // eight years old, and then, and then
  fenwick:    { f0: 104, size: 0.9, home: 'u', rate: 3.0, tune: [1.5, 0.5, -0.5, -2], clip: 0.1, tilt: 1.4, rough: 0.08, breath: 0.45, speed: 0.85, fav: ['hum', 'sigh', 'hm'] },              // whispers, for the fish
  carshiv:    { f0: 178, size: 0.98, home: 'e', rate: 7.4, tune: [0, 3, 1, 5, 2], clip: 0.34, tilt: 1.2, rough: 0.05, breath: 0.42, speed: 1.2, fav: ['oh', 'huff', 'greet'] },              // runs while talking: quick, breathless, rising
  brindle:    { f0: 256, size: 1.17, home: 'e', rate: 6.7, tune: [4, 0, 4, 1], clip: 0.45, tilt: 1.35, rough: 0.02, breath: 0.08, speed: 1.15, fav: ['chuckle', 'ha', 'eh'] },                 // Gen: market patter
  hesper:     { f0: 126, size: 0.92, home: 'm', rate: 2.7, tune: [0, 0, -2], clip: 0.35, tilt: 1.45, rough: 0.24, breath: 0.26, trem: 26, speed: 0.75, fav: ['hum', 'sigh', 'hm'] },           // few words, no hurry
  jichen:     { f0: 162, size: 1.04, home: 'o', rate: 3.9, tune: [0, -1, 0.5, -2], clip: 0.22, tilt: 1.7, rough: 0.04, breath: 0.22, speed: 0.88, fav: ['hm', 'hum', 'chuckle'] },                    // the healer: level and dry, falls at the end like a finding
  matt_ryan:  { f0: 112, size: 0.93, home: 'o', rate: 3.6, tune: [0, 2, 0.5, -1.5], clip: 0.14, tilt: 1.75, rough: 0.05, breath: 0.24, speed: 0.86, fav: ['hum', 'chuckle', 'oh'] },                // the priest: low and round like his bell, in no hurry
  rachel:     { f0: 188, size: 1.03, home: 'e', rate: 5.4, tune: [0, 2, 3, 1, -1.5], clip: 0.38, tilt: 1.45, rough: 0.05, breath: 0.12, speed: 1.0, fav: ['hm', 'oh', 'chuckle'] },                 // Professor Rachel: warm and exact, every sentence walks up a step and down again
  lucas:      { f0: 284, size: 1.2, home: 'o', rate: 4.9, tune: [0, 1, 3, 0.5], clip: 0.2, tilt: 1.7, rough: 0, breath: 0.16, speed: 1.0, fav: ['hm', 'oh', 'hum'] },                          // the Creator: a calm, curious boy
  mikelex:    { f0: 392, size: 1.1, home: 'o', rate: 4.4, tune: [0, 4, 7, 4, 2], clip: 0.5, tilt: 1.7, rough: 0, breath: 0, speed: 0.95, tones, fav: ['oh', 'greet', 'hum'] },                     // a walking lantern: soft round tones (mikelex/tones.js)
  slime:      { f0: 290, size: 0.85, home: 'u', rate: 5, tune: [0, 4], clip: 0.5, tilt: 1.6, rough: 0, breath: 0, speed: 1.1, wet: true, fav: ['blub'] },
};
const cache = Object.create(null);
/** A speaker's voice: a known profile, or a steady one derived from the id. */
export function voiceFor(id) {
  id = String(id || 'villager');
  if (cache[id]) return cache[id];
  const base = id.replace(/_npc$/, '');
  let v = Object.hasOwn(P, base) ? P[base] : null;
  if (!v && /slime/.test(id)) v = P.slime;
  if (!v) {
    const r = dice('bark:' + id), one = (list) => list[(r() * list.length) | 0], f0 = 100 * Math.pow(2, r() * 1.35);        // 100 to 255 Hz
    v = { f0, size: 0.88 + 0.3 * (f0 - 100) / 155 + (r() - 0.5) * 0.1, home: one(['a', 'e', 'o', 'u']), rate: 3.4 + r() * 3,
      tune: one([[0, 2, 1, -1], [1, 0, -1], [0, 3, 0, 4], [2, 0, 1], [0, 1, 3, -1, 2]]), clip: 0.15 + r() * 0.5, tilt: 1.3 + r() * 0.45,
      rough: r() * 0.18, breath: 0.08 + r() * 0.22, speed: 0.88 + r() * 0.3,
      fav: one([['hum', 'hm', 'oh'], ['grunt', 'hm', 'huff'], ['chuckle', 'oh', 'greet'], ['hm', 'sigh', 'hum'], ['oh', 'ha', 'eh']]) };
  }
  return (cache[id] = v);
}
/** Random numbers that are the same every time for the same words. */
function dice(seed) { let h = hashStr(seed) >>> 0; return () => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** The mood of a line, from its wording. */
export function moodOf(text) {
  const t = String(text || '').trim().toLowerCase().replaceAll('’', "'");
  // A warning can start with "Hey!". Keep ordinary mentions of monsters or lost items friendly.
  if (/\b(look out|watch out|get down|behind you|we're under attack)\b|\b(run|help|danger|careful|stop)[!！]/.test(t)) return 'alarm';
  if (/^(gr{2,}|how dare you|stay away from me|get out of here|leave me alone|i'm furious|you'll pay)\b|😡|🤬/.test(t)) return 'annoyed';
  if (/\b(i miss (you|him|her|them)|rest in peace|died|funeral|i'm (so )?(sorry|sad|afraid|scared)|never came back|passed away|heartbroken|forgive me|my condolences)\b|😢|😭/.test(t)) return 'sad';
  if (/^(hello|hi|hey|welcome|greetings|good (morning|evening|day)|hola|bonjour|hallo|ciao|olá)\b|^(你好|こんにちは|안녕)|👋/.test(t)) return 'greet';
  if (/\b(ha(ha)+|heh|hehe|hee|kidding|joking|funny)\b|😂/.test(t)) return 'joke';
  if (/[?？¿]/.test(t)) return 'question';
  if (/^(wow|whoa|amazing|hooray|hurray|yay|bravo)\b|🎉|🥳/.test(t)) return 'cheer';
  if (/[!！]|\b(thank you|thanks|wonderful|great work|we did it)\b/.test(t)) return 'excited';
  if (/^(hmm+|let me think|i wonder)\b|(?:\.\.\.|…)$/.test(t)) return 'thinking';
  return 'neutral';
}

const SHORT = 0.045, EFF = 0.032;                             // ... of a short sound, and of an effort sound
const MIN_GAP = 0.16;     // short sounds closer together than this stay silent
let getOut = () => null;
let last = '', lastStart = -Infinity, cur = null, line = null, inited = false;

export function voicesOn() {
  const s = G.settings;
  if (!s) return true;
  if (s.voices === undefined) s.voices = true;  // older saves: on, and the Settings row shows On
  return s.voices !== false;
}

/** Loudness by distance from the hero, 1 near to 0 far. */
function near(opts) {
  if (!opts || typeof opts.x !== 'number' || !G.player || !G.player.pos) return 1;
  const d = Math.hypot(opts.x - G.player.pos.x, opts.z - G.player.pos.z);
  return Math.max(0, 1 - d / 28);
}
function fade(s, now, tau) { if (s) try { s.g.gain.cancelScheduledValues(now); s.g.gain.setTargetAtTime(0, now, tau); s.stop(now + tau * 8); } catch (e) { /* gone */ } }
function quiet(tau) {
  const o = getOut(), now = o ? o.ac.currentTime : 0;
  if (o) fade(cur, now, tau);
  cur = line = null;
}

function pick(v, mood, previous = '') {
  if (v.wet) return ['question', 'startle', 'alarm'].includes(mood) ? 'blubq' : 'blub';
  const opts = MOOD[mood] || MOOD.neutral;
  return v.fav.find(f => opts.includes(f) && f !== previous) || opts.find(f => f !== previous) || opts[0];
}

// Ordinary talks carry the npc id (companions may speak under their hero id).
// A player can also approach a guest, whose talk_meet dialogue has no npc id.
function talkingTo(id) {
  const d = G.dialogue;
  if (G.mode !== 'dialogue' || !d?.active || !id) return false;
  if (d.id === 'talk_meet') return id === d.speaker;
  return id === d.npcId || id === d.npcId?.replace(/_npc$/, '');
}

/** Play one short sound for `id` in `mood`. opts { x, z } attenuates by distance from the hero. Returns the sound name or ''. */
export function bark(id, mood, opts) {
  if (!voicesOn() || !talkingTo(id) || line) return '';
  const o = getOut(), vol = near(opts);
  if (!o || vol <= 0.05) return '';
  const now = o.ac.currentTime;
  if (now - lastStart < MIN_GAP) return '';
  const v = voiceFor(id), name = pick(v, mood, last);
  quiet(0.02);
  lastStart = now; last = name;
  try { cur = render(o.ac, o.out, v, syllables(v, S[name], Math.random), now + 0.01, SHORT * vol); } catch (e) { cur = null; }
  return name;
}

// A reply may begin with just one streamed token. Wait up to 180 ms for context.
export function speak(id, text, opts) {
  quiet(0.02);
  if (!voicesOn() || !talkingTo(id) || !getOut()) return false;
  const vol = near(opts) * (opts?.vol ?? 1);
  if (vol <= 0.05) return false;
  const pending = line = { id, text: String(text || ''), vol };
  if (opts?.cps) setTimeout(() => { if (line === pending) react(); }, 180);
  else react();
  return true;
}

function react() {
  const { id, text, vol } = line, o = getOut();
  if (!o || !talkingTo(id) || !voicesOn() || !text.trim()) { quiet(0.02); return; }
  const now = o.ac.currentTime, mood = moodOf(text);
  // Leave sad lines quiet and give consecutive lines of exposition room.
  if (mood === 'sad' || now - lastStart < MIN_GAP || (mood === 'neutral' && now - lastStart < 2.2)) { line = null; return; }
  lastStart = now;
  try { cur = reaction(o.ac, o.out, id, mood, now + 0.01, vol); }
  catch { quiet(0.02); }
}

async function voiceBuffer(ac, url) {
  try {
    const response = await fetch(url);
    if (response.ok) return await ac.decodeAudioData(await response.arrayBuffer());
  } catch { /* The formant voice still works offline. */ }
  return null;
}

// Each performance has six cuts: greeting, agreement, cheer, question,
// a second acknowledgement and a short exclamation. Times in centiseconds.
const cuts = [
  0, 54, 99, 129, 170, 209,
  239, 297, 356, 383, 421, 486,
  519, 570, 626, 653, 710, 762,
  797, 847, 902, 942, 999, 1064, 1093,
];
const slots = { greet: 0, hum: 1, ha: 2, ask: 3, eh: 3, oh: 4, whoa: 5, gasp: 5 };
// Five cuts per male performer. Their takes differ in delivery, so map
// moods by performance instead of pitching the same clip up and down.
const maleCuts = [0, 54, 108, 154, 184, 232, 289, 356, 417, 487, 531, 609, 697, 761, 826, 865];
const maleCast = [
  { base: 165, greet: [0, 2], neutral: [3, 2], question: [2, 3], excited: [0, 4], joke: [1, 2], alarm: [4, 3] },
  { base: 110, greet: [3, 0], neutral: [2, 0], question: [0, 2], excited: [3, 1], joke: [1, 3], alarm: [4, 0] },
  { base: 135, greet: [0, 4], neutral: [2, 4], question: [3, 2], excited: [4, 0], joke: [1, 4], alarm: [4, 3] },
];
// Semitones relative to each character's usual speaking pitch.
const maleInflection = { thinking: -1, question: 1, excited: 1, cheer: 1, joke: 1 };
const recent = new Map();
let reactions = null, maleReactions = null;
export async function loadChatter(ac) {
  [reactions, maleReactions] = await Promise.all([
    voiceBuffer(ac, new URL('../../assets/voice/anime-reactions.wav', import.meta.url)),
    voiceBuffer(ac, new URL('../../assets/voice/male-reactions.wav', import.meta.url)),
  ]);
}

function reaction(ac, out, id, mood, at, vol, remember = true) {
  const key = String(id).replace(/_npc$/, ''), v = voiceFor(id);
  const lastTake = remember ? recent.get(key) : null;
  const previous = lastTake?.name || '';
  const low = lowerVoice(id);
  const voice = v.f0 >= 210 ? 0 : 2;
  if (low && maleReactions && !v.wet && !v.tones && !v.duet) {
    const role = v.f0 >= 145 ? 0 : v.f0 < 120 ? 1 : 2;
    const actor = maleCast[role];
    const choices = actor[mood === 'cheer' ? 'excited' : mood === 'thinking' ? 'neutral' : mood];
    if (choices) {
      const offset = role * 5;
      const slot = offset + (lastTake?.slot === offset + choices[0] ? choices[1] : choices[0]);
      // Keep the speaker's register. A repeat settles back toward it instead
      // of stacking pitch shifts on the last line.
      const preferred = maleInflection[mood] ?? 0;
      const step = lastTake?.name === mood && lastTake.step === preferred
        ? (preferred === 0 ? -1 : 0) : preferred;
      if (remember) recent.set(key, { name: mood, slot, step });
      const register = Math.max(0.93, Math.min(1.12, Math.pow(v.f0 / actor.base, 0.18)));
      const rate = register * 2 ** (step / 12);
      return playTake(ac, out, maleReactions, maleCuts, slot, rate, mood, at, vol);
    }
  }
  let name = pick(v, mood, previous);
  if (!v.wet && !v.tones && !v.duet) {
    if (mood === 'greet') name = previous === 'greet' ? 'hey' : 'greet';
    if (mood === 'question') name = previous === 'ask' ? 'oh' : 'ask';
    if (mood === 'joke') name = previous === 'giggle' ? 'chuckle' : 'giggle';
    if (mood === 'cheer') name = previous === 'ha' ? 'greet' : 'ha';
  }
  // Some sounds serve multiple moods. Compare actual clips across lines.
  const take = name === 'giggle' ? [4, 0, 0, 1][voice] : slots[name];
  let slot = take == null ? null : voice * 6 + take;
  if (slot != null && slot === lastTake?.slot) {
    name = mood === 'greet' ? 'hey' : mood === 'joke' ? 'chuckle' : 'hm';
    slot = null;
  }
  if (remember) recent.set(key, { name, slot });
  if (low || !reactions || slot == null || v.wet || v.tones || v.duet) {
    const profile = name === 'growl' ? { ...v, rough: 0.85, tilt: 1.1 } : v;
    return render(ac, out, profile, syllables(profile, name === 'giggle' ? S.chuckle : S[name], Math.random), at, SHORT * vol);
  }
  const rate = Math.max(0.88, Math.min(1.13, Math.pow(v.f0 / 215, 0.22)));
  return playTake(ac, out, reactions, cuts, slot, rate, mood, at, vol);
}

function playTake(ac, out, buffer, boundaries, slot, rate, mood, at, vol) {
  const start = boundaries[slot] / 100, duration = (boundaries[slot + 1] - boundaries[slot]) / 100;
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = buffer;
  src.playbackRate.value = rate;
  g.gain.value = (mood === 'neutral' || mood === 'thinking' ? 0.58 : 0.68) * vol;
  src.connect(g); g.connect(out);
  const part = { g, until: at + duration / rate, stop: t => src.stop(t) };
  src.onended = () => { g.disconnect(); if (cur === part) cur = line = null; };
  src.start(at, start, duration);
  return part;
}

// Eight 350 ms slots, including silence between cuts. Decode once after audio unlocks.
// The live formant voice still plays if a clip is unavailable or the game is offline.
let efforts = null, requestedEfforts = false;
async function loadEfforts(ac) {
  requestedEfforts = true;
  try {
    const response = await fetch(new URL('../../assets/voice/efforts.wav', import.meta.url));
    if (response.ok) efforts = await ac.decodeAudioData(await response.arrayBuffer());
  } catch { /* Keep the synthesizer. */ }
}
function playerVoice() {
  const shape = G.world?.shape?.s;
  return voiceFor(shape ? shape.replace(/^npc_/, '') : activeHeroId());
}
const LOW = [0, 1, 2], BRIGHT = [3, 4, 7], WARM = [5, 6, 7];
let attackN = 0;
function attackVoice(p) {
  if (!p || !voicesOn() || G.mode !== 'play') return;
  const o = getOut(); if (!o) return;
  const light = p.kind === 'normal';
  if (!efforts) return effort(light ? 'swing' : 'heavy', 0, 1);
  const v = playerVoice(), bank = v.f0 < 160 ? LOW : v.f0 > 210 ? BRIGHT : WARM;
  const i = light ? attackN++ % 2 : p.kind === 'skill' ? 1 : 2;
  const src = o.ac.createBufferSource(), volume = o.ac.createGain();
  src.buffer = efforts;
  const base = bank === LOW ? 145 : bank === BRIGHT ? 250 : 190;
  const pitch = Math.max(0.76, Math.min(1.4, v.f0 / base));
  src.playbackRate.value = pitch * (p.kind === 'ult' ? 0.91 : light ? 1.08 : 1) * (0.97 + Math.random() * 0.06);
  volume.gain.value = light ? 0.20 : 0.28;
  src.connect(volume); volume.connect(o.out);
  effortT = o.ac.currentTime;
  src.start(effortT, bank[i] * 0.35, 0.35);
}

/** A quiet effort sound of the hero in front. */
let effortT = -9, effortN = 0;
function effort(kind, gap, chance) {
  if (!voicesOn() || G.mode !== 'play') return;
  const o = getOut(); if (!o) return;
  const now = o.ac.currentTime; if (now - effortT < gap || Math.random() > chance) return;
  effortT = now;
  const v = playerVoice(), list = EFFORT[kind];
  try { render(o.ac, o.out, v, syllables(v, list[effortN++ % list.length], Math.random), now + 0.01, EFF); } catch (e) { /* silent */ }
}

/** Audition into any context (an OfflineAudioContext, say): one short sound, a whole line, or an effort sound. */
export function renderBark(ac, out, id, sound, t) { return S[sound] ? render(ac, out, voiceFor(id), syllables(voiceFor(id), S[sound], dice(id + sound)), t || 0, SHORT) : null; }
export function renderLine(ac, out, id, text, t) {
  if (!String(text || '').trim() || moodOf(text) === 'sad') return t || 0;
  return reaction(ac, out, id, moodOf(text), t || 0, 1, false).until;
}
export function renderEffort(ac, out, id, kind, t) { return EFFORT[kind] ? render(ac, out, voiceFor(id), syllables(voiceFor(id), EFFORT[kind][0], dice(id + kind)), t || 0, EFF) : null; }
export const SOUNDS = Object.keys(S);

// -----------------------------------------------------------------------------
/** The mouth for a vowel, pulled towards the one this speaker rests in. */
function mouth(v, vowel) { const a = VOW[vowel] || VOW.a, h = VOW[v.home] || a, k = vowel === 'h' ? 0 : 0.4; return a.map((f, i) => (f + (h[i] - f) * k) * v.size); }
// Keep a stable register for the named cast even before their models load.
// Other villagers use their model's frame. Dovie shares a rig with the boys.
const LOW_CHAT = new Set(['sorrel', 'tock', 'lucas', 'brannoc', 'orrin', 'fenwick',
  'hesper', 'vik', 'carshiv', 'brindle', 'jichen', 'matt_ryan', 'dave']);
function lowerVoice(id) {
  const key = id.replace(/_npc$/, '');
  if (LOW_CHAT.has(key)) return true;
  if (Object.hasOwn(P, key) || key === 'dovie_reed') return false;
  const npc = G.npcs?.find(n => n.id === id || n.id === key || n.id === key + '_npc');
  return (npc?.humanoid?.model?.frame ?? npc?.def?.model?.frame) === 'male';
}

function syllables(v, list, r) {
  const out = [], sp = 1 / v.speed, j = 1 + (r() - 0.5) * 0.05; let t = 0;
  list.forEach((s, i) => {
    const d = s[1] * sp;
    out.push({ t, d, f: mouth(v, s[0]), from: null, p0: v.f0 * s[2] * j, p1: v.f0 * s[3] * j, loud: s[4], br: Math.min(1, s[5] + v.breath * (1 - s[5]) * 0.7), last: s[6] > 0 || i === list.length - 1 });
    t += d + s[6] * sp;
  });
  return out;
}

// -----------------------------------------------------------------------------
// The voice itself
// -----------------------------------------------------------------------------
let noiseBuf = null;
function noise(ac) {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  const n = ac.sampleRate | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  let p = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = p * 0.6 + w * 0.4; d[i] = p; }  // slightly darkened
  return (noiseBuf = b);
}
const HARM = 36, waves = new WeakMap();
/** A round tone: each overtone weaker than the last by `tilt`. A saw (tilt 1) buzzes; a throat does not. */
function wave(ac, tilt) {
  let m = waves.get(ac); if (!m) waves.set(ac, m = {});
  if (m[tilt]) return m[tilt];
  const re = new Float32Array(HARM + 1), im = new Float32Array(HARM + 1);
  for (let n = 1; n <= HARM; n++) { const a = Math.pow(n, -tilt), turn = 0.09 * n * n; re[n] = a * Math.sin(turn); im[n] = a * Math.cos(turn); }   // overtones out of step: no spike, no rasp
  return (m[tilt] = ac.createPeriodicWave(re, im, { disableNormalization: true }));
}
const Q = [4.5, 7, 8], MIX = [1, 1.5, 0.9], BODY = 0.16;
/** How loud this mouth makes this pitch, so every voice and vowel comes out equally loud. Low tones count for less, as they do to the ear. */
function strength(v, f, f0) {
  let sum = 0;
  for (let n = 1; n <= HARM; n++) {
    const hz = f0 * n; if (hz > 5000) break;
    let a = BODY; for (let k = 0; k < 3; k++) { const x = Q[k] * (hz / f[k] - f[k] / hz); a += MIX[k] / Math.sqrt(1 + x * x); }
    a *= Math.pow(n, -v.tilt) * hz / Math.sqrt(hz * hz + 260 * 260); sum += a * a / 2;
  }
  return Math.sqrt(sum) || 1;
}
/** Play a list of syllables as one voice: pitch and mouth glide from one to the next, and nothing starts or stops with a click. */
function render(ac, out, v, list, t0, level) {
  if (v.tones) return v.tones(ac, out, v, list, t0, level);
  const tail = list[list.length - 1], until = t0 + tail.t + tail.d, end = until + 0.3;
  const osc = ac.createOscillator(), tone = ac.createGain(), air = ac.createGain(), pre = ac.createGain(), sum = ac.createGain(), soft = ac.createBiquadFilter(), g = ac.createGain(), env = ac.createGain();
  osc.setPeriodicWave(wave(ac, v.tilt));
  const nz = ac.createBufferSource(); nz.buffer = noise(ac); nz.loop = true; nz.playbackRate.value = 0.95;
  const src = [osc, nz], pitched = [[osc, 1]];
  osc.connect(tone); tone.gain.value = 0; air.gain.value = 0;
  if (v.duet) { const o = ac.createOscillator(), og = ac.createGain(); o.setPeriodicWave(wave(ac, v.tilt)); og.gain.value = 0.45; o.connect(og); og.connect(tone); src.push(o); pitched.push([o, v.duet]); }
  if (v.rough) { const o = ac.createOscillator(), og = ac.createGain(); og.gain.value = v.rough * 0.9; o.connect(og); og.connect(sum.gain); src.push(o); pitched.push([o, 0.5]); }   // gravel: every other beat of the throat is weaker
  const lfo = ac.createOscillator(), depth = ac.createGain(); lfo.frequency.value = v.trem ? 5.7 : 5; depth.gain.value = v.trem || 9; lfo.connect(depth); depth.connect(osc.detune); src.push(lfo);
  nz.connect(air); tone.connect(pre); air.connect(pre);
  const F = Q.map((q, k) => { const f = ac.createBiquadFilter(), m = ac.createGain(); f.type = 'bandpass'; f.Q.value = q; m.gain.value = MIX[k]; pre.connect(f); f.connect(m); m.connect(sum); return f; });
  const body = ac.createGain(); body.gain.value = BODY; tone.connect(body); body.connect(sum);
  soft.type = 'lowpass'; soft.frequency.value = v.wet ? 1500 : 3800; soft.Q.value = 0.5;
  sum.connect(soft); soft.connect(env); env.connect(g); g.connect(out); env.gain.value = 0; g.gain.value = 1;
  let open = false;
  for (const s of list) {
    const t = t0 + s.t, d = s.d, amp = level * s.loud, k = 1 / strength(v, s.f, (s.p0 + s.p1) / 2), on = Math.min(0.03, d * 0.2);
    for (const [o, x] of pitched) {
      if (s === list[0]) o.frequency.setValueAtTime(s.p0 * x, t0); else o.frequency.setTargetAtTime(s.p0 * x, t, 0.018);
      o.frequency.setTargetAtTime(s.p1 * x, t + d * 0.4, d * 0.28);
    }
    for (let i = 0; i < 3; i++) {
      const start = s.from && i < 2 ? s.from[i] * v.size : s.f[i];
      if (s === list[0]) F[i].frequency.setValueAtTime(start, t0); else F[i].frequency.setTargetAtTime(start, t - 0.02 > t0 ? t - 0.02 : t0, 0.012);
      F[i].frequency.setTargetAtTime(v.wet ? s.f[i] * 1.6 : s.f[i], t + 0.02, v.wet ? d * 0.5 : 0.028);
    }
    tone.gain.setTargetAtTime(k * (1 - s.br * 0.8), t, 0.02);
    air.gain.setTargetAtTime(s.br * 3.2, t, 0.025);
    // swell in, sag a little, close the mouth before the next one; the more clipped the speaker, the further it closes
    const dip = s.last ? 0 : 1 - Math.max(v.clip, s.from ? s.from[2] * 0.7 : 0.1);
    env.gain.setTargetAtTime(amp, t + (open ? 0 : 0.004), open ? 0.024 : on);
    env.gain.setTargetAtTime(amp * 0.8, t + d * 0.45, d * 0.3);
    env.gain.setTargetAtTime(amp * dip, t + d * (s.last ? 0.72 : 0.84), s.last ? 0.035 : 0.016);
    open = !s.last;
  }
  env.gain.setTargetAtTime(0, until + 0.02, 0.03);
  for (const n of src) { n.start(t0); n.stop(end); }
  const me = { g, until, stop: (t) => { for (const n of src) n.stop(Math.min(end, t)); } };
  osc.onended = () => { try { g.disconnect(); } catch (e) { /* done */ } if (cur === me) cur = line = null; };
  return me;
}

// -----------------------------------------------------------------------------
/** Wire the events. getOutFn() returns { ac, out } while audio is running, else null. */
export function initBarks(getOutFn) {
  if (inited) return;
  inited = true;
  getOut = getOutFn || getOut;
  initSounds(getOutFn);
  on('dialogue:line', (p) => {
    p = p || {};
    if (!p.speaker || p.speaker === 'narrator' || !talkingTo(p.speaker)) { quiet(0.03); return; }
    speak(p.speaker, p.text, p.cps ? { cps: p.cps } : null);
  });
  on('dialogue:more', (p) => { if (p && line && !cur && line.id === p.speaker && String(p.text || '').startsWith(line.text)) line.text = p.text; });   // live replies arrive in pieces
  on('dialogue:close', () => { quiet(0.05); });
  on('npc:startle', (p) => { if (p && p.id) bark(p.id, 'startle', p); });
  on('npc:hurt', (p) => { if (p && p.id) bark(p.id, p.annoyed ? 'annoyed' : 'hurt', p); });
  // the hero in front: quiet, and not at every step of a long fight
  on('player:jump', () => { if (!(G.player && G.player.ride)) effort('jump', 0.7, 0.6); });
  on('player:land', (p) => { if (p && p.hard) effort('land', 0.3, 1); });
  on('player:dash', () => effort('dash', 0.8, 0.5));
  // One call per move, even when its swing hits several times or misses entirely.
  on('action:start', attackVoice);
  on('hit', (p) => { if (p && p.target === 'hero' && !p.blocked && !p.shield && p.kind !== 'dot' && p.kind !== 'fall') effort('hurt', 0.5, p.heavy ? 1 : 0.8); });
  on('hero:down', () => effort('down', 0, 1));
  setInterval(() => {
    if (line && (!voicesOn() || !talkingTo(line.id) || (cur && getOut()?.ac.currentTime > cur.until))) quiet(0.03);
    if (!voicesOn()) return;
    if (!requestedEfforts) {
      const o = getOut();
      if (o) { loadEfforts(o.ac); loadChatter(o.ac); }
    }
  }, 100);
}
