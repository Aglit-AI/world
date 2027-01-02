// 2401 Carleton, OSM way 418003474. Street View CH6Ikap7dcrnIw46tUzMZw
// and CIABIhDoU6_NWGwUTtY1QDeYrDOg, Esri World Imagery. East/rear bays,
// roof pitch, planting and porch depths inferred. 418003493 hidden by canopy.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const pins=[[3346,2967],[3311,2971],[3308,2949],[3343,2944]].map(([u,v])=>
  [(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
 const matches=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4)continue;
  const r=pins.map(([a,c])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-c)<.95));
  if(r.every(Boolean)&&new Set(r).size===4)matches.push({cell,h,r});
 }
 if(matches.length!==1)return;
 const {cell,h,r}=matches[0];
 if(installed(h)||h.doors?.length||h.outlets?.length||
  [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
  'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const sides=r.map(([x,z],k)=>{
  const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
  return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
 });
 const W=sides[0].l,D=sides[1].l,door=W*.745;
 function blockedAt(x,z){
  return sides.some(({x:a,z:c,l,dx,dz},k)=>{
   const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
   if(u<-.1||u>l+.1)return false;
   if(k)return Math.abs(d)<.16||(k===1&&Math.abs(u-3.6)<.53&&d>0&&d<.48);
   const off=Math.abs(u-door);
   return (Math.abs(d)<.16&&off>.77)||(d<0&&d>-1.1&&Math.abs(off-.8)<.1)||
    (d>0&&d<2.2&&Math.abs(off-.91)<.09)||(u<door-1.3&&Math.abs(d-2.46)<.1);
  });
 }
 function draw(b,kit){
  const y=b.base,t=b.eave,cream='#f5f0df',stucco='#d4beaa',metal='#494a46';
  const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
  const {p,band:B}=face(sides[0]);
  const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
  sides.forEach((s,k)=>{
   const {band:A}=face(s),L=s.l;
   function panel(a,c,bottom,top,col=stucco){
    if(c>a&&top>bottom)A((a+c)/2,(bottom+top)/2,-.1,c-a,top-bottom,.2,col);
   }
   const bays=k===0?[[.115,2.45],[.365,2.24],[.575,2.02],[.745,1.6,true],[.889,1.86]]:
    k===1?[[.16,1.95],[.52,1.04],[.79,1.86]]:[[.18,1.45],[.48,1.74],[.82,1.54]];
   let last=0;
   for(const [f,w,entry] of bays){
    const u=L*f,a=u-w/2,c=u+w/2,low=y+1.52,high=t-.47;
    panel(last,a,y-1.1,t);panel(a,c,high,t);last=c;
    if(entry){
     for(const sign of [-1,1])A(u+sign*.8,(high+y)/2,-.54,.1,high-y,1.08,cream);
     A(u,high,-.5,w,.13,1.12,cream);
     A(u,y+.49,-.52,w,.09,1.08,'#a69a89');
     continue;
    }
    panel(a,c,y-1.1,low);
    const mid=(low+high)/2,H=high-low;
    A(u,mid,-.092,w,H,.044,k===0&&f>.45?'#42494c':'#596972','pane');
    for(const m of [-1,1]){
     A(u+m*w/2,mid,0,.105,H+.18,.19,cream);
     A(u,mid+m*H/2,.03,w+.18,.1,.24,cream);
    }
    A(u,mid,.02,.06,H,.1,cream);
    A(u,high-.31,.018,w,.047,.1,cream);
    A(u,low-.09,.09,w+.27,.09,.32,'#eee5cf');
   }
   panel(last,L,y-1.1,t);
   A(L/2,t-.06,.19,L+.78,.2,.55,cream);
   A(L/2,t+.046,.43,L+.89,.062,.085,metal);
   A(L/2,y+.17,.015,L,.22,.06,'#ac9b8d');
  });
  // Low hip, ridge parallel to Carleton.
  const corners=[p(-.44,t,.44),p(W+.44,t,.44),p(W+.44,t,-D-.44),p(-.44,t,-D-.44)];
  const east=p(D/2,t+1.12,-D/2),west=p(W-D/2,t+1.12,-D/2);
  for(const [a,c,v] of [[0,1,east],[1,2,west],[2,3,west],[3,0,east]])
   kit.tri(corners[a],v,corners[c],a%2?'#565558':'#47494d');
  kit.tri(corners[1],east,west,'#47494d');kit.tri(corners[3],west,east,'#47494d');
  B(W/2,t+1.11,-D/2,W-D+.12,.1,.16,'#383a40');
  const {band:side}=face(sides[1]);
  side(3.6,y+2.45,.12,1.02,5.6,.62,stucco);
  side(3.6,y+5.58,.12,.58,.77,.47,cream);
  side(3.6,y+6.05,.12,.66,.18,.53,metal);
  // Shaded porch with slatted screen and clear passage between cheek walls.
  const floor=Math.max(y+.51,grade(door,2.22)+.45);
  B(door,floor-.09,.45,1.85,.18,1.05,'#aa9986');
  for(let j=0;j<5;j++){
   const d=1.1+j*.26,g=grade(door,d),top=g+(floor-g)*(5-j)/6;
   B(door,(g+top)/2-.08,d,1.76,top-g+.16,.28,'#b9afa0');
  }
  for(const sign of [-1,1]){
   for(let j=0;j<10;j++){
    const d=.42+j*.19,top=floor+.92-(floor-grade(door,2.2))*Math.max(0,d-.83)/1.35;
    B(door+sign*.92,top,d,.055,.067,.22,metal);
    if(j%3===0)B(door+sign*.92,top-.5,d,.055,1,.055,metal);
   }
  }
  B(W*.59,t-.34,.77,W*.43,.14,1.7,cream);
  for(let j=0;j<=14;j++)B(W*.39+j*W*.021,t-.64,1.55,.052,.59,.071,cream);
  for(const u of [W*.39,W*.69,door+.96])B(u,(t+y)/2,1.54,.1,t-y-.45,.1,cream);
  for(let j=0;j<12;j++){
   const u=(door-1.3)*(j+.5)/12,g=grade(u,2.46);
   for(let k=0;k<8;k++)B(u,g+.11+k*.194,2.46,(door-1.3)/12+.006,.18,.071,
    ['#c38461','#c98c67','#bf805f'][k%3]);
   B(u,g+.8,2.4,.09,1.64,.1,'#895744');
  }
  for(let i=0;i<9;i++){
   const d=2.39+i*.31,g=grade(door,d);
   B(door,g+.021,d,1.4,.048,.32,'#b8b1a1');
  }
  for(let j=0;j<26;j++){
   const u=(j+.5)*W/26;
   if(Math.abs(u-door)<1.08)continue;
   const g=grade(u,3.15);
   B(u,g+.018,3.15,W/26+.01,.045,1.12,'#8c9955');
   if(j%3===0)B(u,g+.22,2.89,.55,.42,.61,'#687942');
  }
  for(let j=0;j<18;j++){
   const u=(j+.5)*D/18,[x,,z]=face(sides[1]).p(u,0,1.19),g=kit.ground(x,z);
   side(u,g+.39,1.19,D/18+.04,.74,.83,'#455e34');
   side(u,g+.78,1.19,D/18+.02,.18+.12*Math.sin(j*2),.68,'#687d42');
  }
 }
 replaceDefault(cell,h,{id:'carleton-418003474',height:3.44,draw,blockedAt});
}
