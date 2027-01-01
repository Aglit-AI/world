// Gyeongbokgung court approaches, 37.57788028 N 126.97695677 E.
// Tier 3 inferred plaster and giwa tones. Local z14 vector pack, extent 4096.
// Match complete ground footprints only, excluding the multipart hall and gate.
const courts = [
  [3291,178,3314,178,3313,228,3290,227],
  [3316,117,3317,88,3374,90,3373,119],
  [3552,137,3528,136,3529,115,3552,116],
  [3343,373,3344,348,3387,350,3385,375],
  [3509,382,3553,384,3552,411,3508,409],
  [3402,414,3429,415,3428,456,3400,455]
]

export function apply(data,frame,key,i,j){
  if(i!==13970 || j!==6344 || !(frame.span>0))return
  const seen=new Set(), matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(seen.has(h) || h.rim?.length!==1 || h.rim[0].length!==4)continue
    seen.add(h)
    const points=h.rim[0].map(([x,z])=>[
      (frame.ox-i+x/frame.span)*4096,
      (frame.oz-j+z/frame.span)*4096
    ])
    const row=courts.find(r=>[0,2,4,6].every(k=>
      points.some(([u,v])=>Math.hypot(u-r[k],v-r[k+1])<.2)))
    if(row)matches.set(row,matches.has(row)?null:h)
  }
  for(const [row,h] of matches){
    if(!h || !h.unknown || h.protected || h.authored || h.campusArt ||
       h.model || h.profile || h.part || h.lift || h.residence || h.tiered ||
       h.entryId || h.draw || h.edited || h.measured || h.reviewedShell ||
       h.levels || h.detailTier<=2 || h.coverageTier<=2 || h.glass ||
       h.styleInfo || h.material || h.metadata?.['building:material'] ||
       h.colour || h.nearCoat || h.streetscape?.wallTone || h.tile ||
       h.nearTile || h.roofEvidence || h.roofPhoto || h.roofWarm ||
       h.metadata?.roofMaterial || h.streetscape?.roofTone)continue
    const axial=row[0]>3500
    h.colour=axial?'#99523e':'#d6c6ab'
    h.tile=axial?'#41474c':'#52585a'
  }
}
