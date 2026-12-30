// Grupo de las Mil Columnas · © OpenStreetMap contributors https://www.openstreetmap.org/way/161293691
// https://mayaruins.com/chichen/1000Columns.html
// INAH guide p.7, NorthernColonnadeDiagram.jpg. Western count documented. Eastern bays and wear inferred.
const id='w161293691',name='Grupo de las Mil Columnas',owner=4161,lat=20.683138675,lon=-88.567112675,angle=0.36193151200338136
const W=155,D=152,H=.58,toe=48.5,round=false,high=4,entry=6,axis=63

const layout=[["G","Mil Columnas",0.58,[["Cámara privada",130,81,8,10],["Depósito",138,81,9,10],["Galería norte",39.22,25.7,68.18,19.4],["Galería oriental",107.4,41,22.1,40],["Sala de pilares",129.5,45,25.5,20],["Patio de servicio",129.5,65,18.5,38],["Ala occidental",-60,139,26,12.6],["Columnata oeste",-36.5,26,15.6,125.6]],[[63,45.1,6,0],[95,45.1,6,0],[-27.45,151.6,5,0],[134,91,2,0],[143,91,2,0]]]]
const bands=[[39.22, 107.4, 25.7, 45.1], [107.4, 129.5, 41, 81], [129.5, 155, 45, 65], [129.5, 148, 65, 103], [-59.94, -33.64, 139, 151.6], [60, 66, 45.1, 48.5], [92, 98, 45.1, 48.5], [-29.95, -24.95, 151.6, 155]]
// Both approaches run from the stair toe to the outer edge of the paving.
// Share their corners with draw so the grass mask follows each taper.
const approaches=[
  [[60,48.5],[66,48.5],[65,59],[61,59]],
  [[-29.9,155],[-25,155],[-25.5,166],[-29.5,166]]
]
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
  const [a,b]=world(63,35)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(61,33),world(65,33),world(65,37),world(61,37)]
  const item={x:a,z:b,rim:[ring],size:16,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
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
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.ground(a,b)
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-1.5||dy>p.y+3.8)continue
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
  cell.sites.push({...handmade,kind:'monument',id,x:h.x,z:h.z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(z>=26&&z<=151.6&&abs(x+30.2-2.75*(z-26)/125.6)<6.36)return true
    for(const [[left,start],[right],[farRight,end],[farLeft]] of approaches){
      if(z<start||z>end)continue
      const t=(z-start)/(end-start)
      if(x>=left+(farLeft-left)*t&&x<=right+(farRight-right)*t)return true
    }
    // Keep the three other drawn stair flights clear without allocating terrain slots.
    if((z>=151.6&&z<=155&&abs(x-(-33.64-3.2875*5.5))<=2.5)||
       (z>=81&&z<=84.4&&abs(x-117)<=3)||
       (z>=103&&z<=106.4&&abs(x-139)<=2.5))return true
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
    return !(abs(x-axis)<3.6&&z>toe-2&&z<toe+15) && !(abs(x+28.95)<3.6&&z>151&&z<169)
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
  const grade=(x,z)=>ground(...world(x,z))-Y
  const pier=(x,z,y,square=false,broken=false)=>{
    const n=broken?1+Math.floor(rnd()*4):7
    if(square){
      for(let j=0;j<n;j++)block(x,y+j*.43+.21,z,.82,.419,.82,pick(),rnd()*.032)
      hit(x,z,.82,.82,y,y+n*.43)
    }else drum(x,z,y,.426,n*.43,n)
    if(n===7)block(x,y+3.115,z,1.07,.21,1.07,pick())
    block(x,y+.065,z,1.04,.13,1.04,pick(old))
  }
  // Continuous gallery stepped in bays. No overlap with the Warriors terrace.
  const bay=(x,z,w,d,y)=>{
    deck(x,z,w,d,y,y-3,'#9b886b')
    block(x,y-.083,z,w,.166,d,pick())
  }
  const step=(x,z,y,w=5)=>stairs(0,x,0,z+3.4,z,w,grade(x,z+3.4),y,5,.4)
  const follow=(y,target)=>y+max(-.15,min(.15,target-y))
  let y=grade(-30.2,26)+.58
  for(let i=0;i<48;i++){
    const dz=125.6/48,z=26+(i+.5)*dz,x=-30.2+i*2.75/47
    y=follow(y,grade(x,z)+.58)
    bay(x,z,12.4,dz,y)
    for(let j=0;j<4;j++)pier(x+(j-1.5)*3.04,z,y,false,rnd()<.14)
    if(i===47)step(-27.45,151.6,y,5)
    for(const s of sides)block(x+s*6.2,y-.38,z,.13,.31,dz-.02,pick(old))
  }
  for(let i=0;i<8;i++){
    const x=-33.64-3.2875*(i+.5)
    y=follow(y,grade(x,145.3)+.58)
    bay(x,145.3,3.2875,12.6,y)
    for(let j=0;j<4;j++)pier(x,140.8+j*3,y,false,rnd()<.24)
    if(i===5)step(x,151.6,y)
  }
  const width=68.18/22
  y=grade(39.22,34)+.53
  for(let i=0;i<22;i++){
    const x=39.22+(i+.5)*width
    y=follow(y,grade(x,35.4)+.58)
    bay(x,35.4,width,19.4,y)
    if(i!==13&&i!==14){block(x,y+.35,26,width-.03,.7,.55,pick(old));hit(x,26,width,.55,y,y+.7)}
    if(i!==7&&i!==18)for(let j=0;j<5;j++){
      if(i>18&&j===2)continue
      pier(x,28+j*3.15,y,true,rnd()<(i>15?.54:.11))
    }
    if(i===7||i===18)step(i===7?63:95,45.1,y,6)
    if(i===12){
      // Shallow relief dais with paired curling feathers and spotted masks.
      rubble(x,43.28,5.4,2.04,y,1.17)
      for(let j=-3;j<=3;j++){
        const u=x+j*.71
        block(u,y+.54,44.33,.67,.91,.093,shadow)
        for(let l=0;l<12;l++){
          const t=l*PI/6
          block(u+.238*cos(t),y+.66+.24*sin(t),44.42,.106,.143,.09,pick(),t)
        }
        for(const s of sides){
          block(u+.086*s,y+.68,44.47,.087,.073,.078,light)
          block(u+.127*s,y+.31,44.46,.127,.24,.082,pick(),s*.45)
        }
        block(u,y+.535,44.45,.15,.16,.13,pick())
      }
    }
  }
  for(let i=0;i<10;i++){
    const z=43+i*4
    y=follow(y,grade(118,z)+.58)
    bay(118.45,z,22.1,4,y)
    for(let j=0;j<6;j++)if(j!==2||i>5) pier(109.5+j*3.5,z,y,false,rnd()<.67)
    if(i===9)step(117,81,y,6)
  }
  y=grade(140,65)+.58
  bay(142.25,55,25.5,20,y)
  for(let j=0;j<7;j++)for(let i=0;i<5;i++)pier(131.6+j*3.43,47+i*3.53,y,true,rnd()<.72)
  bay(138.75,84,18.5,38,y)
  for(const x of [130,138,147])rubble(x,86,.55,10,y,1.1)
  rubble(138.5,81,17.4,.55,y,1.5)
  for(const [x,w] of [[131.5,3],[138.5,7],[145.5,3]])rubble(x,91,w,.54,y,1.38)
  step(139,103,y)
  for(const points of approaches)path(points)
}
