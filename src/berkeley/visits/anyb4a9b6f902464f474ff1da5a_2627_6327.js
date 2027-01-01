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
const ink='#302d2b',glass='#425961',cream='#f3e6ce',brick='#994f39',steel='#666b68';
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
   const roof=r.map(([x,z])=>[x,t-.22,z]);
   const triangles=cafe?[[0,1,2],[0,2,3],[0,3,5],[3,4,5]]:[[0,1,2],[0,2,3]];
   for(const q of triangles)kit.tri(...q.map(k=>roof[k]),cafe?'#aba295':'#676965');
   function sash(F,u,v,w,h,d){
    F(u,v,d,w+.16,h+.16,.12,cream);
    F(u,v,d+.08,w,h,.06,glass,'pane');
    F(u,v,d+.13,.06,h,.05,cream);
    F(u,v-h/2-.05,d+.1,w+.24,.09,.27,cream);
   }
   edges.forEach((e,k)=>{
    const {band:F}=face(e),l=e.l;
    F(l/2,t,-.04,l+.07,.12,.29,apt?steel:cream);
    if(!k)return;
    F(l/2,(t+y-2)/2,-.105,l,t-y+2,.21,wall);
    if(apt&&l>15){
     F(l/2,t-.3,.14,l,.15,.6,steel);
     for(let a=2;a<l-1;a+=3.65){
      sash(F,a,t-1.85,1.49,1.32,.04);
      sash(F,a,y+1.8,1.3,1.19,.04);
     }
    }
    if(!n&&k===3){
     for(let a=0;a<2;a++){
      const u=l-1.48-a*2.68;
      F(u,y+2.19,.03,2.35,3.46,.08,glass,'pane');
      F(u,y+3.11,.35,2.65,.14,.8,steel);
      F(u,y+1.83,.1,.07,2.55,.08,ink);
     }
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
    B(u,(top+t)/2,-.11,bay,t-top,.22,wall);
    for(const s of [-1,1]){
     const a=u+s*(bay-.22)/2;
     B(a,f+.64,-.07,.22,4.08,.3,cafe?brick:wall);
     if(cafe)for(let m=0;m<24;m++)B(a,f+.12*m,.086,.22,.013,.02,'#d19b80');
    }
    const open=doors.includes(u);
    if(open){
     for(const s of [-1,1]){
      B(u+s*.81,f+1.33,-.36,.095,2.7,.8,cafe?brick:ink);
      B(u+s*(w/4+.405),f+1.25,-.08,w/2-.81,2.86,.13,apt?cream:glass);
     }
     B(u,f+2.54,-.38,1.62,.28,.79,ink);
     for(let a=0;a<3;a++)B(u,f+.035*a-.055,-.14-a*.25,1.54,.11,.25,steel);
    }else{
     B(u,f-.22,-.09,w,1.32,.2,apt?cream:ink);
     B(u,f+1.56,-.075,w,2.24,.12,apt?'#aaa295':glass,'pane');
     for(let a=-1;a<=1;a++)B(u+a*w/4,f+1.56,.015,.06,2.24,.09,ink);
    }
    if(!n){
     B(u,top+.55,.015,w,1.05,.1,glass,'pane');
     for(let a=-2;a<=2;a++)B(u+a*w/5,top+.55,.09,.05,1.08,.06,ink);
     B(u,top,.45,w+.2,.15,1.12,'#979999');
    }else{
     if(apt)B(u,t-1.8,.05,bay,2.25,.16,'#704b38');
     sash(B,u,t-1.99,apt?2.14:1.44,1.45,.15);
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
