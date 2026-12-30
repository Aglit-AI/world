// Templo del Tambor · 5C1 · https://www.mesoweb.com/publications/ISG/InitialSeriesGroup.med.pdf
// Grid from Euán Fig 3. Reconstructed volumes, side bay uses and furnishings interpreted.
const id='viejotambor',name='Templo del Tambor',owner=4160,lat=20.67168825,lon=-88.57222303,angle=1.819
const W=6,D=4.75,H=1.17,toe=7.65,round=false,high=6.71,entry=3.23,axis=0
const grove=[[-7.84,6.18],[-6.29,10.35],[7.47,6.92],[7.82,10.91],[-9.48,2.21]]
const layout=[["G","Templo del Tambor",1.17,[["Sala del tambor",-5.23,0.05,10.46,3.77],["Cámara de fondo",-2.21,-3.82,4.42,3.87],["Aposento norte",-5.23,-3.82,3.02,3.87],["Cuarto de preparación",2.21,-3.82,3.02,3.87],["Basamento",-6,-4.75,12,9.5]],[[0,4.75,3.23,0],[0,3.82,2.27,0],[0,0.05,1.63,0],[-2.21,-1.81,0,1.48],[2.21,-1.81,0,1.48]]]]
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
    if(abs(x)<3.55&&z>4&&z<18)return true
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
      return abs(u)<=w/2&&v<=from+.001&&v>=to-.001?level(v):null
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
  function approach(t,x,z,to,width,run){
    const from=to+run,c=cos(t),s=sin(t)
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const lo=ground(...world(...at(0,from)))-Y
    stairs(t,x,z,from,to,width,lo,H,max(4,Math.ceil(abs(H-lo)/.161)),.19)
    const r=width/2
    path([at(-r,from),at(r,from),at(r+.34,from+3.4),at(-r-.34,from+3.4)])
  }
  deck(0,0,12,9.5,H,-5,joint)
  finish(0,0,12,9.5)
  courses(0,0,12,9.5,-1.58,H,9,.035)
  approach(0,0,0,D,3.23,2.9)
  for(const s of sides){
    wall(s*5.23,0,.46,7.94,H,H+2.91)
    row(-3.82,.05,s*2.21,[[-1.81,1.48]],true,.258,2.74)
    table(s*3.74,-3.073,s>0)
    rubble(s*3.77,-.652,1.81,.491,H,.33)
    rubble(s*4.45,1.693,.73,2.3,H,.442)
    for(let j=0;j<10;j++)block(s*4.45,H+.563,.756+j*.211,.64,.051,.196,j%3?light:jade)
  }
  row(-5.23,5.23,3.82,[[0,2.27]],false,.48,2.87)
  row(-5.23,5.23,.05,[[0,1.63]],false,.418,2.87)
  wall(0,-3.82,10.47,.47,H,H+2.88)
  for(const z of [.05,3.82]){
    block(0,H+2.44,z,3.27,.196,.605,'#614129')
    for(const s of sides){
      block(s*1.429,H+2.64,z,.28,.193,.623,pick(old))
      for(let j=0;j<7;j++)block(s*(z>1?1.31:.975),H+.166+j*.331,z+.245,.306,.317,.074,light)
    }
  }
  // A paired ceramic vessel on the floor along the rear wall (Taube et al., fig. 13a).
  const clay=['#95623d','#ac7951','#996241','#b38356']
  for(const x of [-.067,.067]){
    const ring=(a,y,r)=>P(x+r*cos(a),H+.026+y,-3.385+r*sin(a))
    const prof=[[0,.037],[.071,.037],[.092,.057],[.128,.066],[.153,.053],[.171,.034],[.226,.049],[.235,.058],[.241,.051],[.227,.04],[.178,.026]]
    for(let j=1;j<prof.length;j++)for(let i=0;i<24;i++){
      const a=i*PI/12,b=(i+1)*PI/12
      quad(ring(a,...prof[j-1]),ring(a,...prof[j]),ring(b,...prof[j]),ring(b,...prof[j-1]),j>8?shadow:pick(clay))
    }
  }
  block(0,H+.037,-3.385,.168,.022,.056,'#96613e')
  // Hipped palm roof. Woven layers follow each changing ridge length.
  for(let i=-4;i<=4;i++)block(1.19*i,H+2.96,0,.165,.201,8.89,'#65472d')
  for(let j=0;j<17;j++){
    const d=4.55-j*.265,w=5.98-j*.244,h=H+3.079+j*.137
    block(0,h,0,2*w,.169,2*d,'#88603c')
    for(const s of sides){
      for(let i=0;i<26;i++){
        const u=(i+.5)/13-1
        block(u*w,h+.041,s*d,w/13,.195,.364,pick(['#a7804a','#b08b56','#9b7140']))
        block(w*s,h+.037,u*d,.305,.195,d/13,pick(['#947044','#a77e48','#91633e']))
      }
    }
  }
  block(0,H+5.426,0,4.01,.206,.85,'#926a41')
  hit(0,0,11.86,8.88,H+2.86,H+5.52)
  // Detached altar 5C1a west of the building. Leave clear paths either side.
  const ax=1.49,az=16.2,base=ground(...world(ax,az))-Y
  rubble(ax,az,2.24,2,base-.194,.669)
  block(ax,base+.535,az,2.28,.135,2.05,light)
  hit(ax,az,2.28,2.05,base+.447,base+.606)
}
