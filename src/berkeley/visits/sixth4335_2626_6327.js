import {replaceDefault} from '../outline.js'
// Sixth Street, October 2026. Endpoints in tile units, dimensions in metres.
// Concealed elevations, planting depths, heights and side access are estimates.
// The fenced lot behind the dense canopy remains stock. Shared roof clipping
// and tapered planting geometry adapted from the adjacent Delaware visit.
const fronts=[
 ['8be08fef-f94a-47f1-823b-718454c3ea69',4,239,1136,233,1112,1,'#646467','#414047','studio'],
 ['833b740d-4102-4c4a-91de-c8d89056b733',6,242,1155,238,1138,1,'#c8c5ba','#4e5053','house'],
 ['29145335-8a58-4553-a40f-554fe9511166',6,246,1169,243,1157,1,'#cdc3b6','#837e76','cottage'],
 ['08711f25-d244-4d74-96fc-508388564047',10,310,1157,314,1170,1,'#e2ded1','#494340','duplex']
]
const unavailable = h => h.authored || h.protected || h.locked || h.hold || h.held ||
 h.name || h.detailTier < 3 || h.coverageTier < 3 || h.reconstruction || h.owner || h.claimed ||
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
   if(typeof h.id==='string' && h.id.length===36 && h.id!==id) continue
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
  const studio=profile==='studio', house=profile==='house', cottage=profile==='cottage', duplex=profile==='duplex'
  const stories=studio||cottage?1:2, rise=studio?.92:house?1.85:cottage?1.36:.78
  const height=(studio?3.42:house?6.25:cottage?4.1:5.83)+rise
  const ring=h.rim[0],edges=ring.map(([ax,az],k)=>{
   const [bx,bz]=ring[(k+1)%ring.length],len=Math.hypot(bx-ax,bz-az)
   return {x:(ax+bx)/2,z:(az+bz)/2,len,yaw:Math.atan2(az-bz,bx-ax)}
  })
  if(edges.some(p=>!(p.len>.01))) continue
  const front=edges.find(p=>Math.hypot(p.x-x,p.z-z)<.001)
  if(!front) continue
  const frac=studio?.065:house?-.326:cottage?-.29:.298
  const entry=frac*w, half=.69
  const dx=x+c*entry,dz=z-s*entry
  const depth=studio?3.35:house?3.12:cottage?2.96:9.6
  const gate=.88, limit=w/2-.06
  const runs=[[-limit,entry-gate],[entry+gate,limit]].filter(([l,r])=>r-l>.15)
  const trunks=studio?[[-3.6,2.69,4.8],[4.53,2.06,3.26]]:house?[[-3.69,2.12,5.72],[2.92,2.28,6.26]]:duplex?[[2.98,8.73,8.9]]:[]
  const yardHit=(px,pz)=>{
   const t=(px-x)*c-(pz-z)*s,v=(px-x)*s+(pz-z)*c
   return !studio&&Math.abs(v-depth)<(house?.44:.09)&&runs.some(([l,r])=>t>=l&&t<=r)||
     trunks.some(([a,b])=>Math.hypot(t-a,v-b)<.19)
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
   for(const [l,r] of runs){
    patch(l,r,.09,depth,studio?'#80684e':duplex?'#758450':'#645947')
    if(cottage||duplex){
     const col=cottage?'#f2eddf':'#353537',n=Math.ceil((r-l)/.18)
     for(let k=0;k<=n;k++) post(l+(r-l)*k/n,depth,cottage?.46:.85,cottage?.088:.042,cottage?.92:1.7,.064,col)
     for(const y of [.19,cottage?.73:1.55])post((l+r)/2,depth,y,r-l,.074,.072,col)
    }
    if(duplex){
     post(l,depth,.89,.31,1.78,.31,'#904b37')
     post(l,depth,1.81,.36,.08,.36,'#d4c5b4')
    }
    if(house)post((l+r)/2,depth-.26,.73,r-l,1.46,.72,'#364831')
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
    for(let i=0;i<(h<2?4:12);i++){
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
      for(let m=0;m<(h<2?3:7);m++){
       const f=m*2.4+i,g=Math.cos(f),d=Math.sin(f),size=h*(.105+.025*(m%3))
       const tip=[end[0]+g*size,end[1]+size*(m%3-.45),end[2]+d*size]
       const col=(h>2&&!studio?['#673d43','#944932','#71383c','#875137']:studio&&h<1?['#998859','#bcac77','#94864f','#c4ac76']:['#445831','#677c40','#536835','#859357'])[m%4]
       for(const sign of [-1,1])tri(end,tip,[tip[0]-size*(g*.36+sign*d*.39),tip[1]-.064*h,tip[2]-size*(d*.36-sign*g*.39)],col,true)
      }
     }
    }
   }
   for(const [t,v,h] of trunks)plant(t,v,h,true,t)
   for(const [l,r] of runs){
    const n=Math.floor((r-l)/.55)
    for(let k=0;k<n;k++){
     const t=l+(k+.5)*(r-l)/n
     plant(t,house?depth-.26:depth-.65,house?1.61:studio?.57:.49,true,k)
    }
   }
   const H=top-base-rise, trim='#f3eddc', glass=studio?'#30373b':'#425563'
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
    if(r-l>.005&&high-low>.005) {
     part((l+r)/2,(low+high)/2,0,r-l,high-low,.16,wall)
     if(house||cottage)for(let y=Math.ceil(low/.24)*.24;y<high;y+=.24)
      part((l+r)/2,y,.083,r-l,.016,.016,'#aba599')
    }
   }
   const panes=studio?[-.324,-.16]:house?[-.145,.021,.185]:cottage?[.045,.314]:[-.27,-.053]
   for(let f=0;f<stories;f++){
    const low=f*H/stories,high=(f+1)*H/stories
    const openings=(house&&f?[-.29,0,.29]:duplex&&f?[...panes,.299]:panes).map(t=>({t:t*w,r:studio?.87:house?.56:cottage?.51:.6}))
    if(!f)openings.push({t:entry,r:half,door:true})
    let left=-w/2
    for(const {t,r,door} of openings.sort((a,b)=>a.t-b.t)){
     if(t-r<left||t+r>w/2) continue
     panel(left,t-r,low,high)
     left=t+r
     if(door){panel(t-r,t+r,gap,high);continue}
     const sill=low+(cottage?1.42:studio?1.14:.78),head=Math.min(high-.35,sill+(studio?1.04:1.78))
     panel(t-r,t+r,low,sill);panel(t-r,t+r,head,high)
     const mid=(sill+head)/2, depth=duplex&&f===1?.31:.035
     const frame=studio?'#393333':trim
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
   // Project the rake trim beyond the siding, preserving the open threshold.
   function rake(center,y,width,h,v,color){
    for(const sign of [-1,1]){
     const a=pt([center,v],y-H+h),b=pt([center+sign*width/2,v],y-H)
     const low=([x,y,z])=>[x,y-.154,z]
     tri(a,b,low(b),color,true);tri(a,low(b),low(a),color,true)
    }
   }
   rake(0,H+.04,w+.32,rise,.15,studio?'#302e32':'#eee6d7')
   if(duplex){
    rake(-.16*w,5.62,3.82,.69,.54,'#403935')
    part(-.16*w,5.47,.33,3.66,.17,.52,'#ebe5d6')
    for(const t of [-.416,-.16,.095])part(t*w,4.55,.39,.093,1.78,.17,'#343335')
   }
   if(studio){
    part(.09,2.66,.63,4.75,.17,1.44,'#333339')
    for(let j=0;j<5;j++)part(-.242*w,1.19+j*.22,.13,3.61,.062,.11,'#544438')
   }
   const casing=cottage?'#b3694d':studio?'#895736':'#445145'
   for(const side of [-1,1]){
    part(entry+side*(half+.012),gap/2,-.48,.055,gap,.12,casing)
    part(entry+side*(half+.042),gap/2,.105,.098,gap,.078,casing)
   }
   part(entry,gap-.03,-.42,half*2,.095,.21,casing)
   if(house||cottage){
    for(const sign of [-1,1])part(sign*(w/2-.095),H/2,.105,.145,H,.095,trim)
    if(house){
     rake(0,5.96,1.92,.38,.59,'#686153')
     for(const sign of [-1,1])part(.54*sign,4.49,.17,.09,2.19,.19,'#635a52')
     part(0,3.27,.32,2.13,.15,.81,trim)
     part(0,4.29,.72,2.12,.088,.09,'#484847')
     for(let j=-7;j<=7;j++)part(j*.146,3.8,.72,.037,1,.04,'#484847')
     part(0,5.86,.24,1.72,.13,.64,trim)
    }else{
     // The sloping handrails flank the continuous walkable path.
     for(const sign of [-1,1]){
      for(let k=0;k<8;k++){
       const y=1.63-k*.112
       part(entry+sign*.79,y/2,.26+k*.27,.079,y,.086,trim)
       part(entry+sign*.79,y,.26+k*.27,.115,.145,.31,'#f3e7d4')
      }
     }
     part(entry,2.72,.09,1.44,.49,.1,'#ab5841')
     for(let j=-1;j<=1;j++)part(entry+j*.377,2.74,.16,.324,.26,.03,glass)
     part(entry,3.04,.14,1.69,.14,.29,trim)
    }
   }
  }
  const replacement=replaceDefault(cell,h,{id,height,draw,blockedAt})
  replacement.doors=[{x:dx,z:dz,normal:Math.atan2(side*s,side*c),length:half*2,primary:true}]
 }
}


