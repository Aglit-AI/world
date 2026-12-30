// Casa del Venado · Chichén Itzá. © OpenStreetMap contributors (ODbL)
// https://www.openstreetmap.org/way/49475786
// https://revistas.inah.gob.mx/index.php/anales/article/view/7312/8155
// Geometry fitted to the mapped outer ring. Course heights, finishes and circulation interpreted from photographs.
const id="w49475786",name="Casa del Venado",owner=4160,lat=20.6805251,lon=-88.5720134,angle=0.225
const W=11.85,D=9.03,H=5.65,toe=9.03,round=false,high=10.5,entry=5.6
const anchors=[[-11.75,-8.78],[11.7,-8.99],[11.87,9.31],[-11.7,8.98]]
const stone=["#cdb994","#c5b596","#bcb59f","#d8caac","#b4a78e"]
const layout=[["T","Casa del Venado",5.65,[["Vestíbulo",-6.35,0.05,12.7,2.35],["Cámara occidental",-6.35,-3,3.85,2.55],["Cámara central",-1.96,-3,3.92,2.55],["Cámara oriental",2.5,-3,3.85,2.55]],[[-4.46,2.7,1.32,0],[-4.46,-0.2,1.16,0],[0,2.7,1.32,0],[0,-0.2,1.16,0],[4.46,2.7,1.32,0],[4.46,-0.2,1.16,0]]]]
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
    if(r?.length!==anchors.length||!anchors.every(([a,b])=>r.some(p=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.48
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(0,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,length:entry,primary:true}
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
    if(abs(x)>24||abs(z)>24)return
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
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=0,v=21,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri},store,offset){
  const Y=ground(...world(0,toe)),walk=[]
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
  // The three separate rear cells open into a transverse receiving hall.
  // At Venado, the collapsed eastern bays retain their low wall traces.
  const red=id==='w49475787',rise=red?4.22:H
  const back=-D,lip=red?7.3:3.84,ledgeW=red?11.66:11.04
  const mid=(back+lip)/2
  deck(0,mid,2*ledgeW,lip-back,rise,-1.7,joint)
  courses(0,mid,2*ledgeW,lip-back,-.8,rise,red?13:16,red?.075:.18)
  for(const s of sides){
    const w=red?7.55:8.13,xx=s*(ledgeW-w/2)
    deck(xx,(lip+D)/2,w,D-lip,rise,-1.2,joint)
    courses(xx,(lip+D)/2,w,D-lip,-.6,rise,red?13:16,red?.025:.25)
    for(let i=0;i<36;i++){
      const x=xx+(rnd()-.5)*w,z=D+.19+.63*rnd()
      block(x,ground(...world(x,z))-Y+.06,z,.24+rnd()*.43,.11+rnd()*.22,.25+rnd()*.35,pick(old),rnd())
    }
  }
  stairs(0,0,0,D+.9,lip,red?8.2:5.82,0,rise,red?18:23,.18)
  const w=red?7.35:6.35,n=red?-3.3:-3,s=red?2.8:2.4,delta=red?5:4.46
  const center=red?-.175:-.2,wallH=red?2.68:2.54
  if(red){
    deck(0,-.25,16.44,7.72,H,rise,old[2])
    for(const u of [-5,0,5])stairs(0,u,0,4.81,3.61,1.9,rise,H,4,.18)
    for(let j=-21;j<=21;j++){
      const x=j*.365
      if(abs(x-5*Math.round(x/5))<1.12)continue
      for(let i=0;i<3;i++)block(x+.098*(i%2),rise+.154+i*.227,3.649,.234,.181,.121,pick())
    }
  }
  function partition(x,z,width,depth,height){
    const top=H+height
    block(x,H+height/2,z,width,height,depth,red?'#ae7960':stone[2])
    hit(x,z,width,depth,H,top)
    courses(x,z,width,depth,H,top,max(1,Math.round(height/.32)),red?.02:.08)
  }
  const remnant=x=>red||x< -1.92?wallH:.34+.46*rnd()
  for(const a of sides)partition(a*(w+.29),(n+s)/2,.58,s-n,remnant(a*w))
  partition(-delta,n-.28,2*(w+.58-delta)-.08,.56,wallH)
  partition(w+.58-delta+.02,n-.28,2*delta+.04,.56,red?wallH:.83)
  for(const a of sides)partition(a*(red?2.585:2.23),(n+center-.255)/2,red?.53:.54,center-.255-n,remnant(a*2.3))
  for(const [z,gap] of [[s+.28,.69],[center,.59]]){
    let edge=-w-.58
    for(const u of [-delta,0,delta,w+.58+gap]){
      const end=u-gap
      if(end>edge)partition((edge+end)/2,z,end-edge,.55,remnant((end+edge)/2))
      if(u<=delta&&(red||u<0)){
        block(u,H+2.18,z,gap*2,.245,.654,old[0])
        hit(u,z,gap*2,.65,H+2.055,H+2.31)
        block(u,H+(2.3+wallH)/2,z,gap*2,wallH-2.3,.57,pick())
      }
      edge=u+gap
    }
  }
  // Two long stepped vaults. Each corbel projects beyond its bed joint.
  const left=-w-.64,right=red?w+.64:-1.9,run=right-left,x=(right+left)/2
  for(const [a,b] of [[n,center-.27],[center+.27,s]]){
    for(let j=0;j<8;j++){
      const d=(b-a-.46)*(j+1)/16,h=H+wallH+j*.197
      for(const sign of sides){
        const z=sign<0?a-.26+d/2:b+.26-d/2
        block(x,h+.098,z,run,.197,d+.52,pick())
        hit(x,z,run,d+.52,h,h+.197)
      }
    }
    const start=a===n?a-.43:center,end=b===s?b+.43:center
    block(x,H+wallH+1.68,(start+end)/2,run,.22,end-start,pick(old))
    hit(x,(start+end)/2,run,end-start,H+wallH+1.57,H+wallH+1.79)
  }
  for(const a of sides)block(a<0?left+.25:right-.25,H+wallH+.82,(n+s)/2,.51,1.64,s-n+1,stone[2])
  const front=s+.6
  for(const y of [wallH,wallH+1.66]){
    block(x,H+y,front,run+.49,.148,.42,shadow)
    block(x,H+y+.132,front,run+.56,.168,.56,light)
  }
  for(let i=0;i<Math.floor(run/.65);i++){
    const u=left+.32+i*.65
    for(let j=0;j<4;j++)block(u,H+wallH+.37+j*.346,front-.06,.628,.327,.25,pick())
    const h=red?1.06:.2+.87*rnd()
    block(u,H+wallH+1.81+h/2,front-.2,.64,h,.42,pick(old))
    if(red){
      block(u,H+wallH+2.41,front+.043,.49,.46,.1,shadow)
      block(u,H+wallH+2.41,front+.11,.28,.25,.066,light)
      block(u,H+wallH+2.9,front-.17,.668,.13,.49,pick())
      block(u,H+wallH+2.28,n-.4,.481,.92,.48,pick())
      block(u,H+2.38,center+.325,.572,.334,.061,'#94533b')
      for(let j=-1;j<=1;j++)block(u+.156*j,H+2.36,center+.37,.103,.1+rnd()*.14,.05,stone[2])
    }
  }
  if(!red)for(let i=0;i<140;i++){
    const a=-1.66+rnd()*9.49,b=n-.71+rnd()*.89
    block(a,H+rnd()*.37,b,.29+rnd()*.63,.35,.28+rnd()*.3,pick(old),rnd())
  }
  path([[-entry*.61,D+.85],[entry*.61,D+.85],[entry*.46,D+3.51],[-entry*.39,D+4.03]])

}
