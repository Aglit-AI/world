// North side of Hearst. OSM contributors (front corners in metres from
// 37.874,-122.268), Esri World Imagery and March 2025 Google Street View.
// Side and rear windows, planting species, depths and elevations inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const row=[
 [309530886,-12.4,-9,-24,-7.9,18,8.6,'#bd996e',2.05,4.1],
 [309530884,2.6,-9.9,-10.6,-8.8,25,7.6,'#d4ae7a',1.24,2.45],
 [309530873,16.9,-11.5,3.7,-10.3,30,9.9,'#deb879',.95,.78],
 [309530888,33.7,-12.8,20.8,-10.7,26,9,'#dfcaa9',1.1,.44]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const X=((180-122.268)/360*16384-frame.ox)*frame.span;
 const Z=((1-Math.asinh(Math.tan(37.874*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span;
 row.forEach(([way,e,s,w,t,depth,height,wall,rise,run],n)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   if(Math.abs(Z+s-Math.min(...ring.map(q=>q[1]))-depth)>2.6)continue;
   for(let k=0;k<ring.length;k++){
    const [x,z]=ring[k];
    if(Math.hypot(x-X-e,z-Z-s)>1.25)continue;
    for(const dir of [-1,1]){
     const r=ring.map((_,m)=>ring[(k+dir*m+ring.length)%ring.length]);
     if(Math.hypot(r[1][0]-X-w,r[1][1]-Z-t)<1.25)hits.push({cell,h,r});
    }
   }
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  if(edges.some(q=>q.l<.05))return;
  const W=edges[0].l,c=W/2,g=n===2?1.04:1.21,back=n===2?2.15:1.25;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.16;
    const off=Math.abs(u-c);
    return Math.abs(d)<.16&&off>g||d>=-back&&d<=run&&Math.abs(off-g)<.09||
     Math.abs(d+back)<.12&&off<=g;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,H=b.eave;
   const trim='#f1e5cb',iron=['#486253','#393938','#562f24','#727671'][n];
   const tile=n===0?'#684e45':'#a65034',glass='#39464a';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const top=grade(c,run)+rise,lintel=top+2.55;
   function windowAt(F,u,v,width,h,arched=false){
    const bar=F.band,frame=n===1?'#803e2c':trim;
    bar(u,v,.035,width+.16,h+.16,.09,frame);
    bar(u,v,.09,width,h,.045,glass);
    bar(u,v+.13*h,.13,width,.046,.04,trim);
    for(const m of width>2?[-.27,.27]:[0])bar(u+m*width,v,.14,.055,h,.045,trim);
    bar(u,v-h/2-.07,.12,width+.25,.1,.24,trim);
    if(arched){
     const a=v+h/2;
     for(let m=0;m<12;m++){
      const pt=(j,r)=>F.p(u+r*Math.cos(j*Math.PI/12),a+r*Math.sin(j*Math.PI/12),.1);
      tri(F.p(u,a,.1),pt(m,width/2),pt(m+1,width/2),glass);
      tri(pt(m,width/2),pt(m,width/2+.085),pt(m+1,width/2+.085),trim);
      tri(pt(m,width/2),pt(m+1,width/2+.085),pt(m+1,width/2),trim);
     }
    }
   }
   edges.forEach((edge,k)=>{
    const F=face(edge),A=F.band,L=edge.l;
    function panel(lo,hi,bottom=y-1){
     A((lo+hi)/2,(bottom+H)/2,-.1,hi-lo,H-bottom,.2,wall);
    }
    if(k){
     panel(0,L);
     const count=Math.floor(L/3.7);
     for(let j=0;j<count;j++)for(const v of [H-1.72,H-4.78])
      windowAt(F,(j+.5)*L/count,v,1.24,1.29);
    }else{
     panel(0,c-g);panel(c+g,W);panel(c-g,c+g,lintel);
    }
    A(L/2,H-.09,.015,L,.18,.34,n===1?'#904936':trim);
    if(n!==0)A(L/2,H-.42,.01,L,.095,.26,wall);
    // Flat roof follows even the stepped rear walls.
    if(n!==0)tri(p(c,H-.08,-depth*.48),F.p(0,H-.08,0),F.p(L,H-.08,0),'#cdc8bd');
   });
   for(const sign of [-1,1]){
    const u=c+sign*g;
    B(u,(lintel+y-.7)/2,-back/2,.18,lintel-y+.7,back,wall);
    B(u,(top+lintel)/2,.14,.23,lintel-top,.32,n===2?wall:trim);
    if(n===2){
     B(c+sign*W*.309,y+1.44,.05,W*.336,2.8,.18,'#ad7449');
     B(c+sign*W*.309,y+1.38,.16,W*.306,2.49,.09,'#d7ab76');
     for(const f of [.115,.255,.409]){
      windowAt(face(edges[0]),c+sign*W*f,H-2.05,f===.115?.62:1.1,1.47,f!==.115);
      windowAt(face(edges[0]),c+sign*W*f,H-5.04,f===.115?.62:1.1,1.42);
     }
    }else{
     for(const v of [H-1.83,H-4.88])windowAt(face(edges[0]),c+sign*W*.324,v,W*.226,1.42);
     if(n!==1)windowAt(face(edges[0]),c+sign*W*.324,y+1.17,1.64,.93);
    }
   }
   windowAt(face(edges[0]),c,H-1.86,n===2?1.13:2.56,n===0?.79:1.34,n===2);
   B(c,lintel+.11,.19,2*g+.65,.22,.53,trim);
   B(c,top+1.25,-back,2*g,2.59,.14,'#553623');
   for(const side of [-1,1])B(c+side*.42,top+1.36,-back+.09,.69,1.7,.08,glass);
   if(n>=2){
    // Curved soffit with an empty centre above the stair.
    for(let j=0;j<24;j++){
     const u=(j+.5)/12-1,h=(1-Math.sqrt(1-u*u))*(n===2?1:.42)+.015;
     B(c+g*u,lintel-h/2,-.08,g/12+.005,h,.64,wall);
    }
   }
   const steps=Math.ceil(rise/.165),stride=(run+back-.42)/steps;
   for(let m=0;m<steps;m++){
    const d=run-(m+.5)*stride,v=top-rise+(m+1)*rise/steps;
    B(c,v-.11,d,2*g,.22,stride+.01,n===1?'#93918c':'#a15340');
    B(c,v-.025,d+stride/2,2*g,.05,.04,'#d3b197');
    for(const side of [-1,1]){
     const u=c+side*(g-.09);
     B(u,v+.43,d,.041,.86,.041,iron);

    }
   }
   // Sloped iron handrails, continuous over the individual risers.
   for(const side of [-1,1]){
    const u=c+side*(g-.09);
    const corners=[[-.035,0],[.035,0],[.035,.065],[-.035,.065]];
    const end=(i,upper)=>p(u+corners[i][0],top+.9+corners[i][1]-(upper?0:rise),
                           upper ? .42-back : run);
    for(let i=0;i<4;i++){
     const j=(i+1)%4;
     tri(end(i,0),end(j,0),end(j,1),iron);
     tri(end(i,0),end(j,1),end(i,1),iron);
    }
   }
   if(n===2){
    // Central Juliet balcony and stepped stucco panels on the tiled facade.
    B(c,H-2.94,.25,1.79,.13,.55,trim);
    for(let j=-6;j<=6;j++)B(c+j*.134,H-2.56,.51,.026,.77,.028,iron);
    for(const v of [H-2.88,H-2.18])B(c,v,.51,1.71,.04,.04,iron);
    for(const s of [-1,1])for(const f of [.255,.409]){
     const u=c+s*W*f;
     B(u,H-3.54,.071,1.17,1.18,.16,'#c79e65');
     B(u,H-3.54,.17,1.04,1.04,.07,wall);
     for(const a of [-1,1]){
      B(u+a*.34,H-3.54,.24,.32,.061,.09,trim);
      B(u,H-3.54+a*.34,.24,.061,.32,.09,trim);
     }
     B(u,H-3.54,.23,.29,.29,.13,'#d1a970');
    }
   }
   if(n===3){
    for(const s of [-1,1]){
     B(c+s*(g+.35),top+1.38,.17,.26,3.04,.4,trim);
     B(c+s*(g+.35),top+.06,.23,.44,.67,.48,wall);
     for(let j=0;j<4;j++)B(c+s*(g+.52),top+.64+j*.55,.12,.2,.24,.28,trim);
    }
    B(c,lintel+.35,.19,3.75,.15,.66,trim);
    for(let i=0;i<=6;i++)B(.25+(W-.5)*i/6,H-.41,.1,.13,.48,.15,trim);
    B(c,H-.68,.1,W,.09,.16,trim);
   }
   if(n===0){
    for(const s of [-1,1]){
     B(c+s*g,top+1.19,.52,.24,2.52,.24,trim);
     B(c+s*g,top+.11,.52,.37,.31,.37,trim);
    }
    B(c,lintel+.19,.38,3.54,.24,1.25,trim);
    B(c,lintel+.46,.37,3.18,.29,1.12,wall);
   }
   B(c,top-.09,-back+.21,2*g,.18,.44,'#ae7861');
   function hip(a,l,d,q,v,rise,color){
    const corners=[[a,d],[l,d],[l,q],[a,q]].map(([u,z])=>p(u,v,z));
    const inset=Math.min(l-a,d-q)/2;
    const ridge=(u,z)=>p(u,v+rise,z);
    const A=ridge(a+inset,d-inset),C=ridge(l-inset,q+inset);
    for(let i=0;i<4;i++){
     const tip=i===0||i===3?A:C;
     tri(corners[i],corners[(i+1)%4],tip,color);
    }
    tri(A,C,corners[1],color);tri(C,A,corners[3],color);
   }
   if(n===0)hip(-.32,W+.32,.39,-depth-.35,H,1.68,tile);
   if(n===2){
    hip(0,W,.34,-3.21,H,.74,tile);
    hip(c-1.55,c+1.55,.94,-.36,lintel+.24,.59,tile);
    for(let u=c-1.5;u<c+1.5;u+=.16)B(u,lintel+.25,.91,.11,.13,.23,'#c36b48');
   }
   if(n!==0)for(const s of [-1,1])B(c+s*1.69,H+.14,-depth*.51,1.18,.44,1.34,'#847e75');
   for(const side of [-1,1]){
    const u=c+side*(g+(c-g)/2),d=run/2;
    B(u,grade(u,d)+.015,d,c-g-.25,.065,run,n===2?'#c3b595':'#808343');
    if(n>1)continue;
    for(let j=0;j<5;j++){
     const a=u+.72*(j-2),z=.6+.48*(j%2),v=grade(a,z);
     for(let m=0;m<28;m++){
      const angle=m*2.4,x=.49*Math.cos(angle),q=.47*Math.sin(angle);
      tri(p(a+x,v+.07,z+q),p(a+x*.7-q*.5,v+.08,z+q*.7+x*.5),
       p(a+x*.54,v+.54+.21*Math.sin(m*7),z+q*.54),['#536336','#798344','#43522e'][m%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'hearst-'+way,height,draw,blockedAt});
 });
}
