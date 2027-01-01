// Fatih, tile 14/9510/6142. T3 finishes inferred from parcel proportions.
// Coordinates mark search centres only. The existing ring supplies every wall.
// Keep surveyed finishes and the four site visits independent of load order.
const approaches = [
  [41.007243,28.9765706], [41.00791828,28.97603046], [41.00709125,28.97728493],
  [41.00586567,28.97548804], [41.00864616,28.97116979], [41.00560826,28.97509254],
  [41.00548645,28.9749546], [41.0100825,28.9701372], [41.0095385,28.9630781],
  [41.0081975,28.9750692], [41.0048311,28.9669307], [41.0099563,28.9617943],
  [41.0075525,28.9741042], [41.0107986,28.9633005], [41.0088568,28.9809832],
  [41.00812025,28.97899042], [41.00612,28.97562], [41.00620811,28.97507037]
]
const finishes = [
  ['masonry','#dfcbb0','#a4543c'], ['limestone','#ebe0c9','#a96248'],
  ['brick','#bd8067','#894c40'], ['masonry','#d7b696','#99503a'],
  ['timber','#bd946f','#984c38'], ['timber','#d9bc8e','#aa6144']
]

export function apply(data,frame,key,i,j){
  if(i!==9510 || j!==6142)return
  const sites=approaches.map(([lat,lon])=>frame.position(lat,lon))
  const mosque=frame.position(41.0054,28.9768)
  const corner=(u,v)=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*v/16384)))*180/Math.PI,u*360/16384-180)
  const [west,north]=corner(i,j),[east,south]=corner(i+1,j+1)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
       b.residence||b.tiered||b.edited||b.detailTier===1||b.detailTier===2||b.styleInfo||b.draw||
       b.measured||b.reviewedShell||b.houseDistrict||b.heritage||b.entryId||
       b.name||b.tenants?.length||b.fittings?.length||b.glass||b.colour||
       b.nearCoat||b.metadata?.['building:material']||b.streetscape?.wallTone||
       b.design&&!['compact','urban','rowhouse'].includes(b.design)||
       b.rim?.length!==1||!(b.height>=5&&b.height<=23))continue
    const ring=b.rim[0]
    if(ring.length<4||ring.length>14||
       !ring.every(([x,z])=>x>west&&x<east&&z>north&&z<south))continue
    const distance=([x,z])=>Math.hypot(x-b.x,z-b.z)
    if(!sites.some(p=>distance(p)<185)||distance(mosque)<95||
       distance(sites[1])<26||distance(sites[2])<35||distance(sites[17])<65||
       distance(sites[15])<80)continue
    let twiceArea=0,longest=0
    for(let k=0;k<ring.length;k++){
      const [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length]
      twiceArea+=(x-b.x)*(v-b.z)-(z-b.z)*(u-b.x)
      longest=Math.max(longest,Math.hypot(u-x,v-z))
    }
    const area=Math.abs(twiceArea)/2
    if(area<32||area>560||longest<5||longest>35)continue
    const narrow=area/longest<8 && b.height<13
    const seed=Math.abs(Math.round((b.x-west)*3+(b.z-north)*7+area))
    const [design,coat,clay]=finishes[narrow?4+seed%2:seed%4]
    b.design=design
    b.colour=coat
    if(!b.tile&&!b.nearTile&&!b.paletteTile&&!b.roofWarm&&!b.roofEvidence&&
       !b.roofPhoto&&!b.metadata?.roofMaterial&&!b.streetscape?.roofs?.length&&
       (b.pitched||b.shape==='hipped'||b.shape==='gabled'))b.tile=clay
  }
}
