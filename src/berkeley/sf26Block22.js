// Mariposa Hunters Point Yacht Club, 405 Terry A. Francois Boulevard.
// OpenStreetMap contributors (ODbL), two-storey shell and west rim:
// https://www.openstreetmap.org/way/695040124
// https://www.mhpyc.com/ (directions and club photographs)
// https://img1.wsimg.com/isteam/ip/0baebac6-caa8-4d7f-af58-8fa41aab4183/P1030454.JPG
// Shallow steel arch, narrow dark name board and pale lettering.
// https://img1.wsimg.com/isteam/ip/0baebac6-caa8-4d7f-af58-8fa41aab4183/TransitAdvocates4032by3024.jpg
// Warm hall lighting. Door and arch stations, cladding, openings, colours,
// fixture sizes and relief estimated. Preserve streamed height and collision.
export function apply(data,frame,key,i,j){
  if(i!==2622||j!==6332)return
  const north=frame.position(37.7727124,-122.3870094)
  const south=frame.position(37.7724924,-122.3869089)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||!b.rim?.[0])continue
    const ring=b.rim[0]
    for(let edge=0;edge<ring.length;edge++){
      const p=ring[edge],q=ring[(edge+1)%ring.length]
      if(!(near(p,north)&&near(q,south)||near(q,north)&&near(p,south)))continue
      b.campusArt={id:'sf-mhpyc-695040124',streetEdges:new Set([edge]),
        faces:new Map([[edge,{reverse:near(p,south)}]]),wall:clubhouse,
        kiosk:frame.position(37.7726572,-122.3870267),
        mast:frame.position(37.7726677,-122.3870287)}
      return
    }
  }
}

function clubhouse(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {l,box,base,wall,signs}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const h=wall-base, entry=l*.59
  const iron='#303941',cream='#eee3c6',blue='#334e65',silver='#969fa1'
  function part(s,y,d,w,t,r,c){
    box(x+dx*s-dz*d,base+y,z+dz*s+dx*d,w,t,r,angle,c)
  }
  part(l/2,h/2,.035,l,h,.08,'#c3c4b9')
  part(l/2,.21,.09,l,.42,.13,'#777873')
  part(l/2,h-.16,.2,l,.31,.42,blue)
  part(l/2,h*.49,.12,l,.17,.22,cream)
  for(const s of [.16,l-.16,entry-1.55,entry+1.55])part(s,h/2,.12,.2,h,.18,cream)
  // Paired lights beneath a continuous drip cap.
  for(const f of [.09,.22,.35,.47,.59,.74,.88]){
    const s=f*l,y=h*.735
    part(s,y,.13,2.12,h*.232,.14,blue)
    for(const side of [-1,1]){
      part(s+side*.49,y,.212,.91,h*.19,.04,side<0?'#536777':'#485d68')
      part(s+side*.49,y+h*.043,.245,.93,.054,.04,cream)
    }
    part(s,y-h*.117,.21,2.21,.084,.26,cream)
  }
  part(entry,1.22,.14,2.65,2.44,.19,iron)
  for(const side of [-1,1]){
    const s=entry+side*.52
    part(s,1.13,.26,1,2.22,.1,blue)
    part(s,1.51,.33,.77,.98,.045,'#bc9466')
    part(s,.51,.33,.78,.65,.055,'#263f51')
    part(entry+side*.13,1.03,.4,.045,.44,.1,cream)
    part(entry+side*1.38,2.02,.3,.18,.32,.2,'#ffdf99')
  }
  part(entry,2.58,.61,3.35,.16,1.24,blue)
  // Gate: club photo P1030454.JPG above (undated, reviewed 2026).
  // High confidence in open twin curved rails and slender vertical ties.
  // Span, rise, tie spacing and footings estimated. OSM v8 (2026) marks
  // this private, with a ~26 m west edge, no surveyed public threshold.
  const depth=2.36
  for(const side of [-1,1]){
    const s=entry+side*3.25
    part(s,1.72,depth,.095,3.44,.095,iron)
    part(s,.23,depth,.28,.46,.28,silver)
    // Seat each upright on its own baseplate, outside the approach.
    part(s,.48,depth,.245,.04,.245,iron)
    for(let n=0;n<16;n++){
      const a=(n+.5)/16
      const crown=3.94-.56*a*a
      const station=entry+side*a*3.25
      part(station,crown,depth,.214,.077,.074,iron)
      part(station,crown-.39,depth,.214,.074,.064,iron)
      if(n===5||n===12)part(station,crown-.195,depth,.035,.39,.04,iron)
    }
  }
  part(entry,3.745,depth,.035,.39,.04,iron)
  part(entry,4.055,depth,3.24,.235,.095,iron)
  signs.push({name:'MARIPOSA HUNTERS POINT YACHT CLUB',engraved:true,
    theme:{tint:cream},plaque:base+4.055,letterHeight:.135,projection:depth+.055,
    front:{a:x+entry*dx,c:z+entry*dz,nx:-dz,nz:dx,l:3.16}})
  // OSM SFMTA 869-04003 and adjacent bent mast, in the same local frame.
  function station([a,c]){
    return [(a-x)*dx+(c-z)*dz,(c-z)*dx-(a-x)*dz]
  }
  const [m,d]=station(b.campusArt.kiosk)
  part(m,.84,d,.43,1.68,.36,iron)
  part(m,1.34,d+.19,.32,.46,.04,silver)
  part(m,1.42,d+.22,.26,.15,.03,'#243943')
  part(m,1.12,d+.22,.19,.04,.035,iron)
  part(m,1.72,d,.52,.09,.45,blue)
  const [s,r]=station(b.campusArt.mast)
  part(s,3.5,r,.135,7,.135,silver)
  part(s,.26,r,.3,.52,.3,iron)
  part(s,6.96,r+.79,.12,.13,1.7,silver)
  part(s,6.9,r+1.66,.36,.16,.72,iron)
  part(s,6.8,r+1.66,.29,.06,.58,cream)
}
