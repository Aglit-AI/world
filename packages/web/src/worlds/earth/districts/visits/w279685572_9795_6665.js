import {box as contact} from '../../../../mechanics/climb/solids.js'
import {preserved} from '../handmade.js'

// David Street from Omar Ibn El-Khattab Square. © OpenStreetMap contributors.
// https://www.openstreetmap.org/way/279685572 (pedestrian, sett, layer -1)
// https://commons.wikimedia.org/wiki/File:Calle_David_Jerusal%C3%A9n_-_1.JPG
// https://commons.wikimedia.org/wiki/File:David_street_IMG_4874.jpg
// https://commons.wikimedia.org/wiki/File:David_Street_(20041).jpg
// Ground follows the existing terrain. The third and fourth columns are
// estimated north/south offsets to the street edges, constrained by the tile.
const axis=[
  [31.7767104,35.2286669,3.6,2.3],[31.7767124,35.2287617,4.48,.72],
  [31.7767085,35.228829,2.6,.55],[31.7767063,35.228978,3.46,1.56],
  [31.7767017,35.2292221,2.64,2.57],[31.7767132,35.2293974,1.92,2.24],
  [31.7767367,35.2294213,.98,.78],[31.7767454,35.2295804,.82,.77],
  [31.7767393,35.2296222,1.62,1.7],[31.7767428,35.229716,1.92,2.1],
  [31.7767442,35.229743,1.56,2.2],[31.776746,35.2297794,1.83,2.34],
  [31.7767481,35.2300241,2.8,2.34],[31.7767524,35.2301165,2.85,2.46],
  [31.7767727,35.2303785,1.97,2.48],[31.7767837,35.2307002,2.9,2.14],
  [31.7767945,35.2308751,2.6,2.4],[31.7767935,35.2309396,2.5,2.4],
  [31.7767926,35.2309933,2.5,2.34],[31.7767924,35.2310522,2.45,2.33],
  [31.7767854,35.2311584,2.35,2.4]
]
const id='jerusalem-david-street'
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const points=axis.map(([lat,lon,a,b])=>{
    const [x,z]=frame.position(lat,lon)
    return [x,z-a,z+b]
  })
  const ring=points.map(([x,z])=>[x,z]).concat(points.map(([x,,z])=>[x,z]).reverse())
  const left=points[0][0],right=points.at(-1)[0]
  const north=Math.min(...ring.map(p=>p[1])),south=Math.max(...ring.map(p=>p[1]))
  function bounds(x){
    let k=1
    while(k<points.length-1&&x>points[k][0])k++
    const [a,l,r]=points[k-1],[b,u,v]=points[k],t=(x-a)/(b-a)
    return [l+t*(u-l),r+t*(v-r)]
  }
  function contains(x,z,r=0){
    if(x<left-r||x>right+r||z<north-r||z>south+r)return false
    const [a,b]=bounds(x)
    return z>=a-r&&z<=b+r
  }
  // Clip the staggered paving to the lane. No extra floor over the
  // underground portions and no change to walk height or building access.
  const plaza={paths:[ring],surface:'paved',finish(ctx){
    ctx.save()
    ctx.beginPath();ctx.moveTo(...ring[0])
    for(const p of ring.slice(1))ctx.lineTo(...p)
    ctx.closePath();ctx.clip()
    ctx.fillStyle='#887e70';ctx.fill()
    const hues=['#c7bcaa','#d6cbb9','#bdb3a2','#cbc1b3','#bcb2a6','#d4c9b6']
    for(let k=0;left+k*.59<right;k++){
      const x=left+k*.59,[a,b]=bounds(x+.295)
      const mid=(a+b)/2
      for(let n=-4;n<=4;n++){
        const z=mid+n*.98-(k%2)*.49
        ctx.fillStyle=hues[((k+7)*37+(n+7)*13+k*k*3)%hues.length]
        ctx.fillRect(x+.019,z+.024,.551,.932)
      }
      if(k%28===12){
        ctx.beginPath();ctx.arc(x,mid+(b-a)*.24,.35,0,Math.PI*2)
        ctx.fillStyle='#605b51';ctx.fill()
        ctx.strokeStyle='#383832';ctx.lineWidth=.09;ctx.stroke()
      }
    }
    ctx.restore()
  }}
  function cell(x,z){
    const k=key(Math.floor(x/128)*128,Math.floor(z/128)*128)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    return data.cells.get(k)
  }
  for(let x=Math.floor(left/128)*128;x<right;x+=128){
    for(let z=Math.floor(north/128)*128;z<south;z+=128){
      const sites=cell(x,z).sites
      if(sites.some(s=>s.siteId===id))return
      sites.push({kind:'plaza',siteId:id,plaza,x0:Math.max(x,left),x1:Math.min(x+128,right),
        z0:Math.max(z,north),z1:Math.min(z+128,south)})
    }
  }
  if(data.mask){
    const paved=data.mask.paving
    data.mask.paving=(x,z)=>contains(x,z)||!!paved?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!contains(x,z,r)&&fits(x,z,r)
  // Bind individual shades only to the inspected exterior wall runs. A
  // changed footprint or future handmade building takes precedence.
  const [ox,oz]=frame.position(31.7766282,35.2275435)
  const walls=[]
  for(const c of data.cells.values())for(const h of c.houses){
    if(preserved(h)||h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||!h.rim?.length)continue
    const rim=h.rim[0]
    rim.forEach(([x,z],k)=>{
      let [u,v]=rim[(k+1)%rim.length]
      if(x>u){[x,u]=[u,x];[z,v]=[v,z]}
      if(x>=left-3&&u<=right+3&&u-x>4&&Math.abs(z-v)<2.4&&z>north-4&&z<south+4)
        walls.push([x,z,u,v])
    })
  }
  const seen=new Set()
  for(const [a,b,c,d,side,reach] of runs){
    const wall=walls.find(([x,z,u,v])=>Math.hypot(x-ox-a,z-oz-b)<.85&&Math.hypot(u-ox-c,v-oz-d)<.85)
    if(!wall||seen.has(wall))continue
    seen.add(wall)
    const [x,z,u,v]=wall,l=Math.hypot(u-x,v-z),count=Math.max(1,Math.round(l/3.9))
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,X=x+t*(u-x),Z=z+t*(v-z)
      const site={kind:'monument',type:'market-shade',x:X,z:Z,yaw:Math.atan2(z-v,u-x),
        east:a>=214,textile:a>=214&&a<243,w:l/count-.08,side,reach,seed:Math.round(a)+n,draw:shade}
      cell(X,Z).sites.push(site)
    }
  }
}

// Coordinates relative to the gate. Each bracket projects toward the lane.
// West and middle Street View Sep 2011, covered bend Luigi Puglielli Apr 2018.
const runs=[
  [110.63,-13.77,116.22,-13.77,1,1.69],[111.14,-8.7,118.25,-8.7,-1,1.61],
  [117.74,-11.24,123.32,-11.74,1,1.08],[118.25,-8.7,124.34,-8.7,-1,1.01],
  [130.94,-7.68,138.05,-7.17,-1,1.35],[129.92,-12.25,136.52,-12.25,1,1.66],
  [138.05,-6.16,149.21,-5.65,-1,1.58],[151.24,-5.65,157.84,-5.65,-1,1.64],
  [153.78,-10.73,166.47,-11.24,1,1.65],[168.5,-10.73,174.09,-11.24,1,1.65],
  [177.64,-12.76,203.03,-14.28,1,.63],[178.15,-11.74,191.35,-12.25,-1,.49],
  [196.43,-10.73,214.7,-10.73,-1,1.22],[207.09,-14.28,213.18,-14.79,1,1.17],
  [214.19,-14.79,232.47,-16.31,1,1.58],
  // North side before New Swedish Hostel. Street View September 2011.
  [235.52,-17.83,242.62,-18.34,1,2.12],[244.15,-18.34,248.71,-18.85,1,2.02],
  [256.33,-18.34,261.91,-18.85,1,1.9],[262.93,-18.34,267.5,-18.85,1,1.8]
]
function shade({x,z,w,yaw,side,reach,seed,east,textile},ground,{box,quad},store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw),half=w/2
  const h=Math.max(...[-half,0,half].map(t=>ground(x+t*c,z-t*s)))
  const eave=h+(east ? 3.89 : 3.34)+seed%3*.105,drop=reach*.25
  const iron='#453f36',trim='#766c5e'
  const top=['#899188','#787d73','#938879','#6c7974'][seed%4]
  const at=(t,y,d)=>[x+c*t+s*d*side,y,z-s*t+c*d*side]
  const bar=(t,y,d,a,b,f,tone)=>box(...at(t,y,d),a,b,f,yaw,tone)
  const panel=(a,b,y0,y1,d0,d1,tone)=>{
    const face=[at(a,y0,d0),at(b,y0,d0),at(b,y1,d1),at(a,y1,d1)]
    quad(...face,tone);quad(...face.reverse(),tone)
  }
  panel(-half,half,eave,eave-drop,0,reach,top)
  bar(0,eave-drop,reach,w,.112,.082,trim)
  bar(0,eave-.19,.07,w,.12,.13,iron)
  for(const t of [-half+.11,half-.11]){
    bar(t,eave-.35,.072,.065,.79,.094,iron)
    bar(t,eave-drop-.08,reach/2,.06,.062,reach,iron)
    panel(t-.03,t+.03,eave-.72,eave-drop-.08,.04,reach*.87,iron)
  }
  const ribs=Math.ceil(w/.23)
  for(let i=0;i<ribs;i++){
    const t=-half+(i+.5)*w/ribs
    panel(t-.018,t+.018,eave+.024,eave-drop+.024,0,reach,trim)
  }
  if(reach>1){
    bar(0,eave-drop-.092,reach*.63,w*.53,.086,.145,iron)
    bar(0,eave-drop-.152,reach*.63,w*.5,.042,.095,'#fff0c3')
    if(seed%3===1){
      const fabric=['#a25235','#455e5c','#9d723b'][Math.floor(seed/3)%3]
      panel(-half,half,eave-drop,eave-drop-.25,reach,reach+.034,fabric)
      bar(0,eave-drop-.22,reach+.04,w,.035,.034,'#e7c78c')
    }
  }
  if(east){
    // Open iron loops in the transverse brackets, as seen from the lane.
    const end=half-.11,level=eave-drop-.12
    function sheet(t,points,tone){
      const f=points.map(([d,y])=>at(t,y,d))
      quad(...f,tone);quad(...f.reverse(),tone)
    }
    const band=(a,r,d,y)=>[d+r*Math.cos(a),y+r*Math.sin(a)]
    for(const t of [-end,end]){
      for(const [p,r] of [[.34,.129],[.58,.088]]){
        const point=(n,v)=>band(n*Math.PI/6,v,p*reach,level-r)
        for(let j=0;j<12;j++)sheet(t,[point(j,r),point(j+1,r),point(j+1,r-.025),point(j,r-.025)],trim)
      }
    }
    if(textile){
      const t=half*.36,hue=['#853852','#235b8f','#376863','#944431'][seed%4]
      const line='#eccb89',base=level-.78
      bar(t,level,.56*reach,.046,.045,.78*reach,iron)
      // Leave clear headroom. The textile faces across the walking direction.
      const d=.62*reach
      const strip=(a,b,y,h,tone)=>sheet(t+(tone===line ? .003 : 0),[ [d+a,y],[d+b,y],[d+b,y+h],[d+a,y+h] ],tone)
      strip(-.34,.34,base,.78,hue)
      for(const k of [-1,1])strip(.295*k-.013,.295*k+.013,base+.035,.71,line)
      for(const y of [.04,.10,.67,.73])strip(-.31,.31,base+y,.019,line)
      const diamond=(s,r,tone)=>sheet(t+s,[[d,base+.4-r],[d+r,base+.4],[d,base+.4+r],[d-r,base+.4]],tone)
      // Both sides carry the woven motif.
      for(const k of [-1,1]){
        diamond(.005*k,.205,line)
        diamond(.009*k,.149,hue)
        diamond(.013*k,.073,line)
      }
      for(let j=0;j<10;j++)bar(t,base-.033,d-.294+j*.065,.019,.075,.02,line)
    }
  }
  if(store){
    const [a,,b]=at(0,0,reach/2)
    store.add(contact(a+offset.x,b+offset.z,half,reach/2,yaw,offset.y+eave-drop-.1,offset.y+eave,
      'roof',{noGrip:true,sampleTop:(u,v)=>offset.y+eave-drop*side*((u-offset.x-x)*s+(v-offset.z-z)*c)/reach}))
  }
}
