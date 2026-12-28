// Wheeler 150, campus-slot-122. W1 raked banks and stage, with the
// existing quality pass folded into the batches. No duplicate exterior.
const building='campus-slot-122',revision=3
const lobby=10.7,shift=lobby-7,axis=8.4
const floor=d=>-2.88*Math.max(0,Math.min(1,(d-10)/18))
const finishes = {
  cushion:[.96,0], shell:[.78,0], arm:[.54,0], pedestal:[.52,.32],
  piping:[.87,0], cheek:[.47,0], carpet:[1,0], slat:[.6,0],
  maple:[.39,0], lectern:[.48,0], velour:[1,0], boss:[.42,.56]
}
// Relative emission under World lighting. No global lights or extra passes.
const emission = {lantern:[.62,.96],panel:[.78,1.06],guide:[.38,.72],sconce:[.55,.94],
  exit:[.55,.75]}


const name='Wheeler Hall',auditorium='Wheeler 150'
const plans=[{building,revision,id:'1',floorLabel:'F1',y:0,estimated:true,trainingEligible:false,
 frame:{unit:'m',origin:'public threshold',xScale:1},
 rooms:[{name:'South lobby',x:-18,z:-lobby,w:36,d:lobby,kind:'hall'},
        {name:auditorium,x:-15,z:-36-shift,w:30,d:29,kind:'room'}],
 doors:[[0,0,2.4,0],[-axis,-lobby,2,0],[axis,-lobby,2,0]],
 features:[{id:'south',building,floor:'1',kind:'exit',name:'South exit',x:0,z:0,
            outdoors:true,estimated:true,planOnly:false,to:[]},
   ...[-axis,axis].map(x=>({id:x<0?'150-west':'150-east',building,floor:'1',kind:'entrance',
    name:x<0?'150 west doors':'150 east doors',x,z:-lobby,estimated:true,planOnly:false,to:[]}))],
 furniture:[-10.6,0,10.6].map(x=>[x,-19-shift,x?5.95:11,16.9])}]

// One mipmapped grain shared by all opaque batches. World lighting supplies daylight.
function grain(T){
 const data=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const n=232+((i*73^(i>>6)*31)%23)
  data.set([n,n,n,255],4*i)
 }
 const map=new T.DataTexture(data,64,64)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function wheelerHall(origin,landing,site,yaw,{T,box:bound,createStore,createSolids,env}){
 const group=new T.Group(),store=createStore(),seats=[],doors=[],batches=new Map()
 const angle=yaw+Math.PI/2,[X,Z]=site(0),Y=origin.y+landing
 group.position.set(origin.x+X,Y,origin.z+Z)
 group.rotation.y=angle
 group.name=name+' · 150'
 group.userData={detailTier:1,building,revision,estimated:true,trainingEligible:false}
 const cube=new T.BoxGeometry(),temp=new T.Object3D(),map=grain(T),counts=new Map()
 const brass=0xb48242,oak=0x9d5826,stone=0xeadfc8,ink=0x282227,glow=0xffe3a0
 let zone='lobby',offset=0
 function solid(x,d,w,b,y,h,kind='smooth',rotation=0,extra={}){
  const [a,c]=site(-d-offset,-x)
  const q=bound(origin.x+a,origin.z+c,w/2,b/2,angle+rotation,Y+y,Y+y+h,kind,{noGrip:kind!=='thing',...extra})
  return kind==='thing'?store.addDetail(q):store.add(q)
 }
 function box(tag,x,y,d,w,h,b,c,rz=0,rx=0,ry=0,glass=false){
  const key=zone+'/'+tag
  const n=counts.get(key)||0
  counts.set(key,n+1)
  const id=building+'/'+key+'/'+n
  const [roughness,metalness]=finishes[tag]||[.78,0]
  const light=emission[tag]
  const lightSource=light?true:tag==='booth'?null:false
  const batch=light?tag:JSON.stringify([roughness,metalness,glass,lightSource])
  if(!batches.has(batch)){
   const mat=new T.MeshStandardMaterial({roughness,metalness,map:light?null:map,
    emissive:light?c:0,emissiveIntensity:light?.[0]??0})
   if(!light)mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     #if defined(USE_INSTANCING) && defined(USE_MAP)
      vec3 sizeM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vMapUv=uv*(abs(normal.y)>.5?sizeM.xz:(abs(normal.x)>.5?sizeM.zy:sizeM.xy));
     #endif`)
   }
   batches.set(batch,{mat,items:[],glass,light,lightSource})
  }
  temp.position.set(x,y,-d-offset);temp.scale.set(w,h,b);temp.rotation.set(rx,ry,rz);temp.updateMatrix()
  batches.get(batch).items.push([temp.matrix.clone(),id,c])
 }
 function wall(x,d,w,h,b,c,y=0){
  box('wall',x,y+h/2,d,w,h,b,c)
  solid(x,d,w,b,y,h)
 }
 // Keep the existing survey sill and let openThreshold own the glazed outer pair.
 for(const s of [-1,1]){
  wall(s*9.6,.13,16.8,5,.22,stone)
  wall(s*18,lobby/2,.25,5,lobby,stone)
 }
 wall(0,.13,2.4,2.24,.22,stone,2.76)
 for(let i=0;i<36;i++)for(let j=0;j<11;j++)
  box('tile',i-17.5,-.07,(j+.5)*lobby/11,1,.14,lobby/11,(i+j)%2?0xb49775:0xc5ab86)
 for(let j=-21;j<=21;j++){
  const t=j*lobby/43
  box('vault',0,4.95-.042*t*t,lobby/2+t,36,.16,.3,0xfff3db,0,Math.atan(-.084*t))
 }
 for(let x=-15;x<=15;x+=5){
  box('chain',x,4.43,lobby/2,.04,1,.04,ink)
  box('lantern',x,3.6,lobby/2,.39,.72,.39,glow,0,0,0,null)
  for(let y of [3.21,4])box('rim',x,y,lobby/2,.57,.09,.57,brass)
  for(let s of [-.21,.21])for(let t of [-.21,.21])box('cage',x+s,3.6,lobby/2+t,.04,.8,.04,ink)
 }
 // The plan suggests an outboard entry with a transverse turn before the first rank.
 offset=shift
 zone='rear'
 const edge=axis+1
 for(const [x,w] of [[0,2*(axis-1)],[-(18+edge)/2,18-edge],[(18+edge)/2,18-edge]]){
  wall(x,7,w,7,.32,0x613f30)
  box('plaster',x,2.38,6.8,w,4.76,.11,0xf1e8d5)
  box('dado',x,.61,6.7,w,1.22,.16,0xc8bda9)
 }
 const walnut=new T.MeshStandardMaterial({color:0x633c29,roughness:.52,map})
 for(const x of [-axis,axis]){
  wall(x,7,2,4.55,.36,0x583625,2.45)
  box('exit',x,2.74,7.24,.56,.22,.09,0x39ef92)
  for(const s of [-1,1]){
   const pivot=new T.Group(),panel=new T.Mesh(cube,walnut)
   pivot.position.set(x+s,0,-lobby)
   panel.scale.set(1,2.45,.075);panel.position.set(-s*.5,1.225,0)
   panel.userData={id:building+'/rear/leaf/'+x+'/'+s,glass:false,lightSource:false,estimated:true,revision}
   pivot.add(panel);group.add(pivot)
   const leaf=solid(x+s*.5,7,1,.075,0,2.45,'smooth',0,{sweepRadius:1.6})
   doors.push({x,s,leaf,pivot,t:0})
  }
 }
 for(let j=-2;j<=2;j++)box('booth',j*1.72,1.84,7.2,1.58,.68,.09,0x27252a,0,0,0,null)
 for(let j=0;j<12;j++)box('clock',0,3.16,7.23,.11,.67,.07,0xeee8d6,j*Math.PI/12)
 box('hands',0,3.25,7.29,.024,.22,.02,ink,.42)

 zone='rake'
 for(let [d,l,t] of [[8.5,3,0],[19,18,-.16],[32,8,0]])
  box('carpet',0,floor(d)-.105,d,30,.21,l*Math.hypot(1,t),0x807874,0,Math.atan(t))
 for(let s of [-1,1]){
  wall(s*15,21.5,.25,10,29,0x553626,-3)
  for(let i=0;i<90;i++)box('slat',s*14.84,2,7.16+i*.32,.09,9.99,.313,[0x79503b,0x704732,0x724e39,0x603c2b][i%4])
  box('rail',s*14.61,-.51,19,.11,.1,18.25,ink,0,Math.atan(-.16))
  for(let d=11;d<29;d+=4){
   box('sconce',s*14.7,1.9,d,.17,.22,.34,glow)
   box('speaker',s*14.6,4.1,d,.38,.5,.44,ink)
  }
  box('side panel',s*14.75,-1.65,30,.1,2.46,1.6,oak)
 }

 for(let row=0;row<18;row++)for(let side of [-1,1])for(let j=0;j<(row<12?21:20);j++){
  const x=side*(j<10?.28+.56*j:7.8+.56*(j-10)), d=10.65+row*.94+.008*x*x
  const y=floor(d),a=Math.atan(.016*x)
  const seat=(tag,q,h,z,w,H,b,c,tilt=0)=>box(tag,x+q*Math.cos(a)+z*Math.sin(a),y+h,d+q*Math.sin(a)-z*Math.cos(a),w,H,b,c,0,tilt,a)
  seat('pedestal',0,.22,0,.11,.54,.19,ink)
  seat('cushion',0,.47,-.04,.49,.13,.46,0x293c58)
  seat('shell',0,.72,.22,.52,.65,.1,0x182434,.14)
  seat('piping',0,1.04,.265,.49,.025,.091,0x8395ab)
  seat('arm',side*.25,.665,0,.063,.08,.45,0x393339)
  if(j===9||j===10){
   const q=side*(j===9?.27:-.27)
   seat('cheek',q,.4,0,.07,.58,.37,oak)
   seat('guide',q*1.14,.59,.08,.025,.054,.067,glow)
  }
  seats.push({x,y,z:-d-shift,yaw:Math.PI+a,width:.54,height:.535})
  solid(x,d,.54,.64,y-.07,1.12,'thing',a)
 }
 zone='stage'
 wall(0,36,30,10,.2,0x4e3023,-3)
 for(let i=-43;i<=43;i++){
  const x=i*.25,d=31+.013*x*x
  box('maple',x,-2.69,(36+d)/2,.252,.38,36-d,0xd49447)
  box('lip',x,-2.79,d-.16,.252,.18,.33,0xbab3a6)
  solid(x,(36+d)/2,.25,36-d+.32,-2.9,.4,'thing')
 }
 box('mask',0,1.98,35.51,20,9,.28,0x16141a)
 for(let s of [-1,1])for(let j=0;j<12;j++)box('velour',s*(9.4+j*.093),1.98,35.21+.08*(j%2),.13,9,.16,j%2?0x142442:0x24497b)
 box('screen',0,2,35.25,13.5,7.25,.1,0xfff9e8)
 box('lectern',-.65,-1.92,32.1,1.1,1.16,.77,0xb86123)
 box('desk',-1.52,-2.09,32.1,.68,.82,.77,oak)
 box('mic',-.55,-1.2,32,.035,.4,.04,ink,.4)
 zone='ceiling'
 box('soffit',0,7,21.5,30,.25,29,0x473026)
 for(let i=-3;i<=3;i++)box('girder',i*5,6.57,21.5,.32,.62,29,0x704429)
 for(let i=0;i<7;i++){
  const d=7+i*4.8
  box('crossbeam',0,6.48,d,30,.54,.34,0x754528)
  for(let j=-2;j<=2;j++){
   box('boss',j*5,6.16,d,.53,.17,.54,brass)
   if(i<6&&j<2)for(let k of [1.48,3.32])box('panel',j*5+2.5,6.84,d+k,3.12,.09,1.58,glow)
  }
 }


 solid(-.65,32.1,1.1,.77,-2.5,1.16,'thing')
 solid(-1.52,32.1,.68,.77,-2.5,.82,'thing')
 solid(0,35.32,20,.6,-2.5,9)
 for(const {mat,items,glass,light,lightSource} of batches.values()){
  const mesh=new T.InstancedMesh(cube,mat,items.length)
  if(light)mesh.onBeforeRender=()=>{
   mat.emissiveIntensity=T.MathUtils.lerp(light[0],light[1],env?.night??0)
  }
  mesh.userData={revision,glass,lightSource,estimated:true,trainingEligible:false,ids:items.map(a=>a[1])}
  items.forEach(([m,,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  group.add(mesh)
 }
 let last=0
 function track(u,v){
  const now=performance.now(),dt=Math.min(.08,(now-last)/1000)
  last=now
  for(const o of doors){
   const r=Math.hypot(v+o.x,u+lobby)
   const t=Math.min(1,Math.max(0,o.t+dt*(r<3?2.8:r>3.55?-1.8:0)))
   if(t===o.t)continue
   o.t=t
   const a=o.s*t*Math.PI/2
   o.pivot.rotation.y=a
   const [x,z]=site(-lobby+o.s*.5*Math.sin(a),-o.x-o.s+o.s*.5*Math.cos(a))
   Object.assign(o.leaf,{x:origin.x+x,z:origin.z+z,c:Math.cos(angle+a),s:Math.sin(angle+a)})
  }
 }
 const roomName=u=>u< -lobby?auditorium:'South lobby'
 return {group,store,seats,solids:createSolids([store]),floor:landing,drop:2.88,track,roomName,
  contains:(u,v)=>u>=-36-shift&&Math.abs(v)<=(u< -lobby?15:18),
  floorAt:u=>landing+floor(-u-shift),
  mapAt:(u,v)=>({id:'1',name,room:roomName(u),plans,x:-v,z:u,planAngle:-angle}),
  dispose(){
   group.removeFromParent()
   for(const m of group.children)if(m.isInstancedMesh){m.dispose();m.material.dispose()}
   cube.dispose();walnut.dispose();map.dispose();store.clear();group.clear()
  }}
}
