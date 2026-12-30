// Mission Plaza, east side of Mission between 16th and 17th.
// OSM contributors, OpenFreeMap 20261220_080001_pt/14/2620/6333.pbf
// https://www.openstreetmap.org/way/260351412 (14 m, west edge and rear return)
// https://www.openstreetmap.org/node/2248278382 (The Sandwich Place)
// https://www.restaurantji.com/ca/san-francisco/the-sandwich-place-/gallery/#id=JHNzXziLbT.jpg
// https://cdn7.localdatacdn.com/ca/san-francisco/3473423/original/JHNzXziLbT.jpg
// Street photo: offset door, silver fascia, ochre pier, paired red bells,
// pavement table and chairs. Bay divisions, setbacks and upper floor pattern
// are estimates. Keep the rest of the retail strip free of guessed names.
import {addBench} from '../worlds/earth/benches.js'

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.8
  const south=p=>near(p,12.5,94.6),north=p=>near(p,8.2,36)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    if(Math.hypot(b.x-x-24,b.z-z-63)>18)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,37,92.7)))continue
    const edge=ring.findIndex((p,index)=>{
      const q=ring[(index+1)%ring.length]
      return south(p)&&north(q)||north(p)&&south(q)
    })
    if(edge<0)continue
    const faces=new Map([[edge,{reverse:north(ring[edge])}]])
    // OSM way 260351412 and node 2248278382, both 2017, high confidence
    // for identity and footprint. Register grade at the street sill, not the roof centre.
    const [a,c]=ring[edge], [e,f]=ring[(edge+1)%ring.length]
    const length=Math.hypot(e-a,f-c),reverse=north(ring[edge])
    const at=s=>{
      const t=reverse?s/length:1-s/length
      return [a+(e-a)*t,c+(f-c)*t]
    }
    const [sx,sz]=at(entry)
    b.anchor={x:sx,z:sz}
    b.campusArt={id:'sf26-01-mission-plaza-2029',faces,streetEdges:new Set([edge]),wall:plaza,
      drawElevation(host,k){
        if(k.i!==edge)return false
        plaza(host,{...k,wall:k.top})
        return true
      },
      splitContact(i,wall){
        if(i!==edge)return false
        wall(...at(0),...at(left))
        wall(...at(right),...at(length))
        return true
      },
      // Use perimeter contacts instead of a solid volume under the roof.
      // The streamed room owns the walking floor. Cap only the lintel here.
      interior(host,{store,offset,solid}){
        if(!store)return
        host.cafeOrigin=offset
        const [tx,tz]=at(16.73),out=(reverse?-1:1)*.82/length
        store.add(solid(offset.x+tx+(f-c)*out,offset.z+tz-(e-a)*out,.36,.305,
          -Math.atan2(f-c,e-a),offset.y+host.base,offset.y+host.base+.78,'wall'))
        store.add(solid(offset.x+sx,offset.z+sz,clear/2,.18,-Math.atan2(f-c,e-a),
          offset.y+host.base+head,offset.y+host.base+3.08,'wall'))
      }
    }
    return
  }
}

// Restaurantji street photograph JHNzXziLbT above, reviewed 2026, capture
// year unknown. High confidence in the right-hand entry, divided transoms,
// flush approach and lamp. Metres from north jamb datum are photo estimates,
// low confidence in widths and room depth. No surveyed interior plan.
const entry=18.94,clear=1.34,left=entry-clear/2,right=entry+clear/2,head=2.38

function plaza(b,k){
  if(k.courtyard)return
  const face=b.campusArt.faces.get(k.i)
  if(!face)return
  const {box,l,base,wall,signs}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  // Work left to right as seen from the sidewalk, north to south.
  const band=(s,y,d,w,h,t,color)=>
    box(u-s*dx+d*dz,base+y,v-s*dz-d*dx,w,h,t,angle,color)
  const label=(name,s,y,width,height,projection,tint)=>signs.push({
    name,engraved:true,theme:{tint},plaque:base+y,letterHeight:height,projection,
    front:{a:u-s*dx,c:v-s*dz,nx:dz,nz:-dx,l:width}
  })
  const clay='#c57349',sun='#e39a68',iron='#302f32',blue='#255779'
  const pane='#364852',alloy='#bcbfbb',milk='#f2e9cf',h=wall-base
  // No fixed backing behind the display or the public opening.
  band(l/2,(h+3.08)/2,-.055,l,h-3.08,.21,clay)
  for(const [start,end] of [[0,15.34],[20.1,l]])
    band((start+end)/2,1.54,-.055,end-start,3.08,.21,clay)
  band(l/2,h-.2,.16,l,.32,.4,sun)
  band(l/2,3.88,.14,l,.16,.32,'#894b39')
  // Paired glazing above the shop line, grouped by structural pier.
  for(let bay=0;bay<10;bay++){
    const center=(bay+.5)*l/10
    for(const s of [center-1.05,center+1.05]){
      for(let y=5.65;y+1.05<h-.36;y+=3.1){
        band(s,y,.07,1.65,1.96,.09,iron)
        band(s,y,.13,1.48,1.78,.05,pane)
        band(s,y+.32,.17,1.54,.065,.07,alloy)
        band(s,y-1,.16,1.87,.12,.35,sun)
      }
    }
  }
  for(const [start,end] of [[.4,5],[5.35,12.4],[20.4,27],[27.4,34],[34.35,41],[41.4,50],[50.4,l-.4]]){
    const w=end-start,m=(start+end)/2
    band(m,1.59,.09,w,3.18,.12,iron)
    const count=Math.round(w/1.35),step=w/count
    for(let a=0;a<count;a++){
      const s=start+(a+.5)*step,door=a===1
      band(s,door?1.28:1.52,.17,step-.095,door?2.36:1.88,.06,pane)
      band(s,2.82,.17,step-.095,.51,.06,'#63747a')
      if(door)band(s+.35,1.1,.23,.05,.49,.09,alloy)
    }
    band(m,3.22,.21,w,.11,.46,sun)
  }
  // 2029. A thick stucco reveal frames a deep, dark shop window.
  band(13.87,1.87,.22,2.94,3.74,.38,clay)
  label('MISSION',13.86,2.94,2.25,.34,.45,iron)
  label('PLAZA',13.86,2.5,1.72,.34,.45,iron)
  for(const [s,y] of [[13.57,.92],[14.58,1.31]]){
    band(s,y,.47,.27,.25,.15,'#aa3025')
    band(s,y+.05,.56,.16,.06,.04,'#f58b60')
  }
  const frame='#242325',bronze='#514339'
  const fill=(a,b,lo,hi,d,t,color)=>band((a+b)/2,(lo+hi)/2,d,b-a,hi-lo,t,color)
  // The room's lateral axis points north. Its window cut excludes the
  // jamb clearance required by the room fitter.
  const display={id:'2029-display',v:entry-16.44,width:1.84,lo:base+.37,
    hi:base+2.36,display:true,framed:true,lit:true}
  b.doors.push({id:'sf26-01-mission-plaza-2029-entry',name:'The Sandwich Place',
    x:u-entry*dx,z:v-entry*dz,y:base,normal:Math.atan2(dz,-dx),
    length:clear,primary:true,streetPanes:[display]})
  // Recessed metal jambs, display base and divided clerestory.
  for(const [a,b] of [[15.34,15.52],[17.36,17.43],[left-.11,left],[right,20.1]])
    fill(a,b,0,3.08,.065,.32,frame)
  fill(15.52,left-.11,0,.37,.05,.24,bronze)
  fill(15.48,left-.09,.32,.37,.14,.16,alloy)
  fill(15.52,left-.11,2.36,2.49,.07,.24,frame)
  fill(left,right,head,2.49,.07,.24,frame)
  fill(15.52,19.61,3,3.08,.07,.24,frame)
  for(const s of [16.12,16.75,17.98])band(s,2.745,.11,.047,.51,.13,frame)
  // Single thin transparent surface per light, including the number fanlight.
  if(k.T&&k.parent){
    const {T,parent}=k
    const glass=new T.MeshStandardMaterial({color:0x718889,transparent:true,
      opacity:.34,roughness:.2,side:T.DoubleSide,depthWrite:false})
    const lite=(a,b,lo,hi)=>{
      const s=(a+b)/2
      const sheet=new T.Mesh(new T.PlaneGeometry(b-a,hi-lo),glass)
      sheet.rotation.y=angle
      sheet.position.set(u-s*dx+.06*dz,base+(lo+hi)/2,v-s*dz-.06*dx)
      parent.add(sheet)
    }
    for(const [a,b] of [[15.52,17.36],[17.43,left-.11]]){
      lite(a,b,.37,2.36)
      lite(a,b,2.49,3)
    }
    lite(left,right,2.49,3)
    if(k.night){
      const lamp=new T.PointLight(0xffe4b9,2.1,3.6)
      lamp.position.set(u-17.78*dx+.42*dz,base+2.85,v-17.78*dz-.42*dx)
      parent.add(lamp)
    }
  }
  label('2029',entry,2.76,.89,.24,.18,milk)
  // Flush sill at the anchor, supported display plinth and soffit light.
  fill(left,right,-.045,.012,.23,.44,'#92897c')
  fill(15.34,left,0,.12,.16,.26,'#6d645b')
  band(17.78,3,.33,.32,.16,.3,iron)
  band(17.78,2.9,.33,.23,.04,.22,milk)
  band(17.72,3.39,.26,5.16,.64,.52,alloy)
  for(const y of [3.1,3.68])band(17.72,y,.54,5.2,.055,.08,milk)
  label('SANDWICH PLACE',17.72,3.4,4.39,.34,.59,blue)
  for(const [s,y,w,t,c] of [[17.5,1.39,.6,.39,milk],[17.81,1.92,.24,.31,'#b84032'],
    [16.1,2.62,.37,.18,alloy],[16.83,2.62,.34,.21,milk],[16.43,1.51,.65,.1,'#e2ad51']])
    band(s,y,.082,w,t,.035,c)
  // Keep the cafe setting north of the threshold, within the window bay.
  band(16.73,.75,.82,.72,.06,.61,alloy)
  band(16.73,.38,.82,.08,.74,.08,iron)
  band(16.73,.04,.82,.48,.06,.41,iron)
  for(const side of [-1,1]){
    const s=16.73+side*.67
    // Seat centres are district-local. addBench applies the origin once and
    // releases both registrations when the owning tile is removed.
    if(k.T&&k.parent&&b.cafeOrigin){
      const seat=new k.T.Matrix4().makeRotationY(Math.atan2(side*dx,side*dz))
      seat.scale(new k.T.Vector3(.43/2.78,.48/.52,.45))
      seat.setPosition(u-s*dx+.82*dz,base,v-s*dz-.82*dx)
      addBench(k.parent,seat,b.cafeOrigin)
    }
    band(s,.45,.82,.43,.06,.45,iron)
    for(const offset of [-.18,.18]){
      band(s-side*.18,.22,.82+offset,.035,.44,.035,alloy)
      band(s+side*.18,.43,.82+offset,.035,.86,.035,alloy)
    }
    band(s+side*.18,.8,.82,.05,.2,.43,'#697a80')
  }
}
