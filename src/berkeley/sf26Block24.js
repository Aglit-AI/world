// 14/2622/6333 • 700 Terry A. Francois Boulevard, street-facing glazing only.
// OpenStreetMap contributors (ODbL), shared outline and ground-floor tenant:
// https://www.openstreetmap.org/way/1372789570
// https://www.openstreetmap.org/node/11976847170
// https://millerandluxrestaurant.com/pages/san-francisco
// https://img05.restaurantguru.com/rfec-Miller-and-Lux-Restaurant-exterior.jpg
// Reflective shop glass, metal ribbon, pale lights above and square planters.
// Bay pitch, colours, heights and furniture offsets estimated. No inferred doors.
const id='sf26-24-1372789570'
const corners=[
  [37.7681162,-122.3864223], [37.7685014,-122.3864610],
  [37.7684933,-122.3865750], [37.7681092,-122.3865314]
]

export function apply(data,frame,key,i,j){
  if(i!==2622||j!==6333)return
  const [south,north,...back]=corners.map(p=>frame.position(...p))
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.35
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.profile||b.model||b.residence||b.part||b.lift||
       b.rim?.length!==1||b.size<330||b.size>510)continue
    const ring=b.rim[0]
    if(!back.every(q=>ring.some(p=>near(p,q))))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,south)&&near(q,north)||near(p,north)&&near(q,south)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),reverse:near(ring[edge],south),wall:front}
    return
  }
}

// Work north to south so positive depth faces the waterfront.
function front(b,k){
  if(k.courtyard)return
  const {box,base,wall,l}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const panel=(s,y,d,w,h,t,c)=>box(x+dx*s+dz*d,base+y,z+dz*s-dx*d,w,h,t,yaw,c)
  const iron='#29282a',bronze='#655c56',sill='#373435'
  const height=wall-base, fascia=Math.min(3.65,height*.56)
  const top=Math.min(height,fascia+3.8),pitch=l/16
  // Keep the adjoining tenant's portion quiet. The restaurant occupies
  // the southern end, where the dark frames sit proud of the glass.
  for(let n=0;n<16;n++){
    const s=(n+.5)*pitch
    const glass=['#4c565c','#46515a','#50595e','#434c52'][n%4]
    panel(s,fascia/2,.045,pitch-.025,fascia,.07,glass)
    panel(s,fascia*.22,.09,pitch-.045,fascia*.44,.025,'#31393c')
    panel(s,fascia+.36,.1,pitch-.014,.72,.16,n<9?'#797777':bronze)
    const upper=top-fascia-.72
    if(upper>.1)panel(s,top-upper/2,.055,pitch-.025,upper,.08,n%3?'#aec4c9':'#a3b9bf')
    panel(n*pitch+.025,fascia/2,.115,.05,fascia,.09,iron)
    if(upper>.1)panel(n*pitch+.025,top-upper/2,.11,.045,upper,.045,'#626b70')
  }
  panel(l/2,.13,.12,l,.26,.15,sill)
  panel(l/2,fascia,.15,l,.055,.11,iron)
  panel(l/2,fascia+.72,.15,l,.055,.11,iron)
  panel(l/2,top-.06,.13,l,.12,.18,iron)
  panel(l-.04,fascia/2,.12,.08,fascia,.12,iron)
  // Low bronze-edged tubs alternate with a taller clipped crown.
  for(const [bay,rise] of [[10.3,.46],[12.6,.85],[15.3,.51]]){
    const s=bay*pitch
    panel(s,.07,.73,.73,.14,.63,iron)
    panel(s,.39,.73,.86,.56,.74,'#423c37')
    panel(s,.68,.73,.91,.055,.79,bronze)
    panel(s,.72+rise/2,.73,.77,rise,.63,'#354733')
    panel(s-.09,.73+rise,.71,.56,.17,.49,'#526346')
    panel(s+.27,.7+rise*.7,.88,.32,.31,.36,'#44583b')
  }
}
