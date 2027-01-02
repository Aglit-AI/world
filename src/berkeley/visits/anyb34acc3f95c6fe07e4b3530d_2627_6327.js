// Carleton St. OSM contributors, Google aerial and January 2018 Street View.
// Heights, obscured bays, rear elevations and planting depths inferred.
// 418003481 retained as stock: insufficient street evidence.
import {installed,replaceDefault} from "../outline.js";
import {surface} from "../../worlds/earth/regions/us/berkeley/campusMasonry.js";

const row=[
 [418003475,6.1,[[3380,2954],[3364,2957],[3359,2929],[3375,2926]]],
 [418003478,6.9,[[3408,2949],[3389,2952],[3384,2921],[3403,2918]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 row.forEach(([way,height,pins],hip)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i+u/4096-frame.ox)*frame.span,z-(j+v/4096-frame.oz)*frame.span)<.85));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    "part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor".split(" ").some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,dx:(a-x)/w,dz:(b-z)/w};
  });
  const W=edges[0].w,door=W*(hip?.38:.23),yard=hip?6:4.7;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,dx,dz,w},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.12||u>w+.12)return false;
    if(k)return Math.abs(d)<.14;
    const gap=Math.abs(u-door);
    return Math.abs(d)<.14&&gap>.84||Math.abs(d-yard)<(hip?.12:.48)&&gap>.98||
     Math.abs(gap-1.18)<.12&&d>0&&d<2.1;
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,y=b.base,t=b.eave;
   const trim=hip?"#f6ebd6":"#407360",wall=hip?"#dedbd1":"#ad7956",wood="#895f45";
   const side=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=side(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Two-sided interior slabs follow the actual four corners.
   for(const level of [y,y+3.03,t]){
    const slab=ring.map(([x,z])=>[x,level,z]);
    for(const [a,c,d] of [[0,1,2],[0,2,3]]){
     if(level<t)tri(slab[d],slab[c],slab[a],"#aa8c6b");
     if(level>y)tri(slab[a],slab[c],slab[d],"#e6dfce");
    }
   }
   edges.forEach((edge,k)=>{
    const {band:F,p:point}=side(edge),w=edge.w;
    function panel(a,c,low,high){
     if(c<=a||high<=low)return;
     F((a+c)/2,(low+high)/2,-.09,c-a,high-low,.18,wall);
     if(!hip)for(let v=y+.12;v<high-.01;v+=.18)
      if(v>low+.01)F((a+c)/2,v,.008,c-a,.019,.025,"#835a44");
    }
    F(w/2,t-.07,0,w+.32,.18,.48,trim);
    F(w/2,y+3.03,.04,w,.14,.18,trim);
    for(let level=0;level<2;level++){
     const bays=k?(k===2?[.22,.72]:[.14,.38,.63,.86]):hip?(level?[.2,.5,.8]:[.15,.72]):level?[.5]:[.69];
     const low=level?y+3.03:y-1,high=level?t:y+3.03;
     const v=y+1.67+level*3.02,width=k?1.14:hip?1.48:level?1.95:2.65;
     const cuts=bays.map(f=>({left:f*w-width/2,right:f*w+width/2}));
     if(!k&&!level)cuts.push({left:door-.84,right:door+.84,entry:true});
     let cursor=0;
     for(const {left,right,entry} of cuts.sort((a,b)=>a.left-b.left)){
      panel(cursor,left,low,high);
      cursor=right;
      if(entry){panel(left,right,y+2.5,high);continue}
      const sill=v-.725,head=v+.725,a=(left+right)/2;
      panel(left,right,low,sill);
      panel(left,right,head,high);
      glassSheet(point(left,sill,-.095),point(right,sill,-.095),head-sill);
      for(const jamb of [left,right])F(jamb,v,-.035,.09,1.61,.19,trim);
      F(a,head+.04,-.035,width+.18,.09,.19,trim);
      F(a,sill-.05,.015,width+.28,.1,.29,trim);
      const divisions=!k&&!hip&&!level?3:2;
      for(let m=1;m<divisions;m++)
       F(left+width*m/divisions,v,-.07,.044,1.45,.055,"#f6f1df");
      F(a,v+.34,-.07,width,.045,.055,trim);
     }
     panel(cursor,w,low,high);
    }
   });
   const roof=ring.map(([x,z])=>[x,t,z]);
   const ridge=(k,d)=>side(edges[k]).p(edges[k].w/2,t+(hip?2:1.64),-d);
   const A=ridge(0,hip?3.5:0),C=ridge(2,hip?3.5:0);
   for(let k=0;k<4;k++)tri(roof[k],k<2?A:C,roof[(k+1)%4],k%2?"#565c62":hip?"#737981":wall);
   tri(roof[1],A,C,"#515963");tri(roof[3],C,A,"#63696e");
   if(!hip)for(let n=0;n<9;n++)B(W/2,t+.16*n,.02,W*(1-.1*n),.025,.05,wood);
   B(door,y+2.57,.84,2.86,.2,2.1,trim);
   for(const s of [-1,1]){
    const a=door+s*1.18,g=grade(a,1.65);
    B(a,(g+y+2.53)/2,1.65,.16,y+2.53-g,.16,trim);
    B(a,y+.92,1,.09,.09,2,trim);
    for(let n=1;n<=9;n++)B(a,y+.45,n*.2,.05,.87,.05,trim);
    B(door+s*.88,y+1.25,0,.12,2.5,.3,trim);
   }
   for(let n=0;n<16;n++){
    const d=(n+.5)*yard/16,g=grade(door,d);
    B(door,g-.047+Math.max(0,y-g)*Math.max(0,1-n/5),d,1.95,.11,yard/16+.02,"#b7afa2");
   }
   for(let a=.1;a<W;a+=.19){
    if(Math.abs(a-door)<1.08)continue;
    const g=grade(a,yard);
    if(hip)B(a,g+.87,yard,.165,1.75,.1,wood);
    else{
     const H=1.64+.13*Math.sin(a*8);
     B(a,g+H/2,yard,.24,H,.83,"#536431");
     for(let m=0;m<6;m++){
      const d=yard+.42*Math.cos(m*3.2);
      tri(p(a-.15,g+H*.6,d),p(a+.14,g+H*.71,d+.04),p(a+.1*Math.sin(m),g+H+.15*Math.cos(m+a),d+.08),["#7c903b","#617933","#889945"][m%3]);
     }
    }
   }
   if(hip)for(const [a,c] of [[0,door-1],[door+1,W]])
    B((a+c)/2,grade((a+c)/2,yard)+1.76,yard,c-a,.11,.16,"#664731");
  }
  replaceDefault(cell,h,{id:"carleton-"+way,height,draw,blockedAt});
 });
}
