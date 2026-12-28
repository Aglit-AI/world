import {mallCorridor} from './mallCorridor.js';
// Public arrival points only. Preserve private evidence in the shared review folder.
import {directories} from './mallDirectories.js';
import {walk,appleDirectory} from './stanfordWalkMap.js';
import {mallTokyo} from './mallTokyo.js';
import {mallTaipei} from './mallTaipei.js';
import {mallSeoul} from './mallSeoul.js';

// Preserve the same map and travel action whichever Atlas import resolves first.
// Directory arrivals face the mapped door from the public footway. Garden Walk
// instead faces the Apple approach. No indoor route is implied by a directory.
const travel={status:'draft',tier:0,resume:true,view:false,category:'Malls'};
// Keep directory-only destinations in Malls until their public walk exists.
const valley=directories.find(d=>d.id==='valley');
function approach(directory,yaw,buildingId=directory.id){
  return {...travel,buildingId,name:directory.name,loc:directory.approach,yaw,
    floorMapId:directory.id,directory};
}

// Use the public entrance reference and the initial B1 corridor yaw from
// mallWalk. Seoul's station marker is approach-only, with no modeled stairs.
function basement(mall){
  const {spawn:{yaw}}=mallCorridor(mall);
  const {lat,lon}=mall.entrances[0];
  return {...travel,buildingId:mall.id,name:mall.name,loc:[lat,lon],yaw,
    floorMapId:mall.id,mall};
}

export const places=[
  approach(walk,-3.050622,'stanford-shopping'),
  approach(appleDirectory,-1.532027),
  ...(valley?[approach(valley,-.026336769)]:[]),
  basement(mallTokyo),
  basement(mallTaipei),
  basement(mallSeoul)
];
