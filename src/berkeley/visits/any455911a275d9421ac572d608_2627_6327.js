// 2617 Dana St. OSM contributors way 418003464, Google aerial and March 2025 Street View.
// Heights, rear and side openings, garden depth and planting species inferred.
// 2609 porch from Zumper listing. 2611 ochre siding and central stair from
// March 2025 Street View looking NE. Upper bays and planting heights inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,ring] of [
  [418003460,[[3296,2876],[3291,2847],[3331,2841],[3335,2870]]],
  [418003462,[[3302,2917],[3299,2898],[3341,2890],[3345,2909]]],
  [418003464,[[3304,2943],[3301,2923],[3337,2917],[3341,2937]]]
 ])place(data,frame,i,j,way,ring);
}
function place(data,frame,i,j,way,ring){
 const pins=ring.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
 const hits=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4)continue;
  const r=pins.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.86));
  if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
 }
 if(hits.length!==1)return;
 const [{cell,h,r}]=hits;
 if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const edges=r.map(([x,z],k)=>{
  const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
  return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
 });
 const W=edges[0].l,M=W/2,D=edges[1].l,gate=M+1.55;
 if(way!==418003464){
  const tall=way===418003462,entry=tall?M:M+.45,steps=tall?16:5;
  const landing=tall?2.96:.93,run=1.25+steps*.265;
  function collision(x,z){
   return edges.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<0||u>l)return false;
    if(k)return Math.abs(d)<.14;
    const off=Math.abs(u-entry);
    return Math.abs(d)<.14&&off>.73||d>1.2&&d<run&&Math.abs(off-.87)<.08||
     !tall&&Math.abs(d-6)<.12&&off>.98;
   });
  }
  function exterior(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const {p,band:B}=faceOf(edges[0]);
   function faceOf({x,z,dx,dz}){return surface(x,z,dx,dz,kit)}
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const wall=tall?'#ba883e':'#b9aa97',trim=tall?'#e6d9bb':'#fff2de',cap='#494853';
   edges.forEach((side,k)=>{
    const {band:A}=faceOf(side),L=side.l;
    function siding(a,c,lo,hi){
     A((a+c)/2,(lo+hi)/2,-.095,c-a,hi-lo,.19,wall);
     for(let v=lo+.18;v<hi;v+=.18)A((a+c)/2,v,.012,c-a,.022,.028,tall?'#936834':'#95867b');
    }
    if(k)siding(0,L,y-.65,t);
    else{
     siding(0,entry-.74,y-.65,t);siding(entry+.74,L,y-.65,t);
     siding(entry-.74,entry+.74,y-.65,y+landing);
     siding(entry-.74,entry+.74,y+landing+2.31,t);
     for(const s of [-1,1])A(entry+s*.73,y+landing+1.16,-.23,.12,2.34,.58,trim);
     A(entry+.57,y+landing+1.12,-.66,.12,2.24,1.18,tall?'#633d29':'#184351');
    }
    for(const u of k?[.16,.39,.63,.84].map(v=>v*L):[L*.22,L*.78]){
     for(const level of tall?[1.55,4.29]:[2.27]){
      const bay=!k&&!tall;
      if(bay)A(u,y+1.79,.26,3.19,4.14,.55,wall);
      for(const offset of bay?[-1,0,1]:[0]){
       const d=bay?.56:.05,w=bay?.95:1.29;
       A(u+offset,y+level,d,w,1.85,.12,trim);
       A(u+offset,y+level,d+.07,w-.16,1.65,.05,'#526167');
       A(u+offset,y+level,d+.11,w,.068,.08,trim);
       A(u+offset,y+level-.94,d+.08,w+.14,.08,.22,trim);
      }
     }
    }
    A(L/2,t,.1,L+.48,.16,.52,trim);
   });
   const a=p(-.38,t,.4),c=p(W+.38,t,.4),e=p(-.38,t,-D-.4),f=p(W+.38,t,-D-.4);
   const h=p(M,t+2.13,-3.6),q=p(M,t+2.13,3.6-D);
   tri(a,c,h,cap);tri(e,f,q,cap);
   for(const [v,w] of [[a,e],[c,f]]){tri(v,w,h,cap);tri(h,q,w,cap)}
   const top=y+landing,g=grade(entry,run);
   B(entry,top-.12,.61,3.6,.24,1.29,'#887768');
   B(entry,top+2.49,.79,4,.18,1.86,cap);
   for(const s of [-1,1]){
    B(entry+s*1.67,top+1.2,1.12,.19,2.45,.19,trim);
    B(entry+s*1.28,top+.87,1.18,.83,.1,.12,trim);
    for(let j=0;j<6;j++)B(entry+s*(.91+j*.14),top+.42,1.18,.064,.85,.065,trim);
   }
   for(let j=0;j<steps;j++){
    const d=run-(j+.5)*.265,v=g+(top-g)*(j+1)/steps;
    B(entry,(v+g)/2-.12,d,1.74,v-g+.24,.27,'#785d50');
    for(const s of [-1,1]){
     B(entry+s*.87,v+.41,d,.08,.85,.08,trim);
     B(entry+s*.87,v+.86,d,.11,.09,.28,'#604739');
    }
   }
   for(let u=.12;u<W;u+=.22){
    if(!tall&&Math.abs(u-entry)>1)B(u,grade(u,6)+.86,6,.212,1.75,.11,'#984e32');
   }
   for(let d=run+.12;d<6.35;d+=.24)B(entry,grade(entry,d)+.015,d,1.69,.04,.25,'#aea28e');
   for(const s of [-1,1])for(let j=0;j<6;j++){
    const u=entry+s*(1.54+j*.41),d=4.6+.35*Math.sin(j),v=grade(u,d);
    for(let k=0;k<24;k++){
     const x=u+.48*Math.sin(2.4*k),z=d+.51*Math.cos(2.4*k);
     tri(p(x-.2,v,z),p(x+.19,v,z+.14),p(u+.24*Math.sin(k),v+.95+.27*Math.sin(k*3),z),['#577126','#738235','#405827'][k%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'dana-'+way,height:tall?5.92:4.18,draw:exterior,blockedAt:collision});
  // Photo-estimated conifers within the fence and either side of the stair.
  // Keep the ecology renderer's roots, branches, seasonal behaviour and LOD.
  if(Array.isArray(cell.trees)){
   const {x,z,dx,dz}=edges[0];
   const trees=tall?[[1.13,3.35,15],[W-1.35,3.24,17]]:
     [[1.64,3.9,14],[4.48,4.2,16],[W-2.1,3.52,15]];
   for(const [u,d,height] of trees){
    const a=x+dx*u+dz*d,c=z+dz*u-dx*d;
    let occupied=false;
    for(const other of data.cells.values()){
     if(other.trees?.some(row=>Array.isArray(row)&&Math.hypot(row[0]-a,row[1]-c)<2.5)){
      occupied=true;break;
     }
    }
    if(!occupied)cell.trees.push([a,c,'mapped',{kind:'needleleaf',evergreen:true,height}]);
   }
  }
  return;
 }
 function blockedAt(x,z){
  return edges.some(({x:a,z:c,l,dx,dz},k)=>{
   const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
   if(u<-.1||u>l+.1)return false;
   if(k)return Math.abs(d)<.14;
   return Math.abs(d)<.14&&Math.abs(u-M)>.72||
    Math.abs(d-4.6)<.1&&Math.abs(u-gate)>.82||
    Math.abs(d-1.55)<.13&&u>M-1.85&&u<M+.82||
    Math.abs(u-M+1.8)<.12&&d>0&&d<1.55;
  });
 }
 function draw(b,kit){
  const {tri,ground}=kit,y=b.base,t=b.eave;
  const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
  const {band:B,p}=face(edges[0]);
  const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
  const cream='#eddfc7',red='#8d4138',roof='#875f54',wood='#826f60';
  edges.forEach((e,k)=>{
   const {band:A}=face(e),L=e.l;
   function wall(a,c,lo,hi){A((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,cream)}
   if(k)wall(0,L,y-.85,t);
   else{
    wall(0,M-.72,y-.85,t);wall(M+.72,L,y-.85,t);
    wall(M-.72,M+.72,y+3.68,t);
    for(const s of [-1,1])A(M+s*.72,y+2.51,-.16,.11,2.4,.35,red);
    A(M-.55,y+2.48,-.49,.075,2.28,1.1,red);
   }
   const bays=k?[.18,.48,.79].map(v=>v*L):[1.57,L-1.57];
   for(const u of bays){
    const w=k?1.53:2.18;
    A(u,y+2.84,.025,w,1.52,.09,red);
    A(u,y+2.84,.08,w-.15,1.35,.04,'#617477');
    for(const s of [-1,1])A(u+s*w*.29,y+2.84,.12,.065,1.4,.08,cream);
    A(u,y+2.08,.12,w+.17,.09,.21,cream);
    A(u,y+.69,.02,.91,.42,.05,'#56453d');
    for(let j=-3;j<=3;j++)A(u+j*.12,y+.69,.06,.032,.44,.04,red);
   }
   A(L/2,t,.04,L+.55,.17,.58,red);
  });
  const a=p(-.3,t,.32),c=p(W+.3,t,.32),d=p(W+.3,t,-D-.32),e=p(-.3,t,-D-.32);
  const h1=p(M,t+1.65,-3),h2=p(M,t+1.65,3-D);
  tri(a,c,h1,roof);tri(d,e,h2,roof);
  for(const [v,w] of [[a,e],[c,d]]){
   tri(v,w,h2,roof);tri(v,h2,h1,roof);
  }
  B(1.56,t+.48,-3,.62,2.54,.72,cream);
  B(1.56,t+1.78,-3,.75,.12,.84,wood);
  B(M,y+.49,.81,3.83,1.82,1.66,cream);
  B(M-.5,y+1.91,1.55,2.62,1.05,.2,cream);
  B(M-1.8,y+1.91,.8,.18,1.05,1.57,cream);
  for(const s of [-1,1]){
   B(M+s*1.79,y+2.73,1.53,.39,2.72,.42,cream);
   B(M+s*1.79,y+2.35,1.53,.54,.13,.54,cream);
   const v=p(M+s*2.32,t,2),w=p(M+s*2.32,t,-1.6),q=p(M,t+.76,2);
   tri(v,w,q,roof);tri(w,p(M,t+.76,-1.6),q,roof);
   tri(v,q,p(M,t,2),cream);
   for(let j=0;j<24;j++)B(M+s*(j+.5)*.097,t+.76-j*.032,2.04,.11,.16,.14,red);
  }
  const g=grade(gate,3.4);
  for(let j=0;j<8;j++){
   const top=g+(y+1.4-g)*(j+1)/8;
   B(gate,(g+top)/2-.15,3.35-j*.23,1.38,top-g+.3,.25,'#baaea0');
   B(gate+.66,top+.41,3.35-j*.23,.07,.82,.07,wood);
   B(gate+.66,top+.83,3.35-j*.23,.09,.09,.29,wood);
  }
  for(let u=.1;u<W;u+=.19){
   if(Math.abs(u-gate)<.82)continue;
   const v=grade(u,4.6);
   B(u,v+.47,4.6,.105,.99,.075,wood);
   tri(p(u-.053,v+.96,4.64),p(u+.053,v+.96,4.64),p(u,v+1.08,4.64),wood);
   for(const h of [.25,.72])B(u,v+h,4.54,.2,.07,.06,wood);
  }
  for(let u=.25;u<W;u+=.5)for(let j=0;j<6;j++){
   const z=1.94+j*.48;
   if(z<3.4&&Math.abs(u-gate)<.8)continue;
   B(u,grade(u,z)+.012,z,.51,.045,.49,Math.abs(u-gate)<.8?'#b7ac99':'#708047');
  }
  for(const [u,z,h] of [[1,2,1.2],[2,2.3,.86],[M-.4,3.56,1.29],[W-.77,2.82,.94]]){
   const v=grade(u,z);
   for(let j=0;j<42;j++){
    const x=u+.62*Math.sin(2.4*j),d=z+.52*Math.cos(2.4*j);
    tri(p(x-.21,v,d),p(x+.22,v,d+.11),p((x+u)/2,v+h+.17*Math.sin(j),d),['#4b622f','#617b36','#839441'][j%3]);
   }
  }
 }
 replaceDefault(cell,h,{id:'dana-418003464',height:4.12,draw,blockedAt});
}
