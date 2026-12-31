// UCLA north campus. OpenStreetMap contributors / World packed z14 layers,
// 2026-12-31. Bounds in 4096 tile units, cross-checked against named polygons.
// T3 exterior relief. Bay spacing, masonry and parapet dimensions inferred.
// Keep the original wall, roof surface, openings and contact geometry.
const sites = new Map([
  ['2219,3542,2404,3731','royce'],
  ['2434,3548,2528,3728','haines'],
  ['1885,3616,2034,3717','kaufman'],
  ['1893,3878,2020,4041','activities'],
  ['2527,3261,2754,3389','bunche'],
  ['2824,3157,2929,3425','publicAffairs'],
  ['2257,3355,2392,3485','rolfe'],
  ['2423,3357,2517,3486','campbell'],
  ['2606,3486,2752,3585','perloff'],
  ['2819,3590,2896,3735','dodd'],
  ['2642,2897,2836,3034','macgowan'],
  ['2809,2814,2863,2877','melnitzEast'],
  ['2294,3109,2342,3189','education'],
  ['1799,3878,1844,4007','ashe'],
  ['1622,3835,1815,4042','wooden'],
  ['1593,3836,1637,4052','woodenWest'],
  ['1858,3461,1923,3532','collins']
])

// Pitch, brick or concrete, coping, projection.
const finishes = {
  rolfe:[4.2,'#a86146','#e1be97',.33],
  campbell:[3.7,'#a6644b','#e4c49c',.31],
  perloff:[4.9,'#b28369','#dfc6a8',.24],
  dodd:[3.9,'#9f6049','#e6c29d',.38],
  macgowan:[5.4,'#ae6d55','#dcb68c',.35],
  melnitzEast:[4.8,'#ac7c62','#dbc4a8',.26],
  education:[4.2,'#b57760','#ecd3ac',.27],
  ashe:[4.6,'#b88b73','#e4cdb5',.24],
  wooden:[6.1,'#aa7757','#dfc398',.4],
  woodenWest:[5.8,'#aa7757','#dfc398',.36],
  royce:[4.5,'#a2543d','#e8bc86',.43],
  haines:[3.8,'#aa624b','#e4c498',.36],
  kaufman:[5.1,'#ae7053','#ebcfaa',.32],
  activities:[4.3,'#99573e','#d9b184',.35],
  bunche:[3.2,'#b9aa92','#e3dcca',.58],
  publicAffairs:[4.1,'#aa9582','#ddd1bb',.48],
  collins:[4.6,'#ae765a','#ead4b7',.29]
}

function cornice(ring,site,cap,box){
  const [pitch,body,trim,depth]=finishes[site]
  const modern=site==='bunche'||site==='publicAffairs'
  let area=0
  for(let k=0;k<ring.length;k++){
    const [x,z]=ring[k], [u,v]=ring[(k+1)%ring.length]
    area+=x*v-u*z
  }
  const sign=Math.sign(area)
  for(let k=0;k<ring.length;k++){
    const [x,z]=ring[k], [u,v]=ring[(k+1)%ring.length]
    const length=Math.hypot(u-x,v-z)
    if(length<3)continue
    const c=(u-x)/length,s=(v-z)/length,yaw=-Math.atan2(s,c)
    const part=(t,y,w,h,d,color,out=d*.4)=>
      box(x+t*c+sign*s*out,cap+y,z+t*s-sign*c*out,w,h,d,yaw,color)
    part(length/2,-.49,length,.78,depth*.56,body)
    part(length/2,-.06,length,.17,depth,trim)
    part(length/2,-.97,length,.13,depth*.85,trim)
    if(length<8)continue
    const count=Math.max(2,Math.round(length/pitch))
    const bay=length/count
    for(let b=0;b<count;b++){
      const mid=(b+.5)*bay
      if(modern){
        part(mid,-.54,.16,1.08,depth,trim)
        continue
      }
      part(mid,-.65,.38,.48,depth,trim)
      part(mid,-.37,.58,.14,depth+.07,trim)
    }
  }
}

// Two tower faces flank the central seven-bay arcade on the south quad.
// Set all ornament above the ground storey. No substitute doors or glazing.
function quad(x,z,unit,cap,box){
  const stone='#e9c795',clay='#be7452'
  const block=(u,v,y,w,h,d,color)=>box(x+u*unit,cap+y,z+v*unit+d*.42,w,h,d,0,color)
  for(const center of [2258,2368]){
    const width=24*unit
    for(const y of [-7.6,-1.15,-.32])block(center,3727,y,width+.4,.24,.81,stone)
    for(const side of [-1,1]){
      block(center+side*11,3727,-4.1,.76,6.8,.65,clay)
      block(center+side*11,3727,-1.65,1,.32,.88,stone)
    }
    for(const offset of [-6,0,6]){
      const u=center+offset
      for(const side of [-1,1]){
        block(u+side*2.35,3727,-5.54,.25,3.22,.55,stone)
        block(u+side*2.35,3727,-3.92,.48,.23,.68,stone)
      }
      block(u,3727,-3.54,4.8*unit,.32,.6,stone)
      block(u,3727,-3.26,3.5*unit,.25,.6,stone)
      block(u,3727,-3,2*unit,.3,.6,stone)
    }
  }
  const span=64*unit/7
  for(let k=0;k<7;k++){
    const u=2281+(k+.5)*64/7
    for(const side of [-1,1]){
      block(u+side*4,3731,-5.65,.32,4.1,.41,stone)
      block(u+side*4,3731,-3.57,.64,.28,.57,stone)
    }
    for(let step=0;step<5;step++){
      const angle=(step+.5)*Math.PI/10
      for(const side of [-1,1])
        block(u+side*4*Math.cos(angle),3731,-3.5+2*Math.sin(angle),span*.15,.64,.43,step%2?clay:stone)
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const unit=frame.span/4096,x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  for(const cell of data.cells.values())for(const h of cell.houses||[]){
    if(h.protected||h.authored||h.detailTier<=1||h.coverageTier<=1||
       h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||h.residence||
       h.edited||h.reviewedShell||h.interior||h.glass||h.fittings||h.openings||
       h.draw||h.entryId||h.steps||h.stepped||h.east||h.styleInfo?.west||
       h.styleInfo?.north||!(h.height>10)||!h.rim?.[0]?.length)continue
    const ring=h.rim[0]
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    for(const [a,b] of ring){
      left=Math.min(left,a);right=Math.max(right,a)
      top=Math.min(top,b);bottom=Math.max(bottom,b)
    }
    const bounds=[(left-x)/unit,(top-z)/unit,(right-x)/unit,(bottom-z)/unit]
    if(bounds.some(n=>Math.abs(n-Math.round(n))>1e-4))continue
    const site=sites.get(bounds.map(Math.round).join(','))
    if(!site)continue
    if(site==='royce'&&![[2236,3727],[2280,3731],[2346,3731],[2390,3727]].every(
      ([a,b])=>ring.some(([u,v])=>Math.hypot(u-x-a*unit,v-z-b*unit)<1e-4)))continue
    h.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
      cornice(ring,site,cap,box)
      if(site==='royce')quad(x,z,unit,cap,box)
      return false
    }}
    h.authored=h.protected=true
  }
}
