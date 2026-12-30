// Derived from the MLIT Project PLATEAU Minato LOD2 section plan.
// Truss subdivision, finishes, window ribbons and support arches are illustrative.
import {entryMark} from '../../../../maps/submaps/entryMark.js'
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
 // Foot Town 1F, open ticketing bay on IN side. Plan topology from
 // https://www.tokyotower.co.jp/access/MapleLounge.pdf p1.
 // https://mdr.tokyotower.co.jp/images/tt_img_007.jpg
 // Fit, bay depth, register count and hidden service volume are estimates.
 const end=back+8,desk=end-3
 // Foot Town 1F, owner guide MapleLounge.pdf p1. Same tower axes.
 // West of Main Deck, open into the locker room behind the priority wall.
 // Bank arrangement and aisle widths estimated. Nominal A–F sizes per
 // https://www.tokyotower.co.jp/foottown/2o51o3dqnzz.html
 mass(0,13,2*R,2*R-26,-2,cap,0xaaa398)
 mass((-R-11)/2,end+3,R-11,6,-2,cap,0xaaa398)
 mass((R-4.6)/2,end+3,R+4.6,6,-2,cap,0xaaa398)
 mass(-7.8,end+3,6.4,6,-.35,.04,0xe6e4de)
 // Owner plan MapleLounge.pdf p1. Local fit to existing gate pair.
 // https://www.toukokyo.or.jp/wp/wp-content/uploads/2025/05/51c0587a83159f8173dd26d4e7b413eb.pdf p31
 // Widths, furniture and finite public-side endpoints estimated.
 const ticketMass=(x,...args)=>mass(x-17,...args)
 const ticketBox=(x,...args)=>box(x-17,...args)
 mass(0,back+4,22,8,-.35,.04,0xc3b69f)
 mass(-14.5,back+4,7,8,-.35,.04,0xc9ad8f)
 mass((-R-28)/2,back+4,R-28,8,-2,cap,0xaaa398)
 mass((11+R)/2,back+4,R-11,8,-2,cap,0xaaa398)
 ticketMass(-6,back+4,10,8,-.35,.04,0xd7be9d)
 for(let j=0;j<8;j++)ticketBox(-6,.042,back+j,10,.004,.014,0xac906d)
 for(let j=-10;j< -1;j++)ticketBox(j,.042,back+4,.014,.004,8,0xac906d)
 const ticketLamp896=new T.MeshBasicMaterial({color:0xffe3b6})
 for(let j=0;j<5;j++){
  const x=-10+2*j
  ticketBox(x,.046,desk-.87,1.97,.004,1.68,j%2?0xc8965b:0xab7050)
  ticketBox(x,cap-.024,back+2,.42,.048,.42,metal)
  const light=new T.Mesh(new T.BoxGeometry(.33,.019,.33),ticketLamp896)
  light.position.set(x-17,cap-.058,back+2)
  light.userData.lightSource=true
  g.add(light)
 }
 // Counter envelope includes the staff recess behind the fascia.
 ticketMass(-6,desk+1.5,10,3,.04,1.06,0xeee3ce)
 ticketBox(-6,.117,desk-.012,9.99,.15,.024,0x9b7b4b)
 ticketBox(-6,1.063,desk+.41,10,.046,.88,0xfff7eb)
 ticketBox(-6,.742,desk-.015,10,.038,.03,0xb18e5d)
 ticketBox(-6,1.92,end-.06,10,3.76,.12,0x415e80)
 for(let i=1;i<8;i++)ticketBox(-11+i*1.25,2.36,end-.125,.012,2.55,.01,0x597394)
 for(const x of [-10,-8,-6,-4,-2]){
  ticketBox(x,1.117,desk+.36,.36,.06,.26,metal)
  ticketBox(x,1.22,desk+.41,.052,.18,.052,metal)
  ticketBox(x,1.36,desk+.41,.38,.23,.047,0x203039)
  ticketBox(x,1.36,desk+.384,.334,.18,.008,0x456478)
  ticketBox(x+.35,1.14,desk+.18,.164,.1,.118,white)
  ticketBox(x,cap-.03,end-.66,.36,.06,.36,metal)
 }
 for(const x of [-9,-3]){
  ticketBox(x,2.37,end-.175,2.54,1.28,.08,0x182432)
  ticketBox(x,2.37,end-.222,2.45,1.19,.018,0xe2ebee)
  ticketBox(x,2.87,end-.235,2.45,.18,.009,0x22418c)
  for(let j=0;j<5;j++){
   ticketBox(x-.37,2.65-j*.18,end-.236,1.52,.038,.009,0x37618c)
   ticketBox(x+.87,2.65-j*.18,end-.236,.44,.045,.009,j%2?0x375b87:0xaa4938)
  }
 }
 const letters=document.createElement('canvas')
 letters.width=768;letters.height=128
 const ink=letters.getContext('2d')
 ink.fillStyle='#fffdfa';ink.textAlign='center';ink.font='bold 110px sans-serif'
 ink.fillText('TICKETS',384,106)
 const map896=new T.CanvasTexture(letters)
 map896.colorSpace=T.SRGBColorSpace
 const title896=new T.Mesh(new T.PlaneGeometry(3.6,.6),
  new T.MeshBasicMaterial({map:map896,transparent:true,depthWrite:false}))
 title896.rotation.y=Math.PI
 title896.position.set(-23,3.36,end-.83)
 title896.geometry.addEventListener('dispose',()=>map896.dispose())
 g.add(title896)
 for(const x of [-7,-5])ticketBox(x,3.7,end-.83,.022,.2,.022,metal)
 const glow896=new T.Mesh(new T.BoxGeometry(9.98,.032,.014),ticketLamp896)
 glow896.position.set(-23,.694,desk-.015)
 glow896.userData.lightSource=true
 g.add(glow896)
 // Public service vestibule. A clear left/right return across the front
 // of the group desk follows the operator's photo (printed page 29).
 const stone897=0xede7de
 for(const x of [-17.5,-11.5])mass(x,front+17.5,1,5,.04,cap,stone897)
 mass(-14.5,front+19.5,5,1,.04,1.02,stone897)
 box(-14.5,1.045,front+19.47,5,.05,1.05,white)
 box(-14.5,.131,front+18.99,5,.18,.02,0x897561)
 box(-14.5,2.39,end-.05,5,2.64,.1,stone897)
 for(const x of [-16.2,-13.1]){
  box(x,1.11,front+19.55,.42,.08,.3,metal)
  box(x,1.27,front+19.61,.06,.27,.07,metal)
  box(x,1.43,front+19.61,.43,.28,.05,0x303540)
  for(let i=0;i<3;i++)box(x+.36+.09*i,1.18,front+19.24,.08,.22,.06,[red,blue,white][i])
 }
 for(let i=0;i<14;i++){
  box(-17.75+i*.5,.047,front+13.5,.494,.014,3,[0x90543a,0xe0c59e,0x9c7051,0xc48a50][i%4])
 }
 for(let i=0;i<10;i++)box(-16.75+i*.5,.047,front+17,.493,.014,4,
  [0xcfa982,0x90543a,0xd9c599][i%3])
 // Glazed side panels at the observed open portal. No moving leaf inferred.
 const opGlass=new T.MeshLambertMaterial({color:0xb3d3df,opacity:.27,transparent:true,depthWrite:false})
 for(const x of [-16.35,-12.65]){
  const pane=new T.Mesh(new T.BoxGeometry(1.2,2.51,.035),opGlass)
  pane.position.set(x,1.37,front+15.5)
  g.add(pane)
  for(const u of [-.62,.62])box(x+u,1.36,front+15.5,.06,2.62,.1,metal)
  for(const y of [.1,2.62])box(x,y,front+15.5,1.18,.08,.08,metal)
  box(x,1.22,front+15.5,1.18,.07,.044,white)
 }
 mass(-14.5,front+15.5,5,1,2.67,cap,stone897)
 box(-14.5,.056,front+15.5,2.4,.004,.08,metal)
 function sign897(label,x,y,z,w,h){
  const c=document.createElement('canvas')
  c.width=768;c.height=128
  const ink=c.getContext('2d')
  ink.fillStyle='#eeeae0';ink.fillRect(0,0,768,128)
  ink.fillStyle='#242930';ink.textAlign='center';ink.font='bold 64px sans-serif'
  ink.fillText(label,384,87,726)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  m.rotation.y=Math.PI
  m.position.set(x,y,z)
  m.geometry.addEventListener('dispose',()=>tex.dispose())
  g.add(m)
 }
 // Looking into +Z, viewer left points to +X.
 sign897('オペレーションセンター →',-11.5,1.74,front+14.99,.99,.19)
 const clock897=new T.Mesh(new T.CircleGeometry(.21,32),new T.MeshLambertMaterial({color:0xfaf7e7}))
 clock897.rotation.y=Math.PI
 clock897.position.set(-14.5,2.35,end-.109)
 g.add(clock897)
 box(-14.5,2.424,end-.118,.016,.148,.009,metal)
 box(-14.551,2.35,end-.118,.102,.018,.009,metal)
 // Lift approach terminates at the three boarding positions. No ride
 // or usable lift door is implied by an unsupported upper landing.
 for(let i=0;i<8;i++)box(0,.042,back+i,22,.004,.014,0x9c8d79)
 for(let i=-11;i<11;i++)box(i,.042,back+4,.014,.004,8,0x9c8d79)
 box(3.2,1.92,end-.05,15.6,3.76,.1,0x454340)
 for(const x of [-2.4,-.6,1.2]){
  box(x,1.36,end-.125,1.72,2.64,.05,0x22262b)
  for(const side of [-1,1]){
   box(x+side*.378,1.29,end-.166,.738,2.48,.03,0x721d22)
   box(x+side*.69,1.29,end-.184,.021,2.42,.008,0xa33a34)
  }
  box(x,2.83,end-.132,.4,.2,.06,0x171822)
  box(x,.046,end-.31,1.66,.012,.24,0x827968)
 }
 sign897('メインデッキ エレベーター',-.6,3.27,end-.18,3.38,.48)
 for(const x of [-4,3,5,7,9,10.5]){
  box(x,1.91,end-.117,.045,3.7,.034,0x815f47)
 }
 for(const [x,d] of [[-25,9],[-20,9],[-15,9],[-14.5,13.4],[-14.5,17.7],
  [-8,14],[-8,18],[-3,14],[2,14],[7,14],[7,18],[-.6,18]]){
  box(x,cap-.033,front+d,.52,.066,.52,metal)
  const lamp=new T.Mesh(new T.BoxGeometry(.46,.016,.46),ticketLamp896)
  lamp.position.set(x,cap-.075,front+d)
  lamp.userData.lightSource=true
  g.add(lamp)
 }
 mass((R+11)/2,front+6,R-11,12,-2,cap,0xaaa398)
 mass((-R-11)/2,front+3,R-11,6,-2,cap,0xaaa398)
 mass((-R-28)/2,front+9,R-28,6,-2,cap,0xaaa398)
 mass(-19.5,front+9,17,6,-.35,.04,tile)
 for(let i=-27;i<=-11;i++)box(i,.042,front+9,.012,.004,6,0xb29f88)
 for(let i=7;i<12;i++)box(-19.5,.042,front+i,17,.004,.012,0xb29f88)
 // Paneled return wall on the stair side of the public link.
 box(-19.5,1.92,front+6.045,17,3.76,.09,0x684933)
 for(let i=0;i<34;i++)box(-27.75+i*.5,3.24,front+6.13,.16,1.1,.08,0x392b23)
 for(const y of [.14,2.68])box(-19.5,y,front+6.12,17,.08,.06,0xb5925d)
 // Keep the walk, contact store and both plan views on a single rectangle list.
 const fittings899=[]
 function block899(x,d,w,l,h,colour){
  box(x,.04+h/2,front+d,w,h,l,colour)
  fittings899.push([x,d,w,l,h])
 }
 function lamp899(x,y,d,w,h,l){
  const m=new T.Mesh(new T.BoxGeometry(w,h,l),ticketLamp896)
  m.position.set(x,y,front+d)
  m.userData.lightSource=true
  g.add(m)
 }
 // Operator photograph 2o51o3dqnzz_thum.jpeg: staggered tower wrap,
 // central island, white ceiling and recessed lights. Original linework.
 function bank899(x,side,groups){
  const n=groups.reduce((sum,g)=>sum+g[0],0)
  const depth=groups[0][3],start=21.91
  block899(x,start+n*.19,depth,n*.38,1.94,0xd4d5da)
  const face=x+side*(depth/2+.004)
  let j=0
  for(const [count,rows,h] of groups)for(let i=0;i<count;i++,j++){
   const d=start+(j+.5)*.38
   for(let k=0;k<rows;k++){
    const y=.18+(k+.5)*(h+.018)
    box(face,y,front+d,.009,h,.355,k===0?0x37517a:k===1?0x2168a6:0x5799cb)
    box(face+side*.008,y,front+d+.138,.009,.115,.044,metal)
    box(face+side*.014,y-.032,front+d+.138,.008,.026,.022,0xedb63f)
   }
  }
  for(const s of [-1,1]){
   const line=t=>V(face+side*.016,.21+t*1.40,front+start+n*.19+s*(.075+(1-t)*.59))
   for(let k=0;k<4;k++)bar(line(k/4),line((k+1)/4),.033,k===2?white:red)
  }
  for(let k=0;k<5;k++)box(face+side*.022,.27+k*.315,front+start+n*.19,
   .017,.03,1.32-k*.263,k===3?white:red)
 }
 bank899(-10.665,1,[[10,2,.843,.645]])
 bank899(-8.12,-1,[[4,3,.492,.645],[2,2,.492,.645],[4,4,.316,.645]])
 bank899(-7.50,1,[[3,2,.843,.575],[1,4,.404,.575]])
 bank899(-4.935,-1,[[5,3,.55,.645]])
 for(const x of [-9.4,-6.2])for(const d of [21,23,25]){
  box(x,3.765,front+d,.4,.07,.4,metal)
  lamp899(x,3.72,d,.34,.02,.34)
 }
 box(-7.8,3.76,end+3.5,.92,.08,.92,stone897)
 for(let i=-6;i<=6;i++)box(-7.8,3.71,end+3.5+i*.05,.74,.02,.022,metal)
 // Operator photos 1ot1ngt82f3_thum.jpeg and 1g8ibd7fmbj_01.jpeg.
 // Priority reception face. Public locker access stays to its west.
 block899(-6.5,18.2,3.8,3.6,3.76,0x43362f)
 for(let i=1;i<=8;i++)box(-6.5,.04+i*.41,front+16.39,3.79,.011,.016,0x635043)
 for(const x of [-8.39,-4.61])box(x,1.92,front+16.375,.018,3.75,.025,0xb28b4f)
 sign897('TOKYO DIAMOND TOUR',-6.65,2.92,front+16.37,3.12,.43)
 sign897('Priority Lane',-6.65,2.42,front+16.37,1.86,.27)
 for(const side of [-1,1]){
  const v=(a,b)=>V(-6.65+a*side,b,front+16.34)
  bar(v(0,2.04),v(.69,1.37),.029,0xdcb472)
  bar(v(.69,1.37),v(0,.63),.029,0xdcb472)
 }
 lamp899(-6.65,3.61,16.27,3.3,.048,.1)
 // Main landing: pale returns, inset red doors, panel lamps and check desks.
 for(const x of [-3.35,-1.5,.30,2.15]){
  box(x,1.91,end-.207,.224,3.74,.04,0xf7ead7)
  box(x,1.18,end-.235,.085,.20,.025,metal)
  box(x,1.18,end-.251,.039,.043,.012,0xecc97f)
 }
 for(const x of [-2.4,-.6,1.2]){
  lamp899(x,2.68,19.63,1.06,.126,.145)
  for(const side of [-1,1])box(x+side*.37,2.94,end-.37,.012,.4,.012,metal)
 }
 for(const x of [-3.6,2.4]){
  block899(x,16.72,.9,.86,1.05,0x654232)
  box(x,1.106,front+16.72,.92,.05,.87,0x382823)
  for(let j=-2;j<=2;j++)box(x+j*.147,.585,front+16.28,.022,.93,.02,0x856044)
  box(x,1.31,front+16.72,.038,.36,.038,0xcc9c5d)
  box(x,1.55,front+16.72,.23,.24,.23,0xa72631)
  lamp899(x,1.42,16.72,.2,.025,.2)
 }
 // Short parallel queue runs, clear cross-aisles before and after.
 for(const x of [-1.5,.30]){
  for(const d of [15,16.1,17.2]){
   box(x,.0775,front+d,.18,.075,.18,0xab8545)
   fittings899.push([x,d,.18,.18,1.04])
   box(x,.57,front+d,.04,.91,.04,0xc79c55)
   box(x,1.04,front+d,.08,.08,.08,0xefd297)
  }
  for(const d of [15,16.1])for(const s of [-1,1]){
   bar(V(x,.85,front+d+.55),V(x,.99,front+d+.55+s*.55),.033,0x532326)
  }
  fittings899.push([x,16.1,.054,2.2,1.04])
 }
 box(-.6,3.399,front+16.72,5.13,.62,.22,0x211b18)
 sign897('TOKYO TOWER',-.6,3.4,front+16.60,3.6,.54)
 for(const x of [-2.9,1.7])box(x,3.75,front+16.72,.05,.1,.05,metal)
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
 // Contrast bands on the fixed and sliding panes. Finish and dimensions estimated.
 const strip890=new T.BoxGeometry(.87,.048,.045)
 const band890=new T.MeshLambertMaterial({color:0xffeee1})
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
   for(const y of [1.12,1.22])box(u,y,z,.87,.048,.045,0xffeee1)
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
   leaf.visible=false
   fit(paneGeometry,paneMaterial,0,1.35)
   for(const y of [1.12,1.22])fit(strip890,band890,0,y)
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
 const shift=t=>.5+t*t*(3-2*t)
 // Reserve the full pair until its current pose is safe on the first follow.
 // In local axes the two leaves sweep mirrored rectangles.
 function occupied(door,t0,t1,px,pz){
  const u=Math.abs(px-door.x),v=Math.abs(pz-door.z-.12)
  const a=shift(t0),b=shift(t1)
  const dx=Math.max(0,Math.min(a,b)-.5-u,u-Math.max(a,b)-.5)
  const dz=Math.max(0,v-.04)
  return dx*dx+dz*dz<.41*.41
 }
 function attach(door){
  for(const item of door.leaves){
   item.contact.x=item.anchorX
   item.contact.z=item.anchorZ
   door.pending.add(item.contact)
   item.leaf.visible=true
  }
  door.pending=null
  pose(door)
 }
 function pose(door){
  const offset=shift(door.travel)
  for(const item of door.leaves){
   const dx=item.sign*offset
   item.leaf.position.x=door.x+dx
   item.contact.x=item.anchorX+C*dx
   item.contact.z=item.anchorZ+S*dx
  }
 }
 g.userData.registerTokyoDoors=(store,solid,X,Y,Z)=>{
  for(const [x,d,w,l,h] of fittings899){
   const [u,v]=project(x,front+d)
   store.add(solid(X+u,Z+v,w/2,l/2,-plan.yaw,Y+.04,Y+.04+h,'smooth',{noGrip:true}))
  }
  for(const [x,w,z,d] of [[3.2,15.6,19.95,.1],[-.6,5.4,19.855,.09]]){
   const [u,v]=project(x,front+z)
   store.add(solid(X+u,Z+v,w/2,d/2,-plan.yaw,Y+.04,Y+cap,'smooth',{noGrip:true}))
  }
  for(const x of [-16.35,-12.65]){
   const [u,v]=project(x,front+15.5)
   store.add(solid(X+u,Z+v,.65,.05,-plan.yaw,Y+.04,Y+2.67,'smooth',{noGrip:true}))
  }
  for(const door of doors){
   const [a,b]=project(door.x,door.z+.12)
   for(const item of door.leaves){
    const [u,v]=project(door.x+item.sign*1.5,door.z)
    store.add(solid(X+u,Z+v,.5,.05,-plan.yaw,Y,Y+2.65,'smooth',{noGrip:true}))
    item.anchorX=X+a
    item.anchorZ=Z+b
    item.contact??=solid(0,0,.5,.04,-plan.yaw,Y,Y+2.63,'smooth',{noGrip:true,sweepRadius:2.1})
    Object.assign(item.contact,{x:item.anchorX,z:item.anchorZ,lo:Y,top:Y+2.63})
    item.leaf.visible=false
   }
   door.pending=store
  }
 }
 // Map only the open strip and the gaps between fixed sidelights.
 const thresholds=doors.map(({id,x,z})=>({id,x,z:z+.12-front,publicEntry:x<0,kind:x<0?'entrance':'exit',outdoors:true,to:[]}))
 // Same projected threshold centers as the sliding rails, on the reviewed
 // outdoor painter and on the indoor plan. No lettering on either compact map.
 // https://www.tokyotower.co.jp/access/MapleLounge.pdf (2025-09-04, p.1)
 plan.walkMap=(ctx,x,z)=>{
  ctx.save()
  ctx.translate(x,z)
  ctx.rotate(plan.yaw)
  ctx.fillStyle='#d9c8af'
  ctx.fillRect(-11,front+1.2,22,10.8)
  ctx.fillRect(-28,front+6,17,6)
  ctx.fillRect(-28,back,10,desk-back)
  ctx.fillRect(-18,back,7,3)
  ctx.fillRect(-15.7,back+3,2.4,1)
  ctx.fillRect(-17,back+4,5,3)
  ctx.fillRect(-11,back,22,8)
  ctx.fillRect(-11,end,6.4,6)
  ctx.fillStyle='#80624d'
  for(const [u,d,w,l] of fittings899)ctx.fillRect(u-w/2,front+d-l/2,w,l)
  ctx.fillStyle='#465d77'
  ctx.fillRect(-28,desk,10,end-desk)
  for(const d of thresholds){
   ctx.fillStyle='#786655'
   ctx.fillRect(d.x-1,front,2,3.15)
   entryMark(ctx,d.x,front+d.z,0)
  }
  ctx.restore()
 }
 const lobby={kind:'hall',name:'Foot Town',x:-11,z:1.2,w:22,d:back-front-1.2}
 const rooms=[lobby,...thresholds.map(({x,z})=>({kind:'hall',x:x-1,z,w:2,d:lobby.z-z}))]
 const ticket896={id:'tokyo-1f-tickets',kind:'hall',name:'チケットカウンター',x:-28,z:back-front,w:10,d:desk-back,
  estimated:true,labelAt:[-23,13.5]}
 const link897={kind:'hall',id:'tokyo-ticket-link',name:'チケット通路',x:-28,z:6,w:17,d:6,estimated:true}
 const hall897={kind:'hall',id:'tokyo-lift-approach',name:'メインデッキ エレベーター前',x:-11,z:12,w:22,d:8,estimated:true,labelAt:[3,15]}
 const op897={kind:'hall',id:'tokyo-operation',name:'オペレーションセンター',x:-17,z:16,w:5,d:3,estimated:true,labelAt:[-14.5,16.65]}
 rooms.push(ticket896,link897,hall897,{kind:'hall',x:-18,z:12,w:7,d:3},
  {kind:'hall',x:-15.7,z:15,w:2.4,d:1},op897)
 const ports897=[[-11,9,0,6],[-23,12,10,0],[-14.5,12,7,0],[0,12,22,0],
  [-18,13.5,0,3],[-11,13.5,0,3],[-14.5,15.5,2.4,0]]
 const locker899={id:'tokyo-lockers',kind:'hall',name:'コインロッカー',estimated:true,
  x:-11,z:20,w:6.4,d:6,labelAt:[-7.8,20.95]}
 rooms.push(locker899)
 ports897.push([-9.7,20,2.6,0])
 const footprints899=fittings899.map(([x,d,w,l])=>({kind:'furniture',points:[
  [x-w/2,d-l/2],[x+w/2,d-l/2],[x+w/2,d+l/2],[x-w/2,d+l/2]]}))
 const service896={id:'tokyo-ticket-service',kind:'service',name:'TOKYO TOWER TICKETS',x:-23,z:desk-front-1.1,to:[]}
 const plans=[{building:'tokyo-foot-town',id:'1',revision:5,footprints:footprints899,floorLabel:'1F',y:.04,
  estimated:true,trainingEligible:false,rooms,features:[...thresholds,service896,
   {id:'tokyo-luggage',kind:'service',name:'コインロッカー',x:-9.4,z:23.5,to:[]},
   {id:'tokyo-priority',kind:'info',name:'DIAMOND LANE',x:-6.65,z:15.28,to:[]},
   {id:'tokyo-operation-service',kind:'service',name:'団体窓口',x:-14.5,z:18,to:[]},
   {id:'tokyo-main-deck-line',kind:'info',name:'メインデッキ案内',x:-.6,z:18.4,to:[]}],furniture:[],
  doorIds:[...thresholds.map(d=>d.id),...ports897.map(()=>null)],
  glazingLines:[[-17,15.5,-15.7,15.5],[-13.3,15.5,-12,15.5],...thresholds.flatMap(({x})=>[[x-2,.68,x-1,.68],[x+1,.68,x+2,.68]])],
  doors:[...thresholds.map(({x,z})=>[x,z,2,0]),...ports897]}]
 g.userData.mapAt=(dx,dz,y)=>{
  if(Math.abs(y-.04)>.9)return
  const x=C*dx+S*dz,z=C*dz-S*dx-front
  if(fittings899.some(([u,d,w,l])=>Math.abs(x-u)<w/2&&Math.abs(z-d)<l/2))return
  const here=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<r.z+r.d)
  if(!here)return
  return {name:'Tokyo Tower',plans,id:'1',room:here.name??lobby.name,x,z,planAngle:plan.yaw,outline:true}
 }
 g.userData.animateHall=(x,z)=>{
  const now=performance.now(),step=Math.min(.08,(now-last)/1000)*1.85
  last=now
  const dx=x-g.position.x,dz=z-g.position.z
  const px=C*dx+S*dz,pz=C*dz-S*dx
  for(const door of doors){
   const near=Math.abs(px-door.x)<2.35&&Math.abs(pz-door.z-.12)<4.2
   if(door.pending){
    const initial=near?1:door.travel
    if(occupied(door,initial,initial,px,pz))continue
    door.travel=initial
    attach(door)
   }
   const next=Math.max(0,Math.min(1,door.travel+(near?step:-step)))
   if(next===door.travel||occupied(door,door.travel,next,px,pz))continue
   door.travel=next
   pose(door)
  }
 }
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
 for(const [x,z] of corners){
  // Carry the existing concrete pad down into the same foundation band
  // as the pavilion, keeping its exact top and horizontal contact.
  const px=x*legs[0][1],pz=z*legs[0][1]
  mass(px,pz,8,8,-2,base,0xaaa398)
 }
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
