// University Avenue, north side. OSM contributors (ODbL), z14/4096.
// Nash: https://www.nashhotel.com/ (street elevation takes precedence over level tag).
// SF YIMBY "2067 University Avenue Tops Out" construction photos and design views.
// Berkeley Place bays, terrace and PV inferred from proposal. Rear finishes,
// vestibule depths, roof heights and planting are estimates. No tenant guesses.
import {replaceDefault,installed} from '../outline.js'

const sites=[
  [43178618,1521,643,1570,635,1511,582,12.7],
  [43178564,1570,635,1608,629,1560,570,11.9],
  [1024373207,1609,629,1637,624,1598,560,23.9]
]
function inside(x,z,r){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const u=frame.span/4096
  const pin=(a,b)=>[(i-frame.ox)*frame.span+a*u,(j-frame.oz)*frame.span+b*u]
  for(const [id,x,z,X,Z,rx,rz,height] of sites){
    const left=pin(x,z),right=pin(X,Z),rear=pin(rx,rz),hits=[]
    const near=([a,b],[c,d])=>Math.hypot(a-c,b-d)<2.4*u
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r?.some(p=>near(p,rear)))continue
      for(let k=0;k<r.length;k++){
        const a=r[k],b=r[(k+1)%r.length]
        if(near(a,left)&&near(b,right))hits.push({cell,h,a,b,k})
        if(near(b,left)&&near(a,right))hits.push({cell,h,a:b,b:a,k})
      }
    }
    if(hits.length!==1)continue
    const {cell,h,a,b,k}=hits[0]
    if(installed(h)||h.hidden||h.lift||h.tiered||h.claimed||h.owner||h.reserved||h.draw||h.plan||
      h.entry||h.arrivalDoor||h.interior||h.reconstruction||h.rim.length!==1)continue
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w
    const nash=id===43178618,modern=id===1024373207
    const door=modern?-.12*w:0,R=modern?1.05:1.39
    const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2
    function blockedAt(x,z){
      const s=(x-cx)*dx+(z-cz)*dz,t=(x-cx)*dz-(z-cz)*dx
      return inside(x,z,h.rim[0])&&!(Math.abs(s-door)<R-.09&&t<1.48)
    }
    function draw(build,{box,tri,quad,ground,signs,T}){
      const y=build.base,H=build.eave-y,r=build.rim[0]
      const wall=modern?0xb4a590:nash?0xe8d5ad:0xcebfaa
      const trim=nash?0xfff4dc:modern?0x524743:0x716b62,iron=0x403e3b
      const pt=(s,v,t=0)=>[cx+dx*s+dz*t,y+v,cz+dz*s-dx*t]
      const put=(s,v,t,l,m,d,c)=>box(...pt(s,v,t),l,m,d,Math.atan2(-dz,dx),c)
      const grade=(s,t=0)=>{const [x,,z]=pt(s,0,t);return ground(x,z)-y}
      const floor=grade(door)+.035
      const cap=r.map(([x,z])=>new T.Vector2(x,z))
      for(const [l,m,n] of T.ShapeUtils.triangulateShape(cap,[])){
        const roof=p=>[r[p][0],y+H,r[p][1]]
        tri(roof(l),roof(n),roof(m),0x897f75,true)
      }
      for(let e=0;e<r.length;e++){
        const [x,z]=r[e],[X,Z]=r[(e+1)%r.length],len=Math.hypot(X-x,Z-z)
        if(!len)continue
        const yaw=Math.atan2(z-Z,X-x),mx=(x+X)/2,mz=(z+Z)/2
        box(mx,y+H+.21,mz,len+.05,.44,.21,yaw,wall)
        box(mx,y+H+.46,mz,len+.09,.09,.29,yaw,trim)
        if(e===k)continue
        const low=Math.min(y,ground(x,z),ground(X,Z))-.26
        box(mx,(low+y+H)/2,mz,len+.03,y+H-low,.14,yaw,wall)
        // Return windows face the alley and recessed light wells.
        const back=(mx-cx)*dz-(mz-cz)*dx
        if(back<6||len<3||(!modern&&len>9&&back<21))continue
        const count=Math.floor(len/3)
        for(let q=0;q<count;q++)for(let f=0;f<(modern?6:2);f++){
          const t=(q+.5)/count
          box(x+t*(X-x),y+6+f*3.15,z+t*(Z-z),1.22,1.65,.17,yaw,0x53616a)
        }
      }
      const top=4.45
      put(0,(H+top)/2,.09,w,H-top,.2,wall)
      function rail(s,v,t,l){
        put(s,v,t,l,.1,.88,trim)
        put(s,v+.85,t-.4,l,.06,.06,iron)
        for(let a=-l/2;a<=l/2;a+=.22)put(s+a,v+.44,t-.4,.032,.84,.04,iron)
      }
      // Shop windows step independently with the pavement.
      for(const [l,m] of [[-w/2,door-R],[door+R,w/2]]){
        const count=Math.max(1,Math.round((m-l)/4.1)),span=(m-l)/count
        for(let q=0;q<count;q++){
          const s=l+(q+.5)*span,g=grade(s),base=g+.38
          put(s,g+.06,.09,span,.64,.24,trim)
          put(s,(base+3.32)/2,.12,span,3.32-base,.1,0x35464c)
          put(s,3.88,.09,span,1.14,.22,wall)
          for(const d of [-.5,0,.5])put(s+d*span,(g+3.4)/2,0,d===0?.06:.16,3.4-g,.19,iron)
          put(s,2.77,-.01,span,.08,.18,trim)
          for(const d of [-.25,.25])put(s+d*span,3.04,-.012,.045,.5,.13,iron)
          const low=Math.min(g,grade(s-span/2),grade(s+span/2))-.15
          put(s,(low+base)/2,.035,span,base-low,.18,modern?0x736e69:0x756958)
          put(s,base,-.065,span,.09,.25,0xa89984)
          if(!modern&&!nash)put(s,3.56,-.07,span,.14,.34,0x695e55)
          put(s,3.36,-.28,span,.14,.76,iron)
          if(nash)for(let p=0;p<12;p++){
            const t=(p+.5)/12
            put(s+(t-.5)*span,3.37+.38*Math.sin(t*Math.PI),-.55,span/12+.02,.13,.9,0x60333a)
          }
        }
      }
      // Open arch with curved intrados and actual walkable recess.
      const spring=modern?3.25:2.62
      for(const side of [-1,1]){
        put(door+side*(R+.07),(spring+floor)/2,.75,.14,spring-floor,1.6,trim)
        put(door+side*(R+.1),spring-.08,0,.34,.17,.38,trim)
      }
      put(door,floor-.065,.76,2*R,.13,1.55,0x938878)
      put(door,(floor+top)/2,1.56,2*R,top-floor,.14,0x303537)
      put(door,floor+1.18,1.47,1.56,2.36,.08,modern?0x996537:iron)
      for(const d of [-.36,.36])put(door+d,floor+1.43,1.41,.61,1.51,.06,0x51616b)
      if(modern)put(door,3.85,.72,2*R,1.2,1.65,wall)
      else for(let q=0;q<20;q++){
        const arc=(p,t,radius=R)=>pt(door-radius*Math.cos(Math.PI*p/20),spring+radius*Math.sin(Math.PI*p/20),t)
        const high=p=>pt(door-R*Math.cos(Math.PI*p/20),top,0)
        quad(arc(q,0),arc(q+1,0),high(q+1),high(q),wall)
        quad(arc(q,0),arc(q,1.55),arc(q+1,1.55),arc(q+1,0),trim)
        quad(arc(q,-.05),arc(q+1,-.05),arc(q+1,-.05,R+.16),arc(q,-.05,R+.16),trim)
      }
      if(nash){
        put(0,3.16,-.22,1.78,.62,.11,0x224634)
        signs.push({name:'NASH HOTEL',light:true,theme:{tint:'#21412e'},plaque:y+3.16,projection:.29,letterHeight:.22,front:{a:cx,c:cz,nx:-dz,nz:dx,l:1.74}})
      }
      const bays=modern?4:5,span=w/bays,levels=modern?6:2,step=(H-top-.54)/levels
      for(let q=0;q<bays;q++){
        const s=(q-(bays-1)/2)*span,l=span*(modern?.79:nash?.53:.54)
        if(modern)put(s,(H+top)/2,-.21,l+.28,H-top,.5,trim)
        for(let f=0;f<levels;f++){
          const v=top+(f+.5)*step,t=modern?-.49:-.09,m=step*(modern?.76:nash?.61:.49)
          put(s,v,t,l+.17,m+.18,.14,trim)
          put(s,v,t-.09,l,m,.08,(q+f)%3===0?0x52616c:0x687681)
          put(s,v,t-.15,.08,m,.06,trim)
          put(s,v-.19*m,t-.15,l,.06,.06,trim)
          put(s,v-m/2-.09,t-.06,l+.36,.14,.34,trim)
          if(nash&&f===1)for(let p=0;p<16;p++){
            const arc=(i,a)=>pt(s+a*Math.cos(i*Math.PI/16),v+m/2+a*.62*Math.sin(i*Math.PI/16),-.16)
            quad(arc(p,l/2),arc(p,l/2+.15),arc(p+1,l/2+.15),arc(p+1,l/2),trim)
          }
          if(!modern&&(nash?q===2:q===1||q===3)){
            rail(s,v-m/2,-.54,l+.68)
            const deck=v-m/2
            for(const side of [-1,1]){
              const end=s+side*(l+.68)/2
              put(end,deck+.85,-.53,.06,.06,.87,iron)
              for(let p=0;p<5;p++)put(end,deck+.44,-.16-p*.19,.04,.84,.04,iron)
              const bracket=end-side*.16
              quad(pt(bracket,deck-.64,-.06),pt(bracket,deck-.58,-.06),
                   pt(bracket,deck,-.84),pt(bracket,deck,-.93),iron)
            }
            for(const d of [-.23,.23])put(s+d,v,-.94,.05,step,.05,iron)
            for(let p=0;p<10;p++)put(s,v-step/2+p*step/10,-.94,.5,.04,.05,iron)
          }
        }
      }
      put(0,H-.1,-.12,w+.16,.23,.48,trim)
      if(!modern&&!nash)for(let q=0;q<5;q++){
        const s=(q-2)*span
        put(s,H-.58,-.04,span-.27,.38,.11,0x927f69)
        put(s,H-.58,-.115,span-.44,.22,.06,0x635f58)
        for(let a=-2;a<=2;a++)put(s+a*span/6,H-.58,-.155,.047,.23,.04,trim)
      }
      if(nash)for(let s=-w/2+.2;s<w/2;s+=.47)put(s,H-.39,-.11,.21,.37,.34,trim)
      if(modern){
        rail(0,H+.06,.64,w-.55)
        for(const t of [2,24]){
          put(0,H+.2,t,w-.9,.4,.94,0x73685b)
          for(let q=0;q<22;q++)put((q-10.5)*(w-1.6)/22,H+.47,t,.61,.3+.12*Math.sin(q),.76,q%2?0x627248:0x78865d)
        }
        for(const s of [-3.5,3.5]){
          put(s,H+1.4,8,3.1,2.8,3.7,wall)
          put(s,H+2.84,8,3.34,.13,3.94,trim)
          for(const t of [13,20])put(s,H+1.29,t,.13,2.58,.13,iron)
        }
        for(let p=0;p<5;p++)put((p-2)*1.77,H+2.6,16.5,1.69,.15,7.9,0x384857)
      }
    }
    try{replaceDefault(cell,h,{id:'university'+id,height,draw,blockedAt})}
    catch(error){if(error.message!=='Expected a default footprint and complete reconstruction')throw error}
  }
}
