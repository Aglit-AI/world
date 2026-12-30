// Compatibility entry. Building source lives in moffitt.js.
import {lowerPlans} from './moffittLower.js';
import {moffittMap} from './moffitt.js';
export const {rise,entry,portal,flights,northEdge,westEdge,upperPlans,offset,seam,eastWall,terraceZ,terraceDoor,liftXs,liftZ,floorEdges,completePlan,moffittPlans}=moffittMap(lowerPlans);
