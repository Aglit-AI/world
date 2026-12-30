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
// 2026-12-29: garden hours distinguish closed floral displays from
// open Picnic Café. Concrete Playground front view shows doors folding
// outward and slatted green chairs. TripAdvisor 15/74/b3/66 shows a
// tall glazed cabinet on the left of the counter. 17/f1/0a/d1 shows
// pale timber chairs and the aisle. Arrangement and hinge offsets inferred.
import {ShapeUtils,Vector2} from 'three'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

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
  const [X,Z]=at(0,0),door={x:X,z:Z,normal:Math.PI-angle,length:width,width,thresholdDepth:.27,primary:true}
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
  // Outboard hinge axis clears the 75 mm jamb face at all angles.
  const hand=.095,leafW=width/2-.055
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
      for(const [x,z] of jamb){piece(x,1.225,z,.09,2.45,.15,frameTint);block(x,z,.09,.15,0,2.45)}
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
  for(const z of [3.65,6.35])for(const x of [-6.9,-2.63,2.59])table(x,z)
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

  // Glazed cabinet at the counter end. Freestanding glass panels and
  // visible shelves share one footprint with the physical case.
  const caseX=-6.38,caseZ=8.56
  piece(caseX,.2,caseZ,1.12,.4,1.04,metal)
  block(caseX,caseZ,1.12,1.04,0,2.13)
  furniture.push([caseX,caseZ,1.12,1.04])
  for(const k of [-1,1]){
    const u=caseX+k*.535,v=caseZ+k*.495
    windows.push([[u,caseZ-.47],[u,caseZ+.47],.4,2.04],
      [[caseX-.51,v],[caseX+.51,v],.4,2.04])
    for(const t of [-1,1])piece(u,1.22,caseZ+t*.495,.05,1.64,.05,frameTint)
  }
  piece(caseX,2.085,caseZ,1.12,.09,1.04,frameTint)
  piece(caseX,2.018,caseZ,.96,.04,.85,LANTERN)
  for(let j=0;j<4;j++){
    const y=.42+j*.39
    piece(caseX,y,caseZ,1.014,.04,.93,frameTint)
    for(let i=-1;i<=1;i++){
      piece(caseX+i*.31,y+.042,caseZ-.1,.28,.044,.4,'#ede5d2')
      piece(caseX+i*.31,y+.121,caseZ-.1,.215,.114,.23,['#b87e47','#edbf85','#69855e','#774a32'][j])
    }
  }
  for(const z of [3.65,6.35])for(const x of [-6.9,-2.63,2.59]){
    piece(x,.84,z,.44,.056,.23,metal)
    for(const k of [-1,1])piece(x+k*.1,.957,z,.098,.178,.098,k<0?'#964d35':frameTint)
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
  function evidence({x,z,w,d,lo,hi,yaw},out=obstacles){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const count=Math.abs(c*s)<1e-6?1:Math.ceil(w/.2)
    const span=w/count
    for(let j=0;j<count;j++){
      const u=(j+.5)*span-w/2
      out.push([x+c*u,lo,z-s*u,Math.abs(c)*span+Math.abs(s)*d,
        hi-lo,Math.abs(s)*span+Math.abs(c)*d])
    }
  }
  for(const o of solids)evidence(o)
  // Keep the maximum corner radius inside the fixed jamb. Both hinges
  // sweep outwards. The narrow pull is modeled separately from the leaf.
  function hinge(sign,amount){
    const yaw=-sign*amount*Math.PI/2
    return {x:sign*leafW*(1-.5*Math.cos(yaw)),z:-.145+sign*leafW*.5*Math.sin(yaw),
      yaw,w:leafW,d:.10,lo:0,hi:2.42}
  }
  function pull(p,sign){
    const a=-sign*.46
    return {x:p.x+a*Math.cos(p.yaw),z:p.z-a*Math.sin(p.yaw),yaw:p.yaw,w:.046,d:2*hand,lo:.895,hi:1.385}
  }
  const fixedCount=obstacles.length,opened=obstacles.slice()
  function project(amount,out){
    out.length=fixedCount
    for(const sign of [-1,1]){
      const p=hinge(sign,amount)
      evidence(p,out);evidence(pull(p,sign),out)
    }
  }
  project(1,opened);project(0,obstacles)
  let held=false
  const reviewObstacles=()=>!held&&leaves.length===2&&leaves.every(l=>l.mesh?.parent&&l.gate&&l.handle)?opened:obstacles
  const plans=[{id:'1',floorLabel:'F1',building:id,revision:4,y:0,mapOrigin:'generated-collision',rooms,
    estimated:true,trainingEligible:false,footprints,furniture,doors:[[0,0,width,0]],
    features:[{kind:'exit',id:id+'-terrace',outdoors:true,publicEntry:true,to:[],x:0,z:0,name:'Rose Garden terrace'},
      {kind:'counter',id:'counter',x:0,z:7.12,name:'Counter'}]}]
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
  function sample(x,z,base){
    const blend=Math.max(0,Math.min(1,Math.max((Math.abs(x)-4.8)/1.2,(-z-3.4)/2.6)))
    return base+(terrain(...at(x,z))+.012-base)*blend
  }
  function grade(x,z,base=floor){
    const u=Math.max(-6,Math.min(6,x)),v=Math.max(-6,Math.min(0,z))
    const a=Math.floor(2*u)/2,b=Math.floor(2*v)/2,t=(u-a)*2,r=(v-b)*2
    const y=sample(a,b,base),q=sample(a+.5,b+.5,base)
    return t>=r?y*(1-t)+sample(a+.5,b,base)*(t-r)+q*r:y*(1-r)+sample(a,b+.5,base)*(r-t)+q*t
  }
  const terrace=(x,z)=>Math.abs(x)<=6&&z>=-6&&z<=0&&!inside(ring,x,z)
  function distanceTo(p,x,z){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw),u=x-p.x,v=z-p.z
    return Math.hypot(Math.max(0,Math.abs(u*c-v*s)-p.w/2),Math.max(0,Math.abs(v*c+u*s)-p.d/2))
  }
  function clearance(t,x,z){
    const k=x<0?-1:1,p=hinge(k,t)
    return Math.min(distanceTo(p,x,z),distanceTo(pull(p,k),x,z))
  }
  let last=0
  function update(mount=false){
    const player=G.player,pos=player?.pos
    if(!pos||!origin||floor==null)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(mount!==true&&dt<.004)return
    last=now
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z),above=pos.y-origin.y-floor
    const near=above> -2&&above<2.5&&Math.abs(x)<2.35&&z> -4.5&&z<3.5
    const target=near?1:0
    const r=Math.max(.4,player.shape?.r??.4)+.01
    held=false
    if(mount===true){
      if(near&&clearance(open,x,z)<r){
        for(const t of [1,0,.5,.25,.75])if(clearance(t,x,z)>=r){open=t;break}
      }
      held=near&&clearance(1,x,z)<r
      return
    }
    if(target===open)return
    const delta=Math.sign(target-open)*Math.min(Math.abs(target-open),dt*2.6)
    const n=Math.ceil(Math.abs(delta)*100),step=delta/n
    let next=open
    // The radius of every rotating point is below 1.18 m. Check both
    // ends of each subarc with its half-length as a conservative margin.
    if(near&&z<.6&&z> -1.85){
      const safe=r+1.18*Math.PI*Math.abs(step)/4
      let prev=clearance(open,x,z)
      for(let j=1;j<=n;j++){
        const t=open+step*j,d=clearance(t,x,z)
        if(Math.min(prev,d)<safe){held=true;break}
        prev=d;next=t
      }
    }else next=open+delta
    if(next===open)return
    open=Math.max(0,Math.min(1,next))
    pose()
  }
  function pose(){
    project(open,obstacles)
    for(const {sign,mesh,gate,handle} of leaves){
      const leaf=hinge(sign,open),yaw=leaf.yaw-angle
      const [x,z]=at(leaf.x,leaf.z)
      if(mesh){mesh.position.set(x,floor+1.21,z);mesh.rotation.y=yaw}
      if(gate){
        gate.x=origin.x+x;gate.z=origin.z+z
        gate.c=Math.cos(yaw);gate.s=Math.sin(yaw)
        const p=pull(leaf,sign),[u,v]=at(p.x,p.z)
        handle.x=origin.x+u;handle.z=origin.z+v;handle.c=gate.c;handle.s=gate.s
      }
    }
  }
  Object.assign(b,{name,authored:true,protected:true,unknown:false,detailTier:1,
    height:eave+.075,shape:'flat',pitched:false,anchor:door,fittings:[],steps:null,
    campusArt:{id,door,entryId:id+'-terrace',approach:9,edgeHall:true,
      splitContact:()=>true,wall(){},
      blockedAt(p,q){
        const [x,z]=local(p,q)
        if(!insideCafe(x,z)&&!terrace(x,z))return inside(ring,x,z)
        update()
        if(clearance(open,x,z)<.0001)return true
        return solids.some(o=>{
          if(o.lo>1.9)return false
          const c=Math.cos(o.yaw),s=Math.sin(o.yaw),a=x-o.x,d=z-o.z
          return Math.abs(a*c-d*s)<o.w/2&&Math.abs(d*c+a*s)<o.d/2
        })
      },
      walkAt(p,q){
        if(floor==null)return
        const [x,z]=local(p,q)
        if(insideCafe(x,z)){update();return floor}
        if(Math.abs(x)<=6&&z>=-6&&z<=0&&!inside(ring,x,z))return grade(x,z)
      },
      mapAt(p,q,y){
        if(floor==null)return
        const [x,z]=local(p,q)
        if(!insideCafe(x,z)||z<=0)return
        const feet=y+terrain(X,Z)-floor
        if(feet<-.7||feet>2.9)return
        return {name,building:id,plans,obstacles,reviewObstacles,id:'1',room:'Picnic Café',x,z,planAngle:angle}
      },
      tickEntry:update,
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
        const [u,v]=at(0,-3)
        const bounds=[]
        for(let i=-12;i<=12;i++)for(let j=-12;j<=0;j++)bounds.push(sample(i*.5,j*.5,floor))
        store.add(solid(offset.x+u,offset.z+v,6,3,-angle,offset.y+Math.min(...bounds)-.12,
          offset.y+Math.max(...bounds),'floor',{noGrip:true,
            footprint:(x,z)=>terrace(...local(x-offset.x,z-offset.z)),
            sampleTop:(x,z)=>offset.y+grade(...local(x-offset.x,z-offset.z))}))
        leaves.length=0
        update(true)
        for(const sign of [-1,1]){
          const leaf=hinge(sign,open),[x,z]=at(leaf.x,leaf.z)
          const gate=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,leaf.d/2,leaf.yaw-angle,
            offset.y+floor+leaf.lo,offset.y+floor+leaf.hi,'smooth',{sweepRadius:2,noGrip:true}))
          const p=pull(leaf,sign),[a,c]=at(p.x,p.z)
          const handle=store.add(solid(offset.x+a,offset.z+c,p.w/2,p.d/2,p.yaw-angle,
            offset.y+floor+p.lo,offset.y+floor+p.hi,'smooth',{sweepRadius:2.5,noGrip:true}))
          leaves.push({sign,gate,handle})
        }
        pose()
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
            return [u,grade(x,z,level),v]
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
          bar(0,0,leafW-.07,2.34,.04,glass)
          for(const s of [-1,1]){
            bar(s*(leafW/2-.035),0,.065,2.42,.095,steel)
            bar(0,s*1.175,leafW,.07,.095,steel)
          }
          bar(-leaf.sign*.46,-.07,.046,.49,.19,steel)
          parent.add(mesh)
        }
        pose()
        for(const [x,z,sign] of seats)addBench(parent,new T.Matrix4()
          .makeRotationY(sign*Math.PI/2-angle).scale(new T.Vector3(.57/2.78,1,1))
          .setPosition(...world(x,0,z)),origin,{get inside(){
            const p=G.player?.pos
            if(!origin||!p||Math.abs(p.y-origin.y-level)>.56)return false
            const [u,v]=local(p.x-origin.x,p.z-origin.z)
            if(z<0?!terrace(u,v):!insideCafe(u,v))return false
            const side=Math.abs(v-z),forward=sign*(u-x)
            if(Math.abs(forward)<.025&&side<.29)return true
            return side>=.28&&side<=1.11&&forward>=-.24&&forward<=.21
          }})
        // Four adjacent rain bands follow the café, not the umbrella court.
        const cover=new T.Group()
        cover.position.set(X,level,Z);cover.rotation.y=-angle
        parent.add(cover)
        const rain=G.sys.rainCovers??=new Map()
        const bands=[[-2.32,2.42,0,1.1],[-3.37,3.82,1.1,2.95],
          [-9,4.81,2.95,4.6],[-9,5.08,4.6,10]]
        rain.set(cover,bands.map(([a,b,c,d])=>({x:(a+b)/2,z:(c+d)/2,w:b-a,t:d-c,bottom:-.24,top:6.8})))
        const caseLight=new T.PointLight(0xfff2df,3.6,3,2)
        caseLight.position.set(...world(caseX,1.94,caseZ))
        caseLight.userData.lightSource=true
        parent.add(caseLight)
        const light=new T.PointLight(0xffe6bd,night?9:3,7,2)
        light.position.set(...world(-1.5,2.32,8.52))
        light.userData={componentId:id+'/counter',lightSource:true}
        parent.add(light)
        parent.userData[id]={revision:4,lamps:lights}
        signs.push({name:'Picnic Café',engraved:true,theme:{tint:'#648932'},
          plaque:level+2.88,letterHeight:.31,projection:.09,
          front:{a:X,c:Z,nx:Math.sin(angle),nz:-Math.cos(angle),l:width}})
        parent.addEventListener('removed',()=>{
          rain.delete(cover)
          skin.dispose();unit.dispose();glass.dispose();steel.dispose();structure.dispose()
        })
        return true
      }
    }})
}
