// map-ref: harris-randolph-chicago
// Harris Theater for Music and Dance, 205 E Randolph. Randolph, upper and lower balconies, orchestra and stage.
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
// working center car of four. Shared lobby lift. No garage.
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
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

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
  // 2019 stepped seating chart + venue accessibility guide. Inferred
  // split orchestra landings and aisle spacing, not a traced survey.
  const par=-8.36,highRow=-12.4,cross=-15.04,stage=-16.44
  const two=level('2',par),one=level('1',cross),upper=level('1R',highRow)
  upper.floorLabel='1 · Rear orchestra'
  const main=[five,three,two,one],aux=id+'-orchestra'
  plans.push(two,one,upper)
  for(const f of plans)f.revision=5
  const bins=new Map()
  function support(f,x,w,a,b,y,color=slate){
    slab(x,a,b,w,y,color)
    const deck={f,x,w,a,b,y}
    for(let i=Math.floor(a);i<=Math.floor(b);i++){
      if(!bins.has(i))bins.set(i,[])
      bins.get(i).push(deck)
    }
  }
  function below(x,d,y){
    let gap=1.21,hit
    for(const p of bins.get(Math.floor(d))??[]){
      if(d<p.a||d>p.b||Math.abs(x-p.x)>p.w/2)continue
      const g=Math.abs(y-p.y)
      if(g<gap){gap=g;hit=p}
    }
    return hit
  }
  function room(f,key,x,w,a,b,name='',kind='hall'){
    f.rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,name,kind})
  }
  // Harris Welcome Guide, October 2022 p4, two views of the street-level
  // box office. The depth, staff return, lowered shelf and seats are inferred.
  five.source=source+'#page=4'
  // Use disjoint map bands on the same unbroken entrance slab.
  const deskHalf=3.4,deskFront=9,deskRear=13.6,staffStart=10.1,staffEnd=11.7
  const staffMid=(staffStart+staffEnd)/2
  room(five,'lobby',0,30,0,deskFront,'Upper Randolph Lobby')
  for(const k of sides)room(five,'bypass'+k,k*(15+deskHalf)/2,15-deskHalf,deskFront,deskRear)
  room(five,'ticket-office',0,2*deskHalf,deskFront,deskRear,'Ticket office','office')
  room(five,'concourse',0,30,deskRear,start)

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
    if(f===upper)continue
    if(f!==three)room(f,'car',0,3,25.6,28.15,'','lift')
    f.doors.push([0,-25.6,1.56,0])
    f.features.push({id:shaft,kind:'lift',x:0,z:-25.6,name:'Elevator',to:main.filter(t=>t!==f).map(t=>t.id)})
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
  let floor,terrain,origin,last=0,car,mount,bank,live
  // The controller owns the moving batch and the entire trip, including
  // the opening fraction, departure interlock and selected destination.
  // Record only static shaft primitives. Each block needs its own bake.
  function makeBank(T,datum){
    const group=new T.Group(),boxes=[],walls=[]
    const order=fs=>fs.slice().sort((a,b)=>Math.abs(a.y-feet())-Math.abs(b.y-feet())).map(f=>f.id)
    // libraryLifts adds base to local heights for gate intervals, stops and
    // rider motion. Resolve that numeric origin at use, not at first bake.
    const base={y:datum,valueOf(){return this.y}}
    const lift=installLifts({fittedJambs:true,T,root:group,base,plans,zone(){},
      box(...args){boxes.push(args)},
      wall(x,y,z,w,h,t,color){
        boxes.push([x,y+h/2,z,w,h,t,color])
        walls.push([x,z,w,t,y,h])
      },
      stone:0xb1b7be,oak:0x919da6,brass:0xadb5ba,
      liftBanks:[{id:shaft,xs:[0],z:-25.6,dir:1,name:'Harris Theater',
        levels:order(main),labels:{5:'5 · Upper Randolph',3:'3 · Lobby',2:'2 · Lower Balcony',1:'1 · Orchestra'}},
        {id:aux,xs:[10],z:-25.6,dir:1,name:'Orchestra lift',levels:order([one,upper]),
          labels:{1:'1 · Front orchestra','1R':'1 · Rear orchestra'}}]})
    return {group,boxes,walls,base,lift}
  }
  function current(m){return m&&m.parent.userData.climb===m.store}
  function restoreGates(m){
    let i=0
    bank.lift.bind(()=>m.gates[i++])
  }
  function releaseBank(m){
    if(live!==m)return
    live=null;car=null
    // Removed store must no longer be reachable by syncGates. dispose()
    // only drops the menu and its listeners. Keep the cabin state intact.
    bank.lift.bind(()=>({}))
    bank.lift.dispose()
    bank.group.removeFromParent()
  }
  function trackStore(m){
    // Register before elevation drawing so even a rejected candidate bake
    // cannot strand the surviving controller on the discarded store.
    function removed(){
      m.parent.removeEventListener('removed',removed)
      if(m.attach)m.parent.removeEventListener('added',m.attach)
      releaseBank(m)
      if(mount===m){
        mount=current(live)?live:null
        if(mount){origin=mount.offset;floor=mount.floor;terrain=mount.ground}
      }
    }
    m.parent.addEventListener('removed',removed)
    return m
  }
  function bindBank(m,root,draw,T){
    const datum=m.offset.y+m.floor
    const {group,boxes,walls,base,lift}=bank??=makeBank(T,datum)
    const contact=(x,z,w,t,y,h)=>m.hit({x,z,w,t,y:y+h/2,h},{noGrip:true})
    for(const box of boxes)draw(...box)
    for(const wall of walls)contact(...wall)
    // Capture the fitted gate centres and depths directly from the library
    // before collision indexing. The old block can survive a failed bake.
    m.gates=[]
    const old=base.y
    try{
      base.y=datum
      lift.bind((x,z,depth=.1)=>{
        const gate=contact(x,z,1.56,depth,cross-.2,3.7-cross)
        m.gates.push(gate)
        return gate
      })
    }finally{
      base.y=old
      if(current(live))restoreGates(live)
      else lift.bind(()=>({}))
    }
    const parent=m.parent
    function attach(){
      if(mount!==m||!current(m)||live===m)return
      parent.removeEventListener('added',attach)
      m.attach=null
      if(live)releaseBank(live)
      const pos=G.player?.pos,shift=datum-base.y
      if(pos&&shift){
        const [x,z]=local(pos.x-m.offset.x,pos.z-m.offset.z)
        const y=pos.y-base.y
        const support=lift.surface(x,z,null,y)
        // Change reference frames only for feet supported by this very
        // cabin. Never move a bystander above, below or outside a shaft.
        if(support!=null&&Math.abs(y-support)<.08)pos.y+=shift
      }
      base.y=datum
      restoreGates(m)
      root.add(group)
      live=m;car=lift
    }
    m.attach=attach
    if(parent.parent)attach()
    else parent.addEventListener('added',attach)
  }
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
    if(a<=15&&d>=0&&d<=start&&y> -4.8)return 0
    if(d>25.6&&d<28.15&&(a<1.5||Math.abs(x-10)<1.5&&y< -10.6)){
      const cab=car?.surface(x,z,null,y)
      return cab!=null&&Math.abs(cab-y)<1.1?cab:undefined
    }
    if(y< -4.8||x< -8.8&&x> -10.8&&d>=22.72&&d<end){
      const p=below(x,d,y)
      if(p)return p.y
      if(y< -7.6)return
    }
    if(a<=extent&&d>=end&&d<=front)return balconyHeight(a,d)
    if(a>5||d<start||d>rear)return
    if(d>=end)return bottom
    if(a>=3){
      const n=d<turn?Math.floor((d-start)/run)+1:d<resume?14:15+Math.floor((d-resume)/run)
      return -.16*Math.min(n,28)
    }
    if(d<=25.6)return d>=21.6&&y< -2?bottom:0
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
      wall(k*(u+(pitch-.09)/2),0,pitch-.09,.06,0,4.6,'glass')
      wall(k*(u+pitch-.045),0,.09,.18,0,4.6,iron)
    }
    for(const x of [6,12]){
      wall(x*k,6,.65,.65,0,4.58,cream)
      wall(x*k,15,.65,.65,0,4.58,cream)
    }
  }
  add(0,0,2.84,2*half,.16,.24,iron,true)
  add(0,0,3.76,2.4,1.68,.06,'glass',true)
  // Keep the real upper display position. Replace the barrier directly
  // behind the till with a suspended fascia, open below to 2.64 m.
  wall(0,deskRear,6.8,.16,0,4.34,cream)
  add(0,10.84,3.3,6.6,.9,.1,iron)
  for(const x of [-2.78,2.78])add(x,10.84,4.175,.042,.85,.042,silver)
  for(const k of sides){
    const x=k*deskHalf
    const spans=k<0?[[deskFront,deskRear]]:[[deskFront,staffStart],[staffEnd,deskRear]]
    for(const [a,b] of spans)wall(x,(a+b)/2,.16,b-a,0,4.34,cream)
    if(k>0){
      wall(x,staffMid,.16,staffEnd-staffStart,2.64,1.70,cream)
      five.doors.push([x,-staffMid,0,staffEnd-staffStart])
      for(const d of [staffStart-.025,staffEnd+.025])add(x,d,1.32,.19,2.64,.05,iron)
      add(x,staffMid,2.67,.19,.06,staffEnd-staffStart,iron)
    }
    // Timber storage wall with flush doors and brushed pulls.
    for(let j=0;j<4;j++){
      const u=k*(.41+j*.82)
      add(u,13.48,1.05,.81,2.1,.078,j%2?'#e0d7c9':'#d7cec2')
      add(u-k*.31,13.423,1.12,.022,.25,.036,silver)
    }
  }
  add(0,12.42,4.24,5.86,.085,.14,LANTERN)
  for(const x of [-2,0,2]){
    const top=x===0 ? .84 : 1.05,w=x===0?2:2.32,u=x===0?0:Math.sign(x)*2.16
    // Counter contact includes the public lip. The centre transaction
    // opening is below the pane, with a recessed front beneath the ledge.
    add(u,9.51,top-.04,w-.008,.08,1.14,silver)
    add(u,9.51,top-.09,w-.008,.02,1.12,iron)
    if(x)add(u,9.57,(top-.1)/2,w-.012,top-.1,.94,cream)
    else add(0,9.87,(top-.1)/2,1.99,top-.1,.28,cream)
    contacts.push({x:u,z:-9.51,y:top/2,w,h:top,t:1.14})
    const sill=top+.145
    add(u,9.13,(sill+2.47)/2,w-.038,2.47-sill,.032,'glass',true)
    add(u,9.13,sill-.016,w-.039,.032,.045,iron)
    add(u,9.13,2.49,w-.01,.04,.047,iron)
    // Screens face the operator. Ticket printer, reader, keyboard and
    // shielded pass tray face the same booth on both sides.
    add(x,9.55,top+.025,.34,.05,.235,iron)
    add(x,9.55,top+.14625,.065,.1925,.059,silver)
    add(x,9.55,top+.41,.55,.335,.063,charcoal)
    add(x,9.585,top+.41,.502,.289,.01,'#445c70')
    for(let j=0;j<3;j++)add(x-.053,9.592,top+.475-j*.057,.31,.01,.004,'#a5c2c9')
    add(x,9.88,top+.019,.47,.038,.163,iron)
    add(x+.49,9.67,top+.113,.275,.226,.32,charcoal)
    add(x+.49,9.837,top+.145,.203,.022,.016,cream)
    add(x-.53,9.05,top+.039,.19,.078,.16,slate)
    add(x-.53,9.045,top+.082,.145,.008,.096,'#93b8b8')
    add(x+.42,9.19,top+.008,.45,.016,.31,iron)
    add(x,10.77,3.3,1.84,.69,.05,'#426285')
  }
  for(const x of [-1,1])add(x,9.13,1.78,.034,1.34,.046,silver)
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
    obstacles.push([k*1.44,cross,-26.875,.12,3.65-cross,2.55],[k*1.11,cross,-25.545,.66,3.65-cross,.03])
    for(const f of main)f.footprints.push({kind:'partition',points:[
      [k*1.38,-25.6],[k*1.5,-25.6],[k*1.5,-28.15],[k*1.38,-28.15]]})
  }
  obstacles.push([0,cross,-28.09,2.8,3.65-cross,.12])
  // Keep the rear sill and reveals visible on both maps.
  for(const f of main){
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
  const seatBank=(x,d,y,n,f=null,pitch=.5)=>{
    const fold=!!f
    const w=n*pitch
    contacts.push({x,z:-d,y:y+.47,w,t:fold?.16:.44,h:.94,bank:true,f})
    for(let i=0;i<n;i++)chairs.push({x:x+(i-(n-1)/2)*pitch,d,y,fold,pitch,dir:!f&&d<rear?-1:1})
  }
  // Reuse full-depth, north-facing chairs in the existing shared batch.
  for(const x of [-2,0,2]){
    contacts.push({x,z:-11.65,y:.47,w:.5,t:.44,h:.94,bank:true,f:five})
    chairs.push({x,d:11.65,y:0,dir:-1,fold:false,pitch:.5})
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
    if(west)wall(k*9.8,end,9.6,.14,bottom,4.14,cream)
    else{
      for(const t of sides)wall(-9.8+t*2.85,end,3.9,.14,bottom,4.14)
      three.doors.push([-9.8,-end,1.8,0])
    }
    wall(k*extent,(end+rear)/2,.16,rear-end,bottom,4.14,yellow)
    wall(k*9.01,rear,8.02,.18,bottom,4.14,wood)
    wall(k*14.54,rear,.12,.18,bottom,4.14,iron)
    wall(portal,rear,1.46,.18,bottom+2.6,1.54,iron)
    signs.push([portal,bottom+2.98,-rear+.1,1.41,.55,'DOOR '+letter,'Upper Balcony'])
    for(const t of sides)add(portal+t*.76,rear-.105,bottom+1.3,.05,2.6,.04,LANTERN)
    for(let i=0;i<3;i++){
      const u=6.6+3.2*i,x=k*u,key='suite-'+letter+i
      const label=(west?['All-gender WC','Men’s restroom','Women’s restroom']:['Ushers','East stair','Technical office'])[i]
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
  const ft=.3048,pro=50.35,back=pro+45*ft,deck=stage,opening=45*ft,head=deck+30*ft
  const depth=back-front,centre=(back+front)/2,wing=extent-opening/2
  add(0,centre,-.22,2*extent,.26,depth,iron)
  // Stage plate and walk support share the same open stairwell.
  const lip=12.8,topStep=53.1,midStep=56.48,second=57.52,toe=60.9
  const cuts=[[-extent,extent,front,topStep],[-extent,lip,topStep,toe],[-extent,extent,toe,back]]
  for(const [l,r,a,b] of cuts)
    add((l+r)/2,(a+b)/2,deck-.15,r-l,.3,b-a,'#242127',true).stair=true
  add(0,back,deck/2-.175,2*extent,-.35-deck,.14,iron)
  add(0,pro,(head-.35)/2,opening,-.35-head,.37,'#553428')
  add(0,pro-.21,head+.09,opening,.18,.07,bronze)
  // Clear central field. Fluted timber returns and black masking legs.
  for(const k of sides){
    add(k*extent,centre,deck/2-.175,.16,-.35-deck,depth,iron)
    add(k*(extent-wing/2),pro,deck/2-.175,wing,-.35-deck,.37,'#42291f')
    for(let j=0;j<24;j++)
      add(k*(opening/2+(j+.5)*wing/24),pro-.214,deck/2-.175,wing/24-.036,-.35-deck,.078,j%3?wood:'#ad7046')
    for(let j=0;j<5;j++){
      const z=pro+1.2+2.38*j
      add(k*(opening/2+1.41),z,deck+5.334,6.096,10.668,.084,'#14141c')
      add(k*(opening/2-1.62),z-.065,deck+5.334,.085,10.668,.15,'#29252b')
    }
    for(let j=0;j<6;j++)add(k*7.73,pro-.48,head-.42*j,.76,.39,.38,iron)
    for(let j=0;j<7;j++)add(k*14.49,front+(j+.5)*(pro-front)/7,deck/2-.175,.085,-.35-deck,.24,wood)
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
  // Stairs and hall openings use the same dimensions as map links.
  function flight(x,w,a,b,from,to,count,key){
    const step=(b-a)/count,rise=(to.y-from.y)/count
    for(let j=0;j<count;j++){
      const h=from.y+(j+1)*rise,d=a+(j+.5)*step
      support(j<count/2?from:to,x,w,d-step/2,d+step/2,h,slate)
      add(x,d,h+.004,w-.04,.008,.034,LANTERN)
      for(const k of sides){
        wall(x+k*(w/2-.04),d,.08,step,h,1.04,'glass').guard=true
        add(x+k*(w/2-.04),d,h+1.06,.085,.04,step,iron)
      }
    }
    for(const f of [from,to]){
      const up=f===from,q=up?to:from,u=up?a:b,v=up?b:a
      room(f,key,x,w,Math.min(u,(a+b)/2),Math.max(u,(a+b)/2),'','stairs')
      f.features.push({id:key,connectionId:key,name:'East stair',kind:'stairs',x,z:-u,to:[q.id],
        flights:[{to:q.id,runs:[[x,-u,x,-v,w,q.y-f.y]]}]})
    }
  }
  flight(-9.8,1.8,22.72,end,two,three,26,id+'-32')
  flight(-13.6,2,25.6,36,one,two,44,id+'-21')
  // Continuous north landing wraps the stair and both sides of the shaft.
  room(two,'north',0,29.2,20,22.72,'Parterre Lobby')
  support(two,0,29.2,20,22.72,par)
  for(const [l,r,a,b] of [[-14.6,-10.7,22.72,25.6],[-12.6,-10.7,25.6,end],
    [-8.9,14.6,22.72,25.6],[-8.9,-1.5,25.6,28.15],[1.5,14.6,25.6,28.15],
    [-8.9,14.6,28.15,end],[-12.6,14.6,end,36],[-14.6,14.6,36,37.2]]){
    support(two,(l+r)/2,r-l,a,b,par)
    room(two,'landing-'+l+'-'+a,(l+r)/2,r-l,a,b)
  }
  // Enclose the open flight on the lobby side down to the lower slab.
  wall(-12.6,30.8,.1,10.4,par-.16,1.15,iron)
  wall(-13.6,25.6,2,.1,par,1.08,'glass').guard=true
  for(let j=0;j<44;j++){
    const h=cross+(j+1)*(par-cross)/44
    if(h<par-.16)wall(-12.6,25.6+(j+.5)*10.4/44,.07,10.4/44,h,par-.16-h,iron)
  }
  for(const x of [-10.7,-8.9])wall(x,(22.72+end)/2,.09,end-22.72,par,bottom-par,slate)
  wall(0,17.1,29.2,.14,par,3.74,iron)
  support(two,0,29.2,17.1,20,par)
  for(const k of sides)wall(k*extent,18.55,.13,2.9,par,3.74,iron)
  wall(0,38.6,8,.08,par,.9,iron)
  // C/B/A. Two level side aisles reach A. Nine steps to the top
  // landing and three back down into C in each inner aisle.
  const jade='#29705d',wine='#653245'
  function portals(f,d,positions,hue){
    let l=-extent
    for(const x of positions){
      const r=x-.74
      wall((l+r)/2,d,r-l,.12,f.y,2.93,hue)
      f.doors.push([x,-d,1.48,0])
      wall(x,d,1.48,.12,f.y+2.42,.51,hue)
      add(x,d-.08,f.y+2.37,1.48,.04,.03,LANTERN)
      l=x+.74
    }
    wall((l+extent)/2,d,extent-l,.12,f.y,2.93,hue)
  }
  portals(two,37.2,[-13.65,13.65],jade)
  room(two,'parterre',0,29.2,37.2,44.2,'Lower Balcony')
  support(two,0,29.2,37.2,38.6,par,carpet)
  for(const k of sides){
    support(two,k*13.75,1.7,38.6,44.2,par,carpet)
    for(let j=0;j<9;j++){
      const a=38.6+j*.26,y=par+(j+1)*.15
      support(two,k*4.7,1.4,a,a+.26,y,carpet)
      add(k*4.7,a+.04,y+.004,1.35,.008,.05,cream)
    }
  }
  for(const [x,w] of [[0,8],[-9.15,7.5],[9.15,7.5]])support(two,x,w,38.6,40.94,par,carpet)
  for(let j=0;j<3;j++){
    const a=40.94+j*1.05,h=par+.9-.45*j
    for(const [x,w] of [[0,8],[-9.15,7.5],[9.15,7.5]])support(two,x,w,a,a+1.05+(j===2?.11:0),h,carpet)
    seatBank(0,a+.09,h,16,two)
    for(const k of sides){
      for(let t=0;t<3;t++){
        const u=a+t*.26,y=h+.15*(2-t)
        support(two,k*4.7,1.4,u,t===2?a+1.05+(j===2?.11:0):u+.26,y,carpet)
        add(k*4.7,u+.03,y+.004,1.36,.008,.04,cream)
      }
      const count=[14,13,13][j]
      seatBank(k*(5.4+count*.24),a+.09,h,count,two,.48)
    }
  }
  wall(0,44.145,29.2,.09,par,1.04,'glass').guard=true
  add(0,44.145,par+1.06,29.2,.05,.11,bronze)
  // Split level 1 across the central cross aisle, leaving the lobby
  // elevator clear of all 29 rows. Side car connects to rear landing.
  for(const f of [upper,one]){
    room(f,'access-car',10,3,25.6,28.15,'','lift')
    f.doors.push([10,-25.6,1.56,0])
    f.features.push({id:aux,kind:'lift',name:'Orchestra lift',x:10,z:-25.6,to:[f===upper?'1':'1R']})
  }
  room(upper,'rear-hall',0,29.2,7.9,10,'Rear orchestra lobby')
  add(0,11.05,highRow+3.87,29.2,.2,12.1,iron,true)
  add(0,18.55,par+3.55,29.2,.16,2.9,iron,true)
  support(upper,0,29.2,5,10,highRow)
  portals(upper,10,[-13.7,-4.7,4.7,13.7],wine)
  wall(0,5,29.2,.14,highRow,3.6,wine)
  room(upper,'access',13.75,1.7,10,23.8,'')
  support(upper,13.75,1.7,10,23.8,highRow)
  wall(12.93,17,.08,14,highRow,1.08,'glass').guard=true
  room(upper,'lift-lobby',11.3,6.6,23.8,25.6,'Orchestra lift')
  support(upper,11.3,6.6,23.8,25.6,highRow)
  wall(8,24.7,.1,1.8,highRow,1.1,'glass').guard=true
  wall(10.45,23.8,4.9,.1,highRow,1.1,'glass').guard=true
  for(const [l,r] of [[8,9.22],[10.78,14.6]])wall((l+r)/2,25.6,r-l,.1,highRow,1.1,'glass').guard=true
  // The side car uses the same jamb, rear and return dimensions as libraryLifts.
  for(const [x,d,w,t] of [[8.56,26.875,.12,2.55],[11.44,26.875,.12,2.55],[10,28.09,2.8,.12],
      [8.89,25.545,.66,.03],[11.11,25.545,.66,.03]]){
    obstacles.push([x,cross,-d,w,highRow+3.65-cross,t])
    for(const f of [one,upper])f.footprints.push({kind:'partition',points:[
      [x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
  }
  for(const f of [upper,one]){
    for(const k of sides)f.features.push({id:id+'-rake'+k,connectionId:id+'-rake'+k,
      kind:'stairs',name:'Orchestra aisle',x:4.7*k,z:f===upper?-10.64:-23.6,
      to:[f===upper?'1':'1R'],...(f===one?{flights:[{to:'1R',runs:[[4.7*k,-23.6,4.7*k,-10.64,1.4,2.64]]}]}:{})})
  }
  // Two cross aisles joined around the main car.
  for(const [l,r,a,b] of [[-14.6,14.6,23.6,24],[-14.6,14.6,24,25.6],
    [-12.6,-1.5,25.6,28.15],[1.5,8.5,25.6,28.15],[11.5,14.6,25.6,28.15],[-12.6,14.6,28.15,29.5]]){
    support(one,(l+r)/2,r-l,a,b,cross)
    room(one,'cross-'+l+'-'+a,(l+r)/2,r-l,a,b,a===24?'Orchestra Lobby':'')
  }
  room(upper,'rear-seats',-.85,27.5,10,17.12,'Rear orchestra')
  room(one,'rear-seats',-.85,27.5,17.12,23.6,'Orchestra')
  support(upper,-.85,27.5,10,10.64,highRow,carpet)
  room(one,'front-seats',0,29.2,29.5,front,'Front orchestra')
  function ranks(n,a,f,centers,sidesCount){
    const rearBank=f===upper,pitch=1.08
    for(let i=0;i<n;i++){
      const u=a+pitch*i,v=u+pitch,h=rearBank?highRow-.24*i:cross-.0875*i
      const plan=rearBank&&i>=6?one:f
      support(plan,0,8,u,v,h,carpet)
      seatBank(0,u+.09,h,centers[i],plan,.44)
      for(const k of sides){
        support(plan,k*9.15,7.5,u,v,h,carpet)
        const count=sidesCount[i]
        if(count)seatBank(k*(5.4+.22*count),u+.09,h,count,plan,.44)
        for(const outer of [false,true]){
          if(outer&&rearBank&&k>0)continue
          const x=k*(outer?13.75:4.7),w=outer?1.7:1.4
          const pieces=rearBank&&i?3:1
          for(let j=0;j<pieces;j++){
            const z=u+j*.26,y=h+(pieces-1-j)*.08
            support(plan,x,w,z,j===pieces-1?v:z+.26,y,carpet)
            add(x,z+.034,y+.003,w-.05,.006,.044,cream)
          }
        }
      }
    }
  }
  ranks(12,10.64,upper,[14,16,16,16,14,14,16,16,16,16,16,16],[8,15,15,15,14,14,16,16,16,16,16,16])
  ranks(17,29.5,one,[14,16,16,16,16,16,16,16,16,16,16,16,16,16,16,18,18],[9,15,15,14,12,11,11,12,11,10,9,9,8,7,6,0,0])
  support(one,0,29.2,47.86,front,stage,carpet)
  room(one,'apron',0,29.2,front,pro,'Stage apron')
  room(one,'stage',0,20.4,pro,back,'Stage')
  one.doors.push([0,-pro,opening,0])
  for(const k of sides){
    // Clear service route beyond the last leg, with an open equipment bay.
    const x=k*12.4
    room(one,'crew'+k,x,4.4,61.48,back,k>0?'Props':'Wardrobe')
    one.doors.push([x,-61.48,1.6,0])
    for(const t of sides)wall(x+t*1.5,61.48,1.4,.1,stage,3.1,wood)
    wall(k*10.2,(61.48+back)/2,.12,back-61.48,stage,3.1,iron)
    wall(x,back-.54,3.6,.72,stage,.86,wood)
    add(x,back-.43,stage+1.8,3.48,.07,.08,silver)
    for(let j=-3;j<=3;j++)add(x+j*.46,back-.44,stage+1.34,.37,.81,.24,j%2?wine:slate)
    add(x,62.4,stage+2.72,2,.08,.19,LANTERN)
  }
  for(const [l,r,a,b] of cuts)for(let i=Math.floor(a);i<=Math.floor(b);i++){
    if(!bins.has(i))bins.set(i,[])
    bins.get(i).push({f:one,x:(l+r)/2,w:r-l,a,b,y:stage})
  }
  for(const k of sides){
    if(k<0)room(one,'wing'+k,-12.4,4.4,pro,61.48,'Stage right')
    else{
      room(one,'wing1',11.5,2.6,pro,61.48,'Stage left')
      room(one,'head717',13.7,1.8,pro,topStep)
      room(one,'rear717',13.7,1.8,toe,61.48)
      continue
    }
    for(const d of [54,59]){
      wall(k*13.85,d,1,2.6,stage,1.25,iron)
      for(const t of [-.8,0,.8])add(k*13.32,d+t,stage+.6,.06,.1,.43,silver)
    }
  }
  for(const k of sides){
    wall(k*extent,12.5,.13,15,stage,-stage-4.68,iron)
    wall(k*extent,29.3,.13,18.6,stage,bottom-stage-.18,iron)
    wall(k*extent,43.52,.13,9.84,stage,low-stage-.05,iron)
  }
  // Recessed service and accessible washrooms north of the entry aisles.
  for(const [f,d] of [[upper,5],[two,17.1]]){
    for(const [j,x] of [-9,-4,4,9].entries()){
      const label=['Equipment','Staff','All-gender WC','Restrooms'][j]
      f.rooms.unshift({id:'support'+j,x:x-2.4,z:-d-2.9,w:4.8,d:2.9,name:label,kind:'room'})
      for(const k of sides){
        wall(x+k*2.35,d+1.45,.1,2.9,f.y,2.85,cream)
        wall(x+k*1.55,d+2.9,1.6,.1,f.y,2.85,f===two?jade:wine)
      }
      f.doors.push([x,-d-2.9,1.5,0])
      if(j>=2){
        f.features.push({kind:j===2?'accessibleRestroom':'restroom',id:id+f.id+j,name:label,x,z:-d-1.65,to:[]})
        wall(x-1,d+.66,.54,.81,f.y,.43,cream)
        add(x-1,d+.31,f.y+.65,.52,.33,.22,cream)
        wall(x+1,d+.5,1.2,.65,f.y,.85,slate)
        add(x+1,d+.13,f.y+1.48,1.05,.9,.05,silver)
      }else{
        wall(x,d+.58,3.3,.77,f.y,j?.76:1.9,wood)
        for(const k of sides)add(x+k,d+.99,f.y+1.33,.8,.49,.07,iron)
      }
      add(x,d+1.48,f.y+2.94,2,.07,.14,LANTERN)
    }
  }
  for(const k of sides){
    // Guard each side of the stair to the C crossover.
    for(const x of [4.04,5.36])wall(k*x,39.77,.07,2.34,par,2.33,'glass').guard=true
    wall(k*12.91,41.98,.055,2.08,par,1.52,'glass').guard=true
  }
  for(const p of pieces){
    if(-p.z<pro-.31||p.y-p.h/2>stage+1.85||p.y+p.h/2<stage+.15||contacts.includes(p))continue
    if(p.w>.09&&p.h>1.8)contacts.push(p)
  }
  for(const [x,d,y] of [[0,32,par],[0,8.8,highRow],[5,28.7,cross],[0,43,cross-1.1]]){
    add(x,d,y+2.41,4,.07,.16,LANTERN)
    lights.push({floorId:y===par?'2':y===highRow?'1R':'1',position:[x,y+2.28,-d]})
  }
  // Harris Theater Technical Specifications 6/30/20 p2: backstage basement
  // rehearsal studio 25 x 37 x 13 feet. Section, circulation, ancillary rooms
  // and equipment inferred. Retain the two installed audience lift banks.
  const studioHeight=13*ft,B=stage-.30-studioHeight,studio=level('B',B)
  studio.floorLabel='Basement'
  studio.source='https://www.harristheaterchicago.org/sites/default/files/downloads/Harris%20Theater%20Technical%20One-Pager%206.30.20.pdf#page=2'
  plans.push(studio)
  for(const f of plans)f.revision=7
  const runX=(lip+extent)/2,runW=extent-lip,drop=stage-B,halfway=stage-drop/2
  const route=id+'-rehearsal'
  room(one,'backstage-down',runX,runW,topStep,midStep+.52,'','stairs')
  room(studio,'backstage-up',runX,runW,midStep+.52,toe,'','stairs')
  for(const f of [one,studio]){
    const up=f===studio,target=up?one:studio
    const runs=[[runX,-topStep,runX,-midStep,runW,-drop/2],[runX,-midStep,runX,-second,runW,0],
      [runX,-second,runX,-toe,runW,-drop/2]]
    f.features.push({id:route,connectionId:route,kind:'stairs',name:'Backstage stair',
      x:runX,z:up?-toe:-topStep,to:[target.id],flights:[{to:target.id,runs:up?
        runs.reverse().map(([x,z,u,v,w,h])=>[u,v,x,z,w,-h]):runs}]})
  }
  for(let n=0;n<26;n++){
    const a=(n<13?topStep:second)+(n%13)*.26,h=stage-drop*(n+1)/26
    support(n<13?one:studio,runX,runW,a,a+.26,h,slate)
    add(runX,a+.023,h+.004,1.56,.008,.04,cream)
    for(const x of [lip+.13,extent-.14])add(x,a+.13,h+.91,.055,.055,.26,silver)
    if(n%3===0)add(lip+.066,a+.12,h+.26,.024,.09,.16,LANTERN)
  }
  support(one,runX,runW,midStep,midStep+.52,halfway,slate)
  support(studio,runX,runW,midStep+.52,second,halfway,slate)
  for(const x of [lip+.13,extent-.14])add(x,57,halfway+.91,.055,.055,1.04,silver)
  wall(lip,57,.10,toe-topStep,B,drop,iron)
  wall(lip,57,.09,toe-topStep,stage,1.10,'glass').guard=true
  add(lip,57,stage+1.13,.108,.06,toe-topStep,silver)
  wall(runX,toe,runW,.09,stage,1.1,'glass').guard=true
  add(runX,toe,stage+1.13,runW,.06,.11,silver)
  // Basement circulation wraps the stair at its south end. No floor under treads.
  for(const [l,r,a,b] of cuts)support(studio,(l+r)/2,r-l,a,b,B,'#777878')
  wall(runX,topStep,runW,.09,B,studioHeight,slate)
  for(const k of sides)wall(k*extent,centre,.16,depth,B,drop,iron)
  for(const d of [front,back])wall(0,d,29.2,.16,B,drop,iron)
  const left=-extent+.08,right=left+37*ft,far=back-.08,near=far-25*ft
  const cx=(left+right)/2,doorD=60.1
  room(studio,'studio',cx,37*ft,near,far,'Rehearsal Studio')
  wall(cx,near-.06,37*ft,.12,B,studioHeight,cream)
  for(const [a,b] of [[near-.12,doorD-.85],[doorD+.85,far]])
    wall(right+.06,(a+b)/2,.12,b-a,B,studioHeight,cream)
  wall(right+.06,doorD,.12,1.70,B+2.58,studioHeight-2.58,cream)
  studio.doors.push([right+.06,-doorD,0,1.70])
  for(const t of sides)add(right+.06,doorD+t*.87,B+1.29,.16,2.58,.04,wood)
  // Sprung-floor finish, narrow seams, wall mirror panels and double barre.
  for(let j=0;j<25;j++)add(cx,near+(j+.5)*ft,B+.005,37*ft,.01,ft-.006,j%2?'#b58458':'#c18e60')
  for(let j=0;j<9;j++){
    const x=left+(j+.5)*37*ft/9
    add(x,near+.03,B+1.53,37*ft/9-.018,2.75,.05,'#94abb2')
    add(x,near+.061,B+1.53,37*ft/9-.04,2.72,.01,'glass')
    add(x,near+.17,B+.87,.04,.51,.04,iron)
    add(x,near+.117,B+.85,.04,.05,.12,iron)
  }
  for(const h of [.8,1.1])add(cx,near+.2,B+h,10.97,.052,.054,wood)
  wall(cx,near+.14,11,.25,B,.14,wood)
  for(const d of [57.35,59.96,62.55]){
    add(cx,d,B+studioHeight-.06,8.8,.12,.24,iron)
    add(cx,d,B+studioHeight-.134,8.58,.03,.18,LANTERN)
  }
  for(const x of [-13.8,-4.1]){
    wall(x,63.49,.91,.65,B,1.13,iron)
    for(let j=0;j<3;j++)add(x,63.15,B+.21+j*.32,.78,.22,.035,slate)
  }
  seatBank(cx,62.8,B,6,studio)
  room(studio,'service-hall',(lip-extent)/2,lip+extent,53.1,near,'Backstage corridor')
  room(studio,'return',(right+lip)/2,lip-right,near,back,'Call area')
  // Call desk, wall schedule and chairs facing the desk. Keep the
  // south stair return and the line across to the studio unobstructed.
  wall(4.8,63.23,4.8,.82,B,.96,wood)
  add(4.8,63.23,B+.99,4.86,.06,.86,slate)
  add(4.8,63.91,B+1.98,4.7,1.38,.085,iron)
  for(let i=0;i<6;i++){
    const x=2.96+i*.73
    add(x,63.85,B+1.96,.6,1.07,.036,cream)
    for(let j=0;j<4;j++)add(x,63.822,B+2.31-j*.18,.46,.04,.02,j?slate:wine)
  }
  seatBank(4.8,61.5,B,4,studio)
  studio.features.push({id:id+'-call',kind:'service',name:'Call desk',x:3,z:-62.19,to:[]})
  room(studio,'toe',runX,runW,toe,back,'')
  // North service rooms open south. Offset screen keeps the WC out of view.
  const bays=[-14.6,-7.5,-.6,6.4,14.6]
  for(let j=0;j<4;j++){
    const l=bays[j],r=bays[j+1],x=(l+r)/2,w=r-l
    const label=['Ensemble dressing','Green room','All-gender WC','Equipment'][j]
    room(studio,'north'+j,x,w,front,53.1,label)
    if(j)wall(l,(front+53.1)/2,.12,53.1-front,B,studioHeight,cream)
    const gap=j===3?9.6:x
    for(const [a,b] of [[l,gap-.8],[gap+.8,Math.min(r,lip)]])
      wall((a+b)/2,53.1,b-a,.12,B,studioHeight,j%2?wood:cream)
    wall(gap,53.1,1.6,.12,B+2.52,studioHeight-2.52,iron)
    studio.doors.push([gap,-53.1,1.6,0])
    add(x,50.6,B+studioHeight-.09,3.8,.18,.23,LANTERN)
    if(j===0){
      wall(x,49.01,6,.76,B,.84,wood)
      for(let k=-2;k<=2;k++){
        add(x+k*1.18,48.61,B+1.54,.95,1.12,.07,silver)
        for(const t of sides)add(x+k*1.18+t*.51,48.65,B+1.54,.05,1.12,.05,LANTERN)
      }
      seatBank(x,50.25,B,5,studio)
    }else if(j===1){
      wall(x+1.84,49.12,2.41,.84,B,.91,wood)
      wall(x-1.9,49.15,.93,.85,B,1.86,silver)
      seatBank(x,50.15,B,5,studio)
      wall(x,51.55,2,.58,B,.47,wood)
    }else if(j===2){
      studio.features.push({id:id+'-B-wc',kind:'accessibleRestroom',name:label,x:x+1.6,z:-50.8,to:[]})
      wall(x,51.53,2.54,.1,B,2.28,slate)
      wall(x-1.44,49.09,.5,.82,B,.44,cream)
      add(x-1.44,48.78,B+.68,.52,.37,.21,cream)
      wall(x+1.51,49.01,1.68,.8,B,.85,slate)
      add(x+1.51,48.61,B+1.54,1.4,1,.06,silver)
      add(x-2.08,49.21,B+.84,.055,.052,1.04,silver)
    }else{
      for(const t of sides){
        wall(x+t*3.17,50.65,1,2.6,B,1.25,iron)
        for(const u of [-.8,0,.8])add(x+t*2.65,50.65+u,B+.6,.06,.1,.43,silver)
      }
    }
  }
  for(const [x,d] of [[cx,60],[6,60],[0,54.5]]){
    lights.push({floorId:'B',position:[x,B+3.42,-d]})
    if((d===60&&x===6)||d===54.5)add(x,d,B+3.8,4.8,.14,.21,LANTERN)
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
      if(p.f&&p.f!==f)continue
      const surface=below((a+b)/2,-(u+v)/2,p.y-.48)
      const y=p.bank?p.y-.47:surface?.f===f?surface.y:f.y
      if(p.bank&&!p.f&&f!==three)continue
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
      if(live&&!current(live))releaseBank(live)
      if(car&&origin&&mount===live)car.tick(...local(px,pz),feet(),true)
    },splitContact:i=>i===edge,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      update()
      if(caseHit(x,z))return true
      if(Math.abs(z)<.14&&contacts.some(p=>p.z===0&&p.y-p.h/2===0&&matches(p,x,z)))return true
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
      const layer=below(x,d,h)
      const f=riding??(d>25.6&&d<28.15&&(Math.abs(x)<1.5||Math.abs(x-10)<1.5&&h< -10.6)
        ?plans.find(t=>Math.abs(t.y-h)<.2):layer?.f)??(Math.abs(x)>=3&&d>start?(d>=resume?three:five):(h< -2.24?three:five))
      const room=locate(f,x,z)
      if(!room)return
      return {name,plans,id:f.id,room:room.name||('Level '+f.id+' lobby'),x,z,
        liftStops:()=>current(live)&&live===mount?car.stops():[],planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground;origin=offset
      const street=ground(...world(0,8))
      floor=street+.1
      for(let n=0;n<16;n++)grades[n]=(street-floor)*n/15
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
      mount=trackStore({hit,parent,store,offset,floor,ground})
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
      if(terrain)bindVisitSlab(terrain,parent,[dx,dz,c,s],[[-extent,extent,5,back]])
      const cover=G.sys.rainCovers??=new Map()
      cover.set(root,[{x:0,z:-start/2,w:30,t:start,bottom:-.16,top:4.64},
        {x:0,z:-(5+back)/2,w:2*extent,t:back-5,bottom:B-.24,top:0}])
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
      if(origin&&mount?.parent===parent&&current(mount)&&!mount.gates)
        bindBank(mount,root,draw,T)
      const cube=new T.BoxGeometry()
      // Tufted backs, cushion, pedestal and shared arms in a single batch.
      const cloth=new T.MeshStandardMaterial({roughness:.87})
      const kit=[[0,.46,0,.456,.12,.427,0x34313d],[0,.71,.175,.454,.45,.085,0x24232c],
        [0,.207,0,.12,.414,.21,0x16181c],[.222,.64,-.014,.044,.067,.39,0x675040],
        [0,.883,.127,.37,.012,.014,0x554e56]]
      const seats=new T.InstancedMesh(cube,cloth,chairs.length*kit.length)
      // Instance attributes and addBench copy numeric values synchronously.
      // Keep per-chair access independent, with one getter for this mount.
      const anchor=origin,partMatrix=new T.Matrix4()
      const palette=kit.map(part=>new T.Color(part[6]))
      const seatScale=new T.Vector3(.5/2.78,1,1)
      const north=new T.Matrix4().makeRotationY(angle).scale(seatScale)
      const south=new T.Matrix4().makeRotationY(angle+Math.PI).scale(seatScale)
      class ChairAccess{
        constructor(chair){this.chair=chair}
        get inside(){
          const {x,y,d,dir,fold,pitch}=this.chair
          const actor=G.player,pos=actor?.pos
          if(!pos||Math.abs(pos.y-anchor.y-base-y)>.22)return false
          const a=pos.x-anchor.x-dx,b=pos.z-anchor.z-dz
          if(Math.abs(c*a-s*b-x)>pitch/2+.001)return false
          const forward=dir*(-s*a-c*b-d)
          if(actor.seat?.bench)return Math.abs(forward)<.25
          return forward>=(fold?.08:.22)+(actor.shape?.r??.4)&&forward<=(fold?.59:.79)
        }
      }
      let index=0
      for(const chair of chairs){
        const {x,y,d,dir,fold,pitch}=chair
        for(let j=0;j<kit.length;j++){
          const part=kit[j],a=part[0],b=part[1],e=part[2],w=part[3],h=part[4],t=part[5]
          partMatrix.makeScale(w*pitch*2,fold&&b===.46?.32:h,fold?t*.32:t)
            .setPosition(x+dir*a*pitch*2,y+b,dir*e*(fold?.32:1)-d)
          seats.setMatrixAt(index,partMatrix)
          seats.setColorAt(index++,palette[j])
        }
        if(!anchor)continue
        // world(x,-d), without allocating a coordinate pair per chair.
        const u=dx+c*x+s*(-d),v=dz+c*(-d)-s*x
        const seatMatrix=dir>0?south:north
        addBench(parent,seatMatrix.setPosition(u,base+y,v),anchor,new ChairAccess(chair))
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
      for(const n of [0,1,3,4,6,7,8,9,10,11,12,13,14,15,16]){
        const light=new T.PointLight(n>=4?0xffb221:0xfff6ea,66,12,2)
        light.position.set(...lights[n].position);light.position.y-=.18;root.add(light)
      }
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      return true
    }}
  return art
}
