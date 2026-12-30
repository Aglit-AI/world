// Only approved regional recordings. Title and nature share a single on-demand recording.
import { G, on } from '../core.js';
import { approvedRecording } from './musicPlaces.js';
import { regionTracker } from './musicRegions.js';
import { bossSongActive } from '../worlds/dwamptopia/battles/bossong.js';

const DIR = new URL('../../assets/music/', import.meta.url), LEVEL = 0.5, FADE = 1.6, HUNT_QUIET = 30, RETRY = 20;
// Owner-measured silent tails, in seconds. All cached elements keep native looping.
const nature = 'regions/where-the-ferns-open';
const repeatAt = {
  [nature]: 208.96,
  'regions/lake-in-amber': 168.43,
  'regions/the-rehearsal-room': 172.03,
  'regions/last-train-in-peach': 178.78,
  'regions/copper-traces': 57.97,
  'regions/a-slice-at-midnight': 57.88,
  'regions/above-the-palms': 57.47,
  'regions/local-to-somewhere': 58.55,
  'regions/swans-in-the-rotunda': 56.71,
  'regions/lantern-workshop': 59.04,
  'regions/last-light-west': 58.24,
  'regions/bruin-matinee': 56.86,
  'regions/copper-horizon': 57.6,
  'regions/charcoal-portrait': 56.64,
  'regions/paint-and-wheels': 58.6,
  'regions/across-the-strait': 58.03,
  'regions/gallery-monsoon': 57.75,
};
const battleDir = new URL('../../assets/worlds/dwamptopia/music/', import.meta.url);
const ENTRY = { fight: 7.03, boss: 5.95 };
let battleUntil = 0;
const BATTLE = Object.assign(Object.create(null), { fight: true, boss: true });
const tracks = {};               // file name -> { state, el, gain, pauseAt }
let cur = null, key = null, place = null, hunt = false, lastFight = 0, now0 = 0;

on('hunt:start', () => { hunt = true; lastFight = now0; });
on('hunt:end', () => { hunt = false; });
on('hunt:failed', () => { hunt = false; });

const track = (name) => tracks[name] || (tracks[name] = { state: 'none', el: null, gain: null, pauseAt: 0, again: 0 });
// Some browsers let a sound start only from a key or a click: give a song that was refused another chance at each one.
const nudge = () => {
  const t = tracks[requested];
  if (t?.state !== 'ready' || !t.el.paused || t.starting || document.hidden ||
      !(G.settings?.master > 0 && G.settings.music > 0)) return;
  t.again = 0;
  playableFile();
};
for (const type of ['pointerdown', 'keydown', 'touchend']) addEventListener(type, nudge, { passive: true });

// Resolve once per announced area, retrying only while its city shard loads.
// A later tile, coordinate or subtitle change cannot revise the recording.
let earthArea, earthTrack, lastEarth, playingEarth = false;
function explorationTrack(area, now) {
  if (!area) return lastEarth;
  // A live place never becomes the held district anchor.
  if (approvedRecording(area.trackId)) return 'regions/' + area.trackId;
  const anchor = area.score || area;
  if (anchor !== earthArea) {
    earthArea = anchor;
    earthTrack = null;
  }
  if (!earthTrack) {
    const locate = regionTracker();
    const region = locate(anchor, now, anchor.district, 0, anchor.city, null, anchor.settlement);
    if (locate.loadingCity) return lastEarth;
    earthTrack = approvedRecording(region) ? 'regions/' + region : nature;
  }
  return earthTrack;
}
const cached = new Set(); // LRU, including pending and failed entries
let requested = null;

function releaseTrack(name) {
  const t = tracks[name];
  cached.delete(name);
  delete tracks[name];
  clearTimeout(t.timer);
  t.el.oncanplay = t.el.onerror = null;
  t.el.pause();
  t.el.removeAttribute('src');
  t.el.load(); // cancel the media request and release decoder resources
  t.source?.disconnect();
  t.gain?.disconnect();
}

function requestTrack(ac, out, name) {
  if (requested && requested !== name && tracks[requested]?.state === 'loading') releaseTrack(requested);
  if (requested && requested !== name && requested !== cur && tracks[requested]?.state === 'ready' &&
      !tracks[requested].pauseAt) tracks[requested].el.pause();
  requested = name;
  if (!name) return;
  if (name === cur && tracks[name].state === 'ready') return;
  if (tracks[name]?.state === 'failed' && now0 > tracks[name].again && name !== cur) releaseTrack(name);
  cached.delete(name);
  cached.add(name);
  if (tracks[name]) return;
  // Keep the current track and one recent fade alongside the new request.
  if (cached.size > 3) releaseTrack([...cached].find(n => n !== cur && n !== name));
  const t = track(name);
  t.state = 'loading';
  const el = t.el = new Audio();
  const fail = () => {
    if (tracks[name] !== t) return;
    clearTimeout(t.timer);
    el.oncanplay = el.onerror = null;
    // A decoder error can arrive after playback began. Free the current
    // slot so this file is eligible for a fresh request after cooldown.
    if (cur === name) cur = null;
    t.state = 'failed';
    t.again = now0 + RETRY;
    el.pause();
    el.removeAttribute('src');
    el.load();
  };
  t.fail = fail;
  el.onerror = fail;
  el.oncanplay = () => {
    if (tracks[name] !== t || t.state !== 'loading') return;
    clearTimeout(t.timer);
    el.oncanplay = null;
    try {
      if (ENTRY[name]) el.currentTime = ENTRY[name];
      t.gain = ac.createGain();
      t.gain.gain.value = 0;
      t.source = ac.createMediaElementSource(el);
      t.source.connect(t.gain);
      t.gain.connect(out);
      t.state = 'ready';
    } catch { fail(); }
  };
  t.timer = setTimeout(fail, 20000);
  el.loop = true;
  el.preload = 'auto';
  el.src = new URL(name + '.m4a', BATTLE[name] ? battleDir : DIR).href;
  el.load();
}

function playableFile() {
  const t = tracks[requested];
  if (t?.state === 'ready') {
    // Start at zero gain before fading out the old track. A browser may
    // reject play() despite canplay, especially after backgrounding.
    if (!t.el.paused && !t.starting) return requested;
    if (!t.starting && now0 >= t.again) {
      t.starting = true;
      const name = requested;
      Promise.resolve(t.el.play()).then(() => {
        if (requested !== name || document.hidden) t.el.pause();
      }, error => {
        if (error?.name === 'NotSupportedError') t.fail();
        else t.again = now0 + 1; // transient interruption or gesture required
      }).finally(() => { t.starting = false; });
    }
  }
  return requested && !BATTLE[requested] && !BATTLE[cur] && tracks[cur]?.state === 'ready' ? cur : null;
}

function switchTo(name, now, earth) {
  const crossfade = playingEarth && earth && cur && name;
  playingEarth = earth;
  if (name === cur) return;
  function fade(t, level, seconds) {
    const gain = t.gain.gain;
    const value = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(value, now);
    if (crossfade) gain.linearRampToValueAtTime(level, now + 4);
    else gain.setTargetAtTime(level, now, seconds);
  }
  if (cur) {
    fade(tracks[cur], 0, FADE / 3);
    tracks[cur].pauseAt = now + (crossfade ? 4 : FADE * 2);
  }
  cur = name;
  if (name) {
    tracks[name].pauseAt = 0;
    fade(tracks[name], LEVEL, BATTLE[name] ? 0.3 : FADE / 3);
  }
}

/**
 * Called every audio tick with what audio.js wants: a place key ('title', a biome, 'village'), 'fight', 'boss', or nothing.
 * Returns true while a song carries the music, so the composed score keeps quiet.
 */
export function song(ac, out, want, now) {
  now0 = now;
  key = typeof want === 'string' && G.settings?.master > 0 && G.settings.music > 0 ? want : null;
  if (key === 'fight') { lastFight = now; if (hunt || cur === 'boss') key = 'boss'; }
  if (hunt && now - lastFight > HUNT_QUIET) hunt = false;                                          // a hunt that ended without telling us
  if (key && !BATTLE[key]) place = key;

  const boss = bossSongActive();
  const real = G.sys.real;
  const explore = key && key !== 'title' && !boss && !BATTLE[key];
  // Only the live space scene owns the music. Leave Earth's tracker parked until return.
  const space = !!G.sys.space;
  if (!real && !G.sys.enteringWorld && !space) earthArea = earthTrack = lastEarth = null;
  if (document.hidden && key) { hush(true); return !!cur || boss; }
  const enabled = key && !boss;
  if (BATTLE[key]) battleUntil = now + 3.5;
  const battle = BATTLE[key] ? key : explore && BATTLE[cur] && now < battleUntil ? cur : null;
  const earth = explore && !space && !battle && real && !G.sys.enteringWorld;
  const area = earth && real.musicArea();
  const target = battle || (explore && space ? 'regions/signal-bloom' :
    earth ? explorationTrack(area, now) :
    explore && G.sys.enteringWorld ? cur : nature);
  requestTrack(ac, out, enabled ? (target || cur) : null);
  const ready = enabled ? playableFile() : null;
  if (earth && !area?.trackId && ready && ready === target) lastEarth = ready;
  switchTo(ready, now, ready && ready === target ? !!earth : playingEarth && !!ready);
  if (!key) hush(true);
  // Only rewind the current recording. A shared destination keeps the same playhead.
  if (BATTLE[cur]) {
    const el = tracks[cur].el;
    if (!el.seeking && el.currentTime < ENTRY[cur] - 0.1) el.currentTime = ENTRY[cur];
  }
  const end = repeatAt[cur];
  if (end && !document.hidden) {
    const el = tracks[cur].el;
    if (!el.seeking && el.duration > end && el.currentTime >= end) {
      try { el.currentTime = 0; } catch { /* Native looping still handles the end. */ }
    }
  }
  for (const n in tracks) { const t = tracks[n]; if (n !== cur && t.pauseAt && now > t.pauseAt) { t.pauseAt = 0; t.el.pause(); } }   // goes on from the same bar next time
  return !!cur || boss;
}
/** The page was hidden or shown: the elements do not stop by themselves with the audio context. */
export function hush(hidden) {
  if (hidden && tracks[requested]?.state === 'loading') releaseTrack(requested);
  for (const n in tracks) { const t = tracks[n]; if (t.state !== 'ready') continue; if (hidden || n !== cur) t.el.pause(); }
  if (!hidden && cur) nudge();
}
export const songState = () => {
  const all = {};
  for (const n in tracks) { const t = tracks[n]; all[n] = { state: t.state, playing: !!t.el && !t.el.paused, at: t.el ? +t.el.currentTime.toFixed(1) : 0, level: t.gain ? +t.gain.gain.value.toFixed(2) : 0 }; }
  return { want: key, place, playing: cur, hunt, tracks: all };
};
