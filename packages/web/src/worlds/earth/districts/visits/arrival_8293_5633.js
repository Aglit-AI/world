// Slat, looking north to the west side of Cours du Triangle.
// OSM contributors via OpenFreeMap 20261227_080001_pt, z14 extent 4096.
// IGN ORTHOIMAGERY.ORTHOPHOTOS PM 19/265399/180286: pale curved coping,
// narrow inner upstand and low roof equipment. Heights and trim are estimates.
import {preserved} from '../handmade.js'

const outline = [
  [3032,3852],[3088,3962],[3094,3960],[3097,3966],[3095,3966],[3093,3962],
  [3091,3963],[3093,3966],[3050,3952],[3048,3947],[3046,3948],[3047,3950],
  [3045,3950],[3040,3940],[3033,3943],[3023,3937],[3007,3924],[2992,3907],
  [2979,3890],[2979,3888],[3007,3874],[3003,3865],[3004,3864],[3005,3866]
]
const id = 'slat-cours-du-triangle-west'

function available(h) {
  return h.height === 26 && h.rim?.length === 1 && !preserved(h) &&
    !(h.detailTier < 3 || h.coverageTier < 3 || h.claimed || h.reserved ||
      h.owner || h.authored || h.edited || h.handmade || h.model || h.part ||
      h.campusArt || h.reviewedShell || h.profile || h.lift || h.anchor ||
      h.tiered || h.stepped || h.pitched || h.supportPoints || h.hidden ||
      h.plan || h.draw || h.styleInfo?.spec || h.roofEvidence || h.roofPhoto ||
      h.metadata?.historic || h.metadata?.wikidata || h.shape && h.shape !== 'flat')
}

function parapet([x,z],[u,v],top,box) {
  const length = Math.hypot(u-x,v-z)
  const c = (u-x)/length, s = (v-z)/length
  const yaw = -Math.atan2(s,c)
  function course(inset,y,w,h,d,colour) {
    box((x+u)/2-s*inset,top+y,(z+v)/2+c*inset,w,h,d,yaw,colour)
  }
  course(.10,.20,length+.04,.42,.22,'#93979c')
  course(.09,.44,length+.09,.08,.34,'#dedbd1')
  course(-.07,-.12,length,.18,.16,'#535e69')
  course(-.12,-.26,length,.10,.29,'#c6c8c8')
}

export function apply(data,frame,key,i,j) {
  if (i !== 8293 || j !== 5633) return
  const unit = frame.span/4096
  const point = ([a,b]) => [(i-frame.ox)*frame.span+a*unit,(j-frame.oz)*frame.span+b*unit]
  const ring = outline.map(point)
  function matches(h) {
    if (!available(h) || h.rim[0].length !== ring.length) return false
    const r = h.rim[0]
    const near = ([x,z],[u,v]) => Math.hypot(x-u,z-v) < .001
    const start = r.findIndex(p => near(p,ring[0]))
    return start >= 0 && ring.every((p,n) => near(p,r[(start+n)%r.length]))
  }
  let found
  for (const cell of data.cells.values()) {
    if (cell.sites?.some(site => site.id === id)) return
    for (const h of cell.houses) {
      if (!matches(h)) continue
      if (found) return
      found = {cell,h}
    }
  }
  if (!found?.cell.sites) return
  const {cell,h} = found
  // Use streetfront's glazed bays and existing door and passage decisions.
  // Never add a second wall, entrance, collision body or floor.
  if (!h.design && !h.metadata?.['building:material'] && !h.metadata?.architecture &&
      !h.mappedEntry && !h.doors?.length && !h.entryId && !h.residential) {
    h.design = 'glass'
  }
  cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}) {
    if (!matches(h) || !cell.houses.includes(h)) return
    const top = ground(h.x,h.z)+h.height
    if (!Number.isFinite(top)) return
    // Exposed arc and south return only. Leave the east party wall alone.
    for (const n of [7,8,12,13,14,15,16,17,18,19]) {
      parapet(ring[n],ring[n+1],top,box)
    }
    for (const p of [[2992,3890],[2998,3898],[3005,3906],[3013,3914],[3021,3921],[3030,3928]]) {
      const [x,z] = point(p)
      box(x,top+.16,z,1.24,.34,1.14,-.82,'#64696e')
      box(x,top+.39,z,1.32,.12,1.22,-.82,'#bfc0ba')
    }
  }})
}
