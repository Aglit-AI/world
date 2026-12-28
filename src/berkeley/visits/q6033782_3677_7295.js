// MUAC, Q6033782. Upper entrance level only. © OpenStreetMap contributors,
// way 264036412 v13 (ODbL). South chord 2697112104–4158677168.
// https://muac.unam.mx/assets/docs/hsala_andrew_roberts_esp.pdf#page=6
// https://homepages.bluffton.edu/~sullivanm/mexico/mexicocity/unam/muac.html (3505, 3506)
// https://media.timeout.com/images/105330972/630/472/image.jpg
// Registration, canopy rake, fixtures and clearances are estimates. The lower
// stair destination, service cores and remaining galleries are outside this study.
import {handmade} from '../handmade.js'

const id='Q6033782',name='Museo Universitario Arte Contemporáneo'
const stone='#ded9cb',white='#f4f1e8',metal='#697676',glass='#96c9ca'
const level='1',height=10.4
export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7295)return
  const west=frame.position(19.3143859,-99.1857284)
  const east=frame.position(19.3143467,-99.1850786)
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<3
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||b.size<4800||b.size>8800)continue
    const ring=b.rim[0]
    const front=ring.findIndex((a,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(a,west)&&near(q,east)||near(a,east)&&near(q,west)
    })
    if(front<0)continue
    const a=ring[front],q=ring[(front+1)%ring.length]
    const art=near(a,west)?museum(a,q,front):museum(q,a,front)
    // Reuse the slab bounds for ground flora, including the outdoor recess.
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(px,pz)=>art.paved(px,pz)||!!previous?.(px,pz)
    }
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height,shape:'flat',
      pitched:false,unknown:false,colour:stone,tile:white})
    return
  }
}

function museum([ox,oz],[ex,ez],front){
  const angle=Math.atan2(oz-ez,ex-ox),c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const width=Math.hypot(ex-ox,ez-oz)
  // Metres along the south elevation, north is negative z. Plan landmarks
  // on the 546 px sheet: x=162,287,342,398,418,446,479 and y=555,528,472,416.
  const gate=57.8,sill=-6,clear=2.8,L=gate-clear/2,R=gate+clear/2
  const [x,z]=world(gate,sill)
  const door={x,z,normal:angle,length:clear,primary:true}
  const rooms=[],parts=[],walls=[],lights=[]
  // A named room can occupy two rectangles. Keep its live name across
  // the seam but give M a single label and destination.
  function zone(key,label,l,r,n,f,caption=true){
    rooms.push({id:key,name:caption?label:'',label,kind:'hall',x:l,z:n,w:r-l,d:f-n})
  }
  zone('vest','Vestíbulo',55.35,61.5,-18,sill,false)
  zone('hall','Vestíbulo',51,67,-31,-18)
  zone('agora','Ágora',60,72,-53,-31)
  zone('east','Sala 1',39,51,-31,0)
  zone('west','Sala 1',27,39,-18,0,false)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<r.z+r.d)
  function part(x,y,z,w,h,d,color,type='stone',tilt=0){
    parts.push({x,y,z,w,h,d,color,type,tilt})
  }
  function wall(l,r,n,f,color=white,h=height,type='stone'){
    const x=(l+r)/2,z=(n+f)/2
    walls.push([x,z,r-l,f-n,h])
    part(x,h/2,z,r-l,h,f-n,color,type)
  }
  const grey='#bab8b0'
  for(const r of rooms)part(r.x+r.w/2,-.085,r.z+r.d/2,r.w,.17,r.d,grey)
  const apron={x:51,z:sill,w:14,d:-sill}
  part(apron.x+apron.w/2,-.085,sill/2,apron.w,.17,apron.d,grey)
  const onSlab=(x,z)=>locate(x,z)||x>=apron.x&&x<=apron.x+apron.w&&z>=sill&&z<=0
  // Concrete returns and set-back glazed screen. The open central span
  // is the same opening used for contacts, the map and the arrival anchor.
  wall(50.8,51.15,-21,0,stone)
  wall(55.05,55.35,-18,sill,stone)
  wall(51.15,55.05,-18.2,-18,stone)
  wall(61.5,61.8,-18,0,stone)
  wall(61.8,width,-.38,0,stone)
  wall(51.15,55.05,sill-.14,sill+.14,'#81babb',5,'glass')
  part(53.1,7.7,sill,3.9,5.4,.09,glass,'glass')
  for(const [a,b] of [[55.35,L],[R,61.5]]){
    wall(a,b,sill-.045,sill+.045,glass,height,'glass')
  }
  part(gate,6.8,sill,clear,7.2,.08,glass,'glass')
  for(const a of [55.35,L-.045,R+.045,61.5])part(a,5.2,sill,.09,height,.15,metal)
  part(gate,3.13,sill,clear,.14,.28,metal)
  for(let k=0;k<=8;k++)part(56.2,10.04,4-1.22*k,10.9,.36,.16,white)
  part(56.2,10.26,2,10.9,.08,4,glass,'glass')
  // Inclined glass plane with vertical fins, measured from its foot.
  const rake=.36,len=height/Math.cos(rake),reach=height*Math.tan(rake)
  part(25.4,height/2,reach/2,50.8,len,.08,'#67969a','glass',rake)
  for(let i=0;i<=32;i++)part(50.8*i/32,height/2,reach/2,.077,len,.23,metal,'stone',rake)
  walls.push([25.4,.12,50.8,.24,height])
  // Sala 1, L-shaped plan. Stop at the next gallery boundary.
  wall(26.8,27.15,-18,0)
  wall(27.15,39,-18.18,-17.86)
  wall(38.85,39.15,-31,-18)
  wall(38.85,39.15,-6,0)
  wall(39.15,60,-31.18,-30.86)
  wall(51,55.05,-6.16,-5.86,stone,1.1)
  wall(61.8,67,-18.2,-17.86)
  wall(66.85,67.15,-31,-18)
  wall(59.85,60.15,-53,-31)
  wall(60,72,-53.15,-52.85)
  wall(71.85,72.15,-53,-31)
  wall(67,72,-31.15,-30.85)
  // Reception at the service core. No public door into staff space.
  wall(64.55,66.85,-25,-24.2,stone,1.03)
  part(65.7,1.065,-24.6,2.4,.07,.91,metal)
  for(const a of [62,69])for(const b of [-35,-48])
    wall(a-.18,a+.18,b-.18,b+.18,stone)
  for(const a of [31,36,42,48,58,64,70]){
    const row=a<39?[-8,-15]:a<51?[-8,-16,-25]:a===58?[-12,-24]:[-36,-45]
    for(const b of row){
      lights.push([a,8.9,b])
      part(a,8.9,b,.19,.09,3.6,'#fff4d7','light')
      for(const k of [-1,1])part(a,9.67,b+k*1.44,.025,1.45,.025,metal)
    }
  }
  // Full local contacts for access review and physics. Floor slabs are
  // support, not obstacles. Clip only the map ink to occupied rooms.
  const obstacles=walls.map(([x,z,w,d,h])=>[x,-.12,z,w,h+.12,d])
  obstacles.push([gate,3.06,sill,clear,height-3.06,.18])
  const footprints=[]
  for(const [x,z,w,d] of walls)for(const r of rooms){
    let l=Math.max(r.x,x-w/2),a=Math.min(r.x+r.w,x+w/2)
    let n=Math.max(r.z,z-d/2),f=Math.min(r.z+r.d,z+d/2)
    if(a<l-.0001||f<n-.0001)continue
    // Retain flush glazing as an edge, without extending its exterior tails.
    if(a-l<.001&&f-n<.001)continue
    if(a-l<.001){l=Math.max(r.x,l-.05);a=Math.min(r.x+r.w,a+.05)}
    if(f-n<.001){n=Math.max(r.z,n-.05);f=Math.min(r.z+r.d,f+.05)}
    footprints.push({kind:'partition',points:[[l,n],[a,n],[a,f],[l,f]]})
  }
  const plan={building:id,id:level,revision:2,y:0,rooms,footprints,floorLabel:'Planta alta',
    source:'https://muac.unam.mx/assets/docs/hsala_andrew_roberts_esp.pdf#page=6',
    estimated:true,excerpt:true,trainingEligible:false,mapOrigin:'generated-collision',
    furniture:[],stairs:[],lifts:[],doors:[[gate,sill,clear,0],
      [51,(-30.86-21)/2,0,30.86-21],[63.5,-31,66.85-60.15,0]],
    features:[{id:'muac-exit',name,kind:'exit',x:gate,z:sill,publicEntry:true,outdoors:true,to:[]}]}
  const plans=[plan]
  let floor,relative
  const blocked=(x,z)=>walls.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  return {id,door,entryId:id,approach:15,pitch:-.09,
    components:[{id:'screen',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'light'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:level,
        color:'#fff4d7',control:'dusk',groupId:id}}))],
    paved(px,pz){
      if(Math.abs(px-door.x)>40||Math.abs(pz-door.z)>54)return false
      return !!onSlab(...local(px,pz))
    },
    mapAt(px,pz,y){
      if(relative==null||y<relative-.38||y>relative+2.6)return
      const [x,z]=local(px,pz),r=locate(x,z)
      if(r&&!blocked(x,z))return {name,building:id,plans,obstacles,id:level,room:r.label,x,z,planAngle:-angle,outline:true}
    },
    walkAt(px,pz){
      const [x,z]=local(px,pz)
      if(onSlab(x,z))return floor
    },
    blockedAt(px,pz){return blocked(...local(px,pz))},
    splitContact(i){return i===front},
    interior(b,{store,offset,solid,ground}){
      floor=b.base
      relative=floor-ground(door.x,door.z)
      if(!store)return
      for(const r of rooms){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(offset.x+x,offset.z+z,r.w/2,r.d/2,angle,
          offset.y+floor-.17,offset.y+floor,'roof',{noGrip:true}))
      }
      for(const [a,lo,b,w,h,d] of obstacles){
        const [x,z]=world(a,b)
        store.add(solid(offset.x+x,offset.z+z,w/2,d/2,angle,offset.y+floor+lo,offset.y+floor+lo+h,'wall'))
      }
    },
    // Non-front edges retain the district's solid perimeter and base faces.
    // Its wall hook runs after those faces and needs no extra decoration.
    wall(){},
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,parent,T,night}){
      if(i!==front)return false
      b.doors.push(door)
      const pool=new T.PointLight(0xfff4d7,18,12,2)
      const [lx,lz]=world(58,-12)
      pool.position.set(lx,b.base+8.8,lz)
      parent.add(pool)
      for(const type of ['stone','glass','light']){
        const rows=parts.filter(a=>a.type===type)
        const geo=new T.BoxGeometry()
        const mat=type==='glass'?new T.MeshPhongMaterial({transparent:true,opacity:.46,depthWrite:false,shininess:76}):
          type==='light'?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
        if(type==='light')mat.onBeforeRender=()=>mat.color.setScalar(1.1+(night?.value??0)*1.3)
        const mesh=new T.InstancedMesh(geo,mat,rows.length),pose=new T.Object3D()
        mesh.position.set(ox,b.base,oz)
        mesh.rotation.y=angle
        rows.forEach(({x,y,z,w,h,d,color,tilt},n)=>{
          pose.position.set(x,y,z)
          pose.rotation.x=tilt
          pose.scale.set(w,h,d)
          pose.updateMatrix()
          mesh.setMatrixAt(n,pose.matrix)
          mesh.setColorAt(n,new T.Color(color))
        })
        mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
        parent.add(mesh)
      }
      return true
    }
  }
}
