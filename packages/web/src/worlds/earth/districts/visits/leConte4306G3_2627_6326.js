// Le Roy west. OSM 826209229, 826209230. March 2025 Street View
// swqvU0G5V9hDQZ2BXh1drQ and CJDiRHUArfMWoYni7Ua3AA, Esri World Imagery.
// Heights, hidden elevations, roof pitches, grade and planting dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3491,3231],[3494,3249],[3485,3250],[3485,3253],[3469,3255],[3466,3235]],
 [[3497,3258],[3500,3276],[3469,3281],[3466,3263]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((ring,k)=>{
  const pts=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.57)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const door=n===0?(k?1.6:L/2):n===pts.length-1&&!k?L-2:null
   const gap=door===null?0:n===0?2.26:1.3
   return {x,z,L,a,b,door,gap,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  function blockedAt(x,z){
   return edges.some(({x:X,z:Z,a,b,L,door,gap})=>{
    const s=(x-X)*a+(z-Z)*b
    return s>-.07&&s<L+.07&&Math.abs((x-X)*b-(z-Z)*a)<.13&&(!gap||Math.abs(s-door)>gap/2-.04)
   })
  }
  const height=k?4.52:9.76
  function draw(B,{box,tri,ground}){
   const y=B.base,H=B.eave-y-(k?1.06:1.12),cream=k?'#d8bda0':'#f6d5b0',dark='#493732',rust='#c4774d',wood='#80543d'
   const front=edges[0],W=front.L,M=W/2,D=edges.at(-1).L
   function beam(e,s,d,b,w,h,t,c){
    const [x,z]=e.at(s,d)
    if(w>0&&h>0)box(x,y+b+h/2,z,w,h,t,Math.atan2(-e.b,e.a),c)
   }
   const face=(...args)=>beam(front,...args)
   function pane(e,s,b,w,h,d=0,N=2){
    const p=(u,v,r,l,t,c)=>beam(e,s+u,d+r,b+v,l,t,.055,c)
    p(0,-.075,.105,w+.15,h+.15,dark)
    for(let l=0;l<N;l++){
     const x=w*((l+.5)/N-.5)
     p(x,0,.144,w/N-.055,h,l%2?'#536266':'#657478')
     p(x,.04,.179,w/N-.12,h*.47,'#c1b6a5')
    }
    p(0,.51*h,.186,w,.05,dark)
    p(0,-.12,.19,w+.24,.085,wood)
   }
   edges.forEach((e,n)=>{
    const {L,door,gap,at}=e,low=Math.min(-.12,ground(...at(0,0))-y-.18,ground(...at(L,0))-y-.18)
    const wall=(l,r,b,t,c)=>beam(e,(l+r)/2,0,b,r-l,t-b,.17,c)
    const sill=k?H:2.35
    if(gap){
     const a=door-gap/2,b=door+gap/2
     wall(0,a,low,sill,k?cream:rust);wall(b,L,low,sill,k?cream:rust)
     wall(a,b,2.22,sill,k?cream:rust)
     for(const s of [a,b])beam(e,s,-.73,0,.14,2.24,1.48,k?'#af8c70':wood)
     beam(e,door,-.72,2.18,gap,.1,1.5,dark)
     for(let t=0;t<4;t++)beam(e,door,-.18-t*.34,t*.09,gap-.15,.09,.34,'#995d46')
    }else wall(0,L,low,sill,k?cream:rust)
    if(!k){wall(0,L,sill,H,cream);beam(e,L/2,.04,sill,L,.11,.18,'#e6b78c')}
    beam(e,L/2,.12,H-.19,L+.2,.19,.39,k?'#706251':wood)
    if(n&&L>3){
     const count=Math.max(1,Math.floor(L/3))
     for(let f=0;f<(k?1:2);f++)for(let a=0;a<count;a++)
      pane(e,(a+.5)*L/count,k?.98:3.06+f*2.88,1.24,1.35)
    }
   })
   const V=(s,d,b)=>{const [x,z]=front.at(s,d);return [x,y+b,z]}
   const T=(a,b,c,col)=>tri(V(...a),V(...b),V(...c),col,true)
   const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col)}
   const l=-.45,r=W+(k?.45:1.38),f=.48,g=-D-.5,peak=H+(k?1.06:1.12)
   const A=[l,f,H],C=[r,f,H],E=[r,g,H],F=[l,g,H],P=[M,k?-M:f,peak],R=[M,k?g+M:g,peak]
   Q(A,F,R,P,k?'#c6c2b7':'#77736b');Q(C,E,R,P,k?'#b9b7af':'#89877e')
   if(k){
    T(A,C,P,'#d2cfc6');T(F,E,R,'#aaa9a3')
    pane(front,W*.65,.94,3.17,1.52,0,3)
    face(W*.65,.21,.99,1.59,1.41,.06,'#b6b3a8')
    for(const side of [-1,1])T([1.6+side*1.13,.09,2.22],[1.6+side*1.13,.09,1.92],[1.6,.09,2.22],cream)
    face(M,.28,H-.13,W+.85,.15,.45,'#54483c')
   }else{
    for(const d of [0,-D])T([0,d,H],[W,d,H],[M,d,peak],cream)
    for(const s of [W*.30,W*.70])pane(front,s,5.96,1.88,1.42)
    for(let n=0;n<5;n++)face(n*W/4,.26,H-.48+.94*(1-Math.abs(n-2)/2),.13,.48,.68,wood)
    face(M,.35,3.02,3.9,2.34,.82,'#da9664')
    face(M,.31,2.87,3.68,.16,.7,rust)
    pane(front,M,3.32,2.03,1.67,.69,6)
    for(const side of [-1,1])pane(front,M+side*1.51,3.32,.62,1.67,.69,1)
    for(let n=0;n<26;n++)face(M-2.125+n*.17,.45,5.33,.155,.15,1.12,n%2?'#9d6248':'#814632')
    for(let n=0;n<10;n++)face(-.77,1.85-n*.36,0,1.35,.16*(n+1),.36,'#a65f47')
    face(-.72,-1.65,3.7,1.65,.21,2.42,'#915638')
   }
   function yard(s,d,w,t,h,c,b=0){
    const [x,z]=front.at(s,d)
    beam(front,s,d,ground(x,z)-y+b,w,h,t,c)
   }
   function leaf(x,Y,z,r,c){
    const ring=Array.from({length:7},(_,i)=>[x+r*Math.cos(i*6.283/7),Y+.13*r*Math.sin(i*5),z+r*.83*Math.sin(i*6.283/7)])
    ring.forEach((p,i)=>{const q=ring[(i+1)%7];tri(p,q,[x,Y+r*.78,z],c,true);tri(q,p,[x,Y-r*.7,z],'#475431',true)})
   }
   function shrub(s,d,r){
    const [x,z]=front.at(s,d)
    for(let n=0;n<6;n++)leaf(x+r*.55*Math.sin(n*4),ground(x,z)+r*(.62+n*.09),z+r*.53*Math.cos(n*4),r*.64,['#71824d','#536b3b','#849058'][n%3])
   }
   if(!k){
    yard(M,2.68,2.7,5.2,.037,'#b9afa1')
    for(const side of [-1,1]){
     for(let n=0;n<6;n++)shrub(M+side*(1.88+n*.22),3.38+n*.32,.62)
     for(let n=0;n<22;n++)yard(M+side*(1.16+n*.143),2.86,.124,.085,1.08+.04*Math.cos(n),'#85705a')
    }
    shrub(1.1,1.16,.81)
    for(let n=0;n<6;n++)shrub(-2.38,1+n*.59,1.04)
   }else{
    yard(1.6,.75,2.22,1.44,.035,'#b5ada2')
    yard(W-.99,.64,2.14,1.12,.045,'#887458')
    for(let i=0;i<6;i++)shrub(W+.79,-i*.66,.81)
    yard(.12,.61,.61,.61,.35,'#9a6044');shrub(.12,.61,.4)
    const [x,z]=front.at(W-.85,.91),b=ground(x,z)
    const limb=(p,q,r,t)=>{
     const pt=(v,i,w)=>[v[0]+w*Math.cos(i*Math.PI/4),v[1],v[2]+w*Math.sin(i*Math.PI/4)]
     for(let i=0;i<8;i++){
      tri(pt(p,i,r),pt(p,i+1,r),pt(q,i,t),'#655345',true)
      tri(pt(q,i,t),pt(q,i+1,t),pt(p,i+1,r),'#766656',true)
     }
    }
    const fork=[x-.31,b+2.54,z+.08]
    limb([x,b-.13,z],fork,.39,.23)
    for(let i=0;i<8;i++){
     const a=i*2.4,u=Math.cos(a),v=Math.sin(a),p=[x+u*1.68,b+4+i*.29,z+v*1.64]
     limb(fork,p,.148,.071)
     for(let j=0;j<4;j++){
      const q=[p[0]+1.65*Math.cos(a+j-.95),p[1]+1.42+j*.45,p[2]+1.72*Math.sin(a+j-.95)]
      limb(p,q,.065,.015)
      for(let m=0;m<5;m++)leaf(q[0]+Math.cos(m*2.4),q[1]+.35*m,q[2]+Math.sin(m*2.4),.91,['#475732','#637744','#536331'][m%3])
     }
    }
   }
  }
  replaceDefault(cell,h,{id:k?'leRoy1676west':'leRoy1666west',height,draw,blockedAt})
 })
}
