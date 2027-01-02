// Regent Street, west side. OSM contributors, Google aerial and March 2025 Street View.
// Side and rear bays, porch depths, planting species and heights are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915246,6.65,[[3751,2899],[3751,2920],[3722,2920],[3722,2899]]],
 [819915418,11.2,[[3745,2802],[3746,2830],[3662,2834],[3661,2806]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],apt)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.86));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=sides[0].l,D=sides[1].l,entry=apt?W*.27:W*.78,gap=apt?1.8:.83;
  const fence=4.1;
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.14;
    const off=Math.abs(u-entry);
    return Math.abs(d)<.14&&off>gap||d<0&&d>-1.15&&Math.abs(off-gap)<.09||
      Math.abs(d+1.12)<.08&&Math.abs(off-gap+.2)<.16||
      !apt&&Math.abs(d-fence)<.12&&off>gap+.22||
      apt&&d>.1&&d<4.9&&Math.abs(off-gap-.14)<.12;
   });
  }
  function draw(b,kit){
   const {ground,tri,glassSheet}=kit,y=b.base,t=b.eave;
   const trim=apt?'#e1e2dc':'#f0e6d3',wall=apt?'#bbb9ae':'#646668',edge=apt?'#536277':'#454744';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Thin slabs leave each storey hollow. Floor elevations are inferred.
   for(const level of (apt?[0,2.66,5.58,8.5]:[0,3.22]).concat(height))
    band(W/2,y+level-.08,-D/2,W-.22,.16,D-.26,'#c1b49e');
   sides.forEach((side,k)=>{
    const {band:B,p:point}=face(side),L=side.l;
    const holes=k?[]:[{lo:entry-gap,hi:entry+gap,bottom:y-.8,top:y+2.48}];
    if(!k){
     for(const s of [-1,1]){
      B(entry+s*gap,y+1.15,-.56,.12,2.65,1.13,edge);
      B(entry+s*(gap-.2),y+1.12,-1.12,.31,2.24,.09,'#604937');
     }
     B(entry,y+2.39,-.55,2*gap,.16,1.12,edge);
     B(entry,y+2.26,-1.09,2*gap,.2,.08,'#384954');
    }
    B(L/2,t-.15,0,L+.16,.31,.25,edge);
    if(!apt)B(L/2,t-.34,.08,L+.14,.13,.23,trim);
    const count=k?Math.max(2,Math.floor(L/3.8)):apt?1:2;
    for(let f=0;f<(apt?3:2);f++)for(let n=0;n<count;n++){
     const a=k?(n+.5)*L/count:apt?entry:W*(.26+.48*n);
     if(!k&&!apt&&!f&&n===1)continue;
     const v=y+(apt?3.95+2.92*f:1.62+3.25*f),w=!k&&apt?4.25:1.68,H=apt?1.55:1.87;
     const lo=a-w/2,hi=a+w/2,bottom=v-H/2,top=v+H/2;
     holes.push({lo,hi,bottom,top});
     glassSheet(point(lo,bottom,-.085),point(hi,bottom,-.085),H);
     for(const sign of [-1,1]){
      B(a+sign*(w/2+.045),v,-.045,.09,H,.27,trim);
      B(a,v+sign*(H/2+.045),-.045,w+.18,.09,.27,trim);
     }
     const panes=apt?4:3;
     for(let m=1;m<panes;m++)B(a-w/2+w*m/panes,v,-.055,.048,H,.05,trim);
     if(!apt){
      B(a,v+.32,-.055,w,.065,.07,trim);
      B(a,v-H/2-.065,.18,w+.34,.12,.33,trim);
      if(!k&&f){
       B(a,v-.51,.44,w+.27,.07,.08,trim);
       for(let m=-6;m<=6;m++)B(a+m*.145,v-.73,.44,.036,.46,.04,trim);
       for(const s of [-1,1])B(a+s*.68,v-1.16,.18,.09,.42,.23,trim);
      }
     }
    }
    // Slice the inner and outer faces at the same sill and head heights.
    const levels=[...new Set([y-.8,t,...holes.flatMap(o=>[o.bottom,o.top])])].sort((a,b)=>a-b);
    for(let row=1;row<levels.length;row++){
     const low=levels[row-1],high=levels[row];
     const strip=(a,c)=>{
      if(c-a<.001)return;
      B((a+c)/2,(low+high)/2,-.09,c-a,high-low,.18,wall);
      if(!apt)for(let v=y+.2;v<high-.009;v+=.19)
       if(v>=low+.009)B((a+c)/2,v,.004,c-a,.018,.018,'#52575b');
     };
     let left=0;
     for(const o of holes.filter(o=>o.bottom<high&&o.top>low).sort((a,b)=>a.lo-b.lo)){
      strip(left,o.lo);left=o.hi;
     }
     strip(left,L);
    }
   });
   const roof=r.map(([x,z])=>[x,t,z]);
   if(apt){
    tri(roof[0],roof[2],roof[1],'#d9d4c9');tri(roof[0],roof[3],roof[2],'#d9d4c9');
    for(const s of [0,W])band(s,y+height/2,0,.46,height,.42,edge);
    for(const d of [6,18,30])band(W*.63,t+.33,-d,2.2,.66,2.7,'#bab6ae');
   }else{
    const a=p(W/2,t+2.35,-W/2),c=p(W/2,t+2.35,W/2-D);
    const corners=[p(-.45,t,.45),p(W+.45,t,.45),p(W+.45,t,-D-.45),p(-.45,t,-D-.45)];
    for(const [i,j,v] of [[0,1,a],[1,2,a],[2,3,c],[3,0,c]])tri(corners[i],v,corners[j],i%2?'#645b50':'#716658');
    tri(corners[1],a,c,'#645b50');tri(corners[3],c,a,'#645b50');
    band(W/2,y+3.89,.22,.96,7.78,.59,'#545b61');
    band(W/2,t+.71,-1.12,1.76,1.25,1.53,wall);
    band(W/2,t+.77,-.31,1.3,.79,.1,trim);
    band(W/2,t+.77,-.23,1.07,.61,.08,'#35414a');
    band(W/2,t+1.39,-1.1,2.17,.16,1.94,edge);
   }
   // Low retaining walls flank the apartment driveway. The garden gate stays clear.
   for(const s of [-1,1]){
    const u=entry+s*(gap+.14);
    if(apt){
     for(let n=0;n<12;n++){
      const d=.3+n*.4,g=grade(u,d),rise=.66-.034*n;
      band(u,g+rise/2-.08,d,.22,rise+.16,.405,'#827766');
      band(u,g+rise,d,.26,.065,.406,'#a39a85');
     }
    }else{
     const g=grade(u,fence);
     band(u,g+.97,fence,.16,2.04,.19,'#684831');
     band(u,g+2,fence,.23,.09,.26,'#8c6b4b');
    }
   }
   if(!apt){
    band(entry,grade(entry,fence)+2.13,fence,2.55,.15,.25,'#684831');
    for(let n=-3;n<=3;n++)band(entry+n*.33,grade(entry,fence)+2.25,fence,.1,.12,.86,'#795a40');
   }
   for(let n=0;n<12;n++){
    const d=(n+.5)*.42,g=grade(entry,d);
    band(entry,g-.045,d,2*gap,.13,.45,'#aba599');
   }
   for(let n=0;n<Math.floor(W/.16);n++){
    const u=(n+.5)*.16;
    if(Math.abs(u-entry)<gap+.22)continue;
    const g=grade(u,fence);
    if(!apt){
     band(u,g+.76,fence,.155,1.56,.09,n%3?'#775740':'#674936');
     if(n%2===0)band(u,g+1.68,fence,.05,.28,.08,'#543e32');
     for(const v of [1.56,1.8])band(u,g+v,fence,.163,.07,.12,'#523c30');
    }
    if(n%3)continue;
    // Pink flowering shrubs on the south side of the garage.
    if(apt&&u>entry+gap+.65&&u<entry+gap+3.4){
     const base=grade(u,3.1);
     for(let j=0;j<18;j++){
      const a=j*2.4,x=u+.36*Math.cos(a),d=3.08+.38*Math.sin(a),v=base+1.15+.22*Math.sin(j+n);
      tri(p(x-.16,base,d),p(u,v,3.12),p(x+.17,base,d+.1),j%2?'#384d2b':'#536432');
      if(j%3===0)band((u+x)/2,v-.08,(3.12+d)/2,.105,.09,.1,j%2?'#dc836c':'#c25850');
     }
    }
    const d=apt?2.45:3.2,G=grade(u,d),H=.63+.28*Math.sin(n*1.3);
    band(u,G-.04,d,.49,.13,1.47,'#705943');
    for(let m=0;m<24;m++){
     const angle=m*2.4,x=u+.41*Math.cos(angle),z=d+.49*Math.sin(angle);
     tri(p(x-.22,G,z),p(x+.19,G,z+.11),p((x+u)/2,G+H+.24*Math.cos(m),z),['#475829','#596d32','#758344'][m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height,draw,blockedAt});
 });
}

// @street 819915246 37.862530 -122.257791 home #646668 #f0e6d3 plain
// @street 819915418 37.862920 -122.257968 apartments #bbb9ae #e1e2dc plain
