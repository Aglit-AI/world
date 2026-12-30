// Qianqingmen · 乾清門 · Palace Museum 236473 · map-ref: qianqingmen-ground
// https://www.dpm.org.cn/explore/building/236473.html
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg
// https://picx.zhimg.com/v2-a14cc51185920d6f4981a51ebe8a1975_r.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Only the visitor threshold and its stairs. The five bay grid and rear
// door line fit the existing roof, not a surveyed reconstruction. The
// outside courts, flanking wings and raised imperial way are separate.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='qianqingmen',name='Gate of Heavenly Purity · 乾清门'
const yaw=.025,c=Math.cos(yaw),s=Math.sin(yaw),sides=[-1,1]
const half=14.43,end=7.44,span=18.35,lip=10.06,rise=1.5
const white='#dfd8c8',ash='#aea693',red='#ab3725',wine='#78291e'
const gold='#e8ae4b',bronze='#ad6a27',blue='#173f61',jade='#247462'
const flights=[
  {k:1,axis:5.48,r:1.94,toe:14.17},
  {k:1,axis:-6.92,r:1.63,toe:14.10},
  {k:1,axis:-.80,r:3.04,toe:17.31,royal:true},
  {k:-1,axis:6.17,r:1.63,toe:14.64},
  {k:-1,axis:-8.60,r:1.61,toe:14.64}
]

export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [u,v]=frame.position(39.9158956,116.3908139)
  const cx=u-8.83,cz=v-217.03
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
  const candidates=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||Math.abs(h.x-cx)>21||Math.abs(h.z-cz)>17)continue
    if((h.height===5||h.height===10)&&Math.abs(h.x-cx)<5&&h.rim[0].length>=12)return
    if(h.rim.length===1)candidates.add(h)
  }
  function find(height,...points){
    const hits=[...candidates].filter(h=>h.height===height&&h.rim[0].length===points.length&&
      points.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-u-x,b-v-z)<.66)))
    return hits.length===1?hits[0]:null
  }
  // 406323780, 6382188390 and 88543070. vector.js decodes signed heights.
  // Front stone is 1 m (streets floor 3 m), north 3 m, shell 10 m.
  const body=find(10,[-23.03,-209.34],[-23.49,-224],[5.37,-224.91],[5.83,-209.8])
  const deck=find(3,[-28.07,-226.74],[8.57,-227.66],[9.49,-207.51],[-27.61,-206.59])
  const rear=find(3,[5.37,-222.62],[5.37,-224.91],[-23.49,-224],[-23.49,-221.25],
    [-27.61,-221.25],[-28.07,-226.74],[8.57,-227.66],[9.03,-222.62])
  const stairs=[
    find(3,[-5.17,-207.05],[-1.04,-207.05],[-1.04,-202.93],[-4.71,-202.93]),
    find(3,[-17.07,-206.59],[-13.87,-207.05],[-13.87,-202.93],[-17.07,-202.93]),
    find(3,[-12.49,-207.05],[-6.54,-207.05],[-6.08,-199.72],[-12.49,-199.72]),
    find(3,[-4.71,-227.2],[-4.71,-231.78],[-1.5,-231.78],[-1.04,-227.2]),
    find(3,[-19.37,-226.74],[-19.37,-231.32],[-16.16,-231.32],[-16.16,-226.74])
  ]
  const all=[body,deck,rear,...stairs]
  if(new Set(all).size!==8||all.some(h=>!h||h.campusArt||h.part||h.model||h.edited||
    h.authored||h.protected||h.steps||h.colonnade||h.profile||h.detailTier===1))return
  const common={...handmade,unknown:false,pitched:false,shape:'flat',east:null}
  const datum=g=>g(cx,cz)+rise
  // Recompute at bake time so contacts and visible treads use the same
  // ground. Use the highest point across each narrow step band at its toe.
  function grades(g){
    const y=datum(g)
    return flights.map(f=>{
      const {toe,k,axis,r}=f
      const n=Math.ceil(2*r/.52),w=2*r/n
      const samples=Array.from({length:n+1},(_,i)=>g(...world(axis-r+i*w,k*toe)))
      const count=Math.max(10,1+Math.ceil((y-Math.min(...samples))/.175))
      const pitch=(toe-lip)/count
      const start=samples.slice(1).map((v,i)=>Math.max(v,samples[i])+.045)
      function height(x,z){
        const j=Math.max(0,Math.min(count-1,Math.floor((toe-k*z)/pitch)))
        const h=start[Math.min(n-1,Math.max(0,Math.floor((x-axis+r)/w)))]
        return h+(y-h)*j/(count-1)
      }
      return {...f,n,w,start,pitch,height,count}
    })
  }
  const art=threshold(world,local,cx,cz,datum,grades)
  Object.assign(body,common,{name,colour:red,tile:wine,campusArt:art})
  function mount(h,x,z,w,d,flight){
    h.rim=[[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>world(x+a*w/2,z+b*d/2))]
    Object.assign(h,common,{x:world(x,z)[0],z:world(x,z)[1],steps:{flight},colour:ash,
      campusArt:{wall(){},roof(){return null},splitContact(){return true},blockedAt(){return false}}})
  }
  // Rear landing and front podium abut under the rear lintel. No second
  // horizontal face for the overlapping U-shaped foundation.
  for(const [h,a,b,rows] of [[deck,-end,lip,14],[rear,-lip,-end,2]]){
    mount(h,0,(a+b)/2,2*span,b-a,(bld,{box,ground})=>{
      const y=datum(ground),[X,Z]=world(0,(a+b)/2)
      box(X,y-1.34,Z,span*2,2.5,b-a,yaw,ash)
      for(let j=0;j<rows;j++)for(let i=0;i<20;i++){
        const w=span/10,d=(b-a)/rows,[x,z]=world((i-9.5)*w,a+(j+.5)*d)
        box(x,y-.045,z,w,.09,d,yaw,['#c7bfb0','#bcb4a7','#cec6b7'][(i+2*j+i*j)%3])
      }
      return ()=>y
    })
  }
  stairs.forEach((h,index)=>{
    const {axis,k,r,toe}=flights[index]
    mount(h,axis,k*(toe+lip)/2,2*r,toe-lip,(b,{box,ground})=>{
      const {count,n,w,pitch,height,start}=grades(ground)[index]
      for(let j=0;j<count;j++)for(let i=0;i<n;i++){
        const z=k*(toe-(j+.5)*pitch),x=axis-r+(i+.5)*w
        const [X,Z]=world(x,z),bottom=start[i]-.6,t=height(x,z)
        box(X,(bottom+t)/2,Z,w,t-bottom,pitch,yaw,j%2?'#c6beae':'#d1caba')
      }
      return (X,Z)=>height(...local(X,Z))
    })
  })
}

function threshold(world,local,cx,cz,datum,grades){
  const [dx,dz]=world(5.78,end-.64)
  const door={id:id+'-south-east',x:dx,z:dz,normal:yaw,length:4.66,primary:true}
  const pieces=[],solids=[],obstacles=[],features=[],footprints=[],doors=[]
  const room={id:'gate',name:'Gate hall',kind:'hall',x:-half,z:-end+.46,w:2*half,d:2*end-1.10}
  const plans=[{id:'G',building:id,floorLabel:'G',revision:1,estimated:true,y:0,
    source:'https://www.dpm.org.cn/explore/building/236473.html',
    rooms:[room],doors,features,footprints,windows:[],furniture:[]}]
  const exits=[]
  for(const k of sides)for(const side of sides){
    const x=side*(k>0?5.78:5.79),z=k>0?end-.64:-end+.46,w=k>0?4.66:3.76
    const label=id+(k>0?'-south':'-north')+(side>0?'-east':'-west')
    doors.push([x,z,w,0])
    features.push({id:label,kind:'exit',x,z,name:k>0?'Qianqingmen Square':'Inner Court',
      outdoors:true,publicEntry:true,to:[]})
    const [X,Z]=world(x,z)
    exits.push({id:label,x:X,z:Z,length:w,normal:k>0?yaw:yaw+Math.PI,primary:label===door.id})
  }
  function add(x,z,w,d,lo,hi,t,hit=false){
    const p={x,z,w,d,lo,hi,t}
    pieces.push(p)
    if(!hit)return
    solids.push(p)
    if(lo>=2||hi<=0||Math.abs(z)>=end)return
    obstacles.push([x,lo,z,w,hi-lo,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }
  // Three rear openings. The paired side doors stand secured against
  // the reveals. The central route stops at the ceremonial double leaf.
  const rear=-end+.46
  for(const sign of sides){
    add(sign*(half-.2),0,.4,2*end,0,6.42,red,true)
    add(sign*11.43,rear,5.6,.4,0,6.42,red,true)
    add(sign*2.86,rear,1.50,.4,0,6.42,wine,true)
    add(sign*8.30,rear,.66,.4,0,6.42,wine,true)
    add(sign*1.055,rear,2.11,.25,0,5.54,red,true)
    for(let i=0;i<9;i++)for(let j=0;j<9;j++)
      add(sign*(.15+i*.226),rear+.155,.092,.06,.43+j*.57,.53+j*.57,gold)
    const lane=sign*5.79
    for(const k of sides){
      const x=lane+k*2.06
      add(x,rear+1.07,.24,2.14,0,5.54,red,true)
      for(let j=0;j<5;j++)add(x-k*.15,rear+1.07,.06,2.08,.48+j*1.12,.61+j*1.12,wine,true)
    }
  }
  add(0,rear,4.22,.4,5.54,6.42,blue,true)
  for(const k of sides)add(k*5.79,rear,4.36,.4,5.54,6.42,blue,true)
  const shafts=[]
  for(const k of sides){
    const z=k>0?end-.64:rear+.63
    for(const x of [-13.53,-8.67,-2.89,2.89,8.67,13.53]){
      // The rear jambs carry the rear beam where the leaves fold back.
      if(k<0&&Math.abs(x)<10)continue
      shafts.push([x,z])
      add(x,z,1.12,1.12,0,.38,white,true)
      add(x,z,.94,.94,.38,.52,ash)
      // Shaft drawn round below. Its square shoe contains the contact.
      solids.push({x,z,w:.84,d:.84,lo:.38,hi:5.8})
      add(x,z,.93,.93,5.62,5.8,gold)
    }
    for(let j=-2;j<=2;j++){
      const x=j*5.4
      if(k>0&&!j)continue
      add(x,z+k*.49,4.42,.08,6.59,7.26,jade)
      add(x,z+k*.56,3.77,.06,6.78,7.04,gold)
    }
    add(0,z,27.94,.9,6.42,7.56,blue)
    for(let i=-9;i<=9;i++){
      const x=i*1.46
      for(let j=0;j<3;j++){
        add(x,z+k*j*.16,.52+j*.37,.66+j*.16,5.8+j*.205,6.005+j*.205,j===1?blue:jade)
        add(x,z+k*(.37+j*.24),.18,.08,5.84+j*.205,5.97+j*.205,gold)
      }
    }
  }
  for(const x of [-8.67,-2.89,2.89,8.67])for(const z of [-2.27,2.27]){
    shafts.push([x,z])
    add(x,z,1.12,1.12,0,.38,white,true)
    solids.push({x,z,w:.84,d:.84,lo:.38,hi:6.42})
    add(x,z,.97,.97,6.12,6.42,jade)
  }
  for(const z of [-2.27,2.27])add(0,z,28,.6,6.42,7.56,blue)
  add(0,end-.08,2.26,.34,5.18,7.48,gold,true)
  // White-marble parapets terminate at the actual stair openings.
  for(const k of sides){
    let a=-span
    const gaps=flights.filter(f=>f.k===k).map(f=>[f.axis-f.r,f.axis+f.r])
    if(k<0)gaps.push([-5.12,2.84]) // existing raised central way
    gaps.sort((a,b)=>a[0]-b[0]).push([span,span])
    for(const [b,next] of gaps){
      const w=b-a,x=(a+b)/2,z=k*(lip-.2)
      if(w>.05){
        add(x,z,w,.38,0,.23,ash,true)
        add(x,z,w,.26,.23,.78,white,true)
        add(x,z,w,.34,.78,.95,white,true)
        const n=Math.max(1,Math.ceil(w/1.5))
        for(let i=0;i<n;i++)add(a+(i+.5)*w/n,z,Math.min(w,.28),.35,.95,1.26,white)
      }
      a=next
    }
  }
  // Gilded guardians flank the carved imperial approach at court grade.
  const lions=[-3.28,1.68]
  let floor,ground,runs=[],ceiling
  function rails(put){
    for(const {k,axis,r,toe,pitch,count,height,royal} of runs){
      for(const side of sides){
        const x=axis+side*(r-.175)
        for(let j=0;j<count;j++){
          const z=k*(toe-(j+.5)*pitch),h=height(x,z)
          put(x,z,.35,pitch,h,h+.23,white)
          put(x,z,.23,pitch,h+.8,h+1.01,white)
          if(j%3===0||j===count-1)put(x,z,.25,.25,h+.23,h+1.21,ash)
        }
      }

    }
  }

  const flight=(x,z)=>runs.find(f=>z*f.k>lip&&z*f.k<=f.toe&&Math.abs(x-f.axis)<=f.r)
  const onDeck=(x,z)=>Math.abs(x)<=span&&Math.abs(z)<=lip
  function blocked(x,z){
    const f=flight(x,z)
    return solids.some(p=>p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
      !!f&&(Math.abs(x-f.axis)>f.r-.35||f.royal&&Math.abs(x-f.axis)<1.19)||
      lions.some(a=>Math.abs(x-a)<.8&&Math.abs(z-18.42)<.88)
  }
  return {id,name,door,plans,entryId:door.id,approach:24,pitch:-.18,
    paved(X,Z){const [x,z]=local(X,Z);return onDeck(x,z)||!!flight(x,z)},
    components:[{id:'painted timber',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    blockedAt(X,Z){return blocked(...local(X,Z))},
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      if(floor==null)return
      return onDeck(x,z)?floor:flight(x,z)?.height(x,z)
    },
    mapAt(X,Z,h){
      const [x,z]=local(X,Z)
      if(floor==null||Math.abs(x)>=half||z<=room.z||z>=room.z+room.d||blocked(x,z)||
        Math.abs(h+ground(dx,dz)-floor)>2.5)return
      return {id:'G',name,room:room.name,plans,x,z,obstacles,planAngle:-yaw,outline:true}
    },
    interior(b,{ground:g,store,solid,offset}){
      ground=g;floor=datum(g);runs=grades(g)
      ceiling=b.eave-.22-floor
      if(!store)return
      function hit(x,z,w,d,lo,hi){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,offset.y+lo,offset.y+hi,'wall',{noGrip:true}))
      }
      for(const p of solids)hit(p.x,p.z,p.w,p.d,floor+p.lo,floor+p.hi)
      rails(hit)
      const royal=runs.find(f=>f.royal)
      for(let j=0;j<royal.count;j++){
        const z=royal.toe-(j+.5)*royal.pitch,h=royal.height(royal.axis,z)
        hit(royal.axis,z,2.38,royal.pitch,h,h+.38)
      }
      for(const x of lions){
        const h=g(...world(x,18.42))
        hit(x,18.42,1.6,1.76,h-.42,h+2.84)
      }
    },
    drawElevation(b,{i,box,quad,parent,T}){
      if(i!==0)return true
      if(!ground)return false
      const y=floor
      const at=(x,h,z)=>{const [u,v]=world(x,z);return [u,h,v]}
      for(const p of pieces)box(...at(p.x,y+(p.lo+p.hi)/2,p.z),p.w,p.hi-p.lo,p.d,yaw,p.t)
      for(const exit of exits)b.doors.push({...exit,y})
      rails((x,z,w,d,l,h,t)=>box(...at(x,(l+h)/2,z),w,h-l,d,yaw,t))
      // Inclined imperial stone, flanked by actual treads. Folded raised
      // scrolls and edge fillets use the same slope, no hovering flat decal.
      const f=runs.find(f=>f.royal)
      const top=floor+.29,foot=f.height(f.axis,f.toe)+.29
      const level=z=>top+(foot-top)*(z-lip)/(f.toe-lip)
      const face=(x,z,h=0)=>at(f.axis+x,level(z)+h,z)
      quad(face(-1.19,lip),face(-1.19,f.toe),face(1.19,f.toe),face(1.19,lip),white)
      for(const k of sides){
        const x=k*1.19
        quad(face(x,lip),face(x,f.toe),face(x,f.toe,-.48),face(x,lip,-.48),ash)
        quad(face(x*.88,lip,.042),face(x*.88,f.toe,.042),face(x*.94,f.toe,.042),face(x*.94,lip,.042),ash)
      }
      for(const z of [lip,f.toe])
        quad(face(-1.19,z),face(1.19,z),face(1.19,z,-.44),face(-1.19,z,-.44),ash)
      for(let j=0;j<60;j++){
        const path=i=>[.61*Math.sin(i*Math.PI/10),lip+.45+i*(f.toe-lip-.9)/60]
        const [x,z]=path(j),[u,v]=path(j+1)
        for(const k of sides)quad(face(x,z,.09),face(u,v,.09),face(u+k*.19,v),face(x+k*.19,z),k<0?'#f2ede1':'#c5bcad')
      }
      // Fit below the retained mapped roof and its .22 m slab.
      for(const k of sides){
        const z=k>0?end-.64:rear+.63
        if(ceiling>7.56)box(...at(0,y+(ceiling+7.56)/2,z),27.94,ceiling-7.56,.90,yaw,wine)
        if(ceiling>7.90)for(let i=-5;i<=5;i++){
          const h=ceiling-7.76
          box(...at(i*2.48,y+7.66+h/2,z+k*.51),2.24,h,.12,yaw,blue)
          box(...at(i*2.48,y+7.66+h/2,z+k*.61),1.88,.10,.08,yaw,gold)
        }
        if(ceiling>6.42)box(...at(k*(half-.2),y+(ceiling+6.42)/2,0),.4,ceiling-6.42,2*end,yaw,red)
      }
      quad(at(-half,y+ceiling,-end),at(half,y+ceiling,-end),at(half,y+ceiling,end),at(-half,y+ceiling,end),wine)
      for(let i=-10;i<=10;i++)box(...at(i*1.28,y+ceiling-.14,0),.2,.28,2*end,yaw,jade)
      const root=new T.Group()
      root.position.set(cx,y,cz);root.rotation.y=yaw
      parent.add(root)
      // Round posts and the two lions share one indexed-source colour batch.
      const pos=[],rgb=[]
      function part(g,x,h,z,w,v,d,paint){
        const col=new T.Color(paint),p=g.attributes.position
        for(let j=0;j<(g.index?.count??p.count);j++){
          const n=g.index?g.index.getX(j):j
          pos.push(x+p.getX(n)*w,h+p.getY(n)*v,z+p.getZ(n)*d)
          rgb.push(col.r,col.g,col.b)
        }
      }
      const column=new T.CylinderGeometry(.39,.42,1,16)
      for(const [x,z] of shafts){
        const h=Math.abs(z)>5?5.62:6.12
        part(column,x,(h+.38)/2,z,1,h-.38,1,red)
      }
      const ball=new T.SphereGeometry(1,10,7)
      for(const x of lions){
        const z=18.42,h=ground(...world(x,z))
        const cast=(a,b,c,w,v,d,t=gold)=>part(ball,x+a,h-y+b,z+c,w,v,d,t)
        for(const [lo,hi,w,d,t] of [[-.42,.22,1.6,1.76,ash],[.22,.75,1.4,1.56,white],[.75,.93,1.58,1.74,ash]])
          box(...at(x,h+(lo+hi)/2,z),w,hi-lo,d,yaw,t)
        cast(0,1.32,-.23,.54,.47,.57,bronze)
        cast(0,1.68,.06,.43,.71,.48)
        cast(0,2.34,.23,.53,.49,.51,bronze)
        cast(0,2.24,.62,.34,.22,.22)
        cast(0,2.35,.8,.17,.08,.09,bronze)
        for(const k of sides){
          cast(k*.39,1.27,-.32,.23,.34,.39)
          cast(k*.29,1.39,.34,.14,.44,.17)
          cast(k*.29,1.055,.48,.18,.14,.23)
          cast(k*.19,2.46,.68,.085,.045,.04,'#563522')
          cast(k*.48,2.39,.37,.106,.19,.1)
        }
        for(let j=0;j<13;j++){
          const a=j*2*Math.PI/13
          cast(.48*Math.cos(a),2.35+.45*Math.sin(a),.24,.102,.10,.12)
        }
      }
      column.dispose();ball.dispose()
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.computeVertexNormals()
      const castings=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.56}))
      castings.castShadow=castings.receiveShadow=true
      root.add(castings)
      const board=document.createElement('canvas')
      board.width=192;board.height=192
      const ink=board.getContext('2d')
      ink.fillStyle='#133462';ink.fillRect(0,0,192,192)
      ink.fillStyle='#eec773';ink.font='bold 57px serif';ink.textAlign='center'
      for(let j=0;j<3;j++)ink.fillText('乾清門'[j],96,52+j*60)
      const paintMap=new T.CanvasTexture(board)
      paintMap.colorSpace=T.SRGBColorSpace
      const plaque=new T.Mesh(new T.PlaneGeometry(2.04,2.10),new T.MeshStandardMaterial({map:paintMap}))
      plaque.position.set(0,6.33,end+.096)
      root.add(plaque)
      plaque.material.addEventListener('dispose',()=>paintMap.dispose())
      const rain=G.sys.rainCovers??=new Map()
      const volumes=[{x:0,z:0,w:half*2,t:end*2,bottom:-.25,top:ceiling}]
      const mount=()=>{if(parent.parent&&root.parent===parent)rain.set(root,volumes)}
      const retire=()=>rain.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      bindVisitSlab(ground,parent,[cx,cz,c,s],[[-span,span,-lip,lip]])
      return true
    }}
}
