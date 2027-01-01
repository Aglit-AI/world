import {replaceDefault} from '../outline.js'
// EFTO-4223, March 2025 Delaware Street panoramas and aerial.
// Measured ring edges. Heights, concealed entrances, side/rear cladding,
// roof pitches and opening dimensions are estimates. No invented signage.
// id, ring size, endpoints, outward sign, siding, roof trim, front profile
const fronts = [
 ['2b2063cb-314f-4c8d-bd9d-2519e68d6e91',13,283,960,303,955,1,'#ad4b40','#685750','gable'],
 ['1be0ba60-56ba-4bdb-8bfa-dc81e92cd0c2',14,319,957,329,955,1,'#d8dbca','#676e67','bay'],
 ['e7b6abda-5cf7-4e50-aaac-41ff67d899d9',10,355,947,370,943,1,'#929589','#494d50','gable'],
 ['1d9999c6-bc4c-405b-a914-0b191ade5162',14,318,1020,348,1013,-1,'#d6cbb9','#464942','flat'],
 ['dea43a2d-102e-49ce-8cab-bcfc7dca2011',4,353,1008,367,1005,-1,'#e7d095','#675d52','gable'],
 ['c4095b70-82e7-44b4-b807-383c98454e8b',4,378,1003,390,1000,-1,'#676b71','#514a43','cottage']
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
  if(unavailable(h) || !(h.height>2)) continue
  const x=X((a+d)/2),z=Z((b+e)/2), angle=Math.atan2(b-e,d-a)
  const c=Math.cos(angle),s=Math.sin(angle),w=Math.hypot(d-a,e-b)*u
  if(h.detailTier!=null&&h.detailTier!==4 || h.coverageTier!=null&&h.coverageTier!==4 ||
     h.lift||h.planOnly||h.profile||h.surveyHeight||h.colonnade||h.mappedPost||
     h.mappedCanopy||h.reconstruction||h.interior||h.doors?.length||h.entry) continue
  const red=wall==='#ad4b40', yellow=wall==='#e7d095', flat=profile==='flat'
  const bay=profile==='bay', small=profile==='cottage'
  const stories=flat||small||bay?1:2
  const rise=flat?0:red?4.6:small?1.32:bay?1.65:2.05
  const height=(flat?3.4:small?3.3:bay?4.45:red?6.55:6.15)+rise
  const ring=h.rim[0],edges=ring.map(([ax,az],k)=>{
   const [bx,bz]=ring[(k+1)%ring.length],len=Math.hypot(bx-ax,bz-az)
   return {x:(ax+bx)/2,z:(az+bz)/2,len,yaw:Math.atan2(az-bz,bx-ax)}
  })
  if(edges.some(p=>!(p.len>.01))) continue
  const front=edges.find(p=>Math.hypot(p.x-x,p.z-z)<.001)
  if(!front) continue
  const frac=red?-.34:yellow||small?0:flat?-.28:bay?.34:-.32
  const entry=frac*w, half=.69
  const dx=x+c*entry,dz=z-s*entry
  // March street views. Yard depths and planting distances are estimates.
  const depth=flat?3.3:bay?4.2:red?4.8:small?2.7:3.8
  const gate=.91, limit=w/2-.08, drive=red?2.25:yellow?1.7:0
  const runs=[[-limit,entry-gate],[entry+gate,limit-drive]].filter(([l,r])=>r-l>.24)
  const treeT=(bay?-.31:flat?.29:red?.19:small?-.32:.32)*w
  const treeV=depth-.62
  const yardHit=(px,pz)=>{
   const t=(px-x)*c-(pz-z)*s,v=side*((px-x)*s+(pz-z)*c)
   return Math.abs(v-depth)<.11&&runs.some(([l,r])=>t>=l&&t<=r)||
    !yellow&&Math.hypot(t-treeT,v-treeV)<(bay?.23:.15)
  }
  const blockedAt=(px,pz)=>yardHit(px,pz)||edges.some(p=>{
   const u=px-p.x,v=pz-p.z,C=Math.cos(p.yaw),S=Math.sin(p.yaw)
   if(p===front&&Math.abs(c*u-s*v-entry)<half) return false
   return Math.abs(u*C-v*S)<=p.len/2+.08&&Math.abs(u*S+v*C)<.14
  })
  function draw(b,{box,tri,ground}){
   const base=b.base, top=Number.isFinite(b.eave)?b.eave:base+height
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
   patch(entry-gate,entry+gate,0,depth+.1,'#bfb8a9')
   if(drive)patch(limit-drive,limit,0,depth,'#aaa69c')
   const timber=bay?'#896e55':flat?'#894f3c':red?'#956e53':'#eeeadd'
   const fh=bay?1.69:flat?1.46:red?1.02:.83
   for(const [l,r] of runs){
    patch(l,r,.12,depth-1.05,flat?'#b7afa0':red?'#798348':'#83905e')
    patch(l,r,depth-1.05,depth,'#70543d')
    const count=Math.ceil((r-l)/(red?.27:.15)),step=(r-l)/count
    for(let i=0;i<count;i++){
     const h=fh+(bay?.032*Math.sin(i*7):0)
     post(l+(i+.5)*step,depth,h/2,step*(bay||flat?.94:.53),h,.055,timber)
    }
    for(const y of [.23,fh-.16,...(red?[.46,.65]:[])])
     post((l+r)/2,depth-.045,y,r-l,.068,.055,timber)
    for(const t of [l+.05,r-.05])post(t,depth,fh/2,.1,fh+.09,.1,timber)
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
    for(let i=0;i<(green?12:7);i++){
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
      for(let m=0;m<7;m++){
       const f=m*2.4+i,g=Math.cos(f),d=Math.sin(f),size=h*(.105+.025*(m%3))
       const tip=[end[0]+g*size,end[1]+size*(m%3-.45),end[2]+d*size]
       const col=['#445831','#677c40','#536835','#859357'][m%4]
       for(const sign of [-1,1])tri(end,tip,[tip[0]-size*(g*.36+sign*d*.39),tip[1]-.064*h,tip[2]-size*(d*.36-sign*g*.39)],col,true)
      }
     }
    }
   }
   if(!yellow)plant(treeT,treeV,bay?6.4:small?4.6:6.9,bay,angle)
   for(const [l,r] of runs){
    const n=Math.floor((r-l)/(red?.64:flat?1.3:1.08))
    for(let i=0;i<n;i++){
     const t=l+(i+.5)*(r-l)/n
     if(!yellow&&Math.abs(t-treeT)<.42)continue
     plant(t,depth-.71,(red?1.42:flat?.52:.82)+.15*Math.sin(i*4),true,i)
    }
   }
   const H=top-base-rise, trim='#f3eddc', glass=flat?'#30373b':'#425563'
   const part=(t,y,v,W,L,D,color)=>box(x+c*t+s*side*v,base+y,z-s*t+c*side*v,W,L,D,angle,color)
   const local=b.rim[0].map(([px,pz])=>[(px-x)*c-(pz-z)*s,(px-x)*s+(pz-z)*c])
   const cap=t=>rise*Math.max(0,1-2*Math.abs(t)/w)
   const pt=([t,v],up)=>[x+c*t+s*v,base+H+up,z-s*t+c*v]
   const cuts=[...new Set([...local.map(p=>p[0]),-w/2,0,w/2])].sort((a,b)=>a-b)
   const spans=local.map((p,k)=>[p,local[(k+1)%local.length]])
   // Clip each roof plane to the measured outline, including rear setbacks.
   for(let k=1;k<cuts.length;k++){
    const l=cuts[k-1],r=cuts[k],m=(l+r)/2
    if(r-l<1e-7) continue
    const crossings=spans.filter(([[a],[b]])=>(a<m)!==(b<m))
     .map(([[a,u],[b,v]])=>t=>u+(v-u)*(t-a)/(b-a)).sort((a,b)=>a(m)-b(m))
    for(let j=1;j<crossings.length;j+=2){
     const lo=crossings[j-1],hi=crossings[j]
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
   const panes=flat?[-.10,.04,.18,.37]:small?[-.30,.26,.39]:yellow?[-.31,.31]:
    bay?[-.31,-.045]:red?[-.045,.235]:[.03,.27]
   for(let f=0;f<stories;f++){
    const low=f*H/stories,high=(f+1)*H/stories
    const openings=panes.map(t=>({t:t*w,r:Math.min(w*(small?.056:flat?.052:.094),.75)}))
    if(f===0) openings.push({t:entry,r:half,door:true})
    else if(red)openings.push({t:-w*.32,r:.57})
    let left=-w/2
    for(const {t,r,door} of openings.sort((a,b)=>a.t-b.t)){
     if(t-r<left||t+r>w/2) continue
     panel(left,t-r,low,high)
     left=t+r
     if(door){panel(t-r,t+r,gap,high);continue}
     const sill=low+(bay?1.08:.83),head=Math.min(high-.35,sill+(bay?2.43:flat?1.33:1.78))
     panel(t-r,t+r,low,sill);panel(t-r,t+r,head,high)
     const mid=(sill+head)/2, depth=bay||red&&f===1?.31:.035
     const frame=flat?'#433e38':trim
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
   if(red){
    part(0,H+1.43,.11,1.32,1.68,.09,trim)
    part(0,H+1.43,.17,1.13,1.46,.06,glass)
    part(0,H+1.43,.22,1.15,.06,.05,trim)
   }
   if(!flat)for(let k=0;k<2;k++){
    const t=(k?1:-1)*w*.25
    part(t,H-.28,.08,w*.5,.055,.08,trim)
   }
  }
  const replacement=replaceDefault(cell,h,{id,height,draw,blockedAt})
  replacement.doors=[{x:dx,z:dz,normal:Math.atan2(side*s,side*c),length:half*2,primary:true}]
 }
}

