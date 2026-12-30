// map-ref: norton-simon-main
// Norton Simon Museum, 411 W Colorado Blvd, Pasadena. Main level, draft.
// https://www.nortonsimon.org/assets/Gallery/2021_VisitorMap.pdf p1
// Parking entrance east, garden west, admissions north, information south.
// https://www.nortonsimon.org/about/exterior-improvement-project-2025
// https://www.nortonsimon.org/assets/Uploads/6ed995e2fd/Garden-Guide-2020.pdf
// Approach, lobby and garden photographs used for finishes and recesses
// https://www.nortonsimon.org/_images/closed.jpg
// https://www.nortonsimon.org/assets/Norton-Simon-Museum-Entrance.jpg
// https://images.squarespace-cdn.com/content/v1/56a9a0c2a128e60ffc525a32/1501719114708-S2H43PCPT4CO8TM5V6M8/20170719_132259.jpg
// https://i0.wp.com/www.vsyasol.com/wp-content/uploads/2024/09/IMG_5220-1.jpg?ssl=1
// https://images.squarespace-cdn.com/content/v1/5eb5ec2e85ca1a474a5023e5/01300031-d153-4d7d-9875-be853803d586/3_nortonsimon.jpg
// OpenFreeMap 20261220 z14 2814/6536. Paths terminate at 1837,3513
// and 1774,3512. Only these two edges of the outer ring are opened.
// Door swing, offsets, furniture, lighting and grades estimated. No measured
// height from the tile. Main level south opening per visitor map p1.
// https://www.nortonsimon.org/learn/adults/impressions/a-look-back-at-whistlers-mother
// https://heysocal.com/2025/05/08/norton-simon-museum-gets-facelift-as-it-marks-50th-anniversary/
// First 19th-century room only. No lateral wings, stairs, basement or pond.
// Section relative to main FFL: slab -.22 to 0, both landings flush at 0.
// Wall finish 0 to soffit +3.65, lid .18 thick. No raised sill, separate
// stair trim or overlapping porch deck. Other wings keep district roof.
// Streamed seams, oblique views, grade and return walk pending guest review.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G,C} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='norton-simon',name='Norton Simon Museum',sides=[1,-1]
const D=12.55,W=6.7,P=4.1,A=15.95,H=3.65,half=1.12,run=k=>k>0?34:16.85
const cream='#eee7d9',bronze='#493832',clay='#734234',silver='#bbb9b3'
const survey=[[1754,3546],[1754,3547],[1756,3549],[1782,3549],[1787,3528],[1785,3525],[1781,3524],[1780,3528],[1775,3527],[1774,3498],[1780,3497],[1781,3501],[1786,3498],[1783,3481],[1780,3476],[1760,3476],[1758,3477],[1757,3482],[1756,3477],[1755,3478],[1751,3478],[1751,3476],[1750,3478],[1746,3478],[1745,3476],[1744,3479],[1740,3479],[1739,3476],[1738,3479],[1734,3479],[1733,3476],[1690,3476],[1689,3488],[1685,3493],[1667,3493],[1663,3491],[1660,3476],[1651,3475],[1659,3472],[1659,3467],[1652,3466],[1652,3465],[1659,3464],[1663,3448],[1666,3446],[1685,3446],[1687,3449],[1690,3459],[1691,3457],[1695,3457],[1697,3459],[1697,3457],[1702,3457],[1702,3459],[1703,3457],[1707,3456],[1709,3459],[1709,3456],[1714,3456],[1716,3459],[1718,3452],[1764,3452],[1762,3450],[1763,3445],[1765,3445],[1763,3444],[1764,3440],[1766,3439],[1767,3437],[1771,3437],[1772,3439],[1773,3437],[1777,3437],[1779,3439],[1779,3418],[1780,3416],[1784,3415],[1784,3408],[1779,3406],[1779,3405],[1779,3391],[1793,3387],[1796,3385],[1796,3381],[1798,3385],[1800,3386],[1811,3386],[1814,3381],[1816,3387],[1832,3392],[1832,3404],[1830,3406],[1825,3407],[1825,3415],[1832,3417],[1832,3439],[1834,3437],[1838,3437],[1839,3439],[1840,3437],[1844,3437],[1845,3439],[1847,3439],[1848,3443],[1846,3444],[1848,3445],[1849,3449],[1847,3450],[1849,3458],[1855,3458],[1856,3454],[1858,3456],[1856,3458],[1859,3457],[1862,3458],[1863,3460],[1866,3449],[1888,3449],[1890,3451],[1892,3458],[1893,3456],[1896,3456],[1896,3454],[1897,3453],[1898,3458],[1908,3462],[1908,3477],[1900,3479],[1896,3482],[1893,3482],[1892,3480],[1889,3489],[1866,3489],[1863,3479],[1862,3481],[1859,3482],[1857,3480],[1858,3483],[1857,3484],[1854,3476],[1831,3476],[1825,3498],[1830,3501],[1832,3496],[1837,3497],[1838,3525],[1832,3526],[1829,3524],[1826,3525],[1830,3546],[1832,3547],[1857,3547],[1859,3546],[1862,3535],[1863,3535],[1861,3541],[1863,3540],[1868,3542],[1871,3529],[1884,3529],[1885,3530],[1887,3535],[1891,3538],[1891,3541],[1889,3542],[1901,3542],[1904,3549],[1908,3550],[1904,3551],[1906,3553],[1906,3556],[1904,3557],[1908,3558],[1908,3559],[1904,3560],[1901,3566],[1889,3567],[1887,3565],[1885,3559],[1880,3558],[1876,3572],[1874,3575],[1853,3574],[1851,3563],[1849,3561],[1819,3561],[1817,3564],[1795,3564],[1790,3561],[1756,3561],[1752,3566],[1749,3566],[1748,3563],[1744,3578],[1726,3578],[1711,3578],[1709,3576],[1707,3569],[1703,3570],[1699,3565],[1689,3562],[1690,3548],[1698,3546],[1702,3541],[1706,3541],[1707,3543],[1709,3535],[1711,3533],[1741,3532],[1745,3534],[1748,3547],[1749,3545],[1752,3544]]
export function apply(data,frame,key,i,j){
  if(i!==2814||j!==6536)return
  const unit=frame.span/4096,ox=(i+1806/4096-frame.ox)*frame.span,oz=(j+3512.5/4096-frame.oz)*frame.span
  const pts=survey.map(([u,v])=>[ox+(u-1806)*unit,oz+(v-3512.5)*unit])
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==pts.length)continue
    const first=r.findIndex(([x,z])=>Math.hypot(x-pts[0][0],z-pts[0][1])<.08)
    if(first>=0&&pts.every(([x,z],n)=>{
      const [u,v]=r[(first+n)%r.length]
      return Math.hypot(u-x,v-z)<.08
    }))candidates.push({b,first})
  }
  if(candidates.length!==1)return
  const {b,first}=candidates[0]
  if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||b.tiered||b.residence)return
  const rim=b.rim,r=rim[0],east=(first+144)%r.length,west=(first+8)%r.length
  const edges=new Set([east,west])
  function cut(n){
    const [x,z]=r[n],[u,v]=r[(n+1)%r.length]
    const at=t=>[x+(u-x)*(oz+t-z)/(v-z),oz+t]
    const t=Math.sign(v-z)*P
    return [[x,z],at(-t),at(t),[u,v]]
  }
  function splitContact(n,wall){
    if(!edges.has(n))return false
    const [a,b,c,d]=cut(n)
    wall(...a,...b);wall(...c,...d)
    return true
  }
  const local=(X,Z)=>[X-ox,Z-oz]
  const Gx=8.8,endZ=23,opening=4.7,seatZ=15
  const south=(x,z)=>z>=W&&z<=endZ&&Math.abs(x)<=Gx
  const hall=(x,z)=>(Math.abs(x)<=D&&Math.abs(z)<=W)||south(x,z)
  const flat=(x,z)=>hall(x,z)||(Math.abs(x)<=A&&Math.abs(z)<=P)
  const paved=(x,z)=>flat(x,z)||(Math.abs(x)<=run(Math.sign(x))&&Math.abs(z)<=1.65)
  const doors=sides.map(k=>({x:ox+k*D,z:oz,length:2*half,normal:k*Math.PI/2,primary:k>0,
    glazedEntry:true,thresholdDepth:A-D,id:id+(k>0?'-main':'-garden')}))
  const door=doors[0],entryId=door.id
  const room={id:'entrance',name:'Entrance Gallery',kind:'hall',x:-D,z:-W,w:2*D,d:2*W}
  const gallery={id:'nineteenth',name:'19th Century',kind:'gallery',x:-Gx,z:W,w:Gx*2,d:endZ-W}
  const footprints=[],obstacles=[],contacts=[],pieces=[]
  const plan={building:id,id:'1',floorLabel:'Main level',revision:2,y:0,partial:true,estimated:true,
    source:'https://www.nortonsimon.org/assets/Gallery/2021_VisitorMap.pdf',
    rooms:[room,gallery],footprints,windows:[],furniture:[],links:[],
    doors:[...sides.map(k=>[k*D,0,0,2*half]),[0,W,2*opening,0]],
    features:[...sides.map((k,n)=>({id:doors[n].id,x:k*D,z:0,name:k>0?'Main Entrance':'Sculpture Garden',
      kind:'exit',publicEntry:true,outdoors:true,to:[]})),
      ...sides.map(k=>({id:id+'-desk'+k,x:8,z:k*5.2,name:k>0?'Information':'Admissions',kind:'service',to:[]}))]}
  const plans=[plan]
  function add(x,y,z,w,h,d,color,hit=false){
    const p={x,y,z,w,h,d,color}
    pieces.push(p)
    if(!hit)return
    contacts.push(p)
    const l=Math.max(-D,x-w/2),r=Math.min(D,x+w/2),t=Math.max(-W,z-d/2),b=Math.min(endZ,z+d/2)
    if(l>=r||t>=b||y-h/2>2)return
    obstacles.push([x,0,z,w,h,d])
    footprints.push({kind:h>2?'partition':'furniture',points:[[l,t],[r,t],[r,b],[l,b]]})
  }
  const lamps=[]
  const plaster='#bab9b4',oak='#926646'
  add(0,H/2,-W+.08,2*D,H,.16,cream,true)
  // The central opening is continuous at floor level under a single header.
  add(0,H-.29,W-.08,2*opening,.58,.16,cream,true)
  add(0,H/2,endZ-.08,2*Gx,H,.16,plaster,true)
  add(0,.22,seatZ,2.78,.44,.52,oak,true)
  add(0,.46,seatZ,2.78,.04,.52,'#b08760')
  for(const k of sides){
    add(k*(D+opening)/2,H/2,W-.08,D-opening,H,.16,cream,true)
    const depth=endZ-W-.16
    add(k*(Gx-.08),H/2,W+depth/2,.16,H,depth,plaster,true)
    add(k*(Gx-.18),.065,W+depth/2,.04,.13,depth,oak)
    add(k*5.4,H-.06,seatZ,.07,.12,12,bronze)
    for(const z of [10,12.5,15,17.5,20])lamps.push([k*5.4,H-.22,z])
    add(8,.47,k*5.2,5,.94,.85,'#d0b494',true)
    add(8,.99,k*5.2,5.1,.1,.95,cream)
    for(const x of [6.5,9.5]){
      add(x,1.13,k*5.2,.1,.18,.1,bronze)
      add(x,1.38,k*5.2,.56,.32,.07,'#393638')
    }
    for(const s of sides){
      add(k*(D-.09),H/2,s*(W-.16+P)/2,.18,H,W-.16-P,cream,true)
      const end=cut(k>0?east:west).slice(1,3).find(([,z])=>s*(z-oz)>0)
      const reach=k*(end[0]-ox)
      add(k*(reach+D)/2,H/2,s*(P+.075),reach-D,H,.15,clay,true)
      // Continuous collision for fixed lights. The central pair moves independently.
      const width=P-half
      contacts.push({x:k*D,y:H/2,z:s*(P+half)/2,w:.1,h:H,d:width})
      obstacles.push([k*D,0,s*(P+half)/2,.1,H,width])
      plan.windows.push([k*D,s*(P+half)/2,0,width])
      if(k===1){
        add(14.25,.22,s*3.12,.55,.44,2.1,'#bda997',true)
        add(14.25,.46,s*3.12,.65,.04,2.16,cream)
      }
    }
    add(0,H-.06,k*2.8,20,.12,.07,bronze)
    for(const x of [-9,-4,0,4,9])lamps.push([x,H-.22,k*2.8])
    lamps.push([k*14.2,H-.13,0])
  }
  let floor,ground,origin,last=0
  function pose(k,s,t){
    const a=t*Math.PI/2
    return {angle:k*s*a,x:k*(D-half*Math.sin(a)/2),z:s*half*(1-Math.cos(a)/2)}
  }
  function bounds({x,z,angle}){
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
    return [x,0,z,.08*c+half*s,2.65,half*c+.08*s]
  }
  const leaves=sides.flatMap(k=>sides.map(s=>{
    const outline={kind:'partition',points:[]}
    footprints.push(outline)
    return {k,s,t:0,...pose(k,s,0),outline,index:obstacles.push(bounds(pose(k,s,0)))-1}
  }))
  function sync(l){
    const {x,z,angle}=l,c=Math.cos(angle),s=Math.sin(angle)
    if(l.mesh){l.mesh.position.set(x,0,z);l.mesh.rotation.y=angle}
    if(l.hit)Object.assign(l.hit,{x:ox+origin.x+x,z:oz+origin.z+z,c,s})
    l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [x+a*.04*c+b*half*s/2,z-a*.04*s+b*half*c/2])
    obstacles[l.index]=bounds(l)
  }
  const reviewObstacles=()=>obstacles.slice(0,-4).concat(leaves.map(l=>bounds(pose(l.k,l.s,1))))
  function tickEntry(X,Z){
    const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000)*3
    last=now
    let changed=false
    for(const l of leaves){
      const near=Math.abs(x-l.k*D)<3.7&&Math.abs(z)<2.15
      const t=Math.min(1,Math.max(0,l.t+(near?dt:-dt)))
      if(t===l.t)continue
      Object.assign(l,pose(l.k,l.s,t),{t});sync(l);changed=true
    }
    if(changed)plans[0]={...plan}
  }
  // The east approach follows 18.05 m of the mapped path. The west
  // transition ends short of the mapped pond at u1771. Both toes start
  // .04 above local terrain. Sill and landing share FFL = west grade + .16.
  const toe=k=>ground(ox+k*run(k),oz)+.04
  const grade=(k,d)=>floor+(toe(k)-floor)*(d-A)/(run(k)-A)
  const bands=[[-D,D,-W,W],[D,A,-P,P],[-A,-D,-P,P],[-Gx,Gx,W,endZ]]
  function interior(b,{ground:g,store,offset,solid}){
    ground=g;floor=g(ox-A,oz)+.16
    if(!store)return
    origin=offset
    function put(x,z,w,d,lo,hi,type,angle=0,extra={}){
      return store.add(solid(ox+x+offset.x,oz+z+offset.z,w/2,d/2,angle,
        offset.y+lo,offset.y+hi,type,{noGrip:true,...extra}))
    }
    for(const p of contacts)put(p.x,p.z,p.w,p.d,floor+p.y-p.h/2,floor+p.y+p.h/2,'wall')
    for(const [l,r,t,b] of bands){
      put((l+r)/2,(t+b)/2,r-l,b-t,floor-.22,floor,'smooth')
      put((l+r)/2,(t+b)/2,r-l,b-t,floor+H,floor+H+.18,'wall')
    }
    for(const k of sides){
      const y=toe(k)
      put(k*(run(k)+A)/2,0,3.3,run(k)-A,y-2,y,'smooth',-k*Math.PI/2,{tilt:floor-y,thick:2})
      put(k*D,0,.1,2*half,floor+2.65,floor+H,'wall')
    }
    for(const l of leaves){
      l.hit=put(l.x,l.z,.08,half,floor,floor+2.65,'smooth',l.angle,{sweepRadius:2})
      sync(l)
    }
  }
  function drawElevation(b,{i,parent,T,box,quad,top}){
    if(!edges.has(i)||floor==null)return false
    const [a,m,n,d]=cut(i)
    function face([x,z],[u,v],lo,hi,color){
      quad([x,hi,z],[u,hi,v],[u,lo,v],[x,lo,z],color)
    }
    for(const [p,q] of [[a,m],[n,d]]){
      const at=t=>p.map((u,j)=>u+(q[j]-u)*t)
      for(let j=0;j<12;j++)face(at(j/12),at((j+1)/12),floor-4,top,
        [clay,'#68382c','#794736','#62382e','#774333'][j%5])
    }
    face(m,n,floor+H+.18,top,silver)
    if(i!==east)return true
    b.doors.push(...doors.map(e=>({...e,y:floor})))
    const root=new T.Group()
    root.position.set(ox,floor,oz);parent.add(root)
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,bands.map(([l,r,t,b])=>({x:(l+r)/2,z:(t+b)/2,w:r-l,t:b-t,bottom:-.22,top:H+.18})))
    const release=bindVisitSlab(ground,parent,[ox,oz,1,0],[bands[0],[-A,A,-P,P]])
    const releaseGallery=bindVisitSlab(ground,parent,[ox,oz,1,0],[[-Gx,Gx,-endZ,-W]])
    for(const p of pieces)box(ox+p.x,floor+p.y,oz+p.z,p.w,p.h,p.d,0,p.color)
    function paving(l,r,t,b,nx,nz,y,palette){
      const point=(i,j)=>{
        const x=l+(r-l)*i/nx
        return [ox+x,y(x),oz+t+(b-t)*j/nz]
      }
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
        quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),palette[(7*i+11*j+i*j)%palette.length])
    }
    const limestone=['#d9d0bc','#ddd3bf','#d6ccbb','#e0d7c6','#d8cebb']
    const pavingStone=['#bfac98','#c5b4a1','#c1b09e','#bfae9c']
    for(const [l,r,t,b] of bands){
      // Slab soffit, top finish and exposed edges meet at their boundaries.
      const L=ox+l,R=ox+r,N=oz+t,S=oz+b,y=floor-.22
      quad([L,y,N],[R,y,N],[R,y,S],[L,y,S],clay)
      if(t===W)paving(l,r,t,b,8,64,()=>floor,['#b38a65','#bb936e','#c39d78','#ba906b','#bd9670'])
      else paving(l,r,t,b,l===-D?24:3,l===-D?14:8,()=>floor,l===-D?limestone:pavingStone)
      box((L+R)/2,floor+H+.09,(N+S)/2,r-l,.18,b-t,0,cream)
      for(const z of [N,S]){
        if(z!==oz+W)face([L,z],[R,z],y,floor,clay)
        else if(l===-D){
          face([L,z],[ox-Gx,z],y,floor,clay)
          face([ox+Gx,z],[R,z],y,floor,clay)
        }
      }
    }
    for(const k of sides){
      paving(Math.min(k*A,k*run(k)),Math.max(k*A,k*run(k)),-1.65,1.65,k>0?18:1,3,
        x=>grade(k,k*x),pavingStone)
      const x=ox+k*A
      for(const [t,b] of [[-P,-1.65],[1.65,P]])face([x,oz+t],[x,oz+b],floor-2,floor,clay)
      for(const z of [-1.65,1.65]){
        const u=ox+k*run(k)
        quad([x,floor,oz+z],[u,toe(k),oz+z],[u,toe(k)-2,oz+z],[x,floor-2,oz+z],clay)
      }
      addBench(parent,new T.Matrix4().makeRotationY(-Math.PI/2)
        .scale(new T.Vector3(2.1/2.78,1,1)).setPosition(ox+14.25,floor,oz+k*3.12),origin)
    }
    addBench(parent,new T.Matrix4().setPosition(ox,floor,oz+seatZ),origin)
    const cube=new T.BoxGeometry()
    const pane=new T.MeshStandardMaterial({color:0xa7c6c6,roughness:.16,opacity:.26,transparent:true,depthWrite:false})
    const trim=new T.MeshStandardMaterial({color:bronze,metalness:.48,roughness:.34})
    const bulb=new T.MeshLambertMaterial({color:0xfff4de,emissive:0xffe9c2})
    // Translucent-looking ceiling diffusers, not apertures through the roof.
    const opal=new T.MeshLambertMaterial({color:0xfffcf4})
    const diffuser=new T.CircleGeometry(1,48)
    for(const z of [0,seatZ]){
      const disk=new T.Mesh(diffuser,opal)
      disk.rotation.x=Math.PI/2
      disk.scale.setScalar(z===0?2.52:3.45)
      disk.position.set(0,H-.012,z)
      disk.userData.glass=false;disk.userData.lightSource=false
      root.add(disk)
    }
    function part(group,x,y,z,w,h,d,mat){
      const mesh=new T.Mesh(cube,mat)
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
      mesh.userData.glass=mat===pane;mesh.userData.lightSource=mat===bulb
      group.add(mesh)
    }
    function lightPanel(group,x,z,w,y,h){
      for(const s of sides){
        part(group,x,y+h/2,z+s*(w-.05)/2,.08,h,.05,trim)
        part(group,x,y+h/2+s*(h-.08)/2,z,.08,.08,w-.1,trim)
      }
      part(group,x,y+h/2,z,.022,h-.16,w-.1,pane)
    }
    for(const k of sides){
      lightPanel(root,k*D,0,2*half,2.65,H-2.65)
      const span=(P-half)/3
      for(const s of sides)for(let n=0;n<3;n++)
        lightPanel(root,k*D,s*(half+span*(n+.5)),span,0,H)
    }
    for(const l of leaves){
      l.mesh=new T.Group();root.add(l.mesh)
      lightPanel(l.mesh,0,0,half,0,2.65)
      for(const s of sides)part(l.mesh,s*.058,1.16,-l.s*.44,.035,.58,.035,trim)
      sync(l)
    }
    for(const [x,y,z] of lamps){
      const mount=Math.abs(x)>D?.13:.1
      part(root,x,y+mount/2,z,.17,mount,.17,trim)
      part(root,x,y-.015,z,.14,.03,.14,bulb)
      if(x===0||Math.abs(x)>D||z===seatZ){
        const light=new T.PointLight(0xffeed7,6,5,2)
        light.position.set(x,y-.09,z);light.userData.lightSource=true;light.userData.glass=false
        root.add(light)
      }
    }
    cube.addEventListener('dispose',function dispose(){
      cube.removeEventListener('dispose',dispose)
      covers.delete(root);release?.();releaseGallery?.();diffuser.dispose();opal.dispose()
      for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
      for(const m of [pane,trim,bulb])m.dispose()
    })
    return true
  }
  function inside(x,z){
    let occupied=false
    for(const ring of rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [u,v]=ring[i],[p,q]=ring[j]
      if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))occupied=!occupied
    }
    return occupied
  }
  const art={id,door,entryId,approach:run(1)-D+.4,pitch:-.06,tickEntry,interior,drawElevation,
    streetEdges:edges,wall(){},roof(){return null},splitContact,
    components:[...doors.map(e=>({id:e.id,glass:true,lightSource:false})),
      ...lamps.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,color:'#ffeed7',floorId:'1',groupId:id,control:'always'}}))],
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(!paved(x,z))return inside(X,Z)
      if(contacts.some(p=>p.y-p.h/2<2&&Math.abs(x-p.x)<p.w/2+C.HERO_RADIUS&&Math.abs(z-p.z)<p.d/2+C.HERO_RADIUS))return true
      return leaves.some(l=>{
        const u=Math.cos(l.angle),v=Math.sin(l.angle),dx=x-l.x,dz=z-l.z
        return Math.abs(dx*u-dz*v)<.04+C.HERO_RADIUS&&Math.abs(dx*v+dz*u)<half/2+C.HERO_RADIUS
      })
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(flat(x,z))return floor
      if(paved(x,z))return grade(Math.sign(x),Math.abs(x))
    },
    mapAt(X,Z,h){
      const [x,z]=local(X,Z)
      if(floor==null||!hall(x,z)||Math.abs(x)>=D||Math.abs(h+ground(door.x,door.z)-floor)>1.4)return
      return {id:'1',name,room:south(x,z)?gallery.name:room.name,x,z,plans,planAngle:0,obstacles,reviewObstacles,outline:true}
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,height:5.55,levels:2,shape:'flat',
    pitched:false,unknown:false,colour:clay,tile:silver})
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>paved(...local(x,z))||!!prior?.(x,z)
}
