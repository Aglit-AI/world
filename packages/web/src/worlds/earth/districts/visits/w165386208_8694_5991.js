// Via San Giovanni. Vellini 01–03, Musei Senesi. Interior arrangement inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=-Math.sqrt(1-.202**2),c=.202
const site={id:'w165386208',name:'Palazzo Pratellesi',height:11.58,origin:[43.4678131,11.04293975,c,s],shift:[-9.395,123.8],anchors:[[-31.71,146.55],[-30.41,140.48],[-29.55,140.48],[-27.38,133.12],[-34.31,131.38],[-33.01,127.91],[-20.88,132.25],[-19.58,126.61],[-15.24,127.48],[-14.38,122.28],[-16.98,121.41],[-15.24,115.35],[-16.98,114.91],[-14.81,108.41],[-6.58,110.15],[-12.21,137.45],[-17.41,159.12],[-25.64,158.69],[-24.34,151.32],[-29.11,150.02],[-28.68,147.42]],
 source:'https://eco.museisenesi.org/archivio/1345/palazzo-pratellesi/'}
const levels=[["PT",0,[[-5,-5,6,5,"Atrio"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Vetrine"],[-10.5,-9.3,5.5,9.3,"Banco prestiti"],[-20,-9.3,9.5,9.2,"Emeroteca"],[-29.6,-8.7,9.6,8.3,"Refettorio di Santa Caterina"],[-36,-8.7,6.4,8,"Guardaroba"],[-29.6,-13.9,9.6,5.2,"Archivio"],[-20,-15.7,7.3,6.4,"Laboratorio"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Deposito"]]],["1",3.65,[[-5,-5,6,5,"Cataloghi"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Fondo locale"],[-10.5,-9.3,5.5,9.3,"Consultazione"],[-20,-9.3,9.5,9.2,"Sala di lettura"],[-29.6,-8.7,9.6,8.3,"Centro studi"],[-36,-8.7,6.4,8,"Direzione"],[-29.6,-13.9,9.6,5.2,"Fondo antico"],[-20,-15.7,7.3,6.4,"Sala manoscritti"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Ripostiglio"]]],["2",7.3,[[-5,-5,6,5,"Disimpegno"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Collezioni"],[-10.5,-9.3,5.5,9.3,"Studio"],[-20,-9.3,9.5,9.2,"Biblioteca storica"],[-29.6,-8.7,9.6,8.3,"Sala seminari"],[-36,-8.7,6.4,8,"Ufficio"],[-29.6,-13.9,9.6,5.2,"Archivio comunale"],[-20,-15.7,7.3,6.4,"Catalogazione"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Deposito"]]]]
const flights=[[0,1,1.8,-4.4,8.5],[1,2,1.8,-4.4,8.5]]
const outline=site.anchors.map(([x,z])=>[c*(x+9.395)+s*(z-123.8),c*(z-123.8)-s*(x+9.395)])
const walls=[]
for(const [x,d] of [[-10.5,9.3],[-20,13.9],[-29.6,8.7]])walls.push([x,-.8,.19,1.6],[x,-(d+4)/2,.19,d-4])
for(const [x,l] of [[-25,8.7],[-16,9.3]])for(const sign of [-1,1])walls.push([x+sign*2.95,-l,3.45,.18])
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==14||Math.abs(a+4.5)>1.38)shell.push([a,b,.57,.51])
  }
})

const furniture=[[-2,-1.25,2,.74],[-8,-6.4,3,.82],[-16,-5.9,5,1.3],[-24,-6.3,4.9,1.4],[-33,-6.5,3,.96],[-24,-12,4,.95],[-16,-14,4,.92],[8,-1.25,4,.68]]
function layout({room,entry,block}){
  entry(-4.5,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===21)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-9.395,Z=b+123.8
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
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(x+4.5)<1.46)return true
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
    hit(-4.5,-.1,2.4,.26,11.3,7.9,'smooth')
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
  const lime=[0xd2b187,0xc7a478,0xceac82,0xb99570]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,10.96,.24,.89,wood)
    for(let j=0;j<L;j+=.37)span(j,j+.33,11.16,.12,1,pick(tile))
    const segments=i===14?[0,4.64,9.29,11.69,16.19,20.69,25.19,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===14&&Math.abs(mid-18.44)<1.16&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
        const gothic=i===14&&b>=4&&b<=6,w=gate?2.16:gothic&&k===1?2.36:gothic?1.54:1.03,a=mid-w/2,t=mid+w/2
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
        if(gothic){
          const X=13.94-mid
          if(gate){span(left,a,y+.09,.16,.67,stone);span(t,right,y+.09,.16,.67,stone)}
          else span(left,right,y+.09,.16,.67,stone)
          arch(X,y+2.39,.23,w/2,.14)
          if(k===1){
            for(const side of [-1,1]){
              arch(X+side*.59,y+2.35,.36,.51,.09)
              for(const t of [-1,1])box(X+side*.59+t*.17,y+2.76,.41,.065,.49,.1,wood,t*-.61)
            }
            for(let j=0;j<12;j++)box(X+.155*Math.cos(j*.524),y+3.24+.155*Math.sin(j*.524),.44,.16,.054,.1,wood,j*.524)
            box(X,y+1.75,.29,.14,1.65,.18,cream)
            box(X,y+2.49,.29,.27,.15,.26,stone)
          }
          if(!k&&!gate){
            for(const t of [-1,1]){
              box(X+t*w/4,1.34,.2,w/2-.02,2.68,.1,wood)
              for(let r=0;r<3;r++)box(X+t*w/4,.45+.79*r,.27,w/2-.14,.62,.08,0x784124)
            }
            continue
          }
        }
        if(gate)continue
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='pratellesi-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.2;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(x<0)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      {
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
  for(let k=0;k<3;k++)for(const [x,z,w] of [[-8,-8.72,3.3],[-19.5,-8.77,1],[-16,-8.88,3],[-24,-13.43,5],[6,-6.94,6]]){
    box(x,1.43+k*3.65,z,w,2.86,.31,wood)
    for(let j=0;j<6;j++){
      box(x,.21+j*.43+k*3.65,z+.19,w,.056,.28,stone)
      for(let i=0;i<Math.floor(w*6);i++){
        const h=.23+rnd()*.15
        box(x-w/2+.09+i/6,.24+j*.43+h/2+k*3.65,z+.21,.15,h,.22,pick([0x773126,0x384745,0xb38953,0x814d39]))
      }
    }
  }
  // Refectory study, Catherine before the central pair under drawn curtains.
  box(-24.6,1.78,-8.54,5.6,2.94,.085,0xb39064)
  for(const t of [-1,1]){
    box(-24.6+2.11*t,2.64,-8.46,1.42,.98,.08,0x8a3729,t*.49)
    box(-24.6+2.39*t,1.68,-8.45,.37,2.4,.08,0x913321)
  }
  for(let i=0;i<5;i++){
    const x=-26.25+i*.83,y=i===1?1.57:i===2?2.31:2.06
    box(x,y,-8.4,.47,.48,.05,0xe2bb5f,.64)
    box(x,y,-8.34,.32,.39,.05,0xbc895f)
    box(x,y/2+.14,-8.39,.59,y-.54,.06,[0x713224,0xb7823c,0x405670,0x51352b,0x913e32][i],i===1?-.28:0)
  }
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)box(-6.02+j*.38,-.06,i*.28,.375,.11,.275,pick([0x998878,0x8d7e69,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
