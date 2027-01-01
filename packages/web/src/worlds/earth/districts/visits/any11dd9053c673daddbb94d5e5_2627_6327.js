// Shattuck at Dwight, OSM 43046097. East facade from Oct 2025 Street View.
// White roof from aerial. Heights, side windows, setbacks and rear finish inferred.
import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const south=frame.position(37.8637208,-122.2676322)
 const north=frame.position(37.863843,-122.2676467)
 const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<1.1
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1)continue
  const r=h.rim[0]
  r.forEach((p,k)=>{
   const q=r[(k+1)%r.length]
   if(near(p,south)&&near(q,north))hits.push({cell,h,k,p,q})
   if(near(q,south)&&near(p,north))hits.push({cell,h,k,p:q,q:p})
  })
 }
 if(hits.length!==1)return
 const [{cell,h,k,p:[x,z],q:[u,v]}]=hits
 if(installed(h)||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||h.plan||h.steps||
    h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||
    h.colonnade||h.mappedCanopy||h.mappedPost||h.lift||h.tiered||h.hidden||h.residence||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))return
 const ring=h.rim[0],W=Math.hypot(u-x,v-z),c=(u-x)/W,s=(z-v)/W
 const yaw=Math.atan2(s,c),at=(a,d)=>[x+c*a+s*d,z-s*a+c*d]
 const doors=[W*.204,W*.706]
 const edges=ring.map(([a,b],n)=>{
  const [e,f]=ring[(n+1)%ring.length],dx=e-a,dz=f-b
  return {a,b,dx,dz,L:Math.hypot(dx,dz)}
 })
 function blockedAt(X,Z){
  const t=(X-x)*c-(Z-z)*s,d=(X-x)*s+(Z-z)*c
  if(d<.15&&d> -1.04&&doors.some(m=>Math.abs(Math.abs(t-m)-.95)<.13))return true
  return edges.some(({a,b,dx,dz,L},n)=>{
   if(!L||n===k&&doors.some(m=>Math.abs(t-m)<.83))return false
   const f=Math.max(0,Math.min(1,((X-a)*dx+(Z-b)*dz)/(L*L)))
   return Math.hypot(X-a-f*dx,Z-b-f*dz)<.14
  })
 }
 function draw(b,{box,tri,signs,T,ground}){
  const H=b.eave-b.base,brick="#aa6946",buff="#d4a473",ink="#473331",glass="#384951"
  function panel(l,r,y,Y,col,d=0,depth=.16){
   const [X,Z]=at((l+r)/2,d)
   box(X,b.base+(y+Y)/2,Z,r-l,Y-y,depth,yaw,col)
  }
  edges.forEach(({a,b:Z,dx,dz,L},n)=>{
   if(!L||n===k)return
   const angle=Math.atan2(-dz,dx)
   box(a+dx/2,b.base+(H-1)/2,Z+dz/2,L,H+1,.18,angle,brick)
   box(a+dx/2,b.eave,Z+dz/2,L,.17,.34,angle,ink)
  })
  const pts=ring.map(([x,z])=>new T.Vector2(x,z))
  for(const face of T.ShapeUtils.triangulateShape(pts,[])){
   for(const [y,col] of [[b.eave-.38,"#dedbd3"],[b.base,"#bcaea0"]]){
    const [A,B,C]=face.map(n=>[pts[n].x,y,pts[n].y])
    tri(A,B,C,col);tri(C,B,A,col)
   }
  }
  panel(0,W,3.38,H,brick)
  for(const [y,h,d,col] of [[3.39,.22,.29,buff],[4.21,.12,.25,ink],[7.63,.17,.29,buff],[H-.1,.19,.39,ink]])
   panel(0,W,y,y+h,col,.07,d)
  for(let n=0;n<6;n++){
   const a=W*[.10,.206,.322,.563,.757,.872][n]
   panel(a-.55,a+.55,4.94,7.06,ink,.09)
   panel(a-.45,a+.45,5.06,6.96,glass,.18,.04)
   panel(a-.47,a+.47,6.11,6.19,ink,.22,.05)
   panel(a-.63,a+.63,4.81,4.97,buff,.17,.38)
   panel(a-.62,a+.62,7.04,7.24,"#82472e",.14,.25)
  }
  for(const [l,r] of [[0,doors[0]-.95],[doors[0]+.95,doors[1]-.95],[doors[1]+.95,W]]){
   panel(l,r,-.9,.42,buff)
   panel(l,r,.42,3.38,glass,-.07,.06)
   panel(l,r,2.52,2.61,ink)
   const count=Math.ceil((r-l)/1.25)
   for(let n=0;n<=count;n++){
    const m=l+(r-l)*n/count
    panel(m-.045,m+.045,.4,3.4,ink)
   }
  }
  for(const m of doors){
   for(const side of [-1,1]){
    const a=m+.95*side
    panel(a-.07,a+.07,-.65,3.4,buff,-.48,1.05)
   }
   panel(m-.95,m+.95,2.55,3.4,glass,-.92)
   const [X,Z]=at(m,0),grade=ground(X,Z)-b.base
   panel(m-.94,m+.94,grade-.13,grade,"#aaa299",-.45,.96)
  }
  for(const a of [.18,W*.414,W*.986])panel(a-.17,a+.17,-.85,4.24,buff,.06,.32)
  panel(.35,W*.397,3.57,4.19,"#f3de9f",.2)
  panel(W*.43,W-.36,3.29,4.18,"#302e2c",.2)
  panel(.43,W*.392,2.64,2.77,"#eee3ce",.65,1.42)
  panel(.43,W*.392,2.43,2.71,"#ded3bc",1.32,.08)
  const [a,g]=at(W*.21,0)
  signs.push({name:"SOUTHSIDE STATION",engraved:true,theme:{tint:"#f4d980"},plaque:b.base+3.86,
   projection:.32,letterHeight:.57,front:{a,c:g,nx:s,nz:c,l:W*.353}})
  // Staggered brick courses above the shop lintel and along the parapet.
  for(let row=0;row<26;row++){
   const y=4.35+row*.158
   if(y>7.57&&y<7.83)continue
   for(let n=0;n<6;n++){
    const l=((n*13+row*7)%41)*.32+(row%2)*.16
    if(l+.3>W||y<7.25&&y>4.7&&[.10,.206,.322,.563,.757,.872].some(f=>Math.abs(l+.15-W*f)<.79))continue
    panel(l,l+.3,y,y+.115,(row+n)%2?"#a06242":"#b5744e",.084,.012)
   }
  }
  // Low planting pocket by the bus stop, clear of both doorway approaches.
  for(let n=0;n<5;n++){
   const [X,Z]=at(W-.94+n*.31,3.68+.12*Math.sin(n*4))
   const y=ground(X,Z)
   box(X,y+.025,Z,.32,.08,.55,yaw,"#73573d")
   for(let j=0;j<10;j++){
    const a=j*2.4+n,r=.06+.019*j
    const x=X+r*Math.cos(a),z=Z+r*Math.sin(a)
    const A=[x-.07,y+.04,z],B=[x+.07,y+.04,z],C=[x+.14*Math.cos(a),y+.29+.16*Math.cos(j*7),z+.15*Math.sin(a)]
    const tint=["#758146","#526830","#948b4a"][j%3]
    tri(A,B,C,tint);tri(B,A,C,tint)
   }
  }
  for(const t of [.2,.65]){
   const [X,Z]=at(W*t,-7)
   box(X,b.eave-.04,Z,1.46,.72,1.18,yaw,"#999d9c")
  }
 }
 replaceDefault(cell,h,{id:"shattuck-43046097",height:8.96,draw,blockedAt})
}
