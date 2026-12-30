// 755 Tennessee, east sidewalk between 18th and 19th. OSM contributors
// via https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2621/6333.pbf
// DataSF registered businesses (g8m3-pdis), 755 Tennessee, 37.762344 -122.3893665.
// SocketSite identifies Sternberg Benjamin's lofts immediately north of 777:
// https://socketsite.com/archives/2015/04/revised-designs-for-777-tennessee-and-a-dogpatch-dogfight.html
// https://socketsite.com/wp-content/uploads/2014/11/777-Tennessee-Site.jpg
// Left of the warehouse: sage end walls, rounded crown, inset glazing.
// Sash divisions, entry, canopy, roof rise and sidewalk fittings are estimates.
const id='sf26-29-755-tennessee'
const frontage=[[3753,1962],[3755,1987],[3756,1994],[3757,1994],[3757,2004]]
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const {ox,oz,span}=frame
  const unit=span/4096
  const near=([x,z],[u,v])=>Math.hypot((x-(i-ox)*span)/unit-u,(z-(j-oz)*span)/unit-v)<.45
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||!b.rim?.[0])continue
    const ring=b.rim[0]
    if(!ring.some(p=>near(p,frontage[0]))||!ring.some(p=>near(p,[3811,1957])))continue
    const faces=new Map()
    for(const n of [0,1,3]){
      const north=frontage[n],south=frontage[n+1]
      const edge=ring.findIndex((p,a)=>{
        const q=ring[(a+1)%ring.length]
        return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
      })
      if(edge>=0)faces.set(edge,{n,reverse:near(ring[edge],north)})
    }
    if(faces.size!==3)continue
    b.campusArt={id,faces,streetEdges:new Set(faces.keys()),wall:lofts}
    return
  }
}

const sage='#92a894',trim='#c3cdb3',steel='#394e51',glass='#456774',dark='#243941'
function lofts(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(k.courtyard||!face)return
  const {box,base,wall,l,quad}=k
  // Run south to north so positive depth always points west.
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,h=wall-base,m=l/2
  const at=(s,y,d)=>[x+dx*s+dz*d,base+y,z+dz*s-dx*d]
  const slab=(s,y,d,w,a,t,c)=>box(...at(s,y,d),w,a,t,-Math.atan2(dz,dx),c)
  slab(m,h/2,.035,l,h,.09,sage)
  slab(m,.22,.11,l,.44,.14,'#727d75')
  slab(m,h-.1,.14,l,.2,.29,steel)
  const lobby=face.n===1
  const bays=face.n===0?3:1
  const pitch=l/bays
  const step=(h-3.8)/3
  for(let a=0;a<bays;a++){
    const s=pitch*(a+.5),w=pitch-(lobby ? .48 : .76)
    slab(s,1.69,.12,w,3.24,.1,dark)
    // SocketSite 2014 photo above, left edge (medium confidence): pale
    // projecting piers framing dark inset bays. Cars mask the door.
    // 2026 OSM anchors fix bay span only. Returns, sash, door hardware
    // and flush apron below are low-confidence estimates in metres.
    if(face.n!==3){
      for(const e of [-1,1]){
        slab(s+e*(w/2+.065),1.72,.25,.13,3.44,.36,sage)
        slab(s+e*(w/2-.035),1.71,.28,.07,3.28,.14,steel)
      }
      slab(s,3.34,.26,w,.1,.32,trim)
    }
    if(lobby){
      for(const e of [-1,1]){
        slab(s+e*.445,1.39,.195,.82,2.37,.07,glass)
        slab(s+e*.445,.12,.25,.82,.16,.08,steel)
        for(const y of [.94,1.44])slab(s+e*.11,y,.28,.036,.035,.1,trim)
      }
      slab(s,2.64,.25,1.86,.13,.09,steel)
      for(const e of [-.89,0,.89])slab(s+e,1.34,.25,.07,2.64,.09,steel)
      for(const e of [-.11,.11])slab(s+e,1.19,.33,.035,.55,.06,trim)
      slab(s,2.99,.2,1.78,.46,.07,glass)
      slab(s,3.39,.77,l-.12,.12,1.54,steel)
      slab(s,3.31,1.5,l-.15,.08,.08,trim)
      slab(s,.024,.33,1.86,.048,.21,steel)
      for(const e of [-1,0,1])
        slab(s+e*.72,.012,.98,.712,.024,1.09,e?'#aaa99e':'#b6b4a9')
    }else if(face.n===3){
      for(let r=0;r<10;r++)slab(s,.21+r*.31,.2,w-.16,.285,.08,r===7?glass:'#687b76')
    }else{
      for(const e of [-1,0,1])slab(s+e*(w-.16)/3,1.84,.19,(w-.16)/3-.08,2.61,.08,glass)
      for(const e of [-1,1])slab(s+e*(w-.16)/6,1.84,.25,.065,2.61,.075,steel)
      slab(s,2.55,.27,w,.08,.08,steel)
      slab(s,.49,.29,w,.1,.38,trim)
    }
    for(let r=0;r<3;r++){
      const y=3.58+(r+.5)*step
      slab(s,y,.11,w,step-.42,.12,dark)
      for(const e of [-1,1])slab(s+e*w*.235,y,.19,w*.44,step-.7,.07,(r+a)%2?glass:'#587981')
      slab(s,y+step*.19,.25,w,.075,.09,steel)
      slab(s,y-step*.5+.2,.24,w+.19,.15,.46,trim)
      if(face.n===3||lobby){
        slab(s,y-step*.5+.74,.59,w,.065,.07,steel)
        for(let f=-4;f<=4;f++)slab(s+f*w/9,y-step*.5+.47,.59,.034,.54,.04,steel)
      }
    }
  }
  if(face.n!==0)return
  // Shallow barrel cap with a projecting rolled metal edge.
  const rise=t=>h+1.55*Math.sin(Math.PI*t)
  for(let a=0;a<16;a++){
    const t=a/16,f=(a+1)/16
    const p=(q,d)=>at(l*q,rise(q),d)
    quad(at(l*t,h-.12,.1),at(l*f,h-.12,.1),p(f,.1),p(t,.1),sage)
    quad(p(t,.29),p(f,.29),p(f,-2.6),p(t,-2.6),steel)
    quad(at(l*t,rise(t)-.14,.29),at(l*f,rise(f)-.14,.29),p(f,.29),p(t,.29),trim)
  }
  // Two inverted U racks parallel to the curb, clear of the lobby and garage.
  for(const s of [m-1.14,m+1.14]){
    for(const e of [-.39,.39]){
      slab(s+e,.43,2.31,.06,.86,.06,steel)
      slab(s+e,.033,2.31,.16,.066,.16,dark)
    }
    slab(s,.87,2.31,.84,.06,.06,steel)
  }
}
