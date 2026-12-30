// Locanda La Mandragola. Official room and restaurant imagery. The allocation of the
// adjoining L range, room names and the covered connection are design inferences.
import {mount} from '../tuscanVisit.js'
import {handmade as shellSpec} from '../handmade.js'
import {G} from '../../../../core.js'
const s=-.513,c=-Math.sqrt(1-s*s)
const site={id:'w1082080729',name:'Locanda La Mandragola',height:7.62,
 origin:[43.4678131,11.04293975,c,s],shift:[-98.46,-111.97],anchors:[[-111.89,-121.29],[-101.49,-115.66],[-104.96,-110.02],[-99.76,-106.55],[-102.79,-100.92],[-114.06,-106.55]],
 source:'https://www.locandalamandragola.it/camere/'}
const levels=[["PT",0,[[-2.93,-4,5.86,4,"Sala delle rose"],[-1.44,-5.1,2.88,1.1,"Passaggio coperto"],[-1.69,-8.64,13.54,3.54,"Scala"],[4.57,-5.1,5.1,6.43,"Sala degli archi"],[9.67,-5.1,3.84,6.43,"Sala del giardino"],[-1.69,-11.74,6.16,3.1,"Cucina"],[4.47,-12,6.02,3.36,"Dispensa"],[13.51,-2.74,1.09,3.96,"Servizi"]]],["1",3.65,[[-1.69,-8.64,13.54,3.54,"Scala"],[4.57,-0.48,1.83,1.81,"Bagno Rocca"],[11.58,-0.48,1.91,1.81,"Bagno Torri"],[-1.69,-11.74,1.72,1.98,"Bagno Olivo"],[8.7,-12,1.79,1.94,"Bagno Rosa"],[4.57,-5.1,5.1,6.43,"Camera Rocca"],[9.67,-5.1,3.84,6.43,"Camera Torri"],[-1.69,-11.74,6.16,3.1,"Camera Olivo"],[4.47,-12,6.02,3.36,"Camera Rosa"],[13.51,-2.74,1.09,3.96,"Biancheria"]]]]
const flights=[[0,1,2.31,-7.42,7.02]]
const outline=site.anchors.map(([x,z])=>[c*(x+98.46)+s*(z+111.97),c*(z+111.97)-s*(x+98.46)])
const walls=[[4.47,-10.23,.18,3.24],[9.67,-1.57,.17,5.86],[-1.09,-8.64,1.2,.18],[4.52,-8.64,5.2,.18],[9.97,-8.64,1.15,.18],[5.24,-5.1,1.31,.19],[9.53,-5.1,2.73,.18],[2.98,-2.02,.18,4.04],[-2.98,-2.02,.18,4.04]]
const rooms=[[6.37,.56,.13,1.59],[4.9,-.48,.68,.12],[11.58,.47,.14,1.91],[13.14,-.48,.7,.13],[.03,-10.75,.12,2],[-1.38,-9.76,.62,.12],[8.7,-11,.12,2],[10.19,-10.06,.62,.12]]
const shell=[[-1.36,-4.55,.12,1.33],[1.36,-4.55,.12,1.33],[-2.03,0,1.88,.32],[2.03,0,1.88,.32],[-2.14,-4,1.71,.19],[2.14,-4,1.71,.19]]
outline.forEach(([x,z],i)=>{
 const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.51)
 for(let j=0;j<n;j++){
   const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
   if(i!==2||Math.abs(a)>1.37)shell.push([a,b,.54,.48])
 }
})
const furniture=[[7.91,-1.61,1.87,2.18],[11.2,-2.25,1.84,2.04],[2.88,-10.44,1.89,2.06],[5.93,-10.62,1.91,2],[2.08,-2.24,1.03,1.47],[-2.1,-2.24,1.02,1.47]]
function layout({room,entry,block}){
 entry(0,0,2.18)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
 for(const f of [...walls,...shell])block(...f)
 for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set(),towers=new Set()
  const [a,b]=frame.position(...site.origin.slice(0,2))
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length===6)houses.add(h)
    if(r?.length===4&&[[-101.06,-113.49],[-95.86,-110.45],[-98.02,-106.99],[-102.79,-110.02]].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.85)))towers.add(h)
  }
  if(towers.size!==1)return
  const [tower]=towers
  if(tower.campusArt||tower.authored||tower.protected||tower.model||tower.lift||tower.profile||tower.part||tower.edited||tower.outlets?.length)return
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
    const art=h.campusArt
    Object.assign(tower,shellSpec,{height:3.8,name:'Sala delle rose',levels:1,
      campusArt:{id:'w1082080729-rose',wall(){},door:art.door,entryId:art.entryId,
        interior(host,{ground}){
          const {x,z}=art.door
          for(const l of [0,-4]){
            const X=x-s*l,Z=z+c*l
            host.doors.push({x:X,z:Z,width:2.18,length:2.18,normal:-Math.atan2(s,c)+(l?Math.PI:0),primary:!l,thresholdDepth:.18,y:ground(x,z)+.05})
          }
        },drawElevation:()=>true,splitContact:()=>true,
        roof:art.roof,walkAt:art.walkAt,blockedAt:art.blockedAt,mapAt:art.mapAt,plans:art.plans}})
  }
}

function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-98.46,Z=b-111.97
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy,approach
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      if(r)return [k,h,r[4]]
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const [x,z]=local(u,v)
    if(approach&&Math.abs(x)<1.07&&z>0&&z<2.52)return approach(z)
    const r=deck(x,z,feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&((z> -5.17&&z<.35&&x> -3.1&&x<4.5)||rooms.some(([u,v,w,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(let j=0;j<14;j++){
      const z=.09+j*.18
      const ramp=v=>floor+(kit.ground(X-2.52*s,Z+2.52*c)+.03-floor)*Math.min(1,Math.max(0,v/2.52))
      approach=ramp
      hit(0,z,2.14,.18,ramp(z)-floor,.22,'smooth',{stair:true,sampleTop:(u,v)=>oy+ramp(local(u-offset.x,v-offset.z)[1])})
    }
    for(const f of [...walls,...shell])hit(...f,(f[0]<4&&f[1]>-4.8)?3.65:7.4,11,'smooth')
    hit(0,-5.19,2.85,.24,7.4,4.1,'smooth')
    for(const f of rooms)hit(...f,7.3,3.65,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1,1,'smooth')
      slabs(k,(x,z,w,d)=>hit(x,z,w,d,y,.19))
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-y
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(const [x,z,w,d,n] of levels[k][2].filter(r=>!r[4].startsWith("Bagno"))){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){add(x+w/2,z+d/2,w,d);continue}
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root){


  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const lime=[0xd2b187,0xc7a478,0xceac82,0xb99570]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,7.31,.24,.89,wood)
    for(let j=0;j<L;j+=.37)span(j,j+.33,7.51,.12,1,pick(tile))
    const segments=i===2?[0,L-3.36,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<2;k++){
        const y=k*3.65,gate=i===2&&b===2&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
        const w=gate?2.16:1.03,a=mid-w/2,t=mid+w/2
        span(left,a,y+1.825,3.65,.38,pick(lime))
        span(t,right,y+1.825,3.65,.38,pick(lime))
        span(a,t,y+3.19,.92,.38,cream)
        for(const d of [-1,1]){
          const edge=mid+d*w/2
          span(edge-.073,edge+.073,y+(gate?1.37:1.88),gate?2.74:1.73,.48,stone)
          if(gate)span(edge-.09,edge+.09,y+1.35,2.7,1.14,wood,-.62)
          else{
            const side=edge+d*.29
            span(side-.2,side+.2,y+1.89,1.79,.09,0x495640,.26)
            for(let l=0;l<10;l++)span(side-.18,side+.18,y+1.15+l*.15,.054,.045,0x354232,.32)
          }
        }
        span(a-.17,t+.17,y+2.81,.17,.58,stone)
        if(gate){arch(.01,2.67,-5.12,1.08,.2,yaw);continue}
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='mandragola-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=7.58;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,1.82,z,w,3.64,d,cream)
  for(const [x,z,w,d] of [...walls.slice(0,6),...rooms])box(x,5.47,z,w,3.64,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(k||z> -5.3||z< -8.6)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })

  }
  const ivory=0xf5e8cd
  for(const t of [-1,1]){
    for(const z of [0,-4]){
      const m=new T.Mesh(new T.BoxGeometry(1.84,2.58,.034),glass)
      m.name='rose-'+t+'-'+z;m.position.set(t*2.03,1.68,z);m.userData.glass=true;root.add(m)
      box(t*2.03,.2,z,1.92,.42,.19,cream)
      box(t*2.03,3.25,z,1.92,.68,.24,cream)
      for(const x of [1.14,2,2.93])box(t*x,1.65,z,.072,2.93,.138,wood)
      for(let i=0;i<6;i++)box(t*(2.64+.05*i),1.78,z-.088,.067,2.28,.087,ivory,.08*t)
      for(let i=0;i<17;i++)box(t*(1.19+i*.106),2.9,z+.13,.114,.15,.12,pick([0x944c51,0xe9a499,0x7b834a]),rnd())
    }
    box(t*1.36,1.64,-4.55,.12,3.28,1.33,cream)
    box(t*1.47,3.19,0,3,.47,.23,cream)
  }
  box(0,3.52,-2.56,6.18,.19,5.53,wood)
  for(let j=0;j<31;j++)box(-3+j*.2,3.67,-2.56,.19,.14,5.56,pick(tile))
  for(const [i,[x,z,w,d]] of furniture.entries()){
    if(i>=2&&i<4){
      box(x,.44,z,w,.87,d,wood)
      box(x,.91,z,w+.09,.12,d+.09,stone)
      for(let j=0;j<6;j++)box(x+(j-2)*.23,1.13,z,.21,.36,.19,pick([0x694734,0x596040,ivory]))
    }else{
      box(x,.42,z,w*.81,.81,d*.7,wood)
      box(x,.81,z,w,.12,d,ivory)
      for(const t of [-1,1]){
        box(x,.43,z+t*d*.56,.53,.1,.47,cream)
        box(x,.78,z+t*d*.68,.5,.71,.073,ivory)
        box(x,.89,z+t*d*.31,.37,.041,.36,0xfaf6ee)
        box(x+.26,1,z+t*d*.27,.08,.23,.082,0x98a59a)
      }
      for(let j=0;j<9;j++)box(x+Math.cos(j)*.122,1.081+rnd()*.17,z+Math.sin(j)*.132,.103,.13,.094,pick([0xa74657,0xd88d82,ivory]),j)
    }
    if(i>=4)continue
    box(x,4,z,w,.68,d,wood)
    box(x,4.38,z,w+.06,.24,d,ivory)
    for(const t of [-1,1]){
      box(x+t*.399,4.59,z-.62,.72,.18,.38,0xf4edde)
      box(x+t*.446,5.45,z-.91,.18,2.12,.087,0xc18777,t*.43)
      box(x+t*.93,4.49,z-.89,.067,1.69,.074,0x463324)
    }
    for(let j=0;j<12;j++)box(x-w/2+(j+.5)*w/12,4.238,z+.99,.141,.48,.098,pick([ivory,0xdcc8ad]))
  }
  for(const [x,z] of [[5.45,.52],[12.32,.42],[-.75,-10.95],[9.67,-11.35]]){
    box(x,4.03,z,.59,.74,.53,ivory)
    box(x,4.42,z,.65,.12,.59,0xfaf5e7)
    box(x,4.49,z,.39,.03,.34,0x8eadae)
  }
  for(const x of [-4.76,-6.92]){
    box(x,.22,-9.41,1.88,.41,3.86,stone)
    box(x,1.78,-9.41,.077,3.2,.077,wood)
    box(x,1.16,-9.41,1.41,.14,1.41,ivory)
    for(const t of [-1,1])box(x+t*.53,3.18,-9.41,1.17,.089,3.32,0xe7c693,-t*.22)
    for(let j=0;j<29;j++)box(x+rnd()*1.75-.875,.57+rnd()*.31,-11.18,.19,.31,.23,pick([0xb33a50,0x5a7438,0xb96472]),rnd())
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }

  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
