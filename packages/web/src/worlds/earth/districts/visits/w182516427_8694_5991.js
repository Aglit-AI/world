// Via San Giovanni, Mirone. Portal, trays and mineral cabinets after the 2014 shop photograph.
// Historic display interpreted in original geometry. Service range and homes inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.54336,c=-Math.sqrt(1-s*s)
const site={id:'w182516427',name:'Mirone Alabastri',height:11.45,origin:[43.4678131,11.04293975,c,s],shift:[21.4,85.8],anchors:[[56.7,84.14],[51.5,98.44],[43.27,96.28],[45.43,90.64],[42.83,89.34],[42.4,90.64],[39.8,89.78],[38.93,95.41],[21.16,90.64],[17.26,88.48],[32,78.94],[42.83,81.11],[41.97,83.71],[45,84.14],[45.87,81.97]],
 source:'https://louisvillefossils.blogspot.com/2014/06/fossils-at-san-gimignano-italy.html'}
const levels=[["PT",0,[[-2.3,-4,5.04,4,"Mirone Alabastri"],[-5.83,-4,3.53,4,"Galleria dei minerali"],[-12.58,-4,6.75,4,"Ingresso privato"],[-12.58,-8.27,11.42,4.27,"Scala"],[-13.91,-12.84,9.22,4.57,"Laboratorio"],[-9.98,-15.86,2.49,3.02,"Ripostiglio"],[-16.2,-9.56,3.62,5.94,"Ufficio"],[-17.36,-13.1,3.45,3.54,"Bagno"],[-18.84,-16.48,2.4,3.38,"Andito"],[-22.04,-16.48,3.2,4.96,"Archivio"],[-25,-18.16,2.96,5.98,"Magazzino"],[-22.04,-22.74,6.24,6.26,"Deposito"],[-20.14,-24.47,3.15,1.73,"Servizi"],[-27.43,-19.19,2.43,3.55,"Cantina"]]],["1",3.65,[[-2.3,-4,5.04,4,"Salotto"],[-5.83,-4,3.53,4,"Biblioteca"],[-12.58,-4,6.75,4,"Soggiorno"],[-12.58,-8.27,11.42,4.27,"Pianerottolo"],[-13.91,-12.84,9.22,4.57,"Cucina"],[-9.98,-15.86,2.49,3.02,"Dispensa"],[-16.2,-9.56,3.62,5.94,"Camera"],[-17.36,-13.1,3.45,3.54,"Bagno"],[-18.84,-16.48,2.4,3.38,"Andito"],[-22.04,-16.48,3.2,4.96,"Studio privato"],[-25,-18.16,2.96,5.98,"Atelier"],[-22.04,-22.74,6.24,6.26,"Camera ospiti"],[-20.14,-24.47,3.15,1.73,"Bagno privato"],[-27.43,-19.19,2.43,3.55,"Guardaroba"]]],["2",7.3,[[-2.3,-4,5.04,4,"Studio"],[-5.83,-4,3.53,4,"Camera singola"],[-12.58,-4,6.75,4,"Salone"],[-12.58,-8.27,11.42,4.27,"Scala"],[-13.91,-12.84,9.22,4.57,"Camera doppia"],[-9.98,-15.86,2.49,3.02,"Bagno"],[-16.2,-9.56,3.62,5.94,"Guardaroba"],[-17.36,-13.1,3.45,3.54,"Lavanderia"],[-18.84,-16.48,2.4,3.38,"Passaggio"],[-22.04,-16.48,3.2,4.96,"Cucina"],[-25,-18.16,2.96,5.98,"Sala da pranzo"],[-22.04,-22.74,6.24,6.26,"Camera privata"],[-20.14,-24.47,3.15,1.73,"Servizi"],[-27.43,-19.19,2.43,3.55,"Dispensa"]]]]
const flights=[[0,1,-10.56,-6.36,7.3],[1,2,-10.56,-6.36,7.3]]
const outline=site.anchors.map(([x,z])=>[c*(x-21.4)+s*(z-85.8),c*(z-85.8)-s*(x-21.4)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-5.83,-4,0,-2)
partition(-4,-12.58,-5.83,-11.52,false)
partition(-4,-5.83,-1.16,-2.35,false)
partition(-8.27,-12.58,-4.69,-9,false)
partition(-12.58,-8.27,-3.55,-5.53)
partition(-13.91,-12.84,-9.56,-11)
partition(-12.84,-9.98,-7.49,-8.73,false)
partition(-18.84,-16.48,-11.52,-14)
partition(-22.04,-16.48,-11.52,-14)
partition(-16.48,-22.04,-15.8,-19,false)
partition(-25,-18.16,-15.64,-16.9)
const doors=[[0,0],[-8.53,0]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
// Match the stone jambs at both ground-floor portals on edge 9.
for(const [x,z] of doors)for(const side of [-1,1])shell.push([x+side*1.08,z,.165,.51])
const furniture=[[-1.85,-1.87,.49,1.95],[1.94,-2.32,.56,2.49],[-4.46,-.86,1.72,.79],
 [-6.97,-2.94,1.31,1.16],[-6.42,-10.25,2.02,1.52],[-14.89,-8.19,1.18,1.64],
 [-20.19,-12.35,1.87,.92],[-23.44,-14.02,1.12,1.12],[-17.55,-20.35,1.71,2.17],[-26.18,-17.7,.86,1.03]]
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const q of [-1,1])block(q*1.43,.46,.63,.54,.8)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===15)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+21.4,Z=b+85.8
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
    if(feet()>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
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
    for(const f of [...walls,...shell])hit(...f,11.4,14,'smooth')

    for(const q of [-1,1])hit(q*1.43,.46,.63,.54,.8,.8,"smooth")
    for(const [x,z] of doors)hit(x,z,2.4,.26,11.4,8,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1,1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y,.22,'roof')
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){
      add(x+w/2,z+d/2,w,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root){


  let seed=427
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
  const ivory=0xf7ecd8,oxblood=0x66232c
  function chair(x,z,q,color){
    box(x,.455,z,.386,.061,.41,color)
    for(const d of [-.17,.17]){
      box(x+q*.177,.46,z+d,.035,.92,.033,color)
      box(x-q*.177,.225,z+d,.035,.449,.033,color)
    }
    for(let i=0;i<3;i++)box(x+q*.177,.68+i*.097,z,.039,.068,.36,color)
  }
  const lime=[0xa28b71,0xc2ad8b,0x8f7961,0xac9c82,0x938373]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    for(let j=0;j<L;j+=.5)span(j,Math.min(j+.5,L),-2.99,6,.47,stone)
    const edges=i===9?[0,2.66,7.2,11.45,15.47,L]:Array.from({length:Math.ceil(L/4.2)+1},(_,j)=>L*j/Math.ceil(L/4.2))
    span(0,L,11.04,.85,.42,stone)
    span(0,L,11.25,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,11.37,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<3;k++){
        const gate=!k&&i===9&&(j===2||j===4),y=k*3.65
        const opening=gate?2.16:r-l>2.51?.91:0
        const low=gate?0:1.07,high=gate?2.74:2.58
        function masonry(a,b){
          if(b-a<.01)return
          span(a,b,y+1.825,3.65,.37,0x786952)
          for(let row=0;row<12;row++){
            for(let p=a;p<b;){
              const end=Math.min(b,p+.39+rnd()*.53)
              span(p,end-.013,y+(row+.5)*3.65/12,.29,.09,pick(lime),.211+rnd()*.029)
              p=end
            }
          }
        }
        if(!opening){masonry(l,r);continue}
        const left=t-opening/2,right=t+opening/2
        masonry(l,left);masonry(right,r)
        span(left,right,y+(high+3.65)/2,3.65-high,.38,stone)
        const [a,b]=at(t,.28)
        for(let h=0;h<17;h++){
          const angle=(h+.5)*Math.PI/17
          const [p,q]=at(t+(opening/2+.105)*Math.cos(angle),.28)
          box(p,y+high+opening*.32*Math.sin(angle),q,.2,.105+opening*.06,.21,pick(lime),angle,yaw)
        }
        for(const edge of [left,right])span(edge-.08,edge+.08,y+(high+low)/2,high-low,.51,stone)
        if(gate)continue
        span(left,right,y+low/2,low,.4,stone)
        span(left-.1,right+.1,y+low,.12,.65,cream)
        for(let v=-2;v<=2;v++)span(t+v*.175-.016,t+v*.175+.016,y+1.83,1.5,.06,0x44382d,.2)
        const win=new T.Mesh(new T.BoxGeometry(opening,high-low,.026),glass)
        win.position.set(a,y+(high+low)/2,b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.29;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.47,z,w,10.94,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.61),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(z> -4||z< -8.27)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j<2){
        const q=j?-1:1
        box(x-q*.2,1.38,z,.064,2.76,d,0xffe5ac)
        for(let row=0;row<5;row++){
          box(x,.34+row*.495,z,w,.038,d,0xbfae89)
          for(let i=0;i<8;i++){
            const a=x+q*.045,b=z-d*.43+i*d*.122,h=.42+row*.495
            const col=pick([0xf9efd6,0xe4b586,0x7b8288,0x6a5140,0xbb9554])
            box(a,h,b,.15,.123,.171,col,rnd()*.6,rnd())
            for(let t=0;t<3;t++)box(a+rnd()*.056,h+.079,b+t*.042-.05,.054,.09+rnd()*.146,.056,col,rnd()-.5,rnd())
          }
        }
        const pane=new T.Mesh(new T.BoxGeometry(.016,2.46,d),glass)
        pane.userData.glass=true;pane.position.set(x+q*.26,1.57,z);root.add(pane)
        continue
      }
      box(x,y+.421,z,w,.842,d,wood)
      box(x,y+.875,z,w+.049,.076,d+.04,cream)
      if(k&&[4,5,8].includes(j)){
        box(x,y+1,z,w,.23,d,0xa46555)
        box(x,y+1.15,z-d*.3,w*.74,.14,.36,ivory)
      }else for(let l=0;l<5;l++)box(x+(l-2)*w*.145,y+1.025,z,.092,.2,.126,pick(lime))
    }
  }
  for(const q of [-1,1]){
    box(q*1.11,1.28,.16,.136,2.56,.21,wood)
    for(let row=0;row<2;row++){
      box(q*1.43,.17+row*.42,.46,.63,.18,.54,wood)
      for(let t=0;t<10;t++)box(q*1.43+.46*(rnd()-.5),.31+row*.42,.46+.31*(rnd()-.5),.081,.14,.067,pick([ivory,0xb18465,0x35556d]),rnd(),rnd())
    }
  }
  for(let j=0;j<26;j++)box(1.23+j*.019,1.16,.441,.017,.39,.051,pick([ivory,wood,0x395366,0x724943]))
  box(1.46,.96,.44,.66,.048,.28,wood)
  box(0,2.59,.15,2.21,.28,.226,0x8c5131)
  for(let n=0;n<39;n++){
    const x=(n-19)*.055,h=.801*Math.sqrt(1-(x/1.1)**2)
    box(x,2.73+h/2,.275,.056,h,.09,0x47352f)
  }
  for(const q of [-1,1])box(.36*q,3.06,.338,.035,.674,.036,cream)
  if(typeof document!=='undefined'){
    for(const [x,y,z,label,w] of [[0,2.954,.373,'MIRONE    ·    ALABASTRI',1.96],[-4.38,1.98,-.296,'Quarzo   ·   Galena   ·   Ammoniti',2.54]]){
      const cv=document.createElement('canvas');cv.width=860;cv.height=148
      const g=cv.getContext('2d');g.fillStyle='#47352f';g.fillRect(0,0,860,148)
      g.font='bold 54px serif';g.fillStyle='#f9dcb4';g.textAlign='center';g.fillText(label,430,96,818)
      const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(w,.315),new T.MeshBasicMaterial({map:tex}))
      sign.position.set(x,y,z);if(x)sign.rotation.y=Math.PI
      root.add(sign)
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
  for(const [x,z] of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
