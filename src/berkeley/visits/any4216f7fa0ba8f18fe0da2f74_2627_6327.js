// OSM full ways, Google aerial and July 2024 University Ave. Heights,
// party walls, rear windows and roof pitches inferred. No yard at sidewalk.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [[1896,582],[1861,588],[1859,577],[1864,511],[1864,501],[1863,486],[1932,475],[1935,491],[1906,496],[1905,508],[1902,529]],
 [[1909,580],[1896,582],[1902,529]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach((pins,shop)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length<3)continue;
   const ring=h.rim[0];
   if(pts.slice(0,2).every(([x,z])=>ring.some(([a,b])=>Math.hypot(x-a,z-b)<.85))&&
    ring.every(([x,z])=>pts.some(([a,b])=>Math.hypot(x-a,z-b)<1.2))&&
    pts.some(([x,z],n)=>n>1&&z<pts[0][1]-20&&ring.some(([a,b])=>Math.hypot(x-a,z-b)<1)))hits.push({cell,h});
  }
  if(hits.length!==1)return;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=pts.map(([x,z],k)=>{
   const [a,b]=pts[(k+1)%pts.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=sides[0].l,doors=shop?[W*.39]:[W*.248,W*.752],height=shop?5.9:18.4;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.08||u>l+.08)return false;
    if(k)return Math.abs(d)<.11;
    const off=Math.min(...doors.map(c=>Math.abs(c-u)));
    return Math.abs(d)<.12&&off>.86||d<0&&d>-.72&&Math.abs(off-.91)<.06;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const cream='#dcc59f',rose='#bf7956',blue='#345684',iron='#273733',glass='#304051',tile='#ae5137';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const slab=(a,c,lo,hi,d,color,th=.18)=>B((a+c)/2,(lo+hi)/2,d,c-a,hi-lo,th,color);
   sides.slice(1).forEach((s,k)=>{
    const {band}=face(s),L=s.l;
    band(L/2,(t+y-1)/2,-.09,L,t-y+1,.18,shop?rose:cream);
    band(L/2,t,.02,L,.28,.31,iron);
    if(shop)return;
    const count=Math.floor(L/3.5);
    for(let n=0;n<count;n++)for(let f=0;f<4;f++){
     const u=L*(n+.5)/count,v=y+7.45+2.93*f;
     band(u,v,.02,1.46,1.92,.1,glass);
     band(u,v,.09,.06,1.91,.06,iron);
     band(u,v-.98,.07,1.62,.12,.23,cream);
    }
   });
   // Cut each arch out of the actual wall, leaving the central door passable.
   const top=y+5.85;
   let prev=0;
   for(const c of doors){
    const r=shop?1.35:2.39,s=y+3.52;
    slab(prev,c-r,y-1,top,-.09,rose);
    prev=c+r;
    const [x,,z]=p(c,0,0),g=ground(x,z);
    for(const dir of [-1,1]){
     const a=c+dir*.91;
     B(a,(g+s)/2,-.35,.1,s-g,.72,iron);
     B(c+dir*(r+.96)/2,(g+s)/2,-.17,r-.96,s-g,.07,glass);
     B(c+dir*(r+.96)/2,g+.27,-.1,r-.96,.54,.22,blue);
     B(c+dir*r,s-.12,0,.48,.22,.54,cream);
    }
    for(let n=0;n<24;n++){
     const q=(m,D,d)=>p(c+D*Math.cos(m*Math.PI/24),s+.73*D*Math.sin(m*Math.PI/24),d);
     const a=q(n,r,0),e=q(n+1,r,0);
     quad(a,e,[e[0],top,e[2]],[a[0],top,a[2]],rose);
     quad(q(n,r,.06),q(n+1,r,.06),q(n+1,r+.4,.06),q(n,r+.4,.06),n%2?rose:'#d29269');
     tri(p(c,s,-.14),q(n,r,-.14),q(n+1,r,-.14),glass);
    }
    B(c,s,-.04,2*r,.32,.29,iron);
    for(let n=1;n<8;n++)B(c-r+2*r*n/8,s+.39,-.1,.05,.76,.07,iron);
   }
   slab(prev,W,y-1,top,-.09,rose);
   B(W/2,top,0,W,.25,.51,cream);
   const roof=pts.map(([x,z])=>[x,t,z]);
   for(const [a,c,d] of shop?[[0,1,2]]:[[0,1,2],[0,2,10],[2,3,10],[3,9,10],[3,4,9],[4,8,9],[4,5,8],[5,6,8],[6,7,8]])
    tri(roof[a],roof[d],roof[c],'#b6a79a');
   // Course joints and stepped cornice, kept clear of the shop openings.
   for(let n=1;n<10;n++){
    let left=0;
    for(const c of doors){
     const r=shop?1.35:2.39;
     slab(left,c-r,y+n*.55,y+n*.55+.038,.012,'#885543',.035);
     left=c+r;
    }
    slab(left,W,y+n*.55,y+n*.55+.038,.012,'#885543',.035);
   }
   if(shop){
    B(W/2,top-.31,.09,W,.19,.45,iron);
    for(let n=0;n<24;n++)B((n+.5)*W/24,t+.13,-.31,W/26,.16,1.44,n%2?tile:'#c67c58');
    return;
   }
   const [a,plaque,c0]=p(doors[0],y+3.31,.14);
   B(doors[0],plaque,.04,4.64,.61,.17,iron);
   kit.signs?.push({name:'KRISHNA COPY',engraved:true,light:true,theme:{tint:'#fff7e9'},
    plaque,projection:.03,letterHeight:.32,front:{a,c:c0,nx:sides[0].dz,nz:-sides[0].dx,l:4.3}});
   // Rear tiled wing and planted roof strip visible from above.
   const rear=face(sides[5]),L=sides[5].l;
   for(const d of [0,-7.6]){
    const q=rear.p;
    const edge=[q(0,t,d),q(L,t,d),q(L-3,t+1.55,-3.8),q(3,t+1.55,-3.8)];
    quad(...(d===0?edge.reverse():edge),tile);
   }
   for(const u of [0,L])tri(rear.p(u,t,u?-7.6:0),rear.p(u,t,u?0:-7.6),rear.p(u?L-3:3,t+1.55,-3.8),tile);
   const bed=face(sides[9]);
   bed.band(4.8,t+.14,-3,8.6,.28,3.1,'#776454');
   for(let n=0;n<60;n++){
    const u=.8+n%12*.72,d=-4.1+Math.floor(n/12)*.55;
    bed.band(u,t+.31,d,.71,.22+.1*Math.cos(n),.56,['#69743c','#88954f','#566634'][n%3]);
   }
   B(W/2,(top+t)/2,-1.39,W,t-top,.2,cream);
   for(const c of doors){
    const west=c>W/2,H=west?t+3.4:t;
    B(c,(top+H)/2,-.19,W*.436,H-top,.38,cream);
    for(const v of [y+7.5,y+16.75])for(const dir of [-1,1]){
     B(c+dir*.75,v,.02,1.13,1.95,.09,glass);
     B(c+dir*.75,v,.1,.054,1.95,.06,iron);
    }
    B(c,y+12,.04,3.32,5.85,.14,blue);
    for(const dir of [-1,1]){
     const a=c+dir*.77;
     B(a,y+11.73,.14,1.32,4.84,.09,glass);
     B(a,y+11.73,.22,.05,4.84,.06,iron);
     for(let n=1;n<8;n++)B(a,y+9.31+n*.6,.2,1.32,.048,.06,iron);
     for(let n=0;n<12;n++){
      const arc=m=>p(a+.66*Math.cos(m*Math.PI/12),y+14.15+.66*Math.sin(m*Math.PI/12),.19);
      tri(p(a,y+14.15,.19),arc(n+1),arc(n),glass);
     }
    }
    for(let n=0;n<15;n++)B(c-1.47+n*.21,y+11.8,.245,.17,.16,.04,n%2?tile:cream);
    for(const v of [y+8.94,y+15.18,H])B(c,v,.04,W*.45,.22,.51,cream);
    if(west){
     B(c,t+1.66,-3.1,W*.43,3.42,6.05,cream);
     for(let n=-1;n<=1;n++)B(c+n*.82,t+1.74,.04,.68,2.18,.12,iron);
    }
    B(c,H,.02,W*.47,.34,.81,iron);
    const w=W*.234,A=p(c-w,H,.44),C=p(c+w,H,.44),D=p(c+w,H,-6.4),E=p(c-w,H,-6.4);
    for(const [a,b] of [[A,C],[C,D],[D,E],[E,A]])tri(b,a,p(c,H+1.54,-3),tile);
   }
   B(W/2,(top+t)/2,-1.22,W*.14,t-top,.22,'#8e7258');
   for(let n=0;n<4;n++){
    const floor=top+n*3.1,mid=W/2,r=W*.066;
    B(mid,floor,-.62,W*.135,.75,1.27,cream);
    B(mid,floor+.93,-.08,2*r,.075,.09,iron);
    for(let j=-5;j<=5;j++)B(mid+j*r/5.5,floor+.64,-.08,.035,.56,.045,iron);
    // Recessed loggia with a curved soffit and open space above the rail.
    for(let j=0;j<16;j++){
     const at=(m,d)=>p(mid+r*Math.cos(m*Math.PI/16),floor+2.06+.64*Math.sin(m*Math.PI/16),d);
     const a=at(j,0),b=at(j+1,0);
     quad(a,b,[b[0],floor+2.84,b[2]],[a[0],floor+2.84,a[2]],cream);
     quad(a,at(j,-1.1),at(j+1,-1.1),b,'#a48b70');
    }
   }
  }
  replaceDefault(cell,h,{id:shop?'university-42638911':'bachenheimer-42638909',height,draw,blockedAt});
 });
}
