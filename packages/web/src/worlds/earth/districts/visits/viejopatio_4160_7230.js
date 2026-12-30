// Patio Sur de los Caracoles · José F. Osorio 2004 Fig 2 pp.1007–1008
// https://www.mesoweb.com/Simposio/pdf/17/Osorio.2004.pdf
// Attached to 5C5. Bay uses, ornaments, colors and roof section interpreted.
const id='viejopatio',name='Patio Sur de los Caracoles',owner=4160,lat=20.67064453,lon=-88.57229384,angle=1.8797963267948965
const W=5.5,D=9.5,H=.6,toe=13.23,round=false,high=4.48,entry=3.86,axis=0
const grove=[[-3.84,12.24],[4.61,11.47],[7.89,6.2],[7.8,-1.48],[6.84,-6.65]]
const layout=[["G","Patio Sur de los Caracoles",0.6,[["Aposento del patio",-5.5,6.12,3.84,3.38],["Taller de cerámica",1.66,6.12,3.84,3.38],["Zaguán poniente",-1.66,6.12,3.32,3.38],["Galería norte",-5.5,-9.5,2.92,15.62],["Galería sur",2.52,-8.45,2.98,14.57],["Galería oriental",-2.58,-8.45,5.1,3.75],["Patio abierto",-2.58,-4.7,5.1,10.82]],[[0,9.5,2.55,0],[0,6.12,2.55,0],[-1.66,7.81,0,1.44],[1.66,7.81,0,1.44],[-5.5,0.5,0,1.66],[-3.94,-9.5,1.95,0]]]]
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
  const ring=[world(-W,-D),world(-2.4,-D),world(-2.4,-8.45),world(W,-8.45),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D-(W+2.4)*(D-8.45),lift:0,part:false}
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
    if(x> -2.4&&z< -8.45)return false
    if(abs(x)<3.3&&z>9&&z<17)return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.01,W-.02,-D+.02,8.43],[-W+.01,-2.41,8.41,9.48]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(-15.5,11.85)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Math.round(lat*1e7)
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
  function bearer(x,z,t=0){
    const f=face(x,z,t)
    hit(x,z,.74,.74,H,H+3)
    for(const [y,w,h,d,c] of [[.16,.76,.32,.74,light],[.64,.64,.63,.61,pick()],[1.12,.72,.29,.69,pick(old)],[1.57,.64,.61,.57,pick()],[2.14,.51,.51,.47,light],[2.5,.76,.21,.74,pick()],[2.8,.95,.4,.91,light]])f(0,y,0,w,h,d,c)
    for(const s of sides){
      f(.17*s,.12,.36,.26,.24,.27,pick())
      for(let j=0;j<3;j++)f(s*(.09+.077*j),.077,.51,.064,.13,.08,light)
      f(.306*s,1.71,.169,.175,.324,.28,pick())
      f(.204*s,1.62,.319,.29,.141,.16,light)
      f(.28*s,2.08,.143,.104,.151,.176,pick(old))
      f(.114*s,2.178,.25,.135,.037,.045,dark)
      f(.135*s,2.24,.245,.171,.041,.08,pick())
      f(.398*s,2.466,.126,.077,.16,.32,pick())
      for(let i=0;i<4;i++)f(s*(.052+.069*i),1.32,.349,.05,.07,.04,jade)
    }
    f(0,2.111,.29,.09,.132,.124,light)
    f(0,2.013,.259,.142,.031,.057,joint)
    f(0,1.51,.317,.138,.171,.131,jade)
    f(0,.641,.311,.035,.57,.03,joint)
  }
  function vault(x,z,w,d,along){
    const span=along?w:d
    for(const s of sides)for(let j=0;j<6;j++){
      const u=s*span*(.449-.074*j),p=span*.092
      block(x+(along?u:0),H+2.54+.163*j,z+(along?0:u),along?p:w,.18,along?d:p,pick())
    }
    deck(x,z,w,d,H+3.84,H+3.41,joint)
  }
  function table(x,z,n){
    block(x,H+.262,z,1.61,.52,.74,pick(old));hit(x,z,1.61,.74,H,H+.52)
    for(let i=0;i<9;i++)block(x+(i-4)*.173,H+.54,z,.164,.042,.711,i%3?light:n?red:jade)
    for(const s of sides){
      const a=x+s*.49
      drum(a,z,H+.57,.139,.145,1)
      for(const [r,y,h] of [[.218,.8,.202],[.127,.96,.144],[.163,1.047,.071]]){
        block(a,H+y,z,r*2,h,r*2,n?red:joint)
        block(a,H+y,z,r*1.96,h,r*1.96,n?red:joint,PI/4)
      }
      block(a,H+1.085,z,.217,.02,.217,dark)
    }
  }
  function approach(t,x,z,to,width,run){
    const from=to+run,c=cos(t),s=sin(t)
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const lo=ground(...world(...at(0,from)))-Y
    stairs(t,x,z,from,to,width,lo,H,max(4,Math.ceil(abs(H-lo)/.161)),.19)
    const r=width/2
    path([at(-r,from),at(r,from),at(r+.34,from+3.4),at(-r-.34,from+3.4)])
  }
  // A return at the southeast corner follows the adjoining 5C15 wall.
  deck(0,.525,11,17.95,H,-6,joint)
  deck(-3.95,-8.975,3.1,1.05,H,-6,joint)
  finish(0,.525,11,17.95)
  finish(-3.95,-8.975,3.1,1.05)
  approach(0,0,0,D,3.86,3.73)
  approach(PI,-3.94,0,D,1.95,1.79)
  // The open north threshold shares the exact 5C5 datum.
  wall(5.27,.51,.46,17.94,H,H+3.08)
  wall(1.46,-8.21,7.66,.48,H,H+3.08)
  row(-5.5,5.5,9.27,[[0,2.55]],false,.46,3.19)
  row(-5.5,5.5,6.12,[[0,2.55]],false,.46,3.19)
  for(const s of sides){
    row(6.12,9.28,1.66*s,[[7.81,1.44]],true,.34,3.14)
    block(0,H+2.454,s>0?9.48:6.36,3.31,.186,.3,'#513822')
    table(3.51*s,8.58,s===1)
  }
  rubble(-4.24,6.94,1.76,.69,H,.36)
  for(let j=0;j<9;j++)block(-4.24+(j-4)*.17,H+.473,6.94,.158,.062,.62,j%3?red:light)
  for(let j=0;j<4;j++){
    const x=2.34+.68*j
    drum(x,6.81,H,.225,.26,2)
    drum(x,6.81,H+.26,.173,.127,1)
    block(x,H+.391,6.81,.18,.011,.18,dark)
  }
  // Separate court, colonnade and enclosed west bays.
  vault(0,7.81,10.99,3.41,false)
  for(const x of [-3.94,3.94]){
    for(const z of [-5.42,-3.19,-.96,1.86,4.23]){
      drum(x,z,H,.341,.21,1)
      drum(x,z,H+.21,.266,2.35,5)
      for(const y of [.31,2.36])drum(x,z,H+y,.294,.083,1)
      block(x,H+2.674,z,.748,.228,.746,pick())
    }
    block(x,H+2.91,-.79,.37,.26,14.12,'#57372a')
    deck(x,-.92,3.07,14.08,H+3.34,H+3.03,pick())
  }
  for(const x of [-1.88,1.88])drum(x,-5.42,H,.264,2.78,6)
  block(0,H+2.91,-5.42,8.46,.26,.38,'#57372a')
  deck(0,-6.65,4.82,3.58,H+3.34,H+3.03,pick())
  // Painted ceramic dishes and a narrow band of red shell pendants.
  for(const s of sides){
    rubble(s*1.515,-7.46,1.84,.72,H,.52)
    for(let j=-1;j<=1;j++){
      const x=s*1.515+j*.534
      drum(x,-7.46,H+.61,.206,.159,1)
      for(let i=0;i<16;i++){
        const t=i*PI/8
        block(x+.181*cos(t),H+.78,-7.46+.181*sin(t),.042,.057,.076,i%2?red:chalk,t)
      }
    }
  }
  // Tapered courses down to the exposed west footing, clear of both stair cheeks.
  for(const s of sides){
    const base=ground(...world(s*4,9.72))-Y
    const rows=max(2,Math.ceil((H-base+.54)/.283))
    for(let j=0;j<rows;j++){
      const n=j%2?5:4
      for(let i=0;i<n;i++){
        const x=s*(2.23+3.24*(i+.5)/n)
        block(x,H-.152-.283*j,9.527+.018*j,3.24/n-.017,.269,.195,pick(j%3?old:stone))
      }
    }
    for(const y of [-.16,.087])block(3.845*s,H+y,9.57,3.29,.172,.318,light)
    for(let j=0;j<9;j++){
      block(1.482*s,H+.134+j*.266,9.53,.351,.248,.215,pick())
      block(5.21*s,H+.147+j*.276,9.53,.485,.256,.157,pick(old))
    }
    block(1.49*s,H+2.416,9.58,.535,.153,.349,light)
  }
  const f=face(0,9.53,0)
  for(const y of [2.69,2.85,3.57,3.77])f(0,y,.05,11.27,.146,.47,pick())
  f(0,3.211,.024,11,.569,.246,'#487876')
  for(let j=-9;j<=9;j++){
    const u=j*.565
    f(u,3.418,.179,.091,.19,.059,joint)
    f(u,3.207,.229,.202,.312,.183,light)
    f(u+.091,3.22,.311,.124,.152,.123,red)
    f(u-.046,3.075,.223,.117,.146,.135,pick())
    f(u,3.266,.331,.076,.078,.037,shadow)
    if(j<9)f(u+.28,3.222,.154,.061,.56,.1,pick(old))
  }
  // Broken paving ring framing a rainwater basin beside the north walk.
  for(let j=0;j<18;j++){
    const t=j*PI/9
    block(-1.88+.562*cos(t),H+.127,3.81+.562*sin(t),.226,.24,.194,pick(old),t)
  }
  drum(-1.88,3.81,H,.49,.095,1)
  hit(-1.88,3.81,1.32,1.32,H,H+.27)
}
