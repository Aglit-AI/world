// map-ref: kyohaku-heisei-1 | Kyoto National Museum, Heisei Chishinkan
// https://www.kyohaku.go.jp/jp/assets/about/facilities/floorguide_en.pdf
// Official guide modified 2026-08-13. p3 1F south entrance, information,
// gallery spine and Sculpture 1F-1. p2 Kitajima photographs: approach,
// end elevation, garden glazing, pale counter, bridge and central hall.
// https://www.kyohaku.go.jp/eng/about/facilities/ | reviewed 2026-12-28.
// OSM contributors ODbL 457378541 (2023-08-02), 457378542, 457378543;
// OpenFreeMap 20261220 14/14371/6490. Way 379631490 ends at the porch.
// Estimated heights, glass track and leaf type, furnishings, gallery fit,
// terrain and plan registration. No panorama or measured door schedule.
// Scope: front entry through 1F-1 circulation. West entrance, other rooms,
// upper and lower floors and vertical circulation remain outside this pass.
// Empty display bases are not an inventory of objects on exhibition.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'

const id='kyohaku-heisei',name='Heisei Chishinkan'
const angle=-Math.atan(.049),c=Math.cos(angle),s=Math.sin(angle)
const stone='#dbcbb1',plaster='#efe9db',oak='#c49764',metal='#666667'
const glass='glass',dark='#353638',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6490)return
  const [u,v]=frame.position(34.9904949,135.7726291)
  const dx=u-5.9*c+17.6*s,dz=v+5.9*s+17.6*c
  const world=(x,z)=>[dx+c*x+s*z,dz-s*x+c*z]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const keys=[
    [[-82.2,-.1],[-81.75,-31],[-8.64,-31.14],[51.29,-29.67],[51.08,-14],[12.03,.18]],
    [[-82.2,-.1],[.23,-.22],[-.08,13.51],[-82,13.6]],
    [[-8.42,13.43],[-3.53,13.19],[-3.31,17.59],[-8.7,17.85]]
  ]
  const owners=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-u,b.z-v)>110)continue
    const ring=b.rim[0].map(p=>local(...p))
    const n=keys.findIndex(points=>points.every(([a,b])=>ring.some(([x,z])=>
      Math.hypot(x-a-5.9,z-b+17.6)<1.15)))
    if(n<0)continue
    if(owners[n]||b.rim.length!==1||b.authored||b.campusArt||b.model||b.protected||
      b.profile||b.residence||b.entryId||b.lift||b.tiered||b.draw)return
    owners[n]=b
  }
  if(!owners[0]||!owners[1]||!owners[2])return
  // One perimeter across the two internal parcel seams. Retain the north
  // setback and east link; the separate U-shaped neighbour stays untouched.
  const outline=[[-76.1,-4.2],[-76.1,-48.8],[-2.6,-48.8],[-2.6,-45],
    [6.7,-45],[6.7,-47],[57,-47],[57,-31.7],[18.1,-31.7],[18.1,-17.6],
    [5.9,-17.6],[5.9,-4.2],[2.6,-4.2],[2.6,0],[-2.6,0],[-2.6,-4.2]]
  const art=museum(world,local,outline)
  for(const cell of data.cells.values())if(cell.houses.some(b=>b===owners[1]||b===owners[2]))
    cell.houses=cell.houses.filter(b=>b!==owners[1]&&b!==owners[2])
  Object.assign(owners[0],handmade,{name,anchor:art.door,campusArt:art,height:16,
    rim:[outline.map(p=>world(...p))],shape:'flat',levels:3,pitched:false,
    unknown:false,colour:stone,tile:metal})
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!prev?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  southGate(data,frame)
}

function museum(world,local,rim){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],seats=[],rooms=[],lights=[],doors=[]
  const plan={building:id,id:'1',floorLabel:'1F',revision:1,y:0,estimated:true,partial:true,
    source:'https://www.kyohaku.go.jp/jp/assets/about/facilities/floorguide_en.pdf#page=3',
    rooms,doors,footprints:[],furniture:[],windows:[],
    features:[{id:id+'-front',kind:'exit',name:'Front Entrance',x:0,z:0,to:[],publicEntry:true,outdoors:true}]}
  const plans=[plan]
  // x points east; d increases north from the south threshold.
  function room(id,name,l,r,a,b,kind='hall'){
    rooms.push({id,name,x:l,z:-b,w:r-l,d:b-a,kind})
  }
  room('entry','Front Entrance',-2.6,2.6,0,4.2)
  room('lobby','Lobby',-76.1,5.9,4.2,12.2)
  room('info','Information',-5,5.9,12.2,27.5)
  room('spine','Gallery Passage',-11,-5,24,27.5,'passage')
  room('sculpture','1F-1 Sculpture',-50,-11,24,45.5,'room')
  doors.push([0,0,2.16,0],[0,-4.2,4.9,0],[0,-12.2,8,0],
    [-5,-25.75,0,3.5],[-11,-25.75,0,3.5])
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false,yaw=0){
    const row={x,z:-d,y,w,h,t,color,yaw}
    if(color===glass)panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
    return row
  }
  const wall=(x,d,w,t,h=6,color=stone)=>add(x,d,h/2,w,h,t,color,true)
  const panel=(x,d,w,t,h)=>wall(x,d,w,t,h,glass)
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2,h=r.id==='entry'?3.35:r.id==='lobby'?9:6
    add(x,d,-.32,r.w,.64,r.d,r.kind==='room'?'#746d64':'#898985')
    add(x,d,h+.09,r.w,.18,r.d,plaster,true)
    for(let k=1;k<r.w/1.6;k++)add(r.x+k*1.6,d,.003,.012,.006,r.d,'#666762')
  }
  // Fixed side lights sit behind both fully retracted leaves.
  for(const k of signs){
    panel(k*1.84,.23,1.52,.04,2.7)
    panel(k*2.56,2.1,.06,4.2,3.35)
    for(const x of [1.12,2.53])add(k*x,.23,1.35,.075,2.7,.12,metal)
    add(k*2.55,4.17,1.675,.1,3.35,.12,metal,true)
  }
  add(0,.23,3.025,5.2,.65,.14,metal,true)
  add(0,2.05,3.47,5.5,.1,4.75,dark)
  // Garden-facing curtain wall with alternating vertical fins.
  for(const [l,r] of [[-76.1,-2.6],[2.6,5.9]]){
    panel((l+r)/2,4.2,r-l,.08,9)
    const n=Math.ceil((r-l)/1.4)
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n
      add(x,4.11,4.5,.075,9,.23,metal)
      add(x,3.98,5.6,.062,6.8,.035,stone)
    }
  }
  add(-35.1,4.19,6.24,82,.1,.16,metal)
  add(0,4.2,6.25,5.2,5.5,.08,glass,true)
  add(-35.1,8.1,9.27,84,.3,12,metal)
  add(-35.1,2.12,9.28,84,.33,.12,dark)
  panel(5.9,8.2,.09,8,9)
  // Rear and east envelope following the union. Internal sides are
  // independently bounded at the edge of the playable gallery route.
  for(let i=0;i<10;i++){
    const [a,b]=rim[i],[x,z]=rim[i+1]
    wall((a+x)/2,-(b+z)/2,Math.abs(x-a)+.16,Math.abs(z-b)+.16,16)
  }
  wall(5.9,15,.18,5.6,16)
  add(-35.1,12.23,12.5,82,7,.28,stone)
  add(-35.1,12.23,7.5,82,3,.28,stone,true)
  add(5.9,8.2,12.5,.17,7,8,stone)
  for(let j=0;j<4;j++)add(-35.1,12.08,9.5+j*1.75,82,.024,.026,'#b4a792')
  for(let j=1;j<30;j++)add(-76.1+j*2.72,12.08,12.5,.019,7,.022,'#b4a792')
  wall(-40.05,12.2,72.1,.23,6)
  wall(4.95,12.2,1.9,.23,6)
  wall(-5,18.1,.18,11.8)
  wall(5.9,19.85,.18,15.3)
  wall(-2.55,27.5,16.9,.18)
  wall(-8,24,6,.18)
  wall(-11,36.5,.18,18,6,plaster)
  wall(-50,34.75,.18,21.5,6,plaster)
  wall(-30.5,45.5,39,.18,6,plaster)
  wall(-30.5,24,39,.18,6,plaster)
  // Pale oak desk below the glazed bridge; circulation stays east of it.
  wall(-3.29,17.6,2.96,.83,1.02,oak)
  add(-3.29,17.6,1.055,3.08,.07,.95,plaster)
  for(let i=0;i<23;i++)add(-4.7+i*.125,17.17,.51,.018,.96,.025,'#aa7e50')
  add(0,9.8,4.53,11.8,.35,2.12,plaster,true)
  for(const d of [8.78,10.82]){
    add(0,d,5.23,11.8,1.05,.043,glass)
    add(0,d,5.77,11.8,.045,.06,metal)
  }
  for(const x of [-5.7,5.6])wall(x,9.8,.38,.38,4.4,plaster)
  for(const x of [-63,-41,-20]){
    seats.push([x,10.8])
    add(x,10.8,.437,2.78,.1,.57,oak,true)
    for(const k of signs)add(x+k,10.8,.194,.12,.388,.51,dark)
  }
  for(const x of [-41,-31,-21]){
    wall(x,36,3.6,2.4,.47,'#504941')
    add(x,36,.49,3.7,.04,2.5,stone)
    add(x,44.9,2.75,7,5.48,.55,'#504941',true)
  }
  for(const [a,b,d,h] of [[-72,5,6.7,8.92],[-72,5,11.1,8.92],[-3,4,16,5.92],
    [-4,4,23,5.92],[-48,-6,26,5.92],[-48,-12,33,5.92],[-48,-12,41,5.92]]){
    for(let x=a;x<=b;x+=4){
      lights.push([x,h,d])
      add(x,d,h,.34,.12,.34,dark)
    }
  }
  const paved=(x,z,pad=0)=>{
    const [a,b]=local(x,z)
    return (Math.abs(a)<=3+pad&&b>=-pad&&b<=15+pad)||
      rooms.some(r=>a>=r.x-pad&&a<=r.x+r.w+pad&&b>=r.z-pad&&b<=r.z+r.d+pad)
  }
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:0,w:1.08,t:.055}))
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.x=leaf.k*(.54+1.24*slide)
      leaf.map[0]=leaf.x
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.95)
  // Ground contacts are axis-aligned in plan space. Clip both map layers
  // to each room, never the physical shell or its collision boxes.
  const obstacles=[]
  for(const p of groundBlocks)for(const r of rooms){
    const x0=Math.max(p.x-p.w/2,r.x),x1=Math.min(p.x+p.w/2,r.x+r.w)
    const z0=Math.max(p.z-p.t/2,r.z),z1=Math.min(p.z+p.t/2,r.z+r.d)
    if(x1<x0-.0001||z1<z0-.0001)continue
    // A wall flush against the outside of a slab has only an edge in
    // common. Ink that edge inside the plan without obstructing the room.
    const edgeX=x1-x0<.001,edgeZ=z1-z0<.001
    if(edgeX&&edgeZ)continue
    const a=edgeX?Math.max(r.x,x0-.04):x0,b=edgeX?Math.min(r.x+r.w,x1+.04):x1
    const u=edgeZ?Math.max(r.z,z0-.04):z0,v=edgeZ?Math.min(r.z+r.d,z1+.04):z1
    const points=[[a,u],[b,u],[b,v],[a,v]]
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points})
    if(edgeX||edgeZ)continue
    obstacles.push([(x0+x1)/2,0,(z0+z1)/2,x1-x0,p.h,z1-z0])
  }
  for(const leaf of moving){
    leaf.map=[leaf.x,0,leaf.z,leaf.w,2.67,leaf.t]
    // Keep the route graph clear of transient closed leaves. The live
    // obstacle list follows the rendered pairs during both crossings.
    obstacles.push(leaf.map)
  }
  const art={id,door,entryId:id+'-front',approach:14,paved,plans,floorMapBounds,tickEntry:update,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[position[0],position[1],-position[2]],floorId:'1',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:()=>true,
    roof(b,top){return {clipped:true,height:()=>top}},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>95||Math.abs(z)>105)return false
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>contains(p,x,z)))return true
      if(locate(x,-z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>80||z>15||z< -46)return
      update()
      if(locate(x,-z))return floor
      if(z>=0&&z<=15&&Math.abs(x)<=3)return floor+(terrain(px,pz)-floor)*z/15
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,-z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=0||feet<-.55||feet>4.5)return
      return {name,plans,id:'1',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz))
      for(const r of rooms){
        const nx=Math.ceil(r.w/3),nz=Math.ceil(r.d/3)
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)
          floor=Math.max(floor,ground(...world(r.x+r.w*i/nx,r.z+r.d*j/nz)))
      }
      floor+=.06
      origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.yaw,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
      for(const r of rooms){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,angle,y-.64,y,'wall'))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      b.doors.push({...door,y:floor??b.base})
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(terrain){
        const pt=(u,v)=>{
          const [x,z]=world(u,v)
          return [x,base+(terrain(x,z)-base)*v/15,z]
        }
        for(let n=0;n<30;n++)for(let k=-3;k<3;k++){
          const x=k,z=n*.5
          quad(pt(x,z),pt(x,z+.5),pt(x+1,z+.5),pt(x+1,z),(n+k)%3?'#b8b5ae':'#c5c0b7')
        }
      }
      if(origin)for(const [x,d] of seats){
        const [u,v]=world(x,-d)
        addBench(parent,new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(1,.487/.52,1)).setPosition(u,base,v),origin)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const material=new T.MeshStandardMaterial({color:0xaac5ca,opacity:.23,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry()
      const lightsMesh=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>lightsMesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      lightsMesh.userData.lightSource=false
      lightsMesh.onBeforeRender=update
      root.add(lightsMesh)
      const rail=new T.MeshStandardMaterial({color:0x503f35})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,material],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===rail?.056:.026)
          group.add(mesh)
        }
      }
      const glow=new T.MeshBasicMaterial({color:0xffefce})
      const lamps=new T.InstancedMesh(geo,glow,lights.length)
      lights.forEach(([x,y,d],n)=>{
        lamps.setMatrixAt(n,new T.Matrix4().makeScale(.28,.04,.28).setPosition(x,y-.08,-d))
      })
      root.add(lamps)
      for(const [x,y,d] of [[0,4.2,9.8],[-2,5.7,17],[-13,5.7,26],[-31,5.7,36]]){
        const light=new T.PointLight(0xffe2b9,18,10,2)
        light.position.set(x,y,-d)
        root.add(light)
      }
      lightsMesh.addEventListener('dispose',()=>{geo.dispose();material.dispose();rail.dispose();glow.dispose()})
      return true
    }}
  return art
}

// South Gate | reviewed 2026-12-28. OSM contributors ODbL 100610966,
// passage 511099696, 511099695 to the sidewalk. Crossing 510790974 is
// WEST of the gate. Keep the street, ticket office and temple wall intact.
// https://www.kyohaku.go.jp/eng/assets/about/facilities/map.png
// https://www.kyohaku.go.jp/jp/assets/visit/access/bus-map.pdf (2025-03-11)
// https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/18/229938/103844.jpg
// https://ht-atelier.com/wp-content/uploads/images/R0039666.jpg
// https://www.japan365days.com/img/kyoto/kyoto_national_museum/kyoto-national-museum-entrance.jpg
// https://stat.ameba.jp/user_images/20240715/09/ecrit-cotocoto/fe/b3/j/o1080081015463269664.jpg
// Open canopy, basin, side flight and booth. Dimensions and grade estimated.
// Public stair route only. Ramp alignment and booth interior unconfirmed.
function southGate(data,frame){
  const [ox,oz]=frame.position(34.9895,135.772)
  const cx=ox+46.145,cz=oz+11.82
  const world=(x,z)=>[cx+c*x+s*z,cz-s*x+c*z]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  let gate
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-cx,b.z-cz)>3||b.rim?.length!==1)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-5.87,-4.17],[5.87,-4.17],[5.87,4.17],[-5.87,4.17]].every(
      ([a,d])=>ring.some(([x,z])=>Math.hypot(x-a,z-d)<.65)))continue
    if(gate||b.authored||b.campusArt||b.model||b.protected||b.profile||
       b.residence||b.entryId||b.lift||b.tiered||b.draw||b.part)return
    gate=b
  }
  if(!gate)return
  const [x,z]=world(0,-4.2)
  const door={x,z,normal:angle+Math.PI,length:3,primary:true}
  const stoneGrey='#aaa8a1',granite='#494e50'
  // Each rectangle supplies both the visible body and its physical extents.
  const slab=[2.15,0,16,8.4]
  const blade=[-4.95,0,.36,8.2],pool=[-1.4,2.6,6.6,3.2]
  const booth=[3.1,.17,2.26,2.12]
  const steps=Array.from({length:6},(_,k)=>[8.0,4.4+.4*k,4.3,.4])
  const rise=.14
  let ground,deck,soffit
  const inside=([a,b,w,d],x,z,r=0)=>Math.abs(x-a)<=w/2+r&&Math.abs(z-b)<=d/2+r
  const approaches=[[5.85,10.15,6.6,13],[-2.5,2.5,-12,-4.2]]
  function paved(px,pz,r=0){
    const [x,z]=local(px,pz)
    return inside(slab,x,z,r)||inside([8,8.6,4.3,8.8],x,z,r)||inside([0,-8.1,5,7.8],x,z,r)
  }
  function level(x,z){
    const h=ground(...world(x,z))+.035
    if(z<0)return h+Math.max(0,deck-h)*(z+12)/7.8
    return h+Math.max(0,deck-6*rise-h)*(13-z)/6.4
  }
  const art={id:'kyohaku-south',door,wall(){},splitContact:()=>true,
    // mountedStudies collects walkAt through mapAt. The open gate stays outdoors.
    mapAt(){return undefined},
    roof(b,top,{box}){
      soffit=top-.22
      box(cx,top-.11,cz,11.74,.22,8.34,angle,'#979a9c')
      return {clipped:true,height:()=>top}
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      return inside(blade,x,z)||inside(pool,x,z)||inside(booth,x,z)
    },
    walkAt(px,pz){
      if(!ground||!paved(px,pz))return
      const [x,z]=local(px,pz)
      if(inside(slab,x,z))return deck
      if(z>=4.2&&z<6.6)return deck-rise*Math.min(6,1+Math.floor((z-4.2)/.4))
      return level(x,z)
    },
    interior(b,ctx){
      ground=ctx.ground
      deck=b.base
      for(let i=0;i<=16;i++)for(let j=0;j<=9;j++)
        deck=Math.max(deck,ground(...world(i-5.85,-4.2+j*8.4/9))+.085)
      for(let i=0;i<=5;i++)for(let j=0;j<=6;j++)
        deck=Math.max(deck,ground(...world(5.85+.86*i,4.2+.4*j))+.085+rise*Math.min(j+1,6))
      const {offset,store,solid}=ctx
      if(!store)return
      function contact([a,d,w,t],low,high,stair=false){
        const [x,z]=world(a,d)
        store.add(solid(x+offset.x,z+offset.z,w/2,t/2,angle,
          offset.y+low,offset.y+high,'smooth',{noGrip:true,stair}))
      }
      contact(slab,deck-1.15,deck,true)
      steps.forEach((p,k)=>contact(p,deck-1.15,deck-rise*(k+1),true))
      contact(blade,deck,b.eave-.22)
      contact(booth,deck,b.eave-.22)
      contact(pool,deck,deck+.32)
    },
    drawElevation(b,{i,box,quad}){
      if(i!==0||!ground)return true
      const h=soffit-deck
      function body([a,d,w,t],lo,hi,color){
        const [x,z]=world(a,d)
        box(x,deck+(lo+hi)/2,z,w,hi-lo,t,angle,color)
      }
      body(slab,-1.15,0,stoneGrey)
      steps.forEach((p,k)=>body(p,-1.15,-rise*(k+1),k%2?'#b4b1a9':stoneGrey))
      body(blade,0,h,stone)
      body(pool,0,.25,granite)
      body([-1.4,2.6,6.32,2.92],.25,.27,'#476669')
      for(const j of signs){
        body([-1.4,2.6+j*1.53,6.6,.14],.25,.32,dark)
        body([-1.4+j*3.23,2.6,.14,2.92],.25,.32,dark)
      }
      body(booth,0,.93,dark)
      body(booth,.93,h-.28,'#587276')
      body(booth,h-.28,h,metal)
      for(const j of signs)for(const k of [-1,0,1])
        body([3.1+k*1.08,.17+j*1.08,.08,.04],.93,h-.28,dark)
      for(const [l,r,a,d] of approaches){
        const point=(i,j)=>{
          const x=l+(r-l)*i/3,z=a+(d-a)*j/8,[u,v]=world(x,z)
          return [u,level(x,z),v]
        }
        for(let i=0;i<3;i++)for(let j=0;j<8;j++)
          quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),
            (i+j)%3?'#bcb9b0':'#b5b2aa')
      }
      return true
    }}
  Object.assign(gate,handmade,{name:'京都国立博物館 南門',anchor:door,campusArt:art,
    height:4.65,levels:1,shape:'flat',pitched:false,unknown:false,colour:stone,tile:metal})
  if(Number.isFinite(gate.base))gate.eave=gate.base+gate.height
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>paved(x,z)||!!prev?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!paved(x,z,r)&&fits(x,z,r)
}
