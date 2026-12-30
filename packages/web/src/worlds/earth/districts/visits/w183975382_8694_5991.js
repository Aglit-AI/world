// Torre e Casa Campatelli. OSM w183975382 plus w182519444.
// FAI 2769 and photographs 252796–252804. The 28 m shaft is hollow.
// Adjacent rooms and service partitions inferred within the surrounding OSM shell.
import {mount} from '../tuscanVisit.js'
import {handmade as shellSpec} from '../handmade.js'
import {G} from '../../../../core.js'
const c=-.384,s=Math.sqrt(1-c*c)
const site={id:'w183975382',name:'Torre e Casa Campatelli',height:12.6,
 origin:[43.4678131,11.04293975,c,s],shift:[-.51,117.08],anchors:[[-5.71,130.51],[-3.98,125.31],[-0.51,117.08],[6.86,120.11],[9.46,114.48],[1.66,111.45],[10.33,91.51],[31.56,98.44],[31.56,99.74],[44.13,101.91],[42.83,114.48],[28.53,111.45],[28.1,113.61],[30.26,114.05],[28.96,120.55],[20.3,117.08],[19,120.55],[27.23,123.58],[25.06,126.61],[30.26,128.78],[27.23,136.15],[17.69,131.38],[16.83,133.55],[11.63,130.95],[8.59,137.02]],
 source:'https://fondoambiente.it/luoghi/torre-e-casa-campatelli/'}
const levels=[["PT",0,[[-20,-4.1,14,4.1,"Bottega FAI"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Accoglienza"],[-28,-18.6,8,10.4,"Guardaroba"],[-20,-18.6,14,10.4,"Atrio"],[-6,-18.6,6,10.4,"Ingresso della torre"],[0,-8.2,14.5,8.2,"Sala dei mercanti"],[0,-16,14.5,7.8,"Archivio"],[-4,-22.3,12,3.7,"Corridoio"],[-4,-18.6,12,2.6,"Portico"],[-4.5,-27,11,4.7,"Officina"],[-1,-32.6,7.5,5.6,"Magazzino"],[-28,-24.5,20,5.9,"Servizi"],[-28,-35.7,10,11.2,"Deposito"],[-14,-28,6,3.5,"Ripostiglio"],[-6,-8.2,6,8.2,"Torre vuota"]]],["1",4.1,[[-20,-4.1,14,4.1,"Salotto dei ritratti"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Studio"],[-28,-18.6,8,10.4,"Biblioteca"],[-20,-18.6,14,10.4,"Salone"],[-6,-18.6,6,10.4,"Galleria della torre"],[0,-8.2,14.5,8.2,"Sala da pranzo"],[0,-16,14.5,7.8,"Cucina"],[-4,-22.3,12,3.7,"Disimpegno"],[-4,-18.6,12,2.6,"Loggia"],[-4.5,-27,11,4.7,"Camera di servizio"],[-1,-32.6,7.5,5.6,"Biancheria"],[-28,-24.5,20,5.9,"Corridoio ovest"],[-28,-35.7,10,11.2,"Camera di famiglia"],[-14,-28,6,3.5,"Bagno"]]],["2",8.2,[[-20,-4.1,14,4.1,"Soffitta"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Sala della proiezione"],[-28,-18.6,8,10.4,"Cabina tecnica"],[-20,-18.6,14,10.4,"Storia di San Gimignano"],[-6,-18.6,6,10.4,"Affaccio sulla torre"],[0,-8.2,14.5,8.2,"Granaio"],[0,-16,14.5,7.8,"Archivio fotografico"],[-4,-22.3,12,3.7,"Disimpegno"],[-4,-18.6,12,2.6,"Ballatoio"],[-4.5,-27,11,4.7,"Laboratorio"],[-1,-32.6,7.5,5.6,"Deposito"],[-28,-24.5,20,5.9,"Servizi"],[-28,-35.7,10,11.2,"Guardaroba"],[-14,-28,6,3.5,"Archivio"]]]]
const flights=[[0,1,-17,-6,7.6],[1,2,-17,-6,7.6]]
const outline=site.anchors.map(([x,z])=>[c*(x+.51)+s*(z-117.08),c*(z-117.08)-s*(x+.51)])
const gates=[-8.75,-17.45]
const walls=[[-20,-6.9,.24,8.7],[-20,-15.94,.24,5.35],[-6,-15.1,.24,6.99],[0,-11,.22,6],
 [8,-5,.27,5],[8,-13,.27,6],[0,-3.94,.33,8],[-6,-4,.33,8],[-3,-.16,6,.35],
 [-5,-8,.19+1.81,.33],[-1,-8,2,.33]]
for(const [l,r,z,u] of [[-28,-6,-8.2,-7.64],[-28,-8,-18.6,-22],[-28,-18,-24.5,-24],[-4,7,-22.3,2],[-1,6.5,-27,2],[0,14.5,-8.2,4]]){
  if(u-l>1.12)walls.push([(l+u-1.12)/2,z,u-l-1.12,.23])
  if(r-u>1.12)walls.push([(r+u+1.12)/2,z,r-u-1.12,.23])
}
const shell=[]
outline.forEach(([x,z],i)=>{
  if(i>=2&&i<5)return
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.59)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==5||gates.every(g=>Math.abs(a-g)>1.46))shell.push([a,b,.62,.6])
  }
})
const furniture=[[-13.17,-2.46,4.71,1.04],[-23.81,-4.86,4.71,1.33],[-12.66,-14.5,5.1,1.54],
 [-26,-14,1.1,6],[4.24,-5.2,4.12,1.2],[11,-12,3.1,1.6],[4,-30,2.64,1.26],[-20.8,-31,2.8,4.81]]
const shopCases=[-19.62,-6.59].map(x=>[x,-2,.63,3.46])
function layout({room,entry,block}){
  for(const x of gates)entry(x,0,2.23)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set(),towers=new Set()
  const [a,b]=frame.position(...site.origin.slice(0,2))
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length===25)houses.add(h)
    if(r?.length===4&&[[-.51,117.08],[1.66,111.45],[9.46,114.48],[6.86,120.11]].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.85)))towers.add(h)
  }
  if(towers.size!==1)return
  const [tower]=towers
  if(tower.campusArt||tower.authored||tower.protected||tower.model||tower.lift||tower.profile||tower.part||tower.edited||tower.outlets?.length)return
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
    const art=h.campusArt
    Object.assign(tower,shellSpec,{height:28,name:'Torre Campatelli',levels:1,
      campusArt:{id:'w183975382-shaft',wall(){},drawElevation:()=>true,splitContact:()=>true,
        roof:art.roof,walkAt:art.walkAt,blockedAt:art.blockedAt,mapAt:art.mapAt,plans:art.plans}})
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-.51,Z=b+117.08
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  for(const [x,z,w,d] of shopCases)pt.footprints.push({kind:"furniture",points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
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
    if(feet()>2&&z>-.17&&z<.3&&gates.some(g=>Math.abs(x-g)<1.25))return true
    if(feet()>2&&x> -6&&x<0&&z> -8.18&&z< -7.7)return true
    if(feet()<3.12&&shopCases.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2))return true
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
    for(const f of [...walls,...shell])hit(...f,12.3,15,'smooth')
    for(const f of shopCases)hit(...f,3.12,3.12,"smooth")
    for(const gate of gates)hit(gate,-.1,2.4,.26,12.3,9.1,'smooth')
    hit(-3,-8,6,.31,28,24.8,'smooth')
    for(const x of [-6,0])hit(x,-4,.35,8,28,16,'smooth')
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
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const lime=[0xc19772,0xcda882,0xd6ad82,0xcda57d]
  outline.forEach(([x,z],i)=>{
    if(i>=2&&i<=4)return
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,12.25,.24,.89,wood)
    for(let j=0;j<L;j+=.37)span(j,j+.33,12.45,.12,1,pick(tile))
    const segments=i===5?[0,1.27,4.18,7.08,9.98,12.88,17.5,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*4.1,gate=i===5&&(b===2||b===5)&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+2.05,4.1,.38,cream);continue}
        const w=gate?2.16:1.03,a=mid-w/2,t=mid+w/2
        span(left,a,y+2.05,4.1,.38,k?pick(lime):stone)
        span(t,right,y+2.05,4.1,.38,k?pick(lime):stone)
        span(a,t,y+3.415,1.37,.38,cream)
        for(const d of [-1,1]){
          const edge=mid+d*w/2
          span(edge-.073,edge+.073,y+(gate?1.37:1.88),gate?2.74:1.73,.48,stone)
          if(gate)span(edge-.09,edge+.09,y+1.35,2.7,1.14,wood,-.62)
          else{
            const side=edge+d*.29
            span(side-.2,side+.2,y+1.89,1.79,.09,0x495640,.26)
            for(let l=0;l<10;l++)span(side-.18,side+.18,y+1.15+l*.15,.054,.045,0x354232,.32)
          }
        }
        span(a-.17,t+.17,y+2.81,.17,.58,stone)
        if(gate)continue
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='campatelli-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=12.35;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.44,z,w,13.7,d,cream)

  // Four street arches below the shuttered family rooms.
  for(const x of [-8.75,-11.65,-14.55,-17.45]){
    arch(x,2.34,.174,1.03,.16)
    for(let l=0;l<15;l++)for(const d of [-1,1])
      box(x+d*1.29,.14+l*.264,.173,.28,.26,.185,pick([0x97816b,0xae967f,0xb49b84]))
  }
  const shades=[0xa19381,0xb1997b,0x908677,0xa89680,0x998b78]
  for(const x of [-6,0]){
    box(x,20,-4,.38,16,8.18,stone)
    for(let i=0;i<42;i++)for(let j=0;j<6;j++)
      box(x+(x?-.23:.23),12.25+i*.365,-.69-j*1.33,.12,.362,1.328,pick(shades))
  }
  box(-3,15.4,-8.01,6,25,.36,stone)
  box(-3,14.05,.024,6.28,27.85,.3,stone)
  for(let i=0;i<79;i++)for(let j=0;j<7;j++)box(-5.69+j*.898,.18+i*.35,.204,.893,.349,.114,pick(shades))
  for(const y of [6.25,14.58,23.3]){
    for(let t=0;t<3;t++)box(-3,y-.14,-7.26+t*.286,5.9,.22,.277,wood)
    box(-3,y+1.14,-6.49,6,.055,.068,0x362f2a)
    box(-3,y+1.14,-1.04,6,.055,.068,0x362f2a)
  }
  box(-3,27.87,-4,6.56,.32,8.42,wood)
  for(let i=0;i<24;i++)box(-3,28.09+i*.054,-4,6.7*(1-i/24),.08,8.7*(1-i/24),pick(tile))
  const gilt=0xc18c4a,rose=0xbd6c6b
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.109,z,w,.211,d,0xa5785a)
      if(z> -4.11&&x< -6&&!k){
        for(let j=0;j<32;j++)for(let t=0;t<9;t++)
          box(x-w/2+(j+.5)*w/32,y-.024,z-d/2+(t+.5)*d/9,w/32-.009,.05,d/9-.009,(t+j)%2?0xe7d7b9:0x904932)
      }else{
        for(let j=1;j<w;j+=.87)box(x-w/2+j,y,z,.015,.008,d,0x80503a)
        for(let j=1;j<d;j+=.56)box(x,y,z-d/2+j,w,.008,.016,0xc59474)
      }
    })
    for(const [x,z,w,d] of furniture){
      box(x,y+.46,z,w,.88,d,wood)
      box(x,y+.93,z,w+.12,.086,d+.13,0x915637)
      for(let j=0;j<6;j++)box(x+w*(j-2.5)/8,y+1.1,z,.21,.263,.21,pick([cream,stone,wood,gilt]))
    }
  }
  // Glazed shop cases and star pendant, FAI shop image.
  for(const [x] of shopCases){
    box(x,1.56,-2,.29,3.11,3.46,x< -10?wood:cream)
    for(let i=0;i<6;i++){
      box(x,.42+i*.441,-2,.63,.07,3.42,stone)
      for(let j=0;j<9;j++)box(x+(x< -10 ? .23 : -.23),.611+i*.441,-.5-j*.355,.146,.293,.22,pick([rose,cream,wood,gilt]))
    }
  }
  for(let j=0;j<5;j++)box(-13.11,3.12,-2.4,.071,.97,.07,0xffde93,j*Math.PI/5)
  box(-13.11,3.72,-2.4,.033,.7,.03,wood)
  // Reception room with a rug, rose upholstery and family gallery.
  box(-13.2,4.116,-14.26,8.25,.03,5.78,0x7f4334)
  for(const d of [-1,1]){
    box(-13.2,4.14,-14.26+d*2.55,7.8,.015,.08,gilt)
    for(const x of [-15.6,-12.1]){
      box(x,4.56,-14+d*1.95,1.46,.51,1.06,rose)
      box(x,5.01,-14+d*2.48,1.49,1.17,.24,rose)
      for(const t of [-1,1])box(x+t*.72,4.82,-14+d*1.95,.16,.43,1.19,0x944649)
    }
  }
  for(let i=0;i<6;i++){
    const x=-18.8+1.83*i,y=6.4+(i%2)*.32
    box(x,y,-18.38,1.24,1.63,.13,gilt);box(x,y,-18.28,1.09,1.47,.11,0x473226)
    box(x,y-.31,-18.2,.68,.59,.066,i%2?0x766054:0x33433e)
    box(x,y+.16,-18.16,.41,.54,.067,0xcb997a)
  }
  box(-13,10.2,-18.39,7.6,2.67,.09,0xb8b2a6)
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
