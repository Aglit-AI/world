// map-ref: bymca-allston-lobby
// Downtown Berkeley YMCA, 2001 Allston Way. OSM contributors, OpenFreeMap
// 20261220_080001_pt z14/2627/6327, 19 m six-corner shell between Milvia
// and the garage. Different building from the PG&E Teen Center.
// https://www.ymca.org/locations/downtown-berkeley-branch-ymca
// https://www.ymcaeastbay.org/health-and-fitness/berkeley-ymca
// https://www.ymcaeastbay.org/sites/default/files/2021-05/DTBY%20Swim%20Guidelines%20Update%20May%202021.pdf
// https://darkwing.uoregon.edu/~akwok/VSCS/vital_class/frontpage.htm
// 2001 study locates main entry on south, residences on west. The basement
// diagram is NOT a lobby plan. May 2021 guidance confirms a lower lobby,
// main stairs and elevator. Do not infer their positions on this floor.
// https://elsarch.com/project/downtown-berkeley-ymca/
// https://www.athleticbusiness.com/project-galleries/architectural-showcase/RAC2fbU7lZ/downtown-berkeley-ymca-renovation-and-expansion-berkeley-calif
// October 2009 renovation. Historic corner and sequence of wings:
// https://elsarch.com/wp-content/uploads/2009/12/cWakely1211101_preferred.jpg
// Allston arch, terracotta steps, columns, fanlight, glazed entry:
// https://s.hdnux.com/photos/14/15/30/3200533/4/1200x0.jpg
// Front desk is documented by the branch. No dimensioned lobby sheet
// located. Portal chainage, rise, leaf travel, reception layout, finishes,
// seating and lights are estimates. No claims for hotel, Milvia door,
// alternate accessible route, member spaces, lower lobby or street art.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

// Walk 37.869186442,-122.269835846 to 37.869271718,-122.269852121.
// Original walk .79 m right of center. Aim .57 m right for jamb clearance.
// Near curb paving +.082 m. Floor +.56 m above local threshold DEM.
// Four equal rises to the baked footway over .32 m treads. Door sill 37.869238977,-122.269852432.
const id='bymca',name='Downtown Berkeley YMCA',source='https://www.ymcaeastbay.org/health-and-fitness/berkeley-ymca'
const ref=[[-43.67,-14.06],[-5.49,-19.24],[-5.96,-21.6],[22.8,-26.32],[29.87,16.58],[-38.96,26.95]]
const ivory='#f4e5c9',sand='#d9c5a3',brick='#914f42',iron='#343e42',oak='#98643e'
const sea='#166783',blue='#22506a',clay='#a2513a',glass='glass'
const recess=2.5,landing=2.58,run=.32,end=landing+4*run,span=2.23,half=1.14
const clearWidth=2*half-.06,wide=5.8,deep=8.1,signs=[-1,1]
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [ox,oz]=frame.position(37.8694,-122.2699),scale=frame.span/1930.88994367
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(ring?.length!==6||Math.hypot(b.x-ox,b.z-oz)>50)continue
    const indices=ref.map(([u,v])=>ring.findIndex(([x,z])=>Math.hypot(x-ox-u*scale,z-oz-v*scale)<.42))
    if(indices.includes(-1))continue
    const dir=(indices[1]+6-indices[0])%6
    if((dir===1||dir===5)&&indices.every((n,k)=>n===(indices[0]+k*dir)%6))
      matches.push({cell,b,indices,dir})
  }
  if(matches.length!==1)return
  const [{cell,b,indices,dir}]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
  const r=indices.map(k=>b.rim[0][k])
  const [wx,wz]=r[5],[ex,ez]=r[4]
  const angle=Math.atan2(wz-ez,ex-wx),c=Math.cos(angle),s=Math.sin(angle)
  // Fit the arch at the junction of the light wing and east brick gym.
  const left=-44*scale,right=Math.hypot(ex-wx,ez-wz)+left
  const dx=wx-left*c-recess*s,dz=wz+left*s-recess*c
  const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const rings=b.rim.map(path=>path.map(p=>local(...p)))
  const front=indices[dir===1?4:5]
  const art=lobby(world,local,angle,front,rings,left,right,r[0])
  // Join the continuous Allston footway to the corner at Milvia. Single
  // road atlas underneath the steps. Leave existing trees and street
  // furniture intact. On this block the walk is 1.5 m off the wall.
  const path=[world(left,recess),world(right,recess),world(right,5.65),world(left,5.65)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const rect={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},...rect})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>(x>=rect.x0&&x<=rect.x1&&z>=rect.z0&&z<=rect.z1&&inside(x,z,path))||previous?.(x,z)||false
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',pitched:false,
    unknown:false,height:19,levels:4,colour:brick,tile:'#77726c'})
}

function lobby(world,local,angle,front,rings,left,right,nw){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:clearWidth,normal:angle,primary:true,id:id+'-allston'}
  const fixed=[],footprints=[],windows=[],pieces=[],blocks=[],panes=[],lights=[],seats=[]
  // Keep the physical portal centred. The marker and check-in approach
  // share a clear line past the central rail and through the east jamb.
  const lane=half/2
  const plan={id:'1',floorLabel:'1',building:id,estimated:true,partial:true,source,y:0,revision:2,
    rooms:[{id:'reception',kind:'hall',name:'Member Services Lobby',x:-wide,z:-deep,w:wide*2,d:deep}],
    features:[{id:door.id,name:'Allston Way',kind:'exit',x:lane,z:0,to:[],publicEntry:true,outdoors:true},
      {id:'checkin',name:'Front desk',kind:'service',x:lane,z:-4.85,to:[]}],
    doors:[[0,0,clearWidth,0]],footprints,windows,furniture:[],obstacles:fixed}
  const plans=[plan]
  function add(x,z,y,w,h,t,color,hit=false){
    const p={x,z,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
    return p
  }
  const wall=(x,z,w,d,h,color)=>add(x,z,h/2,w,h,d,color,true)
  // Terrarium 14/2627/6327, WGS84 absolute ~53.4 m at the threshold.
  // East rear is about .30 m higher. The raised floor clears that corner.
  add(0,-deep/2,-.14,wide*2,.28,deep,'#c9bbaa')
  add(0,-deep/2,3.95,wide*2,.26,deep,ivory,true)
  wall(0,-deep,wide*2,.23,3.9,ivory)
  add(0,-deep+.14,1.65,7.4,3.3,.08,blue)
  for(let n=0;n<23;n++)add(-3.5+.317*n,-deep+.21,1.44,.18,.85+.39*Math.sin(n*.65),.07,n%3?sea:'#3d91a2')
  for(const k of signs){
    wall(k*wide,-deep/2,.22,deep,3.9,ivory)
    add(k*(span+wide)/2,0,1.95,wide-span,3.9,.22,ivory,true)
    wall(k*(span+half)/2,0,span-half,.055,2.56,glass)
    add(k*half,0,1.3,.06,2.6,.12,iron,true)
    wall(k*span,recess/2,.22,recess,5.1,sand)
    add(k*span,recess/2,6.5,.23,3.5,recess,ivory)
    add(k*2.88,recess,1.3,.68,.66,.82,sand,true)
    add(k*2.88,recess,2.63,.56,2.22,.56,ivory,true)
    add(k*2.88,recess,3.85,.83,.32,.86,sand,true)
    for(const y of [1.69,3.65])add(k*2.88,recess,y,.64,.14,.64,ivory)
    for(let j=0;j<6;j++)add(k*(span-.13),1.25,.61+j*.72,.044,.046,2.46,ivory)
    add(k*4.6,-deep/2,3.6,.15,.38,deep,sand)
  }
  // Bench backs and seat tops share their physical sitting axis.
  for(const k of signs){
    const x=4.88*k
    wall(x,-3,.68,2.64,.33,oak)
    add(x,-3,.405,.72,.15,2.64,k<0?sea:clay,true)
    add(x+k*.31,-3,.73,.15,.66,2.64,k<0?sea:clay,true)
    seats.push([x,-3,angle-k*Math.PI/2])
    for(const z of [-1.72,-4.28])add(x,z,.55,.76,.26,.09,oak,true)
  }
  // Reception, return, lowered counter, terminals and wall notices.
  wall(.4,-6.1,4,.88,1.05,oak)
  wall(-2.2,-6.1,1.2,.88,.74,oak)
  wall(2.05,-6.99,.7,1.06,.98,oak)
  for(let i=0;i<27;i++)add(-1.51+i*.145,-5.64,.52,.078,.94,.042,'#bd8752')
  add(.4,-6.1,1.09,4.15,.085,.99,ivory,true)
  add(-2.22,-6.1,.78,1.29,.08,.99,ivory,true)
  for(const x of [-.76,1.26]){
    add(x,-6.12,1.25,.085,.33,.12,iron)
    add(x,-6.12,1.53,.62,.39,.13,iron)
    add(x,-6.04,1.53,.55,.31,.04,blue)
    add(x,-5.81,1.16,.22,.09,.22,iron)
  }
  for(let k=0;k<3;k++){
    add(-5.65,-5.2-.76*k,1.56,.08,.93,.63,iron)
    add(-5.59,-5.2-.76*k,1.56,.045,.81,.53,[sea,clay,sand][k])
    for(let j=0;j<5;j++)add(-5.56,-5.2-.76*k,1.69-j*.079,.02,.026,.4,ivory)
  }
  add(0,-1.34,.009,3.08,.018,2.12,blue)
  for(const x of [-3,0,3])for(const z of [-2.2,-5.5]){
    add(x,z,3.76,1.09,.12,.51,iron)
    add(x,z,3.68,.96,.06,.39,LANTERN)
    lights.push([x,3.61,z])
  }
  // Glazed fanlight above the sliding pair and the recessed vaulted soffit.
  add(0,0,2.7,4.44,.28,.24,iron)
  add(0,0,3.89,4.44,2.12,.045,glass)
  for(const x of [-1.1,0,1.1])add(x,0,3.93,.057,2.16,.1,iron)
  for(let j=0;j<4;j++)add(0,0,3.33+j*.54,4.46,.049,.1,iron)
  add(0,1.27,6.72,.065,.95,.065,iron)
  add(0,1.27,6.25,.73,.16,.3,LANTERN)
  lights.push([0,6.05,1.27])
  // Tread surfaces are supplied by walkAt. Thin rail contacts are smooth.
  let tread=.12
  const steps=[],posts=[],rails=[]
  add(0,landing/2,-.52,span*2,1.04,landing,clay)
  for(let n=0;n<4;n++){
    const z=landing+(n+.5)*run
    steps.push([add(0,z,-.5,span*2,1,run,clay),
      add(0,z+run/2-.022,-.004,span*2,.012,.04,'#d48b61')])
  }
  for(const x of [-2.02,0,2.02]){
    for(let n=0;n<=4;n++)posts.push([n,add(x,landing+n*run,.47,.071,.94,.072,iron,true)])
    const rail={x,z:landing+2*run,y:.2,w:.071,h:1.58,t:4*run+.07}
    blocks.push(rail)
    rails.push(rail)
  }
  function fitFlight(ground,sill){
    // Preserve the raised lobby and sample both lines at the bottom riser
    // with this mount's ground. The road atlas owns the footway beyond it.
    const toe=(ground(...world(-lane,end))+ground(...world(lane,end)))/2+.082
    const rise=sill-toe
    tread=Number.isFinite(rise)&&rise>0&&rise<1?rise/4:.12
    steps.forEach(([body,nose],n)=>{
      const y=-n*tread
      body.y=(y-1)/2
      body.h=1+y
      nose.y=y-.004
    })
    for(const [n,post] of posts)post.y=.47-n*tread
    for(const rail of rails){
      rail.y=.47-2*tread
      rail.h=1.02+4*tread
    }
  }
  const stop=(k,f)=>k*(half/2+1.19*f)
  const leaves=signs.map(k=>({k,x:stop(k,0),z:-.16,w:half,t:.061,h:2.55,y:1.275}))
  const contacts=blocks.filter(p=>p.y-p.h/2<2.24)
  for(const p of contacts){
    const a=Math.max(-wide,p.x-p.w/2),b=Math.min(wide,p.x+p.w/2)
    const u=Math.max(-deep,p.z-p.t/2),v=Math.min(0,p.z+p.t/2)
    if(a>=b||u>=v)continue
    footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    fixed.push([(a+b)/2,p.y-p.h/2,(u+v)/2,b-a,p.h,v-u])
  }
  const line=(p,x)=>[x,0,p.z,p.w,p.h,p.t]
  const obstacles=fixed.concat(leaves.map(q=>q.row=line(q,q.x)))
  function reviewObstacles(){
    if(!leaves.every(q=>q.hit&&q.node))return obstacles
    return fixed.concat(leaves.map(q=>line(q,stop(q.k,1))))
  }
  const contains=(p,x,z)=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.z-z)<=p.t/2
  let f=0,last=0,origin,terrain,floor
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const next=Math.abs(x)<2.64&&z<4.8&&z> -3.2&&Math.abs(pos.y-origin.y-floor)<2.35?1:0
    const step=Math.min(.1,(now-last)/1000)*3.4
    last=now
    if(next===f)return
    f+=Math.max(-step,Math.min(step,next-f))
    for(const q of leaves){
      q.row[0]=q.x=stop(q.k,f)
      if(q.node)q.node.position.x=q.x
      if(q.hit){
        const [a,b]=world(q.x,q.z)
        q.hit.x=a+origin.x
        q.hit.z=b+origin.z
      }
    }
  }
  const voidAt=(x,z)=>rings.some((path,i)=>i>0&&inside(x,z,path))
  const room=(x,z)=>Math.abs(x)<=wide&&z<=0&&z>=-deep
  return {id,entryId:door.id,door,approach:6,pitch:-.05,wall(){},roof(){return false},
    components:[{id:'fanlight',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lobby-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffe4b9',control:'always'}}))],
    splitContact:i=>i===front,tickEntry:update,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x<left-4||x>right+4||z>6||z< -47||voidAt(x,z))return false
      update()
      if(contacts.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(room(x,z)||z>=0&&Math.abs(x)<span)return false
      return inside(x,z,rings[0])
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x<left||x>right||z< -deep||z>5.65||voidAt(x,z))return
      if(room(x,z))return floor
      if(z>=0&&z<end&&Math.abs(x)<=span)
        return floor-tread*Math.max(0,Math.floor((z-landing)/run))
      if(z>=recess)return terrain(a,b)+.082
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(!room(x,z)||z>=-.09||voidAt(x,z)||Math.abs(y+terrain(dx,dz)-floor)>2.3)return
      return {name,building:id,id:'1',plans,room:plan.rooms[0].name,x,z,planAngle:-angle,
        outline:true,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      origin=offset
      floor=ground(dx,dz)+.56
      fitFlight(ground,floor)
      if(!store)return
      function contact(p,extra){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const q of leaves)q.hit=contact(q,{sweepRadius:2.4})
      for(const [x,w] of [[left,-3.27-left],[3.27,right-3.27]])
        contact({x:x+w/2,z:recess,w,t:.34,h:21,y:8})
      for(const k of signs)contact({x:k*2.78,z:recess,w:1.07,t:.4,h:4.2,y:1.91})
    },
    drawElevation(b,{i,parent,T,box,quad,top}){
      if(i!==front)return false
      const base=floor??b.base+.56
      b.doors.push({...door,y:base})
      function put(x,z,y,w,h,t,color){
        const [a,v]=world(x,z)
        box(a,base+y,v,w,h,t,angle,color)
      }
      for(const p of pieces)put(p.x,p.z,p.y,p.w,p.h,p.t,p.color)
      // Two-tone historic west corner, pale infill and eastern gym.
      const crown=top-base
      function band(a,b,lo,hi,color,z=recess,t=.34){
        put((a+b)/2,z,(lo+hi)/2,b-a,hi-lo,t,color)
      }
      const join=left+19
      band(left,join,-2,6,ivory)
      band(left,join,6,crown,brick)
      band(join,-3.26,-2,crown,'#e6dcc6')
      band(3.26,right,-2,crown,brick)
      band(-3.27,3.27,8.34,crown,sand)
      for(const k of signs)put(k*2.75,recess,3.06,1.055,10.6,.44,ivory)
      // Round barrel soffit and semicircular glass spandrel. Triangulate
      // to the actual spring line, with no rectangle across the opening.
      const pt=(x,y,z)=>{
        const [u,v]=world(x,z)
        return [u,base+y,v]
      }
      for(let j=0;j<24;j++){
        const a=j*Math.PI/24,b=(j+1)*Math.PI/24
        const x=span*Math.cos(a),u=span*Math.cos(b),y=5+span*Math.sin(a),v=5+span*Math.sin(b)
        quad(pt(u,v,2.73),pt(x,y,2.73),pt(x,8.35,2.73),pt(u,8.35,2.73),ivory)
        quad(pt(u,v,0),pt(x,y,0),pt(x,y,2.73),pt(u,v,2.73),sand)
      }
      put(0,1.25,8.35,6.57,.16,3,sand)
      put(0,-1.6,6.05,4.85,2.78,.1,blue)
      put(0,-.9,4.84,4.64,.16,1.8,iron)
      for(const y of [5.98,14.28,crown-.54,crown-.08])band(left,join,y-.13,y+.13,ivory,2.82,.58)
      for(let j=0;j<44;j++)put(left+.22+j*.43,2.86,crown-.9,.22,.45,.6,sand)
      for(let j=0;j<7;j++){
        const x=left+1.47+j*2.65
        for(const y of [3.38,8.26,12.19,16.1]){
          put(x,2.72,y,1.35,2.56,.14,ivory)
          put(x,2.82,y,.99,2.21,.1,blue)
          put(x,2.92,y,.056,2.23,.06,ivory)
          for(const h of [-.59,0,.59])put(x,2.92,y+h,1,.055,.06,ivory)
          put(x,2.89,y+1.31,1.6,.22,.4,sand)
        }
      }
      for(const x of [left+.48,join-.5])for(let j=0;j<21;j++)
        put(x,2.77,.47+j*.84,.95,.805,.34,ivory)
      const pitch=(-3.26-join)/8
      for(let j=0;j<8;j++){
        const x=join+(j+.5)*pitch
        for(const y of [3.3,7.08,11.37,14.11,16.81]){
          put(x,2.71,y,1.26,2.45,.09,'#a2a6a1')
          put(x,2.78,y,1.11,2.27,.06,'#718792')
          put(x,2.83,y,.053,2.36,.04,iron)
          put(x,2.83,y-.36,1.13,.074,.04,iron)
        }
        put(x-pitch/2,2.76,8.9,.21,18.9,.25,ivory)
      }
      for(let j=0;j<5;j++){
        const x=5.7+j*4.26
        put(x,2.76,8.6,2.56,9.47,.25,sand)
        put(x,2.95,8.6,2.21,9.21,.14,blue)
        for(let n=0;n<7;n++)put(x,3.04,4.64+n*1.32,2.24,.085,.08,ivory)
        put(x,3.06,8.6,.1,9.2,.08,ivory)
      }
      // Continue the corner courses along the surveyed Milvia wall.
      const [sx,sz]=world(left,recess)
      const len=Math.hypot(sx-nw[0],sz-nw[1]),yaw=Math.atan2(nw[1]-sz,sx-nw[0])
      function west(u,y,z,w,h,t,color){
        box(nw[0]+Math.cos(yaw)*u+Math.sin(yaw)*z,base+y,nw[1]-Math.sin(yaw)*u+Math.cos(yaw)*z,
          w,h,t,yaw,color)
      }
      west(len/2,2,.1,len,8,.22,ivory)
      for(const y of [6,14.28,crown-.31])west(len/2,y,.31,len,.31,.64,sand)
      for(let j=0;j<14;j++)for(const y of [3.6,8.26,12.19,16.1]){
        const u=len*(j+.5)/14
        west(u,y,.27,1.49,2.72,.19,sand)
        west(u,y,.39,1.13,2.34,.09,blue)
        west(u,y,.46,.065,2.34,.07,ivory)
        west(u,y,.46,1.14,.08,.07,ivory)
      }
      // Two mapped cycle stands west of the approach. The street trees
      // remain owned by the district planting layer.
      if(terrain)for(const u of [3.6,6.95]){
        const x=left+u,z=5.28,[a,b]=world(x,z),y=terrain(a,b)+.082-base
        for(const k of signs)put(x+k*.43,z,y+.39,.065,.78,.065,iron)
        put(x,z,y+.79,.93,.065,.066,iron)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-deep/2,w:2*wide,t:deep,bottom:-.28,top:4.08}])
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xc2d7d4,transparent:true,opacity:.21,depthWrite:false,roughness:.18})
      const trim=new T.MeshStandardMaterial({color:0x374249})
      const mesh=new T.InstancedMesh(geo,clear,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      for(const q of leaves){
        const node=q.node=new T.Group()
        node.position.set(q.x,0,q.z)
        root.add(node)
        for(const [x,y,w,h,mat] of [[0,1.275,q.w,q.h,clear],[-q.k*.54,1.275,.056,q.h,trim],
          [q.k*.54,1.275,.056,q.h,trim],[0,.097,q.w,.194,trim],[0,2.49,q.w,.12,trim],[0,1.06,q.w,.067,trim]]){
          const part=new T.Mesh(geo,mat)
          part.position.set(x,y,0)
          part.scale.set(w,h,mat===trim?q.t:.025)
          node.add(part)
        }
      }
      const fan=new T.Mesh(new T.CircleGeometry(span,32,0,Math.PI),clear)
      fan.position.set(0,5,0)
      root.add(fan)
      for(let j=1;j<=5;j++){
        const theta=j*Math.PI/6
        const bar=new T.Mesh(geo,trim)
        bar.position.set(span/2*Math.cos(theta),5+span/2*Math.sin(theta),.02)
        bar.rotation.z=theta
        bar.scale.set(span,.056,.082)
        root.add(bar)
      }
      for(const x of [-2.02,0,2.02]){
        const rail=new T.Mesh(geo,trim)
        rail.scale.set(.071,.071,4*Math.hypot(run,tread)+.07)
        rail.rotation.x=Math.atan2(tread,run)
        rail.position.set(x,.94-2*tread,landing+2*run)
        root.add(rail)
      }
      const signsMade=[]
      function letter(text,y,z,w,h,bg,color){
        const canvas=document.createElement('canvas')
        canvas.width=768
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=bg
        ctx.fillRect(0,0,768,128)
        ctx.fillStyle=color
        ctx.font='bold 87px Georgia, serif'
        ctx.textAlign='center'
        ctx.fillText(text,384,94,738)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
        face.position.set(0,y,z)
        signsMade.push(face)
        root.add(face)
      }
      letter('Y  M  C  A',7.77,2.751,4.95,.85,ivory,'#815a39')
      letter('2001   ALLSTON   WAY',2.7,.129,3.8,.25,iron,ivory)
      letter('MEMBER SERVICES',2.47,-deep+.3,4.1,.59,blue,ivory)
      for(const [x,y,z] of [lights[3],lights[6]]){
        const light=new T.PointLight(0xffe4bf,17,9,2)
        light.position.set(x,y,z)
        root.add(light)
      }
      if(origin)for(const [x,z,yaw] of seats){
        const [u,v]=world(x,z)
        const m=new T.Matrix4().makeRotationY(yaw)
        m.scale(new T.Vector3(2.4/2.78,.48/.52,1)).setPosition(u,base,v)
        addBench(parent,m,origin,{get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(pos.y-origin.y-base)>.85)return false
          const [a,b]=local(pos.x-origin.x,pos.z-origin.z)
          const inFront=(x-a)*Math.sign(x)
          return room(a,b)&&!voidAt(a,b)&&inFront>=0&&inFront<1.8&&Math.abs(b-z)<1.22
        }})
      }
      mesh.addEventListener('dispose',()=>{
        covers.delete(root)
        geo.dispose()
        fan.geometry.dispose()
        trim.dispose()
        clear.dispose()
        for(const face of signsMade){
          face.material.map.dispose()
          face.geometry.dispose()
          face.material.dispose()
        }
      })
      return true
    }}
}
