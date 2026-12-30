// Perisur, Liverpool east elevation. Overture / OSM contributors, z14.
// https://commons.wikimedia.org/wiki/File:Centro_comercial_Perisur.jpg
// https://commons.wikimedia.org/wiki/File:Perisur_CDMX.jpg
// https://www.openstreetmap.org/node/1859286719
import {handmade,preserved} from '../handmade.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const ring=[[2931,1430],[2929,1496],[2849,1488],[2855,1476],[2827,1445],[2823,1448],[2812,1449],[2796,1447],[2766,1447],[2741,1445],[2732,1442],[2732,1438],[2722,1439],[2711,1444],[2696,1445],[2667,1438],[2670,1424],[2669,1388],[2676,1351],[2676,1344],[2679,1330],[2674,1315],[2674,1298],[2678,1254],[2717,1255],[2728,1258],[2741,1261],[2768,1258],[2785,1261],[2790,1263],[2837,1266],[2835,1232],[3100,1255],[3301,1262],[3323,1266],[3320,1287],[3328,1301],[3355,1285],[3360,1278],[3363,1278],[3371,1288],[3433,1291],[3469,1291],[3477,1284],[3502,1311],[3501,1315],[3492,1321],[3485,1444],[3492,1452],[3471,1472],[3457,1465],[3424,1471],[3361,1463],[3352,1475],[3342,1461],[3326,1448],[3335,1441],[3338,1409],[3308,1407],[3308,1412],[3306,1411],[3305,1417],[3299,1416],[3299,1411],[3291,1411],[3288,1479],[3274,1497],[3187,1492],[3187,1470],[3141,1468],[3138,1576],[2989,1566],[2996,1434]]
const id='perisurmx'

// The lit screen wraps over the recessed dark plinth. Panel depth and
// pitch are visual fits. Keep the original shell, wall contact and cap.
function screen(b,k){
  const {x,z,u,v,l,wall,ground,signs,courtyard}=k
  if(courtyard||!Number.isFinite(wall))return
  const dx=(u-x)/l,dz=(v-z)/l,{p,band}=surface(x,z,dx,dz,k)
  const grade=s=>ground(x+dx*s,z+dz*s)
  const high=Math.max(...[0,.25,.5,.75,1].map(t=>grade(t*l)))
  const height=wall-high
  if(!(height>2.2))return
  const front=l>50
  const sill=high+Math.min(3.45,height*.22),top=wall-.06
  const rise=top-sill
  const mid=(top+sill)/2
  const night=k.fixtureKit?.night
  const face=night?'#dda1b8':'#e5d3ce',shadow=night?'#995877':'#b4969e'
  const low=Math.min(grade(0),grade(l),grade(l/2),k.base)-1
  band(l/2,(low+sill)/2,.055,l,sill-low,.12,'#393344')
  band(l/2,mid,.136,l,rise,.28,shadow)
  band(l/2,sill,.24,l,.17,.49,'#5c4353')
  band(l/2,top-.07,.23,l,.14,.47,'#f3dedc')
  // Faceted vertical folds. Recess two short stacked shadow bands at
  // the south end where the screen turns back into the service court.
  const n=Math.ceil(l/.78),step=l/n
  for(let j=0;j<n;j++){
    const left=j*step,right=left+step,at=(left+right)/2
    const fold=(bottom,upper,depth=.29)=>{
      const a=p(left,upper,depth),c=p(at,upper,.46),e=p(right,upper,depth)
      const f=p(left,bottom,depth),g=p(at,bottom,.46),h=p(right,bottom,depth)
      k.quad(a,c,g,f,face)
      k.quad(c,e,h,g,j%3===0?'#bd8598':'#c692a4')
    }
    if(front&&j>=n*.865&&j<n-1){
      for(const [a,b] of [[0,.35],[.54,.61],[.75,1]])fold(sill+a*rise,sill+b*rise,a===.54 ? .276 : .29)
    }else fold(sill,top)
  }
  if(!front)return
  const [a,,c]=p(l*.54,0,.49)
  signs.push({name:'Liverpool',engraved:true,projection:.025,plaque:sill+rise*.72,
    letterHeight:Math.min(1.65,rise*.18),theme:{tint:'#f7e8db'},
    front:{a,c,nx:dz,nz:-dx,l:13.2}})
}

export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7296)return
  const scale=frame.span/4096
  const point=([x,z])=>[(i-frame.ox)*frame.span+x*scale,(j-frame.oz)*frame.span+z*scale]
  const expected=ring.map(point)
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(h.rim?.length!==1||r.length!==expected.length)continue
    const same=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.025
    const start=r.findIndex(q=>same(q,expected[0]))
    if(start>=0&&expected.every((q,n)=>same(q,r[(start+n)%r.length])))hits.push([h,start])
  }
  if(hits.length!==1)return
  const [h,start]=hits[0]
  if(preserved(h)||h.authored||h.edited||h.reviewedShell||h.campusArt||h.model||
    h.heritage||h.measured||h.part||h.lift||h.profile||h.residence||h.entry||
    h.entryId||h.doors?.length||h.mappedEntry||h.outlets?.length||h.hidden)return
  const streetEdges=new Set([43,44,45,46,47,48].map(n=>(start+n)%ring.length))
  Object.assign(h,handmade,{campusArt:{id,streetEdges,fixtures:true,wall:screen}})
  // Only harden the existing one-way drop-off spurs. Follow decoded
  // service centerlines, excluding the separate east guardhouse.
  const paths=[[[3501,1408],[3531,1389]],[[3531,1350],[3504,1326]],
    [[3526,1448],[3531,1389],[3531,1359],[3536,1263]]]
  const spans=paths.flatMap(path=>path.slice(1).map((q,n)=>{
    const [x,z]=point(path[n]),[u,v]=point(q)
    const dx=u-x,dz=v-z
    return {x,z,dx,dz,d:dx*dx+dz*dz}
  }))
  const old=data.mask.paving
  const [cx,cz]=point([3518,1355])
  data.mask.paving=(x,z)=>!!old?.(x,z)||(Math.abs(x-cx)<14&&Math.abs(z-cz)<58&&
    spans.some(s=>{
      const a=x-s.x,b=z-s.z,t=(a*s.dx+b*s.dz)/s.d
      return t>=0&&t<=1&&Math.hypot(a-t*s.dx,b-t*s.dz)<2.1
    }))
}
