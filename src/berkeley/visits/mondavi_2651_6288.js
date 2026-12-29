// map-ref: uc-davis-mondavi-center-jackson-lobby
// UC Davis Mondavi Center, Jackson Hall. Reviewed 2026-12-28.
// Bora first-floor drawing, 2015/11 archive path. 1 lobby, 2 concessions,
// 3 detached box office. East bank opposite the concessions, not the studio.
// https://bora.co/wp-content/uploads/2015/11/Floor-Plans-01.jpg
// https://bora.co/project/mondavi-center-for-the-arts/
// Slate, sandstone and 40 ft glazed lobby: https://arccadigest.org/mondavi-center/
// https://www.mondaviarts.org/your-visit/know-before-you-go
// Public on event nights. Ground lobby only. No ticketed hall, upper
// landings, studio, box office interior or back of house access.
// Oblique and frontal photographs, capture dates unknown:
// https://law.ucdavis.edu/sites/g/files/dgvnsk10866/files/lawweb/about/photo-gallery/images/campus/CampusMondavi.jpg
// https://aggiehero.ucdavis.edu/sites/default/files/styles/sf_landscape_16x9/public/media/images/mondavi-center-night-2000.jpg?h=854a7be2&itok=VG41_mxp
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2651/6288.pbf
// Mapped shell 19 m. Registration, operable pair, lateral travel,
// terrace grade, stair enclosures and furniture are estimates.
// https://www.mondaviarts.org/events-and-tickets/discounts-group-sales
// Lobby photo with horizontal gallery bands and lit soffits. The galleries
// above remain visual only until their circulation is surveyed.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
const id='uc-davis-mondavi-center',name='Mondavi Center · Jackson Hall',lobby='Yocha DeHe Grand Lobby'
const yaw=Math.atan2(-56.6,12.6),c=Math.cos(yaw),s=Math.sin(yaw)
const sides=[-1,1],gap=2.4,H=12.192,pale='#aba399',white='#f6efdf'
const stone='#d3b993',iron='#46474a',fir='#a76239'
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==2651||j!==6288)return
  const [cx,cz]=frame.position(38.534,-121.75)
  const shells=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<125)shells.add(b)
  const host=[...shells].find(b=>[[104.6,-76.2],[117.2,-19.6],[34.6,-5.2],[23.3,-56.1],[88.7,-91.1]]
    .every(([a,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-cx-a,z-cz-v)<1.7)))
  if(!host||host.protected||host.authored||host.model||host.part||host.lift||host.profile||host.residence||host.tiered||host.campusArt)return
  const [ox,oz]=host.rim[0].find(([x,z])=>Math.hypot(x-cx-104.6,z-cz+76.2)<1.7)
  const world=(x,z)=>[ox+c*(x+34.1)+s*z,oz+c*z-s*(x+34.1)]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz)-34.1,s*(x-ox)+c*(z-oz)]
  const [shell,...holes]=host.rim.map(r=>r.map(p=>local(...p)))
  const inRoute=([x,z])=>Math.abs(x)<18.1&&z>=-16&&z<9.3
  if(holes.some(r=>r.some(inRoute)||inside(r,0,4)))return
  for(const b of shells)if(b!==host&&(b.rim[0].some(p=>inRoute(local(...p)))||
    inside(b.rim[0],...world(0,4))))return
  const art=visit(world,local,shell,holes)
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([a,b,k])=>k==='mapped'||!inRoute(local(a,b)))
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:19,
    pitched:false,unknown:false,shape:'flat',tile:'#b9af9e',colour:stone})
}
function visit(world,local,shell,holes){
  const track=.15,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const outline=[[-18,0],[18,0],[18,9.2],[-18,9.2]]
  const spans=[{x:-18,z:0,w:36,d:9.2,kind:'hall',name:lobby}]
  const seat=[-10,1.13,2.78,.58]
  const plans=[{building:id,id:'G',floorLabel:'Ground · Jackson Hall',y:0,revision:2,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms:spans,footprints:[],doors:[[0,track,gap,0]],
    features:[{id:id+'-main',kind:'exit',name:'East plaza',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-counter',kind:'service',name:'Concessions',x:5.9,z:7.75,to:[]},
      {id:id+'-north-counter',kind:'service',name:'Concessions',x:-5.9,z:7.75,to:[]},
      {id:id+'-bench',kind:'seat',name:'Lobby bench',x:seat[0],z:seat[1],to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://bora.co/wp-content/uploads/2015/11/Floor-Plans-01.jpg'}]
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

  // Keep the district roof and every mapped ring. Split only the long
  // east facade. Infill the remainder down to the sandstone base.
  for(const ring of [shell,...holes])for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length]
    if(ring===shell&&Math.abs(a[1])<.3&&Math.abs(b[1])<.3&&Math.abs(a[0]-b[0])>50){
      for(const p of [a,b])line(p,[Math.sign(p[0])*18,0],.2,-2,19,stone,true)
      piece(0,0,36,.22,H,19,stone)
    }else line(a,b,.21,-2,19,stone,true)
  }
  function fixed(x,z,w,d,h,color,show=false){
    piece(x,z,w,d,0,h,color,true).noGrip=true
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
  }
  for(const k of sides){
    fixed(k*18,4.6,.16,9.2,H,stone)
    fixed(k*9.6,0,16.8,.05,H,'glass')
    for(let i=1;i<=8;i++)piece(k*(1.242+2.1*(i-1)),0,.083,.17,0,H,iron)
    for(let i=1;i<6;i++)piece(k*(1.2+i*1.2),0,.055,.12,0,2.85,iron)
    // Fir doors to ticketed hall remain closed.
    fixed(k*1.35,9.2,2.7,.21,3.2,fir)
    piece(k*.21,9.04,.048,.09,.87,1.58,'#e2b36c')
    fixed(k*10.35,9.2,15.3,.21,H,stone)
    piece(k*5.9,8.705,5.35,.78,0,1.03,fir)
    piece(k*5.9,8.675,5.42,.84,1.03,1.11,iron)
    blocks.push({x:k*5.9,z:8.675,w:5.42,d:.84,lo:0,hi:1.11,a:0,noGrip:true})
    obstacles.push([k*5.9,0,8.675,5.42,1.11,.84])
    furnishings.push([k*5.9,8.675,5.42,.84])
    for(let j=-9;j<=9;j++)piece(k*5.9+j*.27,8.309,.018,.025,.08,.99,'#6f4227')
    piece(k*5.9,8.51,5.44,1.17,2.93,3.19,fir)
    // Guard the unmodeled stair zone. No steps leading to a false stop.
    fixed(k*15.1,3.35,4.6,2.35,1.25,'glass',true)
    piece(k*15.1,3.35,4.55,2.3,0,1.16,stone)
    for(const a of sides)piece(k*15.1,3.35+a*1.17,4.65,.065,1.24,1.31,iron)
    // Recessed counter lights over the service edge.
    for(let j=-2;j<=2;j++)lights.push([k*5.9+j,2.90,8.14])
  }
  // Return the gallery fronts over the centre portal. End each slab at
  // the inside face of the sandstone and keep the entire floor clear.
  for(const h of [4.3,8.05]){
    piece(0,7.905,35.84,2.38,h,h+.24,fir,true)
    piece(0,6.77,35.84,.045,h+.24,h+1.42,'glass',true)
    piece(0,6.77,35.84,.085,h+1.42,h+1.47,iron)
    for(let j=-8;j<=8;j++){
      piece(2.1*j,6.77,.045,.075,h+.24,h+1.42,iron)
      lights.push([2.1*j,h-.035,7.08])
    }
  }
  piece(0,9.2,5.4,.21,3.2,H,stone)
  piece(0,0,gap,.05,2.85,H,'glass')
  for(const h of [2.89,4.54,6.2,8.1,10.2,12.1])piece(0,0,36,.18,h-.045,h+.045,iron)
  for(let x=-17;x<18;x+=2)for(let z=1;z<9;z+=2)lights.push([x,H-.08,z])

  piece(...seat,.41,.52,fir)
  blocks.push({x:seat[0],z:seat[1],w:seat[2],d:seat[3],lo:0,hi:.52,a:0,noGrip:true})
  obstacles.push([seat[0],0,seat[1],seat[2],.52,seat[3]])
  furnishings.push(seat)
  for(const k of sides)piece(seat[0]+k*1.02,seat[1],.12,.49,0,.41,iron)
  piece(seat[0],seat[1],2.04,.09,.23,.35,fir)
  for(let x=-17;x<18;x++)piece(x,4.6,.011,9.2,.001,.003,iron)
  for(let z=.92;z<9;z+=.92)piece(0,z,36,.01,.001,.003,iron)
  // Open plaza trellis and glazed door hood.
  for(let x=-15;x<=15;x+=6){
    fixed(x,-10.5,.24,.24,H,white)
    piece(x,-6,.17,12,H-.28,H,white)
    lights.push([x,H-.38,-8])
  }
  for(let i=0;i<34;i++)piece(0,-.34-i*.35,37,.092,H,H+.19,white)
  piece(0,-1.44,21,2.86,3.21,3.43,iron,true)
  for(const k of sides)fixed(k*10.4,-2.71,.23,.23,3.21,white)
  let base,ground,origin,last=0,progress=0,bound=false
  const leaves=sides.map(k=>({k,x:k*gap/4,z:track,w:gap/2,d:.086,a:0}))
  const openX=gap/2+gap/4+.06
  const openLeaves=leaves.map(({k,w,z})=>[k*openX,0,z,w,2.85,.086])
  const route=obstacles.slice()
  const firstLeaf=route.length
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return route
    const snapshot=route.slice()
    snapshot.splice(firstLeaf,leaves.length,...openLeaves)
    return snapshot
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.25&&Math.abs(z-track)<3.8&&Math.abs(p.y-origin.y-base)<2.8?1:0
    if(target===progress)return
    progress+=Math.sign(target-progress)*Math.min(Math.abs(target-progress),dt*3.2)
    for(const leaf of leaves){
      leaf.row[0]=leaf.x=leaf.k*(gap/4+progress*(openX-gap/4))
      if(leaf.mesh)leaf.mesh.position.x=leaf.x
      const [a,b]=world(leaf.x,leaf.z)
      leaf.hit.x=origin.x+a
      leaf.hit.z=origin.z+b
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
  const plaza=(x,z)=>Math.abs(x)<=18&&z>=-17&&z<=0
  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(18-Math.abs(x))/2,(17+z)/4))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:id+'-main',approach:16,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},roof(){return false},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>60||Math.abs(z)>90)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(Math.abs(x)<gap/2&&z<track)return false
      return inside(shell,x,z)&&!inside(outline,x,z)&&!holes.some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>18||z>10||z< -17)return
      update()
      if(inside(outline,x,z))return base
      if(plaza(x,z))return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=H||!inside(outline,x,z)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room:lobby,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const r of spans)for(let x=r.x;x<=r.x+r.w;x+=3)for(let v=-13;v<=10;v++)
        base=Math.max(base,sample(...world(x,v))+.05)
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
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
      // Rebind to the current leaf pose even when the animation is idle.
      if(!bound&&G.player?.pos){
        const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
        if(Math.abs(x)<gap/2+.35&&Math.abs(z-track)<.75&&Math.abs(p.y-offset.y-base)<2.8)progress=1
      }
      bound=true
      for(const leaf of leaves){
        leaf.row[0]=leaf.x=leaf.k*(gap/4+progress*(openX-gap/4))
        if(leaf.mesh)leaf.mesh.position.x=leaf.x
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,.043,yaw,
          offset.y+base,offset.y+base+2.85,'smooth',{noGrip:true,sweepRadius:2.3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i)return true
      const y=base??b.base+.085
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
      if(ground)for(let x=-18;x<18;x++)for(let z=-17;z<0;z++){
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
      rain.set(root,[{x:0,z:4.6,w:36,t:9.2,bottom:-.2,top:H},
        {x:0,z:-1.44,w:21,t:2.86,bottom:-.2,top:3.43}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-18,18,-9.2,0]])
      const geo=new T.BoxGeometry()
      const retire=()=>geo.dispose()
      parent.addEventListener('removed',retire)
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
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
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.8}
        if(!n)pane.onBeforeRender=update
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.set(leaf.x,0,leaf.z);root.add(group)
        mesh(group,0,1.42,0,leaf.w,2.84,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,h,z] of [[-5.9,2.90,8.14],[5.9,2.90,8.14],[0,4.265,7.08]]){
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
          return inside(outline,u,v)&&v>=seat[1]-.02
        }})
      }
      return true
    }}
}
