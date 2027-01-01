import {replaceDefault} from '../outline.js'
// EFTO-4330. Delaware between Fifth and Sixth, excluding corner lots.
// Google aerial 37.870543,-122.29908; Street View Be_rc5kxfxABYvP_qqQHVg
// (Sep 2021, 192 and 211 degrees), TvwAYODiKIHBLK0PxR3MtA (Mar 2025, 59 and 89).
// Overture z14 ring edges in tile units. Height, hidden bays, grade-level
// passage positions and planting depths estimated. Geometry helpers adapted
// from the adjacent q4223 visit, with separate measured profiles and yards.
const fronts=[
 ['b5de2579-ceb7-40c4-8700-813e233e0209',6,142,1004,163,999,1,'#a7a99c','#735850','shop'],
 ['141d3d64-92b0-4ac1-a2ba-27c1e9992466',16,107,1019,123,1015,1,'#a9b5c0','#62584e','bay'],
 ['5a6430e5-2673-4747-b685-c00ae79a0c23',6,102,1079,122,1074,-1,'#bdab8c','#665746','palm'],
 ['dcf7c1ab-9013-429b-bc76-292907a0d706',6,125,1076,142,1072,-1,'#85929e','#514b48','parapet'],
 ['44d7f6aa-a1af-40b4-92c0-aa737a71170e',10,144,1069,165,1063,-1,'#8699a9','#645955','hip'],
 ['aec4972e-dd8f-4029-a28a-8f50e0728c91',4,167,1055,178,1053,-1,'#a0afc1','#635c56','blue'],
 ['82605273-25f4-437e-a770-5d2f3db64f23',4,183,1055,197,1051,-1,'#994f50','#594c46','red']
]
const unavailable = h => h.authored || h.protected || h.locked || h.hold || h.held ||
 h.name || h.detailTier < 3 || h.coverageTier < 3 || h.owner || h.claimed ||
 h.reserved || h.handmade || h.edited || h.model || h.reviewedShell || h.part ||
 h.hidden || h.tiered || h.plan || h.draw || h.styleInfo?.spec || h.entryId || h.campusArt

export function apply(data,frame,key,i,j) {
 if(i!==2626 || j!==6327) return
 const cells=[...data.cells.values()], u=frame.span/4096
 const X=t=>(i-frame.ox)*frame.span+t*u, Z=t=>(j-frame.oz)*frame.span+t*u
 for(const [id,count,a,b,d,e,side,wall,roof,profile] of fronts) {
  if(cells.some(cell=>cell.sites?.some(site=>site.id===id))) continue
  const matches=[]
  for(const cell of cells) for(const h of cell.houses) {
   if(h.rim?.length!==1 || h.rim[0].length!==count) continue
   const r=h.rim[0], at=([x,z],p,q)=>Math.hypot(x-X(p),z-Z(q))<.001
   if(r.some((p,k)=>at(p,a,b) && [r[(k+1)%count],r[(k+count-1)%count]].some(q=>at(q,d,e))))
    matches.push([cell,h])
  }
  if(matches.length!==1) continue
  const [[cell,h]]=matches
  if((h.id?.startsWith?.("overture-")&&h.id!=="overture-"+id)||unavailable(h) || !(h.height>2)) continue
  const x=X((a+d)/2),z=Z((b+e)/2), angle=Math.atan2(b-e,d-a)
  const c=Math.cos(angle),s=Math.sin(angle),w=Math.hypot(d-a,e-b)*u
  if(h.detailTier!=null&&h.detailTier!==4 || h.coverageTier!=null&&h.coverageTier!==4 ||
     h.lift||h.planOnly||h.profile||h.surveyHeight||h.colonnade||h.mappedPost||
     h.mappedCanopy||h.reconstruction||h.interior||h.doors?.length||h.entry) continue
  const bay=profile==='bay',shop=profile==='shop',palm=profile==='palm'
  const parapet=profile==='parapet',hip=palm||profile==='hip'
  const red=profile==='red',blue=profile==='blue',cottage=red||blue
  const stories=cottage||shop?1:2
  const rise=cottage?1.74:hip?1.95:bay?1.65:0
  const height=(shop?4.12:cottage?3.34:bay?7.4:6.35)+rise
  const ring=h.rim[0],edges=ring.map(([ax,az],k)=>{
   const [bx,bz]=ring[(k+1)%ring.length],len=Math.hypot(bx-ax,bz-az)
   return {x:(ax+bx)/2,z:(az+bz)/2,len,yaw:Math.atan2(az-bz,bx-ax)}
  })
  if(edges.some(p=>!(p.len>.01))) continue
  const front=edges.find(p=>Math.hypot(p.x-x,p.z-z)<.001)
  if(!front) continue
  const entry=w*(red?.314:blue?-.312:shop?.24:parapet?.32:bay?-.25:0), half=.66
  const dx=x+c*entry,dz=z-s*entry
  const depth=shop?3.2:bay?3.45:cottage?1.65:palm?5.3:4.35
  const gate=1.04, limit=w/2-.13
  const runs=[[-limit,entry-gate],[entry+gate,limit]].filter(([l,r])=>r-l>.36)
  const fence=hip||bay||parapet
  // [lateral position, outward distance, height, habit]
  const plants=shop?[[.37,2.65,1.1],[-.37,2.6,1.1]]:
   bay?[[-.41,2.3,2.8],[.34,2.72,1.08]]:
   palm?[[-.35,3.8,5.65,'fan'],[-.2,3.4,4.9,'fan'],[.33,3.8,4.6,'fan'],[.21,3,1.7]]:
   parapet?[[-.28,3.2,3.9,'fan'],[-.1,3.65,3.5,'fan'],[.04,2.5,1.34]]:
   hip?[[-.32,3.27,2.75],[.24,3.1,3.04],[.37,2.3,1.26]]:
   red?[[-.31,1.04,1.9],[-.115,1,.86]]:[]
  const yardHit=(px,pz)=>{
   const t=(px-x)*c-(pz-z)*s,v=side*((px-x)*s+(pz-z)*c)
   return fence&&Math.abs(v-depth)<.12&&runs.some(([l,r])=>t>=l&&t<=r)||
    (shop||bay)&&Math.abs(Math.abs(t)-(w/2-.13))<.1&&Math.abs(v-2.18)<.1||
    plants.some(([q,d,h])=>Math.hypot(t-q*w,v-d)<(h>2?.2:.27))
  }
  const blockedAt=(px,pz)=>yardHit(px,pz)||edges.some(p=>{
   const u=px-p.x,v=pz-p.z,C=Math.cos(p.yaw),S=Math.sin(p.yaw)
   if(p===front&&Math.abs(c*u-s*v-entry)<half) return false
   return Math.abs(u*C-v*S)<=p.len/2+.08&&Math.abs(u*S+v*C)<.14
  })
  function draw(b,{box,tri,ground}){
   const base=b.base
   const soil=(t,v)=>{
    const X=x+c*t+s*side*v,Z=z-s*t+c*side*v
    return [X,ground(X,Z),Z]
   }
   const post=(t,v,y,W,L,D,col)=>{
    const [X,Y,Z]=soil(t,v)
    box(X,Y+y,Z,W,L,D,angle,col)
   }
   function patch(l,r,a,b,col){
    const p=(t,v)=>{const q=soil(t,v);q[1]+=.035;return q}
    const A=p(l,a),B=p(r,a),C=p(r,b),D=p(l,b)
    tri(A,B,C,col,true);tri(A,C,D,col,true)
   }
   patch(entry-gate,entry+gate,0,depth+.08,side>0?'#a69079':'#bbb3a7')
   for(const [l,r] of runs){
    patch(l,r,.07,depth,shop||blue?'#aca49a':palm?'#748452':'#765841')
    if(!fence)continue
    const n=Math.ceil((r-l)/.145),step=(r-l)/n
    for(let i=0;i<n;i++)post(l+(i+.5)*step,depth,.42,.075,.84,.055,'#e7e1ce')
    for(const y of [.19,.67])post((l+r)/2,depth-.04,y,r-l,.07,.06,'#d7d2bf')
    for(const t of [l+.04,r-.04])post(t,depth,.47,.11,.94,.11,'#f5efda')
   }
   function plant(t,v,h,green,seed){
    const [X,Y,Z]=soil(t,v)
    const point=(a,b,d)=>[X+a*h,Y+b*h,Z+d*h]
    const bark=h>2?'#645144':'#69573b'
    function limb(A,B,r,R){
     const edge=([x,y,z],i,k)=>[x+k*Math.cos(i*1.571),y,z+k*Math.sin(i*1.571)]
     for(let i=0;i<4;i++){
      const a=edge(A,i,r),b=edge(A,(i+1)%4,r),d=edge(B,i,R)
      tri(a,b,d,bark,true);tri(b,edge(B,(i+1)%4,R),d,bark,true)
     }
    }
    const root=point(0,0,0),flare=point(0,.065,0),fork=point(.015,.33,0)
    limb(root,flare,h*.044,h*.024);limb(flare,fork,h*.024,h*.016)
    for(let i=0;i<(h<1?4:9);i++){
     const a=i*2.4+seed,u=Math.cos(a),v=Math.sin(a),k=.47+i*.032
     const mid=point(.15*u,k,.15*v)
     limb(fork,mid,h*.011,h*.005)
     for(let j=-1;j<=1;j++){
      const C=Math.cos(a+j*.56),S=Math.sin(a+j*.56),r=.31-.012*i
      const end=point(C*r,k+.16+.04*j,S*r)
      limb(mid,end,h*.005,h*.001)
      if(!green){
       limb(end,point(C*r+.06*u,k+.27+.04*j,S*r+.05*v),h*.0015,h*.0004)
       continue
      }
      for(let m=0;m<(h<1?3:6);m++){
       const f=m*2.4+i,g=Math.cos(f),d=Math.sin(f),size=h*(.105+.025*(m%3))
       const tip=[end[0]+g*size,end[1]+size*(m%3-.45),end[2]+d*size]
       const col=['#445831','#677c40','#536835','#859357'][m%4]
       for(const sign of [-1,1])tri(end,tip,[tip[0]-size*(g*.36+sign*d*.39),tip[1]-.064*h,tip[2]-size*(d*.36-sign*g*.39)],col,true)
      }
     }
    }
   }
   for(const [q,d,h,type] of plants){
    if(type==='fan'){
     const [X,Y,Z]=soil(q*w,d)
     for(let i=0;i<9;i++)post(q*w,d,h*(i+.5)/10,.29-i*.012,h*.102,.29-i*.012,'#75563f')
     for(let i=0;i<33;i++){
      const a=i*2.4,u=Math.cos(a),v=Math.sin(a),r=h*(.21+.024*(i%5))
      const tip=[X+u*r,Y+h*(.8+.056*(i%6)),Z+v*r],root=[X,Y+h*.87,Z]
      const mid=[X+u*r*.58,Y+h*(.99+.017*(i%5)),Z+v*r*.58]
      for(const k of [-.19,.19]){
       const P=[mid[0]+v*k,mid[1]-.09,mid[2]-u*k],col=['#667441','#465c35','#79814c'][i%3]
       tri(root,P,mid,col,true);tri(mid,P,tip,col,true)
      }
     }
    }else{
     if(shop)post(q*w,d,.25,.69,.5,.69,'#90694f')
     plant(q*w,d,h,true,q*10)
    }
   }
   if(fence)for(const [l,r] of runs)for(let t=l+.36;t<r-.22;t+=.78)plant(t,depth-.55,.74+.11*Math.cos(t*4),true,t)
   const H=(Number.isFinite(b.eave)?b.eave-base:height)-rise,trim='#eee9db',glass=shop?'#354345':'#435666'
   const part=(t,y,v,W,L,D,color)=>box(x+c*t+s*side*v,base+y,z-s*t+c*side*v,W,L,D,angle,color)
   const local=b.rim[0].map(([px,pz])=>[(px-x)*c-(pz-z)*s,(px-x)*s+(pz-z)*c])
   const cap=t=>rise*Math.max(0,1-2*Math.abs(t)/w)
   const pt=([t,v],up)=>[x+c*t+s*v,base+H+up,z-s*t+c*v]
   const cuts=[...new Set([...local.map(p=>p[0]),-w/2,0,w/2])].sort((a,b)=>a-b)
   const spans=local.map((p,k)=>[p,local[(k+1)%local.length]])
   const back=Math.min(...local.map(q=>q[1]*side))
   // Clip the four hip planes against each slab of the exact footprint.
   const planes=[([t])=>rise*(1+t*2/w),([t])=>rise*(1-t*2/w),
    ([,v])=>-side*v*.58,([,v])=>(side*v-back)*.58]
   function hipPanel(poly){
    for(const plane of planes){
     let out=poly
     for(const limit of [...planes,()=>rise]){
      if(plane===limit)continue
      const cut=[]
      for(let n=0;n<out.length;n++){
       const A=out[n],B=out[(n+1)%out.length],u=plane(A)-limit(A),v=plane(B)-limit(B)
       if(u<=0)cut.push(A)
       if((u>0)!==(v>0))cut.push(A.map((a,i)=>a+(B[i]-a)*u/(u-v)))
      }
      out=cut
     }
     for(let n=2;n<out.length;n++)tri(...[out[0],out[n-1],out[n]].map(q=>pt(q,plane(q))),roof,true)
    }
   }
   // Clip each roof plane to the measured outline, including rear setbacks.
   for(let k=1;k<cuts.length;k++){
    const l=cuts[k-1],r=cuts[k],m=(l+r)/2
    if(r-l<1e-7) continue
    const crossings=spans.filter(([[a],[b]])=>(a<m)!==(b<m))
     .map(([[a,u],[b,v]])=>t=>u+(v-u)*(t-a)/(b-a)).sort((a,b)=>a(m)-b(m))
    for(let j=1;j<crossings.length;j+=2){
     const lo=crossings[j-1],hi=crossings[j]
     if(hip){hipPanel([[l,lo(l)],[l,hi(l)],[r,hi(r)],[r,lo(r)]]);continue}
     const A=pt([l,lo(l)],cap(l)),B=pt([l,hi(l)],cap(l))
     const C=pt([r,hi(r)],cap(r)),D=pt([r,lo(r)],cap(r))
     if(hi(l)-lo(l)>1e-7) tri(A,B,C,roof,true)
     if(hi(r)-lo(r)>1e-7) tri(A,C,D,roof,true)
    }
   }
   for(const [k,p] of edges.entries()){
    if(p!==front){
     box(p.x,base+H/2,p.z,p.len+.02,H,.14,p.yaw,wall)
     box(p.x,base+H-.12,p.z,p.len+.07,.18,.24,p.yaw,trim)
    }
    if(hip){
     // Close short vertical returns where the measured wall steps in.
     const [A,B]=spans[k], cuts=[0,1], slopes=[...planes,()=>rise]
     for(const f of slopes)for(const g of slopes){
      const u=f(A)-g(A),v=f(B)-g(B)
      if(u*v<0)cuts.push(u/(u-v))
     }
     let prev
     for(const t of [...new Set(cuts)].sort((a,b)=>a-b)){
      const P=A.map((a,i)=>a+t*(B[i]-a)),h=Math.min(...slopes.map(f=>f(P)))
      if(prev){
       const [Q,j]=prev
       if(h>0)tri(pt(Q,0),pt(P,h),pt(P,0),wall,true)
       if(j>0)tri(pt(Q,0),pt(Q,j),pt(P,h),wall,true)
      }
      prev=[P,h]
     }
     continue
    }
    const [[a,u],[d,v]]=spans[k]
    const split=[0,1]
    if(Math.abs(d-a)>1e-7) for(const q of [-w/2,0,w/2]){
     const f=(q-a)/(d-a)
     if(f>0&&f<1)split.push(f)
    }
    split.sort((a,b)=>a-b)
    const at=f=>[a+(d-a)*f,u+(v-u)*f]
    for(let j=1;j<split.length;j++){
     const A=at(split[j-1]),B=at(split[j]),ha=cap(A[0]),hb=cap(B[0])
     if(ha>1e-6)tri(pt(A,0),pt(A,ha),pt(B,0),wall)
     if(hb>1e-6)tri(pt(B,0),pt(A,ha),pt(B,hb),wall)
    }
   }
   const gap=2.38
   function panel(l,r,low,high){
    if(r-l>.005&&high-low>.005) part((l+r)/2,(low+high)/2,0,r-l,high-low,.16,wall)
   }
   const panes=shop?[-.39,-.2,-.01,.41]:cottage?(red?[-.302,-.033]:[.026,.31]):
    parapet?[-.31,.008]:bay?[.055,.31]:[-.37,-.205,.205,.37]
   for(let f=0;f<stories;f++){
    const low=f*H/stories,high=(f+1)*H/stories
    const openings=panes.map(t=>({t:t*w,r:Math.min(w*(shop?.076:cottage?.088:.064),.75)}))
    if(f===0) openings.push({t:entry,r:half,door:true})
    else openings.push({t:entry,r:.53})
    let left=-w/2
    for(const {t,r,door} of openings.sort((a,b)=>a.t-b.t)){
     if(t-r<left||t+r>w/2) continue
     panel(left,t-r,low,high)
     left=t+r
     if(door){panel(t-r,t+r,gap,high);continue}
     const sill=low+(shop?.52:.78),head=Math.min(high-.35,sill+(shop?2.82:1.85))
     panel(t-r,t+r,low,sill);panel(t-r,t+r,head,high)
     const mid=(sill+head)/2, depth=bay&&f===1?.4:.035
     const frame=shop||cottage?'#343b41':trim
     part(t,mid,depth,2*r,head-sill,.055,glass)
     for(const q of [-1,1]){
      part(t+q*r,mid,depth/2,.09,head-sill+.12,depth+.15,frame)
      part(t,q<0?sill:head,depth/2,2*r+.18,.11,depth+.22,frame)
     }
     part(t,mid,depth+.05,.04,head-sill,.045,frame)
     part(t,mid+.12,depth+.05,r*2,.055,.045,frame)
    }
    panel(left,w/2,low,high)
   }
   // Recessed open passage. No decorative door slab across the route.
   for(const sign of [-1,1])part(entry+sign*(half+.065),gap/2,-.25,.13,gap,.69,trim)
   part(entry,gap+.09,-.14,half*2+.32,.18,1.06,trim)
   part(0,H-.09,0,w+.24,.18,.34,trim)
   for(let y=.21;y<H-.16;y+=.19) {
    if(shop)break
    // Thin boards on side walls, leaving front openings clear.
    for(const edge of edges)if(edge!==front&&edge.len>3)
     box(edge.x,base+y,edge.z,edge.len,.014,.157,edge.yaw,'#737269')
   }
   if(cottage){
    part(0,H+.66,.085,.55,.67,.08,trim)
    for(let i=0;i<5;i++)part(0,H+.43+i*.11,.14,.41,.068,.07,'#414748')
    for(const k of [-1,1]){
     const A=pt([0,side*.15],rise+.05),B=pt([k*w/2,side*.15],.05)
     const D=[A[0],A[1]-.14,A[2]],C=[B[0],B[1]-.14,B[2]]
     tri(A,B,C,trim,true);tri(A,C,D,trim,true)
    }
    part(w*.31,H+.8,-3,.32,1.85,.32,'#4a4746')
   }
   if(parapet||bay||shop){
    part(0,H+.35,0,w,.82,.25,wall)
    part(0,H+.78,0,w+.22,.13,.43,trim)
    if(parapet)part(0,H+1.05,0,w*.29,.55,.19,wall)
   }
   if(bay||shop){
    const P=(t,y,v)=>[x+c*t+s*side*v,base+y,z-s*t+c*side*v]
    const A=P(-w/2,3.12,0),B=P(w/2,3.12,0),C=P(w/2,2.67,2.25),D=P(-w/2,2.67,2.25)
    tri(A,B,C,roof,true);tri(A,C,D,roof,true)
    for(const t of [-1,1])part(t*(w/2-.13),1.34,2.18,.13,2.68,.13,trim)
    part(0,2.62,2.2,w,.15,.14,trim)
   }
   if(!cottage&&!shop){
    for(let t=-w/2+.23;t<w/2;t+=.63)part(t,H-.24,.15,.105,.37,.34,trim)
    part(0,3.03,.06,w,.14,.24,trim)
   }
  }
  const replacement=replaceDefault(cell,h,{id,height,draw,blockedAt})
  replacement.doors=[{x:dx,z:dz,normal:Math.atan2(side*s,side*c),length:half*2,primary:true}]
 }
}


