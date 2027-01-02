// Arch Street, Berkeley. OSM contributors 826209346/7, Dev tile 2627,6326.
// Google Maps aerial 37.876753,-122.264495 and March 2025 Street View.
// Rear bays, doors behind foliage, eave heights and planting positions inferred.
// The blue garage across the court is a separate footprint. Leave it intact.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 [[2489,3637],[2489,3644],[2487,3644],[2487,3645],[2467,3647],[2466,3638],[2462,3639],[2461,3627],[2465,3626],[2464,3621],[2498,3618],[2499,3636]],
 [[2487,3657],[2489,3676],[2490,3676],[2491,3683],[2472,3684],[2471,3679],[2463,3680],[2463,3676],[2466,3676],[2465,3669],[2453,3670],[2452,3660]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach((site,k)=>{
  const expected=site.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==site.length)continue
   const p=expected.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.31))
   if(p.every(Boolean)&&new Set(p).size===site.length)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
     h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  build(cell,h,p,k)
 })
}
function build(cell,h,p,k){
 const edges=p.map(([x,z],n)=>{
  const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {x,z,L,a,b,at:(s,d=0)=>[x+s*a+d*b,z+s*b-d*a]}
 })
 const entry=k?0:11,door=edges[entry].L/2
 const front=edges[k?0:10]
 const wall=k?'#eee8da':'#dfdac5',trim='#f6edd7',wood=k?'#325a68':'#624b38'
 const trees=k?[[1,3.3,5.7],[9.8,6,4.6]]:[[9.6,2.8,4.9]]
 function blockedAt(x,z){
  if(k){
   const [u,v]=front.at(0,11.4),along=(x-u)*front.a+(z-v)*front.b
   if(along>7.1&&along<13.1&&Math.abs((x-u)*front.b-(z-v)*front.a)<.14)return true
  }
  if(trees.some(([s,d])=>{const [u,v]=front.at(s,d);return Math.hypot(x-u,z-v)<.19}))return true
  return edges.some(({x:u,z:v,L,a,b},n)=>{
   const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
   return s>-.09&&s<L+.09&&Math.abs(d)<.15&&(n!==entry||Math.abs(s-door)>.67)
  })
 }
 function draw(B,{box,tri,ground,glassSheet}){
  const base=B.base,top=B.eave-1.35
  const {a,b}=front,[ox,oz]=front.at(0)
  // Cross-ridge distance in metres. Slice at every corner to keep reentrant bays open.
  const axis=([x,z])=>(ox-x)*b-(oz-z)*a
  const ridge=k?4.55:9.6
  const y=t=>top+Math.max(.05,1.35-.22*Math.abs(t-ridge))
  const cuts=p.map(axis).concat([ridge,ridge-5.91,ridge+5.91])
  for(let t=Math.min(...cuts),end=Math.max(...cuts);t<end;t+=.23)cuts.push(t)
  cuts.sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],r=cuts[i],mid=(l+r)/2
   if(r-l<.00001)continue
   const hits=[]
   for(const e of edges){
    const u=axis(e.at(0)),v=axis(e.at(e.L))
    if((u<mid)===(v<mid))continue
    const point=t=>{const [x,z]=e.at(e.L*(t-u)/(v-u));return [x,y(t),z]}
    const [x,,z]=point(mid)
    hits.push({point,pos:(x-ox)*a+(z-oz)*b})
   }
   hits.sort((u,v)=>u.pos-v.pos)
   for(let j=1;j<hits.length;j+=2){
    const A=hits[j-1].point,C=hits[j].point
    // Follow the concave outline for the two floors and ceiling underside.
    for(const level of [base,top-2.85,top]){
     const flat=([x,,z])=>[x,level,z],color=level===top?'#e7dfcd':'#b29779'
     const [a,b,c,d]=[A(l),C(l),C(r),A(r)].map(flat)
     tri(a,b,c,color,true);tri(a,c,d,color,true)
    }
    const c=(k?['#af5e44','#b7694e','#bd7656']:['#994f3c','#a55b46','#a65e4b'])[i%3]
    tri(A(l),C(l),C(r),c,true);tri(A(l),C(r),A(r),c,true)
   }
  }
  edges.forEach(({at,L,a,b},n)=>{
   function put(s,d,bottom,w,height,depth,c){
    const [x,z]=at(s,d)
    if(w>0&&height>0)box(x,bottom+height/2,z,w,height,depth,Math.atan2(-b,a),c)
   }
   const low=Math.min(base,ground(...at(0)),ground(...at(L)))-.32,m=L/2
   const spans=[],openings=[]
   const span=(...bounds)=>spans.push(bounds)
   const grade=ground(...at(m,.2))
   if(n===entry){
    const sill=Math.max(base,grade),head=sill+2.12
    span(0,m-.78,low,top);span(m+.78,L,low,top)
    span(m-.78,m+.78,low,sill)
    // Open stucco arch with a recessed threshold.
    for(let i=0;i<20;i++){
     const t=-1+(i+.5)/10
     span(m-.78+i*.078,m-.78+(i+1)*.078,head+.6*Math.sqrt(1-t*t),top)
    }
    for(const side of [-1,1])put(m+side*.74,-.19,sill,.1,2.12,.56,wood)
    const steps=Math.max(1,Math.ceil((sill-grade)/.16))
    for(let j=0;j<steps;j++)put(m,.16+.3*j,grade-.09,1.64,.09+(sill-grade)*(1-j/steps),.31,'#b58b72')
    for(const side of [-1,1]){
     for(let j=0;j<=steps;j++)put(m+side*.83,.3*j,sill-(sill-grade)*j/steps,.04,.87,.04,wood)
     put(m+side*.83,.15*steps,sill+.84,.052,.055,.3*steps+.09,wood)
    }
   }else span(0,L,low,top)
   const breaks=[0,L]
   for(const t of [ridge-5.91,ridge,ridge+5.91]){
    const s=L*(t-axis(at(0)))/(axis(at(L))-axis(at(0)))
    if(s>0&&s<L)breaks.push(s)
   }
   breaks.sort((u,v)=>u-v)
   for(let j=1;j<breaks.length;j++){
    const [x,z]=at(breaks[j-1]),[u,v]=at(breaks[j])
    const A=[x,y(axis([x,z])),z],C=[u,y(axis([u,v])),v]
    tri([x,top,z],[u,top,v],C,wall,true);tri([x,top,z],C,A,wall,true)
   }
   put(m,0,top-.13,L+.18,.14,.4,'#755043')
   const bays=L<2.35?0:Math.max(1,Math.round(L/3.15))
   for(let j=0;j<bays;j++){
    const s=(j+.5)*L/bays
    for(const upper of [false,true]){
     if(!upper&&n===entry&&Math.abs(s-m)<1.65)continue
     const sill=upper?top-1.95:Math.max(grade,base)+.88
     if(!upper&&sill+1.48>top-2.85)continue
     if(n===entry&&Math.abs(s-m)<1.44&&sill-.08<Math.max(base,grade)+2.76)continue
     const left=s-.66,right=s+.66,bottom=sill-.08,head=sill+1.48,jamb=.075
     openings.push([left,right,bottom,head])
     for(const u of [left+jamb/2,right-jamb/2])put(u,.008,bottom,jamb,head-bottom,.14,wood)
     for(const h of [bottom,sill+1.4])put(s,.008,h,right-left-2*jamb,.08,.14,wood)
     const corner=u=>{const [x,z]=at(u,-.025);return [x,sill,z]}
     glassSheet(corner(left+jamb),corner(right-jamb),1.4)
     put(s,.012,sill,.043,1.4,.05,trim)
     put(s,.012,sill+.9,1.17,.044,.05,trim)
     put(s,.11,sill-.1,1.43,.1,.25,trim)
     if(upper&&!k&&n===10&&j===1){
      put(s,.33,sill-.16,1.68,.12,.62,wall)
      for(let t=-6;t<=6;t++)put(s+t*.12,.59,sill-.06,.025,.74,.025,wood)
      put(s,.59,sill+.65,1.56,.045,.045,wood)
     }
    }
   }
   // Subtract each opening from every full-depth wall strip, including the arch.
   let strips=spans
   for(const [left,right,bottom,head] of openings){
    const next=[]
    for(const rect of strips){
     const [l,r,lo,hi]=rect
     const a=Math.max(l,left),b=Math.min(r,right),c=Math.max(lo,bottom),d=Math.min(hi,head)
     if(a>=b||c>=d){next.push(rect);continue}
     if(l<a)next.push([l,a,lo,hi])
     if(b<r)next.push([b,r,lo,hi])
     if(lo<c)next.push([a,b,lo,c])
     if(d<hi)next.push([a,b,d,hi])
    }
    strips=next
   }
   for(const [l,r,lo,hi] of strips)put((l+r)/2,0,lo,r-l,hi-lo,.19,wall)
  })
  // Grade-following entry paving and planted borders, clear of the public walk.
  const path=edges[entry]
  for(let i=0;i<8;i++){
   const [x,z]=path.at(door,1.1+i*.39)
   box(x,ground(x,z)-.025,z,1.42,.07,.4,Math.atan2(-path.b,path.a),'#ba9278')
  }
  if(k){
   const yaw=Math.atan2(-front.b,front.a)
   for(let i=0;i<12;i++){
    const [u,v]=front.at(7.35+i*.5,11.4),g=ground(u,v)
    box(u,g+.71,v,.51,1.52,.21,yaw,i%3?'#d7cfc0':'#cec3b4')
    box(u,g+1.48,v,.51,.09,.26,yaw,'#985f4a')
   }
  }
  for(const [s,d,H] of trees){
   const [x,z]=front.at(s,d),g=ground(x,z)
   box(x,g+H*.29,z,.29,H*.6,.3,0,'#655043')
   for(let j=0;j<13;j++){
    const t=j*2.4,r=j<9?H*.23:H*.09,dx=Math.cos(t),dz=Math.sin(t)
    const u=x+r*dx,v=z+r*dz,h=g+H*(.58+.032*j)
    tri([x-.12,g+H*.37,z],[x+.12,g+H*.39,z],[u,h,v],'#635143',true)
    for(let l=0;l<8;l++){
     const q=l*Math.PI/4,R=H*(.15+.04*Math.sin(j+l))
     const side=q=>[u+R*Math.cos(q),h,v+R*Math.sin(q)]
     tri(side(q),side(q+Math.PI/4),[u,h+.86*R,v],['#51623c','#677547','#495e39'][j%3],true)
     tri(side(q),side(q+Math.PI/4),[u,h-.64*R,v],'#354a32',true)
    }
   }
   for(let j=0;j<9;j++){
    const [u,v]=front.at(s+.68*Math.cos(j*2.4),d+.7*Math.sin(j*2.4)),y=ground(u,v)
    for(let l=0;l<12;l++){
     const t=l*2.4
     tri([u-.06,y,v],[u+.06,y,v+.08],[u+.41*Math.cos(t),y+.52+.21*Math.sin(l),v+.42*Math.sin(t)],l%2?'#748348':'#586b3e',true)
    }
   }
  }
 }
 replaceDefault(cell,h,{id:k?'arch1750McEnerney':'arch1740',height:k?7.35:7.55,draw,blockedAt})
}
