// EFTO-4328. OSM contributors via durantBuildings. Esri 19/202477–8/84091.
// Google Street View lBxBjbA79xV0adZxHDpucw (Mar 2025), headings 260 and 209.
// Estimated heights, lease boundaries, recessed depths and service elevations.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'
const sites=[
 [[3116,98],[2064,308],[1876,-1204],[2277,-1285],[2928,-1414]],
 [[2064,308],[830,555],[642,-958],[1876,-1204]],
 [[830,555],[-230,767],[-411,-747],[-247,-780],[642,-958]]
]
const metal='#29282a',glass='#405057',silver='#a89f91',berry='#994955',gold='#ddb252'
function side([x,z],[u,v]){
 const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
 return {L,yaw:-Math.atan2(s,c),at:(t,d)=>[x+c*t-s*d,z+s*t+c*d],
  local:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]}
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 sites.forEach((coords,k)=>{
  const pts=coords.map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue
   const ring=pts.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.6))
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)matches.push({cell,h,ring})
  }
  if(matches.length!==1)return
  const {cell,h,ring}=matches[0]
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.hidden||h.lift||h.tiered||h.plan||h.owner||h.reserved||h.claimed||
   h.mappedEntry||h.doors?.length||h.entry||h.arrivalDoor||h.anchor||h.fittings?.length||
   h.styleInfo?.spec||![4,null,undefined].includes(h.detailTier)||![4,null,undefined].includes(h.coverageTier))return
  const edges=ring.map((p,n)=>side(p,ring[(n+1)%ring.length]))
  const face=edges[0],W=face.L,height=[6.25,6.45,5.95][k],depth=[.62,.81,1.16][k]
  const doors=[[.39,.73],[.19,.835],[.34,.76]][k].map(f=>f*W)
  const trim=[metal,gold,'#6c3731'][k],plaster=['#bdb1a1','#c9bcab','#796159'][k]
  function blockedAt(x,z){
   return edges.some((e,n)=>{
    const [t,d]=e.local(x,z)
    if(t<-.09||t>e.L+.09)return false
    if(n)return Math.abs(d)<.13
    if(doors.some(a=>Math.abs(a-t)<.88))return false
    return d>=-.12&&d<=depth+.13
   })
  }
  function draw(b,{box,tri,ground,signs}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   function put(e,t,d,y,w,h,l,col){
    const [x,z]=e.at(t,d)
    box(x,base+y,z,w,h,l,e.yaw,col,col===glass?'pane':undefined)
   }
   const front=(...args)=>put(face,...args)
   const point=([x,z],y)=>[x,base+y,z]
   const center=face.at(W/2,6)
   for(const [n,e] of edges.entries()){
    const next=ring[(n+1)%ring.length]
    for(const [y,col] of [[H-.32,['#cbc7b8','#e1ddcf','#aaa59e'][k]],[.025,'#958775']])
     tri(point(center,y),point(next,y),point(ring[n],y),col,y>1)
    if(n)put(e,e.L/2,.11,H/2,e.L+.04,H,.2,k===2&&n===1?'#935849':plaster)
    put(e,e.L/2,.12,H,e.L+.07,.14,.34,silver)
   }
   // Separate storefronts with full-height reveals and open recessed thresholds.
   const spans=[.12,doors[0]-1,doors[0]+1,doors[1]-1,doors[1]+1,W-.12]
   for(let n=0;n<6;n+=2){
    const a=spans[n],w=spans[n+1]-a,m=a+w/2
    front(m,.09,.22,w,.44,.18,metal)
    front(m,.12,1.67,w,2.46,.085,glass)
    const count=Math.ceil(w/1.72)
    for(let l=0;l<=count;l++)front(a+l*w/count,.015,1.68,.073,2.5,.12,trim)
    front(m,.02,2.49,w,.085,.12,metal)
    front(m,-.01,.45,w,.09,.26,silver)
   }
   for(const a of doors){
    for(const sign of [-1,1]){
     front(a+sign*.99,depth/2,1.45,.12,2.9,depth+.1,metal)
     front(a+sign*.93,depth,1.19,.09,2.38,.14,trim)
     front(a+sign*.91,depth/2,1.16,.045,.51,.05,silver)
    }
    front(a,depth,2.64,1.86,.52,.1,glass)
    front(a,depth,2.38,2,.09,.15,trim)
    front(a,depth/2,2.9,2,.1,depth,metal)
   }
   for(const t of [.1,W-.1])front(t,.1,1.48,.23,2.96,.26,metal)
   front(W/2,.13,3.16,W,.52,.25,metal)
   front(W/2,.15,4.25,W,1.68,.16,k===1?'#737978':metal)
   front(W/2,.08,(H+5.08)/2,W,H-5.08,.21,k===2?'#383437':berry)
   front(W/2,-.05,5.08,W,.1,.22,silver)
   if(k===1){
    for(let i=0;i<46;i++)front((i+.5)*W/46,.037,4.25,.024,1.66,.045,silver)
    for(let i=0;i<7;i++)front(W/2,.035,3.43+i*.27,W,.024,.045,silver)
    for(let i=0;i<20;i++)front(W*.84,-.035,.52+i*.115,W*.29,.046,.08,silver)
   }
   if(k===0){
    for(let i=0;i<34;i++)front(W*.66+i*.01*W,-.06,4.5,.063,3.5,.21,'#39383a')
   }
   if(k===2){
    for(let i=0;i<42;i++){
     const t=(i+.5)*W/42
     if(doors.every(a=>Math.abs(a-t)>1))front(t,-.045,1.45,.04,2.9,.055,metal)
    }
    for(let i=0;i<9;i++)front((i+.5)*W/9,.02,4.22,.07,1.65,.16,silver)
    front(W/2,-.13,3.35,W*.92,.86,.21,'#ae4635')
    front(W/2,-.25,3.41,W*.53,.65,.07,'#294047')
   }else{
    const w=W*(k?.685:.66),stripes=k?1:24
    for(let i=0;i<stripes;i++){
     const a=w*i/stripes,c=a+w/stripes,col=k?metal:['#d79264','#ead694','#9dae65','#bc5341'][i%4]
     const p=(t,d,y)=>point(face.at(t,d),y)
     const A=p(a,0,4.35),B=p(c,0,4.35),C=p(c,-1.26,3.04),D=p(a,-1.26,3.04)
     tri(A,B,C,col);tri(A,C,D,col);tri(C,B,A,col);tri(D,C,A,col)
    }
    front(w/2,-1.23,2.94,w,.28,.12,k?metal:'#91a55e')
    if(!k)front((W+w)/2,-.56,3.1,W-w,.23,1.2,metal)
   }
   // Street-facing lettering on the two legible March 2025 valances.
   if(signs&&k<2){
    const w=W*(k?.685:.66),[a,c]=face.at(w/2,0)
    const [u,v]=face.at(w/2,-1)
    signs.push({name:k?"BECK'S SHOES":"BIG AL'S",engraved:true,light:true,
     letterHeight:.36,projection:1.31,plaque:base+2.96,
     front:{a,c,nx:u-a,nz:v-c,l:k?3.85:3.25},theme:{tint:k?metal:'#91a55e'}})
   }
   for(const t of [.26,.71]){
    front(W*t,8,H-.07,1.32,.52,1.04,silver)
    front(W*t,8,H+.2,1.1,.05,.84,'#716e68')
   }
  }
  replaceDefault(cell,h,{id:'southside/telegraph/'+(43047672+k),height,draw,blockedAt})
 })
}
