// OSM ways, Google aerial 37.86265,-122.25668 and pano cX1BW534mKRxigqdSl-Rnw.
// Inferred heights, side/rear openings, planting and obscured outbuilding use.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,floors,points] of [
  [819915469,4,[[3988,2879],[3990,2905],[3937,2909],[3935,2883]]],
  [819915687,1,[[3919,2851],[3920,2875],[3903,2876],[3901,2852]]]
 ]){
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=points.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i+u/4096-frame.ox)*frame.span,z-(j+v/4096-frame.oz)*frame.span)<.88));
   if(ring.every(Boolean)&&new Set(ring).size===4)matches.push({cell,h,ring});
  }
  if(matches.length!==1)continue;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const sides=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],L=Math.hypot(a-x,b-z);
   return {x,z,L,c:(a-x)/L,s:(b-z)/L};
  });
  const main=floors>1,W=sides[0].L,D=sides[1].L,m=W/2,g=main?1.32:1.62;
  const height=floors*3.08+.36;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,L,c,s},k)=>{
    const u=(x-a)*c+(z-b)*s,d=(x-a)*s-(z-b)*c;
    if(u<-.12||u>L+.12)return false;
    if(k)return Math.abs(d)<.13;
    const r=Math.abs(u-m);
    return Math.abs(d)<.13&&r>g||d<0&&d>-1.55&&Math.abs(r-g)<.11||
      Math.abs(d+1.5)<.1&&r>.85&&r<g||main&&d>.3&&d<5&&Math.abs(r-1.13)<.08;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,cream=main?'#e1cfb2':'#abb0a9',trim='#f4ebd9',metal='#494947';
   const faces=sides.map(({x,z,c,s})=>surface(x,z,c,s,kit));
   const {band:B,p}=faces[0];
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   sides.forEach(({L},k)=>{
    const {band:A}=faces[k];
    function wall(a,b){
     A((a+b)/2,(y+t-1)/2,-.1,b-a,t-y+1,.2,cream);
     A((a+b)/2,y+.22,.01,b-a,.44,.06,'#ab9e89');
    }
    if(k)wall(0,L);
    else{wall(0,m-g);wall(m+g,W)}
    A(L/2,t+.13,-.08,L,.3,.2,cream);
    A(L/2,t+.3,-.08,L+.09,.065,.29,trim);
    const count=k%2?(main?7:2):main?3:2;
    for(let n=0;n<floors;n++)for(let q=0;q<count;q++){
     if(!k&&(!main||q===1))continue;
     const u=L*(q+.5)/count,v=y+n*3.08+(main?1.67:2.23),w=k?1.48:2.14,H=main?1.42:.59;
     A(u,v,.036,w+.18,H+.18,.11,trim);
     A(u,v,.105,w,H,.055,'#455963');
     A(u,v,.14,.065,H,.06,trim);
     A(u,v-H/2-.04,.14,w+.27,.095,.25,'#cabba5');
     A(u,v+H*.33,.14,w,.045,.04,metal);
    }
   });
   B(m,t-.09,-D/2,W,.18,D,main?'#f5f1e6':'#92938f');
   for(const side of [-1,1]){
    B(m+side*g,(t+y-.7)/2,-.78,.18,t-y+.7,1.56,cream);
    B(m+side*(g+.85)/2,y+1.14,-1.5,g-.85,2.48,.18,metal);
   }
   B(m,(t+y+2.32)/2,-1.5,g*2,t-y-2.32,.2,'#aa947d');
   B(m,y-.12,-.78,g*2,.22,1.6,'#b1a695');
   if(!main)return;
   for(let n=1;n<floors;n++){
    const v=y+n*3.08;
    B(m,v,-.73,g*2,.17,1.62,trim);
    B(m,v+1.19,-1.37,1.62,2.29,.07,'#4c5757');
    B(m,v+1.08,.02,g*2,.075,.09,metal);
    for(let q=-9;q<=9;q++)B(m+q*g/10,v+.55,.02,.036,1,.04,metal);
   }
   for(const d of [.17,.6])B(m,t+.28,-D*d,3.4,.56,1.24,'#e4e1dc');
   for(const u of [W*.24,W*.76])for(const d of [.28,.76])B(u,t+.16,-D*d,.46,.32,.46,'#a8a59e');
   for(let n=0;n<16;n++){
    const d=.18+n*.35,v=grade(m,d)+.04;
    B(m,v-.055,d,2.15,.11,.36,'#b7afa0');
    for(const s of [-1,1])if(d<5){
     B(m+s*1.13,v+.87,d,.058,.06,.36,metal);
     if(n%3===0)B(m+s*1.13,v+.43,d,.06,.9,.06,metal);
    }
   }
   for(const s of [-1,1])for(let n=0;n<10;n++){
    const u=m+s*(1.85+n%5*.79),d=1.36+Math.floor(n/5)*2.08,v=grade(u,d);
    B(u,v-.08,d,.82,.21,2.1,'#806851');
    for(let q=0;q<22;q++){
     const a=q*2.4,x=u+.51*Math.cos(a),z=d+.74*Math.sin(a);
     kit.tri(p(x-.23,v,z),p(x+.22,v,z+.12),p(u,v+.65+.3*Math.cos(q+n),d),['#476038','#63743b','#798547'][q%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'hillegass-'+way,height,draw,blockedAt});
 }
}
