// map-ref: q6102031-iziko-ground
// Iziko South African Museum, Queen Victoria Street, Cape Town. Draft, 2026-12-28.
// OSM way 24010045, OpenFreeMap 20261220 z14/9030/9835. Origin at porch centre.
// https://www.iziko.org.za/wp-content/uploads/2024/05/1.1-Architectural-Specification-and-drawings-for-South-Africa-Museum.pdf.pdf#page=27
// B.01 ground plan (March 2023), entrance photos p28. 4.865 m porch bay
// depth dimension includes the front piers. Both galleries labelled LD FFL 0.
// https://www.iziko.org.za/wp-content/uploads/2024/12/2.1-Architectural-Specifications-and-Drawings-Foyer-Upgrade-ISAM.pdf#page=17
// Counter, ceiling and elevations pp17–23 are proposals, not as-built evidence.
// Existing lobby photographs pp24–25: wood leaves, fanlights, patterned tile,
// twin stairs and central arch. Stair rise, fittings and exhibit poses estimated.
// https://www.iziko.org.za/exhibitions/stone-bones-of-the-ancient-karoo/
// https://www.iziko.org.za/exhibitions/african-dinosaurs/
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='Q6102031',name='Iziko South African Museum'
const angle=Math.atan2(6.4,-7.4),c=Math.cos(angle),s=Math.sin(angle)
const plaster='#efe6d7',cream='#fff6df',stone='#d2bda4',oak='#673a2b',trim='#443634'
const tile='#c59468',red='#983f2f',iron='#333238',bone='#e7cca0',glass='glass'
const signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==9030||j!==9835)return
  const [cx,cz]=frame.position(-33.92891,18.41495)
  const ox=cx+34.7,oz=cz-29.1
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-cx,b.z-cz)>65)continue
    const ring=b.rim[0]
    if(![[31,-32.3],[38.4,-25.9],[50.3,-9.6],[-47.8,5.8],[-1.7,-54.1]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.3)))continue
    const art=museum(world,local,ring)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.8,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:plaster,tile:'#66666a'})
    return
  }
}

function museum(world,local,ring){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],doors=[],rooms=[],features=[],lights=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.iziko.org.za/wp-content/uploads/2024/05/1.1-Architectural-Specification-and-drawings-for-South-Africa-Museum.pdf.pdf#page=27',
    rooms,features,doors,footprints:[],furniture:[],windows:[]}
  const plans=[plan]
  // Coordinates below are x right, d inward. Map and renderer both use z=-d.
  function room(key,x,a,w,b,label,kind='hall'){
    rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,kind,name:label})
  }
  room('entrance',0,0,9,3.8,'Entrance')
  room('reception',0,3.8,7.9,9.1,'Reception')
  room('foyer',0,9.1,7.9,17.7,'Foyer')
  room('gathering',9.15,5.2,10.4,17,'Gathering Area','room')
  room('passage',0,17.7,3.6,22.7,'Passage')
  for(const k of signs)room('stair'+k,k*2.9,17.7,2.2,22.7,'Stairs','stairs')
  room('crossing',0,22.7,8,25.5,'Passage')
  room('karoo',3.8,25.5,8.6,33.3,'Ancient Karoo','room')
  room('dinosaur',-4.25,25.5,7.5,36.5,'Dinosaur','room')
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false,yaw=0){
    const row={x,z:-d,y,w,h,t,color,yaw}
    if(color===glass)panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
    return row
  }
  const wall=(x,d,w,t,h=4.62,color=plaster)=>add(x,d,h/2,w,h,t,color,true)
  const gap=(x,d,w,side=false)=>doors.push([x,-d,side?0:w,side?w:0])
  const marker=(key,x,d,kind,title)=>features.push({id:id+'-'+key,x,z:-d,kind,name:title,to:[],outdoors:kind==='exit',publicEntry:kind==='exit'})
  marker('main',0,0,'exit',name)
  marker('info',0,8.4,'service','Reception')
  // Walkable slabs stop at their actual walls. The stair flight sits beside,
  // not on top of, the central route to the two ground-floor galleries.
  for(const r of rooms){
    const d=-r.z-r.d/2,x=r.x+r.w/2
    add(x,d,-.15,r.w,.3,r.d,r.kind==='room'?'#997958':tile)
    add(x,d,4.74,r.w,.24,r.d,plaster,true)
  }
  function arch(x,d,w,t,spring=2.67){
    const n=16
    for(let i=0;i<n;i++){
      const u=(i+.5)/n*2-1,y=spring+w/2*Math.sqrt(1-u*u)
      add(x+u*w/2,d,(4.62+y)/2,w/n+.003,4.62-y,t,plaster)
      add(x+u*w/2,d,y,w/n+.01,.108,t+.12,cream)
    }
    for(const k of signs)add(x+k*(w/2+.04),d,spring/2,.09,spring,t+.12,cream)
    add(x,d,4.22,w,.8,t,plaster,true)
  }
  function arcade(d,centers,w,half,t,wood=false){
    let last=-half
    for(const x of centers){
      const a=x-w/2
      wall((last+a)/2,d,a-last,t)
      arch(x,d,w,t)
      if(d===0&&x!==0)plan.windows.push([x,0,w,0])
      else gap(x,d,w)
      if(wood){
        // Operating pose. Double timber leaves folded into the lobby.
        for(const k of signs){
          add(x+k*(w/2-.045),d+.53,1.3,.085,2.6,w/2,oak,true)
          for(const y of [.63,1.91])add(x+k*(w/2-.095),d+.53,y,.026,.94,w*.34,trim)
        }
        add(x,d,2.63,w,.08,.14,oak)
      }
      last=x+w/2
    }
    wall((last+half)/2,d,half-last,t)
  }
  // Porch front and recess. Central paired sliders run behind the fixed
  // lights. No through door in either of the two fixed side bays.
  arcade(0,[-2.97,0,2.97],2.16,4.9,.56)
  arcade(3.8,[-2.92,0,2.92],1.76,4.3,.34,true)
  arcade(9.1,[-2.87,0,2.87],1.75,4.14,.42)
  arcade(17.7,[-2.86,0,2.86],2.05,4.12,.42)
  for(const k of signs){
    add(k*2.97,0,1.34,2.16,2.68,.038,glass,true)
    add(k*2.97,0,.14,2.16,.18,.08,trim)
    wall(k*4.62,1.9,.54,3.8)
    wall(k*4.09,6.45,.28,5.3)
    // Transfer between foyer and gathering area at the central arch only.
    if(k<0)wall(-4.09,13.4,.28,8.6)
    else{
      for(const d of [10.7,16.1])wall(4.09,d,.28,3.2)
      add(4.09,13.4,3.7,.28,1.84,2.2,plaster,true)
      gap(4.09,13.4,2.2,true)
    }
    wall(k*4.13,21.6,.26,7.8)
  }
  add(0,0,2.7,2.2,.14,.18,iron,true)
  // Fixed upper lights in the three entrance arches.
  for(const x of [-2.97,0,2.97])for(let j=0;j<8;j++){
    const u=(j+.5)/4-1,h=1.06*Math.sqrt(1-u*u)
    add(x+u*1.08,0,2.67+h/2,.27,h,.035,glass)
  }
  // Existing front gallery windows, B.01 sill 1522 mm, light 2322 mm.
  wall(14.48,11.1,.26,12.1)
  wall(9.2,17,10.5,.25)
  for(const x of [6.85,11.85]){
    wall(x,5.15,5,.34,1.522)
    add(x,5.15,4.232,5,.776,.34,plaster,true)
    for(const k of signs)wall(x+1.87*k,5.15,1.26,.34)
    add(x,5.15,2.683,2.48,2.322,.035,glass,true)
    plan.windows.push([x,-5.15,2.48,0])
    for(const u of [-1.21,-.42,.42,1.21])add(x+u,5.15,2.683,.07,2.32,.14,oak)
    add(x,5.15,3.21,2.49,.07,.14,oak)
  }
  // F-3100 counter. Keep both side openings free. Central reception bay
  // ends at the glazed point of sale, not a third route through the desk.
  doors.splice(doors.findIndex(([x,z])=>x===0&&z===-9.1),1)
  for(const d of [9.1,12.3]){
    wall(0,d,3.48,.65,1.04,'#a38977')
    add(0,d,1.07,3.6,.085,.72,trim)
  }
  for(const k of signs)wall(k*1.56,10.7,.36,2.6,1.03,oak)
  add(0,9.1,1.85,1.73,1.5,.035,glass,true)
  for(const x of [-.9,.9]){
    add(x,11.35,.49,.52,.12,.5,iron)
    add(x,11.35,.25,.1,.48,.1,iron)
    add(x,12.25,1.44,.55,.36,.09,trim)
    add(x,12.25,1.23,.08,.26,.08,iron)
  }
  // Lobby reference 04: red bands and a dark pinwheel in each field.
  for(let i=-4;i<=4;i++)for(let j=0;j<15;j++){
    const x=i*.85,d=4.35+j*.85
    add(x,d,.004,.85,.008,.065,red)
    add(x+.39,d+.4,.005,.065,.01,.77,red)
    add(x,d+.4,.006,.41,.012,.41,cream,false,Math.PI/4)
    for(const k of signs)add(x+.115*k,d+.4,.009,.14,.018,.14,trim,false,Math.PI/4)
  }
  // Two 16-riser flights as far as the half landing only. Keep the
  // central underpass and service doors separate from the stair contacts.
  const run=5/16,rise=.165
  for(const k of signs){
    const x=k*2.9
    for(let n=0;n<16;n++){
      const d=17.7+(n+.5)*run,h=(n+1)*rise
      add(x,d,h/2,2.18,h,run,stone)
      add(x,d-run/2+.025,h-.022,2.18,.044,.05,oak)
    }
    wall(k*1.8,20.2,.16,5,2.64,plaster)
    add(x,23.78,2.52,2.2,.24,2.16,stone,true)
    add(x,24.87,3.57,2.2,1.86,.14,plaster,true)
    add(k*1.82,23.78,3.12,.1,.96,2.16,oak,true)
    // Seat the guard on the existing divider and meet the landing rail.
    for(let j=0;j<6;j++)add(k*1.8,18+j*.92,3.1,.09,.92,.09,oak)
    add(k*1.8,20.2,3.56,.1,.08,5,oak,true)
  }
  // The B.01 central passage and cross-opening remain at LD FFL 0.
  wall(-1.67,25.5,4.66,.24)
  wall(5.38,25.5,5.44,.24)
  add(1.66,25.5,3.447,2,2.346,.24,plaster,true)
  gap(1.66,25.5,2)
  wall(8.19,29.4,.18,7.8)
  wall(3.8,33.4,8.6,.2)
  wall(-8.1,31,.2,11)
  wall(-4.25,36.6,7.7,.2)
  wall(-6.05,25.5,4.1,.24)
  add(-.5,28.85,3.53,.25,2.18,2.5,plaster,true)
  wall(-.5,26.55,.25,2.1)
  wall(-.5,33.3,.25,6.4)
  gap(-.5,28.85,2.5,true)
  // Two freestanding fossil displays, with clearance on all four sides.
  // Exhibit subjects from Iziko. Poses and case locations are illustrative.
  function skeleton(x,d,size){
    wall(x,d,2.9*size,1.24*size,.55,trim)
    add(x,d,.58,2.9*size,.08,1.24*size,'#a68053')
    for(let j=-6;j<=6;j++){
      const y=1.3-.012*j*j
      add(x+j*.18*size,d,y,.2*size,.12,.15,bone)
      if(Math.abs(j)<4)for(const k of signs){
        add(x+j*.18*size,d+k*.18,y-.15,.05,.32,.06,bone)
        add(x+j*.18*size,d+k*.1,y-.29,.05,.055,.19,bone)
      }
    }
    for(const k of signs)for(const u of signs)add(x+k*.49*size,d+u*.23,.854,.09,.47,.1,bone)
    add(x+.99*size,d,1.11,.43,.31,.35,bone)
    add(x+1.23*size,d,1.04,.24,.16,.25,bone)
    add(x,d,1.07,2.87*size,.9,1.2*size,glass,true)
  }
  skeleton(4.9,28,1)
  skeleton(4.9,31.35,.92)
  // African Dinosaurs display, grounded in a low earth-coloured diorama.
  wall(-5.7,31,2.4,6,.42,'#926141')
  for(let j=-6;j<=6;j++){
    const y=1.83-.028*j*j
    add(-5.7,31+j*.37,y,.86-.095*Math.abs(j),.94-.106*Math.abs(j),.46,'#797449')
  }
  for(const k of signs){
    add(-5.7+k*.41,31.4,1.05,.25,1.3,.41,'#726844')
    add(-5.7+k*.41,31.21,.54,.31,.24,.7,'#574b35')
  }
  for(let j=0;j<7;j++)add(-5.7,29.9-j*.15,1.68+j*.21,.32,.37,.41,'#898154')
  add(-5.7,28.83,3.04,.48,.36,.67,'#807646')
  for(const k of signs)add(-5.7+k*.24,28.77,3.12,.04,.09,.1,iron)
  for(const [x,d] of [[0,2],[0,6],[0,14.2],[9,11],[0,21],[2.5,29],[-4,30]]){
    const h=d===21?2.38:4.49
    lights.push([x,h,-d])
    add(x,d,h+.045,.61,.09,.32,iron)
    add(x,d,h-.014,.52,.04,.24,LANTERN)
  }
  // Front return edges are replaced once. All other edges retain the
  // registered polygon, roof and district contacts.
  const rim=ring.map(p=>local(...p))
  const front=i=>{
    const [a,b]=rim[i],[u,v]=rim[(i+1)%rim.length]
    return Math.max(Math.abs(a),Math.abs(u))<25.4&&Math.min(b,v)>-5
  }
  for(const k of signs){
    const lo=k<0?4.3:14.35,hi=k<0?24.56:24.05
    const d=k<0?4.3:3.1
    wall(k*(lo+hi)/2,d,hi-lo,.48,12.8,stone)
    for(let j=0;j<(k<0?6:3);j++){
      const x=k*(lo+1.65+j*3.22)
      for(const y of [2.65,8.35]){
        add(x,d-.26,y,1.86,2.7,.085,trim)
        for(const u of [-1,0,1])add(x+u*.89,d-.36,y,.09,2.87,.16,cream)
        add(x,d-.37,y+.58,1.9,.085,.14,cream)
        add(x,d-.39,y-1.41,2.1,.15,.31,cream)
      }
    }
  }
  wall(4.28,4.52,.24,1.46)
  wall(14.37,4.1,.24,2.23)
  wall(24.04,2.68,.29,1.1,12.8,stone)
  add(9.25,5.14,8.71,10.3,8.18,.39,stone,true)
  add(0,3.8,8.71,9.6,8.18,.42,plaster,true)
  for(const x of [-3,0,3]){
    add(x,3.5,8.3,1.75,2.8,.16,trim)
    for(const k of [-1,0,1])add(x+k*.86,3.39,8.3,.09,2.95,.18,cream)
  }
  for(const y of [5.04,11.94,12.57]){
    add(-14.35,4,y,20.5,.22,.93,cream)
    add(9.25,4.83,y,10.4,.22,1,cream)
    add(19.2,2.79,y,9.9,.22,1,cream)
    add(0,3.47,y,9.65,.22,1.04,cream)
  }
  add(0,1.9,4.9,10,.48,4.54,cream,true)
  for(let j=-13;j<=13;j++)add(j*.36,3.4,12.78+(13-Math.abs(j))*.058,.362,.28,.67,cream)
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:-.34,w:1.08,t:.055}))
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
  function deck(x,d){
    if(d>=17.7&&d<22.7&&Math.abs(x)>1.8&&Math.abs(x)<4)
      return rise*Math.min(16,1+Math.floor((d-17.7)/run))
    return 0
  }
  const art={id,door,entryId:id+'-garden',approach:9,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:front,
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
      return inside&&z< -4.6
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>16||z>7||z< -37)return
      update()
      if(locate(x,-z))return floor+deck(x,-z)
      if(z>=0&&z<7&&Math.abs(x)<4.5)return floor+(terrain(px,pz)-floor)*z/7
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,-z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=-.16||feet<-.55||feet>4.5)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz))+.08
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
      for(const k of signs)for(let n=0;n<16;n++){
        const [x,z]=world(k*2.9,-17.7-(n+.5)*run),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,1.09,run/2,angle,y-.1,y+rise*(n+1),'wall'))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(!front(i))return false
      // Draw once on the short central porch edge, never on a wing.
      if(Math.abs(rim[i][1])>1||Math.abs(rim[(i+1)%rim.length][1])>1)return true
      b.doors.push({...door,y:floor??b.base})
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(terrain){
        const pt=(u,v)=>{
          const [x,z]=world(u,v)
          return [x,base+(terrain(x,z)-base)*v/7+.012,z]
        }
        for(let n=0;n<14;n++)for(let k=-4;k<4;k++){
          const x=k*1.125,z=n*.5
          quad(pt(x,z),pt(x,z+.5),pt(x+1.125,z+.5),pt(x+1.125,z),'#b69478')
        }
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
      for(const n of [2,5]){
        const [x,y,z]=lights[n]
        const light=new T.PointLight(0xffe2b9,13,8,2)
        light.position.set(x,y-.16,z)
        root.add(light)
      }
      lightsMesh.addEventListener('dispose',()=>{geo.dispose();material.dispose();rail.dispose()})
      return true
    }}
  return art
}
