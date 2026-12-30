// San Giovanni 125. OSM n4836848696 and n10827502918. Inferred rooms behind shared street frontage.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-.067,s=Math.sqrt(1-c*c)
const site={id:'w1265135946',name:'Museo della Tortura',height:11.48,origin:[43.4678131,11.04293975,c,s],shift:[-24.775,336.81],anchors:[[-24.34,330.31],[-18.28,330.74],[-18.28,331.61],[-14.81,332.48],[-20.44,343.75],[-25.21,343.31]],
 source:'https://www.torturemuseum.it/musei-permanenti/san-gimignano/'}
const levels=[["PT",0,[[-6.48,-2.75,9.68,2.75,"Biglietteria"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Laboratorio"],[-0.68,-6.15,3.88,0.55,"Armadio"],[3.2,-4.75,3.31,4.75,"Enoteca Corsi"]]],["1",3.65,[[-6.48,-2.75,9.68,2.75,"Galleria delle maschere"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Archivio"],[-0.68,-6.15,3.88,0.55,"Vetrina"],[3.2,-4.75,3.31,4.75,"Sala delle stampe"]]],["2",7.3,[[-6.48,-2.75,9.68,2.75,"Sala della memoria"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Ufficio"],[-0.68,-6.15,3.88,0.55,"Deposito"],[3.2,-4.75,3.31,4.75,"Conservazione"]]]]
const flights=[[0,1,-3.72,-4.06,5.26],[1,2,-3.72,-4.06,5.26]]
const outline=site.anchors.map(([x,z])=>[c*(x+24.775)+s*(z-336.81),c*(z-336.81)-s*(x+24.775)])
const walls=[[3.2,-4.1,.18,3.66],[-1.5,-5.6,5.79,.18],[-5.56,-6.7,.14,2.2]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==5||Math.min(Math.abs(a+3.45),Math.abs(a-1.83))>1.39)shell.push([a,b,.57,.51])
  }
})

const furniture=[[-5.66,-1.27,.88,1.54],[-.58,-.77,1.53,.68],[-2.54,-7.04,2.07,.79],[5.91,-3.32,.64,1.85]]
// Match the stone jambs and recessed wood returns drawn at the two street gates.
const gateContacts=[-3.45,1.83].flatMap(mid=>[-1,1].flatMap(side=>{
  const x=mid+side*1.08
  return [[x,0,.232,.57,2.6],[x,-.62,.18,1.14,2.7]]
}))
function layout({room,entry,block}){
  entry(-3.45,0,2.16)
  entry(1.83,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell,...gateContacts])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===6)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-24.775,Z=b+336.81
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
    if(feet()>2&&z>-.17&&z<.3&&Math.min(Math.abs(x+3.45),Math.abs(x-1.83))<1.46)return true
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
    for(const [x,z,w,d,h] of gateContacts)hit(x,z,w,d,h,h,'smooth')
    for(const x of [-3.45,1.83])hit(x,-.1,2.4,.26,11.3,7.9,'smooth')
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
    const segments=i===5?[0,3.06,6.3,8.56,11.36,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===5&&(b===2||b===4)&&!k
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
          const [u,v]=at(mid,.31)
          arch(u,2.59,v,1.04,.19,yaw)
          for(const side of [a,t])for(let j=0;j<10;j++)span(side-.116,side+.116,.132+j*.26,.251,.57,pick(lime))
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='museo125-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      if(z< -5.6||z> -2.75)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })

    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.42,z,w,.84,d,wood)
      box(x,y+.88,z,w+.052,.09,d+.035,j===1?0x7c1526:stone)
      if(j===1){
        // Iron mask, rounded brow, two open eyes and suspended bells.
        const iron=0x5c5046
        for(let n=0;n<16;n++){
          const t=n*Math.PI/8
          box(x+.24*Math.cos(t),y+1.46+.25*Math.sin(t),z,.1,.13,.25,iron,t)
        }
        for(const side of [-1,1]){
          box(x+side*.113,y+1.37,z+.11,.21,.063,.07,iron)
          box(x+side*.295,y+1.16,z,.13,.129,.13,0x9e865a)
          for(let m=0;m<22;m++){
            const t=m*Math.PI/11
            box(x+side*(.393+.176*Math.cos(t)),y+1.43+.219*Math.sin(t),z,.019,.077,.022,iron,t)
          }
        }
        box(x,y+1.44,z+.132,.074,.201,.092,iron)
        box(x,y+1.11,z,.067,.42,.062,iron)
        box(x,y+.964,z+.24,.32,.09,.12,cream)
      }
      if(j===3&&!k){
        for(let r=0;r<4;r++){
          box(x,y+.95+r*.44,z,.66,.07,1.83,wood)
          for(let i=0;i<8;i++){
            const Z=z+(i-3.5)*.207
            box(x,y+1.13+r*.44,Z,.115,.286,.115,pick([0x352c21,0x3c4233,0x352d2d]))
            box(x,y+1.31+r*.44,Z,.06,.094,.06,0x433426)
            box(x-.058,y+1.11+r*.44,Z,.008,.128,.115,cream)
          }
        }
      }
    }
    for(let i=0;i<9;i++){
      const z=-.71-i*.56
      for(let j=0;j<13;j++)box(-6.25,y+.16+j*.24,z,.143,.231,.549,pick([0x947e66,0x978975,0xb0a085]))
    }
    for(let n=0;n<3;n++){
      const z=-.81-n*.62
      box(-6.105,y+1.87,z,.118,.75,.51,wood)
      box(-6.041,y+1.87,z,.019,.66,.42,cream)
      for(let j=0;j<12;j++)box(-6.023,y+1.64+j*.042,z,.021,.017,.1+rnd()*.22,0x665043,rnd()*.4)
    }
    if(k===1){
      box(-5.68,y+1.05,-1.23,.6,.13,.67,wood)
      for(const t of [-1,1]){
        box(-5.91,y+1.63,-1.23+t*.274,.084,1.48,.088,wood)
        box(-5.62,y+1.34,-1.23+t*.274,.68,.074,.078,wood)
      }
      box(-5.89,y+1.85,-1.23,.095,.91,.45,0x525533)
    }
  }
  for(const x of [-3.45,1.83])for(let j=0;j<7;j++)for(let i=0;i<4;i++)box(x+(j-3)*.32,-.063,.124+i*.25,.316,.119,.246,pick([0x877e75,0xa3998a,0x978b7a]))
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
