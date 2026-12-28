// map-ref: cal-california-hall
// UC Berkeley California Hall, John Galen Howard, 1905. Campus model:
// style 24, NOT sorted survey index 24. The west walk ends at vertex 2.
// https://odac.berkeley.edu/wayfinding/campus-buildings/california-hall
// ODAC west, southeast and south entrance photo captions (right intercom).
// https://digicoll.lib.berkeley.edu/record/265187/files/berkeley_space_plan_v3_5-9.pdf#page=212
// University space plan pp 212–214: post-1969 first floor, central foyer,
// historic west entry and stair to east, south access off Campanile Way.
// https://visit.berkeley.edu/sites/default/files/cal_kids_self-guided_tour_2024.pdf#page=4
// https://en.wikipedia.org/wiki/California_Hall_(UC_Berkeley)
// Visitor simulation only. Intercom approval and sliding motion approximated.
// Estimated passage, furniture, marble dado, treads and step-free south grade.
// The historic lift isn't reproduced. No access to administrative rooms,
// upper stair, basement, or unverified east and north approaches.
import * as T from 'three'
import {G} from '../core.js'
import {addBench} from '../benches.js'
import {box} from '../climb/solids.js'

const id='cal-california-hall',name='California Hall'
const source='https://digicoll.lib.berkeley.edu/record/265187/files/berkeley_space_plan_v3_5-9.pdf#page=213'
const X=-213.95,Z=49.75,angle=Math.atan2(6.5,21.7),c=Math.cos(angle),s=Math.sin(angle)
const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
const local=(a,b)=>[(a-X)*c-(b-Z)*s,(a-X)*s+(b-Z)*c]
const [west,axis]=local(-234.2,22)
const Y=-13.46,H=4.24,half=1.12
const stone=0xc3b9a3,ivory=0xede4d2,oak=0x70402a,bronze=0x43382d,brass=0xb28a4b,vein=0x928d80
export function californiaHall(host,city,offset,store,ground){
  const root=new T.Group()
  root.name=name+' · visitor floor'
  root.rotation.y=angle
  root.position.set(X,Y,Z)
  const rooms=[
    {id:'south',name:'South passage',kind:'hall',x:-1.96,z:axis+4,w:3.92,d:-axis-4},
    {id:'foyer',name:'Central foyer',kind:'hall',x:west,z:axis-4,w:west*-1+6.3,d:8}
  ]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.00001)
  const portals=[[0,0,0,'Campanile Way'],[west,axis,-Math.PI/2,'West steps']].map(([u,v,yaw,label],n)=>{
    const [x,z]=world(u,v),normal=angle+yaw
    const door={id:id+(n?'-west':'-south'),primary:!n,x,z,normal,length:2*half,y:Y,thresholdDepth:n?3.7:2}
    return {door,u,v,yaw,label,f:0,hole:{x,z,nx:Math.sin(normal),nz:Math.cos(normal),lo:Y,hi:Y+2.78,w:2*half}}
  })
  const features=portals.map(p=>({id:p.door.id,kind:'exit',name:p.label,x:p.u,z:p.v,publicEntry:true,outdoors:true,to:[]}))
  features.push({id:'visitors',kind:'service',name:'Visitor check-in',x:2.2,z:axis,to:[]})
  const doors=[[0,0,2*half,0],[west,axis,0,2*half],[0,axis+4,3.92,0]]
  const fixed=[],footprints=[],pieces=[],contacts=[],leaves=[],lamps=[]
  const plans=[{building:id,id:'1',floorLabel:'1',y:0,rooms,doors,features,windows:[],furniture:[],
    source,estimated:true,partial:true,revision:1,obstacles:fixed,footprints}]
  function contact(x,z,y,w,d,h,extra){
    const [a,b]=world(x,z)
    return store.add(box(a+offset.x,b+offset.z,w/2,d/2,angle,offset.y+Y+y-h/2,offset.y+Y+y+h/2,
      'smooth',{noGrip:true,...extra}))
  }
  function put(x,z,y,w,d,h,col,hit=false){
    pieces.push([x,z,y,w,d,h,col])
    if(!hit)return
    contact(x,z,y,w,d,h)
    if(y-h/2>2.65||y+h/2<=.01)return
    contacts.push({x,z,w,d})
    for(const r of rooms){
      const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
      const u=Math.max(r.z,z-d/2),v=Math.min(r.z+r.d,z+d/2)
      if(b<=a||v<=u)continue
      fixed.push([(a+b)/2,y-h/2,(u+v)/2,b-a,h,v-u])
      footprints.push({kind:h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  // The glazed envelope extends well past the T-shaped visitor route.
  // One deck per level, with the surveyed masonry owning its perimeter.
  // Upper datums and structural spine estimated between the three rows
  // of style 24 windows. No additional visitor floors or private routes.
  const ring=host.rim[0].map(([x,z])=>local(x,z))
  const positions=[],colors=[]
  function face(points,tint){
    const col=new T.Color(tint)
    for(let i=2;i<points.length;i++)for(const p of [points[0],points[i-1],points[i]]){
      positions.push(...p)
      colors.push(col.r,col.g,col.b)
    }
  }
  function deck(outline,lo,hi,landing=false){
    const lower=outline.map(([x,z])=>[x,lo,z]),upper=outline.map(([x,z])=>[x,hi,z])
    face(upper,stone)
    face([...lower].reverse(),ivory)
    if(landing)for(const i of [0,3,4]){
      const j=(i+1)%outline.length
      face([lower[i],lower[j],upper[j],upper[i]],stone)
    }
  }
  deck(ring,-.38,0)
  for(const bottom of [H,8.58,12.75])deck(ring,bottom,bottom+.22)
  // End the spine at the oblique north wall, clear of the public foyer.
  const north=ring[3][1]-ring[3][0]*(ring[4][1]-ring[3][1])/(ring[4][0]-ring[3][0])
  for(const [bottom,top,end] of [[0,H,axis-4.1],[H+.22,8.58,0],[8.8,12.75,0]])
    put(0,(north+end)/2,(bottom+top)/2,.22,end-north,top-bottom,ivory)
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    contact(x,z,-.19,r.w,r.d,.38)
    contact(x,z,H+.11,r.w,r.d,.22)
    for(let j=1;j<r.d/.86;j++)put(x,r.z+j*.86,.002,r.w,.011,.004,vein)
    for(let j=1;j<r.w/.86;j++)put(r.x+j*.86,z,.002,.011,r.d,.004,vein)
  }
  const sides=[-1,1]
  function partition(x,z,w,d){
    put(x,z,H/2,w,d,H,ivory,true)
    const sw=w<d?.06:0,sd=w<d?0:.06
    put(x,z,.69,w+sw,d+sd,1.38,stone)
    for(const y of [.09,1.31,H-.22])put(x,z,y,w+2*sw,d+2*sd,.14,y===.09?bronze:vein)
    const count=Math.floor(Math.max(w,d)/1.16)
    for(let j=1;j<count;j++){
      const k=j/count-.5
      put(x+(sw?0:w*k),z+(sd?0:d*k),.68,sw?w+.08:.017,sd?d+.08:.017,1.12,vein)
    }
  }
  for(const k of sides){
    partition(k*1.96,(axis+3.45)/2,.19,-axis-4.55)
    // Keep the dado inside the surveyed west skin and outside the track.
    partition(west+.144,axis+k*(4+2.46)/2,.14,4-2.46)
  }
  partition((west+6.3)/2,axis-4,6.3-west,.2)
  partition((west-1.96)/2,axis+4,-1.96-west,.2)
  partition((1.96+6.3)/2,axis+4,6.3-1.96,.2)
  partition(6.3,axis,.2,8)
  // Visitor boundary, with closed oak doors at the restricted return.
  for(const k of sides){
    put(6.14,axis+k*.64,1.48,.14,1.25,2.96,oak)
    for(const h of [.68,2.13])put(6.05,axis+k*.64,h,.055,.94,1.04,bronze)
    put(5.99,axis+k*.17,1.2,.105,.058,.48,brass)
  }
  put(3.95,axis,.53,1.23,4.08,1.06,oak,true)
  put(3.95,axis,1.11,1.38,4.25,.112,ivory,true)
  for(let j=-3;j<=3;j++)put(3.306,axis+j*.55,.53,.065,.426,.78,bronze)
  put(4,axis+.96,1.34,.06,.1,.36,bronze)
  put(4,axis+.96,1.6,.084,.54,.34,bronze)
  for(const k of sides){
    const x=-5.75,z=axis+k*3.37
    put(x,z,.24,2.76,.65,.48,oak,true)
    put(x,z,.49,2.78,.66,.064,0x6b362a)
    put(x,z+k*.3,.73,2.78,.12,.81,oak,true)
    const [a,b]=world(x,z)
    addBench(city,new T.Matrix4().makeRotationY(angle+(k>0?Math.PI:0)).setPosition(a,Y,b),offset,
      {get inside(){const p=G.player?.pos;return !!p&&Math.abs(p.y-offset.y-Y)<1.5&&locate(...local(p.x-offset.x,p.z-offset.z))===rooms[1]}})
  }
  for(const z of [-4,-10,-16,-22,-27]){
    for(const k of sides){
      put(k*1.79,z,H/2,.22,.4,H,stone,true)
      put(k*1.75,z,3.46,.32,.51,.18,ivory)
      put(k*1.83,z+1.8,2.32,.104,1.39,1.61,oak)
      put(k*1.77,z+1.8,2.32,.045,1.17,1.4,ivory)
      for(let n=-3;n<=3;n++)put(k*1.74,z+1.8+n*.139,2.22,.031,.12,.69+.42*Math.sin(n+z),n%2?oak:0x546861)
    }
    put(0,z,3.93,3.89,.4,.61,ivory)
    lamps.push([0,z])
  }
  lamps.push([-7.6,axis],[-2.1,axis],[2,axis])
  for(const [x,z] of lamps){
    put(x,z,3.745,.04,.04,.99,bronze)
    put(x,z,3.31,.53,.53,.13,brass)
    put(x,z,3.12,.41,.41,.3,0xffe8ad)
    put(x,z,2.94,.49,.49,.08,bronze)
  }
  for(const n of [1,3,6]){
    const [x,z]=lamps[n],light=new T.PointLight(0xffdfae,24,11,2)
    light.position.set(x,2.89,z);root.add(light)
  }
  const geo=new T.BoxGeometry(),trim=new T.MeshLambertMaterial({color:oak})
  const glass=new T.MeshPhongMaterial({color:0xb4c9d8,transparent:true,opacity:.24,depthWrite:false})
  for(const p of portals){
    const {u,v,yaw}=p,side=!!yaw
    const band=(a,out,y,w,t,h,col,hit)=>side?put(u-out,v+a,y,t,w,h,col,hit):put(u+a,v+out,y,w,t,h,col,hit)
    for(const k of sides){
      band(k*1.37,.24,1.39,.46,.53,2.78,ivory,true)
      band(k*1.41,.3,.2,.57,.64,.4,stone,true)
      band(k*1.37,.3,2.63,.49,.65,.22,stone)
      // Recessed leaves sweep 1.19 m. The back, head and end of the
      // pocket close the return without a jamb across the clear opening.
      const end=2.46,mid=k*(half+end)/2
      band(mid,-.11,H/2,end-half,.2,H,ivory,true)
      band(mid,-.49,H/2,end-half,.12,H,stone,true)
      band(mid,-.36,(H+2.78)/2,end-half,.14,H-2.78,ivory)
      band(k*2.41,-.36,1.39,.1,.14,2.78,oak)
      band(mid,-.25,H/2,end-half,.08,H,oak)
      const node=new T.Group()
      node.rotation.y=yaw
      root.add(node)
      function pane(x,y,w,h,m){
        const panel=new T.Mesh(geo,m)
        panel.position.set(x,y,0);panel.scale.set(w,h,m===glass?.022:.084)
        if(m===glass){panel.onBeforeRender=update;panel.userData.glass=true}
        node.add(panel)
      }
      pane(0,1.69,1.06,1.86,glass)
      pane(0,.385,half,.77,trim)
      pane(0,2.68,half,.2,trim)
      for(const j of sides)pane(j*.524,1.67,.072,1.92,trim)
      pane(0,1.96,half,.062,trim)
      const w=side?.084:half,d=side?half:.084
      const leaf={p,k,node,w,d}
      place(leaf,0)
      leaf.hit=contact(leaf.x,leaf.z,1.39,w,d,2.78,{sweepRadius:2.8})
      leaf.row=[leaf.x,0,leaf.z,w,2.78,d]
      leaves.push(leaf)
    }
    band(0,-.13,3.51,2*half,.84,1.46,stone,true)
    band(0,.3,3.07,3.45,.56,.49,ivory)
    band(0,.31,3.38,3.86,.82,.14,stone)
  }
  put(1.41,.53,1.24,.21,.096,.37,bronze)
  put(1.41,.59,1.17,.08,.032,.073,brass)
  const obstacles=fixed.concat(leaves.map(p=>p.row))
  function place(q,f){
    const d=q.k*(half/2+1.19*f)
    q.x=q.p.u+(q.p.yaw?.34:d)
    q.z=q.p.v+(q.p.yaw?d:-.34)
    q.node.position.set(q.x,0,q.z)
  }
  let last=0
  function update(){
    const p=G.player?.pos,now=performance.now()
    if(!p||now-last<4)return
    const step=Math.min(.1,(now-last)/1000)*3.1
    last=now
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    for(const gate of portals){
      const a=x-gate.u,b=z-gate.v
      const near=Math.abs(gate.yaw?b:a)<2&&Math.abs(gate.yaw?a:b)<3.25&&Math.abs(p.y-offset.y-Y)<2.35
      const next=gate.f+Math.max(-step,Math.min(step,Number(near)-gate.f))
      if(next===gate.f)continue
      gate.f=next
      for(const q of leaves)if(q.p===gate){
        place(q,next)
        q.row[0]=q.x;q.row[2]=q.z
        const [a,b]=world(q.x,q.z)
        q.hit.x=a+offset.x;q.hit.z=b+offset.z
      }
    }
  }
  // West landing and six stone risers finish beside the surveyed path.
  const run=1.65+6*.37,low=ground(...world(west-run,axis))+.08
  const rise=(Y-low)/6
  // Fit the landing to both wall segments at their shared vertex.
  const edge=(i,d)=>[west+d*(ring[i][0]-west)/(ring[i][1]-axis),axis+d]
  deck([[west-1.65,axis-1.79],edge(3,-1.79),[west,axis],edge(1,1.79),
    [west-1.65,axis+1.79]],-1.32,0,true)
  const structure=new T.BufferGeometry()
  structure.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  structure.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  structure.computeVertexNormals()
  const decks=new T.Mesh(structure,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  decks.receiveShadow=true
  root.add(decks)
  for(let n=0;n<6;n++){
    const x=west-1.65-(n+.5)*.37,h=-(n+1)*rise
    put(x,axis,h-.33,.37,3.58,.66,n%2?stone:ivory)
    put(x+.158,axis,h+.002,.037,3.52,.004,vein)
  }
  for(const k of sides){
    put(west-run/2,axis+k*1.84,-.39,run,.26,1.48,stone,true)
    put(west-run/2,axis+k*1.84,.39,run,.33,.095,ivory)
  }
  const runSouth=10.4,pad=1.44,foot=ground(...world(0,runSouth))+.08
  const grade=z=>Y+(foot-Y)*Math.max(0,z-pad)/(runSouth-pad)
  put(0,pad/2,-.41,3.4,pad,.82,stone)
  const ramp=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone}))
  const pitch=Math.atan2(Y-foot,runSouth-pad)
  ramp.rotation.x=pitch
  ramp.scale.set(3.4,.26,Math.hypot(runSouth-pad,Y-foot))
  ramp.position.set(0,(foot-Y)/2-.13*Math.cos(pitch),(runSouth+pad)/2-.13*Math.sin(pitch))
  root.add(ramp)
  for(const k of sides)for(let n=0;n<10;n++){
    const z=n+.5
    put(k*1.68,z,grade(z)-Y-.24,.15,1,.69,vein,true)
  }
  const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),pieces.length)
  pieces.forEach(([x,z,y,w,d,h,col],i)=>{
    batch.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
    batch.setColorAt(i,new T.Color(col))
  })
  root.add(batch)
  city.add(root)
  const covers=G.sys.rainCovers??=new Map()
  covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.38,top:H+.22})))
  root.addEventListener('removed',function release(){
    root.removeEventListener('removed',release)
    covers.delete(root)
    structure.dispose();decks.material.dispose()
    batch.dispose();batch.material.dispose();ramp.material.dispose()
    geo.dispose();trim.dispose();glass.dispose()
  })
  const near=(x,z)=>x>=-244&&x<=-206&&z>=9&&z<=62
  return {
    doors:portals.map(p=>p.door),holes:portals.map(p=>p.hole),
    split(n,x,z,u,v,wall){
      if(n>2)return false
      const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
      const a=n===0?len/2-half:n===1?len-half:0
      const b=n===0?len/2+half:n===1?len:half
      if(a>0)wall(x,z,x+a*dx,z+a*dz)
      if(b<len)wall(x+b*dx,z+b*dz,u,v)
      return true
    },
    blocked(a,b){
      const [x,z]=local(a,b)
      if(!locate(x,z)&&!(Math.abs(z-axis)<half&&Math.abs(x-west)<.3)&&!(Math.abs(x)<half&&Math.abs(z)<.3))return true
      update()
      const hit=p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2
      return contacts.some(hit)||leaves.some(hit)
    },
    walk(a,b){
      if(!near(a,b))return
      const [x,z]=local(a,b)
      update()
      if(locate(x,z))return Y
      if(Math.abs(x)<=1.7&&z>=0&&z<=runSouth)return grade(z)
      const out=west-x
      if(Math.abs(z-axis)<=1.79&&out>=0&&out<=run)
        return Y-rise*Math.min(6,Math.max(0,1+Math.floor((out-1.65)/.37)))
    },
    mapAt(a,b,h){
      if(!near(a,b)||Math.abs(h-Y)>2.5)return
      const [x,z]=local(a,b),r=locate(x,z)
      if(!r)return
      return {plans,building:id,name,id:'1',room:r.name,x,z,planAngle:-angle,outline:true,obstacles,
        reviewObstacles:()=>fixed.concat(leaves.map(q=>q.p.yaw?
          [west+.34,0,axis+q.k*1.75,.084,2.78,half]:[q.k*1.75,0,-.34,half,2.78,.084]))}
    }
  }
}
