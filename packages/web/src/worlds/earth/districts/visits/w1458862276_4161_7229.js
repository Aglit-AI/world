// Casa D, mapped ruin extent © OpenStreetMap contributors https://www.openstreetmap.org/way/1458862276
// https://mayaruins.com/chichen/MaudslayMonjasMap.jpg (Plate 3) and 869259001.jpg
// Plan registered to La Iglesia. Mound identity, location within it, restored vault,
// roof circulation, service remains and Puuc detailing interpreted, not surveyed.
const id="w1458862276",name="Casa D de las Monjas",owner=4161,lat=20.67801265,lon=-88.570847,angle=3.325
const W=9.9,D=6.65,H=.72,toe=8.47,round=false,high=5.54,entry=3,axis=3.8
const layout=[["G","Casa D",0.72,[["Cámara oriental",0.25,-1.4,5,3.98],["Alacena",8,-1.41,1.6,1.5],["Aposento privado",5.25,-1.4,4.42,3.98],["Área de servicio",-8.8,-1.85,5.2,4.2],["Escalera posterior",-7.7,-3.94,10.1,2.4],["Explanada",-9.9,-6.65,19.8,13.3]],[[3.8,6.65,3,0],[3.8,2.58,1.68,0],[0.25,0.56,0,1.62],[5.25,0.56,0,2.24],[-6.1,2.35,1.75,0],[-7.7,-2.75,0,2.38]]],["T","Cubierta",5.12,[["Descanso",0.4,-3.94,2,2.54],["Azotea",0.06,-1.4,9.8,4.16]],[[0.4,-2.75,0,2.38]]]]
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
  if(i!==owner||j!==7229)return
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
    const [x,z]=plan.doors[0]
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
    if(x<-9.8&&x>-12.3&&abs(z+2.75)<1.53)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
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
    walk.push((a,b)=>abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null)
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
  deck(0,0,2*W,2*D,H,-1.86,joint)
  courses(0,0,2*W,2*D,-.6,H,5,.084)
  block(0,H-.061,0,2*W+.05,.12,2*D+.05,pick())
  stairs(0,axis,0,toe,D,3,0,H,4,.29)
  stairs(0,-6.1,0,toe,D,2.3,ground(...world(-6.1,toe))-Y,H,4)
  path([[2.28,toe],[5.3,toe],[5.76,10.84],[2.83,10.84]])
  finish(4.92,.6,9.62,4.13)
  finish(3.8,4.64,3.38,3.97)
  // Two chambers with an end opening, north entry and a narrow communicating bay.
  row(.24,9.65,2.52,[[3.8,1.68]],false,.47,2.72)
  row(.24,9.65,-1.27,[],false,.47,2.72)
  for(const x of [.28,5.25,9.59])row(-1.47,2.72,x,x>9?[]:[[.56,x<1?1.62:2.24]],true,.46,2.72)
  for(const x of [3.8]){
    for(const s of sides)block(x+s*.94,H+1.15,2.52,.2,2.3,.6,light)
    block(x,H+2.475,2.55,2.37,.21,.66,shadow)
    for(let j=0;j<7;j++)block(x-.93+j*.31,H+2.49,2.89,.265,.125,.045,pick(old))
  }
  // Inward-stepped vault with bonded ends and capstones.
  for(const s of sides)for(let j=0;j<7;j++){
    const w=.68+j*.218
    block(4.95,H+2.81+j*.183,.62+s*(2.12-w/2),9.82,.19,w,pick())
  }
  for(const x of [.28,5.25,9.59])wall(x,.62,.46,3.9,H+2.72,H+4.05)
  deck(4.95,.62,9.82,4.24,H+4.4,H+3.998,joint)
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)
    block(.425+i*.754,H+4.397,-.962+j*1.053,.744,.034,1.042,pick())
  // Mosaic band, individual teeth and broken projecting courses.
  for(const s of sides){
    for(const dy of [2.74,3.86,4.24])block(4.95,H+dy,.62+2.1*s,9.94,.128,.39,dy>3?light:pick())
    for(let i=0;i<38;i++){
      const x=.27+i*.253
      if(rnd()<.12)continue
      block(x,H+3.3,.62+s*2.16,.211,.84,.162,pick(old))
      for(let j=0;j<3;j++){
        const u=x+(j===1?.035:-.035)*(i%2?1:-1)
        block(u,H+3.016+.263*j,.62+s*2.265,.138,.136,.078,pick(),PI/4)
      }
    }
  }
  for(const x of [.025,9.86])for(let j=0;j<13;j++)block(x,H+3.3,-1.28+j*.316,.27,.95,.25,pick())
  // Low sleeping bench, recessed ledge and ceramic vessels.
  deck(7.37,-.68,3.61,.55,H+.44,H,pick())
  for(let i=0;i<6;i++)block(5.88+i*.594,H+.46,-.68,.58,.065,.54,pick())
  for(let i=0;i<3;i++){
    const x=8.13+.36*i
    for(const [y,r] of [[.565,.107],[.686,.15],[.811,.095],[.868,.117]])
      block(x,H+y,-.56,2*r,.113,2*r,pick(['#984d2d','#9d5d38','#bb7752']),i*.29)
    block(x,H+.929,-.56,.15,.017,.15,shadow)
  }
  // An interpreted flight on the mound preserves the roof viewpoint in Maudslay's photograph.
  stairs(PI/2,0,-2.75,12.1,W,2.42,ground(...world(-12.1,-2.75))-Y,H,4,.16)
  stairs(PI/2,0,-2.75,7.7,-.4,2.36,H,H+4.4,21,.11)
  deck(1.4,-2.75,2,2.54,H+4.4,H,joint)
  courses(1.4,-2.75,2,2.54,H,H+4.4,14,.09)
  rubble(-6.2,-1.4,5.4,.41,H,.69)
  for(const x of [-8.62,-3.81])rubble(x,.5,.42,3.8,H,.52+rnd()*.53)
  for(const x of [-7.88,-4.48])rubble(x,2.13,1.47,.44,H,.67)
  for(let j=0;j<4;j++)drum(-8,.04+j*.51,H,.23,.22+j*.065,2)
  for(let i=0;i<54;i++){
    const x=-9.4+rnd()*18.8,z=-6.25+rnd()*1.5
    block(x,H+.05,z,.16+.41*rnd(),.1+.19*rnd(),.21+.26*rnd(),pick(old),rnd()*PI)
  }
}
