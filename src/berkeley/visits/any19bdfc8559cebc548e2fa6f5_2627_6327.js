// Parker Street. OSM contributors, Google Maps satellite and March 2025 Street View.
// Heights, entry recesses, rear windows and planting dimensions inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915312,[[3086,2791],[3064,2795],[3057,2755],[3080,2751],[3081,2761],[3077,2762],[3080,2782],[3085,2781]]],
 [819915500,[[3115,2784],[3093,2788],[3086,2738],[3108,2735]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],pink)=>{
  const targets=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=targets.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.84));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,c:(a-x)/l,s:(b-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,door=pink?3:5;
  const center=pink?D-5:sides[5].l/2;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,c,s},k)=>{
    const u=(x-a)*c+(z-b)*s,d=(x-a)*s-(z-b)*c;
    if(!k){
     if(!pink&&Math.hypot(u-W-2.95,d+7.2)<.49)return true;
     if(pink&&(Math.hypot(u-4.3,d-3.1)<.24||Math.hypot(u-8.7,d-1.8)<.24||
      Math.abs(d-2.35)<.11&&Math.min(Math.abs(u+1.78),Math.abs(u+.27))<.1))return true;
    }
    if(u<-.1||u>l+.1)return false;
    if(!pink&&!k&&(Math.abs(d-2.9)<.12||d>0&&d<2.9&&(u<.1||u>W-.1)))return true;
    if(k===door&&Math.abs(u-center)<.93)return d<0&&d>-.88&&Math.abs(u-center)>.77;
    return Math.abs(d)<.14;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,{tri,ground}=kit;
   const wall=pink?'#efc4ab':'#a49f99',trim=pink?'#804c40':'#faf6e9',iron='#504c47';
   const face=({x,z,c,s})=>surface(x,z,c,s,kit);
   const {band:B,p}=face(sides[0]);
   sides.forEach((side,k)=>{
    const {band:F}=face(side),L=side.l;
    const slab=(a,end,lo,hi)=>F((a+end)/2,(lo+hi)/2,-.095,end-a,hi-lo,.19,wall);
    if(k===door){
     slab(0,center-.9,y-.85,t);slab(center+.9,L,y-.85,t);
     slab(center-.9,center+.9,y+2.55,t);
     for(const sign of [-1,1]){
      F(center+sign*.85,y+1.22,-.44,.1,2.66,.88,wall);
      F(center+sign*.74,y+1.13,-.87,.09,2.26,.09,trim);
     }
     F(center,y+2.39,-.83,1.6,.3,.1,iron);
     F(center+.59,y+1.1,-.86,.24,2.2,.055,'#48616a');
     F(center,y+.02,-.44,1.8,.08,.92,trim);
    }else slab(0,L,y-.85,t);
    F(L/2,t,.02,L+.08,.15,.26,pink?wall:trim);
    if(L<2.6)return;
    const count=Math.max(1,Math.floor(L/3));
    const bays=k?Array.from({length:count},(_,i)=>[(i+.5)*L/count,1.22]):
     pink?[[.57,1.08],[W/2,1.02],[W-.57,1.08]]:[[W*.14,1.32],[W*.41,1.02],[W*.78,2.28]];
    for(let level=0;level<(pink?3:2);level++)for(const [u,w] of bays){
     if(!level&&k===door&&Math.abs(u-center)<1.7)continue;
     const tall=!pink&&!k&&u>W*.6,H=pink?1.52:tall?1.72:1.04;
     const v=y+(pink?2.25:1.91)+level*(pink?3.05:3.28);
     F(u,v,.035,w+.13,H+.15,.09,trim);
     F(u,v,.092,w,H,.043,level%2?'#50606c':'#758289');
     F(u,v-H/2-.07,.12,w+.22,.09,.29,trim);
     if(tall||pink)F(u,v,.135,.066,H,.05,trim);
     const rows=pink?4:2;
     for(let r=1;r<rows;r++)F(u,v-H/2+H*r/rows,.14,w,.045,.045,trim);
    }
   });
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Tapered local timber and iron spans. All ends share world-space joints.
   function span(a,b,r,R,tint){
    const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
    const len=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz);
    const u=h?dz/h:1,v=h?-dx/h:0;
    function edge([X,Y,Z],radius,i){
     const A=radius*Math.cos(i*Math.PI/2),C=radius*Math.sin(i*Math.PI/2)/len;
     return [X+u*A+dy*v*C,Y+(dz*u-dx*v)*C,Z+v*A-dy*u*C];
    }
    for(let i=0;i<4;i++){
     const m=edge(a,r,i),n=edge(b,R,i+1);
     tri(m,edge(a,r,i+1),n,tint);tri(m,n,edge(b,R,i),tint);
    }
   }
   if(!pink){
    const x=W+2.95,z=-7.2,g=grade(x,z),top=g+7.4;
    const stem=h=>p(x+.18*Math.sin(h*.38),g+h,z);
    for(let n=0;n<15;n++)span(stem(n*.5-.1),stem(n*.5+.4),n?.4:.62,.36,n%2?'#715337':'#634832');
    for(let n=0;n<33;n++){
     const a=n*2.4,c=Math.cos(a),s=Math.sin(a),tier=n%3;
     const leaf=(q,w)=>p(x+.06+c*q*3.6-w*s,top+q*(4.8+tier)-q*q*(7.1-tier*1.55),z+s*q*3.6+w*c);
     for(let j=0;j<6;j++){
      const q=j/6,end=(j+1)/6;
      for(const sign of [-1,1]){
       const w=sign*.45*Math.sin(Math.PI*(q+.09));
       tri(leaf(q,0),leaf(end,w),leaf(end,0),['#484526','#435428','#718044'][tier]);
       tri(leaf(q,0),leaf(q+.05,w*.85),leaf(end,w),'#47562b');
      }
     }
    }
    // Vertical 2329 numerals visible in March 2025 street imagery.
    ['abged','abgcd','abged','abfgcd'].forEach((segments,i)=>{
     const v=y+4.18-i*.45;
     for(const s of segments){
      const horiz='agd'.includes(s);
      const du=horiz?0:'bc'.includes(s)?-.098:.098;
      const dy=horiz?{a:.156,g:0,d:-.156}[s]:'bf'.includes(s)?.078:-.078;
      B(W-.53+du,v+dy,.035,horiz?.22:.035,horiz?.035:.158,.05,'#212632');
     }
    });
    // Narrow path beside the fenced yard.
    for(let i=0;i<18;i++){
     const d=2.6-i*.74;
     B(W+.87,grade(W+.87,d)-.03,d,1.67,.09,.73,'#bdb6aa');
    }
    // Hip over the wider end bays, recessed court at the east side.
    const ridge=p(W/2,t+1.27,-4),back=p(W/2,t+1.27,-D+4);
    const corners=ring.map(([x,z])=>[x,t,z]);
    corners.forEach((q,k)=>tri(q,k===0||k>=5?ridge:back,corners[(k+1)%8],'#bbbfc3'));
    tri(corners[1],ridge,back,'#a9afb4');tri(corners[5],back,ridge,'#c5c8cc');
    B(W/2,t,.29,W+1,.15,.68,trim);
    for(let i=0;i<60;i++){
     const u=W*(i+.5)/60;
     B(u,grade(u,2.9)+.81,2.9,W/60-.009,1.62,.09,['#994c30','#ae603b','#89452c'][i%3]);
    }
    for(let i=0;i<=4;i++){
     const u=i*W/4;
     B(u,grade(u,2.9)+.85,2.9,.14,1.7,.16,'#6b392a');
    }
    for(const u of [0,W])for(let i=0;i<16;i++){
     const d=(i+.5)*2.9/16;
     B(u,grade(u,d)+.8,d,.1,1.6,.174,'#915032');
    }
   }else{
    B(W/2,t-.1,-D/2,W,.2,D,'#b2aaa0');
    B(W/2,t+.93,-D*.58,W-.56,1.86,6,'#e5bda8');
    B(W/2,t+1.92,-D*.58,W-.36,.14,6.18,'#ccc8be');
    for(const u of [1,W-1])B(u,t-.18,.32,2.25,.24,.85,wall);
    for(const a of [0,1,3]){
     const {band:F}=face(sides[a]),length=a?D*.4:W,start=a===3?D-length:0;
     F(start+length/2,t+.95,0,length,.07,.07,iron);
     for(let n=0;n<=12;n++)F(start+length*n/12,t+.47,0,.045,.96,.045,iron);
    }
    for(const v of [y+4.4,y+7.45]){
     B(W/2,v,.57,3.5,.11,1.16,iron);
     B(W/2,v+1,1.1,3.5,.05,.05,iron);
     for(let n=-8;n<=8;n++)B(W/2+n*.21,v+.51,1.1,.034,1,.034,iron);
    }
    // Street fire escape and side gate. Stair pitch and rail spacing inferred.
    for(let n=0;n<17;n++){
     const u=W/2-1.46+n*.18,v=y+4.4+n*3.05/16;
     B(u,v,1.55,.19,.048,.76,iron);
     if(n%2===0)B(u,v+.42,1.92,.028,.86,.028,iron);
    }
    for(const d of [1.19,1.91])for(const h of [0,.86])
     span(p(W/2-1.46,y+4.4+h,d),p(W/2+1.42,y+7.45+h,d),.038,.038,iron);
    for(const u of [-1.78,-.27]){
     const g=grade(u,2.35);
     B(u,g+1.26,2.35,.105,2.64,.105,'#5e4736');
    }
    B(-1.02,grade(-1,2.35)+2.52,2.35,1.93,.16,.23,'#5e4736');
    for(let n=0;n<8;n++){
     const d=3.34-n*.7;
     B(-1.03,grade(-1.03,d)-.028,d,1.33,.1,.695,'#9c7260');
    }
    // Winter branching on the front bed. Keep the sidewalk clear.
    for(const [u,d,H] of [[4.3,3.1,9.1],[8.7,1.8,4.3]]){
     const base=grade(u,d),wood='#635247';
     const foot=p(u,base-.16,d),fork=p(u-.17,base+H*.38,d+.12);
     span(foot,p(u,base+.42,d),.34,.19,wood);
     span(p(u,base+.4,d),fork,.2,.14,wood);
     for(let j=0;j<6;j++){
      const a=2.4*j,s=Math.sin(a),c=Math.cos(a);
      const branch=p(u+H*.14*c,base+H*(.55+.045*j),d+s*H*.115);
      span(fork,branch,.1,.053,wood);
      for(let k=-1;k<=1;k++){
       const X=u+H*(.22*c-.09*k*s),Z=d+H*(.17*s+.08*k*c);
       const tip=p(X,base+H*(.81+.03*j-.08*Math.abs(k)),Z);
       span(branch,tip,.05,.017,wood);
       for(const sign of [-1,1])span(tip,p(X+.33*sign,tip[1]+.49,Z+.34*c),.018,.004,wood);
      }
     }
    }
    for(let n=0;n<15;n++){
     const u=.5+n*.67,d=1.45+.55*Math.sin(n*4),base=grade(u,d);
     const H=.58+.75*Math.pow(Math.cos(n*.49),2);
     for(let m=0;m<11;m++){
      const a=m*2.4,r=.52*Math.sqrt(m/11),x=u+r*Math.cos(a),z=d+r*Math.sin(a);
      const leaf=n<5?['#552d38','#753741']:['#435224','#788039'];
      for(let j=0;j<5;j++){
       const point=q=>p(x+.32*Math.cos(q),base+H*(1-r*.7),z+.32*Math.sin(q));
       tri(point(j*1.257),p(x,base+H*(1.35-r*.7),z),point((j+1)*1.257),leaf[(m+j)%2]);
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-'+way,height:pink?10.1:6.55,draw,blockedAt});
 });
}
