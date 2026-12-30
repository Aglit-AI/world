// map-ref: q28453454-madison-avenue
// OSM contributors, way 295242013. Local +z faces Madison, +x faces E 73rd.
// PACA restoration photos (2009 project), Prudon exterior. Estimated sections,
// gallery access and pew spacing. Excludes the connected parish house and chapel.
import {G} from '../../../../core.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {addBench} from '../../benches.js'
import {buildCirculation} from '../../../../maps/submaps/buildCirculation.js'
import {installLifts} from '../libraryLifts.js'

const id='q28453454-madison',name='Madison Avenue Presbyterian Church'
const oak='#683923',walnut='#44261f',gold='#bd9353',cream='#e3d0b2',lime='#c9b69f'
const slate='#485460',iron='#353239',rise=4.2
const room=(x,z,w,d,name,kind='room')=>({x,z,w,d,name,kind})
function level(upper){
  const other=upper?'1':'2'
  const stairs={id:'gallery-stair',kind:'stairs',x:-8.42,z:upper?-3.5:-12.9,to:[other]}
  if(!upper)stairs.flights=[{to:other,runs:[[-8.42,-12,-8.42,-4.4,2,rise,25]]}]
  const lift={id:'gallery-lift',kind:'lift',x:8.42,z:-4.6,liftDir:-1,shaftClear:true,to:[other]}
  return {building:id,id:upper?'2':'1',revision:upper?1:2,floorLabel:upper?'F2':'F1',y:upper?rise:0,
    features:[stairs,lift,...upper?[]:[{kind:'exit',id:'madison',name:'Madison Avenue',x:0,z:0,outdoors:true,to:[]}]],
    rooms:upper?[room(-10,-4.4,20.6,3.2,'Gallery'),room(-10,-22,3.6,17.6,''),room(6.4,-22,4.2,17.6,'')]:
      [room(-10,-4,20.6,4,'','hall'),room(-10,-22,20.6,18,'Sanctuary'),room(-10,-28.6,20.6,6.6,'Chancel')],
    doors:upper?[[8.42,-4.6,1.56,0]]:[[0,0,3.36,0],[0,-4,3.36,0],[8.42,-4.6,1.56,0]],
    furniture:[],windows:[],footprints:[]}
}

export function apply(data,frame,key,i,j){
  if(i!==4825||j!==6156)return
  const [X,Z]=frame.position(40.77249,-73.964489)
  const near=([x,z],u,v)=>Math.hypot(x-X-u,z-Z-v)<.78
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.authored||h.campusArt||h.part||h.lift||h.model||h.profile||h.residence||h.tiered||
      Math.hypot(h.x-X,h.z-Z)>14||h.rim?.length!==1)continue
    const r=h.rim[0]
    if(![[2.8,14.9],[-21.2,1.4],[-11.3,-17.2],[13.2,-3.6]].every(p=>r.some(q=>near(q,...p))))continue
    const n=r.findIndex((p,k)=>near(p,-19.9,-3.6)&&near(r[(k+1)%r.length],-14,-14))
    if(n<0)continue
    const [x,z]=r[n],[u,v]=r[(n+1)%r.length]
    const yaw=-Math.atan2(z-v,x-u)
    const door={x:(x+u)/2,z:(z+v)/2,normal:yaw,primary:true,length:3.36}
    const art=church(door,yaw)
    Object.assign(h,{name,height:12.55,shape:'flat',pitched:false,tile:slate,anchor:door,campusArt:art})
    return
  }
}

function church(door,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[door.x+x*c+z*s,door.z-x*s+z*c]
  const local=(x,z)=>[(x-door.x)*c-(z-door.z)*s,(x-door.x)*s+(z-door.z)*c]
  const plans=[level(false),level(true)],rows=[],obstacles=[],glass=[],seats=[],faces=[]
  function box(x,y,z,w,h,d,t,solid=false){
    const p={x,y,z,w,h,d,t}
    rows.push(p)
    if(solid)obstacles.push(p)
  }
  const wall=(x,y,z,w,h,d,t)=>box(x,y+h/2,z,w,h,d,t,true)
  function pane(x,y,z,w,h,d,kind){
    const p={x,y,z,w,h,d,kind}
    glass.push(p);obstacles.push(p)
  }
  function slab(x,y,z,w,d){box(x,y-.092,z,w,.184,d,oak,true)}
  const circulation=buildCirculation(plans,{slab,wall,covered:(_,p)=>p.kind!=='stairs'})
  // Sanctuary and narthex. Keep an uninterrupted centre aisle through both portals.
  box(.33,-.1,-14.95,20.7,.2,27.5,cream)
  box(0,-.1,-.6,12,.2,1.2,cream)
  for(let k=0;k<4;k++)for(let j=-5;j<5;j++)
    box(j+ .5,.005,-k-.5,.987,.018,.985,(k+j)%2?slate:'#596778')
  for(const side of [-1,1]){
    wall(side*3.84,0,-.2,4.32,4.8,.4,lime)
    wall(side*6,0,-.63,.26,12.6,1.28,lime)
    const width=side<0?4.1:4.85
    wall(side*(6+width/2),0,-1.29,width,12.6,.38,lime)
    wall(side*1.74,0,-.03,.16,3.35,.28,iron)
    box(side*1.79,1.52,-1.06,.15,3,1.75,oak,true)
    for(let j=0;j<5;j++)box(side*1.703,1.52,-.44-j*.31,.045,2.65,.06,walnut)
    for(let j=0;j<3;j++){
      box(side*(1.88+j*.18),2.04,.09,.135,4.08,.36,lime)
      box(side*(1.88+j*.18),.29,.11,.17,.58,.52,'#a59482')
    }
    box(side*2.55,2.35,.31,.31,.64,.34,iron)
    box(side*2.55,2.36,.43,.23,.45,.19,LANTERN)
    wall(side*3.96,0,-4,4.56,.83,.18,oak)
    wall(side*3.96,2.94,-4,4.56,1.26,.18,oak)
    pane(side*3.96,1.885,-4,4.56,2.11,.035,'clear')
    for(let k=0;k<5;k++)box(side*(1.69+1.12*k),1.92,-4,.105,3.84,.22,oak)
    // PACA, restored main entrance. Open glass pair seen from the narthex.
    const leaf=side*1.69
    pane(leaf,1.47,-3.24,.036,2.9,1.48,'clear')
    for(const y of [.055,2.885])box(leaf,y,-3.24,.066,.07,1.48,iron)
    for(const z of [-3.95,-2.53])box(leaf,1.47,z,.048,2.84,.04,iron)
    for(const face of [-1,1]){
      box(leaf+face*.075,1.15,-2.72,.032,.54,.035,walnut)
      for(const y of [.9,1.4])box(leaf+face*.045,y,-2.72,.09,.032,.035,gold)
    }
    // Match the projection of the paired pulls on both sides of the glass.
    obstacles.push({x:leaf,y:1.15,z:-2.72,w:.184,h:.57,d:.035})
    box(side*1.05,.006,-12.02,.081,.012,15.96,'#365452')
    wall(side*6.08,0,-2.6,.18,4.1,2.68,oak)
    for(let j=0;j<4;j++)box(side*5.72,4+j*2.6,.18,.54,.23,.69,cream)
  }
  // Flush stone threshold and pale marble between the dark aisle inlays.
  box(0,.007,-4,3.32,.014,.15,'#365452')
  for(let j=0;j<16;j++)for(const side of [-1,1])
    box(side*.504,.005,-4.565-j*.995,1.004,.01,.989,(j+(side>0?1:0))%3?'#eadac2':'#e5d4bb')
  wall(0,3.46,-.2,3.36,1.34,.4,lime)
  pane(0,3.23,-.17,3.36,.46,.03,'clear')
  wall(0,2.94,-4,3.36,1.26,.19,oak)
  // Recessed west lancet and stone archivolts, fitted as open strips.
  for(const sign of [-1,1])wall(sign*4.64,4.8,-.22,2.72,7.78,.44,lime)
  for(let k=-16;k<=16;k++){
    const x=k*.198,top=12.24-3.2*Math.pow(Math.abs(x)/3.27,1.55)
    pane(x,(top+4.8)/2,-.42,.199,top-4.8,.035,'leaded')
    wall(x,top,-.22,.2,12.6-top,.44,lime)
    box(x,top,.11,.216,.34,.32,cream)
    if(k%5===0)box(x,(top+4.8)/2,-.31,.129,top-4.8,.25,lime)
  }
  for(let j=0;j<10;j++)box(0,5+j*.405,-.39,6.5,.034,.08,iron)
  for(let k=-9;k<=9;k++)box(k*.194,3.75-.0039*k*k,.12,.2,.34,.53,cream)
  // South aisle, paired levels of leaded windows beneath one relieving arch.
  wall(-10.02,0,-14.95,.36,12.55,27.56,lime)
  wall(.3,0,-28.62,20.95,12.55,.48,oak)
  wall(10.59,0,-3.77,.45,12.55,5.3,lime)
  wall(10.59,0,-27.52,.45,12.55,2.4,lime)
  for(let i=0;i<4;i++){
    const z=-8.88-i*5
    for(const a of [-1,1])wall(10.59,0,z+a*2.1,.45,12.55,.8,lime)
    wall(10.59,0,z,.45,1.1,3.4,lime)
    wall(10.59,3.53,z,.45,1.44,3.4,lime)
    wall(10.59,9.05,z,.45,3.5,3.4,lime)
    pane(10.59,2.315,z,.035,2.43,3.4,'leaded')
    pane(10.59,7.01,z,.035,4.08,3.4,'leaded')
    for(const a of [-.56,.56])box(10.6,5.1,z+a,.46,8,.116,cream)
    for(let j=0;j<16;j++)box(10.59,1.19+j*.49,z,.08,.037,3.4,iron)
    for(let j=-6;j<=6;j++)box(10.59,5.1,z+j*.25,.075,8,.03,iron)
    for(let j=-8;j<=8;j++)box(10.86,9.38-.019*j*j,z+j*.208,.25,.32,.22,cream)
    box(10.88,5.47,z-2.39,.57,10.94,.53,lime)
    for(const y of [.43,1,3.78,10.8,12.39])box(10.85,y,z,.21,.16,5.02,cream)
  }
  // Steep slate roof and bell tower. Recessed belfry shadows are not glass.
  for(const side of [-1,1]){
    faces.push([[0,19.8,.04],[side*6.18,12.5,.04],[side*6.18,12.5,-28.7],[0,19.8,-28.7],slate])
    for(let i=0;i<27;i++)box(side*(i+.5)*.228,19.68-i*.27,-.11,.24,.33,.42,lime)
    for(let k=0;k<5;k++)box(side*5.57,6.3,-.46-k*6.72,.55,12.6,.76,lime)
  }
  faces.push([[-6.18,12.5,.04],[6.18,12.5,.04],[0,19.8,.04],lime])
  faces.push([[-6.18,12.5,-28.7],[0,19.8,-28.7],[6.18,12.5,-28.7],lime])
  box(0,19.81,-14.36,.22,.22,29,iron)
  const tx=8.42,tz=-3.82
  box(tx,16.45,tz,4.93,7.85,5.15,lime)
  for(const y of [12.65,19.73,20.36,25.14])box(tx,y,tz,5.23,.31,5.48,cream)
  for(let k=0;k<5;k++)box(tx,20.7+k*.87,tz,4.17,.9,4.24,'#413831')
  for(let i=0;i<13;i++){
    box(tx,20.75+i*.31,tz+2.21,3.44,.105,.17,iron)
    box(tx+2.19,20.75+i*.31,tz,.17,.105,3.44,iron)
  }
  function needle(x,z,y,r,h){
    const ring=Array.from({length:8},(_,i)=>[x+r*Math.sin(i*Math.PI/4),y,z+r*Math.cos(i*Math.PI/4)])
    ring.forEach((p,i)=>faces.push([p,ring[(i+1)%8],[x,y+h,z],i%2?cream:lime]))
    box(x,y+h+.18,z,.1,.52,.1,iron)
  }
  needle(tx,tz,25.23,2.51,8.85)
  for(const a of [-1,1])for(const b of [-1,1]){
    box(tx+a*2.06,22.66,tz+b*2.15,.89,5.14,.89,lime)
    needle(tx+a*2.06,tz+b*2.15,25.2,.72,4.48)
  }
  // Gallery landing around the stair and lift openings.
  slab(-1.66,rise,-2.81,16.64,3.18)
  slab(-6.92,rise,-8.2,1.04,7.6)
  slab(-8.18,rise,-17,3.6,10)
  wall(-8.48,rise,-12.08,2.18,1,.12,oak)
  slab(8.49,rise,-13.31,4.18,17.38)
  slab(6.76,rise,-2.91,.31,3.39)
  wall(0,rise,-4.43,9.86,1,.15,oak)
  for(const sign of [-1,1]){
    wall(sign*6.45,rise,-14.05,.16,1,15.82,oak)
    box(sign*6.45,rise+1,-14.05,.24,.08,15.82,gold)
    for(let k=0;k<5;k++){
      const z=-6.26-k*3.82
      wall(sign*6.46,0,z,.36,11.7,.36,oak)
      for(const y of [.32,3.88,9.1,11.45])box(sign*6.46,y,z,.63,.28,.63,gold)
    }
    slab(sign*5.74,rise,-5.28,1.51,1.81)
    wall(sign*4.98,rise,-5.28,.14,1,1.81,oak)
    wall(sign*5.74,rise,-6.17,1.51,1,.14,oak)
    wall(sign*8.4,rise,-21.92,3.91,1,.16,oak)
  }
  // Fixed rails along both sides of the stair, preserving both landings.
  for(const x of [-9.52,-7.32])for(let k=0;k<25;k++){
    const h=rise*(k+1)/25,z=-12+(k+.5)*7.6/25
    wall(x,h-.18,z,.11,1.14,.31,oak)
    box(x,h+1,z,.16,.09,.33,gold)
  }
  // Maple floorboards, upholstered pews and three aisles.
  function pew(x,y,z,w){
    box(x,y+.46,z,w,.13,.49,'#753f37')
    box(x,y+.63,z+.25,w,.63,.089,oak,true)
    box(x,y+.97,z+.25,w,.06,.129,walnut)
    for(const side of [-1,1])box(x+side*(w/2-.06),y+.45,z,.12,.9,.61,oak)
    seats.push([x,y,z,w])
    plans[y===rise?1:0].furniture.push([x,z,w,.61])
  }
  for(const sign of [-1,1]){
    for(let k=0;k<13;k++)box(sign*(1.27+.309*k),.009,-13,.302,.024,13.82,k%2?'#a6754f':'#bd8a68')
    for(let k=0;k<11;k++)pew(sign*3.1,0,-6.84-k*1.22,3.97)
    for(let k=0;k<6;k++)pew(sign*8.45,rise,-13.54-k*1.24,2.28)
    pew(sign*3.18,rise,-2.45,3.68)
    for(let k=0;k<4;k++){
      const z=-6.4-k*4.61
      box(sign*4.51,9.16,z,.055,6.67,.055,iron)
      for(const y of [5.94,6.32])box(sign*4.51,y,z,.91,.074,.91,gold)
      for(const a of [-1,1])for(const b of [-1,1])
        box(sign*4.51+a*.31,6.14,z+b*.31,.18,.3,.18,LANTERN)
      box(sign*3.29,11.92,z,6.62,.32,.26,oak)
      for(let i=0;i<10;i++)box(sign*(6.31-.3*i),9.65+Math.sqrt(i)*.74,z,.44,.43,.28,oak)
    }
    for(let j=0;j<12;j++){
      const x=sign*(2.57+j*.227),h=2.35+j*.34
      box(x,4.1+h/2,-27.8,.197,h,.28,'#b8b4a7')
      box(x,4.43,-27.65,.14,.108,.033,iron)
    }
    for(let k=0;k<4;k++)pew(sign*3.96,.465,-24.25-k*.91,2.93)
    for(let k=0;k<4;k++)box(sign*(.29+k*.59),7,-28.17,.09,10,.21,gold)
  }
  for(let i=0;i<14;i++)box((i-6.5)*1.43,1.92,-28.29,1.31,3.75,.25,walnut)
  box(0,7.28,-28.34,4.88,9.85,.1,cream)
  box(0,8.26,-28.14,.145,4.89,.19,gold)
  box(0,9.2,-28.14,2.41,.14,.19,gold)
  for(let k=0;k<3;k++)wall(0,0,-24.57-k*.21,11-k*.45,.155*(k+1),6.64-k*.42,cream)
  wall(0,.465,-23.63,2.91,.95,.87,oak)
  box(0,1.47,-23.63,3.23,.12,1.1,'#faf0dd')
  wall(0,0,-20.03,.49,.96,.49,'#365452')
  box(0,1.01,-20.03,.87,.18,.87,'#284948')
  for(const x of [-4.3,4.3]){
    box(x,3.58,-2,.06,.91,.06,iron)
    box(x,3.14,-2,.53,.24,.53,LANTERN)
  }
  for(const side of [-1,1])for(let k=0;k<4;k++)box(side*(2.65+k*.96),-.053,.92,.947,.1,1.84,'#b3a99c')
  for(const sign of [-1,1])for(let k=0;k<9;k++)
    box(sign*(3.51+.73*k),.54,sign>0?1.56:1.29,.048,1.13,.048,iron)
  for(const sign of [-1,1])box(sign*6.43,1.05,sign>0?1.56:1.29,5.94,.068,.074,iron)
  let base,offset,ground,store,solid,lifts
  const feet=()=>G.player?.pos?.y-(base+offset.y)
  const contact=p=>{
    const [x,z]=world(p.x,p.z)
    return store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,
      base+offset.y+p.y-p.h/2,base+offset.y+p.y+p.h/2,'wall'))
  }
  function gallery(x,z){
    return z>=-22&&z<=-1.2&&(z>=-4.4||Math.abs(x)>6.43||z>=-6.15&&Math.abs(x)>4.97)&&
      !(z< -4.4&&z> -12&&x< -7.38)&&!(x>6.92&&z> -4.6)
  }
  const inside=(x,z)=>x> -10.1&&x<10.81&&z> -28.8&&z<(Math.abs(x)<6?0:-1.1)
  return {id,door,entryId:id+'-door',approach:8,splitContact:()=>true,wall(){},
    interior(h,k){
      base=h.base;offset=k.offset;ground=k.ground;store=k.store;solid=k.solid
      h.doors.push({...door,y:base})
      if(!store)return
      for(const p of obstacles)contact(p)
      const [x,z]=world(8.42,-3.82)
      store.add(solid(offset.x+x,offset.z+z,2.48,2.56,yaw,offset.y+base+12.48,offset.y+base+25.2,'roof'))
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(!inside(x,z)||!offset)return false
      const y=feet()
      return obstacles.some(p=>p.y-p.h/2<y+1.18&&p.y+p.h/2>y+.35&&
        Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
    },
    tickEntry(X,Z){
      if(!lifts||!G.player?.pos)return
      const [x,z]=local(X,Z)
      lifts.tick(x,z,feet(),inside(x,z))
    },
    walkAt(X,Z){
      if(!offset)return
      const [x,z]=local(X,Z)
      if(Math.abs(x)<2.6&&z>=0&&z<2.1)return base+(ground(X,Z)-base)*z/2.1
      if(!inside(x,z))return
      const y=feet()
      return base+(lifts?.surface(x,z,null,y)??circulation.surface(x,z,y)??(y>rise-1.1&&gallery(x,z)?rise:0))
    },
    mapAt(X,Z,y){
      const [x,z]=local(X,Z)
      if(!inside(x,z)||y<-.6||y>rise+2.1)return
      const upper=y>rise/2
      return {name,plans,id:upper?'2':'1',room:upper?'Gallery':z< -22?'Chancel':'Sanctuary',
        x,z,planAngle:-yaw,circulation,liftStops:lifts?.stops(),obstacles:obstacles
          .filter(p=>p.y+p.h/2>(upper?rise:0)+.29&&p.y-p.h/2<(upper?rise:0)+1.15)
          .map(p=>[p.x,0,p.z,p.w,p.h,p.d])}
    },
    drawElevation(h,k){
      if(k.i!==0)return true
      const {T,parent}=k
      const draw=(a,y,b,w,height,d,color)=>{
        const [x,z]=world(a,b)
        k.box(x,k.base+y,z,w,height,d,yaw,color)
      }
      for(const p of rows)draw(p.x,p.y,p.z,p.w,p.h,p.d,p.t)
      if(ground)for(let j=-3;j<3;j++){
        const pt=(x,z)=>{
          const [a,b]=world(x,z)
          return [a,k.base+.02+(ground(a,b)-k.base)*z/2.1,b]
        }
        const x=j*.72
        k.tri(pt(x,0),pt(x,2.1),pt(x+.72,2.1),lime)
        k.tri(pt(x,0),pt(x+.72,2.1),pt(x+.72,0),lime)
      }
      for(const face of faces){
        const t=face.at(-1)
        const [a,b,c,d]=face.slice(0,-1).map(([x,y,z])=>{
          const [u,v]=world(x,z)
          return [u,k.base+y,v]
        })
        if(d&&face[1][0]<0){k.tri(a,c,b,t);k.tri(a,d,c,t)}
        else{k.tri(a,b,c,t);if(d)k.tri(a,c,d,t)}
      }
      const root=new T.Group()
      root.position.set(door.x,k.base,door.z);root.rotation.y=yaw
      parent.add(root)
      for(const kind of ['clear','leaded']){
        const list=glass.filter(p=>p.kind===kind)
        const mat=new T.MeshStandardMaterial({transparent:true,opacity:kind==='clear'?.19:.46,
          color:kind==='clear'?0xdbe9ea:0x839d99,depthWrite:false,roughness:.24})
        const batch=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length)
        batch.userData={glass:true,kind,lightSource:false,component:id+'-'+kind}
        list.forEach((p,i)=>batch.setMatrixAt(i,new T.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z)))
        batch.addEventListener('dispose',()=>{batch.geometry.dispose();mat.dispose()})
        root.add(batch)
      }
      if(!store||!offset)return true
      for(const [a,y,b,w] of seats){
        const [x,z]=world(a,b)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI)
          .scale(new T.Vector3(w/2.78,1,1)).setPosition(x,k.base+y,z),offset)
      }
      const hardware=installLifts({T,root,base:base+offset.y,plans,zone(){},box:draw,
        wall(x,y,z,w,h,d,t){
          draw(x,y+h/2,z,w,h,d,t)
          contact({x,y:y+h/2,z,w,h,d})
        },liftBanks:[{id:'gallery-lift',xs:[8.42],z:-4.6,dir:-1,levels:['1','2']}]})
      hardware.bind((x,z)=>contact({x,z,y:3.8,w:1.56,h:8,d:.15}))
      lifts=hardware
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        hardware.dispose()
        if(lifts===hardware)lifts=null
      })
      return true
    }}
}
