// 2740 Mission, west sidewalk. OSM contributors, east edge of the
// 2740/2744 building, south to north as seen from across Mission.
// https://www.openstreetmap.org/way/258637531
// https://www.openstreetmap.org/node/13700173434
// Claudia Escobar, Mission Local, opening day (dark fascia, red pier,
// broad glass and pale letters). Historical treatment, not a current survey.
// https://missionlocal.org/wp-content/uploads/2012/12/1.jpeg
// Wallace Architects proposal, massing and separate narrow left bay:
// https://missionlocal.org/wp-content/uploads/2011/04/Picture-5.png
// Bay split, heights, finishes, threshold and sidewalk seams estimated.
const id='sf26-08-w258637531'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6334)return
  const south=frame.position(37.7530343,-122.4186613)
  const north=frame.position(37.7531644,-122.4186729)
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    for(let e=0;e<ring.length;e++){
      const p=ring[e],q=ring[(e+1)%ring.length]
      const reverse=near(p,north)&&near(q,south)
      if(!reverse&&!(near(p,south)&&near(q,north)))continue
      if(b.segments?.[e]!==undefined&&b.segments[e]!==1)continue
      b.campusArt=frontage(e,reverse?q:p,reverse?p:q)
      b.name??='Pollo Campero'
      return
    }
  }
}

// map-ref: sf26-08-w258637531-entry
// OSM way above (2020), Overture buildings (checked 2026,
// https://docs.overturemaps.org/examples/overture-tiles/): 8 m, shared
// footprint, high confidence in edge, not independent height surveys.
// 2026 OSM node confirms tenant only. Mission Local 2012 image above:
// high confidence twin lights, pale surround, dark right entry and transom.
// Low confidence clear width, swing, tile, grade and public lobby depth.
// No measured floor plan. Stop the draft at the back of the entry area.
function frontage(edge,[x,z],[u,v]){
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const at=(s,d=0)=>[x+s*dx-d*dz,z+s*dz+d*dx]
  const split=l*.29,end=l-.42,mid=(split+end)/2,span=end-split
  const left=split+.08,right=end-.16,depth=4.2
  const axis=split+.745*span,half=1.09,a=axis-half,c=axis+half
  const [px,pz]=at(axis),door={x:px,z:pz,normal:yaw,length:2*half,primary:true,id}
  const plans=[{id:id+'-G',name:'Pollo Campero - Entry (estimated)',level:0,
    rooms:[{x:left,z:-depth,w:right-left,d:depth,name:'Entry'}],
    doors:[[axis,0,2*half,0]],doorIds:['entrance'],windows:[],shelves:[]}]
  let floor,leaves=[],angle=0
  function mapAt(X,Z,Y){
    const s=(X-x)*dx+(Z-z)*dz,d=(Z-z)*dx-(X-x)*dz
    if(s<left||s>right||d>0||d< -depth||Y<-.6||Y>3.5)return
    return {plans,id:plans[0].id,x:s,z:d,planAngle:-yaw,name:'Pollo Campero'}
  }
  function tickEntry(X,Z){
    const target=Math.hypot(X-px,Z-pz)<2.8?Math.PI/2:0
    angle+=Math.sign(target-angle)*Math.min(.19,Math.abs(target-angle))
    for(const hinge of leaves)hinge.rotation.y=hinge.userData.side*angle
  }
  function splitContact(i,wall){
    if(i!==edge)return false
    wall(...at(0),...at(a))
    wall(...at(c),...at(l))
    return true
  }
  function interior(b,{ground,store,offset,solid}){
    floor=ground(px,pz)+.035
    if(!store||!offset)return
    const add=(s,d,w,t,lo,hi,kind)=>{
      const [X,Z]=at(s,d)
      store.add(solid(offset.x+X,offset.z+Z,w/2,t/2,yaw,
        offset.y+floor+lo,offset.y+floor+hi,kind))
    }
    add((left+right)/2,-depth/2,right-left,depth,-.14,0,'floor')
    add(axis,.62,2*half,1.24,-.14,0,'floor')
    for(const s of [left-.06,right+.06])add(s,-depth/2,.12,depth,0,3.7,'wall')
    add((left+right)/2,-depth-.06,right-left,.12,0,3.7,'wall')
  }
  function drawElevation(b,k){
    if(k.i!==edge)return false
    const {T,parent,box,signs,night}=k,base=floor??k.base
    const band=(s,y,d,w,h,t,color)=>box(...position(s,y,d),w,h,t,yaw,color)
    function position(s,y,d){const [X,Z]=at(s,d);return [X,base+y,Z]}
    const iron='#312e32',red='#a43226',sand='#daa16c',cream='#ffedc2'
    const h=k.top-base,top=Math.min(4.85,h*.78),glass=top*.72
    const head=2.34,metal='#cec9b9',width=right-left,center=(right+left)/2
    b.doors.push({...door,y:base})
    const group=new T.Group()
    group.position.set(...position(0,0,0))
    group.rotation.y=yaw
    parent.add(group)
    const pane=new T.MeshStandardMaterial({color:0xb3d2da,transparent:true,opacity:.3,
      roughness:.18,depthWrite:false,side:T.DoubleSide})
    const steel=new T.MeshStandardMaterial({color:0x403c39,roughness:.42})
    function part(owner,X,Y,Z,w,height,t,mat){
      const mesh=new T.Mesh(new T.BoxGeometry(w,height,t),mat)
      mesh.position.set(X,Y,Z)
      owner.add(mesh)
    }
    // Same cut as splitContact. Fixed glazing stops outside both jambs.
    band(l/2,(h+glass)/2,0,l,h-glass,.2,sand)
    band(split/2,glass/2,-.06,split,glass,.16,sand)
    band((l+end)/2,glass/2,-.06,l-end,glass,.16,iron)
    band(l/2,h-.22,.16,l,.29,.33,'#965638')
    band(l/2,h-.05,.23,l,.12,.47,cream)
    // Keep the south entrance independent of the restaurant.
    band(split/2,glass/2,.11,split-.68,glass,.16,'#574239')
    band(split/2,glass*.48,.21,1.42,glass*.94,.1,iron)
    band(split/2,glass*.58,.28,1.2,glass*.62,.05,'#546269')
    band(split/2+.47,1,.34,.07,.42,.08,cream)
    band(split/2,glass+.12,.42,split-.38,.2,.88,'#82432e')
    band(split-.22,h*.48,.19,.55,h*.96,.38,red)
    band(l-.21,top/2,.15,.42,top,.3,'#774438')
    const start=left+.54,stop=a-.28
    for(const [lo,hi] of [[split,start],[stop,a],[c,end]])
      band((lo+hi)/2,glass/2,0,hi-lo,glass,.35,iron)
    for(const s of [start,(start+stop)/2,stop])
      band(s,glass/2,.07,.095,glass,.16,metal)
    for(const y of [.28,head,glass-.06])band((start+stop)/2,y,.07,stop-start,.105,.16,metal)
    band((start+stop)/2,.13,0,stop-start,.26,.24,'#554940')
    for(const s of [start+(stop-start)*.25,start+(stop-start)*.75]){
      part(group,s,(head+.28)/2,.04,(stop-start)/2-.09,head-.37,.018,pane)
      part(group,s,(head+glass)/2,.04,(stop-start)/2-.09,glass-head-.13,.018,pane)
    }
    band(axis,head+.055,0,2*half,.11,.24,iron)
    part(group,axis,(head+.11+glass)/2,0,2*half,glass-head-.11,.02,pane)
    leaves=[]
    for(const side of [1,-1]){
      const hinge=new T.Group(),s=side*half/2
      hinge.position.x=axis-side*half
      hinge.userData.side=side
      hinge.rotation.y=side*angle
      group.add(hinge)
      leaves.push(hinge)
      part(hinge,s,head/2,0,half-.09,head-.17,.022,pane)
      for(const X of [side*.025,side*(half-.025)])part(hinge,X,head/2,0,.045,head-.02,.072,steel)
      for(const Y of [.06,head-.05])part(hinge,s,Y,0,half-.05,.085,.075,steel)
      for(const D of [-.06,.06])part(hinge,side*(half-.12),1.06,D,.035,.48,.1,steel)
    }
    // One opaque slab per patch. Tile joints stay in the mipmapped finish.
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=128
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#988574';ctx.fillRect(0,0,128,128)
    ctx.fillStyle='#d7c4aa';ctx.fillRect(1,1,126,126)
    const texture=new T.CanvasTexture(canvas)
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.repeat.set(width/.55,depth/.55)
    texture.colorSpace=T.SRGBColorSpace
    part(group,center,-.07,-depth/2,width,.14,depth,new T.MeshStandardMaterial({map:texture,roughness:.95}))
    for(const s of [left-.06,right+.06])band(s,1.85,-depth/2,.12,3.7,depth,'#dfba87')
    band(center,1.85,-depth-.06,width,3.7,.12,'#b67545')
    band(center,3.76,-depth/2,width,.12,depth,cream)
    const lamp=new T.MeshStandardMaterial({color:0xffebc9,emissive:0xffce88,emissiveIntensity:night?1.5:.25})
    for(const s of [left+2,axis])part(group,s,3.67,-1.9,.42,.06,.42,lamp)
    band(mid,(top+glass)/2,.24,span,top-glass,.49,'#493635')
    band(mid,top,.34,span,.12,.69,'#c97233')
    band(mid,glass,.46,span,.14,.94,iron)
    for(const f of [.14,.47,.81])band(split+span*f,glass-.08,.68,.63,.035,.21,cream)
    signs.push({name:'POLLO CAMPERO',engraved:true,theme:{tint:'#493635'},
      plaque:base+(glass+top)/2,letterHeight:Math.min(.78,(top-glass)*.61),projection:.52,
      front:{a:x+mid*dx,c:z+mid*dz,nx:-dz,nz:dx,l:span*.9}})
    for(const [lo,hi] of [[split,a],[a,c],[c,end]]){
      band((lo+hi)/2,-.07,.62,hi-lo,.14,1.24,lo===a?'#73675b':'#beb5a7')
      band((lo+hi)/2,-.075,1.63,hi-lo,.14,.82,'#c6bcae')
    }
    return true
  }
  return {id,entryId:id,streetEdges:new Set([edge]),door,mapAt,tickEntry,
    interior,splitContact,drawElevation,wall(){}}
}
