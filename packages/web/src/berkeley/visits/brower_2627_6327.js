// map-ref: brower-allston · David Brower Center, 2150 Allston Way
// UC Berkeley CBE symposium 2019, slide 15. Visitor level only.
// https://browercenter.org/event-room/hazel-wolf-gallery/
// https://www.visitberkeley.com/directory/david-brower-center/
// OSM contributors / OpenFreeMap 20261220_080001_pt. Retain curved Gather end.
// Axis fit, door swing, grades, furniture and exhibits are interpretations.
import {handmade} from '../handmade.js'
import {G,C} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
import {hasWalk} from '../../worlds/earth/streets/streetLight.js'

const id='brower',name='David Brower Center'
const source='https://cbe.berkeley.edu/wp-content/uploads/2019/10/Sagehorn-2019-October-radiant-fine-tuning.pdf#page=15'
const outline=[[2137,1322],[2074,1332],[2064,1269],[2173,1251],[2179,1251],[2185,1254],[2190,1258],[2194,1270],[2192,1276],[2189,1282],[2184,1286],[2176,1289],[2132,1297]]
// Looking into the building, east is left. The gallery wraps the elevator core.
const bands=[[-8.9,1.85,2.15,17.85],[-18.7,-8.9,2.15,17.85]]
const labels=['Atrium Lobby','Hazel Wolf Gallery']
const rooms=bands.map(([a,b,u,v],i)=>({id:id+'-'+i,name:labels[i],kind:i===0?'hall':'room',x:a,z:-v,w:b-a,d:v-u}))
const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w+.00001&&z>=r.z&&z<=r.z+r.d+.00001)
function inside(x,z,r){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const unit=frame.span/4096,refs=outline.map(([u,v])=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit])
  const matches=[],near=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(!r||Math.hypot(b.x-refs[2][0],b.z-refs[2][1])>100)continue
    near.push(b)
    if(r.length!==outline.length)continue
    const ix=refs.map(([x,z])=>r.findIndex(([u,v])=>Math.hypot(u-x,v-z)<.16))
    if(ix.includes(-1))continue
    const dir=(ix[1]-ix[0]+13)%13
    if((dir===1||dir===12)&&ix.every((n,k)=>n===(ix[0]+dir*k)%13))matches.push({b,cell,ix,dir})
  }
  if(matches.length!==1)return
  const [{b,cell,ix,dir}]=matches
  if(b.protected||b.authored||b.model||b.profile||b.campusArt||b.part||b.lift||b.hidden||b.residence||b.tiered)return

  const [a,t]=b.rim[0][ix[3]],[u,v]=b.rim[0][ix[2]],len=Math.hypot(u-a,v-t)
  const c=(u-a)/len,s=(t-v)/len,angle=Math.atan2(s,c),at=len*.677
  const X=a+c*at,Z=t-s*at,front=dir===1?ix[2]:ix[3]
  const world=(x,z)=>[X+x*c+z*s,Z+z*c-x*s]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const projected=r=>r.map(p=>local(...p))
  const host=b.rim.map(projected)
  function intersects(poly,l,r,n,f){
    if(poly.some(([x,z])=>x>=l&&x<=r&&z>=-f&&z<=-n)||inside((l+r)/2,-(n+f)/2,poly))return true
    for(let i=0;i<poly.length;i++){
      const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length]
      if(u!==x)for(const edge of [l,r]){
        const t=(edge-x)/(u-x),d=-z+(z-v)*t
        if(t>=0&&t<=1&&d>=n&&d<=f)return true
      }
      if(z!==v)for(const edge of [n,f]){
        const t=(edge+z)/(z-v),a=x+(u-x)*t
        if(t>=0&&t<=1&&a>=l&&a<=r)return true
      }
    }
    return false
  }
  for(const [l,r,n,f] of bands){
    for(const x of [l,r])for(const d of [Math.max(.04,n),f])
      if(!inside(x,-d,host[0]))return
    for(const h of host.slice(1))if(intersects(h,l,r,n,f))return
  }
  for(const h of near)if(h!==b&&!h.hidden){
    const ring=projected(h.rim[0])
    if([...bands,[-1.6,1.6,-4,2.15]].some(band=>intersects(ring,...band)))return
  }
  let edge
  for(const part of data.cells.values())for(const road of part.roads){
    const [x,z,dx,dz,w]=road,[l,d]=local(x,z),along=dx*c-dz*s,out=dx*s+dz*c
    if(!hasWalk(road)||Math.abs(along)<.01||Math.abs(l)>Math.abs(along)/2+.001||Math.abs(out)>.25*Math.abs(along))continue
    const slope=out/along,back=d-l*slope-(w+3.9)*.5*Math.hypot(1,slope)
    if(back>0&&back<8&&(!edge||back<edge.back))edge={back,slope}
  }

  const reach=x=>edge?Math.max(1.2,edge.back+.55+edge.slope*x):1.5
  const path=[world(-1.6,0),world(1.6,0),world(1.6,reach(1.6)),world(-1.6,reach(-1.6))]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>inside(x,z,path)||previous?.(x,z)||false
  const art=brower(world,local,angle,front,host,-at,len-at)
  Object.assign(b,handmade,{name,kind:'museum',anchor:art.door,campusArt:art,shape:'flat',pitched:false,levels:4,unknown:false,colour:'#bcb9ae'})
}

function brower(world,local,angle,front,host,left,right){
  const [X,Z]=world(0,0),[dx,dz]=world(0,-2.15)
  // Keep the Allston banner over the door-width approach until the leaves release.
  const releaseDistance=4.2
  const door={id:id+'-allston',primary:true,x:dx,z:dz,normal:angle,length:1.814,thresholdDepth:releaseDistance}

  const clay='#8f6442',steel='#4b5051',silver='#babfbd',elm='#af7b4a',dark='#303032',white='#f0ebe3',glass='glass'
  const pieces=[],panes=[],fixed=[],blocks=[],footprints=[],leaves=[],lights=[],seats=[]
  const H=5.25
  function add(x,d,y,w,h,t,col,hit=false){
    const p={x,z:-d,y,w,h,t,col}
    if(col===glass)panes.push(p)
    else pieces.push(p)
    if(!hit)return
    blocks.push(p)
    if(y-h/2>2.4||y+h/2<.01)return
    for(const r of rooms){
      const a=Math.max(x-w/2,r.x),b=Math.min(x+w/2,r.x+r.w)
      const u=Math.max(-d-t/2,r.z),v=Math.min(-d+t/2,r.z+r.d)
      if(b<=a||v<=u)continue
      fixed.push([(a+b)/2,y-h/2,(u+v)/2,b-a,h,v-u])
      footprints.push({kind:h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  const across=(a,b,d,col=white)=>add((a+b)/2,d,H/2,b-a,H,.14,col,true)
  const side=(x,n,f,col=white)=>add(x,(n+f)/2,H/2,.14,H,f-n,col,true)
  for(const [a,b,n,f] of bands){
    add((a+b)/2,(n+f)/2,-.12,b-a,.24,f-n,'#c2c0b9')
    add((a+b)/2,(n+f)/2,H+.11,b-a,.22,f-n,white,true)
  }

  const concrete='#bcb9ae'
  side(-18.7,2.15,17.85)
  side(1.85,2.15,17.85)
  across(-18.7,1.85,17.85)
  // Central concrete service island with an open, oak-lined lift recess.
  add(-10.13,9.25,H/2,3.24,H,9.9,concrete,true)
  for(const d of [6.03,12.47])add(-7.18,d,H/2,2.66,H,3.46,concrete,true)
  add(-7.18,9.25,4.57,2.66,1.36,2.98,concrete,true)
  for(const d of [7.83,10.67]){
    add(-7.18,d,1.94,2.66,3.88,.14,elm,true)
    for(let j=0;j<24;j++)add(-7.18,d+(d<9?.075:-.075),.1+j*.16,2.64,.018,.016,clay)
  }
  for(const d of [8.79,9.71])add(-8.46,d,1.25,.1,2.5,.90,steel,true)
  for(const d of [6.1,14.3])add(-14.85,d,H/2,.48,H,.48,concrete,true)
  for(const d of [5,15.1]){
    add(-2.15,d,H-.36,7.36,.72,.49,concrete,true)
    add(1.54,d,2.28,.46,4.56,.49,concrete,true)
  }
  for(const x of [-4.9,.7]){
    add(x,10.05,H-.17,.16,.34,9.61,steel)
    for(let k=0;k<6;k++)add(x,10.05,H-.47-k*.11,.07,.044,9.61,elm)
    for(const d of [5.4,8.45,11.5,14.7])add(x,d,H-.66,.09,.83,.09,steel)
  }
  // Narrow shadow reveal and original layered landscape studies.
  function study(x,d,k,j){
    add(x,d,1.62,.082,1.23,1.77,dark,true)
    add(x+k*.046,d,1.62,.016,1.15,1.68,white)
    for(let i=0;i<14;i++){
      const q=d-.715+.11*i
      for(let t=0;t<3;t++){
        const h=.72-.19*t+.09*Math.sin(i*.61+t+j)+.066*Math.cos(i*.96+j)
        add(x+k*(.059+t*.012),q,1.16+h/2,.011,h,.111,['#9ba7a5','#697d7d','#394b51'][t])
      }
    }
  }
  for(const [i,d] of [4.9,8.1,11.4,15.6].entries())study(-18.58,d,1,i)
  for(const d of [5.96,12.38])study(-5.8,d,1,2)
  for(const d of [6.4,9.3,12.1])study(-11.8,d,-1,3)
  // Backless slatted gallery bench faces the island. Two steel feet.
  const bench=-15.12,mid=10.05
  seats.push([bench,mid])
  add(bench,mid,.435,.56,.09,2.34,elm,true)
  for(const d of [mid-.87,mid+.87])add(bench,d,.195,.52,.39,.095,steel,true)
  for(let j=1;j<6;j++)add(bench-.28+j*.093,mid,.481,.009,.003,2.32,clay)
  for(const x of [-16.5,-12.85,-3.9,-.85])for(const d of [5.2,10.15,15.35]){
    for(const k of [-1,1])add(x,d+k*1.35,H-.32,.022,.64,.022,steel)
    add(x,d,H-.65,.16,.13,3.58,silver)
    add(x,d,H-.72,.12,.025,3.5,LANTERN)
    lights.push([x,H-.84,-d])
  }
  // Allston glazing, interior mullions and overhead transom.
  for(const [a,b,count] of [[-18.7,-1,10],[1,1.85,1]]){
    const w=(b-a)/count
    for(let j=0;j<count;j++){
      const x=a+(j+.5)*w
      add(x,2.15,.42,w,.84,.2,concrete,true)
      add(x,2.15,3.04,w,4.4,.054,glass,true)
      add(x-w/2+.035,2.15,3.04,.07,4.4,.17,silver,true)
      for(const h of [2.65,4.3,5.18])add(x,2.15,h,w,.08,.16,silver)
    }
  }
  for(const x of [-1.04,1.04])add(x,2.15,H/2,.08,H,.19,silver,true)
  add(0,2.15,3.95,2,2.6,.05,glass,true)
  for(const h of [2.68,4.3,5.18])add(0,2.15,h,2,.08,.16,silver)
  side(-18.7,0,2.15,concrete)
  side(1.85,1.24,2.15,concrete)
  side(1.85,0,.06,concrete)
  add(-8.425,1.075,H+.11,20.55,.22,2.15,concrete,true)
  // Two short rails terminate against the planted piers.
  for(const k of [-1,1]){
    const x=k*1.45
    add(x,.09,.39,.052,1.06,.052,steel)
    add(x,1.31,.46,.052,.92,.052,steel)
    add(x,.7,.92,.052,.053,1.27,steel)
    blocks.push({x,z:-.7,y:.45,w:.054,h:.92,t:1.28})
  }
  for(const x of [-10.6,-6.2,-1.98,1.98]){
    add(x,.65,.22,.88,1.12,1.18,concrete,true)
    add(x,.65,.81,.84,.1,.99,silver)
    for(let j=0;j<10;j++){
      add(x,.65,1.035+j*.35,.86,.35,.94,'#334c33',true)
      for(let i=0;i<4;i++)add(x-.35+i*.23,.17,1.05+j*.35+.04*Math.sin(i+j),.26,.29,.13+.12*Math.sin(j*2+i),['#4e6e39','#6f873d','#395832'][(j+i)%3])
    }
  }
  // A pivot and signed reach control each contact, glass frame and map row.
  const height=2.64,skin=.038,inset=.070
  // Fixed pivot housings extend the jamb to the parked frame line.
  // Their farthest corner is 66.9 mm from the hinge. Start oak at 70 mm.
  for(const k of [-1,1])add(k*.9535,2.15,height/2,.093,height,2*skin,steel,true)
  function pose(p,t,row){
    const a=p.angle+p.turn*t,c=Math.cos(a),s=Math.sin(a)
    row[0]=p.x+p.dir*(p.len+inset)*c/2
    row[2]=p.z-p.dir*(p.len+inset)*s/2
    row[3]=Math.abs(c)*(p.len-inset)+Math.abs(s)*2*skin
    row[5]=Math.abs(s)*(p.len-inset)+Math.abs(c)*2*skin
    return a
  }
  function leaf(x,d,dir,len,angle,turn,cx,cd){
    const p={x,z:-d,dir,len,angle,turn,cx,cd,row:[0,0,0,0,height,0],f:0}
    pose(p,0,p.row)
    p.closed=p.row.slice()
    p.open=p.row.slice()
    pose(p,1,p.open)
    p.inward=p.row.slice()
    pose(p,-1,p.inward)
    leaves.push(p)
  }
  for(const k of [-1,1])leaf(k*.945,2.15,-k,.94,0,k*Math.PI/2,0,2.15)
  const obstacles=fixed.concat(leaves.map(p=>p.row))
  // A failed leaf invalidates its own pair, not another portal. Live rows
  // can still be in motion when a block is replaced. Never use them as
  // the closed fallback, and never combine two different block owners.
  function reviewObstacles(){
    return fixed.concat(leaves.map(p=>{
      const root=p.node?.parent,owner=root?.parent
      const ready=owner?.parent&&leaves.every(q=>{
        if(q.cx!==p.cx||q.cd!==p.cd)return true
        return q.node?.parent===root&&q.hit&&q.store===owner.userData.climb
      })
      return ready?(p.f<0?p.inward:p.open):p.closed
    }))
  }
  const plans=[{id:'1',floorLabel:'1',building:id,revision:1,estimated:true,partial:true,y:0,
    source,rooms,footprints,obstacles:fixed,windows:[],furniture:[],
    features:[{id:door.id,name:'Allston Way',kind:'exit',x:0,z:-2.15,publicEntry:true,outdoors:true,to:[]}],
    doors:[[0,-2.15,1.814,0],[-8.9,-3.225,0,2.15],[-8.9,-16.025,0,3.65]]}]
  let origin,floor,terrain,last=0
  // Local u points from pivot to closed tip, v toward Allston. Both
  // hinges use the same signed fractions: +1 outward and -1 inward.
  function freePose(p,x,z,t,r){
    const u=(x-p.x)*p.dir,v=z-p.z,a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const along=u*c+v*s
    return Math.hypot(Math.max(0,inset-along,along-p.len),
      Math.max(0,Math.abs(v*c-u*s)-skin))+1e-7>=r
  }
  // The union of all centre segments is a sector. Its closest point is
  // on the radial projection or on one of the two finite end segments.
  // Expand by the entire oak half-depth, body radius and 5 mm of slack.
  function freeSweep(p,x,z,goal,r){
    const u=(x-p.x)*p.dir,v=z-p.z,buffer=r+skin+.005
    const a=Math.min(p.f,goal)*Math.PI/2,b=Math.max(p.f,goal)*Math.PI/2
    const ray=Math.atan2(v,u)
    if(ray>=a&&ray<=b)return Math.hypot(u,v)>p.len+buffer
    function clearEdge(t){
      const c=Math.cos(t),s=Math.sin(t),h=Math.max(0,Math.min(p.len,u*c+v*s))
      return Math.hypot(u-c*h,v-s*h)>buffer
    }
    return clearEdge(a)&&clearEdge(b)
  }
  function bodyAtDoor(pos){
    const y=pos.y-origin.y-floor,h=G.player?.shape?.h
    return y<height+.005&&y+Math.max(1.85,C.HERO_HEIGHT,Number.isFinite(h)?h:0)>-.005
  }
  function bodyRadius(){
    const r=G.player?.shape?.r
    return Number.isFinite(r)?Math.max(C.HERO_RADIUS,r):C.HERO_RADIUS
  }
  // A streamed arrival has no preceding animation. Keep any safe angle.
  // If the initial panel would overlap, park on the free side before
  // creating either visual or contact. Never move the player.
  function mountPose(p,pos){
    if(pos&&origin&&bodyAtDoor(pos)){
      const [x,z]=local(pos.x-origin.x,pos.z-origin.z),r=bodyRadius()
      if(!freePose(p,x,z,p.f,r)){
        const away=z>=p.z?-1:1
        for(const t of [away,-away,0]){
          if(freePose(p,x,z,t,r)){p.f=t;break}
        }
      }
    }
    pose(p,p.f,p.row)
  }
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z),step=Math.min(100,now-last)/330
    const occupied=bodyAtDoor(pos),radius=bodyRadius()
    last=now
    for(const p of leaves){
      if(!p.hit||!p.node||p.node.parent?.parent?.userData?.climb!==p.store)continue
      const near=occupied&&Math.hypot(x-p.cx,z+p.cd)<(p.f?releaseDistance:3.55)
      // A closed panel may choose the vacant side. Once turning it must
      // finish or wait. Test the entire remaining path, including closure.
      let goal=near?(p.f<0?-1:1):0
      if(p.f===goal)continue
      if(occupied&&!freeSweep(p,x,z,goal,radius)){
        if(p.f!==0||!near||!freeSweep(p,x,z,-1,radius))continue
        goal=-1
      }
      p.f+=Math.max(-step,Math.min(step,goal-p.f))
      const a=pose(p,p.f,p.row)
      p.node.rotation.y=a
      p.node.updateMatrixWorld(true)
      const [u,v]=world(p.row[0],p.row[2])
      Object.assign(p.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+a),s:Math.sin(angle+a)})
    }
  }
  const apron=(x,z)=>x>=-18.7&&x<=1.85&&z>=-2.15&&z<=0
  const entryHeight=(x,z)=>Math.abs(x)<=1.52&&z>-.41?floor-.14:floor
  return {id,door,entryId:door.id,approach:5.65,pitch:-.04,wall(){},roof(){return false},
    tickEntry:update,splitContact(i,wall){
      if(i!==front)return false
      wall(...world(left,0),...world(-18.7,0))
      wall(...world(1.85,0),...world(right,0))
      return true
    },
    components:[{id:'brower-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'brower-track-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffe8ce',control:'always'}}))],
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x<left-5||x>right+5||z>2||z< -42)return false
      update()
      if(blocks.some(p=>p.y-p.h/2<2.4&&Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2))return true
      for(const p of leaves){
        const c=Math.cos(p.angle+p.turn*p.f),s=Math.sin(p.angle+p.turn*p.f),u=x-p.row[0],v=z-p.row[2]
        if(Math.abs(u*c-v*s)<=(p.len-inset)/2&&Math.abs(u*s+v*c)<=skin)return true
      }
      return !locate(x,z)&&!apron(x,z)&&inside(x,z,host[0])&&!host.slice(1).some(r=>inside(x,z,r))
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(apron(x,z))return entryHeight(x,z)
      if(locate(x,z))return floor
    },
    mapAt(a,b,y){
      if(floor==null||Math.abs(y+terrain(dx,dz)-floor)>2.35)return
      const [x,z]=local(a,b),r=locate(x,z)
      if(r)return {name,building:id,id:'1',room:r.name,plans,x,z,planAngle:-angle,outline:true,
        obstacles,reviewObstacles}
    },
    interior(b,{ground,offset,store,solid}){
      origin=offset
      terrain=ground
      // Front sidewalk and both jambs on this bake, never a cached sill.
      let high=-Infinity
      for(let j=0;j<=16;j++)high=Math.max(high,ground(...world(-1.52+j*.19,0)))
      floor=high+.34
      last=performance.now()
      for(const p of leaves){
        p.node=p.hit=null
        p.store=store
        mountPose(p,G.player?.pos)
      }
      if(!store||!offset)return
      function contact(x,z,w,t,y,h,yaw,extra){
        const [a,v]=world(x,z),lo=offset.y+floor+y-h/2
        return store.add(solid(a+offset.x,v+offset.z,w/2,t/2,yaw,lo,lo+h,extra?'smooth':'wall',extra||{}))
      }
      if(b.height>H)contact(-8.425,0,20.55,.29,(H+b.height)/2,b.height-H,angle)
      for(const p of blocks)contact(p.x,p.z,p.w,p.t,p.y,p.h,angle,Math.abs(p.x)<1.2&&Math.abs(p.z+2.15)<.1?{noGrip:true}:null)
      for(const p of leaves)p.hit=contact(p.row[0],p.row[2],p.len-inset,skin*2,height/2,height,
        angle+p.angle+p.f*p.turn,{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(b,{i,parent,T,box,quad,top,base}){
      if(i!==front)return false
      const y=floor??base+.34
      b.doors.push({...door,y})
      const put=(x,z,h,w,r,t,color)=>{
        const [a,v]=world(x,z)
        box(a,y+h,v,w,r,t,angle,color)
      }
      for(const p of pieces)put(p.x,p.z,p.y,p.w,p.h,p.t,p.col)

      // Cast-in-place frame, sun shelves and continuous window ribbons.
      const crown=top-y,w=right-left
      if(crown>H)put((left+right)/2,0,(crown+H)/2,w,crown-H,.29,steel)
      for(const [a,b] of [[left,-18.7],[1.85,right]]){
        put((a+b)/2,0,H/2-.42,b-a,H+.84,.25,concrete)
        const n=Math.max(1,Math.round((b-a)/3.5)),step=(b-a)/n
        for(let i=0;i<n;i++){
          const x=a+(i+.5)*step
          put(x,.15,2.59,step-.32,3.42,.075,'#526567')
          put(x,.22,3.43,step-.28,.08,.13,silver)
          put(x,.22,2.6,.09,3.44,.14,silver)
        }
      }
      const pitch=w/12
      for(let i=0;i<12;i++){
        const x=left+(i+.5)*pitch
        for(let j=0;j<3;j++){
          const h=H+(j+.5)*(crown-H)/3
          if(h<=H+1)continue
          put(x,.18,h,pitch-.29,1.85,.09,'#516976')
          for(const k of [-1,0,1])put(x+k*pitch/4,.25,h,.072,1.89,.09,silver)
          for(const k of [-.88,.32,.88])put(x,.26,h+k,pitch-.29,.075,.13,silver)
        }
        if(crown>H)put(x-pitch/2,.28,(H+crown)/2,.29,crown-H,.74,concrete)
        put(x,.82,crown+.22,.13,.48,2.03,silver)
      }
      for(let j=0;j<6;j++)put((left+right)/2,.27+.29*j,crown+.52,w,.12,.13,silver)
      for(const [a,b] of [[-18.7,-1.52],[1.52,1.85]])put((a+b)/2,-1.075,-.43,b-a,.86,2.15,concrete)
      for(const [n,f] of [[0,.41],[.41,2.15]]){
        const h=floor==null?(n===0?-.14:0):entryHeight(0,-n)-floor
        put(0,-(n+f)/2,h-.43,3.04,.86,f-n,concrete)
        put(0,-n-.04,h+.002,2.78,.004,.06,'#e8be50')
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xb7d9db,opacity:.19,transparent:true,depthWrite:false,roughness:.21})
      const trim=new T.MeshLambertMaterial({color:elm})
      const mesh=new T.InstancedMesh(geo,clear,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.userData.glass=true
      mesh.onBeforeRender=update
      root.add(mesh)
      for(const p of leaves){
        const node=new T.Group()
        node.position.set(p.x,0,p.z)
        node.rotation.y=p.angle+p.turn*p.f
        root.add(node)
        function panel(x,h,w,r,m){
          const o=new T.Mesh(geo,m)
          o.position.set(p.dir*x,h,0)
          o.scale.set(w,r,m===trim?2*skin:.026)
          if(m===clear)o.userData.glass=true
          node.add(o)
        }
        const span=p.len-inset,midpoint=inset+span/2
        panel(midpoint,1.32,span-.12,2.42,clear)
        for(const x of [inset+.03,p.len-.03])panel(x,1.32,.06,2.64,trim)
        for(const h of [.055,2.585])panel(midpoint,h,span-.12,.11,trim)
        panel(p.len-.13,1.12,.055,.44,trim)
        if(p.store&&p.store===parent.userData.climb)p.node=node
      }

      let sign,map
      const canvas=document.createElement('canvas')
      canvas.width=1024
      canvas.height=128
      const ctx=canvas.getContext('2d')
      if(ctx){
        ctx.fillStyle='#fff2d1'
        ctx.font='bold 99px sans-serif'
        ctx.textAlign='center'
        ctx.fillText('BROWER CENTER',512,98,985)
        map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        sign=new T.Mesh(new T.PlaneGeometry(4.8,.55),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
        sign.position.set(-1.1,5.71,.171)
        root.add(sign)
      }
      for(const n of [1,4,7,10]){
        const light=new T.PointLight(0xffe8ce,22,10,2)
        light.position.set(...lights[n])
        root.add(light)
      }
      if(origin)for(const [x,d] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI/2)
        m.scale(new T.Vector3(2.34/2.78,.48/.52,1)).setPosition(a,y,v)
        addBench(parent,m,origin,{get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(pos.y-origin.y-y)>.9)return false
          const [u,z]=local(pos.x-origin.x,pos.z-origin.z)
          // Seat centres can round slightly behind the axis after rebasing.
          return locate(u,z)===rooms[1]&&Math.abs(z+d)<1.13&&u>=x-.03&&u<x+1.5
        }})
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.24,top:H+.22})))
      const axes=[X,Z,Math.cos(angle),Math.sin(angle)]
      const retire=terrain&&bindVisitSlab(terrain,parent,axes,[[-18.7,1.85,2.15,17.85],[-18.7,1.85,0,2.15]])
      mesh.addEventListener('dispose',()=>{
        for(const p of leaves)if(p.node?.parent===root){
          p.node=null
          if(p.store===parent.userData.climb)p.store=p.hit=null
        }
        covers.delete(root)
        if(typeof retire==='function')retire()
        geo.dispose()
        clear.dispose()
        trim.dispose()
        sign?.geometry.dispose()
        sign?.material.dispose()
        map?.dispose()
      })
      return true
    }
  }
}
