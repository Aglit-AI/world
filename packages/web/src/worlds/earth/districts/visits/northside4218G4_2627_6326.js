// EFTO-4264. OpenFreeMap 20261227, Esri aerial and March 2025 Street View west on Euclid.
// Heights, rear openings, recessed depths, landscaping and hidden roof junctions inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[3145,3563],[3143,3564],[3142,3558],[3144,3557],[3143,3553],[3141,3552],[3140,3546],[3142,3544],[3140,3531],[3135,3532],[3133,3520],[3180,3513],[3182,3531],[3166,3534],[3166,3539],[3168,3538],[3169,3549],[3187,3546],[3189,3547],[3193,3575],[3192,3576],[3149,3583]],
 [[3173,3476],[3177,3503],[3133,3510],[3128,3484]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,n)=>{
  const points=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==points.length)continue
   const ring=points.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.63))
   if(ring.every(Boolean)&&new Set(ring).size===r.length)matches.push({cell,h,ring})
  }
  if(matches.length!==1)return
  const [{cell,h,ring}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
   h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||
   h.interiorMap||h.rooms?.length||h.front?.entrance!=null||h.doors?.length||h.reconstruction||h.residence||
   h.mappedEntry||h.outlets?.length||h.anchor||h.measured||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const {height,draw,blockedAt}=makeShell(ring,n)
  replaceDefault(cell,h,{id:'northside4218G4-'+plan[0].join('-'),height,draw,blockedAt})
 })
}
function makeShell(r,n){
 const height=n?10.1:12.3,front=n?0:15
 const split=n?null:[(r[20][0]+r[21][0])/2,(r[20][1]+r[21][1])/2]
 const outline=n?r:[...r.slice(0,21),split,r[21]]
 const edges=outline.map(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],w=Math.hypot(u-x,v-z),dx=(u-x)/w,dz=(v-z)/w
  const c=w*(n?.56:.53),gap=i===front?2.05:0
  return {x,z,w,dx,dz,c,gap,yaw:Math.atan2(-dz,dx),at:(s,y,d)=>[x+dx*s+dz*d,y,z+dz*s-dx*d]}
 })
 function blockedAt(x,z){
  return edges.some(e=>{
   const a=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(x-e.x)*e.dz-(z-e.z)*e.dx
   if(a<-.12||a>e.w+.12)return false
   const side=Math.abs(a-e.c)-e.gap/2
   return Math.abs(d)<.18&&(!e.gap||side>-.12)||!!e.gap&&d<0&&d>-.96&&Math.abs(side)<.12
  })
 }
 function draw(b,{box,tri,ground}){
  const base=b.base,wall=n?'#ede0b9':'#f6f0df',frame=n?'#827f70':'#403f37',stone='#d6c9ae'
  const roof='#706c65',metal='#a49980'
  edges.forEach(({x,z,w,at,yaw,c,gap},i)=>{
   const put=(s,h,d,l,H,D,color)=>box(...at(s,base+h,d),l,H,D,yaw,color)
   const low=Math.min(0,ground(x,z)-base,ground(...outline[(i+1)%outline.length])-base)-.18
   const slab=(a,b,y,t)=>{if(b>a&&t>y)put((a+b)/2,(t+y)/2,0,b-a,t-y,.21,wall)}
   const wing=!n&&i>=16&&i<=20
   const rows=wing?1:3,top=wing?3.48:n?9.65:9.48
   for(let f=0;f<rows;f++){
    const y=f*top/rows,t=(f+1)*top/rows
    const spans=gap&&!f?[[0,c-gap/2],[c+gap/2,w]]:[[0,w]]
    if(gap&&!f){
     slab(c-gap/2,c+gap/2,2.55,t)
     for(const side of [-1,1]){
      put(c+side*gap/2,1.27,-.4,.14,2.55,1,stone)
      put(c+side*(gap/2+.1),1.3,.15,.2,2.6,.2,wall)
      put(c+side*(gap/2-.1),1.23,-.85,.09,2.46,.32,'#70472e')
     }
     put(c,2.62,-.36,gap+.62,.18,1.37,stone)
     put(c,2.81,.18,gap+.85,.12,.54,wall)
    }
    for(const [a,k] of spans){
     const len=k-a,start=f?y:low
     if(len<2.25){slab(a,k,start,t);continue}
     const count=!n&&i===15?1:n&&i===0?(f?4:2):Math.max(1,Math.round(len/(wing?4.6:3.55)))
     const step=len/count
     for(let j=0;j<count;j++){
      const s=a+(j+.5)*step,ww=Math.min(step*.68,wing?3.24:n?1.63:2.15)
      const L=s-ww/2,R=s+ww/2,B=y+(wing?.52:.81),T=y+2.42
      slab(s-step/2,L,start,t);slab(R,s+step/2,start,t);slab(L,R,start,B);slab(L,R,T,t)
      put(s,(B+T)/2,-.042,ww,T-B,.04,(j+f+i)%3?'#546470':'#829094')
      const panes=n?2:Math.ceil(ww/.52)
      for(let p=0;p<=panes;p++)put(L+ww*p/panes,(B+T)/2,.04,.052,T-B,.09,frame)
      for(const h of n?[B,T]:[B,B+.56,T-.54,T])put(s,h,.04,ww,.052,.1,frame)
      put(s,B-.06,.106,ww+.22,.12,.28,stone)
      if(n&&i===0&&(j===0&&a===0||j===count-1&&k===w))put(s,T+.13,.34,ww+.52,.16,.88,'#a49e83')
     }
    }
   }
   put(w/2,top-.06,.08,w+.15,.18,.31,stone)
   if(n||wing||i>=9&&i<=12){
    put(w/2,top+.16,0,w+.12,.35,.2,wall)
    put(w/2,top+.37,0,w+.19,.08,.31,'#aaa795')
   }
   if(n&&i===0){
    const mid=w*.5
    for(const h of [3.22,6.44]){
     put(mid,h, .79,3.3,.12,1.55,metal)
     put(mid,h+1,1.54,3.36,.055,.055,metal)
     for(let j=-8;j<=8;j++)put(mid+j*.2,h+.5,1.54,.032,1,.032,metal)
     if(h<4)for(let j=0;j<15;j++){
      const a=mid+1.37-j*.19,y=h+.12+j*.214
      put(a,y,1.03,.26,.06,.74,metal)
      put(a,y+.48,1.4,.033,.96,.033,metal)
      put(a,y+.97,1.4,.22,.063,.055,metal)
     }
     for(const a of [mid-1.05,mid+1.05]){
      put(a,h+1.07,.13,.83,2.13,.07,'#dbd5bc')
      put(a,h+1.48,.185,.62,.95,.045,'#768388')
      put(a,h+1.01,.21,.64,.056,.045,frame)
     }
    }
    for(const s of [mid-.23,mid+.23])put(s,8.49,.36,.05,4.22,.05,metal)
    for(let j=0;j<14;j++)put(mid,6.51+j*.3,.36,.5,.042,.05,metal)
   }
  })
  const face=(a,b,c,d,col)=>{tri(a,b,c,col,true);tri(a,c,d,col,true)}
  const pt=(i,h)=>[r[i][0],base+h,r[i][1]]
  if(n)face(pt(0,9.66),pt(1,9.66),pt(2,9.66),pt(3,9.66),'#bab6ac')
  else{
   // Lower south terrace, north cap and a steep cross gable facing the court.
   face(pt(10,9.49),pt(11,9.49),pt(12,9.49),pt(9,9.49),'#dedcd1')
   const seam=h=>[split[0],base+h,split[1]]
   face(pt(16,3.49),pt(17,3.49),pt(19,3.49),seam(3.49),'#baad98')
   tri(pt(19,3.49),pt(20,3.49),seam(3.49),'#baad98',true)
   tri(pt(17,3.49),pt(18,3.49),pt(19,3.49),'#baad98',true)
   // Join the upper facade to the terrace along the surveyed southern return.
   const [x,z]=r[16],vx=split[0]-x,vz=split[1]-z,L=Math.hypot(vx,vz)
   const panel=(s,y,d,l,h,t,col)=>box(x+(s*vx+d*vz)/L,base+y,z+(s*vz-d*vx)/L,l,h,t,Math.atan2(-vz,vx),col)
   for(const [y,width,depth] of [[3.48,3.68,.06],[6.48,2.94,.39]]){
    const center=4.24,left=center-width/2,right=center+width/2
    panel(left/2,y+1.5,0,left,3,.22,wall)
    panel((L+right)/2,y+1.5,0,L-right,3,.22,wall)
    panel(center,y+.35,0,width,.7,.22,wall)
    panel(center,y+2.71,0,width,.58,.22,wall)
    panel(center,y+1.56,depth,width,1.72,.055,'#51616a')
    for(const side of [-1,1])panel(center+side*width/2,y+1.56,depth/2,.12,1.72,depth+.18,stone)
    for(let j=0;j<=6;j++)panel(left+j*width/6,y+1.56,depth+.043,.064,1.72,.07,frame)
    for(const level of [.7,1.26,1.86,2.42])panel(center,y+level,depth+.04,width,.052,.07,frame)
    for(const level of [.64,2.48])panel(center,y+level,depth/2,width+.36,.12,depth+.43,stone)
   }
   face(pt(9,9.46),pt(12,9.46),pt(13,9.46),pt(8,9.46),'#dedcd1')
   face(pt(8,9.46),pt(13,9.46),seam(9.46),pt(21,9.46),roof)
   const {at,w}=edges[15],p=(s,h,d)=>at(s,base+h,d)
   const gable=(a,b,H,depth)=>{
    const m=(a+b)/2,A=p(a,9.47,.13),B=p(b,9.47,.13),C=p(m,H,.13)
    const D=p(a,9.47,-depth),E=p(b,9.47,-depth),F=p(m,H,-depth)
    tri(A,B,C,wall,true);tri(D,F,E,wall,true)
    face(A,C,F,D,roof);face(C,B,E,F,'#837d74')
   }
   gable(.12,w,11.54,12.65)
   const apex=(s,h,d)=>[x+(s*vx+d*vz)/L,base+h,z+(s*vz-d*vx)/L]
   const peak=apex(4.24,12.3,.09),rear=apex(4.24,12.3,-11.88)
   tri(apex(0,9.47,.09),peak,apex(8.48,9.47,.09),wall,true)
   for(const end of [0,8.48])face(apex(end,9.47,.09),peak,rear,apex(end,9.47,-11.88),roof)
   tri(apex(0,9.47,-11.88),rear,apex(8.48,9.47,-11.88),wall,true)
   face(p(-2.9,9.45,0),p(w+8.6,9.45,0),p(w+8.6,9.45,-12.7),p(-2.9,9.45,-12.7),'#918b81')
  }
  const {at,c,w}=edges[front]
  const yard=(s,d,l,W,col)=>{
   const q=(a,b)=>{const [x,,z]=at(a,0,b);return [x,ground(x,z)+.042,z]}
   face(q(s-l/2,d),q(s+l/2,d),q(s+l/2,d+W),q(s-l/2,d+W),col)
  }
  if(n){
   yard(w/2,.16,w,6.1,'#827f77')
   for(let j=0;j<=5;j++)yard(j*w/5,1.45,.084,4.72,'#ddd8bf')
  }else{
   yard(c,.16,2.16,12.3,'#bbaf9d')
   for(const side of [-1,1]){
    yard(c+side*1.74,.22,1.24,8.6,'#879151')
    for(let j=0;j<5;j++){
     const [x,,z]=at(c+side*1.76,0,1.5+j*.84),y=ground(x,z)
     for(let k=0;k<7;k++){
      const leaf=a=>[x+.52*Math.sin(a),y+.2,z+.52*Math.cos(a)]
      tri(leaf(k*.9),leaf((k+1)*.9),[x,y+.86+j%2*.23,z],k%2?'#506432':'#688042',true)
     }
    }
   }
  }
 }
 return {height,draw,blockedAt}
}
