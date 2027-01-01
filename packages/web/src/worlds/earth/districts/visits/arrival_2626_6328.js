// 5885 Hollis, EmeryStation East. Emeryville Public Art 2024 record 165
// locates the water wall. OSM contributors / OpenFreeMap 20261227,
// 14/2626/6328 gives the raised wing, not a ground-level storefront.
// T3 edge profiles inferred. Leave the 10 m breezeway, existing opening
// system and adjoining wings intact. Never extrude the hidden 22 m outline.
import {preserved} from '../handmade.js';

const id='hollis-aquatic-circus-span';
const footprint=[[1831,3988],[1881,3976],[1906,4073],[1857,4086]];

export function apply(data,frame,key,i,j){
  if(i!==2626||j!==6328)return;
  const unit=frame.span/4096;
  const ring=footprint.map(([u,v])=>[
    (i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit
  ]);
  function eligible(h){
    if(h.height!==19||h.lift!==10||h.rim?.length!==1||h.rim[0].length!==4||
       preserved(h)||h.detailTier<3||h.coverageTier<3||h.owner||h.claimed||
       h.reserved||h.authored||h.handmade||h.edited||h.model||h.reviewedShell||
       h.part||h.hidden||h.tiered||h.plan||h.draw||h.pitched||h.roofEvidence||
       h.roofPhoto||h.styleInfo?.spec||h.profile||h.fittings?.length)return false;
    return ring.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(x-u,z-v)<.001));
  }
  let cell,wing;
  for(const block of data.cells.values()){
    if(block.sites.some(s=>s.id===id))return;
    for(const h of block.houses){
      if(!eligible(h))continue;
      if(wing)return;
      wing=h;
      cell=block;
    }
  }
  if(!wing)return;
  cell.sites.push({id,type:id,kind:'monument',x:wing.x,z:wing.z,
    draw(site,ground,{box}){
      if(!cell.houses.includes(wing)||!eligible(wing))return;
      const y=ground(wing.x,wing.z);
      if(!Number.isFinite(y))return;
      // Hollis elevation only. Follow the actual skew, with narrow returns
      // into the roof and soffit. No opaque overlay across the window field.
      const [, [x,z],[u,v]]=ring;
      const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length;
      function strip(a,h,out,w,rise,depth,color){
        box(x+c*a+s*out,y+h,z+s*a-c*out,w,rise,depth,-Math.atan2(s,c),color);
      }
      const top=wing.height,base=wing.lift,mid=length/2;
      strip(mid,top-.12,.045,length,.24,.15,'#455b69');
      strip(mid,top+.025,-.08,length,.065,.52,'#b4c3c9');
      strip(mid,top-.035,.17,length,.09,.045,'#82969f');
      strip(mid,base+.16,.04,length,.31,.13,'#536e80');
      strip(mid,base+.035,-.24,length,.065,.76,'#9bafb6');
      strip(mid,base+.29,.11,length,.045,.055,'#293d49');
    }
  });
}
