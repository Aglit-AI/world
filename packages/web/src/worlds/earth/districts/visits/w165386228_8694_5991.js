// Piazza della Madonna. Trattoria at n9830463228, remainder of the long host inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.062,s=-Math.sqrt(1-c*c)
const site={id:'w165386228',name:'Trattoria Chiribiri',height:11.32,origin:[43.4678131,11.04293975,c,s],shift:[-41.465,329.445],anchors:[[-55.98,334.65],[-56.42,320.34],[-55.12,289.14],[-44.71,286.54],[-44.71,301.27],[-47.31,301.27],[-47.75,303.44],[-44.71,303.44],[-44.28,314.28],[-45.58,314.28],[-45.58,320.34],[-39.95,320.34],[-39.08,325.98],[-41.25,325.98],[-41.68,332.91]],
 source:'https://sangimignano.com/strutture/trattoria-chiribiri'}
const levels=[["PT",0,[[-3.45,-6.9,6.9,6.9,"Trattoria Chiribiri"],[3.45,-4.72,5.41,6.03,"Cucina"],[3.45,-6.9,5.41,2.18,"Dispensa"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Servizi"],[2.06,-14.1,7.94,2.73,"Lavanderia"],[10,-14.99,6.26,10.03,"Magazzino"],[16.26,-14.99,8.94,10.03,"Officina"],[25.2,-14.99,3.24,7.04,"Passaggio"],[28.44,-15.6,6.32,9.93,"Cantina"],[34.76,-15.6,5.13,9.65,"Deposito"]]],["1",3.65,[[-3.45,-6.9,6.9,6.9,"Soggiorno"],[3.45,-4.72,5.41,6.03,"Camera"],[3.45,-6.9,5.41,2.18,"Bagno"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Ripostiglio"],[2.06,-14.1,7.94,2.73,"Guardaroba"],[10,-14.99,6.26,10.03,"Cucina"],[16.26,-14.99,8.94,10.03,"Sala da pranzo"],[25.2,-14.99,3.24,7.04,"Corridoio"],[28.44,-15.6,6.32,9.93,"Camera doppia"],[34.76,-15.6,5.13,9.65,"Studio"]]],["2",7.3,[[-3.45,-6.9,6.9,6.9,"Salotto"],[3.45,-4.72,5.41,6.03,"Camera singola"],[3.45,-6.9,5.41,2.18,"Bagno"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Lavanderia"],[2.06,-14.1,7.94,2.73,"Guardaroba"],[10,-14.99,6.26,10.03,"Biblioteca"],[16.26,-14.99,8.94,10.03,"Soggiorno"],[25.2,-14.99,3.24,7.04,"Andito"],[28.44,-15.6,6.32,9.93,"Camera"],[34.76,-15.6,5.13,9.65,"Soffitta"]]]]
const flights=[[0,1,-1.66,-9.67,8.26],[1,2,-1.66,-9.67,8.26]]
const outline=site.anchors.map(([x,z])=>[c*(x+41.465)+s*(z-329.445),c*(z-329.445)-s*(x+41.465)])
const walls=[[3.45,-1.17,.21,2.34],[3.45,-5.54,.21,2.72],[4.25,-4.72,1.6,.18],[8.14,-4.72,1.46,.18],[-2.63,-6.9,3.04,.21],[4.98,-6.9,7.94,.21],[-3.3,-11.37,2.6,.23],[2.34,-11.37,4.69,.23],[8.61,-11.37,2.78,.23],[2.06,-12.68,.21,2.62]]
for(const x of [10,16.26,25.2,28.44,34.76])walls.push([x,-12.63,.19,5.25],[x,x===25.2||x===28.44?-8.02:-6.43,.19,x===25.2||x===28.44?.32:3.56])
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==13||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const jambs=[]; for(const side of [-1,1])jambs.push([side*1.08,0,.23,.62],[side*1.08,-.62,.18,1.14])
const furniture=[[-2.24,-1.71,1.26,1.35],[2.22,-1.71,1.26,1.35],[-2.24,-4.71,1.26,1.35],[2.22,-4.71,1.26,1.35],[7.99,-2.11,.78,3.3],[13.46,-12.67,3.78,1.15],[20.41,-12.9,4.12,1.8],[31.35,-12,2.11,2.8],[37.61,-7.31,2.41,1.12]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of jambs)block(...f,2.7)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===15)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-41.465,Z=b+329.445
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
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(x)<1.46)return true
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
    for(const f of jambs)hit(...f,2.7,2.7,"smooth")
    hit(0,-.1,2.4,.26,11.3,7.9,'smooth')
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
    const segments=i===13?[0,2.24,L-2.24,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===13&&b===2&&!k
        if(right-left<2.15||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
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
        if(gate){
          for(const side of [a,t])for(let j=0;j<29;j++)span(side-.115,side+.115,.046+j*.092,.088,.62,pick(lime))
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='chiribiri-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      if(z> -6.9||z< -11.38)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(!k&&j<4){
        box(x,.82,z,w+.074,.09,d+.074,0xfff1dd)
        for(const sign of [-1,1]){
          box(x,.88,z+sign*.39,.46,.037,.36,0xfbf1dd)
          box(x,.903,z+sign*.39,.29,.024,.25,0xd99b4b)
          box(x-.35,.99,z+sign*.35,.09,.2,.1,0x77504b)
          box(x,.46,z+sign*.85,.53,.07,.54,wood)
          box(x,.76,z+sign*1.06,.47,.59,.061,wood)
        }
      }else if(k&&j>=6&&j<=7){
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
  for(let j=-9;j<=9;j++)for(let i=0;i<10;i++)box(j*.299,-.05,(i+.5)*.184,.303,.087,.148,pick(tile),0,i%2?.68:-.68)
  box(0,3.08,.33,2.32,.77,.115,0x221c19)
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas')
    cv.width=512;cv.height=176
    const ctx=cv.getContext('2d')
    ctx.fillStyle='#261f1b';ctx.fillRect(0,0,512,176)
    ctx.strokeStyle=ctx.fillStyle='#fff5de';ctx.lineWidth=4;ctx.strokeRect(4,4,504,168)
    ctx.textAlign='center';ctx.font='bold 57px serif';ctx.fillText('TRATTORIA',256,66)
    ctx.font='bold 86px serif';ctx.fillText('Chiribiri',256,151)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const m=new T.Mesh(new T.PlaneGeometry(2.26,.75),new T.MeshBasicMaterial({map:tex}))
    m.position.set(0,3.08,.394);root.add(m)
  }
  for(const t of [-1,1]){
    box(t*1.41,2.36,.43,.29,.47,.29,0x473830)
    box(t*1.41,2.35,.47,.244,.32,.263,0xffcc6a)
    for(let j=0;j<5;j++)box(t*1.53,.052+j*.092,.55,.36+j*.044,.095,.37+j*.044,0x9e552e)
    for(let j=0;j<58;j++){
      const x=t*(1.53+rnd()*.46-.23),z=.55+rnd()*.46-.2
      box(x,.54+rnd()*.43,z,.14,.184,.129,pick([0x496837,0x50653e,0x707f45]),rnd())
      box(x,2.92-rnd()*1.21,z-.14,.101,.157,.096,pick([0x96312b,0x617145,0x617145]),rnd())
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
