// 2411 Telegraph. OSM 43047366, March 2025 Street View iPS525blSMHeFVN2D5Bc9A.
// Esri 19/202479/84092. Height, parapet depth and blind party walls inferred.
// Preserve Enclave 186108890 across the south wall.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const pins=[[37.8664506,-122.2585945],[37.8665279,-122.2586109],
 [37.8665606,-122.2583629],[37.8665899,-122.2581443],
 [37.8665125,-122.2581269],[37.866489,-122.2583041]];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const points=pins.map(p=>frame.position(...p)),hits=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1)continue;
  const ring=h.rim[0];
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.95;
  if([0,1,3,4].every(k=>ring.some(p=>near(p,points[k])))&&
     ring.every(p=>points.some(q=>near(p,q))))hits.push({cell,h});
 }
 if(hits.length!==1)return;
 const {cell,h}=hits[0];
 if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const ring=points.map(p=>h.rim[0].find(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.95)).filter(Boolean);
 const walls=ring.map(([x,z],k)=>{
  const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
  return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
 });
 const {x,z,l,dx,dz}=walls[0],m=l/2;
 function blockedAt(a,c){
  return walls.some(({x,z,l,dx,dz},k)=>{
   const u=(a-x)*dx+(c-z)*dz,d=(a-x)*dz-(c-z)*dx;
   if(u<-.12||u>l+.12)return false;
   if(k)return Math.abs(d)<.14;
   const r=Math.abs(u-m);
   return (r>.96&&Math.abs(d)<.18)||(Math.abs(r-1)<.1&&d>-.94&&d<.18);
  });
 }
 function draw(b,kit){
  const {box,glassSheet,ground,tri,signs}=kit,{band,p}=surface(x,z,dx,dz,kit);
  const blue='#234777',red='#a03440',gold='#deb96d',cream='#e9e1cd';
  const roof=ring.map(([a,c])=>[a,b.eave,c]);
  const [a,,c]=p(m,0,0),g=ground(a,c);
  const floor=ring.map(([x,z])=>[x,g+.025,z]);
  const ceiling=ring.map(([x,z])=>[x,b.eave-.12,z]);
  for(let k=1;k<roof.length-1;k++){
   tri(roof[0],roof[k+1],roof[k],'#49484a');
   tri(ceiling[0],ceiling[k],ceiling[k+1],'#d6cfc0');
   tri(floor[0],floor[k+1],floor[k],'#93877b');
  }
  for(const w of walls.slice(1)){
   const side=surface(w.x,w.z,w.dx,w.dz,kit).band;
   const low=Math.min(b.base,ground(w.x,w.z))-.4;
   side(w.l/2,(low+b.eave)/2,-.1,w.l,b.eave-low,.2,'#a49784');
   side(w.l/2,b.eave+.11,-.09,w.l,.23,.19,'#78726b');
  }
  const bar=(u,y,d,w,h,t,color)=>band(m+u,g+y,d,w,h,t,color);
  bar(0,(2.8+b.eave-g)/2,-.1,l,b.eave-g-2.8,.21,blue);
  bar(0,2.79,.09,l,.12,.32,cream);
  bar(0,2.72,-.5,2,.1,1,cream);
  glassSheet(p(m-.8,g+2.355,-.94),p(m+.8,g+2.355,-.94),.315);
  bar(0,2.33,-.94,1.75,.055,.1,cream);
  bar(0,.015,-.48,2,.03,1,'#827d75');
  for(const s of [-1,1]){
   const width=m-1,u=s*(1+width/2);
   bar(u,.24,-.09,width,.98,.18,red);
   const jamb=m-.61;
   bar(s*(m-.305),1.75,-.095,.61,2.06,.19,blue);
   bar(s*1.075,1.75,-.095,.15,2.06,.19,cream);
   bar(u,.745,-.09,width,.06,.22,cream);
   bar(u,2.715,-.09,width,.07,.22,cream);
   glassSheet(p(m+s*1.15,g+.775,-.095),p(m+s*jamb,g+.775,-.095),1.905);
   for(const y of [.13,.65,.78,2.46,2.7])bar(u,y,.03,width,.06,.12,gold);
   for(const t of [1.03,m-.49,m-.18]){
    bar(s*t,1.37,.05,.24,2.89,.32,cream);
    bar(s*t,1.4,.23,.17,2.73,.06,blue);
   }
   bar(s*1.02,1.4,-.48,.14,2.8,1,blue);
   bar(s*.86,1.38,-.94,.13,2.76,.09,cream);
   // Leaves inferred open against the reveals to retain walk-through clearance.
   glassSheet(p(m+s*.84,g+.19,-.91),p(m+s*.84,g+.19,-.17),1.98);
   for(const y of [.12,2.24])bar(s*.84,y,-.53,.075,.14,.81,cream);
   bar(s*.84,1.18,-.14,.08,2.26,.06,cream);
   bar(s*.78,1.08,-.26,.05,.4,.045,gold);
   bar(s*(m-.25),4.55,.12,.47,3.45,.46,red);
   bar(s*(m-.25),4.55,.36,.22,3.45,.05,blue);
   for(const y of [3.1,4.8,6.16])bar(s*(m-.25),y,.12,.55,.13,.55,gold);
  }
  // Three facets of the projecting theatre marquee.
  const edge=m-.58;
  for(const [u,v,r,t] of [[-edge,.35,-1.4,1.65],[-1.4,1.65,1.4,1.65],[1.4,1.65,edge,.35]]){
   const [ax,,az]=p(m+u,0,v),[bx,,bz]=p(m+r,0,t);
   const len=Math.hypot(bx-ax,bz-az),nx=(bz-az)/len,nz=(ax-bx)/len;
   const line=(y,h,d,color)=>box((ax+bx)/2,g+y,(az+bz)/2,len,h,d,Math.atan2(az-bz,bx-ax),color);
   line(4.27,1.68,.16,blue);line(3.94,.62,.18,cream);line(4.81,.6,.18,red);
   for(const y of [3.44,4.47,5.12])line(y,.065,.24,gold);
   signs.push({name:'Copy Central',engraved:true,light:true,theme:{tint:red},plaque:g+4.81,
    projection:.105,letterHeight:.555,front:{a:(ax+bx)/2,c:(az+bz)/2,nx,nz,l:len-.12}});
   const copy=v===t?['PRINT YOUR','POSTERS']:['COURSE','READERS'];
   copy.forEach((name,k)=>signs.push({name,engraved:true,theme:{tint:cream},
    plaque:g+4.08-k*.27,projection:.106,letterHeight:.275,
    front:{a:(ax+bx)/2,c:(az+bz)/2,nx,nz,l:len-.45}}));
   for(const y of [3.43,5.1]){
    const A=p(m+u,g+y,v),B=p(m+r,g+y,t),C=p(m+r,g+y,0),D=p(m+u,g+y,0);
    if(y<4){tri(A,B,C,blue);tri(A,C,D,blue);}
    else {tri(A,C,B,blue);tri(A,D,C,blue);}
   }
  }
  bar(0,5.9,.22,1.02,1.6,.22,gold);
  bar(0,5.9,.35,.8,1.6,.06,red);
 }
 replaceDefault(cell,h,{id:'telegraph-43047366',height:5.95,draw,blockedAt});
}
