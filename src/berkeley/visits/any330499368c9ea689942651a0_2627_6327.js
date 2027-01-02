// Carleton Street. OSM corners and Google satellite / Street View.
// Tree screens the entry. Bays, grade transitions, rear elevations,
// heights and planting species are inferred. No business identification.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915494,5.65,[[3662,2917],[3645,2918],[3640,2872],[3657,2870]]],
 [819914928,5.85,[[3688,2866],[3668,2868],[3665,2845],[3686,2843]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],rear)=>{
  const hits=[];
  const targets=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=targets.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.8));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=sides[0].l,door=W*.26;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,dx,dz,l},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(k===0){
     const off=Math.abs(u-door);
     if(off<.77)return false;
     if(off<.94&&d>-.88&&d<1.15)return true;
    }
    return Math.abs(d)<.17&&u>-.08&&u<l+.08;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground,glassSheet}=kit,y=b.base,t=b.eave;
   const wall=rear?'#bdaf99':'#ded7b9',trim='#f3ebda',ink='#49453e',roof=rear?'#84605a':'#704d46';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   function grade(u,d){const [x,,z]=p(u,0,d);return ground(x,z)}
   // Thin floor plates with separate ceiling faces. Leave the interior hollow.
   for(const level of [y,y+2.69,t]){
    const at=h=>r.map(([x,z])=>[x,h,z]);
    quad(...at(level).reverse(),'#a68b72');
    quad(...at(level-.065),'#e5dbca');
   }
   sides.forEach((s,k)=>{
    const {band,p:point}=face(s),L=s.l;
    function fill(a,c,lo,hi){
     band((a+c)/2,(hi+lo)/2,-.09,c-a,hi-lo,.18,wall);
     for(let v=lo+.18;v<hi;v+=.2)band((a+c)/2,v,.005,c-a,.017,.022,'#b8ac96');
    }
    if(!k){
     for(const sign of [-1,1]){
      B(door+sign*.88,y+1.22,-.44,.12,2.85,.9,ink);
      B(door+sign*.85,y+1.21,.98,.13,2.82,.14,trim);
      B(door+sign*.85,y+.87,.49,.08,.09,.94,ink);
      for(let n=0;n<6;n++)B(door+sign*.85,y+.51,.12+n*.15,.04,.7,.04,trim);
     }
     B(door,y+2.65,.18,2.27,.18,2.04,ink);
     // Level landing across the recessed threshold. Fit equal risers to the path.
     const foot=grade(door,1.58)+.0345;
     const landing=Math.max(foot+.24,grade(door,0)+.24,y+.24);
     for(let n=0;n<4;n++){
      const d=1.26-n*.32,top=foot+(landing-foot)*(n+1)/4;
      const low=Math.min(grade(door,d)-.08,top-.08);
      B(door,(top+low)/2,d,1.68,top-low,.32,'#aba49a');
     }
     const sill=Math.min(grade(door,-.38)-.08,landing-.1);
     B(door,(landing+sill)/2,-.37,1.62,landing-sill,1.02,'#aba49a');
     for(let n=0;n<5;n++){
      const d=1.58+.43*n;
      B(door,grade(door,d)+.012,d,1.55,.045,.417,'#b3aca1');
     }
    }
    const bays=Math.max(3,Math.round(L/3.25));
    function pane(a,c,lo,hi){
     const u=(a+c)/2,v=(lo+hi)/2,w=c-a,H=hi-lo;
     glassSheet(point(a,lo,-.085),point(c,lo,-.085),H);
     for(const edge of [a-.04,c+.04])band(edge,v,.02,.08,H+.16,.085,trim);
     for(const edge of [lo-.04,hi+.04])band(u,edge,.02,w,.08,.085,trim);
     band(u,v,-.055,.045,H,.06,trim);
     band(u,v+.13,-.055,w,.045,.06,trim);
     band(u,lo-.085,.06,w+.27,.09,.25,trim);
    }
    for(let f=0;f<2;f++){
     const bottom=f?y+2.69:y-1,top=f?t:y+2.69;
     const openings=[];
     if(!k&&!f)openings.push([door-.88,door+.88,bottom,y+2.62,true]);
     for(let n=0;n<bays;n++){
      const u=L*(n+.5)/bays,v=y+1.52+f*2.66;
      if(!k&&!f&&Math.abs(u-door)<1.55)continue;
      openings.push([u-.565,u+.565,v-.775,v+.775,false]);
     }
     let start=0;
     for(const [a,c,lo,hi,entry] of openings.sort((a,b)=>a[0]-b[0])){
      fill(start,a,bottom,top);
      if(!entry){fill(a,c,bottom,lo);pane(a,c,lo,hi)}
      fill(a,c,hi,top);
      start=c;
     }
     fill(start,L,bottom,top);
    }
    band(L/2,t,.05,L+.32,.23,.38,ink);
    band(.07,(t+y)/2,.025,.15,t-y,.08,trim);
    if(!rear&&k%2===0){
     const a=L/2-.375,c=L/2+.375,lo=t+.575,hi=t+1.725;
     const shoulder=t+3.15*a/(L/2);
     for(const d of [0,-.18]){
      const P=(u,h)=>point(u,h,d);
      const skin=(...pts)=>(pts.length===3?tri:quad)(...(d?pts.reverse():pts),wall);
      skin(P(0,t),P(a,t),P(a,shoulder));
      skin(P(c,t),P(L,t),P(c,shoulder));
      skin(P(a,shoulder),P(c,shoulder),P(L/2,t+3.15));
      for(const [low,high] of [[t,lo],[hi,shoulder]])
       skin(P(a,low),P(c,low),P(c,high),P(a,high));
     }
     for(const u of [a,c])band(u+(u===a?-.025:.025),(lo+hi)/2,-.09,.05,hi-lo,.18,trim);
     pane(a,c,lo,hi);
    }
   });
   const corners=r.map(([x,z])=>[x,t+.08,z]);
   if(rear){
    const peak=[0,t+2.4,0];
    for(const [x,z] of r){peak[0]+=x/4;peak[2]+=z/4}
    corners.forEach((a,k)=>tri(a,peak,corners[(k+1)%4],k%2?'#73544e':roof));
   }else{
    const ridge=[0,2].map(k=>face(sides[k]).p(sides[k].l/2,t+3.15,0));
    quad(corners[0],corners[3],ridge[1],ridge[0],roof);
    quad(ridge[0],ridge[1],corners[2],corners[1],'#805951');
    B(W*.82,t+1.26,-4.1,.61,3.55,.72,'#c4ae90');
    B(W*.82,t+3.07,-4.1,.75,.17,.86,ink);
   }
   // Front planting stays clear of the walkway.
   for(let n=0;n<9;n++){
    const u=W*.49+n*W*.055,d=1.18+.12*Math.cos(n),g=grade(u,d);
    B(u,g,d,.46,.1,.96,'#755942');
    for(let m=0;m<25;m++){
     const a=m*2.4,x=u+.37*Math.sin(a),z=d+.42*Math.cos(a);
     tri(p(x-.17,g,z),p(x+.17,g,z+.08),p(u+.19*Math.sin(a),g+.73+.28*Math.cos(m+n),d+.24*Math.cos(a)),['#455528','#738144','#556937'][m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'carleton-'+way,height,draw,blockedAt});
 });
}
