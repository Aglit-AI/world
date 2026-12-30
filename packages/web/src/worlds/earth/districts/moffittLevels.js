// Assemble the building components defined in moffitt.js.
import {installLifts} from './libraryLifts.js';
import {G} from '../../../core.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {buildMoffittLower} from './moffittLower.js';
import * as sheets from './moffittPlans.js';
import {moffittInterior} from './moffitt.js';
export const moffittLevels=moffittInterior(sheets,buildMoffittLower,installLifts,buildCirculation,G);
