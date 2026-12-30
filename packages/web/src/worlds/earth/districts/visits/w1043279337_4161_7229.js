// Casa de la Lima · © OpenStreetMap contributors https://www.openstreetmap.org/way/1043279337
// https://www.haciendachichen.com/rooms · photographic references gr19 gr13 gr15
// Guest cottage use, game name, elevations, furniture layout and path alignment inferred.
const id='w1043279337',name='Casa de la Lima',owner=4161,lat=20.675535875,lon=-88.56928245,angle=3.511
const W=6.585,D=5.3,H=0.36,toe=D+0.91,round=false,high=6.1,entry=2.5,axis=0
const route=[[8.58,11.21],[12.92,33.67],[23.81,56.26],[25.55,66.31]]
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const count=1,bay=2*W/count,F=2.82,R=-2.52,suite=false,design=2
const layout=[["G","Casa de la Lima",0.36,[["Baño",-6.585,-5.3,7.2435,2.78],["Ropería",0.6585,-5.3,5.9265,2.78],["Dormitorio",-6.585,-2.52,13.17,5.34],["Terraza",-6.585,2.82,13.17,2.48]],[[0,5.3,2.5,0],[0,2.82,1.64,0],[-2.5023,-2.52,1.28,0],[3.5032,-2.52,1.18,0]]]]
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
      return hypot(u-a,v-b)<.82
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
    if(z>=toe+5.83&&z<=toe+9.25&&abs(x-axis)<=1.02)return true
    if(z>=D&&z<=toe+5.83&&abs(x)<W+2){
      if(z>=toe+3.96)return true
      for(let i=0;i<count;i++)if(abs(x+W-bay*(i+.5))<(design===1&&z<toe?bay/2:1.26))return true
    }
    for(let j=1;j<route.length;j++){
      const [a,b]=route[j-1],[c,d]=route[j],u=c-a,v=d-b
      const t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
      if(hypot(x-a-u*t,z-b-v*t)<1.02)return true
    }
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
  const dark='#44251e',wood='#72412b',white='#fff0d1',clay='#b65532'
  const stucco=['#f4cd83','#ffdb87','#d8ac74','#c57850'][design]
  const stripe=['#b13132','#18847d','#5f458d','#e69921','#124d58','#cb4a74']
  const y=H,edge=H+3.22,rise=[2.03,1.2,1.64,1.68][design]
  const top=z=>edge+rise*(1-abs(z)/(D+.58))
  deck(0,0,2*W,2*D,H,-2,'#aa7759')
  courses(0,0,2*W,2*D,-.38,H,4)
  const nx=Math.ceil(2*W/.68),nz=Math.ceil(2*D/.68)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    block(W*((2*i+1)/nx-1),y+.011,D*((2*j+1)/nz-1),2*W/nx-.008,.023,2*D/nz-.008,
      pick(design===1?['#cb9274','#bd886d','#d69974']:['#d1a080','#c8906d','#bb8463']))
  function panel(a,b,c,d,color){
    quad(a,b,c,d,color);quad(d,c,b,a,color)
  }
  // Split gable over open vaulted rooms. Narrow rolls follow the pitch.
  for(const s of sides){
    const p=(x,z,h=0)=>P(x,top(z)+h,z*s)
    const w=W+.61,d=D+.58
    panel(p(-w,0),p(w,0),p(w,d),p(-w,d),'#a63e26')
    panel(p(-w,0,-.12),p(w,0,-.12),p(w,d,-.12),p(-w,d,-.12),'#f4d6aa')
    block(0,edge-.036,d*s,2*w,.215,.134,'#8e3627')
    for(let i=0;i<=Math.ceil(w*9);i++){
      const x=-w+i*2*w/Math.ceil(w*9)
      panel(p(x-.039,0),p(x,0,.063),p(x,d,.063),p(x-.039,d),'#d36c46')
      panel(p(x+.039,0),p(x,0,.063),p(x,d,.063),p(x+.039,d),'#773426')
      if(i%5===0){
        for(const l of [-.067,.067])panel(p(x+l,0,-.12),p(x+l,0,-.26),p(x+l,d,-.26),p(x+l,d,-.12),wood)
        panel(p(x-.067,0,-.26),p(x+.067,0,-.26),p(x+.067,d,-.26),p(x-.067,d,-.26),dark)
      }
    }
  }
  block(0,top(0)+.03,0,2*W+1.32,.156,.22,clay)
  function wall(x,z,w,d,lo=0,h=3.16,col=stucco){
    block(x,y+(lo+h)/2,z,w,h-lo,d,col)
    hit(x,z,w,d,y+lo,y+h)
    if(!lo)block(x,y+.085,z,w+.032,.17,d+.032,wood)
  }
  function cross(a,b,z,holes,color){
    const section=(u,v,lo=0)=>{if(v-u>.002)wall((u+v)/2,z,v-u,.194,lo,top(z)-y-.12,color)}
    for(const [x,w,window] of holes){
      section(a,x-w/2);section(x-w/2,x+w/2,window?2.28:2.41)
      if(window){
        wall(x,z,w,.194,0,.86,color)
        hit(x,z,w,.14,y+.86,y+2.28)
        for(let j=-3;j<=3;j++)block(x+j*w/7,y+1.56,z,.025,1.46,.055,dark)
        block(x,y+.88,z,w+.22,.12,.34,white)
        for(const s of sides){
          block(x+s*(w/2+.21),y+1.58,z+.15,.405,1.56,.086,wood)
          for(let k=0;k<10;k++)block(x+s*(w/2+.21),y+.952+k*.14,z+.207,.346,.09,.035,dark)
          block(x+s*w*.392,y+1.58,z-.143,w*.193,1.54,.08,white)
        }
      }
      for(const s of sides)block(x+s*(w/2+.048),y+1.21,z,.101,2.42,.248,dark)
      block(x,y+2.46,z,w+.21,.125,.245,wood)
      a=x+w/2
    }
    section(a,b)
  }
  function partition(x,z1,z2){
    wall(x,(z1+z2)/2,.19,z2-z1,0,3.06,'#f1d398')
    for(const [a,b] of [[z1,min(z2,0)],[max(z1,0),z2]])if(b>a)
      panel(P(x,y+3.05,a),P(x,y+3.05,b),P(x,top(b)-.116,b),P(x,top(a)-.116,a),'#f1d398')
  }
  function bed(x,z,s,w,index){
    const a=x+s*(bay/2-1.34),u=a+s*1.06
    table(a,z,2.06,w,.36,wood)
    block(a,y+.506,z,2.08,.273,w+.03,'#fff5df')
    block(u,y+.728,z,.125,1.16,w+.06,dark)
    for(let j=0;j<8;j++)block(u-s*.083,y+.97,z+w*(j-3.5)/8,.061,.601,w/8-.027,design===2?'#372a29':wood)
    for(let j=0;j<10;j++)block(a-s*(.47+j*.051),y+.652,z,.052,.025,w+.058,stripe[(j+index)%6])
    for(const t of sides){
      block(a+s*.683,y+.732,z+t*w*.22,.464,.192,w*.4,white)
      block(a+s*.39,y+.805,z+t*w*.201,.165,.321,w*.32,stripe[(index+design)%6])
    }
    hit(a,z,2.13,w,y,y+.65)
  }
  function table(x,z,w,d,y,color){
    for(const s of sides)for(const t of sides)block(x+s*(w/2-.089),H+y/2,z+t*(d/2-.09),.104,y,.104,dark)
    block(x,H+y,z,w,.095,d,color)
    hit(x,z,w,d,H,H+y+.05)
  }
  function plant(x,z,y,h){
    const r=h*.19
    for(let i=0;i<4;i++)block(x,y+h*(.06+i*.101),z,r*(1.21+.28*i),h*.112,r*(1.21+.28*i),i===3?'#c3673d':'#934730',.18)
    for(let i=0;i<13;i++){
      const a=i*2.4,dx=cos(a),dz=sin(a),l=h*(.27+rnd()*.29),w=h*.087
      const leaf=(v,b,u)=>P(x+dx*l*v+dz*w*u,y+b*h,z+dz*l*v-dx*w*u)
      const c=pick(['#314f22','#578336','#396528','#80a346'])
      const A=leaf(0,.39,0),B=leaf(.56,.85,1),C=leaf(1,.62+rnd()*.48,0),D=leaf(.56,.85,-1)
      quad(A,B,C,D,c);quad(D,C,B,A,c)
    }
    hit(x,z,2*r,2*r,y,y+h*.49)
  }
  for(let i=0;i<=count;i++){
    const x=-W+.104+i*(2*W-.208)/count
    partition(x,-D+.085,F)
    const post=design===1?white:dark
    block(x,y+1.63,D-.22,.218,3.26,.218,post)
    hit(x,D-.22,.218,.218,y,y+3.2)
    for(const v of [.19,2.98,3.09])block(x,y+v,D-.22,.344,.136,.344,post)
  }
  block(0,y+3.068,D-.22,2*W+.36,.19,.233,wood)
  cross(-W,W,-D+.1,[],white)
  for(let i=0;i<count;i++){
    const x=-W+bay*(i+.5),l=x-bay/2,r=x+bay/2
    const dbl=design===1&&i===0
    const split=suite?F-3.25:F
    const z=(split+R)/2
    cross(l,r,F,[[x-bay*.311,1.02,true],[x,1.64],[x+bay*.311,1.02,true]],stucco)
    cross(l,r,R,[[x-bay*.19,1.28],[x+bay*.266,1.18]],white)
    partition(l+bay*.55,-D+.1,R)
    if(suite){
      cross(l,r,split,[[x,2.22]],white)
      table(l+.726,F-1.58,.89,1.88,.412,wood)
      block(l+.42,y+.742,F-1.58,.191,.752,1.95,'#48756b')
      for(const s of sides)block(l+.73,y+.539,F-1.58+.461*s,.76,.18,.89,'#5e9184')
      table(r-.641,F-1.66,.79,1.69,.85,dark)
      block(r-.631,y+.921,F-1.55,.51,.062,.421,'#fff2c1')
      plant(r-.58,F-2.28,y+.91,.55)
    }
    bed(x,z,-1,dbl?1.36:1.78,i)
    if(dbl)bed(x,z,1,1.36,i+3)
    else{
      table(r-.536,z,.83,1.69,.82,dark)
      block(r-.191,y+1.69,z,.14,1.33,1.24,wood)
      block(r-.271,y+1.69,z,.041,1.11,1.06,'#97b6b6')
      for(const b of sides)block(r-.58,y+.961,z+.566*b,.215,.244,.146,clay)
    }
    // Reclaimed limestone headwall, niche, quilted textile and reading bench.
    for(let j=0;j<11;j++){
      let b=R+.16
      while(b<split-.17){
        const len=min(split-.14-b,.33+rnd()*.69)
        block(l+.143,y+.148+j*.27,b+len/2,.086,.257,len-.012,pick(['#aa8962','#bf976d','#b8a186','#856748','#d8b58a']))
        b+=len
      }
    }
    const nx=l+1.11
    block(nx,y+1.142,split-.135,1.14,1.71,.052,'#876343')
    for(let j=0;j<13;j++){
      const a=PI*j/13,b=PI*(j+1)/13
      const rim=(t,r)=>P(nx+r*cos(t),y+1.96+r*sin(t),split-.178)
      panel(rim(a,.53),rim(a,.69),rim(b,.69),rim(b,.53),'#f3dab5')
      const m=P(nx,y+1.96,split-.17)
      tri(m,rim(a,.53),rim(b,.53),'#876343');tri(m,rim(b,.53),rim(a,.53),'#876343')
    }
    for(const s of sides)block(nx+s*.61,y+1.121,split-.171,.16,1.705,.079,'#f4ddbc')
    block(nx,y+1.05,split-.256,1.34,.099,.362,'#f5dbb0')
    plant(nx,split-.272,y+1.101,.645)
    table(l+2.85,z,.454,1.57,.405,wood)
    for(let j=0;j<7;j++)block(l+2.661+j*.062,y+.474,z,.051,.063,1.58,dark)
    // Framed woven panels, wall lights and bedside details.
    const motif=x+bay*.021
    block(motif,H+1.69,R+.118,.84,1.17,.058,dark)
    block(motif,H+1.69,R+.155,.738,1.075,.022,white)
    for(let u=-4;u<=4;u++)for(let v=-5;v<=5;v++){
      const q=abs(u)+abs(v)
      if(q>5)continue
      block(motif+u*.069,H+1.69+v*.081,R+.176,.067,.08,.018,stripe[(design+i+q)%6])
    }
    for(const s of sides){
      block(x+s*1.035,H+2.096,F+.18,.129,.238,.159,dark)
      block(x+s*1.035,H+2.304,F+.21,.184,.227,.178,'#ffdb86')
      block(x+s*1.035,H+2.443,F+.21,.236,.06,.232,wood)
    }
    const bx=l+.515,bz=z+(dbl?1.137:1.36)
    table(bx,bz,.606,.638,.568,dark)
    block(bx,H+.755,bz,.086,.36,.082,wood)
    block(bx,H+1.025,bz,.363,.306,.363,white)
    // Basin, framed mirror, shower, linen storage and folded towels.
    const sink=l+bay*.38
    table(sink,-D+.57,.96,.68,.825,wood)
    block(sink,y+.899,-D+.54,.79,.123,.52,white)
    block(sink,y+.963,-D+.52,.54,.021,.37,'#afbfc3')
    block(sink,y+1.675,-D+.23,.87,1.04,.11,wood)
    block(sink,y+1.675,-D+.299,.724,.91,.041,'#9fc2c6')
    block(l+.68,y+.044,-D+.78,1.03,.069,1.13,'#89b1a9')
    block(l+.69,y+1.42,-D+.249,.045,1.58,.06,'#aaa59a')
    block(l+.69,y+2.19,-D+.443,.233,.054,.446,'#aaa59a')
    block(l+.47,y+.284,R-.578,.43,.553,.59,white)
    hit(l+.47,R-.578,.43,.59,y,y+.57)
    for(let j=0;j<4;j++){
      block(r-bay*.218,y+.36+j*.521,-D+.47,bay*.375,.074,.54,wood)
      for(let k=0;k<=j;k++)block(r-bay*.218,y+.459+j*.521+k*.096,-D+.47,.605,.089,.382,k%2?white:'#d6cab4')
    }
    hit(r-bay*.218,-D+.47,bay*.375,.54,y,y+2.13)
    // Porch furniture leaves a straight path from the stair to each key.
    const v=F+(D-F)*.51
    table(l+.84,v,.603,.636,.46,wood)
    for(const b of sides)block(l+.84+b*.27,y+.332,v,.075,.103,.94,dark)
    for(let j=0;j<6;j++)block(l+.59+j*.099,y+.844,v-.257,.059,.869,.072,wood)
    block(l+.84,y+.845,v-.184,.49,.584,.115,stripe[(i+design)%6])
    if(count===1){
      const point=(a,s)=>P(x+1.055+2.976*a,y+1.46-3.52*a*(1-a)+s*s*.07,D-.49+s*.394*sin(PI*a))
      for(let j=0;j<24;j++)for(let k=-3;k<3;k++){
        const a=j/24,b=(j+1)/24,u=k/3,v=(k+1)/3
        panel(point(a,u),point(a,v),point(b,v),point(b,u),stripe[(k+3+design)%6])
      }
      block(x+1.055,y+1.61,D-.49,.102,3.22,.102,dark)
      hit(x+2.526,D-.49,3,.61,y+.42,y+1.43)
    }else plant(r-.61,v,H,1.37)
    stairs(0,x,0,toe,D,design===1?bay-.08:2.5,ground(...world(x,toe))-Y,H,Math.round(H/.18))
    path([[x-1.19,toe],[x+1.19,toe],[x+1.02,toe+4],[x-1.02,toe+4]])
  }
  path([[-W-2,toe+3.97],[W+2,toe+3.97],[W+2,toe+5.83],[-W-2,toe+5.83]])
  path([[axis-1.02,toe+5.83],[axis+1.02,toe+5.83],[axis+1.02,toe+9.25],[axis-1.02,toe+9.25]])
  for(const s of sides){
    const x=s*(W+.88),z=D+1.67
    plant(x,z,ground(...world(x,z))-Y,1.68)
  }
  function palm(x,z,h){
    const y=ground(...world(x,z))-Y
    for(let j=0;j<21;j++){
      const w=.53-.008*j
      block(x,y+(j+.5)*h/21,z,w,h/21+.015,w,pick(['#865632','#916341','#745030']),j*.44)
      block(x,y+(j+.95)*h/21,z,w+.036,.039,w+.036,'#684328',j*.44)
    }
    hit(x,z,.5,.5,y,y+h)
    for(let j=0;j<13;j++){
      const t=j*2.4,dx=cos(t),dz=sin(t),l=2.34+rnd()*1.21,rise=.4+(j%4)*.59
      const at=(v,u,d)=>P(x+dx*l*v-dz*u,y+h+rise*v+3.12*v-4.72*v*v-d,z+dz*l*v+dx*u)
      const c=pick(['#427430','#266038','#649334','#365d24'])
      for(let i=0;i<14;i++){
        const v=i/14,w=.068+.426*sin(v*PI)
        for(const s of sides){
          const a=at(v,0,0),b=at(v+.072,0,0),d=at(v+.107,w*s,.19),e=at(v+.061,w*s,.2)
          quad(a,b,d,e,c);quad(e,d,b,a,c)
        }
      }
    }
  }
  // Connect to the next terrace using a terrain-following path.
  for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1],[c,d]=route[j],len=hypot(c-a,d-b)
    const at=(u,v)=>[a+(c-a)*u+(d-b)*v/len,b+(d-b)*u-(c-a)*v/len]
    path([at(0,-.98),at(0,.98),at(1,.98),at(1,-.98)])
    for(const s of sides){
      const [x,z]=at(.34+s*.12,3.06*s)
      palm(x,z,6.8+rnd()*2.9)
      for(let i=0;i<4;i++){
        const [p,q]=at(.34+s*.12+(i-2)*.047,s*(2.29+rnd()*.56))
        plant(p,q,ground(...world(p,q))-Y,1.32+rnd()*.7)
      }
    }
  }
  for(const s of sides)palm(s*(W+.96),D-.18,6.3+rnd()*2.5)
}
