// Delaware Street, south side. OSM ways and July 2024 Google Street View.
// Heights, side/rear fenestration and garden species inferred. 433096657
// is screened by foliage: retain stock until a facade view is available.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const homes=[
 [433096655,[[1407,92],[1425,90],[1429,117],[1411,120]]],
 [433096656,[[1432,88],[1457,84],[1462,116],[1437,119]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 homes.forEach(([id,pins],shutters)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=points.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<.82));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,dx:(a-x)/w,dz:(b-z)/w};
  });
  const W=edges[0].w,E=W*(shutters?.5:.65),R=shutters?1.25:1.05;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,w,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>w+.1)return false;
    if(k)return Math.abs(d)<.13;
    const f=Math.abs(u-E);
    return Math.abs(d)<.13&&f>R||d<0&&d>-1.1&&Math.abs(f-R)<.1||
      Math.abs(d+1.1)<.1&&f<R&&f>.53||
      d>.05&&d<2.25&&Math.abs(f-.99)<.07||
      !shutters&&d>1.05&&d<1.52&&f>1&&f<2.06||
      !shutters&&d>3.7&&d<4.6&&f>1.05;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,trim='#eee9db',blue='#485975';
   const paint=shutters?'#c0c2bc':'#979ca7',roof=shutters?'#817766':'#66636a';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   const {glassSheet}=kit;
   function pane(at,u,v,d,w,h){
    glassSheet(at(u-w/2,v-h/2,d),at(u+w/2,v-h/2,d),h);
   }
   // Slabs follow the surveyed corners. Keep the entry recess open.
   for(const level of [y+.84,y+3.84,t-.18]){
    const corners=ring.map(([x,z])=>[x,level,z]);
    const lower=corners.map(([x,h,z])=>[x,h-.1,z]);
    for(const [a,c,e] of [[0,2,1],[0,3,2]]){
     kit.tri(corners[a],corners[c],corners[e],'#a58c73');
     kit.tri(lower[e],lower[c],lower[a],trim);
    }
   }
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   edges.forEach((edge,k)=>{
    const {band:F,p:at}=face(edge),L=edge.w;
    function panel(a,c,lo,hi){
     if(c<=a||hi<=lo)return;
     F((a+c)/2,(lo+hi)/2,-.09,c-a,hi-lo,.18,paint);
     for(let v=y+.18;v<hi-.009;v+=shutters?.32:.19)
      if(v>=lo)F((a+c)/2,v,.008,c-a,.018,.025,shutters?'#a2a7a6':'#808791');
    }
    F(L/2,t-.06,.08,L+.55,.22,.39,trim);
    for(const u of [.09,L-.09])F(u,(t+y)/2,.04,.15,t-y,.1,trim);
    for(const v of [y+2.32,y+5.34]){
     const lower=v<y+3,base=lower?y-.85:y+3.84,top=lower?y+3.84:t;
     let cursor=0;
     const bays=k?[.19,.5,.81]:shutters?[.18,.82]:v<y+3?[.22,.89]:[.23,.74];
     for(const frac of bays){
      const u=L*frac,w=k?1.08:shutters?1.36:frac===.22?2.35:1.08;
      const a=u-w/2,c=u+w/2;
      if(!k&&lower&&cursor<E-R&&a>=E+R){
       panel(cursor,E-R,base,top);
       panel(E-R,E+R,y+3.1,top);
       cursor=E+R;
      }
      panel(cursor,a,base,top);
      panel(a,c,base,v-.715);
      panel(a,c,v+.715,top);
      cursor=c;
      pane(at,u,v,-.08,w,1.43);
      for(const s of [-1,1]){
       F(u+s*(w/2+.045),v,.025,.09,1.64,.13,trim);
       F(u,v+s*.765,.025,w,.1,.13,trim);
      }
      F(u,v,-.025,w,.067,.06,trim);
      if(w>2)F(u,v,-.025,.09,1.46,.06,trim);
      F(u,v-.81,.13,w+.3,.09,.25,trim);
      if(!k&&shutters)for(const s of [-1,1]){
       const c=u+s*(w/2+.31);
       F(c,v,.09,.4,1.62,.09,blue);
       for(let q=-5;q<=5;q++)F(c,v+q*.13,.148,.36,.027,.04,'#657591');
      }
     }
     panel(cursor,L,base,top);
    }
   });
   // Recess with a passable center and a glazed side leaf.
   for(const s of [-1,1]){
    B(E+s*R,y+1.5,-.55,.14,3.2,1.2,trim);
    const u=E+s*(R+.53)/2,w=R-.53;
    B(u,y+1.13,-1.1,w,.86,.13,blue);
    B(u,y+2.96,-1.1,w,.24,.13,blue);
    for(const side of [-1,1])B(u+side*(w/2-.04),y+2.2,-1.1,.08,1.28,.13,blue);
    pane(p,u,y+2.2,-1.11,w-.16,1.28);
   }
   B(E,y+3.12,-.49,2*R,.13,1.25,trim);
   const G=grade(E,2.4),rise=Math.max(.42,y+.84-G),deck=G+rise;
   // Join the highest tread to the recessed threshold. Keep the center clear.
   B(E,deck-.09,-.54,2*R,.18,1.22,'#aaa69f');
   if(shutters){
    // July 2024 Street View: projecting navy canvas, dropped valance, 2020.
    const left=E-1.8,right=E+1.8;
    const a=p(left,y+3.82,.04),c=p(right,y+3.82,.04);
    const f=p(left,y+3.27,1.57),g=p(right,y+3.27,1.57);
    kit.tri(a,c,g,blue);kit.tri(a,g,f,blue);
    kit.tri(f,p(left,y+3.27,.04),a,blue);
    kit.tri(g,c,p(right,y+3.27,.04),blue);
    B(E,y+3.13,1.57,3.6,.28,.06,blue);
   }else{
    B(E,y+3.38,.54,4.3,.22,2.4,roof);
    B(E,y+3.16,1.71,4.3,.36,.13,trim);
    B(E,deck-.11,.83,4.08,.22,1.54,'#88888a');
    for(const s of [-1,1]){
     const u=E+s*1.84,base=grade(u,1.28);
     B(u,(base+deck)/2,1.28,.42,deck-base,.42,'#a7a6a0');
     B(u,(deck+y+3.24)/2,1.28,.24,y+3.24-deck,.24,trim);
     B(u,y+3.16,1.28,.37,.17,.37,trim);
     B(E+s*1.46,deck+.37,1.37,.9,.74,.18,paint);
     B(E+s*1.46,deck+.76,1.37,.96,.08,.25,trim);
    }
   }
   for(let n=0;n<6;n++){
    const h=rise*(6-n)/6;
    B(E,G+h/2,.25+n*.36,1.98,h,.38,'#aba79e');
    for(const s of [-1,1]){
     B(E+s*.99,G+h+.39,.25+n*.36,.075,.78,.075,trim);
     B(E+s*.99,G+h+.78,.25+n*.36,.11,.1,.41,blue);
    }
   }
   const D=edges[1].w,mid=W/2;
   function hip(x,v,d,w,l,r){
    const [a,c,e,f]=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,k])=>p(x+s*w/2,v,d+k*l/2));
    const m=Math.max(.01,(l-w)/2),A=p(x,v+r,d+m),C=p(x,v+r,d-m);
    for(const [u,q,z] of [[a,A,c],[c,A,C],[c,C,e],[e,C,f],[f,C,A],[f,A,a]])kit.tri(u,q,z,roof);
   }
   hip(mid,t,-D/2,W+.98,D+1.08,2.38);
   // Open dormer cheeks with paired lights above the hip slope.
   B(mid,t+.49,-1.04,2.36,.68,.14,paint);
   B(mid,t+1.45,-1.04,2.36,.12,.14,trim);
   B(mid,t+1.11,-1.04,.14,.56,.14,trim);
   for(const s of [-1,1]){
    B(mid+s*1.045,t+1.11,-1.04,.27,.56,.14,trim);
    B(mid+s*1.11,t+.99,-1.83,.14,1.04,1.44,paint);
    pane(p,mid+s*.49,t+1.11,-1.07,.84,.56);
   }
   hip(mid,t+1.51,-1.78,2.8,2.12,.48);
   for(let row=0;row<10;row++){
    const d=.27+row*.51,u=shutters?mid:E,w=shutters?W:1.88;
    B(u,grade(u,d)-.035,d,w,.1,.52,shutters?'#bcb1a0':'#c5bdb0');
   }
   function bush(u,d,H,r){
    const g=grade(u,d);
    for(let n=0;n<25;n++){
     const a=n*2.4,m=r*Math.sqrt(n/25),x=u+m*Math.cos(a),z=d+m*Math.sin(a);
     kit.tri(p(x-.21,g,z),p(x+.18,g,z+.13),p(x+.12,g+H*(.93+.13*Math.sin(n)),z-.21),['#42562e','#65773a','#798748'][n%3]);
    }
   }
   if(!shutters)for(let u=.33;u<W;u+=.48){
    if(Math.abs(u-E)>1.25)bush(u,4.15,1.04,.52);
   }
   for(const u of [.57,E-1.67,E+1.67,W-.54])bush(u,.58,.79,.48);
  }
  replaceDefault(cell,h,{id:'delaware-'+id,height:shutters?7.03:6.79,draw,blockedAt});
 });
}
