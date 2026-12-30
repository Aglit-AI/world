// El Portón, 5C35. Euan Canul et al. 2005 fig. 2, Taube et al. figs. 5 and 10.
// Side access, display surfaces and upper relief are interpretive reconstructions.
const id='viejogranarco',name='El Arco · 5C35',owner=4160,lat=20.671802,lon=-88.572637,angle=Math.PI-.085
const W=6.85,D=4.85,H=.42,toe=11,round=false,high=6.46,entry=4.3,axis=0
const grove=[[-7.65,5.6],[7.21,-6.26],[-6.31,-9.27],[6.34,13.6]]
const layout=[["G","El Arco",0.42,[["Paso abovedado",-2.15,-4.85,4.3,9.7],["Aposento oriental",-6.25,-2.65,4.1,5.3],["Taller de estuco",2.15,-2.65,4.1,5.3]],[[0,4.85,4.3,0],[0,-4.85,4.3,0],[-2.15,0,0,1.8],[2.15,0,0,1.8]]]]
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
    if(abs(x)<5.39&&z>-14&&z<23)return true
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
  // Set the sill at the higher approach. The plaza rises sharply behind the gate.
  const north=ground(...world(axis,toe)),south=ground(...world(0,-6.75))
  const Y=max(north,south),walk=[]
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
  // North is +z. The patolli surfaces commemorate the older cores under the gateway.
  deck(0,0,13.7,9.7,H,min(north,south)-Y-3,joint)
  finish(0,0,13.7,9.7)
  courses(0,0,13.7,9.7,min(north,south)-Y-.45,H,Math.ceil((abs(north-south)+.87)/.34))
  stairs(0,0,0,toe,D,8.46,north-Y,H,max(24,Math.ceil((Y+H-north)/.15)),.29)
  stairs(PI,0,0,6.75,D,4.35,south-Y,H,max(9,Math.ceil((Y+H-south)/.15)))
  path([[-4.15,10.93],[4.15,10.93],[4.15,23],[-4.15,23]])
  path([[-2.19,-6.7],[2.19,-6.7],[2.8,-13],[-1.78,-13]])
  for(const s of sides){
    // Semi-elliptical ashlar skin. Close the haunches in horizontal slices.
    const n=18
    for(let i=0;i<n;i++){
      const a=PI*i/n,b=a+PI/n
      const x1=s*(2.12+4.55*sin(a)),x2=s*(2.12+4.55*sin(b))
      const z1=4.58*cos(a),z2=4.58*cos(b)
      const t=Math.atan2(z2-z1,x2-x1),x=(x1+x2)/2,z=(z1+z2)/2,w=hypot(z2-z1,x2-x1)
      block(x,H+1.46,z,w+.104,3.05,.43,joint,t)
      hit(x,z,w+.104,.43,H,H+3,t)
      for(let j=0;j<8;j++){
        const shift=.241+rnd()*.047
        block(x-s*sin(t)*shift,H+.168+.336*j,z+s*cos(t)*shift,w+.035,.322,.164,pick(j===0?old:stone),t)
      }
      for(const [y,h,d,col] of [[2.73,.15,.85,light],[2.94,.27,.72,dark],[3.15,.17,.94,light]])
        block(x,H+y,z,w+.127,h,d,col,t)
      const mid=(a+b)/2,span=4.55*sin(mid)+.19
      block(s*(2+span/2),H+3.15,z,span,.49,z1-z2+.026,old[0])
      for(let j=0;j<4;j++){
        const len=span-j*.27
        if(len<.19)continue
        block(s*(2+len/2),H+3.48+j*.29,z,len,.292,z1-z2+.044,pick(old))
        for(let r=0;r<2;r++)block(s*(2+len-.2),H+3.52+j*.29,z+(r-.5)*(z1-z2)*.5,.48,.25+rnd()*.2,(z1-z2)*.53,pick())
      }
    }
    for(const q of sides){
      wall(s*2.36,q*2.78,.48,3.76,H,H+2.99)
      wall(s*3.68,q*2.82,2.7,.36,H,H+2.94)
    }
    wall(s*2.36,0,.52,1.88,H+2.35,H+3.11)
    for(let j=0;j<8;j++){
      const u=2.16-.223*j
      block(s*u,H+3+j*.298,0,.57,.31,9.3,joint)
      for(let m=0;m<11;m++)block(s*(u-.15),H+3+j*.298,(m-5)*.852,.42,.287,.837,pick(j%3?stone:old))
      block(s*(u+.44),H+3+j*.298,0,.82,.31,9.24,pick(old))
    }
    // Stuccoed ledges and a pair of recessed patolli panels.
    const w=s<0?3.5:1.6,d=s<0?2.1:3.55,h=s<0?.95:1.22
    const x=s*4.52,z=s<0?-1.41:0
    wall(x,z,w,d,H,H+h-.07)
    block(x,H+h-.04,z,w+.03,.08,d+.03,chalk)
    for(let i=0;i<48;i++){
      const a=i*PI/24,r=.48+.19*cos(4*a)
      block(x+r*cos(a),H+h+.004,z+r*sin(a),.052,.009,.062,shadow,a)
      if(i%2===0)block(x+r*.81*cos(a),H+h+.004,z+r*.81*sin(a),.027,.01,.14,shadow,a-PI/2)
    }
    if(s<0){
      wall(-4.42,1.97,2.34,.79,H,H+.46)
      for(let i=0;i<9;i++)block(-5.41+i*.247,H+.49,1.97,.239,.062,.78,i%3?red:chalk)
    }else for(let i=0;i<3;i++)drum(3.12,-1.37-i*.41,H,.17,.31+i*.12,i+1)
  }
  block(0,H+5.32,0,1.37,.32,9.47,joint)
  for(let i=-6;i<=6;i++)block(0,H+5.51,i*.733,1.49,.18,.716,pick())
  // Monster-mouth interpretation of the carved collapse, facing Sacbé 25.
  const mask=face(0,4.69,0)
  for(const s of sides){
    const x=s*2.32
    mask(x,3.77,0,1.41,1.47,.46,shadow)
    mask(x,3.77,.24,1.29,1.29,.17,pick())
    mask(x,3.77,.33,.91,.88,.14,dark)
    for(const [u,v,w,h] of [[-.35,0,.14,.81],[0,.34,.77,.15],[.3,.08,.15,.55],[.13,-.17,.46,.16],[0,-.04,.13,.29]])
      mask(x+s*u,3.77+v,.44,w,h,.2,chalk)
    for(let i=0;i<5;i++){
      const u=x+s*(.73+i*.202)
      mask(u,3.91-i*.14,-.08,.17,1.07-i*.11,.37,i%2?old[2]:stone[1])
      scroll(mask,u,3.51-i*.092,.13,.083,light)
    }
    for(let i=0;i<3;i++){
      mask(s*(.19+.36*i),5.18,.045,.34,.47,.39,light)
      mask(s*(.19+.36*i),4.82,.04,.247,.32,.28,chalk)
    }
    for(let j=0;j<5;j++)mask(s*2.31,.33+j*.49,.07,.47,.38,.23,pick())
  }
  mask(0,5.61,.01,2.53,.33,.73,stone[1])
  mask(0,5.89,.04,1.34,.29,.6,old[3])
}
