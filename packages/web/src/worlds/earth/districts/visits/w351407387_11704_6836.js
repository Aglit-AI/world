// Mehrauli Post Office. OSM contributors w351407387, n9536775923.
// Reference photo via inmap24 870030. Workrooms and stair layout inferred.
const id='w351407387',name='Mehrauli Post Office',owner=11704,lat=28.52084945,lon=77.1821746,angle=3.535
const W=9.14,D=9.93,H=.45,toe=11.73,round=false,high=10.88,entry=2.8,axis=0
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const grove=[[-10.7,11.8],[10.8,12.5],[11,-6],[-11.6,-5],[-6.95,16.77]]
const layout=[["G", "Post office", 0.45, [["Parcel room", -8.9, -9.7, 6, 8.8], ["Sorting room", -2.9, -9.7, 5.8, 8.8], ["Dispatch", 2.9, -9.7, 6, 5.7], ["Stair hall", 5, -4, 3.9, 10], ["Postal hall", -8.9, -0.9, 13.9, 10.6], ["Landing", 5, 6, 3.9, 3.7], ["Service passage", 2.9, -4, 2.1, 3.1]], [[0, -0.9, 2, 0], [-2.9, -6, 0, 1.8], [2.9, -6, 0, 1.8], [0, 9.8, 2.8, 0]]], ["1", "Postal administration", 4.05, [["Staff kitchen", -8.9, -9.7, 6, 8.8], ["Records", -2.9, -9.7, 5.8, 8.8], ["Postmaster’s office", 2.9, -9.7, 6, 5.7], ["Stair hall", 5, -4, 3.9, 10], ["Accounts", -8.9, -0.9, 13.9, 10.6], ["Landing", 5, 6, 3.9, 3.7], ["Service passage", 2.9, -4, 2.1, 3.1]], [[0, -0.9, 2, 0], [-2.9, -6, 0, 1.8], [2.9, -6, 0, 1.8], [5, 7, 0, 2]]], ["R", "Roof terrace", 7.65, [["Stair head", 5, -4, 3.9, 10], ["Tank platform", -8, -8, 4.5, 4.5], ["Roof walk", -8.9, -9.7, 17.8, 19.4]], [[5, -2.8, 0, 1.5]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

import {bindVisitSlab} from '../terrain.js'
import * as T from 'three'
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
  for(const [i,p] of plans.entries())for(const j of [i-1,i+1]){
    if(plans[j])p.features.push({kind:'stairs',name:'Stair hall',x:7.1,z:j>i?5:-1.6,id:id+i+j,connectionId:id+'-stair-'+min(i,j),to:[plans[j].id]})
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
    if(abs(x-7.1)<.92&&z<=5.2&&z>=-1.6){
      const h=H+(5.2-z)*3.6/6.8
      return state.Y+h+(y>h+1.8?3.6:0)
    }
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

    // Local underside per tread keeps the next flight clear of the player's head.
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run
      hit(...at(0,v),w,run,level(v+run/2)-.26,level(v-run/2),t,
        {stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    }
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,y-.13,b,w,.26,run+.006,pick(),t)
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

  const plaster='#e9e5d9',base='#bebab0',red='#a22432',gold='#ffce57',blue='#455967',iron='#394451',wood='#9c6847'
  function mass(x,z,w,d,lo,h,col){
    block(x,lo+h/2,z,w,h,d,col)
    hit(x,z,w,d,lo,lo+h)
  }
  const mat=parent?.children?.find(m=>m.name==='Facade glazing'&&m.userData.glass)?.material
    ?? (parent&&new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
  function pane(key,x,y,z,w,h,side=false){
    if(!parent)return
    const mesh=new T.Mesh(new T.PlaneGeometry(w*k,h),mat)
    mesh.name=id+'-'+key
    mesh.userData.glass=true
    mesh.position.set(...P(x,y,z))
    mesh.rotation.y=-angle+(side?PI/2:0)
    parent.add(mesh)
  }
  const rise=3.6
  deck(0,0,2*W,2*D,H,-1.55,base)
  stairs(0,0,0,toe,D,3.35,0,H,3,.13)
  path([[-1.67,11.7],[1.67,11.7],[1.76,19.3],[-1.73,19.3]])
  path([[-1.61,16.6],[6.3,16.6],[7.2,18.49],[-1.61,18.49]])
  for(const x of [-4.8,4.8]){
    mass(x,12.96,.49,.49,-.66,3.48,red)
    block(x,2.89,12.96,.65,.16,.65,plaster)
    const a=Math.sign(x)
    for(let i=0;i<23;i++)block(a*(5.1+i*.18),1.06,12.96,.044,2.24,.045,iron)
    for(const y of [.26,2.02])block(a*7.07,y,12.96,4.12,.06,.072,iron)
    mass(a*7.07,12.96,4.12,.21,-.6,1,base)
  }
  // Freestanding ATM on the path beside the gate, OSM n9536775924.
  const ay=ground(...world(6.4,16.65))-Y
  mass(6.4,16.65,1.21,.88,ay-.28,2.12,red)
  block(6.4,ay+1.19,17.118,1.04,1.04,.08,base)
  block(6.4,ay+1.39,17.171,.72,.46,.044,blue)
  block(6.4,ay+.84,17.24,.6,.093,.22,iron)
  block(6.4,ay+1.9,16.92,1.49,.11,1.8,plaster)
  // Post box, recessed collection slot and enamel notice.
  mass(-3.48,12.18,.84,.7,-.33,1.88,red)
  block(-3.48,1.24,12.545,.56,.103,.045,iron)
  block(-3.48,.81,12.545,.48,.46,.03,plaster)
  for(let i=0;i<4;i++)block(-3.48,.68+i*.08,12.57,.36,.018,.02,iron)
  for(let f=0;f<2;f++){
    const y=H+f*rise
    // Two stacked flights, clear of the circulation aisle.
    stairs(0,7.1,0,5.2,-1.6,1.84,y,y+rise,21)
    for(const s of sides){
      for(let j=0;j<12;j++)
        block(7.1+s*.92,y+.47+j*rise/11,5.2-j*6.8/11,.057,.94,.063,iron)
      for(let j=0;j<69;j++)block(7.1+s*.92,y+.96+j*rise/68,5.2-j*.1,.078,.091,.13,wood)
      mass(7.1+s*1.04,1.8,.14,6.8,y,.31,base)
    }
    const top=y+rise
    for(const [x,z,w,d] of [[-1.57,0,15.14,19.86],[8.67,0,.94,19.86],[7.1,-5.765,2.2,8.33],[7.1,7.565,2.2,4.73]]){
      // Recess the contact box at the head of the flight.
      block(x,top-.115,z,w,.23,d,base)
      hit(x,z,w,d-(z<0?.4:0),top-.23,top)
      walk.push((u,v)=>abs(u-x)<=w/2&&abs(v-z)<=d/2?top:null)
    }
    for(let i=-8;i<=8;i++)for(let j=-9;j<=9;j++){
      if(f&&i>=6&&j>=-2&&j<=5)continue
      block(i*1.04,y+.007,j*1.02,1.031,.018,1.011,pick(['#d1c7b6','#d8d0c3','#c6bdad','#cfc9ba']))
    }
    for(const a of sides){
      hit(a*9.01,0,.26,19.86,y,y+3.46)
      block(a*9.01,y+.4725,0,.26,.945,19.86,plaster)
      block(a*9.01,y+3.0975,0,.26,.725,19.86,plaster)
      let edge=-D
      for(const z of [-7,-3,2.7,6.6]){
        block(a*9.01,y+1.84,(edge+z-1.155)/2,.26,1.79,z-1.155-edge,plaster)
        edge=z+1.155
        pane(f+'-side-'+a+'-'+z,a*9.01,y+1.84,z,2.31,1.79,true)
        for(let j=-2;j<=2;j++)block(a*9.19,y+1.84,z+j*.41,.067,1.81,.045,base)
        block(a*9.33,y+2.81,z,.59,.1,2.6,plaster)
      }
      block(a*9.01,y+1.84,(edge+D)/2,.26,1.79,D-edge,plaster)
      for(const z of [-8.25,-3.89])mass(a*2.9,z,.16,z<-7?2.7:2.42,y,3.39,plaster)
      block(a*2.9,y+2.92,-6,.17,.92,2.2,plaster)
      mass(a<0?-4.99:3.06,-.9,a<0?7.94:4.08,.18,y,3.39,plaster)
      block(a<0?-4.99:3.06,y+.11,-.79,a<0?7.94:4.08,.22,.05,wood)
      if(!f){
        mass(a*3.34,2.04,3.64,.85,y,1.04,wood)
        block(a*3.66,y+1.09,2.04,3.73,.1,1.03,iron)
        for(let j=0;j<3;j++){
          const x=a*(2.2+j*1.17)
          block(x,y+1.4,1.91,.64,.46,.132,iron)
          block(x,y+1.33,2.32,.51,.35,.055,plaster)
          block(x,y+1.29,2.36,.43,.055,.015,red)
        }
      }else{
        mass(a*3.33,2,3.16,1,y,.81,wood)
        for(const u of [-.98,.95])block(a*3.7+u,y+1.13,2,.88,.61,.11,iron)
      }
      for(let j=0;j<4;j++){
        const x=a*(3.85+j*1.32)
        mass(x,-8.95,1.26,.68,y,2.14,f?iron:wood)
        for(let n=0;n<5;n++){
          block(x,y+.24+n*.407,-8.586,1.16,.347,.084,f?base:pick(old))
          block(x,y+.24+n*.407,-8.535,.38,.09,.022,plaster)
        }
      }
    }
    // Recessed sorting pigeonholes and staff work surfaces.
    for(let col=-3;col<=3;col++){
      for(let n=0;n<5;n++){
        const x=.61*col
        block(x,y+.54+n*.35,-9.19,.58,.33,.47,wood)
        block(x,y+.54+n*.35,-8.946,.51,.27,.028,iron)
        if(rnd()<.7)block(x,y+.45+n*.35,-8.84,.43,.062,.23,plaster)
      }
    }
    mass(0,-9.36,4.32,.31,y,2.18,wood)
    for(const a of sides){
      const x=a*6.83
      block(x,y+.83,-4.96,2.54,.12,1.18,wood)
      for(const b of sides)mass(x+b*1.13,-4.96,.14,1.05,y,.8,iron)
      if(!f){
        for(let j=0;j<4;j++){
          block(x-.86+j*.55,y+1.13,-4.96,.48,.46,.62,pick(old))
          block(x-.86+j*.55,y+1.37,-4.96,.081,.018,.62,light)
        }
      }else if(a>0){
        block(x,y+1.12,-4.96,.77,.5,.1,iron)
        block(x,y+1.12,-4.89,.72,.44,.04,blue)
      }else{
        block(x,y+.89,-4.96,1.12,.04,.76,base)
        block(x,y+.92,-4.96,.93,.03,.58,blue)
        block(x,y+1.07,-5.34,.07,.37,.08,iron)
        block(x,y+1.23,-5.18,.08,.08,.39,iron)
      }
    }
    for(let j=0;j<3;j++){
      mass(-7.87,4.5+j*1.28,1.04,1.04,y,.49,blue)
      block(-8.35,y+.72,4.5+j*1.28,.1,.63,1.04,blue)
    }
    mass(5.89,-4,6,.16,y,3.39,plaster)
    mass(0,-9.8,18.28,.26,y,3.44,base)
    block(0,y+2.94,-.9,2.02,.88,.18,plaster)
    for(let j=-3;j<=3;j++){
      const x=j*2.56
      if(!j&&!f){
        block(0,y+2.98,9.8,2.8,.84,.26,plaster)
        continue
      }
      hit(x,9.8,2.56,.26,y,y+3.4)
      block(x,y+.5075,9.8,2.56,1.015,.26,plaster)
      block(x,y+2.9925,9.8,2.56,.815,.26,plaster)
      for(const s of sides)block(x+s*1.1475,y+1.8,9.8,.265,1.57,.26,plaster)
      pane(f+'-front-'+j,x,y+1.8,9.8,2.03,1.57)
      for(const a of sides){
        for(let i=-3;i<=3;i++)block(x+i*.308,y+1.8,9.8+a*.18,.045,1.6,.06,base)
        block(x,y+2.18,9.8+a*.18,2.06,.05,.05,base)
      }
      block(x,y+.95,10.03,2.22,.12,.52,plaster)
    }
    block(0,top-.13,10.08,18.63,.26,.86,plaster)
    block(0,top-.32,10.07,18.54,.085,.75,base)
  }
  for(const a of sides){
    mass(a*3.79,10.08,.39,.44,H,7.15,red)
    mass(a*9,0,.23,19.86,7.65,.83,plaster)
    mass(0,a*9.8,17.82,.24,7.65,.83,plaster)
  }
  block(0,3.28,10.63,8.44,.19,1.62,base)
  block(0,3.79,11.38,8.46,1.09,.13,red)
  for(let j=-3;j<=3;j++){
    const x=j*.74
    block(x,3.78,11.455,.58,.57,.03,plaster)
    for(let k=0;k<6;k++)for(const a of sides)block(x+a*(.021+k*.047),3.73+.042*k,11.48,.06,.065,.027,red)
  }
  for(const a of sides)for(let i=0;i<3;i++)block(a*3.25,3.58+.19*i,11.47,1.29-i*.19,.075,.024,gold)
  // Stair enclosure and roof water storage.
  for(const x of [5,8.78])mass(x,x===5?2.3:1.5,.16,x===5?7.9:9.6,7.65,2.68,base)
  mass(6.89,-3.8,3.94,.19,7.65,2.68,base)
  mass(6.89,6.27,3.94,.19,7.65,2.68,base)
  block(6.89,10.41,1.26,4.35,.19,10.6,plaster)
  for(let j=0;j<12;j++){
    const t=j*PI/6
    block(-5.68+sin(t)*1.03,8.64,-5.9+cos(t)*1.03,.57,1.98,.19,iron,-t)
  }
  mass(-5.68,-5.9,1.91,1.94,7.65,1.99,iron)
  for(let j=0;j<8;j++)block(-5.68,9.65,-5.9,2.17,.08,.46,iron,j*PI/8)
}
