// Seattle Central Library · 1000 Fourth Avenue · OSM 37056442.
// SPL Central Library Audio Tour pp1–3, Early-Building-Entrance-Info p1,
// WebComponent_Tours_Level1.jpg, LMN Civil Engineering March 2003 p65,
// Architecture July 2004 pp46–47. Public partial level, fitted dimensions.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const id='spl-central-fourth',name='Seattle Central Library'
const survey=[[2080,3839],[2109,3849],[2191,3980],[2062,4060],[2020,4038],[1993,4011],[1946,3935],[1949,3920]]
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  // Node 4361877548, 47.6065307,-122.3331133 in parser tile units.
  const X=(i-frame.ox+1982.82459364/4096)*frame.span
  const Z=(j-frame.oz+3994.34770378/4096)*frame.span
  const unit=frame.span/4096,hosts=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==8||Math.hypot(b.x-X,b.z-Z)>65)continue
    const order=survey.map(([a,v])=>b.rim[0].findIndex(([x,z])=>
      Math.hypot((x-X)/unit-a+1982.82459,(z-Z)/unit-v+3994.34770)<.85))
    const step=(order[1]-order[0]+8)%8
    if((step===1||step===7)&&order.every((n,k)=>n===(order[0]+step*k)%8))
      hosts.push({cell,b,order,front:step===1?order[5]:order[6]})
  }
  if(hosts.length!==1)return
  const [{cell,b,order,front}]=hosts
  if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||b.tiered||b.residence||b.hidden)return
  const r=order.map(k=>b.rim[0][k])
  const yaw=Math.atan2(r[6][1]-r[5][1],r[5][0]-r[6][0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(a,v)=>[(a-X)*c-(v-Z)*s,(a-X)*s+(v-Z)*c]
  const rim=r.map(p=>local(...p))
  const art=library(X,Z,yaw,world,local,rim,front)
  Object.assign(b,handmade,{name,kind:'library',campusArt:art,anchor:art.door,
    shape:'flat',pitched:false,unknown:false,height:59.7,levels:11,colour:'#94a8aa',fittings:null})
  const path=[world(-2.5,0),world(2.5,0),world(2.5,6),world(-2.5,6)]
  const xx=path.map(p=>p[0]),zz=path.map(p=>p[1])
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xx),
    x1:Math.max(...xx),z0:Math.min(...zz),z1:Math.max(...zz)})
  const prior=data.mask.paving
  data.mask.paving=(a,v)=>{
    if(Math.abs(a-X)<8&&Math.abs(v-Z)<8){
      const [x,z]=local(a,v)
      if(Math.abs(x)<=2.5&&z>=0&&z<=6)return true
    }
    return prior?.(a,v)||false
  }
}
function library(X,Z,yaw,world,local,rim,front){
  const door={id:id+'-main',primary:true,x:X,z:Z,normal:yaw,length:2.1}
  const rooms=[],features=[],glass=[],fixed=[],footprints=[],objects=[],lamps=[],seats=[]
  const plan={id:'1',floorLabel:'1',building:id,y:0,revision:1,partial:true,estimated:true,
    rooms,features,doors:[[0,0,2.1,0]],glazingLines:[[-5,0,-1.05,0],[1.05,0,7.6,0],[-5,0,-5,-10]],
    obstacles:fixed,furniture:[],footprints,source:'https://www.spl.org/hours-and-locations/central-library/central-library-highlights/central-library-tours'}
  const room=(id,name,x,z,w,d,kind='hall')=>rooms.push({id,name,x,z,w,d,kind})
  room('entry','Fourth Avenue lobby',-5,-10,12.6,10)
  room('holds','Holds pickup',7.6,-10,5.9,8,'room')
  room('languages','World Languages',2.75,-22,10.75,12,'room')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  features.push({id:door.id,kind:'exit',name:'Fourth Avenue',x:0,z:0,outdoors:true,publicEntry:true,to:[]},
    {id:'help',kind:'service',name:'Information',x:10.6,z:-15.4,to:[]})
  const bands=[[-5,7.6,0,2],[-5,13.5,2,10],[2.75,13.5,10,22]]
  const metal='#9aa5a6',ivory='#e2e1d9',coal='#374249',oak='#bd8b57',cement='#9a9387'
  const hit=(x,z,w,d,h=3.9)=>fixed.push([x,0,z,w,h,d])
  function part(x,z,y,w,h,d,color,block=false){
    const p=[x,y,z,w,h,d,color]
    if(color===null)glass.push(p)
    else objects.push(p)
    if(block)hit(x,z,w,d,y+h/2)
  }
  // The recessed frame is open across both sliding panels. Fixed glass
  // sits behind their pockets, with a separate narrow event-door frame.
  for(const k of [-1,1]){
    part(k*1.63,-.15,1.24,1.12,2.48,.04,null,true)
    for(const x of [1.09,2.18])part(k*x,-.15,1.24,.075,2.48,.09,ivory)
    part(k*2.23,.4,1.88,.12,3.76,1.18,ivory,true)
    const a=k<0?-5:2.29,b=k<0?-2.29:7.6
    hit((a+b)/2,0,b-a,.13)
  }
  part(0,.38,3.15,4.58,1.28,1.24,ivory)
  part(0,.01,2.486,4.36,.09,.24,metal)
  for(const x of [-4.64,-3.58])part(x,.06,1.2,.06,2.4,.08,metal)
  part(-4.11,.06,2.4,1.12,.07,.08,metal)
  part(-4.11,.06,1,.89,.05,.08,metal)
  part(-5,-5,1.94,.07,3.88,10,null,true)
  for(let i=0;i<=5;i++)part(-5,-2*i,1.94,.095,3.88,.09,metal)
  // The tour photograph shows a dark lane to the yellow escalators
  // alongside the print floor. No ride or map link to an unbuilt floor.
  hit(-1.125,-10,7.75,.16)
  part(-3.9,-10,1.94,2.2,3.88,.16,coal)
  part(-2.72,-12.3,1.94,.16,3.88,4.6,coal)
  part(0,-12.3,3.99,5.5,.22,4.6,cement)
  for(const x of [-2.4,2.4])part(x,-9.84,1.92,.82,3.84,.22,'#968376')
  part(0,-9.84,3.52,4,.64,.22,'#968376')
  for(let i=0;i<16;i++)for(const x of [-.91,.91]){
    part(x,-10.13-i*.28,.075+i*.16,1.45,.16,.288,metal)
    part(x,-10.005-i*.28,.157+i*.16,1.43,.012,.03,'#f5d733')
  }
  for(const x of [-1.72,0,1.72])for(let i=0;i<16;i++){
    part(x,-10.13-i*.28,.52+i*.16,.21,1.04,.29,'#d8e315')
    part(x,-10.13-i*.28,1.05+i*.16,.18,.06,.3,coal)
  }
  part(0,-12.32,-.09,5.5,.18,4.64,coal)
  part(0,-14.6,1.95,4,3.9,.16,cement)
  part(2.75,-16,1.94,.14,3.88,12,cement,true)
  part(13.5,-12,1.94,.15,3.88,20,cement,true)
  part(8.125,-22,1.94,10.75,3.88,.14,cement,true)
  part(10.55,-2,1.94,5.9,3.88,.1,null,true)
  part(7.6,-1,1.94,.1,3.88,2,null,true)
  for(const [a,b,u,v] of bands){
    part((a+b)/2,-(u+v)/2,4.01,b-a,.26,v-u,cement)
    for(let x=a+1.35;x<b;x+=2.55)for(let d=u+1.35;d<v;d+=2.7)lamps.push([x,3.26,-d])
  }
  for(const d of [3.3,8.4,13.5,18.6]){
    const a=d<10?-5:2.75
    part((13.5+a)/2,-d,3.674,13.5-a,.41,.34,cement)
  }
  // Beam supports alongside (not across) the main route.
  for(const [x,z] of [[7.43,-8.4],[7.43,-13.5],[12.95,-18.6]]){
    part(x,z,1.76,.37,3.52,.37,cement,true)
    part(x,z,3.435,.54,.15,.54,cement)
  }
  // Double-sided freestanding steel shelving, lower plinth and returns.
  const books=['#964632','#c59f42','#34696a','#364563','#cfac8a','#763d44','#768c74','#afbdba']
  function stack(x,z,w,h,rows){
    hit(x,z,w,.64,h)
    part(x,z,h/2,w,h,.08,coal)
    for(const k of [-1,1])part(x+k*(w/2-.025),z,h/2,.05,h,.64,metal)
    for(let j=0;j<=rows;j++){
      const y=.09+j*(h-.12)/rows
      part(x,z,y,w,.046,.63,metal)
      if(j===rows)break
      for(const k of [-1,1])for(let n=0;n<Math.floor((w-.14)/.098);n++){
        const t=n*17+j*5+Math.round(x*13)+k
        if(t%13===0)continue
        const bh=(h-.12)/rows-.067-(t%5)*.015
        part(x-w/2+.123+n*.098,z+k*.173,y+.024+bh/2,.092,bh,.23,books[(t+(n>>2))%8])
      }
    }
  }
  for(const z of [-4.15,-6.53,-8.91])stack(10.33,z,4.34,1.59,4)
  for(const z of [-12,-19.5,-21.5])stack(10.08,z,5.85,1.89,5)
  stack(4.92,-7.3,1.55,1.28,3)
  part(10.66,-15.4,.47,3.75,.94,.82,oak,true)
  part(10.66,-15.4,.96,3.87,.07,.9,ivory)
  for(const x of [9.78,11.59]){
    part(x,-15.47,1.13,.08,.27,.08,coal)
    part(x,-15.45,1.34,.58,.34,.064,coal)
    part(x,-15.488,1.34,.53,.29,.015,'#92bdc4')
    part(x,-15.72,1,.47,.025,.15,metal)
  }
  for(const x of [4.86,6.11]){
    const z=-19.24
    seats.push([x,z])
    part(x,z,.42,.62,.08,.54,oak,true)
    for(const a of [-.23,.23])for(const v of [-.19,.19])part(x+a,z+v,.2,.045,.4,.045,coal)
    part(x,z-.24,.69,.61,.48,.055,oak)
  }
  part(5.5,-17.44,.731,2.54,.065,.81,oak,true)
  for(const x of [4.4,6.6])part(x,-17.44,.35,.07,.7,.7,coal)
  for(const [x,y,z,w,h,d] of fixed)footprints.push({kind:h>2?'partition':'furniture',
    points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  const stop=(k,f)=>k*(.525+1.07*f)
  const leaves=[-1,1].map(k=>({k,row:[stop(k,0),0,0,1.05,2.44,.09]}))
  const obstacles=fixed.concat(leaves.map(q=>q.row))
  let floor,origin,terrain,progress=0,last=0
  function reviewObstacles(){
    if(!leaves.every(q=>q.hit&&q.node))return obstacles
    return fixed.concat(leaves.map(q=>[stop(q.k,1),...q.row.slice(1)]))
  }
  function move(f){
    progress=f
    for(const q of leaves){
      const x=q.row[0]=stop(q.k,f)
      if(q.node)q.node.position.x=x
      if(q.hit){
        const [a,v]=world(x,0)
        q.hit.x=a+origin.x
        q.hit.z=v+origin.z
      }
    }
  }
  function update(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),p=G.player.pos
    if(now-last<4)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const near=Math.abs(p.y-origin.y-floor)<2.8&&Math.abs(x)<3.25&&Math.abs(z)<4.5
    const step=Math.min(.1,(now-last)/1000)*3.7
    last=now
    const next=near?Math.min(1,progress+step):Math.max(0,progress-step)
    if(next===progress)return
    if(Math.abs(z)<.49&&Math.abs(p.y-origin.y-floor)<2.8&&leaves.some(q=>{
      const a=q.row[0],b=stop(q.k,next)
      return x>Math.min(a,b)-.95&&x<Math.max(a,b)+.95
    }))return
    move(next)
  }
  const contains=([a,y,b,w,h,d],x,z)=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2
  return {id,door,entryId:door.id,approach:6,pitch:-.07,wall(){},
    roof(b,cap){
      // Only this freshly triangulated footprint. Keep the height sampler
      // valid for the district roof contact above the transparent light.
      b.faces.length=0
      return {clipped:true,height:()=>cap}
    },
    splitContact(i,wall){
      if(i!==front)return false
      wall(...world(...rim[6]),...world(-5,0))
      wall(...world(7.6,0),...world(...rim[5]))
      return true
    },tickEntry:update,
    components:[{id:'diagrid',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,groupId:id,floorId:'1',color:'#ffe2b0',control:'always'}}))],
    blockedAt(a,v){
      const [x,z]=local(a,v)
      if(z>2||z< -80||x< -40||x>45)return false
      if(x>=-5.2&&x<=13.7&&z>=-22.2){
        update()
        if(obstacles.some(r=>contains(r,x,z)))return true
        if(locate(x,z)||z>=0&&Math.abs(x)<2.18)return false
      }
      let inside=false
      for(let i=0,j=7;i<8;j=i++){
        const [u,t]=rim[i],[U,V]=rim[j]
        if((t>z)!==(V>z)&&x<u+(U-u)*(z-t)/(V-t))inside=!inside
      }
      return inside
    },
    walkAt(a,v){
      if(floor==null)return
      const [x,z]=local(a,v)
      if(z>0&&z<=6&&Math.abs(x)<=2.5)return terrain(a,v)+.082
      if(locate(x,z))return floor
    },
    mapAt(a,v,y){
      if(floor==null||Math.abs(y-.09)>2.45)return
      const [x,z]=local(a,v),r=locate(x,z)
      if(!r||z>=0)return
      return {id:'1',name,building:id,plans:[plan],room:r.name,x,z,planAngle:-yaw,outline:true,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      floor=ground(X,Z)+.09
      terrain=ground
      origin=offset
      if(!store)return
      const contact=([x,y,z,w,h,d],extra)=>{
        const [a,v]=world(x,z),bottom=floor+y+offset.y
        return store.add(solid(a+offset.x,v+offset.z,w/2,d/2,yaw,bottom,bottom+h,'smooth',{noGrip:true,...extra}))
      }
      for(const row of fixed)contact(row)
      contact([0,2.44,.38,4.58,1.34,1.24])
      for(const [a,b,u,v] of bands)contact([(a+b)/2,3.88,-(u+v)/2,b-a,.26,v-u])
      for(const q of leaves){q.node=null;q.hit=null}
      const p=G.player?.pos
      if(p&&Math.abs(p.y-offset.y-floor)<2.8){
        const [x,z]=local(p.x-offset.x,p.z-offset.z)
        if(Math.abs(x)<2.1&&Math.abs(z)<4.5)move(1)
      }
      for(const q of leaves)q.hit=contact(q.row,{sweepRadius:2.15})
    },
    drawElevation(b,{i,T,parent,box}){
      if(i!==front)return true
      const base=floor??b.base+.09
      b.doors.push({...door,y:base})
      const root=new T.Group()
      root.position.set(X,base,Z)
      root.rotation.y=yaw
      parent.add(root)
      const resources=new Set()
      const keep=item=>{resources.add(item);return item}
      const cube=keep(new T.BoxGeometry())
      const metalMat=keep(new T.MeshStandardMaterial({color:0xc5cbca,roughness:.43,metalness:.33}))
      const clear=keep(new T.MeshStandardMaterial({color:0xafd7df,opacity:.22,transparent:true,
        depthWrite:false,roughness:.2,side:T.DoubleSide}))
      const pane=keep(new T.PlaneGeometry())
      const attach=(group,g,m,x,y,z,w,h,d)=>{
        const mesh=new T.Mesh(g,m)
        mesh.position.set(x,y,z)
        mesh.scale.set(w,h,d)
        group.add(mesh)
        return mesh
      }
      const batches=(rows,geometry,mat,tinted=false)=>{
        const batch=keep(new T.InstancedMesh(geometry,mat,rows.length))
        rows.forEach(([x,y,z,w,h,d,color],n)=>{
          batch.setMatrixAt(n,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
          if(tinted)batch.setColorAt(n,new T.Color(color))
        })
        root.add(batch)
        return batch
      }
      batches(objects,cube,keep(new T.MeshStandardMaterial({roughness:.71})),true)
      const windows=batches(glass,cube,clear)
      windows.onBeforeRender=update
      for(const q of leaves){
        const group=q.node=new T.Group()
        root.add(group)
        group.position.x=q.row[0]
        attach(group,pane,clear,0,1.22,0,1,2.39,1)
        for(const k of [-1,1]){
          attach(group,cube,metalMat,k*.498,1.22,0,.054,2.44,.084)
          attach(group,cube,metalMat,0,1.22+k*1.18,0,.97,.08,.084)
        }
        attach(group,cube,metalMat,0,1,.039,.98,.046,.022)
      }
      const glow=keep(new T.MeshBasicMaterial({color:0xffedbe}))
      batches(lamps.map(([x,y,z])=>[x,y,z,.18,.21,.18]),keep(new T.SphereGeometry(.5,10,8)),glow)
      batches(lamps.map(([x,y,z])=>[x,3.6,z,.021,.57,.021]),cube,metalMat)
      for(const i of [1,12,lamps.length-5]){
        const lamp=new T.PointLight(0xffdfad,23,8,2)
        lamp.position.set(...lamps[i])
        root.add(lamp)
      }
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=512
      const ctx=canvas.getContext('2d')
      ctx.font='19px serif'
      for(let i=0;i<16;i++){
        ctx.fillStyle=['#bf915c','#cfa66b','#c59860','#c99e67'][i%4]
        ctx.fillRect(0,i*32,512,32)
        ctx.fillStyle='#966a43'
        ctx.fillRect(0,i*32,512,1)
        ctx.save()
        ctx.translate(512,i*32+23)
        ctx.scale(-1,1)
        ctx.fillText('Aa   Ω   Я   Q   Ж   Σ   B   R   Й   α   C   X   E   W   V   T   K',-i%4*13,0)
        ctx.restore()
      }
      const map=keep(new T.CanvasTexture(canvas))
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.colorSpace=T.SRGBColorSpace
      map.repeat.set(5,9)
      map.anisotropy=4
      const maple=keep(new T.MeshStandardMaterial({map,roughness:.42}))
      const dark=keep(new T.MeshStandardMaterial({color:0x494642,roughness:.3}))
      for(const [a,b,u,v] of bands){
        const start=Math.max(2.75,a)
        if(a<start)attach(root,cube,dark,(a+start)/2,-.09,-(u+v)/2,start-a,.18,v-u)
        attach(root,cube,maple,(start+b)/2,-.09,-(u+v)/2,b-start,.18,v-u)
      }
      const sign=document.createElement('canvas')
      sign.width=256;sign.height=96
      const ink=sign.getContext('2d')
      ink.fillStyle='#22292c'
      ink.font='bold 90px sans-serif'
      ink.fillText('1000',3,81)
      const label=keep(new T.CanvasTexture(sign))
      attach(root,pane,keep(new T.MeshBasicMaterial({map:label,transparent:true})),0,3.24,1.009,1.83,.69,1)
      envelope(T,root,keep,rim,metalMat)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[...bands,[-2.5,2.5,-6,0]].map(([a,b,u,v])=>({
        x:(a+b)/2,z:-(u+v)/2,w:b-a,t:v-u,bottom:-.3,top:4.15})))
      const axes=[X,Z,Math.cos(yaw),Math.sin(yaw)]
      const release=terrain?[bindVisitSlab(terrain,parent,axes,bands.slice(0,2)),
        bindVisitSlab(terrain,parent,axes,bands.slice(2))]:[]
      if(origin)for(const [x,z] of seats){
        const [a,v]=world(x,z),m=new T.Matrix4().makeRotationY(yaw)
        m.scale(new T.Vector3(.62/2.78,.46/.52,1)).setPosition(a,base,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base)>1.3)return false
          const [u,t]=local(p.x-origin.x,p.z-origin.z)
          return Math.abs(u-x)<.98&&t>=z-.09&&t<=z+.93
        }})
      }
      windows.addEventListener('dispose',()=>{
        covers.delete(root)
        for(const off of release)off?.()
        for(const item of resources)if(item!==windows)item.dispose()
      })
      return true
    }}
}

// Horizontal seams between offset platforms. Each trapezoid has one
// continuous clear sheet and two clipped families of steel sections.
function envelope(T,root,keep,rim,metal){
  const sheets=[],ribs=[],V=T.Vector3,axis=new V(0,1,0)
  const line=(a,b,width=.078)=>{
    const delta=b.clone().sub(a),l=delta.length()
    if(l<.002)return
    ribs.push(new T.Matrix4().compose(a.clone().lerp(b,.5),
      new T.Quaternion().setFromUnitVectors(axis,delta.normalize()),new V(width,l,width)))
  }
  const quad=(a,b,c,d)=>{
    for(const v of [a,b,c,a,c,d])sheets.push(v.x,v.y,v.z)
  }
  const bay=(a,b,c,d)=>{
    quad(a,b,c,d)
    line(a,b,.18)
    line(a,d,.16)
    const along=b.clone().sub(a).normalize(),span=a.distanceTo(b)
    const shift=d.clone().sub(a).dot(along),end=shift+c.distanceTo(d)
    const across=d.clone().sub(a).addScaledVector(along,-shift),h=across.length()
    const point=(x,t)=>a.clone().addScaledVector(along,x).addScaledVector(across,t)
    // x = k * 1.22 ± height / sqrt(3). Clip against both sloping seams.
    for(const sign of [-1,1]){
      const rise=sign*h/Math.sqrt(3)
      for(let k=Math.floor(Math.min(0,shift-rise)/1.22);k<=Math.ceil(Math.max(span,end-rise)/1.22);k++){
        const x=k*1.22
        let lo=0,hi=1
        for(const [f,g] of [[x,x+rise-shift],[span-x,end-x-rise]]){
          if(f<0&&g<0){hi=-1;break}
          if(f<0)lo=Math.max(lo,f/(f-g))
          if(g<0)hi=Math.min(hi,f/(f-g))
        }
        if(hi>lo)line(point(x+rise*lo,lo),point(x+rise*hi,hi))
      }
    }
  }
  const rect=(y,a,b,u,v)=>[new V(a,y,-v),new V(b,y,-v),new V(b,y,-u),new V(a,y,-u)]
  const wall=(a,b,lo,hi)=>{
    const A=new V(a[0],lo,a[1]),B=new V(b[0],lo,b[1])
    const C=new V(b[0],hi,b[1]),D=new V(a[0],hi,a[1])
    quad(A,B,C,D)
    const n=Math.ceil(A.distanceTo(B)/1.23)
    for(let k=0;k<=n;k++)line(A.clone().lerp(B,k/n),D.clone().lerp(C,k/n),.103)
    line(A,B,.125)
    if(lo<3.8)line(new V(a[0],3.8,a[1]),new V(b[0],3.8,b[1]),.09)
    line(new V(a[0],5.9,a[1]),new V(b[0],5.9,b[1]),.081)
    line(C,D,.155)
  }
  for(let i=0;i<8;i++){
    if(i===5){
      wall(rim[6],[-2.29,0],-.12,8.52)
      wall([2.29,0],rim[5],-.12,8.52)
      wall([-2.29,0],[2.29,0],3.8,8.52)
    }else wall(rim[i],rim[(i+1)%8],-1.6,8.52)
  }
  const bands=[
    [8.52,-32.6,39.2,-7,74.2],
    [13.2,-32.6,39.2,-7,74.2],
    [21.1,-31,28,6,63],
    [25.6,-31,28,6,63],
    [33.1,-26,35,-1.5,61],
    [47.3,-26,35,-1.5,61],
    [54.2,-22,27,13,65],
    [59.61,-22,27,13,65]]
  const rings=bands.map(args=>rect(...args))
  for(let k=1;k<rings.length;k++)for(let i=0;i<4;i++){
    const j=(i+1)%4
    bay(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i])
  }
  // Base outside the walking slab follows the original ring. The
  // lobby notch shares the finish edges without a second face under it.
  const border=[...rim.slice(0,6),[7.6,0],[7.6,-2],[13.5,-2],[13.5,-22],
    [2.75,-22],[2.75,-14.64],[-2.75,-14.64],[-2.75,-10],[-5,-10],[-5,0],...rim.slice(6)]
  const triangles=T.ShapeUtils.triangulateShape(border.map(([x,z])=>new T.Vector2(x,z)),[])
  const plinth=keep(new T.BufferGeometry())
  const pos=triangles.flat().flatMap(k=>[border[k][0],0,border[k][1]])
  plinth.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  plinth.computeVertexNormals()
  root.add(new T.Mesh(plinth,keep(new T.MeshStandardMaterial({color:0xb19674,side:T.DoubleSide}))))
  const plates=[]
  function slab(y,a,b,u,v){
    plates.push(new T.Matrix4().makeScale(b-a,.32,v-u).setPosition((a+b)/2,y-.16,-(u+v)/2))
  }
  // Open light well cut from each plate. The clerestory and top light
  // remain transparent from underneath as well as from neighboring towers.
  for(const [k,heights] of [[0,[8.52]],[2,[21.1,25.6]],[4,[33.1,36.65,40.2,43.75,47.3]],[6,[54.2,59.61]]]){
    const [,a,b,u,v]=bands[k]
    for(const y of heights){
      slab(y,a,-8,u,v)
      slab(y,8,b,u,v)
      slab(y,-8,8,u,24)
      slab(y,-8,8,42,v)
      if(k===0||k===2||k===4&&y===33.1||k===6&&y===54.2)
        for(let x=a+3;x<b-2;x+=7)line(new V(x,y,-u-1),new V(x+2,y+4.6,-u-1),.29)
    }
  }
  bay(...rect(59.61,-8,8,24,42))
  const last=rings[rings.length-1]
  for(let i=0;i<4;i++)line(last[i],last[(i+1)%4],.22)
  const geometry=keep(new T.BufferGeometry())
  geometry.setAttribute('position',new T.Float32BufferAttribute(sheets,3))
  geometry.computeVertexNormals()
  const skin=keep(new T.MeshStandardMaterial({color:0x76a3b0,roughness:.26,metalness:.17,
    side:T.DoubleSide,transparent:true,opacity:.38,depthWrite:false}))
  root.add(new T.Mesh(geometry,skin))
  const cube=keep(new T.BoxGeometry())
  for(const [items,mat] of [[ribs,metal],[plates,keep(new T.MeshStandardMaterial({color:0x777e7d}))]]){
    const mesh=keep(new T.InstancedMesh(cube,mat,items.length))
    items.forEach((matrix,n)=>mesh.setMatrixAt(n,matrix))
    root.add(mesh)
  }
}
