// map-ref: q2583681-grand-hall
// 2026-12-28, Grand Egyptian Museum, Giza. Partial public ground level.
// OSM geometry, OpenFreeMap 20261220_080001_pt 14/9608/6759 feature 167831213.
// https://gem.eg/en/visit/plan-your-visit/museum-maps/
// https://gem-pulse.com/gemdc/GEM_Digital_Map_English.pdf pp1–2
// Hanging Obelisk plaza -> projecting entrance -> Grand Hall, Ramesses II.
// Visitor diagram (undated) establishes adjacency, not survey dimensions.
// https://cdn.gem.eg/media/5742/20221104-dsc_4372-edit-copy.jpeg?ver=2025.10.01.01
// https://www.sgr-tours.de/image/720x480/988241-507479-2.webp
// https://cloudfront-eu-central-1.images.arcpublishing.com/thenational/W6RQ2WLNPNGYDMCEGCWWYANRTE.JPG
// Triangular facade, screened fronts, roof ribs and reflecting pool from
// photos. Estimated door axis on east return, motion, seating, levels,
// gallery boundaries and lighting. No onward gallery or stair access here.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q2583681',name='Grand Egyptian Museum',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==9608||j!==6759)return
  const [cx,cz]=frame.position(29.99490482372906,31.119643449783325)
  const m=frame.span/4096
  let owner
  const copies=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id){owner=b;continue}
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered||b.edited||b.detailTier===1)continue
    const ring=b.rim?.[0]
    if(!ring||![[1104,3599],[1160,3670],[1289,3833]].every(([u,v])=>
      ring.some(([x,z])=>Math.hypot(x-cx-(u-1186)*m,z-cz-(v-3686.5)*m)<1.2)))continue
    const index=ring.findIndex(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length]
      return Math.hypot((x+u)/2-cx,(z+v)/2-cz)<1&&Math.abs(Math.hypot(x-u,z-v)-39.46*m)<1
    })
    if(index<0)continue
    copies.push({cell,b,index})
  }
  if(!owner){
    const first=copies[0]
    if(!first)return
    const {b,index}=first,ring=b.rim[0]
    const [x,z]=ring[index],[u,v]=ring[(index+1)%ring.length]
    const art=hall((x+u)/2,(z+v)/2,Math.atan2(Math.abs(v-z),-Math.abs(u-x)),Math.hypot(u-x,v-z)/2,index,b.rim)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:24,
      shape:'flat',pitched:false,unknown:false,colour:'#dfbd8d',tile:'#c6ac89'})
    owner=b
  }
  // Reconcile exact ordinary copies before drawing and climb contacts.
  // Leave other parts, the southern tile and the internal court intact.
  function sameRing(r,q){
    if(r.length!==q.length)return false
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.35
    const start=q.findIndex(p=>near(r[0],p))
    return start>=0&&[1,-1].some(dir=>r.every((p,i)=>near(p,q[(start+dir*i+q.length)%q.length])))
  }
  for(const {cell,b} of copies){
    // The 46 m shell can carry the court missing from the visit.
    // Match all 28 exterior vertices before reconciling either variant.
    if(b===owner||b.height!==46||owner.rim[0].length!==28||!sameRing(owner.rim[0],b.rim[0]))continue
    if(b.rim.length>2||owner.rim.length>2)continue
    const court=b.rim[1],existing=owner.rim[1]
    if(court&&court.length!==4||existing&&existing.length!==4)continue
    if(court&&existing&&!sameRing(court,existing))continue
    // Keep the same outer edge order and door index. The district roof,
    // courtyard walls and blockedAt all consume this same ring array.
    if(court&&!existing)owner.rim.push(court)
    const n=cell.houses.indexOf(b)
    if(n>=0)cell.houses.splice(n,1)
  }
}

function hall(dx,dz,angle,half,index,rings){
  const c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const door={x:dx,z:dz,length:3.2,normal:angle,primary:true}
  const rooms=[],features=[],lights=[],parts=[],hits=[],seats=[],footprints=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:1,y:0,estimated:true,partial:true,
    source:'https://gem-pulse.com/gemdc/GEM_Digital_Map_English.pdf#page=2',
    rooms,features,doors:[[0,0,3.2,0],[ -1.5,-22,14,0]],footprints,furniture:[],windows:[]}
  const plans=[plan]
  const sand='#d8b183',cream='#f5e2bf',metal='#65554a',oak='#885635',dark='#413830'
  // All depths positive inwards. Slabs and roof never enter furniture.
  function add(x,d,y,w,h,t,color,kind){
    const p={x,z:-d,y,w,h,t,color,kind}
    if(color)parts.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='slab'||kind==='exhibit'||y-h/2>=2)return
    const l=x-w/2,r=x+w/2,a=-d-t/2,b=-d+t/2
    footprints.push({kind,points:[[l,a],[r,a],[r,b],[l,b]]})
  }
  function room(key,label,x,a,w,b){
    rooms.push({id:key,name:label,x:x-w/2,z:-b,w,d:b-a,kind:'hall'})
    add(x,(a+b)/2,-.15,w,.3,b-a,'#ad967b','slab')
    add(x,(a+b)/2,21.2,w,.4,b-a,cream,'slab')
    for(let j=0;j<b-a;j+=2){
      add(x,a+j+.01,.004,w,.008,.02,'#706256')
      add(x,a+j+.12,20.73,w,.54,.24,sand)
    }
    for(let i=1;i<w;i+=2)add(x-w/2+i,(a+b)/2,.005,.018,.01,b-a,'#766452')
    for(let i=1;i<w;i+=3)add(x-w/2+i,(a+b)/2,20.32,.18,.28,b-a,metal)
  }
  room('entrance','Main Entrance',-1.5,0,14,22)
  room('hall','Grand Hall',-4,22,28,62)
  features.push({id:id+'-main',kind:'exit',x:0,z:0,to:[],publicEntry:true,outdoors:true,name:'Main Entrance'})
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const wall=(x,d,w,t)=>add(x,d,10.5,w,21,t,sand,'partition')
  for(const [a,b] of [[-half,-8.82],[5.82,half]])
    if(b>a)wall((a+b)/2,.6,b-a,.28)
  wall(-8.66,11,.32,22);wall(5.66,11,.32,22)
  wall(-13.25,21.84,9.5,.32);wall(7.75,21.84,4.5,.32)
  wall(-18.16,42,.32,40);wall(10.16,42,.32,40);wall(-4,62.16,28,.32)
  // Continuous opening through both skins. Sliding leaves park behind
  // fixed panes with a separate track on the interior side.
  for(const k of signs){
    const w=half-1.6
    add(k*(1.6+w/2),0,11.96,w,24,.07,null,'partition')
    for(let i=0;i<5;i++){
      const x=1.6+w*i/5,h=3.2+17.8*(half-x)/w
      add(k*x,0,h/2,.12,h,.19,metal)
    }
  }
  add(0,0,12.1,3.2,17.8,.07,'glass','partition')
  add(0,0,22.46,3.2,2.92,.46,sand)
  for(const y of [3.3,7,11,15,19])add(0,0,y,3.2+2*(half-1.6)*(21-y)/17.8,.18,.21,metal)
  // Slotted timber screens and shaded stone bays on both flanks.
  for(const x of [-17.92,9.92])for(let i=0;i<8;i++){
    const d=24.5+5*i
    add(x,d,9,.15,15,4.94,oak)
    for(let j=0;j<5;j++)add(x+(x<0?.1:-.1),d+j-2,7+(i+j)%5,.08,3+j%3,.22,dark)
    add(x,d,1,.18,2,4.95,metal)
  }
  for(const x of [-14,6])for(const d of [28,55]){
    seats.push([x,-d])
    add(x,d,.46,2.78,.12,.56,oak,'furniture')
    for(const k of signs)add(x+k*1.07,d,.2,.16,.4,.5,metal)
  }
  for(const x of [-12,4])for(const d of [25,37,49,59]){
    lights.push([x,6.4,-d])
    add(x,d,13.4,.075,13.8,.075,metal)
    add(x,d,6.4,.86,.22,.86,'lamp')
  }
  // Dark reflecting basin and granite island. Keep visitors on the
  // perimeter paving. One low barrier footprint owns the whole exhibit.
  add(-4,43,.085,9,.15,21,'#34454a','partition')
  add(-4,43,.18,8.75,.04,20.75,'water')
  add(-4,40,6,3,11,3,null,'exhibit')
  const obstacles=hits.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2&&p.kind!=='slab'&&p.kind!=='exhibit')
    .map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.t])
  let floor,terrain,origin,slide=0,last=0
  const leafX=(k,amount)=>k*(.8+1.76*amount)
  const moving=signs.map(k=>({k,x:leafX(k,0),z:-.24,w:1.6,t:.06}))
  // A visitor at the threshold fully opens both leaves. Review this
  // reachable pose without changing the live collision or travel checks.
  const live=obstacles.concat(moving.map(p=>p.row=[p.x,0,p.z,p.w,3.2,p.t]))
  function reviewObstacles(){
    if(!moving.every(p=>p.hit&&p.group))return live
    return obstacles.concat(moving.map(p=>[leafX(p.k,1),0,p.z,p.w,3.2,p.t]))
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.row[0]=leaf.x=leafX(leaf.k,slide)
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2
  const groundBlocks=hits.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2)
  const art={id,door,entryId:id+'-main',approach:12,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},{
      id:'colossus-spot',glass:false,lightSource:true,
      light:{kind:'lamp',position:displayLamp,floorId:'G',color:'#ffecd1',control:'always',groupId:id}
    },...lights.map((position,i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:i=>i===index,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>contains(p,x,z)))return true
      if(locate(x,z))return false
      let inside=false
      // Even-odd occupancy in the district frame leaves the court open.
      for(const rim of rings)for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>pz)!==(v>pz)&&px<(u-a)*(pz-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      update()
      if(locate(x,z))return floor
      if(z>=0&&z<=16&&Math.abs(x)<=6)return floor+(terrain(px,pz)-floor)*z/16
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=-.28||feet<-.45||feet>3.2)return
      update()
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-angle,outline:true,
        estimated:true,partial:true,trainingEligible:false,
        obstacles:live,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=b.base+.08
      origin=offset
      if(!store)return
      for(const p of hits){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,'wall',{noGrip:true}))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.8,.03,angle,y,y+3.2,'smooth',
          {sweepRadius:3,noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==index)return false
      const base=floor??b.base+.08
      // Register only with the detailed street block. Both room slabs
      // own their rendered ground cut until that block is disposed.
      // The west court and sloping exterior apron retain their terrain.
      const [entry,hall]=rooms
      const centerX=hall.x+hall.w/2,centerZ=hall.z+hall.d/2
      parent.userData.forumCut=[...world(centerX,centerZ),c,s,hall.w/2,hall.d/2,
        entry.x+entry.w/2-centerX,entry.z+entry.d/2-centerZ,entry.w/2,entry.d/2]
      b.doors.push({...door,y:base})
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const geo=new T.BoxGeometry(),materials={
        glass:new T.MeshStandardMaterial({color:0xaad1d6,opacity:.23,transparent:true,roughness:.16,depthWrite:false}),
        lamp:new T.MeshStandardMaterial({color:0xffedc8,emissive:0xffd19d,emissiveIntensity:1.2}),
        water:new T.MeshStandardMaterial({color:0x304449,roughness:.11,metalness:.38}),
        rail:new T.MeshStandardMaterial({color:0x534037})
      }
      // Two sloped glazed fields meet the central transom. Use the same
      // diagonal for the opaque spandrels so no pane sits behind a wall.
      materials.glass.side=T.DoubleSide
      materials.fascia=new T.MeshStandardMaterial({color:0xdab887,side:T.DoubleSide})
      const faces=[]
      for(const k of signs){
        const mid=1.6*k,edge=half*k
        for(const [mat,a,b,h,j] of [['glass',-.08,-.08,3.2,21],['fascia',21,3.2,23.92,23.92]]){
          const g=new T.BufferGeometry()
          g.setAttribute('position',new T.Float32BufferAttribute([
            mid,a,0,edge,b,0,edge,h,0,mid,a,0,edge,h,0,mid,j,0],3))
          g.computeVertexNormals()
          faces.push(g)
          mesh(root,mat,0,0,0,1,1,1,g)
        }
        const beam=mesh(root,'rail',k*(half+1.6)/2,12.1,0,.64,Math.hypot(half-1.6,17.8),.72)
        beam.rotation.z=k*Math.atan2(half-1.6,17.8)
      }
      function mesh(owner,mat,x,y,z,w,h,t,g=geo){
        const m=new T.Mesh(g,materials[mat])
        m.position.set(x,y,z);m.scale.set(w,h,t)
        m.userData.lightSource=mat==='lamp'
        owner.add(m)
        return m
      }
      for(const p of parts){
        if(materials[p.color])mesh(root,p.color,p.x,p.y,p.z,p.w,p.h,p.t)
        else{
          const [x,z]=world(p.x,p.z)
          box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
        }
      }
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        mesh(group,'glass',0,1.6,0,1.6,3.2,.03).onBeforeRender=update
        mesh(group,'rail',-leaf.k*.77,1.6,0,.06,3.2,.06)
        for(const h of [.06,3.14])mesh(group,'rail',0,h,0,1.6,.12,.06)
      }
      ramesses(T,root,materials)
      const [lx,ly,lz]=displayLamp
      mesh(root,'rail',lx,(ly+20.4)/2,lz,.06,20.4-ly,.06)
      mesh(root,'rail',lx,ly+.16,lz,.45,.3,.45)
      mesh(root,'lamp',lx,ly,lz,.38,.04,.38)
      for(const [x,y,z] of lights){
        if(z===-37||z===-59)continue
        const light=new T.PointLight(0xffe1af,36,11,2)
        light.position.set(x,y-.17,z);root.add(light)
      }
      if(origin)for(const [x,z] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,base,v),origin)
      }
      if(terrain){
        const point=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,base+(terrain(u,v)-base)*z/16+.008,v]
        }
        for(let n=0;n<16;n++)for(let k=-6;k<6;k++)
          quad(point(k,n),point(k,n+1),point(k+1,n+1),point(k+1,n),
            (k+n)%2?'#decaac':'#d6bf9e')
      }
      faces[0].addEventListener('dispose',()=>{
        for(const leaf of moving)if(leaf.group?.parent===root)leaf.group=null
        for(const m of Object.values(materials))m.dispose()
      })
      return true
    }}
  return art
}

// GEM 1, Grand Hall. Photographs inspected 2026-12-28, capture dates
// unknown. Original modelling, no photographic textures or copied scans.
// https://gem.eg/en/collection/artefacts/colossal-statue-of-ramesses-ii
// https://cloudfront-eu-central-1.images.arcpublishing.com/thenational/W6RQ2WLNPNGYDMCEGCWWYANRTE.JPG
// Front: fists beside thighs, left foot forward, short apron, thin stone base.
// https://www.sgr-tours.de/image/720x480/988241-507479-2.webp
// Side: backing pier, offset legs, square island and dark reveal at water.
// https://gem.museum/images/w1200/storage/app/public/repository/3/n/3n5tknoc.jpg
// https://ichef.bbci.co.uk/ace/standard/raw/cpsprodpb/63f4/live/995a0b60-b666-11f0-b2a1-6f537f66f9aa.jpg
// Front and oblique: flaring crown sides, darker broken band, striped
// headcloth and squared beard. Estimated profiles and display lighting.
// Rear inscriptions and royal children lack measured views here.
const displayLamp=[-7,13,-30]
function ramesses(T,root,materials){
  // A single indexed surface batch. Each profile row is height, lateral
  // radius, depth radius and optional forward and lateral offsets.
  const points=[],indices=[],colors=[],uv=[]
  const tint=new T.Color()
  const warm=0xc7ad8b,pale=0xe2c79a,cut=0x826c56,shadow=0x534639
  function profile(rows,color=warm,power=1,n=24){
    const start=points.length/3
    tint.set(color)
    const curve=t=>Math.sign(t)*Math.abs(t)**power
    for(const [y,w,d,z=0,x=0] of rows){
      for(let j=0;j<n;j++){
        const t=2*Math.PI*j/n,u=curve(Math.sin(t)),v=curve(Math.cos(t))
        const X=x+w*u,Z=z+d*v
        points.push(X,y,Z)
        // Broad warm skylight from the left, with a cooler shaded return.
        const l=.73+.21*v-.16*u
        colors.push(tint.r*l,tint.g*l,tint.b*(l+.04))
        uv.push(X+.63*Z,y+.39*Z)
      }
    }
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
      const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n
      indices.push(a,b,a+n,b,b+n,a+n)
    }
    // Flat caps use independent normals, especially on the plinth bevel.
    for(const side of [0,1]){
      const cap=points.length/3,first=start+side*(rows.length-1)*n
      for(let j=first;j<first+n;j++){
        points.push(points[j*3],points[j*3+1],points[j*3+2])
        colors.push(colors[j*3],colors[j*3+1],colors[j*3+2])
        uv.push(uv[j*2],uv[j*2+1])
      }
      for(let j=1;j<n-1;j++)indices.push(cap,cap+j+1-side,cap+j+side)
    }
  }
  function boss(x,y,z,w,h,d,col=warm){
    profile([[-1,.06],[-.67,.74],[0,1],[.67,.74],[1,.06]].map(([a,b])=>
      [y+a*h,w*b,d*b,z,x]),col,1,12)
  }
  // The island is already bounded by the existing perimeter obstacle.
  profile([[-.46,2.43,2.73],[-.15,2.43,2.73]],shadow,.09)
  profile([[-.16,2.5,2.8],[-.03,2.5,2.8],[0,2.46,2.76]],pale,.09)
  profile([[0,1.21,1.51,.18],[.13,1.21,1.51,.18],[.17,1.16,1.47,.18]],warm,.13)
  profile([[.16,.86,.48,-.83],[4,.86,.46,-.81],[8.4,.64,.34,-.72]],cut,.17)
  for(const k of signs){
    const x=k*.47,z=k*.39
    profile([[.17,.36,.81,z+.36,x],[.36,.36,.79,z+.36,x],
      [.55,.3,.39,z+.08,x],[.82,.25,.29,z,x],
      [1.55,.36,.43,z-.07,x],[2.04,.37,.39,z,x],
      [2.34,.36,.4,z+.07,x],[2.58,.39,.42,z+.06,x],
      [3.35,.46,.55,z*.7,x],[4.15,.5,.61,z*.47,x]],warm,.85)
    boss(x,2.36,z+.389,.23,.24,.125)
    for(let j=0;j<5;j++)boss(x+k*(j-2)*.127,.263,z+1.08-j*.038,.079,.104,.155)
    // Near-vertical arms with a subtle elbow break and curled fingers.
    profile([[3.95,.23,.28,.34,k*1.21],[4.24,.32,.36,.32,k*1.23],
      [4.57,.25,.26,.21,k*1.22],[5.4,.32,.35,.045,k*1.21],
      [5.76,.28,.31,-.06,k*1.19],[6.5,.35,.4,0,k*1.17],
      [7.04,.38,.42,0,k*1.13],[7.3,.29,.33,0,k*1.08],
      [7.43,.09,.15,0,k*.99]])
    for(let j=0;j<4;j++)boss(k*(1.01+.137*j),4.1,.55,.081,.15,.112)
    boss(k*.991,4.29,.51,.115,.185,.128)
  }
  profile([[4.65,.88,.62],[5.21,.77,.53],[5.88,.82,.6],
    [6.52,1.02,.73],[6.93,1.22,.74],[7.24,1.12,.56],[7.49,.58,.45],
    [7.91,.48,.43]],warm,.89)
  boss(0,5.55,.601,.044,.061,.02,cut)
  // Wrapped kilt, sloped overlap, belt and boss.
  profile([[3.58,1.02,.83,.1],[3.71,1.03,.83,.1],[4.53,.96,.76,.02],
    [5.13,.79,.58]],warm,.68)
  profile([[3.56,.28,.049,.931,.29],[4.27,.32,.05,.853,.17],
    [5.03,.055,.05,.62,-.21]],pale,.36)
  profile([[4.99,.84,.632],[5.18,.815,.613]],cut,.85)
  boss(0,5.085,.624,.176,.099,.044,pale)
  // Jaw, cheeks, brow and nemes behind the ears.
  profile([[7.67,.23,.28,.37],[7.78,.4,.49,.22],[8.09,.56,.615,.105],
    [8.38,.61,.64,.06],[8.69,.635,.65,.015],[8.99,.565,.61]],warm,.79)
  profile([[7.36,1.13,.54,-.31],[8.44,.86,.59,-.26],[8.98,.69,.61,-.15]],warm,.45)
  for(const k of signs){
    profile([[6.61,.155,.052,.714,k*.59],[6.71,.226,.061,.71,k*.61],
      [7.4,.325,.107,.49,k*.78],[8.66,.083,.08,.21,k*.71]],pale,.45)
    for(let i=0;i<6;i++)profile([[6.72+i*.105,.215+i*.011,.012,.77-i*.029,k*(.61+i*.025)],
      [6.738+i*.105,.215+i*.011,.012,.77-i*.029,k*(.61+i*.025)]],cut,.38,8)
    boss(k*.64,8.22,.04,.135,.25,.144)
    boss(k*.685,8.23,.144,.071,.144,.047,cut)
    boss(k*.272,8.336,.653,.199,.091,.052,shadow)
    boss(k*.271,8.326,.68,.16,.056,.04,warm)
    boss(k*.28,8.477,.635,.228,.049,.048,cut)
    boss(k*.281,8.428,.645,.224,.047,.058,pale)
  }
  profile([[8.02,.128,.081,.745],[8.105,.113,.162,.761],[8.45,.064,.05,.675]])
  boss(0,7.925,.738,.187,.064,.061,cut)
  for(const y of [7.888,7.966])boss(0,y,.767,.154,.034,.047)
  profile([[7.07,.218,.208,.756],[7.75,.159,.147,.614]],pale,.29)
  for(let i=0;i<9;i++){
    const y=7.1+i*.068,w=.222-i*.006,z=.747-i*.014
    profile([[y,w,w,z],[y+.016,w,w,z]],cut,.29,12)
  }
  // Tall double crown with a darker weathered middle and raised rear lip.
  profile([[8.63,.684,.732],[8.72,.722,.745],[9.01,.73,.76],[9.2,.62,.65]],pale)
  profile([[8.66,.701,.752],[8.694,.71,.758]],cut)
  profile([[9.1,.6,.645],[9.54,.729,.744],[10,.87,.826]],cut,.86)
  profile([[9.94,.85,.82],[10.1,.78,.74],[10.46,.493,.51,.055],
    [10.72,.34,.375,.09],[10.89,.415,.42,.11],[11.02,.246,.32,.12]],pale)
  profile([[9.82,.942,.26,-.6],[10.4,.846,.206,-.624],
    [10.93,.722,.165,-.567]],warm,.32)
  // Seeded mineral grain, repeated in metre-scale coordinates.
  const grain=new Uint8Array(128*128*4)
  let seed=173
  for(let i=0;i<grain.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const l=seed%19===0?109:194+seed%62
    grain.set([l,l,l,255],i)
  }
  const map=new T.DataTexture(grain,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  g.addEventListener('dispose',()=>map.dispose())
  materials.granite=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.74})
  const statue=new T.Mesh(g,materials.granite)
  statue.position.set(-4,.66,-40)
  statue.userData.lightSource=false
  root.add(statue)
  // The general pendants fall off before they reach the sculpture.
  const key=new T.SpotLight(0xffecd1,325,24,.66,.42,2)
  key.position.set(...displayLamp)
  key.target.position.set(-4,7.25,-40)
  root.add(key,key.target)
}
