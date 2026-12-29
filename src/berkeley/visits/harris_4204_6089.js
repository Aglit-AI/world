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
// working center car of four. Upper balcony only. No garage or levels 1/2.
// https://www.harristheaterchicago.org/sites/default/files/downloads/SeatMapSept2019_STAIRSTEPS.pdf
// https://www.harristheaterchicago.org/accessibility
// L3 banks, A/B, wheelchair positions, relative stair counts from chart.
// Section, portals, rooms, backstage support and finishes reconstructed.
// Welcome Guide pp6,8. No survey of service rooms or exact WC bays.
// Access past ticket scan in the real building is ticketed.
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

// West approach from the NW Exelon north apron to the box office.
// 2022 Welcome Guide pp3–4. Harris / Kyle Flubacker 2016, and
// https://lattesandrunways.com/wp-content/uploads/2019/04/guide-to-chicagos-millennium-park-harris-theater-1024x768-1.jpeg
// Display graphics are original wayfinding. Estimated pavement widths,
// case positions and trim. Preserve both installed threshold datums.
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
  const [dx,dz]=world(0,0),door={id:id+'-main',x:dx,z:dz,width:2.4,length:2.4,normal:angle,primary:true}
  const rim=rings[0],half=Math.abs(rim[edge][0])
  const entry='5',down='3',shaft=id+'-center',bottom=-4.48
  const start=19.4,run=.34,turn=start+14*run,resume=turn+1.6,end=resume+14*run
  const source='https://www.harristheaterchicago.org/sites/default/files/downloads/CMS%20Leaping%20Leopold%20Welcome%20Guide.pdf'
  function level(id,y){
    return {building:'harris-theater-chicago',id,floorLabel:'Level '+id,y,revision:3,estimated:true,partial:true,
      mapOrigin:'generated-collision',source:source+'#page=5',rooms:[],doors:[],features:[],windows:[],footprints:[],furniture:[]}
  }
  // Our Space | Lobby Level 3, and Welcome Guide pp 4–6.
  // Retain a continuous concourse from the stair toes into the waiting
  // area. Keep the rear wall inside the existing terrain support skirt.
  const rear=36.7,mid=(start+rear)/2,seatDepth=rear-1.04
  const five=level(entry,0),three=level(down,bottom),plans=[five,three]
  const pieces=[],contacts=[],panes=[],lights=[],leaves=[],obstacles=[],benches=[]
  const extent=14.6,rake=38.5,rowPitch=1.42,front=rake+7*rowPitch
  const chairs=[],signs=[],steps=[0,.30,.60,rowPitch]
  const tread=(n,j,outer)=>bottom+(outer&&n<=1?0:n===0?(j+1)*.15:(2-n)*.45-(j+1)*.15)
  function balconyHeight(a,d){
    if(d<rake)return bottom
    const n=Math.min(6,Math.floor((d-rake)/rowPitch)),u=d-rake-n*rowPitch
    if(a>=12.9||a>=4&&a<5.4)return tread(n,u<steps[1]?0:u<steps[2]?1:2,a>=12.9)
    return bottom+(1-n)*.45
  }
  five.revision=three.revision=4
  function room(f,key,x,w,a,b,name='',kind='hall'){
    f.rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,name,kind})
  }
  room(five,'lobby',0,30,0,start,'Upper Randolph Lobby')
  room(five,'landing',0,6,start,25.6)
  room(three,'lower',0,10,end,rear,'Level 3 Lobby')
  room(three,'landing',0,6,21.6,end)
  five.doors.push([0,0,2.4,0])
  five.doorIds=[door.id]
  five.glazingLines=[[-15,0,-1.32,0],[1.32,0,15,0]]
  five.features.push({id:id+'-wait',kind:'service',name:'West waiting seats',x:10,z:-11.86,to:[]})
  five.features.push({id:id+'-main',kind:'exit',name:'Upper Randolph Street · West to Welcome Center',x:0,z:0,publicEntry:true,outdoors:true,to:[]},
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
  let floor,terrain,origin,last=0,car,mount
  const grades=[]
  // In Harris coordinates +x goes west, +z north. The Exelon landing
  // begins at x 37.86–37.92, clear of the last slab at 37.80.
  const west=[]
  for(let j=0;j<35;j++){
    const a=3.5+j,b=Math.min(a+1,37.8)
    const lo=a>=32?-.4:a>=17?.12:0,hi=a>=32?1.8:a>=17?2.85:4.4
    west.push({x:(a+b)/2,z:(lo+hi)/2,w:b-a,t:hi-lo,h:.18,y:0})
  }
  function approach(x,z){
    if(x<3.5||x>37.8)return
    const p=west[Math.floor(x-3.5)]
    if(p&&Math.abs(z-p.z)<=p.t/2)return p
  }
  const cases=[10, -10].map(x=>({x,z:.81,w:1.2,t:.44,h:2.18,y:1.09}))
  function caseHit(x,z){return cases.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)}
  function paved(a,b){
    const [x,z]=local(a,b)
    return !!approach(x,z)||caseHit(x,z)||z>=0&&z<=8&&Math.abs(x)<3.6||plans.some(f=>locate(f,x,z))
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function at(x,z,y=feet()){
    const a=Math.abs(x),d=-z
    if(rings.slice(1).some(r=>inside(r,x,z)))return
    if(z>0&&z<=8&&a<=3.5)return grades[Math.min(15,Math.floor(z*2))]??0
    const band=approach(x,z)
    if(band)return band.y+.09
    if(a<=15&&d>=0&&d<=start)return 0
    if(a<=extent&&d>=end&&d<=front)return balconyHeight(a,d)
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
    const depth=a>=rake ? .48 : .26
    add(x,(a+b)/2,y-depth/2,w,depth,b-a,color,true).stair=true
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
      if(d+span/14>33.4&&d-span/14<35.54)continue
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
    for(const [a,b] of [[start,33.4],[35.54,rear]])wall(k*5,(a+b)/2,.2,b-a,bottom,9.08)
    wall(k*5,34.47,.2,2.14,bottom+2.64,6.44)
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
    leaves.push({k,hinge:k*1.16,x:k*.5825,z:0,a:0,w:1.155,t:.07,open:0})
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
  // Level 3. A faces the audience's right looking south. Keep the
  // original lined rear wall and route around it from both stair toes.
  const wood='#925735',carpet='#34353c',amber='#f2a127'
  const seatBank=(x,d,y,n)=>{
    const w=n*.5
    contacts.push({x,z:-d,y:y+.47,w,t:.44,h:.94,bank:true})
    for(let i=0;i<n;i++)chairs.push({x:x+(i-(n-1)/2)*.5,d,y,dir:d<rear?-1:1})
  }
  room(three,'upper-balcony',0,extent*2,rear,front,'Upper Balcony')
  slab(0,rear,rake,extent*2,bottom,carpet)
  add(0,(rear+front)/2,-.22,extent*2,.26,front-rear,iron,true)
  for(const k of sides){
    const west=k>0,letter=west?'A':'B',portal=k*13.75
    room(three,'foyer-'+letter,k*9.8,9.6,33.4,rear,'Door '+letter+' foyer')
    three.doors.push([k*5,-34.47,0,2.14],[portal,-rear,1.46,0])
    slab(k*9.8,end,rear,9.6,bottom,slate)
    add(k*9.8,(end+rear)/2,-.22,9.6,.26,rear-end,yellow,true)
    wall(k*9.8,end,9.6,.14,bottom,4.14,cream)
    wall(k*extent,(end+rear)/2,.16,rear-end,bottom,4.14,yellow)
    wall(k*9.01,rear,8.02,.18,bottom,4.14,wood)
    wall(k*14.54,rear,.12,.18,bottom,4.14,iron)
    wall(portal,rear,1.46,.18,bottom+2.6,1.54,iron)
    signs.push([portal,bottom+2.98,-rear+.1,1.41,.55,'DOOR '+letter,'Upper Balcony'])
    for(const t of sides)add(portal+t*.76,rear-.105,bottom+1.3,.05,2.6,.04,LANTERN)
    for(let i=0;i<3;i++){
      const u=6.6+3.2*i,x=k*u,key='suite-'+letter+i
      const label=(west?['All-gender WC','Men’s restroom','Women’s restroom']:['Ushers','Storage','Technical office'])[i]
      room(three,key,x,3.2,end,33.4,label)
      three.doors.push([x,-33.4,1.34,0])
      if(west)three.features.push({id:id+'-'+key,kind:i?'restroom':'accessibleRestroom',name:label,x,z:-32.3,to:[]})
      if(i)wall(k*(u-1.6),(end+33.4)/2,.12,33.4-end,bottom,4.14,cream)
      for(const t of sides){
        wall(x+t*1.135,33.4,.93,.14,bottom,4.14,amber)
        add(x+t*1.135,33.48,bottom+.115,.927,.23,.02,silver)
        add(x+t*.712,33.48,bottom+1.17,.045,2.34,.025,LANTERN)
      }
      wall(x,33.4,1.34,.14,bottom+2.34,1.80,amber)
      // Parked pocket panels leave the full clear width.
      for(const t of sides)add(x+t*.695,33.4,bottom+1.16,.05,2.32,.16,iron)
      signs.push([x,bottom+2.68,-33.48,1.84,.49,label,'Level 3'])
      add(x,32,-.39,1.27,.08,.27,LANTERN)
      add(x,35,-.39,2.81,.08,.14,LANTERN)
      if(west){
        const wc=x-.83
        wall(wc,31.04,.48,.78,bottom,.4,cream)
        add(wc,30.77,bottom+.63,.47,.26,.21,cream)
        add(wc,31.18,bottom+.417,.37,.035,.4,silver)
        add(wc,31.18,bottom+.436,.25,.012,.28,slate)
        add(x-1.42,31.25,bottom+.84,.05,.052,1.05,silver)
        wall(x+.9,30.91,.97,.55,bottom,.84,slate)
        add(x+.9,30.91,bottom+.867,1,.055,.58,cream)
        add(x+.9,30.96,bottom+.897,.55,.015,.32,silver)
        add(x+.9,30.74,bottom+.99,.06,.2,.07,silver)
        add(x+.9,30.63,bottom+1.59,.89,.9,.038,'#9cb6be')
        if(i)wall(x-.14,31.28,.05,1.32,bottom,1.87,silver)
        for(let j=0;j<5;j++)add(x,30.602,bottom+.37*j+.1,3.03,.013,.02,'#bbb5a7')
      }else if(i===1){
        for(const t of sides){
          wall(x+t*1.18,31.84,.56,2.15,bottom,2.2,iron)
          for(let j=0;j<4;j++){
            add(x+t*.88,31.84,bottom+.48*j+.26,.055,.42,2.1,wood)
            add(x+t*.84,31.84,bottom+.48*j+.26,.03,.095,.43,cream)
          }
        }
      }else{
        wall(x,30.96,2.46,.64,bottom,.74,wood)
        add(x,31,bottom+1.06,.87,.51,.07,iron)
        add(x,31.04,bottom+1.06,.79,.43,.02,'#608694')
        seatBank(x,32.49,bottom,1)
      }
    }
    wall(k*extent,(rear+front)/2,.16,front-rear,bottom-2.3,6.44,iron)
    for(let j=0;j<26;j++){
      const d=rear+(j+.5)*(front-rear)/26
      add(k*14.49,d,bottom+.97,.07,6.28,.412,j%2?wood:'#ab653e')
      if(j%5===2)add(k*14.44,d,bottom+2.67,.04,1.82,.071,LANTERN)
    }
    lights.push({floorId:down,position:[k*9.8,-.56,-35]})
  }
  for(let n=0;n<7;n++){
    const a=rake+n*rowPitch,b=a+rowPitch,y=bottom+(1-n)*.45
    slab(0,a,b,8,y,carpet)
    seatBank(0,a+.24,y,n===0?14:n===6?13:16)
    for(const k of sides){
      slab(k*9.15,a,b,7.5,y,carpet)
      // Leave J 25/27/29 and 26/28/30 free at grade.
      if(n<6)seatBank(k*(n===0?10.1:n===1?8.4:9.15),a+.24,y,n===0?5:n===1?12:15)
      for(const outer of [false,true]){
        const x=k*(outer?13.75:4.7),w=outer?1.7:1.4
        if(outer&&n<=1){slab(x,a,b,w,bottom,carpet);continue}
        for(let j=0;j<3;j++){
          const h=tread(n,j,outer)
          slab(x,a+steps[j],a+steps[j+1],w,h,carpet)
          add(x,a+steps[j]+.022,h+.004,w-.035,.008,.038,cream)
          add(x+k*(w/2-.075),a+steps[j]+.1,h+.005,.092,.01,.085,LANTERN)
        }
      }
    }
    add(0,a+.67,-.41,26,.11,.09,n%2?iron:'#68544a')
  }
  // Harris Theater Technical Specifications 6/30/20 pp1–2.
  // Stage view from the balcony. Nominal opening 45 by 30 feet,
  // 45 feet to back wall, 52 by 36 foot sprung dance floor. Inferred
  // section and rigging, no claim on the subgrade dock or setup room.
  // https://www.harristheaterchicago.org/sites/default/files/downloads/Harris%20Theater%20Technical%20One-Pager%206.30.20.pdf
  const low=bottom-2.25
  wall(0,front-.05,29.2,.10,low,1.13,'glass').guard=true
  add(0,front-.05,low+1.155,29.2,.05,.13,bronze)
  const ft=.3048,pro=50.35,back=pro+45*ft,deck=-13.25,opening=45*ft,head=deck+30*ft
  const depth=back-front,centre=(back+front)/2,wing=extent-opening/2
  add(0,centre,-.22,2*extent,.26,depth,iron)
  add(0,centre,deck-.15,2*extent,.3,depth,'#242127')
  add(0,back,deck+6.45,2*extent,12.9,.14,iron)
  add(0,pro,(head-.35)/2,opening,-.35-head,.37,'#553428')
  add(0,pro-.21,head+.09,opening,.18,.07,bronze)
  // Clear central field. Fluted timber returns and black masking legs.
  for(const k of sides){
    add(k*extent,centre,deck+6.45,.16,12.9,depth,iron)
    add(k*(extent-wing/2),pro,deck+6.45,wing,12.9,.37,'#42291f')
    for(let j=0;j<24;j++)
      add(k*(opening/2+(j+.5)*wing/24),pro-.214,deck+6.45,wing/24-.036,12.9,.078,j%3?wood:'#ad7046')
    for(let j=0;j<5;j++){
      const z=pro+1.2+2.38*j
      add(k*(opening/2+1.41),z,deck+5.334,6.096,10.668,.084,'#14141c')
      add(k*(opening/2-1.62),z-.065,deck+5.334,.085,10.668,.15,'#29252b')
    }
    for(let j=0;j<6;j++)add(k*7.73,pro-.48,head-.42*j,.76,.39,.38,iron)
    for(let j=0;j<7;j++)add(k*14.49,front+(j+.5)*(pro-front)/7,deck+6.45,.085,12.9,.24,wood)
  }
  for(let j=0;j<5;j++)add(0,pro+1.2+2.38*j,head+1.82,10.35,3.64,.09,'#14141c')
  for(let j=0;j<8;j++)add(0,pro+(j+.5)*4.5*ft,deck+.019,52*ft,.038,4.5*ft-.012,j%2?'#64636a':'#68676d')
  // Neutral cyclorama and overhead wash. No performance or scenic imagery.
  add(0,back-.42,deck+4.65,16.5,9.3,.08,'#9698ad')
  add(0,pro+.58,head-.23,13,.13,.14,iron)
  for(let j=-5;j<=5;j++){
    add(j*1.16,pro+.58,head-.46,.29,.36,.39,iron)
    add(j*1.16,pro+.58,head-.655,.23,.031,.27,LANTERN)
  }
  lights.push({floorId:down,position:[0,-.71,-42]})
  // Only barriers contribute to routing. Treads are supporting surfaces.
  for(const p of contacts){
    if(p.stair)continue
    const bottom=p.y-p.h/2
    obstacles.push([p.x,bottom,p.z,p.w,p.h,p.t])
    for(const f of plans)for(const r of f.rooms){
      const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
      const u=Math.max(p.z-p.t/2,r.z),v=Math.min(p.z+p.t/2,r.z+r.d)
      if(b<=a||v<=u)continue
      const y=p.bank||p.guard&&-p.z>=rear?p.y-.47:f.y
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
      const {x,z}=pose(p,p.open<0?-1:1)
      snapshot.push([x,0,z,p.t,2.76,p.w])
    }
    return snapshot
  }
  function liveLeaf(p){
    const co=Math.abs(Math.cos(p.a)),si=Math.abs(Math.sin(p.a))
    obstacles.push([p.x,0,p.z,p.w*co+p.t*si,2.76,p.t*co+p.w*si])
  }
  // Check the full sector from the actual pose before sweeping a
  // leaf into a visitor who has just rounded the display case.
  function clear(p,x,z,from,to){
    const u=p.k*(p.hinge-x),v=z,r=(G.player?.shape?.r??.4)
    const lo=Math.min(from,to)*Math.PI/2,hi=Math.max(from,to)*Math.PI/2
    const bearing=Math.atan2(v,u)
    if(from!==to&&bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>p.w+r+.04
    function outside(theta){
      const a=u*Math.cos(theta)+v*Math.sin(theta)
      const b=v*Math.cos(theta)-u*Math.sin(theta)
      return Math.hypot(Math.max(0,-a,a-p.w),Math.max(0,Math.abs(b)-.035))>=r-1e-7
    }
    return outside(lo)&&outside(hi)
  }
  function update(){
    const player=G.player?.pos,now=performance.now()
    if(!player||!origin||now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const y=player.y-origin.y-floor
    const active=y+.16<2.76&&y+1.85>0
    const near=active&&Math.abs(x)<2.45&&Math.abs(z)<3.7
    const step=Math.min(100,now-last)*.004
    last=now
    let changed=false
    for(const p of leaves){
      let goal=near?(p.open<0?-1:1):0
      if(goal===p.open)continue
      if(active&&!clear(p,x,z,p.open,goal)){
        if(!near||p.open!==0||!clear(p,x,z,0,-1))continue
        goal=-1
      }
      p.open+=Math.max(-step,Math.min(step,goal-p.open))
      changed=true
    }
    if(!changed)return
    obstacles.length=fixed
    for(const p of leaves){
      Object.assign(p,pose(p,p.open))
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
      if(caseHit(x,z))return true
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
      if(h==null||z>=-.1||approach(x,z))return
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
      for(const p of west){
        let high=-Infinity
        for(const k of [-.5,0,.5])for(const j of [-.5,0,.5])
          high=Math.max(high,ground(...world(p.x+k*p.w,p.z+j*p.t)))
        p.y=high+.075-floor-.09
      }
      for(const p of cases){
        const band=approach(p.x,p.z)
        p.y=p.h/2+(band?band.y+.09:ground(...world(p.x,p.z))-floor)
      }
      if(!store)return
      function hit(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle+(p.a||0),
          y-p.h/2,y+p.h/2,'wall',extra))
      }
      for(const p of west)hit(p,{stair:true})
      for(const p of cases)hit(p,{noGrip:true})
      for(const p of contacts)hit(p,p.stair?{stair:true}:{noGrip:true})
      for(let n=0;n<16;n++)hit({x:0,z:(n+.5)/2,y:grades[n]-.12,w:7,h:.24,t:.5},{stair:true})
      mount={hit}
      const upper=Math.max(.1,b.base+b.height-floor-4.6)
      hit({x:0,z:0,y:4.6+upper/2,w:half*2,h:upper,t:.22},{noGrip:true})
      // No leaf reset on remount. Initialize poses from the near field.
      if(G.player?.pos){
        const [x,z]=local(G.player.pos.x-offset.x,G.player.pos.z-offset.z)
        if(feet()+.16<2.76&&feet()+1.85>0)for(const p of leaves){
          if(clear(p,x,z,p.open,p.open))continue
          p.open=[1,0,-1].find(t=>clear(p,x,z,t,t))??p.open
        }
      }
      obstacles.length=fixed
      for(const p of leaves){
        Object.assign(p,pose(p,p.open))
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
      for(const p of west){
        draw(p.x,p.y,p.z,p.w,p.h,p.t,'#c6bfb4')
        draw(p.x-p.w/2+.007,p.y+.0905,p.z,.014,.001,p.t,'#9f988e')
        const count=Math.ceil(p.t/1.32)
        for(let j=1;j<count;j++)draw(p.x,p.y+.0905,p.z+p.t*(j/count-.5),p.w,.001,.012,'#a9a398')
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
      // Black portrait display cases flanking the lobby. Street and
      // counter faces use current game destinations, no dated event ads.
      const finishes=[]
      function display(x,y,z,w,h,label,caption){
        const canvas=document.createElement('canvas')
        canvas.width=512;canvas.height=Math.round(512*h/w)
        const ctx=canvas.getContext('2d'),height=canvas.height
        ctx.fillStyle='#101423';ctx.fillRect(0,0,512,height)
        ctx.fillStyle='#eccac7';ctx.fillRect(0,0,512,height*.062)
        ctx.fillStyle='#fff1d9'
        if(height>500){
          ctx.font='bold 37px sans-serif';ctx.fillText('HARRIS THEATER',32,125)
          for(let i=0;i<17;i++){
            ctx.strokeStyle=i%3?'#9b5085':'#e6af7c';ctx.lineWidth=5
            ctx.beginPath();ctx.moveTo(24,228+i*14);ctx.bezierCurveTo(150,565-i*8,270,90+i*9,488,355+i*11);ctx.stroke()
          }
          ctx.font='bold 54px sans-serif';ctx.fillText(label,30,height-151,452)
          ctx.font='30px sans-serif';ctx.fillText(caption,32,height-76,448)
        }else{
          ctx.textAlign='center';ctx.font='bold 41px sans-serif'
          ctx.fillText(label,256,height*.49,478)
          ctx.font='26px sans-serif';ctx.fillText(caption,256,height*.8,472)
        }
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map}),geometry=new T.PlaneGeometry(w,h)
        const panel=new T.Mesh(geometry,mat)
        if(z===-33.48)panel.rotation.y=Math.PI
        panel.position.set(x,y,z);panel.userData.lightSource=true
        root.add(panel);finishes.push(geometry,mat,map)
      }
      for(const p of cases){
        const y=p.y-1.09
        draw(p.x,y+.075,p.z,1.2,.15,.44,iron)
        draw(p.x,y+1.165,p.z,1.16,2.03,.28,'#1d2029')
        display(p.x,y+1.165,p.z+.145,1.045,1.905,p.x>0?'←  Box Office':'Box Office  →','205 East Randolph')
      }
      for(const x of [-2,0,2])display(x,3.3,-10.738,1.8,.65,
        x===0?'BOX OFFICE':'HARRIS THEATER',x===0?'Upper Randolph':'Music and Dance')
      for(const args of signs)display(...args)
      if(terrain)bindVisitSlab(terrain,parent,[dx,dz,c,s],[[-extent,extent,end,back]])
      const cover=G.sys.rainCovers??=new Map()
      cover.set(root,[{x:0,z:-start/2,w:30,t:start,bottom:-.16,top:4.64},
        {x:0,z:-(end+front)/2,w:2*extent,t:front-end,bottom:low-.24,top:0}])
      function retireCases(){
        cover.delete(root)
        for(const item of finishes)item.dispose()
        parent.removeEventListener('removed',retireCases)
      }
      parent.addEventListener('removed',retireCases)
      if(origin)for(const [x,d,y] of benches){
        const [u,v]=world(x,-d)
        const anchor=origin
        const access={get inside(){
          const actor=G.player,pos=actor?.pos
          if(!pos||Math.abs(pos.y-anchor.y-base-y)>.24)return false
          const [a,b]=local(pos.x-anchor.x,pos.z-anchor.z)
          if(Math.abs(a-x)>1.25||!locate(y<0?three:five,a,b))return false
          const forward=b+d
          if(actor.seat?.bench)return Math.abs(forward)<.26
          return forward>=.34+(actor.shape?.r??.4)&&forward<=1.46
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,base+y,v),anchor,access)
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
      // Tufted backs, cushion, pedestal and shared arms in a single batch.
      const cloth=new T.MeshStandardMaterial({roughness:.87})
      const kit=[[0,.46,0,.456,.12,.427,0x34313d],[0,.71,.175,.454,.45,.085,0x24232c],
        [0,.207,0,.12,.414,.21,0x16181c],[.222,.64,-.014,.044,.067,.39,0x675040],
        [0,.883,.127,.37,.012,.014,0x554e56]]
      const seats=new T.InstancedMesh(cube,cloth,chairs.length*kit.length)
      let index=0
      for(const {x,y,d,dir} of chairs){
        for(const [a,b,e,w,h,t,color] of kit){
          seats.setMatrixAt(index,new T.Matrix4().makeScale(w,h,t).setPosition(x+dir*a,y+b,dir*e-d))
          seats.setColorAt(index++,new T.Color(color))
        }
        if(!origin)continue
        const anchor=origin,[u,v]=world(x,-d)
        const access={get inside(){
          const actor=G.player,pos=actor?.pos
          if(!pos||Math.abs(pos.y-anchor.y-base-y)>.22)return false
          const a=pos.x-anchor.x-dx,b=pos.z-anchor.z-dz
          if(Math.abs(c*a-s*b-x)>.251)return false
          const forward=dir*(-s*a-c*b-d)
          if(actor.seat?.bench)return Math.abs(forward)<.25
          return forward>=.22+(actor.shape?.r??.4)&&forward<=.79
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle+(dir>0?Math.PI:0))
          .scale(new T.Vector3(.5/2.78,1,1)).setPosition(u,base+y,v),anchor,access)
      }
      const wash=new T.PointLight(0xffe0bf,255,16,2)
      wash.position.set(0,deck+5.7,-pro-5.4)
      root.add(seats,wash)
      finishes.push(seats,cloth)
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
        part(p.w/2,1.38,p.w-.12,2.55,glass)
        for(const x of [.03,p.w-.03])part(x,1.38,.06,2.73,brass)
        for(const y of [.06,2.7])part(p.w/2,y,p.w-.12,.09,brass)
        part(p.w/2,1.07,p.w-.12,.06,brass)
      }
      for(const n of [0,1,3,4,6,lights.length-3,lights.length-2,lights.length-1]){
        const light=new T.PointLight(n>=4?0xffb221:0xfff6ea,66,12,2)
        light.position.set(...lights[n].position);light.position.y-=.18;root.add(light)
      }
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      return true
    }}
  return art
}
