import {addBench} from '../worlds/earth/benches.js'

// Ritual, Mission - https://ritualcoffee.com/location/mission/ (2020 page, high confidence).
// https://ritualcoffee.com/wp-content/uploads/2020/09/Valenciaoutsidevivid-scaled.jpg
// Official 2020 upload, exposure date unknown. High: open central bay, two
// five-light bands, white parapet, red canopy, blue tiled piers and aprons.
// Medium: rectify jambs ~415/550 within x=230..730 in 900px reference.
// Low: sill, clear height, canopy run, public floor depth and furnishings.
// map-ref: sf26-14-valencia-1026
// Checked 2026-12-28, photo dates unknown. Open, level-looking centre approach:
// https://ritualcoffee.com/wp-content/uploads/2020/09/ritual-on-mission-e1604864739584.jpg
// https://media.cntraveler.com/photos/5a8037ba54350142364a3cf1/16%3A9/w_2560%2Cc_limit/Ritual__2018_27657680584_d41405a5f5_k.jpg
// Interior window bar with dark seats, high confidence placement only:
// https://s.hdnux.com/photos/01/20/40/63/21105887/4/rawImage.jpg
// No surveyed plan. Front bay limit and seat spacing inferred. Walk pending.
// OSM v4 (2023), high confidence footprint, mapped 6m height unconfirmed.
// 1026 Valencia, west side. OpenStreetMap contributors:
// https://www.openstreetmap.org/way/258956377 (retail, 6 m)
// https://www.openstreetmap.org/node/443372068 (Ritual Coffee Roasters)
// https://www.openstreetmap.org/node/14428222601 (bike parking)

const id='sf26-14-valencia-1026'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.7564652,-122.4212415)
  const south=frame.position(37.7563988,-122.4212348)
  const rear=frame.position(37.7564478,-122.4215157)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    const ring=b.rim?.[0]
    if(!ring||Math.hypot(b.x-north[0],b.z-north[1])>24)continue
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    const p=ring[edge],q=ring[(edge+1)%ring.length]
    const [[x,z],[u,v]]=near(p,north)?[p,q]:[q,p]
    const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
    const at=(s,d=0)=>[x+s*dx+d*dz,z+s*dz-d*dx]
    const a=.375*l,c=.628*l,m=(a+c)/2,yaw=-Math.atan2(dz,dx)
    const [cx,cz]=at(m),name='Ritual Coffee Roasters'
    const door={x:cx,z:cz,normal:Math.atan2(dz,-dx),length:c-a,primary:true,id}
    const seats=[.11*l,.25*l]
    const layout={edge,l,at,a,c,m,yaw,dx,dz,seats,open:false}
    const plans=[{building:id,id:'1',y:0,floorLabel:'1',estimated:true,trainingEligible:false,
      source:'https://ritualcoffee.com/location/mission/',
      rooms:[{id:id+'/front',name,kind:'room',x:.06-m,z:0,w:l-.12,d:5.72}],
      doors:[[0,0,c-a,0]],features:[],links:[],
      windows:[[.28,a-.1],[c+.1,l-.28]].map(([u,v])=>({x:(u+v)/2-m,width:v-u})),
      furniture:[[.18*l-m,.49,.29*l,.52],...seats.map(s=>[s-m,1.21,.42,.42])]}]
    b.name??=name
    b.campusArt={id,streetEdges:new Set([edge]),layout,door,plans,entryId:id,
      interior:floor,
      mapAt(X,Z,Y){
        if(!layout.open||Y<-.6||Y>3.5)return
        const s=(X-x)*dx+(Z-z)*dz,d=(Z-z)*dx-(X-x)*dz
        if(s<.06||s>l-.06||d<0||d>5.72)return
        return {id:'1',plans,x:s-m,z:d,name,room:name,planAngle:-yaw}
      },
      walkAt(X,Z){
        if(!layout.open||Math.abs(X-cx)>8||Math.abs(Z-cz)>8)return
        const s=(X-x)*dx+(Z-z)*dz,d=(Z-z)*dx-(X-x)*dz
        if(s>=.06&&s<=l-.06&&d<=5.72&&(d>=0||d>=-.16&&s>=a&&s<=c))return layout.grade
      },
      splitContact(n,wall){
        if(!layout.open||n!==edge)return false
        wall(x,z,...at(a))
        wall(...at(c),u,v)
        return true
      },
      drawElevation(h,k){
        if(!layout.open||k.i!==edge)return false
        cafe(h,k)
        return true
      },
      // Segmented fallback retains the engine wall and collision. No false portal.
      wall(h,k){if(!k.courtyard&&k.i===edge)cafe(h,k)}
    }
    return
  }
}

function floor(b,{box,ground,store,offset,solid}){
  const f=b.campusArt.layout,{l,at,m,yaw}=f
  // Only the fitted shell has segment counts. Resolve once here, before
  // district draws the contact runs and the matching street elevation.
  f.open=b.segments?.[f.edge]===1
  if(!f.open)return
  f.offset=offset
  const y=f.grade=ground(...at(m,.12))+.018
  const top=b.eave??b.base+6
  f.lintel=Math.min(2.42,top-y-1.3)
  if(store){
    const [x,z]=at(m)
    store.add(solid(offset.x+x,offset.z+z,(f.c-f.a)/2,.12,yaw,
      offset.y+y+f.lintel,offset.y+top,'wall'))
  }
  // Keep the inferred public area shallow, inside the mapped side walls.
  // One continuous landing to the street. No raised strip across the route.
  function slab(s,d,w,depth,low,high,tint){
    const [x,z]=at(s,d)
    box(x,(low+high)/2,z,w,high-low,depth,yaw,tint)
    if(store)store.add(solid(offset.x+x,offset.z+z,w/2,depth/2,yaw,
      offset.y+low,offset.y+high,high===y?'floor':'wall'))
  }
  slab(l/2,-2.84,l-.12,6,y-.2,y,'#aaa497')
  slab(l/2,-5.78,l,.12,y,top,'#d5cabc')
  // Estimated counter behind north display glass, clear of the entrance.
  slab(l*.18,-.49,l*.28,.48,y,y+.91,'#9a6241')
  slab(l*.18,-.49,l*.29,.52,y+.91,y+.96,'#d2a772')
}

function cafe(b,k){
  const {l,at,a,c,m,yaw,dx,dz,grade}=b.campusArt.layout
  const {box,parent,T}=k,base=grade??k.base
  const h=(k.top??k.wall)-base
  const part=(s,y,d,w,height,t,color)=> {
    if(height>0&&w>0)box(...xyz(s,y,d),w,height,t,yaw,color)
  }
  function xyz(s,y,d){
    const [x,z]=at(s,d)
    return [x,base+y,z]
  }
  const white='#eeeae2',silver='#abb6bb',red='#bf3035',ink='#263944'
  const tile='#252951',head=Math.min(2.94,h-.9),sill=.86
  const cut=!!T
  let glass,group
  if(cut){
    group=new T.Group()
    parent.add(group)
    glass=new T.MeshStandardMaterial({color:0xadcad6,transparent:true,opacity:.29,
      roughness:.19,side:T.DoubleSide,depthWrite:false})
    parent.addEventListener('removed',()=>{
      for(const mesh of group.children)mesh.geometry.dispose()
      glass.dispose()
    })
    b.doors.push(b.campusArt.door)
  }
  function pane(s,y,w,height){
    if(!cut)return part(s,y,.024,w,height,.035,'#536878')
    const mesh=new T.Mesh(new T.PlaneGeometry(w,height),glass)
    mesh.rotation.y=yaw
    mesh.position.set(...xyz(s,y,.018))
    group.add(mesh)
  }
  // Backing ends at the sill or begins above the transom. Both jambs
  // terminate at the same coordinates as the two collision runs.
  const lintel=cut?b.campusArt.layout.lintel:Math.min(2.42,head-.4)
  part(l/2,(h+head)/2,0,l,h-head,.22,white)
  part(l/2,h-.105,.13,l,.14,.19,white)
  part(l/2,h-.235,.125,l,.055,.16,silver)
  for(const [left,right] of [[.28,a-.1],[c+.1,l-.28]]){
    const w=right-left,s=(left+right)/2
    part(s,(sill-.5)/2,0,w,sill+.5,.2,tile)
    part(s,sill,.055,w,.065,.24,silver)
    pane(s,(sill+head)/2,w,head-sill)
    for(const u of [left+.03,s,right-.03])
      part(u,(head+sill)/2,.05,.06,head-sill,.11,silver)
    // Grout is inset in the tile face, away from the walking surface.
    for(let y=.13;y<sill-.04;y+=.13)part(s,y,.10,w,.009,.012,'#585776')
    for(let x=left+.13;x<right;x+=.13)part(x,sill/2,.10,.008,sill,.01,'#555573')
  }
  for(const x of [.14,l-.14])part(x,(head-.5)/2,0,.28,head+.5,.22,tile)
  for(const x of [a-.05,c+.05])part(x,head/2,0,.10,head,.27,silver)
  part(m,lintel+.045,0,c-a,.09,.24,silver)
  pane(m,(lintel+.09+head)/2,c-a,head-lintel-.09)
  part(l/2,head,.09,l,.09,.23,silver)
  const band=Math.min(1.05,h-head-.45)
  for(const x of [.32,l/2+.085]){
    const w=l/2-.405,y=head+.32+band/2
    part(x+w/2,y,.127,w,band,.045,'#91a3ac')
    for(let j=0;j<=5;j++)part(x+j*w/5,y,.17,.046,band,.085,white)
    for(const v of [-1,1])part(x+w/2,y+v*band/2,.17,w+.06,.065,.14,white)
  }
  // Projecting fabric and front valance, high enough to clear the lintel.
  if(cut){
    const cloth=new T.MeshStandardMaterial({color:red,roughness:.95})
    const awning=new T.Mesh(new T.BoxGeometry(l-.28,.045,1.31),cloth)
    awning.rotation.order='YXZ'
    awning.rotation.set(-.24,yaw,0)
    awning.position.set(...xyz(l/2,head-.025,.77))
    group.add(awning)
    parent.addEventListener('removed',()=>cloth.dispose())
  }else part(l/2,head-.17,.77,l-.28,.06,1.31,red)
  part(l/2,head-.28,1.4,l-.28,.2,.05,red)
  for(const x of [.24,l-.24])part(x,head-.22,.76,.045,.045,1.3,ink)
  const [sx,sz]=at(mid)
  k.signs.push({name:'RITUAL',engraved:true,theme:{tint:white},plaque:base+1.69,
    projection:.13,letterHeight:.22,
    front:{a:sx,c:sz,nx:dz,nz:-dx,l:1.56}})
  // The window seats face Valencia from behind the counter. Keep the
  // sidewalk and the full central opening clear in the daytime open view.
  if(cut)for(const s of b.campusArt.layout.seats){
    const seat=new T.Matrix4().makeRotationY(yaw+Math.PI)
    seat.scale(new T.Vector3(.42/2.78,.66/.52,1))
    seat.setPosition(...xyz(s,0,-1.21))
    addBench(parent,seat,b.campusArt.layout.offset)
    part(s,.64,-1.21,.42,.04,.42,ink)
    for(const side of [-.18,.18]){
      for(const d of [-1.39,-1.03])part(s+side,.31,d,.03,.62,.03,ink)
      part(s+side,.24,-1.21,.026,.026,.38,ink)
    }
    part(s,.24,-1.03,.38,.026,.026,silver)
  }
  // Rack centre about 1.45 m south and 5.18 m out from the north jamb.
  for(const s of [1,1.9])part(s,.42,5.18,.065,.84,.065,ink)
  part(1.45,.84,5.18,.96,.065,.065,silver)
}
