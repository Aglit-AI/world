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
  tile(cx,(lo+y)/2,(end+z)/2,w,y-lo,end-z)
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
    if(p.entrances?.some(e=>e.dir===s&&Math.abs(e.v-Z)<2.15+d*.36&&
        y0-S*.29<e.grade+3.25&&y0+S*.29>e.grade))continue
    box(X+s*.04,y0,Z,.15,S*.57,d*.72,glass)
    if(!compact){
     box(X+s*.12,y0,Z,.087,S*.57,.074,bronze)
     box(X+s*.14,y0-S*.29,Z,.3,.12,d*.79,edge)
    }
   }
   box(X+s*.063,y-.17,(z+end)/2,.17,.24,end-z,edge)
  }
 }
 const [a,b,l,r,top]=p.penthouse
 tile((a+b)/2,(H+top)/2,(l+r)/2,b-a,top-H,r-l)
 box((a+b)/2,top,(l+r)/2,b-a+.4,.2,r-l+.45,roof)
 box((a+b)/2,top-.23,r+.06,b-a,.26,.22,edge)
 for(let i=0;i<3;i++)box((a+b)/2,top-1.23+i*.31,r+.09,(b-a)*.81,.17,.18,edge)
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
 // Fit double glass doors to each sampled grade. The frame, hardware,
 // finish and sign are illustrative, batched with the existing trim.
 if(p.entrances){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#193f44';ctx.fillRect(0,0,512,128)
  ctx.font='bold 41px sans-serif';ctx.fillStyle='#fff2ce';ctx.textAlign='center'
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map})
  for(const {u,v,dir,grade,level} of p.entrances){
   const part=(a,h,out,width,height,depth,color)=>box(u+dir*out,grade+h,v+a,depth,height,width,color)
   part(0,1.45,.155,4.3,3.5,.34,0x253d3f)
   part(0,1.42,.346,4.1,2.85,.06,0x71949c)
   for(const side of [-1,1]){
    part(1.97*side,1.4,.398,.13,2.85,.17,bronze)
    part(.57*side,1.22,.409,1.13,2.46,.14,0x243939)
    part(.57*side,1.36,.498,1.01,2.05,.074,0x3e6470)
    part(.57*side,1.02,.56,1.03,.088,.085,cap)
    part(.14*side,1.05,.613,.047,.59,.06,0xe9cf89)
    part(1.52*side,2.48,.431,.78,.08,.1,bronze)
   }
   part(0,2.52,.445,3.98,.095,.18,bronze)
   part(0,3.18,.53,4.48,.13,1.05,edge)
   part(0,3.10,.83,3.87,.055,.14,0xffe1a0)
   const row=level-3
   ctx.fillText('SODA HALL    ·    '+level,256,47+row*64)
   const geo=new T.PlaneGeometry(3.65,.46),uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)+1-row)/2)
   const sign=new T.Mesh(geo,material)
   sign.position.set(u+dir*.46,grade+2.81,v)
   sign.rotation.y=dir*Math.PI/2
   scene.add(sign)
  }
 }
 const data=new Uint8Array(128*128*4)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const k=i+128*j,V=(i%16===0||j%16===0)?-19:Math.sin(Math.floor(i/16)*41+Math.floor(j/16)*83)*6
  data.set([114+V,143+V,142+V,255],4*k)
 }
 const map=new T.DataTexture(data,128,128);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(skin,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.computeVertexNormals()
 const stone=new T.Mesh(shell,new T.MeshStandardMaterial({map,roughness:.87}))
 const details=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.73}),trim.length)
 const matrix=new T.Matrix4(),color=new T.Color()
 trim.forEach(([x,y,z,w,h,d,c],i)=>{details.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));details.setColorAt(i,color.set(c))})
 for(const mesh of [stone,details]){mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 unit.dispose()
 return scene
}
