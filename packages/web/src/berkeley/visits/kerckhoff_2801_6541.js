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
// Adjacent Ackerman is attached by its own module. Lift 1–4 per ASUCLA, upper tower levels inferred from CAAN 4310.
// https://dailybruin.com/2012/02/22/coffee_corners_a_quick_rundown_on_some_of_the_coffee_shops_at_ucla/
// https://www.asucla.ucla.edu/pressreleases/kerckhoff-hall-patio-receives-new-furniture-during-remodeling-efforts
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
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
  Object.assign(hall,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',height:12.41,levels:4,
    unknown:false,pitched:false,colour:brick,tile:'#805349'})
  // Southern lawn, ASUCLA Acceptance rate UCLA and Daily Bruin
  // web.news_.facttransparency.file_ (2023). Keep the stair axis clear
  // and preserve survey specimens. Species and precise heights unknown.
  const trees=[...data.cells.values()].flatMap(c=>c.trees||[])
  for(const [a,d,h] of [[-13,40.4,13],[-2,46,10],[19.8,46.8,12],[25,48,9]]){
    const x=cx+a,z=cz+d,c=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(!c?.trees||trees.some(([u,v])=>Math.hypot(u-x,v-z)<3.2))continue
    c.trees.push([x,z,'garden',{kind:'tree_round_a',height:h}])
  }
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
  // UCLA Summer Sessions, south elevation, 2019-05-16. The stone oriel
  // projects from a lower wing. The pinnacled tower rises behind it.
  // https://summer.ucla.edu/app/uploads/2021/04/IMG_20190516_172720-scaled.jpg
  // Elevations and service stair measured against floor intervals in the
  // model; no as-built section is available. R is the cap, not a story.
  const levels=[-4.05,0,4.74,8.54,12.34,15.46,18.58,21.70]
  const plans=levels.map((y,i)=>i===1?plan:{id:String(i+1),floorLabel:String(i+1),
    building:id,y,estimated:true,partial:true,revision:5,rooms:[],features:[],footprints:[],
    obstacles:[],windows:[],furniture:[],doors:[],source:'https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/KERCKHOFF.pdf'})
  for(const p of plans)p.revision=6
  plans[7].id=plans[7].floorLabel='R'
  const mallX=-10.7,mallZ=r[48][1]+(r[47][1]-r[48][1])*(mallX-r[48][0])/(r[47][0]-r[48][0])
  const salonX=13.32,salonZ=r[40][1]+(r[39][1]-r[40][1])*(salonX-r[40][0])/(r[39][0]-r[40][0])
  const tower={left:-7.24,right:4.19,front:-10.69,rear:3.97}
  function insideRing(x,z){
    let inside=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
    }
    return inside
  }
  const liftX=6.5,liftZ=-8.16,bank=id+'-lift'
  let car,register
  const flights=[],interiorLamps=[]
  const floorIndex=h=>levels.reduce((best,y,i)=>Math.abs(h-y)<Math.abs(h-levels[best])?i:best,1)
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-level:0
  const roomAt=(p,x,z)=>p.rooms.find(q=>q.id==='wing-roof'?insideRing(x,z):
    x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const inCar=(x,z)=>Math.abs(x-liftX)<1.5&&z<liftZ&&z>liftZ-2.55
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
  wall((west-3)/2,lo+.09,-3-west,.18)
  wall(1.65,lo+.09,5.3,.18)
  doors.push([-2,lo,2,0],[6.425,lo,4.25,0])
  wall((west-5.8)/2,hi-.09,-5.8-west,.18)
  wall((turn-2.1)/2,hi-.09,turn+2.1,.18)
  doors.push([-3.95,hi,3.7,0])
  wall(turn+.09,(hi+limit)/2,.18,limit-hi)
  wall((turn+5.8)/2,limit-.09,5.8-turn,.18)
  wall((8+patio)/2,limit-.09,patio-8,.18)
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
    const u=arm*Math.sin(angle),v=p.side*(1.08-arm*Math.cos(angle))
    // Doors in the southern returns swing north into the recess.
    return p.south?[p.x+v,p.z-u,Math.PI/2-p.side*angle]:[p.x+u,p.z+v,-p.side*angle]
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
  // Sheet 7 fixes the north lift between HR and the coffeehouse, paired
  // restrooms, eastern gallery, lounge and Grand Salon. Keep its corridor
  // directly connected to the earlier west/patio route and the same deck.
  // CAAN 4310, 30 Jun 2020: seven stories above grade. ASUCLA accessibility
  // confirms the first four lift landings. Other plates and rooms inferred.
  const coreX=-.3,begin=17.1,run=8.4,finish=begin+run
  const outline=(a,b,f,g)=>[[a,f],[b,f],[b,g],[a,g]]
  function zone(p,label,a,b,f,g,kind='room'){
    p.rooms.push({name:label,x:a,z:f,w:b-a,d:g-f,kind,estimated:true})
  }
  function solid(p,a,b,f,g,lo,high,tint,kind){
    const x=(a+b)/2,z=(f+g)/2,w=b-a,d=g-f
    add(x,z,p.y+(lo+high)/2,w,high-lo,d,tint,'structure')
    if(kind){
      p.obstacles.push([x,p.y+lo,z,w,high-lo,d])
      p.footprints.push({kind,points:outline(a,b,f,g)})
      if(kind==='furniture')p.furniture.push([x,z,w,d])
    }
  }
  const plate=(p,a,b,f,g)=>solid(p,a,b,f,g,-.24,0,p===plan?'#ac815b':'#baad98')
  const partition=(p,a,b,f,g,h,tint=cream)=>solid(p,a,b,f,g,0,h,tint,'partition')
  function furnishingAt(p,x,z,w,d,h,tint=oak){
    solid(p,x-w/2,x+w/2,z-d/2,z+d/2,0,h,tint,'furniture')
  }
  function threshold(p,x,z,w,h,alongX=true){
    p.doors.push([x,z,alongX?w:0,alongX?0:w])
    add(x,z,p.y+(h+2.45)/2,alongX?w:.16,h-2.45,alongX?.16:w,oak,'lintel')
    for(const side of sides)add(x+(alongX?side*w/2:0),z+(alongX?0:side*w/2),p.y+1.23,
      alongX?.11:.22,2.46,alongX?.22:.11,oak)
  }
  const roomsByFloor=[
    ['Veteran Resource Center · 132A','Student services','Resource library','Reception'],
    ['Human Resources','Student Union offices','Art Gallery','Study Lounge'],
    ['Student government','Student organizations','Study Lounge','Meeting room'],
    ['Conference rooms','Student organizations','Meeting room 417','Boardroom']
  ]
  function pairedEntry(p,x,z,label,key){
    p.doors.push([x,z,2.16,0])
    if(key)p.features.push({id:id+'-'+key,name:label,x,z,kind:'exit',publicEntry:true,outdoors:true,to:[]})
    for(const side of sides){
      const rows=Array.from({length:4},()=>[x,p.y,z,0,2.4,0])
      leaves.push({x,z,side,base:p.y,short:true,south:true,angle:0,rows})
      if(p===plan){
        moving.push(...rows)
        opened.push([x+side*1.08,0,z-arm,.09,2.4,2*half])
      }else p.obstacles.push(...rows)
      add(x+side*1.14,z,p.y+1.2,.12,2.4,.22,oak,'jamb')
    }
    add(x,z,p.y+2.5,2.4,.2,.22,oak,'lintel')
  }
  function flight(i,x,start,distance,width){
    const from=plans[i-1],to=plans[i],rise=to.y-from.y,n=Math.ceil(rise/.176)
    const key=id+'-east-stair-'+i
    flights.push({x,z:start,width,distance,from:from.y,rise,n})
    for(const [p,q,z] of [[from,to,start],[to,from,start+distance]]){
      p.features.push({id:key+'-'+p.id,connectionId:key,kind:'stairs',name:i>=4?'Tower stair':'Central stair',x,z,to:[q.id]})
      p.doors.push([x,z,width-.12,0])
    }
    for(let k=0;k<n;k++){
      const z=start+distance*(k+.5)/n,top=from.y+rise*(k+1)/n
      add(x,z,top-.10,width,.2,distance/n,stone,'stair')
      add(x,z-distance/n/2+.02,top-.005,width,.016,.04,oak)
      for(const side of sides){
        const a=x+side*(width/2-.06)
        add(a,z,top+.50,.048,1,.05,iron)
        add(a,z,top+1.01,.09,.08,distance/n,oak)
        hits.push({x:a,z,y:top+.52,w:.09,h:1.04,d:distance/n})
      }
    }
  }
  const stairX=-2,stairZ=-8.22,stairW=1.78,stairRun=7.36
  const ax=stairX-stairW/2,bx=stairX+stairW/2,stairEnd=stairZ+stairRun
  for(const [i,p] of plans.entries()){
    const y=p.y,h=i===7?1.08:levels[i+1]-y-.24
    const wall=(a,b,f,g)=>partition(p,a,b,f,g,i>=4?h+.24:h,i>=4?brick:cream)
    if(i>=4){
      const {left,right,front,rear}=tower
      flight(i,stairX,stairZ,stairRun,stairW)
      // F5 is the common roof deck. The triangulated roof already supplies
      // this slab and the same permanent opening as the stair contacts.
      if(i>4){
        plate(p,left,right,front,stairZ)
        plate(p,left,right,stairEnd,rear)
        plate(p,left,ax,stairZ,stairEnd)
        plate(p,bx,right,stairZ,stairEnd)
      }
      zone(p,['Tower landing','Tower service room','Tower equipment','Tower roof'][i-4],left,right,front,rear)
      for(const x of [left,right])wall(x-.1,x+.1,front,rear)
      wall(left,right,front-.1,front+.1)
      if(i===4){
        wall(left,-1.08,rear-.1,rear+.1);wall(1.08,right,rear-.1,rear+.1)
        pairedEntry(p,0,rear,'Roof access')
        add(0,rear,y+2.74,2.16,.28,.2,brick,'lintel')
        p.rooms.push({name:'Wing roof',id:'wing-roof',kind:'hall',visitRings:[r,outline(left,right,front,rear)],
          x:-20.2,z:-16.8,w:51.6,d:57.6,labelAt:[-8,19],estimated:true})
      }else wall(left,right,rear-.1,rear+.1)
      for(const x of [ax-.04,bx+.04]){
        solid(p,x-.04,x+.04,stairZ,stairEnd,0,1.04,iron,'partition')
        add(x,(stairZ+stairEnd)/2,y+1.06,.12,.08,stairRun,oak)
      }
      if(i===7)solid(p,ax,bx,stairZ,stairZ+.11,0,1.05,iron,'partition')
      if(i!==7){
        interiorLamps.push([1.7,y+h-.08,-2,p.id])
        for(const z of [-8,-4,0])furnishingAt(p,-5.96,z,1.15,2.2,i===4?.88:1.54,i===4?oak:iron)
        for(const z of [front-.125,rear+.125])for(const x of [-5.5,-2.95,1.86]){
          add(x,z,y+1.5,1.67,2.33,.2,stone)
          for(const d of [-.34,.34])add(x+d,z+(z>0?.12:-.12),y+1.5,.59,1.98,.08,'#384448')
        }
      }
      continue
    }
    const left=-16.9,right=10.7,northEnd=hi,southEnd=36.7
    if(i===1){
      plate(p,left,turn,northEnd,limit)
      plate(p,left,right,limit,begin)
    }else plate(p,left,right,northEnd,begin)
    plate(p,left,right,finish,southEnd)
    plate(p,left,-1.6,begin,finish)
    plate(p,1,right,begin,finish)
    for(const x of [-1.64,1.04]){
      solid(p,x-.05,x+.05,begin,finish,0,1.05,iron,'partition')
      add(x,(begin+finish)/2,y+1.07,.14,.08,run,oak)
    }
    if(i>0)flight(i,coreX,begin,run,2.6)
    if(i===0)plate(p,-1.6,1,begin,finish)
    if(i===3)solid(p,-1.6,1,begin,begin+.12,0,1.12,oak,'partition')
    for(const x of [left-.08,right+.08]){
      if(i===1&&x>0)continue
      wall(x-.08,x+.08,northEnd,southEnd)
    }
    if(i===0){
      wall(left,mallX-1.16,southEnd,southEnd+.15)
      wall(mallX+1.16,right,southEnd,southEnd+.15)
      zone(p,'South entrance',mallX-1.16,mallX+1.16,36.7,mallZ,'hall')
      plate(p,mallX-1.16,mallX+1.16,36.7,mallZ)
      pairedEntry(p,mallX,mallZ,'South ramp','south')
    }else wall(left,right,southEnd,southEnd+.15)
    interiorLamps.push([-3.8,y+h-.08,15.9,p.id],[3,y+h-.08,27.5,p.id])
    const [hr,office,gallery,lounge]=roomsByFloor[i]
    const floors=['1','2','3','4']
    p.features.push({id:bank,kind:'lift',connectionId:bank,x:liftX,z:liftZ,liftDir:1,
      name:'Elevator',to:floors.filter(q=>q!==p.id)})
    p.doors.push([liftX,liftZ,1.56,0])
    plate(p,-16.9,5,-10.71,liftZ)
    plate(p,8,cafe,-10.71,liftZ)
    plate(p,-16.9,cafe,liftZ,lo)
    zone(p,hr,-16.9,4.3,-10.71,lo)
    zone(p,'Elevator lobby',4.3,cafe,-10.71,lo,'hall')
    wall(-16.9,cafe,-10.88,-10.71)
    wall(-17.06,-16.9,-10.71,lo)
    wall(4.22,4.38,-10.71,lo)
    if(i!==1){
      plate(p,west,cafe,lo,hi)
      zone(p,'Main hall',west,cafe,lo,hi,'hall')
      if(i===3){
        wall(-17.45,-10,lo,lo+.17);wall(-8,-3,lo,lo+.17)
        threshold(p,-9,lo,2,h)
      }else wall(-17.45,-3,lo,lo+.17)
      wall(-1,4.3,lo,lo+.17)
      wall(-17.45,-5.8,hi-.17,hi);wall(-2.1,cafe,hi-.17,hi)
      if(i===0){
        wall(west,west+.18,lo,mid-1.08);wall(west,west+.18,mid+1.08,hi)
        threshold(p,west,mid,2.16,h,false)
        for(const side of sides){
          const rows=Array.from({length:4},()=>[west,y,mid,0,2.35,0])
          leaves.push({x:west,z:mid,side,angle:0,rows,base:y})
          p.obstacles.push(...rows)
        }
        p.features.push({id:id+'-lower',name:'West entrance',kind:'exit',x:west,z:mid,to:[],publicEntry:true,outdoors:true})
      }else wall(-17.6,-17.44,lo,hi)
      if(i!==3)threshold(p,-2,lo,2,h)
      threshold(p,-3.95,hi,3.7,h)
      plate(p,cafe,27.95,-10.71,4.27)
      zone(p,['Student media','','Student lounge','Conference suite'][i],cafe,27.95,-10.71,4.27)
      wall(cafe-.08,cafe+.08,-10.71,-3.06);wall(cafe-.08,cafe+.08,-1.06,4.27)
      threshold(p,cafe,-2.06,2,h,false)
      wall(cafe,27.95,-10.88,-10.71);wall(cafe,27.95,4.27,4.43)
      wall(27.95,28.11,-10.71,4.27)
      for(const x of [13,19,24])for(const z of [-7,.8]){
        furnishingAt(p,x,z,3.4,1.15,.78)
        for(const a of [-1,0,1])furnishingAt(p,x+a,z-1.37,.54,.55,.47,iron)
      }
      interiorLamps.push([18,y+h-.12,-3,p.id])
    }
    for(const x of i===3?[-13,-8]:[-13,-8,-3])furnishingAt(p,x,-9.5,3.4,.92,.84)
    zone(p,office,left,-5.8,hi,36.7)
    zone(p,'Central hall',-5.8,-2.1,hi,36.7,'hall')
    zone(p,'South hall',-2.1,right,finish,36.7,'hall')
    zone(p,'Central stair',-2.1,1.1,begin,finish,'stairs')
    if(i===1)zone(p,'Gallery hall',3.2,turn,hi,limit,'hall')
    for(const [f,g] of [[hi,4],[6,18],[20,29],[31,36.7]])wall(-5.96,-5.8,f,g)
    for(const z of [5,19,30])threshold(p,-5.88,z,2,h,false)
    for(const z of [12,25]){
      wall(left,-10,z,z+.14);wall(-8,-5.96,z,z+.14)
      threshold(p,-9,z,2,h)
    }
    for(const z of [2,9,16,23,28,34]){
      furnishingAt(p,-13.1,z,4.6,1,.81)
      furnishingAt(p,-13.1,z+1.06,.61,.59,.46,iron)
      add(-13.1,z,y+1.17,.74,.48,.12,iron)
    }
    for(const z of [3,10,20,30])interiorLamps.push([-10,y+h-.09,z,p.id])
    zone(p,'Women’s restroom',-2.1,3.2,hi,6.7,'restroom')
    zone(p,'Men’s restroom',-2.1,3.2,6.7,14.4,'restroom')
    wall(-2.1,3.2,6.62,6.78);wall(-2.1,3.2,14.24,14.4)
    wall(3.04,3.2,hi,14.4)
    for(const [f,g] of [[hi,2],[3.8,9.25],[11.05,14.4]])wall(-2.1,-1.94,f,g)
    for(const z of [2.9,10.15]){
      threshold(p,-2.02,z,1.8,h,false)
      for(const a of [-1.4,1.4]){
        furnishingAt(p,2.25,z+a,.86,.56,.44,cream)
        furnishingAt(p,-.93,z+a,1.14,.55,.82,stone)
      }
    }
    zone(p,gallery,3.2,right,limit,16.6)
    zone(p,lounge,1.1,right,16.6,finish)
    zone(p,'Stair hall',-2.1,3.2,14.4,begin,'hall')
    if(i!==1){wall(3.2,5.8,limit,limit+.13);wall(8,10.7,limit,limit+.13)}
    threshold(p,6.9,limit,2.2,h)
    wall(1.1,4.7,16.51,16.69);wall(6.7,right,16.51,16.69)
    threshold(p,5.7,16.6,2,h)
    if(i!==1){
      wall(3.2,10.7,hi,hi+.16)
      zone(p,'Gallery hall',3.2,right,hi,limit,'hall')
      wall(right,right+.16,hi,limit)
      // A second approach from the stair opens directly into the gallery.
    }else{
      wall(right,right+.16,limit,24.9)
      wall(right,right+.16,34.8,36.7)
    }
    for(const z of [10,12.5,15]){
      furnishingAt(p,9.94,z,1.02,1.15,.82,stone)
      add(10.49,z,y+1.83,.07,1.32,1.35,oak)
      add(10.43,z,y+1.83,.055,1.19,1.21,z===10?brick:'#687b78')
    }
    for(const z of [19,23]){
      furnishingAt(p,6,z,4.3,1.05,.76)
      for(const x of [4.5,5.5,6.5,7.5])furnishingAt(p,x,z+.98,.58,.56,.46,oak)
    }
    if(i===3)for(const z of [19,23])for(const x of [4.5,5.5,6.5,7.5])
      add(x,z+1.25,y+.88,.57,.84,.07,iron)
  }
  // ASUCLA, KGS-1: exposed beams and tiered brass chandeliers over
  // parquet, panelled end gallery, fireplace and tall curtained bays.
  // https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/fa2b384c-ca8c-48f6-bd8b-35dcbd6a296b/KGS-1.jpg
  zone(plan,'Charles E. Young Grand Salon',10.7,29,24.9,36.7)
  plate(plan,10.7,29,24.9,36.7)
  partition(plan,10.7,29,24.74,24.9,7.85)
  partition(plan,10.7,salonX-1.16,36.7,36.86,7.85)
  partition(plan,salonX+1.16,29,36.7,36.86,7.85)
  threshold(plan,salonX,36.78,2.32,7.85)
  for(const side of sides){
    const x=salonX+side*1.22
    partition(plan,x-.06,x+.06,36.86,salonZ,7.85)
  }
  pairedEntry(plan,salonX,salonZ,'Grand Salon terrace','terrace')
  zone(plan,'Terrace door',salonX-1.16,salonX+1.16,36.7,39.1,'hall')
  plate(plan,salonX-1.16,salonX+1.16,36.7,39.1)
  zone(plan,'South terrace',11.1,29,39.1,44.2,'hall')
  add(20.05,41.65,-2.52,17.9,5.04,5.1,brick,'outside')
  add(20.05,41.65,-.1,18,.2,5.2,stone)
  for(const x of [11.22,28.88]){
    add(x,41.65,.49,.24,.98,5.1,brick,'outside')
    add(x,41.65,1,.32,.1,5.2,cream)
  }
  add(20.05,44.07,.49,17.86,.98,.26,brick,'outside')
  add(20.05,44.07,1,18,.1,.34,cream)
  for(const x of [11.3,17.1,23,28.8]){
    add(x,44.05,1.19,.52,2.38,.52,stone,'outside')
    add(x,44.05,2.48,.63,.2,.63,iron)
    add(x,44.05,2.8,.36,.46,.36,LANTERN)
    add(x,44.05,3.09,.51,.14,.51,iron)
  }
  for(const x of [16,20,24]){
    furnishingAt(plan,x,43.18,2.06,.62,.48,oak)
    add(x,43.45,.72,2.06,.52,.09,oak)
  }
  partition(plan,29,29.16,24.9,36.7,7.85)
  partition(plan,10.7,10.86,24.9,29.5,7.85,oak)
  partition(plan,10.7,10.86,31.7,34.8,7.85,oak)
  threshold(plan,10.78,30.6,2.2,7.85,false)
  solid(plan,10.7,29,24.9,36.7,7.85,8.12,cream)
  for(const x of [12,15,18,21,24,27]){
    add(x,30.8,7.56,.38,.58,11.8,oak)
    if(x<16){add(x,25,.98,2.98,1.96,.16,oak);continue}
    for(const a of [-.88,.88])add(x+a,36.52,3,.27,5.8,.23,'#cb9139')
    for(const z of [25,36.59])add(x,z,.98,2.98,1.96,.16,oak)
    add(x,36.59,3.97,1.58,3.55,.14,'#8b9c9d')
    for(const a of [-.55,0,.55])add(x+a,36.47,3.97,.08,3.55,.13,cream)
  }
  for(const x of [15,20,25]){
    add(x,30.8,6.82,.07,1.95,.07,iron)
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5
      add(x+.83*Math.cos(angle),30.8+.83*Math.sin(angle),5.93,.12,.38,.12,LANTERN)
      add(x+.83*Math.cos(angle),30.8+.83*Math.sin(angle),5.66,.18,.14,.18,'#b58a45')
    }
    add(x,30.8,5.68,1.6,.12,1.6,'#ad7f39')
  }
  furnishingAt(plan,20,25.34,3.35,.9,3.07,stone)
  add(20,25.82,1.08,2.46,2.16,.08,iron)
  add(20,25.47,2.55,3.84,.23,1.13,cream)
  for(let n=0;n<47;n++)add(11+n*.38,30.8,.004,.008,.008,11.8,'#84593a')
  // Patio table shades and stepped brick coping. The four original seats
  // stay at the same datum. Clear the passage outside the patio arch.
  const shades=[]
  for(const x of [13.2,16.65])for(const z of [south+5.42,south+9.12]){
    add(x,z,1.83,.063,2.1,.063,iron)
    shades.push([x,z])
  }
  for(const z of [south+3.54,south+7.25]){
    add(patio+.17,z,4.8,.39,9.6,.41,stone)
    add(patio+.17,z,9.66,.54,.19,.54,cream)
  }
  // Narrow cap and low parapet follow each survey turn, keeping the
  // playable roof bounded without bridging across the east court.
  const edgeCaps=[]
  for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[u,v]=r[(i+1)%r.length]
    const w=Math.hypot(u-x,v-z)
    if(w<.02)continue
    edgeCaps.push([(x+u)/2,(z+v)/2,w,-Math.atan2(v-z,u-x)])
  }
  // Piers, coping and stone pinnacles frame the north tower.
  for(const x of [tower.left,tower.right])for(const z of [tower.front,tower.rear]){
    add(x,z,17.5,.77,10.44,.77,brick,'outside')
    for(const [w,y] of [[1,22.8],[.73,23.4],[.48,24],[.26,24.6]])add(x,z,y,w,.63,w,stone)
  }
  for(const y of [15.35,18.47,21.58,22.84]){
    for(const x of [tower.left,tower.right])add(x,-3.36,y,.5,.17,14.7,stone)
    for(const z of [tower.front,tower.rear])add(-1.525,z,y,11.43,.17,.5,stone)
  }
  for(const x of [tower.left,tower.right])for(const z of [-7,-3.4,.2]){
    const dir=x<0?-1:1
    for(const y of [13.85,16.95,20.08]){
      add(x+.16*dir,z,y,.21,2.61,1.96,stone)
      for(const d of [-.44,.44])add(x+.28*dir,z+d,y,.08,2.23,.73,'#33414c')
    }
  }
  // Lower wing, south oriel and projecting buttresses.
  for(const x of [2.2,10.5]){
    add(x,38.76,6.04,.81,12.71,.85,cream)
    add(x,38.76,12.46,1.04,.23,1.05,stone)
  }
  for(const h of [6.4,10.1]){
    add(6.28,40.78,h,3.62,3.11,.34,stone)
    for(const x of [5.16,6.28,7.4]){
      add(x,41.01,h,.91,2.7,.13,'#394850')
      add(x,41.1,h+.41,.95,.12,.11,cream)
    }
    add(6.28,41.04,h-1.58,3.89,.15,.58,cream)
  }
  function stairAt(x,z,h){
    for(const a of flights){
      if(Math.abs(x-a.x)>a.width/2||z<a.z||z>a.z+a.distance)continue
      const top=a.from+a.rise*Math.min(a.n,1+Math.floor((z-a.z)/a.distance*a.n))/a.n
      if(Math.abs(top-h)<1.42)return top
    }
  }
  function lowerWalk(x,z){
    if(x< -23.6||x>west+.2||z<mid-1.08||z>mid+1.08)return
    const t=Math.max(0,(west-x)/(west+23.6))
    return level+levels[0]+t*(ground(cx-23.6,cz+mid)+.035-level-levels[0])
  }

  const live=obstacles.concat(moving),review=obstacles.concat(opened)
  plan.obstacles=live
  const datum=(x,z,h)=>stairAt(x,z,h)??levels[floorIndex(h)]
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
    if(p.group){p.group.position.set(x,p.base??0,z);p.group.rotation.y=yaw}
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
      const present=y-(p.base??0)<2.66&&y-(p.base??0)> -1.8
      const near=present&&Math.abs(x-p.x)<(p.south?2.1:3.45)&&Math.abs(z-p.z)<(p.south?3.45:2.1)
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
  const cut=i=>i===22||i===23||i===56||i===39||i===47
  const onRamp=(x,z)=>Math.abs(x-mallX)<=1.16&&z>=mallZ&&z<=48.1
  function southGrade(z){
    const t=Math.max(0,Math.min(1,(z-mallZ-1.25)/(48.1-mallZ-1.25)))
    return level+levels[0]+t*(ground(cx+mallX,cz+48.1)+.035-level-levels[0])
  }
  const art={id,entryId:id+'-patio',door,plans,approach:9,pitch:-.09,
    tickEntry(X,Z){
      move()
      if(car&&origin)car.tick(X-cx,Z-cz,feet(),true)
    },
    wall(){},
    roof(b,cap){
      return {clipped:true,deckOpening:outline(ax,bx,stairZ,stairEnd).map(([a,d])=>[cx+a,cz+d]),height:()=>cap}
    },splitContact:cut,
    paved:(x,z)=>onRamp(x,z)||!!locate(x,z)||outdoors(x,z)||x>=-23.6&&x<=west&&Math.abs(z-mid)<1.12,
    components:interiorLamps.map(([x,y,z,floorId],i)=>({id:id+'/hall-light/'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,y,z],floorId,color:'#ffe8c2',control:'always',groupId:id}})).concat(lamps.map((position,i)=>({id:id+'-pendant-'+i,glass:false,lightSource:true,
      light:{kind:'pendant',position,floorId:'2',color:'#ffe3b6',control:'always',groupId:id}}))),
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(Math.abs(x)>42||Math.abs(z)>45)return false
      move()
      if(onBridge(x,z)&&x<west-.1&&origin&&G.player?.pos.y<origin.y+level-1.7)return false
      const h=feet(),base=datum(x,z,h)
      if(hits.some(p=>p.y+p.h/2>base+.12&&p.y-p.h/2<base+1.85&&Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2))return true
      for(const p of leaves){
        if(Math.abs(h-(p.base??0))>=2)continue
        const [a,b,yaw]=pose(p,p.angle),c=Math.cos(yaw),s=Math.sin(yaw)
        if(Math.abs((x-a)*c-(z-b)*s)<.045&&Math.abs((z-b)*c+(x-a)*s)<half)return true
      }
      if(roomAt(plans[floorIndex(h)],x,z)||onBridge(x,z)||outdoors(x,z)||inCar(x,z))return false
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
      const h=feet(),i=floorIndex(h)
      if(onRamp(x,z))return southGrade(z)
      const walk=lowerWalk(x,z)
      if(walk!=null&&h< -1.7)return walk
      if(inCar(x,z)){
        const surface=car?.surface(x,z,undefined,h)
        if(surface!=null)return level+surface
        return
      }
      if(roomAt(plans[i],x,z)){move();return level+datum(x,z,h)}
      if(outdoors(x,z))return patioHeight(x,z)
    },
    mapAt(X,Z,height){
      if(level==null)return
      const x=X-cx,z=Z-cz,h=height+ground(door.x,door.z)-level
      const ride=car?.ridingFrom(x,z),p=ride??plans[floorIndex(h)]
      const q=roomAt(p,x,z),stair=stairAt(x,z,h)
      if((!q&&!ride)||h<levels[0]-.5||h>levels.at(-1)+2.83)return
      return {name,plans,id:p.id,room:ride||inCar(x,z)?'Elevator':stair!=null?(z<0?'Tower stair':'Central stair'):q.name||name,
        x,z,planAngle:0,liftStops:()=>car?.stops()??[],obstacles:p.obstacles,outline:true,
        reviewObstacles:()=>p!==plan?p.obstacles:leaves.every(p=>p.group?.parent&&p.hit)?review:live}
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
        for(const [lower,upper] of [[y-12,n===56?y+levels[0]:y],[y+4.5,origin.y+b.eave]])
          store.add(solid(ox+(x+u)/2,oz+(z+v)/2,Math.max(.09,Math.abs(u-x)/2),
            Math.max(.09,Math.abs(v-z)/2),0,lower,upper,'smooth',{noGrip:true}))
      }
      register=(x,z,w,d,a,b,extra={})=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+b,'smooth',{noGrip:true,...extra}))
      for(const [n,a,h] of [[47,mallX,levels[0]],[39,salonX,0]]){
        const [x,z]=r[n],[u,v]=r[n+1]
        const at=q=>z+(q-x)*(v-z)/(u-x)
        const span=(l,r,low,high)=>store.add(solid(ox+(l+r)/2,oz+(at(l)+at(r))/2,
          Math.hypot(r-l,at(r)-at(l))/2,.09,-Math.atan2(at(r)-at(l),r-l),
          y+low,y+high,'smooth',{noGrip:true}))
        span(x,a+1.1,-12,b.eave-level)
        span(a-1.1,u,-12,b.eave-level)
        span(a-1.1,a+1.1,-12,h)
        span(a-1.1,a+1.1,h+2.4,b.eave-level)
      }
      for(const [x,z,w,yaw] of edgeCaps)store.add(solid(ox+x,oz+z,w/2,.14,yaw,
        y+levels[4],y+levels[4]+.95,'smooth',{noGrip:true}))
      register(mallX,(mallZ+48.1)/2,2.32,48.1-mallZ,-12,Math.max(levels[0],southGrade(48.1)-level),
        {sampleTop:(x,z)=>origin.y+southGrade(z-oz)})
      register((west-23.6)/2,mid,west+23.6,2.16,-8,-2.5,{sampleTop:(x,z)=>origin.y+(lowerWalk(x-ox,z-oz)??level+levels[0])})
      for(const p of hits)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,0,
        y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      store.add(solid(ox+(patio+deckEnd)/2,oz+south+5.5,(deckEnd-patio)/2,5.5,0,-Infinity,y,'roof',
        {sampleTop:(x,z)=>origin.y+patioHeight(x-ox,z-oz)}))
      for(const p of leaves){
        const pos=G.player?.pos
        const sill=y+(p.base??0)
        if(pos&&pos.y-sill<2.66&&pos.y-sill> -1.8){
          const gap=t=>clearance(p,t,pos.x-ox,pos.z-oz,G.player.shape?.r??.4)
          if(gap(p.angle)<0)p.angle=gap(0)>gap(Math.PI/2)?0:Math.PI/2
        }
        const [x,z,yaw]=pose(p,p.angle)
        p.hit=store.add(solid(ox+x,oz+z,.045,half,yaw,sill,sill+(p.short||p.base?2.4:2.66),'smooth',{noGrip:true,sweepRadius:1.8}))
        sync(p)
      }
    },
    drawElevation(b,k){
      if(!cut(k.i))return false
      const {i,x,z,u,v,top,box,quad,parent,T}=k,y=level??b.base
      const face=(lo,hi,color)=>quad([x,hi,z],[u,hi,v],[u,lo,v],[x,lo,z],color)
      if(i===39||i===47){
        const ramp=i===47,a=cx+(ramp?mallX:salonX),d=cz+(ramp?mallZ:salonZ),base=y+(ramp?levels[0]:0)
        const point=(q,h)=>[q,h,z+(q-x)*(v-z)/(u-x)]
        face(y-12,base,brick)
        face(base+2.4,top,brick)
        for(const [l,r] of [[x,a+1.1],[a-1.1,u]])
          quad(point(l,base+2.4),point(r,base+2.4),point(r,base),point(l,base),brick)
        b.doors.push({id:id+(ramp?'-south':'-terrace'),x:a,z:d,y:base,normal:0,length:2.16})
        for(const side of sides)box(a+side*1.28,base+1.5,d+.05,.27,3,.49,0,stone)
        box(a,base+2.91,d+.05,3.1,.28,.57,0,cream)
        if(ground&&ramp){
          const edge=(s,t)=>[a+s*1.16,southGrade(t),cz+t]
          for(const [l,r] of [[mallZ,mallZ+1.25],[mallZ+1.25,48.1]])
            quad(edge(-1,l),edge(-1,r),edge(1,r),edge(1,l),stone)
        }
        return true
      }
      face(y+4.5,top,brick)
      face(y-12,i===56?y+levels[0]:y,brick)
      if(i===56){
        const point=(a,b)=>[cx+a,lowerWalk(a,b),cz+b]
        if(ground)quad(point(-23.6,mid-1.08),point(-23.6,mid+1.08),point(west,mid+1.08),point(west,mid-1.08),stone)
        b.doors.push({id:id+'-lower',x:cx+west,z:cz+mid,y:y+levels[0],normal:-Math.PI/2,length:2.16})
      }
      if(i===22){
        for(let n=0;n<4;n++){
          const a=cx+patio+(n+.5)*pitch
          for(const h of [6.45,10.15]){
            box(a,y+h,z+.085,2.55,2.8,.17,0,stone)
            for(const j of [-1,0,1])box(a+j*.77,y+h,z+.19,.66,2.49,.055,0,'#393e43')
            box(a,y+h+.55,z+.23,2.4,.11,.1,0,cream)
          }
        }
      }
      if(i!==23)return true
      b.doors.push({...door,y},{id:id+'-west',x:cx+west,z:cz+mid,y,normal:-Math.PI/2,length:2.16})
      for(const [a,d,w,yaw] of edgeCaps){
        box(cx+a,y+levels[4]+.42,cz+d,w,.84,.24,yaw,brick)
        box(cx+a,y+levels[4]+.895,cz+d,w+.04,.11,.33,yaw,cream)
      }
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
      for(const [a,d] of shades){
        const rim=i=>[cx+a+1.31*Math.cos(i*Math.PI/4),y+2.6,cz+d+1.31*Math.sin(i*Math.PI/4)]
        for(let i=0;i<8;i++)k.tri(rim(i),[cx+a,y+3.06,cz+d],rim(i+1),i%2?cream:'#f4f0e6')
      }
      if(ground&&origin&&register){
        // Hedge planters hug the slope, outside the accessible entrance.
        for(const [a,d] of [[-14.5,39],[-7,39],[-4,39],[17,45.1],[20,45.1],[23,45.1]]){
          const h=ground(cx+a,cz+d)-y
          box(cx+a,y+h+.24,cz+d,2.91,.7,1.12,0,'#425733')
          box(cx+a,y+h+.61,cz+d,2.8,.15,.96,0,'#576d43')
          register(a,d,2.91,1.12,h-.1,h+.69)
        }
      }
      for(const [a,h,d] of interiorLamps)box(cx+a,y+h,cz+d,1.62,.065,.34,0,LANTERN)
      if(origin&&register){
        const put=(a,h,d,w,t,l,c)=>box(cx+a,y+h,cz+d,w,t,l,0,c)
        const base=y+origin.y
        const start=Math.min(3,floorIndex(feet()))
        const order=plans.slice(0,4).map(q=>q.id).sort((a,b)=>(b===plans[start].id)-(a===plans[start].id))
        car=installLifts({T,G,root,base,plans,box:put,zone(){},
          wall(a,h,d,w,t,l,c){put(a,h+t/2,d,w,t,l,c);register(a,d,w,l,h,h+t)},
          liftBanks:[{id:bank,name,xs:[liftX],z:liftZ,dir:1,levels:order,
            labels:{1:'1 · West entrance',2:'2 · Coffeehouse',3:'3 · Study lounge',4:'4 · Meeting rooms'}}]})
        car.bind((a,d)=>register(a,d,1.56,.1,levels[0]-.2,levels[3]+3.5))
      }
      const mounted=car
      const unbind=bindVisitSlab(ground,parent,[cx,cz,1,0],[[-16.9,10.7,-36.7,10.71],[10.7,27.95,-4.27,10.71],[mallX-1.16,mallX+1.16,-mallZ,-36.7]])
      const cube=new T.BoxGeometry(),frame=new T.MeshStandardMaterial({color:oak})
      const glass=new T.MeshStandardMaterial({color:0x9dc1c2,opacity:.28,transparent:true,roughness:.23,depthWrite:false})
      const covers=G.sys.rainCovers??=new Map()
      const volumes=plans.slice(0,7).flatMap(p=>p.rooms.filter(q=>q.id!=='wing-roof'&&q.name!=='South terrace').map(q=>({x:q.x+q.w/2,z:q.z+q.d/2,w:q.w,t:q.d,bottom:p.y-.28,top:p.y+3.5})))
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
        unbind?.();mounted?.dispose()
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
        if(p.short||p.base)group.scale.y=2.4/2.66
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
