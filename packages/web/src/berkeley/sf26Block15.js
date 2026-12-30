// Valencia east side, 1149–1153. OSM contributors, building height 12 m.
// https://www.openstreetmap.org/way/258648959
// https://www.openstreetmap.org/node/12583335239
// Front view and blade detail, respectively:
// https://www.restaurantji.com/ca/san-francisco/el-valenciano-/gallery/#id=UEGmSColdS.jpg
// https://www.restaurantji.com/ca/san-francisco/el-valenciano-/gallery/#id=vIfyqMplIK.jpg
// Estimate bay depth, residential entry width, canopy and meter offsets.
// Decorative geometry only. The mapped outline still owns collision.
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  // West elevation runs south to north. Its two projecting bays may
  // survive simplification as several short segments or one long edge.
  const [x,z]=frame.position(37.7544655,-122.4207765)
  const [u,v]=frame.position(37.7545635,-122.4207854)
  const [rx,rz]=frame.position(37.7545901,-122.4203352)
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const along=([a,c])=>(a-x)*dx+(c-z)*dz
  const depth=([a,c])=>(a-x)*dz-(c-z)*dx
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring?.some(([a,c])=>Math.hypot(a-rx,c-rz)<1.2))continue
    const edges=new Set()
    let first=-1,longest=0,lo=Infinity,hi=-Infinity
    for(let n=0;n<ring.length;n++){
      const p=ring[n],q=ring[(n+1)%ring.length]
      if([p,q].some(r=>depth(r)<-2.7||depth(r)>.85||along(r)<-1||along(r)>length+1))continue
      const a=along(p),c=along(q)
      lo=Math.min(lo,a,c);hi=Math.max(hi,a,c)
      edges.add(n)
      if(Math.abs(a-c)>longest){longest=Math.abs(a-c);first=n}
    }
    if(lo>1||hi<length-1||longest<1.4)continue
    // Draw the continuous shopfront once, including across the bay returns.
    const faces=new Map([...edges].map(n=>[n,{reverse:along(ring[n])>along(ring[(n+1)%ring.length])}]))
    b.campusArt={id:'sf26-15-valencia-1153',faces,streetEdges:edges,
      wall(house,k){
        if(!k.courtyard&&k.i===first)front(k,x,z,dx,dz,length)
      }}
    return
  }
}

function front(k,x,z,dx,dz,l){
  const {box,base,wall}=k,h=wall-base,angle=-Math.atan2(dz,dx)
  const bar=(s,y,d,w,t,r,color)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,t,r,angle,color)
  const coal='#24232b',glass='#344553',rose='#e6bbbd',ivory='#f7e6cc'
  const brass='#c9a263',red='#963838',steel='#777a78'
  const mid=l/2,shop=l-2.05,m=shop/2
  const top=Math.min(4.05,h-.18)
  // OSM way v6 (2023), node v3 (2026): high confidence address and height tag.
  // Restaurantji front UEGmSColdS and oblique vIfyqMplIK above, undated,
  // inspected 2026. High confidence open frame, divided lights and planters.
  // Low confidence dimensions: estimated from jamb proportions. Exterior
  // draft only, no verified interior registration or movable door in this hook.
  const clear=2.16,head=2.54
  const infill=(a,b,y,t)=>{
    bar((a+b)/2,y,-.92,b-a,t,1.92,rose)
    bar((a+b)/2,y,.10,b-a,t,.12,coal)
  }
  // Split both backing layers around the public recess down to grade.
  bar(mid,(h+top)/2,-.92,l,h-top,1.92,rose)
  infill(0,m-clear/2,head/2,head)
  infill(m+clear/2,l,head/2,head)
  infill(0,l,(top+head)/2,top-head)
  for(const side of [-1,1]){
    bar(m+side*(clear/2+.085),head/2,.35,.17,head,.56,coal)
    bar(m+side*(clear/2+.095),.13,.38,.19,.26,.58,'#39383c')
  }
  // Shallow apron and inset metal strip, no raised step.
  bar(m,.009,.52,clear,.018,1.04,'#bfb5a5')
  bar(m,.022,.15,clear,.008,.075,steel)
  bar(m,head+.06,.36,clear+.34,.12,.55,coal)
  // Retain the separate private entrance.
  {
    const s=l-1,w=1.34
    bar(s,1.42,.16,w,2.84,.06,'#13151e')
    for(const side of [-1,1]){
      bar(s+side*w*.24,1.68,.21,w*.41,1.78,.05,glass)
      bar(s+side*.1,1.21,.27,.045,.47,.07,brass)
      bar(s+side*w*.51,1.48,.32,.15,2.96,.47,coal)
    }
    bar(s,.07,.39,w,.14,.56,steel)
  }
  for(const s of [m/2-.44,m*1.5+.44]){
    const w=m-1.48
    bar(s,1.79,.29,w,2.04,.24,glass)
    for(const p of [-1,0,1])bar(s+p*w*.48,1.8,.45,.085,2.12,.12,coal)
    bar(s,.76,.42,w+.1,.13,.36,coal)
    bar(s,.16,.75,w*.88,.32,.43,'#753e35')
    bar(s,.32,.75,w*.9,.065,.47,'#a5644e')
    for(let n=-2;n<=2;n++){
      const a=s+n*w*.15
      bar(a,.43,.75,.38,.24+.07*(n%2),.33,n%2?'#476143':'#64774a')
      bar(a,.59,.82,.12,.12,.13,n%2?'#b44052':'#e69a84')
    }
  }
  // Stepped half-round fanlight above the lintel, behind the bare canopy.
  for(let i=-8;i<=8;i++){
    const rise=.65*Math.sqrt(1-(i/8.5)**2)
    bar(m+i*.12,2.68+rise/2,.21,.12,rise,.07,'#443c38')
    bar(m+i*.12,2.68+rise,.26,.125,.055,.06,coal)
  }
  for(const i of [-1,0,1])bar(m+i*.48,2.97,.27,.035,.59,.045,coal)
  bar(m,2.66,1.28,shop,.045,.045,steel)
  for(const s of [.22,m-1.19,m+1.19,shop-.22]){
    bar(s,2.66,.72,.045,.045,1.12,coal)
    bar(s,2.99,1.28,.035,.69,.035,coal)
    bar(s,3.32,.72,.035,.035,1.12,coal)
  }
  bar(m,3.69,.34,shop,.59,.48,coal)
  k.signs.push({name:'EL VALENCIANO',engraved:true,theme:{tint:coal},
    plaque:base+3.69,letterHeight:.34,projection:.59,
    front:{a:x+m*dx,c:z+m*dz,nx:dz,nz:-dx,l:shop-.5}})
  const rows=h>9?2:h>5.8?1:0
  for(let n=0;n<rows;n++){
    const pitch=(h-top-.42)/rows,y=top+(n+.5)*pitch,t=Math.min(2.23,pitch*.74)
    for(const s of [l*.15,mid,l*.85]){
      const d=s===mid?.12:.39
      bar(s,y,d/2,2.99,pitch,d+.09,rose)
      for(const a of [s-.58,s+.58]){
        bar(a,y,d+.08,1.13,t,.14,ivory)
        bar(a,y,d+.17,.97,t-.17,.07,glass)
        bar(a,y,d+.22,.052,t-.17,.06,coal)
        for(const row of [-1,0,1])bar(a,y+row*(t-.17)/4,d+.23,1,.045,.06,coal)
      }
      bar(s,y-t/2,d+.19,2.54,.13,.38,ivory)
    }
  }
  bar(mid,h-.19,.27,l,.28,.61,ivory)
  // Enamel blade with a separate red lower panel and a brass sun motif.
  if(h>6.1){
    const s=shop-.53
    for(const y of [4.6,5.92])bar(s,y,1.02,.09,.09,2.1,coal)
    bar(s,5.25,1.46,.14,1.43,1.21,coal)
    bar(s,4.23,1.46,.16,.53,1.19,red)
    for(const side of [-1,1]){
      bar(s+side*.078,5.25,1.46,.03,1.31,1.1,ivory)
      for(let n=0;n<8;n++){
        const a=n*Math.PI/4
        bar(s+side*.107,5.25+.33*Math.sin(a),1.46+.33*Math.cos(a),.04,.13,.13,brass)
      }
      bar(s+side*.11,5.25,1.46,.045,.35,.35,red)
    }
  }
  for(const s of [1.39,shop-1.27]){
    bar(s,.53,3.13,.084,1.06,.084,steel)
    bar(s,1.16,3.13,.24,.35,.19,steel)
    bar(s,1.2,3.24,.16,.13,.05,coal)
  }
}
