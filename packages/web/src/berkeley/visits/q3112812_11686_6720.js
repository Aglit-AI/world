// map-ref: q3112812-chandigarh
// Government Museum and Art Gallery, Sector 10. OSM contributors way 129784715.
// OpenFreeMap 20261220_080001_pt. Checked 2026-12-28. Local +x along
// the southwest pilotis, -z inward. Partial public route, not survey dimensions.
// Getty / GCI (2026), DRONAH drawings A.2 and A.3, section 2.13d.
// Figs 0.1 (2018), 0.2–4 (2020/2017): veranda, red soffit, pilotis,
// brick and aerators. Heights, jamb, fittings, door travel, displays estimated.
// No public links inferred to storage, laboratory, mezzanine or lecture hall.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q3112812',name='Government Museum and Art Gallery'
const source='https://media.getty.edu/Text/cacc841a-f891-5441-a13b-66bd8aa37baf.pdf'
const angle=-Math.atan2(50.3,33.8),c=Math.cos(angle),s=Math.sin(angle)
const stone='#b6aa98',cream='#ebe2ce',brick='#a75940',red='#903b31',iron='#344041'
const wood='#815034',green='#276e62',bronze='#675137',rise=3.9

export function apply(data,frame,key,i,j){
  if(i!==11686||j!==6720)return
  const [X,Z]=frame.position(30.749,76.7875)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-X,b.z-Z)>50)continue
    const ring=b.rim[0]
    const refs=[[-46.4,-7.2],[-12.6,43.1],[-35.7,-40.6],[40.8,-12.4],[29.5,12.3]]
    const corners=refs.map(([a,h])=>ring.find(([x,z])=>Math.hypot(x-X-a,z-Z-h)<1.35))
    if(!corners.every(Boolean))continue
    const [ox,oz]=corners[0]
    const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    const front=ring.findIndex((p,k)=>corners.slice(0,2).includes(p)&&corners.slice(0,2).includes(ring[(k+1)%ring.length]))
    if(front<0)continue
    const art=museum(world,local,front,ring.map(p=>local(...p)))
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:11.8,
      levels:3,shape:'flat',pitched:false,unknown:false,colour:brick,tile:stone})
    return
  }
}

function museum(world,local,front,rim){
  const [dx,dz]=world(13,-12)
  const door={x:dx,z:dz,normal:angle,length:2.6,primary:true}
  const plans=['G','1'].map((level,i)=>({building:id,id:level,floorLabel:level,revision:3,
    source:source+'#page='+(160+i),partial:true,estimated:true,y:i*rise,
    rooms:[],features:[],doors:[],furniture:[],footprints:[],windows:[]}))
  const [g,u]=plans,rows=[],solids=[],glass=[],seats=[],lights=[]
  const room=(p,x,a,X,b,name,kind='room')=>p.rooms.push({x,z:-b,w:X-x,d:b-a,name,kind})
  // A.2: the shaded veranda continues to d=16 left of the recessed
  // entrance. Only the strip behind that wall belongs to reception.
  room(g,9,12,18,30,'Reception','hall')
  room(g,1,16,9,21,'','hall')
  room(g,18,16,34,37,'Great Hall','hall')
  room(u,18,30,34,37,'Metal Sculptures Gallery')
  room(u,34,32,38,37,'')
  room(u,38,30,42,37,'')
  room(u,42,30,59,37,'Sanghol Gallery')
  room(u,42,.2,59,30,'Gandhara Gallery')
  g.features.push({id:id+'-main',kind:'exit',name,x:13,z:-12,to:[],publicEntry:true,outdoors:true})
  // Open spans at the ramp foot, returns and upper landing. The physical
  // dividers end at d=30 and d=18 respectively (A.2 / A.3).
  g.doors.push([13,-12,2.6,0],[18,-19,0,3],[34,-17.075,0,1.77],[36,-30.965,0,1.93])
  u.doors.push([38,-17.11,0,1.78],[39,-30,1.8,0],[42,-33.5,0,7],[50,-30,12,0])
  const runs=[[35,-18,35,-30,2,1.3],[37,-30,37,-18,2,1.3],[39,-18,39,-30,2,1.3]]
  const link={id:'hall-ramp',connectionId:id+'-ramp',kind:'stairs',name:'Ramp'}
  g.features.push({...link,x:35,z:-18,to:['1'],flights:[{to:'1',runs}]})
  u.features.push({...link,x:39,z:-30,to:['G']})
  room(g,34,16,36,32,'Ramp','stairs')
  room(g,36,24,38,32,'Ramp','stairs')
  room(u,36,16,38,24,'Ramp','stairs')
  room(u,38,16,40,30,'Ramp','stairs')
  const add=(x,d,y,w,h,t,color,solid=false)=>{
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')glass.push(p)
    else rows.push(p)
    if(solid)solids.push(p)
  }
  const wall=(x,d,w,t,y=0,h=3.68,color=stone)=>add(x,d,y+h/2,w,h,t,color,true)
  const decks=[],overhangs=[]
  // Height above the walking datum of the red Great Hall ceiling.
  const hallCap=11.54
  function slab(x,d,w,t,y,color){
    add(x,d,y-.11,w,.22,t,color)
    decks.push(rows.at(-1))
    if(y===rise&&x-w/2<2.2)overhangs.push({x,z:-d,w,t,bottom:-.22,top:y})
  }
  // The shaded veranda stays outside both floor maps.
  slab(30,8,60,16,0,stone)
  slab(21.5,26.5,41,21,0,cream)
  slab(30,8,60,16,rise,stone)
  slab(9.5,23,17,14,rise,stone)
  slab(26,33.5,16,7,rise,cream)
  slab(36,34.5,4,5,rise,cream)
  slab(40,33.5,4,7,rise,cream)
  slab(50.5,26.5,17,21,rise,cream)

  for(let x=2;x<60;x+=8){
    for(const d of [1,8])wall(x,d,d===8?.68:.52,d===8?2:.52)
    if(x===10||x===18)continue
    bench(x,4,0,true)
  }
  // Recessed reception and interior double opening. Leaves pass behind
  // sidelights in separate tracks. No exterior panel spans the portico.
  wall(1,16.5,.28,9)
  wall(59,24.5,.28,25)
  wall(5,16,8,.3)
  wall(9,14,.24,4)
  wall(17.9,14,.2,4)
  wall(13.45,12,8.9,.24,2.85,.83)
  for(const [a,b] of [[9,11.7],[14.3,18]]){
    wall((a+b)/2,12,b-a,.04,0,2.85,'glass')
    for(let x=a;x<b;x+=.88)add(x,12,1.43,.055,2.86,.12,iron)
  }
  for(const x of [11.65,14.35])wall(x,12,.1,.22,0,2.85,iron)
  wall(5,21,8,.24)
  wall(9,25.5,.24,9)
  wall(13.5,30,9,.24)
  wall(18,16.75,.24,1.5)
  wall(18,28.75,.24,16.5)
  wall(18,19,.24,3,2.95,.73)
  add(9.5,19,.525,4.4,1.05,1,wood)
  solids.push({x:9.5,z:-19,y:.56,w:4.6,h:1.12,t:1.12})
  for(let j=-7;j<=7;j++)add(9.5+j*.275,18.487,.55,.026,.9,.026,bronze)
  add(9.5,19,1.08,4.6,.08,1.12,iron)
  add(10,19,1.38,.78,.53,.09,iron)
  wall(29,16,22,.04,0,3.68,'glass')
  for(let x=18;x<=40;x+=.85)add(x,16,1.84,.075,3.68,.14,iron)
  wall(49.5,16,19,.38)
  wall(40,14,.28,4)
  wall(49.5,12,19,.3)
  wall(38.5,37,41,.3)
  wall(40,23,.22,14,0,11.6)
  wall(41,30,2,.2,rise,1.1)
  wall(42,23,.24,14,rise,7.7)
  for(const x of [26,34])for(const d of [21,29]){
    // Leave the ramp mouth clear of the paired structural blades.
    wall(x===34?33.3:x,d,.64,2.35,0,11.55)
  }
  add(26,23,hallCap-.09,16,.18,14,red,true)
  wall(18,23,.24,14,rise,7.6)
  wall(18,33.5,.24,7,rise,7.6)
  wall(38.5,37,41,.3,rise,7.6)
  wall(59,18.6,.28,37,rise,7.6)
  wall(42,8,.25,16,rise,7.6)
  wall(29,16,22,.22,rise,7.6)
  wall(26,30,16,.16,rise,1.12)
  add(26,30,rise+1.14,16,.08,.23,wood)
  // Brick outer screen and actual glazed opening into Gandhara.
  for(const [a,b] of [[0,42],[49,60.5]]){
    wall((a+b)/2,.15,b-a,.3,rise,6.55,brick)
    for(let k=1;k<14;k++)add((a+b)/2,-.008,rise+k*.45,b-a,.022,.025,'#bf785b')
  }
  for(const y of [rise,7.2]){
    wall(45.5,.15,7,.32,y,.53)
    wall(45.5,.15,7,.04,y+.53,2.77,'glass')
    for(const x of [42,42.7,43.6,44,45,46.1,46.6,48,49])add(x,.15,y+1.9,.09,2.8,.26,iron)
  }
  wall(30.25,.15,60.5,.42,10.5,1.3,stone)
  for(let x=1;x<60;x+=3.5){
    add(x,-.12,11.12,.15,1.4,.61,stone)
    add(x+1.6,-.08,11.12,3,.99,.08,iron)
  }
  // Three runs and two flat returns. Local d increases inward.
  const height=(x,d)=>x<36?(d-18)*1.3/12:x<38?1.3+(30-d)*1.3/12:2.6+(d-18)*1.3/12
  const ramp=(x,d)=>{
    if(x<34||x>40||d<16||d>32)return
    if(d<18)return x<36?0:2.6
    // Keep the final threshold at exactly the deck datum on both sides.
    if(d>=30)return x<38?1.3:rise
    return height(x,d)
  }
  slab(36,31,4,2,1.3,stone)
  slab(38,17,4,2,2.6,stone)
  wall(36,32,4,.14,1.3,3.7)
  wall(38,16.15,4,.14,2.6,1.1)
  wall(34,31,.14,2,0,5)
  wall(38,31,.14,2,1.3,3.7)
  wall(36,17,.14,2,0,3.7)
  wall(35,16.15,2,.14,0,1)
  // Mark each change of slope on the flat side of the joint.
  for(const [x,d,y] of [[35,17.93,0],[35,30.07,1.3],[37,30.07,1.3],
    [37,17.93,2.6],[39,17.93,2.6],[39,30.07,rise]])
    add(x,d,y+.003,1.78,.006,.09,bronze)
  for(const x of [36,38])wall(x,24,.13,12,0,x===36?3.76:5,stone)
  for(let n=0;n<24;n++){
    const d=18.25+n*.5
    wall(34,d,.12,.5,height(35,d)-.15,1.22,stone)
    add(34,d,height(35,d)+1.092,.15,.052,.5,wood)
  }
  // Cap the two central dividers. Stop at the returns, with no bar
  // across the flat landing or the upper gallery threshold.
  for(const [x,y] of [[36,3.76],[38,5]])wall(x,24,.16,12,y,.05,wood)
  // Display groups follow A.3. Stylised study forms, no object attribution.
  for(const [x,d,h] of [[26,24,1.5],[23,34,1.1],[30,34,1.4],[46,34,1.2],
    [55,34,1.4],[46,24,1.4],[55,24,1.75],[46,16,1.3],[55,16,1.2],[55,7,1.5]]){
    const y=d===24&&x===26?0:rise,tint=d>30?bronze:'#625e56'
    add(x,d,y+.39,1.34,.78,1.2,cream)
    solids.push({x,z:-d,y:y+.4225,w:1.4,h:.845,t:1.26})
    solids.push({x,z:-d,y:y+.85+h*.49,w:.65,h:h*.98,t:.32})
    add(x,d,y+.81,1.4,.07,1.26,wood)
    for(const [a,b,w] of [[0,.18,.65],[.04,.42,.44],[0,.61,.59],[-.04,.84,.31]])
      add(x+a,d,y+.85+h*b,w,h*.28,.32,tint)
    add(x,d-.61,y+.63,.51,.18,.025,iron)
  }
  function bench(x,d,y,back){
    const w=2.78,t=back ? .52 : .6
    seats.push({x,d,y,t})
    // Same seat line and .52 top as benches.js. Keep legs within the pan.
    add(x,d,y+.395,w,.07,t,iron)
    for(let j=-2;j<=2;j++)add(x,d+j*t/5,y+.475,w,.09,t/5-.009,back?green:wood)
    for(const side of [-1,1]){
      add(x+side,d,y+.18,.15,.36,t-.08,iron)
      add(x+side,d,y+.035,.23,.07,t-.02,iron)
    }
    solids.push({x,z:-d,y:y+.26,w,h:.52,t})
    if(back)wall(x,d+.24,w,.08,y+.52,.42,green)
  }
  for(const d of [6,14,22])bench(50,d,rise,false)
  for(const [x,d,y] of [[13,15.7,3.5],[23,19,7.8],[33,24,7.8],[39,33,8],[50,32,8],[50,22,8],[50,12,8],[50,5,8]]){
    const ceiling=x===13?rise-.22:x<34?hallCap-.18:11.6
    add(x,d,(y+ceiling)/2,.04,ceiling-y,.04,iron)
    add(x,d,y,2.2,.12,.21,iron)
    add(x,d,y-.08,2,.05,.15,LANTERN)
    lights.push([x,y-.19,-d])
  }
  u.windows.push([45.5,-.15,7,0])
  g.windows.push([29,-16,22,0],[10.35,-12,2.7,0],[16.15,-12,3.7,0])
  const slideTravel=1.39
  const leaves=[-1,1].map(k=>({k,x:13+k*.65,z:-12.24,w:1.3,t:.055,h:2.85,y:1.425}))
  const contact=p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.t]
  const intersects=(p,y)=>p.y+p.h/2>y+.24&&p.y-p.h/2<y+1.95
  // Clip ink per occupied rectangle, including notches at both turns.
  // Keep the complete solids for gameplay and cross-floor reachability.
  for(const p of plans)for(const o of solids){
    if(!intersects(o,p.y))continue
    const kind=o.w>.4&&o.t>.4?'furniture':'partition'
    for(const r of p.rooms){
      const a=Math.max(r.x,o.x-o.w/2),b=Math.min(r.x+r.w,o.x+o.w/2)
      const l=Math.max(r.z,o.z-o.t/2),h=Math.min(r.z+r.d,o.z+o.t/2)
      if(b>a&&h>l)p.footprints.push({kind,points:[[a,l],[b,l],[b,h],[a,h]]})
    }
  }
  const leafX=(p,t)=>13+p.k*(.65+slideTravel*t)
  const fixed=solids.map(contact)
  const access=fixed.concat(leaves.map(p=>p.row=contact(p)))
  function reviewObstacles(){
    if(!leaves.every(p=>p.hit&&p.group))return access
    return fixed.concat(leaves.map(p=>contact({...p,x:leafX(p,1)})))
  }
  let origin,floor,terrain,last=0,open=0
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function tickEntry(X,Z){
    if(!origin)return
    const now=performance.now(),dt=Math.min(.08,(now-last)/1000)
    last=now
    const [x,z]=local(X,Z)
    const goal=Math.abs(x-13)<2.9&&Math.abs(z+12)<3.8&&Math.abs(feet())<2.7?1:0
    if(open===goal)return
    open+=Math.max(-dt*3.4,Math.min(dt*3.4,goal-open))
    for(const p of leaves){
      p.row[0]=p.x=leafX(p,open)
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=a+origin.x
        p.hit.z=b+origin.z
      }
    }
  }
  const find=(p,x,z)=>p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2
  return {id,entryId:id+'-main',door,approach:18,wall(){},tickEntry,
    splitContact:i=>i===front,
    components:lights.map((position,i)=>({id:'gallery-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:i<3?'G':'1',control:'always',groupId:id,color:'#ffe5c0'}})),
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x< -24||x>62||z>1||z< -78)return false
      const y=feet()
      if(solids.some(p=>intersects(p,y)&&contains(p,x,z))||y<2.85&&leaves.some(p=>contains(p,x,z)))return true
      if(ramp(x,-z)!=null||find(y<rise/2?g:u,x,z)||y<2&&z>=-16&&x>=0&&x<=60)return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[m,n]=rim[j]
        if((b>z)!==(n>z)&&x<(m-a)*(z-b)/(n-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(x<0||x>60||z>6||z< -37)return
      if(z>=0)return floor+(terrain(X,Z)-floor)*z/6
      const h=ramp(x,-z)
      if(h!=null)return floor+h
      if(feet()>rise/2&&find(u,x,z))return floor+rise
      if(z>=-16||find(g,x,z))return floor
    },
    mapAt(X,Z,Y){
      if(floor==null)return
      const [x,z]=local(X,Z),y=Y+terrain(dx,dz)-floor
      const h=ramp(x,-z),i=(h??y)>=rise/2?1:0
      const r=find(plans[i],x,z)
      if(!r||(!i&&z>=-12.27)||Math.abs(y-(h??plans[i].y))>1.8)return
      return {name,id:plans[i].id,plans,x,z,room:r.name||(i?'Metal Sculptures Gallery':'Reception'),planAngle:-angle,outline:true,
        obstacles:access,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      origin=offset
      floor=Math.max(b.base,ground(dx,dz))+.04
      if(!store)return
      // Floors and overhead decks support feet without becoming map furniture.
      for(const p of decks){
        const [a,b]=world(p.x,p.z),top=offset.y+floor+p.y+.11
        store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle,top-.22,top,'smooth',{noGrip:true}))
      }
      for(const [x] of runs){
        const [a,b]=world(x,-24),y=offset.y+floor
        const low=Math.min(height(x,18),height(x,30))
        store.add(solid(a+offset.x,b+offset.z,1,6,angle+(x===37?0:Math.PI),
          y+low-.14,y+low,'smooth',{noGrip:true,tilt:1.3,thick:.14}))
      }
      for(const p of [...solids,...leaves]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        const hit=store.add(solid(offset.x+x,offset.z+z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true,sweepRadius:leaves.includes(p)?2.3:undefined}))
        if(leaves.includes(p))p.hit=hit
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const base=floor??b.base
      b.doors.push({...door,y:base})
      for(const p of rows){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      const point=(x,d,y)=>{
        const [a,b]=world(x,-d)
        return [a,base+y,b]
      }
      for(const [x] of runs){
        const pt=(a,d,h=0)=>point(a,d,height(x,d)+h)
        quad(pt(x-1,18),pt(x+1,18),pt(x+1,30),pt(x-1,30),stone)
        quad(pt(x-1,30,-.14),pt(x+1,30,-.14),pt(x+1,18,-.14),pt(x-1,18,-.14),stone)
      }
      if(terrain)for(let x=0;x<60;x+=2){
        const pt=(a,z)=>{
          const [u,v]=world(a,z)
          return [u,base+(terrain(u,v)-base)*z/6+.01,v]
        }
        quad(pt(x,0),pt(x,6),pt(x+2,6),pt(x+2,0),stone)
      }
      const root=new T.Group()
      root.position.set(...point(0,0,0))
      root.rotation.y=angle
      parent.add(root)
      const pane=new T.MeshStandardMaterial({color:0xb1ced2,opacity:.23,transparent:true,depthWrite:false,roughness:.18})
      const frame=new T.MeshStandardMaterial({color:0x344041})
      // The flat roof over the hall, ramp and galleries is continuous.
      // Stay inside the tapered OSM rim (west notch x=2.05 at d=28.86,
      // east edge x=59.12 at d=37). Only the two projecting first-floor
      // slabs extend shelter beyond this core. The approach z>0 stays wet.
      const rainCovers=G.sys.rainCovers??=new Map()
      // Match the actual local soffit even during an incomplete eave fit.
      // Register once per mounted block, including reuse after removal.
      const roofTop=Math.max(hallCap,Number.isFinite(b.eave)?b.eave-base:hallCap)
      const shelter=[
        {x:30.6,z:-18.5,w:56.8,t:37,bottom:-.22,top:roofTop},
        ...overhangs
      ]
      const mount=()=>rainCovers.set(root,shelter)
      const retire=()=>rainCovers.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      mount()
      const geo=new T.BoxGeometry()
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        retire()
        pane.dispose()
        frame.dispose()
        for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null
      })
      function mesh(owner,x,y,z,w,h,d,material){
        const m=new T.Mesh(geo,material)
        m.position.set(x,y,z)
        m.scale.set(w,h,d)
        m.userData.glass=material===pane
        owner.add(m)
      }
      for(const p of glass)mesh(root,p.x,p.y,p.z,p.w,p.h,p.t,pane)
      for(const leaf of leaves){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        mesh(group,0,1.425,0,1.3,2.85,.03,pane)
        for(const k of [-1,1])mesh(group,k*.63,1.425,0,.04,2.85,.055,frame)
        for(const y of [.07,2.78])mesh(group,0,y,0,1.3,.14,.055,frame)
        mesh(group,-leaf.k*.49,1.24,0,.04,.61,.18,frame)
      }
      if(origin){
        const offset=origin
        const entries=seats.map(({x,d,y,t})=>{
          const [a,b]=world(x,-d)
          const matrix=new T.Matrix4().makeRotationY(angle).setPosition(a,base+y,b)
          const room={get inside(){
            const player=G.player,p=player?.pos
            if(!p||Math.abs(p.y-offset.y-base-y)>.16)return false
            const [u,z]=local(p.x-offset.x,p.z-offset.z),ahead=z+d
            if(Math.abs(u-x)>1.101||ahead>1.55)return false
            if(y&&find(plans[1],u,z)?.name!=='Gandhara Gallery')return false
            return player.seat?.bench?Math.abs(ahead)<.02:ahead>=t/2+(player.shape?.r??.4)-.005
          }}
          return {matrix,room}
        })
        let attached=false
        function attach(){
          if(attached)return
          attached=true
          for(const e of entries)addBench(parent,e.matrix,offset,e.room)
        }
        const detach=()=>{attached=false}
        parent.addEventListener('removed',detach)
        parent.addEventListener('added',attach)
        if(parent.parent)attach()
        geo.addEventListener('dispose',function release(){
          geo.removeEventListener('dispose',release)
          parent.removeEventListener('removed',detach)
          parent.removeEventListener('added',attach)
        })
      }
      for(const n of [0,2,5]){
        const lamp=new T.PointLight(0xffe1bd,24,12,2)
        lamp.position.set(...lights[n])
        root.add(lamp)
      }
      return true
    }}
}
