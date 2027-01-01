// Hopkins, north side. Overture flat one-storey footprint, OpenFreeMap 4 m.
// Photo-based frontage and inferred flush paving. Retain shell, door and road collision.
const id = 'c2659960-fd4a-4463-86f4-d892bcb03d38'
const outline = [[3430,2374],[3431,2376],[3434,2374],[3443,2388],[3432,2395],[3421,2379]]

function available(h, ring) {
  if (h.rim?.length !== 1 || h.rim[0].length !== ring.length ||
      h.protected || h.claimed || h.owner || h.reserved || h.held || h.authored ||
      h.edited || h.handmade || h.model || h.campusArt || h.reviewedShell ||
      h.profile || h.part || h.lift || h.hidden || h.plan || h.draw || h.name ||
      h.named || h.heritage || h.landmark || h.styleInfo?.spec || h.roofEvidence ||
      h.detailTier < 4 || h.coverageTier < 4 || h.height < 3.4 || h.height > 5 ||
      (h.metadata?.id && h.metadata.id !== id)) return false
  const points = h.rim[0]
  const near = ([x,z],[a,b]) => Math.hypot(x-a,z-b) < .002
  const start = points.findIndex(p => near(p,ring[0]))
  return start >= 0 && [1,-1].some(d => ring.every((p,i) =>
    near(p,points[(start+d*i+ring.length)%ring.length])))
}

export function apply(data,frame,key,i,j) {
  if (i !== 2626 || j !== 6326) return
  const ring = outline.map(([x,z]) => [(i-frame.ox+x/4096)*frame.span,
    (j-frame.oz+z/4096)*frame.span])
  let match
  for (const cell of data.cells.values()) {
    if (cell.sites?.some(s => s.id === id)) return
    for (const h of cell.houses) if (available(h,ring)) {
      if (match) return
      match = {cell,h}
    }
  }
  if (!match?.cell.sites) return
  const {cell,h} = match
  const [x,z] = ring[4], [u,v] = ring[3]
  const width = Math.hypot(u-x,v-z)
  const c = (u-x)/width, s = (v-z)/width, yaw = -Math.atan2(s,c)
  const point = (a,b) => [x+a*c-b*s,z+a*s+b*c]
  cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}) {
    if (!cell.houses.includes(h) || !available(h,ring)) return
    const mid = width/2
    const grade = Math.max(...[.2,mid,width-.2].map(a => ground(...point(a,.2))))
    if (!Number.isFinite(grade)) return
    function part(a,b,y,w,t,d,color) {
      const [px,pz] = point(a,b)
      box(px,y,pz,w,t,d,yaw,color)
    }
    // USGS Alameda 2021: central returns 42.21–42.28 m, walk ~39.45 m.
    // Preserve the taller collision shell. Infer folded zinc over its flat
    // street edge only: Esri z20 168117/404901 is partly under canopy.
    const lip = grade+h.height
    part(mid,.055,lip-.19,width-.06,.34,.16,'#847c70')
    part(mid,.14,lip-.335,width-.08,.045,.055,'#514941')
    part(mid,.025,lip+.015,width-.04,.085,.32,'#b8b9af')
    part(mid,.18,lip-.04,width-.04,.09,.04,'#737f80')
    for (let k=1;k<5;k++)
      part(width*k/5,.025,lip+.066,.035,.025,.32,'#858e89')
    // MapQuest Hopkins Hair 431998925. Infer bay proportions and reflections.
    // The shell retains its own collision and entry logic.
    const butter = '#e8d997', ink = '#27242a', wine = '#852343'
    const door = width-1.08, left = .57, right = door-.66
    part(mid,.24,grade+1.53,width-.08,3.06,.08,butter)
    part(mid,.38,grade+3.23,width-.06,.44,.55,butter)
    part(mid,.67,grade+3.48,width-.04,.19,.09,'#595858')
    for (const a of [.22,width-.22])
      part(a,.42,grade+1.54,.37,3.08,.53,butter)
    for (let a=.65;a<right;a+=.31)
      part(a,.287,grade+.28,.012,.56,.014,'#c6b97e')
    const split = left+(right-left)*.62
    for (const [a,b] of [[left,split],[split+.06,right]]) {
      const m=(a+b)/2, w=b-a
      part(m,.315,grade+1.69,w,2.34,.07,ink)
      part(m,.36,grade+1.69,w-.14,2.18,.04,'#465354')
      part(m,.39,grade+1.32,w-.17,1.41,.028,'#dedbd1')
      part(m,.39,grade+2.62,w-.16,.16,.024,'#aab6b8')
      part(m,.412,grade+.52,w,.075,.18,ink)
    }
    part(door,.335,grade+1.43,1.29,2.86,.095,ink)
    part(door,.398,grade+1.4,1.02,2.72,.045,wine)
    part(door,.43,grade+1.52,.8,2.16,.028,'#41454a')
    part(door-.45,.48,grade+1.06,.065,.28,.09,'#c4bcb0')
    // Vertical 1601 on the jamb. Omit indistinct window lettering.
    const digits = ['bc','acdefg','abcdef','bc']
    const strokes = [[0,.07],[.036,.035],[.036,-.035],[0,-.07],[-.036,-.035],[-.036,.035],[0,0]]
    digits.forEach((digit,i) => {
      for (const ch of digit) {
        const [dx,dy]=strokes[ch.charCodeAt(0)-97]
        part(door-.58+dx,.39,grade+2.58-i*.2+dy,dx ? .014:.08,dx ? .074:.014,.012,'#f3dfae')
      }
    })
    for (const a of [width*.24,width*.76]) {
      part(a,.41,grade+3.75,.06,.07,.53,'#55575a')
      part(a,.65,grade+3.68,.23,.1,.2,'#818384')
    }
    // Sample each paving course separately so the approach follows the slope.
    for (let k=0;k<6;k++) {
      const b = .14+k*.26
      // The walk rises along the frontage as well as across it.
      for (const a of [mid-.55,mid,mid+.55]) {
        const y = ground(...point(a,b))
        if (Number.isFinite(y)) part(a,b,y-.027,.546,.07,.254,
          k===0 ? '#75695d' : '#c9bda9')
      }
    }
  }})
}
