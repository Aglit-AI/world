// Shattuck at Channing, OSM ways 43150566/7, Google aerial and March 2025 Street View.
// Heights, return bays, roof pitch and concealed rear elevations inferred. Keep existing street trees.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [[1954,2077],[1952,2050],[1993,2043],[2015,2040],[2018,2055],[2009,2056],[2011,2069]],
 [[1957,2113],[1954,2077],[2011,2069],[2009,2056],[2018,2055],[2034,2053],[2036,2068],[2041,2101]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach((pins,n)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0],near=([x,z],set)=>set.some(([a,b])=>Math.hypot(x-a,z-b)<1.15);
   if(!ring.every(q=>near(q,pts))||!pts.filter((_,k)=>!(n?[4,6]:[2]).includes(k)).every(q=>near(q,ring)))continue;
   const start=ring.findIndex(q=>near(q,[pts[0]]));
   let r=ring.slice(start).concat(ring.slice(0,start));
   if(!near(r[1],[pts[1]]))r=[r[0],...r.slice(1).reverse()];
   if(near(r[1],[pts[1]]))hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const height=n?8.8:5.15;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],L=Math.hypot(a-x,b-z),dx=(a-x)/L,dz=(b-z)/L;
   const south=n&&k===r.length-1;
   return {x,z,L,dx,dz,south,door:k===0?L*(n?.49:.4):south?L*.55:null};
  });
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,L,dx,dz,door})=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<0||u>L)return false;
    if(door!==null&&Math.abs(u-door)<1.15)return d<0&&d> -1.18&&Math.abs(u-door)>1;
    return d>-.22&&d<.09;
   });
  }
  function draw(b,kit){
   const {ground,tri,T}=kit,y=b.base,t=b.eave,wall=n?'#c38c63':'#a24437',trim='#f1d8ae',blue='#26325d',metal='#343739';
   const roof=r.map(([x,z])=>[x,t,z]);
   for(const [a,c,d] of T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(roof[a],roof[d],roof[c],n?'#835550':'#c7c3b9');
   sides.forEach(({x,z,L,dx,dz,south,door},k)=>{
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const grade=u=>{const [X,,Z]=p(u,0,.1);return ground(X,Z)};
    const front=k===0||south;
    function panel(a,c){
     if(c<=a)return;
     const w=c-a,u=(c+a)/2;
     B(u,(y+t-1.4)/2,-.1,w,t-y+1.4,.2,front?wall:'#bda990');
     if(!front)return;
     if(n){
      B(u,y+1.42,.01,w,4,.05,blue);
      for(let v=y+.12;v<y+3.38;v+=.22)B(u,v,.04,w,.014,.012,'#575877');
     }
     const count=Math.max(1,Math.round(w/(south?4.4:3.6))),step=w/count;
     for(let m=0;m<count;m++){
      const q=a+(m+.5)*step,g=grade(q),W=step-.53;
      if(W<.3)continue;
      B(q,(g+y+3.25)/2,.07,W,y+3.05-g,.08,metal);
      B(q,(g+y+3.25)/2,.12,W-.18,y+2.84-g,.04,n?'#48636b':'#988e76');
      B(q,y+2.68,.16,W,.085,.07,metal);
      B(q,y+1.7,.16,.07,3,.07,metal);
      if(n){
       B(q,y+5.93,.04,W*.79,3.58,.1,metal);
       B(q,y+5.93,.1,W*.73,3.38,.05,'#425464');
       for(let j=-2;j<=2;j++)B(q+j*W*.124,y+5.93,.14,.045,3.45,.05,metal);
       for(let j=-3;j<=3;j++)B(q,y+5.93+j*.43,.14,W*.76,.045,.05,metal);
       if(south||m===0)B(q,y+3.35,.62,step-.2,.22,1.22,'#20524d');
      }
     }
    }
    if(door===null)panel(0,L);
    else{
     panel(0,door-1.12);panel(door+1.12,L);
     B(door,(t+y+3.17)/2,-.1,2.24,t-y-3.17,.2,wall);
     const g=grade(door);
     for(const sign of [-1,1]){
      B(door+sign*1.07,(g+y+3.17)/2,-.58,.1,y+3.17-g,1.16,wall);
      B(door+sign*.96,(g+y+3.17)/2,-1.14,.13,y+3.17-g,.1,metal);
     }
     B(door,y+3.12,-.58,2.22,.1,1.16,metal);
     B(door,g-.055,-.56,2.04,.1,1.18,'#988d80');
    }
    B(L/2,t,-.03,L,.22,.42,n?'#704335':'#cbc6b9');
    if(k)return;
    if(!n){
     B(L/2,y+3.56,.5,L,.32,1.12,wall);
     for(const u of [.64,L-.64]){
      B(u,y+2.63,.19,1.18,5.5,.39,wall);
      for(let j=0;j<5;j++){
       const v=y+.77+j*.99;
       for(const [w,d,color] of [[.49,.4,trim],[.16,.42,'#644634']]){
        const a=p(u-w,v,d),c=p(u+w,v,d);
        tri(a,p(u,v+w,d),c,color);tri(c,p(u,v-w,d),a,color);
       }
      }
     }
    }else{
     B(door,y+3.84,.14,2.28,.86,.24,trim);
     for(const u of [3,L-3]){
      const corners=[p(u-3,t,-6),p(u+3,t,-6),p(u+3,t,.24),p(u-3,t,.24)];
      corners.forEach((q,j)=>tri(q,p(u,t+1.66,-3),corners[(j+1)%4],j%2?'#804b44':'#92554d'));
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'shattuck-'+(43150566+n),height,draw,blockedAt});
 });
}
