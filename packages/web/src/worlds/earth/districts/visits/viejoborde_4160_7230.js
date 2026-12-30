// Western southern-wall gallery below 5C7. See Taube et al. Fig. 5, Pérez 2010 Fig. 201.
// Sources use different numbering south of the Moon house. Local visit name follows position.
// Domestic uses, wall elevations, passages and flat roof interpreted.
const id='viejoborde',name='Galería de la Muralla Sur',owner=4160,lat=20.6706785,lon=-88.57259,angle=Math.PI+.222
const W=11.6,D=2.13,H=.66,toe=4.01,round=false,high=3.86,entry=1.85,axis=-1.07
const grove=[[-12.86,4.17],[-6.79,7.58],[4.22,7.13],[-9.36,-5.2],[3.18,-4.21],[11.57,-6.43]]
const layout=[["G","Galería de la Muralla Sur",0.66,[["Aposento oriental",-11.6,-2.13,3.41,4.26],["Galería de columnas",-8.19,-2.13,12.42,4.26],["Cuarto de servicio",4.23,-2.13,3.02,4.26],["Paso de la muralla",7.25,-2.13,4.35,4.26]],[[-1.07,2.13,1.85,0],[8.64,2.13,1.83,0],[8.64,-2.13,2.02,0],[-8.19,-0.15,0,1.47],[4.23,-0.15,0,1.55],[7.25,-0.15,0,1.54]]]]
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
    if(abs(x)<W+.36&&z>0&&z<7.04||abs(x-8.64)<1.49&&z>-9&&z<0)return true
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
  const Y=max(ground(...world(axis,toe)),ground(...world(8.64,3.7)),ground(...world(8.64,-5.24))),walk=[]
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
    // Short, irregular reclaimed blocks with broken vertical joints.
    const L=max(w,d),m=Math.ceil((hi-lo)/.287),dy=(hi-lo)/m
    for(let j=0;j<m;j++){
      let edge=-L/2
      while(edge<L/2-.005){
        let next=min(L/2,edge+.247+rnd()*.539)
        if(L/2-next<.185)next=L/2
        const u=(edge+next)/2,len=next-edge-.019,lip=.028+rnd()*.066
        block(x+(w>d?u:0),lo+(j+.5)*dy,z+(w>d?0:u),w>d?len:w+lip,dy-.022,w>d?d+lip:len,pick(rnd()<.23?old:face))
        edge=next
      }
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
  function approach(t,x,z,to,width,run){
    const from=to+run,c=cos(t),s=sin(t)
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const lo=ground(...world(...at(0,from)))-Y
    stairs(t,x,z,from,to,width,lo,H,max(4,Math.ceil(abs(H-lo)/.161)),.19)
    const r=width/2
    path([at(-r,from),at(r,from),at(r+.34,from+3.4),at(-r-.34,from+3.4)])
  }
  function bench(x,z,w,d,tint=red){
    wall(x,z,w,d,H,H+.432,old)
    block(x,H+.472,z,w+.072,.087,d+.073,light)
    const n=Math.ceil(max(w,d)/.149)
    for(let j=0;j<n;j++){
      const f=(j+.5)/n-.5
      block(x+(w>d?w*f:0),H+.527,z+(w>d?0:d*f),w>d?w/n-.005:w-.06,.029,w>d?d-.06:d/n-.005,j%7<2?tint:chalk)
    }
  }
  function pot(x,z,y,r,pigment){
    const ring=(j,a)=>P(x+j[0]*r*cos(a),y+j[1]*r,z+j[0]*r*sin(a))
    const profile=[[.59,0],[.96,.48],[1,1.09],[.52,1.56],[.51,1.91],[.65,1.98],[.45,2.02],[.41,1.52]]
    for(let j=1;j<profile.length;j++)for(let i=0;i<14;i++){
      const a=i*PI/7,b=a+PI/7
      quad(ring(profile[j-1],a),ring(profile[j],a),ring(profile[j],b),ring(profile[j-1],b),j===7?dark:j===5?light:pigment)
    }
    for(const s of sides)for(let j=0;j<8;j++){
      const a=j*PI/7
      block(x+s*r*(.69+.29*sin(a)),y+r*(1.48+.36*cos(a)),z,.18*r,.21*r,.21*r,pigment)
    }
  }
  function coping(x,z,w,d,h){
    block(x,H+h,z,w,.206,d,pick())
    hit(x,z,w,d,H+h-.1,H+h+.11)
    for(const a of sides){
      const n=Math.ceil(w/.575)
      for(let j=0;j<n;j++)block(x+w*((j+.5)/n-.5),H+h-.043,z+a*d/2,w/n-.013,.181,.181,pick(j%3?stone:old))
      block(x,H+h-.209,z+a*(d/2-.087),w+.068,.123,.208,light)
    }
  }
  function reclaimed(x,z,h){
    const f=face(x,z,0)
    f(0,h,0,.59,.321,.117,pick(old))
    for(const s of sides)scroll(f,s*.134,h,.081,.11,light)
  }
  function base(){
    deck(0,0,2*W,2*D,H,-8,joint)
    finish(0,0,2*W,2*D)
    courses(0,0,2*W,2*D,-3.7,H,12,.02)
  }
  // Preserve the seven supports and the break in the outer wall below the Owl house.
  base()
  approach(0,axis,0,D,entry,toe-D)
  approach(0,8.64,0,D,1.83,1.57)
  approach(PI,8.64,0,D,2.02,3.11)
  row(-W,W,-1.86,[[8.64,2.02]],false,.54,2.82)
  for(const s of sides)wall(s*11.38,0,.44,3.84,H,H+2.82)
  for(const [x,w] of [[-8.19,1.47],[4.23,1.55],[7.25,1.54]]){
    row(-1.66,x===7.25?.91:1.61,x,[[-.15,w]],true,.352,2.82)
    for(let j=0;j<3;j++)for(const a of sides)
      block(x,H+2.06+j*.103,-.15+a*(w/2-.042-.05*j),.409,.104,.149,pick())
  }
  wall(-9.89,1.73,3.12,.32,H,H+2.82)
  // Slatted service screen behind the porch, with a continuous upper light.
  wall(5.72,1.761,2.74,.26,H,H+.62)
  for(let j=0;j<17;j++)block(4.46+j*.16,H+1.39,1.767,.098,1.62,.112,j%4?'#8c603c':'#5e452c')
  hit(5.72,1.76,2.7,.16,H+.61,H+2.2)
  for(const h of [.77,1.91,2.16])block(5.72,H+h,1.836,2.77,.076,.107,'#65422f')
  for(const x of [-7.35,-4.84,-2.33,.19,2.7,7.16,10.12]){
    drum(x,1.274,H,.31,.17,1)
    drum(x,1.274,H+.17,.239,1.796,5)
    drum(x,1.274,H+1.966,.268,.18,1)
    block(x,H+2.24,1.274,.642,.211,.622,light)
    block(x,H+2.386,1.274,.537,.097,.524,old[2])
    for(let j=0;j<4;j++)block(x+(j-1.5)*.129,H+2.237,1.594,.098,.091,.026,j%2?red:jade)
  }
  block(0,H+2.582,1.274,23.4,.31,.535,'#5c412b')
  for(let j=0;j<39;j++){
    const x=(j-19)*.592
    block(x,H+2.765,0,.161,.175,4.77,'#64432e')
    block(x,H+2.765,2.39,.114,.127,.034,'#8b6042')
  }
  coping(0,0,23.54,4.62,2.967)
  for(const s of sides){
    const f=face(0,s*2.336,s>0?0:PI)
    for(let j=0;j<31;j++){
      const u=(j-15)*.74
      f(u,3.096,0,.729,.138,.164,pick())
      f(u,3.095,.091,.385,.079,.041,j%5?old[1]:red)
    }
  }
  // Sleeping platform, jars, cloth folds, and a recessed shelf below the long bench.
  bench(-10.62,-.072,.91,2.49,jade)
  for(let j=0;j<7;j++)block(-10.62,H+.597,-.998+j*.063,.784,.104,.057,j%2?light:red)
  bench(-9.34,-1.273,1.64,.472)
  pot(-9.37,-1.28,H+.552,.164,old[3])
  for(const x of [-7.41,-5.78,-4.14,-2.51])wall(x,-1.21,.291,.62,H,H+.429,old)
  block(-4.96,H+.485,-1.21,5.27,.134,.706,light)
  hit(-4.96,-1.21,5.27,.706,H+.42,H+.552)
  for(let i=0;i<25;i++)block(-7.38+i*.201,H+.57,-1.21,.196,.034,.589,i%6<2?red:chalk)
  for(const x of [-6.58,-4.96,-3.34])pot(x,-1.12,H+.021,.159,old[0])
  table(1.92,-1.18,1)
  bench(5.72,-1.23,2.42,.58,red)
  for(let j=0;j<4;j++)pot(4.91+j*.516,-1.228,H+.559,.194+j*.016,j%2?red:old[1])
  for(let j=0;j<3;j++)pot(6.34-j*.587,.991,H+.025,.247,old[1])
  for(const x of [-10.72,-9.26])reclaimed(x,1.84,1.933)
  for(let j=0;j<4;j++){
    const x=-12.42-j*1.69
    const y=ground(...world(x,-1.9))-Y
    rubble(x,-1.9,1.674,.706,y-.39,.978+rnd()*.39)
  }
  path([[-9,4.94],[6.81,4.94],[6.81,6.48],[-9,6.48]])
  path([[6.69,3.92],[8.11,3.92],[8.11,6.41],[6.69,6.41]])
}
