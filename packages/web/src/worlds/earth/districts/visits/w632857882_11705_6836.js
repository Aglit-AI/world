// OSM contributors way 632857882. ASI inventory no. 90, PDF p142, north-facing entrance.
// Main chamber, western niche and two returning stairs from plan. Heights and finishes interpreted.
const id='w632857882',name='Azim Khan’s Tomb',owner=11705,lat=28.5217775,lon=77.1905415,angle=3.08519265359
const W=7.675,D=6.96,H=1.86,toe=13.35,round=false,high=15.47,entry=2.32,axis=0
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const grove=[[-11.4,-9.83],[12.83,7.3],[14.1,-2.75],[-13.2,13.17],[9.2,18.22]]
const layout=[["G", "Tomb", 1.86, [["Tomb chamber", -4.52, -4.5, 9.04, 9], ["West niche", 4.52, -0.85, 1.17, 1.7], ["East passage", -7.7, -1.17, 3.18, 2.34], ["North stair", -7.24, 1.17, 5.54, 5.3], ["South stair", -7.24, -6.47, 5.54, 5.3], ["North threshold", -1.16, 4.5, 2.32, 2.5], ["South threshold", -1.16, -7, 2.32, 2.5]], [[0, 6.8, 2.32, 0], [0, -6.8, 2.32, 0], [-4.52, 0, 0, 2.34], [-6.35, 1.17, 1.56, 0], [-6.35, -1.17, 1.56, 0]]], ["R", "Roof", 8.02, [["North landing", -1.7, 4.82, 3.4, 1.7], ["South landing", -1.7, -6.52, 3.4, 1.7], ["Parapet walk", -7.66, -6.94, 15.32, 13.88]], [[0, 5.8, 2.1, 0], [0, -5.8, 2.1, 0]]]]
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
  if(i!==owner||j!==6836)return
  const k=frame.span/2149.1
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length!==4||!r.every(p=>anchors.some(([x,z])=>{
      const [u,v]=local(...p)
      return hypot(x-u,z-v)<.91
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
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
  for(const p of plans)for(const s of sides)p.features.push({kind:'stairs',name:s>0?'North stair':'South stair',x:-6.35,z:s*4.9,id:id+p.id+s,connectionId:id+'-stair-'+s,to:[p.id==='G'?'R':'G']})
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.42||dy>p.y+5.78)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(x>=-7.16&&x<=-5.54&&abs(z)>=1.17&&abs(z)<=4.94)return state.Y+H+3.11*min(1,(abs(z)-1.17)/3.55)
    if(x>=-5.46&&x<=-1.65&&abs(abs(z)-5.7)<=.76)return state.Y+4.97+3.05*min(1,(x+5.46)/3.59)
    // Direct arrival inside the cut terrain must resolve onto the plinth.
    if(abs(x)<W-.02&&abs(z)<D-.02&&y<H-.44)return state.Y+H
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
    if(x< -7&&x> -17&&abs(z)<2.2||abs(x)<3.65&&z>4&&z<37||abs(x)<2.44&&z< -4&&z> -15||abs(x)<10&&abs(z)<10)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const [x,z] of grove){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden'])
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
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>{
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/(length-(hi-lo>3 ? .22 : 0))))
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

  const dark='#49352d',rose='#af7359',lime='#ebd3ac',plaster='#d4ad86',silt='#c69d77',rust='#834b37'
  const R=8.02,M=4.97
  function mass(x,z,w,d,y,h,color){
    block(x,y+h/2,z,w,h,d,color)
    hit(x,z,w,d,y,y+h)
  }
  function sheet(a,b,c,d,col){quad(a,b,c,d,col);quad(d,c,b,a,col)}
  // Keep the base against the slope even when the terrain is higher behind the approach.
  const depths=anchors.map(([x,z])=>ground(...world(x,z))-Y)
  const base=min(-1.2,...depths)-.28
  deck(0,0,2*W,2*D,H,base,joint)
  const eastFoot=ground(...world(-13.8,0))-Y
  stairs(PI/2,0,0,13.8,W,2.06,eastFoot,H,max(8,Math.ceil(abs(H-eastFoot)/.178)),.13)
  path([[-13.8,-1.06],[-13.8,1.06],[-18.4,1.38],[-18.4,-1.38]])
  courses(0,0,2*W,2*D,base,H,Math.ceil((H-base)/.32),.041)
  for(const s of sides){
    const lo=ground(...world(0,s*toe))-Y
    stairs(s>0?0:PI,0,0,toe,D,s>0?3.14:2.47,lo,H,max(6,Math.ceil(abs(H-lo)/.176)),.17)
    // Sandstone cheeks and rubble fragments on the rocky outcrop.
    for(let i=0;i<10;i++){
      const x=s*(3.1+i*.64),z=8.6+2.1*rnd(),y=ground(...world(x,z))-Y
      const h=.38+rnd()*1.16
      block(x,y+.16,z,1.28,h,1.64,pick(old),.67*rnd())
      hit(x,z,1.08,1.23,y-.42,y+.16+h/2)
    }
  }
  for(let j=0;j<10;j++){
    const z=toe+j*1.98
    path([[-1.63,z],[1.63,z],[1.63,z+1.98],[-1.63,z+1.98]])
  }
  path([[-1.48,-toe],[1.48,-toe],[1.54,-19.82],[-1.53,-19.82]])
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)
    block(i*.814,H+.017,j*.81,.802,.038,.797,pick([lime,'#d4bc9f','#d6c2aa']))
  // Flush stone outlines from the plan. No raised cenotaph survives.
  for(const [x,z,w,d] of [[2.2,.26,1.64,3.29],[.51,.19,1.37,2.76],[-.72,.23,1.13,2.18],[-2.73,.19,1.11,2.22],[3.5,3.14,1.24,2.21],[.45,2.95,1.05,2],[-1.1,2.95,1.03,2],[-2.75,2.73,1.19,2]]){
    block(x,H+.041,z,w,.021,d,stone[1])
    block(x,H+.056,z,w-.12,.02,d-.12,light)
  }
  // Openings on three axes and a shallow west recess.
  for(const s of sides){
    mass(4.99,s*2.675,.94,3.65,H,R-H,plaster)
    mass(-4.96,s*2.835,.88,3.33,H,R-H,lime)
    mass(6.59,s*3.71,2.17,5.98,H,R-H,plaster)
    mass(2.86*s,5.6,3.4,2.2,H,s<0?2.37:R-H,plaster)
    mass(2.86*s,-5.6,3.4,2.2,H,s<0?2.37:R-H,plaster)
    mass(-7.46,s*3.99,.43,5.64,H,R-H,plaster)
    mass(-5.94,s*6.73,2.99,.46,H,R-H,plaster)
    mass(-3.47,s*4.64,3.99,.24,H,R-H,plaster)
    mass(-3.47,s*6.63,3.99,.27,H,R-H,plaster)
    for(let j=0;j<5;j++){
      block(1.38*s,H+1.63+j*.21,6.728,.34,.191,.165,pick())
    }
  }
  mass(6.67,0,1.95,1.78,H,R-H,lime)
  mass(5.11,0,1.19,1.72,H+3.18,R-H-3.18,plaster)
  mass(-6.08,0,3.12,2.34,H+3.69,R-H-3.69,plaster)
  for(const s of sides){
    mass(0,s*5.6,2.32,2.2,H+2.83,R-H-2.83,plaster)
    // Deep projecting frame, cusped threshold and recessed upper light.
    for(const side of sides){
      block(2.39*side,H+3.36,s*6.82,2.35,6.72,.28,plaster)
      block(1.33*side,H+1.39,s*6.99,.26,2.78,.13,lime)
      block(2.72*side,H+2.18,s*6.992,.72,1.11,.113,silt)
      block(2.72*side,H+2.18,s*7.053,.48,.78,.067,shadow)
      block(2.72*side,H+2.11,s*7.099,.37,.56,.038,plaster)
      for(let j=0;j<18;j++){
        const edge=(k,g)=>{const q=k/18;return P(side*(1.66+g)*(1-q*q),H+2.9+(1.64+g)*q,s*7.014)}
        sheet(edge(j,0),edge(j+1,0),edge(j+1,.16),edge(j,.16),lime)
      }
      for(let j=0;j<4;j++)block(side*(1.11-.117*j),H+2.26+.164*j,s*6.85,.291,.179,.27,plaster)
    }
    block(0,H+4.78,s*6.84,2.47,3.82,.26,plaster)
    block(0,H+3.61,s*6.996,1.06,1.06,.063,shadow)
    block(0,H+3.59,s*7.04,.87,.93,.041,dark)
    block(0,H+6.65,s*6.91,7.27,.19,.43,lime)
    // The ascending runs turn in opposite eastern corners as in the ASI plan.
    stairs(s>0?PI:0,-6.35,0,-1.17,-4.94,1.64,H,M,19)
    deck(-6.35,5.7*s,1.78,1.52,M,H,stone[1])
    stairs(PI/2,0,s*5.7,5.46,1.65,1.52,M,R,19)
    // Separate collision edges from the sloped surface to allow a full capsule onto the landing.
    for(let j=0;j<13;j++)block(3.75+j*.27,H+5.94,s*6.74,.245,.23,.22,lime)
  }
  // Shallow plaster borders and vault transitions on the chamber side of each opening.
  for(let j=0;j<4;j++){
    const t=j*PI/2,c=cos(t),sn=sin(t),v=j%2?4.44:4.42
    const at=(u,h,z)=>P(c*u-sn*z,H+h,sn*u+c*z)
    const trim=(x,h,z,w,b,d,color)=>block(c*x-sn*z,H+h,sn*x+c*z,w,b,d,color,t)
    for(const sign of sides){
      const r=j===3?1.08:1.41
      trim(sign*r,1.5,v,.127,3,.104,lime)
      for(let i=0;i<20;i++){
        const profile=(n,g)=>{const q=n/20;return at(sign*(r+g)*(1-q*q),3+(1.36+g)*q,v-.056)}
        sheet(profile(i,0),profile(i+1,0),profile(i+1,.127),profile(i,.127),lime)
      }
      trim(sign*2.66,2.45,v,.79,1.31,.064,silt)
      trim(sign*2.66,2.45,v-.042,.59,1.1,.051,plaster)
      trim(sign*3.95,2.64,v,.19,5.28,.145,lime)
      for(const h of [.33,.51])trim(sign*2.95,h,v,2.99,.084,.089,silt)
    }
    for(const h of [5.05,5.24,5.76])trim(0,h,v,8.94,.099,.109,lime)
    for(let i=-9;i<=9;i++)trim(i*.448,5.49,v,.273,.201,.089,i%2?plaster:silt)
    // Small squinches span the square corners beneath the circular drum.
    for(let i=0;i<9;i++){
      const a=4.31-i*.108
      block(c*a-sn*a,H+4.64+i*.17,sn*a+c*a,.52,.176,.75+i*.34,pick([plaster,silt,lime]),t+PI/4)
    }
  }
  // Roof walking bands leave both stairwells and the interior of the dome open.
  deck(6.09,0,3.16,13.16,R,R-.22,stone[2])
  for(const s of sides)deck(1.43,5.52*s,6.16,2.12,R,R-.22,stone[2])
  deck(-5,0,1,9.73,R,R-.22,stone[2])
  deck(-6.37,0,1.67,2.32,R,R-.22,stone[2])
  hit(0,0,9.01,9.01,R-.19,R+1.75)
  for(const s of sides){
    mass(0,s*6.78,15.33,.36,R,.46,plaster)
    mass(s*7.48,0,.38,13.21,R,.46,plaster)
    for(let i=-10;i<=10;i++){
      for(const [x,z] of [[i*.714,s*6.78],[s*7.48,i*.631]]){
        block(x,R+.53,z,.391,.28,.37,plaster)
        block(x,R+.717,z,.245,.139,.238,lime)
      }
    }
  }
  // Octagonal drum with a modeled interior vault and bands of incised ornament.
  for(let j=0;j<32;j++){
    const a=j*PI/16,b=(j+1)*PI/16
    const at=(t,r,h)=>P(r*cos(t),R+h,r*sin(t))
    sheet(at(a,4.53,-.2),at(b,4.53,-.2),at(b,4.53,1.6),at(a,4.53,1.6),plaster)
    for(let k=0;k<16;k++){
      const p=(t,i)=>at(t,4.52*cos(i*PI/32),1.6+4.88*sin(i*PI/32))
      sheet(p(a,k),p(b,k),p(b,k+1),p(a,k+1),k===1?lime:'#d8b894')
    }
    block(4.48*cos(a),R+1.52,4.48*sin(a),.22,.144,.921,lime,a)
    block(4.48*cos(a),R+1.69,4.48*sin(a),.223,.26,.329,plaster,a)
  }
  for(let j=0;j<7;j++)block(0,R+6.51+j*.118,0,1.16-j*.163,.13,1.16-j*.163,pick(old),j*.37)
}
