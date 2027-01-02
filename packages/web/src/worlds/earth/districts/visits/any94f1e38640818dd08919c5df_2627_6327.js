// University Ave, south side. OSM ways (ODbL), Maps aerial, Street View
// 2044/2070 Mar 2025 and 2050 May 2022, www.2054university.com.
// Heights, roof equipment, rear finishes and door depths inferred.
import {installed,replaceDefault} from "../outline.js"
const sites=[
 [43179476,8.6,2,4,"#b9aa8c",[[1503,712],[1536,707],[1541,753],[1511,803]],[.22,.47,.55,.78]],
 [43179473,22,6,8,"#bb9882",[[1536,707],[1568,702],[1575,777],[1541,753]],[.52,.83]],
 [43178454,6,1,3,"#174561",[[1568,702],[1600,696],[1618,794],[1579,800]],[.5]],
 // Separate rear wing. Street frontage belongs to 43178239.
 // The service door and upper windows face the tree court, not University.
 [43178386,11.6,3,3,"#c3a677",[[1658,771],[1641,774],[1614,742],[1652,736],[1618,794]],[.5]]
]
const stone="#e2d2b6",dark="#30282a"
 // Match the district clearGlass material. Visits receive the parent
 // but not the district's private glassSheet batch.
const glazing=new WeakMap()
function addGlass(T,parent,way,vertices){
 let material=glazing.get(T)
 if(!material){
  material=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  glazing.set(T,material)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3))
 const mesh=new T.Mesh(geo,material)
 mesh.name="University facade glazing "+way
 mesh.userData.glass=true
 mesh.userData.districtShell=true
 parent.add(mesh)
}
function edge([x,z],[u,v]){
 const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
 return {x,z,L,c,s,local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]}
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,height,floors,n,wall,points,entries] of sites){
  const anchors=points.map(([a,b])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+b/4096)/16384)))*180/Math.PI,(i+a/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<1.05)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const rim=h.rim[0],nearest=([x,z])=>rim.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-z)<Math.hypot(a[0]-x,a[1]-z)?b:a)
  const front=edge(nearest(anchors[0]),nearest(anchors[1]))
  const {x,z,c,s,L}=front
  const rear=way===43178386
  if(rear?(c>-.93||L<6||L>10):(c<.93||L<13||L>20))continue
  const sides=rim.map((p,k)=>edge(p,rim[(k+1)%rim.length])).filter(e=>e.L>.01&&Math.abs(front.local(e.x+e.c*e.L/2,e.z+e.s*e.L/2)[1])>.18)
  const doors=entries.map(t=>t*L),half=floors===2?.49:.85
  function blockedAt(a,b){
   const [t,d]=front.local(a,b)
   if(t>=0&&t<=L&&Math.abs(d)<.14&&!doors.some(q=>Math.abs(q-t)<half))return true
   if(d<0&&d>-.84&&doors.some(q=>Math.abs(Math.abs(t-q)-half)<.07))return true
   return sides.some(e=>{const [u,v]=e.local(a,b);return u>=0&&u<=e.L&&Math.abs(v)<.12})
  }
  function draw(b,{box,tri,T,ground,signs,parent}){
   const base=b.base??ground(x,z),H=(b.eave??base+height)-base
   const ring=b.rim[0],faces=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])
   for(const face of faces)for(const y of [H,.01]){
    const [a,q,r]=face.map(k=>[ring[k][0],base+y,ring[k][1]])
    tri(a,r,q,y===H?(floors===2?"#565253":"#bdbab4"):"#90877a")
   }
   for(const e of [front,...sides]){
    const put=(t,y,d,w,h,depth,color)=>box(e.x+e.c*t+e.s*d,base+y,e.z+e.s*t-e.c*d,w,h,depth,-Math.atan2(e.s,e.c),color)
    const m=e.L/2
    put(m,H+.16,0,e.L,.32,.2,wall)
    put(m,H+.34,0,e.L,.07,.32,stone)
    if(e!==front){
     put(m,H/2-.7,0,e.L+.02,H+1.4,.16,floors===6?"#9c6756":"#ad9881")
     continue
    }
    const top=floors===1?3.1:4.25,p=L/n
    // Keep wall material out of the window reveals. The sixth storey
    // has eight round heads with radial stone voussoirs and inset glass.
    if(floors===1)put(m,(H+top)/2,0,L,H-top,.24,wall)
    const course=(H-top)/Math.max(1,floors-1)
    const pt=(t,y,d)=>[x+c*t+s*d,base+y,z+s*t-c*d]
    const panel=(a,b,q,r,color)=>{tri(a,b,q,color);tri(a,q,r,color)}
    const panes=[]
    function light(a,b,q,r){panes.push(...a,...b,...q,...a,...q,...r)}
    function windowPane(t,w,low,high,d){
     light(pt(t-w/2,low,d),pt(t-w/2,high,d),pt(t+w/2,high,d),pt(t+w/2,low,d))
    }
    // Inferred upper floor plates. No new interior partitions or routes.
    for(let level=1;level<floors;level++){
     const y=base+top+(level-1)*course
     for(const face of faces){
      const [a,b,c]=face.map(k=>[ring[k][0],y,ring[k][1]])
      tri(a,c,b,"#907b66")
      tri([a[0],y-.12,a[2]],[b[0],y-.12,b[2]],[c[0],y-.12,c[2]],"#e5ddcc")
     }
    }
    let left=0
    for(const door of [...doors,L+half]){
     const w=door-half-left,t=left+w/2
     if(w>.01){
      put(t,-.35,0,w,1.7,.2,floors===3?"#986446":dark)
      windowPane(t,w,.5,top,0)
      const count=Math.ceil(w/1.55)
      for(let k=0;k<=count;k++)put(left+w*k/count,top/2,.09,.075,top,.12,dark)
     }
     if(door<L){
      windowPane(door,2*half,2.6,top,0)
      for(const sign of [-1,1])put(door+sign*half,1.3,-.38,.1,2.6,.86,dark)
      put(door,2.6,-.38,2*half,.12,.88,dark)
      const rise=base-ground(x+c*door,z+s*door)
      if(rise>.06)put(door,-rise*.5,.18,2*half,rise,.38,stone)
     }
     left=door+half
    }
    put(m,2.68,.1,L,.16,.23,dark)
    put(m,top,.12,L,.22,.4,stone)
    for(let k=0;k<n;k++){
     const t=(k+.5)*p
     if(floors===6&&!doors.some(q=>Math.abs(k*p-q)<half+.1))put(k*p,2.12,.14,.17,4.24,.25,k===2||k===6?stone:dark)
     for(let f=1;f<floors;f++){
      const arched=floors===6&&f===5,bay=floors===2&&(k===0||k===3)
      const w=p*(floors===3?.49:bay?.88:.73),r=w/2
      const low=top+(f-1)*course,high=low+course
      const y=low+course/2-(arched?.36:0),sill=y-1,head=y+1
      const trim=floors===6?dark:stone
      for(const side of [-1,1]){
       put(t+side*(p+w)/4,low+course/2,0,(p-w)/2,course,.24,wall)
       put(t+side*r,y,.13,.09,2.05,.18,trim)
      }
      put(t,(sill+low)/2,0,w,sill-low,.24,floors===6?stone:wall)
      if(arched){
       for(let a=0;a<12;a++){
        const angle=j=>Math.PI*j/12
        const arc=(j,R,d)=>pt(t+R*Math.cos(angle(j)),head+R*Math.sin(angle(j)),d)
        const cap=j=>pt(t+r*Math.cos(angle(j)),high,.12)
        panes.push(...pt(t,head,.015),...arc(a+1,r,.015),...arc(a,r,.015))
        panel(arc(a,r,.12),arc(a+1,r,.12),cap(a+1),cap(a),stone)
        panel(arc(a,r,.12),arc(a,r,.02),arc(a+1,r,.02),arc(a+1,r,.12),trim)
        panel(arc(a,r,.21),arc(a+1,r,.21),arc(a+1,r+.115,.21),arc(a,r+.115,.21),a%2?stone:"#c9ae89")
       }
      }else put(t,(head+high)/2,0,w,high-head,.24,floors===6?stone:wall)
      if(bay){
       // A three-sided oriel with two canted lights.
       for(const side of [-1,1]){
        const a=t+side*r,b=t+side*r*.45
        const left=side<0?a:b,right=side<0?b:a
        const depth=u=>u===a?.12:.74
        light(pt(left,sill,depth(left)),pt(left,head,depth(left)),pt(right,head,depth(right)),pt(right,sill,depth(right)))
        put(b,y,.74,.105,2.06,.14,stone)
       }
       windowPane(t,w*.45,sill,head,.74)
       put(t,head,.39,w+.08,.16,.86,stone)
      }else windowPane(t,w,sill,head,.015)
      if(floors===6){
       put(t,y,.09,w,.07,.08,dark)
       put(t,low+.24,.145,w-.12,.095,.08,"#c0aa91")
       put(t-p/2,low+course/2,.14,.22,course,.13,"#caab91")
      }else put(t,y,bay?.79:.1,.085,2.06,.1,stone)
      put(t,sill-.04,bay?.4:.135,w+.21,.13,bay?.91:.32,stone)
     }
    }
    addGlass(T,parent,way,panes)
    if(floors===2){
     for(const [ratio,label,tint] of [[.22,"LAN BEAUTY SALON","#eee3dc"],[.78,"Platano","#8cad52"]]){
      const t=L*ratio
      put(t,3.42,.2,L*.39,.94,.17,tint)
      signs?.push({name:label,theme:{tint},front:{a:x+c*t,c:z+s*t,nx:s,nz:-c,l:L*.39},plaque:base+3.42,letterHeight:.37,projection:.31})
     }
     for(let k=0;k<9;k++)put(m,7.8+k*.065,.14,L,.022,.038,"#94856e")
    }
    if(floors===6){
     for(const t of [.015,.714,.985])put(t*L,2.15,.17,.4,4.3,.34,stone)
     put(m,4.41,.18,L,.33,.42,stone)
     put(m,H-course,.18,L,.16,.42,stone)
    }
    if(floors===1)signs?.push({name:"GOODWILL",theme:{tint:stone},front:{a:x+c*m,c:z+s*m,nx:s,nz:-c,l:4.7},plaque:base+4.22,letterHeight:.49,projection:.32})
    if(floors===1)put(m,4.22,.2,4.7,.95,.17,stone)
    if(floors===2||floors===6){
     put(m,H-.16,.18,L,.24,.62,stone)
     for(let k=0;k<24;k++)put((k+.5)*L/24,H-.4,.21,.17,.31,.45,stone)
    }
    if(floors===1){
     for(const depth of [7,18,28,37])for(const side of [-1,1]){
      const t=m+side*2.55
      put(t,H+.16,-depth,2.05,.32,2.25,"#817a70")
      put(t,H+.36,-depth,1.89,.1,2.1,"#edeae1")
     }
    }else if(rear){
     put(m,H+.38,-12,5.1,.76,4.8,"#e3ded3")
     for(const t of [m-1.3,m+1.3])put(t,H+.93,-12,1.1,.34,2.1,"#949696")
     for(const t of [1.1,L-1.1]){
      const y=ground(x+c*t+s*5,z+s*t-c*5)-base
      put(t,y+.035,5,1.9,.07,4.9,"#695442")
      for(const side of [-1,1])put(t+side*.93,y+.12,5,.11,.24,4.9,"#ab967a")
     }
    }else for(let k=0;k<3;k++)put(m,H+.21,-4-k*3,1.32,.42,1.65,"#dedad1")
   }
  }
  const host=replaceDefault(cell,h,{id:"university/south/"+way,height,draw,blockedAt})
  fitRooms(host,front,doors,half,way,floors,n,height)
  // Positions estimated from the curb cuts and aerial canopy. Reuse
  // district broadleaf meshes, seasonal detail, clearance and trunk contacts.
  const planting=floors===6?[[.69,3.65,8.2]]:rear?[[.26,4.8,6.4],[.73,5.1,5.5],[.15,2.8,.8],[.85,3.1,.9]]:[]
  for(const [ratio,d,heightM] of planting){
   const a=x+c*L*ratio+s*d,b=z+s*L*ratio-c*d
   const owner=data.cells.get(Math.floor(a/128)+","+Math.floor(b/128))
   if(!owner?.trees||[...data.cells.values()].some(v=>v.trees?.some(([u,w])=>Math.hypot(a-u,b-w)<(heightM<1?1:3))))continue
   // Narrow crowns in the walled court and a measured trunk envelope
   // at the curb. All still pass the normal route and building checks.
   const specimen=heightM<1?{kind:"shrub",height:heightM}:{
    kind:"tree_round_a",height:heightM,leaf_cycle:"deciduous",
    spread:rear?.47:.74,rise:(heightM+.085)/7.02,footwayRadius:.39,tint:"#70944b"
   }
   owner.trees.push([a,b,"mapped",specimen])
  }
 }
}

import {box as collisionBox,createStore} from '../../../../mechanics/climb/solids.js'
// https://www.2054university.com/ documents the 1923 Koerber block,
// restaurant, single-suite office floors and third-floor gallery. All
// dimensions, vertical routes, fixtures and other tenancies are inferred.
function fitRooms(host,front,doors,half,way,floors,n,height){
 const {x,z,c,s,L}=front,art=host.campusArt
 const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
 const local=(X,Z)=>{const [u,d]=front.local(X,Z);return [u,-d]}
 const ring=host.rim[0].map(p=>local(...p))
 function inside(u,v){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[p,q]=ring[j]
   if((b>v)!==(q>v)&&u<a+(p-a)*(v-b)/(q-b))hit=!hit
  }
  return hit
 }
 const small=floors===3,office=floors===6
 const levels=Array.from({length:floors},(_,i)=>i?4.25+(height-4.25)*(i-1)/(floors-1):0)
 const A=3.1,B=10.3,run=B-A,core=L-(small?4.25:4.7)
 const lane=k=>core+.86+1.8*(k%2)
 // Use a continuous strip inside the actual rim, including the narrow court.
 const fits=(l,r,t,b)=>{
  for(let v=t;v<=b+.001;v+=.25)if(!inside(l,v)||!inside(r,v))return false
  return inside(l,b)&&inside(r,b)
 }
 if(floors>1&&!fits(core,core+3.52,A-.8,B+1.25))return
 const parts=[],plans=[],contacts=[],obstacles=[]
 for(const [i,y] of levels.entries()){
  const id=String(i+1),H=(levels[i+1]??height)-y-.14
  const p={id,building:art.id,y,estimated:true,partial:true,floorLabel:id+' · Inferred',
   source:'OSM '+way+(office?' · www.2054university.com':'')+' · Layout inferred',
   rooms:[],doors:[],features:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
  plans.push(p)
  const blocks=[]
  contacts.push(blocks)
  function add(u,v,w,d,b,h,color,solid=false){
   parts.push([u,v,w,d,y+b,h,color])
   if(!solid)return
   blocks.push([u,v,w/2+.07,d/2+.07])
   obstacles.push([u,y+b,v,w,h,d])
   p.footprints.push({kind:h>2?'partition':'furniture',points:[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]})
  }
  const room=(name,l,t,w,d,kind='room')=>p.rooms.push({id:id+'-'+p.rooms.length,name,x:l,z:t,w,d,kind})
  const feature=(name,kind,x,z,to=[])=>p.features.push({id:art.id+'/'+id+'/'+p.features.length,name,kind,x,z,to})
  if(!i){
   let left=0
   for(const u of [...doors,L+half]){
    if(u-half>left+.01)p.windows.push([(u-half+left)/2,0,u-half-left,0])
    if(u<L){
     p.doors.push([u,0,2*half,0])
     feature(small?'Tree court':'University Avenue','exit',u,0)
     Object.assign(p.features.at(-1),{outdoors:true,publicEntry:true})
    }
    left=u+half
   }
  }else for(let k=0;k<n;k++)p.windows.push([(k+.5)*L/n,0,L/n*(small?.49:floors===2&&(k===0||k===3)?.88:.73),0])
  // Front-facing openings connect each room to a clear cross aisle.
  function suite(name,l,r,t,b){
   if(!fits(l-.1,r+.1,t-.1,b+.1))return
   const m=(l+r)/2,w=r-l,d=b-t,wc=name==='Bathroom'
   room(name,l,t,w,d)
   for(const side of [-1,1]){
    add(m+side*w/2,t+d/2,.11,d,0,H,'#c9c2ad',true)
    add(m+side*(w+1.4)/4,t,(w-1.4)/2,.12,0,H,'#eadfcb',true)
   }
   add(m,b,w,.12,0,H,'#c9c2ad',true)
   add(m,t,1.4,.12,2.2,H-2.2,'#685446')
   p.doors.push([m,t,1.4,0])
   if(wc){
    feature(name,'restroom',m,t+1.2)
    add(l+.68,b-.55,.54,.76,0,.44,'#f8f6eb',true)
    add(l+.68,b-.21,.55,.24,.44,.39,'#eeeee6')
    add(r-.51,b-.62,.72,.53,0,.83,'#b8cdcc',true)
    add(r-.51,b-.62,.76,.57,.83,.09,'#fffaf0')
   }else{
    add(m,b-.76,w-.8,.76,0,.84,'#885e42',true)
    add(m,b-.76,w-.72,.8,.84,.06,'#dbbb91')
   }
  }
  const left=small?.32:1.1
  suite('Bathroom',left,left+(small?2.65:3.1),small?5:5.6,8.55)
  if(!small){
   suite(office?(i?'Kitchenette':'Kitchen'):floors===1?'Stockroom':'Workroom',4.36,7.85,5.6,8.55)
   suite(office&&i?'Conference room':'Storage',1.2,5.9,12.9,16.8)
   suite(office&&i?'Office':'Staff room',6.1,10.4,12.9,16.8)
   if(office&&i){
    add(3.4,2.1,3.3,.77,0,.48,'#526769',true)
    add(3.4,1.78,3.3,.16,.48,.48,'#516267')
    add(3.4,3.36,1.6,.62,0,.42,'#b0794d',true)
   }
  }
  room(i?(office?'Office lounge':'Upper hall'):office?'Dining room':small?'Court lobby':floors===1?'Sales floor':'Shop hall',.2,.2,L-.4,2.8,'hall')
  const aisle=small?3.15:8.05
  room('Front passage',.2,3,aisle-.2,small?2:2.6,'hall')
  room('Rear passage',.2,8.55,aisle-.2,.45,'hall')
  if(floors>1)room('Stair hall',core,3,3.52,6,'hall')
  room('Passage',aisle,3,(floors>1?core:L-.2)-aisle,6,'hall')
  room('Cross aisle',.2,9,L-.4,3.6,'hall')
  for(const k of [i-1,i]){
   if(k<0||k>=floors-1)continue
   const u=lane(k),up=k===i,forward=k%2===0
   feature(up?'Stairs up':'Stairs down','stairs',u,up===forward?A-.4:B+.4,[String(up?i+2:i)])
   if(!up)continue
   const rise=levels[i+1]-y,count=Math.ceil(rise/.175)
   for(let j=0;j<count;j++){
    const v=forward?A+run*(j+.5)/count:B-run*(j+.5)/count
    const h=rise*(j+1)/count
    add(u,v,1.68,run/count,h-.16,.16,'#98704e')
    for(const side of [-.8,.8]){
     if(j%4===0||j===count-1)add(u+side,v,.055,.055,h,.96,'#43484a')
    }
   }
  }
 }
 const [dx,dz]=at(doors[0],0)
 let level=0,base,datum
 const flight=(u,v)=>v<A||v>B?-1:[level-1,level].find(k=>k>=0&&k<floors-1&&Math.abs(u-lane(k))<=.84)??-1
 function support(u,v){
  const k=flight(u,v)
  return k<0?levels[level]:levels[k]+(levels[k+1]-levels[k])*(k%2?(B-v)/run:(v-A)/run)
 }
 const shell=host.reconstruction
 host.reconstruction=(b,kit)=>{
  shell(b,kit)
  const floor=b.base??kit.ground(x,z)
  if(!kit.visualOnly){base=floor;datum=kit.ground(dx,dz)}
  const o=kit.offset
  if(floors>1&&!kit.visualOnly&&o&&kit.parent){
   const store=kit.parent.userData.climb??=createStore()
   // Bound the stair opening at both floors, keeping both landings clear.
   for(let k=0;k<floors-1;k++)for(const side of [-.8,.8]){
    const [X,Z]=at(lane(k)+side,(A+B)/2)
    store.add(collisionBox(X+o.x,Z+o.z,.04,run/2-.12,-Math.atan2(s,c),floor+o.y+levels[k],floor+o.y+levels[k+1]+1,'smooth',{}))
   }
   const rim=host.rim[0]
   rim.forEach((p,i)=>{
    const e=edge(p,rim[(i+1)%rim.length])
    if(e.L>.01)store.add(collisionBox(e.x+e.c*e.L/2+o.x,e.z+e.s*e.L/2+o.z,e.L/2+.03,.135,-Math.atan2(e.s,e.c),floor+o.y+levels[1]-.15,floor+o.y+height,'smooth',{}))
   })
  }
  for(let k=0;k<floors-1;k++)for(const side of [-.8,.8]){
   const rail=[0,1].map(end=>[0,1,2,3].map(j=>{
    const [X,Z]=at(lane(k)+side+(j<2?-.039:.039),end===k%2?A:B)
    return [X,floor+levels[k+end]+(j===1||j===2?1.085:.99),Z]
   }))
   for(let j=0;j<4;j++){
    const m=(j+1)%4,[a,b]=k%2?rail.slice().reverse():rail
    kit.tri(a[j],b[j],b[m],'#43484a')
    kit.tri(a[j],b[m],a[m],'#43484a')
   }
  }
  for(const [u,v,w,d,y,h,color] of parts){
   const [X,Z]=at(u,v)
   kit.box(X,floor+y+h/2,Z,w,h,d,-Math.atan2(s,c),color)
  }
  // Clip each triangulated footprint to the four strips around a stairwell.
  const faces=kit.T.ShapeUtils.triangulateShape(ring.map(p=>new kit.T.Vector2(...p)),[])
  for(let i=1;i<floors;i++){
   const l=lane(i-1)-.85,r=l+1.7,Y=floor+levels[i]
   for(const face of faces)for(const cuts of [[[0,l,-1]],[[0,r,1]],[[0,l,1],[0,r,-1],[1,A,-1]],[[0,l,1],[0,r,-1],[1,B,1]]]){
    let poly=face.map(k=>ring[k])
    for(const [axis,edge,sign] of cuts){
     const next=[]
     poly.forEach((a,k)=>{
      const b=poly[(k+1)%poly.length],da=(a[axis]-edge)*sign,db=(b[axis]-edge)*sign
      if(da>=0)next.push(a)
      if(da*db<0)next.push(a.map((v,j)=>v+(b[j]-v)*da/(da-db)))
     })
     poly=next
    }
    const pts=poly.map(p=>{const [X,Z]=at(...p);return [X,Y,Z]})
    const under=pts.map(([X,Y,Z])=>[X,Y-.12,Z])
    for(let k=2;k<pts.length;k++){
     kit.tri(pts[0],pts[k],pts[k-1],office?'#90725a':'#c1ac90')
     kit.tri(under[0],under[k-1],under[k],'#e0d7c4')
    }
   }
  }
 }
 host.campusArt={...art,door:{x:dx,z:dz},
  tickEntry(X,Z){
   const [u,v]=local(X,Z),k=flight(u,v)
   if(!inside(u,v))level=0
   else if(k>=0)level=k+Number(k%2?v<(A+B)/2:v>=(A+B)/2)
  },
  walkAt(X,Z){
   const [u,v]=local(X,Z)
   if(base!=null&&inside(u,v))return base+support(u,v)
  },
  blockedAt(X,Z){
   if(art.blockedAt(X,Z))return true
   const [u,v]=local(X,Z)
   if(level&&Math.abs(v)<.55&&u>=0&&u<=L)return true
   if(!inside(u,v))return false
   for(const k of [level-1,level]){
    if(k<0||k>=floors-1)continue
    const dx=Math.abs(u-lane(k)),end=(k===level)===(k%2===0)?B:A
    if(dx>.69&&dx<.99&&v>A&&v<B||dx<.96&&Math.abs(v-end)<.14)return true
   }
   return contacts[level].some(([a,b,w,d])=>Math.abs(u-a)<w&&Math.abs(v-b)<d)
  },
  // streets.campusFloor supplies height relative to this exact entrance.
  mapAt(X,Z,h){
   const [u,v]=local(X,Z)
   if(base==null||!inside(u,v)||Math.abs(h+datum-base-support(u,v))>1.9)return
   const plan=plans[level],room=plan.rooms.find(r=>u>=r.x&&v>=r.z&&u<=r.x+r.w&&v<=r.z+r.d)
   return {name:(office?'Koerber Building':small?'Rear court':'University Avenue')+' · Inferred',plans,id:plan.id,x:u,z:v,room:room?.name??'Passage',obstacles,planAngle:Math.atan2(s,c),outline:true}
  }}
 host.detailTier=0
}
