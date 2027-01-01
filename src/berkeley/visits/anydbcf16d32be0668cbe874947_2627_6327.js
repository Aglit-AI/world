// OSM ways (contributors, ODbL), Esri World Imagery, 37.86505 -122.2614.
// Aerial roof breaks, parking edges, walk and lawn. Wall colors, fenestration,
// entrance recesses, rear building height and planting species are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [669459343,[[3046,2258],[3049,2281],[3031,2283],[3028,2261]]],
 [669459350,[[3100,2356],[3071,2361],[3061,2299],[3078,2296],[3080,2308],[3092,2306]]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of sites){
  const apt=way===669459350;
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.88));
   if(r.every(Boolean)&&new Set(r).size===r.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const width=edges[0].l,mid=width*.5;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.15;
    const dist=Math.abs(u-mid);
    return Math.abs(d)<.15&&dist>.92||d<0&&d>-.96&&Math.abs(dist-.92)<.09;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(edges[0]);
   const wall=apt?'#d1c5ae':'#b4aaa0',trim='#f1ead9',metal='#45474a';
   edges.forEach((edge,k)=>{
    const {band:B}=face(edge),L=edge.l;
    const low=Math.min(y,ground(edge.x,edge.z),ground(...r[(k+1)%r.length]))-.24;
    function panel(a,c){
     B((a+c)/2,(low+t)/2,-.09,c-a,t-low,.18,wall);
     B((a+c)/2,y+.12,.018,c-a,.24,.05,'#948a7c');
    }
    if(k)panel(0,L);
    else{
     panel(0,mid-.92);panel(mid+.92,L);
     B(mid,(t+y+2.44)/2,-.09,1.84,t-y-2.44,.18,wall);
     for(const s of [-1,1]){
      B(mid+s*.92,y+1.22,-.5,.13,2.44,1,trim);
      B(mid+s*.69,y+1.13,-.91,.38,2.26,.06,'#37464c');
      B(mid+s*.49,y+1.13,-.88,.07,2.26,.08,metal);
     }
     B(mid,y+2.42,-.39,2.06,.13,1.35,trim);
     B(mid,y+2.3,-.92,1.84,.24,.1,metal);
     B(mid,y-.055,-.45,1.84,.11,1,'#a29585');
    }
    B(L/2,t-.11,0,L+.22,.22,.34,trim);
    B(L/2,t+.025,.12,L+.27,.09,.14,metal);
    if(apt)B(L/2,y+3.16,.02,L,.12,.085,'#b2a491');
    const n=Math.max(1,Math.round(L/2.85));
    for(let f=0;f<(apt?2:1);f++)for(let m=0;m<n;m++){
     const u=L*(m+.5)/n,v=y+1.63+f*3.1;
     if(!k&&!f&&Math.abs(u-mid)<1.83)continue;
     B(u,v,.025,1.57,1.53,.09,trim);
     B(u,v,.08,1.39,1.36,.04,(m+f)%3?'#46565e':'#607079');
     B(u,v,.116,.055,1.39,.05,trim);
     B(u,v+.28,.116,1.4,.05,.05,trim);
     B(u,v-.78,.1,1.68,.1,.23,'#a29784');
    }
   });
   // Hip planes run into a lower rear wing at the apartment notch.
   const corners=r.map(([x,z])=>[x,t+.07,z]);
   const depth=edges[1].l,rise=apt?1.85:1.08;
   const A=p(mid,t+rise,-mid*.83),B=p(mid,t+rise,-depth+mid*.83);
   const [a,c,d,e,f,g]=corners;
   tri(a,A,c,'#77716d');
   quad(c,A,B,d,'#686461');
   tri(d,B,e,'#827b75');
   if(apt){
    tri(e,B,f,'#79736e');
    const C=p(width*.23,t+1.02,-depth+width*.68);
    tri(f,B,C,'#67635f');tri(f,C,g,'#827c76');
    tri(g,C,a,'#726e6c');tri(a,C,A,'#736f6d');tri(A,C,B,'#706d69');
   }else quad(e,B,A,a,'#635f5c');
   if(!apt)return;
   // Brick walk follows the local grade. Keep the east driveway clear.
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   for(let n=0;n<14;n++){
    const d=.14+n*.28;
    band(mid,grade(mid,d)-.01,d,1.85,.07,.278,n%3?'#aa7765':'#a26f5c');
    for(const s of [-1,1]){
     const u=mid+s*3.42;
     band(u,grade(u,d)-.025,d,4.91,.075,.284,s>0?'#88804f':'#676b40');
    }
   }
   for(const s of [-1,1])for(let n=0;n<12;n++){
    const u=mid+s*(1.24+n*.38),d=s>0?3.4:1.18;
    const base=grade(u,d);
    for(let m=0;m<19;m++){
     const angle=m*2.4,x=u+.29*Math.cos(angle),z=d+.33*Math.sin(angle);
     tri(p(x-.14,base,z),p(u,base+.62+.16*Math.sin(m+n),d),p(x+.13,base,z+.14),
      ['#46532c','#63733c','#78854b'][m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'dwight-'+way,height:apt?6.38:3.46,draw,blockedAt});
 }
}
