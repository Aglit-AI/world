import {sodaBands} from '../visits/engineeringHearst.js';
import {sodaArrival,sodaRooms,lobbyCut} from './sodaArrival.js';
// Surveyed roof plates and penthouse. Gallery openings and the cladding are estimates.
export function arcade(T,p,compact=false){
 const scene=new T.Group(),trim=[],skin=[],uv=[],unit=new T.BoxGeometry().toNonIndexed()
 const {cx,width:w,front:f,eave:E,arcadeDepth:D,floorSpacing:S,bays:n,levels}=p
 const footing=-Math.max(2.4,p.depth||0);
 const left=cx-w/2,right=cx+w/2,end=f-D,H=levels.at(-1)[1]
 // Front in the comparison camera is +Z. A spectral scan over the upper wall
 // found one strong opening per two lower bays. The lit sill marks their base.
 const arches=Math.round(n/2),spanX=w/arches,base=H-S*1.82,deck=base-.54
 const glass=0x243842,bronze=0x614033,edge=0x52696a,cap=0xa2afa9,roof=0xe6eaf0
 function collect(g,x,y,z,a=1,b=1,c=1){
  const pos=g.attributes.position,n=g.attributes.normal
  for(let i=0;i<pos.count;i++){
   const X=x+pos.getX(i)*a,Y=y+pos.getY(i)*b,Z=z+pos.getZ(i)*c
   skin.push(X,Y,Z)
   uv.push((Math.abs(n.getX(i))>.65?Z:X)/2.8,(Math.abs(n.getY(i))>.65?Z:Y)/2.8)
  }
 }
 function tile(x,y,z,a,b,d){collect(unit,x,y,z,a,b,d)}
 function box(x,y,z,a,b,d,col){trim.push([x,y,z,a,b,d,col])}
 const pitch=w/n
 // Low wing, followed by progressively set-back plates with clean, level caps.
 for(let k=0;k<levels.length;k++){
  const [z,y]=levels[k],lo=k?levels[k-1][1]:footing
  if(k===0&&p.entrances){
   // Match the physical lobby returns, not just the two narrow porticos.
   // West entry advances along +X. East retains its full eight-metre recess.
   // sodaArrival owns the soffits over the openings and the interior contacts.
   const station=p.entrances[0].v,north=station-1.94,south=station+1.94
   const near=left+lobbyCut.start,far=left+lobbyCut.depth
   const a=station+lobbyCut.north,b=station+lobbyCut.south
   const block=(x0,x1,v0,v1)=>tile((x0+x1)/2,(lo+y)/2,(v0+v1)/2,x1-x0,y-lo,v1-v0)
   block(left,right,z,a)
   block(left,right,b,end)
   for(const [v0,v1] of [[a,north],[south,b]]){
    block(left,near,v0,v1)
    block(far,right,v0,v1)
   }
   block(far,right-8,north,south)
  }else tile(cx,(lo+y)/2,(end+z)/2,w,y-lo,end-z)
  box(cx,y-.07,(end+z)/2,w+.18,.17,end-z+.1,roof)
  tile(cx,y+.27,z+.11,w,.63,.22)
  box(cx,y+.62,z+.11,w+.13,.095,.34,edge)
  const y0=y-S*.52
  for(let j=0;j<n;j++){
   const x=left+pitch*(j+.5)
   box(x,y0,z-.034,pitch*.77,S*.52,.102,glass)
   if(!compact)box(x,y0,z-.094,.075,S*.53,.064,bronze)
  }
  for(const s of [-1,1]){
   const X=cx+s*w/2
   const m=Math.round((end-z)/pitch),d=(end-z)/m
   for(let i=0;i<m;i++){
    const Z=z+d*(i+.5)
    if(p.entrances?.some(e=>e.dir===s&&Math.abs(e.v-Z)<2.03+d*.39&&
        y0-S*.23<e.grade+3.25&&y0+S*.29>e.grade))continue
    box(X+s*.04,y0,Z,.15,S*.46,d*.72,glass)
    if(!compact){
     box(X+s*.12,y0,Z,.087,S*.46,.074,0x203239)
     box(X+s*.14,y0-S*.23,Z,.3,.12,d*.79,edge)
    }
   }
   box(X+s*.02,y-.17,(z+end)/2,.06,.34,end-z,cap)
   box(X+s*.022,y-.416,(z+end)/2,.064,.15,end-z,0x5b3537)
  }
 }
 const [a,b,l,r,top]=p.penthouse
 tile((a+b)/2,(H+top)/2,(l+r)/2,b-a,top-H,r-l)
 box((a+b)/2,top,(l+r)/2,b-a+.4,.2,r-l+.45,roof)
 box((a+b)/2,top-.23,r+.06,b-a,.26,.22,edge)
 for(let i=0;i<3;i++)box((a+b)/2,top-1.23+i*.31,r+.09,(b-a)*.81,.17,.18,edge)
 // Metal cap rail and open stanchions above the five tiled arches.
 box(cx,E+.90,f-.32,w,.05,.05,edge)
 box(cx,E+.49,f-.32,w,.04,.04,edge)
 for(let j=0;j<=20;j++)box(left+j*w/20,E+.48,f-.32,.052,.86,.05,edge)
 box(cx,E-.68,f+.016,w,.12,.048,0x663a3a)
 // Keep the light exterior distinct from the deeply shaded recessed corridor.
 tile(cx,(deck+footing)/2,(f+end)/2,w,deck-footing,D)
 box(cx,deck+.028,f-D*.5,w+.18,.15,D+.17,cap)
 box(cx,(H+deck)/2,end+.04,w-.12,H-deck,.066,0x1d2d34)
 box(cx,(H+E)/2,end+.04,w-.12,E-H,.066,0x19292d)
 for(let j=0;j<n;j++){
  const x=left+(j+.5)*pitch
  if(j!==Math.floor(n/2)&&j!==Math.floor(n/2)-1){
   for(const y of [deck-S*.62,deck-S*1.73]){
    box(x,y,f+.043,pitch*.69,S*.56,.13,glass)
    box(x,y-S*.288,f+.13,pitch*.74,.12,.37,bronze)
    if(!compact)box(x,y,f+.132,.105,S*.56,.08,bronze)
   }
  }
  box(x,deck+S*.82,end+.14,pitch*.74,S*1.17,.14,0x304550)
  if(!compact)box(x,deck+S*.82,end+.24,.09,S*1.19,.08,0x172b35)
 }
 const rad=spanX*.395,spring=E-1.19-rad
 function gallery(L,num,x,z,yaw){
  const shape=new T.Shape()
  shape.moveTo(0,deck);shape.lineTo(0,E);shape.lineTo(L,E);shape.lineTo(L,deck);shape.closePath()
  for(let i=0;i<num;i++){
   const X=(i+.5)*L/num,B=Math.min(rad,L/num*.39)
   const path=new T.Path()
   path.moveTo(X-B,base);path.lineTo(X+B,base);path.lineTo(X+B,spring)
   path.absarc(X,spring,B,0,Math.PI,false);path.lineTo(X-B,base)
   shape.holes.push(path)
  }
  const g=new T.ExtrudeGeometry(shape,{depth:.53,bevelEnabled:false,curveSegments:compact?4:10})
  g.rotateY(yaw);collect(g,x,0,z);g.dispose()
 }
 gallery(w,arches,left,f-.53,0)
 for(const s of [-1,1]){
  gallery(D-.53,Math.max(1,Math.round(D/spanX)),cx+s*(w/2-.53),s<0?end:f-.53,s*Math.PI/2)
  box(cx+s*(w/2-.22),E+.04,f-D*.5,.64,.17,D,bronze)
 }
 box(cx,E+.04,f-.23,w+.19,.17,.74,edge)
 box(cx,base-.07,f-.23,w,.17,.94,roof)
 // The plaza exposes another storey below Le Roy. The south return
 // retains the earlier gallery structure. Blinds vary by window bay.
 const west=p.entrances?.find(e=>e.dir===-1)
 if(west){
  const {u,v,grade}=west
  for(let j=-3;j<=6;j++){
   if(!j)continue
   const z=v+j*3.84,y=grade+2.07
   box(u-.028,y,z,.106,1.77,2.62,glass)
   box(u-.096,y,z,.06,1.78,.073,0x243434)
   box(u-.09,y-.93,z,.21,.1,2.76,edge)
   if(!compact)for(let i=0;i<6+(j+3)%5;i++){
    box(u-.087,y+.82-i*.098,z,.01,.077,2.51,0x879b96)
   }
  }
 }
 // Le Roy projecting bay and soffit, above the recessed passage.
 const east=p.entrances?.find(e=>e.dir===1)
 if(east){
  const {u,v}=east,h=levels[0][1]
  box(u+.37,h+.04,v,.75,.49,5.06,cap)
  box(u+.38,h-.21,v,.77,.12,5.08,0x573638)
  box(u+.39,h+3.58,v,.78,.27,5.07,edge)
  const bayGlass=new T.MeshStandardMaterial({color:0x699eae,opacity:.39,transparent:true,side:T.DoubleSide,depthWrite:false})
  const pane=(x,z,width,yaw)=>{
   const m=new T.Mesh(new T.PlaneGeometry(width,3.17),bayGlass)
   m.position.set(x,h+1.86,z);m.rotation.y=yaw;m.userData.glass=true;scene.add(m)
  }
  pane(u+.72,v,4.96,Math.PI/2)
  for(const side of [-1,1]){
   pane(u+.36,v+side*2.48,.72,0)
   box(u+.76,h+1.86,v+side*2.46,.09,3.19,.095,0x202c32)
  }
  box(u+.76,h+1.86,v,.09,3.19,.095,0x202c32)
 }
 // The pale roof strip is a single watertight extrusion. Its five roof lights
 // cut through to the gallery and are visible from overhead and below.
 const lid=new T.Shape()
 lid.moveTo(left,-f+.35);lid.lineTo(right,-f+.35)
 lid.lineTo(right,-end);lid.lineTo(left,-end);lid.closePath()
 const rz=f-D*.595,rr=Math.min(D,spanX)*.205
 for(let j=0;j<arches;j++){
  const hole=new T.Path()
  hole.absarc(left+(j+.40)*spanX,-rz,rr,0,Math.PI*2,true)
  lid.holes.push(hole)
 }
 const leaf=new T.ExtrudeGeometry(lid,{depth:.44,bevelEnabled:false,curveSegments:compact?8:16})
 leaf.rotateX(-Math.PI/2);leaf.translate(0,E-.39,0)
 const cover=new T.Mesh(leaf,new T.MeshStandardMaterial({color:roof,roughness:.82}))
 cover.castShadow=cover.receiveShadow=true;scene.add(cover)
 const span=pitch*2
 box(cx,deck*.4,f+.08,span,deck*1.18,.18,glass)
 for(let i=-3;i<=3;i++)box(cx+span*i/6,deck*.4,f+.21,.11,deck*1.2,.23,bronze)
 for(const side of [-1,1]){
  const low=p.postBases?.[side<0?0:1]??-1.58
  box(cx+side*span*.55,(low+4.36)/2,f+3.26,.32,4.36-low,.32,bronze)
  box(cx+side*span*.55,4.33,f+1.86,.25,.42,4,bronze)
 }
 for(let i=0;i<n;i++)box(cx,4.62,f+.3+i*.38,span*1.21,.22,.13,bronze)
 if(p.entrances)sodaRooms.set(p,sodaArrival(T,scene,p,box,tile))
 sodaBands(box,p,deck)
 const data=new Uint8Array(128*128*4)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const k=i+128*j,V=(i%16===0||j%16===0)?18:Math.sin(Math.floor(i/16)*41+Math.floor(j/16)*83)*16+Math.cos(Math.floor(i/16)*13+Math.floor(j/16)*5)*9
  data.set([124+V,147+V,142+V,255],4*k)
 }
 const map=new T.DataTexture(data,128,128);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(skin,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.computeVertexNormals()
 const stone=new T.Mesh(shell,new T.MeshStandardMaterial({map,roughness:.54}))
 const details=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.73}),trim.length)
 const matrix=new T.Matrix4(),color=new T.Color()
 trim.forEach(([x,y,z,w,h,d,c],i)=>{details.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));details.setColorAt(i,color.set(c))})
 for(const mesh of [stone,details]){mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 unit.dispose()
 return scene
}
