// map-ref: ccu-teatros-pb · Centro Cultural Universitario, Insurgentes Sur 3000
// UNAM 2018 pp.21–22, Imagen 20 (drawing labelled Planta baja), 6–7–9.
// https://tesiunamdocumentos.dgb.unam.mx/ptd2018/junio/0775455/0775455.pdf#page=22
// https://www.dgcs.unam.mx/boletin/bdboletin/multimedia/WAV250701/503%284%29.jpg
// https://www.gaceta.unam.mx/wp-content/uploads/2021/10/211028-cult3-des-f1-teatro-juan-ruiz-de-alarcon.jpg
// © OpenStreetMap contributors / OpenFreeMap 20261220. Public foyers only.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
const survey=[[4115,3592],[4114,3607],[4111,3611],[4107,3626],[4111,3630],[4127,3631],[4125,3653],[4123,3653],[4121,3679],[4104,3677],[4104,3673],[4082,3671],[4079,3667],[4062,3665],[4063,3651],[4048,3650],[4052,3603],[4064,3604],[4078,3591],[4080,3575],[4102,3577],[4102,3585],[4109,3586],[4108,3592]]
const id='ccu-teatros',name='Teatro Juan Ruiz de Alarcón · Foro Sor Juana Inés de la Cruz'
const stone='#afa497',cream='#c6bbac',ink='#332c2a',gold='#bf9153',H=7.2,up=.75
export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7295)return
  const unit=frame.span/4096,ox=(i+4064/4096-frame.ox)*frame.span,oz=(j+3604/4096-frame.oz)*frame.span
  const matches=[],n=survey.length
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==n)continue
    const ring=b.rim[0]
    for(let start=0;start<n;start++)for(const sign of [1,-1]){
      const at=k=>(start+k*sign+n)%n
      if(survey.every(([u,v],k)=>{
        const [x,z]=ring[at(k)]
        return Math.hypot(x-ox-(u-4064)*unit,z-oz-(v-3604)*unit)<.44*unit
      }))matches.push({b,at,edge:k=>at(sign===1?k:k+1)})
    }
  }
  if(matches.length!==1)return
  const {b,at,edge}=matches[0]
  if(b.protected||b.authored||b.model||b.profile||b.campusArt||b.lift||b.part||b.tiered||b.residence)return
  const ring=b.rim[0],a=Math.atan2(47,4),c=Math.cos(a),s=Math.sin(a)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[(X-ox)*c-(Z-oz)*s,(X-ox)*s+(Z-oz)*c]
  const cuts=new Map()
  for(const [k,l,r] of [[15,-8.6,0],[16,-1,1],[17,0,5.45]]){
    const P=ring[at(k)],Q=ring[at(k+1)]
    const px=local(...P)[0],qx=local(...Q)[0]
    const point=x=>P.map((v,j)=>v+(Q[j]-v)*(x-px)/(qx-px))
    cuts.set(edge(k),[P,k===15?point(l):P,k===17?point(r):Q,Q])
  }
  const rooms=[
    {id:'teatro',name:'Vestíbulo del Teatro',kind:'hall',x:-8.6,z:3.6,w:8.6,d:11.4},
    {id:'foro',name:'Vestíbulo del Foro',kind:'hall',x:1.6,z:5.2,w:4,d:6.4},
    {id:'paso',name:'Escalera entre vestíbulos',kind:'stairs',x:0,z:6,w:1.6,d:4}]
  const entries=[[-2.55,3.6,up,'Teatro Juan Ruiz de Alarcón'],[3.52,5.2,0,'Foro Sor Juana Inés de la Cruz']]
  const doors=entries.map(([u,v,h,label],i)=>{
    const [x,z]=world(u,v)
    return {x,z,id:id+'-'+i,normal:a+Math.PI,length:2.08,primary:!i,glazedEntry:true,thresholdDepth:i?2.2:4}
  })
  const footprints=[],obstacles=[],windows=[]
  const plan={building:id,id:'PB',floorLabel:'Planta baja',partial:true,estimated:true,revision:2,y:0,
    source:'https://tesiunamdocumentos.dgb.unam.mx/ptd2018/junio/0775455/0775455.pdf#page=22',
    rooms,windows,footprints,links:[],furniture:[],doors:[...entries.map(([x,z])=>[x,z,2.08,0]),[0,8,0,4],[1.6,8,0,4]],
    features:entries.map(([x,z,h,label],i)=>({x,z,id:doors[i].id,kind:'exit',name:i?'Salida del Foro · plaza':'Salida del Teatro · rampa y escaleras a la plaza',publicEntry:true,outdoors:true,to:[]}))
      .concat({id:id+'-paso',x:.8,z:8,kind:'stairs',name:'Subida al Teatro · bajada al Foro',to:[]})}
  const plans=[plan],parts=[],hits=[],floors=[]
  const deck=(l,r,t,d,y)=>floors.push({l,r,t,d,y})
  // UNAM accessibility study 279705 p.128 and Visit México plaza view.
  // South return along the outside face. Fit to existing PB datums.
  const foot=-19.1,crest=-8.6,end=-6.4,outer=-8.5,inner=-6.8,left=-21.3
  const length=crest-foot,depth=inner-outer
  const onSlope=(x,z)=>x>=foot&&x<=crest&&z>=outer&&z<=inner
  const height=x=>up*Math.max(0,Math.min(1,(x-foot)/length))
  deck(left,crest,-10,outer,0)
  deck(left,foot,outer,inner,0)
  deck(crest,end,outer,-5.2,up)
  deck(-8.6,-.55,-5.2,3.6,up)
  deck(-8.6,0,3.6,15,up)
  deck(-.55,5.6,-6.8,5.2,0)
  deck(1.6,5.6,5.2,11.6,0)
  deck(-8.6,5.6,-10,-6.8,0)
  for(let i=0;i<4;i++){
    deck(end,-.55,inner+i*.4,inner+(i+1)*.4,.15*(i+1))
    deck(i*.4,(i+1)*.4,6,10,.15*(4-i))
  }
  const find=(x,z)=>floors.find(p=>x>=p.l&&x<=p.r&&z>=p.t&&z<=p.d)
  const approach=(x,z)=>x>=-8.6&&x<=5.6&&z>=-14&&z< -10
  const prior=data.mask.paving
  data.mask.paving=(X,Z)=>!!find(...local(X,Z))||onSlope(...local(X,Z))||approach(...local(X,Z))||!!prior?.(X,Z)
  function add(x,z,w,d,lo,hi,color,hit=false){
    const p={x,z,w,d,lo,hi,color}
    parts.push(p)
    if(!hit)return
    hits.push(p)
    if(lo>=2.8||z+d/2<3.6)return
    footprints.push({kind:hi>2?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2])})
    obstacles.push([x,lo,z,w,hi-lo,d])
  }
  const wall=(x,z,w,d)=>add(x,z,w,d,0,H,stone,true)
  wall(-8.51,4.1,.18,21.8)
  wall(-4.21,14.91,8.42,.18)
  wall(5.51,8.4,.18,6.4)
  wall(3.51,11.51,3.82,.18)
  wall(.8,5.6,1.6,.8)
  wall(.8,10.8,1.6,1.6)
  wall(-.09,13.21,.18,3.22)
  wall(.8,4.4,1.6,1.6)
  // Deep rim pier between the plaza and the open side of the portico.
  wall(-.02,-6.24,1.06,1.12)
  add(-.55,-1.10,.15,10.2,0,1.03,cream,true)
  for(const [i,[x,z,h]] of entries.entries()){
    const l=i?1.6:-8.42,r=i?5.42:0
    for(const [left,right] of [[l,x-1.04],[x+1.04,r]]){
      const mid=(left+right)/2,w=right-left
      add(mid,z,w,.05,h,H,'glass',true)
      windows.push([mid,z,w,0])
      for(const k of [-1,1])add(mid+k*(w-.09)/2,z,.09,.13,h,H,ink)
      for(const y of [h+.06,h+2.56,5.45])add(mid,z,w,.13,y-.05,y+.05,ink)
    }
    add(x,z,2.08,.05,h+2.5,H,'glass',true)
    add(x,z,2.08,.16,h+2.5,h+2.65,ink)
    add(x,z,2.08,.15,h+2.76,h+3.13,ink)
  }
  // Guard the terrace edge and stair return without crossing either route.
  const rails=[[foot,end,outer+.045],[foot,crest,inner-.045]]
  for(const [l,r,z] of rails){
    const count=Math.ceil((r-l)/1.35)
    for(let i=0;i<=count;i++){
      const x=l+.035+(r-l-.07)*i/count,h=height(x)
      add(x,z,.05,.05,h-.025,h+.92,ink)
    }
  }
  for(const z of [outer+.045,-7.1,-5.25])add(end-.045,z,.05,.05,up,up+.92,ink)
  for(const h of [.12,.6,.92])add(end-.045,(outer-5.2)/2,.05,-5.2-outer,up+h-.025,up+h+.025,ink)
  hits.push({x:end-.045,z:(outer-5.2)/2,w:.09,d:-5.2-outer,lo:0,hi:up+.95})
  const seats=[[-6.2,13.85,up],[3.48,10.82,0]]
  for(const [x,z,h] of seats){
    add(x,z,2,.56,h,h+.41,ink,true)
    add(x,z,2,.56,h+.41,h+.49,'#8a5039',true)
  }
  let ground,base,origin,toe,last=0
  const leaves=[]
  for(const [u,v,h] of entries)for(const k of [-1,1]){
    const outline={kind:'partition',points:[]}
    footprints.push(outline)
    leaves.push({u,v,h,k,outline,n:obstacles.length,t:0})
    obstacles.push(null)
  }
  function pose(l,t){
    const q=l.k*t*Math.PI/2
    return {angle:q,x:l.u+l.k*1.04*(1-Math.cos(q)/2),z:l.v+l.k*.52*Math.sin(q)}
  }
  function distance(p,x,z){
    const dx=x-p.x,dz=z-p.z,C=Math.cos(p.angle),S=Math.sin(p.angle)
    return Math.hypot(Math.max(0,Math.abs(C*dx-S*dz)-.52),Math.max(0,Math.abs(S*dx+C*dz)-.09))
  }
  function bounds(p,h){
    const C=Math.abs(Math.cos(p.angle)),S=Math.abs(Math.sin(p.angle))
    return [p.x,h,p.z,1.04*C+.18*S,2.5,1.04*S+.18*C]
  }
  function sync(l){
    Object.assign(l,pose(l,l.t))
    const C=Math.cos(l.angle),S=Math.sin(l.angle)
    if(l.mesh){l.mesh.position.set(l.x,l.h,l.z);l.mesh.rotation.y=l.angle}
    if(l.hit){
      const [X,Z]=world(l.x,l.z)
      Object.assign(l.hit,{x:X+origin.x,z:Z+origin.z,c:Math.cos(a+l.angle),s:Math.sin(a+l.angle)})
    }
    l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[l.x+i*.52*C+j*.09*S,l.z-i*.52*S+j*.09*C])
    obstacles[l.n]=bounds(l,l.h)
  }
  leaves.forEach(sync)
  function tickEntry(X,Z){
    const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000)*3
    last=now
    let changed=false
    for(const l of leaves){
      const near=Math.abs(x-l.u)<2.15&&Math.abs(z-l.v)<3.25
      const goal=Math.max(0,Math.min(1,l.t+(near?dt:-dt)))
      if(goal===l.t)continue
      // One microstep sweeps the free corner less than 0.018 m.
      while(l.t!==goal){
        const t=near?Math.min(goal,l.t+.01):Math.max(goal,l.t-.01)
        const p=pose(l,t),d=distance(p,x,z)
        if(d<.39&&d<=distance(pose(l,l.t),x,z))break
        l.t=t;changed=true
      }
      sync(l)
    }
    if(changed)plans[0]={...plan}
  }
  const ramp=z=>toe+(base-toe)*(z+14)/4
  const lamps=[[-4,-3],[-2,1],[3,4.28],[-5,7],[-3,12],[3.5,8]]
  function interior(b,{ground:g,store,offset,solid}){
    ground=g;origin=offset
    toe=g(...world(-2,-14))+.04
    base=toe+.12
    for(const l of leaves)l.hit=null
    if(!store)return
    function put(x,z,w,d,lo,hi,type='wall',angle=0,extra={}){
      const [X,Z]=world(x,z)
      return store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,a+angle,offset.y+base+lo,offset.y+base+hi,type,{noGrip:true,...extra}))
    }
    for(const p of hits)put(p.x,p.z,p.w,p.d,p.lo,p.hi)
    // Local +Z at yaw + pi/2 points up the ramp along site +X.
    put((foot+crest)/2,(outer+inner)/2,depth,length,-2,0,'smooth',Math.PI/2,{tilt:up,thick:2})
    for(const [l,r,z] of rails){
      put((l+crest)/2,z,.09,length,0,.95,'wall',Math.PI/2,{tilt:up,thick:2})
      if(r>crest)put((crest+r)/2,z,r-crest,.09,0,up+.95)
    }
    for(const {l,r,t,d,y} of floors)put((l+r)/2,(t+d)/2,r-l,d-t,-2,y,'smooth')
    put(-1.5,-12,14.2,4,-2.12,-.12,'smooth',0,{tilt:.12,thick:2})
    for(const [x,z,w,d] of [...ceilings,[3.57,4.58,2.94,1.24]])put(x,z,w,d,H,H+.24)
    for(const l of leaves){
      l.hit=put(l.x,l.z,1.04,.18,l.h,l.h+2.5,'smooth',l.angle,{sweepRadius:2})
      sync(l)
    }
  }
  const ceilings=[[-4.3,4.1,8.6,21.8],[2.8,8.4,5.6,6.4],[1.05,2.6,2.1,5.2]]
  function drawElevation(b,{i,parent,T,box,quad,top,signs}){
    if(!cuts.has(i)||base==null)return false
    const [P,M,N,Q]=cuts.get(i)
    const face=([x,z],[u,v],y)=>{
      if(Math.hypot(x-u,z-v)<.001)return
      quad([x,top,z],[u,top,v],[u,y,v],[x,y,z],stone)
      quad([x,y,z],[u,y,v],[u,top,v],[x,top,z],stone)
    }
    face(P,M,base-4);face(M,N,base+H);face(N,Q,base-4)
    if(i!==edge(15))return true
    doors.forEach((d,k)=>b.doors.push({...d,y:base+entries[k][2]}))
    const root=new T.Group()
    root.position.set(ox,base,oz);root.rotation.y=a;parent.add(root)
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,[...ceilings,[3.57,4.58,2.94,1.24]].map(([x,z,w,t])=>({x,z,w,t,bottom:-2,top:H+.24})))
    const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[-8.6,0,-15,10],[0,5.6,-11.6,10]])
    const freeRamp=bindVisitSlab(ground,parent,[ox,oz,c,s],[[left,crest,-inner,10]])
    const block=(x,y,z,w,h,d,color)=>{
      const [X,Z]=world(x,z)
      box(X,base+y,Z,w,h,d,a,color)
    }
    const geo=new T.BoxGeometry()
    const pane=new T.MeshStandardMaterial({color:0x728687,opacity:.34,roughness:.14,transparent:true,depthWrite:false})
    const frameMat=new T.MeshStandardMaterial({color:ink,metalness:.42})
    const pull=new T.MeshStandardMaterial({color:gold,metalness:.55})
    const bulb=new T.MeshLambertMaterial({color:0xffefcd,emissive:0xffbc69})
    function part(g,x,y,z,w,h,d,m){
      const o=new T.Mesh(geo,m)
      o.scale.set(w,h,d);o.position.set(x,y,z)
      o.userData.glass=m===pane;o.userData.lightSource=m===bulb;g.add(o)
    }
    for(const p of parts){
      const y=(p.lo+p.hi)/2,h=p.hi-p.lo
      if(p.color==='glass')part(root,p.x,y,p.z,p.w,h,p.d,pane)
      else block(p.x,y,p.z,p.w,h,p.d,p.color)
    }
    for(const {l,r,t,d,y} of floors){
      block((l+r)/2,(y-2.035)/2,(t+d)/2,r-l,y+1.965,d-t,'#827a72')
      const nx=Math.ceil((r-l)/1.1),nz=Math.ceil((d-t)/1.1),w=(r-l)/nx,h=(d-t)/nz
      for(let m=0;m<nx;m++)for(let n=0;n<nz;n++)
        block(l+(m+.5)*w,y-.0175,t+(n+.5)*h,w-.004,.035,h-.004,['#a59c91','#afa79e','#a39b92'][(m*7+n*5+m*n)%3])
    }
    // Same axes as the sloped contact. Keep all paving below the rails.
    const at=(x,z,h=0)=>{const [X,Z]=world(x,z);return [X,base+height(x)+h,Z]}
    for(let i=0;i<14;i++){
      const x=foot+length*i/14,u=foot+length*(i+1)/14
      quad(at(x,outer),at(x,inner),at(u,inner),at(u,outer),i%2?'#aca499':'#a79f94')
    }
    quad(at(foot,outer),at(crest,outer),at(crest,outer,-2),at(foot,outer,-2),stone)
    quad(at(crest,inner),at(foot,inner),at(foot,inner,-2),at(crest,inner,-2),stone)
    for(const [l,r,z] of rails)for(const h of [.12,.6,.92]){
      const beam=new T.Mesh(geo,frameMat)
      beam.scale.set(Math.hypot(length,up),.05,.05)
      beam.rotation.z=Math.atan2(up,length)
      beam.position.set((foot+crest)/2,up/2+h,z)
      beam.userData.glass=false;beam.userData.lightSource=false;root.add(beam)
      if(r>crest)block((crest+r)/2,up+h,z,r-crest,.05,.05,ink)
    }
    const pt=(x,z)=>{const [X,Z]=world(x,z);return [X,ramp(z),Z]}
    for(let n=0;n<14;n++){
      const x=-8.6+n*14.2/14,u=x+14.2/14
      quad(pt(x,-14),pt(x,-10),pt(u,-10),pt(u,-14),n%2?'#938982':'#988e87')
    }
    // Side closures below the sloping plaza apron.
    for(const x of [-8.6,5.6]){
      const p=pt(x,-14),q=pt(x,-10),down=([X,Y,Z])=>[X,Y-2,Z]
      if(x<0)quad(p,q,down(q),down(p),'#837d73')
      else quad(q,p,down(p),down(q),'#837d73')
    }
    for(const [x,z,w,d] of ceilings)block(x,H+.12,z,w,.24,d,'#71675e')
    // Shade the splayed corner between the lettering wall and the Foro.
    const cap=(x,z)=>{const [X,Z]=world(x,z);return [X,base+H,Z]}
    quad(cap(2.1,1.92),cap(5.45,4.98),cap(5.45,5.2),cap(2.1,5.2),'#71675e')
    for(let n=0;n<11;n++)block(-.02+n*.09-.45,3.6,-6.81,.037,H,.035,'#93877b')
    for(const [x,z,h,label] of entries){
      const [X,Z]=world(x,z-.09)
      signs.push({name:label,theme:{tint:ink},engraved:true,letterHeight:.115,projection:.01,plaque:base+h+2.94,front:{nx:-s,nz:-c,a:X,c:Z,l:2.04}})
    }
    for(const l of leaves){
      l.mesh=new T.Group();root.add(l.mesh);sync(l)
      for(const k of [-1,1])part(l.mesh,k*.487,1.25,0,.066,2.5,.075,frameMat)
      for(const y of [.055,2.445])part(l.mesh,0,y,0,.908,.11,.075,frameMat)
      part(l.mesh,0,1.25,0,.908,2.28,.026,pane)
      part(l.mesh,-l.k*.39,1.13,0,.033,.49,.18,pull)
    }
    for(const [x,z,y] of seats){
      const [X,Z]=world(x,z)
      addBench(parent,new T.Matrix4().makeRotationY(a+Math.PI).scale(new T.Vector3(2/2.78,.49/.52,1)).setPosition(X,base+y,Z),origin)
    }
    for(const [x,z] of lamps){
      block(x,H-.055,z,.48,.11,.48,ink)
      part(root,x,H-.13,z,.32,.04,.32,bulb)
      const light=new T.PointLight(0xffd6a3,42,10,2)
      light.userData.lightSource=true;light.userData.glass=false;light.position.set(x,H-.24,z);root.add(light)
    }
    geo.addEventListener('dispose',function dispose(){
      geo.removeEventListener('dispose',dispose);covers.delete(root);release?.();freeRamp?.()
      for(const m of [pane,frameMat,pull,bulb])m.dispose()
      for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
    })
    return true
  }
  const art={id,entryId:doors[0].id,door:doors[0],approach:17.2,pitch:-.07,tickEntry,interior,drawElevation,
    streetEdges:new Set(cuts.keys()),wall(){},roof(){return null},
    components:[...doors.map(d=>({id:d.id,glass:true,lightSource:false})),
      ...lamps.map(([x,z],i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,H-.24,z],floorId:'PB',color:'#ffd6a3',groupId:id,control:'always'}}))],
    splitContact(i,wall){
      if(!cuts.has(i))return false
      const [p,m,n,q]=cuts.get(i)
      if(p!==m)wall(...p,...m)
      if(n!==q)wall(...n,...q)
      return true
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(rails.some(([l,r,v])=>Math.hypot(Math.max(l-x,0,x-r),Math.max(0,Math.abs(z-v)-.045))<.32))return true
      if(hits.some(p=>p.lo<2.5&&Math.abs(x-p.x)<p.w/2+.32&&Math.abs(z-p.z)<p.d/2+.32))return true
      return leaves.some(l=>distance(l,x,z)<.32)
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z),p=find(x,z)
      if(onSlope(x,z))return base+height(x)
      if(p)return base+p.y
      if(approach(x,z))return ramp(z)
    },
    mapAt(X,Z,h){
      if(base==null)return
      const [x,z]=local(X,Z),p=find(x,z)
      const room=rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      if(!p||!room||Math.abs(h+ground(doors[0].x,doors[0].z)-base-p.y)>1.25)return
      return {id:'PB',name,room:room.name,x,z,plans,planAngle:-a,obstacles,outline:true,
        reviewObstacles:()=>obstacles.slice(0,-4).concat(leaves.map(l=>bounds(pose(l,1),l.h)))}
    }}
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',pitched:false,colour:stone})
}
