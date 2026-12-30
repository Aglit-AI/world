// Pasticceria Armando e Marcella, Via San Giovanni. Kitchen, upper storeys and rear rooms inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=0.141,s=-Math.sqrt(1-c*c)
const site={id:'w182519436',name:'Pasticceria Armando e Marcella',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-24.775,251.865],anchors:[[-23.91,245.8],[-25.64,257.93],[-38.65,257.5],[-38.65,251.43],[-46.01,251.43],[-45.58,257.93],[-55.55,257.93],[-55.12,244.5],[-43.85,244.5],[-44.28,243.2],[-37.78,243.63],[-37.35,240.16],[-29.55,240.16],[-29.98,245.37]],
 source:'https://maps24.it/pasticceria/tuscany/334552'}
const levels=[["PT",0,[[-6.03,-4.55,11.86,4.55,"Pasticceria"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Cucina"],[-0.47,-12.72,6.73,3.84,"Laboratorio"],[5.83,-8.88,4.08,2.39,"Cassa"],[6.26,-13.72,3.49,4.84,"Dispensa"],[-1.49,-20.24,5.83,6.55,"Passaggio"],[-8.83,-25.36,12.61,5.12,"Magazzino"],[-8.83,-29.52,6.35,4.16,"Servizi"],[-2.48,-29.52,5.61,4.16,"Ufficio"],[-1.49,-13.69,5.88,0.97,"Andito"]]],["1",3.65,[[-6.03,-4.55,11.86,4.55,"Sala"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Studio"],[-0.47,-12.72,6.73,3.84,"Cucina"],[5.83,-8.88,4.08,2.39,"Disimpegno"],[6.26,-13.72,3.49,4.84,"Bagno"],[-1.49,-20.24,5.83,6.55,"Corridoio"],[-8.83,-25.36,12.61,5.12,"Soggiorno"],[-8.83,-29.52,6.35,4.16,"Camera"],[-2.48,-29.52,5.61,4.16,"Lavanderia"],[-1.49,-13.69,5.88,0.97,"Andito"]]],["2",7.3,[[-6.03,-4.55,11.86,4.55,"Archivio"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Guardaroba"],[-0.47,-12.72,6.73,3.84,"Studio"],[5.83,-8.88,4.08,2.39,"Disimpegno"],[6.26,-13.72,3.49,4.84,"Servizi"],[-1.49,-20.24,5.83,6.55,"Corridoio"],[-8.83,-25.36,12.61,5.12,"Soffitta"],[-8.83,-29.52,6.35,4.16,"Camera di servizio"],[-2.48,-29.52,5.61,4.16,"Ripostiglio"],[-1.49,-13.69,5.88,0.97,"Andito"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67]]
const outline=site.anchors.map(([x,z])=>[c*(x+24.775)+s*(z-251.865),c*(z-251.865)-s*(x+24.775)])
const walls=[[-0.47,-10.65,0.17,3.54],[-5.51,-8.88,2.08,0.19],[-0.61,-8.88,3.5,0.19],[4.93,-8.88,2.4,0.19],[6.26,-11.95,0.19,2.38],[-2.48,-27.43,0.18,4.16],[-2.48,-25.36,4,0.18],[2.21,-25.36,1.84,0.17],[-7.83,-25.36,2,0.18]]
const gateCenter=outline[0][0]-6.11
const shell=[-1,1].map(side=>[gateCenter+side*1.08,-.62,.18,1.14])
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==0||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const furniture=[[-2.79,-2.19,1.18,3.37],[3.23,-2.19,1.1,3.31],[-1.66,-10.89,1.62,1.98],[4.45,-10.91,1.31,1.92],[1.03,-15.54,0.82,2.91],[-6.85,-22.52,2.13,1.87],[1.48,-27.7,1.89,1.92]]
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
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-24.775,Z=b+251.865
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
    const segments=i===0?[0,4.11,8.11,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===0&&b===2&&!k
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
        if(gate){
          for(let j=0;j<29;j++){
            const a=Math.PI*(j+.5)/29
            box(1.32*Math.cos(a),2.64+.55*Math.sin(a),.34,.175,.142,.22,pick(lime),a)
          }
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='Marcella-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(!k&&j<2){
        box(x,.8,z,w,.09,d,0xb9b6ad)
        const pane=new T.Mesh(new T.BoxGeometry(w,.68,d),glass)
        pane.name='Banco '+j;pane.userData.glass=true;pane.position.set(x,1.19,z);root.add(pane)
        for(const t of [-1,1])box(x,1.15,z+(d/2-.04)*t,w,.7,.04,0x846749)
        box(x,1.51,z,w+.07,.072,d+.04,0x988772)
        for(let r=0;r<2;r++)for(let n=0;n<6;n++){
          const Z=z+(n-2.5)*.536,h=.9+.281*r
          box(x,h,Z,.94,.038,.514,0xede2c4)
          for(let i=0;i<5;i++)for(let a=0;a<2;a++){
            const X=x+(i-2)*.168,U=Z+(a-.5)*.19
            box(X,h+.067,U,.146,.082,.14,0xcd8d3b)
            box(X,h+.116,U,.105,.037,.099,[0xf1d9b9,0x85342f,0xf4e3be,0xba9131,0x61372c,0xeedcc1][n])
          }
        }
      }else if(k&&j>=2&&j<=5){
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
  for(const t of [-1,1]){
    const x=t*3.64
    box(x,.395,.73,.09,.78,.087,0x373537)
    box(x,.805,.73,1,.083,.75,0x423735)
    for(const u of [-1,1]){
      box(x+.74*u,.432,.73,.44,.064,.48,0x363236)
      box(x+.94*u,.68,.73,.055,.57,.45,0x363236)
    }
    for(let i=0;i<7;i++){
      box(x+(i-3)*.21,1.9,-.34,.133,.32,.133,0x352e21)
      box(x+(i-3)*.21,2.1,-.34,.074,.13,.08,0x3f3733)
    }
    box(x,1.71,-.33,1.82,.094,.32,wood)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#31261c';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('ARMANDO E MARCELLA',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.63,.51),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.94,.483);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
