// Public arrival points only. Preserve private evidence in the shared review folder.
import {gardenArrival} from './caltechGardenBounds.js';
import {approachLoc,approachYaw} from './beckmanPlan.js';
export const places=[
  {
    buildingId:'caltech-drum',name:'Caltech · Beckman Auditorium',
    loc:approachLoc,yaw:approachYaw,
    floorMapId:'caltech-drum',status:'draft',tier:0
  },
  {
    buildingId:'caltech-dabney-garden',name:'Caltech · Garden of the Associates · East gate',
    loc:gardenArrival,yaw:-Math.PI/2,
    outdoor:true,status:'draft',tier:0
  }
];
