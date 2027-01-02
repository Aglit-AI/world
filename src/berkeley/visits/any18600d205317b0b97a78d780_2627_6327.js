// Parker Street. OSM corners, Google aerial and Street View (Aug 2022, Mar 2020).
// Side bays, heights, rear outbuilding use and planting depths are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914994,8.85,[[2602,2869],[2574,2874],[2563,2805],[2591,2800]]],
 [819915030,5.65,[[2627,2860],[2605,2863],[2602,2844],[2614,2843],[2614,2840],[2624,2838]]],
 [819915233,3.1,[[2613,2834],[2600,2836],[2597,2815],[2610,2813]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 // Isolated Dev comparison only. Omit this visit, leaving other authors intact.
 if(typeof window!=='undefined'&&window.credentialless===true&&window.name==='world-guest-qa'){
  const page=new URL(window.parent.location.href);
  if(page.origin==='https://world.dev.aglit.ai'&&page.pathname==='/src/guestQA.html'&&
     page.searchParams.get('dev')==='1'&&page.searchParams.get('parker4786')==='original')return;
 }
 sites.forEach(([way,height,pins],index)=>{
  const apt=index===0,house=index===1;
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   if(ring.length<4||ring.length>pins.length)continue;
   const ordered=points.map(([a,b])=>ring.find(([x,z])=>Math.hypot(a-x,b-z)<.95));
   if(!ordered[0]||!ordered[1]||new Set(ordered.filter(Boolean)).size!==ring.length)continue;
   const start=ring.indexOf(ordered[0]),n=ring.length;
   const step=ring[(start+1)%n]===ordered[1]?1:-1;
   if(ring[(start+n+step)%n]!==ordered[1])continue;
   matches.push({cell,h,r:ring.map((_,m)=>ring[(start+n+step*m)%n])});
  }
  if(matches.length!==1)return;
  const {cell,h,r}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor entry'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,D=edges.at(-1).l;
  const door=W*(apt?.86:house?.55:.5),half=.55;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(!k&&apt&&Math.abs(u-door)<half&&Math.abs(d+.62)<.12)return true;
    if(!k&&apt&&u>W*.26&&u<W*.51)return Math.abs(d+.48)<.14;
    return u>-.1&&u<l+.1&&Math.abs(d+.09)<.16&&(k!==0||Math.abs(u-door)>half);
   });
  }
  function draw(b,kit){
   const {glassSheet,ground,tri}=kit,y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(edges[0]);
   const wall=apt?'#c7b9a6':house?'#e1dfd6':'#b8b8af',trim='#f2eee2',metal='#504a43';
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const floor=house?2.15:0;
   // A fan from the central kernel follows the small jog in the cottage rear.
   for(const level of apt?[0,2.65,5.72,height]:house?[0,floor,height]:[0,height]){
    const v=y+level,center=p(W/2,v,-D/2);
    edges.forEach(({x,z},k)=>{
     const [a,c]=r[(k+1)%r.length];
     tri(center,[x,v,z],[a,v,c],level===height?'#c8c6bd':'#bda991');
     tri(center,[a,v,c],[x,v,z],'#d8d3c7');
    });
   }
   edges.forEach((edge,k)=>{
    const {band:F,p:q}=face(edge),L=edge.l;
    const holes=[];
    if(!k){
     holes.push([door-half,door+half,house?y+floor:y-.65,y+floor+2.12]);
     for(const s of [-1,1])F(door+s*.58,y+floor+1.05,-.35,.09,2.15,.78,metal);
     F(door,y+floor+2.12,-.35,1.24,.11,.78,trim);
     if(apt){
      holes.push([W*.035,W*.51,y-.65,y+2.46]);
      F(W*.245,y+1.23,-.42,.28,2.46,.52,wall);
      F(W*.13,y+.73,-.1,W*.23,1.66,.26,'#d0cabe');
      F(W*.13,y+1.58,-.1,W*.24,.09,.32,trim);
      F(W*.952,y+.73,.12,W*.094,1.66,.34,'#d0cabe');
      for(let j=0;j<7;j++)F(door-.48+j*.16,y+1.02,-.62,.14,2.04,.08,'#745342');
     }
    }
    const count=k?Math.floor(L/3.2):apt?1:house?2:0;
    for(const level of apt?[2.65,5.72]:[floor])for(let m=0;m<count;m++){
     const u=k?(m+.5)*L/count:W*(apt?.46:m?.81:.22);
     const w=!k&&apt?1.03:1.36,H=apt?2.02:1.48,v=y+level+(apt?.58:.86);
     holes.push([u-w/2,u+w/2,v,v+H]);
     glassSheet(q(u-w/2,v,-.1),q(u+w/2,v,-.1),H);
     for(const s of [-1,1]){
      F(u+s*(w+.08)/2,v+H/2,-.04,.08,H,.24,trim);
      F(u,v+(s>0?H:0),-.04,w+.16,.08,.25,trim);
     }
     F(u,v+H*.38,-.07,w,.052,.08,trim);
     if(!apt)F(u,v+H/2,-.07,.045,H,.08,trim);
    }
    const levels=[...new Set([y-.65,t,...holes.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b);
    for(let m=1;m<levels.length;m++){
     const low=levels[m-1],high=levels[m];
     let left=0;
     function fill(right){
      if(right-left<.001)return;
      F((left+right)/2,(low+high)/2,-.09,right-left,high-low,.18,wall);
      if(apt&&!k)for(let v=y+2.68;v<high;v+=.165)
       if(v>=low)F((left+right)/2,v,.01,right-left,.025,.032,'#998c7b');
     }
     for(const [a,c] of holes.filter(o=>o[2]<high&&o[3]>low).sort((a,b)=>a[0]-b[0])){
      fill(a);left=c;
     }
     fill(L);
    }
    F(L/2,t,.01,L+.12,.16,.32,trim);
   });
   if(apt){
    // Screened stair tower and gate across the covered, at-grade drive.
    for(let n=0;n<4;n++)B(W*(.51+n*.093),y+4.54,.46,.095,9.08,.13,metal);
    for(const v of [2.65,5.72,8.9])B(W*.649,y+v,.46,W*.28,.1,.13,metal);
    for(let n=0;n<3;n++){
     const u=W*(.51+n*.093);
     glassSheet(p(u,y,.43),p(u+W*.093,y,.43),8.92);
    }
    for(let n=0;n<=23;n++)B(W*(.26+.25*n/23),y+1.04,-.48,.036,2.08,.05,metal);
    for(const v of [.17,1.96])B(W*.385,y+v,-.48,W*.25,.07,.07,metal);
    for(let n=0;n<5;n++)B(W*(.12+n*.19),t+.17,-D*.48,.26,.33,.26,'#928f86');
    for(const u of [.14,.68])B(W*u,grade(W*u,2)+.19,2,W*.23,.38,1.12,'#958775');
   }else if(house){
    const ridge=p(W*.5,t+2.3,-D*.5);
    edges.forEach(({x,z},k)=>{
     const [a,c]=r[(k+1)%r.length];
     tri(ridge,[x,t,z],[a,t,c],k%2?'#85898b':'#999c9e');
    });
    const peak=p(door,t+1.04,1.14),back=p(door,t+1.65,-2.6);
    tri(p(door-1.55,t,1.14),p(door+1.55,t,1.14),peak,wall);
    for(const s of [-1,1]){
     const a=p(door+s*1.55,t,1.14),c=p(door+s*1.55,t,-2.6);
     tri(peak,a,c,'#757879');tri(peak,c,back,'#757879');
    }
    B(door,y+floor-.1,.76,2.8,.2,1.55,wall);
    const start=grade(door,4.85),rise=(y+floor-start)/13;
    for(let m=0;m<13;m++){
     const d=1.65+.265*m,v=y+floor-m*rise;
     B(door,v-.085,d,1.55,.17,.28,'#9b9187');
     for(const s of [-1,1]){
      B(door+s*.74,v+.44,d,.044,.9,.045,metal);
      B(door+s*.74,v+.9,d,.065,.08,.3,metal);
     }
    }
    B(W*.22,grade(W*.22,3)+.015,3,W*.36,.035,5.45,'#70804c');
   }
   if(apt||house){
    // Small planted beds. Retain the district's mature street trees.
    for(let n=0;n<14;n++){
     const u=W*(apt?(n<6?.045+n*.035:.54+(n-6)*.032):.075+n*.021);
     const d=apt?2:1.3+.4*Math.sin(n),v=grade(u,d)+(apt?.37:0);
     for(let j=0;j<9;j++){
      const a=j*2.4+n,h=.56+.22*Math.sin(j+u)+(house?.5:0);
      tri(p(u-.27,v,d+.24*Math.sin(a)),p(u+.31*Math.cos(a),v+h,d+.3*Math.sin(a)),
          p(u+.28,v,d-.22*Math.cos(a)),['#53642d','#708338','#859242'][j%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-'+way,height,draw,blockedAt});
 });
}
