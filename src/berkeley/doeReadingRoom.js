export const roomAPI=1;
// Doe Memorial Library, inferred public circulation and furnishings.
// Anchor the interior to the actual Glade landing. Keep the exterior,
// apron, nine stairs and moving threshold under their existing owners.
export function doeReadingRoom(origin,floor,site,yaw,{T,box:obstacle,createStore,createSolids}){
 const root=new T.Group(),rev='doe-north-dev-2',blocks=[],batches=new Map()
 const [X,Z]=site(0),base=origin.y+floor, inset=1.22, width=.96
 root.position.set(origin.x+X,base,origin.z+Z)
 root.rotation.y=yaw-Math.PI/2
 root.scale.x=width
 root.name='Doe Memorial Library · Morrison and North Reading Rooms'
 root.userData={detailTier:1,estimated:true,trainingEligible:false,revision:rev}
 const cream=0xeadbc1,stone=0xcabca6,brass=0x876039,iron=0x393633,oak=0xb57339,dark=0x503226,sky={glass:true,tint:0xafdef3},light={emitter:true,tint:0xffdf96}
 const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(.5,.5,1,16),bell=new T.CylinderGeometry(.22,.5,1,16),ball=new T.SphereGeometry(.5,10,7)
 // Tiled finishes in metres. Reuse the same small maps across the instanced
 // geometry, with UV repeats scaled by the dimensions of each box face.
 const maps=new Map(),walnut=0x744027,velvet=0xa32d24,claret=0x7e2120,linen=0xcda970
 function finish(kind){
  if(maps.has(kind))return maps.get(kind)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  let seed=157
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#faf7ee';ctx.fillRect(0,0,256,256)
  function line(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  if(kind==='boards'||kind==='grain'){
   for(let j=0;j<256;j+=32){
    line('rgba(80,40,20,'+rand()*.17+')',0,j,256,32)
    for(let n=0;n<40;n++){
     const start=rand()*32+j
     ctx.beginPath()
     for(let i=0;i<=256;i+=4)ctx.lineTo(i,start+Math.sin(i*Math.PI/64+start)*1.25+rand()*.5)
     ctx.lineWidth=rand()+.3;ctx.strokeStyle='rgba(86,40,8,.13)';ctx.stroke()
    }
    if(kind==='boards'){line('#8b7059',0,j,256,1);line('#9a7f66',(j*3)%256,j,1,32)}
   }
  }else if(kind==='fabric'){
   for(let i=0;i<256;i+=4){line('#c1ab98',i,0,1,256);line('#cdbfa9',0,i,256,1)}
   for(let i=0;i<256;i+=32)line('#aa8469',i,0,3,256)
  }else{
   for(let i=0;i<5000;i++)line('rgba(120,95,66,.13)',rand()*256,rand()*256,rand()*3,rand()*2)
   for(let j=0;j<256;j+=64){
    line('#bbaa97',0,j,256,1.6);line('#fffdf4',0,j+2,256,1)
    for(let i=kind==='tile'?0:j%128;i<256;i+=kind==='tile'?64:128)line('#b9a590',i,j,1.6,64)
   }
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4;maps.set(kind,map)
  return map
 }
 function material(kind,pane,glow){
  const map=kind?finish(kind):null
  const mat=new T.MeshStandardMaterial({map,transparent:pane,opacity:pane?.24:1,depthWrite:!pane,
   roughness:pane?.2:kind==='fabric'?.95:kind==='boards'?.48:.72,
   emissive:glow?0xffbc61:pane?0x98b8c9:0x231e19,emissiveMap:map})
  if(map){
   mat.customProgramCacheKey=()=>'doe-metric-v1'
   mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 extent = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 faceSize = abs(normal.y)>.5 ? extent.xz : abs(normal.x)>.5 ? extent.zy : extent.xy;
     vMapUv=uv*faceSize/2.4;
     vEmissiveMapUv=vMapUv;
    `)
   }
  }
  return mat
 }
 let section='north stairs',part=0
 function zone(name){section=name;part=0}
 function box(x,y,z,w,h,d,color,g=cube,rx=0,rz=0){
  const pane=color.glass===true, glow=color.emitter===true
  color=color.tint??color
  const id=rev+'/'+section+'/'+part++
  const m=new T.Object3D()
  m.position.set(x,y,z+inset);m.rotation.set(rx,0,rz);m.scale.set(w,h,d);m.updateMatrix()
  const kind=g!==cube||pane||glow?'':color===0xb99571?'boards':
    color===velvet||color===claret||color===0x475746?'fabric':
    color===walnut||color===oak||color===dark?'grain':
    Math.max(w,h,d)<1.4?'':color===stone&&h<=.21?'tile':color===cream||color===stone?'ashlar':''
  const key=g.uuid+':'+(pane?'glass':glow?'lit':kind||'solid')
  if(!batches.has(key))batches.set(key,{g,mat:material(kind,pane,glow),items:[]})
  const b=batches.get(key)
  b.items.push([m.matrix,color,id])
 }
 function wall(x,y,z,w,h,d,c=cream){box(x,y+h/2,z,w,h,d,c);blocks.push([x,y,z,w,h,d])}
 const slab=(x,y,z,w,d,c=stone)=>box(x,y-.1,z,w,.2,d,c)
 const both=[-1,1]

 for(const s of both){
  box(s*2.18,3,24,.32,5.9,.54,stone)
  box(s*1.52,2.08,26,.09,.09,4.48,dark,cube,-.464)
  for(let i=0;i<12;i++)box(s*1.52,.56+i/6,24.16+i/3,.076,1.05,.08,brass,round)
  box(s*5,7,25.76,9.8,1.95,.22,stone)
  box(s*5,8,25.65,9.8,.12,.28,brass)
 }

 zone('Glade vestibule')
 slab(0,0,-inset/2,8,inset)
 for(const s of both){
  wall(s*4,0,-inset/2,.35,6,inset)
  wall(s*2.625,0,-.55,2.75,6,.32)
  wall(s*2.69,0,4,2.62,5.8,.25)
  for(const x of [1.44,3.6])box(s*x,1.5,-.34,.12,3,.13,brass)
 }
 wall(0,2.76,-.55,2.5,3.24,.32)
 slab(0,6,-inset/2,8,inset)
 box(0,4.22,23.8,4.7,.32,.54,stone)
 box(0,5.2,23.8,.78,.36,.78,light,ball)
 slab(0,0,10,8,20);slab(0,0,22,40,4)
 // The inner transom stays open below the glazing.
 box(0,3.64,4,2.76,1.44,.08,sky);box(0,5.08,4,2.8,1.44,.3,cream)
 wall(3,0,11,1.55,1,3.8,dark);box(3,1.04,11,1.7,.1,4,oak)
 for(let i=0;i<5;i++){
  box(0,5.4,2+i*4.4,1,.42,1,light,ball)
  for(const s of both)if(s>0||i!==1)box(3.76*s,2.8,2+i*4.35,.42,5.6,.7,stone)
 }
 // UC Berkeley Law, Guide to Peaceful Campus Spots p. 2. First right off
 // Memorial Glade. Room bounds and furnishing positions are inferred.
 zone('Morrison doorway')
 wall(4,0,10,.34,6,20)
 wall(-4,0,3,.34,6,6)
 wall(-4,0,14.5,.34,6,11)
 wall(-4,3.35,7.5,.34,2.65,3)
 for(const z of [6,9]){
  box(-4,1.68,z,.54,3.36,.23,walnut)
  box(-3.7,1.66,z,.06,3.32,.07,brass)
 }
 box(-4,3.43,7.5,.64,.22,3.55,walnut)
 for(const side of both){
  for(const [z,d] of side<0?[[3,6],[14.5,11]]:[[10,20]]){
   box(side*3.79,.68,z,.11,1.36,d,walnut)
   for(const y of [.11,1.35,5.56])box(side*3.69,y,z,.19,.13,d,y===5.56?stone:brass)
  }
 }
 // Recessed bronze nameplates face the approach and the corridor.
 const signs=[]
 function plaque(text,x,y,z,angle,w){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=120
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#2e2520';ctx.fillRect(0,0,768,120)
  ctx.strokeStyle='#b18c52';ctx.lineWidth=5;ctx.strokeRect(6,6,756,108)
  ctx.fillStyle='#ffe5ac';ctx.font='bold 56px Georgia,serif';ctx.textAlign='center'
  ctx.fillText(text,384,80,726)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(w,w/6.4),new T.MeshBasicMaterial({map}))
  sign.position.set(x,y,z+inset);sign.rotation.y=angle
  sign.userData.detailTier=1;root.add(sign);signs.push(sign)
 }
 plaque('MORRISON LIBRARY',-3.65,3.83,7.5,Math.PI/2,3.2)
 plaque('NORTH READING ROOM',0,4.2,23.49,Math.PI,3.9)
 zone('Morrison lounge')
 slab(-17,0,10,26,19,0xb99571)
 wall(-30,0,10,.28,6,19,walnut)
 for(const z of [.5,19.5])wall(-17,0,z,26,6,.3,walnut)
 // Line the recessed cases with pilasters, brass rails and a continuous cornice.
 const bindings=[0x533028,0x784837,0x37443a,0xb27943,0x3e3435,0x6a2421]
 for(const side of both){
  const z=10+side*9.15
  for(let i=0;i<8;i++){
   const x=-5.75-3.18*i
   box(x,2.9,z,3.16,5.8,.43,dark)
   if(side===1&&i===3)continue
   for(let j=0;j<9;j++){
    box(x,.46+j*.46,z-side*.27,3.16,.07,.48,oak)
    for(let k=0;k<17;k++){
     const h=.27+((j*7+k*3+i)%5)*.03
     const u=x-1.4+k*.175
     box(u,.49+j*.46+h/2,z-side*.39,.157,h,.21,bindings[(i+j*3+k*5)%6])
     if(k%3===0)box(u,.59+j*.46,z-side*.507,.15,.022,.02,linen)
    }
   }
   for(let j=-6;j<=6;j++)box(x+j*.22,4.69,z-side*.49,.054,.7,.07,oak)
   box(x,5.04,z-side*.48,3.18,.08,.14,brass)
  }
  for(let j=0;j<=8;j++){
   const x=-4.18-j*3.18
   box(x,2.9,z-side*.43,.32,5.8,.38,walnut)
   for(const y of [.21,4.22,5.58])box(x,y,z-side*.43,.48,.16,.49,oak)
  }
  wall(-17,0,z-side*.25,25.4,.43,.76,walnut)
  box(-17,5.66,z-side*.34,25.6,.3,.9,oak)
 }
 // Fireplace on the bookcase wall.
 wall(-15.29,0,18.63,3.1,4.26,.95,walnut)
 box(-15.29,1.34,18.05,2.72,2.68,.38,stone)
 box(-15.29,1.04,17.84,1.94,2.08,.06,0x251e1a)
 box(-15.29,2.71,17.96,3.35,.18,.65,oak)
 for(let j=0;j<12;j++)box(-16.14+j*.155,.31,17.76,.04,.62,.06,iron)
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){
  const x=-5.72-i*3.2,z=2.05+j*3.15
  box(x,5.75,z,3.15,.11,3.1,linen)
  box(x,5.68,z,2.83,.065,2.78,cream)
  box(x,5.63,z,.58,.08,.58,brass)
 }
 function chair(x,z,dir,col,w=1.22){
  blocks.push([x,0,z,w,1.02,1.16])
  box(x,.24,z,w,.29,1.05,walnut)
  box(x,.48,z,w-.1,.27,1.07,col)
  box(x,.83,z+.46*dir,w,.88,.29,col,cube,dir*.12)
  for(const s of both){
   box(x+s*(w/2-.1),.58,z,.22,.52,1.08,col)
   box(x+s*(w/2-.1),.83,z,.26,1.12,.22,col,round,Math.PI/2)
   for(const d of both)box(x+s*(w/2-.16),.1,z+d*.4,.1,.2,.1,dark)
  }
 }
 for(const x of [-10,-19,-26]){
  box(x,.014,11,6,.026,8,claret)
  for(const s of both){
   box(x+s*2.74,.031,11,.12,.012,7.6,linen)
   box(x,.031,11+s*3.73,5.52,.012,.12,linen)
   for(let k=-5;k<=5;k++)box(x+s*2.48,.032,11+k*.62,.22,.014,.22,0xc39859)
   chair(x+s*1.4,9,-1,s>0?velvet:claret)
   const a=x+s*2.38
   box(a,.11,13,.51,.13,.51,brass,round)
   box(a,1.03,13,.064,2,.064,brass,round)
   box(a,1.84,13,.82,.53,.82,light,bell)
  }
  chair(x,13.24,1,x===-19?0x475746:velvet,2.9)
  wall(x,0,11,2,.48,1,walnut)
  box(x,.49,11,2.2,.09,1.14,oak)
  box(x+.35,.57,11,.44,.07,.31,cream)
  box(x,4.96,10,.075,1.7,.075,brass,round)
  box(x,4.08,10,1.15,.19,1.15,brass,round)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,u=x+.56*Math.cos(a),v=10+.56*Math.sin(a)
   box(u,4.24,v,.065,.36,.065,brass,round)
   box(u,4.5,v,.16,.28,.16,light,ball)
  }
 }
 zone('Brown Gallery and split stair')
 wall(0,0,32.2,42,12,.4)
 for(const side of both){
  box(side*6,2.98,26,7.98,5.96,3.99,stone)
  box(side*12,2.88,25.98,4,5.76,3.96,stone)
  box(side*6,4,27.96,8,.32,.27,brass,cube,0,side*.464)
 }
 for(const s of both){wall(s*2.15,0,26,.26,5.7,4);wall(s*14,0,29,.32,6,6);wall(s*12,0,19.97,16,5.8,.28)}
 for(const s of both){
  wall(s*10.8,0,24,18.4,5.8,.25)
  wall(s*20,0,22,.3,6,4)
  for(let i=0;i<24;i++){
   const x=s*(2+(i+.5)/3),y=2+(i+1)/6
   slab(x,y,30,1/3+.005,3.98)
   box(x,y+.53,28.12,.07,1,.07,brass)
   box(x,y+1,28.12,.42,.09,.12,dark,cube,0,s*.464)
  }
  slab(s*12,6,29,4,6)
  wall(s*14,6,29,.24,6,6)
  wall(s*5,6,26,10,6,.24)
 }
 for(let i=0;i<12;i++)slab(0,(i+1)/6,24+(i+.5)/3,4,.34)
 slab(0,2,30,4,4)
 slab(0,6,22,42,8);slab(0,12,25,42,14,cream)
 for(const s of both){
  wall(s*21,6,22,.28,6,8)
  wall(s*17.5,6,26,7,6,.3)
  for(let j=0;j<4;j++){
   const x=s*(3+j*5)
   box(x,11.36,22,1.2,.52,1.2,light,ball)
   box(x,11.84,22,.35,.32,8,stone)
  }
 }
 // Close the gap above the split stairs and the vault spring lines.
 for(const s of both){
  wall(s*12,10.5,26,4,1.5,.24)
  box(0,16.45,9+s*8.85,68,1.1,.44,cream)
 }
 zone('North Reading Room')
 slab(0,6,9,68,18,0xb99571)
 for(const s of both){
  wall(s*9.5,6,18,15,10,.45)
  wall(s*26.5,6,18,15,10,.45)
  for(const x of [2,17,19])box(x*s,8.65,17.65,.4,5.3,.49,stone)
  for(const x of [0,18])box(x*s,11.1,17.64,x?3:5,.42,.64,stone)
 }
 for(const x of [-18,0,18])wall(x,11,18,x?2:4,5,.45)
 wall(0,6,0,68,3,.42)
 for(let i=-6;i<=6;i++){
  if(!i)continue
  const cx=i*5
  wall(cx,9,0,1.46,7,.68)
  box(cx,12.5,-.63,.94,7,.94,cream,round)
  for(const y of [9,15.7])box(cx,y,-.63,1.26,.48,1.26,stone,round)
  for(const z of [.38,17.71]){
   box(cx,12.4,z,.64,6.3,.08,brass)
   box(cx,12.4,z,.53,6.11,.1,cream)
   for(const y of [9.68,15.15])box(cx,y,z+(z<1?.09:-.09),.4,.4,.06,brass,ball)
  }
 }
 for(const s of both){
  wall(32.85*s,9,0,2.3,7,.5)
  for(let i=0;i<5;i++){
   const x=s*(7.5+5*i)
   box(x,12.5,0,3.56,7,.12,sky)
   for(const j of [-1,1])box(x+j*.59,12.5,0,.067,7,.25,iron)
   for(const y of [11.3,13.64])box(x,y,0,3.6,.08,.25,iron)
  }
  box(1.7*s,12.5,0,.35,7,.6,cream,round)
  wall(s*34,6,9,.5,3,18)
  for(const z of [2.5,15.5])wall(s*34,9,z,.5,7,5)
  for(const z of [2.5,15.5]){
   box(s*34,18.5,z,.52,5,5.02,cream)
   for(const dz of [-1.72,1.72])box(s*33.66,12.45,z+dz,.19,6,.16,brass)
   for(const y of [9.48,15.42])box(s*33.66,y,z,.19,.16,3.55,brass)
  }
  for(let i=0;i<40;i++){
   const z=-3.9+i*.2,top=15+Math.sqrt(16-z*z)
   box(s*34,(9+top)/2,z+9,.12,top-9,.201,sky)
   box(s*34,(top+21)/2,z+9,.43,21-top,.205,cream)
  }
  for(let j=-2;j<=2;j++)box(34*s,13.7,9+j*1.5,.23,9.4,.074,iron)
  for(let j=1;j<=4;j++)box(34*s,9+j*1.6,9,.25,.08,8,iron)
  blocks.push([34*s,6,9,.45,10,18])
 }
 box(0,12.5,0,8.55,7,.12,sky)
 for(let j=-2;j<=2;j++)box(j*1.42,12.5,0,.08,7,.18,iron)
 for(const y of [11.3,13.64])box(0,y,0,8.6,.08,.18,iron)
 blocks.push([0,6,0,68,10,.4])
 for(const z of [0,18])for(let i=0;i<4;i++)box(0,15.55+i*.16,z,68,.15,.66+i*.18,i%2?brass:dark)
 // Painted clock surround facing the long desks
 for(let i=0;i<23;i++){
  const a=Math.PI*i/22
  box(1.88*Math.cos(a),11.25+1.88*Math.sin(a),17.6,.21,.31,.42,0x827563,cube,0,a)
 }
 box(0,12.15,17.54,1.36,.21,1.36,brass,round,Math.PI/2)
 box(0,12.15,17.4,1.15,.12,1.15,cream,round,Math.PI/2)
 box(.18,12.24,17.3,.51,.045,.05,iron,cube,0,.48);box(-.09,12.31,17.3,.06,.45,.05,iron,cube,0,.58)

 zone('vault')
 // Three shallow segmental vaults. Tile tangent follows dz/dy.
 for(let k=-10;k<=10;k++){
  const a=k*.085, y=9+11.65*Math.cos(a),z=9+11.65*Math.sin(a)
  const tile=(x,r,w,h,d,c)=>box(x,y+r*Math.cos(a),z+r*Math.sin(a),w,h,d,c,cube,a)
  for(const center of [-22,0,22]){
   for(let j=-10;j<=10;j++){
    const x=center+j, lantern=Math.abs(k)<=2&&Math.abs(j)<=4
    tile(x,0,1.01,.18,1.02,cream)
    tile(x,-.1,.82,.06,.82,lantern?brass:0xad9574)
    tile(x,-.14,.75,.035,.75,lantern?light:cream)
    if(!lantern){
     tile(x,-.18,.26,.05,.26,brass)
     tile(x,-.21,.13,.04,.13,dark)
    }
   }
  }
  for(const x of [-33.3,-11,11,33.3])tile(x,-.06,1.61,.63,1.04,cream)
 }
 zone('reference shelves')
 const spines=[0x883c30,0x2d5348,0x3c5266,0x815c39,0xb29158,0x542b26]
 for(const s of both){
  wall(s*33.52,6,9,.58,2.7,17.6,dark)
  for(let j=0;j<6;j++){
   box(s*33.45,6.1+j*.43,9,.74,.052,17.6,oak)
   for(let n=0;n<102;n++)box(s*33.18,6.3+j*.43,.41+n*.17,.15,.32,.153,spines[(n*7+j*j)%6])
  }
 }
 for(const z of [.57,17.45])for(let i=-16;i<=16;i++){
  if(z>9&&(Math.abs(i)<=1||Math.abs(i)===9))continue
  const x=i*2,dir=z<9?1:-1
  wall(x,6,z,2,2.62,.55,dark)
  box(x,8.66,z,2,.12,.87,brass)
  for(let j=0;j<6;j++){
   box(x,6.09+j*.416,z,2,.056,.72,oak)
   for(let b=0;b<12;b++){
    const h=.28+.035*((j+b)%3)
    box(x-.866+b*.157,6.12+j*.416+h/2,z+dir*.31,.14,h,.094,spines[Math.abs(i*7+b*5+j*j)%6])
   }
  }
 }
 for(const s of both)for(let j=-7;j<=7;j++){
  const x=j*4,z=9+s*3.8
  zone('desks/'+s+'/'+j)
  // Leave sightlines and a cross aisle below each entrance.
  if(!j)continue
  blocks.push([x,6,z,2.65,1.15,5.65])
  box(x,6.79,z,1.57,.13,5.55,oak)
  box(x,6.7,z,1.46,.09,5.43,dark)
  for(const t of both){
   for(const u of both){
    box(x+u*.56,6.34,z+t*2.43,.17,.68,.17,oak)
    box(x+u*.56,6.09,z+t*2.43,.23,.18,.23,dark)
   }
   for(let n=-2;n<=2;n++){
    const X=x+t*1.04,Z=z+n
    box(X,6.47,Z,.49,.077,.52,oak)
    for(const u of both)for(const v of both)box(X+.19*u,6.23,Z+v*.2,.051,.46,.051,dark)
    box(X+t*.22,6.7,Z,.061,.46,.18,oak,cube,0,-t*.12)
    box(X+t*.25,6.94,Z,.076,.112,.55,oak)
   }
  }
  for(const d of [-1.74,0,1.74]){
   box(x,6.91,z+d,.28,.11,.28,iron,round)
   box(x,7.2,z+d,.052,.58,.052,brass,round)
   box(x,7.46,z+d,.62,.046,.052,brass)
   box(x,7.52,z+d,.09,.14,.09,brass,ball)
   for(const t of both){
    box(x+t*.275,7.35,z+d,.26,.21,.26,brass,bell)
    box(x+t*.275,7.245,z+d,.235,.031,.235,light,round)
   }
  }
  if(j%2)for(const t of both)box(x+.37,6.896,z+.66+t*.15,.42,.045,.31,0xffedc5,cube,-t*.14)
  if(j%3===0){box(x-.51,6.87,z-1,.32,.028,.4,iron);box(x-.36,7.01,z-1,.025,.29,.4,iron,cube,0,-.24)}
 }
 for(const {g,mat,items} of batches.values()){
  const mesh=new T.InstancedMesh(g,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.userData.ids=items.map(row=>row[2]);mesh.userData.detailTier=1;mesh.receiveShadow=true;root.add(mesh)
 }

 const store=createStore()
 function solid(x,y,z,w,h,d){
  const [a,b]=site(-z-inset,x*width)
  store.add(obstacle(origin.x+a,origin.z+b,d/2,w*width/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}))
 }
 for(const bounds of blocks)solid(...bounds)
 // Separate the two side flights from the first run and the upper gallery.
 for(const s of both){
  solid(s*6,0,28,8,7,.24)
  solid(s*12,0,26,4,5.75,.2)
  solid(s*14,0,27,.2,12,2)
 }
 // The first flight rises two metres, then turns either way to the stacks.
 // Resolve the overlapping floors from the player's current height.
 function floorAt(u,v,y){
  const z=-u-inset,x=Math.abs(v/width)
  if(z>=28)return floor+Math.min(6,2+Math.max(0,x-2)*.5)
  if(y>base+4)return floor+6
  return floor+Math.max(0,z-24)*.5
 }
 return {group:root,floor,store,solids:createSolids([store]),floorAt,
  dispose(){
   root.removeFromParent()
   for(const sign of signs){sign.removeFromParent();sign.geometry.dispose();sign.material.map.dispose();sign.material.dispose()}
   for(const child of root.children){child.dispose();child.material.dispose()}
   for(const geo of [cube,round,bell,ball])geo.dispose()
   for(const map of maps.values())map.dispose()
   store.clear()
  }}
}
