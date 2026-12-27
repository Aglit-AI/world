// Lung Shan / Mission Chinese Food, 2234 Mission, west side between 18th and 19th.
// OSM contributors via OpenFreeMap 20261220_080001_pt/14/2620/6333.pbf
// https://www.openstreetmap.org/way/260177855 (2234–2238)
// https://www.openstreetmap.org/node/1374010118 (restaurant)
// https://www.restaurantji.com/ca/san-francisco/lung-shan-restaurant-/gallery/#id=oYc0xOeXGo.jpg
// https://s9.localdatacdn.com/ca/san-francisco/3473123/original/oYc0xOeXGo.jpg
// Yellow wrap, red lettering, grille, glass and upper trim from the photo.
// Bay divisions, heights, canopy pitch, paving and menu placement estimated.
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
    const faces=new Map([[edge,{reverse:south(ring[edge])}]])
    b.campusArt={id:'sf26-03-mission-2234',streetEdges:new Set([edge]),faces,wall:front}
    return
  }
}

function front(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {l,base,wall,box}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  // Start at the south jamb and read left to right from across Mission.
  const put=(s,y,d,w,h,t,c)=>box(u-s*dx+d*dz,base+y,v-s*dz-d*dx,w,h,t,angle,c)
  const iron='#252628',glass='#364447',trim='#d6c6ab',red='#aa2619',gold='#f1b82c'
  const top=wall-base,m=l/2
  put(m,1.37,.025,l,2.74,.06,iron)
  // Separate upstairs gate, recessed shop entry and divided display.
  put(.65,1.24,.07,1.12,2.46,.04,'#151b20')
  for(let n=0;n<9;n++)put(.15+n*.125,1.24,.14,.034,2.48,.05,'#555557')
  for(const y of [.18,1.03,2.25])put(.65,y,.16,1.13,.05,.045,iron)
  for(const s of [1.29,2.64,l-.1])put(s,1.29,.13,.15,2.58,.23,trim)
  put(1.97,1.25,.08,1.05,2.27,.05,glass)
  put(2.38,1.04,.17,.04,.49,.08,trim)
  put(1.97,.035,.26,1.23,.07,.52,'#92857a')
  const span=l-2.84
  for(let n=0;n<3;n++){
    const s=2.72+(n+.5)*span/3
    put(s,1.39,.08,span/3-.07,1.74,.06,n===1?'#475556':glass)
    put(s,2.42,.09,span/3-.07,.22,.06,'#a28c6a')
    put(s,.26,.11,span/3-.015,.47,.15,'#59463c')
  }
  put(2.72+span/2,.5,.2,span,.075,.22,trim)
  put(3.2,1.37,.14,.57,.78,.04,'#eee1bb')
  for(let n=0;n<6;n++)put(3.2,1.65-n*.106,.168,.43,n?.018:.065,.02,n?iron:red)
  // Folded canopy, side returns and hand-lettered face.
  for(let n=0;n<6;n++)put(m,3.63-n*.06,.1+n*.18,l-.06,.09,.21,gold)
  put(m,3,1.05,l-.06,.74,.09,gold)
  for(const s of [.08,l-.08])put(s,3,.55,.09,.74,1,gold)
  put(m,2.64,1.06,l-.04,.065,.12,'#9b581b')
  const letters={L:'44447',U:'55557',N:'57775',G:'74557',S:'74717',H:'55755',A:'25755'}
  for(const [i,ch] of [...'LUNG SHAN'].entries()){
    if(ch===' ')continue
    const s=m+(i-4)*.56
    for(let row=0;row<5;row++){
      const mask=Number(letters[ch][row])
      if(mask===7)put(s,3.22-row*.106,1.11,.36,.108,.035,red)
      else for(let j=0;j<3;j++)if(mask&(4>>j))put(s+(j-1)*.125,3.22-row*.106,1.11,.11,.108,.035,red)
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
  for(const s of [.1,2.68,5.1,l-.1])put(s,.008,.94,.019,.012,1.82,'#837e76')
  put(5.92,.013,.87,.85,.023,.52,'#545451')
  for(let n=0;n<6;n++)put(5.92,.028,.67+n*.08,.73,.012,.022,'#818078')
}
