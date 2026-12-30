// West curtain at Porta San Giovanni. Inferred stair and rooms within w182520512.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.1641,c=-Math.sqrt(1-s*s)
const site={id:'w182520512',name:'Mura di San Giovanni',height:13.6,origin:[43.4678131,11.04293975,c,s],shift:[-50.78,336.38],anchors:[[-33.88,343.75],[-39.08,344.61],[-39.08,339.85],[-44.28,341.58],[-43.85,345.48],[-55.12,348.08],[-55.55,346.78],[-59.88,347.65],[-61.18,338.11],[-40.38,334.65],[-34.75,334.65],[-34.31,340.28],[-29.55,340.28],[-29.55,343.75]],
 source:'https://commons.wikimedia.org/wiki/Category:Porta_San_Giovanni_in_San_Gimignano'}
const levels=[["PT",0,[[-5.47,-3.27,11.76,3.27,"Ingresso"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Deposito"],[6.29,-9.46,4.18,9.46,"Officina"],[-10.6,-5.29,5.13,5.29,"Passaggio"],[-15.47,-5.29,4.87,4.46,"Custodia"],[-15.47,-9.96,4.87,4.67,"Magazzino"],[-19.98,-9.96,4.51,2.62,"Andito"]]],["1",3.48,[[-5.47,-3.27,11.76,3.27,"Disimpegno"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Sala"],[6.29,-9.46,4.18,9.46,"Archivio"],[-10.6,-5.29,5.13,5.29,"Corridoio"],[-15.47,-5.29,4.87,4.46,"Guardaroba"],[-15.47,-9.96,4.87,4.67,"Ripostiglio"],[-19.98,-9.96,4.51,2.62,"Nicchia"]]],["2",6.96,[[-5.47,-3.27,11.76,3.27,"Pianerottolo"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Alloggio"],[6.29,-9.46,4.18,9.46,"Camera"],[-10.6,-5.29,5.13,5.29,"Galleria"],[-15.47,-5.29,4.87,4.46,"Cucina"],[-15.47,-9.96,4.87,4.67,"Stanza di servizio"],[-19.98,-9.96,4.51,2.62,"Dispensa"]]],["3",10.44,[[-5.47,-3.27,11.76,3.27,"Loggia"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Sala delle mura"],[6.29,-9.46,4.18,9.46,"Vedetta"],[-10.6,-5.29,5.13,5.29,"Passaggio"],[-15.47,-5.29,4.87,4.46,"Corpo di guardia"],[-15.47,-9.96,4.87,4.67,"Cammino di ronda"],[-19.98,-9.96,4.51,2.62,"Porta San Giovanni"]]]]
const flights=[0,1,2].map(k=>[k,k+1,-3.03,-4.67,6.68])
const outline=site.anchors.map(([x,z])=>[c*(x+50.78)+s*(z-336.38),c*(z-336.38)-s*(x+50.78)])
const walls=[[-5.47,-.52,.19,1.04],[-5.47,-4.35,.19,2.13],[6.29,-1.17,.2,2.34],[6.29,-7.41,.2,4.55],[-2.08,-6.22,6.28,.21],[4.84,-6.22,2.48,.21],[-14.97,-5.29,1,.23],[-11.37,-5.29,1.49,.21]]
const shell=[]
const jambs=[]; for(const side of [-1,1]){
  jambs.push([side*1.08,-.62,.185,1.14],[side*1.08,0,.151,.48],[side*1.29,0,.42,.38])
}
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if((i!==8||Math.abs(a)>1.38)&&(i!==12||Math.abs(b+8.96)>1.35))shell.push([a,b,.57,.51])
  }
})

const furniture=[[-2.8,-.73,2.47,.64],[3.1,-.73,2.45,.63],[8.31,-7.78,2.37,1.57],[-1.42,-8.22,3.44,1.54],[-8.06,-4.38,2.61,.76],[-12.28,-1.64,2.37,.68]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===14)houses.add(h)
  let delta=0
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,delta))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=4
    adapt(h.campusArt,frame,v=>delta=v)
  }
}
function adapt(art,frame,setRise){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-50.78,Z=b+336.38
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy,dh=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    if(x< -13&&x>=-20.5&&z< -7.38&&z> -10.04){
      const top=10.44+dh*Math.min(1,(-13-x)/6.8)
      if(Math.abs(y-top)<1.04)return [3,top,'Cammino di ronda']
    }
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
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()<2.74&&jambs.some(([u,v,w,d])=>Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2))return true
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(x)<1.46)return true
    if(Math.abs(x+19.91)<.24&&Math.abs(z+8.96)<1.71&&feet()<9.7+dh)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    dh=kit.ground(X+23.4,Z+7.28)+.05-floor
    setRise(dh)
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,13.71,18,'smooth')
    for(const f of jambs)hit(...f,2.74,2.74,"smooth")
    hit(0,-.1,2.4,.26,13.71,10.28,'smooth')
    hit(-19.91,-8.96,.28,3.42,10.44+dh,14,'smooth')
    for(let j=0;j<40;j++){
      const x=-13-(j+.5)*.18
      hit(x,-8.78,.18,2.46,10.44+dh*Math.min(1,(-13-x)/6.8),.24,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+10.44+dh*Math.min(1,(-13-local(u-offset.x,v-offset.z)[0])/6.8)})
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
    if(k===3&&x< -15&&z< -9){if(w>4.6){add(-11.8,-7.64,2.4,4.58);add(-14.2,-6.39,2.56,2.29)};continue}
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){add(x+w/2,z+d/2,w,d);continue}
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root,dh){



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
    span(-.13,L+.13,13.94,.24,.89,wood)
    for(let j=0;j<L;j+=.37)span(j,j+.33,14.12,.12,1,pick(tile))
    const segments=i===8?[0,4.16,8.64,L-8.64,L-4.16,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<4;k++){
        const y=k*3.48,gate=i===8&&b===3&&!k
        if(i===12&&k===3)continue
        if(i<=6&&k<3){for(let q=0;q<12;q++)for(let n=0;n<6;n++)span(left+n*(right-left)/6,left+(n+1)*(right-left)/6-.013,y+(q+.5)*.29,.286,.41,pick([0x988976,0xa19580,0xae9c89,0xb1a48e]));continue}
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
        if(gate)continue
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='mura-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=14.18;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,6.92,z,w,13.84,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(z> -3.27||z< -6.22)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(k&&j>=3&&j<=5){
        box(x,y+.83,z,w,.21,d,0xb6756c)
        for(let t=0;t<8;t++)box(x+w*(t-3.5)/8,y+.94,z,.037,.013,d,0xd6ab96)
        box(x,y+1,z-d*.32,w*.74,.16,d*.21,cream)
      }else{
        box(x,y+.79,z,w+.11,.1,d+.11,0x95693f)
        for(let t=0;t<5;t++)box(x+w*(t-2)/6,y+1,z,.16,.34,.24,pick([0x3a4a34,0x8c4426,0xb88953]))
      }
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
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)box(-1.52+j*.38,-.06,i*.28,.375,.11,.275,pick([0x998878,0x8d7e69,0xa38f76]))
  for(let j=0;j<40;j++)box(-13-(j+.5)*.18,10.36+dh*Math.min(1,(j+.5)*.18/6.8),-8.78,.182,.16,2.46,stone)
  box(-14.2,10.36,-6.39,2.56,.16,2.29,stone)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
