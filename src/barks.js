// =============================================================================
// barks.js — short wordless voice sounds for the cast (hum, grunt, chuckle, gasp, sigh, "hm?").
// Made entirely in code: a glottal pulse (two band-limited saws + breath noise) through three
// vowel formants, shaped per syllable. No recordings, no samples, nobody's real voice.
//   * every speaker has a recognisable voice: pitch, vowel size, speed, roughness, breathiness, favourites;
//   * one sound when a line starts (written dialogue and live answers both arrive as 'dialogue:line'),
//     picked by the line's mood and never the same sound twice in a row;
//   * one when an NPC greets the hero, is startled ('npc:startle') or hurt ('npc:hurt');
//   * fast skipping never piles sounds up: a new sound cuts the previous one, very fast taps are dropped;
//   * plays on the effects bus (effects volume, master, mute, hidden tab all apply), quieter than the music;
//   * Settings > Character voices (G.settings.voices, on unless set to false).
// audio.js owns the AudioContext and hands it over through initBarks(getOut).
// =============================================================================
import { G, on, hashStr } from './core.js';

// Vowel formants (Hz) for a mid-sized adult voice; each profile scales them by `size`.
const VOW = {
  a: [760, 1150, 2500], e: [520, 1800, 2550], i: [320, 2250, 2950], o: [520, 860, 2400],
  u: [340, 800, 2300], m: [260, 1000, 2300], h: [700, 1250, 2600], //  m = closed lips (nasal hum), h = open breath
};
// Syllable: [vowel, duration (s), start pitch ×, end pitch ×, loudness, breath 0..1, gap after (s)]
const S = {
  hum:     [['m', 0.13, 1.0, 1.04, 0.8, 0.05, 0.03], ['m', 0.17, 1.12, 1.06, 0.9, 0.05, 0]],        // "mm-hm"
  hm:      [['m', 0.16, 1.02, 0.96, 0.9, 0.08, 0]],                                                 // thinking "hm."
  ask:     [['m', 0.22, 0.98, 1.32, 0.95, 0.06, 0]],                                                // "hm?"
  eh:      [['e', 0.18, 1.0, 1.28, 0.9, 0.1, 0]],                                                   // "eh?"
  greet:   [['a', 0.09, 1.08, 1.18, 0.9, 0.12, 0.015], ['i', 0.13, 1.2, 1.1, 0.8, 0.08, 0]],        // "ah-i!"
  oh:      [['o', 0.2, 1.12, 1.0, 0.9, 0.1, 0]],                                                    // pleased "oh!"
  ha:      [['h', 0.05, 1.2, 1.2, 0.3, 0.9, 0], ['a', 0.13, 1.22, 1.05, 0.95, 0.15, 0]],             // excited "ha!"
  chuckle: [['e', 0.065, 1.16, 1.08, 0.75, 0.35, 0.05], ['e', 0.065, 1.1, 1.02, 0.65, 0.4, 0.055], ['e', 0.07, 1.04, 0.94, 0.5, 0.45, 0]],
  gasp:    [['h', 0.12, 1.3, 1.45, 0.55, 1.0, 0], ['a', 0.08, 1.45, 1.35, 0.6, 0.5, 0]],            // breath in, then a cut "ah"
  whoa:    [['o', 0.1, 1.3, 1.45, 1.0, 0.12, 0], ['a', 0.14, 1.42, 1.15, 0.9, 0.15, 0]],            // alarm "wo-ah!"
  sigh:    [['h', 0.16, 1.0, 1.0, 0.35, 1.0, 0], ['a', 0.36, 0.98, 0.74, 0.55, 0.65, 0]],           // "haaah"
  sad:     [['o', 0.3, 1.02, 0.82, 0.7, 0.35, 0]],                                                  // falling "oh..."
  grunt:   [['u', 0.11, 0.95, 0.8, 1.0, 0.15, 0]],                                                  // "hnh"
  ow:      [['a', 0.07, 1.35, 1.5, 1.0, 0.2, 0], ['u', 0.12, 1.4, 1.0, 0.8, 0.25, 0]],              // hurt "a-uh!"
  huff:    [['h', 0.06, 1.0, 1.0, 0.5, 1.0, 0.03], ['u', 0.13, 1.05, 0.88, 0.9, 0.3, 0]],           // annoyed "hmph"
  blub:    [['u', 0.08, 0.9, 1.5, 0.9, 0.1, 0.03], ['o', 0.11, 1.2, 1.7, 0.8, 0.1, 0]],             // slime: wet "blo-op"
  blubq:   [['u', 0.2, 0.9, 1.8, 0.9, 0.1, 0]],
};
// What each mood may sound like, in order of preference (a speaker's favourites are tried first).
const MOOD = {
  question: ['ask', 'eh', 'hm'], alarm: ['whoa', 'gasp', 'ha'], joke: ['chuckle', 'ha'], sad: ['sigh', 'sad', 'hm'],
  greet: ['greet', 'oh', 'hum'], excited: ['ha', 'oh', 'chuckle', 'whoa'], thinking: ['hm', 'hum', 'sigh'],
  neutral: ['hum', 'hm', 'oh', 'grunt'], startle: ['gasp', 'whoa'], hurt: ['ow', 'grunt'], annoyed: ['huff', 'grunt'],
};
// Voice profiles. f0 Hz, size = formant scale (bigger = smaller head), speed = time scale, rough 0..1, breath 0..1,
// trem = old-age tremble, fav = sounds this character reaches for.
const P = {
  sorrel:     { f0: 152, size: 1.0, speed: 1.22, rough: 0.07, breath: 0.12, trem: 0, fav: ['ha', 'chuckle', 'greet', 'whoa'] },   // a young man, quick and breathless
  niv:        { f0: 245, size: 1.12, speed: 1.0, rough: 0.02, breath: 0.18, trem: 0, fav: ['hm', 'ask', 'oh'] },
  tock:       { f0: 390, size: 1.32, speed: 1.5, rough: 0.0, breath: 0.08, trem: 0, fav: ['eh', 'gasp', 'chuckle', 'ha'] },
  maren:      { f0: 205, size: 1.1, speed: 0.82, rough: 0.0, breath: 0.26, trem: 0, fav: ['hum', 'hm', 'sigh'] },
  elder_wick: { f0: 168, size: 1.02, speed: 0.74, rough: 0.2, breath: 0.3, trem: 0.035, fav: ['hum', 'chuckle', 'oh'] },
  noctyra:    { f0: 138, size: 0.94, speed: 0.78, rough: 0.12, breath: 0.42, trem: 0, fav: ['hm', 'sigh', 'chuckle'] },
  ilse:       { f0: 188, size: 1.04, speed: 1.05, rough: 0.1, breath: 0.08, trem: 0, fav: ['grunt', 'hm', 'huff'] },
  brannoc:    { f0: 102, size: 0.88, speed: 0.9, rough: 0.34, breath: 0.12, trem: 0, fav: ['grunt', 'hm', 'huff'] },
  pella:      { f0: 232, size: 1.08, speed: 1.1, rough: 0.05, breath: 0.15, trem: 0, fav: ['chuckle', 'hum', 'oh'] },
  orrin:      { f0: 165, size: 0.98, speed: 1.18, rough: 0.06, breath: 0.15, trem: 0, fav: ['gasp', 'oh', 'ask'] },
  juno:       { f0: 335, size: 1.3, speed: 1.38, rough: 0.0, breath: 0.12, trem: 0, fav: ['gasp', 'chuckle', 'ha'] },
  fenwick:    { f0: 122, size: 0.94, speed: 0.84, rough: 0.14, breath: 0.22, trem: 0, fav: ['hum', 'sigh', 'hm'] },
  brindle:    { f0: 238, size: 1.1, speed: 1.24, rough: 0.04, breath: 0.12, trem: 0, fav: ['chuckle', 'ha', 'eh'] },
  hesper:     { f0: 148, size: 0.98, speed: 0.7, rough: 0.26, breath: 0.32, trem: 0.03, fav: ['hum', 'sigh', 'hm'] },
  slime:      { f0: 290, size: 0.85, speed: 1.1, rough: 0.0, breath: 0.0, trem: 0, wet: true, fav: ['blub'] },
};
const cache = Object.create(null);
/** A speaker's voice: a known profile, or a steady one derived from the id. */
export function voiceFor(id) {
  id = String(id || 'villager');
  if (cache[id]) return cache[id];
  const base = id.replace(/_npc$/, '');
  let v = P[base] || P[base.replace(/^elder_/, 'elder_')];
  if (!v && /slime/.test(id)) v = P.slime;
  if (!v) {
    const h = hashStr('bark:' + id) >>> 0, r = (k) => ((h >>> k) & 255) / 255;
    const kinds = [['hum', 'hm', 'oh'], ['grunt', 'hm', 'huff'], ['chuckle', 'oh', 'greet'], ['hm', 'sigh', 'hum'], ['oh', 'ha', 'eh']];
    v = { f0: 110 + r(0) * 190, size: 0.9 + r(8) * 0.3, speed: 0.85 + r(16) * 0.35, rough: r(24) * 0.22, breath: 0.08 + r(4) * 0.2, trem: 0, fav: kinds[h % kinds.length] };
  }
  return (cache[id] = v);
}

/** The mood of a line, from its wording. */
export function moodOf(text) {
  const t = String(text || '').trim(), lo = t.toLowerCase();
  if (!t) return 'neutral';
  if (/\b(ha(ha)+|heh|hehe|hee|kidding|joking|funny)\b/.test(lo)) return 'joke';
  if (/^(hello|hi|hey|welcome|greetings|good (morning|evening|day)|ah,? (there|hello)|oh,? (it's|there) you)/.test(lo)) return 'greet';
  const bang = t.indexOf('!') >= 0, caps = /\b[A-Z]{3,}\b/.test(t);
  if ((bang || caps) && /\b(look out|watch out|careful|run|help|behind|stop|wait|no+|danger|quick|hurry|get down|monsters?)\b/.test(lo)) return 'alarm';
  if (/\b(sorry|miss(ed)?|lost|gone|alone|tired|afraid|sad|cry|grief|never came back|dark days|forgive)\b/.test(lo)) return 'sad';
  if (/\?["')\s]*$/.test(t) || (t.indexOf('?') >= 0 && !bang)) return 'question';
  if (/\.\.\.|…/.test(t) && !bang) return 'thinking';
  if (bang) return 'excited';
  return 'neutral';
}

// -----------------------------------------------------------------------------
let getOut = () => null;
let last = '', lastStart = -1, cur = null, inited = false;
const MIN_GAP = 0.16;     // taps faster than this stay silent
const PEAK = 0.2;         // loudest point into the effects bus (dialogue blips sit around here too)

export function voicesOn() {
  const s = G.settings;
  if (!s) return true;
  if (s.voices === undefined) s.voices = true;  // older saves: on, and the Settings row shows On
  return s.voices !== false;
}

function pick(v, mood) {
  const opts = MOOD[mood] || MOOD.neutral;
  const order = [];
  if (v.wet) order.push(mood === 'question' || mood === 'startle' || mood === 'alarm' ? 'blubq' : 'blub', 'blubq', 'blub');
  for (const f of v.fav) if (opts.indexOf(f) >= 0) order.push(f);
  for (const o of opts) order.push(o);
  if (mood === 'neutral' || mood === 'greet') for (const f of v.fav) order.push(f);
  order.push('hm', 'oh', 'hum');
  for (const o of order) if (o !== last) return o;
  return 'oh';
}

/** Play one sound for `id` in `mood`. opts { x, z } attenuates by distance from the hero. Returns the sound name or ''. */
export function bark(id, mood, opts) {
  if (!voicesOn()) return '';
  const o = getOut();
  if (!o) return '';
  const { ac, out } = o, now = ac.currentTime;
  if (now - lastStart < MIN_GAP) return '';
  let vol = 1;
  if (opts && typeof opts.x === 'number' && G.player && G.player.pos) {
    const dx = opts.x - G.player.pos.x, dz = opts.z - G.player.pos.z, d = Math.sqrt(dx * dx + dz * dz);
    vol = 1 - d / 28;
    if (vol <= 0.05) return '';
  }
  const v = voiceFor(id), name = pick(v, mood || 'neutral');
  if (cur) { try { cur.g.gain.cancelScheduledValues(now); cur.g.gain.setTargetAtTime(0, now, 0.015); } catch (e) { /* gone */ } }
  lastStart = now; last = name;
  try { cur = render(ac, out, v, S[name], now + 0.01, vol); } catch (e) { cur = null; }
  return name;
}

/** Render one named sound for `id` into any context (used to audition voices, e.g. into an OfflineAudioContext). */
export function renderBark(ac, out, id, sound, t) {
  const syl = S[sound];
  return syl ? render(ac, out, voiceFor(id), syl, t || 0, 1) : null;
}
export const SOUNDS = Object.keys(S);

let noiseBuf = null;
function noise(ac) {
  if (noiseBuf) return noiseBuf;
  const n = ac.sampleRate | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  let p = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = p * 0.6 + w * 0.4; d[i] = p; }  // slightly darkened
  return (noiseBuf = b);
}

/** Build one voice for the whole sound, then move pitch, vowel and loudness syllable by syllable. */
function render(ac, out, v, syl, t0, vol) {
  const sp = 1 / v.speed;
  let dur = 0;
  for (const s of syl) dur += (s[1] + s[6]) * sp;
  const end = t0 + dur + 0.12;
  // sources: two saws a few cents apart (a rough voice drifts further), plus breath
  const o1 = ac.createOscillator(), o2 = ac.createOscillator();
  o1.type = 'sawtooth'; o2.type = 'sawtooth';
  o2.detune.value = 6 + v.rough * 40;
  const oscMix = ac.createGain(); oscMix.gain.value = 0;
  const brMix = ac.createGain(); brMix.gain.value = 0;
  const nz = ac.createBufferSource(); nz.buffer = noise(ac); nz.loop = true;
  nz.playbackRate.value = 0.9 + Math.random() * 0.2;
  o1.connect(oscMix); o2.connect(oscMix); nz.connect(brMix);
  // natural wobble: slow vibrato, and an old voice's tremble
  const lfo = ac.createOscillator(), lfoG = ac.createGain();
  lfo.frequency.value = v.trem ? 5.6 : 4.8 + Math.random();
  lfoG.gain.value = v.f0 * (v.trem || 0.006) + v.f0 * v.rough * 0.01;
  lfo.connect(lfoG); lfoG.connect(o1.frequency); lfoG.connect(o2.frequency);
  // formants
  const pre = ac.createGain(); oscMix.connect(pre); brMix.connect(pre);
  const sum = ac.createGain(); sum.gain.value = 1;
  const F = [0, 1, 2].map((k) => {
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = [5, 7, 9][k];
    const g = ac.createGain(); g.gain.value = [1, 0.55, 0.22][k];
    pre.connect(f); f.connect(g); g.connect(sum);
    return f;
  });
  const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = v.wet ? 1500 : 4200; soft.Q.value = 0.5;
  const g = ac.createGain(); g.gain.value = 0;
  sum.connect(soft); soft.connect(g); g.connect(out);
  // syllables
  let t = t0;
  const amp = PEAK * vol * (v.wet ? 1.15 : 1);
  for (const s of syl) {
    const [vw, d0, p0, p1, loud, br0, gap0] = s, d = d0 * sp, gap = gap0 * sp;
    const fm = VOW[vw] || VOW.a, size = v.size * (vw === 'h' ? 1 : 1);
    const jit = 1 + (Math.random() - 0.5) * 0.04;
    const fa = v.f0 * p0 * jit, fb = v.f0 * p1 * jit;
    for (const o of [o1, o2]) { o.frequency.setValueAtTime(fa, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, fb), t + d); }
    for (let k = 0; k < 3; k++) {
      const fk = fm[k] * size * (v.wet ? (k ? 0.7 : 1.2) : 1);
      F[k].frequency.setValueAtTime(fk, t);
      if (v.wet) F[k].frequency.exponentialRampToValueAtTime(fk * 1.6, t + d);    // the "bloop" opens up
    }
    const br = Math.min(1, br0 + v.breath * (1 - br0));
    oscMix.gain.setValueAtTime((1 - br * 0.85) * 0.5, t);
    brMix.gain.setValueAtTime(br * 2.2, t);
    // soft onset, a gentle swell, a release that never clicks
    const a = Math.min(0.03, d * 0.3), pk = amp * loud;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    g.gain.setTargetAtTime(pk * 0.7, t + a, d * 0.5);
    g.gain.setTargetAtTime(0.0001, t + d * 0.78, d * 0.18 + 0.012);
    t += d + gap;
  }
  const nodes = [o1, o2, nz, lfo];
  for (const n of nodes) { n.start(t0); n.stop(end); }
  o1.onended = () => { try { g.disconnect(); } catch (e) { /* done */ } if (cur && cur.g === g) cur = null; };
  return { g, end };
}

// -----------------------------------------------------------------------------
/** Wire the events. getOutFn() returns { ac, out } while audio is running, else null. */
export function initBarks(getOutFn) {
  if (inited) return;
  inited = true;
  getOut = getOutFn || getOut;
  on('dialogue:line', (p) => {
    p = p || {};
    const id = p.speaker || 'narrator';
    if (id === 'narrator') return;
    bark(id, moodOf(p.text));
  });
  on('npc:greet', (p) => { if (p && p.id) bark(p.id, 'greet', p); });
  on('npc:startle', (p) => { if (p && p.id) bark(p.id, 'startle', p); });
  on('npc:hurt', (p) => { if (p && p.id) bark(p.id, p.annoyed ? 'annoyed' : 'hurt', p); });
  // greetings: quests.js starts a wave (npc._waveT) when an NPC with business sees the hero; answer it with a voice
  const seen = new WeakMap();
  setInterval(() => {
    if (!voicesOn() || G.mode !== 'play' || !G.npcs) return;  // (also fills in the setting for older saves)
    for (const n of G.npcs) {
      if (!n) continue;
      const w = n._waveT || 0, was = seen.get(n) || 0;
      if (w > 1.3 && was <= 0) bark((n.def && n.def.id) || n.id, 'greet', { x: n.x, z: n.z });
      seen.set(n, w);
    }
  }, 200);
}
