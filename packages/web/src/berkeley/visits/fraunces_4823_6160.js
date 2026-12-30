// map-ref: fraunces-tavern-54-pearl
// HABS NY-6321, 1976 survey, sheets 3 and 4. Pearl at top, Broad at left.
// https://www.loc.gov/item/ny1654/
// https://upload.wikimedia.org/wikipedia/commons/5/56/First_Floor_plan._-_Fraunces_Tavern_Museum_Complex%2C_54-58_Pearl_Street%2C101-103_Broad_Street_and_24-26_Water_Street%2C_New_York%2C_New_York_County%2C_NY_HABS_NY-6321_%28sheet_3_of_15%29.png
// https://upload.wikimedia.org/wikipedia/commons/1/1d/Second_Floor_plan._-_Fraunces_Tavern_Museum_Complex%2C_54-58_Pearl_Street%2C101-103_Broad_Street_and_24-26_Water_Street%2C_New_York%2C_New_York_County%2C_NY_HABS_NY-6321_%28sheet_4_of_15%29.tif
// https://upload.wikimedia.org/wikipedia/commons/0/09/Frauncestavern.JPG
// https://upload.wikimedia.org/wikipedia/commons/a/ae/2017.11.25-Fraunces_Tavern%2C_New_York_-_NRHP_reference_No_08000140.jpg
// Corner and Pearl elevation (25 Nov 2017): stoop, five sash bays, balcony.
// https://www.frauncestavernmuseum.org/teacher-info (54 public, 58 school)
// https://www.frauncestavernmuseum.org/meet-the-director (reception on 2)
// https://www.frauncestavernmuseum.org/the-long-room-exhibition
// OpenFreeMap 20261220_080001_pt 14/4823/6160, six corners at 54 only.
// Estimated rear turning stair replaces tight winders with square landings.
// Clearances, height, partition offsets, furnishing and leaf motion estimated.
// Partial visit. No lift ride, restaurant, third floor or school access.
// No current Street View confirmation. Preserve neighboring separately mapped roofs.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'


const id='fraunces-tavern-54-pearl',name='Fraunces Tavern Museum'
const H=3.6,width=.87,depth=11.46,signs=[-1,1]
const oak='#623c29',brick='#924737',cream='#eadbbd',sage='#809283',iron='#292929',stone='#c1ad92'
const shape=[[9.19,2.52],[7.38,2.97],[5.11,-6.54],[-11.64,-2.46],[-12.54,-14.23],[4.21,-19.21]]
export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  const [cx,cz]=frame.position(40.7033,-74.0113)
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==6||b.rim.length!==1||!shape.every(([a,h])=>
      r.some(([x,z])=>Math.hypot(x-cx-a,z-cz-h)<.56)))continue
    if(b.campusArt||b.authored||b.protected||b.profile||b.model||b.lift||b.residence)return
    const front=r.findIndex(([x,z],n)=>z<cz-13&&r[(n+1)%6][1]<cz-13)
    if(front<0)return
    const [a,q]=r[front],[u,v]=r[(front+1)%6]
    const angle=Math.atan2(Math.sign(u-a)*(v-q),-Math.abs(u-a))
    const c=Math.cos(angle),s=Math.sin(angle),ox=(a+u)/2,oz=(q+v)/2
    const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
    const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
    const art=visit(world,local,angle,front,Math.hypot(a-u,q-v)/2,r.map(p=>local(...p)))
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:11.7,
      levels:3,unknown:false,colour:brick,tile:'#654137'})
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(x,z)=>previous?.call(data.mask,x,z)||art.paved(...local(x,z))
    }
    return
  }
}
function visit(world,local,angle,front,end,ring){
  function inside(r,x,z){
    let yes=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }

  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,normal:angle,length:width*2,width:width*2,primary:true}
  const pieces=[],blocks=[],slabs=[],steps=[],panes=[],lights=[],obstacles=[]
  const rooms=(a,b,u,v,label)=>({id:label,name:label,kind:'hall',x:a,z:-v,w:b-a,d:v-u})
  const level=(key,y,...list)=>({id:key,building:id,floorLabel:key,y,partial:true,estimated:true,
    revision:1,source:'https://www.loc.gov/item/ny1654/',rooms:list,
    features:[],doors:[],footprints:[],windows:[],links:[],furniture:[]})
  const lo=level('1',0,rooms(-1.25,2.4,0,depth,'Tavern entry'))
  const hi=level('2',H,rooms(-1.25,2.4,.13,depth,'Museum reception'),
    rooms(2.4,8.25,.13,10.5,'Long Room'))
  const plans=[lo,hi]
  const find=(f,x,z)=>f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  const hall=(x,z)=>find(lo,x,z)||find(hi,x,z)
  const paved=(x,z)=>!!hall(x,z)||(z>=0&&z<=2.5&&Math.abs(x)<=1.58)
  lo.doors.push([0,0,width*2,0])
  hi.doors.push([2.4,-6.94,0,1.52])
  lo.features.push({id:id+'-main',x:0,z:0,kind:'exit',name:'Pearl Street',publicEntry:true,outdoors:true,to:[]})
  const connectionId=id+'-stair'
  for(const f of plans)f.features.push({id:connectionId+f.id,connectionId,kind:'stairs',
    name:'Museum stair',x:f===lo?1.72:-.57,z:-8.04,to:[f===lo?'2':'1']})
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,y,w,h,t,color){return add(x,d,y+h/2,w,h,t,color,true)}
  function floorRect(a,b,u,v,y,color){
    slabs.push(add((a+b)/2,(u+v)/2,y-.16,b-a,.32,v-u,color))
  }

  floorRect(-1.25,2.4,0,depth,0,'#935e43')
  floorRect(-1.25,2.4,.13,8,H,oak)
  floorRect(2.4,8.25,.13,10.5,H,oak)
  for(const [a,b,u,v] of [[-1.25,2.4,.13,8],[2.4,8.25,.13,10.5]]){
    for(let x=a+.12;x<b;x+=.24)add(x,(u+v)/2,H+.003,.232,.006,v-u,x%1>.4?'#986341':'#a36f4a')
  }
  // Stairwell open to the reception ceiling. First and last runs meet
  // the same slab edge. The middle traverse turns toward Pearl.
  function tread(x,d,w,t,n){
    steps.push(add(x,d,n*.18-.1,w,.2,t,oak))
    add(x,d,n*.18+.003,w-.04,.006,t-.04,'#995d39')
  }
  for(let j=0;j<8;j++){
    tread(1.72,8+.2625*(j+.5),1.36,.2625,j+1)
    tread(-.57,8+.2625*(j+.5),1.36,.2625,20-j)
  }
  tread(1.72,10.78,1.36,1.36,8)
  tread(-.57,10.78,1.36,1.36,12)
  for(let j=0;j<4;j++)tread(1.04-(j+.5)*.2325,10.78,.2325,1.36,9+j)
  wall(.575,9.05,0,.93,3.95,2.1,cream)
  wall(.575,9.05,3.95,.95,.08,2.13,oak)
  wall(-.57,8.02,0,1.36,2.98,.13,cream)
  wall(1.23,8.03,H,2.28,.93,.09,oak)
  for(let j=0;j<8;j++)for(const k of signs){
    const x=k>0?1.06:.09,d=8+.2625*(j+.5),y=(k>0?j+1:20-j)*.18
    add(x,d,y+.5,.06,1,.07,oak)
    add(x,d,y+1,.1,.09,.2625,oak)
  }
  wall(-1.34,depth/2,0,.18,7.1,depth,cream)
  wall(.575,depth+.07,0,3.65,7.1,.14,cream)
  wall(2.49,depth/2,0,.18,H,depth,cream)
  for(const [a,b] of [[.13,6.18],[7.7,depth]])wall(2.4,(a+b)/2,H,.14,3.5,b-a,cream)
  wall(2.4,6.94,H+2.36,.14,1.14,1.52,cream)
  wall(8.34,5.32,H,.18,3.5,10.38,cream)
  wall(5.33,10.58,H,5.86,3.5,.16,cream)
  add(.575,5.73,7.15,3.65,.1,depth,cream)
  add(5.33,5.32,7.15,5.86,.1,10.38,cream)
  // Restaurant boundary, panelled and closed to museum navigation.
  for(const k of signs){
    const x=k<0?-1.23:2.38
    add(x,4.24,1.13,.04,2.26,1.7,oak)
    for(const d of [3.83,4.65])for(const y of [.56,1.65])add(x-k*.03,d,y,.04,.9,.65,'#88523a')
    for(const y of [.12,.95,H+.12,H+.95])add(x,3.58,y,.05,.11,6.86,oak)
  }
  wall(1.89,4.84,H,.76,1.03,1.96,oak)
  add(1.89,4.84,H+1.06,.88,.06,2.08,'#b28b55')
  // Period table, place settings, hearth and spectator bench.
  wall(5.45,5,H,1.42,.8,5.3,oak)
  add(5.45,5,H+.82,1.48,.04,5.35,'#ddd1b5')
  for(let j=0;j<6;j++)for(const k of signs){
    const d=2.9+j*.84,x=5.45+k*1.09
    wall(x,d,H,.58,.45,.52,oak)
    add(x+k*.26,d,H+.73,.06,.61,.52,oak)
    add(5.45+k*.47,d,H+.86,.29,.04,.29,cream)
    add(5.45+k*.3,d+.21,H+.94,.1,.2,.1,'#b7884e')
  }
  wall(5.36,10.18,H,2.1,1.35,.62,brick)
  add(5.36,9.86,H+.49,1.36,.96,.04,'#442f27')
  add(5.36,10.1,H+1.39,2.32,.1,.82,cream)
  blocks.push({x:-.9,z:-3.44,y:H+.23,w:.58,h:.46,t:2.32})
  for(const [x,d,y,floorId] of [[.25,2,3,'1'],[.5,6.7,3,'1'],[.45,9.7,6.2,'2'],[.4,4,6.22,'2'],[5.45,4,6.21,'2'],[5.45,7,6.21,'2']]){
    const top=floorId==='1'?3.28:7.1
    add(x,d,(top+y)/2,.04,top-y,.04,iron)
    add(x,d,y,.25,.26,.25,LANTERN)
    lights.push({position:[x,y-.17,-d],floorId})
  }
  // Approach 40.70348292,-74.01136219 toward 40.70345020,-74.01134935
  // at 163.44 degrees. Existing pavement beyond the 2.5 m stoop remains.
  // Pearl Street bays. Upper room windows have continuous glass and
  // physical sills. Other bays have opaque backing inside private space.
  for(let j=0;j<3;j++){
    const y=j*H,top=j===2?11.7:y+H
    let a=-end
    for(let i=-2;i<=2;i++){
      const x=i*3.4,entry=!i&&!j,w=entry?width*2:1.45
      wall((a+x-w/2)/2,0,y,x-w/2-a,top-y,.26,brick)
      a=x+w/2
      if(entry){wall(0,0,3,w,.6,.26,brick);continue}
      wall(x,0,y,w,.78,.26,brick)
      wall(x,0,y+2.86,w,top-y-2.86,.26,brick)
      const clear=j===1&&i>=0
      if(clear){
        wall(x,0,y+.78,w,2.08,.04,'glass')
        hi.windows.push([x,0,w,0])
      }else wall(x,.08,y+.78,w,2.08,.1,'#554739')
      for(let n=-2;n<=2;n++)add(x+n*w/4,0,y+1.82,.045,2.08,.19,cream)
      for(let n=0;n<=6;n++)add(x,0,y+.78+n*2.08/6,w,.045,.19,cream)
      add(x,-.06,y+.76,w+.2,.11,.38,stone)
    }
    wall((end+a)/2,0,y,end-a,top-y,.26,brick)
    add(0,-.16,top-.11,2*end,.19,.18,cream)
  }
  for(let j=0;j<34;j++)add((j-16.5)*.5,-.21,11.39,.22,.21,.25,stone)
  for(const k of signs){
    wall(k*1.44,-.75,-.8,.26,3.96,.26,cream)
    add(k*1.44,-.75,3.11,.43,.2,.43,stone)
    add(k*.94,-.17,1.5,.14,3,.11,oak)
  }
  add(0,-.61,3.25,3.38,.26,1.56,cream)
  add(0,-1.32,3.86,3.25,.08,.08,iron)
  for(let j=-10;j<=10;j++)add(j*.16,-1.32,3.6,.036,.52,.036,iron)
  const ramp=z=>-.16*Math.max(0,Math.min(5,Math.ceil((z-1)/.3)))
  for(let j=0;j<=5;j++){
    const z=j?1+(j-.5)*.3:.5
    steps.push(add(0,-z,-.16*j-.1,3.16,.2,j?.3:1,stone))
    for(const k of signs){
      wall(k*1.53,-z,-.16*j,.07,.87,j?.3:1,iron)
      add(k*1.53,-z,.88-.16*j,.11,.07,j?.3:1,oak)
    }
  }
  function trace(f,kind,a,b,u,v){
    f.footprints.push({kind,points:[[a,-u],[b,-u],[b,-v],[a,-v]]})
  }
  for(const p of blocks){
    const low=p.y-p.h/2
    const a=p.x-p.w/2,b=p.x+p.w/2
    const u=Math.max(0,-p.z-p.t/2),v=Math.min(depth,-p.z+p.t/2)
    if(a>=b||u>=v)continue
    obstacles.push([(a+b)/2,low,-(u+v)/2,b-a,p.h,v-u])
    for(const f of plans)if(low<f.y+1.85&&low+p.h>f.y+.13)
      for(const r of f.rooms){
        const l=Math.max(a,r.x),h=Math.min(b,r.x+r.w),m=Math.max(u,-r.z-r.d),n=Math.min(v,-r.z)
        if(l<h&&m<n)trace(f,p.h>1.5?'partition':'furniture',l,h,m,n)
      }
  }
  for(const p of steps)if(p.z<0){
    trace(p.y+.1<H/2?lo:hi,'stairs',p.x-p.w/2,p.x+p.w/2,-p.z-p.t/2,-p.z+p.t/2)
  }
  const fixed=obstacles.length

  const leaves=signs.map(k=>({d:0,k,center:0,pivot:k*width,x:k*width/2,z:0,w:width,t:.08,h:3,r:0,open:0}))
  function project(){
    obstacles.length=fixed
    for(const p of leaves){
      const a=Math.cos(p.r),b=Math.sin(p.r),n=p.open>0&&p.open<1?5:1
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*width
        obstacles.push([p.x+a*u,0,p.z-b*u,Math.abs(a)*width/n+Math.abs(b)*p.t,3,
          Math.abs(b)*width/n+Math.abs(a)*p.t])
      }
    }
  }
  project()
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.map(l=>[l.pivot,0,-l.d+width/2,l.t,3,width]))
  }
  let terrain,floor,origin,last=0
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-floor
    if(hall(x,z)&&y>-.55&&y<7.1)G.env.indoors=true
    const now=performance.now()
    if(now-last<5)return
    const amount=Math.min(.09,(now-last)/1000)*3.7
    last=now
    let changed=false
    for(const l of leaves){
      const target=Math.abs(x-l.center)<1.56&&Math.abs(z+l.d)<3.25&&Math.abs(y)<2.8?1:0
      if(target===l.open)continue
      changed=true
      l.open+=Math.max(-amount,Math.min(amount,target-l.open))
      l.r=l.k*Math.PI*.5*l.open*l.open*(3-2*l.open)
      l.x=l.pivot-l.k*width/2*Math.cos(l.r)
      l.z=-l.d+l.k*width/2*Math.sin(l.r)
      if(l.group)l.group.rotation.y=l.r
      if(l.hit){
        const [u,v]=world(l.x,l.z)
        l.hit.x=u+origin.x
        l.hit.z=v+origin.z
        l.hit.c=Math.cos(angle+l.r)
        l.hit.s=Math.sin(angle+l.r)
      }
    }
    if(changed)project()
  }
  function contact(p,x,z){
    const a=x-p.x,b=z-p.z,C=Math.cos(p.r||0),S=Math.sin(p.r||0)
    return Math.abs(a*C-b*S)<p.w/2&&Math.abs(a*S+b*C)<p.t/2
  }

  function deck(x,z,y){
    if(z<=-8&&x<=2.4){
      const t=steps.find(p=>p.z<0&&Math.abs(x-p.x)<=p.w/2+.0001&&Math.abs(z-p.z)<=p.t/2+.0001)
      if(t)return t.y+.1
    }
    return y>H-.38?H:0
  }
  function approach(x,z){
    const g=terrain(...world(x,z))
    return z<2.2?floor+ramp(z):g+(floor-.8-g)*(2.5-z)/.3
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  return {id,door,paved,entryId:id+'-main',approach:3.8,pitch:-.07,
    wall(){},splitContact:i=>i===front,
    components:[{id:'sashes',glass:true,lightSource:false},...lights.map(({position,floorId},i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId,color:'#ffe6bf',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>11||z>3||z< -22)return false
      update()
      const y=feet()
      if(y>11.7)return false
      if(blocks.some(p=>p.y+p.h/2>y+.15&&p.y-p.h/2<y+1.86&&contact(p,x,z)))return true
      if(y<3&&leaves.some(p=>contact(p,x,z)))return true
      return z<0&&!find(y>=H/2?hi:lo,x,z)&&inside(ring,x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z)||(x>2.4&&feet()<H-.38))return
      update()
      return z>0?approach(x,z):floor+deck(x,z,feet())
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=y+terrain(dx,dz)-floor
      if(z>=-.02||!hall(x,z)||h<-.55||h>H+4.2)return
      const f=h>=H/2?hi:lo
      const r=find(f,x,z)
      if(!r)return
      return {name,id:f.id,plans,room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground

      floor=ground(...world(0,2.5))+.8
      for(const x of [-1,0,2])for(const d of [0,4,8,11])
        floor=Math.max(floor,ground(...world(x,-d))+.04)
      origin=offset
      if(!store)return
      for(const p of [...blocks,...slabs,...steps]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y,stair=steps.includes(p),slab=slabs.includes(p)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          stair||slab?'smooth':'wall',stair?{noGrip:true,stair:true}:slab?{noGrip:true}:null))
      }
      for(const l of leaves){
        const [x,z]=world(l.x,l.z),y=offset.y+floor
        l.hit=store.add(solid(x+offset.x,z+offset.z,width/2,l.t/2,angle+l.r,y,y+3,'smooth',
          {sweepRadius:1.7,noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const base=floor??b.base+.8
      b.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }

      if(origin){
        const [x,z]=world(-.9,-3.44)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2)
          .scale(new T.Vector3(2.32/2.78,.46/.52,.87)).setPosition(x,base+H,z),origin)
      }
      const root=new T.Group()
      const [u,v]=world(0,0)
      root.position.set(u,base,v)
      root.rotation.y=angle
      parent.add(root)
      const unit=new T.BoxGeometry()
      const paint=new T.MeshStandardMaterial({color:sage})
      const metal=new T.MeshStandardMaterial({color:iron})
      const glass=new T.MeshStandardMaterial({color:0x8aafad,transparent:true,opacity:.33,depthWrite:false})

      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[
        {x:.575,z:-depth/2,w:3.65,t:depth,bottom:-.15,top:7.1},
        {x:5.325,z:-5.25,w:5.85,t:10.5,bottom:-.15,top:7.1},
        {x:0,z:.695,w:3.38,t:1.39,bottom:-.85,top:3.38}
      ])
      const windows=new T.InstancedMesh(unit,glass,panes.length)
      panes.forEach((p,n)=>windows.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      windows.userData.lightSource=false
      windows.onBeforeRender=update
      root.add(windows)

      for(const l of leaves){
        const group=l.group=new T.Group()
        group.position.set(l.pivot,0,0)
        group.rotation.y=l.r
        root.add(group)
        function panel(u,y,w,h,m){
          const p=new T.Mesh(unit,m)
          p.position.set(-l.k*u,y,0)
          p.scale.set(w,h,m===glass?.034:.08)
          p.onBeforeRender=update
          group.add(p)
        }
        for(const x of [.04,width-.04])panel(x,1.5,.08,3,paint)
        for(const [bottom,top,m] of [[0,.28,paint],[.28,1,metal],[1,1.1,paint],
          [1.1,2.9,metal],[2.9,3,paint]])
          panel(width/2,(bottom+top)/2,width-.16,top-bottom,m)
      }

      for(const l of lights){
        const lamp=new T.PointLight(0xffdb9e,17,6,2)
        lamp.position.set(...l.position)
        root.add(lamp)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const m of [unit,paint,metal,glass,windows])m.dispose()
      })
      return true
    }
  }
}
