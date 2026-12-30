// Juego de Pelota de la Casa Colorada · © OpenStreetMap contributors https://www.openstreetmap.org/way/1350090538
// https://www.asociaciontikal.com/wp-content/uploads/2017/07/Simp28-33-Gonzalez-de-la-Mata-et-al.pdf figs 1, 3–6. World Imagery z18 66576/115675.
// Ruins. Edge wear, grade and unrecorded circulation interpreted. Worn relief motifs interpreted.
const id="w1350090538",name="Juego de Pelota de la Casa Colorada",owner=4161,lat=20.6801,lon=-88.571259,angle=0.218
const W=10.5,D=12,H=1.12,toe=12.34,round=false,high=3.12,entry=7.89,axis=0
const anchors=[]
const layout=[["C","Cancha",0.12,[["Calle de juego",-3.945,-9.28,7.89,18.56],["Acceso sur",-4,9.28,8,3.07]],[[0,12.35,7.89,0]]],["B","Banquetas",1.12,[["Banqueta de poniente",-8.155,-9.28,4.21,18.56],["Banqueta de oriente",3.945,-9.28,4.21,18.56],["Cabezal norte",-14,-11.65,33,2.35],["Retorno oriental",16.65,-9.3,2.35,14],["Basamento",-3.2,-14.2,6.4,2.55]],[[6,9.28,2,0],[-6,9.28,2,0],[0,-11.65,2,0]]]]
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
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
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
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+6,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-3.93,3.93,-12.33,9.27],[-8.14,8.14,-9.27,9.27]])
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
  // 3C10. Excavated playing surface and benches, figures 3–6.
  deck(0,1.53,7.89,21.62,.12,-1.4,'#c1b08f')
  for(let i=0;i<190;i++)block((rnd()-.5)*7.65,.131,rnd()*21.1-9.1,.11+rnd()*.28,.018,.068+rnd()*.16,pick(),rnd())
  for(const z of [-9.14,9.14])for(let j=0;j<65;j++){
    const x=(j-32)*.12
    block(x,.14,z,.117,.034,.22,pick())
    for(const s of sides)block(x,.162,z+s*.054*sin(j*.9),.125,.013,.035,s>0?shadow:light,s*.34*cos(j*.9))
  }
  for(const s of sides){
    const x=s*6.05
    deck(x,0,4.21,18.56,1.12,-1.12,joint)
    courses(x,0,4.21,18.56,-.3,1.12,5,.06)
    stairs(0,x,0,11.6,9.28,2,0,1.12,6,.26)
    for(let j=0;j<21;j++)for(let u=0;u<4;u++)
      block(s*(4.39+.88*u),1.13,(j-10)*.88,.866,.027,.864,pick())
    const back=s*7.8
    deck(back,0,.71,17,3.02,1.12,joint)
    courses(back,0,.71,17,1.12,3.02,7,.07)
    for(let j=0;j<24;j++)block(back,3.055,(j-11.5)*.706,.84,.124,.69,pick())
    // Surviving fragments. Ochre and pale arcs describe worn feather and medallion motifs.
    for(let j=0;j<3;j++){
      const z=(j-1)*7.96,w=(s<0?[2.1,2.15,2.1]:[2.17,2.12,2.14])[j]
      block(s*3.875,.61,z,.072,.73,w+.09,shadow)
      for(let a=0;a<10;a++)for(let v=0;v<3;v++){
        if(rnd()<(j===1&&s<0||!j&&s>0?.09:.34))continue
        const q=z+w*(a-4.5)/10,y=.39+.22*v
        block(s*3.825,y,q,.078,.208,w/10-.009,pick())
        for(let k=-1;k<2;k++)block(s*3.78,y+.05*k,q+.045*sin(k+a),.047,.044,.103,rnd()<.12?'#955340':pick(old),k*.25)
      }
    }
  }
  deck(2.5,-10.475,33,2.35,1.5,-1.12,old[1])
  courses(2.5,-10.475,33,2.35,-.3,1.5,6,.11)
  deck(17.825,-2.3,2.35,14,1.5,-1.15,joint)
  courses(17.825,-2.3,2.35,14,-.3,1.5,6,.15)
  deck(0,-12.925,6.4,2.55,1.5,-1.1,stone[1])
  for(const s of sides){
    stairs(PI,s*5.4,0,14.94,11.65,2.6,0,1.5,8,.23)
    for(let j=0;j<12;j++)block(s*(1.4+rnd()*1.5),1.55+(j%3)*.056,-11.98-rnd()*1.81,.31,.32,.36,pick(),rnd())
  }
  path([[-3.94,12.34],[3.94,12.34],[3.18,16.8],[-2.66,17.14]])
}
