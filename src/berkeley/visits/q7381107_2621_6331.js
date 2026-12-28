// Russ Building, 235 Montgomery. OpenStreetMap contributors, way 129142347,
// parts from OpenFreeMap 20261220_080001_pt, east/south metres from survey pin.
// Match the individual parts, never extrude the hidden 132.6 m outline.
const survey=[
  [8,[[-16,-45.5],[13.7,-50.2],[14.6,-44.5],[11.3,-43.6],[14.2,-29],[-5.7,-25.7],[-4.7,-19.5],[-11.8,-18.1]]],
  [8,[[16,-17.6],[18.4,-2.5],[22.2,-3],[23.6,5.5],[0,9.3],[-3.8,-14.3]]],
  [59,[[14.6,-44.5],[13.7,-50.2],[-16,-45.5],[-18.4,-59.6],[26.9,-67.2],[30.2,-46.9]]],
  [59,[[22.2,-3],[36.8,-5.8],[40.1,14.9],[1.9,21.1],[0,9.3],[23.6,5.5]]],
  [81,[[30.2,-46.9],[30.7,-41.7],[12.3,-38.9],[11.3,-43.6]]],
  [81,[[36.8,-5.8],[18.4,-2.5],[17.9,-6.8],[35.9,-9.6]]],
  [88,[[14.2,-29],[16,-17.6],[-3.8,-14.3],[-5.7,-25.7]]],
  [99,[[15.6,-39.3],[16.5,-35.1],[13.2,-34.1],[12.3,-38.9]]],
  [99,[[30.7,-41.7],[31.6,-37.9],[27.8,-37.5],[26.9,-41.2]]],
  [99,[[20.3,-11.5],[20.8,-7.2],[17.9,-6.8],[17,-11]]],
  [99,[[35.9,-9.6],[33,-9.1],[32.1,-13.4],[35.4,-13.9]]],
  [128,[[15.6,-39.3],[26.9,-41.2],[27.8,-37.5],[31.6,-37.9],[35.4,-13.9],[32.1,-13.4],[33,-9.1],[20.8,-7.2],[20.3,-11.5],[17,-11],[13.2,-34.1],[16.5,-35.1]]],
  [133,[[21.7,-24.2],[23.1,-24.7],[23.6,-23.3],[22.2,-22.8]]]
]
const id='Q7381107',name='Russ Building',stone='#d8c4a3',light='#f1dfbb',bronze='#966732'
// Registered at the recessed door line. Photos from Swig and Shorenstein
// show a tall crossing with three arched branches. No surveyed F1 dimensions.
const openings=[-1.42,1.42],half=.94,recess=1.65,depth=14
const rooms=[[-3,-5,6,5],[-2.1,-14,4.2,9],[-6.2,-4.2,3.2,3.4],[3,-4.2,3.2,3.4]]
// Clear spans of the three doorless vaults, shared by the plan and the shell.
const arches=rooms.slice(1).map(([x,z,w,d],i)=>i===0
  ?[x+w/2,z+d,w,0]:[x<0?x+w:x,z+d/2,0,d])
// Letter box (SFGATE 23607425) and end planter (Russ brochure 2025).
// Estimated positions against the walls, outside the approach and door swings.
const mail=[-4.62,-3.99,.82,.42,1.46],pot=[1.25,-13.55,.68,.68,.7]
const fittings=[mail,pot]
const jambs=[[-3,-2.36],[-.48,.48],[2.36,3]]
// [centre, depth coordinate, width, thickness, height]. Shared map,
// visible and contact boundaries, excluding all three open arches.
const walls=[[0,-depth-.1,4.6,.2,5.6]]
for(const s of [-1,1])walls.push(
  [s*3.1,-.4,.2,.8,7.8],[s*3.1,-4.6,.2,.8,7.8],
  [s*2.55,-5.1,.9,.2,7.8],[s*2.2,-9.5,.2,9,5.6],
  [s*4.6,-.7,3.2,.2,5.5],[s*4.6,-4.3,3.2,.2,5.5],
  [s*6.3,-2.5,.2,3.8,5.5])
// Closed lift banks. Include the projecting bronze and call stations in
// both the walking contacts and the F1 map, leaving the stone piers recessed.
const liftBays=[-6.55,-9.5,-12.45]
const fronts=[]
for(const side of [-1,1]){
  for(const d of liftBays){
    fronts.push([side*1.9875,d,.225,1.82,3.04],[side*2.05,d-1.2,.1,.52,1.38])
  }
  fronts.push([side*6.1,-2.5,.2,2,2.96])
}
const plans=[{building:id,revision:4,id:'1',floorLabel:'F1',y:0,
  rooms:rooms.map(([x,z,w,d],i)=>({name:i?'':name,x,z,w,d,kind:'room'})),
  windows:[],furniture:[...fronts,...fittings].map(([x,z,w,d])=>[x,z,w,d]),
  doors:[...openings.map(x=>[x,0,2*half,0]),...arches],
  features:[
    ...openings.map(x=>({kind:'exit',name:'Montgomery Street',x,z:0,outdoors:true,to:[]})),
    ...[-1,1].map(side=>({kind:'lift',name:'',x:side*1.875,z:liftBays[1],
      planOnly:true,estimated:true,to:[]}))
  ]}]
const obstacles=[...jambs.map(([a,b])=>[(a+b)/2,0,0,b-a,3,.24]),
  ...[...walls,...fronts,...fittings].map(([s,d,w,t,h])=>[s,0,d,w,h,t])]

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6331)return
  const [ox,oz]=frame.position(37.7912,-122.403)
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.abs(h.x-ox)>43||Math.abs(h.z-oz)>70)continue
    const ring=h.rim?.[0]
    const n=survey.findIndex(([height,points])=>h.height===height&&ring?.length===points.length&&
      points.every(([a,c])=>ring.some(([x,z])=>Math.hypot(x-ox-a,z-oz-c)<.65)))
    if(n<0)continue
    if(matches[n]||h.campusArt||h.model||h.profile||h.part||h.authored||h.residence||
      h.protected||h.lift||h.detailTier<=1||h.rim.length!==1)return
    matches[n]=h
  }
  if(survey.some((_,n)=>!matches[n]))return
  const tower=matches[11],r=tower.rim[0]
  const edge=r.findIndex(([x,z],n)=>x-ox>31&&r[(n+1)%r.length][0]-ox>31&&
    Math.abs(z-r[(n+1)%r.length][1])>23)
  if(edge<0)return
  const [[x,z],[u,v]]=[r[edge],r[(edge+1)%r.length]].sort((a,b)=>b[1]-a[1])
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const cx=(u+x)/2+dz*recess,cz=(v+z)/2-dx*recess,yaw=-Math.atan2(dz,dx)
  // +X north along Montgomery, +Z out. One frame for map, contacts and art.
  const at=(s,d)=>[cx+s*dx-d*dz,cz+s*dz+d*dx]
  const local=(a,c)=>[(a-cx)*dx+(c-cz)*dz,(c-cz)*dx-(a-cx)*dz]
  const doors=openings.map((s,n)=>{
    const [x,z]=at(s,0)
    return {x,z,normal:yaw,gallery:true,width:2*half,length:2*half,primary:n===0}
  })
  for(const [n,h] of matches.entries()){
    // The little rooftop lantern is mapped from zero through the tower.
    if(n===12)h.lift=128
    Object.assign(h,{anchor:doors[0],shape:'flat',pitched:false,protected:true,detailTier:1})
    const rim=h.rim[0]
    const neighbors=rim.map((p,k)=>{
      const q=rim[(k+1)%rim.length]
      return matches.find(other=>other!==h&&other.rim[0].some(([a,c],m,ring)=>{
        const [e,f]=ring[(m+1)%ring.length]
        return a===q[0]&&c===q[1]&&e===p[0]&&f===p[1]
      }))?.height||0
    })
    h.campusArt={id:id+'-'+n,streetEdges:new Set(),
      drawElevation(b,k){
        const main=h===tower&&k.i===edge
        const low=neighbors[k.i]
        if(low<h.height)facade(k,low,main)
        if(main)entry(k,cx,cz,yaw,leaves,b.bindRussLeaf)
        return true
      }}
  }
  tower.name=name
  const leaves=[]
  let floor,grades
  const inside=(s,d)=>rooms.some(([x,z,w,t])=>s>=x&&s<=x+w&&d>=z&&d<=z+t)
  const apron=(s,d)=>{
    if(!grades||Math.abs(s)>3||d<0||d>recess+1.5)return
    if(d<=recess)return floor
    const f=(d-recess)/1.5,i=Math.min(5,Math.floor(s+3)),u=s+3-i
    return u>=f?floor*(1-f)+grades[i+1]*f:floor*(1-f)+grades[i]*(f-u)+grades[i+1]*u
  }
  Object.assign(tower.campusArt,{id,entryId:id,door:doors[0],approach:7,
    splitContact(n,wall){
      if(n!==edge)return false
      for(const side of [-1,1]){
        wall(...at(side*length/2,recess),...at(side*3,recess))
        wall(...at(side*3,recess),...at(side*3,0))
      }
      for(const [a,b] of jambs)wall(...at(a,0),...at(b,0))
      return true
    },
    interior(b,k){
      floor=b.base+.045
      grades=Array.from({length:7},(_,i)=>k.ground(...at(i-3,recess+1.5))+.018)
      const point=(s,d)=>{
        const [x,z]=at(s,d)
        return [x,apron(s,d),z]
      }
      for(let i=-3;i<3;i++){
        const a=point(i,recess),b=point(i+1,recess),c=point(i+1,recess+1.5),d=point(i,recess+1.5)
        k.tri(a,d,c,'#aca49b');k.tri(a,c,b,'#aca49b')
      }
      b.doors.push(...doors.map(d=>({...d,y:floor})))
      if(!k.store)return
      // Index each moving solid at its hinge for the full swing. The shared
      // doorLeaf helper assumes a 1.2 m leaf, wider than this .94 m panel.
      b.bindRussLeaf=(hinge,side)=>{
        const [x,z]=at(hinge,0),o=k.offset
        const hx=o.x+x,hz=o.z+z
        const panel=k.store.add(k.solid(hx,hz,half/2,.045,yaw,o.y+floor,o.y+floor+2.88,
          'smooth',{noGrip:true,sweepRadius:half+.05}))
        return angle=>{
          panel.c=Math.cos(yaw+angle)
          panel.s=Math.sin(yaw+angle)
          panel.x=hx-side*half/2*panel.c
          panel.z=hz+side*half/2*panel.s
        }
      }
      function contact(s,d,w,t,lo,hi,type){
        const [x,z]=at(s,d),o=k.offset
        k.store.add(k.solid(o.x+x,o.z+z,w/2,t/2,yaw,o.y+floor+lo,o.y+floor+hi,type))
      }
      for(const [s,y,d,w,h,t] of obstacles.slice(3))contact(s,d,w,t,0,h,'wall')
      contact(0,0,6,.24,2.88,9,'wall')
      for(const [x,z,w,t] of [...rooms,[-3,0,6,recess]]){
        contact(x+w/2,z+t/2,w,t,-.18,0,'roof')
        const ceiling=z===-5?7.8:z===0?9.7:5.5
        contact(x+w/2,z+t/2,w,t,ceiling,ceiling+.18,'roof')
      }
    },
    blockedAt(a,c){
      const [s,d]=local(a,c)
      if(inside(s,d)||Math.abs(s)<3&&d>=0&&d<=recess)return false
      let hit=false
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [x,z]=r[i],[u,v]=r[j]
        if((z>c)!==(v>c)&&a<x+(u-x)*(c-z)/(v-z))hit=!hit
      }
      return hit
    },
    walkAt(a,c){
      const [s,d]=local(a,c)
      if(inside(s,d))return floor
      return apron(s,d)
    },
    tickEntry(a,c){
      const [s,d]=local(a,c)
      for(const leaf of leaves){
        const distance=Math.hypot(s-leaf.center,d)
        const u=Math.min(1,Math.max(0,(3.5-distance)/1.85))
        const angle=leaf.side*1.53*u*u*(3-2*u)
        if(leaf.pivot.rotation.y===angle)continue
        leaf.pivot.rotation.y=angle
        leaf.follow?.(angle)
      }
    },
    mapAt(a,c,feet){
      const [x,z]=local(a,c)
      if(!inside(x,z)||feet<-.6||feet>4.9)return
      return {name,plans,id:'1',room:name,x,z,planAngle:-yaw,obstacles}
    }
  })
}

// Photographic registration: SFGATE 23607431, 23607419 and 23607425 (2023).
// Repeating sash texture keeps the 32-storey elevations inexpensive.
function texture(T,size,paint){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  paint(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
function sash(c){
  c.fillStyle=stone;c.fillRect(0,0,128,128)
  c.fillStyle='#b49d80'
  for(let j=0;j<128;j+=16)c.fillRect(0,j,128,1)
  c.fillStyle='#715945';c.fillRect(13,15,102,91)
  c.fillStyle='#332e2a';c.fillRect(17,19,94,84)
  for(const x of [20,66])for(const y of [22,61])c.clearRect(x,y,42,36)
  c.fillStyle=light;c.fillRect(10,106,108,5)
}
function facade(k,low,main){
  const {T,parent,x,z,u,v,l,base,top,box}=k
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx),h=top-base
  function band(s,y,out,w,a,t,color){
    box(x+dx*s+dz*out,base+y,z+dz*s-dx*out,w,a,t,yaw,color)
  }
  const foot=low||Math.min(9.8,h)
  if(h<=5){band(l/2,h/2,0,l,h,.12,stone);return}
  const bays=main?9:Math.max(1,Math.round(l/2.85)),pitch=l/bays
  if(!low&&h<=foot+.2){band(l/2,(foot-2)/2,0,l,foot+2,.25,stone);return}
  if(!low){
    // Stop the lower wall on either side of each real pane. A dark
    // recess bounds the unsurveyed shops, well behind the window plane.
    const glazing=new T.MeshStandardMaterial({color:0x93b1bd,transparent:true,
      opacity:.32,depthWrite:false,side:T.DoubleSide,roughness:.19})
    const panes=new T.InstancedMesh(new T.PlaneGeometry(pitch*.66,5.66),glazing,bays)
    const matrix=new T.Matrix4()
    let count=0
    for(let i=0;i<bays;i++){
      const center=(i+.5)*pitch
      if(main&&Math.abs(center-l/2)<3.4){
        if(i===4)continue
        const w=1.5*pitch-3.2
        band(l/2+Math.sign(i-4)*(3.2+w/2),(foot-2)/2,0,w,foot+2,.25,stone)
        continue
      }
      band(center,(foot+6)/2,0,pitch,foot-6,.25,stone)
      band(center,-.83,0,pitch,2.34,.25,stone)
      for(const side of [-1,1])band(center+side*pitch*.415,3.17,0,pitch*.17,5.66,.25,stone)
      band(center,3.17,-.65,pitch,5.66,.09,'#2c3336')
      matrix.makeRotationY(yaw).setPosition(x+dx*center+dz*.095,base+3.17,z+dz*center-dx*.095)
      panes.setMatrixAt(count++,matrix)
    }
    panes.count=count
    parent.add(panes)
  }
  const rise=h-foot,rows=Math.max(1,Math.round(rise/3.95))
  const map=texture(T,128,sash)
  const mask=texture(T,128,c=>{
    c.fillStyle='black';c.fillRect(0,0,128,128)
    c.fillStyle='white'
    for(const x of [20,66])for(const y of [22,61])c.fillRect(x,y,42,36)
  })
  mask.repeat.set(bays,rows)
  map.repeat.set(bays,rows)
  const group=new T.Group()
  group.position.set((x+u)/2,base+foot+rise/2,(z+v)/2)
  group.rotation.y=yaw
  parent.add(group)
  function plane(d,options){
    const m=new T.Mesh(new T.PlaneGeometry(l,rise),new T.MeshStandardMaterial({side:T.DoubleSide,...options}))
    m.position.z=-d
    group.add(m)
  }
  plane(0,{map,alphaTest:.42})
  plane(-.1,{color:0x243340})
  plane(.014,{color:0x97bacc,roughness:.18,transparent:true,opacity:.23,depthWrite:false,
    alphaMap:mask})
  for(let i=0;i<=bays;i++){
    const s=pitch*i
    band(s,h-rise/2,.09,.31,rise,.31,stone)
    band(s,h-1.4,.25,.17,3.8,.16,light)
    band(s,h+.35,.06,.36,.72,.38,stone)
    band(s,h+.82,.06,.16,.32,.18,light)
    if(i===bays)continue
    const center=s+pitch/2
    for(let n=-4;n<=4;n++){
      const y=h-3.7+1.28*Math.sqrt(1-(n/4.5)**2)
      band(center+pitch*n*.1,y,.14,pitch*.106,.26,.22,light)
    }
    if(low||Math.abs(center-l/2)<(main?3.4:0))continue
    band(center,3,.12,.095,6,.08,bronze)
    band(center,4,.12,pitch*.66,.11,.08,bronze)
    band(center,7.9,.15,.48,1.45,.1,'#493e32')
    for(let n=-3;n<=3;n++)band(center+n*pitch*.1,6.5-.12*Math.abs(n),.17,pitch*.11,.32,.19,light)
  }
  band(l/2,h-.3,.08,l,.44,.56,light)
  band(l/2,foot+.15,.08,l,.3,.48,light)
}

function pavement(c){
  c.fillStyle='#e4cdab';c.fillRect(0,0,256,256)
  for(const x of [0,128])for(const y of [0,128]){
    c.strokeStyle='#76553d';c.strokeRect(x,y,128,128)
    if(x!==y)continue
    c.save();c.translate(x+64,y+64)
    c.fillStyle='#533927';c.fillRect(-63,-63,126,126)
    for(let n=0;n<8;n++){
      c.rotate(Math.PI/4)
      c.fillStyle=n%2?'#bea080':'#967653'
      c.beginPath();c.moveTo(-19,28);c.lineTo(0,65);c.lineTo(19,28);c.fill()
    }
    c.fillStyle='#f4dfaf';c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fill();c.restore()
  }
  for(let n=0;n<1500;n++){
    c.fillStyle='rgba(75,50,19,.12)'
    c.fillRect((n*37)%256,(n*n*13+n*7)%257,2,1)
  }
}

function entry({T,parent,base,box},x,z,yaw,leaves,bindLeaf){
  const root=new T.Group()
  root.position.set(x,base+.045,z)
  root.rotation.y=yaw
  parent.add(root)
  const slab=(s,y,d,w,h,t,c)=>box(x+Math.cos(yaw)*s+Math.sin(yaw)*d,base+.045+y,
    z-Math.sin(yaw)*s+Math.cos(yaw)*d,w,h,t,yaw,c)
  const brass=new T.MeshStandardMaterial({color:0xd3a350,metalness:.42,roughness:.31})
  const pane=new T.MeshStandardMaterial({color:0x9dbabe,transparent:true,opacity:.24,depthWrite:false,roughness:.14,side:T.DoubleSide})
  pane.forceSinglePass=true
  const lamp=new T.MeshStandardMaterial({color:0xffedc0,emissive:0xffd690,emissiveIntensity:1.85})
  function mesh(group,geometry,material,s,y,d){
    const m=new T.Mesh(geometry,material)
    m.position.set(s,y,d);group.add(m)
    return m
  }
  const [mx,mz,mw,mt,mh]=mail
  slab(mx,mh/2,mz-.025,mw-.06,mh,mt-.05,'#60432b')
  for(const y of [.045,.96,mh-.045])slab(mx,y,mz,mw,.09,mt,bronze)
  for(const side of [-1,1])slab(mx+side*(mw/2-.05),.73,mz,.065,1.34,mt,bronze)
  slab(mx,1.22,mz+mt/2-.02,.53,.075,.04,'#221912')
  slab(mx,1.29,mz+mt/2-.025,.6,.05,.05,'#d2ae68')
  const [px,pz,pw,pt,ph]=pot
  slab(px,ph/2,pz,pw-.08,ph,pt-.08,'#73523a')
  slab(px,ph-.07,pz,pw,.12,pt,bronze)
  slab(px,ph,pz,pw-.1,.016,pt-.1,'#38271f')
  const leafShape=new T.SphereGeometry(1,7,5)
  const foliage=new T.MeshStandardMaterial({color:0x476244,roughness:.85})
  const spray=new T.InstancedMesh(leafShape,foliage,12)
  const blade=new T.Object3D()
  for(let i=0;i<12;i++){
    const a=i*2.4,r=.08+.012*i,h=.38-.014*i
    blade.position.set(px+r*Math.cos(a),ph+h*.72,pz+r*Math.sin(a))
    blade.rotation.set(0,-a,-.2-.054*i,'YXZ')
    blade.scale.set(.033,h,.075)
    blade.updateMatrix()
    spray.setMatrixAt(i,blade.matrix)
  }
  root.add(spray)
  const tile=texture(T,256,pavement)
  const finish=new T.MeshStandardMaterial({map:tile,roughness:.42})
  for(const [s,d,w,t] of rooms){
    const plane=new T.PlaneGeometry(w,t)
    const uv=plane.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(s+w*uv.getX(i))/1.4,(-d-t+t*uv.getY(i))/1.4)
    mesh(root,plane,finish,s+w/2,0,d+t/2).rotation.x=-Math.PI/2
  }
  slab(0,-.055,recess/2,6,.11,recess,'#746351')
  slab(0,9.66,recess/2,6.4,.19,recess,stone)
  for(const side of [-1,1]){
    slab(side*3.1,4.85,recess/2,.2,9.7,recess,stone)
    slab(side*2.96,.48,recess/2,.09,.96,recess,'#897c74')
    slab(side*2.88,.96,recess/2,.055,.055,recess,bronze)
    for(const d of [.12,recess-.12])slab(side*2.93,.96,d,.14,.055,.055,bronze)
  }
  for(const [a,b] of jambs)slab((a+b)/2,1.45,0,b-a,2.9,.27,stone)
  slab(0,3.31,0,6.4,.84,.28,stone)
  leaves.length=0
  for(const center of openings){
    for(const side of [-1,1]){
      const pivot=new T.Group()
      pivot.position.set(center+side*half,0,0)
      root.add(pivot)
      const follow=bindLeaf?.(pivot.position.x,side)
      follow?.(0)
      leaves.push({pivot,center,side,follow})
      const bar=(s,y,w,h)=>mesh(pivot,new T.BoxGeometry(w,h,.09),brass,-side*s,y,0)
      for(const s of [.05,half-.05])bar(s,1.44,.1,2.88)
      for(const [y,h] of [[.13,.26],[1.28,.075],[2.35,.11],[2.81,.14]])bar(half/2,y,half-.2,h)
      // Glass sits in the clear intervals of the brass rails, on the hinge plane.
      for(const [lo,hi] of [[.26,1.2425],[1.3175,2.295],[2.405,2.74]]){
        mesh(pivot,new T.PlaneGeometry(half-.2,hi-lo),pane,-side*half/2,(hi+lo)/2,0)
      }
      for(const d of [-.08,.08])mesh(pivot,new T.BoxGeometry(.05,.53,.08),brass,-side*(half-.08),1.25,d)
    }
  }
  // Deep archivolts, fluted reveals and pierced grille above the twin doors.
  mesh(root,new T.PlaneGeometry(6,4.07),pane,0,5.765,-.08)
  for(let i=-7;i<=7;i++){
    const a=i*.39,h=3+Math.sqrt(9-a*a)
    slab(a,3.69+h/2,.025,.105,h,.25,light)
    for(const y of [4.5,5.6,6.7,7.8,8.9])if(y<3.69+h)slab(a,y,.1,.22,.18,.2,stone)
  }
  // Close the high wall over the crossing vault, leaving the grille exposed.
  slab(0,8.78,-.14,6.4,1.96,.14,stone)
  const cast=new T.MeshStandardMaterial({color:0xe2cbaa})
  for(let i=0;i<3;i++){
    const r=3.04+i*.23,d=recess+.21+i*.16
    mesh(root,new T.TorusGeometry(r,.14,7,36,Math.PI),cast,0,6.18,d)
    for(const side of [-1,1])slab(side*r,3.08,d,.24,6.2,.3,light)
  }
  for(const [s,d,w,t,h] of walls)slab(s,h/2,d,w,h,t,stone)
  const vault=new T.MeshStandardMaterial({color:0xefd9b4,side:T.DoubleSide})
  function passage(s,d,r,run,turn){
    const bay=new T.Group()
    bay.position.set(s,0,d)
    bay.rotation.y=turn
    root.add(bay)
    const arch=mesh(bay,new T.CylinderGeometry(r,r,run,32,1,true,-Math.PI/2,Math.PI),vault,0,3.45,-run/2)
    arch.rotation.x=-Math.PI/2
    arch.scale.z=1.95/r
    for(const z of [0,-run/2,-run]){
      const rib=mesh(bay,new T.TorusGeometry(r-.05,.06,6,28,Math.PI),cast,0,3.45,z)
      rib.scale.y=1.95/r
    }
    // A shaped spandrel leaves the arch clear on both faces.
    const face=new T.Shape()
    face.moveTo(-r,7.8)
    face.lineTo(-r,3.45)
    for(let i=1;i<=32;i++)face.lineTo(-r*Math.cos(i*Math.PI/32),3.45+1.95*Math.sin(i*Math.PI/32))
    face.lineTo(r,7.8);face.closePath()
    mesh(bay,new T.ExtrudeGeometry(face,{depth:.16,bevelEnabled:false}),cast,0,0,-.16)
  }
  for(const [i,[s,d,w,t]] of arches.entries()){
    const room=rooms[i+1]
    passage(s,d,(w||t)/2,w?room[3]:room[2],-Math.sign(s)*Math.PI/2)
  }
  slab(0,7.89,-2.5,6.4,.18,5,stone)
  slab(0,5.52,-9.5,4.6,.2,9,stone)
  for(const side of [-1,1]){
    slab(side*4.6,5.52,-2.5,3.2,.2,3.8,stone)
    for(const d of liftBays){
      slab(side*2.03,1.52,d,.14,3.04,1.82,bronze)
      for(const leaf of [-1,1])slab(side*1.945,1.4,d+leaf*.4,.05,2.8,.78,'#62472e')
      for(let n=-3;n<=3;n++)slab(side*1.91,1.4,d+n*.23,.04,2.8,.035,'#bf9759')
      for(const y of [.45,1.15,1.85,2.55])slab(side*1.9,y,d,.05,.055,1.6,bronze)
      slab(side*1.99,3.05,d,.26,.25,2.14,light)
      slab(side*1.99,3.5,d,.25,.12,.32,bronze)
      slab(side*2.065,.58,d-1.2,.08,1.16,.52,'#ab9076')
      slab(side*2.05,1.22,d-1.2,.08,.32,.22,'#202124')
      slab(side*2.005,1.24,d-1.2,.01,.21,.16,'#6094b1')
    }
    // Bound the lateral branches at the first observed closed gates.
    slab(side*6.13,1.48,-2.5,.15,2.96,2,bronze)
    for(let i=-4;i<=4;i++)slab(side*6.03,1.4,-2.5+i*.2,.06,2.8,.13,'#523920')
    slab(side*6.08,3.02,-2.5,.27,.21,2.15,light)
  }
  for(const [d,y,ceiling] of [[-2.5,5.75,7.8],[-7.25,4.12,5.4],[-11.75,4.12,5.4]]){
    slab(0,(y+.41+ceiling)/2,d,.045,ceiling-y-.41,.045,bronze)
    for(const level of [y-.41,y+.41])slab(0,level,d,.52,.09,.52,bronze)
    const bulb=mesh(root,new T.CylinderGeometry(.21,.21,.76,8),lamp,0,y,d)
    bulb.userData.lightSource=true
    bulb.userData.componentId=id+'-lantern-'+d
    const glow=new T.PointLight(0xffda9d,d===-2.5?20:13,d===-2.5?10:8,2)
    glow.position.set(0,y-.48,d)
    root.add(glow)
    for(const s of [-.18,.18])for(const a of [-.18,.18])slab(s,y,d+a,.035,.79,.035,bronze)
  }
}
