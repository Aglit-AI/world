// OSM ways, Google aerial 37.86265,-122.25668 and pano cX1BW534mKRxigqdSl-Rnw.
// Inferred heights, side/rear openings, planting and obscured outbuilding use.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,floors,points] of [
  [819915469,3,[[3988,2879],[3990,2905],[3937,2909],[3935,2883]]],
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
      Math.abs(d+1.5)<.1&&r>.85&&r<g||main&&Math.hypot(r-3.15,d-3.1)<.18;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,cream=main?'#e1cfb2':'#abb0a9',trim='#f4ebd9',metal='#494947';
   const faces=sides.map(({x,z,c,s})=>surface(x,z,c,s,kit));
   const {band:B,p}=faces[0];
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   const {glassSheet}=kit;
   // Sill and jamb coordinates also define the clear opening in the wall.
   function pane({band:A,p:at},u,sill,w,h,d,split=true){
    const half=w/2;
    glassSheet(at(u-half,sill,d),at(u+half,sill,d),h);
    for(const sign of [-1,1]){
     A(u+sign*(half-.028),sill+h/2,d+.02,.056,h,.095,trim);
     A(u,sill+h/2+sign*(h/2-.028),d+.02,w,.056,.095,trim);
    }
    if(split)A(u,sill+h/2,d+.018,.048,h,.084,trim);
    A(u,sill-.033,d+.075,w+.15,.066,.23,'#cabba5');
   }
   sides.forEach(({L},k)=>{
    const face=faces[k],{band:A}=face;
    function strip(a,b,lo,hi){
     if(b>a&&hi>lo)A((a+b)/2,(lo+hi)/2,-.1,b-a,hi-lo,.2,cream);
    }
    function wall(a,b,count){
     const w=k?1.48:2.14,H=main?1.42:.59;
     A((a+b)/2,y+.22,.01,b-a,.44,.06,'#ab9e89');
     let bottom=y-1;
     for(let n=0;n<floors;n++){
      const sill=y+n*3.08+(main?1.67:2.23)-H/2;
      strip(a,b,bottom,sill);
      let left=a;
      for(let q=0;q<count;q++){
       const u=a+(b-a)*(q+.5)/count;
       strip(left,u-w/2,sill,sill+H);
       pane(face,u,sill,w,H,-.095);
       left=u+w/2;
      }
      strip(left,b,sill,sill+H);
      bottom=sill+H;
     }
     strip(a,b,bottom,t);
    }
    if(k)wall(0,L,main?(k%2?7:3):2);
    else{wall(0,m-g,main?1:0);wall(m+g,W,main?1:0)}
    A(L/2,t+.13,-.08,L,.3,.2,cream);
    A(L/2,t+.3,-.08,L+.09,.065,.29,trim);
   });
   // Thin decks leave the recessed landing open. No geometry fills the rooms.
   for(let n=0;n<floors;n++){
    B(m,y+n*3.08-.075,-(D+1.5)/2,W-.32,.15,D-1.82,'#b9afa0');
    for(const sign of [-1,1])B(m+sign*(m+g)/2,y+n*3.08-.075,-.83,m-g-.18,.15,1.34,'#b9afa0');
   }
   B(m,t-.09,-D/2,W,.18,D,main?'#f5f1e6':'#92938f');
   for(const side of [-1,1]){
    B(m+side*g,(t+y-.7)/2,-.78,.18,t-y+.7,1.56,cream);
    B(m+side*(g+.85)/2,y+1.14,-1.5,g-.85,2.48,.18,metal);
   }
   B(m,y-.12,-.78,g*2,.22,1.6,'#b1a695');
   const lintelTop=main?y+3.08:t;
   B(m,(lintelTop+y+2.32)/2,-1.5,g*2,lintelTop-y-2.32,.2,'#aa947d');
   if(!main)return;
   for(let n=1;n<floors;n++){
    const v=y+n*3.08,top=n===floors-1?t:v+3.08;
    B(m,v,-.73,g*2,.17,1.62,trim);
    for(const sign of [-1,1])B(m+sign*(g+.81)/2,v+1.19,-1.5,g-.81,2.38,.2,cream);
    B(m,(top+v+2.38)/2,-1.5,g*2,top-v-2.38,.2,cream);
    pane(faces[0],m,v+.085,1.62,2.295,-1.5);
    B(m,v+1.08,.02,g*2,.075,.09,metal);
    for(let q=-9;q<=9;q++)B(m+q*g/10,v+.55,.02,.036,1,.04,metal);
   }
   for(const d of [.17,.6])B(m,t+.28,-D*d,3.4,.56,1.24,'#e4e1dc');
   for(const u of [W*.24,W*.76])for(const d of [.28,.76])B(u,t+.16,-D*d,.46,.32,.46,'#a8a59e');
   // Raised coping at the outer corners and each side of the central bay.
   for(const sign of [-1,1]){
    for(const u of [m+sign*(m-.56),m+sign*(g+.58)]){
     B(u,t+.5,-.08,1.12,.37,.22,cream);
     B(u,t+.7,-.08,1.19,.076,.33,trim);
    }
    B(m+sign*(m-.25),y+height/2,.095,.09,height,.09,trim);
    B(m+sign*.85,y+1.14,-1.41,.085,2.32,.11,metal);
   }
   B(m,t+.62,-.57,2*g,.11,2.04,'#897254');
   B(m,y+2.23,-1.41,1.7,.14,.14,metal);
   for(let n=0;n<16;n++){
    const d=.18+n*.35,v=grade(m,d)+.04;
    const step=n<3;
    const top=step?Math.max(v,y-.01-n*.115):v;
    B(m,top-.21,d,step?2.32:2.15,.42,.36,step?'#996044':'#b7afa0');
   }
   // Two front garden trees, sparse foliage as seen in the panorama.
   for(const sign of [-1,1]){
    const u=m+sign*3.15,v=grade(u,3.1),H=sign>0?1:.81;
    function limb(x,h,z,X,Y,Z,r,R){
     const pt=(a,b,c,w,i)=>p(u+a+w*Math.cos(i),v+b*H,3.1+c+w*Math.sin(i));
     for(let i=0;i<5;i++){
      const a=i*1.256637,b=a+1.256637;
      const l=pt(x,h,z,r,a),q=pt(x,h,z,r,b),k=pt(X,Y,Z,R,a),j=pt(X,Y,Z,R,b);
      kit.tri(l,k,q,'#675544');kit.tri(q,k,j,'#735f4c');
     }
    }
    limb(0,-.22,0,.03,.38,0,.31,.155);
    limb(.03,.38,0,0,2,0,.155,.105);
    for(let i=0;i<7;i++){
     const a=i*2.4+sign,c=Math.cos(a),s=Math.sin(a),h=1.3+i*.1;
     limb(0,h,0,c*.76,h+1.43,s*.76,.075,.04);
     for(let j=-1;j<=1;j++){
      const X=Math.cos(a+j*.49)*(j?1.85:1.1),Z=Math.sin(a+j*.49)*(j?1.85:1.1),Y=h+3.18+.63*Math.sin(i+j);
      limb(c*.76,h+1.43,s*.76,X,Y,Z,.04,.012);
      for(let k=0;k<5;k++){
       const t=a+k*2.4,x=X+.5*Math.cos(t),z=Z+.5*Math.sin(t),y=Y+.27+k*.09;
       limb(X,Y,Z,x,y,z,.014,.004);
       kit.tri(p(u+x-.19,v+y*H,3.1+z),p(u+x+.17,v+y*H-.12,3.19+z),p(u+x,v+y*H+.24,3.24+z),k%2?'#81904c':'#667246');
      }
     }
    }
   }
   for(const s of [-1,1])for(let n=0;n<10;n++){
    const u=m+s*(1.85+n%5*.79),d=1.36+Math.floor(n/5)*2.08,v=grade(u,d);
    B(u,v-.08,d,.82,.21,2.1,'#99583e');
    for(let q=0;q<22;q++){
     const a=q*2.4,x=u+.51*Math.cos(a),z=d+.74*Math.sin(a);
     kit.tri(p(x-.23,v,z),p(x+.22,v,z+.12),p(u,v+.65+.3*Math.cos(q+n),d),['#476038','#63743b','#798547'][q%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'hillegass-'+way,height,draw,blockedAt});
 }
}
