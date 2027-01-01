// First Pres Berkeley: fpcberkeley.org/wp-content/uploads/2026/08/Website-campus-map.png
// South up. Sanctuary1-1920.jpg and Geneva-Hall1-1920.jpg (2023/08).
// Public level only. Partitions, furniture, organ orientation and heights inferred.
// Parent registers first. Keep its exterior, surveyed rim and doorway collision.
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [X,Z]=frame.position(37.8665504,-122.2607911)
  const [U,V]=frame.position(37.8665959,-122.2604164)
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  for(const h of new Set([...data.cells.values()].flatMap(a=>a.houses))){
    const art=h.campusArt, hall=art?.id==='southside/first-pres/308184303'
    if((!hall&&art?.id!=='southside/first-pres/308184300')||!h.reconstruction||
      h.hold||h.hidden||h.plan||art.interior||art.firstPresLevel)continue
    const shell=h.reconstruction,wall=art.blockedAt
    const blocks=[],parts=[],rooms=[]
    const oak='#b7793e',walnut='#60391f',cream='#fff0ce',blue='#31586d'
    function add(x,z,w,d,y,height,t,solid=false){
      parts.push([x,z,w,d,y,height,t])
      if(solid)blocks.push([x,z,w/2+.19,d/2+.19])
    }
    const fixture=(x,z,w,d,height,t)=>add(x,z,w,d,0,height,t,true)
    function divide(x,z,len,vertical=false){
      for(const side of [-1,1]){
        const a=side*(len+2.6)/4,b=(len-2.6)/2
        fixture(x+(vertical?0:a),z+(vertical?a:0),vertical?.18:b,vertical?b:.18,3.35,cream)
      }
      add(x,z,vertical?.2:2.65,vertical?2.65:.2,2.65,.7,oak)
    }
    function room(name,x,z,w,d){
      rooms.push({name,x,z,w,d})
    }
    function table(x,z){
      fixture(x,z,2,.94,.73,walnut)
      add(x,z,2.2,1.08,.73,.09,oak)
      for(const k of [-1,1])fixture(x,z+k,1.7,.44,.47,blue)
    }
    if(hall){
      room('Focus Lounge',53,46,9,12)
      room('McKinley Hall',66.5,46,17.5,12)
      divide(57.5,46,12,true)
      fixture(50,46,1,7,.82,blue)
      table(53,43)
      for(const x of [60,66,71])for(const z of [43,49])table(x,z)
      add(75,46,.2,5,1,2.3,blue)
    }else{
      room('Sanctuary',12,16,23,32)
      room('Chapel',28.5,6,9,12)
      room('Choir',28.5,17,9,10)
      room('Restrooms',28.5,27,9,10)
      for(const z of [6,17,27])divide(24,z,z===6?12:10,true)
      for(const z of [12,22])divide(28.5,z,9)
      for(const x of [26,28,30,32])fixture(x,31,1.7,1.7,2.15,blue)
      for(const z of [3,5,8])fixture(29,z,4,.52,.85,oak)
      table(29,19)
      // Two banks with an uninterrupted transverse aisle from Dana.
      for(const z of [5,6.65,8.3,9.95,11.6,13.25,19,20.65,22.3,23.95,25.6]){
        for(const x of [6.4,19.6]){
          fixture(x,z,6.7,.56,.46,oak)
          add(x,z-.25,6.7,.12,.46,.54,walnut)
          add(x,z-.25,6.8,.16,.97,.08,oak)
          for(const k of [-3.3,3.3])add(x+k,z,.14,.72,0,.87,oak)
        }
      }
      fixture(12,30,18,3.5,.46,oak)
      add(12,31.8,22,.35,0,10,cream)
      add(12,31.4,16,.36,2.3,6.5,walnut)
      for(let k=-22;k<=22;k++){
        if(Math.abs(k)<4)continue
        add(12+k*.34,31,.24,.3,2.55,2.3+Math.abs(k)*.16,k%2?'#dedad0':'#aeb7bc')
      }
      add(12,30.9,.25,.26,3.1,5,cream)
      add(12,30.9,2.3,.26,6.4,.26,cream)
      for(const z of [5,12,19,26])add(12,z,23.6,.26,9,.36,cream)
      room('Reception',51,9,11,16)
      room('Geneva Hall',66,9,18,16)
      room('1951 Coffee',83,8,16,16)
      room('Calvin Room',82,25,16,16)
      divide(75,8.5,17,true)
      divide(82,17,13)
      fixture(52,12,5,1,1,oak)
      fixture(83,3,10,1.4,1.2,walnut)
      for(const x of [63,70,79,87])for(const z of [6,13])table(x,z)
      for(const z of [20,29])for(const x of [78,86])table(x,z)
      room('Children',35,47,17,17)
      room('Gym',17,66,36,18)
      room('Mears Room',-7,68,12,15)
      room('Church Lounge',-6,47,14,14)
      room('Accessible WC',8.5,44,9,8)
      divide(35,55.8,18)
      divide(-1,66,20,true)
      divide(-7,56,13)
      divide(4,44.8,9,true)
      divide(6.8,49,9.6)
      fixture(10,41.5,4,1.7,2.1,blue)
      for(const x of [-9,-4,30,39])for(const z of [43,51,61,70])table(x,z)
      for(const x of [2,27])add(x,66,.16,4,2.7,1.8,cream)
    }
    // Freestanding north-up inset at each entrance. Gold marks the visitor.
    const mx=hall?64.8:1.6,mz=hall?41:19
    const scale=hall?.083:.022
    fixture(mx,mz,2.7,.17,2.42,blue)
    for(const r of rooms){
      const dx=(r.x-(hall?62:39))*scale,dy=((hall?46:38)-r.z)*scale
      for(const side of [-1,1])
        add(mx+dx,mz+side*.1,r.w*scale-.035,.04,1.36+dy-r.d*scale/2,r.d*scale-.035,
          /WC|Restrooms/.test(r.name)?'#65c6bc':cream)
    }
    for(const side of [-1,1])add(mx+(hall?0:-.85),mz+side*.14,.09,.05,hall?1.78:1.8,.09,'#e4a13a')
    h.campusArt={...art,firstPresLevel:{level:1,inferred:true,rooms},blockedAt(x,z){
      if(wall(x,z))return true
      const a=(x-X)*c-(z-Z)*s,b=(x-X)*s+(z-Z)*c
      return blocks.some(([u,v,w,d])=>Math.abs(a-u)<w&&Math.abs(b-v)<d)
    }}
    h.reconstruction=(b,ctx)=>{
      shell(b,ctx)
      for(const [x,z,w,d,y,height,t] of parts){
        const a=X+c*x+s*z,r=Z-s*x+c*z
        ctx.box(a,ctx.ground(a,r)+y+height/2,r,w,height,d,yaw,t)
      }
    }
  }
}
