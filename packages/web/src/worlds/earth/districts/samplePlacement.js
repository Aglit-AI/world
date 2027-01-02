import {preserved} from './handmade.js';

// Keep the whole footprint, including open courtyards, and its approach clear.
function nearRing(ring,x,z,pad){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[u,v]=ring[i],dx=u-a,dz=v-b;
    if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)inside=!inside;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    if((x-a-t*dx)**2+(z-b-t*dz)**2<=pad*pad)return true;
  }
  return inside;
}

export function clearSampleSite(roads,reviewed,x,z,y){
  if(!roads.clearSite(x,z,2)||roads.plazaAt(x,z,y))return false;
  if(reviewed.mapFootprints.some(h=>nearRing(h.rim[0],x,z,4)))return false;
  for(const layer of roads.mountedOutlines(x,z,4)){
    for(const h of layer.houses){
      if((preserved(h)||h.campusArt||h.authored)&&nearRing(h.rim[0],x,z,4))return false;
    }
  }
  for(const part of roads.mapParts(x,z,48)){
    for(const site of part.sites||[]){
      if(!preserved(site)&&!site.authored)continue;
      if(site.ring?.length&&Array.isArray(site.ring[0])&&nearRing(site.ring,x,z,4))return false;
      if(Math.hypot(x-site.x,z-site.z)<=4+(site.radius||0))return false;
    }
  }
  return true;
}
