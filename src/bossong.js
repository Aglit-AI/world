// =============================================================================
// Aglitica: bossong.js
// Music for a world boss whose fight follows her song. First (and so far only) user: the Bell Mother, "Die Glockenmutter".
// The fight tells the music which phase it is in; the music changes section on the next bar line, so a blow timed to beat 1
// of a bar always lands on the music's beat 1. Under voices the music drops so the words stay clear.
// A recorded song (assets/music/bell-mother.m4a, testing only, see assets/music/bell-mother.md) plays when it exists and its
// section times are measured; otherwise, and always as the fallback, bells made in code play the same plan.
//
// Events in:   'music:boss'   { id: 'bellmother', phase }   phase 1, 2, 3 = the three sections, 4 = the ending, 0 = stop now
//              'boss:voice'   { seconds }                   the boss (or anyone) speaks over the fight: duck for that long
//              The fight repeats phases 1 to 3 about once a second. When it goes quiet for QUIET seconds the music stops by itself, so
//              a fight that ended in an unusual way (rejoining a room, falling, leaving) can never keep the other songs silent.
//              'worldboss:fallen' { id }                    same as phase 4 for the Bell Mother
// Events out:  'music:bar'    { id, bar, section, t }       every bar line, t in audio-clock seconds (beat 1 of that bar)
//              'music:boss:end' { id }                      the last bell has rung out
// The attack warnings ('music:cue' bm_toll_* a bar before a blow) stay with the fight code; this file never plays them.
// =============================================================================
import { on, emit, G } from './core.js';
import { sfxOut } from './audio.js';

/** On this computer only, ?songs=new plays songs still being tried, from tools/_songs/ (never in Git or a release). */
export const TRYING = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('songs') === 'new';
export const TRY_DIR = new URL('../tools/_songs/', import.meta.url);
const DIR = TRYING ? TRY_DIR : new URL('../assets/music/', import.meta.url);

/** The agreed plan, shared with the Temples fight code. Times in the recording are filled in once a take is chosen. */
export const BELL_MOTHER = {
  id: 'bellmother', bpm: 66, beatsPerBar: 3, key: 'D minor',
  bar: 180 / 66,                                                   // 2.727 s
  sections: { bm_wake: { phase: 1, bars: 16 }, bm_storm: { phase: 2, bars: 16 }, bm_lament: { phase: 3, bars: 24 }, bm_silence: { phase: 4, bars: 3 } },
  file: 'bell-mother',
  // [start, end, bars] in the recording, in seconds. Each section is played a little slower, at the same pitch, so its bars are plan bars.
  times: TRYING ? { bm_wake: [0.3, 42.8, 16], bm_storm: [62.79, 94.15, 12], bm_lament: [138.26, 166.04, 11], bm_silence: [198.6, 207, 3] } : null,
};
const SECTION = [null, 'bm_wake', 'bm_storm', 'bm_lament', 'bm_silence'];
const BOSSES = { bellmother: BELL_MOTHER };

const LEVEL = 0.55, DUCK = 0.4, LOOKAHEAD = 0.3, QUIET = 4;
const HZ = { D2: 73.42, F2: 87.31, A2: 110, D3: 146.83, F3: 174.61, A3: 220, D4: 293.66, F4: 349.23, A4: 440, D5: 587.33 };

let S = null;                    // { plan, section, next, t0, bar, scheduled, timer, bus, ac, rec, voiceUntil, endAt }

// --- bells made in code: a strike and a ring of out-of-tune partials, as a cast bell has --------------------------------------
const PARTIALS = [[0.5, 0.9, 1.0], [1, 0.8, 0.7], [1.19, 0.45, 0.5], [1.5, 0.3, 0.42], [2, 0.5, 0.36], [2.51, 0.2, 0.24], [2.66, 0.16, 0.2], [3.01, 0.12, 0.16], [4.1, 0.07, 0.1]];
function bell(ac, out, t, f, vol, len) {
  const g = ac.createGain(); g.gain.value = vol; g.connect(out);
  for (const [r, a, d] of PARTIALS) {
    const o = ac.createOscillator(), e = ac.createGain(), end = t + Math.max(0.15, d * len);
    o.frequency.value = f * r * (1 + (Math.random() - 0.5) * 0.003);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(e); e.connect(g); o.start(t); o.stop(end + 0.05);
    o.onended = () => { o.disconnect(); e.disconnect(); };
  }
  setTimeout(() => g.disconnect(), (t - ac.currentTime + len + 0.5) * 1000);
}

// --- the waltz under the bells: low strings, a plucked chord on beats two and three, a drum on one, and her tune -----------------
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const CHORDS = [[38, 62, 65, 69], [38, 62, 65, 69], [43, 62, 67, 70], [38, 62, 65, 69], [46, 62, 65, 70], [41, 60, 65, 69], [43, 62, 67, 70], [45, 61, 64, 69]];   // Dm Dm Gm Dm, Bb F Gm A
const TUNE = [[[0, 2, 74], [2, 1, 72]], [[0, 3, 69]], [[0, 2, 70], [2, 1, 72]], [[0, 3, 74]], [[0, 1, 77], [1, 1, 74], [2, 1, 70]], [[0, 2, 72], [2, 1, 69]], [[0, 1, 70], [1, 1, 69], [2, 1, 67]], [[0, 2, 69], [2, 1, 73]]];   // [beat, beats, note]
function tone(ac, out, t, f, len, vol, type, attack, cut) {
  const o = ac.createOscillator(), e = ac.createGain(), lp = ac.createBiquadFilter(), end = t + len;
  o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; lp.type = 'lowpass'; lp.frequency.value = cut;
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + attack);
  if (attack > 0.05) { e.gain.setValueAtTime(vol, Math.max(t + attack, end - 0.35)); e.gain.linearRampToValueAtTime(0, end); } else e.gain.exponentialRampToValueAtTime(0.0001, end);
  o.connect(lp); lp.connect(e); e.connect(out); o.start(t); o.stop(end + 0.05);
  o.onended = () => { o.disconnect(); lp.disconnect(); e.disconnect(); };
}
function drum(ac, out, t, vol) {
  const o = ac.createOscillator(), e = ac.createGain();
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(e); e.connect(out); o.start(t); o.stop(t + 0.55); o.onended = () => { o.disconnect(); e.disconnect(); };
}
function waltz(ac, out, section, b, t) {
  const beat = S.plan.bar / 3, bar = S.plan.bar, c = CHORDS[b % 8], storm = section === 'bm_storm', fast = section === 'bm_lament';
  tone(ac, out, t, midi(c[0]), bar + 0.2, 0.3, 'sawtooth', 0.12, 420);                                     // cello
  for (let i = 1; i < 4; i++) tone(ac, out, t, midi(c[i] - 12), bar + 0.25, storm || fast ? 0.085 : 0.065, 'sawtooth', 0.3, storm || fast ? 1500 : 950);
  for (const k of fast ? [0.5, 1, 1.5, 2, 2.5] : [1, 2]) for (let i = 1; i < 4; i++) tone(ac, out, t + k * beat, midi(c[i]), 0.7, fast ? 0.06 : 0.08, 'square', 0.004, 2600);   // plucked
  for (const [at, len, n] of TUNE[b % 8]) { tone(ac, out, t + at * beat, midi(n), len * beat + 0.1, 0.17, 'triangle', 0.08, 3200); if (storm || fast) tone(ac, out, t + at * beat, midi(n - 12), len * beat + 0.1, 0.07, 'sawtooth', 0.1, 1400); }
  drum(ac, out, t, storm || fast ? 0.7 : 0.4);
  if (storm) { drum(ac, out, t + beat, 0.25); drum(ac, out, t + 2 * beat, 0.35); }
  if (fast) for (const k of [0.5, 1, 1.5, 2, 2.5]) drum(ac, out, t + k * beat, k === 1.5 ? 0.55 : 0.25);
}

/** What the code-made bells play on bar b of a section, beat by beat. */
function playBar(ac, out, section, b, t) {
  const beat = S.plan.bar / 3;
  if (section !== 'bm_silence') waltz(ac, out, section, b, t);
  if (section === 'bm_wake') {                                                       // low and sparse: a toll every third bar
    if (b % 3 === 0) bell(ac, out, t, HZ.D2, 0.55, 7);
    if (b % 2 === 1) bell(ac, out, t + 2 * beat, HZ.D4, 0.12, 2.5);
  } else if (section === 'bm_storm') {                                               // fuller: a toll every second bar, hand-bells between
    if (b % 2 === 0) bell(ac, out, t, b % 4 === 0 ? HZ.D2 : HZ.A2, 0.55, 6);
    bell(ac, out, t + beat, HZ.D4, 0.14, 2); bell(ac, out, t + 2 * beat, b % 2 ? HZ.A4 : HZ.F4, 0.14, 2);
  } else if (section === 'bm_lament') {                                              // double time, highest and most open
    bell(ac, out, t, b % 4 === 0 ? HZ.D2 : HZ.D3, 0.5, 5);
    if (b % 4 === 3) { bell(ac, out, t + beat, HZ.D3, 0.3, 4); bell(ac, out, t + beat, HZ.F3, 0.3, 4); bell(ac, out, t + beat, HZ.A3, 0.3, 4); }
    const run = [HZ.D4, HZ.F4, HZ.A4, HZ.D5, HZ.A4, HZ.F4];
    for (let i = 0; i < 6; i++) bell(ac, out, t + i * beat / 2, run[(i + b) % 6], 0.08, 1.6);
  } else if (section === 'bm_silence') {                                             // everything stops, then one last ring
    if (b === 1) { bell(ac, out, t, HZ.D2, 0.6, 12); bell(ac, out, t, HZ.D3, 0.3, 10); S.endAt = t + 3 * S.plan.bar; }
  }
}

// --- a recorded take, when one exists and its sections are measured --------------------------------------------------------
async function loadTake(ac, bus, plan) {
  const r = await fetch(new URL(plan.file + '.m4a', DIR)); if (!r.ok) throw new Error('HTTP ' + r.status);
  const el = new Audio(URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' })));
  await new Promise((ok, no) => { el.addEventListener('canplay', ok, { once: true }); el.addEventListener('error', () => no(new Error('cannot play')), { once: true }); el.load(); });
  ac.createMediaElementSource(el).connect(bus);
  return el;
}
function takeTo(section) {
  const el = S.rec, span = S.plan.times && S.plan.times[section]; if (!el || !span) return;
  el.preservesPitch = true; el.playbackRate = section === 'bm_silence' ? 1 : (span[1] - span[0]) / span[2] / S.plan.bar;
  el.currentTime = span[0]; const p = el.play(); if (p && p.catch) p.catch(() => {});
}

// --- the clock ---------------------------------------------------------------------------------------------------------------
function level() {
  const st = G.settings || {}, music = st.music == null ? 0.6 : st.music, sfx = Math.max(0.05, st.sfx == null ? 0.85 : st.sfx);
  const talk = G.mode === 'dialogue' || (S && S.ac && S.ac.currentTime < S.voiceUntil);
  return Math.min(1.6, LEVEL * music / sfx) * (talk ? DUCK : 1) * (G.mode === 'menu' ? 0.5 : 1);   // rides the effects bus, so undo its volume
}
function tick() {
  const o = sfxOut(); if (!S) return;
  if (S.section !== 'bm_silence' && S.next !== 'bm_silence' && performance.now() - S.heard > QUIET * 1000) { stop(false); return; }
  if (!o) return;
  const { ac, out } = o, now = ac.currentTime;
  if (!S.bus || S.ac !== ac) {
    S.ac = ac; S.bus = ac.createGain(); S.bus.gain.value = 0; S.bus.connect(out);
    S.t0 = now + 0.1; S.bar = 0; S.secBar = 0;
    if (S.plan.times && S.rec === undefined) { S.rec = null; loadTake(ac, S.bus, S.plan).then((el) => { if (S) { S.rec = el; S.fresh = true; } }).catch((e) => console.warn('[music] boss take not available, code-made bells play:', e.message)); }
  }
  S.bus.gain.setTargetAtTime(level(), now, 0.15);
  while (S.t0 + S.bar * S.plan.bar < now + LOOKAHEAD) {
    const t = S.t0 + S.bar * S.plan.bar;
    if (S.next && S.next !== S.section) { S.section = S.next; S.secBar = 0; S.fresh = true; }   // change on the bar line
    S.next = null;
    if (!S.rec) playBar(ac, S.bus, S.section, S.secBar, t);
    else {                                                           // the take starts, or comes round again, exactly on this bar line
      const span = S.plan.times[S.section], from = S.section, me = S;
      if (S.fresh) S.secBar = 0;
      if (S.fresh || (span && from !== 'bm_silence' && S.secBar % span[2] === 0)) setTimeout(() => { if (S === me) takeTo(from); }, Math.max(0, (t - now) * 1000));
      S.fresh = false;
    }
    const bar = S.bar, section = S.section;
    setTimeout(() => emit('music:bar', { id: S ? S.plan.id : null, bar, section, t }), Math.max(0, (t - now) * 1000));
    S.bar++; S.secBar++;
  }
  if (S.section === 'bm_silence' && ((S.endAt && now > S.endAt) || (S.rec && S.rec.ended))) stop(true);
}

function start(plan, phase) {
  if (!S || S.plan !== plan) { stop(false); S = { plan, section: SECTION[phase], next: null, bus: null, ac: null, rec: plan.times ? undefined : null, voiceUntil: 0, endAt: 0, heard: performance.now(), timer: setInterval(tick, 100) }; tick(); return; }
  S.heard = performance.now();
  if (S.section !== SECTION[phase]) S.next = SECTION[phase];
}
function stop(ended) {
  if (!S) return;
  const s = S; S = null; clearInterval(s.timer);
  if (s.rec) s.rec.pause();
  if (s.bus) { s.bus.gain.setTargetAtTime(0, s.ac.currentTime, 0.4); setTimeout(() => s.bus.disconnect(), 3000); }
  if (ended) emit('music:boss:end', { id: s.plan.id });
}

on('music:boss', (p) => {
  const plan = p && BOSSES[p.id]; if (!plan) return;
  const phase = p.phase | 0;
  if (phase >= 1 && phase <= 4) start(plan, phase); else if (S && S.plan === plan) stop(false);
});
on('worldboss:fallen', (p) => { if (S && p && (p.id || p.boss) === S.plan.id) S.next = 'bm_silence'; });
on('boss:voice', (p) => { if (S && S.ac) S.voiceUntil = Math.max(S.voiceUntil, S.ac.currentTime + Math.max(0.5, +(p && p.seconds) || 3)); });

/** True while a boss song carries the music: the place and fight songs keep quiet. */
export const bossSongActive = () => !!S;
/** Where the boss song is: bar lines are t0 + n * bar in audio-clock seconds. Null when no boss song plays. */
export const bossClock = () => (S && S.bus ? { id: S.plan.id, t0: S.t0, bar: S.plan.bar, beatsPerBar: 3, section: S.section, recorded: !!S.rec } : null);
