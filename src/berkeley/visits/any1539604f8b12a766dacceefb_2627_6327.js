// EFTO-4411. OSM 43153269, Google Maps street (March 2025) and aerial.
// Inferred height, reveal depth, tile coursing, roof equipment and young tree species.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const pins=[[1738,760],[1740,784],[1669,795],[1666,770]].map(([u,v])=>
  [(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
 const hits=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4)continue;
  const ring=pins.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.75));
  if(ring.every(Boolean))hits.push({cell,h,ring});
 }
 if(hits.length!==1)return;
 const {cell,h,ring}=hits[0];
 if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    ['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
     'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','mappedEntry',
     'booked','residence','reconstruction','anchor'].some(k=>h[k]))return;
 const walls=ring.map(([x,z],k)=>{
  const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
  return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
 });
 const mid=walls[0].l*.56;
 function blockedAt(x,z){
  return walls.some((w,k)=>{
   const u=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
   if(u<-.13||u>w.l+.13)return false;
   if(k)return Math.abs(d)<.16;
   const a=Math.abs(u-mid);
   return (a>.87&&Math.abs(d)<.18)||(Math.abs(a-.98)<.11&&d>-.91&&d<.02);
  });
 }
 function draw(b,kit){
  const {tri,ground,box}=kit,top=b.eave;
  const roof=ring.map(([x,z])=>[x,top,z]);
  for(const k of [1,2])tri(roof[0],roof[k+1],roof[k],'#dad7cc');
  walls.forEach(({x,z,l,dx,dz},k)=>{
   const {band,p}=surface(x,z,dx,dz,kit);
   const clay='#9b4432',dark='#282325';
   band(l/2,top+.17,-.1,l,.36,.21,clay);
   band(l/2,top+.38,-.1,l,.08,.3,'#873729');
   if(k){
    band(l/2,(top+b.base-2)/2,-.12,l,top-b.base+2,.24,'#ad9582');
    return;
   }
   const grade=u=>{const [a,,c]=p(u,0,.05);return ground(a,c)};
   const head=grade(mid)+3.92;
   band(l/2,(head+top)/2,-.11,l,top-head,.24,'#b65a39');
   for(let n=1;n<32;n++)band(l*n/32,(head+top)/2,.016,.018,top-head,.014,'#96462e');
   for(const [a,c] of [[0,.57],[mid-1.66,mid-.95],[mid+.95,mid+1.66],[l-.57,l]]){
    const u=(a+c)/2,y=grade(u)-.6;
    band(u,(y+head)/2,-.12,c-a,head-y,.26,clay);
    for(let v=head-.2;v>y;v-=.2)band(u,v,.015,c-a,.009,.01,'#80372e');
   }
   for(const [a,c] of [[.57,mid-1.66],[mid+1.66,l-.57]]){
    const u=(a+c)/2,g=grade(u),s=g+.54,w=c-a;
    band(u,g-.03,-.1,w,1.14,.23,clay);
    band(u,s,.005,w,.09,.18,dark);
    band(u,(s+head)/2,-.09,w,head-s,.045,'#35454a');
    band(u,head-1,-.03,w,.11,.12,dark);
    for(let n=0;n<=5;n++){
     const y=n%5?head-1:s;
     band(a+w*n/5,(head+y)/2,-.035,.055,head-y,.12,dark);
    }
   }
   const g=grade(mid);
   for(const side of [-1,1]){
    band(mid+side, g+1.38,-.49,.14,3.26,.98,'#682f28');
    band(mid+side*.88,g+1.43,-.89,.07,2.86,.1,dark);
   }
   band(mid,head-.53,-.18,1.94,1.06,.09,'#303638');
   band(mid,head-1.1,-.4,1.96,.13,1.04,dark);
   for(const [u,v] of [[6,6],[7,6],[7,7],[14,3],[15,3],[16,3],[18,4]]){
    band(u,top+.28,-v,.94,.56,.91,'#aeafa9');
    band(u,top+.59,-v,1,.07,.99,'#889191');
   }
   // Narrow tree well and dormant, forked sapling visible south of the entry.
   const [a,,c]=p(mid+1.45,0,3.55),y=ground(a,c);
   box(a,y+.012,c,1.52,.025,1.12,0,'#705947');
   function limb(A,B,r,s){
    const point=([u,v,w],R,t)=>[a+u+R*Math.cos(t),y+v,c+w+R*Math.sin(t)];
    for(let n=0;n<6;n++){
     const t=n*Math.PI/3,q=t+Math.PI/3;
     kit.quad(point(A,r,t),point(B,s,t),point(B,s,q),point(A,r,q),'#928578');
    }
   }
   const fork=[.05,2.2,0];
   limb([0,-.06,0],fork,.112,.064);
   for(let n=0;n<9;n++){
    const t=n*2.4,R=.46+.36*Math.sin(n*4)**2;
    const tip=(r,h,angle)=>[r*Math.cos(angle),h,r*Math.sin(angle)];
    const joint=tip(R,3.3+n*.21,t);
    limb(fork,joint,.042,.022);
    for(const side of [-1,1]){
     const end=tip(1.44*R,4.6+n*.31,t+side*.37);
     limb(joint,end,.023,.009);
     limb(end,tip(R*1.6,end[1]+.71,t+side*.44),.009,.003);
    }
   }
  });
 }
 replaceDefault(cell,h,{id:'shattuck-43153269',height:6.05,draw,blockedAt});
}
