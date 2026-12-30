import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade,preserved} from '../handmade.js'

// 3 Omar Ibn El-Khattab Square, Jaffa Gate. © OpenStreetMap contributors.
// https://www.openstreetmap.org/way/1393420835 (office node 290345536)
// https://commons.wikimedia.org/wiki/File:PikiWiki_Israel_15516_Jerusalem_landscape.JPG
// https://commons.wikimedia.org/wiki/File:In_Jerusalem_6.jpg
// https://www.gov.il/he/government-service-branches/jerusalem-tourism-office
// The upper grilles are visible above the string course. The second floor,
// stairs and back rooms behind them are inferred. OSM reports one level.
const id='jerusalem-tourist-information',name='Tourist Information Center'
const stone='#dbcaae',lime='#eee0c8',shade='#bfa98a',iron='#413e39',oak='#895738'
const blue='#284354',paper='#fff5df',brass='#b88248',height=8.92,upper=4.65,plinth=.6
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const a=frame.position(31.7767,35.2277741),b=frame.position(31.7767472,35.2278919)
  const rear=frame.position(31.7768,35.2278465)
  const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<1.06
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.campusArt||h.model||h.profile||h.part||h.lift||h.residence||h.tiered||h.rim?.length!==1)continue
    const ring=h.rim[0]
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,k)=>{
      const q=ring[(k+1)%ring.length]
      return near(p,a)&&near(q,b)||near(p,b)&&near(q,a)
    })
    if(edge<0)continue
    const art=office(ring,edge)
    if(!art)return
    Object.assign(h,handmade,{name,anchor:art.door,shape:'flat',pitched:false,unknown:false,
      height:height+plinth,levels:2,colour:stone,tile:shade,campusArt:art})
    return
  }
}
function office(ring,edge){
  let [x0,z0]=ring[edge],[x1,z1]=ring[(edge+1)%ring.length]
  if(x1<x0){[x0,x1]=[x1,x0];[z0,z1]=[z1,z0]}
  const half=Math.hypot(x1-x0,z1-z0)/2
  if(half<5.82||half>6.52)return
  const X=(x0+x1)/2,Z=(z0+z1)/2,yaw=Math.atan2(z0-z1,x1-x0)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const outline=ring.map(p=>local(...p))
  const entry={id:id+'-square',x:2.12,z:0,y:0,width:1.96,head:2.46,leaves:2,travel:1.01}
  const wc={id:id+'-wc',x:3.44,z:-4.01,y:0,width:1.22,head:2.31,leaves:1,travel:1.25}
  const openings=[entry,wc]
  const [dx,dz]=world(entry.x,0)
  const door={id:entry.id,x:dx,z:dz,normal:yaw,primary:true,length:entry.width}
  const boxes=[],hits=[],obstacles=[],chairs=[]
  function add(x,y,z,w,h,d,color,kind,angle=0){
    boxes.push([x,y,z,w,h,d,color,angle])
    if(kind)hits.push([x,y,z,w,h,d,kind,angle])
    if(kind==='wall'&&!angle)obstacles.push([x,y-h/2,z,w,h,d])
  }
  function wall(a,b,y,t,z,d=.18,tone=stone){
    if(b>a)add((a+b)/2,(t+y)/2,z,b-a,t-y,d,tone,'wall')
  }
  function floor(a,b,z,v,y,color){
    add((a+b)/2,y-.095,(z+v)/2,b-a,.19,v-z,color,'roof')
  }
  // Keep the three non-street edges on the vector outline.
  for(let i=0;i<outline.length;i++){
    if(i===edge)continue
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
    const w=Math.hypot(x-u,z-v),turn=Math.atan2(z-v,u-x)
    add((x+u)/2,height/2-.6,(z+v)/2,w+.08,height+1.2,.22,stone,'wall',turn)
    add((x+u)/2,height+.19,(z+v)/2,w+.1,.39,.27,shade,'wall',turn)
    add((x+u)/2,height+.42,(z+v)/2,w+.14,.09,.36,lime,null,turn)
  }
  const west=-6.03,east=5.16,back=-6.12,lip=-4.22,foot=1.38,top=-4.23
  floor(west,east,back,.01,0,'#cfbfa9')
  floor(west,top,back,lip,upper,lime)
  floor(west,east,lip,0,upper,lime)
  floor(foot,east,back,lip,upper,lime)
  // Close tapered ends at the remaining wall edges.
  for(const y of [0,upper]){
    add(-6.01,y+2.06,-3.08,.12,4.2,6.16,stone,'wall')
    add(5.17,y+2.06,-3.08,.12,4.2,6.16,stone,'wall')
    wall(west,east,y,y+4.23,back,.14,lime)
    for(let i=0;i<6;i++)add(-5.4+i*1.85,y+3.98,-2.21,.21,.058,3.18,'#fff0c5')
  }
  // Stone apron between the plaza datum and raised floor.
  for(let k=0;k<4;k++){
    const y=(k+1)*plinth/4-plinth
    add(entry.x,y-.39,1.54-.44*k,2.9,.78,.44,k%2?stone:lime,'stair')
  }
  wall(-half,half,-1.4,-.025,0)
  wall(-half,half,4.03,5.08,0)
  wall(-half,half,8.04,height+.4,0)
  for(const [x,r] of [[-2.56,1.95],[entry.x,1.84]]){
    const left=x-r,right=x+r
    for(const u of [left,right]){
      add(u,1.59,.02,.095,3.2,.15,iron)
      add(u+Math.sign(u-x)*.17,1.54,.1,.26,3.08,.24,lime)
    }
    for(const y of [2.5,3.14])add(x,y,.02,r*2,.07,.13,iron)
    for(const d of [-.5,0,.5]){
      const h=3.12+.86*Math.sqrt(1-d*d),low=x>0?2.5:0
      add(x+d*r,(h+low)/2,0,.052,h-low,.105,iron)
    }
    if(x<0){
      add(x,1.27,0,r*2,.07,.11,iron)
      hits.push([x,1.55,0,2*r,3.1,.11,'wall',0])
    }else for(const side of [-1,1]){
      add(x+side*entry.width/2,1.24,.035,.069,2.48,.13,iron)
      const w=r-entry.width/2
      hits.push([x+side*(r-w/2),1.24,0,w,2.48,.12,'wall',0])
    }
  }
  for(const [l,r] of [[-half,-4.51],[-.61,.28],[3.96,half]]){
    wall(l,r,-.02,4.06,0)
    for(let i=0;i<9;i++)add((l+r)/2,.222+.445*i,.106,r-l-.012,.432,.052,[stone,lime,'#ddceb7'][i%3])
  }
  for(const y of [4.99,8.5,9.29])add(0,y,.09,half*2+.08,.155,.38,lime)
  for(const x of [-2.38,2.38]){
    hits.push([x,6.56,0,1.9,3,.1,'wall',0])
    for(let i=-4;i<=4;i++)add(x+i*.226,6.56,.028,i%4===0?.057:.019,2.98,.08,iron)
    for(let i=0;i<=6;i++)add(x,5.1+i*.49,.02,1.89,.039,.09,iron)
    for(const u of [x-1.03,x+1.03])add(u,6.56,.088,.19,3.05,.28,lime)
    add(x,5.15,.14,2.32,.16,.41,shade)
  }
  for(const [l,r] of [[-half,-3.33],[-1.43,1.43],[3.33,half]])wall(l,r,5.08,8.04,0)
  for(const x of [-5.24,-.18,4.86]){
    add(x,3.33,.22,.39,.42,.27,iron)
    add(x,3.31,.35,.29,.28,.072,'#ffedb1')
  }
  // Front desk, brochure pigeonholes, orientation board and waiting seats.
  add(-2.44,.51,-2.67,3.88,1.02,.72,oak,'wall')
  add(-2.44,1.052,-2.67,4.02,.075,.84,'#ede8d9')
  for(let i=0;i<15;i++)add(-4.25+.258*i,.52,-2.296,.19,.88,.041,i%2?'#986444':oak)
  function terminal(x,y,z){
    add(x,y+.22,z,.07,.44,.08,iron)
    add(x,y+.46,z,.65,.405,.081,iron)
    add(x,y+.46,z-.046,.577,.333,.025,blue)
    add(x,y+.03,z-.245,.54,.043,.165,iron)
  }
  for(const x of [-3.52,-1.4])terminal(x,1.09,-2.61)
  const colors=['#c58b43','#446478','#a95036','#48816b','#b9b776']
  function rack(x,y,z){
    add(x,y+1.01,z,1.57,2.02,.3,oak,'wall')
    for(let j=0;j<4;j++){
      for(let k=0;k<5;k++)add(x-.585+.293*k,y+.52+j*.4,z+.172,.251,.33,.078,colors[(k+j)%5])
      add(x,y+.428+j*.4,z+.239,1.56,.069,.063,brass)
    }
  }
  rack(-4.99,0,-3.84)
  rack(-.18,upper,-3.82)
  function chair(x,y,z,angle){
    chairs.push([x,y,z,angle])
    add(x,y+.43,z,.68,.1,.61,blue,'wall')
    add(x,y+.76,z-.27*Math.cos(angle),.68,.65,.11,blue)
    for(const side of [-1,1])for(const d of [-1,1])add(x+side*.25,y+.2,z+d*.21,.049,.41,.048,iron)
  }
  for(const x of [-4.81,-3.98])chair(x,0,-.61,Math.PI)
  for(const x of [-3.39,-1.51]){
    add(x,upper+.4,-2.53,1.76,.8,.83,oak,'wall')
    terminal(x,upper+.8,-2.47)
    chair(x,upper,-3.47,0)
  }
  for(const x of [2.46,4.06])rack(x,upper,-5.82)
  add(3.34,upper+.4,-2.7,2.46,.8,.92,oak,'wall')
  for(const x of [2.72,3.94])chair(x,upper,-1.63,Math.PI)
  // Back stair. The entire tread run is cut out of the upper slab.
  const tread=(foot-top)/25,mid=(back+lip)/2
  for(let k=0;k<25;k++){
    const x=foot-tread*(k+.5),h=upper*(k+1)/25
    add(x,h-.146,mid,tread,.292,lip-back-.12,k%2?stone:lime,'stair')
    add(x+tread*.42,h-.025,mid,.04,.05,lip-back-.14,shade)
    for(const z of [lip-.08,back+.125])if(k%3===0)add(x,h+.487,z,.044,.96,.044,iron)
  }
  wall(west,foot,0,upper,lip,.12,lime)
  for(const [l,r,z] of [[top,foot,lip],[top,foot,back+.09]]){
    add((l+r)/2,upper+1,z,r-l,.08,.096,oak)
    for(let i=0;i<32;i++)add(l+(i+.5)*(r-l)/32,upper+.5,z,.037,1,.038,iron)
    hits.push([(l+r)/2,upper+.5,z,r-l,1,.08,'wall',0])
    obstacles.push([(l+r)/2,upper,z,r-l,1,.08])
  }
  // Toilet with a pocket door and small washbasin.
  const divider=2.78
  add(divider,1.76,(back+wc.z)/2,.12,3.52,wc.z-back,lime,'wall')
  wall(wc.x+wc.width/2,east,0,3.52,wc.z,.15,lime)
  wall(divider,wc.x+wc.width/2,wc.head,3.52,wc.z,.15,lime)
  floor(divider,east,back,wc.z,3.52,lime)
  add(4.51,.255,-5.53,.57,.51,.81,paper,'wall')
  add(4.51,.69,-5.92,.59,.69,.23,paper)
  add(3.19,.43,-5.73,.68,.86,.54,oak,'wall')
  add(3.19,.9,-5.73,.71,.11,.59,paper)
  add(3.19,1.05,-5.94,.055,.25,.08,iron)
  add(3.19,1.63,-6,.65,.78,.04,'#b0c1c5')
  const rect=(id,name,kind,x,z,w,d)=>({id,name,kind,x,z,w,d})
  const plan=(label,y)=>({building:id,id:label,floorLabel:label,revision:1,estimated:true,partial:true,y,
    rooms:[],features:[],doors:[],doorIds:[],footprints:[],windows:[],furniture:[]})
  const g=plan('G',0),up=plan('1',upper)
  const stair=rect('stair','Office stair','stairs',top,back,foot-top,lip-back)
  const stairMarker=(x,to)=>({id:id+'-stair',kind:'stairs',name:stair.name,x,z:mid,to:[to]})
  const hall=rect('desk','Information desk','hall',west,back,east-west,-back)
  hall.visitRings=[[[west,lip],[foot,lip],[foot,back],[divider,back],[divider,wc.z],[east,wc.z],[east,0],[west,0]]]
  g.rooms.push(hall,stair,rect('wc','Restroom','bathroom',divider,back,east-divider,wc.z-back))
  g.features.push({id:door.id,x:entry.x,z:0,name:'Omar Ibn El-Khattab Square',kind:'exit',publicEntry:true,outdoors:true,to:[]},stairMarker(foot-.22,'1'))
  for(const o of openings){g.doors.push([o.x,o.z,o.width,0]);g.doorIds.push(o.id)}
  g.windows.push([-2.56,0,3.9,0])
  g.furniture.push([-2.44,-2.67,3.88,.72],[-4.99,-3.84,1.57,.3],[4.51,-5.53,.57,.81],[3.19,-5.73,.68,.54])
  const office=rect('office','Workroom','office',west,back,east-west,-back)
  office.visitRings=[[[west,back],[top,back],[top,lip],[foot,lip],[foot,back],[east,back],[east,0],[west,0]]]
  up.rooms.push(office,stair)
  up.features.push(stairMarker(top+.22,'G'))
  up.windows.push([-2.38,0,1.9,0],[2.38,0,1.9,0])
  up.furniture.push([-2.45,-2.53,3.64,.83],[3.34,-2.7,2.46,.92],[-.18,-3.82,1.57,.3],[3.26,-5.82,3.17,.3])
  for(const [x,y,z] of chairs)(y?up:g).furniture.push([x,z,.68,.61])
  const plans=[g,up]
  const leaves=[]
  let origin,base,last=0
  function player(){
    const p=G.player?.pos
    if(!p||!origin)return
    return [...local(p.x-origin.x,p.z-origin.z),p.y-origin.y-base,Math.max(.38,G.player.shape?.r||0)]
  }
  function sync(l,t){
    const x=l.x+t*l.move
    const [a,b]=world(x,l.o.z)
    l.t=t;l.node.position.x=x
    l.hit.x=a+origin.x;l.hit.z=b+origin.z
  }
  function tickEntry(){
    const now=performance.now(),dt=Math.min(.12,(now-last)*.001)
    last=now
    const p=player()
    if(!p)return
    const [x,z,y,r]=p
    for(const l of leaves){
      const {o}=l
      const near=Math.abs(x-o.x)<o.width/2+.52&&Math.abs(z-o.z)<2.55&&y<o.head&&y>-.55
      const t=Math.max(0,Math.min(1,l.t+dt*(near?3.5:-1.8)))
      if(t===l.t)continue
      const a=l.x+l.t*l.move,b=l.x+t*l.move
      if(y<o.head&&y> -1.8&&Math.abs(z-o.z)<r+.05&&
        Math.abs(x-(a+b)/2)<r+l.w/2+Math.abs(a-b)/2)continue
      sync(l,t)
    }
  }
  function interior(h,{store,offset,solid,T,parent}){
    if(!store)return
    origin=offset;base=h.base+plinth;leaves.length=0
    const root=new T.Group()
    root.position.set(X,base,Z);root.rotation.y=yaw;parent.add(root)
    function hit(x,y,z,w,H,d,kind,angle=0,moving=false){
      const [a,b]=world(x,z),floor=base+offset.y+y-H/2
      return store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw+angle,floor,floor+H,
        kind==='wall'?'wall':'roof',{noGrip:true,stair:kind==='stair',sweepRadius:moving?2.1:undefined}))
    }
    for(const args of hits)hit(...args)
    const unit=new T.BoxGeometry()
    const dark=new T.MeshLambertMaterial({color:iron}),timber=new T.MeshLambertMaterial({color:oak})
    const glass=new T.MeshPhongMaterial({color:'#8196a1',transparent:true,opacity:.29,depthWrite:false})
    function part(group,x,y,z,w,H,d,mat){
      const m=new T.Mesh(unit,mat)
      m.scale.set(w,H,d);m.position.set(x,y,z);group.add(m)
      return m
    }
    for(const z of [lip-.08,back+.125]){
      const bar=part(root,(foot+top)/2,upper/2+1,z,Math.hypot(upper,foot-top),.077,.078,timber)
      bar.rotation.z=-Math.atan2(upper,foot-top)
    }
    for(const x of [-2.38,2.38]){
      part(root,x,6.56,-.02,1.9,3,.033,glass)
      for(let i=0;i<8;i++)for(let j=0;j<6;j++){
        const sign=(i+j)%2?1:-1
        part(root,x+(i-3.5)*.226,5.345+j*.49,.052,.016,.54,.023,dark).rotation.z=sign*.431
      }
    }
    part(root,-2.56,1.55,-.02,3.91,3.1,.034,glass)
    for(const side of [-1,1])part(root,entry.x+side*1.41,1.24,-.06,.86,2.48,.035,glass)
    part(root,entry.x,2.81,-.03,3.68,.67,.035,glass)
    for(const [x,r] of [[-2.56,1.95],[entry.x,1.84]]){
      const path=new T.Shape()
      path.moveTo(-r,0)
      for(let i=0;i<=24;i++)path.lineTo(-r*Math.cos(i*Math.PI/24),.86*Math.sin(i*Math.PI/24))
      path.closePath()
      const arc=new T.Mesh(new T.ShapeGeometry(path),glass)
      arc.position.set(x,3.12,-.014);root.add(arc)
    }
    glass.side=T.DoubleSide
    for(const o of openings)for(const side of o===entry?[-1,1]:[1]){
      const node=new T.Group(),w=o.width/o.leaves,H=o.head
      const x=o.x+(o===entry?side*w/2:0)
      root.add(node);node.position.set(x,o.y,o.z)
      part(node,0,H/2,0,w-.04,H-.04,.034,o===entry?glass:timber)
      for(const k of [-1,1]){
        part(node,k*(w/2-.022),H/2,0,.043,H,.065,dark)
        part(node,0,H/2+k*(H/2-.045),0,w,.09,.066,dark)
        part(node,-side*(w/2-.109),1.12,k*.059,.035,.48,.055,dark)
      }
      const l={o,node,w,x,move:side*o.travel,hit:hit(x,H/2,o.z,w,H,.07,'wall',0,true)}
      const p=player()
      sync(l,p&&p[2]<H&&Math.abs(p[0]-o.x)<o.width/2&&Math.abs(p[1]-o.z)<1?1:0)
      leaves.push(l)
    }
    for(const [x,y,z,angle] of chairs){
      const [a,b]=world(x,z)
      const seat=new T.Matrix4().makeRotationY(yaw+angle).scale(new T.Vector3(.68/2.78,.48/.52,1)).setPosition(a,base+y,b)
      addBench(parent,seat,offset,{get inside(){
        const p=player()
        return p&&p[1]<0&&p[1]>lip&&Math.abs(p[2]-y)<.55&&Math.abs(p[1]-z)<1.04
      }})
    }
    signs(T,root)
  }
  return {id,door,entryId:door.id,approach:8,pitch:-.14,site:{},tickEntry,interior,
    streetEdges:new Set([edge]),wall(){},splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>0||z<back||x<west||x>east)return false
      return obstacles.some(([a,y,b,w,h,d])=>y<1.8&&y+h>.17&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    mapAt(px,pz,y){
      y-=plinth
      const [x,z]=local(px,pz)
      if(x<west||x>east||z>0||z<back||y<-.48||y>=height)return
      const floor=y>=upper-.15
      const room=x>=top&&x<=foot&&z<lip?stair.name:floor?office.name:x>divider&&z<wc.z?'Restroom':hall.name
      return {name,id:floor?'1':'G',room,plans,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    drawElevation(h,{i,box,quad}){
      if(i!==edge)return true
      h.doors.push({...door,y:h.base+plinth})
      for(const [x,y,z,w,H,d,tone,turn] of boxes){
        const [a,b]=world(x,z)
        box(a,h.base+plinth+y,b,w,H,d,yaw+turn,tone)
      }
      // Cut segmental heads, with radial joints and a recessed iron reveal.
      for(const [x,r] of [[-2.56,1.95],[entry.x,1.84]]){
        function point(t,dr,d,top=false){
          const [u,v]=world(x-(r+dr)*Math.cos(t),d)
          return [u,h.base+plinth+(top?4.04:3.12+(.86+dr)*Math.sin(t)),v]
        }
        for(let k=0;k<32;k++){
          const a=k*Math.PI/32,b=(k+1)*Math.PI/32
          for(const side of [-1,1]){
            const z=side*.1
            const face=[point(a,0,z),point(b,0,z),point(b,0,z,true),point(a,0,z,true)]
            quad(...(side===1?face:face.reverse()),stone)
          }
          quad(point(a,0,-.1),point(b,0,-.1),point(b,0,.24),point(a,0,.24),shade)
          quad(point(a,-.049,.13),point(b,-.049,.13),point(b,0,.13),point(a,0,.13),iron)
          quad(point(a+.002,0,.24),point(b-.002,0,.24),point(b-.002,.255,.24),point(a+.002,.255,.24),
            [lime,stone,'#e4d4bc'][k%3])
          quad(point(a,.255,.24),point(b,.255,.24),point(b,.255,.093),point(a,.255,.093),lime)
        }
      }
      return true
    }}
}

// Simplified street and city wall traces for the map board at node 12898638999.
// Map data © OpenStreetMap contributors, ODbL 1.0.
const roads=
[[1,1060,407,1048,288,1055,287,1048,252,1051,180,1028,39,1036,38,1034,27,881,66,874,73,877,83,852,84,768,112,767,107,709,130,697,126,697,136,658,144,657,161,604,164,597,156,579,155,554,165,532,185,535,190,514,201,519,209,507,226,489,243,483,237,470,257],[1,470,257,451,267,457,273,430,298,423,290,395,310,402,317,395,331,268,444,241,477,216,444,165,483,161,478,93,524,88,516,75,525,100,559,60,614,73,626,77,652,227,807],[1,502,1218,528,1203,571,1193,570,1184,641,1165,645,1170,653,1161,652,1118,663,1098,725,1068,753,1017,947,984,939,925,954,915,950,897],[1,241,824,233,836,248,848,242,893,232,892,230,921,251,930,242,1041,234,1041,247,1155,241,1155,241,1219,396,1221,417,1229,502,1218],[1,1060,407,765,436,818,745],[1,950,897,846,916,818,745],[1,1104,871,1060,407],[1,847,918,1104,871],[1,950,897,1104,871],[0,757,856,757,884,782,873,788,905,794,904,788,844,806,830,827,826,833,833,824,775,746,799,757,856],[0,586,927,585,952,576,951,575,966,565,966,565,978,552,985,551,994,608,980,610,932,586,927],[0,927,1006,1012,999,1039,988,1100,914,1128,859,1140,619,1130,566,1123,437,1126,421,1138,411],[0,1248,1200,1238,1294,1205,1405,1199,1468,1175,1526,1173,1576,1139,1657,1122,1738,1143,1799,1173,1846],[0,430,242,443,256,453,245,466,261,474,253,459,238,473,225,463,211,449,216,430,242],[0,234,806,241,797,244,802,280,792,327,798,333,843,320,813,306,802,241,818,234,806],[0,380,477,375,424,396,401,381,372,382,358,420,335,424,317,451,302,472,316],[0,185,836,214,836,227,807,212,793,195,811,180,812,171,824,184,827,185,836],[0,155,1426,172,1459,192,1477,281,1545,316,1556,353,1552,375,1539,423,1460,447,1437],[0,538,788,522,788,522,804,532,803,532,792,556,791,552,774,538,775,538,788],[0,513,318,531,304,549,305,659,342,691,340,719,359,761,341,812,336],[0,631,1038,666,1037,673,1056,648,1066,647,1081,622,1095,631,1038],[0,167,1375,184,1289,192,1290,198,1333,207,1331,206,1249,212,1234],[0,108,1689,54,1582,48,1484,57,1432,74,1406,96,1397,142,1395],[0,33,601,49,596,43,550,65,529,3,568,25,600,33,601],[0,323,551,322,527,332,523,327,495,342,490,342,482,444,481],[0,505,1110,438,1096,439,1087,420,1074,426,962,433,942],[0,849,1460,833,1435,818,1327,834,1158,862,1032,840,899],[0,805,1037,723,1245,716,1292,721,1313,786,1414,813,1426],[0,550,513,548,461,558,458,556,430,580,422,589,402],[0,905,1108,946,1137,954,1179,974,1174,981,1180,976,1184],[0,511,416,483,419,488,444,471,446,474,459,463,472],[0,1028,1202,986,1211,994,1238,952,1422,873,1428,845,1441],[0,697,1120,657,1179,578,1217,539,1247,517,1278,499,1331],[0,218,974,207,935,213,889,226,834,243,820],[0,323,1101,329,1209,383,1215,411,1210,428,1217],[0,636,466,629,460,609,470,600,460,581,470],[0,787,64,777,-13,782,-76,794,-130,834,-192],[0,61,944,81,987,96,1055,71,1177,52,1168],[0,222,393,210,388,128,224,126,132,142,38],[0,921,966,882,974,876,939,915,931,921,966],[0,1034,241,979,251,972,238,959,236,908,255],[0,813,1426,819,1354,846,1245,921,1065,927,1006],[0,260,266,264,333,249,377,221,411,167,452],[0,167,452,227,417,254,385,281,319,279,251],[0,481,265,505,231,525,240,539,220,561,214],[0,243,820,288,803,311,806,327,831,328,893],[0,793,852,793,843,809,830,827,827,834,837],[0,741,777,795,762,798,740,816,734,759,422],[0,554,1126,616,1120,715,1069,758,1000,770,951],[0,415,655,433,653,426,628,413,629,415,655],[0,151,1394,173,1444,181,1447,181,1395,208,1377],[0,363,1553,388,1530,432,1454,474,1412,500,1342],[0,713,1275,686,1362,689,1398,699,1410,705,1444],[0,540,696,544,814,525,1013,529,1028]]
function signs(T,root){
  function board(x,y,z,w,h,paint){
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=Math.round(768*h/w)
    const ctx=canvas.getContext('2d')
    paint(ctx,canvas.width,canvas.height)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map,alphaTest:.27}))
    m.position.set(x,y,z);root.add(m)
  }
  board(-.23,4.586,.196,5.08,.67,(ctx,w,h)=>{
    ctx.textAlign='center';ctx.fillStyle='#342f29'
    ctx.font='bold 34px Georgia';ctx.fillText('MINISTRY OF TOURISM',w/2,36)
    ctx.font='bold 47px Georgia';ctx.fillText('TOURIST INFORMATION',w/2,h-9)
  })
  board(0,5.84,.148,2.7,.88,(ctx,w,h)=>{
    ctx.textAlign='center';ctx.fillStyle='#382f24'
    ctx.font='bold 88px Arial';ctx.fillText('משרד התיירות',w/2,91)
    ctx.font='bold 105px Arial';ctx.fillText('לשכת התיירות',w/2,h-28)
  })
  board(-1.05,1.94,.135,.58,.69,(ctx,w,h)=>{
    ctx.fillStyle='#152c52';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 760px Georgia';ctx.fillText('i',w/2,664)
    ctx.font='bold 191px Arial';ctx.fillText('INFO',w/2,h-44)
  })
  board(4.94,1.53,.18,1.65,1.98,(ctx,w,h)=>{
    ctx.fillStyle='#39505a';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#eadbc2';ctx.fillRect(12,86,w-24,h-98)
    ctx.font='bold 46px Georgia';ctx.fillStyle='white';ctx.fillText('Jerusalem',27,57)
    ctx.save();ctx.translate(14,105);ctx.scale(.59,.54)
    for(const [wall,...line] of roads){
      ctx.strokeStyle=wall?'#956445':'#fffefa';ctx.lineWidth=wall?12:8
      ctx.beginPath()
      for(let k=0;k<line.length;k+=2)ctx.lineTo(line[k],line[k+1])
      ctx.stroke()
    }
    ctx.fillStyle='#b4432c';ctx.beginPath();ctx.arc(253,798,17,0,2*Math.PI);ctx.fill()
    ctx.restore();ctx.fillStyle='#39505a';ctx.font='21px Arial';ctx.fillText('© OpenStreetMap contributors',22,h-23)
  })
}
