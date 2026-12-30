// SADAS-PEA Vrysakiou 15. © OpenStreetMap contributors w223577105.
// Six association views constrain facade, gate, iron stair and landing. Room divisions inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const c=-.069,s=Math.sqrt(1-c*c)
const site={id:'w223577105',name:'SADAS Architects’ House',height:7.98,
 origin:[37.9749884,23.7245936,c,s],shift:[-4.2,6.64],
 anchors:[[-3.2,-5.2],[3.86,-5.2],[3.39,5.63],[-4.14,5.16]],source:'https://www.sadas-pea.gr/edra-vrysakiou/'}
const levels=[["G",0,[[-1.4,-7.35,2.8,7.35,"Entrance court"],[-5,-7.35,3.6,7.35,"Drawing workshop"],[-8.7,-7.35,3.7,7.35,"Reading room"],[-11.93,-7.35,3.23,3.6,"Print archive"],[-11.93,-3.75,3.23,3.75,"Staff kitchen"]]],["1",3.39,[[-1.4,-7.35,2.8,7.35,"Iron stair"],[-3.2,-7.35,1.8,7.35,"Glazed landing"],[-8.65,-7.35,5.45,7.35,"Council chamber"],[-11.93,-7.35,3.28,3.6,"Secretariat"],[-11.93,-3.75,3.28,3.75,"Director’s office"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[.46,0,-1.2,3.39,-5.89,1.42]]
const decks=[[-6.665,-3.675,10.53,7.35,0],[0,-3.675,2.8,7.35,0],[-6.665,-3.675,10.53,7.35,3.39],[0,-6.62,2.8,1.46,3.39]]
const walls=[]
function wall(x,z,w,d,b=0,h=7.04,t=0xefe6d2){walls.push([x,z,w,d,b,h,t])}
wall(-2.45,1.23,.22,.23,-.05,4,0x67462f) // Street tree trunk shares the wall contact path.
wall(-11.82,-3.67,.22,7.35)
for(const z of [-.105,-7.245])wall(-6.66,z,10.54,.21)
wall(1.29,-3.67,.22,7.35,0,3.32)
wall(0,-7.24,2.8,.22,0,4.51)
wall(.04,-.1,2.76,.22,2.69,.63)
for(const q of sides){
 wall(q*1.16,-.1,.52,.22,0,2.74)

 wall(-3.22,-3.675+q*2.33,.15,2.69,3.39,3.65)
 for(const b of [0,3.39])for(const z of [-1.92,-5.6])wall(-8.68,z+q*1.38,.15,.99,b,3.57)
}
wall(-1.5,-4.66,.2,5.38,0,3.4)
wall(-1.5,-2.88,.2,5.76,3.39,3.65,0x9fa79e)
wall(-1.5,-6.56,.2,1.6,5.86,1.18)
wall(-10.28,-3.75,3.3,.14)
for(const z of [-1,-6.35])wall(-5,z,.17,2,0,3.2,0x736151)
function layout({entry,room}){
 entry(0,0,1.8)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)hosts.add(h)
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-11.93,1.4,0,7.35]])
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
  const grey=0x747f89,white=0xfffaee,iron=0x292b31
  for(let i=0;i<19;i++){
    const z=-1.2-(i+.5)*4.69/19,y=(i+1)*3.39/19
    box(.46,y-.049,z,1.42,.098,.258,i<3?stone:iron)
    for(const q of sides)box(.46+q*.69,y+.48,z,.032,.99,.034,iron)
  }
  for(const q of sides){
    box(.46+q*.69,2.73,-3.55,.061,.059,5.81,iron,0,0,.626)
    box(.46+q*.65,1.59,-3.55,.08,.18,5.81,iron,0,0,.626)
    box(q*.91,1.34,.01,.062,2.68,.15,iron)
    for(let j=0;j<8;j++)box(q*(.93+.059*j),1.19,.08,.03,2.38,.042,iron)
  }
  for(let i=0;i<17;i++)box(-.83+i*.104,2.88,.062,.035,.31,.049,iron,i%2?.44:-.44)
  // Coloured street mural fragments, inset piers, corner lantern and shutter pairs.
  for(const [x,y,z,w,h,d] of [[-6.68,7.02,-3.66,10.99,.25,7.79],[-6.68,3.43,-3.66,10.74,.17,7.6]])
    box(x,y,z,w,h,d,white)
  for(const x of [-11.79,-8.46,-4.95,-1.57])box(x,5.27,.017,.21,3.52,.14,white)
  for(const x of [-11.91,-8.72,-5.33,-1.58])for(let i=0;i<17;i++)
    box(x+.59*rnd(),.52+2.14*rnd(),.061,.045,.36,.045,[0x386270,0x8a312a,iron,0x456d40][i%4],rnd()*2-1)
  for(let i=0;i<25;i++)box(-3.31+i*.099,1.36+.21*sin(i*.36),.083,.103,.37+.17*cos(i*.51),.04,[0xb34431,0x347586,0xc0963e,0x4d8764][Math.floor(i/4)%4],.11)
  function shutter(x,z,a,y){
    const b=(u,v,w,h,d,t)=>box(x+cos(a)*u,y+v,z-sin(a)*u,w,h,d,t,0,a)
    b(0,0,1.48,1.98,.09,white);b(0,0,1.31,1.82,.13,grey)
    b(0,-.96,1.58,.106,.3,white)
    for(const q of sides)for(let j=0;j<19;j++)b(.327*q,-.78+j*.087,.53,.052,.16,0x525e6b)
    if(y>4)for(const q of sides)b(.58*q,-1.34,.087,.72,.09,white)
  }
  for(const y of [1.93,5.33]){
    for(const x of [-10.14,-6.62,-3.22])shutter(x,.044,0,y)
    for(const z of [-1.95,-5.31])shutter(-11.98,z,PI/2,y)
  }
  box(-11.6,3.17,.29,.38,.56,.37,iron);box(-11.61,3.17,.31,.392,.38,.386,0xf1cd7e)
  for(let i=0;i<3;i++)for(let j=0;j<9;j++)box(-1.37,4.89+i*.49,-.41-j*.617,.088,.43,.56,0x475766)
  for(const q of sides){
    box(-6.66,7.41,-3.67+q*1.92,11,.17,4.11,terra,0,0,q*.19)
    for(let j=0;j<53;j++)box(-12.06+j*.206,7.51,-3.67+q*1.92,.088,.11,4.11,0xb56443,0,0,q*.19)
  }
  for(const [x,y,z] of [[-3.4,0,-5.62],[-6.94,0,-1.6],[-6.94,3.39,-5.64],[-10.41,3.39,-1.29],[-10.41,3.39,-6.39]]){
    box(x,y+.79,z,2.17,.12,1,wood)
    for(const q of sides){
      box(x+q*.88,y+.386,z,.092,.77,.86,iron)
      box(x+q*.44,y+.861,z,.74,.019,.51,white,0,.08)
      for(let j=0;j<5;j++)box(x+q*.44,y+.875,z-.16+j*.082,.46,.012,.023,grey)
      box(x+q*.57,y+.45,z+.8,.44,.07,.44,iron)
      box(x+q*.57,y+.67,z+1,.46,.45,.06,iron)
      for(const r of sides)box(x+q*.57,y+.24,z+.81,.038,.59,.044,iron,.66*r)
    }
  }
  for(const x of [-10.44,-6.96,-3.57])for(const y of [0,3.39]){
    for(let j=0;j<5;j++){
      box(x,y+.34+j*.35,-7,2.12,.04,.39,wood)
      for(let k=0;k<13;k++)box(x-.91+k*.15,y+.51+j*.35,-7,.12,.22+.09*rnd(),.31,[terra,cream,grey,gold][Math.floor(4*rnd())])
    }
  }
  box(-10.59,.46,-.57,2.03,.92,.64,wood);box(-10.59,.95,-.57,2.13,.09,.69,stone)
  box(-10.28,1.004,-.56,.72,.025,.44,grey)
  for(let j=0;j<68;j++)box(-2.45+3*rnd()-1.5,4.12+1.64*rnd(),1.42+1.48*rnd(),.69,.81,.62,j%3?0x47682c:0x738636,rnd(),j)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
