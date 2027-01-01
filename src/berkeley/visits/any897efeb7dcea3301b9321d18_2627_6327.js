// Regent Street west side. OSM ways, Google aerial and March 2025 Street View.
// Heights, return windows, porch depths and concealed planting inferred.
// Preserve the existing street trees outside the two front lawns.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915308,[[3722,2587],[3723,2604],[3686,2606],[3685,2589]]],
 [819915677,[[3720,2566],[3722,2582],[3696,2584],[3696,2575],[3680,2577],[3679,2569]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of sites){
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.86));
   if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const north=way===819915677;
  const edges=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%r.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const w=edges[0].l,d=edges[1].l,door=w*(north?.32:.39),half=north?1.36:1.88;
  function blockedAt(x,z){
   return edges.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,v=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(v)<.14;
    const m=Math.abs(u-door);
    return Math.abs(v)<.14&&m>.76||v<0&&v>-.84&&Math.abs(m-.76)<.1||
     Math.abs(v-1.35)<.18&&Math.abs(m-half+.19)<.17||
     north&&Math.abs(u-.65)<.5&&v>1.6&&v<5.1;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const wall=north?'#b9b6a9':'#a4b0bd',trim='#f3eedc',sash=north?'#655c50':'#49566a';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   edges.forEach((edge,k)=>{
    const {band:A}=face(edge),L=edge.l;
    function panel(a,c,lo){
     A((a+c)/2,(lo+t)/2,-.09,c-a,t-lo,.18,wall);
     for(let v=Math.max(y+.35,lo);v<t;v+=.205)A((a+c)/2,v,.004,c-a,.019,.022,north?'#a39f93':'#8996a5');
    }
    if(k)panel(0,L,y-.85);
    else{
     panel(0,door-.76,y-.85);panel(door+.76,L,y-.85);panel(door-.76,door+.76,y+2.83);
     for(const s of [-1,1]){
      A(door+s*.76,y+1.27,-.43,.12,3.12,.86,trim);
      A(door+s*.63,y+1.6,-.81,.23,2.4,.1,north?'#422d28':'#823e41');
     }
     A(door,y+2.8,-.4,1.52,.14,.88,trim);
     A(door-.48,y+1.58,-.37,.075,2.35,.89,north?'#4e362e':'#893f45');
    }
    A(L/2,t-.1,.06,L,.22,.28,trim);
    A(.06,(t+y)/2,.03,.14,t-y,.12,trim);
    function windowAt(u,v,width,depth=.06){
     A(u,v,depth,width+.2,1.72,.15,trim);
     A(u,v,depth+.09,width,1.54,.08,sash);
     A(u,v,depth+.14,width-.11,1.42,.035,'#506574');
     A(u,v+.12,depth+.17,width,.05,.05,trim);
     A(u,v-.87,depth+.08,width+.29,.09,.29,trim);
     if(width>1.2)A(u,v,depth+.18,.06,1.5,.05,trim);
    }
    if(!k){
     for(const q of (north?[.32,.455,.59,.725]:[.25,.42,.74]))windowAt(q*w,t-1.64,north?.81:1.02);
     A(.76*w,y+1.59,.19,2.45,2.99,.42,wall);
     windowAt(.76*w,y+1.84,1.9,.42);
     A(.76*w,y+3.13,.26,2.7,.18,.83,sash);
     if(!north)windowAt(.132*w,y+1.86,.86);
    }else{
     const n=Math.floor(L/3.1);
     for(let a=0;a<n;a++)for(const v of [y+1.85,t-1.67])windowAt((a+.5)*L/n,v,1.06);
    }
   });
   const roof=north?'#898981':'#697683',rise=north?1.64:2.08;
   // Follow the skewed north wall and the notch in the back wing.
   const corner=(k,u,v)=>p(u,t,v).map((q,j)=>j===1?q:q+r[k][j/2]-r[0][j/2]);
   const a=corner(0,-.34,.36),c=corner(1,.34,.36),e=corner(2,.34,-.36);
   const back=edges.at(-1),join=north?back.l-d:0;
   const f=corner(r.length-1,-.34,-.36);
   f[0]+=back.dx*join;f[2]+=back.dz*join;
   const ridge=(s)=>[(a[0]+c[0]+s*(e[0]+f[0]-a[0]-c[0]))/2,t+rise,
                     (a[2]+c[2]+s*(e[2]+f[2]-a[2]-c[2]))/2];
   const m=ridge(.45*w/d),n=ridge(1-.45*w/d);
   tri(a,m,c,roof);quad(c,m,n,e,roof);tri(e,n,f,roof);quad(f,n,m,a,roof);
   if(north)quad([f[0]+back.dx*.65,t,f[2]+back.dz*.65],corner(5,-.24,-.2),
     corner(4,.24,-.2),corner(3,.24,.42),'#b2afa5');
   else{
    B(w*.67,t+1.46,-d*.61,.58,1.76,.7,'#908379');
    B(w*.67,t+2.37,-d*.61,.74,.13,.86,trim);
    tri(p(w*.3,t+.47,-.82),p(w*.7,t+.47,-.82),p(w*.5,t+1.57,-.82),wall);
    for(const s of [-1,1])tri(p(w*.5+s*w*.22,t+.44,-.78),p(w*.5,t+1.64,-.78),m,roof);
   }
   const g=(u,v)=>{const [x,,z]=p(u,0,v);return ground(x,z)};
   const landing=Math.max(y+.37,g(door,2.48)+.32);
   B(door,landing-.18,.78,half*2,.36,1.56,sash);
   B(door,y+3.26,.77,half*2+.29,.23,1.85,trim);
   B(door,y+3.42,.77,half*2+.48,.11,1.99,sash);
   for(const s of [-1,1]){
    const u=door+s*(half-.19);
    B(u,(landing+y+3.2)/2,1.35,.19,y+3.2-landing,.19,trim);
    for(const v of [landing+.14,y+3.07])B(u,v,1.35,.33,.24,.33,trim);
    if(!north){
     B(u,landing+.49,.72,.1,.1,1.31,trim);
     for(let j=0;j<7;j++)B(u,landing+.23,.12+j*.18,.05,.48,.05,trim);
    }
   }
   for(let j=0;j<3;j++){
    const v=1.71+.31*j,base=g(door,v),h=(landing-base)*(3-j)/4;
    B(door,base+h/2-.06,v,1.83,h+.12,.32,'#a29c90');
   }
   for(let j=0;j<12;j++){
    const v=.25+j*.5;
    for(const [a,c] of [[0,door-1],[door+1,w]])B((a+c)/2,g((a+c)/2,v)-.033,v,c-a,.09,.51,'#738445');
    if(j>=5)B(door,g(door,v)-.025,v,2,.11,.51,'#b9b2a3');
    if(north)for(const u of [w+.51,w+1.96])B(u,g(u,v)-.03,v,.47,.1,.51,'#9d998d');
    if(north&&j>=3&&j<10||!north&&j<4){
     const u=north?.65:w-.79;
     for(let k=0;k<13;k++){
      const x=u+.41*Math.sin(2.4*k),z=v+.31*Math.cos(2.4*k),base=g(x,z);
      B(x,base+.39+.17*Math.sin(k+j),z,.34,.72+.21*Math.cos(k),.32,['#485d32','#687b42','#81914f'][k%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:north?6.85:6.72,draw,blockedAt});
 }
}
