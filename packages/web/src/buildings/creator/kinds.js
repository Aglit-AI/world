// =============================================================================
// World — creator/kinds.js
// Every kind of creature a player can bring to the own world, with what it costs to draw. Pure data: no three.js, no DOM, no G.
// Foes and their names come from data.js; the numbers were counted from the built figures (CREATOR.md 2.4).
// =============================================================================
import { ENEMIES } from '../../worlds/dwamptopia/content/data.js';

const DRAWS = { gloomkin: 14, shellback: 15, wisp: 20, puffcap: 10, rimefang: 19, lurker: 10, glasswright: 15 };
const TRIS = { gloomkin: 3000, shellback: 4000, wisp: 2300, puffcap: 2500, rimefang: 4100, lurker: 6800, glasswright: 5200 };
const GROUP = { gloomkin: 'Gloomkin', shellback: 'Shellbacks', wisp: 'Wisps', puffcap: 'Puffcaps', rimefang: 'Stalkers', lurker: 'Lurkers', glasswright: 'Glasswrights' };
const EL = { ember: 'fire hot red', tide: 'water sea blue', volt: 'lightning storm yellow', rime: 'ice snow cold white', bloom: 'plant spore green', lumen: 'light gold' };
const MORE = { gloomkin: 'goblin mask', shellback: 'turtle shell', wisp: 'ghost light flying', puffcap: 'mushroom', rimefang: 'wolf cat beast', lurker: 'frog swamp fish', glasswright: 'statue giant golem glass' };

/** { id, name, group, words, draws, tris, r, h, element, spar (may fight), solo (one at a time) } */
export const KINDS = [
  { id: 'slime', name: 'Sky Slime', group: 'Friends', words: 'slime jelly blue sky pink pet friend blob', draws: 6, tris: 5200, r: 0.55, h: 0.9, hover: 0, element: null, spar: false, solo: false },
  ...Object.values(ENEMIES).map((e) => ({ id: e.id, name: e.name, group: GROUP[e.tag] || 'Foes', words: ['foe monster creature', e.tag, e.ai, EL[e.element] || '', MORE[e.tag] || ''].join(' '), draws: DRAWS[e.tag] || 16, tris: TRIS[e.tag] || 4000, r: e.radius || 0.6, h: (e.height || 1.4) + (e.hover || 0), hover: e.hover || 0, element: e.element || null, spar: true, solo: false })),
  { id: 'veyrhowl', name: 'Veyrhowl', group: 'Giant', words: 'wolf beast giant big monster foe howl', draws: 39, tris: 129000, r: 2.4, h: 4.6, hover: 0, element: null, spar: true, solo: true },
];
const byId = new Map(KINDS.map((k) => [k.id, k]));
export const kindOf = (id) => (typeof id === 'string' ? byId.get(id) || null : null);
/** More than one of a name: "3 Puffcap Poppers", "2 Fenwisps". */
export const plural = (name, n) => (n === 1 ? '1 ' + name : n + ' ' + name + (/s$/.test(name) ? '' : 's'));
