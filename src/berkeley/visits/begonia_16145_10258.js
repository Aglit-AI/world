// map-ref: wellington-begonia-27165812-f1. Sources checked 2026-12-28.
// https://www.openstreetmap.org/way/27165812 and /node/1280243023 (Picnic Café)
// OpenFreeMap 20261220_080001_pt z14/16145/10258. The 39-point way includes
// both the café and closed floral displays. Use only the registered building.
// https://wellingtongardens.nz/assets/botanic-garden-map-brochure-WEB.pdf p3
// https://wellingtongardens.nz/our-gardens/wellington-botanic-garden-ki-paekaka
// https://www.picniccafe.co.nz/ confirms indoor and terrace seating.
// https://cdn.concreteplayground.com/content/uploads/2018/12/Picnic-Cafe-2880x1620.jpg
// https://images.myguide-cdn.com/md/wellington/companies/picnic-cafe/large/picnic-cafe-711466.jpg
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/17/f1/0a/d1/picnic-cafe.jpg
// https://media-cdn.tripadvisor.com/media/photo-s/15/74/b3/66/photo1jpg.jpg
// Photo estimates: entrance facet and leaf travel, counter, furniture, zoning,
// roof heights and fixtures. No surveyed tenant plan or access through works.
import {ShapeUtils,Vector2} from 'three'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='wellington-begonia-27165812',name='Begonia House · Picnic Café'
const frameTint='#e0e3db',metal='#425052',timber='#ae7248'
const width=2.44,eave=3.32
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
function inside(poly,x,z){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
  }
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==16145||j!==10258)return
  // Independent of winding, ring start and tile feature grouping.
  const ref=(u,v)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+(760+v)/4096)/16384)))*180/Math.PI,
    (i+(3839+u)/4096)*360/16384-180)
  const markers=[[62,24],[70,27],[65,53],[-65,-56],[7,-23],[-52,8]].map(p=>ref(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.protected||b.authored||b.model||b.profile||b.part||b.lift||
      b.tiered||b.residence||b.inferred||b.rim?.length!==1)continue
    const r=b.rim[0]
    if(!markers.every(p=>r.some(q=>distance(p,q)<.85)))continue
    const near=p=>r.reduce((a,q)=>distance(p,q)<distance(p,a)?q:a)
    const a=near(markers[0]),c=near(markers[1])
    if(distance(a,c)<3||distance(a,c)>4.6)continue
    const s=r.indexOf(a),dir=r[(s+1)%r.length]===c?1:-1
    if(r[(s+dir+r.length)%r.length]!==c)continue
    const [X,Z]=mix(a,c,.5),angle=Math.atan2(c[1]-a[1],c[0]-a[0])
    const C=Math.cos(angle),S=Math.sin(angle)
    const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
    const at=(x,z)=>[X+x*C-z*S,Z+x*S+z*C]
    const ring=r.map((_,k)=>local(...r[(s+dir*k+r.length)%r.length]))
    const corner=(u,v)=>{
      const p=ref(u,v),q=near(p)
      if(distance(p,q)<.85)return ring[((r.indexOf(q)-s)*dir+r.length)%r.length]
    }
    const left=corner(54,29),right=corner(65,53),wing=corner(13,0),rear=corner(73,42)
    if(!left||!right||!wing||!rear||left[0]>-3||right[1]<10||rear[1]>7)continue
    install(b,ring,at,local,angle,{left,right,wing,rear})
    return
  }
}

function install(b,ring,at,local,angle,{left,right,wing,rear}){
  const [X,Z]=at(0,0),door={x:X,z:Z,normal:Math.PI-angle,length:width,width,primary:true}
  const leftEnd=mix(left,wing,(-9-left[0])/(wing[0]-left[0]))
  const rightEnd=mix(rear,right,(10-rear[1])/(right[1]-rear[1]))
  const cafe=[...ring.slice(0,ring.indexOf(rear)+1),rightEnd,[-9,10],leftEnd,left]
  const insideCafe=(x,z)=>z>=0&&inside(cafe,x,z)
  const pieces=[],solids=[],windows=[],seats=[],lights=[],leaves=[],footprints=[],furniture=[]
  const piece=(x,y,z,w,h,d,color,yaw=0)=>pieces.push({x,y,z,w,h,d,color,yaw})
  function block(x,z,w,d,lo,hi,yaw=0){
    solids.push({x,z,w,d,lo,hi,yaw})
  }
  function line(a,b,lo,hi,d,color,contact=false){
    const [x,z]=mix(a,b,.5),w=distance(a,b),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0])
    if(w<.005)return
    if(color)piece(x,(lo+hi)/2,z,w,hi-lo,d,color,yaw)
    if(contact)block(x,z,w,d,lo,hi,yaw)
  }
  function mark(a,b,d=.14){
    const l=distance(a,b),u=(b[1]-a[1])*d/(2*l),v=(a[0]-b[0])*d/(2*l)
    footprints.push({kind:'partition',points:[a,b].map(([x,z])=>[x+u,z+v])
      .concat([b,a].map(([x,z])=>[x-u,z-v]))})
  }
  const jamb=[[-width/2,0],[width/2,0]]
  function glazed(a,b){
    line(a,b,-.65,.2,.14,'#8d948b',true)
    line(a,b,.2,eave,.042,null,true)
    windows.push([a,b,.2,eave])
    const n=Math.ceil(distance(a,b)/1.22)
    for(let k=0;k<n;k++){
      const [x,z]=mix(a,b,k/n)
      piece(x,eave/2,z,.082,eave,.082,frameTint)
    }
    for(const y of [.2,2.44,eave-.08])line(a,b,y,y+.075,.1,frameTint)
  }
  ring.forEach((a,i)=>{
    const q=ring[(i+1)%ring.length]
    if(i)glazed(a,q)
    else{
      glazed(a,jamb[0]);glazed(jamb[1],q)
      line(...jamb,2.45,eave,.15,'#60863a',true)
      for(const [x,z] of jamb)piece(x,1.225,z,.09,2.45,.15,frameTint)
    }
  })
  for(const [a,q] of [[leftEnd,[-9,10]],[[-9,10],rightEnd]]){
    line(a,q,0,eave,.17,metal,true);mark(a,q,.17)
  }
  for(let k=0;k<cafe.length;k++){
    if(!k){mark(cafe[0],jamb[0]);mark(jamb[1],cafe[1])}
    else if(k!==cafe.length-4&&k!==cafe.length-3)mark(cafe[k],cafe[(k+1)%cafe.length])
  }
  // Two rows of seats leave the pavilion centre open to the service counter.
  function table(x,z,outside=false){
    const w=1.14
    piece(x,.76,z,w,.08,.82,timber)
    for(let k=0;k<6;k++)piece(x,.805,z-.35+k*.14,w,.014,.132,k%2?'#b8875b':'#ac7952')
    block(x,z,w,.82,0,.81)
    if(!outside)furniture.push([x,z,w,.82])
    for(const sign of [-1,1]){
      const u=x+sign*.87,k=outside?'#93b94e':'#ce995f'
      for(const dz of [-.25,.25]){
        piece(x+sign*.42,.36,z+dz,.055,.72,.055,metal)
        piece(u,.23,z+dz,.39,.46,.036,metal)
      }
      piece(u,.47,z,.5,.1,.57,k)
      piece(u+sign*.225,.7,z,.052,.59,.57,k)
      block(u,z,.5,.57,0,.52)
      seats.push([u,z,-sign])
      if(!outside)furniture.push([u,z,.5,.57])
    }
  }
  for(const z of [3.65,6.35])for(const x of [-6.9,-3.05,2.9])table(x,z)
  for(const x of [-3.45,3.45])table(x,-2.2,true)
  piece(-1.6,.55,8.52,8.2,1.1,1,metal)
  piece(-1.6,1.13,8.52,8.3,.08,1.1,'#e2ddd0')
  block(-1.6,8.96,8.3,2.08,0,1.17)
  furniture.push([-1.6,8.96,8.3,2.08])
  for(let i=0;i<40;i++)piece(-5.58+i*.205,.53,8.005,.18,.94,.025,i%3?'#294344':'#365959')
  for(const x of [-4.5,-3,-1.5,0,1.5]){
    piece(x,1.38,8.57,.72,.4,.52,frameTint)
    for(let j=0;j<3;j++)piece(x-.2+j*.2,1.65,8.57,.13,.14,.13,'#ece4d5')
    piece(x,2.88,8.52,.035,.74,.035,metal)
    piece(x,2.5,8.52,.34,.14,.34,metal)
    piece(x,2.42,8.52,.31,.03,.31,LANTERN)
    lights.push({id:id+'-counter-'+x,kind:'panel',floorId:'1',position:[x,2.42,8.52],
      group:'counter',control:'dusk',lightSource:true})
  }

  // Service soffit carries the five pendants. Its underside is above
  // head height and the closed rear zone has no cut into the displays.
  piece(-1.6,3.29,8.92,8.5,.14,2.12,metal)
  block(-1.6,8.92,8.5,2.12,3.22,3.36)
  for(const x of [-5.65,2.45])piece(x,2.16,9.62,.12,2.2,.12,metal)
  // Café terrace umbrellas, as seen looking back from the rose beds.
  for(const x of [-3.45,3.45]){
    piece(x,1.26,-2.2,.065,2.52,.065,metal)
    block(x,-2.2,.07,.07,0,2.65)
    for(let k=0;k<6;k++)piece(x,2.34+k*.06,-2.2,2.7-k*.4,.062,2.7-k*.4,'#a49a90')
    block(x,-2.2,2.7,2.7,2.3,2.67)
  }
  // One hall with traced walls, like Stanley. The public floor widens up
  // to the right-hand knuckle, then narrows towards the counter. The left
  // recess projects towards the garden: a scan can have TWO spans there.
  // Extend each fill towards the common cross-section, so even a shallow
  // corner is part of the same accessible floor. The wall polygons above
  // retain the measured sloping boundaries on both maps.
  const rooms=[]
  function fill(a,b,z,end){
    rooms.push({id:'cafe-'+rooms.length,name:'',kind:'hall',estimated:true,
      x:a,z:Math.min(z,end),w:b-a,d:Math.abs(end-z)})
  }
  // A single full-width section straddles the turn. The old two fans
  // ended at z≈5.83, leaving separate 12 and 24 cm fill rectangles
  // between access rows 5.76 and 6.08. Neither represented a room.
  // At ±20 cm both sloping edges are within the 7 cm perimeter plinth.
  // Keep the true wall outline and contacts; overlap the fill on both sides.
  const cross=rear[1],halfBand=.2
  fill(leftEnd[0],rear[0],cross-halfBand,cross+halfBand)
  const levels=[...new Set(cafe.map(p=>p[1]))].sort((a,b)=>a-b)
  for(let i=1;i<levels.length;i++){
    const lo=levels[i-1]===cross?cross+halfBand:levels[i-1]
    const hi=levels[i]===cross?cross-halfBand:levels[i]
    if(hi-lo<1e-5)continue
    const n=Math.ceil((hi-lo)/.12)
    for(let j=0;j<n;j++){
      const start=lo+(hi-lo)*j/n,stop=lo+(hi-lo)*(j+1)/n
      const z=(start+stop)/2,xs=[]
      cafe.forEach(([a,b],k)=>{
        const [u,v]=cafe[(k+1)%cafe.length]
        if((b>z)!==(v>z))xs.push(a+(u-a)*(z-b)/(v-b))
      })
      xs.sort((a,b)=>a-b)
      // The side recess is filled along its own edge below.
      const [a,b]=xs.slice(-2)
      if(hi<cross)fill(a,b,start,cross+halfBand)
      else fill(a,b,stop,cross-halfBand)
    }
  }
  // Fan the short side of the notch into the room. Use wide, overlapping
  // rectangles so the pointed tip never becomes a separate grid island.
  const count=Math.max(1,Math.floor(distance(leftEnd,left)/.9))
  for(let i=0;i<count;i++){
    const [x]=mix(leftEnd,left,(i+1)/count)
    const [,z]=mix(leftEnd,left,(i+.5)/count)
    fill(leftEnd[0],x,z,cross)
  }
  // The named central aisle runs all the way to the terrace sill.
  fill(-width/2,width/2,0,levels[levels.length-1])
  rooms[rooms.length-1].name='Picnic Café'

  // checkAccess takes plan-local [centre X, bottom, centre Z, width,
  // height, depth]. The district rotation and origin apply only in interior.
  // Cover angled glazing with adjacent projected boxes, not a single AABB
  // across the seating area. Keep overhead and low contacts at actual y.
  const obstacles=[]
  function evidence({x,z,w,d,lo,hi,yaw}){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const count=Math.abs(c*s)<1e-6?1:Math.ceil(w/.2)
    const span=w/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*span-w/2
      obstacles.push([x+c*u,lo,z-s*u,Math.abs(c)*span+Math.abs(s)*d,
        hi-lo,Math.abs(s)*span+Math.abs(c)*d])
    }
  }
  solids.forEach(evidence)
  // Connectivity is measured while traversing the operable entrance.
  // Include both leaves in their fully-open pose, not a sealed threshold.
  function hinge(sign,amount){
    const yaw=-sign*amount*Math.PI/2
    return {x:sign*width/2-sign*width/4*Math.cos(yaw),z:sign*width/4*Math.sin(yaw),
      yaw,w:width/2,d:.11,lo:0,hi:2.42}
  }
  for(const sign of [-1,1])evidence(hinge(sign,1))
  const plans=[{id:'1',floorLabel:'F1',building:id,revision:3,y:0,mapOrigin:'generated-collision',rooms,
    estimated:true,trainingEligible:false,footprints,furniture,doors:[[0,0,width,0]],
    features:[{kind:'exit',id:'terrace',outdoors:true,publicEntry:true,to:[],x:0,z:0,name:'Rose Garden terrace'},
      {kind:'counter',id:'counter',x:-1.6,z:8.52,name:'Counter'}]}]
  const triangles=poly=>ShapeUtils.triangulateShape(poly.map(p=>new Vector2(...p)),[])
    .map(f=>f.map(i=>poly[i]))
  const roof=[],ribs=[]
  const low=([x,z])=>[x,eave,z]
  const apex=[0,6.72,5]
  cafe.forEach((a,i)=>{
    const q=cafe[(i+1)%cafe.length]
    roof.push([low(a),low(q),apex])
    const n=Math.ceil(distance(a,q)/1.1)
    for(let j=0;j<n;j++)ribs.push([low(mix(a,q,j/n)),apex])
  })
  // Complement of the café within the same perimeter. Split the glazing
  // along the long house ridge, retaining the setback at the central bay.
  const house=[rightEnd,...ring.slice(ring.indexOf(right),ring.indexOf(left)),leftEnd,[-9,10]]
  const ridge=([x,z])=>z-left[1]-(x-left[0])*(wing[1]-left[1])/(wing[0]-left[0])
  function slice(poly,y,sign){
    const out=[]
    poly.forEach((a,i)=>{
      const b=poly[(i+1)%poly.length],u=ridge(a)-y,v=ridge(b)-y
      if(u*sign>=0)out.push(a)
      if(u*v<0)out.push(mix(a,b,u/(u-v)))
    })
    return out
  }
  const pitched=p=>[p[0],eave+Math.max(0,2.45-.49*Math.abs(ridge(p)-5)),p[1]]
  for(const f of triangles(house)){
    for(const [a,q] of [[-50,0],[0,5],[5,10],[10,50]]){
      const poly=slice(slice(f,a,1),q,-1).map(pitched)
      for(let j=2;j<poly.length;j++)roof.push([poly[0],poly[j-1],poly[j]])
    }
  }
  let floor,terrain,origin,open=0
  function grade(x,z){
    const blend=Math.max(0,Math.min(1,Math.max((Math.abs(x)-4.8)/1.2,(-z-3.4)/2.6)))
    return floor+(terrain(...at(x,z))+.012-floor)*blend
  }
  function pose(){
    for(const {sign,mesh,gate} of leaves){
      const leaf=hinge(sign,open),yaw=leaf.yaw-angle
      const [x,z]=at(leaf.x,leaf.z)
      mesh.position.set(x,floor+1.21,z)
      mesh.rotation.y=yaw
      if(gate){
        gate.x=origin.x+x;gate.z=origin.z+z
        gate.c=Math.cos(yaw);gate.s=Math.sin(yaw)
      }
    }
  }
  Object.assign(b,{name,authored:true,protected:true,unknown:false,detailTier:1,
    height:eave+.075,shape:'flat',pitched:false,anchor:door,fittings:[],steps:null,
    campusArt:{id,door,entryId:id+'-terrace',approach:9,edgeHall:true,
      splitContact:()=>true,wall(){},
      blockedAt(p,q){
        const [x,z]=local(p,q)
        if(!inside(ring,x,z))return false
        if(!insideCafe(x,z))return true
        return solids.some(o=>{
          if(o.lo>1.9)return false
          const c=Math.cos(o.yaw),s=Math.sin(o.yaw),a=x-o.x,d=z-o.z
          return Math.abs(a*c-d*s)<o.w/2&&Math.abs(d*c+a*s)<o.d/2
        })
      },
      walkAt(p,q){
        if(floor==null)return
        const [x,z]=local(p,q)
        if(insideCafe(x,z))return floor
        if(Math.abs(x)<=6&&z>=-6&&z<=0&&!inside(ring,x,z))return grade(x,z)
      },
      mapAt(p,q,y){
        if(floor==null)return
        const [x,z]=local(p,q)
        if(!insideCafe(x,z)||z<=0)return
        const feet=y+terrain(X,Z)-floor
        if(feet<-.7||feet>2.9)return
        return {name,building:id,plans,obstacles,id:'1',room:'Picnic Café',x,z,planAngle:angle}
      },
      tickEntry(p,q){
        if(!leaves[0]?.mesh||!origin)return
        const [x,z]=local(p,q)
        const above=G.player.pos.y-origin.y-floor
        const target=above>-.9&&above<2.5&&Math.abs(x)<2.35&&z>-4.5&&z<3.5?1:0
        if(target===open)return
        open+=Math.sign(target-open)*Math.min(Math.abs(target-open),G.time.dt*2.6)
        pose()
      },
      roof(host,cap){
        host.faces.splice(0,host.faces.length)
        return {clipped:true,height(p,q){
          const [x,z]=local(p,q)
          for(const [[a,h,b],[c,k,d],[u,m,v]] of roof){
            const det=(c-a)*(v-b)-(u-a)*(d-b)
            if(Math.abs(det)<1e-7)continue
            const t=((x-a)*(v-b)-(z-b)*(u-a))/det,r=((z-b)*(c-a)-(x-a)*(d-b))/det
            if(t>=-1e-6&&r>=-1e-6&&t+r<=1.000001)return cap-eave+h+t*(k-h)+r*(m-h)
          }
          return cap
        }}
      },
      interior(host,{ground,offset,store,solid}){
        floor=host.base+.075;terrain=ground;origin=offset
        host.doors.push({...door,y:floor})
        if(!store)return
        for(const o of solids){
          const [x,z]=at(o.x,o.z)
          store.add(solid(offset.x+x,offset.z+z,o.w/2,o.d/2,o.yaw-angle,
            offset.y+floor+o.lo,offset.y+floor+o.hi,'wall'))
        }
        leaves.length=0;open=0
        for(const sign of [-1,1]){
          const leaf=hinge(sign,0),[x,z]=at(leaf.x,leaf.z)
          const gate=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,leaf.d/2,leaf.yaw-angle,
            offset.y+floor+leaf.lo,offset.y+floor+leaf.hi,'smooth',{sweepRadius:2,noGrip:true}))
          leaves.push({sign,gate})
        }
      },
      drawElevation(host,{i,base,T,parent,box,tri,signs,night}){
        if(i)return true
        const level=base+.075
        const world=(x,y,z)=>{
          const [u,v]=at(x,z)
          return [u,level+y,v]
        }
        for(const f of triangles(ring)){
          const [a,b,c]=f.map(([x,z])=>world(x,0,z))
          tri(a,c,b,'#bcb5a6')
        }
        if(terrain){
          const sample=(x,z)=>{
            const [u,v]=at(x,z)
            return [u,grade(x,z),v]
          }
          for(let k=-12;k<12;k++)for(let j=-12;j<0;j++){
            const x=k*.5,z=j*.5
            if(inside(ring,x+.25,z+.25))continue
            const a=sample(x,z),b=sample(x+.5,z),c=sample(x+.5,z+.5),d=sample(x,z+.5)
            const tint=(k+j)%2?'#b2a696':'#b8ac9d'
            tri(a,d,c,tint);tri(a,c,b,tint)
          }
        }
        for(const p of pieces)box(...world(p.x,p.y,p.z),p.w,p.h,p.d,p.yaw-angle,p.color)
        const vertices=[]
        const pane=(a,b,c,d)=>{
          for(const p of d?[a,b,c,a,c,d]:[a,b,c])vertices.push(...world(...p))
        }
        for(const [[x,z],[u,v],lo,hi] of windows)pane([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z])
        for(const f of roof)pane(...f)
        const bars=ribs.slice()
        house.forEach((a,i)=>{
          const b=house[(i+1)%house.length]
          const cuts=[0,1]
          for(const v of [0,5,10]){
            const t=(v-ridge(a))/(ridge(b)-ridge(a))
            if(t>0&&t<1)cuts.push(t)
          }
          cuts.sort((a,b)=>a-b)
          for(let j=1;j<cuts.length;j++){
            const p=mix(a,b,cuts[j-1]),q=mix(a,b,cuts[j])
            if(pitched(p)[1]>eave||pitched(q)[1]>eave)pane(low(p),low(q),pitched(q),pitched(p))
            bars.push([pitched(p),pitched(q)])
          }
        })
        for(let i=0;i<15;i++){
          const a=mix(wing,left,i/15),b=[a[0],a[1]+5]
          bars.push([low(a),pitched(b)],[pitched(b),low([a[0],a[1]+10])])
        }
        const skin=new T.BufferGeometry()
        skin.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        skin.computeVertexNormals()
        const glass=new T.MeshPhongMaterial({color:0xadd2d4,transparent:true,
          opacity:.25,depthWrite:false,side:T.DoubleSide,shininess:68})
        const shell=new T.Mesh(skin,glass)
        shell.userData={componentId:id+'/glass',glass:true,lightSource:false}
        parent.add(shell)
        const steel=new T.MeshStandardMaterial({color:frameTint,metalness:.28,roughness:.46})
        const unit=new T.BoxGeometry()
        const structure=new T.InstancedMesh(unit,steel,bars.length)
        bars.forEach(([a,b],i)=>{
          const p=new T.Vector3(...world(...a)),q=new T.Vector3(...world(...b))
          const d=q.clone().sub(p),scale=new T.Vector3(.085,d.length(),.085)
          const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
          structure.setMatrixAt(i,new T.Matrix4().compose(p.lerp(q,.5),rot,scale))
        })
        parent.add(structure)
        // Each moving group and solid follows the same terrace-side hinge.
        for(const leaf of leaves){
          const mesh=leaf.mesh=new T.Group()
          const bar=(x,y,w,h,d,mat)=>{
            const m=new T.Mesh(unit,mat)
            m.position.set(x,y,0);m.scale.set(w,h,d);mesh.add(m)
          }
          bar(0,0,width/2-.07,2.34,.04,glass)
          for(const s of [-1,1]){
            bar(s*(width/4-.035),0,.065,2.42,.095,steel)
            bar(0,s*1.175,width/2,.07,.095,steel)
          }
          bar(-leaf.sign*.47,-.07,.046,.49,.19,steel)
          parent.add(mesh)
        }
        pose()
        for(const [x,z,sign] of seats)addBench(parent,new T.Matrix4()
          .makeRotationY(sign*Math.PI/2-angle).scale(new T.Vector3(.61/2.78,1,1))
          .setPosition(...world(x,0,z)),origin)
        const light=new T.PointLight(0xffe6bd,night?9:3,7,2)
        light.position.set(...world(-1.5,2.32,8.52))
        light.userData={componentId:id+'/counter',lightSource:true}
        parent.add(light)
        parent.userData[id]={revision:3,lamps:lights}
        signs.push({name:'Picnic Café',engraved:true,theme:{tint:'#648932'},
          plaque:level+2.88,letterHeight:.31,projection:.09,
          front:{a:X,c:Z,nx:Math.sin(angle),nz:-Math.cos(angle),l:width}})
        parent.addEventListener('removed',()=>{
          skin.dispose();unit.dispose();glass.dispose();steel.dispose();structure.dispose()
        })
        return true
      }
    }})
}
