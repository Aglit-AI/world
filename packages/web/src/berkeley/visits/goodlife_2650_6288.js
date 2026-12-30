// map-ref: davis-rmi-sensory-reception
// UC Davis Robert Mondavi Institute, Sensory Building, 2026-12-28.
// https://rmi.ucdavis.edu/tours — the tour starts inside the double doors
// on the right beyond the Good Life Garden, at Centers of Excellence.
// UC Davis 2025 tour diagram, building 1 (date from asset filename):
// https://rmi.ucdavis.edu/sites/g/files/dgvnsk2226/files/styles/sf_large_width/public/media/images/Tour%20General%20Information%202025%208-25.jpeg?itok=3YrGevZs
// https://rmi.ucdavis.edu/facilities — Honey and Pollination Center is in
// the complex. No assumption of walk-in access to its offices or tastings.
// Garden planting, ochre panels and overhead steel. Photos
// from garden and vineyard sides, capture dates unresolved:
// https://publicgarden.ucdavis.edu/sites/g/files/dgvnsk1546/files/styles/sf_landscape_16x9/public/media/images/23263289534_66321d3f2b_o.jpg?h=c9f93661&itok=WskawGd9
// https://publicgarden.ucdavis.edu/sites/g/files/dgvnsk1546/files/styles/sf_landscape_16x9/public/media/images/54026171463_e70199eae5_o.jpg?h=75f76a70&itok=VwNEQ490
// https://delaruelab.ucdavis.edu/sites/g/files/dgvnsk12306/files/styles/sf_landscape_16x9/public/media/images/RMIsunset_medium.jpg?h=af5dbc32&itok=sSZtYCvW
// https://www.zgf.com/images/2008_10_Hero-Image-1500x700.png?w=1600
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2650/6288.pbf
// Single 5 m exterior ring west of the garden, path end (-116.3,137.3)
// relative to 38.534,-121.75. High confidence wing and approach. No
// measured interior drawing found. Right bay offset, clear width, leaf
// travel, lobby extent, planting and furnishings are estimates. Only the
// tour gathering room is modeled. Remaining building stays closed.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='uc-davis-rmi-sensory',name='Robert Mondavi Institute · Sensory Building'
const lobby='Centers of Excellence · Reception',gap=1.92,H=3.48
const sides=[-1,1],white='#f4ede0',iron='#374347',pale='#d5c5ae',clay='#bd5e34'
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
  const [cx,cz]=frame.position(38.534,-121.75)
  const near=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<1.35
  const shells=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.[0]&&Math.hypot(h.x-cx+131,h.z-cz-133)<85)shells.add(h)
  const matches=[...shells].filter(h=>[[-135.5,109.3],[-128.9,124.2],[-133.6,126.1],[-123.3,152.7],[-146.7,162.5],[-163.5,121.4]]
    .every(([a,b])=>h.rim[0].some(p=>near(p,a,b))))
  if(matches.length!==1)return
  const host=matches[0]
  if(host.protected||host.authored||host.model||host.part||host.lift||host.profile||host.residence||host.tiered||host.campusArt)return
  const ring=host.rim[0],a=ring.find(p=>near(p,-133.6,126.1)),b=ring.find(p=>near(p,-123.3,152.7))
  const edge=ring.findIndex((p,n)=>p===a&&ring[(n+1)%ring.length]===b||p===b&&ring[(n+1)%ring.length]===a)
  if(edge<0)return
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const ox=a[0]+6.92*c,oz=a[1]-6.92*s
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [shell,...holes]=host.rim.map(r=>r.map(p=>local(...p)))
  const outline=[[-4,0],[4,0],[4,5.6],[-4,5.6]]
  const occupied=([x,z])=>Math.abs(x)<4.1&&z> -2.5&&z<5.7
  const overlaps=r=>r.some(occupied)||outline.some(p=>inside(r,...p))||inside(r,0,2)
  if(holes.some(overlaps)||[...shells].some(h=>h!==host&&overlaps(h.rim[0].map(p=>local(...p)))))return
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([x,z,k])=>{
      const p=local(x,z)
      return k==='mapped'||!occupied(p)&&!plaza(...p)
    })
  // UC Davis Campus Map Book (2021), sheet 15, and OpenFreeMap
  // 20261220 z14/2650/6288: the path to the breezeway turns across
  // the garden at (9.77,-12.09). Straight ahead is the North wall.
  // The mapped footway already crosses this junction. Put the whole
  // turn on its atlas and support instead of drawing through that road.
  const paths=[[[-3,-10],[-3,-14],[12,-14],[12,-10]].map(p=>world(...p))]
  const plazaArt={paths,finish(ctx){
    ctx.translate(ox,oz);ctx.rotate(-yaw)
    ctx.fillStyle=pale;ctx.fillRect(-3,-14,15,4)
    ctx.strokeStyle='#887b68';ctx.lineWidth=.12
    ctx.beginPath()
    for(let x=-2;x<12;x+=2){ctx.moveTo(x,-14);ctx.lineTo(x,-10)}
    ctx.stroke()
    // Flush bands turn toward the breezeway. Width and joints estimated.
    for(const r of [1,3]){
      ctx.beginPath();ctx.arc(2,-10,r,Math.PI,1.5*Math.PI)
      ctx.lineTo(12,-10-r);ctx.strokeStyle='#ae7951';ctx.lineWidth=.29;ctx.stroke()
    }
  }}
  const xs=paths[0].map(p=>p[0]),zs=paths[0].map(p=>p[1])
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
  const size=128 // streets.js cell
  for(let u=Math.floor(left/size)*size;u<right;u+=size)
    for(let v=Math.floor(top/size)*size;v<bottom;v+=size){
      const k=key(u,v)
      if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
      data.cells.get(k).sites.push({kind:'plaza',plaza:plazaArt,x0:Math.max(u,left),z0:Math.max(v,top),
        x1:Math.min(u+size,right),z1:Math.min(v+size,bottom)})
    }
  const art=visit(world,local,shell,holes,outline,edge,yaw,c,s)
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,levels:1,height:5,
    pitched:false,unknown:false,shape:'flat',tile:'#99968e',colour:clay})
  // parks.flowerSite rechecks both new and existing patches via roads.surface.
  // Keep the beds outside both the floor and the continuous garden walk.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>inside(outline,...local(x,z))||plaza(...local(x,z))||!!prior?.(x,z)
  }
}

// Turn from the campus footway across the garden to the reception apron.
const plaza=(x,z)=>z<=0&&z>=-14&&(Math.abs(x)<=3||z<=-10&&x>=-3&&x<=12)
function visit(world,local,shell,holes,outline,edge,yaw,c,s){
  const track=.16,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,width:gap,thresholdDepth:2+track,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const spans=[{x:-4,z:0,w:8,d:5.6,kind:'hall',name:lobby}]
  const plans=[{building:id,id:'G',floorLabel:'Ground',y:0,revision:2,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms:spans,footprints:[],doors:[[0,track,gap,0]],
    features:[{id:id+'-main',kind:'exit',name:'Good Life Garden',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-honey',kind:'service',name:'California honey',x:-2.1,z:4.03,to:[]},
      {id:id+'-tour',kind:'service',name:'Tour reception',x:1.6,z:3.56,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://rmi.ucdavis.edu/tours'}]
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
  for(const ring of [shell,...holes])for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    if(ring===shell&&i===edge){
      for(const p of [a,b])line(p,[Math.sign(p[0])*4,0],.18,-.9,5,clay,true)
      piece(0,-.04,8,.08,H,H+.12,clay,true).noGrip=true
      piece(0,0,8,.18,H+.12,5,clay,true)
    }else line(a,b,.18,-.9,5,clay,true)
  }
  fixed(0,5.52,8,.16,H,white)
  for(const k of sides){
    fixed(k*3.92,2.76,.16,5.36,H,white)
    // Break the fixed glass at the frames. Each jamb spans the head
    // and has its real depth, independently of the moving panel.
    for(const x of [1,2.49,3.96])fixed(k*x,0,.08,.16,H,iron)
    for(const [a,b] of [[1.04,2.45],[2.53,3.92]]){
      fixed(k*(a+b)/2,0,b-a,.048,2.85,'glass')
      piece(k*(a+b)/2,0,b-a,.048,2.94,H,'glass',true).noGrip=true
      piece(k*(a+b)/2,0,b-a,.16,2.85,2.94,iron,true).noGrip=true
    }
    piece(k*3.84,-1.82,.12,.12,-.34,3.29,iron,true).noGrip=true
    piece(k*3.84,-1.04,.16,1.92,3.29,3.41,iron)
    piece(k*3.8175,2.76,.045,5.36,0,.14,iron)
  }
  piece(0,0,gap,.048,2.94,H,'glass',true).noGrip=true
  piece(0,0,gap,.16,2.85,2.94,iron,true).noGrip=true
  piece(0,-1.04,8,1.92,3.41,H,'#99a1a3',true).noGrip=true
  for(let n=-5;n<=5;n++)piece(n*.72,-1.04,.06,1.92,3.3,3.41,iron)
  const seat=[-2.14,4.94,2.78,.58]
  fixed(...seat,.52,'#896243',true)
  piece(1.6,4.17,2.47,.72,0,1.03,'#986344',true).noGrip=true
  piece(1.6,4.17,2.56,.81,1.03,1.095,'#ddd4bf',true).noGrip=true
  obstacles.push([1.6,0,4.17,2.56,1.095,.81])
  furnishings.push([1.6,4.17,2.56,.81])
  for(let j=-7;j<=7;j++)piece(1.6+j*.155,3.805,.015,.02,.1,1,clay)
  piece(2.37,4.34,.52,.075,1.095,1.42,iron)
  // Fall Friends Welcome, RMI Feb 2015 p.4: posters and honey
  // samples in this lobby. Interpretive display, not a permanent
  // installation claim. UC Davis sensory panel, July 7 2023:
  // https://caes.ucdavis.edu/news/more-taste-test-what-its-be-trained-sensory-panel
  // https://rmi.ucdavis.edu/sites/g/files/dgvnsk2226/files/files/page/%2340%20E-news_Feb-2015.pdf#page=4
  piece(-2.14,5.39,2.7,.1,1.18,2.56,iron)
  for(const x of [-3.01,-2.14,-1.27]){
    piece(x,5.27,.33,.34,2.56,2.59,iron)
    lights.push([x,2.5225,5.19])
  }
  for(const x of [-2.6,0,2.6])for(const z of [1.1,3.9])lights.push([x,H-.04,z])
  for(const x of [-2,2])lights.push([x,3.3725,-1])
  for(let i=1;i<8;i++)piece(0,i*.7,7.59,.009,0,.003,'#a79f92')
  const beds=[-4.25,4.25,7.1].flatMap(x=>[-4,-7.55].map(z=>({x,z,lo:0})))
  let base,ground,origin,last=0,progress=0,bound=false
  const leaves=sides.map(k=>({k,x:k*gap/4,z:track,w:gap/2,d:.086,a:0}))
  const openX=gap/2+gap/4+.06
  const route=obstacles.slice()
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    // Check the actual swept positions, including partially opened leaves.
    update()
    return route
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
      const f=Math.max(0,Math.min(1,3-Math.abs(x),(10+z)/6))
      const paving=g+(z<=-10?.082:.015)
      grid.set(key,paving+(base-paving)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:id+'-main',approach:9,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},roof(){return false},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>60||Math.abs(z)>90)return false
      update()
      if(beds.some(p=>Math.abs(x-p.x)<.68&&Math.abs(z-p.z)<1.38))return true
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(Math.abs(x)<gap/2&&z>=-.12&&z<track)return false
      return inside(shell,x,z)&&!inside(outline,x,z)&&!holes.some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(x< -4||x>12||z>5.6||z< -14)return
      update()
      if(inside(outline,x,z))return base
      if(plaza(x,z)&&z> -10)return grade(x,z)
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
      for(const r of spans)for(let x=r.x;x<=r.x+r.w;x+=3)for(let v=-4;v<=6;v++)
        base=Math.max(base,sample(...world(x,v))+.05)
      for(const bed of beds)bed.lo=sample(...world(bed.x,bed.z))-base
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }
      for(const bed of beds){
        const [x,z]=world(bed.x,bed.z)
        store.add(solid(x+offset.x,z+offset.z,.68,1.38,yaw,offset.y+base+bed.lo-.25,offset.y+base+bed.lo+.29,'thing',{noGrip:true}))
      }
      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base-.16,offset.y+base,'roof'))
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
      // Keep the 160 mm ground slab and 120 mm lid on their contacts.
      const [mx,mz]=world(0,2.8)
      box(mx,y-.08,mz,8,.16,5.6,yaw,'#8d8981')
      box(mx,y+H+.06,mz,8,.12,5.6,yaw,white)
      if(ground)for(let x=-3;x<3;x++)for(let z=-10;z<0;z++){
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#aaa194'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      // Raised kitchen garden beds outside the paved return path.
      for(const bed of beds){
        const h=y+bed.lo
        const plant=(u,v,k,w,t,d,color)=>{
          const [a,b]=world(bed.x+u,bed.z+v)
          box(a,h+k,b,w,t,d,yaw,color)
        }
        plant(0,0,.01,1.36,.56,2.76,'#8f5e42')
        plant(0,0,.295,1.23,.022,2.62,'#524135')
        for(let j=0;j<6;j++)for(const k of sides){
          const v=(j-2.5)*.42,x=.31*k
          plant(x,v,.43,.34,.28,.31,j%2?'#78995c':'#526f48')
          plant(x,v,.59,.19,.13,.18,j%3?'#92ad65':'#dec05a')
        }
      }
      const root=new T.Group()
      const [ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:2.8,w:8,t:5.6,bottom:-.2,top:H},
        {x:0,z:-1,w:8,t:2,bottom:-.2,top:3.48}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-4,4,-5.6,0]])
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=160
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#253747';ctx.fillRect(0,0,1024,160)
      ctx.font='bold 75px sans-serif';ctx.textAlign='center';ctx.fillStyle='#f2eadc'
      ctx.fillText('Centers of Excellence',512,106,974)
      const sign=new T.CanvasTexture(canvas)
      sign.colorSpace=T.SRGBColorSpace
      const panel=new T.MeshBasicMaterial({map:sign})
      const geo=new T.BoxGeometry()
      root.addEventListener('removed',()=>geo.dispose())
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        rain.delete(root);release?.()
        sign.dispose();panel.dispose()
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
      mesh(root,-2.48,1.93,-.1,2.54,.397,.021,panel,'centers')
      // Interior face of the existing sign. Facing out, local +x
      // is right. Keep the direction on the fixed panel, off the leaves.
      function printPanel(x,h,z,w,t,angle,key,paint){
        const sheet=document.createElement('canvas')
        sheet.width=1024;sheet.height=Math.round(1024*t/w)
        const pen=sheet.getContext('2d')
        pen.textAlign='center';paint(pen,sheet.height)
        const map=new T.CanvasTexture(sheet)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map})
        const plane=new T.PlaneGeometry(w,t),item=new T.Mesh(plane,mat)
        item.position.set(x,h,z);item.rotation.y=angle
        item.userData={componentId:id+'-'+key,glass:false,lightSource:false}
        root.add(item)
        geo.addEventListener('dispose',function remove(){
          geo.removeEventListener('dispose',remove)
          map.dispose();mat.dispose();plane.dispose()
        })
      }
      printPanel(-2.48,1.93,-.088,2.54,.397,0,'return',(p,h)=>{
        p.fillStyle='#253747';p.fillRect(0,0,1024,h)
        p.fillStyle='#fff5d6';p.font='bold 62px sans-serif'
        p.fillText('Good Life Garden',512,67)
        p.font='48px sans-serif';p.fillText('Turn right at the path for parking  →',512,132,978)
      })
      printPanel(-2.14,1.89,5.339,2.6,1.27,Math.PI,'honey',(p,h)=>{
        p.fillStyle='#fff3da';p.fillRect(0,0,1024,h)
        p.fillStyle='#243649';p.font='bold 74px serif';p.fillText('California honey',512,88)
        p.font='32px sans-serif';p.fillText('Three floral sources studied at UC Davis',512,146)
        for(const [i,label] of ['Orange blossom','Sage','Avocado'].entries()){
          const x=182+i*330
          p.fillStyle=['#edb448','#edca78','#7e391c'][i]
          p.beginPath()
          for(let j=0;j<6;j++)p.lineTo(x+96*Math.cos(j*Math.PI/3),280+96*Math.sin(j*Math.PI/3))
          p.closePath();p.fill()
          p.fillStyle='#243649';p.font='bold 32px sans-serif';p.fillText(label,x,432)
        }
      })
      // A line of capped samples on the counter, across from the poster.
      const vial=new T.CylinderGeometry(.076,.076,.172,16)
      const lid=new T.CylinderGeometry(.079,.079,.028,16)
      const samples=[0xf5b33b,0xf7d37f,0x853f20].map((color,n)=>{
        const mat=new T.MeshStandardMaterial({color,roughness:.22})
        const jar=new T.Mesh(vial,mat),cap=new T.Mesh(lid,frame)
        const x=1.53-n*.32
        jar.position.set(x,1.181,4.02);cap.position.set(x,1.281,4.02)
        root.add(jar,cap)
        return mat
      })
      geo.addEventListener('dispose',function releaseJars(){
        geo.removeEventListener('dispose',releaseJars)
        vial.dispose();lid.dispose();for(const m of samples)m.dispose()
      })
      for(const [n,p] of glass.entries()){
        const pane=mesh(root,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,p.d,clear,'pane-'+n,p.a)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.8}
        if(!n)pane.onBeforeRender=update
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.set(leaf.x,0,leaf.z);root.add(group)
        mesh(group,0,1.42,0,leaf.w-.088,2.64,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w-.088,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,z] of [[-2,2.5],[2,2.5]]){
        const lamp=new T.PointLight(0xffecd3,11,7,2)
        lamp.position.set(x,H-.21,z);root.add(lamp)
      }
      if(origin){
        const [x,z]=world(seat[0],seat[1])
        const matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        addBench(parent,matrix,origin)
      }
      return true
    }}
}
