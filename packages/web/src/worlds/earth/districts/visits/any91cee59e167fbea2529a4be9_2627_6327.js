// OSM contributors (ODbL), Bowditch shell axes from w431330577.
// https://lrc.berkeley.edu/about-us/rental confirms Shorb House's foyer,
// meeting rooms and kitchen. Its third story lacks a supported shell here.
// https://odac.berkeley.edu/wayfinding/campus-buildings/fox-cottage-2350-bowditch
// https://odac.berkeley.edu/wayfinding/campus-buildings/center-latin-american-studies-2334-bowditch
// 2334 has two levels, accessible main entry and a single-user restroom.
// Partitions, facility positions, stair runs and unsurveyed uses are inferred.
// No surveyed lifts, tenant signs or changes to the exterior.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

const sites=[
 [431330567,5268,22513,3211,22942,3033,21571,.56,3.76],
 [431330577,6460,22242,5610,22414,5449,21135,.66,0],
 [431330591,7705,21963,6561,22203,6381,20822,.43,3.36]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,a,b,d,e,g,h,f,rise] of sites){
  const id='southside/bowditch-south/'+way
  const matches=new Set()
  for(const cell of data.cells.values())for(const host of cell.houses)
   if(host.campusArt?.id===id)matches.add(host)
  if(matches.size!==1)continue
  const [host]=matches,art=host.campusArt
  if(art.mapAt||art.interior||art.walkAt||host.plan||host.mountedFloor||!host.reconstruction)continue
  function corner(lat,lon){
   const [x,z]=frame.position(37.867+lat/1e7,-122.259+lon/1e7)
   return host.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.78)
  }
  const A=corner(a,b),B=corner(d,e),C=corner(g,h)
  if(!A||!B||!C)continue
  const W=Math.hypot(B[0]-A[0],B[1]-A[1]),D=Math.hypot(C[0]-B[0],C[1]-B[1])
  const c=(B[0]-A[0])/W,s=(B[1]-A[1])/W,yaw=-Math.atan2(s,c)
  const world=(x,z)=>[A[0]+x*c-z*s,A[1]+x*s+z*c]
  const local=(x,z)=>[(x-A[0])*c+(z-A[1])*s,(z-A[1])*c-(x-A[0])*s]
  const shorb=way===431330567,entry=W*f,left=entry-1.18,right=entry+1.18
  if(left<3||W-right<1.9||D<10)continue
  const north=way===431330591
  const [dx,dz]=world(entry,0),name=shorb?'Shorb House':north?'2334 Bowditch':'Fox Cottage'
  const plans=[],parts=[],split=D*.5,start=3,end=D-1.9,flight=1.18
  const wallColor=shorb?'#d9c7ab':'#e0dac9'
  const add=(x,z,y,w,d,t,color,kind)=>parts.push({x,z,y,w,d,t,color,kind})
  for(let n=0;n<(rise?2:1);n++){
   const y=n*rise,level=String(n+1),rooms=[],features=[],glazingLines=[]
   const room=(name,x,z,w,d,kind='room')=>rooms.push({name,x,z,w,d,kind,inferred:true})
   const pin=(kind,x,z,label)=>features.push({kind,x,z,name:label,inferred:true})
   const wall=(x,z,w,d)=>add(x,z,y,w,d,(rise||3)-.17,wallColor,'wall')
   const floor=(x,z,w,d)=>add(x,z,y-.12,w,d,.12,n?'#aa805e':'#b99168','floor')
   if(!n){
    floor(W/2,D/2,W-.36,D-.36)
    pin('entrance',entry,0,'Entrance')
   }else{
    floor(left/2,D/2,left-.01,D-.36)
    floor((left+flight+W)/2,D/2,W-left-flight,D-.36)
    floor(left+flight/2,start/2,flight,start)
    floor(left+flight/2,(end+D)/2,flight,D-end)
   }
   room(n?'Landing':shorb?'Foyer':'Hall',left,0,right-left,D,'hall')
   for(const side of [-1,1]){
    const x=side<0?0:right,w=side<0?left:W-right,border=side<0?left:right
    const cut=side<0?split:D-3
    const label=n?(side<0?'Study':'Office'):shorb?(side<0?'Living room / conference':'Dining room / conference'):(side<0?'Meeting room':'Study')
    room(label,x,0,w,cut)
    const washroom=side>0&&!(north&&n)
    room(washroom?(north?'Single-user restroom':'Restroom'):n?'Workroom':shorb?'Kitchen':'Office',x,cut,w,D-cut)
    wall(x+w/2,cut,w,.12)
    // Both floors share open cross passages beyond the stair ends.
    for(const [lo,hi] of [[.18,1.56],[2.94,D-1.74],[D-.42,D-.18]])
     wall(border,(lo+hi)/2,.12,hi-lo)
    if(washroom){
     pin(north?'accessibleRestroom':'restroom',x+w*.53,D-1.45,north?'Single-user restroom':'Restroom')
     add(W-.62,D-.8,y,.64,.72,.46,'#ede9df','wall')
     add(W-.62,D-1.06,y+.46,.56,.18,.33,'#f8f6eb')
     add(W-.67,D-2.5,y,.84,.5,.83,'#78918b','wall')
    }else{
     add(x+w*.48,cut*.49,y+.7,Math.min(3,w*.45),1,.09,'#714938','wall')
     for(const k of [-1,1])add(x+w*.48+k*Math.min(1,w*.16),cut*.49,y,.12,.62,.7,'#573c31')
     add(side<0?.56:W-.56,(cut+D)/2,y,.65,(D-cut)*.55,.88,'#776554','wall')
    }
   }
   if(rise)pin('stairs',left+flight/2,n?end:start,n?'Down':'Up')
   for(const u of shorb?[.09,.24,.31,.45,.52,.68,.88]:rise?[.16,.42,.79]:[.24,.4,.86]){
    if(!n&&Math.abs(u*W-entry)<1.95)continue
    const r=shorb&&u===.88?1.19:shorb?.635:.59
    glazingLines.push([u*W-r,0,u*W+r,0])
   }
   for(let k=1;k<=4;k++)glazingLines.push([W*k/5-.62,D,W*k/5+.62,D])
   for(const u of [0,W])for(const f of [.23,.54,.8])glazingLines.push([u,D*f-.615,u,D*f+.615])
   plans.push({building:id,id:level,floorLabel:level,y,rooms,features,glazingLines,
    doors:n?[]:[[entry,0,shorb?1.88:1.6,0]],windows:[],inferred:true})
  }
  if(rise){
   const count=Math.ceil(rise/.17),run=(end-start)/count
   for(let k=0;k<count;k++){
    const top=rise*(k+1)/count
    add(left+flight/2,start+(k+.5)*run,0,flight,run,top,'#906746','floor')
    add(left+flight-.04,start+(k+.5)*run,top,.07,.07,.86,'#513c32','wall')
    add(left+flight-.04,start+(k+.5)*run,top+.86,.09,run,.09,'#593f33')
   }
   add(left+flight,(start+end)/2,rise,.08,end-start,.92,'#7e5842','wall')
  }
  const draw=host.reconstruction
  let base,grade
  host.reconstruction=(b,ctx)=>{
   draw(b,ctx)
   const {ground,offset,parent,box,visualOnly}=ctx
   const store=offset&&!visualOnly?(parent.userData.climb??=createStore()):null
   const sill=ground(dx,dz)
   if(!visualOnly){grade=sill;base=sill+.082}
   for(const p of parts){
    const [x,z]=world(p.x,p.z),lo=sill+.082+p.y
    box(x,lo+p.t/2,z,p.w,p.t,p.d,yaw,p.color)
    if(store&&p.kind)store.add(solid(offset.x+x,offset.z+z,p.w/2,p.d/2,yaw,offset.y+lo,offset.y+lo+p.t,p.kind))
   }
  }
  art.door={x:dx,z:dz}
  art.mapAt=(a,b,height)=>{
   if(base==null)return
   const [x,z]=local(a,b),y=height+grade-base
   if(x<.1||x>W-.1||z<0||z>D-.1||!Number.isFinite(y)||y<-.6||y>rise+2.4)return
   const plan=plans[rise&&y>rise/2?1:0]
   const r=plan.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
   return {name,plans,id:plan.id,x,z,room:r?.name,planAngle:-yaw,outline:true}
  }
 }
}
