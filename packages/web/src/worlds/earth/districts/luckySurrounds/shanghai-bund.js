// OpenFreeMap 14/13720/6694, OSM contributors. Tier 3 inferred masonry.
import {preserved} from '../handmade.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';

const outline='3887,766;3912,760;3925,800;3923,803;3925,809;3924,810;3922,812;3912,815;3912,819;3901,822;3895,798;3887,800;3883,788;3893,786;3890,778;3884,780;3882,773;3888,771';
const id='bund-coping-31237344-121485778';

function reserved(h){
  return preserved(h)||h.detailTier<3||h.coverageTier<3||h.claimed||h.owner||
    h.reserved||h.authored||h.edited||h.handmade||h.hidden||h.planOnly||
    h.model||h.profile||h.campusArt||h.reviewedShell||h.plan||h.draw||
    h.lift||h.part||h.tiered||h.anchor||h.measured||h.name||h.named||
    h.heritage||h.landmark||h.styleInfo?.spec||h.entryId||h.mappedEntry||
    h.roofPhoto||h.roofEvidence||h.roofHeight||h.pitched||
    (h.shape&&h.shape!=='flat')||h.height!==19;
}

export function apply(data,frame,i,j){
  if(i!==13720||j!==6694)return;
  let owner,shell;
  for(const cell of data.cells.values()){
    if(cell.sites?.some(s=>s.id===id))return;
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==18)continue;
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
    // Follow the north edge and turn just three metres down the east wall.
    const [a,b,c]=shell.rim[0];
    function run([x,z],[u,v],steps,start=0){
      const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
      const yaw=Math.atan2(-dz,dx);
      for(const [end,height] of steps){
        const along=(start+end)/2,w=end-start;
        const X=x+dx*along-dz*.19,Z=z+dz*along+dx*.19;
        box(X,roof+height/2,Z,w,height,.34,yaw,'#b6aa97');
        box(X,roof+height+.045,Z,w,.09,.39,yaw,'#796f63');
        box(X,roof+height+.16,Z,w,.14,.48,yaw,'#e0d3bc');
        if(store)store.add(solid(X+offset.x,Z+offset.z,w/2,.24,yaw,
          roof+offset.y,roof+offset.y+height+.23,'wall'));
        start=end;
      }
    }
    const n=Math.hypot(b[0]-a[0],b[1]-a[1]);
    run(a,b,[[1.25,1.02],[2.1,.78],[n-2.1,.54],[n-1.25,.78],[n,1.02]]);
    run(b,c,[[1.25,1.02],[2.1,.78],[3,.54]],.46);
  }});
}
