// map-ref: mmca-seoul-exhibition-1f
// Reviewed 2026-12-28. MPART 1F plan (2015, north LEFT), lobby 1,
// cafeteria 4. Courtyard vestibule at ~30% of the garden frontage.
// https://images.divisare.com/images/c_limit%2Cf_auto%2Ch_2000%2Cq_auto%2Cw_3000/v1448624534/dyuadjyo56mnvtfdnbat/mpart-architects-mmca-the-museum-of-modern-and-contemporary-art-seoul.jpg
// https://www.mmca.go.kr/eng/visitingInfo/seoulInfo.do
// https://www.mmca.go.kr/upload/exhibition/2021/10/202110250253520511335.pdf#page=2
// https://cdn.imweb.me/upload/S2017110159f9b3c2505b1/5a8a57c12a336.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13971/6344.pbf
// Layer group 22649390. Tickets 120018873021 and WC 120018873001.
// Lobby glazing, benches, screens & desk (capture dates uncertain):
// https://assets.st-note.com/img/1743222582-SFKHCbMWXdrLc72O1w5aYJtG.jpg?width=1200
// https://architecture-tour.com/image/world-korea-national-museum-of-modern-and-contemporary-art-seoul_image57.jpg
// https://mir-s3-cdn-cf.behance.net/project_modules/fs/9aee2545782251.583d21417492d.png
// High confidence in footprint and relationships. Height, door mechanism,
// bench spacing, desk profile and paving estimated. Cafe approach only.
// No WC interior, west link, Seoul Box, escalator or gallery access here.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='mmca-seoul-exhibition',name='MMCA Seoul · Exhibition Hall'
const angle=Math.atan2(8.05,-41.65),c=Math.cos(angle),s=Math.sin(angle)
const plaster='#f1efe8',trim='#35383c',oak='#b67c49',glass='glass',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==13971||j!==6344)return
  const [cx,cz]=frame.position(37.5786,126.98)
  const ox=cx+17.21-12.7*c,oz=cz-39.34+12.7*s
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring||![[17.21,-39.34],[58.86,-31.29],[60.75,-40.29],[92.47,-34.13],
      [86.31,-1],[14.37,-23.25]].every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1)))continue
    const art=museum(world,local,ring)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:10,levels:1,
      shape:'flat',pitched:false,unknown:false,colour:'#d9d4ca',tile:'#aaa79d'})
    const fits=data.treeFits,old=data.mask?.paving
    if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
    if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
    return
  }
}

function museum(world,local,ring){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const seats=[],pieces=[],blocks=[],panes=[],doors=[],rooms=[],features=[],lights=[]
  const plan={building:id,id:'G',floorLabel:'1F',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.mmca.go.kr/assetGwanEng/images/contents/seoul/1f_img_pc.png',
    rooms,features,doors,footprints:[],furniture:[],windows:[]}
  const plans=[plan]
  // Coordinates below are x right, d inward. Map and renderer both use z=-d.
  function room(key,x,a,w,b,label,kind='hall'){
    rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,kind,name:label})
  }
  room('lobby',-8.6,0,41.6,13.2,'Exhibition lobby')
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
  marker('ticket',-16.75,9.1,'service','Tickets')
  gap(0,0,2.16)
  const rim=ring.map(([x,z])=>local(x,z))
  const front=i=>{
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    return Math.abs(z)<.65&&Math.abs(v)<.65&&Math.min(x,u)>-30.5&&Math.max(x,u)<13.4
  }
  add(-8.6,6.6,-.7,41.6,1.4,13.2,'#55575a')
  for(let x=-29;x<12;x++)add(x,6.6,.003,.012,.006,13.2,trim)
  for(let d=1;d<13;d++)add(-8.6,d,.003,41.6,.006,.012,trim)
  add(-8.6,6.6,9.26,41.6,.24,13.2,plaster)
  wall(-8.6,13.2,41.8,.23,9.3)
  for(const x of [-29.4,12.2])wall(x,6.6,.21,13.2,9.3)
  // The garden side drops to a lower soffit over the row of benches.
  add(-8.51,0,6.63,42.44,6.74,.32,plaster,true)
  add(-8.6,1.33,3.4,41.6,.28,2.7,plaster,true)
  add(-8.6,2.65,6.25,41.6,5.86,.15,plaster,true)
  for(const [a,b,n] of [[-29.4,-1.08,14],[1.08,12.2,6]]){
    const w=(b-a)/n
    for(let k=0;k<n;k++){
      const x=a+(k+.5)*w
      add(x,0,1.64,w,3.28,.05,glass,true)
      add(x,0,1.14,w,.027,.063,'#d9e0dd')
      add(x-w/2,0,1.64,.058,3.28,.1,trim)
      plan.windows.push([x,0,w,0])
    }
    add(b,0,1.64,.06,3.28,.1,trim)
    add((a+b)/2,0,.066,b-a,.13,.11,trim)
  }
  for(const [x,w] of [[-29.56,.32],[12.45,.5]])wall(x,0,w,.25,3.3)
  add(0,.34,2.96,4.8,.6,.21,trim,true)
  add(0,-1,3.26,5.1,.16,2.42,'#717578',true)
  for(const k of signs){
    add(k*2.45,-1,1.6,.07,3.2,2.1,glass,true)
    add(k*2.45,-2,1.6,.09,3.2,.09,trim)
  }
  // Open lobby, walnut slab seats and recessed black ticket desk.
  for(const x of [-26,-22.4,-18.8,-15.2,-11.6,-8,-4.4,4.4,8,10.8]){
    seats.push(x)
    add(x,1.09,.407,1.96,.105,.58,oak)
    for(const k of signs)add(x+.88*k,1.09,.18,.13,.36,.56,oak)
    blocks.push({x,z:-1.09,y:.23,w:1.96,h:.46,t:.58,yaw:0})
  }
  add(-16.75,10.22,.53,7.2,1.06,1.45,trim,true)
  add(-16.75,10.22,1.09,7.33,.07,1.53,'#66676a')
  add(-16.75,13,1.83,8.1,3.66,.2,'#404145')
  for(let k=-1;k<=1;k++){
    const x=-16.75+k*2.45
    add(x,10.45,1.26,.07,.28,.09,trim)
    add(x,10.45,1.49,.57,.33,.065,'#191d20')
    add(x,12.84,2.77,2.37,1.07,.15,trim)
    add(x,12.75,2.77,2.28,.98,.046,LANTERN)
    for(let j=0;j<4;j++)add(x-.19,12.71,2.97-j*.14,1.45-j*.15,.045,.028,trim)
  }
  for(const x of [-26,-20,-14,-8,-2,4,10])for(const d of [3.8,11.6]){
    lights.push([x,9.04,-d])
    add(x,d,9.1,.28,.09,.28,trim)
    add(x,d,9.04,.22,.035,.22,LANTERN)
  }
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:-.34,w:1.08,t:.055}))
  function update(){
    const p=G.player?.pos
    if(!p||!origin||floor==null)return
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
  const art={id,door,entryId:id+'-garden',approach:14,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:front,
    roof(){return false},
    tickEntry:update,
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      return x>=-29.4-r&&x<=12.2+r&&z>=-13.2-r&&z<=r||
        Math.abs(x)<4.5+r&&z>=0&&z<16+r||
        x>=-29-r&&x<=0&&z>=5-r&&z<=9+r
    },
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
      return inside&&z<-.02
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>31||z>7||z< -37)return
      update()
      if(locate(x,-z))return floor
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
      floor=ground(dx,dz)+.07
      for(const x of [-29,-20,-10,0,12])for(const z of [0,-7,-13])
        floor=Math.max(floor,ground(...world(x,z))+.045)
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
    },
    drawElevation(b,{i,box,quad,T,parent,signs:labels}){
      if(!front(i))return false
      if(Math.min(rim[i][0],rim[(i+1)%rim.length][0])>0||
         Math.max(rim[i][0],rim[(i+1)%rim.length][0])<=0)return true
      b.doors.push({...door,y:floor??b.base})
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(terrain){
        // Court stays outdoors. The turf beside the flagstone bands stays intact.
        const pt=(u,v)=>{
          const [x,z]=world(u,v)
          const h=Math.abs(u)<=4.5&&v<7?base+(terrain(x,z)-base)*v/7:terrain(x,z)
          return [x,h+.019,z]
        }
        function band(x,z,w,d,n,m){
          for(let j=0;j<n;j++)for(let k=0;k<m;k++){
            const a=x+j*w/n,b=z+k*d/m,l=a+w/n,r=b+d/m
            quad(pt(a,b),pt(a,r),pt(l,r),pt(l,b),
              ['#bcbab2','#c8c6be','#c1c1b9'][(j+2*k)%3])
          }
        }
        band(-4.5,0,9,16,8,32)
        band(-29,5,24.5,4,22,8)
      }
      if(origin)for(const x of seats){
        const [a,b]=world(x,-1.09)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI).scale(new T.Vector3(1,.885,1)).setPosition(a,base,b),origin)
      }
      for(const [title,u,z,h,w] of [['MMCA SEOUL',0,.18,4.36,5.8],['Tickets',-16.75,-9.47,.72,3]]){
        const [a,b]=world(u,z)
        labels.push({name:title,engraved:true,theme:{tint:z>0?trim:plaster},plaque:base+h,
          letterHeight:.24,projection:.02,front:{a,c:b,nx:s,nz:c,l:w}})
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
      for(const n of [3,10]){
        const [x,y,z]=lights[n]
        const light=new T.PointLight(0xffe2b9,34,13,2)
        light.position.set(x,y-.16,z)
        root.add(light)
      }
      lightsMesh.addEventListener('dispose',()=>{geo.dispose();material.dispose();rail.dispose()})
      return true
    }}
  return art
}
