// map-ref: semoca-info-1f · Q97205213 · 서울공예박물관 안내동
// https://craftmuseum.seoul.go.kr/common/imageShow/FI_20250724143430455088
// https://craftmuseum.seoul.go.kr/preview/floor_guide
// https://world.seoul.go.kr/wp-content/uploads/2021/12/SeMoCA-3.png
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13971/6344.pbf
// Court path 735508600 terminates on the south edge of 13600813422.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {t} from '../../../../i18n.js'
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='semoca-info',name='Seoul Museum of Craft Art · Information Building'
const source='https://craftmuseum.seoul.go.kr/preview/floor_guide'
const stone='#d2cec6',white='#f1eee8',metal='#555c61',oak='#af8254',ink='#232934'
const signs=[-1,1],apron=14,head=4.65
export function apply(data,frame,key,i,j){
  if(i!==13971||j!==6344)return
  const [cx,cz]=frame.position(37.57661,126.98337)
  const marks=[[-34.01,2.27],[30.36,-21.39],[34.14,-10.98],[-30.22,12.21]]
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
    return Math.hypot(u-x,v-z)>65&&(z+v)/2>cz-2
  })
  if(front<0)return
  let [a,r]=rim[front],[u,v]=rim[(front+1)%rim.length]
  if(a>u){[a,u]=[u,a];[r,v]=[v,r]}
  const span=Math.hypot(u-a,v-r),angle=-Math.atan2(v-r,u-a)
  const c=Math.cos(angle),s=Math.sin(angle),left=-((cx-10.82-a)*c-(cz+5.11-r)*s),right=span+left
  const ox=a-left*c,oz=r+left*s
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const art=lobby({front,left,right,angle,world,local,c,s,ox,oz,ring:rim.map(p=>local(...p))})
  Object.assign(b,handmade,{name,shape:'flat',pitched:false,unknown:false,
    anchor:art.door,campusArt:art})
  const fits=data.treeFits,old=data.mask?.paving
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
}

function lobby({front,left,right,angle,world,local,c,s,ox,oz,ring}){
  const door={x:ox,z:oz,normal:angle,primary:true,length:2.4,id:id+'-court'}
  const parts=[],hits=[],glass=[],obstacles=[],lights=[],seats=[],leaves=[]
  const hall=t('semoca.hall','Information hall')
  const plan={building:id,id:'1F',floorLabel:'1F',y:0,revision:3,source,partial:true,estimated:true,
    rooms:[{id:'info',name:hall,kind:'hall',x:-11,z:-10,w:18,d:10}],
    doors:[[0,0,2.4,0]],windows:[],furniture:[],footprints:[],obstacles,
    mapOrigin:'generated-collision',features:[
      {id:door.id,x:0,z:0,name:t('semoca.court','Courtyard · For storage and accessible toilets use Exhibition Building 3 entrance'),kind:'exit',publicEntry:true,outdoors:true,to:[]},
      {id:id+'-desk',x:-6.48,z:-2.2,name:t('semoca.loans','Information · Wheelchair and stroller loans'),kind:'service',to:[]},
      {id:id+'-shop',x:1,z:-7.7,name:t('semoca.shop','Museum shop'),kind:'shop',to:[]},
      {id:id+'-cafe',x:3.8,z:-3.65,name:t('semoca.cafe','Museum café'),kind:'cafe',to:[]}]}
  const plans=[plan],bakes=new WeakMap()
  function add(x,z,w,t,lo,hi,col,solid=false){
    const p={x,z,w,t,lo,hi,col}
    if(col==='glass')glass.push(p)
    else if(col)parts.push(p)
    if(!solid)return
    hits.push(p)
    if(lo>=2.1||hi<=0)return
    const a=Math.max(-11,x-w/2),b=Math.min(7,x+w/2)
    const u=Math.max(-10,z-t/2),v=Math.min(0,z+t/2)
    if(a>=b||u>=v)return
    obstacles.push([(a+b)/2,lo,(u+v)/2,b-a,hi-lo,v-u])
    plan.footprints.push({kind:hi>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
  }
  add(-2,-5,18,10,-.34,0,stone,true)
  add(-2,-5,18,10,head,head+.24,white,true)
  for(const x of [-10.9,6.9])add(x,-5,.2,10,0,head,white,true)
  add(-2,-9.9,17.6,.2,0,head,white,true)
  for(const [a,b] of [[left,-11],[7,right]]){
    add((a+b)/2,0,b-a,.24,-1,head,'#eadfca',true)
    for(let x=a+1.5;x<b-1;x+=3){
      add(x,.14,2.25,.04,.85,3.8,'#73848a')
      add(x,.18,.08,.06,.85,3.8,white)
      add(x,.18,2.38,.12,.76,.85,white)
    }
  }
  // Clear opening in the courtyard glazing, inset rail behind fixed panes.
  {
    const z=0
    for(const k of signs){
      const out=k<0?10.8:6.8,count=Math.ceil((out-1.2)/1.85),pitch=(out-1.2)/count
      for(let j=0;j<count;j++){
        const x=k*(1.2+(j+.5)*pitch)
        // Reveal ends at the side wall. Exclude the actual mullion from
        // each pane, both in the plan and in the courtyard sightline.
        const clear=pitch-.08, centre=x+k*.04
        plan.windows.push([centre,z,clear,0])
        add(centre,z,clear,.034,.13,3.04,'glass',true)
        add(k*(1.24+j*pitch),z,.08,.105,0,3.04,metal,true)
        add(x,z,pitch,.08,0,.13,metal,true)
        add(x,z,pitch,.04,1.02,1.06,white)
      }
      const row=[k*.6,0,z-.14,1.2,2.8,.056]
      leaves.push({k,z:z-.14,row})
    }
    add(0,z-.14,5.35,.16,2.8,3.04,metal,true)
    add(-2,0,18,.1,3.04,3.24,metal,true)
    add(-2,0,17.6,.04,3.24,head,'glass',true)
    for(let i=-10;i<=6;i++)add(i,0,.045,.09,3.24,head,metal)
  }
  // Stone information counter and the low accessible end face the court hall.
  add(-8.1,-4.35,1.02,3.18,0,1.02,'#5f5952',true)
  add(-8.1,-4.35,1.09,3.23,1.02,1.09,'#b3a48d',true)
  add(-8.1,-2.2,1,1.12,.72,.77,oak,true)
  add(-8.54,-2.2,.12,1.12,0,.72,oak,true)
  add(-8.04,-1.7,.88,.12,0,.72,oak,true)
  for(const z of [-5.2,-3.8]){
    add(-8.12,z,.22,.26,1.09,1.24,metal)
    add(-8.12,z,.06,.56,1.24,1.56,ink)
  }
  add(-10.66,-4.4,.22,3.55,.12,3.26,'#302f2c',true)
  for(let j=0;j<14;j++)add(-10.52,-5.99+j*.24,.06,.036,.12,3.26,oak)
  // https://craftmuseum.seoul.go.kr/preview/facilities — loans at information.
  // Representative equipment staged at the staff end. One footprint per frame.
  const wheels=[]
  for(const buggy of [false,true]){
    const x=-8.12,z=buggy ? -7.82:-6.76
    const cloth=buggy ? '#557c79':'#344967'
    const half=buggy ? .25:.31, rear=buggy ? .115:.3
    add(x,z,1.04,2*half+.048,0,buggy ? 1.06:.96,null,true)
    add(x,z,.46,.44,.43,.49,cloth)
    add(x-.21,z,.04,.44,.49,.87,cloth)
    add(x+.32,z,.2,.36,.145,.18,ink)
    if(buggy){
      add(x-.05,z,.42,.47,1,1.06,cloth)
      add(x-.24,z,.04,.47,.73,1,cloth)
      add(x-.465,z,.045,.48,.93,.97,ink)
    }
    for(const k of signs){
      const side=z+k*.22
      add(x-.23,side,.04,.04,.32,.94,metal)
      add(x-.365,side,.23,.04,.9,.96,ink)
      add(x,side,.5,.036,.32,.36,metal)
      add(x+.23,side,.04,.04,.16,.68,metal)
      add(x,side,.48,.05,.64,.69,ink)
      for(const [dx,r] of [[-.2,rear],[.39,.09]]){
        wheels.push([x+dx,r,z+k*half])
        add(x+dx,z+k*half,.04,.04,r,.34,metal)
        add(x+dx,z+k*(half+.22)/2,.035,half-.22,.32,.36,metal)
        add(x+dx,z+k*half,1.86*r,.012,r-.008,r+.008,metal)
        add(x+dx,z+k*half,.016,.012,.07*r,1.93*r,metal)
        add(x+dx,z+k*half,.056,.044,r-.028,r+.028,metal)
      }
      add(x+.31,side,.16,.035,.32,.36,metal)
      add(x+.32,z+k*.18,.036,.08,.18,.32,metal)
    }
  }
  // Gallery shop. A short glass return and oak cases flank the open aisle.
  add(-3.35,-8.48,.05,2.64,0,head,'glass',true)
  add(-2.58,-7.16,1.59,.05,0,head,'glass',true)
  add(4.35,-7.15,4.9,.05,0,head,'glass',true)
  for(const x of [-3.35,-1.8,1.9,4.3,6.74])add(x,-7.15,.075,.08,0,head,metal,true)
  // https://craftmuseum.seoul.go.kr/images/eng/page/img_1_2_1f_info_detail03.jpg
  // Shop studies, not collection records. Shelf coordinates drive the pottery.
  const ceramics=[]
  const glazes=['#9cada0','#fbf6e5','#376283','#b86644']
  for(let i=0;i<4;i++){
    const x=-1.95+2.41*i
    add(x,-9.43,2.32,.68,0,.84,oak,true)
    for(const y of [.84,1.41,1.98]){
      add(x,-9.43,2.32,.68,y,y+.055,white,true)
      for(let j=0;j<4;j++){
        const u=x-.84+j*.56
        const style=(i+j+Math.round((y-.84)/.57))%3
        ceramics.push([style,u,y+.055,-9.38,glazes[(i+j)%4]])
      }
    }
    for(const k of signs)add(x+k*1.13,-9.43,.04,.66,.84,2.04,oak,true)
  }
  // Court café. Broad opening between the front and rear returns.
  add(2.2,-1.27,.06,2.54,0,head,'glass',true)
  add(2.2,-5.96,.06,2.38,0,head,'glass',true)
  for(const z of [-2.54,-4.77])add(2.2,z,.085,.085,0,head,metal,true)
  add(4.52,-5.96,3.65,.94,0,.96,oak,true)
  add(4.52,-5.96,3.76,1,.96,1.03,stone,true)
  add(5.56,-5.96,.81,.62,1.03,1.53,metal)
  for(let i=0;i<5;i++)add(3.04+i*.21,-5.85,.12,.12,1.03,1.17,white)
  // Backless timber bench faces inward from the courtyard window.
  seats.push([4.58,-.89])
  add(4.58,-.89,2.78,.57,.4,.52,oak,true)
  for(const k of signs)add(4.58+k*1.12,-.89,.13,.49,0,.4,metal,true)
  for(const x of [2.79,6.38]){
    add(x,-1.14,.44,.44,0,.035,metal,true)
    add(x,-1.14,.075,.075,.035,.59,metal,true)
    add(x,-1.14,.58,.58,.59,.65,'#d6bb90',true)
    add(x,-1.14,.185,.185,.65,.664,white)
    ceramics.push([2,x,.664,-1.14,white])
  }
  // Slat joints stay inside the bench top. Keep one continuous seat contact.
  for(let i=-2;i<=2;i++)add(4.58,-.89+i*.094,2.75,.006,.52,.521,'#765537')
  for(let j=-10;j<7;j++)add(j,-5,.008,9.6,0,.002,'#9f9c96')
  for(const x of [-9,-6,-3,0,3,6])for(const z of [-1.6,-4.7,-8.4]){
    add(x,z,2.25,.07,head-.055,head,LANTERN)
    lights.push([x,head-.17,z])
  }
  // Keep the café and shop returns conspicuous against the clear glass.
  for(const z of [-1.27,-5.96])add(2.2,z,.07,z===-1.27?2.54:2.38,1.03,1.07,oak)
  add(4.35,-7.15,4.9,.075,1.03,1.07,oak)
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
      // Keep the leaf in its pocket while the crossing is occupied.
      const delta=l.k*(near?1.93:.6)-l.row[0]
      if(!delta)continue
      l.row[0]+=Math.max(-step,Math.min(delta,step))
      sync(l)
    }
  }
  const indoor=(x,z)=>x>=-11&&x<=7&&z<=0&&z>=-10
  const path=(x,z)=>Math.abs(x)<=3&&z>=0&&z<=apron
  function inside(x,z){
    let ok=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))ok=!ok
    }
    return ok
  }
  function paving(base,ground){
    const y=[]
    for(let j=0;j<=apron;j++)for(let i=-3;i<=3;i++){
      const grade=ground(...world(i,j))+.012
      const blend=Math.max(Math.max(0,j-1)/(apron-1),Math.max(0,Math.abs(i)-2))
      y.push(base+(grade-base)*blend)
    }
    return y
  }
  function level({heights:y},x,z){
    const i=Math.min(2,Math.floor(x)),j=Math.min(apron-1,Math.floor(z))
    const k=7*j+i+3,u=x-i,v=z-j
    return y[k]*(1-Math.max(u,v))+y[k+8]*Math.min(u,v)+(u>v?y[k+1]*(u-v):y[k+7]*(v-u))
  }
  const bounds=[world(-11,0),world(7,0),world(-11,-10),world(7,-10)]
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
      return x>=-11-r&&x<=7+r&&z>=-10-r&&z<=r||Math.abs(x)<=3+r&&z>=-r&&z<=apron+r
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<left-1||x>right+1||z>1||z< -49)return false
      update()
      if(hits.some(p=>p.hi>0&&p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2))return true
      if(leaves.some(l=>Math.abs(x-l.row[0])<.6&&Math.abs(z-l.z)<.028))return true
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
      return {name,plans,id:'1F',room:hall,x,z,outline:true,planAngle:-angle,obstacles,reviewObstacles}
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
          moving?'smooth':'wall',moving?{noGrip:true,sweepRadius:2.7}:z===0&&Math.abs(Math.abs(x)-1.24)<.001?{noGrip:true}:{}))
      }
      for(const p of hits)hit(p.x,p.z,p.w,p.t,p.lo,p.hi)
      hit((left+right)/2,0,right-left,.24,head,b.height-.12)
      const p=G.player?.pos
      if(p){
        const [x,z]=local(p.x-offset.x,p.z-offset.z)
        if(Math.abs(x)<3&&Math.abs(z+.14)<3.6&&Math.abs(p.y-offset.y-base)<2.8)
          for(const l of leaves)l.row[0]=l.k*1.93
      }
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
        draw(mid,0,width,.24,head,high,'#ede2cf')
        const pitch=(high-head)/3
        for(let j=0;j<3;j++)for(let x=left+1.5;x<right-1.1;x+=3){
          const y=head+j*pitch+.22*pitch
          draw(x,.14,2.24,.04,y,y+.47*pitch,'#8699a0')
          draw(x,.18,.075,.05,y,y+.47*pitch,white)
          draw(x,.18,2.38,.14,y-.11,y,white)
        }
      }
      const [a,d]=world(0,.11)
      labels.push({name:'SeMoCA',theme:{tint:ink},engraved:true,plaque:base+3.81,
        letterHeight:.35,projection:.02,front:{a,c:d,nx:s,nz:c,l:4}})
      if(bake){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,level(bake,x,z),v]}
        for(let j=0;j<apron;j++)for(let x=-3;x<3;x++){
          quad(pt(x,j),pt(x,j+1),pt(x+1,j+1),pt(x+1,j),(j+x)%2?'#bbbcb9':'#b7b8b5')
        }
        if(bake.offset)for(const [x,z] of seats){
          const [u,v]=world(x,z)
          const origin=bake.offset
          const matrix=new T.Matrix4().makeRotationY(angle+Math.PI).setPosition(u,base,v)
          addBench(parent,matrix,origin,{get inside(){
            const pos=G.player?.pos
            if(!pos||active!==bake||!parent.parent)return false
            const [px,pz]=local(pos.x-origin.x,pos.z-origin.z)
            const dy=pos.y-origin.y-base,reach=z-pz
            if(!indoor(px,pz)||Math.abs(px-x)>1.03)return false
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
      const release=bake&&bindVisitSlab(bake.ground,parent,[ox,oz,c,s],[[-11,7,0,10],[-3,3,-apron,0]])
      const covers=G.sys.rainCovers??=new Map()
      const volumes=[{x:-2,z:-5,w:18,t:10,bottom:-.34,top:head+.24}]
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
      // Revolve the foot, lip and inside surface in one profile per form.
      const profiles=[
        [[0,0],[.068,0],[.068,.02],[.128,.083],[.154,.145],[.145,.154],[.12,.098],[.06,.026],[0,.026]],
        [[0,0],[.058,0],[.058,.018],[.111,.08],[.123,.156],[.09,.225],[.042,.26],[.042,.314],[.032,.314],[.032,.259],[0,.22]],
        [[0,0],[.041,0],[.041,.008],[.057,.018],[.066,.104],[.059,.104],[.05,.025],[0,.018]]
      ]
      const glaze=new T.MeshStandardMaterial({roughness:.29})
      const ware=profiles.map((profile,index)=>{
        const shape=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),20)
        const items=ceramics.filter(([style])=>style===index)
        const batch=new T.InstancedMesh(shape,glaze,items.length)
        items.forEach(([,x,y,z,color],i)=>{
          batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z))
          batch.setColorAt(i,new T.Color(color))
        })
        batch.receiveShadow=true
        root.add(batch)
        return batch
      })
      const tire=new T.TorusGeometry(.93,.07,6,24)
      const rims=new T.InstancedMesh(tire,frame,wheels.length)
      wheels.forEach(([x,r,z],n)=>rims.setMatrixAt(n,new T.Matrix4().makeScale(r,r,.26).setPosition(x,r,z)))
      root.add(rims)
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
      for(const n of [1,4,7,9,11,13,16]){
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
        for(const batch of ware){batch.dispose();batch.geometry.dispose()}
        glaze.dispose()
        rims.dispose();tire.dispose()
        geo.dispose();pane.dispose();frame.dispose()
      })
      return true
    }}
}
