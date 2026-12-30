// Vryssaki. © OpenStreetMap contributors w223577127, n6284009681, n7616429317.
// Artfix gallery, courtyard, coffee and screening photographs. Inferred partitions and apartment.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const c=-.095,s=Math.sqrt(1-c*c)
const site={id:'w223577127',name:'Vryssaki Arts Centre',height:6.94,
 origin:[37.9747267,23.7245617,c,s],shift:[-3.22,-2.56],
 anchors:[[8.55,-14.56],[7.6,-3.74],[15.61,-2.32],[14.67,4.27],[-3.69,2.38],[-2.75,-7.5],[4.31,-7.03],[4.78,-15.03]],source:'https://www.artfix.gr/vryssaki/'}
const levels=[["G",0,[[-5,-7,2.5,7,"Stair hall"],[-2.5,-7,7.5,7,"Exhibition gallery"],[-5,-10.6,10,3.6,"Café"],[-9,-10.6,4,3.6,"Kitchen"],[-13,-10.6,4,3.6,"Staff room"],[-1.7,-15.8,6.7,5.2,"Music courtyard"],[-1.7,-18.5,3.3,2.7,"Instrument store"],[1.6,-18.5,3.4,2.7,"Dressing room"]]],["1",3.24,[[-5,-7,2.5,7,"Stair hall"],[-2.5,-7,7.5,7,"Screening room"],[-5,-10.6,10,3.6,"Upper foyer"],[-9,-10.6,4,3.6,"Living room"],[-13,-10.6,4,3.6,"Bedroom"],[2.74,-15.8,2.26,5.2,"Roof terrace"],[-1.7,-18.5,3.3,2.7,"Studio"],[1.6,-18.5,3.4,2.7,"Office"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[-3.76,0,-1.55,3.24,-6.75,1.99]]
const decks=[[0,-5.3,10,10.6,0],[-9,-8.8,8,3.6,0],[1.65,-14.55,6.7,7.9,0],
 [1.25,-3.5,7.5,7,3.24],[-4,-8.8,18,3.6,3.24],[1.65,-17.15,6.7,2.7,3.24],
 [3.87,-13.2,2.26,5.2,3.24],[-3.75,-6.87,2.5,.26,3.24]]
const walls=[]
function wall(x,z,w,d,b=0,h=6.48,t=0xe6d2aa){walls.push([x,z,w,d,b,h,t])}
for(const q of sides)wall(q*3.07,-.1,3.86,.2)
for(const q of sides){
  wall(1.16*q,.04,.15,.22,0,2.64,0xc6b093)
  for(let j=0;j<6;j++)wall(1.15*q,.12,.21,.18,.02+j*.43,.4,0xf2dfbb)
}
wall(0,-.1,2.28,.2,2.62,3.86)
wall(-4.9,-3.5,.2,7)
wall(4.9,-9.25,.2,18.5)
wall(-9,-7.1,8,.2)
wall(-12.9,-8.8,.2,3.6)
wall(-7.35,-10.5,11.3,.2)
wall(-1.6,-14.55,.2,7.9)
wall(1.65,-18.4,6.7,.2)
for(const b of [0,3.24]){
 for(const x of [-5,-9])for(const q of sides)wall(x,-8.8+q*1.3,.16,1,b,3.05)
 if(!b)wall(1.6,-17.15,.16,2.7,b,3.1)
 else{wall(-.05,-15.8,3.31,.15,b,3.1);wall(1.6,-18.12,.16,.76,b,3.1);wall(1.6,-16.1,.16,.6,b,3.1) }
 for(const x of (b?[3.3]:[-.05,3.3]))for(const q of sides)wall(x+q*1.27,-15.8,.87,.15,b,3.1)
 wall(-2.57,-4.24,.14,5.48,b,3.12,0x755438)
}
wall(-3.75,-6.91,2.5,.14,0,2.98,0x755438)
wall(-1.59,-7,2,.15,3.24,3.1)
wall(3.13,-7,3.74,.15,3.24,3.1)
wall(.48,-10.52,4.36,.16,3.24,3.1)
wall(2.78,-13.2,.1,5.2,3.24,1,0x604b38)
for(const z of [-2.1,-5.6])for(const x of [-1.39,1.39])wall(x,z,.145,.145,0,3.08,0x43291c)
function layout({entry,room}){
 entry(0,0,2.28)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===8)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
  }
}
function adapt(a,frame,g){
  const [ax,az]=frame.position(...site.origin.slice(0,2)),X=ax+site.shift[0],Z=az+site.shift[1]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const base=a.interior,render=a.drawElevation,plans=a.plans
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [k,[x,y,z,h,b]] of steps.entries())for(const n of [k,k+1])plans[n].features.push({id:site.id+'-flight-'+k+'-'+n,name:'Stairs',kind:'stairs',x,z:n===k?z:b,to:[plans[n===k?k+1:k].id]})
  let floor,oy=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [k,[u,l,t,h,b,w]] of steps.entries())if(abs(u-x)<w/2&&z<=t&&z>=b){
      const r=(z-t)/(b-t),v=l+r*(h-l)
      if(abs(y-v)<1.13)return [r<.5?k:k+1,v]
    }
    for(const [u,t,w,d,h] of decks)if(abs(x-u)<=w/2&&abs(z-t)<=d/2&&abs(y-h)<1.19)return [h===0?0:h<5?1:2,h]
  }
  a.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  a.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(!r)return
    const p=plans[r[0]],room=p.rooms.find(o=>x>=o.x&&x<=o.x+o.w&&z>=o.z&&z<=o.z+o.d)
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles:[]}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(0,0))+.05;g.ground=kit.ground
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,b,h,extra={}){
      const [u,v]=world(x,z)
      store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-Math.atan2(s,c),oy+floor+b,oy+floor+b+h,'smooth',{noGrip:true,...extra}))
    }
    for(const [x,z,w,d,y,h] of walls)hit(x,z,w,d,y,h)
    for(const [x,z,w,d,y] of decks)hit(x,z,w,d,y-.22,.22)
    for(const [x,y,z,h,t,w] of steps)for(let k=0;k<32;k++)
      hit(x,z+(t-z)*(k+.5)/32,w,(z-t)/32,y+(h-y)*(k+1)/32-.32,.32,{stair:true,
        sampleTop:(u,v)=>oy+floor+y+(h-y)*(local(u-offset.x,v-offset.z)[1]-z)/(t-z)})
  }
  a.drawElevation=(house,kit)=>{
    if(!kit.i){
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-5,5,0,10.6],[-13,-5,7,10.6],[-1.7,5,10.6,18.5]])
      kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
    }
    return render(house,kit)
  }
}
function draw(T,root,g){
  const p=new T.Object3D(),parts=[],cream=0xf2dfbb,stone=0xc6b093,wood=0x67462f,terra=0x995338,ink=0x3c3030,gold=0xb28247
  let seed=900
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.13,z,w,.24,d,b?wood:stone)
    const nx=Math.ceil(w/(b?.22:.95)),nz=Math.ceil(d/(b?2.2:.66))
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)
      box(x+w*((i+.5)/nx-.5),b-.005,z+d*((j+.5)/nz-.5),w/nx-.009,.017,d/nz-.01,
        (b?[0x694d3c,0x694b38,0x765441,0x745038]:[0xc6b59b,0xbcad96,0xd1c3b0,0xcabca6])[Math.floor(rnd()*4)])
  }
  for(const [x,z,w,d] of [[0,-5.3,10.25,10.86],[-9,-8.8,8.22,3.86],[1.65,-17.15,6.96,2.94]]){
    box(x,6.41,z,w,.25,d,cream)
    for(let i=0;i<w/.19;i++)box(x-w/2+i*.19,6.57,z,.17,.105,d,i%4?terra:0xad6844)
    for(const q of sides)box(x,6.62,z+q*d/2,w,.18,.14,stone)
  }
  for(let j=0;j<20;j++)box(-3.76,(j+1)*.162-.1,-1.68-j*.26,2.14,.2,.27,wood)
  for(let j=0;j<14;j++)box(1.25,2.98,-.29-j*.49,7.5,.16,.11,wood)
  for(const x of [-1.39,1.39])box(x,2.83,-3.56,.19,.22,7,ink)
  for(const z of [-2.1,-5.6])box(0,2.67,z,2.89,.13,.12,wood)
  function windowAt(x,y,z,w,h,a=0){
    const pane=(u,v,r,b,f,t)=>box(x+cos(a)*u,y+v,z-sin(a)*u,r,b,f,t,0,a)
    pane(0,0,w,h,.055,0x52686d)
    for(const q of sides){
      pane(q*w/2,0,.09,h+.16,.14,cream)
      pane(0,q*h/2,w+.24,.105,.21,cream)
      pane(q*w*.72,0,w*.34,h,.087,0x355650)
      for(let j=0;j<10;j++)pane(q*w*.72,h*(j/10-.45),w*.32,.024,.113,0x213c37)
    }
    pane(0,0,w,.042,.093,wood);pane(0,0,.043,h,.098,wood)
  }
  for(const q of sides){
    for(const y of [1.63,4.96])windowAt(3*q,y,.04,1.29,1.95)
  }
  for(const z of [-2,-5,-8.7,-17.1])for(const y of [1.67,4.94])windowAt(5.05,y,z,1.27,1.96,PI/2)
  box(0,2.68,.15,2.68,.22,.36,stone)
  for(let j=0;j<17;j++)box(-1.44+j*.18,2.86,.49,.181,.061,1.06,j%2?cream:terra,0,0,.17)
  // Charcoal studies on uneven limewash. Each line is a short pen stroke.
  for(const z of [-1.6,-3.56,-5.52]){
    box(4.77,1.57,z,.06,1.54,1.32,wood)
    box(4.724,1.57,z,.04,1.48,1.26,0xfff1d4)
    for(let j=0;j<23;j++){
      const a=j*PI/12
      box(4.69,1.69+.34*cos(a),z+.24*sin(a)+.035*rnd(),.024,.023,.115,ink,0,0,.86*a)
    }
    for(const q of sides)box(4.69,1.16,z+.27*q,.022,.03,.49,ink,0,0,.45*q)
    box(4.04,2.85,z,.34,.11,.14,ink);box(4.23,2.81,z,.06,.11,.13,0xffdb91)
  }
  for(const z of [-2,-5])windowAt(4.76,4.95,z,1.5,2.17,PI/2)
  box(-2.46,4.94,-3.51,.1,2.39,4.15,ink)
  box(-2.398,4.94,-3.51,.04,2.22,3.95,0xfff8e6)
  function chair(x,y,z,q){
    box(x,y+.46,z,.47,.055,.45,ink)
    box(x+q*.21,y+.77,z,.06,.28,.44,ink)
    for(const k of sides)for(const l of sides)box(x,y+.253,z+.19*k,.029,.61,.026,0x858484,l*.68)
  }
  for(const x of [1.08,1.95,2.82,3.69])for(const z of [-.68,-1.29,-1.9,-2.51,-3.12,-4.31,-4.92,-5.53,-6.14])chair(x,3.24,z,1)
  for(const x of [-.94,2.27])for(const z of [-11.56,-12.83,-14.1])chair(x,0,z,x<0?-1:1)
  for(const z of [-11,-12.3,-13.6,-15,-15.7])box(2.78,3.73,z,.1,1.1,.1,wood)
  for(const x of [2.15,3.98,-2.49]){
    box(x,.74,-9,.93,.08,.88,0xbe873a)
    box(x,.36,-9,.13,.72,.13,wood)
    box(x,.8,-9,.41,.012,.26,cream,0,.29)
    box(x+.21,.87,-9.17,.115,.15,.12,cream);box(x+.21,.95,-9.17,.1,.01,.103,ink)
    chair(x,0,-8.23,1)
  }
  for(const x of [-11.24,-7.35,1.35,4.19])for(const y of [0,3.24]){
    const z=x<0?-9.99:-17.97
    box(x,y+.45,z,1.91,.9,.65,wood)
    box(x,y+.93,z,2,.08,.76,stone)
    for(let j=0;j<6;j++)box(x-.73+j*.15,y+1.11,z,.136,.28+rnd()*.2,.27,j%2?terra:ink)
  }
  box(-11.91,3.55,-8.43,1.48,.62,2.27,cream);box(-11.91,3.9,-8.1,1.55,.14,1.45,0x457879)
  for(const [x,z,y] of [[1.79,.42,0],[-1.79,.42,0],[4.26,-11.33,0],[4.38,-14.84,0],[3.13,-14.9,3.24]]){
    box(x,y+.24,z,.48,.49,.48,terra)
    box(x,y+.54,z,.077,1.09,.077,wood)
    for(let i=0;i<24;i++)box(x+rnd()*.59-.3,y+.78+rnd()*.61,z+rnd()*.59-.3,.14,.38,.16,i%3?0x697c39:0x435b31,rnd()-.5,i)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
