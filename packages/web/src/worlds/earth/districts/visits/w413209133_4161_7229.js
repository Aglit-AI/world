// Plataforma Redonda · Chichén Itzá. © OpenStreetMap contributors (ODbL)
// https://www.openstreetmap.org/way/413209133
// https://www.wayeb.org/download/theses/perez_2010.pdf#page=312
// Geometry fitted to the mapped outer ring. Course heights, finishes and circulation interpreted from photographs.
const id="w413209133",name="Plataforma Redonda",owner=4161,lat=20.6813031,lon=-88.5705113,angle=0.421
const W=4.4,D=4.4,H=0.69,toe=5.17,round=true,high=0.69,entry=1.8
const anchors=[[1.82,4.09],[-1.41,3.7],[-4.08,1.83],[-3.92,-1.91],[-1.83,-4.07],[1.91,-3.91],[4.08,-1.82],[4.43,1.7]]
const stone=["#b4a18c","#bfb395","#c7ba9e","#c3ae92","#a6957b"]
const layout=[["R","Plataforma Redonda",0.69,[["Patio circular",-4.36,-4.36,8.72,8.72]],[[0,4.36,1.8,0],[0,-4.36,1.8,0]]]]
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
    const u=0,v=10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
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
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  // Pérez, figs 239 and 240. The roughly paved disk faces the axial path.
  const N=72,pt=(i,r,y)=>P(r*sin(2*PI*i/N),y,r*cos(2*PI*i/N))
  for(let j=0;j<3;j++)for(let i=0;i<N;i++){
    const lo=[-1,.06,.4][j],hi=[.06,.4,H][j],r=[4.43,4.35,4.39][j]
    quad(pt(i,r,lo),pt(i+1,r,lo),pt(i+1,r,hi),pt(i,r,hi),pick())
    if(j===2){
      quad(pt(i,4.39,H),pt(i+1,4.39,H),pt(i+1,3.96,H),pt(i,3.96,H),pick())
      tri(P(0,H,0),pt(i,3.96,H),pt(i+1,3.96,H),stone[1])
    }
    const t=2*PI*i/N
    block(r*sin(t),(hi+lo)/2,r*cos(t),.016,hi-lo,.03,joint,-t)
  }
  for(let ring=1;ring<8;ring++){
    const n=ring*6
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,b=(i+1)*2*PI/n-.004
      const p=(r,t)=>P(r*sin(t),H+.009,r*cos(t))
      quad(p(ring*.48,a),p(ring*.48,b),p((ring-1)*.48,b),p((ring-1)*.48,a),pick())
    }
  }
  hit(0,0,8.78,8.78,-1,H,0,{footprint:(a,b)=>hypot(...local(a-offset.x,b-offset.z))<=4.39})
  walk.push((x,z)=>hypot(x,z)<=4.39?H:null)
  for(const t of [0,PI])stairs(t,0,0,toe,4.28,1.8,0,H,3)
  path([[-1.23,5],[1.16,5],[1.32,7.8],[-1.09,8.7]])
  for(let i=0;i<34;i++){
    const t=PI*.18+rnd()*PI*.62,r=4.54+rnd()*.51
    const x=r*sin(t),z=r*cos(t)
    block(x,ground(...world(x,z))-Y+.055,z,.13+rnd()*.19,.14,.15,pick(old),t)
  }

}
