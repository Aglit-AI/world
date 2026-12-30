// map-ref: chicago-exelon-northwest
// 201 East Randolph • NW Exelon Pavilion. OSM contributors via OpenFreeMap
// 20261227_080001_pt. Separate 5-point ring sharing one boundary with Harris.
// https://www.hbra-arch.com/projects/commercial/commercial_exelonpavilions.html
// Views 01,02,04 • north entry, west return, interior looking out to Randolph. 2008 High Performing Buildings p44 doorway.
// https://commons.wikimedia.org/wiki/File:Northwest_Pavilion.jpg
// https://upload.wikimedia.org/wikipedia/commons/b/b0/Inside_Exelon_Pavilion.jpg
// Mers & McGee, Spheres (2005). Optical study in the known glazed corner.
// CSA Partners, 03Exelon.pdf pp1–3, diagonal glazed public lobbies in section.
// Chicago Public Library Millennium Park Inc., Box 14 A32–36, 2003 finding aid.
// Historical route interpretation. Upper lounge placement, stair choice, runs
// and furniture inferred for play. No claim of present-day upstairs admission.
// No garage, management access or new outside exit. Aperture, grade, bay sizes,
// heights and fitout inferred from photos. Back limits bound the reconstruction.
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='chicago-exelon-northwest',name='Millennium Park Welcome Center'
const angle=Math.atan2(-1,-26),c=Math.cos(angle),s=Math.sin(angle)
const outline=[[864,465],[865,474],[839,474],[838,441],[864,440]]
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.88416178855933,-87.62238800525665)
  const unit=frame.span/4096
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  const found=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length===5&&outline.every(([u,v])=>r.some(([x,z])=>
      Math.hypot(x-dx-(u-851)*unit,z-dz-(v-440.5)*unit)<.14)))found.add(b)
  }
  if(found.size!==1)return
  const [b]=found
  if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
    b.residence||b.tiered||b.measured||b.rim.length!==1)return
  const ring=b.rim[0].map(p=>local(...p))
  const edge=ring.findIndex((p,i)=>Math.abs(p[1])<.15&&Math.abs(ring[(i+1)%5][1])<.15)
  if(edge<0)return
  // Only the exact party line with the separately authored theater. Never
  // infer a shared wall from an address or from proximity to the lobby.
  const point=([u,v])=>[dx+(u-851)*unit,dz+(v-440.5)*unit]
  const joint=outline.slice(0,2).map(point)
  function seam(r){
    const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.14
    return r.findIndex((p,i)=>joint.some((q,k)=>near(p,q)&&near(r[(i+1)%r.length],joint[1-k])))
  }
  let party=-1
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.campusArt?.id==='harris-theater-chicago'&&h.rim?.[0]?.length===16&&seam(h.rim[0])>=0)
      party=seam(b.rim[0])
  const art=pavilion(world,local,ring,edge,party)
  Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',height:Math.max(11.9,b.height),
    pitched:false,unknown:false,colour:'#252732',glass:'#536a78'})
  const prev=data.mask.paving,tree=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!prev?.(x,z)
  if(tree)data.treeFits=(x,z,r)=>!art.paved(x,z)&&tree(x,z,r)
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([x,z])=>!art.paved(x,z))
}

function pavilion(world,local,ring,edge,party){
  const [dx,dz]=world(0,0),entryId=id+'-main',leaf=1.04
  // Inset the hinge axis by 50 mm so even a fully open leaf misses
  // the fixed jamb. Keep a 12 mm meeting gap with the pair shut.
  const pivot=leaf-.05,panel=pivot-.006
  const door={id:entryId,x:dx,z:dz,normal:angle,length:2*leaf,width:2*leaf,primary:true}
  const w=Math.abs(ring[edge][0]),left=-2.14,depth=3.96,cut=w-3.65
  const ax=(cut+w)/2,az=-depth/2
  const end=ring.find(([x,z])=>x>w-.25&&z< -10)
  const run=(end?Math.hypot(end[0]-w,end[1]):14.7)/4
  const room={id:'welcome',kind:'hall',name:'Welcome Center',x:left,z:-depth,w:w-left,d:depth}
  const plan={id:'1',building:id,floorLabel:'Randolph Street',y:0,revision:4,estimated:true,partial:true,
    mapOrigin:'generated-collision',source:'https://www.hbra-arch.com/projects/commercial/commercial_exelonpavilions_04.jpg',
    rooms:[room],doors:[[0,0,2*leaf,0]],doorIds:[entryId],features:[
      {id:entryId,kind:'exit',name:'East Randolph Street · Turn left for outdoor seating',x:0,z:0,to:[],publicEntry:true,outdoors:true},
      {id:id+'-solar',kind:'art',name:'Solar energy display',x:-1.15,z:-2.55,to:[]},
      {id:id+'-spheres',kind:'art',name:'Spheres',x:ax,z:az,to:[]}],
    glazingLines:[[w*.4,0,w,0],[w,0,w+(end?end[0]-w:0)/4,-run]],windows:[],furniture:[],footprints:[]}
  // The service side of the ground foyer stays clear of the 556 display.
  // Use the solid middle of the mapped shell, outside both tall glazed corners.
  const axis=.78,width=2.1,L=axis-width/2,R=axis+width/2
  const rise=.16,step=.28,n=11,mid=depth+step*n,resume=mid+1.24
  const endRun=resume+n*step,level=rise*n*2,terraceDepth=14.66,side=-4.81
  const landing=(mid+resume)/2,center=(R+side)/2,back=(endRun+terraceDepth)/2
  const flightLights=[[axis,4.1,-5],[axis,5.48,-landing],[axis,6.63,-10],[center,8.4,-back]]
  const lounge={id:'terrace',name:'Terrace lounge',kind:'hall',x:side,z:-terraceDepth,w:R-side,d:terraceDepth-endRun}
  const stairRoom=(a,b)=>({id:'flight',kind:'stairs',name:'',x:L,z:-b,w:width,d:b-a})
  const upper={building:id,id:'2',floorLabel:'Park terrace',y:level,revision:3,estimated:true,partial:true,
    source:'https://www.csa-partners.com/wp-content/uploads/2020/10/03Exelon.pdf#page=2',
    mapOrigin:'generated-collision',rooms:[lounge,stairRoom(landing,endRun)],
    features:[],doors:[[axis,-endRun,width,0]],glazingLines:[],windows:[],footprints:[],furniture:[]}
  const link={kind:'stairs',id:id+'-terrace-steps',connectionId:id+'-terrace-steps',x:axis}
  plan.rooms.push(stairRoom(depth,landing))
  plan.doors.push([axis,-depth,width,0])
  plan.features.push({...link,name:'Terrace stair',z:-depth,to:['2'],flights:[{to:'2',runs:[
    [axis,-depth,axis,-mid,width,level/2],[axis,-mid,axis,-resume,width,0],
    [axis,-resume,axis,-endRun,width,level/2]]}]})
  upper.features.push({...link,name:'Randolph stair',z:-endRun,to:['1']})
  const plans=[plan,upper],obstacles=[],contacts=[],seats=[]
  const steps=[]
  for(let i=0;i<n;i++){
    steps.push([depth+step*i,step,rise*(i+1)])
  }
  steps.push([mid,resume-mid,level/2])
  for(let i=0;i<n;i++)steps.push([resume+step*i,step,rise*(n+i+1)])
  function route(x,z){
    const d=-z
    if(x>=side&&x<=R&&d>=endRun&&d<=terraceDepth)return level
    if(x<L||x>R||d<depth||d>=endRun)return
    if(d>=mid&&d<resume)return level/2
    const i=Math.min(n-1,Math.floor((d<mid?d-depth:d-resume)/step))
    return rise*(i+1+(d<mid?0:n))
  }
  // Four southern modules adjacent to the east service side. Read the
  // endpoints from the angled ring instead of flattening its joint.
  const south=ring.findIndex((p,i)=>Math.max(p[1],ring[(i+1)%5][1])< -14)
  const glassBay=(j,x,u)=>x<u?j<4:j>=6
  if(south>=0){
    const [x,z]=ring[south],[u,v]=ring[(south+1)%5]
    const X=Math.min(x,u),U=Math.max(x,u)
    upper.glazingLines.push([side,-terraceDepth,X+.4*(U-X),-terraceDepth])
  }
  let floor,terrain,origin,last=0
  const inHall=(x,z)=>x>=left&&x<=w&&z<=0&&z>=-depth
  const apron=(x,z)=>z>0&&z<=4&&Math.abs(x)<=2
  // Diego Ibarra Argelery, Northwest Pavilion, 10 Nov 2007, and HBRA
  // commercial_exelonpavilions_01.jpg. West side of the NW block, outside
  // the solar wall. Historic seating arrangement, estimated paving modules.
  // The park-side route returns around the corner to the ONE north door.
  const strip=w+.4,outer=w+5.4,seatLine=w+1.78
  const placeZ=Array.from({length:5},(_,j)=>-10.22-.82*j)
  const paving=[],garden=[]
  const zone=(x,z)=>z>=0&&z<=3.5&&x>=2&&x<=outer||
    z<0&&z>=-15&&x>=strip&&x<=outer
  function pavingBand(a,b,c,d){
    paving.push({x:(a+b)/2,z:(c+d)/2,w:b-a,t:d-c,y:0})
  }
  // Match the existing half-metre north apron strips at x=2.
  for(let j=0;j<7;j++){
    pavingBand(2,strip,j*.5,(j+1)*.5)
    pavingBand(strip,outer,j*.5,(j+1)*.5)
  }
  for(let j=0;j<15;j++)pavingBand(strip,outer,-j-1,-j)
  function walkBand(x,z){
    if(!zone(x,z))return
    const index=z>=0?Math.min(6,Math.floor(2*z))*2+(x<strip?0:1):14+Math.min(14,Math.floor(-z))
    return paving[index]
  }
  const seatsOutside=placeZ.map(z=>({x:seatLine,z,w:.72,t:.8,h:.96,y:0}))
  for(let i=0;i<15;i++)garden.push({x:w+.86,z:-i-.5,w:.92,t:1,h:.63,y:0})
  const streetObjects=[...garden,...seatsOutside]
  function paved(u,v){
    const [x,z]=local(u,v)
    return zone(x,z)||apron(x,z)||x>=-w&&x<=w&&z<=0&&z>=-15
  }
  function stop(x,z,width,t,h,y=0){
    contacts.push({x,z,w:width,t,y:y+h/2,h})
    obstacles.push([x,y,z,width,h,t])
  }
  for(const k of [-1,1])stop(k*(w+leaf)/2,0,w-leaf,.14,11.9)
  stop(0,0,2*leaf,.14,9.14,2.76)
  // District keeps the physical west edge and the three other non-entry runs.
  stop(left-.07,az,.14,depth,3)
  const returns=[[left,L],[R,w]]
  for(const [a,b] of returns)stop((a+b)/2,-depth-.07,b-a,.14,7.4)
  stop(axis,-depth+.065,width,.13,4.1,3)
  const shell=[]
  function partition(x,z,w,t,y,h){
    stop(x,z,w,t,h,y);shell.push([x,y+h/2,z,w,h,t])
  }
  for(const x of [L-.07,R+.07])partition(x,-(depth+endRun)/2,.14,endRun-depth,-.1,7.32)
  for(const x of [L+.0525,R-.0525])stop(x,-(depth+endRun)/2,.105,endRun-depth,5.1)
  partition((side+L)/2,-endRun+.07,L-side,.14,level-.22,6.76)
  for(const x of [side-.07,R+.07])partition(x,-back,.14,terraceDepth-endRun,level-.22,6.76)
  stop(center,-terraceDepth-.06,R-side,.12,6.54,level)
  const perchX=-2.92,perchZ=-endRun-.53
  stop(perchX,perchZ,1.84,.78,.52,level)
  upper.furniture.push([perchX,perchZ,1.84,.78])
  seats.push({x:perchX,z:perchZ,a:Math.PI,y:level})
  // The marked destination is the clear floor in front of the bench.
  upper.features.push({kind:'service',id:id+'-view',name:'Window seating',x:perchX,z:perchZ-1.17,to:[]})
  // Three curved banks with independent sit axes and rectangular seat envelopes.
  for(const [x,z,a] of [[ax,-.64,Math.PI],[w-.6,az,-Math.PI/2],[ax,-depth+.64,0]]){
    const across=a!==-Math.PI/2
    const width=across?1.84:.78,t=across ? .78 : 1.84
    seats.push({x,z,a})
    stop(x,z,width,t,.52)
    plan.furniture.push([x,z,width,t])
  }
  // Summer 2008 High Performing Buildings pp42,44. Historic visitor
  // display, inferred cabinet and placement on the low lobby return.
  const kiosk=-1.15,face=-depth+.32
  stop(kiosk,face-.16,1.27,.32,1.9)
  plan.furniture.push([kiosk,face-.16,1.27,.32])
  // Harris already provides a .18 m half-depth district wall. Retain a
  // sealed independent liner on our side for asynchronous cell unloads.
  let liner
  if(party>=0){
    const [x,z]=ring[party],[u,v]=ring[(party+1)%5]
    const len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    const nx=Math.sin(a),nz=Math.cos(a)
    const shift=((x+u)*nx+(z+v)*nz>0?-1:1)*.26
    liner={x:(x+u)/2+nx*shift,z:(z+v)/2+nz*shift,a,w:len,t:.12}
  }
  const leaves=[-1,1].map(k=>({k,opening:0,hinge:k*pivot,x:k*(pivot-panel/2),z:0,a:0,w:panel,t:.09}))
  // Same swept-sector and retained-pose policy as the Chicago Athletic Association.
  function pose(p,fraction){
    const a=p.k*fraction*Math.PI/2
    return {a,x:p.hinge-p.k*p.w/2*Math.cos(a),z:p.k*p.w/2*Math.sin(a)}
  }
  for(const k of [-1,1])stop(k*(leaf+.15),.47,.13,.84,2.9)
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
      // Close approaches can already occupy the outward arc after
      // streaming. Only reverse at rest, with a clear inward sweep.
      let goal=near?(p.opening<0?-1:1):0
      if(near&&p.opening===0&&!clearSweep(p,x,z,0,1)&&clearSweep(p,x,z,0,-1))goal=-1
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
    return Math.abs(a*co-b*si)<p.w/2&&Math.abs(a*si+b*co)<p.t/2
  }
  const corners=plans.flatMap(f=>f.rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z),
    world(r.x,r.z+r.d),world(r.x+r.w,r.z+r.d)]))
  const xx=corners.map(p=>p[0]),zz=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)}
  const grade=Array(8).fill(0)
  const pads=z=>grade[Math.min(7,Math.max(0,Math.floor(z*2)))]
  const iron='#24252b',ivory='#f1e8d8'
  const panes=plan.glazingLines
  const lamps=[[-1,2.88,-2.1],[1.18,2.88,-2.1],[ax,5.35,az]]
  return {id,door,entryId,paved,floorMapBounds,approach:4,pitch:-.12,
    streetEdges:new Set(),wall(){},roof(b,top){return {clipped:true,height:()=>top}},
    components:[...flightLights.map((position,i)=>({id:'step-light-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:i<2?'1':'2',color:'#ffebce',control:'always',groupId:id}})),
      ...[...panes,...upper.glazingLines,...leaves].map((_,i)=>({id:'glass-'+i,glass:true,lightSource:false})),
      ...lamps.map((position,i)=>({id:'light-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:'1',color:i===2?'#ff8154':'#fff2db',control:'always',groupId:id}}))],
    tickEntry:update,splitContact:i=>i===edge||i===party,
    outdoorTitleAt(u,v,feet){
      if(floor==null)return
      const [x,z]=local(u,v),band=walkBand(x,z)
      if(band&&z<0&&Math.abs(feet-floor-band.y)<.65)return 'Millennium Park · Northwest Exelon Pavilion'
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      update()
      const h=route(x,z)
      if(h!=null||inHall(x,z)||apron(x,z))return leaves.some(p=>matches(p,x,z))||
        contacts.some(p=>p.y-p.h/2<(h??0)+1.9&&p.y+p.h/2>(h??0)+.12&&matches(p,x,z))
      if(zone(x,z))return streetObjects.some(o=>matches(o,x,z))
      if(z>0)return false
      let inside=false
      for(let i=0,j=4;i<5;j=i++){
        const [a,b]=ring[i],[h,k]=ring[j]
        if((b>z)!==(k>z)&&x<a+(h-a)*(z-b)/(k-b))inside=!inside
      }
      return inside
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      const h=route(x,z)
      if(h!=null)return floor+h
      if(inHall(x,z))return floor
      if(apron(x,z))return floor+pads(z)
      const band=walkBand(x,z)
      if(band)return floor+band.y
    },
    mapAt(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),h=y+terrain(dx,dz)-floor
      const support=route(x,z)
      if(support!=null){
        if(h-support<-.65||h-support>2.7)return
        const f=-z>=landing?upper:plan
        return {name,plans,id:f.id,room:-z>=endRun?lounge.name:'Terrace stair',
          x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
      }
      if(!inHall(x,z)||z>=-.04||h<-.65||h>2.7)return
      return {name,plans,id:'1',room:room.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground;origin=offset
      floor=ground(dx,dz)+.105
      for(let n=0;n<8;n++){
        const z=(n+.5)/2
        grade[n]=Math.max(...[-2,0,2].map(x=>ground(...world(x,z))))+.075-floor
      }
      // Keep the outdoor support and visual surfaces on the same datum.
      // No slab mask, cover volume, indoor membership or travel exit outside.
      for(const tile of paving){
        let high=-Infinity
        for(const a of [-.5,0,.5])for(const b of [-.5,0,.5])
          high=Math.max(high,ground(...world(tile.x+a*tile.w,tile.z+b*tile.t)))
        tile.y=high+.075-floor
      }
      // One level pad for the chair row and stand-up points.
      const row=paving.slice(23,28),landingY=Math.max(...row.map(tile=>tile.y))
      for(const tile of row)tile.y=landingY
      for(const o of streetObjects)o.y=walkBand(o.x,o.z).y+o.h/2
      bindVisitSlab(ground,parent,[dx,dz,c,s],[[left,w,0,depth],[L,R,depth,endRun]])
      if(!store)return
      function hit(p,extra){
        const [u,v]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(u+offset.x,v+offset.z,p.w/2,p.t/2,angle+(p.a||0),y-p.h/2,y+p.h/2,'wall',extra))
      }
      if(liner){
        const h=b.base+b.height-floor+.55
        hit({...liner,h,y:h/2-.55},{noGrip:true})
      }
      for(const tile of paving)hit({...tile,y:tile.y-.1,h:.2},{stair:true})
      for(const o of streetObjects)hit(o,{noGrip:true})
      for(const p of contacts)hit(p,{noGrip:true})
      for(let n=0;n<8;n++)hit({x:0,z:(n+.5)/2,y:grade[n]-.1,w:4,h:.2,t:.5},{stair:true})
      hit({x:(left+w)/2,z:az,w:w-left,t:depth,y:-.11,h:.22},{stair:true})
      hit({x:(left+cut)/2,z:az,w:cut-left,t:depth,y:3.05,h:.16},{noGrip:true})
      for(const [d,t,h] of steps)
        hit({x:axis,z:-d-t/2,w:width,t,y:h-.125,h:.25},{stair:true})
      hit({x:center,z:-back,w:R-side,t:terraceDepth-endRun,y:level-.11,h:.22},{stair:true})
      hit({x:axis,z:-(depth+endRun)/2,w:width,t:endRun-depth,y:7.16,h:.12},{noGrip:true})
      hit({x:center,z:-back,w:R-side,t:terraceDepth-endRun,y:10,h:.12},{noGrip:true})
      const player=G.player?.pos
      if(player&&Math.abs(player.y-offset.y-floor)<2.8){
        const [x,z]=local(player.x-offset.x,player.z-offset.z)
        for(const p of leaves)if(!clearPose(p,x,z,p.opening))
          p.opening=[1,0,-1].find(q=>clearPose(p,x,z,q))??p.opening
      }
      obstacles.length=fixed
      for(const p of leaves){
        Object.assign(p,pose(p,p.opening))
        p.hit=hit({...p,y:1.38,h:2.76},{sweepRadius:2.5,noGrip:true})
        liveLeaf(p)
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==edge)return true
      const base=floor??b.base,H=top-base
      b.doors.push({...door,y:base})
      const root=new T.Group()
      root.rotation.y=angle;root.position.set(dx,base,dz);parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:(left+w)/2,z:az,w:w-left,t:depth,bottom:-.18,top:7.4},
        {x:axis,z:-(depth+endRun)/2,w:width,t:endRun-depth,bottom:-.18,top:7.22},
        {x:center,z:-back,w:R-side,t:terraceDepth-endRun,bottom:level-.22,top:10.06}])
      const resources=new Set()
      function keep(r){resources.add(r);return r}
      function retire(){
        covers.delete(root)
        for(const r of resources)r.dispose()
        parent.removeEventListener('removed',retire)
      }
      parent.addEventListener('removed',retire)
      function block(x,y,z,a,h,t,color,yaw=0){
        const [u,v]=world(x,z)
        box(u,base+y,v,a,h,t,angle+yaw,color,'windowFrame')
      }
      const cube=keep(new T.BoxGeometry())
      function mesh(g,m,x,y,z,a,h,t,yaw=0,holder=root){
        const o=new T.Mesh(g,m)
        o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(a,h,t)
        o.userData.glass=!!m.transparent;o.userData.lightSource=false
        holder.add(o);return o
      }
      function finish(width,height,paint,glow=false){
        const el=document.createElement('canvas')
        el.width=width;el.height=height;paint(el.getContext('2d'),width,height)
        const map=keep(new T.CanvasTexture(el))
        map.colorSpace=T.SRGBColorSpace
        return keep(glow?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.74}))
      }
      const glass=keep(new T.MeshPhongMaterial({color:0x9cbeca,opacity:.23,transparent:true,depthWrite:false,shininess:91,side:T.DoubleSide}))
      const metal=keep(new T.MeshStandardMaterial({color:0x33343c,metalness:.46,roughness:.38}))
      // All five exterior runs follow the surveyed ring. The return beside
      // Harris carries no second door. Only the vision bays omit the PV backing.
      const bayH=6.92
      const solar=finish(128,512,(ctx,a,h)=>{
        ctx.fillStyle='#1a202b';ctx.fillRect(0,0,a,h)
        for(let j=0;j<8;j++){
          ctx.fillStyle=j%2?'#242633':'#222836'
          ctx.fillRect(16*j+1,0,15,h)
          ctx.fillStyle='#3f4250';ctx.fillRect(16*j+7,0,1,h)
        }
      })
      solar.roughness=.25;solar.metalness=.18
      const modules=[]
      for(let n=0;n<5;n++){
        const [x,z]=ring[n],[u,v]=ring[(n+1)%5]
        const length=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
        if(n===party&&liner){
          block(liner.x,(H-.55)/2,liner.z,liner.w,H+.55,liner.t,iron,liner.a)
          // Fold the end flashing back into the adjacent mullions.
          for(const k of [-1,1]){
            const X=k<0?x:u,Z=k<0?z:v
            const vx=liner.x-(x+u)/2,vz=liner.z-(z+v)/2
            block(X+vx*.5,(H-.55)/2,Z+vz*.5,.043,H+.55,.26,iron,liner.a)
          }
          continue
        }
        const front=n===edge,west=Math.min(x,u)>w-.25
        const count=front||n===south?10:length>13?12:Math.max(1,Math.round(length/1.18))
        const width=length/count
        for(let j=0;j<count;j++){
          const f=(j+.5)/count,X=x+(u-x)*f,Z=z+(v-z)*f
          if(n===south&&glassBay(j,x,u)){
            const sill=level+.45,head=9.82
            for(const [lo,hi] of [[-.55,sill],[head,H]])if(hi>lo)
              modules.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(width,hi-lo,.135)).setPosition(X,(hi+lo)/2,Z))
            mesh(cube,glass,X,(sill+head)/2,Z,width,head-sill,.026,yaw)
            continue
          }
          const windowBay=front?X>cut:west&&Z>-depth
          const portal=front&&Math.abs(X)<width
          const sill=windowBay?bayH:portal?2.76:-.55
          modules.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(width,H-sill,.135)).setPosition(X,(sill+H)/2,Z))
          if(windowBay)mesh(cube,glass,X,bayH/2,Z,width,bayH,.026,yaw)
        }
        for(let j=0;j<count;j++){
          const f=j/count,X=x+(u-x)*f,Z=z+(v-z)*f
          const low=front&&Math.abs(X)<.25?2.76:0
          block(X,(low+H)/2,Z,j?.047:.19,H-low,.19,iron,yaw)
        }
        for(let j=0;j<=18;j++){
          const y=j*H/18
          if(front&&y<2.76){
            for(const k of [-1,1])block(k*(w+leaf)/2,y,0,w-leaf,.042,.19,iron)
          }else block((x+u)/2,y,(z+v)/2,length,.043,.19,iron,yaw)
        }
      }
      const skin=new T.InstancedMesh(cube,solar,modules.length)
      modules.forEach((m,i)=>skin.setMatrixAt(i,m));root.add(keep(skin))
      // Stone plinth on the southern portion of the west elevation.
      const rear=end
      if(rear){
        const tilt=Math.atan((rear[0]-w)/rear[1])
        const shift=(rear[0]-w)/rear[1]
        for(let j=0;j<5;j++)block(w+.13+shift*(rear[1]+2.8),j*.59+.28,rear[1]+2.8,.09,.575,5.58,'#8a8780',tilt)
      }
      const banner=finish(128,512,(ctx,a,h)=>{
        ctx.fillStyle='#195481';ctx.fillRect(0,0,a,h)
        ctx.fillStyle='#b61e54';ctx.fillRect(0,125,a,354)
        ctx.fillStyle='#dba931';ctx.fillRect(0,479,a,33)
        ctx.fillStyle='white';ctx.font='bold 47px serif';ctx.fillText('MP',23,78)
        ctx.translate(57,461);ctx.rotate(-Math.PI/2);ctx.font='bold 55px sans-serif'
        ctx.fillText('WELCOME',0,0,319);ctx.fillText('CENTER',28,58,263)
      })
      for(const k of [0,1]){
        const x=k?w+.18:w-.54,z=k?-.55:.18
        mesh(cube,banner,x,6.18,z,1.02,3.64,.026,k*Math.PI/2)
        for(const y of [4.33,8.03])block(x,y,z,1.17,.037,.045,iron,k*Math.PI/2)
      }
      block(w+.16,6.18,.16,.052,3.77,.052,iron)
      const roof=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
      mesh(keep(new T.ShapeGeometry(roof)),metal,0,H,0,1,1,1).rotation.x=-Math.PI/2
      const terrazzo=finish(512,256,(ctx,a,h)=>{
        ctx.fillStyle='#434046';ctx.fillRect(0,0,a,h)
        for(let i=0;i<11400;i++){
          ctx.fillStyle=['#867c73','#272632','#645e65'][i%3]
          ctx.fillRect((i*323.47)%a,(i*113.113+i*i*.003)%h,1.25,1)
        }
      })
      mesh(cube,terrazzo,(left+w)/2,-.11,az,w-left,.22,depth)
      for(let n=0;n<8;n++)block(0,grade[n]-.1,(n+.5)/2,4,.2,.5,n%2?'#c0bdb3':'#c9c5bc')
      block(left-.07,1.5,az,.14,3,depth,ivory)
      for(const [a,b] of returns)block((a+b)/2,3.5,-depth-.07,b-a,7,.14,ivory)
      for(const wall of shell)block(...wall,ivory)
      block(axis,5.05,-depth+.065,width,4.1,.13,ivory)
      block(axis,7.16,-(depth+endRun)/2,width,.12,endRun-depth,ivory)
      block(center,10,-back,R-side,.12,terraceDepth-endRun,ivory)
      mesh(cube,terrazzo,center,level-.11,-back,R-side,.22,terraceDepth-endRun)
      block(center,level+.21,-terraceDepth-.06,R-side,.42,.12,iron)
      block(center,level+.435,-terraceDepth-.06,R-side,.03,.12,'#aebbc0')
      for(const [d,t,h] of steps){
        mesh(cube,terrazzo,axis,h-.125,-d-t/2,width,.25,t)
        block(axis,h-.036,-d+.003,width,.035,.006,'#c9b07a')
      }
      // Steel rails follow both flights and the level pause. Side walls
      // are continuous contacts. Keep all projections outside the centre.
      for(const k of [-1,1]){
        const x=axis+k*(width/2-.076)
        for(const [a,b,y,h] of [[depth,mid,0,level/2],[mid,resume,level/2,0],[resume,endRun,level/2,level/2]]){
          const rail=mesh(cube,metal,x,y+h/2+1.01,-(a+b)/2,.057,.057,Math.hypot(b-a,h))
          rail.rotation.x=Math.atan2(h,b-a)
          for(const f of [.16,.84])block(x+k*.034,y+h*f+.99,-a-(b-a)*f,.092,.038,.045,iron)
        }
      }
      for(const [x,y,z] of flightLights){
        const ceiling=z< -endRun?9.94:7.1
        block(x,(ceiling+y)/2,z,.022,ceiling-y,.022,iron)
        block(x,y,z,.64,.078,.19,'#fff4cd')
        const lamp=new T.PointLight(0xffebce,21,7,2)
        lamp.position.set(x,y-.08,z);lamp.userData.lightSource=true;root.add(lamp)
      }
      block((left+cut)/2,3.05,az,cut-left,.16,depth,ivory)
      block(cut-.08,5.065,az,.16,3.87,depth,ivory)
      block(ax,7,az,w-cut,.16,depth,ivory)
      for(let k=0;k<4;k++)block(cut+.012,3.15+k*.045,az,.024,.017,3.15,iron)
      for(const k of [-1,1]){
        block(k*(leaf+.065),1.38,0,.13,2.76,.23,iron)
        block(k*(leaf+.15),1.45,.47,.13,2.9,.84,iron)
      }
      block(0,2.85,.43,2.47,.18,1.08,iron)
      const sign=finish(128,512,(ctx,a,h)=>{
        ctx.fillStyle='#557229';ctx.fillRect(0,0,a,h)
        ctx.translate(78,493);ctx.rotate(-Math.PI/2);ctx.fillStyle='#fffbe0'
        ctx.font='46px serif';ctx.fillText('WELCOME CENTER',0,0,470)
      },true)
      mesh(cube,sign,-leaf-.15,1.41,.91,.16,2.65,.045)
      for(const p of leaves){
        const g=p.group=new T.Group()
        g.position.x=p.hinge;g.rotation.y=p.a;root.add(g)
        const bar=(x,y,a,h,t,m=metal)=>mesh(cube,m,-p.k*x,y,0,a,h,t,0,g)
        bar(panel/2,1.38,panel-.112,2.55,.022,glass)
        for(const x of [.028,panel-.028])bar(x,1.38,.056,2.726,.082)
        for(const y of [.061,2.699])bar(panel/2,y,panel-.112,.088,.082)
        bar(panel-.128,1.1,.04,.38,.088)
      }
      for(const o of root.children)if(o.userData.glass)o.onBeforeRender=update
      // Nine-foot discs on mutually perpendicular planes. Painted optics
      // stand in for the backlit graphics without three recursive cameras.
      const circle=keep(new T.CircleGeometry(1.3716,72))
      for(let k=0;k<3;k++){
        const foil=finish(384,384,(ctx,a,h)=>{
          const sky=ctx.createLinearGradient(0,0,a,h)
          sky.addColorStop(0,'#2d4b54');sky.addColorStop(.45,'#19242c');sky.addColorStop(1,'#9fb1a7')
          ctx.fillStyle=sky;ctx.fillRect(0,0,a,h)
          ctx.translate(192,192)
          ctx.strokeStyle=['#ff573d','#ee4736','#f08a38'][k]
          ctx.lineWidth=2
          for(let j=1;j<10;j++){
            ctx.beginPath()
            ctx.ellipse(0,0,18*j,(18-3*k)*j,j*k*.17,0,Math.PI*2);ctx.stroke()
            ctx.fillStyle=ctx.strokeStyle
            ctx.beginPath();ctx.arc(18*j*Math.cos(j),18*j*Math.sin(j),j%3+3,0,Math.PI*2);ctx.fill()
          }
          ctx.strokeStyle='#dedbcd';ctx.lineWidth=4
          ctx.beginPath();ctx.arc(0,0,82,0,Math.PI*2);ctx.stroke()
          for(let j=0;j<8;j++){
            ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(82,0);ctx.lineTo(192,0);ctx.stroke()
          }
        },true)
        if(k===0)mesh(circle,foil,ax,6.905,az,1,1,1).rotation.x=Math.PI/2
        if(k===1)mesh(circle,foil,ax,4.96,-depth+.018,1,1,1)
        if(k===2)mesh(circle,foil,cut+.015,4.96,az,1,1,1,Math.PI/2)
      }
      // A visitor can compare historical output and carbon offsets by
      // moving across the screen. Two static UVs, no live meter claim.
      const anchor=origin
      block(kiosk,.46,face-.17,1.16,.92,.26,iron)
      block(kiosk,1.4,face-.165,1.27,1,.25,iron)
      block(kiosk,.07,face-.16,1.27,.14,.32,iron)
      block(kiosk,.88,face-.16,1.27,.04,.32,'#86c48b')
      function page(offset){
        return finish(640,448,ctx=>{
          ctx.fillStyle='#102c3e';ctx.fillRect(0,0,640,448)
          ctx.fillStyle='#b8edcb';ctx.font='bold 30px sans-serif'
          ctx.fillText('NORTHWEST EXELON PAVILION',34,55)
          ctx.fillStyle='#ffffff';ctx.font='25px sans-serif'
          ctx.fillText('April 2005 – March 2008',34,101)
          ctx.font='bold 65px sans-serif'
          ctx.fillText(offset?'30,000 lb':'21,500 kWh',34,197)
          ctx.font='31px sans-serif'
          ctx.fillText(offset?'Estimated CO₂ avoided':'Solar electricity generated',34,245)
          ctx.fillStyle='#9ccabf';ctx.font='23px sans-serif'
          ctx.fillText('High Performing Buildings   /   Summer 2008',34,309)
          for(let j=0;j<2;j++){
            ctx.fillStyle=j===Number(offset)?'#acf0bc':'#587e93'
            ctx.fillRect(25+300*j,352,290,67)
            ctx.fillStyle='#082133';ctx.font='bold 26px sans-serif'
            ctx.fillText(j?'Carbon  →':'←  Energy',99+300*j,395)
          }
        },true)
      }
      const energy=page(false),carbon=page(true)
      const screen=mesh(cube,energy,kiosk,1.4,face-.026,1.17,.82,.024)
      screen.userData.lightSource=true
      // Switch the map on one material before drawing, never change
      // geometry or touch door state from the exhibit.
      screen.onBeforeRender=()=>{
        const p=G.player?.pos
        if(!anchor||!p||Math.abs(p.y-anchor.y-base)>.5)return
        const [a,v]=local(p.x-anchor.x,p.z-anchor.z)
        if(!inHall(a,v)||Math.abs(a-kiosk)>1||v<face||v>face+1.85)return
        if(a>kiosk+.09)energy.map=carbon.map
        if(a<kiosk-.09)energy.map=energyMap
      }
      const energyMap=energy.map
      // Warm cast paving, fine saw cuts and the low planted retaining edge.
      const pavingFinish=finish(512,128,(ctx,a,b)=>{
        ctx.fillStyle='#c9c3b8';ctx.fillRect(0,0,a,b)
        for(let j=0;j<2400;j++){
          ctx.fillStyle=j%2?'#bdb6ad':'#ddd7ca'
          ctx.fillRect(j*73.345%a,(j*j*.0512)%b,1.6,1.1)
        }
        ctx.fillStyle='#948f87'
        for(let j=0;j<4;j++)ctx.fillRect(j*128,0,1.4,b)
        ctx.fillRect(0,0,a,1.4)
      })
      const slabs=keep(new T.InstancedMesh(cube,pavingFinish,paving.length))
      paving.forEach((p,i)=>slabs.setMatrixAt(i,new T.Matrix4().makeScale(p.w,.2,p.t).setPosition(p.x,p.y-.1,p.z)))
      root.add(slabs)
      for(const o of garden){
        const low=o.y-o.h/2
        block(o.x,low+.29,o.z,o.w,.58,.996,'#b5afa3')
        block(o.x,low+.605,o.z,.92,.05,.998,'#ded8cd')
        block(o.x,low+.632,o.z,.63,.008,.99,'#594836')
      }
      // Small bronze grass fans stay below the glazed corner sightline.
      const grass=keep(new T.MeshStandardMaterial({color:0xa69259,roughness:.94,side:T.DoubleSide}))
      const stems=keep(new T.InstancedMesh(keep(new T.PlaneGeometry(1,1)),grass,9*24))
      let blade=0
      for(const o of garden.slice(0,9))for(let j=0;j<24;j++){
        const h=.15+.24*(.5+.5*Math.sin(j*11+o.z))
        const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.sin(j)*.55,j*2.4,Math.cos(j)*.33))
        m.scale(new T.Vector3(.034,h,1)).setPosition(o.x+Math.sin(j*13)*.15,o.y+.31+h*.44,o.z+(j%3-1)*.28+.08*Math.cos(j))
        stems.setMatrixAt(blade++,m)
      }
      root.add(stems)
      const steelSeat=finish(128,128,(ctx,a,b)=>{
        ctx.fillStyle='#a7a9a9';ctx.fillRect(0,0,a,b)
        ctx.fillStyle='#555c64'
        for(let i=0;i<a;i+=6)for(let j=0;j<b;j+=6)ctx.fillRect(i,j,2,2)
      })
      const panels=keep(new T.InstancedMesh(cube,steelSeat,seatsOutside.length*2))
      const chairBase=walkBand(seatLine,placeZ[0]).y
      seatsOutside.forEach((seat,i)=>{
        const {x,z}=seat
        panels.setMatrixAt(i*2,new T.Matrix4().makeScale(.52,.055,.772).setPosition(x,chairBase+.4925,z))
        panels.setMatrixAt(i*2+1,new T.Matrix4().makeRotationZ(.17).scale(new T.Vector3(.043,.465,.772)).setPosition(x-.291,chairBase+.726,z))
        if(i<4){
          block(x-.07,chairBase+.59,z-.41,.043,.24,.035,iron)
          block(x+.03,chairBase+.71,z-.41,.43,.035,.035,iron)
        }
        if(!anchor)return
        const chairBaseDatum=walkBand(x,z).y
        const access={get inside(){
          const actor=G.player,p=actor?.pos
          if(!p||Math.abs(p.y-anchor.y-base-chairBase)>.24)return false
          const [a,v]=local(p.x-anchor.x,p.z-anchor.z)
          if(Math.abs(v-z)>.37)return false
          if(actor.seat?.bench)return Math.abs(a-x)<.21
          return a-x>=.4+(actor.shape?.r??.4)&&a-x<=1.42&&walkBand(a,v)?.y===chairBaseDatum
        }}
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2)
          .scale(new T.Vector3(.58/2.78,1,1)).setPosition(u,base+chairBase,v),anchor,access)
      })
      root.add(panels)
      for(const dz of [-.19,.19])block(seatLine+dz,chairBase+.435,-11.86,.06,.06,4.08,iron)
      for(const z of [-9.9,-11.86,-13.82])for(const dx of [-.19,.19])
        block(seatLine+dx,chairBase+.21,z,.055,.42,.048,iron)
      // On-site schematic on the solid west plinth. North points up.
      // It is a local wayfinding aid, never an extra building entrance.
      const guide=finish(512,640,ctx=>{
        ctx.fillStyle='#faf5e3';ctx.fillRect(0,0,512,640)
        ctx.fillStyle='#224839';ctx.fillRect(0,0,512,100)
        ctx.fillStyle='#fff';ctx.font='bold 37px sans-serif';ctx.fillText('Millennium Park',27,45)
        ctx.font='26px sans-serif';ctx.fillText('Northwest Exelon Pavilion',27,82)
        const X=x=>300-18*x,Z=z=>220-18*z
        ctx.fillStyle='#d0dcbc';ctx.fillRect(16,118,480,410)
        ctx.fillStyle='#52626a';ctx.fillRect(16,118,480,47)
        ctx.fillStyle='white';ctx.font='23px sans-serif';ctx.fillText('East Randolph Street',94,150)
        ctx.fillStyle='#eee8d7'
        for(const p of paving)ctx.fillRect(X(p.x+p.w/2),Z(p.z+p.t/2),18*p.w,18*p.t)
        ctx.fillRect(X(2),Z(3.5),72,63)
        ctx.fillStyle='#263d4d';ctx.beginPath()
        for(const [x,z] of ring)ctx.lineTo(X(x),Z(z))
        ctx.closePath();ctx.fill()
        ctx.fillStyle='#ffda35';ctx.fillRect(X(leaf),Z(0)-4,36*leaf,8)
        ctx.fillStyle='white';ctx.font='bold 25px sans-serif';ctx.fillText('Welcome',241,296);ctx.fillText('Center',253,328)
        ctx.fillStyle='#b04429'
        for(const p of seatsOutside)ctx.fillRect(X(p.x)-7,Z(p.z)-6,14,12)
        ctx.font='bold 24px sans-serif';ctx.fillText('Seating',26,445)
        ctx.fillStyle='#223b36';ctx.fillText('N ↑',429,199)
        ctx.font='24px sans-serif';ctx.fillText('Entrance on Randolph Street',50,592)
      })
      mesh(cube,guide,w+.31,chairBase+1.43,-10.92,1.02,1.275,.04,Math.PI/2)
      for(const {x,z,a,y=0} of seats){
        for(const k of [-1,1]){
          const X=x+k*.55*Math.cos(a),Z=z-k*.55*Math.sin(a)
          block(X,y+.214,Z,.085,.428,.5,iron,a)
        }
        for(let j=-4;j<=4;j++){
          const q=j*.20,r=q*.31
          block(x+q*Math.cos(a)+q*r*.5*Math.sin(a),y+.46,z-q*Math.sin(a)+q*r*.5*Math.cos(a),
            .206,.12,.56,Math.abs(j)===4?'#df720f':'#f08e19',a-r)
        }
        if(!anchor)continue
        const access={get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-anchor.y-base-y)>.26)return false
          const [u,v]=local(p.x-anchor.x,p.z-anchor.z)
          const forward=(u-x)*Math.sin(a)+(v-z)*Math.cos(a)
          return (y?route(u,v)===level:inHall(u,v))&&Math.abs((u-x)*Math.cos(a)-(v-z)*Math.sin(a))<.88&&
            forward<1.52&&(!!G.player.seat?.bench||forward>.33+(G.player.shape?.r??.4))
        }}
        const [u,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+a).scale(new T.Vector3(1.84/2.78,1,1)).setPosition(u,base+y,v)
        addBench(parent,matrix,anchor,access)
      }
      lamps.forEach(([x,y,z],i)=>{
        if(i<2)block(x,y+.07,z,.16,.05,.16,'#fff1cf')
        const bulb=new T.PointLight(i===2?0xff895a:0xffefd9,i===2?13:18,7,2)
        bulb.userData.lightSource=true;bulb.position.set(x,y,z);root.add(bulb)
      })
      return true
    }}
}
