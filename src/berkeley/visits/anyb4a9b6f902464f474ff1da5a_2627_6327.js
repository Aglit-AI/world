// Telegraph at Dwight. OSM contributors, Esri aerial and March 2025 Street View.
// Depths, side windows, grades between samples and roof equipment inferred.
// Existing street tree survey owns the public sidewalk trees.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [[3627,2274],[3619,2222],[3645,2218],[3653,2270]],
 [[3673,2267],[3653,2270],[3649,2245],[3652,2245],[3649,2225],[3666,2222]],
 [[3722,2253],[3696,2257],[3682,2174],[3708,2169]]
];
const protectedKeys='part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor authored protected'.split(' ');
const ink='#302d2b',cream='#f3e6ce',brick='#994f39',steel='#666b68';
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach((pins,n)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const r=pts.map(([x,z])=>ring.find(([a,b])=>Math.hypot(x-a,z-b)<.84));
   if(!r.every(Boolean)||new Set(r).size!==pins.length)continue;
   if(ring.every(([x,z])=>r.some(([a,b],k)=>{
    const [c,d]=r[(k+1)%r.length],l=Math.hypot(c-a,d-b);
    return Math.abs((x-a)*(d-b)-(z-b)*(c-a))<.64*l&&
      Math.hypot(x-a,z-b)+Math.hypot(x-c,z-d)<l+.65;
   })))hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||protectedKeys.some(k=>h[k])||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,N=[5,3,3][n],bay=W/N;
  const doors=[ [1,3,4],[2],[1] ][n].map(k=>(k+.5)*bay);
  const apt=n===2,cafe=n===1,height=[5.35,7.65,7.1][n];
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.09||u>l+.09)return false;
    if(k)return Math.abs(d)<.15;
    const gap=Math.min(...doors.map(v=>Math.abs(u-v)));
    if(apt&&Math.abs(d-1.3)<.09&&gap>1.2)return true;
    return Math.abs(d)<.15&&gap>.81||d>-.78&&d<.08&&Math.abs(gap-.81)<.09;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   const floor=u=>{const [x,,z]=p(u,0,.12);return kit.ground(x,z)};
   const wall=cafe?'#be5744':apt?'#f4eee1':'#e7d5af';
   const {glassSheet}=kit;
   const triangles=cafe?[[0,1,2],[0,2,3],[0,3,5],[3,4,5]]:[[0,1,2],[0,2,3]];
   function deck(level,color,down=false){
    const corners=r.map(([x,z])=>[x,level,z]);
    for(const [a,b,c] of triangles)kit.tri(corners[a],corners[down?c:b],corners[down?b:c],color);
   }
   deck(t-.22,cafe?'#aba295':'#676965');
   deck(t-.26,cream,true);
   deck(y+.01,'#ac9983');
   if(n){
    deck(t-3.2,'#ad957b');
    deck(t-3.31,cream,true);
   }
   // All dimensions are in the wall's local frame. No sheet spans a door.
   function strip(F,a,b,sill,head,color=wall){
    if(b>a&&head>sill)F((a+b)/2,(sill+head)/2,-.11,b-a,head-sill,.22,color);
   }
   function pane({band:F,p:at},a,b,sill,head,count,color){
    const h=head-sill,w=b-a;
    glassSheet(at(a,sill,-.105),at(b,sill,-.105),h);
    for(let j=0;j<=count;j++)F(a+w*j/count,(head+sill)/2,-.045,.052,h,.14,color);
    for(const v of [sill,head])F((a+b)/2,v,-.04,w,.06,.16,color);
   }
   function sash(side,left,right,low,high,u,v,w,h,color){
    const F=side.band,a=u-w/2,b=u+w/2,s=v-h/2,c=v+h/2;
    strip(F,left,a,low,high,color);
    strip(F,b,right,low,high,color);
    strip(F,a,b,low,s,color);
    strip(F,a,b,c,high,color);
    pane(side,a,b,s,c,2,cream);
    F(u,s-.05,.04,w+.18,.09,.27,cream);
   }
   edges.forEach((e,k)=>{
    const side=face(e),F=side.band,l=e.l;
    F(l/2,t,-.04,l+.07,.12,.29,apt?steel:cream);
    if(!k)return;
    if(apt&&l>15){
     F(l/2,t-.3,.14,l,.15,.6,steel);
     const bays=Math.max(1,Math.round(l/3.65));
     for(let j=0;j<bays;j++){
      const left=j*l/bays,right=(j+1)*l/bays,u=(left+right)/2;
      sash(side,left,right,t-3.2,t,u,t-1.85,1.49,1.32,wall);
      sash(side,left,right,y-2,t-3.2,u,y+1.8,1.3,1.19,wall);
     }
    }else if(n||k!==3)strip(F,0,l,y-2,t);
    if(!n&&k===3){
     let end=l;
     for(let a=0;a<2;a++){
      const u=l-1.48-a*2.68,left=u-1.175,right=u+1.175;
      strip(F,right,end,y-2,t);
      strip(F,left,right,y-2,y+.46,ink);
      strip(F,left,right,y+3.92,t);
      pane(side,left,right,y+.46,y+3.92,2,ink);
      F(u,y+3.11,.35,2.65,.14,.8,steel);
      end=left;
     }
     strip(F,0,end,y-2,t);
     // Abstract color bands at the mural end of Dwight.
     F(2.14,y+2.35,.05,3.78,3.2,.07,cream);
     ['#d36332','#e5ac3e','#438961','#326985','#644e78'].forEach((c,a)=>{
      const u=.39+a*.64;
      kit.quad(...[[u,3.7],[u+.6,3.7],[u+1.18,1],[u+.58,1]].map(([s,v])=>face(e).p(s,y+v,.1)),c);
     });
    }
   });
   for(let k=0;k<N;k++){
    const u=(k+.5)*bay,f=floor(u),top=f+2.68,w=bay-.44;
    const left=k*bay,right=(k+1)*bay,a=u-w/2,c=u+w/2;
    for(const s of [-1,1]){
     const v=u+s*(bay-.22)/2;
     B(v,(y-2+top)/2,-.07,.22,top-y+2,.3,cafe?brick:wall);
     if(cafe)for(let m=0;m<23;m++)B(v,f+.12*m,.086,.22,.013,.02,'#d19b80');
    }
    if(doors.includes(u)){
     for(const s of [-1,1]){
      B(u+s*.81,f+1.33,-.36,.095,2.7,.8,cafe?brick:ink);
      const lo=s<0?a:u+.81,hi=s<0?u-.81:c;
      if(apt)strip(B,lo,hi,y-2,top,cream);
      else{
       strip(B,lo,hi,y-2,f+.18,ink);
       pane(face(edges[0]),lo,hi,f+.18,top,1,ink);
      }
     }
     B(u,f+2.54,-.38,1.62,.28,.79,ink);
     for(let j=0;j<3;j++)B(u,f+.035*j-.055,-.14-j*.25,1.54,.11,.25,steel);
    }else if(apt){
     // Closed garage panels below the apartment windows.
     strip(B,a,c,y-2,top,'#aaa295');
     for(let j=1;j<6;j++)B(u,f+j*.44,.01,w,.023,.03,steel);
    }else{
     strip(B,a,c,y-2,f+.44,ink);
     pane(face(edges[0]),a,c,f+.44,top,4,ink);
    }
    if(!n){
     strip(B,left,a,top,t);
     strip(B,c,right,top,t);
     strip(B,a,c,top+1.05,t);
     pane(face(edges[0]),a,c,top,top+1.05,6,ink);
     B(u,top,.45,w+.2,.15,1.12,'#979999');
    }else{
     strip(B,left,right,top,t-3.2);
     sash(face(edges[0]),left,right,t-3.2,t,u,t-1.99,apt?2.14:1.44,1.45,apt?'#704b38':wall);
    }
   }
   const front=edges[0];
   if(cafe){
    B(W/2,y+3.87,.15,W-.62,.88,.25,cream);
    B(W/2,y+3.15,.63,W-.44,.43,1.41,'#b05637');
    B(W/2,y+2.9,1.3,W-.44,.27,.1,'#934427');
    kit.signs?.push({name:'BONGO BURGER',engraved:true,light:true,theme:{tint:'#274893'},
     projection:.31,plaque:y+3.86,letterHeight:.43,front:{a:front.x,c:front.z,nx:front.dz,nz:-front.dx,l:W}});
    for(const u of [.21,W-.21])B(u,y+height/2,.09,.39,height,.44,brick);
   }
   if(apt){
    B(W/2,t,.44,W+.58,.19,1.24,steel);
    B(W/2,t-3.06,.4,W,.53,1.13,cream);
    for(const s of [-1,1]){
     const w=W/2-1.2,u=W/2+s*(1.2+w/2);
     for(let a=0;a<w;a+=.17){
      const v=u-w/2+a;
      B(v,floor(v)+.75,1.3,.039,1.56,.04,ink);
     }
     for(const v of [.24,1.42])B(u,floor(u)+v,1.3,w,.065,.075,ink);
    }
   }
   if(!n)for(const u of [4,9,16,21]){
    B(u,t+.03,-4,1.12,.5,1.17,'#a6a399');
    B(u,t+.3,-4,.76,.04,.82,steel);
   }
  }
  replaceDefault(cell,h,{id:'telegraph-'+(43047371+n),height,draw,blockedAt});
 });
}
