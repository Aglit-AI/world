// Bastione San Francesco. Commons The Bastion of Saint Francis and San gimignano bastione mura 02.
// Inferred landings behind the surviving horseshoe, visitor interpretation of the 1507 tablet.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-Math.SQRT1_2,s=c
const site={id:'w182544398',name:'Bastione San Francesco',height:15.12,
 origin:[43.4678131,11.04293975,c,s],shift:[-84.8,352],
 anchors:[[-84.59,345.05],[-83.72,346.35],[-85.45,345.91],[-87.62,347.65],[-89.79,351.11],[-89.35,354.58],[-87.62,356.75],[-83.72,357.18],[-80.69,355.02],[-78.52,351.11],[-78.09,351.98],[-79.39,355.45],[-83.29,358.48],[-88.05,358.05],[-90.65,355.02],[-91.09,350.68],[-90.22,348.95],[-88.05,346.35]],
 source:'https://it.wikipedia.org/wiki/Bastione_San_Francesco'}
const levels=[["PT",0,[[-2.8,2,5.6,3.9,"Atrio"],[-4.75,0,9.5,2,"Sala della milizia"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Deposito"]]],["1",3.5,[[-2.8,2,5.6,3,"Pianerottolo"],[-4.75,0,9.5,2,"Corpo di guardia"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Archivio"]]],["2",7,[[-2.8,2,5.6,3,"Disimpegno"],[-4.75,0,9.5,2,"Sala delle mura"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Ripostiglio"]]],["3",10.5,[[-2.8,2,5.6,3,"Pianerottolo"],[-4.75,0,9.5,2,"Alloggio del custode"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Guardaroba"]]],["4",14,[[-2.8,2,5.6,3,"Belvedere"],[-4.75,0,9.5,2,"Cammino di ronda"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Vedetta"]]]]
const flights=[0,1,2,3].map(k=>[k,k+1,-2.74,-1.36,5.48])
const walls=[[-2.3,-2.6,2.48,.16],[2.3,-2.6,2.48,.16]]
const shell=[[-1.22,5.81,.24,.76],[1.22,5.81,.24,.76]]
for(let j=0;j<54;j++){
  const a=j*Math.PI/27,x=5.61*Math.sin(a),z=5.61*Math.cos(a)
  if(z>0&&Math.abs(x)<1.44)continue
  shell.push([x,z,.78,.78])
}
const furniture=[[-2.48,1.54,1.83,.61],[2.4,1.54,1.42,.63],[0,-4.25,2.26,.61]]
function layout({room,entry,block}){
  entry(0,5.89,2.2)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===18)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=5
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-84.8,Z=b+352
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
    if(feet()>2&&z>4.97&&Math.abs(x)<1.46)return true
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
    for(const f of [...walls,...shell])hit(...f,15.1,19,'smooth')
    hit(0,5.46,3.2,.69,15.1,11.93,'smooth')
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
  for(let j=0;j<40;j++){
    const z=-5.5+(j+.5)*.275,x=Math.sqrt(5.55**2-z*z)
    if(k&&Math.abs(z+1.36)<1.06){
      for(const d of [-1,1])add(d*(x+2.74)/2,z,x-2.74,.275)
    }else add(0,z,x*2,.275)
  }
  if(!k)add(0,5.53,2.66,.88)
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
  const lime=[0xad9c81,0x9b927e,0xb0a790,0x938a7a,0xc3b29c],fire=[0xac7756,0xbf8e66,0x996d54,0xb78159]
  const arc=(a,r,y,w,h,d,color,roll=0)=>box(r*Math.sin(a),y,r*Math.cos(a),w,h,d,color,roll,a)
  for(let j=0;j<56;j++){
    const a=j*Math.PI/28,gate=j<2||j>54
    for(let k=0;k<4;k++){
      const slit=(j%9===4||j===28)&&k<3
      const y=k*3.5
      if(gate&&!k){arc(a,5.55,3.24,.69,.55,.78,stone);continue}
      if(slit){
        arc(a,5.55,y+.65,.69,1.3,.78,stone)
        arc(a,5.55,y+2.66,.69,1.68,.78,stone)
      }else arc(a,5.55,y+1.75,.69,3.5,.78,0xb29674)
    }
    arc(a,5.55,-1.48,.69,3,.78,stone)
    arc(a,5.91,14.44,.83,1.13,1.38,pick(fire))
    for(let r=-9;r<50;r++){
      const y=(r+.5)*.28
      if(gate&&y<3.05&&y>0)continue
      if((j%9===4||j===28)&&y>0&&y<10.5&&Math.abs(y%3.5-1.56)<.31)continue
      const radius=5.95+Math.max(0,6-y)*.055
      arc(a+(r%2)*.031,radius,y,.115*radius,.271,.185,pick(y<6?lime:fire))
    }
    for(const y of [6,11.73,14.99])arc(a,y>14?6.07:5.94,y,.814,.177,y>14?1.48:.54,pick(lime))
  }
  for(let j=0;j<22;j++){
    const a=j*Math.PI/11
    arc(a,6.16,12.82,.251,2.24,.54,pick(fire))
    for(let i=0;i<13;i++){
      const t=(i+.5)*Math.PI/13
      arc(a+Math.PI/22+.125*Math.cos(t),6.26,13.14+.84*Math.sin(t),.217,.217,.65,pick(fire),t)
    }
    for(let n=0;n<4;n++)arc(a,6.13+n*.084,11.89+n*.387,.293,.4,.28,pick(lime))
  }
  for(const sign of [-1,1])box(sign*1.22,1.56,5.81,.24,3.12,.76,stone)
  arch(0,3,5.97,1.08,.21)
  for(const [k,[id,y]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.109,z,w,.205,d,stone)
      const n=Math.ceil(w/.85)
      for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,y-.025,z,w/n-.009,.049,d-.009,pick(k===4?lime:tile))
    })
    for(const [x,z,w,d] of walls)box(x,y+(k===4?.51:1.74),z,w,k===4?1.02:3.48,d,stone)
    for(const [x,z,w,d] of furniture){
      box(x,y+.4,z,w,.8,d,k===4?stone:wood)
      box(x,y+.83,z,w+.065,.095,d+.07,k===4?cream:0x8e6147)
      if(k!==4)for(let n=0;n<4;n++)box(x+(n-1.5)*.24,y+1,z,.212,.275,.31,pick([0x764125,0x443932,0xaa895f]))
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

  // Commemorative tablet on the outer face. Render text only when a canvas is available.
  const bearing=-2.55
  arc(bearing,6.32,2.77,1.79,.84,.115,0xeadccb)
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas')
    cv.width=512;cv.height=224
    const ctx=cv.getContext('2d')
    ctx.fillStyle='#e8deca';ctx.fillRect(0,0,512,224)
    ctx.fillStyle='#524436';ctx.textAlign='center';ctx.font='bold 32px serif'
    ctx.fillText('NICCOLÒ MACHIAVELLI',256,65)
    ctx.font='25px serif';ctx.fillText('Le milizie di San Gimignano',256,120)
    ctx.font='bold 42px serif';ctx.fillText('1507',256,184)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const p=new T.Mesh(new T.PlaneGeometry(1.75,.8),new T.MeshBasicMaterial({map:tex}))
    p.position.set(6.391*Math.sin(bearing),2.77,6.391*Math.cos(bearing));p.rotation.y=bearing;root.add(p)
  }
  for(let j=0;j<180;j++){
    const a=-1.77+rnd()*.48
    arc(a,6.12,10.12-rnd()*(2.1+Math.sin(37*a)),.21,.33,.26,pick([0x596635,0x677446,0x808453]),rnd())
  }
  // Pinus pinea
  box(9.8,2.67,1.35,.48,9.34,.43,wood,.083)
  for(let j=0;j<175;j++){
    const a=2.4*j,r=3.16*Math.sqrt(rnd())
    box(9.26+r*Math.cos(a),8.67-.102*r*r+rnd()*.81,1.35+r*Math.sin(a),1.1,.81,1.05,pick([0x344829,0x4a6236,0x526534]),.18,a)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
