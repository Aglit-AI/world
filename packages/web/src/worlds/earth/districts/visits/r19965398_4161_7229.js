// Las Monjas · © OpenStreetMap contributors relation 19965398, outer way 49475780
// https://mayaruins.com/chichen/MaudslayMonjasMap.jpg and https://mayaruins.com/chichen/OldChichen.html
// Quarry extent, reopened chambers, restored routes and nonliteral relief motifs inferred.
const id='r19965398',name='Las Monjas',owner=4161,lat=20.678146,lon=-88.57139,angle=3.325
const W=46.5,D=18.1,H=0.24,toe=29.42,round=false,high=19.76,entry=15.87,axis=4.45
const apron=[[-3.6,toe],[12.48,toe],[11.36,37.45],[-1.4,38]]
const anchors=[[-45.35,15.26],[-46.39,-11.82],[19.91,-12.75],[20.26,1.39],[13.47,1.51],[13.52,29.35],[-4.67,29.31],[-4.51,17.92],[-21.5,18.23],[-21.56,14.83]]
const layout=[["G","Anexo oriental",0.24,[["Vestíbulo de las máscaras",-45.55,2,5.15,9.2],["Cámara axial",-40.4,4,11.8,5.2],["Antesala norte",-40.4,9.2,11.8,5.43],["Aposento norte",-28.6,9.2,6.8,5.43],["Estancia interior",-28.6,4,6.8,5.2],["Sala del patio",-40.4,-0.6,11.8,4.6],["Cuarto de servicio",-28.6,-0.6,6.8,4.6],["Patio de columnas",-42,-11.8,13.4,11.2],["Galería sur",-28.6,-11.8,6.8,11.2],["Pasaje de cantera",-0.5,4,13.8,2.65]],[[-45.55,6.6,0,1.68],[-40.4,6.6,0,1.7],[-28.6,6.6,0,1.6],[-35.5,14.63,1.6,0],[-31.7,14.63,1.6,0],[-25.2,14.63,1.7,0],[-35.5,-0.6,1.65,0],[-25,-0.6,1.7,0],[-28.6,-6.2,0,1.75],[13.3,5.32,0,2.65]]],["P","Terraza",10.67,[["Sala del extremo oriental",-17.8,-4.5,3.45,9.3],["Aposento sureste",-14.35,-4.5,5.85,4.6],["Sala de los tres vanos",-8.5,-4.5,10.5,4.6],["Aposento suroeste",2,-4.5,5.85,4.6],["Sala del extremo occidental",7.85,-4.5,3.45,9.3],["Aposento noreste",-14.35,0.1,5.85,4.7],["Aposento noroeste",2,0.1,5.85,4.7],["Cámara de apoyo",-8.5,0.1,10.5,4.7],["Terraza norte",-21.5,4.8,34.8,13.2],["Terraza sur",-21.5,-12.5,41.5,8],["Paso oriental",-21.5,-4.5,3.7,9.3],["Paso occidental",11.3,-4.5,2,9.3]],[[4.45,18,15.9,0],[-17.8,0,0,1.6],[11.3,0,0,1.6],[-11.4,-4.5,1.55,0],[-6.45,-4.5,1.55,0],[-3.25,-4.5,1.55,0],[-0.05,-4.5,1.55,0],[4.45,-4.5,1.55,0],[-11.4,4.8,1.55,0],[4.45,4.8,1.65,0],[-3.25,0.1,1.46,0]]],["T","Coronamiento",15.33,[["Cámara superior",-7.6,-0.2,8.7,4.1],["Azotea",-17.8,-4.5,29.1,9.3]],[[-3.25,4.8,4.6,0],[-3.25,3.9,1.65,0]]]]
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
      if(p.id==="G"?dy>9:dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>50||abs(z)>34)return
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
    return (round?hypot(x,z)<4.66:x> -45.6&&x<13.35&&z> -12.5&&z<(x< -21.5?14.75:18.1))||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // The main flight is stone at surface-query time as well as at draw time.
  // Do not claim the planted flanks or the lawn at the foot of the stair.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...args)=>{
      if(abs(a-X)<23*k&&abs(b-Z)<33*k){
        const [x,z]=local(a,b)
        if(abs(x-axis)<8.45&&z>17.95&&z<toe)return true
      }
      if(abs(a-X)<23*k&&abs(b-Z)<41*k){
        const [x,z]=local(a,b)
        if(z>=toe&&z<=38&&apron.every(([u,v],i)=>{
          const [r,t]=apron[(i+1)%4]
          return (r-u)*(z-v)>=(t-v)*(x-u)
        }))return true
      }
      return prior?.(a,b,...args)
    }
  }
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-45.49,-21.84,-14.6,.56],[-42,-22,.61,11.75]])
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
    if(lo===0)lo=ground(...world(...at(0,from)))-Y-.03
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
  let base=H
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
    const part=(from,to,y)=>side?wall(z,(from+to)/2,thick,to-from,y,base+top):wall((from+to)/2,z,to-from,thick,y,base+top)
    for(const [x,w] of doors){
      part(a,x-w/2,base);part(x-w/2,x+w/2,base+2.37);a=x+w/2
    }
    part(a,b,base)
  }
  function finish(x,z,w,d){
    const n=Math.ceil(w/1.3),m=Math.ceil(d/1.1)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      block(x+w*((i+.5)/n-.5),base+.011,z+d*((j+.5)/m-.5),w/n-.016,.026,d/m-.015,pick(['#b19c80','#bba98a','#b9a489','#b5a184']))
  }

  function glyph(x,y,z,n,turn=0){
    const c=cos(turn),s=sin(turn)
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*.24,a=x+c*u,b=z+s*u
      block(a,y,b,.23,.29,.139,pick(),turn)
      for(let k=0;k<4;k++){
        const dx=.039*cos(j+k)
        block(a+c*dx-s*.077,y+(k-1.5)*.055,b+s*dx+c*.077,.104+.044*sin(j+k),.044,.055,k%2?shadow:pick(old),turn)
      }
    }
  }
  function vault(x,z,w,d,y){
    const cross=w<d
    for(let j=0;j<7;j++)for(const s of sides){
      const drift=s*min(w,d)*(.49-.034*j)
      block(x+(cross?drift:0),y+2.83+j*.226,z+(cross?0:drift),cross?.68:w,.237,cross?d:.68,pick(old))
    }
  }
  // 1889 Plate 3 oriented with north at the approach. The west quarry
  // breach opens through the side of the stair foundation.
  const P1=10.67,T=15.33
  const mass=(a,b,c,d,bottom,top)=>deck((a+b)/2,(c+d)/2,b-a,d-c,top,bottom,joint)
  const floor=ground(...world(13.29,5.33))-Y+.12
  mass(-21.5,13.3,-12.5,4,-9,P1)
  mass(-21.5,13.3,6.65,18,-9,P1)
  mass(-21.5,-.5,4,6.65,-9,P1)
  mass(-.5,13.3,4,6.65,-9,floor)
  mass(-.5,13.3,4,6.65,floor+2.68,P1)
  mass(13.3,20,-12.5,1.35,-9,P1)
  for(let j=0;j<12;j++){
    const x=.35+j*1.09
    for(const s of sides)block(x,floor+1.34,5.325+s*1.32,1.07,2.61,.18,pick(old))
    block(x,floor+2.58,5.325,1, .19,2.61,pick(old))
  }
  for(let j=0;j<21;j++){
    const y=.254+j*.508
    for(let k=0;k<34;k++){
      const x=-21+k*1.02
      if(x<-4.1||x>12.9)block(x,y,18.09,1.008,.491,.21,pick(old))
      block(x,y,-12.56,1.01,.49,.19,pick(old))
    }
    for(let k=0;k<30;k++){
      const z=-11.97+k*.999
      if(z>1.44&&(z<3.57||z>7.1))block(13.36,y,z,.18,.5,.989,pick(old))
      if(z>14.4)block(-21.56,y,z,.2,.49,.99,pick())
    }
  }
  stairs(0,axis,0,toe,18,15.87,0,P1,54,.56)
  stairs(0,-3.25,0,12.68,4.8,4.6,P1,T,25,.38)
  for(const s of sides)for(let i=0;i<13;i++){
    const z=12.52-i*.597,y=P1+.5+(12.68-z)*.59
    block(-3.25+s*2.49,y,z,.39,.24,.52,pick())
  }
  // Seven independent chambers. An older eighth bay beneath the top
  // chamber is reached from the southern gallery through a side opening.
  base=P1
  finish(-4.1,11.31,34.6,13.21)
  finish(-.79,-8.49,41.17,7.93)
  finish(-3.25,.1,29,9.23)
  for(const s of sides)row(-4.5,4.8,-3.25+s*14.28,[[0,1.6]],true,.52,4.26)
  row(-17.8,11.3,4.54,[[-11.4,1.55],[4.45,1.65]],false,.52,4.26)
  row(-17.8,11.3,-4.24,[-11.4,-6.45,-3.25,-.05,4.45].map(x=>[x,1.55]),false,.52,4.26)
  for(const x of [-14.35,-8.5,2,7.85])row(-4.01,4.28,x,[],true,.42,3.95)
  row(-14.35,7.85,.1,[[-3.25,1.46]],false,.43,3.95)
  for(const [,x,z,w,d] of layout[1][3].slice(0,7))vault(x+w/2,z+d/2,w,d,P1)
  for(const x of [-11.4,4.45])glyph(x,P1+2.59,4.86,10)
  for(const s of sides){
    glyph(-3.25+s*14.62,P1+2.6,0,11,-s*PI/2)
    for(let j=0;j<38;j++)for(let k=0;k<5;k++){
      const x=-3.25+s*14.63,z=-4.23+j*.236
      block(x,P1+2.95+k*.244,z,.143,.218,.207,(j+k)%2?pick():old[2])
    }
  }
  deck(-3.25,.15,29.26,9.46,T,P1+4.21,stone[3])
  for(let j=0;j<41;j++)for(const s of sides)block(-17.65+j*.72,T-.22,.15+s*4.82,.71,.31,.37,pick())
  base=T
  row(-7.6,1.1,3.63,[[-3.25,1.65]],false,.54,3.68)
  row(-7.6,1.1,.07,[],false,.54,3.68)
  for(const x of [-7.36,.86])row(.27,3.42,x,[],true,.48,3.7)
  vault(-3.25,1.86,8.31,3.66,T)
  deck(-3.25,1.85,9,4.38,T+4.43,T+3.68,old[1])
  for(const s of sides)for(let j=0;j<3;j++){
    block(-3.25+s*2.43,T+1.07+j*.52,4,2.25,.24,.23,pick())
    block(-3.25+s*2.47,T+1.09+j*.52,4.13,.29,.64,.24,light)
  }
  // East annex on the same ground plane as the Iglesia passage.
  base=ground(...world(-45.65,6.6))-Y+.13
  deck(-33.675,7.015,23.75,15.23,base,-9,stone[1])
  deck(-32.3,-6.2,20.6,11.2,base,-9,old[1])
  finish(-33.68,7,23.5,15.1)
  row(-40.4,-21.8,14.36,[[-35.5,1.6],[-31.7,1.6],[-25.2,1.7]],false,.56,4.06)
  row(-40.4,-21.8,-.32,[[-35.5,1.65],[-25,1.7]],false,.56,4.06)
  for(const z of [4,9.2])row(-40.4,-21.8,z,[],false,.49,3.9)
  row(2,11.2,-45.28,[[6.6,1.68]],true,.54,4.15)
  row(-.6,14.63,-40.4,[[6.6,1.7]],true,.52,4.11)
  row(-11.8,14.63,-28.6,[[-6.2,1.75],[6.6,1.6]],true,.48,4.11)
  row(-11.8,14.63,-22.06,[],true,.52,4.11)
  for(const z of [2.23,10.97])row(-45.55,-40.4,z,[],false,.46,4.11)
  row(-28.6,-21.8,-11.56,[],false,.49,4.11)
  for(const [,x,z,w,d] of layout[0][3].slice(0,7))vault(x+w/2,z+d/2,w,d,base)
  for(const [x,z,w,d] of [[-31.1,7.01,18.8,15.37],[-42.92,6.6,5.35,9.34],[-25.2,-6.2,6.85,11.23]])
    deck(x,z,w,d,base+4.69,base+4.07,old[0])
  for(let i=0;i<6;i++)drum(-40+i*1.92,-10.15,base,.34,.75+rnd()*1.29,4)
  for(let j=0;j<4;j++)drum(-30.52,-2.22-j*2.12,base,.31,1.38+rnd()*.6,4)
  for(const z of [3.1,4.53,8.67,10.1])for(let j=0;j<4;j++){
    const y=base+.54+j*.94
    block(-45.66,y,z,.28,.89,1.34,pick())
    for(const q of sides){
      block(-45.83,y+.11,z+q*.31,.16,.25,.38,shadow)
      block(-45.93,y+.1,z+q*.31,.13,.13,.17,light)
      block(-45.92,y+.31,z+q*.3,.23,.114,.54,pick())
    }
    for(let i=0;i<4;i++)block(-45.9-i*.093,y+.11-i*.08,z,.19,.195,.218,pick())
  }
  glyph(-45.72,base+2.59,6.6,11,PI/2)
  for(let i=0;i<16;i++){
    const a=i*PI/15
    block(-45.7,base+3.12+.73*sin(a),6.6+.81*cos(a),.32,.21,.19,pick())
  }
  for(let j=0;j<45;j++)for(let k=0;k<3;k++)block(-40.23+j*.409,base+2.95+k*.39,14.695,.38,.367,.18,(j+k)%2?pick():old[2])
  path(apron)
}
