// OSM contributors. Hawthorne Terrace, aerial and March 2025 street survey.
// Garage association, rear glazing, grades, planting depths and ridge heights inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
[827135480,0,[[16672,7286],[15467,7168],[15435,7700],[15476,7704],[15462,7944],[16625,8057],[16637,7859]]],
[827135485,9,[[17383,10109],[17396,9889],[17477,9897],[17526,9089],[17758,9112],[17802,8380],[17529,8354],[17535,8266],[17294,8242],[17313,7925],[16637,7859],[16625,8057],[16553,9241],[16681,9254],[16679,9295],[16944,9321],[16913,9833],[17054,9846],[17040,10076]]],
[827135487,7,[[15399,9078],[15420,8724],[15550,8737],[15569,8412],[15434,8399],[15462,7944],[15476,7704],[15435,7700],[14131,7573],[14108,7949],[13116,7853],[13071,8582],[14071,8680],[14055,8947]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach(([way,front,coords],t)=>{
  const wanted=coords.map(([a,b])=>frame.position(37.88+a/1e7,-122.262-b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==wanted.length)continue
   const p=wanted.map(([x,z])=>h.rim[0].reduce((best,q)=>Math.hypot(q[0]-x,q[1]-z)<(best?Math.hypot(best[0]-x,best[1]-z):.38)?q:best,null))
   if(p.every(Boolean)&&new Set(p).size===p.length)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.part||h.model||h.lift||h.tiered||h.planOnly||h.edited||h.profile||h.draw||h.reviewedShell||h.surveyHeight||h.entry||h.entryId||h.interior||h.interiorMap||h.reconstruction||h.rooms?.length||h.doors?.length||h.heritage||h.residence||h.front?.entrance!=null||h.colonnade||h.mappedCanopy||h.mappedPost||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
   return {l,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a+d*b,z+s*b-d*a],uv:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  const f=edges[front],L=f.l,door=t===1?1.1:t===2?L/2:1.55
  const hedge=t===1?6.35:4.75
  function blockedAt(x,z){
   const [s,d]=f.uv(x,z)
   if(t&&Math.abs(d-hedge)<.36&&s>0&&s<L&&Math.abs(s-door)>.85)return true
   return edges.some((e,n)=>{
    const [u,v]=e.uv(x,z)
    return u>-.11&&u<e.l+.11&&Math.abs(v)<.16&&(n!==front||Math.abs(u-door)>(t?.61:1.22))
   })
  }
  function draw(B,{box,ground,tri}){
   const wall='#efe3cc',wood='#514336',glass='#475958',tile='#b46b4e',base=B.base,top=base+(t?5.95:4.95)
   function put(e,s,d,y,w,H,r,c){
    const [x,z]=e.at(s,d)
    box(x,y+H/2,z,w,H,r,e.yaw,c)
   }
   const add=(...args)=>put(f,...args)
   const pt=(s,d,y)=>{const [x,z]=f.at(s,d);return [x,y,z]}
   function panes(e,s,w,y){
    put(e,s,.13,y,w,1.49,.09,wood)
    put(e,s,.19,y+.08,w-.14,1.33,.04,glass)
    for(let k=1;k<4;k++)put(e,s+w*(k/4-.5),.23,y,.045,1.46,.055,wood)
    for(const k of [.52,.97])put(e,s,.23,y+k,w,.035,.05,wood)
    put(e,s,.17,y-.08,w+.2,.09,.28,'#c8b59e')
   }
   edges.forEach((e,n)=>{
    const m=e.l/2,low=Math.min(base,ground(...e.at(0,0)),ground(...e.at(e.l,0)))-.24
    put(e,m,0,low,e.l+.02,base-low,.2,'#948775')
    if(n===front){
     const gap=t?.64:1.25
     for(const [a,b] of [[0,door-gap],[door+gap,L]])put(e,(a+b)/2,0,base,b-a,top-base,.2,wall)
     put(e,door,0,base+2.4,gap*2,top-base-2.4,.2,wall)
     for(const k of [-1,1])put(e,door+k*(gap+.06),-.19,base,.12,2.4,.72,wood)
    }else{
     put(e,m,0,base,e.l+.03,top-base,.2,wall)
     if(e.l>3.6)for(let k=0;k<Math.floor(e.l/3);k++)for(const y of [.88,3.57])panes(e,(k+.5)*e.l/Math.floor(e.l/3),1.24,base+y)
    }
    put(e,m,0,top-.16,e.l+.1,.16,.39,wood)
   })
   function roof(a,b,d,r,h,peak,across=false){
    const point=(u,v,y)=>across?pt(a+(b-a)*v,d+(r-d)*u,y):pt(a+(b-a)*u,d+(r-d)*v,y)
    for(const k of [0,1]){
     const A=point(0,k,h),B=point(1,k,h),C=point(1,.5,h+peak),D=point(0,.5,h+peak)
     tri(A,B,C,tile,true);tri(A,C,D,'#b96f50',true)
     tri(point(k,0,h),point(k,1,h),point(k,.5,h+peak),wall,true)
     for(let j=1;j<10;j++){
      const v=k+(.5-k)*j/10,y=h+peak*j/10+.014
      const P=point(0,v,y),Q=point(1,v,y)
      box((P[0]+Q[0])/2,y,(P[2]+Q[2])/2,across?d-r:b-a,.047,.06,f.yaw+(across?Math.PI/2:0),'#904a38')
     }
    }
   }
   if(t===1){
    roof(-.3,L+.34,.4,-11.5,top,2.65,true)
    roof(-5.95,7.72,-3.34,-10.38,top,2.03)
    roof(-3.45,6.3,-9.7,-12.83,top,1.03)
    roof(-2.62,3.36,-10,-17.44,top,1.58,true)
    roof(-2.53,1.87,-16.8,-19.42,top,1.08,true)
    roof(-2.95,.4,-2.52,-4.4,top,.84)
    panes(f,L*.55,2.7,top-2.02)
    for(let k=0;k<5;k++)add(L/2,.43,top+.96+k*.17,1.7-k*.29,.09,.08,wood)
    add(-.8,-5,top,.7,2.8,.72,wall)
   }else{
    roof(t?-.76:-.28,L+.28,.36,t?-12.42:-7.15,top,t?2.52:1.92)
    if(t){
     roof(L-.25,L+11.46,-3.02,-10.1,top,1.71)
     roof(-2.29,.16,-5.88,-9.23,top,1.04)
     add(L+5,-3.6,top-1,1.42,3.46,1.15,'#9d5943')
     for(const s of [L*.42,L*.58])panes(f,s,.77,top-1.63)
    }
    for(const s of [2.02,L-2.02]){
     roof(s-1.92,s+1.92,.54,-4.1,top-.04,1.75,true)
     panes(f,s,2.15,top-1.69)
    }
   }
   if(!t){
    for(let k=1;k<4;k++){
     const s=(k+.5)*L/4
     add(s,.13,base,2.99,2.56,.09,wood)
     for(let q=1;q<7;q++)add(s,.19,base+q*.36,2.87,.04,.04,'#725643')
     add(s-1.61,.32,base,.27,2.75,.7,'#af9377')
    }
   }
   const count=Math.ceil(L/.48)
   for(let k=0;k<count;k++){
    const s=(k+.5)*L/count,d=t?hedge:.65
    if(t&&Math.abs(s-door)<.88)continue
    const y=t?ground(...f.at(s,d)):base+2.48,H=t===1?2.12:1.24
    add(s,d,y,.53,H+.08*Math.sin(k),.72,'#46522d')
    for(let q=0;q<3;q++)add(s+.12*Math.cos(k+q),d+.34,y+H*(.28+.27*q),.36,.41,.22,['#596632','#68723d','#505b29'][(q+k)%3])
   }
   if(t){
    for(let k=0;k<12;k++){
     const d=(k+.5)*hedge/12
     add(door,d,ground(...f.at(door,d))-.05,1.46,.08,hedge/12,'#b5a38e')
    }
    for(let u=0;u<8;u++)for(let v=0;v<6;v++){
     const s=L/2+u-3.5,d=(t===1?-21:-15)-v
     add(s,d,ground(...f.at(s,d))-.06,1,.08,1,'#79854f')
    }
   }
  }
  replaceDefault(cell,h,{id:'hawthorne'+way,height:[6.87,8.6,8.47][t],draw,blockedAt})
 })
}
