// Lima, pale block east of the Rodríguez bust. Tier 3 inferred concrete
// parapet on the existing deck. OpenFreeMap / OSM 14/4686/8744.
import {preserved} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

function unavailable(h){
  return preserved(h)||h.coverageTier<3||h.detailTier<3||h.name||h.named||
    h.authored||h.handmade||h.claimed||h.owner||h.reserved||h.edited||
    h.hidden||h.profile||h.anchor||h.entryId||h.mappedEntry||h.landmark||
    h.model||h.campusArt||h.reviewedShell||h.plan||h.draw||h.lift||h.part||
    h.tiered||h.stepped||h.measured||h.surveyHeight||h.styleInfo?.spec||
    h.heritage||h.metadata?.historic||h.metadata?.wikidata||h.metadata?.roofMaterial||
    h.metadata?.roofShape||h.roofHeight||h.roofEvidence||h.roofPhoto||h.tile||
    h.parapet||h.fittings?.length||h.pitchedRoof||h.shape&&h.shape!=='flat'||
    !h.unknown||h.estimate!==4||Math.min(Math.abs(h.height-13.65),Math.abs(h.height-13.85))>.01;
}

export function apply(data,frame,i,j){
  if(i!==4686||j!==8744)return;
  const id='lima-deck-12058589-77035226';
  const outline='134,3637;207,3632;210,3682;162,3685;163,3700;138,3701';
  const [cx,cz]=frame.position(-12.058589,-77.035226);
  let owner,shell;
  for(const cell of data.cells.values()){
    if(cell.sites?.some(s=>s.id===id))return;
    for(const h of cell.houses){
      if(Math.hypot(h.x-cx,h.z-cz)>.15)continue;
      if(shell||unavailable(h)||h.rim?.length!==1||h.rim[0].length!==6||
         Math.abs(h.size-1369.2)>2)return;
      const points=h.rim[0].map(([x,z])=>[
        Math.round((frame.ox-i+x/frame.span)*4096),
        Math.round((frame.oz-j+z/frame.span)*4096)
      ].join(','));
      const start=points.indexOf('134,3637');
      if(start<0||points.slice(start).concat(points.slice(0,start)).join(';')!==outline)return;
      owner=cell;
      shell=h;
    }
  }
  if(!owner?.sites)return;
  owner.sites.push({id,kind:'monument',x:shell.x,z:shell.z,draw(site,ground,{box},store,offset){
    if(!owner.houses.includes(shell)||unavailable(shell))return;
    let grade=ground(shell.x,shell.z);
    for(const [x,z] of shell.supportPoints||[]){
      const level=ground(x,z);
      if(Number.isFinite(level))grade=Math.max(grade,level);
    }
    const roof=grade+shell.height;
    if(!Number.isFinite(roof))return;
    // Intersect adjacent inward offsets at the corners, including the
    // reentrant corner on the south return. Keep the coping on the deck.
    const ring=shell.rim[0];
    const normals=ring.map(([x,z],k)=>{
      const [a,b]=ring[(k+1)%6],l=Math.hypot(a-x,b-z);
      return [(z-b)/l,(a-x)/l];
    });
    const inset=ring.map(([x,z],k)=>{
      const [a,b]=normals[(k+5)%6],[c,d]=normals[k],t=.24/(1+a*c+b*d);
      return [x+(a+c)*t,z+(b+d)*t];
    });
    for(let k=0;k<6;k++){
      const [a,b]=inset[k],[c,d]=inset[(k+1)%6];
      const x=(a+c)/2,z=(b+d)/2,yaw=Math.atan2(b-d,c-a),length=Math.hypot(c-a,d-b);
      box(x,roof+.15,z,length+.21,.32,.22,yaw,'#c6bfb0');
      box(x,roof+.335,z,length+.19,.05,.20,yaw,'#625951');
      box(x,roof+.405,z,length+.32,.09,.34,yaw,'#e3dace');
      if(store&&offset)store.add(solid(x+offset.x,z+offset.z,(length+.32)/2,.17,yaw,
        roof+offset.y,roof+offset.y+.45,'wall'));
    }
  }});
}
