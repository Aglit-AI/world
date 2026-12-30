// Assemble the building components defined in moffitt.js.
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {moffittBase} from './moffitt.js';
export const {lowerPlans,buildMoffittLower}=moffittBase(buildCirculation);
