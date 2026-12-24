// =============================================================================
// Aglit World — net/figure.js
// Bodies for the other players. Each hero's file is read once (by the game itself, for the playable hero); every further figure is a
// copy of that body that shares its geometry, materials and textures and is moved by the same animation code.
// =============================================================================
import { HEROES } from '../data.js';
import { buildHumanoid, loadHero, dressHero } from '../player.js';
import { whenSkinned, wear, bodyOf } from '../anime/vrmhero.js';
import { copySkin } from '../anime/line/copy.js';
import { drop } from '../anime/line/line.js';
import { giveStand, releaseStand } from '../anime/line/stand.js';

const warned = {};
/** A figure of `heroId` for another player: usable at once (the simple built figure), the real body follows when it has loaded. */
export function makeFigure(heroId, onReady) {
  const def = HEROES[heroId], h = buildHumanoid(def.model);
  h.gone = false;
  giveStand(h, bodyOf(heroId));                                  // until the hero's own body has loaded
  loadHero(heroId).peerRequested = true;
  whenSkinned(heroId).then((src) => {
    if (h.gone) return;
    try { const sk = copySkin(src, h); wear(h, sk); } catch (err) {
      if (!warned[heroId]) { warned[heroId] = true; console.warn('[net] ' + heroId + ' is loaded again instead of copied:', err); }
      dressHero(heroId, h);
    }
    if (onReady) onReady(h);
  });
  return h;
}
/** Let go of a figure. Only what belongs to the copy is freed; shared geometry and materials stay with the game. */
export function dropFigure(h) {
  h.gone = true; drop(h); releaseStand(h); h.releaseAppearance?.();
  if (h.root.parent) h.root.parent.remove(h.root);
  if (h.skin && h.skin.dispose) h.skin.dispose();
}
