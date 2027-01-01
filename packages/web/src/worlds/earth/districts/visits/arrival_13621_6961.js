// Wuyi Square, Fuzhou (26.078383 N, 119.303370 E).
// Tier 3 inference from local Popular footprints, 2026-12-31.
// Wall and roof colours only. Keep the square and its paths open.
const finishes = [
  ['#e0dbcc','#596267'], // small limewashed buildings
  ['#d6d2c7','#515e62'],
  ['#d2c2ad','#89716a'], // long residential blocks
  ['#dfd3bf','#857b71'],
  ['#cad1ce','#747e80'], // broad podiums
  ['#dad6ca','#858681'],
  ['#b9c8cb','#63747c'], // taller blocks
  ['#c7cdca','#737f84']
]

export function apply(data,frame,key,i,j){
  if(i!==13621 || j!==6961 || !(frame.span>0))return
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected || h.authored || h.campusArt || h.model || h.profile ||
       h.part || h.lift || h.residence || h.tiered || h.entryId || h.draw ||
       h.edited || h.measured || h.detailTier<=2 || h.coverageTier<=2 ||
       h.glass || h.styleInfo || h.material || h.metadata?.['building:material'] ||
       h.colour || h.nearCoat || h.streetscape?.wallTone || h.tile || h.nearTile ||
       h.roofEvidence || h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial ||
       h.streetscape?.roofTone)continue
    const ring=h.rim?.[0]
    if(!ring || ring.length<3)continue
    let area=0,longest=0,u=0,v=0
    let [a,b]=ring[ring.length-1]
    for(const [x,z] of ring){
      area+=a*z-b*x
      longest=Math.max(longest,Math.hypot(x-a,z-b))
      u+=x
      v+=z
      a=x
      b=z
    }
    u=frame.ox-i+u/ring.length/frame.span
    v=frame.oz-j+v/ring.length/frame.span
    area=Math.abs(area)/2
    if(!(u>=0 && u<1 && v>=0 && v<1 && area>0))continue
    const family=h.height>=35 ? 6 : area<180 ? 0 : longest*longest>2.6*area ? 2 : 4
    // Group nearby finishes along the approaches to the square.
    const east=(u-.628928)*frame.span
    const south=(v-.905632)*frame.span
    const block=(Math.floor(east/85)+Math.floor(south/65))&1
    const [colour,tile]=finishes[family+block]
    Object.assign(h,{colour,tile})
  }
}
