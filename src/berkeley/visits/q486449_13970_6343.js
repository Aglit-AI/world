// map-ref: q486449-folk-seoul-f1. National Folk Museum of Korea, Seoul.
// Checked 2026-12-28, not the Paju branch or National Palace Museum.
// https://www.nfm.go.kr/site/home/pdf/nfm-visitor-guide-en.pdf
// 2026-12-22 pp 1-2: forecourt view, floor plan, museum map, Hall 1 photo.
// https://www.nfm.go.kr/english/subIndex/475.do (1F information desk)
// https://www.nfm.go.kr/user/bbs/english/16/439/bbsDataView/25799.do
// Hall 1 renovation through Dec 21. Use the new World Cultures display.
// https://commons.wikimedia.org/wiki/File:Main_entrance_of_the_National_Folk_Museum_of_Korea_in_April_2025.jpg
// OpenStreetMap contributors / OpenFreeMap 20261220_080001_pt 14/13970/6343.
// West canopy 55015190, main ring 55015210, north hall 3071489190,
// approach 4477961612. Main entrance faces south, left of monumental stairs.
// High confidence in layout sequence, moderate in fit: visitor diagram is
// schematic. Leaf action, exhibit spacing, furniture, rise and lights estimated.
// Partial: no unverified continuation into staff areas, WC cubicles, tower,
// children's museum, other galleries or secondary exit. Street View unverified.
// Start 37.58133855,126.97855646 -> 37.58149115,126.97856413 entrance
// -> 37.58188037,126.97876520 inside World Cultures. Return via same gate.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='Q486449',name='National Folk Museum of Korea',gallery='World Cultures'
const angle=-Math.atan2(1,25.1),c=Math.cos(angle),s=Math.sin(angle),signs=[-1,1]
const stone='#d6cebf',cream='#f2ecd9',trim='#373838',oak='#9c623d',ink='#252628'
const apron=17,half=8.8,source='https://www.nfm.go.kr/site/home/pdf/nfm-visitor-guide-en.pdf#page=2'

export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6343)return
  const [cx,cz]=frame.position(37.58167,126.97917),ox=cx-53.45,oz=cz+19.91
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const houses=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(!h.lift&&h.rim?.length===1&&Math.hypot(h.x-cx,h.z-cz)<90)houses.push(h)
  const match=points=>houses.find(h=>points.every(([u,v])=>h.rim[0].some(
    ([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.1)))
  const main=match([[-66.2,19.4],[-41.1,20.4],[-61.5,-69.1],[43.6,36.4]])
  const hall=match([[-53.4,-20.3],[-52,-44],[-18.9,-42.6],[-19.8,-18.5]])
  if([main,hall].some(h=>!h||h.protected||h.authored||h.campusArt||h.model||h.profile||h.part||h.residence))return
  const rings=[main,hall].map(h=>h.rim[0].map(p=>local(...p)))
  const edge=(r,d)=>r.findIndex((p,n)=>Math.abs(p[1]+d)<.65&&Math.abs(r[(n+1)%r.length][1]+d)<.65&&
    Math.abs(p[0]-r[(n+1)%r.length][0])>22)
  const front=edge(rings[0],0),seam=edge(rings[1],40)
  if(front<0||seam<0)return
  const art=visit(world,local,rings[0],front)
  Object.assign(main,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,unknown:false,
    height:7,colour:stone,tile:'#545859'})
  // The north gallery is a taller mapped footprint over the main envelope.
  // Keep the cap and three outside elevations. Replace the internal face
  // with a clerestory above the shared ceiling and real gallery portals.
  Object.assign(hall,handmade,{shape:'flat',pitched:false,unknown:false,colour:stone,
    campusArt:{id:id+'-north',wall(){},roof(){return false},interior(){},
      splitContact:n=>n===seam,blockedAt:art.blockedAt,
      drawElevation(b,{i,box,x,z,u,v,l,base,top}){
        if(i!==seam)return false
        const lo=base+4.6
        if(top>lo)box((x+u)/2,(z+v)/2,(top+lo)/2,l,top-lo,.22,-Math.atan2(v-z,u-x),stone)
        return true
      }}})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!prior?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
}

function visit(world,local,rim,front){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],doors=[],rooms=[],features=[],lights=[],seats=[]
  const plan={building:id,id:'1F',floorLabel:'1F',revision:1,y:0,estimated:true,partial:true,
    source,rooms,features,doors,footprints:[],furniture:[],windows:[],mapOrigin:'generated-collision'}
  const plans=[plan]
  // x right, d inward. One rectangle per space; only actual partitions
  // and furnishings contribute ink, including at the two gallery gaps.
  function room(key,left,right,a,b,label,kind='hall'){
    rooms.push({id:key,x:left,z:-b,w:right-left,d:b-a,kind,name:label})
  }
  room('lobby',-10,12,0,14,'Lobby')
  room('services',-2,12,14,32,'Museum Shop')
  room('approach',-2,28,32,40,'Exhibitions')
  room('world',-.5,31,40,63,gallery,'room')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false){
    const row={x,z:-d,y,w,h,t,color,yaw:0}
    if(color==='glass')panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
  }
  const wall=(x,d,w,t,col=cream)=>add(x,d,2.15,w,4.3,t,col,true)
  doors.push([0,0,2.16,0],[16,-40,4,0],[26,-40,3.6,0])
  function mark(key,x,d,kind,title){
    features.push({id:id+'-'+key,x,z:-d,kind,name:title,to:[],publicEntry:kind==='exit',outdoors:kind==='exit'})
  }
  mark('front',0,0,'exit',name)
  mark('info',8,8,'counter','Information')
  mark('cafe',-6,11,'counter','Café')
  mark('locker',9,16,'service','Lockers')
  // April 2025 arrival: keep the mapped overhang; two narrow posts, deep
  // metal returns, paired sliding leaves and transparent fixed sidelights.
  for(const k of signs){
    wall(k*8.83,0,7.4,.48,stone)
    for(let n=0;n<3;n++){
      const x=k*(1.08+(n+.5)*1.35)
      add(x,0,1.55,1.35,3.1,.056,'glass',true)
      add(x+k*.65,0,1.55,.061,3.1,.13,trim)
      add(x,0,1.02,1.35,.062,.14,cream)
    }
    add(k*6.85,-7.9,2.44,.34,5.12,.34,'#85827b',true)
    add(k*1.12,0,1.54,.07,3.08,.14,trim)
  }
  add(0,0,2.91,2.16,.48,.15,trim,true)
  add(0,0,3.69,10.32,1.18,.37,stone,true)
  add(0,0,5.63,25.2,2.7,.47,stone,true)
  for(let j=0;j<8;j++)add(0,-.253,4.52+j*.32,25,.014,.026,'#a39c91')
  add(-8.1,-.27,1.69,5.55,1.72,.11,cream)
  add(0,-8.47,4.95,18.8,.18,.46,trim)
  wall(-10,7,.24,14);wall(12,16,.24,32)
  wall(-6,14,8,.24);wall(-2,27,.24,26)
  wall(20,32,16,.24);wall(28,36,.24,8)
  wall(6,40,16,.26,ink);wall(21.1,40,6.2,.26,ink);wall(29.4,40,3.2,.26,ink)
  for(const x of [16,26])add(x,40,3.66,x===16?4:3.6,1.28,.28,ink,true)
  for(const x of [-.5,31])wall(x,51.5,.27,23,ink)
  wall(15.25,63,31.5,.26,ink)
  // The café and visitor desk are service fronts, not rooms. Preserve
  // the open central line past the shop and lockers to the right turn.
  for(const [x,d,w,t] of [[10,8,1.35,6],[-6,12.7,6,1.3],[10,24,1.35,8]]){
    add(x,d,.48,w,.96,t,oak,true)
    add(x,d,1,w+.12,.08,t+.12,stone,true)
    for(let k=0;k<5;k++)add(x,d,.11+k*.17,w+.02,.025,t+.02,'#75442f')
  }
  add(9.8,8,1.27,.22,.46,.64,trim)
  add(11.43,16.4,1.05,.84,2.1,4.32,trim,true)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    add(10.99,14.6+i*.72,.27+j*.52,.055,.49,.69,stone)
    add(10.94,14.78+i*.72,.28+j*.52,.06,.08,.1,trim)
  }
  for(const [x,d] of [[-5.5,5],[6,35],[22,58]]){
    seats.push([x,-d])
    add(x,d,.45,2.78,.14,.57,oak,true)
    for(const k of signs)add(x+k*1.08,d,.19,.12,.38,.5,ink,true)
  }
  // World Cultures, FACES/FACETS OF THE WORLD. Abstract studies of the
  // displayed masks and garments, not records of specific collection objects.
  for(const x of [4.5,12,19.5,27]){
    add(x,61.7,1.86,7.4,3.72,.34,'#94775a',true)
    add(x,60.7,.34,7.3,.68,1.68,stone,true)
    add(x,59.88,2.11,7.3,2.86,.05,'glass',true)
    for(const k of signs){
      const a=x+2.04*k
      add(a,61.4,2.36,1.13,1.34,.12,cream)
      add(a,61.27,2.38,.71,.92,.2,k===1?'#9b4630':'#b58f52')
      for(const side of signs)add(a+.16*side,61.15,2.49,.13,.07,.08,ink)
      add(a,61.1,2.29,.12,.23,.18,oak)
      add(a,61.14,2.1,.28,.07,.075,ink)
    }
    add(x,60.92,1.68,.78,1.86,.42,'#485567')
    add(x,60.92,2.22,1.65,.45,.42,'#485567')
    add(x,60.68,1.9,.07,1.38,.06,'#c4a55f')
    add(x,60.8,3.55,6.82,.07,1.48,trim)
  }
  for(const x of [6,22]){
    add(x,51,.44,5,.88,2,trim,true)
    add(x,51,1.55,4.96,1.34,1.98,'glass',true)
    for(let j=-2;j<=2;j++){
      add(x+j*.86,51,1.06,.51,.36,.49,oak)
      add(x+j*.86,51,1.27,.41,.08,.41,cream)
    }
  }
  for(const [x,d] of [[0,6],[8,9],[3,20],[4,30],[16,36],[16,45],[6,54],[23,54],
    [4.5,60.8],[12,60.8],[19.5,60.8],[27,60.8]]){
    const h=d>60?3.45:4.05
    add(x,d,h,.47,.07,.74,LANTERN)
    lights.push([x,h-.1,-d])
  }
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:-.34,w:1.08,t:.055}))
  function sync(leaf){
    if(leaf.group)leaf.group.position.x=leaf.x
    if(leaf.hit&&origin){
      const [x,z]=world(leaf.x,leaf.z)
      leaf.hit.x=x+origin.x
      leaf.hit.z=z+origin.z
    }
  }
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
      sync(leaf)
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

  plan.obstacles=obstacles
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs)-.1,maxX:Math.max(...xs)+.1,
    minZ:Math.min(...zs)-.1,maxZ:Math.max(...zs)+.1}
  function inside(x,z){
    let hit=false
    for(let i=0,j=rim.length-1;i<rim.length;j=i++){
      const [a,b]=rim[i],[u,v]=rim[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  function approach(x,z){
    const [u,v]=world(x,z)
    return floor+(terrain(u,v)-floor)*Math.max(0,(z-1)/(apron-1))
  }
  const art={id,door,entryId:id+'-west',approach:apron,pitch:-.08,plans,floorMapBounds,
    wall(){},roof(){return false},splitContact:n=>n===front,
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1F',color:'#ffe3bb',control:'always',groupId:id}}))],
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      if(x< -11-r||x>32+r||z>apron+r||z< -64-r)return false
      if(z>=-r&&z<=apron+r&&Math.abs(x)<=half+r)return true
      return rooms.some(b=>x>=b.x-r&&x<=b.x+b.w+r&&z>=b.z-r&&z<=b.z+b.d+r)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -20||x>110||z>75||z< -100)return false
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>contains(p,x,z)))return true
      if(locate(x,z)||z>=0&&Math.abs(x)<half)return false
      return inside(x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(x< -11||x>32||z>apron||z< -64)return
      update()
      if(locate(x,z))return floor
      if(z>=0&&Math.abs(x)<=half)return approach(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=-.34||feet<-.5||feet>3.85)return
      return {name,plans,id:'1F',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      // Ground-level visitor gate. Ignore the monumental stair and tower
      // elevation when setting the continuous exhibition floor.
      floor=ground(dx,dz)+.16
      origin=offset
      if(!store)return
      function contact(x,z,w,d,lo,hi){
        const [u,v]=world(x,z),y=offset.y+floor
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,angle,y+lo,y+hi,'wall'))
      }
      for(const p of blocks)contact(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2)
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        contact(x,z,r.w,r.d,-.36,0)
        contact(x,z,r.w,r.d,4.24,4.45)
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
        sync(leaf)
      }
    },
    drawElevation(b,{i,box,quad,T,parent,signs:labels}){
      if(i!==front)return false
      // Two supported rectangles only. The common circulation spine
      // passes through lobby, shop and approach. The adjoining gallery
      // uses its actual outline. Leave the exterior garden and porch intact.
      // Streets retires this mask on disposal of the owning block.
      const wing=rooms.find(r=>r.id==='world')
      const spine=rooms.find(r=>r.id==='services')
      const mid=spine.x+spine.w/2
      parent.userData.forumCut=[...world(mid,-20),c,s,spine.w/2,20,
        wing.x+wing.w/2-mid,wing.z+wing.d/2+20,wing.w/2,wing.d/2]
      const base=floor??b.base
      b.doors.push({...door,y:base})
      function draw(x,z,y,w,h,d,col){
        const [a,r]=world(x,z)
        box(a,base+y,r,w,h,d,angle,col)
      }
      for(const p of pieces)draw(p.x,p.z,p.y,p.w,p.h,p.t,p.color)
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2,hall=r.kind==='room'
        draw(x,z,-.18,r.w,.36,r.d,hall?'#967355':'#cebfac')
        draw(x,z,4.345,r.w,.21,r.d,hall?ink:stone)
        for(let n=.6;n<r.d;n+=hall ? .48 : 1.2)
          draw(x,r.z+n,.002,r.w,.004,.013,hall?'#674932':'#a39585')
        for(let n=1;n<r.w;n+=3.2)draw(r.x+n,z,4.18,.08,.12,r.d,trim)
      }
      if(terrain){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,approach(x,z)+.012,v]}
        for(let j=0;j<apron;j++)for(let k=-8;k<8;k++){
          const x=k*half/8,u=(k+1)*half/8
          quad(pt(x,j),pt(x,j+1),pt(u,j+1),pt(u,j),j%2?'#b8afa1':'#bcb4aa')
        }
      }
      for(const [title,x,z,y,w,tint] of [[name,-8.1,.34,1.72,5.33,cream],[gallery,9,-39.8,2.25,5.76,ink]]){
        const [a,b]=world(x,z)
        labels.push({name:title,engraved:true,theme:{tint},plaque:base+y,letterHeight:.19,
          projection:.03,front:{a,c:b,nx:s,nz:c,l:w}})
      }
      if(origin)for(const [x,z] of seats){
        const [a,b]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,base,b),origin)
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
          mesh.scale.set(w,h,mat===rail ? .056 : .026)
          group.add(mesh)
        }
      }
      for(const n of [0,3,5,10]){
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
