// Olympic Park, The Prairie. SOMA Red 38, https://soma.kspo.or.kr/piece/product/58
// OpenFreeMap / OpenStreetMap contributors, Popular 14/13977/6347,
// checked 2026-12-30. Tile units east and south. The lawn has no built
// forecourt. Keep the trail loop and the sightline across the work open.
const loop = [
  [1330,2437],[1345,2446],[1349,2453],[1352,2465],[1354,2496],
  [1357,2507],[1362,2516],[1371,2523],[1394,2529],[1397,2531]
]
// Tier 3. Scrub lobe above the service road. Estimated low groups on
// either side of the paved diagonal from 1464,2383 to 1407,2433.
const scrub = [
  [1435,2389,.53],[1436,2385,.83],[1434,2381,.67],[1439,2382,1.05],
  [1438,2377,1.18],[1442,2376,.79],[1439,2372,.62],
  [1446,2384,.54],[1449,2381,.82],[1452,2380,.64],
  [1457,2403,.51],[1460,2401,.86],[1464,2400,.71],
  [1466,2396,.99],[1470,2393,.64],[1472,2389,.47]
]

export function apply(data,frame,key,i,j) {
  if(i!==13977 || j!==6347)return
  const unit=frame.span/4096
  const point=([u,v])=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]
  const center=frame.position(37.5164702,127.1192098)
  const view=frame.position(37.5164433,127.1192551)
  const route=loop.map(point)
  const legs=[]
  function leg([x,z],[a,b],radius){
    const dx=a-x,dz=b-z
    legs.push({x,z,dx,dz,length2:dx*dx+dz*dz,radius})
  }
  for(let n=1;n<route.length;n++)leg(route[n-1],route[n],1.9)
  leg(route[7],view,1.6)
  leg(view,[2*center[0]-view[0],2*center[1]-view[1]],2.6)

  function prairieWalk(row){
    const [x,z,habitat,detail]=row
    if(detail || row.authored || row.protected || row.detailTier<=1 || !["park","garden","scrub","wood"].includes(habitat))return true
    if(Math.abs(x-center[0])>30 || Math.abs(z-center[1])>42)return true
    for(const p of legs){
      const u=x-p.x,v=z-p.z
      const t=Math.max(0,Math.min(1,(u*p.dx+v*p.dz)/p.length2))
      if((u-p.dx*t)**2+(v-p.dz*t)**2<p.radius**2)return false
    }
    return true
  }
  const occupied=[]
  for(const cell of data.cells.values()){
    for(const row of cell.trees){
      const [x,z]=row
      if(Math.abs(x-center[0])<55 && Math.abs(z-center[1])<75)occupied.push(row)
      if(Math.abs(x-center[0])<=30 && Math.abs(z-center[1])<=42 &&
         !cell.artTreeChecks?.some(check=>check.prairieLoop)){
        prairieWalk.prairieLoop=true
        cell.artTreeChecks??=[]
        cell.artTreeChecks.push(prairieWalk)
      }
    }
  }
  for(const spot of scrub){
    const [x,z]=point(spot)
    const trees=data.cells.get(key(x,z))?.trees
    if(!trees || occupied.some(([a,b])=>(x-a)**2+(z-b)**2<1.4**2))continue
    const shrub=[x,z,"mapped",{kind:"shrub",height:spot[2]}]
    trees.push(shrub)
    occupied.push(shrub)
  }
}
