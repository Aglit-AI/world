// OSM contributors, OpenFreeMap 20261220_080001_pt 14/2620/6333.
// Building feature 207001030, address 826, writing center node 1609600152,
// bicycle parking node 14385065390. East edge on Valencia, north to south.
// https://commons.wikimedia.org/wiki/File:826_Valencia_sign.jpg
// https://en.wikipedia.org/wiki/826_Valencia (sign and mural caption)
// Gold on charcoal, wine trim, framed pale mural. Original chart motif.
// Estimated door, glazing, rack profile, heights and sign proportions.
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.75959981,-122.42152333)
  const south=frame.position(37.75953195,-122.42151797)
  const rear=frame.position(37.75951923,-122.42174327)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.65
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const r=b.rim?.[0]
    if(!r?.some(p=>near(p,rear)))continue
    const edge=r.findIndex((p,n)=>{
      const q=r[(n+1)%r.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    const faces=new Map([[edge,{reverse:near(r[edge],south)}]])
    b.campusArt={id:'sf26-12-valencia-826',faces,streetEdges:new Set([edge]),wall:front}
    return
  }
}
function front(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,a=-Math.atan2(dz,dx),m=l/2
  const scale=Math.min(1,(wall-base)/5.8)
  const piece=(s,y,d,w,h,t,c)=>box(x+s*dx+d*dz,base+y*scale,z+s*dz-d*dx,w,h*scale,t,a,c)
  const wine='#632339',ink='#28242b',gold='#d6b477',paper='#e2e3dc'
  piece(m,1.6,.06,l,3.2,.13,wine)
  for(const side of [-1,1]){
    const s=m+side*2.12
    piece(s,1.75,.14,2.42,2.25,.05,'#34454a')
    piece(s,2.52,.18,2.42,.07,.07,gold)
    piece(s,1.75,.18,.09,2.25,.08,wine)
    piece(s,.59,.2,2.6,.12,.24,ink)
    piece(s,.32,.14,2.25,.29,.06,'#46202c')
    piece(m+side*.78,1.55,.21,.14,3.1,.34,ink)
  }
  piece(m,1.38,.14,1.4,2.76,.04,ink)
  piece(m,1.62,.17,1.14,1.93,.035,'#40545a')
  piece(m+.48,1.18,.23,.045,.45,.08,gold)
  piece(m,3.53,.14,l,.85,.21,ink)
  piece(m,3.08,.26,l,.17,.35,wine)
  // Hand-set strokes for 826 VALENCIA.
  const letters=['abcdefg','abdeg','acdefg','','hij','abcefg','def','adefg','efbcklg','adef','opq','abcefg']
  const strokes={a:[0,.22,.24,.032],b:[.12,.11,.03,.22],c:[.12,-.11,.03,.22],
    d:[0,-.22,.24,.032],e:[-.12,-.11,.03,.22],f:[-.12,.11,.03,.22],
    g:[0,0,.24,.032],h:[-.11,.06,.03,.34],i:[.11,.06,.03,.34],j:[0,-.14,.2,.05],
    k:[-.05,.06,.07,.09],l:[.05,-.06,.07,.09],
    o:[0,0,.03,.44],p:[0,.22,.16,.03],q:[0,-.22,.16,.03]}
  letters.forEach((glyph,n)=>{
    for(const stroke of glyph){
      const [s,y,w,h]=strokes[stroke]
      piece(m+(n-5.5)*.46+s,3.53+y,.265,w,h,.024,gold)
    }
  })
  piece(m,4.88,.1,l,1.83,.16,paper)
  for(const y of [4,5.72])piece(m,y,.21,l,.105,.2,'#989997')
  for(let n=0;n<13;n++){
    const s=m+(n-6)*.52,y=4.84+.34*Math.sin(n*1.31)
    piece(s,y,.195,.46,.025,.025,'#78888b')
    piece(s+.22,y+.12,.195,.025,.25,.025,'#78888b')
    if(n%3===0)piece(s,y+.11,.2,.105,.105,.03,gold)
  }
  // Mapped rack is 7 tile units south and 1.56 east of the north jamb.
  for(const s of [2.88,3.82])piece(s,.41,.74,.065,.82,.065,ink)
  piece(3.35,.82,.74,1,.07,.07,ink)
}
