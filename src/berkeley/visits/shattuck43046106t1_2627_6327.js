// OSM rings, Esri World Imagery, Google panoramas 6sYQpE6Q8LfCVDgNKbBMQA
// and 2WeymDYq440_Me9L_gR9hg (Oct 2025). Heights, rear walls, side
// fenestration, tree species and recess depths inferred. Retain public paving.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [43046106,7.1,[[1881,2381],[1883,2420],[1806,2433],[1799,2395]]],
 [43046104,14.8,[[1891,2490],[1897,2559],[1819,2572],[1807,2504]]]
];
function edges(r){
 return r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%4],L=Math.hypot(u-x,v-z);
  return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
 });
}
function shell(id,height,w,tall){
 const stone=tall?'#ddc9a4':'#a29a76', cap=tall?'#f2e6cd':'#cdc6aa';
 const metal=tall?'#e2dcca':'#252823', glass=tall?'#647174':'#344043';
 const mid=w[0].L*(tall?.5:.55),a=mid-1.1,c=mid+1.1;
 function blockedAt(x,z){
  return w.some(({x:u,z:v,dx,dz,L},i)=>{
   const s=(x-u)*dx+(z-v)*dz,d=(x-u)*dz-(z-v)*dx;
   if(s<-.08||s>L+.08)return false;
   if(i)return Math.abs(d+.1)<.21;
   return (d>-.36&&d<.1&&(s<a||s>c))||
    (d>-1.16&&d<0&&Math.min(Math.abs(s-a),Math.abs(s-c))<.11);
  });
 }
 function draw(b,kit){
  const {ground,quad}=kit,top=b.eave,roof=top-.42;
  quad(...[3,2,1,0].map(i=>[w[i].x,roof,w[i].z]),tall?'#bdb6a9':'#505252');
  w.forEach(({x,z,dx,dz,L},i)=>{
   const {band}=surface(x,z,dx,dz,kit);
   const foot=Math.min(b.base,ground(x,z),ground(x+dx*L,z+dz*L))-1;
   const y=ground(x+dx*mid,z+dz*mid),head=y+4.55;
   const strip=(l,r,lo,hi,color,d=-.11,t=.22)=>{
    if(r>l&&hi>lo)band((l+r)/2,(hi+lo)/2,d,r-l,hi-lo,t,color);
   };
   strip(0,L,i?foot:head,top,stone);
   strip(0,L,top-.64,top-.45,cap,.09,.43);
   strip(0,L,top-.25,top,tall?'#935d44':'#574638',.12,.55);
   strip(0,L,top,top+.09,cap,.13,.68);
   if(i===2)return;
   if(tall){
    strip(0,L,head,head+.32,cap,.08,.4);
    const count=i?17:16,step=L/count;
    for(let k=0;k<count;k++){
     const m=(k+.5)*step,p=step*.34,end=!i&&(k<3||k>=count-3);
     for(let floor=0;floor<2;floor++){
      const h=top-(floor?4.55:8.55);
      if(!i){
       const post=m-step*.5;
       band(post,h+1.39,.17,.18,3.64,.27,'#e7d3af');
       band(post,h+2.24,.23,.39,.22,.35,cap);
       band(post,h-.17,.23,.36,.25,.32,cap);
       if(!floor)band(m,h+2.92,.045,step*.68,.62,.105,'#cdb897');
      }
      strip(m-p,m+p,h,h+2.22,glass,.035,.08);
      strip(m-p,m+p,h+1.12,h+1.21,metal,.12,.08);
      strip(m-p-.14,m+p+.14,h-.16,h,cap,.13,.28);
      for(const s of [-1,1])band(m+s*(p+.07),h+1.1,.11,.15,2.24,.2,cap);
      if(floor){
       for(let j=-6;j<=6;j++){
        const u=j*p/6,H=Math.sqrt(Math.max(0,p*p-u*u));
        band(m+u,h+2.21+H/2,.04,p/6+.01,H+.03,.09,glass);
        band(m+u,h+2.28+H,.13,p/6+.04,.17,.21,cap);
       }
       if(end){
        band(m,h-.15,.48,step,.24,1.04,cap);
        band(m,h-.49,.39,.22,.53,.69,'#bdac94');
        band(m,h-.34,.61,.29,.19,.69,cap);
        band(m,h+.66,.94,step,.09,.09,metal);
        for(let j=-2;j<=2;j++)band(m+j*step/5,h+.3,.94,.055,.72,.055,metal);
       }
      }
     }
    }
    if(!i){
     for(const origin of [0,L-step*3]){
      const edge=origin===0?step*3:origin;
      band(edge,(top+head)/2,.28,.48,top-head,.65,'#e6d4b6');
      band(origin+step*1.5,top+.19,.34,3*step+.57,.54,.94,stone);
      band(origin+step*1.5,top+.54,.38,3*step+.85,.18,1.24,cap);
      band(origin+step*1.5,top+.71,.38,3*step+.92,.16,1.39,'#815340');
      for(let q=0;q<7;q++)band(origin+(q+.5)*step*3/7,top-.07,.55,.22,.39,.6,cap);
     }
     strip(0,L,top-1,top-.89,cap,.15,.39);
     strip(0,L,top-5.16,top-5.01,cap,.12,.26);
    }
    for(let s=.28;s<L;s+=.72)band(s,top-.85,.17,.19,.36,.46,cap);
   }
   if(i)return;
   // The street scatter can be culled independently of the visit.
   // Model the photographed crowns with open space under the branches.
   const {p}=surface(x,z,dx,dz,kit);
   function crown(s,d,H,R){
    const [u,,v]=p(s,0,d),base=ground(u,v);
    const point=(a,b,c)=>p(s+a,base+b,d+c);
    const limb=(A,B,r,t)=>{
     const edge=(q,h,k)=>point(q[0]+h*Math.cos(k),q[1],q[2]+h*Math.sin(k));
     for(let j=0;j<6;j++){
      const f=j*Math.PI/3,g=f+Math.PI/3;
      quad(edge(A,r,f),edge(B,t,f),edge(B,t,g),edge(A,r,g),'#675446');
     }
    };
    limb([0,-.28,0],[.13,H*.39,0],.21,.14);
    for(let j=0;j<8;j++){
     const theta=2.4*j,A=Math.cos(theta)*R*.58,D=Math.sin(theta)*R*.44;
     const Y=H*(.63+.055*(j%4)),r=R*(.48+.05*(j%3));
     limb([.13,H*.32,0],[A,Y,D],.102,.046);
     const q=(k,h,w)=>point(A+r*w*Math.cos(k),Y+h*r,D+r*w*.8*Math.sin(k));
     for(let b=0;b<7;b++){
      const f=b*2*Math.PI/7,g=(b+1)*2*Math.PI/7;
      const leaf=['#48623a','#425d3a','#5a713f','#556c3b'][j%4];
      kit.tri(q(f,0,1),q(0,.86,0),q(g,0,1),leaf);
      quad(q(f,-.53,.61),q(f,0,1),q(g,0,1),q(g,-.53,.61),leaf);
      kit.tri(q(g,-.53,.61),q(0,-.66,0),q(f,-.53,.61),'#384e31');
     }
    }
   }
   if(tall)crown(L*.59,4.45,11.5,5.5);
   else{
    crown(-2.45,7.85,10,4.2);
    crown(-.69,3.68,7.2,2.8);
   }
   for(const [l,r] of [[0,a],[c,L]]){
    const n=tall?5:1;
    for(let j=0;j<n;j++){
     const left=l+(r-l)*j/n,right=l+(r-l)*(j+1)/n;
     strip(left,right,foot,y+.57,tall?stone:'#20211f');
     strip(left,right,y+.57,head,glass,-.15,.07);
     const tint=tall?'#93a1a0':'#697f7c';
     strip(left+.26,right-.26,y+.62,y+2.98,tint,-.103,.033);
     strip(left+.26,right-.26,y+.58,y+.76,metal,-.02,.14);
     strip(left+.26,right-.26,y+3.27,y+3.41,metal,-.02,.14);
     if(tall){
      strip(left,right,y+3.96,y+4.13,cap,.04,.13);
      band(left+.15,y+2.26,.19,.2,4.49,.24,cap);
      band(left+.15,y+4.24,.21,.44,.23,.31,cap);
     }else{
      for(let q=0;q<4;q++)band(left+(right-left)*(q+.5)/4,y+3.9,.02,.058,1.28,.11,metal);
      strip(left,right,y+.09,y+.58,'#222522',.05,.13);
     }
     for(const s of [left+.13,right-.13])band(s,y+2.44,.015,.26,4.3,.34,stone);
     strip(left,right,y+3.04,y+3.26,metal,.01,.25);
     const panes=tall?2:6;
     for(let q=1;q<panes;q++)band(left+(right-left)*q/panes,y+2.55,-.04,.07,3.96,.14,metal);
    }
   }
   for(const s of [a,c]){
    const p=s===a?s-.26:s+.26;
    band(p,y+2.43,.14,.53,4.85,.38,stone);
    band(p,y+.32,.16,.57,.64,.41,tall?cap:'#232524');
    band(p,y+4.88,.15,.57,.47,.4,tall?cap:'#70463d');
    band(s,y+1.49,-.88,.12,2.98,.15,metal);
   }
   if(!tall)strip(0,L,head+.54,top-.63,'#d8d1b8',.04,.12);
   for(const s of [a,c])band(s,(foot+head)/2,-.56,.16,head-foot,1.13,stone);
   strip(a,c,y+3.1,head,glass,-.96,.1);
   strip(a,c,y+3,y+3.12,metal,-.53,1.1);
   strip(a-.25,c+.25,head,head+.28,cap,.12,.48);
   if(tall){
    band(L*.46,roof+.3,-22,1.5,.6,18,'#d4dede');
    for(let j=0;j<8;j++)band(L*.46,roof+.62,-14-j*2.3,1.6,.05,.07,metal);
   }else{
    for(let j=0;j<3;j++)band(4+j*5,roof+.24,-32,1.3,.52,1.6,'#93948c');
    // Low raised corner bed and open rail beyond the through walk.
    for(let k=0;k<9;k++){
     const s=-4+k*.64,d=7.4+.13*s*s;
     band(s,y+.21,d,.68,.42,1.44,'#b5aa81');
     band(s,y+.78,d-.56,.69,.06,.06,'#252c23');
     if(k%2===0)band(s,y+.58,d-.56,.07,.44,.07,'#252c23');
     for(let j=-2;j<=2;j++)band(s+j*.09,y+.69,d+j*.13,.13,.68-Math.abs(j)*.19,.16,'#50675b');
    }
   }
  });
 }
 return {id:'shattuck-'+id,height,draw,blockedAt};
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,height,ring],n)=>{
  const points=ring.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const hits=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.94));
   if(r.every(Boolean)&&new Set(r).size===4)hits.set(h,{cell,r});
  }
  if(hits.size!==1)return;
  const [[h,{cell,r}]]=hits;
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return;
  const w=edges(r);
  replaceDefault(cell,h,shell(id,height,w,n));
  const {x,z,dx,dz,L}=w[0];
  for(const [s,d,H] of n?[[L*.59,4.1,11]]:[[L*.46,4.4,9],[-2,7.9,10],[-.6,3.8,7]]){
   const u=x+s*dx+d*dz,v=z+s*dz-d*dx;
   if([...data.cells.values()].some(q=>q.trees?.some(([a,b])=>Math.hypot(u-a,v-b)<3)))continue;
   const owner=data.cells.get(Math.floor(u/128)+','+Math.floor(v/128))??cell;
   owner.trees?.push([u,v,'street',
    {kind:'tree_round_b',visual:'Ulmus parvifolia',height:H,spread:H/8,rise:H/9.18,spray:'tooth',evergreen:false,tint:'#536637'}]);
  }
 });
}
