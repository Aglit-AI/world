// Templo de los Tableros Esculpidos · Chichén Itzá. © OpenStreetMap contributors (ODbL)
// https://www.openstreetmap.org/way/49475779
// https://commons.wikimedia.org/wiki/File:Chichen_Itza_T_Tableros_esculpidos.jpg
// Geometry fitted to the mapped outer ring. Course heights, finishes and circulation interpreted from photographs.
const id="w49475779",name="Templo de los Tableros Esculpidos",owner=4161,lat=20.6785863,lon=-88.5706305,angle=1.96
const W=9.1,D=19,H=6.1,toe=18.6,round=false,high=9.2,entry=6.6
const anchors=[[-9.9,19.03],[-9.82,-19.05],[9.69,-18.59],[9.39,18.97]]
const stone=["#beac92","#a4927e","#a59479","#caba9c","#af9077"]
const layout=[["B","Columnata",0.24,[["Pasaje abovedado",-4.3,7.5,8.6,2.4],["Sala de columnas",-8.2,-3,16.4,10.5]],[[4.3,8.7,0,2.4],[-4.3,8.7,0,2.4],[0,7.5,2,0]]],["P","Plataforma",3.84,[["Azotea",-8.5,-3,17,9.9],["Escalinata", -3.3,6.9,6.6,3.1]],[[0,6.9,6.6,0],[0,-3,5,0]]],["T","Templo",6.1,[["Atrio",-8.5,-8.1,17,5.1],["Pórtico",-6.25,-12,12.5,3.9],["Santuario",-6.25,-16.6,12.5,4]],[[0,-8.1,3,0],[0,-12.3,2,0]]]]
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const tower=owner===4161&&id[0]==="q",axis=tower?16:0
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
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,length:entry,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[tower&&["G0","G1","O0"].includes(code+n)?circle(w/2):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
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
      if(dy<p.y-(p.id==="P"?.9:.39)||dy>p.y+(p.id==="B"?2.35:3.8))continue
      const r=p.rooms.find(r=>tower&&["G0","G1"].includes(r.id)?hypot(x,z)<=r.w/2:x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(tower&&p.id==="O"&&hypot(x,z)>2.65)continue
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>56||abs(z)>56)return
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
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // Include the masonry flight in the surface sampler for late canopy placement.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...args)=>{
      if(abs(a-X)<23*k&&abs(b-Z)<23*k){
        const [x,z]=local(a,b)
        if(abs(x)<3.9&&z>6.9&&z<toe)return true
      }
      return prior?.(a,b,...args)
    }
  }
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    const [x,z]=local(a,b)
    return !clear(a,b)&&!(abs(x-(tower?14:0))<3.4&&z>0&&z<(tower?62:30))
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri},store,offset){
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
  // 3C16. Later vaulted crossing, hypostyle hall, two-room summit temple.
  // https://ojs.uel.br/revistas/uel/index.php/seminasoc/article/download/5466/4983/0#page=11
  // https://commons.wikimedia.org/wiki/File:Chichen_Itza_T_Tableros_esculpidos2.jpg
  function wall(x,z,w,d,y,h){
    block(x,y+h/2,z,w,h,d,joint)
    hit(x,z,w,d,y,y+h)
    courses(x,z,w,d,y,y+h,max(1,Math.round(h/.404)),.12)
    for(let i=0;i<Math.floor(w/.46);i++){
      const size=.45+rnd()*.15
      block(x-w/2+.24+i*.46,y+h+.049,z,.46,.11+.24*rnd(),min(size,d),pick(old))
    }
  }
  function pillar(x,z,y,h,r){
    for(let j=0;j<7;j++){
      const w=r*(j===6||!j?1.25:1)
      block(x,y+h*(j+.5)/7,z,w,h/7-.009,w,pick())
    }
    hit(x,z,r,r,y,y+h)
  }
  deck(0,-10.65,17,15.3,H,-1.25,joint)
  courses(0,-10.65,17,15.3,.09,H,14,.07)
  deck(0,3.58,17,13.16,.24,-.89,stone[3])
  deck(0,1.95,17,9.9,3.84,3.41,old[0])
  for(let z of [-1.4,1.97,5.5])for(let x of [-6.87,-4.1,-1.36,1.36,4.1,6.87]){
    pillar(x,z,.24,3.17,.61)
    block(x,3.26,z,2.8,.31,.93,pick(old))
  }
  for(const s of sides){
    wall(s*8.19,1.96,.62,9.93,.24,3.39)
    wall(s*6.4,7.19,4.21,.73,.24,2.36)
    wall(s*3.03,7.19,2.38,.73,.24,2.85)
    // Sunken panel fields and individual relief fragments on both ends.
    block(s*8.61,2.11,1.97,.16,2.36,7.57,shadow)
    for(let j=0;j<4;j++)for(let k=0;k<13;k++){
      const z=k*.56-1.39,y=1.27+j*.55
      block(s*8.71,y,z,.12,.531,.548,pick())
      for(let a=-1;a<=1;a++){
        block(s*8.79,y+.147*a,z+.058*sin(k+a),.078,.116,.133+rnd()*.15,pick(old))
        block(s*8.8,y+.129*a,z-.182,.063,.149,.057,pick())
      }
    }
    for(const z of [-1.9,5.83])block(s*8.71,2.09,z,.28,2.69,.24,light)
    for(const y of [.88,3.29])block(s*8.71,y,1.97,.27,.18,7.91,light)
    // Masonry shoulders beside the crossing.
    for(let i=0;i<19;i++){
      const y=(i+1)*2.98/19
      block(s*3.81,y/2,18.4-i*.44,1.03,y+.39,.44,pick(old))
      hit(s*3.81,18.4-i*.44,1.03,.44,-.195,y+.195)
    }
    for(let j=0;j<3;j++)block(0,2.46+.16*j,8.65+s*(1.08-.18*j),8.43,.165,.39,pick())
  }
  // Split the run above the transverse vault, leaving a real open soffit.
  stairs(0,0,0,toe,10,6.6,0,2.98,17,.61)
  stairs(0,0,0,10,6.9,6.6,2.98,3.84,6,.61)
  stairs(0,0,0,.8,-3,5,3.84,H,11,.58)
  for(const s of sides){
    wall(s*6.61,-12.37,.77,9.18,H,1.57)
    wall(s*3.62,-12.3,5.19,.61,H,2.29)
    wall(s*5.47,-8,2.07,.69,H,1.06)
    pillar(s*1.56,-8,H,2.94,.74)
    block(s*1.56,H+.32,-7.45,.88,.58,1.1,pick())
    block(s*1.56,H+.38,-6.87,.76,.14,.084,shadow)
    for(const k of sides)block(s*1.56+.231*k,H+.44,-6.817,.101,.169,.086,light)
    for(let j=0;j<8;j++)block(s*1.56+.174*sin(j),H+.65+j*.248,-7.61,.26,.167,.13,pick(old))
  }
  wall(0,-16.92,12.58,.69,H,2.36)
  deck(0,-16.06,8.97,1.06,H+.54,H,pick())
  for(let i=0;i<14;i++)block(-4.15+i*.64,H+.39,-15.52,.59,.26,.092,pick(old))
  // Worn limestone finish inferred. Keep the surveyed levels and sill heights.
  // Slim threshold courses lead into the two chambers and across the colonnade.
  for(const [y,z,w,d] of [[.24,1.97,16,9.8],[.24,8.7,8.5,2.3],[3.84,3.86,16.9,5.95],
    [H,-5.54,16.9,4.98],[H,-10.13,12.28,3.62],[H,-14.22,12.28,2.53]]){
    block(0,y+.008,z,w,.016,d,'#b5a488')
    for(let i=0;i<w*d*.36;i++){
      const x=(rnd()-.5)*(w-1),v=z+(rnd()-.5)*(d-.65)
      block(x,y+.019,v,.11+rnd()*.72,.009,.06+rnd()*.27,pick(['#bbaa90','#ac9e86','#bfae94']),rnd()*.52)
    }
  }
  for(const [y,z,n] of [[H,-8,3],[H,-12.3,3],[.24,7.25,4]]){
    for(let i=0;i<n;i++)block((i-(n-1)/2)*.72,y+.024,z,.704,.048,.56,pick())
  }
  path([[-3.9,toe],[3.9,toe],[5.44,23.1],[-4.21,22.8]])

}
