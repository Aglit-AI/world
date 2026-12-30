// San Domenico, San Gimignano. OSM w987397471. Former convent and prison.
// ICE superfici.pdf pp 1–2 sets wing use and levels. Art Bonus restoration views.
// Internal partitions, stair alignments, elevations and finishes inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=-.098,c=Math.sqrt(1-s*s)
const site={id:'w987397471',name:'Complesso di San Domenico',height:14.75,
 origin:[43.4678131,11.04293975,c,s],shift:[212.72,3.1],anchors:[[197.99,-33.74],[259.53,-39.81],[260.83,-31.14],[256.5,-31.14],[258.23,-12.94],[255.2,-12.51],[256.06,-5.14],[262.13,-5.57],[263.43,7],[260.4,7.43],[261.26,14.36],[263.43,14.36],[263.87,17.83],[260.4,17.83],[260.4,19.13],[253.46,20],[252.6,15.23],[243.5,16.1],[243.93,20.43],[247.4,20],[247.4,22.6],[213.59,25.63],[212.29,10.03],[205.36,10.46],[204.92,7.43],[240.9,3.96],[238.29,-25.08],[210.12,-22.47],[212.72,3.1],[202.76,4.83],[188.02,6.13],[185.42,-1.24],[191.05,-1.67],[190.62,-6.01],[194.09,-6.44],[192.35,-22.04],[194.95,-22.04],[194.09,-29.41],[198.42,-29.84]],
 source:'https://www.investinitalyrealestate.com/wp-content/uploads/2018/01/superfici.pdf'}
const levels=[["PT",0,[[-25,-7,8,7,"Portineria",0],[-17,-7,17,7,"Ingresso",1],[-17,-12,17,5,"Scala ovest",2],[-17,-26,17,14,"Refettorio",3],[-15,-34,15,8,"Cucina",4],[-11,-38,11,4,"Lavanderia",5],[0,-38,28,7,"Corridoio nord",6],[0,-31,28,5.5,"Scala nord",7],[28,-38,22.8,8,"Archivio",8],[28,-30,18.6,18,"Ala dei frati",9],[28,-12,15.7,8,"Sala capitolare",10],[28,-4,21.8,7.5,"Loggia orientale",11],[-1,3.5,29,6.5,"Scala sud",12],[-1,10,29,12.5,"Basilica",13],[28,3.5,19,12.5,"Abside",14],[39,16,7,4.5,"Sagrestia",15],[0,-25.5,28,4.2,"Portico nord",16],[0,-21.3,4,20.8,"Portico ovest",17],[4,-21.3,20,20.8,"Chiostro del pozzo",18],[24,-21.3,4,20.8,"Portico est",19],[-8,-0.5,36,4,"Portico sud",20]]],["S1",-4,[[0,-38,28,7,"Cantine",6],[0,-31,28,5.5,"Scala delle cantine",7],[28,-38,22.8,8,"Magazzino",8],[28,-30,18.6,18,"Sotterranei",9],[28,-12,15.7,8,"Locale tecnico",10],[28,-4,21.8,7.5,"Deposito",11]]],["M",3,[[-17,-7,17,7,"Disimpegno",1],[-17,-12,17,5,"Scala ovest",2],[-17,-26,17,14,"Camere della foresteria",3]]],["1",6,[[-25,-7,8,7,"Ufficio",0],[-17,-7,17,7,"Amministrazione",1],[-17,-12,17,5,"Scala della foresteria",2],[-17,-26,17,14,"Dormitorio",3],[-15,-34,15,8,"Dispensa",4],[-11,-38,11,4,"Guardaroba",5],[0,-38,28,7,"Celle storiche",6],[0,-31,28,5.5,"Galleria nord",7],[28,-38,22.8,8,"Biblioteca",8],[28,-30,18.6,18,"Camere",9],[28,-12,15.7,8,"Studio",10],[28,-4,21.8,7.5,"Ballatoio",11],[-1,3.5,29,6.5,"Pianerottolo",12],[-1,10,29,12.5,"Sala delle volte",13],[28,3.5,19,12.5,"Cappella",14],[39,16,7,4.5,"Paramenti",15]]],["2",10,[[-1,3.5,29,6.5,"Scala superiore",12],[-1,10,29,12.5,"Galleria alta",13],[28,3.5,19,12.5,"Archivio storico",14],[39,16,7,4.5,"Studio",15]]]]
const flights=[[1,0,5,-28,11],[0,3,5,-28,11],[0,2,-14,-9.5,9],[2,3,-14,-9.5,9],[0,3,5,6.7,11],[3,4,5,6.7,11]]
const walls=[[-17,-16.5,.3,19],[-25,-3.5,.3,7],[-21,-7,8,.3],[-15,-30,.3,8],[-13,-34,4,.3],[-11,-36,.28,4],
 [-13,-.08,24,.29],[-8,5,.31,3],[-4.5,6.65,7,.29],[-.84,14.6,.32,15.8],
 [49.8,-34,.33,8],[48.3,-30,3.4,.33],[46.6,-21,.34,18],[45.2,-12,3.2,.26],[43.7,-8,.33,8],[46.8,-4,6.2,.33],[49.8,2.5,.33,13],[48.4,9,3,.34],[47,12.5,.34,7],[46,18.25,.36,4.5],[42.5,20.35,7,.3],[39,18.25,.26,4.5],[33.5,16,11,.29],[28,19.25,.34,6.5]]
for(const [l,r,z,a] of [[-17,0,-12,-3],[-15,0,-26,-4],[28,46.6,-12,33],[28,43.7,-4,33],[28,47,3.5,33],[0,28,-25.5,14],[0,28,3.5,14]])
  walls.push([(l+a-1.55)/2,z,a-l-1.55,.25],[(r+a+1.55)/2,z,r-a-1.55,.25])
for(const x of [0,28])for(const [l,r] of [[-25.5,-12.6],[-9.4,-.5]])walls.push([x,(l+r)/2,.31,r-l])
for(let i=0;i<7;i++)walls.push([2+i*3.96,-35,.18,6])
const columns=[]
for(let i=0;i<=6;i++)for(const d of [-1,1]){
  columns.push([4+20*i/6,-10.9+d*10.4])
  if(i&&i<6)columns.push([14+10*d,-21.3+20.8*i/6])
}
const furniture=[[-8,-2.9,8,1.25],[-11,-19,7,1.5],[-11,-31,4.3,1.24],[40,-22,5,1.69],[40,-8,4,1.7],[42,10,3,2]]
function layout({room,entry,block}){
  entry(-8,1.62,3.34)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const wall of walls)block(...wall)
  for(const [x,z] of columns)block(x,z,.39,.39,4.4)
  for(const f of furniture)block(...f,1)
  block(14,-11,2.36,2.36,1.1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===39)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+212.72,Z=b+3.1
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]
  art.door.normal=-Math.atan2(s,c)-Math.PI/2;pt.doors[0][3]=-Math.PI/2
  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      if(r)return [k,h,r[4]]
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>1.6&&x>0&&x<28&&z> -25.4&&z<3.4)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of walls)hit(...f,14,20,'smooth')
    for(const col of columns)hit(...col,.39,.39,4.53,4.53,'smooth')
    hit(14,-11,2.36,2.36,1.1,1.2,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1,1,'smooth')
      slabs(k,(x,z,w,d)=>hit(x,z,w,d,y,.19))
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-y
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){add(x+w/2,z+d/2,w,d);continue}
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root){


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
  const plaster=0xe4c6a4,rust=0x965740
  const glass=new T.MeshBasicMaterial({color:0x84b6c8,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function facade(l,z,n,w,h){
    for(let i=0;i<n;i++)for(let k=0;k<h;k++){
      const x=l+(i+.5)*w,y=k*4.74
      for(const d of [-1,1]){
        box(x+d*(w+1.35)/4,y+2.37,z,(w-1.35)/2,4.75,.43,plaster)
        box(x+d*.69,y+2.29,z,.13,2.16,.51,wood)
      }
      box(x,y+.66,z,1.35,1.32,.43,cream)
      box(x,y+4.02,z,1.35,1.53,.43,plaster)
      box(x,y+1.27,z,1.65,.15,.72,stone)
      box(x,y+2.29,z,.074,2.15,.17,wood)
      const m=new T.Mesh(new T.BoxGeometry(1.33,2,.025),glass)
      m.name='domenico-'+z+'-'+i+'-'+k;m.position.set(x,y+2.29,z);m.userData.glass=true;root.add(m)
    }
  }
  facade(-11,-38,15,4.06,3);facade(-1,22.5,7,4.14,3)
  for(const [x,z,w,d] of walls){
    if(z===22.5)continue
    box(x,4.68,z,w,18.87,d,plaster)
    box(x,.63,z,w+.08,1.26,d+.08,stone)
    box(x,13.9,z,w+.53,.23,d+.53,wood)
  }
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.101,z,w,.197,d,pick(tile))
      if(k||w<3||d<3)return
      for(let i=1;i<w;i+=1.15)box(x-w/2+i,y,z,.016,.007,d,0xb48061)
      for(let j=1;j<d;j+=.6)box(x,y,z-d/2+j,w,.007,.016,0xc28f73)
    })
    for(const [x,z,w,d] of furniture)if(rs.some(([l,t,b,v])=>x>=l&&x<=l+b&&z>=t&&z<=t+v)){
      box(x,y+.44,z,w,.86,d,wood)
      box(x,y+.92,z,w+.15,.13,d+.14,0xad7751)
      for(let j=0;j<7;j++)box(x+w*(j-3)/8,y+1.14,z,.16,.32,.48,pick([wood,0x436753,0xa54028]))
    }
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const [x,z] of columns){
    box(x,2.06,z,.38,4.18,.38,rust)
    for(const y of [.18,3.42])box(x,y,z,.58,.3,.58,stone)
    if(x<23.97&&(z< -21||z>-.6))arch(x+1.666,3.49,z,1.48,.26)
    if(z<-.6&&(x<4.1||x>23.9))arch(x,3.49,z+1.734,1.54,.26,Math.PI/2)
  }
  for(const d of [-1,1]){
    box(14,5.32,-10.9+d*12.5,28,.4,4.2,plaster)
    box(14+12*d,5.32,-10.9,4,.4,20.8,plaster)
    for(let i=0;i<98;i++)box(.17+.284*i,5.59,-10.9+d*12.5,.28,.15,4.34,pick(tile))
    box(14+d*5.5,.05,-10.9,7.48,.093,17.18,0x77824b)
    box(14+d*9.79,.23,-10.9,.36,.46,20.8,stone)
    for(let i=0;i<8;i++){
      const x=14+8.77*d,z=-19.5+i*2.4
      box(x,.34,z,.81,.68,.76,0x435a2c)
    }
  }
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10
    box(14+.99*Math.cos(a),.5,-11+.99*Math.sin(a),.29,1,.32,stone,0,-a)
    box(14+.99*Math.cos(a),1.09,-11+.99*Math.sin(a),.43,.18,.36,cream,0,-a)
  }
  for(const [x,z,w,d] of levels[0][2].slice(0,16)){
    box(x+w/2,14.22,z+d/2,w+.23,.42,d+.25,wood)
    for(let j=0;j<w;j+=.42)box(x+j+.21,14.53,z+d/2,.42,.21,d+.42,pick(tile))
  }
  for(let j=0;j<6;j++){
    arch(1.4+4.8*j,3.37,3.73,1.96,.32)
    box(-.91+4.8*j,2.73,3.64,.54,5.48,.54,stone)
  }
  for(const [x,z] of [[-10,9],[-14,10],[-19,6]]){
    box(x,.3,z,.37,7.3,.36,wood)
    for(let i=0;i<83;i++){
      const a=i*2.4,t=rnd(),r=(1-t*t)*.86
      box(x+Math.cos(a)*r,2+t*6,z+Math.sin(a)*r,.58,.86,.53,pick([0x354722,0x283d22,0x526432]),a)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
