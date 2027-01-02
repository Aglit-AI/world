// Spruce east side. OSM contributors, March 2025 Street View and aerial.
// 826280377 has conflicting house numbers. Use geometry only. Side entries,
// heights, rear glazing, vegetation depths and grades are inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [[2225,2392],[2225,2393],[2232,2392],[2232,2389],[2258,2385],[2259,2387],[2266,2386],[2266,2385],[2279,2383],[2283,2408],[2263,2411],[2263,2406],[2235,2410],[2236,2415],[2229,2416],[2229,2418],[2216,2420],[2212,2393]],
 [[2223,2434],[2223,2431],[2231,2430],[2231,2433],[2244,2431],[2244,2428],[2251,2426],[2252,2430],[2264,2428],[2264,2425],[2272,2423],[2273,2426],[2280,2425],[2283,2442],[2272,2444],[2271,2438],[2267,2439],[2267,2442],[2262,2443],[2262,2445],[2251,2447],[2250,2442],[2246,2442],[2247,2445],[2241,2446],[2241,2449],[2231,2451],[2230,2445],[2226,2446],[2227,2450],[2219,2451],[2216,2436]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach((points,g)=>{
  const target=points.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0],near=([x,z],q)=>q.some(([u,v],k)=>{
    const [X,Z]=q[(k+1)%q.length],a=X-u,b=Z-v
    const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)))
    return Math.hypot(x-u-a*t,z-v-b*t)<1.55
   })
   if(target.every(p=>near(p,r))&&r.every(p=>near(p,target)))found.push({cell,h})
  }
  if(found.length!==1)return
  const [{cell,h}]=found
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  build(cell,h,g)
 })
}
function build(cell,h,g){
 const r=h.rim[0],edges=r.map(([x,z],i)=>{
  const [X,Z]=r[(i+1)%r.length],L=Math.hypot(X-x,Z-z)
  return {x,z,L,a:(X-x)/L,b:(Z-z)/L}
 }).filter(e=>e.L>.01)
 const front=edges.filter(e=>Math.abs(e.b)>.94&&e.L>5).sort((a,b)=>a.x-b.x)[0]
 if(!front)return
 const {L}=front,center=[front.x+front.a*L/2,front.z+front.b*L/2]
 const east=Math.abs(front.b),south=-front.a*Math.sign(front.b)
 const depth=(x,z)=>(x-center[0])*east+(z-center[1])*south
 const lateral=(x,z)=>(z-center[1])*east-(x-center[0])*south
 const entry=edges.filter(e=>Math.abs(e.a)>.9&&e.L>2.7&&lateral(e.x,e.z)<0).sort((a,b)=>depth(a.x+a.a*a.L/2,a.z+a.b*a.L/2)-depth(b.x+b.a*b.L/2,b.z+b.b*b.L/2))[0]
 if(!entry)return
 function blockedAt(x,z){
  return edges.some(e=>{
   const s=(x-e.x)*e.a+(z-e.z)*e.b
   return s>-.09&&s<e.L+.09&&Math.abs((z-e.z)*e.a-(x-e.x)*e.b)<.15&&(e!==entry||Math.abs(s-e.L/2)>.57)
  })
 }
 function draw(B,{box,tri,ground,glassSheet}){
  const base=B.base,top=B.eave,wall=g?'#976e58':'#965e42',trim=g?'#694635':'#55392c'
  const pt=(d,s,y)=>[center[0]+east*d-south*s,y,center[1]+south*d+east*s]
  const put=(d,s,y,w,l,t,c)=>box(...pt(d,s,y+l/2),w,l,t,Math.atan2(-south,east),c)
  const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(c,d,a,color,true)}
  const roof=s=>g?top-Math.min(2.4,Math.abs(s)*.63):top
  const ring=r.map(p=>[depth(...p),lateral(...p)])
  // Slice the concave roof along the ridge and every change in wall direction.
  const cuts=[...new Set([0,...ring.map(p=>p[1])])].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const lo=cuts[i-1],hi=cuts[i],m=(lo+hi)/2,spans=[]
   if(hi-lo<.00001)continue
   ring.forEach(([x,z],k)=>{
    const [X,Z]=ring[(k+1)%ring.length]
    if((z>m)!==(Z>m))spans.push(s=>x+(X-x)*(s-z)/(Z-z))
   })
   spans.sort((a,b)=>a(m)-b(m))
   for(let k=1;k<spans.length;k+=2){
    const p=(n,s)=>pt(spans[n](s),s,roof(s))
    for(const y of [base,base+3.47]){
     const F=(n,s,h)=>pt(spans[n](s),s,h)
     face(F(k-1,lo,y),F(k-1,hi,y),F(k,hi,y),F(k,lo,y),'#93745c')
     face(F(k-1,lo,y-.13),F(k-1,hi,y-.13),F(k,hi,y-.13),F(k,lo,y-.13),'#e4d7bf')
    }
    face(p(k-1,lo),p(k-1,hi),p(k,hi),p(k,lo),g?(m>0?'#865d4d':'#735143'):'#d6d3ca')
   }
  }
  for(const e of edges){
   const {x,z,L:w,a,b}=e,m=w/2
   const side=(s,y,l,t,c)=>box(x+a*s,y+l/2,z+b*s,t,l,.17,Math.atan2(-b,a),c)
   const low=Math.min(base,ground(x,z),ground(x+a*w,z+b*w))-.22
   const roofAt=s=>roof(lateral(x+a*s,z+b*s))
   const cap=g?top-2.4:top
   const bays=[]
   function bay(s,y,width,h,arch=false){
    const rise=arch?width*.34:0
    bays.push({l:s-width/2,r:s+width/2,y,head:y+h+rise,rise})
   }
   if(e===front){
    const pos=s=>m+s*Math.sign(b)
    if(g){
     bay(pos(L*.21),base+3.64,L*.32,1.48,true)
     bay(pos(-L*.31),base+4.24,.74,.76)
    }else for(let k=-2;k<=2;k++){
     bay(pos(L*k*.19),base+.86,k===-1?1.97:1.35,2.43)
     bay(pos(L*k*.19),top-2.17,.9,1.78)
    }
   }else if(e!==entry&&w>2.5){
    const n=Math.floor(w/2.5)
    for(let j=0;j<n;j++)for(const y of [1.05,3.98])bay(w*(j+.5)/n,base+y,1.18,1.46)
   }
   // Split both wall faces at every sill and head. Clip courses to the same gaps.
   function fill(y,h,emit){
    const active=bays.filter(o=>o.y<y+h&&o.head>y).sort((p,q)=>p.l-q.l)
    let start=0
    for(const o of active){
     if(o.l>start)emit((start+o.l)/2,o.l-start)
     start=Math.max(start,o.r)
    }
    if(w>start)emit((start+w)/2,w-start)
   }
   if(e===entry){
    for(const q of [-1,1])side(m+q*(m+.6)/2,low,cap-low,m-.6,wall)
    side(m,base+2.35,cap-base-2.35,1.2,wall)
    for(const q of [-1,1])side(m+q*.6,base,2.35,.09,trim)
    box(x+a*m-south*.32,base+1.15,z+b*m+east*.32,1.1,2.3,.08,Math.atan2(-b,a),'#432f25')
    const rise=Math.max(0,base-ground(x+a*m+south,z+b*m-east))
    for(let k=0;k<Math.ceil(rise/.17);k++)box(x+a*m+south*(.17+k*.29),base-.1-k*.17,z+b*m-east*(.17+k*.29),1.5,.2,.3,Math.atan2(-b,a),'#b3a18b')
   }else{
    const levels=[...new Set([low,cap,...bays.flatMap(o=>[o.y,o.head]),...(g?[]:[top-2.48])])].sort((a,b)=>a-b)
    for(let j=1;j<levels.length;j++){
     const y=levels[j-1],h=levels[j]-y
     fill(y,h,(s,t)=>side(s,y,h,t,!g&&y>=top-2.48?'#604337':wall))
    }
    const P=(s,y,d=0)=>[x+a*s-east*d,y,z+b*s-south*d]
    for(const {l,r,y,head,rise} of bays){
     const mid=(l+r)/2,W=r-l,H=head-y-rise
     glassSheet(P(l,y),P(r,y),head-y)
     const frame=(s,Y,h,t,c)=>box(x+a*s,Y+h/2,z+b*s,t,h,.21,Math.atan2(-b,a),c)
     for(const s of [l,r])frame(s,y,H,.072,trim)
     frame(mid,y-.03,.09,W+.15,trim)
     frame(mid,y+H-.035,.07,W+.08,trim)
     // March 2025 Street View: four lights and pale horizontal blinds
     // beneath the fanlight. Leave open space between the slats.
     if(rise){
      for(const f of [.25,.5,.75])frame(l+W*f,y,H+rise*Math.sqrt(1-(2*f-1)**2),.042,trim)
      for(let k=1;k<17;k++){
       const [X,Y,Z]=P(mid,y+H*k/17,-.19)
       box(X,Y,Z,W-.1,.047,.035,Math.atan2(-b,a),'#ddd9d0')
      }
     }else if(e!==front||W>1.5)frame(mid,y,H,.05,'#d3c6af')
     if(!rise && e!==front)frame(mid,y+H*.67,.045,W,'#d3c6af')
     if(rise){
      // Recessed fanlight. Curved reveals mask only the two outside corners.
      const arc=(i,d,extra=0)=>P(mid+(W/2+extra)*Math.cos(i*Math.PI/16),y+H+(rise+extra)*Math.sin(i*Math.PI/16),d)
      for(let i=0;i<16;i++){
       for(const d of [-.086,.086]){
        const A=arc(i,d),B=arc(i+1,d)
        face(A,B,[B[0],head,B[2]],[A[0],head,A[2]],wall)
        face(arc(i,d*1.3),arc(i+1,d*1.3),arc(i+1,d*1.3,.07),arc(i,d*1.3,.07),trim)
       }
       face(arc(i,-.086),arc(i+1,-.086),arc(i+1,.086),arc(i,.086),trim)
      }
     }
    }
    if(e===front){
     for(let k=0;k<(g?28:12);k++){
      const y=g?base+.18+k*.205:top-2.46+k*.2
      fill(y,.023,(s,t)=>put(-.097,(s-m)*Math.sign(b),y,.035,.023,t,trim))
     }
    }
   }
   if(g){
    const u=lateral(x,z),v=lateral(x+a*w,z+b*w),cross=u*v<0?[0,w*u/(u-v),w]:[0,w]
    const P=(s,y)=>[x+a*s,y,z+b*s]
    for(let k=1;k<cross.length;k++){
     const l=cross[k-1],t=cross[k]
     face(P(l,cap),P(t,cap),P(t,roofAt(t)),P(l,roofAt(l)),wall)
    }
   }else{
    side(m,top-.12,.14,w+.23,'#48362e')
   }
  }
  if(g){
   for(const q of [-1,1]){
    const y=top-roof(L/2)
    const A=pt(-.22,0,top),D=pt(-.22,q*L/2,top-y)
    face(A,D,[D[0],D[1]-.18,D[2]],[A[0],top-.18,A[2]],trim)
   }
   for(let k=0;k<28;k++)put(-.9,(k-13.5)*L/28,base-.2,.095,2.31,L/28-.015,k%2?'#816a52':'#94765b')
  }else{
   put(-.16,0,top-2.62,.42,.21,L+.28,trim)
   put(-.62,-L*.19,base+.81,1.05,.14,2.39,trim)
   put(-1.1,-L*.19,base+1.76,.055,.055,2.4,'#393832')
   for(let i=-6;i<=6;i++)put(-1.1,-L*.19+i*.19,base+.91,.038,.88,.038,'#393832')
  }
  const soil=(d,s)=>{const [x,,z]=pt(d,s,0);return ground(x,z)}
  const hue=['#546236','#7a8645','#414e2c','#81733d','#606c32']
  function crown(d,s,y,R,c){
   const v=(i,r,h)=>pt(d+r*Math.cos(i*Math.PI/4),s+r*Math.sin(i*Math.PI/4),y+h)
   for(let i=0;i<8;i++){
    const a=R*(1+.14*Math.cos(i*2.356+d)),b=R*(1+.14*Math.cos((i+1)*2.356+d))
    face(v(i,a,0),v(i+1,b,0),v(i+1,b*.72,R*.63),v(i,a*.72,R*.63),c)
    tri(v(i,a*.72,R*.63),v(i+1,b*.72,R*.63),v(0,0,R*.82),c,true)
    tri(v(i+1,b,0),v(i,a,0),v(0,0,-R*.69),c,true)
   }
  }
  for(let k=0;k<10;k++){
   const s=L*((k+.5)/10-.5),d=-3.83+.21*Math.sin(k)
   put(d,s,soil(d,s)-.23,.17,.39,L/10+.02,'#816853')
   for(let j=0;j<2;j++){
    const D=d+.63+j*1.1
    crown(D,s,soil(D,s)+.46+.14*j,.59+.19*Math.sin(k*7+j),hue[(k+j)%5])
   }
  }
  for(const q of [-1,1]){
   const s=q*L*.34,d=-2.56,y=soil(d,s),fir=g&&q<0
   put(d,s,y-.15,.22,fir?8:3.7,.21,g?'#564532':'#96877a')
   for(let k=0;k<6;k++){
    const x=Math.cos(k*2.4),z=Math.sin(k*2.4)
    if(fir){
     for(let j=0;j<5;j++){
      const a=k*2+j*1.257,r=1.09-k*.18
      crown(d+r*Math.cos(a),s+r*Math.sin(a),y+2.36+k*1.02+.28*Math.sin(a),.92-k*.07,j%2?'#304532':'#3b5239')
     }
    }
    else{
     const Y=y+2.16+k*.27
     const A=pt(d,s,Y-.6),C=pt(d+x,s+z,Y)
     tri(A,C,[A[0],A[1]+.16,A[2]],'#705441',true)
     crown(d+x,s+z,Y,1.3,g?'#495934':q>0?'#743840':'#879353')
    }
   }
  }
 }
 replaceDefault(cell,h,{id:g?'spruce826280377':'spruce826280369',height:g?8.42:6.34,draw,blockedAt})
}
