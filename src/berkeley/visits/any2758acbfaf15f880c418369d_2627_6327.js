// Telegraph Ave, 2716 and 2718. OSM ways, Esri aerial, Google panorama iJ-iZZ5qrzjxMroFJRCPng.
// Rear openings, ridge, screened garden, heights and planting are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914807,6.4,[[3456,3297],[3459,3314],[3430,3319],[3427,3301]]],
 [819915182,6.85,[[3449,3325],[3454,3351],[3405,3358],[3401,3333]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],apt)=>{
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
  const W=sides[0].l,D=sides[1].l,entry=apt?W/6:W*.81,gap=.93;
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.14;
    const off=Math.abs(u-entry);
    return Math.abs(d)<.14&&off>gap||d<0&&d>-1.1&&Math.abs(off-gap)<.1||
      !apt&&Math.abs(d-5)<.14&&off>1.1;
   });
  }
  function draw(b,kit){
   const {ground,tri}=kit,y=b.base,t=b.eave;
   const trim=apt?'#e1e2dc':'#f0e6d3',wall=apt?'#968c81':'#ded5c2',edge=apt?'#904c36':'#494242';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   sides.forEach((side,k)=>{
    const {band:B}=face(side),L=side.l;
    function panel(a,c,top=t){
     if(c<=a)return;
     B((a+c)/2,(top+y-.8)/2,-.09,c-a,top-y+.8,.18,wall);
     if(!apt)for(let v=y+.2;v<top;v+=.19)B((a+c)/2,v,.004,c-a,.018,.018,'#b4a999');
    }
    if(k)panel(0,L);
    else{
     panel(0,entry-gap);panel(entry+gap,L);
     B(entry,(t+y+2.48)/2,-.09,2*gap,t-y-2.48,.18,wall);
     for(const s of [-1,1]){
      B(entry+s*gap,y+1.15,-.56,.12,2.65,1.13,edge);
      B(entry+s*(gap-.2),y+1.12,-1.12,.31,2.24,.09,'#604937');
     }
     B(entry,y+2.39,-.55,2*gap,.16,1.12,edge);
     B(entry,y+2.26,-1.09,2*gap,.2,.08,'#384954');
    }
    B(L/2,t-.15,0,L+.16,.31,.25,edge);
    if(!apt)B(L/2,t-.34,.08,L+.14,.13,.23,trim);
    const count=k?Math.max(2,Math.round(L/4)):3;
    const bay=L/count;
    for(let n=0;n<count;n++)for(let floor=0;floor<2;floor++){
     const u=(n+.5)*bay;
     if(!floor&&!k&&Math.abs(u-entry)<gap+1)continue;
     const v=y+(floor?4.78:1.54),wide=apt&&!k,w=wide?bay-.38:1.16,H=wide?2.15:1.55;
     B(u,v,.05,w+.17,H+.18,.12,wide?edge:trim);
     B(u,v,.13,w,H,.06,wide?'#747371':'#41494b');
     B(u,v-H/2,.19,w+.26,.105,.31,trim);
     B(u,v+.12,.19,w,.055,.06,trim);
     if(wide)for(let m=1;m<24;m++)B(u-w/2+m*w/24,v,.18,m%8?.025:.085,H,.055,m%8?'#a79f8c':'#584643');
    }
    if(!k&&apt){
     for(let n=0;n<=3;n++)B(n*bay,y+3.38,.16,.22,6.8,.32,edge);
     for(const v of [3.18,6.33]){
      B(W/2,y+v,.14,W,.68,.26,edge);
      for(let m=-2;m<=2;m++)B(W/2,y+v+m*.12,.28,W,.018,.03,'#703d30');
     }
    }
   });
   if(apt){
    const roof=r.map(([x,z])=>[x,t,z]);
    tri(roof[0],roof[2],roof[1],'#ccc9bf');tri(roof[0],roof[3],roof[2],'#ccc9bf');
   }else{
    const ridge=t+2.8,color='#575453';
    for(const u of [0,W]){
     const a=p(u,t,.32),c=p(u,t,-D-.32),m=p(u,ridge,-D/2);
     tri(a,c,m,wall);tri(m,c,a,wall);
    }
    for(const d of [.38,-D-.38]){
     const a=p(-.38,t,d),c=p(W+.38,t,d),m=p(W+.38,ridge,-D/2),n=p(-.38,ridge,-D/2);
     if(d>0){tri(a,c,m,color);tri(m,n,a,color)}
     else{tri(m,c,a,color);tri(a,n,m,color)}
    }
   }
   const start=apt?0:entry-1,end=apt?W:entry+1;
   for(let d=.25;d<5.5;d+=.5){
    const g=grade((start+end)/2,d);
    band((start+end)/2,g-.022,d,end-start,.08,.5,'#bd8470');
    if(apt)continue;
    for(const u of [entry-1.24,W-.17]){
     const base=grade(u,d);
     for(let m=0;m<17;m++){
      const a=m*2.4,q=u+.32*Math.cos(a),z=d+.31*Math.sin(a);
      tri(p(q-.16,base,z),p(u,base+.88+.13*Math.sin(m),d),p(q+.19,base,z+.09),['#45512a','#727438','#586332'][m%3]);
     }
    }
   }
   if(!apt){
    for(let u=.1;u<W;u+=.15){
     if(Math.abs(u-entry)<1.1)continue;
     const g=grade(u,5);
     band(u,g+.17,5,.16,.4,.28,'#965842');
     band(u,g+.87,5,.033,1.09,.034,'#393532');
     band(u,g+1.27,5,.16,.06,.06,'#393532');
    }
    for(let m=0;m<3;m++)band(entry,grade(entry,.9)+.06+m*.12,.87-m*.32,1.78,.12,.33,'#a28b77');
    for(const side of [-1,1]){
     for(let m=0;m<6;m++)band(entry+side*.86,grade(entry,1)+.55,m*.2,.04,1,.04,edge);
     band(entry+side*.86,grade(entry,1)+1.06,.5,.06,.06,1.08,edge);
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-'+way,height,draw,blockedAt});
 });
}
