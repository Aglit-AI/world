// Compatibility entry. Building source lives in moffitt.js.
import {buildCirculation} from '../submaps/buildCirculation.js';
import {moffittBase} from './moffitt.js';
export const {lowerPlans,buildMoffittLower}=moffittBase(buildCirculation);
