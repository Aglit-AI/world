// Monastero di San Girolamo. Via Folgore 30. OSM w182514363.
// Monastery virtual tour exteriors 6 and 8, Accoglienza 1–4.
// Three facade registers. Room divisions, service route and stair location inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.23,c=-Math.sqrt(1-s*s),rise=4.15
const site={id:'w182514363',name:'Monastero di San Girolamo',origin:[43.4678131,11.04293975,c,s],
 shift:[180,-282.64],height:12.7,anchors:[[161.15,-278.18],[208.82,-289.45],[210.56,-282.95],[201.02,-280.35],[201.46,-277.31],[199.29,-277.31],[199.29,-272.11],[187.15,-271.25],[187.59,-263.01],[194.09,-263.01],[194.09,-261.71],[190.62,-261.71],[190.62,-255.64],[187.15,-255.21],[187.15,-243.07],[183.25,-242.64],[183.25,-253.04],[168.52,-252.61],[168.08,-255.21],[178.92,-256.08],[178.92,-275.15],[162.88,-271.68]],
 source:'https://www.monasterosangirolamo.it/index.php?p=accoglienza'}
const rects=[[-5,-7,10,7],[-16,-7,11,7],[-20,-7,4,7],[-29.6,-7,9.6,7],[5,-6.8,7,6.8],[12,-6.8,7.3,6.8],[-16,-12.9,10,5.9],[-6,-12.9,8.8,5.9],[-3,-20.9,6,8],[0,-25.6,6,4.7],[-5,-28.4,5,7.5],[-9,-23.5,4,2.4],[0,-29,7,3.4],[7,-27.1,10.8,2.3],[2,-35,3,6],[2.7,-39.7,3.2,4.7]]
const names=[["Accoglienza","Portineria","Dispensa","Cucina","Refettorio","Sala dei pellegrini","Scala","Atrio","Loggia del giardino","Sala di lettura","Lavanderia","Ripostiglio","Corridoio","Galleria","Anticamera","Oratorio"],["Foresteria","Corridoio delle ospiti","Guardaroba","Camera di famiglia","Camera doppia","Camera singola","Scala","Pianerottolo","Galleria del chiostro","Biblioteca","Servizi","Biancheria","Disimpegno","Passaggio","Studio","Cappella"],["Celle","Dormitorio","Guardaroba","Camera della badessa","Studio","Archivio","Scala","Pianerottolo","Loggia superiore","Sala di riunione","Servizi","Deposito","Passaggio","Ballatoio","Vestibolo","Sala del silenzio"]]
const outline=site.anchors.map(([x,z])=>[c*(x-180)+s*(z+282.64),c*(z+282.64)-s*(x-180)])
const walls=[[-16,-2.37,.23,4.74],[-20,-2.37,.23,4.74],[5,-2.19,.22,4.38],[12,-2.19,.22,4.38],
 [-5,-2.22,.23,4.44],[0,-22.1,.18,2.4],[0,-27.74,.18,1.32],
 [-14,-7,4,.2],[-8,-7,4,.2],[1.66,-20.88,2.68,.21]]
const fixtures=[[-2.22,-3.3,3.62,.87],[3.51,-2,1.27,2.6],[-13.7,-2,2,2.4],
 [-24.8,-2,6,1.36],[8.46,-2.5,5.23,1.46],[15,-2,2.14,2.71],
 [-1.95,-16.9,.9,4.2],[-3.81,-26.54,1.08,2.1],[4.41,-23.12,1.5,2.37],[4.43,-38.96,1.45,.63]]
const gates=[1,-9.5]
function layout({room,entry,block}){
  for(const x of gates)entry(x,0,x===1?2.36:1.88)
  rects.forEach(([x,z,w,d],i)=>room(names[0][i],x+w/2,z+d/2,w,d))
  for(const w of walls)block(...w)
  for(const w of fixtures)block(...w,.97)
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(x-u,z-v)/.54)
    for(let j=0;j<n;j++){
      const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
      if(i||gates.every(g=>Math.abs(a-g)>(g===1?1.43:1.19)))block(a,b,.58,.57)
    }
  })
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.[0]?.length===22)houses.add(h)
  let apron
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,apron))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    attach(h.campusArt,frame,f=>{apron=f})
  }
}
function attach(art,frame,setApron){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(const k of [1,2])plans.push({...pt,id:String(k),floorLabel:String(k),y:k*rise,doors:[],features:[],
    rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:names[k][n]}))})
  plans.forEach((p,i)=>p.features.push({id:site.id+'-stair-'+i,name:'Scala',kind:'stairs',x:i===1?-14:-6,z:-10,
    to:plans.filter((q,k)=>Math.abs(k-i)===1).map(q=>q.id)}))
  const interior=art.interior,blocked=art.blockedAt
  let floor,offY,grade
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  function deck(x,z,y){
    const n=rects.findIndex(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
    if(n<0)return
    let h=Math.round(y/rise)*rise
    if(n===6&&x>=-14&&x<=-6){
      if(z>=-10.1&&z< -7.65&&y<rise*1.55)h=(-6-x)*rise/8
      if(z< -10.1&&z>=-12.55&&y>rise*.48)h=rise+(x+14)*rise/8
    }
    if(h>=0&&h<=2*rise&&Math.abs(y-h)<1.17)return [n,h]
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const [x,z]=local(u,v)
    if(z>0&&z<=2.4&&gates.some(g=>Math.abs(x-g)<=1.8))return floor+grade(x,z)
    const d=deck(x,z,feet())
    if(d)return floor+d[1]
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return blocked(u,v)||feet()>3.5&&z>-.29&&gates.some(g=>Math.abs(x-g)<1.5)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),d=deck(x,z,y-.05)
    if(!d)return
    const k=Math.round(d[1]/rise)
    return {id:plans[k].id,name:site.name,room:names[k][d[0]],x,z,plans,planAngle:Math.atan2(s,c),outline:true,
      obstacles:plans[k].footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:1,b-t]
      })}
  }
  art.interior=(h,kit)=>{
    const terrain=(x,z)=>kit.ground(X+c*x-s*z,Z+s*x+c*z)
    floor=Math.max(...gates.map(x=>terrain(x,0)))+.16
    grade=(x,z)=>(terrain(x,2.4)+.04-floor)*z/2.4
    setApron(grade)
    interior(h,{...kit,ground:()=>floor-.05})
    const {store,solid,offset}=kit
    offY=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        offY+floor+y-depth,offY+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const gate of gates)for(let j=0;j<12;j++)for(let k=0;k<6;k++){
      const x=gate-1.5+k*.6,z=.1+j*.2
      hit(x,z,.6,.2,grade(x,z)+.075,.32,'smooth',{stair:true,
        sampleTop:(u,v)=>offY+floor+grade(...local(u-offset.x,v-offset.z))})
    }
    for(const k of [1,2]){
      for(const f of fixtures)hit(...f,k*rise+.97,.97,'smooth')
      rects.forEach(([x,z,w,d],n)=>{if(n!==6)hit(x+w/2,z+d/2,w,d,k*rise,.19)})
      hit(-15,-9.95,2,5.9,k*rise,.19)
      if(k===2)hit(-10,-8.55,8,3.1,k*rise,.19)
      for(const g of gates)hit(g,-.1,2.6,.27,k*rise+1,1,'smooth')
    }
    for(let k=0;k<2;k++)for(let j=0;j<24;j++){
      const x=-14+(j+.5)/3,z=k?-11.32:-8.88
      const level=a=>rise*(k+(k?a+14:-6-a)/8)
      hit(x,z,1/3,2.44,level(x)+rise/48,.29,'smooth',{stair:true,
        sampleTop:(u,v)=>offY+floor+level(local(u-offset.x,v-offset.z)[0])})
    }
  }
}
function draw(T,root,grade){
  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0xabcce3,opacity:.2,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const limestone=[0xc1b297,0xab987d,0xb6a68e,0xcabea5,0xad9f8c]
  function pane(x,y,z,w,h){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.036),glass)
    m.name='monastero-'+x+'-'+y;m.userData.glass=true;m.position.set(x,y,z);root.add(m)
    for(const t of [-1,1]){
      box(x+t*w/2,y,z,.11,h,.32,wood)
      box(x,y+t*h/2,z,w+.25,.12,.61,stone)
    }
    for(let i=-1;i<=1;i++)box(x+i*w*.26,y,z+.14,.042,h,.04,0x362b24)
    box(x,y,z+.14,w,.051,.04,0x362b24)
  }
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],yaw=-Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)
    if(i&&i!==20)box((x+u)/2,5,(z+v)/2,l+.1,15,.39,stone,0,yaw)
    box((x+u)/2,12.44,(z+v)/2,l+.38,.33,.94,pick(tile),0,yaw)
    for(let j=0;j<l;j+=.64)box(x+j*(u-x)/l,12.19,z+j*(v-z)/l,.17,.2,.9,wood,0,yaw)
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0xa76247,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=12.5;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.91,z,w,13,d,0xe4d3ae)
  for(const gate of gates){
    for(let j=0;j<12;j++)for(let k=0;k<6;k++){
      const x=gate-1.5+k*.6,z=.1+j*.2
      box(x,(grade?.(x,z)||0)-.145,z,.6,.29,.2,pick(limestone))
    }
    for(const d of [-1,1]){
      box(gate+d*(gate===1?1.24:.97),1.65,0,.19,3.3,.56,stone)
      box(gate+d*(gate===1?1.13:.88),1.55,-.81,.14,3.1,1.17,wood)
      for(let k=0;k<3;k++)box(gate+d*(gate===1?1.04:.79),.59+k*.96,-.81,.07,.79,.98,0x8e603f)
    }
  }
  arch(1,2.58,.23,1.15,.18)
  for(let j=-8;j<=8;j++){
    const h=Math.sqrt(1.33-(.14*j)**2)
    box(1+.14*j,2.58+h+(1.29-h)/2,0,.141,1.29-h,.43,stone)
  }
  for(let k=0;k<3;k++){
    const y=k*rise
    for(const [i,[l,z,w,d]] of rects.entries()){
      if(i===6&&k){
        box(-15,y-.107,-9.95,2,.2,5.9,stone)
        if(k===2)box(-10,y-.107,-8.55,8,.2,3.1,stone)
        continue
      }
      box(l+w/2,y-.11,z+d/2,w,.2,d,pick(tile))
      const nx=Math.ceil(w/.93),nz=Math.ceil(d/.64)
      for(let j=0;j<nx;j++)for(let t=0;t<nz;t++)
        box(l+(j+.5)*w/nx,y-.025,z+(t+.5)*d/nz,w/nx-.018,.05,d/nz-.018,pick(tile))
      if(i<6)for(let j=0;j<w;j+=.96)box(l+j,y+3.87,z+d/2,.18,.23,d,wood)
    }
    for(let i=0;i<14;i++){
      const x=1+3.5*(i-8),gate=!k&&gates.includes(x),w=gate?(x===1?2.36:1.88):k?1.22:.85,h=gate?(x===1?3.84:3.25):k?1.96:1.12
      const t=gate?0:2.17-h/2
      for(const d of [-1,1])for(let j=0;j<11;j++)
        box(x+d*(w+3.5)/4-(i===13&&d===1 ? .44 : 0),y+j*.38+.19,-.14,(3.5-w)/2+.006-(i===13&&d===1 ? .88 : 0),.38,.41+.05*rnd(),pick(limestone))
      box(x,y+t+h+(rise-t-h)/2,-.14,w,rise-t-h,.43,pick(limestone))
      if(!gate){
        box(x,y+t/2,-.14,w,t,.43,pick(limestone))
        pane(x,y+2.17,-.14,w,h)
      }
    }
    if(k)box(-5,y,.12,48.9,.1,.19,stone)
    for(let j=0;j<4;j++){
      const x=4.82+j*4.1
      if(!k)arch(x,1.96,-6.86,1.88,.19)
      for(const d of [-1,1])box(x+d*(k?1.32:1.93),y+2.06,-6.86,k?1.46:.26,rise,.42,stone)
      const h=k?1.85:3.42
      for(const d of [-1,1])box(x,y+2.07+d*(h+rise)/4,-6.86,k?1.22:3.62,(rise-h)/2,.41,stone)
      pane(x,y+2.07,-6.86,k?1.22:3.66,h)
    }
    for(const [i,[x,z,w,d]] of fixtures.entries()){
      if(k&&i<6){
        box(x,y+.32,z,w,.55,d,wood)
        box(x,y+.65,z,w,.21,d,0xbf8784)
        for(let j=0;j<9;j++)box(x+w*((j+.5)/9-.5),y+.76,z,.041,.014,d,0xd6ac9e)
        box(x,y+.83,z-d*.36,w*.81,.18,d*.21,0xe9dabe)
      }else{
        box(x,y+.46,z,w*.91,.91,d*.92,i===9?0x546641:wood)
        box(x,y+.95,z,w,.11,d,i===9?0xe2d9b8:0x92623a)
      }
    }
    if(k<2)for(let i=0;i<24;i++)box(-14+(i+.5)/3,y+rise*(k?i+1:24-i)/24-.09,k?-11.32:-8.88,.334,.18,2.44,stone)
  }
  box(-29.18,5.85,-.12,.89,13.28,.52,stone)
  box(-5.12,-1.32,0,49,2.64,.48,stone)
  arch(.76,1.82,-5.37,2.04,.22)
  for(const d of [-1,1]){
    box(.76+d*2.14,.91,-5.37,.24,1.82,.42,cream)
    for(let i=0;i<6;i++){
      box(6.29+i*.84,.48,-2.5+d*1.1,.56,.12,.54,wood)
      box(6.29+i*.84,.68,-2.5+d*1.36,.56,1.3,.1,wood)
    }
  }
  for(let j=0;j<12;j++)box(-3.51+j*.22,1.13,-3.3,.18,.33,.25,pick([wood,0x445964,0x896345]))
  for(const [x,z] of [[10,-12],[13,-14],[11,-18]]){
    box(x,2.12,z,.33,4.25,.33,wood)
    for(let j=0;j<109;j++){
      const t=rnd(),a=j*2.4,r=(1-t*t)*.85
      box(x+r*Math.cos(a),1.49+t*7.8,z+r*Math.sin(a),.5,.79,.44,pick([0x293e29,0x384826,0x45552c]),.19,a)
    }
  }
  for(const x of [9,15])box(x,1.31,-11,.25,2.62,.31,stone)
  for(let i=0;i<24;i++)box(8.6+i*.294,2.73,-11,.294,.23,1.82,pick(tile))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
