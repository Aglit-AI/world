// Jamali Kamali, Mehrauli. OSM contributors n1038393170 inside w89583601.
// ASI 87960 p162, WMF Mehrauli park. Scale, ornamental pattern and garden paths interpreted.
const id='n1038393170',name='Jamali Kamali Tomb',owner=11704,lat=28.5198643,lon=77.1871761,angle=.183
const W=4.37,D=4.37,H=.47,toe=5.74,round=false,high=6.68,entry=1.72,axis=0
const grove=[[-7.26,6.2],[8.74,9.71],[8.98,-5.51],[13.4,4.78],[-6.3,-6.4]]
const layout=[["G", "Mausoleum", 0.47, [["Tomb chamber", -3.65, -3.65, 7.3, 7.3], ["Threshold", -4.37, -4.37, 8.74, 8.74]], [[0, 3.92, 1.72, 0]]]]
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
    if(abs(x)<3.55&&z>4&&z<18)return true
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

  const ochre='#d6a274',ivory='#f1d6ad',red='#a64a38',lapis='#275476',gold='#d39841',ink='#493233'
  deck(0,0,8.74,8.74,H,-1.3,joint)
  stairs(0,0,0,toe,D,2.01,0,H,4)
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    block(.79*i,H+.012,.79*j,.781,.027,.781,pick([ivory,'#dbbe9e','#e2c8af']))
    if((i+j)%2===0)block(.79*i,H+.031,.79*j,.121,.018,.121,red,PI/4)
  }
  for(const s of sides){
    block(3.905*s,H+2.31,0,.51,4.62,8.31,ochre)
    hit(3.905*s,0,.51,8.31,H,H+4.62)
    block(2.255*s,H+2.31,3.905,2.79,4.62,.51,ochre)
    hit(2.255*s,3.905,2.79,.51,H,H+4.62)
    block(.967*s,H+1.46,4.21,.21,2.92,.21,ivory)
  }
  block(0,H+3.63,3.905,1.72,1.98,.51,ochre)
  hit(0,3.905,1.72,.51,H+2.64,H+4.62)
  block(0,H+2.31,-3.905,7.3,4.62,.51,ochre)
  hit(0,-3.905,7.3,.51,H,H+4.62)
  block(0,H+2.79,4.22,2.23,.29,.23,ivory)
  for(let f=0;f<4;f++){
    const t=f*PI/2,c=cos(t),s=sin(t)
    const face=(u,y,v,w,h,d,col)=>block(c*u-s*v,H+y,s*u+c*v,w,h,d,col,t)
    for(let i=-3;i<=3;i++){
      face(i*1.1,4.03,4.18,.91,.71,.075,ivory)
      face(i*1.1,4.02,4.23,.51,.55,.061,red)
      for(const a of sides)face(i*1.1+.186*a,4.02,4.275,.064,.375,.046,ink)
    }
    for(const u of [-2.43,2.43,...(f?[0]:[])]){
      face(u,1.73,4.18,1.86,3.18,.08,ivory)
      face(u,1.51,4.228,1.49,2.39,.047,ochre)
      // Paired continuous mouldings spring from the two recessed jambs.
      for(const sign of sides){
        const pt=(j,r)=>{const q=j/16,v=4.28+r*.07,x=u+sign*(.72+r)*(1-q*q)
          return P(c*x-s*v,H+2.08+(.83+r)*q,s*x+c*v)}
        for(let j=0;j<16;j++){
          const A=pt(j,0),B=pt(j+1,0),C=pt(j+1,.094),E=pt(j,.094)
          quad(A,B,C,E,shadow);quad(E,C,B,A,shadow)
        }
        face(u+sign*.767,1.38,4.28,.093,1.4,.036,shadow)
      }
      face(u,1.56,4.27,.36,.86,.049,shadow)
      face(u,1.54,4.3,.27,.77,.041,ivory)
    }
    for(const a of sides){
      face(3.86*a,2.25,4.19,.21,4.46,.16,ivory)
      face(3.2*a,2.12,3.61,.53,4.21,.1,red)
      for(let j=0;j<15;j++)face(3.2*a,.26+j*.269,3.54,.19,.152,.047,j%2?gold:lapis)
    }
    for(let i=-10;i<=10;i++){
      face(i*.334,4.14,3.586,.31,.45,.124,i%2?lapis:red)
      face(i*.334,4.14,3.51,.173,.225,.044,ivory)
      face(i*.379,5.17,3.99,.34,.55,.25,pick([ochre,ivory]))
      face(i*.379,5.22,4.136,.13,.29,.041,i%2?lapis:red)
      face(i*.379,5.61,3.99,.29,.36,.21,ochre)
      face(i*.379,5.86,3.99,.146,.152,.173,red)
    }
    if(f)for(const sign of sides){
      const curve=(j,r)=>{const q=j/22,x=sign*(2.84+r)*(1-q*q),v=3.54
        return P(c*x-s*v,H+1.17+(2.48+r)*q,s*x+c*v)}
      for(let j=0;j<22;j++)for(const [r,col] of [[-.19,lapis],[0,red],[.19,gold]]){
        const A=curve(j,r),B=curve(j+1,r),C=curve(j+1,r+.18),E=curve(j,r+.18)
        quad(A,B,C,E,col);quad(E,C,B,A,col)
      }
      for(let j=0;j<7;j++)face(sign*(j*.33+.16),.58,3.55,.314,.48,.065,j%2?lapis:red)
    }
  }
  for(const [w,h,col] of [[8.61,4.48,red],[9.09,4.62,ivory],[9.3,4.79,ochre],[8.31,4.94,ink]])
    block(0,H+h,0,w,.171,w,col)
  hit(0,0,9.3,9.3,H+4.36,H+5.04)
  // Painted soffit, concentric starbursts and red and blue borders.
  for(let j=0;j<8;j++)block(0,H+4.378-.016*j,0,6.98-j*.31,.032,6.98-j*.31,[red,ivory,lapis,gold][j%4])
  for(let j=0;j<16;j++){
    const t=j*PI/8
    for(let k=0;k<5;k++){
      const r=.42+k*.399
      block(r*cos(t),H+4.22,r*sin(t),.389,.061,.104+k*.099,j%2?lapis:red,t)
    }
  }
  for(const a of sides){
    const x=1.31*a
    for(const [y,w,h,d,col] of [[.08,1.31,.16,2.85,ivory],[.2,1.19,.09,2.68,stone[1]],[.39,.97,.31,2.51,ivory],[.592,.82,.095,2.35,light],[.73,.61,.19,2.1,ivory]])
      block(x,H+y,-.44,w,h,d,col)
    hit(x,-.44,1.31,2.85,H,H+.83)
    for(let j=0;j<8;j++)block(x,H+.88+j*.038,-.44,.61-j*.068,.052,2.09-j*.067,light)
  }
  path([[-1.12,5.73],[1.12,5.73],[1.17,10.43],[-1.08,10.43]])
  for(const [x,z,u,v] of [[0,9.5,11,9.5],[11,9.5,22,9.5],[22,9.5,33,9.5],[33,9.5,41,7.22]]){
    path([[x,z-1],[u,v-1],[u,v+1],[x,z+1]])
  }
}
