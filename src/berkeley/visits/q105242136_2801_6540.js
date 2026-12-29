// map-ref: Q105242136 · UCLA Kaplan Hall (Humanities), 415 Portola Plaza
// https://www.openstreetmap.org/way/422876575  south pair 652165002,
// 9802660299 west of staircase 9802660298. OFM 20261220 14/2801/6540.
// https://slavic.ucla.edu/wp-content/uploads/2024/04/2024-California-Slavic-Graduate-Colloquium-Program-with-updated-Zoom.pdf#page=12
// https://dts.ucla.edu/classroom/kaplan-a65
// https://dts.ucla.edu/sites/default/files/media/images/KAPLAN_A65-Full_Room-320x213.jpg
// https://commons.wikimedia.org/wiki/File:2019_UCLA_Kaplan_Hall_2.jpg
// Event route only. Interior fit, classroom bearing, swings and movable
// seat layout estimated. Leave the separate stair and other wings alone.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'

const id='Q105242136',name='Kaplan Hall',sides=[-1,1]
const stone='#c2ac8d',brick='#94513d',oak='#653525',white='#eeeae0',ink='#282b32',grey='#939897',blue='#213b5b'
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [cx,cz]=frame.position(34.0721,-118.442182)
  const found=[],houses=[]
  const refs=[[0,91.02,107.6],[2,67.77,119.97],[11,83.6,47.75],[18,66.78,22.03],
    [19,106.85,22.03],[20,107.34,107.6],[23,95.97,108.59],[24,94.98,107.6]]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r)continue
    houses.push(h)
    if(r.length!==25||h.rim.length!==1)continue
    const k=r.findIndex((_,k)=>refs.every(([n,a,b])=>{
      const [x,z]=r[(k+n)%25]
      return Math.hypot(x-cx-a,z-cz-b)<.6
    }))
    if(k>=0)found.push({h,r,edge:(k+24)%25})
  }
  if(found.length!==1)return
  const [{h,r,edge}]=found
  if(h.authored||h.protected||h.campusArt||h.profile||h.model||h.part||h.lift||h.tiered||h.residence)return
  const [a,b]=r[edge],[u,v]=r[(edge+1)%25]
  if(Math.abs(b-v)>.01||a-u<3.8)return
  const X=(a+u)/2-.23,Z=b
  const spans=[[-1.65,1.65,-16.65,0],[-24,-1.65,-16.65,-1.2],[-1.52,1.52,0,6]]
  for(const [l,t,n,s] of spans){
    for(const x of [l,t])for(const z of [n,s])if(z<0&&!inside(r,X+x,Z+z))return
    for(const other of houses){
      if(other===h)continue
      const q=other.rim[0]
      // Segment-box clipping catches a long side wing with both endpoints outside.
      for(let i=0;i<q.length;i++){
        const [x,z]=q[i],[u,v]=q[(i+1)%q.length]
        let low=0,high=1
        for(const [a,d,min,max] of [[x,u-x,X+l,X+t],[z,v-z,Z+n,Z+s]]){
          if(!d){if(a<min||a>max)high=-1;continue}
          const s0=(min-a)/d,s1=(max-a)/d
          low=Math.max(low,Math.min(s0,s1));high=Math.min(high,Math.max(s0,s1))
        }
        if(low<=high)return
      }
      for(const x of [l,(l+t)/2,t])for(const z of [n,(n+s)/2,s])
        if(inside(q,X+x,Z+z)&&!other.rim.slice(1).some(o=>inside(o,X+x,Z+z)))return
    }
  }
  const art=visit(X,Z,edge,u-X,a-X,r,spans)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:20,colour:brick,
    shape:'flat',pitched:false,unknown:false})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-X,z-Z)||!!prior?.(x,z)
  }
}

function visit(X,Z,edge,left,right,ring,spans){
  const door={id:id+'-south',primary:true,x:X,z:Z-.17,normal:0,length:2.72,thresholdDepth:spans[2][3]+.17}
  const parts=[],hits=[],obstacles=[],footprints=[],chairs=[],lamps=[],leaves=[]
  const rooms=spans.slice(0,2).map(([x,u,z,v],i)=>({id:i?'A65':'south',name:i?'Kaplan A65':'South entrance',
    x,z,w:u-x,d:v-z,kind:i?'room':'hall',estimated:true}))
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const approach=(x,z)=>z>=0&&z<=6&&Math.abs(x)<=1.52
  const paved=(x,z)=>approach(x,z)||!!locate(x,z)
  const split=-1.65,center=-4.92,half=.74,H=3.34
  const fixed=[],openRows=[]
  function add(x,z,w,d,y,h,col,kind,trim=false){
    if(col)parts.push({x,z,w,d,y,h,col})
    if(!kind)return
    hits.push({x,z,w,d,y,h,trim})
    if(kind==='slab'||y>1.85)return
    const row=[x,y,z,w,h,d]
    fixed.push(row);obstacles.push(row)
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,col=white,trim=false)=>add(x,z,w,d,0,H,col,'partition',trim)
  const fixture=(x,z,w,d,h)=>add(x,z,w,d,0,h,null,'furniture')
  for(const q of rooms){
    const x=q.x+q.w/2,z=q.z+q.d/2
    add(x,z,q.w,q.d,-.21,.21,q.id==='A65'?'#585a5d':stone,'slab')
    add(x,z,q.w,q.d,H,.19,white,'slab')
  }
  wall(-11.175,-16.55,25.65,.2)
  wall(1.55,-8.225,.2,16.45)
  wall(-23.9,-8.825,.2,15.25)
  wall(-12.825,-1.3,22.35,.2)
  for(const k of sides){
    const jamb=center+k*half,end=k<0?-16.45:0
    wall(split,jamb+k*.12,.18,.24,oak,true)
    wall(split,(jamb+k*.24+end)/2,.18,Math.abs(end-jamb)-.24)
  }
  add(split,center,.18,1.48,2.32,H-2.32,oak,'partition',true)
  // Base of the original recessed edge only. No change to the adjacent stairs.
  for(const [l,r] of [[left,-1.36],[1.36,right]])wall((l+r)/2,0,r-l,.24,stone,true)
  add((left+right)/2,0,right-left,.24,2.56,H-2.56,stone,'partition',true)
  add(0,.16,2.9,.12,2.6,.17,oak)
  for(const k of sides){
    add(k*1.46,.16,.18,.13,0,2.6,stone,'partition',true)
    add(k*1.46,.19,.26,.19,2.44,.15,stone)
  }
  // The hinge offset leaves the frame outside the return for every angle.
  function leaf(inner,k,width){
    const size=width-.06
    const rows=Array.from({length:5},()=>[0,0,0,0,inner?2.32:2.56,0])
    const p={inner,k,width,size,rows,t:0}
    leaves.push(p);obstacles.push(...rows)
    const [x,z,a]=pose(p,Math.PI/2)
    openRows.push([x,0,z,size*Math.abs(Math.cos(a))+.08*Math.abs(Math.sin(a)),
      rows[0][4],size*Math.abs(Math.sin(a))+.08*Math.abs(Math.cos(a))])
  }
  function pose(p,a){
    const arm=p.width-p.size/2-(p.inner?0:.004)
    return p.inner?[split-.14-arm*Math.sin(a),center+half-arm*Math.cos(a),Math.PI/2+a]:
      [p.k*(p.width-arm*Math.cos(a)),-.17-arm*Math.sin(a),-p.k*a]
  }
  for(const k of sides)leaf(false,k,1.36)
  leaf(true,1,1.48)
  // Continuous carpet below movable writing chairs. The writing tablet
  // and back share the full occupied envelope of each five-seat bank.
  for(let i=0;i<10;i++)for(const start of [-15,-7.25]){
    const x=-5.82-i*1.86
    fixture(x+.135,start+2,.81,4.8,1.02)
    for(let j=0;j<5;j++){
      const z=start+j
      chairs.push([x,z])
      add(x,z,.52,.55,.405,.075,'#626a74')
      add(x-.236,z,.068,.53,.48,.51,white)
      add(x-.238,z,.075,.37,.99,.045,white)
      add(x,z,.085,.085,.08,.325,ink)
      add(x,z,.50,.44,0,.08,ink)
      add(x+.12,z+.31,.065,.055,.36,.365,ink)
      add(x+.12,z+.16,.075,.35,.33,.075,ink)
      add(x+.325,z+.155,.42,.46,.725,.052,ink)
      add(x+.325,z+.155,.39,.43,.777,.008,'#44474c')
    }
  }
  // Front writing wall, AV cart, projector and clear central presentation aisle.
  for(const z of [-12.85,-9.8,-6.75]){
    // Leave the full 24 cm jamb clear, including the marker tray.
    const a=z-1.495,b=Math.min(z+1.495,center-half-.24),d=b-a,m=(a+b)/2
    add(-1.785,m,.09,d,.86,1.47,grey,'partition')
    add(-1.84,m,.02,d-.08,.92,1.35,'#faf9ee','partition')
    add(-1.91,m,.16,d-.06,.83,.045,ink,'partition')
  }
  fixture(-2.42,-6.58,.83,1.36,1.345)
  add(-2.42,-6.58,.81,1.32,0,1,ink)
  add(-2.42,-6.58,.83,1.36,1,.065,grey)
  add(-2.35,-6.58,.16,.6,1.065,.28,blue)
  add(-1.83,-9.75,.16,4.28,2.67,.17,ink)
  add(-7.3,-9.75,.09,.09,2.97,.37,ink)
  add(-7.3,-9.75,.54,.65,2.72,.25,white)
  for(let n=0;n<8;n++)add(0,-1.9-1.85*n,3,.016,0,.006,'#987c5c')
  for(const x of [-4.4,-9.6,-14.8,-20])for(const z of [-14.2,-10.6,-7,-3.4]){
    add(x,z,3.78,.41,H-.065,.065,ink)
    lamps.push([x,z])
  }
  for(const z of [-2,-7,-12]){
    add(0,z,1.4,.41,H-.065,.065,ink);lamps.push([0,z])
  }
  const review=fixed.concat(openRows)
  const plan={id:'A',floorLabel:'A',building:id,y:0,estimated:true,partial:true,revision:2,
    source:'https://slavic.ucla.edu/wp-content/uploads/2024/04/2024-California-Slavic-Graduate-Colloquium-Program-with-updated-Zoom.pdf#page=12',
    rooms,doors:[[0,-.17,2.72,0],[split-.14,center,0,1.48]],obstacles,footprints,windows:[],furniture:[],
    features:[{id:door.id,name:'Portola Plaza',kind:'exit',x:0,z:-.17,publicEntry:true,outdoors:true,to:[]},
      {id:'presentation',kind:'service',name:'Kaplan A65',x:-3.6,z:-8.9,to:[]}]}
  const plans=[plan]
  let origin,level,ground,last=0,grid
  function sync(p){
    const [x,z,a]=pose(p,p.t),c=Math.cos(a),s=Math.sin(a)
    if(p.group){
      p.group.position.set(x,0,z);p.group.rotation.y=a
    }
    if(p.hit)Object.assign(p.hit,{x:origin.x+X+x,z:origin.z+Z+z,c,s})
    for(let j=0;j<5;j++){
      const row=p.rows[j],d=p.size*(j-2)/5
      row[0]=x+d*c;row[2]=z-d*s
      row[3]=p.size*Math.abs(c)/5+.08*Math.abs(s)
      row[5]=p.size*Math.abs(s)/5+.08*Math.abs(c)
    }
  }
  // Signed clearance from the player's horizontal disc to the complete
  // framed panel, in the same axes used by sync and the collision store.
  function clearance(p,t,x,z,r){
    const [a,b,yaw]=pose(p,t),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=Math.abs((x-a)*c-(z-b)*s)-p.size/2
    const v=Math.abs((x-a)*s+(z-b)*c)-.04
    return Math.hypot(Math.max(0,u),Math.max(0,v))-r
  }
  function occupies(p,y){
    return y<p.rows[0][4]&&y+1.8>0
  }
  function safe(p,goal,x,z,r){
    // Each half interval can move any point by at most R * delta/2.
    // Subdivide until clear. Hold the current pose on any uncertainty.
    const R=Math.hypot(p.width,.04)
    function clear(a,b,depth){
      const mid=(a+b)/2,d=clearance(p,mid,x,z,r)
      if(d<=.002)return false
      if(d>Math.abs(b-a)*R/2+.002)return true
      return depth>0&&clear(a,mid,depth-1)&&clear(mid,b,depth-1)
    }
    return clear(p.t,goal,9)
  }
  function mountAngle(p,ox,oz,y){
    const player=G.player,pos=player?.pos
    if(!pos||!occupies(p,pos.y-y))return
    const x=pos.x-ox,z=pos.z-oz,r=player.shape?.r??.4
    if(clearance(p,p.t,x,z,r)>=0)return
    // A restored guest can straddle the former threshold. Choose the
    // free endpoint before creating the new solid, never relocate them.
    const a=clearance(p,0,x,z,r),b=clearance(p,Math.PI/2,x,z,r)
    p.t=b>a?Math.PI/2:0
  }
  function move(){
    const pos=G.player?.pos
    if(!origin||!pos)return
    const t=performance.now(),step=Math.min(.08,(t-last)/1000)*4.6
    if(step<.002)return
    last=t
    const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
    for(const p of leaves){
      const present=occupies(p,pos.y-origin.y-level)
      const near=present&&(p.inner?
        Math.abs(x-split)<3.55&&Math.abs(z-center)<2.1:Math.abs(x)<2.25&&Math.abs(z)<3.5)
      const goal=Math.min(Math.PI/2,Math.max(0,p.t+(near?step:-step)))
      if(goal===p.t)continue
      if(present&&!safe(p,goal,x,z,G.player.shape?.r??.4))continue
      p.t=goal
      sync(p)
    }
  }
  // Sample every strip along the full approach. Same a-c diagonal as quad.
  const dx=1.52/4
  function surface(x,z){
    const a=Math.min(8,Math.max(0,x/dx+4)),b=Math.min(12,Math.max(0,z*2))
    const i=Math.min(7,Math.floor(a)),j=Math.min(11,Math.floor(b)),u=a-i,v=b-j
    const l=grid[i],r=grid[i+1]
    return l[j]+(r[j]-l[j])*u+(l[j+1]-l[j])*v+Math.min(u,v)*(r[j+1]+l[j]-r[j]-l[j+1])
  }
  return {id,plans,door,entryId:door.id,approach:6,pitch:-.06,paved,
    wall(){},roof(){return null},splitContact:i=>i===edge,
    blockedAt(a,b){
      const x=a-X,z=b-Z
      if(Math.abs(x)>45||Math.abs(z)>100)return false
      move()
      if(hits.some(p=>p.y<1.8&&p.y+p.h>.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      for(const p of leaves){
        const [u,v,t]=pose(p,p.t),c=Math.cos(t),s=Math.sin(t)
        if(Math.abs((x-u)*c-(z-v)*s)<p.size/2&&Math.abs((x-u)*s+(z-v)*c)<.04)return true
      }
      return !paved(x,z)&&inside(ring,a,b)
    },
    walkAt(a,b){
      if(!grid)return
      const x=a-X,z=b-Z
      if(!paved(x,z))return
      move()
      return z>0?surface(x,z):level
    },
    mapAt(a,b,h){
      if(!origin)return
      const x=a-X,z=b-Z,r=locate(x,z),feet=h+ground(door.x,door.z)-level
      if(!r||z>=-.17||feet<-.44||feet>2.8)return
      return {name,plans,id:'A',room:r.name,x,z,planAngle:0,obstacles,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.group?.parent)?review:obstacles}
    },
    interior(b,kit){
      origin=kit.offset;ground=kit.ground
      const {store,solid}=kit
      const xs=Array.from({length:9},(_,i)=>(i-4)*dx)
      level=Math.max(...xs.concat([-1.36,1.36]).map(x=>ground(X+x,Z)))+.10
      grid=xs.map(x=>Array.from({length:13},(_,n)=>{
        const g=ground(X+x,Z+n*.5)+.09
        return n===0?level:Math.max(g,level+(g-level)*n/12)
      }))
      if(!origin||!store)return
      const ox=origin.x+X,oz=origin.z+Z,y=origin.y+level
      const hit=(x,z,w,d,a,t,trim=false)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+t,'smooth',trim?{noGrip:true}:{}))
      for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y,p.y+p.h,p.trim)
      hit((left+right)/2,0,right-left,.24,-10,0,true)
      hit((left+right)/2,0,right-left,.24,H,b.eave-level)
      store.add(solid(ox,oz+3,1.52,3,0,-Infinity,origin.y+Math.max(...grid.flat()),'roof',
        {sampleTop:(a,b)=>origin.y+surface(a-ox,b-oz)}))
      for(const p of leaves){
        mountAngle(p,ox,oz,y)
        const [x,z,t]=pose(p,p.t)
        p.hit=store.add(solid(ox+x,oz+z,p.size/2,.04,t,y,y+p.rows[0][4],'smooth',
          {noGrip:true,sweepRadius:1.7}))
        sync(p)
      }
    },
    drawElevation(b,{i,parent,T,box,quad,top}){
      if(i!==edge||!grid)return false
      b.doors.push({...door,y:level})
      const block=(x,z,w,d,y,h,c)=>box(X+x,level+y+h/2,Z+z,w,h,d,0,c)
      block((left+right)/2,0,right-left,.24,-10,10,stone)
      block((left+right)/2,0,right-left,.24,H,top-level-H,brick)
      for(let n=0;n<4;n++){
        const y=H+.1+n*3.76
        if(y+3.42>top-level)break
        block((left+right)/2,.16,right-left,.16,y,.18,stone)
        for(const k of sides){
          block(.23+k*.73,.15,1.26,.1,y+.62,2.06,stone)
          block(.23+k*.73,.22,1.04,.055,y+.76,1.88,ink)
          for(const j of sides)block(.23+k*.73+j*.232,.26,.416,.03,y+.84,1.7,'#53677b')
          block(.23+k*.73,.285,1.04,.05,y+1.96,.055,stone)
        }
      }
      for(const p of parts)block(p.x,p.z,p.w,p.d,p.y,p.h,p.col)
      function pt(i,j){return [X+(i-4)*dx,grid[i][j],Z+j*.5]}
      for(let i=0;i<8;i++)for(let j=0;j<12;j++)
        quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),(i+j)%3?'#baaf9d':'#b7ac9a')
      const root=new T.Group()
      root.position.set(X,level,Z);parent.add(root)
      const cube=new T.BoxGeometry(),hex=new T.CylinderGeometry(1,1,1,6)
      const wood=new T.MeshStandardMaterial({color:oak}),rail=new T.MeshStandardMaterial({color:grey})
      const clear=new T.MeshStandardMaterial({color:'#a4c3cf',transparent:true,opacity:.27,depthWrite:false,roughness:.15})
      const glow=new T.MeshStandardMaterial({color:0xfff4dc,emissive:0xffecc0,emissiveIntensity:.83})
      const felt=[blue,'#606b7c',white].map(color=>new T.MeshStandardMaterial({color}))
      function form(group,x,y,z,w,h,d,mat,geo=cube){
        const o=new T.Mesh(geo,mat)
        o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o)
        o.userData.glass=mat===clear
        return o
      }
      for(const p of leaves){
        const group=p.group=new T.Group(),h=p.rows[0][4]
        root.add(group)
        const width=p.inner ? .23:p.size-.21
        for(const k of sides)form(group,k*(p.size+width)/4,h/2,0,(p.size-width)/2,h,.08,wood)
        form(group,0,.49,0,width,.98,.08,wood)
        form(group,0,h-.07,0,width,.14,.08,wood)
        form(group,0,(h+.84)/2,0,width,h-1.12,.029,clear).onBeforeRender=move
        for(const k of sides)form(group,0,1.03,k*.031,p.size-.18,.071,.018,rail)
        sync(p)
      }
      for(let i=0;i<13;i++)for(let j=0;j<3;j++){
        const z=-14.8+.89*i+(j%2)*.445
        form(root,-23.76,1.21+j*.77,z,.49,.072,.49,felt[(i+2*j)%3],hex).rotation.z=Math.PI/2
      }
      for(const [x,z] of lamps){
        form(root,x,H-.08,z,x?3.58:1.28,.03,.24,glow)
        if(x&&z!==-10.6&&z!==-7)continue
        const light=new T.PointLight(0xfff1de,x?21:15,7,2)
        light.position.set(x,H-.14,z);light.userData.lightSource=true;root.add(light)
      }
      if(origin)for(const [a,d] of chairs){
        const area={get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-origin.y-level)>.22)return false
          const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
          if(locate(x,z)?.id!=='A65'||Math.abs(z-d)>.42)return false
          const r=player.shape?.r??.40
          if(player.seat?.bench&&Math.abs(x-a)<.29)return true
          return x-a>=.54+r-.01&&x-a<=1.59-r+.01
        }}
        addBench(parent,new T.Matrix4().makeRotationY(Math.PI/2)
          .scale(new T.Vector3(.64/2.78,.48/.52,1)).setPosition(X+a,level,Z+d),origin,area)
      }
      const release=bindVisitSlab(ground,parent,[X,Z,1,0],rooms.map(q=>[q.x,q.x+q.w,-q.z-q.d,-q.z]))
      const covers=G.sys.rainCovers??=new Map()
      const bounds=rooms.map(q=>({x:q.x+q.w/2,z:q.z+q.d/2,w:q.w,t:q.d,bottom:-.21,top:H+.19}))
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,bounds)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        parent.removeEventListener('added',mount)
        root.removeEventListener('removed',retire)
        retire();release?.()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const m of [wood,rail,clear,glow,...felt])m.dispose()
        for(const o of root.children)if(o.isLight)o.dispose?.()
        hex.dispose()
      })
      return true
    }}
}
