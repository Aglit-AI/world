// Dom Technika, Gdańsk. Fotopolska 302588 (Wikimedia Commons).
// Overture supplies the perimeter, height and four floors. Relief depths
// and bay spacing are inferred. Keep entrances and glass in district.js.
import * as T from 'three'
import {sculpture} from '../artGeometry.js'
import {preserved} from '../handmade.js'

const shell='overture-071e9230-269c-4290-a665-2fcae528b1c6'
const id='dom-technika-gdansk-fascia'
function free(h){
  return !preserved(h)&&!h.authored&&!h.campusArt&&!h.model&&!h.edited&&
    !h.profile&&!h.part&&!h.lift&&!h.residence&&!h.tiered&&!h.heritage&&
    !h.reviewedShell&&!h.interior&&!h.openings?.length&&!h.styleInfo?.spec
}

export function apply(data,frame,key,i,j){
  if(i!==9040||j!==5232)return
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.id!==shell||!free(h)||h.design||h.shape||h.roofHeight||h.fittings?.length||
       h.rim?.length!==1||h.levels!==4||Math.abs(h.height-15.22)>.5||
       cell.sites.some(s=>s.id===id))continue
    const {x,z,rim:[ring]}=h
    const faces=[]
    for(let k=0;k<ring.length;k++){
      const [a,b]=ring[k], [c,d]=ring[(k+1)%ring.length]
      const length=Math.hypot(c-a,d-b)
      // East and south elevations meeting at the exposed southeast corner.
      if(length<32||length>49)continue
      const side=(x-a)*(d-b)>(z-b)*(c-a)?1:-1
      if(side*(b-d)>.8*length||side*(c-a)>.8*length)
        faces.push([(a+c)/2-x,(b+d)/2-z,-Math.atan2(d-b,c-a),side,length])
    }
    if(faces.length!==2)continue
    h.pitched=false
    h.shape='flat'
    h.design='glass'
    h.colour??='#864e3d'
    h.tile??='#777572'
    if(!h.doorType||h.doorType==='unknown')h.doorType='glazed'
    cell.sites.push({kind:'monument',id,x,z,detailTier:3,
      draw(site,ground,{parent}){
        if(!free(h)||h.rim[0]!==ring||h.design!=='glass')return
        const kit=sculpture(x,z,ground)
        const base=Number.isFinite(h.base)?h.base:kit.base
        const top=Number.isFinite(h.eave)?h.eave-base:h.height
        if(!(top>13&&top<17))return
        for(const [dx,dz,yaw,side,len] of faces){
          kit.frame(dx,dz,yaw)
          const band=(u,y,out,w,height,depth,color)=>
            kit.block(u,y,side*out,w,height,depth,color)
          const concrete='#a09b8c',edge='#c4bfb1'
          band(0,top-.32,.29,len+.3,.96,.62,concrete)
          band(0,top+.17,.32,len+.38,.07,.7,edge)
          band(0,3.83,.84,len+.8,.64,1.72,concrete)
          for(let row=1;row<3;row++){
            const y=3.95+row*(top-.82-3.95)/3
            band(0,y,.22,len,.84,.26,'#814838')
            band(0,y-.43,.27,len,.09,.4,edge)
          }
          const count=Math.round(len/2.8)
          for(let n=0;n<count;n++){
            const u=len*((n+.5)/count-.5)
            band(u,3.56,1.71,.27,.24,.25,'#be995c')
            band(u,top-.72,.64,.21,.25,.18,edge)
          }
        }
        const geo=new T.BufferGeometry()
        geo.setAttribute('position',new T.Float32BufferAttribute(kit.vertices,3))
        geo.setAttribute('color',new T.Float32BufferAttribute(kit.rgb,3))
        geo.setIndex(kit.indices)
        geo.computeVertexNormals()
        const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9})
        const mesh=new T.Mesh(geo,mat)
        mesh.position.set(x,base,z)
        mesh.receiveShadow=true
        geo.addEventListener('dispose',()=>mat.dispose())
        parent.add(mesh)
      }
    })
  }
}
