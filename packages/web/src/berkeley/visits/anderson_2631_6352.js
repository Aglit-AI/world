// map-ref: stanford-07-110-main-stair
// Anderson Collection, 314 Lomita Drive. Gallery and service circulation, 2026-12-29.
// OSM w493811440 v2, entrance n6477408364, footway w690415997.
// OpenFreeMap 20261220 z14 2631/6352 feature 31263520 has OTHER polygons.
// Overture 2026-12-16 e02c94b8-9248-41f6-bd72-fca0ac5fe8b7 12.8 m,
// above ground, no parts. Ignore the shared 5 m default. Roof outline retained.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-110
// F1 powered public door -> guest services -> grand stair. ADA entrance registration.
// https://anderson.stanford.edu/about/the-building/ confirms open double height.
// https://ennead.com/work/anderson/ 2016/06 AND1272-1 + 0465 east glazing,
// 1350-1 folded panel joints, 0193cropped dark floor, pale steps, dark rails,
// 0700 and 0910 upper oak floor, bench and track heads.
// Stanford Arts 2012-13 p20 Ennead F2: register short east edge at entry,
// stair foot ~13 m inward, west lip ~31 m. Rectify tapered well to straight
// 3.6 m run, ~2 m lateral uncertainty. Height, tread count, intermediate
// landing, furniture poses, lighting, glass bays and slider travel estimated.
// Floor registration below. Original art placements and secondary exits unresolved.
// No live walkthrough, night, cold/warm stream, through-glass or M verification.
import {andersonHang as hang,andersonAngle} from '../andersonWorks.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {installLifts,liftMounts} from '../libraryLifts.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='stanford-07-110',name='Anderson Collection at Stanford University'
const angle=andersonAngle,c=Math.cos(angle),s=Math.sin(angle)
const signs=[-1,1],glass='glass',stone='#ddcaab',white='#f4f1ea',iron='#343434',oak='#d7b895'
const sheet='https://arts.stanford.edu/wp-content/uploads/2014/09/Annual-Report-2012-13.pdf#page=20'
// Use one mesh per opaque study and two surfaces for coated glass. Journal
// thumbnails share the same metres, profile and colors, without room props.
function drawStudy(study,T){
  const {key,number,w,h,t}=study
  const group=new T.Group()
  group.name=key
  group.userData.indoorArtwork=true
  const vertices=[],colors=[],paint=new T.Color()
  function tri(a,b,c,color){
    vertices.push(...a,...b,...c)
    paint.set(color)
    for(let i=0;i<3;i++)colors.push(paint.r,paint.g,paint.b)
  }
  function quad(a,b,c,d,color){
    tri(a,b,c,color);tri(c,d,a,color)
  }
  function plane(x,y,z,a,b,color){
    quad([x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z],color)
  }
  function block(x,y,z,a,b,d,color){
    const low=z-d/2,high=z+d/2
    plane(x,y,high,a,b,color)
    plane(x,y,low,-a,b,color)
    for(const sign of signs){
      const l=x+sign*a/2,k=y+sign*b/2
      quad([l,y-b/2,low],[l,y+b/2,low],[l,y+b/2,high],[l,y-b/2,high],color)
      quad([x-a/2,k,low],[x+a/2,k,low],[x+a/2,k,high],[x-a/2,k,high],color)
    }
  }
  if(study.work.type==='painting'){
    const front=t/2+.001
    block(0,h/2,0,w,h,t,'#e9e3d8')
    if(number==='031'){
      for(const [i,color] of ['#e8bf36','#f8d652','#ffe87e','#f3da74'].entries()){
        const side=w*.966-i*w*.184
        plane(0,h/2-i*h*.046,front+i*.0008,side,side,color)
      }
    }else if(number==='092'){
      const edge=.019
      plane(-w/2+edge/2,h/2,front,edge,h,'#ece8df')
      plane(-w/4+edge/2,h/2,front,w/2-edge,h,'#161819')
      plane(w/4-edge/2,h/2,front,w/2-edge,h,'#f0efe8')
      plane(w/2-edge/2,h/2,front,edge,h,'#171819')
    }else if(number==='043'){
      for(const u of [-1,0,1])for(const v of [-1,0,1])
        plane(w*u/3,h/2+h*v/3,front,w/3,h/3,!v?'#1c1c22':!u?'#17181e':'#121217')
    }else{
      plane(0,h/2,front,w,h,'#efebe1')
      const points=[[-.42,-.22],[-.37,.24],[-.11,.456],[.32,.368],[.456,.015],[.28,-.399],[-.09,-.44]]
      const at=(i,k)=>{
        const p=points[i],l=points[(i+1)%7],m=points[(i+2)%7]
        const f=j=>(p[j]+l[j])*.5*(1-k)**2+2*k*(1-k)*l[j]+k*k*(l[j]+m[j])*.5
        return [w*f(0),h*(.5+f(1)),front+.001]
      }
      for(let i=0;i<7;i++)for(let j=0;j<9;j++)
        tri([0,h/2,front+.001],at(i,(j+1)/9),at(i,j/9),'#151616')
    }
  }else if(number==='090'){
    const plinth=.4064
    function panes(bottom,height,tint,opacity){
      const geo=new T.BoxGeometry(w,height,w)
      const material=new T.MeshStandardMaterial({color:tint,transparent:true,opacity,
        roughness:.13,metalness:.25,depthWrite:false,side:T.DoubleSide})
      const mesh=new T.Mesh(geo,material)
      mesh.position.y=bottom+height/2
      mesh.userData={glass:true,lightSource:false}
      group.add(mesh)
    }
    panes(0,plinth,'#c0dfdd',.115)
    panes(plinth,h,'#68747c',.34)
    for(const a of signs)for(const b of signs){
      const u=a*w/2,v=b*t/2,y=plinth+h/2+a*h/2
      block(u,plinth+h/2,v,.011,h,.011,'#aaa69f')
      block(0,y,v,w,.011,.011,'#bcb7ae')
      block(v,y,0,.011,.011,t,'#8e9492')
      block(u,plinth/2,v,.0045,plinth,.0045,'#c6d6d1')
    }
  }else if(number==='093'){
    // Four squared treads above a curved, narrow foot.
    const loop=[[-.5,.65],[-.25,.65],[-.25,.764],[0,.764],[0,.88],[.25,.88],[.25,1],[.5,1],
      [.47,.9],[.414,.78],[.34,.64],[.252,.52],[.123,.362],[-.045,.185],[-.166,.078],[-.26,.015],
      [-.308,0],[-.364,0],[-.408,.045],[-.45,.15],[-.484,.31],[-.5,.5]]
    for(let i=0;i<loop.length;i++){
      const [a,b]=loop[i],[u,v]=loop[(i+1)%loop.length]
      for(const sign of signs)tri([-.236*w,.532*h,sign*t/2],[a*w,b*h,sign*t/2],[u*w,v*h,sign*t/2],'#594837')
      quad([a*w,b*h,-t/2],[u*w,v*h,-t/2],[u*w,v*h,t/2],[a*w,b*h,t/2],i<8?'#a3865c':'#534535')
    }
  }else{
    for(const side of signs){
      const center=.51*side,metal='#545756'
      // Two open-ended trapezoidal folded sheets, joined at the inset lip.
      const ring=(z,bottom,top)=>[[-1,bottom],[1,bottom],[1,top],[-1,top]].map(([u,v])=>[center+w*u/2,v,z])
      const front=ring(t/2,.005,.446),join=ring(-.061,.047,.39)
      const rear=ring(-t/2,.005,h)
      for(let j=0;j<4;j++){
        const q=(j+1)%4
        quad(front[j],front[q],join[q],join[j],metal)
        quad(join[j],join[q],rear[q],rear[j],'#474c4d')
        if(!j)for(const sign of signs){
          block(center+sign*w/2,.218,-.061,.019,.343,.025,'#838586')
          block(center,.218+sign*.171, -.061,w,.019,.025,'#838586')
        }
      }
      for(let i=0;i<6;i++)for(const sign of signs){
        block(center+sign*.27,.08+.055*i,-.047,.012,.012,.01,'#b5b4ad')
        block(center-.225+.09*i,.218+sign*.17,-.047,.012,.012,.01,'#b5b4ad')
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:number==='099'?.43:.74,metalness:number==='099'?.5:.08}))
  mesh.userData={glass:false,lightSource:false}
  group.add(mesh)
  return group
}
export function andersonFigure(id,{T,parent}){
  const study=hang.find(o=>o.key===id)
  if(study)parent.add(drawStudy(study,T))
}

export function apply(data,frame,key,i,j){
  if(i!==2631||j!==6352)return
  const [cx,cz]=frame.position(37.4336657,-122.1704959)
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-cx,b.z-cz)>50)continue
    const ring=b.rim[0]
    if(![[-52.59,-33.67],[-31.73,-27.51],[7.16,-21.35],[-3.75,10.9],[-34.1,.47],[-57.81,-3.8]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.35)))continue
    const art=museum(world,local,ring)
    planting(data,world)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.8,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#bfbab1'})
    return
  }
}

// 07-110. FIMS 2015, OpenFreeMap 20261227 path features 3333707230,
// 89637170. The gallery cantilevers over the south walk. Stop at the
// Cantor crossing and keep the lawn, sculpture and neighbor under their owner.
// https://maps.stanford.edu/ada/pdf/ADAMAP07-110.pdf
// https://ennead.com/work/anderson/ AND0465, 0379, 0853, 0878, 1230-1,
// 1272-1 and 1350-1. Plant locations, profiles and offsets photo estimates.
function planting(data,world){
  function place(x,z,kind,h){
    const [u,v]=world(x,z),cell=data.cells.get(Math.floor(u/128)+','+Math.floor(v/128))
    if(!cell?.trees||cell.trees.some(([px,pz])=>Math.hypot(px-u,pz-v)<(h>2?2.4:.62)))return
    cell.trees.push([u,v,'garden',{kind,height:h}])
  }
  // Retain mapped specimens. Front tree group, mulched walk edge and
  // low understory below the trees along the north side of the gallery.
  for(const [x,z,h] of [[5,15,8.5],[7.8,17.3,7.3],[-14,10,7.5],[24,-9,5.5],
    [23,-18,5],[22,-29,5.7],[-17,-8,5.4],[-18,-17,6],[-19,-26,5.6],[-20,-39,6.4]])
    place(x,z,'tree_round_a',h)
  for(const [u,v,n] of [[26,-8,14],[24,-24,12],[-15,-6,9],[-16.5,-19,8],[-18,-34,8]])
    for(let j=0;j<n;j++)place(u+.47*Math.cos(2*j),v-.93*j,'shrub',.46+.12*(j%4))
}

function museum(world,local,ring){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}

  const pieces=[],panes=[],blocks=[],lights=[],rise=.15,H=36*rise
  const rim=ring.map(p=>local(...p))
  const front=i=>Math.abs(rim[i][1])<1&&Math.abs(rim[(i+1)%rim.length][1])<1
  const plans=['1','2'].map((level,i)=>({building:id,id:level,floorLabel:level,revision:6,
    y:i*H,partial:true,estimated:true,rooms:[],features:[],doors:[],footprints:[],windows:[],furniture:[],
    source:'https://www.usmodernist.org/AR/AR-2014-12.pdf#page=100',reference:i?sheet:'https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-110'}))
  const [lo,hi]=plans
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  // Ennead, Architectural Record December 2014 p.100, both plans and A–A.
  // East door and west gallery edge align with n6477408364 and w493811440.
  // The drawn scale is 30 ft. Rectify wall offsets to the existing grand
  // stair, landing and six-sided map envelope. Interior fittings estimated.
  // https://www.usmodernist.org/AR/AR-2014-12.pdf#page=100
  // https://anderson.stanford.edu/visit/accessibility-guidelines/
  const lifts=[
    {id:id+'-service',name:'Service elevator',xs:[13.3],z:-5.6,dir:-1,levels:['1','2']},
    {id:id+'-visitor',name:'Visitor elevator',xs:[.6],z:-40.2,dir:1,levels:['1','2']}
  ]
  const returns=[{x:7.2,d:6.8,label:'East stair'},{x:6.8,d:40,label:'West stair'}]
  const zones=(plan,rows)=>{
    for(const [key,name,l,r,a,b,kind='hall'] of rows)
      plan.rooms.push({id:key,name,x:l,z:-b,w:r-l,d:b-a,kind})
  }
  for(const plan of plans){
    for(const bank of lifts){
      const x=bank.xs[0],z=bank.z
      const a=Math.min(-z,-z+bank.dir*2.55)
      zones(plan,[[bank.id,bank.name,x-1.5,x+1.5,a,a+2.55,'lift']])
      plan.features.push({id:bank.id,kind:'lift',name:bank.name,x,z,liftDir:bank.dir,to:[plan===lo?'2':'1']})
      plan.doors.push([x,z,1.56,0])
      for(const sign of signs)plan.footprints.push({kind:'partition',points:
        [[-.06,0],[.06,0],[.06,2.55],[-.06,2.55]].map(([u,v])=>[x+sign*1.44+u,z-bank.dir*v])})
    }
    for(const {x,d,label} of returns){
      const key=id+'-stair-'+d
      zones(plan,[[key,label,x,x+3.6,d,d+6.15,'stairs']])
      const u=x+(plan===lo?.9:2.7)
      plan.features.push({id:key+plan.id,kind:'stairs',connectionId:key,name:label,x:u,z:-d,to:[plan===lo?'2':'1']})
      plan.doors.push([u,-d,1.6,0])
    }
  }
  zones(lo,[
    ['lobby','Lobby',-8.5,17.6,0,6],['service','Guest services',-5,10,6,12],
    ['hall','Stair hall',-.8,2.2,12,30],['lower','Grand stair',2.2,5.8,12,21,'stairs'],
    ['east','East gallery',-8.5,-1,9.8,18],['resource','Resource center · Library and study area',-8.5,-1,18,34.5],
    ['north','Wisch Family Gallery',5.8,14,12,25],['study','Conference room',-8.5,-1,34.5,40],
    ['restroom-a','West restroom',6.4,12,29,33,'restroom'],['restroom-b','East restroom',6.4,12,25,29,'restroom'],
    ['plant','Mechanical room',2.4,6.4,30,33],['office','Administration',6.4,14,33,40],
    ['office-west','Office',-8.5,-1,40,45],['storage','Storage',-9,14,46,54.8],
    ['prep','Preparation room',3,6.8,40,46],['receiving','Receiving',-9,14,45,46],
    ['west','West corridor',-1,6.4,30,40],['arcade','South corridor',-8.5,-1,6,9.8],
    ['east-lift','Elevator lobby',10,17.6,5.6,12],['back','Service hall',-9,14,40,46.2],
    ['north-hall','North corridor',12,14,25,33],['core','Core passage',-1,-.8,12,30]
  ])
  zones(hi,[
    ['upper','Grand stair',2.2,5.8,21,30,'stairs'],['landing','Main galleries',-.8,9,30,36],
    ['east','Lomita gallery',-10.5,18,0,12],['south-east','South gallery',-10.5,-.8,12,21],
    ['south-west','South gallery',-10.5,-.8,21,30],['north-east','North gallery',5.8,14,12,21],
    ['north-west','North gallery',5.8,14,21,30],['central','Central gallery',-10.5,14,30,40],
    ['cross','Cross gallery',-10.5,14,40,46.2],['west','West gallery',-10.5,14,46.2,55.4]
  ])
  lo.doors.push([0,0,2.16,0],[4,-12,3.6,0])
  hi.doors.push([4,-30,3.6,0])
  lo.features.push({id:id+'-main',name:'Lomita Drive',kind:'exit',x:0,z:0,to:[],publicEntry:true,outdoors:true},
    {id:id+'-desk',name:'Guest services',kind:'service',x:-2.5,z:-7,to:[]})
  for(const plan of plans)plan.features.push({id:id+'-stair-'+plan.id,kind:'stairs',
    name:'Grand stair',connectionId:id+'-grand',x:4,z:plan===lo?-13:-29,to:[plan===lo?'2':'1']})
  // Campus Access Guide 07-110 (checked 2026-12-29) locates the visitor
  // lift at the rear by the resource center and confirms three powered
  // doorways beyond the main entry. Slide mechanism and widths inferred.
  const flank=rim.findIndex(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    return x< -10&&u< -10&&Math.max(z,v)>-36&&Math.min(z,v)<-40
  })
  const lintel=2.72,sideD=37.8
  const ports=[{id:'restroom-east',x:11.84,d:26.8,w:1.6},{id:'restroom-west',x:11.84,d:30.8,w:1.6}]
  if(flank>=0){
    const w=2.4
    ports.push({id:'resource-exit',x:-8.66,d:sideD,w})
    lo.doors.push([-8.5,-sideD,0,w])
    lo.features.push({id:id+'-resource-exit',name:'Resource center exit',kind:'exit',x:-8.5,z:-sideD,to:[],publicEntry:true,outdoors:true})
    for(const sign of signs)add(-8.5,sideD+sign*w/2,lintel/2,.17,lintel,.13,iron,true)
  }
  const panels=ports.flatMap(port=>signs.map(sign=>({...port,sign,z:-port.d+sign*port.w/4})))
  const panelZ=(leaf,t)=>-leaf.d+leaf.sign*(leaf.w/4+t*(leaf.w/2+.04))
  function openPorts(x,z,y,amount){
    for(const port of ports){
      const leaves=panels.filter(p=>p.id===port.id)
      const target=Math.abs(y)<2.55&&Math.abs(x-port.x)<2.25&&Math.abs(z+port.d)<port.w/2+.62?1:0
      const from=port.slide??0
      if(target===from)continue
      const to=from+Math.max(-amount,Math.min(amount,target-from))
      if(y<lintel&&y> -1.85&&leaves.some(leaf=>{
        const a=panelZ(leaf,to),u=Math.max(0,Math.abs(x-leaf.x)-.043)
        const v=Math.max(0,Math.min(a,leaf.z)-leaf.w/4-z,z-Math.max(a,leaf.z)-leaf.w/4)
        return Math.hypot(u,v)<(G.player?.shape?.r??.4)+.003
      }))continue
      port.slide=to
      for(const leaf of leaves){
        leaf.z=panelZ(leaf,to)
        if(leaf.mesh)leaf.mesh.position.z=leaf.z
        if(leaf.row)leaf.row[2]=leaf.z
        if(leaf.hit){
          const [u,v]=world(leaf.x,leaf.z)
          leaf.hit.x=origin.x+u;leaf.hit.z=origin.z+v
        }
      }
    }
  }
  const arcade=i=>rim[i][0]<-10&&rim[(i+1)%rim.length][0]<-10
  const paths=[]
  // The lower south wall is recessed. Each grade patch uses one diagonal
  // for triangles and the floor query. Keep the eastern ramp untouched.
  function layWalk(ground,base){
    paths.length=0
    const height=(x,z)=>{
      const g=ground(...world(x,z))+.089
      if(z>=7&&x>=-4.5&&x<0)return g-.077*Math.max(0,1-(z-7)/3.12)
      if(z>0||x> -8.5)return g
      const t=Math.min(1,Math.max(0,(-x-8.5)/5),Math.max(0,1-Math.abs(z+sideD)/6))
      const weight=Math.max(0,1-Math.abs(z+sideD)/6)*(1-t)
      return g*(1-weight)+base*weight
    }
    function strip(x0,x1,z0,z1,nx,nz,mulch=false){
      const w=(x1-x0)/nx,t=(z1-z0)/nz
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        const x=x0+i*w,z=z0+j*t
        const y=(a,b)=>mulch?ground(...world(a,b))+.034:height(a,b)
        const a=y(x,z),b=y(x+w,z),m=y(x,z+t),r=y(x+w,z+t)
        const color=mulch?['#ae8055','#af835b','#ac7c4f'][(j+2*i)%3]:
          ['#dacdb7','#d7cab4','#d7c9b3','#d8cbb6'][(i+3*j)%4]
        const sample=(u,v)=>{
          const p=(u-x)/w,q=(v-z)/t
          return p+q<=1?a+p*(b-a)+q*(m-a):r+(1-p)*(m-r)+(1-q)*(b-r)
        }
        paths.push({x,z,w,t,a,b,m,r,color,sample,mulch})
      }
    }
    strip(-4.45,-.26,7,33.6,2,17)
    strip(-20.8,-4.5,1.2,4.4,9,2)
    strip(-13.9,-8.5,-40,0,3,26)
    strip(-15.3,-9,-48,-40,4,5)
    strip(-13.9,-8.5,0,1.2,3,1)
    strip(-22.8,-13.9,-32.85,-29.95,6,2)
    strip(-23.75,-20.8,-30,3.5,2,21)
    strip(-15.25,-13.9,-29.95,0,1,15,true)
    strip(-10.9,-5,5.2,22,3,9,true)
    strip(.3,10.7,7.5,23.4,5,8,true)
    strip(23.8,28,-33,-4,3,15,true)
  }
  function connector(x,z){
    if(x>-.25||x< -23.76||z< -48||z>33.6)return
    return paths.find(p=>!p.mulch&&x>=p.x&&x<=p.x+p.w&&z>=p.z&&z<=p.z+p.t)?.sample(x,z)
  }
  // Cut the slabs around the wells before creating either the contact or
  // the visible floor. One datum for the stairs, cabin, maps and furniture.
  const shafts=lifts.map(({xs:[x],z,dir})=>[x-1.5,x+1.5,Math.min(-z,-z+dir*2.55),Math.max(-z,-z+dir*2.55)])
  const weather=[]
  for(const plan of plans){
    const holes=[...shafts,...returns.map(({x,d})=>[x,x+3.6,d,d+6.15])]
    if(plan===hi)holes.push([-.8,5.8,12,30])
    const bands=plan===lo?[[-8.5,17.6,0,12],[-8.5,14,12,40],[-9,14,40,54.8]]:
      [[-10.5,18,0,12],[-10.5,14,12,55.4]]
    for(const [l,r,a,b] of bands){
      const cuts=[...new Set([a,b,...holes.flatMap(q=>q.slice(2)).filter(d=>d>a&&d<b)])].sort((x,y)=>x-y)
      weather.push({x:(l+r)/2,z:-(a+b)/2,w:r-l,t:b-a,bottom:plan.y-.22,top:plan===hi?12.2:H})
      for(let j=1;j<cuts.length;j++){
        const start=cuts[j-1],end=cuts[j],d=(start+end)/2
        let u=l
        for(const [x,y] of [...holes.filter(q=>d>q[2]&&d<q[3]).sort((m,n)=>m[0]-n[0]),[r,r]]){
          if(x>u)add((u+x)/2,d,plan.y-.11,x-u,.22,end-start,plan===lo?'#615f5b':oak,true)
          u=Math.max(y,u)
        }
      }
    }
  }
  function partition(plan,along,k,l,r,gaps=[],finish=white,h=plan===lo?5.18:5.2){
    let cursor=l
    for(const [a,b] of [...gaps,[r,r]]){
      if(a>cursor){
        const mid=(a+cursor)/2
        add(along?mid:k,along?k:mid,plan.y+h/2,along?a-cursor:.16,h,along?.16:a-cursor,finish,true)
      }
      if(b>a){
        const mid=(a+b)/2
        plan.doors.push(along?[mid,-k,b-a,0]:[k,-mid,0,b-a])
        if(plan===lo)add(along?mid:k,along?k:mid,3.95,along?b-a:.16,2.46,along?.16:b-a,finish,true)
      }
      cursor=b
    }
  }
  // A lower and upper flight meet at the same half-height return.
  for(const {x,d} of returns){
    for(const side of [0,3.6])add(x+side,d+3.075,5.7,.13,11.4,6.15,white,true)
    add(x+1.8,d+6.15,5.7,3.6,11.4,.12,white,true)
    add(x+1.8,d+2.25,5.7,.12,11.4,4.5,white,true)
    add(x+1.8,d+5.325,H/2-.12,3.6,.24,1.65,oak,true)
    add(x+2.7,d,1.35,1.8,2.7,.12,white,true)
    add(x+.9,d,H+.6,1.8,1.2,.12,glass,true)
    for(let j=0;j<36;j++){
      const side=j<18?0:1,u=x+.9+side*1.8,v=d+((side?35-j:j)+.5)*.25,y=(j+1)*rise
      add(u,v,y-.106,1.79,.212,.25,oak,true)
      add(u+(side?-.77:.77),v,y+.9,.06,.06,.25,iron)
    }
  }
  // Short east face. Clear glazing below the three folded cladding bands.
  const xs=rim.filter(p=>Math.abs(p[1])<1).map(p=>p[0])
  const left=Math.min(...xs),right=Math.max(...xs)
  for(const [a,b] of [[-8.5,-5],[-5,-1.08],[1.08,10],[10,right]]){
    const glazed=a>=-5&&b<=10,n=Math.ceil((b-a)/1.65),w=(b-a)/n
    for(let j=0;j<n;j++){
      const x=a+w*(j+.5)
      add(x,.17,2.5,w,5,.06,glazed?glass:stone,true)
      if(glazed&&!(a===1.08&&j===0))add(x-w/2,.17,2.5,.055,5,.17,iron)
    }
  }
  add(0,.17,3.83,2.16,2.34,.06,glass,true)
  for(const x of [-1.11,1.11])add(x,.17,1.34,.06,2.68,.19,iron,true)
  add(0,.17,2.71,2.24,.1,.2,iron)
  add((left+right)/2,-.46,5.12,right-left,.24,1.58,white)
  for(let j=0;j<3;j++){
    const w=(right-left)/24
    for(let i=0;i<24;i++){
      const x=left+(i+.5)*w,y=6.4+2.56*j
      if(j<2&&i>=6&&i<18){
        add(x,.1,y,w,2.56,.06,glass,true)
        add(x-w/2,-.06,y,.09,2.56,.42,iron)
      }else{
        add(x,0,y,w,2.56,.32,i%2?stone:'#e1cfb3')
        add(x-w/2,-.19,y,.038,2.56,.085,'#baa484')
      }
    }
    add((left+right)/2,-.18,5.12+2.56*j,right-left,.045,.12,'#aa967b')
  }
  // Same apertures through the inner plaster and outer panel field.
  // The Cantor-facing picture window has a deep zinc box reveal.
  function windows(x,a,b,y,h,n){
    const step=(b-a)/n
    for(let j=0;j<n;j++)add(x,a+(j+.5)*step,y+h/2,.052,h,step,glass,true)
    for(let j=0;j<=n;j++)add(x,a+j*step,y+h/2,.16,h,.068,iron,true)
    for(const u of [y,y+h])add(x,(a+b)/2,u,.17,.115,b-a,iron)
  }
  windows(-8.5,11,34,0,5.18,15)
  windows(-10.5,15,28,H,4.82,10)
  add(-10.5,21.5,H+5.86,.16,2.08,13,white,true)
  for(const d of [15,28])add(-11.63,d,7.65,2.32,5.12,.135,iron,true)
  for(const y of [5.23,10.2])add(-11.63,21.5,y,2.34,.16,13.16,iron,true)
  for(const d of [3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51]){
    add(d<40?-9.7:-10.4,d,5.065,.16,.06,.16,'#baa68d')
  }
  for(const x of [left+(right-left)*.25,left+(right-left)*.75])
    add(x,-.36,7.69,.17,5.28,.8,iron)
  for(const y of [5.19,10.23])add((left+right)/2,-.36,y,(right-left)/2,.16,.82,iron)
  // Close each stepped edge of the registered rectangle under the outer skin.
  for(const plan of plans){
    const bottom=plan===lo,l=bottom?-8.5:-10.5,r=bottom?17.6:18,b=bottom?54.8:55.4
    const rail=(along,k,u,v,tone)=>partition(plan,along,k,u,v,[],tone,bottom?5.18:6.8)
    rail(false,r,0,12,white)
    rail(true,12,14,r,white)
    rail(false,14,12,b,white)
    rail(true,b,bottom?-9:l,14,white)
    if(bottom&&flank>=0){
      rail(false,l,0,11,white)
      rail(false,l,34,sideD-1.2,white)
      rail(false,l,sideD+1.2,40,white)
      add(l,sideD,(5.18+lintel)/2,.16,5.18-lintel,2.4,white,true)
    }else if(!bottom){
      rail(false,l,0,15,white)
      rail(false,l,28,b,white)
    }else rail(false,l,0,40,white)
    if(bottom){rail(true,40,-9,l,white);rail(false,-9,40,b,white)}
  }
  // Keep the hall beside the grand stair open through to the west core.
  partition(lo,false,-.8,10,40,[[13,15],[20,22],[29.5,31.5],[36.5,38.5]])
  partition(lo,true,10,-8.5,-.8,[[-4.9,-2.4]])
  partition(lo,true,18,-8.5,-.8,[[-3.6,-2]])
  partition(lo,true,34.5,-8.5,-.8,[[-4,-2]])
  partition(lo,true,40,-8.5,-1,[[-3.5,-1.8]])
  partition(lo,true,46.45,-9,14,[[-5,-2],[.3,2.1],[4,6],[11.4,13.6]])
  partition(lo,false,-1,40,45,[[43,44.7]])
  partition(lo,false,5.8,12,25,[],'#c7c5c2')
  partition(lo,true,13,5.8,14,[[11,13.7]])
  partition(lo,true,25,5.8,12)
  partition(lo,false,2.4,30,33,[[30.8,32.6]])
  partition(lo,false,6.4,25,33)
  partition(lo,false,12,25,33,[[26,27.6],[30,31.6]])
  partition(lo,true,29,6.4,12)
  partition(lo,true,33,2.4,14,[[4.1,6],[12.2,13.8]])
  partition(lo,false,6.4,33,40,[[34,36]])
  partition(lo,true,40,6.4,14,[[7.2,10.4],[11.5,13.5]])
  for(const d of [27,31]){
    lo.features.push({id:id+'-wc-'+d,kind:'restroom',name:'Restroom',x:9.7,z:-d,to:[]})
    for(const shift of [-1,1]){
      add(7.28,d+shift,.24,.86,.48,.56,white,true)
      add(6.75,d+shift,.63,.34,.83,.6,white,true)
    }
    add(7.9,d,1.03,2.8,2.06,.084,'#adada3',true)
    add(10.5,d-1.57,.86,2,.14,.72,white,true)
  }
  // F2 open loops on either side of the stair. The lower guards close the
  // void without blocking the views between full-height gallery walls.
  for(const x of [-.8,5.8]){
    partition(hi,false,x,12,30,[],glass,1.19)
    add(x,21,H+1.21,.09,.055,18,iron)
    for(const d of [13.7,21,28.3])partition(hi,false,x,d-1.53,d+1.53,[],'#e3e0da')
  }
  partition(hi,true,12,-.8,5.8,[],glass,1.19)
  partition(hi,true,30,-.8,2.2,[],glass,1.19)
  for(const d of [12.8,21,29.65,38]){
    partition(hi,true,d,-8.1,-1.95)
    if(d!==12.8)partition(hi,true,d,7.15,12.75)
  }
  partition(hi,true,46.45,-9,12.6,[[-5,-2.5],[2.9,5.8],[10.5,12.6]])
  // Exposed ceiling strips echo the rising perimeter in section A–A.
  for(let j=0;j<14;j++){
    const x=-9.625+j*1.75,h=11.18+.085*Math.abs(x-2)
    add(x,27.7,h,1.75,.18,55.4,white,true)
    if(j%2===1){
      add(x,27.7,h-.145,.052,.092,50,iron)
      for(let d=5;d<54;d+=4)add(x,d,h-.27,.17,.22,.15,white)
    }
  }
  add(16,6,12.19,4,.19,12,white,true)
  // The long stretches of white partition and oak strips are intentionally
  // free of copied art. Casework marks the resource and work rooms below.
  function fitting(x,d,w,t,h,color){
    lo.furniture.push([x,-d,w,t])
    add(x,d,h/2,w,h,t,color,true)
  }
  for(const d of [21,25.8,30.6]){
    fitting(-4.6,d,2.55,1.12,.78,oak)
    for(const side of signs)fitting(-4.6,d+side*.96,.57,.58,.46,'#855e43')
    fitting(-8,d,.59,4.25,2.45,'#826343')
    for(let k=0;k<6;k++){
      add(-7.68,d,.3+k*.38,.17,.06,4.22,oak)
      for(let n=0;n<24;n++)add(-7.65,d-1.91+n*.166,.475+k*.38,.1,.27,.14,
        ['#806349','#536472','#bf774d','#d0b991','#6f4540'][(n*k+n+2*k)%5])
    }
  }
  for(const [x,d] of [[-5.4,37],[-5.5,42.5],[9,36.5],[11.9,36.5]]){
    fitting(x,d,1.74,.83,.77,oak)
    fitting(x,d+.85,.56,.51,.45,iron)
    add(x,d,1.15,.68,.49,.07,iron,true)
    add(x,d,.875,.065,.21,.065,iron)
  }
  for(const x of [-7,-3,1,5,9,13])for(const d of [48.3,52.1]){
    fitting(x,d,1.5,2.3,1.65,'#b79467')
    for(const u of [-.58,.58])add(x+u,d,.83,.095,1.7,2.36,'#dbbd91')
  }
  fitting(5.26,31.5,1.27,2.02,2.25,'#77848a')
  partition(lo,true,30,2.4,5.8)
  for(const [x,d,w,t] of [[-5,15,2.75,.78],[10,20,1.8,.8]])fitting(x,d,w,t,1.01,white)
  lo.furniture.push([-3,-7.7,3.45,1.02])
  // Polished lobby scoring and staggered oak joints on the landing.
  for(let i=-4;i<10;i++)add(i,6,.002,.009,.004,12,'#494846')
  for(let i=1;i<12;i++)add(2.5,i,.002,15,.004,.01,'#494846')
  for(let i=0;i<49;i++)add(-.7+i*.2,33,H+.002,.009,.004,6,i%3?'#ba9872':'#c6a67f')
  add(-3,7.7,.52,3.3,1.04,.92,oak,true)
  add(-3,7.7,1.06,3.45,.06,1.02,white,true)
  const bench={x:7.35,z:-33,w:2.1,d:.546,h:.495}
  hi.furniture.push([bench.x,bench.z,bench.w,bench.d])
  const seatStart=blocks.length
  for(let j=0;j<6;j++)add(7.35,33+(j-2.5)*.092,H+.45,2.1,.09,.086,'#b99469',true)
  for(const x of [6.6,8.1])add(x,33,H+.2,.09,.4,.48,iron,true)
  const seatParts=new Set(blocks.slice(seatStart))
  // Keep the transforms shared by map markers, contact and inspection.
  const collection=hang.map(study=>{
    const {x,y,z,w,h,t,key,number,work}=study
    const height=h+(number==='090'?.4064:0)
    const [u,v]=world(x,z)
    hi.features.push({id:key,x,z,kind:'art',name:work.title,to:[]})
    for(const offset of number==='099'?[-.51,.51]:[0]){
      const part={x:x+offset,z,w,h:height,t,y:H+y+height/2}
      blocks.push(part)
      seatParts.add(part)
      hi.furniture.push([part.x,z,w,t])
    }
    if(work.type==='painting')add(x+w/2+.25,-z-.02,H+1.31,.17,.112,.018,white)
    return {...study,u,v,group:null}
  })
  function exhibitAt(x,z){
    let best=null,distance=Infinity
    for(const {key,group,x:a,z:b,u,v,work} of collection){
      if(!group?.visible||!group.parent?.visible||!group.parent.parent?.visible)continue
      const gap=z-b,side=x-a,r=Math.hypot(side,gap)
      if(work.type==='painting'?(gap<.18||gap>2.65||Math.abs(side)>1.42):r>2.2)continue
      if(r>=distance)continue
      best={id:key,work,x:u,z:v,radius:1.1,viewBase:floor+H,group}
      distance=r
    }
    return best
  }
  for(const start of [-8.4,6.2])for(let i=0;i<36;i++)
    add(start+.2*i,21.5,H+.002,.008,.004,17,i%3?'#ba9872':'#c6a67f')
  const steps=[]
  for(let i=0;i<36;i++){
    const a=12+i*.45+(i>=18?1.8:0),t=i===17?2.25:.45,y=(i+1)*rise
    steps.push({a,b:a+t,y})
    add(4,a+t/2,y-.035,3.6,.07,t,oak,true)
    add(4,a+.025,y-.11,3.6,.15,.05,white,true)
    add(4,a+t/2,y-.22,3.6,.3,t,'#b5b1ab',true)
    for(const x of [2.25,5.62]){
      add(x,a+t/2,y+.94,.052,.065,t,iron,true)
      if(i)add(x,a,y+.865,.052,.16,.052,iron)
      if(i%3===0||i===17||i===35)add(x,a+.03,y+.47,.05,.94,.05,iron,true)
    }
    add(2.25,a+t/2,y+.43,.035,.86,t,glass,true)
  }
  for(const [x,d,y] of [[1,4,5],[4,16,12],[4,26,12],[4,33,12]]){
    add(x,d,y,.065,.08,4,iron)
    for(const k of signs)add(x,d+k,y-.12,.16,.22,.15,white)
    lights.push([x,y-.28,-d-1])
  }
  // The walking surface and visible triangles share the same diagonal.
  function apron(base,ground){
    const nodes=Array.from({length:9},(_,i)=>Array.from({length:15},(_,j)=>{
      const [x,z]=world((i-4)*1.125,j*.5)
      return [x,base+(ground(x,z)+.012-base)*j/14,z]
    }))
    function height(a,b){
      const x=Math.max(0,Math.min(8,a/1.125+4)),z=Math.max(0,Math.min(14,b*2))
      const i=Math.min(7,Math.floor(x)),j=Math.min(13,Math.floor(z))
      const A=nodes[i][j][1],B=nodes[i+1][j][1],C=nodes[i][j+1][1],D=nodes[i+1][j+1][1]
      const u=x-i,v=z-j
      return u+v<=1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)
    }
    return {nodes,height}
  }
  let floor,terrain,origin,ramp,slide=0,last=0
  const track=(k,t)=>k*(.54+1.24*t)
  const moving=signs.map(k=>({k,x:k*.54,z:0,w:1.08,t:.055}))
  function safe(from,to){
    const actor=G.player,p=actor?.pos
    if(!p||!origin)return true
    const feet=p.y-origin.y-floor
    if(feet>=2.67||feet+(actor.shape?.h??1.85)<=0)return true
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const dz=Math.max(0,Math.abs(z)-.028)
    return moving.every(({k})=>{
      const a=track(k,from),b=track(k,to)
      const dx=Math.max(0,Math.min(a,b)-.54-x,x-Math.max(a,b)-.54)
      return dx*dx+dz*dz>=((actor.shape?.r??.4)+.005)**2
    })
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    tickCars(x,z,p.y-origin.y-floor)
    openPorts(x,z,p.y-origin.y-floor,amount*.7)
    if(slide===target||!safe(slide,target))return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.row[0]=leaf.x=track(leaf.k,slide)
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2

  const locate=(plan,x,z)=>plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  const mounts=liftMounts()
  function mountLifts({T,parent,offset,solid,store,box}){
    const base=offset.y+floor,root=new T.Group()
    root.position.set(dx,floor,dz)
    root.rotation.y=angle
    parent.add(root)
    const hit=(x,y,z,w,h,t)=>{
      const [a,b]=world(x,z)
      return store.add(solid(offset.x+a,offset.z+b,w/2,t/2,angle,base+y,base+y+h,'smooth',{noGrip:true}))
    }
    let unit=mounts.current?.unit
    if(!unit){
      const faces=[],rig=new T.Group()
      const record=wall=>(...args)=>faces.push({wall,args})
      const lift=installLifts({fittedJambs:true,G,T,root:rig,base,plans,zone(){},
        wall:record(true),box:record(false),liftBanks:lifts})
      unit={faces,rig,lift}
    }
    const {faces,lift}=unit
    for(const {wall,args} of faces){
      const [x,y,z,w,h,t,tint]=args,[u,v]=world(x,z)
      box(u,floor+y+(wall?h/2:0),v,w,h,t,angle,tint)
      if(wall)hit(x,y,z,w,h,t)
    }
    const activate=lift.prepareBind((x,z,t=.12)=>hit(x,0,z,1.57,2.56,t),base)
    const cars=lifts.map(({xs:[x],z,dir})=>{
      const mid=z-dir*1.275
      return {x,mid,contact:hit(x,lift.surface(x,mid)-.17,mid,2.78,.17,2.55)}
    })
    mounts.stage({parent,root,store,unit,base,cars},activate,()=>{})
  }
  function tickCars(x,z,feet){
    const active=mounts.current
    if(!active)return
    const {unit:{lift},base,cars}=active
    lift.tick(x,z,feet,true)
    for(const car of cars){
      const y=lift.surface(car.x,car.mid)
      car.contact.top=base+y
      car.contact.lo=base+y-.17
    }
  }
  function playerHeight(){
    return origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  }
  function deck(x,z,feet=playerHeight()){
    const d=-z
    const car=mounts.current?.unit.lift.surface(x,z)
    if(car!=null)return car
    for(const stair of returns){
      const u=x-stair.x,v=d-stair.d
      if(u<0||u>3.6||v<0||v>6.15)continue
      if(v>=4.5)return H/2
      return (u<1.8?1+Math.floor(v*4):36-Math.floor(v*4))*rise
    }
    if(x>=2.2&&x<=5.8&&d>=12&&d<30)
      return steps.find(t=>d<t.b-.00001)?.y??H
    return feet>H/2?H:0
  }
  const barriers=blocks
  const obstacles=plans.flatMap(plan=>{
    const rows=[]
    for(const p of barriers)for(const r of plan.rooms){
      const a=Math.max(r.x,p.x-p.w/2),b=Math.min(r.x+r.w,p.x+p.w/2)
      const l=Math.max(r.z,p.z-p.t/2),u=Math.min(r.z+r.d,p.z+p.t/2)
      if(a>=b||l>=u)continue
      const y=r.kind==='stairs'?deck((a+b)/2,(l+u)/2):plan.y
      if(p.y+p.h/2<=y+.01||p.y-p.h/2>=y+2)continue
      if(!seatParts.has(p))plan.footprints.push({kind:p.h>1?'partition':'furniture',points:[[a,l],[b,l],[b,u],[a,u]]})
      rows.push([(a+b)/2,p.y-p.h/2,(l+u)/2,b-a,p.h,u-l])
    }
    return rows
  })
  const endX=p=>track(p.k,1)
  const contact=(p,x)=>[x,0,p.z,p.w,2.67,.056]
  const fixed=obstacles.length
  for(const p of moving)obstacles.push(p.row=contact(p,p.x))
  const portContact=(p,z)=>[p.x,0,z,.084,lintel,p.w/2]
  for(const p of panels)obstacles.push(p.row=portContact(p,p.z))
  function reviewObstacles(){
    if(!moving.every(p=>p.hit&&p.group))return obstacles
    if(!panels.every(p=>p.hit&&p.mesh))return obstacles
    return obstacles.slice(0,fixed).concat(moving.map(p=>contact(p,endX(p))),panels.map(p=>portContact(p,panelZ(p,1))))
  }
  const art={id,door,hasExhibits:true,tickEntry:update,entryId:id+'-main',approach:7,pitch:-.08,wall(){},
    components:[...['soffit','south-panels','zinc-frame','mulch','paths'].map(key=>({
      id:id+'-'+key,glass:false,lightSource:false})),...panes.map((p,i)=>({id:'pane-'+i,glass:true,lightSource:false})),
      ...collection.map(p=>({id:p.key,glass:false,lightSource:false})),
      {id:'anderson-2014-1-090-glass',glass:true,lightSource:false},
      ...moving.map(p=>({id:'leaf-'+p.k,glass:true,lightSource:false})),
      ...panels.map(p=>({id:id+'-'+p.id+'-'+p.sign,glass:p.id==='resource-exit',lightSource:false})),
      ...lights.map((position,i)=>({id:'track-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:i===0?'1':'2',color:'#fff1d9',control:'always',groupId:id}}))],
    splitContact(i){
      // The recessed wall, glazing and moving leaves own contact here.
      return front(i)||arcade(i)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>40||Math.abs(z)>70)return false
      update()
      if(moving.some(p=>contains(p,x,z)))return true
      if(playerHeight()<lintel&&panels.some(p=>Math.abs(p.x-x)<.042&&Math.abs(p.z-z)<p.w/4))return true
      if(playerHeight()<4.8&&x<(z< -40?-9:-8.5)&&z>=-56&&z<=0)return false
      if(locate(lo,x,z)||locate(hi,x,z)){
        const h=deck(x,z)
        return blocks.some(p=>p.y+p.h/2>h+.1&&p.y-p.h/2<h+1.9&&contains(p,x,z))
      }
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside&&z<-.02
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      const apronHeight=playerHeight()<4.8?connector(x,z):undefined
      if(apronHeight!=null)return apronHeight
      if(x< -14||x>18||z>7||z< -56)return
      update()
      if(z>=0&&Math.abs(x)<4.5)return ramp.height(x,z)
      if(locate(lo,x,z)||locate(hi,x,z)&&(!(x< -8.5)||playerHeight()>H/2))return floor+deck(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor,h=deck(x,z,feet)
      const lift=mounts.current?.unit.lift
      const plan=lift?.ridingFrom(x,z)??(x>=2.2&&x<=5.8&&z<=-12&&z> -30?
        (z<=-21?hi:lo):h>H/2?hi:lo)
      const room=locate(plan,x,z)
      if(!room||z>=-.03||feet<h-.6||feet>h+2.2)return
      const exhibit=plan===hi&&Math.abs(feet-H)<.45?exhibitAt(x,z):null
      return {name,plans,exhibit,id:plan.id,room:room.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true,
        liftStops:lift?.stops}
    },
    interior(b,kit){
      const {ground,store,offset,solid}=kit
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz))+.08
      origin=offset
      ramp=apron(floor,ground)
      layWalk(ground,floor)
      if(!store||!offset)return
      for(const leaf of panels){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(u+offset.x,v+offset.z,.042,leaf.w/4,angle,
          offset.y+floor,offset.y+floor+lintel,'smooth',{sweepRadius:2.45,noGrip:true}))
      }
      for(const {x,z,w,t,a,b,m,r,sample,mulch} of paths){
        if(mulch)continue
        const [u,v]=world(x+w/2,z+t/2)
        store.add(solid(offset.x+u,offset.z+v,w/2,t/2,angle,
          offset.y+Math.min(a,b,m,r)-.17,offset.y+Math.max(a,b,m,r),'smooth',{
            sampleTop:(px,pz)=>offset.y+sample(...local(px-offset.x,pz-offset.z))
          }))
      }
      mountLifts(kit)
      if(!safe(slide,slide))slide=[1,0].find(t=>safe(t,t))??slide
      for(const leaf of moving){
        leaf.row[0]=leaf.x=track(leaf.k,slide)
        if(leaf.group)leaf.group.position.x=leaf.x
      }
      const grid=ramp,[ax,az]=world(0,3.5)
      const heights=grid.nodes.flat().map(v=>v[1])
      store.add(solid(ax+offset.x,az+offset.z,4.5,3.5,angle,
        offset.y+Math.min(...heights)-.24,offset.y+Math.max(...heights),'smooth',{
          sampleTop:(x,z)=>offset.y+grid.height(...local(x-offset.x,z-offset.z))
        }))
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,'wall',
          Math.abs(p.z+.17)<.001&&Math.abs(Math.abs(p.x)-1.11)<.001?{noGrip:true}:{}))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }

    },
    drawElevation(b,{i,box,tri,T,parent,top}){
      if(arcade(i)){
        const base=floor??b.base,[x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
        const start=Math.max(0,Math.min(-z,-v)),end=Math.max(-z,-v)
        const at=(d,h,out=0)=>{
          const edge=x+(u-x)*(-d-z)/(v-z)
          const [a,b]=world(edge-out,-d)
          return [a,base+h,b]
        }
        const sheet=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)}
        // The measured outer edge is the upper rainscreen. Its soffit
        // returns to the recessed glass instead of sealing the sidewalk.
        const back=d=>{
          const [a,b]=world(-8.45,-d)
          return [a,base+5.1,b]
        }
        sheet(at(start,5.1),at(end,5.1),back(end),back(start),'#e2d7c3')
        const intervals=[start,...[15,28].filter(d=>d>start&&d<end),end]
        for(let k=1;k<intervals.length;k++){
          const a=intervals[k-1],b=intervals[k],n=Math.ceil((b-a)/1.2)
          for(let j=0;j<3;j++){
            if(a===15&&b===28&&j<2)continue
            const y=5.1+j*(top-base-5.1)/3,h=5.1+(j+1)*(top-base-5.1)/3
            for(let m=0;m<n;m++){
              const l=a+(b-a)*m/n,r=a+(b-a)*(m+1)/n
              const f=[.085,.22,.12,.26][(m+3*j)%4]
              sheet(at(l,y),at(l,h),at(r,h,f),at(r,y,f),m%3?stone:'#e4d0ae')
              sheet(at(r,y,f),at(r,h,f),at(r,h),at(r,y),'#a28763')
              tri(at(l,y),at(r,y),at(r,y,f),'#ac956f')
              tri(at(l,h),at(r,h,f),at(r,h),stone)
            }
          }
        }
        return true
      }
      if(!front(i))return false
      b.doors.push({...door,y:floor??b.base})
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(terrain){
        const {nodes}=ramp
        for(let i=0;i<8;i++)for(let j=0;j<14;j++){
          const A=nodes[i][j],B=nodes[i+1][j],C=nodes[i][j+1],D=nodes[i+1][j+1]
          const tint=(i+j)%2?'#cbbdaa':'#c7baa7'
          tri(A,C,B,tint)
          tri(B,C,D,tint)
        }
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const displays=collection.map(study=>{
        const group=drawStudy(study,T)
        group.position.set(study.x,H+study.y,study.z)
        root.add(group)
        return group
      })
      const bind=()=>collection.forEach((study,i)=>{study.group=displays[i]})
      parent.addEventListener('added',bind)
      if(parent.parent)bind()
      const material=new T.MeshStandardMaterial({color:0xaac5ca,opacity:.23,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry()
      const lightsMesh=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>lightsMesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      lightsMesh.userData.glass=true
      lightsMesh.userData.lightSource=false
      lightsMesh.onBeforeRender=update
      root.add(lightsMesh)
      const rail=new T.MeshStandardMaterial({color:0x503f35})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,material],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===rail?.056:.026)
          mesh.userData.glass=mat===material
          mesh.userData.lightSource=false
          group.add(mesh)
        }
      }
      for(const leaf of panels){
        const pane=leaf.id==='resource-exit'
        const mesh=leaf.mesh=new T.Mesh(geo,pane?material:rail)
        mesh.position.set(leaf.x,lintel/2,leaf.z)
        mesh.scale.set(.084,lintel,leaf.w/2)
        mesh.name=id+'-'+leaf.id+'-'+leaf.sign
        mesh.userData.glass=pane
        mesh.userData.lightSource=false
        root.add(mesh)
        if(pane){
          for(const j of [-1,1]){
            const stile=new T.Mesh(geo,rail)
            stile.position.z=.47*j
            stile.scale.set(1.05,1,.06)
            mesh.add(stile)
          }
        }
      }
      for(const {x,z,w,t,a,b,m,r,color} of paths){
        const at=(u,v,y)=>{
          const [X,Z]=world(u,v)
          return [X,y,Z]
        }
        const A=at(x,z,a),B=at(x+w,z,b),C=at(x,z+t,m),D=at(x+w,z+t,r)
        tri(A,C,B,color)
        tri(B,C,D,color)
      }
      for(const n of [0,1,2,3]){
        const [x,y,z]=lights[n]
        const light=new T.PointLight(0xffe2b9,32,12,2)
        light.position.set(x,y,z)
        light.userData.lightSource=true
        root.add(light)
      }
      const covers=G.sys.rainCovers??=new Map()
      if(origin){
        const o=origin,[bx,bz]=world(bench.x,bench.z)
        addBench(parent,new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(bench.w/2.78,bench.h/.52,1)).setPosition(bx,base+H,bz),o,
          {get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-o.y-base-H)>.6)return false
            const [x,z]=local(p.x-o.x,p.z-o.z),gap=z-bench.z
            return locate(hi,x,z)?.id==='landing'&&Math.abs(x-bench.x)<bench.w/2&&
              ((gap>.68&&gap<1.45)||(!!G.player.seat?.bench&&Math.abs(gap)<.32))
          }})
        covers.set(root,weather)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        parent.removeEventListener('added',bind)
        collection.forEach((study,i)=>{
          if(study.group===displays[i])study.group=null
          for(const mesh of displays[i].children){
            mesh.geometry.dispose()
            mesh.material.dispose()
          }
        })
        covers.delete(root)
        for(const leaf of moving)if(leaf.group?.parent===root)leaf.group=null
        for(const node of root.children)if(node.isLight)node.dispose?.()
        for(const p of panels)if(p.mesh?.parent===root)p.mesh=null
        lightsMesh.dispose()
        geo.dispose()
        material.dispose()
        rail.dispose()
      })
      return true
    }}
  return art
}
