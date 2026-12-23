// =============================================================================
// Aglitica: song.js
// "Woodland Serenity", Allen's own song, as the background music of the title, the village and the island. audio.js asks for it when nothing
// more urgent plays: fights, bosses and the player's own mood music keep the composed score. It runs through the same music
// volume, menu muffling and ducking. If the file cannot be played, the composed score simply goes on.
// =============================================================================
const FILE = new URL('../assets/music/woodland-serenity.m4a', import.meta.url), LEVEL = 0.5, FADE = 1.6;
let el = null, gain = null, state = 'none', wanted = false, pauseAt = 0;

async function load(ac, out) {
  state = 'loading';
  try {
    const r = await fetch(FILE); if (!r.ok) throw new Error('HTTP ' + r.status);
    el = new Audio(URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mp4' })));   // a blob can always be rewound, whatever the server supports
    el.loop = true; el.preload = 'auto';
    await new Promise((ok, no) => { el.addEventListener('canplay', ok, { once: true }); el.addEventListener('error', () => no(new Error('this browser cannot play it')), { once: true }); el.load(); });
    gain = ac.createGain(); gain.gain.value = 0; ac.createMediaElementSource(el).connect(gain); gain.connect(out);
    state = 'ready';
  } catch (err) { state = 'failed'; console.warn('[music] the song is not available, the composed score plays instead:', err.message); }
}
/** Called every audio tick. Returns true while the song carries the music, so the composed score keeps quiet. */
export function song(ac, out, want, now) {
  if (state === 'none' && want) load(ac, out);
  if (state !== 'ready') return false;
  if (want !== wanted) {
    wanted = want; gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(want ? LEVEL : 0, now, FADE / 3); pauseAt = want ? 0 : now + FADE * 2;
  }
  if (want && el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => { /* waits for the first key or click */ }); }
  if (!want && pauseAt && now > pauseAt) { pauseAt = 0; el.pause(); }          // goes on from the same bar next time
  return want;
}
/** The page was hidden or shown: the element does not stop by itself with the audio context. */
export function hush(hidden) { if (state !== 'ready') return; if (hidden) el.pause(); else if (wanted) { const p = el.play(); if (p && p.catch) p.catch(() => {}); } }
export const songState = () => ({ state, wanted, playing: !!el && !el.paused, at: el ? el.currentTime : 0, length: el ? el.duration : 0, level: gain ? gain.gain.value : 0 });
