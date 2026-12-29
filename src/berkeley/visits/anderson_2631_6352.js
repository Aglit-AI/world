// map-ref: stanford-07-110-main-stair
// Anderson Collection, 314 Lomita Drive. Partial public visit, 2026-12-28.
// OSM w493811440 v2, entrance n6477408364, footway w690415997.
// OpenFreeMap 20261220 z14 2631/6352 feature 31263520 has OTHER polygons.
// Overture 2026-12-16 e02c94b8-9248-41f6-bd72-fca0ac5fe8b7 12.8 m,
// above ground, no parts. Ignore the shared 5 m default. Roof outline retained.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-110
// F1 powered public door -> guest services -> grand stair. No measured F1 sheet.
// https://anderson.stanford.edu/about/the-building/ confirms open double height.
// https://ennead.com/work/anderson/ 2016/06 AND1272-1 + 0465 east glazing,
// 1350-1 folded panel joints, 0193cropped dark floor, pale steps, dark rails,
// 0700 and 0910 upper oak floor, bench and track heads.
// Stanford Arts 2012-13 p20 Ennead F2: register short east edge at entry,
// stair foot ~13 m inward, west lip ~31 m. Rectify tapered well to straight
// 3.6 m run, ~2 m lateral uncertainty. Height, tread count, intermediate
// landing, furniture poses, lighting, glass bays and slider travel estimated.
// No secondary exit, lift, facilities, gallery circuit or art placement inferred.
// No live walkthrough, night, cold/warm stream, through-glass or M verification.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'

const id='stanford-07-110',name='Anderson Collection at Stanford University'
const angle=Math.atan2(32.25,10.91),c=Math.cos(angle),s=Math.sin(angle)
const signs=[-1,1],glass='glass',stone='#ddcaab',white='#f4f1ea',iron='#343434',oak='#d7b895'
const sheet='https://arts.stanford.edu/wp-content/uploads/2014/09/Annual-Report-2012-13.pdf#page=20'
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
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.8,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#bfbab1'})
    return
  }
}

function museum(world,local,ring){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}

  const pieces=[],panes=[],blocks=[],lights=[],rise=.15,H=36*rise
  const rim=ring.map(p=>local(...p))
  const front=i=>Math.abs(rim[i][1])<1&&Math.abs(rim[(i+1)%rim.length][1])<1
  const plans=['1','2'].map((level,i)=>({building:id,id:level,floorLabel:level,revision:2,
    y:i*H,partial:true,estimated:true,rooms:[],features:[],doors:[],footprints:[],windows:[],furniture:[],
    source:i?sheet:'https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-110'}))
  const [lo,hi]=plans
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function room(plan,key,label,l,r,a,b,kind='hall'){
    plan.rooms.push({id:key,name:label,x:l,z:-b,w:r-l,d:b-a,kind})
    if(kind!=='stairs')add((l+r)/2,(a+b)/2,plan.y-.11,r-l,.22,b-a,plan===lo?'#615f5b':oak,true)
  }
  room(lo,'lobby','Lobby',-5,10,0,6)
  room(lo,'service','Guest services',-5,10,6,12)
  room(lo,'hall','Stair hall',-.8,2.2,12,30)
  room(lo,'lower','Grand stair',2.2,5.8,12,21,'stairs')
  room(hi,'upper','Grand stair',2.2,5.8,21,30,'stairs')
  room(hi,'landing','Main galleries',-.8,9,30,36)
  lo.doors.push([0,0,2.16,0],[4,-12,3.6,0])
  hi.doors.push([4,-30,3.6,0])
  lo.features.push({id:id+'-main',name:'Lomita Drive',kind:'exit',x:0,z:0,to:[],publicEntry:true,outdoors:true},
    {id:id+'-desk',name:'Guest services',kind:'service',x:-2.5,z:-7,to:[]})
  for(const plan of plans)plan.features.push({id:id+'-stair-'+plan.id,kind:'stairs',
    name:'Grand stair',connectionId:id+'-grand',x:4,z:plan===lo?-13:-29,to:[plan===lo?'2':'1']})
  // Short east face. Clear glazing below the three folded cladding bands.
  const xs=rim.filter(p=>Math.abs(p[1])<1).map(p=>p[0])
  const left=Math.min(...xs),right=Math.max(...xs)
  for(const [a,b] of [[left,-5],[-5,-1.08],[1.08,10],[10,right]]){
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
  // Upper window looks into the daylit front bay, with its own real floor.
  add(5,2.5,H-.11,18,.22,5,oak,true)
  add(5,5,8.95,18,7.1,.16,white,true)
  for(const x of [-4,14])add(x,2.5,8.95,.16,7.1,5,white,true)
  for(const x of [-5,10])add(x,6,2.6,.18,5.2,12,white,true)
  add(2.5,8.5,H-.11,15,.22,7,white,true)
  for(const [a,b] of [[-5,-.8],[5.8,10]])add((a+b)/2,12,2.6,b-a,5.2,.18,white,true)
  add(-.8,24,6.1,.18,12.2,24,white,true)
  add(5.8,21,5.1,.18,10.2,18,'#c7c5c2',true)
  add(2.5,30,2.59,6.6,5.18,.16,white,true)
  for(const [x,d,w,t] of [[4.1,36,9.8,.16],[9,33,.16,6],[7.4,30,3.2,.16]])
    add(x,d,H+3.4,w,6.8,t,white,true)
  add(.7,30,H+.58,3,1.16,.064,glass,true)
  add(.7,30,H+1.18,3,.05,.08,iron)
  add(4.1,24,12.2,10,.2,24,white,true)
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
  // Guard returns to the landing at the west lip. Close the upper
  // perimeter above the stair wall without spanning the flight.
  add(5.8,21,11.2,.18,2,18,white,true)
  add(2.5,12,8.8,6.6,7,.16,white,true)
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
  function deck(x,z){
    if(z<=-30)return H
    if(x<2.2||x>5.8||z> -12)return 0
    return steps.find(t=>-z<t.b-.00001)?.y??H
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
  function reviewObstacles(){
    if(!moving.every(p=>p.hit&&p.group))return obstacles
    return obstacles.slice(0,fixed).concat(moving.map(p=>contact(p,endX(p))))
  }
  const art={id,door,tickEntry:update,entryId:id+'-main',approach:7,pitch:-.08,wall(){},
    components:[...panes.map((p,i)=>({id:'pane-'+i,glass:true,lightSource:false})),
      ...moving.map(p=>({id:'leaf-'+p.k,glass:true,lightSource:false})),
      ...lights.map((position,i)=>({id:'track-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:i<2?'1':'2',color:'#fff1d9',control:'always',groupId:id}}))],
    splitContact:front,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>40||Math.abs(z)>70)return false
      update()
      if(moving.some(p=>contains(p,x,z)))return true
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

      if(x< -5||x>10||z>7||z< -36)return
      update()
      if(locate(lo,x,z)||locate(hi,x,z))return floor+deck(x,z)
      if(z>=0&&Math.abs(x)<4.5)return ramp.height(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=deck(x,z),feet=y+terrain(dx,dz)-floor
      const plan=(z<=-21&&x>=2.2&&x<=5.8)||z<=-30?hi:lo
      const room=locate(plan,x,z)
      if(!room||z>=-.03||feet<h-.6||feet>h+2.2)return
      return {name,plans,id:plan.id,room:room.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz))+.08
      origin=offset
      ramp=apron(floor,ground)
      if(!store||!offset)return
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
    drawElevation(b,{i,box,tri,T,parent}){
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
        covers.set(root,[
          {x:2.5,z:-6,w:15,t:12,bottom:-.22,top:H},
          {x:2.5,z:-21,w:6.6,t:18,bottom:-.22,top:12.2},
          {x:4.1,z:-33,w:9.8,t:6,bottom:H-.22,top:12.2}
        ])
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const leaf of moving)if(leaf.group?.parent===root)leaf.group=null
        for(const node of root.children)if(node.isLight)node.dispose?.()
        lightsMesh.dispose()
        geo.dispose()
        material.dispose()
        rail.dispose()
      })
      return true
    }}
  return art
}
