// 623 Valencia, Community Thrift Store. OSM contributors, OpenFreeMap
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2620/6333.pbf
// Feature 207001030, identified by its ring and the 623 address point.
// https://www.communitythriftsf.org/
// https://communitythriftstore.b-cdn.net/wp-content/uploads/2026/01/cts-frontofstore-300x173.webp
// The photo shows the north arch, pink rays, charcoal cap and south windows.
// South bay, glazing, heights and sidewalk furniture are estimates.
const id='sf-valencia-623-community-thrift'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.7625,-122.422)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-x-54,b.z-z+31)>12)continue
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,67.9,-47.8))||!ring.some(p=>near(p,69.8,-17.5)))continue
    const n=ring.findIndex(p=>near(p,37.7,-45.4))
    const m=ring.findIndex(p=>near(p,38.7,-30.3))
    const s=ring.findIndex(p=>near(p,39.6,-15.7))
    if(n<0||s<0)continue
    const faces=new Map()
    function edge(a,c,bay){
      if((a+1)%ring.length===c)faces.set(a,{reverse:false,bay})
      else if((c+1)%ring.length===a)faces.set(c,{reverse:true,bay})
    }
    if(m<0)edge(s,n,'both')
    else {edge(s,m,'south');edge(m,n,'north')}
    if(faces.size!==(m<0?1:2))continue
    b.campusArt={id,streetEdges:new Set(faces.keys()),faces,wall:store}
    return
  }
}

function store(b,k){
  if(k.courtyard)return
  const {reverse,bay}=b.campusArt.faces.get(k.i)
  const {l,base,wall,box,tri,quad,signs}=k
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const at=(s,y,d)=>[x+dx*s+dz*d,base+y,z+dz*s-dx*d]
  const bar=(s,y,d,w,h,t,color)=>box(...at(s,y,d),w,h,t,angle,color)
  const ink='#302635',glass='#283341',rose='#ed287e',blush='#ffacd3',white='#ffe6e6'
  const width=bay==='both'?l/2:l
  const h=wall-base, e=Math.min(h,5.1)
  for(let offset=0;offset<l-.01;offset+=width){
    const door=bay==='north'||(bay==='both'&&offset>0)
    const mid=offset+width/2, half=width/2
    const panel=(s,y,d,w,t,r,c)=>bar(mid+s,y,d,w,t,r,c)
    panel(0,h/2,.025,width,h,.07,rose)
    panel(0,.19,.13,width,.38,.26,'#ae205c')
    // A fan cut to the two rakes and short flat crown of the false front.
    const peak=e+2.28
    const rim=t=>at(mid+t*half,peak-2.28*Math.max(0,(Math.abs(t)-.24)/.76),.09)
    const hub=at(mid,e-.1,.09)
    for(let a=-8;a<8;a++)tri(hub,rim(a/8),rim((a+1)/8),a%2?blush:white)
    for(const [a,c] of [[-1,-.24],[-.24,.24],[.24,1]]){
      const p=rim(a),q=rim(c)
      const cap=([x,y,z])=>[x,y+.19,z]
      quad(p,cap(p),cap(q),q,ink)
    }
    panel(0,peak+.19,.15,width*.24,.22,.34,ink)
    panel(0,e-.7,.09,width,1.2,.06,blush)
    for(const side of [-1,1]){
      const s=side*width*.328,w=width*.225
      panel(s,2.04,.145,w+.19,3.38,.12,ink)
      panel(s,2.04,.216,w,3.17,.035,glass)
      // https://communitythriftstore.b-cdn.net/wp-content/uploads/2026/01/cts-frontofstore.webp
      // 2026 upload, capture date unknown. High confidence: three lights,
      // high transom and deep pink returns on the north storefront.
      // Divisions estimated from the left display (roughly 50/55/45 px).
      if(door){
        for(const edge of [-1,1]){
          panel(s+edge*(w/2+.045),2.04,.225,.09,3.36,.25,edge<0?'#c61962':'#ff519d')
          panel(s+edge*w*.18,2.04,.27,.064,3.17,.098,ink)
        }
        panel(s,2.87,.266,w,.075,.078,ink)
        panel(s,3.67,.235,w,.09,.24,ink)
        panel(s,.52,.26,w,.07,.19,ink)
      }else panel(s,2.04,.255,.075,3.23,.07,ink)
      panel(s,.46,.28,w+.22,.14,.31,rose)
      for(let j=-1;j<=1;j++){
        const a=s+j*w*.29
        panel(a,.78,.25,.47,.46,.06,['#916452','#a27b4e','#775161'][j+1])
        panel(a,1.03,.26,.51,.065,.085,'#dfb784')
      }
    }
    if(!door)continue
    const r=1.62
    panel(0,1.93,.17,2*r,3.86,.17,glass)
    const arc=(j,radius)=>at(mid+radius*Math.cos(j*Math.PI/16),3.86+radius*Math.sin(j*Math.PI/16),.27)
    for(let j=0;j<16;j++){
      tri(at(mid,3.86,.27),arc(j+1,r),arc(j,r),glass)
      quad(arc(j,r),arc(j+1,r),arc(j+1,r+.16),arc(j,r+.16),ink)
    }
    // Dark divided fanlight above the silver transom. The photographed
    // center seam ends at the door head. Heights and offsets are estimates.
    for(const side of [-1,1]){
      const shift=side*r*.32, rise=Math.sqrt(r*r-shift*shift)
      panel(shift,3.86+rise/2,.306,.05,rise,.065,ink)
      panel(side*r,1.91,.31,.075,3.82,.08,ink)
      panel(side*.92,1.76,.31,.065,3.52,.08,white)
    }
    panel(0,1.11,.31,.06,2.22,.08,white)
    for(const y of [2.22,3.52])panel(0,y,.32,2*r,.085,.09,white)
    panel(0,3.88,.32,2*r,.09,.09,ink)
    for(const s of [-.12,.12])panel(s,1.06,.39,.038,.42,.075,'#deb276')
    panel(0,3.7,.37,3.14,.24,.06,rose)
    function letters(s,y,name,w,size){
      const [a,,c]=at(mid+s,y,0)
      signs.push({name,engraved:true,theme:{tint:ink},plaque:base+y,letterHeight:size,
        projection:.32,front:{a,c,nx:dz,nz:-dx,l:w}})
    }
    letters(width*.328,4.54,'COMMUNITY',3.62,.35)
    letters(width*.328,4.07,'THRIFT STORE',3.9,.34)
    letters(-width*.328,4.32,'623 VALENCIA',3.85,.34)
    // Vehicle hides sill. Estimate a shallow concrete apron at grade,
    // with recessed joints outside the central approach and a metal sill.
    panel(0,.009,.62,3.58,.018,1.12,'#847d79')
    panel(0,.019,.62,2.18,.014,1.12,'#b5aaa0')
    for(const side of [-1,1])panel(side*1.45,.019,.62,.68,.014,1.12,'#aea59e')
    panel(0,.033,.38,1.84,.014,.13,'#bcbcb6')
    for(const s of [-5.8,-4.48]){
      for(const a of [-.34,.34])panel(s+a,.39,1.96,.064,.78,.064,ink)
      panel(s,.78,1.96,.74,.068,.068,ink)
    }
  }
}
