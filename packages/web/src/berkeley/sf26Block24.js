// 14/2622/6333 • 700 Terry A. Francois Boulevard, Miller & Lux, ground floor draft.
// OpenStreetMap contributors (ODbL), shared outline and ground-floor tenant:
// https://www.openstreetmap.org/way/1372789570
// https://www.openstreetmap.org/node/11976847170
// https://millerandluxrestaurant.com/pages/san-francisco
// https://img05.restaurantguru.com/rfec-Miller-and-Lux-Restaurant-exterior.jpg
// OSM 2026: high confidence level 0 tenant, shared ~43 m east edge, NOT a
// surveyed entrance. The way's level 2 doors do not serve this restaurant.
// Restaurant Guru exterior (undated, reviewed 2026): high confidence in
// four lights per leaf, transom, six bays towards the secondary door and
// dark tiled plinth. Entrance station, grade, pane widths and heights estimated.
// https://millerandluxrestaurant.com/pages/events-and-catering
// Gallery 5/8 (undated, reviewed 2026): wood and teal, medium confidence.
// map-ref: sf26-24-1372789570-l0. Low confidence reception extent and layout.
// No verified circulation beyond the public window room.
import {addBench} from '../worlds/earth/benches.js'
import {LANTERN} from '../characters/look/palette.js'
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
    if((b.segments?.[edge]??1)===1 && b.height>=4.2)fitEntry(b,edge)
    return
  }
}

// Work north to south so positive depth faces the waterfront.
function front(b,k,plan){
  if(k.courtyard)return
  const {box,base,wall,l}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const panel=(s,y,d,w,h,t,c)=>box(x+dx*s+dz*d,base+y,z+dz*s-dx*d,w,h,t,yaw,c)
  const iron='#29282a',bronze='#655c56',sill='#373435'
  const height=wall-base, fascia=Math.max(plan?3.02:0,Math.min(3.65,height*.56))
  const top=Math.min(height,fascia+3.8),pitch=l/16
  // Keep the adjoining tenant's portion quiet. The restaurant occupies
  // the southern end, where the dark frames sit proud of the glass.
  for(let n=0;n<16;n++){
    const s=(n+.5)*pitch
    const glass=['#4c565c','#46515a','#50595e','#434c52'][n%4]
    if(plan && n>=9)continue
    panel(s,fascia/2,.045,pitch-.025,fascia,.07,glass)
    panel(s,fascia*.22,.09,pitch-.045,fascia*.44,.025,'#31393c')
    panel(s,fascia+.36,.1,pitch-.014,.72,.16,n<9?'#797777':bronze)
    const upper=top-fascia-.72
    if(upper>.1)panel(s,top-upper/2,.055,pitch-.025,upper,.08,n%3?'#aec4c9':'#a3b9bf')
    panel(n*pitch+.025,fascia/2,.115,.05,fascia,.09,iron)
    if(upper>.1)panel(n*pitch+.025,top-upper/2,.11,.045,upper,.045,'#626b70')
  }
  const run=plan?9*pitch:l
  panel(run/2,.13,.12,run,.26,.15,sill)
  if(plan){
    panel(run/2,height/2-2,-.12,run,height+4,.24,'#777476')
    panel((l+run)/2,-2.1,-.12,l-run,3.8,.24,'#777476')
    reception(k,plan,panel,fascia,top)
  }
  panel(l/2,fascia,.15,l,.055,.11,iron)
  panel(l/2,fascia+.72,.15,l,.055,.11,iron)
  panel(l/2,top-.06,.13,l,.12,.18,iron)
  panel(l-.04,fascia/2,.12,.08,fascia,.12,iron)
  // Low bronze-edged tubs alternate with a taller clipped crown.
  for(const [bay,rise] of (plan?[[10.45,.46],[12.6,.85],[15.3,.51]]:[[10.3,.46],[12.6,.85],[15.3,.51]])){
    const s=bay*pitch
    panel(s,.07,.73,.73,.14,.63,iron)
    panel(s,.39,.73,.86,.56,.74,'#423c37')
    panel(s,.68,.73,.91,.055,.79,bronze)
    panel(s,.72+rise/2,.73,.77,rise,.63,'#354733')
    panel(s-.09,.73+rise,.71,.56,.17,.49,'#526346')
    panel(s+.27,.7+rise*.7,.88,.32,.31,.36,'#44583b')
  }
}


// One local plan, s south along the waterfront and d positive outdoors.
// Keep the full existing elevation if the shell cannot be replaced.
function fitEntry(b,edge){
  const art=b.campusArt,ring=b.rim[0]
  const [a,c]=[ring[edge],ring[(edge+1)%ring.length]]
  const [[x,z],[u,v]]=art.reverse?[c,a]:[a,c]
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,pitch=l/16
  const at=(s,d=0)=>[x+dx*s+dz*d,z+dz*s-dx*d]
  const yaw=-Math.atan2(dz,dx),start=9*pitch,mid=start+pitch/2
  const half=1.08,left=mid-half,right=mid+half,depth=4.6
  const walls=[[0,left],[right,l]]
  const plan=art.floorPlan={id:id+'-l0',level:0,estimated:true,at,yaw,
    start,mid,left,right,depth,l,pitch,floor:b.base,entry:at(mid),walls,
    partitions:[[start,-depth/2,.16,depth],[(start+l)/2,-depth,l-start,.16]],
    seating:[start+4*pitch,-depth+.52,4*pitch,.8]}
  art.entryId=plan.id+'-entry'
  // streets.footprint supplies the single wall segment after tile apply.
  // The map, walking height, door pin and split wall share this local frame.
  art.door={x:plan.entry[0],z:plan.entry[1],normal:Math.atan2(dz,-dx),
    id:art.entryId,length:right-left,primary:true}
  const local=(px,pz)=>[(px-x)*dx+(pz-z)*dz,(px-x)*dz-(pz-z)*dx]
  const room=(s,d)=>s>start+.08&&s<l-.18&&d>-depth+.08&&d<=0
  const throat=(s,d)=>s>left+.04&&s<right-.04&&d>=-.2&&d<=.38
  const [sx,sd,sw,st]=plan.seating
  const occupied=(s,d)=>Math.abs(s-sx)<sw/2&&Math.abs(d-sd)<st/2
  const rooms=[{x:start,z:-depth,w:pitch,d:depth,name:'Entrance',kind:'hall'},
    {x:start+pitch,z:-depth,w:l-start-pitch,d:depth,name:'Window seating',kind:'room'}]
  const plans=[{estimated:true,id:'0',y:0,floorLabel:'Ground floor (estimated)',rooms,
    doors:[[mid,0,right-left,0],[start+pitch,-depth/2,0,depth-.2]],
    windows:Array.from({length:6},(_,i)=>({x:start+(1.5+i)*pitch,z:0,width:pitch-.04})),
    furniture:[plan.seating],features:[
      {kind:'exit',name:'Terry A. Francois Boulevard',x:mid,z:0,outdoors:true,to:[]},
      {kind:'service',name:'Window seating',x:sx,z:sd+1.1,to:[]}]}]
  const obstacles=[...plan.partitions,[l,-depth/2,.36,depth],
    [(start+left)/2,0,left-start,.36],[(right+l)/2,0,l-right,.36],plan.seating]
    .map(([s,d,w,t])=>[s,0,d,w,3,t])
  art.mapAt=(px,pz,feet)=>{
    const [s,d]=local(px,pz)
    if(!room(s,d)||Math.abs(feet-.025)>1.9)return
    return {name:'Miller & Lux',plans,id:'0',room:rooms[s<start+pitch?0:1].name,
      x:s,z:d,planAngle:-yaw,obstacles,orientation:'Waterfront at bottom · estimated public area'}
  }
  art.walkAt=(px,pz)=>{
    const [s,d]=local(px,pz)
    if(throat(s,d)||room(s,d))return plan.floor
  }
  art.blockedAt=(px,pz)=>{
    if(Math.abs(px-b.x)>b.radius||Math.abs(pz-b.z)>b.radius)return false
    const [s,d]=local(px,pz)
    if(throat(s,d))return false
    if(room(s,d))return d>-.18||occupied(s,d)
    if(d>0)return false
    // Preserve the true rear footprint, including its slight taper.
    let inside=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [ax,az]=ring[i],[bx,bz]=ring[j]
      if((az>pz)!==(bz>pz)&&px<ax+(pz-az)*(bx-ax)/(bz-az))inside=!inside
    }
    return inside
  }
  art.splitContact=(i,wall)=>{
    if(i!==edge)return false
    for(const [lo,hi] of walls)wall(...at(lo),...at(hi))
    return true
  }
  art.interior=(house, {ground,store,offset,solid})=>{
    const grade=ground(...plan.entry)
    plan.floor=Number.isFinite(grade)?grade+.025:house.base
    plan.origin=offset
    art.door.y=plan.floor
    if(!store)return
    function contact([s,d,w,t],lo,hi,kind){
      const [px,pz]=at(s,d),y=offset.y+plan.floor
      store.add(solid(offset.x+px,offset.z+pz,w/2,t/2,yaw,y+lo,y+hi,kind))
    }
    contact([(start+l)/2,-depth/2,l-start,depth],-.2,0,'floor')
    contact([mid,.19,2*half,.38],-.15,0,'floor')
    for(const p of plan.partitions)contact(p,0,3.45,'wall')
    contact(plan.seating,0,1,'wall')
    for(const side of [left,right])contact([side,.54,.08,1.08],0,2.68,'wall')
  }
  art.drawElevation=(house,k)=>{
    if(k.i!==edge)return false
    plan.floor??=house.base
    house.doors.push({...art.door,y:plan.floor})
    front(house,{...k,base:plan.floor,wall:k.top},plan)
    return true
  }
}

function reception(k,p,panel,fascia,top){
  const {l,pitch,start,mid,left,right,depth}=p
  const iron='#272529',brass='#927653',oak='#815236',span=l-start,center=start+span/2
  const head=2.68,ceil=Math.max(head+.22,fascia),plinth=.49
  const {T,parent}=k,panes=[]
  const pane=(s,y,d,w,h,turn=0)=>panes.push([s,y,d,w,h,turn])
  // Single opaque floor, with adjacent stone courses and a flush outer sill.
  for(let i=0;i<8;i++)panel(center,-.1,-depth*(i+.5)/8,span,.2,depth/8,
    ['#817368','#796d63','#807165'][i%3])
  panel(mid,-.075,.19,right-left,.15,.38,'#988e83')
  for(const [s,d,w,t] of p.partitions)panel(s,ceil/2,d,w,ceil,t,oak)
  panel(center,ceil+.1,-depth/2,span,.2,depth,'#44372f')
  const [seat,back,width]=p.seating
  panel(seat,.21,back,width,.42,.8,'#49352c')
  panel(seat,.48,back,width,.12,.8,'#255054')
  panel(seat,.77,back-.3,width,.58,.18,'#204447')
  for(let i=0;i<6;i++){
    const s=start+(i+.5)*pitch
    panel(s,ceil-.04,-1.95,.32,.07,.32,LANTERN)
    panel(s,ceil/2,-depth+.11,.055,ceil,.055,'#523323')
  }
  // The north entry bay has no fixed glazing, rail or masonry below the head.
  for(let i=0;i<7;i++){
    const s=start+(i+.5)*pitch
    if(i){
      for(let j=0;j<6;j++)panel(s,(j+.5)*.075,.014,pitch,.075,.28,
        j%2?'#373537':'#434143')
      panel(s,.47,.036,pitch,.04,.32,'#716863')
      pane(s,(head+plinth)/2,.06,pitch-.04,head-plinth)
      panel(s-pitch/2,(head+plinth)/2,.06,.04,head-plinth,.1,iron)
    }
    panel(s,head+.026,.06,pitch,.052,.12,iron)
    pane(s,(head+.052+ceil)/2,.06,pitch-.04,ceil-head-.052)
    panel(s-pitch/2,(head+ceil)/2,.06,.04,ceil-head,.11,iron)
    panel(s,ceil+.36,0,pitch-.012,.72,.24,'#706564')
    if(top>ceil+.72){
      panel(s,(top+ceil+.72)/2,0,pitch,top-ceil-.72,.19,'#b4cbd0')
      panel(s-pitch/2,(top+ceil+.72)/2,.11,.045,top-ceil-.72,.055,iron)
    }
  }
  if(k.top-p.floor>top)panel(center,(k.top-p.floor+top)/2,0,span,k.top-p.floor-top,.22,'#817d7d')
  // Hold both hinged leaves fully open, outside the route, estimated open pose.
  for(const sign of [-1,1]){
    const s=sign<0?left:right,w=pitch/2-(right-left)/2
    panel(s+sign*w/2,head/2,0,w,head,.22,iron)
    for(const d of [.04,1.04])panel(s,head/2,d,.08,head,.08,iron)
    for(let j=0;j<=4;j++)panel(s,.04+j*.65,.54,.084,.08,.92,iron)
    for(let j=0;j<4;j++)pane(s,.365+j*.65,.54,.92,.57,Math.PI/2)
    panel(s-sign*.063,1.15,.93,.042,.56,.04,brass)
  }
  const glass=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshStandardMaterial({color:0x789299,transparent:true,opacity:.32,
      roughness:.26,side:T.DoubleSide,depthWrite:false}),panes.length)
  const pose=new T.Object3D()
  panes.forEach(([s,y,d,w,h,turn],i)=>{
    const [x,z]=p.at(s,d)
    pose.position.set(x,p.floor+y,z)
    pose.rotation.y=p.yaw+turn
    pose.scale.set(w,h,1)
    pose.updateMatrix()
    glass.setMatrixAt(i,pose.matrix)
  })
  glass.name=p.id+'-glass'
  parent.add(glass)
  // Tie the seat registration lifetime to this exact mounted room.
  const [bx,bz]=p.at(seat,back+.12)
  pose.position.set(bx,p.floor,bz)
  pose.rotation.y=p.yaw
  pose.scale.set(width/2.78,.54/.52,1)
  pose.updateMatrix()
  addBench(glass,pose.matrix,p.origin)
}