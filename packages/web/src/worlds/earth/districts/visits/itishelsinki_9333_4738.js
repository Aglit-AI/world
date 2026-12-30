// Itis, Tallinnanaukio. OSM 6188896, plaza approach only.
// Anders Portman / Itis, Cision c2071494. Fit the upper glass, soffit
// and screen to the existing eave. Keep the stock sill and tenant logic.
import {preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='itishelsinki'
const ring=[
  [2358,1895],[2349,1900],[2339,1902],[2328,1901],[2319,1896],[2312,1890],[2307,1881],
  [2304,1872],[2305,1862],[2308,1852],[2315,1843],[2324,1837],[2334,1834],[2344,1834],
  [2354,1838],[2362,1844],[2368,1852],[2371,1861],[2372,1881],[2379,1887],[2403,1857],
  [2371,1791],[2491,1730],[2529,1806],[2554,1792],[2555,1760],[2557,1760],[2568,1719],
  [2578,1698],[2588,1681],[2603,1664],[2620,1651],[2631,1646],[2643,1644],[2665,1647],
  [2675,1650],[2700,1666],[2713,1678],[2726,1696],[2735,1712],[2752,1752],[2761,1784],
  [2768,1832],[2767,1870],[2759,1921],[2748,1951],[2728,1982],[2702,1998],[2685,2002],
  [2706,2087],[2224,2687],[2213,2679],[2221,2670],[2191,2644],[2199,2633],[2159,2601],
  [2167,2591],[2116,2549],[2080,2593],[2103,2636],[2116,2629],[2122,2642],[2116,2645],
  [2167,2739],[1903,2883],[1900,2877],[1874,2892],[1880,2904],[1880,2908],[1878,2911],
  [1874,2913],[1870,2913],[1866,2910],[1863,2905],[1730,2979],[1538,3082],[1491,2995],
  [1484,2998],[1436,2909],[1863,2673],[1777,2522],[1809,2506],[1818,2521],[1851,2504],
  [1864,2530],[1900,2512],[1906,2520],[1921,2509],[1901,2485],[1911,2477],[1899,2464],
  [1938,2430],[1968,2397],[1990,2369],[2004,2379],[2012,2369],[2043,2395],[2058,2374],
  [2013,2339],[2136,2176],[2201,2099],[2165,2080],[2197,2026],[2205,2034],[2208,2029],
  [2204,2027],[2210,2015],[2214,2018],[2218,2012],[2206,2011],[2238,1956],[2246,1965],
  [2250,1959],[2245,1957],[2251,1946],[2256,1949],[2259,1943],[2248,1940],[2278,1889],
  [2311,1910],[2302,1924],[2325,1947],[2362,1899]
]

function reserved(h){
  return preserved(h)||h.authored||h.model||h.part||h.tiered||h.campusArt||
    h.profile||h.lift||h.residence||h.edited||h.reviewedShell||h.measured||
    h.heritage||h.entryId||h.anchor||h.hidden||h.detailTier===2||h.coverageTier===2
}

export function apply(data,frame,key,i,j){
  if(i!==9333||j!==4738)return
  const k=frame.span/4096,ox=(i-frame.ox)*frame.span,oz=(j-frame.oz)*frame.span
  let shell
  for(const c of data.cells.values()){
    if(c.sites.some(s=>s.id===id))return
    for(const h of c.houses){
      if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
      if(!ring.every(([a,b],n)=>Math.hypot(h.rim[0][n][0]-ox-a*k,h.rim[0][n][1]-oz-b*k)<.001))continue
      if(shell||reserved(h))return
      shell=h
    }
  }
  if(!shell)return
  // Retain the original entrance datum on the estimated four-storey host.
  if(shell.height!==5&&!(shell.unknown&&shell.estimate===4&&shell.height===13.65&&!shell.lift))return
  const [x,z]=shell.rim[0][79],[u,v]=shell.rim[0][80]
  const L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L,yaw=-Math.atan2(dz,dx)
  // Project the mapped corridor / pedestrian join onto the original wall.
  const portal=((1850-1863)*dx+(2643-2673)*dz)*k
  const point=(s,d)=>[x+s*dx+d*dz,z+s*dz-d*dx]
  const [px,pz]=point(portal,0)
  const owner=data.cells.get(key(px,pz))??data.cells.get(key(shell.x,shell.z))
  if(!owner||L<48||L>55)return
  // Mount a non-interactive fixture on the same cells as the plaza walk.
  // No shell substitution: district still owns the walls, shops and doors.
  owner.sites.push({id,x:px,z:pz,kind:'monument',draw(site,ground,{box,quad},store,offset){
    if(reserved(shell))return
    const base=ground(shell.x,shell.z),top=(shell.height===5?base:ground(px,pz))+5
    const sill=Math.max(...[-4,0,4].map(s=>ground(...point(portal+s,2))))+3.05
    if(!Number.isFinite(sill+top)||top-sill<1.05)return
    const beam=(s,y,w,h,depth,d,color,role)=>{
      const [a,b]=point(s,d)
      box(a,y,b,w,h,depth,yaw,color,role)
    }
    const charcoal='#253440',silver='#e5e1d9',wood='#975c39'
    const band=top-.92
    const half=3.7
    // Screen above the light spandrel. Narrow shadow gaps keep the
    // vertical piers legible from the far side of the square.
    for(const [a,b] of [[.24,portal-half],[portal+half,L-.24]]){
      const mid=(a+b)/2,w=b-a
      beam(mid,top-.52,w,.76,.15,.15,'#38444a')
      for(let r=0;r<5;r++)beam(mid,top-.21-r*.14,w,.042,.08,.25,'#758186')
      beam(mid,band-.15,w,.30,.24,.16,silver)
      beam(mid,top-.09,w,.13,.84,.39,wood)
      beam(mid,top-.06,w,.10,.07,.82,charcoal)
      const n=Math.ceil(w/4.3),pitch=w/n
      for(let j=0;j<=n;j++){
        const s=a+j*pitch
        beam(s,top-.54,.078,.96,.12,.29,charcoal)
        if(j%3===0&&j>0&&j<n){
          beam(s,top-.73,.49,1.44,.34,.31,charcoal)
          beam(s,top-.73,.38,1.39,.08,.50,silver)
        }
      }
    }
    // Closed transom only. Do not put any geometry across the entry below.
    const height=top-sill
    for(let j=0;j<6;j++){
      const w=2*half/6,s=portal-half+(j+.5)*w
      beam(s,top-height/2,w-.04,height-.08,.10,.18,j%2?'#567989':'#476778','pane')
      if(j>0)beam(s-w/2,top-height/2,.065,height,.12,.26,charcoal)
    }
    for(const s of [portal-half,portal+half])beam(s,top-height/2,.22,height,.42,.26,charcoal)
    beam(portal,top-.09,2*half,.16,.38,.24,charcoal)
    const y=top-.62,D=3.25,W=8.38
    beam(portal,y,W,.22,D,D/2,wood)
    beam(portal,y+.04,W,.18,.08,D,silver)
    for(let j=0;j<8;j++)for(let r=0;r<3;r++)
      beam(portal-W/2+.27+(j+.5)*(W-.54)/8,y-.14,(W-.54)/8-.03,.045,.94,.6+r*.97,'#d1d7c7')
    if(store&&offset){
      const [a,b]=point(portal,D/2)
      store.add(solid(a+offset.x,b+offset.z,W/2,D/2,yaw,y+offset.y-.17,y+offset.y+.13,'roof'))
    }
    // Flush threshold courses. Keep the fountain and existing plaza outside
    // the works, with no change to grade, planting or travel contacts.
    const tile=(s,d)=>{
      const [a,b]=point(s,d)
      return [a,ground(a,b)+.024,b]
    }
    for(let r=0;r<4;r++)for(let c=-6;c<6;c++){
      const s=portal+c*.74,d=.18+r*.49
      quad(tile(s,d),tile(s+.724,d),tile(s+.724,d+.475),tile(s,d+.475),
        r===3?'#9b9082':(r+c)%2?'#c6b9a9':'#cbbfae')
    }
  }})
}
