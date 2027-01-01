// OpenStreetMap contributors, OpenFreeMap 20261227 z14; Esri World Imagery;
// SF YIMBY street photograph. Heights, hidden bays, rear surfaces and door
// positions inferred. Keep the surveyed sidewalk, trees and west passage.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {miniature} from '../miniatures.js';
import {sheet} from '../glazing.js';

const sites=[
 [43160296,8.1,[[1809,1594],[1811,1614],[1749,1625],[1746,1605]]],
 [43160299,6.2,[[1811,1614],[1814,1638],[1738,1650],[1738,1667],[1745,1713],[1687,1723],[1685,1709],[1690,1707],[1686,1678],[1675,1645],[1672,1623],[1680,1622],[1679,1615],[1746,1605],[1749,1625]]],
 [43160297,12.9,[[1814,1638],[1821,1701],[1796,1705],[1795,1703],[1785,1705],[1785,1708],[1760,1712],[1750,1648]]]
];
const ivory='#f2dfba',metal='#30353a',gold='#c99850';
function edges(r){
 return r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%r.length],L=Math.hypot(u-x,v-z);
  return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
 });
}
// Horizontal strips follow concavities including the light well.
function deck(r,y,quad,color){
 const zs=[...new Set(r.map(p=>p[1]))].sort((a,b)=>a-b);
 for(let j=1;j<zs.length;j++){
  const a=zs[j-1],b=zs[j],mid=(a+b)/2,lines=[];
  r.forEach(([x,z],i)=>{
   const [u,v]=r[(i+1)%r.length];
   if((v>mid)!==(z>mid))lines.push(t=>x+(u-x)*(t-z)/(v-z));
  });
  lines.sort((f,g)=>f(mid)-g(mid));
  for(let k=0;k<lines.length;k+=2){
   const l=lines[k],h=lines[k+1];
   quad([l(a),y,a],[l(b),y,b],[h(b),y,b],[h(a),y,a],color);
  }
 }
}
function shell(way,r,height){
 const corner=way===43160297,theatre=way===43160299;
 const paint=corner?'#b87345':theatre?'#d9c6ac':'#e8ddc7';
 const walls=edges(r),gates=[];
 function gate(i,t,w){gates.push({i,a:walls[i].L*t,w})}
 if(corner){gate(0,.25,1.8);gate(0,.625,1.8);gate(0,.91,1.8);gate(3,.5,2.1)}
 else if(theatre)gate(0,.5,3.4);
 else {gate(0,.32,1.55);gate(0,.85,1.55)}
 function blockedAt(x,z){
  if(corner){
   const e=walls[0];
   if(Math.hypot(x-e.x-e.L*.55*e.dx-4.2*e.dz,z-e.z-e.L*.55*e.dz+4.2*e.dx)<.56)return true;
  }
  return walls.some(({x:u,z:v,dx,dz,L},i)=>{
   const a=(x-u)*dx+(z-v)*dz,d=(x-u)*dz-(z-v)*dx;
   if(a<-.13||a>L+.13||Math.abs(d)>.18)return false;
   return !gates.some(g=>g.i===i&&Math.abs(a-g.a)<g.w/2-.09);
  });
 }
 function draw(b,kit){
  const {base,eave}=b,{ground,parent,quad}=kit;
  const glass=miniature(),panes=[];
  const curb=Math.max(...gates.map(({i,a})=>{
   const {x,z,dx,dz}=walls[i];return ground(x+a*dx,z+a*dz);
  }));
  const belt=Math.max(base+4.05,curb+3.55);
  deck(r,belt,quad,'#806b58');
  const back=i=>r[i].map((v,k)=>v+.72*(r[0][k]-r[1][k]));
  const top=corner?[...r.slice(0,3),back(2),back(5),...r.slice(5)]:r;
  deck(top,eave,quad,theatre?'#968e7c':'#d7d4ca');
  function wall({x,z,dx,dz,L},i,upper){
   const {band,p}=surface(x,z,dx,dz,kit);
   function rect(a,c,l,h,d,t,col){
    if(c>a&&h>l)band((a+c)/2,(l+h)/2,d,c-a,h-l,t,col);
   }
   function gap(a,c,l,h,door){
    const w=c-a,D=door?.88:.19;
    for(const q of [a,c]){
     band(q,(l+h)/2,-D/2,.09,h-l,D+.06,door?paint:metal);
     band(q,(l+h)/2,.025,.08,h-l,.11,metal);
    }
    rect(a,c,h-.08,h,-D/2,D+.08,metal);
    if(door){
     rect(a,c,h-.53,h-.47,-D,.09,gold);
     rect(a,c,h-.47,h,-D,.06,'#405056');
     return;
    }
    rect(a,c,l,l+.1,-.04,.41,upper?ivory:metal);
    rect(a,c,h-(h-l)*.29,h-(h-l)*.29+.065,-.14,.1,metal);
    const div=Math.ceil(w/1.48);
    for(let j=1;j<div;j++)band(a+w*j/div,(l+h)/2,-.14,.065,h-l,.1,metal);
    panes.push({first:6*panes.length,count:6,glass:true,kind:'clear',estimated:true});
    glass.surface(1,1,(s,t)=>[...p(a+s*w,l+t*(h-l),-D),0x96afba],false);
   }
   if(upper){
    const ornate=corner&&[0,1,5].includes(i);
    const count=corner?(i===0?11:i===1||i===5?3:i===2||i===4?5:0):!theatre&&i===0?4:0;
    if(!count)rect(0,L,belt,eave,-.1,.2,paint);
    else for(let floor=0;floor<(corner?2:1);floor++){
     const row=(eave-belt)/(corner?2:1),bottom=belt+floor*row;
     const lo=bottom+.74,hi=bottom+row-.68;
     for(let j=0;j<count;j++){
      const a=j*L/count,c=(j+1)*L/count,m=(a+c)/2,w=Math.min(1.32,(c-a)*.53);
      rect(a,c,bottom,lo,-.1,.2,paint);rect(a,c,hi,bottom+row,-.1,.2,paint);
      rect(a,m-w/2,lo,hi,-.1,.2,paint);rect(m+w/2,c,lo,hi,-.1,.2,paint);
      gap(m-w/2,m+w/2,lo,hi,false);
      if(ornate){
       rect(a,a+.23,bottom,bottom+row,.065,.21,paint);
       rect(m-w*.57,m+w*.57,lo-.48,lo-.08,.035,.11,floor?ivory:paint);
       if(floor)rect(a,a+.37,hi-.43,hi+.28,.17,.15,gold);
      }
     }
    }
    rect(0,L,eave-.1,eave+.4,-.035,.23,ornate?'#aab1ae':paint);
    rect(0,L,eave+.36,eave+.47,0,.34,ivory);
    if(ornate){
     rect(0,L,eave-.67,eave-.14,.07,.22,'#949c9b');
     rect(0,L,eave-.26,eave-.09,.21,.52,ivory);
     for(let a=.18;a<L;a+=.42)band(a,eave-.38,.23,.14,.21,.22,ivory);
    }
    return;
   }
   const foot=Math.min(base,ground(x,z),ground(x+dx*L,z+dz*L))-1;
   if(i!==0&&!(corner&&[1,3].includes(i))){rect(0,L,foot,belt,-.1,.2,paint);return}
   const head=belt-.72;
   let start=0;
   function displays(end){
    const n=Math.max(1,Math.round((end-start)/3.5));
    for(let j=0;j<n;j++){
     const a=start+j*(end-start)/n,c=start+(j+1)*(end-start)/n;
     if(c-a<1.2||i===3){rect(a,c,foot,head,-.1,.2,i===3?ivory:paint);continue}
     const [u,,v]=p((a+c)/2,0,.28),lo=ground(u,v)+(theatre?.22:.74);
     rect(a,c,foot,lo,-.1,.2,paint);
     rect(a,a+.26,lo,head,-.1,.2,paint);rect(c-.26,c,lo,head,-.1,.2,paint);
     gap(a+.26,c-.26,lo,head,false);
    }
   }
   for(const g of gates.filter(g=>g.i===i)){
    displays(g.a-g.w/2);
    const [u,,v]=p(g.a,0,0);
    gap(g.a-g.w/2,g.a+g.w/2,ground(u,v),head,true);
    start=g.a+g.w/2;
   }
   displays(L);
   rect(0,L,head,belt,-.08,.24,i===3?ivory:metal);
   rect(0,L,belt-.09,belt+.06,.12,.45,gold);
   if(theatre){
    rect(0,L,head-.14,head+.09,1.02,2.28,metal);
    rect(0,L,head,head+.8,2.1,.15,ivory);
    for(let k=0;k<4;k++)rect(0,L,head+k*.23,head+k*.23+.04,2.19,.05,metal);
   }
  }
  if(corner)planter(walls[0],kit);
  walls.forEach((e,i)=>wall(e,i,false));
  edges(top).forEach((e,i)=>wall(e,i,true));
  if(panes.length&&parent)sheet(glass,parent,panes);
 }
 return {id:'shattuck-'+way,height,draw,blockedAt};
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,outline] of sites){
  const pts=outline.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const matches=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
   const rim=h.rim?.[0];
   if(h.rim?.length!==1||rim.length!==pts.length)continue;
   const ring=pts.map(([x,z])=>rim.find(([u,v])=>Math.hypot(x-u,z-v)<.74));
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)matches.set(h,{cell,ring});
  }
  if(matches.size!==1)continue;
  const [[h,{cell,ring}]]=matches;
  if(installed(h)||h.hidden||h.part||h.lift||h.planOnly||h.model||h.profile||h.draw||h.tiered||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue;
  const model=shell(way,ring,height);
  replaceDefault(cell,h,model);
  frontage(data,way,ring);
 }
}

// Curb line from the aerial, with the close pair and container from the
// street photograph. Species and dimensions inferred, no discovery labels.
// Keep surveyed trunks and the game's own setback and path clearance tests.
function frontage(data,way,ring){
 const {x,z,dx,dz,L}=edges(ring)[0];
 const plan=way===43160297?[[.14,4.5,8.9,1.02],[.46,4.7,6.6,.73],[.78,4.65,10.3,1.19]]:
  way===43160299?[[.31,4.15,7.5,.82]]:[];
 for(const [t,d,height,spread] of plan){
  const u=x+t*L*dx+d*dz,v=z+t*L*dz-d*dx;
  const key=Math.floor(u/128)+','+Math.floor(v/128);
  let owner=data.cells.get(key);
  let nearby=false;
  for(const part of data.cells.values()){
   if(part.trees?.some(([a,b])=>(a-u)**2+(b-v)**2<3.4**2)){nearby=true;break}
  }
  if(nearby)continue;
  if(!owner){
   owner={houses:[],roads:[],rails:[],trees:[],sites:[]};
   data.cells.set(key,owner);
  }
  owner.trees.push([u,v,'street',{kind:'tree_round_b',visual:'Ulmus parvifolia',
   height,spread,rise:(height+.085)/9.18,spray:'tooth',evergreen:false,
   tint:height>8?'#527540':'#73934b'}]);
 }
}

// Round precast planter and compact trailing rosemary. The street has
// continuous paved frontage, without a private lawn or fence.
function planter({x,z,dx,dz,L},{ground,tri,quad}){
 const u=x+L*.55*dx+4.2*dz,v=z+L*.55*dz-4.2*dx,y=ground(u,v);
 const p=(a,r,h)=>[u+Math.cos(a)*r,y+h,v+Math.sin(a)*r];
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
  quad(p(a,.35,-.05),p(a,.56,.53),p(b,.56,.53),p(b,.35,-.05),'#b6a68b');
  quad(p(a,.56,.53),p(a,.56,.61),p(b,.56,.61),p(b,.56,.53),'#d6c4a3');
  quad(p(a,.56,.61),p(a,.48,.61),p(b,.48,.61),p(b,.56,.61),'#e3d5bb');
  tri(p(b,.48,.59),p(a,.48,.59),p(a,0,.59),'#574739');
  for(let k=0;k<3;k++){
   const angle=a+.12*k,r=.29+.16*k,h=.98-.14*k+.09*Math.sin(j*17+k);
   const tip=p(angle,r,h),stem=p(a,.14,.59);
   for(let n=1;n<=5;n++){
    const q=n/6,at=stem.map((val,i)=>val+(tip[i]-val)*q);
    const left=p(angle-.19,r*q+.16,h*q+.64*(1-q));
    const right=p(angle+.19,r*q+.16,h*q+.66*(1-q));
    tri(at,left,tip,k===2?'#577047':'#647f52');
    tri(at,tip,right,'#86a166');
   }
  }
 }
}
