// EFTO-4249 · Southside, Bancroft rear court. OSM contributors, ODbL.
// Esri World Imagery, 37.868135,-122.26019. Page & Turnbull, 2462
// Bancroft Way, figures 1 and 6–13 show the bank and Sather Lane,
// not the court elevations. Never copy the bank's openings here.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

// Offset pairs follow durantBuildings.js. Keep the stock shell until the
// whole elevation and the positions of pedestrian openings are established.
const court=[
  {way:431330556,ring:[[11047,-13206],[11245,-11674],[10870,-11596],[10672,-13128]],
    // Brown low roof. Southwest return and all wall openings unresolved.
    shell:null},
  {way:431330592,ring:[[11527,-10824],[11623,-10856],[12066,-10935],[11947,-11867],[11408,-11756]],
    // Cars in the aerial. Confirm whether this is still a building.
    shell:null}
]

function stock(h){
  return !preserved(h)&&!h.authored&&!h.owner&&!h.claimed&&!h.reserved&&
    !h.measured&&!h.surveyHeight&&!h.reviewedShell&&!h.reconstruction&&
    !h.heritage&&!h.styleInfo?.spec&&!h.mappedCanopy&&!h.mappedPost&&
    !h.planOnly&&!h.colonnade&&!h.draw&&!h.model&&!h.campusArt&&!h.hidden&&
    !h.edited&&!h.part&&!h.lift&&!h.residence&&!h.plan&&!h.tiered&&!h.profile&&
    !h.entryId&&!h.entry&&!h.arrivalDoor&&!h.doors?.length&&!h.interior&&
    (h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4)
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const {way,ring,shell} of court){
    if(!shell)continue
    const points=ring.map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
    const matches=[]
    for(const cell of data.cells.values()){
      for(const h of cell.houses){
        const r=h.rim?.[0]
        if(h.rim?.length!==1||r?.length!==points.length)continue
        if(points.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<1.15)))
          matches.push({cell,h})
      }
    }
    if(matches.length!==1||!stock(matches[0].h))continue
    const [{cell,h}]=matches
    const id='southside/bancroft-rear/'+way
    const {height,draw,blockedAt}=shell(h)
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}
