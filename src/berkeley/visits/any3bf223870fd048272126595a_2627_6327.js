// Hearst Avenue. OSM contributors, Google aerial and March 2025 Street View.
// Rear fenestration, screened middle porch, planting and heights inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const homes=[
 [433096661,17.88,5.70,13.34,6.11,4.45,'#503d35','#47505b'],
 [433096662,2.72,5.60,-2.08,6.22,7.25,'#dad6bd','#505465'],
 [433096663,-4.66,6.11,-13.64,7.40,7.5,'#dcab99','#8e5144']
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const X=((180-122.26932)/360*16384-frame.ox)*frame.span;
 const Z=((1-Math.asinh(Math.tan(37.874*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span;
 homes.forEach(([id,e,s,w,t,height,paint,roof],n)=>{
  const found=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   r.forEach(([x,z],k)=>{
    if(Math.hypot(x-X-e,z-Z-s)>1.15)return;
    for(const dir of [1,-1]){
     const ring=r.map((_,m)=>r[(k+dir*m+r.length)%r.length]);
     if(Math.hypot(ring[1][0]-X-w,ring[1][1]-Z-t)<1.15)found.push({cell,h,ring});
    }
   });
  }
  if(found.length!==1)return;
  const {cell,h,ring}=found[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,u:(a-x)/L,v:(b-z)/L};
  });
  if(walls.some(f=>f.L<.1))return;
  const W=walls[0].L,c=W*(n===2?.29:.5);
  const blockedAt=(x,z)=>walls.some(({x:a,z:b,u,v,L},k)=>{
   const l=(x-a)*u+(z-b)*v,d=(x-a)*v-(z-b)*u;
   if(l<-.1||l>L+.1)return false;
   if(!k&&Math.abs(l-c)<.82)return Math.abs(d+1)<.12;
   return Math.abs(d)<.14||(!k&&Math.abs(l-c)<.98&&d>-1&&d<0);
  });
  function draw(b,kit){
   const {ground,tri}=kit,H=b.eave,cream='#f7ecd6',wood='#71503e';
   const faces=walls.map(({x,z,u,v})=>surface(x,z,u,v,kit));
   const {p,band:B}=faces[0];
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return ground(x,z)};
   const floor=grade(c,3.2)+1.04;
   // Facets share ridge endpoints in the front wall coordinate system.
   faces.forEach(({p:P,band:F},k)=>{
    const L=walls[k].L,m=L/2,low=b.base-1.5;
    function panel(a,l){
     F(a,(H+low)/2,0,l,H-low,.16,paint);
     F(a,(floor+low)/2,.06,l,floor-low,.17,'#998e80');
     for(let y=floor+.16;y<H;y+=n?.27:.2)F(a,y,.091,l,.026,.032,n?'#b99e89':'#372c2b');
    }
    if(k)panel(m,L);
    else{
     panel((c-.82)/2,c-.82);panel((W+c+.82)/2,W-c-.82);
     B(c,(H+floor+2.3)/2,0,1.65,H-floor-2.3,.16,paint);
     B(c,floor+1.15,-1,1.7,2.3,.14,wood);
     B(c,floor+1.55,-.91,.83,.93,.04,'#334557');
     for(const side of [-1,1])B(c+side*.87,floor+1.15,-.48,.12,2.31,1.18,cream);
    }
    const count=Math.max(1,Math.floor(L/2.65));
    for(let j=0;j<count;j++)for(let level=0;level<(n?2:1);level++){
     const a=L*(j+.5)/count,y=floor+1.52+level*3.08;
     if(L<1.8||(!k&&!level&&Math.abs(a-c)<1.6))continue;
     F(a,y,.115,1.52,1.64,.12,cream);
     for(const side of [-1,1])F(a+side*.34,y,.19,.61,1.42,.04,'#354659');
     F(a,y+.25,.22,1.42,.065,.04,cream);
     F(a,y-.83,.17,1.68,.1,.26,cream);
    }
    F(m,H,.12,L+.2,.22,.53,wood);
    // Split the long hip along a short ridge. Back extensions step down.
    const ridge=(x,z)=>p(n===1?.15:W/2,H+2.55,
      (x-ring[0][0])*walls[0].v-(z-ring[0][1])*walls[0].u < -8 ? -10 : -4);
    const A=P(0,H,0),D=P(L,H,0),U=ridge(A[0],A[2]),V=ridge(D[0],D[2]);
    const shade=walls[k].v>.55?['#596371','#656879','#a96756'][n]:
      walls[k].v<-.55?['#343b45','#3c4350','#723e35'][n]:roof;
    function facet(a,b,c){tri(a,b,c,shade);tri(c,b,a,shade)}
    facet(A,D,U);
    if(U[2]!==V[2])facet(U,D,V);
   });
   B(c,floor-.11,.28,1.78,.2,2.75,wood);
   B(W/2,floor-.13,.82,W,.22,1.67,wood);
   B(W/2,floor+2.58,.78,W+.46,.21,2.14,roof);
   for(const a of [.16,W-.16,c-.98,c+.98]) {
    B(a,floor+1.24,1.52,.15,2.52,.15,cream);
    B(a,floor+2.36,1.52,.29,.22,.29,cream);
   }
   if(n!==1){
    const y=n?H:floor+2.67,a=n?W*.35:W/2,d=n?.32:1.88;
    tri(p(a-1.97,y,d),p(a,y+1.26,d),p(a+1.97,y,d),cream);
    tri(p(a+1.97,y,d),p(a,y+1.26,d),p(a-1.97,y,d),cream);
    for(const side of [-1,1])for(let k=0;k<16;k++)
     B(a+side*(k+.5)*.13,y+1.32-k*.082,d-1,.15,.14,2.26,roof);
   }
   for(let k=0;k<7;k++){
    const d=1.75+k*.29,y=floor-k*.15;
    B(c,y-.65,d,1.78,1.3,.3,'#a1937e');
    for(const side of [-1,1]){
     B(c+side*.9,y+.4,d,.075,.86,.075,wood);
     B(c+side*.9,y+.86,d,.11,.1,.32,wood);
    }
   }
   for(let k=0;k<7;k++)B(c,grade(c,3.8+k*.5),3.8+k*.5,1.8,.06,.51,'#b3a592');
   function bush(a,y,d,r,col){
    const top=p(a,y+r,d),bottom=p(a,y-r*.73,d);
    const point=k=>p(a+r*Math.cos(k*Math.PI/4),y,d+r*Math.sin(k*Math.PI/4));
    for(let k=0;k<8;k++){
     tri(point(k+1),point(k),top,col);
     tri(point(k),point(k+1),bottom,col);
    }
   }
   const a=n===1?W+.5:W-1,d=4.6,g=grade(a,d);
   B(a,g+.21,d,3.2,.44,2.4,'#82725b');
   for(let k=0;k<13;k++)bush(a+1.24*Math.sin(k*2.4),g+.64,d+.8*Math.cos(k*1.6),.41+k%3*.13,['#596832','#777e46','#485b2e'][k%3]);
   function limb(x,y,z,u,v,w,r,t){
    const end=(i,X,Y,Z,R)=>p(X+R*Math.cos(i*1.0472),Y,Z+R*Math.sin(i*1.0472));
    for(let i=0;i<6;i++){
     const A=end(i,x,y,z,r),C=end(i+1,x,y,z,r),D=end(i,u,v,w,t),E=end(i+1,u,v,w,t);
     tri(A,D,C,'#614936');tri(C,D,E,'#614936');
    }
   }
   limb(a,g,d,a,g+.83,d,.39,.18);
   limb(a,g+.83,d,a,g+6.8,d,.18,.039);
   for(let k=0;k<23;k++){
    const r=2.45-.073*k,x=r*Math.cos(k*2.4),z=r*Math.sin(k*2.4),y=g+3.12+k*.17;
    limb(a,y-1.2,d,a+x*.61,y-.49,d+z*.61,.09,.056);
    for(let j=-1;j<=1;j++){
     const u=a+x-z*.27*j,w=d+z+x*.27*j,v=y+.34*Math.sin(k+j);
     limb(a+x*.61,y-.49,d+z*.61,u,v,w,.056,.015);
     for(let l=0;l<6;l++){
      const h=l*2.4+k;
      bush(u+.51*Math.sin(h),v+.16*l-.39,w+.51*Math.cos(h),.32+.12*Math.cos(k*l),['#354c30','#677839','#526a41','#81904d'][(k+l)%4]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'hearst-'+id,height,draw,blockedAt});
 });
}
