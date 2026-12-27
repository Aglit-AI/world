// 654 Minnesota, parcel 4042003. Only the inset lobby and its two planting beds.
// OSM contributors, OpenFreeMap 20261220_080001_pt 14/2621/6333
// https://www.openstreetmap.org/way/274423715
// https://data.sfgov.org/resource/3mea-di5p.json?address=654%20MINNESOTA%20ST
// Google Street View, human visual references for door, number, glazing and planting
// https://www.google.com/maps/@?api=1&map_action=pano&pano=iqNeinLpsYR7q2Kjz8THgg&heading=266&pitch=0
// https://www.google.com/maps/@?api=1&map_action=pano&pano=zAwFORFbf9-KB05dsxukEw&heading=226&pitch=0
// Bay widths, colours, relief and tree positions estimated. Keep mapped shell and height.
const id='sf26-25-274423715'
const outline=[
  [37.7621404,-122.3907584],[37.7617319,-122.3907190],
  [37.7616902,-122.3914112],[37.7619996,-122.3914410],[37.7621002,-122.3914262]
]

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [north,south,...back]=outline.map(p=>frame.position(...p))
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.95
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.profile||b.model||b.part||b.lift||b.residence||
       b.tiered||b.stepped||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!back.every(q=>ring.some(p=>near(p,q))))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,north)&&near(q,south)||near(q,north)&&near(p,south)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),reverse:near(ring[edge],south),wall:lobby}
    return
  }
}

function lobby(b,k){
  if(k.courtyard||!b.campusArt.streetEdges.has(k.i))return
  const {base,wall,l,box}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // North to south, positive relief east. The viewer's left is south.
  const bay=(s,y,d,w,h,t,c,angle=0)=>{
    const a=.44*l+s
    box(x+a*dx+d*dz,base+y,z+a*dz-d*dx,w,h,t,yaw+angle,c)
  }
  const H=wall-base,ochre='#c6ac54',cream='#d8d0b6',silver='#9aa4ae'
  const blue='#344e63',shade='#292e30',trim='#53606b'
  // A shallow portal built out from the intact collision wall.
  bay(0,1.66,.055,5.26,3.32,.10,shade)
  for(const side of [-1,1]){
    bay(side*3.76,1.66,.18,2.32,3.32,.34,ochre)
    bay(side*2.58,1.64,.18,.09,3.28,.34,'#887236')
    bay(side*6.68,H/2,.043,3.52,H-.04,.08,side<0?'#c1c8d0':cream)
    bay(side*6.68,H-.53,.11,3.52,.085,.09,trim)
  }
  bay(0,(H+3.3)/2,.17,9.84,H-3.3,.32,ochre)
  bay(0,3.32,.2,5.24,.08,.35,'#705f36')
  bay(0,.075,.31,5.17,.15,.61,'#a29a89')
  bay(0,1.51,.124,4.55,2.72,.04,'#182b32')
  // Sidelights and a transom over the aluminium double doors.
  for(const side of [-1,1]){
    bay(side*1.51,1.36,.15,1.30,2.22,.032,'#314448')
    bay(side*1.51,.79,.18,1.30,.036,.04,silver)
    bay(side*.426,1.33,.16,.79,2.14,.036,'#263942')
    for(const s of [.025,.845,2.2])bay(side*s,1.54,.19,.055,2.62,.05,silver)
    bay(side*.426,.32,.19,.79,.14,.045,trim)
    bay(side*.107,1.26,.25,.032,.44,.065,'#d4d6ca')
  }
  for(const y of [.20,2.44,2.84])bay(0,y,.192,4.46,.06,.055,silver)
  // Small dark metal address numerals, with the missing bars cut individually.
  const bars=[[0,.15],[-.084,.075],[.084,.075],[0,0],[-.084,-.075],[.084,-.075],[0,-.15]]
  for(const [s,segments] of [[.25,'013456'],[0,'01356'],[-.25,'1235']]){
    for(const index of segments){
      const [a,y]=bars[index],horizontal=+index%3===0
      bay(s-a,3.88+y,.365,horizontal?.18:.03,horizontal?.03:.16,.04,shade)
    }
  }
  function windows(s,y,w,h,count,d){
    bay(s,y,d,w+.13,h+.13,.05,trim)
    for(let n=0;n<count;n++){
      const a=s+w*((n+.5)/count-.5)
      bay(a,y,d+.034,w/count-.055,h,.035,n%2?blue:'#405d70')
      bay(a,y+h*.31,d+.056,w/count-.055,.035,.025,trim)
    }
    bay(s,y-h/2-.06,d+.064,w+.19,.085,.15,silver)
  }
  for(const s of [-3.13,0,3.13])windows(s,H*.705,2.45,1.52,2,.37)
  windows(-6.68,1.95,3.18,2.17,3,.11)
  bay(-6.68,H*.70,.12,3.35,H*.36,.11,'#aab5c1')
  bay(0,H-.14,.19,9.84,.14,.37,cream)
  // Rusted edging, clipped shrubs and young deciduous street trees.
  for(const side of [-1,1]){
    const center=side*5.56
    bay(center,.12,.87,5.44,.24,1.02,'#89513a')
    bay(center,.25,.87,5.35,.05,.95,'#493b31')
    for(let n=0;n<13;n++){
      const a=center+(n-6)*.404,h=.32+.095*((n*7+side+2)%5)
      bay(a,.25+h/2,.85,.52,h,.66,n%2?'#536635':'#435936',n*.56)
      bay(a+.07,.29+h,1,.33,.18,.39,n%3?'#77843d':'#93a457',n*.57)
    }
    const trunk=side>0?4.28:-4.89
    bay(trunk,2.07,1.18,.105,4.12,.11,'#746050')
    for(const dir of [-1,1])for(let n=0;n<7;n++){
      const a=trunk+dir*(n+.5)*.105
      bay(a,2.54+n*.19+dir*.28,1.18,.135,.23,.075,'#786453')
      if(n>3)bay(a,2.93+n*.19+dir*.28,1.18,.054,.74,.05,'#84725e')
    }
  }
}
