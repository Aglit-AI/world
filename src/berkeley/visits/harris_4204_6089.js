// map-ref: harris-randolph-chicago
// Harris Theater for Music and Dance, 205 E Randolph. Partial public levels 5 and 3.
// https://www.harristheaterchicago.org/faqs
// https://www.harristheaterchicago.org/location-parking-and-directions
// https://www.harristheaterchicago.org/sites/default/files/downloads/CMS%20Leaping%20Leopold%20Welcome%20Guide.pdf
// 31 Oct 2022, pp3–6. Upper Randolph is theater level 5 and garage level 7.
// Paired stairs, yellow level 3, box office, neutral level 5 and central
// silver elevators also pictured. https://www.harristheaterchicago.org/our-space
// https://theartssection.org/home/2023/4/4/harris-theatre-ready-to-celebrate-20-year-anniversary
// OpenFreeMap/OSM contributors 20261220_080001_pt 14/4204/6089.
// POI 2348479622, grouped building 18705460. Match the entire 16-vertex
// exterior and north face. North midpoint near mapped path (942,435), spacing, sections, runs, grades,
// shaft choice, furniture and lighting are estimates from photos and the
// visitor guide. No dimensioned lobby drawing or Street View pass. One
// working center car of four. No auditorium, garage, restrooms or levels 1/2.
// Access past ticket scan in the real building is ticketed.
import {installLifts} from '../libraryLifts.js'
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='harris-theater-chicago',name='Harris Theater for Music and Dance'
const angle=Math.atan2(-1,-73),c=Math.cos(angle),s=Math.sin(angle)
const iron='#242832',cream='#fff5df',slate='#41474b'
const sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.88418575128549,-87.621907889843)
  const unit=frame.span/4096
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  const shell=[[1015,463],[1016,471],[1019,474],[1012,482],[1005,477],[1005,472],[978,472],[980,580],[906,581],[904,473],[865,474],[864,465],[905,464],[904,435],[977,434],[978,464]]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-dx,b.z-dz)>60)continue
    const r=b.rim[0]
    if(r.length!==shell.length||!shell.every(([u,v])=>r.some(([x,z])=>
      Math.hypot(x-dx-(u-940.5)*unit,z-dz-(v-434.5)*unit)<.14)))continue
    if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    const rings=b.rim.map(a=>a.map(p=>local(...p))),rim=rings[0]
    const edge=rim.findIndex((p,i)=>Math.abs(p[1])<.16&&Math.abs(rim[(i+1)%rim.length][1])<.16)
    if(edge<0)return
    const art=concourse(world,local,rings,edge)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,height:Math.max(19,b.height),colour:cream,
      glass:'#547284',shape:'flat',pitched:false,unknown:false})
    const previous=data.mask.paving,treeFits=data.treeFits
    data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
    if(treeFits)data.treeFits=(x,z,r)=>!art.paved(x,z)&&treeFits(x,z,r)
    for(const part of data.cells.values())if(part.trees?.length)
      part.trees=part.trees.filter(([x,z])=>!art.paved(x,z))
    return
  }
}

function concourse(world,local,rings,edge){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:2.4,normal:angle,primary:true}
  const rim=rings[0],half=Math.abs(rim[edge][0])
  const entry='5',down='3',shaft=id+'-center',bottom=-4.48
  const start=19.4,run=.34,turn=start+14*run,resume=turn+1.6,end=resume+14*run
  const source='https://www.harristheaterchicago.org/sites/default/files/downloads/CMS%20Leaping%20Leopold%20Welcome%20Guide.pdf'
  function level(id,y){
    return {building:'harris-theater-chicago',id,floorLabel:'Level '+id,y,revision:2,estimated:true,partial:true,
      mapOrigin:'generated-collision',source:source+'#page=5',rooms:[],doors:[],features:[],windows:[],footprints:[],furniture:[]}
  }
  // Our Space | Lobby Level 3, and Welcome Guide pp 4–6.
  // Retain a continuous concourse from the stair toes into the waiting
  // area. Keep the rear wall inside the existing terrain support skirt.
  const rear=36.7,mid=(start+rear)/2,seatDepth=rear-1.04
  const five=level(entry,0),three=level(down,bottom),plans=[five,three]
  const pieces=[],contacts=[],panes=[],lights=[],leaves=[],obstacles=[],benches=[]
  function room(f,key,x,w,a,b,name='',kind='hall'){
    f.rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,name,kind})
  }
  room(five,'lobby',0,30,0,start,'Upper Randolph Lobby')
  room(five,'landing',0,6,start,25.6)
  room(three,'lower',0,10,end,rear,'Level 3 Lobby')
  room(three,'landing',0,6,21.6,end)
  five.doors.push([0,0,2.4,0])
  five.features.push({id:id+'-main',kind:'exit',name:'Upper Randolph Street',x:0,z:0,publicEntry:true,outdoors:true,to:[]},
    {id:id+'-tickets',kind:'service',name:'Box Office',x:0,z:-8,to:[]})
  for(const f of plans){
    if(f===five)room(f,'car',0,3,25.6,28.15,'','lift')
    f.doors.push([0,-25.6,1.56,0])
    f.features.push({id:shaft,kind:'lift',x:0,z:-25.6,name:'Elevator',to:[f===five?down:entry]})
  }
  for(const k of sides){
    const a=4*k,key=k>0?'West':'East'
    room(five,key,a,2,start,resume,'','stairs')
    room(three,key,a,2,resume,end,'','stairs')
    const link={id:id+key,connectionId:id+key,kind:'stairs',name:key+' stair',x:a}
    three.features.push({...link,z:-end,to:[entry],flights:[{to:entry,runs:[
      [a,-end,a,-resume,2,2.24],[a,-resume,a,-turn,2,0],[a,-turn,a,-start,2,2.24]]}]})
    five.features.push({...link,z:-start,to:[down]})
  }
  const locate=(f,x,z)=>f.rooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  let floor,terrain,origin,last=0,open=0,car,mount
  const grades=[]
  function paved(a,b){
    const [x,z]=local(a,b)
    return z>=0&&z<=8&&Math.abs(x)<3.6||plans.some(f=>locate(f,x,z))
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function at(x,z,y=feet()){
    const a=Math.abs(x),d=-z
    if(rings.slice(1).some(r=>inside(r,x,z)))return
    if(z>0&&z<=8&&a<=3.5)return grades[Math.min(15,Math.floor(z*2))]??0
    if(a<=15&&d>=0&&d<=start)return 0
    if(a>5||d<start||d>rear)return
    if(d>=end)return bottom
    if(a>=3){
      const n=d<turn?Math.floor((d-start)/run)+1:d<resume?14:15+Math.floor((d-resume)/run)
      return -.16*Math.min(n,28)
    }
    if(d<=25.6)return d>=21.6&&y< -2?bottom:0
    if(d<28.15&&a<1.5){
      // Keep the cabin floor while its doors open after arrival. Never
      // offer a car parked on the other floor through a closed gate.
      const cabin=car?.surface(x,z)
      if(cabin!=null&&Math.abs(cabin-y)<1.15)return cabin
      return
    }
    if(y< -2)return bottom
  }
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)contacts.push(p)
    return p
  }
  const wall=(x,d,w,t,y,h,color=cream)=>add(x,d,y+h/2,w,h,t,color,true)
  function slab(x,a,b,w,y,color){
    add(x,(a+b)/2,y-.13,w,.26,b-a,color,true).stair=true
  }
  slab(0,0,start,30,0,slate)
  slab(0,start,25.6,6,0,slate)
  slab(0,21.6,25.6,6,bottom,slate)
  slab(0,28.15,end,6,bottom,slate)
  slab(0,end,rear,10,bottom,slate)
  const yellow='#ffbb38'
  add(0,9.7,4.75,30,.3,start,cream,true)
  add(0,mid,4.75,10,.3,rear-start,cream,true)
  add(0,(end+rear)/2,-.22,10,.26,rear-end,yellow,true)
  add(0,rear,bottom+4.54,9.8,9.08,.2,cream)
  contacts.push({x:0,z:-(rear-.05),y:bottom+4.54,w:9.8,h:9.08,t:.30})
  wall(0,end,10,.14,-.1,4.7,cream)
  // Recessed warm liner behind clear protective panels. The back wall
  // is the limit of this visit. No fictitious auditorium openings.
  const bronze='#a76627',silver='#b5bac0',charcoal='#27292c'
  const pitch=9.8/12
  for(let n=0;n<12;n++){
    const x=(n-5.5)*pitch
    add(x,rear-.13,bottom+2.08,pitch-.012,3.78,.06,n%2?'#ffbb27':'#ffaf1f')
    add(x,rear-.18,bottom+2.08,pitch-.028,3.78,.032,'glass')
    if(n)add(x-pitch/2,rear-.177,bottom+2.08,.026,3.78,.034,bronze)
  }
  add(0,rear-.15,bottom+.095,9.8,.19,.10,charcoal)
  add(0,rear-.15,bottom+4.035,9.8,.13,.10,LANTERN)
  // Level number over the open centre between seat groups.
  for(const h of [1.37,2.02,2.67])add(0,rear-.215,bottom+h,.84,.107,.03,charcoal)
  for(const h of [1.695,2.345])add(.367,rear-.215,bottom+h,.106,.543,.03,charcoal)
  for(const k of sides){
    const span=rear-.21-end
    for(let j=0;j<7;j++){
      const d=end+span*(j+.5)/7
      add(k*4.877,d,bottom+2.065,.046,3.89,span/7-.008,j%2?'#ffbd30':'#ffc540')
      if(j%2===1)add(k*4.84,d,bottom+2.065,.028,3.84,.067,LANTERN)
    }
    // Inlaid floor bands, flush with the circulation path.
    for(let j=1;j<6;j++)add(k*2.43,end+j,bottom+.002,4.86,.004,.014,'#737779')
  }
  wall(0,21.6,6,.16,bottom,4.2,yellow)
  for(const k of sides){
    wall(k*15,9.7,.22,start,0,4.6)
    wall(k*10,start,10,.22,0,4.6)
    wall(k*5,mid,.2,rear-start,bottom,9.08)
    slab(k*2.25,25.6,28.15,1.5,bottom,slate)
    // The landing at 5 projects over the approach to the same car on 3.
    wall(k*2.25,25.6,1.5,.12,0,1.12,'glass')
    wall(k*2.93,22.5,.09,6.2,0,1.07,'glass')
    add(k*2.93,22.5,1.09,.11,.07,6.2,iron)
    for(let n=0;n<28;n++){
      const y=-(n+1)*.16,d=(n<14?start:resume)+(n%14+.5)*run
      slab(k*4,d-run/2,d+run/2,2,y,slate)
      add(k*4,d+.149,y+.003,1.96,.006,.04,yellow)
      wall(k*3.02,d,.1,run,y,1.02,'glass').guard=true
      add(k*3.02,d,y+1.04,.12,.07,run,iron)
      add(k*4.85,d,y+.86,.065,.065,run,iron)
    }
    slab(k*4,turn,resume,2,-2.24,slate)
    wall(k*3.02,(turn+resume)/2,.1,1.6,-2.24,1.02,'glass').guard=true
    add(k*3.02,(turn+resume)/2,-1.2,.12,.07,1.6,iron)
    // Below the treads, close off the under-stair void from the lower level.
    wall(k*2.98,25.4,.12,9.8,bottom,1.1,cream)
    for(let n=0;n<14;n++){
      const h=2.24-.16*(n+1)-.26
      if(h>1.1)add(k*2.98,resume+(n+.5)*run,bottom+(1.1+h)/2,.12,h-1.1,run,cream)
    }
    add(k*2.98,(21.6+resume)/2,bottom+1.54,.12,.88,resume-21.6,cream)
    // Keep the through path out of the box-office queue. Each short
    // belt and its feet share one no-grip envelope on the plan and in play.
    const lane=k*3.48
    for(const d of [5.18,7.82]){
      add(lane,d,.026,.32,.052,.32,charcoal)
      add(lane,d,.486,.055,.868,.055,iron)
      add(lane,d,.965,.104,.09,.104,charcoal)
    }
    add(lane,6.5,.957,.028,.074,2.536,charcoal)
    contacts.push({x:lane,z:-6.5,y:.505,w:.32,h:1.01,t:2.96})
    for(const [x,d,y] of [[k*10,13,0],[k*2.9,seatDepth,bottom]]){
      const low=y<0
      contacts.push({x,z:-d,y:y+.26,w:2.78,h:.52,t:.62})
      for(const a of [-1.04,1.04]){
        add(x+a,d,y+.04,.28,.08,.46,iron)
        add(x+a,d,y+.205,.12,.25,.31,silver)
      }
      add(x,d,y+.37,2.72,.08,.56,iron)
      for(let j=-1;j<=1;j++){
        const u=x+j*2.78/3
        add(u,d,y+.465,2.78/3-.012,.11,.62,low?'#666c72':'#899399')
      }
      benches.push([x,d,y])
    }
    leaves.push({k,hinge:k*1.2,x:k*.6,z:0,a:0,w:1.2,t:.07})
    wall(k*1.26,0,.12,.28,0,2.76,iron)
    const pitch=(half-1.32)/9
    for(let i=0;i<9;i++){
      const u=1.32+i*pitch
      wall(k*(u+pitch/2),0,pitch-.09,.06,0,4.6,'glass')
      wall(k*(u+pitch-.045),0,.09,.18,0,4.6,iron)
    }
    for(const x of [6,12]){
      wall(x*k,6,.65,.65,0,4.58,cream)
      wall(x*k,15,.65,.65,0,4.58,cream)
    }
  }
  add(0,0,2.84,2*half,.16,.24,iron,true)
  add(0,0,3.76,2.4,1.68,.06,'glass',true)
  wall(0,9.5,6.4,1,0,1.02,'#a6aeb3')
  add(0,9.5,1.065,6.55,.09,1.12,iron)
  wall(0,11,6.8,.22,0,4.58,cream)
  add(0,10.84,3.3,6.6,.9,.1,iron)
  for(const x of [-2,0,2]){
    add(x,9.67,1.36,.58,.43,.095,iron)
    add(x,9.09,1.79,1.9,1.28,.04,'glass',true)
    add(x,10.77,3.3,1.84,.69,.05,'#426285')
  }
  for(let i=1;i<15;i++)add(0,i*1.25,.003,29.8,.006,.016,'#7e8589')
  for(let i=-7;i<=7;i++)add(i*2,9.7,4.45,.15,.28,start,cream)
  for(const [d,y] of [[4,4.27],[10,4.27],[16,4.27],[23,4.27],[32,-.52],[34,-.52]]){
    const low=y<0,len=d<19?27:9
    add(0,d,y,len,.07,.12,LANTERN)
    if(low)add(0,d,y+.09,len,.09,.7,yellow)
    lights.push({floorId:low?down:entry,position:[0,y-.15,-d]})
  }
  // Light the back of the waiting area without another point light.
  // Return slot along the leading edge of the lower ceiling.
  for(let j=0;j<3;j++)add(0,end+.26+.065*j,-.358,9.58,.016,.036,iron)
  add(0,rear-.48,-.395,9.48,.09,.18,LANTERN)
  lights.push({floorId:down,position:[0,-.58,-(rear-.48)]})
  // Fixed shaft walls serve both levels, the gate changes with the car.
  for(const k of sides){
    obstacles.push([k*1.44,bottom,-26.875,.12,8.13,2.55],[k*1.11,bottom,-25.545,.66,8.13,.03])
    for(const f of plans)f.footprints.push({kind:'partition',points:[
      [k*1.38,-25.6],[k*1.5,-25.6],[k*1.5,-28.15],[k*1.38,-28.15]]})
  }
  obstacles.push([0,bottom,-28.09,2.8,8.13,.12])
  // Keep the rear sill and reveals visible on both maps.
  for(const f of plans){
    f.footprints.push({kind:'partition',points:[[-1.4,-28.15],[1.4,-28.15],[1.4,-28.03],[-1.4,-28.03]]})
  }
  const inside=(ring,x,z)=>{
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }
  // Only barriers contribute to routing. Treads are supporting surfaces.
  for(const p of contacts){
    if(p.stair)continue
    const bottom=p.y-p.h/2
    obstacles.push([p.x,bottom,p.z,p.w,p.h,p.t])
    for(const f of plans)for(const r of f.rooms){
      const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
      const u=Math.max(p.z-p.t/2,r.z),v=Math.min(p.z+p.t/2,r.z+r.d)
      if(b<=a||v<=u)continue
      const y=f.y
      if(bottom>y+1.85||bottom+p.h<y+.12)continue
      f.footprints.push({kind:p.guard||p.h>1.2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  function pose(p,fraction){
    const a=p.k*fraction*Math.PI/2
    return {a,x:p.hinge-p.k*p.w/2*Math.cos(a),z:p.k*p.w/2*Math.sin(a)}
  }
  const fixed=obstacles.length
  function reviewObstacles(){
    if(!leaves.every(p=>p.hit&&p.group))return obstacles
    const snapshot=obstacles.slice(0,fixed)
    for(const p of leaves){
      const {x,z}=pose(p,1)
      snapshot.push([x,0,z,p.t,2.76,p.w])
    }
    return snapshot
  }
  function liveLeaf(p){
    const co=Math.abs(Math.cos(p.a)),si=Math.abs(Math.sin(p.a))
    obstacles.push([p.x,0,p.z,p.w*co+p.t*si,2.76,p.t*co+p.w*si])
  }
  function update(){
    const player=G.player?.pos,now=performance.now()
    if(!player||!origin||now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const goal=Math.abs(x)<2.45&&Math.abs(z)<3.7&&Math.abs(player.y-origin.y-floor)<2.4?1:0
    const step=Math.min(100,now-last)*.004
    last=now
    if(goal===open)return
    obstacles.length=fixed
    open+=Math.max(-step,Math.min(step,goal-open))
    for(const p of leaves){
      Object.assign(p,pose(p,open))
      liveLeaf(p)
      if(p.group)p.group.rotation.y=p.a
      if(p.hit){
        const [u,v]=world(p.x,p.z)
        Object.assign(p.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+p.a),s:Math.sin(angle+p.a)})
      }
    }
  }
  const matches=(p,x,z)=>{
    const a=x-p.x,b=z-p.z,co=Math.cos(p.a||0),si=Math.sin(p.a||0)
    return Math.abs(a*co-b*si)<p.w/2&&Math.abs(a*si+b*co)<p.t/2
  }
  const corners=plans.flatMap(f=>f.rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z),
    world(r.x,r.z+r.d),world(r.x+r.w,r.z+r.d)]))
  const xx=corners.map(p=>p[0]),zz=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)}
  const art={id,door,paved,floorMapBounds,entryId:id+'-main',approach:8,pitch:-.13,
    streetEdges:new Set(),wall(){},roof(b,top){return {clipped:true,height:()=>top}},
    components:[...panes.map((p,i)=>({id:'pane-'+i,glass:true,lightSource:false})),
      ...leaves.map((p,i)=>({id:'leaf-'+i,glass:true,lightSource:false})),
      ...lights.map(({position,floorId},i)=>({id:'pendant-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId,color:'#ffe1b3',control:'always',groupId:id}}))],
    tickEntry(px,pz){
      update()
      if(car&&origin)car.tick(...local(px,pz),feet(),true)
    },splitContact:i=>i===edge,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      update()
      const y=at(x,z)
      if(y!=null)return leaves.some(p=>matches(p,x,z))||contacts.some(p=>!p.stair&&
        p.y-p.h/2<y+1.85&&p.y+p.h/2>y+.16&&matches(p,x,z))
      return inside(rings[0],x,z)&&!rings.slice(1).some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),h=at(x,z)
      if(h==null)return
      update()
      return floor+h
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=at(x,z,y+terrain(dx,dz)-floor)
      if(h==null||z>=-.1)return
      const delta=y+terrain(dx,dz)-floor-h
      if(delta<-.65||delta>2.8)return
      const d=-z,riding=car?.ridingFrom(x,z)
      const f=riding??(Math.abs(x)>=3&&d>start?(d>=resume?three:five):(h< -2.24?three:five))
      const room=locate(f,x,z)
      if(!room)return
      return {name,plans,id:f.id,room:room.name||('Level '+f.id+' lobby'),x,z,
        liftStops:()=>car?.stops()??[],planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      floor=ground(...world(0,8))+.1
      for(let n=0;n<16;n++)grades[n]=-.065*n/15
      if(!store)return
      function hit(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle+(p.a||0),
          y-p.h/2,y+p.h/2,'wall',extra))
      }
      for(const p of contacts)hit(p,p.stair?{stair:true}:{noGrip:true})
      for(let n=0;n<16;n++)hit({x:0,z:(n+.5)/2,y:grades[n]-.12,w:7,h:.24,t:.5},{stair:true})
      mount={hit}
      const upper=Math.max(.1,b.base+b.height-floor-4.6)
      hit({x:0,z:0,y:4.6+upper/2,w:half*2,h:upper,t:.22},{noGrip:true})
      // No leaf reset on remount. Initialize poses from the near field.
      if(G.player?.pos){
        const [x,z]=local(G.player.pos.x-offset.x,G.player.pos.z-offset.z)
        if(Math.abs(x)<1.6&&Math.abs(z)<1.6&&Math.abs(feet())<2)open=1
      }
      obstacles.length=fixed
      for(const p of leaves){
        Object.assign(p,pose(p,open))
        p.hit=hit({...p,y:1.38,h:2.76},{sweepRadius:2.6,noGrip:true})
        liveLeaf(p)
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==edge)return false
      const base=floor??b.base
      b.doors.push({...door,y:base})
      function draw(x,y,z,w,h,t,color){
        const [a,d]=world(x,z)
        box(a,base+y,d,w,h,t,angle,color,'windowFrame')
      }
      for(const p of pieces)draw(p.x,p.y,p.z,p.w,p.h,p.t,p.color)
      for(let n=0;n<16;n++)
        draw(0,(grades[n]??0)-.12,(n+.5)/2,7,.24,.5,n%2?'#bbb5ae':'#bfbab3')
      // The bright glazed lantern is behind the door line. No canopy
      // projects over the sidewalk arrival. Preserve the host roof outline.
      const high=top-base
      if(high>4.6){
        draw(0,(high+4.6)/2,0,half*2,high-4.6,.24,'#52768c')
        for(let i=-10;i<=10;i++)draw(i*half/10,(high+4.6)/2,.19,.09,high-4.6,.19,iron)
        for(let i=0;i<6;i++)draw(0,4.6+(high-4.6)*i/6,.19,half*2,.08,.17,iron)
        for(const k of sides){
          draw(k*(half-.35),high/2,.22,.7,high,.52,cream)
          for(let j=0;j<4;j++)draw(k*(j+1)*half/5,(high+4.6)/2,.29,.44,high-4.6,.27,cream)
        }
        draw(0,high-.28,.31,half*2,.56,.42,cream)
      }
      draw(0,3.53,.15,3.3,.99,.16,iron)
      for(const [i,rows] of [[-1,[7,1,7,4,7]],[0,[7,5,5,5,7]],[1,[7,4,7,1,7]]])
        rows.forEach((bits,j)=>{for(let n=0;n<3;n++)if(bits&(4>>n))
          draw(i*.62+(n-1)*.14,3.81-j*.14,.243,.14,.14,.024,cream)})
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      if(origin)for(const [x,d,y] of benches){
        const [u,v]=world(x,-d)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,base+y,v),origin)
      }
      if(origin&&mount){
        const contact=(x,z,w,t,y,h)=>mount.hit({x,z,w,t,y:y+h/2,h},{noGrip:true})
        const box=(x,y,z,w,h,t,color)=>draw(x,y,z,w,h,t,color)
        const lower=feet()< -2.24
        const lift=installLifts({T,root,base:origin.y+base,plans,box,zone(){},
          wall(x,y,z,w,h,t,color){box(x,y+h/2,z,w,h,t,color);contact(x,z,w,t,y,h)},
          stone:0xb1b7be,oak:0x919da6,brass:0xadb5ba,
          liftBanks:[{id:shaft,xs:[0],z:-25.6,dir:1,name:'Harris Theater',
            levels:lower?[down,entry]:[entry,down],labels:{5:'5 · Upper Randolph',3:'3 · Lobby'}}]})
        lift.bind((x,z)=>contact(x,z,1.56,.1,bottom-.2,3.7-bottom))
        car?.dispose();car=lift
        function detach(){
          lift.dispose()
          if(car===lift)car=null
          parent.removeEventListener('removed',detach)
        }
        parent.addEventListener('removed',detach)
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshPhongMaterial({color:0x92b7ba,shininess:85,transparent:true,opacity:.32,depthWrite:false})
      const brass=new T.MeshStandardMaterial({color:0x715e45,roughness:.32,metalness:.35})
      const glazing=new T.InstancedMesh(cube,glass,panes.length)
      panes.forEach((p,n)=>glazing.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      glazing.onBeforeRender=update;glazing.userData.glass=true;root.add(glazing)
      for(const p of leaves){
        const g=p.group=new T.Group()
        g.position.x=p.hinge;g.rotation.y=p.a;root.add(g)
        function part(x,y,w,h,mat){
          const m=new T.Mesh(cube,mat)
          m.position.set(-p.k*x,y,0);m.scale.set(w,h,mat===glass ? .03 : .07)
          m.userData.glass=mat===glass;m.userData.lightSource=false;g.add(m)
        }
        part(.6,1.38,1.08,2.58,glass)
        for(const x of [.03,1.17])part(x,1.38,.06,2.76,brass)
        for(const y of [.045,2.715])part(.6,y,1.08,.09,brass)
        part(.6,1.07,1.08,.06,brass)
      }
      for(const n of [0,1,3,4,6]){
        const light=new T.PointLight(n>=4?0xffb221:0xfff6ea,66,12,2)
        light.position.set(...lights[n].position);light.position.y-=.18;root.add(light)
      }
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      return true
    }}
  return art
}
