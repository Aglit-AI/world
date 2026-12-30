// map-ref: q964035-chm-first
// Computer History Museum, 1401 N Shoreline Blvd. Evidence checked 2026-12-28.
// © OpenStreetMap contributors ODbL https://www.openstreetmap.org/way/31012132 v27
// https://www.openstreetmap.org/node/8770522608 main. OpenFreeMap 20261220
// 14/2636/6353 feature 310121322. Project the node onto the simplified edge.
// https://computerhistory.org/wp-content/uploads/2019/08/CHM_1st_Floor_August2019.pdf
// p1 exterior concourse, lobby and exhibit boundary. Rotated relative to
// https://computerhistory.org/wp-content/uploads/2024/07/chm_visitor_map_only_pdf-3.pdf
// p1 confirms store-side REvolution entry right of reception on this level.
// https://computerhistory.org/directions-to-the-computer-history-museum/
// https://www.zola.com/wedding-vendors/wedding-venues/the-computer-history-museum
// https://luma.com/wwdc26-chm (event view, low confidence for permanent finishes)
// Photo descriptions: glazed white front, brick piers, dark exhibit approach.
// Fitted first-floor excerpt only. Dimensions, automatic slide travel, ceiling,
// benches, counter and finishes estimated. No measured survey or Street View.
// CHM230. 2019 first-floor plan and 2024 guide above both show two
// open passages to the Orientation Theater on the lobby side of the gallery.
// https://computerhistory.org/press-releases/revolution-opening/
// Approximately 50 places at opening. Fitted row and screen positions,
// not surveyed seating or film playback. Exhibition admission applies.
// No claimed tour of the other galleries, store,
// demo rooms, stair/lift, upper floor or link to the separate courtyard.
import {G,C} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {addBench} from '../../benches.js'
import {t} from '../../../../i18n.js'

const id='Q964035',name='Computer History Museum',entryId='chm-main'
const chalk='#f0eee7',brick='#9f5542',steel='#334451',oak='#bc8555',red='#b62d34'
const half=1.55,track=-.24,head=3.1,height=4.8
export function apply(data,frame,key,i,j){
  if(i!==2636||j!==6353)return
  const [px,pz]=frame.position(37.4145538,-122.0774308)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.protected||b.detailTier===1||b.model||b.profile||
       b.part||b.lift||b.residence||b.tiered||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(![[41,-25],[48,79],[-27,24],[22,94]].every(([a,c])=>
      ring.some(([x,z])=>Math.hypot(x-px-a,z-pz-c)<2.2)))continue
    const near=([x,z],a,d)=>Math.hypot(x-px-a,z-pz-d)<1.5
    const edge=ring.findIndex((p,k)=>{
      const q=ring[(k+1)%ring.length]
      return near(p,-8.3,3.7)&&near(q,3.1,-1.5)||near(q,-8.3,3.7)&&near(p,3.1,-1.5)
    })
    if(edge<0)continue
    let [a,bp]=[ring[edge],ring[(edge+1)%ring.length]]
    if(a[0]<bp[0])[a,bp]=[bp,a]
    const angle=Math.atan2(a[1]-bp[1],bp[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
    const left=(a[0]-px)*c-(a[1]-pz)*s,right=(bp[0]-px)*c-(bp[1]-pz)*s
    if(left> -2.6||right<7.8)continue
    const ox=a[0]-left*c,oz=a[1]+left*s
    const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    const art=museum(world,local,angle,edge,left,right,ring)
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(X,Z)=>{
        const [x,z]=local(X,Z)
        return (Math.abs(x)<=2.12&&z>=0&&z<=11)||!!prior?.(X,Z)
      }
    }
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.1,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:chalk,tile:'#7b8487'})
    return
  }
}

function museum(world,local,angle,edge,left,right,ring){
  const [ox,oz]=world(0,0)
  const [sx,sz]=world(0,track)
  const door={id:entryId,x:sx,z:sz,length:2*half,normal:angle,primary:true,thresholdDepth:2.5-track}
  const rooms=[
    {id:'lobby',name:'Main Lobby',x:-3,z:-16,w:20,d:16+track,kind:'hall'},
    {id:'approach',name:'REvolution entrance',x:17,z:-26,w:6,d:21,kind:'room'},
    {id:'orientation',name:'Orientation Theater',x:6,z:-26,w:11,d:9.76,kind:'room'}
  ]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<r.z+r.d)
  const exit={id:entryId,name:t('floor.exit','Exit'),kind:'exit',publicEntry:true,outdoors:true,x:0,z:track,to:[]}
  const plan={building:id,id:'1',floorLabel:'1',revision:7,estimated:true,partial:true,
    trainingEligible:false,rooms,features:[exit],doorIds:[entryId,'chm-gallery','chm-theater-in','chm-theater-out'],doors:[[0,track,half*2,0],[17,-10,0,6],[17,-17.6,0,2.4],[17,-24.6,0,2.4]],
    source:'https://computerhistory.org/wp-content/uploads/2024/07/chm_visitor_map_only_pdf-3.pdf',
    links:[],glazingLines:[[left,0,-half,0],[half,0,right,0]],furniture:[],footprints:[],y:0}
  const plans=[plan],pieces=[],solids=[],obstacles=[],glass=[],seats=[10,14]
  const lights=[[0,-4],[7,-10],[14,-10],[20,-15],[20,-22],[7.2,-21],[15.8,-21]]
  // The plans establish the two openings, not individual seat positions.
  // Four rows of twelve leave 1.16 m clear including the 80 mm backs.
  const banks=seats.map(x=>({x,z:-3,w:2.78,yaw:0}))
  const width=.54,pitch=1.98
  for(let row=0;row<4;row++)for(const centre of [9.2,13.8])
    for(let i=0;i<6;i++)banks.push({x:centre+(i-2.5)*width,z:-18.05-row*pitch,w:width,yaw:Math.PI})
  function add(x,z,w,d,y,h,color){pieces.push([x,z,w,d,y,h,color])}
  function block(x,z,w,d,y,h,color,kind='wall'){
    add(x,z,w,d,y,h,color)
    solids.push([x,z,w,d,y,h,kind])
    if(y+h<=.13||y>=1.85)return
    obstacles.push([x,y,z,w,h,d])
    if(kind==='thing')plan.furniture.push([x,z,w,d])
    if(kind==='wall'&&z<0){
      const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2
      plan.footprints.push({kind:'partition',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  // The exterior is supported to the sill, independently of map activation.
  for(const r of rooms){
    const depth=r.id==='lobby'?16:r.d,x=r.x+r.w/2,z=r.z+depth/2
    block(x,z,r.w,depth,-.26,.26,r.id==='lobby'?'#cec9bf':'#575964','smooth')
    block(x,z,r.w,depth,height,.24,chalk,'roof')
    // One flush finish across all thresholds, no raised strips on carpet.
    for(let k=1;k<r.w;k+=2)add(r.x+k,z,.018,depth,height-.015,.015,'#999d9d')
  }
  // Pocket behind the fixed west sidelight for the last 220 mm of travel.
  block(-3.12,-8.19,.24,15.62,0,height,chalk)
  block(-3.38,-.19,.28,.38,0,height,chalk)
  block(6.88,-16.12,20.24,.24,0,height,chalk)
  block((right+17)/2,0,17-right,.22,0,height,chalk)
  block(17,-3.5,.24,7,0,height,chalk)
  // Entry and return cut through this one shared wall. Both remain
  // open to the exhibit aisle. No route through the lobby rear wall.
  for(const [a,b] of [[-26,-25.8],[-23.4,-18.8],[-16.4,-13]])
    block(17,(a+b)/2,.24,b-a,0,height,steel)
  for(const z of [-17.6,-24.6]){
    block(17,z,.24,2.4,3,height-3,steel)
    add(17.14,z,.04,2.4,3,.09,LANTERN)
  }
  block(5.88,-21.12,.24,9.76,0,height,steel)
  // Screen, surround, low kick and acoustic side battens.
  block(11.5,-25.87,8.6,.26,0,4.26,'#1f2730')
  add(11.5,-25.72,8.15,.04,.79,3.21,'#c6d2d4')
  add(11.5,-25.72,8.15,.04,.52,.08,red)
  for(let k=0;k<19;k++){
    const z=-25.5+k*.47
    add(6.025,z,.05,.19,.24,4.33,k%3?oak:'#835037')
  }
  solids.push([6.025,-21.27,.05,8.65,.24,4.33,'smooth'])
  obstacles.push([6.025,.24,-21.27,.05,4.33,8.65])
  block(17,-10,.24,6,3.3,height-3.3,red)
  // Keep the shared opening at d=7..13 clear on both faces.
  add(16.86,-10,.04,5.7,3.36,.065,LANTERN)
  block(20,-4.88,6,.24,0,height,steel)
  block(23.12,-15.5,.24,21,0,height,steel)
  block(14.5,-26.12,17.48,.24,0,height,steel)
  // Gallery-side light fins and the admission boundary. No false inner door.
  for(let i=0;i<11;i++){
    add(17.15,-19.1-i*.39,.06,.16,0,3.7,i%3?red:oak)
    add(17.6+i*.48,-25.96,.29,.08,.65,2.4+.42*Math.cos(i),i%2?oak:red)
  }
  // Match the shallow fins and the end stop without blocking either turn.
  for(const [x,z,w,d] of [[17.15,-21.05,.06,4.06],[20,-25.96,5.09,.08]]){
    solids.push([x,z,w,d,0,3.7,'smooth'])
    obstacles.push([x,0,z,w,3.7,d])
  }
  // Reception island leaves the entry axis and cross aisle open.
  add(4.1,-5,4.2,1.3,0,1.04,oak)
  solids.push([4.1,-5,4.26,1.36,0,1.1,'thing'])
  obstacles.push([4.1,0,-5,4.26,1.1,1.36])
  plan.furniture.push([4.1,-5,4.26,1.36])
  add(4.1,-5,4.26,1.36,1.04,.06,chalk)
  for(const x of [3,5.2]){
    add(x,-5,.08,.12,1.1,.27,steel)
    add(x,-5,.6,.08,1.26,.36,steel)
    add(x,-4.955,.53,.01,1.31,.25,'#8bb7c8')
  }
  for(const {x,z,yaw,w} of banks){
    if(yaw){
      // Keep the sit centre 420 mm forward of the back. Both supports
      // reach the seat pan. The back meets the pan at its rear edge.
      for(const s of [-1,1])add(x+s*.18,z+.05,.055,.56,0,.38,steel)
      add(x,z+.05,w,.74,.38,.08,steel)
      add(x,z+.05,w-.012,.74,.46,.06,red)
      add(x,z+.46,w-.008,.08,.38,.68,'#663340')
      solids.push([x,z+.05,w,.74,0,.52,'thing'])
      solids.push([x,z+.46,w-.008,.08,.38,.68,'smooth'])
      obstacles.push([x,0,z+.05,w,.52,.74],[x,.38,z+.46,w-.008,.68,.08])
      plan.furniture.push([x,z+.09,w,.82])
    }else{
      for(const k of [-1,1])add(x+k*1.06,z,.1,.54,0,.38,steel)
      add(x,z,w,.72,.38,.08,oak)
      for(let k=-2;k<=2;k++)add(x+k*.556,z,.544,.72,.46,.06,'#d5a474')
      solids.push([x,z,w,.72,0,.52,'thing'])
      obstacles.push([x,0,z,w,.52,.72])
      plan.furniture.push([x,z,w,.72])
    }
  }
  for(const [x,z] of lights){
    add(x,z,2,.54,height-.1,.1,steel)
    add(x,z,1.88,.43,height-.12,.02,LANTERN)
  }
  for(const [lo,hi] of [[left,-half],[half,right]]){
    const w=hi-lo,x=(lo+hi)/2
    glass.push([x,0,w,head-.12,.12])
    add(x,0,w,.19,-1,1.12,steel)
    const count=Math.ceil(w/1.7)
    for(let n=0;n<=count;n++)
      add(lo+.055+(w-.11)*n/count,0,.11,.18,0,head,steel)
    obstacles.push([x,0,0,w,head,.36])
  }
  for(const x of [-2.4,6.9]){
    block(x,1.85,.48,.48,-1,4.65,brick)
    for(let j=1;j<24;j++)add(x,1.85,.49,.49,j*.15,.013,'#dfb598')
  }
  add(2.25,1.1,10.6,2.65,3.65,.28,chalk)
  add(2.25,2.44,10.6,.05,3.68,.11,red)
  add(0,track,7,.16,head,.16,steel)
  const leaves=[-1,1].map(s=>({s,x:s*half/2,rect:[s*half/2,0,track,half,head,.08]}))
  for(const leaf of leaves)obstacles.push(leaf.rect)
  let floor,ground,origin,slide=0,last=performance.now()
  let paving
  function apron(x,z){
    const u=Math.max(0,Math.min(4,x/1.06+2)),v=Math.max(0,Math.min(11,z))
    const i=Math.min(3,Math.floor(u)),j=Math.min(10,Math.floor(v))
    const a=u-i,b=v-j,r=paving[j],q=paving[j+1]
    return r[i]*(1-Math.max(a,b))+q[i+1]*Math.min(a,b)+
      (a>b?r[i+1]*(a-b):q[i]*(b-a))
  }
  function move(leaf){
    leaf.rect[0]=leaf.x=leaf.s*(half/2+slide*(half+.12))
    if(leaf.mesh)leaf.mesh.position.x=leaf.x
    if(leaf.hit){
      const [x,z]=world(leaf.x,track)
      leaf.hit.x=x+origin.x
      leaf.hit.z=z+origin.z
    }
  }
  const perimeter=ring.map(([x,z])=>local(x,z))
  function blockedAt(X,Z){
    const [x,z]=local(X,Z)
    if(!Number.isFinite(x+z))return false
    if(obstacles.some(([a,y,b,w,h,d])=>y<1.85&&y+h>.13&&
      Math.abs(a-x)<=w/2&&Math.abs(b-z)<=d/2))return true
    if(locate(x,z)||Math.abs(x)<half&&z>=track-1e-7&&z<=1e-7)return false
    let inside=false
    for(let i=0,j=perimeter.length-1;i<perimeter.length;j=i++){
      const [a,b]=perimeter[i],[u,v]=perimeter[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
    }
    return inside
  }
  return {id,plans,blockedAt,door,entryId,approach:10,pitch:-.1,
    components:lights.map((p,n)=>({id:'chm-lamp-'+n,lightSource:true,glass:false,
      light:{kind:'lamp',position:[p[0],height-.2,p[1]],floorId:'1',color:'#ffe7c4',control:'always',groupId:id}})),
    roof(){return false}, // district triangulates the unchanged outer ring
    wall(b,{x,z,u,v,l,base,wall,box}){
      if(l<1)return
      const a=-Math.atan2(v-z,u-x)
      for(const h of [1,6.5])if(base+h+2.4<wall)
        box((x+u)/2,base+h+1.2,(z+v)/2,l-.35,2.4,.12,a,'#526d79')
    },
    splitContact(i,put){
      if(i!==edge)return false
      put(...world(left,0),...world(-half,0))
      put(...world(half,0),...world(right,0))
      return true
    },
    tickEntry(X,Z){
      if(!origin)return
      const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000)
      last=now
      const target=Math.abs(x)<3.9&&Math.abs(z-track)<4.6?1:0
      if(slide===target)return
      const next=slide+Math.sign(target-slide)*Math.min(Math.abs(target-slide),dt*3.6)
      const radius=G.player?.shape?.r||C.HERO_RADIUS
      for(const leaf of leaves){
        const end=leaf.s*(half/2+next*(half+.12))
        const gap=Math.max(0,Math.min(end,leaf.x)-half/2-x,x-Math.max(end,leaf.x)-half/2)
        // Permit tangential or separating motion at contact. A resting
        // player on the flat face must not jam both leaves on opening.
        const nowGap=Math.max(0,Math.abs(x-leaf.x)-half/2)
        if(gap<nowGap&&Math.hypot(gap,Math.max(0,Math.abs(z-track)-.04))<radius+.002)return
      }
      slide=next
      leaves.forEach(move)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(locate(x,z)||Math.abs(x)<half&&z>=track-1e-7&&z<=1e-7)return floor
      if(Math.abs(x)<=2.12&&z>=0&&z<=11)return apron(x,z)
    },
    mapAt(X,Z,y){
      if(floor==null||Math.abs(y+ground(door.x,door.z)-floor)>.75)return
      const [x,z]=local(X,Z),room=locate(x,z)
      if(room)return {name,plans,id:'1',room:room.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,kit){
      ground=kit.ground
      origin=kit.offset
      const {store,solid}=kit
      floor=b.base
      for(const r of rooms)for(let u=0;u<=6;u++)for(let v=0;v<=6;v++)
        floor=Math.max(floor,ground(...world(r.x+r.w*u/6,r.z+r.d*v/6)))
      floor+=.09
      paving=Array.from({length:12},(_,j)=>Array.from({length:5},(_,i)=>
        floor+(ground(...world((i-2)*1.06,j))+.025-floor)*j/11))
      const axes=[ox,oz,Math.cos(angle),Math.sin(angle)]
      bindVisitSlab(ground,kit.parent,axes,[[-3,17,0,16],[17,23,5,26]])
      bindVisitSlab(ground,kit.parent,axes,[[6,17,16.24,26],[-2.12,2.12,-11,0]])
      if(!store||!origin)return
      const restore=()=>{
        const p=G.player?.pos
        if(!p)return
        const [x,z]=local(p.x-origin.x,p.z-origin.z)
        if(Math.abs(x)<=half+.12-(G.player.shape?.r||C.HERO_RADIUS)&&Math.abs(z-track)<.55){
          slide=1
          leaves.forEach(move)
        }
      }
      restore()
      kit.parent.addEventListener('added',restore)
      const y=origin.y+floor
      const [mx,mz]=world(0,5.5),ys=paving.flat()
      store.add(solid(origin.x+mx,origin.z+mz,2.12,5.5,angle,
        origin.y+Math.min(...ys)-.22,origin.y+Math.max(...ys),'roof',{
          noGrip:true,sampleTop:(X,Z)=>origin.y+apron(...local(X-origin.x,Z-origin.z))
        }))
      for(const [x,z,w,d,h,t,kind] of solids){
        const [X,Z]=world(x,z)
        store.add(solid(origin.x+X,origin.z+Z,w/2,d/2,angle,y+h,y+h+t,kind,{noGrip:true}))
      }
      store.add(solid(origin.x+ox,origin.z+oz,half,.18,angle,y+head,origin.y+b.eave,'wall'))
      for(const leaf of leaves){
        const [X,Z]=world(leaf.x,track)
        leaf.hit=store.add(solid(origin.x+X,origin.z+Z,half/2,.04,angle,y,y+head,
          'smooth',{sweepRadius:3.6,noGrip:true}))
      }
    },
    drawElevation(b,{i,parent,T,top,box,quad}){
      if(i!==edge)return false
      const y=floor??b.base+.09
      b.doors.push({...door,y})
      function put(x,z,w,d,h,t,color){
        const [X,Z]=world(x,z)
        box(X,y+h+t/2,Z,w,t,d,angle,color)
      }
      pieces.forEach(p=>put(...p))
      put((left+right)/2,0,right-left,.28,head,top-y-head,chalk)
      put((left+right)/2,0,right-left-.35,.32,6.5,2.4,'#526d79')
      if(ground){
        const pt=(x,z)=>{const [X,Z]=world(x,z);return [X,apron(x,z),Z]}
        for(let n=0;n<11;n++)for(let k=-2;k<2;k++){
          const x=k*1.06,u=x+1.06
          quad(pt(x,n),pt(x,n+1),pt(u,n+1),pt(u,n),(n+k)%2?'#c4bcb1':'#cbc3b8')
        }
      }
      const root=new T.Group()
      root.position.set(ox,y,oz)
      root.rotation.y=angle
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:'#87aeb7',opacity:.29,roughness:.22,
        transparent:true,depthWrite:false,side:T.DoubleSide})
      const rail=new T.MeshStandardMaterial({color:steel})
      function part(g,x,h,w,t,d,m){
        const mesh=new T.Mesh(cube,m)
        mesh.scale.set(w,t,d)
        mesh.position.set(x,h,0)
        g.add(mesh)
      }
      for(const [x,,w,h,lo] of glass)part(root,x,lo+h/2,w,h,.028,pane)
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g)
        g.position.set(leaf.x,0,track)
        part(g,0,head/2,half-.09,head-.12,.028,pane)
        for(const k of [-1,1]){
          part(g,k*(half/2-.0225),head/2,.045,head,.08,rail)
          part(g,0,head/2+k*(head/2-.03),half-.09,.06,.08,rail)
        }
      }
      for(const [x,z] of lights){
        const light=new T.PointLight(0xffe7c4,18,9,2)
        light.position.set(x,height-.2,z)
        root.add(light)
      }
      if(origin)for(const {x,z,yaw,w} of banks){
        const [X,Z]=world(x,z)
        // Each strip is inside one clear aisle. No wall, other bank or
        // next-row prompt can be reached through a seat back.
        const area={get inside(){
          const seated=G.player?.seat
          if(seated?.bench){
            // nearbyBench must be able to rebind the occupied spot when
            // the old owner retires. No wider standing prompt.
            const [sx,sz]=local(seated.x-origin.x,seated.z-origin.z)
            return Math.abs(seated.y-origin.y-y)<.2&&Math.abs(sz-z)<.05&&Math.abs(sx-x)<w/2
          }
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-y)>.22)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          if(locate(u,v)?.id!==(yaw?'orientation':'lobby'))return false
          const front=yaw?z-v:v-z
          return u>=x-w/2&&u<x+w/2&&front>=(yaw ? .72 : .76)-.001&&front<=1.07
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle+yaw)
          .scale(new T.Vector3(w/2.78,1,1)).setPosition(X,y,Z),origin,area)
      }
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        pane.dispose();rail.dispose()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
      })
      return true
    }
  }
}
