// Only approved regional recordings. Title and nature share a single on-demand recording.
import { G, on } from './core.js';
import { approvedRecording, rotationOrder } from './musicPlaces.js';
import { regionTracker } from './musicRegions.js';
import { bossSongActive } from './bossong.js';

const DIR = new URL('../assets/music/', import.meta.url), LEVEL = 0.5, FADE = 1.6, HUNT_QUIET = 30, RETRY = 20;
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

const locateRegion = regionTracker();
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
  if (name) loadTrack(ac, out, name);
}
function loadTrack(ac, out, name) {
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
  el.src = new URL(name + '.m4a', DIR).href;
  el.load();
}

// Anchor the sequence to the committed score, not buildings or transient map labels.
let sequence = null;
function cancelNext() {
  if (!sequence?.next) return;
  if (tracks[sequence.next]?.state === 'loading') releaseTrack(sequence.next);
  sequence.next = null;
}

function explorationFile(ac, out, base, space, trip, stable) {
  if (!sequence || sequence.base !== base || sequence.space !== space || sequence.trip !== trip) {
    cancelNext();
    const order = rotationOrder(base.slice('regions/'.length));
    sequence = { base, space, trip, order, current: base, step: 0, next: null };
  }
  const s = sequence;
  if (!stable || !s.order.length || cur !== s.current || tracks[cur].el.paused) {
    cancelNext();
    return s.current;
  }

  const el = tracks[cur].el;
  const left = Math.min(repeatAt[cur] ?? Infinity, el.duration) - el.currentTime;
  if (el.seeking || !Number.isFinite(left)) return cur;
  if (left > 12) { s.failed = false; return cur; }
  if (s.failed) return cur;
  if (!s.next) {
    const id = s.order[(s.step + 1) % s.order.length];
    if (!approvedRecording(id) || 'regions/' + id === cur) return cur;
    s.next = 'regions/' + id;
    loadTrack(ac, out, s.next);
  }
  const next = tracks[s.next];
  if (!next || next.state === 'failed') {
    // Leave the native loop running. Skip a broken guest on the next pass.
    if (s.step % 3 === 1) s.step += 3;
    s.next = null;
    s.failed = true;
    return cur;
  }
  if (left > FADE || next.state !== 'ready') return cur;
  if (requested !== s.next) next.el.currentTime = 0;
  return s.next;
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

function switchTo(name, now) {
  if (name === cur) return;
  if (cur) { const o = tracks[cur]; o.gain.gain.cancelScheduledValues(now); o.gain.gain.setTargetAtTime(0, now, FADE / 3); o.pauseAt = now + FADE * 2; }
  cur = name;
  if (name) { const t = tracks[name]; t.pauseAt = 0; t.gain.gain.cancelScheduledValues(now); t.gain.gain.setTargetAtTime(LEVEL, now, BATTLE[name] ? 0.3 : FADE / 3); }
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
  const point = !space && explore && !G.sys.enteringWorld && !document.hidden ? real?.surveyPoint?.() : null;
  const region = space ? 'signal-bloom' : locateRegion(point, now, point && real.musicDistrict?.(), real?.musicTravel,
    point && real.city, real?.musicDestination);
  if (document.hidden && key) { hush(true); return !!cur || boss; }
  const enabled = key && !boss;
  if (BATTLE[key]) battleUntil = now + 3.5;
  const battle = BATTLE[key] ? key : explore && BATTLE[cur] && now < battleUntil ? cur : null;
  const target = battle || (explore && (space || real || G.sys.enteringWorld) && approvedRecording(region) ? 'regions/' + region : nature);
  // Avoid starting nature for a single frame while the arrival label resolves.
  const hold = !space && explore && !battle && locateRegion.loadingCity;
  let file = enabled ? target : null;
  if (!explore || battle) {
    cancelNext();
    sequence = null;
  } else if (hold || (!space && G.sys.enteringWorld)) {
    cancelNext();
    file = cur;
  } else {
    file = explorationFile(ac, out, target, space, space ? null : real?.musicTravel,
      space || !locateRegion.crossing);
  }
  requestTrack(ac, out, file);
  const ready = enabled ? playableFile() : null;
  if (ready && ready === sequence?.next) {
    sequence.current = ready;
    sequence.step++;
    sequence.next = null;
  }
  switchTo(ready, now);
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
  if (hidden && sequence?.next) {
    cancelNext();
    requested = cur;
  }
  if (hidden && tracks[requested]?.state === 'loading') releaseTrack(requested);
  for (const n in tracks) { const t = tracks[n]; if (t.state !== 'ready') continue; if (hidden || n !== cur) t.el.pause(); }
  if (!hidden && cur) nudge();
}
export const songState = () => {
  const all = {};
  for (const n in tracks) { const t = tracks[n]; all[n] = { state: t.state, playing: !!t.el && !t.el.paused, at: t.el ? +t.el.currentTime.toFixed(1) : 0, level: t.gain ? +t.gain.gain.value.toFixed(2) : 0 }; }
  return { want: key, place, playing: cur, hunt, tracks: all,
    base: sequence?.base, next: sequence?.next, rotations: sequence?.step };
};
