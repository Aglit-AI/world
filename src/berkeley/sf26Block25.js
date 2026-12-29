// 654 Minnesota, parcel 4042003. Only the inset lobby and its two planting beds.
// OSM contributors, OpenFreeMap 20261220_080001_pt 14/2621/6333
// https://www.openstreetmap.org/way/274423715
// https://data.sfgov.org/resource/3mea-di5p.json?address=654%20MINNESOTA%20ST
// Google Street View, human visual references for door, number, glazing and planting
// https://www.google.com/maps/@?api=1&map_action=pano&pano=iqNeinLpsYR7q2Kjz8THgg&heading=266&pitch=0
// https://www.google.com/maps/@?api=1&map_action=pano&pano=zAwFORFbf9-KB05dsxukEw&heading=226&pitch=0
// Bay widths, colours, relief and tree positions estimated. Keep mapped shell and height.
// UCSF adaptive reuse and operable windows, 2010–11. No public route confirmed.
// https://cbe.berkeley.edu/livable-building/654-minnesota-street-uc-san-francisco/
// https://escholarship.org/uc/item/61t8z6ff
// Retain the artist's estimated recess as a view behind closed glazing.
// The original footprint supplies contact. No interior or entrance pin.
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
    // OSM v3 2020 (URL above), 10 m shared shell, confidence 2. SF address
    // register checked 2026. Earlier panorama annotations, dates unknown.
    // Confidence 1: vestibule extent, grade, closed leaves and finishes estimated.
    const reverse=near(ring[edge],south)
    b.campusArt={id,streetEdges:new Set([edge]),reverse,
      half:2.18,depth:2.85,gap:.82,face:.16,wall:lobby,
      drawElevation(b,k){
        if(k.i!==edge)return false
        lobby(b,{...k,wall:k.top})
        return true
      }
    }
    return
  }
}

function lobby(b,k){
  if(k.courtyard||!b.campusArt.streetEdges.has(k.i))return
  const {wall,l,box,T,parent}=k
  const {half,depth,gap,face}=b.campusArt
  const base=k.base
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // North to south, positive relief east. The viewer's left is south.
  const bay=(s,y,d,w,h,t,c,angle=0)=>{
    const a=.44*l+s
    box(x+a*dx+d*dz,base+y,z+a*dz-d*dx,w,h,t,yaw+angle,c)
  }
  const H=wall-base,ochre='#c6ac54',cream='#d8d0b6',silver='#9aa4ae'
  const shade='#292e30',trim='#53606b'
  function pane(s,y,d,w,h,turn=0){
    if(!T||!parent)return
    const glass=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({
      color:0x78969e,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide,roughness:.23}))
    const a=.44*l+s
    glass.position.set(x+a*dx+d*dz,base+y,z+a*dz-d*dx)
    glass.rotation.y=yaw+turn
    parent.add(glass)
  }
  // Fill the two unequal runs of the replaced wall only up to the recess.
  for(const side of [-1,1]){
    const end=l*(side<0?.44:.56)
    bay(side*(end+half)/2,H/2,-.07,end-half,H,.14,b.coat??cream)
    bay(side*2.39,1.66,.04,.41,3.32,.21,shade)
    bay(side*3.76,1.66,.18,2.32,3.32,.34,ochre)
    bay(side*2.58,1.64,.18,.09,3.28,.34,'#887236')
    bay(side*6.68,H/2,.043,3.52,H-.04,.08,side<0?'#c1c8d0':cream)
    bay(side*6.68,H-.53,.11,3.52,.085,.09,trim)
  }
  bay(0,(H+3.3)/2,.17,9.84,H-3.3,.32,ochre)
  bay(0,3.32,.2,5.24,.08,.35,'#705f36')
  bay(0,(H+2.86)/2,-.08,2*half,H-2.86,.16,cream)
  bay(0,3.08,.07,5.18,.44,.14,shade)
  // No inferred route beyond the entrance. All fixed panes end at the jambs.
  const mid=face-depth/2
  bay(0,1.45,face-depth-.06,half*2,2.9,.12,'#b4ab95')
  bay(0,2.92,mid,half*2,.12,depth,cream)
  for(let n=0;n<8;n++)for(let row=0;row<6;row++){
    const t=(row+.5)*depth/6
    bay((n-3.5)*half/4,-.04,face-t,half/4,.12,depth/6,(n+row)%2?'#958e82':'#9d968a')
  }
  for(const side of [-1,1]){
    bay(side*(half+.06),1.45,mid,.12,2.9,depth,cream)
    bay(side*(half-.02),.10,mid,.04,.16,depth,trim)
    const s=side*(half+gap)/2
    pane(s,1.28,face,half-gap-.05,2.27)
    for(const y of [.09,.79])bay(s,y,face,half-gap,.065,.06,silver)
    for(const a of [gap+.03,half])bay(side*a,1.43,face,.06,2.86,.075,silver)
    // Closed glazed leaves align with the two fixed sidelights.
    const leaf=side*gap/2
    pane(leaf,1.24,face,gap-.07,2.17)
    for(const t of [.025,gap-.025])bay(side*t,1.21,face,.05,2.38,.05,silver)
    for(const y of [.08,2.37])bay(leaf,y,face,gap,.09,.06,silver)
    bay(side*.13,1.23,face+.055,.04,.42,.04,trim)
    bay(s,.015,.49,half-gap,.03,.66,'#a29a89')
  }
  pane(0,2.64,face,half*2,.34)
  for(const y of [2.44,2.84])bay(0,y,face,half*2,.06,.075,silver)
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
      pane(a,y,d+.034,w/count-.055,h)
      for(const side of [-1,1])bay(a+side*(w/count-.04)/2,y,d+.05,.035,h,.05,silver)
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
