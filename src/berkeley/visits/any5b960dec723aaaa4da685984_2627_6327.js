// 2344 Fulton. OSM way 421446339, Google Street View Aug 2022 and overhead imagery.
// Heights, hidden openings, yard depths and plant species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const pins=[[2240,2040],[2244,2064],[2220,2068],[2217,2044],[2219,2044],[2218,2039],[2226,2037],[2226,2042]];
 const hits=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==8)continue;
  const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
   Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.8));
  if(ring.every(Boolean)&&new Set(ring).size===8)hits.push({cell,h,ring});
 }
 if(hits.length!==1)return;
 const [{cell,h,ring}]=hits;
 if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const walls=ring.map(([x,z],n)=>{
  const [a,c]=ring[(n+1)%8],l=Math.hypot(a-x,c-z);
  return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
 });
 const L=walls[0].l,D=walls[1].l,door=L*.62;
 function blockedAt(x,z){
  return walls.some(({x:a,z:c,l,dx,dz},n)=>{
   const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
   if(!n&&u>=0&&u<=L){
    if(u<2.65&&d>0&&d<1.25)return true;
    if(u>3&&Math.abs(d-3.1)<.11&&Math.abs(u-door)>.76)return true;
    if(Math.abs(u-door)<.72)return false;
   }
   return u>-.1&&u<l+.1&&Math.abs(d)<.14;
  });
 }
 function draw(b,kit){
  const {x,z,dx,dz}=walls[0],{band:B,p}=surface(x,z,dx,dz,kit);
  const y=b.base,t=b.eave,r=t+2.13,paint='#92a08d',trim='#ebe1c6',wood='#817453';
  const grade=(u,d)=>{const [a,,c]=p(u,0,d);return kit.ground(a,c)};
  const {glassSheet,tri}=kit;
  // Split the concave service wing from the main floor, with matching soffit.
  const level=(index,h)=>[ring[index][0],h,ring[index][1]];
  for(const [a,c,e] of [[0,1,2],[0,2,7],[7,2,4],[4,2,3],[4,5,6],[4,6,7]]){
   tri(level(a,y+.04),level(e,y+.04),level(c,y+.04),'#bda582');
   tri(level(a,t-.1),level(c,t-.1),level(e,t-.1),'#e6decf');
  }
  walls.forEach(({x,z,l,dx,dz},n)=>{
   const {band:A,p:point}=surface(x,z,dx,dz,kit);
   const wall=(u,w,lo,hi)=>A(u,(lo+hi)/2,0,w,hi-lo,.16,paint);
   if(!n){
    wall((door-.76)/2,door-.76,y-.45,t);
    wall((L+door+.76)/2,L-door-.76,y-.45,t);
    wall(door,1.52,y+2.27,t);
    for(const s of [-1,1]){
     A(door+s*.74,y+1.13,-.19,.1,2.26,.55,trim);
     A(door+s*.67,y+1.07,-.63,.065,2.14,.99,'#853f2e');
    }
    A(door,y+2.28,0,1.65,.12,.2,trim);
    A(door,y+.035,-.27,1.48,.07,.74,'#aa9985');
   }else if([1,2,7].includes(n)){
    const sill=y+.94,head=y+2.30;
    wall(l/2,l,y-.45,sill);
    wall(l/2,l,head,t);
    let cursor=0;
    for(let u=1.55;u<l-1;u+=3.25){
     const left=u-.71,right=u+.71;
     wall((cursor+left)/2,left-cursor,sill,head);
     cursor=right;
     for(const side of [left+.04,right-.04])A(side,y+1.62,0,.08,1.36,.205,trim);
     A(u,head-.04,0,1.26,.08,.2,trim);
     A(u,sill+.04,.04,1.52,.08,.29,trim);
     A(u,y+1.62,.012,.042,1.20,.065,trim);
     glassSheet(point(left+.08,sill+.08,-.025),point(right-.08,sill+.08,-.025),head-sill-.16);
    }
    wall((cursor+l)/2,l-cursor,sill,head);
   }else wall(l/2,l,y-.45,t);
   A(l/2,t-.07,0,l+.08,.14,.29,'#49443c');
  });
  for(const u of [0,L]){
   const a=p(u,t,0),c=p(u,t,-D),peak=p(u,r,-D/2);
   kit.tri(...(u?[c,a,peak]:[a,c,peak]),paint);
  }
  for(const s of [-1,1]){
   const at=(u,f)=>p(u,r-(r-t)*f,-D/2+s*f*D/2);
   const a=-.31,c=L+.31;
   for(let k=0;k<17;k++){
    const f=k/16,g=(k+1)/16;
    const row=[at(a,f),at(a,g),at(c,g),at(c,f)];
    kit.quad(...(s<0?row:row.reverse()),['#cc9f7c','#d1a580','#c99b76'][k%3]);
   }
   B(L/2,t-.14,-D/2+s*D*17/32,L+.65,.18,.11,'#50463c');
  }
  B(L/2,r,-D/2,L+.72,.14,.19,'#9b7056');
  B(-1.06,t,-D*.74,2.65,.16,4.35,'#916e57');
  B(L*.32,r+.17,-D*.52,.57,.86,.64,'#866250');
  B(L*.32,r+.64,-D*.52,.68,.12,.76,'#504843');
  B(1.31,y+1.2,.58,2.65,2.5,1.28,paint);
  B(1.31,y+2.51,.58,2.88,.14,1.55,'#697665');
  B(1.31,y+1.03,1.25,2.32,2.06,.08,'#52625b');
  for(let k=1;k<9;k++)B(1.31,y+k*.23,1.3,2.3,.018,.03,'#354942');
  for(let k=0;k<12;k++){
   const d=.15+k*.29;
   for(const u of [door,1.34])B(u,grade(u,d)+.012,d,u===door?1.42:2.75,.045,.296,'#c1b7a6');
  }
  for(let u=3;u<L;u+=.18){
   if(Math.abs(u-door)<.76)continue;
   const g=grade(u,3.1);
   B(u,g+.63,3.1,.113,1.26,.08,wood);
   for(const h of [.25,1])B(u,g+h,3.02,.19,.08,.08,'#6a624c');
   const d=2.18+.3*Math.cos(u*5),base=grade(u,d);
   B(u,base+.025,d,.2,.06,1.04,'#604933');
   for(let k=0;k<12;k++){
    const a=k*2.4+u,h=.6+.55*Math.sin(4*u)+.5*Math.abs(Math.cos(a));
    const v=u+.42*Math.cos(a),w=d+.42*Math.sin(a);
    kit.tri(p(u-.12,base,d),p(v,base+h,w),p(u+.12,base,d+.1),['#496036','#728742','#879946'][k%3]);
    // Broad leaf sprays above the pickets, with blossoms south of the gate.
    const crown=base+h+(u>door+1?.36:.15);
    const leaf=p(v,crown,w);
    const green=['#56733c','#72883d','#93a34e'][k%3];
    tri(p(u,base+.32,d),leaf,p(v+.23,crown-.21,w+.16),green);
    tri(p(v-.24,crown-.14,w),leaf,p(v+.18,crown-.12,w-.25),green);
    if(u>door+1&&k%3===0)B(v,crown,w,.085,.075,.085,k%2?'#d16487':'#bc4772');
   }
  }
 }
 replaceDefault(cell,h,{id:'fulton-421446339',height:3.12,draw,blockedAt});
}
