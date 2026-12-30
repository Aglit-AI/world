// map-ref: taipei-liberty-square-gate
// OpenFreeMap 20261227, z14 13722/7014. © OpenStreetMap contributors.
// Taipei City, 人文景觀 p.57: 80 m overall span, 30 m height.
// https://www-ws.gov.taipei/001/Upload/430/relfile/41653/7561488/2b3aef22-8f70-4781-92d1-7e29e1afde93.pdf#page=57
// Plaza elevation https://www.tour.ne.jp/w_review/TPE/sightseeing/spot/111327/
// Dimensions between mapped footings, arch springs and roof profiles estimated.
import {handmade,preserved} from '../handmade.js'

const angle=1.075,c=Math.cos(angle),s=Math.sin(angle)
const stone='#efe9db',shadow='#cec6b7',edge='#fff9e9',tile='#25386a',ridge='#1c2b50'
const sides=[-1,1],posts=[-33.82,-22.6,-8.55,8.27,22.43,33.7]
const bays=posts.slice(1).map((right,i)=>{
  const left=posts[i],rank=Math.abs(i-2)
  return {x:(left+right)/2,r:(right-left)/2-1.84,rank,
    ledge:[16.6,15.2,13.8][rank],eave:[26.1,23.4,21.3][rank],half:[10.8,8.65,7.1][rank]}
})
const spring=5.6
const caps=posts.map((x,i)=>({x,top:[14.4,16.0,17.9,17.9,16.0,14.4][i]}))

export function apply(data,frame,key,i,j){
  if(i!==13722||j!==7014)return
  const [ox,oz]=frame.position(25.036655,121.517715)
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const shells=[],feet=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.[0]?.length||Math.hypot(h.x-ox,h.z-oz)>44)continue
    const ring=h.rim[0].map(p=>local(...p))
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
    const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),f=Math.max(...zs)
    if(l< -41||r>41||n< -9||f>9)continue
    if(l< -34&&r>34&&n< -2&&f>2)shells.push(h)
    else {
      const mid=(n+f)/2
      const index=posts.findIndex(x=>Math.abs((l+r)/2-x)<.65)
      if(index<0||Math.abs(Math.abs(mid)-6)>.86||r-l<1.65||r-l>3.25||f-n<3.8||f-n>5.9)continue
      const slot=index*2+Number(mid>0)
      if(feet.has(slot))return
      feet.set(slot,h)
    }
  }
  // One mapped assembly. Never consume a partial set or a protected neighbor.
  if(shells.length!==1||feet.size!==12||[...shells,...feet.values()].some(h=>
     preserved(h)||h.authored||h.edited||h.campusArt||h.steps||h.lift||h.model||
     h.profile||h.colonnade||h.rim.length!==1||h.reviewedShell||h.part||h.residence))return
  const id='taipei-liberty-square-gate',name='自由廣場門'
  const [dx,dz]=world(bays[2].x,4.1)
  const door={id:id+'-2-plaza',x:dx,z:dz,length:2*bays[2].r-.94,normal:angle,primary:true}
  const obstacles=[],footprints=[],features=[],doors=[]
  for(const x of posts){
    for(const [z,w,d,h] of [[0,4.62,8.2,4.95],[-5.775,2.1,3.35,1.38],[5.775,2.1,3.35,1.38]]){
      obstacles.push([x,0,z,w,h,d])
      footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])})
    }
  }
  const rooms=bays.map(({x,r},k)=>{
    const w=2*r-.94
    for(const side of sides){
      const z=side*4.1
      doors.push([x,z,w,0])
      features.push({id:id+'-'+k+(side>0?'-plaza':'-road'),kind:'exit',x,z,
        name:side>0?'自由廣場':'中山南路',outdoors:true,publicEntry:true,to:[]})
    }
    return {id:'arch-'+k,name:['南二','南一','中央','北一','北二'][k],kind:'hall',x:x-w/2,z:-4.1,w,d:8.2}
  })
  const plans=[{building:id,id:'G',floorLabel:'G',revision:3,partial:true,estimated:true,y:0,
    source:'https://www.openstreetmap.org/#map=19/25.036655/121.517715',
    rooms,doors,features,footprints,windows:[],furniture:[]}]
  const hasBeds=avenuePresent(data,local)
  let walk,doorOffset=0
  const art={id,name,door,entryId:door.id,plans,approach:24,pitch:-.18,
    wall(){},splitContact(){return true},drawElevation(b,{i,T,parent}){
      if(i!==0)return true
      // Expose all ten passage mouths to the near-door lookup.
      for(const {id,x,z} of features){
        if(b.doors.some(d=>d.id===id))continue
        const [px,pz]=world(x,z)
        const bay=bays.find(q=>q.x===x)
        b.doors.push({id,x:px,z:pz,y:b.base+.035,length:2*bay.r-.94,
          normal:z>0?angle:angle+Math.PI,primary:id===door.id})
      }
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=256
      const ctx=canvas.getContext('2d')
      if(!ctx)return true
      ctx.fillStyle='#24202a'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font='bold 205px "BiauKai","DFKai-SB","Noto Serif TC",serif'
      Array.from('自由廣場').forEach((ch,k)=>ctx.fillText(ch,128+256*k,136))
      const ink=new T.CanvasTexture(canvas)
      ink.colorSpace=T.SRGBColorSpace
      const material=new T.MeshStandardMaterial({map:ink,alphaTest:.35,roughness:.86})
      const plane=new T.PlaneGeometry(8.8,2.2)
      plane.addEventListener('dispose',function release(){
        plane.removeEventListener('dispose',release)
        material.dispose()
        ink.dispose()
      })
      // Facing the plaza, positive local X is right on the inscription.
      const [x,z]=world(bays[2].x,3.105)
      const sign=new T.Mesh(plane,material)
      sign.position.set(x,b.base+20.35,z)
      sign.rotation.y=angle
      parent.add(sign)
      return true
    },
    walkAt(px,pz){
      if(!walk)return
      return walk(...local(px,pz))
    },
    mapAt(px,pz,h){
      const [x,z]=local(px,pz)
      if(Math.abs(z)>4.1||Math.abs(h-doorOffset)>1.8)return
      const room=rooms.find(p=>x>=p.x&&x<=p.x+p.w)
      if(room)return {id:'G',name,plans,room:room.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      return obstacles.some(([u,,v,w,,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
    },
    interior(b,{store,solid,offset,ground,T,parent}){
      walk=undefined
      if(ground&&parent&&T&&Number.isFinite(b.base)){
        walk=paving(world,ground,b.base,T,parent)
        if(hasBeds)flowerBeds(T,parent,ground,world)
        doorOffset=walk?b.base+.035-ground(dx,dz):0
      }
      if(!store)return
      function hit(x,z,w,d,lo,hi){
        const [u,v]=world(x,z),y=offset.y+b.base
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,y+lo,y+hi,'wall',{noGrip:true}))
      }
      for(const {x,top} of caps){
        hit(x,0,4.62,8.2,0,4.95)
        hit(x,0,2.1,14.9,0,1.1)
        for(const side of sides){
          hit(x,side*5.53,1.78,3.06,1.1,1.38)
          hit(x,side*4.54,1.24,1.08,1.38,3.18)
        }
        hit(x,0,3.68,6.6,4.95,top)
      }
      for(const {x,r,ledge,eave,half} of bays){
        for(let k=0;k<32;k++){
          const a=k*Math.PI/32,b=(k+1)*Math.PI/32
          const left=r*Math.cos(b),right=r*Math.cos(a)
          hit(x+(left+right)/2,0,right-left,6.6,spring+r*Math.sin((a+b)/2),ledge)
        }
        hit(x,0,half*1.12,5.8,ledge,eave)
        hit(x,0,half*2,9.6,eave-.26,eave)
      }
    },
    roof(b,cap,{box,quad}){
      function block(x,y,z,w,h,d,color){
        const [u,v]=world(x,z)
        box(u,b.base+y,v,w,h,d,angle,color)
      }
      function point([x,y,z]){
        const [u,v]=world(x,z)
        return [u,b.base+y,v]
      }
      function face(a,b,c,d,color){quad(point(a),point(b),point(c),point(d),color)}
      buildGate(block,face)
      return {clipped:true,contactBounds:{underside:b.base+14,top:b.base+30},
        height(X,Z){
          const [x,z]=local(X,Z)
          let h=0
          for(const {cx,y,w,d,rise} of roofs){
            const u=Math.abs(x-cx)/w,v=Math.abs(z)/d
            if(u>1||v>1)continue
            const t=Math.min(1-v,2*(1-u))
            const a=u/(1-.5*t),q=t===1?0:v/(1-t)
            h=Math.max(h,y+profile(a,q,t,rise))
          }
          return b.base+(h||14)
        }}
    }}
  // The twelve vector parts are replaced by the buttresses of this same shell.
  const replaced=new Set(feet.values())
  for(const cell of data.cells.values()){
    for(let n=cell.houses.length-1;n>=0;n--)if(replaced.has(cell.houses[n]))cell.houses.splice(n,1)
  }
  Object.assign(shells[0],handmade,{campusArt:art,name,height:30,levels:1,shape:'flat',
    pitched:false,unknown:false,colour:stone,tile,anchor:door})
}

const roofs=[
  ...caps.map(({x,top})=>({cx:x,y:top,w:Math.abs(x)>30?6.2:3.85,d:3.75,rise:1.1})),
  ...bays.map(({x,eave,half,rank})=>({cx:x,y:eave,w:half,d:4.8,rise:3.08-.42*rank}))
]
function profile(u,v,t,rise){
  return rise*t*t+.95*Math.pow(Math.abs(u*v),3)*(1-t)
}

function buildGate(block,face){
  function roof(x,y,w,d,rise){
    // Four curved surfaces. Inset successive contours to form the hips.
    const contour=(u,v,t)=>[x+u*w*(1-.5*t),y+profile(u,v,t,rise),v*d*(1-t)]
    for(const side of sides){
      for(let a=0;a<24;a++)for(let k=0;k<5;k++){
        const u=side*(a/12-1),v=side*((a+1)/12-1),lo=k/5,hi=(k+1)/5
        face(contour(u,side,lo),contour(v,side,lo),contour(v,side,hi),contour(u,side,hi),a%2?tile:'#304678')
        face(contour(side,v,lo),contour(side,u,lo),contour(side,u,hi),contour(side,v,hi),tile)
      }
      block(x+side*w*.5,y+rise+.33,0,.32,.92,.45,ridge)
      block(x+side*w*.5,y+rise+.71,0,.48,.19,.55,tile)
    }
    block(x,y+rise,0,w+.5,.36,.44,ridge)
    // Follow the corner sweep on the fascia and soffit instead of a flat slab.
    for(const side of sides)for(let k=0;k<24;k++){
      const u=side*(k/12-1),v=side*((k+1)/12-1)
      const a=contour(u,side,0),b=contour(v,side,0)
      const lower=([x,y,z])=>[x,y-.26,z]
      face(lower(a),lower(b),b,a,edge)
      const l=contour(side,v,0),r=contour(side,u,0)
      face(lower(l),lower(r),r,l,edge)
      // Pair adjacent fascia segments around the center along the quad AC diagonal.
      if(k%2===0){
        const center=[x,y-.26,0],next=side*((k+2)/12-1)
        face(center,lower(contour(next,side,0)),lower(b),lower(a),shadow)
        face(center,lower(r),lower(l),lower(contour(side,next,0)),shadow)
      }
    }
  }
  for(const {x,top} of caps){
    block(x,2.4,0,4.45,4.8,8,stone)
    for(const y of [.25,4.46,4.81])block(x,y,0,4.62,.28,8.2,y===4.46?shadow:edge)
    block(x,(top+4.95)/2,0,3.68,top-4.95,6.6,stone)
    for(const side of sides){
      block(x,.55,side*5.72,2.1,1.1,3.46,shadow)
      block(x,1.24,side*5.53,1.78,.28,3.06,stone)
      block(x,2.28,side*4.54,1.24,1.8,1.08,stone)
    }

  }
  for(const {x,r,rank,ledge,eave,half} of bays){
    // The opening stays empty all the way through. Both facades share a soffit.
    for(let k=0;k<32;k++){
      const a=k*Math.PI/32,b=(k+1)*Math.PI/32
      const arc=(t,z,R=r)=>[x+R*Math.cos(t),spring+R*Math.sin(t),z]
      face(arc(a,3.3),arc(b,3.3),arc(b,-3.3),arc(a,-3.3),shadow)
      for(const side of sides){
        const [u,v]=side>0?[b,a]:[a,b],z=side*3.3
        const A=arc(u,z),B=arc(v,z)
        face(A,B,[B[0],ledge,z],[A[0],ledge,z],stone)
        const f=side*3.42
        face(arc(u,f),arc(v,f),arc(v,f,r+.8),arc(u,f,r+.8),k%2?edge:'#e0dacc')
      }
    }
    block(x,ledge-.21,0,2*r,.42,6.85,edge)
    // Recessed coffers and alternating cloud relief along the front and back.
    for(const side of sides){
      const count=11-2*rank
      for(let j=0;j<count;j++){
        const px=x+((j+.5)/count-.5)*2*r
        block(px,ledge-.92,side*3.35,1.63*r/count,.76,.14,shadow)
        block(px,ledge-.92,side*3.44,1.37*r/count,.58,.09,stone)
        block(px,ledge-.92,side*3.51,.32,.32,.09,edge)
      }
    }
    const width=half*1.12
    if(!rank){
      block(x,20.35,2.99,9.52,3.24,.18,edge)
      for(const side of sides){
        block(x,20.35+side*1.6,3.06,9.8,.14,.17,shadow)
        block(x+side*4.82,20.35,3.06,.14,3.34,.17,shadow)
      }
    }
    block(x,(ledge+eave)/2,0,width,eave-ledge,5.8,stone)
    for(const side of sides){
      for(const h of [ledge+.52,eave-2.35])block(x,h,side*2.97,width-.4,.22,.2,shadow)
      for(const u of sides)block(x+u*(width/2-.35),(ledge+eave)/2,side*3,.36,eave-ledge,.32,edge)
      for(let j=-3+rank;j<=3-rank;j++){
        const px=x+j*width/(7-2*rank)
        for(let step=0;step<4;step++)
          block(px,eave-1.79+.42*step,side*(3.15+.19*step),.5+.34*step,.38,1.12+.35*step,step%2?edge:shadow)
      }
    }
  }
  for(const r of roofs)roof(r.cx,r.y,r.w,r.d,r.rise)
}

// OpenFreeMap pedestrian 140594013. Inset from the closest path edges
// at x = ±52.8, z = -19.3 and +21.8. The apron is an inferred finish.
// Use one triangulation for both the visible paving and pedestrian height.
function paving(world,ground,base,T,parent){
  const cols=50,rows=19,stride=cols+1
  const vertices=[],height=[]
  const smooth=t=>t*t*(3-2*t)
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=2*i-50,z=2*j-18
    const [X,Z]=world(x,z),raw=ground(X,Z)
    if(!Number.isFinite(raw))return
    const t=smooth(Math.min(1,(50-Math.abs(x))/12,(z+18)/10,(20-z)/12))
    const y=raw+(base+.035-raw)*t
    height.push(y)
    vertices.push(X,y,Z)
  }
  const positions=[],colors=[],color=new T.Color()
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1
    // The two axial strips mark the central passage.
    const trim=i===21||i===28||j===4||j===13
    color.set(trim?'#928f89':['#cbc6ba','#cfcabe','#c7c3b9'][(i+2*j)%3])
    for(const k of [a,c,b,b,c,d]){
      positions.push(vertices[k*3],vertices[k*3+1],vertices[k*3+2])
      colors.push(color.r,color.g,color.b)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
  const mesh=new T.Mesh(geometry,material)
  mesh.name='自由廣場門'
  mesh.receiveShadow=true
  parent.add(mesh)
  return (x,z)=>{
    if(!(x> -50&&x<50&&z> -18&&z<20))return
    const u=(x+50)/2,v=(z+18)/2,i=Math.floor(u),j=Math.floor(v)
    const a=j*stride+i,b=a+1,c=a+stride,d=c+1,s=u-i,t=v-j
    return s+t<=1?height[a]*(1-s-t)+height[b]*s+height[c]*t:
      height[d]*(s+t-1)+height[b]*(1-t)+height[c]*(1-s)
  }
}

// Democracy Boulevard. Ministry of Culture volunteer guide p.5 describes
// red and green ruyi beds. NLSC PHOTO2 tile 18/112232/219560 shows the
// scalloped repeats. Colors, seasonal density and curves are estimates.
// Both cutouts belong to OSM pedestrian polygon 10533969762. No alteration
// of the axial walk, side walks, transverse footway, ponds or bridge decks.
function avenuePresent(data,local){
  for(const cell of data.cells.values())for(const site of cell.sites||[]){
    if(site.kind!=='plaza'||!site.plaza?.paths)continue
    for(const path of site.plaza.paths){
      if(path.length<20)continue
      const ring=path.map(p=>local(...p))
      if([[20.2,221.6],[44.2,221.6],[-20.9,221.7],[-45.6,221.6],
        [20.3,375.3],[-20.3,375.2]].every(([x,z])=>ring.some(([a,b])=>Math.hypot(x-a,z-b)<1.6)))return true
    }
  }
  return false
}

function avenueBeds(){
  const rows=[]
  for(const side of [-1,1]){
    const mid=side<0?-33.13:32.25
    for(const [start,end,count] of [[177.3,215.8,2],[223.5,373.4,7]]){
      const length=(end-start)/count
      for(let i=0;i<count;i++){
        const z=start+(i+.5)*length
        const edge=[]
        for(let k=0;k<72;k++){
          const a=k*Math.PI/36
          const r=.84+.115*Math.cos(3*a)-.055*Math.cos(6*a)
          edge.push([mid+9.37*r*Math.sin(a),z+length*.48*r*Math.cos(a)])
        }
        rows.push({side,mid,z,edge})
      }
    }
  }
  return rows
}

function flowerBeds(T,parent,ground,world){
  const mat=new T.MeshStandardMaterial({roughness:.96})
  const baseShape=new T.IcosahedronGeometry(1,0)
  const matrix=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),size=new T.Vector3()
  const rows=avenueBeds()
  const mesh=new T.InstancedMesh(baseShape,mat,rows.length*72*3)
  const cache=new Map()
  function sample(x,z){
    const key=x*1024+z
    if(!cache.has(key))cache.set(key,ground(...world(x,z)))
    return cache.get(key)
  }
  function height(x,z){
    const a=2*Math.floor(x/2),b=2*Math.floor(z/2),u=(x-a)/2,v=(z-b)/2
    return (1-v)*((1-u)*sample(a,b)+u*sample(a+2,b))+v*((1-u)*sample(a,b+2)+u*sample(a+2,b+2))
  }
  let n=0
  const tint=new T.Color(),axis=new T.Vector3(0,1,0)
  function cluster(x,z,dy,r,h,color){
    const [u,v]=world(x,z),y=height(x,z)
    if(!Number.isFinite(y))return
    pos.set(u,y+dy,v);size.set(r,h,r*.96)
    q.setFromAxisAngle(axis,n*2.39996)
    mesh.setMatrixAt(n,matrix.compose(pos,q,size))
    mesh.setColorAt(n++,tint.set(color))
  }
  for(const {edge,mid,z} of rows)for(const [k,[a,b]] of edge.entries()){
    cluster(a,b,.13,.67,.29,k%2?'#496a37':'#4a753f')
    const x=mid+(a-mid)*.91,y=z+(b-z)*.91
    cluster(x,y,.19,.48,.22,k%3?'#9b393b':'#b95049')
    cluster(x+.12*Math.sin(k),y+.17*Math.cos(k),.37,.19,.105,k%3?'#de5549':'#ed7b62')
  }
  mesh.count=n
  mesh.name='民主大道'
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  parent.add(mesh)
}
