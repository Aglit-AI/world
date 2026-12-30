// Église Notre-Dame-de-Lorette, Paris IX. OSM way 25688622 (2026).
// INHA 11693 p.8 via Commons File:Paris, église Notre-Dame-de-Lorette - Plan.jpg
// (2023 posting). The 10 Year Plan, 27 Feb 2019, IMG_0692 and IMG_0694.
// VINCI Construction, Restauration de l’église Notre-Dame-de-Lorette, views 1–3.
// Draft registration. Metres from the front colonnade, negative Z toward choir.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {t} from '../../i18n.js'

const name='Église Notre-Dame-de-Lorette',id='Q1710369'
const angle=-.228,c=Math.cos(angle),s=Math.sin(angle),rise=1.12
const stone='#dcc8a8',ivory='#f2e4c9',shadow='#a88d6d',slate='#505762'
const gold='#d5a14e',blue='#28364d',wood='#543327',bronze='#425958'
const sides=[-1,1]
// Rue de Châteaudun, IMG_0692. Street datum is one stair flight below
// the portico. Keep the existing clear span between the two iron screens.
// Paris.fr, Sept 2025: four tree boxes outside the fence line.
// The two fixed wings stop short of the street-side centre gate.
const tubs=sides.flatMap(k=>[4.85,10.3].map(x=>[k*x,5.15,1.44,1.44,1.04]))
const screens=sides.map(k=>[k*7.8,3.91,11.4,.12,1.93])
const pulpitZ=-32.76 // between the fifth and sixth column axes
const forecourt=[...tubs,...screens]
const portals=[[-9.6,2.15,3.7],[0,3.45,6.5],[9.6,2.15,3.7]]
// Art, Culture et Foi Paris, Notre-Dame-de-Lorette, chapels and glazing.
// The sacristy is the only pictorial window. Keep public panes translucent.
// map-ref: q1710369-paris-f1
const lamps=[...sides.flatMap(side=>[44,51.8].map(d=>[side*4.04,3.83,-d])),[0,4.15,-11.45]]
const votives=[[-14.63,1.14,-46.6],[14.63,1.14,-46.6],[13.82,1.09,-13.57]]
const saints=[['Sainte Geneviève','Saint Philibert','Saint Étienne'],
  ['Saint Hippolyte','Saint Hyacinthe','Sainte Thérèse d’Avila']]
const altars=[-21,-30,-39]
const font=[14,-11.65,1.38,1.38,1.23]
// The public floor ends at the communion rail. The reredos and the
// high altar behind it are seen from the nave, not a visitor shortcut.
const table=[0,-48.25,2.86,1.14,1.41]
const rail=[0,-51.8,9.1,.27,1.23]
const dais=[[0,-48.3,9.04,6.74,.14],[0,-48.48,8.36,6.38,.28]]
const sanctuaryHeight=(x,z)=>{
  for(let i=dais.length-1;i>=0;i--){
    const [a,b,w,d,h]=dais[i]
    if(Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2)return h
  }
  return 0
}

export function apply(data,frame,key,i,j){
  if(i!==8298||j!==5635)return
  const [ox,oz]=frame.position(48.876138,2.33882245)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||b.size<1550||b.size>2200)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-6.9,0],[6.9,0],[-16.2,-8.6],[16.7,-8.1],[-15.7,-54],[16.6,-54],[1,-69]]
      .every(([a,d])=>ring.some(([x,z])=>Math.hypot(x-a,z-d)<1.45)))continue
    const art=lorette(world,local)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:rise+17.4,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:stone,tile:slate})
    return
  }
}

function lorette(world,local){
  const entries=portals.map(([a,length])=>{
    const [x,z]=world(a,-5.5)
    return {id:id+'/portal/'+a,x,z,length:length-.28,primary:a===0,normal:angle,doorType:'hinged'}
  })
  const door=entries[1],blocks=[],posts=[],seats=[]
  // F1, historical sheet registered at portico axis and apse. Bay depths,
  // stair rise and chair spacing are estimates. Exclude sacristies 12 and 13.
  const rooms=[]
  function room(key,x,front,w,d,label,kind='hall'){
    rooms.push({id:key,x:x-w/2,z:-front-d,w,d,name:label,kind})
  }
  room('apron',0,-6,27,2.4,name)
  room('steps',0,-3.6,27,3.2,name,'stairs')
  room('porch',0,-.4,24.8,5.9,name)
  room('vest',0,5.5,24.8,2.9,t('stanford.vest','Vestibule'))
  room('entry',0,8.4,23.3,6.6,t('stanford.vest','Vestibule'))
  room('bapteme',13.9,8.4,4.5,6.6,'Chapelle du Baptême')
  room('nave',0,15,12,29,t('stanford.nave','Nave'))
  room('cross',0,44,22,.93,name)
  room('choir',0,44.93,9.04,6.74,t('stanford.chancel','Chancel'))
  for(const k of sides){
    room('return'+k,k*7.76,44.93,6.48,6.97,t('stanford.aisle','Aisle'))
    room('aisle'+k,k*8.875,15,5.75,29,t('stanford.aisle','Aisle'))
    for(const [i,d] of [15,25.5,34.5].entries()){
      room('bay'+k+'-'+i,k*13.975,d,4.45,[10.5,9,9.5][i],saints[k>0?1:0][i])
    }
    room('chapel'+k,k*13.6,44,5.2,8,k>0?'Chapelle de l’Eucharistie':'Chapelle des Litanies de la Vierge')
    for(let n=0;n<8;n++)for(const x of [6,11.75])posts.push([k*x,-18-n*3.28,1,1])
    for(const x of [5.45,10.55])for(const z of [-44,-51.8])posts.push([k*x,z,1.85,1.85])
    for(const x of [2.05,6.12])posts.push([k*x,0,1.36,1.36])
    for(let n=0;n<20;n++)if(n!==10){
      const z=-17.8-n*1.22,short=k>0&&Math.abs(z-pulpitZ)<1.18
      const w=short?2.925:3.9
      seats.push([k*(1.17+w/2),z,w,.49])
    }
    // The standing space beside the votive stands stays clear.
    for(const z of [-24.56,-25.91,-27.26,-35.7,-37.05])
      seats.push([k*13.53,z,1.95,.49])
    for(const z of altars)blocks.push([k*15.36,z,1.2,2.5,1])
    blocks.push([k*10.7,-52.2,11.1,.6,10],[k*5.2,-58,.55,12,12],
      [k*13.9,-14.9,4.5,.44,10],[k*5.95,-11.65,.52,6.5,9],
      [k*13.85,-44,4.7,.52,9.8],[k*15.24,-48,1.22,2.8,1.02])
    if(k>0){
      for(const z of [-9.45,-13.85])blocks.push([11.65,z,.42,2.2,9.8])
    }else blocks.push([-11.65,-11.65,.42,6.5,9.8])
  }
  // Public nave below the organ loft. The paired supports are on
  // either side of the centre route, never in front of the portal.
  for(const k of sides)posts.push([k*1.88,-14.35,.93,.93])
  const joinery=[[5.95,pulpitZ,.6,2.17,5.9],[6.97,pulpitZ,1.44,5.76,2.95],
    [5.18,pulpitZ,.99,1.57,3.65]]
  blocks.push(font,...votives.map(([x,y,z])=>[x,z,.52,.52,y-.16]),[0,-55.8,4,1.55,1.1],[0,-58.12,10,.12,15.1])
  const front=[]
  let end=-12.4
  for(const [a,w] of portals){
    const edge=a-w/2
    front.push([(end+edge)/2,-5.5,edge-end,.56,10])
    end=a+w/2
  }
  front.push([(end+12.4)/2,-5.5,12.4-end,.56,10])
  for(const k of sides)front.push([k*12.2,-7,.4,3,10],[k*14.3,-8.4,4.2,.48,10])
  const perimeter=sides.flatMap(k=>[[k*16.2,-31.2,.5,45.6,10],
    [k*14.6,-53,3.6,2,10],[k*13.4,-58.6,.5,10.8,10],[k*6.85,-64,13.7,.5,10]])
  // One permanent pair per portico opening. Panel coordinates in the
  // same local frame as blockedAt, with the pivot beyond the stone reveal.
  const banks=portals.map(([x,w,h])=>({x,w,h,travel:0,near:false,
    leaves:sides.map(k=>({k,hinge:x+k*(w/2-.08),span:w/2-.084,h}))}))
  const leaves=banks.flatMap(b=>b.leaves)
  let last
  function turn(q,t){
    const a=q.k*t*Math.PI/2
    q.c=Math.cos(a);q.s=Math.sin(a)
    q.x=q.hinge-q.k*q.span*.5*q.c
    q.z=-5.17+q.k*q.span*.5*q.s
    if(q.mesh)q.mesh.rotation.y=a
    if(q.hit){
      const [u,v]=world(q.x,q.z)
      q.hit.x=origin.x+u;q.hit.z=origin.z+v
      q.hit.c=Math.cos(angle+a);q.hit.s=Math.sin(angle+a)
    }
  }
  for(const q of leaves)turn(q,0)
  function tickEntry(px,pz){
    const now=performance.now(),dt=Math.min(55,now-(last??now))
    last=now
    const [x,z]=local(px,pz)
    for(const bank of banks){
      const pad=bank.near?1.22:.6
      bank.near=Math.abs(x-bank.x)<bank.w/2+pad&&Math.abs(z+5.17)<(bank.near?4.8:3.95)
      const t=Math.max(0,Math.min(1,bank.travel+(bank.near?dt/440:-dt/670)))
      if(t===bank.travel)continue
      bank.travel=t
      for(const q of bank.leaves)turn(q,t*t*(3-2*t))
    }
  }
  const walls=[rail,table,...front,...blocks,...posts,...seats,...perimeter,...forecourt,...joinery]
  const plan={building:id,id:'1',revision:5,y:rise,rooms,furniture:walls.map(a=>a.slice(0,4)),
    doors:[[0,-44.93,7.92,0],...portals.map(([x,w])=>[x,-5.5,w-.28,0]),[11.65,-11.65,0,2.2],
      ...sides.map(k=>[k*11.48,-48,0,5.8])],
    features:portals.map(([x])=>({id:'exit'+x,kind:'exit',name,x,z:-5.5,outdoors:true,to:[]}))}
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  let datum,origin,apron
  return {id,door,tickEntry,entryId:id,approach:13,pitch:-.16,wall(){},
    components:[{id:'windows',glass:true,lightSource:false},{id:'masonry',glass:false,lightSource:false},
      ...[...lamps,...votives].map((position,n)=>({id:'lamp'+n,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:'1',color:'#ffd691',control:'dusk',groupId:id}}))],
    mapAt(px,pz,y){
      const [x,z]=local(px,pz),r=locate(x,z)
      if(r&&y>=-1&&y<6)return {name,plans:[plan],id:'1',room:r.name,x,z,planAngle:-angle,outline:true}
    },
    walkAt(px,pz){
      if(datum==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      if(!r)return
      if(r.id==='choir')return datum+rise+sanctuaryHeight(x,z)
      if(r.id==='apron')return datum+(apron??0)*(z-3.6)/2.4
      return datum+(r.kind==='stairs'?rise*Math.min(8,Math.ceil((3.6-z)/.4))/8:rise)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>17||z>6||z< -70)return false
      if(z< -52&&Math.abs(x)>5.2&&Math.abs(x)<13.4&&z> -64)return true
      for(const q of leaves){
        const u=x-q.x,v=z-q.z
        if(Math.abs(u*q.c-v*q.s)<q.span/2+.0041&&Math.abs(u*q.s+v*q.c)<.08)return true
      }
      return walls.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    splitContact(){
      // The projecting OSM edge is an open porch. Use the recessed wall
      // and three clear spans in the shared collision list instead.
      return true
    },
    interior(b,{store,offset,solid,ground}){
      datum=b.base
      for(const d of entries)d.y=datum+rise
      origin=offset
      apron=ground(...world(0,6))-datum
      if(!store)return
      function contact(x,z,w,d,h=9,lo=0){
        const [u,v]=world(x,z),y=offset.y+datum+rise
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,y+lo,y+h,'wall'))
      }
      for(const a of [rail,table,...front,...blocks,...posts,...perimeter,...joinery])contact(...a)
      contact(0,-10,12,9,9,8.4)
      contact(0,-11.45,1.35,1.35,8.4,3.83)
      for(const [x,z,w,d,h] of forecourt){
        const base=apron*(z-3.6)/2.4-rise
        contact(x,z,w,d,h+base,base-.23)
      }
      for(const a of seats)contact(...a,.88)
      for(const [x,w,h] of portals)contact(x,-5.5,w,.56,10,h)
      for(const q of leaves){
        const [u,v]=world(q.hinge,-5.17),lo=offset.y+datum+rise
        q.hit=solid(offset.x+u,offset.z+v,q.span/2,.08,angle,lo,lo+q.h,
          'smooth',{noGrip:true,sweepRadius:q.span+.25})
        store.add(q.hit)
        turn(q,0)
      }
    },
    roof(b,top){
      // Suppress the flat triangulation of this transient shell. It would
      // span the open side roofs at clerestory height.
      b.faces.length=0
      return {clipped:true,height(x,z){
        const [a,d]=local(x,z)
        if(Math.abs(a)<5&&Math.abs(d+56)<5)return b.base+rise+31
        return Math.abs(a)<7?top+2.6*(1-Math.abs(a)/7):b.base+rise+10
      }}
    },
    drawElevation(b,kit){
      if(kit.i===0){
        b.doors.push(...entries)
        mountPortals(kit,world,b.base+rise,leaves)
        draw(kit,world,b.base+rise,origin,{front,blocks,posts,seats,apron:apron??0})
      }
      return true
    }
  }
}

function mountPortals({T,parent},world,floor,leaves){
  const root=new T.Group(),[u,v]=world(0,0)
  root.position.set(u,floor,v);root.rotation.y=angle
  root.name=name+' · portique'
  parent.add(root)
  const cube=new T.BoxGeometry(),finish=new T.MeshStandardMaterial({roughness:.6,metalness:.24})
  const pose=new T.Object3D()
  for(const q of leaves){
    const {k,span:w,h}=q,m=-k*w/2
    const rows=[[m,h/2,0,w,h-.035,.092,'#233534']]
    for(const face of sides){
      for(const i of [-1,1])rows.push([m+i*(w/2-.056),h/2,.056*face,.106,h-.038,.022,bronze])
      for(const t of [.035,.33,.77,.967])rows.push([m,h*t,face*.056,w-.214,.105,.023,bronze])
      for(const [a,b] of [[.035,.33],[.33,.77],[.77,.967]]){
        rows.push([m,(a+b)*h/2,face*.052,w-.337,(b-a)*h-.25,.024,'#334843'])
      }
      rows.push([-k*(w-.16),1.1,face*.067,.052,.27,.028,'#b88a48'])
    }
    const mesh=q.mesh=new T.InstancedMesh(cube,finish,rows.length)
    mesh.position.set(q.hinge,0,-5.17)
    mesh.rotation.y=Math.atan2(q.s,q.c)
    rows.forEach(([x,y,z,w,h,d,tint],i)=>{
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix()
      mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(tint))
    })
    mesh.userData={glass:false,lightSource:false}
    root.add(mesh)
  }
}
function draw({T,parent,night,signs},world,floor,origin,{front,blocks,posts,seats,apron}){
  const batches=new Map()
  function put(kind,x,y,z,w,h,d,color,roll=0,yaw=0){
    if(!batches.has(kind))batches.set(kind,[])
    batches.get(kind).push([x,y,z,w,h,d,color,roll,yaw])
  }
  const box=(...a)=>put('stone',...a),round=(...a)=>put('shaft',...a)
  const bead=(...a)=>put('orb',...a)
  function cornice(x,y,z,w,d){
    box(x,y,z,w,.38,d,shadow)
    box(x,y+.24,z,w+.24,.16,d+.24,ivory)
    box(x,y-.32,z,w+.1,.1,d+.1,stone)
  }
  function statue(x,y,z,h){
    put('robe',x,y+h*.38,z,h*.38,h*.76,h*.32,ivory)
    bead(x,y+h*.89,z,h*.21,h*.24,h*.21,stone)
    for(const k of sides)bead(x+k*h*.12,y+h*.6,z+.05,h*.13,h*.36,h*.14,stone,k*.37)
  }
  // Continuous stair and landing. Narrow the deck at both front setbacks.
  for(let n=0;n<8;n++)box(0,-rise+(n+1)*.07,3.4-.4*n,27,(n+1)*.14,.4,stone)
  for(const [z,w,d] of [[-4,24.8,8.8],[-30.2,32.4,43.6],[-58,27,12]])
    box(0,-.66,z,w,1.32,d,'#c3b49f')
  for(const k of sides){
    for(const x of [5.55,11.55])box(k*x,.012,-30,.17,.022,43,blue)
  }
  // The same toe, grade and tread widths feed walkAt and the fixed contacts.
  for(let j=0;j<24;j++){
    const z=3.65+j*.1
    box(0,apron*(z-3.6)/2.4-rise-.091,z,27,.18,.101,'#aa9f90')
  }
  for(const [x,station,w,d,h] of tubs){
    const z=station,lift=apron*(z-3.6)/2.4
    const depth=rise-lift
    box(x,h/2-depth,z,w,h,d,shadow)
    for(const k of sides){
      box(x+k*(w/2-.045),h/2-depth,z,.09,h+.04,d+.04,slate)
      box(x,h/2-depth,z+k*(d/2-.045),w-.18,h+.02,.09,slate)
      box(x,h/2-depth,z+k*(d/2+.01),w-.18,h-.18,.025,wood)
    }
    round(x,1.38-depth,z,.14,1.2,.14,wood)
    bead(x,2.03-depth,z,1.43,1.57,1.43,'#486443')
  }
  for(const [x,z,w,d,h] of screens){
    const foot=apron*(z-3.6)/2.4-rise
    for(let n=0;n<=56;n++){
      const a=x+(w-.1)*(n/56-.5)
      const thick=n%14===0
      box(a,foot+.88,z,thick ? .083:.032,1.76,thick ? .09:.032,blue)
      put('robe',a,foot+1.84,z,.087,.18,.087,blue)
    }
    for(const y of [.19,1.39,1.66])box(x,y+foot,z,w,.052,d,blue)
  }
  for(const piece of [...front,...blocks]){
    if(piece===font||piece[1]===-58.12)continue
    const [x,z,w,d,h]=piece
    box(x,h/2,z,w,h,d,h<2?ivory:stone)
    if(h<2)box(x,h,z,w+.12,.13,d+.12,gold)
  }
  for(const [x,w,h] of portals){
    box(x,(10+h)/2,-5.5,w,10-h,.56,stone)
    box(x,.009,-5.5,w,.018,1.04,ivory)
    for(const edge of [-6.02,-4.98])box(x,.012,edge,w,.022,.045,bronze)
    cornice(x,h+.37,-5.16,w+.83,.44)
    for(const k of sides){
      box(x+k*(w/2+.14),h/2,-5.14,.28,h,.31,ivory)
      box(x+k*(w/2-.024),h/2,-5.34,.048,h,.25,bronze)
      if(x)box(x+k*w*.27,h+.81,-5.11,w*.62,.12,.18,ivory,-k*.38)
    }
  }
  for(const [x,z,w] of posts){
    const high=z===0?13:z===-14.35?8.41:9.1
    if(w>1.5){box(x,high/2,z,w,high,w,stone);cornice(x,high,z,w,w);continue}
    round(x,high/2,z,w*.82,high,w*.82,ivory)
    for(const y of [.22,high-.94,high-.24])round(x,y,z,w,.22,w,stone)
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4
      bead(x+w*.42*Math.cos(a),high-.56,z+w*.42*Math.sin(a),w*.27,.73,w*.27,shadow)
    }
    cornice(x,high,z,w*1.18,w*1.18)
  }
  // Tetrastyle portico with a recessed tympanum and three acroteria.
  box(0,13.98,-2.66,14.28,1.83,6.88,stone)
  cornice(0,15,-2.66,14.86,7.12)
  const [a,f]=world(0,.81)
  signs.push({name:'BEATAE MARIAE VIRGINI LAVRETANAE',engraved:true,theme:{tint:'#786450'},
    plaque:floor+14,letterHeight:.52,projection:.05,front:{a,c:f,nx:s,nz:c,l:13.45}})
  for(let n=-18;n<=18;n++){
    const h=2.44*(1-Math.abs(n)/19)
    box(n*.39,15.22+h/2,-2.86,.4,h,6.65,shadow)
    if(Math.abs(n)<=10&&!(n%2))statue(n*.39,15.28,.7,h*.76)
  }
  for(const k of sides){
    box(3.65*k,16.58,-2.6,7.86,.4,7.2,ivory,-k*.32)
    statue(k*6,16.07,.18,1.94)
  }
  statue(0,18,.18,2.32)
  // Split both skins around each glazed opening. Never put a wall behind glass.
  function windows(x,z0,z1,y,h,count){
    const pitch=(z1-z0)/count
    for(let n=0;n<count;n++){
      const z=z0+pitch*(n+.5),w=pitch*.43
      for(const k of sides)box(x,y,z+k*(pitch+w)/4,.5,h,(pitch-w)/2,stone)
      const border=.095
      put('glass',x,y,z,.032,h-2*border,w-2*border,'#e0e9ec')
      for(const side of sides){
        put('jewel',x,y,z+side*(w-border)/2,.036,h,border,'#465899')
        put('jewel',x,y+side*(h-border)/2,z,.036,border,w-2*border,'#465899')
        box(x,y,z+side*w/2,.22,h,.061,bronze)
        box(x,y+side*h/2,z,.22,.064,w,bronze)
        box(x+side*.263,y-h/2-.052,z,.16,.101,w+.21,ivory)
      }
      for(const j of [-1,0,1]){
        box(x,y+j*h/4,z,.11,.036,w,bronze)
        box(x,y,z+j*w/4,.11,h,.032,bronze)
      }
    }
  }
  // Four overhead lights, fitted into the actual aisle roof instead of
  // laying glass on top of a solid deck. The southwest office stays closed.
  function chapel(k,z){
    const x=k*13.86,baptism=z===-11.65
    const office=baptism&&k<0
    const tint=baptism?'#b98951':k>0?'#4f566d':'#263b53'
    const bay=1.04
    for(const side of sides){
      box(x+side*1.665,9.97,z,1.25,.28,4.58,slate)
      box(x,9.97,z+side*1.665,2.08,.28,1.25,slate)
    }
    put('glass',x,9.99,z,2.08,.075,2.08,'#cee0e9')
    for(const n of [-1,0,1]){
      box(x+bay*n,10.08,z,.062,.09,2.15,bronze)
      box(x,10.08,z+bay*n,2.15,.09,.062,bronze)
    }
    if(office){
      // Former Chapelle de la Mort, now the reception office. No internal route.
      for(const side of sides){
        box(-11.41,1.52,z+side*.5,.065,3.04,.98,wood)
        box(-11.37,1.44,z+side*.17,.075,.27,.055,gold)
      }
      cornice(-11.4,3.25,z,.25,2.36)
      return
    }
    // Stepped annular vault. Open centre directly below the roof light.
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12
      for(let n=0;n<4;n++){
        const r=1.98-.31*n
        box(x+r*Math.sin(a),8.52+.37*n,z+r*Math.cos(a),
          r*.274,.42,.37,n===3||j%6===0?gold:tint,0,a)
      }
      for(const y of [7.92,8.14])box(x+2*Math.sin(a),y,z+2*Math.cos(a),.55,.12,.21,gold,0,a)
    }
    box(k*15.89,4.1,z,.08,7.9,4.36,tint)
    for(const y of [1.52,2,6.95,7.78])box(k*15.78,y,z,.12,.1,4.36,gold)
    for(let n=-2;n<=2;n++){
      const u=z+n*.82
      box(k*15.76,.83,u,.14,1.45,.8,baptism?wood:blue)
      box(k*15.74,4.57,u+.39,.13,4.93,.055,ivory)
      bead(k*15.69,4.65,u,.13,2.58,.65,[shadow,ivory,'#98534b',ivory,shadow][n+2])
      bead(k*15.68,6.07,u,.13,.44,.44,gold)
    }
    if(baptism){
      const [u,v]=font
      for(const [y,w,h] of [[.09,1.04,.18],[.47,.5,.78],[.83,.95,.16],[1,1.31,.25],[1.18,1.38,.08]])
        round(u,y,v,w,h,w,'#564030')
      for(let j=0;j<24;j++)bead(u+.64*Math.sin(j*Math.PI/12),1.12,v+.64*Math.cos(j*Math.PI/12),.14,.1,.14,shadow)
      put('robe',u,1.51,v,.29,.6,.29,bronze)
      bead(u,1.9,v,.17,.2,.17,bronze)
      box(u+.19,1.75,v,.35,.065,.065,bronze,1.02)
      box(11.65,6.9,z,.42,5.8,2.2,stone)
      for(const side of sides)box(11.38,2,z+side*1.17,.2,4,.17,gold)
    }else{
      for(const side of sides)round(k*14.92,3.45,z+side*1.32,.24,5.05,.24,ivory)
      cornice(k*14.94,6.03,z,.58,3.34)
      statue(k*15.05,1.11,z,2.28)
    }
  }
  // Sacristie des Messes on INHA sheet 8, bay position inferred. Delorme
  // window: cobalt, ruby and amber around a fanlight, no invented access.
  function assomption(){
    const x=-13.4,z=-58.6
    const red='#902742',azure='#294fb2',amber='#efa12b'
    for(const side of sides)box(x,5,z+side*3.43,.5,10,3.94,stone)
    box(x,1,z,.5,2,2.92,stone)
    box(x,9.16,z,.5,1.68,2.92,stone)
    for(let n=-5;n<=5;n++){
      const u=n*.265,r=Math.sqrt(1.46**2-u*u),v=z+u
      const fill=1.46-r
      box(x,8.32-fill/2,v,.5,fill+.002,.266,stone)
      put('jewel',x,6.86+r/2,v,.065,r,.264,Math.abs(n)>3?red:azure)
      put('jewel',x,6.84+r,v,.075,.085,.265,gold)
      for(let j=0;j<12;j++){
        const color=Math.abs(n)===5||j===11?red:Math.abs(n)===4||j===0?gold:
          Math.abs(n)>3-j*.24?amber:j<5?azure:j<9?red:ivory
        put('jewel',x,2.2025+j*.405,v,.065,.403,.264,color)
      }
    }
    for(const n of [-4.5,-1.5,1.5,4.5])box(x,4.43,z+n*.265,.13,4.86,.046,bronze)
    for(let n=0;n<=4;n++)box(x,2+1.215*n,z,.13,.046,2.92,bronze)
  }
  assomption()
  for(const k of sides){
    const x=k*16.2
    box(x,1.5,-31.2,.5,3,45.6,stone)
    windows(x,-44,-15,5.25,4.5,8)
    box(x,5.25,-49,.5,4.5,10,stone)
    box(x,5.25,-11.7,.5,4.5,6.6,stone)
    box(x,8.75,-31.2,.5,2.5,45.6,stone)
    cornice(x,9.67,-31.2,.66,45.65)
    box(k*8.91,9.97,-31.2,5.32,.28,45.6,slate)
    for(const [start,end] of [[8.4,9.36],[13.94,45.71],[50.29,54]])
      box(k*13.86,9.97,-(start+end)/2,4.58,.28,end-start,slate)
    for(const z of [-48,-11.65])chapel(k,z)
    box(k*6.25,10.88,-32,.5,3.5,53,stone)
    windows(k*6.25,-58.5,-5.5,14.42,3.58,9)
    box(k*6.25,16.8,-32,.5,1.2,53,stone)
    cornice(k*6.25,17.28,-32,.68,53)
    box(k*3.48,18.68,-32,7.55,.29,54,slate,-k*.355)
    box(k*14.6,5,-53,3.6,10,2,stone)
    if(k>0)box(k*13.4,5,-58.6,.5,10,10.8,stone)
    box(k*9.4,5,-64,8.4,10,.5,stone)
    box(k*10,10,-59,7.2,.32,10.5,slate)
    box(k*5.2,15,-55.5,.55,6,7,stone)
    // Alternate paintings and tall clear panes along the nave.
    for(let i=0;i<4;i++){
      const z=-58.5+(3+i)*53/9
      box(k*5.965,14.42,z,.06,3.3,3.02,blue)
      for(const side of sides){
        box(k*5.92,14.42+side*1.63,z,.08,.095,3.05,gold)
        box(k*5.92,14.42,z+side*1.48,.08,3.21,.095,gold)
      }
      for(let n=-1;n<=1;n++)bead(k*5.89,14.33,z+n*.73,.08,1.95,.65,n?shadow:ivory)
    }
    for(const z of altars){
      for(const side of sides)round(k*15.54,1.96,z+side*1.1,.15,1.85,.15,shadow)
      box(k*15.61,2.9,z,.68,.14,2.49,gold)
    }
  }
  for(const k of sides){
    box(k*6.71,11.53,-3.76,.48,3.12,3.5,stone)
    box(k*9.33,10,-6.94,6.17,.26,2.98,slate)
    box(k*5.2,11,-61.25,.55,2,5.5,stone)
  }
  for(const z of [-5.55,-58.5]){
    box(0,13.62,z,12.1,7.28,.5,stone)
    for(let n=-8;n<=8;n++){
      const h=2.64*(1-Math.abs(n)/9)
      box(n*.76,17.24+h/2,z,.77,h,.48,stone)
    }
  }
  // Apse and choir tower. The rear wings are closed shell volumes.
  for(let n=0;n<16;n++){
    const a=(n+.5)*Math.PI/16-Math.PI/2
    box(5.4*Math.sin(a),5,-64-5.4*Math.cos(a),1.12,10,.48,stone,0,-a)
  }
  round(0,10,-64,11,.35,11,slate)
  box(0,20.4,-56,9.5,2.6,9.5,stone)
  box(0,25.6,-56,8.65,8.6,8.65,stone)
  for(const y of [21.7,29.9,30.6])cornice(0,y,-56,9.42,9.42)
  for(const k of sides)for(const x of [-1.4,1.4]){
    box(x,25.78,-56+k*4.36,1.77,4.75,.15,blue)
    box(k*4.36,25.78,-56+x,.15,4.75,1.77,blue)
    for(let j=0;j<10;j++){
      box(x,23.64+j*.46,-56+k*4.45,1.8,.12,.23,slate)
      box(k*4.45,23.64+j*.46,-56+x,.23,.12,1.8,slate)
    }
  }
  put('robe',0,32,-56,10.9,2.6,10.9,slate)
  box(0,34,-56,.17,3.3,.17,bronze)
  box(0,34.6,-56,1.8,.17,.17,bronze)

  // Paris nave and oblique chancel views: two low nosings, a linen
  // altar table, a turned rail and the raised red sanctuary behind.
  for(const [x,z,w,d,h] of dais){
    box(x,h-.07,z,w,.14,d,ivory)
    box(x,h-.043,z+d/2+.003,w,.032,.012,shadow)
    for(const k of sides)box(x+k*(w/2-.012),h-.025,z,.03,.033,d,gold)
  }
  const [tx,tz,tw,td,th]=table
  box(tx,th-.067,tz,tw,.134,td,ivory)
  for(const k of sides){
    box(tx+k*(tw/2-.28),.795,tz,.28,1.03,.84,shadow)
    box(tx+k*(tw/2-.15),.86,tz,.028,1.16,td,ivory)
    box(tx+k*(tw/2-.15),.365,tz,.035,.04,td,gold)
    box(tx,th-.19,tz+k*td/2,tw,.145,.025,ivory)
  }
  const [rx,rz,rw,rd,rh]=rail
  box(rx,.36,rz,rw,.16,rd,wood)
  box(rx,rh-.063,rz,rw,.126,rd,wood)
  for(let i=0;i<36;i++){
    const x=rx+rw*((i+.5)/36-.5)
    round(x,.77,rz,.085,.72,.085,wood)
    bead(x,.69,rz,.159,.29,.159,shadow)
    for(const y of [.48,.92])round(x,y,rz,.13,.055,.13,gold)
  }
  // Closed choir behind the rail. No public walkway in the sacristies.
  for(let n=0;n<3;n++){
    const top=.28+.16*(n+1)
    box(0,top/2,-54.71-n*.18,9.65,top,5.55-n*.36,'#893830')
    box(0,top-.03,-51.93-n*.36,9.65,.023,.028,gold)
  }
  for(const k of sides){
    box(k*3.48,1.37,-52.64,2.1,1.33,.61,shadow)
    box(k*3.48,1.43,-52.31,1.84,.98,.09,ivory)
    box(k*3.48,1.43,-52.25,1.59,.79,.062,wood)
    box(k*3.48,1.43,-52.21,.48,.48,.033,gold,Math.PI/4)
    box(k*3.48,2.09,-52.64,2.28,.15,.78,stone)
  }
  // Gilt coffer grid, floral bosses, sanctuary arch and reredos.
  box(0,17.26,-32,12.2,.18,53,blue)
  for(let n=0;n<=5;n++)box((n-2.5)*2.4,17.04,-32,.19,.35,53,gold)
  for(let n=0;n<22;n++){
    const z=-6.7-n*2.4
    box(0,17.04,z+1.2,12,.35,.2,gold)
    for(let j=-2;j<=2;j++){
      const x=j*2.4
      for(const roll of [0,Math.PI/2])box(x,17,z,1.8,.22,.59,ivory,0,roll)
      round(x,16.85,z,.55,.23,.55,gold)
    }
  }
  for(const z of [-44,-51.8]){
    for(let n=0;n<24;n++){
      const a=(n+.5)*Math.PI/24
      const x=5.36*Math.cos(a),y=9.2+5.36*Math.sin(a)
      box(x,y,z,.8,1.45,1.75,ivory,a-Math.PI/2)
      box(x,y,z+.9,.79,.18,.09,gold,a-Math.PI/2)
      box(x,(y+17)/2,z,.75,17-y,1.15,stone)
    }
  }
  box(0,8.3,-58.12,9.96,14.2,.12,'#90483c')
  for(let n=-3;n<=3;n++){
    const y=11.5-.18*n*n
    bead(n*1.28,y,-57.95,1.18,3,.15,n%2?blue:shadow)
    bead(n*1.28,y+1.68,-57.92,.74,.74,.16,gold)
  }
  for(const k of sides){
    round(k*1.9,3.35,-57.3,.4,6.7,.4,stone)
    box(k*1.21,7.47,-57.3,2.63,.32,1,gold,-k*.39)
  }
  cornice(0,6.85,-57.3,4.95,1.1)
  box(0,4,-57.1,.14,3.4,.14,gold)
  box(0,4.62,-57.1,1.85,.14,.14,gold)
  // Entrance gallery seen on the return to the street. The instrument is
  // visible above the vestibule, not a second public floor.
  box(0,8.7,-10,12,.6,9,wood)
  box(0,9.31,-14.45,12,.7,.23,wood)
  for(const y of [8.42,8.97,9.64])box(0,y,-14.61,12,.074,.13,gold)
  for(const x of [-4.2,-1.4,1.4,4.2]){
    box(x,9.29,-14.58,2.55,.48,.052,shadow)
    box(x,9.29,-14.62,2.42,.38,.045,wood)
    bead(x,9.29,-14.66,.47,.26,.08,gold)
  }
  box(0,12.12,-13.48,7.68,5.04,1.95,wood)
  for(const x of [-3.75,-1.25,1.25,3.75]){
    box(x,12.07,-14.64,.42,4.76,.39,wood)
    for(const k of sides)box(x+k*.18,12.07,-14.85,.025,4.68,.055,gold)
    for(const y of [9.77,14.38])box(x,y,-14.64,.58,.14,.54,gold)
  }
  // Three pipe fields. Feet taper to the windchest beneath the mouths.
  for(const bank of [-1,0,1])for(let i=-4;i<=4;i++){
    const x=bank*2.5+i*.222
    const foot=10.36+.035*(bank?4+i*bank:Math.abs(i))
    round(x,(14.28+foot)/2,-14.63,.205,14.28-foot,.205,'#a9abb0')
    put('robe',x,(foot+9.75)/2,-14.63,.205,foot-9.75,.205,'#aaa8a1',Math.PI)
    box(x,foot+.05,-14.73,.131,.034,.015,blue)
  }
  for(const y of [14.5,14.73])box(0,y,-14.59,8.05,.13,.57,shadow)
  for(const k of sides)box(k*1.57,15.03,-14.67,3.34,.16,.28,gold,-k*.24)
  for(const [z,w,tint] of [[-14.7,1.24,gold],[-14.82,1.04,ivory]])bead(0,15.37,z,w,w,.22,tint)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(.437*Math.sin(a),15.37+.437*Math.cos(a),-14.94,.03,.085,.025,blue,-a)
  }
  round(0,6.5,-11.45,.039,3.85,.039,bronze)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a)
    box(x*.315,4.05,-11.45+z*.315,.655,.045,.055,gold,0,-a)
    round(x*.6,4.14,-11.45+z*.6,.092,.19,.092,gold)
    put('lamp',x*.6,4.32,-11.45+z*.6,.144,.258,.144,'#ffdf9d')
  }
  round(0,4.31,-11.45,.26,.89,.26,gold)

  // Chaire between nave columns. The paired runs are part of the
  // restricted pulpit furniture. No route onto the speaking platform.
  const p=pulpitZ
  box(5.95,2.94,p,.6,5.88,2.17,wood)
  for(const [y,w,h] of [[1.04,.35,.38],[1.61,.84,.84],[2.14,1.6,.28],
    [2.86,1.54,1.22],[3.51,1.69,.12],[5.84,2,.33],[6.08,2.14,.13]])
    round(5.32,y,p,w,h,w,wood)
  for(const y of [2.23,2.34,3.42,5.99])round(5.32,y,p,y>5?2.04:1.69,.05,y>5?2.04:1.69,gold)
  for(const k of sides){
    round(5.56,4.6,p+k*.79,.21,2.17,.21,bronze)
    for(let j=0;j<11;j++){
      const z=p+k*(2.75-j*.209),h=(j+1)*.205
      box(6.97,h/2,z,1.43,h,.211,wood)
      box(7.62,h+.44,z,.048,.88,.054,bronze)
      box(7.62,h+.9,z,.307,.09,.078,wood,.775,k*Math.PI/2)
    }
  }
  // Dark border and inset lozenges along the side circulation.
  for(const k of sides){
    for(const x of [8.06,9.76])box(k*x,.005,-31.55,.046,.009,40.5,blue)
    for(const z of [-15,-21,-27,-30,-36,-42,-48])
      box(k*8.91,.006,z,.306,.011,.306,blue,0,Math.PI/4)
    // Continue the coffer rhythm across the inner aisle up to the crossing.
    for(let i=0;i<=9;i++){
      const z=-14.97-i*3.2
      box(k*8.91,9.74,z,5.27,.154,.117,shadow)
      box(k*8.91,9.656,z,5.27,.024,.051,gold)
      if(i<9)round(k*8.91,9.713,z-1.6,.32,.18,.32,gold)
    }
    for(const x of [7.1,8.08,9.74,10.72])
      box(k*x,9.76,-29.37,.085,.12,28.8,shadow)
  }
  // Narrow paired inlaid runners follow the clear central route. The
  // transverse strip aligns with the break in the seat banks.
  for(const k of sides){
    box(k*1.02,.011,-30,.08,.02,29,shadow)
    box(k*3.31,.012,-30,.085,.021,4.48,shadow,0,Math.PI/2)
  }
  for(const [x,z,w,d] of seats){
    // Rush seats and narrow open backs share a single sit span per row.
    const count=Math.round(w/.4875)
    for(let i=0;i<count;i++){
      const a=x-w/2+(i+.5)*w/count
      box(a,.454,z,.45,.073,d-.06,'#cba979')
      box(a,.834,z+.207,.46,.096,.042,wood)
      box(a,.685,z+.207,.445,.046,.042,wood)
      for(const k of sides){
        box(a+k*.201,.443,z+.207,.041,.886,.043,wood)
        box(a+k*.201,.211,z-.184,.04,.422,.04,wood)
      }
    }
    if(origin){
      const [u,v]=world(x,z)
      const m=new T.Matrix4().makeRotationY(angle+Math.PI)
      m.scale(new T.Vector3(w/2.78,1,1)).setPosition(u,floor,v)
      addBench(parent,m,origin)
    }
  }
  for(const [x,y,z] of lamps.slice(0,4)){
    const sign=Math.sign(x)
    bead(sign*4.51,y-.56,z,.17,.53,.37,gold)
    box(x+sign*.236,y-.56,z,.51,.084,.084,bronze)
    bead(x,y-.56,z,.19,.24,.19,gold)
    for(const k of [-1,0,1]){
      box(x,y-.37,z+k*.141,.53,.046,.046,gold,-k*.89+Math.PI/2,Math.PI/2)
      round(x,y-.158,z+k*.284,.162,.126,.162,gold)
      put('lamp',x,y,z+k*.284,.217,.273,.217,'#ffdc94')
    }
  }
  for(const [x,y,z] of votives){
    for(const n of [-1,0,1]){
      round(x,y-.1,z+n*.14,.086,.22,.086,ivory)
      put('lamp',x,y+.05,z+n*.14,.08,.145,.08,'#ffb764')
    }
  }
  // One local batch per primitive. Metre-space grain, mortar and diffuse
  // falloff use the same local transforms as the choir fixtures and chapel votives.
  for(const [kind,rows] of batches){
    const glass=kind==='glass'||kind==='jewel',lit=kind==='lamp'
    const geometry=kind==='shaft'?new T.CylinderGeometry(.47,.5,1,16):
      kind==='robe'?new T.CylinderGeometry(.23,.5,1,8):
      lit||kind==='orb'?new T.SphereGeometry(.5,10,7):new T.BoxGeometry()
    const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:kind==='jewel' ? .73 : .36,depthWrite:false,shininess:80}):
      lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
    if(lit)mat.onBeforeRender=()=>mat.color.setScalar(.87+(night?.value??0)*1.8)
    if(!lit&&!glass){
      mat.customProgramCacheKey=()=> 'lorette-v3'
      mat.onBeforeCompile=shader=>{
        shader.uniforms.dusk=night
        shader.uniforms.candles={value:[...lamps,...votives].map(p=>new T.Vector3(...p))}
        shader.vertexShader='varying vec3 sitePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nsitePos=(instanceMatrix*vec4(position,1.)).xyz;')
        shader.fragmentShader='varying vec3 sitePos; uniform vec3 candles[8]; uniform float dusk;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',`#include <color_fragment>
            float vein=sitePos.x+sitePos.z*.49+sin(sitePos.y*7.)*.11;
            diffuseColor.rgb*=1.+.035*sin(vein*27.)+.018*cos(vein*51.);
            float joint=abs(fract(sitePos.y*2.1)-.5);
            diffuseColor.rgb*=.91+.09*smoothstep(0.,.025+fwidth(joint),joint);`)
          .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
            for(int i=0;i<8;i++){
              vec3 delta=sitePos-candles[i];
              float r=dot(delta,delta);
              reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.64,.28)
                *(i<5?mix(.65,11.,dusk):mix(.24,1.42,dusk))*max(0.,1.-r/(i<5?135.:10.))/(1.+r);
            }`)
      }
    }
    const mesh=new T.InstancedMesh(geometry,mat,rows.length),pose=new T.Object3D()
    const [u,v]=world(0,0)
    mesh.position.set(u,floor,v)
    mesh.rotation.y=angle
    mesh.userData.components=rows.map(([x,y,z,w,h,d,tint,roll,yaw],n)=>{
      pose.position.set(x,y,z)
      pose.rotation.set(0,yaw,roll)
      pose.scale.set(w,h,d)
      pose.updateMatrix()
      mesh.setMatrixAt(n,pose.matrix)
      mesh.setColorAt(n,new T.Color(tint))
      return {id:id+'/1/'+kind+'/'+n,glass,lightSource:lit}
    })
    mesh.addEventListener('dispose',()=>{geometry.dispose();mat.dispose()})
    parent.add(mesh)
  }
}
