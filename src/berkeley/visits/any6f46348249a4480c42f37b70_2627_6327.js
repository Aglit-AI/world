// South side of Carleton. OSM contributors, Esri aerial, Google Street View July 2024.
// Side/rear openings, ridge heights, planting and screened doors inferred.
// 819915455 (2244) is screened from the street. Retain its default.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915012,3.95,[[2828,3102],[2839,3100],[2839,3103],[2848,3102],[2853,3136],[2834,3139]]],
 [819915715,4.13,[[2803,3105],[2823,3102],[2829,3135],[2810,3139]]],
 [819915180,7.65,[[2775,3112],[2788,3110],[2789,3113],[2793,3112],[2796,3135],[2791,3135],[2792,3139],[2781,3141],[2781,3137],[2779,3137]]]
];
const cream='#f1e9d7',iron='#302e30',brick='#8e4c38';
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,pins] of sites){
  const pts=pins.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.36));
   if(r.every(Boolean)&&new Set(r).size===r.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
     [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
     'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const blue=way===819915012,tall=way===819915180;
  const walls=r.map(([x,z],k)=>{
   const [u,v]=r[(k+1)%r.length],l=Math.hypot(u-x,v-z);
   return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
  });
  const front=walls[0],W=front.l,door=W*(blue?.26:tall?.32:.136);
  const local=({x,z,dx,dz},a,c)=>[(a-x)*dx+(c-z)*dz,(a-x)*dz-(c-z)*dx];
  const back=Math.max(...r.map(q=>-local(front,...q)[1]));
  const wide=Math.max(...r.slice(0,4).map(q=>local(front,...q)[0]));
  const steps=blue?3:tall?6:8,run=steps*.32+.82;
  function blockedAt(x,z){
   return walls.some((s,k)=>{
    const [u,d]=local(s,x,z);
    if(k===0){
     const a=Math.abs(u-door);
     if(a<.7&&d>-.95)return false;
     if(Math.abs(a-.86)<.09&&d>0&&d<run)return true;
     if(Math.abs(a-.7)<.1&&d<0&&d>-.95)return true;
    }
    return u>=-.06&&u<=s.l+.06&&Math.abs(d)<.13;
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,base=b.base,e=b.eave;
   const face=s=>surface(s.x,s.z,s.dx,s.dz,kit);
   const {p,band:B}=face(front);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const paint=blue?'#747f97':tall?'#505962':'#eee8d9';
   const roof=tall?'#615f5d':'#a95739';
   const floor=Math.max(base+.24,grade(door,run)+steps*.153);
   // Slice the concave footprint at its vertices. Pair crossings inside the ring.
   const cuts=[...new Set(r.map(q=>q[1]))].sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){
    const z=cuts[i-1],v=cuts[i],mid=(z+v)/2;
    const edges=walls.filter(s=>(s.z<mid)!==(s.z+s.dz*s.l<mid))
     .map(s=>t=>s.x+(t-s.z)*s.dx/s.dz).sort((a,b)=>a(mid)-b(mid));
    function slab(y,down){
     for(let j=0;j<edges.length;j+=2){
      const a=edges[j],b=edges[j+1],t=down?'#e5dfd2':'#94775e';
      const A=[a(z),y,z],B=[a(v),y,v],C=[b(v),y,v],D=[b(z),y,z];
      if(a(v)<b(v))tri(A,down?C:B,down?B:C,t);
      if(a(z)<b(z))tri(A,down?D:C,down?C:D,t);
     }
    }
    slab(floor,false);slab(e-.02,true);
    if(tall){slab(e-3.22,true);slab(e-3.08,false)}
   }
   for(const [k,s] of walls.entries()){
    const {band:F,p:P}=face(s),L=s.l;
    const panel=(a,c,bot,top,tint)=>{if(c>a&&top>bot)F((a+c)/2,(bot+top)/2,-.095,c-a,top-bot,.19,tint)};
    const holes=[];
    function fill(a,c,bot,top){
     if(c<=a||top<=bot)return;
     panel(a,c,bot,top,paint);
     if(tall)for(let y=floor+.14;y<e;y+=.21)
      if(y>bot+.007&&y<top-.007)F((a+c)/2,y,.006,c-a,.014,.014,'#414b52');
    }
    function wall(a,c){
     panel(a,c,base-1.5,floor,'#837e73');
     const xs=[a,c,...holes.flatMap(h=>[h.a,h.c]).filter(x=>x>a&&x<c)].sort((a,b)=>a-b);
     for(let j=1;j<xs.length;j++){
      const lo=xs[j-1],hi=xs[j];
      let y=floor;
      for(const h of holes){
       if(h.a>=hi||h.c<=lo)continue;
       fill(lo,hi,y,h.sill);y=Math.max(y,h.head);
      }
      fill(lo,hi,y,e);
     }
    }
    function windowBay(x,y,w,h,n){
     const a=x-w/2,c=x+w/2,sill=y-h/2,head=y+h/2;
     holes.push({a,c,sill,head});
     glassSheet(P(a,sill,-.085),P(c,sill,-.085),h);
     // July street photo at 2246 shows a broad center light with narrow sidelights.
     const bars=n==='picture'?[0,.19,.81,1]:Array.from({length:n+1},(_,i)=>i/n);
     for(const q of bars)F(a+q*w,y,-.037,q===0||q===1?.075:.048,h+.1,.15,cream);
     for(const v of [-.5,.17,.5])F(x,y+h*v,-.037,w+.15,v===.17?.045:.095,.15,cream);
    }
    if(!k){
     holes.push({a:door-.7,c:door+.7,sill:floor,head:floor+2.28});
     for(const sign of [-1,1])F(door+sign*.7,floor+1.14,-.48,.1,2.28,.96,cream);
     F(door,floor+2.27,-.45,1.5,.12,.95,cream);
     F(door,floor-.06,-.46,1.45,.12,1,'#aca18e');
     // Door against the inner return leaves the passage clear.
     F(door-.61,floor+1.07,-.57,.075,2.14,1.05,'#74442c');
     if(blue)windowBay(L*.73,floor+1.42,1.12,1.55,2);
     else if(tall){
      windowBay(L*.76,floor+1.43,L*.33,1.52,3);
      for(const q of [.23,.68])windowBay(L*q,e-1.52,1.13,1.69,2);
     }else{
      windowBay(L*.61,floor+1.35,L*.43,1.85,'picture');
      for(const q of [.35,.87]){
       F(L*q,floor+1.35,.09,.59,1.88,.12,'#686959');
       for(let m=-1;m<=1;m++)F(L*q+m*.17,floor+1.35,.16,.02,1.8,.02,'#474f45');
      }
     }
    }else if(blue&&k===2){
     const mid=L/2,R=L*.211,foot=floor+.39,spring=e-.86;
     wall(0,mid-R);wall(mid+R,L);
     panel(mid-R,mid+R,base-1.5,foot,paint);
     const lip=a=>[mid+R*Math.cos(a),spring+.36*Math.sin(a)];
     for(let m=0;m<16;m++){
      const [x,y]=lip(m*Math.PI/16),[u,v]=lip((m+1)*Math.PI/16);
      tri(P(u,v,0),P(x,y,0),P(x,e,0),paint);
      tri(P(u,v,0),P(x,e,0),P(u,e,0),paint);
      F((x+u)/2,(y+v)/2,.04,x-u+.025,.105,.13,cream);
      tri(P(u,v,-.19),P(x,e,-.19),P(x,y,-.19),paint);
      tri(P(u,v,-.19),P(u,e,-.19),P(x,e,-.19),paint);
      tri(P(u,v,0),P(u,v,-.19),P(x,y,0),cream);
      tri(P(x,y,0),P(u,v,-.19),P(x,y,-.19),cream);
     }
     glassSheet(P(mid-R,foot,-.085),P(mid+R,foot,-.085),spring+.36-foot);
     for(const x of [mid-R,mid+R])F(x,(foot+spring)/2,.04,.12,spring-foot,.13,cream);
     F(mid,foot,.04,2*R+.18,.14,.22,cream);
     tri(P(0,e,0),P(L,e,0),P(mid,e+1.02,0),paint);
    }else{
     const count=Math.floor(L/3.6);
     for(let m=0;m<count;m++){
      const x=L*(m+.5)/count;
      windowBay(x,floor+1.39,1.12,1.42,2);
      if(tall)windowBay(x,e-1.5,1.08,1.52,2);
     }
    }
    if(!(blue&&k===2)){
     holes.sort((a,b)=>a.sill-b.sill);
     wall(0,L);
    }
    F(L/2,e-.08,.02,L+.09,.17,.31,cream);
   }
   // Hipped main roof and a projecting tiled gable on the blue bungalow.
   const ridge=e+(tall?1.65:1.07),m=wide/2;
   const A=p(-.2,e,.23),C=blue?face(walls[2]).p(walls[2].l+.19,e,.22):p(wide+.18,e,.23),D=p(wide+.18,e,-back-.16),E=p(-.2,e,-back-.16);
   const U=p(m,ridge,-wide*.33),V=p(m,ridge,-back+wide*.33);
   const tile=(a,b,c)=>tri(a,b,c,roof,true);
   if(blue){
    const elbow=p(W+.1,e,.23);
    tile(A,U,elbow);tile(elbow,U,C);
   }else tile(A,U,C);
   tile(C,U,V);tile(C,V,D);tile(D,V,E);tile(E,V,U);tile(E,U,A);
   if(blue){
    const s=walls[2],{p:P}=face(s),l=s.l;
    const a=P(-.19,e,.29),c=P(l+.19,e,.29),q=P(l/2,e+1.03,.29);
    const v=P(l/2,e+1.03,-5.1),d=P(l+.19,e,-5.1),f=P(-.19,e,-5.1);
    tile(a,f,v);tile(a,v,q);tile(q,v,d);tile(q,d,c);
    for(let x=-.14;x<l+.18;x+=.18){
     const y=e+1.03*(1-Math.abs(x-l/2)/(l/2+.19));
     face(s).band(x,y,.28,.18,.104,.17,'#b66043');
    }
   }
   if(!tall){
    for(let u=.04;u<(blue?W:wide);u+=.21){
     B(u,e+.035,.19,.124,.12,.24,'#c87952');
     B(u,e-.005,.314,.085,.065,.018,'#683928');
    }
    const x=blue?.16:wide-.22;
    B(x,e-.66,-3.4,.47,3.84,.69,brick);
    B(x,e+1.3,-3.4,.59,.14,.81,'#593c36');
   }else{
    for(const x of [.18,W-.18])B(x,floor+1.36,1.52,.2,2.72,.2,cream);
    B(W/2,floor+2.78,.83,W+.33,.27,1.87,cream);
    B(W/2,floor-.14,.79,W,.27,1.65,'#958878');
    for(let x=.12;x<W;x+=.19)if(Math.abs(x-door)>.87)B(x,floor+.43,1.6,.063,.86,.06,cream);
    B((door+.86+W)/2,floor+.87,1.6,W-door-.86,.094,.11,cream);
   }
   const low=grade(door,run),rise=(floor-low)/steps;
   B(door,floor-.09,.4,1.7,.18,.84,'#b2aa94');
   for(let n=0;n<steps;n++){
    const d=.82+(n+.5)*.32,y=floor-n*rise;
    B(door,y-.12,d,1.71,.24,.34,'#bcb59f');
    if(!blue)for(const sign of [-1,1]){
     const u=door+.86*sign;
     if(n===0){
      B(u,floor+.88,.485,.055,.06,.99,iron);
      B(u,floor+.44,.04,.048,.89,.05,iron);
      const end=.98+(steps-1)*.32,top=floor+.88,bottom=top-(steps-1)*rise;
      for(const side of [-.027,.027]){
       const x=u+side;
       kit.quad(p(x,top,.98),p(x,bottom,end),p(x,bottom-.059,end),p(x,top-.059,.98),iron);
      }
      kit.quad(p(u-.027,top,.98),p(u+.027,top,.98),p(u+.027,bottom,end),p(u-.027,bottom,end),iron);
     }
     if(n%2===0||n===steps-1)B(u,y+.44,d,.039,.9,.04,iron);
    }
   }
   for(let d=run+.16;d<5.3;d+=.32)B(door,grade(door,d)+.012,d,1.65,.065,.33,'#c0b59f');
   // Low clipped shrubs with overlapping, staggered sprays.
   function shrub(u,d,h,r){
    const y=grade(u,d);
    const clipped=h>1,segments=clipped?13:7;
    if(clipped)B(u,y+h*.31,d,.095,h*.68,.095,'#61513b');
    const layers=clipped?[[.37,.43],[.53,.93],[.78,.96],[.98,.49],[1.04,0]]:
     [[-.04,.75],[.51,1],[.91,.74],[1,0]];
    const rings=layers.map(([v,w],i)=>Array.from({length:segments},(_,j)=>{
     const a=j*Math.PI*2/segments+.15*i,k=r*w*(1+.083*Math.sin(7*j+i+d));
     return p(u+k*Math.cos(a),y+h*(v+(w?.044*Math.sin(j*3+d):0)),d+k*Math.sin(a));
    }));
    for(let i=1;i<rings.length;i++)for(let j=0;j<segments;j++){
     const k=(j+1)%segments,a=rings[i-1],c=rings[i];
     const tint=['#445823','#576f2b','#728438','#657c30','#879646'];
     tri(a[j],c[j],a[k],tint[(i+j%2)%5]);
     if(i<rings.length-1)tri(c[j],c[k],a[k],tint[(i+(j+1)%2)%5]);
    }
   }
   for(let u=.35;u<wide;u+=.64){
    if(Math.abs(u-door)<1.22)continue;
    for(let d=1.9;d<5;d+=.63){
     B(u,grade(u,d)-.026,d,.66,.105,.66,blue?'#d9cdb8':'#775541');
     if(!blue&&!tall){
      // July 2024: loose pockets in red mulch, taller plants at the sill.
      const phase=Math.sin(u*5.1+d*3.7);
      if(d<2.1||phase>.12){
       const x=u+.10*phase,z=d+.13*Math.cos(4*u+d);
       const size=d<2.1?.29:.23+.09*phase;
       shrub(x,z,d<2.1?.49+.11*phase:.15+.11*phase,size);
       if(d>2.1)shrub(x+.21,z-.12,.14,size*.73);
      }
     }else if(tall||d<2.1)shrub(u,d,d<2.1?.61:.19,.37);
    }
   }
   if(blue)for(const u of [wide*.57,wide*.91])shrub(u,2.65,1.33,.75);
   if(!blue)shrub(wide*.66,2.52,1.46,.99);
  }
  replaceDefault(cell,h,{id:'carleton-'+way,height,draw,blockedAt});
 }
}
