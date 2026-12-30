// map-ref: nga-west-mall-main
// National Gallery of Art, Washington DC. Reviewed 2026-12-28.
// https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf
// March 2025, PDF p5 (printed 7), Main Floor: single Mall opening,
// Information Room west, Founders Room east, then Rotunda. See also
// https://www.nga.gov/visit (Mall entrance on Madison Drive).
// OpenFreeMap 20261220_080001_pt 14/4686/6267. OSM contributors.
// 3807620 is a merged feature, not a unique shell. The 30 m central
// volume and portico share a 34.3 m edge. Keep the lifted dome, wings
// and all polygon holes. South stair path reaches offsets (4.4,54.4).
// 2014 south elevation and NGA frontal view, eight columns, split runs:
// https://upload.wikimedia.org/wikipedia/commons/7/77/National-Gallery-of-Art-West-Building-John-Russell-Pope-National-Mall-Washington-DC-04-2014.jpg
// https://api.nga.gov/iiif/e2c0ba4c-ff0c-44a7-82b5-3335ea508e54__4000/222%2C0%2C3555%2C2668/%21950%2C713/0/default.jpg
// Rotunda opposite views, dates unknown, bronze fountain and dark columns:
// https://live.staticflickr.com/65535/52376864884_6dabd88b0c_b.jpg
// https://magazine.columbia.edu/sites/default/files/styles/wysiwyg_full_width_image/public/2022-02/2022_Buildings_National-Gallery.jpg?itok=I435d9KA
// Estimated from ratios, not survey: stair count, all levels, door travel,
// furnishings and truncated room boundaries. Only the Mall visitor route.
// West Sculpture Hall first bay only. Retain the mapped central footprint.
// https://www.nga.gov/sites/default/files/2025-06/mellonbrochure.pdf#page=4
// East hall, west continuation, north hall, stairs/lifts to Ground, other entrances and
// galleries beyond this plan remain unconnected. No new lift destinations.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='nga-west-mall',name='National Gallery of Art · West Building'
const marble='#e5d7c6',rose='#c8a999',stone='#c4ae98',dark='#27322f',bronze='#805931'
const sides=[-1,1],cz=-21.9,radius=12,neck=5,joint=cz+Math.sqrt(radius*radius-neck*neck)
const doorHalf=1.48,lip=18,foot=34.4,steps=34
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6267&&j!==6268)return
  const [cx,cy]=frame.position(38.8913,-77.01994)
  // The stair toe falls in the adjacent tile. That tile owns only its
  // planting mask. Use the same two quantized OFM seam vertices there.
  if(j===6268){
    const mask=data.mask
    if(!mask)return
    const x=(2989+3063)/8192,z=4073/4096
    const dx=cx+(x-.73695288889)*frame.span,dz=cy+(z-.98437782452)*frame.span
    const prior=mask.paving
    mask.paving=(px,pz)=>{
      const d=pz-dz-1
      return prior?.(px,pz)||d>=-1&&d<=foot+3&&Math.abs(px-dx)<=(d<lip?17.15:d<28.1?17:21)
    }
    return
  }
  const near=([x,z],[u,v])=>Math.hypot(x-cx-u,z-cy-v)<1.2
  const seam=[[-13.7,19],[20.6,19]]
  let core,porch
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||!seam.every(t=>r.some(p=>near(p,t))))continue
    const has=(...pts)=>pts.every(t=>r.some(p=>near(p,t)))
    const main=has([-18.4,-19.1],[20.2,-19.5],[24.4,14.4])
    const south=has([-13.3,38.1],[21.1,37.6])
    if(!main&&!south)continue
    if(main&&south||h.lift||h.campusArt||h.part||h.model||h.profile||h.authored||
      h.protected||h.detailTier===1||h.residence||main&&core||south&&porch)return
    if(main)core=h
    else porch=h
  }
  if(!core||!porch)return
  const ring=core.rim[0],edge=ring.findIndex((p,n)=>near(p,seam[1])&&near(ring[(n+1)%ring.length],seam[0]))
  if(edge<0)return
  const [ax,az]=ring[edge],[bx,bz]=ring[(edge+1)%ring.length]
  const dx=(ax+bx)/2,dz=(az+bz)/2,L=Math.hypot(ax-bx,az-bz)
  const c=(ax-bx)/L,s=(bz-az)/L,angle=Math.atan2(s,c)
  const world=(x,z)=>[dx+c*x+s*(z+1),dz-s*x+c*(z+1)]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c-1]
  const holes=[...core.rim.slice(1),...porch.rim.slice(1)].map(r=>r.map(p=>local(...p)))
  const voidAt=(x,z)=>holes.some(r=>inside(r,x,z))
  const door={x:dx,z:dz,primary:true,glazedEntry:true,length:2*doorHalf,width:2*doorHalf,normal:angle}
  const plan={building:id,id:'M',floorLabel:'Main Floor',revision:2,y:0,partial:true,estimated:true,
    source:'https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf#page=5',
    rooms:[],features:[],doors:[[0,-1,2*doorHalf,0],[0,joint,neck*2,0]],
    windows:[],furniture:[],footprints:[]}
  const plans=[plan],blocks=[],pieces=[],lamps=[],obstacles=[]
  function room(key,label,points){
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs)
    plan.rooms.push({id:key,name:label,kind:'room',x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[points]})
  }
  const rect=(l,r,t,b)=>[[l,t],[r,t],[r,b],[l,b]]
  const entry=rect(-neck,neck,joint,-1)
  room('entrance','Mall Entrance',entry)
  plan.features.push({id:id+'-exit',kind:'exit',name:'National Mall',x:0,z:-1,outdoors:true,publicEntry:true,to:[]})
  for(const k of sides){
    const west=k<0,label=west?'Information Room':'Founders Room'
    room(west?'information':'founders',label,rect(west?-12:5,west?-5:12,joint,-1))
    plan.doors.push([5*k,-6.1,0,5.2])
    plan.features.push({id:id+(west?'-information':'-check'),kind:'service',
      name:west?'Information':'Checkroom',x:9.7*k,z:-6.1,to:[]})
  }
  // One clipped circle, one label. Endpoints meet the entrance jambs.
  const arc=Math.asin(neck/radius),round=[]
  for(let n=0;n<=48;n++){
    const t=arc+(2*Math.PI-2*arc)*n/48
    round.push([radius*Math.sin(t),cz+radius*Math.cos(t)])
  }
  // The west arc meets a straight marble threshold. Clip the fan to
  // this chord only where the entire bay lies inside the same owner.
  const throat=-11.34,westEnd=-20.3,halfBay=3.88,span=throat-westEnd
  const mid=(westEnd+throat)/2
  const westBounds=rect(westEnd-.24,throat,cz-halfBay-.24,cz+halfBay+.24)
  const outer=ring.map(p=>local(...p))
  const westOpen=westBounds.every(p=>inside(outer,...p))&&
    ![outer,...holes].some(poly=>poly.some(([x,z],n)=>{
      const [u,v]=poly[(n+1)%poly.length]
      return Math.max(x,u)>=westEnd-.24&&Math.min(x,u)<=throat&&
        Math.max(z,v)>=cz-halfBay-.24&&Math.min(z,v)<=cz+halfBay+.24
    }))&&!voidAt(mid,cz)
  if(westOpen){
    for(let i=35;i<=41;i++)round[i]=[throat,cz+halfBay*(i-38)/3]
    room('west-sculpture','West Sculpture Hall',rect(westEnd,throat,cz-halfBay,cz+halfBay))
    plan.doors.push([throat,cz,0,halfBay*2])
  }
  room('rotunda','Rotunda',round)
  const locate=(x,z)=>z< -1&&!voidAt(x,z)&&plan.rooms.find(r=>inside(r.visitRings[0],x,z))
  function add(x,z,y,w,h,d,color,solid=false,yaw=0,{noGrip=false}={}){
    const p={x,z,y,w,h,d,color,yaw,noGrip}
    if(color)pieces.push(p)
    if(!solid)return
    blocks.push(p)
    if(y+h/2<=0||y-h/2>=2||z>0)return
    const u=Math.cos(yaw),v=Math.sin(yaw)
    const points=rect(-w/2,w/2,-d/2,d/2).map(([a,b])=>[x+a*u+b*v,z-a*v+b*u])
    plan.footprints.push({kind:h>=2?'partition':'furniture',points})
    obstacles.push([x,y-h/2,z,Math.abs(w*u)+Math.abs(d*v),h,Math.abs(w*v)+Math.abs(d*u)])
  }
  const wall=(x,z,w,d)=>add(x,z,3.85,w,7.7,d,marble,true)
  const urnX=westEnd+2.2
  if(westOpen){
    // Only the first bay. Do not cut the adjoining wing or claim its exits.
    for(const k of sides){
      add(mid,cz+k*(halfBay+.1),5.42,span,10.84,.2,marble,true)
      for(const h of [.24,7.86,8.14])add(mid,cz+k*(halfBay-.055),h,span,.16,.12,stone)
    }
    add(westEnd-.1,cz,5.42,.2,10.84,halfBay*2+.4,marble,true)
    add(throat,cz,11.97,.28,2.26,halfBay*2,marble,true)
    add(mid,cz,10.96,span,.24,halfBay*2,marble,true)
    add(mid,cz,-.16,span,.32,halfBay*2,null,true)
    // Stepped marble pedestal. The bowl stays inside its footprint.
    for(const [y,w,h,col] of [[.09,1.88,.18,stone],[.27,1.62,.18,marble],
      [.86,1.34,1,rose],[1.44,1.56,.16,marble]])add(urnX,cz,y,w,h,w,col)
    add(urnX,cz,1.49,1.88,2.98,1.88,null,true,0,{noGrip:true})
    plan.furniture.push([urnX,cz,1.88,1.88])
    for(const k of sides)lamps.push([mid,8.12,cz+k*2.24])
  }
  for(let n=0;n<48;n++){
    if(westOpen&&n>=35&&n<41)continue
    const [x,z]=round[n],[a,b]=round[n+1],turn=Math.atan2(z-b,a-x)
    add((x+a)/2,(z+b)/2,6.55,Math.hypot(a-x,b-z)+.014,13.1,.28,marble,true,turn)
  }
  for(const k of sides){
    wall(k*12.1,(joint-1)/2,.2,-1-joint)
    wall(k*8.5,joint,7,.24)
    wall(k*5,-2.25,.26,2.5)
    wall(k*5,(joint-8.7)/2,.26,-8.7-joint)
    add(k*5,-6.1,6.35,.34,2.7,5.2,stone,true)
    // Side counters are fixtures, not portals through the exterior.
    add(k*10.75,-6.1,.49,1.12,.98,5.15,bronze,true)
    add(k*10.75,-6.1,1.015,1.22,.07,5.25,stone)
    plan.furniture.push([k*10.75,-6.1,1.22,5.25])
    add(k*8.35,-9.72,.46,2.78,.12,.56,dark)
    for(const end of sides)add(k*8.35+end,-9.72,.2,.16,.4,.5,stone)
    add(k*8.35,-9.72,.26,2.78,.52,.56,null,true)
    plan.furniture.push([k*8.35,-9.72,2.78,.56])
    // The side grilles shown on the elevation are fixed.
    wall(k*(L/2+3.4)/2,-1,L/2-3.4,.44)
    add(k*10,-.74,2.75,1.94,5.5,.09,dark)
    for(let j=-3;j<=3;j++)add(k*10+j*.25,-.67,2.75,.038,5.5,.05,bronze)
    const w=3.4-doorHalf
    add(k*(doorHalf+w/2),-1.16,1.65,w,3.3,.04,'glass',true)
    plan.windows.push({x:k*(doorHalf+w/2),z:-1,width:w})
    for(const a of [doorHalf+.045,3.36])add(k*a,-1.16,1.65,.09,3.3,.1,bronze)
  }
  add(0,-1,5.5,6.8,4.4,.44,dark,true)
  for(let n=-8;n<=8;n++)add(n*.38,-.74,5.5,.035,4.4,.06,bronze)
  for(let n=0;n<10;n++)add(0,-.73,3.4+n*.46,6.8,.038,.07,bronze)
  add(0,(joint-1)/2,7.86,24,.32,-1-joint,marble,true)
  add(0,(joint-1)/2,-.16,24,.32,-1-joint,null,true)
  // Keep column footings outside the centreline and the entire stair run.
  for(let n=0;n<8;n++){
    const x=(n-3.5)*4.25
    add(x,15.15,7.39,2.12,14.02,2.12,null,true,0,{noGrip:true})
    add(x,15.15,.19,2.32,.38,2.32,null,true,0,{noGrip:true})
    add(x,15.15,.19,2.32,.38,2.32,marble)
    add(x,15.15,14.06,2.46,.68,2.46,marble)
  }
  add(0,8.5,14.72,L,.64,19,marble,true)
  for(let n=0;n<16;n++){
    const t=(n+.5)*Math.PI/8,x=9.6*Math.sin(t),z=cz+9.6*Math.cos(t)
    add(x,z,5.6,1.46,11.2,1.46,null,true,0,{noGrip:true})
  }
  for(const x of [-7,0,7])for(const z of [-4,-8])lamps.push([x,7.47,z])
  const leaves=sides.map(k=>({k,x:k*doorHalf/2,z:-.94,w:doorHalf,d:.08,yaw:0}))
  const fixed=blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2)
  const contacts=[...fixed,...leaves]
  const fountain=3.4
  plan.furniture.push([0,cz,2*fountain,2*fountain])
  // Full span across each course, with a central landing between flights.
  const runs=[]
  for(let n=0;n<steps;n++){
    const a=lip+n*.45+(n>=20?1.1:0),b=a+.45+(n===19?1.1:0)
    runs.push({a,b,w:n<20?34:42,n})
  }
  // Paired handrails flank the centre. Single low contacts follow
  // every tread, including the deep intermediate landing.
  for(const k of sides)for(const r of runs){
    const x=k*(r.n<20?8.5:14.5)
    blocks.push({x,z:(r.a+r.b)/2,y:0,w:.11,d:r.b-r.a,rail:r.n,yaw:0,h:1})
  }
  const outside=(x,z)=>z>=-1&&z<=foot+3&&Math.abs(x)<=(z<lip?L/2:z<lip+10.1?17:21)
  const mask=data.mask
  if(mask){
    const prior=mask.paving
    mask.paving=(px,pz)=>{
      if(prior?.(px,pz))return true
      if(Math.abs(px-dx)>46||Math.abs(pz-dz)>46)return false
      const [x,z]=local(px,pz)
      return !voidAt(x,z)&&(outside(x,z)||!!locate(x,z))
    }
  }
  let floor,origin,ground,rise,slide=0
  const liftAt=n=>-rise*n
  function tickEntry(px,pz){
    const [x,z]=local(px,pz)
    const t=Math.max(0,Math.min(1,(5-Math.hypot(x,z+1))/2.4))
    if(t===slide)return
    slide=t
    for(const p of leaves){
      p.x=p.k*(doorHalf/2+(doorHalf+.12)*slide)
      if(p.mesh)p.mesh.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a;p.hit.z=origin.z+b
      }
    }
  }
  const apron=(x,z)=>{
    const t=Math.max(0,Math.min(1,(z-foot)/3))
    return (floor+liftAt(steps))*(1-t)+(ground(...world(x,z))+.045)*t
  }
  function blockedAt(px,pz){
    const [x,z]=local(px,pz)
    if(Math.abs(x)>38||Math.abs(z)>58||voidAt(x,z))return false
    if(z>=lip&&z<foot&&Math.abs(Math.abs(x)-(z<28.1?8.5:14.5))<.055)return true
    if(Math.hypot(x,z-cz)<fountain)return true
    for(const p of contacts){
      const u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
      if(Math.abs(c*u-s*v)<p.w/2+(p.k?1e-9:0)&&Math.abs(s*u+c*v)<p.d/2)return true
    }
    if(outside(x,z)||locate(x,z))return false
    return inside(ring,px,pz)||inside(porch.rim[0],px,pz)
  }
  const defaultRoof=()=>false
  const art={id,entryId:id+'-mall',door,approach:37,pitch:-.18,blockedAt,tickEntry,
    streetEdges:new Set([edge]),wall(){},roof:defaultRoof,
    splitContact(n){return n===edge},
    components:[{id:id+'-panes',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:id+'-lamp-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,color:'#ffe3b9',floorId:'M',control:'always',groupId:id}}))],
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(voidAt(x,z))return
      if(locate(x,z))return floor
      if(!outside(x,z))return
      if(z<=lip)return floor
      if(z>=foot)return apron(x,z)
      const run=runs.find(r=>z<r.b)
      return floor+liftAt(run?.n??steps)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-floor
      if(z>=-1.13||feet<-.55||feet>4.4)return
      const room=locate(x,z)
      if(room)return {name,plans,id:'M',room:room.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground;origin=k.offset
      const base=ground(...world(0,foot))
      floor=base+5.85
      for(let z=-34;z<=lip;z+=2)for(let x=westOpen?-20:-16;x<=16;x+=2)
        if(locate(x,z)||outside(x,z))floor=Math.max(floor,ground(...world(x,z))+.12)
      rise=(floor-base-.06)/steps
      if(!k.store)return
      function solid(x,z,w,d,low,high,kind='wall',yaw=0,opts){
        const [u,v]=world(x,z),h=origin.y+floor
        return k.store.add(k.solid(origin.x+u,origin.z+v,w/2,d/2,angle+yaw,h+low,h+high,kind,opts))
      }
      for(const p of blocks){
        if(p.rail!=null)p.y=liftAt(p.rail)+.5
        solid(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,
          p.noGrip?'smooth':p.y<=0||p.y>7.7&&p.h<1?'roof':'wall',p.yaw,
          p.noGrip?{noGrip:true}:undefined)
      }
      for(const p of leaves)p.hit=solid(p.x,p.z,p.w,p.d,0,3.29,'smooth',0,{noGrip:true,sweepRadius:3.3})
      solid(0,8.5,L,19,-.4,0,'roof')
      for(const r of runs)solid(0,(r.a+r.b)/2,r.w,r.b-r.a,-rise*steps-.3,liftAt(r.n),'roof')
      // Contact bands only. The map and rendered floor retain one circle.
      for(let n=0;n<48;n++){
        const z=cz-radius+(n+.5)*.5
        if(z>=joint)break
        const d=Math.min(.5,joint-z+.25)
        const right=Math.sqrt(radius**2-(z-cz)**2)
        const left=westOpen&&Math.abs(z-cz)<halfBay?throat:-right
        solid((right+left)/2,z-.25+d/2,right-left,d,-.32,0,'roof')
      }
      for(let n=0;n<16;n++){
        const t=n*Math.PI/8
        solid(Math.sin(t)*2.94,cz+Math.cos(t)*2.94,1.34,.92,0,.8,'wall',t)
      }
      solid(0,cz,4.7,4.7,0,2.05)
    },
    drawElevation(b,{i,T,parent,base,box,tri,quad,top}){
      if(i!==edge)return false
      const y=floor??base+5.85
      b.doors.push({...door,y})
      const root=new T.Group()
      root.rotation.y=angle;root.position.set(dx,y,dz);parent.add(root)
      const slab=(x,z,h,w,r,d,col,turn=0)=>{
        const [u,v]=world(x,z)
        box(u,y+h,v,w,r,d,angle+turn,col)
      }
      const pt=(x,z,h)=>{const [u,v]=world(x,z);return [u,y+h,v]}
      const resources=new Set()
      const own=r=>{resources.add(r);return r}
      const finish=(color,more={})=>own(new T.MeshStandardMaterial({color,...more}))
      const pale=finish(0xeee4d4),green=finish(0x202e2d,{roughness:.25})
      const gold=finish(0xb08c4d,{metalness:.48,roughness:.32})
      const pane=finish(0xb8d8de,{transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide})
      const plane=own(new T.PlaneGeometry()),cube=own(new T.BoxGeometry())
      function mesh(g,m,x,h,z,w=1,r=1,d=1,host=root){
        const o=new T.Mesh(g,m)
        o.position.set(x,h,z+(host===root?1:0));o.scale.set(w,r,d);host.add(o)
        return o
      }
      const shapes=new Map()
      function drum(x,z,h,a,b,r,m,n=32){
        const key=[a,b,r,n].join('/')
        if(!shapes.has(key))shapes.set(key,own(new T.CylinderGeometry(a,b,r,n)))
        return mesh(shapes.get(key),m,x,h,z)
      }
      for(const p of pieces){
        if(p.color==='glass')mesh(plane,pane,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color,p.yaw)
      }
      for(const p of leaves){
        const group=p.mesh=new T.Group()
        group.position.set(p.x,0,p.z+1);root.add(group)
        mesh(plane,pane,0,1.65,0,p.w-.1,3.06,1,group)
        for(const k of sides){
          mesh(cube,gold,k*(p.w/2-.025),1.65,0,.05,3.06,.075,group)
          mesh(cube,gold,0,1.65+k*1.585,0,p.w,.11,.075,group)
          mesh(cube,gold,-p.k*.62,1.2,k*.06,.045,.58,.05,group)
        }
      }
      const wallTop=(top??base+30)-y
      // Local z=-1 is the south wall, hence z+1 in root space.
      // Match the ceiling slab, the central roof over the dome and the
      // portico soffit. Stop at the upper stair nosing, even from indoors.
      const rain=G.sys.rainCovers??=new Map()
      const covers=[]
      function cover(width,back,front,height){
        // A mapped court must stay wet. Refuse any rectangle intersecting
        // a void's bounds rather than spanning it with a weather box.
        for(const hole of holes){
          if(hole.every(([x])=>x<=-width/2)||hole.every(([x])=>x>=width/2)||
             hole.every(([,z])=>z<=back)||hole.every(([,z])=>z>=front))continue
          return
        }
        covers.push({x:0,z:1+(back+front)/2,w:width,t:front-back,bottom:-.22,top:height})
      }
      cover(24,joint,-1,8.02)
      cover(2*radius,cz-radius,joint,Math.min(wallTop,22.12))
      cover(L,-1,lip,15.04)
      if(westOpen)covers.push({x:mid,z:cz+1,w:span,t:halfBay*2,bottom:-.22,top:11.08})
      rain.set(root,covers)
      // A streamed batch can dispose its geometry while the group is
      // still attached to a detached parent.
      const releaseCover=()=>rain.delete(root)
      plane.addEventListener('dispose',releaseCover)
      slab(0,-1,7.7+(wallTop-7.7)/2,L,wallTop-7.7,.46,marble)
      for(let n=0;n<8;n++){
        const x=(n-3.5)*4.25
        drum(x,15.15,7.1,.82,1,13.5,pale)
        for(const [h,a] of [[.5,1.11],[.72,1.04],[13.45,.97],[13.65,1.09]])drum(x,15.15,h,a,a,.2,pale)
        for(const k of sides)drum(x+k*.8,15.98,13.86,.32,.32,.44,pale).rotation.x=Math.PI/2
      }
      slab(0,8.5,15.82,L,1.6,19,marble)
      for(const h of [15.1,16.68])slab(0,8.5,h,L+.85,.24,19.6,stone)
      tri(pt(-L/2,18,16.8),pt(L/2,18,16.8),pt(0,18,20.9),marble)
      for(const k of sides){
        const a=pt(0,18,20.9),b=pt(0,-1,20.9),c=pt(k*L/2,-1,16.8),d=pt(k*L/2,18,16.8)
        if(k>0)quad(a,d,c,b,'#777771')
        else quad(a,b,c,d,'#777771')
      }
      slab(0,8.5,-.35,L,.7,19,rose)
      if(floor!=null){
        for(const r of runs){
          const h=liftAt(r.n),base=liftAt(steps)-.35
          slab(0,(r.a+r.b)/2,(h+base)/2,r.w,h-base,r.b-r.a,r.n%2?rose:'#d1b5a4')
        }
        for(const k of sides)for(const r of runs){
          const x=k*(r.n<20?8.5:14.5),z=(r.a+r.b)/2,h=liftAt(r.n)
          if(r.n%3===0||r.n===19||r.n===20)slab(x,z,h+.46,.062,.92,.062,dark)
          const drop=r.n===19?0:rise
          const rail=mesh(cube,green,x,h+.99-drop/2,z,.077,.077,Math.hypot(r.b-r.a,drop))
          rail.rotation.x=Math.atan2(drop,r.b-r.a)
        }
        for(let i=-21;i<21;i++)for(let j=0;j<6;j++){
          const p=(x,n)=>{const z=foot+n*.5;return pt(x,z,apron(x,z)-floor)}
          quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),stone)
        }
      }
      // Checker joints in the vestibule. A black ring sets off the fountain.
      for(let n=0;n<20;n++)for(let k=0;k<8;k++)
        slab((n-9.5)*1.2,-1+(k+.5)*(joint+1)/8,-.04,1.2,.08,(-1-joint)/8,(n+k)%2?marble:'#ded1bb')
      for(let n=0;n<48;n++){
        const a=round[n],b=round[n+1]
        tri(pt(0,cz,0),pt(...a,0),pt(...b,0),n%2?marble:'#d8c9b5')
      }
      tri(pt(0,cz,0),pt(...round[48],0),pt(...round[0],0),marble)
      drum(0,cz,-.036,8.22,8.22,.08,green,80)
      for(let n=0;n<16;n++){
        const t=(n+.5)*Math.PI/8,x=9.6*Math.sin(t),z=cz+9.6*Math.cos(t)
        drum(x,z,5.52,.6,.72,10.52,green)
        for(const h of [.19,10.84,11.15])drum(x,z,h,.88,.88,.34,pale)
      }
      const dome=own(new T.SphereGeometry(12,56,22,0,Math.PI*2,0,Math.PI/2))
      mesh(dome,finish(0xe9d4b6,{side:T.BackSide}),0,13,cz,1,.76,1)
      for(const h of [11.46,12.05,12.8,15,17.5,19.5,21]){
        const r=h<13?11.7:11.85*Math.sqrt(1-((h-13)/9.12)**2)
        mesh(own(new T.TorusGeometry(r,.13,6,64)),pale,0,h,cz).rotation.x=Math.PI/2
      }
      const glow=finish(0xffefd3,{emissive:0xffe7bc,emissiveIntensity:1.1})
      drum(0,cz,21.8,2.5,2.5,.14,glow,48)
      if(westOpen){
        // Dark paving with paired light borders, segmented barrel vault,
        // recessed luminous panels and a turned stone vessel.
        for(let i=0;i<8;i++)for(let j=0;j<8;j++){
          const trim=j===0||j===7
          slab(westEnd+(i+.5)*span/8,cz+(j-3.5)*halfBay/4,-.05,
            span/8,.1,halfBay/4,trim?marble:(i+j)%2?dark:'#323d39')
        }
        const vault=(x,t)=>pt(x,cz+halfBay*Math.sin(t),8.18+2.54*Math.cos(t))
        for(let i=0;i<16;i++){
          const a=(i-8)*Math.PI/16,b=a+Math.PI/16
          const p=vault(westEnd,a),q=vault(westEnd,b),r=vault(throat,b),s=vault(throat,a)
          if(i<6||i>=10)quad(p,s,r,q,marble)
          else{
            const z=cz+halfBay*(Math.sin(a)+Math.sin(b))/2
            const panel=mesh(cube,glow,mid,8.18+1.27*(Math.cos(a)+Math.cos(b)),z,span,.042,
              Math.hypot(q[1]-p[1],q[2]-p[2]))
            panel.rotation.x=Math.atan2(p[1]-q[1],q[2]-p[2])
          }
          const aTop=pt(throat,cz+halfBay*Math.sin(a),10.84)
          const bTop=pt(throat,cz+halfBay*Math.sin(b),10.84)
          quad(s,r,bTop,aTop,stone)
        }
        for(const [h,a,b,d] of [[1.6,.48,.56,.16],[1.84,.29,.4,.32],[2.07,.45,.29,.14],
          [2.39,.81,.45,.5],[2.72,.83,.81,.16],[2.84,.77,.83,.08],[2.93,.87,.77,.1]])
          drum(urnX,cz,h,a,b,d,pale)
        drum(urnX,cz,2.984,.69,.69,.008,green)
        const wash=new T.PointLight(0xfff0d7,76,14,2)
        wash.position.set(mid,7.92,cz+1);root.add(wash)
      }
      for(const [h,r,d,m] of [[.1,3.4,.2,pale],[.29,3,.18,pale],[.54,2.66,.33,gold],
        [.72,2.48,.05,finish(0x72989b)],[1.1,.69,.77,gold],[1.85,.35,.7,gold]])
        drum(0,cz,h,r,r,d,m,48)
      drum(0,cz,1.62,1.53,.74,.48,gold,48)
      for(let n=0;n<lamps.length;n++){
        const [x,h,z]=lamps[n]
        const bulb=drum(x,z,h,.21,.21,.19,glow,12)
        bulb.userData={componentId:id+'-lamp-'+n,lightSource:true}
      }
      for(const [z,h,p,r] of [[-6,6.7,34,14],[cz,11,180,26]]){
        const light=new T.PointLight(0xffe5c3,p,r,2)
        light.position.set(0,h,z+1);root.add(light)
      }
      if(origin)for(const k of sides){
        const [x,z]=world(k*8.35,-9.72)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(x,y,z),origin)
      }
      root.addEventListener('removed',()=>{
        releaseCover()
        for(const p of leaves)if(p.mesh?.parent===root)p.mesh=null
        for(const r of resources)r.dispose()
      })
      return true
    }}
  // The porch is a separate mapped solid. Replace its four perimeter
  // walls with the column contacts, leaving core, wings and lantern intact.
  const portico={id:id+'-portico',streetEdges:new Set(),wall(){},roof(){return true},
    splitContact(){return true},drawElevation(){return true},blockedAt,interior(){}}
  Object.assign(porch,handmade,{name,anchor:door,campusArt:portico,shape:'flat',pitched:false,height:22.5})
  Object.assign(core,handmade,{name,campusArt:art,shape:'flat',pitched:false,colour:marble})
}
