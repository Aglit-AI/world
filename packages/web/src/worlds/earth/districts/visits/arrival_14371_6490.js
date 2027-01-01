// Kyoto National Museum, west garden walk. OSM contributors (ODbL),
// OpenFreeMap 20261220_080001_pt /14/14371/6490, checked 2026-12-31.
// Grass rings with garden POIs west of the arrival and south of the
// sculpture. Tier 3 shrub groups are inferred, not surveyed specimens.
// Offsets in metres from recent-heisei. Keep the curved walk between
// the beds, the statue axis and the full Heisei entry apron open.
const beds = [
  [[-21,1.9],[-18.6,3],[-16.5,4.4]],
  [[-13.7,6.1],[-11.9,7.8],[-10.1,9.6],[-12.7,10.2]],
  [[-8.4,13],[-7.2,15.8],[-9.6,16],[-13.4,15.4]],
  [[-9.2,31.1],[-11.6,31.4],[-13.8,32.8]],
  [[-15.5,36.2],[-17.5,37.9],[-16,40],[-19.5,40.2],[-22.2,43]]
]

export function apply(data,frame,key,i,j){
  if(i!==14371 || j!==6490 || !data.treeFits)return
  const [ox,oz]=frame.position(34.99021366,135.77254757)
  const nearby=[]
  for(const cell of data.cells.values()){
    for(const tree of cell.trees||[]){
      if(Math.abs(tree[0]-ox)<28 && Math.abs(tree[1]-oz-22)<26)nearby.push(tree)
    }
  }
  for(const bed of beds)for(const [east,south] of bed){
    const x=ox+east,z=oz+south
    const cell=data.cells.get(key(x,z))
    if(!cell?.trees || data.mask?.paving?.(x,z) || !data.treeFits(x,z,1))continue
    if(nearby.some(([u,v,,kind])=>Math.hypot(u-x,v-z)<(kind==='shrub'?2:3.5)))continue
    const plant=[x,z,'garden','shrub']
    cell.trees.push(plant)
    nearby.push(plant)
  }
}
