// OSM contributors, ways 37060773 and 43047375. LoopNet Haste street/aerial
// and Tripadvisor Telegraph photos. Heights, rear finishes, roof depths,
// door offsets and planting inferred. Leave existing street trees in place.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [37060773,[[3606,2145],[3599,2101],[3669,2089],[3677,2133]]],
 [43047375,[[3709,2158],[3672,2165],[3667,2138],[3680,2136],[3673,2101],[3671,2101],[3671,2096],[3678,2095],[3677,2088],[3695,2084]]]
];
function roofFaces(points){
 const ids=points.map((_,i)=>i),out=[];
 function cross(i,j,k){
  const [x,z]=points[i],[a,b]=points[j],[u,v]=points[k];
  return (a-x)*(v-z)-(b-z)*(u-x);
 }
 while(ids.length>2){
  const n=ids.length;
  const index=ids.findIndex((b,i)=>{
   const a=ids[(i+n-1)%n],c=ids[(i+1)%n];
   if(cross(a,b,c)<=0||ids.some(k=>k!==a&&k!==b&&k!==c&&
    cross(a,b,k)>=0&&cross(b,c,k)>=0&&cross(c,a,k)>=0))return false;
   out.push([a,c,b]);return true;
  });
  if(index<0)return [];
  ids.splice(index,1);
 }
 return out;
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of sites){
  const shop=way===37060773,hits=[];
  const coords=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=coords.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.82));
   if(!r.every(Boolean)||new Set(r).size!==pins.length)continue;
   if(h.rim[0].every(([x,z])=>r.some(([a,b],k)=>{
    const [c,d]=r[(k+1)%r.length],dx=c-a,dz=d-b;
    const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a-f*dx,z-b-f*dz)<.65;
   })))hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const faces=roofFaces(r);
  if(!faces.length)continue;
  const walls=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=walls[0].l,door=W*(shop ? .5 : .54),gap=shop?1.4:1.16;
  const depth=shop?1.05:1.65;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d+.1)<.16;
    const off=Math.abs(u-door);
    return off>gap&&Math.abs(d+.1)<.16||
     Math.abs(off-gap)<.11&&d>=-depth&&d<=0||
     !shop&&u>1&&u<door-gap-.25&&Math.abs(d-.55)<.09;
   });
  }
  function draw(b,kit){
   const {ground,tri,glassSheet}=kit,Y=b.base,E=b.eave-(shop?3.45:0);
   const cream='#e9dfca',dark='#242329',red='#983635';
   const side=s=>surface(s.x,s.z,s.dx,s.dz,kit);
   const {p,band:B}=side(walls[0]);
   const grade=u=>{const [x,,z]=p(u,0,0);return ground(x,z)};
   const floor=grade(door),spring=floor+2.46;
   // The floor meets the original threshold. Keep both faces of the roof.
   for(const face of faces){
    const at=y=>face.map(k=>[r[k][0],y,r[k][1]]);
    tri(...at(floor-.008),'#958875');
    if(!shop)tri(...at(E-.04).reverse(),cream);
   }
   const bays=[];
   if(shop){
    for(let k=0;k<10;k++){
     const u=(k+.5)*W/10;
     if(Math.abs(u-door)>=gap+W/20)bays.push([u,W/20-.07,grade(u)+.79,grade(u)+2.65]);
    }
   }else{
    for(let u=1.4;u+.71<door-gap-.12;u+=1.6)
     bays.push([u,.71,grade(u)+.58,grade(u)+2.55]);
   }
   walls.forEach((s,k)=>{
    const {band}=side(s),l=s.l;
    function wall(a,c,low,top,color){
     if(c>a&&top>low)band((a+c)/2,(low+top)/2,-.1,c-a,top-low,.2,color);
    }
    if(k)wall(0,l,Y-1.3,E,shop?'#afa896':cream);
    else{
     const paint=shop?dark:cream,frameColor=shop?red:'#674b36';
     for(const [start,end] of [[0,door-gap],[door+gap,l]]){
      let cursor=start;
      for(const [u,half,sill,head] of bays){
       const a=u-half,c=u+half;
       if(a<start||c>end)continue;
       wall(cursor,a,Y-1.3,E,paint);
       wall(a,c,Y-1.3,sill,paint);
       wall(a,c,head,E,paint);
       const w=.048;
       for(const x of [a+w/2,c-w/2])B(x,(head+sill)/2,-.08,w,head-sill,.12,frameColor);
       for(const y of [sill+w/2,head-w/2])B(u,y,-.08,c-a-2*w,w,.12,frameColor);
       glassSheet(p(a+w,sill+w,-.105),p(c-w,sill+w,-.105),head-sill-2*w);
       cursor=c;
      }
      wall(cursor,end,Y-1.3,E,paint);
     }
     if(shop)wall(door-gap,door+gap,spring,E,dark);
     else for(let n=0;n<32;n++){
      const u=(n+.5)/16-1;
      wall(door+u*gap-gap/32,door+u*gap+gap/32,spring+gap*Math.sqrt(1-u*u),E,cream);
     }
    }
    if(!shop||k%2)band(l/2,E+.08,-.12,l,.16,.3,shop?'#766c60':'#bd9774');
   });
   for(const sign of [-1,1]){
    B(door+sign*(gap+.06),floor+1.22,-depth/2,.12,2.46,depth,dark);
    B(door+sign*(gap-.1),floor+1.12,-depth,.16,2.24,.1,'#625041');
   }
   B(door,floor-.045,-depth/2,2*gap,.09,depth,'#988879');
   B(door,spring-.05,-depth/2,2*gap,.1,depth,dark);
   if(shop){
    const L=walls[1].l;
    const roofPoint=(u,v,y)=>{
     if(v!==L)return p(u,y,-v);
     const t=u/W;
     return [r[3][0]*(1-t)+r[2][0]*t,y,r[3][1]*(1-t)+r[2][1]*t];
    };
    const arc=(u,v,h=0)=>roofPoint(u,v,E+3.45*4*u*(W-u)/(W*W)+h);
    for(let n=0;n<32;n++){
     const a=n*W/32,c=(n+1)*W/32;
     tri(arc(a,0),arc(a,L),arc(c,0),'#a69b88');
     tri(arc(c,0),arc(a,L),arc(c,L),'#a69b88');
     tri(arc(a,0,-.06),arc(c,0,-.06),arc(a,L,-.06),cream);
     tri(arc(c,0,-.06),arc(c,L,-.06),arc(a,L,-.06),cream);
     for(const v of [0,L]){
      const col=v?'#b3aa9b':'#405266';
      tri(roofPoint(a,v,E),roofPoint(c,v,E),arc(c,v),col);
      tri(roofPoint(a,v,E),arc(c,v),arc(a,v),col);
     }
     ['#9d3440','#e69739','#e5cb68','#517b56','#40527a'].forEach((color,m)=>{
      const h=-m*.135;
      tri(arc(a,-.05,h),arc(c,-.05,h),arc(c,-.05,h-.14),color);
      tri(arc(a,-.05,h),arc(c,-.05,h-.14),arc(a,-.05,h-.14),color);
     });
    }
    B(W/2,E-.97,1.04,W,.21,2.28,'#cec3ac');
    B(W/2,E-.96,2.17,W,.18,.1,'#62372a');
    for(let k=0;k<10;k++){
     const u=(k+.5)*W/10;
     if(Math.abs(u-door)<gap+W/20)continue;
     const g=grade(u);
     B(u,g+.74,.06,W/10,.085,.12,red);
     B(u-W/20,g+1.58,.05,.105,2.95,.11,red);
     for(let m=1;m<4;m++)B(u,g+.17*m,.012,W/10,.012,.03,'#5a5351');
    }
   }else{
    for(const [a,c,d] of faces)tri(...[a,c,d].map(k=>[r[k][0],E,r[k][1]]),'#938d83');
    for(let n=0;n<24;n++){
     const a=n*Math.PI/24,c=(n+1)*Math.PI/24;
     const q=(v,t)=>p(door+Math.cos(v)*t,spring+Math.sin(v)*t,.04);
     tri(q(a,gap),q(a,gap+.17),q(c,gap+.17),'#cfbda6');
     tri(q(a,gap),q(c,gap+.17),q(c,gap),'#cfbda6');
    }
    const end=door-gap-.25;
    for(let u=1;u<end;u+=.15)B(u,grade(u)+.95,.55,.032,1.9,.035,dark);
    for(const h of [.19,1.77])B((1+end)/2,floor+h,.55,end-1,.055,.06,dark);
    for(let u=1;u<end;u+=.24)B(u,floor+3.37,.44,.23,.17,1.1,'#b4825f');
    for(const [u] of bays){
     B(u,grade(u)+.27,.24,1.55,.54,.43,'#a36047');
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-haste-'+way,height:shop?8.1:4.6,draw,blockedAt});
 }
}
