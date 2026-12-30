// Via Berignano. Residential infill and cellar inferred from adjacent house references.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=0,s=-1
const site={id:'w182520517',name:'Casa di Via Berignano',height:7.69,origin:[43.4678131,11.04293975,c,s],shift:[-59.88,215.24],anchors:[[-80.25,218.93],[-83.72,218.93],[-83.72,215.46],[-82.42,215.46],[-82.85,210.26],[-81.99,210.26],[-83.29,204.63],[-75.92,204.63],[-75.49,211.13],[-74.62,211.13],[-75.05,213.73],[-71.15,213.73],[-71.15,211.13],[-59.88,210.69],[-59.88,219.79],[-68.12,219.36],[-68.12,221.53],[-70.72,221.1],[-70.72,218.93]],
 source:'https://www.openstreetmap.org/way/182520517'}
const levels=[["PT",0,[[-4.08,-4.29,8.18,4.29,"Ingresso"],[-4.08,-8.22,8.18,3.93,"Scala"],[-5.8,-10.75,9.83,2.53,"Passaggio"],[-3.65,-15.53,5.12,4.78,"Cantina"],[-3.65,-22.47,4.9,6.94,"Dispensa"],[1.25,-22.47,4.05,6.37,"Lavanderia"],[5.3,-22.47,5.18,6.37,"Laboratorio"]]],["1",3.65,[[-4.08,-4.29,8.18,4.29,"Soggiorno"],[-4.08,-8.22,8.18,3.93,"Scala"],[-5.8,-10.75,9.83,2.53,"Disimpegno"],[-3.65,-15.53,5.12,4.78,"Cucina"],[-3.65,-22.47,4.9,6.94,"Camera"],[1.25,-22.47,4.05,6.37,"Bagno"],[5.3,-22.47,5.18,6.37,"Studio privato"]]]]
const flights=[[0,1,-2.73,-6.28,5.44]]
const outline=site.anchors.map(([x,z])=>[c*(x+59.88)+s*(z-215.24),c*(z-215.24)-s*(x+59.88)])
const walls=[[-3.24,-10.75,2.87,.19],[1.81,-10.75,4.44,.19],[-2.82,-15.53,1.67,.17],[.56,-15.53,1.81,.17],[1.25,-17.25,.18,2.89],[1.25,-21.51,.18,1.92],[5.3,-17.49,.19,2.81],[5.3,-21.57,.19,1.8]]
const furniture=[[-2.72,-1.68,1.24,2.06],[2.64,-1.52,1.24,1.84],[-2.97,-13.04,1.04,2.72],[-1.56,-21,1.98,2.13],[3.61,-21.67,2.08,.96],[9.46,-19.45,1.12,3.42]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==13||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})


function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===19)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-59.88,Z=b+215.24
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
    for(const f of [...walls,...shell])hit(...f,7.61,12,'smooth')
    hit(0,-.1,2.4,.26,7.61,4.21,'smooth')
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
    span(-.13,L+.13,7.31,.24,.89,wood)
    for(let j=0;j<L;j+=.37){
      // Keep span's 5 mm symmetric padding inside both ends of the run.
      const start=Math.max(j,.0025),end=Math.min(j+.33,L-.0025),tint=pick(tile)
      if(end>start)span(start,end,7.51,.12,1,tint)
    }
    const segments=i===13?[0,2.86,6.24,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<2;k++){
        const y=k*3.65,gate=i===13&&b===2&&!k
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
        m.rotation.y=yaw;m.name='Berignano-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=7.55;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.65,z,w,7.3,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?[0xaa7a59,0xb6865c,0xa77951]:tile))
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.363,z,w,.72,d,wood)
      if(k&&j===3){
        box(x,y+.768,z,w,.22,d,0xfff3da)
        box(x,y+.924,z-.61,1.57,.12,.53,cream)
        box(x,y+.577,z-1,2,1.16,.124,0x7f6638)
        for(let n=0;n<18;n++)box(x+(n-8.5)*.11,y+.901,z+.44,.105,.069,1.15,n%3?0xe3c6b8:0xa88062)
      }else if(k&&j===4){
        box(x,y+.781,z,1.79,.28,.81,0xf8efdb)
        box(x,y+1.63,z-.43,1.31,.98,.057,0xa2c7c5)
      }else{
        box(x,y+.761,z,w+.05,.098,d+.04,0xc7a174)
        for(let n=0;n<7;n++){
          const Z=z+(n-3)*d*.126
          box(x,y+1,Z,.138,.35,.138,n%2?0x294538:0x452e29)
          box(x,y+1.04,Z,.142,.138,.143,cream)
          box(x,y+1.237,Z,.07,.17,.071,0x2a422c)
        }
      }
    }
    for(const t of [-1,1]){
      for(let n=0;n<6;n++){
        const Z=-12.07-.416*n
        box(-3.43,y+1.49,Z,.113,.13,.366,0xb48a46)
        box(-3.49,y+1.73,Z,.082,.35,.15,0x69422a)
      }
      box(t*1.42,y+1.87,-.28,.204,.43,.142,0xffe9a8)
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
  for(const x of [-2.43,2.43]){
    box(x,.233,.56,1.29,.462,.51,0xa66040)
    for(let i=0;i<23;i++){
      const X=x+.051*(i-11)
      box(X,.576,.56,.09,.35,.147,0x5b763f,rnd()-.5)
      box(X,.788+.14*rnd(),.56,.096,.114,.096,i%3?0xb6333a:0xfdb7bd)
    }
    for(let i=0;i<15;i++)box(x*1.64,i*.222+.11,.261,.66,.207,.13,pick(lime))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
