// OSM ways, Google aerial and March 2025 Haste Street panorama.
// Heights, hidden bays, rear service use, planting and porch dimensions inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const house of [true,false]){
  const way=house?515324718:515324715;
  const [cx,cz]=frame.position(...(house?[37.865114,-122.263875]:[37.8650104,-122.2636524]));
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length<4)continue;
   const pts=h.rim[0].map(([x,z])=>[(x-cx)*.987-(z-cz)*.16,(z-cz)*.987+(x-cx)*.16]);
   const bounds=[0,1].flatMap(k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))]);
   if(bounds.every((v,n)=>Math.abs(v-(house?[-4.5,5.4,-8,9]:[-5.94,5.94,-5,5])[n])<1.45))matches.push({cell,h});
  }
  if(matches.length!==1)continue;
  const {cell,h}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const ring=h.rim[0],edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,u:(a-x)/L,v:(b-z)/L};
  });
  const front=edges.find(e=>e.u>.94&&e.L>4&&e.z<cz-(house?5:3));
  if(!front||edges.some(e=>e.L<.05))continue;
  const door=front.L*(house?.69:.5),gap=house?.72:1.9;
  function blockedAt(x,z){
   return edges.some(e=>{
    const a=(x-e.x)*e.u+(z-e.z)*e.v,d=(x-e.x)*e.v-(z-e.z)*e.u;
    if(a<-.12||a>e.L+.12)return false;
    const delta=Math.abs(a-door);
    if(e===front&&Math.abs(delta-gap)<.1&&d>-.86&&d<(house?1.65:0))return true;
    return Math.abs(d)<.13&&(e!==front||delta>gap);
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,trim='#eee2cb',roof=house?'#66484b':'#ccc9bf';
   const face=e=>surface(e.x,e.z,e.u,e.v,kit);
   for(const e of edges){
    const {band:B}=face(e),L=e.L;
    function wall(a,c,low=y-.85){
     if(c<=a)return;
     B((a+c)/2,(low+t)/2,-.1,c-a,t-low,.2,house?'#b59478':'#bfb7a6');
     if(house)for(let q=Math.max(low,y)+.2;q<t;q+=.24)B((a+c)/2,q,.006,c-a,.018,.024,'#987863');
    }
    if(e===front){
     wall(0,door-gap);wall(door+gap,L);wall(door-gap,door+gap,y+2.96);
     for(const s of [-1,1])B(door+s*gap,y+1.49,-.4,.13,3,.9,trim);
     B(door,y+2.93,-.36,2*gap,.14,.9,trim);
     B(door,y+1.55,-.84,2*gap-.18,2.8,.08,house?'#50382c':'#777b79');
     if(house)B(door,y+2,-.79,.8,1.18,.05,'#35434a');
     else for(let m=1;m<12;m++)B(door,y+.16+m*.23,-.78,3.6,.024,.04,'#535657');
    }else wall(0,L);
    B(L/2,t,.01,L+.16,house?.22:.42,.32,trim);
    if(!house||L<1.7)continue;
    for(let f=0;f<2;f++){
     const count=Math.max(1,Math.round(L/3));
     for(let n=0;n<count;n++){
      const a=(n+.5)*L/count,q=y+2.14+f*3.12;
      if(e===front&&!f&&Math.abs(a-door)<gap+.73)continue;
      B(a,q,.06,1.34,1.85,.11,trim);
      B(a,q,.126,1.1,1.62,.045,'#46535a');
      B(a,q,.16,1.16,.07,.06,trim);
      B(a,q-.93,.12,1.52,.12,.27,trim);
     }
    }
   }
   const {p,band:B}=face(front);
   const pts=ring.map(([x,z])=>new kit.T.Vector2(x,z));
   for(const ids of kit.T.ShapeUtils.triangulateShape(pts,[])){
    const vertices=ids.map(k=>[pts[k].x,t+.05,pts[k].y]);
    kit.tri(...vertices,roof);
    kit.tri(...vertices.reverse(),roof);
   }
   if(!house)return;
   const w=front.L,depth=Math.max(...ring.map(([x,z])=>(z-front.z)*front.u-(x-front.x)*front.v));
   const ridge=d=>p(w/2,t+2.05,d);
   const near=.22,far=-depth-.22;
   kit.tri(p(w+.2,t,near),p(-.2,t,near),ridge(near),'#b59478');
   kit.tri(p(-.2,t,far),p(w+.2,t,far),ridge(far),'#b59478');
   for(const a of [-.22,w+.22]){
    const [start,end]=a<0?[near,far]:[far,near];
    const A=p(a,t,start),C=p(a,t,end);
    kit.tri(A,C,ridge(start),roof);
    kit.tri(C,ridge(end),ridge(start),roof);
   }
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return kit.ground(x,z)};
   for(let n=0;n<5;n++){
    const d=.19+n*.34,g=grade(door,d),top=g+Math.max(.09,y+.59-g)*(5-n)/5;
    B(door,(g+top)/2,d,1.46,top-g,.35,'#928579');
    for(const s of [-1,1]){
     B(door+s*gap,top+.42,d,.045,.86,.045,'#48423c');
     B(door+s*gap,top+.85,d,.065,.07,.36,'#48423c');
    }
   }
   for(let n=0;n<12;n++){
    const d=1.9+n*.42;
    B(door,grade(door,d)+.012,d,1.44,.05,.43,'#b9afa1');
    for(let k=0;k<4;k++){
     const a=door-1.19-k*.82;
     B(a,grade(a,d),d,.83,.055,.43,'#737d41');
    }
   }
   for(let n=0;n<6;n++){
    const a=.28+n*.43,g=grade(a,.54);
    for(let k=0;k<16;k++){
     const u=a+.32*Math.cos(k*2.4),d=.54+.35*Math.sin(k*2.4);
     kit.tri(p(u-.16,g,d),p(u+.15,g,d+.12),p(a,g+.57+.15*Math.cos(k),.54),['#415331','#61723e','#384b32'][k%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-'+way,height:house?6.85:3.6,draw,blockedAt});
 }
}
