// map-ref: chicago-athletic-association-michigan · OSM 147476152
// 12 S Michigan. HABS IL-1226. Public stair and Drawing Room only.
// https://www.loc.gov/item/il0935/ · https://www.drawingroomchicago.com/
// https://thepointsguy.com/hotel/reviews/chicago-athletic-association-hotel/
import {installLifts} from '../libraryLifts.js'
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
const id='chicago-athletic-association-michigan',name='Chicago Athletic Association'
const angle=Math.atan2(57,-1),c=Math.cos(angle),s=Math.sin(angle)
const sides=[-1,1],cream='#eee0bf',oak='#573126',iron='#29232a',gold='#be9859',red='#773834'
const H=5.12,start=6,rest=11.12,resume=12.72,end=17.84,back=22
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.8816736099136,-87.62465983629227),u=frame.span/4096
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  const shape=[[317,1094],[309,1094],[308,1038],[340,1038],[340,1050],[376,1050],[375,1036],[427,1035],[428,1092]]
  // OpenFreeMap 20261220_080001_pt 14/4204/6089. Only this single
  // projecting ring of 18705460 spans the Michigan entrance. The tile
  // assigns default 5 m height with zero clearance, sealing both leaves.
  const projection=[[427,1052],[434,1051],[435,1073],[427,1073]]
  const hosts=new Set(),overhangs=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length===4&&projection.every(([a,d])=>r.some(([x,z])=>
      Math.hypot(x-dx-(a-427.5)*u,z-dz-(d-1063.5)*u)<.15)))overhangs.add(b)
    if(r?.length===9&&shape.every(([a,d])=>r.some(([x,z])=>Math.hypot(x-dx-(a-427.5)*u,z-dz-(d-1063.5)*u)<.15)))hosts.add(b)
  }
  if(hosts.size!==1)return
  const [b]=hosts
  if(preserved(b)||b.campusArt||b.model||b.part||b.profile||b.lift||b.tiered||b.residence||b.rim.length!==1)return
  const rings=b.rim.map(r=>r.map(v=>local(...v))),r=rings[0]
  const edge=r.findIndex(([x,z],n)=>Math.abs(z)<.14&&Math.abs(r[(n+1)%9][1])<.14&&Math.abs(x)>11)
  if(edge<0)return
  if(overhangs.size>1)return
  const [hood]=overhangs
  if(hood&&(preserved(hood)||hood.campusArt||hood.model||hood.part||hood.profile||
    hood.lift||hood.tiered||hood.residence||hood.rim.length!==1||hood.authored||hood.measured))return
  const art=lobby(world,local,rings,edge,hood?.rim[0].map(v=>local(...v)))
  // Emit the canopy once, with the host's floor datum, collision and
  // rain cover. Leave both neighbouring storefronts in their own shells.
  if(hood)for(const cell of data.cells.values())if(cell.houses.includes(hood))
    cell.houses=cell.houses.filter(h=>h!==hood)
  Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,unknown:false,height:Math.max(12,b.height)})
  const old=data.mask.paving,fit=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
  if(fit)data.treeFits=(x,z,r)=>!art.paved(x,z)&&fit(x,z,r)
  for(const p of data.cells.values())if(p.trees)p.trees=p.trees.filter(([x,z])=>!art.paved(x,z))
}
function lobby(world,local,rings,edge,hood){
  const [dx,dz]=world(0,0),half=Math.abs(rings[0][edge][0])
  const door={x:dx,z:dz,length:2.4,normal:angle,primary:true},shaft=id+'-lift'
  const plans=[0,H].map((y,n)=>({building:id,id:String(n+1),floorLabel:n?'Drawing Room':'Michigan Avenue',y,
    revision:1,estimated:true,partial:true,source:'https://www.loc.gov/item/il0935/',mapOrigin:'generated-collision',
    rooms:[],doors:[[0,-back,1.56,0]],features:[{id:shaft,kind:'lift',name:'Elevator',x:0,z:-back,to:[n?'1':'2']}],windows:[],footprints:[],furniture:[]}))
  const [one,two]=plans,pieces=[],contacts=[],panes=[],lights=[],leaves=[],obstacles=[],benches=[]
  const room=(f,id,x,d,w,t,name='',kind='hall')=>f.rooms.push({id,x:x-w/2,z:-d-t,w,d:t,name,kind})
  for(const f of plans){
    room(f,'front',0,0,18,start,f===one?'Michigan Avenue Lobby':'Drawing Room')
    for(const k of sides)room(f,'aisle'+k,k*5.5,start,7,end-start)
    room(f,'landing',0,end,18,back-end,f===two?'Reception':'')
    room(f,'car',0,back,3,2.55,'','lift')
    for(const k of sides)for(const d of [start,end])f.doors.push([k*5.5,-d,6.72,0])
  }
  room(one,'flight',0,start,4,resume-start,'','stairs')
  room(two,'flight',0,resume,4,end-resume,'','stairs')
  one.doors.unshift([0,0,2.4,0],[0,-start,3.76,0])
  two.doors.push([0,-end,3.76,0])
  one.features.push({id:id+'-main',kind:'exit',name:'South Michigan Avenue',x:0,z:0,publicEntry:true,outdoors:true,to:[]})
  const link={id:id+'-stair',connectionId:id+'-stair',kind:'stairs',name:'Grand Stair',x:0}
  one.features.push({...link,z:-start,to:['2'],flights:[{to:'2',runs:[[0,-start,0,-rest,4,H/2],[0,-rest,0,-resume,4,0],[0,-resume,0,-end,4,H/2]]}]})
  two.features.push({...link,z:-end,to:['1']},{id:id+'-desk',kind:'service',name:'Reception',x:5.5,z:-19.4,to:[]})
  const locate=(f,x,z)=>f.rooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  let floor,terrain,origin,last=0,car,mount
  const grades=[]
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const paved=(u,v)=>{const [x,z]=local(u,v);return z>=0&&z<=6&&Math.abs(x)<=3||!!locate(one,x,z)||!!locate(two,x,z)}
  function at(x,z,y=feet()){
    const a=Math.abs(x),d=-z
    if(z>0&&z<=6&&a<=3)return grades[Math.min(11,Math.floor(z*2))]
    if(a>9||d<0)return
    if(d>back){
      const cabin=car?.surface(x,z)
      if(cabin!=null&&Math.abs(cabin-y)<1.1)return cabin
      return
    }
    if(d>=start&&d<end&&a<2)return .16*(d<rest?1+Math.floor((d-start)/.32):d<resume?16:Math.min(32,17+Math.floor((d-resume)/.32)))
    return y>H/2?H:0
  }
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)contacts.push(p)
    return p
  }
  const wall=(x,d,w,t,y,h,color=cream)=>add(x,d,y+h/2,w,h,t,color,true)
  const pad=(x,d,y,w,t,c)=>{add(x,d,y-.13,w,.26,t,c,true).stair=true}
  for(const f of plans){
    const y=f.y,wood=y?oak:cream
    pad(0,3,y,18,6,wood)
    for(const k of sides)pad(k*5.5,(start+end)/2,y,7,end-start,wood)
    pad(0,(end+back)/2,y,18,back-end,wood)
    for(const k of sides){
      wall(k*9,11,.22,22,y,H-.26,wood)
      wall(k*5.25,back,7.5,.2,y,H-.26,wood)
      for(let j=0;j<8;j++){
        const d=1.4+j*2.7
        add(k*8.82,d,y+2.38,.13,4.74,2.65,y?'#392019':'#d1bc99')
        for(const h of [.27,1.14,4.31])add(k*8.73,d,y+h,.062,.106,2.65,gold)
        add(k*8.67,d-1.26,y+2.39,.19,4.78,.16,wood)
      }
      for(const d of [7,11,15]){
        wall(k*3.65,d,.54,.54,y,H-.26,wood)
        for(const h of [.18,4.62])add(k*3.65,d,y+h,.68,.32,.68,gold)
      }
      for(const d of [3,10,16,19.6]){
        const x=k*5.55
        add(x,d,y+4.26,.035,1.2,.035,gold)
        add(x,d,y+3.68,.66,.12,.66,gold)
        add(x,d,y+3.45,.49,.34,.49,LANTERN)
        lights.push({position:[x,y+3.21,-d],floorId:f.id})
      }
      for(const d of [2.9,13.3]){
        const x=k*7.87
        benches.push([x,d,y,k])
        wall(x,d,.68,2.78,y,.38,oak)
        wall(x,d,.7,2.78,y+.38,.14,y?red:'#726151')
        wall(x+k*.31,d,.08,2.78,y+.52,.52,y?red:oak)
        for(const h of [-1,0,1])add(x+k*.264,d+h*.88,y+.77,.012,.36,.82,y?'#582027':'#503423')
      }
    }
    for(let j=0;j<10;j++){
      const d=1.1+j*2.2
      for(const k of sides)add(k*5.5,d,y+4.73,7,.26,.19,y?oak:gold)
      if(y||d<5.9||d>18)add(0,d,y+4.73,4,.26,.19,y?oak:gold)
    }
    for(const x of [-7,-4,4,7])add(x,11,y+4.57,.18,.16,22,wood)
  }
  add(0,11,H*2-.13,18,.26,22,oak,true)
  add(0,back+1.28,H*2-.13,3,.26,2.56,oak,true)
  for(let n=0;n<32;n++){
    const d=(n<16?start:resume)+(n%16+.5)*.32
    pad(0,d,(n+1)*.16,4,.32,cream)
    add(0,d-.145,(n+1)*.16+.003,3.76,.006,.025,gold)
  }
  pad(0,(rest+resume)/2,H/2,4,1.6,cream)
  // Guard the full void, including the lower corridor beside the flight.
  for(const k of sides){
    wall(k*2,(start+end)/2,.16,end-start,0,H,cream)
    wall(k*2,(start+end)/2,.14,end-start,H,1.03,'glass')
    add(k*2,(start+end)/2,H+1.06,.18,.06,end-start,oak)
    for(let n=0;n<37;n++){
      const d=start+.16+n*.32,h=at(0,-d)
      add(k*1.872,d,h+.93,.094,.08,.32,gold)
    }
  }
  wall(0,start,4,.14,H,1.03,'glass')
  add(0,start,H+1.06,4,.06,.18,oak)
  wall(0,end,4,.16,0,H-.26,cream)
  for(let j=0;j<10;j++)for(let i=0;i<20;i++)if((i+j)%2)add((i-9.5)*.8,.28+j*.56,.004,.79,.008,.55,'#665c50')
  for(const k of sides){
    add(k*4.9,3,H+.008,5.6,.016,4.5,'#673331')
    for(const u of [1.94,2.08])for(const t of sides)add(k*4.9,3+t*u,H+.02,5.24,.01,.055,gold)
    wall(k*4.9,3,1.32,.77,H,.5,oak)
    // Stone mantels with dark fireboxes.
    wall(k*8.31,8.85,.8,2.53,H,2.72,cream)
    add(k*7.89,8.85,H+1,.04,1.86,1.64,iron)
    add(k*8.31,8.85,H+2.76,1,.11,2.69,gold)
    for(let n=0;n<6;n++)add(k*7.85,8.24+.24*n,H+.24,.035,.22,.22,LANTERN)
  }
  // Street concierge plinth and second-floor oak reception.
  wall(-4.8,4.85,2.4,.8,0,1.05,oak)
  add(-4.8,4.85,1.08,2.52,.06,.9,cream)
  add(-4.8,4.85,1.29,.45,.36,.08,gold)
  for(const k of sides){
    add(-4.8+k*.93,4.428,.54,.04,.93,.04,gold)
    for(const d of [7,11,15]){
      for(let j=1;j<9;j++)add(k*3.65,d-.276,H+.34+j*.48,.49,.015,.012,gold)
    }
  }
  wall(5.5,21.125,4,1.55,H,1.08,oak)
  add(5.5,21.105,H+1.11,4.14,.06,1.59,gold)
  for(let j=-7;j<=7;j++)add(5.5+j*.245,20.33,H+.56,.06,.93,.035,gold)
  for(const k of sides){
    leaves.push({k,opening:0,hinge:k*1.2,x:k*.6,z:0,a:0,w:1.2,t:.07})
    wall(k*1.29,0,.1,.28,0,2.8,iron)
    wall(k*1.29,0,.1,.28,2.8,2.32,cream)
    for(const y of [0,H]){
      for(let j=0;j<3;j++){
        const x=k*(2.54+j*2.4)
        wall(x,0,2.4,.34,y,.72,cream)
        wall(x,0,2.4,.34,y+3.98,1.14,cream)
        wall(x,0,2.4,.082,y+.72,3.26,'glass')
        for(const a of [-1.14,0,1.14])add(x+a,0,y+2.36,.085,3.31,.19,iron)
        for(let n=0;n<12;n++){
          const u=(n-5.5)*.2,h=Math.sqrt(1.21**2-u*u)
          add(x+u,0,y+3.29+h*.27,.2,1.38-h*.54,.29,cream)
        }
      }
      wall(k*(half+8.54)/2,0,half-8.54,.42,y,H,cream)
    }
  }
  wall(0,0,2.48,.1,2.76,1.53,'glass')
  wall(0,0,2.48,.38,4.29,.83,cream)
  wall(0,0,2.68,.1,H,H,'glass')
  for(const x of [-1.26,1.26,0])add(x,0,H*1.5,.13,H,.22,iron)
  // Square off the tile's sub-metre skew against the facade. The
  // soffit, trim and elevation are estimates, clear of the 2.76 m doors.
  const left=hood?Math.min(...hood.map(v=>v[0])):-2.25
  const right=hood?Math.max(...hood.map(v=>v[0])):2.25
  const reach=hood?Math.max(...hood.map(v=>v[1])):2.2
  const middle=(left+right)/2,width=right-left
  add(middle,-reach/2,3.41,width,.18,reach,iron,true)
  add(middle,-reach/2,3.52,width-.2,.04,reach-.2,gold)
  for(const k of sides)add(middle+k*(width/2-.48),-reach/2,3.21,.14,.22,reach-.08,gold)
  for(const k of sides)for(const f of plans){
    f.footprints.push({kind:'partition',points:[[k*1.38,-22],[k*1.5,-22],[k*1.5,-24.55],[k*1.38,-24.55]]})
  }
  for(const f of plans){
    for(const k of sides)f.footprints.push({kind:'partition',points:[[k*.78,-21.93],[k*1.44,-21.93],[k*1.44,-21.96],[k*.78,-21.96]]})
    f.footprints.push({kind:'partition',points:[[-1.4,-24.55],[1.4,-24.55],[1.4,-24.43],[-1.4,-24.43]]})
  }
  for(const k of sides)obstacles.push([k*1.44,0,-23.275,.12,H+3.65,2.55],[k*1.11,0,-21.945,.66,H+3.65,.03])
  obstacles.push([0,0,-24.49,2.8,H+3.65,.12])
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
      const {x,z}=pose(p,p.opening<0?-1:1)
      snapshot.push([x,0,z,p.t,2.76,p.w])
    }
    return snapshot
  }
  function liveLeaf(p){
    const co=Math.abs(Math.cos(p.a)),si=Math.abs(Math.sin(p.a))
    obstacles.push([p.x,0,p.z,p.w*co+p.t*si,2.76,p.t*co+p.w*si])
  }
  // Initialization checks a stationary rectangle, not a swept capsule.
  // A player already tangent to a corner must not trigger a new pose.
  function clearPose(p,x,z,fraction){
    const q=pose(p,fraction),c=Math.cos(q.a),s=Math.sin(q.a)
    const a=x-q.x,b=z-q.z
    const dx=Math.max(0,Math.abs(a*c-b*s)-p.w/2)
    const dz=Math.max(0,Math.abs(a*s+b*c)-p.t/2)
    return Math.hypot(dx,dz)+1e-7>=(G.player?.shape?.r??.4)
  }
  // In hinge coordinates u points to the closed tip, v to the sidewalk.
  // The rotating centre line sweeps a circular sector. Its nearest point
  // lies on a radial edge or the ray toward the player. Inflate by the
  // frame half-thickness as well as the body radius, including at the tip.
  function clearSweep(p,x,z,from,to){
    const u=p.k*(p.hinge-x),v=z
    const radius=(G.player?.shape?.r??.4)+p.t/2+.005
    const lo=Math.min(from,to)*Math.PI/2,hi=Math.max(from,to)*Math.PI/2
    const bearing=Math.atan2(v,u)
    if(bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>p.w+radius
    function clearEdge(theta){
      const c=Math.cos(theta),s=Math.sin(theta)
      const along=Math.min(p.w,Math.max(0,u*c+v*s))
      return Math.hypot(u-along*c,v-along*s)>radius
    }
    return clearEdge(lo)&&clearEdge(hi)
  }
  function update(){
    const player=G.player?.pos,now=performance.now()
    if(!player||!origin||now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const y=player.y-origin.y-floor
    const overlaps=y+.16<2.76&&y+1.85>0
    const near=overlaps&&Math.abs(x)<2.45&&Math.abs(z)<3.7
    const step=Math.min(100,now-last)*.004
    last=now
    let moved=false
    for(const p of leaves){
      const goal=near?(p.opening<0?-1:1):0
      if(goal===p.opening)continue
      const next=p.opening+Math.max(-step,Math.min(step,goal-p.opening))
      if(overlaps&&!clearSweep(p,x,z,p.opening,goal))continue
      p.opening=next
      moved=true
    }
    if(!moved)return
    obstacles.length=fixed
    for(const p of leaves){
      Object.assign(p,pose(p,p.opening))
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
    return Math.abs(a*co-b*si)<p.w/2+(p.hinge==null?0:1e-9)&&Math.abs(a*si+b*co)<p.t/2
  }
  const corners=plans.flatMap(f=>f.rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z),
    world(r.x,r.z+r.d),world(r.x+r.w,r.z+r.d)]))
  const xx=corners.map(p=>p[0]),zz=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)}
  const art={id,door,paved,floorMapBounds,entryId:id+'-main',approach:6,pitch:-.13,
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
      const footY=feet(),y=at(x,z,footY)
      // An exterior probe can sample sidewalk grade from the Drawing Room.
      // Require both the sampled floor and the player to intersect the leaves.
      const atEntry=y!=null&&y<H/2&&footY+.16<2.76&&footY+1.85>0
      // Outside the sill at() returns grade even for a probe through the
      // Drawing Room glazing. Use the actual body at the facade. Preserve
      // the sampled tread height for contacts on the interior stair.
      const body=z>=0?footY:y
      if(atEntry&&leaves.some(p=>matches(p,x,z)))return true
      if(body!=null&&contacts.some(p=>!p.stair&&
        p.y-p.h/2<body+1.85&&p.y+p.h/2>body+.16&&matches(p,x,z)))return true
      if(y!=null)return false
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
      const f=riding??(Math.abs(x)<2&&d>=start&&d<end?(d>=resume?two:one):(h>H/2?two:one))
      const room=locate(f,x,z)
      if(!room)return
      return {name,plans,id:f.id,room:room.name||('Level '+f.id+' lobby'),x,z,
        liftStops:()=>car?.stops()??[],planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground;origin=offset
      const street=ground(...world(0,6))
      floor=street+.11
      for(const a of [-3,0,3])for(let n=0;n<=12;n++){
        floor=Math.max(floor,ground(...world(a,n*.5))+.1)
      }
      for(let n=0;n<12;n++){
        const h=(n+.5)/12
        grades[n]=Math.max((street+.1-floor)*h,...[-3,0,3].map(a=>ground(...world(a,h*6))+.08-floor))
      }
      bindVisitSlab(ground,parent,[dx,dz,c,s],[[-9,9,0,22],[-1.5,1.5,22,24.55]])
      if(!store)return
      function hit(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle+(p.a||0),
          y-p.h/2,y+p.h/2,'wall',extra))
      }
      for(const p of contacts)hit(p,p.stair?{stair:true}:{noGrip:true})
      for(let n=0;n<12;n++)hit({x:0,z:(n+.5)/2,y:grades[n]-.12,w:6,h:.24,t:.5},{stair:true})
      mount={hit}
      const upper=Math.max(.1,b.base+b.height-floor-2*H)
      hit({x:0,z:0,y:2*H+upper/2,w:half*2,h:upper,t:.22},{noGrip:true})
      // Preserve a safe pose across streaming. Never force the outward
      // position onto somebody standing beside the hinge. If the body
      // straddles BOTH end poses at initial mount, tuck just that panel
      // into the empty vestibule until the approach clears.
      const player=G.player?.pos
      const y=feet()
      if(player&&y+.16<2.76&&y+1.85>0){
        const [x,z]=local(player.x-offset.x,player.z-offset.z)
        for(const p of leaves){
          if(clearPose(p,x,z,p.opening))continue
          if(clearPose(p,x,z,1))p.opening=1
          else if(clearPose(p,x,z,0))p.opening=0
          else if(clearPose(p,x,z,-1))p.opening=-1
        }
      }
      obstacles.length=fixed
      for(const p of leaves){
        Object.assign(p,pose(p,p.opening))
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
      for(let n=0;n<12;n++)
        draw(0,(grades[n]??0)-.12,(n+.5)/2,6,.24,.5,n%2?'#bbb5ae':'#bfbab3')
      const tall=top-base
      if(tall>2*H){
        const courses=Math.max(1,Math.round((tall-2*H)/3.46)),pitch=(tall-2*H)/courses
        draw(0,2*H+(tall-2*H)/2,0,2*half,tall-2*H,.22,'#a67752')
        for(let j=0;j<courses;j++){
          const y=2*H+j*pitch
          draw(0,y+.13,.18,2*half,.25,.24,'#cfab7d')
          for(let n=-4;n<=4;n++){
            const x=n*half/4.7
            draw(x,y+pitch*.55,.147,1.66,pitch*.65,.068,'#283941')
            draw(x,y+pitch*.55,.207,.074,pitch*.65,.054,gold)
            draw(x,y+pitch*.20,.23,1.93,.14,.28,cream)
            for(const k of sides)draw(x+k*.93,y+pitch*.55,.19,.16,pitch*.68,.17,'#d4ae7c')
          }
        }
      }
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      if(origin&&mount){
        const anchor=origin
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:middle,z:reach/2,w:width,t:reach,bottom:-.4,top:3.54},{x:0,z:-11,w:18,t:22,bottom:-.2,top:H*2},{x:0,z:-23.275,w:3,t:2.55,bottom:-.2,top:H*2}])
        for(const [x,d,y,k] of benches){
          const [u,v]=world(x,-d)
          const access={get inside(){
            const actor=G.player,p=actor?.pos
            if(!p||Math.abs(p.y-anchor.y-base-y)>.2)return false
            const [a,z]=local(p.x-anchor.x,p.z-anchor.z),ahead=k*(x-a)
            if(!locate(y?two:one,a,z)||Math.abs(z+d)>1.16||ahead<-.03||ahead>1.5)return false
            return !!actor.seat?.bench||ahead>=.34+(actor.shape?.r??.4)
          }}
          addBench(parent,new T.Matrix4().makeRotationY(angle-k*Math.PI/2).setPosition(u,base+y,v),anchor,access)
        }
        const contact=(x,z,w,t,y,h)=>mount.hit({x,z,w,t,y:y+h/2,h},{noGrip:true})
        const box=(x,y,z,w,h,t,color)=>draw(x,y,z,w,h,t,color)
        const lower=feet()<H/2
        const lift=installLifts({T,root,base:origin.y+base,plans,box,zone(){},
          wall(x,y,z,w,h,t,color){box(x,y+h/2,z,w,h,t,color);contact(x,z,w,t,y,h)},
          stone:0xb1b7be,oak:0x919da6,brass:0xadb5ba,
          liftBanks:[{id:shaft,xs:[0],z:-back,dir:1,name,
            levels:lower?['1','2']:['2','1'],labels:{1:'Michigan Avenue',2:'Drawing Room'}}]})
        lift.bind((x,z)=>contact(x,z,1.56,.1,-.2,H+3.7))
        car?.dispose();car=lift
        function detach(){
          covers.delete(root)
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
      for(const n of [0,6,8,9,14]){
        const light=new T.PointLight(n>=8?0xffc785:0xfff6ea,66,12,2)
        light.position.set(...lights[n].position);root.add(light)
      }
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      return true
    }}
  return art
}
