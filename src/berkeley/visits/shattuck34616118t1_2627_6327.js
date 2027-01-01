// EFTO-4234. OSM contributors, ways 34616118, 655106601, 34616199.
// USGS ImageryOnly, Colliers 2150 and 2168, Gordon and SFGATE photographs.
// Inferred rear elevations, sill heights, portal positions, 2190 floor count.
// Leave the existing trees, grade, paths, authored shells and access alone.
import {replaceDefault,installed} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 // 34616118 is hidden in the vector tile. Use its visible body 431329990 and preserve the lifted cap.
 [34616118,49,14,[[1663,1133],[1763,1116],[1770,1156],[1669,1173]]],
 [655106601,12,3,[[1705,1234],[1705,1228],[1716,1226],[1717,1232],[1720,1232],[1715,1180],[1698,1181],[1697,1174],[1697,1171],[1771,1164],[1777,1231]]],
 [34616199,8,2,[[1633,1240],[1705,1234],[1777,1231],[1783,1283],[1643,1306]]]
];
const ivory='#e6dbc5',brick='#964b35',bronze='#806040',blue='#233761';
function eligible(h){
 return !installed(h)&&[h.detailTier,h.coverageTier].every(t=>t==null||t===4)&&
 !['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
 'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','mappedEntry',
 'booked','residence','reconstruction','anchor'].some(k=>h[k])&&!h.doors?.length&&!h.outlets?.length;
}
function edges(r){
 return r.map(([x,z],i)=>{
   const [u,v]=r[(i+1)%r.length],l=Math.hypot(u-x,v-z);
   return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
 });
}
function along(x,z,e){return (x-e.x)*e.dx+(z-e.z)*e.dz}
function distance([x,z],e){
 const t=Math.max(0,Math.min(e.l,along(x,z,e)));
 return Math.hypot(x-e.x-t*e.dx,z-e.z-t*e.dz);
}
function fits(a,b){
 const sides=edges(b);
 return a.every(p=>sides.some(e=>distance(p,e)<.62));
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const at=([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span];
 for(const [way,height,floors,pins] of sites){
   const target=pins.map(at),matches=[];
   for(const cell of data.cells.values())for(const h of cell.houses){
     if(h.rim?.length!==1)continue;
     const r=h.rim[0];
     if(r.length>=3&&Math.hypot(r[0][0]-target[0][0],r[0][1]-target[0][1])<90&&
       fits(r,target)&&fits(target,r))matches.push([cell,h]);
   }
   if(matches.length!==1)continue;
   const [cell,h]=matches[0];
   if(!eligible(h))continue;
   // The street colonnade and curtain wall follow the outer mapped footprint.
   const ring=floors===14?[[1651,1123],[1765,1104],[1774,1164],[1659,1174]].map(at):h.rim[0].slice();
   if(edges(ring).reduce((s,e)=>s+e.x*e.dz*e.l,0)<0)ring.reverse();
   const walls=edges(ring);
   if(walls.some(e=>!(e.l>.05)))continue;
   const front=walls.find(e=>e.dz>.94&&e.l>(floors===14?17:19)&&e.x>Math.max(...ring.map(p=>p[0]))-7);
   if(!front)continue;
   const gap=front.l*(floors===2?.9:floors===3?5/12:.5);
   function blockedAt(x,z){
     return walls.some(e=>distance([x,z],e)<.24&&
       (e!==front||Math.abs(along(x,z,e)-gap)>1.04));
   }
   function draw(b,kit){
     const {tri,T,ground}=kit,top=b.eave,base=b.base;
     const shape=ring.map(([x,z])=>new T.Vector2(x,z));
     for(const face of T.ShapeUtils.triangulateShape(shape,[])){
       const pts=face.map(n=>[ring[n][0],top,ring[n][1]]);
       tri(pts[2],pts[1],pts[0],'#bcb8ad');
     }
     for(const e of walls){
       const {x,z,dx,dz,l}=e,{band,p}=surface(x,z,dx,dz,kit);
       const tower=floors===14,corner=floors===2,main=e===front;
       if(corner&&dx<-.95&&l>35){streetTree(kit,e,8,1);streetTree(kit,e,21,2)}
       const side=l>15&&(tower||corner&&dx<-.8);
       const paint=tower?bronze:brick,metal=tower?bronze:'#293336';
       const n=main?(floors===3?6:5):Math.max(1,Math.round(l/5));
       const step=l/n,deck=base+(tower?7.3:4.1),rows=floors-(tower?2:1),row=(top-deck-.36)/rows;
       function panel(a,w,lo,hi,d,depth,color){
         if(hi>lo&&w>0)band(a,(lo+hi)/2,d,w,hi-lo,depth,color);
       }
       panel(l/2,l,top-.36,top+.23,0,.31,paint);
       panel(l/2,l,top+.23,top+.3,0,.34,ivory);
       if(!main&&!side){
         panel(l/2,l,base-2,top-.36,-.11,.22,paint);
         continue;
       }
       for(let k=0;k<n;k++){
         const a=(k+.5)*step,[gx,,gz]=p(a,0,.15),grade=ground(gx,gz);
         const entry=main&&Math.abs(a-gap)<.01;
         const inset=entry?1.05:.29,width=step-.52;
         const accent=corner&&(main?k===n-1:k===0);
         panel(a,step,deck-.53,deck,0,.43,accent?blue:ivory);
         for(const s of [-1,1]){
           panel(a+s*(step/2-.13),.26,grade-1,deck-.53,-inset/2,inset+.28,ivory);
           if(tower)for(let q=0;q<8;q++){
             const w=.06+.011*q*q;
             panel(a+s*(width-w)/2,w,deck-1.81+q*.16,deck-1.65+q*.16,-.12,.55,ivory);
           }
         }
         const lintel=grade+2.64;
         panel(a,width,lintel,deck-.53,-inset,.075,'#52636b');
         panel(a,width,lintel,lintel+.12,-inset+.05,.12,metal);
         const start=a-width/2,end=a+width/2;
         const spans=entry?[[start,gap-1.04],[gap+1.04,end]]:[[start,end]];
         for(const [lo,hi] of spans)if(hi>lo){
           panel((lo+hi)/2,hi-lo,grade-.6,grade+.17,-inset,.18,ivory);
           panel((lo+hi)/2,hi-lo,grade+.17,lintel,-inset,.07,'#405661');
           for(const t of [lo,hi])panel(t,.08,grade,deck-.53,-inset+.05,.12,metal);
         }
         for(let f=0;f<rows;f++){
           const y=deck+f*row,m=tower?3:2,trim=accent?blue:floors===3?'#c1bdb6':paint;
           const sill=y+row*(tower?.085:.19),head=y+row*(tower?.93:.84);
           panel(a,step,y,sill,0,.22,trim);
           panel(a,step,head,y+row,0,.22,trim);
           const pier=tower?.15:corner?.63:.39;
           for(const s of [-1,1])panel(a+s*(step-pier)/2,pier,y,y+row,.015,.38,tower?bronze:accent||!corner?ivory:brick);
           const w=(step-2*pier)/m;
           for(let j=0;j<m;j++){
             const c=a+(j-(m-1)/2)*w;
             panel(c,w,sill,head,-.13,.06,tower?((j+k)%3?'#394350':'#455263'):'#314357');
             if(!tower)panel(c,w,.54*row+y,.54*row+y+.085,.01,.17,metal);
             panel(c-w/2,tower?.15:.095,tower?y:sill,tower?y+row:head,.035,tower?.48:.34,metal);
           }
         }
         if(main&&floors===3&&(k===0||k===5))panel(k===0?.22:l-.22,.44,deck,top+.2,.13,.42,brick);
         if(main&&floors===3&&(k===2||k===3))panel(a,step,top+.3,top+.98,0,.34,brick);
       }
       if(main){
         const [u,,v]=p(gap,0,0);
         b.doors.push({x:u,z:v,normal:Math.atan2(dz,-dx),length:2.08,primary:true});
       }
     }
   }
   const shell=replaceDefault(cell,h,{id:'shattuck-west-'+way,height,draw,blockedAt});
   if(floors===14)shell.rim=[ring];
 }
}
// SFGATE corner photograph and USGS aerial: two curb trees along the
// southern return. Species and offsets inferred. Retain the accessible paving.
function streetTree(kit,edge,a,seed){
 const {x,z,dx,dz}=edge,{p,band}=surface(x,z,dx,dz,kit);
 const [X,,Z]=p(a,0,3.15),Y=kit.ground(X,Z);
 const point=(u,y,v)=>[X+u,Y+y,Z+v];
 band(a,Y+.016,3.15,1.45,.035,1.28,'#594a37');
 for(const s of [-1,1]){
   band(a+s*.74,Y+.035,3.15,.075,.07,1.42,'#998f7e');
   band(a,Y+.035,3.15+s*.68,1.45,.07,.075,'#998f7e');
 }
 function branch(A,B,r,t){
   const [u,v,w]=B.map((q,i)=>q-A[i]),L=Math.hypot(u,v,w),D=Math.hypot(u,v);
   function rim(P,R,i){
     const c=R*Math.cos(i*Math.PI/3),s=R*Math.sin(i*Math.PI/3);
     return [P[0]+c*v/D+s*u*w/D/L,P[1]-c*u/D+s*v*w/D/L,P[2]-s*D/L];
   }
   for(let i=0;i<6;i++)kit.quad(rim(A,r,i),rim(B,t,i),rim(B,t,i+1),rim(A,r,i+1),i%3?'#655447':'#806b55');
 }
 const root=point(0,.32,0),fork=point(.13,2.47,.06);
 branch(point(0,0,0),root,.27,.17);
 branch(root,fork,.17,.123);
 for(let j=0;j<9;j++){
   const theta=j*2.4+seed,c=Math.cos(theta),s=Math.sin(theta),rad=1.72-j*.09;
   const A=point(.13,2.47+j*.22,.06),B=point(c*rad*.53,3.22+j*.24,s*rad*.53);
   branch(A,point(.13,2.69+j*.22,.06),.123-j*.011,.112-j*.011);
   branch(A,B,.081-j*.005,.041);
   for(const side of [-1,1]){
     const C=point(c*rad-side*s*.44,3.9+j*.29,s*rad+side*c*.44);
     branch(B,C,.041,.012);
     for(let k=0;k<13;k++){
       const f=k*2.4+theta,h=k/12-.5,R=.82*Math.sqrt(1-3*h*h);
       const U=C[0]+R*Math.cos(f),V=C[1]+h*1.45,W=C[2]+R*Math.sin(f);
       const tone=['#41643c','#688343','#79934a','#526f35'][(j+k)%4];
       for(let m=0;m<3;m++){
         const g=f+m*2.094,q=.44+.07*Math.cos(k);
         const pt=(t,y)=>[U+q*Math.cos(t),V+y,W+q*Math.sin(t)];
         kit.quad([U,V+.19,W],pt(g-.68,0),pt(g,-.15),pt(g+.68,.04),tone);
       }
     }
   }
 }
}
