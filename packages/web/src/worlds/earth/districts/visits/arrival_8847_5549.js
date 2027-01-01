// Míčovna, garden elevation. OSM / OpenFreeMap 20261227.
// The first three bays share a single mapped edge. Keep the surveyed
// returns between the other bays and leave the buttressed south side alone.
import {available, facade} from './mosqueMasonry.js'

const starts = [[1611,4096],[1660,4077],[1676,4070],[1693,4064],
  [1710,4057],[1726,4050],[1742,4043],[1758,4037]]
const stone = '#d4c8b5', lime = '#ede3d2', shadow = '#ab977e', oak = '#553f34'

function elevation(first, kit) {
  const {x,z,u,v,l,base,top,glassSheet,tri,box} = kit
  const h = top-base, count = first===0 ? 3 : 1, width = l/count
  if (!(h>6 && width>4 && width<9)) return false
  const {band} = facade(kit)
  const c = (u-x)/l, s = (v-z)/l
  const p = (a,y,d) => [x+c*a+s*d,base+y,z+s*a-c*d]
  const cap = h-.92
  for (let j=0;j<count;j++) {
    const bay = first+j, mid = width*(j+.5), r = width*.34
    const spring = cap-r-.68, sill = .52
    const glazed = bay>=2 && bay<8
    // A real cut through the elevation, with individual fanlight panes.
    const pier = width/2-r
    for (const side of [-1,1]) {
      band(mid+side*(r+pier/2),cap/2,pier,cap,lime,-.15,.3)
      band(mid+side*(r+.12),spring/2,.24,spring,stone,.06,.23)
    }
    band(mid,sill/2,2*r,sill,shadow,-.08,.38)
    if (glazed) {
      glassSheet(p(mid-r,sill,-.12),p(mid+r,sill,-.12),spring-sill)
      for (let k=-2;k<=2;k++)
        band(mid+k*r/2,(sill+spring)/2,.085,spring-sill,oak,-.06,.14)
      for (let k=1;k<=5;k++)
        band(mid,sill+k*(spring-sill)/5,2*r,.08,oak,-.05,.14)
    } else {
      band(mid,(spring+sill)/2,2*r,spring-sill,stone,-.23,.18)
      band(mid,spring*.52,2*r,.25,shadow,0,.32)
    }
    for (let k=0;k<16;k++) {
      const a = -r+k*r/8, b = a+r/8
      const rise = Math.sqrt(r*r-((a+b)/2)**2)
      const y = spring+rise
      band(mid+(a+b)/2,(cap+y)/2,b-a,cap-y,lime,-.15,.3)
      if (glazed) glassSheet(p(mid+a,spring,-.12),p(mid+b,spring,-.12),rise)
      else band(mid+(a+b)/2,spring+rise/2,b-a,rise,stone,-.23,.18)
      const arc = (t,d) => p(mid+d*Math.cos(t),spring+d*Math.sin(t),.12)
      const t = k*Math.PI/16, w = t+Math.PI/16
      const A=arc(t,r-.14), B=arc(w,r-.14), C=arc(w,r+.25), D=arc(t,r+.25)
      tri(A,B,C,stone)
      tri(A,C,D,stone)
    }
    // Faceted half-columns with plinth, collar and abacus.
    for (const axis of bay===9 ? [mid-width/2,l] : [mid-width/2]) {
      for (let k=0;k<5;k++) {
        const t = (k-2)*Math.PI/5
        box(...p(axis+.32*Math.sin(t),cap/2,.32*Math.cos(t)),.23,cap-.8,.11,
          -Math.atan2(s,c)+t,stone)
      }
      band(axis,.25,1,.5,shadow,.2,.59)
      band(axis,cap-.44,.9,.22,stone,.21,.61)
      band(axis,cap-.16,1.12,.32,lime,.24,.69)
    }
  }
  band(l/2,h-.46,l,.92,stone,0,.52)
  band(l/2,h-.8,l,.14,shadow,.28,.35)
  band(l/2,h-.26,l,.22,lime,.32,.45)
  band(l/2,h-.06,l,.12,'#615952',.4,.52)
  return true
}

export function apply(data,frame,key,i,j) {
  if (i!==8847 || j!==5549) return
  const matches = new Map()
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    const ring = b.rim?.[0]
    if (b.rim?.length!==1 || ![69,70].includes(ring?.length)) continue
    const edges = new Map()
    starts.forEach(([a,d],k)=>{
      const index = ring.findIndex(([x,z])=>Math.hypot(
        (frame.ox-i+x/frame.span)*4096-a,(frame.oz-j+z/frame.span)*4096-d)<.2)
      if (index>=0) edges.set(index,k===0 ? 0 : k+2)
    })
    if (edges.size===8) matches.set(b,edges)
  }
  if (matches.size!==1) return
  const [[b,edges]] = matches
  if (!available(b) || b.campus || b.interior || b.openings || b.glass ||
      b.fittings || b.entryId || b.draw || b.measured || b.lift || b.anchor ||
      b.detailTier<=2 || b.coverageTier<=2 || b.roofEvidence || b.roofPhoto) return
  b.campusArt = {streetEdges:new Set(), drawElevation(_,kit) {
    return edges.has(kit.i) && elevation(edges.get(kit.i),kit)
  }}
  b.protected = b.authored = true
}
