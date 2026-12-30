// 815 Tennessee. OSM contributors, 14/2621/6333.
// https://www.openstreetmap.org/way/1255852404
// https://data.sfgov.org/resource/3mea-di5p.json?address=815%20TENNESSEE%20ST
// https://www.bdearch.com/815-tennessee-street
// OSM 2024 way v1, ~61.4 m frontage (confidence 2). Same source, no height:
// https://tiles.overturemaps.org/2026-12-16.0/buildings.pmtiles 14/2621/6333
// BDE / Bruce Damonte 2018, 07-08: three brick bays, six upper openings,
// five glazed tiers. 13/15/19: court paving, bench, lights and lobby return
// (confidence 2). Photo ratios, grade, sill, lobby depth and heights estimated
// (confidence 1). No verified public floor plan. Street View unverified.
import {LANTERN} from '../../../characters/look/palette.js'
const id='sf26-30-815-tennessee-1255852404'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const north=frame.position(37.7616371,-122.3894801)
  const south=frame.position(37.7610870,-122.3894261)
  const rear=frame.position(37.7616576,-122.3891330)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.1
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.profile||b.model||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,k)=>{
      const q=ring[(k+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    const reverse=near(ring[edge],south)
    const [x,z]=ring[reverse?(edge+1)%ring.length:edge]
    const [u,v]=ring[reverse?edge:(edge+1)%ring.length]
    const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
    // s south along Tennessee, d west toward the pavement, in metres.
    const at=(s,d)=>[x+s*dx-d*dz,z+s*dz+d*dx]
    const court=16,back=-5,vest=court+3.2,axis=-2.5
    const bays=[[2.4,5.7],[6.5,10.45],[11.25,15.2]]
    const [a,c]=bays[0],mid=(a+c)/2
    // One open street bay and a turn south through the recessed lobby jambs.
    const runs=[
      [0,0,a,0],[c,0,l,0],[.2,0,.2,back],[.2,back,court,back],
      [court,back,court,axis-1],[court,axis+1,court,0],
      [court,back,vest,back],[vest,back,vest,0]
    ]
    // Retain any mapped height. Five occupied bands in Damonte 08.
    if(!(b.height>=13)){b.height=18.5;b.eave=b.base+b.height}
    b.campusArt={id,reverse,streetEdges:new Set([edge]),edgeHall:true,
      splitContact(n,line){
        if(n!==edge)return false
        for(const [s,d,t,e] of runs)line(...at(s,d),...at(t,e))
        return true
      },
      interior(b,{ground,store,offset,solid}){
        const grade=ground(...at(mid,.35))
        b.campusArt.grade=Number.isFinite(grade)?grade:b.base
        if(store&&offset){
          const [bx,bz]=at(10,back+.49),y=offset.y+b.campusArt.grade
          store.add(solid(offset.x+bx,offset.z+bz,4.5,.44,-Math.atan2(dz,dx),y,y+.48,'wall'))
        }
      },
      drawElevation(b,k){
        if(k.i!==edge)return false
        const base=b.campusArt.grade??b.base
        const [px,pz]=at(mid,0)
        b.doors.push({x:px,z:pz,y:base,normal:Math.atan2(-dz,dx),length:c-a,primary:true})
        front(b,{...k,base,wall:k.top},{at,court,back,vest,axis,bays})
        return true
      },
      wall(){}
    }
    return
  }
}

function front(b,k,{at,court,back,vest,axis,bays}){
  const {box,l,base,wall,T,parent}=k
  const [x,z]=at(0,0),[u,v]=at(l,0)
  const angle=-Math.atan2(v-z,u-x),h=wall-base
  const slab=(s,y,d,w,a,t,c)=>{
    const [px,pz]=at(s,d)
    box(px,base+y,pz,w,a,t,angle,c)
  }
  const steel='#30383e',glass='#526978',stone='#ded8c9',wood='#ac6a3c',brick='#af6345'
  const pane=(s,y,w,a,d)=>{
    slab(s,y,d,w,a,.08,steel)
    slab(s,y,d+.05,w-.16,a-.16,.04,glass)
    slab(s,y,d+.09,.055,a,.05,steel)
    slab(s,y+a*.23,d+.09,w,.06,.05,steel)
  }
  const floor=h/5,right=24
  const panes=[]
  slab((vest+right)/2,h/2,back-.1,right-vest,h,.2,stone)
  slab(right-.1,h/2,axis,.2,h,-back,stone)
  function glassSheet(s,d,t,e,y,top){
    const [a,c]=at(s,d),[p,q]=at(t,e)
    const A=[a,base+y,c],B=[p,base+y,q],C=[p,base+top,q],D=[a,base+top,c]
    panes.push(...A,...B,...C,...A,...C,...D)
  }
  // Damonte 13, 15, 19: clear central passage, sidelights, timber return.
  // Lobby is shown open. No inference of public access beyond the vestibule.
  const head=2.72,lintel=4.6,cap=10.2
  slab((vest+.2)/2,h/2,back-.1,vest-.2,h,.2,'#d8d3c6')
  slab(.2,cap/2,back/2,.28,cap,-back,brick)
  slab(vest,head/2,axis,.16,head,-back,wood)
  slab((court+vest)/2,head+.09,axis,vest-court,.18,-back,stone)
  slab(court,(head+h)/2,axis,.28,h-head,-back,wood)
  for(const side of [-1,1]){
    glassSheet(court,axis+side,court,axis+2.5,.05,head)
    for(const j of [1.04,2.45])slab(court,head/2,axis+side*j,.13,head,.08,steel)
    for(const y of [.075,head-.05])slab(court,y,axis+side*1.75,.12,.09,1.5,steel)
  }
  // Paving and sill share a single top, with no painted coplanar overlays.
  for(let i=0;i<16;i++)for(let j=0;j<5;j++)
    slab(i+.5,-.04,-j-.5,.998,.16,.998,['#bbb5ac','#beb9af','#b8b3aa'][(i+2*j)%3])
  slab((court+vest)/2,-.04,axis,vest-court,.16,-back,'#cfc4ac')
  slab(4.05,-.04,.8,3.3,.16,1.6,'#bfbab0')
  slab(10,.26,back+.49,9,.44,.88,'#96603d')
  for(const s of [6.5,10,13.5]){
    slab(s,5.16,axis,.03,.03,-back,steel)
    slab(s,5.1,axis,.09,.09,2.2,LANTERN)
  }
  // Retained masonry screen, not a row of storefront doors (07, 08).
  function run(a,c,y,top,d=.02,t=.38,color=brick){
    slab((a+c)/2,(y+top)/2,d,c-a,top-y,t,color)
  }
  let start=0
  for(const [a,c] of bays){
    run(start,a,0,lintel)
    if(start)run(a,c,0,1.12)
    run(a,c,3.8,3.9,0,.12,steel)
    run(a,c,4.12,4.16,0,.06,steel)
    for(let j=1;j<6;j++)slab(a+(c-a)*j/6,4.25,0,.04,.7,.06,steel)
    start=c
  }
  run(start,court,0,lintel)
  run(0,court,lintel,6)
  start=0
  for(const s of [1.48,4.2,7.05,9.45,11.85,14.24]){
    run(start,s-.51,6,8.2)
    run(s-.57,s+.57,5.9,6,.23,.18,'#784331')
    run(s-.51,s+.51,7.82,7.89,0,.12,steel)
    slab(s,6.91,0,.05,1.82,.1,steel)
    start=s+.51
  }
  run(start,court,6,8.2)
  run(0,court,8.2,cap)
  for(const y of [5.52,8.6,10.08])run(0,court,y,y+.12,.25,.14,'#924f37')
  // Setback apartments above the court. Keep the view into the court open.
  for(let i=0;i<3;i++){
    const top=(i===2?.85:.74)*h,s=(i+.5)*court/3
    if(top<=cap)continue
    slab(s,(top+cap)/2,back+.08,court/3,top-cap,.16,i===2?wood:stone)
    pane(s,cap+(top-cap)*.5,1.75,Math.min(1.65,(top-cap)*.65),back+.23)
  }
  // Tower is glazing, not the street entry. Deep timber perimeter and steel grid.
  for(const s of [court+.24,right-.24])slab(s,h/2,.2,.48,h,.56,wood)
  run(court+.48,right-.48,h-.46,h,.2,.56,wood)
  glassSheet(court+.48,0,right-.48,0,.04,h-.46)
  for(const off of [.53,1.45,2.43,3.55,4.55,6.25,7.47])
    slab(court+off,(h-.46)/2,.08,off===3.55||off===6.25?.21:.068,h-.46,.16,steel)
  for(let j=0;j<5;j++){
    run(court+.48,right-.48,j*floor+.04,j*floor+.26,.1,.2,steel)
    run(court+.48,right-.48,(j+.5)*floor,(j+.5)*floor+.06,.06,.12,steel)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  const glazing=new T.Mesh(geometry,new T.MeshBasicMaterial({
    color:0x547080,transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide
  }))
  glazing.name=id+' glazing'
  parent.add(glazing)
  const pitch=(l-right)/7
  for(let i=0;i<7;i++){
    const s=right+(i+.5)*pitch
    slab(s,h/2,.12,pitch-.015,h,.2,i%3===0?wood:stone)
    for(let j=0;j<5;j++)pane(s,(j+.51)*floor,pitch-.55,floor*.78,.27)
    slab(s-pitch*.45,h/2,.42,.19,h,.43,stone)
  }
  for(const j of [1,3,5])slab((right+l)/2,j*floor-.12,.38,l-right,.24,.55,stone)
  for(const s of [12,13.3]){
    slab(s,-.04,1.5,1.3,.16,2.7,'#bcb9af')
    for(const d of [1.25,1.94])slab(s,.44,d,.065,.8,.065,steel)
    slab(s,.84,1.595,.065,.065,.75,steel)
  }
}
