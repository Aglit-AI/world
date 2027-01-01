// OpenFreeMap z14/4946/6063, OSM contributors. Interior anchors and ring
// counts from the local building layer. T3: brick, trim and sash spacing
// inferred from the nearby Pendleton and Jewett studies in wellesley.js.
const sites = [
  // latitude, longitude, corners, bay pitch, brick, paired lights
  [42.29406417, -71.30843639, 16, 3.65, '#985c48', true],
  [42.29521490, -71.30822182, 6, 3.25, '#904f40', false],
  [42.29529426, -71.30723476, 6, 3.45, '#945848', false],
  [42.29565138, -71.30816817, 12, 3.2, '#894f40', true],
  [42.29565138, -71.30733132, 12, 3.2, '#894f40', true]
]

function contains(ring,x,z){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i], [c,d]=ring[j]
    if((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b))inside=!inside
  }
  return inside
}

export function apply(data,frame,key,i,j){
  if(i!==4946 || j!==6063)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
  for(const [lat,lon,n,pitch,brick,paired] of sites){
    const [x,z]=frame.position(lat,lon)
    const found=[...houses].filter(h=>h.rim?.length===1 &&
      h.rim[0].length===n && contains(h.rim[0],x,z))
    if(found.length!==1)continue
    const h=found[0]
    if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.lift||
       h.part||h.tiered||h.residence||h.interior||h.openings?.length||
       h.doors?.length||h.entry||h.visit||h.survey||h.landmark)continue
    // Keep the original contact polygon, levels, height and all map data.
    h.campusArt={wall(){},drawElevation:(b,kit)=>elevation(b,kit,pitch,brick,paired)}
    h.colour=brick
    h.tile='#575e61'
    h.pitched=false
    h.shape='flat'
    h.tiered=true
  }
}

function elevation(b,{x,z,u,v,l,base,top,box,glassSheet},pitch,brick,paired){
  const height=top-base
  if(!(height>=2.7 && l>=.5) || !glassSheet)return false
  const dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx)
  const stone='#d8c8ab',frame='#34413f'
  function block(s,y,w,h,d,c){
    box(x+dx*s,y,z+dz*s,w,h,d,yaw,c)
  }
  const band=(y,h,d,c)=>block(l/2,y,l,h,d,c)
  band(base-4.25,9.5,.35,'#80776b')
  band(top-.22,.44,.46,brick)
  band(top+.045,.13,.57,stone)
  band(top-.39,.09,.5,stone)
  const rows=Math.max(1,Math.min(Math.floor(height/2.65),Math.round(b.levels||height/3.55)))
  const rise=(height-.94)/rows
  const bays=Math.floor(l/pitch)
  // Narrow returns and the shared wall between the northern wings stay solid.
  if(!bays || (b.rim[0].length===12 && Math.abs(dx)<.02 && l>13 && l<15)){
    band(base+.5+rise*rows/2,rise*rows,.31,brick)
    return true
  }
  const step=l/bays,w=Math.min(step*.56,paired?1.92:1.22)
  for(let row=0;row<rows;row++){
    const y=base+.5+rise*(row+.5),h=Math.min(rise*.63,paired?1.93:1.72)
    const fill=(rise-h)/2
    for(const side of [-1,1])band(y+side*(h+fill)/2,fill,.31,brick)
    for(let k=0;k<bays;k++){
      const s=(k+.5)*step
      for(const side of [-1,1]){
        block(s+side*(step+w)/4,y,(step-w)/2,h,.31,brick)
        block(s+side*(w-.07)/2,y,.07,h,.18,frame)
      }
      const point=t=>[x+t*dx,y-h/2,z+t*dz]
      glassSheet(point(s-w/2),point(s+w/2),h)
      block(s,y-h/2-.055,w+.26,.11,.49,stone)
      block(s,y+h/2+.065,w+.21,.13,.37,stone)
      block(s,y+h*.14,w,.055,.15,frame)
      if(paired)block(s,y,.095,h,.19,frame)
    }
  }
  return true
}
