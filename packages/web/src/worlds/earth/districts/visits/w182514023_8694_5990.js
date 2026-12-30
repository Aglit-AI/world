// Spedale di Santa Fina, via Folgore. OSM w182514023. Historic wing reconstruction.
// FAI former chapel and Mainardi lunettes. La Nazione site works and corridor photos.
// Layout and level distribution inferred. Museum display at Santa Chiara is separate.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.962,s=-Math.sqrt(1-c*c),rise=4.9
const site={id:'w182514023',name:'Spedale di Santa Fina',origin:[43.4678131,11.04293975,c,s],
 shift:[-15.24,-244.7],height:10.4,anchors:[[-21.74,-279.05],[-23.04,-282.08],[-17.41,-285.11],[-19.58,-289.01],[-9.18,-295.52],[-7.01,-290.32],[-2.67,-292.48],[1.66,-284.25],[-5.71,-279.91],[-5.28,-279.05],[-13.51,-275.15],[-4.41,-257.81],[24.63,-271.68],[28.96,-256.51],[-8.74,-246.54],[-15.24,-243.94],[-32.15,-273.85],[-24.34,-277.31]],
 source:'https://fondoambiente.it/luoghi/lo-spedale-di-santa-fina'}
const rects=[[0,-10,14,10],[14,-10,9,2],[14,-8,8,8],[22,-8,11,8],[33,-8,12.6,8],[23,-11,10,3],[33,-13,12.6,5],[-2,-20,14,10],[-4,-29,14,9],[-6,-33.5,16,4.5],[4,-38,15,4.5],[10,-42,9,4],[19,-41,6,7.5]]
const names=[["Vestibolo di Mainardi","Disimpegno","Scala","Sala d’attesa","Ambulatorio","Segreteria","Infermeria","Corsia dei pellegrini","Sala di cura","Passaggio","Servizi","Lavanderia","Magazzino"],["Galleria","Pianerottolo","Scala","Archivio","Studio medico","Ufficio","Sala del personale","Corsia grande","Camere","Guardaroba","Refettorio","Cucina","Dispensa"]]
const outline=site.anchors.map(([x,z])=>[c*(x+15.24)+s*(z+244.7),c*(z+244.7)-s*(x+15.24)])
const walls=[[16,-4,.19,8],[20,-4,.19,8],[18,-5.1,.15,5.8],[33,-3,.22,6],
 [14,-4,.22,8],[19,-39.42,.2,3.16],[3,-14,.2,8],[3,-23.5,.2,7]]
for(const [l,r,x,z] of [[0,14,7,-10],[-2,12,7,-20],[-4,10,7,-29],[4,19,7,-33.5],[10,19,14,-38],[22,33,26,-8],[33,45.6,37,-8]])
  walls.push([(l+x-1.15)/2,z,x-l-1.15,.21],[(r+x+1.15)/2,z,r-x-1.15,.21])
const fixtures=[[1.8,-4,1.2,5],[11.6,-4,.87,4.8],[31,-4,1.2,4.4],[42,-4,2,4.2],[38,-11,5,1],[14,-40,4,1],[23,-39,1.1,3],[10,-15,1.7,5],[.7,-24,1.7,5]]
function layout({room,entry,block}){
  entry(7,0,2.5)
  rects.forEach(([x,z,w,d],i)=>room(names[0][i],x+w/2,z+d/2,w,d))
  for(const w of walls)block(...w)
  for(const w of fixtures)block(...w,.97)
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(x-u,z-v)/.46)
    for(let j=0;j<n;j++){
      const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
      if(b< -1||Math.abs(a-7)>1.47)block(a,b,.53,.5)
    }
  })
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.[0]?.length===18)houses.add(h)
  let apron
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,apron))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    attach(h.campusArt,frame,f=>{apron=f})
  }
}
function attach(art,frame,setApron){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  plans.push({...pt,id:'1',floorLabel:'1',y:rise,doors:[],features:[],
    rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-1',name:names[1][n]}))})
  plans.forEach((p,i)=>p.features.push({id:site.id+'-stair-'+i,name:'Scala',kind:'stairs',x:i?19:17,z:-8,to:[plans[1-i].id]}))
  const interior=art.interior,blocked=art.blockedAt
  let floor,offY,grade
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  const rails=[[17,-8,2,.13],[7,0,2.5,.35]]
  function deck(x,z,y){
    const n=rects.findIndex(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
    if(n<0)return
    let h=y>rise/2?rise:0
    if(z> -8&&x>16&&x<20){
      const t=Math.min(1,(z+8)/5.84)
      h=(x<18?t:2-t)*rise/2
    }
    if(Math.abs(y-h)<1.14)return [n,h]
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const [x,z]=local(u,v)
    if(z>0&&z<=2.4&&Math.abs(x-7)<=1.8)return floor+grade(x,z)
    const d=deck(x,z,feet())
    if(d)return floor+d[1]
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return blocked(u,v)||feet()>4.2&&rails.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),d=deck(x,z,y-.05)
    if(!d)return
    const k=Math.round(d[1]/rise)
    return {id:plans[k].id,name:site.name,room:names[k][d[0]],x,z,plans,planAngle:Math.atan2(s,c),outline:true,
      obstacles:plans[k].footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:1,b-t]
      })}
  }
  art.interior=(h,kit)=>{
    const terrain=(x,z)=>kit.ground(X+c*x-s*z,Z+s*x+c*z)
    const sill=terrain(7,0)
    floor=Math.min(sill+1,Math.max(sill,terrain(4,-5),terrain(7,-9),terrain(10,-5)))+.05
    grade=(x,z)=>(terrain(x,2.4)+.05-floor)*z/2.4
    setApron(grade)
    interior(h,{...kit,ground:()=>floor-.05})
    const {store,solid,offset}=kit
    offY=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        offY+floor+y-depth,offY+floor+y,kind,{noGrip:true,...extra}))
    }
    for(let j=0;j<12;j++)for(let k=0;k<6;k++){
      const x=5.5+k*.6,z=.1+j*.2
      hit(x,z,.6,.2,grade(x,z)+.075,.32,'smooth',{stair:true,
        sampleTop:(u,v)=>offY+floor+grade(...local(u-offset.x,v-offset.z))})
    }
    for(const r of rails)hit(...r,rise+1,1,'smooth')
    for(const f of fixtures)hit(...f,rise+.97,.97,'smooth')
    rects.forEach(([x,z,w,d],n)=>{if(n!==2)hit(x+w/2,z+d/2,w,d,rise,.19)})
    for(const sign of [-1,1]){
      hit(18+sign*3,-4,2,8,rise,.19)
      for(let j=0;j<17;j++){
        const z=-8+5.84*(j+.5)/17
        hit(18+sign,z,1.86,5.84/17,rise/2+sign*(16.5-j)*rise/34+rise/68,.33,'smooth',
          {stair:true,sampleTop:(u,v)=>offY+floor+rise/2*(1+sign*Math.min(1,Math.max(0,(-2.16-local(u-offset.x,v-offset.z)[1])/5.84)))})
      }
    }
    hit(18,-1.08,4,2.16,rise/2,.18)
  }
}
function draw(T,root,grade){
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
  const glass=new T.MeshBasicMaterial({color:0xabcfdd,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const plaster=0xe0c599,green=0xb4cca6
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],len=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const segment=(a,b,y,h,d,color)=>box(x+(u-x)*(a+b)/2,y,z+(v-z)*(a+b)/2,len*(b-a)+.02,h,d,color,0,yaw)
    if(i!==13&&i!==14)segment(0,1,4,12,.41,plaster)
    segment(0,1,9.94,.27,.82,wood)
    segment(0,1,10.13,.17,.94,pick(tile))
    for(let j=0;j<len/.54;j++){
      const a=j*.54/len
      segment(a,a+.15/len,9.74,.23,.91,wood)
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0xa75d42,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=10.14;root.add(cap)
  for(const [x,z,w,d] of walls){
    box(x,4.2,z,w,11.4,d,0xefe4c9)
    for(const y of [0,rise]){
      box(x,y+.75,z,w+.035,1.5,d+.035,green)
      box(x,y+.92,z,w+.12,.076,d+.12,wood)
    }
  }
  for(const y of [0,rise]){
    for(let j=0;j<11;j++){
      const x=2.8+4.2*j,z=j<2?.13:(x-7)*.017
      const gate=!y&&j===1,w=gate?2.5:1.33
      const face=(a,b,h,t,d,col)=>box(x+a,y+b,z,h,t,d,col)
      for(const d of [-1,1]){
        const extension=j===0&&d<0?1.15:0
        face(d*((w+4.2)/4+extension/2),2.36,(4.2-w)/2+.02+extension,5.12,.51,plaster)
        face(d*(w/2+.105),gate?1.45:2.37,.21,gate?2.9:2.23,.66,stone)
      }
      face(0,gate?4.46:4.19,w+.01,gate?1.04:1.64,.51,plaster)
      if(gate){
        arch(x,2.86,z,1.26,.22)
        face(0,3.5,2.5,1.3,.16,wood)
        for(let k=-4;k<=4;k++)face(k*.256,3.49,.046,1.29,.19,0x986636)
        continue
      }
      face(0,.67,w,1.39,.51,plaster)
      for(const h of [1.35,3.4])face(0,h,w+.49,.15,.74,stone)
      const m=new T.Mesh(new T.BoxGeometry(w,2,.03),glass)
      m.position.set(x,y+2.37,z);m.userData.glass=true;m.name='fina-'+j+'-'+y;root.add(m)
      face(0,2.37,.074,2.05,.17,wood)
      face(0,2.37,w,.073,.16,wood)
      if(!y)for(let k=-2;k<=2;k++)face(k*.23,2.37,.026,2,.41,0x414336)
      else for(const d of [-1,1]){
        box(x+d*1.13,y+2.36,z+.34,.57,2.11,.094,0x774930)
        for(let k=0;k<12;k++)box(x+d*1.13,y+1.51+k*.155,z+.405,.51,.06,.052,wood)
      }
    }
    for(const [i,[x,z,w,d]] of rects.entries()){
      if(i===2&&y)continue
      box(x+w/2,y-.112,z+d/2,w,.202,d,0xded5bf)
      for(let j=0;j<w-1;j++)for(const side of [-1,1]){
        const dark=j%4===0||j%4===1
        box(x+j+.6,y,z+d/2+side*(d/2-(dark?.56:.96)),.97,.012,.398,i===0?0x494138:0x977c5d)
      }
    }
    for(const [x,z,w,d] of fixtures){
      box(x,y+.45,z,w,.9,d,wood)
      box(x,y+.94,z,w+.09,.09,d+.09,0xe9e0cf)
      for(let i=0;i<4;i++){
        const a=x+w*(i-1.5)/5,b=z+d*(i-1.5)/5
        box(a,y+1.13,b,.18,.29,.17,pick([0x4a6a69,0xad764a,0xc5b580]))
        box(a,y+1.33,b,.114,.12,.11,wood)
      }
    }
  }
  box(23,4.88,.34,46,.23,1.43,stone)
  box(23,-1,.31,46,1.98,1.56,stone)
  for(const d of [-1,1]){
    box(18+d*3,rise-.1,-4,2,.2,8,stone)
    for(let j=0;j<17;j++)box(18+d,rise/2+d*(16.5-j)*rise/34-.055,-8+5.84*(j+.5)/17,1.9,.23,.35,stone)
    const x=7+d*2.15
    box(x,.32,1.02,1.07,.66,.76,pick(tile))
    // Rosemary in clay tubs along Via Folgore.
    for(let j=0;j<65;j++){
      const a=rnd()*6.28,t=rnd()
      box(x+Math.sin(a)*t*.53,.85+.21*(1-t),1.02+.34*t*Math.cos(a),.074,.49,.073,pick([0x647353,0x526646]),t*.86,-a)
    }
    // Painted chapel lunettes with nested bands of ochre, blue and red earth.
    const a=7+d*3.46
    arch(a,2.62,-9.79,1.64,.18)
    for(let k=0;k<26;k++){
      const u=(k-12.5)*.12,h=Math.sqrt(2.49-u*u)
      box(a+u,2.62+h/2,-9.8,.122,h,.03,0x668591)
      box(a+u,2.58+.12*Math.cos(u*4),-9.76,.13,.32,.03,0xae7546)
    }
    for(let k=-1;k<=1;k++){
      box(a+k*.63,2.97,-9.71,.43,.84,.04,k?0xa94532:0xcc9239,k*.13)
      box(a+k*.63,3.49,-9.72,.38,.37,.04,0xf2c46c,.7)
      box(a+k*.63,3.47,-9.67,.23,.26,.04,0xbb7954)
    }
  }
  box(18,rise/2-.09,-1.08,4,.18,2.16,stone)
  box(17,rise+.5,-8,2,1,.13,wood)
  for(let j=0;j<12;j++)for(let k=0;k<6;k++){
    const x=5.5+k*.6,z=.1+j*.2
    box(x,(grade?.(x,z)??0)-.135,z,.6,.268,.2,pick(tile))
  }
  for(const x of [19,30]){
    box(x,2,-13,.36,4,.35,wood)
    // Upright Tuscan cypresses in the return garden.
    for(let i=0;i<97;i++){
      const t=rnd(),a=i*2.4,r=(1-t*t)*.73
      box(x+Math.cos(a)*r,1.51+t*6,-13+r*Math.sin(a),.33,.85,.32,pick([0x28422f,0x374f31,0x374429]),.11,a)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
