// 1026 Valencia, west side. OpenStreetMap contributors:
// https://www.openstreetmap.org/way/258956377 (retail, 6 m)
// https://www.openstreetmap.org/node/443372068 (Ritual Coffee Roasters)
// https://www.openstreetmap.org/node/14428222601 (bike parking)
// Street photo, white metal surrounds, broad lettered pane and red wire seats:
// https://s7.localdatacdn.com/ca/san-francisco/4912961/original/cAHPeuCWwk.jpg
// https://www.restaurantji.com/ca/san-francisco/ritual-coffee-roasters-/gallery/
// Door split, upper finish, furniture dimensions and colours estimated.

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.7564652,-122.4212415)
  const south=frame.position(37.7563988,-122.4212348)
  const rear=frame.position(37.7564478,-122.4215157)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    const ring=b.rim?.[0]
    if(!ring||Math.hypot(b.x-north[0],b.z-north[1])>24)continue
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    const faces=new Map([[edge,{reverse:near(ring[edge],south)}]])
    b.campusArt={id:'sf26-14-valencia-1026',faces,streetEdges:new Set([edge]),wall:cafe}
    return
  }
}

function cafe(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(k.courtyard||!face)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  // Along the shop from north to south, positive depth toward Valencia.
  const part=(s,y,d,w,h,t,color)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color)
  const white='#eeeae2',silver='#abb6bb',red='#bf3035',ink='#263944'
  const h=wall-base,m=l/2,head=Math.min(3.42,h-.42)
  part(m,h/2,.026,l,h,.06,'#d7dbdc')
  part(m,h-.14,.13,l,.17,.28,white)
  part(m,head+.11,.15,l,.18,.31,silver)
  part(m,head+.18,.18,l,.06,.36,white)
  const a=m-.72,c=m+.72
  for(const [left,right,door] of [[.16,a,false],[a,c,true],[c,l-.16,false]]){
    const s=(left+right)/2,w=right-left,bottom=door?.06:.34
    part(s,(bottom+head)/2,.08,w,head-bottom,.065,ink)
    part(s,(bottom+head)/2,.123,w-.12,head-bottom-.13,.025,door?'#374f5a':'#536878')
    part(s,head-.36,.14,w-.12,.55,.027,'#864752')
    part(s,head-.69,.171,w,.07,.082,white)
    part(s,bottom,.16,w,.095,.13,silver)
    if(door){
      part(s+.5,1.06,.237,.042,.56,.065,'#e2ba79')
      for(const y of [.8,1.32])part(s+.5,y,.19,.043,.05,.11,silver)
    }else{
      part(s,.17,.122,w,.29,.14,'#a5adb4')
      part(s,.35,.22,w,.08,.24,white)
      part(s,.66,.148,w-.15,.11,.022,'#74848b')
    }
  }
  for(const s of [.13,a,c,l-.13]){
    part(s,head/2,.14,.14,head,.18,silver)
    part(s,head/2,.242,.092,head,.035,white)
  }
  const mid=(a+.16)/2
  k.signs.push({name:'RITUAL',engraved:true,theme:{tint:ink},plaque:base+1.69,
    projection:.19,letterHeight:.25,
    front:{a:x+mid*dx,c:z+mid*dz,nx:dz,nz:-dx,l:1.72}})
  // Pair of open wire chairs and a low slatted table under the north pane.
  for(const s of [mid-.85,mid+.85]){
    for(const side of [-.27,.27]){
      for(const d of [.5,1.02])part(s+side,.22,d,.032,.44,.032,red)
      part(s+side,.63,.5,.032,.42,.032,red)
      part(s+side,.63,.76,.034,.034,.55,red)
    }
    for(let n=0;n<8;n++){
      part(s,.44,.5+n*.074,.57,.028,.04,red)
      part(s,.49+n*.05,.5,.57,.024,.032,red)
    }
  }
  for(const side of [-.3,.3])for(const d of [.56,1])
    part(mid+side,.2,d,.034,.4,.034,red)
  for(let n=0;n<7;n++)part(mid,.41,.54+.08*n,.68,.036,.066,red)
  // Rack centre about 1.45 m south and 5.18 m out from the north jamb.
  for(const s of [1,1.9])part(s,.42,5.18,.065,.84,.065,ink)
  part(1.45,.84,5.18,.96,.065,.065,silver)
}
