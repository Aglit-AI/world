// map-ref: magnes-allston · 2121 Allston Way. UC Berkeley, 5 Oct 2023 p3
// https://magnes.berkeley.edu/wp-content/uploads/2024/01/Magnes-Rental-SpacesFees-10-5-2023.pdf
// https://magnes.berkeley.edu/visit/
// https://digicoll.lib.berkeley.edu/nanna/record/255011/files/bancroftiana_139.pdf#page=5
// OSM contributors via OpenFreeMap 20261220_080001_pt, z14 local 4096.
// Public excerpt. Fit to address projection and south facade. Partitions,
// seating, day finishes, hinge motion and lighting inferred. Closed event,
// loading, research and staff areas. No real collection images reproduced.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
import {hasWalk} from '../../worlds/earth/streets/streetLight.js'

const id='magnes',name='The Magnes Collection of Jewish Art and Life'
const source='https://magnes.berkeley.edu/wp-content/uploads/2024/01/Magnes-Rental-SpacesFees-10-5-2023.pdf#page=3'
const outline=[[1991,1180],[2012,1176],[2011,1160],[2014,1155],[2083,1145],[2090,1227],[1997,1242]]
const bands=[[-2.6,2.6,.45,2.8],[2.6,12.4,0,8.5],[.9,7.15,8.5,23],[-6.65,2.8,23,37]]
const labels=['Vestibule','Lobby','Open Collection','Gallery']
const rooms=bands.map(([a,b,u,v],i)=>({id:id+'-'+i,name:labels[i],kind:i<2?'hall':'room',x:a,z:-v,w:b-a,d:v-u}))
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
    if(!r||Math.hypot(b.x-refs[6][0],b.z-refs[6][1])>100)continue
    near.push(b)
    if(r.length!==7)continue
    const ix=refs.map(([x,z])=>r.findIndex(([u,v])=>Math.hypot(u-x,v-z)<.16))
    if(ix.includes(-1))continue
    const dir=(ix[1]-ix[0]+7)%7
    if((dir===1||dir===6)&&ix.every((n,k)=>n===(ix[0]+dir*k)%7))matches.push({b,cell,ix,dir})
  }
  if(matches.length!==1)return
  const [{b,cell,ix,dir}]=matches
  if(b.protected||b.authored||b.model||b.profile||b.campusArt||b.part||b.lift||b.hidden||b.residence||b.tiered)return
  const [a,t]=b.rim[0][ix[6]],[u,v]=b.rim[0][ix[5]],len=Math.hypot(u-a,v-t)
  const c=(u-a)/len,s=(t-v)/len,angle=Math.atan2(s,c),at=len*4770/8874
  const X=a+c*at,Z=t-s*at,front=dir===1?ix[5]:ix[6]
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
    if(bands.some(band=>intersects(ring,...band)))return
  }
  let edge
  for(const part of data.cells.values())for(const road of part.roads){
    const [x,z,dx,dz,w]=road,[l,d]=local(x,z),along=dx*c-dz*s,out=dx*s+dz*c
    if(!hasWalk(road)||Math.abs(along)<.01||Math.abs(l)>Math.abs(along)/2+.001||Math.abs(out)>.25*Math.abs(along))continue
    const slope=out/along,back=d-l*slope-(w+3.9)*.5*Math.hypot(1,slope)
    if(back>0&&back<8&&(!edge||back<edge.back))edge={back,slope}
  }
  // The mapped parallel path (1872,1263)–(2216,1210) passes 1.03 m out.
  const reach=x=>edge?Math.max(1.2,edge.back+.55+edge.slope*x):1.5
  const path=[world(-1.6,0),world(1.6,0),world(1.6,reach(1.6)),world(-1.6,reach(-1.6))]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>inside(x,z,path)||previous?.(x,z)||false
  const art=museum(world,local,angle,front,host,-at,len-at)
  Object.assign(b,handmade,{name,kind:'museum',anchor:art.door,campusArt:art,shape:'flat',pitched:false,levels:2,unknown:false,colour:'#a24631'})
}

function museum(world,local,angle,front,host,left,right){
  const [X,Z]=world(0,0),[dx,dz]=world(0,-.45)
  // Keep the Allston banner over the door-width approach until the leaves release.
  const releaseDistance=4.2
  const door={id:id+'-allston',primary:true,x:dx,z:dz,normal:angle,length:2,thresholdDepth:releaseDistance}
  const clay='#a44531',steel='#424744',silver='#a9ada9',elm='#be8656',dark='#323539',white='#eee8da',glass='glass'
  const pieces=[],panes=[],fixed=[],blocks=[],footprints=[],leaves=[],lights=[],seats=[]
  const H=4.28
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
    add((a+b)/2,(n+f)/2,-.12,b-a,.24,f-n,'#bdb7aa')
    add((a+b)/2,(n+f)/2,H+.11,b-a,.22,f-n,white,true)
  }
  // Street recess and glazed return into reception.
  side(-2.6,0,2.8)
  across(-2.6,2.6,2.8)
  side(2.6,0,.61,steel)
  side(2.6,2.59,8.5)
  add(2.6,1.6,(H+2.68)/2,.14,H-2.68,1.98,steel,true)
  for(const k of [-1,1]){
    add(1.8*k,.45,1.34,1.6,2.68,.065,glass,true)
    add(1.035*k,.45,1.34,.07,2.68,.14,steel,true)
    add(1.8*k,.45,.12,1.6,.24,.12,silver)
  }
  add(0,.45,(H+2.68)/2,5.2,H-2.68,.15,steel,true)
  add(0,.225,H+.11,5.2,.22,.45,white,true)
  side(12.4,0,8.5)
  across(7.15,12.4,8.5)
  across(.9,2.6,8.5)
  side(.9,8.5,23,elm)
  side(7.15,8.5,23)
  across(2.6,7.15,23)
  across(-6.65,1.3,23,dark)
  add(1.95,23,(H+2.68)/2,1.3,H-2.68,.14,dark,true)
  side(-6.65,23,37,dark)
  side(2.8,23,37,dark)
  across(-6.65,2.8,37,dark)
  // The wall at the front of the lobby includes a full bank of windows.
  across(2.6,4,0,clay)
  across(9,12.4,0,clay)
  add(6.5,0,.4,5,.8,.2,clay,true)
  add(6.5,0,2.02,5,2.44,.06,glass,true)
  add(6.5,0,3.76,5,1.04,.2,clay,true)
  for(let k=0;k<=5;k++)add(4+k,0,2.02,.07,2.44,.14,silver)
  add(6.5,0,2.64,5,.06,.16,steel)
  for(const [a,b] of [[left,-2.6],[12.4,right]])add((a+b)/2,0,H/2,b-a,H,.28,clay,true)
  // Reception and the pair of lobby chairs.
  add(10.65,3.85,.51,1.15,1.02,4.5,elm,true)
  add(10.65,3.85,1.06,1.25,.08,4.6,white,true)
  for(let i=0;i<23;i++)add(10.05,1.72+i*.19,.52,.045,.95,.09,'#865935')
  add(10.65,4,1.28,.08,.36,.08,steel)
  add(10.65,4,1.52,.08,.4,.62,dark)
  for(const d of [4.4,5.65]){
    add(7.85,d,.225,.62,.45,.7,steel,true)
    add(7.85,d,.47,.66,.04,.74,elm,true)
    add(7.58,d,.72,.12,.46,.74,elm,true)
    seats.push([7.85,d])
  }
  // Elm vitrines on the east of the through aisle. The west line of
  // columns leaves a clear lane to the single gallery opening.
  for(const d of [11,13.55,16,18.45,20.9]){
    add(4.7,d,.43,2.34,.86,.62,elm,true)
    add(4.7,d,.9,2.4,.08,.68,steel,true)
    add(4.7,d,1.22,2.36,.56,.65,glass,true)
    for(const k of [-1,0,1]){
      add(4.7+k*.76,d,1,.39,.12,.29,white)
      add(4.7+k*.76,d,1.15,.18+.05*k,.18,.16,k===0?clay:silver)
    }
    for(const k of [-1,1])add(4.7+k*1.16,d,1.22,.031,.56,.68,steel)
  }
  for(const d of [13.55,18.45])add(2.85,d,H/2,.26,H,.26,steel,true)
  for(const d of [25.5,29.8,34.1]){
    add(-2.2,d,.46,2.68,.92,.92,elm,true)
    add(-2.2,d,1.37,2.65,.9,.89,glass,true)
    for(let i=-1;i<=1;i++){
      add(-2.2+i*.8,d,1.02,.49,.2,.43,white)
      add(-2.2+i*.8,d,1.28,.29,.32,.27,steel)
      add(-2.2+i*.8,d,1.48,.4,.08,.36,elm)
    }
    // Original geometric studies in wood frames, no borrowed artwork.
    for(const x of [-6.53,2.68]){
      const k=Math.sign(x)
      add(x,d,1.74,.11,2.22,2.19,elm,true)
      add(x-k*.066,d,1.74,.023,2.09,2.05,white)
      for(let j=0;j<9;j++)add(x-k*.09,d-.8+j*.2,1.74,.024,1.04+.62*Math.sin(d+j*.65),.16,[clay,steel,elm][j%3])
    }
  }
  for(const [x,d] of [[0,1.6],[5.2,4.5],[9.8,4.5],[3.95,11],[3.95,15.9],[3.95,20.8],[-2.2,25.5],[-2.2,29.8],[-2.2,34.1]]){
    const w=x===0?3.5:4.35
    add(x,d,H-.06,w,.12,.14,steel)
    for(const k of [-1,0,1]){
      add(x+k*1.45,d,H-.23,.16,.23,.17,steel)
      add(x+k*1.45,d,H-.36,.17,.04,.18,LANTERN)
    }
    lights.push([x,H-.43,-d])
  }
  // A pivot and signed reach control each contact, glass frame and map row.
  const height=2.64,skin=.038
  function pose(p,t,row){
    const a=p.angle+p.turn*t,c=Math.cos(a),s=Math.sin(a)
    row[0]=p.x+p.dir*p.len*c/2
    row[2]=p.z-p.dir*p.len*s/2
    row[3]=Math.abs(c)*p.len+Math.abs(s)*2*skin
    row[5]=Math.abs(s)*p.len+Math.abs(c)*2*skin
    return a
  }
  function leaf(x,d,dir,len,angle,turn,cx,cd){
    const p={x,z:-d,dir,len,angle,turn,cx,cd,row:[0,0,0,0,height,0],f:0}
    pose(p,0,p.row)
    p.closed=p.row.slice()
    p.open=p.row.slice()
    pose(p,1,p.open)
    leaves.push(p)
  }
  for(const k of [-1,1]){
    leaf(k*.945,.45,-k,.94,0,k*Math.PI/2,0,.45)
    leaf(2.6,1.6-k*.94,k,.935,Math.PI/2,-k*Math.PI/2,2.6,1.6)
  }
  leaf(2.54,23,-1,1.227,0,-Math.PI/2,1.95,23)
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
      return ready?p.open:p.closed
    }))
  }
  const plans=[{id:'1',floorLabel:'1',building:id,revision:1,estimated:true,partial:true,y:0,
    source,rooms,footprints,obstacles:fixed,windows:[],furniture:[],
    features:[{id:door.id,name:'Allston Way',kind:'exit',x:0,z:-.45,publicEntry:true,outdoors:true,to:[]},
      {id:'magnes-reception',name:'Reception',kind:'service',x:9.1,z:-3.55,to:[]}],
    doors:[[0,-.45,2,0],[2.6,-1.6,0,1.98],[4.875,-8.5,4.55,0],[1.95,-23,1.3,0]]}]
  let origin,floor,terrain,last=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z),step=Math.min(100,now-last)/330
    last=now
    for(const p of leaves){
      const target=Math.hypot(x-p.cx,z+p.cd)<(p.f?releaseDistance:3.55)&&Math.abs(pos.y-origin.y-floor)<2.5?1:0
      if(p.f===target)continue
      p.f+=Math.max(-step,Math.min(step,target-p.f))
      const a=pose(p,p.f,p.row)
      if(p.node)p.node.rotation.y=a
      if(p.hit){
        const [u,v]=world(p.row[0],p.row[2])
        Object.assign(p.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+a),s:Math.sin(angle+a)})
      }
    }
  }
  const apron=(x,z)=>Math.abs(x)<=2.6&&z>=-.45&&z<=0
  const entryHeight=(x,z)=>floor+(terrain(...world(x,0))+.082-floor)*(z+.45)/.45
  return {id,door,entryId:door.id,approach:4.5,pitch:-.04,wall(){},roof(){return false},
    tickEntry:update,splitContact:i=>i===front,
    components:[{id:'magnes-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'magnes-track-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffe8ce',control:'always'}}))],
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x<left-5||x>right+5||z>2||z< -45)return false
      update()
      if(blocks.some(p=>p.y-p.h/2<2.4&&Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2))return true
      for(const p of leaves){
        const c=Math.cos(p.angle+p.turn*p.f),s=Math.sin(p.angle+p.turn*p.f),u=x-p.row[0],v=z-p.row[2]
        if(Math.abs(u*c-v*s)<=p.len/2&&Math.abs(u*s+v*c)<=skin)return true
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
      floor=ground(X,Z)+.082
      for(const p of leaves){
        p.hit=null
        p.store=store
      }
      if(!store)return
      function contact(x,z,w,t,y,h,yaw,extra){
        const [a,v]=world(x,z),lo=offset.y+floor+y-h/2
        return store.add(solid(a+offset.x,v+offset.z,w/2,t/2,yaw,lo,lo+h,'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p.x,p.z,p.w,p.t,p.y,p.h,angle)
      for(const p of leaves)p.hit=contact(p.row[0],p.row[2],p.len,skin*2,height/2,height,
        angle+p.angle+p.f*p.turn,{sweepRadius:2.6})
    },
    drawElevation(b,{i,parent,T,box,quad,top,base}){
      if(i!==front)return false
      const y=floor??base+.082
      b.doors.push({...door,y})
      const put=(x,z,h,w,r,t,color)=>{
        const [a,v]=world(x,z)
        box(a,y+h,v,w,r,t,angle,color)
      }
      for(const p of pieces)put(p.x,p.z,p.y,p.w,p.h,p.t,p.col)
      // Allston: red upper field, silver bands and the recessed entrance.
      const crown=top-y
      if(crown>H)put((left+right)/2,0,(crown+H)/2,right-left,crown-H,.3,clay)
      function bay(x,h,w,r){
        put(x,.185,h,w,r,.066,silver)
        put(x,.231,h,w-.16,r-.16,.04,'#516369')
        for(const n of [-1,0,1])put(x+n*w/4,.27,h,.056,r-.15,.046,silver)
        put(x,.27,h+.32,w-.13,.046,.05,silver)
        put(x,.26,h-r/2,w+.12,.11,.27,silver)
      }
      for(const [a,b,count] of [[left,-2.6,5],[12.4,right,2]]){
        const pitch=(b-a)/count
        for(let j=0;j<count;j++)bay(a+(j+.5)*pitch,2.06,pitch*.74,2.43)
      }
      for(let j=0;j<10&&crown>8;j++)bay(left+(j+.5)*(right-left)/10,6.96,(right-left)*.074,1.94)
      if(terrain){
        const pt=(x,z)=>{
          const [a,b]=world(x,z)
          return [a,entryHeight(x,z),b]
        }
        for(let j=0;j<8;j++){
          const a=-2.6+j*.65,b=a+.65
          quad(pt(a,-.45),pt(a,0),pt(b,0),pt(b,-.45),silver)
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xb7d9db,opacity:.19,transparent:true,depthWrite:false,roughness:.21})
      const trim=new T.MeshLambertMaterial({color:steel})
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
        panel(p.len/2,1.32,p.len-.12,2.42,clear)
        for(const x of [.03,p.len-.03])panel(x,1.32,.06,2.64,trim)
        for(const h of [.055,2.585])panel(p.len/2,h,p.len-.12,.11,trim)
        panel(p.len/2,1.06,p.len-.12,.056,trim)
        p.node=node
      }
      const canvas=document.createElement('canvas')
      canvas.width=1024
      canvas.height=128
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#fff2d1'
      ctx.font='bold 99px sans-serif'
      ctx.textAlign='center'
      ctx.fillText('THE MAGNES',512,98,985)
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(6.55,.81),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
      sign.position.set(0,4.91,.171)
      root.add(sign)
      for(const n of [1,4,7]){
        const light=new T.PointLight(0xffe8ce,22,10,2)
        light.position.set(...lights[n])
        root.add(light)
      }
      if(origin)for(const [x,d] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI/2)
        m.scale(new T.Vector3(.68/2.78,.49/.52,1)).setPosition(a,y,v)
        addBench(parent,m,origin,{get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(pos.y-origin.y-y)>.9)return false
          const [u,z]=local(pos.x-origin.x,pos.z-origin.z)
          // Seat centres can round slightly behind the axis after rebasing.
          // The front of the backrest is .21 m behind the cushion centre.
          return locate(u,z)===rooms[1]&&Math.abs(z+d)<.6&&u>=x-.03&&u<x+1.65
        }})
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.24,top:H+.22})))
      const axes=[X,Z,Math.cos(angle),Math.sin(angle)]
      const south=terrain&&bindVisitSlab(terrain,parent,axes,[[-2.6,2.6,0,2.8],bands[1]])
      const north=terrain&&bindVisitSlab(terrain,parent,axes,bands.slice(2))
      mesh.addEventListener('dispose',()=>{
        for(const p of leaves)if(p.node?.parent===root){
          p.node=null
          if(p.store===parent.userData.climb)p.store=p.hit=null
        }
        covers.delete(root)
        south?.()
        north?.()
        geo.dispose()
        clear.dispose()
        trim.dispose()
        sign.geometry.dispose()
        sign.material.dispose()
        map.dispose()
      })
      return true
    }
  }
}
