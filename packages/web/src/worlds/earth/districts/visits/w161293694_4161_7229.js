// Mayaland reception and east wing. © OpenStreetMap contributors way 161293694.
// Climbing vines, pale stucco, wood brackets and high arched entry after ref3, ref4.
// Room distribution, suite assignments and service plan inferred. See mayaland receipt.
const id='w161293694',name='Mayaland · Casa Principal',owner=4161,lat=20.6791974,lon=-88.5680973,angle=-.02
const H=.54,rise=3.49,high=11.56,round=false,entry=3.12
const anchors=[[-3.78,-21.62],[-3.77,-11.32],[-3.77,0],[0,0],[10.4,0],[10.39,-4.74],[47.71,-4.74],[47.7,-22.76],[35.92,-22.75],[35.92,-16.25],[26.84,-16.25],[9.11,-16.24],[9.11,-21.63]]
const west=-3.77,east=47.71,bay=37.31/7
const keys=Array.from({length:9},(_,i)=>i<2?[west+7.085*i,7.085,0]:[10.4+bay*(i-2),bay,-4.74])
const layout=[0,1,2].map(f=>{
  const rooms=[],doors=[[-1.32,f===2?-18.23:-15.98,0,1.95]]
  const room=(n,...p)=>rooms.push([n,...p.map(v=>+v.toFixed(4))])
  if(f)keys.forEach(([l,w,v],i)=>{
    const x=l+w/2,k=(f+1)*100+15+i
    room('Baño '+k,l,-11,w/2+.35,2)
    room('Entrada '+k,x+.35,-11,w/2-.35,2)
    room((i<2||i===8&&f===2?'Suite ':'Habitación ')+k,l,-9,w,i<2?4.49:9+v)
    if(i<2){room("Sala "+k,l,-4.51,w,4.51);doors.push([x,-4.51,1.89,0])}
    doors.push([x+1.44,-11,1.35,0],[x+.35,-10,0,1.15],[x+1.44,-9,1.35,0])
  })
  else{
    room('Recepción',west,-9.68,14.17,5.14)
    room('Salón',west,-4.54,8.97,4.54)
    room('Oficina',5.2,-4.54,5.2,4.54)
    room('Comedor',10.4,-9.68,25.52,4.94)
    room('Cocina',35.92,-9.68,11.79,4.94)
    doors.push([west,-11.56,0,entry],[east,-11.56,0,entry],[0,-9.68,3.2,0],[7.82,-4.54,1.36,0],[19,-9.68,2.8,0],[35.92,-7.13,0,1.58],[41,-9.68,1.6,0])
  }
  room('Pasillo central',west,-13.98,east-west,f?2.98:4.3)
  room('Escalera oeste',-1.32,-17.02,6.52,2.05)
  room('Escalera interior',-1.32,-19.27,6.52,2.05)
  room('Descanso',west,-21.62,12.88,7.64)
  room('Galería',9.11,-16.24,26.81,2.26)
  room(f?'Ropería':'Despensa',35.92,-22.75,5.98,8.77)
  room(f?'Cuarto de servicio':'Comedor del personal',41.9,-22.75,5.81,8.77)
  doors.push([39,-13.98,1.35,0],[44.8,-13.98,1.35,0])
  return [f?String(f):'G',['Planta baja','Primer piso','Segundo piso'][f],H+rise*f,rooms,doors]
})
const stone=['#dcc8a7','#cbb892','#ccae89','#d8b395']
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
    if(!r||r.length<8||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(-6.17,-11.56)
  const [sx,sz]=world(west,-11.56)
  const door={id:id+'-main',x:sx,z:sz,normal:-angle-Math.PI/2,width:entry,length:7,primary:true}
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
    if(x< -7||x>51||z< -23||z>1)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(x>=-1.32&&x<=5.2&&min(abs(z+15.98),abs(z+18.23))<.96){
      const h=H+(z< -17?rise:0)+rise*(x+1.32)/6.52
      if(abs(y-h)<1.1)return state.Y+h
    }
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
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)+H})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    return x>=west&&x<=east&&z>=-22.8&&z<=0||abs(z+11.56)<2.4&&x>=-12&&x<56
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
    return abs(z+11.56)>3.6||x< -17||x>58
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-3.74,9.09,.02,21.6],[9.09,10.38,.02,16.22],[10.38,35.94,4.76,16.22],[35.94,47.69,4.76,22.73]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(-6.17,-11.56)),walk=[]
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
  function windowWall(l,r,z,y){
    const x=(l+r)/2,w=min(2.36,(r-l)-.28)
    for(const s of sides){
      const b=(r-l-w)/2
      part(x+s*(w+b)/2,z,b,.17,y,3.28,milk)
      block(x+s*w*.5,y+1.68,z,.103,1.91,.239,wood)
    }
    part(x,z,w,.18,y,.81,milk);part(x,z,w,.18,y+2.59,.69,milk)
    block(x,y+1.69,z,w,.01,.215,wood)
    for(let i=-3;i<=3;i++)block(x+w*i/8,y+1.69,z,.041,1.81,.098,wood)
    hit(x,z,w,.15,y,y+2.65)
    block(x,y+.804,z,w+.28,.126,.34,sand)
  }
  function table(x,z,y,w,d){
    solidBox(x,z,w,d,y,.78,wood)
    block(x,y+.798,z,w+.03,.047,d+.03,milk)
    for(const t of sides)for(const u of sides){
      block(x+w*.27*t,y+.839,z+d*.27*u,.25,.023,.25,white)
      block(x+w*.27*t,y+.905,z+d*.13*u,.094,.156,.091,blue)
      solidBox(x+t*w*.27,z+u*(d/2+.3),.44,.46,y,.45,rail)
      block(x+t*w*.27,y+.72,z+u*(d/2+.51),.44,.654,.07,wood)
    }
  }
  for(let f=0;f<3;f++){
    const y=H+rise*f,cut=f===2?-18.23:-15.98
    const floor=(a,b,c,d)=>deck((a+b)/2,(c+d)/2,b-a,d-c,y,y-(f?.21:2.34),'#d6bb9d')
    if(f){
      floor(west,-1.32,-21.62,0);floor(5.2,9.11,-21.62,0)
      floor(-1.32,5.2,-21.62,cut-1);floor(-1.32,5.2,cut+1,0)
    }else floor(west,9.11,-21.62,0)
    floor(9.11,10.4,-16.24,0);floor(10.4,35.92,-16.24,-4.74)
    floor(35.92,east,-22.75,-4.74)
    if(f<2)stairs(PI/2,0,f?-18.23:-15.98,1.32,-5.2,1.92,y,y+rise,20)
    for(const z of [-19.31,-17.1,-14.92])part(1.94,z,6.52,.116,y,3.28,cream)
    if(f)solidBox(-1.32,cut,.1,1.96,y,.98,wood)
    for(const [a,b,z] of [[west,9.11,-21.53],[9.11,35.92,-16.16],[35.92,east,-22.66]]){
      const n=Math.round((b-a)/4)
      for(let i=0;i<n;i++)windowWall(a+(b-a)*i/n,a+(b-a)*(i+1)/n,z,y)
    }
    part(9.04,-18.93,.14,5.38,y,3.28,milk)
    part(35.99,-19.48,.14,6.49,y,3.28,milk)
    part(41.9,-18.38,.16,8.78,y,3.28,cream)
    for(const [a,b,x] of [[35.92,41.9,39],[41.9,east,44.8]]){
      opening(a,b,-13.98,x,1.35,false,y,milk)
      for(let i=0;i<4;i++){
        block(x,y+.43+i*.48,-22.04,4.7,.092,.63,wood)
        for(let j=-3;j<=3;j++)block(x+j*.608,y+.6+i*.48,-22.04,.5,.23,.45,f?white:pick(stone))
      }
      hit(x,-22.04,4.7,.63,y,y+2.16)
      if(!f&&x>42)table(x,-18,y,2.21,1.08)
      else solidBox(a+.62,-18.97,.87,3.34,y,.92,wood)
    }
    for(const [x,z,b] of [[west+.084,-21.62,0],[east-.084,-22.75,-4.74]]){
      const side=x<0?-1:1,half=f?1.28:entry/2
      const pane=(a,b)=>{
        const c=(a+b)/2
        part(x,c,.16,b-a,y,.87,milk);part(x,c,.16,b-a,y+2.48,.8,milk)
        for(const v of [a,b])block(x,y+1.71,v,.29,1.79,.096,wood)
        for(let j=1;j<6;j++)block(x,y+1.67,a+j*(b-a)/6,.084,1.63,.049,rail)
        block(x,y+1.69,c,.1,.078,b-a,rail)
        block(x,y+.85,c,.4,.115,b-a+.27,sand)
        hit(x,c,.17,b-a,y,y+2.56)
      }
      for(const [a,d] of [[z,-11.56-half],[-11.56+half,b]]){
        const n=Math.max(1,Math.floor((d-a)/3.8)),w=(d-a)/n
        for(let j=0;j<n;j++){
          const c=a+w*(j+.5)
          for(const s of sides)part(x,c+s*(w/4+.35),.17,w/2-.7,y,3.28,milk)
          pane(c-.7,c+.7)
        }
      }
      if(f)pane(-11.56-half,-11.56+half)
      else part(x,-11.56,.17,entry,y+2.83,.45,milk)
    }
    part(10.32,-2.37,.16,4.74,y,3.28,milk)
    part(3.315,-.09,14.17,.18,y,3.28,milk)
    for(const [i,[l,w,v]] of keys.entries()){
      const x=l+w/2
      if(i>=2)windowWall(l,l+w,v-.09,y)
      if(!f)continue
      if(i)part(l,(-11+v)/2,.16,11+v,y,3.28,milk)
      for(const z of [-11,-9])opening(l,l+w,z,x+1.44,1.35,false,y,milk)
      opening(-11,-9,x+.35,-10,1.15,true,y,milk)
      solidBox(l+.63,-10.57,.88,.54,y,.86,white)
      block(l+.64,y+1.66,-10.876,.87,1.11,.068,'#91a7aa')
      solidBox(l+.41,-9.47,.48,.51,y,.41,milk)
      block(x-.25,y+.044,-10.34,.82,.064,.85,'#8ca9a9')
      block(x-.25,y+2.11,-10.55,.17,.08,.32,rail)
      for(let j=0;j<8;j++)for(let n=j%2;n<8;n+=2)
        block(l+(j+.5)*w/8,y+.015,-9+(n+.5)*(9+v)/8,w/8-.012,.025,(9+v)/8-.012,'#95593d')
      bed(l+1.23,-7.01,y)
      solidBox(l+.64,-5.86,.74,.68,y,.59,wood)
      block(l+.64,y+.88,-5.86,.09,.6,.09,rail)
      block(l+.64,y+1.15,-5.86,.31,.31,.31,'#ffcc71')
      solidBox(l+w-.53,-6.91,.72,1.74,y,.75,wood)
      block(l+w-.183,y+1.24,-6.91,.1,.78,1.4,rail)
      if(i<2){
        opening(l,l+w,-4.51,x,1.89,false,y,cream)
        solidBox(l+.83,-2.18,1.09,2.87,y,.52,blue)
        solidBox(l+.36,-2.18,.23,2.87,y+.52,.57,blue)
        table(x+1.48,-2.21,y,1.42,.73)
      }
    }
    if(!f){
      opening(west,10.4,-9.68,0,3.2,false,y,milk)
      opening(10.4,35.92,-9.68,19,2.8,false,y,milk)
      opening(35.92,east,-9.68,41,1.6,false,y,milk)
      opening(-9.68,-4.74,35.92,-7.13,1.58,true,y,milk)
      opening(5.2,10.4,-4.54,7.82,1.36,false,y,milk)
      part(5.2,-2.27,.18,4.54,y,3.28,cream)
      table(7.95,-2.07,y,2.42,.99)
      solidBox(3.44,-6.94,.99,4.61,y,1.04,wood)
      block(3.44,y+1.09,-6.94,1.16,.11,4.7,cream)
      for(let j=0;j<11;j++)block(2.918,y+.54,-8.96+j*.403,.055,.75,.326,'#925c34')
      for(const x of [12.4,16,22.8,26.5,30,33.58])table(x,-6.61,y,2.3,1.14)
      for(const x of [38,44.7]){
        solidBox(x,-5.56,3.33,1.11,y,.89,'#8f928e')
        for(let j=0;j<4;j++)block(x-1.18+j*.78,y+.92,-5.56,.48,.062,.49,rail)
      }
      for(const x of [-2.81,3.38])solidBox(x,-2.65,.89,3.08,y,.51,blue)
      for(let j=0;j<31;j++)for(let n=j%2;n<6;n+=2)
        block(west+(j+.5)*1.66,y+.018,-13.92+(n+.5)*.68,1.64,.03,.659,'#ad7951')
    }
    for(const [x,a,b] of [[west,-21.62,0],[east,-22.75,-4.74]])
      block(x,y+3.36,(a+b)/2,.47,.24,b-a,sand)
  }
  const roof=H+rise*3
  for(const [a,b,c,d] of [[west,9.11,-21.62,0],[9.11,10.4,-16.24,0],[10.4,35.92,-16.24,-4.74],[35.92,east,-22.75,-4.74]]){
    solidBox((a+b)/2,(c+d)/2,b-a+.87,d-c+.74,roof-.21,.21,milk)
    for(let j=0;j<12;j++)block((a+b)/2,roof+.037+j*.077,(c+d)/2,b-a+1.25-j*.44,.099,d-c+1.2-j*.51,j%2?clay:'#a05939')
  }
  for(let z=-20;z<0;z+=2.45)for(let j=0;j<8;j++)block(west-.08*j,roof-1+j*.116,z,.132,.158,.137,wood)
  for(const x of [west,east]){
    const s=x===west?-1:1
    stairs(-s*PI/2,0,-11.56,s*x+2.4,s*x,3.45,ground(...world(x+s*2.4,-11.56))-Y,H,5)
    path([[x+s*2.4,-13.27],[x+s*2.4,-9.85],[x+s*8,-9.85],[x+s*8,-13.27]])
  }
  // Ivy follows the entrance arch and spills around the lintel.
  for(const s of sides){
    for(let i=0;i<24;i++){
      const a=max(0,i-12)*PI/24,z=-11.56+s*1.97*cos(a),y=H+min(i,12)*.186+1.62*sin(a)
      block(west-.24,y,z,.54,.42,.42,wood)
      for(let j=0;j<8;j++)block(west-.42-rnd()*.31,y+rnd()*.37,z+rnd()*.58-.29,.264,.282,.303,pick(['#52792c','#3a6332','#6e8b27']),rnd()*PI)
    }
    const z=-11.56+4.74*s
    solidBox(west-1.43,z,2.25,4.11,H-.68,.85,stone[1])
    for(let i=0;i<9;i++)block(west-1.42,H+.51,z-1.76+.44*i,1.34,.57+rnd()*.26,.53,pick(['#567c36','#788937','#395f27']))
  }
}
