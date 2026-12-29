// map-ref: Q105725129 · UCLA Ackerman Union, east public route · 2026-12-28
// https://www.openstreetmap.org/way/422876518 · east recess and connector
// node 652165012. OpenFreeMap 20261220 14/2801/6541, OSM contributors.
// https://www.asucla.ucla.edu/accessibility · public east F1 under bridge,
// F2 via Kerckhoff, public elevators B–3. Exclude the staff entry and lifts.
// https://static1.squarespace.com/static/61b244bd3419a10c6b5ea8d7/t/68363bace04c2d4a52b06e3c/1748384690395/Ackerman%2BUnion%2BMexican%2BQSR%2BRFP.pdf#page=7
// ASUCLA May 2025 A-1, east at bottom. East passage, public lift bank,
// food court seating and counter. P8 before/after finishes, plus corridor:
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/ad9348e0-bae3-479b-ab96-f2298f178157/Ackerman+Union.jpg
// https://www.asucla.ucla.edu/ucla/ackerman-union
// Strong entrance/level evidence. Estimated F2 circulation, widths, section,
// finishes and automatic two-stop operation. No ballroom, stairs, A/B or F3.
import {G} from '../core.js'
import {handmade} from './handmade.js'
import {addBench} from '../benches.js'
// ASUCLA A-1 p7, dining tables south of the east concourse.
// https://dailybruin.com/2011/11/18/asucla_considering_interior_redesign_for_ackerman
// https://alumni.ucla.edu/campus-eats
import {bindReadingSlab,bindVisitSlab} from './terrain.js'

const id='Q105725129',name='Ackerman Union',source='https://static1.squarespace.com/static/61b244bd3419a10c6b5ea8d7/t/68363bace04c2d4a52b06e3c/1748384690395/Ackerman%2BUnion%2BMexican%2BQSR%2BRFP.pdf#page=7'
const stone='#d1bda0',oak='#985c36',steel='#54565b',blue='#224d79',cream='#efe6d3'
const signs=[-1,1]
function inside(x,z,r){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
  }
  return hit
}

// Called only from the existing tile owner after both bridge corners match.
// Leave its end rail in place if the actual east recess cannot be acquired.
export function attachUnion(data,cx,cz,bridge,deck){
  const [X,n]=bridge[0],Z=(n+bridge[3][1])/2
  const candidates=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.campusArt||h.model||h.part||h.profile||h.lift||h.tiered)continue
    const ring=h.rim?.[0]
    if(!ring||![4,37].includes(ring.length))continue
    // OpenFreeMap 20261220 hides the 37-point parent (4228765182).
    // The mounted east food court is the four-point ring in 3315420.
    // Its NE corner starts the same wall but the edge continues south
    // another 56 m. Keep that return separate from both portal cuts.
    const edge=ring.findIndex(([x,z])=>Math.abs(x-X)<.02&&Math.abs(z-cz+13.72)<.6)
    if(edge<0)continue
    const at=k=>ring[(edge+k)%ring.length]
    const near=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<.65
    if(ring.length===4){
      if(!near(at(1),-32.48,56.03)||Math.abs(at(1)[0]-X)>.02||
        !near(at(2),-75.51,55.53)||!near(at(3),-76.01,-13.23))continue
    }else if(Math.hypot(at(1)[0]-X,at(1)[1]-bridge[3][1])>.02||
      !ring.some(p=>near(p,-79.47,-41.92)))continue
    const holes=h.rim.slice(1)
    if(holes.some(r=>r.some(([x,z])=>x>=X-28&&x<=X&&z>=Z-7&&z<=Z+2)||inside(X-16,Z,r)))continue
    candidates.push({h,edge})
  }
  if(candidates.length!==1)return false
  const [{h,edge}]=candidates
  // Insert the surveyed end of the recess as a collinear vertex.
  // district.js consumes one segment for both splitContact and drawElevation.
  // Preserve any inner rings and the surveyed 25.9 m envelope: the raw
  // part is 5 m before enrichment, which protected visits bypass.
  // Only extend into the verified convex east block. Other host variants
  // retain the prior two-level visit, including any interior rings.
  const dining=h.rim.length===1&&h.rim[0].length===4
  if(h.rim[0].length===4){
    const [outer,...holes]=h.rim,ring=outer.slice()
    ring.splice(edge+1,0,[X,bridge[3][1]])
    h.rim=[ring,...holes]
    h.height=25.9
  }
  const art=union(X,Z,h.rim,edge,deck,dining)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,unknown:false,colour:stone})
  // parks.flowerSite rechecks existing patches through roads.surface.
  // Use the same two slab bands as the local terrain cut and chain the
  // prior tile owner. The F1 path outside the sill stays untouched.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-X,z-Z)||!!prior?.(x,z)
  }
  // Layer-2 footway 511259480 is the same span already carried by
  // Kerckhoff. Its isolated viaduct tips slope back down to the F1 walk.
  // Retire only this deck's generated rails and support, leaving the
  // lower crossing, entrance paths and steps in their own cells.
  for(const cell of data.cells.values()){
    for(let k=cell.roads.length-1;k>=0;k--){
      const route=cell.roads[k][7]
      if(!route?.bridge||route.layer!==2||route.kind!=='footway'||route.path.length!==2)continue
      const [[x,z],[u,v]]=route.path
      if(Math.hypot(x-X,z-cz+1.85)<.08&&Math.hypot(u-bridge[1][0],v-Z)<.08)cell.roads.splice(k,1)
    }
  }
  return true
}

function union(X,Z,rings,edge,deck,dining){
  // Terrarium 14/2801/6541: about 126 m at the east sill, 127.4 m
  // under mid-span, 130.6 m at Kerckhoff Patio. Evaluate the mounted
  // triangle mesh at runtime; never use the street as the bridge datum.
  const door={x:X-.26,z:Z,length:2.4,normal:Math.PI/2,primary:true}
  const plans=[],parts=[],lights=[],seats=[],leaves=[]
  const south=rings[0][(edge+1)%rings[0].length][1]-Z,north=rings[0][edge][1]-Z
  const far=south+14,roomBand=[-28,-12,-far,-south]
  const inDining=(x,z)=>dining&&x>=-28&&x<=-12&&z>south&&z<=far
  const lift=-16,front=-4,back=-7
  const bank='ackerman-east-lift',track=front-.15
  const bands=[[-28,0,-south,-front],[lift-1.6,lift+1.6,-front,-back]]

  function part(i,x,z,w,d,y,h,color,kind){
    parts.push({i,x,z,w,d,y,h,color,kind})
    if(!kind||kind==='slab')return
    const p=plans[i]
    p.obstacles.push([x,y,z,w,h,d])
    p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  for(const i of [0,1]){
    const west=i?-19:-28,len=-west
    const p={building:id,id:String(i+1),floorLabel:String(i+1),revision:dining?3:2,estimated:true,partial:true,source,y:0,
      rooms:[{id:'east',name:i?'Bridge lobby':'Food court concourse',kind:'hall',x:west,z:front,w:len,d:south-front},
        {id:'cab',name:'Public lift',kind:'lift',x:lift-1.6,z:back,w:3.2,d:3}],
      doors:[[-.26,0,0,2.4],[lift,front,1.9,0]],features:[
        {id:'east-'+i,name:i?'Kerckhoff bridge':'East walk',kind:'exit',x:-.26,z:0,publicEntry:true,outdoors:true,to:[]},
        {id:bank,connectionId:bank,kind:'lift',name:'Public elevator',x:lift,z:front,to:[i?'1':'2']}],
      obstacles:[],footprints:[],windows:[],furniture:[]}
    plans.push(p)
    const wall=(x,z,w,d,c=cream)=>part(i,x,z,w,d,0,3,c,'partition')
    part(i,west/2,(front+south)/2,len,south-front,-.22,.22,i?oak:stone,'slab')
    wall(west+.1,(front+south)/2,.2,south-front)
    if(i||!dining)wall(west/2,south-.1,len,.2)
    else{
      // Leave a clear throat directly opposite the public lift, between
      // the existing southern bench backs and the east return.
      for(const [a,b] of [[west,-19.8],[-12.2,0]]){
        wall((a+b)/2,south-.1,b-a,.2)
        part(i,(a+b)/2,south-.22,b-a,.09,1.2,.16,blue)
        part(i,(a+b)/2,south-.22,b-a,.09,1.39,.045,'#e7b748')
        part(i,(a+b)/2,south-.215,b-a,.038,.02,.105,steel)
      }
      p.rooms.push({id:'dining',name:'Food court seating',kind:'room',x:-28,z:south,w:16,d:14,estimated:true})
      p.doors.push([-16,south,7.6,0])
      const center=south+7
      part(0,-20,center,16,14,-.22,.22,stone,'slab')
      part(0,-20,center,16,14,3,.2,cream,'slab')
      for(const k of signs)wall(-20+7.9*k,center,.2,14)
      wall(-20,far-.1,15.6,.2)
    }
    for(const [a,b] of [[west,lift-.95],[lift+.95,0]])wall((a+b)/2,front+.09,b-a,.18)
    for(const k of signs){
      wall(lift+k*1.51,-5.5,.18,3,steel)
      wall(-.08,k*1.5,.16,.6,steel)
      leaves.push({i,k,car:false,t:0},{i,k,car:true,t:0})
    }
    wall(lift,back+.09,3.2,.18,steel)
    for(let a=-2;a>west;a-=4){
      lights.push([i,a,-1])
      part(i,a,-1,1.6,.48,2.89,.08,'#fff0c7')
      part(i,a,-1,1.84,.68,2.97,.03,steel)
    }
    if(i)for(let x=-1;x>west;x--)part(i,x,(front+south)/2,.014,south-front,.001,.003,'#957e64')
    if(i)for(let z=-3;z<south;z++)part(i,west/2,z,len,.014,.004,.003,'#957e64')
    for(const x of i?[-7,-11]:[-6,-10,-21,-25]){
      seats.push([i,x,1.12])
      part(i,x,1.12,2,.66,0,.45,oak,'furniture')
      part(i,x,1.41,2,.1,.45,.46,blue,'furniture')
    }
    if(i||!dining){
      part(i,west/2,south-.22,len,.09,1.2,.16,blue)
      part(i,west/2,south-.22,len,.09,1.39,.045,'#e7b748')
    }
  }
  // Preserve the six existing sitting positions and their full footprints.
  // The cushion tops coincide with the registered .52 m seat height.
  const detail=(x,z,w,d,y,h,c)=>part(0,x,z,w,d,y,h,c)
  const espresso='#513628',linen='#ece3cf',aluminium='#a5a29b'
  for(const [i,x,z] of seats){
    for(const k of signs){
      part(i,x+k*.493,z-.055,.972,.535,.45,.07,'#384451')
      part(i,x+k*.493,z+.222,.972,.065,.52,.36,'#384451')
    }
  }
  // The public aisle stays open. Recess all fittings behind the counter edge.
  part(0,-24,-3,6,1.48,0,1.02,espresso,'furniture')
  detail(-24,-3,6,1.48,1.02,.1,linen)
  detail(-24,-2.245,5.96,.035,.13,.83,oak)
  for(let j=0;j<30;j++)detail(-26.9+j*.2,-2.215,.036,.03,.14,.81,'#c9925e')
  detail(-24,-2.216,6,.072,.96,.06,aluminium)
  detail(-24,-3.04,6.32,1.48,2.5,.36,espresso)
  detail(-24,-2.286,6.32,.04,2.56,.24,oak)
  for(const k of signs)detail(-24+k*2.93,-3.08,.14,1.34,1.12,1.38,oak)
  for(const x of [-26,-24,-22]){
    detail(x,-3.72,1.88,.12,1.54,.89,steel)
    detail(x,-3.647,1.78,.03,1.595,.78,'#253039')
    detail(x,-3.626,1.7,.02,2.22,.085,'#edb94d')
    for(let j=0;j<4;j++){
      detail(x-.21,-3.625,1.08-j*.11,.022,1.7+j*.13,.036,linen)
      detail(x+.65,-3.625,.21,.022,1.7+j*.13,.036,linen)
    }
    for(const k of signs)detail(x+k*.86,-2.58,.034,.04,1.12,.46,aluminium)
    detail(x,-2.58,1.76,.055,1.55,.035,aluminium)
    for(let j=0;j<3;j++){
      const a=x+(j-1)*.54
      detail(a,-2.98,.48,.55,1.12,.09,aluminium)
      detail(a,-2.98,.405,.48,1.21,.016,['#ce8c47','#859457','#b45131'][j])
    }
  }
  // Lower ceiling bays and timber over the access corridor. No beam
  // projects below 2.8 m over a walking surface.
  for(let a=-27;a<=-1;a+=2)detail(a,-1,.085,5.55,2.86,.14,linen)
  for(const z of [-3.42,-1.85,-.15,1.36])detail(-14,z,27.6,.095,2.84,.16,linen)
  for(let a=-12.5;a<0;a++)for(const z of [-2.64,.6])
    detail(a,z,.98,1.39,2.95,.05,a%2===-.5?'#b77545':'#a26540')
  for(const [a,b] of [[-14.65,-.6],[-20.7,-17.35]]){
    detail((a+b)/2,-3.784,b-a,.08,.08,1.07,'#ad7951')
    detail((a+b)/2,-3.73,b-a,.06,1.15,.045,espresso)
    for(let x=a+.15;x<b;x+=.65)detail(x,-3.735,.028,.03,.08,1.07,espresso)
  }
  if(!dining)detail(-14,south-.215,27.6,.038,.02,.105,steel)
  detail(-27.76,-1,.09,5.5,.1,2.7,oak)
  for(let j=0;j<15;j++)detail(-27.69,-3.48+j*.35,.06,.08,.1,2.7,'#c9925e')
  if(dining){
    // Shared local centres for collision, map, seat registration and lights.
    // Two aisles around paired dining groups and a full-width cross aisle.
    for(const x of [-24,-16])for(const z of [south+4,south+10]){
      part(0,x,z,1.8,1.06,0,.77,null,'furniture')
      detail(x,z,1.8,1.06,.705,.065,linen)
      detail(x,z,1.73,1,.65,.055,espresso)
      for(const k of signs){
        detail(x+k*.64,z,.12,.59,.04,.61,steel)
        detail(x+k*.64,z,.46,.84,0,.04,steel)
        const a=x+k*2.46
        seats.push([0,a,z,-k*Math.PI/2,1.56])
        part(0,a,z,.62,1.56,0,.52,null,'furniture')
        part(0,a+k*.275,z,.07,1.56,.52,.42,blue,'furniture')
        for(const j of signs){
          detail(a,z+j*.58,.49,.065,0,.38,steel)
          detail(a,z+j*.386,.6,.758,.45,.07,'#384451')
        }
        detail(a,z,.62,1.56,.38,.07,oak)
        detail(a+k*.22,z,.04,1.52,.55,.34,'#384451')
      }
      lights.push([0,x,z])
      detail(x,z,1.78,.56,2.905,.095,steel)
    }
    for(const k of signs){
      const x=-20+k*7.75
      detail(x,south+7,.1,13.6,0,.11,steel)
      for(let j=0;j<17;j++)detail(x,south+.4+.8*j,.075,.78,.11,1.03,'#ad7951')
      detail(x,south+7,.12,13.6,1.14,.06,espresso)
    }
    for(let j=0;j<8;j++)detail(-27+2*j,south+7,.065,13.6,2.95,.05,linen)
    for(let j=0;j<7;j++)detail(-20,south+1+2*j,15.6,.065,2.9,.05,linen)
  }
  plans[0].features.push({id:'counter',name:'Food counter',kind:'service',x:-24,z:-1.6,to:[]})
  // Lower concourse ceiling ends at the shaft face. The second level
  // is supported by its own slab above this service space.
  part(0,-14,(front+south)/2,28,south-front,3,.2,cream,'slab')
  let origin,ground,low,rise,car=0,target=0,open=1,last=0,armed=true,wait=0,cabin,platform
  const height=i=>low+i*rise
  const shaft=(x,z)=>Math.abs(x-lift)<=1.6&&z>=back&&z<front
  const inHall=(x,z,i)=>(!i&&inDining(x,z))||x>=(i?-19:-28)&&x<=0&&z>=front&&z<=south
  const atFloor=y=>y>low+rise/2?1:0
  const step=(a,b,d)=>a+Math.sign(b-a)*Math.min(d,Math.abs(b-a))
  const live=[],reviewed=[]
  for(const p of leaves){
    p.row=[0,0,0,p.car?.96:.09,2.56,p.car?.09:1.2]
  }
  // Access evaluates all floors together in the building frame. Keep moving
  // rows by reference, rebuilding their Y offsets after a terrain rebake.
  function registerContacts(){
    live.length=reviewed.length=0
    for(const p of plans)for(const [x,y,...rest] of p.obstacles){
      const row=[x,y+p.y,...rest]
      live.push(row);reviewed.push(row)
    }
    for(const p of leaves){
      p.row[1]=plans[p.i].y
      live.push(p.row)
      reviewed.push([p.car?lift+p.k*1.44:-.26,p.row[1],p.car?track:p.k*1.8,...p.row.slice(3)])
    }
  }
  function liftStops(){
    return plans.map((f,i)=>{
      const gates=leaves.filter(p=>p.car&&p.i===i)
      const mounted=!!(platform&&cabin?.parent?.parent&&gates.length===2&&gates.every(p=>p.mesh?.parent===cabin.parent))
      const gate=mounted&&gates.every(p=>p.hit&&Math.abs(p.hit.z-origin.z-Z-track)<.01&&
        Math.abs(p.hit.lo-origin.y-height(i))<.01)
      return {id:bank,floor:f.id,x:lift,z:front,dir:1,y:height(i)-low,levels:plans.map(q=>q.id),mounted,gate}
    })
  }
  function sync(p){
    const s=p.k*(.6+1.2*p.t)
    p.x=p.car?lift+s*.8:-.26
    p.z=p.car?track:s
    p.row[0]=p.x;p.row[2]=p.z
    if(p.mesh)p.mesh.position.set(p.x,p.i*rise+1.28,p.z)
    if(p.hit)Object.assign(p.hit,{x:origin.x+X+p.x,z:origin.z+Z+p.z})
  }
  function move(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.06,(now-last)/1000)
    if(dt<.002)return
    last=now
    const pos=G.player.pos,x=pos.x-origin.x-X,z=pos.z-origin.z-Z,y=pos.y-origin.y
    const i=atFloor(y),aboard=shaft(x,z),near=Math.abs(x-lift)<1.6&&z>=front&&z<front+3
    if(!aboard&&car===target){
      armed=true;wait=0
      if(near&&Math.abs(y-height(i))<.8)target=i
    }
    if(aboard&&armed&&z<front-.92&&car===target&&open===1){
      wait+=dt
      if(wait>.55){target=1-target;armed=false;wait=0}
    }
    if(z>front-.55&&z<front+.48&&Math.abs(x-lift)<1.35&&car===i&&target!==i){
      target=i;armed=true;wait=0
    }
    open=step(open,car===target?1:0,dt*2)
    if(!open)car=step(car,target,dt*1.2/rise)
    if(cabin)cabin.position.y=car*rise
    if(platform){
      platform.top=origin.y+height(car)
      platform.lo=platform.top-.18
    }
    for(const p of leaves){
      p.t=p.car?(car===p.i?open:0):step(p.t,Math.abs(x)<3.1&&Math.abs(z)<1.7&&Math.abs(y-height(p.i))<1.6?1:0,dt*2.6)
      sync(p)
    }
  }
  const level=()=>atFloor((G.player?.pos.y??0)-origin.y)
  return {id,entryId:id+'-east',door,plans,approach:5,pitch:-.06,
    paved:(x,z)=>inDining(x,z)||bands.some(([a,b,c,d])=>x>=a&&x<=b&&-z>=c&&-z<=d),
    wall(){},roof(){return null},splitContact:j=>j===edge,
    walkAt(u,v){
      if(!origin)return
      const x=u-X,z=v-Z
      if(x>0||x< -28||z<back||(z>south&&!inDining(x,z)))return
      move()
      if(shaft(x,z))return height(car)
      const i=level()
      if(inHall(x,z,i))return height(i)
    },
    blockedAt(u,v){
      if(!origin||u>X+1||u<X-75||Math.abs(v-Z)>84)return false
      const x=u-X,z=v-Z,i=level()
      move()
      for(const p of leaves)if(p.i===i&&Math.abs(x-p.x)<(p.car ? .48:.045)&&Math.abs(z-p.z)<(p.car ? .045:.6))return true
      if(shaft(x,z)&&car!==i&&Math.abs((G.player?.pos.y-origin.y)-height(car))>.65)return true
      if(inHall(x,z,i)||shaft(x,z))return plans[i].obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
      return inside(u,v,rings[0])&&!rings.slice(1).some(r=>inside(u,v,r))
    },
    mapAt(u,v,h){
      if(!origin)return
      const x=u-X,z=v-Z,y=h+ground(door.x,Z),i=atFloor(y),p=plans[i],cab=shaft(x,z)
      if(!(cab||inHall(x,z,i))||x>=-.26||Math.abs(y-height(cab?car:i))>1.7)return
      return {name,plans,id:p.id,room:p.rooms[cab?1:(!i&&inDining(x,z)?2:0)].name,x,z,planAngle:0,obstacles:live,liftStops,
        reviewObstacles:()=>leaves.every(l=>l.hit&&l.mesh)?reviewed:live,outline:true}
    },
    interior(b,kit){
      ground=kit.ground;origin=kit.offset
      low=Math.min(ground(X,Z)+.055,deck(ground)-3.56)
      rise=deck(ground)-low
      plans[1].y=rise
      registerContacts()
      if(!origin||!kit.store)return
      const a=X+origin.x,bz=Z+origin.z,y=low+origin.y
      const hit=(x,z,w,d,l,t,r=0)=>kit.store.add(kit.solid(a+x,bz+z,w/2,d/2,0,y+l,y+t,'smooth',{noGrip:true,sweepRadius:r||undefined}))
      // Sneeze guards sit behind the counter edge, directly on its top.
      for(const x of [-26,-24,-22])hit(x,-2.58,1.7,.022,1.12,1.55)
      for(const p of parts)if(p.kind){
        const h=p.i*rise+p.y
        hit(p.x,p.z,p.w,p.d,h,h+p.h)
      }
      for(const p of leaves){
        sync(p)
        p.hit=hit(p.x,p.z,p.car ? .96:.09,p.car ? .09:1.2,p.i*rise,p.i*rise+2.56,2.1)
      }
      platform=hit(lift,-5.5,3.2,3,car*rise-.18,car*rise)
      hit(-9.5,(front+south)/2,19,south-front,rise+3,rise+3.2)
      for(const k of signs)hit(lift+k*1.51,-5.5,.18,3,3,rise)
      hit(lift,back+.09,3.2,.18,3,rise)
      hit(lift,front+.09,3.2,.18,2.56,rise)
      hit(lift,front+.09,3.2,.18,rise+2.56,rise+3)
      const center=(north+south)/2
      hit(0,center,.2,south-north,-14,0)
      hit(0,center,.2,south-north,rise+2.56,b.eave-low)
      hit(0,center,.2,south-north,2.56,rise)
      for(const [l,t] of [[north,-1.2],[1.2,south]])hit(0,(l+t)/2,.2,t-l,0,rise+2.56)
    },
    drawElevation(b,{i,box,parent,T,top}){
      if(i!==edge)return false
      if(!ground)return false
      const block=(x,z,w,d,y,h,c)=>box(X+x,low+y+h/2,Z+z,w,h,d,0,c)
      for(const p of parts)if(p.color)block(p.x,p.z,p.w,p.d,p.i*rise+p.y,p.h,p.color)
      block(-9.5,(front+south)/2,19,south-front,rise+3,.2,cream)
      for(const k of signs)block(lift+k*1.51,-5.5,.18,3,3,rise-3,steel)
      block(lift,back+.09,3.2,.18,3,rise-3,steel)
      for(const y of [0,rise])block(lift,front+.09,1.9,.18,y+2.56,.44,steel)
      block(lift,front+.09,3.2,.18,3,rise-3,steel)
      for(const p of [0,1]){
        b.doors.push({...door,y:height(p),primary:!p,id:id+'-'+(p?'bridge':'east')})
        for(const k of signs)block(.13,k*1.29,.23,.18,p*rise,2.56,steel)
        block(.14,0,.26,2.76,p*rise+2.56,.22,blue)
      }
      for(const [l,t] of [[north,-1.2],[1.2,south]])block(0,(l+t)/2,.2,t-l,0,rise+2.56,stone)
      for(const [l,t] of [[-14,0],[2.56,rise],[rise+2.56,top-low]])block(0,(north+south)/2,.2,south-north,l,t-l,stone)
      for(let y=rise+4;y<top-low-2;y+=3.4)for(let z=north+1.6;z<south-1;z+=3){
        block(.12,z,.12,1.78,y,1.64,steel)
        for(const k of signs)block(.19,z+k*.415,.04,.76,y+.1,1.44,'#70838a')
      }
      bindReadingSlab(ground,parent,[X,Z,1,0],bands)
      const releaseDining=dining?bindVisitSlab(ground,parent,[X,Z,1,0],[roomBand]):null
      const root=new T.Group()
      root.position.set(X,low,Z);parent.add(root)
      // Root-local volumes, one full-height shaft between the two halls.
      // Stop exactly at the exterior face, never shelter the open span.
      const covers=G.sys.rainCovers??=new Map()
      const bounds=[{x:lift,z:(back+front)/2,w:3.2,t:front-back,bottom:-.22,top:rise+3}]
      for(const plan of plans)for(const room of plan.rooms)if(room.id!=='cab'){
        bounds.push({x:room.x+room.w/2,z:room.z+room.d/2,w:room.w,t:room.d,
          bottom:plan.y-.22,top:plan.y+3.2})
      }
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,bounds)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:steel}),
        pane=new T.MeshStandardMaterial({color:0x93bdce,transparent:true,opacity:.3,depthWrite:false})
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        releaseDining?.()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        if(cabin?.parent===root)cabin=null
        for(const child of root.children)if(child.isLight)child.dispose?.()
        metal.dispose();pane.dispose()
      })
      function mesh(group,x,y,z,w,h,d,m=metal){
        const o=new T.Mesh(cube,m)
        o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o)
        o.userData.glass=m===pane
        return o
      }
      // ASUCLA RFP pp. 7–8: pale field tiles with inset darker squares,
      // exposed ceiling grid, illuminated menu panels and counter canopy.
      // The corridor reference shows timber soffits and dark padded seating.
      // Placement and patterns are estimates, no historical tenant claim.
      const finish=document.createElement('canvas')
      finish.width=1792;finish.height=384
      const ctx=finish.getContext('2d')
      ctx.fillStyle='#9f9082';ctx.fillRect(0,0,1792,384)
      let seed=104
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      for(let j=0;j<12;j++)for(let i=0;i<56;i++){
        const inset=(i+2)%4===0&&j%4===1
        ctx.fillStyle=inset?'#99816a':['#ede1cc','#e5d8bf','#e9dcc6','#eaddc8'][Math.floor(rand()*4)]
        ctx.fillRect(i*32,j*32,31,31)
        for(let k=0;k<26;k++){
          ctx.fillStyle=k%2?'#67432315':'#ffffff36'
          ctx.fillRect(i*32+rand()*29,j*32+rand()*30,1+rand()*2,1)
        }
      }
      const tile=new T.CanvasTexture(finish)
      tile.colorSpace=T.SRGBColorSpace
      tile.anisotropy=4
      const limestone=new T.MeshStandardMaterial({map:tile,roughness:.63})
      const diffuser=new T.MeshStandardMaterial({color:0xfff1cb,emissive:0xffda92,emissiveIntensity:.85})
      const floor=new T.Mesh(new T.PlaneGeometry(28,south-front),limestone)
      floor.rotation.x=-Math.PI/2;floor.position.set(-14,.003,(front+south)/2)
      root.add(floor)
      if(dining){
        // Match the original half-metre pitch and continue the grout phase.
        const ext=new T.PlaneGeometry(16,14)
        const uv=ext.attributes.uv
        for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getX(n)*16/28,1+(uv.getY(n)-1)*14/(south-front))
        tile.wrapT=T.RepeatWrapping
        const inset=new T.Mesh(ext,limestone)
        inset.rotation.x=-Math.PI/2;inset.position.set(-20,.003,south+7)
        root.add(inset)
      }
      floor.geometry.addEventListener('dispose',()=>{tile.dispose();limestone.dispose();diffuser.dispose()})
      for(const [i,x,z] of lights){
        mesh(root,x,i*rise+2.894,z,1.55,.022,.43,diffuser)
      }
      for(const x of [-26,-24,-22]){
        mesh(root,x,2.47,-2.83,1.68,.036,.14,diffuser)
        mesh(root,x,1.335,-2.58,1.7,.43,.022,pane)
      }
      cabin=new T.Group();root.add(cabin);cabin.position.y=car*rise
      mesh(cabin,lift,-.09,-5.5,3.2,.18,3)
      mesh(cabin,lift,2.68,-5.5,2.9,.1,2.8)
      mesh(cabin,lift,1,-6.73,2.7,.08,.1)
      for(const p of leaves){
        const g=p.mesh=new T.Group()
        root.add(g);sync(p)
        if(p.car)mesh(g,0,0,0,.96,2.56,.09).onBeforeRender=move
        else{
          mesh(g,0,0,0,.034,2.36,1.08,pane).onBeforeRender=move
          for(const k of signs)mesh(g,0,0,k*.57,.09,2.56,.06)
          for(const h of [-1.23,-.23,1.23])mesh(g,0,h,0,.09,.1,1.08)
        }
      }
      for(const [i,x,z,yaw=Math.PI,w=2] of seats){
        const area={get inside(){
          const pos=G.player?.pos
          if(!pos||!origin||Math.abs(pos.y-origin.y-height(i))>.24)return false
          const a=pos.x-origin.x-X,b=pos.z-origin.z-Z
          if(!inHall(a,b,i)||inDining(a,b)!==(z>south))return false
          const dx=a-x,dz=b-z
          const across=dx*Math.cos(yaw)-dz*Math.sin(yaw)
          const forward=dx*Math.sin(yaw)+dz*Math.cos(yaw)
          if(Math.abs(across)>w/2)return false
          if(G.player?.seat?.bench&&Math.abs(forward)<.28)return true
          const radius=G.player?.shape?.r??.4
          // Only the free strip in front, never through a table or back.
          const table=z>south
          return forward>=(table ? .31:.33)+radius-.01&&
            forward<=(table?2.46-.9-radius+.01:1.2)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(w/2.78,1,1)).setPosition(X+x,height(i),Z+z),origin,area)
      }
      for(const [i,x,z] of lights)if(x===-6||x===-14||x===-22||z>south){
        const lamp=new T.PointLight(0xffe8bf,19,7,2)
        lamp.position.set(x,i*rise+2.8,z);lamp.userData.lightSource=true;root.add(lamp)
      }
      return true
    }}
}
