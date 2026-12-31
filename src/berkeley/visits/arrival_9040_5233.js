// Skwer Świętopełka Wielkiego. OSM contributors via OpenFreeMap 20261227,
// z14/9040/5233, board (3807,1012), drinking water (3844,1031).
// T3 fixture profiles and bearings inferred from the adjoining paths.
const fixtures = [
  ['board', 54.3517918745, 18.6532348394, .33],
  ['drinking_water', 54.3517324725, 18.6534333229, -1.57]
]

function draw({x,z,yaw,type}, ground, {box}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), y = ground(x,z)
  if (!Number.isFinite(y)) return
  const iron = '#314344', brass = '#b69358', stone = '#bdb6a5', dark = '#192f34'
  function part(u,h,v,w,r,d,color) {
    box(x+c*u+s*v, y+h, z-s*u+c*v, w,r,d,yaw,color)
  }
  if (type === 'board') {
    for (const u of [-.53,.53]) {
      const dy = ground(x+c*u,z-s*u)-y
      if (!(Math.abs(dy)<.16)) return
    }
    for (const u of [-.53,.53]) {
      part(u,.89,0,.064,2.14,.07,iron)
      part(u,.16,0,.095,.36,.1,iron)
      part(u,1.95,0,.084,.034,.09,brass)
    }
    part(0,1.34,0,1.03,1.03,.07,iron)
    part(0,1.89,0,1.21,.055,.21,iron)
    part(0,1.34,.04,.94,.94,.018,'#e8e0c8')
    part(0,1.72,.052,.9,.12,.012,'#345c52')
    // Raised park diagram with the north-south path and east play area.
    part(-.14,1.29,.053,.56,.62,.018,'#86a578')
    part(-.16,1.29,.066,.035,.62,.012,'#f4e3bb')
    part(.012,1.39,.066,.19,.12,.012,'#cdad76')
    part(-.22,1.39,.072,.043,.043,.018,'#a13e2c')
    for (let i=0;i<6;i++) part(.30,1.55-i*.09,.054,i%3===2?.16:.24,.022,.01,iron)
    for (const h of [.91,1.76]) part(0,h,-.05,1.1,.042,.042,iron)
  } else {
    part(0,.04,0,.44,.13,.42,stone)
    part(0,.43,0,.23,.7,.23,iron)
    for (const h of [.14,.72]) part(0,h,0,.27,.052,.27,brass)
    part(0,.80,.04,.51,.12,.43,stone)
    part(0,.863,.04,.41,.012,.33,dark)
    for (const u of [-.23,.23]) part(u,.885,.04,.05,.06,.43,stone)
    for (const v of [-.15,.23]) part(0,.885,v,.41,.06,.05,stone)
    part(0,.97,-.15,.055,.19,.055,brass)
    part(0,1.05,-.075,.055,.046,.17,brass)
    part(0,1.02,0,.04,.05,.04,brass)
    for (const u of [-.04,0,.04]) part(u,.873,.05,.012,.008,.10,stone)
  }
}

export function apply(data,frame,key,i,j) {
  if (i!==9040 || j!==5233) return
  for (const [type,lat,lon,yaw] of fixtures) {
    const [x,z] = frame.position(lat,lon)
    const cell = data.cells.get(key(x,z))
    if (!cell) continue
    const occupied = [...data.cells.values()].some(p => p.sites.some(q =>
      (q.draw || q.authored || q.protected || q.kind==='monument') &&
      Math.hypot(q.x-x,q.z-z)<1.5))
    if (!occupied) cell.sites.push({kind:'monument',type,x,z,yaw,draw})
  }
}
