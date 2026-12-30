// El Caracol · Chichén Itzá. © OpenStreetMap contributors (ODbL)
// https://www.openstreetmap.org/way/49475778
// https://commons.wikimedia.org/wiki/File:Chichen_Itza_Caracol2.jpg
// Geometry fitted to the mapped outer ring. Course heights, finishes and circulation interpreted from photographs.
const id="q2253987",name="El Caracol",owner=4161,lat=20.679307,lon=-88.570706,angle=2.02
const W=42,D=27,H=10.4,toe=39.5,round=false,high=22.1,entry=18
const anchors=[[-37,23.24],[-36.99,-29.48],[47.22,-29.76],[47.35,-3.77],[51.09,-3.72],[51.1,13.02],[33.11,13.01],[32.95,24.25],[28.2,24.68],[28.48,39.43],[6.24,39.61],[6.31,34.61],[-16.43,35.03],[-16.51,23.29]]
const stone=["#bab09a","#c1b8a5","#aa9c80","#cebea5","#aea088"]
const layout=[["P","Plataforma",6,[["Explanada",-36,-29,82,52]],[[16,23,18,0],[0,18,9,0]]],["G","Galerías",10.4,[["Galería interior",-4.74,-4.74,9.48,9.48],["Galería exterior",-7.6,-7.6,15.2,15.2],["Terraza",-12,-12,24,24]],[[0,7.4,1.6,0],[0,-7.4,1.6,0],[7.4,0,0,1.6],[-7.4,0,0,1.6],[0,2,1.6,0],[3.39,3.39,1.45,0],[3.39,-3.39,1.45,0],[-3.39,3.39,1.45,0],[-3.39,-3.39,1.45,0]]],["O","Observatorio",18.8,[["Cámara de observación",-2.58,-2.58,5.16,5.16]],[[0,1.9,1.6,0]]]]
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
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
      if(dy<p.y-.39||dy>p.y+3.8)continue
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

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  // Surveyed terrain already includes the mound. Hide the duplicate hillside
  // only below the solid platform and lower stair. Shader uses local -Z.
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],
      [[-36.98,46.98,-22.98,28.98],[7.04,24.96,-39.42,-22.98]])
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
  // West approach, two flights separated by an oblique crossing of the plaza.
  // https://de.wikipedia.org/wiki/Chich%C3%A9n_Itz%C3%A1#Caracol
  deck(5,-3,84,52,6,-1.7,joint)
  courses(5,-3,84,52,.06,5.82,9,.06)
  block(5,5.68,-3,84.32,.29,52.33,light)
  block(5,5.29,-3,84.16,.13,52.2,shadow)
  block(5,5.952,-3,84.04,.10,52.04,stone[1])
  deck(-5,28,22,10,1.14,-1,pick(old))
  courses(-5,28,22,10,0,1.14,3)
  stairs(0,-5,0,35,33,6,0,1.14,6,.42)
  deck(0,0,24,24,H,6,joint)
  courses(0,0,24,24,6,H,10)
  for(const s of sides){
    block(0,H-.31,12*s,24.4,.49,.4,old[0])
    block(12*s,H-.31,0,.4,.49,24.4,old[0])
    for(let n=0;n<6;n++){
      let x=s*(5.55+n*1.2)
      block(x,H+.098,11.86,.27,.31,.34,pick(old))
    }
  }
  for(const [x,from,to,w,lo,hi,n] of [[16,toe,23,18,0,6,32],[0,18.4,12,9,6,H,22]]){
    stairs(0,x,0,from,to,w,lo,hi,n,.77)
    for(const s of sides){
      const u=x+s*(w+.77)/2
      for(let j=0;j<2*n;j++){
        const f=(j+.5)/(2*n)
        for(const strand of sides)block(u+.14*strand*sin(j*.59),lo+(hi-lo)*f+.41+.08*strand*cos(j*.59),from-f*(from-to),.26,.23,(from-to)/(2*n)+.03,pick(old))
      }
      block(u,lo+.28,from+.33,.95,.5,1.44,pick())
      block(u,lo+.62,from+.39,.88,.21,1.24,shadow)
      block(u,lo+.84,from+.33,.91,.3,1.3,pick())
      for(const k of sides)block(u+k*.24,lo+.681,from+.97,.109,.25,.14,light)
    }
  }
  // Four doorways into each gallery. Inner openings rotate one eighth turn.
  const step=PI/32
  function segment(a,r,y,w,h,d,color,wall=false){
    const x=r*sin(a),z=r*cos(a)
    block(x,y,z,w,h,d,color,-a)
    if(wall)hit(x,z,w,d,y-h/2,y+h/2,-a)
  }
  for(let i=0;i<64;i++){
    const a=(i+.5)*step
    for(const [r,offset,skip,depth] of [[7.23,0,1,.82],[4.74,8,2,.73],[2.36,0,4,.49]]){
      const cut=(r>3?abs(sin(2*(a-offset*step)))<sin(2*skip*step):cos(a)>cos(skip*step))
      const lintel=cut?2.18:0
      segment(a,r,H+(lintel+5)/2,r*step+.043,5-lintel,depth,joint,true)
      for(let j=cut?5:0;j<11;j++)segment(a,r,H+.221+j*.439,(r+depth*.5)*step-.008,.429,depth+.05,pick())
      if(cut)segment(a,r,H+2.27,(r+.54)*step,.22,depth+.25,old[2])
    }
    for(const r of [3.52,5.98]){
      for(const side of sides)for(let q=0;q<4;q++){
        const u=r+side*(.81-.18*q)
        segment(a,u,H+3.23+.39*q,(u+.3)*step,.415,.51,pick(old))
      }
      segment(a,r,H+4.82,r*step+.11,.35,1.14,pick(old),true)
    }
    for(let q=0;q<4;q++)segment(a,7.65+.1*q,H+3.74+.266*q,.8,.243,.62,q===1?shadow:pick())
    // Broken, retreating rubble crown and narrow sighting reveals.
    for(let j=0;j<10;j++){
      const r=7.52-.433*j-.2*rnd(),y=H+5+j*.35
      segment(a,(r+2.16)/2,y,(r+.32)*step,.37,r-2.16,pick(old))
      segment(a,r+.044,y+.09*rnd(),r*step-.009,.32+rnd()*.31,.51,pick(old))
    }
    const front=cos(a)>.35,slit=[0,6,58].some(j=>i===j||i===(j+63)%64)
    for(let j=0;j<(front?8:1+Math.floor(4*rnd()));j++){
      if(slit&&j>=2&&j<=5)continue
      segment(a,2.98,18.97+j*.35,.337,.34,.9,pick(j===7?old:stone),true)
    }
    segment(a,2.28,18.69,.299,.22,.65,pick(),true)
  }
  // Continuous central helix. Widened core entry and treads for movement.
  block(0,14.59,0,.93,8.38,.93,old[0])
  hit(0,0,.93,.93,H,18.8)
  const polar=(r,t,y)=>P(r*sin(t),y,r*cos(t))
  for(let i=0;i<56;i++){
    const a=i*PI/14,b=a+PI/14,t=(a+b)*.5,y=H+.15*(i+1)
    quad(polar(.46,a,y),polar(.46,b,y),polar(2.14,b,y),polar(2.14,a,y),pick())
    quad(polar(.46,a,y),polar(2.14,a,y),polar(2.14,a,y-.15),polar(.46,a,y-.15),pick(old))
    // Cover the widening outside of the tread without broadening the core.
    for(const [r0,r1] of [[.46,1.6],[1.6,2.14]]){
      const inner=r0*cos((b-a)/2),mid=(inner+r1)/2
      hit(mid*sin(t),mid*cos(t),2*r1*sin((b-a)/2),r1-inner,y-.144,y,-t,{stair:true})
    }
    if(i<48)segment(t,1.25,y-.12,.351,.16,1.57,pick(old))
    else segment(t,1.25,y-.12,.351,.16,1.57,pick())
  }
  for(let i=0;i<20;i++){
    const a=(i+.5)*PI/14
    segment(a,1.26,18.675,.466,.25,1.65,pick(),true)
  }
  // Interpreted wear on the limestone landing. The stair axes are offset
  // sixteen metres. Carry the worn surface around to the second flight.
  for(let i=0;i<32;i++){
    const u=i/31,x=16*(1-u),z=22.7-3.9*u
    block(x,6.012,z,.66,.02,Math.min(2.7,.54+u*8),'#b4a38a')
    for(let j=0;j<4;j++)block(x+rnd()*.4,6.025,z+(rnd()-.5)*Math.min(2.6,.5+u*8),
      .14+rnd()*.35,.013,.13+rnd()*.21,pick(['#bbaa91','#ac9b83','#c1b298']),rnd()*.45)
  }
  path([[6,toe],[26,toe],[22,45],[9,45]])

}
