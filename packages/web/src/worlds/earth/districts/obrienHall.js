// O'Brien Hall #54 and O'Brien Breezeway #77, checked 2026-12-28.
// Berkeley Campus Space Resources Survey, revised August 1981, sheet 1.6.5:
// https://digicoll.lib.berkeley.edu/nanna/record/265180/files/berkeley_space_plan_v2_1.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=57
// 2F corridor, south stair and lift shaft. Scale 50 ft, registered on the
// surveyed shared edge. Current partitions, finishes and heights estimated.
// https://odac.berkeley.edu/wayfinding/campus-buildings/obrien-hall
// https://odac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-2/buildings-2/OBrien-Building.jpg?itok=3nhEUcac
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-2/buildings-2/OBrien-Building2.jpg?itok=nRZCbH33
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-2/buildings-2/OBrien-Entrance.jpg?itok=7nKQauWb
// ODAC confirms automatic openers, push plates and elevator waiting space.
// Modern four leaves, canopy and glazed display wall from undated ODAC views.
// Entry path from model.json. No claim of current access past the waiting area,
// elevator rides, stairs, or the McLaughlin boundary. Street View unverified.
import * as T from 'three'
import {box as solid} from '../../../mechanics/climb/solids.js'
import {LANTERN} from '../../../characters/look/palette.js'

const hall="O'Brien Hall",link="O'Brien Breezeway",id='cal-obrien-east'
const east=-99.4,north=-233.3,yaw=Math.atan2(9.6,-2.8),c=Math.cos(yaw),s=Math.sin(yaw)
const at=(x,z)=>[east+c*x+s*z,north-s*x+c*z]
const local=(x,z)=>[c*(x-east)-s*(z-north),s*(x-east)+c*(z-north)]
const seam=Math.hypot(.9,3),south=-Math.hypot(6.3,21.6)
const bronze='#533e36',cream='#e4dcc7',steel='#838884',blue='#284c73',umber='#846653'
export function obrienSite(b){
  if(b.name===hall&&b.x===-110.6&&b.z===-257.9)return 'hall'
  if(b.name===link&&b.x===-99.2&&b.z===-223.3)return 'link'
}
export function obrienEntry(b,site,parent,offset,store,ground,box){
  const bridge=site==='link',floor=ground(east,north)+.12
  const owns=i=>bridge?(i===4||i===5||i===6):i===4
  // The two surveyed shells share the same 5.1 m edge. Both return
  // walls terminate at the landing. Keep their scanned upper faces.
  const fit={owns,bottom:floor+3.25}
  if(!bridge)return fit
  const base=offset.y+floor
  const group=new T.Group()
  group.position.set(east,floor,north)
  group.rotation.y=yaw
  parent.add(group)
  const cube=new T.BoxGeometry()
  const glass=new T.MeshStandardMaterial({color:0xa8c9d1,transparent:true,opacity:.23,depthWrite:false,roughness:.17})
  const metal=new T.MeshStandardMaterial({color:bronze})
  const handle=new T.MeshStandardMaterial({color:steel})
  function mesh(root,x,y,z,w,h,d,mat){
    const m=new T.Mesh(cube,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m)
    return m
  }
  const obstacles=[],footprints=[],doors=[],features=[],poses=[]
  const rooms=[
    {id:id+'-bridge',name:link,x:south,z:-5,w:seam-south,d:5,kind:'hall',estimated:true},
    {id:id+'-waiting',name:'Elevator lobby',x:seam,z:-3.55,w:10.4-seam,d:3.55,kind:'hall',estimated:true}
  ]
  const plans=[{building:id,id:'2',floorLabel:'2',revision:1,y:0,rooms,footprints,doors,features,
    source:'https://digicoll.lib.berkeley.edu/record/265180',estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',furniture:[],stairs:[],windows:[],lifts:[],screens:[],cuts:[]}]
  function part(x,z,w,d,lo,hi,color,kind){
    const [a,v]=at(x,z)
    if(color==='glass')mesh(group,x,(lo+hi)/2,z,w,hi-lo,d,glass)
    else if(color)box(a,floor+(lo+hi)/2,v,w,hi-lo,d,yaw,color)
    if(!kind)return
    store.add(solid(a+offset.x,v+offset.z,w/2,d/2,yaw,base+lo,base+hi,kind,
      {noGrip:true,crossbar:lo>2&&kind==='wall'}))
    if(kind!=='wall'||lo>2||hi<=0)return
    for(const r of rooms){
      const l=Math.max(x-w/2,r.x),u=Math.min(x+w/2,r.x+r.w)
      const m=Math.max(z-d/2,r.z),n=Math.min(z+d/2,r.z+r.d)
      if(l>=u||m>=n)continue
      obstacles.push([(l+u)/2,lo,(n+m)/2,u-l,hi-lo,n-m])
      footprints.push({kind:'partition',points:[[l,m],[u,m],[u,n],[l,n]]})
    }
  }
  function slab(l,u,m,n){
    for(const y of [0,3.45])part((l+u)/2,(m+n)/2,u-l,n-m,y-.2,y,y?cream:'#ac927c','roof')
    for(let x=l+.7;x<u;x+=.7)part(x,(m+n)/2,.009,n-m,0,.003,umber)
  }
  slab(south,seam,-5.03,.05)
  slab(seam,10.4,-3.65,.12)
  // Glazed east curtain and bronze framing. The measured west perimeter
  // abuts the lower court building and keeps its original contact.
  for(const [l,u] of [[south,-2],[2,seam]]){
    part((l+u)/2,0,u-l,.07,-.04,3.25,'glass','wall')
    for(let x=l;x<u;x+=1.32)part(x,0,.075,.12,0,3.25,bronze)
    for(const y of [.08,1.05,2.52])part((l+u)/2,0,u-l,.12,y,y+.065,bronze)
  }
  part(0,0,4,.09,2.48,3.25,'glass','wall')
  part(0,0,4.16,.16,2.46,2.56,bronze)
  for(const x of [-2,0,2])part(x,0,.07,.14,0,3.25,bronze,'wall')
  for(const x of [-2.16,2.16]){
    part(x,.09,.18,.11,.87,1.12,blue)
    part(x,.155,.13,.025,.91,1.08,steel)
  }
  for(let i=-12;i<=12;i++){
    const x=i*.22,y=3.04-.27*(i/12)**2
    part(x,1.05,.221,2.2,y,y+.085,steel,'roof')
    part(x,2.15,.221,.065,y-.06,y+.08,bronze)
  }
  for(const x of [-1,1]){
    const key=x<0?id:id+'-north', [a,v]=at(x,0)
    b.doors.push({x:a,z:v,id:key,y:floor,length:1.93,normal:yaw,primary:x<0,glazedEntry:true})
    doors.push([x,0,1.93,0])
    features.push({id:key,name:'East walk',kind:'exit',publicEntry:true,outdoors:true,x,z:0,to:[]})
    for(const k of [-1,1]){
      const leaf=new T.Group(),hinge=x+k*.96
      leaf.position.x=hinge;group.add(leaf)
      for(const t of [.05,.91])mesh(leaf,-k*t,1.23,0,.095,2.46,.087,metal)
      for(const y of [.09,1.04,2.36])mesh(leaf,-k*.48,y,0,.81,.18,.09,metal)
      mesh(leaf,-k*.48,1.23,0,.81,2.26,.028,glass)
      for(const j of [-1,1])mesh(leaf,-k*.83,1.04,j*.08,.046,.38,.06,handle)
      const q=solid(0,0,.48,.052,yaw,base,base+2.46,'smooth',{noGrip:true,sweepRadius:2})
      function move(t){
        leaf.rotation.y=k*t*1.56
        q.c=Math.cos(yaw+leaf.rotation.y);q.s=Math.sin(yaw+leaf.rotation.y)
        const [a,v]=at(hinge,0)
        q.x=offset.x+a-k*.48*q.c;q.z=offset.z+v+k*.48*q.s
      }
      move(0);store.add(q);poses.push(move)
    }
  }
  doors.push([seam,-1.85,0,3.1])
  part(seam,-4.27,.18,1.56,0,3.25,cream,'wall')
  part(seam,-.12,.18,.36,0,3.25,cream,'wall')
  part(seam,-1.89,.18,3.18,2.63,3.25,cream,'wall')
  part(6.76,-3.55,7.28,.16,0,3.25,cream,'wall')
  part(6.76,0,7.28,.16,0,3.25,cream,'wall')
  part(10.4,-1.78,.16,3.56,0,3.25,cream,'wall')
  // Closed lift face at the shaft shown on sheet 1.6.5. No false lift link.
  for(const k of [-1,1])part(8.02+k*.44,-.117,.868,.07,0,2.24,steel)
  part(8.02,-.12,1.95,.12,2.24,2.36,bronze)
  part(6.86,-.14,.14,.07,.92,1.19,bronze)
  part(6.86,-.185,.063,.024,1.05,1.11,LANTERN)
  for(const x of [-18,-13,-8,-3,1]){
    part(x,-4.73,3.55,.12,.57,2.34,blue,'wall')
    for(let j=0;j<5;j++)part(x-1.33+j*.66,-4.65,.57,.035,.79,1.95,j%2?cream:steel)
  }
  for(const x of [-19,-14,-9,-4,1,6,9]){
    part(x,-1.92,1.22,.26,3.16,3.25,LANTERN)
    const light=new T.PointLight(0xffedca,9,6,2)
    light.position.set(x,3.07,-1.92);group.add(light)
  }
  const point=(x,z)=>local(x-offset.x,z-offset.z)
  function locate(x,z,y){
    if(Math.abs(y-base)>1.42)return
    const [u,v]=point(x,z)
    if(v>=0)return
    const room=rooms.find(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d)
    if(room)return {room,u,v}
  }
  // Shared by both original footprint checks in the campus path sampler.
  fit.free=(x,z)=>{
    const [u,v]=local(x,z)
    if(!rooms.some(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d))return false
    return !obstacles.some(([a,,b,w,,d])=>Math.abs(u-a)<w/2&&Math.abs(v-b)<d/2)
  }
  let t=0,last=performance.now()
  Object.defineProperty(b,'mountedFloor',{configurable:true,value:{
    surface(x,z,y){if(locate(x,z,y))return base},
    mapAt(x,z,y){
      const p=locate(x,z,y)
      if(p)return {name:hall,building:id,id:'2',room:p.room.name,x:p.u,z:p.v,
        planAngle:-yaw,plans,obstacles,outline:true,partial:true,estimated:true}
    },
    update(x,z,y){
      const [u,v]=point(x,z),now=performance.now(),dt=Math.min(.08,(now-last)/1000)
      last=now
      const near=Math.abs(y-base)<1.7&&Math.abs(u)<3&&Math.abs(v)<3.75
      const next=Math.max(0,Math.min(1,t+(near?dt:-dt)/.43))
      if(next===t)return
      t=next
      for(const pose of poses)pose(t*t*(3-2*t))
    }
  }})
  return fit
}
