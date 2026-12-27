// Grand Theater, 2665 Mission Street. https://grayarea.org/about/
// Gray Area's design reference (angled reader boards, blue bands and drum):
// https://grayarea.org/wp-content/uploads/2014/08/marquee-donors.jpg
// OSM contributors via OpenFreeMap 20261220_080001_pt/14/2620/6333.pbf
// Group 34429260, Gray Area POI 136961956841. Coordinates in metres E/S
// of 37.765,-122.4196. Height 10 m in tile. Entry divisions, upper relief,
// canopy projection, poster designs and sidewalk details are estimates.
const id='sf26-07-grand-2665'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.85
  const south=p=>near(p,95.1,1188.9),north=p=>near(p,93.7,1170.9)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const r=b.rim?.[0]
    if(!r?.some(p=>near(p,141.4,1178.5)))continue
    const e=r.findIndex((p,n)=>{
      const q=r[(n+1)%r.length]
      return south(p)&&north(q)||north(p)&&south(q)
    })
    if(e<0)continue
    b.campusArt={id,faces:new Map([[e,{reverse:north(r[e])}]]),streetEdges:new Set([e]),wall:grand}
    return
  }
}
function grand(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {l,box,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,h=wall-base
  // South to north. Positive depth points west toward Mission.
  function slab(s,y,d,w,a,t,c,turn=0){
    box(x+(s+l/2)*dx+d*dz,base+y,z+(s+l/2)*dz-d*dx,w,a,t,turn-Math.atan2(dz,dx),c)
  }
  const ink='#212833',silver='#adb9bd',white='#fff6df',blue='#259bd0',glass='#304558'
  slab(0,h/2,.025,l,h,.06,'#dedbd1')
  slab(0,1.88,.08,l,3.76,.12,ink)
  slab(0,h-.15,.12,l,.29,.28,ink)
  for(const side of [-1,1]){
    for(let n=0;n<3;n++){
      const top=h-.35-n*.34
      slab(side*(4.3+n*.38),(top+4)/2,.19,.21,top-4,.31,ink)
      slab(side*(4.3+n*.38),(top+4)/2,.36,.067,top-4,.045,blue)
      slab(side*2.15,top,.18,4.5+n*.76,.16,.24,ink)
    }
    for(const y of [5.4,5.69,5.98])slab(side*7,y,.16,3.85,.115,.23,silver)
    slab(side*7.65,1.68,.17,2.16,3.35,.13,glass)
    for(let n=-3;n<=3;n++)slab(side*7.65,1.72+n*.38,.26,2.1,.045,.08,silver)
    // Paired illuminated poster cases and a shallow pavement plinth.
    for(const offset of [4.35,5.72]){
      const s=side*offset
      slab(s,1.79,.21,1.22,1.92,.2,silver)
      slab(s,1.79,.33,1.09,1.78,.05,offset<5?'#af463e':'#13647c')
      for(let n=0;n<6;n++)slab(s,1.37+n*.19,.37,.23+.68*Math.sin(n*.65),.09,.045,white)
      slab(s,1.08,.37,.82,.055,.04,white)
    }
    slab(side*5.1,.18,.26,3.1,.34,.43,'#62676b')
    slab(side*3.43,1.77,.27,.31,3.53,.45,silver)
  }
  for(let n=-3;n<3;n++){
    const s=(n+.5)*1.04
    slab(s,1.45,.165,.99,2.87,.07,silver)
    slab(s,1.52,.21,.88,2.54,.055,glass)
    slab(s,2.23,.26,.93,.072,.06,ink)
    slab(s,1.03,.3,.79,.055,.11,white)
    slab(s,3.14,.18,.95,.42,.09,'#61788a')
  }
  slab(0,.042,.6,6.55,.08,1.16,silver)
  slab(0,.092,.63,4.5,.028,.83,ink)
  // V-shaped canopy with a stepped soffit and two banks of lamps.
  for(let n=0;n<6;n++)slab(0,3.56,.27+n*.49,12.2-1.83*n,.25,.5,ink)
  for(const side of [-1,1]){
    const slope=-side*.39
    for(const [y,a,c] of [[4.37,1.48,white],[3.71,.17,ink],[5.06,.19,ink],[5.21,.08,blue]])
      slab(side*3.42,y,1.93,6.08,a,.23,c,slope)
    for(const y of [4.02,4.33,4.64])slab(side*3.42,y,2.07,6,.027,.025,silver,slope)
    for(let n=0;n<10;n++)slab(side*(.84+n*.55),3.405,2.67-n*.222,.125,.075,.125,white)
  }
  for(let n=-4;n<=4;n++){
    const a=n*.35
    for(const [y,height,c] of [[4.46,1.64,silver],[3.71,.22,blue],[5.2,.22,blue]])
      slab(.71*Math.sin(a),y,2.93+.71*Math.cos(a),.265,height,.115,c,-a)
  }
}
