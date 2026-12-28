// Grand Theater, 2665 Mission Street. https://grayarea.org/about/
// Gray Area's design reference (angled reader boards, blue bands and drum):
// https://grayarea.org/wp-content/uploads/2014/08/marquee-donors.jpg
// OSM contributors via OpenFreeMap 20261220_080001_pt/14/2620/6333.pbf
// Group 34429260, Gray Area POI 136961956841. Coordinates in metres E/S
// of 37.765,-122.4196. Height 10 m in tile. Entry divisions, upper relief,
// canopy projection, poster designs and sidewalk details are estimates.
const id='sf26-07-grand-2665'
const clear=1,depth=4.5
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.85
  const south=p=>near(p,95.1,1188.9),north=p=>near(p,93.7,1170.9)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const r=b.rim?.[0]
    if(!r?.some(p=>near(p,141.4,1178.5)))continue
    const e=r.findIndex((p,n)=>{
      const q=r[(n+1)%r.length]
      return south(p)&&north(q)||north(p)&&south(q)
    })
    if(e<0)continue
    const [a,c]=north(r[e])?r[(e+1)%r.length]:r[e]
    const [u,v]=north(r[e])?r[e]:r[(e+1)%r.length]
    const len=Math.hypot(u-a,v-c),dx=(u-a)/len,dz=(v-c)/len
    const at=(s,d)=>[a+(len/2+s)*dx+d*dz,c+(len/2+s)*dz-d*dx]
    // Public retail lobby, high confidence in use only, 2014 upload, p.1:
    // https://grayarea.org/wp-content/uploads/2014/07/gray-area-floorplanv2.pdf
    // Position, 2 m opening, level grade and lobby depth are estimates.
    b.campusArt={id,entryId:id,faces:new Map([[e,{reverse:north(r[e])}]]),
      streetEdges:new Set([e]),wall:grand,
      drawElevation(house,k){
        if(k.i!==e)return false
        grand(house,{...k,wall:k.top})
        const [x,z]=at(0,0);
        (house.doors??=[]).push({x,z,normal:Math.atan2(dz,-dx),length:2*clear,y:house.base,primary:true})
        return true
      },
      splitContact(i,wall){
        if(i!==e)return false
        for(const side of [-1,1])wall(...at(side*clear,0),...at(side*len/2,0))
        return true
      },
      interior(house,{box,store,offset,solid}){
        const y=house.base,turn=-Math.atan2(dz,dx)
        // Bound the observed lobby. Do not expose the unverified auditorium.
        function partition(s,d,w,t){
          const [x,z]=at(s,d)
          box(x,y+1.9,z,w,3.8,t,turn,'#494347')
          if(store)store.add(solid(offset.x+x,offset.z+z,w/2,t/2,turn,offset.y+y,offset.y+y+3.8,'wall',{}))
        }
        partition(0,-depth-.1,len,.2)
        for(const side of [-1,1])partition(side*(len/2-.14),-depth/2,.2,depth)
        const [x,z]=at(0,-depth/2)
        box(x,y+3.66,z,len-.3,.16,depth,turn,'#ebe5db')
        if(store)store.add(solid(offset.x+x,offset.z+z,len/2-.2,depth/2,turn,offset.y+y-.15,offset.y+y+.02,'roof',{}))
      }
    }
    return
  }
}
function grand(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {l,box,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,h=wall-base
  // South to north. Positive depth points west toward Mission.
  function slab(s,y,d,w,a,t,c,turn=0){
    box(x+(s+l/2)*dx+d*dz,base+y,z+(s+l/2)*dz-d*dx,w,a,t,turn-Math.atan2(dz,dx),c)
  }
  const ink='#212833',silver='#adb9bd',white='#fff6df',blue='#259bd0'
  // One lintel over the public opening and sidelights. No full-height backing.
  slab(0,(h+3.35)/2,.025,l,h-3.35,.12,'#dedbd1')
  slab(0,3.55,.08,l,.4,.12,ink)
  for(const side of [-1,1]){
    slab(side*4.925,1.675,.035,3.21,3.35,.21,ink)
    const end=l/2-8.77
    if(end>0)slab(side*(8.77+end/2),1.675,.035,end,3.35,.21,ink)
  }
  const {T,parent}=k,turn=-Math.atan2(dz,dx)
  const room=T&&new T.Group()
  if(room){
    room.position.set((x+u)/2,base,(z+v)/2)
    room.rotation.y=turn
    parent.add(room)
  }
  // Local +Z faces inside. Only actual panes get transmitting material.
  const glazing=T&&new T.MeshStandardMaterial({color:0xb3ced8,transparent:true,opacity:.26,roughness:.22,depthWrite:false,side:T.DoubleSide})
  function pane(s,y,d,w,a){
    if(!room)return
    const mesh=new T.Mesh(new T.PlaneGeometry(w,a),glazing)
    mesh.position.set(s,y,-d)
    room.add(mesh)
  }
  slab(0,h-.15,.12,l,.29,.28,ink)
  for(const side of [-1,1]){
    for(let n=0;n<3;n++){
      const top=h-.35-n*.34
      slab(side*(4.3+n*.38),(top+4)/2,.19,.21,top-4,.31,ink)
      slab(side*(4.3+n*.38),(top+4)/2,.36,.067,top-4,.045,blue)
      slab(side*2.15,top,.18,4.5+n*.76,.16,.24,ink)
    }
    for(const y of [5.4,5.69,5.98])slab(side*7,y,.16,3.85,.115,.23,silver)
    // Gray Area lobby, 2024 upload, high confidence in tall lights and low rails.
    // https://grayarea.org/wp-content/uploads/2024/06/%C2%A9Barak-Shrama-12-scaled.jpg
    // Bay widths and mirrored placement estimated from the existing frontage.
    const bay=side*7.65
    slab(bay,.065,.185,2.24,.13,.27,'#656462')
    for(const offset of [-1.08,0,1.08])
      slab(bay+offset,1.74,.225,.08,3.22,.17,silver)
    for(const offset of [-.54,.54]){
      pane(bay+offset,1.74,.174,1,3.06)
      for(const y of [.17,3.31])slab(bay+offset,y,.222,1,.08,.164,silver)
      slab(bay+offset,1.02,.262,1,.085,.106,'#50463e')
    }
    // Paired illuminated poster cases and a shallow pavement plinth.
    for(const offset of [4.35,5.72]){
      const s=side*offset
      slab(s,1.79,.21,1.22,1.92,.2,silver)
      slab(s,1.79,.33,1.09,1.78,.05,offset<5?'#af463e':'#13647c')
      for(let n=0;n<6;n++)slab(s,1.37+n*.19,.37,.23+.68*Math.sin(n*.65),.09,.045,white)
      slab(s,1.08,.37,.82,.055,.04,white)
    }
    slab(side*5.1,.18,.26,3.1,.34,.43,'#62676b')
    slab(side*3.43,1.77,.27,.31,3.53,.45,silver)
  }
  // 2024 lobby photo above: paired dark leaves, round lights and vertical pulls.
  // Open pose is illustrative. All fixed framing stops outside the clear width.
  const head=2.48
  for(const side of [-1,1]){
    for(const s of [1.05,2.15,3.25])slab(side*s,1.685,.11,.1,3.33,.22,silver)
    for(const s of [1.6,2.7]){
      pane(side*s,1.72,.09,1,3.24)
      slab(side*s,.06,.11,1,.08,.21,silver)
      slab(side*s,1,.19,1,.085,.1,'#514234')
    }
    slab(side*.5,2.97,.08,1,.76,.12,ink)
    const s=side*(clear+.045)
    // Both leaves park against the inner jambs. Build around each porthole.
    for(const [y,a] of [[.66,1.24],[2.06,.8]])slab(s,y,-.51,.075,a,.98,'#504a4c')
    for(const d of [-.855,-.165])slab(s,1.47,d,.075,.38,.29,'#504a4c')
    slab(side*1.009,1.01,-.87,.018,.36,.046,silver)
    if(room){
      const frame=new T.Shape()
      frame.moveTo(-.2,-.19)
      frame.lineTo(.2,-.19)
      frame.lineTo(.2,.19)
      frame.lineTo(-.2,.19)
      frame.closePath()
      const hole=new T.Path()
      hole.absarc(0,0,.165,0,Math.PI*2,true)
      frame.holes.push(hole)
      const disk=new T.Mesh(new T.CircleGeometry(.15,24),glazing)
      const bezel=new T.Mesh(new T.RingGeometry(.15,.184,24),new T.MeshStandardMaterial({color:0xc2c5c6,side:T.DoubleSide}))
      const panel=new T.Mesh(new T.ShapeGeometry(frame),new T.MeshStandardMaterial({color:0x504a4c,side:T.DoubleSide}))
      for(const mesh of [disk,bezel,panel]){
        mesh.rotation.y=Math.PI/2
        mesh.position.set(mesh===bezel?side*1.004:s,1.47,.51)
        room.add(mesh)
      }
    }
  }
  slab(0,head+.055,.08,2,.11,.22,silver)
  slab(0,.01,.125,2,.02,.25,'#908e85')
  for(const side of [-1,1])slab(side*.502,.005,.775,.996,.022,1.04,side<0?'#948e84':'#9e988d')
  if(room){
    lobbyFloor(T,room,l)
    const lamp=new T.MeshStandardMaterial({color:0xffeed2,emissive:0xffd296,emissiveIntensity:k.night?1.2:.32})
    for(const s of [-2,0,2]){
      const light=new T.Mesh(new T.CylinderGeometry(.09,.09,.035,16),lamp)
      light.position.set(s,3.57,1.4)
      room.add(light)
    }
  }
  // V-shaped canopy with a stepped soffit and two banks of lamps.
  for(let n=0;n<6;n++)slab(0,3.56,.27+n*.49,12.2-1.83*n,.25,.5,ink)
  for(const side of [-1,1]){
    const slope=-side*.39
    for(const [y,a,c] of [[4.37,1.48,white],[3.71,.17,ink],[5.06,.19,ink],[5.21,.08,blue]])
      slab(side*3.42,y,1.93,6.08,a,.23,c,slope)
    for(const y of [4.02,4.33,4.64])slab(side*3.42,y,2.07,6,.027,.025,silver,slope)
    for(let n=0;n<10;n++)slab(side*(.84+n*.55),3.405,2.67-n*.222,.125,.075,.125,white)
  }
  for(let n=-4;n<=4;n++){
    const a=n*.35
    for(const [y,height,c] of [[4.46,1.64,silver],[3.71,.22,blue],[5.2,.22,blue]])
      slab(.71*Math.sin(a),y,2.93+.71*Math.cos(a),.265,height,.115,c,-a)
  }
}

// Photo-derived reddish terrazzo with a circular ochre inlay. Pattern estimated.
// Single opaque surface, with mipmaps for the aggregate at a distance.
function lobbyFloor(T,room,l){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#834f45'
  ctx.fillRect(0,0,1024,256)
  for(const [x,y,r,c] of [[512,126,106,'#cc9959'],[533,131,74,'#ac603a']]){
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
  }
  let seed=2665
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let n=0;n<24000;n++){
    ctx.fillStyle=rand()<.5?'#fff6d733':'#20181b33'
    ctx.fillRect(rand()*1024,rand()*256,1.5,1)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const floor=new T.Mesh(new T.PlaneGeometry(l-.28,depth),new T.MeshStandardMaterial({map,roughness:.9}))
  floor.rotation.x=-Math.PI/2
  floor.position.set(0,.02,depth/2)
  room.add(floor)
}
