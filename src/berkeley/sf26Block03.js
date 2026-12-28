// Lung Shan / Mission Chinese Food, 2234 Mission, west side between 18th and 19th.
// OSM contributors via OpenFreeMap 20261220_080001_pt/14/2620/6333.pbf
// https://www.openstreetmap.org/way/260177855 (2234–2238)
// https://www.openstreetmap.org/node/1374010118 (restaurant)
// https://www.restaurantji.com/ca/san-francisco/lung-shan-restaurant-/gallery/#id=oYc0xOeXGo.jpg
// https://s9.localdatacdn.com/ca/san-francisco/3473123/original/oYc0xOeXGo.jpg
// Yellow wrap, red lettering, grille, glass and upper trim from the photo.
// Bay divisions, heights, canopy pitch, paving estimated.
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<1
  const north=p=>near(p,13,419.4),south=p=>near(p,13.4,426.9)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    if(Math.hypot(b.x-x-.7,b.z-z-424)>9)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-12.1,421.3)))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    // OSM way above (2014 vertices, 2026 tile): ~7.15 m mapped frontage,
    // 11 m tagged height. Node 1374010118 (2025): high confidence tenant.
    // Restaurantji oYc0xOeXGo above, undated, inspected 2026: high confidence
    // paired grilles, pale returns, stone skirt and bordered mat. Centering,
    // depth and sill estimated. 2.4 x 2.76 m is the inferredRoom clear opening,
    // not a surveyed dimension. No public dining plan verified.
    const a=ring[edge],c=ring[(edge+1)%ring.length]
    const l=Math.hypot(c[0]-a[0],c[1]-a[1])
    const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2
    const tx=(c[0]-a[0])/l,tz=(c[1]-a[1])/l
    b.anchor={x,z}
    b.name='Mission Chinese Food'
    b.kind='restaurant'
    b.campusArt={
      id:'sf26-03-mission-2234',entryId:'sf26-03-mission-2234',streetEdges:new Set([edge]),
      splitContact(i,wall){
        if(i!==edge)return false
        wall(...a,x-half*tx,z-half*tz)
        wall(x+half*tx,z+half*tz,...c)
        return true
      },
      drawElevation(host,k){
        if(k.i!==edge)return false
        front(host,k,south(a))
        return true
      },
      wall(){} // No fixed door decal on the default wall path.
    }
    return
  }
}

const half=1.2,head=2.76
function front(b,k,reverse){
  const {l,base,box}=k
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const put=(s,y,d,w,h,t,c,role)=>box(u-s*dx+d*dz,base+y,v-s*dz-d*dx,w,h,t,angle,c,role)
  const iron='#252628',glass='#364447',trim='#d6c6ab',red='#aa2619',gold='#f1b82c'
  const top=k.top-base,m=l/2
  // The streamed public room owns the moving leaf and transparent glass.
  // Positive room v points south. Register both lights from the same sill.
  const streetPanes=[]
  b.doors.push({x:b.anchor.x,z:b.anchor.z,y:base,normal:Math.atan2(dz,-dx),
    primary:true,glazedEntry:true,streetPanes})
  put(m,(top+head)/2,-.12,l,top-head,.24,'#b79a7e')
  put(m,head+.09,.29,l,.18,.68,'#947044')
  for(const side of [-1,1]){
    const at=r=>m+side*r
    const inner=1.58,outer=Math.min(m-.23,2.97),w=outer-inner,r=(inner+outer)/2
    streetPanes.push({id:side,v:-side*r,width:w,lo:base+.5,hi:base+2.64,display:true,framed:true})
    // Continuous jamb returns stop at the opening. No backing behind glass.
    for(const [lo,hi] of [[half,inner],[outer,m]])
      put(at((lo+hi)/2),head/2,.29,hi-lo,head,.68,trim)
    put(at(r),.24,.29,w,.48,.68,'#56493e')
    put(at(r),2.7,.29,w,.12,.68,iron)
    put(at(r),.49,.34,w,.06,.72,trim)
    const stones=['#ab8961','#c7ad81','#8c7561','#b69c78']
    for(let row=0;row<2;row++){
      const n=4+row
      for(let i=0;i<n;i++)put(at(inner+w*(i+.5)/n),.12+row*.23,.65,
        w/n-.018,.21,.055,stones[(i+row*2)%4])
    }
    const bars=Math.ceil(w/.14)
    for(let i=0;i<=bars;i++)put(at(inner+w*i/bars),1.37,.73,.032,2.74,.046,iron)
    for(const y of [.12,1,2.04,2.68])put(at(r),y,.75,w+.06,.04,.046,iron)
    put(at(half+.05),head/2,.05,.1,head,.12,'#c8a958')
    put(at(half+.15),2.81,.48,.19,.07,.2,'#ffc85a')
  }
  // Flat entry mat, bound edge and brass sill, below the moving leaves.
  put(m,.006,.49,2.36,.012,.94,'#d8caae')
  put(m,.014,.49,2.27,.008,.85,'#302e28')
  put(m,.01,.035,2.36,.02,.06,'#bda271')
  // Folded canopy, side returns and hand-lettered face.
  for(let n=0;n<6;n++)put(m,3.8-n*.06,.1+n*.18,l-.06,.09,.21,gold)
  put(m,3.18,1.05,l-.06,.74,.09,gold)
  for(const s of [.08,l-.08])put(s,3.18,.55,.09,.74,1,gold)
  put(m,2.82,1.06,l-.04,.065,.12,'#9b581b')
  const letters={L:'44447',U:'55557',N:'57775',G:'74557',S:'74717',H:'55755',A:'25755'}
  for(const [i,ch] of [...'LUNG SHAN'].entries()){
    if(ch===' ')continue
    const s=m+(i-4)*.56
    for(let row=0;row<5;row++){
      const mask=Number(letters[ch][row])
      if(mask===7)put(s,3.4-row*.106,1.11,.36,.108,.035,red)
      else for(let j=0;j<3;j++)if(mask&(4>>j))put(s+(j-1)*.125,3.4-row*.106,1.11,.11,.108,.035,red)
    }
  }
  for(let y=4;y+2.25<top;y+=3.1){
    for(const s of [l*.19,m,l*.81]){
      put(s,y+1,.06,1.43,2.02,.14,trim)
      put(s,y+1,.15,1.19,1.81,.06,glass)
      put(s,y+1.14,.2,1.21,.07,.05,trim)
      put(s,y,.19,1.58,.12,.29,trim)
    }
  }
  // Flush sidewalk joints and a ribbed utility cover below the display.
  for(const s of [.1,m-1.25,m+1.25,l-.1])put(s,.008,.94,.019,.012,1.82,'#837e76')
  put(5.92,.013,.87,.85,.023,.52,'#545451')
  for(let n=0;n<6;n++)put(5.92,.028,.67+n*.08,.73,.012,.022,'#818078')
}
