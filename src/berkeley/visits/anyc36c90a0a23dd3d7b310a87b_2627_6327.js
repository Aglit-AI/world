// East Telegraph. OSM contributors, aerial and March 2025 street imagery.
// Heights, recess depths, south bay spacing, service elevations and planting inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const rows=[
 [[3606,2145],[3612,2178],[3667,2169],[3662,2136]],
 [[3612,2178],[3615,2198],[3660,2191],[3657,2171]],
 [[3615,2198],[3619,2222],[3645,2218],[3641,2194]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 rows.forEach((pins,n)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||![4,5].includes(h.rim[0].length))continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.93));
   if(!r.every(Boolean)||new Set(r).size!==4)continue;
   const [a,b]=r.slice(1,3);
   if(h.rim[0].some(q=>!r.includes(q)&&Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))>Math.hypot(b[0]-a[0],b[1]-a[1])*.52))continue;
   hits.push({h,cell,r});
  }
  if(hits.length!==1)return;
  const {h,cell,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor authored protected'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,height=[5.35,5.85,5.94][n];
  const cuts=[ [0,.69,1],[0,1],[0,.49,1] ][n];
  const entries=[[.56,.845],[.54],[.105,.89]][n].map(t=>W*t);
  const pots=n?[]:[entries[1]-1.26,entries[1]+1.26];
  // March leaf-off trees. Distances from the facade and crown spread inferred.
  const tree=W*[.44,.29,.32][n],setback=2.44;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(z-b)*dx-(x-a)*dz;
    if(k)return u>=-.08&&u<=l+.08&&Math.abs(d)<.14;
    if(Math.hypot(u-tree,d-setback)<.22)return true;
    if(pots.some(v=>Math.abs(u-v)<.34&&Math.abs(d-.38)<.34))return true;
    const off=Math.min(...entries.map(v=>Math.abs(u-v)));
    return u>=0&&u<=l&&Math.abs(d)<.15&&off>.85||d>-.92&&d<.05&&Math.abs(off-.85)<.09;
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,t=b.eave,y=b.base;
   const face=({x,z,dx,dz})=>{
    // The front edge runs south. Positive surface depth points into the shop.
    const s=surface(x,z,dx,dz,kit);
    return {p:(u,h,d)=>s.p(u,h,-d),band:(u,h,d,...args)=>s.band(u,h,-d,...args)};
   };
   const {band:B,p}=face(edges[0]),ink='#292d2e',wall=['#eee9dc','#e5c7a5','#c96e5b'][n];
   const floor=u=>{const [x,,z]=p(u,0,.1);return ground(x,z)};
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const root=grade(tree,setback);
   function limb(a,b,r0,r1){
    const ring=([u,h,d],radius,k)=>p(u+radius*Math.cos(k*1.0472),root+h,d+radius*Math.sin(k*1.0472));
    for(let k=0;k<6;k++){
     const A=ring(a,r0,k),C=ring(b,r1,k+1),color=['#655349','#786252','#927969'][k%3];
     tri(A,ring(b,r1,k),C,color);tri(A,C,ring(a,r0,k+1),color);
    }
   }
   const fork=[tree+.08,1.65,setback];
   limb([tree,-.18,setback],fork,.205,.146);
   for(let i=0;i<6;i++){
    const angle=i*2.4+n,dx=Math.cos(angle),dz=Math.sin(angle);
    const node=(r,h)=>[tree+dx*r,h,setback+dz*r*.69];
    limb(node(.41,-.025),node(.04,.34),.047,.097);
    const mid=node(.52,2.75+i*.11),tip=node(1.2+i*.13,4.65+i*.32);
    limb(fork,mid,.103,.073);limb(mid,tip,.074,.036);
    for(let j=-1;j<=1;j++){
     const end=[tip[0]+dx*.72+j*.63,tip[1]+1.1+.48*Math.cos(i+j),tip[2]+dz*.44+j*.35];
     limb(tip,end,.037,.014);
     for(const side of [-1,1])limb(end,[end[0]+side*.31,end[1]+.58,end[2]+dz*.24],.015,.004);
    }
   }
   // Gravel service court behind the south bays. Keep the access strip clear.
   if(n===2){
    const back=edges[1].l;
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){
     const u=.35+i*(W-.7)/8,d=-back-.34-j*1.27;
     const point=(x,z)=>p(x,grade(x,z)+.035,z),v=u+(W-.7)/8;
     const A=point(u,d),C=point(v,d-1.27),tone=(i+j)%3?'#b59d84':'#b8a289';
     tri(A,point(v,d),C,tone);tri(A,C,point(u,d-1.27),tone);
    }
    for(let k=0;k<31;k++){
     const u=k<15?.52:.5+(k-15)*.34,d=-back-(k<15?.6+k*.49:.53),h=grade(u,d);
     for(let j=0;j<7;j++){
      const a=j*2.4+k,x=u+.27*Math.cos(a),z=d+.29*Math.sin(a);
      tri(p(u-.12,h-.03,d),p(x,h+.26+.24*Math.sin(a)**2,z),p(u+.13,h,d+.08),j%2?'#688044':'#455d32');
     }
    }
   }
   if(n===1){
    // Abstract painted border at the left jamb. The small lettering is unreadable.
    const h=floor(.1);
    for(let j=0;j<26;j++)B(.105,h+.055+j*.105,.048,.19,.108,.04,['#853c30','#eac58b','#383444','#b98249'][j%4]);
   }
   const corners=r.map(([x,z])=>[x,t-.32,z]);
   for(const k of [1,2])tri(corners[0],corners[k],corners[k+1],['#edece4','#bdbab2','#565d63'][n]);
   const ceiling=r.map(([x,z])=>[x,t-.49,z]);
   const slab=r.map(([x,z])=>[x,ground(x,z)+.018,z]);
   for(const k of [1,2]){
    tri(ceiling[0],ceiling[k+1],ceiling[k],'#e7ded0');
    tri(slab[0],slab[k],slab[k+1],'#988674');
   }
   edges.forEach((edge,k)=>{
    const {band:F}=face(edge),l=edge.l;
    if(k)F(l/2,(t+y-1)/2,.09,l,t-y+1,.18,'#b8a997');
    F(l/2,t,.09,l+.04,.12,.26,'#e1d7c5');
   });
   if(!n)for(const [u,d] of [[3,4],[10,4],[10,14],[10,20]]){
    B(u,t-.24,-d,5.5,.12,6.6,'#979da3');
    for(let a=-2;a<=2;a++)for(let c=-1;c<=1;c++)B(u+a*1.08,t-.14,-d+c*2.16,1.04,.08,2.1,'#263550');
   }
   for(const d of [5,8]){
    B(W*.44,t-.05,-d,1.3,.55,1.5,'#a19c90');
    B(W*.44,t+.24,-d,.93,.05,1.12,ink);
   }
   entries.forEach((u,k)=>{
    const a=W*cuts[k],c=W*cuts[k+1],m=(a+c)/2,f=floor(u),top=f+2.78;
    const frame=!n&&!k?'#477253':ink;
    B(m,(top+t)/2,-.1,c-a,t-top,.22,wall);
    for(const v of [a+.1,c-.1])B(v,(top+f-.35)/2,-.1,.2,3.13,.26,wall);
    for(const [l,r] of [[a+.2,u-.85],[u+.85,c-.2]]){
     if(r<=l)continue;
     const w=r-l,v=(r+l)/2,N=Math.ceil(w/1.56);
     B(v,f+.08,-.12,w,.98,.22,frame);
     glassSheet(p(l,f+.57,-.13),p(r,f+.57,-.13),top-f-.57);
     for(let j=0;j<=N;j++)B(l+j*w/N,f+1.67,-.08,.065,2.22,.12,frame);
     for(const h of [.57,2.16,2.73])B(v,f+h,-.06,w,.075,.13,frame);
     if(n===1)for(let j=0;j<N;j++){
      const x=l+w*(j+.5)/N;
      B(x,f+1.19,-.12,.75,.94,.02,'#f4e4bc');
      B(x,f+1.45,-.1,.68,.17,.02,'#99372d');
     }
    }
    for(const s of [-1,1]){
     B(u+s*.85,f+1.36,-.44,.11,2.84,.92,frame);
     B(u+s*.79,f+1.16,-.89,.09,2.32,.12,n===2?'#976035':frame);
    }
    B(u,f+2.55,-.46,1.7,.46,.92,frame);
    B(u,f-.055,-.45,1.7,.09,.92,'#999185');
    if(!n&&k){
     for(let j=0;j<8;j++)B(m,t-.82-j*.089,.06+j*.088,c-a,.1,.12,'#9f4031');
     B(m,t-1.99,.42,c-a,1.02,.68,'#e3dfd6');
     B(m,top+.2,.38,c-a,.36,.75,ink);
    }else if(!n){
     for(let j=0;j<3;j++)B(m,top+.22+j*.15,.15,c-a,.063,.36,frame);
    }else if(n===1)for(let v=top+.16;v<t;v+=.23)B(m,v,.018,c-a,.015,.02,'#bb987e');
    else for(let j=0;j<10;j++)B(a+.24+j*(c-a-.48)/9,f+2.46,-.024,.045,.53,.1,ink);
   });
   // Raised storefront lettering from the March panorama. Stroke coordinates
   // are in the facade plane, running north to south as seen from the road.
   if(n!==2){
    const glyph={Z:'00400444',E:'40000444 0242',B:'040030413202 32433404',
     R:'040030413202 2244',A:'04103044 1333',L:'000444',
     '&':'4431221101202434040312',H:'0004 0242 4044',W:'0014223440',
     I:'0040 2024 0444',N:'04004440',C:'401001130444',U:'000314344340',
     Q:'341403011030414334 2244'};
    const word=n?'L&L HAWAIIAN BARBECUE':'ZEBRA',step=n?W*.038:W*.049;
    const center=n?W*.55:W*.845,cy=n?t-1.92:t-1.99,depth=n?.065:.79;
    const point=(i,x,y)=>p(center+(i-(word.length-1)/2+(x-2)*.18)*step,cy+(2-y)*(n?.13:.16),depth);
    [...word].forEach((letter,i)=>{
     if(!glyph[letter])return;
     for(const line of glyph[letter].split(' '))for(let j=2;j<line.length;j+=2){
      const [x,y,a,c]=line.slice(j-2,j+2).split('').map(Number);
      const scale=(n?.49:.41)/Math.hypot(a-x,c-y),dx=(c-y)*scale,dy=(x-a)*scale;
      const A=point(i,x+dx,y+dy),D=point(i,x-dx,y-dy),C=point(i,a-dx,c-dy),T=point(i,a+dx,c+dy);
      const paint=n?'#bf2630':ink;
      tri(A,D,C,paint);tri(A,C,T,paint);
     }
    });
   }
   for(const u of pots){
    const f=floor(u);
    B(u,f+.48,.38,.61,.96,.6,'#837565');
    for(let k=0;k<15;k++){
     const q=k*2.4,d=.38+.34*Math.sin(q),v=u+.34*Math.cos(q);
     tri(p(u-.09,f+.94,.38),p(v,f+1.3+.14*(k%4),d),p(u+.09,f+.94,.44),k%2?'#84943d':'#49672c');
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-'+(43047368+n),height,draw,blockedAt});
 });
}
