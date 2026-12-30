// map-ref: q2398614-washington-1
// Chicago Cultural Center, 78 E Washington. Partial street-to-stair study.
// OpenFreeMap 20261220_080001_pt 14/4204/6089 feature 158994373.
// South notch (369,632) in the 4096 grid. Preserve the north court hole.
// City visitor guidance https://www.chicago.gov/city/en/depts/dca/supp_info/ccc.html
// First-floor diagram reproduced in the May 2019 Veteran Art Summit guide,
// p3, scaled by street width. Dimensions, finishes, bench, hinges and rise
// inferred, not surveyed. Accessible entry is on Randolph, outside this study.
// https://cdn.choosechicago.com/uploads/2019/06/2019-05-23-023-chicago-cultural-center_PP15016-2048x1363.jpg
// https://cdn.choosechicago.com/uploads/2019/06/2024-11-19-023-Chicago-Cultural-Center-Initerior_PP38835-1536x1024.jpg
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q2398614',name='Chicago Cultural Center'
const source='https://static1.squarespace.com/static/58e2f18320099efd033cb97b/t/5cf2b56dd328900001e624d1/1559410037229/Summit%2BProgram-7-small.pdf#page=3'
const angle=Math.atan2(2,105),c=Math.cos(angle),s=Math.sin(angle)
const sides=[-1,1],centres=[-2,0,2]
const marble='#eadfc9',ivory='#fff2d8',bronze='#30493f',gold='#b38951',slate='#393a42'
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.8833969735,-87.6249736547)
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-dx,b.z-dz)>120)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-23.6,2.2],[23.2,2.2],[-22.8,-107.5],[23.4,-107.2],[0,0]]
      .every(([a,h])=>ring.some(([x,z])=>Math.hypot(a-x,h-z)<1.45)))continue
    if(b.detailTier===1||b.protected||b.authored||b.profile||b.campusArt||b.model||b.part||b.lift||b.residence||b.tiered)return
    const cuts=[]
    ring.forEach(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length]
      if(Math.max(Math.abs(x),Math.abs(u))<5.8&&Math.max(Math.abs(z),Math.abs(v))<.85)cuts.push(n)
    })
    if(cuts.length!==2)return
    const art=lobby(dx,dz,world,local,b.rim.map(r=>r.map(p=>local(...p))),cuts)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art})
    return
  }
}

function lobby(dx,dz,world,local,rings,cuts){
  const door={x:dx,z:dz,length:1.84,normal:angle,primary:true}
  const rooms=[],doors=[],features=[],pieces=[],blocks=[],panes=[],lights=[],leaves=[]
  const plan={building:id,id:'1',floorLabel:'1',revision:3,y:0,estimated:true,partial:true,
    // Rooms are selection zones. Only the clipped solid footprints below
    // define partitions at the stair, landing and open aisle crossings.
    mapOrigin:'generated-collision',source,rooms,doors,features,footprints:[],furniture:[],windows:[]}
  const plans=[plan],obstacles=[]
  // d north, x east. The half landing is part of the first stair, not F2.
  const half=7.65,foot=8.2,run=.34,rise=.163,count=15,head=foot+count*run,end=16.6
  function room(key,x,a,w,b,label,kind='hall'){
    rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,kind,name:label})
  }
  room('lobby',0,0,2*half,foot,'Washington Street Lobby')
  room('flight',0,foot,4.2,head,'Grand Staircase','stairs')
  room('turn',0,head,4.2,end,'First landing')
  for(const k of sides)room('aisle'+k,k*4.875,foot,5.55,head,k<0?'West aisle':'East aisle')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
    return p
  }
  function wall(x,d,w,t,h=7.4){return add(x,d,h/2,w,h,t,marble,true)}
  function lamp(x,d,y){
    lights.push([x,y,-d])
    add(x,d,y+.13,.54,.1,.54,gold)
    add(x,d,y,.4,.17,.4,LANTERN)
  }
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2
    if(r.kind!=='stairs')add(x,d,(r.id==='turn'?rise*count:0)-.11,r.w,.22,r.d,marble)
  }
  add(0,end/2,7.57,15.6,.34,end,ivory,true)
  // The smooth end of the modeled stair is a stop, not a handhold
  // into the unbuilt upper storey. Preserve its full collision volume.
  const landingStop=wall(0,end,4.2,.26)
  for(const k of sides){
    wall(k*(half+.12),head/2,.24,head)
    wall(k*4.875,head,5.55,.28)
    wall(k*2.1,(head+end)/2,.22,end-head)
    // Room 108 and the east offices are outside the playable boundary.
    add(k*half,head/2,.36,.16,.72,head,'#ac9780')
    for(const d of [2.4,6.8,11.6]){
      wall(k*7.42,d,.46,.7)
      add(k*7.4,d,4.38,.62,.29,.87,gold)
      add(k*7.05,d,3.08,.32,.14,.26,bronze)
      lamp(k*6.85,d,3.34)
    }
    // Flanking lift fronts shown on the guide. No lift interaction or link.
    add(k*4.3,head-.17,1.52,2.44,3.04,.06,bronze)
    for(const a of [-.51,.51])add(k*4.3+a,head-.22,1.36,.99,2.72,.05,'#918167')
    for(const a of [-1,1])add(k*4.3+a*1.21,head-.21,1.53,.12,3.06,.16,ivory)
    wall(k*5.39,.16,4.52,.32)
    for(let n=0;n<count;n++){
      const y=(n+1)*rise,d=foot+(n+.5)*run
      if(k===1){
        add(0,d,y/2,3.68,y,run,slate)
        add(0,d-run/2+.021,y-.017,3.68,.034,.042,'#747578')
      }
      add(k*1.97,d,(y+.92)/2,.26,y+.92,run,ivory,true)
      add(k*1.97,d,y+.96,.31,.08,run,gold)
    }
    add(k*1.97,foot, .68,.41,1.36,.4,marble,true)
    add(k*1.97,foot,1.4,.46,.08,.46,bronze)
    add(k*1.97,foot-.21,1,.18,.18,.025,gold)
  }
  // The lobby photograph shows six dark round-headed panels above the landing.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.64
    add(x,end-.15,5.26,.54,1.28,.04,gold)
    add(x,end-.18,5.26,.45,1.2,.025,slate)
    for(let j=-4;j<=4;j++){
      const h=Math.sqrt(.25**2-(j*.055)**2)
      add(x+j*.055,end-.18,5.86+h/2,.055,h,.026,slate)
    }
  }
  for(const d of [4,10,15])for(const x of [-3,0,3])lamp(x,d,7.24)
  // Brass and green tesserae set in an ivory floor under a shallow mosaic vault.
  for(const k of sides)for(const r of [2.37,2.53,2.81]){
    add(k*r,4.4,.005,.035,.01,2*r,bronze)
    add(0,4.4+k*r,.005,2*r-.035,.01,.035,bronze)
  }
  for(let j=-24;j<=24;j++){
    const t=j*.04,h=2*Math.sqrt(1-t*t)
    add(t,4.4,.009,.04,.018,h,gold)
    if(j%3===0)for(const k of sides)add(t,4.4+k*1.19,.009,.065,.018,.065,bronze)
  }
  for(let j=-24;j<=24;j++){
    const x=j*.29,y=4.46+1.48*Math.sqrt(1-(j/25)**2)
    add(x,5.96,(7.4+y)/2,.29,7.4-y,1.88,marble)
    for(const d of [5.13,6.79])add(x,d,y-.03,.29,.06,.07,bronze)
    add(x,5.96,y-.03,.26,.06,1.29,j%4===0?gold:ivory)
    add(x,5.96,y-.07,.14,.02,.56,j%2?bronze:gold)
  }
  // A short timber seat against the west wall, outside all three door sweeps.
  add(-7,4.46,.47,.55,.1,2.72,'#754932',true)
  add(-7.26,4.46,.79,.09,.54,2.72,bronze,true)
  for(const d of [3.38,5.54])add(-7,d,.21,.38,.42,.09,bronze,true)
  // Six glazed leaves behind the Washington arch, hinged at the outer
  // stiles of each pair. The remaining measured outside walls are retained.
  for(const x of centres){
    doors.push([x,0,1.84,0])
    // One shared street caption, three separate public exits and checks.
    features.push({id:id+(x===0?'-main':'-side'+x),x,z:0,name:x===0?'Washington Street':'',
      kind:'exit',publicEntry:true,outdoors:true,to:[]})
    for(const k of sides)leaves.push({k,hinge:x+k*.92,x:x+k*.46,z:0,a:0,w:.92,t:.06})
  }
  for(const x of [-3,-1,1,3])add(x,0,1.32,.16,2.64,.22,bronze,true)
  add(0,0,2.8,6.16,.32,.27,bronze,true)
  for(let n=-3;n<=3;n++){
    const x=n*.87,h=1.36+Math.sqrt(3.13**2-x*x)
    add(x,0,2.96+h/2,.87,h,.045,'glass',true)
    add(x,0,3.84,.87,.28,.23,bronze)
    add(x,0,4.99,.87,.09,.12,bronze)
    if(n<3)add(x+.435,0,2.96+h/2,.077,h,.17,bronze)
  }
  // Return to each measured corner of the shallow recess.
  const rim=rings[0]
  const ends=cuts.flatMap(n=>[rim[n],rim[(n+1)%rim.length]]).sort((a,b)=>a[0]-b[0])
  for(const [u,v] of [ends[0],ends[ends.length-1]]){
    const k=Math.sign(u),width=Math.abs(u)-3.08
    add(u-k*width/2,-v,3.72,width,7.56,.29,marble,true)
    add(k*3.25,-1.15,2.14,.34,4.28,2.1,ivory,true)
    for(const h of [.18,3.95,4.21])add(k*3.25,-1.15,h,.43,.14,2.14,gold)
  }
  for(let n=-19;n<=19;n++){
    const x=n*.158,y=4.32+Math.sqrt(3.08**2-x*x)
    add(x,-1.01,(7.52+y)/2,.158,7.52-y,2.14,marble)
    for(const d of [-.48,-1.02,-1.56])add(x,d,y-.032,.13,.064,.46,n%3?ivory:bronze)
  }
  let floor,terrain,origin,last=0,open=0
  const inside=(ring,x,z)=>{
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }
  const hard=blocks.filter(p=>p.y-p.h/2<1.98)
  for(const p of hard)for(const r of rooms){
    const a=Math.max(r.x,p.x-p.w/2),b=Math.min(r.x+r.w,p.x+p.w/2)
    const u=Math.max(r.z,p.z-p.t/2),v=Math.min(r.z+r.d,p.z+p.t/2)
    if(a>b+.0001||u>v+.0001)continue
    if(b-a<.001||v-u<.001){
      if(b-a<.001&&v-u<.001)continue
      const l=Math.max(r.x,a-.025),h=Math.min(r.x+r.w,b+.025)
      const f=Math.max(r.z,u-.025),g=Math.min(r.z+r.d,v+.025)
      plan.footprints.push({kind:'partition',points:[[l,f],[h,f],[h,g],[l,g]]})
      continue
    }
    plan.footprints.push({kind:p.h>1?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    obstacles.push([(a+b)/2,0,(u+v)/2,b-a,p.h,v-u])
  }
  function pose(p,fraction){
    const a=p.k*fraction*Math.PI/2
    return {a,x:p.hinge-p.k*p.w/2*Math.cos(a),z:p.k*p.w/2*Math.sin(a)}
  }
  const fixed=obstacles.length
  function reviewObstacles(){
    if(!leaves.every(p=>p.hit&&p.group))return obstacles
    const snapshot=obstacles.slice(0,fixed)
    for(const p of leaves){
      const {x,z}=pose(p,1)
      snapshot.push([x,0,z,p.t,2.64,p.w])
    }
    return snapshot
  }
  function liveLeaf(p){
    const insideWidth=Math.max(0,p.w*Math.cos(p.a))
    if(insideWidth>.005)obstacles.push([p.x,0,-.015,insideWidth,2.64,.03])
  }
  function update(){
    const player=G.player?.pos,now=performance.now()
    if(!player||!origin||now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const goal=Math.abs(x)<3.6&&Math.abs(z)<3.25&&Math.abs(player.y-origin.y-floor)<2.4?1:0
    const step=Math.min(100,now-last)*.004
    last=now
    if(goal===open)return
    obstacles.length=fixed
    open+=Math.max(-step,Math.min(step,goal-open))
    for(const p of leaves){
      Object.assign(p,pose(p,open))
      liveLeaf(p)
      if(p.group)p.group.rotation.y=p.a
      if(p.hit){
        const [u,v]=world(p.x,p.z)
        Object.assign(p.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+p.a),s:Math.sin(angle+p.a)})
      }
    }
  }
  const matches=(p,x,z)=>{
    const a=x-p.x,b=z-p.z,co=Math.cos(p.a||0),si=Math.sin(p.a||0)
    return Math.abs(a*co-b*si)<p.w/2&&Math.abs(a*si+b*co)<p.t/2
  }
  // Five risers from the public sidewalk. The innermost tread is the porch.
  const approach=4.25,step=.37
  const outside=z=>Math.min(5,Math.max(0,Math.ceil((approach-z)/step)))
  function level(x,z){
    if(z>=0&&z<approach&&Math.abs(x)<3.08)return -.15*(5-outside(z))
    if(!locate(x,z))return
    if(Math.abs(x)<=2.1&&-z>=foot)return rise*Math.min(count,1+Math.floor((-z-foot)/run))
    return 0
  }
  const corners=rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z),
    world(r.x,r.z+r.d),world(r.x+r.w,r.z+r.d)])
  const xx=corners.map(p=>p[0]),zz=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)}
  const art={id,door,floorMapBounds,entryId:id+'-main',approach:7,pitch:-.12,streetEdges:new Set(),wall(){},
    components:[...panes.map((p,i)=>({id:'fan-'+i,glass:true,lightSource:false})),
      ...leaves.map((p,i)=>({id:'leaf-'+i,glass:true,lightSource:false})),
      ...lights.map((position,i)=>({id:'fixture-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:'1',color:'#ffe6bb',control:'always',groupId:id}}))],
    tickEntry:update,splitContact:i=>cuts.includes(i),
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>27||z>5||z< -113)return false
      update()
      if(hard.some(p=>matches(p,x,z))||leaves.some(p=>matches(p,x,z)))return true
      if(level(x,z)!=null)return false
      return inside(rim,x,z)&&!rings.slice(1).some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>9||z>8||z< -18)return
      update()
      const h=level(x,z)
      if(h!=null)return floor+h
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),room=locate(x,z)
      if(!room||z>=-.1)return
      const delta=y+terrain(dx,dz)-floor-level(x,z)
      if(delta<-.65||delta>2.8)return
      return {name,plans,id:'1',room:room.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      floor=ground(...world(0,approach))+.75
      last=0;open=0;obstacles.length=fixed
      for(const p of leaves){Object.assign(p,pose(p,0));liveLeaf(p);p.hit=p.group=null}
      if(!store)return
      const y=floor+offset.y
      function hit(p,extra){
        const [a,b]=world(p.x,p.z)
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle,
          y+p.y-p.h/2,y+p.y+p.h/2,extra?'smooth':'wall',extra))
      }
      for(const p of blocks)hit(p,p===landingStop?{noGrip:true}:undefined)
      for(const p of leaves)p.hit=hit({...p,y:1.32,h:2.64},{sweepRadius:2,noGrip:true})
      for(let n=0;n<count;n++){
        const h=rise*(n+1)
        hit({x:0,z:-foot-(n+.5)*run,w:3.68,t:run,h,y:h/2})
      }
      hit({x:0,z:-(head+end)/2,w:3.94,t:end-head,h:.22,y:count*rise-.11})
      for(let n=0;n<5;n++)hit({x:0,z:approach-(n+.5)*step,w:6.16,t:step,h:.2,y:-.7+.15*n})
      hit({x:0,z:1.2,w:6.16,t:2.4,h:.22,y:-.11})
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(!cuts.includes(i))return false
      if(i!==cuts[0])return true
      const base=floor??b.base+.75
      b.doors.push({...door,y:base})
      function draw(x,y,z,w,h,t,color){
        const [a,d]=world(x,z)
        box(a,base+y,d,w,h,t,angle,color,'windowFrame')
      }
      for(const p of pieces)draw(p.x,p.y,p.z,p.w,p.h,p.t,p.color)
      for(let n=0;n<5;n++)draw(0,-.7+.15*n,approach-(n+.5)*step,6.16,.2,step,marble)
      draw(0,-.46,1.2,6.16,.92,2.4,marble)
      for(const k of sides){
        for(let n=0;n<5;n++){
          const z=approach-(n+.5)*step
          draw(k*2.9,.32+.15*n,z,.058,.06,step,gold)
          if(n%2===0)draw(k*2.9,-.14+.15*n,z,.055,.92,.055,bronze)
        }
      }
      // Continue the recessed facade above the arch to the existing roof.
      for(const n of cuts){
        const [a,h]=rim[n],[b,v]=rim[(n+1)%rim.length]
        const [x,z]=world((a+b)/2,(h+v)/2)
        const height=top-base-7.52
        if(height>0)box(x,base+7.52+height/2,z,Math.hypot(b-a,v-h),height,.34,angle-Math.atan2(v-h,b-a),marble)
      }
      for(let y=8;y<top-base-.15;y+=4.6){
        draw(0,y,.57,9.7,.22,.52,ivory)
        if(y+3.7<top-base)for(const x of [-3,0,3]){
          draw(x,y+2,.75,1.84,2.94,.14,bronze)
          for(const k of [-1,0,1])draw(x+k*.87,y+2,.86,.089,3.03,.15,ivory)
          draw(x,y+2.46,.88,1.84,.085,.12,gold)
        }
      }
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      if(origin){
        const [a,b]=world(-7,-4.46)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2).setPosition(a,base,b),origin)
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshPhongMaterial({color:0x9bbdb8,shininess:85,transparent:true,opacity:.29,depthWrite:false})
      const brass=new T.MeshStandardMaterial({color:0xb1864b,roughness:.32,metalness:.35})
      function mesh(owner,x,y,z,w,h,t,mat){
        const m=new T.Mesh(cube,mat)
        m.position.set(x,y,z);m.scale.set(w,h,t)
        m.userData.glass=mat===glass;m.userData.lightSource=false
        owner.add(m)
        return m
      }
      for(const p of panes)mesh(root,p.x,p.y,p.z,p.w,p.h,p.t,glass).onBeforeRender=update
      for(const p of leaves){
        const g=p.group=new T.Group()
        g.position.x=p.hinge;g.rotation.y=p.a;root.add(g)
        mesh(g,-p.k*.46,1.32,0,.8,2.46,.025,glass)
        for(const x of [.03,.89])mesh(g,-p.k*x,1.32,0,.06,2.64,.06,brass)
        for(const y of [.045,2.595])mesh(g,-p.k*.46,y,0,.8,.09,.06,brass)
        mesh(g,-p.k*.46,1.04,.063,.8,.048,.05,brass)
      }
      for(const i of [0,3,10]){
        const light=new T.PointLight(0xffe5b7,14,8,2)
        light.position.set(...lights[i]);light.position.y-=.16
        root.add(light)
      }
      const release=()=>{
        parent.removeEventListener('removed',release)
        glass.dispose();brass.dispose()
      }
      parent.addEventListener('removed',release)
      return true
    }}
  return art
}
