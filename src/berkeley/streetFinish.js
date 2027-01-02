import {samples} from './streetSamples.js'
const bins=new Map()
const key=(x,y)=>x*50000+y
const seen=new Set()
for(const rows of Object.values(samples))for(const r of rows){
  const [id,lat,lon]=r
  if(seen.has(id))continue
  seen.add(id)
  const k=key(Math.floor(lat*100),Math.floor(lon*100))
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(r)
}
export function streetFinish(b,coords,base,home){
  if(!base||!coords||!bins.size||b.authored||b.protected||b.part||b.model||b.colour||
     b.glass||b.measured||b.nearCoat||b.material||b.edited||b.reviewedShell||b.profile||
     b.streetscape?.wallTone||b.metadata?.architecture||b.metadata?.historic||
     b.metadata?.['building:material']||b.metadata?.['facade:material'])return
  const kind=b.metadata?.use||b.kind
  const use=(home&&(!kind||kind==="yes"))||b.residential||['residential','house','apartments','detached'].includes(kind)?
    (kind==='apartments'||b.height>11?'apartments':'home'):
    kind==='office'?'office':['retail','shop'].includes(kind)?'shop':null
  if(!use)return
  const [lat,lon]=coords(b.x,b.z)
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return
  const x=Math.floor(lat*100),y=Math.floor(lon*100)
  const scale=111320*Math.cos(lat*Math.PI/180),span=Math.ceil(30000/scale)
  if(span>4||span<1)return
  const nearby=[]
  for(let i=x-1;i<=x+1;i++)for(let j=y-span;j<=y+span;j++){
    const list=bins.get(key(i,j))
    if(!list)continue
    for(const r of list){
      const d=((r[1]-lat)*111320)**2+((r[2]-lon)*scale)**2
      if(d>90000)continue
      if(use===r[3]||(['home','apartments'].includes(use)&&['home','apartments'].includes(r[3])&&b.height<14))
        nearby.push({r,d})
    }
  }
  if(nearby.length<2)return
  // Retain some regional variation and use stable choices across camera moves.
  const seed=Math.imul(Math.round(lat*1e6),73856093)^Math.imul(Math.round(lon*1e6),19349663)
  if((seed&3)===0)return
  nearby.sort((a,b)=>a.d-b.d)
  const same=nearby.slice(0,12).filter(o=>o.r[3]===use)
  const pool=same.length>=2?same:nearby.slice(0,6)
  const [,,,source,wall,trim,style]=pool[(seed>>>3)%pool.length].r
  return {...base,wall,trim,frame:trim,facade:source===use&&style!=='plain'?style:base.facade}
}

// QFRONT faces the scramble, with a giant display above glazed shops.
// https://www.gotokyo.org/en/spot/366/  Artwork and adjacent panels are estimates.
// Mount on the existing street-facing wall only. Never add a second shell.
export function crossingDisplay(b,frame,box){
  if(!frame?.coords||!b.rim?.[0]||b.authored||b.protected||b.edited||b.profile||b.model||
    b.tiered||b.part||b.reviewedShell||b.detailTier<=1||b.coverageTier<=1||!(b.size>390))return
  const [lat,lon]=frame.coords(b.x,b.z)
  if(!(Math.abs(lat-35.65985)<.00027&&Math.abs(lon-139.70033)<.00088))return
  const [cx,cz]=frame.position(35.65951,139.7005)
  const roof=b.eave-b.base
  if(!(roof>11))return
  const ring=b.rim[0]
  let area=0,best,score=0
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    area+=x*v-z*u
  }
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z)
    if(l<7||b.shared?.has?.(i))continue
    const dx=(u-x)/l,dz=(v-z)/l,nx=dz*Math.sign(area),nz=-dx*Math.sign(area)
    const a=(x+u)/2,c=(z+v)/2,d=Math.hypot(cx-a,cz-c)
    const face=((cx-a)*nx+(cz-c)*nz)/d
    if(d>55||face<.62||face*l<=score)continue
    score=face*l
    best={a,c,dx,dz,nx,nz,l}
  }
  if(!best)return
  const {a,c,dx,dz,nx,nz,l}=best
  const w=Math.min(l-.9,23,(roof-6)*1.62),h=w*.58
  const top=Math.min(roof-1,23),yaw=Math.atan2(-dz,dx)
  function panel(x,y,width,height,depth,out,color){
    box(a+dx*x*w+nx*out,b.base+top-y*h,c+dz*x*w+nz*out,width*w,height*h,depth,yaw,color)
  }
  const main=Math.abs(lon-139.70036)<.00023
  const ink=main?'#17284d':'#702652',glow='#49c5dc'
  panel(0,.5,1,1,.29,.25,'#202737')
  panel(0,.5,.97,.95,.04,.41,ink)
  if(!main){
    // Record sleeve with offset grooves and a contrasting vertical title strip.
    const disc=(r,out,color)=>{
      for(let i=-10;i<=10;i++){
        const width=2*r*.58*Math.sqrt(1-(i/10.5)**2)
        panel(.12,.5+i*r/10.5,width,r/10,.018,out,color)
      }
    }
    disc(.42,.44,'#131d34')
    disc(.33,.47,'#473158')
    disc(.29,.50,'#18253a')
    disc(.15,.53,'#ffb544')
    disc(.045,.56,ink)
    panel(-.353,.5,.18,.94,.035,.46,'#ff634a')
    for(let j=0;j<5;j++){
      panel(-.36,.18+.155*j,.105,.085,.02,.51,'#fff2bb')
      panel(-.36,.18+.155*j,.055,.032,.02,.54,ink)
    }
    return
  }
  // Original skyline graphic with a stepped sun and a colored ticker.
  for(let i=-6;i<=6;i++){
    const width=.29*Math.sqrt(1-(i/6.6)**2)
    panel(-.19,.39+i*.038,width,.039,.025,.45,'#ff9258')
  }
  for(let i=0;i<19;i++){
    const height=.08+((i*13+5)%17)*.017
    panel((i-9)*.05,.81-height/2,.046,height,.03,.49,glow)
  }
  panel(0,.89,.97,.094,.03,.5,'#fff5d9')
  for(let i=0;i<7;i++)panel(-.405+i*.13,.89,.086,.037,.02,.53,ink)
}
