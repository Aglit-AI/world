// ACT Law Courts. OpenStreetMap contributors, relation 19632020, outer 1431950792.
// Lyons / Peter Bennett, https://www.lyonsarch.com.au/project/act-law-courts/
// Entry glazing, projecting fascia and stone returns. Dimensions fitted to the
// December 27 OpenFreeMap shell. Keep the courtyard and both adjoining wings.
import {preserved} from '../handmade.js'
import {mount} from '../tuscanVisit.js'

const id='arrival_14978_9909'
const pins=[ // z14 projections of 13161967515, 13161967517, 13161967406, 2411791155
  [3921.39,3902.73],[3925.31,3897.55],[3944.64,3842.08],[3851.23,3965.05]
]
function inside(r,x,z){
  let hit=false
  r.forEach(([a,b],i)=>{
    const [c,d]=r[(i+1)%r.length]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  })
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==14978||j!==9909)return
  const unit=frame.span/4096,X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span
  const point=([u,v])=>[X+unit*u,Z+unit*v]
  const anchors=[[3894,4108],[3884,3919],[3918,3908],[3942,3875],[4034,3818],[4050,3923]].map(point)
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===2&&h.rim[0].length===47&&h.rim[1].length===4&&
      anchors.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(u-x,v-z)<.04)))hosts.add(h)
  }
  if(hosts.size!==1)return
  const [h]=hosts
  if(preserved(h)||h.authored||h.edited||h.reviewedShell||h.hidden||h.model||h.campusArt||
    h.part||h.profile||h.residence||h.heritage||h.tiered||h.lift||h.doors?.length||
    !(h.height>=24&&h.height<=26))return
  const lat=-35.2806543,lon=149.1274813,[a,b]=frame.position(lat,lon)
  const local=([x,z])=>[x-a,z-b]
  const rings=h.rim.map(r=>r.map(local)),edges=[],doors=[]
  for(const ring of rings)ring.forEach(([x,z],k)=>{
    const [u,v]=ring[(k+1)%ring.length],w=Math.hypot(u-x,v-z)
    if(w>.01)edges.push({x,z,w,c:(u-x)/w,s:(v-z)/w,holes:[],outer:ring===rings[0]})
  })
  for(const pin of pins){
    const [x,z]=local(point(pin))
    let best
    for(const e of edges){
      if(!e.outer)continue
      const t=(x-e.x)*e.c+(z-e.z)*e.s,d=Math.abs((x-e.x)*e.s-(z-e.z)*e.c)
      if(t>1&&t<e.w-1&&d<.65&&(!best||d<best.d))best={e,t,d}
    }
    if(!best)return
    const {e,t}=best
    const door={x:e.x+t*e.c,z:e.z+t*e.s,t,normal:Math.atan2(e.s,-e.c)}
    doors.push(door)
    e.holes.push(door)
  }
  const walls=[]
  for(const e of edges){
    let start=0
    for(const {t} of e.holes.sort((p,q)=>p.t-q.t)){
      if(t-start<1)return
      walls.push({...e,start,end:t-1})
      start=t+1
    }
    walls.push({...e,start,end:e.w})
  }
  const name=h.name||'ACT Law Courts',height=h.height
  mount(data,frame,{name,id,height,origin:[lat,lon,1,0],anchors:anchors.map(local),source:'OpenStreetMap'},
    ({entry,slab})=>{
      for(const d of doors){entry(d.x,d.z,2);slab(d.x,d.z,1.5,1.5,0)}
    },(T,parent)=>draw(T,parent,rings,walls,edges,height))
  const art=h.campusArt
  if(art?.id!==id)return
  art.door.normal=doors[0].normal
  const interior=art.interior,walk=art.walkAt,plan=art.plans[0]
  plan.doors.forEach((d,k)=>{d[3]=doors[k].normal})
  plan.footprints=walls.map(({x,z,c,s,start,end})=>({kind:'partition',
    points:[[start,-.1],[end,-.1],[end,.1],[start,.1]].map(([t,n])=>[x+c*t+s*n,z+s*t-c*n])}))
  const within=(x,z)=>inside(rings[0],x,z)&&!inside(rings[1],x,z)
  art.walkAt=(x,z)=>walk(x,z)??(within(x-a,z-b)?walk(art.door.x,art.door.z):undefined)
  art.blockedAt=(u,v)=>walls.some(({x,z,c,s,start,end})=>{
    const dx=u-a-x,dz=v-b-z,t=dx*c+dz*s
    return t>=start&&t<=end&&Math.abs(dx*s-dz*c)<=.11
  })
  art.interior=(house,ctx)=>{
    const first=house.doors.length
    interior(house,ctx)
    doors.forEach((d,k)=>{house.doors[first+k].normal=d.normal})
    const {store,offset,solid}=ctx
    if(!store||!offset)return
    const floor=house.doors[first].y+offset.y
    for(const {x,z,c,s,start,end} of walls){
      const t=(start+end)/2
      store.add(solid(offset.x+a+x+c*t,offset.z+b+z+s*t,(end-start)/2,.1,
        -Math.atan2(s,c),floor-.4,floor+height,'smooth'))
    }
  }
  art.mapAt=(u,v,y)=>{
    const x=u-a,z=v-b
    if(within(x,z)&&y>=-.55&&y<=3.45)return {name,plans:art.plans,obstacles:[],id:'PT',room:name,x,z,planAngle:0,outline:true}
  }
}

function draw(T,parent,rings,walls,edges,height){
  const shape=new T.Shape(rings[0].map(([x,z])=>new T.Vector2(x,-z)))
  shape.holes.push(new T.Path(rings[1].map(([x,z])=>new T.Vector2(x,-z))))
  const deck=new T.ShapeGeometry(shape)
  for(const y of [0,height-.32]){
    const mesh=new T.Mesh(deck,new T.MeshStandardMaterial({color:y?0x858682:0xd1c6b3,side:T.DoubleSide}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=y
    parent.add(mesh)
  }
  const stone=0xcbbba5,trim=0x383b3a,ivory=0xe1d6c4,glass=0x90b9c0
  const parts=new Map(),dummy=new T.Object3D()
  function box(e,t,n,y,w,d,h,color){
    if(w<=.001)return
    dummy.position.set(e.x+e.c*t+e.s*n,y,e.z+e.s*t-e.c*n)
    dummy.rotation.y=-Math.atan2(e.s,e.c)
    dummy.scale.set(w,h,d)
    dummy.updateMatrix()
    if(!parts.has(color))parts.set(color,[])
    parts.get(color).push(dummy.matrix.clone())
  }
  for(const e of walls){
    const w=e.end-e.start,t=e.start+w/2
    if(!e.holes.length){
      box(e,t,0,height/2-.25,w,.2,height+.5,stone)
      continue
    }
    const count=Math.ceil(w/1.55)
    box(e,t,0,-.24,w,.2,.48,trim)
    box(e,t,0,3.8,w,.055,7.6,glass)
    for(let k=0;k<=count;k++)box(e,e.start+k*w/count,0,3.8,.08,.21,7.6,trim)
    for(const y of [.12,2.9,4.1,7.5])box(e,t,0,y,w,.19,.11,trim)
  }
  for(const e of edges){
    const mid=e.w/2
    box(e,mid,0,height-.12,e.w,.4,.24,ivory)
    if(!e.holes.length)continue
    box(e,mid,0,(height+7.6)/2,e.w,.24,height-7.6,stone)
    const projection=e.holes.length===2?2.6:.8
    box(e,mid,projection/2,7.65,e.w,projection+.3,.3,ivory)
    box(e,mid,projection,8.43,e.w,.18,1.65,ivory)
    for(let t=.35;t<e.w;t+=1.5)box(e,t,projection*.75,7.47,.19,.19,.06,0xffe4ac)
    for(const {t} of e.holes){
      box(e,t,0,5.25,2,.06,4.7,glass)
      box(e,t,0,2.92,2,.22,.14,trim)
      // Open sliding leaves tucked behind the fixed sidelights.
      for(const sign of [-1,1]){
        box(e,t+sign*1.49,-.12,1.425,.98,.045,2.85,glass)
        box(e,t+sign*1.025,-.12,1.425,.05,.08,2.85,trim)
      }
    }
  }
  const cube=new T.BoxGeometry()
  for(const [color,ms] of parts){
    const material=new T.MeshStandardMaterial(color===glass?
      {color,transparent:true,opacity:.36,depthWrite:false,roughness:.16}:{color})
    const mesh=new T.InstancedMesh(cube,material,ms.length)
    ms.forEach((m,i)=>mesh.setMatrixAt(i,m))
    parent.add(mesh)
  }
}
