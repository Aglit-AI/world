// map-ref: much198-seoul-1f · 대한민국역사박물관 · 198 Sejong-daero
// https://www.much.go.kr/resource/templete/manpa/img/layout/floorexhi1.png
// https://www.much.go.kr/webzine/vol56/s09.html
// https://www.much.go.kr/images/common/safe_image.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13970/6344.pbf
// Matched building and museum POI 1419571712. Public central entrance only.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='much198',name='National Museum of Korean Contemporary History'
const source='https://www.much.go.kr/MUCH/contents/M01030100000.do'
const stone='#d2cec6',white='#f1eee8',metal='#555c61',oak='#af8254',ink='#232934'
const signs=[-1,1],apron=18,head=4.65
export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6344)return
  const [cx,cz]=frame.position(37.5739,126.978)
  const marks=[[-28.31,27.64],[-29.26,-32.47],[17.6,-33.89],[-5.59,-19.22],[-5.12,27.17]]
  const matches=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length===1&&marks.every(([u,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.85)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches
  if(b.protected||b.authored||b.model||b.part||b.campusArt||b.profile||b.lift||b.residence||b.detailTier===1)return
  const rim=b.rim[0]
  const front=rim.findIndex(([x,z],n)=>{
    const [u,v]=rim[(n+1)%rim.length]
    return Math.max(x,u)<cx-27&&Math.abs(z-v)>58&&Math.abs(x-u)<2
  })
  if(front<0)return
  let [a,r]=rim[front],[u,v]=rim[(front+1)%rim.length]
  if(r>v){[a,u]=[u,a];[r,v]=[v,r]}
  const span=Math.hypot(u-a,v-r),angle=-Math.atan2(v-r,u-a)
  const c=Math.cos(angle),s=Math.sin(angle),left=-span*.47,right=span+left
  const ox=a-left*c,oz=r+left*s
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const art=lobby({front,left,right,angle,world,local,c,s,ox,oz,ring:rim.map(p=>local(...p))})
  Object.assign(b,handmade,{name,height:34,levels:8,shape:'flat',pitched:false,unknown:false,
    anchor:art.door,campusArt:art,colour:'#d8dbda',tile:'#848b8f'})
  const fits=data.treeFits,old=data.mask?.paving
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
}

function lobby({front,left,right,angle,world,local,c,s,ox,oz,ring}){
  const door={x:ox,z:oz,normal:angle,primary:true,length:2.4,id:id+'-west'}
  const parts=[],hits=[],glass=[],obstacles=[],lights=[],seats=[],leaves=[]
  const plan={building:id,id:'1F',floorLabel:'1F',y:0,revision:1,source,partial:true,estimated:true,
    rooms:[{id:'lobby',name:'Lobby',kind:'hall',x:-9,z:-13,w:28,d:13}],
    doors:[[0,0,2.4,0],[0,-3.3,2.4,0]],windows:[],furniture:[],footprints:[],obstacles,
    mapOrigin:'generated-collision',features:[
      {id:door.id,x:0,z:0,name:'Sejong-daero',kind:'exit',publicEntry:true,outdoors:true,to:[]},
      {id:id+'-desk',x:0,z:-9.1,name:'Information',kind:'counter',to:[]},
      {id:id+'-rest',x:13,z:-4.4,name:'Visitor rest area',kind:'seat',to:[]},
      {id:id+'-lockers',x:-7.15,z:-7,name:'Lockers',kind:'locker',to:[]}]}
  const plans=[plan],bakes=new WeakMap()
  function add(x,z,w,t,lo,hi,col,solid=false){
    const p={x,z,w,t,lo,hi,col}
    if(col==='glass')glass.push(p)
    else if(col)parts.push(p)
    if(!solid)return
    hits.push(p)
    if(lo>=2.1||hi<=0)return
    const a=Math.max(-9,x-w/2),b=Math.min(19,x+w/2)
    const u=Math.max(-13,z-t/2),v=Math.min(0,z+t/2)
    if(a>=b||u>=v)return
    obstacles.push([(a+b)/2,lo,(u+v)/2,b-a,hi-lo,v-u])
    plan.footprints.push({kind:hi>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
  }
  add(5,-6.5,28,13,-.34,0,stone,true)
  add(5,-6.5,28,13,head,head+.24,white,true)
  for(const x of [-8.9,18.9])add(x,-6.5,.2,13,0,head,white,true)
  add(5,-12.9,27.6,.2,0,head,white,true)
  for(const [a,b] of [[left,-9],[19,right]])add((a+b)/2,0,b-a,.34,-1,head,stone,true)
  // Fixed screens and tracks are on separate planes. Each moving pair
  // runs on the inward side of its own bank of sidelights.
  for(const z of [0,-3.3]){
    const end=z===0?null:3.25
    for(const k of signs){
      const out=end??(k<0?9:19),count=Math.ceil((out-1.2)/1.85),pitch=(out-1.2)/count
      for(let j=0;j<count;j++){
        const x=k*(1.2+(j+.5)*pitch)
        add(x,z,pitch,.034,.13,3.04,'glass',true)
        add(k*(1.24+j*pitch),z,.08,.105,0,3.04,metal,true)
        add(x,z,pitch,.08,0,.13,metal,true)
        add(x,z,pitch,.04,1.02,1.06,white)
      }
      const row=[k*.6,0,z-.14,1.2,2.8,.056]
      leaves.push({k,z:z-.14,row})
    }
    add(0,z-.14,5.35,.16,2.8,3.04,metal,true)
    add(z===0?5:0,z,z===0?28:6.5,.22,3.04,head,white,true)
  }
  for(const k of signs){
    add(k*3.25,-1.65,.04,3.3,0,head,'glass',true)
    for(const z of [-.05,-1.65,-3.25])add(k*3.25,z,.105,.1,0,head,metal,true)
    add(k*3.25,-1.65,.08,3.3,0,.13,metal,true)
  }
  // Matte white desk with low end, flanking digital panels and oak reveal.
  add(.3,-10.85,5.8,1.1,0,.94,white,true)
  add(.3,-10.85,5.9,1.16,.94,1.01,oak,true)
  add(-3.22,-10.85,1.24,1.1,0,.75,white,true)
  add(.3,-10.29,5.72,.02,.07,.15,metal)
  for(const x of [-1.3,1.35]){
    add(x,-11,.32,.22,1.01,1.16,metal)
    add(x,-11,.64,.08,1.16,1.52,ink)
  }
  for(const k of signs){
    const x=k*4.65
    add(x,-11.18,1.24,.26,0,2.92,ink,true)
    add(x,-11.035,1.1,.03,.45,2.78,k<0?'#34637b':'#a65c48')
    for(let j=0;j<5;j++)add(x-.1,-11.012,.78-.09*j,.014,2.43-j*.14,2.46-j*.14,white)
    add(x,-11.01,.88,.014,.65,1.39,'#ddc897')
  }
  // Two rows of locker fronts in the central hall.
  add(-8.49,-7,.62,5.72,0,2.06,metal,true)
  for(let j=0;j<13;j++)for(let k=0;k<2;k++){
    const z=-9.64+j*.44,y=.08+k*.98
    add(-8.165,z,.03,.425,y,y+.966,white)
    add(-8.14,z+.14,.02,.052,y+.43,y+.6,ink)
  }
  // Shared floor-relative placements for the south waiting area.
  for(const x of [9.4,13,16.6]){
    const z=-6.45
    seats.push([x,z])
    add(x,z,2.78,.57,.35,.52,'#b0977c',true)
    add(x,z,2.66,.5,0,.35,oak,true)
    add(x,z-.325,2.78,.08,.35,.93,'#927860',true)
  }
  for(const x of [7.55,11.2,14.8,18.38]){
    add(x,-6.45,.55,.6,0,.61,oak,true)
    add(x,-6.45,.57,.62,.61,.65,white,true)
  }
  for(let j=0;j<29;j++)add(7.1+j*.4,-12.75,.16,.09,.05,head,oak)
  for(let j=-8;j<19;j++)add(j,-6.5,.009,12.8,0,.003,'#aaa6a0')
  for(let j=1;j<13;j++)add(5,-j,27.6,.009,0,.002,'#aaa6a0')
  for(const x of [-6,0,6,12,17])for(const z of [-2,-6,-10]){
    add(x,z,2.15,.16,head-.055,head,LANTERN)
    lights.push([x,head-.17,z])
  }
  const opened=obstacles.concat(leaves.map(({k,z})=>[k*1.93,0,z,1.2,2.8,.056]))
  for(const l of leaves)obstacles.push(l.row)
  const reviewObstacles=()=>leaves.every(l=>l.hit&&l.mesh?.parent)?opened:obstacles
  let active,last=0
  function sync(l){
    if(l.mesh)l.mesh.position.x=l.row[0]
    if(l.hit&&active?.offset){
      const [x,z]=world(l.row[0],l.z)
      l.hit.x=x+active.offset.x
      l.hit.z=z+active.offset.z
    }
  }
  function update(){
    const p=G.player?.pos,o=active?.offset
    if(!p||!o)return
    const now=performance.now()
    if(now-last<5)return
    const step=Math.min(.1,(now-last)/1000)*4.8
    last=now
    const [x,z]=local(p.x-o.x,p.z-o.z)
    for(const l of leaves){
      const near=Math.abs(x)<3&&Math.abs(z-l.z)<3.6&&Math.abs(p.y-o.y-active.base)<2.8
      const delta=l.k*(near?1.93:.6)-l.row[0]
      if(!delta)continue
      l.row[0]+=Math.max(-step,Math.min(delta,step))
      sync(l)
    }
  }
  const indoor=(x,z)=>x>=-9&&x<=19&&z<=0&&z>=-13
  // End beyond the camera at the original 18 m approach. Return
  // to terrain across the side margins, clear of the glazing track.
  const half=9,end=apron+4,stride=2*half+1
  const path=(x,z)=>Math.abs(x)<=half&&z>=0&&z<=end
  function inside(x,z){
    let ok=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))ok=!ok
    }
    return ok
  }
  // Keep each bake's grade vertices with the triangles drawn from them.
  function paving(base,ground){
    const heights=new Float64Array(stride*(end+1))
    for(let z=0;z<=end;z++)for(let x=-half;x<=half;x++){
      const side=Math.max(0,(Math.abs(x)-4)/(half-4))
      const along=Math.max(0,(z-1)/(end-1))
      const mix=along+(1-along)*side*side
      heights[z*stride+x+half]=base+mix*(ground(...world(x,z))+.012-base)
    }
    return heights
  }
  function level({heights},x,z){
    // district.quad uses the diagonal (0,0) to (1,1).
    const i=Math.min(half-1,Math.floor(x)),j=Math.min(end-1,Math.floor(z))
    const k=j*stride+i+half,u=x-i,v=z-j
    return heights[k]*(1-Math.max(u,v))+heights[k+stride+1]*Math.min(u,v)
      +(u>v?heights[k+1]*(u-v):heights[k+stride]*(v-u))
  }
  const bounds=[world(-9,0),world(19,0),world(-9,-13),world(19,-13)]
  const X=bounds.map(p=>p[0]),Z=bounds.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...X)-.1,maxX:Math.max(...X)+.1,
    minZ:Math.min(...Z)-.1,maxZ:Math.max(...Z)+.1}
  return {id,name,door,plans,entryId:door.id,approach:apron,pitch:-.07,floorMapBounds,
    wall(){},roof(){return false},splitContact:n=>n===front,
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:id+'-strip-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,
        floorId:'1F',color:'#fff1df',control:'always',groupId:id}}))],
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      return x>=-9-r&&x<=19+r&&z>=-13-r&&z<=r||Math.abs(x)<=half+r&&z>=-r&&z<=end+r
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<left-1||x>right+1||z>1||z< -49)return false
      update()
      if(hits.some(p=>p.hi>0&&p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2))return true
      if(leaves.some(l=>Math.abs(x-l.row[0])<.6&&Math.abs(z-l.z)<.028))return true
      if(Math.abs(x)<1.2&&Math.abs(z)<=1e-8)return false
      return !indoor(x,z)&&inside(x,z)
    },
    walkAt(px,pz){
      if(!active)return
      const [x,z]=local(px,pz)
      if(!indoor(x,z)&&!path(x,z))return
      update()
      return z<=0?active.base:level(active,x,z)
    },
    mapAt(px,pz,y){
      if(!active)return
      const [x,z]=local(px,pz)
      if(!indoor(x,z)||z>=-.14||Math.abs(y+active.ground(ox,oz)-active.base)>2.2)return
      update()
      return {name,plans,id:'1F',room:'Lobby',x,z,outline:true,planAngle:-angle,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,solid,offset}){
      const base=ground(ox,oz)+.12
      const bake={ground,offset,base,heights:paving(base,ground)}
      bakes.set(b,bake)
      if(!store){if(!active)active=bake;return}
      active=bake
      function hit(x,z,w,t,lo,hi,moving=false){
        const [u,v]=world(x,z),y=offset.y+base
        return store.add(solid(u+offset.x,v+offset.z,w/2,t/2,angle,y+lo,y+hi,
          moving?'smooth':'wall',moving?{noGrip:true,sweepRadius:2.7}:{noGrip:true}))
      }
      for(const p of hits)hit(p.x,p.z,p.w,p.t,p.lo,p.hi)
      hit((left+right)/2,0,right-left,.24,head,34)
      hit(0,1.6,12,3.2,4.02,4.34)
      for(const l of leaves){
        l.hit=hit(l.row[0],l.z,1.2,.056,0,2.8,true)
        sync(l)
      }
    },
    drawElevation(b,{i,box,quad,parent,T,top,signs:labels}){
      if(i!==front)return false
      const bake=bakes.get(b),base=bake?.base??b.base+.12
      const draw=(x,z,w,t,lo,hi,col)=>{
        const [u,v]=world(x,z)
        box(u,base+(lo+hi)/2,v,w,hi-lo,t,angle,col)
      }
      b.doors.push({...door,y:base})
      for(const p of parts)draw(p.x,p.z,p.w,p.t,p.lo,p.hi,p.col)
      const width=right-left,mid=(left+right)/2
      const high=top-base
      if(high>head){
        draw(mid,0,width,.24,head,high,'#d9dfdf')
        const pitch=(high-head)/7
        for(let k=0;k<7;k++){
          const y=head+k*pitch
          draw(mid,0,width,.28,y+.21*pitch,y+.72*pitch,'#90a4ae')
          for(let j=0;j<4;j++)draw(mid,.18,width,.11,y+(.24+j*.14)*pitch,y+(.26+j*.14)*pitch,white)
        }
        for(let j=1;j<32;j++)draw(left+j*width/32,.15,.052,.066,head,high,white)
      }
      draw(0,1.6,12,3.2,4.06,4.34,metal)
      draw(0,1.6,11.8,3.16,4.02,4.06,white)
      const [a,d]=world(0,3.23)
      labels.push({name:'대한민국역사박물관',theme:{tint:white},engraved:true,plaque:base+4.2,
        letterHeight:.2,projection:.02,front:{a,c:d,nx:s,nz:c,l:9}})
      if(bake){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,level(bake,x,z),v]}
        for(let j=0;j<end;j++)for(let x=-half;x<half;x++){
          quad(pt(x,j),pt(x,j+1),pt(x+1,j+1),pt(x+1,j),(j+x)%2?'#bbbcb9':'#b7b8b5')
        }
        // Close the exposed foundation below the fixed sidelights where
        // lateral grade falls below the lobby slab. Never span the doors.
        for(const k of signs)for(let i=4;i<half;i++){
          const lo=Math.min(level(bake,k*i,0),level(bake,k*(i+1),0))-base
          if(lo<-.34)draw(k*(i+.5),-.09,1,.18,lo-.025,-.34,stone)
        }
        if(bake.offset)for(const [x,z] of seats){
          const [u,v]=world(x,z)
          const origin=bake.offset
          const matrix=new T.Matrix4().makeRotationY(angle).setPosition(u,base,v)
          addBench(parent,matrix,origin,{get inside(){
            const pos=G.player?.pos
            if(!pos||active!==bake||!parent.parent)return false
            const [px,pz]=local(pos.x-origin.x,pos.z-origin.z)
            const dy=pos.y-origin.y-base,reach=pz-z
            if(!indoor(px,pz)||Math.abs(px-x)>1.22)return false
            // Retain the seat line across streaming. Ordinary entry comes
            // from the clear aisle, preserving the native saved stand point.
            if(Math.abs(reach)<.035)return Math.abs(dy)<.58
            return Math.abs(dy)<.18&&reach>=.69&&reach<=1.5
          }})
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const release=bake&&bindVisitSlab(bake.ground,parent,[ox,oz,c,s],[[-9,19,0,13],[-half,half,-end,0]])
      const covers=G.sys.rainCovers??=new Map()
      const volumes=[{x:5,z:-6.5,w:28,t:13,bottom:-.34,top:head+.24},
        {x:0,z:1.6,w:12,t:3.2,bottom:-.08,top:4.34}]
      const mount=()=>{if(root.parent===parent&&parent.parent)covers.set(root,volumes)}
      const retire=()=>covers.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      const geo=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0xb8dcde,transparent:true,opacity:.21,roughness:.14,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:0x525e62})
      const windows=new T.InstancedMesh(geo,pane,glass.length)
      glass.forEach((p,n)=>windows.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.hi-p.lo,p.t)
        .setPosition(p.x,(p.hi+p.lo)/2,p.z)))
      windows.userData.lightSource=false
      windows.onBeforeRender=update
      root.add(windows)
      for(const l of leaves){
        const group=new T.Group()
        group.position.set(l.row[0],0,l.z)
        root.add(group)
        if(active===bake)l.mesh=group
        for(const [x,y,w,h,mat] of [[0,1.4,1.2,2.8,pane],[-l.k*.573,1.4,.054,2.8,frame],
          [0,.065,1.2,.13,frame],[0,2.75,1.2,.1,frame],[0,1.04,1.2,.035,frame]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===pane ? .028 : .056)
          group.add(mesh)
        }
      }
      for(const n of [1,3,5,7,10,13]){
        const lamp=new T.PointLight(0xfff0dc,18,8.5,2)
        lamp.position.set(...lights[n])
        root.add(lamp)
      }
      windows.addEventListener('dispose',()=>{
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        release?.()
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        if(bake&&active===bake){
          for(const l of leaves)l.hit=null
          active=null
        }
        geo.dispose();pane.dispose();frame.dispose()
      })
      return true
    }}
}
