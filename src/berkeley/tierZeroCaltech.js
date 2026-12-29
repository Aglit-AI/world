// Public arrival points only. Preserve private evidence in the shared review folder.
import {gardenArrival} from './caltechGardenBounds.js';
import {approachLoc,approachYaw} from './beckmanPlan.js';
export const places=[
  {buildingId:'jpl186',searchTerms:"Mariner 4 Mars Marte hand drawn dibujo",name:'JPL · Jet Propulsion Laboratory',loc:[34.19894511,-118.17534506],
    yaw:Math.PI/2,floorMapId:'jpl186',status:'draft',tier:0},
  {
    buildingId:'caltech-drum',searchTerms:"Edward Durell Stone atom lamps átomos lámparas",name:'Caltech · Beckman Auditorium',
    loc:approachLoc,yaw:approachYaw,
    floorMapId:'caltech-drum',status:'draft',tier:0
  },
  {
    buildingId:'caltech-dabney-garden',searchTerms:"Tenjin Ten Jin bronze bronce Dabney",name:'Caltech · Garden of the Associates · East gate',
    loc:gardenArrival,yaw:-Math.PI/2,
    outdoor:true,status:'draft',tier:0
  }
];
