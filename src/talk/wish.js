// The wardrobe's stronger reader (wardrobe/panel.js, setReader): the wish goes to the same service as the talks, and what comes back is
// only fields and colours the wardrobe knows, checked by cleanLook. Anything else, and every failure, is null: then words.js reads the wish.
import { G, on } from '../core.js';
import { cleanLook } from '../wardrobe/look.js';
import { needsCare } from './care.js';
import { show } from './careview.js';

const WAIT = 8000;                 // as long as the wardrobe waits (panel.js, THINK): a later answer would only hold up other players
let set = false;
async function read(text, { hero }) {
  const r = await fetch('/voice/look', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hero, text }), signal: AbortSignal.timeout(WAIT) });
  if (!r.ok) return null;
  const look = cleanLook(hero, (await r.json()).look);
  return Object.keys(look).length ? { look, ask: null } : null;
}
/** live(): are there live replies right now. check(): ask the server again, and wake the model. */
export function init(live, check) { on('wardrobe:opened', () => check(true)); offer(live); }
/** The wardrobe loads on its own; it gets its reader as soon as it is there. */
export function offer(live) {
  const w = G.sys.wardrobe; if (set || !w || typeof w.setReader !== 'function') return;
  set = true; w.setReader((text, at) => (needsCare(text) ? (show(), null) : live() ? read(text, at).catch(() => null) : null));
}
