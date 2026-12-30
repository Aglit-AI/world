// map-ref: Q55757596 · Hostess House / MacArthur Park · 27 University Ave
// OSM contributors, way 232276826, OpenFreeMap 20261220_080001_pt.
// NRHP 76000528 sec.7 and front view, City PARC Nov 2012 pp1–2.
// https://npgallery.nps.gov/NRHP/GetAsset/NRHP/76000528_text
// https://npgallery.nps.gov/GetAsset/b31703d1-dd40-4d5d-8425-ab08d1d7cb6c
// https://macpark.com/ and https://resizer.otstatic.com/v3/photos/64529059-3
// Mapped SE veranda line, inferred central door station, seating, stair
// count and finishes. The event wings and lofts have no inferred doors.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q55757596',name='MacArthur Park',pair=[-1,1]
const cream='#ede1c5',oak='#8c5333',iron='#312e2b',red='#914535',tile='#bd7051',sage='#728070'
const pins=[[372,3375],[385,3359],[400,3370],[402,3367],[392,3359],[399,3349],[409,3357],[412,3353],[402,3345],[413,3330],[431,3343],[435,3338],[426,3331],[432,3324],[423,3318],[427,3312],[437,3319],[443,3311],[497,3354],[485,3370],[479,3366],[449,3404],[455,3408],[442,3425],[393,3386],[390,3389]]
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6351)return
  const scale=frame.span/4096,u=(i-frame.ox)*frame.span,v=(j-frame.oz)*frame.span
  const candidates=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue
    const ring=h.rim[0],pts=pins.map(([a,b])=>ring.find(([x,z])=>Math.hypot(x-u-a*scale,z-v-b*scale)<.32))
    if(!pts.includes(undefined)&&new Set(pts).size===pins.length)candidates.push({h,pts})
  }
  if(candidates.length!==1)return
  const [{h,pts}]=candidates
  if(h.protected||h.authored||h.model||h.lift||h.campusArt||h.tiered||h.part||h.profile||h.residence)return
  const ring=h.rim[0],A=pts[20],B=pts[21]
  const edge=ring.findIndex((p,k)=>p===A&&ring[(k+1)%ring.length]===B||p===B&&ring[(k+1)%ring.length]===A)
  if(edge<0)return
  const approachEdges=new Set([17,18].map(n=>ring.findIndex((p,k)=>{
    const q=ring[(k+1)%ring.length]
    return p===pts[n]&&q===pts[n+1]||q===pts[n]&&p===pts[n+1]
  })))
  const art=house(ring,edge,A,B,approachEdges)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,height:7.65,levels:1,
    shape:'flat',pitched:false,unknown:false,colour:sage,tile:'#585247'})
  const paving=data.mask.paving
  data.mask.paving=(x,z)=>art.hard(x,z)||paving?.(x,z)
  for(const cell of data.cells.values())if(cell.trees)cell.trees=cell.trees.filter(([x,z,t])=>t==='mapped'||!art.hard(x,z))
}

function house(ring,edge,A,B,approachEdges){
  const X=(A[0]+B[0])/2,Z=(A[1]+B[1])/2,len=Math.hypot(A[0]-B[0],A[1]-B[1])
  const c=(A[0]-B[0])/len,s=(B[1]-A[1])/len,yaw=Math.atan2(s,c)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const W=10,D=14,H=5.5,half=1.12,landing=2.8,toe=5.6,end=9,wide=2
  const door={id:id+'-porch',x:X,z:Z,normal:yaw,width:2*half,length:2*half,primary:true,gallery:true,thresholdDepth:.6}
  const room={name:'Main dining hall',kind:'room',x:-W,z:-D,w:2*W,d:D,color:'#b58e6b'}
  const plan={id:'G',building:id,floorLabel:'G',revision:1,partial:true,estimated:true,y:0,
    source:'https://npgallery.nps.gov/NRHP/GetAsset/NRHP/76000528_text',
    rooms:[room],doors:[[0,0,2*half,0]],features:[{id:door.id,name:'Front porch',kind:'exit',x:0,z:0,to:[],outdoors:true,publicEntry:true}],
    furniture:[],windows:[],footprints:[]}
  const plans=[plan],pieces=[],blocks=[],seats=[],lights=[],obstacles=[],panes=[]
  const add=(x,y,z,w,h,d,col)=>pieces.push([x,y,z,w,h,d,col])
  function block(x,z,w,d,h,col,furn=true){
    const row=[x,0,z,w,h,d]
    blocks.push(row);obstacles.push(row)
    if(furn)plan.furniture.push([x,z,w,d])
    if(col)add(x,h/2,z,w,h,d,col)
  }
  block(0,-D,W*2,.18,H,cream,false)
  for(const sign of pair){
    block(sign*W,-D/2,.18,D,H,cream,false)
    // Paired brick hearths and mantels at opposite ends of the hall.
    const x=sign*(W-.5)
    block(x,-8,.82,3.2,H,red,false)
    add(x-sign*.42,.72,-8,.025,1.44,2.18,iron)
    add(x-sign*.12,1.59,-8,1.04,.16,3.48,oak)
    for(let n=0;n<16;n++)add(x-sign*.418,1.83+n*.222,-8,.016,.014,3.15,'#c38169')
    for(const z of [-3.65,-7.6,-11.55]){
      const u=sign*5.5
      block(u,z,2.26,1.02,.77,null)
      add(u,.725,z,2.26,.09,1.02,oak)
      for(const a of pair){
        add(u+a*.82,.34,z,.13,.68,.7,iron)
        add(u+a*.55,.785,z,.36,.03,.34,cream)
        add(u+a*.7,.858,z+.29,.09,.176,.09,'#bdc7b2')
      }
      add(u,.88,z,.13,.22,.13,sage)
      for(const a of pair)add(u+.045*a,1.044,z,.067,.108,.067,a<0?red:tile)
      // Bench and table share a face direction (+z) and floor datum.
      const t=z-1.8
      block(u,t,2.28,.62,.48,null)
      add(u,.415,t,2.28,.13,.62,'#81382b')
      for(const a of pair)add(u+a*.93,.175,t,.13,.35,.56,oak)
      seats.push([u,t])
    }
    // Fixed veranda bays. One pane per bay, no pane across the hinge cut.
    const span=len/2-half
    obstacles.push([sign*(half+span/2),0,0,span,H,.18])
    const pitch=(W-half)/4
    for(let j=0;j<4;j++){
      const u=sign*(half+(j+.5)*pitch)
      add(u,.36,0,pitch,.72,.18,sage)
      add(u,2.95,0,pitch,.3,.18,cream)
      add(u,1.76,0,.046,2.08,.08,cream)
      add(u,2.21,0,pitch,.052,.08,cream)
      panes.push([u,1.76,pitch-.1,2.08])
      for(const a of pair)add(u+a*(pitch/2-.025),1.76,0,.05,2.08,.15,cream)
    }
    add(sign*(len/2+W)/2,1.55,0,len/2-W,3.1,.18,sage)
    add(sign*2.7,1.55,2.64,.23,3.1,.23,cream)
    add(sign*2.7,.31,2.64,.46,.62,.46,red)
    add(sign*1.47,2.17,.22,.22,.38,.19,LANTERN)
    for(const y of [1.95,2.39])add(sign*1.47,y,.22,.29,.06,.25,iron)
  }
  block(2.85,-2,1.36,.76,1.04,oak)
  add(2.85,1.066,-2,1.4,.052,.8,cream)
  add(0,2.8,0,half*2,.6,.18,oak)
  add(0,2.8,.093,3.76,.52,.018,oak)
  for(const sign of pair)add(sign*(half+.045),1.25,0,.09,2.5,.19,oak)
  // Hostess House historic inventory, 27 University (pastheritage.org),
  // macpark.com front photo. One continuous raised veranda with check
  // cloths flanking the original step run. Keep the window-side lane open.
  const terrace=10.6,outside=[],chairs=[]
  function fixture(x,z,w,d,h,lo=0,bar=false){outside.push({x,z,w,d,h,lo,bar})}
  add(0,3.23,1.55,terrace*2+.28,.26,3.1,oak)
  add(0,3.21,3.12,terrace*2+.32,.22,.08,cream)
  for(const side of pair){
    for(const station of [6.8,10.4]){
      const x=side*station
      add(x,1.55,2.64,.2,3.1,.2,cream)
      fixture(x,2.64,.2,.2,3.1)
    }
    for(const h of [.44,.95]){
      add(side*6.25,h,2.735,8.3,.06,.055,iron)
      fixture(side*6.25,2.735,8.3,.055,h+.03,h-.03,true)
      add(side*10.48,h,1.36,.055,.06,2.72,iron)
      fixture(side*10.48,1.36,.055,2.72,h+.03,h-.03,true)
    }
    for(const station of [2.1,4.3,8.7]){
      add(side*station,.48,2.735,.055,.96,.055,iron)
      fixture(side*station,2.735,.055,.055,.96)
    }
    for(const station of [4.12,7.98]){
      const x=station*side,z=1.9
      add(x,.35,z,.12,.7,.12,iron)
      add(x,.04,z,.64,.08,.58,iron)
      add(x,.73,z,.94,.06,.84,cream)
      for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2)
        add(x+(i-2.5)*.156,.763,z+(j-2.5)*.14,.156,.006,.14,red)
      fixture(x,z,.94,.84,.766)
      const seat=x+side*1.83
      chairs.push([seat,z,side])
      fixture(seat,z,.6,.62,.85)
      for(const a of pair){
        for(const b of pair)add(seat+a*.24,.21,z+b*.245,.045,.42,.045,iron)
        add(seat+side*.266,.63,z+a*.245,.04,.42,.04,iron)
      }
      add(seat,.45,z,.6,.06,.62,iron)
      for(const h of [.68,.8])add(seat+side*.266,h,z,.05,.09,.6,iron)
      add(x,2.81,z,.03,.58,.03,iron)
      add(x,2.4,z,.24,.24,.24,LANTERN)
    }
  }
  for(let j=0;j<6;j++){
    const z=-1.17-j*2.34
    add(0,H-.14,z,20,.28,.19,oak)
    for(const x of [-5.5,0,5.5]){
      add(x,4.68,z,.035,1.08,.035,iron)
      add(x,4,z,.43,.28,.43,LANTERN)
      add(x,4.17,z,.52,.06,.52,oak)
      if(j===1||j===4)lights.push([x,3.79,z])
    }
  }
  for(const sign of pair)lights.push([sign*4.12,2.23,1.9])
  const leaves=pair.map(sign=>{
    const row=[sign*half/2,0,0,half,2.5,.074]
    obstacles.push(row)
    return {sign,row,opening:0}
  })
  let floor,ground,offset,last=0,base,steps,grid
  function pose(sign,t){
    const a=t*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
    return [sign*half*(1-C/2),0,-half*S/2,half*C+.074*Math.abs(S),2.5,half*Math.abs(S)+.074*C]
  }
  // Signed hinge coordinates: +u towards the meeting stile, +v indoors.
  // Use the exact stationary rectangle on mount and for occupancy queries.
  function distance(l,x,z,t){
    const u=half-l.sign*x,v=-z,a=t*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
    const along=u*C+v*S
    return Math.hypot(Math.max(0,-along,along-half),Math.max(0,Math.abs(v*C-u*S)-.037))
  }
  function body(){
    const p=G.player?.pos
    if(!p||!offset||floor==null)return
    const feet=p.y-offset.y-floor
    if(feet>=2.5||feet+1.85<=0)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    return {x,z,r:G.player.shape?.r??.4}
  }
  // Guard the full remaining rotation, including a reversal. The closest
  // point in a sector lies on an end radius or the player's own bearing.
  function clear(l,p,goal){
    const u=half-l.sign*p.x,v=-p.z
    const a=l.opening*Math.PI/2,b=goal*Math.PI/2,theta=Math.atan2(v,u)
    const radius=p.r+.037+.001
    if(theta>=Math.min(a,b)&&theta<=Math.max(a,b))return Math.hypot(u,v)>half+radius
    function free(angle){
      const C=Math.cos(angle),S=Math.sin(angle)
      const t=Math.max(0,Math.min(half,u*C+v*S))
      return Math.hypot(u-t*C,v-t*S)>radius
    }
    return free(a)&&free(b)
  }
  function move(l){
    Object.assign(l.row,pose(l.sign,l.opening))
    const [x,,z]=l.row,angle=-l.sign*l.opening*Math.PI/2
    if(l.group){l.group.position.set(x,0,z);l.group.rotation.y=angle}
    if(l.hit){
      const [u,v]=world(x,z)
      Object.assign(l.hit,{x:u+offset.x,z:v+offset.z,c:Math.cos(yaw+angle),s:Math.sin(yaw+angle)})
    }
  }
  function reviewObstacles(){
    return obstacles.map(row=>{
      const l=leaves.find(l=>l.row===row)
      return l?.group&&l.hit?pose(l.sign,l.opening<0?-1:1):row
    })
  }
  const inside=(x,z)=>Math.abs(x)<=W&&z<=0&&z>=-D
  const porch=(x,z)=>z>=0&&z<=end&&Math.abs(x)<=(z<=landing?terrace:wide)
  const hard=(X,Z)=>{const p=local(X,Z);return inside(...p)||porch(...p)}
  function stair(z){return floor-(floor-base)*Math.min(steps,Math.max(0,Math.ceil((z-landing)*steps/(toe-landing))))/steps}
  function height(x,z){
    if(z<=toe)return stair(z)
    const u=Math.min(7.999999,Math.max(0,(x+wide)*2)),i=Math.floor(u),f=u-i
    const v=Math.min(7.999999,(z-toe)*8/(end-toe)),j=Math.floor(v),t=v-j
    const [p,q]=[grid[j],grid[j+1]]
    return f<t?p[i]*(1-t)+q[i]*(t-f)+q[i+1]*f:p[i]*(1-f)+p[i+1]*(f-t)+q[i+1]*t
  }
  function blockedAt(px,pz){
    const [x,z]=local(px,pz)
    if(Math.abs(x)>44||Math.abs(z)>44)return false
    for(const l of leaves)if(distance(l,x,z,l.opening)===0)return true
    // Map rectangles enclose rotated leaves. Only fixed rows can use
    // that axis-aligned approximation for point occupancy.
    for(let i=0;i<obstacles.length-leaves.length;i++){
      const [u,,v,w,,d]=obstacles[i]
      if(Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)return true
    }
    if(inside(x,z))return false
    if(outside.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
    if(Math.abs(Math.abs(x)-2.7)<.23&&Math.abs(z-2.64)<.23)return true
    if(Math.abs(Math.abs(x)-1.88)<.06&&z>=landing&&z<=toe)return true
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[p,q]=ring[j]
      if((b>pz)!==(q>pz)&&px<a+(p-a)*(pz-b)/(q-b))hit=!hit
    }
    return hit&&!porch(x,z)
  }
  return {id,name,door,entryId:door.id,approach:8.7,pitch:-.04,wall(){},hard,blockedAt,
    components:[{id:'porch-glass',lightSource:false,glass:true},...lights.map((position,n)=>({
      id:'pendant-'+n,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'G',color:'#ffe1b6',groupId:id,control:'always'}
    }))],
    splitContact(i){return i===edge},
    tickEntry(){
      const now=performance.now(),dt=Math.min(.12,(now-last)/1000)
      last=now
      if(!offset||!G.player?.pos)return
      const p=body(),near=p&&Math.abs(p.x)<2.5&&Math.abs(p.z)<4
      for(const l of leaves){
        let goal=near?(l.opening<0?-1:1):0
        if(goal===l.opening)continue
        if(p&&!clear(l,p,goal)){
          // From a closed pose only, allow a clear porch-side swing if
          // another approach would put this leaf into the occupied sector.
          if(l.opening!==0||!clear(l,p,-1))continue
          goal=-1
        }
        const step=dt*(near?3.5:1.3)
        l.opening+=Math.max(-step,Math.min(step,goal-l.opening))
        move(l)
      }
    },
    walkAt(px,pz){
      if(!grid)return
      const [x,z]=local(px,pz)
      if(inside(x,z))return floor
      if(porch(x,z))return height(x,z)
    },
    mapAt(px,pz,y){
      if(!grid)return
      const [x,z]=local(px,pz),feet=y+ground(X,Z)-floor
      if(!inside(x,z)||feet<-.45||feet>H)return
      return {id:'G',name,plans,room:room.name,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground;offset=k.offset
      const sample=(x,z)=>ground(...world(x,z))
      const grades=z=>Array.from({length:9},(_,i)=>sample(i*.5-wide,z))
      base=Math.max(...grades(toe))+.085
      floor=Math.max(base+1.12,...[0,landing].flatMap(z=>grades(z).map(y=>y+.22)))
      steps=Math.max(7,Math.ceil((floor-base)/.16-1e-6))
      grid=Array.from({length:9},(_,j)=>grades(toe+(end-toe)*j/8).map(h=>j===0?base:h+(j===8?.055:.085)))
      b.doors.push({...door,y:floor})
      function vertex(i,j){
        const [x,z]=world(i*.5-wide,toe+(end-toe)*j/8)
        return [x,grid[j][i],z]
      }
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        const a=vertex(i,j),b=vertex(i+1,j),p=vertex(i+1,j+1),q=vertex(i,j+1)
        k.tri(a,q,p,tile);k.tri(a,p,b,tile)
      }
      if(!k.store)return
      function hit(x,z,w,d,lo,hi,kind='wall',more={}){
        const [u,v]=world(x,z),y=floor+offset.y
        return k.store.add(k.solid(offset.x+u,offset.z+v,w/2,d/2,yaw,y+lo,y+hi,kind,more))
      }
      hit(0,-D/2,2*W,D,-.24,0,'roof')
      hit(0,-D/2,2*W,D,H,H+.18,'roof')
      for(const [x,,z,w,h,d] of blocks)hit(x,z,w,d,0,h)
      const cap=Math.max(H,b.eave-floor)
      hit(0,0,half*2,.18,2.5,cap)
      for(const a of pair){
        hit(a*(half+.12),0,.24,.19,-Infinity,cap,'smooth',{noGrip:true})
        const start=half+.24
        hit(a*(start+len/2)/2,0,len/2-start,.18,-Infinity,cap)
        hit(a*2.7,2.64,.46,.46,0,.62)
        hit(a*2.7,2.64,.23,.23,.62,3.1)
      }
      const person=body()
      for(const l of leaves){
        // Before attaching this new contact retain any safe previous pose.
        // Choose a different stationary pose only for an occupied mount.
        if(person){
          const safe=t=>distance(l,person.x,person.z,t)+1e-7>=person.r
          if(!safe(l.opening))l.opening=[1,0,-1].find(safe)??l.opening
        }
        l.hit=hit(l.sign*half,0,half,.074,0,2.5,'smooth',{noGrip:true,sweepRadius:1.3})
        move(l)
      }
      hit(0,landing/2,2*terrace,landing,-Infinity,0,'roof')
      hit(0,1.55,2*terrace+.28,3.1,3.1,3.36,'roof',{crossbar:true})
      for(const p of outside)hit(p.x,p.z,p.w,p.d,p.lo,p.h,'wall',p.bar?{crossbar:true}:{})
      const run=(toe-landing)/steps
      for(let i=0;i<steps;i++){
        const z=landing+(i+.5)*run,y=stair(z)-floor
        hit(0,z,4,run,-Infinity,y,'roof')
        for(const side of pair){
          hit(side*1.88,z,.052,.052,y,y+.9)
          hit(side*1.88,z,.084,run,y+.88,y+.94,'wall',{crossbar:true})
        }
      }
      hit(0,(end+toe)/2,4,end-toe,-Infinity,Math.max(...grid.flat())-floor,'roof',{
        sampleTop:(x,z)=>offset.y+height(...local(x-offset.x,z-offset.z))})
    },
    drawElevation(b,{i,T,parent,box,top}){
      // The two station-facing returns are the nearest wing in the
      // arrival cone. Preserve district wall contacts and the private wing.
      if(approachEdges.has(i)){
        const [a,d]=ring[i],[u,v]=ring[(i+1)%ring.length]
        const span=Math.hypot(u-a,v-d),angle=Math.atan2(d-v,u-a)
        const n=Math.max(2,Math.round(span/3.1)),pitch=span/n
        const y=floor??b.base+1.2
        const sheet=new T.MeshStandardMaterial({color:0x9eb3b0,roughness:.22,transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide})
        sheet.forceSinglePass=true
        const pane=new T.PlaneGeometry(pitch-.52,2.12)
        pane.addEventListener('dispose',()=>sheet.dispose())
        function strip(t,h,w,height,depth,col){
          box(a+(u-a)*t/span,y+h,d+(v-d)*t/span,w,height,depth,angle,col)
        }
        strip(span/2,-.7,span,3,.2,sage)
        strip(span/2,(top-y+2.92)/2,span,top-y-2.92,.2,sage)
        strip(span/2,top-y-.18,span,.28,.42,cream)
        for(let j=0;j<n;j++){
          const t=(j+.5)*pitch
          for(const sign of pair)strip(t+sign*(pitch/2-.13),1.86,.26,2.12,.2,cream)
          strip(t,1.86,.065,2.12,.16,cream)
          strip(t,2.36,pitch-.52,.062,.16,cream)
          strip(t,.75,pitch-.34,.1,.32,cream)
          const glass=new T.Mesh(pane,sheet)
          glass.position.set(a+(u-a)*t/span,y+1.86,d+(v-d)*t/span)
          glass.rotation.y=angle;parent.add(glass)
        }
        return true
      }
      if(i!==edge)return false
      const y=floor??b.base+1.2
      function draw(x,h,z,w,t,d,col){
        const [u,v]=world(x,z)
        box(u,y+h,v,w,t,d,yaw,col)
      }
      draw(0,-1,0,len,2,.18,red)
      draw(0,(top-y+3.1)/2,0,len,top-y-3.1,.18,cream)
      draw(0,-.12,-D/2,2*W,.24,D,'#9e7755')
      draw(0,H+.09,-D/2,2*W,.18,D,cream)
      draw(0,-1,landing/2,2*terrace,2,landing,red)
      for(const p of pieces)draw(...p)
      if(grid){
        bindVisitSlab(ground,parent,[X,Z,c,s],[[-W,W,0,D],[-terrace,terrace,-landing,0]])
        const run=(toe-landing)/steps
        for(let j=0;j<steps;j++){
          const z=landing+(j+.5)*run,h=stair(z)-floor
          draw(0,h-.6,z,4,1.2,run,j%2?tile:red)
          draw(0,h-.045,z+run/2,.01+4,.03,.025,cream)
          for(const side of pair){
            draw(side*1.88,h+.45,z,.052,.9,.052,iron)
            draw(side*1.88,h+.91,z,.084,.06,run,iron)
          }
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z);root.rotation.y=yaw;parent.add(root)
      const canvas=document.createElement('canvas')
      canvas.width=768;canvas.height=96
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=oak;ctx.fillRect(0,0,768,96)
      ctx.fillStyle=cream;ctx.font='bold 67px serif';ctx.textAlign='center'
      ctx.fillText('MACARTHUR PARK',384,71)
      const tex=new T.CanvasTexture(canvas)
      tex.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(3.68,.46),new T.MeshLambertMaterial({map:tex}))
      sign.position.set(0,2.8,.105);root.add(sign)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-D/2,w:2*W,t:D,bottom:-.24,top:H+.18},
        {x:0,z:1.55,w:2*terrace,t:3.1,bottom:-.2,top:3.36}])
      const pane=new T.PlaneGeometry(),unit=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xa9c7c4,transparent:true,opacity:.21,roughness:.18,side:T.DoubleSide,depthWrite:false})
      glass.forceSinglePass=true
      const timber=new T.MeshLambertMaterial({color:oak})
      function panel(group,x,h,w,t,clear=false){
        const m=new T.Mesh(clear?pane:unit,clear?glass:timber)
        m.position.set(x,h,0);m.scale.set(w,t,.074);group.add(m)
      }
      for(const p of panes)panel(root,...p,true)
      for(const l of leaves){
        const g=l.group=new T.Group()
        root.add(g)
        panel(g,0,.18,half,.36)
        panel(g,0,2.43,half,.14)
        for(const side of pair)panel(g,side*(half-.09)/2,1.36,.09,2)
        panel(g,0,1.36,half-.18,2,true)
        panel(g,0,1.08,half-.18,.065)
        move(l)
      }
      for(const [x,h,z] of lights){
        const lamp=new T.PointLight(0xffe1b6,z>0?9:17,z>0?6:9,2)
        lamp.position.set(x,h,z);root.add(lamp)
      }
      const origin=offset
      if(origin)for(const [x,z,side] of chairs){
        const [a,d]=world(x,z)
        const state={get inside(){
          const p=G.player?.pos
          if(!p)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          const reach=side*(x-u),feet=p.y-origin.y-y
          if(!porch(u,v)||Math.abs(v-z)>.31)return false
          if(G.player.seat?.bench)return Math.abs(reach)<.23&&feet>=-.16&&feet<=.64
          const r=G.player.shape?.r??.4
          return Math.abs(feet)<.16&&reach>=.30+r&&reach<=1.36-r
        }}
        addBench(parent,new T.Matrix4().makeRotationY(yaw-side*Math.PI/2)
          .scale(new T.Vector3(.62/2.78,.48/.52,1)).setPosition(a,y,d),origin,state)
      }
      if(origin)for(const [x,z] of seats){
        const [a,d]=world(x,z)
        const state={get inside(){
          const p=G.player?.pos
          if(!p)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          const along=Math.abs(u-x),ahead=v-z,feet=p.y-origin.y-y
          if(!inside(u,v)||along>1.14)return false
          // A seated remount is on the cushion, not in the standing aisle.
          if(G.player.seat?.bench)return Math.abs(ahead)<.25&&feet>=-.16&&feet<=.64
          const r=G.player.shape?.r??.4
          return Math.abs(feet)<=.16&&ahead>=.31+r-.001&&ahead<=1.29-r+.001&&Math.hypot(along,ahead)<1.86
        }}
        addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(2.28/2.78,.48/.52,1))
          .setPosition(a,y,d),origin,state)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const l of leaves)if(l.group?.parent===root)l.group=null
        glass.dispose();timber.dispose();tex.dispose();sign.material.dispose()
      })
      return true
    }}
}
