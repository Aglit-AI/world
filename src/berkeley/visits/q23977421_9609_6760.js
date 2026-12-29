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
// storage access, artificial lighting or seats. The connecting terrace stays outdoors.
import {bindVisitSlab} from '../terrain.js'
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
  const local=(u,v)=>[(u-609)*m,(v-3904)*m]
  const rooms=[],features=[],doors=[],footprints=[],obstacles=[],stones=[]
  const plans=[{id:'G',building:id,revision:6,floorLabel:'G',y:0,estimated:true,
    partial:true,trainingEligible:false,mapOrigin:'generated-collision',source,
    rooms,doors,features,footprints,furniture:[],windows:[]}]
  function room(a,b,c,d,label){
    const [x,z]=local(a,b)
    rooms.push({x,z,w:(c-a)*m,d:(d-b)*m,kind:'hall',name:label})
  }
  // One label on the crossbar, with a contiguous longer nave.
  // One continuous vestibule with both entrance chambers. The oblique
  // returns of 73932660 leave a narrow walkable wedge at the south end
  // and remove one at the north. Keep the gate axes and throat unchanged.
  room(591,3900,609,3966,'Vestibule')
  const vestibule=rooms[0]
  vestibule.visitRings=[[[593,3900],[609,3901],[609,3907],[600,3907],
    [599,3960],[607,3960],[607,3966],[591,3966],[592,3937],[592,3930]]
    .map(([u,v])=>local(u,v))]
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
  // One threshold per documented visitor connection. Both the local G
  // symbol and the outdoor marker follow the same centre and width.
  function publicGate(u,v,span,label,normal,primary=false){
    gate(u,v,span,label,primary)
    const [x,z]=world(u,v)
    return {x,z,normal,primary,length:span*m}
  }
  const door=publicGate(609,3904,6,'North entrance',Math.PI/2,true)
  gate(607,3963,6) // Ancient opening, no documented visitor exit here.
  gate(587.5,3933.5,7)
  gate(571,3904,4)
  const westDoor=publicGate(526,3904,4,'Causeway',-Math.PI/2)
  const polygons=masses.map(b=>b.rim[0].map(([x,z])=>[x-X,z-Z]))
  function within(x,z,r){
    let inside=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
    }
    return inside
  }
  const wallHalf=.18
  for(const points of polygons){
    footprints.push({kind:'partition',points})
    // Access review accepts axis-aligned boxes. Follow the actual wall
    // segments in short runs, not the bounding box of a concave mass.
    for(let n=0;n<points.length;n++){
      const [x,z]=points[n],[u,v]=points[(n+1)%points.length]
      const dx=Math.abs(u-x),dz=Math.abs(v-z),length=Math.hypot(dx,dz)
      if(length<=.01)continue
      // Project the same 36 cm thick wall onto each obstacle axis.
      // A straight jamb does not extend past either end into the door.
      const count=Math.ceil(length/(dx&&dz ? .30 : .85))
      const w=dx/count+2*wallHalf*dz/length,d=dz/count+2*wallHalf*dx/length
      for(let a=0;a<count;a++){
        const t=(a+.5)/count
        obstacles.push([x+t*(u-x),0,z+t*(v-z),w,5.91,d])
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
    // Butt the branch into the long architrave at its west face.
    const end=577-.515/m
    stone((570.4+end)/2,v,4.48,(end-570.4)*m,.79,1.02,granite[1])
  }
  // Exact spans from the two slanting east returns and the straight
  // hall throat. Only expose the two ends, soffit and crown. The jambs
  // supply the other two faces. Bearings are inside the masonry.
  // NW passage. Hamilton (2021) p43 after M&R p84, and
  // https://smarthistory.org/wp-content/uploads/2021/10/6938421493_11a2392a41_o-scaled.jpg
  // Two surviving end spans over today's timber path. Ends and depths
  // estimated from mapped returns and adjacent beams. Keep the open sky.
  function endSpan(a,b,clear,tint){
    const mid=(a+b)/2
    const edges=[]
    for(const mass of masses.slice(0,2)){
      const ring=mass.rim[0].map(([x,z])=>grid(x,z))
      ring.forEach(([x,z],i)=>{
        const [u,v]=ring[(i+1)%ring.length]
        if(Math.min(x,u)>mid||Math.max(x,u)<mid||Math.abs(u-x)<.01)return
        edges.push(t=>z+(t-x)*(v-z)/(u-x))
      })
    }
    const near=(f,g)=>Math.abs(f(mid)-3904)-Math.abs(g(mid)-3904)
    const n=edges.filter(f=>f(mid)<3904).sort(near)[0]
    const s=edges.filter(f=>f(mid)>3904).sort(near)[0]
    if(!n||!s||[a,b].some(t=>n(t)>3902.5||s(t)<3905.5||s(t)-n(t)>7))return
    return [a,b,n,s,clear,.79,tint]
  }
  const westHead=endSpan(526,528,3.30,2)
  const eastHead=endSpan(569,571,4.10,4)
  const headers=[
    ...[westHead,eastHead].filter(Boolean),
    [603,607,u=>3900+(u-593)/16,()=>3907,3.52,1.18,0],
    [602,606,()=>3960,u=>3966+(u-591)/16,3.52,1.18,2],
    [583,592,()=>3930,()=>3937,3.4,1.38,1]
  ]
  function headerFaces(quad){
    for(const [a,b,n,s,y,h,k] of headers){
      const point=(u,v,t)=>[X+(u-609)*m,floor+t,Z+(v-3904)*m]
      const [A,B,C,D]=[point(a,n(a),y),point(a,s(a),y),point(b,s(b),y),point(b,n(b),y)]
      const [E,F,G,H]=[point(a,n(a),y+h),point(a,s(a),y+h),point(b,s(b),y+h),point(b,n(b),y+h)]
      quad(A,D,C,B,'#92644d')
      quad(E,F,G,H,granite[k])
      quad(A,B,F,E,granite[k])
      quad(D,H,G,C,granite[k])
    }
  }
  // Restrict grip suppression to the paired returns under each header.
  // At the open west exit only the thickness of the end stone is guarded.
  // Never select a facade by proximity to a corner.
  const returns=westHead?headers:[...headers,[526,528,()=>3901,()=>3906]]
  function portalContacts(ring){
    const jambs=new Map()
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z
      if(Math.abs(dx)<.01||Math.abs(dz)>.15*Math.abs(dx))return
      const [start,y]=grid(x,z),[end]=grid(u,v)
      for(const [a,b,north,south] of returns){
        const left=Math.max(a,Math.min(start,end)),right=Math.min(b,Math.max(start,end))
        if((right-left)*m<=.01)continue
        const depth=t=>y+(t-start)*dz/dx
        if(![north,south].some(edge=>Math.abs(depth(left)-edge(left))<.32&&
           Math.abs(depth(right)-edge(right))<.32))continue
        const along=t=>[x+(t-start)*m,z+(t-start)*m*dz/dx]
        const first=along(dx>0?left:right),last=along(dx>0?right:left)
        if(!jambs.has(i))jambs.set(i,[])
        jambs.get(i).push({first,last,t:dx>0?left:-right})
      }
    })
    return {
      splitContact(i,wall){
        const cuts=jambs.get(i)
        if(!cuts)return false
        // The district builder retains its ordinary climb profile and cap
        // between cuts too, even when the mapped edge runs backwards.
        let start=ring[i]
        for(const cut of cuts.sort((a,b)=>a.t-b.t)){
          if(Math.hypot(start[0]-cut.first[0],start[1]-cut.first[1])>.001)
            wall(...start,...cut.first)
          start=cut.last
        }
        const end=ring[(i+1)%ring.length]
        if(Math.hypot(start[0]-end[0],start[1]-end[1])>.001)wall(...start,...end)
        return true
      },
      interior(b,{store,offset,solid}){
        if(!store)return
        for(const cuts of jambs.values())for(const {first:[x,z],last:[u,v]} of cuts){
          store.add(solid(offset.x+(u+x)/2,offset.z+(v+z)/2,
            Math.hypot(u-x,v-z)/2,wallHalf,-Math.atan2(v-z,u-x),-Infinity,
            offset.y+b.eave,'wall',{noGrip:true,material:'stone'}))
        }
      }
    }
  }
  // Flentye, Old Kingdom, New Perspectives, pp.88–90 figs 8,11.
  // https://gizamedia.rc.fas.harvard.edu/documents/flentye_old_kingdom.pdf#page=19
  // 3/7/3/7/3 empty beds. The run lengths and average 1.10 by .60 m
  // bases are documented. Centres and 45 mm wear depth are estimates.
  // Keep the central east-west crossing and the NW ramp clear.
  const beds=[],drop=.045
  function bed(u,v,across=false){
    const [x,z]=local(u,v),a=across ? .55 : .30,b=across ? .30 : .55
    beds.push([x-a,x+a,z-b,z+b])
  }
  for(let j=0;j<7;j++){
    const u=540.8+4.56*j
    bed(u,3920+(u-538)/32+(.55+.16)/m)
    bed(u,3942-(.55+.16)/m)
  }
  for(let j=0;j<3;j++){
    bed(538+(.55+.16)/m,3925+6*j,true)
    bed(573+4*j,3902+(.55+.16)/m)
    bed(573+4*j,3956-(.55+.16)/m)
  }
  // Worn shoulders, not raised plaques. Run the foot surface down
  // the same four planar bevels as the pale stone at the lip.
  const bevel=.065
  function relief(x,z){
    if(x< -71*m||x> -26*m)return 0
    for(const [a,b,c,d] of beds)if(x>a&&x<b&&z>c&&z<d)
      return -drop*Math.min(1,(x-a)/bevel,(b-x)/bevel,(z-c)/bevel,(d-z)/bevel)
    return 0
  }
  // A thin top course is actually cut around each socket. The backing
  // carries the full floor and the narrow joints, never a second face at y=0.
  function alabaster(box,quad,cx,cz){
    box(cx,floor-.20,cz,83*m,.24,83*m,0,'#927957')
    const cuts=[...beds,[-83*m,-38*m,-2*m,2*m]]
    function panel(a,b,c,d,tint,n=0){
      if(b-a<.001||d-c<.001)return
      for(let i=n;i<cuts.length;i++){
        const [l,r,p,q]=cuts[i]
        if(a>=r||b<=l||c>=q||d<=p)continue
        panel(a,l,c,d,tint,i+1)
        panel(r,b,c,d,tint,i+1)
        panel(Math.max(a,l),Math.min(b,r),c,p,tint,i+1)
        panel(Math.max(a,l),Math.min(b,r),q,d,tint,i+1)
        return
      }
      box(X+(a+b)/2,floor-.04,Z+(c+d)/2,b-a,.08,d-c,0,tint)
    }
    const dx=83*m/22,dz=83*m/24
    for(let i=0;i<22;i++)for(let j=0;j<24;j++){
      const x=(i-22)*dx,z=j*dz-14*m
      // The sloping timber owns its four-board strip right up to the sill.
      panel(x+.005,x+dx-.005,z+.005,z+dz-.005,paving[(3*i+2*j+i*j)%5])
    }
    for(const [a,b,c,d] of beds){
      const ring=(t,y)=>[[X+a+t,y,Z+c+t],[X+a+t,y,Z+d-t],
        [X+b-t,y,Z+d-t],[X+b-t,y,Z+c+t]]
      const lip=ring(0,floor),bottom=ring(bevel,floor-drop)
      quad(...bottom,'#ad9574')
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        quad(lip[i],lip[j],bottom[j],bottom[i],['#b39a78','#c6ab85','#ceb894','#c3a77d'][i])
      }
    }
  }
  let floor,ground,rise
  const ramp=(u,v)=>u<571&&v>=3902&&v<=3906?rise*Math.min(1,(571-u)/45):0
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
  // OFM 1006503290, straight public walk only. Keep the fork and
  // separate southern return on their mapped terrain. See photos above.
  const west=352,skew=39/(519-west)
  const axis=u=>3885+(u-519)*skew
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
    // Terrace from the existing landing to the first surveyed bend.
    // Use the same shared cross-sections for surface, walk and contacts.
    // DEM supports an overall climb to the west, not exact paving heights.
    const count=Math.ceil((519-west)/4)
    const stations=Array.from({length:count+1},(_,n)=>{
      const u=519-(519-west)*n/count,v=axis(u)
      const center=ground(...world(u,v))
      const high=Math.max(center,ground(...world(u,v-3)),ground(...world(u,v+3)))
      const blend=Math.min(1,n/5),end=Math.min(1,(count-n)/4)
      const height=Math.max(center+.105,top+(high+.14-top)*blend)
      return {u,y:n===0?top:height*end+(center+.065)*(1-end)}
    })
    for(let n=0;n<count;n++){
      const {u:b,y:y1}=stations[n],{u:a,y:y0}=stations[n+1]
      strip(a,b,axis(b)-4,axis(b)+5,skew,y0,y1,n)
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
    // View-side ropes hang between the posts, not in free-standing
    // short pieces. Tile spacing, rope sag and heights are estimates.
    for(const r of runs)if(r.k){
      const edge=u=>r.edge(u)+.4
      const span=(r.b-r.a)*m*Math.hypot(1,skew)
      const yaw=-Math.atan(skew)
      const post=u=>block(u,edge(u),.105,.105,r.height(u)-.13,1.17,iron,yaw)
      post(r.a)
      if(r.b===519)post(r.b)
      const [x,z]=world((r.a+r.b)/2,edge((r.a+r.b)/2))
      const lo=Math.min(r.y0,r.y1)-.18
      guards.push({x,z,w:span+.03,d:.16,lo,h:Math.max(r.y0,r.y1)+1.04-lo,yaw})
      border(r.a,r.edge(r.a)+8.6,r.b,r.c+8.6,r.y0,r.y1,false)
    }
  }
  function outside(u,v){
    if(u<west||u>526||v<3842||v>3906)return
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
      if(r.k){
        // Square cord section. The two ends disappear into the posts.
        const len=Math.hypot(1,skew)
        for(const h of [.55,.94]){
          let prev
          for(let i=0;i<=4;i++){
            const f=i/4,u=r.a+(r.b-r.a)*f
            const [x,z]=world(u,r.edge(u)+.4)
            const y=r.height(u)+h-.065*4*f*(1-f)
            const section=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
              [x-a*.014*skew/len,y+b*.014,z+a*.014/len])
            if(prev)for(let k=0;k<4;k++){
              const j=(k+1)%4
              quad(prev[k],section[k],section[j],prev[j],k===2?'#907856':'#604f39')
            }
            prev=section
          }
        }
      }
      const rows=Math.ceil((r.d-r.c)*m/.93),cols=Math.ceil((r.b-r.a)*m/1.28)
      for(let n=0;n<rows;n++)for(let i=0;i<cols;i++){
        const u=r.a+i*(r.b-r.a)/cols,a=u+(r.b-r.a)/cols,t=n/rows,f=(n+1)/rows
        quad(point(u,t),point(u,f),point(a,f),point(a,t),tones[(r.tint+n*2+i*3)%5])
      }
      // Face all exposed edges, including each south-facing stair riser.
      const ring=[[r.a,0],[r.a,1],[r.b,1],[r.b,0]]
      ring.forEach((p,i)=>{
        if(r.k&&(i===2||i===0&&r.a!==west)||i===3&&r.a===521.2)return
        // Only the short exposed return below the upper landing needs
        // facing. Its west edge above that return joins the first bay.
        if(i===0&&r.a===519){
          const f=9/(r.d-r.c)
          quad(point(519,f),point(519,f,.85),point(519,1,.85),point(519,1),'#ae895d')
          return
        }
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
    return rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d&&
      (r!==vestibule||within(x,z,r.visitRings[0])||
        u===609&&v>=3901&&v<=3907||u===607&&v>=3960&&v<=3966))
  }
  // Surface review, relative to ground(X,Z)+.09: walk 0, finish underside
  // -.08, slab underside -.32, beds -.045. No overhead slab, glass or leaf.
  // Wall courses terminate at their own +5.91 cap. Hall beam soffits +4.48
  // on +4.48 piers, crown +5.27. External headers +3.52..4.70,
  // central +3.40..4.78. No sill across an opening. Timber from 0 to
  // west terrain +.04 absolute, same datum as first terrace. Four existing
  // .145 rises, +.58 total. Western branch and its rails are unchanged.
  // Both east openings land on the same backing. The south face is
  // two grid units recessed, so its first two units are still on stone.
  const approaches=[{mid:3904,end:627},{mid:3963,end:625}]
  function apron(u,v){
    return approaches.find(p=>u>=609&&u<=p.end&&Math.abs(v-p.mid)<=3)
  }
  function gradeApproaches(){
    for(const p of approaches){
      p.rows=[]
      for(let u=609;u<=p.end;u++){
        const t=(u-609)/(p.end-609)
        p.rows.push([-3,3].map(side=>{
          const [x,z]=world(u,p.mid+side)
          return [x,floor+(ground(x,z)+.012-floor)*t,z]
        }))
      }
    }
  }
  // Same NW-SE diagonal as district.quad. Interpolate the triangles,
  // including the crossfall at the terrain end, in either direction.
  function level(p,u,v){
    const n=Math.min(p.rows.length-2,Math.max(0,Math.floor(u-609)))
    const [a,b]=p.rows[n],[d,c]=p.rows[n+1]
    const t=Math.max(0,Math.min(1,u-609-n)),s=Math.max(0,Math.min(1,(v-p.mid+3)/6))
    return s>=t?a[1]*(1-s)+b[1]*(s-t)+c[1]*t:a[1]*(1-t)+c[1]*s+d[1]*(t-s)
  }
  function apronContacts(store,offset,solid){
    for(const p of approaches){
      const [x,z]=world((609+p.end)/2,p.mid)
      const heights=p.rows.flat().map(q=>q[1])
      store.add(solid(offset.x+x,offset.z+z,(p.end-609)*m/2,3*m,0,
        offset.y+Math.min(...heights)-.3,offset.y+Math.max(...heights),'wall',
        {noGrip:true,material:'stone',sampleTop:(a,b)=>
          offset.y+level(p,...grid(a-offset.x,b-offset.z))}))
    }
  }
  function apronFaces(parent,quad){
    bindVisitSlab(ground,parent,[X,Z,1,0],approaches.map(({mid,end})=>
      [0,(end-609)*m,(3904-mid-3)*m,(3904-mid+3)*m]))
    for(const {rows} of approaches)for(let i=1;i<rows.length;i++){
      const [a,b]=rows[i-1],[d,c]=rows[i]
      quad(a,b,c,d,paving[(i-1)%5])
      for(const [p,q] of [[a,d],[c,b]]){
        const foot=([x,y,z])=>[x,Math.min(y-.3,ground(x,z)-.08),z]
        quad(q,foot(q),foot(p),p,'#af9571')
      }
    }
  }
  // The existing rings stop on either side of each portal. Let district
  // cap and collide only those wall masses. No whole-court roof or wall.
  const masonry={wall(){},roof(){return null},
    drawElevation(b,{x,z,u,v,l,quad,base,top,i}){
      if(!l)return false
      const at=(q,y)=>[x+(u-x)*q,y,z+(v-z)*q]
      // Continuous, mutually exclusive joint and granite strips.
      const joint='#86614e'
      const face=(a,b,lo,hi,color)=>quad(at(a,lo),at(a,hi),at(b,hi),at(b,lo),color)
      face(0,1,base-10,base-.7,joint)
      for(let j=0;j<4;j++){
        const n=Math.ceil(l/(2.2+(j%2)*.65)),gap=Math.min(.015/l,.1/n)
        const lo=j?base+j*1.5:base-.7,hi=j===3?top:base+(j+1)*1.5-.024
        for(let k=0;k<n;k++){
          const a=k/n,b=(k+1)/n
          face(a,a+gap,lo,hi,joint)
          face(a+gap,b-gap,lo,hi,granite[(i+j*3+k)%5])
          face(b-gap,b,lo,hi,joint)
        }
        if(j!==3)face(0,1,hi,base+(j+1)*1.5,joint)
      }
      return true
    }}
  const art={...masonry,id,door,entryId:id+'-north',approach:11,pitch:-.08,
    blockedAt(x,z){
      if(x<=X-83*m&&x>=X-(610-west)*m&&z<=Z+3*m&&z>=Z-63*m){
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
      if(location(u,v))return floor+ramp(u,v)+relief(x-X,z-Z)
      if(u>=607&&u<609&&Math.abs(v-3963)<=3)return floor
      const p=apron(u,v)
      if(p)return level(p,u,v)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [u,v]=grid(px,pz),r=location(u,v)
      if(!r||u>=609||u<=526||u>=607&&v>=3960)return
      const feet=y+ground(X,Z)-floor-ramp(u,v)-relief(px-X,pz-Z)
      const x=px-X,z=pz-Z
      if(feet<-.5||feet>2.15||polygons.some(q=>within(x,z,q)))return
      return {name,id:'G',plans,room:r.name||(u<583?'Pillared Hall':'Vestibule'),
        x,z,planAngle:0,outline:true,obstacles,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:terrain,store,offset,solid}){
      ground=terrain
      floor=b.base+.09
      rise=ground(...world(526,3904))+.04-floor
      // Recompute from the higher deck edge on every stream, before
      // either contacts or faces. No cumulative translation on return.
      for(const span of [westHead,eastHead]){
        if(!span)continue
        const top=Math.max(ramp(span[0],3904),ramp(span[1],3904))
        span[4]=top+(span===westHead?3.30:4.10)
      }
      buildLookout()
      gradeApproaches()
      if(!store)return
      contactLookout(store,offset,solid)
      apronContacts(store,offset,solid)
      function hit(x,z,y,w,h,d){
        store.add(solid(offset.x+X+x,offset.z+Z+z,w/2,d/2,0,
          offset.y+floor+y,offset.y+floor+y+h,'wall',{noGrip:true,material:'stone'}))
      }
      for(const p of stones)hit(p.x,p.z,p.y,p.w,p.h,p.d)
      // Slab support only. The timber incline uses the same continuous
      // height in walkAt and sampleTop, even on a streamed return.
      const [cx,cz]=local(567.5,3931.5)
      for(const [a,b,n,s,y,h] of headers){
        const lo=Math.min(n(a),n(b)),hi=Math.max(s(a),s(b))
        const [x,z]=world((a+b)/2,(lo+hi)/2)
        store.add(solid(offset.x+x,offset.z+z,(b-a)*m/2,(hi-lo)*m/2,0,
          offset.y+floor+y,offset.y+floor+y+h,'wall',{noGrip:true,material:'stone',
            footprint:(px,pz)=>{
              const [u,v]=grid(px-offset.x,pz-offset.z)
              return v>=n(u)&&v<=s(u)
            }}))
      }
      store.add(solid(offset.x+X+cx,offset.z+Z+cz,41.5*m,41.5*m,0,
        offset.y+floor-.32,offset.y+floor,'wall',{noGrip:true,material:'stone',
          footprint:(px,pz)=>{
            const [u,v]=grid(px-offset.x,pz-offset.z)
            return u>=571||v<3902||v>3906
          },
          sampleTop:(px,pz)=>offset.y+floor+relief(px-offset.x-X,pz-offset.z-Z)}))
      const [a,bz]=world(548.5,3904)
      store.add(solid(a+offset.x,bz+offset.z,22.5*m,2*m,0,offset.y+floor+Math.min(0,rise)-.32,
        offset.y+floor+Math.max(0,rise),'wall',{noGrip:true,
          sampleTop:x=>offset.y+floor+ramp(609+(x-offset.x-X)/m,3904)}))
    },
    drawElevation(b,ctx){
      if(!masonry.drawElevation(b,ctx))return false
      if(ctx.i!==0||floor==null)return true
      const {parent,box,quad}=ctx
      drawLookout(box,quad)
      b.doors.push({...door,y:floor},{...westDoor,y:floor+rise})
      const [cx,cz]=world(567.5,3931.5)
      parent.userData.forumCut=[cx,cz,1,0,41.5*m,41.5*m]
      alabaster(box,quad,cx,cz)
      headerFaces(quad)
      for(const p of stones){
        box(X+p.x,floor+p.y+p.h/2,Z+p.z,p.w,p.h,p.d,0,p.color)
      }
      const point=(u,v,h)=>{
        const [x,z]=world(u,v)
        return [x,floor+h,z]
      }
      for(let j=0;j<4;j++){
        const v=3902+j
        const p=(u,z)=>point(u,z,ramp(u,z))
        quad(p(526,v),p(526,v+1),p(571,v+1),p(571,v),j%2?'#b28a5a':'#be9969')
      }
      // Close both exposed cheeks down to the lower course. Cut the
      // transverse timber grips on the slope instead of sinking their
      // uphill corners through it. Keep the original clear centre strip.
      for(const [a,b,v] of [[526,571,3902],[571,526,3906]]){
        quad(point(a,v,ramp(a,v)),point(b,v,ramp(b,v)),
          point(b,v,-.08),point(a,v,-.08),'#846343')
      }
      for(let n=0;n<40;n++){
        const u=526.5+n*1.1
        for(const v of [3902.7,3905.3]){
          const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>{
            const x=u+i*.0325/m,z=v+j*.335/m
            return point(x,z,ramp(x,z))
          })
          const tops=corners.map(([x,y,z])=>[x,y+.035,z])
          quad(...tops,'#8b6842')
          for(let i=0;i<4;i++){
            const j=(i+1)%4
            quad(corners[i],corners[j],tops[j],tops[i],'#765437')
          }
        }
      }
      apronFaces(parent,quad)
      return true
    }}
  masses.forEach((b,n)=>{
    const portal=portalContacts(b.rim[0])
    const campusArt=n?{...masonry,...portal,id:id+'-mass-'+n}:{
      ...art,splitContact:portal.splitContact,
      interior(host,ctx){portal.interior(host,ctx);art.interior(host,ctx)}
    }
    Object.assign(b,handmade,{name:n?undefined:name,anchor:door,campusArt,height:6,levels:1,
      tile:'#c6a27c',colour:granite[n],shape:'flat',unknown:false,pitched:false})
  })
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
