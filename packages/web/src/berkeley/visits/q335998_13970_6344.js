// map-ref: q335998-npk-2f. National Palace Museum of Korea, Seoul.
// Checked 2026-12-28. OSM contributors / OpenFreeMap 20261220_080001_pt
// 14/13970/6344. Relation 2270998 is hide_3d. Match the entrance block,
// connector and west hall, never the lifted rooftop volumes. E path 238541250.
// https://www.gogung.go.kr/gogungEn/main/contents.do?menuNo=1000018
// https://www.gogung.go.kr/resources/gogung/images/sub/2f_map_03.png
// https://www.gogung.go.kr/cmmn/FileDown.do?fileNm=gal_brochuer_eng.pdf (July 2019)
// https://www.gogung.go.kr/gogungEn/main/contents.do?menuNo=1000019
// Current 2F diagram: entrance below, information left, first red arrow
// right of centre into Kings. Door plane and rear limit from the mapped
// envelope. Interior depths, step count, door travel and lighting estimated.
// Exterior angles, lobby and throne views (capture dates not all known):
// https://static.wixstatic.com/media/0505b9_f76680d2218340b3a4051d85c24fe9a7~mv2.jpg/v1/fill/w_980%2Ch_691%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_auto/National%20Palace%20Museum%20of%20Korea%20-%20Exteri.jpg
// https://focusasiatravel.com/wp-content/uploads/2018/08/National_Palace_Museum_of_Korea_2019.jpg
// https://img1.newsis.com/2024/11/11/NISI20241111_0001699770_web.jpg
// https://vmspace.com/ActiveFile/spacem.org/board_img/1991419416685def01af076.jpg
// https://mediahub.seoul.go.kr/uploads/mediahub/2021/02/b07b72cb02d944ef8a1ffd1924fc2008.jpg
// https://50plus.or.kr/upload/im/2023/08/465235ca-ce70-4a2b-8fa7-a8279c30eca1.jpg
// Partial visit. No implied access to staff, other galleries, stairs or lifts.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
const id='Q335998',name='National Palace Museum of Korea',kings='Kings of the Joseon Dynasty'
const angle=Math.atan2(22.3,-.4),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d4c6b4',trim='#453d38',slate='#383d47',brass='#cda05b',ink='#24242b'
const signs=[-1,1],rise=2.56,run=.4,landing=3,steps=16,end=landing+steps*run
export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6344)return
  const [cx,cz]=frame.position(37.57667,126.97528)
  const ox=cx+18.8,oz=cz+4.45
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const all=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&!h.lift&&Math.hypot(h.x-cx,h.z-cz)<80)all.push(h)
  const find=points=>all.find(h=>points.every(([u,v])=>
    h.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1)))
  const a=[18.6,-6.7],b=[19,15.6],p=[-.8,-6.2],q=[-.4,16.5],r=[-15,-15.2],t=[-13.6,33.1]
  const hosts=[find([a,b,p,q]),find([p,q,r,t]),find([r,t,[-65.7,-17.1],[-64.3,35.5]])]
  if(hosts.some(h=>!h||h.model||h.protected||h.authored||h.part||h.profile||h.campusArt||h.residence))return
  const edges=hosts.map(h=>(u,v)=>h.rim[0].findIndex(([x,z],n,ring)=>{
    const [xx,zz]=ring[(n+1)%ring.length]
    const near=(x,z,[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1
    return near(x,z,u)&&near(xx,zz,v)||near(x,z,v)&&near(xx,zz,u)
  }))
  const front=edges[0](a,b)
  const seams=[[edges[0](p,q)],[edges[1](p,q),edges[1](r,t)],[edges[2](r,t)]]
  if(front<0||seams.flat().includes(-1))return
  const rings=hosts.map(h=>h.rim[0].map(pt=>local(...pt)))
  const art=museum(world,local,rings)
  for(const [index,h] of hosts.entries()){
    // Retain each surveyed cap and every unrelated edge. The two interfaces
    // are internal to the visit, so neither side gets a second wall.
    const cut=n=>seams[index].includes(n)||index===0&&n===front
    const campusArt={...(index?{id:id+'-wing-'+index,wall(){},blockedAt:art.blockedAt,
      interior(){}}:art),splitContact:cut,
      drawElevation(host,kit){
        if(!cut(kit.i))return false
        if(!index&&kit.i===front)return art.drawElevation(host,kit)
        // Close height differences above the common ceiling only.
        const ring=rings[index],u=ring[kit.i],v=ring[(kit.i+1)%ring.length]
        const [x,z]=world((u[0]+v[0])/2,(u[1]+v[1])/2)
        const lo=host.base+5.5,hi=kit.top
        if(hi>lo&&index!==1)kit.box(x,(lo+hi)/2,z,Math.hypot(v[0]-u[0],v[1]-u[1]),
          hi-lo,.22,angle-Math.atan2(v[1]-u[1],v[0]-u[0]),stone)
        return true
      }}
    Object.assign(h,handmade,{campusArt,shape:'flat',pitched:false,unknown:false,colour:stone,tile:slate})
    if(!index)Object.assign(h,{name,anchor:art.door})
  }
}

function museum(world,local,rings){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],doors=[],rooms=[],features=[],lights=[],seats=[]
  // Walker poses: 37.57663405,126.97577641 east path -> 37.57663002,126.97549309 entry
  // -> 37.57670297,126.97493595 inside Gallery 1. Reverse via same sliding pair.
  const plan={building:id,id:'2F',floorLabel:'2F',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.gogung.go.kr/resources/gogung/images/sub/2f_map_03.png',
    rooms,features,doors,footprints:[],furniture:[],windows:[]}
  const plans=[plan]
  // x right (north), d inward (west), map z=-d. Same axes through both joins.
  // The entrance, information counter and gallery approach share one
  // open lobby. Retain the original location names and slab joints for
  // movement, without drawing their boundaries as walls on M or the HUD.
  const lobby={id:'lobby',x:-9.5,z:-44,w:19,d:44,kind:'hall',name:'Lobby'}
  const gallery={id:'kings',x:-10.5,z:-81,w:28,d:37,kind:'room',name:kings}
  rooms.push(lobby,gallery)
  const zones=[
    {...lobby,id:'entrance',z:-5,d:5,name:'Entrance'},
    {...lobby,id:'information',z:-19,d:14,name:'Information'},
    {...lobby,z:-34,d:15},
    {...lobby,id:'gallery-approach',d:10},
    gallery
  ]
  const locate=(x,z)=>zones.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false){
    const row={x,z:-d,y,w,h,t,color,yaw:0}
    if(color==='glass')panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
  }
  const wall=(x,d,w,t,col=stone,h=2.9)=>add(x,d,h/2,w,h,t,col,true)
  doors.push([0,0,2.16,0],[7,-44,4,0])
  features.push({id:id+'-east',x:0,z:0,kind:'exit',name,outdoors:true,publicEntry:true,to:[]},
    {id:id+'-info',x:-6.8,z:-12,kind:'counter',name:'Information',to:[]})
  // Exterior composition: recessed glass, granite columns, exposed rafters,
  // two bands of dark tiles and a broad split stair to the palace grounds.
  for(const k of signs){
    wall(k*10.35,0,1.8,.6,stone,8.95)
    for(let i=0;i<4;i++){
      const x=k*(1.08+(i+.5)*2.1)
      add(x,0,1.38,2.1,2.76,.055,'glass',true)
      add(x+k*1.025,0,1.38,.075,2.76,.14,trim)
      add(x,0,1.02,2.1,.065,.14,trim)
    }
    for(const x of [3.28,8.98])add(k*x,-1.83,1.93,.68,3.86,.68,stone,true)
    add(k*8.5,-6.2,-.85,.52,2.6,6.4,stone,true)
    for(let n=0;n<=8;n++){
      const y=.61-.32*n
      add(k*8.5,-3-.8*n,y,.55,.95,.53,stone,true)
      add(k*8.5,-3-.8*n,y+.46,.66,.16,.64,'#eee4d7')
    }

  }
  add(0,-.34,2.715,2.18,.11,.12,trim,true)
  add(0,0,5.86,19,6.2,.36,stone,true)
  add(0,-1.32,3.98,22.9,.32,3.6,trim,true)
  for(let n=-28;n<=28;n++){
    add(n*.4,-1.38,3.75,.23,.21,3.66,'#825530')
    add(n*.4,-1.33,4.26+.4*(n/28)**6,.39,.28,3.85,slate)
  }
  add(0,-3.23,3.72,6.4,.93,.17,ink)
  // Honed limestone, dark reception joinery and recessed ceiling strips.
  for(const k of signs){
    wall(k*9.58,22,.22,44)
    for(let n=0;n<22;n++)add(9.46*k,1+n*2,1.4,.022,2.8,.021,'#aa9a86')
  }
  for(let n=0;n<12;n++)add(-9.37,7+n*.87,1.43,.18,2.86,.36,ink)
  add(-8.23,12,.51,1.48,1.02,10,ink,true)
  add(-8.23,12,1.04,1.55,.07,10.12,trim)
  for(let n=0;n<4;n++){
    add(-7.98,8.4+n*2.35,1.28,.15,.4,.66,ink)
    add(-7.89,8.4+n*2.35,1.28,.03,.33,.58,'#546b73')
  }
  for(const [x,d] of [[5.5,14],[-4.6,28],[4.8,28],[-6,49]]){
    seats.push([x,-d])
    add(x,d,.45,2.78,.14,.57,'#855a40',true)
    for(const k of signs)add(x+k*1.08,d,.19,.12,.38,.5,ink,true)
  }
  for(const d of [6,13,22,31,40,50,61,72])for(const k of signs){
    const x=k*4.4
    add(x,d,2.78,.4,.06,1.8,LANTERN)
    lights.push([x,2.69,-d])
  }
  // Doorless permanent gallery threshold and first display circuit.
  wall(-2.75,44,15.5,.28,ink)
  wall(13.25,44,8.5,.28,ink)
  add(7,44,2.71,4,.38,.3,ink,true)
  for(const x of [-10.5,17.5])wall(x,62.5,.31,37,ink)
  wall(3.5,81,28,.32,ink)
  for(const x of [-8.5,15.5])for(const d of [55,63,71]){
    add(x,d,.4,1.32,.8,4.6,trim,true)
    add(x,d,1.42,1.29,1.24,4.57,'glass',true)
    add(x,d,2.08,1.33,.08,4.62,ink)
    for(const k of signs){
      add(x,d+k,1.03,.53,.46,.57,'#a03728')
      add(x,d+k,1.31,.16,.14,.16,brass)
      add(x,d+k,1.23,.54,.05,.58,brass)
    }
  }
  // Interpretive throne and Sun, Moon and Five Peaks screen in a glazed
  // enclosure, based on Seoul city and 50plus views. Placement estimated.
  add(4,65,.16,9,.32,5.3,'#745134',true)
  add(4,67.46,1.52,9,2.4,.16,'#203e65',true)
  for(let i=-2;i<=2;i++)for(let n=-5;n<=5;n++){
    const h=1.8-.19*Math.abs(n)-.12*Math.abs(i)
    add(4+i*1.65+n*.15,67.33,.72+h/2,.154,h,.07,n%2?'#477665':'#518679')
  }
  for(const k of signs){
    add(4+k*3.69,67.3,2.27,.42,.42,.08,k>0?'#fff1ce':'#d55937')
    add(4+k*1.17,65,1.06,.19,.74,1.25,brass)
    add(4+k*4.42,65,1.52,.06,2.4,5.1,'glass',true)
  }
  add(4,65,.77,2.35,.9,1.35,'#ad4823',true)
  add(4,65.57,1.51,2.4,.9,.22,'#9b3618')
  for(const y of [.43,1.2,1.99])add(4,65.61,y,2.48,.055,.29,brass)
  add(4,62.4,1.52,8.9,2.4,.06,'glass',true)
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:-.34,w:1.08,t:.055}))
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z+.34)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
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

  plan.obstacles=obstacles
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs)-.1,maxX:Math.max(...xs)+.1,
    minZ:Math.min(...zs)-.1,maxZ:Math.max(...zs)+.1}
  function inside(x,z,ring){
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  // The same intervals support drawing, climb contacts and walking height.
  const deck=[[0,landing,0]]
  for(let i=0;i<steps;i++)deck.push([landing+i*run,landing+(i+1)*run,-rise*(i+1)/steps])
  const art={id,door,entryId:id+'-east',approach:21,pitch:-.14,wall(){},plans,floorMapBounds,
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'2F',color:'#ffe3bb',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>45||z>18||z< -95)return false
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>contains(p,x,z)))return true
      if(locate(x,z)||z>=0&&Math.abs(x)<8.2)return false
      return rings.some(r=>inside(x,z,r))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>19||z>17||z< -82)return
      update()
      if(locate(x,z))return floor
      if(z<0||Math.abs(x)>8.25)return
      for(const [a,b,y] of deck)if(z>=a&&z<b)return floor+y
      if(z<=end+6)return floor-rise+(terrain(px,pz)-floor+rise)*(z-end)/6
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=-.34||feet<-.48||feet>2.6)return
      return {name,plans,id:'2F',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=ground(...world(0,end))+rise+.04
      origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
      function slab(x,z,w,d,lo,hi){
        const [u,v]=world(x,z),y=offset.y+floor
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,angle,y+lo,y+hi,'wall'))
      }
      for(const [a,b,h] of deck)slab(0,(a+b)/2,16.5,b-a,-rise-.32,h)
      for(const r of zones){
        const x=r.x+r.w/2,z=r.z+r.d/2
        slab(x,z,r.w,r.d,-.28,0)
        slab(x,z,r.w,r.d,2.85,2.98)
      }
    },
    drawElevation(b,{box,quad,T,parent,signs:labels}){
      const base=floor??b.base+rise
      b.doors.push({...door,y:base})
      const draw=(x,z,y,w,h,d,col)=>{
        const [a,r]=world(x,z)
        box(a,base+y,r,w,h,d,angle,col)
      }
      for(const p of pieces)draw(p.x,p.z,p.y,p.w,p.h,p.t,p.color)
      for(const r of zones){
        const x=r.x+r.w/2,z=r.z+r.d/2
        draw(x,z,-.14,r.w,.28,r.d,r.kind==='room'?'#725443':'#ddcebb')
        draw(x,z,2.915,r.w,.13,r.d,r.kind==='room'?ink:stone)
        for(let j=1;j<r.d;j+=r.kind==='room' ? .48 : 1.2)
          draw(x,r.z+j,.002,r.w,.004,.013,r.kind==='room'?'#503c32':'#b9aa97')
      }
      for(const [a,b,h] of deck)draw(0,(a+b)/2,(h-rise-.32)/2,16.5,h+rise+.32,b-a,stone)
      if(terrain){
        const pt=(u,v)=>{
          const [x,z]=world(u,end+v)
          return [x,base-rise+(terrain(x,z)-base+rise)*v/6+.008,z]
        }
        for(let j=0;j<12;j++)for(let k=-5;k<5;k++){
          const x=k*1.65,z=j*.5
          quad(pt(x,z),pt(x,z+.5),pt(x+1.65,z+.5),pt(x+1.65,z),'#bfb7aa')
        }
      }
      for(const [text,x,z,y,w] of [[name,0,3.34,3.72,6.3],[kings,1,-43.82,1.77,6.7]]){
        const [a,b]=world(x,z)
        labels.push({name:text,engraved:true,theme:{tint:ink},plaque:base+y,letterHeight:.18,
          projection:.02,front:{a,c:b,nx:s,nz:c,l:w}})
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
      for(const n of [2,7,13]){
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
