import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

// OSM 432710557 and 432710558, west of Ellsworth at Durant.
// Street photographs establish stucco, bays and entries. Heights, back windows,
// parapet depths and courtyard planting are estimates. Keep the common court open.
const plans=[
 [[2599,1726],[2603,1725],[2606,1743],[2632,1739],[2629,1719],[2613,1722],[2612,1717],[2598,1719]],
 [[2571,1723],[2582,1788],[2638,1779],[2632,1746],[2616,1749],[2617,1754],[2593,1758],[2587,1721]]
];
const roofs=[
 [[0,1,7],[1,5,7],[5,6,7],[1,2,5],[2,3,5],[3,4,5]],
 [[0,1,6],[0,6,7],[1,2,6],[2,5,6],[2,4,5],[2,3,4]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 plans.forEach((pins,m)=>{
  const way=432710557+m,hits=[];
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const r=target.map(([x,z])=>ring.find(([a,b])=>Math.hypot(a-x,b-z)<1.04));
   if(r.every(Boolean)&&new Set(r).size===8)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const height=m?12.8:8.65;
  const edges=r.map(([a,b],k)=>{
   const [x,z]=r[(k+1)%8],L=Math.hypot(a-x,b-z);
   const door=k===1?L/2:!m&&k===3?L*.68:-20;
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,door,gap:m?1.18:.71};
  });
  // Reject extra bends or holes instead of cutting through an authored extension.
  if(h.rim[0].some(([a,b])=>!edges.some(({x,z,dx,dz,L})=>{
   const u=(a-x)*dx+(b-z)*dz;
   return u>=-.1&&u<=L+.1&&Math.abs((a-x)*dz-(b-z)*dx)<.42;
  })))return;
  function blockedAt(a,b){
   return edges.some(({x,z,dx,dz,L,door,gap})=>{
    const u=(a-x)*dx+(b-z)*dz,d=(a-x)*dz-(b-z)*dx,q=Math.abs(u-door);
    if(u<-.1||u>L+.1)return false;
    return Math.abs(d)<.14&&q>gap||d>-.96&&d<(m?1.55:.08)&&Math.abs(q-gap)<.1;
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,y=b.base,t=b.eave;
   const ivory='#f0ede3',blue='#698799',metal='#394551';
   const roof=r.map(([x,z])=>[x,t,z]);
   for(const [a,c,d] of roofs[m])tri(roof[a],roof[c],roof[d],m?'#a6a49f':'#e3ded3');
   // Use the concave roof triangulation for the interior, leaving the court clear.
   const step=m?3.58:2.65;
   for(const [a,c,d] of roofs[m]){
    const at=(i,v)=>[r[i][0],v,r[i][1]];
    tri(at(a,t-.09),at(d,t-.09),at(c,t-.09),ivory);
    for(const v of [y,t-step,t-2*step]){
     tri(at(a,v),at(c,v),at(d,v),'#bba58c');
     tri(at(a,v-.11),at(d,v-.11),at(c,v-.11),ivory);
    }
   }
   edges.forEach(({x,z,L,dx,dz,door,gap},k)=>{
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const front=m&&k===1,wall=m?(front||k===2?blue:'#eeeae3'):'#dbbfa6';
    const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const floor=Math.min(y,grade(0,0),grade(L,0))-.36;
    let entryHead=floor;
    if(door>=0){
     const g=grade(door,0),s=g+(m?1.16:.26),head=s+2.28,n=m?7:2;
     entryHead=head;
     for(let a=0;a<n;a++){
      const d=(n-a-.5)*.22,base=grade(door,d)-.15,top=g+(a+1)*(s-g)/n;
      B(door,(top+base)/2,d,2*gap,Math.max(.06,top-base),.23,'#bcb5a7');
     }
     B(door,s-.09,-.48,2*gap,.18,.96,'#afa899');
     for(const sign of [-1,1]){
      const u=door+sign*gap;
      B(u,s+1.14,-.48,.12,2.28,.96,wall);
      B(u-sign*.1,s+1.08,-.89,.13,2.16,.12,metal);
      B(u-sign*.15,s+1,-.57,.05,2,.61,m?'#47606b':'#855234');
      B(u-sign*.19,s+1,-.34,.06,.19,.05,'#bfa47a');
      if(m){
       for(let a=0;a<7;a++){
        const v=s-a*.166,d=.11+a*.22;
        B(u,v+.43,d,.044,.86,.044,metal);
        B(u,v+.86,d,.055,.066,.25,metal);
       }
       const A=p(u,head,0),C=p(u-sign*.52,head,0),D=p(u,head-.5,0);
       if(sign>0)tri(A,C,D,blue);else tri(A,D,C,blue);
      }
     }
     B(door,s+2.18,-.92,gap*2,.13,.13,metal);
     if(!m)for(let a=-6;a<=6;a++)
      B(door+a*.15,head+.1,.34,.14,.16,.79,a%2?'#ac5942':'#ba704e');
    }
    B(L/2,t+.13,-.08,L+.04,.3,.23,wall);
    B(L/2,t+.31,-.08,L+.09,.09,.33,ivory);
    if(front)for(const f of [.18,.78]){
     B(L*f,t+.12,-4.3,1.42,.24,2.04,'#868580');
     B(L*f,t+.26,-4.3,1.16,.05,1.8,'#676c70');
    }
    if(!m&&k===1)for(let a=0;a<6;a++){
     const d=.65+a*.64;
     B(door,grade(door,d)+.017,d,1.48,.036,.63,'#c7bba8');
    }
    // Each opening cuts the entire wall, including the returns on projecting bays.
    const count=front?10:Math.max(1,Math.round(L/2.94)),pitch=L/count;
    for(let a=0;a<count;a++){
     const left=a*pitch,right=left+pitch,u=(left+right)/2;
     const bay=front&&[0,3,6,9].includes(a),depth=bay?.49:0;
     const paint=front&&!bay&&a!==4&&a!==5?ivory:wall;
     const w=Math.min(pitch*.72,bay?1.94:1.45),lo=u-w/2,hi=u+w/2;
     const holes=[];
     if(door+gap>left&&door-gap<right)
      holes.push([Math.max(left,door-gap),Math.min(right,door+gap),floor,entryHead]);
     const levels=m||k===3?3:2;
     if(L>=2.5)for(let f=0;f<levels;f++){
      const v=t-1.85-f*step,sill=v-.77,head=v+.77;
      if(sill<entryHead+.12&&left<door+gap+.12&&right>door-gap-.12)continue;
      holes.push([lo,hi,sill,head]);
      glassSheet(p(lo,sill,depth-.115),p(hi,sill,depth-.115),head-sill);
      for(const edge of [lo,hi])B(edge,v,depth-.055,.075,1.62,.16,ivory);
      B(u,head,depth-.055,w,.075,.16,ivory);
      B(u,sill,depth-.015,w+.18,.09,.31,ivory);
      B(u,v,depth-.084,.042,1.54,.055,ivory);
      B(u,v+.21,depth-.084,w,.045,.055,ivory);
     }
     const strip=(x0,x1,v0,v1)=>{
      if(x1-x0>.001&&v1-v0>.001)
       B((x0+x1)/2,(v0+v1)/2,depth-.1,x1-x0,v1-v0,.2,paint);
     };
     let cursor=floor;
     for(const [l,h,sill,head] of holes.sort((a,b)=>a[2]-b[2])){
      strip(left,right,cursor,sill);
      strip(left,l,sill,head);strip(h,right,sill,head);
      cursor=head;
     }
     strip(left,right,cursor,t);
     if(bay){
      for(const edge of [left+.04,right-.04])B(edge,(floor+t)/2,.15,.08,t-floor,.7,blue);
      for(const v of [y,t-step,t-2*step,t])B(u,v-.054,.24,pitch,.108,.5,ivory);
      B(u,t+.26,.24,pitch,.52,.5,blue);
      B(u,t+.54,.25,pitch+.06,.14,.72,metal);
      B(u,t+.65,.25,pitch+.13,.07,.8,ivory);
     }
     if((front||!m&&(k===3||k===1))&&Math.abs(u-door)>gap+1.2){
      const g=grade(u,.39);
      B(u,g+.06,.39,pitch-.15,.12,.62,'#71553e');
      for(let q=0;q<28;q++){
       const c=u+Math.sin(q*2.4)*pitch*.34,d=.39+.21*Math.cos(q*1.3);
       tri(p(c-.14,g+.1,d),p(c+.14,g+.1,d+.06),p(c+.09,g+.49+.17*Math.cos(q),d+.08),['#56733e','#748544','#a19346'][q%3]);
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'ellsworth-durant-'+way,height,draw,blockedAt});
 });
}
