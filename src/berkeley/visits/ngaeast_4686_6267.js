// map-ref: nga-east-fourth-ground
// Washington DC, checked 2026-12-28. NGA Map_012026, PDF pp6–7:
// https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf#page=7
// https://www.nga.gov/visit — Fourth Street entry opposite the West Building.
// https://www.nga.gov/visit/explore-campus/zone/18 — E103, French paintings.
// Link, moving walkway and Cascade Cafe are on the concourse below.
// No inferred descent, tunnel, other galleries or study center access.
// Exterior and opposite atrium views (capture dates unknown):
// https://api.nga.gov/iiif/6b9289cd-79f7-4c0d-a62a-0e2733d617f7__4000/3%2C0%2C3993%2C2665/%21950%2C634/0/default.jpg
// https://cdnassets.hw.net/37/91/57c5a98a47c4919ed557440b4523/nationalgallery-eastbuilding01.jpg
// https://homepages.bluffton.edu/~SULLIVANM/washdc/natlgalleryeast/intlobbyfrmabove2.jpg
// https://homepages.bluffton.edu/~SULLIVANM/washdc/natlgalleryeast/intlobby.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/4686/6267.pbf
// Registered 18 m main volume, 9 m lifted entrance and adjoining 33 m
// north tower. High confidence in the west face and room adjacency.
// Ground envelope, north passage, open pair, motion, furnishing locations,
// overhead bridge and small artwork studies estimated, not a survey.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
const id='nga-east-fourth',name='National Gallery of Art · East Building'
const gap=2.4,H=16,stone='#ddcabb',pale='#d5cabb',iron='#514e4a',sides=[-1,1]
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}



export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6267)return
  const [cx,cz]=frame.position(38.8913,-77.0163)
  const stock=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<135)stock.add(b)
  const corner=(r,u,v)=>r.find(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.35)
  const match=(...points)=>[...stock].find(b=>points.every(p=>corner(b.rim[0],...p)))
  const A=[-68.4,-20],B=[-67.9,8.4],N=[-54,-14.9]
  const hall=match(A,B,N,[-53.5,3.2],[-26.1,-6])
  const tower=match(N,[-80,-23.7],[-80,-42.3],[-54,-33.5])
  const canopy=match(A,B,[-80,-23.7],[-79.5,12.5])
  if(!hall||!tower||!canopy||canopy.lift<8||hall.lift||tower.lift)return
  if([hall,tower,canopy].some(b=>b.protected||b.authored||b.profile||b.campusArt||b.model||b.part||b.tiered||b.residence))return
  const r=hall.rim[0],a=corner(r,...A),b=corner(r,...B),L=Math.hypot(b[0]-a[0],b[1]-a[1])
  const c=(a[0]-b[0])/L,s=(b[1]-a[1])/L,yaw=Math.atan2(s,c)
  const ox=(a[0]+b[0])/2,oz=(a[1]+b[1])/2
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const edge=(ring,p,q)=>ring.findIndex((u,n)=>{
    const v=ring[(n+1)%ring.length]
    return u===p&&v===q||v===p&&u===q
  })
  const entrance=edge(r,a,b),north=edge(r,a,corner(r,...N))
  const tr=tower.rim[0],baseEdge=edge(tr,corner(tr,...N),corner(tr,-80,-23.7))
  if(Math.min(entrance,north,baseEdge)<0)return
  const holes=[...hall.rim.slice(1),...tower.rim.slice(1)].map(q=>q.map(p=>local(...p)))
  const paved=(x,z)=>inFloor(x,z)||plaza(x,z)
  if(holes.some(q=>q.some(p=>paved(...p))||inside(q,0,5)||inside(q,17,5)))return
  for(const h of stock)if(h!==hall&&h!==tower&&h!==canopy&&!h.lift&&
    [[0,-19],[0,-6],[0,4],[11,6],[18,6],[0,25]].some(p=>inside(h.rim[0],...world(...p))))return
  const closed=(x,z)=>(inside(r,x,z)||inside(tr,x,z))&&!holes.some(q=>inside(q,...local(x,z)))
  const art=visit(world,local,yaw,c,s,L,entrance,north,closed)
  const applyPart=(h,component)=>Object.assign(h,handmade,{name,campusArt:component,
    colour:stone,shape:'flat',pitched:false,unknown:false})
  applyPart(hall,art)
  hall.anchor=art.door
  // Replace only the common wall. The rest of this tower and the elevated
  // west canopy keep the district roof and independent perimeter contacts.
  applyPart(tower,{id:id+'-north',streetEdges:new Set([baseEdge]),wall(){},roof(){return false},
    splitContact:n=>n===baseEdge,drawElevation:(b,{i})=>i===baseEdge,blockedAt:art.blockedAt,interior(){}})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>paved(...local(x,z))||!!prior?.(x,z)
  }
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([x,z,k])=>k==='mapped'||!paved(...local(x,z)))
}
const plaza=(x,z)=>Math.abs(x)<=8&&z>=-25&&z<=0
const inFloor=(x,z)=>z>=0&&z<=34&&x>=-8.6&&x<=(z<=12?24:7)
function visit(world,local,yaw,c,s,L,entrance,north,closed){
  const track=.15,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,width:gap,thresholdDepth:2.15,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const atrium='Atrium',gallery='E103 · French Paintings'
  const spans=[{x:-8.6,z:0,w:19.6,d:12,h:H},{x:-8.6,z:12,w:15.6,d:22,h:H},{x:11,z:0,w:13,d:12,h:5.6}]
  const rooms=[{id:'atrium',name:atrium,kind:'hall',x:-8.6,z:0,w:19.6,d:34,
    visitRings:[[[-8.6,0],[11,0],[11,12],[7,12],[7,34],[-8.6,34]]]},
    {id:'french',name:gallery,kind:'room',x:11,z:0,w:13,d:12}]
  const plans=[{building:id,id:'G',floorLabel:'Ground Level',y:0,revision:1,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,footprints:[],doors:[[0,track,gap,0],[11,6,0,3.6]],
    features:[{id:id+'-main',kind:'exit',name:'Fourth Street plaza',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-info',kind:'service',name:'Information',x:-4,z:9,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf#page=7'}]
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


  function fixed(x,z,w,d,h,color,show=false){
    piece(x,z,w,d,0,h,color,true).noGrip=true
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
  }

  // Faces of the two adjoining mapped volumes, open only into E103.
  for(const k of sides){
    fixed(k*(8.6+gap/2)/2,0,8.6-gap/2,.056,8.9,'glass')
    fixed(k*(L/2+8.6)/2,0,L/2-8.6,.24,8.9,stone)
    for(let i=0;i<5;i++)piece(k*(gap/2+.05+i*1.8),0,.096,.18,0,8.9,iron)
  }
  piece(0,0,gap,.06,2.85,8.9,'glass',true)
  piece(0,0,L,.26,8.9,18,stone,true)
  for(const y of [2.85,4.1,6.5,8.79])piece(0,0,17.2,.19,y,y+.095,iron)
  piece(0,-1,17.2,2,3.43,3.87,stone,true)
  line([18.11,-11.53],[L/2,0],.24,-1,33,stone,true).noGrip=true
  line([L/2,0],[8.85,14.31],.22,H,33,stone,true)
  fixed(-8.6,17,.18,34,H,stone)
  fixed(-.8,34,15.6,.18,H,stone)
  fixed(7,23,.18,22,H,stone)
  fixed(9,12,4,.18,H,stone)
  for(const z of [2.1,9.9])fixed(11,z,.26,4.2,H,stone)
  piece(11,6,.26,3.6,3.55,H,stone,true)
  fixed(24,6,.22,12,5.6,'#e4ddcb')
  fixed(17.5,12,13,.22,5.6,'#e4ddcb')
  fixed((L/2+24)/2,0,24-L/2,.22,5.6,'#e4ddcb')
  fixed(-4,10,4.2,1.22,.98,'#926243',true)
  piece(-4,10,4.28,1.28,.98,1.045,'#d4c3a9')
  for(const x of [-5,-3])piece(x,10.1,.64,.08,1.045,1.48,iron)
  // Bronze entrance study, on the north side of the plaza route.
  // https://www.nga.gov/artworks/56664-knife-edge-mirror-two-piece
  piece(4.9,-6.4,3.85,2.8,-.04,.21,stone)
  piece(4.9,-6.4,3.85,2.8,0,3.8,null,true).noGrip=true
  const seats=[[-5.6,17],[3.5,30],[17.5,7.7]]
  for(const [x,z] of seats){
    fixed(x,z,2.78,.58,.52,'#765344',true)
    piece(x,z,2.79,.59,.415,.52,'#a88460')
  }
  const trees=[[-4.9,21.3],[3.8,21.3],[-.5,26.3]]
  for(const [x,z] of trees)fixed(x,z,2.4,2.4,.52,null,true)
  // High bridge and glass balustrades. No low slab over the atrium.
  piece(-.8,29,15.6,2.7,7.4,8.05,stone,true)
  for(const z of [27.7,30.3]){
    piece(-.8,z,15.6,.06,8.05,9.19,'glass',true)
    piece(-.8,z,15.6,.09,9.19,9.25,iron)
  }
  for(let z=2;z<34;z+=2)piece(-.8,z,15.4,.014,.001,.003,'#978679')
  for(let x=-8;x<=6;x+=2)piece(x,17,.014,33.8,.001,.003,'#978679')
  for(const side of sides)for(let n=0;n<5;n++){
    const z=4+6*n
    line([-.8+side*7.75,z-3],[-.8-side*7.75,z+3],.11,15.54,15.71,iron)
    piece(-.8,z-3,15.5,.14,15.53,15.8,stone)
  }
  for(const x of [-6,0,6])for(const z of [-1,-4,-8,-11])lights.push([x,z===-1?3.37:8.7,z])
  for(const x of [13,17.5,22])for(const z of [2,10])lights.push([x,5.47,z])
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

  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(8-Math.abs(x))/2,(25+z)/12))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }

  return {id,door,plans,entryId:id+'-main',approach:20,pitch:-.11,edgeHall:true,
    components:[{id:'fourth',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    streetEdges:new Set([entrance,north]),wall(){},roof(){return false},
    splitContact:i=>i===entrance||i===north,tickEntry:update,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>50||Math.abs(z)>90)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(inFloor(x,z)||plaza(x,z))return false
      return closed(px,pz)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!inFloor(x,z)&&!plaza(x,z))return
      update()
      return inFloor(x,z)?base:grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      const room=x>=11?gallery:atrium
      if(!inFloor(x,z)||feet<-.5||feet>=(room===gallery?5.6:H)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.09
      for(const r of spans)for(let x=r.x;x<=r.x+r.w;x+=2)for(let v=r.z;v<=r.z+r.d;v+=2)
        base=Math.max(base,sample(...world(x,v))+.06)
      for(let z=-13;z<0;z++)for(let x=-6;x<=6;x+=2)base=Math.max(base,sample(...world(x,z))+.04)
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
          offset.y+base-.16,offset.y+base,'roof'))
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+r.h,offset.y+base+r.h+.12,'roof'))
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
      if(i!==entrance)return i===north
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }

      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        box(x,y-.08,z,r.w,.16,r.d,yaw,r.h===H?'#cdbca9':'#b98f66')
        box(x,y+r.h+.06,z,r.w,.12,r.d,yaw,r.h===H?'#e3edef':'#eee6da')
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      if(ground)for(let x=-8;x<8;x++)for(let z=-25;z<0;z++){
        const p=(u,v)=>point(u,v,level(u,v)),color=(x+z)%3?pale:'#c6b8a7'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group(),[ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw;parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[...spans.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.2,top:r.h})),
        {x:0,z:-5.7,w:L,t:11.4,bottom:-.2,top:9}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-8.6,24,-12,0],[-8.6,7,-34,-12]])
      const resources=new Set()
      const own=o=>{resources.add(o);return o}
      const geo=new T.BoxGeometry()
      root.addEventListener('removed',()=>geo.dispose())
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        rain.delete(root);release?.()
        for(const o of resources)o.dispose()
        clear.dispose();frame.dispose();glow.dispose()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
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

      const material=color=>own(new T.MeshStandardMaterial({color,roughness:.68}))
      const bronze=own(new T.MeshStandardMaterial({color:0xaf7436,metalness:.54,roughness:.34}))
      const disk=own(new T.CylinderGeometry(1,1,1,32)),leaf=own(new T.IcosahedronGeometry(1,1))
      const cream=material(0xd0b89d),trunk=material(0x655344)
      const greens=[0x465c3d,0x698258,0x577448].map(material)
      function item(g,m,x,h,z,w,t,d){
        const obj=new T.Mesh(g,m)
        obj.position.set(x,h,z);obj.scale.set(w,t,d);root.add(obj)
        return obj
      }
      const sweep=new T.CatmullRomCurve3([
        new T.Vector3(3.64,3.25,-6.77),new T.Vector3(3.74,1.16,-6.66),
        new T.Vector3(4.65,.72,-6.28),new T.Vector3(5.31,1.17,-6.52),
        new T.Vector3(5.47,3.18,-6.6)])
      root.add(new T.Mesh(own(new T.TubeGeometry(sweep,40,.52,20,false)),bronze))
      for(const end of [0,1]){
        const cap=item(disk,bronze,...sweep.getPoint(end).toArray(),.52,.035,.52)
        cap.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),sweep.getTangent(end))
      }
      item(leaf,bronze,5.74,2.07,-5.91,.89,1.92,.64).rotation.z=.16
      for(const [x,z] of trees){
        item(disk,cream,x,.26,z,1.2,.52,1.2)
        item(disk,trunk,x,.53,z,1,.04,1)
        item(disk,trunk,x,2.04,z,.15,3.08,.15)
        for(let i=0;i<9;i++){
          const a=i*2.4
          item(leaf,greens[i%3],x+.82*Math.cos(a),3.74+.16*i,z+.82*Math.sin(a),1.23,1.55,1.24)
        }
      }
      // Suspended colour study below the roof lattice and clear of the bridge.
      const red=material(0xcb3f22),black=material(0x252223)
      function wire(a,b){
        const v=new T.Vector3(...b),u=new T.Vector3(...a),mid=u.clone().lerp(v,.5)
        const o=item(disk,black,mid.x,mid.y,mid.z,.026,u.distanceTo(v),.026)
        o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
      }
      wire([0,16,15],[0,11,15])
      for(const k of sides){
        const elbow=[k*3.4,11+k*.62,15+k*2]
        wire([0,11,15],elbow)
        for(const j of sides){
          const pin=[elbow[0]+k*j*1.31,elbow[1]-.86,elbow[2]-j*1.8]
          wire(elbow,pin)
          item(disk,k===1&&j===1?black:red,...pin,1.86,.055,.83).rotation.set(.48*j,.43*k,.25*j)
        }
      }
      // Small, hand-drawn colour studies based on the NGA E103 catalogue.
      // No borrowed textures. Hangs and sizes are illustrative.
      function study(x,z,angle,portrait){
        const canvas=document.createElement('canvas')
        canvas.width=360;canvas.height=440
        const ctx=canvas.getContext('2d')
        function oval(a,b,w,h,color,turn=0){
          ctx.beginPath();ctx.ellipse(a,b,w,h,turn,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
        }
        ctx.fillStyle=portrait?'#95553b':'#54877d';ctx.fillRect(0,0,360,440)
        if(portrait){
          oval(170,382,152,180,'#202333',-.16)
          oval(182,132,90,119,'#302627',.14)
          oval(183,156,64,97,'#e9ae83',.16)
          oval(171,77,72,35,'#292328',-.28)
          for(const u of [154,215])oval(u,147,17,5,'#36434a',.1)
          oval(177,173,4,30,'#985b40',.19)
          oval(173,216,16,5,'#b23933')
          oval(221,352,76,98,'#6694ac',.36)
          oval(211,294,39,47,'#f4c699');oval(213,267,46,19,'#ce8174')
        }else{
          for(let i=0;i<13;i++){
            ctx.fillStyle=i%2?'#efe0be':'#3d3035'
            ctx.fillRect(9+i*15,92,15,96)
          }
          oval(258,134,40,66,'#d08862',.24)
          oval(254,266,71,95,'#32486a')
          for(let i=0;i<7;i++)for(let j=0;j<5;j++){
            ctx.fillStyle=(i+j)%2?'#b1422e':'#f6c264'
            ctx.fillRect(10+i*35,280+j*30,35,30)
          }
        }
        const texture=own(new T.CanvasTexture(canvas));texture.colorSpace=T.SRGBColorSpace
        const paint=own(new T.MeshBasicMaterial({map:texture}))
        const g=new T.Group();g.position.set(x,1.61,z);g.rotation.y=angle;root.add(g)
        mesh(g,0,0,0,1.52,1.82,.12,cream,'frame')
        mesh(g,0,0,.068,1.34,1.64,.016,paint,'study')
      }
      study(16, .17,0,true)
      study(20, .17,0,false)

      for(const [x,h,z] of [[0,6,6],[-2,8,19],[18,4.8,5]]){
        const lamp=new T.PointLight(0xfff1da,26,13,2)
        lamp.position.set(x,h,z);root.add(lamp)
      }
      if(origin)for(const [u,v] of seats){
        const [x,z]=world(u,v),matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        addBench(parent,matrix,origin)
      }
      return true
    }}
}
