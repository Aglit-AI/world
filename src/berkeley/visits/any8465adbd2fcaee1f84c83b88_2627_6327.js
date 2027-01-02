// Ward St, Google aerial + July 2024 street view. 2220 obscured: retain stock.
// Inferred heights, side/rear rhythm, 2224 front entry, planting and grade.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [819914805,[[2760,3549],[2780,3547],[2785,3584],[2765,3586]]],
 [819915021,[[2730,3554],[2750,3551],[2758,3604],[2738,3607]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of sites){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.84));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const blue=id===819914805,wall=blue?'#627f89':'#dddcd1',trim='#f4ebd5',dark='#493e3b';
  const edges=ring.map(([x,z],k)=>{
   const [X,Z]=ring[(k+1)%4],w=Math.hypot(X-x,Z-z);
   return {x,z,w,a:(X-x)/w,c:(Z-z)/w};
  });
  const door=edges[0].w*(blue?.76:.28);
  function blockedAt(X,Z){
   return edges.some(({x,z,w,a,c},k)=>{
    const u=(X-x)*a+(Z-z)*c,d=(X-x)*c-(Z-z)*a;
    if(u<-.1||u>w+.1)return false;
    if(!k&&Math.abs(u-door)<.78)return false;
    if(!k&&Math.abs(Math.abs(u-door)-1.35)<.13&&d>0&&d<1.7)return true;
    return Math.abs(d+.1)<.18;
   });
  }
  function draw(b,kit){
   const t=b.eave,roof=blue?'#918d86':'#56535a';
   const corners=ring.map(([x,z])=>[x,t,z]);
   const ridge=[0,2].map(k=>{
    const {x,z,a,c,w}=edges[k];
    return [x+a*w/2-c*4,t+2.25,z+c*w/2+a*4];
   });
   edges.forEach(({x,z,a,c,w},k)=>{
    const n=(k+1)%4,A=ridge[k>>1],B=ridge[n>>1];
    kit.tri(corners[k],A,corners[n],roof);
    if(A!==B)kit.tri(A,B,corners[n],roof);
    const {band:f,p}=surface(x,z,a,c,kit);
    const g=(u,d=0)=>{const [X,,Z]=p(u,0,d);return kit.ground(X,Z)};
    const bottom=Math.min(b.base,g(0),g(w))-.55,s=t-5.96;
    function panel(l,r,y){
     f((l+r)/2,(y+t)/2,-.11,r-l,t-y,.22,wall);
     if(!k)for(let Y=Math.max(y,s-.85);Y<t-.3;Y+=.19)
      f((l+r)/2,Y,.009,r-l,.018,.025,blue?'#526e78':'#c7c6bc');
    }
    if(k)panel(0,w,bottom);
    else{
     panel(0,door-.78,bottom);panel(door+.78,w,bottom);panel(door-.78,door+.78,s+2.42);
    }
    f(w/2,t,.08,w+.8,.21,.84,trim);
    f(w/2,t-.31,.04,w,.26,.16,blue?dark:trim);
    f(.08,(bottom+t)/2,.03,.16,t-bottom,.1,trim);
    function sash(u,y,W=1.38,H=1.74){
     f(u,y,.045,W+.24,H+.24,.12,trim);
     f(u,y,.12,W,H,.045,'#354751');
     f(u,y+H*.24,.152,W-.12,H*.43,.025,'#8296a0');
     f(u,y,.18,W,.065,.06,dark);
     f(u,y-H/2-.09,.14,W+.35,.1,.32,trim);
    }
    const count=k%2?Math.floor(w/3.65):2;
    for(let m=0;m<count;m++){
     const u=w*(m+.5)/count;
     sash(u,t-1.78);
     if(k||Math.abs(u-door)>2)sash(u,s+1.47,k?1.25:1.87);
    }
    if(k)return;
    f(door,s+1.21,-.55,1.56,2.44,.1,'#70452f');
    f(door,s+1.48,-.48,.84,1.24,.06,'#364348');
    f(door,s+2.44,.52,1.6,.12,2.24,trim);
    f(door,s+2.86,.85,3.48,.34,2.2,dark);
    f(door,s+3.1,.85,3.72,.16,2.38,trim);
    f(door,s-.11,.54,2.86,.22,2.16,dark);
    for(const sign of [-1,1]){
     f(door+sign*.78,s+1.2,-.22,.14,2.48,.71,trim);
     f(door+sign*1.35,s+1.34,1.52,.21,2.7,.21,trim);
     f(door+sign*1.35,s+.94,.8,.16,.1,1.6,trim);
     for(let q=1;q<8;q++)f(door+sign*1.35,s+.47,.19*q,.065,.94,.065,trim);
    }
    for(let q=0;q<7;q++){
     const d=1.77+q*.29,y=g(door,d),rise=Math.max(.06,(s-y)*(7-q)/8);
     f(door,y+rise/2-.04,d,2.25,rise+.08,.31,blue?'#42515a':'#908983');
     for(const sign of [-1,1])f(door+sign*1.12,y+rise+.4,d,.1,.8,.12,trim);
    }
    if(blue){
     f(w/2,t+.5,-1.25,2.05,1.14,1.7,trim);
     f(w/2,t+.56,-.38,1.66,.69,.08,'#374652');
     f(w/2,t+1.13,-1.25,2.46,.16,2.22,roof);
    }
    const bed=blue?w*.29:w*.72;
    for(let q=0;q<10;q++){
     const d=.31+q*.56;
     f(bed,g(bed,d)-.034,d,w*.51,.11,.57,q<4?'#675443':'#7d9648');
     if(q>=6)f(door,g(door,d)-.03,d,1.63,.12,.57,'#bcb19b');
    }
    for(let q=0;q<9;q++){
     const u=bed+(q-4)*.47,d=1.1+.23*(q%3),y=g(u,d);
     for(let layer=0;layer<3;layer++){
      const r=.53-layer*.12,Y=y+.22+layer*.17;
      for(let m=0;m<7;m++){
       const leaf=l=>p(u+r*Math.sin(l),Y,d+r*Math.cos(l));
       kit.tri(leaf(m*.898),p(u,Y+.44,d),leaf((m+1)*.898),['#38532e','#527039','#789343'][layer]);
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'ward-'+id,height:blue?7.35:7.05,draw,blockedAt});
 }
}
