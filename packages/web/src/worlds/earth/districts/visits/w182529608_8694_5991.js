// Palazzo Pellari w165386240 and its west tower w182529608, Piazza Pecori.
// Distinct from both Ardinghelli hosts east of the Palazzo Comunale.
// Two shallow portal arches, stone base, string courses and blind tower face.
// Upper levels, circulation and private uses inferred.
import {mount} from '../tuscanVisit.js'
import {handmade as shellSpec} from '../handmade.js'
import {G} from '../../../../core.js'
const c=-1,s=0
const site={id:'w182529608',name:'Palazzo e Torre Pellari',height:11.14,
 origin:[43.4678131,11.04293975,c,s],shift:[-30,31.7],anchors:[[-35.18,43.84],[-36.48,51.2],[-50.78,48.6],[-48.62,30.4],[-45.58,14.36],[-38.21,15.23],[-39.95,28.23],[-42.11,27.8],[-42.55,31.7],[-12.21,31.7],[-12.64,38.2],[-23.48,38.2],[-23.91,45.57],[-27.81,45.14],[-26.95,39.07],[-34.31,38.2]],
 source:'https://it.wikipedia.org/wiki/Torre_di_palazzo_Pellari'}
const levels=[["PT",0,[[-17.4,-6.5,11.2,6.5,"Bottega"],[-6.2,-6.5,12,6.5,"Androne"],[5.8,-6.5,7,6.5,"Cucina"],[12.8,-6.5,5.4,6.5,"Dispensa"],[12.8,0,3.6,15.6,"Galleria"],[6.2,-17,12.2,10.5,"Sala dei mercanti"],[-5.9,-12.9,3.1,6.4,"Archivio"],[-2.8,-12.3,7.2,5.8,"Base della torre"]]],["1",3.65,[[-17.4,-6.5,11.2,6.5,"Sala dei conti"],[-6.2,-6.5,12,6.5,"Scala"],[5.8,-6.5,7,6.5,"Camera di famiglia"],[12.8,-6.5,5.4,6.5,"Guardaroba"],[12.8,0,3.6,15.6,"Loggia"],[6.2,-17,12.2,10.5,"Salone"],[-5.9,-12.9,3.1,6.4,"Studio"],[-2.8,-12.3,7.2,5.8,"Camera della torre"]]],["2",7.3,[[-17.4,-6.5,11.2,6.5,"Alloggio di servizio"],[-6.2,-6.5,12,6.5,"Scala"],[5.8,-6.5,7,6.5,"Stanza da letto"],[12.8,-6.5,5.4,6.5,"Biancheria"],[12.8,0,3.6,15.6,"Ballatoio"],[6.2,-17,12.2,10.5,"Biblioteca"],[-5.9,-12.9,3.1,6.4,"Ripostiglio"],[-2.8,-12.3,7.2,5.8,"Scala della torre"]]],["3",10.95,[[-2.8,-12.3,7.2,5.8,"Sala di guardia"]]],["4",14.6,[[-2.8,-12.3,7.2,5.8,"Deposito"]]],["5",18.25,[[-2.8,-12.3,7.2,5.8,"Scrittoio"]]],["6",21.9,[[-2.8,-12.3,7.2,5.8,"Camera alta"]]],["7",25.55,[[-2.8,-12.3,7.2,5.8,"Belvedere"]]]]
const flights=[[0,1,-3.8,-4.73,7.6],[1,2,-3.8,-4.73,7.6]]
for(let k=2;k<7;k++)flights.push([k,k+1,-1.49,-9.5,4.52])
const outline=site.anchors.map(([x,z])=>[-30-x,31.7-z])
const walls=[[-6.2,-.85,.24,1.7],[-6.2,-5.38,.24,2.25],[5.82,-.65,.21,1.3],[5.82,-5.13,.21,2.65],
 [12.77,-.92,.24,2],[12.77,-5.33,.24,2.3],[9.8,-6.5,7.3,.23],[17.58,-6.5,1.91,.23]]
const shell=[[.9,-12.16,7.74,.33],[4.89,-9.35,.29,5.5]]
outline.forEach(([x,z],i)=>{
  if(i>=13)return
  const [u,v]=outline[i+1],n=Math.ceil(Math.hypot(u-x,v-z)/.53)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==8||Math.abs(Math.abs(a)-3)>1.4)shell.push([a,b,.56,.56])
  }
})
const furniture=[[-13,-1.29,6.4,1.21],[9.15,-5.22,3.71,1.13],[16,-1.36,2.41,1.01],[11,-13,6,1.51]]
function layout({room,entry,block}){
  for(const x of [-3,3])entry(x,0,2.23)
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
    if(r?.length===16)houses.add(h)
    if(r?.length===4&&[[-35.18,43.84],[-34.31,38.2],[-26.95,39.07],[-27.81,45.14]].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.85)))towers.add(h)
  }
  if(towers.size!==1)return
  const [tower]=towers
  if(tower.campusArt||tower.authored||tower.protected||tower.model||tower.lift||tower.profile||tower.part||tower.edited||tower.outlets?.length)return
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
    const art=h.campusArt
    Object.assign(tower,shellSpec,{height:29.75,name:'Torre di palazzo Pellari',levels:8,
      campusArt:{id:'w182529608-shaft',wall(){},drawElevation:()=>true,splitContact:()=>true,
        roof:art.roof,walkAt:art.walkAt,blockedAt:art.blockedAt,mapAt:art.mapAt,plans:art.plans}})
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-30,Z=b+31.7
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    // A stair opening has no flat upper deck. Resolve stacked flights first.
    for(const [,hi,l,t,len] of flights)if(x>l+.001&&x<l+len-.001&&Math.abs(t-z)<1.05&&Math.abs(y-levels[hi][1])<1.15)return
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      if(r)return [k,h,r[4]]
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&z>-.17&&Math.abs(Math.abs(x)-3)<1.25)return true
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
    for(const f of [...walls,...shell])hit(...f,11.3,14,'smooth')
    for(const gate of [-3,3])hit(gate,-.1,2.4,.26,11.3,7.9,'smooth')
    for(const d of [-1,1]){
      hit(.8+d*3.56,-9.45,.29,5.96,29.3,18.45,'smooth')
      hit(.8,-9.45+d*2.87,7.32,.25,29.3,18.45,'smooth')
    }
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
  for(const [x,z,w,d] of levels[k][2]){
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
  const lime=[0xab6947,0xa57051,0xb1724d,0xc28257]
  outline.forEach(([x,z],i)=>{
    if(i>=13)return
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,10.96,.24,.89,wood)
    for(let j=0;j<L;j+=.37)span(j,j+.33,11.16,.12,1,pick(tile))
    const segments=i===8?[0,4.54,7.54,11.54,13.54,17.54,20.54,24.54,27.54,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===8&&Math.abs(Math.abs(mid-12.54)-3)<.25&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
        const w=gate?2.16:1.03,a=mid-w/2,t=mid+w/2
        span(left,a,y+1.825,3.65,.38,k?pick(lime):stone)
        span(t,right,y+1.825,3.65,.38,k?pick(lime):stone)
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
        if(gate)continue
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='alloggi-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.08;root.add(cap)
  for(const [x,z,w,d] of [...walls,...shell.slice(0,2)])box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/1.16),m=Math.ceil(d/.82)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(z> -2&&k<3)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    // Keep seeded tile and stone colors stable when omitting unsupported furniture.
    for(const [j,[x,z,w,d]] of furniture.entries()){
      const start=parts.length
      box(x,y+.39,z,w,.75,d,wood)
      if(k&&j>=3&&j<=5){
        box(x,y+.83,z,w,.21,d,0xb6756c)
        for(let t=0;t<8;t++)box(x+w*(t-3.5)/8,y+.94,z,.037,.013,d,0xd6ab96)
        box(x,y+1,z-d*.32,w*.74,.16,d*.21,cream)
      }else{
        box(x,y+.79,z,w+.11,.1,d+.11,0x95693f)
        for(let t=0;t<5;t++)box(x+w*(t-2)/6,y+1,z,.16,.34,.24,pick([0x3a4a34,0x8c4426,0xb88953]))
      }
      if(!rs.some(([l,t,width,depth])=>x>=l&&x<=l+width&&z>=t&&z<=t+depth))parts.length=start
    }
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const t of [-1,1]){
    arch(t*3,2.51,.101,1.08,.21)
    box(-2.56,5.46*t+5.5,.015,30.35,.092,.46,stone)
    for(const y of [3.62,7.28])box(-2.56,y,.036,30.34,.171,.44,wood)
  }
  const blocks=[0xa3937e,0x9a8871,0xb2a48d,0xa09077,0xac9373]
  for(const d of [-1,1]){
    box(.8+d*3.56,20.06,-9.45,.3,18.58,5.94,stone)
    box(.8,20.06,-9.45+d*2.87,7.32,18.58,.27,stone)
    for(let row=0;row<58;row++){
      const y=11.07+row*.316
      for(let j=0;j<9;j++)box(.8+(j-4)*.817,y,-9.45+d*3.04,.811,.313,.14,pick(blocks))
      for(let j=0;j<7;j++)box(.8+3.75*d,y,-9.45+(j-3)*.84,.14,.313,.833,pick(blocks))
    }
  }
  for(let i=0;i<29;i++)box(.8,29.34+i*.068,-9.45,7.85*(1-i/29),.087,6.4*(1-i/29),pick(tile))
  for(let j=0;j<48;j++)for(let t=0;t<4;t++)box(-10+j*.41,-.054,.16+t*.36,.405,.106,.352,pick([0x9d8069,0xac917d,0xab876f]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
