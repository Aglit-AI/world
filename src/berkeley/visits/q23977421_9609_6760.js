// map-ref: q23977421-khafre-valley
// Giza, Egypt. Evidence reviewed 2026-12-28. NOT the Sphinx Temple
// immediately north or the pyramid's mortuary temple uphill.
// Ministry identification, material and missing royal statuary:
// https://egymonuments.gov.eg/en/monuments/pyramid-complex-of-khafre-khefren
// Site sign A–E, photographed J. Hulse 2024-10-09: two east passages,
// vestibule, sixteen-pillar T hall, NW approach to the causeway.
// https://www.hmdb.org/m.asp?m=287914
// Plan comparisons (diagrams, no scale inferred from perspective):
// https://isida-project.org/egypt_2012/giza/granit_temple/map_e.jpg
// https://commons.wikimedia.org/wiki/File:Khafre_valley.svg (2009 catalog reference)
// https://thepyramids.org/images/giza/301_015_Khephren-temple-accueil.jpg
// North visitor entrance and causeway circulation recorded Nov 2017:
// https://artiraq.org/static/opencontext/giza-sphinx/full/Archaeology-of-an-Image.pdf#page=69
// Undated views. Along the pillars: rose masonry, pale floor, statue sockets.
// https://isida-project.org/egypt_2012/giza/granit_temple/img_6186.jpg
// Across aisle: exposed lintels and sky, square monoliths.
// https://live.staticflickr.com/65535/48376001531_47a4a2714a_b.jpg
// Door reveal and timber incline viewed uphill:
// https://upload.wikimedia.org/wikipedia/commons/5/53/Khephren_007.jpg
// https://smarthistory.org/wp-content/uploads/2021/10/6938421493_11a2392a41_o-scaled.jpg
// OpenFreeMap 20261220_080001_pt z14/9609/6760, extent 4096. Building
// feature 73932660 contains three separate masses here. Footways 1006503290,
// 2971680730, pedestrian polygon 2971576782 and POI 12385238322.
// Terrarium 14/9609/6760, rows 242–248: ~18–21 m east to west. Grid,
// not a sill survey. Estimated ramp, courses, lintels, column axes and
// sockets. No claim of current gate schedules, south public admission,
// storage access, artificial lighting or seats. Route ends at causeway.
import {handmade} from '../handmade.js'

const id='Q23977421',name='Valley Temple of Khafre'
const source='https://isida-project.org/egypt_2012/giza/granit_temple/map_e.jpg'
const granite=['#ab735a','#bc8668','#a7715b','#c18c70','#b07d69']
const paving=['#e7ceaa','#e6d4b6','#f0dab9','#dac4a3','#edd6b2']
const marks=[
  [[526,3901],[526,3886],[609,3888],[609,3901],[583,3930]],
  [[607,3967],[524,3974],[526,3906],[538,3920],[583,3937]],
  [[609,3907],[607,3960],[599,3960],[600,3907]]
]

export function apply(data,frame,key,i,j){
  if(i!==9609||j!==6760)return
  // Primary east approach 29.97486245,31.13868177 to 29.97486245,31.13852084.
  const [X,Z]=frame.position(29.97486244905761,31.13852083683014)
  const m=frame.span/4096
  const world=(u,v)=>[X+(u-609)*m,Z+(v-3904)*m]
  const grid=(x,z)=>[609+(x-X)/m,3904+(z-Z)/m]
  const matches=(ring,points)=>points.every(([u,v])=>{
    const [x,z]=world(u,v)
    return ring.some(([a,b])=>Math.hypot(x-a,z-b)<.32)
  })
  const candidates=[...data.cells.values()].flatMap(cell=>cell.houses)
  const masses=[]
  for(const points of marks){
    const group=candidates.filter(b=>b.rim?.length===1&&matches(b.rim[0],points))
    if(group.length!==1)return
    const [b]=group
    if(b.authored||b.campusArt||b.protected||b.detailTier===1||b.edited||
       b.profile||b.model||b.tiered||b.part||b.lift||b.residence)return
    masses.push(b)
  }
  const door={x:X,z:Z,normal:Math.PI/2,primary:true,length:6*m}
  const local=(u,v)=>[(u-609)*m,(v-3904)*m]
  const rooms=[],features=[],doors=[],footprints=[],obstacles=[],stones=[]
  const plans=[{id:'G',building:id,revision:1,floorLabel:'G',y:0,estimated:true,
    partial:true,trainingEligible:false,mapOrigin:'generated-collision',source,
    rooms,doors,features,footprints,furniture:[],windows:[]}]
  function room(a,b,c,d,label){
    const [x,z]=local(a,b)
    rooms.push({x,z,w:(c-a)*m,d:(d-b)*m,kind:'hall',name:label})
  }
  // One label on the crossbar, with a contiguous longer nave.
  room(592,3900.8,600,3966,'Vestibule')
  room(600,3901,609,3907)
  room(600,3960,607,3966)
  room(583,3930,592,3937)
  room(571,3902,583,3956,'Pillared Hall')
  room(538,3921,571,3942)
  room(526,3902,571,3906,'Causeway passage')
  function gate(u,v,span,label,primary=false){
    const [x,z]=local(u,v)
    doors.push([x,z,0,m*span])
    if(label)features.push({id:id+'-'+u,kind:'exit',x,z,to:[],name:label,
      publicEntry:primary,outdoors:true})
  }
  gate(609,3904,6,'North entrance',true)
  gate(607,3963,6,'South opening')
  gate(587.5,3933.5,7)
  gate(526,3904,4,'Causeway')
  const polygons=masses.map(b=>b.rim[0].map(([x,z])=>[x-X,z-Z]))
  function within(x,z,r){
    let inside=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
    }
    return inside
  }
  for(const points of polygons){
    footprints.push({kind:'partition',points})
    // Access review accepts axis-aligned boxes. Follow the actual wall
    // segments in short runs, not the bounding box of a concave mass.
    for(let n=0;n<points.length;n++){
      const [x,z]=points[n],[u,v]=points[(n+1)%points.length]
      const count=Math.ceil(Math.hypot(u-x,v-z)/.85)
      for(let a=0;a<count;a++){
        const t=(a+.5)/count
        obstacles.push([x+t*(u-x),0,z+t*(v-z),Math.abs(u-x)/count+.12,5,Math.abs(v-z)/count+.12])
      }
    }
  }
  function stone(u,v,y,w,h,d,color){
    const [x,z]=local(u,v)
    stones.push({x,z,y,w,h,d,color})
    obstacles.push([x,y,z,w,h,d])
    if(y>1.85)return
    footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
      .map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const piers=[]
  function row(u,v,du,dv,count){
    for(let n=0;n<count;n++){
      const a=u+du*n,b=v+dv*n
      stone(a,b,0,1.07,4.48,1.07,granite[n%5])
      piers.push(stones.at(-1))
      if(n)stone(a-du/2,b-dv/2,4.48,du?du*m:1.03,.79,dv?dv*m:1.03,granite[(n+2)%5])
    }
  }
  row(577,3911,0,8,6)
  for(const v of [3927,3935]){
    row(544,v,6.6,0,5)
    stone(573.7,v,4.48,6.6*m,.79,1.02,granite[1])
  }
  // Lintels bear on the masonry to either side. No moving leaves.
  stone(605,3904,3.52,2.3,1.18,7.6*m,granite[0])
  stone(604,3963.5,3.52,2.3,1.18,8.6*m,granite[2])
  stone(587.5,3933.5,3.4,9*m,1.38,8.7*m,granite[1])
  let floor,ground,rise
  const ramp=(u,v)=>u<571&&v>=3901&&v<=3907?rise*Math.min(1,(571-u)/45):0
  // Outdoor continuation, 2026-12-28. Same owner and sill as the temple.
  // Ministry overview and sign photographed 2024-10-09, exit toward causeway:
  // https://egymonuments.gov.eg/monuments/the-great-sphinx/
  // https://www.hmdb.org/m.asp?m=287914
  // Steps and stone returns, looking uphill. Side view along visitor edge.
  // https://cdn.4travel.jp/img/tcs/t/tips/pict/src/156/176/src_15617661.jpg?updated_at=1529198244
  // https://kamekame7.up.seesaa.net/image/PXL_20250301_131336605.jpg
  // Reverse view from the east, parallel paths and protected edge:
  // https://images.alborsaanews.com/2023/05/bLfyarLO-1684906644_440_66944_egypt_tourism_01_wide087d24158767d9c784a1b9fa712e75efcb67b05es1100c50.jpg
  // https://www.telemadrid.es/2025/10/22/noticias/madrid/_2827527230_50853364_1920x1080.jpg
  // OSM contributors, OpenFreeMap 20261220_080001_pt, tile as above:
  // gate 114149961991, footways 14652792012 and 1006503290, north
  // steps 12383378440 and viewpoint 84214207151 at 519,3888.
  // Terrarium z14/9609/6760 rows 241-244 ~21 m at the bend. Estimated
  // paving, four rises, guard spacing and transition to the western path.
  // No access to the pit. No changes to nile-sphinx or the parallel lower
  // path. No surveyed seats, electric lights, indoor floor or moving door.
  const runs=[],guards=[],details=[]
  const skew=39/167
  function strip(a,b,c,d,k,y0,y1,tint){
    const edge=u=>c+(u-b)*k
    const contains=(u,v)=>u>=a&&u<=b&&v>=edge(u)&&v<=edge(u)+(d-c)
    const height=u=>y0+(y1-y0)*(u-a)/(b-a)
    runs.push({a,b,c,d,k,edge,contains,height,y0,y1,tint})
  }
  function block(u,v,w,d,lo,h,color,yaw=0,guard=false){
    const [x,z]=world(u,v)
    const p={x,z,w,d,lo,h,color,yaw}
    details.push(p)
    if(guard)guards.push(p)
  }
  function buildLookout(){
    runs.length=guards.length=details.length=0
    const sill=floor+rise
    const step=.145,top=sill+4*step
    const buff='#d1af80',chalk='#e6cea8',iron='#625341'
    // Exit to the west, turn north at 523.5,3904. Leave the junction
    // at 525,3899 open to the parallel path. No stair across the gate.
    strip(521.2,526,3896,3906,0,sill,sill,0)
    for(let n=0;n<4;n++){
      const v=3896-n,h=sill+step*(n+1)
      strip(521.2,526,v-1,v,0,h,h,n+1)
      block(523.6,v-.085,4.74*m,.09,h,.007,buff)
      for(const u of [521.38,525.82])
        block(u,v-.5,.32,m,h-.74,1.3,n%2?buff:chalk,0,true)
    }
    strip(519,526,3881,3892,0,top,top,3)
    // First run follows the measured azimuth. The last bays meet the
    // existing path at its sampled centre grade rather than ending in air.
    const low=ground(...world(475,3885.5-44*skew))+.04
    const ridge=Math.max(top,ground(...world(491,3885.5-28*skew))+.21)
    for(let n=0;n<11;n++){
      const b=519-4*n,c=3881-4*n*skew
      const H=t=>t<=7?top+(ridge-top)*t/7:ridge+(low-ridge)*(t-7)/4
      strip(b-4,b,c,c+9,skew,H(n+1),H(n),n)
    }
    // Stone edging, continuous contact below the two rails. Keep both
    // the downhill branch and the west end unobstructed.
    function border(u,v,a,b,h,y,light){
      const dx=(a-u)*m,dz=(b-v)*m,l=Math.hypot(dx,dz)
      const yaw=-Math.atan2(dz,dx),count=Math.ceil(l/1.15)
      for(let i=0;i<count;i++){
        const f=(i+.5)/count,x=u+(a-u)*f,z=v+(b-v)*f,t=h+(y-h)*f
        const w=l/count
        block(x,z,w-.008,.41,t-1.04,light?1.24:1.8,i%2?buff:'#c4a174',yaw)
        block(x,z,w-.006,.46,t+(light ? .2 : .76),.093,chalk,yaw)
        const [px,pz]=world(x,z)
        guards.push({x:px,z:pz,w,d:.46,lo:t-.96,h:light?2.04:1.82,yaw})
        if(light){
          block(x,z,.083,.083,t+.29,.83,iron,yaw)
          for(const dy of [.67,1.03])block(x,z,w,.044,t+dy,.048,iron,yaw)
        }
      }
    }
    border(525.6,3881.4,525.6,3892,top,top,false)
    border(519,3881.4,525.6,3881.4,top,top,true)
    border(519,3889.6,519,3891.6,top,top,false)
    border(519,3891.6,521.35,3891.6,top,top,false)
    for(const r of runs)if(r.k){
      border(r.a,r.edge(r.a)+.4,r.b,r.c+.4,r.y0,r.y1,true)
      border(r.a,r.edge(r.a)+8.6,r.b,r.c+8.6,r.y0,r.y1,false)
    }
  }
  function outside(u,v){
    if(u<475||u>526||v<3870||v>3906)return
    return runs.find(r=>r.contains(u,v))
  }
  function contactLookout(store,offset,solid){
    for(const r of runs){
      const [x,z]=world((r.a+r.b)/2,(r.edge(r.a)+r.d)/2)
      const half=(r.b-r.a)*m/2
      store.add(solid(x+offset.x,z+offset.z,half,(r.d-r.c)*m/2+r.k*half,0,
        offset.y+Math.min(r.y0,r.y1)-.85,offset.y+Math.max(r.y0,r.y1),'roof',{
          stair:true,noGrip:true,material:'stone',
          footprint:(px,pz)=>r.contains(...grid(px-offset.x,pz-offset.z)),
          sampleTop:px=>offset.y+r.height(609+(px-offset.x-X)/m)}))
    }
    for(const p of guards)store.add(solid(p.x+offset.x,p.z+offset.z,p.w/2,p.d/2,p.yaw,
      p.lo+offset.y,p.lo+offset.y+p.h,'wall',{noGrip:true,material:'stone'}))
  }
  function drawLookout(box,quad){
    const tones=['#ddc49d','#d9bf97','#ddc6a4','#e3cba8','#d8bc91']
    for(const r of runs){
      function point(u,t,drop=0){
        const [x,z]=world(u,r.edge(u)+t*(r.d-r.c))
        return [x,r.height(u)-drop,z]
      }
      const rows=Math.ceil((r.d-r.c)*m/.93),cols=Math.ceil((r.b-r.a)*m/1.28)
      for(let n=0;n<rows;n++)for(let i=0;i<cols;i++){
        const u=r.a+i*(r.b-r.a)/cols,a=u+(r.b-r.a)/cols,t=n/rows,f=(n+1)/rows
        quad(point(u,t),point(u,f),point(a,f),point(a,t),tones[(r.tint+n*2+i*3)%5])
      }
      // Face all exposed edges, including each south-facing stair riser.
      const ring=[[r.a,0],[r.a,1],[r.b,1],[r.b,0]]
      ring.forEach((p,i)=>{
        if((i===0||i===2)&&r.k||i===3&&r.a===521.2)return
        if(i===1&&r.a===519){
          quad(point(519,1),point(519,1,.85),point(521.2,1,.85),point(521.2,1),'#ae895d')
          return
        }
        const q=ring[(i+1)%4]
        quad(point(...p),point(...p,.85),point(...q,.85),point(...q),'#ae895d')
      })
    }
    for(const p of details)box(p.x,p.lo+p.h/2,p.z,p.w,p.h,p.d,p.yaw,p.color)
  }
  function location(u,v){
    const [x,z]=local(u,v)
    return rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  }
  function apron(u,v){
    if(u>=609&&u<=627&&Math.abs(v-3904)<=3)return (u-609)/18
    if(u>=607&&u<=625&&Math.abs(v-3963)<=3)return (u-607)/18
  }
  // The existing rings stop on either side of each portal. Let district
  // cap and collide only those wall masses. No whole-court roof or wall.
  const masonry={wall(){},roof(){return null},splitContact(){return false},
    drawElevation(b,{x,z,u,v,l,quad,base,top,i}){
      if(!l)return false
      const at=(q,y)=>[x+(u-x)*q,y,z+(v-z)*q]
      quad(at(0,base-10),at(0,top),at(1,top),at(1,base-10),'#86614e')
      const nx=(v-z)*.014/l,nz=(x-u)*.014/l
      const p=(q,h)=>[x+(u-x)*q+nx,base+h,z+(v-z)*q+nz]
      for(let j=0;j<4;j++){
        const n=Math.ceil(l/(2.2+(j%2)*.65)),gap=Math.min(.015/l,.1/n)
        const lo=j?j*1.5+.014:-.7,hi=(j+1)*1.5-.01
        for(let k=0;k<n;k++){
          const a=k/n+gap,b=(k+1)/n-gap
          quad(p(a,lo),p(a,hi),p(b,hi),p(b,lo),granite[(i+j*3+k)%5])
        }
      }
      return true
    }}
  const art={...masonry,id,door,entryId:id+'-north',approach:11,pitch:-.08,
    blockedAt(x,z){
      if(x<=X-83*m&&x>=X-135*m&&z<=Z+3*m&&z>=Z-36*m){
        for(const p of guards){
          const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dz=z-p.z
          if(Math.abs(dx*c-dz*s)<=p.w/2&&Math.abs(dx*s+dz*c)<=p.d/2)return true
        }
      }
      const a=x-X,b=z-Z
      return polygons.some(r=>within(a,b,r))||piers.some(p=>Math.abs(a-p.x)<p.w/2&&Math.abs(b-p.z)<p.d/2)
    },
    walkAt(x,z){
      if(floor==null)return
      const [u,v]=grid(x,z)
      const out=outside(u,v)
      if(out)return out.height(u)
      if(u<526||u>627||v<3900||v>3967)return
      if(location(u,v))return floor+ramp(u,v)
      const f=apron(u,v)
      if(f!=null)return floor+f*(ground(x,z)-floor)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [u,v]=grid(px,pz),r=location(u,v)
      if(!r||u>=609||u<=526||u>=607&&v>=3960)return
      const feet=y+ground(X,Z)-floor-ramp(u,v)
      const x=px-X,z=pz-Z
      if(feet<-.5||feet>2.15||polygons.some(q=>within(x,z,q)))return
      return {name,id:'G',plans,room:r.name||(u<583?'Pillared Hall':'Vestibule'),
        x,z,planAngle:0,outline:true,obstacles,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:terrain,store,offset,solid}){
      ground=terrain
      floor=b.base+.09
      rise=ground(...world(526,3904))+.04-floor
      buildLookout()
      if(!store)return
      contactLookout(store,offset,solid)
      function hit(x,z,y,w,h,d){
        store.add(solid(offset.x+X+x,offset.z+Z+z,w/2,d/2,0,
          offset.y+floor+y,offset.y+floor+y+h,'wall',{noGrip:true,material:'stone'}))
      }
      for(const p of stones)hit(p.x,p.z,p.y,p.w,p.h,p.d)
      // Slab support only. The timber incline uses the same continuous
      // height in walkAt and sampleTop, even on a streamed return.
      const [cx,cz]=local(567.5,3931.5)
      hit(cx,cz,-.32,83*m,.32,83*m)
      const [a,bz]=world(548.5,3904)
      store.add(solid(a+offset.x,bz+offset.z,22.5*m,3*m,0,offset.y+floor-.32,
        offset.y+floor+Math.max(0,rise),'wall',{noGrip:true,
          sampleTop:x=>offset.y+floor+ramp(609+(x-offset.x-X)/m,3904)}))
    },
    drawElevation(b,ctx){
      if(!masonry.drawElevation(b,ctx))return false
      if(ctx.i!==0||floor==null)return true
      const {parent,box,quad}=ctx
      drawLookout(box,quad)
      b.doors.push({...door,y:floor})
      const [cx,cz]=world(567.5,3931.5)
      parent.userData.forumCut=[cx,cz,1,0,41.5*m,41.5*m]
      box(cx,floor-.17,cz,83*m,.30,83*m,0,'#927957')
      for(let i=0;i<22;i++)for(let j=0;j<24;j++){
        const [x,z]=world(526+(i+.5)*83/22,3890+(j+.5)*83/24)
        box(x,floor-.018,z,83*m/22-.016,.036,83*m/24-.016,0,paving[(3*i+2*j+i*j)%5])
      }
      for(const p of stones){
        box(X+p.x,floor+p.y+p.h/2,Z+p.z,p.w,p.h,p.d,0,p.color)
      }
      // Empty statue beds along the aisle, shallow worn insets only.
      for(const v of [3922.6,3940.5])for(let j=0;j<5;j++){
        const [x,z]=world(543+6.6*j,v)
        box(x,floor+.004,z,1.18,.008,1.47,0,'#907250')
        box(x,floor+.009,z,1.04,.003,1.32,0,'#baa17c')
      }
      const point=(u,v,h)=>{
        const [x,z]=world(u,v)
        return [x,floor+h,z]
      }
      for(let j=0;j<4;j++){
        const v=3902+j
        const p=(u,z)=>point(u,z,ramp(u,z)+.018)
        quad(p(526,v),p(526,v+.99),p(571,v+.99),p(571,v),j%2?'#b28a5a':'#be9969')
      }
      for(let n=0;n<40;n++){
        const u=526.5+n*1.1
        for(const v of [3902.7,3905.3]){
          const [x,z]=world(u,v)
          box(x,floor+ramp(u,v)+.035,z,.065,.035,.67,0,'#8b6842')
        }
      }
      for(const [start,mid] of [[609,3904],[607,3963]]){
        function edge(n,v){
          const [x,z]=world(start+n,v)
          return [x,floor+(ground(x,z)-floor)*n/18+.006,z]
        }
        for(let n=0;n<18;n++)quad(edge(n,mid-3),edge(n,mid+3),
          edge(n+1,mid+3),edge(n+1,mid-3),paving[n%5])
      }
      return true
    }}
  masses.forEach((b,n)=>Object.assign(b,handmade,{name:n?undefined:name,anchor:door,
    campusArt:n?{...masonry,id:id+'-mass-'+n}:art,height:6,levels:1,
    tile:'#c6a27c',colour:granite[n],shape:'flat',unknown:false,pitched:false}))
  // Replace only the coincident pedestrian paving on this exact temple.
  // Leave the exterior network, causeway and adjacent sanctuaries intact.
  const supported=(u,v)=>u>=526&&u<=609&&v>=3890&&v<=3973
  const old=data.mask.paving
  data.mask.paving=(x,z)=>{
    const [u,v]=grid(x,z)
    return !!outside(u,v)||supported(u,v)||apron(u,v)!=null||!!old?.(x,z)
  }
  for(const cell of data.cells.values()){
    cell.sites=cell.sites.filter(s=>!(s.kind==='plaza'&&s.plaza?.paths.some(r=>
      matches(r,[[526,3901],[583,3902],[592,3937],[607,3967],[538,3942]]))))
    cell.roads=cell.roads.filter(([x,z,,,width])=>{
      if(width!==2.3)return true
      const [u,v]=grid(x,z)
      return !supported(u,v)&&apron(u,v)==null
    })
  }
}
