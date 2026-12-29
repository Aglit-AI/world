import {preserved} from './handmade.js';

// Map tiles represent an unspecified height with a five metre extrusion.
// Freeze the reference set before estimating. A result is never a level
// tag and cannot vote for another house, even on a second pass.
function protectedHeight(h){
  return preserved(h)||h.authored||h.measured||h.surveyHeight||h.edited||
    h.reviewedShell||h.houseDistrict||h.detailTier!=null&&h.detailTier!==4||
    h.coverageTier===2||h.profile||h.model||h.campusArt||h.mappedPost||h.mappedCanopy;
}
function bounds(r){
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
  for(const [x,z] of r){
    left=Math.min(left,x);right=Math.max(right,x);
    near=Math.min(near,z);far=Math.max(far,z);
  }
  return {left,right,near,far};
}
// A neighborhood mean is not a measured building. Blend it with the
// existing footprint prior, discount towers and cap the implied storeys.
function areaFloors(h){return h.size<120?1:h.size<420?2:h.size<1050?3:4}
export function gridFloors(h,mean){
  if(!(mean>=6&&mean<=36)||h.height!==5||h.size<65||h.size>3500||
     h.rim.length!==1||h.shape||h.kp||h.quad||h.steps||h.residence||
     h.metadata?.historic||h.metadata?.architecture||
     h.metadata?.use&&!/^(house|detached|residential|apartments|yes)$/.test(h.metadata.use))return 0;
  const limit=h.size<120?2:h.size<230?3:h.size<420?4:h.size<1050?5:7;
  const broad=Math.max(1,(mean-.85)/3.2);
  const n=Math.min(limit,Math.round(.56*broad+.44*areaFloors(h)));
  return n>=2?n:0;
}
export async function estimateHeights(cells,preview=false,record,pause,grid){
  let steps=0,observed=0;
  const centers=new Set();
  const references=new Map(),overhead=new Map();
  // Save the whole stack for the full structural pass whenever an
  // elevated volume intersects a potential support in the skyline.
  for(const {houses} of cells.values())for(const q of houses){
    if(pause&&++steps%512===0){const pending=pause();if(pending)await pending}
    if(preview&&q.lift){
      const box=bounds(q.rim[0]);
      for(let i=Math.floor(box.left/80);i<=Math.floor(box.right/80);i++)
        for(let j=Math.floor(box.near/80);j<=Math.floor(box.far/80);j++){
          const k=i+','+j;
          if(!overhead.has(k))overhead.set(k,[]);
          overhead.get(k).push(box);
        }
    }
    if(q.previewPart||q.part||q.tiered||q.inferred||q.lift||q.size<45||q.model||q.campusArt||
       q.kind&&q.kind!=='residential'||!(q.levels||q.unknown===false&&q.height>=3&&q.height<100))continue;
    const center=q.x+','+q.z;
    if(centers.has(center))continue;
    centers.add(center);observed++;
    const k=Math.floor(q.x/80)+','+Math.floor(q.z/80);
    if(!references.has(k))references.set(k,[]);
    references.get(k).push(q);
  }
  if(preview&&observed<3&&!grid)return;
  // Read a wider ring only when the first lacks three peers. Never
  // outvote local disagreement with distant observations.
  const wide=[];
  function beneath(h){
    if(!overhead.size)return false;
    const b=bounds(h.rim[0]);
    for(let i=Math.floor(b.left/80);i<=Math.floor(b.right/80);i++)
      for(let j=Math.floor(b.near/80);j<=Math.floor(b.far/80);j++){
        const entries=overhead.get(i+','+j);
        if(entries?.some(q=>q.left<=b.right&&q.right>=b.left&&q.near<=b.far&&q.far>=b.near))return true;
      }
    return false;
  }
  const counts=[],sources=record?[]:null;
  for(const {houses} of cells.values())for(const h of houses){
    if(pause&&++steps%256===0){const pending=pause();if(pending)await pending}
    if(!h.unknown||h.levels||h.size<65||h.lift||h.tiered||h.part||h.inferred||
       h.roofHeight||protectedHeight(h)||h.previewPart)continue;
    if(preview&&(h.height!==5||h.rim.length!==1||h.shape||h.metadata?.historic||
       h.metadata?.architecture||h.metadata?.use&&!/^(house|detached|residential|apartments|yes)$/.test(h.metadata.use)))continue;
    if(h.kind==='industry'){
      if(!preview){h.height=h.size>650?8.2:5.8;h.estimate=1;h.pitched=false}
      continue;
    }
    if(h.kind&&h.kind!=='residential')continue;
    counts.length=0;
    if(sources)sources.length=0;
    const col=Math.floor(h.x/80),row=Math.floor(h.z/80);
    for(let i=col-1;i<=col+1;i++)for(let j=row-1;j<=row+1;j++){
      const nearby=references.get(i+','+j);
      if(!nearby)continue;
      for(const q of nearby){
        if(q.x===h.x&&q.z===h.z||q.size<h.size*.5||q.size>h.size*2||(q.x-h.x)**2+(q.z-h.z)**2>6400)continue;
        counts.push(q.levels||Math.max(1,Math.round((q.height-(q.roofHeight||0))/3.25)));
        sources?.push(q);
      }
    }
    let extended=false;
    if(counts.length<3&&h.height===5&&observed>=6&&h.rim.length===1&&
       !h.shape&&!h.metadata?.historic&&!h.metadata?.architecture&&!h.kp&&!h.quad){
      wide.length=0;
      for(let i=col-2;i<=col+2;i++)for(let j=row-2;j<=row+2;j++){
        const nearby=references.get(i+','+j);
        if(!nearby)continue;
        for(const q of nearby){
          if(q.x===h.x&&q.z===h.z||q.size<h.size*.65||q.size>h.size*1.55)continue;
          const d=(q.x-h.x)**2+(q.z-h.z)**2;
          if(d<=6400||d>25600)continue;
          wide.push(q.levels||Math.max(1,Math.round((q.height-(q.roofHeight||0))/3.25)));
          sources?.push(q);
        }
      }
      if(wide.length+counts.length>=6){
        wide.sort((a,b)=>a-b);
        const mid=wide[wide.length>>1];
        if(mid<=8&&counts.every(n=>Math.abs(n-mid)<=1)){
          extended=true;
          for(const n of wide)counts.push(n);
        }
      }
    }
    if(preview&&counts.length<3&&!grid)continue;
    counts.sort((a,b)=>a-b);
    const typical=counts[counts.length>>1];
    let votes=0;
    for(const n of counts)if(Math.abs(n-typical)<=1)votes++;
    const agree=counts.length>=3&&(extended?votes*5>=counts.length*4:votes*3>=counts.length*2);
    if((!agree&&h.height!==5)||(preview&&beneath(h)))continue;
    // Do not break a local tie by introducing the neighborhood mean.
    const mean=!agree&&grid&&counts.length<3&&h.height===5?grid(h):0;
    let area=mean?gridFloors(h,mean):0;
    if(area&&counts.some(n=>Math.abs(n-area)>1))area=0;
    if(preview&&!agree&&!area)continue;
    const limit=h.size<130?3:h.size<350?5:h.size<1100?6:8;
    const n=agree?Math.min(limit,typical):area||areaFloors(h);
    h.estimate=n;h.height=3.2*n+.85;h.pitched=h.shape?h.shape!=='flat':h.height<16;
    if(record)record(h,agree,votes,sources.slice(),extended,area?mean:0);
  }
}

