// Casa de los Búhos · © OpenStreetMap contributors https://www.openstreetmap.org/way/1535023478
// https://www.asociaciontikal.com/simposio-19-ano-2005/94-schmidt-05-digital-doc/
// Restored volume. Roof circulation, doorway headroom, fragment details and room functions interpreted.
const id='w1535023478',name='Casa de los Búhos',owner=4160,lat=20.670838,lon=-88.572485075,angle=3.48
const W=7.2,D=5.35,H=.9,toe=7.32,round=false,high=5.1,entry=3.58,axis=0
const grove=[[-8.42,4.48],[-10.55,-.25],[8.53,3.71],[8.35,-1],[-4.81,-7.24],[4.77,-7.19]]
const layout=[["G","Templo de los Búhos",0.9,[["Santuario",-1.62,-2.96,3.24,3.38],["Aposento oriental",-4.83,-2.96,3.21,3.38],["Preparación",1.62,-2.96,3.21,3.38],["Antesala",-4.83,0.42,9.66,2.54],["Escalera lateral",-7.08,-3,1.72,7.86],["Basamento",-7.2,-5.35,14.4,10.7]],[[0,5.35,3.58,0],[-1.99,2.96,1.4,0],[0,2.96,1.38,0],[2,2.96,1.42,0],[0,0.42,1.35,0],[-3.13,0.42,1.28,0],[3.13,0.42,1.28,0],[-6.22,4.86,1.72,0]]],["R","Terraza superior",5.1,[["Descanso",-7.08,-4.8,2.65,1.8],["Terraza",-5.1,-3.27,10.2,6.54]],[[-6.22,-3,1.72,0]]]]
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
    const [x,z]=plan.doors.at(-1)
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
    if(abs(x)<1.8&&z>5.33&&z<15.8)return true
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
      if(h===H&&(abs(a+6.22)<=.86&&b>=-3&&b<=4.86))return null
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
  deck(0,0,14.4,10.7,H,-2,'#907e6a')
  courses(0,0,14.4,10.7,-.35,H,4)
  block(0,H-.11,0,14.55,.19,10.85,light)
  finish(0,0,14.4,10.7)
  stairs(0,0,0,toe,D,entry,0,H,5,.27)
  path([[-1.8,toe],[1.8,toe],[1.6,15.8],[-1.5,15.8]])
  // Three openings separated by rectangular, carved 60 x 50 cm piers.
  for(const s of sides){
    wall(s*3.893,2.96,2.363,.526,H,H+2.27)
    wall(s*.99,2.96,.6,.5,H,H+2.15)
    wall(s*4.82,0,.54,5.93,H,H+3.98)
    wall(s*1.62,-1.29,.4,3.4,H,H+3.82)
    rubble(s*3.23,-2.19,2.28,.64,H,.386)
    for(const x of [s*.99,s*2.86]){
      const f=face(x,3.223,0)
      for(let j=0;j<7;j++){
        const h=.32+j*.21
        f(.041*sin(j),h,.035,.066,.216,.069,j%2?chalk:joint)
        for(const a of sides)f(a*(.108+.028*sin(j)),h+.064,.059,.095,.08,.043,pick(old))
      }
      scroll(f,0,.242,.086,.18,dark)
      f(0,1.91,.059,.335,.136,.067,pick())
    }
  }
  wall(0,-2.962,10.13,.582,H,H+3.95)
  row(-4.76,4.76,.42,[[-3.13,1.28],[0,1.35],[3.13,1.28]],false,.408,3.515)
  for(const s of sides)for(let j=0;j<7;j++)scroll(face(s*.81,.653,0),0,.31+.27*j,.041,.11,pick())
  block(0,H+2.192,2.96,5.67,.174,.499,'#493529')
  hit(0,2.96,5.67,.499,H+2.105,H+2.279)
  wall(0,2.96,10.16,.53,H+2.27,H+3.98)
  // Corbelled sanctuary with a painted capstone above the offering bench.
  for(let j=0;j<7;j++)for(const s of sides){
    const w=.18+j*.161
    block(s*(1.46-w/2),H+2.407+j*.212,-1.23,w,.216,3.04,pick())
  }
  block(0,H+3.77,-1.23,.834,.132,2.82,chalk)
  for(let j=0;j<22;j++){
    const z=-2.41+j*.112
    block(.113*sin(j*.58),H+3.695,z,.066,.026,.138,red)
    for(const s of sides)block(s*.32,H+3.698,z,.103,.026,.086,j%3?jade:dark)
  }
  rubble(0,-2.14,1.66,.625,H,.45)
  for(const s of sides)block(.149*s,H+.346,-1.772,.19,.142,.107,light)
  deck(0,0,10.2,6.54,5.1,H+3.9,pick())
  stairs(0,-6.22,0,4.86,-3,1.72,H,5.1,21,.072)
  deck(-5.75,-3.896,2.66,1.814,5.1,H,joint)
  courses(-5.75,-3.896,2.66,1.814,H,5.1,11,.06)
  // Return the parapet along the rear edge to guide the turn onto the roof.
  for(const [x,z,w,d] of [[-5.75,-4.69,2.66,.22],[-4.53,-3.88,.22,1.42],[.34,-3.16,9.52,.22]]){
    hit(x,z,w,d,5.1,5.82)
    courses(x,z,w,d,5.1,5.72,3,.021)
    block(x,5.77,z,w+.055,.1,d+.055,light)
  }
  // Opposing turtle processions enclosing a frieze of owls with spread wings.
  for(const [x,z,t,L,n] of [[0,3.24,0,10.2,5],[0,-3.24,PI,10.2,5],[-5.1,0,PI/2,6.48,3],[5.1,0,-PI/2,6.48,3]]){
    const f=face(x,z,t)
    for(const [h,d,b] of [[2.198,.24,.123],[2.36,.38,.204],[2.51,.31,.105],[3.57,.29,.12],[3.739,.411,.21],[4.01,.337,.348]])f(0,h,0,L+.129,b,d,pick())
    const count=Math.floor(L/.62)
    for(const s of sides)for(let j=0;j<count;j++){
      const u=L*((j+.5)/count-.5),h=s<0?2.36:3.739
      f(u,h,.253,.29,.114,.178,pick(old))
      f(u,h+.069,.294,.197,.069,.123,j%5===1?jade:pick())
      f(u+s*.184,h,.263,.092,.086,.111,pick())
      for(const a of sides)f(u+a*.096,h-.069,.365,.058,.072,.065,shadow)
    }
    for(let j=0;j<n;j++){
      const u=L*((j+.5)/n-.5)
      f(u,3.028,.082,L/n-.031,.935,.19,pick(old))
      f(u,3.039,.217,.372,.55,.178,pick())
      eyes(f,u,3.276,.334,.124)
      f(u,3.16,.362,.086,.147,.111,'#be9859')
      for(const s of sides){
        for(let i=0;i<6;i++){
          const a=u+s*(.237+i*.104),v=3.183-.094*sin(i*.51)
          f(a,v,.264,.092,.386-i*.015,.17,i%2?chalk:pick())
          f(a,v+.193,.31,.101,.073,.128,light)
        }
        f(u+s*.098,2.768,.251,.094,.132,.111,shadow)
        f(u+s*.16,3.412,.298,.084,.118,.085,light)
      }
    }
    for(const s of sides){
      const u=s*(L/2-.18)
      f(u,3.024,.224,.312,.766,.197,pick())
      eyes(f,u,3.134,.354,.08)
      scroll(f,u,2.917,.416,.111,dark)
    }
  }
}
