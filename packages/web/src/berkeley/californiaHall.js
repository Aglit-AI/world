// map-ref: cal-california-hall
// UC Berkeley California Hall, John Galen Howard, 1905. Campus model:
// style 24, NOT sorted survey index 24. The west walk ends at vertex 2.
// https://odac.berkeley.edu/wayfinding/campus-buildings/california-hall
// ODAC west, southeast and south entrance photo captions (right intercom).
// https://digicoll.lib.berkeley.edu/record/265187/files/berkeley_space_plan_v3_5-9.pdf#page=212
// University space plan pp 212–214: post-1969 first floor, central foyer,
// historic west entry and stair to east, south access off Campanile Way.
// https://visit.berkeley.edu/sites/default/files/cal_kids_self-guided_tour_2024.pdf#page=4
// https://en.wikipedia.org/wiki/California_Hall_(UC_Berkeley)
// Visitor simulation only. Intercom approval and sliding motion approximated.
// Estimated passage, furniture, marble dado, treads and step-free south grade.
// UC Berkeley Space Plan, historic plates 18–19 (PDF 213–214).
// Historic visitor interpretation, no claim about permissions or current
// office layouts. Local z is south. Sheet centre x969 maps to x0, y540
// maps to axis. Fit to the existing stylised 22.65 × 63.1 m envelope.
// Furniture, opening widths, floor heights and lift motion are estimated.
// https://digicoll.lib.berkeley.edu/record/265187/files/berkeley_space_plan_v3_5-9.pdf#page=214
import {installLifts} from './libraryLifts.js'
import * as T from 'three'
import {G} from '../core.js'
import {addBench} from '../worlds/earth/benches.js'
import {box} from '../mechanics/climb/solids.js'

const id='cal-california-hall',name='California Hall'
const source='https://digicoll.lib.berkeley.edu/record/265187/files/berkeley_space_plan_v3_5-9.pdf#page=213'
const X=-213.95,Z=49.75,angle=Math.atan2(6.5,21.7),c=Math.cos(angle),s=Math.sin(angle)
const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
const local=(a,b)=>[(a-X)*c-(b-Z)*s,(a-X)*s+(b-Z)*c]
const [west,axis]=local(-234.2,22)
const Y=-13.46,H=4.24,half=1.12
const stone=0xc3b9a3,ivory=0xede4d2,oak=0x70402a,bronze=0x43382d,brass=0xb28a4b,vein=0x928d80
export function californiaHall(host,city,offset,store,ground){
  const root=new T.Group()
  root.name=name+' · visitor floor'
  root.rotation.y=angle
  root.position.set(X,Y,Z)
  const upper=H+.22,lx=-3.94,lz=axis-1.24
  const toe=1.78,turn=7.24,back=9.32,riser=upper/26,going=(turn-toe)/13
  const area=(key,label,x,z,w,d,kind='room')=>({id:key,name:label,kind,x,z:axis+z,w,d,estimated:true})
  const stairs=()=>area('return','Main staircase',toe,-3.8,back-toe,7.6,'stairs')
  const rooms=[
    {id:'south',name:'South passage',kind:'hall',x:-1.96,z:axis+4,w:3.92,d:-axis-4},
    {id:'foyer',name:'Central foyer',kind:'hall',x:west,z:axis-4,w:toe-west,d:8},
    area('119','119 · Study room',-5.78,4,3.82,4.82),
    area('cross','East passage',1.96,8.82,6.24,2.36,'hall'),
    area('102','102 · Meeting room',3.50,4,7.25,4.82),
    stairs()
  ]
  const upstairs=[area('gallery','Upper landing',-5.65,-4,5.65+toe,8,'hall'),
    area('216','216 · Reading room',-10.78,-4,5.13,8),stairs()]
  const shaft=(x,z)=>Math.abs(x-lx)<1.42&&z<lz&&z>lz-2.53
  const locate=(x,z,up=false)=>(up?upstairs:rooms).find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.00001)
  const portals=[[0,0,0,'Campanile Way'],[west,axis,-Math.PI/2,'West steps']].map(([u,v,yaw,label],n)=>{
    const [x,z]=world(u,v),normal=angle+yaw
    const door={id:id+(n?'-west':'-south'),primary:!n,x,z,normal,length:2*half,y:Y,thresholdDepth:n?3.7:2}
    return {door,u,v,yaw,label,f:0,hole:{x,z,nx:Math.sin(normal),nz:Math.cos(normal),lo:Y,hi:Y+2.78,w:2*half}}
  })
  const features=portals.map(p=>({id:p.door.id,kind:'exit',name:p.label,x:p.u,z:p.v,publicEntry:true,outdoors:true,to:[]}))
  features.push({id:'visitors',kind:'service',name:'Visitor check-in',x:-.32,z:axis-2.13,to:[]})
  const doors=[[0,0,2*half,0],[west,axis,0,2*half],[0,axis+4,3.92,0]]
  const fixed=[],footprints=[],pieces=[],contacts=[],leaves=[],lamps=[]
  const plans=[{building:id,id:'1',floorLabel:'1',y:0,rooms,doors,features,windows:[],furniture:[],
    source,estimated:true,partial:true,revision:2,obstacles:fixed,footprints,trainingEligible:false},
    {building:id,id:'2',floorLabel:'2',y:upper,rooms:upstairs,doors:[],features:[],windows:[],
     furniture:[],footprints:[],source:source.replace('213','214'),estimated:true,partial:true,revision:2,trainingEligible:false}]
  const liftID=id+'-historic',flights=id+'-stair'
  const walls=[],inner=[]
  for(const [i,f] of plans.entries()){
    f.doorIds=f.doors.map((d,j)=>portals[j]?.door.id??'')
    f.features.push({id:liftID,kind:'lift',connectionId:liftID,x:lx,z:lz,name:'Lift',liftDir:1,shaftClear:true,to:[i?'1':'2']},
      {id:flights+'-'+i,kind:'stairs',connectionId:flights,x:toe-.58,z:axis+(i?-2.64:2.64),name:'Main stair',to:[i?'1':'2']})
    f.doors.push([lx,lz,1.56,0])
    f.glazingLines=[]
  }
  doors.push([1.96,axis+10,0,2.36])
  function trace(f,x,z,w,d,kind='partition'){
    f.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function contact(x,z,y,w,d,h,extra){
    const [a,b]=world(x,z)
    return store.add(box(a+offset.x,b+offset.z,w/2,d/2,angle,offset.y+Y+y-h/2,offset.y+Y+y+h/2,
      'smooth',{noGrip:true,...extra}))
  }
  function put(x,z,y,w,d,h,col,hit=false){
    pieces.push([x,z,y,w,d,h,col])
    if(!hit)return
    contact(x,z,y,w,d,h)
    const low=y-h/2,top=y+h/2
    if(top>upper+.01&&low<upper+2.3){
      walls.push({x,z,w,d})
      trace(plans[1],x,z,w,d,h>2?'partition':'furniture')
      if(low>2.35)fixed.push([x,low,z,w,h,d])
    }
    if(low>2.35||top<=.01)return
    contacts.push({x,z,w,d})
    for(const r of rooms){
      const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
      const u=Math.max(r.z,z-d/2),v=Math.min(r.z+r.d,z+d/2)
      if(b<=a||v<=u)continue
      fixed.push([(a+b)/2,y-h/2,(u+v)/2,b-a,h,v-u])
      footprints.push({kind:h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  // Only the two historical levels have visitor circulation. Keep
  // the high visual decks as shell backing, without additional stops.
  const ring=host.rim[0].map(([x,z])=>local(x,z))
  const positions=[],colors=[]
  function face(points,tint){
    const col=new T.Color(tint)
    for(let i=2;i<points.length;i++)for(const p of [points[0],points[i-1],points[i]]){
      positions.push(...p)
      colors.push(col.r,col.g,col.b)
    }
  }
  function deck(outline,lo,hi,landing=false){
    const lower=outline.map(([x,z])=>[x,lo,z]),upper=outline.map(([x,z])=>[x,hi,z])
    face(upper,stone)
    face([...lower].reverse(),ivory)
    if(landing)for(const i of [0,3,4]){
      const j=(i+1)%outline.length
      face([lower[i],lower[j],upper[j],upper[i]],stone)
    }
  }
  deck(ring,-.38,0)
  // Partition the slab at the actual stairwell and car. No hidden floor
  // collider or ceiling across either void. Clip in host coordinates.
  function clip(poly,k,t,sgn){
    const result=[]
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],u=(a[k]-t)*sgn,v=(b[k]-t)*sgn
      if(u>=0)result.push(a)
      if((u<0)!==(v<0))result.push(a.map((n,j)=>n+(b[j]-n)*u/(u-v)))
    })
    return result
  }
  const slots=[[lx-1.5,lx+1.5,lz-2.55,lz],[toe,back,axis-3.8,axis+3.8]]
  const spans=[-13,lx-1.5,lx+1.5,toe,back,13]
  for(let i=1;i<spans.length;i++){
    const a=spans[i-1],b=spans[i],gap=slots.find(q=>q[0]===a)
    const strip=clip(clip(ring,0,a,1),0,b,-1)
    for(const [u,v] of gap?[[-65,gap[2]],[gap[3],1]]:[[-65,1]]){
      const cut=clip(clip(strip,1,u,1),1,v,-1)
      if(cut.length>=3)deck(cut,H,upper)
      const left=Math.max(-10.78,a),right=Math.min(b,toe)
      const front=Math.max(axis-4,u),rear=Math.min(axis+4,v)
      if(right>left&&rear>front)contact((right+left)/2,(front+rear)/2,H+.11,right-left,rear-front,.22)
    }
  }
  for(const bottom of [8.58,12.75])deck(ring,bottom,bottom+.22)
  const north=ring[3][1]-ring[3][0]*(ring[4][1]-ring[3][1])/(ring[4][0]-ring[3][0])
  for(const [bottom,top,end] of [[0,H,axis-4.1],[upper,8.58,axis-4.1],[8.8,12.75,0]])
    put(0,(north+end)/2,(bottom+top)/2,.22,end-north,top-bottom,ivory)
  contact(-.73,axis,8.69,20.12,8,.22)
  for(const r of rooms){
    if(r.kind==='stairs')continue
    const x=r.x+r.w/2,z=r.z+r.d/2
    contact(x,z,-.19,r.w,r.d,.38)
    if(r.z>=axis+4)contact(x,z,H+.11,r.w,r.d,.22)
    for(let j=1;j<r.d/.86;j++)put(x,r.z+j*.86,.002,r.w,.011,.004,vein)
    for(let j=1;j<r.w/.86;j++)put(r.x+j*.86,z,.002,.011,r.d,.004,vein)
  }
  const sides=[-1,1]
  function partition(x,z,w,d){
    put(x,z,H/2,w,d,H,ivory,true)
    const sw=w<d?.06:0,sd=w<d?0:.06
    put(x,z,.69,w+sw,d+sd,1.38,stone)
    for(const y of [.09,1.31,H-.22])put(x,z,y,w+2*sw,d+2*sd,.14,y===.09?bronze:vein)
    const count=Math.floor(Math.max(w,d)/1.16)
    for(let j=1;j<count;j++){
      const k=j/count-.5
      put(x+(sw?0:w*k),z+(sd?0:d*k),.68,sw?w+.08:.017,sd?d+.08:.017,1.12,vein)
    }
  }
  // Sheet 18. The cross passage opens to the south side of 102.
  const wallX=(x,a,b)=>partition(x,axis+(a+b)/2,.18,b-a)
  const wallZ=(d,a,b)=>partition((a+b)/2,axis+d,b-a,.18)
  wallX(-1.96,4,6.69);wallX(-1.96,8.15,-axis-.55)
  wallX(1.96,4,8.82);wallX(1.96,11.18,-axis-.55)
  wallX(-5.78,4,8.82);wallZ(8.82,-5.78,-1.96)
  wallX(3.5,4,8.82);wallZ(8.82,1.96,5.49);wallZ(8.82,6.95,10.75)
  wallX(8.2,8.82,11.18);wallZ(11.18,1.96,8.2)
  for(const k of sides)partition(west+.144,axis+k*(4+2.46)/2,.14,4-2.46)
  wallZ(4,west,-1.96);wallZ(4,1.96,10.75)
  wallZ(-4,west,9.32)
  // Historic east windows in 102 and west windows in 216. Do not
  // laminate or duplicate the standing campus window kit. Extend the
  // returns to that kit, recording the windowed sides on their plans.
  wallZ(4,10.75,11.3);wallZ(8.82,10.75,11.3)
  put(10.82,axis+6.41,.38,.19,4.62,.76,stone,true)
  put(-10.83,axis,upper+.38,.19,7.82,.76,stone,true)
  for(const [x,d,w,y] of [[10.82,6.41,4.61,0],[-10.83,0,7.82,upper]]){
    put(x,axis+d,y+.797,.36,w,.074,ivory)
    put(x,axis+d,y+3.87,.25,w,.48,stone)
    for(const k of sides)put(x,axis+d+k*(w/2-.09),y+2.2,.36,.18,2.91,ivory)
  }
  plans[0].glazingLines.push([10.75,axis+4.55,10.75,axis+8.18])
  plans[1].glazingLines.push([-10.78,axis-3.15,-10.78,axis+3.15])
  const highWall=(x,d,w,t)=>{
    put(x,axis+d,upper+2.06,w,t,4.12,ivory,true)
    for(const [h,depth,color] of [[.66,1.32,stone],[1.29,.11,vein],[3.91,.16,stone]])
      put(x,axis+d,upper+h,w+(w<t?.07:0),t+(t<w?.07:0),depth,color)
  }
  for(const k of sides)highWall(-1.06,k*4,20.74,.18)
  highWall(-5.65,-1.415,.18,5.17);highWall(-5.65,3.315,.18,1.37)
  highWall(back,0,.18,8);wallX(back,-4,4)
  // The west lift occupies the same footprint on both historic sheets.
  const lift=installLifts({root,T,base:offset.y+Y,plans,zone(){},
    liftBanks:[{id:liftID,name,xs:[lx],z:lz,dir:1,levels:['1','2']}],
    box:(x,y,z,w,h,d,col)=>put(x,z,y,w,d,h,col),
    wall:(x,y,z,w,h,d,col)=>put(x,z,y+h/2,w,d,h,col,true)})
  lift.bind((x,z)=>contact(x,z,4,1.56,.085,8.4))
  const cabin=contact(lx,lz-1.275,-.085,2.78,2.55,.17)
  const cap=contact(lx,lz-1.275,2.65,2.78,2.5,.13)
  const stairAt=(x,d)=>{
    if(x<toe||x>back||Math.abs(d)>3.8)return
    if(x>=turn)return upper/2
    if(Math.abs(d)<1.45)return
    const j=Math.min(12,Math.floor((x-toe)/going))
    return (d>0?j+1:26-j)*riser
  }
  // Twelve clear edges plus landing edge per flight. 13 rises each.
  for(const k of sides){
    for(let j=0;j<13;j++){
      const x=toe+(j+.5)*going,d=k*2.625,h=(k>0?j+1:26-j)*riser
      put(x,axis+d,h-.115,going,2.35,.23,stone)
      put(x-k*.166,axis+d,h+.001,.046,2.31,.003,vein)
      contact(x,axis+d,h-.115,going,2.35,.23,{stair:true})
      for(const a of [1.50,3.74]){
        put(x,axis+k*a,h+.49,.05,.054,.98,bronze)
        put(x,axis+k*a,h+1,going,.091,.08,oak)
        contact(x,axis+k*a,h+.52,going,.09,1.03)
      }
    }
    for(const f of plans)trace(f,(toe+turn)/2,axis+k*1.46,turn-toe,.12)
  }
  put((back+turn)/2,axis,upper/2-.135,back-turn,7.6,.27,stone)
  contact((back+turn)/2,axis,upper/2-.135,back-turn,7.6,.27,{stair:true})
  // Close the centre of the well, lower underside and upper drop edge.
  put((toe+turn)/2,axis,4.29,turn-toe,2.90,8.58,ivory,true)
  put(toe,axis-2.625,1.94,.13,2.35,3.88,stone,true)
  put(toe,axis+2.625,upper+.51,.115,2.35,1.02,oak,true)
  // Position the counter against the north wall clear of the west lift.
  put(-.22,axis-3.19,.54,2.56,.95,1.08,oak,true)
  put(-.22,axis-3.19,1.12,2.69,1.05,.09,ivory,true)
  for(let k=-2;k<=2;k++)put(-.22+k*.48,axis-2.694,.56,.38,.05,.71,bronze)
  put(.31,axis-3.16,1.3,.1,.12,.3,bronze)
  put(.31,axis-3.16,1.55,.54,.084,.32,bronze)
  function seat(x,d,y,w,k){
    const z=axis+d
    put(x,z,y+.235,w,.59,.47,oak,true)
    put(x,z,y+.49,w,.60,.06,0x723f32)
    put(x,z+k*.28,y+.77,w,.09,.78,oak,true)
    const [a,b]=world(x,z)
    const f=plans[y?1:0]
    f.furniture.push([x,z,w,.6])
    addBench(city,new T.Matrix4().makeRotationY(angle+(k>0?Math.PI:0))
      .scale(new T.Vector3(w/2.78,1,1)).setPosition(a,Y+y,b),offset,
      {get inside(){
        const pl=G.player,p=pl?.pos
        if(!p||Math.abs(p.y-offset.y-Y-y)>.65)return false
        const [u,v]=local(p.x-offset.x,p.z-offset.z),away=(z-v)*k
        return Math.abs(u-x)<w/2&&((pl.seat?.bench&&Math.abs(away)<.10)||away>.697&&away<1.24)
      }})
  }
  seat(-5.75,3.37,0,2.78,1);seat(-7.91,-3.37,0,2.78,-1)
  seat(-4.09,4.62,0,1.68,-1);seat(6.53,4.62,0,2.42,-1)
  seat(-8.35,-3.25,upper,2.16,-1);seat(-8.35,3.25,upper,2.16,1)
  // Inferred visitor furnishings. Keep access to the seated side from
  // either end of the table. All books, pages and bindings are geometry.
  for(const [x,d,y,w,t] of [[-4.47,6.51,0,1.51,.81],[6.53,6.70,0,3.13,1.04],[-8.64,0,upper,2.19,1.21]]){
    const z=axis+d
    put(x,z,y+.763,w,t,.09,oak)
    put(x,z,y+.70,w-.08,t-.10,.06,brass)
    for(const k of sides)for(const j of sides)put(x+k*(w/2-.11),z+j*(t/2-.11),y+.34,.10,.10,.68,bronze)
    contact(x,z,y+.403,w,t,.806)
    fixed.push([x,y,z,w,.806,t])
    const f=plans[y?1:0]
    f.furniture.push([x,z,w,t]);trace(f,x,z,w,t,'furniture')
    ;(y?walls:contacts).push({x,z,w,d:t})
    for(const k of sides)put(x+k*.114,z,y+.819,.215,.29,.018,ivory)
    put(x+w*.32,z,y+.85,.25,.34,.083,0x384f43)
    put(x+w*.32,z,y+.854,.237,.342,.054,ivory)
    lamps.push([x,z,y])
  }
  for(const [x,d,y] of [[-5.46,7.22,0],[3.87,6.2,0],[-6.04,-1.68,upper]]){
    const z=axis+d
    put(x,z,y+1.06,.38,2.05,2.12,oak,true)
    for(let n=0;n<5;n++)for(let j=-7;j<=7;j++){
      const h=.19+.126*Math.abs(Math.cos(n*8+j))
      put(x+(x<-5.6?-1:1)*.19,z+j*.12,y+.16+n*.38+h/2,.19,.093,h,[0x795646,0x465d51,0x744032,0x443d37][(n+j+8)%4])
    }
  }
  for(const z of [-4,-10,-16,-20,-27]){
    for(const k of sides){
      if(z===-27||z===-20&&k===1)continue
      put(k*1.79,z,H/2,.22,.4,H,stone,true)
      put(k*1.75,z,3.46,.32,.51,.18,ivory)
      put(k*1.83,z+1.8,2.32,.104,1.39,1.61,oak)
      put(k*1.77,z+1.8,2.32,.045,1.17,1.4,ivory)
      for(let n=-3;n<=3;n++)put(k*1.74,z+1.8+n*.139,2.22,.031,.12,.69+.42*Math.sin(n+z),n%2?oak:0x546861)
    }
    put(0,z,3.93,3.89,.4,.61,ivory)
    lamps.push([0,z])
  }
  lamps.push([-7.6,axis],[-2.1,axis],[-1,axis+1,upper],[8.23,axis,upper])
  plans[0].components=[];plans[1].components=[]
  for(const [i,[x,z,y=0]] of lamps.entries()){
    const lamp=y+(y?3.22:3.31)
    put(x,z,lamp+.47,.04,.04,.96,bronze)
    put(x,z,lamp,.53,.53,.13,brass)
    put(x,z,lamp-.19,.41,.41,.3,0xffe8ad)
    put(x,z,lamp-.37,.49,.49,.08,bronze)
    const light={kind:'lamp',position:[x,lamp-.42,z],floorId:y?'2':'1',color:'#ffdfae',control:'always',groupId:id}
    plans[y?1:0].components.push({id:id+'-pendant-'+i,glass:false,lightSource:true,light})
    if([0,1,2,4,6,9,11].includes(i)){
      const point=new T.PointLight(0xffdfae,24,9,2)
      point.position.set(...light.position);root.add(point)
    }
  }
  const geo=new T.BoxGeometry(),trim=new T.MeshLambertMaterial({color:oak})
  const glass=new T.MeshPhongMaterial({color:0xb4c9d8,transparent:true,opacity:.24,depthWrite:false})
  // A single sliding oak panel over each room threshold. The centre
  // window faces the corridor. Do not draw an opaque wall behind it.
  for(const [n,x,d,y,across,sign] of [
    ['119',-1.79,7.42,0,false,-1],['102',6.22,8.65,0,true,1],['216',-5.48,1.9,upper,false,-1]]){
    const z=axis+d,f=plans[y?1:0],width=1.46
    const wall=across?z+.17:x-.17
    f.doors.push([across?x:wall,across?wall:z,across?width:0,across?0:width])
    const lintel=y?4.12:H
    put(across?x:wall,across?wall:z,y+(2.59+lintel)/2,across?width:.18,across?.18:width,lintel-2.59,stone,true)
    for(const k of sides)put(across?x+k*.724:wall,across?wall:z+k*.724,y+1.3,across?.06:.23,across?.23:.06,2.6,oak,true)
    const node=new T.Group()
    node.rotation.y=across?0:Math.PI/2
    root.add(node)
    const part=(a,h,w,t,m=trim)=>{
      const q=new T.Mesh(geo,m)
      q.scale.set(w,t,m===glass?.023:.072);q.position.set(a,h,0)
      if(m===glass)q.userData.glass=true
      node.add(q)
    }
    part(0,.485,width,.97);part(0,2.45,width,.24)
    for(const k of sides)part(k*.637,1.65,.186,1.36)
    part(0,1.65,1.09,1.36,glass);part(0,1.84,1.1,.05)
    const w=across?width:.072,t=across?.072:width
    node.position.set(x,y,z)
    const q={n,x,z,y,across,sign,f:0,node,w,d:t,hit:contact(x,z,y+1.295,w,t,2.59,{sweepRadius:2.44}),
      row:[x,y,z,w,2.59,t],line:[x,z,x,z]}
    f.glazingLines.push(q.line)
    inner.push(q)
  }
  for(const p of portals){
    const {u,v,yaw}=p,side=!!yaw
    const band=(a,out,y,w,t,h,col,hit)=>side?put(u-out,v+a,y,t,w,h,col,hit):put(u+a,v+out,y,w,t,h,col,hit)
    for(const k of sides){
      band(k*1.37,.24,1.39,.46,.53,2.78,ivory,true)
      band(k*1.41,.3,.2,.57,.64,.4,stone,true)
      band(k*1.37,.3,2.63,.49,.65,.22,stone)
      // Recessed leaves sweep 1.19 m. The back, head and end of the
      // pocket close the return without a jamb across the clear opening.
      const end=2.46,mid=k*(half+end)/2
      band(mid,-.11,H/2,end-half,.2,H,ivory,true)
      band(mid,-.49,H/2,end-half,.12,H,stone,true)
      band(mid,-.36,(H+2.78)/2,end-half,.14,H-2.78,ivory)
      band(k*2.41,-.36,1.39,.1,.14,2.78,oak)
      band(mid,-.25,H/2,end-half,.08,H,oak)
      const node=new T.Group()
      node.rotation.y=yaw
      root.add(node)
      function pane(x,y,w,h,m){
        const panel=new T.Mesh(geo,m)
        panel.position.set(x,y,0);panel.scale.set(w,h,m===glass?.022:.084)
        if(m===glass){panel.onBeforeRender=update;panel.userData.glass=true}
        node.add(panel)
      }
      pane(0,1.69,1.06,1.86,glass)
      pane(0,.385,half,.77,trim)
      pane(0,2.68,half,.2,trim)
      for(const j of sides)pane(j*.524,1.675,.072,1.81,trim)
      pane(0,1.96,.976,.062,trim)
      const w=side?.084:half,d=side?half:.084
      const leaf={p,k,node,w,d}
      place(leaf,0)
      leaf.hit=contact(leaf.x,leaf.z,1.39,w,d,2.78,{sweepRadius:2.8})
      leaf.row=[leaf.x,0,leaf.z,w,2.78,d]
      leaves.push(leaf)
    }
    band(0,-.13,3.51,2*half,.84,1.46,stone,true)
    band(0,.3,3.07,3.45,.56,.49,ivory)
    band(0,.31,3.38,3.86,.82,.14,stone)
  }
  put(1.41,.53,1.24,.21,.096,.37,bronze)
  put(1.41,.59,1.17,.08,.032,.073,brass)
  const obstacles=fixed.concat([...leaves,...inner].map(p=>p.row))
  const driver=()=>{
    const sec=G.time?.playSec
    if(sec!=null&&sec===stamp)return
    stamp=sec
    const p=G.player?.pos
    if(!p)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z),feet=p.y-offset.y-Y
    const close=Math.abs(x-lx)<3&&Math.abs(z-lz)<4&&feet>-.5&&feet<upper+1.5
    if(close||active>0){
      lift.tick(x,z,feet,close)
      active=close?12:active-Math.max(.001,G.time.dt||0)
      const h=offset.y+Y+lift.surface(lx,lz-1.21)
      cabin.lo=h-.17;cabin.top=h;cap.lo=h+2.585;cap.top=h+2.715
    }
    update()
  }
  let active=0,stamp=-1

  function place(q,f){
    const d=q.k*(half/2+1.19*f)
    q.x=q.p.u+(q.p.yaw?.34:d)
    q.z=q.p.v+(q.p.yaw?d:-.34)
    q.node.position.set(q.x,0,q.z)
  }
  let last=0
  function update(){
    const p=G.player?.pos,now=performance.now()
    if(!p||now-last<4)return
    const step=Math.min(.1,(now-last)/1000)*3.1
    last=now
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const feet=p.y-offset.y-Y
    for(const q of inner){
      const a=q.across?x-q.x:z-q.z,b=q.across?z-q.z:x-q.x
      const here=Math.abs(feet-q.y)<2.2
      const open=here&&Math.abs(a)<1.47&&Math.abs(b)<2.45
      const t=q.f+Math.max(-step,Math.min(step,Number(open)-q.f))
      if(t===q.f)continue
      const shift=1.52*q.sign*t,prior=1.52*q.sign*q.f
      const gap=u=>Math.hypot(Math.max(0,Math.abs(b)-.036),Math.max(0,Math.abs(a-u)-.73))
      if(here&&gap(shift)<(G.player.shape?.r||.4)+.008&&gap(shift)<=gap(prior))continue
      q.f=t
      const u=q.row[0]=q.x+(q.across?shift:0),v=q.row[2]=q.z+(q.across?0:shift)
      q.line[0]=u-(q.across?.54:0);q.line[2]=u+(q.across?.54:0)
      q.line[1]=v-(q.across?0:.54);q.line[3]=v+(q.across?0:.54)
      q.node.position.set(u,q.y,v)
      const [a1,b1]=world(u,v)
      q.hit.x=a1+offset.x;q.hit.z=b1+offset.z
    }
    for(const gate of portals){
      const a=x-gate.u,b=z-gate.v
      const near=Math.abs(gate.yaw?b:a)<2&&Math.abs(gate.yaw?a:b)<3.25&&Math.abs(p.y-offset.y-Y)<2.35
      const next=gate.f+Math.max(-step,Math.min(step,Number(near)-gate.f))
      if(next===gate.f)continue
      gate.f=next
      for(const q of leaves)if(q.p===gate){
        place(q,next)
        q.row[0]=q.x;q.row[2]=q.z
        const [a,b]=world(q.x,q.z)
        q.hit.x=a+offset.x;q.hit.z=b+offset.z
      }
    }
  }
  // West landing and six stone risers finish beside the surveyed path.
  const run=1.65+6*.37,low=ground(...world(west-run,axis))+.08
  const rise=(Y-low)/6
  // Fit the landing to both wall segments at their shared vertex.
  const edge=(i,d)=>[west+d*(ring[i][0]-west)/(ring[i][1]-axis),axis+d]
  deck([[west-1.65,axis-1.79],edge(3,-1.79),[west,axis],edge(1,1.79),
    [west-1.65,axis+1.79]],-1.32,0,true)
  const structure=new T.BufferGeometry()
  structure.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  structure.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  structure.computeVertexNormals()
  const decks=new T.Mesh(structure,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  decks.receiveShadow=true
  root.add(decks)
  for(let n=0;n<6;n++){
    const x=west-1.65-(n+.5)*.37,h=-(n+1)*rise
    put(x,axis,h-.33,.37,3.58,.66,n%2?stone:ivory)
    put(x+.158,axis,h+.002,.037,3.52,.004,vein)
  }
  for(const k of sides){
    put(west-run/2,axis+k*1.84,-.39,run,.26,1.48,stone,true)
    put(west-run/2,axis+k*1.84,.39,run,.33,.095,ivory)
  }
  const runSouth=10.4,pad=1.44,foot=ground(...world(0,runSouth))+.08
  const grade=z=>Y+(foot-Y)*Math.max(0,z-pad)/(runSouth-pad)
  put(0,pad/2,-.41,3.4,pad,.82,stone)
  const ramp=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone}))
  const pitch=Math.atan2(Y-foot,runSouth-pad)
  ramp.rotation.x=pitch
  ramp.scale.set(3.4,.26,Math.hypot(runSouth-pad,Y-foot))
  ramp.position.set(0,(foot-Y)/2-.13*Math.cos(pitch),(runSouth+pad)/2-.13*Math.sin(pitch))
  root.add(ramp)
  for(const k of sides)for(let n=0;n<10;n++){
    const z=n+.5
    put(k*1.68,z,grade(z)-Y-.24,.15,1,.69,vein,true)
  }
  const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),pieces.length)
  pieces.forEach(([x,z,y,w,d,h,col],i)=>{
    batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
    batch.setColorAt(i,new T.Color(col))
  })
  root.add(batch)
  city.add(root)
  batch.onBeforeRender=driver
  const covers=G.sys.rainCovers??=new Map()
  covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.38,top:H+.22})))
  root.addEventListener('removed',function release(){
    root.removeEventListener('removed',release)
    covers.delete(root)
    lift.dispose()
    for(const child of root.children){
      if(child.isPointLight)child.dispose?.()
      if(child.isInstancedMesh&&child!==batch){
        child.dispose();child.geometry.dispose();child.material.dispose()
      }
    }
    structure.dispose();decks.material.dispose()
    batch.dispose();batch.material.dispose();ramp.material.dispose()
    geo.dispose();trim.dispose();glass.dispose()
  })
  const near=(x,z)=>x>=-246&&x<=-201&&z>=1&&z<=63
  const up=()=>G.player?.pos?.y-offset.y-Y>upper/2
  const tread=(x,z)=>x>=toe&&x<=back&&Math.abs(z-axis)<=3.8
  const outside=(x,z)=>{
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return !hit
  }
  return {
    doors:portals.map(p=>p.door),holes:portals.map(p=>p.hole),
    split(n,x,z,u,v,wall){
      if(n>2)return false
      const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
      const a=n===0?len/2-half:n===1?len-half:0
      const b=n===0?len/2+half:n===1?len:half
      if(a>0)wall(x,z,x+a*dx,z+a*dz)
      if(b<len)wall(x+b*dx,z+b*dz,u,v)
      return true
    },
    blocked(a,b){
      const [x,z]=local(a,b)
      if(outside(x,z))return false
      if(!locate(x,z,up())&&!(Math.abs(z-axis)<half&&Math.abs(x-west)<.3)&&!(Math.abs(x)<half&&Math.abs(z)<.3))return true
      update()
      const hit=p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2
      return (up()?walls:contacts).some(hit)||(!up()&&leaves.some(hit))||
        inner.some(q=>up()===!!q.y&&Math.abs(x-q.row[0])<q.w/2&&Math.abs(z-q.row[2])<q.d/2)
    },
    walk(a,b){
      if(!near(a,b))return
      const [x,z]=local(a,b)
      update()
      driver()
      if(shaft(x,z)){
        const y=lift.surface(x,z,undefined,G.player.pos.y-offset.y-Y)
        if(y!=null)return Y+y
        return
      }
      if(tread(x,z)){
        const h=stairAt(x,z-axis)
        if(h!=null)return Y+h
      }
      if(up()&&locate(x,z,true))return Y+upper
      if(locate(x,z))return Y
      if(Math.abs(x)<=1.7&&z>=0&&z<=runSouth)return grade(z)
      const out=west-x
      if(Math.abs(z-axis)<=1.79&&out>=0&&out<=run)
        return Y-rise*Math.min(6,Math.max(0,1+Math.floor((out-1.65)/.37)))
    },
    mapAt(a,b,h){
      if(!near(a,b)||h<Y-.65||h>Y+upper+2.1)return
      const [x,z]=local(a,b),feet=h-Y
      const riding=lift.ridingFrom(x,z),car=shaft(x,z)
      const f=riding??plans[feet>upper/2?1:0]
      const stair=tread(x,z)?stairAt(x,z-axis):undefined
      const r=locate(x,z,f===plans[1])
      if(!r||!car&&Math.abs(feet-(stair??f.y))>1.52)return
      return {plans,building:id,name,id:f.id,room:car?'Lift':r.name,x,z,planAngle:-angle,outline:true,obstacles,
        liftStops:lift.stops,reviewObstacles:()=>fixed.concat(leaves.map(q=>q.p.yaw?
          [west+.34,0,axis+q.k*1.75,.084,2.78,half]:[q.k*1.75,0,-.34,half,2.78,.084]),
          inner.map(q=>[q.x+(q.across?q.sign*1.52:0),q.y,q.z+(q.across?0:q.sign*1.52),q.w,2.59,q.d]))}
    }
  }
}
