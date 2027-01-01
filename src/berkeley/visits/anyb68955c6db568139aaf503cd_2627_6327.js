// Carleton St. OSM contributors, Google aerial and panorama RGYDlO20NwXVhyuAw1pIWA.
// West front mostly screened. Heights, obscured bays, planting and rear elevations inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [819914959,[[3167,3049],[3186,3046],[3190,3074],[3170,3076]]],
 [819915245,[[3195,3043],[3216,3040],[3219,3062],[3198,3065]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 lots.forEach(([way,pins],east)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.86));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,U=W*(east?.69:.33),tree=W*(east?.28:.52);
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(k)return u>=-.1&&u<=l+.1&&Math.abs(d)<.15;
    const off=Math.abs(u-U);
    return u>=0&&u<=W&&Math.abs(d)<.15&&off>.86||
     off<.86&&Math.abs(d+.87)<.08||
     Math.abs(off-.86)<.11&&d<0&&d>-.87||
     Math.abs(off-1.55)<.13&&Math.abs(d-1.45)<.14||
     Math.hypot(u-tree,d-3.7)<(east?.16:.35);
   });
  }
  function draw(b,kit){
   const {ground,tri}=kit,y=b.base,t=b.eave;
   const wall=east?'#885644':'#89919b',trim=east?'#596252':'#e9e3d7',dark='#373b39';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const {glassSheet}=kit;
   // Floor plates leave the shell hollow. Keep the original recessed entrance.
   for(const level of [y,y+3.04,t-.18])
    B(W/2,level-.075,-D/2,W-.32,.15,D-.32,'#98775b');
   sides.forEach((s,k)=>{
    const {band:F,p:point}=face(s),L=s.l;
    function panel(a,c,bottom,top){
     if(c<=a||top<=bottom)return;
     F((a+c)/2,(bottom+top)/2,-.11,c-a,top-bottom,.22,wall);
     for(let h=y-.54;h<top-.008;h+=.2)if(h>bottom+.008)
      F((a+c)/2,h,.006,c-a,.015,.014,east?'#663f34':'#68717b');
    }
    function pane(left,right,sill,head,depth){
     glassSheet(point(left,sill,depth),point(right,sill,depth),head-sill);
    }
    // Sweep each storey in facade order so the siding also stops at each jamb.
    for(let f=0;f<2;f++){
     const bottom=f?y+3.04:y-.7,top=f?t:y+3.04;
     const v=y+1.72+f*3.04,bays=k?4:3,openings=[];
     if(!k&&!f)openings.push([U-.86,U+.86,bottom,y+2.65,true]);
     for(let n=0;n<bays;n++){
      const u=L*(n+.5)/bays,w=Math.min(!k&&east&&f?2.16:1.43,L/bays-.38);
      if(!k&&!f&&Math.abs(u-U)<.99+w/2)continue;
      openings.push([u-w/2,u+w/2,v-.855,v+.855,false]);
     }
     let cursor=0;
     for(const [a,c,sill,head,door] of openings.sort((a,b)=>a[0]-b[0])){
      panel(cursor,a,bottom,top);panel(a,c,bottom,sill);panel(a,c,head,top);
      cursor=c;
      if(door)continue;
      const u=(a+c)/2,w=c-a;
      pane(a,c,sill,head,-.115);
      for(const edge of [a,c])F(edge,v,-.067,.095,1.85,.23,trim);
      F(u,head,.015,w+.21,.115,.14,trim);
      F(u,sill,.015,w+.29,.105,.32,trim);
      F(u,v+.14,-.079,w,.058,.061,trim);
      F(u,v,-.079,.055,1.71,.061,trim);
     }
     panel(cursor,L,bottom,top);
    }
    if(!k){
     for(const sign of [-1,1]){
      F(U+sign*.86,y+1.28,-.45,.12,2.75,.9,trim);
      F(U+sign*.78,y+1.22,-.84,.15,2.44,.1,dark);
      F(U+sign*.6275,y+1.55,-.87,.175,.8,.08,'#624235');
     }
     F(U,y+2.5,-.43,1.72,.28,.86,trim);
     F(U,y+.575,-.87,1.43,1.15,.08,'#624235');
     F(U,y+2.075,-.87,1.43,.25,.08,'#624235');
     pane(U-.54,U+.54,y+1.15,y+1.95,-.87);
    }
    F(L/2,t-.08,0,L+.65,.24,.68,trim);
    F(L/2,y+3.12,.04,L,.17,.16,trim);
   });
   const roof=p(W/2,t+2,-D/2),corners=[p(-.4,t,.4),p(W+.4,t,.4),p(W+.4,t,-D-.4),p(-.4,t,-D-.4)];
   for(let k=0;k<4;k++)tri(corners[k],roof,corners[(k+1)%4],k%2?'#504b46':'#605a54');
   if(east){
    // Street View shows a projecting low hip above the attic lights.
    for(const sign of [-1,1])B(W/2+sign*.95,t+.71,-1.37,.35,1.42,1.96,trim);
    B(W/2,t+.38,-.47,1.55,.76,.16,trim);
    B(W/2,t+1.34,-.47,1.55,.16,.16,trim);
    B(W/2,t+1.01,-.47,.07,.5,.12,trim);
    glassSheet(p(W/2-.775,t+.76,-.52),p(W/2+.775,t+.76,-.52),.5);
    B(W/2,t+1.44,-1.36,2.67,.13,2.37,'#504b46');
    const ridge=p(W/2,t+1.96,-1.36);
    const hip=[[-1.34,-.17],[1.34,-.17],[1.34,-2.55],[-1.34,-2.55]].map(([u,d])=>p(W/2+u,t+1.5,d));
    hip.forEach((a,i)=>tri(a,ridge,hip[(i+1)%4],'#61574b'));
   }
   B(U,y+3.08,.85,3.65,.25,1.85,trim);
   for(const sign of [-1,1]){
    B(U+sign*1.55,y+1.43,1.45,.24,3.06,.24,trim);
    B(U+sign*1.55,y+3.68,.84,.09,1,.1,trim);
    B(U+sign*1.55,y+4.16,.86,.1,.1,1.72,trim);
   }
   B(U,y+4.16,1.7,3.5,.11,.11,trim);
   for(let q=-10;q<=10;q++)B(U+q*.165,y+3.68,1.7,.046,.99,.05,trim);
   B(U,y-.11,.32,3.36,.22,2.38,'#aba393');
   for(let q=0;q<5;q++){
    const d=1.66+q*.3,g=grade(U,d),rise=Math.max(.02,(y-g)*(5-q)/6);
    B(U,g+rise/2-.03,d,2,rise+.06,.32,'#aaa396');
   }
   for(let q=0;q<7;q++){
    const d=3.38+q*.64;
    B(U,grade(U,d)-.018,d,1.84,.08,.66,'#beb7aa');
   }
   const base=grade(tree,3.7),H=east?3.15:10.6;
   // Joined, tapered wood in facade coordinates, including the roots on grade.
   const bark=east?'#70533b':'#614838';
   function limb(a,b,r,s){
    const axis=b.map((v,k)=>v-a[k]),len=Math.hypot(...axis);
    const [x,y,z]=axis.map(v=>v/len),l=Math.hypot(x,z);
    const u=l?[z/l,0,-x/l]:[1,0,0],v=[y*u[2],z*u[0]-x*u[2],-y*u[0]];
    const ring=(point,radius)=>Array.from({length:6},(_,i)=>{
     const angle=i*Math.PI/3;
     return p(...point.map((c,k)=>c+radius*(Math.cos(angle)*u[k]+Math.sin(angle)*v[k])));
    });
    const A=ring(a,r),C=ring(b,s);
    for(let i=0;i<6;i++){
     const j=(i+1)%6;
     tri(A[i],A[j],C[i],bark);tri(C[i],A[j],C[j],bark);
    }
   }
   const radius=east?.105:.31;
   const stem=f=>[tree+.015*H*f,base+H*f,3.7-.024*H*f];
   limb(stem(-.025),stem(.065),1.5*radius,radius);
   limb(stem(.065),stem(.44),radius,radius*.71);
   limb(stem(.44),stem(.98),radius*.71,.024);
   for(let i=0;i<6;i++){
    const a=i*1.047,u=tree+radius*2.3*Math.cos(a),d=3.7+radius*2.3*Math.sin(a);
    limb(stem(.035),[u,grade(u,d)-.035,d],radius*.6,.04);
   }
   function cluster(u,v,d,radius,color){
    const top=p(u,v+radius,d),bottom=p(u,v-radius*.7,d);
    const ring=Array.from({length:7},(_,k)=>p(u+Math.cos(k*6.283/7)*radius,v,d+Math.sin(k*6.283/7)*radius));
    ring.forEach((a,k)=>{const c=ring[(k+1)%7];tri(a,top,c,color);tri(c,bottom,a,color)});
   }
   for(let q=0;q<19;q++){
    const a=q*2.4,R=east?1.05*Math.sin((q+3)*Math.PI/24):(1-q/23)*H*.19;
    const f=.52+q*.026,tip=[tree+R*Math.cos(a),base+H*f,3.7+R*Math.sin(a)];
    const fork=stem(f-.19),joint=tip.map((v,k)=>(v+fork[k])*.5);
    joint[1]-=.035*H;
    limb(fork,joint,radius*.31,radius*.16);
    limb(joint,tip,radius*.16,.018);
    const palette=east?['#789340','#657e37','#91a651']:['#385439','#425f40','#304a38'];
    cluster(...tip,east?.56:H*.105,palette[q%3]);
    for(const sign of [-1,1]){
     const end=[tip[0]+sign*H*.084*Math.sin(a),tip[1]+H*.045,tip[2]-sign*H*.084*Math.cos(a)];
     limb(tip,end,.018,.007);
     cluster(...end,east?.33:H*.057,palette[(q+sign+3)%3]);
    }
   }
   for(let q=0;q<9;q++){
    const u=tree+(q%3-1)*.82,d=4.8+Math.floor(q/3)*.82;
    if(Math.abs(u-U)<1.42)continue;
    const g=grade(u,d);
    B(u,g+.03,d,.84,.1,.84,'#63533c');
    cluster(u,g+.37,d,.54,q%2?'#596c33':'#728445');
   }
  }
  replaceDefault(cell,h,{id:'carleton-'+way,height:east?6.52:6.35,draw,blockedAt});
 });
}
