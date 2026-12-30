import {G} from '../../../../core.js'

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
const southBay=5.34
const ox=-.25,oz=-64.4,deck=9.06,y=deck+.72
const red='#aa3628',wood='#70251e',gold='#e3ad43',ink='#322e28',jade='#36766c',
  blue='#193f58',stone='#dbd3c2',signs=[-1,1]
const point=(x,z)=>[x*c-z*s,x*s+z*c]
export function central(parts){
  const pieces=[]
  const exits=[],obstacles=[],footprints=[]
  const south={z:8.45,depth:.12,bay:southBay,levels:[.34,1.16],pierFace:8.27}
  const returns=[-7.92,-2.67,2.67,7.92]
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
  fitting(0,-2.58,4.56,.5,.36,4.13)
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
    const lateral=shape==='westCheek'||shape==='eastCheek'
    if(lateral)part.b=[...point(x,z),d,w,angle+(shape==='eastCheek'?-1:1)*Math.PI/2]
    if(shape==='imperial'||shape==='cheek'||lateral)part.grade=t=>3-.36*(2-Math.max(0,Math.min(2,t)))
    if(shape==='rake'){
      // Normalise the longitudinal axis to the local z of the sampled box.
      part.b=[...point(x,z),d,w,angle+(x>0?-1:1)*Math.PI/2]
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
  // The Bao returns begin at x −23 and +20.5, z −83.18.
  // One terminal socket per bend, seated on the flush apron.
  const mapRails=[],terminalPosts=[]
  function terminal(x){
    const z=-83.18
    terminalPosts.push([x,z])
    add(x,z,.44,.36,deck,deck+1.02,stone,true)
    add(x,z,.4,.34,deck+1.02,deck+1.09,'#b8ad99',true)
    add(x,z,.42,.36,deck+1.09,deck+1.14,'#eee6d6',true)
    add(x,z,.30,.30,deck+1.14,deck+1.30,stone,true,'post')
    add(x,z,.245,.245,deck+1.30,deck+1.35,'#eee6d6',true,'post')
  }
  // Palace Museum 三台. Repeat the pierced profile of the adjoining
  // stair along the actual edge. One bounding contact per bay or post.
  function pier(x,z){
    add(x,z,.40,.40,deck,deck+1.38,stone,true,'courtPier')
    mapRails.push([x,z,.40,false,false])
  }
  function parapet(x,z,length,side){
    mapRails.push([x,z,length,side,false])
    const count=Math.ceil(length/2.10),pitch=(length+.40)/count
    for(let i=0;i<count;i++){
      const a=i*pitch-length/2,u=a+(pitch-.40)/2
      const w=pitch-.40
      add(side?x:x+u,side?z+u:z,side ? .34:w,side?w:.34,
        deck,deck+.98,stone,true,'courtPanel')
      if(i){
        const c=a-.20
        pier(side?x:x+c,side?z+c:z)
      }
    }
  }
  function rail(x,z,length,side=false,fence=false){
    mapRails.push([x,z,length,side,fence])
    const t=fence?red:stone
    const bar=(u,w,d,l,h,t,hit)=>add(side?x:x+u,side?z+u:z,side?d:w,side?w:d,deck+l,deck+h,t,hit)
    if(fence){
      // Seat the two end uprights on the pavement at the exact ends
      // of the mapped span. Butt the rails into their inner faces.
      const width=.10,span=length-2*width
      for(const k of signs)bar(k*(length-width)/2,width,.22,0,1.15,t,true)
      bar(0,span,.19,0,.38,t,true)
      bar(0,span,.21,.83,1.02,t,true)
      const count=Math.ceil(length/.43)-2
      for(let i=1;i<=count;i++){
        const u=(length-width)*(i/(count+1)-.5)
        bar(u,width,.22,.38,.83,t,false)
        bar(u,width,.22,1.02,1.15,t,false)
      }
      return
    }
    bar(0,length,.19,0,.38,t,true)
    bar(0,length,.21,.83,1.02,t,true)
    const n=Math.ceil(length/1.95)
    for(let i=0;i<n;i++)bar((i+.5)*length/n-length/2,.22,.22,.38,1.15,t,false)
  }
  for(const k of signs){
    terminal(k>0?20.28:-22.78)
    // Both 53 m shoulders have the same outside edge. Use a
    // single post at each bend rather than crossing both caps.
    const outer=k*52.78
    pier(outer,19.625)
    parapet(outer,(-31.6+19.425)/2,51.025,true)
    pier(outer,-31.8)
    if(k<0)parapet((-52.58-22.98)/2,-31.8,52.58-22.98,false)
    else{
      pier(20.28,-31.8)
      parapet((20.48+52.58)/2,-31.8,52.58-20.48,false)
      parapet(20.28,(-55.05-32)/2,23.05,true)
    }
    // Continue both upper balustrades north to the existing Bao
    // terminal sockets. The two stair openings have different widths.
    const lip=k>0?-61.85:westZ-halfFlight
    parapet(k>0?20.28:-22.78,(-83+lip)/2,lip+83,true)
    if(k<0){
      // The south landing socket ends at the lip. The return stops
      // on the north face of the square corner bearing.
      const lip=westZ+halfFlight
      parapet(-22.78,(lip-32)/2,-32-lip,true)
      pier(-22.78,-31.8)
    }
  }
  // Retain the full transverse guard. Both ends return to the
  // shared upper course, never a step through the middle.
  const guardZ=oz+15.2,guardHalf=15.5
  rail(ox,guardZ,2*guardHalf,false,true)
  const B=(x,z,w,d,l,h,t,hit=false,shape='',a=0)=>add(ox+x,oz+z,w,d,y+l,y+h,t,hit,shape,a)
  // Separate the fired-brick bed from the marble gallery, with a
  // single bearing face beneath each and a continuous public floor.
  const roomSpan=15.44
  B(0,0,roomSpan,roomSpan,-.72,0,ink,true,'firedBed')
  for(const k of signs){
    B(0,k*9.61,23,3.78,-.72,0,stone,true,k<0?'northLanding':'southLanding')
    B(k*9.61,0,3.78,15.44,-.72,0,stone,true,k<0?'westLanding':'eastLanding')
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
  // Both axial pairs have four metres clear between the strings.
  for(const end of signs)for(const k of signs)for(const edge of [3.8,8.2])
    B(k*edge,end*12.5,.4,2,-.72,.19,stone,true,'cheek',end<0?Math.PI:0)
  for(const side of signs)for(const k of signs)
    B(side*12.5,k*2.2,2,.4,-.72,.19,stone,true,side<0?'westCheek':'eastCheek')
  // The outer colonnade and inner room share one plinth. No middle
  // column or floor step across the sightline.
  for(const k of signs)for(const i of [-10.7,-3.56,3.56,10.7]){
    for(const [x,z] of [[i,k*10.7],...(Math.abs(i)<4?[[k*10.7,i]]:[])]){
      B(x,z,1,1,0,.36,stone,true,'northShoe')
      // One column head at each grid intersection, including corners.
      B(x,z,.78,.78,.36,5.94,red,true,'post')
      B(x,z,.78,.78,5.94,6.08,gold,true)
      B(x,z,.78,.78,6.08,6.6,jade,true)
      B(x,z,.78,.78,7.52,8.1,blue,true)
      const corner=Math.abs(x)===10.7&&Math.abs(z)===10.7
      for(const [l,h,w,d,t] of [[6.60,6.78,.76,.76,red],
        [6.78,6.97,1.44,.56,blue],[6.97,7.15,.54,1.7,jade],
        [7.15,7.34,1.94,.68,blue],[7.34,7.52,.64,2.26,jade]]){
        const turn=Math.abs(x)===10.7&&!corner
        B(x,z,turn?d:w,turn?w:d,l,h,t,true)
      }
    }
  }
  for(let face=0;face<4;face++){
    const a=face*Math.PI/2
    const F=(u,v,w,d,l,h,t,hit=false)=>B(u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),w,d,l,h,t,hit,'',a)
    // Beam ends butt against the square heads. Three painted
    // bracket sets per span, tied to the outer rafter ends.
    const axes=[-10.7,-3.56,3.56,10.7]
    for(let bay=0;bay<3;bay++){
      const pitch=axes[bay+1]-axes[bay],mid=axes[bay]+pitch/2
      for(const [l,h,t] of [[5.94,6.1,gold],[6.1,6.48,blue],[6.48,6.6,jade],
        [7.52,7.96,jade],[7.96,8.1,gold]])
        F(mid,10.7,pitch-.78,.66,l,h,t)
      for(let j=1;j<=3;j++){
        const u=axes[bay]+j*pitch/4
        if(face===0&&bay===1&&j===2)continue
        F(u,10.7,.54,.56,6.60,6.76,red)
        F(u,10.7,.96,.46,6.76,6.94,jade)
        F(u,10.96,.33,1.44,6.94,7.12,blue)
        F(u,11.71,.24,.06,6.97,7.09,gold)
        F(u,10.82,1.29,.53,7.12,7.32,jade)
        F(u,11.04,.42,1.94,7.32,7.52,blue)
        F(u,12.04,.31,.06,7.36,7.48,gold)
        for(const k of signs){
          F(u+k*.46,10.7,.22,.45,7.32,7.52,red)
          F(u+k*.46,11.03,.19,.55,6.94,7.12,blue)
          F(u+k*.46,11.335,.13,.06,6.97,7.09,gold)
        }
      }
      for(let j=0;j<12;j++){
        const u=axes[bay]+(j+.5)*pitch/12
        if(face===0&&Math.abs(u)<1.16)continue
        F(u,11.64,.21,1.06,7.81,8.1,red)
        F(u,12.185,.19,.03,7.83,8.07,gold)
      }
      // The central tablet sits on the beam, clear of the through bay.
      if(face===0&&bay===1){
        F(0,11.045,1.76,.03,6.19,6.52,wood)
        F(0,11.045,1.76,.03,7.52,7.68,wood)
      }
    }
    // One shared pier per corner. Stop lintels against the adjacent
    // return and meet the underside of the ceiling at +8.10.
    if(face===2)B(0,-8,16.34,.34,4.55,8.1,wood,true,'northLintel',a)
    else if(face===1)B(-8,0,.34,15.66,4.55,8.1,wood,true,'westLintel')
    else if(face===3)B(8,0,.34,15.66,4.55,8.1,wood,true,'eastLintel')
    else B(0,8,16.34,.34,4.55,8.1,wood,true,'southLintel')
    for(const x of [-2.67,2.67,8])F(x,8,.54,.54,0,4.55,red,true)
    if(face===0){
      // Butt the two rails to each post face through the existing
      // reveal. Keep the entire gallery side of the rail clear.
      const near=south.z-south.depth/2,run=near-south.pierFace
      for(const centre of returns){
        for(const h of south.levels)
          F(centre,south.pierFace+run/2,.18,run,h-.06,h+.06,wood,true)
      }
    }
    for(const u of [-south.bay,0,south.bay]){
      if(face===0){
        // Open folded leaves and a real two-rail barrier in each bay.
        for(const k of signs){
          // Twelve leaves in six folded pairs, retained as six solids.
          B(u+k*2.23,7.29,.32,1.62,0,4.55,wood,true,'southFold')
          for(const j of signs)F(u+k*2.23+j*.08,8.13,.105,.06,.41,4.39,gold)
        }
        for(const h of south.levels)
          F(u,south.z,south.bay,south.depth,h-.06,h+.06,'#9b7a49',true)
        for(let j=-8;j<=8;j++)for(const [lo,hi] of [[0,.28],[.4,1.10]])
          F(u+j*.28,south.z,.052,.06,lo,hi,ink,true)
      }else{
        // Museum 236464 specifies four leaves in the centre bay on
        // each return and at the back. Two fixed folded pairs frame a
        // flush opening. Each pair sits inside its own 32 cm pocket.
        if(!u){
          const dx=-Math.round(Math.sin(a)),dz=Math.round(Math.cos(a))
          // The two plates are the nearest opposing surfaces.
          const throat=2.015,skin=2.05
          exits.push({x:8*dx,z:8*dz,width:2*throat,a,
            name:['','West gallery','North gallery','East gallery'][face]})
          for(const k of signs){
            for(let i=0;i<2;i++){
              const centre=k*(2.16+i*.16)
              F(centre,7.4,.16,1.2,0,1.4,wood,true)
              // All three through bays have four folded leaves. Each
              // pale field fits between the two solid edge stiles.
              F(centre,7.4,.13,1,1.4,4.55,'#c4b9a5',true)
              for(const j of signs)F(centre,7.4+j*.55,.16,.1,1.4,4.55,wood,true)
            }
            F(k*2.065,7.4,.03,.98,.15,1.2,red,true)
            F(k*2.06,7.4,.04,1.18,1.29,1.37,gold)
            for(let i=-2;i<=2;i++)F(k*2.08,7.4+i*.19,.03,.035,1.4,4.55,wood)
            for(const j of signs)F(k*2.0575,7.4+j*.55,.045,.10,1.4,4.55,red)
            for(let i=0;i<9;i++)F(k*2.05,7.4,.03,1,1.51+i*.36,1.56+i*.36,wood)
            for(const h of [1.4,4.49])F(k*2.05,7.4,.03,1,h,h+.06,red)
            // Seat the bronze plate against the red panel. Carry the
            // face of the folded leaf and its plate into the low plan.
            F(k*(skin+throat)/2,7.4,skin-throat,.18,.96,1.14,gold,true)
          }
          continue
        }
        const span=4.79
        const middle=Math.sign(u)*5.335
        // Museum 236464: lattice windows over fired grey brick.
        // Recess the infill to the inside of the registered 200 mm frame.
        if(face===2){
          B(-middle,-8,span,.24,0,1.4,'#626363',true,'northBrick')
          B(-middle,-8,span,.2,1.4,4.55,'#c4b9a5',true,'northLight')
        }else{
          const side=face===1?-1:1
          B(8*side,-side*middle,.24,span,0,1.4,'#626363',true,side<0?'westBrick':'eastBrick')
          B(8*side,-side*middle,.2,span,1.4,4.55,'#c4b9a5',true,side<0?'westLight':'eastLight')
        }
        for(const k of signs){
          for(let j=-8;j<=8;j++)F(middle+j*.28,8+k*.048,j%4 ? .038:.11,.036,1.4,4.55,wood)
          for(const edge of signs)
            F(middle+edge*(span/2-.05),8+k*.048,.10,.036,1.4,4.55,red)
          for(let j=0;j<9;j++)F(middle,8+k*.083,span,.034,1.48+j*.37,1.53+j*.37,wood)
        }
      }
    }
  }
  B(0,11.15,2.1,.18,6.13,7.68,gold)
  B(0,11.28,1.92,.08,6.21,7.6,blue)
  B(0,0,24.4,24.4,8.1,8.37,wood,true)
  // Bear the closed soffit on the last interior roof ring. The former
  // square cap pierced the tiles at mid-span yet missed the corners.
  const span=2*13.55*.902
  B(0,0,span,span,8.37,8.42,blue)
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
        // East court. Rake only over the actual going. Keep each
        // sixteenth tread extension level across the landing.
        const run=.4,breakX=edge-run
        add(edge-run/2,z,run,.32,top,top+.98,stone,true,'rake')
        if(breakX>inner+.001)
          add((inner+breakX)/2,z,breakX-inner,.32,top,top+.98,stone,true,'levelRail')
        if(i%4===1||i===16){
          // The socket starts on the sloped coping. Seat its exposed
          // collar above the highest point under the square footprint.
          const axis=edge-run/2,base=top+.98-rise/2
          add(axis,z,.24,.24,base-.12*rise/run,base+.07,'#b8ac98',false)
          add(axis,z,.215,.215,base+.07,base+.22,stone,true,'post')
          add(axis,z,.245,.245,base+.22,base+.27,'#eee6d6',false,'post')
          add(axis,z,.185,.185,base+.27,base+.39,stone,true,'post')
        }
      }
      edge=inner
    }
  }
  // Close the right-angled return between each stair cap and the
  // upper course rail. Stay outside the full 6.16 m clear landing.
  const eastEnd=20.28-.17,eastJoin=20.5-eastEnd
  for(const k of signs){
    const x=eastEnd+eastJoin/2,z=eastZ+k*3.24
    add(x,z,eastJoin,.32,deck,deck+.98,stone,true,'eastSocket')
    add(x,z,.28,.28,deck+.98,deck+1.05,'#b8ac98',false)
    add(x,z,.25,.25,deck+1.05,deck+1.23,stone,true,'post')
    add(x,z,.27,.27,deck+1.23,deck+1.28,'#eee6d6',false,'post')
    add(x,z,.20,.20,deck+1.28,deck+1.38,stone,true,'post')
  }
  // Return the west stair coping onto the landing at both ends.
  // Leave all 5.88 metres clear between the inner faces.
  const westEnd=-22.56,westJoin=westEnd-westLip
  for(const k of signs){
    const x=westLip+westJoin/2,z=westZ+k*(halfFlight-.18)
    add(x,z,westJoin,.36,deck,deck+.98,stone,true,'eastSocket')
    add(x,z,.36,.36,deck+.98,deck+1.06,'#b8ac98',false)
    add(x,z,.28,.28,deck+1.06,deck+1.24,stone,true,'post')
    add(x,z,.31,.31,deck+1.24,deck+1.29,'#eee6d6',false,'post')
    add(x,z,.22,.22,deck+1.29,deck+1.38,stone,true,'post')
  }
  // The relief and sloping strings flank the usable runs.
  const strings=pieces.filter(p=>p.shape==='cheek'||p.shape==='westCheek'||p.shape==='eastCheek')
  const porch=pieces.filter(p=>p.shape==='step'&&p.lo===deck&&p.t===stone)
  function walkMap(ctx,x,z){
    ctx.save()
    ctx.translate(x,z)
    ctx.rotate(angle)
    // Paint the full stone bearing. Repaint the two solid screen returns
    // above it, preserving the separate gate approaches.
    ctx.fillStyle='#e1d7c4'
    for(const p of courses){
      const north=p.z-p.d/2,south=p.z+p.d/2
      if(south>north)ctx.fillRect(p.x-p.w/2,north,p.w,south-north)
    }
    for(const [u,v,length,side,fence] of mapRails){
      ctx.fillStyle=fence?'#773520':'#827663'
      if(side){
        const north=v-length/2,south=v+length/2
        if(south>north)ctx.fillRect(u-.21,north,.42,south-north)
      }else if(fence)ctx.fillRect(u-length/2,v-.11,length,.22)
      else ctx.fillRect(u-length/2,v-.21,length,.42)
    }
    // OFM 14/13489/6207, same corner coordinates as taiheWings.
    ctx.fillStyle='#893c30'
    for(const row of [[[382,2625],[382,2620],[451,2618],[452,2623]],
                      [[164,2631],[164,2627],[236,2626],[236,2629]]]){
      ctx.beginPath()
      for(const [u,v] of row){
        const e=(u/4096-.075263715557)*1876.039027,n=(v/4096-.634535002883)*1876.039027
        ctx.lineTo(e*c+n*s,n*c-e*s)
      }
      ctx.closePath();ctx.fill()
    }
    baoHD.walkMap(ctx)
    ctx.fillStyle='#827663'
    for(const [u,v] of terminalPosts)ctx.fillRect(u-.22,v-.18,.44,.36)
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
    for(const k of signs)ctx.fillRect(westToe,westZ+k*(halfFlight-.18)-.18,westEnd-westToe,.36)
    for(const [i,t] of steps.entries())if(i%4===0||i%16===15)
      ctx.fillRect(t.outer-.22,eastZ-3.08,.22,6.16)
    for(const k of signs)ctx.fillRect(eastEnd,eastZ+k*3.24-.16,toe-eastEnd,.32)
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
    for(const p of pieces)if((p.shape==='post'||p.shape==='northShoe')&&p.lo===y)
      ctx.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
    ctx.fillStyle='#773520'
    // South is a viewing edge only. Reuse the actual outer rail face.
    const lip=south.z+south.depth/2
    ctx.fillRect(ox-1.5*south.bay,oz+lip-.42,3*south.bay,.42)
    // Weight the line inward like the terrace rails, keeping the outer edge exact.
    for(const e of exits){
      ctx.save()
      ctx.translate(ox+e.x,oz+e.z)
      ctx.rotate(e.a)
      ctx.fillStyle='#dfd4bd'
      ctx.fillRect(-e.width/2,-1.2,e.width,2.4)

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
    if(a<=13.5&&b<=13.5+(z<oz?1e-8:0)){
      for(const p of strings){
        if(p.shape==='westCheek'||p.shape==='eastCheek'){
          if(Math.abs(z-p.z)<p.d/2&&Math.abs(x-p.x)<=p.w/2)
            return p.hi-.36*(p.w/2+(p.shape==='eastCheek'?x-p.x:p.x-x))
        }else if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<=p.d/2)
          return p.hi-.36*(p.d/2+Math.sign(p.z-oz)*(z-p.z))
      }
      // Inverse rotation can put a shared riser line on either tread.
      // Use the upper closed edge in both directions, including the toe.
      if(z<oz&&b>=11.5&&a>=4&&a<=8){
        for(let i=porch.length-1;i>=0;i--){
          const step=porch[i]
          if(northTread(step)&&Math.abs(x-step.x)<=step.w/2&&
              Math.abs(z-step.z)<=step.d/2+1e-8)return step.hi
        }
      }
      for(const step of porch)if(Math.abs(x-step.x)<=step.w/2&&
        Math.abs(z-step.z)<=step.d/2)return step.hi
    }
    // Existing 43.5 m neck under the outer galleries. Keep the
    // centre relief on each axial flight out of the walk query.
    // Same solid neck, all the way to Bao's south apron at -83.
    // Join the north landing to the existing east bypass. The former
    // |x-ox|<15 and x>16 strips left a 1.25 m break on the same slab.
    // Keep a half-metre inset along the 20.28 m rail. The stair takes precedence.
    if(z>=-83&&z<=oz+14.5&&x>=ox+13.5&&x<=19.78)return deck
    // All of the landing is one stone course up to the apron.
    // Keep 0.5 m inside the rail axes, including the terminal sockets.
    if(z>=-83&&z<oz-13.5&&x>=-22.28&&x<=19.78)return deck
    // The .6 m query inset left an unreported strip on the continuous
    // course ahead of the fence. Wrap its tips into the side routes
    // on that same bearing. Porch contacts above still take priority.
    // Keep the stone bearing under both end posts and the full
    // transverse guard. The physical rails still bar the crossing.
    if(z>=oz+13.5&&z<=guardZ+1.5&&Math.abs(x)<=17.5&&
       (z<=guardZ+.11||a>guardHalf))return deck
    if(a<15&&b<14.6&&!(a<=2&&b>=11.5&&b<=13.5))return deck
    // West portico to the shared neck and both upper shoulders. Stay
    // inside the course edges. Keep the full south viewing barrier.
    if(x>westLip&&x< -13.5&&z>=-83&&z<=-32){
      if(x< -22.28&&Math.abs(z-westZ)>=halfFlight-.36)return
      return deck
    }
    // Both 19.59 m shoulders carry a continuous slab south of the
    // screens too. This is floor only. The wall solids remain in place.
    if(Math.abs(x)>=33.41&&Math.abs(x)<=53&&z>=5&&z<=19.825)return deck
    // A continuous return inside the west rail, including the joint
    // between the rear course and the long wing at z=-19.825.
    if((x>=-52.28&&x< -16&&z>=-32&&z<=-23)||
       (x>=-52.28&&x< -35&&z>=-24&&z<5))return deck
    // East approach. Stay north of the Zhongzuomen wall
    // and outside the pavilion, columns, stair toes and frontal fence.
    // The joints at z=-19.825 and -32 are internal seams, not drops.
    // Same upper course behind the shoulder. Preserve the half metre
    // stand-off at both rail axes, including the inside elbow.
    if(x>16&&x<=19.78&&z>=-55.05&&z<=-29)return deck
    if(x>16&&x<=52.28&&z>=-31.3&&z<=-23)return deck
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
    for(const e of exits){
      const [x,z]=point(ox+e.x,oz+e.z)
      ;(root.userData.publicEntrances??=[]).push({id:'zhonghedian-'+exits.indexOf(e),
        atlasName:name,side:e.name,approach:2.4,x,z,normal:-angle-e.a,length:e.width})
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
  // Shallow carpeted platform and woven key borders.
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
  // Give each ornamental path a solid section for the return view.
  // Each end terminates on the neighbouring strip or the panel frame.
  function carving(t,r,back,front,pts){
    if(!layers.has(t))layers.set(t,[])
    const v=layers.get(t)
    const quad=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d)
    let prev
    for(let i=0;i<pts.length;i++){
      const [x,h]=pts[i],[l,b]=pts[Math.max(0,i-1)],[u,e]=pts[Math.min(pts.length-1,i+1)]
      const scale=r/(2*Math.hypot(u-l,e-b)),dx=(b-e)*scale,dh=(u-l)*scale
      const row=[[x-dx,h-dh,front],[x+dx,h+dh,front],[x+dx,h+dh,back],[x-dx,h-dh,back]]
      if(prev){
        for(let j=0;j<4;j++){
          const k=(j+1)%4
          quad(prev[j],row[j],row[k],prev[k])
        }
      }else quad(...row)
      prev=row
    }
    quad(...prev.reverse())
  }
  // The taller centre panel and two wings carry scalloped gilded crests.
  for(const k of [-1,0,1]){
    const x=k*1.62,w=k?1.32:1.92,h=k?3.17:3.59
    block(x,-2.64,w,.24,.36,h,rose)
    // Return-side frame seated on the back, inside the old .50 m depth.
    for(const j of signs){
      block(x+j*(w/2-.05),-2.79,.10,.06,.36,h,ebony)
      block(x+j*(w/2-.12),-2.775,.04,.03,.58,h-.17,brass)
    }
    for(const [a,b] of [[.36,.58],[h-.17,h]])
      block(x,-2.79,w-.20,.06,a,b,rose)
    block(x,-2.49,w-.16,.06,.56,h-.09,brass)
    block(x,-2.43875,w-.22,.0425,.61,h-.14,ebony)
    block(x,-2.4025,w-.32,.03,.75,h-.23,linen)
    for(const s of signs){
      block(x+s*(w/2-.04),-2.4375,.07,.165,.36,h+.025,rose)
      const arch=[[0,.11],[.28,.11],[.36,.07],[.42,0],[.5,0]]
      for(const [shift,t,r] of [[-.15,ebony,.17],[0,rose,.21],[.11,glint,.043]])
        carving(t,r,-2.70+shift*.12,-2.35+shift*.02,arch.map(([u,v])=>[x+s*w*u,h+v+shift]))
      for(let j=0;j<3;j++){
        const a=x+s*w*(.12+.16*j),b=h+.22+.09*(2-j)
        carving(brass,.105,-2.64,-2.37,[[a,b-.23],[a+s*.14,b-.04],[a,b+.08],[a-s*.11,b],[a,b-.06]])
        carving(glint,.029,-2.37,-2.34,[[a-s*.09,b],[a,b+.08],[a+s*.14,b-.04]])
      }
    }
  }
  // Carved seat, projecting arms, brocade bolster and separate footstool.
  for(const k of signs)for(const j of signs){
    const x=k*.91,z=-1+j*.49
    lathe(x,z,.36,.49,.135,.09,ebony)
    lathe(x,z,.49,.78,.075,.12,rose)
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
    carving(ebony,.13,-1.64,-1.5,[[0,2.17],[k*.28,2.05],[k*.5,1.87],[k*.8,2],[k*.93,1.92]])
    carving(brass,.024,-1.5,-1.47,[[0,2.15],[k*.28,2.03],[k*.5,1.85],[k*.8,1.98]])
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
  block(0,-1.835,4.08,.05,4.69,6.09,brass)
  block(0,-1.7875,3.98,.045,4.74,6.04,rose)
  block(0,-1.7475,3.83,.035,4.82,5.96,silk)
  block(0,-1.72,.148,.02,5.68,5.83,red)
  // South-facing tablet, 允執厥中 read from right to left.
  const strokes=[
    ['50 14 84','62 95','44 47 39 1a','64 69 7a 9a a8'],
    ['12 42','30 34','04 54','15 26','45 36','06 56','36 3a','08 48','54 84 89 99 98','71 66 5a','55 77'],
    ['a1 11 17 0a','22 33','52 43','24 54','44 48 39','26 28 58 56','72 65','74 a4 95','85 78 5a','87 99 aa'],
    ['12 17','12 92 97','16 96','50 5a']
  ]
  strokes.forEach((glyph,i)=>{
    for(const path of glyph)face(ink,.046,-1.728,path.split(' ').map(p=>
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
function sideTread(p){
  const across=Math.abs(p.x-ox)
  return p.shape==='step'&&p.lo===deck&&p.d===4&&across>11.5&&across<13.5
}
function southTread(p){
  return p.shape==='step'&&p.lo===deck&&p.w===4&&p.z>oz+11.5&&p.z<oz+13.5
}
function northTread(p){
  return p.shape==='step'&&p.lo===deck&&p.w===4&&p.z<oz-11.5&&p.z>oz-13.5
}
// Side pieces retain actual plan dimensions for contacts and maps.
// Only the shared carving routines use a temporary north-facing frame.
function cloudStone({T,emit},pieces){
  const layers=new Map()
  let turn=0
  function face(t,a,b,c,d){
    if(!layers.has(t))layers.set(t,[])
    const vertices=layers.get(t)
    if(turn===2){
      for(const [u,h,v] of [a,b,c,a,c,d])vertices.push(2*ox-u,h,2*oz-v)
    }else if(turn){
      for(const [u,h,v] of [a,b,c,a,c,d])vertices.push(ox-turn*(v-oz),h,oz+turn*(u-ox))
    }else vertices.push(...a,...b,...c,...a,...c,...d)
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
  // Museum 236464: gold dragon hexi on inner and outer architraves.
  // Work in the original beam faces. Leave the tablet backing clear.
  const axes=[-10.7,-3.56,3.56,10.7]
  for(let side=0;side<4;side++)for(let bay=0;bay<3;bay++){
    const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const middle=(axes[bay]+axes[bay+1])/2
    const half=(axes[bay+1]-axes[bay]-.78)/2
    for(const hand of signs){
      if(!side&&bay===1&&hand===1)continue
      function field(u,v,h=0){
        const p=middle+hand*u,r=10.7+hand*(.33+h)
        return [ox+c*p-s*r,y+6.29+v,oz+s*p+c*r]
      }
      const relief=(path,r)=>cut(field,path,.021,r,'#b87325','#f8cf68')
      for(const k of signs){
        relief([[-half+.055,k*.154],[0,k*.154],[half-.055,k*.154]],.014)
        const line=(pts,r)=>relief(pts.map(([u,v])=>[k*u,v]),r)
        line([[.13,0],[.27,.075],[.52,.062],[.71,-.073],[1.04,-.067],
          [1.28,.075],[1.57,.061],[1.87,-.071],[2.04,-.046]],.036)
        line([[.23,.054],[.32,-.056],[.46,-.034]],.017)
        line([[2.29,-.127],[2.12,-.042],[2.12,.042],[2.29,.127]],.029)
        line([[2.92,-.11],[2.92,.11],[2.52,.074],[2.47,-.046],[2.76,-.065],
          [2.78,.024],[2.65,.016]],.019)
      }
      relief([[-.096,0],[0,.096],[.096,0],[0,-.096],[-.096,0]],.025)
    }
  }
  // Grey fired brick below the two north lights. Alternate half
  // closers at the piers. Tile the faces instead of overlaying a box.
  for(const item of pieces){
    const kind=item.shape
    const string=kind==='westCheek'||kind==='eastCheek'
    turn=(string||kind==='westBrick'||kind==='eastBrick'||kind==='westLintel'||
      kind==='eastLintel'||sideTread(item))?Math.sign(item.x-ox):0
    // Half-turn the south approach into the same carving frame.
    // Keep winding and return the finished faces to their actual contacts.
    if((item.z>oz&&(kind==='cheek'||kind==='imperial'))||southTread(item))turn=2
    const p=turn===2?{...item,x:2*ox-item.x,z:2*oz-item.z}:
      turn?{x:ox+turn*(item.z-oz),z:oz-turn*(item.x-ox),lo:item.lo,hi:item.hi,
      w:item.d,d:item.w,shape:string?'cheek':kind.replace(/^(west|east)/,'north')}:item
    const {x,z,lo,hi,shape,w,d}=p
    if(shape==='courtPier'){
      // Chi heads below the post axes. Keep the returns out of the
      // concave corner and the neighbouring south terrace assembly.
      if(z===-31.8&&(x===-22.78||x===20.28||Math.abs(x)===52.78)||z===19.625)continue
      const east=x===52.78||x===20.28
      const at=(u,v,r)=>x===-22.78||x===-52.78?[x-.22-r,lo-.29+v,z+u]:
        east?[x+.22+r,lo-.29+v,z-u]:[x-u,lo-.29+v,z-.2-r]
      // In the transverse run the fascia is the north face at -32.
      // Build from the existing stone rather than adding a second wall.
      let prior
      for(const [r,a,b,v] of [[0,.19,.17,0],[.13,.215,.19,0],[.32,.17,.16,.015],
        [.43,.18,.125,.045],[.53,.135,.085,.07]]){
        const row=[]
        for(let i=0;i<8;i++){
          const q=i*Math.PI/4
          row.push(at(a*Math.cos(q),v+b*Math.sin(q),r))
        }
        if(prior)for(let i=0;i<8;i++){
          const j=(i+1)%8
          face(i<4?'#e4dece':'#bcb19e',prior[i],prior[j],row[j],row[i])
        }
        prior=row
      }
      for(let i=1;i<=5;i+=2)face(stone,prior[0],prior[i],prior[i+1],prior[i+2])
      // The throat remains open between muzzle and lower jaw.
      const jaw=(u,v)=>at(u,v,.49)
      face('#c3bba9',at(-.075,-.085,.20),at(-.10,-.09,.49),jaw(.10,-.09),at(.075,-.085,.20))
      face('#eee6d6',jaw(-.10,-.15),jaw(.10,-.15),jaw(.10,-.09),jaw(-.10,-.09))
      face('#b5ab99',at(-.075,-.13,.20),at(.075,-.13,.20),jaw(.1,-.15),jaw(-.1,-.15))
      for(const k of signs){
        // A ridge over the eye and a raised ring around each nostril.
        const brow=(u,v,h)=>at(k*(.116+h),v,u)
        cut(brow,[[.15,.105],[.22,.105],[.30,.067],[.37,.043]],.084,.031,
          '#bcb19e','#eee6d6')
        const ring=(u,v,h)=>at(k*.058+u,.075+v,.53+h)
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4,b=(i+1)*Math.PI/4
          const rim=(q,r,h)=>ring(r*Math.cos(q),r*.72*Math.sin(q),h)
          face('#e4dece',rim(a,.04,0),rim(b,.04,0),rim(b,.025,.016),rim(a,.025,.016))
          face('#998e7c',rim(a,.025,.016),rim(b,.025,.016),rim(b,.018,0),rim(a,.018,0))
        }
        const cheek=[at(k*.075,-.13,.20),at(k*.075,-.085,.20),jaw(k*.1,-.09),jaw(k*.1,-.15)]
        face('#d3cab8',...(k>0?cheek:cheek.reverse()))
      }
      continue
    }
    if(northTread(p)){
      // Closed by the contiguous supporting stones: flanks are seated
      // in the strings, rear in the higher step or north gallery plinth.
      const l=x-w/2,r=x+w/2,n=z-d/2,f=z+d/2
      const seam=x+(Math.round((hi-deck)/.18)%2 ? .31 : -.31)
      const strip=(a,b,v,u,t)=>face(t,[a,hi,v],[a,hi,u],[b,hi,u],[b,hi,v])
      strip(l,r,n,n+.042,'#ece4d4')
      strip(l,seam-.005,n+.042,f-.012,'#d4cbb9')
      strip(seam-.005,seam+.005,n+.042,f-.012,'#ac9f8c')
      strip(seam+.005,r,n+.042,f-.012,'#ded6c5')
      strip(l,r,f-.012,f,'#b1a593')
      // The two vertical sections meet the scroll and the nosing.
      const riser=(a,b,t)=>face(t,[l,a,n],[l,b,n],[r,b,n],[r,a,n])
      riser(hi-.18,hi-.023,stone)
      riser(hi-.023,hi,'#ece4d4')
    }
    if(shape==='southFold'){
      for(const k of signs){
        const plane=(u,v,h=0)=>[x+k*(w/2-.012+h),lo+v,z-k*u]
        const bar=(a,b)=>cut(plane,[a,b],.012,.015,wood,red)
        // The diagonal lattice stopped 30 mm shy of both stiles and
        // 20 mm shy of the rails. Seat it in a narrow red perimeter
        // rebate on the same pale backing, within the folded envelope.
        const band=(l,r,b,t)=>{
          const outer=(u,v)=>plane(u,v,.012)
          face(red,outer(l,b),outer(r,b),outer(r,t),outer(l,t))
        }
        for(const j of signs){
          band(j<0?-.69:.66,j<0?-.66:.69,1.59,4.33)
          band(-.66,.66,j<0?1.59:4.31,j<0?1.61:4.33)
          const u=j*.66,v=2.96+j*1.35
          face(wood,plane(u,2.96-j*1.35),plane(u,2.96-j*1.35,.012),
            plane(u,2.96+j*1.35,.012),plane(u,2.96+j*1.35))
          face(wood,plane(j*.66,v),plane(j*.66,v,.012),
            plane(-j*.66,v,.012),plane(-j*.66,v))
        }
        // Six divisions along the panel. Centre on the vertical line,
        // with opposing diagonals meeting at each lattice node.
        const X=i=>-.66+.22*i,Y=j=>1.61+.225*j
        for(let i=0;i<=6;i++){
          bar([X(i),Y(0)],[X(i),Y(12)])
          if(i<6)for(let j=0;j<12;j+=2){
            bar([X(i),Y(j)],[X(i+1),Y(j+2)])
            bar([X(i+1),Y(j)],[X(i),Y(j+2)])
          }
        }
      }
      continue
    }
    if(shape==='northLintel'||shape==='southLintel'){
      // DPM 243800: paired dragons and pearl in the central field.
      // Bind the painted relief directly to each side of the existing
      // lintel. No projecting sign or new obstruction in the opening.
      // The north return has two full window heads beside the opening.
      // The rotated side returns have the same two 4.79 m lights.
      // Carry the carved head over their backing on both faces.
      const bays=shape==='southLintel'?[-southBay,0,southBay]:[-5.335,0,5.335]
      for(const centre of bays)for(const k of signs){
        const plane=z+k*d/2
        const scale=shape==='northLintel'&&centre!==0?4.79/5.10:1
        const at=(u,v,h=0)=>[x+centre+k*u*scale,lo+v,plane+k*h]
        // Replace the face locally by a thin solid carved fascia.
        const relief=(u,v,h=0)=>at(u,v,.035+h)
        for(const [a,b,t] of [[-2.55,-2.36,red],[-2.36,-1.55,jade],
          [-1.55,1.55,blue],[1.55,2.36,jade],[2.36,2.55,red]]){
          face(t,relief(a,.08),relief(b,.08),relief(b,.93),relief(a,.93))
          face(wood,at(a,.08),at(b,.08),relief(b,.08),relief(a,.08))
          face(wood,at(b,.93),at(a,.93),relief(a,.93),relief(b,.93))
        }
        for(const j of signs){
          const u=j*2.55
          face(wood,at(u,.505-j*.425),at(u,.505+j*.425),
            relief(u,.505+j*.425),relief(u,.505-j*.425))
        }
        const gild=(path,r=.023)=>cut(relief,path,.014,r,'#b98738','#f3d37c')
        for(const v of [.14,.87])gild([[-2.52,v],[0,v],[2.52,v]])
        for(const j of signs){
          const sweep=(p,r)=>gild(p.map(([u,v])=>[j*u,v]),r)
          sweep([[2.39,.17],[2.39,.5],[2.39,.84]],.032)
          sweep([[1.7,.16],[1.52,.31],[1.46,.5],[1.52,.7],[1.7,.85]],.034)
          sweep([[2.26,.25],[1.96,.3],[1.8,.48],[1.93,.68],[2.16,.71],
            [2.22,.55],[2.11,.46],[2.03,.52]])
          sweep([[1.34,.34],[1.18,.57],[1,.63],[.81,.41],[.63,.37],
            [.53,.6],[.34,.67],[.22,.56],[.3,.49],[.42,.51]],.059)
          sweep([[.45,.65],[.54,.76],[.72,.78]])
          sweep([[.88,.47],[.94,.28],[1.12,.25]])
        }
        gild([[0,.39],[.105,.5],[0,.61],[-.105,.5],[0,.39]],.033)
      }
    }
    if(shape==='firedBed'){
      // Museum 236464 and Men Xinning, Forbidden City 2023/1 pp.149–150.
      // Two-chi class fitted to the existing room. Same plane all the
      // way to the marble. Butt the joints rather than overlaying lines.
      const a0=x-w/2,a1=x+w/2,n0=z-d/2,n1=z+d/2
      const rim=[[a0,n0],[a0,n1],[a1,n1],[a1,n0]]
      face(ink,...rim.slice().reverse().map(([u,v])=>[u,lo,v]))
      for(let k=0;k<4;k++){
        const [a,n]=rim[k],[b,f]=rim[(k+1)%4]
        face(ink,[a,lo,n],[b,lo,f],[b,hi,f],[a,hi,n])
      }
      const count=24,pitch=w/count,grout=.005
      const tones=['#333231','#353433','#383735','#343332']
      const span=(a,b,n,f,t)=>face(t,[a,hi,n],[a,hi,f],[b,hi,f],[b,hi,n])
      for(let i=0;i<count;i++){
        const n=z-d/2+i*pitch,f=n+pitch,v=i?n+grout:n
        if(i)span(x-w/2,x+w/2,n,v,'#484540')
        for(let j=0;j<count;j++){
          const a=x-w/2+j*pitch,b=a+pitch,u=j?a+grout:a
          if(j)span(a,u,v,f,'#484540')
          span(u,b,v,f,tones[(j*13+i*7+Math.floor((i+3)*(j+5)/7))%4])
        }
      }
      continue
    }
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
      const at=(u,v,h)=>w>1?[x+k*u,hi-.09+v,z+k*(.25+h)]:[x+k*(.25+h),hi-.09+v,z+u]
      for(const j of signs)cut(at,[[.12,0],[.38,.045],[.68,0],[1,-.046],
        [1.36,.02],[1.62,.045],[1.74,0],[1.65,-.04],[1.53,-.015]].map(([a,b])=>[j*a,b]),
        .007,.017,'#a99d87','#f0e9d7')
    }
    if(shape==='cheek'){
      // North toe to head. A continuous falling face with two raised
      // fillets and a shallow alternating scroll in the stone plane.
      const at=(u,v,h=0)=>[x+u,hi-.36*(2-v)+h,z-1+v]
      const foot=(u,v)=>[x+u,lo,z-1+v]
      const section=[[-.2,-.01],[-.175,0],[-.143,0],[-.13,-.012],
        [.13,-.012],[.143,0],[.175,0],[.2,-.01]]
      for(let i=1;i<section.length;i++){
        const [a,l]=section[i-1],[b,r]=section[i]
        face(i===4?'#d1c6b3':i%2?'#b8aa96':'#f1e8d8',
          at(a,0,l),at(a,2,l),at(b,2,r),at(b,0,r))
        face('#c4b8a5',foot(a,0),at(a,0,l),at(b,0,r),foot(b,0))
        face(stone,at(b,2,-.19),at(b,2,r),at(a,2,l),at(a,2,-.19))
      }
      for(const k of signs){
        const a=k*.2,m=1-k,n=1+k
        face('#c9bca7',foot(a,m),at(a,m,-.01),at(a,n,-.01),foot(a,n))
      }
      for(let i=0;i<4;i++)cut((u,v,h)=>at(-u,v,h-.012),
        [[0,0],[.058,.067],[.09,.16],[.065,.265],[-.03,.32],
          [-.09,.27],[-.075,.19],[-.025,.185],[-.018,.227]]
          .map(([u,v])=>[i%2?-u:u,.048+i*.48+v]),.008,.016,'#a59680','#f4ecd8')
      continue
    }
    if(shape!=='imperial')continue
    const k=-1
    const at=(u,v,h=0)=>[x+k*u,hi-.36*(2-v)+h,z+k*(1-v)]
    const foot=(u,v)=>[x+k*u,lo,z+k*(1-v)]
    const edge='#d8cfba',dark='#ae9f87',pale='#eee6d3'
    for(const j of signs){
      const v=j+1
      // The old four normals pointed into the slab. At the uphill end
      // expose only the raised part above the level of the gallery.
      const base=u=>v===0?foot(u,v):[x+k*u,y,z+k*(1-v)]
      const q=2*j
      for(const [a,b,t] of [[-.34,-.295,'#afa38e'],[-.295,-.06,edge],
        [-.06,-.035,'#c5b69d'],[-.035,0,pale]]){
        const low=u=>a===-.34?base(u):at(u,v,a)
        face(t,low(q),low(-q),at(-q,v,b),at(q,v,b))
      }
      face(edge,foot(q,0),foot(q,2),at(q,2),at(q,0))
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
function courtStone(pieces,{T,emit,drum},east){
  const layers=new Map()
  const rails=pieces.filter(p=>(p.x>0)===east&&(p.shape==='rake'||p.shape==='levelRail'))
  const start=Math.min(...rails.map(p=>p.x-p.w/2)),end=Math.max(...rails.map(p=>p.x+p.w/2))
  for(const p of rails){
    const {x,z,w,lo}=p,drop=p.shape==='rake'?deck/48:0
    const y=f=>lo-drop*(east?f:1-f)
    const ramp=(t,d,l,h,flat=false)=>{
      if(east)d*=.32/.36
      const A=x-w/2,B=x+w/2,N=z-d/2,S=z+d/2
      const a=(flat?lo:y(0))+l,b=(east&&flat?lo:y(1))+l,c=y(0)+h,e=y(1)+h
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
  for(const east of [false,true])courtStone(pieces,{T,emit,drum},east)
  for(const p of pieces){
    if(p.shape==='imperial'||p.shape==='cheek'||p.shape==='rake'||p.shape==='levelRail')continue
    const {x,z,w,d,lo,hi,t,shape,a}=p
    if(shape==='firedBed'||shape==='northBrick'||shape==='westBrick'||shape==='eastBrick'||shape==='westCheek'||shape==='eastCheek'||northTread(p)||southTread(p)||sideTread(p))continue
    if(shape==='courtPier'){
      box(x,lo+.115,z,.4,.23,.4,'#c3bba9')
      box(x,lo+.255,z,.4,.05,.4,'#eee6d6')
      box(x,lo+.63,z,.4,.70,.4,t)
      box(x,lo+1.015,z,.4,.07,.4,'#eee6d6')
      for(const [a,b,r,R,c] of [[1.05,1.10,.17,.135,'#b8ac98'],
        [1.10,1.23,.135,.18,stone],[1.23,1.30,.18,.145,'#e3d9c7'],
        [1.30,1.35,.145,.10,stone],[1.35,1.38,.10,.045,'#eee6d6']])
        drum(x,z,lo+a,lo+b,r,R,c,10)
      continue
    }
    if(shape==='courtPanel'){
      const side=d>w,length=Math.max(w,d)
      for(const [a,b,depth,c] of [[0,.28,.34,'#bcb19e'],[.28,.34,.32,'#e3d9c7'],
        [.34,.57,.22,'#d3cab8'],[.57,.61,.28,'#eee6d6'],
        [.81,.86,.27,'#c6bba7'],[.86,.98,.34,'#e6ddcb']])
        box(x,lo+(a+b)/2,z,side?depth:w,b-a,side?d:depth,c)
      const count=Math.ceil(length/.48)
      for(let j=0;j<count;j++){
        const u=length*((j+.5)/count-.5),a=side?x:x+u,b=side?z+u:z
        drum(a,b,lo+.61,lo+.69,.08,.053,'#b5ab99',8)
        drum(a,b,lo+.69,lo+.81,.053,.103,t,8)
      }
      continue
    }
    if(shape==='northShoe'){
      drum(x,z,lo,lo+.115,.5,.5,'#b9ac98',20)
      drum(x,z,lo+.115,lo+.155,.5,.47,'#e6dcc9',20)
      drum(x,z,lo+.155,lo+.205,.47,.445,'#c6b9a5',20)
      drum(x,z,lo+.205,lo+.29,.445,.49,stone,20)
      drum(x,z,lo+.29,lo+.33,.49,.49,'#eee6d3',20)
      drum(x,z,lo+.33,hi,.49,.435,'#ad9e8b',20)
      continue
    }
    if(shape==='southFold'){
      // Two red stiles at each turned edge and a pale lattice field.
      // Ends touch the existing gold edge trim at z = 8.10.
      const core=w-.024
      box(x,lo+.795,z,core,1.59,d,wood)
      box(x,lo+2.96,z,core,2.74,d-.24,'#c4b9a5')
      for(const k of signs)box(x,lo+2.96,z+k*(d/2-.06),core,2.74,.12,wood)
      box(x,hi-.11,z,core,.22,d,wood)
      for(const j of signs){
        const u=x+j*(w/2-.006)
        box(u,lo+.675,z,.012,1.05,d-.24,red)
        for(const k of signs)box(u,lo+2.275,z+k*(d/2-.06),.012,4.55,.12,wood)
        for(const [a,b,t] of [[0,.15,wood],[1.2,1.33,wood],[1.33,1.38,gold],
          [1.38,1.59,wood],[4.33,4.55,wood]])
          box(u,lo+(a+b)/2,z,.012,b-a,d-.24,t)
      }
      continue
    }
    if(shape==='westLanding'||shape==='eastLanding'){
      const side=shape==='eastLanding'?1:-1
      // Keep the full existing slab contact. This 14 mm finish replaces
      // the paving in the jamb band, with no second face below the sill.
      const depth=.56,mid=x-side*(w-depth)/2,span=4.8,wing=(d-span)/2
      box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      paving(w-depth,d,hi,{T,emit:(g,t)=>emit(g,t,x+side*depth/2,0,z)})
      for(const k of signs){
        box(mid,hi-.007,z+k*(span+wing)/2,depth,.014,wing,t)
        box(mid+k*.27,hi-.007,z,.02,.014,span,'#93836a')
        box(mid+k*.24,hi-.007,z,.04,.014,span,'#eee5d1')
      }
      box(mid,hi-.007,z,.44,.014,span,'#b5a995')
      continue
    }
    if(shape==='southLanding'){
      // Three flush sill stones beneath the viewing edge. Butt the
      // joints against the pier widths, keeping the full gallery level.
      const depth=.56,mid=z-(d-depth)/2,clear=southBay-.54
      const wing=(w-clear)/2-southBay
      box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      paving(w,d-depth,hi,{T,emit:(g,t)=>emit(g,t,x,0,z+depth/2)})
      for(const k of signs){
        box(x+k*(w-wing)/2,hi-.007,mid,wing,.014,depth,t)
        box(x+k*southBay/2,hi-.007,mid,.54,.014,depth,t)
      }
      for(const u of [-southBay,0,southBay]){
        for(const k of signs){
          box(x+u,hi-.007,mid+k*.27,clear,.014,.02,'#93836a')
          box(x+u,hi-.007,mid+k*.24,clear,.014,.04,'#eee5d1')
        }
        box(x+u,hi-.007,mid,clear,.014,.44,'#b5a995')
      }
      continue
    }
    if(shape==='northLanding'){
      // Retain the single bearing and cut the threshold out of the
      // finish, flush with the fired floor and the gallery, never over it.
      const depth=.56,back=z+d/2,mid=back-depth/2
      const clear=4.80,wing=(w-clear)/2
      box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      // Continue solid gallery stones up to the flush inset. Same
      // 10 by 2 layout as the shared finish, seated on the bearing.
      const sw=w/10,sd=(d-depth)/2
      for(let j=0;j<2;j++){
        const edge=z-d/2+j*sd
        for(let i=0;i<10;i++){
          const left=x-w/2+i*sw
          box(left+(sw-.023)/2,hi-.007,edge+(sd-.023)/2,sw-.023,.014,sd-.023,
            ['#d1caba','#cbc3b4','#d5ccbc'][(i*7+j*5+i*j)%3])
          box(left+sw-.0115,hi-.007,edge+(sd-.023)/2,.023,.014,sd-.023,'#9e9584')
        }
        box(x,hi-.007,edge+sd-.0115,w,.014,.023,'#9e9584')
      }
      for(const k of signs){
        box(x+k*(clear+wing)/2,hi-.007,mid,wing,.014,depth,t)
        box(x,hi-.007,mid+k*.27,clear,.014,.02,'#93836a')
        box(x,hi-.007,mid+k*.24,clear,.014,.04,'#eee5d1')
      }
      box(x,hi-.007,mid,clear,.014,.44,'#b5a995')
      continue
    }
    if(shape==='westLight'||shape==='eastLight'){
      box(x,(lo+hi)/2,z,.06,hi-lo,d,t)
      continue
    }
    if(shape==='northLight'){
      // 60 mm backing, two 36 mm grids and two 34 mm cross rails.
      box(x,(lo+hi)/2,z,w,hi-lo,.06,t)
      continue
    }
    if(shape==='eastSocket'){
      for(const [l,h,c] of [[0,.28,'#bcb19e'],[.28,.34,'#e3d9c7'],
        [.34,.81,stone],[.81,.86,'#c6bba7'],[.86,.98,'#e6ddcb']])
        box(x,lo+(l+h)/2,z,w,h-l,d,c)
      continue
    }
    if(shape==='step'&&lo===0&&z===-58.45&&
       ((x>20.5&&d===6.8)||(x< -23&&d===6.6))){
      const direction=Math.sign(x)
      // Keep the tread joint visible on the riser. Split the actual
      // bearing cap at the leading arris rather than painting over it.
      const seam=Math.round(hi*48/deck)%2 ? .43 : -.43
      const edge=.042,lip=.023
      box(x,(hi-.06)/2,z,w,hi-.06,d,'#bdaf98')
      for(const k of signs){
        const depth=d/2-k*seam-.009,v=z+k*(d-depth)/2
        const tone=k>0?'#dad1bf':'#e3dccd'
        box(x-direction*edge/2,hi-.03,v,w-edge,.06,depth,tone)
        const nose=x+direction*(w-edge)/2
        box(nose,hi-(.06+lip)/2,v,edge,.06-lip,depth,tone)
        box(nose,hi-lip/2,v,edge,lip,depth,'#ece4d4')
      }
      box(x,hi-.03,z+seam,w,.06,.018,'#998e7c')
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
      // DPM conservation report 161320. Return the upper marble
      // mouldings around the exposed west shoulder. All offsets cut
      // inward. Keep the full bearing beneath the rail and outlets.
      const wing=x===-43.205&&w===19.59&&d===39.65
      const rear=x===0&&w===106&&d===12.175
      if(hi===deck&&(wing||rear)){
        const west=x-w/2,north=z-d/2,south=z+d/2
        const end=rear?-23:x+w/2
        if(rear)box(15,(lo+hi-.014)/2,z,76,hi-lo-.014,d,t)
        // A single solid core below the top course. Its bed, lower
        // and upper rolls, waist and coping meet at common levels.
        box((west+end)/2,(lo+hi-3.02)/2,z,end-west,hi-3.02-lo,d,t)
        for(const [a,b,inset,tone] of [
          [3.02,2.76,0,'#b7ad9c'],[2.76,2.44,.04,'#d6cebf'],
          [2.44,2.29,.018,'#eee5d4'],[2.29,2.12,.064,'#cec3b1'],
          [2.12,1.97,.104,'#bcb19c'],[1.97,1.14,.145,'#c8beac'],
          [1.14,1.02,.104,'#afa48f'],[1.02,.85,.062,'#d8cebc'],
          [.85,.69,.016,'#ece4d4'],[.69,.54,.047,'#b9b09e'],
          [.54,.014,0,'#ded6c5']]){
          const l=west+inset,n=north+(rear?inset:0)
          box((l+end)/2,hi-(a+b)/2,(n+south)/2,end-l,a-b,south-n,tone)
        }
        // The original paving emits top faces only. Close the thin
        // visible edge below them without laying a second top.
        const strip=(l,n,r,f)=>{
          const g=new T.BufferGeometry()
          const A=[l,hi-.014,n],B=[l,hi,n],C=[r,hi,f],D=[r,hi-.014,f]
          g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...A,...C,...D],3))
          emit(g,t)
        }
        strip(west,south,west,north)
        if(rear)strip(west,north,end,north)
      }else box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      if(w!==43.5||d!==51||x!==-1.25||z!==-57.5||hi!==deck){
        paving(w,d,hi,{T,emit:(g,t)=>emit(g,t,x,0,z)})
        continue
      }
      // Retain the 20 x 38 neck grid. Split on multiples of three
      // so the surrounding paving keeps both pitch and colour phase.
      const dx=w/20,dz=d/38
      const X=i=>x-w/2+i*dx,Z=j=>z-d/2+j*dz
      for(const [a,b,m,n] of [[0,6,0,6],[15,20,0,6],[0,20,6,21],[0,20,27,38],[0,3,21,27],[18,20,21,27]]){
        const cx=(X(a)+X(b))/2,cz=(Z(m)+Z(n))/2
        paving(dx*(b-a),dz*(n-m),hi,{T,emit:(g,t)=>emit(g,t,cx,0,cz)})
      }
      // Close the 14 mm finish down to the bearing across the two
      // returns. Joint at the toe, with a single unbroken stone
      // beneath each fence end. Nothing laid over the old faces.
      const colour=['#d1caba','#cbc3b4','#d5ccbc','#9e9584']
      const side=oz+13.5,course=j=>j===24?side:Z(j)
      const fill=(l,r,n,f,t)=>box((l+r)/2,hi-.007,(n+f)/2,r-l,.014,f-n,t)
      // North apron spans both flights and the axial relief. Register
      // the toe and mid-flight joint, retaining the Bao joint at Z(0).
      const north=j=>j===4?oz-13.5:j===5?oz-12.5:Z(j)
      for(const [a,b,start,end,row] of [[6,15,0,6,north],[3,18,21,27,course]]){
        for(let j=start;j<end;j++){
          const n=row(j),f=row(j+1),joint=.023
          for(let i=a;i<b;i++){
            const l=X(i),r=X(i+1)
            fill(l,r-joint,n,f-joint,colour[(i*7+j*5+i*j)%3])
            fill(r-joint,r,n,f-joint,colour[3])
          }
          fill(X(a),X(b),f-joint,f,colour[3])
        }
      }
    }else box(x,(lo+hi)/2,z,w,hi-lo,d,t,-a)
  }
  baoHD.baoRoof({T,emit,box,drum})
  // Curved roof in four ruled, ribbed faces. Rounded gilded bronze crown.
  const tile=[],rib=[],soffit=[],fascia=[],edgeGold=[],hipBed=[],hipCrown=[]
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
      if(j===9){
        // Follow the same curved corners and angular divisions on every
        // return. Close the outer edge, underside and inside bearing.
        const A=vertex(r,t,0),B=vertex(s,t,0),C=vertex(s,t+1/36,0),D=vertex(r,t+1/36,0)
        const seat=([x,h,z])=>[x,y+8.42,z]
        const drop=([x,h,z],d)=>[x,h-d,z]
        const quad=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d)
        const l=drop(B,.145),q=drop(C,.145)
        quad(soffit,seat(A),seat(D),q,l)
        quad(soffit,A,D,seat(D),seat(A))
        quad(edgeGold,B,drop(B,.036),drop(C,.036),C)
        // Close each exposed ridge end against the outer tile edge.
        rib.push(...B,...vertex(s,t+.012,0),...vertex(s,t+.006,.078))
        quad(fascia,drop(B,.036),l,q,drop(C,.036))
      }
      strip(rib,t,t+.006,0,.078)
      strip(rib,t+.006,t+.012,.078,0)
    }
    // One continuous glazed hip per shared corner. Use the exact
    // stations of the existing curved tile surface, not a straight chord.
    const dx=Math.cos(a+Math.PI/4),dz=Math.sin(a+Math.PI/4)
    const section=[[-.28,-.095],[-.28,.085],[-.19,.13],[-.19,.235],
      [-.10,.32],[.10,.32],[.19,.235],[.19,.13],[.28,.085],[.28,-.095]]
    let last
    for(let j=0;j<=10;j++){
      const [x,b,z]=vertex(j===10?1:.02+.098*j,1,0)
      const row=section.map(([u,h])=>[x-dz*u,b+h,z+dx*u])
      if(last)for(let n=0;n<row.length-1;n++){
        const band=n>=3&&n<=5?hipCrown:hipBed
        band.push(...last[n],...last[n+1],...row[n+1],
          ...last[n],...row[n+1],...row[n])
      }
      if(last)hipBed.push(...last[9],...last[0],...row[0],...last[9],...row[0],...row[9])
      if(j===10){
        const middle=[x,b+.08,z]
        for(let n=0;n<row.length;n++)
          hipBed.push(...middle,...row[n],...row[(n+1)%row.length])
      }
      last=row
    }
    // A rider and seven figures per hip. Follow the actual slope
    // at the base of each saddle, including the outward corner lift.
    const profiles=[
      [[-.15,.31],[-.18,.61],[-.08,.78],[.055,.74],[.06,.6],[.17,.38]],
      [[-.16,.33],[-.24,.65],[-.02,.54],[.24,.61],[.12,.31]],
      [[-.14,.29],[-.31,.7],[-.09,.57],[.07,.31]],
      [[-.09,.32],[.03,.58],[.19,.64],[.26,.44],[.17,.30]],
      [[-.07,.29],[.09,.64],[.27,.48],[.15,.29]],
      [[-.22,.30],[-.31,.52],[-.16,.6],[.07,.32]],
      [[-.17,.26],[-.08,.52],[.07,.57],[.18,.33]],
      [[-.14,.26],[-.27,.52],[-.04,.49],[.16,.27]]
    ]
    const seat=r=>{
      const f=(r-.02)/.098,j=Math.floor(f)
      const l=vertex(.02+.098*j,1,0),h=vertex(.02+.098*(j+1),1,0)
      return l.map((v,n)=>v+(h[n]-v)*(f-j))
    }
    for(let j=0;j<profiles.length;j++){
      const r=1-(.46+j*.73)/(13.55*Math.SQRT2)
      const [x,b,z]=seat(r)
      const cast=(outline,d,t)=>{
        const path=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)))
        const g=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false})
        emit(g.translate(0,0,-d/2),t,x,b+.32,z,0,-a-Math.PI/4)
      }
      const base=u=>seat(r+u/(13.55*Math.SQRT2))[1]-b-.015
      cast([[-.29,base(-.29)],[.29,base(.29)],[.26,.112],[-.26,.112]],.255,'#ab6320')
      cast([[-.22,.112],[-.29,.39],[-.08,.31],[.07,.29],[.13,.43],[.26,.44],
        [.30,.35],[.18,.30],[.19,.112],[.09,.112],[.04,.20],[-.09,.20],[-.13,.112]],.21,'#e69b2a')
      cast(profiles[j],.145,'#ffd261')
    }
  }
  for(const [list,color] of [[tile,'#c97a21'],[rib,'#f3b341'],[soffit,blue],[fascia,wood],[edgeGold,gold],[hipBed,'#b97221'],[hipCrown,'#f3b43c']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(list,3))
    emit(g,color)
  }
  // Gilt copper crown: flared foot, throat and bead under the orb.
  for(const [b,t,r,R,c] of [[14.35,14.59,.91,.87,'#a76724'],
    [14.59,14.77,.87,.74,gold],[14.77,14.82,.74,.79,'#ffe498'],
    [14.82,14.96,.79,.56,'#ecb848'],[14.96,15.12,.56,.35,'#bd792c'],
    [15.12,15.19,.35,.46,'#ffdd82'],[15.19,15.36,.46,.386,gold]])
    drum(ox,oz,y+b,y+t,r,R,c,20)
  emit(new T.SphereGeometry(.68,18,12),gold,ox,y+15.92,oz)
}
