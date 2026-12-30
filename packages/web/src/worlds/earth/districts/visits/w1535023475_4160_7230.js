// Palacio de los Falos · © OpenStreetMap contributors https://www.openstreetmap.org/way/1535023475
// José F. Osorio 2004, figs. 1–4 https://www.mesoweb.com/Simposio/pdf/17/Osorio.2004.pdf
// Restored volumes. Partition positions, furnishings and relief motifs interpreted.
const id='w1535023475',name='Palacio de los Falos',owner=4160,lat=20.67092203,lon=-88.57210844,angle=.309
const W=18.5,D=9.7,H=.72,toe=11.64,round=false,high=9.43,entry=4.2,axis=0
const grove=[[-19.88,6],[-20.78,-5],[13,-11.7],[19.78,5],[6,-11.9],[-20,10.7]]
const layout=[["G","Palacio de los Falos",0.72,[["Aposento poniente",-18.2,-3.1,7.7,3.1],["Cámara de textiles",-10.5,-3.1,6.7,3.1],["Sala de la estera",-3.8,-3.1,7.6,3.1],["Cámara familiar",3.8,-3.1,7.7,3.1],["Despensa",11.5,-3.1,6.7,3.1],["Cocina",-18.2,0,7.7,3.1],["Cuarto de servicio",-10.5,0,6.7,3.1],["Recepción",-3.8,0,7.6,3.1],["Sala del consejo",3.8,0,7.7,3.1],["Depósito",11.5,0,6.7,3.1],["Vestíbulo norte",-3.8,-7.5,7.6,4.4],["Patio de columnas",-18.5,-9.7,13.6,6.3],["Escalinata",-11.34,3.4,2.28,6.2],["Galería de los guerreros",-4.9,3.1,23.4,4.3],["Patio sur",-18.5,3.1,13.6,6.5]],[[0,7.4,3.4,0],[0,3.1,2.14,0],[-14.35,3.1,1.6,0],[7.65,3.1,1.6,0],[14.85,3.1,1.6,0],[-14.35,0,1.49,0],[-7.15,0,1.49,0],[-10.5,-1.55,0,1.38],[0,0,1.49,0],[-3.8,-1.55,0,1.38],[7.65,0,1.49,0],[3.8,-1.55,0,1.38],[14.85,0,1.49,0],[11.5,-1.55,0,1.38],[-10.5,1.55,0,1.38],[-3.8,1.55,0,1.38],[3.8,1.55,0,1.38],[11.5,1.55,0,1.38],[0,-3.1,1.7,0],[-14.35,-3.1,1.65,0],[-7.15,-3.1,1.65,0],[0,-7.5,1.8,0],[-10.2,9.6,2.28,0]]],["R","Templo de los Jaguares Danzantes",4.62,[["Cámara occidental",-18.1,-3,3.5,6],["Sala de los jaguares",-14.6,-3,8.6,6],["Descanso",-12,3,3.6,0.4]],[[-10.2,3,2.4,0],[-14.6,0,0,1.44]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7230)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const plan of plans){
    const [x,z]=plan.doors[plan.id==='G'?plan.doors.length-1:0]
    plan.features.push({kind:'stairs',name:plan.floorLabel,id:id+'-'+plan.id,x,z,
      connectionId:id+'-stairs',to:plans.filter(p=>p!==plan).map(p=>p.id)})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if((abs(x)<4.2||abs(x+10.2)<3.3)&&z>9.6&&z<17.1)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>clear(a,b)||prior?.call(data.mask,a,b,...rest)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const [x,z] of grove){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden'])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Number(id.slice(1))
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=(a=stone)=>a[Math.floor(rnd()*a.length)]
  const old=['#877968','#a09178','#716b5c','#8f856e','#afa089','#978465']
  const light='#dbceb3',shadow='#665948',joint='#786c59'
  const P=(x,y,z)=>{const [a,b]=world(x,z);return [a,Y+y,b]}
  function block(x,y,z,w,h,d,color,t=0){box(...P(x,y,z),w*k,h,d*k,-angle-t,color)}
  function hit(x,z,w,d,lo,hi,t=0,extra={}){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,-angle-t,Y+lo+offset.y,Y+hi+offset.y,'smooth',{noGrip:true,...extra}))
  }
  function deck(x,z,w,d,h,bottom,color){
    block(x,(bottom+h)/2,z,w,h-bottom,d,color)
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>{
      if(h===H&&(abs(a+10.2)<=1.14&&b>=3.4&&b<=9.6))return null
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,lo-.28,hi,t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run+.006,pick(),t)
      const [u,r]=at(0,v+run*.44)
      block(u,y-.048,r,w+.02,.078,.075,light,t)
      if(cheeks)for(const sign of sides){
        const [cx,cz]=at(sign*(w+cheeks)/2,v)
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
      }
    }
  }
  function courses(x,z,w,d,lo,hi,rows,wear=0){
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t),len=f%2?d:w,b=(f%2?w:d)/2
      for(let j=0;j<rows;j++){
        const rh=(hi-lo)/rows
        let u=-len/2
        while(u<len/2-.02){
          let end=min(len/2,u+.37+rnd()*.86)
          if(len/2-end<.23)end=len/2
          const p=(end+u)/2,v=b+.016+rnd()*.03
          if(rnd()>=wear)block(x+c*p-s*v,lo+rh*(j+.5),z+s*p+c*v,end-u-.015,rh-.019,.097,pick(rnd()<.21?old:stone),t)
          u=end
        }
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  // Faceted limestone drums with independent chipped rims and bedding joints.
  function drum(x,z,y,r,h,n){
    const count=12
    for(let j=0;j<n;j++){
      const base=y+h*j/n,top=y+h*(j+1)/n-.012,rad=r*(.95+rnd()*.08)
      const edge=(i,v)=>P(x+rad*cos(i*PI/6),v,z+rad*sin(i*PI/6))
      const color=pick(j%3===2?old:stone)
      for(let i=0;i<count;i++){
        quad(edge(i,base),edge(i,top),edge(i+1,top),edge(i+1,base),i%5?color:pick())
        tri(P(x,top,z),edge(i+1,top),edge(i,top),color)
      }
    }
    hit(x,z,r*1.78,r*1.78,y,y+h)
  }
  function rubble(x,z,w,d,y,h){
    block(x,y+h/2,z,w,h,d,joint)
    hit(x,z,w,d,y,y+h)
    courses(x,z,w,d,y,y+h,Math.ceil(h/.27),.06)
    const n=Math.ceil(max(w,d)/.34)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5
      block(x+(w>d?w*t:0),y+h,z+(w>d?0:d*t),min(w,.36),.05+rnd()*.17,min(d,.36),pick(old),rnd()*.32)
    }
  }
  // Ashlar walls split at each actual opening. Segment over the doorway
  // starts above the standing capsule on both the mesh and collision side.
  function wall(x,z,w,d,lo,hi,face=stone){
    if(w<.02||d<.02)return
    block(x,(lo+hi)/2,z,w,hi-lo,d,pick(face))
    hit(x,z,w,d,lo,hi)
    const n=Math.ceil(max(w,d)/.87),m=Math.ceil((hi-lo)/.37)
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const u=(i+.5)/n-.5,dy=(hi-lo)/m
      block(x+(w>d?u*w:0),lo+(j+.5)*dy,z+(w>d?0:u*d),w>d?w/n-.013:w+.035,dy-.015,w>d?d+.035:d/n-.013,pick(face))
    }
  }
  function row(a,b,z,doors,side=false,thick=.54,top=3.36){
    const part=(from,to,y)=>side?wall(z,(from+to)/2,thick,to-from,y,H+top):wall((from+to)/2,z,to-from,thick,y,H+top)
    for(const [x,w] of doors){
      part(a,x-w/2,H);part(x-w/2,x+w/2,H+2.37);a=x+w/2
    }
    part(a,b,H)
  }
  function finish(x,z,w,d){
    const n=Math.ceil(w/1.3),m=Math.ceil(d/1.1)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      block(x+w*((i+.5)/n-.5),H+.011,z+d*((j+.5)/m-.5),w/n-.016,.026,d/m-.015,pick(['#b19c80','#bba98a','#b9a489','#b5a184']))
  }
  const dark='#605445',chalk='#e3d3af',jade='#679587',red='#93482e'
  // The relief helper works along the tangent of each wall.
  function face(x,z,t){
    const c=cos(t),s=sin(t)
    return (u,h,v,w,b,d,col)=>block(x+c*u-s*v,H+h,z+s*u+c*v,w,b,d,col,t)
  }
  function eyes(f,x,h,v,r){
    for(const s of sides){
      f(x+s*r,h,v,r*1.32,r*1.48,.092,chalk)
      f(x+s*r,h,v+.053,r*.64,r*.81,.057,dark)
    }
  }
  function scroll(f,x,h,v,r,col){
    for(let j=0;j<13;j++){
      const a=j*.422,b=r*(1-.043*j)
      f(x+b*cos(a),h+b*sin(a),v,.064,.063,.064,col)
    }
  }
  for(const [x,z] of grove){
    const y=ground(...world(x,z))-Y
    for(let i=0;i<14;i++){
      const t=i*2.4,h=.42+rnd()*.76,dx=cos(t),dz=sin(t)
      const leaf=(a,b,u)=>P(x+dx*h*a-dz*u,y+h*b,z+dz*h*a+dx*u)
      const p=leaf(0,0,0),q=leaf(.39,.43,.104),r=leaf(.74,.52,0),s=leaf(.39,.43,-.104)
      const tint=pick(['#456936','#366137','#77914b'])
      quad(p,q,r,s,tint);quad(s,r,q,p,tint)
    }
  }
  const U=4.62
  deck(0,0,37,19.4,H,-3.7,joint)
  finish(0,0,37,19.4)
  stairs(0,0,0,toe,D,4.2,0,H,5,.28)
  stairs(0,-10.2,0,toe,D,3.4,0,H,5,.24)
  path([[-2.2,toe],[2.2,toe],[2.73,17],[-2.68,17]])
  path([[-11.87,toe],[-8.5,toe],[-8.21,15],[-12.15,15]])
  const northGrade=ground(...world(0,-12.1))-Y
  stairs(PI,0,0,12.1,D,3.28,northGrade,H,max(6,Math.ceil(abs(H-northGrade)/.17)),.21)
  // Axial suite and the two lateral strings of vaulted rooms.
  const axes=[-14.35,-7.15,0,7.65,14.85]
  row(-18.5,18.5,-3.1,[[-14.35,1.65],[-7.15,1.65],[0,1.7]])
  row(-18.5,18.5,0,axes.map(x=>[x,1.49]))
  row(-18.5,18.5,3.1,[[-14.35,1.6],[0,2.14],[7.65,1.6],[14.85,1.6]])
  for(const x of [-18.2,-10.5,-3.8,3.8,11.5,18.2])
    row(-3.1,3.1,x,abs(x)>18?[]:[[-1.55,1.38],[1.55,1.38]],true,.48)
  for(const z of [-1.55,1.55])for(const s of sides)for(let j=0;j<5;j++)
    block(0,H+2.51+.185*j,z+s*(1.24-.198*j),37,.211,.3,pick())
  deck(0,0,37,6.8,U,H+3.36,light)
  // Small raised beds, grinding slabs and jars against the room ends.
  for(const [i,x] of axes.entries()){
    for(const s of sides){
      const u=x+s*2.21
      block(u,H+.215,-2.45,1.29,.43,.69,pick())
      hit(u,-2.45,1.29,.69,H,H+.43)
      for(let j=0;j<8;j++)block(u-.553+j*.157,H+.448,-2.45,.146,.034,.65,j%3?red:chalk)
      block(u,H+.263,2.47,.88,.526,.53,pick(old))
      hit(u,2.47,.88,.53,H,H+.53)
      drum(u,2.47,H+.53,.19,.28,2)
      block(u,H+.826,2.47,.25,.05,.25,i%2?jade:red)
    }
  }
  for(const s of sides)wall(3.8*s,-5.38,.52,4.35,H,U-.44)
  row(-4.05,4.05,-7.5,[[0,1.8]],false,.54,U-.46-H)
  deck(0,-5.58,8.22,4.44,U,U-.46,pick())
  // Interlaced mat motif on three sides of the projecting vestibule.
  function lattice(x,z,t,n){
    const f=face(x,z,t),span=n*.38,c=cos(t),s=sin(t)
    f(0,1.71,.013,span,2.31,.058,shadow)
    for(const dir of sides){
      f(dir*(span/2+.104),1.71,.103,.193,2.69,.208,pick())
      for(let j=0;j<n;j++)f(.38*(j+.5)-span/2,1.71+1.25*dir,.104,.367,.186,.192,pick())
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*.38-span/2
      f(u,3.173,.136,.31,.075,.15,pick(old))
      f(u,3.086,.136,.122,.132,.15,pick(old))
      for(let a=0;a<6;a++)for(const dir of sides){
        const v=1.71+(a-2.5)*.38,b=.13+dir*((j+a)%2?.048:-.048)
        const pt=(i,k,d)=>P(x+c*(u+i)-s*d,H+v+dir*i+k,z+s*(u+i)+c*d)
        const p=pt(-.19,-.09,b),q=pt(.19,-.09,b),r=pt(.19,.09,b),l=pt(-.19,.09,b)
        quad(p,q,r,l,pick());quad(l,r,pt(.19,.09,.028),pt(-.19,.09,.028),pick(old))
        quad(q,p,pt(-.19,-.09,.028),pt(.19,-.09,.028),joint)
      }
    }
  }
  for(const s of sides){
    lattice(2.44*s,-7.82,PI,6)
    lattice(4.1*s,-5.49,-s*PI/2,8)
  }
  for(const z of [-8.65,-4.57])for(let j=0;j<5;j++)drum([-17.5,-15.41,-12.37,-9.35,-6.06][j],z,H,.31,3.3,6)
  for(const z of [-8.65,-4.57])block(-11.75,H+3.43,z,13.54,.29,1.85,pick())
  for(const x of [-17.5,-6.06])block(x,H+3.43,-6.6,1.85,.31,3.94,pick())
  // South gallery. Broad painted belts, ear ornaments and feathered headgear.
  for(const [i,x] of [-4.3,-1.97,1.97,4.14,6.31,8.48,10.65,12.82,14.99,17.16].entries()){
    wall(x,6.99,.56,.56,H,H+3.12)
    const f=face(x,7.29,0),tint=i%2?jade:red
    for(const s of sides){
      f(s*.106,.55,.03,.101,.65,.093,light)
      f(s*.192,1.32,.03,.069,.47,.093,light)
      f(s*.187,1.81,.054,.079,.132,.105,tint)
    }
    f(0,.95,.05,.414,.241,.081,tint)
    f(0,1.34,.038,.286,.558,.11,pick())
    f(0,1.82,.054,.265,.354,.112,light)
    eyes(f,0,1.85,.128,.054)
    for(let j=-3;j<=3;j++)f(j*.07,2.22,.06,.062,.66-.087*abs(j),.153,j%2?tint:light)
  }
  block(6.8,H+3.29,5.35,23.4,.35,4.19,pick())
  for(let j=0;j<3;j++)block(6.8,H+3.13+j*.226,7.43,23.55,.179,.28+j*.14,pick())
  for(let j=0;j<47;j++)block(-4.68+j*.5,H+3.36,7.63,.37,.192,.093,j%4?light:shadow)
  stairs(0,-10.2,0,9.6,3.4,2.28,H,U,21,.093)
  for(const s of sides)for(let j=0;j<18;j++){
    const h=H+3.9*(18-j)/18
    block(-10.2+s*1.23,h+.073,3.56+j*.344,.15,.12,.317,j%3?red:chalk)
  }
  // Carved feline in low relief above the offering bench.
  const panel=face(-10.17,-2.736,0)
  for(let j=0;j<4;j++)for(let i=0;i<5;i++)panel((i-2)*.43,4.91+.424*j,.04,.422,.416,.09,pick())
  for(const s of sides){
    panel(.35*s,5.99,.121,.24,.256,.106,pick(old))
    panel(.362*s,5.03,.174,.216,.426,.15,light)
    panel(.482*s,4.84,.174,.341,.13,.15,pick())
    panel(.54*s,5.51,.196,.346,.2,.13,pick())
    for(let j=0;j<3;j++)panel(.64*s+j*.059,5.65,.187,.04,.098,.075,shadow)
  }
  panel(0,5.4,.113,.66,.51,.103,pick(old))
  panel(0,5.882,.119,.642,.48,.134,pick())
  eyes(panel,0,5.94,.218,.121)
  panel(0,5.739,.243,.42,.176,.166,light)
  panel(0,5.8,.36,.163,.08,.07,dark)
  scroll(panel,.723,5.196,.226,.233,joint)
  // Upper sanctuary, west cell, wood lintel and recessed bound corner drums.
  wall(-12.05,-3,12.6,.48,U,U+3.56)
  for(const x of [-18.1,-6])wall(x,0,.46,6,U,U+3.56)
  for(const s of sides)wall(-14.6,s*1.86,.42,2.28,U,U+3.56)
  wall(-14.6,0,.42,1.44,U+2.35,U+3.56)
  wall(-15.35,3,5.74,.49,U,U+3.56)
  wall(-6.84,3,1.92,.49,U,U+3.56)
  for(const x of [-11.61,-8.79])drum(x,2.96,U,.246,2.64,6)
  wall(-10.15,3,4.71,.52,U+2.59,U+3.56)
  block(-10.15,U+2.64,3.06,5.35,.23,.74,'#63422e')
  for(const x of [-18.29,-5.81])for(const z of [-3.19,3.19]){
    drum(x,z,U,.256,3.42,8)
    for(const y of [.47,2.36])for(let j=0;j<3;j++)drum(x,z,U+y+.12*j,.293,.112,1)
  }
  rubble(-16.82,-2.18,1.51,.81,U,.51)
  rubble(-10.17,-2.11,2.48,.88,U,.66)
  block(-12.05,U+3.89,0,12.99,1.25,6.67,joint)
  hit(-12.05,0,12.99,6.67,U+3.27,U+4.52)
  for(const y of [3.11,3.29,4.56,4.72])block(-12.05,U+y,0,13.25,.163,6.99,pick())
  for(const [x,z,t,n] of [[-12.05,3.38,0,6],[-12.05,-3.38,PI,6],[-18.57,0,PI/2,3],[-5.53,0,-PI/2,3]]){
    const f=face(x,z,t)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*2.14
      f(u,7.84,.037,2.02,1.12,.108,pick())
      for(const s of sides){
        const a=u+s*.412
        f(a,7.77,.129,.319,.409,.117,pick(old))
        f(a,8.06,.162,.291,.277,.147,light)
        f(a-s*.133,8.029,.22,.143,.119,.149,shadow)
        f(a,8.262,.139,.442,.098,.148,j%2?jade:red)
        for(const q of sides)f(a+.104*q,7.476,.176,.096,.232,.14,light)
        f(a-s*.21,7.857,.174,.224,.096,.148,light)
        scroll(f,u+s*.816,7.8,.16,.165,dark)
      }
      f(u,7.611,.177,.24,.149,.185,red)
    }
  }
}
