// map-ref: zhongyoumen-ground · 中右门 · Palace Museum, 4 Jingshan Front St
// https://www.dpm.org.cn/classify_detail/162046.html visitor passage, 2008
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg
// https://imaginoso.com/files/china/beijing/2506-forbidden-city-central-right-gate-south-elevation-4620.jpg
// https://imaginoso.com/files/china/beijing/2506-forbidden-city-central-right-gate-detail-4621.jpg
// Both dated 15 April 2025. Court axis and name plaque. West gallery retained.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Four pedestrian patches 6385077262 through 6385077292. Continuous central
// passage only. Ramp rise, bay widths, colours and open leaf details scaled.
import {handmade} from '../handmade.js'
import {C,G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='zhongyoumen',name='Central Right Gate · 中右门'
const yaw=.0293,c=Math.cos(yaw),s=Math.sin(yaw),sides=[-1,1]
const half=11.68,end=7.9,landing=10.87,toe=27.82,radius=5.72
const rise=1.84,cap=10.45,ceiling=cap-rise-.22
const red='#a23827',wine='#75291f',blue='#1b4059',green='#227061',gold='#e2ad4c'
const white='#dfd7c8',ash='#afa99e',tile='#db9321'

// Paired boards adapted from this district's Taihemen gate hardware.
// The visitor trigger and clear aperture are model choices.
const angle=yaw,wood=wine,lanes=[0],opening=5.2
const blade=opening/2-.016,depth=.22,leafHeight=5.52,sill=.02
function transform(lane,side,turn){
  const a=-side*turn,co=Math.cos(a),si=Math.sin(a)
  return {a,co,si,x:lane+side*(opening/2-blade/2*co)+depth/2*si,
    z:side*blade/2*si+depth/2*(co-1)}
}

// One shared geometry for the two leaves. Faces meet at the board
// joints. The straps and stud crowns stay within the moving contact.
function gateLeaf(T){
  const positions=[],colors=[]
  function append(g,t,x,y,z){
    const c=new T.Color(t),p=g.attributes.position
    for(let i=0;i<(g.index?.count??p.count);i++){
      const j=g.index?g.index.getX(i):i
      positions.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j))
      colors.push(c.r,c.g,c.b)
    }
  }
  const board=new T.BoxGeometry(blade/9,leafHeight,.112)
  const strap=new T.BoxGeometry(blade,.145,.04)
  const boss=new T.SphereGeometry(.068,10,5,0,Math.PI*2,0,Math.PI/2)
  boss.rotateX(Math.PI/2)
  const collar=new T.CylinderGeometry(.078,.086,.012,12)
  collar.rotateX(Math.PI/2)
  // South is +Z. Wood occupies [-.07,.042], north rails [-.11,-.07].
  boss.scale(1,1,.056/.068)
  for(let i=-4;i<=4;i++){
    const x=i*blade/9
    append(board,i%2?'#a32b20':'#aa3123',x,0,-.014)
    for(let j=-4;j<=4;j++){
      append(collar,'#714020',x,j*.595,.048)
      append(boss,'#d5a044',x,j*.595,.054)
    }
  }
  for(const y of [-2.38,-1.19,0,1.19,2.38])append(strap,wood,0,y,-.09)
  for(const g of [board,strap,boss,collar])g.dispose()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [u,v]=frame.position(39.9158956,116.3908139),cx=u-79.365,cz=v+14.7475
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
  // Match all six separate registered volumes, including trapezoidal
  // eave facets. Never consume the gallery, western wall or terrace.
  const candidates=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(Math.abs(h.x-cx)<16&&Math.abs(h.z-cz)<12&&h.rim?.length===1&&h.rim[0].length===4)candidates.add(h)
  function find(lift,height,points){
    const hits=[...candidates].filter(h=>Math.abs((h.lift||0)-lift)<.2&&Math.abs(h.height-height)<.2&&
      points.every(([x,z])=>h.rim[0].some(([X,Z])=>Math.hypot(X-u-x,Z-v-z)<.65)))
    return hits.length===1?hits[0]:null
  }
  const shell=find(0,26,[[-91.27,7.3],[-67.91,6.39],[-67.46,22.42],[-90.82,22.88]])
  const inner=[[-88.98,10.05],[-70.2,9.59],[-69.75,19.21],[-88.53,19.67]]
  const outer=[[-93.11,6.39],[-66.54,5.47],[-66.08,23.33],[-92.19,23.79]]
  const skirts=inner.map((p,k)=>find(26,32,[p,inner[(k+1)%4],outer[k],outer[(k+1)%4]]))
  const crown=find(32,42,inner),all=[shell,...skirts,crown]
  if(new Set(all).size!==6||all.some(h=>!h||h.campusArt||h.protected||h.authored||
    h.detailTier===1||h.edited||h.model||h.profile||h.steps||h.colonnade))return
  const art=gate(world,local,cx,cz)
  const base={...handmade,unknown:false,pitched:false,shape:'flat'}
  Object.assign(shell,base,{name,height:cap,anchor:art.door,colour:red,tile:wine,campusArt:art})
  // OFM vertical tags describe an exaggerated stack. Retain each eave
  // footprint and its own cap, with a continuous pitched crown above.
  // Lifted parts default to flat in district. Fit their actual sloping
  // tiles explicitly. Keep the flat cap below as the bearing deck.
  function roofArt(k){
    return {wall(){},roof(b,y,{quad,box,tri}){
      const at=(x,z,h)=>{
        const [X,Z]=world(x,z)
        return [X,y+h,Z]
      }
      const lower=1.56,upper=3.08
      if(k===4){
        for(const side of sides){
          for(let j=0;j<56;j++){
            const x=-9.4+18.8*j/56,r=x+18.8/56
            const a=at(x,side*4.8,0),d=at(r,side*4.8,0),m=at(x,0,upper),n=at(r,0,upper)
            quad(...(side>0?[a,d,n,m]:[d,a,m,n]),j%3?tile:'#efac32')
          }
          const x=side*9.4
          tri(at(x,-side*4.8,0),at(x,0,upper),at(x,side*4.8,0),wine)
        }
        box(cx,y+upper+.1,cz,19.1,.26,.38,yaw,gold)
      }else{
        const front=k%2===0,sign=k===0||k===3?-1:1
        const edge=(t,r)=>{
          const a=13.3-3.9*r,d=9-4.2*r
          return at(front?a*t:a*sign,front?d*sign:d*t,lower*r)
        }
        const count=front?56:32
        for(let j=0;j<count;j++){
          const a=j*2/count-1,d=a+2/count
          const q=[edge(a,0),edge(d,0),edge(d,1),edge(a,1)]
          quad(...(k===0||k===1?q.reverse():q),j%3?tile:'#efac32')
        }
      }
      return {clipped:true,height(X,Z){
        const [x,z]=local(X,Z)
        const t=k===4?1-Math.abs(z)/4.8:k%2?(13.3-Math.abs(x))/3.9:(9-Math.abs(z))/4.2
        return y+Math.max(0,Math.min(1,t))*(k===4?upper:lower)
      }}
    }}
  }
  skirts.forEach((h,k)=>Object.assign(h,base,{lift:cap,height:cap+.42,colour:gold,tile,campusArt:roofArt(k)}))
  Object.assign(crown,base,{lift:cap+.42,height:cap+1.98,colour:wine,tile,campusArt:roofArt(4)})
}

function gate(world,local,cx,cz){
  const [dx,dz]=world(0,end),door={id:id+'-south',x:dx,z:dz,normal:yaw,length:5.2,primary:true}
  const pieces=[],solids=[],obstacles=[],features=[],footprints=[],doors=[[0,0,5.2,0]]
  const room={id:'passage',name:'Covered passage',kind:'hall',x:-half,z:-end,w:2*half,d:2*end}
  const plans=[{id:'G',building:id,floorLabel:'G',revision:2,estimated:true,y:0,
    source:'https://img.dpm.org.cn/static/themes/image/xf/map3.jpg',
    rooms:[room],doors,features,footprints,windows:[],furniture:[]}]
  function add(x,z,w,d,lo,hi,t,hit=false){
    const p={x,z,w,d,lo,hi,t}
    pieces.push(p)
    if(!hit)return
    solids.push(p)
    if(lo>=2||hi<=0||Math.abs(z)>=end)return
    obstacles.push([x,lo,z,w,hi-lo,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }
  // Stone is subdivided through the surface rather than overlaid.
  add(0,0,2*half,2*landing,-rise-.45,-.09,ash)
  for(let j=0;j<16;j++)for(let i=0;i<12;i++){
    const w=half/6,d=landing/8
    add((i-5.5)*w,(j-7.5)*d,w,d,-.09,0,['#bdb6a8','#c9c2b6','#c2bbaf'][(i+2*j+i*j)%3])
  }
  for(const k of sides){
    const z=k*(end-.66)
    features.push({id:id+(k>0?'-south':'-north'),kind:'exit',x:0,z:k*end,
      name:k>0?'Supreme Harmony court':'North terrace path',outdoors:true,publicEntry:true,to:[]})
    doors.push([0,k*end,5.2,0])
    add(k*(half-.31),0,.62,2*end,0,ceiling,red,true)
    add(k*2.74,0,.28,.64,0,ceiling,wine,true)
    add(k*6.97,0,8.18,.64,0,ceiling,red,true)
    for(const x of [-10.4,-3.34,3.34,10.4]){
      add(x,z,1.12,1.12,0,.38,white,true)
      add(x,z,.86,.86,.38,6.32,red,true)
      add(x,z,.98,.98,6.32,6.54,gold)
      for(let j=0;j<3;j++)add(x,z,1.1+j*.55,1+j*.25,6.54+j*.32,6.86+j*.32,[green,blue,green][j])
    }
    add(0,z,22.12,.76,7.5,ceiling,blue,true)
    for(let i=-1;i<=1;i++){
      if(!i&&k>0)continue
      add(i*6.95,z+k*.42,5.12,.08,7.62,8.21,green)
      add(i*6.95,z+k*.49,3.96,.06,7.78,8.03,gold)
    }
    for(const side of sides){
      const w=half-radius
      add(side*(radius+w/2),k*(landing-.26),w,.52,0,.76,white,true)
      for(let j=0;j<4;j++)add(side*(radius+(j+.5)*w/4),k*(landing-.26),.36,.36,.76,1.18,white)
    }
  }
  add(0,0,5.2,.64,5.6,ceiling,blue,true)
  for(const k of sides){
    add(0,k*.37,5.2,.1,5.66,5.86,gold)
    add(0,k*.37,5.12,.1,6.12,6.83,green)
    for(let j=1;j<=4;j++)add(0,k*j*1.51,22.12,.27,7.92,ceiling,wine)
  }
  // Upright battens, dark wooden lattice and painted borders beside
  // the passage. The applied faces stop short of the open jambs.
  for(const side of sides)for(const face of sides){
    const mid=side*6.83
    for(let i=-2;i<=2;i++){
      const x=mid+i*1.46
      add(x,face*.33,1.29,.02,2.02,5.73,'#412321')
      for(let j=-2;j<=2;j++)add(x+j*.25,face*.35,.045,.02,2.02,5.73,wine)
      for(let j=0;j<=8;j++)add(x,face*.37,1.29,.02,2.02+j*.45,2.09+j*.45,red)
      add(x,face*.34,1.12,.04,.45,1.74,wine)
      add(x,face*.38,.18,.04,1.34,1.52,gold)
    }
    for(const h of [1.85,5.73])add(mid,face*.35,7.63,.06,h,h+.1,gold)
  }
  // The sign has a real border and a recessed blue field at the south beam.
  add(0,end-.10,2.12,.36,6.37,8.35,gold)
  let floor,ground,origin,last=0
  const reach=radius-.4,rows=32
  const xs=[-radius,-reach,-4,-3,-2.6,-2,-1,0,1,2,2.6,3,4,reach,radius]
  const rampRows=new Map()
  function bake(){
    for(const k of sides){
      const outer=xs.map(x=>ground(...world(x,k*toe))+.055)
      rampRows.set(k,Array.from({length:rows+1},(_,j)=>
        outer.map(h=>floor+(h-floor)*j/rows)))
    }
  }
  const opened=obstacles.slice()
  const leaves=lanes.flatMap(lane=>sides.map(side=>{
    const polygon={kind:'partition',points:[]}
    // Connection analysis uses the clear aperture at full travel. Live
    // footprints and contacts use the current rotation, including stops.
    const open=transform(lane,side,Math.PI/2)
    opened.push([open.x,sill,open.z,depth,leafHeight,blade])
    const obstacle=[0,sill,0,blade,leafHeight,depth]
    obstacles.push(obstacle)
    footprints.push(polygon)
    return {lane,side,polygon,obstacle,turn:0}
  }))
  function reviewObstacles(){
    return leaves.every(p=>p.solid&&p.mesh?.parent?.parent)?opened:obstacles
  }
  function pose(p){
    const {a,co,si,x,z}=transform(p.lane,p.side,p.turn),h=blade/2,r=depth/2
    p.x=x;p.z=z;p.co=co;p.si=si
    // Plan-local bounds follow the same rotation as the leaf and contact.
    const ca=Math.abs(co),sa=Math.abs(si)
    p.obstacle[0]=x;p.obstacle[2]=z
    p.obstacle[3]=blade*ca+depth*sa
    p.obstacle[5]=blade*sa+depth*ca
    const [u,v]=world(x,z)
    if(p.mesh){
      p.mesh.position.set(u,floor+sill+leafHeight/2,v)
      p.mesh.rotation.y=angle+a
    }
    if(p.solid){
      p.solid.x=origin.x+u;p.solid.z=origin.z+v
      p.solid.c=Math.cos(angle+a);p.solid.s=Math.sin(angle+a)
    }
    p.polygon.points=[[-h,-r],[h,-r],[h,r],[-h,r]].map(([i,j])=>
      [x+i*co+j*si,z+j*co-i*si])
  }
  function gap(q,x,z){
    const u=Math.abs((x-q.x)*q.co-(z-q.z)*q.si)-blade/2
    const v=Math.abs((z-q.z)*q.co+(x-q.x)*q.si)-depth/2
    return Math.hypot(Math.max(0,u),Math.max(0,v))
  }
  // Bound each leading-corner sweep to 1 cm. Stop a leaf independently
  // before contact, allowing a visitor already beside it to move away.
  function advance(p,target,x,z,r){
    const n=Math.ceil(Math.abs(target-p.turn)*Math.hypot(blade,depth)/.01)
    if(!n)return
    const from=p.turn
    let before=gap(p,x,z)
    for(let j=1;j<=n;j++){
      const turn=from+(target-from)*j/n
      const next=gap(transform(p.lane,p.side,turn),x,z)
      if(next<r+.01&&next<before)break
      p.turn=turn
      before=next
    }
    if(p.turn!==from)pose(p)
  }
  function update(){
    const player=G.player?.pos
    if(!origin||!player||floor==null)return
    const now=performance.now()
    if(now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const step=Math.min(.08,(now-last)/1000)*3.5
    last=now
    for(const p of leaves){
      const near=Math.abs(x-p.lane)<3.9&&Math.abs(z)<6.8&&Math.abs(player.y-origin.y-floor)<3.2
      const next=near?Math.min(Math.PI/2,p.turn+step):Math.max(0,p.turn-step)
      if(next!==p.turn)advance(p,next,x,z,G.player.shape?.r??C.HERO_RADIUS)
    }
  }
  for(const p of leaves)pose(p)
  function top(x,z){
    const d=Math.abs(z)
    if(d<=landing)return floor
    // Same diagonal as the triangles emitted below. The two toe profiles
    // are independently sampled on each fresh ground bake.
    const section=rampRows.get(Math.sign(z))
    const j=Math.min(rows,(d-landing)*rows/(toe-landing))
    const n=Math.min(rows-1,Math.floor(j)),v=j-n
    let i=0
    while(i<xs.length-2&&x>xs[i+1])i++
    const u=Math.max(0,Math.min(1,(x-xs[i])/(xs[i+1]-xs[i])))
    const a=section[n][i],b=section[n+1][i],d1=section[n+1][i+1],e=section[n][i+1]
    return u<v?a*(1-v)+b*(v-u)+d1*u:a*(1-u)+e*(u-v)+d1*v
  }
  const paved=(x,z)=>Math.abs(z)<=landing?Math.abs(x)<=half:Math.abs(z)<=toe&&Math.abs(x)<=radius
  const blocked=(x,z)=>leaves.some(p=>gap(p,x,z)===0)||solids.some(p=>p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
    (Math.abs(z)>landing&&Math.abs(z)<toe&&Math.abs(Math.abs(x)-radius+.2)<.2)
  return {id,name,door,plans,entryId:door.id,approach:22,pitch:-.11,
    paved(X,Z){return paved(...local(X,Z))},
    components:[{id:'painted timber',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    tickEntry:update,blockedAt(X,Z){update();return blocked(...local(X,Z))},
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      update()
      if(floor!=null&&paved(x,z))return top(x,z)
    },
    mapAt(X,Z,h){
      update()
      const [x,z]=local(X,Z)
      if(floor==null||Math.abs(x)>=half||Math.abs(z)>=end||blocked(x,z)||
        Math.abs(h+ground(dx,dz)-floor)>2.5)return
      return {id:'G',name,room:room.name,plans,x,z,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
    },
    interior(b,{ground:g,store,solid,offset}){
      ground=g;floor=b.base+rise;origin=offset;bake()
      for(const p of leaves){p.solid=null;p.mesh=null}
      if(!store)return
      for(const p of leaves){
        pose(p)
        const [x,z]=world(p.x,p.z)
        p.solid=store.add(solid(offset.x+x,offset.z+z,blade/2,depth/2,angle-p.side*p.turn,
          offset.y+floor+sill,offset.y+floor+sill+leafHeight,'smooth',{noGrip:true,sweepRadius:4.6}))
        pose(p)
      }
      function hit(x,z,w,d,lo,hi,type='wall',extra={}){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,offset.y+lo,offset.y+hi,type,extra))
      }
      for(const p of solids)hit(p.x,p.z,p.w,p.d,floor+p.lo,floor+p.hi,'wall',
        p.z===0&&p.w===.28?{noGrip:true}:{})
      hit(0,0,2*half,2*landing,floor-rise-.45,floor,'roof')
      for(const k of sides){
        const mid=k*(toe+landing)/2
        const sampleTop=(X,Z)=>offset.y+top(...local(X-offset.x,Z-offset.z))
        hit(0,mid,2*radius,toe-landing,-Infinity,floor,'roof',{sampleTop})
        for(const side of sides){
          const x=side*(radius-.2),pitch=(toe-landing)/rows
          hit(x,mid,.4,toe-landing,-Infinity,floor+.24,'wall',
            {sampleTop:(X,Z)=>sampleTop(X,Z)+.24})
          for(let j=0;j<rows;j++){
            const a=landing+j*pitch,f=a+pitch,z=k*(a+f)/2
            const low=Math.min(top(x,k*a),top(x,k*f))+.86
            hit(x,z,.4,pitch,low,Math.max(top(x,k*a),top(x,k*f))+1,'wall',
              {sampleTop:(X,Z)=>sampleTop(X,Z)+1})
            if(j%4===0||j===rows-1){
              const u=k*(j===rows-1?f-.24:a+.24),h=top(x,u)
              hit(x,u,.32,.32,h+.24,h+.86)
              hit(x,u,.29,.29,h+1,h+1.23)
            }
          }
        }
      }
    },
    drawElevation(b,{i,box,quad,tri,parent,T}){
      if(i!==0)return true
      if(!ground)return false
      const y=b.base+rise
      const at=(x,h,z)=>{const [u,v]=world(x,z);return [u,h,v]}
      for(const p of pieces)box(...at(p.x,y+(p.lo+p.hi)/2,p.z),p.w,p.hi-p.lo,p.d,yaw,p.t)
      // Painted soffit terminates at the district roof slab underside.
      quad(at(-half,y+ceiling,-end),at(half,y+ceiling,-end),
        at(half,y+ceiling,end),at(-half,y+ceiling,end),wine)
      for(const k of sides){
        const [x,z]=world(0,k*end)
        b.doors.push({...door,id:id+(k>0?'-south':'-north'),x,z,y,normal:k>0?yaw:yaw+Math.PI,primary:k>0})
        const length=toe-landing
        const pt=(u,a,h=0)=>at(u,top(u,k*a)+h,k*a)
        const strip=(l,r,a,f,h)=>{
          const L=Math.min(l,r),R=Math.max(l,r)
          const q=[pt(L,a,h),pt(L,f,h),pt(R,f,h),pt(R,a,h)]
          quad(...(k*(h===.86?-1:1)<0?[q[0],q[3],q[2],q[1]]:q),white)
        }
        for(let n=0;n<rows;n++){
          const a=landing+n*length/rows,f=a+length/rows,edge=reach
          for(let j=1;j<xs.length-2;j++){
            const l=xs[j],r=xs[j+1],t=n%2?'#b3ab9c':'#beb4a4'
            const A=pt(l,a),B=pt(l,f),D=pt(r,f),E=pt(r,a)
            if(k>0){tri(A,B,D,t);tri(A,D,E,t)}
            else{tri(A,D,B,t);tri(A,E,D,t)}
          }
          for(const side of sides){
            const l=side*edge,r=side*radius
            for(const h of [0,.86]){
              const t=h?1:.24
              strip(l,r,a,f,t)
              for(const u of [l,r])quad(pt(u,a,h),pt(u,f,h),pt(u,f,t),pt(u,a,t),white)
              if(h)strip(l,r,a,f,h)
              if(!n||n===rows-1){
                const e=n?f:a
                quad(pt(l,e,h),pt(r,e,h),pt(r,e,t),pt(l,e,t),white)
              }
            }
            if(n%4===0||n===rows-1){
              const d=n===rows-1?f-.24:a+.24
              box(...pt((l+r)/2,d,.55),.32,.62,.32,yaw,white)
              box(...pt((l+r)/2,d,1.115),.29,.23,.29,yaw,white)
            }
          }
        }
        for(let j=0;j<xs.length-1;j++){
          const l=xs[j],r=xs[j+1]
          quad(pt(l,toe),pt(r,toe),pt(r,toe,-.5),pt(l,toe,-.5),ash)
        }
        for(const edge of [-radius,radius]){
          const last=pt(edge,toe)
          quad(pt(edge,landing),last,at(edge,last[1]-.5,k*toe),at(edge,b.base-.45,k*landing),ash)
        }
      }
      const geo=gateLeaf(T)
      const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
      for(const p of leaves){
        p.mesh=new T.Mesh(geo,paint)
        p.mesh.onBeforeRender=update
        parent.add(p.mesh)
        pose(p)
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);root.rotation.y=yaw
      parent.add(root)
      const board=document.createElement('canvas')
      board.width=192;board.height=192
      const ink=board.getContext('2d')
      ink.fillStyle='#133462';ink.fillRect(0,0,192,192)
      ink.fillStyle='#eec773';ink.font='bold 57px serif';ink.textAlign='center'
      for(let j=0;j<3;j++)ink.fillText('中右門'[j],96,52+j*60)
      const paintMap=new T.CanvasTexture(board)
      paintMap.colorSpace=T.SRGBColorSpace
      const plaque=new T.Mesh(new T.PlaneGeometry(1.93,1.82),new T.MeshStandardMaterial({map:paintMap}))
      plaque.position.set(0,7.36,end+.085)
      root.add(plaque)
      plaque.material.addEventListener('dispose',()=>paintMap.dispose())
      const rain=G.sys.rainCovers??=new Map()
      const volumes=[{x:0,z:0,w:half*2,t:end*2,bottom:-.25,top:ceiling}]
      const mount=()=>{if(parent.parent&&root.parent===parent)rain.set(root,volumes)}
      const retire=()=>rain.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      bindVisitSlab(ground,parent,[cx,cz,c,s],[[-half,half,-landing,landing],[-radius,radius,-toe+.12,toe-.12]])
      return true
    }}
}
