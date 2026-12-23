// Aglitica: wild animals of forest, highland, badlands and snow. Each file holds one batch; a kind brings everything it needs with it:
// the fields of ../kinds.js, and fight (../rules.js), model(q) (its shape, from ../forms.js), move (how it goes and gets away), rare (a second,
// rarer drop). Added at the end of KINDS, in this order: a new batch always goes last, because an animal's number follows from its place.
import { FIRST } from './first.js';
import { SECOND } from './second.js';
import { THIRD } from './third.js';

export const WILD = [...FIRST, ...SECOND, ...THIRD];
