// Portal de las Columnas Atlantes · 5C15 · J. F. Osorio 2004 fig 2 and pp. 1007–1008.
// https://www.mesoweb.com/Simposio/pdf/17/Osorio.2004.pdf
// Restored volumes. Partitions, uses, colors and relief sequence interpreted.
const id='viejoatlantes',name='Portal de las Columnas Atlantes',owner=4160,lat=20.67063887,lon=-88.57205387,angle=-1.2617963267948966
const W=18.5,D=3.5,H=.6,toe=5.98,round=false,high=H+4.38+.159/2,entry=4.7,axis=-13
const grove=[[-20,1],[-15,8],[-8,8],[1,7],[11,6],[-21,-7]]
const layout=[["G","Portal de las Columnas Atlantes",0.6,[["Pórtico de los atlantes",-18.5,-3.5,8.3,7],["Vestidor",-10.2,-3.5,4.3,7],["Cámara de pigmentos",-5.9,-3.5,4.1,7],["Cuarto de servicio",-1.8,-3.5,4.6,7],["Sala oriental",2.8,-3.5,5.9,7],["Aposento norte",8.7,-3.5,4.3,7],["Almacén de maíz",13,-3.5,5.5,7],["Pórtico del patio",-11.15,-15.5,2.95,12],["Sala de los escudos",-15,-15.5,3.85,6],["Sala de ofrendas",-15,-9.5,3.85,6],["Cuarto de los vasos",-18.5,-15.5,3.5,6],["Cámara privada",-18.5,-9.5,3.5,6]],[[-13,3.5,1.9,0],[5.8,3.5,2.2,0],[-18.5,-12.5,0,1.95],[-10.2,0,0,1.46],[-5.9,0,0,1.46],[-1.8,0,0,1.46],[2.8,0,0,1.46],[8.7,0,0,1.46],[13,0,0,1.46],[5.8,-3.5,2.2,0],[-13,-3.5,1.55,0],[-13,-9.5,1.55,0],[-16.75,-9.5,1.55,0],[-15,-12.5,0,1.52],[-15,-6.5,0,1.52],[-11.15,-12.5,0,1.52],[-11.15,-6.5,0,1.52]]]]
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
  const ring=[world(-W,-15.5),world(-8.2,-15.5),world(-8.2,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D+123.6,lift:0,part:false}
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
    if((x< -8.1&&x>=-18.6&&z< -3.4&&z>=-15.6)||(abs(x-axis)<3.4||abs(x-5.8)<2)&&z>3&&z<12)return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02],[-18.48,-8.22,3.48,15.48]])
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
  deck(0,0,37,7,H,-5,joint)
  deck(-13.35,-9.5,10.3,12,H,-5,joint)
  finish(0,0,37,7)
  finish(-13.35,-9.5,10.3,12)
  approach(0,-13,0,3.5,5.67,2.48)
  approach(0,5.8,0,3.5,3.42,2.48)
  approach(PI,5.8,0,3.5,3.42,2.22)
  approach(PI/2,0,-12.5,18.5,3.9,2.28)
  approach(-PI/2,0,-10, -8.2,3.32,2.48)
  // Two entrances on the east, southern access to the cross wing.
  row(-18.5,18.5,3.26,[[-13,5.27],[5.8,2.2]],false,.48)
  row(-18.5,18.5,-3.26,[[-13,1.55],[5.8,2.2]],false,.48)
  wall(18.28,0,.44,6.51,H,H+3.4)
  row(-15.5,3.4,-18.27,[[-12.5,3.87]],true,.46)
  for(const x of [-10.2,-5.9,-1.8,2.8,8.7,13])row(-3.27,3.27,x,[[0,1.46]],true,.45)
  for(const x of [-15,-11.15])row(-15.5,-3.5,x,[[-12.5,1.52],[-6.5,1.52]],true,.44)
  row(-18.5,-11.15,-9.5,[[-16.75,1.55],[-13,1.55]],false,.47)
  wall(-13.35,-15.28,10.3,.44,H,H+3.45)
  for(const s of sides){
    bearer(-13+s*1.43,2.86)
    drum(-18,-12.5+s*1.37,H,.28,2.85,6)
  }
  block(-13,H+2.96,3,5.57,.25,.78,'#503321')
  block(-18,H+2.89,-12.5,.69,.23,4.34,'#503321')
  for(const [i,z] of [-14.71,-12.41,-11.21,-8.79,-6.62,-4.29].entries()){
    wall(-8.64,z,.58,.59,H,H+3.22)
    const f=face(-8.32,z,-PI/2)
    f(0,1.17,.057,.32,.88,.104,light)
    f(0,1.81,.072,.311,.32,.132,pick())
    eyes(f,0,1.84,.164,.061)
    f(0,1.05,.106,.455,.166,.132,i%2?red:jade)
    for(const s of sides){
      f(s*.116,.476,.061,.12,.56,.103,light)
      f(s*.199,1.389,.066,.092,.34,.131,pick())
    }
    for(let j=-2;j<=2;j++)f(.093*j,2.13,.12,.078,.39-.061*abs(j),.146,j%2?light:jade)
  }
  vault(0,0,37,7,false)
  vault(-13.35,-9.5,10.3,12,true)
  for(const [j,x] of [-8,-3.84,.5,4.24,10.83,15.58].entries()){
    table(x,2.48,j%2)
    if(j!==3)rubble(x,-2.46,2.03,.73,H,.39)
  }
  for(const x of [-17.22,-12.44])for(const z of [-14.46,-4.4]){
    if(x> -15&&z> -5)rubble(-14.36,z,.56,1.08,H,.43)
    else table(x,z,x< -15)
  }
  // Shield and radiating spear relief framed by the southern masonry.
  const f=face(-18.55,-6.6,PI/2)
  for(const y of [1.46,1.97])for(let j=-1;j<=1;j++)f(.659*j,y,.07,.643,.49,.151,pick())
  for(const s of sides)for(let j=0;j<12;j++)
    f((j-5.5)*.137,1.71+s*(j-5.5)*.069,.169,.156,.061,.073,light)
  for(let j=0;j<24;j++)f(.294*cos(j*PI/12),1.71+.294*sin(j*PI/12),.214,.084,.083,.122,pick())
  eyes(f,0,1.788,.247,.089)
  f(0,1.608,.282,.295,.052,.092,light)
  for(const [x,z,t,n] of [[0,3.5,0,37],[-18.5,-6,PI/2,19],[-8.2,-9.5,-PI/2,12],[4.15,-3.5,PI,28]]){
    const g=face(x,z,t)
    for(const h of [3.09,3.29,4.21,4.38])g(0,h,0,n,.159,.46,pick())
    for(let j=0;j<n;j++){
      const a=j+.5-n/2
      g(a,3.75,-.039,.973,.784,.341,pick(old))
      g(a,3.75,.193,.28,.38,.146,pick())
      eyes(g,a,3.844,.284,.061)
      for(const s of sides)for(let i=0;i<4;i++)
        g(a+s*(.188+.073*i),3.702+.057*i,.187,.058,.28+.051*i,.141,i%3?light:jade)
    }
  }
}
