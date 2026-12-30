// Pavarotti · © OpenStreetMap contributors w161293680. Mapped restaurant,
// distinct from the guest villa. El Gran Maya gallery 10–14. Layout inferred.
const id='w161293680',name='Pavarotti',owner=4161,lat=20.6797863,lon=-88.56671275,angle=-.057
const W=13.19,D=13.94,H=.54,high=8.64,entry=3.34,round=false
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const layout=[['G','Pavarotti',H,[
  ['Despensa',-W,-D,5.3,4.7],['Cocina',-7.89,-D,8.33,4.7],['Lavado',.44,-D,5.71,4.7],
  ['Vestuario',6.15,-D,7.04,4.7],['Pasillo de servicio',-W,-9.24,26.38,2.36],
  ['Baño oeste',-W,-6.88,4.17,4.91],['Baño este',9.02,-6.88,4.17,4.91],
  ['Barra de servicio',-9.02,-6.88,18.04,4.91],['Comedor',-W,-1.97,26.38,12.87],['Terraza',-W,10.9,26.38,3.04]
],[[0,D,3.34,0],[0,10.9,3.34,0],[-10.54,-9.24,1.44,0],[-4,-9.24,1.74,0],[3.4,-9.24,1.44,0],[9.7,-9.24,1.44,0],[0,-6.88,2.2,0],[-11.09,-1.97,1.45,0],[11.09,-1.97,1.45,0],[W,-8.06,0,1.55]]]]
const stone=['#dfbc94','#c09a6f','#e2c398','#ba8863']
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../mechanics/climb/solids.js'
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
  const [dx,dz]=world(0,D+1.6)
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
    if(abs(x)>17||abs(z)>17)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    
    // One continuous slab, no cellar. A cold arrival near the buffet can
    // start on the original sloping ground below the clipped terrain.
    if(abs(x)<W&&abs(z)<D&&y<H)return state.Y+H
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
    return abs(x)>2.8||z<D||z>17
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
  const Y=ground(...world(0,D+1.6)),walk=[]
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
  const walnut='#633523',linen='#ffedcb',mango='#e89b38',jade='#287657',ink='#3a2622'
  deck(0,0,2*W,2*D,H,-4.12,linen)
  for(let i=0;i<24;i++)for(let j=0;j<25;j++){
    const x=-W+(i+.5)*W/12,z=-D+(j+.5)*D/12.5
    block(x,H+.012,z,W/12-.016,.023,D/12.5-.016,(i+j)%2?'#bb7f52':'#f0cc9a')
    if((i+j)%2)block(x,H+.031,z,.187,.018,.187,ink,PI/4)
  }
  const wall=(x,z,w,d,h=3.28)=>part(x,z,w,d,H,h,cream)
  wall(0,-D+.09,W*2,.18)
  wall(-W+.09,-7.89,.18,11.96)
  opening(-D,-1.97,W-.09,-8.06,1.55,true,H,cream)
  for(const [a,b,x,w] of [[-W,-7.89,-10.54,1.44],[-7.89,.44,-4,1.74],[.44,6.15,3.4,1.44],[6.15,W,9.7,1.44]]){
    opening(a,b,-9.24,x,w,false,H,cream)
    if(a>-W)wall(a,-11.59,.16,4.7)
  }
  opening(-W,W,-6.88,0,2.2,false,H,cream)
  for(const s of sides){
    wall(9.02*s,-4.425,.17,4.91)
    opening(s<0?-W:9.02,s<0?-9.02:W,-1.97,s*11.09,1.45,false,H,cream)
    solidBox(s*12.46,-4.11,.79,2.35,H,.86,linen)
    for(let j=0;j<2;j++){
      block(s*12.43,H+.918,-3.54-j*1.21,.56,.105,.84,white)
      block(s*12.97,H+1.56,-3.54-j*1.21,.131,.91,.89,'#b6d5d0')
    }
    solidBox(s*9.83,-6.18,.58,.79,H,.48,white)
    wall(s*10.63,-5.99,.11,1.78,2.18)
    solidBox(s*5.31,-2.79,6.72,.94,H,.92,wood)
    block(s*5.31,H+.97,-2.79,6.81,.13,1.06,linen)
    for(let j=0;j<6;j++){
      const x=s*(2.65+j*1.061)
      block(x,H+1.15,-2.79,.79,.165,.6,'#aba9a1')
      block(x,H+1.25,-2.79,.646,.052,.498,j%2?mango:jade)
      for(let n=0;n<4;n++)block(x-.23+n*.156,H+1.33,-2.82,.12,.11,.133,j%3?clay:cream)
    }
  }
  for(const x of [-10.51,-3.77,3.25,9.74]){
    const w=x===-3.77?6.81:4.42
    solidBox(x,-13.16,w,1.14,H,.87,x< -9?wood:'#a9a8a1')
    for(let j=0;j<6;j++)block(x+(j-2.5)*.67,H+.95,-13.16,.56,.121,.63,x<0?ink:white)
    if(x===-3.77)solidBox(x,-12.94,w,1.44,H+2.34,.71,'#868889')
    if(x>9||x< -9)for(let j=0;j<5;j++)solidBox(x+(j-2)*.79,-13.41,.71,.73,H+.91,1.71,x>9?green:wood)
  }
  // Two timber chairs per table, facing the plates. Local contacts follow the streamed parent.
  function chair(x,z,s){
    const v=z+s*1.16
    for(const u of sides)for(const t of sides)block(x+u*.238,H+.235,v+t*.216,.066,.48,.065,walnut)
    solidBox(x,v,.561,.54,H+.405,.078,wood)
    for(let j=0;j<3;j++)block(x,H+.61+j*.167,v+s*.256,.554,.113,.063,wood)
    for(const t of sides)block(x+t*.246,H+.752,v+s*.256,.062,.617,.067,wood)
    if(parent&&offset&&typeof addBench==='function'){
      const [a,b]=world(x,v),yaw=-angle+(s>0?PI:0)
      addBench(parent,{elements:[.19*cos(yaw),0,-.19*sin(yaw),0,0,.483/.52,0,0,0,0,1,0,a,Y+H,b,1]},offset)
    }
  }
  for(const x of [-10.6,-6.82,-3.34,3.34,6.82,10.6])for(const z of [1.17,5.39,9.1]){
    solidBox(x,z,1.65,1.36,H,.768,wood)
    block(x,H+.776,z,1.77,.079,1.455,z===5.39?'#a34639':'#94502d')
    for(const s of sides){
      chair(x,z,s)
      block(x,H+.831,z+s*.42,.37,.029,.37,linen,PI/4)
      for(let i=0;i<5;i++)block(x+.34,H+.848+i*.05,z+s*.42,.218-.039*i,.058,.195-.033*i,jade)
    }
    block(x,H+.931,z,.143,.23,.143,jade)
    for(const s of sides)block(x+s*.08,H+1.11,z,.13,.126,.116,s>0?mango:rose)
  }
  // Cusped clerestory surrounds and timber lintels. Keep the dining arcade open.
  for(const s of sides){
    for(let i=0;i<4;i++){
      const x=s*(1.98+i*3.65)
      solidBox(x,10.9,.49,.55,H,3.55,stone[0])
      for(let j=0;j<6;j++)block(x,H+.27+j*.55,10.9,.532,.51,.601,stone[(i+j)%4])
    }
    for(const z of [-1.97,2.38,6.66,10.9,13.63])solidBox(s*(W-.25),z,.42,.48,H,3.58,stone[1])
    solidBox(s*(W-.14),4.4,.27,13.19,H+3.42,3.47,cream)
    for(let i=0;i<3;i++){
      const x=s*(3.81+3.65*i)
      for(const side of sides)for(let j=0;j<8;j++){
        const d=1.74-j*.222,h=.142*j+.165*sin(j*PI/3)
        block(x+d*side,H+3.8+h,10.9,.275,.24,.3,clay)
        block(x+d*side,H+5.49+h*.5,10.9,.248,3.2-h,.231,cream)
      }
      block(x,H+5.87,11.05,.65,.65,.09,walnut,PI/4)
      block(x,H+5.87,11.11,.48,.48,.065,'#b0d4cb',PI/4)
    }
  }
  block(0,H+3.49,10.9,W*2,.313,.57,walnut)
  block(0,H+5.41,10.9,4.02,3.72,.26,cream)
  // Original painted landscape above the service hall, framed by the dark roof beams.
  solidBox(0,-6.88,2*W,.2,H+3.28,3.9,cream)
  block(0,H+5.08,-6.72,15.2,3.26,.105,ink)
  for(let j=0;j<51;j++)for(let n=0;n<10;n++){
    const x=j-25,y=n-4
    const color=x*x+y*y<12?mango:y<1+sin(j*.25)*1.74?pick(['#274a38','#396550','#1d4336']):y<2?'#719b93':'#374960'
    block(.285*x,H+4.94+.296*y,-6.641,.288,.303,.041,color)
  }
  for(let j=0;j<13;j++)block(0,H+6.8975,-6.45+j*1.43,W*2,.345,.23,ink)
  solidBox(0,-10.38,2*W+.53,7.49,H+3.28,.244,clay)
  solidBox(0,2.01,W*2+.86,18.45,H+7.07,.22,walnut)
  solidBox(0,12.56,W*2+.47,3.83,H+3.39,.24,wood)
  for(let j=0;j<16;j++)block(0,H+7.37+j*.048,2.01,2*W+.95-j*.61,.11,18.7-j*.85,j%2?clay:'#ac6239')
  stairs(0,0,0,D+1.6,D,3.34,ground(...world(0,D+1.6))-Y,H,4)
  stairs(-PI/2,0,-8.06,W+1.56,W,1.56,ground(...world(W+1.56,-8.06))-Y,H,4)
  path([[-1.68,D+1.61],[1.68,D+1.61],[1.68,D+9],[-1.68,D+9]])
  path([[W+1.56,-8.9],[W+4.55,-8.9],[W+4.55,-7.2],[W+1.56,-7.2]])
    for(const x of [-10,-5,5,10]){
      const z=D+3.63,g=ground(...world(x,z))-Y
      solidBox(x,z,1.78,1.71,g,.34,stone[1])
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
