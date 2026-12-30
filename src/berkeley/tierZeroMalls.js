import {mallCorridor} from './mallCorridor.js';
// Public arrival points only. Preserve private evidence in the shared review folder.
import {directories} from './mallDirectories.js';
import {walk,appleDirectory} from '../worlds/earth/regions/us/stanford/stanfordWalkMap.js';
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

// Each named destination opens its own pin on the shared floor map.
// Keep ambiguous duplicate names in the directory until disambiguated.
// The north sidewalk remains the travel target for both levels.
function valleyPlaces(site){
  const arrival=approach(site,-.026336769);
  const levels=new Map(site.levels),counts=new Map();
  const slug=name=>name.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  for(const [,name] of site.shops){
    const id=slug(name);
    counts.set(id,(counts.get(id)||0)+1);
  }
  const rows=[arrival];
  for(const shop of site.shops){
    const [level,name]=shop,id=slug(name);
    if(!id||counts.get(id)!==1||!levels.has(level))continue;
    rows.push({...arrival,buildingId:site.id+'-'+id,name:site.name+' · '+name,
      directory:{...site,selectedShop:shop}});
  }
  return rows;
}

import {spectrum} from './visits/q6074378_2833_6564.js';

export const places=[
  {...approach(spectrum,spectrum.yaw),searchTerms:spectrum.aliases.join(' ')},
  {...approach(walk,-3.050622,'stanford-shopping'),searchTerms:"Brad Howe Qualia Semillas"},
  {...approach(appleDirectory,-1.532027),searchTerms:"Bohlin Cywinski Jackson roof techo vidrio"},
  ...(valley?valleyPlaces(valley):[]),
  {...basement(mallTokyo),searchTerms:"Yaechika 1965 八重洲地下街"},
  {...basement(mallTaipei),searchTerms:"Zhonghua Market 中華商場 2000"},
  {...basement(mallSeoul),searchTerms:"Express Bus Terminal 2012 고투몰"}
];
