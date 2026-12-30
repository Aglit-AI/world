// Green Library, 557 Escondido Mall. Both shells share the Bing datum.
// OpenFreeMap 14/2632/6352 2026-12-27. West portal and Hohbach entry
// registered to the common seam. Room spans and rises are inferred.
// https://maps.stanford.edu/ada/pdf/ADAMAP03-200.pdf (2015, p.1)
// https://maps.stanford.edu/ada/pdf/ADAMAP03-210.pdf (2015, p.1)
// https://library.stanford.edu/libraries/cecil-h-green-library
// https://library.stanford.edu/visiting-david-rumsey-map-center
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {buildCirculation} from '../../../../maps/submaps/buildCirculation.js'

const id='q4405931',name='Cecil H. Green Library'
const angle=.262,c=Math.cos(angle),s=Math.sin(angle)
const stone='#ccaa7d',cream='#efdaba',ivory='#ebe5d8',oak='#93603c',bronze='#4e4038',terra='#af573d'
const west=[[-9,-30],[-9,-13.5],[-.4,-13.5],[-.4,12.7],[-9,12.7],[-9,28.6],[-72,28.6],[-72,36.7],[-79.3,36.7],[-79.3,16],[-82.5,16],[-82.5,-16],[-79.3,-16],[-79.3,-30]]
const east=[[-.4,-13.5],[-3.3,-13.5],[-3.3,-21],[11.8,-21],[11.8,-27],[29.4,-27],[29.4,-19],[44.6,-19],[44.6,-11],[60,-11],[60,1],[63.4,1],[63.4,38],[60,38],[60,47.2],[46.4,47.2],[46.4,55.1],[27.8,55.1],[27.8,40],[12.4,40],[12.4,23.2],[-3,23.2],[-3,12.7],[-.4,12.7]]
const levels=[
 ['B',-4.2,['Government Documents','West Stacks W1','Conservation','Processing','Staff workroom','Mechanical'],['Media & Microtext','Lower Green East Stacks','South Stacks']],
 ['1',0,['Johnson Social Sciences Reading Room','Social Sciences Resource Center','West Stacks W2–W3','SSRC Seminar Room','Government Documents','Access Services'],['Current Periodicals','Hohbach Hall','Interlibrary Services']],
 ['2',6,['Lane Reading Room','Barchas Room','West Stacks W4–W5','Peterson Gallery','Special Collections','Archives Reading Room'],['Human Resources','Green East Stacks','Library offices']],
 ['3',12,['301 History Seminar Room','Seminar library','West Stacks W6','Research offices','Cataloging','Staff lounge'],['Raubitschek Room','Green East Stacks','Staff workroom']],
 ['4',16.2,['David Rumsey Map Center','Map reading room','Map collections','Digitization','Map storage','Seminar room']],
 ['5',20.4,['Bender Room','Study lounge','West Stacks W7','Research offices','Collections','Building services']]
]
const banks=[{id:'green-bing',name:'Bing Wing',xs:[-60],z:9,dir:-1,levels:['1','B','2','3','4','5']},
 {id:'green-east',name:'Green East',xs:[24],z:5,dir:1,levels:['1','B','2','3']}]
const portals=[[-82.5,0,Math.PI/2,'Bing Wing · Lasuen Mall'],[5,23.2,0,'Green East · Hohbach Hall']]
function contains(r,x,z){
 let inside=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i],[u,v]=r[j]
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
 }
 return inside
}
export function apply(data,frame,key,i,j){
 if(i!==2632||j!==6352)return
 const [X,Z]=frame.position(37.4268182,-122.16714)
 const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
 const local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
 const rings=[west,east],found=[]
 for(const cell of data.cells.values())for(const b of cell.houses){
  if(b.rim?.length!==1||preserved(b)||b.model||b.part||b.campusArt||b.lift)continue
  const a=rings.findIndex(r=>r.length===b.rim[0].length&&r.every(([x,z])=>{
   const [u,v]=world(x,z)
   return b.rim[0].some(([p,q])=>Math.hypot(p-u,q-v)<1.65)
  }))
  if(a<0)continue
  if(found[a])return
  found[a]={cell,b}
 }
 if(!found[0]||!found[1])return
 const [left,right]=found
 if(left.cell!==right.cell){
  right.cell.houses.splice(right.cell.houses.indexOf(right.b),1)
  left.cell.houses.push(right.b)
 }
 const [ax,az]=world(-82.5,0),anchor={x:ax,z:az}
 const doors=portals.map(([a,d,r],k)=>{
  const [x,z]=world(a,d)
  return {id:id+'-'+(k?'east':'west'),x,z,normal:-angle-r,length:3.2,primary:true,thresholdDepth:3}
 })
 const plans=levels.map(([key,y],n)=>({id:key,y,building:id,floorLabel:key==='B'?'Lower level':'Floor '+key,
  revision:1,estimated:true,rooms:[],doors:[],features:[],footprints:[],furniture:[],windows:[],
  source:'https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-200'+(n<4?' · https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-210':'')}))
 const hall=(f,title,x,z,w,d,kind='room')=>f.rooms.push({name:title,x,z,w,d,kind})
 const partitions=[],fixtures=[]
 function partition(f,x,z,w,d){
  partitions.push([f,x,z,w,d])
  f.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
 }
 function furnish(f,x,z,w,d,kind){
  f.furniture.push([x,z,w,d])
  fixtures.push([f,x,z,w,d,kind])
 }
 // Each bay has one clear opening to the common walk. Rows stop short
 // of both wall returns so either aisle reaches the entrance again.
 function bay(f,title,x,X,z,Z,front){
  hall(f,title,x,z,X-x,Z-z)
  const m=(x+X)/2,w=(X-x-3)/2
  if(!partitions.some(([floor,a,b])=>f===floor&&x===a&&b===(z+Z)/2))partition(f,x,(z+Z)/2,.16,Z-z)
  partition(f,X,(z+Z)/2,.16,Z-z)
  partition(f,x+w/2,front,w,.16)
  partition(f,X-w/2,front,w,.16)
  f.doors.push([m,front,3,0])
  const stack=/Stacks|Documents|storage|Collections|Processing/.test(title)
  for(const sign of [-1,1]){
   const u=m+sign*(X-x)*.245
   if(stack){
    for(let k=-1;k<=1;k++)furnish(f,u+k*2.25,(z+Z)/2,.65,Z-z-5,'shelf')
   }else{
    for(const t of [.28,.7])furnish(f,u,z+(Z-z)*t,Math.min(4.5,(X-x)/4),1.4,/Map/.test(title)?'map':'table')
   }
  }
 }
 for(const [n,f] of plans.entries()){
  const [,y,W,E]=levels[n]
  for(let k=0;k<3;k++){
   const l=[-78.8,-51,-30][k],r=[-51,-30,-9.4][k]
   bay(f,W[k],l,r,-29.6,-8,-8)
   bay(f,W[k+3],l,r,14,28.2,14)
  }
  hall(f,n===1?'Munger Rotunda':'Bing Wing',-82.5,-8,73.5,22,'hall')
  if(E){
   bay(f,E[0],-2.8,19,-18.7,-7,-7)
   bay(f,E[1],19,44,-18.7,-7,-7)
   bay(f,E[2],13,35,21,39.5,21)
   bay(f,n===1?'Meeting rooms':'East collections',35,59.5,21,46.8,21)
   hall(f,n===1?'Circulation':'East Wing',-.4,-7,60,28,'hall')
   hall(f,'Restrooms',9,8,8,7,'restroom')
   partition(f,9,11.5,.15,7)
   partition(f,17,11.5,.15,7)
   partition(f,13,15,8,.15)
   for(const a of [10.5,15.5])partition(f,a,8,3,.15)
   f.doors.push([13,8,2,0])
   f.features.push({kind:'restroom',name:'Restrooms',x:13,z:12,to:[]})
   if(n===1)furnish(f,11,3,7,1.15,'desk')
   if(n<3){
    hall(f,'Connecting gallery',-9,-7,8.6,14,'hall')
    f.doors.push([-.4,0,0,6])
   }
  }
  for(const b of banks)if(b.levels.includes(f.id)){
   f.features.push({kind:'lift',name:b.name+' elevator',id:b.id,x:b.xs[0],z:b.z,liftDir:b.dir,
    shaftClear:true,to:b.levels.filter(k=>k!==f.id)})
   f.doors.push([b.xs[0],b.z,1.56,0])
  }
  for(const [k,[a,d]] of [[-68,0],[32,12]].entries()){
   const last=k?3:5
   if(n>last)continue
   const to=[],flights=[]
   if(n)to.push(plans[n-1].id)
   if(n<last){
    const next=plans[n+1],h=next.y-y
    to.push(next.id)
    flights.push({to:next.id,runs:[[a,d,a+12,d,k?3:5,h,Math.ceil(h/.163)]]})
   }
   f.features.push({id:id+'-stairs-'+k,kind:'stairs',name:k?'East stairs':'Grand staircase',x:a,z:d,to,flights})
  }
 }
 portals.forEach(([x,z,r,title],k)=>{
  plans[1].features.push({id:doors[k].id,x,z,name:title,kind:'exit',publicEntry:true,outdoors:true,to:[]})
  plans[1].doors.push([x,z,k?3.2:0,k?0:3.2])
 })
 let live
 const bounds={minX:X-105,maxX:X+105,minZ:Z-90,maxZ:Z+90}
 for(const [k,{b}] of found.entries()){
  const door=doors[k]
  Object.assign(b,handmade,{name,anchor,kind:'library',shape:'flat',height:k?16:24.6,levels:k?3:5,
   colour:k?ivory:stone,tile:terra,pitched:false,unknown:false,
   campusArt:{id,door,entryId:door.id,approach:10,fixtures:true,splitContact:()=>true,
    blockedAt:()=>false,drawElevation:()=>true,wall(){},floorMapBounds:bounds,
    interior(shell,kit){
     shell.doors.push({...door,y:shell.base+.3})
     if(!k&&kit.store&&kit.offset)mount(shell,kit)
    },
    tickEntry:k?undefined:(x,z)=>live?.tick(...local(x,z)),
    walkAt:k?undefined:(x,z)=>live?.walk(...local(x,z)),
    mapAt(x,z,y){
     if(!live)return
     const [a,d]=local(x,z)
     return live.map(a,d,y+live.ground(door.x,door.z)-live.datum)
    }
   }})
 }

 function mount(shell,kit){
  const {store,solid,offset,T,parent,ground}=kit
  const datum=shell.base+.3,base=datum+offset.y
  const root=new T.Group()
  root.position.set(X,datum,Z);root.rotation.y=-angle
  parent.add(root)
  function box(x,y,z,w,h,d,t){
   const [a,b]=world(x,z)
   kit.box(a,datum+y,b,w,h,d,-angle,t)
  }
  function hit(x,z,w,d,lo,hi,opts={}){
   const [a,b]=world(x,z)
   return store.add(solid(offset.x+a,offset.z+b,w/2,d/2,-angle,base+lo,base+hi,'smooth',{noGrip:true,...opts}))
  }
  function wall(x,y,z,w,h,d,t=ivory){
   box(x,y+h/2,z,w,h,d,t)
   return hit(x,z,w,d,y,y+h)
  }
  const slab=(x,y,z,w,d)=>wall(x,y-.18,z,w,.18,d,y===0?'#b89a77':'#ae987f')
  // A scan across the rectilinear perimeter cuts the physical openings
  // before any walking slabs are emitted. No hidden deck in a lift well.
  function plate(r,f,k,n){
   const b=banks[k],a=b.xs[0],end=b.z-2.55*b.dir
   const holes=[[a-1.5,a+1.5,Math.min(b.z,end),Math.max(b.z,end)]]
   if(n)holes.push(k?[32,44,10.5,13.5]:[-68,-56,-2.5,2.5])
   const cuts=[...new Set([...r.map(p=>p[1]),...holes.flatMap(h=>h.slice(2))])].sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
    const lo=cuts[i-1],hi=cuts[i],mid=(lo+hi)/2
    const xs=r.filter(([,z],j)=>(z>mid)!==(r[(j+1)%r.length][1]>mid)).map(p=>p[0])
    for(const [l,h,z,Z] of holes)if(mid>z&&mid<Z)xs.push(l,h)
    xs.sort((a,b)=>a-b)
    for(let j=1;j<xs.length;j+=2)slab((xs[j]+xs[j-1])/2,f.y,mid,xs[j]-xs[j-1],hi-lo)
   }
  }
  const glass=[],panels=[]
  function skin(r,k){
   const cap=k?15.7:24.3,color=k?ivory:stone
   for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[u,v]=r[(i+1)%r.length],vertical=x===u
    const lo=Math.min(vertical?z:x,vertical?v:u),hi=Math.max(vertical?z:x,vertical?v:u)
    const strip=(a,b,y,h,t,col,contact=true)=>{
     if(b-a<.001||h<.001)return
     const m=(a+b)/2,w=vertical?t:b-a,d=vertical?b-a:t
     if(contact)wall(vertical?x:m,y,vertical?m:z,w,h,d,col)
     else box(vertical?x:m,y+h/2,vertical?m:z,w,h,d,col)
    }
    if(vertical&&x===-.4){
     if(!k){
      for(const [a,b] of [[lo,-3],[3,hi]])strip(a,b,-4.2,cap+4.2,.32,cream)
      for(const [y,h] of [[-1,.99],[3.5,2.5],[9.5,cap-9.5]])strip(-3,3,y,h,.32,cream)
     }
     continue
    }
    const entry=k?(!vertical&&z===23.2):(vertical&&x===-82.5)
    const m=k?5:0
    strip(lo,hi,-4.2,4.2,.42,color)
    for(const [n,f] of plans.entries()){
     if(!n||f.y>=cap)continue
     const y=f.y,end=Math.min(cap,plans[n+1]?.y??cap),h=end-y
     const pieces=entry&&n===1?[[lo,m-1.6],[m+1.6,hi]]:[[lo,hi]]
     if(entry&&n===1)strip(m-1.6,m+1.6,3.1,h-3.1,.44,color)
     for(const [a,b] of pieces){
      if(b-a<4){strip(a,b,y,h,.38,color);continue}
      const count=Math.max(1,Math.round((b-a)/(entry&&!k?10:4.4))),step=(b-a)/count
      for(let j=0;j<count;j++){
       const l=a+j*step,o=l+step/2,w=step*(k?.83:entry?.64:.53)
       const bottom=y+1,top=end-.75
       strip(l,o-w/2,y,h,.42,color)
       strip(o+w/2,l+step,y,h,.42,color)
       strip(o-w/2,o+w/2,y,1,.42,color)
       strip(o-w/2,o+w/2,top,.75,.42,color)
       const cx=vertical?x:o,cz=vertical?o:z
       glass.push([cx,(bottom+top)/2,cz,vertical?.055:w,top-bottom,vertical?w:.055])
       hit(cx,cz,vertical?.055:w,vertical?w:.055,bottom,top)
       strip(o-.044,o+.044,bottom,top-bottom,.135,bronze,false)
       strip(o-w/2,o+w/2,(bottom+top)/2,.075,.135,bronze,false)
       if(entry&&!k&&n===2){
        for(let p=0;p<12;p++){
         const dy=(top-bottom)*.48*(1-Math.sqrt(1-((p-5.5)/6)**2))
         strip(o-w/2+p*w/12,o-w/2+(p+1)*w/12,top-dy,dy,.43,stone,false)
        }
       }
      }
     }
    }
    strip(lo,hi,cap-.35,.32,.92,terra,false)
   }
  }
  for(const [k,r] of rings.entries()){
   skin(r,k)
   plans.forEach((f,n)=>{if(!k||n<4)plate(r,f,k,n)})
  }
  for(const [f,x,z,w,d] of partitions){
   const h=(plans[plans.indexOf(f)+1]?.y??24.3)-f.y-.18
   wall(x,f.y,z,w,h,d,ivory)
   box(x,f.y+.16,z,w+.025,.32,d+.025,oak)
  }
  for(const [f,x,z,w,d,kind] of fixtures){
   const y=f.y
   if(kind==='shelf'){
    wall(x,y,z,w,2.04,d,'#654737')
    for(let j=0;j<5;j++){
     for(let p=0;p<4;p++)box(x,y+.24+j*.38,z+d*((p+.5)/4-.5),w+.06,.31,d/4-.05,
      ['#81503f','#3f5967','#726442','#4c5542'][(p+j)%4])
    }
   }else{
    hit(x,z,w,d,y,y+.8)
    box(x,y+.75,z,w,.1,d,kind==='desk'?ivory:oak)
    for(const side of [-1,1])box(x+side*(w/2-.18),y+.35,z,.14,.7,d-.16,bronze)
    if(kind==='map')box(x,y+.81,z,w*.75,.02,d*.77,'#e9dbb4')
    if(kind==='desk'){
     for(const a of [-2,0,2])box(x+a,y+1.13,z,.66,.46,.12,'#282a2a')
     for(let j=-16;j<=16;j++)box(x+j*.25,y+5.55,z,.08,.42,4,oak)
    }
   }
  }
  for(let j=0;j<7;j++)for(const side of [-1,1]){
   const a=-69+j*2.4,d=side*3.22
   wall(a,0,d,.42,11.82,.42,cream)
   for(const y of [0,6])for(const h of [.21,5.49])box(a,y+h,d,.74,.42,.74,ivory)
  }
  // Continue the actual floor datum to the sampled ground at each portal.
  // Each tread shares the same interpolation as walkAt.
  portals.forEach(([x,z],k)=>{
   const outside=ground(...world(k?x:x-4,k?z+4:z))-datum
   for(let step=0;step<16;step++){
    const a=(step+.5)/4
    slab(k?x:x-a,outside*a/4,k?z+a:z,k?3.5:.255,k?.255:3.5)
   }
  })
  const circulation=buildCirculation(plans,{slab,wall,covered:(f,r)=>r.kind==='hall'})
  for(const [k,[x,z,w]] of [[-68,0,5],[32,12,3]].entries()){
   for(let j=1;j<(k?4:6);j++)for(const side of [-1,1]){
    const d=z+side*(w/2+.06),y=plans[j].y
    wall(x+6,y,d,12,1,.09,bronze)
   }
  }
  const lifts=installLifts({fittedJambs:true,G,T,root,wall,box,zone(){},base,plans,liftBanks:banks})
  lifts.bind((a,d,t)=>hit(a,d,1.56,t,-4.4,24))
  const cars=banks.map(b=>{
   const x=b.xs[0],z=b.z-b.dir*1.275
   return {x,z,contact:hit(x,z,2.78,2.55,-.17,0)}
  })
  const unit=new T.BoxGeometry()
  const pane=new T.MeshStandardMaterial({color:'#86a9b8',opacity:.34,transparent:true,depthWrite:false,roughness:.19})
  const metal=new T.MeshLambertMaterial({color:bronze})
  const glazing=new T.InstancedMesh(unit,pane,glass.length),matrix=new T.Matrix4()
  glazing.userData.components=glass.map(([a,h,d,w,t,l],i)=>{
   glazing.setMatrixAt(i,matrix.makeScale(w,t,l).setPosition(a,h,d))
   return {id:id+'/window/'+i,instance:i,glass:true,lightSource:false}
  })
  root.add(glazing)
  portals.forEach(([x,z,r],k)=>{
   for(const side of [-1,1]){
    const group=new T.Group()
    group.rotation.y=-r
    root.add(group)
    function part(a,y,w,h,mat,tag){
     const p=new T.Mesh(unit,mat)
     p.scale.set(w,h,mat===pane?.06:.13)
     p.position.set(a,y,0)
     p.userData.components=[{id:doors[k].id+'/'+side+'/'+tag,glass:mat===pane,lightSource:false}]
     group.add(p)
    }
    part(0,1.55,1.6,3.1,pane,'glass')
    for(const sign of [-1,1]){
     part(.765*sign,1.55,.07,3.1,metal,'stile'+sign)
     part(0,1.55+1.49*sign,1.6,.12,metal,'rail'+sign)
    }
    const moving=hit(x+(k?side*.8:0),z+(k?0:side*.8),k?1.6:.13,k?.13:1.6,0,3.1,{sweepRadius:3})
    const sync=t=>{
     const a=side*(.8+t*1.62),u=x+(k?a:.12),v=z+(k?-.12:a)
     group.position.set(u,0,v)
     const [p,q]=world(u,v)
     moving.x=offset.x+p;moving.z=offset.z+q
    }
    sync(0)
    panels.push({k,sync,t:0})
   }
  })
  bindVisitSlab(ground,parent,[X,Z,c,-s],[[-79,-9,-28.5,29.9],[-9,59,-12.6,13.4]])
  bindVisitSlab(ground,parent,[X,Z,c,-s],[[12.5,59.8,-39.9,-12.6],[0,12.5,-23.1,-12.6]])
  const feet=()=>G.player?.pos?.y-base
  const state={ground,datum,
   tick(a,d){
    const y=feet()
    if(!Number.isFinite(y))return
    lifts.tick(a,d,y,true)
    for(const car of cars){
     const h=lifts.surface(car.x,car.z)
     if(h!=null){car.contact.top=base+h;car.contact.lo=base+h-.17}
    }
    for(const p of panels){
     const [x,z]=portals[p.k]
     const near=Math.abs(a-x)<4&&Math.abs(d-z)<4&&Math.abs(y)<2
     const t=Math.max(0,Math.min(1,p.t+(near?1:-1)*Math.min(.08,G.time.dt||0)*2))
     if(p.t!==t)p.sync(p.t=t)
    }
   },
   walk(a,d){
    const y=feet()
    if(!Number.isFinite(y))return
    const surface=lifts.surface(a,d,null,y)??circulation.surface(a,d,y)
    if(surface!=null)return datum+surface
    for(const [k,[x,z]] of portals.entries()){
     const out=k?d-z:x-a
     if(Math.abs(k?a-x:d-z)<2&&out>=0&&out<4)return datum+(ground(...world(k?x:x-4,k?z+4:z))-datum)*out/4
    }
    if(contains(west,a,d)||contains(east,a,d)){
     if(y>=(contains(west,a,d)?23.8:15.2))return
     return datum+closest(y).y
    }
   },
   map(a,d,y){
    const f=lifts.ridingFrom(a,d)??closest(y)
    if(Math.abs(y-f.y)>3.3||!(contains(west,a,d)||f.y<=12&&contains(east,a,d)))return
    const room=f.rooms.find(r=>r.kind!=='hall'&&a>=r.x&&a<=r.x+r.w&&d>=r.z&&d<=r.z+r.d)??
     f.rooms.find(r=>a>=r.x&&a<=r.x+r.w&&d>=r.z&&d<=r.z+r.d)
    return {name,id:f.id,x:a,z:d,room:room?.name??name,plans,planAngle:angle,outline:true,circulation,liftStops:lifts.stops}
   }}
  function closest(y){return plans.reduce((a,b)=>Math.abs(y-a.y)<Math.abs(y-b.y)?a:b)}
  live=state
  parent.addEventListener('removed',function retire(){
   parent.removeEventListener('removed',retire)
   if(live===state)live=null
   lifts.dispose();glazing.dispose();unit.dispose();pane.dispose();metal.dispose()
  })
 }
}
