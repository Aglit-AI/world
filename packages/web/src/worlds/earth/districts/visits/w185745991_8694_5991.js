// Da Graziano. Official hotel gallery and count. Inferred suite distribution and service spaces.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-1,s=0
const site={id:'w185745991',name:'Hotel Da Graziano',height:11.48,origin:[43.4678131,11.04293975,c,s],shift:[-432.61,642.57],
 anchors:[[-441.71,647.13],[-439.11,647.13],[-439.11,642.79],[-426.11,642.36],[-426.11,643.66],[-420.9,643.23],[-420.9,642.79],[-416.57,643.66],[-417.87,655.36],[-425.67,654.49],[-425.67,655.79],[-432.17,656.23],[-432.17,654.93],[-438.67,655.36],[-439.11,654.49],[-441.27,654.49]],
 source:'https://www.hoteldagraziano.it/'}
const levels=[["PT",0,[[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Cucina"],[-9.76,-12,4.98,3.47,"Dispensa"],[-4.78,-12,5.25,3.47,"Ufficio"],[0.47,-12,5.55,3.47,"Lavanderia"],[-14.6,-4.04,8.18,2.81,"Sala colazioni"],[-6.42,-4.04,6.42,4.04,"Enoteca"],[0,-4.04,6.42,4.04,"Reception"],[6,-11.89,2.35,7.5,"Servizi"]]],["1",3.65,[[-14.52,-3.94,1.56,2.56,"Bagno 105"],[0.48,-12,1.45,1.69,"Bagno 104"],[-4.7700000000000005,-12,1.45,1.69,"Bagno 103"],[-9.75,-12,1.45,1.69,"Bagno 102"],[-14.59,-12,1.45,1.69,"Bagno 101"],[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Camera 101"],[-9.76,-12,4.98,3.47,"Camera 102"],[-4.78,-12,5.25,3.47,"Camera 103"],[0.47,-12,5.55,3.47,"Camera 104"],[-14.6,-4.04,8.18,2.81,"Camera 105"],[-6.42,-4.04,6.42,4.04,"Soggiorno"],[0,-4.04,6.42,4.04,"Disimpegno"],[6,-11.89,2.35,7.5,"Guardaroba"]]],["2",7.3,[[-6.41,-1.7,1.64,1.7,"Bagno 206"],[-14.52,-3.94,1.56,2.56,"Bagno 205"],[0.48,-12,1.45,1.69,"Bagno 204"],[-4.7700000000000005,-12,1.45,1.69,"Bagno 203"],[-9.75,-12,1.45,1.69,"Bagno 202"],[-14.59,-12,1.45,1.69,"Bagno 201"],[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Camera 201"],[-9.76,-12,4.98,3.47,"Camera 202"],[-4.78,-12,5.25,3.47,"Camera 203"],[0.47,-12,5.55,3.47,"Camera 204"],[-14.6,-4.04,8.18,2.81,"Camera 205"],[-6.42,-4.04,6.42,4.04,"Suite 206"],[0,-4.04,6.42,4.04,"Disimpegno"],[6,-11.89,2.35,7.5,"Guardaroba"]]]]
const flights=[[0,1,-4.9,-7.23,7.15],[1,2,-4.9,-7.23,7.15]]
const outline=site.anchors.map(([x,z])=>[-432.61-x,642.57-z])
const walls=[[-1.41,-1.08,.15,2.16],[-6.42,-2.51,.19,3.08],[6,-6.26,.17,4.45],[6,-11.37,.17,1.24],[-6.37,-4.04,4.19,.18],[-13.55,-4.04,3.39,.18]]
for(const x of [-14.6,-9.76,-4.78,.47]){
 walls.push([x,-10.35,.19,3.67],[x+1.42,-8.53,2.84,.16],[x+1.46,-11.27,.14,1.55],[x+.25,-10.31,.5,.14])
}
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==2||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const furniture=[[-11.64,-10.85,1.74,1.99],[-6.88,-10.85,1.74,1.99],[-1.85,-10.85,1.74,1.99],[3.44,-10.85,1.74,1.99],[-8.95,-2.55,1.91,1.92],[-3.2,-1.64,1.89,1.94],[3.66,-2.25,2.84,.81]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===16)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-432.61,Z=b+642.57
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
  for(const [x,z,w,d] of levels[k][2].filter(v=>!v[4].startsWith("Bagno"))){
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
    const segments=i===2?[0,4.44,8.56,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===2&&b===2&&!k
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
        m.rotation.y=yaw;m.name='graziano-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick([0xdfd4c9,0xd7cdbf,0xdacfc8]))
      if(k===2)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(k&&(j<5||j===5&&k===2)){
        box(x,y+.83,z,w,.21,d,0xb51f29)
        for(let t=0;t<8;t++)box(x+w*(t-3.5)/8,y+.94,z,.037,.013,d,0xba232d)
        box(x,y+1,z-d*.32,w*.74,.16,d*.21,0x5e3233)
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
  for(const sign of [-1,1]){
    box(sign*1.93,1.38,.65,.14,2.78,.16,0x424249)
    box(sign*3.83,.32,1.76,4.1,.65,.33,0xad714f)
    for(let j=0;j<12;j++)box(sign*(2.04+j*.32),.88,1.77,.43,.58,.51,pick([0x396440,0x567339,0x526c45]),rnd())
    box(sign*1.89,1.08,1.76,.22,.48,.24,0x3f3632)
    box(sign*1.89,1.07,1.91,.16,.33,.06,0xffcb8a)
    for(const y of [3.65,7.3]){
      box(sign*4.41,y,.61,3.48,.19,1.18,stone)
      for(let j=0;j<12;j++)box(sign*(2.81+j*.284),y+.54,1.1,.042,1.04,.052,0x443e35)
      box(sign*4.41,y+1.07,1.1,3.52,.073,.08,0x473728)
    }
  }
  box(0,2.79,.67,4.05,.22,1.72,0x4f5257)
  for(const k of [1,2]){
    const y=3.65*k
    for(const x of [-13.9,-9.08,-4.1,1.16]){
      box(x,y+.44,-11.43,.72,.88,.61,cream)
      box(x,y+.93,-11.43,.67,.14,.61,0xf2edec)
      box(x,y+1.58,-11.87,.81,.9,.06,0xa8bbc4)
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    box(-5.61+i*.33,.67+j*.49,-.49,.147,.34,.17,pick([0x2d3431,0x512b23]))
    box(-5.61+i*.33,.9+j*.49,-.49,.078,.15,.081,0x263a23)
    box(-5.61+i*.33,.47+j*.49,-.49,.33,.051,.38,0x362c2e)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
