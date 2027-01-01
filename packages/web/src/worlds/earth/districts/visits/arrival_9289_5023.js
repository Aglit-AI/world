// Riga, Brivibas laukums. © OpenStreetMap contributors, ODbL, 2026-12-30.
// Paving_stones sections only. T3 inferred bond and widths inside the paths.
// Leave the asphalt square, crossing paths and monument apron unchanged.
const paths = [
  // way 157400584, from the west crossing toward the square
  [[56.9515231,24.1128310],[56.9515110,24.1128761],[56.9514833,24.1129678]],
  // way 114343068, east approach
  [[56.9512453,24.1134788],[56.9512653,24.1134574],[56.9513219,24.1134038]],
  // way 23699320, return toward the canal
  [[56.9511521,24.1127933],[56.9512307,24.1126422],[56.9512494,24.1126062]]
]

function draw({rows}, ground, {quad}) {
  const grade = ground.pavingBase ?? ground
  for (const {x,z,u,v,half,n} of rows) {
    function corner(t,w) {
      const a=x+t*u-w*v, b=z+t*v+w*u
      return [a,grade(a,b)+.098,b]
    }
    function stone(left,right,tint) {
      quad(corner(-half,left),corner(-half,right),
           corner(half,right),corner(half,left),tint)
    }
    for (const side of [-.78,.78]) stone(side-.08,side+.08,'#817e79')
    const joint = n%2 ? .21 : -.21
    stone(-.685,joint-.009,n%3 ? '#b7b3aa' : '#adaaa4')
    stone(joint+.009,.685,n%4 ? '#bdb9b0' : '#b3afa7')
  }
}

export function apply(data,frame,key,i,j) {
  if (i!==9289 || j!==5023) return
  const groups=new Map()
  for (const path of paths) {
    // The two nearly collinear spans share a single bond. Stop short of junctions.
    const [a,b]=frame.position(...path[0])
    const [c,d]=frame.position(...path[2])
    const length=Math.hypot(c-a,d-b)
    const u=(c-a)/length, v=(d-b)/length
    const count=Math.round((length-2.6)/.52), pitch=(length-2.6)/count
    for (let n=0;n<count;n++) {
      const t=1.3+(n+.5)*pitch, x=a+t*u, z=b+t*v
      const sites=data.cells.get(key(x,z))?.sites
      if (!sites) continue
      if (!groups.has(sites)) groups.set(sites,[])
      groups.get(sites).push({x,z,u,v,n,half:pitch/2-.009})
    }
  }
  for (const [sites,rows] of groups) {
    if (sites.some(s=>s.type==='rigaParkPaving')) continue
    const {x,z}=rows[Math.floor(rows.length/2)]
    sites.push({kind:'monument',type:'rigaParkPaving',x,z,rows,draw})
  }
}
