import {wheelerPortal} from '../worlds/earth/regions/us/berkeley/campusMap.js'
import {strips} from '../worlds/earth/architecture/glassOpenings.js'
import {installLifts} from './libraryLifts.js'
// Wheeler 150, campus-slot-122. W1 raked banks and stage, with the
// existing quality pass folded into the batches. No duplicate exterior.
const building=wheelerPortal.id,revision=11,liftId='wheeler-nw'
// https://classrooms.berkeley.edu/classroom-database/wheeler-auditorium-0150
// 2018 refresh, checked 2026. High confidence: 744 seats, solid centre and two aisles.
// https://haarchs.com/ucberkeley-wheelerhall (photos undated, reviewed 2026)
// Medium confidence: wood ends, hooded lights and pitched carpet. W1/S1 dimensions,
// row counts and curvature are estimates. Keep seat locations common to map and room.
const rowDepth=(row,x)=>10.65+row*.94+.008*x*x
const lastSeat=row=>row<12?20:19
const seatX=j=>j<10?.28+.56*j:7.8+.56*(j-10)
const lobby=10.7,shift=lobby-7,axis=8.4
const auditoriumDoors=[-axis,axis],leafWidth=1,leafDepth=.075,leafHeight=2.45
const {half:southHalf,head:southHead}=wheelerPortal
const floor=d=>-2.88*Math.max(0,Math.min(1,(d-10)/18))
const finishes = {
  cushion:[.96,0], shell:[.78,0], arm:[.54,0], pedestal:[.52,.32],
  piping:[.87,0], cheek:[.47,0], carpet:[1,0], slat:[.6,0],
  maple:[.39,0], lectern:[.48,0], velour:[1,0], boss:[.42,.56]
}
// Relative emission under World lighting. No global lights or extra passes.
const emission = {lantern:[.62,.96],panel:[.78,1.06],guide:[.38,.72],sconce:[.55,.94],
  exit:[.55,.75]}


const name='Wheeler Hall',auditorium='Wheeler 150'
// UC Berkeley ODAC, undated, checked 2026-12-28. High confidence in five
// floors, north basement, south mezzanine, NW stair, lift and B/1 restrooms.
// https://english.berkeley.edu/ confirms third-floor numbering (322, 2026).
// No measured plan. Low confidence in B/1/M/2/3 order, rises, cross passages,
// room assignments and fittings. South sill, metres, +x east, -z north,
// rotated with the mounted survey edge 8-9. campus.json[140], Q12072823,
// https://www.openstreetmap.org/relation/7981332 (2026 review, outline only).
const source='https://odac.berkeley.edu/wayfinding/campus-buildings/wheeler-hall'
const ids=['B','1','M','2','3'],rise=3.4,run=7.2,start=31,end=start+run
const west=-23.5,liftX=-19.5,liftD=44.6
const levels=ids.map((id,i)=>({id,y:(i-2)*rise,source,building,revision,
 floorLabel:(['Basement','First','Mezzanine','Second','Third'][i])+' (estimated)',
 estimated:true,excerpt:true,trainingEligible:false,
 frame:{unit:'m',origin:'public threshold',xScale:1}}))
function makePlans(){
 const plans=levels.map(f=>({...f,rooms:[],doors:[],features:[],furniture:[]}))
 Object.assign(plans[2],{
 rooms:[{name:'South lobby',x:-18,z:-lobby,w:36,d:lobby,kind:'hall'},
        {name:auditorium,x:-15,z:-36-shift,w:30,d:29,kind:'room'}],
 doors:[[0,0,2*southHalf,0],...auditoriumDoors.map(x=>[x,-lobby,2*leafWidth,0])],
 features:[{id:'south',building,floor:'M',kind:'exit',name:'South exit · Mezzanine',x:0,z:0,
            outdoors:true,estimated:true,planOnly:false,to:[]},
   ...auditoriumDoors.map(x=>({id:x<0?'150-west':'150-east',building,floor:'M',kind:'entrance',
    name:x<0?'150 west doors':'150 east doors',x,z:-lobby,estimated:true,planOnly:false,to:[]}))],
 furniture:Array.from({length:18},(_,row)=>{
   const end=seatX(lastSeat(row)),inner=seatX(10),centre=seatX(9)
   return [[-end,-inner],[-centre,centre],[inner,end]].map(([left,right])=>{
    const x=(left+right)/2
    return [x,-rowDepth(row,x)-shift,right-left+.54,.64]
   })
 }).flat()})
 return plans
}

// One mipmapped grain shared by all opaque batches. World lighting supplies daylight.
function grain(T){
 const data=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const n=232+((i*73^(i>>6)*31)%23)
  data.set([n,n,n,255],4*i)
 }
 const map=new T.DataTexture(data,64,64)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function wheelerHall(origin,landing,site,yaw,options){
 const steps=buildHall(origin,landing,site,yaw,options)
 if(options.assemble)return options.assemble(steps)
 let part
 do{part=steps.next()}while(!part.done)
 return part.value
}
function* buildHall(origin,landing,site,yaw,{T,box:bound,createStore,createSolids,env,panes=[]}){
 const group=new T.Group(),store=createStore(),seats=[],doors=[],batches=new Map()
 const angle=yaw+Math.PI/2,[X,Z]=site(0),Y=origin.y+landing
 group.position.set(origin.x+X,Y,origin.z+Z)
 group.rotation.y=angle
 group.name=name+' · 150'
 group.userData={detailTier:1,building,revision,estimated:true,trainingEligible:false}
 const cube=new T.BoxGeometry(),temp=new T.Object3D(),map=grain(T),counts=new Map()
 const brass=0xb48242,oak=0x9d5826,stone=0xeadfc8,ink=0x282227,glow=0xffe3a0
 let zone='lobby',offset=0
 // Static map evidence uses the same local frame and depth offset as
 // the mounted contacts. Lift gates are reported separately by lifts.stops.
 const fixed=[]
 function solid(x,d,w,b,y,h,kind='smooth',rotation=0,extra={},moving=false){
  if(!moving){
   const c=Math.abs(Math.cos(rotation)),s=Math.abs(Math.sin(rotation))
   fixed.push([x,y,-d-offset,w*c+b*s,h,b*c+w*s])
  }
  const [a,c]=site(-d-offset,-x)
  const q=bound(origin.x+a,origin.z+c,w/2,b/2,angle+rotation,Y+y,Y+y+h,kind,{noGrip:kind!=='thing',...extra})
  return kind==='thing'?store.addDetail(q):store.add(q)
 }
 function box(tag,x,y,d,w,h,b,c,rz=0,rx=0,ry=0,glass=false){
  const key=zone+'/'+tag
  const n=counts.get(key)||0
  counts.set(key,n+1)
  const id=building+'/'+key+'/'+n
  const [roughness,metalness]=finishes[tag]||[.78,0]
  const light=emission[tag]
  const lightSource=light?true:tag==='booth'?null:false
  const batch=light?tag:JSON.stringify([roughness,metalness,glass,lightSource])
  if(!batches.has(batch)){
   const mat=new T.MeshStandardMaterial({roughness,metalness,map:light?null:map,
    emissive:light?c:0,emissiveIntensity:light?.[0]??0})
   if(!light)mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     #if defined(USE_INSTANCING) && defined(USE_MAP)
      vec3 sizeM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vMapUv=uv*(abs(normal.y)>.5?sizeM.xz:(abs(normal.x)>.5?sizeM.zy:sizeM.xy));
     #endif`)
   }
   batches.set(batch,{mat,items:[],glass,light,lightSource})
  }
  temp.position.set(x,y,-d-offset);temp.scale.set(w,h,b);temp.rotation.set(rx,ry,rz);temp.updateMatrix()
  batches.get(batch).items.push([temp.matrix.clone(),id,c])
 }
 function wall(x,d,w,h,b,c,y=0){
  box('wall',x,y+h/2,d,w,h,b,c)
  solid(x,d,w,b,y,h)
 }
 let walnut,lifts,slide,complete=false
 function dispose(){
  slide?.material.map.dispose()
  slide?.material.dispose()
  slide?.geometry.dispose()
  lifts?.dispose()
  group.removeFromParent()
  for(const m of group.children)if(m.isInstancedMesh)m.dispose()
  for(const {mat} of batches.values())mat.dispose()
  cube.dispose();walnut?.dispose();map.dispose();store.clear();group.clear()
 }
 try{
 // Only the wall lining is cut. The same solid protects each fixed pane.
 const holes=panes.slice().sort((a,b)=>a.lo-b.lo)
 function lining(x,w,y,h){
  solid(x,.13,w,.22,y,h)
  strips(x-w/2,x+w/2,y,y+h,holes,(l,r,lo,hi)=>
   box('wall',(l+r)/2,(lo+hi)/2,.13,r-l,hi-lo,.22,stone))
 }
 // The permanent wheelerSouth pair and the lobby share this 2.4 m sill.
 for(const s of [-1,1]){
  lining(s*(18+southHalf)/2,18-southHalf,0,5)
  // Doorway-sized cut through both the lobby wall and its solid.
  wall(s*18,1.9,.25,5,3.8,stone)
  wall(s*18,(6.2+lobby)/2,.25,5,lobby-6.2,stone)
  wall(s*18,5,.25,2.36,2.4,stone,2.64)
  for(const d of [3.72,6.28])box('trim',s*18,1.32,d,.31,2.64,.16,oak)
 }
 lining(0,2*southHalf,southHead,5-southHead)
 for(let i=0;i<36;i++)for(let j=0;j<11;j++)
  box('tile',i-17.5,-.07,(j+.5)*lobby/11,1,.14,lobby/11,(i+j)%2?0xb49775:0xc5ab86)
 for(let j=-21;j<=21;j++){
  const t=j*lobby/43
  box('vault',0,4.95-.042*t*t,lobby/2+t,36,.16,.3,0xfff3db,0,Math.atan(-.084*t))
 }
 for(let x=-15;x<=15;x+=5){
  box('chain',x,4.43,lobby/2,.04,1,.04,ink)
  box('lantern',x,3.6,lobby/2,.39,.72,.39,glow,0,0,0,null)
  for(let y of [3.21,4])box('rim',x,y,lobby/2,.57,.09,.57,brass)
  for(let s of [-.21,.21])for(let t of [-.21,.21])box('cage',x+s,3.6,lobby/2+t,.04,.8,.04,ink)
 }
 // The plan suggests an outboard entry with a transverse turn before the first rank.
 offset=shift
 zone='rear'
 const edge=axis+leafWidth
 for(const [x,w] of [[0,2*(axis-leafWidth)],[-(18+edge)/2,18-edge],[(18+edge)/2,18-edge]]){
  wall(x,7,w,7,.32,0x613f30)
  box('plaster',x,2.38,6.8,w,4.76,.11,0xf1e8d5)
  box('dado',x,.61,6.7,w,1.22,.16,0xc8bda9)
 }
 yield
 walnut=new T.MeshStandardMaterial({color:0x633c29,roughness:.52,map})
 for(const x of auditoriumDoors){
  wall(x,7,2*leafWidth,7-leafHeight,.36,0x583625,leafHeight)
  box('exit',x,2.74,7.24,.56,.22,.09,0x39ef92)
  for(const s of [-1,1]){
   const pivot=new T.Group(),panel=new T.Mesh(cube,walnut)
   pivot.position.set(x+s*leafWidth,0,-lobby)
   panel.scale.set(leafWidth,leafHeight,leafDepth);panel.position.set(-s*leafWidth/2,leafHeight/2,0)
   panel.userData={id:building+'/rear/leaf/'+x+'/'+s,glass:false,lightSource:false,estimated:true,revision}
   pivot.add(panel);group.add(pivot)
   const leaf=solid(x+s*leafWidth/2,7,leafWidth,leafDepth,0,leafHeight,'smooth',0,{sweepRadius:1.6},true)
   doors.push({x,s,leaf,pivot,t:0})
  }
 }
 for(let j=-2;j<=2;j++)box('booth',j*1.72,1.84,7.2,1.58,.68,.09,0x27252a,0,0,0,null)
 for(let j=0;j<12;j++)box('clock',0,3.16,7.23,.11,.67,.07,0xeee8d6,j*Math.PI/12)
 box('hands',0,3.25,7.29,.024,.22,.02,ink,.42)

 zone='rake'
 for(let [d,l,t] of [[8.5,3,0],[19,18,-.16],[32,8,0]])
  box('carpet',0,floor(d)-.105,d,30,.21,l*Math.hypot(1,t),0x807874,0,Math.atan(t))
 for(let s of [-1,1]){
  wall(s*15,21.5,.25,10,29,0x553626,-3)
  for(let i=0;i<90;i++)box('slat',s*14.84,2,7.16+i*.32,.09,9.99,.313,[0x79503b,0x704732,0x724e39,0x603c2b][i%4])
  box('rail',s*14.61,-.51,19,.11,.1,18.25,ink,0,Math.atan(-.16))
  for(let d=11;d<29;d+=4){
   box('sconce',s*14.7,1.9,d,.17,.22,.34,glow)
   box('speaker',s*14.6,4.1,d,.38,.5,.44,ink)
  }
  box('side panel',s*14.75,-1.65,30,.1,2.46,1.6,oak)
 }

 // Fictional classmates, one per chosen row, reachable from the two aisles.
 // Only the mounted M plan supplies their actual seat and supported foot height.
 const readers=[]
 const roster={
  2:[-1,9,'Maren','F','#345986','I got the example working on my laptop.','Then I closed the notebook and tried to explain it. That was harder.','Want to compare notes this time?'],
  4:[1,10,'Ishan','M','#a34b35','Can you read the last line from here?','I wrote down the question and forgot to copy the code above it.','This time I brought my glasses.'],
  6:[-1,10,'Talia','F','#416858','I’m trying to predict the answer before I run it.','My lab partner makes me say it out loud so I can’t change my mind.','What’s your prediction today?'],
  9:[1,9,'Jules','M','#725089','We trade notebooks after lecture.','One of us writes down the examples and the other writes down where we got lost.','I’m on examples today.'],
  12:[-1,9,'Noemi','F','#a16a2b','I like the break when we talk to a neighbor.','Yesterday we had different answers and somehow both of us had made the same mistake.','Ready for another round?'],
  15:[1,10,'Kenji','M','#305069','My section meets right after this.','I’m saving one good question for my TA. I’ve got three to choose from.','I finally asked all three.']
 }
 for(let row=0;row<18;row++)for(let side of [-1,1])for(let j=0;j<=lastSeat(row);j++){
  if(j===0)yield
  const x=side*seatX(j), d=rowDepth(row,x)
  const y=floor(d),a=Math.atan(.016*x)
  const seat=(tag,q,h,z,w,H,b,c,tilt=0)=>box(tag,x+q*Math.cos(a)+z*Math.sin(a),y+h,d+q*Math.sin(a)-z*Math.cos(a),w,H,b,c,0,tilt,a)
  seat('pedestal',0,.22,0,.11,.54,.19,ink)
  // S1 in the deployed position. Keep the shared arm inside each paired rank.
  seat('shell',0,.416,-.102,.452,.048,.40,0x272d36)
  seat('cushion',0,.487,-.102,.442,.096,.39,0x455c79)
  seat('shell',0,.717,.196,.49,.64,.056,0x272d36,.14)
  seat('piping',0,.728,.165,.482,.61,.016,0x9baab4,.14)
  seat('cushion',0,.727,.125,.463,.584,.072,0x455c79,.14)
  seat('arm',side*.26,.66,.008,.064,.045,.43,0x272d36)
  if(j===10||(j===0&&side===1))seat('arm',-side*(j===10 ? .26 : .28),.66,.008,.064,.045,.43,0x272d36)
  if(j===9||j===10){
   const hand=j===9?side:-side
   seat('pedestal',hand*.255,.28,.018,.044,.53,.105,0x404046)
   seat('pedestal',hand*.255,.016,.02,.071,.03,.236,0x404046,-Math.atan(.16))
   seat('cheek',hand*.283,.377,.01,.029,.515,.32,0xb56e38)
   seat('arm',hand*.308,.583,.046,.021,.045,.078,0x404046)
   seat('guide',hand*.32,.574,.046,.009,.018,.045,0xffedbf)
  }
  const chair={x,y,z:-d-shift,yaw:Math.PI+a,width:.54,height:.535}
  const member=roster[row]
  if(member&&side===member[0]&&j===member[1]){
   const [,,given,base,top,first,reply,again]=member
   readers.push([given,'CS 61A · Wheeler 150',x,chair.z,chair.yaw,base,top,first,reply,again,{reserved:chair}])
  }else seats.push(chair)
  solid(x,d,.54,.64,y-.07,1.12,'thing',a)
 }
 zone='stage'
 wall(0,36,30,10,.2,0x4e3023,-3)
 for(let i=-43;i<=43;i++){
  const x=i*.25,d=31+.013*x*x
  box('maple',x,-2.69,(36+d)/2,.252,.38,36-d,0xd49447)
  box('lip',x,-2.79,d-.16,.252,.18,.33,0xbab3a6)
  solid(x,(36+d)/2,.25,36-d+.32,-2.9,.4,'thing')
 }
 box('mask',0,1.98,35.51,20,9,.28,0x16141a)
 for(let s of [-1,1])for(let j=0;j<12;j++)box('velour',s*(9.4+j*.093),1.98,35.21+.08*(j%2),.13,9,.16,j%2?0x142442:0x24497b)
 box('screen',0,2,35.25,13.5,7.25,.1,0xfff9e8)
 // Fictional class prompts inspired by https://cs61a.org/ topics. Keep
 // the same projected slide for every visitor on a Berkeley calendar day.
 if(typeof document!=='undefined'&&T.CanvasTexture){
  const c=document.createElement('canvas')
  c.width=1024;c.height=512
  const ctx=c.getContext('2d')
  if(ctx){
   const lessons=[
    ['32','Python lambdas, or something','double = lambda x: x * 2','What does double("Cal") return?'],
    ['08','Higher-order functions','twice = lambda f, x: f(f(x))','What happens if f adds one?'],
    ['12','Recursion','def count(n): return 0 if n == 0 else 1 + count(n-1)','Which call gets to go home first?'],
    ['15','Lists and aliases','a = [61]    # then b = a','If b.append("A") runs, what is in a?'],
    ['19','Trees','def is_leaf(t): return not branches(t)','Can the root also be a leaf?'],
    ['24','Iterators','it = iter([6, 1, "A"])','What do two calls to next(it) leave?'],
    ['27','Generators','def go(): yield "Bears"','When does the body actually run?']
   ]
   const date=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric'})
   const texture=new T.CanvasTexture(c)
   texture.colorSpace=T.SRGBColorSpace
   slide=new T.Mesh(new T.PlaneGeometry(13.4,6.7),new T.MeshBasicMaterial({map:texture}))
   slide.position.set(0,2,-35.18-offset)
   group.add(slide)
   let next=0,prior=''
   slide.onBeforeRender=()=>{
    const now=Date.now()
    if(now<next)return
    next=now+15000
    const key=date.format(now)
    if(key===prior)return
    prior=key
    const [m,d,y]=key.split('/').map(Number)
    const day=Date.UTC(y,m-1,d)/86400000
    const [num,title,example,question]=lessons[(day*3+Math.floor(day/7))%lessons.length]
    ctx.fillStyle='#102f44';ctx.fillRect(0,0,1024,512)
    function line(text,y,font,color){
     ctx.font=font;ctx.fillStyle=color;ctx.fillText(text,58,y,910)
    }
    line('CS 61A    /    LECTURE '+num+'    /    WHEELER 150',83,'bold 32px sans-serif','#ffcf67')
    line(title,174,'bold 56px sans-serif','#fffef1')
    line(example,273,'39px monospace','#a7e3d7')
    line(question,368,'36px sans-serif','#fffef1')
    line('Discuss with a neighbor     ·     Course reference   John DeNero',463,'25px sans-serif','#c0d4de')
    texture.needsUpdate=true
   }
  }
 }
 box('lectern',-.65,-1.92,32.1,1.1,1.16,.77,0xb86123)
 box('desk',-1.52,-2.09,32.1,.68,.82,.77,oak)
 box('mic',-.55,-1.2,32,.035,.4,.04,ink,.4)
 zone='ceiling'
 box('soffit',0,7,21.5,30,.25,29,0x473026)
 for(let i=-3;i<=3;i++)box('girder',i*5,6.57,21.5,.32,.62,29,0x704429)
 for(let i=0;i<7;i++){
  const d=7+i*4.8
  box('crossbeam',0,6.48,d,30,.54,.34,0x754528)
  for(let j=-2;j<=2;j++){
   box('boss',j*5,6.16,d,.53,.17,.54,brass)
   if(i<6&&j<2)for(let k of [1.48,3.32])box('panel',j*5+2.5,6.84,d+k,3.12,.09,1.58,glow)
  }
 }


 solid(-.65,32.1,1.1,.77,-2.5,1.16,'thing')
 solid(-1.52,32.1,.68,.77,-2.5,.82,'thing')
 solid(0,35.32,20,.6,-2.5,9)
 // Fictional peer facilitator. The course reference on the slide is separate.
 // Keep all six seat indices. Stand behind the lectern, facing the class.
 readers.push(['John','World study host · Wheeler 150',-.65,-33.2-offset,0,'M','#36675e',
  'Welcome to our study group! What would you predict for the example on the screen?',
  'Try tracing it with your neighbor. I draw a box for each object and an arrow for each name. Two arrows can point to one box.',
  'Back for another example? Let’s trade predictions.',{stageY:-2.5}])
 // Each wing connects to the north passage. All partitions, sill marks and
 // seats below use the same plan frame. Keep the auditorium's own rake intact.
 offset=0
 const plans=makePlans()
 plans[2].wheelerReaders=group.userData.wheelerReaders=readers
 const tile=0xbdaa8b,cream=0xe9ddc9
 const slab=(l,r,a,b,y,c=tile)=>{
  box('tile',(l+r)/2,y-.09,(a+b)/2,r-l,.18,b-a,c)
  solid((l+r)/2,(a+b)/2,r-l,b-a,y-.18,.18)
 }
 for(const [i,f] of plans.entries()){
  yield
  const {id,y}=f,h=rise-.18
  zone='floor-'+id
  function area(label,l,r,a,b,kind='hall'){
   f.rooms.push({x:l,z:-b,w:r-l,d:b-a,kind,name:label})
  }
  function mark(key,kind,label,x,d,to=[],extra={}){
   f.features.push({building,floor:id,id:key,name:label,kind,x,z:-d,to,
    estimated:true,planOnly:false,...extra})
  }
  const across=(l,r,d)=>wall((l+r)/2,d,r-l,h,.14,cream,y)
  const along=(x,a,b)=>wall(x,(a+b)/2,.14,h,b-a,cream,y)
  function portal(lo,hi,fixed,side=false){
   const p=(lo+hi)/2
   if(side){along(fixed,lo,p-.9);along(fixed,p+.9,hi)}
   else{across(lo,p-.9,fixed);across(p+.9,hi,fixed)}
   const x=side?fixed:p,d=side?p:fixed
   wall(x,d,side ? .14:1.8,h-2.42,side?1.8:.14,oak,y+2.42)
   for(const s of [-.94,.94])
    box('trim',x+(side?0:s),y+1.21,d+(side?s:0),side ? .21:.08,2.42,side ? .08:.21,oak)
   f.doors.push([x,-d,side?0:1.8,side?1.8:0])
  }
  function light(x,d,w=1.1){
   box('panel',x,y+h-.07,d,w,.1,.46,glow)
  }
  // Public teaching inventory from ODAC. Loose furniture is a sparse
  // estimated arrangement, not a claim about bookable capacity.
  function teaching(n,l,r,a,b){
   const x=(l+r)/2,d=(a+b)/2
   area('Wheeler '+n,l,r,a,b,'room')
   light(x,d,2)
   box('board',x,y+1.6,b-.11,r-l-1.2,1.35,.06,0x233f36)
   box('trim',x,y+.9,b-.16,r-l-1.1,.06,.19,oak)
   for(const row of [-1,1]){
    const depth=d+.32+row*(b-a)*.17
    box('desk',x,y+.735,depth,3.5,.07,.59,oak)
    solid(x,depth,3.5,.59,y,.77,'thing')
    f.furniture.push([x,-depth,3.5,.59])
    for(const sign of [-1,1])box('pedestal',x+sign*1.52,y+.35,depth,.09,.7,.48,ink)
    for(const q of [-1.32,-.44,.44,1.32]){
     const cx=x+q,cd=depth-.73
     box('cushion',cx,y+.435,cd,.49,.09,.45,0x416175)
     box('shell',cx,y+.66,cd-.21,.49,.48,.06,oak)
     for(const s of [-1,1])box('pedestal',cx+s*.19,y+.2,cd,.045,.4,.38,ink)
     solid(cx,cd,.5,.48,y,.9,'thing')
     seats.push({x:cx,y,z:-cd,yaw:Math.PI,width:.49,height:.48})
     f.furniture.push([cx,-cd,.5,.48])
    }
   }
  }
  // The west run and the parallel return hall are separate so walking
  // past the stairs does not change floor. The shaft has no fixed floor.
  slab(-25,-22,11,start,y)
  slab(-25,-22,end,40,y)
  slab(-22,-15.3,11,40,y)
  slab(15.3,25,11,40,y)
  slab(-25,25,40,liftD,y)
  slab(-17,25,liftD,53,y)
  area('North hall',-25,25,40,liftD)
  across(-15.3,15.3,40)
  along(-25,11,liftD)
  along(25,11,53)
  along(-17,liftD,53)
  across(-17,25,53)
  across(-25,-21,liftD)
  across(-18,-17,liftD)
  for(let x=-22;x<=22;x+=5.5)light(x,42.2)
  for(const s of [-1,1]){
   along(s*15.3,11,40)
   const left=s<0?-25:15.3,right=s<0?-15.3:25
   if(id==='M'){
    slab(s<0?-25:18,s<0?-18:25,2,11,y)
    along(s*25,2,11)
    along(s*18,lobby,11)
    across(s<0?-25:18,s<0?-18:25,2)
    across(s<0?-18:15.3,s<0?-15.3:18,11)
    f.doors.push([s*18,-5,0,2.4])
    area('Lobby passage',s<0?-25:18,s<0?-18:25,2,11)
    light(s*21,5)
    box('tile',s*21.5,y+h+.09,6.5,7,.18,9,cream)
   }else across(left,right,11)
   const rooms=s<0?(id==='1'?[100,104,106]:id==='2'?[200,202]:[])
                    :(id==='1'?[108,120,122,124]:id==='2'?[220,224]:[])
   const limit=s<0?28.8:40
   area(s<0?'West hall':'East hall',rooms.length&&s<0?-18.5:left,
    rooms.length&&s>0?18.5:right,11,limit)
   if(s<0)area('Stair landing',-22,-15.3,limit,40)
   for(let d=13;d<40;d+=4.6)light(s*16.9,d)
   if(!rooms.length){
    for(let d=14;d<limit;d+=5)light(s*22,d)
    continue
   }
   const l=s<0?-25:18.5,r=s<0?-18.5:25
   for(const [j,n] of rooms.entries()){
    const a=11+j*(limit-11)/rooms.length,b=11+(j+1)*(limit-11)/rooms.length
    portal(a,b,s*18.5,true)
    across(l,r,b)
    teaching(n,l,r,a,b)
   }
  }
  if(id==='B'||id==='1'){
   area('Restroom',-17,-10,liftD,53,'restroom')
   portal(-17,-10,liftD)
   along(-10,liftD,53)
   mark('wc-'+id,'restroom','Restroom',-13.5,liftD-.65)
   light(-14,47);light(-14,51)
   // Offset screen, accessible end stall, two cubicles and a wash counter.
   wall(-13,46.45,3.7,2.15,.12,cream,y)
   for(const x of [-14,-12])wall(x,51.55,.09,2.05,2.9,0xb7c1ba,y)
   for(const x of [-15.5,-13,-11]){
    const span=x===-15.5?3:2
    wall(x-span/2+.37,50.1,.74,2.05,.09,0xb7c1ba,y)
    box('ceramic',x,y+.23,52,.48,.46,.75,0xfffaf0)
    box('ceramic',x,y+.65,52.39,.52,.61,.22,0xfffaf0)
    solid(x,52.1,.52,.92,y,.96,'thing')
    box('rail',x,y+.79,52.82,.84,.055,.06,brass)
   }
   for(const d of [47.5,48.7]){
    box('ceramic',-10.46,y+.81,d,.72,.16,1.1,0xfffaf0)
    box('basin',-10.5,y+.894,d,.46,.018,.68,0xacc1bd)
    box('tap',-10.25,y+1,d,.055,.24,.06,brass)
    box('mirror',-10.1,y+1.55,d,.04,.81,1,0xb2c4cc)
    solid(-10.46,d,.72,1.1,y,.89,'thing')
   }
  }else area('Lift lobby',-17,-10,liftD,53)
  const north=id==='1'?[102,126,130]:id==='2'?[204,222]:[]
  if(!north.length){
   area('North gallery',-10,25,liftD,53)
   for(let x=-7;x<=23;x+=5)light(x,49)
  }else{
   if(id==='2')along(-10,liftD,53)
   north.forEach((n,j)=>{
    const l=-10+j*35/north.length,r=l+35/north.length
    if(j)along(l,liftD,53)
    portal(l,r,liftD)
    teaching(n,l,r,liftD,53)
   })
  }
  if(id!=='1'&&id!=='B')light(-14,49)
  if(i===0)slab(-25,-22,start,end,y)
  light(west,30);light(west,39.2)
  area('South landing',-25,-22,28.8,start)
  area('North landing',-25,-22,end,40)
  area('Northwest stairs',-25,-22,start,end,'stairs')
  along(-22,start,end)
  f.doors.push([liftX,-liftD,1.56,0])
  mark(liftId,'lift','Lift',liftX,liftD,ids.filter(t=>t!==id))
  if(i>0)mark('nw-'+(i-1),'stairs','Down to '+ids[i-1],west,end+.65,[ids[i-1]])
  else across(-25,-22,end)
  if(i===plans.length-1){
   across(-25,-22,start)
   continue
  }
  mark('nw-'+i,'stairs','Up to '+ids[i+1],west,start-.65,[ids[i+1]],
   {flights:[{to:ids[i+1],runs:[[west,-start,west,-end,3,rise,20]]}]})
  for(let j=0;j<20;j++){
   const d=start+(j+.5)*run/20,top=y+(j+1)*rise/20
   box('tread',west,top-.14,d,2.96,.28,run/20,0xb8a78d)
   box('nosing',west,top-.025,d-run/40-.006,2.96,.05,.012,oak)
   if(j%4===0)for(const s of [-1,1])
    box('rail',west+s*1.28,top+.42,d,.055,.88,.055,ink)
  }
  const pitch=Math.atan(rise/run),length=Math.hypot(run,rise)
  box('stringer',west,y+rise/2-.28,start+run/2,2.96,.24,length,stone,0,pitch)
  for(const s of [-1,1])
   box('rail',west+s*1.28,y+rise/2+.95,start+run/2,.074,.074,length,oak,0,pitch)
 }
 // Opaque top caps follow the U, leaving the auditorium shell independent.
 const roof=levels.at(-1).y+rise
 for(const [x,d,w,b] of [[-20.15,25.5,9.7,29],[20.15,25.5,9.7,29],
  [0,42.3,50,4.6],[4,48.8,42,8.4]])
  box('tile',x,roof-.09,d,w,.18,b,cream)
 yield
 lifts=installLifts({T,root:group,base:Y,plans,zone:()=>{zone='lift'},
  wall:(x,y,z,w,h,b,c)=>wall(x,-z,w,h,b,c,y),
  box:(x,y,z,w,h,b,c)=>box('lift',x,y,-z,w,h,b,c),
  liftBanks:[{id:liftId,name,xs:[liftX],z:-liftD,dir:1,levels:['M','B','1','2','3']}]})
 lifts.bind((x,z)=>solid(x,-z,1.56,.12,0,2.56,'smooth',0,{},true))
 // Review the mounted auditorium pair in its fully open pose. The live
 // map retains the actual pose. Each leaf pivots toward the south lobby.
 function leafBounds(o,t){
  const a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
  return [o.x+o.s*leafWidth*(1-.5*c),0,-lobby+leafWidth*.5*s,leafWidth*c+leafDepth*s,leafHeight,leafWidth*s+leafDepth*c]
 }
 const obstacles=fixed.concat(doors.map(o=>leafBounds(o,0)))
 const opened=fixed.concat(doors.map(o=>leafBounds(o,1)))
 const reviewObstacles=()=>opened
 for(const {mat,items,glass,light,lightSource} of batches.values()){
  yield
  const mesh=new T.InstancedMesh(cube,mat,items.length)
  group.add(mesh)
  if(light)mesh.onBeforeRender=()=>{
   mat.emissiveIntensity=T.MathUtils.lerp(light[0],light[1],env?.night??0)
  }
  mesh.userData={revision,glass,lightSource,estimated:true,trainingEligible:false,ids:items.map(a=>a[1])}
  const tint=new T.Color()
  for(let i=0;i<items.length;i++){
   if(i&&i%256===0)yield
   const [matrix,,color]=items[i]
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.set(color))
  }
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  items.length=0
 }
 let last=0
 function track(u,v,y=Y,within=true){
  lifts.tick(-v,u,y-Y,within)
  const now=performance.now(),dt=Math.min(.08,(now-last)/1000)
  last=now
  for(const [i,o] of doors.entries()){
   const r=Math.hypot(v+o.x,u+lobby)
   const t=Math.min(1,Math.max(0,o.t+dt*(r<3?2.8:r>3.55?-1.8:0)))
   if(t===o.t)continue
   o.t=t
   const bounds=obstacles[fixed.length+i]=leafBounds(o,t)
   const a=o.s*t*Math.PI/2
   o.pivot.rotation.y=a
   const [x,z]=site(bounds[2],-bounds[0])
   Object.assign(o.leaf,{x:origin.x+x,z:origin.z+z,c:Math.cos(angle+a),s:Math.sin(angle+a)})
  }
 }
 // Use foot height only to select the stacked flight. Across each landing
 // the analytic ramp meets the adjacent slab without a teleport or step.
 function wing(x,d){
  return (d>=11&&d<=40&&Math.abs(x)>=15.3&&Math.abs(x)<=25)||
   (d>=40&&d<=liftD&&Math.abs(x)<=25)||
   (d>=liftD&&d<=53&&x>=-17&&x<=25)||
   (d>=liftD&&d<=liftD+2.55&&Math.abs(x-liftX)<=1.5)
 }
 const clamp=(x,max)=>Math.min(max,Math.max(0,x))
 function support(x,d,y){
  const feet=y-Y
  if(!wing(x,d))return Math.abs(x)>18?0:floor(d-shift)
  const car=lifts.surface(x,-d,undefined,feet)
  if(car!=null)return car
  if(x< -22&&d>=start&&d<=end){
   const gain=(d-start)*rise/run
   const flight=clamp(Math.round((feet-gain)/rise)+2,plans.length-2)
   return plans[flight].y+gain
  }
  return plans[clamp(Math.round(feet/rise)+2,plans.length-1)].y
 }
 function sheet(x,d,y){
  if(!wing(x,d))return plans[2]
  return lifts.ridingFrom(x,-d)??plans[clamp(Math.round(support(x,d,y)/rise)+2,plans.length-1)]
 }
 function roomName(u,v,y=Y){
  const x=-v,d=-u
  return sheet(x,d,y).rooms.find(r=>x>=r.x&&x<=r.x+r.w&&u>=r.z&&u<=r.z+r.d)?.name??name
 }
 const extendsRoom=(u,v,y=Y)=>wing(-v,-u)||
  (Math.abs(y-Y)<2&&Math.abs(v)>=18&&Math.abs(v)<=25&&-u>=2&&-u<=11)
 const result={group,store,seats,solids:createSolids([store]),floor:landing,drop:2*rise,totalHeight:roof,
  track,roomName,extendsRoom,
  contains:(u,v,y)=>extendsRoom(u,v,y)||(u>=-36-shift&&Math.abs(v)<=(u< -lobby?15:18)),
  floorAt:(u,v,y=Y)=>landing+support(-v,-u,y),
  mapAt:(u,v,y=Y)=>({id:sheet(-v,-u,y).id,name,room:roomName(u,v,y),plans,
   x:-v,z:u,planAngle:-angle,footY:y-Y,obstacles,reviewObstacles,liftStops:lifts.stops,orientation:'Estimated layout · South entrance at bottom'}),
  dispose}
 complete=true
 return result
 }finally{
  if(!complete)dispose()
 }
}
