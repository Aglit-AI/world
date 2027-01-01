// OSM contributors, ways 24024684 and 1099694530. Esri World Imagery
// 37.8727,-122.2645 and https://www.berkeley.edu/map/mulford-hall/.
// Inferred heights, north fenestration, door recesses, planting and octagon walls.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [24024684,[[2519.89,476.3],[2554.06,473.54],[2554.84,483.17],[2561.31,482.65],[2565.39,533.55],[2557.95,534.16],[2558.72,543.72],[2413.13,555.44],[2407.63,487.02],[2444.35,484.07],[2446.81,514.63],[2522.48,508.56]]],
 [1099694530,[[2490.51,450.35],[2494.54,450.09],[2498.69,453.04],[2499.05,458.17],[2495.88,461.85],[2491.66,462.16],[2487.86,459.11],[2487.66,453.94]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of sites){
  const small=way===1099694530;
  const r=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const sides=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%r.length],L=Math.hypot(a-x,c-z);
   return {x,z,L,dx:(a-x)/L,dz:(c-z)/L};
  });
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   if(!r.every(([x,z])=>ring.some(([a,c])=>Math.hypot(a-x,c-z)<.94)))continue;
   if(ring.every(([a,c])=>sides.some(({x,z,dx,dz,L})=>{
    const u=(a-x)*dx+(c-z)*dz;
    return u>=-1&&u<=L+1&&Math.abs((a-x)*dz-(c-z)*dx)<.9;
   })))hits.push({cell,h});
  }
  if(hits.length!==1)continue;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const height=small?2.65:15.4;
  const entry=k=>small?k===4:k===3||k===7||k===10;
  const gap=small?.48:1.18;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,dx,dz,L},k)=>{
    const u=(x-a)*dx+(z-b)*dz;
    return u>=-.08&&u<=L+.08&&Math.abs((x-a)*dz-(z-b)*dx)<.18&&
     (!entry(k)||Math.abs(u-L/2)>gap);
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const wall=small?'#817f71':'#e3d7c3',stone='#c6b7a2',glass='#46585b',trim='#f4e7d1';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   sides.forEach((s,k)=>{
    const {p,band:B}=face(s),L=s.L,m=L/2;
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    const foot=Math.min(y,grade(0,0),grade(L,0))-.45;
    function panel(a,c,top=t){
     if(c<=a)return;
     B((a+c)/2,(top+foot)/2,-.13,c-a,top-foot,.26,wall);
     if(!small)B((a+c)/2,y+1.24,-.106,c-a,2.48,.28,stone);
    }
    if(entry(k)){
     const g=grade(m,.2),head=g+(small?2.05:3.32);
     panel(0,m-gap);panel(m+gap,L);
     if(t>head)B(m,(t+head)/2,-.13,2*gap,t-head,.26,wall);
     for(const sign of [-1,1]){
      B(m+sign*(gap+.07),(g+head)/2,-.26,.14,head-g,.88,trim);
      B(m+sign*(gap-.07),(g+head)/2,-.63,.12,head-g,.1,'#523f30');
     }
     B(m,head,.04,gap*2+.42,.18,.39,stone);
     B(m,g+.02,-.35,gap*2,.07,1.1,stone);
    }else panel(0,L);
    B(m,t-.1,0,L+.15,.21,small?.35:.85,small?'#454842':trim);
    if(small){
     const apex=[(r[0][0]+r[4][0])/2,t+1.03,(r[0][1]+r[4][1])/2];
     tri(p(0,t,0),apex,p(L,t,0),k%2?'#5b6058':'#66695f');
     return;
    }
    for(const [v,w,d,c] of [[2.55,.24,.23,trim],[11.96,.21,.2,trim],[14.78,.26,.36,stone]])
     B(m,y+v,.04,L,w,d,c);
    const count=k===6?16:Math.floor(L/3.75);
    for(let n=0;n<count;n++){
     const u=L*(n+.5)/count;
     for(const [v,H,W] of [[1.48,.91,1.52],[4.88,2.84,1.91],[9.47,2.9,1.91],[13.38,1.36,1.48]]){
      if(entry(k)&&Math.abs(u-m)<gap+1.05&&v<6)continue;
      B(u,y+v,.032,W+.24,H+.26,.09,trim);
      B(u,y+v,.091,W,H,.05,glass);
      B(u,y+v,.132,.074,H,.064,stone);
      B(u,y+v+H*.16,.132,W,.078,.064,stone);
      B(u,y+v-H/2-.08,.14,W+.38,.14,.38,stone);
     }
    }
    if(k===6){
     for(let n=0;n<38;n++){
      const u=2+n*(L-4)/38,d=2.4+.35*Math.sin(n),g=grade(u,d);
      for(let a=0;a<16;a++){
       const v=a*2.4;
       tri(p(u+.91*Math.cos(v),g,d+.7*Math.sin(v)),p(u,g+.75+.27*Math.sin(n+a),d),
        p(u+.91*Math.cos(v+.8),g,d+.7*Math.sin(v+.8)),['#526535','#697c43','#465a34'][a%3]);
      }
     }
    }
   });
   if(small)return;
   const {p,band}=face(sides[6]),W=sides[6].L;
   // Local u increases west, negative depth points into the courtyard.
   function hip(a,c,f,d,h){
    band((a+c)/2,t-.08,(f+d)/2,c-a,.16,f-d,stone);
    const s=Math.min(c-a,f-d)*.44;
    const A=p(a,t,f),B=p(c,t,f),C=p(c,t,d),D=p(a,t,d);
    const U=p(a+s,t+h,(f+d)/2),V=p(c-s,t+h,(f+d)/2);
    quad(A,U,V,B,'#b96e47');quad(D,C,V,U,'#a95b3b');
    tri(A,D,U,'#cc8154');tri(B,V,C,'#b4623c');
    band((a+c)/2,t+h,(f+d)/2,c-a-2*s,.2,.32,'#90472d');
   }
   const depth=sides[7].L-sides[9].L;
   hip(-.34,W+.34,.36,-depth-.3,3.12);
   for(const [u,w,l] of [[0,sides[0].L,sides[11].L],[W-sides[8].L,sides[8].L,sides[9].L]]){
    const {p:q}=face(sides[6]),v=-depth-l-.28,m=u+w/2;
    const A=q(u-.25,t,v),B=q(u+w+.25,t,v),C=q(u+w+.25,t,-depth/2),D=q(u-.25,t,-depth/2);
    const U=q(m,t+3.12,v+w*.42),V=q(m,t+3.12,-depth/2);
    band(m,t-.08,(v-depth/2)/2,w,.16,-depth/2-v,stone);
    tri(A,B,U,'#b96c43');quad(A,U,V,D,'#a45b3b');quad(B,C,V,U,'#c47b52');
    band(m,t+3.12,(v+w*.42-depth/2)/2,.28,.2,-depth/2-v-w*.42,'#90472d');
   }
   band(-sides[2].L/2,t,-sides[5].L-sides[3].L/2,sides[2].L,.27,sides[3].L,'#ad6845');
  }
  replaceDefault(cell,h,{id:'mulford-'+way,height,draw,blockedAt});
 }
}
