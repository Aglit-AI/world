// Columnata del Yugo · Chichén Viejo · 5C2 · https://www.asociaciontikal.com/wp-content/uploads/2017/01/87.03-Euan-Canul-en-PDF.pdf
// Restored state. Dimensions reconciled to the group plan, fine detail interpreted.
const id='viejoyugo',name='Columnata del Yugo',owner=4160,lat=20.6716092,lon=-88.5720067,angle=0.248
const W=16.65,D=5.4,H=2.38,toe=10.5,round=false,high=7.58,entry=13.46,axis=1.13
const grove=[[-17.68,5.7],[-13.1,9.15],[-17.52,-6.64],[12.97,8.83],[15.2,-8.74],[-6,-8.33]]
const layout=[["G","Columnata del Yugo",2.38,[["Aposento poniente",-9.75,-3.24,2.62,5.3],["Preparación",7.13,-3.24,2.62,5.3],["Sala de las trece columnas",-7.13,-3.24,14.26,5.3],["Terraza oeste",-16.65,-5.4,6.9,10.8],["Terraza este",9.75,-5.4,6.9,10.8],["Basamento",-16.65,-5.4,33.3,10.8]],[[0,5.4,13.46,0],[1.13,2.06,1.53,0],[-7.13,-0.47,0,1.56],[7.13,-0.47,0,1.56]]]]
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
    if((round?abs(x)<3.36&&abs(z)<16:abs(x)<10&&z>4&&z<18))return true
    return (round?hypot(x,z)<7.69:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02],[-6.72,6.72,-16.88,-5.39]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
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
  // Rounded lower corners and separate ashlar cornice around the sloping terrace.
  const R=1.39
  deck(0,0,2*W-R*2,2*D,H,-4,joint)
  for(const s of sides){
    deck((W-R/2)*s,0,R,D*2-R*2,H,-4,joint)
    for(const a of sides){
      drum(s*(W-R),a*(D-R),-3,R,H+3,10)
      walk.push((x,z)=>hypot(x-s*(W-R),z-a*(D-R))<=R?H:null)
    }
  }
  for(const [x,z,t,L] of [[0,D,0,W-R],[0,-D,PI,W-R],[W,0,-PI/2,D-R],[-W,0,PI/2,D-R]]){
    const f=face(x,z,t)
    for(let j=0;j<12;j++){
      const n=Math.ceil(2*L/(j===11?1.28:.78))+(j%2)
      for(let i=0;i<n;i++){
        const u=2*L*((i+.5)/n-.5)
        if(!t&&abs(u)<6.74)continue
        f(u,-.168-(11-j)*.334,.029+.031*(11-j),2*L/n-.015,.321,j===11?.59:.276,pick(j<6?old:stone))
      }
    }
  }
  finish(0,0,30.52,10.76)
  // Five broad treads. A continuous collision ramp follows the change in grade.
  stairs(0,0,0,toe,D,13.46,0,H,5,.24)
  for(let j=0;j<5;j++)for(let i=0;i<17;i++)
    block((i-8)*.786,H*(j+.5)/5,toe-j*1.02-.018,.768,H/5-.017,.087,pick())
  for(const s of sides){
    const x=s*7.94
    rubble(x,6.61,2.25,2.26,-1,H+.11)
    block(x,H-.76,6.61,2.38,.18,2.39,pick())
  }
  // Grade across the plaza differs sharply from one end of the steps to the other.
  // Keep the lowest riser horizontal and taper to the surveyed surface at the far edge.
  const end=16.9,half=6.73
  const slope=(x,z)=>min(1,max(0,(z-toe)/(end-toe)))*(ground(...world(x,end))-Y)
  const corner=(x,z)=>P(x,slope(x,z)+.023,z)
  for(let i=0;i<24;i++)for(let j=0;j<10;j++){
    const x=half*(i/12-1),b=x+half/12,z=toe+(end-toe)*j/10,d=z+(end-toe)/10
    const p=corner(x,z),q=corner(b,z),r=corner(b,d),s=corner(x,d)
    quad(p,s,r,q,pick(['#b69e7f','#c7b293','#bda787','#bea887']))
    if(!i||i===23){
      const a=i?b:x,top=corner(a,z),bottom=corner(a,d),u=P(a,ground(...world(a,z))-Y,z),v=P(a,ground(...world(a,d))-Y,d)
      quad(top,bottom,v,u,joint);quad(u,v,bottom,top,joint)
    }
  }
  hit(0,(end+toe)/2,half*2,end-toe,-7,6,0,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
  walk.push((x,z)=>abs(x)<=half&&z>=toe&&z<=end?slope(x,z):null)
  path([[-6.71,end],[6.71,end],[3.57,19.1],[-2.98,19.1]])
  // C-plan hall, six supports and an oval-backed pedestal in front, seven behind.
  wall(0,-3.01,19.5,.46,H,H+3.1)
  for(const s of sides){
    wall(9.52*s,-.59,.46,5.3,H,H+3.09)
    wall(8.45*s,1.84,2.59,.44,H,H+2.99)
    row(-2.84,1.82,s*7.13,[[-.47,1.56]],true,.26,3.01)
    table(s*8.4,-2.05,s>0)
    rubble(8.31*s,1.05,1.48,.61,H,.386)
    for(let j=0;j<6;j++)block(8.31*s+(j-2.5)*.21,H+.476,1.05,.208,.065,.5,j%2?red:jade)
  }
  for(const z of [-1.64,1.37]){
    for(let i=-3;i<=3;i++){
      if(z>0&&!i)continue
      const x=i*2.09
      // Taube et al. p. 26 describes rectangular supports.
      block(x,H+.111,z,.664,.222,.634,light)
      hit(x,z,.606,.546,H,H+2.8)
      for(let j=0;j<6;j++)block(x,H+.422+j*.394,z,.573,.402,.501,pick())
      block(x,H+2.689,z,.66,.232,.66,pick())
      for(let j=0;j<3;j++)block(x,H+2.3+j*.076,z,.61,.067,.549,pick(old))
    }
    block(0,H+2.972,z,19.4,.344,.344,'#61472f')
  }
  drum(0,1.134,H,.526,.632,3)
  wall(0,1.673,1.047,1.052,H,H+.62)
  block(0,H+.682,1.61,1.12,.105,1.28,light)
  // Limestone fragment study displayed on the pedestal.
  for(let j=0;j<12;j++){
    const a=.24+j*.178
    block(.33*cos(a),H+.821,1.58+.29*sin(a),.167,.168,.084,pick(),a)
    block(.411*cos(a),H+.837,1.58+.382*sin(a),.027,.052,.075,j%3?shadow:red,a)
  }
  // Split-palm thatch over exposed poles with layered eaves.
  for(let i=-16;i<=16;i++)block(i*.603,H+3.22,-.57,.109,.156,6.12,'#735535')
  for(const s of sides)for(let j=0;j<14;j++){
    const d=.22*j,z=-.59+s*d,h=H+4.91-.53*d
    block(0,h,z,20.2,.227,.306,'#8b683c')
    for(let i=0;i<39;i++){
      const x=(i-19)*.515
      block(x,h+.086,z,.514,.119,.327,pick(['#9b7849','#a67f49','#876841','#b79258']))
      if(j===13)for(let a=0;a<4;a++)block(x+(a-1.5)*.125,h-.106,z+s*.151,.12,.31+rnd()*.27,.109,pick(['#926635','#b28e54','#a47c48']))
    }
  }
  for(let i=0;i<25;i++){
    const y=H+3.23+i*.07
    for(const s of sides)block(9.54*s,y,-.59,.171,.081,6.02-i*.24,'#835f3e')
  }
  hit(0,-.59,20.1,6.19,H+3.11,H+4.99)
}
