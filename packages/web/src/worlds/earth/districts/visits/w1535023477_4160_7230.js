// Casa de los Monos · © OpenStreetMap contributors https://www.openstreetmap.org/way/1535023477
// https://www.asociaciontikal.com/wp-content/uploads/2017/01/34.06_-_Schmidt_y_Rocio.pdf
// Restored volume. Roof circulation, doorway headroom, fragment details and room functions interpreted.
const id='w1535023477',name='Casa de los Monos',owner=4160,lat=20.670978075,lon=-88.572584975,angle=-1.263
const W=18.65,D=3.37,H=.14,toe=4.32,round=false,high=4.69,entry=1.82,axis=5.25
// Clear corridor shared by the approach stair and the outer capitals.
const leftEdge=-4.94+4*2.35+.33,rightEdge=axis+entry/2,opening=(leftEdge+rightEdge)/2,clearWidth=rightEdge-leftEdge
const grove=[[-18.8,5.73],[-14.5,-6],[-4.77,5.18],[10.13,6.3],[15.76,6.28],[19.88,2.73],[17,-6.3]]
const layout=[["G","Galería de los Monos",0.14,[["Cuarto 1 · Vestíbulo sur",-18,-2.72,3.4,5.44],["Cuarto 2 · Aposento",-14.6,-2.72,3,5.44],["Cuarto 3 · Fogón",-11.6,-2.72,3.2,5.44],["Galería anterior",-8.4,0.05,26.4,2.68],["Galería interior",-8.4,-2.72,26.4,2.77],["Chultún",-16.25,4.4,3.9,3.9],["Zócalo",-18.65,-3.37,37.3,6.74]],[[opening,2.43,clearWidth,0],[-8.4,0,0,1.3],[-11.6,1.18,0,1.3],[-14.6,0,0,1.3],[-17.7,0,0,1.43],[-17.7,1.65,0,1.12],[-17.7,-1.65,0,1.12],[-5,-4.31,0,1.7]]],["R","Cubierta",4.69,[["Descanso",4.7,-5.14,2,2.45],["Azotea",-18,-2.73,36,5.46]],[[4.7,-4.31,0,1.7]]]]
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
  const [dx,dz]=world(opening,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:clearWidth,length:Math.min(2*W,7),primary:true}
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
    const [x,z]=local(a,b),dy=y+state.ground(...world(axis,toe))-state.Y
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
    if(abs(x)>33||abs(z)>24)return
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
    if((abs(x+14.3)<2.1&&abs(z-6.35)<2.1)||(x>=-5&&x<6.7&&z< -3&&z> -5.2)||(x< -18&&x> -32&&abs(z)<2.65))return true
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
    if(z>3.4&&z<14&&x> -7&&x<16)return false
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
      if(h===H&&(abs(b+4.31)<=.83&&a>=-5&&a<=4.7))return null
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
  const southGrade=ground(...world(-28.25,0))-Y
  const footing=min(-2,southGrade-1,ground(...world(-W,0))-Y-1)
  deck(0,0,2*W,2*D,H,footing,joint)
  if(footing< -2)courses(0,0,2*W,2*D,footing,-.32,Math.ceil((-footing-.32)/.44),.04)
  finish(0,0,2*W,2*D)
  courses(0,0,2*W,2*D,-.32,H,2)
  stairs(0,axis,0,toe,D,entry,0,H,2)
  // Carry the approach across the slope along the south edge of the plaza.
  const risers=max(12,Math.ceil(abs(H-southGrade)/.174))
  stairs(PI/2,0,0,28.25,W,4.52,southGrade,H,risers,.26)
  path([[axis-1.15,toe],[axis+1.15,toe],[axis+1.56,13],[axis-1.48,13]])
  path([[-11.54,8.43],[-9.72,8.31],[axis,11.4],[axis,12.95]])
  path([[-32,-1.78],[-28.25,-1.78],[-28.25,1.78],[-32,1.78]])
  // Three transverse rooms, including the late offset fire-room doorway.
  row(-18,18,-2.46,[],false,.53,2.18)
  row(-18,-8.4,2.46,[],false,.53,2.18)
  row(15.39,18,2.46,[],false,.53,2.18)
  for(const [x,gaps] of [[-17.7,[[-1.65,1.12],[0,1.43],[1.65,1.12]]],[-14.6,[[0,1.3]]],[-11.6,[[1.18,1.3]]],[-8.4,[[0,1.3]]],[17.71,[]]])
    row(-2.46,2.46,x,gaps,true,.48,2.46)
  rubble(-13.1,-1.73,2.08,.76,H,.42)
  rubble(-9.53,-1.69,1.33,.85,H,.35)
  for(let i=0;i<9;i++)block(-10.68+.345*cos(i*.698),H+.115,-.756+.345*sin(i*.698),.24,.236,.18,pick(old),i*.698)
  block(-10.68,H+.04,-.756,.58,.067,.58,dark)
  // Two rows, nine outer shafts and ten inner supports, capitals under the timber.
  for(const [n,z,start] of [[9,2.43,-4.94],[10,.06,-5.69]]){
    for(let i=0;i<n;i++){
      const x=start+i*(n===9?2.35:2.272)
      drum(x,z,H,.225,1.6,4)
      block(x,H+1.775,z,.66,.35,.647,pick())
      hit(x,z,.61,.61,H+1.6,H+1.95)
    }
    block(4.78,H+2.091,z,25.67,.282,.483,'#553b2b')
    hit(4.78,z,25.67,.48,H+1.95,H+2.232)
  }
  // Corbels close the two runs of vaults above the gallery.
  for(const z of [-1.18,1.24])for(const s of sides)for(let j=0;j<6;j++){
    const w=.26+j*.171
    block(4.68,H+2.363+j*.259,z+s*(1.21-w/2),26.24,.264,w,pick())
  }
  for(const x of [-16.14,-13.1,-10])for(const s of sides)for(let j=0;j<6;j++){
    const w=.32+j*.219
    block(x+s*(1.5-w/2),H+2.57+j*.23,0,w,.234,4.93,pick())
  }
  deck(0,0,36,5.46,4.69,H+3.92,pick())
  stairs(PI/2,0,-4.31,5,-4.7,1.66,ground(...world(-5,-4.31))-Y,4.69,24,.105)
  deck(5.7,-3.93,2,2.42,4.69,-.47,joint)
  courses(5.7,-3.93,2,2.42,-.2,4.69,14)
  // Six lord panels alternating with ten bird-and-monkey panels.
  for(const [x,z,t,n,L] of [[0,2.73,0,7,36],[0,-2.73,PI,7,36],[-18,0,PI/2,1,5.46],[18,0,-PI/2,1,5.46]]){
    const f=face(x,z,t)
    for(const [h,b,d] of [[2.14,.135,.34],[2.327,.235,.436],[2.53,.175,.32],[3.867,.14,.38],[4.08,.285,.47],[4.39,.313,.35]])
      f(0,h,0,L+.14,b,d,pick())
    for(let i=0;i<n;i++){
      const u=(i+.5)*L/n-L/2
      f(u,3.196,-.12,L/n-.02,1.19,.308,pick(old))
      for(let j=-7;j<=7;j++)for(let k=0;k<3;k++)
        f(u+j*.326,2.81+k*.389,.045,.317,.378,.056,pick())
      const lord=n===7&&i%2===1
      f(u,3.18,.151,.494,.564,.19,shadow)
      f(u,3.397,.297,.35,.313,.234,light)
      eyes(f,u,3.43,.434,.074)
      for(const s of sides){
        f(u+s*.334,2.881,.255,.483,.172,.279,pick(old))
        f(u+s*.254,3.162,.317,.102,.358,.143,chalk)
        for(let j=0;j<18;j++){
          const v=.48+j*.103
          f(u+s*v,3.18+.24*sin(v*4),.146,.148,.113,.157,pick(old))
          if(j%3===0)f(u+s*v,3.37+.24*sin(v*4),.206,.098,.18,.119,pick())
        }
        scroll(f,u+s*1.25,3.194,.249,.207,chalk)
        for(let j=0;j<5;j++)f(u+s*(.05+j*.082),3.637-j*.02,.284,.064,lord?.297:.119,.17,pick())
      }
      for(const h of [2.324,4.084])for(const s of sides){
        const a=u+1.26*s
        f(a,h,.33,.284,.264,.227,pick(old))
        eyes(f,a,h+.035,.47,.063)
        f(a,h-.073,.509,.172,.094,.135,light)
        scroll(f,a+.203*s,h,.365,.105,shadow)
      }
    }
    for(const s of sides)for(const h of [2.93,3.465]){
      f(s*(L/2-.284),h,.243,.524,.504,.312,pick(old))
      eyes(f,s*(L/2-.284),h+.044,.432,.118)
      f(s*(L/2-.284),h-.08,.531,.125,.224,.238,light)
    }
  }
  // Circular catchment with channels leading to the narrow chultún mouth.
  const cx=-14.3,cz=6.35,base=ground(...world(cx,cz))-Y
  drum(cx,cz,base-.34,1.93,.84,3)
  walk.push((x,z)=>hypot(x-cx,z-cz)<=1.93?base+.53:null)
  stairs(0,cx,cz,3.24,1.85,1.42,ground(...world(cx,cz+3.24))-Y,base+.53,5)
  for(let i=0;i<24;i++){
    const at=(j,r,y)=>P(cx+r*cos(j*PI/12),base+y,cz+r*sin(j*PI/12))
    const col=pick()
    quad(at(i,1.93,.6),at(i,.2,.51),at(i+1,.2,.51),at(i+1,1.93,.6),col)
    quad(at(i,1.93,.6),at(i+1,1.93,.6),at(i+1,.2,.51),at(i,.2,.51),col)
    tri(P(cx,base+.518,cz),at(i+1,.201,.518),at(i,.201,.518),shadow)
  }
}
