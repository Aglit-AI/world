// Palazzo dei Cugnanesi. Arched stone frieze after Commons Palazzo_dei_cugnanesi.jpg.
// Separate from the tower. Business positions from OSM, domestic and staff rooms inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.309,c=Math.sqrt(1-s*s)
const site={id:'w182503882',name:'Palazzo dei Cugnanesi',height:8.65,origin:[43.4678131,11.04293975,c,s],shift:[-9,78.54],anchors:[[18.56,78.94],[8.59,74.61],[5.56,83.27],[-13.08,77.21],[-12.64,70.71],[-5.71,73.31],[-2.24,61.6],[0.79,62.47],[-0.51,67.24],[2.96,68.54],[4.26,63.34],[32,71.14],[31.56,72.44]],
 source:'https://commons.wikimedia.org/wiki/File:Palazzo_dei_cugnanesi.jpg'}
const levels=[["PT",0,[[-4.12,-5.9,5.7,5.9,"La Biscondola"],[1.58,-5.9,6.5,5.9,"Osteria San Giovanni"],[8.08,-5.9,7.12,5.9,"Bazar dei Sapori"],[1.58,-9.28,10.1,3.38,"Scala"],[11.68,-9.28,3.52,3.38,"Retro bottega"],[1.58,-13.15,6.7,3.87,"Cucina"],[1.58,-18,2.68,4.85,"Servizi"],[8.28,-13.15,7.44,3.87,"Passaggio"],[8.28,-18.38,7.44,5.23,"Dispensa"],[15.72,-13.15,9.88,3.97,"Androne"],[15.72,-18.66,6,5.51,"Studio"],[21.72,-18.66,3.88,5.51,"Spogliatoio"],[25.6,-18.98,3,8.35,"Magazzino"],[28.6,-19.17,3.1,5.39,"Ripostiglio"],[31.7,-19.24,2.55,2.79,"Deposito"]]],["1",3.65,[[-4.12,-5.9,5.7,5.9,"Camera"],[1.58,-5.9,6.5,5.9,"Salone"],[8.08,-5.9,7.12,5.9,"Biblioteca"],[1.58,-9.28,10.1,3.38,"Scala"],[11.68,-9.28,3.52,3.38,"Guardaroba"],[1.58,-13.15,6.7,3.87,"Cucina privata"],[1.58,-18,2.68,4.85,"Bagno"],[8.28,-13.15,7.44,3.87,"Corridoio"],[8.28,-18.38,7.44,5.23,"Camera doppia"],[15.72,-13.15,9.88,3.97,"Studio"],[15.72,-18.66,6,5.51,"Camera degli ospiti"],[21.72,-18.66,3.88,5.51,"Bagno privato"],[25.6,-18.98,3,8.35,"Archivio"],[28.6,-19.17,3.1,5.39,"Guardaroba est"],[31.7,-19.24,2.55,2.79,"Loggia"]]]]
const flights=[[0,1,3.34,-7.52,6.43]]
const outline=site.anchors.map(([x,z])=>[c*(x+9)+s*(z-78.54),c*(z-78.54)-s*(x+9)])
const walls=[]
function partition(x,a,b,gap,vertical=true,r=1.02){
  for(const [l,h] of [[a,gap-r],[gap+r,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(1.58,-6,0,-3)
partition(8.08,-6,0,-3)
partition(-5.9,8.08,15.2,13,false)
partition(-9.28,1.58,8.28,3,false)
partition(-13.15,1.58,4.3,2.91,false)
partition(-13.15,8.28,15.72,12,false)
partition(-13.15,15.72,21.72,19,false)
partition(-13.15,21.72,25.6,23.7,false)
partition(8.28,-13.15,-9.28,-11.3)
partition(15.72,-18.8,-9.2,-11)
partition(21.72,-18.8,-13.15,-15.76)
partition(25.6,-18.8,-9,-12.45)
partition(28.6,-19,-13.78,-16)
partition(31.7,-19.2,-16.45,-17.8)
const doors=[[0,0],[20.92,-8.65]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-2.79,-1.5,1.86,1.43],[-2.81,-4.52,1.86,1.43],[4.76,-1.41,1.86,1.43],[5,-4.63,1.86,1.43],
 [11,-4.57,3.3,.91],[10.08,-1.43,2.24,.72],[14.13,-7.75,1.34,1.9],[6.5,-11.48,1.28,2.19],[2.73,-16.95,1.21,1.37],
 [10.14,-15.84,1.46,2.42],[17.25,-15.93,1.83,2.14],[24.52,-17.24,1.19,1.29],[26.9,-16.9,1.14,1.55],[30.22,-18.2,1.32,1.11],[33.1,-18.52,1.06,.74]]
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===13)houses.add(h)
  // Resolve the street elevation per mounted host, never share mutable grade across tiles.
  const slope={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,slope))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,slope)
  }
}
function grade(x,slope){
  return slope.delta*Math.max(0,Math.min(1,(x-11)/8))
}
function adapt(art,frame,slope){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-9,Z=b+78.54
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    y-=grade(x,slope)
    // Bridge the Androne slab to the second opening.
    if(Math.abs(y)<1.15&&Math.abs(x-20.92)<=1.08&&z>=-9.18&&z<=-8.649)return [0,0,"Androne"]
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
    if(r)return floor+r[1]+grade(local(u,v)[0],slope)
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()-grade(x,slope)>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const shop=h.doors.find(d=>!d.primary&&Math.abs(local(d.x,d.z)[0]-20.92)<.1)
    if(shop){
      shop.y=kit.ground(shop.x,shop.z)+.05
      slope.delta=shop.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,8.6,12+Math.abs(slope.delta),'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,8.6+grade(x,slope),5.2,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],slope),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        const ramp=x+w/2> 11&&x-w/2< 19
        hit(x,z,w,d,y+grade(x,slope),.22,'roof',ramp?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(local(u-offset.x,v-offset.z)[0],slope)}:{})
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1]+grade(x,slope),h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  if(!k)add(20.92,-8.9145,2.16,.531)
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){
      const n=x+w> 11&&x< 19?Math.ceil(w/.32):1
      for(let i=0;i<n;i++)add(x+w*(i+.5)/n,z+d/2,w/n,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root,slope){


  let seed=882
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+grade(x,slope),z);p.rotation.set(pitch,yaw,roll,'YXZ')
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
    const n=i===2?4:i===0?3:Math.max(1,Math.round(L/4.37))
    const edges=i===2?[0,4.7,9,12.25,18.37,L]:Array.from({length:n+1},(_,j)=>L*j/n)
    const m=Math.max(1,Math.round(L/1.38))
    for(let j=0;j<m;j++){
      const t=(j+.5)*L/m,[a,b]=at(t,.25)
      span(j*L/m,(j+1)*L/m,7.81,1.13,.48,stone)
      if(L/m>.88){
        span(t-.49,t+.49,7.48,.5,.04,0x5e5144,.25)
        arch(a,7.51,b,.47,.14,yaw)
        for(const q of [-1,1])span(t+q*.52-.07,t+q*.52+.07,7.42,.62,.43,pick(lime),.25)
      }
    }
    span(0,L,8.36,.22,.72,stone)
    for(let j=0;j<L;j+=.31)span(j,j+.3,8.53,.15,.83,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&((i===2&&j===4)||(i===0&&j===2)),y=k*3.65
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
        win.position.set(a,y+(high+low)/2+grade(a,slope),b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=8.48;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.66,z,w,7.32,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.61),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(z> -5.9||z< -9.28)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j<4){
        box(x,.4,z,.24,.8,.24,wood)
        box(x,.795,z,1.19,.098,1.14,ivory)
        for(const q of [-1,1]){
          chair(x+.83*q,z,q,wood)
          box(x+.32*q,.859,z,.32,.037,.34,0xdeb467)
          box(x+.32*q,.94,z-.31,.113,.19,.12,0x8caa98)
        }
        continue
      }
      if(!k&&(j===4||j===5)){
        for(let r=0;r<5;r++){
          box(x,.42+r*.43,z,w,.063,d,wood)
          for(let i=0;i<9;i++){
            const a=x+w*(i-4)/10
            box(a,.59+r*.43,z,.15,.29,.15,pick([0x82904f,0x445126,0xb99344,0x813a1c]))
            box(a,.77+r*.43,z,.074,.115,.073,0x66422a)
            box(a,.57+r*.43,z+.077,.12,.112,.014,cream)
          }
        }
        continue
      }
      box(x,y+.39,z,w,.75,d,wood)
      if(k===1&&[0,9,10].includes(j)){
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
  for(const [x,z] of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
