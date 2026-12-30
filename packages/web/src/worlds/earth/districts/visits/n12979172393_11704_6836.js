// Mehrauli Park Ticket Office · OSM contributors n12979172393.
// DDA order 26 (2025) and Delhi Tourism figures 8–9. Kiosk architecture inferred.
const id='n12979172393',name='Mehrauli Park Ticket Office',owner=11704,lat=28.521744,lon=77.187553,angle=0
const W=2.9,D=4.5,H=.11,toe=4.5,round=false,high=3.94,entry=1.66,axis=-1.65
const layout=[["G", "Ticket office", 0.11, [["Ticket counter", -2.9, -0.42, 5.8, 3.22], ["Staff room", -2.9, -2.8, 3.42, 2.38], ["Service store", 0.52, -2.8, 2.38, 2.38], ["Veranda", -2.9, 2.8, 5.8, 1.7]], [[-1.65, 2.8, 1.66, 0], [-1.65, -0.42, 1.52, 0], [0.52, -1.62, 0, 1.32]]]]
const stone=["#8b7569","#846558","#ae9282","#785e52","#a27d65"]

import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==6836)return
  const k=frame.span/2149.1
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-2.8),world(W,-2.8),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:5.8*7.3,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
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
    if(abs(x)>28||abs(z)>24)return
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
    return abs(x)<3.3&&z> -3.1&&z<5||abs(x-axis)<1.35&&z>4&&z<10
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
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
    const u=axis,v=toe+3,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>1.75
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-2.9,2.9,-4.5,2.8]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Math.round(lat*1e7)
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
    hit(x,z,w-.19,d-.32,bottom,h)
    walk.push((a,b)=>{
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }

  const rail='#3b514e',sand='#e1c5a0',brick='#ac6147',buff='#f0dcc1',wood='#734636'
  function slab(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c)
    hit(x,z,w,d,y,y+h)
  }
  deck(0,.85,5.8,7.3,H,-.46,joint)
  for(let i=0;i<12;i++)for(let m=0;m<15;m++){
    const x=-2.9+(i+.5)*5.8/12,z=-2.8+(m+.5)*7.3/15
    block(x,H+.009,z,.476,.018,.478,m>=12?pick(old):pick(['#c4ad90','#d2b899','#cdb295','#d0b997']))
  }
  // Grade-following apron to the lakeside junction.
  // Connect to the existing 3 m ground paths without paving the lake.
  function apron(points,lift,tint){
    pave(points.map(([x,z])=>{const [a,b]=world(x,z);return [a,ground(a,b)+lift,b]}),lift,tint,ground,tri,0,1.72)
  }
  apron([[-2.87,4.51],[-2.63,5.58],[-1.16,6.13],[1.49,6.21],[3.74,5.15],[3.35,4.51]],.036,'#b89d79')
  apron([[2.94,4.52],[3.74,5.15],[4.83,2.54],[4.22,-1.85],[2.94,-2.13]],.038,'#b89d79')
  // Delhi Tourism figure 8, irregular rubble at the grass-to-trail edge.
  // Stationing follows OSM w89583602. Keep the junction throat clear.
  const align=[[3.8,-2.3],[23.1,10.3],[29.7,11.64]]
  const saved=seed
  for(let i=1;i<align.length;i++){
    const [x,z]=align[i-1],dx=align[i][0]-x,dz=align[i][1]-z
    const L=hypot(dx,dz),c=dx/L,s=dz/L
    for(let t=i===1?4.4:.35;t<L;t+=.32+.72*rnd()){
      if(rnd()<.24)continue
      const o=1.65+.28*rnd(),w=.21+.26*rnd(),h=.096+.09*rnd()
      const a=x+t*c-o*s,b=z+t*s+o*c
      block(a,ground(...world(a,b))-Y-.021,b,w,h,.18+rnd()*.16,pick(old),Math.atan2(s,c)+.34*rnd()-.17)
    }
  }
  seed=saved
  function panel(x,z,w,d){
    slab(x,z,w,d,H,2.94,sand)
    block(x,.36,z,w+.03,.46,d+.03,brick)
    block(x,.63,z,w+.046,.08,d+.046,buff)
  }
  panel(0,-2.71,5.8,.18)
  // Separate sills, lintels and piers keep the shutter slots open.
  for(const a of sides){
    const x=a*2.81
    slab(x,0,.18,5.6,H,1.06,sand)
    slab(x,0,.18,5.6,2.35,.7,sand)
    block(x,.36,0,.21,.46,5.63,brick)
    block(x,.63,0,.23,.08,5.65,buff)
    for(let i=0;i<6;i++){
      const z=-2.705+i*.89
      slab(x,z,.18,.2,1.17,1.18,sand)
    }
    slab(x,2.6675,.18,.265,1.17,1.18,sand)
  }
  panel(-2.655,-.42,.49,.14)
  panel(1.005,-.42,3.79,.14)
  panel(.52,-2.54,.14,.52)
  panel(.52,-.69,.14,.54)
  panel(-2.69,2.71,.42,.18)
  panel(1.04,2.71,.24,.18)
  panel(2.72,2.71,.36,.18)
  panel(-.72,2.71,.2,.18)
  for(const z of [-.42,2.71])slab(0,z,5.8,.18,2.4,.65,brick)
  slab(.52,-1.62,.14,1.32,2.4,.65,sand)
  // Twin pass windows and the projecting stone writing ledge.
  slab(.96,2.68,3.48,.39,H,.9,brick)
  slab(.96,2.7,3.58,.76,1.01,.095,light)
  for(let j=0;j<2;j++){
    const x=.15+j*1.7
    for(let i=-4;i<=4;i++)block(x+i*.151,1.967,2.72,.022,.861,.039,rail)
    block(x,1.54,2.72,1.57,.043,.068,rail)
    for(let n=0;n<4;n++)block(x+.25,1.118+n*.013,2.83,.23,.012,.14,n%2?buff:'#c8a372',.04*n)
    block(x-.32,1.167,2.51,.21,.12,.24,rail)
  }
  // Six-line tariff board. Preserve a historical document in evidence only.
  block(1.82,1.85,2.79,1.24,1.19,.06,rail)
  block(1.82,1.85,2.83,1.16,1.1,.024,buff)
  block(1.82,2.29,2.85,1.13,.156,.016,brick)
  for(let i=0;i<6;i++){
    block(1.66,2.12-i*.14,2.85,.49+rnd()*.21,.028,.012,rail)
    block(2.22,2.12-i*.14,2.85,.19,.036,.012,wood)
  }
  for(const a of sides){
    const x=a*2.65
    slab(x,4.23,.22,.22,H,2.79,brick)
    block(x,.37,4.23,.32,.49,.32,stone[2])
    for(let i=0;i<4;i++)block(x,2.58+.073*i,4.23,.26+.087*i,.076,.26+.087*i,buff)
    for(let i=0;i<6;i++){
      const z=-2.26+i*.89
      for(const side of sides)block(a*2.827,1.76,z+side*.328,.19,1.18,.042,rail)
      block(a*2.81,1.174,z,.33,.063,.78,buff)
      block(a*2.81,2.33,z,.31,.066,.78,rail)
      for(let n=0;n<7;n++)block(a*2.858,1.26+n*.162,z,.19,.069,.675,wood)
    }
  }
  slab(0,0,6.06,5.95,3.04,.19,brick)
  for(const a of sides){
    block(0,3.4,a*2.91,6.01,.37,.13,sand)
    block(0,3.613,a*2.91,6.09,.086,.19,brick)
    block(a*2.94,3.4,0,.13,.37,5.79,sand)
    block(a*2.94,3.613,0,.19,.086,5.79,brick)
  }
  for(let i=-14;i<=14;i++)block(i*.211,2.87,3.69,.148,.15,2.06,wood)
  block(0,2.97,3.72,6.21,.08,2.15,brick)
  for(let i=0;i<4;i++)block(0,2.7+i*.066,4.55,6.21+i*.032,.071,.093+i*.054,i%2?brick:buff)
  // Back-office desk, ledger stacks and supplies.
  slab(-.58,-2.38,1.42,.46,H,.82,wood)
  block(-.58,.959,-2.38,1.5,.06,.51,rail)
  block(-.58,1.009,-2.38,.37,.043,.39,buff,.18)
  for(let i=0;i<4;i++){
    const y=.24+i*.51
    slab(2.34,-1.59,.59,1.83,y,.06,wood)
    for(let n=0;n<6;n++)block(2.34,y+.226,-2.25+n*.256,.43,.329,.215,pick([sand,rail,brick,buff]))
  }
  for(const z of [-2.46,-.71])block(2.34,1.1,z,.57,2,.053,wood)
  for(let i=0;i<3;i++){
    block(-2.7,1.35+i*.33,-1.6,.075,.23,1.17,wood)
    block(-2.64,1.35+i*.33,-1.6,.072,.166,.98,buff)
  }
  // Gular, Ficus racemosa. A park-level visual inference, no observation record.
  function clusterFig(x,z){
    const base=ground(...world(x,z))-Y
    const bark=['#958675','#8a7768','#83705e','#ae9c89']
    function limb(a,b,r,q){
      for(let i=0;i<7;i++){
        const side=(p,t,j)=>P(p[0]+t*cos(2*PI*j/7),base+p[1],p[2]+t*sin(2*PI*j/7))
        quad(side(a,r,i),side(b,q,i),side(b,q,i+1),side(a,r,i+1),bark[i%4])
      }
    }
    const fork=[x+.15,2.24,z-.11]
    limb([x,-.24,z],fork,.41,.264)
    hit(x,z,.59,.59,base-.1,base+2.35)
    for(let i=0;i<6;i++){
      const a=i*2.4
      limb([x+.62*cos(a),-.08,z+.62*sin(a)],[x,.74,z],.19,.105)
      const mid=[x+1.23*cos(a),3.76+rnd(),z+1.23*sin(a)]
      limb(fork,mid,.173,.101)
      for(let j=-1;j<=1;j++){
        const b=a+j*.48,r=1.86+rnd()*1.07
        const tip=[x+r*cos(b),mid[1]+.65+rnd()*1.52,z+r*sin(b)]
        limb(mid,tip,.094,.034)
        for(let k=0;k<31;k++){
          const t=k*2.4,l=1.29*Math.sqrt(rnd()),u=tip[0]+l*cos(t),v=tip[2]+l*sin(t)
          const y=base+tip[1]+.59-.38*l*l+.28*rnd()
          const green=pick(['#456839','#56783a','#668442','#719048','#88a251'])
          for(let n=0;n<3;n++){
            const a=t+n*2.12,c=cos(a),s=sin(a)
            const A=P(u,y,v),B=P(u+.23*c+.134*s,y+.072,v+.23*s-.134*c)
            const C=P(u+.52*c,y-.09,v+.52*s),D=P(u+.23*c-.134*s,y+.072,v+.23*s+.134*c)
            quad(A,B,C,D,green)
            quad(D,C,B,A,green)
          }
        }
      }
    }
    for(let i=0;i<7;i++){
      const a=i*2.53
      for(let j=0;j<9;j++)block(x+.08+.35*cos(a)+.074*cos(j*2.4),base+1.8-i*.17-.038*j,z+.35*sin(a)+.085*sin(j*2.4),.063,.076,.063,pick(['#978e42','#a75636','#b87539']),a)
    }
  }
  clusterFig(-6.55,1.63)
}
