// Bancos en S, Museo de Arte Publico, Madrid. OSM contributors via
// OpenFreeMap 20261227, z14/8024/6176, artwork point (789,3422).
// es.wikipedia.org/wiki/Museo_de_Arte_Público_de_Madrid describes the
// small seats around the pool. T3: section, finish and curvature inferred.
const id = 'castellana-bancos-en-s'

export function apply(data, frame, key, i, j) {
  if (i !== 8024 || j !== 6176) return
  const x = (i + 789/4096 - frame.ox) * frame.span
  const z = (j + 3422/4096 - frame.oz) * frame.span
  const cell = data.cells.get(key(x,z))
  if (!cell || cell.sites.some(s => s.id === id ||
    (s.type === 'bench' && Math.hypot(s.x-x,s.z-z) < 2))) return
  cell.sites.push({id, x, z, type:id, kind:'monument', coverageTier:3, draw})
}

// A continuous chamfered seat with a recessed foot. Its long axis runs
// across the view, leaving the line from the arrival to the pool open.
function draw({x,z}, ground, {quad}, store, offset) {
  const top = ground(x,z) + .44
  const section = [
    [-.18,null], [-.18,-.16], [-.255,-.13], [-.255,-.025],
    [-.23,0], [.23,0], [.255,-.025], [.255,-.13], [.18,-.16], [.18,null]
  ]
  const shades = ['#99938b','#827d77','#c3bbb0','#ded7ca','#e5dfd3',
                  '#ded7ca','#c3bbb0','#827d77','#99938b']
  let previous, lastX, lastZ
  for (let k=0; k<=24; k++) {
    const t = Math.PI * (k/12 - 1)
    const X = x + .29*Math.sin(t), Z = z + 1.65*t/Math.PI
    const slope = .29*Math.PI/1.65*Math.cos(t)
    const c = 1/Math.hypot(1,slope), s = slope*c
    const ring = section.map(([w,h]) => {
      const u=X+c*w, v=Z-s*w
      return [u, h===null ? ground(u,v)-.06 : top+h, v]
    })
    if (previous) {
      for (let n=0; n<9; n++)
        quad(previous[n],ring[n],ring[n+1],previous[n+1],shades[n])
      if (store) {
        const dx=X-lastX, dz=Z-lastZ, length=Math.hypot(dx,dz)
        store.add({x:offset.x+(X+lastX)/2,z:offset.z+(Z+lastZ)/2,
          hx:.255,hz:length/2+.012,c:dz/length,s:dx/length,
          lo:offset.y+top-.5,top:offset.y+top,kind:'thing',fixed:true})
      }
    }
    if (k===0 || k===24) {
      for (let n=0; n<4; n++) {
        const face=[ring[n],ring[n+1],ring[8-n],ring[9-n]]
        quad(...(k ? face.reverse() : face), shades[n])
      }
    }
    previous=ring
    lastX=X
    lastZ=Z
  }
}
