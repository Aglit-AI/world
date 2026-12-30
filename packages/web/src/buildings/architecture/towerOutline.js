import {preserved} from '../../worlds/earth/districts/handmade.js';

// Tier 3 skyline outlines. Widths are estimates, not surveyed floor plates.
// Level boundaries, ground footprints, entrances and street solids stay put.
// Source notes and the original map revision are in the tower inventory.
export const outlines={
  Q14684154:{
    lat:37.78977706,lon:-122.3969303,sections:9,groups:[[326,9,2623]],
    widths:[[12,1],[80,.995],[160,.969],[218,.928],[255,.883],[284,.825],[307,.766],[326,.678]]
  },
  Q494895:{
    lat:37.5125383,lon:127.1026674,sections:23,groups:[[520,5,1153],[555,8,1537],[555,10,2004]],
    widths:[[12,1],[80,1],[146,.999],[183,.996],[200,.992],[245,.90],
      [290,.78],[312,.724],[350,.63],[392,.53],[432,.46],[470,.386],[520,.309],[555,.244]]
  }
};

function eligible(h){
  return !preserved(h)&&!h.authored&&!h.edited&&!h.model&&!h.profile&&!h.campusArt&&
    !h.surveyHeight&&!h.measured&&!h.reviewedShell&&!h.houseDistrict&&!h.heritage&&
    !h.lift&&!h.part&&!h.tiered&&!h.stepped&&!h.inferred&&!h.anchor&&!h.draw&&
    !h.styleInfo&&!h.shape&&!h.roofHeight&&!h.pitchedRoof&&!h.partSlope&&
    h.rim.length===1&&(h.detailTier==null||h.detailTier>=3);
}

// A paint match on a single sector is insufficient. Require every group,
// summed plate areas and the joint envelope. Nested volumes stay unscaled.
export function linkOutlines(groups,coords){
  for(const [id,list] of groups){
    const spec=outlines[id];
    if(!spec||list.length!==spec.sections||!list.every(eligible))continue;
    const parts=new Set(list.map(h=>h.towerSection));
    if(parts.size!==spec.groups.length||!spec.groups.every(([height,count,area])=>
      list.filter(h=>h.height===height&&h.towerSection.count===count&&
        Math.abs(h.towerSection.area-area)<area*.02).length===count))continue;
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const h of list)for(const [x,z] of h.rim[0]){
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);
    }
    const x=(l+r)/2,z=(t+b)/2,[lat,lon]=coords(x,z);
    if(!(Math.hypot((lat-spec.lat)*111320,(lon-spec.lon)*88000)<3))continue;
    const axis={x,z,widths:spec.widths};
    for(const part of parts)part.axis=axis;
  }
}
export function skylineAxis(h){
  const s=h.towerSection;
  if(!s?.axis||!eligible(h))return;
  return outlines[s.finish.id].groups.some(([height,count])=>h.height===height&&count===s.count)?s.axis:undefined;
}

// Preserve texture coordinates in storeys across all width changes. Project
// both ends of each bay around the same point, even across cell boundaries.
export function towerWalls(h,axis,y,ground,levels,ribbon,pitch,family,point,faces){
  const ring=h.rim[0],height=h.height;
  let u=family;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
    const cols=levels?Math.max(1,Math.round(Math.hypot(a-x,b-z)/pitch)):0;
    const next=u+(u>family?-1:1)*cols*32;
    const v=d=>Math.round(32*levels*(height-d)/height)*(ribbon?-1:1);
    const p=Math.min(0,ground(x,z)-y)-.4,q=Math.min(0,ground(a,b)-y)-.4;
    let left=point(x,y+p,z,.53,u,v(p)),right=point(a,y+q,b,.53,next,v(q));
    for(const [d,k] of axis.widths){
      if(d>height)break;
      const shade=.53+.39*d/height;
      const top=point(axis.x+(x-axis.x)*k,y+d,axis.z+(z-axis.z)*k,shade,u,v(d));
      const end=point(axis.x+(a-axis.x)*k,y+d,axis.z+(b-axis.z)*k,shade,next,v(d));
      faces.push(left,top,end,left,end,right);
      left=top;right=end;
    }
    u=next;
  }
}
