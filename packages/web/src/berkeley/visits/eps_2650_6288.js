// map-ref: uc-davis-eps · 462 Crocker Lane · north entrance, east bank
// https://www.openstreetmap.org/way/209297089 and node 12286401213
// https://eps.ucdavis.edu/sites/g/files/dgvnsk2851/files/inline-files/EPSrockgarden_0404017-01.pdf
// https://eps.ucdavis.edu/sites/g/files/dgvnsk2851/files/inline-files/SyllabusGEL105_2021.pdf p4
// https://regents.universityofcalifornia.edu/regmeet/mar05/103.pdf pp2–3
// Public rock garden and ground entry only. Keep the collection, stairs,
// offices and teaching rooms outside the partial plan.
import {round} from '../../mechanics/climb/solids.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
const id='uc-davis-eps',name='Earth and Physical Sciences'
const sides=[-1,1],gap=2.2,H=4,pale='#d2cbbe',white='#f2f0e8'
const stone='#c6beb1',iron='#515f65',fir='#90623e',height=13.8
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}


export function apply(data,frame,key,i,j){
  if(i!==2650||j!==6288)return
  const [cx,cz]=frame.position(38.5343615,-121.7512696)
  const [ex,ez]=frame.position(38.5355302,-121.7515038)
  const shells=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-ex,b.z-ez)<156)shells.add(b)
  const candidates=[]
  for(const host of shells){
    const r=host.rim[0]
    if(![[-46.41,-135.43],[-13.71,-94.32],[-17.91,-50.88],[-38,-41.53]].every(([x,z])=>
      r.some(([u,v])=>Math.hypot(u-cx-x,v-cz-z)<1.4)))continue
    for(let n=0;n<r.length;n++){
      const a=r[n],b=r[(n+1)%r.length]
      const [[x,z],[u,v]]=a[0]<b[0]?[a,b]:[b,a]
      if(Math.hypot(x-cx+34.26,z-cz+129.82)<1.2&&Math.hypot(u-cx+13.71,v-cz+130.29)<1.2)
        candidates.push({host,x,z,u,v})
    }
  }
  if(candidates.length!==1)return
  const [{host,x,z,u,v}]=candidates
  if(host.protected||host.authored||host.model||host.part||host.lift||host.profile||
    host.residence||host.tiered||host.campusArt)return
  const yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=Math.sin(yaw)
  const along=(ex-x)*c-(ez-z)*s,ox=x+c*along,oz=z-s*along
  if(Math.hypot(ox-ex,oz-ez)>.8)return
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [shell,...holes]=host.rim.map(r=>r.map(p=>local(...p)))
  const overlaps=r=>{
    if(inside(r,0,1))return true
    return r.some(([a,b],n)=>{
      const [h,k]=r[(n+1)%r.length]
      return Math.max(a,h)>=-4.6&&Math.min(a,h)<=4.6&&
        Math.max(b,k)>=-8.1&&Math.min(b,k)<=4.7
    })
  }
  if(holes.some(overlaps))return
  for(const b of shells)if(b!==host&&overlaps(b.rim[0].map(p=>local(...p))))return
  const art=visit(world,local,shell,holes,yaw,c,s,cx,cz)
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([a,b,k])=>{
      const [X,Z]=local(a,b)
      return k==='mapped'||Math.abs(X)>(Z<0?2:4.5)||Z< -7||Z>4.5
    })
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height,
    pitched:false,unknown:false,shape:'flat',tile:'#918f87',colour:stone})
}
function visit(world,local,shell,holes,yaw,c,s,cx,cz){
  const track=.08,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,floorId:'G',normal:yaw+Math.PI,length:gap,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const seat=[-2.78,1.13,2.78,.58]
  const spans=[{x:-4.5,z:0,w:9,d:4.5,kind:'hall',name:'North entrance'}]
  const outline=[[-4.5,0],[4.5,0],[4.5,4.5],[-4.5,4.5]]
  const plans=[{building:id,id:'G',floorLabel:'Ground',y:0,revision:1,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms:spans,footprints:[],doors:[[0,track,gap,0]],
    features:[{id:id+'-main',kind:'exit',name:'California Rock Garden',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-seat',kind:'seat',name:'Bench',x:seat[0],z:seat[1]+1,to:[]}],
    furniture:furnishings,windows:[],glazingLines:[],links:[],source:'https://eps.ucdavis.edu/about/garden'}]
  function piece(x,z,w,d,lo,hi,color,hit=false,a=0){
    const row={x,z,w,d,lo,hi,color,a}
    const batch=(color==='glass'?glass:pieces)
    batch.push(row)
    if(hit)blocks.push(row)
    return row
  }
  const line=(p,q,t,lo,hi,color,hit=false)=>{
    const [x,z]=p,[u,v]=q
    return piece((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),t,lo,hi,color,hit,-Math.atan2(v-z,u-x))
  }

  // Three storeys confirmed by the university. Preserve all mapped
  // returns. The closed bays have dark spandrels behind the shades.
  for(const ring of [shell,...holes])for(let n=0;n<ring.length;n++){
    const a=ring[n],b=ring[(n+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1]
    const length=Math.hypot(dx,dz)
    if(length<.001)continue
    const entry=ring===shell&&Math.abs(a[1])<.01&&Math.abs(b[1])<.01&&length>15
    if(entry){
      for(const p of [a,b])line(p,[Math.sign(p[0])*4.5,0],.18,-3,height,stone,true)
      piece(0,0,9,.18,H,height,stone)
    }else line(a,b,.18,-3,height,stone,true)
    if(length<5||ring!==shell)continue
    const angle=-Math.atan2(dz,dx),bays=Math.round(length/3.85),step=length/bays
    const sign=inside(shell,(a[0]+b[0])/2-dz/length*.25,(a[1]+b[1])/2+dx/length*.25)?-1:1
    for(let j=0;j<bays;j++){
      const X=a[0]+dx*(j+.5)/bays,Z=a[1]+dz*(j+.5)/bays
      const bay=(w,d,lo,hi,color)=>piece(X-sign*dz/length*(.09+d/2),Z+sign*dx/length*(.09+d/2),w,d,lo,hi,color,false,angle)
      for(const h of [0,4.25,8.5]){
        if(!h&&entry&&Math.abs(X)<4.5+step/2)continue
        bay(step*.71,.025,h+1.12,h+2.99,'#50636b')
        bay(.065,.04,h+1.12,h+2.99,iron)
        bay(step*.8,.42,h+3,h+3.085,white)
      }
    }
  }
  function fixed(x,z,w,d,h,color,show=false){
    const part=piece(x,z,w,d,0,h,color,true)
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
    return part
  }
  for(const k of sides){
    fixed(k*4.42,2.25,.16,4.5,H,white)
    fixed(k*1.175,0,.05,.15,H,iron).noGrip=true
    for(let j=0;j<2;j++){
      const a=1.2+j*1.57,b=a+1.51
      fixed(k*(a+b)/2,0,b-a,.05,H,'glass')
      plans[0].glazingLines.push([k*a,0,k*b,0])
      fixed(k*(b+.03),0,.06,.13,H,iron)
    }
    for(const z of [1,3.3])lights.push([k*2.2,H-.035,z])
    piece(k*3.5,-.46,.095,.92,3.24,3.42,iron)
    piece(seat[0]+k*1.04,seat[1],.12,.52,0,.435,iron)
  }
  fixed(0,4.42,9,.16,H,white)
  piece(0,0,2.4,.05,2.86,H,'glass')
  piece(0,0,9,.15,2.85,2.92,iron)
  piece(0,-.68,9,1.36,3.42,3.53,white,true)
  piece(0,-1.35,9,.06,3.4,3.56,iron)
  piece(0,0,9,.15,-1,0,stone)
  for(let j=-4;j<=4;j++)piece(j,2.25,.011,4.5,.001,.003,stone)
  for(let j=1;j<=4;j++)piece(0,j,9,.012,.001,.003,stone)
  for(const j of [-1,0,1])piece(seat[0],seat[1]+j*.197,seat[2],.186,.435,.52,fir)
  blocks.push({x:seat[0],z:seat[1],w:seat[2],d:seat[3],lo:0,hi:.52,a:0})
  obstacles.push([seat[0],0,seat[1],seat[2],.52,seat[3]])
  furnishings.push(seat)

  // EPS garden sheet, north to the right. Selected eastern bed sequence.
  // Positions interpolated between east wall, footway and centre cross-path.
  // Radial samples model a split crown above the jointed sides of each core.
  const serp=['#4b6959','#597463','#415c52','#718879']
  const gabbro=['#585658','#6d6763','#46484a','#837c75']
  const sinter=['#b39474','#d8ba92','#a9775b','#bb8767']
  const garden=[
    [-10.9,-124.1,.76,.96,serp], // 11d
    [-9.9,-112.5,.76,.83,serp],  // 11c
    [-10.55,-110.1,.58,.75,sinter], // 20c
    [-11.05,-95.7,.72,.81,['#ad8560','#b79872','#907159','#cdaf85']], // 18
    [-10.7,-77.9,.61,.7,sinter],
    [-10.55,-63.3,.76,.88,serp], // 11b
    [-6.9,-59.25,.76,.77,serp], // 11a
    [-8.15,-56.6,.76,.93,gabbro] // 2a
  ].map(([a,b,r,h,palette],n)=>({a:a+cx,b:b+cz,r,h,palette,n}))
  function rocks(draw,store,offset){
    for(const {a,b,r,h,palette,n} of garden){
      const grade=ground(a,b),high=grade+h
      if(store)store.add(round(offset.x+a,offset.z+b,r,offset.y+grade-.6,offset.y+high,'wall'))
      if(!draw)continue
      const pt=(i,t,y)=>{
        const angle=Math.PI*i/7+n*.73
        return [a+r*t*Math.cos(angle),y,b+r*t*Math.sin(angle)]
      }
      const core=palette===serp||palette===gabbro
      for(let j=0;j<14;j++){
        const k=(j+1)%14,color=palette[(j+n)%4]
        const cap=i=>pt(i,core ? .91:.63+.12*Math.cos(i*3),high-.04*(1+Math.sin(i+n)))
        const flank=i=>pt(i,1,high-(core ? .14:.32)+.045*Math.cos(i+n))
        const left=flank(j),right=flank(k),l=cap(j),u=cap(k)
        const m=pt(j,1,grade-.6),o=pt(k,1,grade-.6)
        draw(m,left,right,color);draw(m,right,o,color)
        draw(left,l,u,color);draw(left,u,right,color)
        draw(l,pt(0,0,high),u,palette[(n+1)%4])
      }
    }
  }
  let base,ground,origin,last=0
  // Two millimetres at the meeting stile keep even the outer corner
  // on its side of centre throughout the arc.
  const leaves=sides.map(k=>({k,opening:0,x:k*gap/4,z:track,w:gap/2-.002,d:.086,a:0}))
  function pose(l){
    const angle=l.opening*Math.PI/2
    l.a=-l.k*angle
    const C=Math.cos(angle),S=Math.abs(Math.sin(angle))
    l.x=l.k*(gap/2-C*l.w/2)
    l.z=track-Math.sin(angle)*l.w/2
    Object.assign(l.row,{0:l.x,2:l.z,3:l.w*C+l.d*S,5:l.d*C+l.w*S})
    if(l.mesh){
      l.mesh.position.set(l.x,0,l.z)
      l.mesh.rotation.y=l.a
    }
  }
  const route=obstacles.slice()
  const firstLeaf=route.length
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return route
    const snapshot=route.slice()
    for(const [i,l] of leaves.entries()){
      const direction=l.opening<0?-1:1
      snapshot[firstLeaf+i]=[l.k*gap/2,0,track-direction*l.w/2,l.d,2.85,l.w]
    }
    return snapshot
  }
  // Hinge axes point toward the closed tip and out onto the north walk.
  function clearPose(l,x,z,t,r){
    const u=gap/2-l.k*x,v=track-z,a=t*Math.PI/2
    const C=Math.cos(a),S=Math.sin(a)
    const along=u*C+v*S
    return Math.hypot(Math.max(0,-along,along-l.w),
      Math.max(0,Math.abs(v*C-u*S)-l.d/2))+1e-7>=r
  }
  // Distance to the whole radial sector, including both limiting rays.
  // Thickening it by half the frame depth includes both moving corners.
  function clearSweep(l,x,z,to,r){
    const u=gap/2-l.k*x,v=track-z,bearing=Math.atan2(v,u)
    const lo=Math.min(l.opening,to)*Math.PI/2,hi=Math.max(l.opening,to)*Math.PI/2
    const pad=r+l.d/2+.005
    if(bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>l.w+pad
    function clearRay(a){
      const C=Math.cos(a),S=Math.sin(a),t=Math.max(0,Math.min(l.w,u*C+v*S))
      return Math.hypot(u-t*C,v-t*S)>pad
    }
    return clearRay(lo)&&clearRay(hi)
  }
  function inHeight(feet){
    return feet<2.85&&feet+(G.player?.shape?.h??1.85)>0
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const overlaps=inHeight(p.y-origin.y-base),r=G.player.shape?.r??.4
    const near=overlaps&&Math.abs(x)<2.25&&Math.abs(z-track)<4.1
    for(const leaf of leaves){
      const target=near?(leaf.opening<0?-1:1):0
      if(target===leaf.opening||!leaf.hit)continue
      if(overlaps&&!clearSweep(leaf,x,z,target,r))continue
      leaf.opening+=Math.sign(target-leaf.opening)*Math.min(Math.abs(target-leaf.opening),dt*3.2)
      pose(leaf)
      const [a,b]=world(leaf.x,leaf.z)
      leaf.hit.x=origin.x+a
      leaf.hit.z=origin.z+b
      leaf.hit.c=Math.cos(yaw+leaf.a);leaf.hit.s=Math.sin(yaw+leaf.a)
    }
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(C*u-S*v)<p.w/2&&Math.abs(S*u+C*v)<p.d/2
  }
  const lower=blocks.filter(p=>p.lo<1.9)
  // One sampled plaza grid, with both the walk and the paving using the
  // same triangle diagonal. Feather back into the district at the edges.
  const grid=new Map()
  const plaza=(x,z)=>Math.abs(x)<=4&&z>=-8&&z<=0
  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(4-Math.abs(x)),(8+z)/4))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.min(3,Math.floor(x)),j=Math.min(-1,Math.floor(z)),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:id+'-main',approach:6.6,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},roof(){return false},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>60||Math.abs(z)>90)return false
      update()
      if(garden.some(p=>(px-p.a)**2+(pz-p.b)**2<p.r**2))return true
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(Math.abs(x)<gap/2&&z>=-8&&z<track)return false
      return inside(shell,x,z)&&!inside(outline,x,z)&&!holes.some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>4.5||z>4.5||z< -8)return
      update()
      if(inside(outline,x,z))return base
      if(plaza(x,z))return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=H||!inside(outline,x,z)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room:spans[0].name,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const x of [-4.5,-3,-2,-1.175,0,1.175,2,3,4.5])for(let v=-4;v<=5;v++)
        base=Math.max(base,sample(...world(x,v))+.05)
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      rocks(null,store,offset)
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }
      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+H,offset.y+base+H+.12,'roof'))
      }
      // A continuous slab from the foyer to the sill. The apron has the
      // same diagonal and vertex heights as the mesh and walkAt.
      const [fx,fz]=world(0,2.25),floor=base+offset.y
      store.add(solid(offset.x+fx,offset.z+fz,4.5,2.25,yaw,floor-.16,floor,'roof'))
      const [px,pz]=world(0,-4)
      let low=Infinity,high=-Infinity
      for(let x=-4;x<=4;x++)for(let z=-8;z<=0;z++){
        const h=level(x,z)+offset.y
        low=Math.min(low,h);high=Math.max(high,h)
      }
      store.add(solid(offset.x+px,offset.z+pz,4,4,yaw,low-.22,high,'roof',{
        sampleTop(X,Z){
          const [x,z]=local(X-offset.x,Z-offset.z)
          return offset.y+grade(Math.max(-4,Math.min(4,x)),Math.max(-8,Math.min(0,z)))
        }
      }))
      // Keep an already clear pose. Only rebind a conflicting panel,
      // before publishing the new store. Never move the player.
      last=performance.now()
      const player=G.player?.pos
      if(player&&inHeight(player.y-floor)){
        const [x,z]=local(player.x-offset.x,player.z-offset.z),r=G.player.shape?.r??.4
        for(const l of leaves){
          if(clearPose(l,x,z,l.opening,r))continue
          const safe=[0,1,-1].find(t=>clearPose(l,x,z,t,r))
          if(safe!==undefined)l.opening=safe
        }
      }
      for(const leaf of leaves){
        pose(leaf)
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,.043,yaw+leaf.a,
          offset.y+base,offset.y+base+2.85,'smooth',{noGrip:true,sweepRadius:2.3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i)return true
      const y=base??b.base+.085
      if(ground)rocks(tri)
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      for(const face of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])){
        const [a,v,d]=face.map(n=>outline[n])
        tri(point(...a,y),point(...d,y),point(...v,y),'#8d8981')
        tri(point(...a,y+H),point(...v,y+H),point(...d,y+H),white)
      }
      if(ground)for(let x=-4;x<4;x++)for(let z=-8;z<0;z++){
        if(!plaza(x+.5,z+.5))continue
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#aaa194'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group()
      const [ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:2.25,w:9,t:4.5,bottom:-.2,top:H},
        {x:0,z:-.68,w:9,t:1.36,bottom:-.2,top:3.53}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-4.5,4.5,-4.5,0]])
      const geo=new T.BoxGeometry()
      const retire=()=>geo.dispose()
      parent.addEventListener('removed',retire)
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.15,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        rain.delete(root);release?.()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        clear.dispose();frame.dispose();glow.dispose()
      })
      function mesh(owner,x,h,z,w,t,d,mat,key,a=0){
        const item=new T.Mesh(geo,mat)
        item.position.set(x,h,z);item.rotation.y=a;item.scale.set(w,t,d)
        item.userData={componentId:id+'-'+key,glass:mat===clear,lightSource:mat===glow}
        owner.add(item)
        return item
      }
      for(const [n,p] of glass.entries()){
        const pane=mesh(root,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,p.d,clear,'pane-'+n,p.a)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.85}
        if(!n)pane.onBeforeRender=update
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        pose(leaf);root.add(group)
        mesh(group,0,1.42,0,leaf.w,2.84,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.85}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,h,z] of [lights[1],lights[2]]){
        const lamp=new T.PointLight(0xffecd3,11,7,2)
        lamp.position.set(x,h-.06,z);root.add(lamp)
      }
      if(origin){
        const [x,z]=world(seat[0],seat[1])
        const matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        // Keep the prompt and the stand-up pose inside the curtain wall.
        const offset=origin
        addBench(parent,matrix,offset,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-offset.y-y)>.65)return false
          const [u,v]=local(p.x-offset.x,p.z-offset.z)
          return inside(outline,u,v)&&v>=seat[1]-.02&&u> -4.2
        }})
      }
      return true
    }}
}
