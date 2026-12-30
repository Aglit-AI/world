// map-ref: q1668196-castellani-ground · 2026-12-28
// Museo Galileo, Piazza dei Giudici 1. OSM contributors, OpenFreeMap
// 20261220 z14/8704/5972. Match the entire palace perimeter, not the POI.
// https://www.museogalileo.it/images/pdf/miniguide/depliant_eng.pdf#page=2
// Official first/second floor plans and oblique: leave the central core alone.
// https://www2.museogalileo.it/en/about-us/793-the-museum-building.html
// https://www.museogalileo.it/en/visit/information-services.html
// https://www2.museogalileo.it/en/news-archive/167-news-archive-2023/2501-the-museum-s-ground-floor-has-been-renovated.html
// 3 July 2023 reopening: reception, multimedia, then instruments on the
// return route. Room uses confirmed. No dimensioned ground sheet located.
// Ground layout, thresholds, swing, finishes, displays and lighting estimated.
// No connection claimed to the other galleries, timepiece rooms, basement,
// office wing or assisted Lungarno entrance. No simulated lift stops.
// https://www.reisroutes.be/userfiles/fotos/galileo-museum-bezoeken-in-firenze_27163_xl.jpg
// https://images.trvl-media.com/place/6075454/84b523a7-2cb3-474e-9623-a32aed4839c1.jpg
// https://uplifd.com/wp-content/uploads/2023/04/Galileo-Museum-entrance-housed-in-Palazzo-Castellani-768x576.jpg
// https://www2.museogalileo.it/images/visita/110964_foglia.jpg
// https://www2.museogalileo.it/images/novita/2023/Inaugurazione_news.jpg
// https://catalogue.museogalileo.it/object/ModelInclinedPlane.html
import {handmade} from '../handmade.js'
import {bindReadingSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q1668196',name='Museo Galileo',sides=[-1,1]
const wallTint='#ac8964',stone='#d0b08a',lime='#f3e2c5',oak='#74432c',bronze='#44372f'
const brass='#d4a449',tile='#ae654b',blue='#233848'
const survey=[[-16.72,-26.74],[-14.56,-29.32],[-6.37,-24.15],[-7.66,-21.99],
  [9.16,-13.37],[-5.51,14.23],[-31.38,.86]]

export function apply(data,frame,key,i,j){
  if(i!==8704||j!==5972)return
  const [cx,cz]=frame.position(43.767681,11.256023)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const rim=b.rim?.[0]
    if(rim?.length!==survey.length)continue
    const start=rim.findIndex(([x,z])=>Math.hypot(x-cx-survey[0][0],z-cz-survey[0][1])<.75)
    if(start<0||!survey.every(([x,z],n)=>{
      const [u,v]=rim[(start+n)%rim.length]
      return Math.hypot(u-cx-x,v-cz-z)<.75
    }))continue
    matches.push({b,edge:(start+4)%rim.length})
  }
  if(matches.length!==1)return
  const [{b,edge}]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
  const outer=b.rim[0],[x,z]=outer[edge],[u,v]=outer[(edge+1)%outer.length]
  const length=Math.hypot(x-u,z-v),c=(x-u)/length,s=(v-z)/length,ox=(x+u)/2,oz=(z+v)/2
  const world=(a,d)=>[ox+c*a+s*d,oz-s*a+c*d]
  const local=(a,d)=>[(a-ox)*c-(d-oz)*s,(a-ox)*s+(d-oz)*c]
  const rings=b.rim.map(r=>r.map(p=>local(...p)))
  const study=palace(world,local,rings,edge,length,Math.atan2(s,c))
  Object.assign(b,handmade,{name,anchor:study.door,campusArt:study,shape:'flat',pitched:false,
    unknown:false,colour:wallTint,tile:'#935942'})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>study.paved(...local(x,z))||!!prior?.(x,z)
  }
}

function inside(r,x,z){
  let result=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))result=!result
  }
  return result
}

function palace(world,local,rings,edge,length,yaw){
  const [ox,oz]=world(0,0),half=length/2,bay=length/5
  const track=-1.38,[tx,tz]=world(0,track)
  const door={x:tx,z:tz,normal:yaw,length:2.16,primary:true}
  const rooms=[],features=[],doors=[],footprints=[],obstacles=[],pieces=[],glass=[],hits=[],lights=[]
  const plan={building:id,revision:1,id:'G',floorLabel:'Piano terra',y:0,partial:true,estimated:true,
    rooms,features,doors,footprints,obstacles,windows:[],furniture:[],
    source:'https://www2.museogalileo.it/en/about-us/793-the-museum-building.html'}
  const plans=[plan]
  function room(key,label,x,z,w,d){
    rooms.push({id:key,name:label,kind:'hall',x,z,w,d,estimated:true})
  }
  // +z points out to the square. Keep the exhibit wing beside the core.
  const split=4.5,back=-8,far=-16,side=14.4
  room('hall','Biglietteria',-split,back,2*split,-back)
  room('intro','Sala multimediale',split,back,side-split,-back)
  room('physics','Sala interattiva',split,far,side-split,back-far)
  const voids=rings.slice(1)
  const hole=(x,z)=>voids.some(r=>inside(r,x,z))
  const locate=(x,z)=>!hole(x,z)&&rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  doors.push([0,0,2.88,0],[0,track,door.length,0],[split,-4,0,2.3],[9,back,2.4,0])
  features.push({id:'piazza',kind:'exit',name:'Piazza dei Giudici',x:0,z:track,publicEntry:true,outdoors:true,to:[]},
    {id:'tickets',kind:'service',name:'Biglietteria',x:-2.55,z:-4,to:[],estimated:true})

  function mark(x,z,w,d,y,h,kind){
    for(const r of rooms){
      const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
      const m=Math.max(r.z,z-d/2),n=Math.min(r.z+r.d,z+d/2)
      if(b-a<.001||n-m<.001)continue
      footprints.push({kind,points:[[a,m],[b,m],[b,n],[a,n]]})
      obstacles.push([(a+b)/2,y,(m+n)/2,b-a,h,n-m])
    }
  }
  function add(x,z,y,w,h,d,color,kind){
    const p={x,z,y,w,h,d,color}
    if(color==='glass')glass.push(p)
    else pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(y-h/2<1.85&&y+h/2>.12)mark(x,z,w,d,y-h/2,h,kind)
  }
  const wall=(x,z,w,d,h=4.8,col=lime)=>add(x,z,h/2,w,h,d,col,'partition')
  const item=(x,z,w,d,h,col)=>add(x,z,h/2,w,h,d,col,'furniture')
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    add(x,z,-.13,r.w,.26,r.d,tile,'slab')
    add(x,z,4.91,r.w,.22,r.d,lime,'slab')
    for(let i=1;i<r.w/.68;i++)add(r.x+i*.68,z,.001,.012,.002,r.d,'#844c36')
    for(let i=1;i<r.d/.68;i++)add(x,r.z+i*.68,.003,r.w,.002,.012,'#93553b')
  }
  wall(-split+.1,back/2,.2,-back)
  wall(0,back+.1,2*split,.2)
  wall(side-.1,far/2,.2,-far)
  wall((side+split)/2,far+.1,side-split,.2)
  for(const [lo,hi] of [[far,-5.15],[-2.85,0]])wall(split,(lo+hi)/2,.24,hi-lo)
  for(const [lo,hi] of [[split,7.8],[10.2,side]])wall((lo+hi)/2,back,hi-lo,.24)
  add(split,-4,3.95,.24,1.7,2.3,lime,'lintel')
  add(9,back,3.95,2.4,1.7,.24,lime,'lintel')
  for(const k of sides){
    add(split,-4+k*1.14,1.55,.32,3.1,.075,oak)
    add(9+k*1.19,back,1.55,.075,3.1,.32,oak)
    wall(k*1.55,track/2,.22,-track,4.8,stone)
    wall(k*1.26,track,.36,.11,2.72,bronze)
    add(k*1.62,.02,1.78,.32,3.56,.5,oak)
  }
  add(0,track,3.76,2.88,2.08,.18,lime,'lintel')
  add(0,track,2.73,2.88,.12,.23,bronze)
  // Solid stone bays stop exactly at the clear openings. Each low
  // window has one inset sheet and grille, not an uncut wall behind it.
  function arch(a,r,spring,glazed){
    for(let i=0;i<24;i++){
      const step=r/12,x=a-r+(i+.5)*step
      const h=spring+Math.sqrt(Math.max(0,r*r-(x-a)**2))*.83
      add(x,0,(5.24+h)/2,step,5.24-h,.42,wallTint,'lintel')
      add(x,.23,h+.115,step,.23,.13,i%4?stone:wallTint)
      if(glazed)add(x,-.075,(spring+h)/2,step,h-spring,.034,'glass')
    }
  }
  arch(0,1.44,3.56,false)
  for(const k of sides){
    let prev=1.44
    for(const n of [1,2]){
      const a=n*bay,r=1.27
      wall(k*(prev+a-r)/2,0,a-r-prev,.42,5.24,wallTint)
      wall(k*a,0,2*r,.42,1.04,stone)
      add(k*a,-.075,2,2*r,1.92,.034,'glass','partition')
      arch(k*a,r,2.96,true)
      for(let j=-5;j<=5;j++){
        const h=2.96+.83*Math.sqrt(r*r-(j*.22)**2)
        add(k*a+j*.22,.085,(h+1.04)/2,.038,h-1.04,.04,bronze)
      }
      for(let j=0;j<8;j++)add(k*a,.11,1.17+j*.24,2*r,.032,.04,bronze)
      if(k>0)plan.windows.push([a,0,2*r,0])
      prev=a+r
    }
    wall(k*(prev+half)/2,0,half-prev,.42,5.24,wallTint)
  }
  // Reception, two storage chests, low seating against the rear wall.
  item(-3.27,-4,.94,2.8,1.04,oak)
  add(-3.27,-4,1.08,1.08,.08,2.91,stone)
  for(const z of [-3.25,-4.76]){
    add(-3.3,z,1.3,.11,.36,.55,bronze)
    add(-3.23,z,1.32,.035,.27,.44,blue)
  }
  for(const x of [-3.66,-2.41]){
    item(x,-.83,1.12,.66,.73,oak)
    add(x,-.48,.6,.15,.18,.045,brass)
  }
  const benches=[[.45,-7.24],[6.3,-6.98]]
  for(const [x,z] of benches){
    item(x,z,2,.49,.46,oak)
    add(x,z,.49,2.04,.06,.54,stone)
  }
  // Wall projection with an original celestial diagram, clear central aisle.
  add(side-.26,-4,2.19,.12,2.42,5.05,bronze)
  add(side-.34,-4,2.19,.05,2.27,4.9,blue)
  for(let i=0;i<40;i++){
    const t=i*Math.PI/20
    add(side-.38,-4+1.92*Math.cos(t),2.19+.81*Math.sin(t),.03,.052,.066,brass)
  }
  item(12.65,-4,.71,1.44,.92,oak)
  add(12.65,-4,.95,.62,.06,1.31,blue)
  // Keep the demonstration apparatus inside its registered base.
  item(9.46,-14.86,5.46,1.23,.8,oak)
  for(let i=0;i<36;i++){
    const x=7+i*.14,y=.93+i*.034
    add(x,-14.86,y,.14,.082,.24,brass)
    if(i%7===0)add(x,-14.86,(.8+y)/2,.052,y-.8,.14,bronze)
  }
  for(const i of [1,4,9,16,25]){
    const x=7+i*.14,y=1.18+i*.034
    add(x,-14.63,y,.16,.13,.15,brass)
    add(x,-14.63,(.8+y)/2,.027,y-.8,.03,bronze)
  }
  item(12.88,-11.22,1.16,2.3,.69,oak)
  for(const k of sides)add(12.88,-11.22+k,1.77,.095,2.16,.095,brass)
  add(12.88,-11.22,2.9,.15,.1,2.2,brass)
  for(const [x,z] of [[0,-3],[0,-6],[7,-4],[11,-4],[8,-11],[11,-13]]){
    add(x,z,4.66,.44,.28,.44,bronze)
    add(x,z,4.47,.34,.1,.34,LANTERN)
    lights.push([x,4.33,z])
  }

  let floor,ground,origin,last=0,turn=0,pendulum
  const leaves=sides.map(k=>({k}))
  function pose(k,t){
    return [k*(1.08-.54*Math.cos(t)),track-.54*Math.sin(t),-k*t]
  }
  for(const {k} of leaves){
    const [x,z]=pose(k,Math.PI/2)
    mark(x,z,.08,1.08,0,2.67,'partition')
  }
  function sync(leaf){
    const [x,z,a]=pose(leaf.k,turn)
    if(leaf.group){
      leaf.group.position.set(x,0,z)
      leaf.group.rotation.y=a
    }
    if(leaf.hit){
      const [u,v]=world(x,z)
      Object.assign(leaf.hit,{x:origin.x+u,z:origin.z+v,c:Math.cos(yaw+a),s:Math.sin(yaw+a)})
    }
  }
  function update(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    last=now
    if(pendulum)pendulum.rotation.x=.32*Math.cos(Math.sqrt(9.81/1.66)*now*.001)
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z)
    const near=Math.abs(x)<1.98&&Math.abs(z-track)<3.6&&Math.abs(p.y-origin.y-floor)<3
    turn=Math.max(0,Math.min(Math.PI/2,turn+(near?4:-4)*dt))
    for(const leaf of leaves)sync(leaf)
  }
  const halfStep=1.68,run=1.44
  let foot
  function support(x,z){
    if(z<0||z>run||Math.abs(x)>halfStep)return
    return floor+(foot-floor)*Math.max(0,(z-.63)/(run-.63))
  }
  const barriers=hits.filter(p=>p.y-p.h/2<1.85&&p.y+p.h/2>.12)
  return {id,entryId:id+'-giudici',door,approach:5.7,pitch:-.08,plans,
    components:lights.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe4bd',control:'always',groupId:id}})),
    paved:(x,z)=>!!locate(x,z)||z>=0&&z<=run&&Math.abs(x)<=halfStep,
    wall(){},roof(){return null},splitContact:i=>i===edge,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>24||Math.abs(z)>34)return false
      update()
      if(barriers.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      for(const {k} of leaves){
        const [a,b,t]=pose(k,turn),c=Math.cos(t),s=Math.sin(t)
        if(Math.abs((x-a)*c-(z-b)*s)<.54&&Math.abs((x-a)*s+(z-b)*c)<.04)return true
      }
      return !locate(x,z)&&inside(rings[0],x,z)&&!hole(x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(locate(x,z)){update();return floor}
      return support(x,z)
    },
    mapAt(px,pz,h){
      if(floor==null)return
      const [x,z]=local(px,pz),q=locate(x,z)
      const feet=h+ground(tx,tz)-floor
      if(!q||z>=track||feet<-.4||feet>3.8)return
      return {name,plans,id:'G',room:q.name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,{ground:surface,store,offset,solid}){
      ground=surface;origin=offset
      foot=ground(...world(0,run))
      floor=foot+.27
      if(!store)return
      const y=offset.y+floor
      for(const p of hits){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      }
      for(const [lo,hi] of [[y-10,y],[y+5.24,offset.y+b.eave]]){
        store.add(solid(offset.x+ox,offset.z+oz,half,.21,yaw,lo,hi,'smooth',{noGrip:true}))
      }
      const [sx,sz]=world(0,run/2)
      store.add(solid(offset.x+sx,offset.z+sz,halfStep,run/2,yaw,y-1,y,'roof',{
        sampleTop:(x,z)=>{
          const [,d]=local(x-offset.x,z-offset.z)
          return offset.y+support(0,Math.min(run,Math.max(0,d)))
        }}))
      for(const leaf of leaves){
        const [x,z,t]=pose(leaf.k,turn),[u,v]=world(x,z)
        leaf.hit=store.add(solid(offset.x+u,offset.z+v,.54,.04,yaw+t,y,y+2.67,'smooth',
          {noGrip:true,sweepRadius:1.65}))
        sync(leaf)
      }
    },
    drawElevation(b,{i,box,quad,T,parent,top}){
      if(i!==edge)return false
      // The 10 m terrain triangles rise through both exhibit floors. Cut
      // only under the mounted slabs. The terrain shader measures depth
      // inward (-local z), with the same yaw and facade origin as world().
      // Stop at the sill so the piazza and two approach steps keep grade.
      if(ground)bindReadingSlab(ground,parent,[ox,oz,Math.cos(yaw),Math.sin(yaw)],[
        [-split,side,0,-back],[split,side,-back,-far]
      ])
      const base=floor??b.base
      b.doors.push({...door,y:base})
      function block(x,z,y,w,h,d,col){
        const [u,v]=world(x,z)
        box(u,base+y,v,w,h,d,yaw,col)
      }
      for(const p of pieces)block(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      block(0,0,-5,length,10,.42,wallTint)
      const height=top-base
      block(0,0,(height+5.24)/2,length,height-5.24,.42,wallTint)
      block(0,.27,5.29,length,.19,.23,stone)
      const panes=glass.slice()
      for(let j=-2;j<=2;j++){
        const a=j*bay
        for(const y of [7.3,10.5,13.24]){
          const w=y<8?2.22:1.36,h=y<8?2.56:1.74
          block(a,.24,y,w,h,.06,bronze)
          for(const k of sides)panes.push({x:a+k*w*.235,z:.285,y,w:w*.425,h:h-.17,d:.035})
          block(a,.32,y+.24,w,.07,.055,bronze)
          for(let n=0;n<14;n++){
            const t=(n+.5)*Math.PI/14
            block(a+w*.5*Math.cos(t),.29,y+h/2+.51*Math.sin(t),w*.12,.145,.16,stone)
          }
        }
      }
      // A low stone approach, not a separate internal level. Finish each
      // tread exactly at the riser or landing without overlapping the floor.
      block(0,.45,-.28,2*halfStep,.56,.9,stone)
      block(0,1.17,-.3475,2*halfStep,.425,.54,'#bca88f')
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0x98afb7,roughness:.18,transparent:true,opacity:.26,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:bronze})
      const gold=new T.MeshStandardMaterial({color:brass,metalness:.5,roughness:.32})
      function mount(group,x,y,z,w,h,d,mat){
        const mesh=new T.Mesh(cube,mat)
        mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
        mesh.userData.glass=mat===pane
        mesh.userData.lightSource=false
        group.add(mesh)
        return mesh
      }
      const sheets=new T.InstancedMesh(cube,pane,panes.length)
      panes.forEach((p,n)=>sheets.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z)))
      sheets.userData.glass=true;sheets.userData.lightSource=false
      sheets.onBeforeRender=update
      root.add(sheets)
      for(const leaf of leaves){
        const group=leaf.group=new T.Group()
        root.add(group)
        mount(group,0,1.335,0,.99,2.53,.025,pane).onBeforeRender=update
        for(const k of sides)mount(group,k*.5175,1.335,0,.045,2.67,.08,frame)
        for(const y of [.045,1.08,2.625])mount(group,0,y,0,.99,.09,.08,frame)
        sync(leaf)
      }
      pendulum=new T.Group()
      pendulum.position.set(12.88,2.85,-11.22)
      root.add(pendulum)
      mount(pendulum,0,-.83,0,.026,1.66,.026,frame)
      mount(pendulum,0,-1.66,0,.23,.23,.23,gold).onBeforeRender=update
      if(origin)for(const [a,d] of benches){
        const [x,z]=world(a,d)
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(2/2.78,1,1)).setPosition(x,base,z),origin)
      }
      for(const n of [0,2,5]){
        const light=new T.PointLight(0xffe4bd,15,8,2)
        light.position.set(...lights[n]);light.userData.lightSource=true
        root.add(light)
      }
      sheets.addEventListener('dispose',()=>{cube.dispose();pane.dispose();frame.dispose();gold.dispose()})
      return true
    }}
}
