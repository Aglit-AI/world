// =============================================================================
// World — net/figure.js
// Bodies for the other players. Each hero's file is read once (by the game itself, for the playable hero); every further figure is a
// copy of that body that shares its geometry, materials and textures and is moved by the same animation code.
// =============================================================================
import { HEROES } from '../worlds/dwamptopia/content/data.js';
import { buildHumanoid, loadHero, dressHero } from '../characters/player.js';
import { exception } from '../session.js';
import { whenSkinned, wear, takeOff, bodyOf } from '../characters/vrmhero.js';
import { copySkin } from '../characters/line/copy.js';
import { drop } from '../characters/line/line.js';
import { giveStand, releaseStand } from '../characters/line/stand.js';

const warned = {};
// One waiter per hero, even if the download never finishes. A departed
// player must not stay reachable through that promise. Spread copies over
// frames when a crowd is waiting on the same file.
const waiting = new Map(), ready = new Map();
let copying = false;
function schedule() {
  if (copying || !ready.size) return;
  copying = true;
  requestAnimationFrame(() => {
    copying = false;
    const h = ready.keys().next().value;
    if (!h) return;
    const upgrade = ready.get(h);
    ready.delete(h);
    try { upgrade(); }
    catch (err) { exception(err, 'peer'); console.warn('[net] Player appearance unavailable', err); }
    schedule();
  });
}
function requestCopy(heroId, h, upgrade) {
  const source = loadHero(heroId);
  let jobs = waiting.get(heroId);
  if (!jobs) {
    jobs = new Map();
    waiting.set(heroId, jobs);
    whenSkinned(heroId).then((skin) => {
      waiting.delete(heroId);
      source.peerRequested = false;
      for (const [target, apply] of jobs) ready.set(target, () => apply(skin));
      jobs.clear();
      schedule();
    });
  }
  source.peerRequested = true;
  jobs.set(h, upgrade);
  h.cancelCopy = () => {
    if (jobs.delete(h) && !jobs.size) source.peerRequested = false;
    ready.delete(h);
  };
}
/** A figure of `heroId` for another player: usable at once (the simple built figure), the real body follows when it has loaded. */
export function makeFigure(heroId, onReady) {
  const def = HEROES[heroId], h = buildHumanoid(def.model);
  h.gone = false;
  giveStand(h, bodyOf(heroId));                                  // until the hero's own body has loaded
  requestCopy(heroId, h, (src) => {
    h.cancelCopy = null;
    if (h.gone) return;
    let sk;
    try { sk = copySkin(src, h); wear(h, sk); } catch (err) {
      if (sk && h.skin === sk) takeOff(h, sk);
      else sk?.dispose?.();
      if (!warned[heroId]) { warned[heroId] = true; console.warn('[net] ' + heroId + ' is loaded again instead of copied:', err); }
      dressHero(heroId, h);
    }
    if (onReady) onReady(h);
  });
  return h;
}
/** Let go of a figure. Only what belongs to the copy is freed; shared geometry and materials stay with the game. */
export function dropFigure(h) {
  if (h.gone) return;
  h.gone = true; h.cancelCopy?.(); h.cancelCopy = null;
  drop(h); releaseStand(h); h.releaseAppearance?.();
  if (h.root.parent) h.root.parent.remove(h.root);
  if (h.skin && h.skin.dispose) h.skin.dispose();
}
