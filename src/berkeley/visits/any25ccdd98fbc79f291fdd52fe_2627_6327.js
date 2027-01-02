// University at Bonita. OSM contributors (tile units), Google Maps street photos
// at 1923, 1929 and Kinda Izakaya, and satellite. Heights, roof equipment,
// party walls, entry depths and rear finishes inferred. No mapped public ramp.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const shops=[
 [43178906,7.15,[[1028,725],[1002,729],[998,683],[1025,681]]],
 [43179039,5.62,[[1058,719],[1028,725],[1025,681],[1024,673],[1053,670]]],
 [43178929,5.95,[[1086,715],[1058,719],[1053,670],[1051,648],[1079,645]]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 shops.forEach(([way,height,pins],index)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||![4,pins.length].includes(h.rim[0].length))continue;
   const corners=points.filter((_,k)=>points.length===h.rim[0].length||k!==2);
   const ring=corners.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.94));
   if(ring.every(Boolean)&&new Set(ring).size===corners.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const west=index===0,cycle=index===1,east=index===2,W=sides[0].l;
  const entry=W*(west?.41:cycle?.63:.23),gap=cycle?.92:.64;
  const setback=cycle?1.28:.16,depth=setback+.62;
  const wall=['#545457','#ece9e3','#97553c'][index],metal=['#242629','#b9babb','#69412c'][index];
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(z-c)*dx-(x-a)*dz;
    if(u<-.05||u>l+.05)return false;
    if(k)return Math.abs(d-.09)<.15;
    const r=Math.abs(u-entry);
    return r>gap&&Math.abs(d-setback)<.13||
     Math.abs(r-gap)<.11&&d>=setback&&d<=depth||
     (u<.32||u>W-.32)&&d>=0&&d<=setback;
   });
  }
  function draw(b,kit){
   const {tri,glassSheet,ground,signs}=kit,y=b.base,t=b.eave;
   const {band,p}=surface(...ring[0],sides[0].dx,sides[0].dz,kit);
   const at=(k,h)=>[ring[k][0],h,ring[k][1]];
   const roof=['#76695d','#c5c7c8','#a7a298'][index];
   for(const level of west?[y,y+3.48,t-.34]:[y,t-.34]){
    for(let k=1;k<ring.length-1;k++){
     tri(at(0,level),at(k,level),at(k+1,level),level===t-.34?roof:'#b4a795');
     tri(at(0,level-.1),at(k+1,level-.1),at(k,level-.1),'#d5cdbe');
    }
   }
   sides.forEach(({x,z,l,dx,dz},k)=>{
    const s=surface(x,z,dx,dz,kit);
    if(k)s.band(l/2,(y+t)/2-.48,-.1,l,t-y+.96,.2,wall);
    s.band(l/2,t,-.11,l+.03,.12,.28,'#666565');
   });
   const head=west?3.12:cycle?3.65:4.26;
   function strip(u,w,lo,hi,d,color,thick=.14){
    if(w>0&&hi>lo)band(u,y+(lo+hi)/2,d,w,hi-lo,thick,color);
   }
   const panel=(a,c,lo,hi,n,rows,d)=>{
    glassSheet(p(a,y+lo,d),p(c,y+lo,d),hi-lo);
    for(let k=0;k<=n;k++)strip(a+(c-a)*k/n,.062,lo,hi,d,metal,.105);
    for(let k=0;k<=rows;k++){
     const v=lo+(hi-lo)*k/rows;
     strip((a+c)/2,c-a,v-.035,v+.035,d,metal,.1);
    }
   };
   const left=entry-gap,right=entry+gap;
   // Leave the wood surround and brick returns out of the clear openings.
   const pier=east?.78:0;
   for(const [a,c] of [[.32,left-pier],[right+pier,W-.32]]){
    const sill=west?.86:cycle?.24:.5;
    strip((a+c)/2,c-a,-.8,sill,-setback,west&&a<left?'#ac3036':wall);
    panel(a,c,sill,head,Math.max(2,Math.round((c-a)/(east?.87:1.34))),east?5:cycle?3:2,-setback);
   }
   for(const u of [.16,W-.16])strip(u,.32,-.9,head,-setback/2,wall,setback+.18);
   for(const u of [left,right])strip(u,.13,0,head,-(depth+setback)/2,east?'#b57841':metal,depth-setback+.12);
   panel(left,right,2.36,head,2,1,-depth);
   strip(entry,2*gap,head-.07,head,-(depth+setback)/2,wall,depth-setback);
   strip(entry,2*gap,2.33,2.41,-(depth+setback)/2,metal,depth-setback);
   const [gx,,gz]=p(entry,y,0),grade=ground(gx,gz);
   strip(W/2,W,Math.min(-.5,grade-y-.1),0,-depth/2,'#b1aaa0',depth);
   strip(W/2,W,head,west?3.62:height,-.1,wall,.21);
   if(west){
    // Split upper ribbon, with a separate narrow western bay.
    strip(W/2,W,5.55,height,-.1,wall,.21);
    const split=W*.64;
    for(const [a,c] of [[.36,split-.19],[split+.19,W-.36]])panel(a,c,3.62,5.55,Math.round((c-a)/1.15),1,-.13);
    for(const u of [.18,split,W-.18])strip(u,.36,3.62,5.55,-.1,wall,.2);
    strip(W/2,W,3.13,3.34,.18,metal,.66);
   }
   if(cycle){
    for(let u=.12;u<W;u+=.155)strip(u,.027,head,height-.08,.018,'#cdcac6',.055);
    strip(W/2,W,head-.07,head,-setback/2,metal,setback);
    const [a,,c]=p(W*.56,y,.08);
    signs.push({name:'CYCLEBAR',engraved:true,theme:{tint:'#292729'},plaque:y+4.55,projection:.04,letterHeight:.4,
     front:{a,c,nx:sides[0].dz,nz:-sides[0].dx,l:5.4}});
   }
   if(east){
    for(const u of [left-pier/2,right+pier/2]){
     strip(u,pier,-.7,head,-.12,wall,.24);
     strip(u,.68,0,head,.015,'#6c3e26',.06);
    }
    for(let u=left-.63;u<=right+.64;u+=.085)if(u<left||u>right)
     strip(u,.047,0,height-.12,.03,'#b07542',.1);
    for(let k=0;k<7;k++)strip(right+.9+k*.76,.39,4.08,4.66,.23,'#f4ddac',.34);
    for(let v=4.75;v<height-.12;v+=.105)strip(W/2,W,v,v+.012,.009,'#754739',.018);
   }
   // Aerial shows two long pale upstands on the studio roof and
   // transverse rows of shorter skylights along the Bonita frontage.
   if(!west)for(let k=0;k<(east?4:2);k++){
    const u=east?W*.36:W*(k?.76:.26),d=east?-5.4-k*6.6:-10.4;
    const length=east?2.15:9.7,width=east?3.2:1.36;
    band(u,t-.19,d,width,.32,length,'#86898a');
    band(u,t+.005,d,width-.13,.09,length-.14,'#dedfda');
    for(let j=-1;j<=1;j++)band(u,t+.065,d+j*length/4,width,.045,.06,'#8c9295');
   }
   for(let k=0;k<(east?5:3);k++){
    const u=W*(west?(k%2?.32:.68):east?.78:.49),d=-4-k*4.5;
    band(u,t-.09,d,1.36,.51,1.86,'#989894');
    band(u,t+.19,d,1.43,.06,1.94,'#dad9ce');
   }
  }
  replaceDefault(cell,h,{id:'university-'+way,height,draw,blockedAt});
 });
}
