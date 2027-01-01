// National Mall victory pavilions. Overture z14 outlines, open on four sides.
// NPS wwii/faqs.htm: Kershaw granite, bronze laurel, 18 ft columns.
// Commons WWII_Memorial_Pacific.jpg: stepped cornice and arch proportions.
// The matching 43 ft crowns supersede the north outline's partial height.
import * as T from 'three'
import {sculpture} from '../artGeometry.js'
import {preserved} from '../handmade.js'

const arches = [
  ['pacific', [[3281,516],[3274,516],[3273,502],[3289,501],[3289,516]]],
  ['atlantic', [[3277,265],[3284,265],[3284,279],[3269,280],[3269,265]]]
]

export function apply(data,{ox,oz,span},key,i,j) {
  if(i!==4685 || j!==6268) return
  const unit=span/4096
  for(const [name,outline] of arches) {
    const id='wwii-'+name+'-pavilion'
    const points=outline.map(([u,v])=>[(i-ox)*span+u*unit,(j-oz)*span+v*unit])
    const corners=points.slice(1)
    const x=corners.reduce((s,p)=>s+p[0]/4,0)
    const z=corners.reduce((s,p)=>s+p[1]/4,0)
    let match, skip=false
    for(const cell of data.cells.values()) {
      if(cell.sites.some(s=>s.id===id)) skip=true
      for(const h of cell.houses) {
        if(Math.hypot(h.x-x,h.z-z)>4) continue
        const ring=h.rim?.[0]
        const on=([a,b],line)=>line.some(([u,v])=>Math.hypot(a-u,b-v)<unit*.25)
        if(match || preserved(h) || h.authored || h.part || h.campusArt ||
           h.reviewedShell || h.tiered || h.drawElevation || h.lift>0 ||
           h.rim?.length!==1 || !ring.every(p=>on(p,points)) ||
           !corners.every(p=>on(p,ring)) ||
           data.authoredSpans?.some(s=>s.matchesSpan?.(h))) skip=true
        else match={cell,h}
      }
    }
    if(skip || !match) continue
    const {cell,h}=match
    cell.sites.push({kind:'monument',id,x,z,authored:true,detailTier:3,draw})
    cell.houses=cell.houses.filter(item=>item!==h)
  }
}

function draw({x,z},ground,{parent},store,offset) {
  const kit=sculpture(x,z,ground,store,offset)
  const {block,face,frame,beam,hoop,contact,grade}=kit
  const stone=0xc9c4bc, edge=0xd9d5cb, bronze=0x46534a
  // Four independent piers leave both crossing axes free down to grade.
  for(const a of [-1,1]) for(const b of [-1,1]) {
    const u=a*2.58,v=b*2.58,low=Math.min(-.3,grade(u,v)-.3)
    block(u,(9.2+low)/2,v,1.74,9.2-low,1.74,stone)
    block(u,(.6+low)/2,v,1.92,.6-low,1.92,edge)
    block(u,6.94,v,1.91,.23,1.91,edge)
    contact(u,v,1.92,1.92,9.2)
    const p=a*1.58,q=b*1.58
    beam([p,low,q],[p,5.49,q],.19,bronze,.16,12)
    contact(p,q,.38,.38,5.49)
    beam([p,5.49,q],[a*.92,6.75,b*.92],.13,bronze,.075)
  }
  // Each spandrel includes its curved soffit and both stone faces.
  for(let side=0;side<4;side++) {
    frame(0,0,side*Math.PI/2)
    const arc=t=>[1.71*Math.cos(t),7+2.1*Math.sin(t)]
    for(let k=0;k<20;k++) {
      const [a,y]=arc(k*Math.PI/20),[b,h]=arc((k+1)*Math.PI/20)
      for(const v of [1.71,3.45])
        face([[a,y,v],[b,h,v],[b,9.2,v],[a,9.2,v]],stone)
      face([[a,y,1.71],[a,y,3.45],[b,h,3.45],[b,h,1.71]],edge)
    }
    contact(0,2.58,3.42,1.74,9.2,0,9.1)
  }
  frame()
  for(const [bottom,top,width,color] of [
    [9.2,9.48,7.06,edge],[9.48,11.73,6.9,stone],
    [11.73,11.92,7.08,edge],[11.92,12.84,6.67,stone],[12.84,13.1,6.78,edge]
  ]) block(0,(bottom+top)/2,0,width,top-bottom,width,color)
  contact(0,0,7.08,7.08,13.1,0,9.2)
  hoop(0,6.75,0,1.3,.135,bronze,Math.PI/2)
  for(let k=0;k<40;k++) {
    frame(0,0,k*Math.PI/20)
    for(const s of [-1,1]) beam([0,6.72,1.3],[.24,6.75,1.3+s*.2],.075,bronze,.01,5)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(kit.vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(kit.rgb,3))
  g.setIndex(kit.indices)
  g.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83})
  const mesh=new T.Mesh(g,mat)
  mesh.position.set(x,kit.base,z)
  mesh.receiveShadow=true
  g.addEventListener('dispose',()=>mat.dispose())
  parent.add(mesh)
}
