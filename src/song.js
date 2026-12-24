// =============================================================================
// Aglitica: song.js
// The recorded songs. "Woodland Serenity", the project's own song, is the main theme: title, Sunmeadow Vale, the Hollow Crown and any place
// without its own song. The other places, the village, fights and great beasts each have a song made to sit with it (see
// assets/music/README.md). audio.js names what is wanted every tick (a place, 'fight', 'boss' or nothing); this file picks the file,
// crossfades, and keeps every song where it stopped, so coming back to a place goes on from the same bar.
// It runs through the same music volume, menu muffling and ducking as the composed score. A song that is missing, still loading or
// cannot be played leaves the composed score playing, exactly as before.
// =============================================================================
import { on } from './core.js';
import { bossSongActive, TRYING, TRY_DIR } from './bossong.js';

const DIR = new URL('../assets/music/', import.meta.url), LEVEL = 0.5, FADE = 1.6, FIGHT_IN = 0.3, LINGER = 3.5, HUNT_QUIET = 30, RETRY = 20;
const MAIN = 'woodland-serenity';
const FILES = { title: MAIN, meadow: MAIN, crown: MAIN, village: 'home', highlands: 'highlands', marsh: 'marsh', badlands: 'badlands', peak: 'peak', fight: 'fight', boss: 'boss' };
const BATTLE = { fight: true, boss: true };
// Both battle songs open with one blow and then several quiet seconds. A fight should start in full swing, and stay there each time round.
const ENTRY = TRYING ? {} : { fight: 7.03, boss: 5.95 };   // seconds into the file: the first full bar (the songs being tried start on it)

const tracks = {};               // file name -> { state, el, gain, pauseAt }
let cur = null, key = null, place = null, battle = null, battleUntil = 0, hunt = false, lastFight = 0, now0 = 0;

let huntSoon = false;            // a hunt was taken on: fetch the beast's song before the beast is found
on('hunt:accepted', () => { huntSoon = true; });
on('hunt:start', () => { hunt = true; lastFight = now0; });
on('hunt:end', () => { hunt = false; });
on('hunt:failed', () => { hunt = false; });

const track = (name) => tracks[name] || (tracks[name] = { state: 'none', el: null, gain: null, pauseAt: 0, again: 0 });
// Some browsers let a sound start only from a key or a click: give a song that was refused another chance at each one.
const nudge = () => { const t = cur && tracks[cur]; if (t && t.el && t.el.paused && !document.hidden) { const p = t.el.play(); if (p && p.catch) p.catch(() => {}); } };
for (const type of ['pointerdown', 'keydown', 'touchend']) addEventListener(type, nudge, { passive: true });

// The main recording runs for nearly the entire visit. On roomy desktops keep
// just that track on the mixer clock. This avoids the separate media decoder
// clock drifting or starving while map cells upload. At 48 kHz it costs 74 MiB.
// Keep the compressed element path on phones and for all occasional tracks.
function bufferedTrack(ac, gain, buffer) {
  let source = null, start = 0, offset = 0;
  return {
    get paused() { return !source; },
    get currentTime() { return source ? (ac.currentTime - start) % buffer.duration : offset; },
    play() {
      if (source) return;
      const node = ac.createBufferSource();
      node.buffer = buffer; node.loop = true; node.connect(gain);
      const now = ac.currentTime;
      node.start(now, offset); start = now - offset; source = node;
    },
    pause() {
      if (!source) return;
      offset = this.currentTime;
      source.stop(); source.disconnect(); source = null;
    }
  };
}

async function load(ac, out, name) {
  const t = track(name); t.state = 'loading';
  try {
    const r = await fetch(new URL(name + '.m4a', TRYING && BATTLE[name] ? TRY_DIR : DIR)); if (!r.ok) throw new Error('HTTP ' + r.status);
    const bytes = await r.arrayBuffer();
    const gain = ac.createGain(); gain.gain.value = 0;
    let el;
    if (name === MAIN && ac.sampleRate <= 48000 && navigator.deviceMemory >= 8 &&
        !matchMedia('(pointer: coarse)').matches && bytes.byteLength < 5000000) {
      try { el = bufferedTrack(ac, gain, await ac.decodeAudioData(bytes.slice(0))); }
      catch { /* Some browsers support AAC playback only through a media element. */ }
    }
    if (!el) {
      const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mp4' }));
      try {
        el = new Audio(url);
        el.loop = true; el.preload = 'auto';
        await new Promise((ok, no) => {
          el.addEventListener('canplay', ok, { once: true });
          el.addEventListener('error', () => no(new Error('this browser cannot play it')), { once: true });
          setTimeout(ok, 8000); el.load();
        });
        ac.createMediaElementSource(el).connect(gain);
      } catch (err) { URL.revokeObjectURL(url); throw err; }
    }
    gain.connect(out);
    t.el = el; t.gain = gain; t.state = 'ready';
  } catch (err) { t.state = 'failed'; t.again = now0 + RETRY; console.warn('[music] ' + name + ' is not available, the composed score plays instead:', err.message); }
}
/** Ready to play now? Starts loading the first time it is asked, and tries again a while after a failure. */
function ready(ac, out, name) { const t = track(name); if (t.state === 'none' || (t.state === 'failed' && now0 > t.again)) load(ac, out, name); return t.state === 'ready'; }

/** The file a place plays: its own song, or the main theme while that loads or if it is missing. */
function placeFile(ac, out, k) {
  const own = FILES[k] || MAIN;
  if (ready(ac, out, own)) return own;
  if (own !== MAIN && ready(ac, out, MAIN)) return MAIN;
  return null;
}

function switchTo(name, now, fast) {
  if (name === cur) return;
  if (cur) { const o = tracks[cur]; o.gain.gain.cancelScheduledValues(now); o.gain.gain.setTargetAtTime(0, now, FADE / 3); o.pauseAt = now + FADE * 2; }
  cur = name;
  if (name) { const t = tracks[name]; t.pauseAt = 0; t.gain.gain.cancelScheduledValues(now); t.gain.gain.setTargetAtTime(LEVEL, now, fast ? FIGHT_IN : FADE / 3); }
}

/**
 * Called every audio tick with what audio.js wants: a place key ('title', a biome, 'village'), 'fight', 'boss', or nothing.
 * Returns true while a song carries the music, so the composed score keeps quiet.
 */
export function song(ac, out, want, now) {
  now0 = now;
  key = typeof want === 'string' ? want : null;
  if (key === 'fight') { lastFight = now; if (hunt || battle === 'boss') key = 'boss'; }          // the beast's song also sees out the fight after it
  if (hunt && now - lastFight > HUNT_QUIET) hunt = false;                                          // a hunt that ended without telling us
  if (key && !BATTLE[key]) place = key;

  let name = null, fast = false;
  if (key && BATTLE[key]) {
    battle = key; battleUntil = now + LINGER;
    if (ready(ac, out, FILES[key])) { name = FILES[key]; fast = true; }
    else if (key === 'boss' && ready(ac, out, FILES.fight)) { name = FILES.fight; fast = true; }     // while the boss song loads
  } else if (key) {
    if (battle && now < battleUntil && cur === FILES[battle]) name = cur;                           // the fight song stays a few seconds after the fight
    else { battle = null; name = placeFile(ac, out, key); }
    if (name && track('fight').state === 'none') ready(ac, out, 'fight');                           // be ready before the first fight
  }
  if ((hunt || huntSoon) && track('boss').state === 'none') ready(ac, out, 'boss');

  const boss = bossSongActive();                                                                   // a boss song (src/bossong.js) carries the fight
  if (boss) name = null;
  switchTo(name, now, fast);
  if (cur && !document.hidden) { const el = tracks[cur].el, from = ENTRY[cur] || 0; if (from && el.currentTime < from - 0.1 && !el.seeking) el.currentTime = from; if (el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => { /* waits for the first key or click */ }); } }
  for (const n in tracks) { const t = tracks[n]; if (n !== cur && t.pauseAt && now > t.pauseAt) { t.pauseAt = 0; t.el.pause(); } }   // goes on from the same bar next time
  return !!cur || boss;
}
/** The page was hidden or shown: the elements do not stop by themselves with the audio context. */
export function hush(hidden) {
  for (const n in tracks) { const t = tracks[n]; if (t.state !== 'ready') continue; if (hidden || n !== cur) t.el.pause(); }
  if (!hidden && cur) { const p = tracks[cur].el.play(); if (p && p.catch) p.catch(() => {}); }
}
export const songState = () => {
  const all = {};
  for (const n in tracks) { const t = tracks[n]; all[n] = { state: t.state, playing: !!t.el && !t.el.paused, at: t.el ? +t.el.currentTime.toFixed(1) : 0, level: t.gain ? +t.gain.gain.value.toFixed(2) : 0 }; }
  return { want: key, place, playing: cur, hunt, tracks: all };
};
