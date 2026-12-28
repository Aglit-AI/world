// Mission between 17th and 18th. OSM contributors, OpenFreeMap
// 20261220_080001_pt/14/2620/6333.pbf, metres east/south of 37.765,-122.4196.
// https://www.openstreetmap.org/way/407836281 (2152–2154)
// https://www.openstreetmap.org/node/12794766076 (District Tea)
// https://www.openstreetmap.org/node/14430971524 (bicycle parking)
// https://www.restaurantji.com/ca/san-francisco/district-tea-/gallery/#id=dtXB9AKONJ.jpg
// Slatted fascia, projecting panel, bulbs and dark frames from the street photo.
// Shop division, entry dimensions, upper sash pattern and rack shape estimated.
const id='sf26-02-mission-2154'

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.75
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    if(Math.hypot(b.x-x+11.1,b.z-z-275.4)>9)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-22.9,280.1)))continue
    const north=p=>near(p,.7,270.2), south=p=>near(p,1.2,278.7)
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    // OSM way 407836281 (2020), node 12794766076 (2026): high
    // confidence address, medium footprint. No entrance node on the ring.
    // Undated shop views inspected 2026, looking in and along Mission:
    // https://s3.localdatacdn.com/ca/san-francisco/5262446/original/a1Z8qZP2Br.jpg
    // https://s9.localdatacdn.com/ca/san-francisco/5262446/original/ilkQjNiIM6.jpg
    // Dark frames and pale plinth visible. Low confidence bay spacing,
    // flat landing and room layout. 2.4 x 2.76 is World's moving door
    // clearance, not a measured dimension. No private north access.
    const reverse=south(ring[edge])
    const a=ring[edge],c=ring[(edge+1)%ring.length]
    const [[ax,az],[cx,cz]]=reverse?[c,a]:[a,c]
    const length=Math.hypot(cx-ax,cz-az)
    const dx=(cx-ax)/length,dz=(cz-az)/length
    const start=1.75,sill=start+(length-start)*.54
    const lo=sill-1.2,hi=sill+1.2
    const point=s=>[ax+dx*s,az+dz*s]
    const [sx,sz]=point(sill)
    // footprint() samples ground at the anchor. The streamed room owns
    // the floor behind this line, moving leaves and the map's sill.
    b.anchor={...b.anchor,x:sx,z:sz}
    b.name='District Tea'
    b.kind='cafe'
    const faces=new Map([[edge,{reverse,lo,hi,start,sill}]])
    b.campusArt={id,entryId:id,faces,streetEdges:new Set([edge]),
      // Keep the footprint closed to outdoor spawns except for the
      // entry throat. The active room supplies its own interior solids.
      blockedAt(px,pz){
        const d=(px-sx)*dz-(pz-sz)*dx
        if(d>=-.24&&Math.abs((px-sx)*dx+(pz-sz)*dz)<1.2)return false
        let inside=false
        for(const r of b.rim)for(let n=0,p=r.length-1;n<r.length;p=n++){
          const [x1,z1]=r[p],[x2,z2]=r[n]
          if((z1>pz)!==(z2>pz)&&px<x1+(pz-z1)*(x2-x1)/(z2-z1))inside=!inside
        }
        return inside
      },
      splitContact(i,wall){
        if(i!==edge)return false
        wall(ax,az,...point(lo))
        wall(...point(hi),cx,cz)
        return true
      },
      interior(host,{store,solid,offset}){
        if(!store)return
        const y=offset.y+host.base+sillRise
        store.add(solid(offset.x+sx,offset.z+sz,1.2,.18,
          -Math.atan2(dz,dx),y+2.76,offset.y+host.eave,'wall'))
      },
      drawElevation(host,k){
        if(k.i!==edge)return false
        storefront(host,k,k.top)
        return true
      },
      wall(host,k){if(!k.courtyard&&k.i===edge)storefront(host,k,k.wall)}
    }
    return
  }
}

// Estimated 14 mm stone lip above the sampled sidewalk. Share the
// walking level with the room and avoid a coplanar slab over the street.
const sillRise=.014
function storefront(b,k,wall){
  const face=b.campusArt.faces.get(k.i)
  const {lo,hi,start,sill}=face
  const {box,l}=k,base=k.base+sillRise
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const band=(s,y,d,w,h,t,color,role)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color,role)
  const ink='#242329', plaster='#e7dfcf', trim='#faf0da', glass='#456073'
  const h=wall-base,m=l/2
  // Replace the shell before its default wall is emitted. Extend the
  // foundation below grade, ending exactly at the level of the sill.
  // Keep structural panels out of the distance-culled fine trim batch.
  band(m,-4.5,-.13,l,9,.24,'#938f87')
  band(m,(h+2.76)/2,-.06,l,h-2.76,.23,plaster)
  band(m,h-.23,.16,l,.28,.34,trim)
  band(m,h-.51,.105,l,.09,.23,'#a29587')
  // Keep the estimated upper sashes inside the streamed wall. The map
  // currently supplies 6 m here, leaving space for one row over the fascia.
  const bottom=4.18,clear=h-.68-bottom
  const rows=clear>=4.95?2:clear>=.9?1:0
  for(let row=0;row<rows;row++){
    const pitch=clear/rows,y=bottom+pitch*(row+.5)
    const half=Math.min(1.095,pitch*.44)
    for(const s of [l*.19,m,l*.81]){
      band(s,y,.09,1.69,2*half,.12,trim)
      band(s,y,.16,1.44,2*half-.20,.06,glass,'pane')
      band(s,y+.12*half,.21,1.45,.075,.07,plaster)
      band(s,y-half+.025,.22,1.82,.13,.39,trim)
    }
  }

  const width=l-start,center=start+width/2
  // Private north bay retained separately from the public door.
  band(start/2,1.48,.04,start,2.96,.24,plaster)
  band(.89,1.27,.18,1.25,2.25,.065,glass,'pane')
  band(.89,2.68,.18,1.25,.39,.065,'#769099','pane')
  band(1.32,1.17,.265,.05,.56,.11,'#dcad72')
  const panes=[]
  const frame='#20262c'
  function shopWindow(left,right){
    const s=(left+right)/2,w=right-left
    band(s,.19,.11,w,.38,.26,'#d9d6cf')
    band(s,.415,.17,w,.07,.34,'#eeeae2')
    band(s,.495,.14,w,.09,.22,frame)
    for(const side of [-1,1])
      band(s+side*(w-.08)/2,1.65,.12,.08,2.22,.26,frame)
    band(s,2.435,.13,w-.16,.09,.24,frame)
    band(s,2.62,.09,w-.16,.28,.055,'#769099','pane')
    band(s,1.465,.09,w-.16,1.85,.045,glass,'pane')
    panes.push({id:'mission-'+panes.length,v:s-sill,width:w-.16,
      lo:base+.54,hi:base+2.39,display:true,framed:true})
  }
  const mid=(start+lo-.30)/2
  shopWindow(start,mid)
  shopWindow(mid,lo-.30)
  shopWindow(hi+.30,l)
  for(const side of [-1,1]){
    band(sill+side*1.35,1.38,.045,.30,2.76,.38,'#e6e3da')
    band(sill+side*1.43,.115,.26,.14,.23,.12,'#aaa69e')
  }
  band(center,2.85,.115,width,.18,.26,ink)
  // Flush stone apron. Leave the inward half to the room floor.
  band(sill,-.11,.125,2.4,.22,.25,'#bbb8af')
  b.doors.push({x:x+sill*dx,z:z+sill*dz,y:base,normal:Math.atan2(dz,-dx),
    length:2.4,primary:true,glazedEntry:true,streetPanes:panes})
  band(center,3.49,.19,width,1.1,.36,ink)
  for(let n=0;n<32;n++)band(start+(n+.5)*width/32,3.49,.396,.083,1.08,.076,'#463c39')
  // Restaurantji dtXB9AKONJ above: suspended bulbs below the slats.
  // Count and scale estimated. District's LANTERN paint selects lights.
  for(let n=0;n<11;n++){
    const lamp=start+(n+.5)*width/11
    band(lamp,2.906,.345,.041,.078,.041,ink)
    band(lamp,2.824,.345,.077,.092,.077,'#ffc85a')
  }
  const rose='#b45e4f',cream='#f6d2b1'
  band(center,3.49,.46,3.46,.62,.095,rose)
  k.signs.push({name:'DISTRICT TEA',engraved:true,theme:{tint:rose},
    plaque:base+3.49,letterHeight:.31,projection:.52,
    front:{a:x+center*dx,c:z+center*dz,nx:dz,nz:-dx,l:3.34}})
  // Two-sided hanging blade with a simple cup and straw.
  const s=l-.47
  band(s,4.08,.86,.077,.077,1.72,ink)
  band(s,3.6,1.15,.093,.84,1.02,rose)
  for(const side of [-1,1]){
    const a=s+side*.055
    band(a,3.55,1.15,.023,.33,.28,cream)
    band(a,3.75,1.15,.023,.053,.37,cream)
    band(a,3.84,1.08,.023,.14,.042,cream)
  }
  // OSM rack centre (6.8,271.1), resolved into along-wall and outward offsets.
  for(const post of [.81,1.71])band(post,.42,6.04,.064,.84,.064,'#636d71')
  band(1.26,.84,6.04,.96,.064,.064,'#919b9e')
}
