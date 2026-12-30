// map-ref: bampfa-center-forum
// BAMPFA, 2155 Center Street. Partial public route, 28 Dec 2026.
// OSM contributors, OpenFreeMap 20261220_080001_pt z14/2627/6327.
// The 5 m part has eight corners. The hidden 11 m outline includes
// the projecting cafe over the entrance. Do not emit a second shell.
// DS+R plans, section and photographs, Architectural Record, March 2016:
// https://www.architecturalrecord.com/articles/11545-berkeley-art-museum-and-pacific-film-archive-by-diller-scofidio-renfro
// https://www.architecturalrecord.com/ext/resources/Issues/2016/March/1603-Berkeley-Art-Museum-and-Pacific-Film-Archive-Diller-Scofidio-Renfro-12.webp
// https://www.architecturalrecord.com/ext/resources/Issues/2016/March/1603-Berkeley-Art-Museum-and-Pacific-Film-Archive-Diller-Scofidio-Renfro-10.webp
// https://www.metalocus.es/sites/default/files/styles/mopis_news_carousel_item_desktop/public/file-images/metalocus_bampfa_dsr_32_1280.png?itok=q2JRtho6
// https://www.area-arch.it/en/berkeley-art-museum-and-pacific-film-archive/
// https://bampfa.org/visit/visitor-policies
// Scaled from Center frontage. Rise, seating pitches, leaf action, lights,
// counter, canopy folds and finishes estimated. Original wall composition.
// Excludes galleries, library, store interior, cafe access, theaters,
// accessible lift, WCs, other entrances and the rest of the lower level.
import {hasWalk} from '../../worlds/earth/streets/streetLight.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='bampfa',name='Berkeley Art Museum and Pacific Film Archive'
const chalk='#eeeae1',silver='#aab3b7',steel='#383f42',pine='#bf8555',red='#ce412f'
const glass='glass',drop=4.8,head=-3,toe=-12.6,mid=(head+toe)/2
const south=2.8,north=12,aisle=5.1,west=-21.5
const run=(head-toe)/30,rise=drop/30
const apronHalf=3
const within=(x,z,ring)=>{
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [ox,oz]=frame.position(37.8707,-122.26615),scale=frame.span/1930.855875
  const check=[[-17.29,-64.98],[.62,-68.28],[6.75,1.96],[-52.65,11.39],
    [-56.89,-25.85],[-38.98,-28.68],[-42.75,-53.19],[-17.29,-56.96]]
  const all=[]
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.length&&Math.hypot(b.x-ox,b.z-oz)<110)all.push(b)
  for(const b of all){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    const ring=b.rim[0]
    if(b.rim.length!==1||ring.length!==8)continue
    const indices=check.map(([u,v])=>ring.findIndex(([x,z])=>Math.hypot(x-ox-u*scale,z-oz-v*scale)<.55))
    if(indices.includes(-1))continue
    const [e,w]=indices.slice(2,4),[a,v]=ring[e],[l,t]=ring[w]
    const dx=a+(l-a)*29.5/126,dz=v+(t-v)*29.5/126
    const angle=Math.atan2(t-v,a-l),c=Math.cos(angle),s=Math.sin(angle)
    const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
    const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
    if(all.some(h=>h!==b&&[[0,-1],[-12,-8],[0,-8]].some(p=>within(...world(...p),h.rim[0]))))return
    const front=(e+1)%8===w?e:w
    // Measure the Center Street sidewalk from the decoded, subdivided
    // road. pavement.js paints its back edge at (width+3.9)/2 and the
    // curb at (width+.5)/2. Do not extrapolate from the door's camera.
    let edge
    for(const part of data.cells.values())for(const seg of part.roads){
      const [x,z,u,v,width]=seg
      if(Math.abs(x-dx)>22||Math.abs(z-dz)>22||!hasWalk(seg))continue
      const [a,b]=local(x,z),along=u*c-v*s,out=u*s+v*c
      if(Math.abs(along)<.01||Math.abs(a)>Math.abs(along)/2+.001||Math.abs(out)>.25*Math.abs(along))continue
      const slope=out/along,normal=Math.hypot(1,slope)
      const center=b-a*slope,back=center-(width+3.9)*.5*normal
      if(back<3||back>10||(edge&&back>=edge.back))continue
      edge={back,slope,curb:center-(width+.5)*.5*normal}
    }
    // A single plaza in the ordinary street atlas shares the terrain
    // triangles, lift and clipping of the sidewalk. Continue 60 cm into
    // its paint so even the 100/128 m lawn mask sees a continuous join.
    const depth=x=>edge?Math.min(edge.back+.6,edge.curb)+edge.slope*x:5
    const path=[world(-apronHalf,0),world(apronHalf,0),
      world(apronHalf,depth(apronHalf)),world(-apronHalf,depth(-apronHalf))]
    const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
    const owner=data.cells.get(key(b.x,b.z))
    owner.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},
      x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
    const art=forum(world,local,angle,front,ring,local(l,t)[0],local(a,v)[0],depth)
    const previous=data.mask.paving
    data.mask.paving=(x,z)=>{
      const u=x-dx,v=z-dz
      if(Math.abs(u)<13&&Math.abs(v)<13){
        const along=u*c-v*s,out=u*s+v*c
        if(out>=0&&Math.abs(along)<=apronHalf&&out<=depth(along))return true
      }
      return previous?.(x,z)??false
    }
    Object.assign(b,handmade,{campusArt:art,anchor:art.door,name,kind:'museum',
      height:11,levels:2,unknown:false,shape:'flat',pitched:false,colour:chalk,tile:silver})
    return
  }
}

function forum(world,local,angle,front,ring,left,right,depth){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:2.2,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],lights=[],seats=[],rim=ring.map(p=>local(...p))
  const plans=['1','B'].map((key,i)=>({id:key,building:id,floorLabel:key,y:i?-drop:0,
    estimated:true,partial:true,revision:1,source:i?'https://www.metalocus.es/sites/default/files/styles/mopis_news_carousel_item_desktop/public/file-images/metalocus_bampfa_dsr_32_1280.png?itok=q2JRtho6':'https://www.architecturalrecord.com/ext/resources/Issues/2016/March/1603-Berkeley-Art-Museum-and-Pacific-Film-Archive-Diller-Scofidio-Renfro-12.webp',
    rooms:[],doors:[],features:[],windows:[],footprints:[],furniture:[],obstacles:[]}))
  const [upper,lower]=plans
  function room(plan,key,title,a,b,u,v,kind='hall'){
    plan.rooms.push({id:key,name:title,x:a,z:-v,w:b-a,d:v-u,kind})
  }
  room(upper,'lobby','Lobby',head,3.5,0,north)
  room(upper,'passage','Forum overlook',west,head,0,south)
  room(lower,'forum','BAMPFA Forum',west,toe,south,north,'room')
  for(const plan of plans){
    const high=plan===upper,a=high?mid:toe,b=high?head:mid
    room(plan,'run'+plan.id,'Forum stair',a,b,south,aisle,'stairs')
    room(plan,'tier'+plan.id,'Stepped seating',a,b,aisle,north,'room')
    plan.features.push({id:'forum-stair-'+plan.id,kind:'stairs',connectionId:'bampfa-forum',
      name:'Forum stair',x:(a+b)/2,z:-(south+aisle)/2,to:[high?'B':'1']})
    plan.doors.push([high?head:toe,-(south+aisle)/2,0,aisle-south])
  }
  upper.doors.push([0,0,door.length,0],[head,-south/2,0,south])
  upper.features.push({id:'center',kind:'exit',name:'Center Street',x:0,z:0,to:[],publicEntry:true,outdoors:true},
    {id:'desk',kind:'service',name:'Admissions',x:1.75,z:-7,to:[]})
  function add(x,d,y,w,h,t,color,block=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(block)blocks.push(p)
    return p
  }
  const slab=(a,b,u,v,y,color)=>add((a+b)/2,(u+v)/2,y-.11,b-a,.22,v-u,color)
  slab(head,3.5,0,north,0,'#bbb9af')
  slab(west,head,0,south,0,'#bab9b2')
  slab(west,toe,south,north,-drop,'#b0ada7')
  // Retaining returns enclose the entire cut. Glass borders the high walk.
  add(west,6,1.45,.22,12.9,12, chalk,true)
  add(3.5,6,3.9,.22,8,12,chalk,true)
  add((west+3.5)/2,north,1.45,3.5-west,12.9,.24,chalk,true)
  add((west+head)/2,south,-2.52,head-west,5,.2,chalk,true)
  add(head,7.4,-2.55,.15,4.9,9.2,pine)
  add((west+head)/2,south-.08,.56,head-west,1.12,.055,glass,true)
  add((west+head)/2,south-.08,1.13,head-west,.055,.075,steel)
  for(let k=0;k<=10;k++)add(west+(head-west)*k/10,south-.08,.56,.043,1.12,.064,steel)
  add(-9,6,7.68,25,.24,12,chalk)
  for(let k=0;k<6;k++)add(-9,1+k*2,7.28,25,.6,.18,'#d2d0c9')
  // Clear southern stair beside ten reclaimed timber seating tiers.
  const palette=['#dd4634','#dfad38','#3e9799','#365c92','#9a4735']
  for(let n=0;n<30;n++){
    const x=head-(n+.5)*run,y=-(n+1)*rise
    add(x,(south+aisle)/2,(y-drop-.2)/2,run,y+drop+.2,aisle-south,n%2?pine:'#c08959')
    add(x-run/2+.02,(south+aisle)/2,y-.006,.04,.015,aisle-south,'#f1ce90')
    if(n%3)continue
    const row=n/3,u=head-(n+1.5)*run,h=-n*rise
    add(u,(aisle+north)/2,(h-drop-.2)/2,run*3,h+drop+.2,north-aisle,pine)
    for(let k=0;k<7;k++)add(u,aisle+(k+.5)*(north-aisle)/7,h+.007,run*3-.01,.014,
      (north-aisle)/7-.012,['#d9a572','#cb955e','#c89161','#d19c6b'][(row+k)%4])
    for(let k=0;k<3;k++){
      const d=aisle+1.1+k*2.1+.16*Math.sin(row+2*k)
      add(u-.14,d,h+.075,.56,.12,1.16,palette[(row+2*k)%5])
      seats.push([u-.25,d,h-.48])
    }
  }
  // Original vertical color study on the west end wall, clear performance floor.
  for(let k=0;k<24;k++){
    const h=2.6+1.5*Math.cos(k*.42)
    add(west+.15,3.6+.32*k,-2.4+h/2,.06,h,.28,palette[Math.floor(k/5)])
  }
  // Counter with slatted face and two ticket terminals.
  add(2.8,7,.51,.93,1.02,4.5,steel,true)
  add(2.8,7,1.06,1.08,.08,4.6,chalk,true)
  for(let k=0;k<38;k++)add(2.32,4.79+.119*k,.51,.045,.95,.089,pine)
  for(const d of [6,8]){
    add(2.76,d,1.25,.07,.3,.09,steel)
    add(2.76,d,1.46,.07,.36,.55,steel)
    add(2.72,d,1.46,.02,.31,.48,'#50858a')
  }
  // Center Street curtain wall, full-width concrete spandrel and cafe prow.
  const half=door.length/2,open=1.2
  for(const [a,b] of [[west,-half],[half,3.5]]){
    add((a+b)/2,0,1.94,b-a,3.88,.05,glass,true)
    upper.windows.push([(a+b)/2,0,b-a,0])
    const count=Math.ceil((b-a)/1.65)
    for(let k=0;k<=count;k++)add(a+k*(b-a)/count,0,1.95,.065,3.9,.14,steel)
  }
  add(0,0,3.32,door.length,1.14,.05,glass)
  add(-9,0,2.76,25,.105,.15,steel)
  add(-9,0,-.61,25,1.2,.2,'#96968f')
  for(const [a,b] of [[left,west],[3.5,right]]){
    add((a+b)/2,0,1.1,b-a,5.6,.22,chalk,true)
    const count=Math.floor((b-a)/2.15)
    for(let n=0;n<count;n++){
      const x=a+(n+.5)*(b-a)/count
      add(x,-.14,2.02,1.87,3.22,.11,steel)
      for(const k of [-1,1])add(x+k*.45,-.21,2.02,.82,3.04,.05,'#576a70')
      add(x,-.25,2.82,1.86,.06,.1,silver)
    }
  }
  add(-.14,0,5.86,6.48,3.92,.04,glass)
  add(-.14,-2.26,3.99,6.48,.24,4.8,red,true)
  add(-.14,-2.26,7.78,6.48,.25,4.8,silver,true)
  add(-.14,-4.65,5.88,6.3,3.56,.035,glass)
  for(let n=0;n<=5;n++)add(-3.29+n*1.26,-4.65,5.88,.065,3.6,.085,steel)
  for(const k of [-1,1]){
    add(-.14+3.18*k,-2.3,5.88,.15,3.6,4.72,silver)
    for(let n=0;n<12;n++)add(-.14+3.27*k,-2.3,4.21+n*.3,.06,.27,4.72,n%2?silver:'#bac2c5')
  }
  for(const x of [-2.2,-.15,1.9]){
    add(x,-3.86,4.65,1.34,.1,.66,pine)
    add(x,-3.86,4.36,.095,.62,.095,steel)
  }
  for(const [x,d,y] of [[0,-2,3.82],[0,2,7],[0,6,7],[0,10,7],[-6,2,7],[-10,8,7],[-17,7,7],[-17,2,7]]){
    if(d>0)add(x,d,y+.29,.03,.58,.03,steel)
    add(x,d,y,1.54,.11,.32,steel)
    add(x,d,y-.061,1.44,.025,.26,LANTERN)
    lights.push([x,y-.15,-d])
  }
  const slider=(k,f)=>k*(half/2+open*f)
  const leaves=[-1,1].map(k=>({k,x:slider(k,0),z:-.14,w:half,t:.07}))
  for(const plan of plans)for(const p of blocks){
    if(p.y-p.h/2>=plan.y+2||p.y+p.h/2<=plan.y+.02)continue
    for(const r of plan.rooms){
      const a=Math.max(r.x,p.x-p.w/2),b=Math.min(r.x+r.w,p.x+p.w/2)
      const u=Math.max(r.z,p.z-p.t/2),v=Math.min(r.z+r.d,p.z+p.t/2)
      if(a>=b||u>=v)continue
      plan.footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
      plan.obstacles.push([(a+b)/2,p.y-p.h/2,(u+v)/2,b-a,p.h,v-u])
    }
  }
  for(const [x,d] of seats){
    const plan=x>mid?upper:lower
    plan.footprints.push({kind:'furniture',points:[[x-.17,-d-.58],[x+.39,-d-.58],[x+.39,-d+.58],[x-.17,-d+.58]]})
  }
  const fixed=plans.flatMap(p=>p.obstacles)
  const contactRow=(p,x)=>[x,0,p.z,p.w,2.72,p.t]
  const obstacles=fixed.concat(leaves.map(l=>l.row=contactRow(l,l.x)))
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.node))return obstacles
    return fixed.concat(leaves.map(l=>contactRow(l,slider(l.k,1))))
  }
  let floor,origin,terrain,last=0,f=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const target=Math.abs(x)<2.65&&Math.abs(z)<3.6&&Math.abs(pos.y-origin.y-floor)<2.5?1:0
    const step=Math.min(.1,(now-last)/1000)*3
    last=now
    if(f===target)return
    f+=Math.max(-step,Math.min(step,target-f))
    for(const leaf of leaves){
      leaf.row[0]=leaf.x=slider(leaf.k,f)
      if(leaf.node)leaf.node.position.x=leaf.x
      if(leaf.hit){
        const [a,b]=world(leaf.x,leaf.z)
        leaf.hit.x=origin.x+a
        leaf.hit.z=origin.z+b
      }
    }
  }
  function locate(x,z){
    const plan=x<mid&&-z>=south?lower:upper
    const r=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w+.00001&&z>=r.z&&z<=r.z+r.d+.00001)
    if(!r)return
    const n=Math.max(0,Math.min(30,Math.floor((head-x)/run)+1))
    const y=-z<south||x>=head?0:x<=toe?-drop:-rise*(-z<aisle?n:3*Math.floor((n-1)/3))
    return {plan,r,y}
  }
  return {id,door,entryId:'bampfa-center',approach:7,pitch:-.08,wall(){},tickEntry:update,
    // Local axes, center and half-extents in district metres. Only mounted
    // geometry owns the excavation, even when no visitor is inside.

    components:[{id:'center-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'forum-track-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',color:'#ffe8ca',control:'always',groupId:id}}))],
    splitContact:i=>i===front,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x<left-3||x>right+6||z>1||z< -80)return false
      update()
      const inside=p=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.z-z)<=p.t/2
      if(leaves.some(inside)||blocks.some(p=>p.y-p.h/2<2&&inside(p)))return true
      return !locate(x,z)&&within(x,z,rim)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x<west||x>3.5||z< -north)return
      // Same .082 m roadLift as pavement.js outside the north campus.
      if(z>=0)return Math.abs(x)<=apronHalf&&z<=depth(x)?terrain(a,b)+.082:undefined
      const q=locate(x,z)
      if(q)return floor+q.y
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),q=locate(x,z)
      if(!q||z>=-.1||Math.abs(y+terrain(dx,dz)-floor-q.y)>2)return
      return {name,plans,id:q.plan.id,x,z,room:q.r.name,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=ground(dx,dz)+.09
      origin=offset
      if(!store)return
      function contact(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const leaf of leaves)leaf.hit=contact({...leaf,y:1.36,h:2.72},{sweepRadius:2.4})
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==front)return false
      const base=floor??b.base+.09
      b.doors.push({...door,y:base})
      for(const p of pieces) {
        const [a,v]=world(p.x,p.z)
        box(a,base+p.y,v,p.w,p.h,p.t,angle,p.color)
      }
      function band(a,b,y,h,color,depth=.22,z=0){
        const [u,v]=world((a+b)/2,z)
        box(u,base+y+h/2,v,b-a,h,depth,angle,color)
      }
      for(const [a,b] of [[left,-3.38],[3.1,right]]){
        band(a,b,3.88,top-base-3.88,chalk)
        band(a,b,4.1,.14,silver,.4)
        band(a,b,7.75,.23,silver,.44)
        const n=Math.floor((b-a)/2.5)
        for(let k=0;k<n;k++){
          const x=a+(k+.5)*(b-a)/n
          band(x-1,x+1,5.04,2.18,steel,.09,.14)
          for(const j of [-1,1])band(x+j*.48-.43,x+j*.48+.43,5.12,2,'#77909b',.04,.194)
        }
      }
      band(-3.38,3.1,7.78,top-base-7.78,silver)
      for(let k=0;k<18;k++){
        const z=(k+.5)*.26
        band(-3.42,3.14,7.86+.008*(17-k)**2,.18,k%2?silver:'#c4cbcc',.27,z)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      if(origin)for(const [x,d,y] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle-Math.PI/2)
        m.scale(new T.Vector3(1.16/2.78,.615/.52,1)).setPosition(a,base+y,v)
        addBench(parent,m,origin)
      }
      const windowGlass=new T.MeshStandardMaterial({color:0xb3cfd3,transparent:true,
        opacity:.21,depthWrite:false,roughness:.16})
      const trim=new T.MeshStandardMaterial({color:0x3a4041})
      const geo=new T.BoxGeometry(),mesh=new T.InstancedMesh(geo,windowGlass,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      for(const leaf of leaves){
        const node=leaf.node=new T.Group()
        node.position.set(leaf.x,0,leaf.z)
        root.add(node)
        for(const [x,y,w,h,mat] of [[0,1.36,half,2.72,windowGlass],[-leaf.k*.52,1.36,.05,2.72,trim],
          [0,.07,half,.14,trim],[0,2.66,half,.12,trim],[0,1.05,half,.045,trim]]){
          const part=new T.Mesh(geo,mat)
          part.position.set(x,y,0)
          part.scale.set(w,h,mat===trim?.07:.03)
          node.add(part)
        }
      }
      for(const k of [2,6]){
        const light=new T.PointLight(0xffedd7,k===2?35:58,14,2)
        light.position.set(...lights[k])
        root.add(light)
      }
      parent.userData.forumCut=[...world((west+3.5)/2,-north/2),Math.cos(angle),Math.sin(angle),(3.5-west)/2,north/2]
      mesh.addEventListener('dispose',()=>{geo.dispose();windowGlass.dispose();trim.dispose()})
      return true
    }}
}
