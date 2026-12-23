// =============================================================================
// Aglitica - arms.js
// Which weapon a hero fights with, and what that weapon makes their attacks. The one place that answers it, for game and server.
//
//   weaponTypeOf(heroId)          type of the equipped weapon ('sword', 'bow', 'focus', 'glaive'), or the hero's own type
//   kitOf(heroId, type?)          the hero with the normal chain, charged and falling attack of that type; skill, burst and element stay
//   isRanged(type)                shoots instead of striking
//   knownType(type)               true for a type somebody can fight with; safe with anything a stranger may send
//   addStyle(type, style)         a new weapon type: { normal, charged, plunge, element, text } in the form of data.js
//
// Each hero in data.js brings the attacks of their own weapon type; everybody else who picks up such a weapon fights the same way, in
// their own element. Pure apart from G: no three.js, no DOM (the server loads it).
// =============================================================================
import { G, weaponByUid } from './core.js';
import { HEROES, HERO_IDS, WEAPONS, ELEMENTS } from './data.js';
import { SPEAR } from './spears/rules.js';

const STYLES = new Map(), made = new Map();
export function addStyle(type, style) { STYLES.set(type, style); made.clear(); }
// the charged attacks in words that fit whoever makes them; %e is the hero's element
const TEXT = {
  sword: 'Spins up off the ground and slashes everything around twice.',
  bow: 'Draws fully and looses a piercing arrow of %e (155% ATK) that passes through up to three foes.',
  focus: 'Winds the orrery too far on purpose: a forking cone for 135% ATK as %e.',
  glaive: 'Lowers the glaive and charges 4.5 m, piercing everything in the lane for 130% ATK.',
};
for (const id of HERO_IDS) { const h = HEROES[id]; if (!STYLES.has(h.weaponType)) addStyle(h.weaponType, { normal: h.normal, charged: h.charged, plunge: h.plunge, element: h.element, text: TEXT[h.weaponType] }); }
addStyle('spear', SPEAR);                                    // nobody's own: every hero may carry one (SPEARS.md)

export const knownType = (type) => typeof type === 'string' && STYLES.has(type);
export const weaponTypes = () => [...STYLES.keys()];
// Only weapons with a blade or shaft can turn a blow. Unknown styles opt in explicitly.
export const canParry = (type) => type === 'sword' || type === 'glaive' || type === 'spear';
export const isRanged = (type) => { const s = STYLES.get(type); return !!s && s.normal[0].hits[0].shape.type === 'proj'; };

export function weaponTypeOf(heroId) {
  if (G.world?.shape?.s === 'npc_felele' && heroId === G.player?.heroId) return 'bow';
  const h = G.party && G.party.heroes && G.party.heroes[heroId], w = h && weaponByUid(h.weapon), d = w && WEAPONS[w.id];
  return d && STYLES.has(d.type) ? d.type : (HEROES[heroId] || HEROES.sorrel).weaponType;
}

export function kitOf(heroId, type = weaponTypeOf(heroId)) {
  const hero = HEROES[heroId]; if (!hero) return null;
  if (type === hero.weaponType || !STYLES.has(type)) return hero;
  const key = heroId + ':' + type; let k = made.get(key); if (k) return k;
  const s = STYLES.get(type), el = (e) => (e && e !== 'none' && e === s.element ? hero.element : e);       // the weapon's lent element becomes the hero's
  const act = (a) => ({ ...a, hits: a.hits.map((x) => ({ ...x, element: el(x.element) })) });
  k = Object.create(hero);
  k.normal = s.normal.map(act); k.charged = act(s.charged); k.plunge = s.plunge;
  if (s.text) k.charged.desc = s.text.replace('%e', ELEMENTS[hero.element].name);
  made.set(key, k); return k;
}
