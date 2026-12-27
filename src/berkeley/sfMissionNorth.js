// OSM contributors via OpenFreeMap 20261220_080001_pt, 14/2620/6333.
// Metres east/south of 37.765,-122.4196. Match both ends, independent
// of winding and of which tenant happened to get the map label.
// Human references, no photo textures or training labels:
// https://noehill.com/sf/landmarks/sf215.asp (brick, arches, blade and marquee)
// https://www.sfculturalheritage.org/report/8ffeb4b3-04b7-4dba-bcac-610f0588966d
// https://data.bart.gov/sites/default/files/docs/16thStreetCSP.pdf pp.18-20
// https://commons.wikimedia.org/wiki/File:16thMission_BART_station.jpg
// https://cdn.kqed.org/wp-content/uploads/sites/10/2019/07/IMG_3945-1920x1440.jpg
// Vertical details and street furniture offsets are visual approximations.
const brick='#993f38', green='#286459', ivory='#ffe6b7', iron='#293b42'
const theatre = {
  id:'sf-victoria-2961', mark:[62,12], fronts:[
    [57.3,-2.7,64.9,-3.1,'house'],
    [53.6,1.1,57.8,.6,'left'], [64.9,.2,69.6,-.3,'right'],
    [57.8,.6,57.3,-2.7,'return'],[64.9,-3.1,64.9,.2,'return']
  ]
}
const bank = {
  id:'sf-wells-16th',mark:[-59,20],fronts:[
    [-67.8,9.6,-50.8,8.2,'bank'],[-49.8,11,-48.9,29,'plaza']
  ]
}

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const close=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.85
  const seen=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||!b.rim?.[0])continue
    for(const target of targets){
      if(seen.has(target)||Math.hypot(b.x-x-target.mark[0],b.z-z-target.mark[1])>12)continue
      const ring=b.rim[0], faces=new Map()
      for(const [a,c,u,v,kind] of target.fronts){
        const index=ring.findIndex((p,k)=>{
          const q=ring[(k+1)%ring.length]
          return close(p,a,c)&&close(q,u,v)||close(q,a,c)&&close(p,u,v)
        })
        if(index>=0)faces.set(index,{kind,paint:target.paint,reverse:!close(ring[index],a,c)})
      }
      if(faces.size!==target.fronts.length)continue
      b.campusArt={id:target.id,streetEdges:new Set(faces.keys()),faces,wall:target.paint?elevation:front}
      if(target.flat)Object.assign(b,{shape:'flat',pitched:false})
      seen.add(target)
    }
  }
  const id='sf-16th-plaza-sw',cx=x-34,cz=z+23
  const cell=data.cells.get(key(cx,cz))
  if(!cell||cell.sites.some(s=>s.art?.id===id))return
  // Guard against a future station rebuild or a different vector frame.
  if(!data.names.some(([n,u,v])=>n==='16th Street Mission'&&Math.hypot(u-x+7,v-z+8)<5))return
  const ring=[[-43,26],[-36,32],[-27,20],[-28,19],[-30,16],[-34,15]].map(([a,c])=>[x+a,z+c])
  cell.sites.push({kind:'monument',ring,x:cx,z:cz,draw:stairCourt,art:{id,x:cx,z:cz,radius:12}})
}

// A local strip parallel to an edge. Positive depth points into the street.
function strip(box,x,z,dx,dz,base){
  const angle=-Math.atan2(dz,dx)
  return (s,y,d,w,h,t,color)=>box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color)
}

function front(b,k){
  if(k.courtyard)return
  const {kind,reverse}=b.campusArt.faces.get(k.i)
  const {box,l,base,wall,signs}=k
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2,h=wall-base
  const band=strip(box,x,z,dx,dz,base)
  const label=(name,plaque,width,height,projection,tint)=>signs.push({
    name,engraved:true,theme:{tint},plaque:base+plaque,letterHeight:height,projection,
    front:{a:x+m*dx,c:z+m*dz,nx:dz,nz:-dx,l:width}
  })
  const glazing=(center,width,count,hi)=>{
    const step=width/count
    band(center,hi/2,.09,width,hi,.09,iron)
    for(let a=0;a<count;a++){
      const s=center-width/2+step*(a+.5)
      band(s,hi/2,.15,step-.105,hi-.25,.045,a%3===1?'#597885':'#445d66')
      band(s,hi-.57,.19,step,.065,.075,'#b39770')
      if(Math.abs(s-center)<step)band(s+Math.sign(center-s)*step*.32,1.15,.22,.055,.6,.1,ivory)
    }
  }
  if(kind==='bank'||kind==='plaza'){
    const red='#af2928'
    band(m,h/2,.028,l,h,.05,'#d8bd91')
    const n=kind==='bank'?3:4
    for(let a=0;a<n;a++)glazing((a+.5)*l/n,l/n-.48,4,3.17)
    band(m,3.83,.17,l,1.18,.35,red)
    band(m,3.27,.38,l,.08,.12,'#efbe5c')
    band(m,h-.16,.14,l,.32,.32,'#eee0c5')
    label('WELLS FARGO',3.86,8,.7,.37,red)
    return
  }
  band(m,h/2,.02,l,h,.055,brick)
  band(m,h-.44,.19,l,.67,.4,green)
  band(m,h-.12,.3,l,.14,.61,'#74947a')
  band(m,h-.86,.13,l,.13,.26,ivory)
  if(kind==='return')return
  const main=kind==='house'
  const spring=h-3.95
  for(const s of main?[m-2.32,m,m+2.32]:[m]){
    const r=main ? .86 : 1.07
    const point=(a,t)=>[x+dx*(s+t*Math.cos(a))+dz*.13,wall-3.95+t*Math.sin(a),z+dz*(s+t*Math.cos(a))-dx*.13]
    band(s,spring-1.35,.09,2*r,2.7,.09,iron)
    for(let a=0;a<10;a++){
      const t=a*Math.PI/10,f=t+Math.PI/10
      k.tri(point(0,0),point(f,r),point(t,r),iron)
      k.quad(point(t,r),point(f,r),point(f,r+.18),point(t,r+.18),a===4||a===5?ivory:'#ca845e')
    }
    for(const side of [-1,1]){
      band(s+side*r*.5,spring-1.35,.15,r-.1,2.56,.05,'#557178')
      band(s+side*(r+.09),spring-1.35,.145,.17,2.71,.16,'#cb7952')
    }
    band(s,spring-2.74,.18,2*r+.57,.18,.37,ivory)
    band(s,spring,.19,2*r+.31,.095,.18,green)
  }
  if(!main){
    glazing(m,l-.91,3,3.26)
    band(m,3.5,.23,l-.52,.42,.48,green)
    return
  }
  glazing(m,5.6,6,3.18)
  for(const s of [.42,l-.42])band(s,1.62,.18,.6,3.24,.38,green)
  // The map already includes a 3.3 m projection. Keep the light box
  // shallow beyond its nose and carry the blade back towards the roof.
  band(m,3.99,.44,l,1.49,.91,green)
  band(m,4,.92,l-.26,1.07,.085,'#ffedcc')
  for(const y of [3.34,4.65]){
    band(m,y,.91,l,.14,.22,'#cb5237')
    for(let a=0;a<18;a++)band((a+.5)*l/18,y,1.045,.072,.072,.065,'#ffe99d')
  }
  label('VICTORIA',4,l-.4,.72,.99,'#ffedcc')
  const blade=h-4.6
  band(m,4.72+blade/2,.88,.34,blade,1.86,green)
  for(const d of [.14,1.7])band(m,4.72+blade/2,d,.4,blade,.072,ivory)
  // Original two-sided stroke lettering, visible from either approach.
  const glyphs={V:'051025',I:'0525 1510 0020',C:'25050020',T:'0525 1510',
    O:'0020250500',R:'0005252313 1320',A:'00052520 0323'}
  for(const side of [-1,1])Array.from('VICTORIA').forEach((letter,row)=>{
    const p=(a,c)=>[x+dx*(m+side*.215)+dz*(.92+side*(a-1)*.35),
      wall-.14-(row+1)*blade/8+c*.14,z+dz*(m+side*.215)-dx*(.92+side*(a-1)*.35)]
    for(const path of glyphs[letter].split(' '))for(let a=2;a<path.length;a+=2){
      const [e,f,g,j]=Array.from(path.slice(a-2,a+2),Number)
      const scale=.054/Math.hypot((g-e)*.35,(j-f)*.14)
      const de=(j-f)*.14*scale/.35,df=(e-g)*.35*scale/.14
      k.quad(p(e+de,f+df),p(g+de,j+df),p(g-de,j-df),p(e-de,f-df),ivory)
    }
  })
}

// Southwest stair opening. Leave both ends open, preserve mapped steps,
// and use the two long diagonal boundaries of the pedestrian inner ring.
function stairCourt(site,ground,{box,tri}){
  const {x,z,ring}=site,blue='#17628d'
  const post=(a,c)=>{
    const y=ground(a,c)
    box(a,y+.58,c,.17,1.21,.17,0,blue)
    for(let j=0;j<3;j++){
      const w=.26-j*.055
      box(a,y+1.22+j*.048,c,w,.055,w,Math.PI/4,blue)
    }
  }
  for(const [first,last] of [[1,2],[0,5]]){
    const [a,c]=ring[first],[u,v]=ring[last]
    const l=Math.hypot(u-a,v-c),dx=(u-a)/l,dz=(v-c)/l
    const span=l/5
    for(let n=0;n<=5;n++){
      post(a+dx*n*span,c+dz*n*span)
      if(n===5)break
      const e=a+dx*(n+.5)*span,f=c+dz*(n+.5)*span,y=ground(e,f)
      const band=strip(box,e,f,dx,dz,y)
      for(const level of [.24,1.04])band(0,level,0,span,.084,.095,blue)
      for(const side of [-1,1]){
        for(const t of [.28,.39])band(side*span*t,.64,0,.058,.8,.058,blue)
      }
      // Original openwork rosettes in the documented saturated palette.
      const color=['#eba939','#dc563d','#37a690'][n%3]
      const at=(t,r)=>[e+dx*r*Math.cos(t),y+.64+r*Math.sin(t),f+dz*r*Math.cos(t)]
      for(let j=0;j<8;j++){
        const t=j*Math.PI/4
        const p=at(t-.36,.135),q=at(t,.41),r=at(t+.36,.135)
        tri(p,q,r,color)
        tri(r,q,p,color)
      }
      band(0,.64,0,.22,.22,.072,blue)
    }
  }
  // Narrow vertical station marker and two blue light standards set
  // clear of the diagonal stair runs and mapped perimeter footways.
  const pole=strip(box,x+11,z-12,.8,.6,ground(x+11,z-12))
  pole(0,2.15,0,.59,4.3,.37,'#19384f')
  pole(0,4.28,0,1.04,1.24,.4,'#f0eee0')
  for(const side of [-1,1]){
    const d=.216*side
    for(const s of [-1,1]){
      const tint=s<0?'#232939':'#1895bc'
      pole(s*side*.32,4.27,d,.11,s<0?.82:.48,.035,tint)
      for(const y of [3.98,4.38])pole(s*side*.2,y,d,.31,.105,.035,tint)
      pole(s*side*.073,4.18,d,.094,.39,.035,tint)
    }
  }
  for(const [a,c] of [[x-9,z-9],[x+13,z+6]]){
    const y=ground(a,c)
    box(a,y+2.66,c,.12,5.34,.12,0,blue)
    box(a,y+.37,c,.27,.79,.27,0,blue)
    box(a,y+5.45,c,.47,.39,.47,Math.PI/4,'#ffefca')
    box(a,y+5.69,c,.62,.1,.62,Math.PI/4,blue)
  }
}


// The National Register description (pp. 5–7) gives the bay sequence,
// painted-over central windows, projecting balconets and Lapidge return.
// https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/100002359.pdf
// https://ohp.parks.ca.gov/pages/1054/images/The%20Womens%20Building_SF.jpg
// Independent abstract color fields only. No MaestraPeace imagery copied.
// Shop references and stationing on the same OpenFreeMap sheet:
// https://commons.wikimedia.org/wiki/File:Tartine_bakery_exterior_in_2006.jpg
// https://s.hdnux.com/photos/01/11/14/46/19188145/10/1200x0.jpg
// https://cdn2.indagare.com/i/13256/w940
// https://commons.wikimedia.org/wiki/File:Mission_Dolores_(Mission_District).JPG
// https://commissions.sfplanning.org/hpcpackets/2019-005041COA.pdf#page=12
// East-facing church elevations. The short southern tower is viewer left.
const targets=[theatre,bank,
  {id:'sf-womens-3543',mark:[-265,398],fronts:[
    [-280.7,385.9,-277.8,385.4,'westEnd'],
    [-277.8,384.4,-268.9,383.5,'westPair'],
    [-268.4,384.9,-265.1,384.4,'portal'],
    [-265.1,383.5,-256.1,382.6,'eastPair'],
    [-256.1,383.5,-252.3,383.5,'eastEnd'],
    [-251.4,386.8,-250.5,395.8,'lapidgeNorth'],
    [-251.4,396.2,-251.4,399.5,'lapidgeCenter'],
    [-250.5,399.5,-249.5,409,'lapidgeSouth']
  ],paint:hall},
  {id:'sf-tartine-600-guerrero',mark:[-396,398],fronts:[
    [-412.4,393.4,-380.7,391.5,'bakery'],[-380.7,391.5,-380.3,404.7,'guerrero']
  ],paint:shops},
  {id:'sf-delfina-3621',mark:[-417,399],fronts:[
    [-422.3,395.3,-412.4,394.4,'delfina']
  ],paint:shops},
  {id:'sf-creamery-3692',mark:[-540,381],fronts:[
    [-523.8,384.4,-555.4,386.8,'creamery']
  ],paint:shops},
  {id:'sf-mission-adobe',mark:[-635,91],fronts:[
    [-613,81.4,-611.1,93.6,'adobe']
  ],paint:church,flat:true},
  {id:'sf-mission-basilica',mark:[-647,72],fronts:[
    [-619.1,55.4,-617.3,80,'basilica']
  ],paint:church,flat:true}
]

// Local coordinates: s increases with the recorded edge, d points outward.
function elevation(b,k){
  if(k.courtyard)return
  const {kind,reverse,paint}=b.campusArt.faces.get(k.i)
  const {box,l,base,wall,signs,tri,quad}=k
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l
  const at=(s,y,d)=>[x+dx*s+dz*d,base+y,z+dz*s-dx*d]
  const band=strip(box,x,z,dx,dz,base)
  function name(s,text,y,width,height,projection,tint){
    const [a,,c]=at(s,y,0)
    signs.push({name:text,engraved:true,theme:{tint},plaque:base+y,letterHeight:height,
      projection,front:{a,c,nx:dz,nz:-dx,l:width}})
  }
  function arch(s,y,r,rise,trim,fill,d=.16){
    const p=(j,t)=>at(s+(r+t)*Math.cos(j*Math.PI/8),y+(rise+t)*Math.sin(j*Math.PI/8),d)
    for(let j=0;j<8;j++){
      tri(at(s,y,d),p(j+1,0),p(j,0),fill)
      quad(p(j,0),p(j+1,0),p(j+1,.11),p(j,.11),trim)
    }
  }
  paint({at,band,name,arch,tri,quad,kind,l,m:l/2,h:wall-base})
}

function hall({at,band,name,arch,quad,kind,l,m,h}){
  const lap=kind.startsWith('lapidge'),center=kind==='portal'||kind==='lapidgeCenter'
  const n=/Pair|North|South/.test(kind)?2:1
  const teal='#187875',gold='#f9b846',clay='#ca5042',indigo='#364272',ink='#243d56'
  const palette=lap?[teal,indigo,clay,gold]:[indigo,clay,teal,gold]
  band(m,h/2,.03,l,h,.08,teal)
  for(let j=0;j<6;j++){
    const y=j*h/6,t=(j+1)*h/6
    const edge=(a,b)=>at(a,b+(b===0||b===h?0:Math.sin(a+2*b)*.68),.086)
    quad(edge(0,y),edge(0,t),edge(l,t),edge(l,y),palette[(j+n)%4])
  }
  band(m,h-.36,.26,l,.31,.53,'#aa5035')
  band(m,h-.62,.21,l,.14,.44,gold)
  for(let j=0;j<n;j++){
    const s=(j+.5)*l/n,w=Math.min(l/n-.44,center?2.77:2.39)
    const balcony=kind.endsWith('End')||kind==='lapidgeNorth'&&j===0||kind==='lapidgeSouth'&&j===1
    if(kind==='portal'){
      band(s,1.51,.13,2.86,3,.08,ink)
      for(const side of [-1,1]){
        band(s+side*.49,1.42,.2,.9,2.68,.075,'#648b92')
        band(s+side*1.42,3.97,.32,.29,7.94,.38,teal)
        band(s+side*1.42,7.94,.37,.48,.29,.47,gold)
      }
      band(s,3.33,1.04,4.29,.35,2.12,teal)
      band(s,3.55,1.04,4.4,.12,2.17,ivory)
      band(s,3.32,2.12,4.23,.36,.08,gold)
      name(s,"WOMEN'S BUILDING",3.32,3.95,.245,2.18,gold)
      name(s,'EDIFICIO DE MUJERES',3.98,3.12,.21,.5,teal)
    }else if(kind==='eastEnd'||kind==='lapidgeSouth'&&j===1){
      band(s,1.54,.13,w,3.06,.085,ink)
      for(let a=-2;a<=2;a++)band(s+a*w/5,1.54,.2,.05,3,.06,teal)
    }
    const y=h*.432
    band(s,y-1,.12,w,2,.055,ink)
    arch(s,y,w/2,.81,gold,ink)
    for(const side of [-1,1])band(s+side*w*.225,y-1,.19,.073,2,.09,ivory)
    band(s,y-.83,.19,w,.074,.09,ivory)
    const count=center?3:2
    for(let a=0;a<count;a++){
      const q=s+(a-(count-1)/2)*w/count,r=w/count*.39
      if(kind!=='portal'){
        band(q,h*.626,.13,2*r,1.95,.08,'#3e5e76')
        band(q,h*.626,.2,2*r,.075,.07,ivory)
      }
      const top=h*.862+(center&&a===1 ? .32 : 0)
      band(q,top-.73,.13,2*r,1.46,.08,ink)
      arch(q,top,r,.45,ivory,ink,.17)
    }
    band(s,h*.626-1.06,.22,w+.22,.13,.34,gold)
    if(balcony){
      const y=h*.626-1
      band(s,y,.44,w+.31,.18,.87,teal)
      band(s,y+.88,.83,w+.32,.085,.095,iron)
      for(let a=-4;a<=4;a++)band(s+a*w/8,y+.45,.83,.045,.9,.05,iron)
    }
    if(kind==='portal'||kind==='westEnd'){
      band(s,h+.13,.1,w+.32,.47,.33,clay)
      arch(s,h+.35,w/2,.54,gold,clay,.28)
    }
  }
}

function shops({band,name,kind,l,m,h}){
  const bakery=kind==='bakery'||kind==='guerrero',ice=kind==='creamery'
  // Bi-Rite shares this long southern edge with two other addresses.
  // Center on the mapped shop, keeping both neighbouring signs clear.
  const s=ice?10.18:kind==='bakery'?l-7.45:m
  const w=ice?8.7:kind==='bakery'?14.9:l
  const tone=ice?'#584436':bakery?'#174539':'#e1d9c6'
  const n=ice?4:bakery?6:5
  const top=Math.min(4.29,h-.14)
  band(s,top/2,.08,w,top,.17,tone)
  for(let j=0;j<n;j++){
    const q=s+w*((j+.5)/n-.5),entrance=bakery?j===(kind==='bakery'?n-1:0):j===1
    const bottom=entrance ? .075 : ice ? .91 : .54
    band(q,(3.22+bottom)/2,.184,w/n-.19,3.22-bottom,.06,j%2?'#496368':'#35515b')
    band(q,2.68,.23,w/n,.085,.1,tone)
    if(entrance){
      band(q,1.35,.24,.072,2.65,.075,tone)
      for(const side of [-1,1])band(q+side*.17,1.14,.31,.045,.59,.068,'#e7c487')
    }else band(q,bottom,.25,w/n-.08,.09,.29,'#967450')
  }
  band(s,top,.32,w,.19,.66,tone)
  if(ice)name(s,'ICE CREAM',3.72,5.7,.69,.25,'#ad3641')
  if(!bakery&&!ice){
    name(s,'DELFINA',3.7,6,.77,.25,tone)
    for(const a of [-2.7,0,2.7]){
      band(s+a,4.42,.46,.06,.06,.92,iron)
      band(s+a,4.31,.88,.23,.19,.19,iron)
    }
  }
  if(ice||kind==='bakery'){
    const q=s+(ice?1.5:-1.6)
    for(const d of [.59,.75,.91])band(q,.48,d,2.85,.074,.145,'#ac774c')
    for(const a of [-1.12,1.12])band(q+a,.21,.75,.092,.49,.49,iron)
  }
}

function church({at,band,arch,tri,quad,kind,l,m,h}){
  const lime='#fff2da',ochre='#d6b488',wood='#633e2c',tile='#b35639',shadow='#413835'
  const cross=(s,y,d,size)=>{
    band(s,y+size*.5,d,.13,size,.14,wood)
    band(s,y+size*.68,d,size*.58,.125,.15,wood)
  }
  function door(s,r,y){
    band(s,y/2,.15,2*r,y,.16,wood)
    arch(s,y,r,r*.92,ochre,wood,.24)
    for(const side of [-1,1]){
      band(s+side*(r+.18),y/2,.25,.3,y,.38,ochre)
      band(s+side*r*.56,y*.55,.25,r*.7,y*.75,.065,'#80533a')
    }
    band(s,y/2,.26,.059,y,.06,shadow)
  }
  band(m,h/2,.03,l,h,.08,lime)
  if(kind==='adobe'){
    door(m,1.46,2.7)
    // Four fluted supports below the timber gallery.
    for(const t of [-4.51,-2.54,2.54,4.51]){
      for(let a=-2;a<=2;a++)band(m+t+a*.144,2.32,.62+.15*Math.cos(a*.75),.17,4.6,.8,lime)
      for(const y of [.27,4.46])band(m+t,y,.68,1.01,.48,1.06,ochre)
    }
    band(m,4.83,.71,l,.27,1.51,wood)
    band(m,5.76,1.43,l,.097,.1,wood)
    for(let a=0;a<33;a++)band(.21+a*(l-.42)/32,5.34,1.43,.065,.85,.066,wood)
    for(const t of [-2.38,0,2.38]){
      const s=m+t,y=h-(t===0 ? .49 : .92)
      band(s,y-.72,.14,1.32,1.45,.11,shadow)
      arch(s,y,.66,.65,ochre,shadow,.2)
      band(s,y-.34,.26,.51,.61,.32,'#a57d47')
      band(s,y-.66,.26,.84,.12,.46,'#c7a161')
    }
    const ridge=h+2.28
    tri(at(0,h,.1),at(m,ridge,.1),at(l,h,.1),lime)
    tri(at(l,h,-44),at(m,ridge,-44),at(0,h,-44),lime)
    for(const side of [-1,1]){
      const edge=m+side*(m+.33)
      const a=at(edge,h-.08,.71),b=at(m,ridge+.07,.71)
      const c=at(m,ridge+.07,-44),d=at(edge,h-.08,-44)
      if(side>0)quad(a,b,c,d,tile)
      else quad(d,c,b,a,tile)
    }
    cross(m,ridge,.02,1.43)
    return
  }
  const stone='#e4ccac'
  door(m,2.16,3.72)
  band(m,9.6,.17,3.56,3.67,.17,shadow)
  arch(m,11.4,1.78,1.68,ochre,shadow,.28)
  for(const side of [-1,1]){
    for(const d of [3.14,4.03]){
      const s=m+side*d
      band(s,6.78,.49,.59,13.56,.84,stone)
      for(const y of [.56,6.54,13.22])band(s,y,.62,.87,.56,1.12,ochre)
    }
    const s=m+side*8.97,tall=side<0
    door(s,1.25,2.86)
    for(const edge of [-2.44,2.44])band(s+edge,h/2,.38,.63,h,.69,stone)
    for(const y of [5.15,11.15,h])band(s,y,.34,6.19,.39,.83,ochre)
    // The upper stages are exterior silhouette detail only.
    const stages=tall?2:1
    for(let j=0;j<stages;j++){
      const y=h+j*5.05,w=5.69-j*.77
      band(s,y+2.5,-2.46,w,5.04,w,stone)
      band(s,y+4.9,-2.46,w+.44,.39,w+.44,ochre)
      const face=w/2-2.46+.055
      band(s,y+1.71,face,2.38,2.45,.09,shadow)
      arch(s,y+2.93,1.19,1.19,lime,shadow,face+.051)
      for(const a of [-1,1])band(s+a*w*.4,y+2.44,face,.36,4.84,.46,lime)
    }
    const y=h+5.05*stages
    function dome(row,j){
      const angle=j*Math.PI/6,r=(tall?2.22:2.65)*Math.cos(row*Math.PI/8)
      return at(s+r*Math.cos(angle),y+2.93*Math.sin(row*Math.PI/8),-2.46+r*Math.sin(angle))
    }
    for(let row=0;row<4;row++)for(let j=0;j<12;j++)
      quad(dome(row,j),dome(row,j+1),dome(row+1,j+1),dome(row+1,j),tall?'#ad7659':'#568578')
    cross(s,y+2.85,-2.46,1.68)
  }
  arch(m,h,5.73,2.74,ochre,stone,.21)
  band(m,6.75,.54,11.72,.46,1.21,ochre)
  cross(m,h+2.72,.05,1.68)
}
