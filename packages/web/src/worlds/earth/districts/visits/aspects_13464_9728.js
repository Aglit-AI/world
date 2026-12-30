// map-ref: aspects-kings-park-ground
// 2026-12-28. OSM shop 652424242 in OpenFreeMap 20261220_080001_pt,
// 14/13464/9728. The tile bundles several buildings under one feature.
// https://www.bgpa.wa.gov.au/sites/default/files/2024-10/kings-park-fraser-avenue-precinct-map_0.pdf p1
// https://www.aspectsofkingspark.com.au/pages/about-aspects
// https://www.bollig.com.au/images/Aspects-kings-park/0001.jpg bridge and sliding pair
// 0002.jpg rounded display, 0006.jpg counter and terrazzo, 0007.jpg timber cases.
// Bollig 2005 project. No surveyed internal sheet. East entry chainage, slope,
// internal limits, furniture and lighting inferred. Only the public sales floor.
// https://www.bgpa.wa.gov.au/visiting-disability confirms open-plan ramp access.
// https://www.bollig.com.au/index.php/aspects-kings-park gallery and bookshop.
// Book and glass positions estimated on existing timber cases, no new partition.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'

const id='aspects-kings-park',name='Aspects of Kings Park'
const tie=[[-11.44,3.01],[-6.37,-9.66],[5.28,-9.15],[5.28,-1.05],
  [11.36,-.54],[9.84,21.24],[-9.92,20.74],[-9.41,16.18],[-14.98,15.67],[-14.48,5.54]]
export function apply(data,frame,key,i,j){
  if(i!==13464||j!==9728)return
  const [cx,cz]=frame.position(-31.9601731,115.8431567)
  const near=([x,z],[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1.15
  let owner
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||!tie.every(p=>ring.some(q=>near(q,p))))continue
    if(owner||b.rim.length!==1||b.protected||b.authored||b.model||b.part||b.campusArt||
      b.lift||b.profile||b.residence||b.tiered||b.detailTier===1)return
    owner=b
  }
  if(!owner)return
  const ring=owner.rim[0],next=i=>(i+1)%ring.length
  const front=ring.findIndex((p,i)=>near(p,tie[4])&&near(ring[next(i)],tie[5]))
  if(front<0)return
  const [a,b]=ring[front],[u,v]=ring[next(front)]
  const length=Math.hypot(a-u,b-v),c=(a-u)/length,s=(v-b)/length,angle=Math.atan2(s,c)
  // Local +Z out. The two standard map renderers draw windows at z=-1.
  const dx=a-.46*length*c,dz=b+.46*length*s
  const world=(x,z)=>[dx+x*c+(z+1)*s,dz-x*s+(z+1)*c]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c-1]
  const rim=ring.map(p=>local(...p))
  const door={id:id+'-bridge',glazedEntry:true,x:dx,z:dz,primary:true,normal:angle,width:2.4,length:2.4}
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.bgpa.wa.gov.au/sites/default/files/2024-10/kings-park-fraser-avenue-precinct-map_0.pdf',
    rooms:[],doors:[[0,-1,2.4,0]],furniture:[],windows:[],glazingLines:[],footprints:[],
    features:[{id:id+'-bridge',kind:'exit',name:'Fraser Avenue',x:0,z:-1,
      publicEntry:true,outdoors:true,to:[]}]}
  const paint='#eee7d5',steel='#424a4d',wood='#bf8956',stone='#957a59'
  const pieces=[],panes=[],blocks=[],lamps=[],sides=[-1,1]
  function part(x,z,y,w,h,t,color,solid=false,yaw=0){
    const p={x,z,y,w,h,t,color,yaw}
    if(solid)blocks.push(p)
    if(color)(color==='glass'?panes:pieces).push(p)
    return p
  }
  function span(x,z,X,Z,y,h,t,color,solid=false){
    return part((x+X)/2,(z+Z)/2,y,Math.hypot(X-x,Z-z),h,t,color,solid,Math.atan2(z-Z,X-x))
  }
  // The sales floor is one room. Inset curved corner returns meet the
  // southern wall. The rest of the registered shell stays closed.
  const left=-10,right=8,back=-17
  const curve=[[-10,-4],[-9.77,-2.85],[-9.12,-1.88],[-8.15,-1.23],[-7,-1]]
  const bounds=[...curve,[right,-1],[right,back],[left,back]]
  function inside(poly,x,z){
    let yes=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[u,v]=poly[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
    }
    return yes
  }
  plan.rooms.push({id:'shop',kind:'room',name,x:left,z:back,w:right-left,d:-1-back})
  const glazing=[...curve,[-5.5,-1],[-4,-1]]
  for(let i=1;i<glazing.length;i++){
    const [x,z]=glazing[i-1],[X,Z]=glazing[i]
    span(x,z,X,Z,2.04,3.64,.03,'glass',true)
    span(x,z,X,Z,.11,.22,.18,steel,true)
    span(x,z,X,Z,4.13,.54,.2,paint)
    part(x,z,2.03,.09,3.8,.09,steel)
    plan.glazingLines.push([x,z,X,Z])
  }
  span(left,-4,left,back,2.2,4.4,.2,paint,true)
  span(left,back,right,back,2.2,4.4,.2,paint,true)
  span(right,back,right,-1,2.2,4.4,.2,paint,true)
  span(4,-1,.46*length,-1,2.2,4.4,.2,stone,true)
  // Close the narrow southern return behind the curved glazing.
  span(-.54*length,-1,-.54*length,-4,2.2,4.4,.2,stone,true)
  span(-.54*length,-4,left,-4,2.2,4.4,.2,stone,true)
  for(const k of sides){
    part(k*3.4,-1,2.2,1.2,4.4,.42,stone,true)
    for(let r=0;r<14;r++)for(let j=0;j<2;j++){
      const split=r%2?.7:.46
      const w=j?1.2-split:split
      part(k*(2.8+(j?split:0)+w/2),-.772,.157+r*.314,w-.016,.3,.052,
        ['#b59672','#867160','#ceb796','#a28a65'][(j+3*r)%4])
    }
    part(k*2,-1.09,1.35,1.6,2.7,.03,'glass',true)
    plan.glazingLines.push([k*2-.8,-1.09,k*2+.8,-1.09])
    part(k*1.24,-1.09,1.35,.08,2.7,.09,steel)
    part(k*2.77,-1,2.2,.08,4.4,.2,steel)
    part(k*1.4,-1,3.58,.055,1.64,.09,steel)
  }
  part(0,-1,2.72,5.6,.14,.23,steel,true)
  part(0,-1,3.595,5.6,1.61,.03,'glass')
  part(0,.94,4.49,6.2,.18,4.25,paint,true)
  for(let i=-10;i<=10;i++)part(i*.3,.94,4.61,.055,.065,4.25,steel)
  // Keep the four-column map rectangles independent from vertical stock placement.
  const vessels=[]
  function casework(x,z,w,d,h,stock='glass'){
    plan.furniture.push([x,z,w+.035,d+.035])
    part(x,z,h/2,w,h,d,wood,true)
    part(x,z,h+.025,w+.035,.05,d+.035,'#e2bd88',true)
    const top=h+.05
    if(stock==='books'){
      // Face-out books on a timber ledge, with a second row of flat volumes.
      const colours=['#40675b','#bd7740','#43697b','#963f35','#e3c07b']
      const run=w-.22
      part(x,z-.15,top+.152,run,.304,.052,wood)
      part(x,z-.04,top+.02,run,.04,.19,wood)
      part(x,z-.08,top+.18,run,.36,.21,null,true)
      for(let n=0;n<10;n++){
        const bx=x+(n-4.5)*run/10,height=.265+.025*(n%3)
        part(bx,z-.102,top+.04+height/2,.237,height,.04,colours[n%5])
        part(bx,z-.079,top+.04+height*.77,.18,.021,.008,paint)
        if(n%2)continue
        part(bx,z+.247,top+.044,.22,.088,.296,paint,true)
        part(bx,z+.247,top+.094,.224,.012,.30,colours[(n+2)%5],true)
      }
    }else if(stock==='glass'){
      for(let j=-2;j<=2;j++){
        const r=.115+.022*(j+2),height=.22+.08*((j+2)%3)
        const vx=x+j*w*.18
        vessels.push({x:vx,z,top,r,height,tint:j+2})
        part(vx,z,top+height/2,2*r,height,2*r,null,true)
      }
    }
    part(x,z,h*.46,w-.08,h*.65,d+.012,'#715640')
    part(x,z,h*.46,w-.06,.045,d+.03,wood)
  }
  casework(3.9,-5.8,4,1.18,1.02,'counter')
  plan.features.push({id:id+'-desk',kind:'service',name:'Sales counter',x:3.9,z:-4.3,to:[]},
    {id:id+'-books',kind:'service',name:'Books',x:0,z:-14.8,to:[]},
    {id:id+'-glassware',kind:'service',name:'Glassware',x:-2,z:-10.2,to:[]})
  casework(-6.55,-3.85,4,.88,.79)
  casework(-5,-10.2,4,1.42,.85)
  casework(3.95,-10.2,3.7,1.42,.85)
  for(const x of [-7,-3,1,5])casework(x,-16.35,3.9,.97,1.22,'books')
  for(const x of [-8,-4,0,4])for(const z of [-5,-10,-14]){
    lamps.push([x,4.32,z])
    part(x,z,4.37,.32,.06,.32,steel)
  }
  const leaves=sides.map(k=>({k,x:k*.6,z:-.96,w:1.2,t:.06}))
  let floor,origin,ground,slide=0
  function tickEntry(px,pz){
    const [x,z]=local(px,pz)
    const t=Math.max(0,Math.min(1,(4.25-Math.hypot(x,z+1))/1.9))
    if(t===slide)return
    slide=t
    for(const p of leaves){
      p.x=p.k*(.6+1.32*t)
      p.row[0]=p.x
      if(p.mesh)p.mesh.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=a+origin.x;p.hit.z=b+origin.z
      }
    }
  }
  const obstacles=blocks.filter(p=>p.y-p.h/2<2).map(p=>{
    const a=Math.abs(Math.cos(p.yaw)),b=Math.abs(Math.sin(p.yaw))
    return [p.x,p.y-p.h/2,p.z,p.w*a+p.t*b,p.h,p.t*a+p.w*b]
  })
  // Stock sits inside each mapped worktop. Keep its vertical contacts only.
  for(const p of blocks.filter(p=>p.y-p.h/2<2&&p.color)){
    const a=Math.cos(p.yaw),b=Math.sin(p.yaw)
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points:
      [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
        [p.x+(u*p.w*a+v*p.t*b)/2,p.z+(v*p.t*a-u*p.w*b)/2])})
  }
  const opened=obstacles.concat(leaves.map(p=>[p.k*1.92,0,p.z,p.w,2.65,p.t]))
  for(const p of leaves){
    p.row=[p.x,0,p.z,p.w,2.65,p.t]
    obstacles.push(p.row)
  }
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.mesh?.parent)?opened:obstacles
  const contacts=[...blocks.filter(p=>p.y-p.h/2<2),...leaves]
  const plans=[plan],bridge=7
  // The rolling grass field samples streets.surface -> mask.paving. Reuse
  // the existing footprint, not a new plaza or a blanket parkland exclusion.
  const mask=data.mask
  if(mask){
    const previous=mask.paving
    mask.paving=(px,pz)=>{
      if(previous?.(px,pz))return true
      if(Math.abs(px-dx)>21||Math.abs(pz-dz)>21)return false
      const [x,z]=local(px,pz)
      return z>=-1&&z<=bridge-1&&Math.abs(x)<=1.6||inside(bounds,x,z)
    }
  }
  const ends=[],lift=[],boards=35
  // The published terrain is linear on 10 m triangles. Its maximum inside
  // the slab is at a polygon vertex, a grid vertex or an edge crossing.
  function fitFloor(base){
    const poly=bounds.map(p=>world(...p))
    let high=base
    const sample=(x,z)=>{high=Math.max(high,ground(x,z))}
    for(let i=0;i<poly.length;i++){
      const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length]
      sample(x,z)
      for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
        for(let q=10*Math.ceil(Math.min(a,b)/10);q<Math.max(a,b);q+=10){
          const t=(q-a)/(b-a)
          sample(x+t*(u-x),z+t*(v-z))
        }
      }
    }
    for(let x=10*Math.ceil((dx-21)/10);x<=dx+21;x+=10)
      for(let z=10*Math.ceil((dz-21)/10);z<=dz+21;z+=10)
        if(inside(poly,x,z))sample(x,z)
    return high+.12
  }
  function fitBridge(){
    for(const [i,x] of [-1.6,1.6].entries())ends[i]=ground(...world(x,bridge-1))+.025
    // Keep the existing timber strips, handrails and walking profile together.
    // Lift only where a local crest would pierce the straight ramp.
    for(let n=0;n<=boards;n++){
      const k=n/boards,z=k*bridge-1
      let extra=0
      for(let i=0;i<=8;i++){
        const f=i/8,straight=floor+k*((1-f)*ends[0]+f*ends[1]-floor)
        extra=Math.max(extra,ground(...world(-1.6+3.2*f,z))+.025-straight)
      }
      lift[n]=extra
    }
  }
  function deck(x,z){
    const k=Math.min(1,Math.max(0,(z+1)/bridge))
    const f=Math.min(1,Math.max(0,(x+1.6)/3.2))
    const t=k*boards,i=Math.min(boards-1,Math.floor(t))
    return floor+k*((1-f)*ends[0]+f*ends[1]-floor)+lift[i]+(t-i)*(lift[i+1]-lift[i])
  }
  const art={id,entryId:id+'-bridge',door,approach:8,pitch:-.1,tickEntry,wall(){},
    components:[{id:'aspects-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:id+'-lamp-'+n,lightSource:true,glass:false,light:{kind:'lamp',position,
        floorId:'G',color:'#ffe4ba',control:'always',groupId:id}}))],
    splitContact(i){return i===front},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -16||x>25||z< -32||z>7)return false
      tickEntry(px,pz)
      if(z>=-1&&z<6&&Math.abs(Math.abs(x)-1.58)<.055)return true
      if(z>-.78)return false
      for(const p of contacts){
        const a=Math.cos(p.yaw||0),b=Math.sin(p.yaw||0),u=x-p.x,v=z-p.z
        if(Math.abs(u*a-v*b)<p.w/2&&Math.abs(u*b+v*a)<p.t/2)return true
      }
      if(inside(bounds,x,z))return false
      return inside(rim,x,z)&&!(x< -7&&x>=left&&z>=-4)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(x<left||x>right||z<back||z>6)return
      tickEntry(px,pz)
      if(z>=-1&&Math.abs(x)<=1.6)return deck(x,z)
      if(inside(bounds,x,z))return floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-floor
      if(z>=-1.12||!inside(bounds,x,z)||feet<-.48||feet>3.85)return
      return {name,plans,id:'G',room:name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground;origin=k.offset
      floor=fitFloor(b.base)
      fitBridge()
      for(const p of leaves)p.hit=null
      const pos=G.player?.pos
      if(pos&&origin)tickEntry(pos.x-origin.x,pos.z-origin.z)
      if(!k.store)return
      function solid(x,z,w,d,lo,hi,kind='wall',yaw=0,opts){
        const [a,b]=world(x,z),h=origin.y+floor
        return k.store.add(k.solid(a+origin.x,b+origin.z,w/2,d/2,angle+yaw,h+lo,h+hi,kind,opts))
      }
      for(const p of blocks)solid(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2,'wall',p.yaw)
      for(const p of leaves)p.hit=solid(p.x,p.z,p.w,p.t,0,2.65,'smooth',0,{sweepRadius:2.8,noGrip:true})
      solid(-1,-10.5,18,13,-.24,0,'roof')
      solid(.5,-2.5,15,3,-.24,0,'roof')
      for(let i=1;i<curve.length;i++){
        const [a,b]=curve[i-1],[u,v]=curve[i],z=(b+v)/2
        solid((a+u)/2,(z-4)/2,u-a,z+4,-.24,0,'roof')
      }
      solid(-1,-9,18,16,4.4,4.65,'roof')
      for(const k of sides)for(let i=0;i<7;i++){
        const x=k*1.58,z=i-.5,h=deck(x,z)-floor
        solid(x,z,.085,1,h-.14,h+1)
      }
    },
    drawElevation(b,{i,T,parent,quad,box}){
      if(i!==front)return false
      const base=floor??b.base
      b.doors.push({...door,y:base,thresholdDepth:bridge})
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle;parent.add(root)
      // Root z is plan z + 1. Match the two physical roof slabs.
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,[{x:-1,z:-8,w:18.7,t:16.7,bottom:-.24,top:4.65},
        {x:0,z:1.94,w:6.2,t:4.25,bottom:-.24,top:4.58}])
      const glass=new T.MeshStandardMaterial({color:0xc2dde1,opacity:.19,transparent:true,
        depthWrite:false,roughness:.16,side:T.DoubleSide})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const metal=new T.MeshStandardMaterial({color:0x424a4d})
      function mesh(geo,mat,x,y,z,w,h,d,host=root){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,y,z+1);m.scale.set(w,h,d);host.add(m);return m
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      for(const p of panes)mesh(plane,glass,p.x,p.y,p.z,p.w,p.h,1).rotation.y=p.yaw
      for(const p of leaves){
        const group=p.mesh=new T.Group()
        root.add(group);group.position.x=p.x
        mesh(plane,glass,0,1.325,p.z,1.14,2.53,1,group)
        for(const k of sides){
          mesh(cube,metal,k*.585,1.325,p.z,.03,2.53,.06,group)
          mesh(cube,metal,0,1.325+k*1.295,p.z,1.2,.06,.06,group)
        }
      }
      const pt=(x,z,h)=>{const [u,v]=world(x,z);return [u,base+h,v]}
      const surface=(a,b,c,d,color)=>quad(a,b,c,d,color)
      for(let n=0;n<bounds.length;n++){
        const a=bounds[n],b=bounds[(n+1)%bounds.length]
        surface(pt(...a,0),pt(...b,0),pt(...b,-.56),pt(...a,-.56),stone)
      }
      const contour=bounds.map(([x,z])=>new T.Vector2(x,-z-1))
      const floorGeo=new T.ShapeGeometry(new T.Shape(contour))
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#e7d9bd';ctx.fillRect(0,0,128,128)
      for(let i=0;i<530;i++){
        ctx.fillStyle=i%3?'#d1bc9e':'#faf0de'
        ctx.fillRect(i*71%128,(i*i*13+i*11)%131,1,2)
      }
      const map=new T.CanvasTexture(canvas)
      map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
      const mat=new T.MeshStandardMaterial({map,roughness:.52})
      const slab=new T.Mesh(floorGeo,mat);slab.rotation.x=-Math.PI/2;root.add(slab)
      const [rx,rz]=world(-1,-9)
      box(rx,base+4.525,rz,18.7,.25,16.7,angle,paint)
      const lit=new T.MeshStandardMaterial({color:0xfff4d5,emissive:0xffdda6,emissiveIntensity:1.6})
      const lens=new T.CylinderGeometry(.115,.115,.038,10)
      lamps.forEach(([x,y,z],i)=>{
        const m=mesh(lens,lit,x,y,z,1,1,1)
        m.userData={componentId:id+'-lamp-'+i,lightSource:true}
        if(i===3||i===7){
          const pool=new T.PointLight(0xffe2bd,21,10,2)
          pool.position.set(x,y-.25,z+1);root.add(pool)
        }
      })
      const finishes=[0x729484,0xb37245,0x47767e,0xe8d3ab,0x805141].map(color=>
        new T.MeshStandardMaterial({color,roughness:.18,transparent:true,opacity:.81,depthWrite:false}))
      floorGeo.addEventListener('dispose',()=>{
        weather.delete(root)
        map.dispose();mat.dispose();metal.dispose();glass.dispose();lit.dispose()
        for(const finish of finishes)finish.dispose()
        for(const p of leaves)if(p.mesh?.parent===root)p.mesh=null
      })
      const vessel=new T.CylinderGeometry(.68,1,1,12,1,true)
      const lip=new T.RingGeometry(.56,.68,12)
      const bottom=new T.CircleGeometry(1,12)
      for(const finish of finishes)finish.side=T.DoubleSide
      for(const {x,z,top,r,height,tint} of vessels){
        const finish=finishes[tint]
        mesh(vessel,finish,x,top+height/2,z,r,height,r)
        mesh(lip,finish,x,top+height,z,r,r,1).rotation.x=-Math.PI/2
        mesh(bottom,finish,x,top+.002,z,r,r,1).rotation.x=-Math.PI/2
      }
      if(ends.length===2){
        const at=(x,z,h=0)=>pt(x,z,deck(x,z)-base+h)
        for(let n=0;n<boards;n++){
          const a=n*bridge/boards-1,b=(n+1)*bridge/boards-1
          surface(at(-1.6,a),at(-1.6,b),at(1.6,b),at(1.6,a),n%2?'#775342':'#805d48')
        }
        for(const k of sides){
          const x=k*1.58
          for(let n=0;n<=7;n++){
            const z=n-1
            mesh(cube,metal,x,deck(x,z)-base+.48,z,.07,.96,.07)
            if(n===7)continue
            const y=deck(x,z),t=deck(x,z+1)
            const bar=mesh(cube,metal,x,(y+t)/2-base+.97,z+.5,.095,.08,Math.hypot(1,t-y))
            bar.rotation.x=-Math.atan2(t-y,1)
          }
        }
      }
      return true
    }}
  Object.assign(owner,handmade,{name,anchor:door,campusArt:art,height:4.65,levels:1,
    shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#878785'})
}
