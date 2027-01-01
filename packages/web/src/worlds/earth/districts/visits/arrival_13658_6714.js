// Qiusong Hall approaches, 30.8607774 N 120.1031772 E.
// Popular OpenFreeMap / OSM z14 outlines, 2026-12-30. Tier 3 inferred finishes.
// No building footprint at the arrival itself.
const outlines = [
  [[500,977],[570,954],[577,901],[636,844],[746,925],[751,942],[750,957],[744,972],[734,989],[716,1003],[543,1060]],
  [[1154,1202],[1268,1250],[1250,1292],[1136,1244]],
  [[1400,1248],[1618,1329],[1615,1384],[1602,1417],[1594,1488],[1600,1551],[1583,1566],[1486,1565],[1443,1554],[1389,1520],[1343,1483],[1297,1431],[1341,1380]],
  [[1995,2394],[2083,2377],[2115,2372],[2116,2402],[2113,2408],[2108,2412],[2091,2419],[2081,2421],[2072,2408],[2061,2411],[2063,2423],[2003,2436]]
]
const finishes = [
  ["#d8d3c5","#515a5c"],
  ["#c5c1b5","#646c70"],
  ["#d3c9b8","#60605d"],
  ["#c2c6c2","#56656c"]
]

export function apply(data,frame,key,i,j){
  if(i!==13658 || j!==6714 || !(frame.span>0))return
  const matches = outlines.map(()=>new Set())
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const ring=h.rim[0]
    const index=outlines.findIndex(points=>points.length===ring.length &&
      points.every(([u,v])=>ring.some(([x,z])=>Math.hypot(
        (frame.ox-i+x/frame.span)*4096-u,
        (frame.oz-j+z/frame.span)*4096-v
      )<.2)))
    if(index>=0)matches[index].add(h)
  }
  matches.forEach((group,k)=>{
    if(group.size!==1)return
    const [h]=group
    if(h.protected || h.authored || h.campusArt || h.model || h.profile ||
       h.part || h.lift || h.residence || h.tiered || h.entryId || h.draw ||
       h.edited || h.measured || h.detailTier<=2 || h.coverageTier<=2 ||
       h.glass || h.styleInfo || h.material || h.metadata?.["building:material"] ||
       h.colour || h.nearCoat || h.streetscape?.wallTone || h.tile || h.nearTile ||
       h.roofEvidence || h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial ||
       h.streetscape?.roofTone)return
    const [colour,tile]=finishes[k]
    Object.assign(h,{colour,tile})
  })
}
