// OSM contributors, ODbL. Esri World Imagery and Google Street View, March 2025,
// 2433 and 2441 Durant Ave. Dimensions, concealed returns and passage depth inferred.
import {installed,replaceDefault} from '../outline.js'
const fronts=[
  [431330584,8113,-8383,8343,-6603,7.05],
  [431330563,8343,-6603,8576,-4823,8.45]
]
const guard=['hidden','lift','tiered','owner','reserved','claimed','entry','entryId',
  'arrivalDoor','plan','part','planOnly','model','draw','profile','edited','reviewedShell',
  'surveyHeight','colonnade','mappedCanopy','mappedPost','residence','anchor','roofHeight']
function eligible(h){
  return !installed(h)&&!guard.some(k=>h[k])&&!h.doors?.length&&h.rim.length===1&&
    (h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4)&&
    (!h.shape||h.shape==='flat')&&(!h.levels||h.levels===2)
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  arcadeRoof(data,frame,i,j)
  for(const [way,a,b,c,d,height] of fronts){
    const [x,z]=point(a,b),[u,v]=point(c,d),L=Math.hypot(u-x,v-z)
    const C=(u-x)/L,S=(v-z)/L,yaw=-Math.atan2(S,C)
    const local=([p,q])=>[(p-x)*C+(q-z)*S,(p-x)*S-(q-z)*C]
    const world=(t,r)=>[x+C*t+S*r,z+S*t-C*r]
    const hits=[]
    for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
      const ring=h.rim?.[0]?.map(local)
      if(!ring||!ring.some(([t,r])=>Math.hypot(t,r)<1.2)||
         !ring.some(([t,r])=>Math.hypot(t-L,r)<1.2))continue
      hits.push({cell,h,ring})
    }
    if(hits.length!==1||!eligible(hits[0].h))continue
    const {cell,h,ring}=hits[0],shop=way===431330584
    const id='southside/sather-lane/'+way
    const gaps=shop?[[.39*L,.57*L,9]]:[[.06*L,.245*L,2.8],[.74*L,.94*L,2.3]]
    // The street recess serves the upstairs offices. The covered public walk
    // follows OSM path 428833982, through the separate 2.5 m notch to its west.
    const walls=[]
    const bays=shop?shopfronts():[]
    for(let k=0;k<ring.length;k++){
      const [p,q]=ring[k],[t,r]=ring[(k+1)%ring.length]
      if(Math.max(Math.abs(q),Math.abs(r))<.86||Math.hypot(p-t,q-r)<.03)continue
      // Cut the recessed entrance and the rear notch at walking height.
      if(shop&&Math.min(p,t)>-1.7&&Math.max(p,t)<4.9&&
          (Math.max(q,r)<4.6||Math.min(q,r)>34))continue
      walls.push([p,q,t,r])
    }
    let cursor=shop?2.55:0
    for(const [l,r,depth] of gaps){
      walls.push([cursor,0,l,0],[l,0,l,depth],[r,0,r,depth],[l,depth,r,depth])
      cursor=r
    }
    walls.push([cursor,0,L,0])
    for(const {x,a,b,side} of bays){
      const back=x+side*2.1
      walls.push([x,a,x,a+1.05],[x,a+2.45,x,b],[x,a,back,a],[back,a,back,b],[back,b,x,b],
        [x+side*1.35,a+2.68,x+side*1.35,b-.2])
    }
    function blockedAt(px,pz){
      const [t,r]=local([px,pz])
      return walls.some(([p,q,u,v])=>{
        const dx=u-p,dz=v-q
        const s=Math.min(1,Math.max(0,((t-p)*dx+(r-q)*dz)/(dx*dx+dz*dz)))
        return Math.hypot(t-p-s*dx,r-q-s*dz)<.18
      })
    }
    function draw(building,{box,tri,ground,T,signs,glassSheet}){
      const Y=building.base??ground(h.x,h.z),H=(building.eave??Y+height)-Y
      const cream=shop?'#d6c9ad':'#dfceae',iron='#2b2827',blue='#203f70'
      const stone='#996446',glass='#25373c',orange='#d97140',floor=shop?3.75:4.18
      function part(t,r,y,w,ht,depth,color){
        const [X,Z]=world(t,r)
        box(X,Y+y,Z,w,ht,depth,yaw,color)
      }
      // Small raised letters on the arcade and both faces of the blade sign.
      const glyph={S:'74717',A:'25755',T:'72222',H:'55755',E:'74647',R:'65655',L:'44447',N:'57775',K:'55655',I:'72227',P:'65644',"'":'22000'}
      function letter(ch,stamp){
        if(!glyph[ch])return
        Array.from(glyph[ch],(bits,j)=>{
          for(let i=0;i<3;i++)if(bits&(4>>i))stamp(i-1,2-j)
        })
      }
      if(shop){
        Array.from('SATHER LANE',(ch,k)=>{
          const u=(k-5)*.327
          letter(ch,(i,j)=>{
            const d=u+i*.069
            part(1.26+d,-1.89,4.33-.64*(d/1.94)**2+j*.055,.07,.056,.032,blue)
          })
        })
        shade(.42*L,.585*L,6.43,.74,blue)
        // Display lights and menu cards behind the low rail.
        for(const s of [.21,.272,.644,.731,.89]){
          part(L*s,-.24,2.43,.67,.048,.04,'#ffda95')
          part(L*s,-.237,1.21,.48,.58,.036,'#eee1bd')
          for(let j=0;j<3;j++)part(L*s,-.26,1.35-j*.116,.36,.047,.025,j?'#967251':'#b44332')
        }
      }else{
        Array.from("KIP'S",(ch,k)=>letter(ch,(i,j)=>{
          for(const side of [-1,1])part(.32*L+side*.109,-.68-side*i*.095,H-.03-k*.405+j*.061,.034,.062,.097,iron)
        }))
        for(const s of [.342,.44,.551,.66]){
          part(s*L,-.246,1.76,.43,2.17,.04,'#8a8781')
          for(let j=-1;j<=1;j++)part(s*L+j*.13,-.27,1.76,.043,2.17,.031,'#6b6866')
        }
      }
      const rim=building.rim[0]
      for(const f of T.ShapeUtils.triangulateShape(rim.map(([X,Z])=>new T.Vector2(X,Z)),[])){
        const [A,B,D]=f.map(k=>[rim[k][0],Y+H,rim[k][1]])
        tri(A,D,B,shop?'#88867b':'#a39d8e',true)
      }
      for(const [p,q,t,r] of walls){
        const [X,Z]=world((p+t)/2,(q+r)/2),w=Math.hypot(t-p,r-q)
        const ang=yaw+Math.atan2(r-q,t-p)
        const front=q===0&&r===0,inside=Math.max(q,r)<=9.01&&Math.min(p,t)>.1&&Math.max(p,t)<L-.1
        const top=front||inside?floor:H
        box(X,Y+(top-.5)/2,Z,w,top+.5,.18,ang,front&&!shop?stone:inside?'#86735c':cream)
        if(!front&&!inside)box(X,Y+H+.11,Z,w,.24,.23,ang,'#b7afa1')
      }
      part(L/2,0,(H+floor)/2,L,H-floor,.22,cream)
      part(L/2,-.025,H+.11,L,.23,.29,cream)
      for(const [l,r,depth] of gaps){
        part((l+r)/2,depth/2,floor-.16,r-l,.32,depth,shop?blue:stone)
        for(const t of [l,r])part(t,-.08,(floor-.3)/2,.15,floor-.3,.2,shop?blue:stone)
        for(let k=0;k<3;k++)part((l+r)/2,depth*(k+.5)/3,floor-.34,.4,.04,.24,'#fff2c3')
      }
      function windowBay(l,r,lo,hi,n,trim){
        const width=(r-l)/n
        part((l+r)/2,-.137,(lo+hi)/2,r-l,hi-lo,.07,trim)
        for(let k=0;k<n;k++){
          const t=l+(k+.5)*width
          part(t,-.183,(lo+hi)/2,width-.085,hi-lo-.13,.045,k%2?glass:'#354950')
          part(t,-.213,hi-.42,width,.055,.06,trim)
        }
        part((l+r)/2,-.21,lo,r-l+.12,.1,.28,trim)
      }
      function shade(l,r,y,depth,color){
        for(let k=0;k<5;k++)part((l+r)/2,-.2-depth*(k+.5)/5,y-k*.085,r-l,.105,depth/5+.02,color)
        part((l+r)/2,-.2-depth,y-.42,r-l,.18,.065,color)
      }
      function rail(l,r,y,out,color,n){
        for(let k=0;k<=n;k++)part(l+(r-l)*k/n,out,y+.45,.038,.9,.04,color)
        for(const dy of [.08,.9])part((l+r)/2,out,y+dy,r-l,.055,.07,color)
      }
      // Paved shop approaches, cut at the measured lot line. Follow the terrain
      // rather than projecting an elevated slab across a doorway.
      function paving(a,b,near,far,tint){
        const points=[[a,near],[a,far],[b,far],[b,near]].map(([t,r])=>{
          const [X,Z]=world(t,r)
          return [X,ground(X,Z)+.023,Z]
        })
        tri(points[0],points[1],points[2],tint,true)
        tri(points[0],points[2],points[3],tint,true)
      }
      for(let k=0;k<10;k++)for(let row=0;row<2;row++)
        paving(k*L/10+.012,(k+1)*L/10-.012,-.12-row*1.18,-1.28-row*1.18,
          (row+k)%3?'#bdb5a7':'#b7afa2')
      if(shop){
        drawArcade(bays,world,part,signs,glassSheet,paving,Y,C,S)
        // OSM node 8197378569, street-facing frozen yogurt counter.
        const [sx,sz]=world(4.34,-.3)
        signs.push({name:'Yogurt Park',engraved:true,light:true,theme:{tint:'#255c84'},projection:1.11,
          plaque:Y+2.79,letterHeight:.47,front:{a:sx,c:sz,nx:-S,nz:C,l:3.35}})
        // 2427 Durant looking east. The parking opening is below the west wing.
        // Use the surveyed corner, leaving the actual grade and path walkable.
        const west=Math.min(...ring.filter(([,r])=>Math.abs(r)<.86).map(([t])=>t))
        if(west < -4){
          const span=-west
          part(west/2,0,(H+2.42)/2,span,H-2.42,.18,cream)
          part(west/2,-.09,2.48,span,.16,.23,blue)
          part(west/2,.06,H+.1,span,.22,.31,blue)
          for(const t of [west+.15,-.16])part(t,0,1.14,.28,2.57,.32,cream)
          for(const t of [west+.23*span,west+.51*span,west+.79*span])
            windowBay(t-.75,t+.75,4.12,5.78,2,cream)
          for(const t of [west+.24,-.25]){
            part(t,2.4,.29,.2,.64,4.7,'#999180')
            part(t,2.4,.64,.24,.085,4.72,blue)
          }
        }
        for(const [l,r] of [[2.6/L,.38],[.58,1]]){
          part((l+r)*L/2,-.34,.14,(r-l)*L,.26,.68,'#a79e91')
          part((l+r)*L/2,-.67,.25,(r-l)*L,.105,.095,blue)
        }
        windowBay(2.7,L*.39-.18,.46,3.02,5,blue)
        windowBay(L*.57+.18,L-.22,.46,3.02,6,blue)
        shade(2.6,L*.39,3.22,1.12,'#285689')
        shade(L*.57,L*.82,3.22,1.12,'#178564')
        shade(L*.82,L-.1,3.22,1.12,'#d9d2bd')
        for(const [l,r] of [[.03,.205],[.215,.39],[.42,.585],[.625,.8],[.81,.975]]){
          const t=(l+r)*L/2,w=(r-l)*L
          windowBay(l*L+.1,r*L-.1,4.06,6.3,3,blue)
          part(t,-.65,4,w,.16,1.32,cream)
          part(t,-.68,6.55,w,.17,1.38,blue)
          part(t,-1.36,6.52,w,.14,.08,orange)
          rail(t-w/2,t+w/2,4.08,-1.27,blue,7)
        }
        // Curved arcade canopy spans the clear passage.
        for(let k=0;k<21;k++){
          const f=(k-10)/10,t=1.26+f*1.94,y=4.33-.64*f*f
          part(t,-.88,y,.2,.095,1.86,k%5?'#859da1':blue)
          part(t,-1.8,y,.2,.34,.14,orange)
          part(t,-1.81,y-.2,.2,.07,.15,blue)
        }
        for(const [l,r] of [[.3,.38],[.58,.67]])rail(l*L,r*L,.1,-.55,blue,6)
        for(const [west,north,count] of [[18,14,5],[18,18,3],[18,22,5],[18,25,5],[11.5,25,5]]){
          part(L-west,north,H+.14,count*1.17+.18,.28,1.62,'#b4b1a6')
          for(let k=0;k<count;k++)part(L-west+(k-(count-1)/2)*1.17,north,H+.33,1.06,.11,1.43,'#c9d6d5')
        }
      }else{
        for(let k=0;k<22;k++){
          const y=.08+k*.18
          for(const [l,r] of [[0,.06],[.245,.74],[.94,1]])
            part((l+r)*L/2,-.1,y,(r-l)*L,.153,.043,['#aa7959','#986043','#b58262'][k%3])
        }
        windowBay(.31*L,.685*L,.58,3.39,5,iron)
        part(L/2,-.48,floor,L,.22,1.09,iron)
        for(let k=0;k<3;k++)windowBay((k+.115)*L/3,(k+.885)*L/3,floor+.14,H-1.13,4,iron)
        rail(.15,L-.15,floor+.1,-.97,iron,52)
        for(const [dy,depth,color] of [[.92,.42,iron],[.65,.65,'#483e37'],[.42,.32,cream]])
          part(L/2,-depth/2,H-dy,L+.1,.18,depth,color)
        part(.32*L,-.68,H-.85,.19,2.12,1.3,'#d9cbb2')
      }
    }
    const shell=replaceDefault(cell,h,{id,height,draw,blockedAt})
    if(shop)shell.campusArt.components=bays.map((bay,k)=>({id:id+'/display/'+k,glass:true,lightSource:false}))
  }
}

// OpenFreeMap 20261227_080001_pt, z14/2627/6327 POIs in south-to-north
// order. Unit C is confirmed by theinkstone.com. Bay widths, fittings,
// colors and the position of Unit C along the west wall are estimates.
function shopfronts(){
  const shops=[
    ['Shear Perfection','#744765'],['Vendizone','#316886'],
    ['Han Jul Kimbab','#b85a3f'],['Riya Beauty Parlour','#885369'],
    ['Poké Bar','#207869'],['HanKki','#944331']
  ]
  return shops.map(([name,tint],k)=>({name,tint,side:1,x:2.55,a:k*5.85,b:(k+1)*5.85}))
    .concat(['', 'The Ink Stone', ''].map((name,k)=>({
      name,tint:['#336a61','#2c4259','#905449'][k],side:-1,x:0,a:11.7*k,b:11.7*(k+1)
    })))
}

function drawArcade(bays,world,part,signs,glassSheet,paving,Y,C,S){
  const trim='#31485d',ivory='#f3ead6'
  for(let k=0;k<35;k++){
    paving(.01,2.54,k,k+.99,k%2?'#c6b596':'#d0bfa2')
    if(k%4===1){
      part(1.27,k,3.38,2.55,.15,.15,trim)
      part(1.27,k,3.27,1.05,.07,.27,'#fff0b4')
    }
  }
  part(1.27,17.55,3.57,2.57,.19,35.1,ivory)
  for(const {x,a,b,name,side,tint} of bays){
    const p=(d,r,y,w,h,l,color)=>part(x+side*d,r,y,w,h,l,color)
    const mid=(a+b)/2,span=b-a
    p(2.1,mid,1.57,.15,3.86,span,ivory)
    p(1,mid,3.43,2.1,.18,span,ivory)
    for(const r of [a,b])p(1,r,1.57,2.17,3.86,.12,trim)
    p(0,mid,3.04,.16,.84,span,tint)
    p(0,a+.52,1.2,.16,2.9,1.05,trim)
    p(0,(b+a+2.45)/2,.1,.18,.65,span-2.45,trim)
    const point=r=>{const [u,v]=world(x,r);return [u,Y+.42,v]}
    glassSheet(point(a+2.45),point(b),2.24)
    for(let r=a+2.45;r<b;r+=1.68)p(0,r,1.52,.12,2.28,.06,trim)
    for(let r=a+2.9;r<b-.33;r+=.87){
      p(1.35,r,.47,.53,.98,.87,'#a2724b')
      p(1.35,r,1,.64,.09,.87,ivory)
      for(let j=0;j<3;j++){
        const h=side<0?.48+.19*j:.23+.07*j
        p(1.3,r+(j-1)*.23,1.04+h/2,.2,h,.16,[tint,'#e7b65b','#617e72'][j])
      }
    }
    if(name){
      const r=mid
      const [u,v]=world(x,r)
      signs.push({name,engraved:true,light:true,theme:{tint},projection:.09,
        plaque:Y+3.02,letterHeight:.6,front:{a:u,c:v,nx:-side*C,nz:-side*S,l:4.7}})
    }
  }
}

// The northern roof is a separate eight-vertex tile feature. A stock
// building extrusion here would seal the entire walk north of the shops.
function arcadeRoof(data,frame,i,j){
  const pins=[[3328,1497],[3334,1496],[3347,1577],[3350,1577],[3352,1588],[3340,1590],[3337,1578],[3342,1577]]
  const at=([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]
  const points=pins.map(at),hits=[]
  for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(ring?.length===8&&points.every(([x,z])=>ring.some(([u,v])=>Math.hypot(x-u,z-v)<.24)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(!eligible(h))return
  function draw(b,{box,ground,signs}){
    const [x,z]=at([3331,1496.5]),[u,v]=at([3344.5,1577])
    const length=Math.hypot(u-x,v-z),C=(v-z)/length,S=(u-x)/length,yaw=Math.atan2(S,C)
    function panel(r,w,d,y,t,color){
      const X=x+r*S,Z=z+r*C
      box(X,ground(X,Z)+y,Z,w,t,d,yaw,color)
    }
    for(let k=0;k<12;k++){
      const d=length/12
      panel((k+.5)*d,2.84,d+.05,3.83,.19,'#a9babe')
      panel(k*d,2.84,.13,3.65,.21,'#344f65')
      panel(k*d,1.08,.19,3.51,.07,'#fff0b4')
    }
    panel(length+2.8,5.75,5.68,3.83,.19,'#a9babe')
    panel(0,2.84,.24,3.38,.64,'#26496c')
    signs.push({name:'SATHER LANE',engraved:true,light:true,theme:{tint:'#26496c'},projection:.13,
      plaque:ground(x,z)+3.38,letterHeight:.47,front:{a:x,c:z,nx:-S,nz:-C,l:2.72}})
  }
  replaceDefault(cell,h,{id:'southside/sather-lane/canopy',height:4,draw,blockedAt:()=>false})
}
