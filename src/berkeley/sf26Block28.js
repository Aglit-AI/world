// 966–968 Minnesota, parcel 4106012. Midblock east elevation only.
// https://data.sfgov.org/resource/3mea-di5p.json?street_name=MINNESOTA&address_number=966
// https://www.noehill.com/sf/landmarks/sf_dogpatch.aspx
// OpenStreetMap contributors (ODbL), OpenFreeMap grouped building 431008280.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2621/6333.pbf
// Google Street View, Minnesota looking west, street trees and raised entry:
// https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=160&h=140&pitch=8&yaw=265&thumbfov=65&ll=37.758276,-122.39031
// https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=166&h=203&pitch=-9&yaw=265&thumbfov=55&ll=37.758276,-122.39031
// Bay depth, upper sash spacing behind foliage, colors and stair rise estimated.
// Both numbers identify 4106012. Two wood flats with a front stair
// (SF DBI permit 201511021481). Sash, porch and stair dimensions estimated.
// https://data.sfgov.org/resource/3mea-di5p.json?address=968%20MINNESOTA%20ST
// https://knowthis.place/san-francisco/dogpatch/minnesota-street/966/
const id='sf26-28-4106012'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const {ox,oz,span}=frame
  const at=([x,z],a,b)=>Math.hypot((x/span-i+ox)*4096-a,(z/span-j+oz)*4096-b)<.45
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!ring.some(p=>at(p,3550,2927))||!ring.some(p=>at(p,3557,2943)))continue
    for(let n=0;n<ring.length;n++){
      const p=ring[n],q=ring[(n+1)%ring.length]
      const reverse=at(p,3590,2938)&&at(q,3589,2924)
      if(!reverse&&!(at(p,3589,2924)&&at(q,3590,2938)))continue
      b.campusArt={id,reverse,streetEdges:new Set([n]),wall:flats}
      return
    }
  }
}

function flats(b,k){
  if(k.courtyard||!b.campusArt.streetEdges.has(k.i))return
  const {base,wall,l,box}=k,h=wall-base
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  // North to south. Positive depth faces the sidewalk.
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const put=(s,y,d,w,t,r,c,a=0)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,t,r,yaw+a,c)
  const ivory='#e7dcc6',fog='#a59e92',slate='#657181',shade='#35363d',glass='#43535c'
  const rise=Math.min(1.54,h*.25),floor=(h-rise)/2,center=.674*l
  put(l/2,h/2,.04,l,h,.08,fog)
  put(l/2,rise/2,.10,l,rise,.14,slate)
  put(l/2,rise,.17,l,.12,.26,ivory)
  // Google, inspected 2026 (capture undated), NE view of parcel 4106012:
  // https://streetviewpixels-pa.googleapis.com/v1/thumbnail?cb_client=maps_sv.tactile&w=500&h=350&pitch=-9&yaw=240&thumbfov=55&ll=37.758335,-122.39031
  // Observed (2): pale arch, shadowed entry, brown stairs and narrow lower light.
  // Estimated (1): arch profile, recess, paired leaves and sill dimensions in metres.
  const low=rise*.48
  put(center,low,.19,.88,rise*.72,.10,ivory)
  put(center,low,.25,.72,rise*.62,.04,shade)
  put(center,low,.275,.62,rise*.55,.02,glass)
  put(center,rise*.12,.245,.96,.07,.22,ivory)
  // Closed private flats. The shared porch faces Minnesota, with no public lobby.
  const entry=l*.198
  put(entry,rise+floor*.43,.12,l*.344,floor*.86,.13,shade)
  for(const side of [-1,1]){
    const s=entry+side*.446
    put(s,rise+floor*.36,.21,.82,floor*.72,.08,'#574638')
    put(s,rise+floor*.5,.26,.57,floor*.32,.04,glass)
    put(s,rise+floor*.19,.26,.55,floor*.19,.04,'#715747')
    put(s-side*.29,rise+floor*.31,.31,.072,.11,.06,'#c69e60')
    put(entry+side*1.02,rise+floor*.44,.51,.14,floor*.88,.78,ivory)
    put(entry+side*1.02,rise+floor*.59,.86,.20,.105,.20,'#d4c6af')
    put(entry+side*.98,rise*.5,.53,.16,rise,.87,slate)
    put(entry+side*.98,rise*.5,1.085,.16,rise,.24,slate)
    put(entry+side*.98,rise,1.085,.19,.065,.27,fog)
  }
  // Narrow vertical strips form the elliptical underside of the porch head.
  for(let n=-12;n<=12;n++){
    const q=2*n/25,t=floor*(.29-.21*Math.sqrt(1-q*q))
    put(entry+.95*q,rise+floor*.88-t/2,.52,1.9/25,t,.76,ivory)
  }
  put(entry,rise+floor*.88,.55,2.23,.09,.81,ivory)
  put(entry,rise/2,.52,1.8,rise,.85,slate)
  put(entry,rise,.60,1.8,.045,.70,'#795f50')
  put(entry,rise+.035,.34,1.77,.025,.16,'#b59e83')
  // Flush apron between the existing planting pits, clear of the tree trunks.
  put(entry,.012,3.15,1.84,.024,.50,'#918982')
  for(let a=0;a<8;a++){
    const top=rise*(8-a)/8,d=1.055+.248*a
    put(entry,top/2,d,1.80,top,.248,'#674e46')
    put(entry,top,d,1.82,.045,.248,'#94786a')
    for(const side of [-1,1]){
      put(entry+side*.88,top+.36,d,.07,.78,.07,shade)
      put(entry+side*.88,top+.75,d,.105,.09,.26,shade)
    }
  }
  function sash(s,y,d,w,a=0){
    const tall=floor*.575
    put(s,y,d,w,tall,.13,ivory,a)
    put(s+Math.sin(a)*.08,y,d+Math.cos(a)*.08,w-.17,tall-.19,.055,glass,a)
    put(s+Math.sin(a)*.12,y+.04,d+Math.cos(a)*.12,w,.062,.05,ivory,a)
    put(s,y-tall/2,d,w+.12,.095,.32,ivory,a)
  }
  for(let level=0;level<2;level++){
    const y=rise+floor*level
    put(center,y+floor/2,.405,2.34,floor,.68,'#bbb09e')
    for(const side of [-1,1]){
      put(center+side*1.48,y+floor/2,.37,.93,floor,.18,fog,side*.67)
      sash(center+side*1.48,y+floor*.51,.48,.79,side*.67)
      sash(center+side*.53,y+floor*.51,.79,.99)
    }
    put(center,y+.07,.47,2.47,.14,.94,ivory)
    put(l/2,y+floor-.09,.18,l,.16,.33,ivory)
    if(level)sash(entry,y+floor*.51,.16,1.28)
  }
  put(center,h-.09,.51,2.6,.19,1.03,ivory)
  for(let a=-3;a<=3;a++)put(center+a*.35,h-.27,.83,.105,.22,.23,'#d2c2a6')
  // Two burgundy crowns flank the walk. Keep the landing clear.
  for(const [s,y] of [[.15,3.86],[l-.52,4.24]]){
    put(s,.022,3.52,1.02,.044,1.12,'#655546')
    put(s,y*.45,3.52,.19,y*.9,.21,'#53413b',.36)
    put(s,y,3.52,1.8,1.55,1.65,'#603b41',.38)
    put(s-.42,y+.66,3.55,1.39,1.13,1.38,'#854c4d',-.42)
    put(s+.65,y+.25,3.31,1.1,1.24,1.24,'#713e44',.74)
  }
}
