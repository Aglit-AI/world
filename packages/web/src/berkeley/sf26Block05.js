// Mission Ink, 2440 Mission St. https://www.missioninksf.com/
// OpenStreetMap contributors: https://www.openstreetmap.org/way/563107977
// https://www.openstreetmap.org/node/3273908272 (2440 shares the shell with 2442).
// Numbered gate, lamps, cream fascia, rose panels and utility covers:
// https://s7.localdatacdn.com/ca/san-francisco/3918206/original/880yddV1do.jpg
// Alternate sign, same window rhythm:
// https://s4.localdatacdn.com/ca/san-francisco/3918206/original/FPhFgja9Tj.jpg
// OSM way revision 2020, node checked 2026: 10.44 m shared edge (2, observed).
// Both photos above undated (year null, 2): tiled base, framed display,
// recessed numbered gate. Use the second photo's open state. Grade, sill,
// tenant split and landing depth estimated (1). No verified studio plan.
import {LANTERN} from '../characters/look/palette.js'
import {addBench} from '../worlds/earth/benches.js'
// Interior photos, year null, confidence 2 for visible features only:
// https://s10.localdatacdn.com/ca/san-francisco/3918206/original/2fm0gjrVL9.jpg window table
// https://s7.localdatacdn.com/ca/san-francisco/3918206/original/eJ7ivcazef.jpg striped divider, wood floor
// https://s7.localdatacdn.com/ca/san-francisco/3918206/original/psBn3xQ5oy.jpg post, illuminated ceiling
// https://s4.localdatacdn.com/ca/san-francisco/3918206/original/hiPj62Ul0f.jpg display
// map-ref: sf26-05-mission-ink-2440-ground. s south, d outward, in metres.
// Confidence 1: room bounds, waiting seat, layout and all vertical dimensions.
const left=5.29,right=6.84,inner=.18,depth=6.3,landing=2.1
const fixtures=[
  {kind:'display',s:1.42,d:-4.82,w:2.12,t:.64,h:1.05},
  {kind:'column',s:3.36,d:-3.54,w:.32,t:.32},
  {kind:'table',s:4.56,d:-.82,w:.62,t:.62,h:.89},
  {kind:'seat',s:3.52,d:-.82,w:.57,t:.54,h:.47}
]
const divider=Array.from({length:13},(_,i)=>{
  const a=i*.11
  return [3.82+2.35*Math.sin(a),-depth+1.22*(1-Math.cos(a))]
})
// Each line segment is both a drawn boundary and a collision run.
const perimeter=[[inner,0],[inner,-depth],[right,-depth],[right,0]]
export const entryPlan={floor:'ground',estimated:true,opening:[left,right],
  door:[(left+right)/2,0],landing:[left,-landing,right,0],sill:.024,
  rooms:[{id:'front',bounds:[inner,-depth,right,0]}],perimeter,divider,fixtures}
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
    const reverse=near(ring[e],south)
    const [a,c]=reverse?[ring[(e+1)%ring.length],ring[e]]:[ring[e],ring[(e+1)%ring.length]]
    const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz)
    const point=(s,d=0)=>[a[0]+s*dx/10.44+d*dz/len,a[1]+s*dz/10.44-d*dx/len]
    b.campusArt={id,entryPlan,faces:new Map([[e,{reverse}]]),streetEdges:new Set([e]),wall:front,
      drawElevation(h,k){
        if(k.i!==e)return false
        front(h,{...k,wall:k.top})
        return true
      },
      splitContact(n,wall){
        if(n!==e)return false
        wall(...a,...point(left))
        wall(...point(right),...c)
        for(const path of [perimeter,divider]){
          for(let j=1;j<path.length;j++)wall(...point(...path[j-1]),...point(...path[j]))
        }
        return true
      },
      interior(h,{store,offset,solid}){
        if(!store||!offset)return
        h.campusArt.origin=offset
        const top=offset.y+h.base+entryPlan.sill
        function contact(s,d,w,t,lo,hi,kind){
          const [x,z]=point(s,d)
          store.add(solid(offset.x+x,offset.z+z,w*len/20.88,t/2,
            -Math.atan2(dz,dx),lo,hi,kind))
        }
        contact((inner+right)/2,-depth/2,right-inner,depth,top-.1,top,'floor')
        for(const f of fixtures)contact(f.s,f.d,f.w,f.t,top,top+(f.h||3.15),'wall')
      }}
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
  const glass='#354350',black='#161921',steel='#65676a'
  // Separate grille and lintel for the southern shop. No studio sign over it.
  panel((10.44+right)/2,h/2,.025,10.44-right,h,.06,coal)
  panel(right/2,(h+rail)/2,.025,right,h-rail,.06,coal)
  panel((left+right)/2,rail*.91,.025,right-left,rail*.18,.06,coal)
  panel(8.68,rail*.48,.08,3.27,rail*.96,.05,glass)
  for(let n=1;n<15;n++)panel(8.68,n*rail/15,.13,3.28,.025,.035,steel)
  for(const s of [7.08,8.14,9.21,10.29])panel(s,rail/2,.16,.045,rail,.065,black)
  panel(8.68,rail+.14,.14,3.43,.26,.18,coal)
  // One grade through the open landing into the front room.
  const mid=(left+right)/2,clear=rail*.82,span=right-left
  const roomWidth=right-inner,center=(inner+right)/2
  panel(center,rail/2,-depth-.06,roomWidth,rail,.12,'#b68a61')
  panel(center,rail+.06,-depth/2,roomWidth,.12,depth,'#d8b78f')
  for(const s of [inner-.06,right+.06])
    panel(s,rail/2,-depth/2,.12,rail,depth,'#c59468')
  for(const s of [left-.06,right+.06]){
    panel(s,clear/2,-.15,.12,clear,.3,'#907666')
    // Folded ironwork stored against the reveals, outside the opening.
    for(let n=0;n<4;n++)panel(s,clear/2,.06+n*.063,.055,clear,.034,black)
    for(const y of [.16,clear*.48,clear-.12])panel(s,y,.15,.082,.05,.3,steel)
  }
  // Flush terracotta courses and a narrow inset metal threshold.
  const sill=entryPlan.sill
  panel(mid,sill-.055,-.75,span,.09,landing+.6,'#594b45')
  // Full opaque boards, with separate edges at the tiled entry.
  for(let i=0;i<30;i++){
    const d=-(i+.5)*depth/30,end=i<10?left:right
    const joint=inner+(end-inner)*(.28+.17*(i%4))
    for(const [p,q] of [[inner,joint],[joint,end]])
      panel((p+q)/2,sill-.05,d,q-p-.004,.1,depth/30-.004,
        ['#946845','#ac8056','#9c7453','#b18765'][i%4])
  }
  // A continuous subfloor fills the joints without coplanar layers.
  panel(center,sill-.029,-depth/2,roomWidth,.016,depth,'#53382a')
  for(let j=1;j<divider.length;j++){
    const [p,r]=divider[j-1],[q,t]=divider[j]
    const s=(p+q)/2,d=(r+t)/2
    box(x+s*scale*dx+d*dz,base+rail/2,z+s*scale*dz-d*dx,
      Math.hypot((q-p)*scale,t-r)+.008,rail,.1,angle+Math.atan2(t-r,(q-p)*scale),
      j%2?'#63412d':'#302728')
  }
  for(const {kind,s,d,w,t,h:height} of fixtures){
    if(kind==='column'){
      panel(s,rail/2,d,w,rail,t,'#a66d32')
      panel(s,rail-.09,d,2.14,.15,1.62,'#8e5328')
      for(const side of [-1,1])panel(s+side*.57,rail-.177,d,.76,.024,1.36,LANTERN)
    }else if(kind==='display'){
      panel(s,sill+.42,d,w,.84,t,'#432a21')
      panel(s,sill+height-.105,d,w,.21,t,'#635795')
      for(let j=-2;j<=2;j++)panel(s+j*.4,sill+.93,d+t/2,.022,.21,.04,gold)
      panel(s,sill+height,d,w,.025,t+.04,coal)
    }else if(kind==='table'){
      panel(s,sill+height/2,d,.07,height,.07,steel)
      panel(s,sill+.02,d,.37,.04,.37,coal)
      for(let n=-3;n<=3;n++)panel(s,sill+height,d+n*t/7,
        w*Math.sqrt(1-(n/3.5)**2),.045,t/7,'#e6dfca')
    }else if(kind==='seat'){
      panel(s,sill+height-.06,d,w,.12,t,'#382622')
      panel(s-w/2+.03,sill+.61,d,.06,.48,t,'#45302a')
      for(const a of [-.21,.21])for(const b of [-.2,.2])
        panel(s+a,sill+(height-.12)/2,d+b,.04,height-.12,.04,coal)
      // +Z rotated toward the window table. The tile owns cleanup on unload.
      if(k.T&&k.parent&&b.campusArt.origin){
        const m=new k.T.Matrix4().makeRotationY(angle+Math.PI/2)
        m.scale(new k.T.Vector3(t/2.78,height/.52,1))
        m.setPosition(x+s*scale*dx+d*dz,base+sill,z+s*scale*dz-d*dx)
        addBench(k.parent,m,b.campusArt.origin)
      }
    }
  }
  for(let row=0;row<9;row++)for(let col=0;col<4;col++)
    panel(left+(col+.5)*span/4,sill-.005,.45-row*.3,span/4-.009,.01,.29,
      (row+col)%3?'#98513e':'#a76048')
  panel(mid,sill+.002,0,span,.004,.065,steel)
  for(const s of [.11,3.78,5.19,6.94])panel(s,rail/2,.19,.15,rail,.26,coal)
  // Display plinth, reflected glass and a stepped curved cutout in the red door.
  // Display reveal behind real glazing, separate from the walkable recess.
  // The display now looks into the same room as the door.
  panel(left/2,rail*.165,.01,left,rail*.33,.16,coal)
  for(const s of [.11,3.78,5.19])panel(s,rail/2,-.2,.15,rail,.56,coal)
  function pane(s,w,low){
    const high=rail*.98,y=(low+high)/2
    if(!k.T)return box(x+s*scale*dx+.13*dz,base+y,z+s*scale*dz-.13*dx,
      w*scale,high-low,.025,angle,glass,'pane')
    const T=k.T
    const mesh=new T.Mesh(new T.PlaneGeometry(w*scale,high-low),
      new T.MeshStandardMaterial({color:'#96b4bf',transparent:true,opacity:.38,
        roughness:.24,side:T.DoubleSide,depthWrite:false}))
    mesh.rotation.y=angle
    mesh.position.set(x+s*scale*dx+.13*dz,base+y,z+s*scale*dz-.13*dx)
    k.parent.add(mesh)
  }
  pane(1.94,3.55,rail*.33)
  panel(1.94,rail*.21,.2,3.46,rail*.21,.09,rose)
  panel(1.94,rail*.33,.23,3.55,.09,.12,coal)
  pane(4.48,1.29,rail*.33)
  for(let n=0;n<13;n++){
    const a=(n-6)/6,r=rail*(.42+.32*a*a)
    panel(4.48+a*.096,r/2,.2,.097,r,.07,rose)
  }
  for(const y of [rail*.65,rail*.79])panel(4.48,y,.22,.78,.035,.04,'#5464dd')
  for(let n=0;n<4;n++)panel(4.21+n*.18,rail*.72,.23,.086,.17,.04,'#ff584b')
  // Dark glazed tile courses below the rose panels, staggered mortar joints.
  for(let row=0;row<3;row++){
    const step=rail*.105/3
    panel(2.68,(row+.5)*step,.256,5.18,step-.008,.038,black)
    for(let s=.25+(row%2)*.18;s<5.25;s+=.36)
      panel(s,(row+.5)*step,.276,.008,step-.008,.005,steel)
  }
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
    panel(s+side*.1,rail-.232,.38,.12,.025,.14,LANTERN)
  }
  // Flush access lids and drainage slots along the scored concrete apron.
  for(const s of [.55,2.1,3.65,5.2,6.75])panel(s,.009,.95,.018,.012,1.84,'#827d78')
  for(const s of [2.82,3.39,4.21]){
    panel(s,.018,.84,.44,.026,.61,steel)
    panel(s,.033,.84,.38,.012,.55,'#98918a')
    for(let n=-1;n<=1;n++)panel(s+n*.08,.042,.84,.035,.01,.17,coal)
  }
}
