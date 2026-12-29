// 中和殿 · Beijing, inspected 2026-12-28. Same reviewed origin as Taihe Dian.
// https://www.dpm.org.cn/explore/building/236464.html (3x3 bays, galleries,
// gilded finial, yellow glazed pyramidal roof, doors and axial relief)
// https://img.dpm.org.cn/Uploads/File/2024/06/08/%E6%96%87%E5%8D%8E%E9%A3%9E%E7%BE%BD%E9%9B%86-u666430e897e64.pdf#page=6
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (public grounds)
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Building features 6384630642 / 88543513, terrace 88543090. Preserve
// the surrounding multipolygon and its voids. Also replace the separate stair prism.
// https://img-rs.huanqiucdn.cn/dp/api/files/image/68a46cc04048c50d1e38046ae62d98d2c5.jpg
// https://imaginoso.com/files/china/beijing/2506-forbidden-city-hall-central-harmony-south-elevation-4613.jpg
// https://www.merveilles-du-monde.com/Cite-interdite/images/Description/Pavillon-de-l-harmonie-du-milieu-03.jpg
// https://img.redocn.com/sheying/20160430/beijinggugongzhonghedianneijing_6249773.jpg
// Front gates, three open bays with viewing guards and throne observed.
// Scaled estimates for stairs, floor, eave curve, lattice and furnishings.
// No public admission inferred. No indoor map, seating action or glass.
// A thin finish over the shared upper course returns to Taihe via both
// shoulders. Heights follow its existing 9 m datum, not absolute survey.
const angle=-.02646,c=Math.cos(angle),s=Math.sin(angle)
const ox=-.25,oz=-64.4,deck=9.06,y=deck+.72
const red='#aa3628',wood='#70251e',gold='#e3ad43',ink='#322e28',jade='#36766c',
  blue='#193f58',stone='#dbd3c2',signs=[-1,1]
const point=(x,z)=>[x*c-z*s,x*s+z*c]
export function central(parts){
  const pieces=[]
  function add(x,z,w,d,lo,hi,t,hit=true,shape='',a=0){
    const b=[...point(x,z),w,d,angle+a]
    const part={b,y:[lo,hi],w:t,taiheMember:true,taiheStone:true,central:true,stair:shape==='step'}
    if(hit)parts.push(part)
    pieces.push({x,z,w,d,lo,hi,t,shape,a})
  }
  // Upper terrace edges from the neck and shoulders of the mapped ring.
  // Split at the rear plinth edge, keeping the southern apron untouched.
  for(const k of signs)add(k*43.205,0,19.59,39.65,0,deck,stone,true,'pave')
  add(0,-25.9125,106,12.175,0,deck,stone,true,'pave')
  add(-1.25,-57.5,43.5,51,0,deck,stone,true,'pave')
  function rail(x,z,length,side=false,fence=false){
    const t=fence?red:stone
    const bar=(u,w,d,l,h,t,hit)=>add(side?x:x+u,side?z+u:z,side?d:w,side?w:d,deck+l,deck+h,t,hit)
    bar(0,length,.19,0,.38,t,true)
    bar(0,length,.21,.83,1.02,t,true)
    const n=Math.ceil(length/(fence ? .43:1.95))
    for(let i=0;i<n;i++)bar((i+.5)*length/n-length/2,fence ? .1:.22,.22,.38,1.15,t,false)
  }
  for(const k of signs){
    rail(k*52.78,-6.0875,51.825,true)
    rail(k>0?36.75:-38,-31.8,k>0?32.5:30)
    for(const [a,b] of (k>0?[[-83,-61.85],[-55.05,-32]]:[[-83,-62],[-54,-32]]))rail(k>0?20.28:-22.78,(a+b)/2,b-a,true)
  }
  rail(ox,oz+15.2,31,false,true)
  const B=(x,z,w,d,l,h,t,hit=false,shape='',a=0)=>add(ox+x,oz+z,w,d,y+l,y+h,t,hit,shape,a)
  // Separate the fired-brick bed from the marble gallery, with a
  // single bearing face beneath each and a continuous public floor.
  B(0,0,15.44,15.44,-.72,0,ink,true)
  for(const k of signs){
    B(0,k*9.61,23,3.78,-.72,0,stone,true,'pave')
    B(k*9.61,0,3.78,15.44,-.72,0,stone,true,'pave')
  }
  for(const k of signs){
    for(let i=0;i<4;i++){
      const v=k*(13.25-i*.5),top=-.54+i*.18
      B(v,0,.5,4,-.72,top,stone,true,'step')
      for(const x of [-6,0,6])B(x,v,4,.5,-.72,top+(x?0:.34),x?stone:'#b8aa90',true,'step')
    }
  }
  // The outer colonnade and inner room share one plinth. No middle
  // column or floor step across the sightline.
  for(const k of signs)for(const i of [-10.7,-3.56,3.56,10.7]){
    for(const [x,z] of [[i,k*10.7],...(Math.abs(i)<4?[[k*10.7,i]]:[])]){
      B(x,z,1,1,0,.36,stone,true,'post')
      B(x,z,.78,.78,.36,6.5,red,true,'post')
      for(let j=0;j<4;j++){
        const w=1+j*.42
        B(x,z,w,w,6.5+j*.27,6.77+j*.27,j%2?jade:gold)
      }
    }
  }
  for(let face=0;face<4;face++){
    const a=face*Math.PI/2
    const F=(u,v,w,d,l,h,t,hit=false)=>B(u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),w,d,l,h,t,hit,'',a)
    for(const [l,h,t] of [[5.94,6.1,gold],[6.1,6.48,blue],[6.48,6.6,jade],[7.52,7.96,jade],[7.96,8.1,gold]])
      F(0,10.7,22,.66,l,h,t)
    for(let j=-10;j<=10;j++)F(j,11.05,.52,.06,6.19,6.38,gold)
    // One shared pier per corner. Stop lintels against the adjacent
    // return and meet the underside of the ceiling at +8.10.
    F(0,8,face%2?15.66:16.34,.34,4.55,8.1,wood,true)
    for(const x of [-2.67,2.67,8])F(x,8,.54,.54,0,4.55,red,true)
    for(const u of [-5.34,0,5.34]){
      if(face===0){
        // Open folded leaves and a real two-rail barrier in each bay.
        for(const k of signs){
          F(u+k*2.23,7.29,.32,1.62,0,4.55,wood,true)
          F(u+k*2.23,8.13,.21,.06,.41,4.39,gold)
        }
        for(const h of [.34,1.16])F(u,8.45,4.79,.12,h-.06,h+.06,'#9b7a49',true)
        for(let j=-8;j<=8;j++)for(const [lo,hi] of [[0,.28],[.4,1.10]])
          F(u+j*.28,8.45,.052,.06,lo,hi,ink,true)
      }else{
        // Museum 236464 specifies four leaves in the centre bay on
        // each return and at the back. No passage through these doors.
        const span=u?4.79:4.8
        const middle=u?Math.sign(u)*5.335:0
        if(u)F(middle,8,span,.24,0,1.4,'#626363',true)
        else for(let i=0;i<4;i++){
          const x=(i-1.5)*1.2
          F(x,8,1.2,.24,0,1.4,wood,true)
          F(x,8.15,1.01,.06,.21,1.18,red)
          for(const k of signs)F(x+k*.555,8.245,.09,.07,0,4.55,red)
          F(x,8.19,1.02,.14,1.26,1.4,gold)
        }
        F(middle,8,span,.2,1.4,4.55,'#c4b9a5',true)
        for(const k of signs){
          for(let j=-8;j<=8;j++)F(middle+j*.28,8+k*.13,j%4 ? .038:.11,.06,1.4,4.55,wood)
          for(let j=0;j<9;j++)F(middle,8+k*.185,span,.05,1.48+j*.37,1.53+j*.37,wood)
        }
      }
    }
  }
  B(0,11.15,2.1,.18,6.13,7.68,gold)
  B(0,11.28,1.92,.08,6.21,7.6,blue)
  B(0,0,24.4,24.4,8.1,8.37,wood,true)
  B(0,0,23,23,8.37,8.65,blue)
  // Dark fired floor, stepped rug, gilded screen and yellow cushion.
  for(let i=0;i<3;i++)B(0,-1,8-i*.42,6-i*.42,i===0?0:.035+i*.15,.185+i*.15,i===2?'#807965':wood)
  for(const j of [-1,0,1]){
    const h=j?3.3:4.1
    B(j*1.52,-2.62,1.52,.26,.485,h,red)
    B(j*1.52,-2.45,1.29,.08,.76,h-.23,gold)
    B(j*1.52,-2.38,1.17,.06,.85,h-.33,'#c48954')
    B(j*1.52,-2.62,1.52,.4,h,h+.18,gold)
    B(j*1.52,-2.62,.67,.5,h+.18,h+.41,gold,false,'post')
  }
  B(0,-1,2.28,1.37,.485,1.1,wood)
  B(0,-1,2.1,1.23,1.1,1.34,gold)
  B(0,-1.61,2.23,.16,1.34,2.07,wood)
  B(0,-1.5,1.83,.1,1.34,1.82,gold)
  for(const k of signs){
    B(k*1.06,-1,.15,1.12,1.34,1.59,wood)
    B(k*3.45,-2,.62,.62,.485,8.1,wood,false,'post')
    // Yellow hanging panels flanking the throne in the south view.
    B(k*3.45,-1.65,.48,.08,1.28,6.85,gold)
    for(const level of [1.28,6.77])B(k*3.45,-1.57,.54,.08,level,level+.08,wood)
    for(const sign of signs)B(k*3.45+sign*.21,-1.6,.025,.02,1.36,6.77,red)
    for(const u of [1.48,3.45]){
      B(k*u,2.38,.62,.62,0,.19,gold,false,'post')
      for(const j of signs)B(k*u+j*.17,2.38,.1,.12,.19,1.22,red)
      B(k*u,2.38,.64,.64,1.22,1.36,wood,false,'post')
      B(k*u,2.38,.4,.4,1.36,1.98,gold,false,'post')
    }
  }
  // OFM 88543090 also has a separate four-corner east flight, rendered
  // as a 9 m building across the rail opening. Match its unrotated points
  // only. Keep all three large terrace rings and the opposite approach.
  const corners=[[19.6,-55.9],[19.1,-62.8],[41.6,-63.2],[41.6,-56.4]]
  function eastFlight(h,cx,cz){
    return !h.lift&&!h.model&&!h.edited&&Math.abs(h.height-9)<.1&&
      h.rim?.length===1&&h.rim[0].length===4&&corners.every(([u,v])=>
        h.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.85))
  }
  // Palace Museum side stair, scaled to the mapped toe and upper deck.
  // Three estimated runs. Each final tread includes its level landing.
  const eastZ=-58.45,toe=43.2,steps=[]
  const eastPaving=(x,z)=>x>=20.5&&x<=toe&&Math.abs(z-eastZ)<=3.4
  let edge=toe
  for(const landing of [35.4,27.8,20.5]){
    const start=edge
    for(let i=1;i<=16;i++){
      const inner=i===16?landing:start-i*.4
      const x=(edge+inner)/2,w=edge-inner,top=deck*(steps.length+1)/48
      steps.push({inner,top,outer:edge})
      add(x,eastZ,w,6.8,0,top,stone,true,'step')
      for(const k of signs){
        const z=eastZ+k*3.24
        add(x,z,w,.32,top,top+.34,'#c5bba8')
        // Butt each coping stone to the adjacent riser. The short
        // vertical return closes the gap between successive drops.
        const cap=top+.81
        add(x,z,w,.24,cap,cap+.16,stone)
        if(steps.length>1)add(edge-.04,z,.08,.24,cap-deck/48+.16,cap,stone,false)
        if(i%4===1||i===16){
          add(x,z,.23,.23,top+.34,cap,stone,true,'post')
          add(x,z,.28,.28,cap+.16,cap+.23,'#b8ac98',false)
          add(x,z,.24,.24,cap+.23,cap+.39,stone,true,'post')
        }
      }
      edge=inner
    }
  }
  // The map follows the visible edges. Neither the central relief
  // nor the throne room is part of the public walking surface.
  const porch=pieces.filter(p=>p.shape==='step'&&p.lo===deck&&p.t===stone)
  function walkMap(ctx,x,z){
    ctx.save()
    ctx.translate(x,z)
    ctx.rotate(angle)
    baoHD.walkMap(ctx)
    ctx.fillStyle='#e1d7c4'
    ctx.fillRect(20.5,eastZ-3.4,toe-20.5,6.8)
    ctx.fillRect(ox-11.5,oz-11.5,23,23)
    ctx.fillStyle='#916467'
    ctx.fillRect(ox-8.27,oz-8.27,16.54,16.54)
    ctx.strokeStyle='#563f49'
    ctx.lineWidth=.75
    ctx.strokeRect(ox-8.27,oz-8.27,16.54,16.54)
    ctx.fillStyle='#827663'
    for(const [i,t] of steps.entries())if(i%4===0)
      ctx.fillRect(t.outer-.5,eastZ-3.08,.5,6.16)
    for(const k of signs)ctx.fillRect(20.5,eastZ+k*3.24-.24,toe-20.5,.48)
    ctx.fillStyle='#bcae95'
    for(const p of porch)ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    ctx.fillStyle='#773520'
    ctx.fillRect(ox-7.755,oz+8.27,15.51,.5)
    ctx.restore()
  }
  // The four upper courses are solid paving. The higher porch and
  // steps continue to use their own contacts. Keep an inset at drops
  // so a lower foot cannot acquire the upper level across a cliff.
  const courses=pieces.filter(p=>p.shape==='pave'&&p.hi===deck)
  baoHD.addBao(add)
  function terrace(u,v){
    const x=u*c+v*s,z=v*c-u*s
    if(z<=-76){const h=baoHD.baoSurface(x,z);if(h!=null)return h}
    if(x>=18.9&&x<=toe&&Math.abs(z-eastZ)<3.08)
      return x<=20.5?deck:steps.find(step=>x>=step.inner).top
    const a=Math.abs(x-ox),b=Math.abs(z-oz)
    if(a<=11.5&&b<=11.5&&Math.max(a,b)>=8.52)return y
    if(a<=13.5&&b<=13.5){
      for(const step of porch)if(Math.abs(x-step.x)<=step.w/2&&
        Math.abs(z-step.z)<=step.d/2)return step.hi
    }
    if(x>=13.25&&x<=18.9&&Math.abs(z-oz)<=2)return deck
    if(x>=14&&x<=18.9&&z>=oz-2&&z<=eastZ+3)return deck
    // Public east approach only. Stay north of the Zhongzuomen wall
    // and outside the pavilion, columns, stair toes and frontal fence.
    // The joints at z=-19.825 and -32 are internal seams, not drops.
    if(!(x>35&&x<51&&z<5&&z>=-24 ||
         x>16&&x<51&&z<=-23&&z>=-30 ||
         x>16&&x<19&&z<=-29&&z>=-76))return
    for(const p of courses)if(Math.abs(x-p.x)<=p.w/2+1e-6&&
        Math.abs(z-p.z)<=p.d/2+1e-6)return p.hi
  }
  // OFM 20261220 z14/13489/6207. Outer ring bounds of the three
  // courses 88543070/80/90 in the reviewed hall's unrotated frame.
  // Only their top is a walk. Retain walls, voids and all actual solids.
  const rings=[[-72,65.4,-122.8,12.8],[-63.3,59,-122.8,12.8],[-58.3,53.9,-122.8,12.8]]
  function course(h,cx,cz){
    if(h.lift||h.height>deck||h.authored||h.model||h.steps||h.colonnade)return false
    let l=Infinity,r=-Infinity,n=Infinity,f=-Infinity
    for(const [x,z] of h.rim[0]){
      l=Math.min(l,x-cx);r=Math.max(r,x-cx)
      n=Math.min(n,z-cz);f=Math.max(f,z-cz)
    }
    return rings.some(([a,b,c,d])=>Math.max(Math.abs(l-a),Math.abs(r-b),
      Math.abs(n-c),Math.abs(f-d))<1.55)
  }
  return {pieces,terrace,course,eastFlight,eastPaving,walkMap,baoShell:baoHD.baoShell,
    baoRing:baoHD.baoRing(point),baoPaved:baoHD.paved,ring:[[-11.25,-11.25],[11.25,-11.25],[11.25,11.25],[-11.25,11.25]].map(([x,z])=>point(x+ox,z+oz))}
}

export function drawCentral({pieces},{T,emit,box,drum,paving}){
  for(const p of pieces){
    const {x,z,w,d,lo,hi,t,shape,a}=p
    if(shape==='step'&&lo===0){
      // Stagger the stone joints, with a separate bearing core.
      const seam=Math.round(hi*48/deck)%2 ? .43 : -.43
      box(x,(hi-.06)/2,z,w,hi-.06,d,'#bdaf98')
      for(const k of signs){
        const depth=d/2-k*seam-.009
        box(x,hi-.03,z+k*(d-depth)/2,w,.06,depth,k>0?'#dad1bf':'#e3dccd')
      }
      box(x,hi-.03,z+seam,w,.06,.018,'#998e7c')
    }else if(shape==='post')drum(x,z,lo,hi,w/2,w/2,t,14)
    else if(shape==='pave'){
      box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      paving(w,d,hi,{T,emit:(g,t)=>emit(g,t,x,0,z)})
    }else box(x,(lo+hi)/2,z,w,hi-lo,d,t,-a)
  }
  baoHD.baoRoof({T,emit,box,drum})
  // Curved roof in four ruled, ribbed faces. Rounded gilded bronze crown.
  const tile=[],rib=[]
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    function vertex(r,t,h){
      const v=r*13.55,u=t*v
      return [ox+u*Math.cos(a)-v*Math.sin(a),
        y+8.39+6.35*(1-r)**1.8+.98*r**4*t**6+h,oz+v*Math.cos(a)+u*Math.sin(a)]
    }
    for(let j=0;j<10;j++)for(let k=0;k<72;k++){
      const r=.02+.098*j,s=j===9?1:r+.098,t=k/36-1
      const strip=(list,a,b,h,l)=>{
        const A=vertex(r,a,h),B=vertex(s,a,h),C=vertex(s,b,l),D=vertex(r,b,l)
        list.push(...A,...B,...C,...A,...C,...D)
      }
      strip(tile,t,t+1/36,0,0)
      strip(rib,t,t+.006,0,.078)
      strip(rib,t+.006,t+.012,.078,0)
    }
    for(let j=0;j<8;j++){
      const [x,b,z]=vertex(1-.039*j,1,0)
      drum(x,z,b,b+.34,.15,.095,gold,7)
    }
  }
  for(const [list,color] of [[tile,'#c97a21'],[rib,'#f3b341']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(list,3))
    emit(g,color)
  }
  drum(ox,oz,y+14.35,y+15.4,.66,.33,gold)
  emit(new T.SphereGeometry(.68,18,12),gold,ox,y+15.92,oz)
}

const baoHD=(()=>{
// 保和殿 · Hall of Preserving Harmony, Beijing. Reviewed 2026-12-28.
// https://www.dpm.org.cn/explore/building/236434.html (9 by 5 bays, 29.5 m,
// double hip-and-gable, reduced front column line, south-facing throne).
// https://img.dpm.org.cn/Uploads/File/2024/06/08/%E6%96%87%E5%8D%8E%E9%A3%9E%E7%BE%BD%E9%9B%86-u666430e897e64.pdf#page=6
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (outer court axis)
// https://img-rs.huanqiucdn.cn/dp/api/files/image/0d0444c54b4778c41703aec072b35d57c5.jpg
// https://youimg1.c-ctrip.com/target/100j15000000xyrri0E80.jpg (visitor rail)
// https://upload.wikimedia.org/wikipedia/commons/3/3a/Hall_of_Preserving_Harmony_interior_2010_April.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Footway 427405600 from the neck to the central south bay. Outdoor map
// through the covered apron. No public throne access or rear route inferred.
// Door positions, steps, bracket forms, rail spacing and furnishings estimated.
// Use existing shared terrace grade. No modern glazing, lamps or usable throne.
const ox=-.55,oz=-123.5,deck=9.06,floor=deck+.72
const half=21.75,front=9.2,lip=13.7,bay=half/4.5
// Section above the court datum in metres. Terrace finish 9.06, porch
// and tile 9.78. Marble infill is .014 deep per taihePaving. Step tops
// from the toe 9.24 / 9.42 / 9.60 / 9.78, butt directly to the porch.
// Wall tops meet ceiling underside 17.60, ceiling upper face 17.82.
// Dry section only. Grazing views, streamed returns and tile joins need QA.
const slab=.22,ceiling=8.04-slab
const stone='#d4cbbb',red='#a63728',dark='#71221d',jade='#286759',
  blue='#173d58',gold='#e6ac46',ink='#3d3532',signs=[-1,1]

// Only the mapped body 6384493460 and individual roof facets 6384734230,
// 6381569940, 6384734660, 6384734702. Leave compound rings, side walls
// and terrace shoulders intact. Coordinates relative to Taihe Dian, unrotated.
const shells=[
  [-25.78,18.19,-133.31,-113.61],[-30.36,22.31,-137.89,-130.56],
  [-30.36,-23.95,-136.51,-109.03],[-29.9,22.77,-116.36,-109.03],
  [16.36,22.77,-137.89,-110.41],[-24.4,16.82,-131.93,-115.45],
  [-26.24,-22.11,-132.39,-113.16],[-25.78,18.65,-118.19,-113.16],
  [-26.24,18.19,-133.77,-128.73],[14.53,18.65,-133.77,-114.53],
  [-22.11,14.53,-129.64,-117.28],[-30.36,22.77,-137.89,-109.03]
]
function baoShell(h,cx,cz){
  if(h.authored||h.model||h.edited||Math.abs(h.x-cx)>34||Math.abs(h.z-cz+123)>18||
     h.rim?.length!==1||h.rim[0].length!==4)return false
  const x=h.rim[0].map(p=>p[0]-cx),z=h.rim[0].map(p=>p[1]-cz)
  return shells.some(([a,b,c,d])=>Math.max(Math.abs(Math.min(...x)-a),
    Math.abs(Math.max(...x)-b),Math.abs(Math.min(...z)-c),Math.abs(Math.max(...z)-d))<.74)
}
const baoRing=point=>[[-half,-front],[half,-front],[half,front],[-half,front]]
  .map(([x,z])=>point(ox+x,oz+z))

const flights=[-bay,0,bay],run=.47
function baoSurface(u,v){
  const x=u-ox,z=v-oz
  if(v> -83&&v<=-76&&u>16&&u<19)return deck
  if(v> -83||z<front)return
  if(Math.abs(x)>26)return u> -54.5&&u<51.5&&v> -119.5?deck:undefined
  if(z<=lip)return floor
  if(z<lip+4*run&&flights.some(a=>Math.abs(x-a)<1.94))
    return floor-Math.floor((z-lip)/run)*.18
  return deck
}
function addBao(add){
  // Butt the new south apron to the existing neck at z=-83. Keep the
  // stone course continuous under the shallow flights. No lip at the seam.
  const south=oz+lip
  add(-1.5,(south-83)/2,107,-83-south,0,deck,stone,true,'pave')
  for(const k of signs){
    const end=k>0?52:-55,start=ox+k*26
    add((start+end)/2,(south-120)/2,Math.abs(end-start),south+120,0,deck,stone,true,'pave')
    const a=k>0?20.5:-23
    const w=Math.abs(end-a),x=(a+end)/2
    for(const [l,h] of [[0,.32],[.84,1.02]])add(x,-83.18,w,.24,deck+l,deck+h,stone)
    const n=Math.ceil(w/2)
    for(let i=0;i<n;i++)for(const [l,h] of [[.32,.84],[1.02,1.16]])
      add(x-w/2+(i+.5)*w/n,-83.18,.24,.24,deck+l,deck+h,stone,false)
  }
  const B=(x,z,w,d,l,h,t,hit=false,shape='')=>add(ox+x,oz+z,w,d,floor+l,floor+h,t,hit,shape)
  // Split the burnished room floor out of the stone apron, not over it.
  B(0,0,half*2,front*2,-floor,0,ink,true)
  for(const k of signs){
    B(0,k*(lip+front)/2,52,lip-front,-floor,0,stone,true,'pave')
    B(k*(26+half)/2,0,26-half,front*2,-floor,0,stone,true,'pave')
  }
  for(const x of flights)for(let i=0;i<4;i++)
    B(x,lip+run*(i+.5),3.88,run,-.72,-i*.18,stone,true,'step')
  // Granite column shoes and five tiers of stepped lower brackets.
  function pillar(x,z){
    B(x,z,1,1,0,.31,stone,true,'post')
    B(x,z,.78,.78,.42,6.2,red,true,'post')
    B(x,z,.84,.84,.31,.42,dark,true,'post')
    for(let j=0;j<5;j++){
      const w=.98+j*.29
      B(x,z,j%2?w:.62,j%2?.62:w,6.82+j*.2,7.02+j*.2,[blue,jade,gold,blue,jade][j])
    }
  }
  for(const k of signs){
    for(let i=0;i<=9;i++)pillar(-half+i*bay,k*12.45)
    for(const t of [-.6,-.2,.2,.6])pillar(k*(half+.74),12.45*t)
    B(k*(half-.21),.015,.42,front*2-.35,0,1.56,red,true)
    B(k*(half-.21),.025,.42,front*2-.33,1.56,5.14,red,true)
    B(k*(half-.21),-.0175,.42,front*2-.415,5.14,ceiling,red,true)
    B(0,k*12.45,45.6,.54,6.2,6.82,blue)
    B(0,k*12.755,45.6,.07,6.29,6.36,gold)
    B(k*(half+.74),0,.55,24.36,6.2,6.82,jade)
    B(k*15,-.0325,.32,17.955,0,ceiling,dark,true)
  }
  B(0,-front,43.5,.38,0,ceiling,red,true)
  B(0,front,43.5,.45,5.14,ceiling,blue,true)
  B(0,front+.27,43.5,.09,5.18,5.31,gold)
  for(let i=-4;i<=4;i++){
    const x=i*bay
    B(x,front+.27,bay-.38,.09,5.56,6.48,jade)
    B(x,front+.3425,bay-.7,.055,5.69,6.35,blue)
    B(x,front+.4,.45,.06,5.82,6.22,gold)
    if(Math.abs(i)>1){
      B(x,front,bay,.32,0,1.56,red,true)
      B(x,front,bay,.28,1.56,5.14,'#bda474',true)
      for(let j=-6;j<=6;j++)B(x+j*bay/13,front+.18,.066,.08,1.56,5.14,dark)
      for(let j=0;j<10;j++)B(x,front+.25,bay,.06,1.56+j*.38,1.63+j*.38,red)
      continue
    }
    // Fixed folded leaves and a guarded opening. Visitors see through
    // real gaps, with no movable door or navigable interior behind them.
    for(const k of signs){
      B(x+k*(bay/2-.2),front-.8,.4,1.98,0,5.14,red,true)
      B(x+k*(bay/2-.2),front+.21,.24,.04,.32,4.95,gold)
    }
    for(const h of [.28,1.12])B(x,front+.51,bay,.14,h-.07,h+.07,dark,true)
    for(let j=-8;j<=8;j++)for(const [lo,hi] of [[0,.21],[.35,1.05]])
      B(x+j*bay/17,front+.51,.073,.08,lo,hi,red)
  }
  for(const k of signs)B(k*1.4,12.93,.1,.1,7.76,ceiling,dark)
  B(0,12.93,3.7,.28,5.76,7.76,gold)
  B(0,13.12,3.46,.1,5.88,7.64,blue)
  // Dark burnished tile floor, coffered bay beams and throne dais.
  B(0,0,46.4,27,ceiling,8.04,dark)
  for(let i=-3;i<=3;i++){
    B(i*bay,0,.49,17.94,7.16,ceiling,jade)
    B(i*bay,0,.3,17.94,7.12,7.16,gold)
  }
  for(let i=0;i<4;i++)B(0,-2.5,10-i*.8,6.9-i*.68,i*.2,.2+i*.2,stone)
  B(0,-4.4,5.45,.26,.8,5.2,dark)
  for(let i=-3;i<=3;i++)B(i*.76,-4.23,.68,.14,1,5.05-.09*Math.abs(i),gold)
  B(0,-2.5,2.15,1.3,.8,1.52,gold)
  B(0,-3.03,2.15,.24,1.52,2.89,gold)
  for(const k of signs){
    B(k*.96,-2.15,.23,.77,1.52,2,gold)
    B(k*3.48,-2,.37,.37,.8,2.62,gold,false,'post')
    B(k*3.48,-2,.76,.76,2.62,2.98,'#967242',false,'post')
  }
  for(const k of signs)B(k*1.64,-3.7,.1,.1,6.85,ceiling,dark)
  B(0,-3.7,4.6,.2,5.34,6.85,gold)
  B(0,-3.56,4.38,.08,5.45,6.74,blue)
  B(0,0,40.9,15.68,8.04,13.07,red)
  B(0,0,36.6,12.3,13.07,15.58,dark)
  for(const k of signs){
    B(0,k*7.93,40.9,.18,11.35,12.22,jade)
    B(0,k*8.06,40.9,.08,11.76,11.88,gold)
    for(let i=-4;i<=4;i++)B(i*bay*.92,k*8.23,.6,.26,10.3,12.71,blue)
  }
}

// Two swept tile skirts and a separate gable above the upper hips.
// Batched in the same plinth frame and material as the neighbouring halls.
function baoRoof({T,emit,box,drum}){
  const tile=[],rib=[],gable=[]
  function quad(dst,a,b,c,d){dst.push(...a,...b,...c,...a,...c,...d)}
  for(const [a,b,w,d,lo,hi] of [[26.35,13.75,20.45,7.84,17.87,20.9],
                                [22.2,9.72,18.3,6.15,22.85,25.36]]){
    for(const k of signs)for(const side of [false,true]){
      function pt(t,r,lift=0){
        const x=(a+(w-a)*r)*(side?k:t),z=(b+(d-b)*r)*(side?t:k)
        return [ox+x,lo+(hi-lo)*(.6*r+.4*r*r)+.94*t**6*(1-r)+lift,oz+z]
      }
      const n=side?42:88
      for(let i=0;i<n;i++)for(let j=0;j<5;j++){
        const t=i*2/n-1,u=t+2/n,r=j/5,s=r+.2
        quad(tile,pt(t,r),pt(u,r),pt(u,s),pt(t,s))
        quad(rib,pt(t,r),pt(t+.005,r,.086),pt(t+.005,s,.086),pt(t,s))
        quad(rib,pt(t+.005,r,.086),pt(t+.01,r),pt(t+.01,s),pt(t+.005,s,.086))
      }
      if(!side)for(const end of signs)for(let j=0;j<9;j++){
        const [x,y,z]=pt(end,j*.085+.035)
        drum(x,z,y,y+.34,.17,.09,gold,8)
      }
    }
  }
  for(const k of signs){
    const pt=(x,r)=>[ox+x,25.36+3.27*(.7*r+.3*r*r),oz+k*6.15*(1-r)]
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      quad(tile,pt(-18.3,a),pt(18.3,a),pt(18.3,b),pt(-18.3,b))
      for(let j=-36;j<=36;j++){
        const x=j*.5,A=pt(x,a),B=pt(x,b)
        A[1]+=.085;B[1]+=.085
        quad(rib,pt(x-.07,a),A,B,pt(x-.07,b))
        quad(rib,A,pt(x+.07,a),pt(x+.07,b),B)
      }
      const x=ox+k*18.24
      quad(gable,[x,pt(0,a)[1],oz-6.15*(1-a)],[x,pt(0,a)[1],oz+6.15*(1-a)],
        [x,pt(0,b)[1],oz+6.15*(1-b)],[x,pt(0,b)[1],oz-6.15*(1-b)])
    }
    drum(ox+k*18.12,oz,28.55,29.5,.44,.25,gold)
  }
  box(ox,28.65,oz,36.6,.37,.51,gold)
  for(const [data,color] of [[tile,'#c77920'],[rib,'#ffbd4a'],[gable,red]]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data,3))
    emit(g,color)
  }
}

function paved(x,z){
  return x>=-55&&x<=52&&z>=-120&&z<=-83 ||
    Math.abs(x-ox)<=26&&Math.abs(z-oz)<=lip
}
function walkMap(ctx){
  ctx.save()
  ctx.fillStyle='#e1d7c4'
  ctx.fillRect(-55,-120,107,37)
  ctx.fillStyle='#827663'
  ctx.fillRect(-55,-83.36,32,.36)
  ctx.fillRect(20.5,-83.36,31.5,.36)
  ctx.translate(ox,oz)
  ctx.fillStyle=stone
  ctx.fillRect(-26,-lip,52,2*lip)
  ctx.fillStyle='#916467'
  ctx.fillRect(-half,-front,2*half,2*front)
  ctx.fillStyle='#827663'
  for(const x of flights)for(let i=0;i<4;i++)
    ctx.fillRect(x-1.94,lip+i*run,3.88,run*.55)
  ctx.fillStyle=dark
  ctx.fillRect(-1.5*bay,front+.31,3*bay,.4)
  for(let i=0;i<=9;i++)ctx.fillRect(-half+i*bay-.5,11.95,1,1)
  ctx.restore()
}
return {baoRing,baoShell,baoSurface,addBao,baoRoof,paved,walkMap}
})()
