// OSM contributors via OpenFreeMap 20261220_080001_pt, 14/2620/6333.
// East edge of shared building, metres from 37.758,-122.421.
// Shop pins north to south: Shaped.AF, Ministry of Scent, Big Time Vintage.
// https://ministryofscent.com/ (962 Valencia Street)
// https://ministryofscent.com/cdn/shop/collections/Storefront_400x.png?v=1727199993
// Photo informs the slate surround, display, gold details and low inset.
// Tenant divisions, doors, upper windows and sidewalk rack are estimates.
const id='sf-valencia-962', slate='#52545b', black='#191e28', gold='#efcc82'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.758,-122.421)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-51.7,43.8))||!ring.some(p=>near(p,-50.3,66.9)))continue
    const north=p=>near(p,-28.6,42.4),south=p=>near(p,-27.2,65.5)
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    const reverse=south(ring[edge])
    const [a,c]=ring[reverse?(edge+1)%ring.length:edge]
    const [e,f]=ring[reverse?edge:(edge+1)%ring.length]
    const length=Math.hypot(e-a,f-c),dx=(e-a)/length,dz=(f-c)/length
    const at=(s,d=0)=>[a+s*dx+d*dz,c+s*dz-d*dx]
    const {left,right,depth,door}=shop
    b.campusArt={id,streetEdges:new Set([edge]),faces:new Map([[edge,{reverse}]]),
      wall:front,
      drawElevation(h,k){
        if(k.i!==edge)return false
        front(h,{...k,wall:k.top,replace:true})
        return true
      },
      splitContact(n,wall){
        if(n!==edge)return false
        for(const [lo,hi] of [[0,door[0]],[door[1],length]])wall(...at(lo),...at(hi))
        for(const s of [left,right])wall(...at(s),...at(s,-depth))
        wall(...at(left,-depth),...at(right,-depth))
        wall(...at(12.62,-.36),...at(16.52,-.36))
        return true
      },
      interior(h,{store,offset,solid}){
        if(!store)return
        const [px,pz]=at((left+right)/2,-depth/2),y=offset.y+h.base
        store.add(solid(offset.x+px,offset.z+pz,(right-left)/2,depth/2,
          -Math.atan2(dz,dx),y-.16,y,'floor'))
      }
    }
    return
  }
}

// https://ministryofscent.com/pages/contact-us — 962 Valencia, year unknown, 2 observed.
// https://ministryofscent.com/cdn/shop/collections/Storefront_400x.png?v=1727199993
// Undated front view, 2 observed: pale liner, slate reveals, four brass fittings
// over a dark inset, bottle row. Crop excludes the entrance. No measured plan.
// 1 estimated: retain prior bay and entry axis on the 2026 OSM edge. Limit the
// draft to the front sales area. Depth, floor finish and level sill are inferred.
export const shop={floorId:'sf-valencia-962-ground',left:10.5,right:17,
  depth:3.8,door:[10.78,12.2],head:2.84}

function front(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const panel=(s,y,d,w,h,t,color,role)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color,role)
  const glass='#25373d',stone='#c8b8a3'
  const {left,right,depth,door:[lo,hi],head}=shop
  const mid=(left+right)/2,width=right-left
  if(k.replace){
    // Replace district's continuous shell, including its below-grade skirt.
    panel(l/2,-4.58,-.08,l,8.84,.16,stone)
    if(wall>base+3.88)panel(l/2,(wall-base+3.88)/2,-.08,l,wall-base-3.88,.16,stone)
    for(const s of [left,right])panel(s,1.86,-depth/2,.13,3.72,depth,'#d2c4af')
    panel(mid,1.86,-depth,width,3.72,.14,'#b4a28b')
    panel(mid,3.78,-depth/2,width,.12,depth,'#e4dece')
    // Butt-jointed matte boards terminate at the same plane as the floor contact.
    for(let i=0;i<24;i++)panel(left+(i+.5)*width/24,-.08,-depth/2,
      width/24,.16,depth,['#977555','#a58262','#a17e5b','#967354','#ac8867'][i%5])
    panel((lo+hi)/2,-.08,.16,hi-lo,.16,.32,'#aaa79c')
    for(const s of [lo-.06,hi+.06]){
      panel(s,head/2,.13,.12,head,.26,slate)
      panel(s,.12,.16,.12,.24,.32,stone)
      panel(s,head/2,.274,.035,head,.025,'#a08a60')
    }
  }
  for(const [a,b] of [[0,left],[right,l]])panel((a+b)/2,1.94,.045,b-a,3.88,.09,stone)
  panel(l/2,3.83,.17,l,.18,.37,slate)
  for(const [start,end,trim] of [[0,5.6,black],[5.6,10.5,'#786054'],[17,l,'#663c39']]){
    const w=end-start,m=(start+end)/2
    panel(m,1.86,.11,w-.1,3.72,.12,trim)
    panel(start+.99,1.42,.18,1.42,2.84,.06,black)
    panel(start+.99,1.66,.22,1.18,2.13,.04,glass)
    panel(start+1.44,1.12,.28,.045,.55,.08,gold)
    panel(m+.82,1.89,.19,w-2.25,2.26,.06,glass)
    panel(m+.82,.72,.24,w-2.14,.09,.2,stone)
    panel(m+.82,1.89,.25,.07,2.26,.1,trim)
  }
  const center=14.57,liner='#c3cbc7'
  const span=(a,b,y,h,d,t,color)=>panel((a+b)/2,y,d,b-a,h,t,color)
  span(left,lo,head/2,head,.07,.2,slate)
  span(lo,hi,(head+3.74)/2,3.74-head,.07,.2,slate)
  panel(mid,3.81,-.055,width,.14,.11,stone)
  span(hi,12.5,1.87,3.74,.07,.2,slate)
  span(16.64,right,1.87,3.74,.07,.2,slate)
  span(12.5,16.64,3.41,.66,.07,.2,slate)
  // Recessed plinth with four brass bosses and flush infill.
  panel(center,.38,.04,4.14,.76,.16,slate)
  panel(center,.37,.127,3.52,.4,.025,black)
  for(const side of [-1,1]){
    panel(center+side*1.93,.37,.17,.34,.4,.1,slate)
    panel(center+side*2.01,1.92,.12,.12,2.32,.2,liner)
  }
  for(const y of [.085,.655])panel(center,y,.17,4.14,y<.1?.17:.21,.1,slate)
  for(let n=0;n<4;n++){
    const s=center+(n-1.5)*.68
    panel(s,.34,.144,.018,.33,.014,'#817858')
    panel(s,.49,.166,.14,.125,.056,gold)
  }
  panel(center,3.045,.14,3.9,.07,.16,liner)
  panel(center,.79,.09,4.14,.06,.34,liner)
  if(k.replace){
    const {T,parent}=k
    const pane=new T.Mesh(new T.BoxGeometry(3.9,2.19,.018),
      new T.MeshStandardMaterial({color:0x9ebbc0,roughness:.18,transparent:true,opacity:.22,depthWrite:false}))
    pane.name=id+'-display-glass'
    pane.position.set(x+center*dx+.09*dz,base+1.915,z+center*dz-.09*dx)
    pane.rotation.y=angle
    parent.add(pane)
    panel(center,.41,-.27,3.9,.82,.48,'#594b3a')
    for(let n=0;n<10;n++){
      const s=center+(n-4.5)*.37,h=.14+.045*(n*7%4)
      panel(s,.82+h/2,-.14,.15,h,.09,['#b67435','#a6c9c5','#f0ddac'][n%3])
      panel(s,.85+h,-.14,.085,.06,.08,gold)
    }
  }else panel(center,1.915,.09,3.9,2.19,.018,glass,'pane')
  k.signs.push({name:'Ministry of Scent',engraved:true,theme:{tint:gold},
    plaque:base+3.33,letterHeight:.24,projection:.25,
    front:{a:x+center*dx,c:z+center*dz,nx:dz,nz:-dx,l:4.1}})
  const h=wall-base
  for(const y of [5.76,9.28])if(y+1.25<h){
    for(let n=0;n<8;n++){
      const s=l*(n+.5)/8
      panel(s,y,.07,1.68,2.24,.15,stone)
      panel(s,y,.16,1.42,2,.06,glass)
      panel(s,y,.22,.08,2,.07,stone)
      panel(s,y+.32,.22,1.42,.07,.07,stone)
      panel(s,y-1.1,.2,1.84,.13,.35,slate)
    }
  }
  // Low inverted U rack parallel to the curb, clear of the doorway.
  for(const s of [14.1,15])panel(s,.41,2.65,.065,.82,.065,black)
  panel(14.55,.82,2.65,.96,.065,.065,black)
}
