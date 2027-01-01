// Liberty Island, OpenFreeMap z14 4822/6161, 4096-unit tile coordinates.
// T3 inferred painted fascias, drip edges and folded metal joints.
// Exclude the fort, museum, information center and gift pavilion by shape.
import * as T from "three"
import {sculpture} from "../artGeometry.js"
import {preserved} from "../handmade.js"

const west = ["#d5c7af","#687872","#eee6d4"]
const quay = ["#dedbd0","#566662","#b7c7bf"]
const paths = ["#c9bba5","#786c5b","#ede0c7"]
const outlines = [
  [quay,[[482,2047],[509,2064],[505,2070],[478,2053]]],
  [quay,[[514,2063],[526,2070],[519,2080],[508,2073]]],
  [quay,[[470,1994],[476,1995],[469,2025],[462,2024]]],
  [paths,[[503,1935],[499,1938],[493,1930],[497,1927]]],
  [paths,[[698,1847],[691,1880],[626,1866],[633,1833]]],
  [west,[[108,1825],[177,1780],[194,1806],[125,1851]]],
  [west,[[157,1708],[208,1674],[228,1704],[177,1738]]],
  [west,[[134,1604],[147,1595],[170,1630],[156,1639]]],
  [west,[[220,1670],[223,1669],[232,1683],[219,1691],[210,1677]]],
  [west,[[210,1677],[223,1669],[232,1683],[219,1691]]],
  [west,[[143,1696],[134,1682],[186,1648],[196,1663],[163,1685],[162,1683]]],
  [paths,[[412,1735],[421,1749],[413,1754],[404,1740]]],
  [paths,[[485,1687],[494,1701],[486,1706],[477,1693]]],
  [paths,[[269,1863],[274,1871],[264,1878],[259,1870]]],
  [paths,[[319,1854],[330,1847],[333,1853],[322,1860]]],
  [paths,[[283,1754],[274,1760],[270,1754],[279,1748]]]
]

function available(h,data) {
  return h.rim?.length===1 && h.height>=3 && h.height<=16 &&
    !preserved(h) && !h.claimed && !h.authored && !h.edited && !h.model &&
    !h.campusArt && !h.draw && !h.profile && !h.part && !h.tiered &&
    !h.lift && !h.residence && !h.interior && !h.openings?.length &&
    !h.metadata?.historic && !h.styleInfo?.spec && !h.name && !h.design &&
    (h.detailTier==null || h.detailTier===4) && (h.coverageTier==null || h.coverageTier===4) &&
    !data.authoredSpans?.some(s=>s.matchesSpan?.(h))
}

export function apply(data,frame,key,i,j) {
  if(i!==4822 || j!==6161)return
  const units=4096/frame.span
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!available(h,data))continue
    const ring=h.rim[0]
    const points=ring.map(([x,z])=>[x*units-(i-frame.ox)*4096,z*units-(j-frame.oz)*4096])
    const fit=outlines.find(([,refs])=>refs.length===points.length &&
      refs.every(([u,v])=>points.some(([a,b])=>Math.hypot(a-u,b-v)<.65)))
    if(!fit)continue
    const [[wall,metal,trim],refs]=fit
    const id="liberty-eave-"+refs[0].join("-")
    if(cell.sites.some(s=>s.id===id))continue
    const x=ring.reduce((sum,p)=>sum+p[0],0)/ring.length
    const z=ring.reduce((sum,p)=>sum+p[1],0)/ring.length
    if(!h.nearCoat && !h.metadata?.["building:material"] && !h.glass)h.colour??=wall
    if(!h.nearTile && !h.roofEvidence && !h.roofPhoto && !h.metadata?.roofMaterial)h.tile??=metal
    cell.sites.push({kind:"monument",id,x,z,detailTier:3,
      draw(site,ground,{parent}){
        if(!available(h,data) || h.rim[0]!==ring)return
        const kit=sculpture(x,z,ground)
        const {vertices,rgb,indices,base,block}=kit
        const top=Number.isFinite(h.eave)?h.eave-base:h.pitched?0:h.height
        if(top<3 || top>h.height+1)return
        for(let n=0;n<ring.length;n++){
          const [a,b]=ring[n], [c,d]=ring[(n+1)%ring.length]
          const length=Math.hypot(c-a,d-b)
          if(length<1)continue
          kit.frame((a+c)/2-x,(b+d)/2-z,-Math.atan2(d-b,c-a))
          block(0,top-.16,0,length,.22,.14,metal)
          block(0,top-.045,0,length+.08,.07,.24,trim)
          block(0,top-.28,0,length,.035,.17,trim)
          const bays=Math.ceil(length/(fit[0]===quay?1.65:2.4))
          for(let k=1;k<bays;k++)block(length*(k/bays-.5),top-.16,0,.034,.2,.17,trim)
        }
        if(!indices.length)return
        const geo=new T.BufferGeometry()
        geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3))
        geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3))
        geo.setIndex(indices)
        geo.computeVertexNormals()
        const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
        const mesh=new T.Mesh(geo,mat)
        mesh.position.set(x,base,z)
        mesh.receiveShadow=true
        geo.addEventListener("dispose",()=>mat.dispose())
        parent.add(mesh)
      }
    })
  }
}
