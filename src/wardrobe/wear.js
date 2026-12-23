// =============================================================================
// Aglitica — wardrobe/wear.js (team Start / Wardrobe)
// Puts each hero's kept look (wardrobe/panel.js) on their body whenever that body is loaded, so a look bought from Lucas
// is still worn after a reload, a hero switch or a new journey on the same save. Heroes without a kept look are untouched.
// =============================================================================
import { registerCostume, whenSkinned } from '../anime/vrmhero.js';
import { lookOf } from './panel.js';
import { paint } from './paint.js';

/** Runs for every loaded body; the look goes on once that body is the hero's shown one (after Looks has dressed it). */
function wear(sk) {
  const id = sk && sk.id; if (!id || sk.copy) return;
  let look = null; try { look = lookOf(id); } catch (err) { return; }      // panel.js not evaluated yet: nothing kept to wear
  if (!look) return;
  // Not awaited: the body becomes the shown one only after every costume step has finished.
  whenSkinned(id).then((shown) => { if (shown === sk && lookOf(id)) paint(id, lookOf(id)); });
}
registerCostume(wear);
