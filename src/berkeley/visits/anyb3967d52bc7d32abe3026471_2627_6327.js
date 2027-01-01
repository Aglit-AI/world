// Haste Street. OSM contributors, Google aerial and June 2025 street panorama.
// Rear fenestration, concealed entries, stair dimensions and planting inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [515324732,2522,2284,2584,2273,2534,2354,4,12.35,'#e3e3df'],
 [515324739,2501,2296,2511,2294,2511,2334,2,6.15,'#93939f'],
 [515324740,2466,2296,2488,2295,2477,2365,2,6.7,'#b29984']
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const point=(u,v)=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span];
 for(const [way,u,v,r,s,m,n,floors,height,paint] of sites){
  const pins=[point(u,v),point(r,s),point(m,n)],hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&pins.every(([x,z])=>h.rim[0].some(([a,c])=>Math.hypot(a-x,c-z)<1.32)))hits.push({cell,h});
  }
  if(hits.length!==1)continue;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const ring=h.rim[0].slice();
  if(ring.reduce((a,[x,z],k)=>a+x*ring[(k+1)%ring.length][1]-z*ring[(k+1)%ring.length][0],0)<0)ring.reverse();
  const edges=ring.flatMap(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return l>.001?[{x,z,l,dx:(a-x)/l,dz:(c-z)/l}]:[];
  });
  const front=edges.filter(e=>e.dx>.85&&Math.abs(e.z-pins[0][1])<2).sort((a,b)=>b.l-a.l)[0];
  if(!front||front.l<3.5)continue;
  const apt=floors===4,house=way===515324739,W=front.l,door=W*(apt?.28:house?.18:.5),gap=apt?1.23:.58;
  const garage=W*.68;
  const gaps=apt?[[door,gap],[garage,3.6]]:[[door,gap]];
  const blockedAt=(x,z)=>edges.some(e=>{
   const a=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(x-e.x)*e.dz-(z-e.z)*e.dx;
   if(e!==front)return a>=-.06&&a<=e.l+.06&&Math.abs(d)<.13;
   if(d<0&&d>-1.12&&gaps.some(([c,w])=>Math.abs(Math.abs(a-c)-w)<.09))return true;
   if(!apt&&d>.04&&d<2.46&&Math.abs(Math.abs(a-door)-gap-.06)<.064)return true;
   if(house&&Math.abs(d-4)<.1&&a>door+gap+.14&&a<W)return true;
   return a>=0&&a<=W&&Math.abs(d)<.12&&!gaps.some(([c,w])=>Math.abs(a-c)<w);
  });
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave,white='#f3ede1',iron='#383d44',glass='#506371';
   const face=e=>surface(e.x,e.z,e.dx,e.dz,kit);
   const {band:B,p}=face(front);
   for(const e of edges){
    const {band}=face(e),L=e.l;
    function wall(a,c,lo,hi,color){
     if(c>a)band((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,color);
    }
    let start=0;
    if(e===front)for(const [a,w] of gaps){
     wall(start,a-w,y-.92,y+2.43,apt?'#646669':paint);
     for(const side of [-1,1])band(a+side*w,y+1,-.55,.1,2.86,1.1,iron);
     band(a,y+2.37,-.55,w*2,.12,1.1,white);
     if(a===door){
      band(a-w+.13,y+1.12,-1,.26,2.25,.09,glass);
      band(a,y+2.52,.46,w*2+.6,.13,1.12,white);
     }
     start=a+w;
    }
    wall(start,L,y-.92,y+2.43,apt?'#646669':paint);
    wall(0,L,y+2.43,t,paint);
    band(L/2,t,.025,L+.09,.16,.32,white);
    if(house)for(let q=y+.15;q<t;q+=.17){
     const strip=(a,c)=>{if(c>a)band((a+c)/2,q,.008,c-a,.016,.022,'#777887')};
     if(e===front&&q<y+2.43){strip(0,door-gap);strip(door+gap,L)}
     else strip(0,L);
    }
    const count=e===front?(apt?9:house?2:3):Math.floor(L/3.1);
    for(let row=apt?1:0;row<floors;row++)for(let k=0;k<count;k++){
     const a=L*(k+.5)/count,base=y+height*row/floors;
     if(!row&&e===front&&Math.abs(a-door)<gap+1)continue;
     const balcony=apt&&e===front&&(k===2||k===6);
     const w=balcony?2.3:Math.min(L/count*.69,house?1.33:1.95),H=balcony?2.19:1.4;
     const mid=base+(balcony?1.16:1.64);
     band(a,mid,.019,w+.15,H+.16,.055,white);
     band(a,mid,.054,w,H,.039,glass);
     band(a,mid,.082,.055,H,.04,white);
     band(a,mid+(house?0:.37),.087,w,.048,.04,white);
     if(balcony){
      band(a,base,.65,3.2,.15,1.56,white);
      band(a,base+1,1.4,3.2,.07,.07,iron);
      for(let j=-10;j<=10;j++)band(a+j*.155,base+.52,1.4,.036,.99,.04,iron);
      for(const sign of [-1,1])band(a+sign*1.56,base+1,.7,.055,.06,1.4,iron);
     }
     if(apt&&e===front)band(a-w/2-.1,base+1.5,.085,.076,3.09,.08,iron);
    }
   }
   // Partition the concave roof at vertex rows to retain the side courts.
   const rows=[...new Set(ring.map(q=>q[1]))].sort((a,b)=>a-b);
   for(let k=1;k<rows.length;k++){
    const lo=rows[k-1],hi=rows[k],mid=(lo+hi)/2;
    const at=(e,z)=>[e.x+(z-e.z)*e.dx/e.dz,t,z];
    const lines=edges.filter(e=>(e.z>mid)!==(e.z+e.dz*e.l>mid)).sort((a,b)=>at(a,mid)[0]-at(b,mid)[0]);
    for(let j=1;j<lines.length;j+=2){
     const a=lines[j-1],c=lines[j],roof=house?'#777682':'#ccc9bf';
     tri(at(a,lo),at(a,hi),at(c,hi),roof);
     tri(at(a,lo),at(c,hi),at(c,lo),roof);
    }
   }
   if(house){
    for(const [a,c,d] of [[-.23,W+.23,0],[-1,W+1,-6.5]]){
     const peak=p((a+c)/2,t+2.12,d+.28),l=p(a,t,d+.28),r=p(c,t,d+.28);
     tri(l,peak,r,paint);
     const far=p((a+c)/2,t+2.12,d-6.5);
     tri(p(c,t,d-6.5),far,p(a,t,d-6.5),paint);
     for(const [x,q] of [[a,l],[c,r]]){
      const end=p(x,t,d-6.5);
      if(x===a){tri(q,end,far,'#626473');tri(q,far,peak,'#626473')}
      else{tri(q,far,end,'#626473');tri(q,peak,far,'#626473')}
      B(x,t,d-3.11,.14,.16,6.78,white);
      const edge=p(x,t-.14,d+.3),crest=p((a+c)/2,t+1.98,d+.3);
      tri(q,peak,crest,white);tri(q,crest,edge,white);
     }
    }
    B(W/2,t+.31,.31,.91,1.35,.09,white);B(W/2,t+.31,.37,.76,1.21,.05,glass);
   }
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return ground(x,z)};
   for(let k=0;k<10;k++){
    const d=.3+k*.6,g=grade(door,d),top=g+Math.max(0,y-g)*(1-k/10);
    const rise=Math.max(0,top-g);
    B(door,top-.07-rise/2,d,gap*2+.18,.14+rise,.61,'#bcb6a9');
    if(!apt&&k<4)for(const side of [-1,1]){
     const u=door+side*(gap+.06),base=grade(u,d);
     B(u,top+.92,d,.075,.074,.62,white);
     for(const off of [-.24,0,.24]){
      const h=Math.max(.1,top+.92-base);
      B(u,base+h/2,d+off,.047,h,.047,iron);
     }
    }
   }
   if(house)for(let a=door+gap+.24;a<W;a+=.16)B(a,grade(a,4)+.51,4,.15,1.1,.1,'#523f39');
   for(const a of (apt?[1,5,11,12,26]:house?[W-.7]:[.6,W-.6])){
    if(a>W||gaps.some(([c,w])=>Math.abs(a-c)<w+.56))continue;
    const g=grade(a,1.75);
    B(a,g+.08,1.75,1.1,.22,2.55,'#6e5443');
    for(let k=0;k<52;k++){
     const x=a+.42*Math.sin(2.4*k),d=1.75+1.07*Math.cos(k*.77);
     tri(p(x-.16,g+.15,d),p(x+.16,g+.15,d+.1),p(x+.07,g+.84+.23*Math.sin(k),d+.16),['#586537','#71834b','#394f35'][k%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-'+way,height,draw,blockedAt});
 }
}
