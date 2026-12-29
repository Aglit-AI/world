// map-ref: teslapagemill | OSM way 1204312154 (office parcel)
// https://www.tesla.com/contact | Engineering Headquarters, Palo Alto.
// OpenStreetMap contributors via OpenFreeMap 20261227_080001_pt.
// Relation 3119951 includes HP as well. Never retitle the whole shell
// or turn an office point, shuttle stop or HP reception into a Tesla door.
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6353)return
  const [x,z]=frame.position(37.4116784,-122.1468973)
  const rows=data.names?.filter(([label,a,b,,type,,,kind])=>
    label==='Tesla - Page Mill'&&type==='poi'&&kind==='office'&&Math.hypot(a-x,b-z)<1.5)
  if(rows?.length!==1)return
  // Reject displaced POIs and changed hosts. Three east return corners
  // around this specific office, relative to its existing label.
  const unit=frame.span/4096
  const anchors=[[-62,-104],[62,-115],[72,2]]
  const hits=new Set()
  for(const cell of data.cells.values())for(const house of cell.houses){
    const ring=house.rim?.[0]
    if(ring?.length!==44||house.rim.length!==3)continue
    if(anchors.every(([u,v])=>ring.some(([a,b])=>
      Math.hypot(a-x-u*unit,b-z-v*unit)<1)))hits.add(house)
  }
  if(hits.size!==1)return
  // Full-detail office label only. Retain the original point, type,
  // private-office access and the distinct Hanover and Page Mill stops.
  rows[0][0]='Tesla Engineering Headquarters · 1501 Page Mill Road'
}
