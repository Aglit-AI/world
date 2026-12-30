// El Mercado · © OpenStreetMap contributors https://www.openstreetmap.org/way/49475776
// https://mayaruins.com/chichen/1000Columns.html
// jp6_054.jpg and jp6_052.jpg. Paired rooms and columned court after Maudslay. Annex and room uses inferred.
const id='w49475776',name='El Mercado',owner=4161,lat=20.681018,lon=-88.56705,angle=3.327592653589793
const W=68,D=34,H=1.52,toe=25.65,round=false,high=5.89,entry=6,axis=0
const anchors=[[40.62,21.8],[-49.23,21.66],[-49.36,33.05],[-61.3,33.02],[-61.17,21.63],[-67.42,21.67],[-67.3,-17.01],[-35.42,-16.76],[-35.37,7.68],[-15.98,8.01],[-15.93,-24.97],[17.6,-25.03],[17.45,7.4],[40.23,7.66]]
const layout=[["G","El Mercado",1.52,[["Patio hundido",-7.8,-17.1,17,17],["Paso central",-3,7.7,6,8],["Galería del patio",-16,-25,33.45,32.7],["Cámara privada",-66,-15,8,10],["Almacén",-66,-5,8,11],["Patio oriental",-67,-16.8,31.6,38.45],["Escalinata oriental",-61.3,21.65,12,11.35],["Antesala 1",-33,11.5,14,4],["Cámara 1",-33,7.7,14,3.8],["Antesala 2",-18,11.5,14,4],["Cámara 2",-18,7.7,14,3.8],["Antesala 3",4,11.5,14,4],["Cámara 3",4,7.7,14,3.8],["Antesala 4",21,11.5,14,4],["Cámara 4",21,7.7,14,3.8],["Pórtico",-35.4,7.7,75.8,13.95]],[[0,21.65,6,0],[0,7.7,5,0],[-58,-10,0,2],[-58,1,0,2],[-55,21.65,6,0],[-26,15.5,2.6,0],[-25,11.5,1.8,0],[-11,15.5,2.6,0],[-10,11.5,1.8,0],[11,15.5,2.6,0],[12,11.5,1.8,0],[28,15.5,2.6,0],[29,11.5,1.8,0]]]]
const bands=[[-35.4, 40.4, 7.7, 21.65], [-67.2, -35.4, -16.8, 21.65], [-16, 17.45, -25, 7.7], [-3, 3, 21.65, 25.65], [-60.5, -49.5, 21.65, 33]]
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
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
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
    if(abs(x)>W+6||abs(z)>D+6)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,floorMapBounds:{minX:X-225*k,maxX:X+225*k,minZ:Z-225*k,maxZ:Z+225*k},entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    return bands.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b)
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
    return !(abs(x-axis)<3.6&&z>toe-2&&z<toe+15)
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const cuts=bands.map(([l,r,t,b])=>[l+.02,r-.02,-b+.02,-t-.02])
    for(let j=0;j<cuts.length;j+=2){
      const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],cuts.slice(j,j+2))
      parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
    }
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
  const base=(x,z,w,d)=>{
    deck(x,z,w,d,H,-3,joint)
    courses(x,z,w,d,-.24,H,6,.04)
    block(x,H-.084,z,w+.09,.16,d+.09,pick())
  }
  base(2.5,14.675,75.8,13.95)
  base(-51.3,2.425,31.8,38.45)
  stairs(0,0,0,toe,21.65,6,0,H,8,.55)
  stairs(0,-55,0,33,21.65,11,ground(...world(-55,33))-Y,H,9,.4)
  path([[-3,toe],[3,toe],[2,36],[-2.5,36]])
  finish(2.5,18.56,75.6,6.1)
  // Paired chambers with staggered inner portals.
  for(const x of [-26,-11,11,28]){
    finish(x,11.6,13.8,7.6)
    row(x-7,x+7,15.5,[[x,2.6]],false,.48,2.86)
    row(x-7,x+7,11.5,[[x+1,1.8]],false,.48,2.65)
    for(const s of sides)rubble(x+s*6.76,11.5,.48,7.6,H,1.15+rnd())
    rubble(x,7.95,13,.5,H,1.6)
    rubble(x-3,8.88,4.8,1.25,H,.46)
    for(const s of sides)block(x+4*s,H+2.74,15.81,5.56,.17,.28,light)
  }
  for(const x of [-35,-32,-29,-26,-23,-20,-17,-14,-11,-8,-5,5,8,11,14,17,20,23,26,29,32,35,38]){
    const tall=rnd()>.32
    drum(x,20.15,H,.41,tall?3.12:.42*(1+Math.floor(rnd()*5)),tall?7:4)
    if(tall)block(x,H+3.24,20.15,1.04,.24,1.04,pick())
  }
  // Offset court. Four heavier corner shafts, five intermediate shafts per side.
  const cx=.725,cz=-8.65
  deck(cx,cz,17,17,H-.18,-3,'#918952')
  for(const s of sides){
    deck(cx,cz+12.425*s,33.45,7.85,H,-3,pick())
    deck(cx+12.6125*s,cz,8.225,17,H,-3,pick())
    finish(cx,cz+12.425*s,33.45,7.85)
    finish(cx+12.6125*s,cz,8.225,17)
    rubble(cx+s*16.4,cz,.55,32,H,1.84)
    rubble(cx+s*8,-24.58,16,.62,H,1.54)
    for(let i=-3;i<=3;i++){
      const u=9.36*i/3
      for(const [x,z] of [[cx+u,cz+s*9.36],...(abs(i)<3?[[cx+s*9.36,cz+u]]:[])]){
        const r=abs(i)===3?.365:.286
        drum(x,z,H,r,4.04,9)
        block(x,H+4.155,z,2*r+.21,.23,2*r+.21,pick())
      }
    }
  }
  for(let i=0;i<160;i++)block(cx+(rnd()-.5)*16.4,H-.177,cz+(rnd()-.5)*16.4,.08+rnd()*.24,.02,.14,pick(['#827440','#a39862','#958955']),rnd()*PI)
  row(-15,6,-58,[[-10,2],[1,2]],true,.5,2.78)
  for(const z of [-15,-5,6])rubble(-62,z,8,.5,H,1.26)
  rubble(-66, -4.5,.6,21,H,2.1)
  for(let i=0;i<9;i++)drum(-40,-13+3.72*i,H,.43,.48*(1+Math.floor(5*rnd())),5)
  for(const s of sides){
    const x=s*4.9
    rubble(x,11,2.6,1.6,H,.72)
    for(let j=-2;j<=2;j++){
      const a=x+j*.48
      block(a,H+.41,11.84,.42,.56,.12,shadow)
      for(let l=0;l<9;l++)block(a+.135*cos(l*.69),H+.44+.16*sin(l*.69),11.93,.1,.11,.09,light,l*.67)
      block(a,H+.39,11.95,.115,.22,.09,pick())
    }
  }
}
