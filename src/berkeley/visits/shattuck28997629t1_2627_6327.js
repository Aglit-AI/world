// EFTO-4321. OpenStreetMap contributors via OpenFreeMap 20261227, z14.
// Google Maps satellite and March 2025 panorama east across Shattuck.
// Heights except mapped 5 levels, rear bays, tree species, reveals and
// roof fittings inferred. Leave the blue arcade between 2319 and 2327 alone.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

// First edge faces Shattuck, running south to north.
const sites=[
 [28997629,7.25,'#e2dfd5',[[1929,1775],[1925,1732],[1926,1725],[1965,1719],[1967,1720],[1968,1725],[1976,1768]]],
 [43160725,18.4,'#ebdcbf',[[1930,1800],[1926,1775],[2005,1763],[2009,1788]]],
 [43160728,5.6,'#812f2b',[[1934,1840],[1932,1828],[1967,1823],[1969,1835]]],
 [43160727,9,'#955d50',[[1943,1847],[1934,1848],[1934,1840],[1969,1835],[1967,1823],[1993,1819],[2002,1882],[1938,1891],[1937,1882],[1948,1880]]]
];
const bronze='#392e2c',trim='#bda584',glass='#47616a';
function slab(r,y,quad,color){
 const levels=[...new Set(r.map(p=>p[1]))].sort((a,b)=>a-b);
 for(let j=1;j<levels.length;j++){
  const a=levels[j-1],b=levels[j],m=(a+b)/2,cut=[];
  r.forEach(([x,z],i)=>{
   const [u,v]=r[(i+1)%r.length];
   if((z<m)!==(v<m))cut.push(h=>x+(h-z)*(u-x)/(v-z));
  });
  cut.sort((f,g)=>f(m)-g(m));
  for(let i=0;i<cut.length;i+=2){
   const l=cut[i],h=cut[i+1];
   quad([l(a),y,a],[l(b),y,b],[h(b),y,b],[h(a),y,a],color);
  }
 }
}
function rebuild(data,cell,h,[way,height,paint],ring){
 const bank=way===28997629,flats=way===43160725,shop=way===43160728,south=way===43160727;
 const walls=ring.map(([x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L;
  const front=i===(south?9:0),street=front||bank&&i===2||south&&i===6;
  const count=front?(bank?6:flats?3:shop?2:4):Math.max(1,Math.round(L/4));
  const pitch=L/count;
  const door=front?(bank?2:shop?1:0):south&&i===6?count-2:-1;
  const center=(door+.5)*pitch,width=Math.min(2.18,pitch-.55);
  return {x,z,dx,dz,L,front,street,count,pitch,center,width,door};
 });
 function blockedAt(x,z){
  return walls.some(w=>{
   const a=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
   if(a<-.14||a>w.L+.14)return false;
   const q=Math.abs(a-w.center);
   if(w.door>=0&&q<w.width/2-.08)return false;
   return Math.abs(d)<.16||w.door>=0&&q<w.width/2+.09&&d<0&&d>-(bank?1.65:.9);
  });
 }
 function draw(b,kit){
  const {base,eave}=b,{ground,quad}=kit;
  slab(ring,eave,quad,flats?'#a66958':'#a49c8e');
  if(flats)for(let k=0;k<4;k++)slab(ring,base+4.6+k*3.45,quad,'#97816d');
  for(const w of walls){
   const {x,z,dx,dz,L,front,street,count,pitch,door,width}=w;
   const {band,p}=surface(x,z,dx,dz,kit);
   function panel(a,c,l,u,color,d=0,t=.24,role){
    if(c>a&&u>l)band((a+c)/2,(l+u)/2,d,c-a,u-l,t,color,role);
   }
   const low=Math.min(base,ground(x,z),ground(x+L*dx,z+L*dz))-.5;
   const top=flats?base+4.6:eave;
   panel(0,L,eave-.1,eave+.39,paint,0,.32);
   panel(-.04,L+.04,eave+.36,eave+.48,flats?bronze:trim,0,flats?.76:.4);
   if(!street&&!(flats&&(w===walls[1]||w===walls[2]))){
    panel(0,L,low,eave,paint);
    continue;
   }
   for(let j=0;j<count;j++){
    const a=j*pitch,c=a+pitch,m=(a+c)/2,entry=j===door;
    const floor=ground(x+m*dx,z+m*dz);
    const blank=bank&&front&&j===0;
    const span=entry?width:pitch*(south?.59:bank?.96:.83);
    const l=m-span/2,r=m+span/2;
    const sill=entry?low:floor+(south?.43:shop?.74:.21);
    const head=base+(south?(entry?4.35:6.85):bank&&front&&j>3?2.85:shop?3.4:4.03);
    if(blank)panel(a,c,low,top,paint);
    else {
     panel(a,l,low,top,paint);panel(r,c,low,top,paint);
     panel(l,r,low,sill,south?paint:bronze);panel(l,r,head,top,paint);
     const depth=entry?(bank?1.65:.9):bank?.42:.17;
     for(const q of [l,r]){
      band(q,(head+sill)/2,-depth/2,.095,head-sill,depth+.06,bronze);
      band(q,(head+sill)/2,.09,.12,head-sill,.1,flats?trim:bronze);
     }
     panel(l,r,head-.1,head,bronze,-depth/2,depth+.18);
     const start=entry?floor+2.65:sill;
     panel(l,r,start,head,glass,-depth,.045,'pane');
     panel(l,r,start,start+.11,bronze,-depth,.13);
     if(head>start)band(m,(head+start)/2,-depth+.05,.075,head-start,.1,bronze);
     if(!entry)panel(l,r,head-.88,head-.8,flats?trim:bronze,-depth+.04,.11);
     if(south){
      // Segmental brick lintels and diamond grilles.
      const arc=(q,h)=>p(l+span*q,head+h+.38*Math.sin(q*Math.PI),.15);
      for(let n=0;n<12;n++)quad(arc(n/12,0),arc(n/12,.16),arc((n+1)/12,.16),arc((n+1)/12,0),'#704437');
      if(!entry)for(let n=0;n<6;n++){
       const v=l+n*span/6;
       for(let y=sill;y+.48<head;y+=.48)for(const dir of [1,-1]){
        const u=dir===1?v:v+span/6;
        quad(p(u,y,.04),p(u,y+.035,.04),p(u+dir*span/6,y+.515,.04),p(u+dir*span/6,y+.48,.04),trim);
       }
      }
     }
    }
    if(flats)for(let k=0;k<4;k++){
     const y=top+k*3.45,bal=front&&j<2&&k<2;
     const s=y+(bal?.12:.91),t=y+2.71,f=m-pitch*.27,g=m+pitch*.27;
     panel(a,f,y,y+3.45,paint);panel(g,c,y,y+3.45,paint);
     panel(f,g,y,s,paint);panel(f,g,t,y+3.45,paint);
     panel(f,g,s,t,'#819294',-.09,.05,'pane');
     for(const q of [f,m,g])band(q,(s+t)/2,0,.08,t-s,.14,trim);
     panel(f-.12,g+.12,s-.11,s,trim,.08,.29);
     if(bal){
      band(m,y+.06,.38,g-f+.38,.14,.94,bronze);
      band(m,y+1.05,.82,g-f+.38,.055,.06,bronze);
      for(let n=0;n<=13;n++)band(f-.19+n*(g-f+.38)/13,y+.56,.82,.028,.98,.03,bronze);
      for(const q of [f-.19,g+.19])band(q,y+1.05,.44,.045,.055,.8,bronze);
     }
    }
   }
   if(bank&&front){
    // Broad suspended fascia, deep bronze soffit, offset square pier.
    panel(L*.64,L,base+2.85,eave,paint,.74,1.52);
    panel(L*.64,L,base+2.76,base+2.85,bronze,.74,1.52);
    panel(L*.19,L*.58,base+4.08,base+4.47,paint,.68,1.45);
    panel(L*.19,L*.58,base+4.01,base+4.08,bronze,.68,1.45);
    panel(L*.486,L*.514,low,base+4.1,paint,.42,.96);
    panel(0,L*.21,base+3.12,base+3.69,'#793f31',.14,.09);
   }
   if(flats&&front){
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
     const m=pitch*(j+.5),y=top+k*3.45,foot=y+(j<2&&k<2?.12:.91);
     panel(m-pitch*.3,m+pitch*.3,y+2.71,y+2.86,'#a78256',.14,.18);
     for(const q of [-.27,-.135,.135,.27])band(m+pitch*q,(foot+y+2.71)/2,.11,.052,y+2.71-foot,.12,'#e3dabe');
     panel(m-pitch*.27,m+pitch*.27,y+2.2,y+2.26,'#e3dabe',.11,.12);
    }
    panel(0,L,eave-.38,eave-.19,'#98714f',.22,.52);
    for(let q=.24;q<L;q+=.62)band(q,eave-.03,.24,.14,.3,.55,bronze);
   }
   if(shop&&front)for(const y of [3.6,4.8,5.45])panel(0,L,base+y,base+y+.1,'#521e20',.15,.27);
   if(flats&&front){
    panel(0,L,top-.22,top,trim,.12,.45);
    panel(L*.68,L,eave,eave+1.15,paint,0,.45);
    panel(L*.66,L+.22,eave+1.15,eave+1.31,bronze,0,1.1);
   }
  }
 }
 replaceDefault(cell,h,{id:'shattuck'+way,height,draw,blockedAt});
 // Sidewalk canopy only. Retain existing trees and a clear path at each door.
 const w=walls[south?9:0];
 for(const [t,size] of bank?[[.18,8],[.59,9],[.94,8]]:flats?[[.49,4]]:shop?[[.14,7]]:[[.18,8],[.75,5]]){
  const x=w.x+t*w.L*w.dx+3.85*w.dz,z=w.z+t*w.L*w.dz-3.85*w.dx;
  const owner=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128));
  if(!owner?.trees||[...data.cells.values()].some(c=>c.trees?.some(([a,b])=>Math.hypot(a-x,b-z)<3.3)))continue;
  owner.trees.push([x,z,'street',{kind:'tree_round_b',visual:'Ulmus parvifolia',height:size,
   spread:size/9,rise:(size+.085)/9.18,spray:'tooth',evergreen:false,tint:'#567544'}]);
 }
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const site of sites){
  const pts=site[3].map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const found=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.73));
   if(r.every(Boolean)&&new Set(r).size===pts.length)found.set(h,[cell,r]);
  }
  if(found.size!==1)continue;
  const [[h,[cell,r]]]=found;
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue;
  rebuild(data,cell,h,site,r);
 }
}
