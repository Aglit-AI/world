// 2601 and 2605 Durant Ave. OSM ways projected to z14. Google aerial
// 37.868385,-122.256597 and March 2025 panorama jOEUC2fQofAx8_-fBCwq8w.
// Heights, hidden entrances, side windows, planting and fence depths inferred.
import {replaceDefault,installed} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';


const sites=[
 [410353241,2601,2,[[3975,1552],[3949,1556],[3942,1509],[3963,1506],[3962,1500],[3972,1499],[3975,1522],[3970,1523]]],
 [410353248,2605,4,[[4007,1547],[3985,1550],[3979,1513],[4001,1509]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,num,floors,pins] of sites){
  const expected=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=expected.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<frame.span*.00035));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)matches.push({cell,h,ring});
  }
  if(matches.length!==1)continue;
  const [{cell,h,ring}]=matches;
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });

  const east=num===2605,L=walls[0].l,door=L*(east?.8:.36);
  const height=east?12.6:9.7,wall=east?'#eeeade':'#e2c7a6',trim='#faf3df',iron='#373637';
  const trees=east?[.24]:[.16,.76],fence=east?3.25:4.15;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d+.12)<.23;
    const r=Math.abs(u-door);
    return (r>1.05&&(Math.abs(d+.12)<.25||Math.abs(d-fence)<.18))||
      (Math.abs(r-1.1)<.12&&d>=-1&&d<=0)||
      trees.some(t=>Math.hypot(u-t*L,d-fence+.8)<.3);
   });
  }
  function draw(b,kit){
   const {tri,T,ground,glassSheet}=kit,top=b.eave,base=b.base;
   const pitch=(top-base)/floors;
   const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
   const at=(i,y)=>[ring[i][0],y,ring[i][1]];
   for(const [a,c,d] of faces){
    tri(at(a,top),at(d,top),at(c,top),east?'#bdbbb8':'#eee9da');
    for(let f=0;f<floors;f++){
     const y=base+pitch*f,ceiling=y+pitch-.1;
     tri(at(a,y),at(d,y),at(c,y),'#aa947c');
     tri(at(a,ceiling),at(c,ceiling),at(d,ceiling),'#e4ddcf');
    }
   }
   walls.forEach(({x,z,l,dx,dz},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const level=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const foot=Math.min(base,level(0),level(l))-.55;
    const panel=(a,c,y,t)=>{
     if(c>a&&t>y)B((a+c)/2,(t+y)/2,-.13,c-a,t-y,.26,wall);
    };
    if(!k){
     const g=level(door),head=g+2.65;
     for(const sign of [-1,1]){
      B(door+sign*1.12,g+1.32,-.48,.13,2.7,1,trim);
      B(door+sign*1.02,g+1.3,-.95,.09,2.6,.1,iron);
     }
     B(door,head,-.41,2.35,.16,1.25,trim);
     B(door,head+.24,.28,2.78,.19,.86,trim);
    }
    B(l/2,top+.14,-.1,l,.32,.23,wall);
    B(l/2,top+.32,-.08,l+.08,.09,.39,trim);
    B(l/2,top-.54,.06,l,.24,.36,trim);
    const bays=k?Math.floor(l/3.15):3;
    for(let f=0;f<floors;f++){
     const floor=base+pitch*f,low=f?floor:foot,high=floor+pitch;
     const cuts=[];
     if(!k&&!f)cuts.push({a:door-1.15,c:door+1.15,sill:low,lintel:level(door)+2.65,entry:true});
     for(let i=0;i<bays;i++){
      const u=l*(i+.5)/bays,w=Math.min(1.68,l/bays*.56),h=east?1.7:2.7;
      if(!k&&!f&&Math.abs(u-door)<Math.max(2.15,1.35+w/2))continue;
      const sill=floor+.51*pitch-h/2;
      cuts.push({a:u-w/2,c:u+w/2,sill,lintel:sill+h,bay:!k&&east&&i===1&&f>0});
     }
     let start=0;
     for(const {a,c,sill,lintel,entry,bay} of cuts.sort((m,n)=>m.a-n.a)){
      panel(start,a,low,high);
      panel(a,c,low,sill);
      panel(a,c,lintel,high);
      start=c;
      if(entry)continue;
      const u=(a+c)/2,y=(sill+lintel)/2,w=c-a,h=lintel-sill;
      const depth=bay?.56:.25,center=depth/2-.18;
      for(const jamb of [a,c])B(jamb,y,center,.09,h,depth,trim);
      for(const rail of [sill,lintel])B(u,rail,center,w+.14,.09,depth,trim);
      B(u,sill-.09,center+.04,w+.28,.1,depth+.1,trim);
      glassSheet(p(a,sill,-.105),p(c,sill,-.105),h);
      B(u,y,-.065,.055,h,.065,trim);
      B(u,y+h*.22,-.065,w,.065,.065,trim);
     }
     panel(start,l,low,high);
    }
    if(k)return;
    for(let u=.12;u<L;u+=.24){
     if(Math.abs(u-door)<1.19)continue;
     const y=level(u,fence);
     B(u,y+.82,fence,.037,1.66,.04,iron);
     B(u,y+1.61,fence,.25,.07,.08,iron);
     B(u,y+.22,fence,.25,.07,.08,iron);
     if(!east)B(u,y+.52,fence,.25,1.13,.26,wall);
     B(u,level(u,fence/2)-.035,fence/2,.24,.1,fence-.2,'#69763e');
    }
    for(let n=0;n<12;n++){
     const d=(n+.5)*fence/12,y=level(door,d);
     B(door,y-.035,d,2.2,.11,fence/12,'#b7aa96');
    }
    // March 2025: capped masonry at the west gate and a bare street tree.
    if(!east){
     for(const side of [-1,1]){
      const u=door+side*1.35,g=level(u,fence);
      B(u,g+.91,fence,.41,1.91,.44,wall);
      B(u,g+1.89,fence,.53,.12,.56,trim);
      B(u,g+1.77,fence,.46,.08,.49,'#b69979');
      const end=side<0?0:L;
      B((end+u)/2,g+1.12,fence,Math.abs(end-u),.09,.36,trim);
     }
    }
    for(const t of trees){
     const u=t*L,d=fence-.8,y=level(u,d),bare=!east&&t<.2;
     const wood='#77604a';
     function branch(a,b,r){
      for(let i=0;i<5;i++){
       const point=(v,k,w)=>p(v[0]+w*Math.cos(k*1.256637),v[1],v[2]+w*Math.sin(k*1.256637));
       const A=point(a,i,r),C=point(a,i+1,r),D=point(b,i+1,r*.48),E=point(b,i,r*.48);
       tri(A,E,C,wood);tri(C,E,D,wood);
      }
     }
     branch([u,y-.18,d],[u+.08,y+3.95,d],bare?.23:.17);
     for(let n=0;n<16;n++){
      const a=n*2.4,r=(bare?2.18:1.48)*(1-n/23);
      const v=u+r*Math.cos(a),z=d+r*Math.sin(a),h=y+(bare?4.35:3.2)+n*(bare?.32:.21);
      const fork=[u+(v-u)*.55,h-1.2,d+(z-d)*.55],tip=[v,h,z];
      branch([u+.04,y+1.85+n*.115,d],fork,.092);
      branch(fork,tip,.053);
      if(bare){
       for(const j of [-1,1])branch(tip,[v+.73*Math.cos(a+j),h+1.12,z+.73*Math.sin(a+j)],.026);
       continue;
      }
      const size=1.26+.15*Math.sin(n*3.9);
      const edge=(q,k)=>p(v+k*size*Math.cos(q),h+(1-k)*size,z+k*size*Math.sin(q));
      for(let j=0;j<9;j++){
       const q=j*2*Math.PI/9,b=q+2*Math.PI/9;
       const A=edge(q,1),C=edge(b,1),D=edge(q,.65),E=edge(b,.65);
       tri(A,D,C,n%2?'#68773b':'#546938');tri(C,D,E,'#637438');
       tri(D,p(v,h+size*.84,z),E,n%3?'#798449':'#8d904c');
       tri(A,C,p(v,h-size*.81,z),'#435431');
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'durant-'+way,height,draw,blockedAt});
 }
}
