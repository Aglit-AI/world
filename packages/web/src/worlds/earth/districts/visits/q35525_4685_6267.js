// White House · Q35525. An exterior study from the public park.
// Both elevations and landscaped views, NPS:
// https://www.nps.gov/whho/planyourvisit/viewing-the-white-house.htm
// https://www.whitehousehistory.org/press-room/press-backgrounders/white-house-dimensions
// Measured overall mass. Window trim, shaft profiles and colours estimated from photographs.
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='Q35525',sides=[-1,1],pi=Math.PI
const {sin,cos}=Math
export function apply(data,frame,key,i,j){
  if(i!==4685||j!==6267)return
  const [X,Z]=frame.position(38.8977,-77.03654)
  // OpenFreeMap 20261227_080001_pt. Require the 18 m masonry body,
  // separate curved parapet and projecting north cornice in the same tile.
  const parts=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.[0]||Math.abs(h.x-X)>42||Math.abs(h.z-Z)>42)continue
    const xs=h.rim[0].map(p=>p[0]-X),zs=h.rim[0].map(p=>p[1]-Z)
    const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
    if(l< -27.6||r>25.75||n< -24||s>28.1)continue
    if(!(n>=-11.5&&s<=18.9||l>=-9.6&&r<=8.2&&s<=3||
      l>=-14&&r<=10.5&&n>=11.7||l< -26&&r>24&&n>=-11.5&&s<=24))continue
    parts.push({h,cell,l,r,n,s})
  }
  const match=(bounds,H)=>parts.filter(({l,r,n,s,h})=>Math.abs(h.height-H)<.5&&
    [l,r,n,s].every((x,k)=>Math.abs(x-bounds[k])<.85))
  const body=match([-27,25.1,-10.8,18.1],18)
  if(body.length!==1||!match([-27,25.1,-10.8,23.2],18).length||
     !match([-8.4,6.9,-23.3,-10.8],17).length)return
  if(parts.some(({h})=>preserved(h)||h.campusArt||h.model||h.residence||h.profile||
    h.edited||h.draw||h.entryId||h.reviewedShell))return
  const {h,cell,l,r,n}=body[0]
  const x=X+(l+r)/2,z=Z+n+13.03
  const replace=new Set(parts.map(p=>p.h))
  replace.delete(h)
  for(const c of new Set(parts.map(p=>p.cell)))c.houses=c.houses.filter(b=>!replace.has(b))
  // The shell retains its source ring and sealed volume. A single artist
  // on that same cell supplies all exterior surfaces and the lawn details.
  Object.assign(h,handmade,{anchor:{x,z:z+25},height:17.1,lift:0,shape:'flat',pitched:false,
    name:null,steps:null,colonnade:null,part:null,tiered:false,fittings:null,doors:[],
    campusArt:{...handmade,id,private:true,roof(){return true},wall(){}}})
  cell.sites.push({...handmade,id,x,z,kind:'monument',draw})
  const occupied=(a,b)=>Math.abs(a-x)<25.6&&Math.abs(b-z)<13.04||
    Math.abs(a-x)<8.15&&b>=z-25.5&&b<z-13||Math.hypot(a-x,b-z-11.45)<9.65
  ;(data.artFootprints??=[]).push(occupied)
  // Only generated planting in the existing open north lawn. Keep mapped
  // trees and the public pedestrian surface unchanged.
  const clear=([a,b,kind])=>kind==='mapped'||!(Math.abs(a-x)<13&&b>z-92&&b<z-12)
  const lawn=new Set()
  for(const u of [-13,0,13])for(const v of [-92,-52,-12])lawn.add(key(x+u,z+v))
  for(const slot of lawn){
    const p=data.cells.get(slot)
    if(!p)continue
    p.trees=p.trees.filter(clear)
    ;(p.artTreeChecks??=[]).push(clear)
  }
  // Lafayette Park side of the paved public walk. Never advertise a doorway.
  const [a,b]=frame.position(38.898911,-77.036552)
  data.names.push(['White House · Lafayette Park view',a,b,true,'place'])
}

function draw({x:X,z:Z},ground,{box,tri,quad},store,offset){
  const Y=ground(X,Z+25),W=25.603,D=13.03
  const ivory='#eeeae0',sun='#fffaf0',shade='#c6c5bc',deep='#a4a59e',wall='#deddd3'
  const stone='#b6b2a6',slate='#69747a',iron='#354043',dark='#28363e',blue='#435866'
  const put=(x,y,z,w,h,d,c,a=0,role)=>box(X+x,Y+y,Z+z,w,h,d,a,c,role)
  const pt=(x,y,z)=>[X+x,Y+y,Z+z]
  const hit=(x,z,w,d,lo,hi,a=0)=>{
    if(store&&offset)store.add(solid(X+x+offset.x,Z+z+offset.z,w/2,d/2,a,
      Y+offset.y+lo,Y+offset.y+hi,'thing',{noGrip:true}))
  }
  // Outward face of a tapered round, on the local vertical axis.
  function shaft(x,z,lo,hi,r,t,c,N=12){
    for(let i=0;i<N;i++){
      const a=i*2*pi/N,b=(i+1)*2*pi/N
      quad(pt(x+r*sin(a),lo,z+r*cos(a)),pt(x+r*sin(b),lo,z+r*cos(b)),
        pt(x+t*sin(b),hi,z+t*cos(b)),pt(x+t*sin(a),hi,z+t*cos(a)),c)
    }
  }
  function ionic(x,z,y){
    put(x,y+.18,z,1.61,.36,1.61,ivory)
    shaft(x,z,y+.36,y+.58,.81,.7,sun)
    shaft(x,z,y+.58,y+.76,.69,.63,shade)
    shaft(x,z,y+.76,15.14,.63,.535,ivory,18)
    shaft(x,z,15.14,15.3,.58,.69,shade)
    shaft(x,z,15.3,15.66,.68,.76,sun)
    for(const k of sides){
      put(x+k*.61,15.56,z,.38,.39,1.36,ivory)
      for(const j of sides)put(x+k*.61,15.54,z+j*.7,.19,.2,.07,deep,0,'windowFrame')
    }
    put(x,15.83,z,1.68,.34,1.68,sun)
    hit(x,z,1.28,1.28,y,16)
  }
  function local(x,z,a){
    return (u,y,v,w,h,d,c,role)=>put(x+u*cos(a)+v*sin(a),y,z+v*cos(a)-u*sin(a),w,h,d,c,a,role)
  }
  // Recessed dark sashes with pale muntins, no luminous or interior proxy.
  function opening(x,z,a,y,h,w,hood=0,door=false){
    const p=local(x,z,a),top=y+h
    p(0,y+h/2,.042,w+.27,h+.23,.12,deep,'windowFrame')
    p(0,y+h/2,.116,w,h,.046,door?dark:blue,'pane')
    for(const k of sides){
      p(k*(w/2+.09),y+h/2,.16,.155,h+.19,.22,sun,'windowFrame')
      p(k*w/6,y+h/2,.15,.037,h,.04,shade,'windowFrame')
      if(door)p(k*w*.23,y+.99,.184,w*.39,1.79,.06,iron,'pane')
    }
    const rows=h>3?6:4
    for(let j=1;j<rows;j++)p(0,y+j*h/rows,.157,w,j*2===rows ? .09 : .041,.042,ivory,'windowFrame')
    p(0,y-.08,.21,w+.55,.17,.48,sun,'windowFrame')
    p(0,top+.08,.19,w+.42,.19,.33,ivory,'windowFrame')
    if(!hood)return
    p(0,top+.27,.26,w+.79,.2,.57,shade,'windowFrame')
    p(0,top+.4,.29,w+.88,.12,.62,sun,'windowFrame')
    const r=w*.5+.47,N=hood===1?2:8
    const arch=u=>hood===1?1-Math.abs(u):1-u*u
    const q=(t,v)=>pt(x+r*t*cos(a)+.48*sin(a),top+.42+v,z+.48*cos(a)-r*t*sin(a))
    for(let j=0;j<N;j++){
      const u=2*j/N-1,v=2*(j+1)/N
      const b=.59*arch(u),d=.59*arch(v)
      tri(q(0,0),q(v,d),q(u,b),wall)
      quad(q(u,b),q(v,d),q(v,d+.14),q(u,b+.14),sun)
    }
  }
  function rail(x,z,a,w,y,metal=false){
    const p=local(x,z,a),h=metal ? .94 : 1.09,n=Math.ceil(w/.39)
    for(const b of [0,h])p(0,y+b,0,w,.15,metal ? .12 : .42,metal?iron:sun,'windowFrame')
    for(let i=0;i<n;i++)p((i+.5)*w/n-w/2,y+h/2,0,metal ? .065 : .165,h,.19,metal?iron:ivory,'windowFrame')
  }
  put(0,7.35,0,W*2,17.3,D*2,wall)
  for(const [y,h,t,c] of [[2.92,.38,.29,stone],[3.6,.37,.49,sun],[9.69,.2,.22,ivory],
    [15.92,.22,.32,shade],[16.32,.61,.45,ivory],[16.7125,.175,.62,deep],[16.95,.31,.77,sun]]){
    put(0,y,0,2*(W+t),h,2*(D+t),c)
  }
  for(const k of sides){
    for(let i=-5;i<=5;i++){
      const x=i*4.25
      if(k===1&&Math.abs(i)<=2)continue
      opening(x,k*D,k===1?0:pi,4.54,3.48,i===0?2.55:1.78,i%2?1:2,!i)
      opening(x,k*D,k===1?0:pi,10.85,2.79,1.69)
      if(k===1)opening(x,D,0,.54,1.86,1.48)
    }
    for(let i=-2;i<=2;i++){
      opening(k*W,i*4.21,k*pi/2,4.54,3.48,1.78,i%2?1:2)
      opening(k*W,i*4.21,k*pi/2,10.85,2.79,1.69)
    }
    for(let i=0;i<=10;i++){
      const x=(i-5)*4.55
      if(k===1&&Math.abs(x)<10)continue
      put(x,17.67,k*D,4.5,1.07,.52,deep)
      rail(x,k*(D+.31),0,4.55,17.16)
      put(x+2.19,17.67,k*(D+.19),.52,1.24,.85,sun)
    }
    for(let i=-2;i<=2;i++)rail(k*(W+.18),i*5.26,pi/2,5.26,17.16)
    for(const j of sides){
      put(k*24.86,9.88,j*D,1.28,12.13,.51,ivory)
      put(k*W,9.88,j*12.45,.51,12.13,1.25,ivory)
      put(k*25.35,17.76,j*12.91,1.45,1.46,1.42,sun)
    }
    for(let i=-23;i<=23;i++)put(i*1.07,16.63,k*(D+.52),.48,.26,.36,sun)
  }
  // North front. Four forward columns with two returns on each side.
  for(const x of [-7.11,-2.37,2.37,7.11])ionic(x,-24.43,3.82)
  for(const k of sides)for(const z of [-20.68,-17.09])ionic(k*7.11,z,3.82)
  put(0,1.44,-19.25,16.27,4.72,12.48,stone)
  put(0,3.73,-19.25,16.52,.25,12.62,ivory)
  hit(0,-19.25,16.4,12.61,-2,3.85)
  for(let i=0;i<6;i++)put(0,3.73-i*.158,-25.68-.33*i,13.1,.19,.37,ivory)
  for(const [y,w,h,d,c] of [[16.32,16.32,.66,12.57,ivory],[16.81,16.65,.31,12.9,shade],[17.13,17.07,.34,13.23,sun]])
    put(0,y,-19.25,w,h,d,c)
  const gable=(x,y,z)=>pt(x,y,z)
  for(const [w,y,z,c] of [[8.46,17.27,-25.8,sun],[7.31,17.52,-25.83,shade],[6.59,17.68,-25.87,ivory]])
    tri(gable(-w,y,z),gable(0,y+w*.395,z),gable(w,y,z),c)
  for(const k of sides){
    const a=pt(0,20.64,-26),b=pt(8.53*k,17.25,-26),c=pt(8.53*k,17.25,-10),d=pt(0,20.64,-10)
    if(k>0)quad(a,d,c,b,slate);else quad(a,b,c,d,slate)
    for(let j=0;j<16;j++)put(k*(j+.5)*.515,20.45-(j+.5)*.204,-25.91,.31,.21,.3,sun)
  }
  for(let i=-14;i<=14;i++)put(i*.56,16.9,-25.81,.29,.22,.24,sun)
  // South bow and Truman Balcony. Arc slabs have real soffits and edges.
  const point=(a,r,y)=>pt(r*sin(a),y,11.4+r*cos(a))
  function arc(r,bottom,top,c){
    for(let j=0;j<32;j++){
      const a=(j-16)*pi/32,b=a+pi/32
      quad(point(a,r,bottom),point(b,r,bottom),point(b,r,top),point(a,r,top),c)
      tri(point(0,0,top),point(a,r,top),point(b,r,top),c)
      tri(point(0,0,bottom),point(b,r,bottom),point(a,r,bottom),shade)
    }
  }
  arc(6.23,-1,16,wall)
  arc(9.43,-1.25,3.65,stone)
  for(const [y,d,r,c] of [[3.65,.28,9.63,sun],[9.41,.39,8.37,ivory],[15.98,.71,9.57,ivory],[16.69,.22,9.81,shade],[16.91,.32,10.04,sun]])arc(r,y,y+d,c)
  for(let i=-2;i<=2;i++){
    const a=i*.52
    opening(6.17*sin(a),11.4+6.17*cos(a),a,4.37,3.58,1.62,i%2?1:2)
    opening(6.17*sin(a),11.4+6.17*cos(a),a,9.98,3.53,1.59)
    rail(8.06*sin(a),11.4+8.06*cos(a),a,4.29,9.83,true)
    opening(9.39*sin(a),11.4+9.39*cos(a),a,.13,2.45,1.68)
  }
  for(let j=0;j<6;j++){
    const a=(j-2.5)*.516
    ionic(8.61*sin(a),11.4+8.61*cos(a),3.93)
  }
  for(let j=-5;j<=5;j++){
    const a=.25*j
    rail(9.45*sin(a),11.4+9.45*cos(a),a,2.39,17.27)
    put(9.45*sin(a+.125),17.81,11.4+9.45*cos(a+.125),.44,1.32,.55,sun,a+.125)
  }
  for(const k of sides)for(let j=0;j<21;j++){
    const a=.21+j*.037,r=13.3-.21*j
    const x=k*sin(a)*r,z=11.4+cos(a)*r,y=.21+j*.185
    put(x,y*.5-.5,z,.58,y+1,2.41,ivory,k*a)
    hit(x,z,.56,2.41,-1,y,k*a)
  }
  // Recessed upper roof behind the parapet, eight mapped chimney stacks.
  put(0,18.84,0,44.71,3.48,19.37,shade)
  put(0,20.66,0,45.03,.22,19.75,slate)
  for(const k of sides){
    for(let i=-6;i<=6;i++){
      put(i*3.14,19.23,k*9.72,1.36,1.42,.08,blue,0,'pane')
      put(i*3.14,19.23,k*9.79,.069,1.45,.1,sun,0,'windowFrame')
    }
    for(const x of [-12.76,-6.39,6.39,12.76]){
      put(x,20.39,k*7.34,1.96,5.36,2.31,ivory)
      put(x,22.68,k*7.34,2.22,.28,2.57,shade)
      put(x,23.04,k*7.34,2.39,.22,2.74,sun)
    }
  }
  // Folded flag, thirteen stripes and staggered stars. No textures.
  shaft(0,0,20.5,30.6,.105,.066,sun,8)
  const flag=(u,v)=>pt(4.23*u,30.16-2.23*v-.25*u+.12*sin(u*8),.42*sin(9*u)*u)
  function fabric(a,b,c,d,color){
    quad(a,b,c,d,color);quad(d,c,b,a,color)
  }
  for(let j=0;j<13;j++)for(let n=0;n<15;n++){
    const u=n/15,v=(n+1)/15,s=j/13,t=(j+1)/13
    fabric(flag(u,s),flag(v,s),flag(v,t),flag(u,t),j<7&&n<6?'#2c4260':j%2?ivory:'#a63543')
  }
  for(let j=0;j<9;j++)for(let n=0;n<6-j%2;n++){
    const [x,y,z]=flag((n+1+(j%2)/2)*.4/7,(j+1)*.054)
    for(const k of sides)tri([x-k*.028,y-.022,z+k*.026],[x,y+.035,z+k*.026],[x+k*.028,y-.022,z+k*.026],sun)
  }
  // Garden colours follow the actual terrain. The fountain stays in its
  // mapped basin. No additional walking surface, route, or entrance.
  const level=(x,z)=>ground(X+x,Z+z)-Y
  const hedge=(x,z,w,d,a=0)=>{
    const y=level(x,z)
    put(x,y+.34,z,w,1.03,d,'#31553b',a)
    put(x,y+.85,z,w*.98,.24,d*.97,'#507644',a)
  }
  for(const k of sides){
    for(let j=0;j<4;j++)hedge(k*(10.2+j*4.04),-16.3,4.1,1.81)
    for(let j=0;j<6;j++)hedge(k*(12.8+j*2.43),18.87,2.49,1.53)
  }
  for(let j=0;j<40;j++){
    const a=j*pi/20,x=-.64+6.86*sin(a),z=-69.71+6.86*cos(a)
    put(x,level(x,z)+.06,z,1.11,.31,.47,stone,a)
    if(Math.abs(sin(a))<.75){
      const x=-.64+10.53*sin(a),z=-69.71+10.53*cos(a)
      hedge(x,z,1.7,1.05,a)
      for(let i=-2;i<=2;i++)put(x+i*.31*cos(a),level(x,z)+1.02,z-i*.31*sin(a),.33,.21,.54,
        ['#db6854','#f1ddd1','#ca5256'][(j+i+3)%3],a)
    }
  }
}
