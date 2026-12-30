// Santa Caterina, adjoining Palazzo Pratellesi. Inferred convent rooms and historic domestic fittings.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.029,s=-Math.sqrt(1-c*c)
const site={id:'w182517563',name:'Ex convento di Santa Caterina',height:11.4,origin:[43.4678131,11.04293975,c,s],shift:[-18.275,162.585],anchors:[[-25.64,158.69],[-17.41,159.12],[-19.14,166.05],[-48.62,165.19],[-48.62,157.39],[-59.02,157.82],[-60.32,143.52],[-52.08,144.38],[-51.65,143.52],[-41.68,145.25],[-38.21,146.55],[-34.31,131.38],[-27.38,133.12],[-29.55,140.48],[-30.41,140.48],[-31.71,146.55],[-34.31,146.12],[-34.75,158.69],[-30.85,158.69],[-29.11,150.02],[-24.34,151.32]],
 source:'https://eco.museisenesi.org/archivio/1345/palazzo-pratellesi/'}
const levels=[["PT",0,[[-3.46,-7.45,6.91,7.45,"Portineria"],[-3.46,-12.6,6.91,5.15,"Parlatorio"],[3.45,-11.39,7.7,3.95,"Oratorio"],[-3.46,-16.57,6.91,3.97,"Passaggio"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Cucina"],[4.31,-30.25,11.99,6.65,"Sala comune"],[4.31,-40.87,5.75,10.62,"Lavanderia"],[10.06,-40.87,6.72,10.62,"Dispensa"],[15.48,-19.99,6.18,6.04,"Andito"],[21.66,-18.4,7.55,5.65,"Spezieria"]]],["1",3.65,[[-3.46,-7.45,6.91,7.45,"Accoglienza"],[-3.46,-12.6,6.91,5.15,"Scrittorio"],[3.45,-11.39,7.7,3.95,"Cappella"],[-3.46,-16.57,6.91,3.97,"Corridoio"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Guardaroba"],[4.31,-30.25,11.99,6.65,"Sala del capitolo"],[4.31,-40.87,5.75,10.62,"Cella della priora"],[10.06,-40.87,6.72,10.62,"Dormitorio"],[15.48,-19.99,6.18,6.04,"Disimpegno"],[21.66,-18.4,7.55,5.65,"Infermeria"]]],["2",7.3,[[-3.46,-7.45,6.91,7.45,"Archivio"],[-3.46,-12.6,6.91,5.15,"Biblioteca"],[3.45,-11.39,7.7,3.95,"Sala di studio"],[-3.46,-16.57,6.91,3.97,"Disimpegno"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Stireria"],[4.31,-30.25,11.99,6.65,"Laboratorio tessile"],[4.31,-40.87,5.75,10.62,"Biancheria"],[10.06,-40.87,6.72,10.62,"Camera di servizio"],[15.48,-19.99,6.18,6.04,"Passaggio"],[21.66,-18.4,7.55,5.65,"Granaio"]]]]
const flights=[[0,1,-1.32,-20.9,8.5],[1,2,-1.32,-20.9,8.5]]
const outline=site.anchors.map(([x,z])=>[c*(x+18.275)+s*(z-162.585),c*(z-162.585)-s*(x+18.275)])
const walls=[]
for(const z of [-7.45,-12.6,-16.57])for(const sign of [-1,1])walls.push([sign*2.42,z,2.06,.21])
for(const z of [-23.6,-30.25])for(const [x,w] of [[-2.7,1.52],[3.58,6.54],[11.55,5.21]])if(z>-30||x>0)walls.push([x,z,w,.21])
walls.push([3.45,-7.93,.19,1.03],[3.45,-11.62,.19,1.92],[4.31,-24.82,.21,2.44],[4.31,-29.4,.21,1.7],[10,-37,.21,7.85],[21.66,-14.39,.21,1.76],[21.66,-18.1,.21,1.18])
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==1||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const returns=[] // Fixed timber gate returns, sampled along their depth.
{
  const [[x,z],[u,v]]=outline.slice(1,3),L=Math.hypot(u-x,v-z)
  for(const side of [-1,1])for(let j=0;j<12;j++){
    const along=side*1.08,depth=.05+(j+.5)*1.14/12
    returns.push([((x+u)/2)+((u-x)*along-(v-z)*depth)/L,
      ((z+v)/2)+((v-z)*along+(u-x)*depth)/L,.16,.16])
  }
}
const furniture=[[-2.26,-4,.87,3.1],[9.87,-9.49,.9,2.18],[1.97,-28,1.58,2.55],[6.14,-38,2,3.44],[14.44,-37.7,2.02,3.12],[11.86,-27.2,5.35,1.46],[27.6,-14.9,1.27,2.45]]
function layout({room,entry,block}){
  entry(0,0,2.16)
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
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-18.275,Z=b+162.585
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
    return blocked(u,v)||(feet()<=2.7&&returns.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2))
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
    for(const f of returns)hit(...f,2.7,2.7,'smooth')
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
  const lime=[0xe1d4bc,0xe4d7be,0xded1ba,0xd9cdb7]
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
    const segments=i===1?[0,2.23,L-2.23,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===1&&b===2&&!k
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
          arch(0,2.62,.17,1.09,.19,yaw)
          for(let j=0;j<11;j++){
            const theta=(j+.5)*Math.PI/11
            box(.52*Math.cos(theta),2.71+.49*Math.sin(theta),.29+.11*Math.cos(theta),.92,.028,.033,wood,theta,yaw)
          }
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='caterina-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      if(z> -16.6||z< -23.6)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if((k===1&&j===3)||(k>0&&j===4)){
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
  // A small oratory with an ochre wheel, the traditional emblem of Catherine of Alexandria.
  for(const y of [0,3.65]){
    for(let t=0;t<32;t++){
      const a=t*Math.PI/16
      box(9.62,y+2+.67*Math.sin(a),-9.4+.67*Math.cos(a),.09,.095,.151,0xc2903b,0,0,-a)
      if(t%4===0)box(9.62,y+2,-9.4,.1,.047,1.32,0xc2903b,0,0,-a)
    }
    for(const z of [-10.17,-8.77]){
      box(9.57,y+1.22,z,.108,.44,.108,0xe2d2a0)
      box(9.57,y+1.49,z,.061,.098,.048,0xed9f30)
    }
  }
  for(let k=0;k<3;k++){
    for(let j=0;j<6;j++){
      const x=22.6+j*.75
      box(x,k*3.65+1.27,-13.55,.64,.085,.43,wood)
      for(let i=0;i<3;i++){
        const u=x-.18+i*.18
        box(u,k*3.65+1.47,-13.55,.145,.32,.16,pick([0x99714a,0xbd915f,0x657957]))
        box(u,k*3.65+1.68,-13.55,.073,.11,.074,cream)
      }
    }
    for(const z of [-15.7,-14.4])for(const x of [-2.85,2.85])box(x,k*3.65+1.5,z,.29,3,.28,stone)
  }
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)box(-1.52+j*.38,-.06,i*.28,.375,.11,.275,pick([0x998878,0x8d7e69,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
