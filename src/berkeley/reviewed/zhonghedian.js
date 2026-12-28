// 中和殿 · Beijing, inspected 2026-12-28. Same reviewed origin as Taihe Dian.
// https://www.dpm.org.cn/explore/building/236464.html (3x3 bays, galleries,
// gilded finial, yellow glazed pyramidal roof, doors and axial relief)
// https://img.dpm.org.cn/Uploads/File/2024/06/08/%E6%96%87%E5%8D%8E%E9%A3%9E%E7%BE%BD%E9%9B%86-u666430e897e64.pdf#page=6
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (public grounds)
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Building features 6384630642 / 88543513, terrace 88543090. Preserve
// the surrounding multipolygon and its voids. Only replace the two shells.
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
    for(const [a,b] of [[-83,-62],[-54,-32]])rail(k>0?20.28:-22.78,(a+b)/2,b-a,true)
  }
  rail(ox,oz+15.2,31,false,true)
  const B=(x,z,w,d,l,h,t,hit=false,shape='',a=0)=>add(ox+x,oz+z,w,d,y+l,y+h,t,hit,shape,a)
  B(0,0,23,23,-.72,0,stone,true,'pave')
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
    F(0,8,16.3,.34,4.55,8.1,wood,true)
    for(const x of [-8,-2.67,2.67,8])F(x,8,.54,.56,0,4.55,red,true)
    for(const u of [-5.34,0,5.34]){
      if(face===0){
        // Open folded leaves and a real two-rail barrier in each bay.
        for(const k of signs){
          F(u+k*2.23,7.29,.32,1.62,0,4.55,wood,true)
          F(u+k*2.23,8.13,.21,.06,.41,4.39,gold)
        }
        for(const h of [.34,1.16])F(u,8.45,4.83,.12,h-.06,h+.06,'#9b7a49',true)
        for(let j=-8;j<=8;j++)F(u+j*.28,8.45,.052,.06,0,1.16,ink,true)
      }else{
        F(u,8,4.81,.24,0,1.4,wood,true)
        F(u,8,4.81,.2,1.4,4.55,'#c4b9a5',true)
        for(const k of signs){
          for(let j=-8;j<=8;j++)F(u+j*.28,8+k*.13,j%4 ? .038:.11,.06,1.4,4.55,wood)
          for(let j=0;j<9;j++)F(u,8+k*.16,4.81,.05,1.48+j*.37,1.53+j*.37,wood)
        }
      }
    }
  }
  B(0,11.15,2.1,.18,6.13,7.68,gold)
  B(0,11.26,1.92,.08,6.21,7.6,blue)
  B(0,0,24.4,24.4,8.1,8.37,wood,true)
  B(0,0,23,23,8.37,8.65,blue)
  // Dark fired floor, stepped rug, gilded screen and yellow cushion.
  B(0,0,15.6,15.6,0,.035,ink)
  for(let i=0;i<3;i++)B(0,-1,8-i*.42,6-i*.42,.035+i*.15,.185+i*.15,i===2?'#807965':wood)
  for(const j of [-1,0,1]){
    const h=j?3.3:4.1
    B(j*1.52,-2.62,1.52,.26,.485,h,red)
    B(j*1.52,-2.46,1.29,.08,.76,h-.23,gold)
    B(j*1.52,-2.4,1.17,.06,.85,h-.33,'#c48954')
    B(j*1.52,-2.62,1.54,.4,h,h+.18,gold)
    B(j*1.52,-2.62,.67,.5,h+.18,h+.41,gold,false,'post')
  }
  B(0,-1,2.28,1.37,.485,1.1,wood)
  B(0,-1,2.1,1.23,1.1,1.34,gold)
  B(0,-1.61,2.23,.16,1.34,2.07,wood)
  B(0,-1.5,1.83,.1,1.34,1.82,gold)
  for(const k of signs){
    B(k*1.06,-1,.15,1.12,1.34,1.59,wood)
    B(k*3.45,-2,.62,.62,.485,8.1,wood,false,'post')
    B(k*3.45,-1.65,.48,.08,1.28,6.85,gold)
    for(const u of [1.48,3.45]){
      B(k*u,2.38,.62,.62,.035,.19,gold,false,'post')
      for(const j of signs)B(k*u+j*.17,2.38,.1,.12,.19,1.22,red)
      B(k*u,2.38,.64,.64,1.22,1.36,wood,false,'post')
      B(k*u,2.38,.4,.4,1.36,1.98,gold,false,'post')
    }
  }
  // The four upper courses are solid paving. The higher porch and
  // steps continue to use their own contacts. Keep an inset at drops
  // so a lower foot cannot acquire the upper level across a cliff.
  const courses=pieces.filter(p=>p.shape==='pave'&&p.hi===deck)
  function terrace(u,v){
    const x=u*c+v*s,z=v*c-u*s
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
  return {pieces,terrace,course,ring:[[-11.25,-11.25],[11.25,-11.25],[11.25,11.25],[-11.25,11.25]].map(([x,z])=>point(x+ox,z+oz))}
}

export function drawCentral({pieces},{T,emit,box,drum,paving}){
  for(const p of pieces){
    const {x,z,w,d,lo,hi,t,shape,a}=p
    if(shape==='post')drum(x,z,lo,hi,w/2,w/2,t,14)
    else if(shape==='pave'){
      box(x,(lo+hi-.014)/2,z,w,hi-lo-.014,d,t)
      paving(w,d,hi,{T,emit:(g,t)=>emit(g,t,x,0,z)})
    }else box(x,(lo+hi)/2,z,w,hi-lo,d,t,-a)
  }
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
