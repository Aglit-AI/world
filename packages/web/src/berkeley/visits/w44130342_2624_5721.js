// map-ref: OSM way 44130342 · Frederick & Nelson / Nordstrom · 500 Pine, Seattle
// https://www.seattle.gov/Documents/Departments/Neighborhoods/HistoricPreservation/Landmarks/RelatedDocuments/frederick-nelson-designation.pdf p1–2
// https://www.gly.com/projects/nordstrom-seattle-exterior-renovation
// https://www.nordstrom.com/store-details/united-states/wa/seattle/nordstrom-downtown-seattle
// OFM 20261220. Entrance nodes 12980831075, 12980831073. Ebar 2561809370.
// Only level 1 circulation. Sales furniture and door travel estimated. Upper
// slabs show through real apertures, no invented upper or private destinations.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const id='w44130342',name='Nordstrom Downtown Seattle'
const stone='#dfd3bc',frameColor='#635c50',bronze='#302d2a',milk='#f6f0e5',oak='#ab754d'
const sides=[-1,1],half=1.05
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const refs=[[1359,2528],[1520,2429],[1420,2267],[1259,2366]]
  const points=refs.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue
    const pins=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.6))
    if(pins.every(Boolean))hits.push({h,pins})
  }
  if(hits.length!==1)return
  const [{h,pins}]=hits
  if(h.authored||h.protected||h.campusArt||h.model||h.part||h.lift||h.profile||h.tiered||h.residence)return
  const [[X,Z],[U,V],[A,B]]=pins,W=Math.hypot(U-X,V-Z),c=(U-X)/W,s=(Z-V)/W
  const angle=Math.atan2(s,c),D=-(A-X)*s-(B-Z)*c
  if(W<74||W>79||D<74||D>79)return
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const [px]=local(...frame.position(47.6119452,-122.3361837))
  const [,ez]=local(...frame.position(47.6123218,-122.3357136))
  if(Math.abs(px-24.14)>1||Math.abs(ez+16.93)>1)return
  const art=shop(world,local,angle,W,D,px,ez,X,Z)
  Object.assign(h,handmade,{name,levels:10,height:37,shape:'flat',pitched:false,
    colour:stone,tile:'#ada89f',unknown:false,campusArt:art,anchor:art.door})
  // This tile already owns the host. Keep subsequent fillOutlines out
  // of this footprint only, never mask its adjacent Medical Dental block.
  ;(data.artFootprints??=[]).push((u,v)=>{
    const [x,z]=local(u,v)
    return x>.25&&x<W-.25&&z<-.25&&z>.25-D
  })
}

function shop(world,local,angle,W,D,px,ez,X,Z){
  const inside=(x,z)=>x>=0&&x<=W&&z<=0&&z>=-D
  const faces=[
    {w:W,at:(u,v)=>[u,v],rot:0,t:px,key:'pine',label:'Pine Street'},
    {w:D,at:(u,v)=>[W+v,-u],rot:Math.PI/2,t:-ez,key:'sixth',label:'Sixth Avenue'},
    {w:D,at:(u,v)=>[-v,u-D],rot:-Math.PI/2}
  ]
  const rendered=new WeakSet()
  const plan={building:id,id:'1',floorLabel:'1',revision:1,partial:true,estimated:true,y:0,
    source:'https://www.nordstrom.com/store-details/united-states/wa/seattle/nordstrom-downtown-seattle',
    rooms:[{id:'store',name:'Sales floor',kind:'room',x:0,z:-D,w:W,d:D,color:'#e2d9cb'}],
    footprints:[],furniture:[],windows:[],features:[],doors:[]}
  const plans=[plan],fixed=[],pieces=[],leaves=[],doors=[],seats=[],obstacles=[],lights=[]
  let floor,offset,ground,parentRef,last=0
  function put(x,y,z,w,h,d,col){pieces.push([x,y,z,w,h,d,col])}
  function contact(x,z,w,d,h,display=true){
    const row=[x,0,z,w,h,d]
    fixed.push(row);obstacles.push(row)
    if(display)plan.footprints.push({kind:'furniture',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  contact(W/2,-D,W,.24,37,false)
  const entries=faces.slice(0,2)
  for(const f of faces){
    f.split=f.t?[[0,f.t-half],[f.t+half,f.w]]:[[0,f.w]]
    for(const [lo,hi] of f.split)contact(...f.at((lo+hi)/2,0),f.rot?.22:hi-lo,f.rot?hi-lo:.22,37,false)
    if(!f.t)continue
    f.uv=(x,z)=>f.rot?[-z-f.t,x-W]:[x-f.t,z]
    const [x,z]=f.at(f.t,0),[u,v]=world(x,z),key=id+'-'+f.key
    plan.doors.push([x,z,f.rot?0:2*half,f.rot?2*half:0])
    plan.features.push({id:key,name:f.label,x,z,kind:'exit',to:[],publicEntry:true,outdoors:true})
    doors.push({id:key,x:u,z:v,normal:angle+f.rot,length:2*half,width:2*half,primary:!f.rot,gallery:true})
    for(const side of sides){
      const row=[0,0,0,half,2.55,.07]
      obstacles.push(row);leaves.push({f,side,row,p:0})
    }
  }
  // GLY Sixth elevation, Ebar street glazing, wood counter, pastry vitrine,
  // upper menu boards and window seating. Keep both entry axes unobstructed.
  const ex=W-6.1
  contact(ex,-11.6,1.12,5.4,1.22)
  put(ex,.48,-11.6,1.12,.96,5.4,oak)
  put(ex,.995,-11.6,1.18,.07,5.45,milk)
  for(let i=0;i<19;i++)put(ex+.566,.49,-14.12+i*.28,.012,.84,.016,'#795239')
  for(const z of [-13.5,-12.7,-11.9]){
    put(ex,1.24,z,.57,.45,.58,frameColor)
    put(ex+.265,1.35,z,.18,.09,.43,bronze)
    put(ex+.32,1.12,z,.11,.16,.11,milk)
  }
  contact(ex-1.96,-11.6,.48,5.4,2.94)
  put(ex-1.96,1.47,-11.6,.48,2.94,5.4,oak)
  for(let n=0;n<4;n++){
    const z=-13.53+1.28*n
    put(ex-1.70,2.25,z,.055,.89,1.21,milk)
    for(let j=0;j<6;j++)put(ex-1.667,2.52-j*.11,z,.012,.023,j%2?.69:.93,frameColor)
  }
  for(let i=0;i<3;i++){
    const z=-9.5-i*1.87,x=W-1.45
    contact(x,z,.62,.62,.74)
    put(x,.715,z,.62,.05,.62,oak);put(x,.35,z,.08,.7,.08,bronze)
    contact(x-1,z,.56,.53,.47)
    put(x-1,.42,z,.56,.10,.53,bronze)
    for(const a of sides)put(x-1+a*.215,.185,z,.045,.37,.42,frameColor)
    seats.push([x-1,z])
  }
  plan.features.push({id:id+'-ebar',kind:'service',name:'Ebar',x:ex+1.6,z:-12,to:[]})
  // Freestanding display islands only. Movable accessory displays on
  // the uninterrupted terrazzo plane, not partitioned tenant suites.
  const stands=[]
  function island(x,z,n){
    stands.push([x,z])
    contact(x,z,3.6,1.18,1.16)
    put(x,.41,z,3.6,.82,1.18,n%2?oak:'#d3c6b1')
    put(x,.845,z,3.64,.05,1.2,milk)
    for(const a of sides)for(const b of sides)put(x+a*1.75,1.03,z+b*.55,.035,.32,.035,bronze)
    for(let k=0;k<5;k++){
      const X=x-1.32+k*.66,col=[bronze,'#b06242','#b2a391','#85424a','#596362'][(k+n)%5]
      put(X,.979,z,.39,.212,.18,col)
      for(const side of sides)put(X+side*.095,1.11,z,.02,.07,.025,col)
      put(X,1.145,z,.2,.018,.025,col)
    }
  }
  for(const [x,z] of [[12,-9],[18,-9],[30,-7],[36,-7],[43,-7],[49,-7],[57,-9],[63,-9],
    [14,-23],[20,-23],[31,-25],[37,-25],[54,-22],[60,-22],[66,-22]])island(x,z,stands.length)
  // Floor fixtures farther from the street are much less certain. Leave
  // open circulation between the perimeter and the central display rails.
  for(const x of [12,32,52,65])for(const z of [-37,-54,-66]){
    contact(x,z,4,.9,1.65)
    put(x,.09,z,4,.18,.9,oak)
    for(const a of sides)put(x+a*1.94,.89,z,.05,1.53,.05,frameColor)
    put(x,1.63,z,3.9,.045,.045,frameColor)
    for(let j=0;j<12;j++){
      const u=x-1.7+j*.3,h=.85+.2*Math.sin(j)
      put(u,1.43-h/2,z,.22,h,.52,[bronze,stone,'#7a6560','#80797a'][Math.floor(j/3)])
      put(u,1.5,z,.025,.22,.025,frameColor)
    }
  }
  // Lit merchandise plinths at the corner, viewed through the glass
  // from both streets. No display backboard or concealed room.
  for(const [x,z] of [[W-3,-1.52],[W-1.52,-4.85],[7,-1.52],[40,-1.52],[58,-1.52]]){
    contact(x,z,2.26,1.12,1.91)
    put(x,.22,z,2.26,.44,1.12,milk)
    for(const a of sides){
      const t=x+a*.51
      put(t,.79,z,.048,.7,.048,frameColor)
      put(t,1.36,z,.46,.8,.24,a===1?oak:milk)
      put(t,1.8,z,.18,.12,.18,frameColor)
      for(const side of sides)put(t+side*.28,1.4,z,.10,.63,.18,a===1?oak:milk)
    }
  }
  for(const x of [7,19,32,47,61,70])for(const z of [-5,-17,-34,-52,-68])lights.push([x,4.24,z])
  // Both paths descend from the same store datum to local sidewalk grade.
  const onRamp=(u,v)=>Math.abs(u)<=2.3&&v>=0&&v<=4
  function rise(f,u,v){
    const a=(u+2.3)/.575,b=v*2,i=Math.min(7,Math.max(0,Math.floor(a))),j=Math.min(7,Math.max(0,Math.floor(b)))
    const x=Math.max(0,Math.min(1,a-i)),z=Math.max(0,Math.min(1,b-j)),p=f.grid[j],q=f.grid[j+1]
    return p[i]*(1-Math.max(x,z))+p[i+1]*Math.max(x-z,0)+q[i]*Math.max(z-x,0)+q[i+1]*Math.min(x,z)
  }
  function pose(l,p){
    const a=p*Math.PI/2,r=l.f.rot+l.side*a
    const [x,z]=l.f.at(l.f.t+l.side*half*(1-Math.cos(a)/2),half*Math.sin(a)/2)
    const w=half*Math.abs(Math.cos(r))+.07*Math.abs(Math.sin(r))
    const d=half*Math.abs(Math.sin(r))+.07*Math.abs(Math.cos(r))
    return {x,z,r,row:[x,0,z,w,2.55,d]}
  }
  function place(l,p){
    const q=pose(l,p);l.p=p;l.row.splice(0,6,...q.row)
    if(l.mesh){l.mesh.position.set(q.x,0,q.z);l.mesh.rotation.y=q.r}
    if(l.hit){
      const [x,z]=world(q.x,q.z)
      Object.assign(l.hit,{x:x+offset.x,z:z+offset.z,c:Math.cos(angle+q.r),s:Math.sin(angle+q.r)})
    }
  }
  function tick(reset=false){
    if(!offset||!G.player?.pos)return
    const player=G.player,pos=player.pos,[x,z]=local(pos.x-offset.x,pos.z-offset.z)
    const y=pos.y-offset.y-floor,active=y<2.55&&y> -1.85
    const now=performance.now(),dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now
    if(inside(x,z)&&y>-.35&&y<4.4)G.env.indoors=true
    for(const l of leaves){
      const [u,v]=l.f.uv(x,z),r=(player.shape?.r??.4)+.036,h=half-l.side*u
      const target=active&&Math.abs(u)<2.4&&Math.abs(v)<3.6?1:0
      function safe(a,b){
        if(!active)return true
        const lo=Math.min(a,b)*Math.PI/2,hi=Math.max(a,b)*Math.PI/2,t=Math.atan2(v,h)
        if(t>=lo&&t<=hi&&Math.hypot(h,v)<=half+r)return false
        for(const q of [lo,hi]){
          const c=Math.cos(q),s=Math.sin(q),m=Math.max(0,Math.min(half,h*c+v*s))
          if(Math.hypot(h-m*c,v-m*s)<=r)return false
        }
        return true
      }
      if(reset){place(l,[target,l.p,1-target].find(q=>safe(q,q))??l.p);continue}
      if(l.p!==target&&safe(l.p,target))place(l,l.p+Math.sign(target-l.p)*Math.min(Math.abs(target-l.p),dt*3))
    }
  }
  return {id,door:doors[0],entryId:doors[0].id,approach:3.6,pitch:-.08,wall(){},splitContact:()=>true,
    tickEntry:()=>tick(),components:[{id:'frontage',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'sales-'+i,lightSource:true,glass:false,light:{kind:'lamp',position,color:'#fff1d7',floorId:'1',control:'always',groupId:id}}))],
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(x<-.3||x>W+1.4||z< -D-.3||z>1.4)return false
      if(fixed.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2))return true
      return leaves.some(l=>{
        const q=pose(l,l.p),a=x-q.x,b=z-q.z,c=Math.cos(q.r),s=Math.sin(q.r)
        return Math.abs(a*c-b*s)<half/2&&Math.abs(a*s+b*c)<.035
      })
    },
    walkAt(u,v){
      if(!ground)return
      const [x,z]=local(u,v)
      if(inside(x,z))return floor
      for(const f of entries){const [a,b]=f.uv(x,z);if(onRamp(a,b))return rise(f,a,b)}
    },
    mapAt(u,v,y){
      if(!ground)return
      const [x,z]=local(u,v),h=y+ground(doors[0].x,doors[0].z)-floor
      if(!inside(x,z)||h<-.45||h>4.4)return
      return {id:'1',name,plans,room:'Sales floor',x,z,planAngle:-angle,obstacles,outline:true,
        reviewObstacles:()=>fixed.concat(leaves.map(l=>pose(l,1).row))}
    },
    interior(b,k){
      ground=k.ground;offset=k.offset;parentRef=k.parent
      floor=Math.max(...doors.map(d=>ground(d.x,d.z)))+.105
      for(const l of leaves){l.hit=l.mesh=null;place(l,0)}
      tick(true)
      b.doors.push(...doors.map(d=>({...d,y:floor})))
      bindVisitSlab(ground,k.parent,[X,Z,Math.cos(angle),Math.sin(angle)],[[0,W,0,D]])
      function hit(x,y,z,w,h,d,type='smooth',a=0,extra={noGrip:true}){
        if(!k.store)return
        const [u,v]=world(x,z),q=k.solid(u+offset.x,v+offset.z,w/2,d/2,angle+a,offset.y+floor+y,offset.y+floor+y+h,type,extra)
        const out=k.store.add(q)
        return out&&Number.isFinite(out.x)?out:q
      }
      hit(W/2,-.26,-D/2,W,.26,D,'roof')
      hit(W/2,4.48,-D/2,W,.21,D,'roof')
      for(const p of fixed)hit(...p)
      for(const l of leaves){
        const q=pose(l,l.p)
        l.hit=hit(q.x,0,q.z,half,2.55,.07,'smooth',q.r,{noGrip:true,sweepRadius:1.55})
      }
      for(const f of entries){
        const [hx,hz]=f.at(f.t,0)
        hit(hx,2.55,hz,f.rot?.22:2*half,1.95,f.rot?2*half:.22)
        const point=(i,j)=>{
          const [x,z]=world(...f.at(f.t-2.3+i*.575,j*.5))
          return [x,f.grid[j][i],z]
        }
        f.grid=Array.from({length:9},(_,j)=>Array.from({length:9},(_,i)=>{
          const [u,v]=world(...f.at(f.t-2.3+i*.575,j*.5))
          const y=ground(u,v)+(j===8?.082:.10)
          return j?Math.max(y,floor+(y-floor)*j/8):floor
        }))
        for(let i=0;i<8;i++)for(let j=0;j<8;j++){
          const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
          k.tri(a,d,c,'#cfcac1');k.tri(a,c,b,'#cfcac1')
        }
        const [x,z]=f.at(f.t,2),ys=f.grid.flat()
        hit(x,Math.min(...ys)-floor-.18,z,4.6,Math.max(...ys)-Math.min(...ys)+.18,4,'roof',f.rot,{
          sampleTop:(u,v)=>offset.y+rise(f,...f.uv(...local(u-offset.x,v-offset.z)))})
      }
    },
    drawElevation(b,{parent,T,box,top}){
      if(rendered.has(parent))return true
      rendered.add(parent)
      const mounted=parentRef===parent&&!!offset,Y=floor??b.base+.105,H=top-Y,step=(H-4.7)/9
      const root=new T.Group()
      root.rotation.y=angle;root.position.set(X,Y,Z);parent.add(root)
      const assets=[],panes=[],lamps=[]
      function mat(color,extra={}){
        const q=new T.MeshStandardMaterial({color,...extra});assets.push(q);return q
      }
      const glass=mat('#a3c3cb',{side:T.DoubleSide,transparent:true,opacity:.24,roughness:.19,depthWrite:false})
      glass.forceSinglePass=true
      const metal=mat(bronze,{metalness:.35}),lit=mat('#fff5e2',{emissive:'#ffecc8',emissiveIntensity:1.1})
      const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
      assets.push(cube,plane)
      function part(group,g,m,x,y,z,w,h,d=1){
        const mesh=new T.Mesh(g,m)
        mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh);return mesh
      }
      function block(x,y,z,w,h,d,color,r=0){
        const [u,v]=world(x,z)
        box(u,Y+y,v,w,h,d,angle+r,color)
      }
      function sheet(x,y,z,w,h,r=0,flat=false){
        const q=new T.Matrix4().makeRotationY(r)
        if(flat)q.multiply(new T.Matrix4().makeRotationX(-Math.PI/2))
        panes.push(q.scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
      }
      function textPanel(text,x,y,z,w,h,r,vertical){
        const canvas=document.createElement('canvas')
        canvas.width=vertical?96:512;canvas.height=vertical?1024:96
        const g=canvas.getContext('2d')
        g.fillStyle='#202025';g.fillRect(0,0,canvas.width,canvas.height)
        g.fillStyle='#fffbf2';g.font='60px sans-serif';g.textAlign='center'
        if(vertical)Array.from(text).forEach((t,i)=>g.fillText(t,48,80+i*108))
        else g.fillText(text,256,70,480)
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;assets.push(map)
        part(root,plane,mat('#ffffff',{map}),x,y,z,w,h).rotation.y=r
      }
      // Continuous concrete edge between each pair of window storeys.
      block(W/2,-.135,-D/2,W,.25,D,'#b6aba0')
      const canvas=document.createElement('canvas');canvas.width=canvas.height=256
      const ctx=canvas.getContext('2d');ctx.fillStyle='#e1dcd2';ctx.fillRect(0,0,256,256)
      for(let n=0;n<4400;n++){
        ctx.fillStyle=['#c8c0b4','#efebe3','#c4b8ab'][n%3]
        ctx.fillRect(n*47.71%256,n*n*11.37%256,1.3,1.45)
      }
      const chips=new T.CanvasTexture(canvas);chips.colorSpace=T.SRGBColorSpace
      chips.wrapS=chips.wrapT=T.RepeatWrapping;chips.repeat.set(24,24);assets.push(chips)
      part(root,plane,mat('#ffffff',{map:chips,roughness:.42}),W/2,0,-D/2,W,D).rotation.x=-Math.PI/2
      for(let n=0;n<9;n++)block(W/2,4.59+n*step,-D/2,W-.32,.22,D-.32,milk)
      block(W/2,(H-3)/2,-D,W,H+3,.22,stone)
      for(const f of faces){
        const L=f.w,bay=L/10
        function band(u,y,w,h,d,col,v=0){
          const [x,z]=f.at(u,v)
          block(x,y,z,w,h,d,col,f.rot)
        }
        function pane(u,y,w,h){
          const [x,z]=f.at(u,0)
          sheet(x,y,z,w,h,f.rot)
        }
        band(L/2,-1.6,L,3.2,.22,frameColor)
        band(L/2,4.11,L,1.18,.22,stone)
        band(L/2,4.58,L,.16,.38,stone)
        // The 1952 closed end bays carry relief panels rather than windows.
        for(const u of [bay/2,L-bay/2]){
          band(u,(H+4.7)/2,bay,H-4.7,.26,stone)
          for(const a of sides)band(u+a*(bay/2-.46),(H+4.7)/2,.095,H-6,.12,'#c7b79d',.15)
        }
        for(let j=1;j<=9;j++){
          const u=j*bay
          band(u,(H+4.7)/2,1.24,H-4.7,.55,stone)
          for(const a of sides)band(u+a*.42,(H+4.7)/2,.12,H-5,.11,milk,.285)
        }
        for(let j=1;j<=8;j++){
          const u=(j+.5)*bay,pitch=(bay-1.24)/3
          for(let n=0;n<9;n++){
            const y=4.7+n*step,head=n===8?1.05:.61,h=step-.39-head
            band(u,y+.195,bay-1.24,.39,.23,stone)
            band(u,y+step-head/2,bay-1.24,head,.23,stone)
            for(let k=-1;k<=1;k++){
              const a=u+k*pitch
              pane(a,y+.39+h/2,pitch-.19,h)
              band(a,y+.39+h*.72,pitch-.19,.064,.12,frameColor)
              for(const side of sides)band(a+side*(pitch/2-.0475),y+.39+h/2,.095,h,.22,stone)
            }
          }
        }
        for(const [lo,hi] of f.split){
          const stops=[lo]
          for(let n=1;n<10;n++)if(n*bay>lo+1.2&&n*bay<hi-1.2)stops.push(n*bay)
          stops.push(hi)
          for(let n=1;n<stops.length;n++){
            const a=stops[n-1],b=stops[n],w=b-a,u=(a+b)/2
            for(const side of sides)band(u+side*(w/2-.215),1.76,.43,3.52,.25,stone)
            band(u,.18,w-.86,.36,.22,bronze)
            band(u,3.39,w-.86,.26,.22,bronze)
            const count=Math.ceil((w-.86)/2.22),p=(w-.86)/count
            for(let k=0;k<count;k++){
              const t=a+.43+p*(k+.5)
              pane(t,1.81,p-.055,2.9)
              for(const sign of sides)band(t+sign*(p/2-.01375),1.81,.0275,2.9,.105,frameColor)
            }
          }
        }
        if(f.t){
          band(f.t,2.63,2*half,.16,.21,bronze)
          pane(f.t,3.115,2*half,.81)
          const [x,z]=f.at(f.t,.121)
          textPanel('NORDSTROM',x,4.08,z,4.7,.76,f.rot,false)
        }
        // Laminated canopy bays with transverse strip lighting.
        for(let n=0;n<30;n++){
          const p=L/30,t=(n+.5)*p
          const [x,z]=f.at(t,1.49)
          sheet(x,3.73,z,p-.1,2.72,f.rot,true)
          band(t-p/2,3.71,.10,.17,2.85,frameColor,1.52)
          const [a,b]=f.at(t-p/2,1.54)
          part(root,cube,lit,a,3.615,b,.052,.02,2.35).rotation.y=f.rot
        }
        band(L/2,3.71,L,.18,.12,bronze,2.91)
        const end=f.key==='pine'?L-bay:bay
        band(end,9.58,.84,8.62,.17,bronze,.38)
        textPanel('NORDSTROM',...labelAt(f,end),.76,8.42,f.rot,true)
      }
      function labelAt(f,t){const [x,z]=f.at(t,.472);return [x,9.58,z]}
      for(const p of pieces)block(...p)
      for(const [x,z] of stands){
        sheet(x,1.19,z,3.56,1.08,0,true)
        for(const a of sides){
          sheet(x,1.03,z+a*.55,3.46,.30)
          sheet(x+1.75*a,1.03,z,1.06,.30,Math.PI/2)
        }
      }
      for(const [x,y,z] of lights){
        block(x,y+.14,z,4.5,.2,.21,bronze)
        part(root,cube,lit,x,y+.024,z,4.32,.032,.16)
      }
      for(let i=0;i<3;i++){
        const z=-9.31-.64*i
        block(ex,1.045,z,.84,.03,.56,frameColor)
        for(let n=0;n<4;n++)block(ex-.28+n*.18,1.118,z,.14,.10,.27,'#c99253')
      }
      for(const t of sides)sheet(ex,1.21,-9.98+t*1.03,1.04,.36)
      sheet(ex,1.39,-9.98,1.04,2.06,0,true)
      sheet(ex+.52,1.21,-9.98,2.06,.36,Math.PI/2)
      block(ex+.98,2.82,-11.42,.06,.52,2.3,bronze)
      for(const t of [-1,1])block(ex+.98,3.78,-11.42+t*.93,.025,1.4,.025,bronze)
      textPanel('EBAR',ex+1.015,2.82,-11.42,2.25,.48,Math.PI/2,false)
      const skin=new T.InstancedMesh(plane,glass,panes.length)
      panes.forEach((p,i)=>skin.setMatrixAt(i,p));root.add(skin)
      for(const l of leaves){
        const group=l.mesh=new T.Group();root.add(group)
        for(const a of sides){
          part(group,cube,metal,a*(half/2-.043),1.275,0,.086,2.55,.07)
          part(group,cube,metal,0,1.275+a*1.21,0,half-.172,.13,.07)
        }
        part(group,plane,glass,0,1.275,0,half-.172,2.29)
        place(l,l.p)
      }
      if(mounted){
        for(const [x,z] of seats){
          const [a,b]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2)
            .scale(new T.Vector3(.53/2.78,.47/.52,1)).setPosition(a,Y,b),offset,{get inside(){
              const p=G.player?.pos
              if(!p||!offset)return false
              const [u,v]=local(p.x-offset.x,p.z-offset.z)
              if(G.player.seat?.bench)return Math.abs(u-x)<.31&&Math.abs(v-z)<.29&&Math.abs(p.y-offset.y-Y)<.8
              return Math.abs(p.y-offset.y-Y)<.17&&Math.abs(u-x)<.51&&Math.abs(v-z)>.67&&Math.abs(v-z)<.925
            }})
        }
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:W/2,z:-D/2,w:W,t:D,bottom:-.22,top:4.48}])
        for(const i of [5,6,11,16,21,25,26]){
          const lamp=new T.PointLight(0xffedd8,25,12,2)
          lamp.position.set(...lights[i]);lamps.push(lamp);root.add(lamp)
        }
        parent.addEventListener('removed',function clear(){
          parent.removeEventListener('removed',clear);covers.delete(root)
          if(parentRef===parent){offset=parentRef=ground=null;for(const l of leaves)l.hit=l.mesh=null}
        })
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        for(const obj of assets)obj.dispose()
        for(const lamp of lamps)lamp.dispose?.()
        skin.dispose()
      })
      return true
    }}
}
