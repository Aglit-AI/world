// Derived from the MLIT Project PLATEAU Minato LOD2 section plan.
// Truss subdivision, finishes, window ribbons and support arches are illustrative.
export function buildTower(T,plan,coarse=false){
 const g=new T.Group(), V=(...v)=>new T.Vector3(...v), up=V(0,1,0)
 g.rotation.y=-plan.yaw
 const red=0xe34820, white=0xfff2d9, dark=0x284354, blue=0x528099, iron=0xa92f19
 const boxes=[],rounds=[]
 function box(x,y,z,w,h,d,c){
  boxes.push([V(x,y,z),new T.Quaternion(),V(w,h,d),c])
 }
 function bar(a,b,w,c){
  const v=b.clone().sub(a), h=v.length()
  if(h>.001) boxes.push([a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),V(w,h+.08,w),c])
 }
 function slab(y,h,r,c,circular){
  if(!circular) box(0,y,0,2*r,h,2*r,c)
  else rounds.push([V(0,y,0),new T.Quaternion(),V(r,h,r),c])
 }
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 const ring=(h,r)=>corners.map(([x,z])=>V(x*r,h,z*r))
 const mix=(a,b,t)=>a+(b-a)*t
 const legs=plan.legs
 for(let k=1;k<legs.length;k++){
  const [a,w]=legs[k-1],[b,r]=legs[k]
  const n=Math.max(1,Math.round((b-a)/(coarse?18:10)))
  for(let j=0;j<n;j++){
   const y=mix(a,b,j/n), yy=mix(a,b,(j+1)/n), u=mix(w,r,j/n), v=mix(w,r,(j+1)/n)
   const p=ring(y,u), q=ring(yy,v)
   const c=(k===2||k===5&&j/n>.27&&j/n<.69||k>=8&&Math.floor(y/12)%2)?white:red
   const f=Math.max(.19,Math.min(2.1,.22+u*.055))
   for(let i=0;i<4;i++){
    const l=(i+1)%4
    bar(p[i],q[i],f*1.45,c)
    if(k<=2){
     const t=k===1?.17:.235
     for(const [i0,i1] of [[i,l],[l,i]]){
      const d=p[i0].clone().lerp(p[i1],t),e=q[i0].clone().lerp(q[i1],t)
      bar(d,e,f*.76,c);bar(p[i0],d,f*.5,c);bar(p[i0],e,f*.43,c)
      if(!coarse)bar(d,q[i0],f*.4,c)
     }
     if(k===1)continue
    }
    bar(p[i],p[l],f*.8,c)
    if(k>1){
     const panels=u>12?2:1
     for(let m=0;m<panels;m++){
      const lo=t=>p[i].clone().lerp(p[l],t/panels)
      const hi=t=>q[i].clone().lerp(q[l],t/panels)
      bar(lo(m),hi(m+1),f*.58,c)
      if(!coarse)bar(lo(m+1),hi(m),f*.58,c)
     }
    }
   }
  }
 }
 const [base,h,r]=plan.pavilion
 // Foot Town 1F. The official visitor plan is schematic. Register its
 // north/east stair pair to the -Z face and scale the door centres by span.
 // sites.place resets the root position, so use the same site origin for
 // the survey outline, solids and drawn bays.
 const R=r+3, C=Math.cos(plan.yaw), S=Math.sin(plan.yaw)
 const project=(x,z)=>[x*C-z*S,x*S+z*C]
 plan.footprint=corners.map(([x,z])=>project(x*R,z*R))
 // The parts path supersedes the pavilion fallback, including deck contacts.
 plan.parts=plan.decks.map(([a,b,w,d])=>({b:[0,0,2*w,2*d,plan.yaw],y:[a,b]}))
 function mass(x,z,w,d,lo,hi,color){
  box(x,(lo+hi)/2,z,w,hi-lo,d,color)
  plan.parts.push({b:[...project(x,z),w,d,plan.yaw],y:[lo,hi]})
 }
 const front=-R, back=front+12, cap=3.8, tile=0xd9c8af, metal=0x383638
 mass(0,0,2*r,2*r,base,h,white)
 mass(0,0,2*R,2*R,cap,base,0xaaa398)
 mass(0,6,2*R,2*R-12,-2,cap,0xaaa398)
 for(const side of [-1,1])mass(side*(R+11)/2,front+6,R-11,12,-2,cap,0xaaa398)
 // Clear lobby strip behind the two portals, ending before the lift queue.
 mass(0,front+6,22,12,-.35,.04,tile)
 for(let i=-10;i<=10;i++)box(i,.042,front+6,.012,.004,12,0xb29f88)
 for(let i=1;i<12;i++)box(0,.042,front+i,22,.004,.012,0xb29f88)
 for(const [a,b] of [[-11,-8.8],[-4.8,4.8],[8.8,11]])
  mass((a+b)/2,front+.6,b-a,1.2,.04,cap,0xe2e0d8)
 const panes=[],doors=[]
 const paneMaterial=new T.MeshLambertMaterial({color:0xa5cada,transparent:true,opacity:.31,depthWrite:false})
 const railMaterial=new T.MeshLambertMaterial({color:metal})
 const paneGeometry=new T.BoxGeometry(.88,2.36,.035)
 const upright=new T.BoxGeometry(.06,2.6,.08),rail=new T.BoxGeometry(1,.12,.08)
 const warm=new T.MeshBasicMaterial({color:0xffdfa5})
 for(const side of [-1,1]){
  const x=6.8*side,z=front+.68
  const id=side<0?'tokyo-1f-in':'tokyo-1f-out'
  const door={id,x,z,travel:1,leaves:[]}
  doors.push(door)
  mass(x,front+.6,4,1.2,2.65,cap,metal)
  box(x,.05,front+1.6,3.96,.018,3.1,0x584e46)
  box(x,2.63,z+.12,4,.04,.14,metal)
  for(const sign of [-1,1]){
   const u=x+sign*1.5
   for(const offset of [-.47,.47])box(u+offset,1.35,z,.06,2.6,.1,metal)
   for(const y of [.12,2.59])box(u,y,z,1,.12,.1,metal)
   panes.push(V(u,1.35,z))
   // The moving pair stacks just inside the fixed sidelights.
   const leaf=new T.Group()
   leaf.name=id+(sign<0?'-left':'-right')
   leaf.position.set(u,0,z+.12)
   function fit(geometry,material,dx,y){
    const m=new T.Mesh(geometry,material)
    m.position.set(dx,y,0)
    m.userData.lightSource=false
    leaf.add(m)
   }
   fit(paneGeometry,paneMaterial,0,1.34)
   for(const dx of [-.47,.47])fit(upright,railMaterial,dx,1.33)
   for(const y of [.12,2.56])fit(rail,railMaterial,0,y)
   door.leaves.push({leaf,sign})
   g.add(leaf)
  }
  box(x,cap-.05,front+2,1.4,.1,1.1,metal)
  const lamp=new T.Mesh(new T.BoxGeometry(1.3,.03,1),warm)
  lamp.position.set(x,cap-.11,front+2)
  lamp.name=id+'-panel'
  lamp.userData.lightSource=true
  g.add(lamp)
 }
 const glass=new T.InstancedMesh(paneGeometry,paneMaterial,panes.length)
 glass.userData.lightSource=false
 glass.name='tokyo-foot-town-1f-glass'
 panes.forEach((p,i)=>glass.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y,p.z)))
 g.add(glass)
 // The circular pendant is visible along the entrance sightline.
 const pendant=new T.Group()
 pendant.position.set(-6.8,3.28,front+6)
 pendant.name='tokyo-1f-ring'
 for(const [y,radius,height,material] of [[0,.94,.2,warm],[-.12,.97,.04,railMaterial],[.12,.97,.04,railMaterial]]){
  const band=new T.Mesh(new T.CylinderGeometry(radius,radius,height,32,1,true),material)
  band.position.y=y
  band.userData.lightSource=material===warm
  pendant.add(band)
 }
 for(const dx of [-.65,.65])box(-6.8+dx,3.61,front+6,.035,.38,.035,metal)
 g.add(pendant)
 // Register each leaf over its entire sweep. The grid stays fixed while
 // narrow-phase contacts follow the rendered position, including on reversal.
 let last=0
 function pose(door){
  const t=door.travel,offset=.5+t*t*(3-2*t)
  for(const item of door.leaves){
   const dx=item.sign*offset
   item.leaf.position.x=door.x+dx
   item.contact.x=item.anchorX+C*dx
   item.contact.z=item.anchorZ+S*dx
  }
 }
 g.userData.registerTokyoDoors=(store,solid,X,Y,Z)=>{
  for(const door of doors){
   const [a,b]=project(door.x,door.z+.12)
   for(const item of door.leaves){
    const [u,v]=project(door.x+item.sign*1.5,door.z)
    store.add(solid(X+u,Z+v,.5,.05,-plan.yaw,Y,Y+2.65,'smooth',{noGrip:true}))
    item.anchorX=X+a
    item.anchorZ=Z+b
    item.contact??=solid(0,0,.5,.04,-plan.yaw,Y,Y+2.63,'smooth',{noGrip:true,sweepRadius:2.1})
    Object.assign(item.contact,{x:item.anchorX,z:item.anchorZ,lo:Y,top:Y+2.63})
    store.add(item.contact)
   }
   pose(door)
  }
 }
 // Map only the open strip and the gaps between fixed sidelights.
 const thresholds=doors.map(({id,x,z})=>({id,x,z:z+.12-front,publicEntry:x<0,kind:x<0?'entrance':'exit',outdoors:true,to:[]}))
 const lobby={kind:'hall',name:'Foot Town',x:-11,z:1.2,w:22,d:back-front-1.2}
 const rooms=[lobby,...thresholds.map(({x,z})=>({kind:'hall',x:x-1,z,w:2,d:lobby.z-z}))]
 const plans=[{building:'tokyo-foot-town',id:'1',revision:1,floorLabel:'1F',y:.04,
  estimated:true,trainingEligible:false,rooms,features:thresholds,furniture:[],
  doors:thresholds.map(({x,z})=>[x,z,2,0])}]
 g.userData.mapAt=(dx,dz,y)=>{
  if(Math.abs(y-.04)>.9)return
  const x=C*dx+S*dz,z=C*dz-S*dx-front
  if(!rooms.some(r=>x>r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d))return
  return {name:'Tokyo Tower',plans,id:'1',room:lobby.name,x,z,planAngle:plan.yaw,outline:true}
 }
 g.userData.animateHall=(x,z)=>{
  const now=performance.now(),step=Math.min(.08,(now-last)/1000)*1.85
  last=now
  const dx=x-g.position.x,dz=z-g.position.z
  const px=C*dx+S*dz,pz=C*dz-S*dx
  for(const door of doors){
   const near=Math.abs(px-door.x)<2.35&&Math.abs(pz-door.z-.12)<4.2
   const next=Math.max(0,Math.min(1,door.travel+(near?step:-step)))
   if(next===door.travel)continue
   door.travel=next
   pose(door)
  }
 }
 // Warm wall finish at the far side of the public hall.
 box(0,1.9,back-.05,22,3.8,.1,0x684933)
 for(let i=-21;i<=21;i++)box(i*.5,3.24,back-.12,.16,1.1,.08,0x392b23)
 for(const y of [.14,2.68])box(0,y,back-.125,22,.08,.06,0xb5925d)
 for(let i=1;i<=4;i++)slab(mix(base,h,i/4)-1.5,1.7,r+.16,blue,false)
 const [level,width]=legs[1]
 for(let i=0;i<4;i++){
  const p=ring(level,width),a=p[i],b=p[(i+1)%4]
  function arch(t){
   const v=a.clone().lerp(b,t);v.y-=2+Math.pow(2*t-1,2)*13;return v
  }
  for(let j=0;j<10;j++){
   bar(arch(j/10),arch((j+1)/10),1.35,red)
   if(!coarse)bar(arch(j/10),a.clone().lerp(b,j/10),.6,red)
  }
 }
 for(const [a,b,r,s,round] of plan.decks){
  const h=b-a
  slab((a+b)/2,h,(r+s)/2,dark,round)
  for(const [t,f,col] of [[.05,.11,red],[.17,.13,white],[.48,.07,white],[.82,.07,white],[.93,.15,red]]){
   slab(a+t*h,f*h,Math.max(r,s)+.24,col,round)
  }
  if(!coarse&&!round)for(let i=-6;i<=6;i++)for(const sign of [-1,1]){
   box(i*r/6.1,a+h/2,sign*(r+s)/2,.2,.78*h,.24,white)
   box(sign*(r+s)/2,a+h/2,i*r/6.1,.24,.78*h,.2,white)
  }
 }
 for(const [x,z] of corners)mass(x*legs[0][1],z*legs[0][1],8,8,0,base,0xaaa398)
 slab((plan.height+legs[7][0])/2,plan.height-legs[7][0],.45,iron,true)
 function batch(rows,geo){
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length)
  rows.forEach(([p,q,s,c],i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().compose(p,q,s));mesh.setColorAt(i,new T.Color(c))
  })
  g.add(mesh)
 }
 batch(boxes,new T.BoxGeometry(1,1,1));batch(rounds,new T.CylinderGeometry(1,1,1,coarse?10:20))
 return g
}
