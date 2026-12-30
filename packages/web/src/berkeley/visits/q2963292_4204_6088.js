// map-ref: q2963292-wacker
// Chicago Architecture Center · public concourse only. 2026-12-28.
// https://www.architecture.org/visit-the-center (CAC24_Floor_Plan_Website p1,
// 2024 plan, north up). Wacker entrance west of box office, orientation to
// east, south beside store, east to model. No stairs on this route.
// https://stonerealestate.com/wp-content/uploads/2016/11/Toolbox-111-E-Wacker-brochure.pdf p4
// https://openhousechicago.org/sites/site/chicago-architecture-center/ street facade
// https://www.architecturaldigest.com/story/chicago-architecture-center-mies-van-der-rohe-building
// 2018 ticket desk and coffer photos. No Street View pass.
// https://www.architecture.org/visit-the-center/exhibitions/chicago-city-model-experience
// Model is an abbreviated static study, not the 4000+ objects or show.
// OpenFreeMap 20261220_080001_pt 14/4204/6088, OSM contributors.
// Tower feature 1447101890, CAC POI 64239528981 at (621,3572).
// Estimate 9.2 of 85 tile units from NW corner for Wacker threshold.
// Diagram-scaled public subset, widened passage, squared gallery limits.
// Fixtures, planting, seating, elevation rhythm and grades estimated.
// Pedway, garage, toilets, offices, lifts, stair and upper gallery
// outside visit. Existing tower perimeter and height retained.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q2963292',name='Chicago Architecture Center'
const angle=Math.atan2(-1,-85),c=Math.cos(angle),s=Math.sin(angle)
const iron='#242832',red='#c92b31',cream='#fff5df',oak='#b88759',slate='#41474b'
const sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6088)return
  const [dx,dz]=frame.position(41.8880660297541,-87.6237655878067)
  const unit=frame.span/4096
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  const shell=[[670,3558],[673,3747],[588,3748],[585,3559]]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-dx,b.z-dz)>60)continue
    const r=b.rim[0]
    if(r.length!==4||!shell.every(([u,v])=>r.some(([x,z])=>
      Math.hypot(x-dx-(u-594.2)*unit,z-dz-(v-3559+9.2/85)*unit)<.14)))continue
    if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    const rings=b.rim.map(a=>a.map(p=>local(...p))),rim=rings[0]
    const edge=rim.findIndex((p,i)=>Math.abs(p[1])<.16&&Math.abs(rim[(i+1)%4][1])<.16)
    if(edge<0)return
    const art=concourse(world,local,rings,edge)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,colour:iron,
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
  const rim=rings[0],east=Math.min(...rim.map(p=>p[0])),west=Math.max(...rim.map(p=>p[0]))
  const plan={building:id,id:'1',floorLabel:'Concourse',y:0,revision:2,estimated:true,
    partial:true,mapOrigin:'generated-collision',source:'https://www.architecture.org/visit-the-center',
    rooms:[],features:[{id:id+'-main',kind:'exit',name:'East Wacker Drive',x:0,z:0,
      publicEntry:true,outdoors:true,to:[]}],doors:[[0,0,2.4,0]],windows:[],footprints:[],furniture:[]}
  const plans=[plan],pieces=[],contacts=[],panes=[],lights=[],leaves=[],obstacles=[],benches=[]
  function room(id,a,b,start,end,name){
    plan.rooms.push({id,x:a,z:-end,w:b-a,d:end-start,name,kind:'hall'})
  }
  room('welcome',-22.7,3.8,0,9.2,'Box Office & Orientation')
  room('passage',-16.2,-14,9.2,22,'')
  // CAC24 concourse. Extend the pedestrian spine into the retail floor.
  // Retain the two clear mouths in both directions, without exit pins.
  const front=11.1,rear=20.1,storeWall=-4
  room('store',-14,storeWall,9.2,22,'CAC Design Store')
  plan.doors.push([-15.1,-9.2,2.02,0],[-15.1,-22,2.02,0],
    [-14,-(front+rear)/2,0,rear-front])
  room('gallery',-32.9,-13.4,22,31.5,'Chicago Gallery')
  room('model',-32.9,-18.7,17.4,22,'')
  room('alcove',-22,-13.4,31.5,34.2,'')
  const locate=(f,x,z)=>f.rooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  let floor,terrain,origin,last=0,open=0
  const approach=(x,z)=>Math.abs(x)<=3.5&&z>=0&&z<=8
  const paved=(a,b)=>{
    const [x,z]=local(a,b)
    return approach(x,z)||!!locate(plan,x,z)
  }
  function at(x,z){
    if(rings.slice(1).some(r=>inside(r,x,z)))return
    if(locate(plan,x,z))return 0
    if(approach(x,z))return grade(z)
  }
  const grades=[]
  function grade(z){return grades[Math.min(15,Math.floor(z*2))]??0}
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)contacts.push(p)
    return p
  }
  const wall=(x,d,w,t,color=cream,h=4.45)=>add(x,d,h/2,w,h,t,color,true)
  const span=(a,b,d,color)=>wall((a+b)/2,d,b-a,.18,color)
  const side=(x,a,b,color)=>wall(x,(a+b)/2,.18,b-a,color)
  for(const r of plan.rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2
    add(x,d,-.21,r.w,.42,r.d,r.id==='store'?'#37373b':d>16?'#676667':'#c9bdac')
    add(x,d,4.56,r.w,.22,r.d,d>16?iron:'#b7ada2',true)
    for(let u=1;u<r.w;u+=1.5)add(r.x+u,d,.003,.012,.006,r.d,slate)
    for(let v=1;v<r.d;v+=1.5)add(x,-r.z-v,.004,r.w,.008,.012,slate)
  }
  side(3.8,0,9.2,slate);side(-22.7,0,9.2)
  span(-14,3.8,9.2,red);span(-22.7,-16.2,9.2)
  side(-14,9.29,front,red);side(-14,rear,21.91,red)
  side(-16.2,9.2,22)
  side(storeWall,9.29,21.91,red)
  span(-13.4,storeWall,22,iron)
  // Shop & Support. A continuous open front, with no new tower exit.
  // White shelf banks and wood service counter, dark carpet and track
  // heads after the CAC visitor photos and ARCHITECT's 2018 shop view.
  const white='#ecebe4',ink='#172639',palette=[red,ink,cream,'#d8a336','#608b88']
  add(-14,(front+rear)/2,3.95,.18,1,rear-front,red)
  for(const sideD of [9.52,21.68]){
    wall(-9,sideD,7,.44,white,2.25)
    const dir=sideD<15?1:-1
    for(let j=0;j<4;j++){
      const h=.35+j*.47
      add(-9,sideD+dir*.31,h,7,.052,.18,white)
      for(let i=0;i<10;i++){
        const a=-11.97+i*.66,y=.21+.055*((j+i)%4)
        add(a,sideD+dir*.305,h+.026+y/2,.47,y,.16,palette[(i+3*j)%5])
        add(a,sideD+dir*.39,h+.093,.29,.024,.009,j%2?ink:white)
      }
    }
    // Shelf projections end flush with the face used by the walker.
    contacts.push({x:-9,z:-(sideD+dir*.31),y:1.125,w:7,h:2.25,t:.18})
  }
  wall(-5.99,15.6,.92,4.1,oak,1.02)
  add(-5.99,15.6,1.06,.92,.08,4.1,white)
  for(const d of [14.6,16.6]){
    add(-5.9,d,1.19,.14,.18,.32,iron)
    add(-5.9,d,1.39,.075,.29,.51,ink)
    add(-5.943,d,1.39,.01,.23,.46,'#6397a3')
  }
  // Display tables opposite the till. Keep the glass contact exactly on
  // the transparent front, clear of the through aisle.
  for(const d of [12.9,18.3]){
    wall(-10.34,d,2.18,1.22,white,.83)
    add(-10.34,d,.855,2.18,.05,1.22,ink)
    for(let i=-2;i<=2;i++){
      const x=-10.34+i*.38
      if(d<15){
        for(let j=0;j<3;j++)add(x,d,.908+j*.056,.32,.056,.51,palette[(i+j+2)%5])
      }else{
        const h=[.26,.39,.56,.31,.19][i+2]
        add(x,d,.88+h/2,.24,h,.24,white)
        add(x,d,.88+h+.034,.15,.068,.16,white)
      }
    }
    if(d>15){
      for(const k of sides){
        add(-10.34,d+k*.595,1.25,2.18,.74,.03,'glass',true)
        add(-10.34+k*1.075,d,1.25,.03,.74,1.16,'glass',true)
      }
      add(-10.34,d,1.635,2.18,.03,1.22,'glass',true)
    }
  }
  for(let i=0;i<5;i++)add(-13+i*2,15.6,4.24,.11,.42,12.6,slate)
  for(let i=0;i<6;i++)add(-9,10.4+i*2.08,4.18,9.8,.22,.1,slate)
  span(-14,-13.4,22);span(-18.7,-16.2,22)
  side(-13.4,22,34.2,slate);span(-22,-13.4,34.2,slate)
  side(-22,31.5,34.2,slate);span(-32.9,-22,31.5,iron)
  side(-32.9,17.4,31.5,iron);span(-32.9,-18.7,17.4,iron)
  side(-18.7,17.4,22,slate)
  // West-facing end of the lobby is the donor wall.
  for(let j=0;j<10;j++)add(3.68,1+j*.8,1.67,.04,1.74,.74,j%2?'#9f9488':'#baa98d')
  wall(-6.4,6.65,7.5,1,cream,1.06)
  add(-6.4,6.65,1.09,7.63,.06,1.14,slate)
  for(const x of [-9,-6.4,-3.8]){
    add(x,9.04,2.73,2.33,1.31,.12,iron)
    add(x,8.96,2.73,2.21,1.17,.05,'#45586c')
    for(let j=0;j<4;j++)add(x-.15,8.92,3.06-j*.2,1.52-j*.13,.034,.015,j?cream:red)
    add(x,6.9,1.33,.59,.42,.13,iron)
  }
  for(let j=0;j<11;j++)add(-22.62+j*2.55,4.6,4.27,.17,.36,9.2,slate)
  for(let j=0;j<5;j++)add(-9.45,.25+j*2.15,4.24,26.5,.42,.16,slate)
  for(const [x,d] of [[-19.3,7.7],[-18,32.95]]){
    benches.push([x,d])
    add(x,d,.47,2.78,.1,.64,oak,true)
    for(const k of sides)add(x+k*1.08,d,.21,.12,.42,.54,iron,true)
  }
  // Low city table and two information terminals. The viewing aisle
  // on its west side remains continuous from the passage.
  wall(-29,23.5,6.9,8.2,slate,.84)
  add(-29,23.5,.87,6.96,.06,8.26,'#cecaca')
  for(const d of [20.8,26.2]){
    wall(-25,d,.48,.65,iron,1.04)
    add(-25,d,1.07,.66,.075,.48,'#397391')
  }
  for(const [x,d] of [[0,3],[-6,4],[-13,4],[-19,4],[-15.1,12],[-15.1,18],
    [-17,25],[-22,25],[-29,21],[-29,26],[0,-1.2],[-10.34,12.9],[-6,15.6],[-10.34,18.3]]){
    const y=d<0?3.12:3.91
    lights.push({position:[x,y,-d],floorId:'1'})
    add(x,d,y+.08,1.07,.14,.32,iron)
    add(x,d,y,1,.06,.25,LANTERN)
  }
  // Raised lettering along the black transom, facing Wacker.
  const type={C:[15,16,16,16,16,16,15],H:[17,17,17,31,17,17,17],
    I:[7,2,2,2,2,2,7],A:[14,17,17,31,17,17,17],G:[15,16,16,23,17,17,15],
    O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],
    E:[31,16,16,30,16,16,31],U:[17,17,17,17,17,17,14],N:[17,25,25,21,19,19,17]}
  const title='CHICAGO ARCHITECTURE CENTER'
  add(-7.8,-.23,4.68,14.8,.85,.17,iron)
  for(let i=0;i<title.length;i++)type[title[i]]?.forEach((row,j)=>{
    for(let n=0;n<5;n++)if(row&(16>>n))
      add(-14.36+i*.49+n*.075,-.335,4.91-j*.077,.076,.078,.04,cream)
  })
  const planting=[]
  for(const k of sides){
    leaves.push({k,hinge:k*1.2,x:k*.6,z:0,a:0,w:1.2,t:.07})
    wall(k*1.26,0,.12,.22,iron)
    for(let j=0;j<2;j++){
      const x=k*3.04,d=-2.1-j*3.6
      const start=pieces.length
      wall(x,d,.75,1.75,slate,.57)
      for(let m=-2;m<=2;m++)add(x,d+.3*m,.72,.63,.3+.09*Math.cos(m),.31,'#58744d')
      for(const item of pieces.slice(start))planting.push([item,item.y])
    }
  }
  add(0,0,2.84,2.4,.16,.23,iron,true)
  add(0,0,3.69,2.4,1.54,.07,'glass',true)
  add(0,-1,3.33,5,.21,2.24,iron,true)
  add(0,-2.13,3.33,5,.12,.04,red)
  for(const [a,b] of [[-22.7,-1.32],[1.32,west]]){
    const count=Math.ceil((b-a)/1.8),step=(b-a)/count
    for(let j=0;j<count;j++){
      const u=a+j*step
      wall(u+.04,0,.08,.19,iron)
      wall(u+.04+step/2,0,step-.08,.065,'glass')
    }
    add((a+b)/2,0,2.84,b-a,.11,.17,iron)
  }
  span(east,-22.7,0,slate)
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
      const y=at((a+b)/2,(u+v)/2)??f.y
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
    tickEntry:update,splitContact:i=>i===edge,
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
      const [x,z]=local(px,pz),h=at(x,z)
      if(h==null||z>=-.1)return
      const delta=y+terrain(dx,dz)-floor-h
      if(delta<-.65||delta>2.8)return
      const f=plan
      const room=locate(f,x,z)
      if(!room)return
      return {name,plans,id:f.id,room:room.name||(room.id==='passage'?'Concourse':'Chicago Gallery'),x,z,
        planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      // One continuous interior datum. Sample the actual room union, not the
      // tower roof. The same 16 sidewalk bands feed drawing and foot contacts.
      const street=ground(...world(0,8))
      floor=street+.06
      for(const r of plan.rooms)for(let x=r.x;x<=r.x+r.w;x+=.9)
        for(let z=r.z;z<=r.z+r.d;z+=.9)floor=Math.max(floor,ground(...world(x,z))+.1)
      for(let n=0;n<16;n++){
        const z=(n+.5)/2
        grades[n]=Math.max((street+.035-floor)*Math.max(0,(n-3)/12),
          ...[-3,-1,0,1,3].map(x=>ground(...world(x,z))+.035-floor))
      }
      const approachHeight=n=>grades[n]??0
      for(const [p,y] of planting)p.y=y+approachHeight(Math.floor(2*p.z))
      if(!store)return
      function hit(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle+(p.a||0),
          y-p.h/2,y+p.h/2,'wall',extra))
      }
      for(const p of contacts)hit(p,p.stair?{stair:true}:{noGrip:true})
      for(let n=0;n<16;n++)hit({x:0,z:(n+.5)/2,y:grades[n]-.12,w:7,h:.24,t:.5},{stair:true})
      const upper=Math.max(.1,b.base+b.height-floor-4.45)
      hit({x:(east+west)/2,z:0,y:4.45+upper/2,w:west-east,h:upper,t:.22},{noGrip:true})
      // Do not remount a closed pair around someone crossing the sill.
      const player=G.player?.pos
      if(player&&Math.abs(player.y-offset.y-floor)<2.4){
        const [x,z]=local(player.x-offset.x,player.z-offset.z)
        if(Math.abs(x)<1.6&&Math.abs(z)<1.65)open=1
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
      // Preserve the original top and side faces. Replace only the front
      // edge with continuous dark curtain wall above the visitor glazing.
      const height=top-base-4.45,width=west-east,middle=(east+west)/2
      if(height>0){
        draw(middle,4.45+height/2,0,width,height,.2,'#395161')
        const count=Math.max(1,Math.round(height/3.68))
        for(let j=0;j<count;j++)draw(middle,4.45+j*height/count,.14,width,.61,.12,iron)
        for(let j=0;j<=24;j++)draw(east+j*width/24,4.45+height/2,.22,.094,height,.2,iron)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      cityModel(T,root)
      if(origin)for(const [x,d] of benches){
        const [u,v]=world(x,-d)
        // Reach from the open north side only. The gallery seat faces
        // across the alcove seam, so permit the contiguous gallery too.
        const anchor=origin
        const access={get inside(){
          const player=G.player,p=player?.pos
          if(!p||Math.abs(p.y-anchor.y-base)>.18)return false
          const [a,z]=local(p.x-anchor.x,p.z-anchor.z)
          const ahead=z+d,r=locate(plan,a,z)
          if(!r||Math.abs(a-x)>1.16||ahead>1.55||ahead<-.01)return false
          if(d<9?r.id!=='welcome':r.id!=='alcove'&&r.id!=='gallery')return false
          return !!player.seat?.bench||ahead>=.32+(player.shape?.r??.4)-.015
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,base,v),anchor,access)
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
      for(const n of [1,5,7,9,11,13]){
        const light=new T.PointLight(n===9?0xc6e9ff:0xffe1b3,43,10,2)
        light.position.set(...lights[n].position);light.position.y-=.055;root.add(light)
      }
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      return true
    }}
  return art
}

// Chicago City Model Experience · original static light study, December 2026.
// https://www.architecture.org/visit-the-center/exhibitions/chicago-city-model-experience
// CAC describes >4000 buildings, film, lighting, search and projection.
// https://www.choosechicago.com/articles/holidays/chicago-holiday-tours/
// James Steinkamp/CAC installation view: blue lake, luminous streets,
// large title behind white relief. See also the visitor angle at
// https://www.holidayinnclub.com/blog/chicago-museums
// https://www.architectmagazine.com/design/chicago-architecture-foundation-unveils-scale-model-of-city_o/
// 2009 predecessor at 1:600. Here the crop, orientation, lots, setbacks,
// tower profiles and vertical emphasis are interpretive. No CAC media,
// film timing or kiosk interaction. Coordinates in table metres east/south.
function cityModel(T,root){
  const atlas=document.createElement('canvas')
  atlas.width=1536;atlas.height=2048
  const g=atlas.getContext('2d')
  const branches=[
    [[-3.6,-2.85],[-2.49,-1.67],[-2.03,-1.45],[-1.14,-.35],[-1.08,-.11]],
    [[-1.08,-.11],[-1.03,.9],[-1.22,1.89],[-1.48,2.23],[-1.63,3.03],[-2.51,4.3]],
    [[-1.08,-.11],[-.6,-.18],[.18,-.22],[.66,-.28],[1.26,-.47],[3.58,-.55]]
  ]
  const shore=[[1.46,-4.15],[1.67,-3.24],[2.04,-2.79],[2.17,-1.88],
    [2.78,-1.6],[2.85,-.68],[2.59,-.29],[2.66,.42],[2.19,.76],
    [2.08,2.83],[2.5,3.38],[2.41,4.15]]
  function bank(points,u,axis){
    let i=1
    while(i<points.length-1&&points[i][axis]<u)i++
    const a=points[i-1],b=points[i]
    return a[1-axis]+(b[1-axis]-a[1-axis])*(u-a[axis])/(b[axis]-a[axis])
  }
  function line(path,color,width){
    g.beginPath()
    for(const [x,y] of path)g.lineTo(x,y)
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  g.save()
  g.beginPath();g.rect(0,0,1536,1536);g.clip()
  g.translate(768,768);g.scale(1536/6.94,1536/8.24)
  g.fillStyle='#58779b';g.fillRect(-3.5,-4.2,7,8.4)
  g.fillStyle='#2c977f';g.fillRect(1.07,.35,1.74,2.79)
  for(let i=-18;i<=18;i++){
    const a=i*.24
    for(const path of [[[a,-4.2],[a,4.2]],[[-3.5,a],[3.5,a]]]){
      line(path,'#162d51',.034)
      line(path,i%4?'#95c5dc':'#ffd15f',i%4 ? .009 : .019)
    }
  }
  g.beginPath()
  for(const [x,y] of shore)g.lineTo(x,y)
  g.lineTo(3.6,4.2);g.lineTo(3.6,-4.2);g.closePath()
  g.fillStyle='#0966bd';g.fill()
  line(shore,'#79fcfc',.042)
  line([[2.77,-1.39],[3.43,-1.44]],'#e9e4c6',.095)
  for(const path of branches){
    line(path,'#a3fbff',.166);line(path,'#037fdc',.13);line(path,'#16b9ee',.062)
  }
  // Elevated Loop and a northbound string of station lights.
  line([[-.31,.09],[.58,.09],[.58,1.79],[-.31,1.79],[-.31,.09],[-.31,-2.59]],'#ffad39',.028)
  for(let i=-10;i<=7;i++){
    g.fillStyle='#fffda0';g.fillRect(-.338,i*.24,.056,.05)
  }
  g.restore()
  const dusk=g.createLinearGradient(0,1536,0,2048)
  dusk.addColorStop(0,'#0d1e49');dusk.addColorStop(.75,'#346eb1');dusk.addColorStop(1,'#82cbe5')
  g.fillStyle=dusk;g.fillRect(0,1536,1536,512)
  g.textAlign='center';g.fillStyle='#fff6d8';g.font='bold 172px sans-serif'
  g.fillText('CHICAGO',768,1745)
  g.font='54px sans-serif';g.fillText('C I T Y   O F   A R C H I T E C T U R E',768,1830)
  // Reuse a single atlas and mesh for the projection, model, side map and terminals.
  const verts=[],uv=[]
  function surface(a,b,c,d,top,bottom){
    for(const i of [0,1,2,0,2,3]){
      verts.push(...[a,b,c,d][i])
      uv.push(i===0||i===3?0:1,1-(i<2?top:bottom)/2048)
    }
  }
  function topMap(x,y,z,w,t){
    surface([x+w/2,y,z+t/2],[x-w/2,y,z+t/2],[x-w/2,y,z-t/2],[x+w/2,y,z-t/2],1,1535)
  }
  topMap(-29,.904,-23.5,6.94,8.24)
  for(const d of [20.8,26.2])topMap(-25,1.112,-d,.63,.45)
  surface([-32.79,4.05,-18.6],[-32.79,4.05,-28.4],[-32.79,.79,-28.4],[-32.79,.79,-18.6],1538,2046)
  surface([-29.4,3.75,-31.38],[-26.6,3.75,-31.38],[-26.6,.49,-31.38],[-29.4,.49,-31.38],1,1535)
  let seed=1871
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const boxes=[],round=[],reserved=[]
  const ivory=0xfff8dc,ice=0xc6eaff,gold=0xffcf5c,teal=0x5ae0f1
  function mass(x,z,y,w,t,h,color=ivory,batch=boxes,roll=0){
    const matrix=new T.Matrix4().makeRotationX(roll)
    matrix.scale(new T.Vector3(w,h,t))
    matrix.setPosition(-29-x,.905+y+h/2,-23.5-z)
    batch.push([matrix,color])
  }
  function tower(x,z,r){reserved.push([x,z,r])}
  // Willis Tower's nine tubes terminate at five heights.
  tower(-.47,1.43,.19)
  ;[.49,.92,.71,.92,1.07,1.07,.71,.92,.49].forEach((h,i)=>{
    const x=-.47+(i%3-1)*.074,z=1.43+(Math.floor(i/3)-1)*.074
    mass(x,z,0,.073,.073,h,i%2?ice:ivory)
    if(h>1)mass(x,z,h,.009,.009,.23,gold)
  })
  // 875 North Michigan. Stepped taper, twin antennae and diagonal braces
  // on the face visible from the aisle.
  tower(1.29,-2.49,.17)
  for(let i=0;i<5;i++){
    const w=.165-i*.016
    mass(1.29,-2.49,i*.158,w,w,.158,ice)
    for(const k of [-1,1])mass(1.29-w/2-.003,-2.49,i*.158+.079-Math.hypot(w,.158)/2,
      .006,.008,Math.hypot(w,.158),0x466697,boxes,k*Math.atan(w/.158))
  }
  for(const k of [-1,1])mass(1.29,-2.49+k*.036,.79,.009,.009,.22,ivory)
  // Aon, the staggered St Regis volumes and Trump International.
  tower(1.56,.04,.15)
  mass(1.56,.04,0,.14,.14,.82,ivory)
  for(let j=-3;j<=3;j++)mass(1.487,.04+j*.019,0,.006,.006,.81,ice)
  tower(2.13,-.19,.19)
  for(let j=-1;j<=1;j++)for(let i=0;i<5+j*2;i++){
    const w=i%2 ? .078 : .093
    mass(2.13+j*.097,-.19,i*.115,w,w,.115,i%2?ice:teal)
  }
  tower(.77,-.55,.15)
  for(let i=0;i<4;i++)mass(.77+i*.009,-.55,i*.21,.212-.033*i,.17-.02*i,.21,ice,round)
  mass(.797,-.55,.84,.008,.008,.16,ivory)
  // Marina City, twin cylindrical parking decks and balcony bands.
  for(const x of [.27,.405]){
    tower(x,-.455,.09)
    mass(x,-.455,0,.084,.084,.395,ice,round)
    for(let j=0;j<16;j++)mass(x,-.455,.018+j*.024,.115,.115,.007,ivory,round)
  }
  // Decks across the south branch and the main stem.
  for(let i=0;i<10;i++){
    const y=.24*i
    mass(bank(branches[1],y,1),y,.004,.29,.043,.017,gold)
  }
  for(let i=-3;i<=9;i++){
    const x=.24*i
    mass(x,bank(branches[2],x,0),.004,.041,.26,.017,i%2?ivory:gold)
  }
  // Subdivide individual blocks into irregular lots, leaving the river
  // corridor, parks, streets and landmark reservations clear.
  let parcels=0
  for(let i=-14;i<14;i++)for(let j=-17;j<17;j++){
    const x0=i*.24,z0=j*.24
    const split=.064+random()*.08,rows=random()<.55?2:3
    for(let col=0;col<2;col++)for(let row=0;row<rows;row++){
      const w=(col ? .204-split : split)-.006,t=.204/rows-.006
      const x=x0+.021+(col?split:0)+w/2,z=z0+.021+row*.204/rows+t/2
      if(x+w/2>bank(shore,z,1)-.05||x>1&&z>.32&&z<3.2)continue
      const branch=z<-.11?branches[0]:branches[1]
      if(Math.abs(x-bank(branch,z,1))<.137+w/2||
        x> -1.17&&Math.abs(z-bank(branches[2],x,0))<.119+t/2)continue
      if(reserved.some(([a,b,r])=>Math.abs(x-a)<r+w/2&&Math.abs(z-b)<r+t/2))continue
      const core=Math.exp(-.55*((x-.24)**2+(z-.66)**2))
      const coast=Math.exp(-2*(x-1.41)**2)*Math.exp(-.37*(z+1.13)**2)
      const h=.018+random()*.045+random()**3*(.06+.43*core+.48*coast)
      const tint=random()<.055?gold:random()<.46?ivory:ice
      parcels++
      if(h<.12){mass(x,z,0,w,t,h,tint);continue}
      const podium=.04+random()*.038
      mass(x,z,0,w,t,podium,ivory)
      mass(x,z,podium,w*.82,t*.82,h-podium,tint)
      if(h>.24)mass(x,z,h,w*.54,t*.54,.028,ivory)
    }
  }
  // Bake directional shading into shared unit primitives. No per-lot mesh,
  // material, shadow pass, collision body or texture.
  function batch(geometry,items,name){
    const normal=geometry.getAttribute('normal'),colors=[]
    for(let i=0;i<normal.count;i++){
      const l=.63+.32*normal.getY(i)+.18*normal.getX(i)-.13*normal.getZ(i)
      colors.push(l*.91,l*.98,Math.min(1,l+.075))
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
    const mesh=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))
    })
    mesh.name=name;mesh.userData.parcels=parcels
    mesh.addEventListener('dispose',()=>{geometry.dispose();material.dispose()})
    root.add(mesh)
  }
  batch(new T.BoxGeometry(),boxes,'Loop and Near North · interpretive relief')
  batch(new T.CylinderGeometry(.5,.5,16),round,'River towers')
  const texture=new T.CanvasTexture(atlas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const projection=new T.Mesh(geometry,material)
  projection.name='Chicago City Model · static projection study'
  geometry.addEventListener('dispose',()=>{material.dispose();texture.dispose()})
  root.add(projection)
}
