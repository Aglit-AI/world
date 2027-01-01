// Regent Street, east side. OSM ways, aerial and March 2025 street imagery.
// Side/rear openings, heights, screened entries and planting species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const homes=[
 [819915584,[[3815,2946],[3813,2924],[3856,2921],[3858,2943]]],
 [819915697,[[3818,2912],[3817,2891],[3865,2888],[3866,2909]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 homes.forEach(([way,pins],porch)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.9));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%4],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const W=sides[0].L,D=sides[1].L,c=W/2,door=porch?c:W*.81;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,L,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>L+.1)return false;
    if(k)return Math.abs(d)<.13;
    const r=Math.abs(u-door);
    return Math.abs(d)<.13&&r>.94||d<0&&d>-.95&&Math.abs(r-.94)<.1||
     porch&&Math.abs(d-1.55)<.12&&r>1.14;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const white='#f6f1de',wall=porch?'#e5d8b9':'#dddcd0',glass='#50606a';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   sides.forEach((side,k)=>{
    const {band:A}=face(side),L=side.L;
    function panel(l,r){
     A((l+r)/2,(t+y-.9)/2,-.09,r-l,t-y+.9,.18,wall);
     if(porch)for(let v=y+.18;v<t;v+=.2)A((l+r)/2,v,.006,r-l,.016,.018,'#c6b89c');
    }
    if(k)panel(0,L);
    else{
     panel(0,door-.94);panel(door+.94,L);
     A(door,(t+y+2.6)/2,-.09,1.88,t-y-2.6,.18,wall);
     A(door,y+2.56,-.42,1.95,.12,1,white);
     for(const s of [-1,1]){
      A(door+s*.94,y+1.16,-.45,.13,2.75,.96,white);
      A(door+s*.78,y+1.2,-.84,.28,2.4,.1,'#684833');
     }
    }
    A(L/2,t,.07,L+.5,.19,.47,white);
    const count=k%2?7:4;
    for(let n=0;n<count;n++)for(let f=0;f<(porch?1:2);f++){
     const u=L*(n+.5)/count,v=y+1.82+f*2.94;
     if(!k&&!f&&Math.abs(u-door)<1.62)continue;
     A(u,v,.04,1.54,1.84,.12,white);
     A(u,v,.115,1.32,1.6,.05,glass);
     A(u,v,.15,.05,1.6,.045,white);
     A(u,v+.13,.15,1.32,.05,.045,white);
     A(u,v-.9,.13,1.66,.1,.24,'#bfb59f');
    }
   });
   const ridge=t+(porch?3.45:1.28),e=porch?1.93:.38;
   const a=p(-.36,t,e),q=p(W+.36,t,e),r=p(W+.36,t,-D-.35),s=p(-.36,t,-D-.35);
   const m=p(c,ridge,-3.8),n=p(c,ridge,4-D);
   tri(a,q,m,porch?'#a26341':'#eeefed');tri(r,s,n,porch?'#87513a':'#c8cdcf');
   quad(q,r,n,m,porch?'#85503c':'#ccd0d5');quad(s,a,m,n,porch?'#995b40':'#e1e4e7');
   B(c,t-.08,e,W+.75,.22,.16,white);
   if(porch){
    B(c,t+1.03,.19,3.65,2.08,3.22,wall);
    B(c,t+2.1,.24,4.18,.17,3.75,white);
    tri(p(c-2.2,t+2.2,2.13),p(c+2.2,t+2.2,2.13),p(c,t+3.08,.3),'#955d3e');
    for(let k=-1;k<=1;k++){
     const u=c+k*.94;
     B(u,t+1.15,1.83,.86,1.39,.06,glass);
     for(let j=-1;j<=1;j++)B(u+j*.28,t+1.15,1.88,.04,1.44,.05,white);
     for(let j=-2;j<=2;j++)B(u,t+1.15+j*.3,1.88,.89,.04,.05,white);
    }
    B(c,y+.22,.79,W,.5,1.65,'#bba98c');
    for(const u of [.18,c-1.24,c+1.24,W-.18])B(u,(t+y)/2,1.55,.24,t-y,.24,white);
    for(const u of [(c-1.15)/2,W-(c-1.15)/2]){
     for(const v of [.55,1.37])B(u,y+v,1.55,c-1.15,.1,.14,white);
     for(let f=-1;f<=1;f++)for(const sign of [-1,1])for(let j=0;j<9;j++)
      B(u+f*1.1+(j-4)*.12,y+.96+sign*(j-4)*.094,1.55,.17,.105,.08,white);
    }
    for(let j=0;j<4;j++)B(c,y+.39-j*.132,1.8+j*.3,2.26,.15,.32,'#bea787');
   }
   for(let k=0;k<12;k++){
    const d=.3+k*.6;
    B(door,grade(door,d)-.025,d,1.95,.09,.63,'#b9ad99');
   }
   // Low, layered evergreen crowns above the street hedge.
   function spray(u,v,d,r,h,seed){
    for(let k=0;k<13;k++){
     const a=k*2.4+seed,l=r*(.62+.34*Math.sin(k*4+seed));
     const x=u+l*Math.cos(a),z=d+l*Math.sin(a),tip=v+h*(.48+.27*Math.cos(k));
     const color=['#566739','#687c45','#829058','#455b34'][k%4];
     tri(p(x-.28*r,v,z-.23*r),p(x+.31*r,v-.16*h,z+.22*r),p(u,tip,d),color);
     tri(p(x,v+.15*h,z),p(u-.27*r,v-.52*h,d),p(u+.26*r,v-.51*h,d+.32*r),color);
    }
   }
   if(!porch)for(const u of [1.85,4.92]){
    const d=3.18,g=grade(u,d);
    B(u,g+1.1,d,.16,2.32,.17,'#62513c');
    for(let k=0;k<9;k++){
     const a=k*2.4,z=d+1.06*Math.cos(a),x=u+1.32*Math.sin(a);
     const v=g+2.35+.16*k;
     for(let j=0;j<8;j++){
      const f=j/8;
      B(u+(x-u)*f,g+1.32+(v-g-1.32)*f,d+(z-d)*f,.18-.01*j,.33,.18-.01*j,'#68583f');
     }
     spray(x,v,z,1.32,1.32,k);
     spray(x+.25,v+.47,z-.18,1.12,.84,k+2);
    }
   }
   for(let j=0;j<18;j++){
    const u=.32+j*(W-.64)/17,d=porch?4.9:5.7;
    if(Math.abs(u-door)<1.57)continue;
    const g=grade(u,d);
    B(u,g-.04,d,.59,.15,1.7,'#775741');
    for(let k=0;k<16;k++){
     const ang=k*2.4,v=u+.48*Math.cos(ang),z=d+.68*Math.sin(ang);
     tri(p(v-.27,g,z),p(v+.28,g,z+.19),p(u+.21*Math.sin(k),g+(porch?.93:1.54)+.25*Math.cos(k+j),d),['#4a612e','#6d803b','#869348'][k%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:porch?3.95:6.28,draw,blockedAt});
 });
}
