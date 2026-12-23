// =============================================================================
// Aglitica: bossong.js
// Music for a world boss whose fight follows her song. First (and so far only) user: the Bell Mother, "Die Glockenmutter".
// The fight tells the music which phase it is in; the music changes section on the next bar line, so a blow timed to beat 1
// of a bar always lands on the music's beat 1. Under voices the music drops so the words stay clear.
// The recorded song (assets/music/bell-mother.m4a, sung in German, see assets/music/bell-mother.md) carries the fight. Until it has
// loaded, and when it cannot be played, the music made in code plays the same plan.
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
  // Keep every sung phrase, including the bridges. Combat phases still change on the beat.
  times: { bm_wake: [0.3, 200.27, 75], bm_silence: [200.27, 207, 3] },
};
const SECTION = [null, 'bm_wake', 'bm_storm', 'bm_lament', 'bm_silence'];
const BOSSES = { bellmother: BELL_MOTHER };

const LEVEL = 0.55, SUNG = 0.85, DUCK = 0.68, LOOKAHEAD = 0.3, QUIET = 4;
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

// --- the orchestra under the bells, all made in code: low strings, a plucked waltz, a choir of open vowels, horns, drums and her
// tune. The tune is sixteen bars long: eight that question, eight that climb. Every fourth bar the music grows by a layer.
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const CHORDS = [[38, 62, 65, 69], [38, 62, 65, 69], [43, 62, 67, 70], [38, 62, 65, 69], [46, 62, 65, 70], [41, 60, 65, 69], [43, 62, 67, 70], [45, 61, 64, 69],      // Dm Dm Gm Dm, Bb F Gm A
  [46, 62, 65, 70], [36, 60, 64, 67], [41, 60, 65, 69], [38, 62, 65, 69], [43, 62, 67, 70], [45, 62, 65, 69], [40, 58, 62, 67], [45, 61, 64, 69]];                    // Bb C F Dm, Gm Dm/A Edim A
const TUNE = [[[0, 2, 74], [2, 1, 72]], [[0, 3, 69]], [[0, 2, 70], [2, 1, 72]], [[0, 3, 74]], [[0, 1, 77], [1, 1, 74], [2, 1, 70]], [[0, 2, 72], [2, 1, 69]], [[0, 1, 70], [1, 1, 69], [2, 1, 67]], [[0, 2, 69], [2, 1, 73]],
  [[0, 2, 74], [2, 1, 77]], [[0, 2, 76], [2, 1, 79]], [[0, 3, 81]], [[0, 1, 77], [1, 1, 76], [2, 1, 74]], [[0, 2, 79], [2, 1, 77]], [[0, 1, 77], [1, 1, 76], [2, 1, 74]], [[0, 2, 76], [2, 1, 70]], [[0, 3, 73]]];   // [beat, beats, note]
const ANSWER = [[1, 65], [1, 64], [1, 67], [1, 65], [1, 62], [1, 65], [1, 62], [1, 64], [1, 70], [1, 72], [1, 72], [1, 69], [1, 70], [1, 69], [1, 67], [1, 64]];         // a second voice that enters on beat two
/** A choir: a few slightly uneven voices per note, shaped by the two strongest tones of an open "ah" or a closed "oo". */
function choir(ac, out, t, notes, len, vol, open) {
  const e = ac.createGain(), end = t + len, vib = ac.createOscillator(), depth = ac.createGain(), mouth = open ? [[760, 5, 1], [1180, 7, 0.6], [2700, 9, 0.16]] : [[420, 5, 1], [820, 7, 0.4]];
  e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + 0.45); e.gain.setValueAtTime(vol, Math.max(t + 0.46, end - 0.5)); e.gain.linearRampToValueAtTime(0, end); e.connect(out);
  const shape = mouth.map(([f, q, a]) => { const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = a * 3; b.connect(g); g.connect(e); return b; });
  vib.frequency.value = 4.8; depth.gain.value = 9; vib.connect(depth); vib.start(t); vib.stop(end + 0.05);
  for (const n of notes) for (const d of [-9, 8]) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = d + (Math.random() - 0.5) * 5; depth.connect(o.detune);
    for (const b of shape) o.connect(b); o.start(t); o.stop(end + 0.05); o.onended = () => o.disconnect();
  }
  vib.onended = () => { vib.disconnect(); depth.disconnect(); for (const b of shape) b.disconnect(); e.disconnect(); };
}
/** A rush of air that swells into the next bar line. */
let hiss = null;
function swell(ac, out, t, len, vol) {
  if (!hiss || hiss.sampleRate !== ac.sampleRate) { hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); n.buffer = hiss; n.loop = true; f.type = 'highpass'; f.frequency.value = 4200;
  e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + len); e.gain.exponentialRampToValueAtTime(0.0001, t + len + 1.4);
  n.connect(f); f.connect(e); e.connect(out); n.start(t); n.stop(t + len + 1.5); n.onended = () => { n.disconnect(); f.disconnect(); e.disconnect(); };
}
/** The hall she stands in: three seconds of soft echo, computed once. */
function hall(ac) {
  const n = Math.floor(ac.sampleRate * 2.8), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { low += ((Math.random() * 2 - 1) - low) * 0.45; d[i] = low * Math.pow(1 - i / n, 2.6); } }
  const v = ac.createConvolver(); v.buffer = buf; return v;
}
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
  const beat = S.plan.bar / 3, bar = S.plan.bar, k = b % 16, c = CHORDS[k], storm = section === 'bm_storm', fast = section === 'bm_lament', full = storm || fast;
  const grow = Math.min(3, b >> 2), last = b % 8 === 7;                                                    // a new layer every four bars; every eighth bar leads on
  tone(ac, out, t, midi(c[0]), bar + 0.2, 0.3, 'sawtooth', 0.12, 420);                                     // low strings
  if (full) tone(ac, out, t, midi(c[0] - 12), bar + 0.2, 0.22, 'triangle', 0.06, 300);
  for (let i = 1; i < 4; i++) tone(ac, out, t, midi(c[i] - 12), bar + 0.25, full ? 0.075 : 0.06, 'sawtooth', 0.3, full ? 1500 : 950);
  for (const q of fast ? [0.5, 1, 1.5, 2, 2.5] : [1, 2]) for (let i = 1; i < 4; i++) tone(ac, out, t + q * beat, midi(c[i]), 0.7, fast ? 0.05 : 0.07, 'square', 0.004, 2600);   // plucked
  if (storm && grow > 0) for (let i = 0; i < 12; i++) tone(ac, out, t + i * beat / 4, midi(c[1 + (i % 3)] + (i % 6 > 2 ? 12 : 0)), 0.2, 0.045, 'sawtooth', 0.01, 2200);     // racing strings
  if (section !== 'bm_wake' || b >= 4) for (const [at, len, n] of TUNE[k]) {                               // her tune: alone at first, then doubled, then in octaves
    tone(ac, out, t + at * beat, midi(n), len * beat + 0.1, 0.17, 'triangle', 0.08, 3200);
    if (full) tone(ac, out, t + at * beat, midi(n - 12), len * beat + 0.1, 0.08, 'sawtooth', 0.1, 1500);
    if (fast && grow > 1) tone(ac, out, t + at * beat, midi(n + 12), len * beat + 0.1, 0.05, 'triangle', 0.08, 4200);
  }
  if (full || b >= 8) { const [at, n] = ANSWER[k]; tone(ac, out, t + at * beat, midi(n - 12), 2 * beat, full ? 0.11 : 0.07, 'sawtooth', 0.14, full ? 1100 : 700); }          // horns answer
  if (full || b >= 4) choir(ac, out, t, full ? [c[1] - 12, c[2], c[3]] : [c[1], c[3]], bar + 0.35, full ? 0.13 + grow * 0.02 : 0.09, full);
  drum(ac, out, t, full ? 0.75 : 0.4);
  if (storm) { drum(ac, out, t + beat, 0.25); drum(ac, out, t + 2 * beat, 0.35); }
  if (fast) for (const q of [0.5, 1, 1.5, 2, 2.5]) drum(ac, out, t + q * beat, q === 1.5 ? 0.55 : 0.25);
  if (last) { swell(ac, out, t, bar, full ? 0.16 : 0.07); if (full) for (let i = 6; i < 12; i++) drum(ac, out, t + i * beat / 4, 0.14 + (i - 6) * 0.07); }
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
    if (b === 0) { for (const [i, f] of [HZ.A4, HZ.F4, HZ.D4].entries()) bell(ac, out, t + i * beat, f, 0.1 - i * 0.02, 2.5); choir(ac, out, t, [50, 57], S.plan.bar, 0.05, false); }   // three bells fall quiet, one by one
    if (b === 1) { bell(ac, out, t, HZ.D2, 0.7, 12); bell(ac, out, t, HZ.D3, 0.35, 10); drum(ac, out, t, 0.6); choir(ac, out, t + 0.05, [50, 57, 62, 66, 69], 3 * S.plan.bar, 0.12, true); S.endAt = t + 3.4 * S.plan.bar; }   // her last ring, and the choir turns to major
  }
}

// --- a recorded take, when one exists and its sections are measured --------------------------------------------------------
async function loadTake(ac, bus, plan) {
  const r = await fetch(new URL(plan.file + '.m4a', DIR)); if (!r.ok) throw new Error('HTTP ' + r.status);
  const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' })), els = [new Audio(url), new Audio(url)];
  try { await Promise.all(els.map((el) => new Promise((ok, no) => { el.addEventListener('canplay', ok, { once: true }); el.addEventListener('error', () => no(new Error('cannot play')), { once: true }); el.load(); }))); } catch (error) { URL.revokeObjectURL(url); throw error; }
  const gains = els.map((el) => { const g = ac.createGain(); g.gain.value = 0; ac.createMediaElementSource(el).connect(g); g.connect(bus); return g; });
  // Two players of the same recording: while one sounds, the other waits at the start of the section that comes next. A section
  // that comes round again, or a new one, then starts at once and the old one fades under it. One player alone had to jump, which
  // cut the song for a moment every time.
  return { els, gains, on: 0, begun: false, busy: 0, held: false,
    get ended() { return els[this.on].ended; },
    dispose() {
      this.pause();
      for (const el of els) { el.removeAttribute('src'); el.load(); }
      for (const gain of gains) gain.disconnect();
      URL.revokeObjectURL(url);
    },
    pause() { for (const el of els) el.pause(); } };
}
const take = section => section === 'bm_silence' ? section : 'bm_wake';
const CROSS = 0.45;              // seconds one take fades under the next
const rateOf = (section, span) => (section === 'bm_silence' ? 1 : (span[1] - span[0]) / span[2] / S.plan.bar);
/** Put the waiting player at the start of a section, so that it starts without a pause. */
function takeReady(section) {
  const r = S && S.rec, span = r && S.plan.times && S.plan.times[take(section)]; if (!span || performance.now() < r.busy) return;
  const el = r.els[r.on ^ 1]; el.pause(); el.preservesPitch = true; el.playbackRate = rateOf(section, span);
  if (Math.abs(el.currentTime - span[0]) > 0.02) el.currentTime = span[0];
}
function takeTo(section) {
  const r = S.rec, span = S.plan.times && S.plan.times[take(section)]; if (!r || !span) return;
  const i = r.on ^ 1, el = r.els[i], old = r.els[r.on], now = S.ac.currentTime, me = S;
  el.preservesPitch = true; el.playbackRate = rateOf(section, span);
  if (Math.abs(el.currentTime - span[0]) > 0.05) el.currentTime = span[0];
  if (!r.held) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
  r.gains[i].gain.cancelScheduledValues(now); r.gains[i].gain.setTargetAtTime(1, now, r.begun ? CROSS / 3 : 0.02);
  r.gains[r.on].gain.cancelScheduledValues(now); r.gains[r.on].gain.setTargetAtTime(0, now, CROSS / 3);
  r.on = i; r.begun = true; r.busy = performance.now() + CROSS * 2000;
  if (section !== 'bm_silence') setTimeout(() => { if (S === me && r.on === i) { old.pause(); r.busy = 0; takeReady(S.next || S.section); } }, CROSS * 2000 + 50);   // it most likely comes round again
}

// --- the clock ---------------------------------------------------------------------------------------------------------------
function level() {
  const st = G.settings || {}, music = st.music == null ? 0.6 : st.music, sfx = Math.max(0.05, st.sfx == null ? 0.85 : st.sfx);
  const talk = G.mode === 'dialogue' || (S && S.ac && S.ac.currentTime < S.voiceUntil);
  return Math.min(1.6, (S && S.rec ? SUNG : LEVEL) * music / sfx) * (talk ? DUCK : 1) * (G.mode === 'menu' ? 0.5 : 1);   // rides the effects bus, so undo its volume
}
function tick() {
  const o = sfxOut(); if (!S) return;
  // The game stands still while the page is hidden, and while a menu or a talk is open in a game of one's own: the fight cannot
  // say that it goes on, and that is no reason to end her song. It waits (hidden) or plays on, softer (level()).
  if (document.hidden || G.mode === 'menu' || G.mode === 'dialogue') S.heard = performance.now();
  if (S.rec && S.rec.held !== document.hidden) { const r = S.rec; r.held = document.hidden; if (r.held) r.pause(); else if (r.begun) { const p = r.els[r.on].play(); if (p && p.catch) p.catch(() => {}); } }
  if (S.section !== 'bm_silence' && S.next !== 'bm_silence' && performance.now() - S.heard > QUIET * 1000) { stop(false); return; }
  if (!o) return;
  const { ac, out } = o, now = ac.currentTime;
  if (!S.bus || S.ac !== ac) {
    S.ac = ac; S.bus = ac.createGain(); S.bus.gain.value = 0; S.bus.connect(out);
    const wet = ac.createGain(); wet.gain.value = 0.32; S.hall = hall(ac); S.bus.connect(S.hall); S.hall.connect(wet); wet.connect(out); S.wet = wet;   // for the music made in code
    S.t0 = now + 0.1; S.bar = 0; S.secBar = 0;
    if (S.plan.times && S.rec === undefined) { const owner = S; S.rec = null; loadTake(ac, S.bus, S.plan).then((el) => { if (S !== owner || S.ac !== ac) return el.dispose(); S.rec = el; S.fresh = true; S.dry = true; }).catch((e) => console.warn('[music] boss take not available, code-made bells play:', e.message)); }
  }
  if (S.dry) { S.dry = false; S.wet.gain.setTargetAtTime(0, now, 0.4); const h = S.hall, b = S.bus; setTimeout(() => { try { b.disconnect(h); } catch (err) { /* already gone */ } }, 4000); }   // the recording brings its own hall: the made one fades away
  S.bus.gain.setTargetAtTime(level(), now, 0.15);
  while (S.t0 + S.bar * S.plan.bar < now + LOOKAHEAD) {
    const t = S.t0 + S.bar * S.plan.bar;
    if (S.next && S.next !== S.section) { S.fresh ||= take(S.section) !== take(S.next); S.section = S.next; S.secBar = 0; }   // change on the bar line
    S.next = null;
    if (!S.rec) playBar(ac, S.bus, S.section, S.secBar, t);
    else {                                                           // the take starts, or comes round again, exactly on this bar line
      const from = take(S.section), span = S.plan.times[from], me = S;
      if (S.fresh) S.takeBar = 0;
      if (S.fresh || (span && from !== 'bm_silence' && S.takeBar % span[2] === 0)) setTimeout(() => { if (S === me && S.rec && take(S.section) === from) takeTo(from); }, Math.max(0, (t - now) * 1000));
      S.takeBar++; S.fresh = false;
    }
    const bar = S.bar, section = S.section, owner = S;
    setTimeout(() => S === owner && emit('music:bar', { id: owner.plan.id, bar, section, t }), Math.max(0, (t - now) * 1000));
    S.bar++; S.secBar++;
  }
  if (S.section === 'bm_silence' && ((S.endAt && now > S.endAt) || (S.rec && S.rec.ended))) stop(true);
}

function start(plan, phase) {
  if (!S || S.plan !== plan) { stop(false); S = { plan, section: SECTION[phase], next: null, bus: null, ac: null, rec: plan.times ? undefined : null, voiceUntil: 0, endAt: 0, heard: performance.now(), timer: setInterval(tick, 100) }; tick(); return; }
  S.heard = performance.now();
  if (S.section !== SECTION[phase]) { if (S.next !== SECTION[phase]) { S.next = SECTION[phase]; takeReady(S.next); } }
}
function stop(ended) {
  if (!S) return;
  const s = S; S = null; clearInterval(s.timer);
  if (s.rec) s.rec.dispose();
  if (s.bus) { s.bus.gain.setTargetAtTime(0, s.ac.currentTime, 0.4); setTimeout(() => { s.bus.disconnect(); if (s.hall) { s.hall.disconnect(); s.wet.disconnect(); } }, 5000); }
  if (ended) emit('music:boss:end', { id: s.plan.id });
}

on('music:boss', (p) => {
  const plan = p && BOSSES[p.id]; if (!plan) return;
  const phase = p.phase | 0;
  if (phase >= 1 && phase <= 4) start(plan, phase); else if (S && S.plan === plan) stop(false);
});
on('worldboss:fallen', (p) => { if (S && p && (p.id || p.boss) === S.plan.id) { S.next = 'bm_silence'; takeReady(S.next); } });
on('boss:voice', (p) => { if (S && S.ac) S.voiceUntil = Math.max(S.voiceUntil, S.ac.currentTime + Math.max(0.5, +(p && p.seconds) || 3)); });

/** True while a boss song carries the music: the place and fight songs keep quiet. */
export const bossSongActive = () => !!S;
/** Where the boss song is: bar lines are t0 + n * bar in audio-clock seconds. Null when no boss song plays. */
export const bossClock = () => (S && S.bus ? { id: S.plan.id, t0: S.t0, bar: S.plan.bar, beatsPerBar: 3, section: S.section, recorded: !!S.rec } : null);
