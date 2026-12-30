// map-ref: cal-haviland-west · 2026-12-28 · campus model #39, rim 7.
// https://socialwelfare.berkeley.edu/about/haviland-hall
// https://socialwelfare.berkeley.edu/about/haviland-hall/building-safety
// https://socialwelfare.berkeley.edu/sites/default/files/havilandevacuation.jpg
// UC site diagram (asset timestamp Aug 2024, north left), matching path
// 1618. Central hallways and extinguishers documented on each level.
// https://odac.berkeley.edu/wayfinding/campus-buildings/haviland-hall
// North accessible basement door is another level, not this entrance.
// https://socialwelfare.berkeley.edu/sites/default/files/havilandsteps600px.jpg
// https://storage.googleapis.com/giveadmin/filer_public/77/41/7741ef7a-5d30-4c6a-8ca6-92508e673130/give_20_ph.jpg
// West approach and entry lights. No measured interior plan found.
// Partial circulation study only: centreline from the 22 m building width.
// Width, extents, fixtures, seat and finishes estimated. Limit the model
// to the entrance and central crossing. End panels bound this excerpt,
// not surveyed doors. No assigned offices, Commons, lift or library access.
import * as T from 'three'
import {box as solid,createStore,createSolids} from '../../../mechanics/climb/solids.js'
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js'
import {miniature} from './miniatures.js'
import {G} from '../../../core.js'

export function havilandHall(origin,floor,site,yaw){
  const group=new T.Group(),root=new T.Group(),store=createStore()
  const [X,Z]=site(0),base=origin.y+floor
  group.position.set(origin.x+X,base,origin.z+Z)
  group.rotation.y=yaw
  root.rotation.y=-Math.PI/2
  group.add(root)
  group.name='Haviland Hall · west entrance'
  const H=3.24,half=2.05,join=9.35,end=12.55,span=10
  const body=miniature(),lamps=miniature(),box=body.boxAt
  const plaster=0xeee7d6,wood=0x654334,trim=0xa6895a,stone=0xc3b59e
  const rooms=[
    {id:'west',kind:'hall',name:'West entrance',x:-half,z:0,w:2*half,d:join},
    {id:'central',kind:'corridor',name:'Central hallway',x:-span,z:join,w:2*span,d:end-join}
  ]
  const obstacles=[],furniture=[],seats=[]
  const plans=[{id:'1',floorLabel:'F1',building:'campus-slot-39',revision:'west-1',
    source:'https://socialwelfare.berkeley.edu/about/haviland-hall/building-safety',
    estimated:true,partial:true,excerpt:true,trainingEligible:false,y:0,rooms,furniture,
    doors:[[0,0,2.34,0]],features:[{id:'cal-haviland-west',kind:'exit',name:'West steps',
      x:0,z:0,to:[],publicEntry:true,outdoors:true}]}]
  function contact(x,y,z,w,h,d,kind='smooth'){
    const [a,b]=site(-z,x)
    store.add(solid(origin.x+a,origin.z+b,d/2,w/2,yaw,base+y,base+y+h,kind,{noGrip:true}))
    if(kind==='smooth')obstacles.push([x,y,z,w,h,d])
  }
  function slab(x,y,z,w,d){
    box(x,y-.09,z,w,.18,d,stone)
    box(x,H+.08,z,w,.16,d,plaster)
    contact(x,y-.18,z,w,.18,d,'roof')
    contact(x,H,z,w,.16,d,'roof')
    for(let i=.64;i<d;i+=.64)box(x,.001,z-d/2+i,w,.002,.013,0x9c927f)
    for(let i=.64;i<w;i+=.64)box(x-w/2+i,.001,z,.011,.002,d,0x9c927f)
  }
  function wall(x,y,z,w,h,d){
    box(x,y+h/2,z,w,h,d,plaster)
    contact(x,y,z,w,h,d)
    for(const [level,tall,col] of [[.09,.18,wood],[1.02,.065,trim],[3.08,.13,stone]])
      box(x,level,z,w+.025,tall,d+.025,col)
  }
  const circulation=buildCirculation(plans,{slab,wall})
  for(const k of [-1,1]){
    wall(k*(half+.09),0,join/2,.18,H,join)
    wall(k*(half+span)/2,0,join-.09,span-half,H,.18)
    wall(k*(span+.09),0,(join+end)/2,.18,H,end-join)
    // Returns stand inside the original wall and stop at the moving jambs.
    wall(k*(half+1.17)/2,0,.09,half-1.17,H,.18)
    for(const z of [1.2,3.8,6.4,9]){
      box(k*(half-.035),1.58,z,.07,3.16,.23,stone)
      box(k*(half-.055),2.98,z,.11,.14,.33,plaster)
    }
    for(const x of [3,6,9])box(k*x,1.58,end-.025,.24,3.16,.05,stone)
    for(const x of [2.8,6.1,8.8])fixture(k*x,10.95)
  }
  wall(0,0,end+.09,span*2,H,.18)
  box(0,2.99,.095,2.34,.5,.19,plaster)
  // Inset fire cabinet. No interaction or emergency route implied.
  box(-1.99,1.22,5.1,.12,1.08,.7,wood)
  box(-1.92,1.22,5.1,.03,.98,.6,0xd3ccba)
  body.rod(0xae3225,[-1.85,.88,5.1],[-1.85,1.46,5.1],.095)
  box(-1.85,1.52,5.1,.08,.12,.2,0x403d36)
  contact(-1.9,.68,5.1,.25,1.08,.7)
  furniture.push([-1.9,5.1,.25,.7])
  // Bench facing the entrance. Pilot converts local +Z to the seat front.
  const z=end-.39
  for(const x of [-.94,.94])box(x,.21,z,.12,.42,.47,wood)
  for(const dz of [-.18,0,.18])box(0,.425,z+dz,2.46,.09,.164,wood)
  box(0,.75,z+.25,2.46,.59,.075,wood)
  furniture.push([0,z,2.46,.58])
  contact(0,0,z,2.46,1.05,.58)
  seats.push({x:-z,y:0,z:0,yaw:Math.PI/2,width:2.46,height:.47})
  function fixture(x,z){
    box(x,H-.055,z,.55,.11,.65,trim)
    lamps.boxAt(x,H-.135,z,.46,.05,.56,0xfff1cd)
  }
  for(const d of [1.6,4.7,7.8,10.95])fixture(0,d)
  body.mesh(root).userData={estimated:true,glass:false}
  const glow=lamps.mesh(root)
  glow.material.emissive.setHex(0xffebbf)
  glow.userData={lightSource:true,glass:false,estimated:true}
  for(const d of [4.7,10.95]){
    const light=new T.PointLight(0xffeacf,13,8,2)
    light.position.set(0,H-.27,d)
    root.add(light)
  }
  const covers=G.sys.rainCovers??=new Map()
  covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.18,top:H+.16})))
  const locate=(u,v)=>rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d)
  return {group,store,solids:createSolids([store]),floor,seats,sweepEntry:true,havilandWest:true,
    dimensions:{depth:end,half:span,ceiling:H,portico:true,glazedEntry:true,ordinaryShell:false},
    contains:(u,v)=>!!locate(u,v),floorAt:()=>floor,roomName:(u,v)=>locate(u,v)?.name,
    mapAt(u,v){
      const r=locate(u,v)
      if(!r||u>=0)return
      return {name:'Haviland Hall',plans,id:'1',room:r.name,x:v,z:-u,planAngle:Math.PI/2-yaw,
        circulation,obstacles}
    },
    dispose(){
      covers.delete(root)
      group.removeFromParent()
      root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
    }}
}
