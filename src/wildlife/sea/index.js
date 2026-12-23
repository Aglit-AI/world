// Aglitica: wild animals of shore, river and open sea. A kind brings everything it needs, in the fields of ../kinds.js and ../wild/index.js
// (fight, model, move, flee.way; what it leaves is in leaves.js), and a few only the water needs:
//   where         words for the journal: where it lives; view: how much further away it can be seen
//   anchors()     places to found a herd; spot(x, z, home) whether it may be there (places.js); range: metres a herd spreads
//   wet           it stays where the water is at least this deep
//   call(g, f, len, { osc, hiss })   a voice of its own (../voice.js)
//   pet           how big it is beside you, for those too big to come along (default: size)
//   mimic         it imitates others (guise.js); guises, guiseAt: the names of its disguise parts in model(), and where they sit on it
// Added at the end of KINDS in this order: a new batch goes last, because an animal's number follows from its place.
import { SHORE } from './shore.js';
import { RIVER } from './river.js';
import { SEAFOLK } from './open.js';
import { ODD } from './fisheph.js';

export const SEA = [...SHORE, ...RIVER, ...SEAFOLK, ...ODD];
