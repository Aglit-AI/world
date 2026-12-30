// Chase Center NORTH office tower, 1655 Third. Separate from the two
// SHoP buildings north of Warriors Way. OFM 14/2621/6333, visible 44 m
// part only. Never claim the hidden parent, arena or retail podium.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {finishBatch} from './sfOfficePanes.js';

const corners=[[81.77,-55.32],[35.5,-52.02],[30.31,-52.96],[25.12,-56.74],
  [23.23,-60.99],[18.98,-84.59],[20.87,-85.06],[20.87,-85.53],
  [65.72,-88.84],[71.85,-87.9],[75.63,-84.59],[77.52,-81.29]];

export function uberNorth1655(data,frame){
  const [cx,cz]=frame.position(37.768,-122.389);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt||h.model||h.protected||h.authored||h.profile||h.lift||h.part||
       h.tiered||h.tenants?.length||h.doors?.length||h.rim?.length!==1||
       h.rim[0].length!==corners.length||Math.abs(h.height-44)>.1)continue;
    const ring=h.rim[0];
    if(!ring.some((_,start)=>corners.every(([a,c],j)=>{
      const [x,z]=ring[(start+j)%ring.length];
      return Math.hypot(x-cx-a,z-cz-c)<.8;
    })))continue;
    Object.assign(h,{tiered:true,shape:'flat',pitched:false,
      campusArt:{drawElevation,streetEdges:new Set()}});
    return;
  }
}

// https://commissions.sfplanning.org/cpcpackets/2014-002701OFAxx.pdf#page=110
// 07.1 north tower south elevation, feet. Use the relative rhythm only.
// https://enclos.com/project/chase-center-towers/ gives a nominal 5 ft
// unit. Reveal, shades and adaptation around the facets are estimates.
const levels=[0,9.5,21.125,40.5,55+1/12,69+8/12,82+5/12,100,
  114+7/12,129+2/12,143.75,159.5,175.5];

function drawElevation(b,kit){
  const {x,z,u,v,l,base,top,i,quad}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const metal='#87999e',seal='#35454e',spandrel='#55717d';
  const panel=(a,c,y,h,d,color)=>quad(p(a,y,d),p(a,h,d),p(c,h,d),p(c,y,d),color);
  if(l<1){
    panel(0,l,base-9,top,0,metal);
    return true;
  }
  const glass=finishBatch({...kit,indexedPanes:true},'sf-uber-1655/'+i);
  const y=levels.map(n=>base+n*(top-base)/175.5);
  const n=Math.max(1,Math.round(l/1.524)),pitch=l/n;
  panel(0,l,base-9,base+.14,0,seal);
  // Recesses terminate at each facet. No second wall at the vision plane.
  const back=-.48;
  for(let j=0;j<11;j++){
    const foot=y[j],head=y[j+1],lo=foot+(j===0 ? .14:.24),hi=head-(j<2 ? .25:.61);
    if(j)panel(0,l,foot,lo,0,spandrel);
    panel(0,l,hi,head,0,spandrel);
    panel(0,l,lo,hi,back,j<3?'#465259':'#536069');
    for(const h of [lo,hi]){
      quad(p(0,h,back),p(l,h,back),p(l,h,0),p(0,h,0),metal);
      band(l/2,h,.024,l,.062,.058,metal);
    }
    for(const a of [0,l])quad(p(a,lo,back),p(a,hi,back),p(a,hi,0),p(a,lo,0),seal);
    for(let k=0;k<n;k++){
      const a=k*pitch+.027,c=(k+1)*pitch-.027;
      glass.face('course-'+j+'/vision-'+k,p(a,lo,0),p(a,hi,0),p(c,hi,0),p(c,lo,0));
    }
  }
  for(let k=0;k<=n;k++){
    const a=k===0 ? .02:k===n?l-.02:k*pitch;
    band(a,(base+y[11])/2,.01,k===0||k===n ? .04:.064,y[11]-base,.145,metal);
  }
  panel(0,l,y[11],top,0,seal);
  const slats=Math.ceil((top-y[11])/.26);
  for(let k=0;k<slats;k++)band(l/2,y[11]+(k+.5)*(top-y[11])/slats,.052,l,.095,.115,metal);
  glass.mount();
  return true;
}
