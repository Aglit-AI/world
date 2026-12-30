// Opera-house family. The footprint, faceted drums, stage, heights and dome
// envelopes are mapped. Decoration and capitals are an architectural interpretation.
// Photographic references for the central inscription, gilded groups and busts:
// https://www.lelivrescolaire.fr/page/31292148  https://www.paristickets.com/opera-garnier/
// Seven arcades and sixteen columns: https://ekladata.com/TrsQu0v3PbL4dehzkxfFOrLYRj4/livret-visite-e-alais-arnier.pdf
export function opera(T,p,coarse=false){
 const parts=p.parts,domes=parts.filter(v=>v.s==='dome').sort((a,b)=>b.b[2]-a.b[2])
 const stage=parts.find(v=>v.s==='gabled'),house=parts.find(v=>v.m==='metal'&&v.p&&!v.s)
 const foot=parts.filter(v=>v.p&&!v.s&&!v.m).sort((a,b)=>b.b[2]-a.b[2])[0]
 if(!stage||!house||!domes.length||!foot)throw Error('Missing opera-house masses')
 const {PI,sin,cos}=Math,tau=PI*2,up=new T.Vector3(0,1,0),V=(...v)=>new T.Vector3(...v)
 const axis=PI/2-house.b[4],basis=[sin(axis),cos(axis)]
 const yaw=axis+((domes[0].b[0]-stage.b[0])*basis[0]+(domes[0].b[1]-stage.b[1])*basis[1]<0?PI:0)
 const local=([x,z])=>[x*cos(yaw)-z*sin(yaw),x*sin(yaw)+z*cos(yaw)]
 const boundary=house.p.map(local),front=Math.max(...boundary.map(a=>a[1]))
 const mouth=boundary.filter(v=>v[1]>front-house.b[3]*.06).sort((a,b)=>a[0]-b[0])
 const left=mouth[0][0],right=mouth.at(-1)[0],W=right-left,C=(left+right)/2
 const inner=mouth.slice(1,-1),L=inner.length?inner.at(-1)[0]-inner[0][0]:W*.59
 const F=inner.length?Math.min(...inner.map(v=>v[1])):front-.02*W
 const H=house.y[1],body=H-(house.h||H*.12),main=foot.y[1],entrance=main*.355,attic=main*.829
 const group=new T.Group();group.rotation.y=yaw;group.name=p.title||'Opera house'
 const sand=0xc3ac8f,stone=0xe5d4b9,ivory=0xffecd1,warm=0xdac2a3,shadow=0x806552
 const gray=0x687075,light=0x91a6ac,dark=0x242d34,slate=0x46525d,verdigris=0x4a817b
 const bronze=0x755033,red=0x793f34,gold=0xf7b547,sun=0xffd76a,amber=0xba7023
 const batches=new Map(),solid=[],colors=[],color=new T.Color()
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,coarse?7:12)
 const post=new T.CylinderGeometry(.79,1,1,coarse?8:14),ball=new T.IcosahedronGeometry(1,coarse?0:1)
 const flat=new T.CylinderGeometry(1,1,1,coarse?10:22),spike=new T.ConeGeometry(1,1,7)
 let ox=0,oz=0,angle=0
 function basisAt(x=0,z=0,a=0){ox=x;oz=z;angle=a}
 function at(x,y,z){return V(ox+x*cos(angle)+z*sin(angle),y,oz+z*cos(angle)-x*sin(angle))}
 function put(geo,x,y,z,w,h,d,c,q){
  if(Math.min(w,h,d)<=0)return
  const rot=new T.Quaternion().setFromAxisAngle(up,angle)
  if(q)rot.multiply(q)
  const matrix=new T.Matrix4().compose(at(x,y,z),rot,V(w,h,d))
  if(!batches.has(geo))batches.set(geo,[])
  batches.get(geo).push([matrix,c])
 }
 const box=(x,y,z,w,h,d,c)=>put(cube,x,y,z,w,h,d,c)
 const orb=(x,y,z,w,h,d,c)=>put(ball,x,y,z,w,h,d,c)
 const rod=(x,y,z,r,h,c)=>put(cyl,x,y,z,r,h,r,c)
 const faceQ=new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2)
 const medallion=(x,y,z,r,c)=>put(flat,x,y,z,r,.19,r,c,faceQ)
 function beam(a,b,w,c,d=w){
  const ray=V(...b).sub(V(...a)),len=ray.length()
  if(len>.0001)put(cube,...a.map((n,i)=>(b[i]+n)*.5),w,len,d,c,new T.Quaternion().setFromUnitVectors(up,ray.normalize()))
 }
 function merge(geo,c){
  const pos=geo.attributes.position,idx=geo.index
  color.set(c)
  for(let i=0;i<(idx?.count||pos.count);i++){
   const j=idx?idx.getX(i):i
   solid.push(pos.getX(j),pos.getY(j),pos.getZ(j));colors.push(color.r,color.g,color.b)
  }
  geo.dispose()
 }
 function prism(r,a,b,c){
  if(b<=a+.01)return
  const outline=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)))
  merge(new T.ExtrudeGeometry(outline,{depth:b-a,bevelEnabled:false}).rotateX(-PI/2).translate(0,a,0),c)
 }
 function text(label,x,y,z,w,h,fg,bg){
  const canvas=typeof document!=='undefined'?document.createElement('canvas'):null
  if(!canvas)return
  canvas.width=coarse?512:1024;canvas.height=coarse?64:128
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)
  const type=sz=>'bold '+Math.round(sz)+'px Georgia,serif'
  ctx.font=type(canvas.height*.74);ctx.textBaseline='middle'
  const desired=Math.min(1,canvas.width*.88/ctx.measureText(label).width)
  ctx.font=type(canvas.height*.74*desired)
  const gap=(canvas.width*.96-ctx.measureText(label).width)/(label.length-1)
  ctx.fillStyle=fg
  let u=canvas.width*.02
  for(const ch of label){ctx.fillText(ch,u,canvas.height*.52);u+=ctx.measureText(ch).width+gap}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  sign.position.copy(at(x,y,z));sign.rotation.y=angle;group.add(sign)
 }
 function column(x,z,lo,hi,r){
  const h=hi-lo
  box(x,lo+.44,z,r*3,.89,r*3,stone)
  put(post,x,(lo+hi)*.5,z,r,h-1.38,r,ivory)
  rod(x,lo+.98,z,r*1.21,.32,warm)
  rod(x,hi-.94,z,r*1.06,.42,sand)
  box(x,hi-.42,z,r*2.75,.59,r*2.75,ivory)
  if(!coarse){
   for(const side of [-1,1])orb(x+side*r*.78,hi-.72,z+.28,.19,.28,.22,ivory)
   for(let j=-1;j<=1;j++)beam([x+j*r*.53,lo+1.21,z+r*.904],[x+j*r*.41,hi-1.19,z+r*.72],.055,warm)
   rod(x,lo+1.25,z,r*1.11,.12,shadow)
  }
 }
 // Gilded winged groups silhouetted against the sky. Facets read well at distance.
 function statue(x,y,z,k,winged=true){
  const P=(a,b,c)=>[x+a*k,y+b*k,z+c*k]
  const metal=winged?gold:stone,shade=winged?amber:shadow,highlight=winged?sun:ivory
  put(spike,...P(0,1.45,0),k*.98,k*3,k*.62,metal)
  orb(...P(-.05,2.8,.04),k*.56,k*.89,k*.41,metal)
  orb(...P(-.08,3.9,.12),.385*k,.46*k,.4*k,highlight)
  for(const s of [-1,1]){
   beam(P(.24*s,3,.08),P(.89*s,3.21,.16),.25*k,metal)
   beam(P(.89*s,3.21,.16),P(1.45*s,3.45+.83*s,.28),.205*k,highlight)
   orb(...P(1.44*s,3.45+.83*s,.28),.14*k,.19*k,.17*k,metal)
   if(winged){
    for(let j=0;j<(coarse?4:7);j++){
     const t=j/(coarse?3:6)
     beam(P(.32*s,2.48+.45*t,-.19),P((1.43+1.06*t)*s,5.24-2.93*t,-.36),k*.366,t<.35?sun:t<.72?gold:amber,k*.28)
    }
    orb(...P(s*1.08,.66,.1),.8*k,.65*k,.55*k,shade)
    orb(...P(s*1.26,1.34,.19),.35*k,.42*k,.38*k,metal)
   }
  }
 }
 // Keep the measured plan. Pull the inner wall back from the entrance so
 // the loggia and the perforated street-level arcade have real depth.
 const fRing=foot.p.map(local)
 prism(fRing,foot.y[0],main-.41,sand);prism(fRing,main-.41,main,slate)
 const bodyRing=boundary.map(([x,z])=>[x,Math.min(z,F-3.35)])
 prism(bodyRing,house.y[0],body-1.2,warm);prism(bodyRing,body-1.2,body,stone)
 prism(bodyRing,body,H,slate)
 for(const s of [-1,1]){
  const w=(W-L)/2,X=C+s*(L/2+w/2)
  basisAt(X,front)
  box(0,body*.5,-3.2,w,body,6.4,stone)
  box(0,body+.7,-3.17,w+.39,1.42,6.72,warm)
  box(0,H-1.26,-3.24,w*.83,2.43,6.1,slate)
  for(const [y,h,d,c] of [[.4,.78,1.2,sand],[entrance-.39,.43,1.74,shadow],[entrance,.58,2.18,ivory],[attic,.85,2.3,ivory],[main,.75,2.4,ivory],[body,.68,1.9,ivory]]){
   box(0,y,.02,w+.38,h,d,c)
  }
  box(0,entrance*.48,.09,w*.61,entrance*.75,.23,shadow)
  box(0,entrance*.48,.22,w*.46,entrance*.65,.29,dark)
  for(const side of [-1,1]){
   box(side*w*.4,entrance*.46,.26,w*.128,entrance*.9,.9,warm)
   column(side*w*.322,.49,entrance+.19,attic-.1,.56)
   column(side*w*.429,.49,entrance+.19,attic-.1,.53)
   box(side*w*.34,1.11,1.25,2.05,1.75,2.32,stone)
   statue(side*w*.34,1.98,1.42,1.02,false)
  }
  box(0,(attic+entrance)/2,.095,w*.47,attic-entrance-1,.25,shadow)
  box(0,(attic+entrance)/2,.24,w*.35,attic-entrance-2,.25,dark)
  box(0,entrance+1.4,.68,w*.49,1.55,.74,stone)
  medallion(0,attic-2.84,.53,1.75,bronze);medallion(0,attic-2.84,.68,1.46,gold)
  box(0,main+2.43,.16,w*.76,3.6,.38,sand)
  for(let i=-2;i<=2;i++)box(i*w*.134,main+2.48,.38,w*.094,2,.3,ivory)
  text(s<0?'CHOREGRAPHIE':'POESIE LYRIQUE',0,(main+attic)*.5,.48,w*.88,1.26,'#725032','#e5cfab')
  box(0,body+1.53,-1.16,5.23,3.13,4.85,stone)
  box(0,body+3.15,-1.16,5.85,.54,5.21,ivory)
  statue(0,body+3.48,-1.04,1.64)
 }
 basisAt(C,F)
 const n=2*Math.floor(Math.max(1,Math.round(L/5))/2)+1,bay=L/n
 const portico=new T.Shape([[-L/2,0],[L/2,0],[L/2,entrance],[-L/2,entrance]].map(([x,y])=>new T.Vector2(x,y)))
 for(let j=0;j<n;j++){
  const x=(j+.5)*bay-L/2,R=bay*.379,y=entrance-R-1.51
  const path=new T.Path();path.moveTo(x-R,1);path.lineTo(x+R,1);path.lineTo(x+R,y)
  path.absarc(x,y,R,0,PI,false);path.lineTo(x-R,1);portico.holes.push(path)
  box(x,entrance*.5,-2.86,bay*.97,entrance,.27,dark)
  box(x,y*.63,-1.88,.14,y,.27,bronze)
  for(let j=0;j<9;j++){
   const pt=t=>[x+(R+.19)*cos(t*PI/9),y+(R+.19)*sin(t*PI/9),.16]
   beam(pt(j),pt(j+1),.41,j===4?warm:ivory,.37)
  }
  box(x,y+R+.35,.28,.53,.99,.52,stone)
  for(const s of [-1,1])box(x+s*(R+.18),(y+1)*.5,.12,.37,y-1,.33,ivory)
  box(x,(entrance+attic)/2,-2.71,bay+.01,attic-entrance,.28,red)
  box(x,(entrance+attic)*.5,-2.52,bay*.76,attic-entrance-1,.28,dark)
  box(x,entrance+4.9,-2.27,bay*.64,6.4,.25,slate)
  for(const s of [-1,1])rod(x+s*bay*.307,entrance+4.61,-.91,.19,8.84,red)
  medallion(x,attic-2.24,-.73,1.15,bronze)
  medallion(x,attic-2.24,-.58,.99,gold)
  orb(x,attic-2.07,-.41,.44,.61,.38,stone)
  orb(x,attic-2.77,-.41,.76,.31,.26,stone)
  box(x,entrance+1.63,.54,bay+.09,.33,.81,ivory)
  for(let i=-2;i<=2;i++)rod(x+i*bay*.154,entrance+1.02,.51,.105,1.12,stone)
  box(x,main+1.8,-.23,bay-.18,3.32,.82,stone)
  box(x,main+1.88,.27,bay*.69,2.27,.24,shadow)
  medallion(x,main+1.88,.46,.88,sand)
  medallion(x,main+1.88,.58,.67,ivory)
 }
 merge(new T.ExtrudeGeometry(portico,{depth:1.44,bevelEnabled:false,curveSegments:coarse?4:8}).translate(C,0,F-1.44),warm)
 for(let j=0;j<=n;j++){
  const x=j*bay-L/2
  box(x,entrance*.51,.053,1.09,entrance-.33,.85,stone)
  for(const side of [-1,1])column(x+side*.48,.44,entrance,attic,.414)
  box(x,main+1.89,.23,.63,3.77,.82,ivory)
 }
 for(const [y,h,z,d,c] of [[entrance-.54,.44,.35,1.57,shadow],[entrance,.61,-.89,4.82,ivory],[attic-.33,.41,.26,1.6,shadow],[attic,.62,-.9,5.11,ivory],[(attic+main)/2,main-attic,0,1.46,warm],[main-.46,.41,.42,1.57,shadow],[main,.62,.42,2.36,ivory],[body-1.3,.53,.1,1.92,ivory]]){
  box(0,y,z,L+.59,h,d,c)
 }
 text('ACADEMIE NATIONALE DE MUSIQUE',0,(attic+main)*.5,.81,L-.25,2.14,'#69442b','#dfceac')
 const steps=p.title==="Opéra Garnier"?8:(coarse?4:8)
 for(let i=0;i<steps;i++){
  const k=i/steps;box(0,.5*(1-k),2.15+2.6*k,W+.64,1-k,5.67,stone)
 }
 // Treat each mapped wing as a frontage. The superimposed circular
 // pavilions hide the center bays where their footprints overlap.
 for(let i=0;i<fRing.length;i++){
  const [u,v]=fRing[i],[x,z]=fRing[(i+1)%fRing.length],len=Math.hypot(x-u,z-v)
  if(len<8||Math.min(v,z)>F*.67)continue
  basisAt((x+u)*.5,(v+z)*.5,-Math.atan2(z-v,x-u))
  for(const y of [.42,main*.34,main*.7,main-.5])box(0,y,.08,len+.36,.7,1.22,ivory)
  const N=Math.round(len/5.6),spacing=len/N
  for(let k=0;k<N;k++){
   const X=(k+.5)*spacing-len/2
   for(const y of [main*.175,main*.515,main*.833]){
    box(X,y,.065,spacing*.53,main*.214,.18,y<main*.25?dark:slate)
    box(X,y+main*.112,.19,spacing*.68,.41,.68,stone)
    if(!coarse)box(X,y,.22,.109,main*.211,.14,bronze)
   }
   box(X-spacing*.48,main*.52,.18,.51,main*.94,.64,warm)
  }
 }
 for(const item of domes){
  const [x,z]=local(item.b),R=(item.b[2]+item.b[3])*.25,h=item.h,e=item.y[1]-h
  const drum=parts.filter(q=>q.p&&q!==item&&Math.abs(q.y[1]-e)<.3)
    .sort((a,b)=>Math.hypot(...local(a.b).map((v,i)=>v-[x,z][i]))-Math.hypot(...local(b.b).map((v,i)=>v-[x,z][i])))[0]
  const rr=drum?(drum.b[2]+drum.b[3])*.25:R,lo=drum?.y[0]||0
  basisAt(x,z)
  const N=coarse?18:36
  put(new T.CylinderGeometry(1,1,1,N),0,(e+lo)/2,0,rr,e-lo,rr,stone)
  for(const [y,r,c] of [[e-.18,rr+.64,ivory],[e-1,rr+.36,shadow],[e-1.64,rr+.27,warm],[e+1,R*.995,bronze],[e+1.36,R*.994,verdigris]]){
   put(flat,0,y,0,r,.46,r,c)
  }
  const dome=new T.SphereGeometry(1,coarse?24:48,coarse?8:16,0,tau,0,PI/2)
  merge(dome.scale(R,h,R).translate(x,e,z),verdigris)
  const count=R>W*.2?24:14
  for(let k=0;k<count;k++){
   const a=tau*k/count
   basisAt(x,z,a)
   const y=e-Math.min(6,(e-lo)*.52)
   box(0,y,rr-.12,rr*3/count,Math.min(e-lo-3,6.9),.37,slate)
   box(0,y,rr+.13,.19,Math.min(e-lo-3,7),.21,brassColor(k))
   if(!coarse)column(rr*PI/count,rr-.13,Math.max(lo,e-10.1),e-1.77,R>12?.33:.24)
   if(!coarse&&lo===0)box(0,e*.33,rr-.11,rr*3/count,8,.44,ironColor(k))
   function point(t){return [0,e+(h+.17)*sin(t), (R+.17)*cos(t)]}
   const cuts=coarse?4:9
   for(let j=0;j<cuts;j++)beam(point(j*PI/2/cuts),point((j+1)*PI/2/cuts),R*.011+.065,k%3===0?gold:0x82b2a5)
  }
  basisAt(x,z)
  put(flat,0,e+h-.23,0,R*.251,.56,R*.251,bronze)
  put(flat,0,e+h+.08,0,R*.21,.19,R*.21,gold)
  const crown=parts.find(q=>q.s==='pyramidal'&&Math.hypot(q.b[0]-item.b[0],q.b[1]-item.b[1])<R*.38)
  if(crown){
   const r=crown.b[2]/2,base=crown.y[0],cap=crown.y[1]-crown.h
   put(flat,0,(base+cap)*.5,0,r,cap-base,r,slate)
   put(new T.ConeGeometry(1,1,12),0,cap+crown.h*.5,0,r+.27,crown.h,r+.27,verdigris)
   for(let j=0;j<12;j++)rod((r+.15)*sin(j*tau/12),(base+cap)*.5,(r+.15)*cos(j*tau/12),.18,cap-base,bronze)
   put(flat,0,cap,0,r+.36,.36,r+.36,gold)
   statue(0,crown.y[1],0,1.04,false)
  }
 }
 function brassColor(k){return k%2?amber:warm}
 function ironColor(k){return k%2?dark:slate}
 // The high fly tower sits behind the auditorium roof on the measured axis.
 const [x,z]=local(stage.b),[,,w,d]=stage.b,peak=stage.y[1],h=stage.h,base=peak-h
 basisAt(x,z)
 box(0,(body+base)/2,0,w,base-body,d,warm)
 for(const side of [-1,1]){
  const rot=new T.Quaternion().setFromAxisAngle(V(1,0,0),side*Math.atan2(h,d*.5))
  put(cube,0,base+h/2,side*d*.25,w+.64,.46,Math.hypot(h,d/2)+.42,slate,rot)
  box(0,base-.4,side*d*.5,w+.52,.75,.83,ivory)
  const n=coarse?8:16
  for(let i=0;i<=n;i++){
   const X=(i/n-.5)*w
   beam([X,peak+.21,0],[X,base+.23,side*d/2],.14,gray)
   if(i<n){
    box(X+w/(2*n),base-5.11,side*d*.5,w/n*.46,6.42,.21,ironColor(i))
    box(X+w/(2*n),base-1.72,side*d*.5,w/n*.61,.48,.64,stone)
   }
  }
  box(side*w*.5,base-.29,0,.89,.85,d,ivory)
  for(let i=0;i<6;i++)box(side*w*.5,base-6.32,(i-2.5)*d/6,.33,8.45,3.06,dark)
  statue(side*w*.46,base+.1,d*.49,1.24,true)
 }
 const triangle=new T.Shape([new T.Vector2(-d/2,0),new T.Vector2(d/2,0),new T.Vector2(0,h)])
 merge(new T.ExtrudeGeometry(triangle,{depth:w,bevelEnabled:false}).rotateY(PI/2).translate(x-w/2,base,z),stone)
 box(0,peak+.29,0,w+.5,.52,.68,bronze)
 for(let i=-1;i<=1;i++)statue(i*w*.465,peak+.36,0,i?.98:1.44,false)
 const mat=new T.MeshStandardMaterial({roughness:.78,metalness:.08})
 for(const [geometry,rows] of batches){
  const mesh=new T.InstancedMesh(geometry,mat,rows.length)
  rows.forEach(([matrix,t],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(t))})
  group.add(mesh)
 }
 const skin=new T.BufferGeometry()
 skin.setAttribute('position',new T.Float32BufferAttribute(solid,3))
 skin.setAttribute('color',new T.Float32BufferAttribute(colors,3));skin.computeVertexNormals()
 group.add(new T.Mesh(skin,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})))
 group.traverse(o=>{if(o.isMesh&&!o.material.map)o.castShadow=o.receiveShadow=true})
 return group
}
