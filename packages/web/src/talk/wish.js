// Keep the wardrobe's validated local parser as the fallback.
import { generate } from './device.js';
import { PALETTE } from '../buildings/creator/objects.js';
import { G, on } from '../core.js';
import { cleanLook } from '../characters/wardrobe/look.js';
import { needsCare } from './care.js';
import { show } from './careview.js';

const WAIT = 8000;                 // as long as the wardrobe waits (panel.js, THINK): ignore results after the fallback takes over
let set = false;
async function read(text, { hero }) {
  const prompt = 'Return only JSON for the requested clothing colors. Use only keys hair, eyes, main, trim, legs, shoes, accent, scarf. Values must be from: ' +
    Object.keys(PALETTE).join(', ') + '. Request: ' + text;
  const look = cleanLook(hero, JSON.parse(await generate(prompt, AbortSignal.timeout(WAIT))));
  return Object.keys(look).length ? { look, ask: null } : null;
}
export function init(live, check) { on('wardrobe:opened', () => check(true)); offer(live); }
/** The wardrobe loads on its own; it gets its reader as soon as it is there. */
export function offer(live) {
  const w = G.sys.wardrobe; if (set || !w || typeof w.setReader !== 'function') return;
  set = true; w.setReader((text, at) => (needsCare(text) ? (show(), null) : live() ? read(text, at).catch(() => null) : null));
}
