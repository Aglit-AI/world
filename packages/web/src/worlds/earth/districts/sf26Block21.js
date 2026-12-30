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
  // OSM way above (2026, high confidence): west edge ~17.0 m.
  // IMG_0832 above (2016 upload): high confidence black divided lights,
  // sheltered entry and metal rails. Relief, divisions and grades estimated.
  function windows(a,end,bottom,top,count,door=false){
    const step=(end-a)/count,mid=(bottom+top)/2,rise=top-bottom
    const ground=bottom<deck,depth=door ? .09 : .15
    panel((a+end)/2,mid,depth-.035,end-a,rise,.075,'#181b1d')
    for(let n=0;n<count;n++){
      const s=a+step*(n+.5)
      panel(s,mid,depth+.025,step-.075,rise-.11,.04,ground?'#263239':'#526975')
      if(door){
        panel(s,bottom+.105,depth+.06,step-.07,.15,.045,steel)
        panel(s+(n?-.39:.39)*step,1.06,depth+.1,.034,.56,.08,'#a7a398')
      }else{
        panel(s,mid,depth+.065,.027,rise-.06,.045,steel)
        if(ground)panel(s,bottom+.13,depth+.05,step-.1,.19,.009,'#aa713e')
      }
    }
    for(const t of door?[.77]:ground?[.25,.5,.75]:[.33,.66])
      panel((a+end)/2,bottom+t*rise,depth+.095,end-a,.032,.035,steel)
    if(!door)panel((a+end)/2,bottom-.035,.2,end-a,.07,.28,trim)
  }
  // Keep the streamed grade continuous. Flush landing and side rails only.
  const entry=.1475*l
  panel(entry,.012,1.04,.157*l,.024,1.94,'#89867f')
  panel(entry,.03,.21,.135*l,.018,.19,'#aba99f')
  for(const side of [-1,1]){
    const jamb=entry+side*.071*l
    panel(jamb,(deck-.52)/2,.32,.105,deck-.52,.53,steel)
    const rail=entry+side*.076*l
    for(const d of [.72,1.89])panel(rail,.47,d,.045,.94,.045,'#9b9b93')
    panel(rail,.95,1.305,.052,.052,1.3,'#babbb6')
    panel(rail,.45,1.305,.032,.032,1.17,'#828681')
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
