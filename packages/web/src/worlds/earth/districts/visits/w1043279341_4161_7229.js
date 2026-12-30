// Hacienda Chichén · Casa principal, © OpenStreetMap contributors way 1043279341
// https://www.haciendachichen.com/ HACIENDA CHICHEN FRENTE.jpg and /cuisine
// Portal proportions, aspect, number of bays, service layout and finishes interpreted.
const id="w1043279341",name="Hacienda Chichén",owner=4161,lat=20.676300,lon=-88.569147,angle=Math.PI/2+.077
const W=12.04,D=5.5,H=1.26,toe=8.7,round=false,high=7.38,entry=7,axis=0
const anchors=[[-20.39,-5.43],[11.96,-5.43],[12.06,5.52],[-11.75,5.51],[-11.76,0],[-20.39,0]]
const layout=[["G","Casa principal",1.26,[["Recepción",-3.9,-1.2,7.8,3.3],["Salón privado",-3.9,-5.4,7.8,4.2],["Comedor",3.9,-5.4,8.12,7.5],["Bar",-11.7,-5.4,7.8,7.5],["Cocina",-16.7,-5.4,5,5.4],["Despensa",-20.3,-5.4,3.6,5.4],["Portal",-11.7,2.1,23.72,3.4]],[[0,5.5,7,0],[0,2.1,2,0],[-7.8,2.1,1.9,0],[7.8,2.1,1.9,0],[0,-1.2,1.7,0],[-3.9,0.36,0,1.55],[3.9,0.36,0,1.55],[-11.7,-2.4,0,1.5],[-16.7,-2.4,0,1.5]]]]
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
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length<6||r.length>11||!anchors.every(([a,b])=>r.some(p=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.92
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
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
    if((abs(x)<3.58&&z>=5.5&&z<22)||(abs(x)<16&&z>11&&z<13))return true
    if(x<-11.6&&x>-20.35&&z<0&&z>-5.4)return true
    return (round?hypot(x,z)<4.66:x>-11.71&&x<12&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const [u0,v0]=local(a,b)
    if(v0>5.3&&v0<22&&abs(u0)<12.6)return false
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-11.69,11.99,-5.49,5.39],[-20.28,-11.71,.01,5.39]])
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
        hit(cx,cz,cheeks,run+.015,lo-.275,y+.275,t)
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
  const ochre='#ce8658',lime='#ffe4ba',cream='#f0c388',dark='#47281e',wood='#854329',iron='#392e2b'
  deck(.15,.05,23.7,10.9,H,-2,'#aa7850')
  deck(-16,-2.7,8.6,5.4,H,-2,'#a57a57')
  courses(.15,.05,23.7,10.9,-.25,H,6,.025)
  stairs(0,0,0,toe,D,7,0,H,7,.26)
  path([[-3.5,toe],[3.5,toe],[2.9,23],[-2.5,23]])
  path([[-16,11],[16,11],[16,13],[-16,13]])
  for(let i=0;i<39;i++)for(let j=0;j<18;j++)
    block(-11.39+.606*i,H+.014,-5.07+.602*j,.598,.029,.593,pick(['#c59271','#d4ad84','#b98d6c','#d9b897']))
  function plaster(x,z,w,d,lo,hi,color=cream){
    block(x,H+(lo+hi)*.5,z,w,hi-lo,d,color)
    hit(x,z,w,d,H+lo,H+hi)
    if(!lo)block(x,H+.16,z,w+.045,.31,d+.045,'#ab6847')
  }
  function partition(a,b,z,open,side=false){
    const piece=(l,r,h)=>side?plaster(z,(l+r)/2,.26,r-l,h,4.96):plaster((l+r)/2,z,r-l,.26,h,4.96)
    for(const [u,w] of open){
      piece(a,u-w/2,0);piece(u-w/2,u+w/2,2.83)
      for(const s of sides){
        const p=u+s*(w/2+.069)
        block(side?z:p,H+1.42,side?p:z,side?.37:.14,2.84,side?.14:.37,dark)
      }
      block(side?z:u,H+2.91,side?u:z,side?.37:w+.33,.16,side?w+.33:.37,wood)
      a=u+w/2
    }
    piece(a,b,0)
  }
  partition(-11.62,11.86,2.1,[[-7.8,1.9],[0,2],[7.8,1.9]])
  partition(-3.9,3.9,-1.2,[[0,1.7]])
  for(const s of sides)partition(-5.28,2.1,s*3.9,[[.36,1.55]],true)
  partition(-5.28,2.1,-11.57,[[-2.4,1.5]],true)
  partition(-5.28,-.12,-16.7,[[-2.4,1.5]],true)
  plaster(-20.15,-2.7,.28,5.4,0,4.96)
  plaster(-15.92,-.15,8.44,.29,0,4.96)
  plaster(11.83,.03,.31,10.8,0,4.96,ochre)
  plaster(-11.56,3.68,.29,3.42,0,4.96,ochre)
  // Recessed, barred garden windows with deep reveals.
  plaster(-4.15,-5.25,32.3,.31,0,.99,ochre)
  plaster(-4.15,-5.25,32.3,.31,3.4,4.96,ochre)
  for(let j=0;j<8;j++){
    const x=-18.28+j*4.03
    for(const s of sides)plaster(x+1.49*s,-5.25,1.05,.31,.99,3.4,ochre)
    for(let i=-4;i<=4;i++)block(x+i*.209,H+2.19,-5.28,.036,2.44,.047,iron)
    for(const h of [.98,3.39])block(x,H+h,-5.28,2.2,.11,.54,lime)
    hit(x,-5.25,1.99,.16,H+.98,H+3.41)
  }
  // Five continuous masonry arches with a white intrados and moulded archivolt.
  for(let j=0;j<6;j++){
    const x=(j-2.5)*4.52
    plaster(x,5.14,.45,.49,0,2.47,'#b99975')
    for(const y of [.18,2.35,2.46])block(x,H+y,5.14,.63,.113,.66,lime)
  }
  for(let j=-2;j<=2;j++){
    const x=j*4.52
    for(let i=0;i<24;i++){
      const a=PI*i/24,b=PI*(i+1)/24
      const p=(t,r,z)=>P(x+r*cos(t),H+2.46+r*sin(t),z)
      for(const s of sides){
        const z=5.14+s*.25
        const face=(a,b,c,d,col)=>s<0?quad(a,b,c,d,col):quad(d,c,b,a,col)
        face(p(a,2.034,z),p(b,2.034,z),p(b,2.235,z),p(a,2.235,z),lime)
        face(p(a,2.235,z),p(b,2.235,z),P(x+2.235*cos(b),H+5.69,z),P(x+2.235*cos(a),H+5.69,z),ochre)
      }
      quad(p(a,2.034,4.89),p(b,2.034,4.89),p(b,2.034,5.39),p(a,2.034,5.39),lime)
      quad(p(a,2.034,5.39),p(b,2.034,5.39),p(b,2.034,4.89),p(a,2.034,4.89),lime)
    }
    for(const s of sides)block(x+s*2.246,H+4.065,5.14,.038,3.23,.5,ochre)
    hit(x,5.14,4.52,.5,H+4.49,H+5.69)
  }
  for(const s of sides)plaster(11.65*s,5.135,.72,.49,2.48,5.69,ochre)
  for(const [x,z,w,d] of [[.15,.05,23.7,10.9],[-16,-2.7,8.6,5.4]]){
    deck(x,z,w,d,H+5.23,H+4.94,cream)
    block(x,H+5.4,z,w,.38,d,ochre)
    block(x,H+5.73,z,w+.14,.115,d+.16,lime)
    block(x,H+5.85,z,w+.28,.126,d+.32,pick())
  }
  function table(x,z,w,d,y,color){
    for(const s of sides)for(const t of sides)block(x+s*(w/2-.089),H+y/2,z+t*(d/2-.09),.104,y,.104,dark)
    block(x,H+y,z,w,.095,d,color)
    hit(x,z,w,d,H,H+y+.05)
  }
  function plant(x,z,y,h){
    const r=h*.19
    for(let i=0;i<4;i++)block(x,y+h*(.06+i*.101),z,r*(1.21+.28*i),h*.112,r*(1.21+.28*i),i===3?'#c3673d':'#934730',.18)
    for(let i=0;i<13;i++){
      const a=i*2.4,dx=cos(a),dz=sin(a),l=h*(.27+rnd()*.29),w=h*.087
      const leaf=(v,b,u)=>P(x+dx*l*v+dz*w*u,y+b*h,z+dz*l*v-dx*w*u)
      const c=pick(['#314f22','#578336','#396528','#80a346'])
      const A=leaf(0,.39,0),B=leaf(.56,.85,1),C=leaf(1,.62+rnd()*.48,0),D=leaf(.56,.85,-1)
      quad(A,B,C,D,c);quad(D,C,B,A,c)
    }
    hit(x,z,2*r,2*r,y,y+h*.49)
  }
  for(const x of [5.65,9.83])for(const z of [-3.65,-.62]){
    table(x,z,1.53,1.04,.76,'#ede0ce')
    block(x,H+.822,z,.49,.029,1.12,'#9c3830')
    for(const s of sides){
      table(x+s*1.03,z,.47,.45,.42,wood)
      block(x+s*1.235,H+.71,z,.063,.65,.48,dark)
      for(let i=0;i<3;i++)block(x+s*.47,H+.831,z,.274,.028,.27,lime,i*PI/6)
      block(x+s*.45,H+.90,z-.29,.081,.17,.081,'#97bdb2')
    }
  }
  table(-9.18,-.83,3.68,.71,1.06,dark)
  for(let i=0;i<4;i++)table(-10.5+i*.88,-.06,.4,.4,.67,wood)
  for(const x of [-9.53,-14.15,-18.54]){
    table(x,-4.51,3.05,.88,.87,wood)
    for(let j=0;j<3;j++){
      block(x,H+1.35+j*.52,-4.91,3.28,.062,.34,dark)
      for(let i=0;i<8;i++){
        const u=x-1.22+i*.348,y=H+1.39+j*.52
        block(u,y+.126,-4.85,.138,.25,.147,pick(['#6e3726','#846131','#395438','#b77640']))
        block(u,y+.298,-4.85,.079,.091,.083,lime)
      }
    }
  }
  table(2.56,.99,1.9,.61,.94,dark)
  block(2.5,H+1.016,1,.55,.036,.36,cream)
  table(-2.53,-3.7,1.29,.97,.76,wood)
  table(2,-4.31,2.82,1.03,.43,'#50847f')
  block(2,H+.73,-4.79,2.86,.52,.16,'#376465')
  for(let i=-1;i<=1;i++)block(2+.8*i,H+.66,-4.4,.54,.41,.26,pick(['#c5753d','#c77054','#ecc57c']))
  for(const s of sides){
    for(const x of [2.93,6.09,10.61])plant(s*x,5.02,H,1.25+rnd()*.61)
    plant(s*4.62,6.73,ground(...world(s*4.62,6.73))-Y,1.9)
    plant(s*3.58,9.99,ground(...world(s*3.58,9.99))-Y,1.31)
    for(const x of [4.97,9.08]){
      const a=s*x,z=9,y=ground(...world(a,z))-Y
      block(a,y+1.23,z,.075,2.46,.075,iron)
      block(a,y+2.43,z,.245,.37,.245,'#ffdfa1')
      for(const b of [2.24,2.65,2.72])block(a,y+b,z,b===2.72?.18:.38,.073,b===2.72?.18:.38,iron)
      hit(a,z,.17,.17,y,y+2.74)
    }
  }
  // Courtyard palms. Opposite leaves droop along each arching rib.
  function palm(x,z,h){
    const y=ground(...world(x,z))-Y
    for(let j=0;j<21;j++){
      const w=.53-.008*j
      block(x,y+(j+.5)*h/21,z,w,h/21+.015,w,pick(['#865632','#916341','#745030']),j*.44)
      block(x,y+(j+.95)*h/21,z,w+.036,.039,w+.036,'#684328',j*.44)
    }
    hit(x,z,.5,.5,y,y+h)
    for(let j=0;j<13;j++){
      const t=j*2.4,dx=cos(t),dz=sin(t),l=2.34+rnd()*1.21,rise=.4+(j%4)*.59
      const at=(v,u,d)=>P(x+dx*l*v-dz*u,y+h+rise*v+3.12*v-4.72*v*v-d,z+dz*l*v+dx*u)
      const c=pick(['#427430','#266038','#649334','#365d24'])
      for(let i=0;i<14;i++){
        const v=i/14,w=.068+.426*sin(v*PI)
        for(const s of sides){
          const a=at(v,0,0),b=at(v+.072,0,0),d=at(v+.107,w*s,.19),e=at(v+.061,w*s,.2)
          quad(a,b,d,e,c);quad(e,d,b,a,c)
        }
      }
    }
  }
  for(const s of sides){
    palm(s*10.76,8.37,s>0?8.46:7.38)
    palm(s*7.61,15.42,s>0?9.5:8.65)
    for(let j=0;j<7;j++){
      const x=s*(6.87+j*.769),z=7.58+.93*rnd()
      plant(x,z,ground(...world(x,z))-Y,1.42+rnd()*.93)
    }
  }
  for(const x of [-9.04,-4.52,0,4.52,9.04]){
    block(x,H+4.22,4,.038,1.52,.038,iron)
    block(x,H+3.32,4,.27,.42,.27,'#ffda88')
    for(const y of [3.09,3.55])block(x,H+y,4,.38,.074,.38,iron)
    for(const s of sides)for(const t of sides)block(x+s*.137,H+3.32,4+t*.137,.023,.44,.023,iron)
  }
}
