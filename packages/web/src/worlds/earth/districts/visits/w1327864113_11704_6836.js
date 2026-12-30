// Gandhak Ki Baoli · OSM contributors w1327864113. The Stepwells of Delhi, p5.
// Interpret the taper at low water. Flight pitch and gallery recesses reconstructed.
const id='w1327864113',name='Gandhak Ki Baoli',owner=11704,lat=28.5208506,lon=77.1816515,angle=.033
const W=6,D=20,H=0,toe=20,round=false,high=1.32,entry=5,axis=0
const grove=[[7.8,13],[8.1,-4],[7.5,-17],[-6.76,-12]]
const layout=[["G", "Dargha Road", 0, [["Entry court", -5.5, 18, 11, 2], ["Gallery terrace", -5.5, -19.4, 11, 4.4]], [[0, 20, 5, 0]]], ["B1", "Pillared gallery", -2.8, [["Flight 1", -5.5, 12.2, 11.0, 5.8], ["Pillared gallery", -5.5, -19.4, 11.0, 4.4], ["Crosswalk 1", -5.5, -15, 11.0, 1.2], ["West ledge 1", -5.5, -15, 0.95, 27.2], ["East ledge 1", 4.55, -15, 0.95, 27.2]], [[0, -15, 1.48, 0]]], ["B2", "Upper passage", -5.6, [["Flight 2", -4.55, 6.3999999999999995, 9.1, 5.8], ["Upper passage", -4.55, -19.4, 9.1, 4.4], ["Crosswalk 2", -4.55, -15, 9.1, 1.2], ["West ledge 2", -4.55, -15, 0.95, 21.4], ["East ledge 2", 3.5999999999999996, -15, 0.95, 21.4]], [[0, -15, 1.48, 0]]], ["B3", "Middle passage", -8.4, [["Flight 3", -3.6, 0.6000000000000005, 7.2, 5.8], ["Middle passage", -3.6, -19.4, 7.2, 4.4], ["Crosswalk 3", -3.6, -15, 7.2, 1.2], ["West ledge 3", -3.6, -15, 0.95, 15.6], ["East ledge 3", 2.6500000000000004, -15, 0.95, 15.6]], [[0, -15, 1.48, 0]]], ["B4", "Lower passage", -11.2, [["Flight 4", -2.65, -5.2, 5.3, 5.8], ["Lower passage", -2.65, -19.4, 5.3, 4.4], ["Crosswalk 4", -2.65, -15, 5.3, 1.2], ["West ledge 4", -2.65, -15, 0.95, 9.799999999999999], ["East ledge 4", 1.7, -15, 0.95, 9.799999999999999]], [[0, -15, 1.48, 0]]], ["B5", "Well chamber", -14.0, [["Flight 5", -1.7, -11.0, 3.4, 5.8], ["Well chamber", -1.7, -19.4, 3.4, 4.4], ["Basin", -1.7, -15, 3.4, 4]], [[0, -15, 1.48, 0]]]]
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
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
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
    for(let q=0;q<plans.length;q++){
      const p=plans[q]
      if(dy<p.y-.15||dy>p.y+2.68)continue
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
        return {clipped:true,height:()=>b.base-18,contactBounds:{underside:b.base-18.1,top:b.base-18}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(abs(x)<3.55&&z>19&&z<24)return true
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
    hit(x,z,w,d-.32,bottom,h)
    walk.push((a,b)=>{
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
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


  // The approach fans west to Dargha Road. Stone cap flush with grade.
  path([[-5.7,19.98],[3,19.98],[2.2,22.4],[-5.9,22.1]])
  deck(0,19,11,2,0,-.42,joint)
  for(let i=0;i<14;i++)for(let j=0;j<3;j++)block(-5.5+(i+.5)*11/14,.008,18+(j+.5)*2/3,.775,.024,.652,pick())
  for(const sign of sides){
    block(sign*5.75,-1.1,0,.5,4.5,40,joint)
    hit(sign*5.75,0,.5,40,-4,1.15)
    hit(sign*5.75,0,.06,40,1.15,2.066)
    for(let j=0;j<40;j++){
      block(sign*5.75,1.17,j-19.5,.56,.15,.983,pick())
      for(let n=0;n<4;n++)block(sign*5.5,.14+n*.28,j-19.5,.08,.262,.973,pick(old))
    }
    for(let j=0;j<=20;j++)block(sign*5.75,1.64,2*j-20,.05,.92,.06,'#34362e')
    for(const y of [1.49,2.04])block(sign*5.75,y,0,.06,.052,40,'#45453a')
  }
  block(0,-6.46,-19.7,12,15.24,.6,shadow)
  hit(0,-19.7,12,.6,-15,1.16)
  // Each narrower flight leaves a pair of lateral maintenance walks.
  for(let i=0;i<5;i++){
    const w=5.5-.95*i,z=18-5.8*i,y=-2.8*(i+1),end=z-5.8
    stairs(PI,0,z,4.48,0,2*w,y,y+2.8,16)
    deck(0,end+.66,2*w,1.321,y,y-.24,joint)
    for(let j=0;j<10;j++)block(-w+(j+.5)*w/5,y+.008,end+.66,w/5-.015,.018,1.308,pick())
    for(const sign of sides){
      const len=z+19.4
      block(sign*(w+.2),y+1.4,z-len/2,.4,2.8,len,joint)
      hit(sign*(w+.2),z-len/2,.4,len,y,y+2.8)
      const n=Math.ceil(len/1.13)
      for(let j=0;j<n;j++){
        const a=z-(j+.5)*len/n
        for(let r=0;r<8;r++)block(sign*w,y+.176+.35*r,a,.07+rnd()*.04,.331,len/n-.017,pick(r>2?stone:old))
        if(i<4&&a<end&&a>(!i&&sign<0?-10.2:-15))block(sign*(w-.475),y+.006,a,.94,.028,len/n-.012,pick())
      }
      if(i<4){
        const start=!i&&sign<0?-10.2:-15
        deck(sign*(w-.475),(end+start)/2,.95,end-start,y,y-.31,joint)
      }
    }
    if(i<4)deck(0,-14.4,2*w-1.9,1.2,y,y-.29,stone[1])
    // A five-bay trabeated front above successive corbelled openings.
    deck(0,-17.2,2*w,4.4,y,y-.26,joint)
    for(let j=0;j<8;j++)for(let h=0;h<4;h++)block(-w+(j+.5)*w/4,y+.007,-18.85+1.1*h,w/4-.014,.019,1.084,pick(old))
    if(!i){
      for(const x of [-3.3,-1.1,1.1,3.3]){
        hit(x,-15.28,.38,.55,y,y+2.8)
        for(const [h,a,b] of [[0,.18,.6],[.18,.13,.46],[.31,1.8,.34],[2.11,.12,.46],[2.23,.13,.63],[2.36,.12,.83]])
          block(x,y+h+a/2,-15.28,b,a,b,pick())
      }
      stairs(0,-5.025,0,-10.2,-15,.95,-2.8,0,16)
      deck(0,-17.2,11,4.4,0,-.32,stone[1])
      block(0,.47,-19.6,11,.94,.75,stone[3])
    }else{
      for(const sign of sides){
        const a=w-.74
        block(sign*(w-a/2),y+1.4,-15.34,a,2.8,.68,joint)
        hit(sign*(w-a/2),-15.34,a,.68,y,y+2.8)
        for(let n=0;n<9;n++)for(let j=0;j<4;j++)
          block(sign*(.74+(j+.5)*a/4),y+.155+n*.31,-15,a/4-.013,.297,.097,pick(old))
        for(let n=0;n<3;n++)block(sign*(.73-.074*n),y+2.12+.12*n,-15.32,.17,.13,.76,light)
      }
      block(0,y+2.53,-15.34,1.49,.19,.71,light)
    }
    // Recess in the shaft masonry with stepped lintel and a worn sill.
    for(const sign of sides){
      for(let j=0;j<9;j++){
        const span=w-.73
        for(let k=0;k<3;k++)block(sign*(.73+span*(k+.5)/3),y+.155+j*.31,-19.36,span/3-.012,.292,.139,pick(old))
        block(sign*(.77-.052*max(0,j-5)),y+.155+.31*j,-19.24,.206,.299,.32,pick())
      }
    }
    block(0,y+1.4,-19.32,1.46,2.8,.14,'#443d32')
    block(0,y+.09,-19.17,1.56,.18,.46,old[2])
    block(0,y+2.47,-19.18,1.53,.21,.32,stone[1])
    for(let j=0;j<4;j++)block(0,y+2.07+.085*j,-19.22,1.2-.16*j,.076,.17,pick(old))
  }
  deck(0,-13,3.4,4,-14,-14.32,'#3b6257')
  for(let j=0;j<57;j++)block(rnd()*2.84-1.42,-13.988,-14.9+rnd()*3.8,.14+rnd()*.35,.014,.043,pick(['#56756a','#466b61','#789286']))
}
