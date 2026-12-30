// map-ref: acm-empress-l1
// Asian Civilisations Museum, 1 Empress Place. Level 1 partial, 2026-12-28.
// OpenFreeMap 20261220_080001_pt 14/12918/8133, outline 465953902,
// SE building part in 4602642510. Axes from the 28.3 m facade returns.
// https://www.acm.nhb.gov.sg/api/media/3f52e3e5-5644-4d9f-bce0-a83f0478158e#page=3
// https://www.acm.nhb.gov.sg/api/media/be3c1dca-21bb-4e49-94f6-e125e74b123b/social-story-at-acm_june-2025.pdf#page=5
// June 2025 pp5–7 front stairs, side ramp and visitor desk, p18 seating.
// https://www.roots.gov.sg/-/media/Roots/Images/landmarks/Civic-District-Heritage-Trail-2025/asian-civilisation-museum-frontal-2025.jpg
// https://i0.wp.com/www.tusktravel.com/blog/wp-content/uploads/2023/07/Asian-Civilisations-Museum-Singapore.jpg?ssl=1&w=1200
// Portico bays from frontal/oblique photographs. Level rise, ramp run,
// moving track, furniture and fixture positions estimated. No gallery,
// lift, upper-floor or riverfront access implied by this partial lobby.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='acm-empress',name='Asian Civilisations Museum'
const angle=Math.atan2(23.3,16.1),c=Math.cos(angle),s=Math.sin(angle)
const cream='#fff4dc',sand='#ecd59d',ash='#a59d91',oak='#705340',metal='#4e514d'
const signs=[-1,1],rise=.16,run=.4,depth=16.4,half=13.8
export function apply(data,frame,key,i,j){
  if(i!==12918||j!==8133)return
  const [ox,oz]=frame.position(1.28712365,103.85184750)
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-ox,b.z-oz)>125)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[14.16,0],[-14.16,0],[14.27,-16.73],[-14.11,-16.81]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-u,z-v)<1.45)))continue
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.lift||b.residence)return
    const portico=ring.some(([x,z])=>Math.abs(x-9)<1.4&&Math.abs(z-7.2)<1.4)
    const front=k=>{
      const [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length]
      return Math.max(Math.abs(x),Math.abs(u))<15.7&&Math.min(z,v)>-1.5
    }
    const edge=ring.findIndex((p,k)=>front(k)&&Math.abs(p[0]-ring[(k+1)%ring.length][0])>15)
    if(edge>=0)candidates.push({b,portico,front,edge})
  }
  if(!candidates.length)return
  candidates.sort((a,b)=>Number(b.portico)-Number(a.portico))
  const owner=candidates[0],art=atrium(world,local,owner.front,owner.edge)
  Object.assign(owner.b,handmade,{name,anchor:art.door,campusArt:art,height:16.8,
    levels:3,unknown:false,colour:sand})
  // Some tiles retain both the umbrella outline and the inset masonry part.
  // Only the shared entrance elevation is built by the portico owner.
  for(const {b,front} of candidates.slice(1)){
    Object.assign(b,handmade,{campusArt:{id:id+'-return',wall(){},splitContact:front,
      drawElevation(b,{i}){return front(i)},blockedAt:art.blockedAt}})
  }
}

function atrium(world,local,front,edge){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:2.4,normal:angle,primary:true}
  const rooms=[],features=[],doors=[[0,0,2.4,0]],pieces=[],blocks=[],lights=[],panes=[]
  const plan={building:id,id:'1',floorLabel:'1',revision:1,y:0,estimated:true,partial:true,
    source:'https://www.acm.nhb.gov.sg/api/media/3f52e3e5-5644-4d9f-bce0-a83f0478158e#page=3',
    rooms,features,doors,footprints:[],furniture:[],windows:[]}
  const plans=[plan]
  function room(key,x,z,w,d,label){
    rooms.push({id:key,x,z,w,d,name:label,kind:'hall'})
  }
  room('entry',-half,-4.4,2*half,4.4,'Main Entrance')
  room('lobby',-half,-depth,2*half,depth-4.4,'Lobby')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  features.push({id:id+'-main',kind:'exit',name:'Empress Place',x:0,z:0,to:[],publicEntry:true,outdoors:true},
    {id:id+'-desk',kind:'service',name:'Visitor Services',x:0,z:-5.32,to:[]})
  function add(x,z,y,w,h,t,color,solid=false,yaw=0){
    const p={x,z,y,w,h,t,color,yaw}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(!solid)return
    blocks.push(p)
    // A supporting slab is collision only. Its full footprint would paint
    // over the map with the same fill as every desk segment and bench.
    if(y+h/2<=0||y-h/2>=2||z>0)return
    const a=Math.cos(yaw),b=Math.sin(yaw)
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(u*w*a+v*t*b)/2,z+(v*t*a-u*w*b)/2])})
  }
  const wall=(x,z,w,t,h=5,color=cream)=>add(x,z,h/2,w,h,t,color,true)
  // One continuous marble datum from the landing through the lobby.
  add(0,-depth/2,-.32,28,.64,depth,cream,true)
  add(0,.6,-.32,17.2,.64,1.2,ash,true)
  for(let n=1;n<=3;n++){
    const h=(4-n)*rise
    add(.9,1.2+(n-.5)*run,-.64+h/2,15.4,h,run,ash,true)
  }
  for(const k of signs){
    wall(k*13.93,-8.25,.26,16.5)
    wall(k*11.42,0,5.48,.34,16.8,sand)
    wall(k*4.94,0,7.48,.32)
    add(k*8.66,3.21,11.06,.68,11.48,6.42,sand,true)
    wall(k*8.66,4.96,.68,2.9)
    add(k*8.66,1.84,4.22,.68,1.56,3.34,cream,true)
  }
  wall(0,-16.55,28,.3)
  const covers=[]
  function roof(z,y,w,h,t){
    add(0,z,y,w,h,t,cream,true)
    // Local rain volumes stop at the slab top. Keep the open forecourt wet.
    covers.push({x:0,z,w,t,bottom:-.64,top:y+h/2})
  }
  roof(-depth/2,5.13,2*half,.26,depth)
  add(0,0,4.02,2.4,1.96,.32,cream,true)
  // Stone reveals, glazed transom and two sliding leaves on the lobby side.
  for(const k of signs)add(k*1.24,.02,1.52,.08,3.04,.42,oak,true)
  add(0,.02,2.69,2.4,.1,.38,oak,true)
  add(0,0,2.865,2.4,.35,.025,'glass')
  // Three arches. Stepped haunches meet their piers above walking height.
  for(const [x,w] of [[-7.93,2.14],[-2.6,2.5],[2.6,2.5],[7.93,2.14]]){
    wall(x,6.84,w,.82,3.28)
    for(const y of [.23,3.18])add(x,6.84,y,w+.15,.22,1,cream,true)
  }
  for(const [x,r] of [[-5.355,1.505],[0,1.35],[5.355,1.505]]){
    for(let n=0;n<24;n++){
      const u=(n+.5)/12-1,y=3.28+1.48*Math.sqrt(1-u*u)
      add(x+r*u,6.84,(5+y)/2,r/12,5-y,.82,cream)
      add(x+r*u,6.84,y,r/12,.105,1,ash)
    }
  }
  roof(3.62,5.16,18.4,.32,7.3)
  // Upper sash recesses are outside this visit. Keep the upper story solid.
  add(0,6.84,11.06,18,11.48,.82,sand,true)
  for(const y of [5.48,11.9,16.46])add(0,6.84,y,18.6,.22,1.26,cream)
  for(const x of [-5.2,0,5.2])for(const [y,h] of [[8.6,3.5],[13.95,1.55]]){
    add(x,7.3,y,2.14,h,.1,metal)
    for(const u of [-1,0,1])add(x+u*1.06,7.4,y,.095,h+.1,.15,cream)
    for(const k of signs)add(x,7.42,y+k*h/2,2.38,.12,.2,cream)
    add(x,7.38,y,2.14,.07,.06,cream)
  }
  // Side landing and continuous sloping surface along the return.
  add(-7.7,2.35,-.32,1.8,.64,2.3,ash,true)
  const rails=[]
  for(let i=0;i<11;i++){
    const x=-13.75+i*.5
    for(const z of [1.24,3.46]){
      if(i%2===0)rails.push({x,z,y:.45,w:.05,h:.9})
      rails.push({x,z,y:.91,w:.5,h:.05})
    }
  }
  // Wrap the desk around the paired columns, open to the staff side.
  for(let n=-8;n<=8;n++){
    const t=n*Math.PI/17,x=3.45*Math.sin(t),z=-9+3.45*Math.cos(t)
    add(x,z,.55,.65,1.1,.56,'#a32a34',true,t)
    add(x,z,.18,.65,.29,.58,cream,false,t)
    add(x,z,1.14,.68,.08,.7,oak,false,t)
  }
  for(const k of signs){
    wall(k*2.27,-8.46,.56,.56)
    for(const x of [5,9]){
      add(x*k,-14.7,.46,2.78,.12,.53,oak,true)
      for(const u of signs)add(x*k+u,-14.7,.2,.12,.4,.45,metal,true)
    }
  }
  // Distinct inlaid bands terminate at the lobby walls.
  for(const k of signs)for(const x of [3.9,12.9])
    add(k*x,-8.2,.004,.07,.008,16.38,ash)
  for(const x of [-6,0,6])for(const z of [-12,-4,4]){
    lights.push([x,4.91,z])
    add(x,z,4.96,.46,.08,.46,'#ffedd0')
  }
  let floor,terrain,origin,slide=0,last=0
  const leaves=signs.map(k=>({k,x:k*.6,z:-.28,w:1.2,t:.075,yaw:0}))
  function update(){
    const p=G.player?.pos
    if(!origin||!p||floor==null)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.6&&Math.abs(z+.28)<3.1&&Math.abs(p.y-origin.y-floor)<2.35?1:0
    const amount=Math.min(.1,(now-last)/1000)*2.8
    last=now
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of leaves){
      leaf.x=leaf.k*(.6+1.25*slide)
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const upright=blocks.filter(p=>p.y-p.h/2<2&&p.y+p.h/2>.1)
  const obstacles=upright.filter(p=>p.z<=0).map(p=>[p.x,0,p.z,p.w,p.h,p.t])
  function contains(p,x,z){
    const a=Math.cos(p.yaw),b=Math.sin(p.yaw),u=x-p.x,v=z-p.z
    return Math.abs(u*a-v*b)<p.w/2&&Math.abs(u*b+v*a)<p.t/2
  }
  let rampRise=.64
  const slope=x=>rampRise*(x+8.6)/5.5
  function height(x,z){
    if(locate(x,z))return 0
    if(x>=-14.1&&x< -8.6&&z>=1.2&&z<=3.5)return slope(x)
    if(x>=-8.6&&x<=-6.8&&z>=1.2&&z<=3.5)return 0
    if(Math.abs(x)<=8.6&&z>=0&&z<=1.2)return 0
    if(x>=-6.8&&x<=8.6&&z>1.2&&z<2.4)return -rise*Math.ceil((z-1.2)/run)
    if(Math.abs(x)<=9&&z>=2.4&&z<=7.3)return -.64
  }
  return {id,door,entryId:id+'-main',approach:14,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,
        floorId:'1',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:front,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>15||z>8||z< -17)return false
      if(x>=-14.1&&x<=-8.6&&Math.abs(Math.abs(z-2.35)-1.11)<.04)return true
      update()
      return upright.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),h=height(x,z)
      if(h!=null){update();return floor+h}
      if(Math.abs(x)<=9&&z>7.3&&z<10.3)
        return floor-.64+(terrain(px,pz)-floor+.64)*(z-7.3)/3
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=-.16||feet<-.6||feet>4.8)return
      return {name,plans,id:'1',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      origin=offset
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz),ground(...world(-14.1,2.35)),...[-9,0,9].map(x=>ground(...world(x,7.3))))+.64
      rampRise=floor-ground(...world(-14.1,2.35))
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.yaw,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const leaf of leaves){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.6,.038,angle,y,y+2.64,'smooth',
          {sweepRadius:2.6,noGrip:true}))
      }
      for(const p of rails){
        const [u,v]=world(p.x,p.z),y=offset.y+floor+slope(p.x)+p.y
        store.add(solid(u+offset.x,v+offset.z,p.w/2,.025,angle,y-p.h/2,y+p.h/2,'wall'))
      }
      const [a,bz]=world(-11.35,2.35)
      store.add(solid(a+offset.x,bz+offset.z,1.15,2.75,angle+Math.PI/2,
        offset.y+floor-rampRise-.21,offset.y+floor,'thing',{sampleTop:(x,z)=>
          offset.y+floor+slope(local(x-offset.x,z-offset.z)[0])}))
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(!front(i))return false
      if(i!==edge)return true
      const base=floor??b.base+.64
      b.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      const pt=(x,z,h)=>{
        const [u,v]=world(x,z)
        return [u,base+h,v]
      }
      for(let j=0;j<12;j++){
        const x=-9+1.5*j
        for(let n=0;n<10;n++){
          const at=(u,k)=>{
            const z=k<7?2.4+.7*k:7.3+k-7
            const [a,b]=world(u,z)
            const h=k<=7||!terrain?-.64:-.64+(terrain(a,b)-base+.64)*(k-7)/3
            return pt(u,z,h)
          }
          quad(at(x,n),at(x,n+1),at(x+1.5,n+1),at(x+1.5,n),(j+n)%2?'#bbafa0':'#b9ad9e')
        }
      }
      for(let j=0;j<11;j++){
        const x=-14.1+.5*j
        quad(pt(x,1.2,slope(x)),pt(x,3.5,slope(x)),pt(x+.5,3.5,slope(x+.5)),pt(x+.5,1.2,slope(x+.5)),ash)
      }
      for(const p of rails){
        const [u,v]=world(p.x,p.z)
        box(u,base+slope(p.x)+p.y,v,p.w,p.h,.05,angle,metal)
      }
      if(origin)for(const x of [-9,-5,5,9]){
        const [u,v]=world(x,-14.7)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,base,v),origin)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const rainCovers=G.sys.rainCovers??=new Map()
      rainCovers.set(root,covers)
      const glass=new T.MeshStandardMaterial({color:0xabcfd6,transparent:true,
        opacity:.21,roughness:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
      const trim=new T.MeshStandardMaterial({color:0xede4d4})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      function panel(group,x,y,z,w,h,t){
        const m=new T.Mesh(t?cube:plane,t?trim:glass)
        m.scale.set(w,h,t||1)
        m.position.set(x,y,z)
        group.add(m)
        return m
      }
      for(const p of panes)panel(root,p.x,p.y,p.z,p.w,p.h).onBeforeRender=update
      for(const leaf of leaves){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        panel(group,0,1.32,0,1.11,2.5).onBeforeRender=update
        for(const k of signs){
          panel(group,k*.5775,1.32,0,.045,2.64,.075)
          panel(group,0,1.32+k*1.285,0,1.11,.07,.075)
        }
        for(const x of [-.185,.185])panel(group,x,1.32,0,.024,2.5,.038)
        for(const y of [.69,1.32,1.95])panel(group,0,y,0,1.11,.024,.032)
      }
      for(const i of [3,4]){
        const [x,y,z]=lights[i],light=new T.PointLight(0xffe3bb,16,8,2)
        light.position.set(x,y-.16,z)
        light.userData={componentId:'downlight-'+i,lightSource:true}
        root.add(light)
      }
      // The street block disposes mesh geometry without detaching nested groups.
      plane.addEventListener('dispose',function cleanup(){
        plane.removeEventListener('dispose',cleanup)
        rainCovers.delete(root)
        glass.dispose();trim.dispose()
        for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null
      })
      return true
    }}
}
