// OSM contributors: Telegraph at Blake. Google Maps aerial 37.86382,-122.25905.
// Street View Mar and Oct 2025. Heights, recess depths, rear walls and planting inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914660,18.6,[[3552,2546],[3545,2607],[3481,2617],[3489,2552],[3546,2543]]],
 [819914661,5.7,[[3545,2607],[3540,2656],[3500,2662],[3476,2666],[3481,2617]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,pins] of sites){
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   if(![5,6].includes(ring.length))continue;
   const corners=target.map(([x,z])=>ring.find(([a,b])=>Math.hypot(a-x,b-z)<.85));
   if(corners.every(Boolean)&&new Set(corners).size===5&&ring.every(pt=>corners.includes(pt)||pt[0]===ring[0][0]&&pt[1]===ring[0][1]))matches.push({cell,h,corners});
  }
  if(matches.length!==1)continue;
  const {cell,h,corners}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const walls=corners.map(([x,z],n)=>{
   const [a,b]=corners[(n+1)%5],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const tall=way===819914660,L=walls[0].l,count=5,w=L/count;
  const trees=tall?[.16,.48,.75]:[.39,.89];
  const recess=tall?.88:.55;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,dx,dz,l},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(n)return u>-.1&&u<l+.1&&Math.abs(d)<.18;
    if(trees.some(t=>Math.hypot(u-L*t,d-2.85)<(tall?.16:.28)))return true;
    if(u<0||u>L)return false;
    const off=Math.abs(u%w-w/2);
    return off>w/2-.38&&d>=-recess-.12&&d<.14||Math.abs(d+recess)<.12&&off>.83;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground,glassSheet}=kit,base=b.base,top=b.eave;
   const masonry=tall?'#63554d':'#c3b7a6',trim='#393735',wood='#ae7853';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(walls[0]);
   const lintel=base+(tall?4.65:3.05);
   // No interior partitions. The slab depths and unobserved elevations are inferred.
   function slab(y,color){
    const ring=corners.map(([x,z])=>[x,y,z]);
    const underside=ring.map(([x,h,z])=>[x,h-.16,z]);
    for(let k=1;k<4;k++){
     tri(ring[0],ring[k+1],ring[k],color);
     tri(underside[0],underside[k],underside[k+1],'#d5cec0');
    }
   }
   slab(top,tall?'#bcbab2':'#e6e4df');
   slab(base,'#a59178');
   if(tall)for(let f=0;f<4;f++)slab(top-3.28*(f+1),'#b29980');
   function pane(point,left,right,sill,head,depth){
    if(head>sill&&right>left)glassSheet(point(left,sill,depth),point(right,sill,depth),head-sill);
   }
   walls.forEach((wall,n)=>{
    const {band:A,p:point}=face(wall),l=wall.l;
    const cols=Math.floor(l/4);
    function fill(left,right,low,high){
     if(right>left&&high>low)A((left+right)/2,(low+high)/2,-.16,right-left,high-low,.32,masonry);
    }
    // Wall strips and glazing share the same reveal boundaries.
    function row(sill,head,openings){
     let end=0;
     for(const [u,width] of openings){
      const left=u-width/2,right=u+width/2;
      fill(end,left,sill,head);
      for(const x of [left+.045,right-.045])A(x,(sill+head)/2,-.12,.09,head-sill,.13,trim);
      for(const y of [sill+.045,head-.045])A(u,y,-.12,width,.09,.14,trim);
      pane(point,left+.09,right-.09,sill+.09,head-.09,-.16);
      A(u,(sill+head)/2,-.105,.055,head-sill-.18,.09,'#b2aaa0');
      A(u,sill-.045,.03,width+.08,.09,.22,'#968574');
      if(sill>lintel)A(right-.055,(sill+head)/2,-.025,.11,head-sill,.08,wood);
      end=right;
     }
     fill(end,l,sill,head);
    }
    A(l/2,top+.1,0,l+.1,.24,.32,trim);
    if(!tall||n===4){fill(0,l,n?base-1:lintel,top);return}
    if(n===3){
     fill(0,l,base-1,base+.3);
     row(base+.3,base+3.85,Array.from({length:cols},(_,k)=>[l*(k+.5)/cols,l/cols-.6]));
     fill(0,l,base+3.85,lintel);
    }else if(n)fill(0,l,base-1,lintel);
    const openings=[];
    if(n){
     for(let k=0;k<cols;k++)openings.push([l*(k+.5)/cols,2.48]);
    }else for(let k=0;k<count;k++){
     const u=w*(k+.5);
     openings.push([u-.86,2.42],[u+1.44,1.24]);
    }
    let low=lintel;
    for(let f=3;f>=0;f--){
     const y=top-1.72-f*3.28;
     fill(0,l,low,y-1.02);
     row(y-1.02,y+1.02,openings);
     low=y+1.02;
    }
    fill(0,l,low,top);
   });
   for(let a=0;a<count;a++){
    const u=w*(a+.5),[x,,z]=p(u,0,0),y=ground(x,z),high=lintel-y;
    for(const side of [-1,1]){
     B(u+side*(w/2-.19),y+high/2-.38,-recess/2,.38,high+.76,recess+.06,masonry);
     const span=w/2-1.24;
     const center=u+side*(.86+span/2);
     pane(p,center-span/2,center+span/2,y+.34,y+2.46,-recess);
     B(u+side*.87,y+1.26,-recess+.04,.09,2.52,.15,trim);
     B(u+side*(.86+span/2),y+.17,-recess+.04,span,.34,.15,trim);
    }
    B(u,y+2.52,-recess,w-.76,.12,.16,trim);
    pane(p,u-w/2+.38,u+w/2-.38,y+2.58,lintel-.22,-recess);
    B(u,lintel-.11,-recess/2,w-.76,.22,recess,trim);
    // Lettering visible from Telegraph. Bay order runs north to south.
    const name=tall?(a===4?'PAPA JOHNS':''):a===0?'SAPPHIRE':a===2?'Kiraku':'';
    if(name&&kit.signs){
     const plaque=tall?lintel-.37:y+2.89;
     const projection=tall?.07:1.43;
     const tint=tall?'#482624':a===0?'#29262a':'#776553';
     B(u,plaque,projection-.09,w-.82,.43,.14,tint);
     kit.signs.push({name,engraved:true,light:true,theme:{tint},projection,
      plaque,letterHeight:tall?.26:.2,front:{a:x,c:z,nx:walls[0].dz,nz:-walls[0].dx,l:w-.9}});
    }
    if(tall){
     if(a===1)B(u+w/2-.15,base+10,.09,.18,11,.15,wood);
    }else{
     const color=['#29262a','#898379','#887761','#a09b90','#302e30'][a];
     const edge=(s,k)=>p(u+s*(w/2-.12),y+2.88+1.28*Math.cos(k*Math.PI/16),1.36*Math.sin(k*Math.PI/16));
     for(let k=0;k<8;k++){
      quad(edge(-1,k),edge(-1,k+1),edge(1,k+1),edge(1,k),color);
      for(const s of [-1,1])tri(p(u+s*(w/2-.12),y+2.88,0),edge(s,k),edge(s,k+1),color);
     }
     B(u,y+2.84,1.34,w-.24,.23,.08,color);
    }
   }
   if(tall){
    for(const u of [5,14,22])for(const d of [-5,-20]){
     B(u,top+.24,d,5.8,.46,4.3,'#aaa79e');
     for(let a=-2;a<=2;a++)for(let k=-1;k<=1;k++)
      B(u+a*1.12,top+.53,d+k*1.36,1.06,.13,1.29,'#33435a');
    }
    B(14,top+.9,-13,5,1.8,5,'#ddd9ce');
   }else{
    const r=[p(0,top,0),p(.32*L,top+3,0),p(.68*L,top+3,0),p(L,top,0)];
    quad(...r.reverse(),masonry);
    for(let k=0;k<3;k++)B(L/2+(k-1)*1.05,top+1.65,.09,.86,.78,.16,trim);
    B(L/2,top+.25,.12,L*.56,.92,.2,'#847968');
    B(L/2,top+.25,.24,L*.54,.63,.06,masonry);
    for(let k=0;k<4;k++)B(4+5*k,top+.2,-14,2.6,.4,1.7,'#d6d9da');
   }
   for(const t of trees){
    const u=L*t,[x,,z]=p(u,0,2.85),y=ground(x,z),size=tall?1.25:2.65;
    const bark='#685340';
    function limb(a,b,ra,rb){
     const point=([v,h,d],radius,k)=>p(v+radius*Math.cos(k*Math.PI/3),h,d+radius*Math.sin(k*Math.PI/3));
     for(let k=0;k<6;k++)quad(point(a,ra,k),point(b,rb,k),point(b,rb,k+1),point(a,ra,k+1),bark);
    }
    const root=[u,y-.1,2.85],fork=[u+.09,y+2.6,2.8];
    limb(root,[u,y+.25,2.85],size*.16,size*.09);
    limb([u,y+.25,2.85],fork,size*.09,size*.065);
    for(let k=0;k<7;k++){
     const angle=k*2.4,r=size*(k<5?.69:.32);
     const tip=[u+r*Math.cos(angle),y+3.4+size*(.29+k*.16),2.85+r*Math.sin(angle)];
     limb(fork,tip,size*.045,.025);
     const [v,h,d]=tip;
     for(let m=0;m<3;m++){
      const cx=v+.29*size*Math.cos(m*2.1+k),cz=d+.29*size*Math.sin(m*2.1+k);
      const point=n=>p(cx+.53*size*Math.cos(n*Math.PI/3),h+m*.18,cz+.49*size*Math.sin(n*Math.PI/3));
      const paint=['#627545','#72874d','#869858'][m];
      for(let n=0;n<6;n++){
       tri(point(n+1),point(n),p(cx,h+size*.68+m*.18,cz),paint);
       tri(point(n),point(n+1),p(cx,h-size*.43+m*.18,cz),paint);
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-'+way,height,draw,blockedAt});
 }
}
