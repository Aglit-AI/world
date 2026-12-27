// Atwater Tavern, 295 Terry A. Francois Boulevard. West elevation.
// Footprint (c) OpenStreetMap contributors, ODbL https://www.openstreetmap.org/way/574650035
// Restaurant photography https://www.atwatertavern.com/
// https://images.squarespace-cdn.com/content/v1/56649b77e4b03851362210c0/1478044516866-KJMLOOV2EL3X3R310NG5/IMG_0832.jpg
// Bay spacing, colours, relief, terrace rail and planter offsets are estimates.
// Retain streamed roof, grade and collision. Dark reveals suggest the setback.
export function apply(data,frame,key,i,j){
  if(i!==2622||j!==6332)return
  const north=frame.position(37.7743675,-122.3872593)
  const south=frame.position(37.7742146,-122.3872467)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||!b.rim?.[0])continue
    const ring=b.rim[0]
    for(let edge=0;edge<ring.length;edge++){
      const p=ring[edge],q=ring[(edge+1)%ring.length]
      if(!(near(p,north)&&near(q,south)||near(q,north)&&near(p,south)))continue
      const faces=new Map([[edge,{reverse:near(p,south)}]])
      b.campusArt={id:'sf-atwater-574650035',streetEdges:new Set([edge]),faces,wall:tavern}
      return
    }
  }
}

function tavern(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall,signs}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const h=wall-base,deck=h*.49
  const concrete='#99958b',trim='#b9b5a9',steel='#26282a',cedar='#ab6238'
  // North to south. Positive depth projects west toward the boulevard.
  function panel(s,y,d,w,height,t,color){
    box(x+s*dx-d*dz,base+y,z+s*dz+d*dx,w,height,t,angle,color)
  }
  function windows(a,end,bottom,top,count,door=false){
    const step=(end-a)/count,mid=(bottom+top)/2
    panel((a+end)/2,mid,.075,end-a,top-bottom,.12,steel)
    for(let n=0;n<count;n++){
      const s=a+step*(n+.5)
      panel(s,mid,.15,step-.09,top-bottom-.13,.05,n%3===1?'#476070':'#344650')
      panel(s,top-.22*(top-bottom),.2,step,.07,.07,steel)
      if(door)panel(s+(n?-.34:.34)*step,1.06,.25,.045,.58,.09,'#e2bf88')
      else panel(s,bottom+.16,.19,step-.12,.09,.05,'#987553')
    }
  }
  panel(l/2,h/2,.018,l,h,.055,concrete)
  panel(l/2,deck-.22,.33,l,.46,.73,trim)
  panel(l/2,deck-.49,.31,l,.075,.68,steel)
  for(const s of [.045,.28,.57,.965])panel(s*l,deck/2,.29,.34,deck,.64,concrete)
  windows(.08*l,.215*l,.03,deck-.52,2,true)
  windows(.225*l,.266*l,.45,deck-.52,1)
  windows(.30*l,.55*l,.54,deck-.52,4)
  windows(.59*l,.94*l,.54,deck-.52,6)
  // North terrace and two groups of industrial sash.
  panel(.135*l,deck+(h-deck)/2,.06,.27*l,h-deck,.065,'#44494a')
  for(let n=0;n<=5;n++)panel(.054*l*n,deck+.5,.64,.055,1,.055,steel)
  for(const y of [.25,.99])panel(.135*l,deck+y,.64,.27*l,.055,.07,steel)
  windows(.30*l,.53*l,deck+.18,h*.784,4)
  windows(.595*l,.935*l,deck+.18,h*.784,6)
  panel(.635*l,h-.07,.12,.73*l,.14,.26,trim)
  const badge=.405*l
  for(let r=0;r<11;r++){
    const t=(r-5)/5.5
    panel(badge,h*(.89+t*.083),.16,1.52*Math.sqrt(1-t*t),h*.016,.11,'#892430')
  }
  panel(badge,h*.89,.24,.08,h*.105,.06,'#fff1da')
  panel(badge,h*.906,.24,.48,.07,.06,'#fff1da')
  for(const side of [-1,1])panel(badge+side*.15,h*.852,.24,.28,.08,.06,'#fff1da')
  const s=.64*l
  signs.push({name:'ATWATER TAVERN',engraved:true,theme:{tint:'#fff5dc'},
    plaque:base+h*.89,letterHeight:Math.min(.46,h*.067),projection:.2,
    front:{a:x+s*dx,c:z+s*dz,nx:-dz,nz:dx,l:.36*l}})
  // Timber troughs leave the northern entrance clear.
  for(const m of [.48*l,.77*l]){
    panel(m,.37,2.12,.268*l,.72,.66,'#613722')
    for(let row=0;row<5;row++)panel(m,.1+row*.14,2.46,.27*l,.118,.07,row%2?cedar:'#c57a47')
    for(let n=-3;n<=3;n++)panel(m+n*.035*l,.79,2.12,.51,n%2?.36:.49,.48,n%2?'#516448':'#72805a')
  }
}
