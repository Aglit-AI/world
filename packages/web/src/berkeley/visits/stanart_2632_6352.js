// map-ref: stanford-03-001 · Stanford Art Gallery, 419 Lasuen Mall
// Stanford ADAMAP03-001.pdf (2015-10-19 p1) west door, south ramp.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-001
// https://art.stanford.edu/exhibitions/exhibition-spaces/stanford-art-gallery
import {installLifts} from '../libraryLifts.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='stanford-03-001',name='Stanford Art Gallery'
const stone='#ccac83',wood='#674434',ivory='#eeeae2',dark='#413934'
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6352)return
  const [cx,cz]=frame.position(37.42805772,-122.16804385)
  const matches=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==5||Math.hypot(b.x-cx,b.z-cz)>50)continue
    const r=b.rim[0]
    if([[-10,2782],[6,2776],[118,2806],[107,2845],[-18,2813]].every(([x,z])=>
      r.some(([a,d])=>Math.hypot(a-cx-(x+14)*.474,d-cz-(z-2797.5)*.474)<.85)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered)return
  const ring=b.rim[0],edge=ring.findIndex(([a,d],k)=>{
    const [x,z]=ring[(k+1)%5]
    return Math.hypot((a+x)/2-cx,(z+d)/2-cz)<.8
  })
  if(edge<0)return
  const [a,d]=ring[edge],[p,q]=ring[(edge+1)%5],X=(a+p)/2,Z=(d+q)/2
  const yaw=Math.atan2(q-d,a-p),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const art=gallery(world,local,yaw,edge,Math.hypot(p-a,q-d)/2)
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!prior?.(x,z)
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,kind:'museum',height:7.6,
    colour:stone,tile:'#a9563f',levels:2,shape:'flat',pitched:false,unknown:false})
}
function gallery(world,local,yaw,edge,half){
  const sill=-1.8,split=-6.4,end=-21.1,H=6.4,rise=.6
  const [x,z]=world(0,sill)
  const door={x,z,length:2.4,normal:yaw,thresholdDepth:-sill,id:id+'-west',primary:true}
  const room=(name,x,z,w,d)=>({name,x,z,w,d,kind:'hall'})
  const rooms=[room('Entrance hall',-2.5,split,5,sill-split),room('Stanford Art Gallery',-6,end,12,split-end)]
  const plans=[{building:id,id:'1',floorLabel:'L',y:0,revision:1,partial:true,estimated:true,
    source:'https://maps.stanford.edu/ada/pdf/ADAMAP03-001.pdf',rooms,doors:[[0,sill,2.4,0],[0,split,3,0]],
    features:[{id:door.id,x:0,z:sill,name:'Lasuen Mall',kind:'exit',publicEntry:true,outdoors:true,to:[]}],
    windows:[],footprints:[],furniture:[]}]
  const boxes=[],solids=[],obstacles=[],leaves=[],lights=[[0,-4],[0,-9],[-3,-14],[3,-14],[0,-19]]
  const sides=[-1,1]
  function add(x,z,y,w,t,h,color,solid=false){
    const box={x,z,y,w,t,h,color}
    boxes.push(box)
    if(solid){
      solids.push(box)
      if(y-h/2<2&&y+h/2>.05&&z<=sill)obstacles.push([x,y-h/2,z,w,h,t])
    }
  }
  // Stanford Campus Access Guide 03-001 and 19 Oct 2015 ADA sheet p.1.
  // 2026-12-29, west entrance centre and chamfer register this frame.
  // The 1900 sq ft gallery stays 12 x 14.7 m. The west lobby has restrooms
  // on the left and a lift on the right. B has photo labs and SubGallery.
  // Room boundaries, service uses and level heights are inferred.
  // https://art.stanford.edu/events/bracket-exhibition-2011-senior-art-show
  const B=-3.84,far=-60.7,north=-11.4,south=7.25
  const liftX=4.82,gate=-4.55,carZ=gate+1.275,bankId=id+'-lift'
  const stairX=-8.55,stairStart=-10,stairEnd=-17.2,run=stairStart-stairEnd
  const inLift=(a,b)=>Math.abs(a-liftX)<1.43&&b>gate&&b<gate+2.53
  const inStair=(a,b)=>Math.abs(a-stairX)<=1.14&&b>=stairEnd&&b<=stairStart
  const stairLevel=b=>B*(stairStart-b)/run
  // 03-001 access guide, exterior basement ramp between the gallery
  // and Traitel. Fit to the 2015 imperfect-path strip and OpenFreeMap
  // Dec 27 2026 pedestrian area 6963125952. Run, grade and leaf inferred.
  const exitZ=-35.95,landing=exitZ+1.55,stop=exitZ-1.55,mouth=-.8,outer=10.2
  const sideId=id+'-south-B',leafX=south+.16
  const onRamp=(a,b)=>a>=south&&a<=outer&&b>=stop&&b<=mouth
  const along=b=>Math.min(1,Math.max(0,(b-landing)/(mouth-landing)))
  const rampY=(b,top)=>B+along(b)*(top-B)
  let sideTime=0,sideNode,sideHit,topY
  const [main]=plans
  main.revision=2
  const basement={building:id,id:'B',floorLabel:'B',y:B,revision:2,estimated:true,source:main.source,
    rooms:[room('Lift lobby',-2.5,split,5,sill-split),room('SubGallery',-6,end,12,split-end)],
    features:[],doors:[[0,split,3,0]],windows:[],footprints:[],furniture:[]}
  plans.push(basement)
  basement.revision=3
  basement.features.push({id:sideId,name:'South ramp',kind:'exit',x:south,z:exitZ,publicEntry:true,outdoors:true,to:[]})
  const bank={id:bankId,name:'Stanford Art Gallery',levels:['1','B'],xs:[liftX],z:gate,dir:-1,
    labels:{1:'L · Gallery',B:'B · SubGallery'}}
  let lift
  const lowerObstacles=[]
  const partition=(plan,a,b,w,t)=>{
    plan.footprints.push({kind:'partition',points:[[a-w/2,b-t/2],[a+w/2,b-t/2],[a+w/2,b+t/2],[a-w/2,b+t/2]]})
  }
  function slab(x0,x1,z0,z1,y,color){
    if(x1>x0&&z1>z0)add((x0+x1)/2,(z0+z1)/2,y-.16,x1-x0,z1-z0,.32,color,true)
  }
  // Both discontinuities are real slab openings. A single stair has
  // horizontal treads and one smooth sloping contact over its full run.
  for(const plan of plans){
    const y=plan.y,low=plan===basement,head=low?3.52:H
    const tint=low?'#85817a':'#73675d'
    const other=low?'1':'B'
    const at=(a,d,h,w,t,l,color,solid=false)=>add(a,d,y+h,w,t,l,color,solid)
    function wall(x,z,w,t,color=ivory){
      at(x,z,head/2,w,t,head,color,true)
      partition(plan,x,z,w,t)
    }
    function gap(a,b,w,side=false){
      plan.doors.push([a,b,side?0:w,side?w:0])
      at(a,b,(head+2.48)/2,side?.14:w,side?w:.14,head-2.48,ivory,true)
      for(const sign of sides)at(a+(side?0:sign*w/2),b+(side?sign*w/2:0),1.24,
        side?.2:.055,side?.055:.2,2.48,wood)
    }
    function furnishing(a,b,w,t,h,color){
      at(a,b,h/2,w,t,h,color,true)
      plan.furniture.push([a,b,w,t])
    }
    if(low){
      slab(-7.25,south,split,sill,B,tint)
      slab(north,south,far,split,B,tint)
      wall(0,sill,14.5,.14)
      for(const sign of sides)wall(sign*3.75,split,4.5,.16)
      at(0,split,(head+2.65)/2,3,.16,head-2.65,ivory,true)
      furnishing(2.9,-11,2.8,1,.56,'#e7e1d4')
      furnishing(-2.8,-16.3,2.7,1.3,.62,'#ddd6c8')
    }else{
      slab(-2.5,2.5,sill,2,0,stone)
      slab(-7.25,liftX-1.38,split,sill,0,tint)
      slab(liftX+1.38,south,split,sill,0,tint)
      slab(liftX-1.38,liftX+1.38,split,gate,0,tint)
      slab(liftX-1.38,liftX+1.38,gate+2.43,sill,0,tint)
      slab(north,south,far,stairEnd,0,tint)
      slab(north,south,stairStart,split,0,tint)
      slab(north,stairX-1.14,stairEnd,stairStart,0,tint)
      slab(stairX+1.14,south,stairEnd,stairStart,0,tint)
      slab(north,south,far,split,H+.32,ivory)
      slab(-7.25,south,split,sill,H+.32,ivory)
      for(const sign of sides)wall(sign*4.875,sill,4.75,.14,stone)
      for(const sign of sides)at(sign*2.58,sill/2,H/2,.16,-sill,H,stone,true)
      at(0,sill/2,H+.16,5,-sill,.32,stone,true)
    }
    wall(-7.25,(sill+split)/2,.16,sill-split)
    if(low){
      wall(south,(far+exitZ-1)/2,.16,exitZ-1-far)
      wall(south,(sill+exitZ+1)/2,.16,sill-exitZ-1)
      at(south+.15,-1.3,head/2,.32,1,head,stone,true)
      gap(south,exitZ,2,true)
    }else wall(south,(far+sill)/2,.16,sill-far)
    wall(north,(far+split)/2,.16,split-far)
    wall((north+south)/2,far,south-north,.16)
    wall((north-6)/2,split,-6-north,.16)
    wall((south+6)/2,split,south-6,.16)
    for(const k of [-1,1]){
      const z=-4.1+k*1.15
      plan.rooms.push(room(k<0?'Women’s restroom':'Men’s restroom',-7.25,z-1.15,4.75,2.3))
      for(const side of sides)wall(-2.5,z+side*.885,.16,.53)
      gap(-2.5,z,1.24,true)
      furnishing(-6.62,z,.72,.52,.46,'#e7eee9')
      at(-6.99,z,.69,.24,.57,.76,'#e7eee9')
      furnishing(-4.52,z+.89,1.16,.45,.86,'#dce1d9')
      at(-4.52,z+.89,.88,.61,.33,.05,'#9bb3b1')
      at(-4.52,z+.99,1.43,.92,.06,.87,'#afc8cc')
      plan.features.push({id:id+'-'+plan.id+'-wc-'+k,name:k<0?'Women’s restroom':'Men’s restroom',
        kind:'restroom',x:-4.5,z,to:[]})
    }
    wall(-4.875,-4.1,4.75,.14)
    plan.rooms.push(room('Elevator lobby',2.5,split,4.75,gate-split),room('Elevator',liftX-1.38,gate,2.76,2.43))
    plan.features.push({id:bankId,name:'Elevator',kind:'lift',x:liftX,z:gate,liftDir:-1,to:[other]})
    for(const sign of sides)partition(plan,liftX+sign*1.44,carZ,.12,2.55)
    partition(plan,liftX,gate+2.49,2.8,.12)
    plan.doors.push([liftX,gate,1.56,0])
    plan.rooms.push({...room('Stairs',stairX-1.14,stairEnd,2.28,run),kind:'stairs'},
      room('Stair hall',north,end,-6-north,split-end))
    plan.features.push({id:id+'-stairs',name:'Stairs',kind:'stairs',x:stairX,z:low?stairEnd:stairStart,to:[other]})
    // Two gallery cross-passages to the same stair. Keep both landings
    // clear of the exhibition bench and mobile plinth.
    wall(-6.08,-7.05,.16,1.3)
    gap(-6.08,-8.6,1.8,true)
    wall(-6.08,-13.85,.16,8.7)
    gap(-6.08,-19.1,1.8,true)
    wall(-6.08,-20.55,.16,1.1)
    wall(6.08,(split+end)/2,.16,split-end)
    wall((north-1.5)/2,end,-1.5-north,.16)
    wall((south+1.5)/2,end,south-1.5,.16)
    gap(0,end,3)
    // Service corridor and studio suites, estimated from the shell.
    plan.rooms.push(room('East corridor',-1.5,far,3,end-far))
    const uses=low?[['Photography lab','Print lab','Darkroom','Equipment storage'],
                    ['Photography lab','Washroom','Print storage','Mechanical room']]:
                   [['Teaching studio','Studio','Preparation room','Collection storage'],
                    ['Gallery office','Workroom','Exhibition storage','Receiving']]
    for(const sign of sides){
      const l=sign<0?north:1.5,r=sign<0?-1.5:south,m=(l+r)/2
      const depth=(end-far)/4
      for(let i=0;i<4;i++){
        const z=end-depth*(i+.5),use=uses[sign<0?0:1][i]
        plan.rooms.push(room(use,l,z-depth/2,r-l,depth))
        if(i)wall(m,z+depth/2,r-l,.14)
        for(const side of sides)wall(1.5*sign,z+side*(depth+1.8)/4,.16,(depth-1.8)/2)
        gap(1.5*sign,z,1.8,true)
        const shelves=i===3||use.includes('storage')
        for(const side of sides){
          const station=z+side*2.87
          furnishing(m,station,r-l-2.4,.95,.89,shelves?wood:'#b5afa3')
          at(m,station,.92,r-l-2.35,1,.07,shelves?'#94684c':'#d2d1ca')
          if(shelves){
            for(const edge of sides)at(m+edge*((r-l)/2-1.27),station,1.39,.09,.95,2.72,dark)
            for(let j=0;j<3;j++)at(m,station,1.45+j*.53,r-l-2.4,.95,.06,wood)
          }else if(low){
            at(m,station,1,.9,.68,.1,'#36424c')
            at(m-.31,station,1.64,.062,.07,1.26,dark)
            at(m,station,2.12,.71,.45,.28,'#495460')
            at(m+.17,station,1.9,.21,.23,.18,'#2c3034')
          }else{
            at(m,station,1.05,.82,.56,.14,'#dfd6c6')
            at(m+.1,station,1.16,.75,.51,.07,'#f1ece4')
          }
        }
        at(m,z,head-.13,2.7,.34,.08,'#fff1cf')
      }
    }
    for(let j=0;j<8;j++)at(0,end-2.47-j*4.95,head-.1,1.44,.32,.08,'#fff0cd')
    for(const i of [-8,-13,-18])at(stairX,i,head-.1,1.44,.32,.08,'#ffe8bb')
    if(low)for(const i of [-4,-9,-14,-19])at(0,i,head-.15,2.4,.3,.075,'#fff0cd')
  }
  for(let i=0;i<24;i++){
    const h=B*(i+.5)/24
    add(stairX,stairStart-(i+.5)*run/24,h-.105,2.28,run/24,.21,i%2?'#a39889':'#b6ab99')
  }
  for(const sign of sides){
    const a=stairX+sign*1.14
    add(a,(stairStart+stairEnd)/2,1.1,.1,run,2.2,dark,true)
    add(a,(stairStart+stairEnd)/2,B/2,.14,run,-B,stone,true)
    for(const plan of plans)partition(plan,a,(stairStart+stairEnd)/2,.14,run)
  }
  add(stairX,stairEnd,.52,2.28,.1,1.04,wood,true)
  partition(main,stairX,stairEnd,2.28,.1)
  for(const k of sides){
    add(k*(half+2.5)/2,0,3.5,half-2.5,.24,8.2,stone,true)
    add(k*3.75,split,H/2,4.5,.18,H,ivory,true)
    add(k*1.9,sill-.20,H/2,1.2,.18,H,wood,true)
    add(k*1.25,sill-.20,1.5,.1,.2,3,dark,true)
    for(let j=0;j<13;j++)add(k*(half+2.5)/2,.124,.28+j*.55,half-2.5,.014,.018,'#9c805f')
    for(let j=0;j<3;j++){
      const u=k*(2.08+j*.19)
      add(u,.1,1.65,.18,.48-j*.08,3.3,j===1?'#b29269':stone,true)
      add(u,.1,3.34,.21,.56,.12,stone)
    }
    const rect=[k*.6,0,sill,1.2,2.9,.14]
    leaves.push({k,rect})
    obstacles.push(rect)
  }
  add(0,sill-.20,(H+2.9)/2,2.4,.18,H-2.9,wood,true)
  add(0,split,(H+3.3)/2,3,.18,H-3.3,ivory,true)
  // The central arch has open air behind the archivolts to the door.
  for(let j=0;j<40;j++){
    const u=-2.5+(j+.5)/8,low=3.4+Math.sqrt(Math.max(0,4-u*u))
    add(u,0,(low+7.6-rise)/2,.125,.24,7.6-rise-low,stone,true)
  }
  for(let j=1;j<12;j++)add(-6+j,(split+end)/2,.002,.012,14.45,.004,'#605750')
  for(let j=1;j<15;j++)add(0,end+j,.002,11.98,.012,.004,'#605750')
  // Exhibition changeover. Low white plinth and exposed hanging grid
  // from the department views. No attribution to a current exhibition.
  add(-2.9,-14,.21,3.5,2,.42,'#f6f3eb',true)
  plans[0].furniture.push([-2.9,-14,3.5,2])
  plans[0].features.push({id:id+'-display',name:'Exhibition platform',kind:'display',x:-2.9,z:-12.05,to:[]})
  for(let i=0;i<5;i++){
    add(0,-8-2.8*i,H-.09,12,.12,.18,ivory)
    for(const k of sides){
      add(4*k,-8-2.8*i,H-.48,.04,.04,.78,ivory)
      add(4*k,-8-2.8*i,H-.87,.46,.05,.05,ivory)
    }
  }
  const bench={x:3.9,z:-15,w:2.2,d:.6,h:.46}
  add(bench.x,bench.z,.41,bench.w,bench.d,.1,wood,true)
  for(const k of sides)add(bench.x+k*.78,bench.z,.18,.11,.48,.36,dark,true)
  plans[0].furniture.push([bench.x,bench.z,bench.w,bench.d])
  for(const [a,b] of lights){
    add(a,b,5.94,.045,.045,.92,dark)
    add(a,b,5.44,1.6,.16,.08,dark)
    add(a,b,5.38,1.45,.13,.04,'#fff3ce')
  }
  const steps=4
  for(let j=0;j<steps;j++)add(0,2.2+j*.4,-.15*j-.46,4,.4,.92,j%2?stone:'#c7b18c',true)
  let floor,offset,ground,time=0
  const apron=(a,b)=>Math.abs(a)<=2&&b>=3.6&&b<=12
  const ramp=(a,b)=>a>=2.5&&a<=12&&b>=0&&b<=2
  const inside=(a,b)=>b>=far&&b<=2&&a>=(b<=split?north:b<=sill?-7.25:-2.5)&&a<=(b<=sill?south:2.5)
  const feet=()=>offset&&G.player?.pos?G.player.pos.y-offset.y-floor:0
  const level=(a,b,y)=>{
    if(inStair(a,b))return stairLevel(b)
    if(inLift(a,b))return lift?.unit.surface(a,b,null,y)??(y<B/2?B:0)
    return b<=sill&&y<B/2?B:0
  }
  for(const p of solids)if(p.y-p.h/2<B+2&&p.y+p.h/2>B+.05&&p.z<=sill)
    lowerObstacles.push([p.x,p.y-p.h/2,p.z,p.w,p.h,p.t])
  const paved=(a,b)=>onRamp(a,b)||inside(a,b)||apron(a,b)||ramp(a,b)||(Math.abs(a)<=2&&b>=2&&b<=3.6)
  const strips=[[2.5,12,0,2,10,2],[ -2,2,3.6,12,4,9]]
  // Piecewise planar approach. Re-sample the entire width on each bake.
  function apronGrid([x0,x1,z0,z1,n,m],datum,terrain){
    const dx=(x1-x0)/n,dz=(z1-z0)/m
    const rows=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>{
      const a=x0+dx*i,b=z0+dz*j,[u,v]=world(a,b)
      const t=x0>0?i/n:j/m
      const lo=datum-(x0>0?0:rise)
      return [u,lo+t*((terrain?terrain(u,v)+.025:datum-rise)-lo),v]
    }))
    return {rows,at(a,b){
      const x=Math.max(0,Math.min(n,(a-x0)/dx)),z=Math.max(0,Math.min(m,(b-z0)/dz))
      const i=Math.min(n-1,Math.floor(x)),j=Math.min(m-1,Math.floor(z))
      const u=x-i,v=z-j,A=rows[i][j][1],B=rows[i+1][j][1],C=rows[i][j+1][1],D=rows[i+1][j+1][1]
      return u+v<=1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)
    }}
  }
  let grids
  function grade(a,b){
    if(onRamp(a,b))return floor+rampY(b,topY)
    if(inside(a,b))return floor+level(a,b,feet())
    if(ramp(a,b))return grids[0].at(a,b)
    if(apron(a,b))return grids[1].at(a,b)
    if(Math.abs(a)<=2&&b>2&&b<3.6)return floor-.15*Math.floor((b-2)/.4)
  }
  const slide=(p,t)=>p.k*(.6+t*1.23)
  // Body and sill are in the same streaming frame. Include pulls and
  // panel frames. Union over the entire linear sweep is one box per leaf.
  function occupant(){
    const player=G.player,pos=player?.pos
    if(!pos||!offset||floor==null)return
    const feet=pos.y-offset.y-floor
    if(feet>=2.9||feet+(player.shape?.h??1.85)<=0)return
    const [a,b]=local(pos.x-offset.x,pos.z-offset.z)
    return {a,b,r:player.shape?.r??.4}
  }
  function clear(body,start,end){
    if(!body)return true
    const {a,b,r}=body,dz=Math.max(0,Math.abs(b-sill)-.07)
    return leaves.every(p=>{
      const u=slide(p,start),v=slide(p,end)
      const dx=Math.max(0,Math.min(u,v)-.6-a,a-Math.max(u,v)-.6)
      return dx*dx+dz*dz>=(r+.005)**2
    })
  }
  function attachPose(){
    const person=occupant()
    // Never replay travel on remount. Retain a safe intermediate pose.
    // If reloaded at the centre use the open pair, at a pocket use closed.
    if(!clear(person,time,time)){
      const safe=[1,0].find(t=>clear(person,t,t))
      // A player already in the fixed jamb has no valid alternative.
      // Never force a motion through the player or move the avatar.
      if(safe!==undefined)time=safe
    }
    for(const p of leaves)p.rect[0]=slide(p,time)
  }
  const roofKits=new WeakMap()
  function sync(p){
    const a=p.rect[0]=slide(p,time)
    if(p.node)p.node.position.x=a
    if(p.hit){
      const [u,v]=world(a,sill)
      p.hit.x=u+offset.x
      p.hit.z=v+offset.z
    }
  }
  const reviewObstacles=()=>obstacles.map(r=>{
    const p=leaves.find(p=>p.rect===r)
    return p?.hit&&p.node?[slide(p,1),...r.slice(1)]:r
  })
  return {id,door,entryId:door.id,paved,approach:13.8,pitch:-.06,
    components:[{id:sideId+'/glass',glass:true,lightSource:false},{id:sideId+'/frame',glass:false,lightSource:false},
      ...leaves.map(p=>({id:id+'/light-panel/'+p.k,glass:true,lightSource:false})),
      ...lights.map((_,i)=>({id:id+'/lamp/'+i,glass:false,lightSource:true}))],
    fixtures:true,streetEdges:new Set([edge,(edge+4)%5]),
    splitContact(i,wall){
      if(i===edge)return true
      if(i!==(edge+4)%5)return false
      // Above-grade masonry has its own uninterrupted contact, the two
      // basement segments stop at the jambs. Never cut into the upper hall.
      return true
    },
    // Preserve the chamfer. Overture 2026-12-16 height 12.9 m
    // (USGS lidar source), estimated eave and clay ridge positions.
    roof(b,cap,{tri}){
      // Suppress stock rise reservation via the flat base mode. Remove
      // the captured triangulation in place before drawing the hip.
      b.faces.length=0
      const row=b.rim[0],pts=row.map((_,i)=>{
        const [x,z]=row[(edge+i)%5]
        return [x,cap,z]
      })
      for(const d of [-10,-51]){
        const [x,z]=world(-2,d)
        pts.push([x,cap+5.3,z])
      }
      const faces=[[0,1,5],[1,2,5],[2,3,6],[2,6,5],[3,4,6],[4,0,5],[4,5,6]]
      const thickness=.22
      const below=pts.map(([x,y,z])=>[x,y-thickness,z])
      for(const [i,j,k] of faces){
        tri(pts[i],pts[k],pts[j],i%2?'#a24f35':'#b66241')
        tri(below[i],below[j],below[k],'#94775e')
      }
      function surface(x,z){
        for(const [i,j,k] of faces){
          const [a,y,b]=pts[i],[u,h,v]=pts[j],[p,q,r]=pts[k]
          const det=(u-a)*(r-b)-(v-b)*(p-a)
          const m=((x-a)*(r-b)-(z-b)*(p-a))/det,n=((z-b)*(u-a)-(x-a)*(v-b))/det
          if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)return y+m*(h-y)+n*(q-y)
        }
      }
      const kit=roofKits.get(b)
      roofKits.delete(b)
      if(kit){
        const {store,solid,offset:o}=kit
        const xs=row.map(p=>p[0]),zs=row.map(p=>p[1])
        const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
        const sample=(x,z)=>surface(x-o.x,z-o.z)
        // A separate non-boundary solid samples the same facets, including
        // the underside. The district perimeter alone has a flat bound.
        store.add(solid(o.x+(x0+x1)/2,o.z+(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,
          0,o.y+cap-thickness,o.y+cap+5.3,'roof',{
            thick:thickness,footprint:(x,z)=>sample(x,z)!=null,
            sampleTop:(x,z)=>o.y+(sample(x,z)??cap)
          }))
      }
      return {clipped:true,height:(x,z)=>surface(x,z)??cap}
    },
    wall(b,k){if((k.i===edge||k.i===(edge+4)%5)&&k.fixtureKit)b.campusArt.drawElevation(b,{...k,...k.fixtureKit})},
    tickEntry(px,pz){
      const [a,b]=local(px,pz)
      const y=feet()
      if(lift){
        lift.unit.tick(a,b,y,inside(a,b))
        const carY=lift.unit.surface(liftX,carZ)
        lift.floor.top=lift.base+carY
        lift.floor.lo=lift.floor.top-.17
      }
      if(sideNode&&sideHit){
        const active=Math.abs(y-B)<1.45&&Math.abs(a-leafX)<2.6&&Math.abs(b-exitZ)<2.1
        const dt=Math.min(.08,Math.max(0,G.time.dt||0))
        const next=Math.min(1,Math.max(0,sideTime+(active?2.3:-1.9)*dt))
        const r=(G.player?.shape?.r??.4)+.04
        const lo=exitZ+Math.min(sideTime,next)*2.1-1
        const hi=exitZ+Math.max(sideTime,next)*2.1+1
        if(Math.abs(y-B)>2.5||Math.abs(a-leafX)>r||b<lo-r||b>hi+r){
          sideTime=next
          sideNode.position.z=exitZ+2.1*next
          const [u,v]=world(leafX,sideNode.position.z)
          sideHit.x=u+offset.x
          sideHit.z=v+offset.z
        }
      }
      const goal=Math.abs(y)<2&&Math.abs(a)<2.35&&Math.abs(b-sill)<3.8?1:0
      if(goal===time)return
      const body=occupant()
      if(!clear(body,time,goal))return
      if(!clear({a,b,r:G.player?.shape?.r??.4},time,goal))return
      const dt=Math.min(.08,Math.max(0,G.time.dt||0))
      time=goal?Math.min(1,time+3*dt):Math.max(0,time-2*dt)
      leaves.forEach(sync)
    },
    walkAt(px,pz){if(ground)return grade(...local(px,pz))},
    blockedAt(px,pz){
      const [a,b]=local(px,pz)
      if(!paved(a,b))return b<=0&&b>=-58&&Math.abs(a)<7.5
      if(onRamp(a,b))return Math.abs(a-leafX)<.04&&Math.abs(b-exitZ-sideTime*2.1)<1
      const y=level(a,b,feet())
      return y>-.1&&leaves.some(p=>Math.abs(p.rect[0]-a)<.6&&Math.abs(b-sill)<.07)||
        solids.some(p=>p.y+p.h/2>y+.08&&p.y-p.h/2<y+1.85&&Math.abs(a-p.x)<p.w/2&&Math.abs(b-p.z)<p.t/2)
    },
    mapAt(px,pz,y){
      if(!ground)return
      const [a,b]=local(px,pz)
      const h=y+ground(x,z)-floor
      if(!inside(a,b)||b>sill||h>2||h<B-1.5)return
      const plan=lift?.unit.ridingFrom(a,b)??(h<B/2?basement:main)
      const room=plan.rooms.find(r=>a>=r.x&&a<=r.x+r.w&&b>=r.z&&b<=r.z+r.d)
      return {name,id:plan.id,x:a,z:b,plans,room:room?.name??name,
        obstacles:plan===main?obstacles:lowerObstacles,reviewObstacles:plan===main?reviewObstacles:undefined,
        liftStops:lift?.unit.stops,planAngle:-yaw,outline:true}
    },
    interior(b,k){
      ground=k.ground
      floor=b.base+rise
      grids=strips.map(r=>apronGrid(r,floor,ground))
      topY=ground(...world((south+outer)/2,mouth))+.025-floor
      offset=k.offset
      if(!k.store||!offset)return
      roofKits.set(b,{store:k.store,solid:k.solid,offset})
      attachPose()
      function hit(a,b,w,t,lo,hi,opts={}){
        const [u,v]=world(a,b)
        return k.store.add(k.solid(u+offset.x,v+offset.z,w/2,t/2,yaw,
          floor+offset.y+lo,floor+offset.y+hi,'smooth',opts))
      }
      sideHit=hit(leafX,exitZ+sideTime*2.1,.08,2,B,B+2.48,{noGrip:true,sweepRadius:3.3})
      // Preserve the above-ground envelope over the lower-level opening.
      hit(south+.2,(far+sill)/2,.18,sill-far,-.32,7,{noGrip:true})
      hit(south+.24,sill/2,.23,-sill,-8,7,{noGrip:true})
      hit(south+.2,far-.22,.2,.45,-8,7,{noGrip:true})
      const mid=(outer+south)/2,len=mouth-stop
      hit(mid,(mouth+stop)/2,outer-south,len,B-.22,topY,{
        sampleTop:(u,v)=>floor+offset.y+rampY(local(u-offset.x,v-offset.z)[1],topY),thick:.22})
      hit(outer,(mouth+stop)/2,.14,len,B-.1,.4,{noGrip:true})
      hit(mid,stop,outer-south,.14,B-.1,.4,{noGrip:true})
      hit(stairX,(stairStart+stairEnd)/2,2.28,run,B-.25,0,{
        sampleTop:(u,v)=>floor+offset.y+stairLevel(Math.max(stairEnd,Math.min(stairStart,local(u-offset.x,v-offset.z)[1]))),
        thick:.24,noGrip:true})
      const datum=offset.y+floor
      if(!lift||lift.base!==datum){
        lift?.unit.dispose()
        const root=new k.T.Group(),fixed=[]
        const [u,v]=world(0,0)
        root.position.set(u,floor,v)
        root.rotation.y=yaw
        const remember=solid=>(...args)=>fixed.push([solid,args])
        const unit=installLifts({G,T:k.T,root,base:datum,plans,liftBanks:[bank],fittedJambs:true,
          wall:remember(true),box:remember(false),zone(){}})
        lift={unit,root,fixed,base:datum}
      }
      const live=lift
      for(const [solid,[a,y,d,w,h,t,color]] of live.fixed){
        const [u,v]=world(a,d)
        k.box(u,floor+y+(solid?h/2:0),v,w,h,t,yaw,color)
        if(solid)hit(a,d,w,t,y,y+h,{noGrip:true})
      }
      live.unit.bind((a,d,t)=>hit(a,d,1.57,t,B,3.65,{noGrip:true}))
      const carY=live.unit.surface(liftX,carZ)
      live.floor=hit(liftX,carZ,2.76,2.43,carY-.17,carY)
      k.parent.add(live.root)
      k.parent.addEventListener('removed',function releaseLift(){
        k.parent.removeEventListener('removed',releaseLift)
        if(live.root.parent===k.parent)live.unit.dispose()
      })
      for(const p of solids)hit(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2,
        Math.abs(p.z-sill)<.21?{noGrip:true}:{})
      for(const [a,b,f,g] of strips)hit((a+b)/2,(f+g)/2,b-a,g-f,-3,1,{
        sampleTop:(u,v)=>{
          const [i,j]=local(u-offset.x,v-offset.z)
          return offset.y+grade(Math.max(a,Math.min(b,i)),Math.max(f,Math.min(g,j)))
        }})
      for(let i=0;i<9;i++){
        const a=2.6+i*1.15
        const h=grids[0].at(a,1.93)-floor
        hit(a,1.93,.05,.05,h,h+.92,{noGrip:true,crossbar:true})
        if(i<8){
          const dh=grids[0].at(a+1.15,1.93)-floor-h
          hit(a+.575,1.93,1.15,.06,h+.89+Math.min(0,dh),h+.95+Math.max(0,dh),{crossbar:true,noGrip:true})
        }
      }
      for(const p of leaves)p.hit=hit(p.rect[0],sill,1.2,.14,0,2.9,{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(b,{i,T,parent,box,tri,base}){
      if(i===(edge+4)%5){
        // This facade normally extends nine metres below grade. Close it
        // only down to the ground slab. The walls below are owned by B.
        const r=b.rim[0],a=r[i],d=r[(i+1)%5]
        const at=([u,v],h)=>[u,base+h,v]
        tri(at(a,7.6),at(d,7.6),at(d,rise-.32),stone)
        tri(at(a,7.6),at(d,rise-.32),at(a,rise-.32),stone)
        return true
      }
      if(i!==edge)return false
      const y=base+rise
      b.doors.push({...door,y})
      for(const strip of strips){
        const {rows}=apronGrid(strip,y,ground)
        for(let i=0;i<rows.length-1;i++)for(let j=0;j<rows[i].length-1;j++){
          const A=rows[i][j],B=rows[i+1][j],C=rows[i][j+1],D=rows[i+1][j+1]
          const color=(i+j)%2?'#cbbb9e':'#c5b499'
          tri(A,C,B,color)
          tri(B,C,D,color)
        }
      }
      for(const p of boxes){
        const [u,v]=world(p.x,p.z)
        box(u,y+p.y,v,p.w,p.h,p.t,yaw,p.color)
      }
      const [u,v]=world(0,0)
      const root=new T.Group()
      root.position.set(u,y,v)
      root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshPhongMaterial({color:0xbdd4db,transparent:true,opacity:.26,depthWrite:false})
      const timber=new T.MeshStandardMaterial({color:wood,roughness:.74})
      const brass=new T.MeshStandardMaterial({color:'#ab8a50',metalness:.48,roughness:.4})
      const stoneMat=new T.MeshStandardMaterial({color:'#d5b48c'})
      const emit=new T.MeshBasicMaterial({color:'#ffefcb'})
      function piece(g,a,h,b,w,H,t,mat){
        const m=new T.Mesh(cube,mat)
        m.position.set(a,h,b)
        m.scale.set(w,H,t)
        m.userData.glass=mat===pane
        m.userData.lightSource=mat===emit
        g.add(m)
        return m
      }
      for(let j=0;j<32;j++){
        const theta=(j+.5)*Math.PI/32
        for(const radius of [2.09,2.28,2.47]){
          const m=piece(root,radius*Math.cos(theta),3.4+radius*Math.sin(theta),.16,
            .18,radius*.097,.38-(radius-2)*.4,stoneMat)
          m.rotation.z=theta
        }
      }
      const rampTop=ground?ground(...world((south+outer)/2,mouth))+.025-y:-rise
      const mid=(south+outer)/2,len=mouth-stop
      const gradePiece=(z0,z1)=>{
        const h0=rampY(z0,rampTop),h1=rampY(z1,rampTop)
        piece(root,mid,(h0+h1)/2-.11,(z0+z1)/2,outer-south,.22,Math.hypot(z1-z0,h1-h0),stoneMat)
          .rotation.x=-Math.atan2(h1-h0,z1-z0)
      }
      gradePiece(stop,landing)
      gradePiece(landing,mouth)
      piece(root,outer,(B+.3)/2,(mouth+stop)/2,.14,.5-B,len,stoneMat)
      piece(root,mid,(B+.3)/2,stop,outer-south,.5-B,.14,stoneMat)
      const lowerDoor=new T.Group()
      lowerDoor.name=sideId
      lowerDoor.position.set(leafX,B,exitZ+sideTime*2.1)
      root.add(lowerDoor)
      if(offset)sideNode=lowerDoor
      piece(lowerDoor,0,1.24,0,.032,2.48,2,pane)
      for(const sign of sides){
        piece(lowerDoor,0,1.24,sign*.95,.08,2.48,.1,timber)
        piece(lowerDoor,0,1.24+sign*1.17,0,.08,.14,2,timber)
      }
      const route=apronGrid(strips[0],y,ground)
      for(let i=0;i<9;i++){
        const a=2.6+i*1.15,h=route.at(a,1.93)-y
        piece(root,a,h+.46,1.93,.05,.92,.05,timber)
        if(i<8){
          const dy=route.at(a+1.15,1.93)-y-h
          piece(root,a+.575,h+.92+dy/2,1.93,Math.hypot(1.15,dy),.06,.06,timber)
            .rotation.z=Math.atan2(dy,1.15)
        }
      }
      const bound=[]
      for(const p of leaves){
        const g=new T.Group()
        g.position.set(p.rect[0],0,sill)
        root.add(g)
        if(offset)p.node=g
        bound.push([p,g,p.hit])
        for(const k of sides)piece(g,k*.39,1.45,0,.42,2.9,.08,timber)
        piece(g,0,.46,0,.36,.92,.08,timber)
        piece(g,0,2.66,0,.36,.48,.08,timber)
        piece(g,0,1.67,0,.36,1.5,.025,pane)
        for(const k of sides)piece(g,-p.k*.48,1.2,k*.053,.036,.45,.026,brass)
      }
      for(const [a,b] of lights){
        piece(root,a,5.34,b,1.44,.04,.1,emit)
        const l=new T.PointLight(0xfff3dc,112,12,2)
        l.position.set(a,5.26,b)
        l.userData.lightSource=true
        root.add(l)
      }
      const unbind=ground&&bindVisitSlab(ground,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],
        [[north,south,-split,-far],[-7.25,south,-sill,-split]])
      const unbindRamp=ground&&bindVisitSlab(ground,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],
        [[south,outer,-mouth,-stop]])
      const covers=G.sys.rainCovers??=new Map()
      if(offset){
        covers.set(root,[{x:0,z:sill/2,w:5,t:-sill,bottom:-.32,top:H+.32},
          {x:0,z:(sill+split)/2,w:14.5,t:sill-split,bottom:B-.32,top:H+.32},
          {x:(north+south)/2,z:(far+split)/2,w:south-north,t:split-far,bottom:B-.32,top:H+.32}])
        const [bx,bz]=world(bench.x,bench.z),o=offset
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(bench.w/2.78,bench.h/.52,1)).setPosition(bx,y,bz),o,
          {get inside(){
            const pos=G.player?.pos
            if(!pos||Math.abs(pos.y-o.y-y)>.6)return false
            const [a,b]=local(pos.x-o.x,pos.z-o.z)
            const dz=b-bench.z
            return Math.abs(a-bench.x)<bench.w/2&&b<split&&
              (dz>.31&&dz<1.5||!!G.player.seat?.bench&&Math.abs(dz)<.31)
          }})
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        unbind?.()
        unbindRamp?.()
        if(sideNode===lowerDoor){sideNode=null;sideHit=null}
        for(const [p,g,hit] of bound)if(p.node===g){
          p.node=null
          if(p.hit===hit)p.hit=null
        }
        for(const m of root.children)if(m.isLight)m.dispose?.()
        for(const m of [cube,pane,timber,brass,stoneMat,emit])m.dispose()
      })
      return true
    }
  }
}
