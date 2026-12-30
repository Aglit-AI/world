// © OpenStreetMap contributors way 219879679. Original game name and inferred use, partitions and details. See grove receipt.
const id='w219879679',name='Mayaland · Casa del Estanque',owner=4161,lat=20.679587725,lon=-88.567614275,angle=0.37
const W=6.43,D=4.36,H=.44,entry=2.1,round=false,high=7.91,axis=-3.215,F=D-1.52,R=-D+2.13,twin=false
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const rooms=[],doors=[]
for(const s of [-1,1]){
  const x=s*W/2,k=s===1?' 2':' 1'
  rooms.push(['Baño'+k,x-W/2,-D,W/2+.21,R+D],['Ropería'+k,x+.21,-D,W/2-.21,R+D],['Dormitorio'+k,x-W/2,R,W,F-R])
  doors.push([x,D,2.11,0],[x,F,1.68,0],[x-1.34,R,1.34,0],[x+1.52,R,1.32,0])
}
rooms.push(['Terraza',-W,F,W*2,D-F])
const layout=[['G',name,H,rooms,doors]]
const stone=['#cfba99','#c3a484','#dcc5a7','#bc9366']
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
    if(!r||r.length!==4||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,D+1.2)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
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
    if(abs(x)>12||abs(z)>9)return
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
    return abs(x)<W+.2&&abs(z)<D+.15||abs(x)<W+.44&&z>D&&z<D+6.4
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
    const [x,z]=local(a,b)
    return abs(abs(x)-abs(axis))>2.27||z<D||z>17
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
  const Y=ground(...world(axis,D+1.2)),walk=[]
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
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  const clay='#b65532',rose='#b75a44',peach='#dd8d68',cream='#ffe3b2',tile='#aa513a',white='#fff4d9',wood='#663621',dark='#402820',green='#226859',aqua='#2bb7be'
  const accents=[green,'#bc422f','#174f73','#cd8325','#6b3858']
  const panel=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
  function solidBox(x,z,w,d,y,h,col){
    block(x,y+h/2,z,w,h,d,col)
    hit(x,z,w,d,y,y+h)
  }
  function part(x,z,w,d,y=H,h=3.28,col=peach){
    solidBox(x,z,w,d,y,h,col)
    block(x,y+.122,z,w+.021,.243,d+.021,rose)
  }
  function opening(a,b,line,c,w,vertical=false,y=H,col=peach){
    const piece=(u,v,h,k)=>{if(v-u>.01)part(vertical?line:(u+v)/2,vertical?(u+v)/2:line,vertical?.18:v-u,vertical?v-u:.18,y+h,k,col)}
    piece(a,c-w/2,0,3.28);piece(c+w/2,b,0,3.28);piece(c-w/2,c+w/2,2.42,.86)
    for(const s of sides)block(vertical?line:c+s*w/2,y+1.2,vertical?c+s*w/2:line,vertical?.255:.085,2.4,vertical?.085:.255,wood)
  }
  const milk='#fff2cf',rail='#49312a',sand='#d79b70',blue='#3c7393',ebony='#392924'
  function fence(x,z,w,y){
    solidBox(x,z,w,.078,y+.94,.074,rail)
    block(x,y+.14,z,w,.07,.078,rail)
    for(let i=0;i<w*4;i++)block(x-w/2+.081+i*.25,y+.52,z,.034,.88,.043,rail)
    hit(x,z,w,.08,y,y+.94)
  }
  function bed(x,z,y){
    solidBox(x,z,2.02,1.27,y,.43,wood)
    block(x,y+.5,z,2.06,.23,1.31,white)
    block(x-.64,y+.66,z,.48,.17,1.09,milk)
    block(x+.57,y+.628,z,.47,.032,1.32,blue)
    block(x+.57,y+.65,z,.054,.015,1.32,'#86afbd')
    block(x-.997,y+.94,z,.11,.85,1.36,wood)
    for(let j=-3;j<=3;j++)block(x-.929,y+1.08,z+j*.176,.052,.39,.133,'#97532e')
  }
  const jade='#268775',ochre='#e6a72d'
  deck(0,0,2*W,2*D,H,-1.37,'#c08f6f')
  const nx=Math.floor(W*3),nz=Math.floor(D*3)
  for(let j=0;j<nx;j++)for(let k=0;k<nz;k++)block(-W+(j+.5)*2*W/nx,H+.013,-D+(k+.5)*2*D/nz,2*W/nx-.017,.025,2*D/nz-.017,(j+k)%2?'#995335':'#d7b598')
  part(0,-D+.081,W*2,.162,H,3.28,milk)
  for(const s of sides)part(s*(W-.08),(F-D)/2,.16,F+D,H,3.28,milk)
  for(const x of [-W+.18,0,W-.18]){
    if(x===0&&axis===0)continue
    solidBox(x,D-.19,.204,.204,H,3.29,wood)
    for(let j=0;j<6;j++)block(x,H+2.84+.068*j,D-.19,.24+j*.08,.077,.25+j*.035,wood)
  }
  for(let j=0;j<13;j++)block(W*(j-6)/6,H+3.19,0,.13,.183,2*D+.78,wood)
  // Suites open to a shared raised gallery. Keep the centre line free to the rear doors.
  for(const s of sides){
    const x=s*W/2,l=x-W/2,r=x+W/2
    opening(l,x+.21,R,x-1.34,1.34,false,H,white)
    opening(x+.21,r,R,x+1.52,1.32,false,H,cream)
    part(x+.21,(-D+R)/2,.14,R+D,H,3.28,white)
    opening(x-1.3,x+1.3,F,x,1.68,false,H,wood)
    for(const t of sides){
      const u=x+t*(W/4+.65),w=W/2-1.3
      solidBox(u,F,w,.16,H,.79,milk)
      solidBox(u,F,w,.16,H+2.49,.79,milk)
      hit(u,F,w,.16,H,H+2.6)
      for(let j=-3;j<=3;j++)block(u+j*w/7,H+1.61,F,.059,1.72,.121,wood)
      for(let j=0;j<12;j++)block(u+t*(w/2-.23),H+.82+j*.146,F+.115,.46,.114,.129,wood)
      for(let i=0;i<7;i++)block(u+t*(w/2-.28),H+2.37-i*.214,F-.16,.32-.13*sin(i*PI/6),.234,.121,i===4?sand:white)
    }
    solidBox(l+.59,-D+.52,.82,.59,H,.85,milk)
    block(l+.59,H+.91,-D+.52,.64,.079,.48,white)
    block(l+.59,H+1.57,-D+.19,.79,.93,.059,'#a6c9be')
    solidBox(l+.41,R-.45,.48,.49,H,.45,white)
    block(x-.43,H+.032,-D+.68,.86,.062,.9,'#92bcbd')
    block(x-.43,H+2.11,-D+.42,.25,.078,.36,'#828e88')
    for(let j=0;j<4;j++){
      block(x+W*.256,H+.42+j*.495,-D+.51,W*.39,.082,.62,wood)
      for(let i=0;i<=j;i++)block(x+W*.26,H+.515+j*.495+i*.108,-D+.51,.79,.102,.49,i%2?cream:white)
    }
    hit(x+W*.256,-D+.51,W*.39,.63,H,H+2.4)
    const z=(F+R)/2
    bed(l+1.25,z,H)
    if(twin)bed(r-1.25,z,H)
    else{
      solidBox(r-.43,z,.62,1.83,H,.87,wood)
      block(r-.219,H+1.58,z,.084,1.16,1.51,rail)
      block(r-.276,H+1.58,z,.045,1.05,1.4,'#b1cfce')
      block(r-.54,H+1.08,z-.56,.213,.35,.21,jade)
      for(let j=-2;j<=2;j++)block(r-.54,H+1.39+.06*j,z-.56+.084*j,.12,.154,.13,j%2?rose:ochre)
    }
    solidBox(l+.55,z+.99,.61,.52,H,.62,wood)
    block(l+.55,H+.914,z+.99,.084,.51,.09,wood)
    block(l+.55,H+1.22,z+.99,.32,.32,.32,'#ffcf7e')
    block(l+.16,H+1.94,z,.086,.91,1.54,rail)
    for(let j=0;j<9;j++)block(l+.212,H+1.94,z+(j-4)*.148,.045,.695,.14,accents[(j+(s>0?1:2))%5])
    for(let i=0;i<3;i++)block(x,H+2.71,z,1.62,.064,.132,wood,i*PI/3)
    block(x,H+3.03,z,.091,.63,.09,rail)
    stairs(0,x,0,D+1.2,D,2.11,ground(...world(x,D+1.2))-Y,H,3)
    path([[x-1.07,D+1.19],[x+1.07,D+1.19],[x+1.07,D+4.41],[x-1.07,D+4.41]])
  }
  part(0,(-D+F)/2,.19,D+F,H,3.28,milk)
  path([[-W-.33,D+4.41],[W+.33,D+4.41],[W+.33,D+6.07],[-W-.33,D+6.07]])
  function thatch(x,z,w,d,h){
    const y=H+3.49
    solidBox(x,z,w-.89,d-.89,y-.21,.21,wood)
    for(let j=0;j<32;j++){
      const u=j/32
      block(x,y+h*u,z,w*(1-.85*u),h/32+.045,d*(1-.94*u),pick(['#86613c','#775639','#926c43']))
    }
    for(const s of sides)for(let j=0;j<95;j++){
      const u=(j/95-.5)
      block(x+u*w,y-.12,z+s*d/2,.131,.26+rnd()*.44,.14,pick(stone))
      block(x+s*w/2,y-.12,z+u*d,.14,.26+rnd()*.44,.131,pick(stone))
    }
  }
  thatch(0,0,2*W+1.41,2*D+1.23,3.77)
    for(const x of [-W-.86,W+.86]){
      const z=D+1.7,g=ground(...world(x,z))-Y
      solidBox(x,z,1.78,1.71,g,.34,sand)
      const h=5.46+rnd()*3.24
      for(let j=0;j<14;j++)block(x,g+(j+.5)*h/14,z,.36,h/14+.04,.37,j%2?'#967557':'#85513b',j*.41)
      for(let i=0;i<14;i++){
        const a=i*2.4,l=1.8+rnd()*1.61
        const leaf=(u,v)=>P(x+cos(a)*l*u-sin(a)*v,g+h+2.7*u-3.1*u*u,z+sin(a)*l*u+cos(a)*v)
        for(let j=0;j<5;j++){
          const p=j/5,q=(j+1)/5
          panel(leaf(p,0),leaf(q,0),leaf(q,.34*sin(q*PI)),leaf(p,.34*sin(p*PI)),pick(['#4c782a','#2f6135','#668b31']))
        }
      }
    }
}
