// Eclipse House / The Sebel, 197 London Circuit, Canberra.
// OSM contributors, way 220219605 and entrance 14397455805. OpenFreeMap
// 20261220_080001_pt. RealCommercial sale photos and Colliers frontage
// photos of 197 London Circuit. Bay spacing and clearances fitted to the ring.
import {preserved} from '../handmade.js'
import {mount} from '../tuscanVisit.js'

const ring=[[720,49],[675,69],[638,-11],[678,-29],[699,14],[703,12]]
const id='arrival_14979_9910',clear=2.6
export function apply(data,frame,key,i,j){
  if(i!==14979||j!==9910)return
  const unit=frame.span/4096,X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span
  const points=ring.map(([u,v])=>[X+u*unit,Z+v*unit])
  const matches=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length===6&&points.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.03)))matches.add(h)
  }
  if(matches.size!==1)return
  const [h]=matches
  if(preserved(h)||h.authored||h.campusArt||h.model||h.reviewedShell||h.edited||
    h.part||h.tiered||h.lift||h.hidden||h.profile||h.heritage||h.residence||
    h.rim.length!==1||h.doors?.length||!(h.height>=32&&h.height<=42))return
  const lat=-35.2815302,lon=149.1321473,[a,b]=frame.position(lat,lon)
  const len=Math.hypot(21,43),c=-21/len,s=-43/len
  const [u,v]=points[3],shift=(u-a)*-s+(v-b)*c
  if(Math.abs(shift)>.6)return
  const local=(x,z)=>[(x-a)*c+(z-b)*s,(z-b)*c-(x-a)*s-shift]
  const outline=points.map(p=>local(...p))
  const edges=[]
  function edge([x,z],[u,v]){
    const w=Math.hypot(u-x,v-z)
    edges.push({x:(x+u)/2,z:(z+v)/2,w,angle:-Math.atan2(v-z,u-x)})
  }
  outline.forEach((p,k)=>{
    const q=outline[(k+1)%6]
    if(k!==3)edge(p,q)
    else {edge(p,[clear/2,0]);edge([-clear/2,0],q)}
  })
  const height=h.height,name=h.name||'Eclipse House'
  mount(data,frame,{id,name,height,origin:[lat,lon,c,s],shift:[-s*shift,c*shift],
    anchors:points.map(([x,z])=>[x-a,z-b]),source:'OpenStreetMap'},
    ({entry,room,slab})=>{
      entry(0,0,clear)
      room(name,-1.5,-10.5,41,21)
      slab(0,.35,clear,.7,0)
    },(T,parent)=>build(T,parent,outline,edges,height))
  const art=h.campusArt
  if(art?.id!==id)return
  h.levels=10
  const walk=art.walkAt
  art.walkAt=(u,v)=>{
    const y=walk(u,v)
    if(y!=null)return y
    const [x,z]=local(u,v)
    let inside=false
    outline.forEach(([a,b],i)=>{
      const [c,d]=outline[(i+1)%6]
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
    })
    if(inside)return walk(art.door.x,art.door.z)
  }
  const interior=art.interior
  art.interior=(house,ctx)=>{
    interior(house,ctx)
    const {store,solid,offset}=ctx
    if(!store||!offset)return
    const y=art.walkAt(art.door.x,art.door.z)+offset.y
    for(const e of edges)store.add(solid(art.door.x+c*e.x-s*e.z+offset.x,
      art.door.z+s*e.x+c*e.z+offset.z,e.w/2,.1,e.angle-Math.atan2(s,c),
      y-.35,y+height,'smooth'))
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return edges.some(e=>{
      const a=x-e.x,b=z-e.z,C=Math.cos(e.angle),S=Math.sin(e.angle)
      return Math.abs(a*C-b*S)<=e.w/2&&Math.abs(a*S+b*C)<=.12
    })
  }
}

function build(T,parent,outline,edges,height){
  const stone='#bdbbb4',frame='#3b454c',trim='#c9d0d2',soffit='#bd793b'
  const step=(height-4)/9
  const parts=new Map()
  function bar(e,x,y,z,w,h,d,color){
    const C=Math.cos(e.angle),S=Math.sin(e.angle)
    const m=new T.Matrix4().makeRotationY(e.angle)
    m.scale(new T.Vector3(w,h,d))
    m.setPosition(e.x+x*C+z*S,y,e.z-x*S+z*C)
    if(!parts.has(color))parts.set(color,[])
    parts.get(color).push(m)
  }
  // The positive winding in tile space puts the street on local -Z.
  for(const e of edges){
    const n=Math.max(1,Math.round(e.w/2.15))
    bar(e,0,1.57,0,e.w,3.14,.045,'glass')
    bar(e,0,3.55,0,e.w,.9,.32,stone)
    bar(e,0,2.64,0,e.w,.085,.14,trim)
    for(let k=0;k<=n;k++)bar(e,(k/n-.5)*e.w,1.55,0,.095,3.1,.18,trim)
    if(e.w>5)for(let k=1;k<n;k+=3)
      bar(e,(k/n-.5)*e.w,1.55,.24,.42,3.1,.5,frame)
  }
  const front={x:0,z:0,angle:0}
  // Fully retracted sliding leaves either side of the mapped threshold.
  for(const side of [-1,1]){
    const x=side*clear*.75
    bar(front,x,1.31,.14,clear/2,2.62,.04,'glass')
    bar(front,side*(clear/2+.05),1.31,.14,.09,2.62,.1,frame)
    bar(front,side*(clear/2+.15),1.12,.23,.045,.73,.05,trim)
  }
  bar(front,0,2.89,0,clear,.5,.06,'glass')
  bar(front,0,2.61,0,clear,.1,.23,frame)
  bar(front,0,3.56,0,clear,.92,.32,stone)
  bar(front,0,3.12,.94,7.5,.15,2.1,soffit)
  bar(front,0,3.28,1.99,7.5,.32,.12,frame)
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const deck=new T.ShapeGeometry(shape)
  const finish=new T.MeshLambertMaterial({color:'#847f78',side:T.DoubleSide})
  for(const y of [0,...Array.from({length:9},(_,i)=>4+i*step),height]){
    const floor=new T.Mesh(deck,finish)
    floor.rotation.x=-Math.PI/2
    floor.position.y=y
    parent.add(floor)
  }
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%6],w=Math.hypot(u-x,v-z)
    const e={x:(x+u)/2,z:(z+v)/2,angle:-Math.atan2(v-z,u-x)}
    const bays=Math.max(1,Math.round(w/1.75))
    for(let k=0;k<9;k++){
      const y=4+k*step
      bar(e,0,y+.47,0,w,.94,.29,stone)
      bar(e,0,y+1.81,0,w,1.74,.045,'glass')
      bar(e,0,y+(step+2.68)/2,0,w,step-2.68,.29,stone)
      for(let j=0;j<bays;j++)bar(e,(j/bays-.5)*w,y+1.81,0,.065,1.74,.11,trim)
    }
    bar(e,0,height-.21,-.28,w+.45,.42,.94,frame)
    bar(e,0,height-.04,-.28,w+.45,.12,1.02,stone)
  })
  for(const [color,list] of parts){
    const material=new T.MeshLambertMaterial(color==='glass'?
      {color:'#6997b5',transparent:true,opacity:.42,depthWrite:false}:{color})
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,list.length)
    list.forEach((m,k)=>mesh.setMatrixAt(k,m))
    parent.add(mesh)
  }
}
