import {worldWalks} from './worldLandmarkWalks.js';
import {districtWalks} from './districtSights.js';
import {sightWalks} from './popularLandmarks.js';
import {routes} from './artNeighborhoods.js';

// Existing Popular art stops, outdoor scope only. The authored subject
// remains separate from the standing point and the map's camera pitch.
const artworks=routes.map(([artId,name,loc,look,pitch,artPlace])=>({
  buildingId:artId,artId,name,loc,look,artPlace,category:'Art',searchTerms:artPlace,
  yaw:Math.atan2((look[1]-loc[1])*Math.cos(loc[0]*Math.PI/180),loc[0]-look[0]),
  view:{pitch,art:look},resume:true,outdoor:true,tier:0,status:'draft'
}));

export const places=artworks.concat(sightWalks,districtWalks,worldWalks);
