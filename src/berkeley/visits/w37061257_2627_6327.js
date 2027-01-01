// EFTO-4231 · Telegraph public ground-floor fragments, not navigation data.
// OSM contributors (ODbL), durantBuildings, 2026-12-25. Opposing edges are
// oriented with the interior at negative local z. No surveyed upper floors,
// WCs, staff rooms, vertical links or current tenant boundaries available.
import {preserved} from '../handmade.js'

const sites=[
  [37061256,13460,-2158,16180,-2739,.125,'Historic Walgreens aisle',5.6,10],
  [37061257,12367,-1925,13460,-2158,.5,'2312 Telegraph · reception and showroom',9,14],
  [37061251,9053,-1218,12367,-1925,.24,'Blondie’s · public queue',7.6,9],
  [38896119,16408,-713,12065,182,.61,'2311 Telegraph · dining area',8.6,10],
  [29123466,12065,182,9355,735,0,'Durant corner · outline only',0,0]
]
const photos={
  37061256:'Walgreens 2490 Bancroft Berkeley Telegraph entrance interior',
  37061251:'Blondies Pizza 2340 Telegraph Berkeley interior counter',
  38896119:'Chipotle 2311 Telegraph Berkeley interior seating line'
}
const article='https://mgmagazine.com/retail-brands/retailing-merchandising/apothecarium-berkeley-is-a-study-in-elegant-simplicity/'
const free=h=>!preserved(h)&&!h.authored&&!h.model&&!h.campusArt&&!h.draw&&!h.claimed&&
  !h.owner&&!h.reserved&&!h.hidden&&!h.part&&!h.plan&&!h.edited&&!h.mountedFloor&&!h.lift

function fragment(way,name,width,depth,outline,L){
  const building='southside/telegraph/'+way
  const source='https://www.openstreetmap.org/way/'+way
  if(!width)return {building,source,outline,plans:[],inaccessible:'No verified interior reference'}
  const rooms=[],footprints=[],glazingLines=[]
  function zone(id,label,x,z,w,d){
    rooms.push({id,name:label,kind:'hall',x,z,w,d})
  }
  function item(label,x,z,w,d){
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])
    footprints.push({kind:'furniture',name:label,points})
  }
  const half=width/2
  if(way===37061256){
    // Parent arch is at 12.5% of the Telegraph edge.
    zone('threshold','Recessed threshold',-.815,0,1.63,1.02)
    zone('aisle','Historic entrance aisle',-half,-10,width,10)
    for(const side of [-1,1])item('Shelving',side*1.66,-5.8,.84,7.4)
  }else if(way===37061257){
    zone('foyer','Reception',-half,-5.3,width,5.3)
    zone('sales','Showroom',-half,-14,width,8.7)
    item('Reception desk',1.1,-3.25,3.9,1.05)
    item('Open lattice screen',1.1,-5.18,4.2,.16)
    item('Lounge seating',-2.75,-8.3,2,1.65)
    item('Service counter',3.54,-9.9,1.12,6.4)
    for(const z of [-8,-11.5])item('Display table',.7,z,1.25,1.85)
  }else if(way===37061251){
    zone('queue','Ordering area',-half,-9,width,9)
    item('Service counter',.35,-8.25,6.3,1.1)
    for(const x of [-.65,.9,2.45])item('Ordering kiosk',x,-6.97,.48,.4)
  }else{
    zone('entry','Railed approach',-half,-3,width,3)
    zone('dining','Dining and service',-half,-10,width,7)
    item('Rail',1.3,-1.54,.09,2.72)
    item('Service line',3.35,-6.65,1.25,5.85)
    for(const z of [-4.4,-6.55,-8.7])item('Dining table',-2.51,z,1.66,.82)
  }
  // Indicative storefront spans, never used to cut the facade.
  if(way===37061256){
    // Parent elevation: jambs +/-0.87 with 55 mm half-posts; glass at +1.11.
    glazingLines.push([.5-L/8,1.11,-1.34,1.11],[1.34,1.11,4.38,1.11])
  }else if(way!==37061257)glazingLines.push([-half+.25,0,-1.3,0],[1.3,0,half-.25,0])
  const plan={building,id:'1',floorLabel:'Ground · estimated fragment',revision:4,
    planOnly:true,partial:true,estimated:true,trainingEligible:false,source,
    photo:way===37061257?article:'https://www.google.com/search?udm=2&q='+encodeURIComponent(photos[way]),
    y:0,rooms,footprints,glazingLines,doors:[way===37061256?[0,1.02,1.63,0]:[0,0,1.9,0]],windows:[],features:[],furniture:[]}
  return {building,source,outline,plans:[plan],name:name+' (estimated)'}
}

const owned=new WeakMap()
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const hosts=new Set(),seen=new Set()
  for(const cell of data.cells.values()){
    for(const h of cell.houses)hosts.add(h)
    for(const s of cell.sites)seen.add(s.id)
  }
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  const near=([p,q],X,Z)=>Math.hypot(p-X,q-Z)<1.3
  for(const [way,a,b,c,d,f,name,width,depth] of sites){
    const id='southside/telegraph/'+way+'/floor-study'
    if(seen.has(id))continue
    const [x,z]=point(a,b),[u,v]=point(c,d),L=Math.hypot(u-x,v-z)
    const matches=[...hosts].filter(h=>h.rim?.[0]?.some((p,k,r)=>{
      const q=r[(k+1)%r.length]
      return near(p,x,z)&&near(q,u,v)||near(p,u,v)&&near(q,x,z)
    }))
    if(matches.length!==1||L<10)continue
    const h=matches[0]
    if(!free(h)||h.telegraphStudy||!(h.height>3.8))continue
    const X=x+(u-x)*f,Z=z+(v-z)*f,C=(u-x)/L,S=(v-z)/L
    const local=(p,q)=>[(p-X)*C+(q-Z)*S,(q-Z)*C-(p-X)*S]
    const outline=h.rim.map(r=>r.map(p=>local(...p)))
    const study=fragment(way,name,width,depth,outline,L)
    h.telegraphStudy={...study,origin:[X,Z],angle:Math.atan2(S,C)}
    const cell=data.cells.get(Math.floor(X/128)+','+Math.floor(Z/128))
    if(!cell||!study.plans.length)continue
    // The street block owns this map for its mount lifetime. A plain anchor
    // without artwork metadata is ignored by the public art journal.
    cell.sites.push({kind:'monument',id,x:X,z:Z,art:{id,x:X,z:Z},
      draw(_,ground,{parent},store,offset){
        if(!offset||!parent||!free(h))return
        const state=parent.userData
        let readers=owned.get(parent)
        if(!readers){
          if(state.monumentVisit)return
          readers=new Map()
          owned.set(parent,readers)
          state.monumentVisit={surface(){},mapAt(px,pz,py){
            for(const read of readers.values()){
              const result=read(px,pz,py)
              if(result)return result
            }
          }}
        }
        const floor=offset.y+ground(X,Z)
        readers.set(id,(px,pz,py)=>{
          if(!free(h)||!Number.isFinite(py)||Math.abs(py-floor)>1.45)return
          const [a,rawZ]=local(px-offset.x,pz-offset.z)
          // Snap roundoff on the facade plane after the world-to-local rotation.
          const b=Math.abs(rawZ)<1e-8?0:rawZ
          if(b< -depth||Math.abs(a)>width/2)return
          const [,doorZ,clearWidth]=study.plans[0].doors[0]
          if(b>=-.15&&(b>doorZ||Math.abs(a)>clearWidth/2))return
          const room=study.plans[0].rooms.find(r=>b>=r.z&&b<=r.z+r.d)
          if(room)return {name:study.name,building:study.building,id:'1',plans:study.plans,
            x:a,z:b,room:room.name,partial:true,trainingEligible:false,planAngle:Math.atan2(S,C),outline:true}
        })
      }})
  }
}
