// Inari approach, z14 14371/6491. Local Popular geography, OSM-derived
// outlines checked 2026-12-30. Metres east and south of the shrine arrival.
// Tier 3 inferred plaster, timber and tile finishes only. Leave the station,
// first torii shops, shrine precinct models and pond pavilion to their owners.
const rows = [
  // North return behind the pharmacy and clinic
  ['#dbccae','#49494b',[-122,-32,-109,-32,-109,-26,-122,-26]],
  ['#e8dfce','#555657',[-103,-18,-103,-31,-91,-31,-91,-18]],
  ['#9d7960','#43464c',[-108,-38,-99,-38,-99,-33,-123,-33,-123,-37]],
  ['#c6b39a','#51545a',[-98,-46,-92,-46,-92,-38,-98,-38]],
  // Station-side row
  ['#dfd8ca','#656368',[-130,-36,-130,-30,-158,-31,-158,-37]],
  ['#b69b7c','#48474b',[-131,-44,-131,-38,-142,-38,-142,-44]],
  ['#725342','#42444b',[-139,-52,-130,-53,-130,-45,-139,-45]],
  ['#dac8b0','#555457',[-140,-53,-141,-47,-147,-47,-147,-53]],
  ['#ba9675','#474952',[-152,-54,-151,-45,-160,-45,-160,-54]],
  // South of the station forecourt
  ['#e6dece','#646264',[-118,52,-118,46,-106,46,-105,52]],
  ['#ad8769','#464850',[-105,53,-105,58,-122,59,-122,53]],
  ['#d6c5ab','#53545a',[-104,58,-104,53,-87,53,-87,58]]
]

export function apply(data,frame,key,i,j){
  if(i!==14371 || j!==6491)return
  const [x,z]=frame.position(34.96711483,135.77232414)
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const [p]=h.rim[0]
    if(p && Math.abs(p[0]-x+125)<43 && Math.abs(p[1]-z)<64)hosts.add(h)
  }
  for(const [colour,tile,points] of rows){
    const matches=[...hosts].filter(({rim:[ring]})=>{
      if(ring.length*2!==points.length)return false
      for(let n=0;n<points.length;n+=2){
        if(!ring.some(([u,v])=>Math.hypot(u-x-points[n],v-z-points[n+1])<0.85))return false
      }
      return true
    })
    if(matches.length!==1)continue
    const [h]=matches
    if(h.protected || h.authored || h.campusArt || h.model || h.profile ||
       h.part || h.lift || h.residence || h.tiered || h.entryId || h.draw ||
       h.edited || h.measured || h.detailTier<=2 || h.coverageTier<=2 ||
       h.glass || h.styleInfo || h.material || h.metadata?.['building:material'])continue
    if(!h.colour && !h.nearCoat && !h.streetscape?.wallTone)h.colour=colour
    if(!h.tile && !h.nearTile && !h.roofEvidence && !h.roofPhoto && !h.roofWarm &&
       !h.metadata?.roofMaterial && !h.streetscape?.roofTone)h.tile=tile
  }
}
