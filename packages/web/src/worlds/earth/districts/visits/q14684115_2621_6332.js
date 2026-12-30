// 785 Market, Humboldt Bank Building. OSM contributors way 332384276.
// OpenFreeMap 20261220_080001_pt, local metres E/S. The mapped eight-storey
// volume is the rear wing. The domed Market tower rises above its first bay.
const outline=[[-32.2,-2.1],[-21.3,-12.5],[-10.9,-2.1],[-14.7,1.6],[2.3,19.1],[6.1,14.8],[15.5,24.3],[4.2,35.6]]
const id='Q14684115',name='Humboldt Bank Building',shop='Men’s Wearhouse'
const bone='#e1d9c8',ivory='#f5ecda',sand='#b9a488',brass='#b08a52',iron='#292d2e'
const stops=[0,4.65],gap=1.02
const [retail,lobby]=stops
const spans=[[-7.4,retail-gap],[retail+gap,lobby-gap],[lobby+gap,7.4]]
const columns=[-7.03,-2.325,2.325,7.03]
const columnWidth=x=>Math.abs(x)>6?.97:.88
// Use the clear span between stone reveals for each glazed bay.
const bays=[-4.65,...stops].map((center,i)=>{
  const left=columns[i]+columnWidth(columns[i])/2
  const right=columns[i+1]-columnWidth(columns[i+1])/2
  const lights=center<0?[[left,right]]:
    [[left,center-gap-.1],[center+gap+.1,right]]
  return {center,left,right,lights}
})
// Plan axes: +x southwest along the street, +z out. Extents beyond the
// two photographed entries are estimates. No public lift stop above F1.
// Seligman, https://www.seligmangroup.com/785-market (1-exterior, 2-lobby).
// Newmark 785 Market leasing plans show tenant floors, not a public F1
// connection. Keep the shop and lobby linked only by the Market apron.
const spaces=[[-7,-11,9.55,11,shop],[2.8,-12,4.2,12,name]]
const fixtures=[[-5.45,-5.5,1.1,5],[-3.42,-6.6,.9,4],[1.75,-6.6,.78,4]]
const walls=[[-7.1,-5.5,.2,11],[2.675,-6,.25,12],[7.1,-6,.2,12],
  [-2.225,-11.1,9.55,.2],[4.9,-12.1,4.2,.2]]
// Projecting stonework and closed bronze faces share their F1 contacts
// with the plan. Depths estimated from the Seligman entry view.
const liftBays=[-3.1,-6.1,-9.1]
const pier=[3.04,-4.65,.48,.64],rear=[4.9,-11.845,2.1,.31]
const lobbyEdges=[pier,rear,...liftBays.map(d=>[6.865,d,.27,1.97])]
// Both indoorMap and submaps/mini draw the street glazing at plan z=-1.
const planZ=z=>z-1
const plans=[{building:id,revision:3,id:'1',floorLabel:'F1',y:0,
  rooms:spaces.map(([x,z,w,d,name])=>({x,z:planZ(z),w,d,name,kind:'room'})),
  doors:stops.map(x=>[x,planZ(0),gap*2,0]),
  windows:bays.flatMap(b=>b.lights.map(([a,c])=>({x:(a+c)/2,z:planZ(0),width:c-a}))),
  furniture:[...fixtures,...lobbyEdges].map(([x,z,w,d])=>[x,planZ(z),w,d]),
  features:stops.map(x=>({kind:'exit',name:'Market Street',x,z:planZ(0),outdoors:true,to:[]}))}]
const obstacles=[...spans.map(([a,b])=>[(a+b)/2,0,0,b-a,3,.24]),
  ...walls.map(([x,z,w,d])=>[x,0,z,w,4.4,d]),...fixtures.map(([x,z,w,d])=>[x,0,z,w,1.6,d]),
  ...lobbyEdges.map(([x,z,w,d])=>[x,0,z,w,4.3,d])]

const planObstacles=obstacles.map(([x,y,z,w,h,d])=>[x,y,planZ(z),w,h,d])

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const [ox,oz]=frame.position(37.7859,-122.405)
  const near=([x,z],[a,b])=>Math.hypot(x-ox-a,z-oz-b)<.65
  let owner
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||ring.length!==8||!outline.every(p=>ring.some(q=>near(q,p))))continue
    if(owner||h.rim.length!==1||h.lift||h.part||h.model||h.profile||h.authored||h.campusArt||
      h.protected||h.residence||h.detailTier<=1||h.height!==30)return
    owner=h
  }
  if(!owner)return
  const ring=owner.rim[0],edge=ring.findIndex((p,n)=>near(p,outline[0])&&near(ring[(n+1)%8],outline[1]))
  if(edge<0)return
  const [u,v]=ring[edge],[x,z]=ring[(edge+1)%8],l=Math.hypot(u-x,v-z)
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const cx=(x+u)/2+dz*.5,cz=(z+v)/2-dx*.5
  const at=(s,d)=>[cx+dx*s-dz*d,cz+dz*s+dx*d]
  const local=(a,b)=>[(a-cx)*dx+(b-cz)*dz,(b-cz)*dx-(a-cx)*dz]
  const room=(s,d)=>spaces.find(([a,b,w,t])=>s>=a&&s<=a+w&&d>=b&&d<=b+t)
  const doors=stops.map((s,n)=>{
    const [x,z]=at(s,0)
    return {x,z,normal:yaw,primary:n===1,gallery:true,length:2*gap,width:2*gap}
  })
  let floor,grades
  const leaves=[]
  const grade=(s,d)=>{
    if(!grades||d<0||d>3||Math.abs(s)>7.4)return
    if(d<=.5)return floor
    const t=(s+7.4)/1.48,i=Math.min(9,Math.floor(t)),a=t-i,b=(d-.5)/2.5
    return floor*(1-b)+(a>=b?grades[i+1]*b:grades[i]*(b-a)+grades[i+1]*a)
  }
  Object.assign(owner,{name,shape:'flat',anchor:doors[1],pitched:false,protected:true,detailTier:1})
  owner.campusArt={id,entryId:id,door:doors[1],approach:5.5,streetEdges:new Set(),
    drawElevation(b,k){
      if(k.i!==edge){
        // Retain the narrow returns and rear service elevation in the tile.
        const turn=-Math.atan2(k.v-k.z,k.u-k.x)
        k.box((k.x+k.u)/2,k.base+14,(k.z+k.v)/2,k.l,32,.23,turn,bone)
        k.box((k.x+k.u)/2,k.base+29.82,(k.z+k.v)/2,k.l,.36,.46,turn,sand)
        return true
      }
      market(k,at,yaw,l,leaves,grades)
      return true
    },
    splitContact(n,wall){
      if(n!==edge)return false
      for(const [a,b] of spans)wall(...at(a,0),...at(b,0))
      for(const s of [-1,1])wall(...at(s*7.4,0),...at(s*l/2,.5))
      return true
    },
    interior(b,k){
      floor=b.base+.04
      b.doors.push(...doors.map(p=>({...p,y:floor})))
      grades=Array.from({length:11},(_,i)=>k.ground(...at(-7.4+i*1.48,3))+.015)
      if(!k.store)return
      function solid(s,d,w,t,lo,hi,kind='wall'){
        const [x,z]=at(s,d),o=k.offset
        k.store.add(k.solid(o.x+x,o.z+z,w/2,t/2,yaw,o.y+floor+lo,o.y+floor+hi,kind))
      }
      // Support the flat sill all the way to the graded brick apron.
      solid(0,.25,14.8,.5,-.14,0,'roof')
      for(const x of columns)solid(x,.38,columnWidth(x)+.12,1.08,0,7.2)
      for(const p of obstacles.slice(spans.length))solid(p[0],p[2],p[3],p[5],0,p[4])
      for(const [a,c,w,t] of spaces){
        solid(a+w/2,c+t/2,w,t,-.15,0,'roof')
        solid(a+w/2,c+t/2,w,t,4.3,4.5,'roof')
      }
      solid(0,0,14.8,.2,2.92,9)
      solid(0,-6.55,14.4,14,29.95,60,'roof')
      solid(0,-6.55,11.6,11.6,60,67,'roof')
      for(let n=0;n<6;n++)solid(0,-6.55,10-n*1.16,10-n*1.16,67+n,68+n,'roof')
    },
    blockedAt(a,b){
      const [s,d]=local(a,b)
      if(room(s,d)||d>=0&&Math.abs(s)<=7.4)return false
      let hit=false
      for(let n=0,m=7;n<8;m=n++){
        const [x,z]=ring[n],[u,v]=ring[m]
        if((z>b)!==(v>b)&&a<x+(u-x)*(b-z)/(v-z))hit=!hit
      }
      return hit
    },
    walkAt(a,b){
      const [s,d]=local(a,b)
      return room(s,d)?floor:grade(s,d)
    },
    tickEntry(a,b){
      const [s,d]=local(a,b)
      for(const {pivot,side,center} of leaves)
        pivot.rotation.y=side*1.54*Math.max(0,Math.min(1,(3.6-Math.hypot(s-center,d))/1.9))
    },
    mapAt(a,b,y){
      const [x,z]=local(a,b),r=room(x,z)
      if(r&&y>-.7&&y<4.3)return {name,plans,id:'1',room:r[4],x,z:planZ(z),planAngle:-yaw,obstacles:planObstacles}
    }
  }
}

// Market Street and crown based on Chronicle photographs 24792491/92,
// 24792488 and Wikimedia Commons May 2013. Repeated masonry details are
// estimated from bay proportions, with blank party walls on the lower shaft.
function market({T,parent,box,base,signs},at,yaw,width,leaves,grades){
  const group=new T.Group()
  const [x,z]=at(0,0),y=base+.04
  group.position.set(x,y,z);group.rotation.y=yaw;parent.add(group)
  const slab=(a,h,d,w,r,t,c,turn=0)=>{
    const [x,z]=at(a,d)
    box(x,y+h,z,w,r,t,yaw+turn,c)
  }
  if(grades){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const c=canvas.getContext('2d')
    c.fillStyle='#917467';c.fillRect(0,0,256,256)
    for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
      c.fillStyle=['#a46249','#a75b43','#985342','#b46750'][(19+row*3+col*row)%4]
      c.fillRect(col*64+row%2*32+1,row*32+1,62,30)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(18,3)
    const positions=[],uv=[],indices=[]
    for(let i=0;i<=10;i++){
      const s=-7.4+1.48*i
      positions.push(s,0,.5,s,grades[i]-y,3)
      uv.push(i/10,0,i/10,1)
      if(i<10){const n=i*2;indices.push(n,n+1,n+3,n,n+3,n+2)}
    }
    const apron=new T.BufferGeometry()
    apron.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    apron.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    apron.setIndex(indices);apron.computeVertexNormals()
    mesh(apron,new T.MeshStandardMaterial({map,roughness:.86}),0,0,0)
  }
  const metal=new T.MeshStandardMaterial({color:0xa8824e,metalness:.44,roughness:.29})
  const porcelain=new T.MeshStandardMaterial({color:0xe5dace})
  const terra=new T.MeshStandardMaterial({color:0x8a4434,roughness:.72})
  const glass=(color,opacity)=>new T.MeshStandardMaterial({color,transparent:true,opacity,
    roughness:.18,side:T.DoubleSide,depthWrite:false})
  const clear=glass(0xc2dadd,.19),tint=glass(0x638494,.41)
  function mesh(shape,paint,s,h,d,host=group){
    const m=new T.Mesh(shape,paint)
    m.position.set(s,h,d);host.add(m);return m
  }
  // The upper sashes share a single instanced glazing pass. Interior
  // shadow is inset, never painted onto the transparent panes.
  const windows=[]
  function elevation(turn,w,r,foot,head,rows){
    const a=Math.sin(turn),b=Math.cos(turn)
    const band=(s,h,p,width,height,t,c)=>slab(s*b+(r+p)*a,h,-6.55-s*a+(r+p)*b,width,height,t,c,turn)
    const pitch=w/3,step=(head-foot)/rows
    band(0,(foot+head)/2,-.6,w,head-foot,.12,'#283138')
    for(let i=0;i<=3;i++){
      const s=-w/2+i*pitch
      band(s,(foot+head)/2,-.12,.8,head-foot,.82,bone)
      band(s,(foot+head)/2,.31,.51,head-foot,.11,ivory)
      for(let k=foot+.35;k<head;k+=.72)band(s,k,.375,.56,.045,.04,sand)
      if(i===3)break
      const mid=s+pitch/2
      for(let j=0;j<rows;j++){
        const bottom=foot+j*step
        band(mid,bottom+.55,0,pitch-.8,1.1,.43,bone)
        band(mid,bottom+1.03,.23,pitch-.7,.15,.36,ivory)
        for(const sign of [-1,1])band(mid+sign*pitch*.14,bottom+(step+1.1)/2,.08,.16,step-1.1,.32,bone)
        band(mid,bottom+step-.63,.09,pitch-.8,.09,.12,iron)
        windows.push(new T.Matrix4().makeRotationY(turn).scale(new T.Vector3(pitch-.8,step-1.1,1))
          .setPosition(mid*b+r*a,bottom+(step+1.1)/2,-6.55-mid*a+r*b))
      }
    }
    for(const h of [head-.55,head-.16])band(0,h,.18,w+.82,.27,.83,ivory)
    for(let i=-6;i<=6;i++)band(i*w/13,head-.85,.31,.24,.38,.46,sand)
  }
  elevation(0,width-.65,7.05,9,50,11)
  for(const s of [-1,1]){
    slab(s*7.16,40,-6.55,.28,20,14.1,bone)
    for(let n=-3;n<=3;n++)slab(s*7.33,40,-6.55+n*2,.15,20,.34,ivory)
  }
  elevation(Math.PI,14.4,7,30,50,5)
  slab(0,50,-6.55,15.3,.36,14.9,ivory)
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2
    elevation(angle,14.1,7.05,50,55,1)
    elevation(angle,12.1,6.05,55,60,1)
    elevation(angle,10.5,5.25,60,64.9,1)
    const a=Math.sin(angle),b=Math.cos(angle)
    for(const s of [-1,1]){
      slab(5.6*s*b+5.9*a,57.7,-6.55-5.6*s*a+5.9*b,.67,5.1,.68,ivory,angle)
      mesh(new T.SphereGeometry(.47,10,8),porcelain,5.6*s*b+5.9*a,60.36,-6.55-5.6*s*a+5.9*b)
    }
    const disk=mesh(new T.CylinderGeometry(.91,.91,.3,24),new T.MeshStandardMaterial({color:0x272a2c}),
      a*5.73,67.5,-6.55+b*5.73)
    disk.rotation.order='YXZ';disk.rotation.y=angle;disk.rotation.x=Math.PI/2
    mesh(new T.TorusGeometry(1.03,.2,8,24),porcelain,a*5.91,67.5,-6.55+b*5.91).rotation.y=angle
    slab(a*5.45,66,-6.55+b*5.45,2.9,1.82,1.04,ivory,angle)
  }
  slab(0,54.99,-6.55,14.7,.18,14.7,ivory)
  const panes=new T.InstancedMesh(new T.PlaneGeometry(),tint,windows.length)
  windows.forEach((matrix,i)=>panes.setMatrixAt(i,matrix))
  group.add(panes)
  for(const [h,w] of [[60,12.8],[64.9,11.5]])slab(0,h,-6.55,w,.22,w,bone)
  mesh(new T.CylinderGeometry(5.64,5.62,2.05,32),terra,0,66,-6.55)
  mesh(new T.SphereGeometry(5.64,32,16,0,Math.PI*2,0,Math.PI/2),terra,0,67,-6.55).scale.y=1.15
  for(let i=0;i<8;i++){
    const rib=mesh(new T.TorusGeometry(5.65,.105,6,32,Math.PI),porcelain,0,67,-6.55)
    rib.scale.y=1.15;rib.rotation.y=i*Math.PI/8
  }
  mesh(new T.CylinderGeometry(.57,.84,.63,12),porcelain,0,73.56,-6.55)
  slab(0,75.6,-6.55,.068,3.8,.068,iron)

  function label(text,s,h,d,w,r,tint){
    const [a,c]=at(s,d)
    signs.push({name:text,engraved:true,theme:{tint},plaque:y+h,letterHeight:r,projection:.025,
      front:{a,c,nx:Math.sin(yaw),nz:Math.cos(yaw),l:w}})
  }
  // The centre storefront and right-hand 785 lobby have independent
  // clear openings. Only the photographed left display is fixed at grade.
  slab(0,-.07,.25,width,.14,.5,'#91897b')
  slab(0,8.09,.28,width,1.82,.48,bone)
  slab(0,8.94,.46,width+.38,.23,.76,ivory)
  for(let i=-15;i<=15;i++)slab(i*.47,8.69,.67,.16,.31,.45,sand)
  label('HUMBOLDT SAVINGS BANK',0,8.07,.53,5.4,.38,'#736655')
  for(const s of [-1,1])slab(s*(width/2-.08),3.6,.26,.16,7.2,.56,bone)
  for(const s of columns){
    const w=columnWidth(s)
    slab(s,3.6,.17,w,7.2,.64,bone)
    slab(s,.44,.2,w+.12,.88,.76,'#82766c')
    mesh(new T.CylinderGeometry(.33,.43,5.82,16),porcelain,s,3.87,.49)
    for(const h of [1,6.67,7.07])slab(s,h,.47,w+.25,.19,.89,ivory)
    for(const side of [-1,1])mesh(new T.TorusGeometry(.16,.055,6,16),porcelain,s+side*.26,6.89,.88)
  }
  // One two-sided surface per light, independent of the active map.
  function pane(a,b,lo,hi,paint,d=.05,host=group){
    mesh(new T.PlaneGeometry(b-a,hi-lo),paint,(a+b)/2,(lo+hi)/2,d,host)
  }
  for(const {center,left,right,lights} of bays){
    slab(center,6.78,.11,3.82,.84,.51,iron)
    slab(center,6.32,.12,3.82,.15,.51,brass)
    pane(left,center-.68,4.03,6.245,tint)
    pane(center-.62,center+.62,4.03,6.245,tint)
    pane(center+.68,right,4.03,6.245,tint)
    if(center!==retail){
      pane(left,right,3.01,3.425,tint)
      pane(left,right,3.555,3.87,tint)
    }
    for(const split of [-.65,.65])slab(center+split,5.12,.09,.06,2.31,.12,iron)
    slab(center,3.95,.12,3.84,.16,.26,iron)
    slab(center,2.96,.05,3.84,.1,.23,brass)
    if(center===0){
      slab(0,3.45,.14,right-left,.92,.26,iron)
      label('MEN’S WEARHOUSE',0,3.45,.28,3.12,.32,'#d9bf8a')
    }else{
      slab(center,3.49,.78,3.69,.13,1.66,'#263331')
      slab(center,3.29,1.56,3.69,.39,.1,iron)
      if(center>0)label('785',center,3.29,1.625,.69,.2,'#fcf7df')
    }
    for(const [a,b] of lights)pane(a,b,center<0 ? .36 : 0,2.91,clear)
    if(center<0){
      slab(center,.18,.05,3.84,.36,.28,iron)
    }else for(const side of [-1,1]){
      slab(center+side*(gap+.05),1.46,.07,.1,2.92,.19,brass)
    }
  }
  leaves.length=0
  for(const center of stops)for(const side of [-1,1]){
    const pivot=new T.Group()
    pivot.position.set(center+side*gap,0,0)
    group.add(pivot);leaves.push({center,side,pivot})
    const bar=(s,h,w,r,d=0)=>mesh(new T.BoxGeometry(w,r,.08),metal,-side*s,h,d,pivot)
    for(const s of [.045,gap-.045])bar(s,1.45,.09,2.9)
    bar(gap/2,.14,gap-.18,.28);bar(gap/2,2.84,gap-.18,.12)
    for(const d of [-.08,.08])bar(gap-.075,1.15,.045,.5,d)
    const mid=-side*gap/2
    pane(mid-gap/2+.09,mid+gap/2-.09,.28,2.78,clear,0,pivot)
  }

  for(const [s,d,w,t] of walls)slab(s,2.16,d,w,4.32,t,bone)
  const flooring=(s,d,w,t,lobby)=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const c=canvas.getContext('2d')
    c.fillStyle=lobby?'#eee0c8':'#815d42';c.fillRect(0,0,256,256)
    if(lobby){
      // Fine mineral streaks beneath the diamond joints.
      for(let i=0;i<14;i++){
        const x=(i*97)%256
        c.strokeStyle='rgba(129,98,68,.09)'
        c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-32,72,x+32,184,x,256);c.stroke()
      }
      c.strokeStyle='#b9a489';c.lineWidth=1.5
      c.beginPath();c.moveTo(0,0);c.lineTo(256,256);c.moveTo(0,256);c.lineTo(256,0);c.stroke()
    }else{
      c.strokeStyle='#503a2a'
      for(let i=0;i<8;i++)c.strokeRect(i*32,0,32,256)
    }
    for(let i=1;i<800;i++){
      c.fillStyle='rgba(55,37,24,.08)'
      c.fillRect((37*i)%256,(i*i+3*i)%257,1,lobby?2:15)
    }
    const map=new T.CanvasTexture(canvas)
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
    map.repeat.set(w/1.4,t/1.4)
    mesh(new T.PlaneGeometry(w,t),new T.MeshStandardMaterial({map,roughness:.51}),s,0,d).rotation.x=-Math.PI/2
  }
  for(const [a,c,w,t] of spaces){
    const mid=a+w/2
    slab(mid,4.44,c/2,w,.24,t,ivory)
    // Opaque spandrel inside the high storefront bounds the clerestory.
    slab(mid,5.81,-1.15,w,2.97,.18,'#403e38')
    if(a<0)flooring(mid,c/2,w,t,false)
    else{
      flooring(mid,c/2,w-1,t,true)
      for(const side of [-1,1]){
        slab(mid+side*1.85,-.025,c/2,.5,.05,t,iron)
        if(side<0)slab(mid-2.06,.23,c/2,.09,.46,t,iron)
        else{
          let end=0
          for(const bay of liftBays){
            const start=bay+.985
            slab(mid+2.06,.23,(end+start)/2,.09,.46,end-start,iron)
            end=bay-.985
          }
          slab(mid+2.06,.23,(end+c)/2,.09,.46,end-c,iron)
        }
        slab(mid+side*1.93,4.13,c/2,.36,.25,t,ivory)
      }
    }
  }
  // Seligman lobby photograph, 2021 upload. Portal on the right as seen
  // from Market, three bronze lift faces and black marble skirting.
  const [px,pz,pw,pt]=pier
  slab(px,.27,pz,pw,.54,pt,sand)
  slab(px,.29,pz,pw-.012,.39,pt+.012,bone)
  slab(px-.035,2.29,pz,pw-.07,3.5,pt-.1,ivory)
  slab(px,4.08,pz,pw,.16,pt,ivory)
  for(const d of liftBays){
    // Recess the paired doors behind rose stone jambs and a bronze head.
    for(const side of [-1,1])slab(6.865,1.33,d+side*.8975,.27,2.66,.175,'#c69982')
    slab(6.865,3.33,d,.27,1.34,1.97,'#c69982')
    slab(6.85,2.74,d,.24,.16,1.62,brass)
    slab(6.97,1.33,d,.06,2.66,1.62,iron)
    for(const side of [-1,1])slab(6.89,1.33,d+side*.405,.08,2.66,.79,brass)
    slab(6.69,3.36,d,.19,.68,.33,brass)
    slab(2.88,1.99,d,.15,1.68,1.28,iron)
    slab(2.97,1.99,d,.05,1.5,1.12,bone)
    for(let n=-2;n<=2;n++)slab(3.01,1.82,d+n*.17,.04,.45+.13*(2-Math.abs(n)),.13,'#75695e')
  }
  // Restricted rear return. No invented stops, directories or private floors.
  const [rx,rz,rw,rt]=rear
  slab(rx,1.54,rz-.045,rw,3.08,rt-.09,brass)
  slab(rx,3.54,rz-.045,rw,.92,rt-.09,'#574735')
  for(const side of [-1,1])slab(rx+side*.94,3.54,-11.73,.12,.92,.08,brass)
  for(const h of [.37,2.82,3.06])slab(rx,h,-11.68,1.65,.06,.035,brass)
  slab(4.9,1.52,-11.73,1.77,2.85,.08,'#aa9d83')
  const lamp=new T.MeshStandardMaterial({color:0xffebbf,emissive:0xffcf8a,emissiveIntensity:1.6})
  for(const s of [4.9,-4.4,-.48])for(const d of [-1.6,-4.6,-7.6,-10.6]){
    const hall=s>0
    slab(s,4.24,d,hall?.64:.33,.16,hall?.64:.33,brass)
    if(hall){
      for(const [h,r] of [[4.06,.295],[3.89,.17]])
        mesh(new T.CylinderGeometry(r,r,.055,16),metal,s,h,d)
    }
    const bulb=mesh(new T.SphereGeometry(hall?.27:.13,12,8),lamp,s,4.15,d)
    bulb.userData={componentId:id+'-light-'+s+'-'+d,lightSource:true}
  }
  for(const [s,power,range] of [[4.9,19,9],[-.48,14,7]]){
    const pool=new T.PointLight(0xffdda5,power,range,2)
    pool.position.set(s,3.56,-4.6)
    group.add(pool)
  }
  // Retail layout estimated. Keep the central aisle free through the turn.
  for(const [s,d,w,t] of fixtures){
    slab(s,.12,d,w,.24,t,'#4d362d')
    for(const end of [-1,1])slab(s,.9,d+end*(t/2-.07),.07,1.6,.07,brass)
    slab(s,1.66,d,.07,.07,t,brass)
    for(let n=0;n<Math.floor(t/.24);n++){
      const p=d-t/2+.2+n*.24,cloth=['#263142','#484447','#787579','#222333'][n%4]
      slab(s,1.03,p,w*.82,1.05,.16,cloth)
      slab(s,1.55,p,w*.46,.16,.16,cloth)
    }
  }
}
