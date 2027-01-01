// EFTO-4263. OpenFreeMap 20261227_080001_pt z14, Esri World Imagery,
// Google Street View March 2025 facing east, 37.87722 and 37.87749 on Euclid.
// Inferred heights, side/rear fenestration, recess depths, ridge positions and unseen doors.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[3310,3564],[3279,3569],[3278,3560],[3261,3563],[3263,3572],[3246,3574],[3239,3533],[3303,3523]],
 [[3246,3481],[3296,3473],[3299,3491],[3276,3495],[3279,3516],[3286,3515],[3287,3519],[3254,3525]]
]
function point(frame,[x,y]){
 return frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180)
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,n)=>{
  const p=plan.map(q=>point(frame,q)),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([a,b])=>Math.hypot(a-x,b-z)<.7)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||
    h.interiorMap||h.rooms?.length||h.front?.entrance!=null||h.doors?.length||h.reconstruction||h.residence||
    h.mappedEntry||h.outlets?.length||h.anchor||h.measured||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const ring=p.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.7))
  if(new Set(ring).size!==8)return
  replaceDefault(cell,h,shell(ring,n))
 })
}
function shell(r,n){
 const height=n?7.35:9.45,front=n?7:5
 const edges=r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%8],w=Math.hypot(u-x,v-z),dx=(u-x)/w,dz=(v-z)/w
  const gap=i===front?(n?2.25:5.6):(!n&&i===2?1.9:0)
  const c=w*(i===front?(n?.52:.51):.5)
  return {x,z,w,dx,dz,gap,c,lo:c-gap/2,hi:c+gap/2,yaw:Math.atan2(-dz,dx)}
 })
 function blockedAt(x,z){
  return edges.some(e=>{
   const a=(x-e.x)*e.dx+(z-e.z)*e.dz,b=(x-e.x)*e.dz-(z-e.z)*e.dx
   if(a<-.16||a>e.w+.16)return false
   if(e.gap&&a>e.lo+.15&&a<e.hi-.15)return false
   return Math.abs(b)<.2||(e.gap&&b<0&&b>-1.1&&Math.min(Math.abs(a-e.lo),Math.abs(a-e.hi))<.16)
  })
 }
 function draw(b,{box,tri,ground}){
// Euclid west elevations, March 2025. Bed depths, tree heights and seasonal leaf cover estimated.
// Use the same outward normal as the facade, with all paving following the existing grade.
function yard(e,n,{box,tri,ground}){
 const {x,z,dx,dz,w,yaw,c}=e
 const at=(s,d,h)=>[x+s*dx+d*dz,h,z+s*dz-d*dx]
 const grade=(s,d)=>{const [u,,v]=at(s,d,0);return ground(u,v)}
 const block=(s,d,h,l,H,D,col)=>box(...at(s,d,grade(s,d)+h),l,H,D,yaw,col)
 function patch(a,b,p,q,col,lift=.036){
  const pt=(s,d)=>at(s,d,grade(s,d)+lift)
  const A=pt(a,p),B=pt(b,p),C=pt(b,q),D=pt(a,q)
  tri(A,B,C,col,true);tri(A,C,D,col,true)
 }
 function foliage(s,d,h,r,H,col){
  const y=grade(s,d)+h,top=at(s,d,y+H),base=at(s,d,y-H*.78)
  const ring=Array.from({length:7},(_,i)=>{
   const k=i*2*Math.PI/7+s,R=r*(1+.12*Math.sin(5*k+d))
   return at(s+R*Math.cos(k),d+R*Math.sin(k),y+.13*H*Math.sin(3*k))
  })
  ring.forEach((v,i)=>{
   const u=ring[(i+1)%7]
   tri(v,u,top,col,true);tri(u,v,base,'#425436',true)
  })
 }
 function tree(s,d,H,R){
  const y=grade(s,d)
  function limb(a,b,r,t){
   const point=(p,i,k)=>at(p[0]+k*Math.cos(i*Math.PI/3),p[1]+k*Math.sin(i*Math.PI/3),y+p[2])
   for(let i=0;i<6;i++){
    const A=point(a,i,r),B=point(a,i+1,r),C=point(b,i+1,t),D=point(b,i,t)
    const bark=['#817363','#776856','#594e43','#655b51','#827766','#978773'][i]
    tri(A,B,C,bark,true);tri(A,C,D,bark,true)
   }
  }
  const fork=[s+.18,d-.12,H*.39]
  limb([s,d,-.14],fork,.29,.18)
  for(let i=0;i<6;i++){
   const k=i*2.4,ds=R*Math.cos(k),dd=R*Math.sin(k)
   const mid=[s+ds*.37,d+dd*.34,H*(.52+i*.035)]
   limb(fork,mid,.14,.078)
   for(const side of [-1,1]){
    const tip=[s+.77*ds+side*dd*.22,d+.78*dd-side*ds*.24,mid[2]+H*.21]
    limb(mid,tip,.08,.022)
    if(!n||i%2===0)foliage(tip[0],tip[1],tip[2],R*(n?.33:.53),H*.15,i%2?'#627344':'#768450')
   }
  }
 }
 if(n){
  // Grassed forecourt, low planting along the wall, iron fence with two open walks.
  for(const [a,b] of [[.25,c-1.22],[c+1.22,w-1.92]]){
   patch(a,b,.15,8.15,'#76894a')
   patch(a,b,.16,1.68,'#66513b',.055)
   for(let j=a+.63;j<b-.3;j+=1.09)foliage(j,1.02,.6,.75,.62,j<c?'#465d31':'#526d38')
   for(let j=a;j<=b;j+=.164)block(j,8.06,.76,.025,1.52,.028,'#252e29')
   for(const h of [.22,1.29])block((a+b)/2,8.06,h,b-a,.052,.052,'#202923')
   for(const j of [a,b])block(j,8.06,.8,.094,1.6,.094,'#1d2821')
  }
  for(const [a,b] of [[c-1.22,c+1.22],[w-1.92,w-.04]]){
   for(let i=0;i<8;i++)patch(a,b,i*1.04,(i+1)*1.04-.018,'#b5aca0',.05)
  }
  for(const j of [c-1.79,c+1.79]){
   block(j,2.45,.23,.66,.46,.66,'#97634a')
   foliage(j,2.45,.7,.48,.39,'#637038')
   for(let k=0;k<5;k++)foliage(j+.22*Math.cos(k*2),2.45+.22*Math.sin(k*2),1.02,.11,.1,'#c9946a')
  }
  tree(w*.72,6.6,10.6,3.35)
  tree(2.35,4.35,7.1,2.26)
 }else{
  // Vehicle apron and low concrete planter with bamboo on its northern side.
  for(let j=0;j<5;j++)patch(2.6+j*2.3,4.88+j*2.3,.07,4.93,'#a29d98')
  patch(14.17,w-.18,.1,4.97,'#594838')
  block(14.19,2.52,.21,.15,.42,4.94,'#bdb7a7')
  block((w+14.05)/2,4.93,.21,w-14.05,.42,.16,'#c5bfaf')
  for(let j=0;j<15;j++){
   const s=14.67+j*.27,d=1.62+1.12*Math.sin(j*2.4),h=2.8+.7*Math.cos(j*3)
   block(s,d,h/2,.043,h,.043,'#817c4e')
   foliage(s,d,h,.58,.86,j%2?'#667740':'#79874e')
  }
  tree(w-.94,3.97,9.35,2.86)
  tree(1.38,2.72,6.72,2.15)
 }
}

  yard(edges[front],n,{box,tri,ground})
  const y=b.base,t=b.eave,wall=n?'#eedbc4':'#e3e1d7',trim=n?'#303c41':'#657c7d'
  edges.forEach(({x,z,w,dx,dz,yaw,gap,c,lo,hi},i)=>{
   const low=Math.min(ground(x,z),ground(x+w*dx,z+w*dz),y)-.14
   const put=(a,h,d,l,H,D,color)=>box(x+a*dx+d*dz,h,z+a*dz-d*dx,l,H,D,yaw,color)
   const slab=(a,k,bottom,top)=>{if(k>a&&top>bottom)put((a+k)/2,(bottom+top)/2,0,k-a,top-bottom,.19,wall)}
   const doorH=n?2.76:2.48
   if(gap){
    for(const a of [lo,hi]){
     put(a,y+doorH/2,-.55,.14,doorH,1.14,n?'#c5ac91':'#bcbab2')
     put(a,y+doorH/2,.105,.14,doorH,.12,wall)
    }
    put(c,y+doorH+.06,-.52,gap,.14,1.2,'#aaa093')
    if(n){
     put(c,y+3.1,.37,gap+.84,.16,1.08,'#ae6040')
     put(c,y+2.92,.15,gap+.58,.2,.52,'#f4e5cf')
     for(const side of [-1,1])put(c+side*.93,y+1.28,-1,.19,2.56,.2,'#654c38')
    }
   }
   const rows=n?2:3
   for(let f=0;f<rows;f++){
    const bottom=f?y+height*f/rows:low,top=f===rows-1?t:y+height*(f+1)/rows
    if(!f&&gap){slab(lo,hi,y+doorH,top)}
    const spans=!f&&gap?[[0,lo],[hi,w]]:[[0,w]]
    for(const [a,k] of spans){
     const width=k-a,street=i===front
     if(width<2.45||(!n&&!f)){
      slab(a,k,bottom,top)
      if(width>3&&!f)for(let j=0;j<6;j++)put((a+k)/2,y+1.64+j*.085,.12,.91,.048,.07,'#85867d')
      continue
     }
     const count=street?(n?(f?6:2):4):Math.max(1,Math.floor(width/3.35))
     const step=width/count
     let prev=a
     for(let j=0;j<count;j++){
      const mid=a+(j+.5)*step
      const wide=!n&&street&&(j===1||j===2)
      const ww=Math.min(step-.34,wide?4.05:n&&!f?2.62:n?1.05:1.68)
      const l=mid-ww/2,h=mid+ww/2,s=y+height*f/rows+(n?.83:.97),H=n?1.67:1.43
      slab(prev,l,bottom,top);slab(l,h,bottom,s);slab(l,h,s+H,top);prev=h
      const panes=wide?6:n&&!f?4:2
      for(let q=0;q<panes;q++)put(l+(q+.5)*ww/panes,s+H/2,-.014,ww/panes,H,.035,(j+q+f)%3?'#526674':'#788892')
      for(let q=0;q<=panes;q++)put(l+q*ww/panes,s+H/2,.044,.059,H,.094,trim)
      for(const v of [s,s+H])put(mid,v,.075,ww+.13,.082,.16,trim)
      if(n)put(mid,s+H*.68,.052,ww,.05,.07,trim)
      put(mid,s-.09,.102,ww+.22,.1,.26,n?'#d3bda2':'#f0eee4')
     }
     slab(prev,k,bottom,top)
    }
   }
   put(w/2,t-.085,.16,w+.28,.17,.47,n?'#714331':'#758e89')
   if(n&&i===front)for(let a=.28;a<w;a+=.34)put(a,t+.015,.16,.16,.115,.54,'#a86144')
  })
  const P=(i,h=0)=>[r[i][0],t+h,r[i][1]]
  const mix=(a,b,k,h)=>[a[0]+k*(b[0]-a[0]),t+h,a[2]+k*(b[2]-a[2])]
  const face=(color,...pts)=>{for(let j=2;j<pts.length;j++)tri(pts[0],pts[j-1],pts[j],color,true)}
  if(n){
   // Low tile gable facing Euclid. Flat membrane on the two rear wings.
   const A=mix(P(0),P(1),.29,1.58),B=mix(P(7),P(6),.44,1.58)
   const C=mix(P(0),P(1),.58,0),D=mix(P(7),P(6),.88,0)
   face('#975336',P(0),P(7),B,A);face('#864631',A,B,D,C)
   face(wall,P(0),A,C);face(wall,P(7),D,B)
   face('#dddcd3',C,P(3),P(2),P(1));face('#d9d8d1',C,D,P(4),P(3));face('#e3e0da',D,P(6),P(5),P(4))
   for(let j=0;j<42;j++){
    const k=j/42,U=mix(P(0),A,k,k*1.58),V=mix(P(7),B,k,k*1.58)
    box((U[0]+V[0])/2,U[1]+.025,(U[2]+V[2])/2,Math.hypot(V[0]-U[0],V[2]-U[2]),.066,.091,Math.atan2(U[2]-V[2],V[0]-U[0]),j%3?'#b27050':'#9a563b')
   }
  }else{
   const A=mix(P(6),P(2),.52,2.28),B=mix(P(7),P(3),.47,2.28)
   face('#dbdedb',P(6),A,B,P(7));face('#f1efe7',P(5),A,P(6));face('#eeede7',P(7),B,P(0))
   face('#dadbd8',P(5),P(4),P(3),A);face('#e9e8df',A,P(3),P(2),B);face('#f3f1eb',B,P(2),P(1),P(0))
  }
 }
 return {id:'northside4218G3-'+plans[n][0].join('-'),height,draw,blockedAt}
}
