// OpenFreeMap 4771/6205, OSM contributors. Tier 3 inferred brickwork.
// The east elevation steps back between two short returns above the door.
import {preserved} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

const outline='91,840;93,838;98,838;99,841;120,844;117,867;112,867;107,893;112,894;111,903;93,900;93,903;82,901;88,873;87,868;89,865;87,863';
const id='fairmount-brick-39956701-75167927';
function reserved(h){
  return preserved(h)||h.detailTier<3||h.coverageTier<3||h.authored||h.handmade||
    h.claimed||h.owner||h.reserved||h.edited||h.hidden||h.model||h.profile||
    h.campusArt||h.reviewedShell||h.plan||h.draw||h.lift||h.part||h.tiered||
    h.measured||h.name||h.named||h.heritage||h.landmark||h.anchor||h.entryId||
    h.mappedEntry||h.styleInfo?.spec||h.roofEvidence||h.roofPhoto||h.roofHeight||
    (h.shape&&h.shape!=='flat')||h.height!==15;
}

export function apply(data,frame,i,j){
  if(i!==4771||j!==6205)return;
  let owner,shell;
  for(const cell of data.cells.values()){
    if(cell.sites?.some(s=>s.id===id))return;
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==17||Math.abs(h.size-339.24)>1)continue;
      const signature=h.rim[0].map(([x,z])=>[
        Math.round((frame.ox-i+x/frame.span)*4096),
        Math.round((frame.oz-j+z/frame.span)*4096)
      ]).join(';');
      if(signature!==outline)continue;
      if(shell||reserved(h))return;
      owner=cell;
      shell=h;
    }
  }
  if(!owner?.sites)return;
  owner.sites.push({id,kind:'monument',x:shell.x,z:shell.z,draw(site,ground,{box},store,offset){
    if(!owner.houses.includes(shell)||reserved(shell))return;
    let grade=ground(shell.x,shell.z);
    for(const [x,z] of shell.supportPoints||[]){
      const y=ground(x,z);
      if(Number.isFinite(y))grade=Math.max(grade,y);
    }
    const roof=grade+shell.height;
    if(!Number.isFinite(roof))return;
    const ring=shell.rim[0];
    // Follow each jog independently. Raised shoulders flank the recessed bay.
    for(let edge=4;edge<=9;edge++){
      const [x,z]=ring[edge],[a,b]=ring[edge+1];
      const len=Math.hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len;
      const yaw=Math.atan2(-dz,dx);
      function course(start,end,top){
        const w=end-start,u=(start+end)/2;
        const X=x+dx*u-dz*.15,Z=z+dz*u+dx*.15;
        box(X,roof+top/2,Z,w,top,.32,yaw,'#904e40');
        box(X,roof+top+.045,Z,w,.09,.39,yaw,'#593836');
        box(X,roof+top+.15,Z,w,.12,.46,yaw,'#c0ac93');
        if(store)store.add(solid(X+offset.x,Z+offset.z,w/2,.23,yaw,
          roof+offset.y,roof+offset.y+top+.21,'wall'));
      }
      if(edge===6||edge===9){
        const shoulder=edge===6?1.55:1.1;
        course(0,shoulder,1.12);
        course(shoulder,shoulder+.78,.88);
        course(shoulder+.78,len-shoulder-.78,.64);
        course(len-shoulder-.78,len-shoulder,.88);
        course(len-shoulder,len,1.12);
      }else course(0,len,edge===4?.88:1.12);
    }
  }});
}
