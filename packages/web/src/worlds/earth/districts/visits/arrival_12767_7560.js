// Rama I sidewalk at Siam Paragon. © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/way/1255972538 (2026-12-30)
// Paving stones and alignment mapped. Bond, sizes and finishes inferred.
// Keep this surface below the BTS deck and independent of the mall door.
const sidewalk = [
  [13.7454907,100.5343914],
  [13.7453740,100.5349961],
  [13.7453440,100.5351516],
  [13.7452984,100.5354269],
  [13.7452635,100.5356457]
]

function drawPaving({bays}, ground, {quad}) {
  const grade = ground.pavingBase ?? ground
  for (const {x,z,u,v,length,index} of bays) {
    // Follow the street surface (+.082 m), leaving narrow recessed joints.
    function point(t,w) {
      const a=x+u*t-v*w, b=z+v*t+u*w
      return [a,grade(a,b)+.098,b]
    }
    function slab(start,end,left,right,tint) {
      quad(point(start,left),point(start,right),point(end,right),point(end,left),tint)
    }
    const half=length/2-.012
    for (const side of [-1,1]) {
      const w=side*.946
      slab(-half,half,w-.104,w+.104,'#80796e')
    }
    const joint=index%2 ? .25 : -.25
    slab(-half,half,-.82,joint-.011,index%3 ? '#c4bdb0' : '#b9b4a9')
    slab(-half,half,joint+.011,.82,index%4 ? '#bdb6a9' : '#cac3b6')
  }
}

export function apply(data,frame,key,i,j) {
  if (i!==12767 || j!==7560) return
  const points=sidewalk.map(p=>frame.position(...p))
  const groups=new Map()
  let index=0
  for (let n=1;n<points.length;n++) {
    const [a,b]=points[n-1], [c,d]=points[n]
    const distance=Math.hypot(c-a,d-b)
    const count=Math.round(distance/.72), length=distance/count
    const u=(c-a)/distance, v=(d-b)/distance
    for (let k=0;k<count;k++) {
      const t=(k+.5)*length, x=a+t*u, z=b+t*v
      const sites=data.cells.get(key(x,z))?.sites
      if (!sites) continue
      if (!groups.has(sites)) groups.set(sites,[])
      groups.get(sites).push({x,z,u,v,length,index:index++})
    }
  }
  for (const [sites,bays] of groups) {
    if (sites.some(s=>s.type==='siamSidewalk')) continue
    const {x,z}=bays[Math.floor(bays.length/2)]
    sites.push({kind:'monument',type:'siamSidewalk',x,z,bays,draw:drawPaving})
  }
}
