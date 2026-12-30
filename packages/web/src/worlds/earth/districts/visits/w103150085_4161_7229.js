// Akab Dzib. © OpenStreetMap contributors · https://www.openstreetmap.org/way/103150085
// https://mayaruins.com/chichen/BiologiaPlate19.jpg and https://mayanpeninsula.com/en/akab-dzib-chichen-itza/
// Scaled interpretation. Stair runs, vaults, surface patterns and exact room dimensions inferred.
const id="w103150085",name="Akab Dzib",owner=4161,lat=20.678255,lon=-88.569654,angle=1.946
const W=25.5,D=7.1,H=0.48,toe=8.28,round=false,high=5.85,entry=1.82,axis=0
const anchors=[[-25.62,7.18],[-25.65,-7.05],[-11.42,-7.07],[-11.44,-12.8],[8.67,-12.84],[8.69,-7.56],[25.52,-7.6],[25.55,7.09]]
const layout=[["G","Aposentos",0.48,[["Sala central norte",-6.7,3.48,5.25,3.62],["Sala central sur",-1.45,3.48,8.15,3.62],["Sala occidental norte",-17.55,3.52,7.95,3.58],["Aposento occidental norte",-25.5,3.52,7.95,3.58],["Sala oriental norte",-17.55,-7.1,7.95,3.58],["Aposento oriental norte",-25.5,-7.1,7.95,3.58],["Cámara interior oeste norte",-17.98,0,8.38,3.52],["Cámara interior este norte",-17.98,-3.52,8.38,3.52],["Vestíbulo norte",-25.5,-3.52,3.76,7.04],["Cámara interior norte",-21.740000000000002,-3.52,3.76,7.04],["Sala occidental sur",9.6,3.52,7.95,3.58],["Aposento occidental sur",17.55,3.52,7.95,3.58],["Sala oriental sur",9.6,-7.1,7.95,3.58],["Aposento oriental sur",17.55,-7.1,7.95,3.58],["Cámara interior oeste sur",9.6,0,8.38,3.52],["Cámara interior este sur",9.6,-3.52,8.38,3.52],["Vestíbulo sur",21.74,-3.52,3.76,7.04],["Cámara del dintel sur",17.98,-3.52,3.76,7.04]],[[-4.3,7.1,1.8,0],[0,7.1,1.82,0],[4.3,7.1,1.8,0],[-13.5,-7.1,1.62,0],[-22.2,-7.1,1.62,0],[-13.5,7.1,1.62,0],[-22.2,7.1,1.62,0],[-13.55,-3.52,1.54,0],[-13.55,3.52,1.54,0],[-25.5,0,0,1.67],[-21.74,0,0,1.67],[13.5,-7.1,1.62,0],[22.2,-7.1,1.62,0],[13.5,7.1,1.62,0],[22.2,7.1,1.62,0],[13.55,-3.52,1.54,0],[13.55,3.52,1.54,0],[25.5,0,0,1.67],[21.74,0,0,1.67]]],["R","Azotea",5.85,[["Ala norte",-25.5,-7.1,15.9,14.2],["Terraza central",-9.6,-7.1,19.2,14.2],["Ala sur",9.6,-7.1,15.9,14.2]],[[0,-6.85,4.2,0]]]]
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
    if(r?.length!==anchors.length||!anchors.every(([a,b])=>r.some(p=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.58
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
    if(abs(x)>33||abs(z)>24)return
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
    return (abs(x)<W+.24&&abs(z)<D+.24)||
      (z<0&&z>-12.83&&x>-11.43&&x<8.67)||
      (z<-7&&z>-19.25&&abs(x)<2.64)||
      (abs(x)>25&&abs(x)<29.86&&abs(z)<1.04)||
      (abs(x-axis)<entry*.54&&z>0&&z<toe+1.6)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Include the masonry flight in the surface sampler for late canopy placement.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...args)=>{
      if(abs(a-X)<23*k&&abs(b-Z)<23*k){
        const [x,z]=local(a,b)
        if(abs(x)<2.55&&z< -7.1&&z> -19.15)return true
      }
      return prior?.(a,b,...args)
    }
  }
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    if(z<0&&z>-23&&abs(x)<5.2||abs(z)<3.3&&abs(x)>24&&abs(x)<33)return false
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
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
    // Heights of the east and south landings differ substantially from
    // the west survey anchor. Start the collision slope at the local turf.
    lo=ground(...world(...at(0,from)))-Y-.035
    count=max(count,Math.ceil((hi-lo)/.20))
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
  deck(0,0,51,14.2,H,-12,joint)
  finish(0,0,50.85,14.09)
  const west=[-22.2,-13.5,-4.3,0,4.3,13.5,22.2].map(x=>[x,1.66])
  row(-25.5,25.5,6.81,west)
  row(-25.5,25.5,-6.81,[-22.2,-13.5,13.5,22.2].map(x=>[x,1.66]))
  for(const s of sides){
    for(const x of [9.6,25.23])row(-6.62,6.62,s*x,x>20?[[0,1.67]]:[],true)
    for(const z of [-3.52,3.52])row(s<0?-25.21:9.6,s<0?-9.6:25.21,z,[[s*13.55,1.54]])
    for(const z of [-5.2,5.2])row(z-1.68,z+1.68,s*17.55,[],true)
    row(-3.52,3.52,s*17.98,[],true)
    row(-3.52,3.52,s*21.74,[[0,1.67]],true)
    row(s<0?-17.98:9.6,s<0?-9.6:17.98,0,[])
    wall(s*8.15,5.1,2.9,3.25,H,3.92)
    for(const x of [13.5,22.2])for(const f of sides)stairs(f>0?0:PI,s*x,0,f>0?9.4:11.5,7.1,2,0,H,5)
    stairs(s*PI/2,0,0,29.8,25.5,2,0,H,7)
    for(const z of [-5.18,-1.76,1.76,5.18])for(const u of sides)for(let i=0;i<5;i++)
      block(s*17.45,3.965+i*.27,z+u*(1.29-i*.2),15.52,.284,.92,pick(old))
  }
  wall(0,-1.58,19.2,10.16,H,4.15)
  row(3.49,6.81,-1.45,[],true)
  for(const x of [-4.3,0,4.3])stairs(0,x,0,toe,7.1,2.12,0,H,3)
  deck(0,0,51,14.2,5.85,5.24,stone[3])
  for(let j=0;j<6;j++){
    const y=3.93+j*.224
    for(const s of sides){
      block(0,y,s*6.94,51.01,.224,.41,pick())
      block(s*25.37,y,0,.4,.224,14.15,pick())
    }
  }
  for(const y of [3.83,4.04,5.31,5.59]){
    for(let i=0;i<52;i++)for(const s of sides)block((i-25.5)*.985,y,7.107*s,.968,.144,.39,pick())
  }
  // East stair approaches the solid core. Flanking plinths follow the offset wing.
  stairs(PI,0,0,19.15,7.1,4.2,0,5.85,36,.45)
  for(const s of sides){
    const w=s<0?8.82:6.07
    deck(s*(2.58+w/2),-9.95,w,5.7,2.09,-12,old[1])
    courses(s*(2.58+w/2),-9.95,w,5.7,-4,2.09,16,.13)
  }
  // Worn lintel border over the inner south door, Plate 19.
  block(21.74,H+2.43,0,.82,.18,2.24,old[2])
  for(const s of sides)for(let j=0;j<9;j++){
    const z=(j-4)*.22
    block(21.74+s*.326,H+2.69,z,.109,.326,.214,pick(old))
    for(let u=0;u<4;u++)block(21.74+s*.392,H+2.61+u*.058,z+.041*sin(j+u),.04,.039,.097,pick())
  }
  path([[-1.42,toe],[1.42,toe],[2.19,18.97],[-1.82,19.1]])
}
