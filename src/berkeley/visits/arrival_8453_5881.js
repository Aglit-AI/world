// Rue Hébert, Grenoble. OpenFreeMap z14 8453/5881, 20261227.
// Wikimedia Commons: Musée de la Résistance et de la Déportation.jpg.
// Two wall levels, zinc-edged dormers and slate break. Tier 3 proportions.
import * as T from 'three'
import {preserved} from '../handmade.js'

const corners = [
  [45.19012791,5.73502421], [45.19022621,5.73529243],
  [45.19010901,5.73538363], [45.19001071,5.73511541]
]
function reserved(b) {
  return preserved(b) || b.authored || b.campusArt || b.model || b.profile ||
    b.edited || b.heritage || b.part || b.lift || b.tiered || b.stepped ||
    b.plan || b.interior || b.claimed || b.owner || b.entry || b.entryId ||
    b.residence || b.openings?.length || b.outlets?.length || b.fittings?.length ||
    b.roofEvidence || b.roofPhoto || b.metadata?.roofShape || b.metadata?.roofMaterial ||
    b.styleInfo?.spec || b.measured || b.detailTier<=3 || b.coverageTier<=3
}

export function apply(data,frame,key,i,j) {
  if(i!==8453 || j!==5881) return
  const points = corners.map(p=>frame.position(...p))
  const id = 'grenoble-hebert-63-1958'
  for(const cell of data.cells.values()) for(const b of cell.houses) {
    if(b.rim?.length!==1 || b.rim[0].length!==4 || reserved(b) ||
       b.shape || b.roofHeight || b.doors?.length || b.design ||
       data.authoredSpans?.some(s=>s.matchesSpan?.(b))) continue
    const ring = b.rim[0]
    const fit = points.map(([x,z])=>ring.find(([a,c])=>Math.hypot(a-x,c-z)<.85))
    if(!fit.every(Boolean) || new Set(fit).size!==4 || cell.sites.some(s=>s.id===id)) continue
    const x = ring.reduce((sum,p)=>sum+p[0]/4,0)
    const z = ring.reduce((sum,p)=>sum+p[1]/4,0)
    // Retain the engine's weatherproof deck, window cuts, swing and contacts.
    b.shape = 'flat'
    b.colour ??= '#e4d8c9'
    b.tile ??= '#525964'
    b.doorType ??= 'glazed'
    cell.sites.push({kind:'monument',id,x,z,detailTier:3,
      draw(site,ground,{parent}) {
        if(reserved(b) || b.rim[0]!==ring || b.shape!=='flat' || !Number.isFinite(b.eave)) return
        crown(parent,fit,b.eave)
      }
    })
    return
  }
}

function crown(parent,ring,top) {
  const slate='#505865', seam='#838b93', stone='#cabca9', iron='#393938'
  const solid=[], colours=[], glass=[]
  function panel(a,b,c,d,ink) {
    const out=ink ? solid : glass
    const tone=ink && new T.Color(ink)
    for(const p of [a,b,c,a,c,d]) {
      out.push(...p)
      if(tone) colours.push(tone.r,tone.g,tone.b)
    }
  }
  const centre=ring.reduce(([x,z],[u,v])=>[x+u/4,z+v/4],[0,0])
  // Interpolate the actual corners so all four hip seams meet.
  const point=([x,z],s,y)=>[(x-centre[0])*s,y,(z-centre[1])*s]
  for(let k=0;k<4;k++) {
    const a=ring[k], b=ring[(k+1)%4]
    const span=Math.hypot(b[0]-a[0],b[1]-a[1])
    const at=(t,s,y)=>point([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],s,y)
    const band=(lo,hi,s,r,ink,l=0,h=1)=>
      panel(at(l,s,lo),at(h,s,lo),at(h,r,hi),at(l,r,hi),ink)
    band(-.16,-.08,1.002,1.017,stone)
    band(-.08,.035,1.017,1.017,iron)
    band(.035,.09,1.017,1,seam)
    band(2.22,2.29,.89,.89,seam)
    band(2.29,2.88,.89,.44,slate)
    if(k!==1) {
      band(.09,2.22,1,.89,slate)
      continue
    }
    // Five bays on the short street elevation. Leave real gaps in the slope.
    let start=0
    for(let n=0;n<5;n++) {
      const t=(n+.5)/5, l=t-.57/span, r=t+.57/span
      band(.09,2.22,1,.89,slate,start,l)
      start=r
      band(.09,.27,1,.991,slate,l,r)
      band(1.93,2.22,.905,.89,slate,l,r)
      for(const u of [l,r]) {
        panel(at(u,.991,.27),at(u,1,.27),at(u,1,1.93),at(u,.905,1.93),slate)
        band(.27,1.93,1,1,stone,u-.045/span,u+.045/span)
      }
      band(.27,1.93,.996,.996,null,l,r)
      band(.27,1.93,1,1,iron,t-.021/span,t+.021/span)
      band(1.42,1.47,1,1,iron,l,r)
      band(.24,.33,1.008,1.008,seam,l,r)
      band(1.84,1.93,1.009,1.009,stone,l,r)
      band(1.93,1.93,1.009,.905,seam,l,r)
    }
    band(.09,2.22,1,.89,slate,start,1)
  }
  panel(...ring.map(p=>point(p,.44,2.88)),slate)
  for(const vertices of [solid,glass]) {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    if(vertices===solid) geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,...(vertices===glass ?
      {color:'#9eb6c6',transparent:true,opacity:.38,roughness:.16,depthWrite:false} :
      {vertexColors:true,roughness:.84})})
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(centre[0],top,centre[1])
    mesh.receiveShadow=true
    geo.addEventListener('dispose',()=>mat.dispose())
    parent.add(mesh)
  }
}
