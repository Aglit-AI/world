// Taihedian, southern three-tier terrace. Inspected 2026-12-28.
// https://www.dpm.org.cn/Uploads/pdf/5064/T00092_00.pdf (pierced white marble and drains)
// https://taociguan.dpm.org.cn/images/zjcphoto/2023-12-05/20f5a2ecb4244258953ea317c56dd3e4.jpg
// https://www.globalphotos.org/beijing/20150406/IMG_8786.jpg (panel and spout)
// https://imaginoso.com/files/china/beijing/2509-forbidden-city-hall-supreme-harmony-gargoyles-marble-terrace-4781.jpg
// https://img1.bjd.com.cn/2024/01/23/87836e7750e30f0fdf23d9d6893a073066cb4bec.jpeg
// https://chaitabi.tokyo/images/reviews/1774443470163.webp (paired stair runs)
// Repeated profiles and spout scale estimated. Only the visible stone is
// tessellated here. The reviewed plan supplies the same slope to contacts.
export function terraceStone(plan,{T,emit}){
  const {c,s}=plan.taihe
  const cream='#e4dece',cap='#eee7d7',grey='#b0a998',shadow='#817768'
  const stone=['#c9c2b3','#d5cebf','#cfc8bc','#beb8ac','#dcd5c7']
  // One set of triangle lists for the entire stair court. emit folds all
  // colours into the existing vertex-coloured pavilion mesh.
  const batches=new Map()
  function quad(t,a,b,c,d){
    let list=batches.get(t)
    if(!list)batches.set(t,list=[])
    list.push(...a,...b,...d,...b,...c,...d)
  }
  for(const p of plan.parts){
    if(!p.carving||p.carving==='span')continue
    const [x,z,w,d]=p.b
    const floor=p.y[0],u=x*c+z*s,v=z*c-x*s
    const imperial=p.carving==='imperial'
    const stairs=p.carving==='flight',front=p.carving==='face'
    const length=front||p.carving==='landing'?w:d
    const landing=length-(p.sidePitch||.4),half=stairs?w/2:.5
    // Local a runs along a rail, b points across it. Start on the first
    // cheek and meet the next landing at the outermost tread edge.
    const at=p.turn?(a,y,b)=>[u+d/2-a,floor+y,v-b]:
      stairs||imperial?(a,y,b)=>[u+b,floor+y,v+d/2-a]:
      front||p.carving==='landing'?(a,y,b)=>[u+a-w/2,floor+y,v+b]:
      (a,y,b)=>[u+Math.sign(u)*b,floor+y,v+a-d/2]
    const grade=p.grade||(()=>0)
    function block(a,b,l,h,n,f,t,sloped=false){
      // End the incline at the top riser, then continue level to the rail.
      if(stairs&&sloped&&a<landing&&b>landing){
        block(a,landing,l,h,n,f,t,true)
        block(landing,b,l,h,n,f,t,true)
        return
      }
      // The last going of each imperial slab bears on the actual
      // landing. Preserve the original carved top and rake, trimming
      // only the underside where the deck takes over from the wedge.
      if(imperial&&sloped&&p.heel){
        const joint=length-p.heel
        if(a<joint&&b>joint){
          block(a,joint,l,h,n,f,t,true)
          block(joint,b,l,h,n,f,t,true)
          return
        }
        if(a>=joint){
          const bed=grade(length)
          const L=at(a,bed,n),R=at(b,bed,n),U=at(a,bed,f),V=at(b,bed,f)
          const A=at(a,h+grade(a),n),B=at(b,h+grade(b),n)
          const C=at(a,h+grade(a),f),D=at(b,h+grade(b),f)
          quad(t,U,V,D,C);quad(t,R,L,A,B)
          quad(t,V,R,B,D);quad(t,C,D,B,A)
          return
        }
      }
      const A=sloped?grade(a):0,B=sloped?grade(b):0
      const bl=at(a,l+A,n),br=at(b,l+B,n),tl=at(a,h+A,n),tr=at(b,h+B,n)
      const L=at(a,l+A,f),R=at(b,l+B,f),U=at(a,h+A,f),V=at(b,h+B,f)
      quad(t,L,R,V,U);quad(t,br,bl,tl,tr)
      quad(t,bl,L,U,tl);quad(t,R,br,tr,V)
      quad(t,U,V,tr,tl);quad(t,bl,br,R,L)
    }
    // Rounded mouldings with a stepped silhouette, no texture planes.
    // Palace Museum, Taihedian rail and corner drain photographs.
    // https://img.dpm.org.cn/Uploads/Picture/2020/03/04/s5e5f0a83254d3.jpg
    // https://taociguan.dpm.org.cn/images/zjcphoto/2023-12-05/20f5a2ecb4244258953ea317c56dd3e4.jpg
    function turned(a,y,rings,t){
      let prior
      for(const [h,r] of rings){
        const row=[]
        for(let k=0;k<8;k++){
          const theta=k*Math.PI/4
          // Staggered scallops on the short cylindrical carved crowns.
          const wave=h>.93&&h<1.195?.012*Math.cos(3*theta+24*h):0
          row.push(at(a+r*Math.cos(theta),y+h+wave,r*Math.sin(theta)))
        }
        if(prior)for(let k=0;k<8;k++){
          const j=(k+1)%8
          if(r===0)batches.get(t).push(...prior[j],...prior[k],...row[k])
          else quad(t,prior[j],prior[k],row[k],row[j])
        }
        prior=row
      }
    }
    function spout(a){
      // Faceted brow, flared nostrils and a separated lower jaw. The
      // throat remains open. Corner drains are larger than field drains.
      const scale=a<.6||a>length-.6?1.12:.87
      const tip=(x,y,z)=>at(a+x*scale,-.23+y*scale,.91+z*scale)
      let prev
      for(const [z,r,y,h] of [[0,.22,0,.18],[.22,.245,.01,.19],[.41,.16,.04,.115],[.59,.18,.09,.095],[.65,.135,.095,.072]]){
        const row=[[-r,y],[0,y-h],[r,y],[r*.77,y+h*.8],[0,y+h],[-r*.77,y+h*.8]].map(([x,b])=>tip(x,b,z))
        if(prev)for(let i=0;i<6;i++){
          const j=(i+1)%6
          quad(i<2?grey:cream,prev[i],prev[j],row[j],row[i])
        }
        prev=row
      }
      quad(cream,prev[0],prev[1],prev[2],prev[4])
      for(const k of [-1,1]){
        const b=k<0?0:2
        batches.get(cream).push(...prev[b],...prev[4],...prev[k<0?5:3])
        quad(shadow,tip(k*.04,.117,.654),tip(k*.084,.1,.654),tip(k*.095,.135,.654),tip(k*.055,.148,.654))
        const eye=tip(k*.22,.09,.33)
        quad(shadow,tip(k*.21,.04,.27),tip(k*.17,.07,.43),tip(k*.2,.14,.33),eye)
        quad(cap,tip(k*.24,.1,.21),eye,tip(k*.16,.16,.42),tip(k*.19,.21,.27))
        quad(cream,tip(k*.19,-.14,.1),tip(k*.12,-.17,.55),tip(k*.12,-.105,.58),tip(k*.18,-.05,.19))
      }
      // Close the underside of the jaw. The open throat above it
      // remains in shadow, with a pair of teeth cut into the upper lip.
      quad(grey,tip(-.19,-.14,.1),tip(.19,-.14,.1),tip(.12,-.17,.55),tip(-.12,-.17,.55))
      quad(shadow,tip(-.18,-.05,.19),tip(.18,-.05,.19),tip(.16,-.075,.41),tip(-.16,-.075,.41))
      for(const side of [-1,1]){
        const x=side*.092
        quad(cap,tip(x-.02,.06,.59),tip(x+.02,.06,.59),
          tip(x+.011,-.052,.575),tip(x-.011,-.052,.575))
        // Turned nostril scroll on each flank of the upturned muzzle.
        curl((u,v,h)=>{
          const z=.566+.061*u,Y=.106+.041*v
          const r=z<.59?.16+(z-.41)/9:.18-(z-.59)*.75
          const mid=z<.59?.04+(z-.41)*.05/.18:.09+(z-.59)/12
          const H=z<.59?.115-(z-.41)*.02/.18:.095-(z-.59)*.023/.06
          const t=(Y-mid)/H
          const width=r*(t<0?1+t:t<.8?1-.2875*t:3.85*(1-t))
          return tip(side*(width+.002+.018*h),Y,z)
        },side)
      }
      quad(grey,tip(-.12,-.17,.55),tip(.12,-.17,.55),tip(.12,-.105,.58),tip(-.12,-.105,.58))
      quad(cream,tip(-.18,-.05,.19),tip(.18,-.05,.19),tip(.12,-.105,.58),tip(-.12,-.105,.58))
    }
    // Relief vocabulary from the Palace Museum balustrade photo above
    // and the column study (2015 upload). Original simplified cloud curls,
    // not a transcription of individual carved panels.
    // https://img.redocn.com/sheying/20150518/taihedianwangzhuyunlongyunfengtuan_4342662.jpg
    // https://topgid.net/uploads/posts/2019-05/1715-5cefd17393954.jpeg
    function curl(point,hand){
      let prev
      for(let j=0;j<=14;j++){
        const a=j*.52,r=1-j*.054
        const row=[-.12,0,.12].map(k=>point(hand*(r+k)*Math.cos(a),
          (r+k)*Math.sin(a),k===0?1:0))
        if(prev)for(let i=0;i<2;i++)quad(i?cream:cap,prev[i],prev[i+1],row[i+1],row[i])
        prev=row
      }
    }
    if(imperial){
      // The top and its two borders divide one sloping slab. Stop the
      // supporting wedge where it meets the solid terrace behind it.
      for(const k of [-1,1]){
        const a=length-(p.heel??.4)
        quad(stone[3],at(0,0,k*w/2),at(a,0,k*w/2),
          at(a,grade(a),k*w/2),at(0,0,k*w/2))
        const b=k*(w/2-.23)
        block(0,length,0,.55,b-.23,b-.09,stone[0],true)
        block(0,length,0,.62,b-.09,b+.09,cream,true)
        block(0,length,0,.55,b+.09,b+.23,stone[0],true)
        for(let j=0;j<4;j++){
          const m=.76+j*1.46
          curl((x,y,h)=>at(m+y*.51,grade(m+y*.51)+.55+.065*h,k*1.29+.55*x),k)
        }
      }
      block(0,length,0,.55,-w/2+.46,w/2-.46,stone[2],true)
      // Imperial path motif, original estimate within the existing
      // cloud borders. https://www.dpm.org.cn/lemmas/244764.html
      // Carve a winding spine, tapering whiskers and forked antlers.
      const relief=(a,b,h)=>at(a,grade(a)+.55+h,b)
      function ridge(path,rise){
        let prior
        for(const [a,b,r] of path){
          const row=[-1,-.54,0,.54,1].map(t=>relief(a,b+r*t,r*rise*(1-t*t)))
          if(prior)for(let i=0;i<4;i++)quad([grey,cream,cap,stone[1]][i],prior[i],prior[i+1],row[i+1],row[i])
          prior=row
        }
      }
      const spine=[]
      for(let i=0;i<=54;i++){
        const t=i/54
        spine.push([.25+4.26*t,.394*Math.sin(5*Math.PI*t),.004+.158*Math.sin(t*Math.PI*.63)])
      }
      ridge(spine,.51)
      ridge([[4.29,0,.08],[4.51,0,.23],[4.71,0,.256],[4.86,0,.144],[5,0,.178],[5.07,0,.002]],.49)
      for(const k of [-1,1]){
        ridge([[4.55,k*.17,.058],[4.72,k*.35,.049],[5.01,k*.41,.035],[5.32,k*.34,.002]],.84)
        ridge([[4.88,k*.38,.03],[5.04,k*.52,.022],[5.14,k*.54,.002]],.8)
        ridge([[4.91,k*.1,.034],[5.02,k*.36,.03],[5.18,k*.49,.021],[5.27,k*.44,.002]],.96)
        ridge([[4.58,k*.12,.048],[4.68,k*.128,.062],[4.75,k*.12,.002]],2.1)
      }
      curl((x,y,h)=>relief(5.58+y*.19,x*.19,.052*h),1)
      continue
    }
    if(stairs){
      // Keep each cheek flush with its landing and its adjacent tread.
      const cuts=Math.ceil(landing)
      for(let i=0;i<cuts+(p.sidePitch?1:0);i++){
        const a=Math.min(i,landing),b=i===cuts?length:Math.min(landing,i+1)
        for(const k of [-half,half])quad(stone[(i+1)%5],at(a,0,k),at(b,0,k),
          at(b,grade(b),k),at(a,grade(a),k))
      }
      quad(grey,at(0,0,-half),at(0,0,half),at(0,grade(0),half),at(0,grade(0),-half))
    }
    const count=stairs?(p.posts||3):Math.max(1,Math.round((length-1)/2.4))
    const margin=stairs ? .22 : .5
    const spacing=(length-2*margin)/count
    block(0,length,0,.13,-half,half,stone[1],true)
    block(0,length,.13,.42,-.13,.13,stone[0],true)
    block(0,length,.42,.485,-.17,.17,cream,true)
    block(0,length,.745,.86,-.145,.145,cap,true)
    if(front){
      // Return of the landing is 0.9 m from the parapet centre. Project
      // only into the solid apron bays, never across a stair opening.
      for(const [lo,hi,out,t] of [[-2.97,-2.66,.99,grey],[-2.64,-2.49,1.03,cream],
        [-1.39,-1.24,1.02,cream],[-1.23,-1.11,.98,grey],[-1.1,-.88,1.05,stone[0]],
        [-.86,-.75,1.01,shadow],[-.74,-.4,.98,stone[2]],[-.39,-.04,1.03,cream]]){
        block(0,length,lo,hi,.895,out,t)
      }
      for(let i=0;i<count;i++){
        const a=i*length/count+.017,b=(i+1)*length/count-.017
        block(a,b,-2.48,-1.4,.896,.933,stone[(i+floor)%5])
        block(a+.11,b-.11,-2.34,-1.54,.933,.949,grey)
        block(a+.16,b-.16,-2.28,-1.6,.949,.974,stone[(i+2)%5])
      }
    }
    for(let i=0;i<=count;i++){
      const a=margin+i*spacing,y=grade(a)
      block(a-.175,a+.175,y+.04,y+.86,-.175,.175,stone[(floor+i)%5])
      if(stairs&&i===0){
        // Forecourt end post. Return the carved collar around all four
        // sides and leave the lower chamfer above the inclined plinth.
        block(a-.205,a+.205,y+.24,y+.31,-.205,.205,cream)
        block(a-.19,a+.19,y+.31,y+.36,-.19,.19,stone[3])
        curl((x,b,h)=>at(a-.175-.026*h,y+.59+b*.145,x*.13),1)
      }
      block(a-.195,a+.195,y+.86,y+.93,-.195,.195,cream)
      turned(a,y,[[.93,.14],[.99,.162],[1.025,.144],[1.09,.161],[1.13,.148],[1.178,.166],[1.205,.13],[1.215,0]],cap)
      if(front && Math.abs(Math.abs(u+a-w/2)-11)>4.1)spout(a)
      if(i===count)continue
      const m=a+spacing/2
      // Low relief on both exposed stair panels. The curl feet meet
      // the .26 m panel faces, clear of the pier and the tread edge.
      if(stairs)for(const side of [-1,1])for(const hand of [-1,1]){
        curl((x,y,h)=>{
          const t=m+hand*.265+x*.21
          return at(t,grade(t)+.275+.088*y,side*(.13+.027*h))
        },hand)
      }
      // Two genuine openings between the panel and handrail.
      // One turned support per opening pair. Follow the inclination
      // across the neck so the collar meets both pitched mouldings.
      let last
      for(const [height,r] of [[.485,.082],[.54,.055],[.606,.108],[.65,.072],[.696,.137],[.745,.146]]){
        const ring=[]
        for(let j=0;j<6;j++){
          const t=j*Math.PI/3,q=m+r*Math.cos(t)
          ring.push(at(q,grade(q)+height,r*Math.sin(t)))
        }
        if(last)for(let j=0;j<6;j++){
          const k=(j+1)%6
          quad(height===.65?stone[0]:cream,last[j],last[k],ring[k],ring[j])
        }
        last=ring
      }
      for(const k of [-1,1]){
        const x=m+k*(spacing*.5-.255)
        block(x-.09,x+.09,.625,.745,-.1,.1,cream,true)
      }
    }
  }
  for(const [color,positions] of batches){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    emit(g,color)
  }
}
