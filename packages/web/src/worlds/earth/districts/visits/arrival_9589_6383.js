// Kaleiçi, Antalya. Tier 3 inference for anonymous low-rise stock only.
// Street and roof references: Wikimedia Commons, 2023-01-17 Old Town,
// Antalya 10, 11 and 15. Wall finishes and tile shades are not parcel surveys.
import {preserved} from '../handmade.js';

const arrivals=[
  [36.8812261,30.7039815], [36.8854361,30.7089221],
  [36.88730325,30.705646], [36.88678619,30.70320243]
];
const lime=['#efe6d6','#f3ead8','#e8d7bc','#e9dfcf','#f4e8d5'];
const masonry=['#c7af91','#cbb89c','#d3bea1','#bda88c'];
const clay=['#af6043','#b76748','#a8553e','#bd7553','#a75a42'];

function eligible(b){
  if(b.source!=='Overture'||!b.id||b.rim?.length!==1||preserved(b)||
     b.authored||b.edited||b.model||b.profile||b.name||b.metadata||b.part||
     b.lift||b.tiered||b.campusArt||b.heritage||b.east||b.styleInfo||b.draw||
     b.residence||b.entryId||b.interior||b.plan||b.tenants?.length||b.fittings?.length||
     b.colour||b.tile||b.glass||b.shape||b.roofHeight||b.roofPhoto||b.roofEvidence||
     b.nearTile||b.nearCoat||b.pitchedRoof||b.roofWarm||b.pitched===false||
     (b.detailTier??4)!==4||(b.coverageTier??4)!==4)return false;
  return b.size>=32&&b.size<=320&&b.height>=3&&b.height<=12&&b.rim[0].length>=4;
}

export function apply(data,frame,key,i,j){
  if(i!==9589||j!==6383)return;
  const centers=arrivals.map(([lat,lon])=>frame.position(lat,lon));
  const left=(i-frame.ox)*frame.span,top=(j-frame.oz)*frame.span;
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!eligible(b))continue;
    const u=(b.x-left)/frame.span,v=(b.z-top)/frame.span;
    if(!(u>=0&&u<1&&v>=0&&v<1))continue;
    // Stay on the old-town side of the northern boulevard and eastern wall.
    // Leave the monuments and their immediate forecourts alone.
    if(v<.56||u>.616||u>.48+(v-.56)*1.36&&v<.66)continue;
    const distance=Math.min(...centers.map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
    if(distance>230||distance<22)continue;
    let seed=0;
    for(const c of b.id)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
    const finish=b.height<5.5&&seed%3===0?masonry:lime;
    b.colour=finish[seed%finish.length];
    b.tile=clay[(seed>>>8)%clay.length];
    // Use the renderer's existing pitched roof for simple, compact plans.
    // Irregular parcels keep their own roof geometry.
    const ring=b.rim[0];
    if(ring.length===4){
      const lengths=ring.map(([x,z],k)=>{
        const [a,c]=ring[(k+1)%4];
        return Math.hypot(a-x,c-z);
      });
      const width=Math.min(...lengths),length=Math.max(...lengths);
      if(width>=4&&length<3*width&&b.size>.84*width*length)b.shape='gabled';
    }
    b.detailTier=3;
  }
}
