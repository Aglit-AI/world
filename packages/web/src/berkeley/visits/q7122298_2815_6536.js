// map-ref: Q7122298 · Grace Nicholson Building · 46 N Los Robles Ave.
// National Register 77000300, p11, Jan 31 1977. North RIGHT, street at top.
// https://npgallery.nps.gov/NRHP/GetAsset/NRHP/77000300_text#page=11
// USC PAM Exterior 2024 and IMG_0094 on https://pacificasiamuseum.usc.edu/who-we-are/
// Historic plan fit only. Current partitions, clear widths, gate motion,
// garden layout, grade, lighting, display cases and finishes estimated.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='Q7122298',name='USC Pacific Asia Museum',sides=[-1,1]
const sand='#d9c2a4',lime='#f3e7cf',jade='#286953',iron='#214539',gold='#c19855',oak='#643b30'
export function apply(data,frame,key,i,j){
  if(i!==2815||j!==6536)return
  const tile=(u,v)=>[(i+u/4096-frame.ox)*frame.span,(j+v/4096-frame.oz)*frame.span]
  const points=[[1055,3428],[1054,3366],[1159,3365],[1159,3427]].map(p=>tile(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||b.tiered||b.residence)continue
    if(b.rim?.length!==1||b.rim[0].length!==4)continue
    const ring=b.rim[0],west=ring.findIndex(([x,z])=>Math.hypot(x-points[0][0],z-points[0][1])<.3)
    if(west<0||!points.every(([x,z],n)=>Math.hypot(x-ring[(west+n)%4][0],z-ring[(west+n)%4][1])<.3))continue
    const [ox,oz]=tile(1057.6,3397),a=Math.atan2(1,104.5),c=Math.cos(a),s=Math.sin(a)
    const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    // The December 2026 tile omits the void. Opposite winding keeps
    // roof triangles and climb footprint off the open sky over the patio.
    const court=[[11.2,-7.1],[11.2,7.1],[32,7.1],[32,-7.1]]
    const art=visit(world,local,a,west)
    b.rim=[ring,court.map(p=>world(...p))]
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:9.2,levels:2,
      shape:'flat',pitched:false,unknown:false,colour:sand,tile:jade})
    return
  }
}
function visit(world,local,a,west){
  const [ox,oz]=world(0,0),door={x:ox,z:oz,normal:a-Math.PI/2,length:2.2,primary:true}
  const rooms=[],doors=[],features=[],footprints=[],obstacles=[],pieces=[],lamps=[],benches=[]
  const plan={id:'1',building:id,revision:1,partial:true,estimated:true,trainingEligible:false,
    source:'https://npgallery.nps.gov/NRHP/GetAsset/NRHP/77000300_text#page=11',
    y:0,floorLabel:'First floor',rooms,doors,features,footprints,links:[],furniture:[]}
  const plans=[plan]
  const room=(key,name,x,z,w,d)=>rooms.push({id:key,name,x,z,w,d,kind:key==='passage'?'hall':'room'})
  room('passage','Entrance passage',0,-1.5,11.2,3)
  room('south','South gallery',5.4,1.5,5.8,13.4)
  room('north','North gallery',5.4,-14.9,5.8,13.4)
  room('garden','Courtyard',11.2,-7.1,20.8,14.2)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const gap=(x,z,w,d)=>doors.push([x,z,w,d])
  gap(0,0,0,door.length)
  features.push({id:id+'-west',kind:'exit',name:'Los Robles Avenue',x:0,z:0,publicEntry:true,outdoors:true,to:[]})
  const add=(x,z,y,w,h,d,color,hit=false)=>pieces.push({x,z,y,w,h,d,color,hit})
  const wall=(x,z,w,d,h=4.4,color=sand)=>add(x,z,h/2,w,h,d,color,true)
  // Wall segments share the cut coordinates with both map and collision.
  function cut(x,z,alongX,lo,hi,openings,h=4.4){
    let cursor=lo
    function span(l,r,bottom,top){
      if(r<=l)return
      const mid=(l+r)/2
      add(x+(alongX?mid:0),z+(alongX?0:mid),(bottom+top)/2,
        alongX?r-l:.24,top-bottom,alongX?.24:r-l,sand,true)
    }
    for(const [at,w] of openings){
      span(cursor,at-w/2,0,h)
      span(at-w/2,at+w/2,2.75,h)
      gap(x+(alongX?at:0),z+(alongX?0:at),alongX?w:0,alongX?0:w)
      for(const k of sides){
        const p=at+k*(w/2+.055)
        add(x+(alongX?p:0),z+(alongX?0:p),1.38,alongX?.11:.32,2.76,alongX?.32:.11,jade)
      }
      cursor=at+w/2
    }
    span(cursor,hi,0,h)
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    add(x,z,-.586,r.w,1.108,r.d,r.id==='garden'?'#b5afa1':'#c59e79')
    if(r.id!=='garden')add(x,z,4.48,r.w,.16,r.d,lime)
  }
  for(const k of sides){
    cut(0,k*1.5,true,0,11.2,[[8.5,1.8]])
    wall(5.4,k*8.2,.24,13.4)
    wall(8.3,k*14.9,5.8,.24)
    wall(11.2,k*11,.24,7.8)
    // Historic gallery cases, with a clear route around both ends.
    for(const z of [4.3,9,12.5]){
      const x=z===4.3?6.52:8.25
      wall(x,k*z,1.15,1.5,.77,oak)
      add(x,k*z,1.38,1.1,1.22,1.45,'glass')
      add(x,k*z,1.04,.49,.54,.49,k===1?'#64918a':'#aa7446')
      add(x,k*z,2,1.16,.055,1.51,gold)
    }
    for(const z of [4,8,12])lamps.push([8.4,4.25,k*z])
    // Lattice windows with recessed reveals and a real gap in the wall.
    const z=k*7.1
    for(const x of [13.8,19,24.2,29.4]){
      add(x,z,.48,5.2,.96,.32,sand,true)
      add(x,z,6.08,5.2,6.24,.32,sand,true)
      add(x,z,1.96,5.16,2,.04,'glass',true)
      for(let n=-3;n<=3;n++)add(x+n*.85,z,1.96,.075,2,.22,jade)
      for(const y of [1,1.38,2.56,2.94])add(x,z,y,5.2,.075,.19,jade)
      add(x,z-k*.3,4.6,5.2,.19,.94,jade)
    }
    // Recess beyond the glass ends at the non-visitor boundary.
    wall(21.6,k*10.2,20.8,.28,4.4,oak)
    add(21.6,k*8.7,-.16,20.8,.32,3.2,oak)
    add(21.6,k*8.7,4.5,20.8,.2,3.2,lime)
    for(const x of [15.3,27.3]){
      benches.push([x,k*5.9])
      add(x,k*5.9,.44,2.3,.16,.56,lime,true)
      for(const q of sides)add(x+q*.83,k*5.9,.18,.3,.36,.46,sand)
    }
  }
  cut(11.2,0,false,-7.1,7.1,[[0,2.2],[6.05,1.4]],9.2)
  wall(32,0,.3,14.2,9.2)
  for(const x of [2,5.1,9.8])lamps.push([x,4.25,0])
  // Pool halves leave a flush stone bridge on the passage axis.
  for(const k of sides){
    wall(21.6,k*2.17,10.4,2.42,.27,'#397778')
    for(const z of [.96,3.38])wall(21.6,k*z,10.6,.15,.35,lime)
    for(const x of [16.35,26.85])wall(x,k*2.17,.15,2.4,.35,lime)
    for(let j=0;j<6;j++){
      const x=17.3+j*1.72,z=k*(2.6+.23*Math.sin(j*7))
      add(x,z,.25,.84,.4,.71,'#787465')
      for(let n=-1;n<=1;n++)add(x+n*.23,z,.55+.11*n,.38,.44+.13*n,.54,n?'#51704a':'#799455')
    }
    for(let j=0;j<5;j++)wall(17.1+j*2.25,k*.96,.18,.18,.8,lime)
    add(21.6,k*.96,.83,9.3,.13,.21,lime)
  }
  // Recessed street portal, central ironwork, tiled upper gallery.
  for(const k of sides){
    wall(0,k*2.4,.34,2.6,9.2)
    wall(-.81,k*3.7,1.62,.34,9.2)
    // The two flanking ranges have actual recessed panes, a solid
    // spandrel between storeys and a closed return at the back.
    for(const [l,r] of [[3.7,4.35],[6.05,6.35],[8.05,8.35],[10.05,10.35],[12.05,15.34]])
      wall(-1.55,k*(l+r)/2,.36,r-l,9.2)
    for(const [lo,hi] of [[0,.72],[3.18,5.07],[7.53,9.2]])
      add(-1.55,k*8.2,(lo+hi)/2,.36,hi-lo,7.7,sand,true)
    wall(4.9,k*9.52,.22,11.64,9.2,oak)
    for(const h of [0,4.4,8.8])add(1.72,k*9.52,h-.1,6.34,.2,11.64,oak)
    for(let j=0;j<12;j++){
      const u=(j+.5)*1.1/12,h=2.45+Math.sqrt(1.21-u*u)
      add(0,k*u,(h+9.2)/2,.34,9.2-h,1.1/12,sand,true)
      add(-.19,k*u,h+.1,.12,.22,.1,lime)
    }
    for(const z of [5.2,7.2,9.2,11.2])for(const y of [1.95,6.3]){
      add(-1.54,k*z,y,.045,2.46,1.7,'glass',true)
      for(let n=-3;n<=3;n++)add(-1.61,k*z+n*.22,y,.095,2.28,.036,iron)
      for(const h of [-.93,0,.93])add(-1.66,k*z,y+h,.07,.055,1.69,gold)
    }
    wall(-.95,k*2.7,1.1,1,.47,lime)
    add(-.95,k*2.7,.88,.61,.82,.62,'#928c79')
    add(-1.14,k*2.7,1.44,.53,.52,.54,'#a59e89')
  }
  for(let j=-50;j<=50;j++){
    const z=j*.306,y=9.2+.69*Math.pow(Math.abs(j)/50,10)
    for(let n=0;n<5;n++)add(-2.26+n*.44,z,y+n*.21,.48,.22,.31,(j+n)%3?jade:'#44866b')
  }
  for(const x of [11.2,32])add(x,0,9.16,1.24,.21,14.4,jade)
  for(const k of sides)add(21.6,k*7.1,9.16,20.8,.21,1.2,jade)
  // First-floor collision records in plan metres, clipped at the room edge.
  const contacts=pieces.filter(p=>p.hit&&p.y-p.h/2<2)
  for(const p of contacts)for(const r of rooms){
    const l=Math.max(p.x-p.w/2,r.x),u=Math.min(p.x+p.w/2,r.x+r.w)
    const t=Math.max(p.z-p.d/2,r.z),v=Math.min(p.z+p.d/2,r.z+r.d)
    if(u<=l||v<=t)continue
    footprints.push({kind:p.h>2?'partition':'furniture',points:[[l,t],[u,t],[u,v],[l,v]]})
    obstacles.push([(l+u)/2,0,(t+v)/2,u-l,p.h,v-t])
  }
  let floor,terrain,origin,last=0,open=0
  const leaves=sides.map(k=>({k,x:0,z:k*.55,angle:0}))
  for(const leaf of leaves){
    leaf.outline={kind:'partition',points:[]}
    leaf.bounds=[0,0,leaf.z,.096,2.4,1.1]
    obstacles.push(leaf.bounds)
    footprints.push(leaf.outline)
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return obstacles
    return obstacles.slice(0,-leaves.length).concat(leaves.map(l=>[.55,0,l.k*1.1,1.1,2.4,.096]))
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin||floor==null)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const near=Math.abs(x)<4&&Math.abs(z)<2.5&&Math.abs(p.y-origin.y-floor)<3
    if(leaves[0].outline.points.length&&open===(near?1:0))return
    open=Math.max(0,Math.min(1,open+(near?1:-1)*dt*3))
    for(const leaf of leaves){
      const ang=leaf.angle=-leaf.k*open*Math.PI/2
      leaf.x=.55*Math.sin(open*Math.PI/2)
      leaf.z=leaf.k*(1.1-.55*Math.cos(ang))
      const C=Math.cos(ang),S=Math.sin(ang)
      leaf.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
        [leaf.x+.048*i*C+.55*j*S,leaf.z-.048*i*S+.55*j*C])
      leaf.bounds[0]=leaf.x
      leaf.bounds[2]=leaf.z
      leaf.bounds[3]=.096*C+1.1*Math.abs(S)
      leaf.bounds[5]=1.1*C+.096*Math.abs(S)
      if(leaf.mesh){
        leaf.mesh.position.set(leaf.x,0,leaf.z)
        leaf.mesh.rotation.y=ang
      }
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        Object.assign(leaf.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(a+ang),s:Math.sin(a+ang)})
      }
    }
    // mini.js caches geometry by floor identity. Renew only in motion.
    plans[0]={...plan}
  }
  // Keep the open roof perimeter. The court enclosure is mounted above.
  const innerRingArt={splitContact:()=>true,drawElevation:()=>true}
  return {id,door,entryId:id+'-west',approach:8,pitch:-.09,wall(){},innerRingArt,
    components:[{id:id+'-lattice',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:id+'-lamp-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',color:'#ffdfad',control:'always',groupId:id}}))],
    splitContact:n=>n===west,tickEntry:update,
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x< -2||x>50.6||Math.abs(z)>15.6)return false
      if(contacts.some(p=>Math.abs(x-p.x)<p.w/2+.28&&Math.abs(z-p.z)<p.d/2+.28))return true
      if(leaves.some(p=>{
        const u=x-p.x,v=z-p.z,C=Math.cos(p.angle),S=Math.sin(p.angle)
        return Math.abs(u*C-v*S)<.32&&Math.abs(u*S+v*C)<.83
      }))return true
      return !locate(x,z)&&x>=-1.55&&!(x<0&&Math.abs(z)<3.5)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(locate(x,z))return floor
      if(x<0&&x>=-6&&Math.abs(z)<1.6)return floor+(terrain(X,Z)-floor)*(-x/6)
    },
    mapAt(X,Z,y){
      if(floor==null)return
      const [x,z]=local(X,Z),r=locate(x,z)
      if(!r||x<=0||Math.abs(y+terrain(ox,oz)-floor)>1.4)return
      return {id:'1',name,plans,x,z,room:r.name,obstacles,reviewObstacles,planAngle:-a,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      origin=offset
      floor=ground(ox,oz)+.09
      for(const r of rooms)for(const i of [0,.5,1])for(const j of [0,.5,1])
        floor=Math.max(floor,ground(...world(r.x+i*r.w,r.z+j*r.d))+.065)
      if(!store)return
      const y=offset.y+floor
      for(const p of pieces)if(p.hit){
        const [X,Z]=world(p.x,p.z)
        store.add(solid(X+offset.x,Z+offset.z,p.w/2,p.d/2,a,y+p.y-p.h/2,y+p.y+p.h/2,
          p.h>2?'wall':'thing',{noGrip:true}))
      }
      for(const r of rooms){
        const [X,Z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(X+offset.x,Z+offset.z,r.w/2,r.d/2,a,y-1.14,y,'smooth'))
      }
      for(const leaf of leaves){
        // A streamed rebuild can retain a fully open gate. Match the
        // mesh immediately, since a settled leaf skips the next update.
        const [X,Z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(X+offset.x,Z+offset.z,.048,.55,a+leaf.angle,y,y+2.4,'smooth',
          {sweepRadius:2.1,noGrip:true}))
      }
    },
    drawElevation(b,{i,T,box,quad,parent}){
      if(i!==west)return false
      const y=floor??b.base
      b.doors.push({...door,y})
      const root=new T.Group()
      root.position.set(ox,y,oz)
      root.rotation.y=a
      parent.add(root)
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0x9bc4b7,transparent:true,opacity:.24,roughness:.17,depthWrite:false})
      const metal=new T.MeshLambertMaterial({color:0x20463e})
      const lens=new T.MeshLambertMaterial({color:0xffebc4,emissive:0xffcf88})
      function part(target,x,h,z,w,H,d,material){
        const m=new T.Mesh(cube,material)
        m.position.set(x,h,z)
        m.scale.set(w,H,d)
        m.userData.glass=material===glass
        m.userData.lightSource=material===lens
        target.add(m)
        return m
      }
      for(const p of pieces){
        const [X,Z]=world(p.x,p.z)
        if(p.color==='glass')part(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
        else box(X,y+p.y,Z,p.w,p.h,p.d,a,p.color)
      }
      // Stone courses, flush grout and occasional warmer flagstones.
      for(const r of rooms){
        const nx=Math.ceil(r.w/.91),nz=Math.ceil(r.d/.71)
        const w=r.w/nx,d=r.d/nz
        for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
          const [X,Z]=world(r.x+(j+.5)*w,r.z+(k+.5)*d)
          const tone=(j*31+k*13)%7
          box(X,y-.016,Z,w-.013,.032,d-.013,a,r.id==='garden'?
            (tone<2?'#beb8aa':'#cac4b7'):(tone<2?'#d0ac87':'#dbbc97'))
        }
      }
      if(terrain){
        const pt=(x,z)=>{
          const [X,Z]=world(x,z)
          return [X,y+(terrain(X,Z)-y)*(-x/6),Z]
        }
        for(let j=-12;j<0;j++)for(let k=-2;k<2;k++){
          const x=j/2,z=k*.8
          quad(pt(x,z),pt(x,z+.8),pt(x+.5,z+.8),pt(x+.5,z),j%2?sand:lime)
        }
      }
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g)
        g.position.set(leaf.x,0,leaf.z)
        g.rotation.y=leaf.angle
        for(let j=-4;j<=4;j++)part(g,0,1.2,j*.132,.065,2.4,.034,metal)
        for(const h of [.06,.43,1.3,2.05,2.36])part(g,0,h,0,.09,.075,1.1,metal)
        for(const h of [.84,1.67])for(const k of sides)
          part(g,0,h,0,.08,.73,.042,metal).rotation.x=k*.76
      }
      for(const [x,h,z] of lamps){
        part(root,x,h+.09,z,.48,.14,.48,metal)
        part(root,x,h,z,.41,.055,.41,lens)
        const light=new T.PointLight(0xffdfad,12,6.5,2)
        light.position.set(x,h-.09,z)
        root.add(light)
      }
      for(const [x,z] of benches){
        const [X,Z]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(2.3/2.78,1,1))
        addBench(parent,matrix.setPosition(X,y,Z),origin)
      }
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lens.dispose()
      })
      return true
    }}
}
