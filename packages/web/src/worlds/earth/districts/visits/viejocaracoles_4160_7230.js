// Casa de los Caracoles · 5C5 · J. F. Osorio 2004 fig 2 and pp. 1007–1008.
// https://www.mesoweb.com/Simposio/pdf/17/Osorio.2004.pdf
// Restored volumes. Partitions, uses, colors and relief sequence interpreted.
const id='viejocaracoles',name='Casa de los Caracoles',owner=4160,lat=20.67077854,lon=-88.57225316,angle=1.8797963267948965
const W=10,D=9,H=.6,toe=11.35,round=false,high=5.87,entry=4.7,axis=0
const grove=[[-7.82,11.7],[6.64,12.1],[8,10.9],[-6.85,-11.15]]
const layout=[["G","Casa de los Caracoles",0.6,[["Paso abovedado",-2.6,-9,5.2,18],["Corredor transversal",-10,-1.15,20,2.3],["Cámara noroeste",-9.76,1.15,7.16,7.62],["Tejeduría",2.6,1.15,7.16,7.62],["Almacén",-9.76,-8.77,7.16,7.62],["Aposento sureste",2.6,-8.77,7.16,7.62]],[[0,9,1.94,0],[0,-9,1.94,0],[-10,0,0,1.66],[10,0,0,1.66],[-6,-1.15,1.53,0],[-6,1.15,1.53,0],[6,-1.15,1.53,0],[6,1.15,1.53,0]]]]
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
    if(abs(x)<3.3&&abs(z)<16)return true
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
  deck(0,0,20,18,H,-5,joint)
  finish(0,0,20,18)
  approach(0,0,0,D,4.7,2.35)
  // Flush threshold to the south courtyard (viejopatio).
  approach(PI,0,0,D,4.7,2.35)
  for(const s of sides){
    row(-9,9,9.75*s,[[0,1.66]],true,.5,3.5)
    row(-9,9,2.6*s,[[0,1.77]],true,.49,3.5)
    for(const q of sides){
      wall(6.15*q,8.75*s,7.24,.5,H,H+3.5)
      row(q<0?-9.75:2.6,q<0?-2.6:9.75,1.15*s,[[6*q,1.53]],false,.42,3.48)
      vault(6.2*q,4.99*s,7.56,8.02,true)
      table(7.52*q,7.69*s,q===s)
      rubble(4.05*q,6.77*s,1.48,2.39,H,.34)
      for(let j=0;j<5;j++)block(4.05*q,H+.513,6.77*s+(j-2)*.32,1.15,.063,.31,j%2?jade:light)
      block(6.12*q,H+2.225,1.42*s,1.77,.182,.202,'#543d2a')
    }
    for(const z of [-8.32,-5.13,-2.04,2.04,5.13])drum(s*1.54,z,H,.314,3,6)
    bearer(s*1.43,8.39)
    block(s*1.5,H+3.12,0,.64,.26,17.45,'#574232')
    block(0,H+3.133,8.63*s,5.51,.32,.63,'#574232')
    vault(6.23*s,0,7.54,2.32,false)
  }
  vault(0,0,5.22,18,true)
  // One continuous cap above the seven vaults avoids coplanar seams.
  deck(0,0,2*W,2*D,H+3.84,H+3.41,joint)
  // Opposing bands of shells, vines and three emerging figures on the west face.
  for(const [x,z,t,n] of [[0,9,0,20],[0,-9,PI,20],[10,0,-PI/2,18],[-10,0,PI/2,18]]){
    const f=face(x,z,t)
    f(0,4.2,-.265,n,1.48,.54,pick(old))
    for(const s of sides){
      const h=4.27+.746*s
      for(let j=0;j<3;j++)f(0,h+.162*(j-1),.088,n+.24+j*.08,.148,.31+.084*j,pick())
      f(0,h,.358,n,.19,.074,'#527e83')
      for(let j=0;j<n;j++){
        const a=j+.5-n/2
        f(a,h,.418,.173,.157,.115,light)
        f(a+.12*s,h-.028,.427,.092,.095,.106,pick())
        f(a-.031*s,h,.482,.059,.047,.035,shadow)
        if(s<0)f(a,h-.264,.18,.124,.201,.173,red)
      }
    }
    for(let j=0;j<n*4;j++){
      const a=(j+.5)/4-n/2,h=4.24+.278*sin(a*2.41)
      f(a,h,.051,.283,.1,.117,light)
      if(j%3===1){
        f(a,4.26,.128,.113,.27,.111,pick())
        f(a+.089,4.23,.139,.105,.181,.104,j%2?red:jade)
        f(a-.094,4.31,.14,.109,.146,.102,light)
      }
    }
    if(!t)for(const a of [-5.86,0,5.86]){
      f(a,4.058,.13,.64,.334,.248,light)
      f(a,4.36,.18,.391,.336,.265,pick())
      eyes(f,a,4.38,.321,.083)
      for(const s of sides){
        f(a+s*.373,4.21,.212,.275,.117,.16,pick())
        f(a+s*.48,4.29,.211,.124,.184,.173,light)
        scroll(f,a+s*.817,4.17,.196,.238,light)
      }
      f(a,4.566,.167,.533,.134,.26,jade)
    }
    for(const s of sides)for(let j=0;j<2;j++){
      const a=s*(n/2-.36),h=3.89+j*.63
      f(a,h,.18,.735,.573,.398,light)
      eyes(f,a,h+.093,.424,.126)
      f(a,h,.53,.166,.155,.44,pick())
      f(a,h-.13,.722,.173,.259,.144,light)
    }
  }
}
