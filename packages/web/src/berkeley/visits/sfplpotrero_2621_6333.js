// map-ref: sfplpotrero-20th
// Potrero Branch Library, 1616 20th St. Partial public reconstruction 2026-12-28.
// SFPL, completed 6 March 2010: two public storeys, central atrium and skylight.
// https://sfpl.org/locations/potrero/potrero-library-history
// SF Public Works Architecture Portfolio 2025 p51, 6410 sf, facade and lobby.
// https://sfpublicworks.org/sites/default/files/architecture/Portfolio_2025_Leadership%20Update%202.pdf#page=51
// https://sfpublicworks.org/project/potrero-branch-library (gallery 1,4,7,8)
// https://sfpublicworks.org/sites/default/files/2025-02/potrero-branch-library_5121404196_o.jpg
// https://sfpublicworks.org/sites/default/files/2025-02/potrero-branch-library---interior-view_5120801461_o.jpg
// https://sfpublicworks.org/sites/default/files/2025-02/potrero-branch-library---interior-view_5121404416_o.jpg
// https://sfpublicworks.org/sites/default/files/2025-02/potrero-branch-library--interior-view_5121404026_o.jpg
// Registration: OpenFreeMap 20261220_080001_pt 14/2621/6333, 4 corners,
// POI at (+.43,+4.44), street path (+24.98,+11.05) to (-37.34,+14.83).
// 10 m render height retained. No entrance node or independent Overture
// height established. No dimensioned floor sheet found. Both plans estimated.
// F1 right recess, checkout left, stair right, children at rear window.
// F2 looking back at entry from stair head: stacks in front, workstations
// along west guard, study tables by north view. Opening offset, hinge travel,
// floor separation, tread count, lighting and furnishings are photo fits.
// No west secondary route, program room, WC, elevator, staff or basement
// destinations claimed. Roof stays intact, no simulated skylight opening.
// Telcocci's here and past here over the stair is left for original art.
// Surface review (section, metres relative to door): F1 0, F2 +4.25,
// slab .25, lower returns stop +4.00. Landing +2.125 after 12 rises,
// final tread butts F2 at -13.50. Head and foot guards leave the run
// open, lowest transverse member over foot +4.25. Upper walls meet
// +8.42 ceiling, wood strips end +8.37. Sill has no overlay. Verify
// grazing seams, streamed grade, inter-group contacts and return in QA.
// Positive local z faces 20th. Start (0,2.84), sill (0,0), turn (0,-3.8),
// Derived geographic route, reverse to exit. Live terrain walk pending.
// 37.760011009,-122.397609090   37.760036468,-122.397611167
// 37.760070533,-122.397613947   37.760071661,-122.397591836
// 37.760168478,-122.397599737   37.760165036,-122.397667205
// 37.760199998,-122.397670058
// stair (1.95,-3.8) to (1.95,-14.6), west (-4,-14.6), north (-4,-18.5).
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench,benchPrompt} from '../../worlds/earth/benches.js'
import {roomContains} from '../../maps/submaps/access.js'

const id='sfplpotrero',name='Potrero Branch Library'
const ink='#383937',white='#eeeae0',oak='#d6aa77',blue='#497580',teal='#80bdb1'
const thickness=.25,up=4.25,soffit=up-thickness,ceiling=8.42,head=-13.5,toe=-5.2,ax=1.95,half=1.1,west=-1.55,east=ax+half
const L=-11,R=3.25,N=-20.35,porch=1.15,path=2.84
const rect=(a,b,p,q)=>[[a,p],[b,p],[b,q],[a,q]]
const source='https://sfpublicworks.org/project/potrero-branch-library'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [cx,cz]=frame.position(37.7601232,-122.3976619)
  const marks=[[-8.07,-10.19],[7.04,-11.14],[7.98,10.58],[-6.65,11.52]]
  const found=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==4||b.rim.length!==1||Math.hypot(b.x-cx,b.z-cz)>3)continue
    const first=r.findIndex(([x,z])=>Math.hypot(x-cx+8.07,z-cz+10.19)<.8)
    if(first<0)continue
    const idx=n=>(first+n)%4
    if(marks.every(([x,z],n)=>Math.hypot(r[idx(n)][0]-cx-x,r[idx(n)][1]-cz-z)<.8))
      found.push({b,r,idx})
  }
  if(found.length!==1)return
  const {b,r,idx}=found[0]
  if(b.detailTier===1||b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered)return
  const [a,d]=r[idx(2)],[u,v]=r[idx(3)],len=Math.hypot(a-u,d-v)
  const c=(a-u)/len,s=(v-d)/len,angle=Math.atan2(s,c)
  const ox=a-3.45*c-porch*s,oz=d+3.45*s-porch*c
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const edge=idx(2),streetEdges=new Set([0,1,2,3])
  const door={x:ox,z:oz,normal:angle,length:2.2,thresholdDepth:porch,primary:true,side:'20th Street'}
  const levels=[0,up],plans=levels.map((y,k)=>{
    const room={id:k?'study':'library',name:k?'Reading room':'Main library',kind:'room',
      x:L,z:N,w:R-L,d:(k?porch:0)-N,labelAt:k?[-5,-15]:[-5,-12],
      visitRings:k?[rect(L,R,N,porch),rect(west,ax-half,head,toe)]:
        [[[L,N],[R,N],[R,0],[-3.4,0],[-3.4,-10],[L,-10]]]}
    const features=[{id:'atrium-stair',kind:'stairs',name:k?'Main library':'Reading room',
      x:ax,z:k?head-.72:toe+.72,to:[k?'F1':'F2'],connectionId:'atrium-stair'}]
    if(k)features.push({id:'view',kind:'activity',name:'Window study tables',x:-4,z:-18.5,to:[]})
    if(!k)features.push({id:'checkout',kind:'activity',name:'Checkout',x:-1.25,z:-4,to:[]},
      {id:'20th',kind:'exit',name:'20th Street',publicEntry:true,outdoors:true,x:0,z:0,to:[]},
      {id:'children',kind:'activity',name:'Children',x:-5,z:-17.9,to:[]})
    return {building:id,id:k?'F2':'F1',floorLabel:k?'F2':'F1',revision:2,estimated:true,partial:true,
      // The map's window strip assumes z=-1. No glazed wall lies there.
      source,y,rooms:[room],features,windows:[],doors:k?[]:[[0,0,2.2,0]],
      furniture:[],footprints:[]}
  })
  const shaft=(x,z)=>x>=ax-half&&x<=east&&z>=head&&z<=toe
  const recess=(x,z)=>z>=0&&z<=porch&&x>=-3.4&&x<=R
  const well=(x,z)=>x>west&&x<east&&z>head&&z<toe
  const roomAt=(k,x,z)=>roomContains(plans[k].rooms[0],x,z)
  const prior=data.mask.paving
  data.mask.paving=(X,Z)=>{
    const [x,z]=local(X,Z)
    return x>=L&&x<=R&&z>=N&&z<=porch||Math.abs(x)<=1.1&&z>=0&&z<=path||!!prior?.(X,Z)
  }
  const pieces=[],panes=[],seats=[],lights=[],blocks=[],obstacles=[],books=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,y,h,kind='furniture'){
    blocks.push({x,z,w,t,y,h})
    obstacles.push([x,y,z,w,h,t])
    for(const p of plans)if(y+h>p.y+.13&&y<p.y+1.85)
      p.footprints.push({kind,points:rect(x-w/2,x+w/2,z-t/2,z+t/2)})
  }
  function fixed(x,z,w,t,y,h,color){
    box(x,y+h/2,z,w,h,t,color)
    contact(x,z,w,t,y,h,h>2?'partition':'furniture')
  }
  // Single slab boundary around the open stair, adjacent rectangles only.
  const slabs=[[L,R,N,0,0],[L,-1.1,0,porch,0],[1.1,R,0,porch,0],[L,R,N,head,up],[L,R,toe,porch,up],
    [L,west,head,toe,up],[east,R,head,toe,up]]
  const pane=(x,y,z,w,h,t=.024,frost=false)=>panes.push({x,y,z,w,h,t,frost})
  function windows(lo,hi,z,bottom,top,count,frost=false){
    const w=(hi-lo)/count
    for(let j=0;j<count;j++){
      const x=lo+j*w
      const a=x+(j ? .031 : .062),b=x+w-(j===count-1 ? .062 : .031)
      pane((a+b)/2,(bottom+top)/2,z,b-a,top-bottom,.024,frost)
      if(j)box(x,(bottom+top)/2,z,.062,top-bottom,.11,ink)
    }
    for(const x of [lo+.031,hi-.031])box(x,(bottom+top)/2,z,.062,top-bottom,.14,ink)
  }
  // North view: rear sill, transparent opening and upper transom.
  for(const y of levels){
    const w=y?7:9
    for(const [l,h] of [[L,-4-w/2],[-4+w/2,R]])
      box((l+h)/2,y+(y?ceiling-up:soffit)/2,N,h-l,y?ceiling-up:soffit,.18,!y?'#dd6329':white)
    box(-4,y+.28,N,w,.56,.18,white)
    windows(-4-w/2,-4+w/2,N,y+.56,y+3.8,4)
    box(-4,y+3.1,N,w,.07,.13,ink)
    const cap=(y?ceiling:soffit)-(y+3.8)
    box(-4,y+3.8+cap/2,N,w,cap,.18,white)
    contact((L+R)/2,N,R-L,.18,y,y?ceiling-up:soffit,'partition')
  }
  box((L+R)/2,up-thickness/2,N-.045,R-L,thickness,.09,ink)
  // Side linings just inside the surveyed party walls.
  for(const x of [L,R]){
    const mid=(porch+N)/2,color=x===R?teal:white
    fixed(x,mid,.16,porch-N,0,soffit,color)
    fixed(x,mid,.16,porch-N,up,ceiling-up,color)
    box(x+(x===R?.04:-.04),soffit+thickness/2,mid,.08,thickness,porch-N,ink)
  }
  fixed(-3.48,-4.92,.16,9.84,0,soffit,white)
  fixed((L-3.4)/2,-9.92,-3.4-L,.16,0,soffit,white)
  // The west auxiliary leaf remains closed and has no public map connector.
  windows(L+.16,L+1.52,porch,.12,2.75,1,true)
  box(L+.84,.06,porch,1.36,.12,.16,ink)
  box(L+1.64,1.375,porch,.24,2.75,.19,white)
  windows(L+1.76,-3.55,porch,1.08,2.75,4,true)
  box((L+1.76-3.55)/2,.54,porch,-3.55-L-1.76,1.08,.18,white)
  windows(L+.16,-3.55,porch,2.81,3.94,5,true)
  box((L+.16-3.55)/2,2.78,porch,-3.55-L-.16,.06,.14,ink)
  contact((L-3.4)/2,porch,-3.4-L,.18,0,soffit,'partition')
  fixed(-3.475,porch/2,.15,porch,0,soffit,white)
  box((L+.16-3.55)/2,3.97,porch,-3.55-L-.16,.06,.13,ink)
  box(L+.08,2,porch,.16,4,.14,white)
  box((L+R)/2,up-thickness/2,porch+.045,R-L,thickness,.09,ink)
  // Recess the inside stop behind each pivot. A 64 mm leaf sweeps
  // 32 mm beyond its axis at 90 degrees, clear of the fixed mullion.
  for(const k of [-1,1])fixed(k*1.117,-.055,.034,.04,0,2.55,ink)
  for(const [l,h] of [[-3.4,-1.134],[1.134,R]]){
    windows(l,h,0,.1,2.55,1)
    box((h+l)/2,.05,0,h-l,.1,.14,ink)
    contact((h+l)/2,0,h-l,.15,0,soffit,'partition')
  }
  box(-.075,2.605,0,R+3.4,.11,.16,ink)
  windows(-3.4,R,0,2.66,3.9,3)
  box(-.075,3.95,0,R+3.4,.10,.15,ink)
  windows(L,R,porch,up,8.28,10)
  box((L+R)/2,7.7,porch,R-L,.09,.13,ink)
  contact((L+R)/2,porch,R-L,.13,up,ceiling-up,'partition')
  box((L+R)/2,8.35,porch,R-L,.14,.13,ink)
  // Canopy and roof soffits. Keep the entrance at the back of the recess.
  for(const [l,h,y,z] of [[-3.4,R,3.96,0],[L,R,8.42,porch]]){
    const depth=z?1.3:1.82
    box((l+h)/2,y-.02,z+depth/2,h-l,.08,depth,ink)
    for(let j=0;j<12;j++)box((l+h)/2,y-.077,z+(j+.5)*depth/12,h-l,.034,depth/12-.005,j%3?oak:'#c18e61')
  }
  box((L+R)/2,ceiling+.08,(porch+N)/2,R-L,.16,porch-N,white)
  for(let j=0;j<32;j++){
    const w=(R-west)/32
    box(west+(j+.5)*w,ceiling-.025,(head+toe)/2,w-.008,.05,toe-head,j%4?oak:'#ba905c')
  }
  for(const x of [-2.45,-.8,.8,2.45])for(const z of [.45,1.38])lights.push([x,3.85,z,'down'])
  // Stair occupies the east side of the opening. Two equal flights and
  // one level landing. No tread cap across either approach.
  const steps=[]
  for(let j=0;j<25;j++){
    const landing=j===12,t=landing?1.1:.3
    const start=j<=12?toe-.3*j:toe-4.7-.3*(j-13)
    const y=up*(j<12?j+1:j===12?12:j)/24,z=start-t/2
    steps.push({z,t,y})
    box(ax,y-.027,z,2*half,.054,t,'#825035')
    const body=Math.min(.182,y-.054)
    box(ax,y-.054-body/2,z,2*half,body,t,white)
    for(const x of [ax-half+.038,east-.038]){
      pane(x,y+.49,z,.036,.98,t)
      box(x,y+1,z,.068,.04,t,ink)
      contact(x,z,.072,t,y,1.02,'partition')
    }
  }
  // Only the high end provides standing clearance underneath the run.
  for(const t of steps)if(t.y-.236<1.9)obstacles.push([ax,0,t.z,half*2,t.y,t.t])
  const stepY=z=>steps.find(q=>z>=q.z-q.t/2-1e-6)?.y??up
  function rail(x,z,w,t){
    pane(x,up+.51,z,w,1.02,t,true)
    box(x,up+1.044,z,w,.048,t,ink)
    contact(x,z,w,t,up,1.068,'partition')
  }
  rail(west,(head+toe)/2,.07,toe-head)
  rail((east+west)/2,toe,east-west,.07)
  rail((west+ax-half)/2,head,ax-half-west,.07)
  // Low collection cases and study furniture. Floor contacts and map ink
  // share their measured-in-scene extents. Spines are one instanced batch.
  const colors=['#a54d38','#347079','#c9984e','#505b79','#f5edd2','#537e67','#693851']
  function shelf(x,z,w,y,rows){
    const h=.12+rows*.34
    contact(x,z,w,.5,y,h)
    box(x,y+h/2,z-.225,w,h,.05,oak)
    for(const k of [-1,1])box(x+k*(w/2-.025),y+h/2,z,.05,h,.5,oak)
    for(let j=0;j<=rows;j++){
      const a=y+.09+j*.34
      box(x,a,z+.025,w-.1,.04,.45,oak)
      if(j===rows)break
      let p=-w/2+.065
      while(p<w/2-.14){
        const n=books.length,b=.04+.035*Math.sin(n*13.4)**2,H=.18+.109*Math.cos(n*7)**2
        books.push([x+p+b/2,a+.02+H/2,z+.06+.015*Math.cos(n),b-.003,H,.28,colors[(n+j*3)%7]])
        p+=b
      }
    }
  }
  for(const x of [-8,-3])shelf(x,-11.05,3,0,4)
  shelf(1.45,-16.5,2.6,0,4)
  shelf(-9.5,-16,2.25,0,4)
  shelf(-7,-7,4.6,up,5)
  shelf(-7,-10.8,4.6,up,4)
  shelf(1.35,-16.6,3,up,5)
  shelf(1.35,-19.91,3,up,6)
  shelf(.55,-2.45,3.5,up,5)
  fixed(-2.59,-4.78,1.28,4.05,0,.98,oak)
  fixed(-1.24,-6.45,1.42,.71,0,.98,oak)
  fixed(2.99,-2,.48,2.4,0,.98,oak)
  fixed(-2.1,-9.3,.91,7,up,.77,oak)
  for(const [x,z,y] of [[-2.45,-4,.98],[2.9,-2,.98],
    ...[-6.6,-8,-9.4,-10.8,-12.2].map(z=>[-2,z,up+.77])]){
    box(x,y+.16,z,.065,.32,.075,ink)
    box(x,y+.39,z,.09,.37,.55,ink)
    box(x-.046,y+.39,z,.01,.315,.48,blue)
  }
  for(const [x,z,y] of [[-5.9,-15.4,0],[-6.1,-17.7,up]]){
    contact(x,z,2.42,1.04,y,.76)
    box(x,y+.72,z,2.42,.08,1.04,y?oak:'#84a993')
    for(const side of [-1,1])for(const k of [-1,1]){
      box(x+1.08*k,y+.34,z+side*.41,.068,.68,.068,oak)
      const X=x+k*.66,Z=z+side*1.05
      contact(X,Z,.51,.48,y,.88)
      seats.push([X,Z,side>0?Math.PI:0,y])
      box(X,y+.42,Z,.51,.08,.48,side>0?blue:'#769f78')
      box(X,y+.67,Z+side*.215,.5,.42,.05,oak)
      for(const m of [-1,1])for(const n of [-1,1])box(X+m*.2,y+.19,Z+n*.18,.04,.38,.04,oak)
    }
  }
  box(-4,.185,N+.43,7.4,.37,.67,oak)
  contact(-4,N+.43,7.4,.67,0,.458)
  box(-4,.414,N+.43,7.4,.088,.67,blue)
  for(const x of [-6.55,-5.7,-4.85])for(const z of [-14.9,-15.85])lights.push([x,3.03,z,'drum'])
  for(const [x,z] of [[0,-2.8],[-8.1,-13],[-3.3,-18.3]])lights.push([x,3.93,z,'line'])
  for(const x of [-7,-3.4,1.3])for(const z of [-3,-9,-17.5])lights.push([x,7.96,z,'line'])

  function pose(leaf,t){
    leaf.turn=leaf.k*t
    leaf.x=leaf.k*(1.1-.55*Math.cos(t))
    leaf.z=.55*Math.sin(t)
    return leaf
  }
  const leaves=[-1,1].map(k=>pose({k},0))
  // Dev reviews the fully opened threshold, even from the reading room.
  // Never move a mounted leaf or substitute this pose for live travel.
  const opened=leaves.map(({k})=>pose({k},Math.PI/2))
  let floor,ground,origin,last=0,swing=0,liveEvidence,openEvidence
  function update(){
    const p=G.player?.pos
    if(!p||!origin||floor==null)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const a=p.x-origin.x-ox,b=p.z-origin.z-oz
    const x=a*c-b*s,z=a*s+b*c
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(p.y-origin.y-floor)<2
    const next=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    if(next===swing)return
    // The pair swings toward the sidewalk. Pause before meeting a
    // stationary visitor, including a spawn within the swept quarter.
    if(Math.abs(p.y-origin.y-floor)<2&&Math.abs(x)<1.6&&z>-.52&&z<1.65){
      const count=Math.ceil(Math.abs(next-swing)*120)
      for(let i=1;i<=count;i++){
        const a=swing+(next-swing)*i/count,C=Math.cos(a),S=Math.sin(a)
        const dx=1.1-Math.abs(x),along=dx*C+z*S,across=z*C-dx*S
        const gap=Math.hypot(Math.max(0,-along,along-1.1),Math.max(0,Math.abs(across)-.032))
        if(gap<.415||Math.hypot(Math.max(0,Math.abs(along-.95)-.0175),Math.max(0,Math.abs(across)-.0765))<.415)return
      }
    }
    swing=next
    liveEvidence=null
    for(const leaf of leaves){
      const {group,hit}=pose(leaf,swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        hit.x=origin.x+ox+c*leaf.x+s*leaf.z
        hit.z=origin.z+oz-s*leaf.x+c*leaf.z
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
          positionPulls(leaf)
      }
    }
  }

  function positionPulls(q){
    const {hit,k}=q
    for(const [sign,pull] of q.pulls){
      pull.c=hit.c;pull.s=hit.s
      pull.x=hit.x-k*.4*hit.c+sign*.05425*hit.s
      pull.z=hit.z+k*.4*hit.s+sign*.05425*hit.c
    }
  }
  function clearance(pair){
    // Access raster accepts only axial boxes. Trace each leaf in short
    // slices instead of filling the entire swept quadrant.
    const moving=[]
    for(const q of pair){
      const C=Math.cos(q.turn),S=Math.sin(q.turn)
      for(const sign of [-1,1])moving.push([
        q.x-q.k*.4*C+sign*.05425*S,.875,q.z+q.k*.4*S+sign*.05425*C,
        .035*C+.0445*Math.abs(S),.65,.035*Math.abs(S)+.0445*C])
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.11
        moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
      }
    }
    return obstacles.concat(moving)
  }
  const currentEvidence=()=>(liveEvidence??=clearance(leaves))
  function reviewObstacles(){
    if(!leaves.every(q=>q.group?.parent&&q.hit))return currentEvidence()
    return (openEvidence??=clearance(opened))
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const landing=[0,0,0]
  function grade(x,z){
    const t=Math.max(0,Math.min(1,(z-porch)/(path-porch)))
    if(!t)return floor
    const edge=landing[x<0?0:2],u=Math.min(1,Math.abs(x)/1.1)
    return floor+(landing[1]-floor)*t+(edge-landing[1])*u*t
  }
  const art={id,entryId:id+'-20th',door,approach:path,streetEdges,pitch:-.08,
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,y,z],n)=>({
      id:id+'-fixture-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,y,z],floorId:y>up?'F2':'F1',color:'#fff0da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x<L-.2||x>R+.2||z<N-.2||z>3)return false
      update()
      const y=feet()
      if(blocks.some(p=>y<p.y+p.h-.08&&y+1.72>p.y&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2))return true
      if(y<2.54)for(const q of leaves){
        const dx=x-q.x,dz=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        const along=dx*C-dz*S,across=Math.abs(dx*S+dz*C)
        if(Math.abs(along)<.55&&across<.032)return true
        if(y<1.525&&Math.abs(along+q.k*.4)<.0175&&across<.0765)return true
      }
      if(z>=0||z<N||x<L||x>R)return false
      if(shaft(x,z))return y>stepY(z)-2.136&&Math.abs(y-stepY(z))>.66
      if(y>up-.75)return well(x,z)
      return !roomAt(0,x,z)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(x<L||x>R||z<N||z>path)return
      update()
      const y=feet()
      if(shaft(x,z)&&Math.abs(y-stepY(z))<.72)return floor+stepY(z)
      if(y>up-.85&&roomAt(1,x,z))return floor+up
      if(recess(x,z))return floor
      if(z>porch&&z<=path&&Math.abs(x)<=1.1)return grade(x,z)
      if(roomAt(0,x,z))return floor
    },
    mapAt(X,Z,y){
      if(floor==null)return
      const [x,z]=local(X,Z),h=y+ground(ox,oz)-floor,k=h>=up/2?1:0
      const onStair=shaft(x,z)&&Math.abs(h-stepY(z))<.72
      if(h<-.45||h>up+3.72||!roomAt(k,x,z)&&!onStair)return
      update()
      return {name,building:id,plans,id:plans[k].id,room:onStair?'Atrium stairs':plans[k].rooms[0].name,
        x,z,planAngle:-angle,outline:true,obstacles:currentEvidence(),reviewObstacles}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset
      // Fit to the street landing, not a high sample under the rear stacks.
      // Keep the sheltered porch flush with the hinge and the apron short.
      const approach=ground(...world(0,path))
      floor=Number.isFinite(approach)?approach+.045:host.base+.09
      for(let n=0;n<3;n++){
        const h=n===1?approach:ground(...world((n-1)*1.1,path))
        landing[n]=Number.isFinite(h)?h+.012:floor
      }
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,{noGrip:true,...more}))
      }
      for(const [l,h,p,q,Y] of slabs)add((l+h)/2,(p+q)/2,h-l,q-p,Y-.25,Y,'floor')
      for(const t of steps)add(ax,t.z,half*2,t.t,Math.max(0,t.y-.236),t.y,'floor',{stair:true})
      const limits=[-1.1,0,1.1].map(x=>grade(x,path)-floor)
      add(0,path/2,2.2,path,Math.min(0,...limits)-thickness,Math.max(0,...limits),'floor',{
        sampleTop:(X,Z)=>origin.y+grade(...local(X-origin.x,Z-origin.z))
      })
      // Only the transom bridges the threshold. The two side slabs
      // share their inner edges with the graded strip, never its area.
      add(0,0,2.2,.16,2.55,soffit,'smooth')
      add((L+R)/2,(N+porch)/2,R-L,porch-N,ceiling,ceiling+.16,'smooth')
      add((west+R)/2,(head+toe)/2,R-west,toe-head,ceiling-.05,ceiling,'smooth')
      add(-.075,.95,R+3.4,1.74,3.866,soffit,'smooth')
      for(const q of blocks)add(q.x,q.z,q.w,q.t,q.y,q.y+q.h,'smooth')
      for(const q of leaves){
        q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{sweepRadius:2.4})
        q.hit.c=Math.cos(angle+q.turn);q.hit.s=Math.sin(angle+q.turn)
        q.pulls=[-1,1].map(sign=>[sign,add(q.x,q.z,.035,.0445,.875,1.525,'smooth',{sweepRadius:2.4})])
        positionPulls(q)
      }
    },
    roof(){return false},
    wall(){},
    drawElevation(host,kit){
      if(kit.i!==edge)return true
      const {parent,T,signs,quad}=kit,base=floor??host.base+.09
      host.doors.push({...door,y:base})
      signs.push({name,theme:{tint:ink},plate:true,eave:base+4.18,
        front:{nx:s,nz:c,a:ox+1.85*s,c:oz+1.85*c,l:5.7}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      for(let n=0;n<4;n++){
        const [X,Z]=r[n],[U,V]=r[(n+1)%4]
        const band=(lo,hi)=>quad([X,lo,Z],[X,hi,Z],[U,hi,V],[U,lo,V],white)
        if(kit.top>base+ceiling)band(base+ceiling,kit.top)
        band(Math.min(host.base-2,base-1),base-thickness)
      }
      // Narrow horizontal returns to the exact registered shell. The
      // lower return is below the slab, clear of the finished surface.
      const rim=rect(L,R,N,porch).map(([x,z])=>world(x,z))
      for(let n=0;n<4;n++){
        const p=r[idx(n)],q=r[idx(n+1)],f=rim[n],g=rim[(n+1)%4]
        for(const Y of [base-thickness,base+ceiling]){
          const at=([x,z])=>[x,Y,z]
          quad(at(p),at(f),at(g),at(q),white)
        }
      }
      const corner=(x,z)=>{
        const [X,Z]=world(x,z)
        return [X,ground?grade(x,z):base,Z]
      }
      for(let j=0;j<6;j++){
        const cut=n=>n<3?n*porch/2:porch+(n-2)*(path-porch)/4
        const z=cut(j),t=cut(j+1)
        for(const k of [-1,0]){
          const x=k*1.1
          quad(corner(x,z),corner(x,t),corner(x+1.1,t),corner(x+1.1,z),j%2?'#b9b4ad':'#c1bcb4')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      // Depth in the shader is -local Z. Only mask supported surfaces.
      const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,-porch,-N],[-1.1,1.1,-path,-porch]])
      parent.addEventListener('removed',function retireSlab(){
        parent.removeEventListener('removed',retireSlab)
        release?.()
        for(const q of leaves)if(q.group?.parent===root){
          q.group=null
        }
      })
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      const frost=glass.clone()
      frost.opacity=.72;frost.roughness=.89
      for(const q of panes){
        const m=mesh(root,q.frost?frost:glass,q.x,q.y,q.z,q.w,q.h,q.t)
        m.userData.glass=true
      }
      // One material per slab face. Grout belongs to the top texture.
      const pixels=new Uint8Array(128*128*4)
      for(let n=0;n<128*128;n++){
        const v=n%128===0||n<128?163:205+Math.round(Math.sin(n*34.85)*4)
        pixels.set([v,v-6,v-14,255],n*4)
      }
      const map=new T.DataTexture(pixels,128,128)
      map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
      map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
      const tile=new T.MeshLambertMaterial({map}),plaster=new T.MeshLambertMaterial({color:white})
      const covers=[]
      for(const [l,h,p,q,y] of slabs){
        const m=mesh(root,[plaster,plaster,tile,plaster,plaster,plaster],(l+h)/2,y-.125,(p+q)/2,h-l,.25,q-p)
        const geo=m.geometry=cube.clone(),uv=geo.attributes.uv,pos=geo.attributes.position
        for(let j=0;j<uv.count;j++)uv.setXY(j,(m.position.x+pos.getX(j)*(h-l))/.61,(m.position.z+pos.getZ(j)*(q-p))/.61)
        if(!y&&q===0)covers.push({x:m.position.x,z:m.position.z,w:h-l,t:q-p,bottom:-.25,top:8.42})
      }
      covers.push({x:(L+R)/2,z:porch/2,w:R-L,t:porch,bottom:-.25,top:ceiling},
        {x:-.075,z:(porch+1.82)/2,w:6.65,t:1.82-porch,bottom:-.3,top:4})
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,covers)
      const bindings=new T.MeshLambertMaterial()
      const stacks=new T.InstancedMesh(cube,bindings,books.length),M=new T.Matrix4(),color=new T.Color()
      books.forEach(([x,y,z,w,h,t,tint],n)=>{
        stacks.setMatrixAt(n,M.makeScale(w,h,t).setPosition(x,y,z))
        stacks.setColorAt(n,color.set(tint))
      })
      root.add(stacks)
      const drum=new T.CylinderGeometry(1,1,1,20)
      const red=new T.MeshLambertMaterial({color:0xa3372a})
      lights.forEach(([x,y,z,type],n)=>{
        let m
        if(type==='drum'){
          const shell=new T.Mesh(drum,red)
          shell.scale.set(.29,.32,.29);shell.position.set(x,y+.18,z);root.add(shell)
          m=new T.Mesh(drum,lamp)
          m.scale.set(.278,.02,.278);m.position.set(x,y+.01,z);root.add(m)
          mesh(root,metal,x,(4+y+.34)/2,z,.018,4-y-.34,.018)
        }else{
          const w=type==='down'?.14:1.94
          m=mesh(root,lamp,x,y,z,w,.024,.13)
          const top=type==='down'?3.866:y>up?8.42:4
          if(top>y+.012)mesh(root,metal,x,(top+y+.012)/2,z,.024,top-y-.012,.024)
        }
        m.name=id+'-fixture-'+n;m.userData.lightSource=true
        if([2,10,14,19,22].includes(n)){
          const glow=new T.PointLight(0xfff0da,n===2?9:25,7,2)
          glow.position.set(x,y-.09,z);root.add(glow)
        }
      })
      cube.addEventListener('dispose',function dispose(){
        cube.removeEventListener('dispose',dispose)
        weather.delete(root)
        for(const m of [frost,map,tile,plaster,bindings,red,drum])m.dispose()
      })
      if(origin){
        // Indoor seating uses the native short reach and return-to-approach
        // behavior. The shared prompt has no per-chair label parameter.
        const chairRoom={get inside(){
          const p=G.player?.pos
          return !!p&&levels.some((y,k)=>Math.abs(p.y-origin.y-base-y)<1.05&&
            roomAt(k,...local(p.x-origin.x,p.z-origin.z)))
        }}
        const chairs=[]
        for(const [x,z,yaw,y] of seats){
          const [X,Z]=world(x,z)
          const m=new T.Matrix4().makeRotationY(angle+yaw)
          m.scale(new T.Vector3(.51/2.78,.46/.52,1))
          m.setPosition(X,base+y,Z)
          // Exclude the other level even directly above a chair and
          // prevent reaching through the tabletop from the opposite row.
          addBench(parent,m,origin,{get inside(){
            if(!chairRoom.inside||Math.abs(feet()-y)>.65)return false
            const p=G.player.pos,[px,pz]=local(p.x-origin.x,p.z-origin.z)
            return (pz-z)*(yaw===0?-1:1)>-.36&&Math.abs(px-x)<1.45
          }})
          chairs.push([X+origin.x,Z+origin.z])
        }
        // Delegate only this batch's nearest chair to the native sit action.
        // Keep its focus position and radius. Never relabel the shared prompt.
        let mounted=true
        function selected(){
          if(!mounted||!chairRoom.inside)return
          const p=benchPrompt()
          if(p?.id==='bench-sit'&&chairs.some(([x,z])=>Math.abs(p.x-x)<.001&&Math.abs(p.z-z)<.001))return p
        }
        const chair={
          id:id+'-chair',kind:'seat',prompt:'Sit',label:'Chair',radius:.4,
          get enabled(){return !!selected()},
          get x(){return selected()?.x??Infinity},
          get y(){return selected()?.y??base+origin.y},
          get z(){return selected()?.z??Infinity},
          use(){return selected()?.use()??false}
        }
        G.interactables.push(chair)
        parent.addEventListener('removed',function retire(){
          mounted=false
          parent.removeEventListener('removed',retire)
          const n=G.interactables.indexOf(chair)
          if(n>=0)G.interactables.splice(n,1)
        })
      }
      if(origin){
        const [X,Z]=world(-4,N+.43)
        const m=new T.Matrix4().makeScale(7.4/2.78,.458/.52,1)
        m.premultiply(new T.Matrix4().makeRotationY(angle))
        m.setPosition(X,base,Z)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(feet())<.65&&roomAt(0,...local(p.x-origin.x,p.z-origin.z))
        }})
      }
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.032,2.4,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.032,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.0445,.035,.65,.064)
      }
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',levels:2,
    pitched:false,unknown:false,colour:white,tile:'#817d76'})
}
