import {G} from '../../core.js'
import {entryMark} from '../../submaps/entryMark.js'
import {baoHD} from './baohd.js'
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
// The three return doors are shown folded for exploration. This is
// a reconstruction of the room, not a claim of visitor admission.
// South viewing rails stay fixed. No operational throne or glazing.
// A thin finish over the shared upper course returns to Taihe via both
// shoulders. Heights follow its existing 9 m datum, not absolute survey.
const angle=-.02646,c=Math.cos(angle),s=Math.sin(angle)
const ox=-.25,oz=-64.4,deck=9.06,y=deck+.72
const red='#aa3628',wood='#70251e',gold='#e3ad43',ink='#322e28',jade='#36766c',
  blue='#193f58',stone='#dbd3c2',signs=[-1,1]
const point=(x,z)=>[x*c-z*s,x*s+z*c]
export function central(parts){
  const pieces=[]
  const exits=[],obstacles=[],footprints=[]
  const room={id:'zhonghedian-hall',name:'Hall of Central Harmony',kind:'hall',
    x:-8,z:-8,w:16,d:16}
  function mark(x,z,w,d,lo,hi){
    obstacles.push([x,lo,z,w,hi-lo,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }
  // Reuse the display batch. Only its contact envelopes go into the
  // reviewed store. Keep the four stands individually identifiable.
  function fitting(x,z,w,d,lo,hi){
    parts.push({b:[...point(ox+x,oz+z),w,d,angle],y:[y+lo,y+hi],
      central:true,taiheStone:true,taiheMember:true})
    mark(x,z,w,d,lo,hi)
  }
  fitting(0,-.92,7.96,6.36,0,.36)
  fitting(0,-2.64,4.56,.5,.36,3.6)
  fitting(0,-1,2.24,1.4,.36,2.17)
  fitting(0,.07,1.28,.56,.36,.65)
  for(const k of signs){
    fitting(k*3.45,-2,.78,.78,.36,8.1)
    for(const offset of [1.57,3.5])fitting(k*offset,2.59,.74,.74,0,2.18)
  }
  function add(x,z,w,d,lo,hi,t,hit=true,shape='',a=0){
    const b=[...point(x,z),w,d,angle+a]
    const part={b,y:[lo,hi],w:t,taiheMember:true,taiheStone:true,central:true,stair:shape==='step'}
    // sites.sampleTop subtracts 3 from grade and adds the high end.
    if(shape==='imperial'||shape==='cheek')part.grade=t=>3-.36*(2-Math.max(0,Math.min(2,t)))
    if(shape==='rake'){
      // Normalise the longitudinal axis to the local z of the sampled box.
      part.b=[...point(x,z),d,w,angle+Math.PI/2]
      part.grade=t=>3-deck/48*(1-Math.min(1,Math.max(0,t/w)))
    }
    if(hit)parts.push(part)
    if(hit&&lo>=y&&lo<y+2.1&&Math.abs(x-ox)<8.6&&Math.abs(z-oz)<8.6){
      const side=Math.abs(Math.sin(a))>.5
      mark(x-ox,z-oz,side?d:w,side?w:d,lo-y,hi-y)
    }
    pieces.push({x,z,w,d,lo,hi,t,shape,a})
  }
  // Upper terrace edges from the neck and shoulders of the mapped ring.
  // Split at the rear plinth edge, keeping the southern apron untouched.
  for(const k of signs)add(k*43.205,0,19.59,39.65,0,deck,stone,true,'pave')
  add(0,-25.9125,106,12.175,0,deck,stone,true,'pave')
  add(-1.25,-57.5,43.5,51,0,deck,stone,true,'pave')
  // West side of 中和殿. OFM 88543090, 14/13489/6207, has a second
  // independent 9 m prism. Match only this stair and its east counterpart.
  // The surrounding three courses and all their holes stay registered.
  const westCorners=[[-51.88,-54.07],[-51.88,-60.48],[-24.86,-61.4],[-24.86,-54.53]]
  const westZ=-58.45,westToe=-50.35,westLip=-23,halfFlight=3.3
  const westSteps=[],rise=deck/48
  // Side view: Pavillon-de-l-harmonie-du-milieu-01.jpg. Three sloping
  // flights separated by level returns. The count and going are fitted.
  let outer=westToe
  for(const [landing,going] of [[-39.1,.46],[-30.7,.42],[westLip,.4]]){
    const start=outer
    for(let j=1;j<=16;j++){
      const inner=j===16?landing:start+j*going
      const top=rise*(westSteps.length+1)
      const w=inner-outer,x=(outer+inner)/2
      westSteps.push({outer,inner,top})
      add(x,westZ,w,2*halfFlight,0,top,stone,true,'step')
      for(const k of signs){
        const z=westZ+k*(halfFlight-.18)
        // Slope only over the going. The last tread continues flat.
        const rampEnd=outer+going
        add(outer+going/2,z,going,.36,top,top+.98,stone,true,'rake')
        if(inner>rampEnd+.001)
          add((inner+rampEnd)/2,z,inner-rampEnd,.36,top,top+.98,stone,true,'levelRail')
        // The square socket, collar and relief drum share one axis.
        function post(u,h,slope=0){
          add(u,z,.26,.26,h-.13*slope,h+.07,'#c4baa7',false)
          add(u,z,.225,.225,h+.07,h+.31,stone,true,'post')
          add(u,z,.245,.245,h+.31,h+.36,'#eee5d2',false,'post')
          add(u,z,.19,.19,h+.36,h+.4,stone,false,'post')
        }
        if(j%4===1||j===16)post(outer+going/2,top+.98-rise/2,rise/going)
        if(inner-rampEnd>1.1){
          post(inner-.24,top+.98)
          if(inner-rampEnd>3)post((inner+rampEnd)/2,top+.98)
        }
      }
      outer=inner
    }
  }
  const mapRails=[]
  function rail(x,z,length,side=false,fence=false){
    mapRails.push([x,z,length,side,fence])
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
    for(const [a,b] of (k>0?[[-83,-61.85],[-55.05,-32]]:[[-83,westZ-halfFlight],[westZ+halfFlight,-32]]))rail(k>0?20.28:-22.78,(a+b)/2,b-a,true)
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
    // Palace Museum 236464. Axial cloud dragons between the flanking flights.
    B(0,k*12.5,4,2,-.72,.34,stone,true,'imperial',k>0?0:Math.PI)
    for(let i=0;i<4;i++){
      const v=k*(13.25-i*.5),top=-.54+i*.18
      B(v,0,.5,4,-.72,top,stone,true,'step')
      for(const x of [-6,6])B(x,v,4,.5,-.72,top,stone,true,'step')
    }
  }
  // DPM 236464: scroll-cut marble strings on the flanking stairs.
  // Butt against the north treads, never narrow either four-metre run.
  for(const k of signs)for(const edge of [3.8,8.2])
    B(k*edge,-12.5,.4,2,-.72,.19,stone,true,'cheek',Math.PI)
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
        // each return and at the back. Two fixed folded pairs frame a
        // flush opening. Each pair sits inside its own 32 cm pocket.
        if(!u){
          const dx=-Math.round(Math.sin(a)),dz=Math.round(Math.cos(a))
          exits.push({x:8*dx,z:8*dz,width:4.03,a,
            name:['','West gallery','North gallery','East gallery'][face]})
          for(const k of signs){
            for(let i=0;i<2;i++){
              const centre=k*(2.16+i*.16)
              F(centre,7.4,.16,1.2,0,1.4,wood,true)
              F(centre,7.4,.13,1.2,1.4,4.55,'#c4b9a5',true)
              for(const j of signs)F(centre,7.4+j*.55,.16,.1,1.4,4.55,wood)
            }
            F(k*2.065,7.4,.03,.98,.15,1.2,red)
            F(k*2.06,7.4,.04,1.18,1.29,1.37,gold)
            for(let i=-2;i<=2;i++)F(k*2.08,7.4+i*.19,.03,.035,1.4,4.55,wood)
            for(let i=0;i<9;i++)F(k*2.05,7.4,.03,1.18,1.51+i*.36,1.56+i*.36,wood)
            F(k*2.025,7.4,.02,.18,.96,1.14,gold)
          }
          continue
        }
        const span=4.79
        const middle=Math.sign(u)*5.335
        if(face===2){
          // North return, DPM 236464. Keep the complete sill and window
          // contacts. Seat both lattice faces inside the 200 mm frame.
          B(-middle,-8,span,.24,0,1.4,'#626363',true,'northBrick')
          B(-middle,-8,span,.2,1.4,4.55,'#c4b9a5',true,'northLight')
          for(const k of signs){
            for(let j=-8;j<=8;j++)F(middle+j*.28,8+k*.048,j%4 ? .038:.11,.036,1.4,4.55,wood)
            for(let j=0;j<9;j++)F(middle,8+k*.083,span,.034,1.48+j*.37,1.53+j*.37,wood)
          }
          continue
        }
        F(middle,8,span,.24,0,1.4,'#626363',true)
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
  // Display furnishings are batched separately in centralDisplay.
  // OFM 88543090 also has a separate four-corner east flight, rendered
  // as a 9 m building across the rail opening. Match its unrotated points
  // only. Keep the shared multipolygon and its internal courts.
  const corners=[[19.6,-55.9],[19.1,-62.8],[41.6,-63.2],[41.6,-56.4]]
  function eastFlight(h,cx,cz){
    return !h.lift&&!h.model&&!h.edited&&Math.abs(h.height-9)<.1&&
      h.rim?.length===1&&h.rim[0].length===4&&[corners,westCorners].some(r=>r.every(([u,v])=>
        h.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.85)))
  }
  // Palace Museum side stair, scaled to the mapped toe and upper deck.
  // Three estimated runs. Each final tread includes its level landing.
  const eastZ=-58.45,toe=43.2,steps=[]
  const eastPaving=(x,z)=>x>=20.5&&x<=toe&&Math.abs(z-eastZ)<=3.4||
    x>=westToe&&x<=westLip&&Math.abs(z-westZ)<=halfFlight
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
  // The relief and sloping strings flank the usable runs.
  const strings=pieces.filter(p=>p.shape==='cheek')
  const porch=pieces.filter(p=>p.shape==='step'&&p.lo===deck&&p.t===stone)
  function walkMap(ctx,x,z){
    ctx.save()
    ctx.translate(x,z)
    ctx.rotate(angle)
    // Same rotated upper courses as the contacts. Stop the wings north
    // of the lateral walls. The Bao apron starts exactly at z = -83.
    ctx.fillStyle='#e1d7c4'
    for(const p of courses){
      const north=p.z-p.d/2,south=Math.min(5,p.z+p.d/2)
      if(south>north)ctx.fillRect(p.x-p.w/2,north,p.w,south-north)
    }
    for(const [u,v,length,side,fence] of mapRails){
      ctx.fillStyle=fence?'#773520':'#827663'
      if(side){
        const north=v-length/2,south=Math.min(5,v+length/2)
        if(south>north)ctx.fillRect(u-.21,north,.42,south-north)
      }else ctx.fillRect(u-length/2,v-.21,length,.42)
    }
    baoHD.walkMap(ctx)
    ctx.fillStyle='#e1d7c4'
    ctx.fillRect(20.5,eastZ-3.4,toe-20.5,6.8)
    ctx.fillRect(westToe,westZ-halfFlight,westLip-westToe,2*halfFlight)
    ctx.fillRect(ox-11.5,oz-11.5,23,23)
    ctx.fillStyle='#916467'
    ctx.fillRect(ox-8.27,oz-8.27,16.54,16.54)
    ctx.strokeStyle='#563f49'
    ctx.lineWidth=.75
    ctx.strokeRect(ox-8.27,oz-8.27,16.54,16.54)
    ctx.fillStyle='#827663'
    for(const [i,t] of westSteps.entries())if(i%4===0||i%16===15)
      ctx.fillRect(t.outer,westZ-halfFlight+.36,.22,2*halfFlight-.72)
    for(const k of signs)ctx.fillRect(westToe,westZ+k*(halfFlight-.18)-.18,westLip-westToe,.36)
    for(const [i,t] of steps.entries())if(i%4===0)
      ctx.fillRect(t.outer-.5,eastZ-3.08,.5,6.16)
    for(const k of signs)ctx.fillRect(20.5,eastZ+k*3.24-.24,toe-20.5,.48)
    ctx.fillStyle='#bcae95'
    for(const p of porch)ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    ctx.fillStyle='#887a64'
    for(const p of porch){
      if(p.w>p.d)ctx.fillRect(p.x-p.w/2,p.z-.055,p.w,.11)
      else ctx.fillRect(p.x-.055,p.z-p.d/2,.11,p.d)
    }
    for(const p of pieces)if(p.shape==='imperial')
      ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    ctx.fillStyle='#786f60'
    for(const p of strings)ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    // Show both gallery column lines before the turn onto the steps.
    for(const p of pieces)if(p.shape==='post'&&p.lo===y)
      ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    ctx.fillStyle='#773520'
    ctx.fillRect(ox-7.755,oz+8.27,15.51,.5)
    for(const e of exits){
      ctx.save()
      ctx.translate(ox+e.x,oz+e.z)
      ctx.rotate(e.a)
      ctx.fillStyle='#dfd4bd'
      ctx.fillRect(-e.width/2,-1.2,e.width,2.4)
      entryMark(ctx,0,0,0,1)
      ctx.restore()
    }
    ctx.restore()
  }
  // The four upper courses are solid paving. The higher porch and
  // steps continue to use their own contacts. Keep an inset at drops
  // so a lower foot cannot acquire the upper level across a cliff.
  const courses=pieces.filter(p=>p.shape==='pave'&&p.hi===deck)
  // Share the reviewed mount. Display contacts do not duplicate the
  // batched throne group or enter Central Harmony's obstacle list.
  const bao=baoHD.addBao(add,(x,z,w,d,lo,hi,step)=>{
    parts.push({b:[...point(x,z),w,d,angle],y:[lo,hi],central:true,
      taiheStone:true,taiheMember:true,stair:step})
  })
  function terrace(u,v){
    const x=u*c+v*s,z=v*c-u*s
    if(z<=-76){const h=baoHD.baoSurface(x,z);if(h!=null)return h}
    if(x>=18.9&&x<=toe&&Math.abs(z-eastZ)<3.08)
      return x<=20.5?deck:steps.find(step=>x>=step.inner).top
    if(x>=westToe&&x<=westLip&&Math.abs(z-westZ)<halfFlight-.36)
      return westSteps.find(t=>x<t.inner)?.top??deck
    const a=Math.abs(x-ox),b=Math.abs(z-oz)
    // The fired tile bed and marble gallery are flush, including
    // beneath all three doorways. Furniture keeps its own contacts.
    if(a<=11.5&&b<=11.5)return y
    if(a<=13.5&&b<=13.5){
      for(const p of strings)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<=p.d/2)
        return p.hi-.36*(p.z+p.d/2-z)
      for(const step of porch)if(Math.abs(x-step.x)<=step.w/2&&
        Math.abs(z-step.z)<=step.d/2)return step.hi
    }
    // Existing 43.5 m neck under the outer galleries. Keep the
    // centre relief on each axial flight out of the walk query.
    // Same solid neck, all the way to Bao's south apron at -83.
    // Join the north landing to the existing east bypass. The former
    // |x-ox|<15 and x>16 strips left a 1.25 m break on the same slab.
    // Stay inside the guard and above the north edge of the east flight.
    if(z>=-83&&z<oz-2&&x>=ox+13.5&&x<=19)return deck
    if(a<=15&&z>=-83&&z<oz-13.5)return deck
    if(a<15&&b<14.6&&!(a<=2&&b>=11.5&&b<=13.5))return deck
    if(x>=13.25&&x<=18.9&&Math.abs(z-oz)<=2)return deck
    if(x>=14&&x<=18.9&&z>=oz-2&&z<=eastZ+3)return deck
    // West portico to the shared neck and both upper shoulders. Stay
    // inside the course edges. Keep the full south viewing barrier.
    if(x>westLip&&x< -13.5&&z>=-83&&z<=-32){
      if(x< -22.28&&Math.abs(z-westZ)>=halfFlight-.36)return
      return deck
    }
    if((x> -51&&x< -16&&z>=-32&&z<=-23)||
       (x> -51&&x< -35&&z>=-24&&z<5))return deck
    // East approach. Stay north of the Zhongzuomen wall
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
  const name=room.name,id='zhonghedian'
  const plans=[{id:'G',building:id,floorLabel:'G',revision:1,y:0,estimated:true,
    source:'https://www.dpm.org.cn/explore/building/236464.html',
    rooms:[room],footprints,windows:[],furniture:[],
    doors:exits.map(e=>[e.x,e.z,e.x?0:e.width,e.x?e.width:0]),
    features:exits.map((e,i)=>({id:id+'-'+i,kind:'exit',x:e.x,z:e.z,
      name:e.name,outdoors:true,to:[]}))}]
  function mount(root,T){
    root.userData.mapAt=(u,v,h)=>{
      const x=u*c+v*s-ox,z=v*c-u*s-oz
      if(!Number.isFinite(x+z+h)||h<y-.25||h>y+3||
          Math.abs(x)>8||z< -8||z>8)return
      return {id:'G',name,room:name,plans,x,z,obstacles,planAngle:angle,outline:true}
    }
    const middle=root.userData.mapAt
    if(bao){
      bao.weather(root,T,G,point,angle)
      root.userData.mapAt=(u,v,h)=>middle(u,v,h)??bao.mapAt(u*c+v*s,v*c-u*s,h,angle)
    }
    const cover=new T.Group(),[X,Z]=point(ox,oz)
    cover.position.set(X,y,Z)
    cover.rotation.y=-angle
    root.add(cover)
    const volumes=[{x:0,z:0,w:23,t:23,bottom:-.25,top:8.1}]
    const on=()=>{(G.sys.rainCovers??=new Map()).set(cover,volumes)}
    const off=()=>G.sys.rainCovers?.delete(cover)
    root.addEventListener('added',on)
    root.addEventListener('removed',off)
    cover.addEventListener('removed',off)
    if(root.parent)on()
  }
  return {pieces,mount,terrace,course,eastFlight,eastPaving,walkMap,baoShell:baoHD.baoShell,
    baoRing:baoHD.baoRing(point),baoPaved:baoHD.paved,ring:[[-11.25,-11.25],[11.25,-11.25],[11.25,11.25],[-11.25,11.25]].map(([x,z])=>point(x+ox,z+oz))}
}

// Museum 236464, interior photograph dc/1569.jpg. South is +Z.
// The visitor rail owns the boundary. Display details stay in the
// existing pavilion colour batch, outside the contact and walk lists.
function centralDisplay({T,emit,box,drum}){
  const rose='#67232a',ebony='#391d1e',brass='#c58f40',glint='#f4d37a',
    silk='#e7b643',linen='#c69969',slate='#52626a',bronze='#48544c'
  const block=(x,z,w,d,l,h,t)=>box(ox+x,y+(l+h)/2,oz+z,w,h-l,d,t)
  const lathe=(x,z,l,h,r,R,t,n=10)=>drum(ox+x,oz+z,y+l,y+h,r,R,t,n)
  // Group small planar patterns by pigment before handing them to emit.
  const layers=new Map()
  function ribbon(t,width,points,plane='front'){
    if(!layers.has(t))layers.set(t,[])
    const v=layers.get(t)
    for(let i=1;i<points.length;i++){
      const [a,b,f]=points[i-1],[c,d]=points[i],dx=c-a,dy=d-b
      const q=width/(2*(Math.hypot(dx,dy)||1)),u=-dy*q,w=dx*q
      const put=(x,h)=>plane==='front'?v.push(x,h,f):v.push(x,f,h)
      put(a-u,b-w);put(c-u,d-w);put(c+u,d+w)
      put(a-u,b-w);put(c+u,d+w);put(a+u,b+w)
    }
  }
  const face=(t,w,z,pts)=>ribbon(t,w,pts.map(([a,b])=>[a,b,z]))
  function border(x,z,w,d,h,t,r){
    ribbon(t,r,[[x-w,z-d,h],[x-w,z+d,h],[x+w,z+d,h],[x+w,z-d,h],[x-w,z-d,h]],'floor')
  }
  // Fired tile joints, shallow carpeted platform and woven key borders.
  for(let i=-7;i<=7;i++){
    ribbon('#47433c',.014,[[-7.7,i,.003],[7.7,i,.003]],'floor')
    ribbon('#47433c',.014,[[i,-7.7,.003],[i,7.7,.003]],'floor')
  }
  block(0,-.92,7.96,6.36,0,.14,ebony)
  block(0,-.92,7.87,6.27,.14,.19,brass)
  block(0,-.92,7.81,6.21,.19,.31,rose)
  block(0,-.92,7.74,6.14,.31,.36,'#918976')
  for(const [inset,w,t] of [[.11,.08,slate],[.23,.04,'#dbbe86'],[.42,.095,slate],[.58,.04,slate]])
    border(0,-.92,3.87-inset,3.07-inset,.364,t,w)
  for(const k of signs)for(let i=-8;i<=8;i++){
    const x=i*.396,z=-.92+k*2.75
    ribbon('#534848',.032,[[x-.1,z,.366],[x,z+.072,.366],[x+.1,z,.366],[x,z-.072,.366],[x-.1,z,.366]],'floor')
  }
  // The taller centre panel and two wings carry scalloped gilded crests.
  for(const k of [-1,0,1]){
    const x=k*1.62,w=k?1.32:1.92,h=k?3.17:3.59
    block(x,-2.64,w,.24,.36,h,rose)
    block(x,-2.49,w-.16,.06,.56,h-.09,brass)
    block(x,-2.44,w-.22,.045,.61,h-.14,ebony)
    block(x,-2.405,w-.32,.035,.75,h-.23,linen)
    for(const s of signs){
      block(x+s*(w/2-.06),-2.435,.07,.16,.36,h+.025,rose)
      const arch=[[0,.11],[.28,.11],[.36,.07],[.42,0],[.5,0]]
      for(const [shift,t,r] of [[-.15,ebony,.17],[0,rose,.21],[.11,glint,.043]])
        face(t,r,-2.35+shift*.02,arch.map(([u,v])=>[x+s*w*u,h+v+shift]))
      for(let j=0;j<3;j++){
        const a=x+s*w*(.12+.16*j),b=h+.22+.09*(2-j)
        face(brass,.105,-2.37,[[a,b-.23],[a+s*.14,b-.04],[a,b+.08],[a-s*.11,b],[a,b-.06]])
        face(glint,.029,-2.31,[[a-s*.09,b],[a,b+.08],[a+s*.14,b-.04]])
      }
    }
  }
  // Carved seat, projecting arms, brocade bolster and separate footstool.
  for(const k of signs)for(const j of signs){
    const x=k*.91,z=-1+j*.49
    lathe(x,z,.36,.49,.135,.09,ebony)
    lathe(x,z,.49,.91,.075,.12,rose)
  }
  block(0,-1,2.19,1.35,.78,.95,ebony)
  block(0,-1,2.23,1.39,.95,1,brass)
  block(0,-1,2.18,1.36,1,1.09,ebony)
  block(0,-.97,1.86,1.12,1.09,1.28,silk)
  block(0,-1.59,2,.14,1.09,1.91,ebony)
  block(0,-1.36,1.24,.32,1.28,1.69,'#b57b27')
  block(0,-1.18,1.16,.05,1.32,1.65,silk)
  for(const k of signs){
    for(const z of [-1.48,-.48]){
      lathe(k,z,1.09,1.48,.072,.054,ebony)
      lathe(k,z,1.48,1.59,.09,.035,brass)
    }
    block(k,-1,.15,1.23,1.42,1.51,ebony)
    face(ebony,.13,-1.5,[[0,2.17],[k*.28,2.05],[k*.5,1.87],[k*.8,2],[k*.93,1.92]])
    face(brass,.024,-1.43,[[0,2.15],[k*.28,2.03],[k*.5,1.85],[k*.8,1.98]])
    block(k*.49,.07,.12,.48,.36,.51,ebony)
  }
  block(0,.07,1.28,.56,.51,.61,rose)
  block(0,.07,1.18,.5,.61,.65,'#a68853')
  // Four flared stands with brass fittings. The legs bow away from
  // each other below the apron, touching both the base and top rings.
  for(const k of signs)for(const offset of [1.57,3.5]){
    const x=k*offset,z=2.59
    lathe(x,z,0,.09,.36,.36,ebony)
    lathe(x,z,.09,.14,.35,.32,brass)
    for(const s of signs)for(const j of signs){
      const p=[[.18,.14],[.17,.38],[.315,.96],[.29,1.1],[.21,1.17]]
      for(let i=1;i<p.length;i++){
        const [a,b]=p[i-1],[c,d]=p[i],len=Math.hypot(c-a,d-b)
        emit(new T.CylinderGeometry(.034,.04,len,5),rose,ox+x+s*(a+c)/2,y+(b+d)/2,oz+z+j*.145,0,0,-s*Math.atan2(c-a,d-b))
      }
    }
    for(const [l,h,r,R,t] of [[1.16,1.24,.36,.36,ebony],[1.24,1.28,.37,.37,brass],
      [1.28,1.42,.28,.24,rose],[1.42,1.48,.32,.32,brass],[1.48,1.55,.18,.115,bronze],
      [1.55,1.68,.115,.215,brass],[1.68,1.94,.215,.205,gold],[1.94,1.99,.231,.231,glint],
      [1.99,2.1,.204,.085,brass],[2.1,2.18,.065,.035,glint]])lathe(x,z,l,h,r,R,t)
  }
  for(const k of signs){
    const x=k*3.45
    lathe(x,-2,.36,.58,.39,.36,'#988675',16)
    lathe(x,-2,.58,8.1,.31,.31,red,16)
    block(x,-1.65,.52,.1,1.28,6.85,rose)
    block(x,-1.59,.44,.03,1.37,6.76,silk)
    for(const level of [1.28,6.77])block(x,-1.57,.57,.08,level,level+.08,brass)
    for(const s of signs)block(x+s*.19,-1.565,.019,.02,1.37,6.76,rose)
    block(k*1.38,-1.97,.055,.055,6.13,8.1,ebony)
  }
  block(0,-1.97,4.2,.22,4.63,6.15,rose)
  block(0,-1.84,4.08,.06,4.69,6.09,brass)
  block(0,-1.79,3.98,.05,4.74,6.04,rose)
  block(0,-1.75,3.83,.04,4.82,5.96,silk)
  block(0,-1.72,.148,.02,5.68,5.83,red)
  // South-facing tablet, 允執厥中 read from right to left.
  const strokes=[
    ['50 14 84','62 95','44 47 39 1a','64 69 7a 9a a8'],
    ['12 42','30 34','04 54','15 26','45 36','06 56','36 3a','08 48','54 84 89 99 98','71 66 5a','55 77'],
    ['a1 11 17 0a','22 33','52 43','24 54','44 48 39','26 28 58 56','72 65','74 a4 95','85 78 5a','87 99 aa'],
    ['12 17','12 92 97','16 96','50 5a']
  ]
  strokes.forEach((glyph,i)=>{
    for(const path of glyph)face(ink,.046,-1.708,path.split(' ').map(p=>
      [(1.5-i)*.94+(parseInt(p[0],16)-5)*.071,5.77-parseInt(p[1],16)*.078]))
  })
  // Recessed painted squares below the existing ceiling slab.
  for(let i=-5;i<=5;i++){
    block(i*1.53,0,.092,15.4,7.91,8.1,blue)
    block(0,i*1.53,15.4,.092,7.92,8.1,jade)
  }
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
    const x=(i+.5)*1.53,z=(j+.5)*1.53
    border(x,z,.64,.64,8.085,brass,.042)
    ribbon(gold,.091,[[x-.32,z,8.08],[x,z+.32,8.08],[x+.32,z,8.08],[x,z-.32,8.08],[x-.32,z,8.08]],'floor')
    lathe(x,z,7.99,8.1,.083,.18,brass,6)
  }
  for(const [tone,vertices] of layers){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    emit(g,tone,ox,y,oz)
  }
}

// Recess the field under the bearing edges. Carved ridges are in the
// pavilion colour batch, with no material or collider per stroke.
function cloudStone({T,emit},pieces){
  const layers=new Map()
  function face(t,a,b,c,d){
    if(!layers.has(t))layers.set(t,[])
    layers.get(t).push(...a,...b,...c,...a,...c,...d)
  }
  // A continuous bevel with varying width, expressed in the slab plane.
  function cut(at,path,h,w,shade,light){
    let prev
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i],[a,b]=path[Math.max(0,i-1)],
        [c,d]=path[Math.min(i+1,path.length-1)]
      const r=w*(i===0||i===path.length-1 ? .13 : 1)/Math.hypot(c-a,d-b)
      const u=(b-d)*r,v=(c-a)*r
      const row=[at(x+u,z+v,0),at(x,z,h),at(x-u,z-v,0)]
      if(prev){
        face(shade,prev[0],prev[1],row[1],row[0])
        face(light,prev[1],prev[2],row[2],row[1])
      }
      prev=row
    }
  }
  // Grey fired brick below the two north lights. Alternate half
  // closers at the piers. Tile the faces instead of overlaying a box.
  for(const {x,z,lo,hi,shape,w,d} of pieces){
    if(shape==='northBrick'){
      const left=x-w/2,right=x+w/2,N=z-d/2,S=z+d/2
      const mortar='#92928c',tones=['#656d72','#707579','#696f73']
      for(const k of signs){
        const plane=z+k*d/2
        const panel=(a,b,l,h,t)=>{
          const u=k>0?a:b,v=k>0?b:a
          face(t,[u,l,plane],[v,l,plane],[v,h,plane],[u,h,plane])
        }
        const pitch=w/11
        for(let i=0;i<12;i++){
          const y0=lo+.12+i*.095
          panel(left,right,y0,y0+.008,mortar)
          for(let j=0;j<11+i%2;j++){
            const a=Math.max(left,left+(j-(i%2)*.5)*pitch)
            const b=Math.min(right,left+(j+1-(i%2)*.5)*pitch)
            if(j)panel(a,a+.008,y0+.008,y0+.095,mortar)
            panel(a+(j ? .008 : 0),b,y0+.008,y0+.095,tones[(i*7+j*5+j*i)%3])
          }
        }
        panel(left,right,lo,lo+.12,'#505759')
        panel(left,right,hi-.14,hi-.035,'#818684')
        panel(left,right,hi-.035,hi,'#535756')
      }
      // Ends abut the posts. Close the sill shoulders up to the infill.
      face('#818684',[left,hi,N],[left,hi,S],[right,hi,S],[right,hi,N])
      continue
    }
    if(shape==='step'&&lo===deck&&Math.abs(z-oz)<14&&Math.abs(x-ox)<14){
      const k=Math.sign(w>1?z-oz:x-ox)
      const at=(u,v,h)=>w>1?[x+u,hi-.09+v,z+k*(.25+h)]:[x+k*(.25+h),hi-.09+v,z+u]
      for(const j of signs)cut(at,[[.12,0],[.38,.045],[.68,0],[1,-.046],
        [1.36,.02],[1.62,.045],[1.74,0],[1.65,-.04],[1.53,-.015]].map(([a,b])=>[j*a,b]),
        .007,.017,'#a99d87','#f0e9d7')
    }
    if(shape==='cheek'){
      // North toe to head. A continuous falling face with two raised
      // fillets and a shallow alternating scroll in the stone plane.
      const at=(u,v,h=0)=>[x+u,hi-.36*(2-v)+h,z-1+v]
      const foot=(u,v)=>[x+u,lo,z-1+v]
      const section=[[-.2,-.026],[-.175,0],[-.143,0],[-.13,-.012],
        [.13,-.012],[.143,0],[.175,0],[.2,-.026]]
      for(let i=1;i<section.length;i++){
        const [a,l]=section[i-1],[b,r]=section[i]
        face(i===4?'#d1c6b3':i%2?'#b8aa96':'#f1e8d8',
          at(a,0,l),at(a,2,l),at(b,2,r),at(b,0,r))
        face('#c4b8a5',foot(a,0),at(a,0,l),at(b,0,r),foot(b,0))
        face(stone,foot(b,2),at(b,2,r),at(a,2,l),foot(a,2))
      }
      for(const k of signs){
        const a=k*.2,m=1-k,n=1+k
        face('#c9bca7',foot(a,m),at(a,m,-.026),at(a,n,-.026),foot(a,n))
      }
      for(let i=0;i<4;i++)cut((u,v,h)=>at(u,v,h-.011),
        [[0,0],[.058,.067],[.09,.16],[.065,.265],[-.03,.32],
          [-.09,.27],[-.075,.19],[-.025,.185],[-.018,.227]]
          .map(([u,v])=>[i%2?-u:u,.048+i*.48+v]),.008,.016,'#a59680','#f4ecd8')
      continue
    }
    if(shape!=='imperial')continue
    const k=Math.sign(z-oz)
    const at=(u,v,h=0)=>[x+k*u,hi-.36*(2-v)+h,z+k*(1-v)]
    const foot=(u,v)=>[x+k*u,lo,z+k*(1-v)]
    const edge='#d8cfba',dark='#ae9f87',pale='#eee6d3'
    for(const j of signs){
      const v=j+1
      face(edge,foot(-2*j,v),foot(2*j,v),at(2*j,v),at(-2*j,v))
      face(edge,foot(j*2,0),at(j*2,0),at(j*2,2),foot(j*2,2))
    }
    // Mitered border and sunken bed.
    let outer
    for(const [a,b,r,h,t] of [[2,1,0,0,edge],[1.87,.87,.13,0,edge],
      [1.81,.81,.19,-.065,dark]]){
      const ring=[at(-a,r,h),at(a,r,h),at(a,1+b,h),at(-a,1+b,h)]
      if(outer)for(let i=0;i<4;i++)face(t,outer[i],outer[(i+1)%4],ring[(i+1)%4],ring[i])
      outer=ring
    }
    face('#c1b69f',...outer)
    const bed=(u,v,h)=>at(u,v,h-.065)
    const carve=(path,w=.035,h=.038)=>cut(bed,path,h,w,dark,pale)
    carve([[-1.61,.46],[-1.23,.54],[-.99,.85],[-1.11,1.26],[-.86,1.49],
      [-.52,1.35],[-.4,.83],[-.15,.54],[.25,.57],[.48,.89],[.43,1.21],[.72,1.38],[.99,1.21]],.117,.065)
    carve([[.76,1.28],[1.05,1.18],[1.26,1.09],[1.45,1.17]],.15,.061)
    carve([[.95,1.28],[.89,1.53],[.7,1.63]])
    carve([[1.06,1.28],[1.17,1.51],[1.05,1.64]])
    carve([[1.47,1.12],[1.56,.94],[1.32,.86],[1.21,.94]],.023)
    for(const j of signs){
      const u=j>0 ? .33 : -.52
      carve([[u,.86],[u+.25*j,.74],[u+.47*j,.8],[u+.49*j,.57]])
      for(const i of [-1,0,1])carve([[u+.49*j,.57],[u+.49*j+i*.088,.42],[u+.52*j+i*.11,.36]],.018)
    }
    for(const [u,v] of [[-1.49,1.25],[-.03,1.24],[1.34,.55],[-.77,.55]]){
      carve([[u-.19,v-.17],[u+.06,v-.14],[u+.18,v-.02],[u+.13,v+.14],
        [u-.02,v+.18],[u-.14,v+.06],[u-.08,v-.035],[u+.033,v+.02]],.032)
    }
  }
  for(const [t,vertices] of layers){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    emit(g,t)
  }
}

// Marble side panels: continuous raked sill, perforated register and
// rounded supports under a separate cap. Butt each band at the riser.
function westStone(pieces,{T,emit,drum}){
  const layers=new Map()
  const rails=pieces.filter(p=>p.shape==='rake'||p.shape==='levelRail')
  const start=Math.min(...rails.map(p=>p.x-p.w/2)),end=Math.max(...rails.map(p=>p.x+p.w/2))
  for(const p of rails){
    const {x,z,w,lo}=p,drop=p.shape==='rake'?deck/48:0
    const y=f=>lo-drop*(1-f)
    const ramp=(t,d,l,h,flat=false)=>{
      const A=x-w/2,B=x+w/2,N=z-d/2,S=z+d/2
      const a=(flat?lo:y(0))+l,b=y(1)+l,c=y(0)+h,e=y(1)+h
      const v=[[A,a,N],[B,b,N],[B,b,S],[A,a,S],[A,c,N],[B,e,N],[B,e,S],[A,c,S]]
      if(!layers.has(t))layers.set(t,[])
      const list=layers.get(t)
      for(const i of [4,7,6,4,6,5,0,1,2,0,2,3,0,4,5,0,5,1,3,2,6,3,6,7])list.push(...v[i])
      if(A<start+.001)for(const i of [0,3,7,0,7,4])list.push(...v[i])
      if(B>end-.001)for(const i of [1,5,6,1,6,2])list.push(...v[i])
    }
    ramp('#bcb19e',.36,0,.28,true)
    ramp('#e3d9c7',.34,.28,.34)
    ramp('#d3cab8',.23,.34,.57)
    ramp('#eee6d6',.31,.57,.61)
    ramp('#c6bba7',.28,.81,.86)
    ramp('#e6ddcb',.34,.86,.98)
    const n=Math.ceil(w/.48)
    for(let j=0;j<n;j++){
      const f=(j+.5)/n,u=x+(f-.5)*w,h=y(f)
      drum(u,z,h+.61-drop*.08/w,h+.69,.08,.053,'#b5ab99',8)
      drum(u,z,h+.69,h+.81+drop*.103/w,.053,.103,stone,8)
    }
  }
  for(const [t,v] of layers){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(v,3))
    emit(g,t)
  }
}

export function drawCentral({pieces,mount},{T,emit,box,drum,paving,root}){
  mount(root,T)
  centralDisplay({T,emit,box,drum})
  cloudStone({T,emit},pieces)
  westStone(pieces,{T,emit,drum})
  for(const p of pieces){
    if(p.shape==='imperial'||p.shape==='cheek'||p.shape==='rake'||p.shape==='levelRail')continue
    const {x,z,w,d,lo,hi,t,shape,a}=p
    if(shape==='northBrick')continue
    if(shape==='northLight'){
      // 60 mm backing, two 36 mm grids and two 34 mm cross rails.
      box(x,(lo+hi)/2,z,w,hi-lo,.06,t)
      continue
    }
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
