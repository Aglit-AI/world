// map-ref: stanford-08-650-L
// Bing Concert Hall, 327 Lasuen St. Partial public L, 2026-12-28.
// OpenFreeMap 20261220 z14/2632/6352 31184850, 16 exterior vertices.
// Overture 2026-12-16 5887a631-c0c9-4d36-85e4-b5c82accfa4d, OSM
// w205182889@7: above ground, no parts/holes, ML 9.29 m (not measured).
// https://maps.stanford.edu/ada/pdf/ADAMAP08-650.pdf 2013-03-04 p1:
// west path between planted courts, accessible west entry, north lift.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=08-650
// https://campus-map.stanford.edu/images_repo/bldg/08-650/08-650-1.jpg
// Ennead 2013 lobby plan, 1070px wide: roof edge (254,167)..(254,590),
// curtain (277,360), drum (340,360), north sound lock near (350,300).
// https://www.archdaily.com/335092/bing-concert-hall-ennead-architects/51265a83b3fc4b26e9000078-bing-concert-hall-ennead-architects-lobby-level-plan
// https://www.lightingandsoundamerica.com/reprint/BingMusicHall.pdf
// April 2014 pp2,3,5,8: dusk colonnade, vineyard seats, stage, lobby plan.
// https://www.nagata.co.jp/wp-nagata-corp/wp-content/uploads/2024/07/Stanford-BCH_REV.pdf
// 2013 p1 section and beech, cedar, ribbed acoustic finishes.
// https://ennead.com/work/bing/ continuous glazing and convex reflectors.
// Estimated clear openings, powered motion, furniture, lighting, grades,
// sightline and bowl section. Open concert doors represent a performance
// configuration. Only the visible seating sector, no seat inventory.
// No visitor routing to stage, lower tiers, SL, lifts, toilets, side entries,
// ticket-office entrance, rear ramp or terraces. Mounted review pending.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='stanford-08-650',name='Bing Concert Hall'
const source='https://www.lightingandsoundamerica.com/reprint/BingMusicHall.pdf#page=8'
const dark='#373634',bone='#f3ecdc',stone='#d6c6ae',oak='#ac7043',bronze='#716456'
const apron=3.6,H=5.79,reach=24
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6352)return
  const [cx,cz]=frame.position(37.43199596,-122.16612339)
  const match=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<1.4
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(!b.rim?.[0]||Math.hypot(b.x-cx,b.z-cz)>60)continue
    const ring=b.rim[0],edge=ring.findIndex((p,n)=>match(p,-50.7,19)&&match(ring[(n+1)%ring.length],-34.1,-44.6))
    if(edge<0||![[-25.6,-54],[41.2,-32.2],[46.9,-22.8],[44.6,24.2],[-19.4,27.5]]
      .every(([a,d])=>ring.some(p=>match(p,a,d))))continue
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length]
    const angle=Math.atan2(v-z,x-u),c=Math.cos(angle),s=Math.sin(angle)
    const X=x+(u-x)*230/423-apron*s,Z=z+(v-z)*230/423-apron*c
    const art=hall(b,edge,X,Z,angle,c,s)
    // One measured outer ring. Cut only the low roof around the raised
    // auditorium, whose walls, cap and contacts are supplied by hall().
    if(b.rim.length===1)b.rim=[ring,art.roofOpening]
    // The west walk stops short of Lasuen. Use the actual paved band
    // for planting exclusion and retain mapped trees and both gardens.
    const path=[[-10,-reach],[10,-reach],[10,-apron],[-10,-apron]]
      .map(([x,d])=>[X+c*x-s*d,Z-s*x-c*d])
    const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
    const plaza={paths:[path],surface:'paved',component:{id:id+'/court',glass:false,lightSource:false}}
    for(let ix=Math.floor(Math.min(...xs)/128);ix*128<Math.max(...xs);ix++)
      for(let iz=Math.floor(Math.min(...zs)/128);iz*128<Math.max(...zs);iz++){
        const part=data.cells.get(ix+','+iz)
        if(!part?.sites)continue
        part.sites.push({kind:'plaza',plaza,x0:Math.max(ix*128,Math.min(...xs)),
          z0:Math.max(iz*128,Math.min(...zs)),x1:Math.min(ix*128+128,Math.max(...xs)),
          z1:Math.min(iz*128+128,Math.max(...zs))})
        if(part.trees?.length)part.trees=part.trees.filter(([x,z,kind])=>kind==='mapped'||!inside(path,x,z))
      }
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(px,pz)=>{
        const x=(px-X)*c-(pz-Z)*s,d=-(px-X)*s-(pz-Z)*c
        return (Math.abs(x)<=10&&d>=-reach&&d<=0)||previous?.(px,pz)||false
      }
    }
    Object.assign(b,handmade,{name,kind:'theatre',anchor:art.door,campusArt:art,height:6.55,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#b8b2a4'})
    return
  }
}

function hall(building,edge,X,Z,angle,c,s){
  // x south along curtain, d inward. Plan and Three use z = -d.
  const world=(x,d)=>[X+c*x-s*d,Z-s*x-c*d]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,-(x-X)*s-(z-Z)*c]
  const rim=building.rim.map(r=>r.map(p=>local(...p)))
  const door={x:X,z:Z,normal:angle,length:2.2,thresholdDepth:apron,primary:true}
  const front=[[-20,2.9],[-12,1.8],[-7,1.6],[-7,0],[7,0],[7,1.6],[14,2.6],[22,5.7]]
  const drum=[[-20,19],[-15,15],[-10.6,12],[-7.8,12],[-4,10.3],[0,9.7],[6,10.3],[12,12.8],[17,16],[22,20]]
  const throat=[drum[2],drum[3],[-5.7,16.7],[-8.5,16.7]]
  const polygon=[...front,...drum.slice().reverse()]
  const room=(title,r,kind)=>{
    const xs=r.map(p=>p[0]),ds=r.map(p=>p[1]),x=Math.min(...xs),z=-Math.max(...ds)
    return {name:title,kind,x,z,w:Math.max(...xs)-x,d:-Math.min(...ds)-z,visitRings:[r.map(([x,d])=>[x,-d])]}
  }
  // Nagata p1 rear bank and intervening cross aisle, all on L.
  const mid=-2.55,half=.62,left=mid-half,right=mid+half
  const tread=.8,drop=.16,count=6,end=20+tread*count,far=26.24,level=-count*drop
  const aisle=[[-10.8,16.7],[6,16.7],[6,end],[right,end],[right,20],[left,20],[left,end],[-10.8,end]]
  const bank=(x,d)=>x>=-10.8&&x<=6&&d>=20&&d<end&&(x<left||x>right)
  const rowBase=row=>-2*(row+1)*drop
  const rowAt=d=>Math.min(2,Math.floor((d-20)/(2*tread)))
  const flight=[[left,20],[right,20],[right,end],[left,end]]
  const landing=[[-10.8,end],[6,end],[6,far],[-10.8,far]]
  const inRun=(x,d)=>x>=left&&x<=right&&d>=20&&d<end
  const across=(x,d)=>x>=-10.8&&x<=6&&d>=end&&d<=far
  const rooms=[room('West lobby',polygon,'hall'),room('Concert hall entrance',throat,'hall'),room('Auditorium · rear seating',aisle,'hall'),
    room('Rear steps',flight,'stairs'),room('Cross aisle',landing,'hall')]
  const locate=(x,d)=>inside(polygon,x,d)?rooms[0]:inside(throat,x,d)?rooms[1]:inRun(x,d)?rooms[3]:across(x,d)?rooms[4]:(bank(x,d)||inside(aisle,x,d))?rooms[2]:null
  const features=[],doors=[],furniture=[],obstacles=[],pieces=[],panes=[],blocks=[],leaves=[]
  const plan={id:'L',floorLabel:'L',building:id,y:0,revision:4,estimated:true,partial:true,source,
    rooms,doors,features,furniture,windows:[],footprints:[]}
  const plans=[plan]
  function add(x,d,y,w,h,t,color,solid=false,yaw=0){
    const p={x,d,y,w,h,t,color,yaw}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function run(a,b,y,h,t,col,solid=false){
    const dx=b[0]-a[0],dd=b[1]-a[1]
    return add((a[0]+b[0])/2,(a[1]+b[1])/2,y,Math.hypot(dx,dd),h,t,col,solid,Math.atan2(dd,dx))
  }
  function glazing(a,b){
    run(a,b,H/2,H,.046,'glass',true)
    run(a,b,3.55,.08,.14,dark)
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.66)
    for(let i=0;i<n;i++)add(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,H/2,.082,H,.15,dark)
  }
  for(let i=1;i<front.length;i++)if(i!==4)glazing(front[i-1],front[i])
  // Three clear door pairs. Leaves stack behind sidelights on independent
  // tracks. The same pose supplies initial contacts, live motion and M.
  const slide=(p,t)=>p.center+p.side*(.55+1.13*t)
  for(const center of [-4.5,0,4.5]){
    const d=0
    doors.push([center,0,2.2,0])
    features.push({id:id+'-west-'+center,kind:'exit',name:'Lasuen Street',x:center,z:0,
      publicEntry:true,outdoors:true,to:[]})
    add(center,d,2.86,2.2,.16,.23,dark,true)
    add(center,d,(H+2.94)/2,2.2,H-2.94,.04,'glass',true)
    for(const side of [-1,1]){
      add(center+side*1.14,-.15,H/2,.08,H,.14,dark,true)
      const p={center,side,d,t:0}
      leaves.push(p)
      obstacles.push(p.rect=[slide(p,0),0,-d,1.1,2.78,.07])
    }
  }
  for(const [a,b] of [[-7,-5.6],[-3.4,-1.1],[1.1,3.4],[5.6,7]]){
    glazing([a,-.15],[b,-.15])
    obstacles.push([(a+b)/2,0,.15,b-a,H,.14])
  }
  // Portico and lobby deck. Planting courts stay outside the central path.
  add(1,8.2,-.42,42,.84,23.6,stone,true)
  add(1,6.55,H+.14,42,.28,20.3,bone,true)
  for(let j=-19;j<22;j++){
    const x=Math.abs(j)===1?j*1.1:j
    add(x,8.2,.002,.012,.004,23.6,'#b4a894')
  }
  for(let j=-3;j<20;j++)add(1,j,.002,42,.004,.014,'#b4a894')
  const a=rim[0][edge][0],b=rim[0][(edge+1)%rim[0].length][0]
  for(const [x,stop] of [[-20,b],[22,a]]){
    add((x+stop)/2,-apron,3.2,Math.abs(stop-x),6.8,.3,stone,true)
    add(x,8.2,H/2,.22,H,23.6,bone,true)
  }
  for(const x of [-18,-10,10,18])add(x,-3.23,H/2,.42,H,.46,bone,true)
  add(1,-3.43,6.12,42,.78,.36,'#e5dac4')
  for(let i=1;i<drum.length;i++){
    const a=drum[i-1],b=drum[i]
    if(i===3){run(a,b,4.55,3,.32,oak,true);continue}
    run(a,b,H/2,H,.34,bone,true)
    run(a,b,.21,.42,.39,bronze)
    // Vertical reveal joints around the faceted plaster drum.
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.24)
    for(let k=0;k<count;k++){
      const x=a[0]+(b[0]-a[0])*k/count,d=a[1]+(b[1]-a[1])*k/count
      add(x,d-.18,2.7,.023,4.55,.07,'#c6b79e')
    }
    run(a,b,4.98,.14,.44,'#d8bf90')
  }
  doors.push([-9.2,-12,2.8,0])
  for(const [a,b] of [[throat[0],throat[3]],[throat[1],throat[2]]]){
    run(a,b,1.55,3.1,.18,oak,true)
    for(let n=0;n<13;n++)run(a,b,.13+n*.23,.026,.20,'#754627')
  }
  add(-8.15,14.35,3.2,5.2,.24,4.7,bronze,true)
  // LSA p8 north lock opens onto the transverse seating aisle.
  doors.push([-7.1,-16.7,2.8,0])
  for(const [a,b] of [[-10.8,-8.5],[-5.7,6]]){
    add((a+b)/2,16.7,3.25,b-a,6.5,.18,oak,true)
  }
  for(const x of [-10.8,6])add(x,18.35,3.25,.18,6.5,3.3,oak,true)
  add(-7.1,16.7,4.8,2.8,3.4,.18,oak,true)
  // Customer service on the left of the entry, before lift circulation.
  add(-16,6,.52,4.6,1.04,1.04,oak,true)
  add(-16,6,1.07,4.72,.07,1.15,bone)
  for(let j=0;j<30;j++)add(-18.2+j*.15,5.47,.51,.018,.98,.04,bronze)
  furniture.push([-16,-6,4.6,1.04]);obstacles.push([-16,0,-6,4.6,1.04,1.04])
  features.push({kind:'service',name:'Customer service',x:-16,z:-4.8,to:[]})
  // Forecourt inscription block and joints, outside all door axes.
  add(8.3,-7.4,.39,3.1,.78,.54,stone,true)
  add(8.3,-7.4,.79,3.13,.04,.57,bone)
  const seats=[[12,6],[16,7.2],[-6,-9],[6,-9]]
  for(const [x,d] of seats){
    if(d>0){
      furniture.push([x,-d,2.4,.56])
      obstacles.push([x,0,-d,2.4,.46,.56])
    }
    for(const k of [-1,1])add(x+k*.85,d,.21,.14,.42,.48,bronze)
    add(x,d,.23,2.4,.46,.56,d<0?stone:oak,true)
    for(let j=-2;j<=2;j++)add(x,d+.1*j,.462,2.34,.005,.009,bronze)
  }
  // Nagata p1, longitudinal section and 80 ft bar. Approx. 14 m
  // stage to cloud centre. The rear cross aisle stays at lobby datum.
  const chairs=[],rearSeats=[]
  function chair(x,d,h){
    rearSeats.push([x,d,h])
    chairs.push([x,h,d])
    blocks.push({x,d,y:h+.5,w:.56,t:.56,h:1,yaw:0})
    furniture.push([x,-d,.56,.56])
    obstacles.push([x,h,-d,.56,1,.56])
  }
  for(let i=-10;i<=10;i++){
    if(i===-3||i===-2)continue
    const x=-1+i*.62,d=18.84
    chair(x,d,0)
  }
  // Keep the edge protection on both sides of the stair cut.
  for(const [a,b] of [[-10.8,left],[right,6]]){
    const x=(a+b)/2,w=b-a
    add(x,19.93,.34,w,.68,.12,oak,true)
    add(x,19.93,.87,w,.38,.04,'glass',true)
    add(x,19.93,1.08,w,.05,.13,bronze)
    obstacles.push([x,0,-19.93,w,1.105,.13])
    add(x,end+.05,level+.39,w,.78,.1,oak,true)
    obstacles.push([x,level,-end-.05,w,.78,.1])
  }
  for(let row=0;row<3;row++)for(const x of [left,right]){
    const start=20+2*row*tread
    doors.push([x,-start-1.2,0,.8])
  }
  doors.push([mid,-20,2*half,0],[mid,-end,2*half,0])
  for(let n=0;n<count;n++){
    const d=20+(n+.5)*tread,h=-(n+1)*drop
    add(mid,d,h-.18,2*half,.36,tread,stone,true)
    add(mid,d+tread/2-.035,h+.002,1.21,.004,.036,bronze)
    // Only the chair end has a cheek. The second tread meets the row
    // deck flush, with a full-width gap to walk out on either side.
    if(n%2===0)for(const x of [left-.04,right+.04]){
      const center=d-.07
      add(x,center,h+.20,.08,.72,.66,oak,true)
      add(x,center,h+.57,.075,.02,.66,bronze)
      obstacles.push([x,h-.16,-center,.08,.74,.66])
    }
  }
  const span=far-end,axis=(end+far)/2
  add(-2.4,axis,level-.18,16.8,.36,span,oak,true)
  for(let j=1;j<13;j++)add(-2.4,end+span*j/13,level+.002,16.6,.004,.01,'#805734')
  for(const x of [-10.74,5.94]){
    add(x,axis,level+.54,.12,1.08,span,oak,true)
    obstacles.push([x,level,-axis,.12,1.08,span])
  }
  add(-2.4,far-.06,level+.54,16.56,1.08,.12,oak,true)
  add(-2.4,far-.06,level+1.1,16.56,.04,.12,bronze)
  obstacles.push([-2.4,level,.06-far,16.56,1.12,.12])
  add(-1,39,-5.16,34,.32,38,'#69442f')
  // Vineyard blocks with fanned rows and staggered transverse partitions.
  for(let row=0;row<14;row++){
    if(row>=3&&row<6)continue
    if(row<3){
      const h=rowBase(row),start=20+2*row*tread
      for(const [a,b] of [[-10.8,left],[right,6]]){
        add((a+b)/2,start+tread,h-.18,b-a,.36,2*tread,oak,true)
      }
      for(const x of [-10.74,5.94]){
        add(x,start+tread,h+.54,.12,1.08,2*tread,oak,true)
        obstacles.push([x,h,-start-tread,.12,1.08,2*tread])
      }
      for(let k=-15;k<=10;k++){
        if(k===-3||k===-2)continue
        const x=-1+k*.62+(k<=-4?-.06:.06)
        chair(x,start+.34,h)
      }
      continue
    }
    const y=-.34-.31*row,d=20.55+1.04*row
    for(let k=-16;k<=16;k++){
      const x=-1+k*.62,z=d+.003*k*k
      if(Math.abs(k)===7||Math.abs(k)===8){
        add(x,z-.26,y-.025,.63,.36,.54,stone)
        add(x,z+.26,y-.18,.63,.36,.54,stone)
        continue
      }
      add(x,z,y-.18,.63,.36,1.06,row%2?'#ae7349':'#b77d51')
      chairs.push([x,y,z,-.009*k])
      if(row===6)
        add(x,z+.49,y+.38,.64,.76,.09,oak,false,.0096*k)
    }
  }
  add(-1,41,-4.61,21,.36,12.8,'#e4b577')
  for(let n=-20;n<=20;n++)add(-1+n*.51,41,-4.428,.012,.006,12.8,'#b68453')
  for(let r=0;r<7;r++){
    const y=-3.34+r*.53
    for(let k=-14;k<=14;k++){
      const x=-1+k*.62,d=47.96+r*1.08-.005*k*k
      add(x,d,y-.35,.63,.7,1.1,oak)
      if(k%8)chairs.push([x,y,d,Math.PI+.015*k])
      if(!r)add(x,d-.5,y+.3,.64,.8,.12,'#c28a55',false,-.016*k)
    }
  }
  for(const k of [-1,1]){
    for(let r=0;r<5;r++){
      const y=-1.85+.56*r
      for(let j=-15;j<=15;j++){
        const x=-1+k*(11.35+r*1.05-.005*j*j),d=37+j*.72
        add(x,d,y-.35,1.07,.7,.73,oak)
        if(j%10)chairs.push([x,y,d,k*Math.PI/2-.014*k*j])
        if(!r)add(x-k*.5,d,y-.83,.13,3.25,.74,'#b97a4c')
      }
    }
  }
  const lamps=[[-9,5,5.55],[0,4,5.55],[10,5,5.55],[-8,14,2.86],
    [-1,41,9.32],[-10,35,10.13],[8,35,10.13],[-1,22,10.81]]
  const rise=9.6,N=72
  const oval=(t,r=1)=>[-1+19.6*r*Math.cos(t),37+24*r*Math.sin(t)]
  const opening=Array.from({length:N},(_,i)=>oval(i*2*Math.PI/N))
  const valid=(x,d)=>!rim.slice(1).some(r=>inside(r,x,d))
  const slab=(x,d)=>x>=-20&&x<=22&&d>=-apron&&d<=20&&valid(x,d)
  const path=(x,d)=>Math.abs(x)<=10&&d>=-reach&&d< -apron
  let floor,terrain,offset
  function height(x,d){
    if(bank(x,d)&&d>20)return floor+rowBase(rowAt(d))
    if(across(x,d))return floor+level
    if(inRun(x,d)&&d>20)return floor-drop*Math.min(count,Math.ceil((d-20)/tread))
    if(slab(x,d))return floor
    if(path(x,d)){
      const t=Math.max(0,(-d-10)/(reach-10))
      return floor+(terrain(...world(x,d))+.035-floor)*t
    }
  }
  const occupied=(p,x,d)=>{
    const a=x-p.x,b=d-p.d,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw)
    return Math.abs(a*cs+b*sn)<p.w/2&&Math.abs(b*cs-a*sn)<p.t/2
  }
  function sync(p){
    p.rect[0]=p.x=slide(p,p.t)
    if(p.group)p.group.position.x=p.x
    if(p.hit){
      const [x,z]=world(p.x,p.d)
      p.hit.x=x+offset.x
      p.hit.z=z+offset.z
    }
  }
  const reviewObstacles=()=>leaves.every(p=>p.group&&p.hit)
    ?obstacles.slice(leaves.length).concat(leaves.map(p=>[slide(p,1),0,-p.d,1.1,2.78,.07]))
    :obstacles
  // Two clear directions on the same level, no camera or room gate.
  // 2.2 m main pair, 2.8 m acoustic opening, 3.05 m clear at lintel.
  // Rear stair ends at the cross aisle. No lift or step-free seat claim.
  const art={id,door,
    roofOpening:opening.map(p=>world(...p)),
    innerRingArt:rim.length===1?{splitContact:()=>true,drawElevation:()=>true}:undefined,
    entryId:id+'-west-0',approach:18,pitch:-.09,
    streetEdges:new Set([edge]),splitContact:i=>i===edge,
    components:[...panes.map((_,i)=>({id:'glazing-'+i,glass:true,lightSource:false})),
      ...leaves.map((_,i)=>({id:'door-'+i,glass:true,lightSource:false})),
      ...lamps.map(([x,d,h],i)=>({id:'lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,h,-d],floorId:'L',control:'always',groupId:id}}))],
    tickEntry(px,pz){
      const [x,d]=local(px,pz),dt=Math.min(.08,G.time.dt||0)
      for(const p of leaves){
        const open=Math.abs(x-p.center)<2.45&&Math.abs(d)<3.8
        const t=Math.max(0,Math.min(1,p.t+dt*(open?2.7:-1.6)))
        if(t!==p.t){p.t=t;sync(p)}
      }
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,d]=local(px,pz)
      return height(x,d)
    },
    blockedAt(px,pz){
      const [x,d]=local(px,pz)
      if(x< -33||x>38||d< -reach||d>100)return false
      if(bank(x,d)&&d>20){
        const h=rowBase(rowAt(d))
        return blocks.some(p=>p.y+p.h/2>h+.1&&p.y-p.h/2<h+2&&occupied(p,x,d))
      }
      if(inRun(x,d))return false
      if(across(x,d))return x<=-10.68||x>=5.88||d>=far-.12||((x<left||x>right)&&d<=end+.1)
      if(slab(x,d)||path(x,d)){
        if(leaves.some(p=>Math.abs(p.x-x)<.55&&Math.abs(d-p.d)<.035))return true
        return blocks.some(p=>p.y+p.h/2>.1&&p.y-p.h/2<2&&occupied(p,x,d))
      }
      return inside(rim[0],x,d)&&valid(x,d)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,d]=local(px,pz),room=locate(x,d)
      if(!room||!valid(x,d)||Math.abs(y+terrain(X,Z)-floor)>2.4)return
      return {id:'L',name,x,z:-d,room:room.name,plans,obstacles,reviewObstacles,outline:true,planAngle:-angle}
    },
    interior(b,kit){
      terrain=kit.ground
      floor=b.base+.09
      offset=kit.offset
      if(!kit.store||!offset)return
      function hit(x,d,w,t,y,h,yaw,extra={}){
        const [a,b]=world(x,d)
        return kit.store.add(kit.solid(a+offset.x,b+offset.z,w/2,t/2,angle+yaw,
          floor+offset.y+y-h/2,floor+offset.y+y+h/2,'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)hit(p.x,p.d,p.w,p.t,p.y,p.h,p.yaw)
      for(const p of leaves){
        p.hit=null
        sync(p)
        p.hit=hit(p.x,p.d,1.1,.07,1.39,2.78,0,{sweepRadius:2})
      }
      const low=b.eave-floor
      hit(-1,37,39.2,48,low+rise-.11,.22,0,{
        footprint:(x,z)=>inside(opening,...local(x-offset.x,z-offset.z))
      })
      opening.forEach(([x,d],i)=>{
        const [a,b]=opening[(i+1)%N]
        hit((x+a)/2,(d+b)/2,Math.hypot(a-x,b-d)+.025,.24,low+rise/2,rise,Math.atan2(b-d,a-x))
      })
      const sampleTop=(x,z)=>offset.y+(height(...local(x-offset.x,z-offset.z))??floor)
      hit(0,-(reach+apron)/2,20,reach-apron,-1,2,0,{sampleTop})
    },
    roof(b,cap,{tri,box}){
      // The district retains the surveyed roof polygon. The hall rises
      // separately above the low west canopy, with an oval parapet.
      const top=cap+rise
      const pt=([x,d])=>{const [a,b]=world(x,d);return [a,top,b]}
      for(let j=0;j<N;j++){
        const a=opening[j],b=opening[(j+1)%N]
        const [x,z]=world((a[0]+b[0])/2,(a[1]+b[1])/2)
        const w=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=angle+Math.atan2(b[1]-a[1],b[0]-a[0])
        box(x,cap+rise/2,z,w+.025,rise,.24,yaw,j%2?'#d6ccb9':'#dcd4c6')
        box(x,top,z,w+.04,.16,.36,yaw,bone)
        tri(pt([-1,37]),pt(a),pt(b),'#c5bdae')
      }
      return false
    },
    wall(b,kit){
      if(!kit.courtyard&&kit.i===edge&&kit.fixtureKit)art.drawElevation(b,{...kit,...kit.fixtureKit})
    },
    fixtures:true,
    drawElevation(b,{i,box,quad,T,parent,base,signs}){
      if(i!==edge)return false
      const y=floor??base+.09
      for(const center of [-4.5,0,4.5]){
        const [x,z]=world(center,0)
        b.doors.push({...door,x,z,y,id:id+'-west-'+center,primary:!center})
      }
      const [sx,sz]=world(8.3,-7.68)
      signs?.push({name:'BING CONCERT HALL',engraved:true,letterHeight:.16,plaque:.5,
        theme:{tint:bronze},front:{a:sx,c:sz,nx:s,nz:c,l:3}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.d)
        box(x,y+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(terrain){
        const point=(x,d)=>{
          const [a,b]=world(x,d)
          return [a,height(x,d)??y,b]
        }
        for(let j=0;j<16;j++)for(let n=-5;n<5;n++){
          const a=-reach+j*(reach-apron)/16,b=-reach+(j+1)*(reach-apron)/16,x=n*2
          // Centre the stone course on the main sliding pair. Split the
          // actual paving faces at the clear edges without an overlay.
          const cut=n===-1?-1.1:n===0?1.1:null
          const panel=(l,r,col)=>quad(point(l,a),point(r,a),point(r,b),point(l,b),col)
          const field=(j+n)%3?'#d9cfc1':'#d5cabc'
          if(cut===null)panel(x,x+2,field)
          else{
            const center=j%2?'#c6b8a6':'#cbbdac'
            panel(x,cut,n===0?center:field)
            panel(cut,x+2,n===0?field:center)
          }
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:1,z:-8.2,w:42,t:23.6,bottom:-.34,top:H+.28},
        {x:-1,z:-37,w:32,t:40,bottom:-5.3,top:16.06}])
      const unbind=bindVisitSlab(terrain,parent,[X,Z,c,s],[[-20,22,-apron,20],[-18,16,20,58]])
      const geo=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:dark}),
        glass=new T.MeshPhongMaterial({color:0xb9dbdf,transparent:true,opacity:.19,shininess:65,depthWrite:false}),
        red=new T.MeshStandardMaterial({color:0x983d32,roughness:.87}),
        glow=new T.MeshBasicMaterial({color:0xffedcc})
      const batch=(items,mat)=>{
        const mesh=new T.InstancedMesh(geo,mat,items.length)
        const matrix=new T.Matrix4(),size=new T.Vector3()
        items.forEach((p,i)=>mesh.setMatrixAt(i,matrix.makeRotationY(p.yaw||0)
          .scale(size.set(p.w,p.h,p.t)).setPosition(p.x,p.y,-p.d)))
        mesh.userData.glass=mat===glass
        mesh.userData.lightSource=false
        root.add(mesh)
        return mesh
      }
      // April 2014 LSA pp 50, 52, 54, stage and reverse views.
      // Sample the bowed panels and light slots on the same curved soffit.
      const vertices=[],colors=[],fixtures=[]
      function surface(m,n,at,paint){
        for(let j=0;j<n;j++)for(let i=0;i<m;i++){
          const tint=new T.Color(paint(i,j))
          const p=at(i/m,j/n),q=at((i+1)/m,j/n),
            r=at((i+1)/m,(j+1)/n),s=at(i/m,(j+1)/n)
          for(const [x,d,h] of [p,q,r,p,r,s]){
            vertices.push(x,h,-d)
            colors.push(tint.r,tint.g,tint.b)
          }
        }
      }
      const tau=2*Math.PI
      surface(N,1,(u,v)=>[...oval(tau*u,.995*v),15.97],()=> '#28232a')
      // Deep shadow reveals between suspended convex white sails.
      // Stop the liner at the lock. Its flanking walls and lintel,
      // above, form the only enclosure here below the lobby ceiling.
      surface(N,1,(u,v)=>[...oval(tau*u,.994),H+(16-H)*v],()=> '#312b32')
      const lower=u=>tau*(53+66*u)/N
      surface(66,1,(u,v)=>[...oval(lower(u),.994),-5+(H+5)*v],()=> '#312b32')
      surface(66,28,(u,v)=>[...oval(lower(u),.985),-5+7.5*v],
        (_,j)=>j%3?'#875236':'#a97449')
      for(let k=0;k<12;k++){
        const sail=(u,v)=>{
          const a=(k+.5+(u-.5)*(.82+.1*v))*tau/12
          const bow=Math.sin(Math.PI*u)*Math.sin(Math.PI*(.16+.74*v))
          return [...oval(a,.943-.077*bow),(Math.sin(a)<-.73?6:1.55+.72*Math.cos(2*a))*(1-v)+14.2*v-.4*bow]
        }
        surface(24,9,sail,i=>i%4?'#f5ebdc':'#ebdfcf')
        surface(24,1,(u,v)=>{
          const [x,d,h]=sail(u,0)
          return [x+v*(x+1)*.035,d+v*(d-37)*.035,h+.1*v]
        },()=> '#cdb999')
      }
      const cloud=(x,d)=>9.38+2.85*(((x+1)/16)**2+((d-37)/20)**2)
      surface(N,64,(u,v)=>{
        const [x,d]=oval(tau*u,.815*v)
        return [x,d,cloud(x,d)]
      },(_,j)=>j%2?'#e0cfb7':'#e9dac5')
      // Oval lighting track and two bowed cross slots, in x/depth space.
      for(const lane of [0,1,-1]){
        const track=(u,v)=>{
          const a=tau*u
          const x=-1+(lane?7.78*(2*u-1):(8.5+.4*v)*Math.cos(a))
          const d=41+(lane?lane*(2.4-1.05*Math.sin(Math.PI*u)+.17*v):(5.9+.4*v)*Math.sin(a))
          return [x,d,cloud(x,d)-.052]
        }
        surface(72,1,(u,v)=>track(u,v-.5),()=> '#29232a')
        const count=lane?7:24
        for(let i=0;i<count;i++){
          const [x,d,h]=track((i+.5)/count,0)
          fixtures.push({x,d,y:h-.06,w:.17,h:.09,t:.17})
        }
      }
      // Stepped cedar semicircles behind the flat forestage.
      for(let k=0;k<4;k++){
        const radius=7.9-k*1.27,h=-4.43+.21*(k+1)
        const arc=(u,r,y)=>[-1+r*Math.cos(Math.PI*u),39.72+.78*r*Math.sin(Math.PI*u),y]
        surface(44,1,(u,v)=>arc(u,v*radius,h),()=> '#ffdaa1')
        surface(44,1,(u,v)=>arc(u,radius,h-.21*v),()=> '#b7804a')
        surface(1,1,(u,v)=>[-1+(2*u-1)*radius,39.72,h-.21*v],()=> '#cc955d')
      }
      const shell=new T.BufferGeometry()
      shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      shell.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      shell.computeVertexNormals()
      const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
      const auditorium=new T.Mesh(shell,finish)
      auditorium.userData.glass=false
      auditorium.userData.lightSource=false
      root.add(auditorium)
      const slots=batch(fixtures,glow)
      slots.userData.lightSource=true
      const feet=batch(chairs.map(([x,y,d])=>({x,d,y:y+.19,w:.12,h:.38,t:.16})),metal)
      const windows=batch(panes,glass)
      const seatsMesh=batch(chairs.flatMap(([x,h,d,yaw=0])=>[
        {x,d,y:h+.44,w:.53,h:.13,t:.5,yaw},
        {x:x+.22*Math.sin(yaw),d:d-.22*Math.cos(yaw),y:h+.67,w:.54,h:.68,t:.12,yaw}
      ]),red)
      for(const leaf of leaves){
        const group=new T.Group()
        leaf.group=group
        group.position.set(slide(leaf,leaf.t),0,-leaf.d)
        root.add(group)
        for(const [x,h,w,t,m] of [[0,1.39,1.04,2.68,glass],[0,.06,1.1,.12,metal],[0,2.74,1.1,.08,metal],
          [-.52,1.39,.055,2.78,metal],[.52,1.39,.055,2.78,metal],[0,1.04,1.1,.045,metal]]){
          const obj=new T.Mesh(geo,m)
          obj.scale.set(w,t,m===glass ? .025 : .07);obj.position.set(x,h,0)
          obj.userData.glass=m===glass;obj.userData.lightSource=false
          group.add(obj)
        }
      }
      lamps.forEach(([x,d,h],i)=>{
        const lamp=new T.Mesh(geo,glow),light=new T.PointLight(0xffedcc,i>=4?520:32,i>=4?26:11,2)
        lamp.position.set(x,h+.1,-d);lamp.scale.set(.36,.09,.36);lamp.userData.lightSource=true
        light.position.set(x,h,-d);root.add(lamp,light)
      })
      if(offset)for(const [x,d,h] of rearSeats){
        const [a,b]=world(x,d)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI).scale(new T.Vector3(.56/2.78,.505/.52,1))
          .setPosition(a,y+h,b),offset)
      }
      if(offset)for(const [x,d] of seats){
        const [a,b]=world(x,d)
        addBench(parent,new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(2.4/2.78,.46/.52,1))
          .setPosition(a,y,b),offset)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root);unbind?.()
        windows.dispose();seatsMesh.dispose();slots.dispose();feet.dispose();shell.dispose();finish.dispose()
        for(const r of [geo,metal,glass,red,glow])r.dispose()
      })
      return true
    }}
  return art
}
