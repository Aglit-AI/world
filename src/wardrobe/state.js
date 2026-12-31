// =============================================================================
// World — wardrobe/state.js
// Which look each hero wears and which looks are owned. Kept in the journey itself: G.party.heroes[id].look = the look worn,
// .looks = looks paid for. Keeps every body on screen dressed: the player's own heroes and the other players'.
// =============================================================================
import { G, on, emit } from '../core.js';
import { HERO_IDS } from '../worlds/dwamptopia/content/data.js';
import { getSkin, whenSkinned } from '../anime/vrmhero.js';
import { cleanLook, lookKey, features } from './look.js';
import { wearLook, unwear } from './paint.js';
import * as share from './share.js';

const OLD = 'lumenreach.wardrobe.v1', MOST = 12;            // OLD: where looks were kept before, one place for every journey
const rec = (h) => G.party && G.party.heroes && G.party.heroes[h];
const trying = {};                                          // hero -> a look shown in the wardrobe and not kept (yet)
export const lookOf = (h) => { const r = rec(h); return r && r.look ? cleanLook(h, r.look) : {}; };
export const looksOf = (h) => { const r = rec(h); return (r && Array.isArray(r.looks) ? r.looks : []).map((l) => cleanLook(h, l)).filter((l) => lookKey(l)); };
export const owns = (h, look) => { const k = lookKey(look); return !k || looksOf(h).some((l) => lookKey(l) === k); };
export function keepLook(h, look, { full = false } = {}) {
  const r = rec(h); if (!r) return false; look = cleanLook(h, full ? look : { ...features(r.look), ...look });
  if (!owns(h, look)) r.looks = [look, ...looksOf(h)].slice(0, MOST);
  if (lookKey(look)) r.look = look; else delete r.look;
  delete trying[h]; tick(); emit('wardrobe:kept', { hero: h, look: { ...look } }); emit('save:request', {}); return true;
}
export function tryOn(h, look) { if (look) trying[h] = cleanLook(h, G.mode==='title' ? look : { ...features(rec(h)?.look), ...look }); else delete trying[h]; const sk = getSkin(h); return !!sk && wearLook(sk, trying[h] || lookOf(h)); }

function moveOld() {
  let s = null; try { s = JSON.parse(localStorage.getItem(OLD) || 'null'); } catch (err) { return; }
  if (!s || typeof s !== 'object' || s.moved || !s.looks) return;
  for (const h of HERO_IDS) { const r = rec(h), l = cleanLook(h, s.looks[h]); if (r && !r.look && lookKey(l)) { r.look = l; r.looks = [l, ...looksOf(h)].slice(0, MOST); } }
  try { localStorage.setItem(OLD, JSON.stringify({ ...s, moved: true })); } catch (err) { /* looks stay in the journey anyway */ }
}

const friends = new Map();                                  // a friend's skin -> the friend
let faults = 0;
export function tick() {
  if (!G.party || !G.party.heroes) return;
  try {
    const out = {};
    for (const h of HERO_IDS) {
      const look = lookOf(h), sk = getSkin(h); if (lookKey(look)) out[h] = look;
      if (sk) wearLook(sk, trying[h] || look);
    }
    share.put('l', out);
    const net = G.sys.net, live = net && net.live && net.heroes;
    for (const [sk, f] of friends) if (!live || f.removed || net.heroes.get(f.slot) !== f) { unwear(sk); friends.delete(sk); }
    if (live) for (const f of net.heroes.all()) {
      const h = f.shown, sk = h && h.skin; if (!sk || !sk.copy) continue;
      const look = cleanLook(h.heroId, share.of(f).l[h.heroId]); if (lookKey(look) || friends.has(sk)) friends.set(sk, f); wearLook(sk, look, { small: true });
    }
  } catch (err) { if (faults++ < 3) console.error('[wardrobe] a look could not be shown:', err); }
}
for (const h of HERO_IDS) whenSkinned(h).then(() => setTimeout(tick, 0));
on('game:start', () => { for (const h in trying) delete trying[h]; moveOld(); tick(); });
setInterval(tick, 200);
