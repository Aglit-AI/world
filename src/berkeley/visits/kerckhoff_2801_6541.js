// map-ref: ucla-kerckhoff-2 · ASUCLA public route study, 2026-12-28
// UCLA Institute of Archaeology, 7–8 Feb 2020, p7 ASUCLA north-up F2 plan.
// https://ioa.ucla.edu/sites/default/files/media/assets/Program%20with%20Abstracts%20-%208th%20Graduate%20Archaeology%20Research%20Conference.pdf#page=7
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/KERCKHOFF.pdf (survey origin)
// https://www.asucla.ucla.edu/accessibility (west F2 bridge, first-floor path below)
// https://www.asucla.ucla.edu/ucla/kerckhoff-coffeehouse (F2, stained glass, brick, wood)
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/e539b96a-ca76-477d-a168-80efb0ab27bc/Kerckhoff%2BCoffeehouse.jpg
// https://newsletter.alumni.ucla.edu/connect/2022/march/campus-eats/images/Kerckhoff%20Coffee%20House.jpg
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/d8a2630f-50c0-405e-8644-708661790a2c/KH-Coffeehouse-Patio-2.jpg
// https://cdn.shopify.com/s/files/1/0296/9062/6101/files/220326_RAD_UCLA-0002_1024x1024.jpg?v=1708968189
// OpenFreeMap 20261220, OSM contributors, z14/2801/6541. Confirmed topology,
// estimated partitions, patio arch, hinge motions, counter, furniture and section.
// Adjacent Ackerman is attached by its own module. No new stairs or levels.
// https://dailybruin.com/2012/02/22/coffee_corners_a_quick_rundown_on_some_of_the_coffee_shops_at_ucla/
// https://www.asucla.ucla.edu/pressreleases/kerckhoff-hall-patio-receives-new-furniture-during-remodeling-efforts
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'
import {handmade} from '../handmade.js'

const id='ucla-kerckhoff',name='Kerckhoff Hall',sides=[-1,1]
const cream='#efdbb5',brick='#9c5040',oak='#684332',iron='#393434',stone='#caa77f'
const available=b=>!b.protected&&!b.authored&&!b.campusArt&&!b.profile&&!b.model&&!b.part&&
  !b.lift&&!b.residence&&!b.tiered&&b.rim?.length===1

export async function apply(data,frame,key,i,j){
  if(i!==2801||j!==6541)return
  const [cx,cz]=frame.position(34.070548,-118.443600)
  const near=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<.65
  const matches=[],links=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.height!==26)continue
    const r=b.rim[0]
    if(r.length===57&&near(r[0],-17.64,-4.32)&&near(r[22],28.37,4.58)&&
      near(r[23],11.05,4.58)&&near(r[24],11.05,20.41)&&near(r[56],-17.64,-.36))matches.push(b)
    if(r.length===4&&near(r[0],-32.48,-4.32)&&near(r[1],-17.64,-4.32)&&
      near(r[2],-17.64,-.36)&&near(r[3],-32.48,-.36))links.push({cell,b})
  }
  if(matches.length!==1||links.length!==1)return
  const hall=matches[0],{cell,b}=links[0],ring=hall.rim[0],bridge=b.rim[0]
  if(![0,56].every((n,k)=>ring[n].every((v,m)=>Math.abs(v-bridge[k+1][m])<.01)))return
  const local=r=>r.map(([x,z])=>[x-cx,z-cz])
  // Keep one tile registration for the pair. A missing adjacent module
  // leaves the guarded Kerckhoff span fully usable.
  const union=await import('../ackermanEast.js').catch(()=>null)
  const art=visit(cx,cz,local(ring),local(bridge),
    deck=>union?.attachUnion(data,cx,cz,bridge,deck))
  // The connector is encoded as a solid 26 m tower. Its four surveyed
  // corners now define the deck and both parapets under the same owner.
  // https://www.openstreetmap.org/way/422876519 (layer 1, entrances at
  // both ends). Direct OSM adds nodes along the four tile edges. Match the
  // same corners and edge envelope, never an adjoining wing or a courtyard.
  const [[left,top],,[right,bottom]]=bridge
  ;(data.authoredSpans??=[]).push({rim:b.rim,matchesSpan(source){
    if(source.direct&&Number(source.id)!==422876519)return false
    if(source.rim.length!==1)return false
    const [points]=source.rim,t=.65
    return bridge.every(([a,b])=>points.some(([x,z])=>Math.hypot(x-a,z-b)<t))&&
      points.every(([x,z])=>x>=left-t&&x<=right+t&&z>=top-t&&z<=bottom+t&&
        Math.min(Math.abs(x-left),Math.abs(x-right),Math.abs(z-top),Math.abs(z-bottom))<t)
  }})
  cell.houses.splice(cell.houses.indexOf(b),1)
  Object.assign(hall,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',
    unknown:false,pitched:false,colour:brick,tile:'#805349'})
  const mask=data.mask
  if(mask){
    const prior=mask.paving
    mask.paving=(x,z)=>art.paved(x-cx,z-cz)||!!prior?.(x,z)
  }
}

function visit(cx,cz,r,bridge,connect){
  const [east,south]=r[22],[patio]=r[23],[west,lo]=r[0],hi=r[56][1]
  const end=bridge[0][0],mid=(lo+hi)/2,entry=south+1.94,limit=entry+1.73
  const cafe=8.55,turn=4.65,north=-10.85,deckEnd=east,flat=patio+7.25
  const door={id:id+'-patio',x:cx+patio,z:cz+entry,length:2.66,normal:Math.PI/2,primary:true}
  const rooms=[],doors=[],features=[],footprints=[],obstacles=[],pieces=[],hits=[],panes=[],seats=[],lamps=[],leaves=[]
  const plan={id:'2',building:id,revision:4,floorLabel:'2',partial:true,estimated:true,y:0,
    rooms,doors,features,footprints,obstacles,windows:[],furniture:[],
    source:'https://ioa.ucla.edu/sites/default/files/media/assets/Program%20with%20Abstracts%20-%208th%20Graduate%20Archaeology%20Research%20Conference.pdf#page=7'}
  const plans=[plan]
  function room(key,label,x,z,u,v,kind='hall'){
    rooms.push({id:key,name:label,x,z,w:u-x,d:v-z,kind,estimated:true})
  }
  room('bridge','Student Union walkway',west,lo,turn,hi)
  room('turn','',turn,lo,cafe,limit)
  room('patio','',cafe,south,patio,limit)
  room('coffee','Kerckhoff Coffeehouse',cafe,north,east,south,'room')
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const outdoors=(x,z)=>x>=patio&&x<=deckEnd&&z>=south&&z<=south+11
  const onBridge=(x,z)=>x>=end&&x<=west&&z>=lo&&z<=hi
  function exit(key,label,x,z,width){
    features.push({id:id+'-'+key,name:label,kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})
    doors.push([x,z,0,width])
  }
  exit('patio','Kerckhoff Patio',patio,entry,door.length)
  // Both landings share the existing deck datum even across cell bakes.
  const deck=surface=>Math.max(surface(door.x,door.z)+.07,surface(cx-23.6,cz+mid)+4.05)
  const joined=connect(deck)
  // The west passage is not a street entrance.
  features.push({id:id+'-west',name:'Ackerman Union bridge',kind:'passage',x:west,z:mid,to:[]})
  doors.push([west,mid,0,2.16])
  doors.push([turn,mid,0,hi-lo],[cafe,entry,0,limit-south],[cafe,-.45,0,2.16])
  features.push({id:'order',name:'Coffee counter',kind:'service',x:20,z:-7.46,to:[],estimated:true})
  function footprint(x,z,w,d,kind,y,h){
    obstacles.push([x,y,z,w,h,d])
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function add(x,z,y,w,h,d,color,kind){
    const p={x,z,y,w,h,d,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='partition'||kind==='furniture')footprint(x,z,w,d,kind,y-h/2,h)
  }
  function contact(x,z,w,d,low,high,kind){
    hits.push({x,z,w,d,y:(low+high)/2,h:high-low})
    if(kind!=='outside')footprint(x,z,w,d,kind,low,high-low)
  }
  const wall=(x,z,w,d,h=4.5,color=cream)=>add(x,z,h/2,w,h,d,color,'partition')
  const furnishing=(x,z,w,d,h,color)=>add(x,z,h/2,w,h,d,color,'furniture')
  for(const q of rooms){
    const x=q.x+q.w/2,z=q.z+q.d/2
    add(x,z,-.14,q.w,.28,q.d,q.kind==='hall'?'#c4af98':'#936b51','slab')
    add(x,z,4.62,q.w,.24,q.d,cream,'slab')
    for(let n=1;n<q.w;n++)add(q.x+n,z,.002,.014,.004,q.d,'#735643')
  }
  wall((west+cafe)/2,lo+.09,cafe-west,.18)
  wall((west+turn)/2,hi-.09,turn-west,.18)
  wall(turn+.09,(hi+limit)/2,.18,limit-hi)
  wall((turn+patio)/2,limit-.09,patio-turn,.18)
  wall((east+cafe)/2,north+.1,east-cafe,.2,4.5,brick)
  wall(east-.11,(north+south)/2,.22,south-north,4.5,brick)

  // Paired hinged doors swing toward the cafe and into the bridge lobby.
  // Set the frame 50 mm in from each pivot. Its outside corner then
  // clears the fixed jamb at every angle. The meeting edges close at z.
  const half=.515,arm=1.08-half
  const opened=[],moving=[]
  // Four short map rectangles follow the rotating panel. A full-open
  // access review uses only the attainable stops of mounted leaves.
  function pose(p,angle){
    return [p.x+arm*Math.sin(angle),p.z+p.side*(1.08-arm*Math.cos(angle)),-p.side*angle]
  }
  function pair(x,z,a,b){
    for(const [u,v] of [[a,z-1.08],[z+1.08,b]]){
      // Rebate the last 8 cm of the jamb on the swing side. The
      // hinge-side frame enters this strip only after clearing x+.05.
      const u0=u===a?u:u+.08,v0=u===a?v-.08:v
      wall(x,(u0+v0)/2,.23,v0-u0,4.5,brick)
      wall(x-.0375,u===a?v-.04:u+.04,.155,.08,4.5,oak)
    }
    add(x,z,3.58,.23,1.84,2.16,oak,'lintel')
    for(const side of sides){
      const rows=Array.from({length:4},()=>[x,0,z,0,2.66,0])
      const p={x,z,side,angle:0,rows}
      leaves.push(p)
      moving.push(...rows)
      const [a,b]=pose(p,Math.PI/2)
      opened.push([a,0,b,half*2,2.66,.09])
    }
  }
  pair(west,mid,lo,hi)
  pair(cafe,-.45,north,south)
  // Open patio arch. The intact brickwork above all three cuts carries
  // the original upper facade. There is no generated room at the portal.
  for(const [a,b] of [[south,entry-1.33],[entry+1.33,limit]])wall(patio,(a+b)/2,.36,b-a,4.5,stone)
  add(patio,entry,4.15,.34,.7,2.66,cream,'lintel')
  for(let i=0;i<20;i++){
    const y=2.88+.92*Math.sqrt(1-((i+.5)/10-1)**2)
    add(patio,entry+(i-9.5)*.133,(3.8+y)/2,.38,3.8-y,.133,stone,'lintel')
    add(patio+.21,entry+(i-9.5)*.133,y,.09,.14,.133,cream)
  }
  wall(patio,(limit+r[24][1])/2,.24,r[24][1]-limit,4.5,brick)
  // Patio-facing leaded bays, each with one translucent sheet and one contact.
  const pitch=(east-patio)/4
  for(let i=0;i<4;i++){
    const x=patio+pitch*(i+.5)
    wall(x,south,pitch-1.4,.32,.86,brick)
    add(x,south,4.01,pitch-1.4,.98,.32,brick,'lintel')
    for(const k of sides)wall(x+k*(pitch/2-.35),south,.7,.32,4.5,brick)
    // Four lights between the actual mullions. Include the projecting
    // sill in the physical and mapped section, not an offset window icon.
    for(let j=0;j<4;j++){
      const step=(pitch-1.4)/4,l=x+(j-2)*step+(j%2?.03:.06)
      const u=x+(j-1)*step-(j%2?.06:.03)
      for(const [a,b] of [[.90,2.76],[2.88,3.48]])
        add((l+u)/2,south,(a+b)/2,u-l,b-a,.035,'glass')
    }
    contact(x,south,pitch-1.4,.21,.86,3.52,'partition')
    contact(x,south,pitch-1.27,.44,.78,.90,'partition')
    for(let j=-2;j<=2;j++)add(x+j*(pitch-1.4)/4,south,2.19,j%2?.06:.12,2.66,.21,cream)
    for(const y of [.84,2.82,3.54])add(x,south,y,pitch-1.27,.12,.44,cream)
  }
  wall((cafe+patio)/2,south,patio-cafe,.23,4.5,brick)

  // Small coloured quarries in the leaded upper lights. Keep a single
  // collision sheet at the glazing plane and the view below unobstructed.
  const quarries=[]
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=patio+pitch*(i+.5)+(j-1.5)*(pitch-1.4)/4
    quarries.push([x,3.18,(i+j)%3])
  }
  // Counter at the brick wall. The equipment stands on the worktop.
  furnishing(19,-8.9,10,.94,1.04,oak)
  add(19,-8.9,1.09,10.1,.1,1.03,stone,'furniture')
  for(const x of [15,18,21,22]){
    for(let n=0;n<3;n++){
      add(x,-8.56,1.19+.10*n,.105,.10,.105,cream)
      add(x,-8.56,1.225+.10*n,.117,.022,.117,iron)
    }
  }
  // ASUCLA describes decorated wood panels. Repeat the inset and
  // rail profile on the lobby side of the actual coffeehouse entry.
  const panels=[]
  for(let n=0;n<20;n++)panels.push([14.25+n*.5,-8.43,.56,.43,.76,false])
  for(const [a,b] of [[lo+.24,-1.72],[.82,south-.22]]){
    const count=Math.floor((b-a)/.55),step=(b-a)/count
    for(let i=0;i<count;i++)panels.push([cafe-.115,a+(i+.5)*step,.74,step-.045,1.16,true])
    contact(cafe-.1375,(a+b)/2,.045,b-a,.16,1.32,'partition')
  }
  contact(19,-8.4075,10,.045,0,1.04,'furniture')
  for(const x of [16,20,23]){
    // Leave the mapped service point at x20 clear for handoff.
    const machine=x===20?19:x
    add(machine,-8.94,1.46,1.1,.64,.59,iron)
    add(machine,-8.63,1.47,.93,.3,.06,stone)
    add(x,north+.2,2.65,2.9,1.03,.12,oak)
    add(x,north+.28,2.65,2.7,.89,.055,'#293432')
    for(let j=0;j<4;j++)add(x,north+.32,2.9-j*.17,1.7+.15*(j%2),.025,.02,cream)
  }
  for(const x of [16,20,23]){
    for(const k of sides)add(x+k*.77,north+.395,3.30,.034,.034,.39,iron)
    add(x,north+.585,3.29,1.78,.085,.11,iron)
    add(x,north+.585,3.23,1.64,.035,.095,LANTERN)
  }
  for(const x of [14,22])wall(x,-2.55,.62,.62,4.5,cream)
  function table(x,z,out=false){
    const kind=out?'outside':'furniture'
    // Thin tops and a trestle instead of a floor-to-top block. The
    // tabletop and bench seats define their own collision envelopes.
    const halfDepth=out ? .34:.39,offset=out?1.60:1.74
    // Carry each footprint down past the walking probe at .45.
    add(x,z,.785,1.30,.07,2*halfDepth,out?cream:'#bc8d61')
    contact(x,z,1.30,2*halfDepth,0,.82,kind)
    for(const side of sides){
      add(x+.46*side,z,.395,.075,.71,.44,iron)
      add(x+.46*side,z,.02,.30,.04,.54,iron)
      const a=z+side*offset
      for(const k of sides)add(x+.53*k,a,.23,.07,.46,.37,iron)
      add(x,a,.49,1.45,.06,.46,out?iron:oak)
      contact(x,a,1.45,.46,0,.52,kind)
      seats.push({x,z:a,side,out,reach:offset-halfDepth})
    }
  }
  for(const x of [12.3,17.1,21.4,25.75])table(x,2.23)
  for(const x of [11.4,17.1,25.75])table(x,-4.68)
  for(const z of [south+5.42,south+9.12])for(const x of [13.2,16.65])table(x,z,true)
  for(const z of [2.23,-4.68])for(const x of z>0?[12.3,17.1,21.4,25.75]:[11.4,17.1,25.75]){
    add(x,z,3.99,.04,1.02,.04,iron)
    add(x,z,3.49,.94,.065,.94,iron)
    add(x,z,3.36,.78,.2,.78,LANTERN)
    add(x,z,3.22,.52,.08,.52,LANTERN)
    lamps.push([x,3.1,z])
  }
  for(const x of [-15,-9,-3,3,6.5])add(x,mid,4.44,.79,.12,.45,LANTERN)
  // Bridge deck is supported above the lower north-south path. It is
  // deliberately not a campusWalk override at the same horizontal position.
  const span=west-end
  add(end+span/2,mid,-.22,span,.44,hi-lo,stone,'slab')
  for(const z of [lo+.12,hi-.12]){
    add(end+span/2,z,.54,span,1.08,.24,brick,'outside')
    add(end+span/2,z,1.12,span,.08,.31,cream)
  }
  // Keep the end of the supported span bounded until the adjacent owner
  // supplies an Ackerman landing. Do not create a destination on bare air.
  if(!joined)add(end+.06,mid,.55,.12,1.1,hi-lo,iron,'outside')
  const live=obstacles.concat(moving),review=obstacles.concat(opened)
  plan.obstacles=live
  const touching=hits.filter(p=>p.y+p.h/2>.12&&p.y-p.h/2<1.85)
  let level,ground,origin,last=0
  function sync(p){
    const [x,z,yaw]=pose(p,p.angle)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(let j=0;j<4;j++){
      const t=(j-1.5)*half/2,q=p.rows[j]
      q[0]=x+t*s;q[2]=z+t*c
      q[3]=.09*Math.abs(c)+half/2*Math.abs(s)
      q[5]=.09*Math.abs(s)+half/2*Math.abs(c)
    }
    if(p.group){p.group.position.set(x,0,z);p.group.rotation.y=yaw}
    if(p.hit)Object.assign(p.hit,{x:origin.x+cx+x,z:origin.z+cz+z,c:Math.cos(yaw),s:Math.sin(yaw)})
  }
  function clearance(p,t,x,z,r){
    const [a,b,yaw]=pose(p,t),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=Math.abs((x-a)*c-(z-b)*s)-.045
    const v=Math.abs((z-b)*c+(x-a)*s)-half
    return Math.hypot(Math.max(0,u),Math.max(0,v))-r
  }
  // Bound every frame corner over the interval, including reversals.
  function clearSweep(p,x,z,r,a,b,n=8){
    const t=(a+b)/2,d=clearance(p,t,x,z,r)
    if(d<=.001)return false
    if(d>.001+Math.hypot(1.08,.045)*Math.abs(b-a)/2)return true
    return n>0&&clearSweep(p,x,z,r,a,t,n-1)&&clearSweep(p,x,z,r,t,b,n-1)
  }
  function move(){
    const player=G.player?.pos
    if(!origin||!player)return
    const now=performance.now(),step=Math.min(.1,(now-last)/1000)*4
    last=now
    for(const p of leaves){
      const x=player.x-origin.x-cx,z=player.z-origin.z-cz,y=player.y-origin.y-level
      const present=y<2.66&&y> -1.8
      const near=present&&Math.abs(x-p.x)<3.45&&Math.abs(z-p.z)<2.1
      const goal=Math.min(Math.PI/2,Math.max(0,p.angle+(near?step:-step)))
      if(goal===p.angle||present&&!clearSweep(p,x,z,G.player.shape?.r??.4,p.angle,goal))continue
      p.angle=goal
      sync(p)
    }
  }
  function patioHeight(x,z){
    if(x<=flat)return level
    const t=(x-flat)/(deckEnd-flat)
    // Same diagonal as the patio quads. Resolve the edge in metre
    // samples so a fresh terrain bake cannot split mesh from support.
    const j=Math.min(10,Math.max(0,Math.floor(z-south)))
    const f=Math.max(0,Math.min(1,z-south-j)),m=Math.min(9,Math.floor(t*10))
    const a=ground(cx+deckEnd,cz+south+j),b=ground(cx+deckEnd,cz+south+j+1)
    return level+(a-level)*t+(b-a)*(m*f+Math.min(f,t*10-m))/10
  }
  const cut=i=>i===22||i===23||i===56
  const art={id,entryId:id+'-patio',door,plans,approach:9,pitch:-.09,
    wall(){},roof(){return null},splitContact:cut,
    paved:(x,z)=>!!locate(x,z)||outdoors(x,z),
    components:lamps.map((position,i)=>({id:id+'-pendant-'+i,glass:false,lightSource:true,
      light:{kind:'pendant',position,floorId:'2',color:'#ffe3b6',control:'always',groupId:id}})),
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(Math.abs(x)>42||Math.abs(z)>45)return false
      move()
      if(onBridge(x,z)&&origin&&G.player?.pos.y<origin.y+level-1.7)return false
      if(touching.some(p=>Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2))return true
      for(const p of leaves){
        const [a,b,yaw]=pose(p,p.angle),c=Math.cos(yaw),s=Math.sin(yaw)
        if(Math.abs((x-a)*c-(z-b)*s)<.045&&Math.abs((z-b)*c+(x-a)*s)<half)return true
      }
      if(locate(x,z)||onBridge(x,z)||outdoors(x,z))return false
      let inside=false
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [a,b]=r[i],[u,v]=r[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    walkAt(X,Z){
      if(level==null)return
      const x=X-cx,z=Z-cz
      if(locate(x,z)){move();return level}
      if(outdoors(x,z))return patioHeight(x,z)
    },
    mapAt(X,Z,height){
      if(level==null)return
      const x=X-cx,z=Z-cz,q=locate(x,z),feet=height+ground(door.x,door.z)-level
      if(!q||feet<-.42||feet>3.7||x<=west||x>=patio&&z>=south)return
      return {name,plans,id:'2',room:q.name||name,x,z,planAngle:0,obstacles:live,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.group?.parent&&p.hit)?review:live}
    },
    interior(b,kit){
      ground=kit.ground;origin=kit.offset
      // ASUCLA identifies the path under the bridge as F1. Use its grade
      // and the patio threshold, not roof returns in the middle of the hall.
      level=deck(ground)
      const {store,solid}=kit
      if(!store||!origin)return
      const ox=cx+origin.x,oz=cz+origin.z,y=level+origin.y
      // The three substituted facade spans retain solid spandrels and
      // foundations, including the west wall beside the lower footpath.
      for(const n of [22,23,56]){
        const [x,z]=r[n],[u,v]=r[(n+1)%r.length]
        for(const [lower,upper] of [[y-12,y],[y+4.5,origin.y+b.eave]])
          store.add(solid(ox+(x+u)/2,oz+(z+v)/2,Math.max(.09,Math.abs(u-x)/2),
            Math.max(.09,Math.abs(v-z)/2),0,lower,upper,'smooth',{noGrip:true}))
      }
      for(const p of hits)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,0,
        y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      store.add(solid(ox+(patio+deckEnd)/2,oz+south+5.5,(deckEnd-patio)/2,5.5,0,-Infinity,y,'roof',
        {sampleTop:(x,z)=>origin.y+patioHeight(x-ox,z-oz)}))
      for(const p of leaves){
        const pos=G.player?.pos
        if(pos&&pos.y-y<2.66&&pos.y-y> -1.8){
          const gap=t=>clearance(p,t,pos.x-ox,pos.z-oz,G.player.shape?.r??.4)
          if(gap(p.angle)<0)p.angle=gap(0)>gap(Math.PI/2)?0:Math.PI/2
        }
        const [x,z,yaw]=pose(p,p.angle)
        p.hit=store.add(solid(ox+x,oz+z,.045,half,yaw,y,y+2.66,'smooth',{noGrip:true,sweepRadius:1.8}))
        sync(p)
      }
    },
    drawElevation(b,k){
      if(!cut(k.i))return false
      const {i,x,z,u,v,top,box,quad,parent,T}=k,y=level??b.base
      const face=(lo,hi,color)=>quad([x,hi,z],[u,hi,v],[u,lo,v],[x,lo,z],color)
      face(y+4.5,top,brick)
      face(y-12,y,brick)
      if(i===22){
        for(let n=0;n<4;n++){
          const a=cx+patio+(n+.5)*pitch
          for(const h of [7.35,11.65]){
            box(a,y+h,z+.085,2.55,2.8,.17,0,stone)
            for(const j of [-1,0,1])box(a+j*.77,y+h,z+.19,.66,2.49,.055,0,'#393e43')
            box(a,y+h+.55,z+.23,2.4,.11,.1,0,cream)
          }
        }
      }
      if(i!==23)return true
      b.doors.push({...door,y},{id:id+'-west',x:cx+west,z:cz+mid,y,normal:-Math.PI/2,length:2.16})
      for(const p of pieces)box(cx+p.x,y+p.y,cz+p.z,p.w,p.h,p.d,0,p.color)
      if(ground){
        const point=(m,n)=>{
          const a=m<=8?patio+(flat-patio)*m/8:flat+(deckEnd-flat)*(m-8)/10,d=south+n
          return [cx+a,patioHeight(a,d),cz+d]
        }
        for(let m=0;m<18;m++)for(let n=0;n<11;n++)
          quad(point(m,n),point(m,n+1),point(m+1,n+1),point(m+1,n),
            ['#a79484','#877d73','#918f89','#a99b89'][(m*3+n+n*m)%4])
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);parent.add(root)
      const cube=new T.BoxGeometry(),frame=new T.MeshStandardMaterial({color:oak})
      const glass=new T.MeshStandardMaterial({color:0x9dc1c2,opacity:.28,transparent:true,roughness:.23,depthWrite:false})
      const covers=G.sys.rainCovers??=new Map()
      const volumes=rooms.map(q=>({x:q.x+q.w/2,z:q.z+q.d/2,w:q.w,t:q.d,bottom:-.28,top:4.74}))
      const mount=()=>{if(root.parent===parent)covers.set(root,volumes)}
      const retire=()=>covers.delete(root)
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      // A single repeating bond on the exposed wall behind the counter.
      const bond=document.createElement('canvas')
      bond.width=256;bond.height=128
      const pen=bond.getContext('2d')
      pen.fillStyle='#bd9275';pen.fillRect(0,0,256,128)
      for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
        pen.fillStyle=['#994c3e','#9c5040','#a25b45','#904739'][(i+5*j+4)%4]
        pen.fillRect(i*64+32*(j%2)+1,j*32+1,62,30)
      }
      const bondMap=new T.CanvasTexture(bond)
      bondMap.colorSpace=T.SRGBColorSpace
      bondMap.wrapS=bondMap.wrapT=T.RepeatWrapping
      bondMap.repeat.set(7,5)
      const board=document.createElement('canvas')
      board.width=128;board.height=256
      const ctx=board.getContext('2d')
      ctx.fillStyle='#834c30';ctx.fillRect(0,0,128,256)
      for(let i=0;i<80;i++){
        ctx.strokeStyle=i%3?'#4a221c40':'#eda76154'
        ctx.beginPath()
        for(let j=0;j<=256;j+=4)
          ctx.lineTo(i*1.7+3*Math.sin(i*.27+j*.036)+Math.sin(i*2+j*.1),j)
        ctx.stroke()
      }
      for(const [m,c] of [[2,'#522c20'],[9,'#c48a57'],[13,'#613622'],[18,'#a26940']]){
        ctx.strokeStyle=c;ctx.lineWidth=3;ctx.strokeRect(m,m,128-2*m,256-2*m)
      }
      const grain=new T.CanvasTexture(board)
      grain.colorSpace=T.SRGBColorSpace
      const wood=new T.MeshStandardMaterial({map:grain,roughness:.63})
      for(const [x,z,h,w,d,side] of panels){
        const panel=mesh(root,x-(side?.0225:0),h,z+(side?0:.0225),w,d,.045,wood)
        if(side)panel.rotation.y=-Math.PI/2
      }
      const brickwork=new T.MeshStandardMaterial({map:bondMap,roughness:.92})
      mesh(root,19,2.25,north+.203,12,4.49,.006,brickwork)
      const tints=[0x397b9a,0xc18d35,0x99443c].map(color=>
        new T.MeshStandardMaterial({color,opacity:.69,transparent:true,roughness:.29,depthWrite:false}))
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        retire()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const child of root.children)if(child.isLight)child.dispose?.()
        bondMap.dispose();grain.dispose();wood.dispose()
        for(const m of [brickwork,glass,frame,...tints])m.dispose()
      })
      function mesh(group,x,y,z,w,h,d,mat){
        const obj=new T.Mesh(cube,mat)
        obj.position.set(x,y,z);obj.scale.set(w,h,d)
        obj.userData.glass=mat===glass||tints.includes(mat);obj.userData.lightSource=false
        group.add(obj)
        return obj
      }
      for(const [x,h,k] of quarries){
        mesh(root,x,h,south-.033,.34,.34,.018,tints[k]).rotation.z=Math.PI/4
        for(const j of sides)for(const d of sides){
          mesh(root,x+j*.125,h+d*.125,south-.052,.36,.023,.018,frame).rotation.z=-j*d*Math.PI/4
        }
      }
      for(const p of panes)mesh(root,p.x,p.y,p.z,p.w,p.h,p.d,glass).onBeforeRender=move
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group)
        mesh(group,0,1.33,0,.028,2.44,2*half-.18,glass).onBeforeRender=move
        for(const side of sides)mesh(group,0,1.33,side*(half-.045),.09,2.66,.09,frame)
        for(const h of [.055,1.03,2.605])mesh(group,0,h,0,.09,.11,2*half-.18,frame)
        sync(p)
      }
      if(origin)for(const {x:a,z:d,side,out,reach} of seats){
        const access={get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-origin.y-y)>.22)return false
          const x=pos.x-origin.x-cx,z=pos.z-origin.z-cz
          if(Math.abs(x-a)>.725)return false
          if(out?!outdoors(x,z):locate(x,z)?.id!=='coffee')return false
          const ahead=side*(d-z),radius=player.shape?.r??.4
          if(player.seat?.bench&&Math.abs(ahead)<.25)return true
          return ahead>=.23+radius-.01&&ahead<=reach-radius+.01
        }}
        addBench(parent,new T.Matrix4().makeRotationY(side>0?Math.PI:0)
          .scale(new T.Vector3(1.45/2.78,1,1)).setPosition(cx+a,y,cz+d),origin,access)
      }
      for(const a of [16,20,23]){
        const light=new T.PointLight(0xffdea7,7,4,2)
        light.position.set(a,3.17,north+.585);light.userData.lightSource=true;root.add(light)
      }
      for(const a of [-15,-9,-3,3,6.5]){
        const lamp=new T.PointLight(0xffedca,12,6,2)
        lamp.position.set(a,4.32,mid);lamp.userData.lightSource=true;root.add(lamp)
      }
      for(const n of lamps.keys()){
        const light=new T.PointLight(0xffe3b6,10,8,2)
        light.position.set(...lamps[n]);light.userData.lightSource=true
        root.add(light)
      }
      return true
    }}
  return art
}
