// Mission Ink, 2440 Mission St. https://www.missioninksf.com/
// OpenStreetMap contributors: https://www.openstreetmap.org/way/563107977
// https://www.openstreetmap.org/node/3273908272 (2440 shares the shell with 2442).
// Numbered gate, lamps, cream fascia, rose panels and utility covers:
// https://s7.localdatacdn.com/ca/san-francisco/3918206/original/880yddV1do.jpg
// Alternate sign, same window rhythm:
// https://s4.localdatacdn.com/ca/san-francisco/3918206/original/FPhFgja9Tj.jpg
// Tenant split, vertical dimensions, relief and pavement offsets estimated.
const id='sf26-05-mission-ink-2440'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.7579291,-122.4191433)
  const south=frame.position(37.7578355,-122.4191350)
  const back=frame.position(37.7579123,-122.4194474)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,back)))continue
    const e=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(e<0)continue
    b.campusArt={id,faces:new Map([[e,{reverse:near(ring[e],south)}]]),
      streetEdges:new Set([e]),wall:front}
    return
  }
}

function front(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,wall,base}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  // North to south, with depth extending east toward Mission.
  const h=wall-base,scale=l/10.44,rail=Math.min(3.15,h*.62)
  function panel(s,y,d,w,a,t,c){
    box(x+s*scale*dx+d*dz,base+y,z+s*scale*dz-d*dx,w*scale,a,t,angle,c)
  }
  const coal='#28252b',rose='#a75051',cream='#f0d39e',gold='#d6a354'
  const glass='#354350',black='#161921',steel='#65676a',warm='#ffe3a3'
  // Separate grille and lintel for the southern shop. No studio sign over it.
  panel(5.22,h/2,.025,10.44,h,.06,coal)
  panel(8.68,rail*.48,.08,3.27,rail*.96,.05,glass)
  for(let n=1;n<15;n++)panel(8.68,n*rail/15,.13,3.28,.025,.035,steel)
  for(const s of [7.08,8.14,9.21,10.29])panel(s,rail/2,.16,.045,rail,.065,black)
  panel(8.68,rail+.14,.14,3.43,.26,.18,coal)
  // Recessed entry behind a tiled sill and slender wrought gate.
  panel(6.05,rail*.46,.07,1.57,rail*.92,.05,black)
  panel(6.05,.04,.36,1.58,.08,.68,'#98513e')
  for(let n=0;n<9;n++)panel(5.37+n*.17,rail*.39,.23,.026,rail*.75,.035,coal)
  for(const y of [.14,rail*.44,rail*.76])panel(6.05,y,.24,1.53,.047,.05,steel)
  panel(5.53,rail*.39,.28,.085,.23,.075,gold)
  for(const s of [.11,3.78,5.19,6.94])panel(s,rail/2,.19,.15,rail,.26,coal)
  // Display plinth, reflected glass and a stepped curved cutout in the red door.
  panel(1.94,rail*.48,.12,3.51,rail*.94,.11,glass)
  panel(1.94,rail*.17,.2,3.46,rail*.27,.09,rose)
  panel(1.94,rail*.33,.23,3.55,.09,.12,coal)
  panel(4.48,rail*.49,.12,1.26,rail*.97,.1,glass)
  for(let n=0;n<13;n++){
    const a=(n-6)/6,r=rail*(.42+.32*a*a)
    panel(4.48+a*.096,r/2,.2,.097,r,.07,rose)
  }
  for(const y of [rail*.65,rail*.79])panel(4.48,y,.22,.78,.035,.04,'#5464dd')
  for(let n=0;n<4;n++)panel(4.21+n*.18,rail*.72,.23,.086,.17,.04,'#ff584b')
  // Gold house numbers, drawn as small seven-segment brass strokes.
  panel(6.05,rail*.91,.19,1.61,.37,.18,coal)
  for(const [n,mask] of [91,102,102,63].entries()){
    const s=6.56-n*.34,y=rail*.91
    for(const [bit,a,c] of [[1,0,1],[2,-1,.5],[4,-1,-.5],[8,0,-1],[16,1,-.5],[32,1,.5],[64,0,0]])
      if(mask&bit)panel(s+.067*a,y+.12*c,.292,a?.026:.14,a?.12:.023,.025,gold)
  }
  const rise=h-rail
  panel(3.49,rail+rise*.5,.1,6.68,rise*.87,.1,cream)
  for(const y of [.08,.92])panel(3.49,rail+rise*y,.165,6.68,.045,.045,rose)
  // Original geometric ink nib with a split shaft and blue side flashes.
  for(let n=0;n<8;n++){
    const width=.14+n*.095
    for(const side of [-1,1])panel(3.49+side*(width/2+.045),rail+rise*(.25+n*.052),.17,width,rise*.054,.05,coal)
  }
  for(const side of [-1,1]){
    panel(3.49+side*1.87,rail+rise*.5,.17,1.33,rise*.12,.055,'#4585a2')
    panel(3.49+side*1.87,rail+rise*.38,.17,.89,rise*.045,.055,rose)
  }
  panel(3.49,rail+rise*.71,.18,1.96,rise*.085,.055,coal)
  panel(3.5,rail,.24,6.99,.15,.5,coal)
  for(const s of [.63,3.49])for(const side of [-1,1]){
    panel(s+side*.1,rail-.14,.38,.14,.17,.18,steel)
    panel(s+side*.1,rail-.232,.38,.12,.025,.14,warm)
  }
  // Flush access lids and drainage slots along the scored concrete apron.
  for(const s of [.55,2.1,3.65,5.2,6.75])panel(s,.009,.95,.018,.012,1.84,'#827d78')
  for(const s of [2.82,3.39,4.21]){
    panel(s,.018,.84,.44,.026,.61,steel)
    panel(s,.033,.84,.38,.012,.55,'#98918a')
    for(let n=-1;n<=1;n++)panel(s+n*.08,.042,.84,.035,.01,.17,coal)
  }
}
