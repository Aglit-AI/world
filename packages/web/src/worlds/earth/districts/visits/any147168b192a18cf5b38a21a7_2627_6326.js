// Spruce Street, west side. OSM ways 440425822 (1632), 440425823
// (1628), 440425824 (1626). April 2011 street imagery shows the drive
// and raised side entry at 1628. Shared halls below are inferred.
// Do not open private units or cut a new doorway into the stock 1632 shell.
const sites = [
  [440425822, 1632, 2], [440425823, 1628, 3], [440425824, 1626, 2]
]
const angle = .085, c = Math.cos(angle), s = Math.sin(angle)

export function apply(data, frame, key, i, j) {
  if (i !== 2627 || j !== 6326) return
  for (const [way, address, levels] of sites) {
    const matches = []
    for (const cell of data.cells.values()) for (const h of cell.houses) {
      if (h.campusArt?.id === 'spruce' + way) matches.push(h)
    }
    if (matches.length !== 1) continue
    const h = matches[0]
    if (h.hidden || h.interior || h.interiorMap || h.rooms?.length || h.entry ||
        h.spruceHall || !h.reconstruction || h.rim?.length !== 1) continue
    const shell = h.reconstruction, blocked = h.campusArt.blockedAt
    if (typeof blocked !== 'function') continue
    const ring = h.rim[0].map(([x,z]) => [x*c-z*s,x*s+z*c])
    const east = Math.max(...ring.map(p => p[0]))
    const face = ring.map(([d,t],k) => {
      const [x,z] = ring[(k+1)%ring.length]
      return {d,t,x,z,length:Math.hypot(x-d,z-t)}
    }).filter(f => f.d > east-1.8 && f.length > 4 &&
      Math.abs(f.z-f.t) > .92*f.length).sort((a,b) => b.length-a.length)[0]
    if (!face) continue
    const gate = (face.t+face.z)/2 + (address === 1626 ? 1.25 : 0)
    const front = face.d+(gate-face.t)*(face.x-face.d)/(face.z-face.t)
    // Coordinates in metres inward from the actual opening, south positive.
    const world = (u,v) => [(front-u)*c+(gate+v)*s, -(front-u)*s+(gate+v)*c]
    if (blocked(...world(0,0)) || !blocked(...world(0,1.1)) ||
        !blocked(...world(0,-1.1))) continue
    const depth = address === 1628 ? 4.6 : 3.8
    const half = address === 1626 ? 1.58 : 1.88
    if ([gate-half,gate+half].some(t => t < Math.min(face.z,face.t)+.15 ||
        t > Math.max(face.z,face.t)-.15)) continue
    const walls = [[depth,0,.12,2*half+.12],
      ...[-1,1].map(side => [depth/2,side*half,depth,.12])]
    h.spruceHall = {address,levels,source:'Inferred shared entry only',walls}
    h.campusArt = {...h.campusArt,blockedAt(x,z) {
      if (blocked(x,z)) return true
      const u = front-x*c+z*s, v = x*s+z*c-gate
      return walls.some(([a,b,w,l]) => Math.abs(u-a)<w/2+.09 && Math.abs(v-b)<l/2+.09)
    }}
    h.reconstruction = function(build, api) {
      shell.call(this,build,api)
      const put = (u,v,y,w,l,height,color) => {
        const [x,z] = world(u,v)
        api.box(x,build.base+y,z,w,height,l,angle,color)
      }
      const oak = address === 1628 ? '#744736' : '#46635b'
      for (const [u,v,w,l] of walls) {
        put(u,v,1.27,w,l,2.54,'#e0d4b9')
        put(u,v,.12,w+.045,l+.045,.24,oak)
        put(u,v,1.02,w+.036,l+.036,.06,oak)
      }
      put(depth/2,0,2.57,depth,2*half,.09,'#eee3c9')
      for (let n=0;n<12;n++) put(depth/2,(n-5.5)*half/6,.009,depth-.04,half/6,.018,
        n%2 ? '#ae8865' : '#b89170')
      put(1,0,.028,1.5,1.26,.02,'#394e52')
      for (const side of [-1,1]) {
        // Closed apartment doors. Retain solid collision at the threshold.
        const v = side*(half-.08)
        put(depth-1,v,1.05,1.06,.08,2.1,oak)
        put(depth-1,v-side*.05,1.08,.86,.035,1.97,'#8d6244')
        put(depth-.68,v-side*.1,.99,.08,.09,.08,'#d1a55f')
      }
      for (let row=0;row<levels;row++) for (const side of [-1,1]) {
        put(depth-.10,side*.24,1.48-row*.23,.1,.45,.21,'#586260')
        put(depth-.16,side*.24,1.51-row*.23,.025,.31,.035,'#232c30')
      }
      put(depth*.55,0,2.47,.55,.55,.1,'#ffe7ac')
    }
  }
}
