import {premium,isPremium} from './catalog.js';
import { CHOICES } from './look.js';

// Keep the original journey and network IDs, even when a species is renamed.
const defaults = {
  cat_horse: ['#ffda75','#b77951'],
  winged_buffalo: ['#cc8253','#8e493b'],
  dolphin_cat: ['#65ced4','#4789bd'],
  galactic_bear: ['#bd6839','#0cb6b4'],
};
export const dressable = id => Object.hasOwn(defaults,id)||isPremium(id);
export function outfit(id, raw) {
  if (!dressable(id)) return;
  const [body, trim] = isPremium(id)?premium[id].colors:defaults[id];
  const colour = (key, fallback) => typeof raw?.[key] === 'string' && /^#[a-f0-9]{6}$/i.test(raw[key]) ? raw[key] : fallback;
  const gear = key => CHOICES[key].find(c=>c.id===raw?.[key])?.id || 'none';
  const result = {body:colour('body',body), trim:colour('trim',trim), hat:gear('hat'), neck:gear('neck')};
  if (id === 'galactic_bear') Object.assign(result, {
    hull:colour('hull','#fff1d2'), fins:colour('fins','#de6545'), bands:colour('bands','#218c94'),
  });
  return result;
}
