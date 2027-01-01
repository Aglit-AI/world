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
   const {glassSheet}=kit;
   // Use the surveyed footprint for both faces of the floor and ceiling.
   for(const level of [y,y+3.12,t-.03]){
    const corners=r.map(([x,z])=>[x,level,z]);
    for(const [a,c,d] of [[0,1,2],[0,2,3]]){
     tri(corners[a],corners[c],corners[d],'#aa9278');
     tri(corners[d],corners[c],corners[a],'#d5cdbc');
    }
   }
   sides.forEach((side,k)=>{
    const {band:B,p:P}=face(side),L=side.l;
    const count=k?Math.max(2,Math.round(L/4)):3,bay=L/count;
    function panel(a,c,low,high){
     if(c<=a||high<=low)return;
     B((a+c)/2,(low+high)/2,-.09,c-a,high-low,.18,wall);
     if(!apt)for(let v=y+.2;v<high-.01;v+=.19)
      if(v>low+.01)B((a+c)/2,v,.004,c-a,.018,.018,'#b4a999');
    }
    for(let floor=0;floor<2;floor++){
     const low=floor?y+3.12:y-.8,high=floor?t:y+3.12;
     let cursor=0;
     for(let n=0;n<count;n++){
      const u=(n+.5)*bay;
      if(!floor&&!k&&Math.abs(u-entry)<gap+1){
       panel(cursor,entry-gap,low,high);
       panel(entry-gap,entry+gap,y+2.48,high);
       cursor=entry+gap;
       continue;
      }
      const wide=apt&&!k,w=wide?bay-.44:1.16,H=wide?2.15:1.55;
      const v=y+(floor?4.78:1.54),a=u-w/2,c=u+w/2,sill=v-H/2,head=v+H/2;
      panel(cursor,a,low,high);
      panel(a,c,low,sill);
      panel(a,c,head,high);
      cursor=c;
      const frame=wide?edge:trim;
      for(const x of [a,c])B(x,v,-.055,.075,H+.08,.16,frame);
      for(const h of [sill,head])B(u,h,-.055,w,.08,.16,frame);
      glassSheet(P(a,sill,-.09),P(c,sill,-.09),H);
      B(u,sill,.04,w+.15,.075,.24,frame);
      if(wide){
       for(const dir of [-1,1])B(u+dir*w/6,v,-.04,.06,H,.08,'#584643');
       // Spaced vertical blinds behind the upper glazing, visible from Telegraph.
       if(floor)for(let m=1;m<24;m++)
        B(a+m*w/24,v,-.32,.047,H-.08,.065,'#c1b69f');
      }else B(u,v+.12,-.05,w,.05,.07,trim);
     }
     panel(cursor,L,low,high);
    }
    if(!k){
     for(const s of [-1,1]){
      B(entry+s*gap,y+1.15,-.56,.12,2.65,1.13,edge);
      B(entry+s*(gap-.2),y+1.12,-1.12,.31,2.24,.09,'#604937');
     }
     B(entry,y+2.39,-.55,2*gap,.16,1.12,edge);
     B(entry,y+2.26,-1.09,2*gap,.2,.08,'#384954');
    }
    B(L/2,t-.15,0,L+.16,.31,.25,edge);
    if(!apt)B(L/2,t-.34,.08,L+.14,.13,.23,trim);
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
