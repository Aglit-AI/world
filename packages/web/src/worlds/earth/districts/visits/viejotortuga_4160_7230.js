// Plataforma de la Tortuga · Chichén Viejo · 5C17 · https://www.arquitecturamexicana.mx/lectura/chichen-viejo-yucatan
// Restored state. Dimensions reconciled to the group plan, fine detail interpreted.
const id='viejotortuga',name='Plataforma de la Tortuga',owner=4160,lat=20.6714962,lon=-88.5723465,angle=1.847
const W=7.22,D=7.22,H=1.24,toe=10.06,round=true,high=2.51,entry=5.52,axis=1.57
const grove=[[-10.46,2],[-8.89,-6.4],[10.7,5.16],[11.5,-1.3],[-8.8,9.6],[7.8,-9.1]]
const layout=[["G","Altar de la Tortuga",1.24,[["Caparazón",-7.22,-7.22,14.44,14.44]],[[1.57,6.78,1.94,0],[1.57,-6.78,1.94,0]]]]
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
  const ring=circle(W).map(([x,z])=>world(x,z))
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(W):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>W)return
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-6.72,6.72,-2.62,2.62],[-3.55,3.55,-6.25,6.25]])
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
  // The calcareous fill and the radial retaining wall stop behind each flight.
  const rim=(a,y,r)=>P(r*cos(a),y,r*sin(a))
  const top=r=>H+.258*max(0,1-r*r/(W*W))
  const earth=['#96876a','#a79672','#b1a17f','#afa080','#a09976']
  for(let j=0;j<11;j++){
    const r=W*j/11,b=W*(j+1)/11
    for(let i=0;i<72;i++){
      const a=PI*i/36,c=a+PI/36
      if(j===0)tri(rim(a,top(r),r),rim(c,top(b),b),rim(a,top(b),b),pick(earth))
      else quad(rim(a,top(r),r),rim(c,top(r),r),rim(c,top(b),b),rim(a,top(b),b),pick(earth))
    }
  }
  for(let j=0;j<11;j++){
    const count=68+j%3,n=2*PI/count,h=H-.348*j
    for(let i=0;i<count;i++){
      const a=n*(i+(j%2)*.5),r=W+.033*j+.042*rnd()
      if(abs(W*cos(a))<2.89)continue
      block(r*cos(a),h-.172,r*sin(a),.524,.338,n*r-.016,pick(j?old:stone),a)
    }
  }
  for(let j=-16;j<=16;j++){
    const z=j*.41,w=Math.sqrt(W*W-z*z)
    hit(0,z,2*w,.41,-4,H)
  }
  walk.push((x,z)=>hypot(x,z)<=W&&abs(z)<=6.78?top(hypot(x,z)):null)
  // Worn stone carved in the round. Each ring has an independent centre and cross section.
  function carving(s,x,sections,colors){
    const pt=(a,[z,y,w,h])=>P(x+w*cos(a),H+y+h*sin(a),s*z)
    for(let j=1;j<sections.length;j++)for(let i=0;i<16;i++){
      const a=i*PI/8,b=a+PI/8
      const p=pt(a,sections[j-1]),q=pt(b,sections[j-1]),r=pt(b,sections[j]),v=pt(a,sections[j])
      const col=pick(colors)
      if(!sections[j-1][2]&&!sections[j-1][3]){if(s===1)tri(p,r,v,col);else tri(v,r,q,col)}
      else if(!sections[j][2]&&!sections[j][3]){if(s===1)tri(p,q,r,col);else tri(v,q,p,col)}
      else if(s===1)quad(p,q,r,v,col)
      else quad(v,r,q,p,col)
    }
  }
  for(const s of sides){
    const t=s===1?0:PI,lo=ground(...world(0,s*toe))-Y
    stairs(t,0,0,toe,6.78,5.52,lo,H,4,.22)
    path([[-2.76,s*toe],[2.76,s*toe],[3.2,s*15.7],[-3.2,s*15.7]])
    for(const q of sides){
      const x=q*2.82
      for(let j=0;j<6;j++){
        const z=6.73+.597*j,y=H+(lo-H)*j/6
        block(x,y-.088,s*z,.47,.52,.591,pick())
        block(x,y+.19,s*z,.56,.148,.603,pick(old))
      }
      carving(s,x,[[9.55,lo-H+.31,.22,.16],[10.04,lo-H+.24,.41,.215],[10.44,lo-H+.16,.33,.15],[10.68,lo-H+.13,0,0]],stone)
    }
    hit(0,s*7.69,1.08,2.28,H-.82,H+1.13)
  }
  const limestone=['#b2a58d','#b8ad98','#a99f8e','#b7aa92']
  // Taube et al., figs. 29–30. The beaded head faces east toward 5C4.
  for(let j=0;j<17;j++){
    const t=j*PI/16
    block(.439*cos(t),H+.219+.344*sin(t),-7.28+.205*sin(t),.088,.103,.099,pick(['#749489','#8a9b82','#95a490']),t)
  }
  carving(-1,0,[[6.38,-.23,0,0],[6.74,.03,.44,.42],[7.16,.134,.41,.443],[7.56,.359,.354,.39],[7.88,.585,.414,.418],[8.14,.734,.51,.428],[8.53,.787,.477,.336],[8.77,.75,.276,.211],[8.88,.772,0,0]],limestone)
  for(const s of sides){
    block(s*.481,H+.839,-8.252,.027,.046,.11,joint)
    block(s*.465,H+.71,-8.413,.026,.026,.28,shadow)
    block(s*.389,H+.709,-8.618,.023,.027,.21,shadow,s*.36)
  }
  carving(1,0,[[6.39,-.33,0,0],[6.8,.022,.51,.29],[7.53,.112,.383,.278],[8.117,.154,.27,.196],[8.66,.203,.11,.091],[8.84,.28,0,0]],old)
  for(let i=0;i<298;i++){
    const a=i*2.39996,r=6.79*Math.sqrt(rnd()),x=r*cos(a),z=r*sin(a)
    const y=top(r)
    if(i%3)block(x,y+.008,z,.058+rnd()*.132,.033,.08,pick(old),a)
    else{
      const tip=P(x+.071,y+.096+rnd()*.08,z+.032)
      const p=P(x-.03,y,z-.034),q=P(x+.047,y,z+.022)
      tri(p,tip,q,'#7d8342');tri(q,tip,p,'#7d8342')
    }
  }
}
