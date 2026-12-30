// map-ref: castlegr · Castle Green, 99 S Raymond Ave, Pasadena. Tour ground floor.
// https://castlegreen.com/wp-content/uploads/2020/05/cg-floorplan-02.pdf
// Main floor p1, PDF created 2020-05-03. North is right. Raymond gate,
// veranda steps, paired vestibule openings, lobby, alcove and elevator side.
// https://castlegreen.com/events/castle-tour/  Scheduled access only.
// https://castlegreen.com/wp-content/uploads/2019/11/home-hero.jpg
// https://castlegreen.com/wp-content/uploads/2020/01/2884b-1024x683.jpg
// https://castlegreen.com/wp-content/uploads/2020/01/2870-1024x683.jpg
// Photo dates uncertain. Estimate sheet fit, gate axis, flight, fittings,
// leaf automation, display illumination and finish. No apartment entry.
// No Dayton vendor entry, lifts, other event rooms or upper level routes.
import {G,C} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='castlegr',name='Castle Green',signs=[-1,1]
const cream='#f3dec2',stone='#bc9679',oak='#6f3625',dark='#39251e',
  brass='#c58f43',olive='#657047',wine='#872f35',marble='#f4e9d8'
// OpenFreeMap 20261220_080001_pt. Every corner, including the two
// stepped party lines. Leave the elevated bridge and both towers alone.
const outlines=[
 [[3618,3997],[3637,3997],[3637,3995],[3650,3995],[3650,4041],[3637,4041],[3637,4040],[3633,4040],[3633,4044],[3619,4044]],
 [[3642,4041],[3650,4041],[3651,4064],[3642,4063]],
 [[3642,4041],[3642,4063],[3636,4067],[3635,4076],[3633,4076],[3633,4071],[3630,4065],[3625,4063],[3619,4063],[3619,4044],[3633,4044],[3633,4040]],
 [[3650,4036],[3660,4036],[3660,4067],[3654,4067],[3651,4064]],
 [[3650,4013],[3659,4013],[3660,4036],[3650,4036]]
]
export function apply(data,frame,key,i,j){
  if(i!==2814||j!==6536)return
  const unit=frame.span/4096,ox=(i+3650/4096-frame.ox)*frame.span,oz=(j+4041/4096-frame.oz)*frame.span
  const houses=Array.from(data.cells.values()).flatMap(c=>c.houses)
  const parts=[]
  for(const outline of outlines){
    const matches=houses.filter(h=>{
      if(h.lift||h.rim.length!==1)return false
      const ring=h.rim[0]
      if(ring.length!==outline.length)return false
      const start=ring.findIndex(([x,z])=>Math.hypot(x-ox-(outline[0][0]-3650)*unit,z-oz-(outline[0][1]-4041)*unit)<.08)
      return start>=0&&outline.every(([u,v],n)=>{
        const [x,z]=ring[(start+n)%ring.length]
        return Math.hypot(x-ox-(u-3650)*unit,z-oz-(v-4041)*unit)<.08
      })
    })
    if(matches.length!==1)return
    const h=matches[0]
    if(h.protected||h.authored||h.model||h.profile||h.campusArt||h.part||h.residence||h.tiered)return
    parts.push(h)
  }
  const site=build(ox,oz,unit)
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>site.paved(x-ox,z-oz)||!!prior?.(x,z)
  parts.forEach((h,n)=>{
    const ring=h.rim[0],cuts=new Map()
    // Clip each segment, leaving all lengths outside the public room
    // and porch intact. Same intervals drive the wall and its contacts.
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z
      let lo=0,hi=1
      for(const [p,d,l,r] of [[x-ox,dx,-10,5.35],[z-oz,dz,-5.7,5.7]]){
        if(Math.abs(d)<1e-8){if(p<l||p>r)return;continue}
        const t=(l-p)/d,s=(r-p)/d
        lo=Math.max(lo,Math.min(t,s));hi=Math.min(hi,Math.max(t,s))
      }
      if(hi-lo>1e-6)cuts.set(i,{lo,hi,point:t=>[x+dx*t,z+dz*t]})
    })
    const main=n===0,renderEdge=cuts.keys().next().value
    let head
    const art={wall(){},roof(){return null},streetEdges:new Set(cuts.keys()),
      blockedAt(x,z){
        // Retain the original outline outside the tour. A parcel-wide
        // false result here would make the other wings arrival targets.
        if(Math.abs(x-ox)>50||Math.abs(z-oz)>50)return false
        if(site.paved(x-ox,z-oz))return site.blockedAt(x,z)
        let inside=false
        for(let k=0,l=ring.length-1;k<ring.length;l=k++){
          const [a,c]=ring[k],[u,v]=ring[l]
          if((c>z)!==(v>z)&&x<a+(u-a)*(z-c)/(v-c))inside=!inside
        }
        return inside
      },
      interior(b,kit){
        head=site.level(kit.ground)+(n>=3?2.78:4.15)
        if(main)site.mount(b,kit)
      },
      splitContact(i,wall){
        const cut=cuts.get(i)
        if(!cut)return false
        const {lo,hi,point}=cut
        if(lo>0)wall(...point(0),...point(lo))
        if(hi<1)wall(...point(hi),...point(1))
        return true
      },
      drawElevation(b,kit){
        const cut=cuts.get(kit.i)
        if(!cut)return false
        const {lo,hi,point}=cut,{quad,top,base}=kit
        function face(l,r,bottom){
          if(r<=l||bottom>=top)return
          const [x,z]=point(l),[u,v]=point(r)
          quad([x,top,z],[u,top,v],[u,bottom,v],[x,bottom,z],b.colour||stone)
        }
        face(0,lo,base-9);face(lo,hi,head??base+(n>=3?3.5:4.9));face(hi,1,base-9)
        if(main&&kit.i===renderEdge)site.draw(b,kit)
        return true
      }}
    if(main)Object.assign(art,site.api)
    Object.assign(h,handmade,{campusArt:art,shape:'flat',pitched:false})
    if(main)Object.assign(h,{name,anchor:art.door})
  })
}

function build(ox,oz,unit){
  const width=2.04,half=width/2,depth=3.08,deck=4.92,run=1.68,toe=deck+run
  // Main floor plan p1, north at sheet right. The entrance faces a
  // clear bay south of the middle post. Fit the stair to the existing cut.
  const north=-4.95,south=2.65,midZ=(north+south)/2,span=south-north
  const pathZ=-18*unit,edge=68*unit,turn=8.5
  const rooms=[
    {id:'vestibule',name:'Vestibule',kind:'hall',x:-depth,z:-2.28,w:depth,d:4.56},
    {id:'lobby',name:'Lobby',kind:'room',x:-9.6,z:-5.35,w:9.6-depth,d:10.7}
  ]
  const doors=[[0,0,0,width],[-depth,0,0,width]],features=[
    {id:id+'-raymond',kind:'exit',name:'Raymond Avenue',x:0,z:0,to:[],publicEntry:true,outdoors:true}]
  const plan={building:id,id:'1',floorLabel:'Main floor',revision:2,partial:true,estimated:true,
    source:'https://castlegreen.com/wp-content/uploads/2020/05/cg-floorplan-02.pdf',
    y:0,rooms,doors,features,footprints:[],furniture:[],links:[]}
  const plans=[plan],pieces=[],benches=[],lamps=[],obstacles=[]
  const room=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const drive=(x,z)=>x>=toe&&x<=edge&&Math.abs(z-pathZ)<=1.54||
    x>=toe&&x<=turn+1.54&&z>=pathZ+1.54&&z<=1.6
  const paved=(x,z)=>!!room(x,z)||drive(x,z)||x>=0&&x<=deck&&Math.abs(z)<=5.6||
    x>deck&&x<=toe&&z>=north&&z<=south
  const add=(x,z,y,w,h,d,color,hit=false)=>pieces.push({x,z,y,w,h,d,color,hit})
  const wall=(x,z,w,d,h=4.15,color=cream)=>add(x,z,h/2,w,h,d,color,true)
  // The alcove and lift flank the vestibule. Keep the lift shut.
  for(const k of signs){
    wall(-depth/2,k*2.28,depth,.18)
    // Opaque panel at the lift and alcove limits. No connection.
    wall(-depth/2,k*3.85,depth,.16)
    for(const j of [-1,1])add(-3.22,k*3.57+j*.46,1.23,.08,2.46,.9,k>0?oak:brass)
    wall(-6.34,k*5.35,6.52,.2)
    for(const x of [0,-depth]){
      const end=x===0?5.65:5.35
      wall(x,k*(end+2.28)/2,.22,end-2.28)
      const mid=k*(2.28+half)/2,span=2.28-half
      wall(x,mid,.22,span,.74,oak)
      // Split the glazing at the oak mullion. Glass stops at each
      // stile instead of running through the wood and into the jamb.
      for(const [a,b] of [[half+.0925,1.6275],[1.7125,2.1775]])
        add(x,k*(a+b)/2,1.65,.055,1.82,b-a,'glass',true)
      for(const z of [half+.05,1.67,2.22])add(x,k*z,1.65,.22,1.82,.085,oak)
      add(x,mid,2.59,.24,.09,span,oak)
    }
    for(const y of [.12,.82,3.72,4.03])add(-6.34,k*5.2,y,6.52,.115,.13,y>3?brass:oak)
    // Upholstered benches at the tour boundary, not in the door swing.
    benches.push([-6.5,k*4.47])
    wall(-6.5,k*4.47,2.46,.76,.52,wine)
    add(-6.5,k*4.8,.84,2.46,.72,.17,wine)
    for(const q of signs)add(-6.5+q*1.18,k*4.47,.62,.14,.37,.76,oak)
    {
      const z=4.79
      add(-3.22,k*z,1.68,.095,.98,1.06,brass)
      add(-3.29,k*z,1.68,.06,.81,.89,k>0?oak:olive)
    }
  }
  for(const x of [0,-depth]){
    add(x,0,3.4,.22,1.5,4.56,cream,true)
    add(x,0,2.63,.28,.14,4.56,oak)
    for(const k of signs)add(x,k*(half+.06),1.29,.26,2.58,.12,oak)
  }
  wall(-9.6,0,.25,10.7)
  for(let j=-4;j<=4;j++){
    add(-9.44,j*1.13,1.86,.1,3.72,.095,oak)
    add(-9.38,j*1.13,3.66,.18,.22,.23,brass)
  }
  for(const r of rooms){
    const x=r.x+r.w/2
    add(x,0,-.68,r.w,1.32,r.d,stone)
    add(x,0,4.21,r.w,.12,r.d,olive)
    const nx=Math.round(r.w/.51),nz=Math.round(r.d/.51),w=r.w/nx,d=r.d/nz
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const a=r.x+w*(i+.5),b=r.z+d*(j+.5)
      add(a,b,-.01,w-.009,.02,d-.009,(i+j)%2?marble:'#e8d7bf')
      if(i%2&&j%2)add(a,b,.001,.092,.002,.092,dark)
    }
    for(let j=-1;j<=1;j++)add(x,j*r.d/3,4.05,r.w,.18,.14,cream)
    for(const k of signs)add(x+k*r.w*.37,0,4.05,.14,.18,r.d,cream)
  }
  lamps.push([-1.54,3.62,0],[-6.42,3.23,0])
  for(const [x,y,z] of lamps){
    add(x,z,(4.15+y)/2,.055,4.15-y,.055,brass)
    add(x,z,y,.54,.14,.54,brass)
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4
      add(x+.33*Math.sin(t),z+.33*Math.cos(t),y-.135,.075,.25,.075,brass)
    }
  }
  // Open porch below the retained mapped veranda roofs. Paired posts
  // flank the flight. Neither approach nor landing activates a floor map.
  add(deck/2,0,-.68,deck,1.36,11.2,stone)
  add(deck/2,0,2.84,deck,.12,11.2,cream)
  for(const z of [north-.20,-1.58,south+.20,5.2]){
    wall(deck-.25,z,.26,.26,2.78,olive)
    for(const h of [.17,2.61])add(deck-.25,z,h,.46,.34,.46,cream,true)
    for(const h of [.38,2.40])add(deck-.25,z,h,.36,.08,.36,stone)
  }
  wall(deck-.25,4.05,.18,2.32,.78,stone)
  add(deck-.25,4.05,.83,.32,.1,2.32,cream)
  // Plaster cheeks and continuous stone coping down to the forecourt.
  for(const z of [north-.15,south+.15]){
    add(deck+run/2,z,-.48,run,1.64,.23,stone,true)
    add(deck+run/2,z,.38,run,.08,.27,cream,true)
  }
  // Two lit drops over the sheltered landing. Heights and finish estimated.
  for(const k of signs)lamps.push([2.45,2.52,k*1.74])
  const contacts=pieces.filter(p=>p.hit&&p.y-p.h/2<2)
  for(const p of contacts)for(const r of rooms){
    const l=Math.max(r.x,p.x-p.w/2),t=Math.max(r.z,p.z-p.d/2)
    const u=Math.min(r.x+r.w,p.x+p.w/2),v=Math.min(r.z+r.d,p.z+p.d/2)
    if(u<=l||v<=t)continue
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points:[[l,t],[u,t],[u,v],[l,v]]})
    obstacles.push([(l+u)/2,0,(t+v)/2,u-l,p.h,v-t])
  }
  let origin,ground,y,last=0
  const level=g=>g(ox+toe,oz)+.79
  const leaves=[]
  // Both pairs swing toward Raymond Avenue (2020 main floor p1). Derive the centre and rotation from the
  // hinge so the free edge lands along the return at 90 degrees.
  function pose(x,k,t){
    const angle=-k*t*Math.PI/2
    return {x:x+half/2*Math.sin(t*Math.PI/2),z:k*(half-half/2*Math.cos(angle)),angle}
  }
  function bounds({x,z,angle}){
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
    return [x,0,z,.15*c+half*s,2.54,half*c+.15*s]
  }
  for(const [x] of doors)for(const k of signs){
    const stop=pose(x,k,1)
    const leaf={hinge:x,k,open:0,...pose(x,k,0),stop,outline:{kind:'partition',points:[]}}
    leaves.push(leaf)
    plan.footprints.push(leaf.outline)
    obstacles.push(bounds(leaf))
  }
  const reviewObstacles=()=>obstacles.slice(0,-4).concat(leaves.map(l=>bounds(l.stop)))
  function sync(leaf){
    const {x,z,angle}=leaf,c=Math.cos(angle),s=Math.sin(angle)
    if(leaf.mesh){
      leaf.mesh.position.set(x,0,z)
      leaf.mesh.rotation.y=angle
    }
    if(leaf.hit)Object.assign(leaf.hit,{x:origin.x+ox+x,z:origin.z+oz+z,c,s})
    leaf.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+u*.075*c+v*half/2*s,z+v*half/2*c-u*.075*s])
    obstacles[obstacles.length-4+leaves.indexOf(leaf)]=bounds(leaf)
  }
  function clearance(l,x,z){
    const c=Math.cos(l.angle),s=Math.sin(l.angle),a=x-l.x,b=z-l.z
    return Math.hypot(Math.max(0,Math.abs(a*c-b*s)-.075),Math.max(0,Math.abs(a*s+b*c)-half/2))
  }
  function tickEntry(X,Z){
    if(y==null)return
    const now=performance.now(),delta=Math.min(.1,(now-last)/1000)*3
    last=now
    let changed=false
    for(const leaf of leaves){
      const near=Math.abs(X-ox-leaf.hinge)<3.45&&Math.abs(Z-oz)<2.4
      const next=Math.max(0,Math.min(1,leaf.open+(near?delta:-delta)))
      if(next===leaf.open)continue
      const x=X-ox,z=Z-oz
      const before=leaf.open
      while(leaf.open!==next){
        const t=near?Math.min(next,leaf.open+.01):Math.max(next,leaf.open-.01)
        const p=pose(leaf.hinge,leaf.k,t),d=clearance(p,x,z)
        if(d<C.HERO_RADIUS+.035&&d<=clearance(leaf,x,z))break
        Object.assign(leaf,p,{open:t})
      }
      if(leaf.open!==before){sync(leaf);changed=true}
    }
    if(changed)plans[0]={...plan}
  }
  // No surveyed stair elevations. Sample the low edge across the 5.30 m toe.
  const risers=6,pitch=run/(risers-1)
  let rise
  const top=j=>y-j*rise
  function mount(b,kit){
    const {store,solid,offset}=kit
    origin=offset;ground=kit.ground;y=level(ground)
    const grades=Array.from({length:17},(_,i)=>ground(ox+toe,oz+north+i*span/16)+.026)
    rise=(y-Math.min(...grades))/risers
    for(const l of leaves)l.hit=null
    if(!store)return
    const put=(x,z,w,d,lo,hi,kind)=>store.add(solid(ox+x+offset.x,oz+z+offset.z,
      w/2,d/2,0,offset.y+lo,offset.y+hi,kind,{noGrip:true}))
    for(const p of pieces)if(p.hit)put(p.x,p.z,p.w,p.d,y+p.y-p.h/2,y+p.y+p.h/2,p.h>2?'wall':'thing')
    for(const r of rooms){
      put(r.x+r.w/2,0,r.w,r.d,y-1.34,y,'smooth')
      put(r.x+r.w/2,0,r.w,r.d,y+4.15,y+4.27,'wall')
    }
    put(deck/2,0,deck,11.2,y-1.3,y,'smooth')
    put(deck/2,0,deck,11.2,y+2.78,y+2.9,'wall')
    for(let j=1;j<risers;j++)put(deck+(j-.5)*pitch,midZ,pitch,span,y-1.3,top(j),'smooth')
    for(const leaf of leaves){
      leaf.hit=store.add(solid(ox+offset.x+leaf.x,oz+offset.z+leaf.z,.075,half/2,
        leaf.angle,offset.y+y,offset.y+y+2.54,'smooth',{sweepRadius:2,noGrip:true}))
      sync(leaf)
    }
  }
  function blockedAt(X,Z){
    const x=X-ox,z=Z-oz
    if(contacts.some(p=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),
      Math.max(0,Math.abs(z-p.z)-p.d/2))<C.HERO_RADIUS))return true
    return leaves.some(l=>clearance(l,x,z)<C.HERO_RADIUS)
  }
  const api={id,door:{x:ox,z:oz,length:width,normal:Math.PI/2,primary:true},
    entryId:id+'-raymond',approach:3,pitch:-.06,tickEntry,
    components:lamps.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,color:'#ffe1ac',floorId:'1',groupId:id,control:'always'}})),
    walkAt(X,Z){
      if(y==null)return
      const x=X-ox,z=Z-oz
      if(room(x,z)||x>=0&&x<=deck&&Math.abs(z)<=5.6)return y
      if(x>deck&&x<toe&&z>=north&&z<=south)return top(Math.min(risers-1,Math.ceil((x-deck)/pitch)))
      if(drive(x,z))return ground(X,Z)+.026
    },
    mapAt(X,Z,H){
      const x=X-ox,z=Z-oz,r=room(x,z)
      if(!r||x>=0||y==null||Math.abs(H+ground(ox,oz)-y)>1.3)return
      return {id:'1',name,room:r.name,x,z,plans,obstacles,reviewObstacles,outline:true}
    }}
  function draw(b,{box,quad,T,parent}){
    if(y==null)return
    b.doors.push({...api.door,y})
    const root=new T.Group()
    root.position.set(ox,y,oz)
    parent.add(root)
    const rain=G.sys.rainCovers??=new Map()
    rain.set(root,[...rooms.map(r=>({x:r.x+r.w/2,z:0,w:r.w,t:r.d,bottom:-1.32,top:4.27})),
      {x:deck/2,z:0,w:deck,t:11.2,bottom:-1.36,top:2.9}])
    const release=bindVisitSlab(ground,parent,[ox,oz,1,0],
      [[-9.6,-depth,-5.35,5.35],[-depth,0,-2.28,2.28]])
    const cube=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({
      color:0xb4cfce,roughness:.13,opacity:.25,transparent:true,depthWrite:false})
    const wood=new T.MeshLambertMaterial({color:oak}),metal=new T.MeshLambertMaterial({color:brass})
    const bulb=new T.MeshLambertMaterial({color:0xfff2db,emissive:0xffd59b})
    function part(group,x,h,z,w,H,d,mat){
      const mesh=new T.Mesh(cube,mat)
      mesh.position.set(x,h,z);mesh.scale.set(w,H,d)
      mesh.userData.glass=mat===glass;mesh.userData.lightSource=mat===bulb
      group.add(mesh)
    }
    for(const p of pieces){
      if(p.color==='glass')part(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
      else box(ox+p.x,y+p.y,oz+p.z,p.w,p.h,p.d,0,p.color)
    }
    for(const leaf of leaves){
      const g=leaf.mesh=new T.Group()
      root.add(g);sync(leaf)
      for(const k of signs)part(g,0,1.27,k*(half/2-.047),.08,2.54,.094,wood)
      part(g,0,.33,0,.078,.66,half-.188,wood)
      part(g,0,1.2975,0,.028,1.275,half-.188,glass)
      part(g,0,2.1975,0,.028,.425,half-.188,glass)
      part(g,0,2.475,0,.078,.13,half-.188,wood)
      part(g,0,1.96,0,.062,.05,half-.188,wood)
      part(g,0,1.07,-leaf.k*(half/2-.06),.15,.29,.049,metal)
    }
    for(const [x,h,z] of lamps){
      if(x>0){
        part(root,x,h+.12,z,.12,.25,.12,metal)
        part(root,x,h-.04,z,.23,.23,.23,bulb)
        const light=new T.PointLight(0xffd09c,6,4.8,2)
        light.userData.lightSource=true;light.userData.glass=false
        light.position.set(x,h-.2,z);root.add(light)
        continue
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        part(root,x+.33*Math.sin(a),h-.3,z+.33*Math.cos(a),.116,.16,.116,bulb)
      }
      const light=new T.PointLight(0xffdbab,26,7.2,2)
      light.userData.lightSource=true;light.userData.glass=false
      light.position.set(x,h-.41,z);root.add(light)
    }
    for(const [x,z] of benches){
      const seatZ=z-Math.sign(z)*.08
      const lobby={get inside(){
        const p=G.player?.pos
        if(!p)return false
        const u=p.x-origin.x-ox,v=p.z-origin.z-oz
        return room(u,v)?.id==='lobby'&&Math.sign(z)*(seatZ-v)>=-.08&&
          Math.abs(p.y-origin.y-y)<.65&&Math.abs(u-x)<1.32
      }}
      addBench(parent,new T.Matrix4().makeRotationY(z>0?Math.PI:0)
        .scale(new T.Vector3(2.12/2.78,1,1)).setPosition(ox+x,y,oz+seatZ),origin,lobby)
    }
    for(let j=1;j<risers;j++){
      const h=top(j),bottom=y-1.3
      box(ox+deck+(j-.5)*pitch,(bottom+h)/2,oz+midZ,pitch,h-bottom,span,0,j%2?stone:cream)
    }
    const at=(x,z)=>[ox+x,ground(ox+x,oz+z)+.026,oz+z]
    function pave(l,r,t,b,n,m){
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const x=l+(r-l)*i/n,u=l+(r-l)*(i+1)/n,z=t+(b-t)*j/m,v=t+(b-t)*(j+1)/m
        quad(at(x,z),at(x,v),at(u,v),at(u,z),(i+j)%3?'#c1a589':'#bda183')
      }
    }
    pave(toe,edge,pathZ-1.54,pathZ+1.54,32,4)
    pave(toe,turn+1.54,pathZ+1.54,1.6,4,10)
    cube.addEventListener('dispose',function dispose(){
      cube.removeEventListener('dispose',dispose)
      rain.delete(root);release?.()
      for(const mat of [glass,wood,metal,bulb])mat.dispose()
    })
  }
  return {api,draw,mount,paved,blockedAt,level}
}
