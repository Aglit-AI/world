// map-ref: sanjusangendo-1 | Rengeo-in, Kyoto | 2026-12-28
// https://www.sanjusangendo.jp/precincts/ and official north-left map:
// https://www.sanjusangendo.jp/wp-content/themes/33hp/assets/images/precincts/list/map-img.svg
// https://www.sanjusangendo.jp/visit/ : ramps, Fumonkaku ticket opening
// and open shoe bays (visit/price-img01.jpg and price-img02.jpg).
// https://www.sanjusangendo.jp/precincts/mainhall/ : east view, 1266 hall,
// 120 x 22 x 16 m, tile hip-and-gable, paired beams, horizontal boards.
// https://www2.lighting-daiko.co.jp/case/public/case156.html LED arrangement.
// https://www.yomurashamrock.me/entry/2022/09/26/155937 Fumonkaku, 2022.
// https://miho58.com/kyoto-sanjyusangendo-16731 shoes, passage.
// https://plaza.rakuten.co.jp/asobikokoro2/diary/201701240001-amp/
// 2017 account: public northeast access, not the ceremonial east gate.
// OSM contributors ODbL 99185525, 99185523, 99185529, approaches
// 614146962/3 and 614146970, OpenFreeMap 20261220 z14/14371/6490.
// No measured circulation sheet or Street View. North shoe-bay alignment,
// connector, individual lane, pitch, grade, seating and fixtures estimated.
// Public-hours open portals as photographed. No access to the inner altar,
// offices, group facilities, gardens beyond this path or special-event doors.
// Figures are original schematic gilded forms, not individual survey records.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='sanjusangendo',name='三十三間堂',angle=-Math.atan(.034)
const c=Math.cos(angle),s=Math.sin(angle)
const timber='#623e2e',oak='#b17a4e',iron='#342c29',red='#893b2d',stone='#b6b1a4'
const paper='#f5e6c5',tile='#4b5054',gold='#dca54d',sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6490)return
  const [ox,oz]=frame.position(34.9882,135.77175)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const checks=[
    [[-11.41,-23.89],[12.1,-24.2],[17.63,23.08],[17.66,52.92],[13.44,101.5],[-11.07,101.36]],
    [[-24.15,-38.13],[-23.74,-11.72],[-13.5,-27.73],[2.67,-27.79],[2.54,-45.89]],
    [[-13.6,-59.53],[4.49,-60.63],[43.75,-59.03],[43.71,-45.82],[-13.56,-43.87]]
  ]
  const found=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-ox,b.z-oz)>120)continue
    const rim=b.rim[0].map(p=>local(...p))
    const k=checks.findIndex(row=>row.every(([u,v])=>rim.some(([x,z])=>Math.hypot(x-u,z-v)<1.15)))
    if(k<0)continue
    if(found[k]||b.authored||b.protected||b.profile||b.campusArt||b.model||b.lift||
      b.entryId||b.draw||b.residence||b.tiered)return
    found[k]=b
  }
  const [main,entry,gate]=found
  if(!main||!entry||!gate)return
  // Only join the two north-end outlines at the covered ramp. The open
  // court east of the shoe room remains outside both the slab and the map.
  const shell=[[-11.4,-15.58],[-14.55,-15.46],[-14.91,-11.53],[-23.74,-11.72],
    [-24.15,-38.13],[-22.68,-38.18],[-22.91,-45.02],[-16.04,-44.77],
    [-15.95,-56.51],[-17.91,-56.45],[-17.49,-58.42],[-13.57,-58.55],
    [-13.56,-43.87],[-4.24,-43.7],[-4.31,-45.66],[2.6,-45.8],[2.6,-27.8],
    [2.2,-27.8],[2.2,-24],[12.1,-24.2],[12.25,23.26],[17.63,23.08],
    [17.66,52.92],[13.26,53.07],[13.44,101.5],[-11.07,101.36]].map(p=>world(...p))
  const art=build(world,local,false),ticket=build(world,local,true)
  for(const cell of data.cells.values())if(cell.houses.includes(entry))
    cell.houses=cell.houses.filter(b=>b!==entry)
  main.rim=[shell,...main.rim.slice(1),...entry.rim.slice(1)]
  for(const [b,owner,h,label] of [[main,art,16,name],[gate,ticket,6.4,'普門閣']])
    Object.assign(b,handmade,{campusArt:owner,anchor:owner.door,name:label,height:h,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:timber,tile})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||ticket.paved(x,z)||!!prior?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&!ticket.paved(x,z,r)&&fits(x,z,r)
}

function build(world,local,gate){
  const key=gate?id+'-fumonkaku':id
  const [dx,dz]=gate?world(7,-60.6):world(2.6,-36)
  const door={x:dx,z:dz,length:3,normal:angle+(gate?Math.PI:Math.PI/2),primary:true}
  const pieces=[],hits=[],seats=[],lights=[],slabs=[]
  const rooms=gate?[]:[
    {id:'shoes',name:'玄関',kind:'hall',x:-6,z:-42,w:8.6,d:9},
    {id:'ramp',name:'渡り廊下',kind:'passage',x:-2.2,z:-33,w:4.4,d:12},
    {id:'hall',name:'本堂',kind:'hall',x:-10,z:-21,w:22,d:120}
  ]
  // As on the temple precinct sheet, north is left and east is up.
  // Rotate all floor data together. The survey, streaming bounds and
  // collision remain in their original axes. Keep the marker in a lane.
  const sheetRooms=rooms.map(r=>({...r,x:r.z,z:-r.x-r.w,w:r.d,d:r.w,
    labelAt:r.id==='hall'?[39,-9.65]:[r.z+r.d/2,-r.x-r.w/2]}))
  const plan={building:id,id:'1',floorLabel:'1F',revision:2,y:0,partial:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    source:'https://www.sanjusangendo.jp/precincts/',rooms:sheetRooms,
    doors:[[-36,-2.6,3,0],[-33,0,0,4.06],[-21,0,0,4.06]],
    features:[{id:id+'-court',name:'玄関',kind:'exit',x:-36,z:-2.6,outdoors:true,publicEntry:true,to:[]}],
    furniture:[],footprints:[],windows:[]}
  const plans=[plan],obstacles=[]
  const roomAt=(x,z,p=0)=>rooms.find(r=>x>=r.x-p&&x<=r.x+r.w+p&&z>=r.z-p&&z<=r.z+r.d+p)
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const bounds=gate?undefined:{minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  const deck=z=>gate?0:Math.max(0,Math.min(1,(z+33)/12))*.96
  function box(x,y,z,w,h,d,color,solid=false,tilt=0,roll=0){
    const part=[x,y,z,w,h,d,color,tilt,roll]
    pieces.push(part)
    if(solid)hits.push(part)
  }
  function wall(x,z,w,d,h,color,base=0){box(x,base+h/2,z,w,h,d,color,true)}
  function bench(x,z){
    seats.push([x,z])
    box(x,.43,z,2.4,.09,.47,oak,true)
    for(const k of sides)box(x+k*.85,.1925,z,.13,.385,.4,timber)
  }
  function lamp(x,y,z){
    lights.push([x,y,z])
    box(x,y+.09,z,.43,.16,.45,iron)
  }
  function slab(x,z,w,d,y,color){
    slabs.push([x,z,w,d,y])
    box(x,y-.32,z,w,.64,d,color)
  }
  if(gate){
    slab(13,-53.2,21,14.8,0,stone)
    // Two open portals flank the ticket counter. Outside bays stay closed.
    for(const [l,r] of [[-13.5,5.5],[8.5,13.5],[16.5,43.7]]){
      wall((l+r)/2,-52.7,r-l,13.8,3.7,paper)
      for(const y of [.22,1.05,3.42])box((l+r)/2,y,-59.74,r-l,.13,.31,timber)
    }
    for(const x of [-13,0,5.35,8.65,13.35,16.65,24,32,43]){
      wall(x,-59.94,.29,.51,3.8,timber)
      for(let i=0;i<3;i++)box(x,3.31+i*.18,-60-i*.14,.46+i*.31,.15,.48,red)
    }
    // Fumonkaku, north frontage. https://tour-kyoto.seesaa.net/article/459363263.html
    // Three lacquered ticket bays sit back from the two passage jambs.
    box(11,1.74,-59.86,4.5,1.21,.09,iron)
    for(const x of [8.78,10.26,11.74,13.22])box(x,1.77,-59.99,.09,1.24,.18,red)
    for(const y of [1.19,2.35])box(11,y,-60.01,4.56,.09,.18,red)
    hits.push([11,.575,-60.04,4.8,1.15,.64])
    box(11,1.1,-60.04,4.8,.1,.64,oak)
    for(const x of [9.55,11,12.45]){
      for(let n=0;n<20;n++){
        const a=n*Math.PI/10
        box(x+.289*Math.cos(a),1.77+.289*Math.sin(a),-59.96,.049,.096,.07,oak,false,0,a)
      }
    }
    box(11,3.21,-60.18,2.7,.64,.16,timber)
    box(15,3.86,-52.8,59,.31,17.6,timber)
    for(const k of sides)box(15,5.08,-52.8+k*4.5,59,.23,9.36,tile,k*.24)
    for(let n=0;n<118;n++)for(const k of sides)box(-14.3+n*.5,5.21,-52.8+k*4.5,.075,.065,9.36,'#63686b',false,k*.24)
    for(const x of [7,15])lamp(x,3.43,-55)
  }else{
    // Keep the service return west of the approach closed.
    wall(-15,-35.9,17.8,15.6,4.1,timber)
    wall(-18.7,-20.15,9.5,15.9,4.1,paper)
    wall(-14.8,-51,2.2,14.6,4.1,timber)
    box(-14.85,4.19,-35.9,18.6,.32,16.3,tile)
    box(-18.7,4.19,-20.15,10.3,.32,15.9,tile)
    wall(-1.7,-43.9,8.6,3.8,3.5,timber)
    slab(-1.7,-37.5,8.6,9,0,oak)
    wall(-6,-37.5,.16,9,3.6,paper)
    wall(-1.7,-42,8.6,.16,3.6,paper)
    for(const [z,d] of [[-39.75,4.5],[-33.75,1.5]])wall(2.6,z,.17,d,3.55,timber)
    for(const [x,w] of [[-4.1,3.8],[2.4,.4]])wall(x,-33,w,.16,3.55,timber)
    box(2.6,3.1,-36,.26,.9,3,timber,true)
    box(-1.7,3.7,-37.5,10,.32,10,timber)
    box(-1.7,3.94,-37.5,10.5,.17,10.4,tile)
    box(.8,.012,-36,2.3,.024,2,red)
    wall(-1.6,-41.21,7,.54,1.96,red)
    for(let i=0;i<=7;i++)box(-1.6,.14+i*.26,-41.18,7,.034,.64,oak)
    for(let i=0;i<=18;i++)box(-5.1+i*.389,.99,-41.17,.03,1.9,.65,timber)
    bench(-3.9,-39.2)
    lamp(-1,3.4,-37)
    // Straight accessible run. Render and support use the same two endpoints.
    const pitch=-Math.atan(.96/12)
    box(0,.48-.08*Math.cos(pitch),-27-.08*Math.sin(pitch),4.4,.16,Math.hypot(12,.96),oak,false,pitch)
    // Walking support is continuous from z=-33 to -21, like the oak top.
    for(const k of sides){
      wall(k*2.2,-27,.15,12,4.4,timber)
      box(k*2.08,1.37,-27,.1,.09,12.04,oak,false,pitch)
      // The rail projects past the wall. Its base follows the slope.
      for(let j=0;j<6;j++){
        const z=-32+j*2
        box(k*2.08,deck(z)+.4225,z,.08,.845,.08,timber)
      }
      hits.push([k*2.08,.95,-27,.1,1.9,12])
    }
    box(0,4.48,-27,5,.16,12,tile)
    lamp(0,4.2,-26)
    slab(1,39,22,120,.96,'#946344')
    // Two long aisles around a protected raised core, joined at BOTH ends.
    // The inner barrier is a single map footprint, not 33 artificial rooms.
    wall(.1,39,11.4,108,1.12,iron,.96)
    wall(-5.4,39,.25,107.9,5.46,timber,.96)
    for(const z of [-21,99]){
      if(z===99)wall(1,z,22,.24,6.7,timber,.96)
      else for(const [x,w] of [[-6.1,7.8],[7.1,9.8]])wall(x,z,w,.22,6.7,timber,.96)
    }
    box(0,6,-21,4.4,3.2,.23,timber,true)
    for(const x of [-10,12]){
      wall(x,39,.21,120,6.7,x<0?timber:paper,.96)
      for(const y of [1.14,2.09,4.88,6.9])box(x,y,39,.39,.19,120,iron)
    }
    for(let n=0;n<=33;n++){
      const z=-15+n*108/33
      for(const x of [-9.66,5.67,11.65]){
        wall(x,z,.4,.4,6.8,timber,.96)
        for(let j=0;j<3;j++)box(x,6.67+.3*j,z,.75+j*.43,.24,.54+j*.32,timber)
      }
      for(const y of [6.38,7.1])box(1,y,z,23,.32,.29,timber)
      if(n===33)break
      for(let j=1;j<=4;j++)box(12,3.54,z+j*.65,.32,2.72,.055,timber)
      if(n%3===1){
        lamp(7.1,6.09,z)
        lamp(-7.8,6.09,z)
      }
    }
    for(let n=1;n<44;n++)box(-10+n*.5,.964,39,.012,.008,119.9,timber)
    for(const k of sides){
      for(let row=0;row<10;row++){
        const x=4.95-row*.88,y=2.08+row*.31
        box(x,y,39+k*28,.89,.24,49,timber)
      }
      box(1+k*6.65,8.94,39,14.12,.33,125,tile,false,0,-k*.25)
      box(1+k*2.59,13.17,39,7.82,.23,106,tile,false,0,-k*.84)
    }
    for(let i=0;i<205;i++)for(const k of sides)
      box(1+k*6.65,9.12,-23+i*.608,14.12,.09,.067,'#626669',false,0,-k*.25)
    box(1,16,39,.62,.46,107,iron)
    box(1,7.68,39,26,.24,124,timber)
    for(const k of sides){
      box(1,9.05,39+k*56.75,15,.22,14.2,tile,false,k*.25)
      box(1,11.3,39+k*52.9,8.5,1.35,.21,paper)
      for(let j=0;j<11;j++)box(1,12.07+j*.33,39+k*52.9,6.93-j*.625,.335,.23,timber)
    }
    // Central bay, east-facing. Lighting designer's May 2020 view:
    // https://www2.lighting-daiko.co.jp/tact/report/no26.html
    // Pair of offering boxes, slatted mouths, hanging red and gold lengths.
    // Keep a full turning strip along both sides of the pair.
    for(const k of sides){
      const z=39+k*.79
      box(6.55,1.43,z,1.08,.94,1.54,'#4b251e')
      hits.push([6.55,1.466,z,1.12,1.012,1.58])
      for(const y of [1.06,1.81])box(6.55,y,z,1.12,.065,1.58,iron)
      for(let j=0;j<10;j++)box(6.1+.1*j,1.936,z,.045,.072,1.48,oak)
      for(const end of sides)box(6.55,1.936,z+end*.745,1.08,.072,.05,gold)
      box(6.55,4.91,39+k*2.44,.05,2.58,.49,red)
      for(const h of [3.72,4.03,5.85,6.12])box(6.58,h,39+k*2.44,.022,.065,.49,gold)
      box(6.55,6.175,39+k*2.44,.18,.09,.63,iron)
      lamp(6.96,5.91,39+k*1.09)
    }
    wall(5.23,39,.91,1.36,.5,'#63412d',2.08)
    box(5.23,2.63,39,1.06,.1,1.54,iron)
    // Central east canopy is exterior only; no passage through the altar.
    box(14.7,6.13,39,6,.39,30,tile)
    for(const z of [25,32,46,53])wall(16.4,z,.41,.41,6,timber)
  }

  for(const [x,y,z,w,h,d] of hits)for(const r of rooms){
    const l=Math.max(x-w/2,r.x),a=Math.max(z-d/2,r.z)
    const u=Math.min(x+w/2,r.x+r.w),b=Math.min(z+d/2,r.z+r.d)
    if(u<=l||b<=a||y-h/2>deck(z)+1.9)continue
    plan.footprints.push({kind:h>2?'partition':'furniture',
      points:[[a,-u],[b,-u],[b,-l],[a,-l]]})
    obstacles.push([(a+b)/2,0,-(l+u)/2,b-a,h,u-l])
  }
  let origin,ground,base
  const covered=(x,z,p=0)=>gate?
    x>=5.5-p&&x<=16.5+p&&z>=-60.6-p&&z<=-45.8+p:!!roomAt(x,z,p)
  // Both ends meet existing grade. The gate and hall share the same
  // terrain sample along z=-42. No cut across the pond or the main road.
  function apron(x,z,p=0){
    if(gate){
      if(x>=4-p&&x<=18+p&&z>=-74-p&&z< -60.6)return (-60.6-z)/13.4
      if(x>=4-p&&x<=18+p&&z> -45.8&&z<=-42+p)return (z+45.8)/3.8
    }else if(x>=2.6&&x<=18+p&&z>=-42-p&&z<=-31+p)
      return Math.min(1,Math.max((x-2.6)/15.4,(-37.5-z)/4.5,(z+34.5)/3.5))
  }
  function level(x,z,t){
    const y=ground(...world(x,z))
    return Math.max(y+.02,base+(y+.02-base)*t)
  }
  return {id:key,entryId:key,door,approach:gate?10:5,pitch:-.08,
    wall(){},roof(b,top){return {clipped:true,height:()=>top}},
    floorMapBounds:bounds,splitContact:()=>true,
    components:lights.map((position,n)=>({id:key+'/light/'+n,glass:false,lightSource:true,
      light:{position,kind:'lamp',color:'#ffdeaa',floorId:'1',control:'always',groupId:key}})),
    paved(u,v,p=0){
      const [x,z]=local(u,v)
      return covered(x,z,p)||apron(x,z,p)!=null
    },
    mapAt(u,v,y){
      if(gate||base==null)return
      const [x,z]=local(u,v),room=roomAt(x,z)
      if(!room)return
      const feet=y+ground(dx,dz)-base-deck(z)
      if(feet<-.54||feet>2.95)return
      return {name,plans,id:'1',room:room.name,x:z,z:-x,planAngle:Math.PI/2-angle,obstacles,outline:true}
    },
    walkAt(u,v){
      if(base==null)return
      const [x,z]=local(u,v)
      if(covered(x,z))return base+(gate?0:deck(z))
      const t=apron(x,z)
      if(t!=null)return level(x,z,t)
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      return hits.some(([a,y,b,w,h,d])=>y-h/2<deck(z)+1.95&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    interior(b,ctx){
      ground=ctx.ground
      origin=ctx.offset
      // Only sample the mapped public floor and actual aisle lanes.
      // Reject roof-height returns against outdoor approach control samples.
      const control=ground(...(gate?world(7,-63):world(6,-36)))
      base=control+.14
      function support(x,z){
        const sample=ground(...world(x,z))
        if(Math.abs(sample-control)<2.6)base=Math.max(base,sample+.09-deck(z))
      }
      if(gate){
        for(const x of [5.5,7,8.5,13.5,15,16.5])for(let i=0;i<=8;i++)support(x,-60.6+i*1.85)
      }else{
        for(const r of rooms){
          const nx=Math.ceil(r.w/2),nz=Math.ceil(r.d/2)
          for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
            const x=r.x+r.w*i/nx,z=r.z+r.d*j/nz
            if(z< -15||z>93||x< -5||x>5)support(x,z)
          }
        }
      }
      if(!ctx.store)return
      function contact(x,z,w,d,low,high,step){
        const [u,v]=world(x,z),y=origin.y+base
        ctx.store.add(ctx.solid(origin.x+u,origin.z+v,w/2,d/2,angle,y+low,y+high,
          step?'smooth':'wall',step?{noGrip:true,stair:true}:undefined))
      }
      for(const [x,y,z,w,h,d] of hits)contact(x,z,w,d,y-h/2,y+h/2,false)
      for(const [x,z,w,d,y] of slabs)contact(x,z,w,d,y-.64,y,true)
      if(!gate){
        const [u,v]=world(0,-27),{x:ox,y:oy,z:oz}=origin,y=oy+base
        ctx.store.add(ctx.solid(ox+u,oz+v,2.2,6,angle,y-.16,y+.96,'smooth',{
          stair:true,noGrip:true,sampleTop(a,b){
            return y+deck(local(a-ox,b-oz)[1])
          }
        }))
      }
    },
    drawElevation(b,{i,T,parent,quad}){
      if(i!==0)return true
      const floor=base??b.base
      b.doors.push({...door,y:floor})
      const [x,z]=world(0,0),root=new T.Group()
      root.rotation.y=angle
      root.position.set(x,floor,z)
      parent.add(root)
      const pose=new T.Object3D()
      function batch(rows,geo,mat){
        const mesh=new T.InstancedMesh(geo,mat,rows.length)
        rows.forEach(([x,y,z,w,h,d,color,tilt=0,roll=0],n)=>{
          pose.position.set(x,y,z)
          pose.scale.set(w,h,d)
          pose.rotation.set(tilt,0,roll)
          pose.updateMatrix()
          mesh.setMatrixAt(n,pose.matrix)
          mesh.setColorAt(n,new T.Color(color))
        })
        mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
        root.add(mesh)
      }
      batch(pieces,new T.BoxGeometry(),new T.MeshLambertMaterial())
      batch(lights.map(([x,y,z])=>[x,y,z,.38,.044,.36,'#ffe1a4']),
        new T.BoxGeometry(),new T.MeshBasicMaterial())
      for(const [n,[x,y,z]] of lights.entries()){
        if(!gate&&n>1&&n%6!==0&&n!==lights.length-1)continue
        const light=new T.PointLight(0xffd394,gate?6:13,gate?6:11,2)
        light.position.set(x,y-.1,z)
        root.add(light)
      }
      if(!gate){
        // Low-poly votive silhouettes in two banks of 500, ten tiers each.
        const forms=[]
        function figure(x,y,z,k){
          forms.push([x,y+.62*k,z,.48*k,1.19*k,.55*k,gold],
            [x,y+1.39*k,z,.32*k,.38*k,.31*k,'#ebbf6c'],
            [x-.23*k,y+1.35*k,z,.069*k,.83*k,.8*k,'#b58232'])
          for(const r of sides)forms.push([x+.1*k,y+.85*k,z+r*.26*k,
            .13*k,.66*k,.13*k,gold,r*.41])
        }
        for(const k of sides)for(let i=0;i<50;i++)for(let j=0;j<10;j++)
          figure(4.95-j*.88,2.2+j*.31,39+k*(4+i*.97),1)
        // Seated central Kannon, separate from the standing banks.
        // https://www.sanjusangendo.jp/precincts/mainhall/
        // Stylised lotus, folded robes, raised palms, crown and radial fan.
        const bronze='#695035',amber='#c99640'
        const form=(x,y,z,w,h,d,tint=gold,tilt=0)=>forms.push([x,y,39+z,w,h,d,tint,tilt])
        form(5.23,2.77,0,.65,.18,.65,bronze)
        form(5.23,2.98,0,.83,.38,.83,bronze)
        form(5.23,3.12,0,.86,.09,.86,iron)
        form(1,2.37,0,2.34,.58,3.17,amber)
        for(let j=0;j<22;j++){
          const a=j*Math.PI/11
          form(1+Math.cos(a),2.58,1.37*Math.sin(a),.52,.57,.46)
        }
        form(1.16,2.95,0,1.89,.78,2.92)
        form(1,3.77,0,1.18,1.88,1.66,amber)
        form(1,4.6,0,.54,.53,.58)
        form(1.06,5.04,0,.85,1.08,.9,'#ecc16a')
        form(.98,5.38,0,.93,.58,.99,bronze)
        form(1,5.8,0,.62,.61,.6)
        form(1.49,5,0,.12,.2,.11)
        for(const k of sides){
          form(1.453,5.06,k*.173,.049,.038,.16,bronze)
          form(1.08,4.96,k*.435,.17,.4,.15)
          form(1.55,3.62,k*.45,.33,1.14,.29,gold,k*.81)
          form(1.69,4.12,k*.09,.18,.55,.15)
          for(let j=0;j<18;j++){
            const a=.35+j*.103,r=1.75+.14*(j%3)
            form(.65,4.03+.67*Math.cos(a),k*.98*Math.sin(a),.17,1.36,.14,amber,k*a)
            form(.74,4.03+(r-.24)*Math.cos(a),k*(r+.06)*Math.sin(a),.14,.81,.12,gold,k*a)
            form(.77,4.03+(r+.14)*Math.cos(a),k*(r+.44)*Math.sin(a),.16,.23,.17,gold,k*a)
          }
        }
        batch(forms,new T.SphereGeometry(.5,7,5),
          new T.MeshStandardMaterial({metalness:.33,roughness:.58,emissive:0x392006}))
      }
      if(origin)for(const [a,b] of seats){
        const [u,v]=world(a,b)
        addBench(parent,new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(2.4/2.78,.475/.52,1)).setPosition(u,floor,v),origin,{
            get inside(){
              const p=G.player?.pos
              if(!p||!origin||Math.abs(p.y-origin.y-floor)>.85)return false
              const [px,pz]=local(p.x-origin.x,p.z-origin.z)
              return roomAt(px,pz)?.id==='shoes'&&pz> -40.86&&Math.abs(px-a)<2.1&&Math.abs(pz-b)<1.6
            }
          })
      }
      if(!ground)return true
      function pave(l,r,a,b,n,m){
        const point=(i,j)=>{
          const x=l+(r-l)*i/n,z=a+(b-a)*j/m,[u,v]=world(x,z)
          return [u,level(x,z,apron(x,z)??0),v]
        }
        for(let i=0;i<n;i++)for(let j=0;j<m;j++)
          quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),
            (i+j)%3?stone:'#c3bdb1')
      }
      if(gate){
        pave(4,18,-74,-60.6,14,14)
        pave(4,18,-45.8,-42,14,4)
      }else pave(2.6,18,-42,-31,14,11)
      return true
    }}
}
