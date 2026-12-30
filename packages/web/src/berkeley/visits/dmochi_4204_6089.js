// map-ref: dmochi-randolph
import {handmade,preserved} from '../handmade.js'
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
const id='dmochi',name='Design Museum of Chicago',shaft=id+'-lift'
const cream='#f2efe6',iron='#292e32',oak='#b78a5e',brick='#86594e',gray='#888687'
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.88461907569945,-87.62535989284515),u=frame.span/4096
  const world=(x,z)=>[dx+x,dz+z],local=(x,z)=>[x-dx,z-dz]
  const matches=[],hoods=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==4)continue
    const rim=b.rim[0].map(p=>local(...p))
    // OSM 1176854667 is the overhead roof above entrance 10933483774.
    // This tile omits its clearance. Match all four corners, independently of the host.
    if([[5,0],[5,10],[-3,10],[-3,0]].every(([a,h])=>
      rim.some(([x,z])=>Math.hypot(x-a*u,z-h*u)<.12)))hoods.push([cell,b])
    if([[-13,0],[-15,-113],[11,-113],[13,0]].every(([a,h])=>
      rim.some(([x,z])=>Math.hypot(x-a*u,z-h*u)<.16)))matches.push([b,rim])
  }
  if(matches.length!==1)return
  const [b,rim]=matches[0]
  if(!data.mask||b.measured||b.edited||b.entry||b.anchor||b.outlets?.length||preserved(b)||b.authored||b.profile||b.campusArt||b.model||b.part||b.lift||b.residence||b.tiered)return
  const edge=rim.findIndex((p,n)=>Math.abs(p[1])<.16&&Math.abs(rim[(n+1)%4][1])<.16)
  if(edge<0||u<.425||u>.46)return
  const [cell,hood]=hoods.length===1?hoods[0]:[]
  const claim=hood&&hood.unknown===true&&!preserved(hood)&&!hood.measured&&!hood.edited&&
    !hood.entry&&!hood.anchor&&!hood.outlets?.length&&!hood.authored&&!hood.profile&&
    !hood.campusArt&&!hood.model&&!hood.part&&!hood.lift&&!hood.residence&&!hood.tiered&&
    !hood.mappedPost&&!hood.mappedCanopy&&!hood.reviewedShell&&!hood.inferred&&
    !hood.levels&&!hood.roofHeight&&!hood.tenants?.length&&!hood.name
  const art=gallery(dx,dz,world,local,edge,u,claim)
  const old=data.mask.paving,fit=data.treeFits
  const paved=(x,z)=>{
    const [a,h]=local(x,z)
    return h<=0&&h>=-113*u&&Math.abs(a-h*2/113)<=13*u||
      h>=0&&h<=2.24&&Math.abs(a)<=1.4||h>=.44&&h<=1.78&&a>=1.4&&a<=4
  }
  data.mask.paving=(x,z)=>paved(x,z)||!!old?.(x,z)
  if(fit)data.treeFits=(x,z,r)=>!paved(x,z)&&fit(x,z,r)
  for(const cell of data.cells.values())if(cell.trees)cell.trees=cell.trees.filter(([x,z])=>!paved(x,z))
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:11.24,
    colour:brick,glass:'#75878d',shape:'flat',pitched:false,unknown:false})
  // Only the owner of this fitted doorway carries the roof and its contacts.
  if(claim)cell.houses=cell.houses.filter(h=>h!==hood)
}
function gallery(dx,dz,world,local,edge,u,claim){
  const W=13*u,D=113*u,H=3.6,leaf=.8382,entry=id+'-entry',back=D-.35
  const door={x:dx,z:dz-1.5,length:2*leaf,normal:0,primary:true}
  const parts=[],lamps=[],gates=[],plans=[],seats=[]
  let floor,origin,terrain,hit,car,last=0,roofOwner,gateContacts=[]
  const bottom=-H,roof=3*H
  const levels=['B1','1','2','3','R']
  const sides=[-1,1]
  function box(x,y,z,w,h,t,color,kind='',a=0){
    const p={x,y,z,w,h,t,color,kind,a}
    parts.push(p)
    return p
  }
  const wall=(x,y,z,w,h,t,color=cream,a=0)=>box(x,y+h/2,z,w,h,t,color,'wall',a)
  const pane=(x,y,z,w,h,t,a=0)=>box(x,y+h/2,z,w,h,t,'glass','glass',a)
  function footprint(f,p){
    const c=Math.cos(p.a),s=Math.sin(p.a)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [p.x+(i*p.w*c+j*p.t*s)/2,p.z+(j*p.t*c-i*p.w*s)/2])
    f.footprints.push({kind:p.h<1?'furniture':'partition',points})
    f.obs.push(p.row??=[p.x,p.y-p.h/2,p.z,Math.abs(c)*p.w+Math.abs(s)*p.t,p.h,Math.abs(s)*p.w+Math.abs(c)*p.t])
  }
  function room(f,key,x,z,w,d,label,kind='hall'){
    f.rooms.push({id:f.id+'-'+key,x,z,w,d,name:label,kind})
  }
  function opening(f,key,x,z,width,label,to=[],kind='door'){
    f.doors.push([x,z,width,0])
    f.features.push({id:key,kind,x,z,name:label,to,...(kind==='exit'?{publicEntry:true,outdoors:true}:{})})
  }
  function divider(f,z,x,w,gap,label){
    for(const k of sides){
      const l=(w-gap)/2
      wall(x+k*(gap+l)/2,f.y,z,l,H,.13)
    }
    opening(f,f.id+'-'+z,x,z,gap,label)
    box(x,f.y+3,z,gap,1.2,.13,cream)
  }
  const flights=[]
  for(const [n,key] of levels.entries()){
    const y=(n-1)*H
    const f={id:key,building:id,floorLabel:key,y,revision:1,estimated:true,
      source:'https://www.designchicago.org/access-information',mapOrigin:'generated-collision',
      rooms:[],doors:[],windows:[],glazingLines:[],features:[],footprints:[],furniture:[],obs:[],plates:[],trainingEligible:false}
    plans.push(f)
    const left=-W+.19,right=W-2*u-.19,w=right-left,m=(left+right)/2
    if(n===1){
      room(f,'atrium',-W, -8,2*W,8,'Atrium')
      room(f,'main',left,-22,w,14,'Main Gallery')
      room(f,'vault',left,-28,w,6,'Vault Gallery')
      opening(f,entry,0,-1.5,2*leaf,'East Randolph Street',[],'exit')
      divider(f,-22,m,w,2.1,'Vault Gallery')
      // Freestanding greeting counter and exhibition fins leave the center clear.
      wall(2.9,0,-4,2.35,.92,.76,oak)
      box(2.9,.94,-4,2.48,.06,.85,cream)
      for(let j=0;j<9;j++)box(1.9+j*.25,.46,-3.61,.038,.85,.025,iron)
      for(const [x,z] of [[-2.7,-7],[2.85,-11],[-2.8,-17],[2.7,-25]]){
        wall(x,0,z,2.36,2.55,.19)
        for(let j=0;j<7;j++)box(x-.84+j*.28,1.38,z+.11,.23,.43+.58*(1+Math.sin(j+z)),.025,
          ['#e55032','#1f4957','#e3b83f'][j%3])
      }
      for(const x of [-3,2.8]){
        wall(x,0,-14.4,1.85,.44,.58,oak)
        seats.push([x,-14.4])
        for(const k of sides)box(x+k*.73,.19,-14.4,.09,.38,.61,iron)
      }
    }else if(n===4){
      room(f,'deck',left,-28,w,28,'Roof terrace')
      for(const k of sides)wall(m+k*w/2,y,-back/2,.14,1.08,back,iron)
      for(const z of [0,-back])wall(m,y,z,w,1.08,.14,iron)
      for(const x of [-2.7,2.2]){
        wall(x,y,-20,2.5,1.35,3,gray)
        for(let j=0;j<8;j++)box(x,y+.18+j*.14,-18.48,2.3,.055,.06,iron)
      }
    }else{
      const labels=n===0?['Storage','Mechanical room']:n===2?['Studio','Workshop']:['Office','Meeting room']
      room(f,'front',left,-15,w,15,labels[0])
      room(f,'back',left,-28,w,13,labels[1])
      divider(f,-15,m,w,1.8,labels[1])
      for(const z of [-6,-19])for(const x of [-3,2.3]){
        wall(x,y,z,2,.8,1,oak)
        box(x,y+.8,z,2.13,.08,1.08,cream)
      }
    }
    if(n!==4)divider(f,-28,m,w,1.9,'Lift lobby')
    room(f,'hall',left,-33,w,5,'Lift lobby')
    room(f,'stairs',left,-43,w,10,'Stairs','stairs')
    room(f,'landing',left,-45,w,2,'Landing')
    room(f,'rear',left,-back,w,back-45,['Utilities','Collection storage','Supplies','Archives','Roof access'][n])
    if(n!==4)divider(f,-45,m,w,1.7,'Landing')
    if(n===1){
      room(f,'wc',left,-32.8,2.7,4.6,'Restroom')
      wall(left+1.35,y,-32.8,2.7,H,.12)
      for(const z of [-32,-29])wall(left+2.7,y,z,.12,H,1.6)
      f.doors.push([left+2.7,-30.5,0,1.4])
      wall(left+.58,y,-32.16,.7,.46,.87,cream)
      wall(left+.75,y,-28.6,1.22,.86,.57,gray)
      box(left+.75,.87,-28.6,.75,.05,.43,cream)
      f.rooms.unshift(f.rooms.pop())
    }
    // installLifts owns the shaft, skins and gate contacts.
    room(f,'car',1.25,-32.65,3,2.55,'Elevator','lift')
    f.rooms.unshift(f.rooms.pop())
    opening(f,shaft,2.75,-30.1,1.56,'Elevator',levels.filter(k=>k!==key),'lift')
    Object.assign(f.features.at(-1),{liftDir:1,shaftClear:true})
    // Map the same five static surfaces supplied by installLifts once.
    for(const [x,z,width,depth] of [[1.31,-31.375,.12,2.55],[4.19,-31.375,.12,2.55],
      [1.64,-30.045,.66,.03],[3.86,-30.045,.66,.03],[2.75,-32.59,2.8,.12]])
      footprint(f,{x,z,w:width,t:depth,h:H,y:y+H/2,a:0})
    // Floor plates terminate at the shaft and each working stairwell.
    function slab(l,r,a,b){
      if(r-l>.01)f.plates.push(box((l+r)/2,y-.09,-(a+b)/2,r-l,.18,b-a,n===4?'stone':'floor','slab'))
    }
    slab(left,right,n===1||n===2?1.5:0,30.1)
    if(n===1||n===2)for(const k of sides)for(let j=0;j<18;j++){
      const l=leaf+j*(W-.8-leaf)/18,r=leaf+(j+1)*(W-.8-leaf)/18
      if(n===1&&r<=1.4)continue
      const start=n===1?Math.max(1.4,l):l
      slab(k===1?start:-r,k===1?r:-start,1.5*(1-(j+.5)/18),1.5)
    }
    slab(left,1.25,30.1,32.65);slab(4.25,right,30.1,32.65)
    slab(left,right,32.65,34);slab(left,right,41,back)
    if(n===0)slab(left,right,34,41)
    else{
      const cx=-4+(n-1)*2.12
      slab(left,cx-.92,34,41);slab(cx+.92,right,34,41)
      const flight={x:cx,y:y-H,n}
      flights.push(flight)
      for(const dest of [plans[n-1],f]){
        dest.features.push({id:'flight-'+n,kind:'stairs',x:cx,z:dest===f?-41:-34,
          name:'Stairs',connectionId:'flight-'+n,to:[dest===f?levels[n-1]:key],
          ...(dest===f?{}:{flights:[{to:key,runs:[[cx,-34,cx,-41,1.84,H]]}]})})
      }
      for(let j=0;j<21;j++){
        const h=(j+1)*H/21,z=-34-(j+.5)/3
        box(cx,y-H+h-.085,z,1.84,.17,1/3,gray,'step')
        for(const k of sides)box(cx+k*.89,y-H+h+.87,z,.055,.075,.34,iron)
      }
      for(const k of sides){
        wall(cx+k*.95,y-H,-37.5,.08,H+.92,7,iron)
      }
      wall(cx,y,-34,1.84,.94,.08,iron)
    }
    if(n!==4){
      for(const z of [-6,-13,-20,-26,-44]){
        box(m,y+3.29,z,7.8,.05,.06,iron)
        for(const x of [-3,0,2.8]){
          box(x,y+3.18,z,.16,.21,.17,iron)
          box(x,y+3.065,z,.14,.025,.15,LANTERN)
        }
        lamps.push({floorId:key,position:[m,y+2.99,z]})
        box(-1.55,y+3.39,z-.85,.86,.035,.86,iron)
        for(let j=0;j<8;j++)box(-1.55,y+3.36,z-1.2+j*.1,.84,.03,.035,gray)
      }
    }
    if(n===0){
      for(const x of [left,right])wall(x,y,-back/2,.15,H,back,gray)
      for(const z of [0,-back])wall(m,y,z,w,H,.15,gray)
    }
  }
  box(2.75,roof+3.73,-31.375,3,.16,2.55,gray,'cap')
  const first=plans[1],second=plans[2],third=plans[3]
  const threshold=-1.5
  const canopy=[]
  if(claim){
    // Continuous overhead return to the recessed transom. Elevations estimated.
    const plate=(x,z,w,t)=>canopy.push(box(x,H-.09,z,w,.18,t,'metal','canopy'))
    plate(u,5*u,8*u,10*u)
    plate(0,(threshold+.0525)/2,2*leaf,-threshold-.0525)
    for(const k of sides){
      const end=10*u-.045,start=threshold+.0525
      canopy.push(box(k*(leaf-.06),H-.24,(start+end)/2,.10,.12,end-start,'metal','canopy'))
    }
    canopy.push(box(u,H-.24,10*u-.0225,8*u,.12,.045,'metal','canopy'))
  }
  const glazing=(f,x,z,b,w,h,a=0)=>{
    pane(x,b,z,w,h,.055,a)
    const c=Math.cos(a),s=Math.sin(a)
    f.glazingLines.push([x-c*w/2,z+s*w/2,x+c*w/2,z-s*w/2])
    for(const k of sides)box(x+k*c*w/2,b+h/2,z-k*s*w/2,.09,h,.09,iron,'',a)
    for(const level of [b,b+h])box(x,level,z,w,.085,.105,iron,'',a)
  }
  for(const k of sides){
    wall(k*(W-.4),0,0,.8,11.24,.39,'brick')
    const run=W-.8-leaf,span=Math.hypot(run,1.5)
    const a=-k*Math.atan2(1.5,run)
    for(const [f,y] of [[first,0],[second,H]]){
      glazing(f,k*(leaf+run/2),-.75,y,span,H-.12,a)
      for(const t of [.33,.66])box(k*(leaf+run*t),y+H/2,-1.5+1.5*t,.068,H,.09,iron,'',a)
    }
    for(let n=0;n<3;n++){
      const width=(W-.8)/3
      glazing(third,k*(n+.5)*width,0,8,width,2.15)
    }
    const hinge=k*leaf
    box(hinge,1.2,threshold,.065,2.4,.08,iron)
    gates.push({k,hinge,x:hinge/2,z:threshold,y:1.16,w:leaf,h:2.32,t:.19,a:0,opening:0})
  }
  glazing(first,0,threshold,2.32,2*leaf,H-2.32)
  glazing(second,0,threshold,H,2*leaf,H-.12)
  for(const [y,h] of [[7.54,.92],[10.695,1.09]])wall(0,y-h/2,0,W*2,h,.32,'brick')
  box(0,6.93,.11,W*2-1.6,.52,.23,'sign')
  // Recessed entrance landing. East ramp falls 200 mm across 2.6 m.
  const approach=[]
  function pad(x,z,w,t,top){
    approach.push(box(x,top-.12,z,w,.24,t,'stone','step'))
  }
  pad(0,.14,2.8,3.28,0)
  pad(0,2.01,2.8,.46,-.1)
  for(let n=0;n<26;n++)pad(1.45+n*.1,1.11,.1,1.34,-(n+.5)*.2/26)
  for(const z of [.44,1.78]){
    pane(2.7,-.12,z,2.6,.92,.035)
    for(const x of [1.4,2.7,4])box(x,.44-(x-1.4)/13,z,.048,.88,.048,iron)
    for(let i=0;i<13;i++)box(1.5+i*.2,.88-(i+.5)*.2/13,z,.21,.052,.052,iron)
  }
  for(const p of parts){
    if(!['wall','glass'].includes(p.kind))continue
    for(const f of plans)if(p.y-p.h/2<f.y+1.95&&p.y+p.h/2>f.y+.15)footprint(f,p)
  }
  const fixed=first.obs.length
  function pose(p,f){
    const a=p.k*f*Math.PI/2
    return {a,x:p.hinge-p.k*leaf/2*Math.cos(a),z:threshold+p.k*leaf/2*Math.sin(a)}
  }
  function commit(){
    first.obs.length=fixed
    for(const p of gates){
      Object.assign(p,pose(p,p.opening))
      const c=Math.cos(p.a),s=Math.sin(p.a)
      if(p.pending)continue
      first.obs.push([p.x,0,p.z,c*leaf+Math.abs(s)*p.t,p.h,Math.abs(s)*leaf+c*p.t])
      if(p.group)p.group.rotation.y=p.a
      if(p.hit)Object.assign(p.hit,{x:origin.x+dx+p.x,z:origin.z+dz+p.z,c,s})
    }
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const body=()=>G.player?.shape?.r??.4
  function clear(p,x,z,t){
    const q=pose(p,t),c=Math.cos(q.a),s=Math.sin(q.a),a=x-q.x,b=z-q.z
    return Math.hypot(Math.max(0,Math.abs(a*c-b*s)-leaf/2),
      Math.max(0,Math.abs(a*s+b*c)-p.t/2))>=body()
  }
  // The tip and pull travel inside this inflated sector.
  function clearSweep(p,x,z,goal){
    const a=p.k*(p.hinge-x),b=z-threshold,r=body()+p.t/2+.005
    const angle=Math.atan2(b,a),lo=Math.min(p.opening,goal)*Math.PI/2,hi=Math.max(p.opening,goal)*Math.PI/2
    if(angle>=lo&&angle<=hi)return Math.hypot(a,b)>leaf+r
    function outside(q){
      const c=Math.cos(q),s=Math.sin(q),d=Math.max(0,Math.min(leaf,a*c+b*s))
      return Math.hypot(a-d*c,b-d*s)>r
    }
    return outside(lo)&&outside(hi)
  }
  function tick(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<4)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const occupied=feet()+.16<2.32&&feet()+1.88>0
    const near=occupied&&Math.abs(x)<2.35&&Math.abs(z-threshold)<3.2
    const step=Math.min(100,now-last)*.0045
    last=now
    let changed=false
    for(const p of gates){
      if(p.pending){
        const safe=near?[1,-1,0]:[0]
        const t=safe.find(t=>!occupied||clear(p,x,z,t))
        if(t==null)continue
        p.opening=t
        Object.assign(p,pose(p,t))
        p.pending=false
        p.hit=hit(p,{sweepRadius:2*leaf,noGrip:true})
        if(p.group)p.group.visible=true
        changed=true
      }
      // A delayed first approach may already occupy the outward sweep.
      let goal=near?(p.opening<0?-1:1):0
      if(goal===p.opening)continue
      if(occupied&&!clearSweep(p,x,z,goal)){
        if(p.opening!==0||!near||!clearSweep(p,x,z,-1))continue
        goal=-1
      }
      p.opening+=Math.max(-step,Math.min(step,goal-p.opening))
      changed=true
    }
    if(changed)commit()
  }
  function within(p,x,z){
    const c=Math.cos(p.a),s=Math.sin(p.a),u=x-p.x,v=z-p.z
    return Math.abs(u*c-v*s)<=p.w/2+1e-6&&Math.abs(u*s+v*c)<=p.t/2+1e-6
  }
  function level(x,z,y=feet()){
    if(y<1.2&&y> -1){
      const p=approach.find(p=>within(p,x,z))
      if(p)return p.y+.12
    }
    if(z>0||z< -back||Math.abs(x-z*2/113)>W)return
    if(x>1.25&&x<4.25&&z< -30.1&&z> -32.65){
      const h=car?.surface(x,z,null,y)
      if(h!=null&&Math.abs(y-h)<1.1)return h
      return
    }
    for(const f of flights)if(Math.abs(x-f.x)<.92&&z<=-34&&z>=-41&&y>=f.y-.35&&y<=f.y+H+.35){
      const h=f.y+Math.min(21,Math.floor((-z-34)*3)+1)*H/21
      if(Math.abs(h-y)<.7)return h
      return
    }
    const f=plans[Math.round(y/H)+1]
    // No implicit street floor beside the actual slab or in a void.
    if(f&&f.plates.some(p=>within(p,x,z)))return f.y
  }
  // Clip only our own four-edge district cap. The standard shell stores
  // three non-entry walls and its cap after interior(), before drawElevation.
  // Never search neighbouring roofs or rely on centre coordinates alone.
  function fitCap(host,parent){
    const owner=roofOwner
    if(!owner||owner.b!==host||owner.parent!==parent)return
    const solids=owner.store.all
    const start=owner.start,end=Math.min(start+12,solids.length)
    const hits=[]
    for(let j=start;j<end;j++){
      const candidate=solids[j]
      if(candidate.kind!=='roof'||!candidate.boundary||!candidate.footprint||!candidate.sampleTop||
         Math.abs(candidate.lo-(origin.y+floor+roof-.18))>1e-6||
         Math.abs(candidate.top-(origin.y+floor+roof))>1e-6||
         Math.abs(candidate.x-(dx+origin.x-u))>.17||Math.abs(candidate.z-(dz+origin.z-D/2))>.17||
         Math.abs(candidate.hx-14*u)>.17||Math.abs(candidate.hz-D/2)>.17)continue
      // Verify the fitted.height closure belongs to this specific mount.
      owner.seen=false
      candidate.sampleTop(candidate.x,candidate.z)
      if(owner.seen)hits.push(candidate)
    }
    if(hits.length!==1){
      console.warn('[World] dmochi roof contact changed; recheck shaft ceilings')
      return
    }
    const [q]=hits
    const prior=q.footprint,X=origin.x+dx,Z=origin.z+dz
    const exact=(a,b)=>prior(a,b)&&plans[4].plates.some(p=>within(p,a-X,b-Z))
    function attach(){if(q.footprint===prior)q.footprint=exact}
    function detach(){if(q.footprint===exact)q.footprint=prior}
    parent.addEventListener('removed',detach)
    parent.addEventListener('added',attach)
    attach()
  }
  const barriers=parts.filter(p=>p.kind==='wall'||p.kind==='glass')
  const art={id,door,entryId:entry,approach:5,pitch:-.1,streetEdges:new Set(),wall(){},
    floorMapBounds:{minX:dx-W-2*u,maxX:dx+W,minZ:dz-D,maxZ:dz+2.24},
    splitContact:i=>i===edge,roof(){
      const owner=roofOwner,top=floor+roof
      return {clipped:true,contactBounds:{underside:top-.18,top},
        height(a,b){
          if(owner)owner.seen=true
          // Even if the district shell contract changes, never supply
          // support across either void. Keep the exterior wall samples.
          const x=a-dx,z=b-dz,run=flights.at(-1)
          if(x>1.25&&x<4.25&&z< -30.1&&z> -32.65||
             Math.abs(x-run.x)<.92&&z< -34&&z> -41)return -Infinity
          return top
        }}
    },
    components:[...parts.filter(p=>p.kind==='glass').concat(gates).map((p,i)=>({id:'pane'+i,glass:true,lightSource:false})),
      ...lamps.map((p,i)=>({id:'spot'+i,glass:false,lightSource:true,
        light:{...p,kind:'lamp',color:'#ffecd2',control:'always',groupId:id}}))],
    tickEntry(x,z){tick();if(car&&origin)car.tick(...local(x,z),feet(),true)},
    walkAt(x,z){
      if(floor==null)return
      tick()
      const h=level(...local(x,z))
      if(h!=null)return floor+h
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>W+1||z>3||z< -D)return false
      tick()
      const h=level(x,z)??feet()
      const test=p=>p.y-p.h/2<h+1.88&&p.y+p.h/2>h+.16&&within(p,x,z)
      if(barriers.some(test)||gates.some(p=>!p.pending&&test(p)))return true
      if(x>=1.25&&x<=4.25&&z>=-32.65&&z<=-30.03){
        if(z< -32.53||x<1.37||x>4.13||z>=-30.1&&Math.abs(x-2.75)>.78)return true
        if(origin&&Math.abs(z+30.1)<=.05&&gateContacts.some(q=>q.lo<origin.y+floor+h+1.88&&q.top>origin.y+floor+h+.16))return true
      }
      return false
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),dy=y+terrain(door.x,door.z)-floor,h=level(x,z,dy)
      if(h==null||Math.abs(h-dy)>2.6||z>0)return
      const f=car?.ridingFrom(x,z)??plans[Math.round(h/H)+1]
      // The open landing in front of the splayed glass is still outdoors.
      if(f===first&&z>threshold&&Math.abs(x)<leaf+(z-threshold)*(W-.8-leaf)/-threshold)return
      const r=f?.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!r)return
      const snapshot=()=>{
        // Coverage filters every level from this same snapshot.
        const rows=[...new Set(plans.flatMap(level=>level.obs))]
        if(origin)for(const level of plans){
          const y=origin.y+floor+level.y
          if(gateContacts.some(q=>q.lo<y+1.9&&q.top>y+.15))
            rows.push([2.75,level.y,-30.1,1.56,2.56,.1])
        }
        return rows
      }
      return {name,plans,id:f.id,room:r.name,x,z,footY:dy,planAngle:0,
        obstacles:snapshot(),reviewObstacles:snapshot,liftStops:()=>car?.stops()??[],outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      origin=offset;terrain=ground;floor=ground(dx,dz+2.24)+.2
      const left=-W+.19,right=W-2*u-.19
      bindVisitSlab(ground,parent,[dx,dz,1,0],[[left,right,1.5,back]])
      last=performance.now()
      gateContacts=[]
      for(const p of gates){p.hit=p.group=null;p.pending=false}
      if(!store)return
      const pos=G.player?.pos
      if(pos&&feet()+.16<2.32&&feet()+1.88>0){
        const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
        for(const p of gates){
          const t=[p.opening,1,0,-1].find(t=>clear(p,x,z,t))
          if(t!=null)p.opening=t;else p.pending=true
        }
      }else for(const p of gates)p.opening=0
      commit()
      hit=(p,extra={noGrip:true})=>store.add(solid(dx+offset.x+p.x,dz+offset.z+p.z,p.w/2,p.t/2,p.a||0,
        floor+offset.y+p.y-p.h/2,floor+offset.y+p.y+p.h/2,'wall',extra))
      for(const p of barriers)hit(p)
      for(const p of canopy)hit(p)
      for(const p of parts)if(p.kind==='slab'||p.kind==='step')hit(p,{stair:true})
      for(const p of gates)if(!p.pending)p.hit=hit(p,{sweepRadius:2*leaf,noGrip:true})
      hit(parts.find(p=>p.kind==='cap'))
      roofOwner={store,start:store.all.length,b,parent}
    },
    drawElevation(b,{i,box:draw,T,parent}){
      if(i!==edge)return false
      fitCap(b,parent)
      const base=floor??b.base+.2,root=new T.Group()
      root.position.set(dx,base,dz);parent.add(root)
      b.doors.push({...door,y:base})
      const cube=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0x99bac3,transparent:true,opacity:.28,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:iron,metalness:.45,roughness:.38})
      const mats={glass,metal}
      for(const k of ['brick','floor','stone','sign']){
        const canvas=document.createElement('canvas')
        canvas.width=k==='sign'?1024:256;canvas.height=k==='sign'?64:256
        const g=canvas.getContext('2d')
        g.fillStyle=k==='sign'?'#eceeea':k==='brick'?'#c7aea0':k==='floor'?'#999798':'#b1afa6'
        g.fillRect(0,0,canvas.width,canvas.height)
        if(k==='sign'){
          g.fillStyle=iron;g.font='bold 39px sans-serif';g.fillText(name+'  /  Expo 72',28,46)
        }else if(k==='brick'){
          for(let j=0;j<16;j++)for(let l=-1;l<6;l++){
            g.fillStyle=['#855d55','#93695c','#90675e'][(l+4+j*7)%3]
            g.fillRect(l*48+(j%2)*24,j*16,46,14)
          }
        }else{
          for(let n=0;n<3200;n++){
            g.fillStyle=n%2?'#ffffff19':'#22222212'
            g.fillRect(n*71%256,Math.floor(n*n*.731)%256,2,2)
          }
        }
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
        if(k!=='sign')map.repeat.set(k==='brick'?3:5,k==='brick'?5:7)
        mats[k]=new T.MeshStandardMaterial({map,roughness:.8})
      }
      function mesh(group,x,y,z,w,h,t,mat,a=0){
        const m=new T.Mesh(cube,mat)
        m.position.set(x,y,z);m.scale.set(w,h,t);m.rotation.y=a
        m.userData.glass=mat===glass;group.add(m)
      }
      for(const p of parts){
        const mat=mats[p.color]
        if(mat)mesh(root,p.x,p.y,p.z,p.w,p.h,p.t,mat,p.a)
        else draw(dx+p.x,base+p.y,dz+p.z,p.w,p.h,p.t,p.a,p.color,'windowFrame')
      }
      for(const p of gates){
        const g=p.group=new T.Group()
        g.visible=!p.pending;root.add(g);g.position.set(p.hinge,0,threshold);g.rotation.y=p.a
        mesh(g,-p.k*leaf/2,p.y,0,leaf,p.h,.055,glass)
        for(const y of [.08,2.25])mesh(g,-p.k*leaf/2,y,0,leaf,.13,.08,metal)
        mesh(g,-p.k*(leaf-.03),1.16,0,.05,2.32,.085,metal)
        mesh(g,-p.k*(leaf-.12),1.06,.072,.037,.62,.043,metal)
      }
      for(const l of lamps.filter(l=>l.floorId==='1')){
        const lamp=new T.PointLight(0xffead0,11,7,2)
        lamp.position.set(...l.position);root.add(lamp)
      }
      const covers=G.sys.rainCovers??=new Map()
      const left=-W+.19,right=W-2*u-.19
      covers.set(root,[
        ...canopy.slice(0,2).map(({x,z,w,t})=>({x,z,w,t,bottom:-.6,top:H})),
        {x:(left+right)/2,z:-(back+1.5)/2,w:right-left,t:back-1.5,bottom:bottom-.18,top:roof},
        {x:2.75,z:-31.375,w:3,t:2.55,bottom:roof,top:roof+3.81}])
      if(origin)for(const [x,z] of seats){
        const access={get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(feet())>.2)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          return Math.abs(a-x)<.96&&Math.abs(b-z)<1.46&&
            (G.player.seat?.bench||Math.abs(b-z)>=.29+body())
        }}
        addBench(parent,new T.Matrix4().makeScale(1.85/2.78,.44/.52,1)
          .setPosition(dx+x,base,dz+z),origin,access)
      }
      let lift
      if(origin&&hit){
        const box=(x,y,z,w,h,t,color)=>draw(dx+x,base+y,dz+z,w,h,t,0,color,'windowFrame')
        const contact=(x,z,w,t,y,h)=>hit({x,z,w,t,y:y+h/2,h})
        lift=installLifts({T,root,base:origin.y+base,plans,box,zone(){},
          wall(x,y,z,w,h,t,color){box(x,y+h/2,z,w,h,t,color);contact(x,z,w,t,y,h)},
          stone:0x999999,oak:0xb78a5e,brass:0xbb9361,
          liftBanks:[{id:shaft,xs:[2.75],z:-30.1,dir:1,name,levels:['1','B1','2','3','R'],
            labels:{B1:'B1',1:'1',2:'2',3:'3',R:'R'}}]})
        lift.bind((x,z)=>{
          const q=contact(x,z,1.56,.1,bottom-.2,roof-bottom+3)
          gateContacts.push(q)
          return q
        })
        car?.dispose();car=lift
      }
      function release(){
        covers.delete(root)
        lift?.dispose();if(car===lift)car=null
        for(const mat of [...Object.values(mats),metal]){mat.map?.dispose();mat.dispose()}
        cube.dispose();parent.removeEventListener('removed',release)
      }
      parent.addEventListener('removed',release)
      return true
    }}
  return art
}
