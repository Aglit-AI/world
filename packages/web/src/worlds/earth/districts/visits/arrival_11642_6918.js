// Jaipur, Pink City. OpenFreeMap 20261220_080001_pt, z14 11642/6918.
// T3 inferred lime borders, projecting cornices and painted lozenges.
// Keep the mapped walls, glass, doorways, roof geometry and all physics.
import * as T from 'three'
import {sculpture} from '../artGeometry.js'
import {preserved} from '../handmade.js'

// Surveyed approach strips in tile units. Exclude the palace, observatory
// and Hawa Mahal compounds even when the landmark visits load later.
const strips = [
  [3330,3648,3490,3740], [3440,3718,3670,3806],
  [3230,3800,3740,4020], [3960,3080,4090,3450],
  [3910,3570,4000,3670]
]
const paint = [
  ['#ce8065','#9b4837'], ['#e2a17d','#ad5542'],
  ['#d48c70','#914438'], ['#e3b68b','#b35c43']
]
const lime = '#ffebc5'
function eligible(h) {
  return !preserved(h) && !h.authored && !h.campusArt && !h.model &&
    !h.profile && !h.part && !h.lift && !h.residence && !h.tiered &&
    !h.design && !h.styleInfo?.spec && !h.interior && !h.openings?.length &&
    !h.metadata?.historic && !h.name && h.rim?.length === 1 &&
    h.rim[0].length === 4 && h.height >= 3.6 && h.height <= 18
}

export function apply(data,frame,key,i,j) {
  if(i !== 11642 || j !== 6918) return
  const [ox,oz] = frame.position(26.92429924,75.82512767)
  const [east,south] = frame.position(26.92329924,75.82612767)
  const sx = (east-ox)*360000/67108864
  const sz = (south-oz)*360000*Math.cos(26.92429924*Math.PI/180)/67108864
  for(const cell of data.cells.values()) for(const h of cell.houses) {
    if(!eligible(h) || data.authoredSpans?.some(s=>s.matchesSpan?.(h))) continue
    const ring = h.rim[0]
    const points = ring.map(([x,z])=>[3628.279+(x-ox)/sx,3629.906+(z-oz)/sz])
    const strip = strips.findIndex(([l,t,r,b])=>points.every(([u,v])=>u>=l && u<=r && v>=t && v<=b))
    if(strip < 0) continue
    const x = ring.reduce((a,p)=>a+p[0],0)/4
    const z = ring.reduce((a,p)=>a+p[1],0)/4
    const u = Math.round((x-ox)/sx), v = Math.round((z-oz)/sz)
    const id = 'jaipur-lime-'+u+'-'+v
    if(cell.sites.some(s=>s.id===id)) continue
    const [coat,red] = paint[Math.abs(u+3*v)%paint.length]
    h.colour ??= coat
    h.tile ??= red
    cell.sites.push({kind:'monument',id,x,z,detailTier:3,
      draw(site,ground,{parent}) {
        if(!eligible(h) || h.rim[0]!==ring) return
        const kit = sculpture(x,z,ground)
        const {vertices,rgb,indices,base} = kit
        const top = Number.isFinite(h.eave) ? h.eave-base : h.height
        if(top < 3.3 || top > h.height+2) return
        for(let k=0;k<4;k++) {
          const [a,b] = ring[k], [c,d] = ring[(k+1)%4]
          const len = Math.hypot(c-a,d-b)
          if(len < 3) continue
          const side = ((x-a)*(d-b)-(z-b)*(c-a)) > 0 ? 1 : -1
          kit.frame((a+c)/2-x,(b+d)/2-z,-Math.atan2(d-b,c-a))
          border(kit,len,top,side,red,strip)
        }
        if(!indices.length) return
        const geo = new T.BufferGeometry()
        geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
        geo.setIndex(indices)
        geo.computeVertexNormals()
        const mat = new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92})
        const mesh = new T.Mesh(geo,mat)
        mesh.position.set(x,base,z)
        mesh.receiveShadow = true
        geo.addEventListener('dispose',()=>mat.dispose())
        parent.add(mesh)
      }
    })
  }
}

function border({block,face},length,top,side,red,strip) {
  const y = top-.23
  block(0,y,0,length,.31,.09,red)
  block(0,y+.14,side*.06,length,.075,.24,lime)
  block(0,y-.14,side*.04,length,.04,.115,lime)
  const bays = Math.min(24,Math.max(1,Math.round(length/(strip===0?2.8:2.15))))
  const span = length/bays
  for(let n=0;n<bays;n++) {
    const mid = (n+.5)*span-length/2
    const dot = (u,v)=>[mid+u,y+v,side*.052]
    face([dot(-.14,0),dot(0,.092),dot(.14,0),dot(0,-.092)],lime)
    for(const dir of [-1,1]) {
      const end = dir*(span/2-.11)
      face([dot(dir*.19,0),dot(end,.036),dot(end,-.036)],lime)
      block(mid+end,y-.06,side*.075,.09,.25,.16,red)
    }
  }
}
