// Arch and Hilgard. OSM contributors, Google aerial and Mar 2025 UFyHYWXGyfQjVkiwOt5iMg.
// Heights, hidden doors, rear glazing, landscaping species and setbacks inferred.
import {installed,replaceDefault} from "../outline.js"
const sites=[
  [[2467,3294],[2446,3296],[2443,3273],[2465,3272]],
  [[2468,3300],[2468,3304],[2474,3303],[2474,3309],[2470,3310],[2470,3316],[2460,3316],[2460,3320],[2429,3322],[2428,3313],[2431,3313],[2431,3307],[2445,3306],[2445,3302]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  sites.forEach((site,k)=>{
    const points=site.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(!ring||h.rim.length!==1||ring.length!==points.length)continue
      const p=points.map(([x,z])=>ring.find(([u,v])=>Math.hypot(x-u,z-v)<.92))
      if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
       h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    build(cell,h,p,k)
  })
}
function build(cell,h,p,cottage){
  const front=cottage?2:3, door=cottage?0:front
  const sides=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a+d*b,z+s*b-d*a],
      local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  const entry=sides[door],mid=entry.L*(cottage?.5:.375),F=sides[front]
  function blockedAt(x,z){
    const [s,d]=entry.local(x,z)
    if(Math.abs(s-mid)<.61&&d>-.82&&d<.25)return false
    const [t,r]=F.local(x,z)
    if(!cottage&&r>0&&r<8.7&&(Math.abs(t-.14)<.1||Math.abs(t-F.L+.14)<.1||r>8.52&&Math.abs(t-mid)>1&&t>0&&t<F.L))return true
    if(Math.hypot(t-(cottage?.3:8),r-(cottage?4:6))<.24)return true
    let inside=false
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[u,v]=p[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
    }
    return inside
  }
  const wall=cottage?"#d9cfb8":"#f8f1df",trim=cottage?"#f5eddb":"#863d32",roof="#4b535d"
  function draw(b,{box,tri,ground}){
    const B=b.base,H=b.eave-B
    const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(a,c,d,color,true)}
    for(const [i,{L,yaw,at}] of sides.entries()){
      const put=(s,d,y,w,h,t,c,role)=>{
        const [x,z]=at(s,d)
        if(w>0&&h>0)box(x,B+y+h/2,z,w,h,t,yaw,c,role)
      }
      const low=Math.min(0,ground(...at(0,0))-B,ground(...at(L,0))-B)-.35
      const m=L/2
      function pane(s,y,w,d=.12,height=1.53){
        put(s,d,y,w,height,.1,trim)
        put(s,d+.06,y+.08,w-.16,height-.16,.06,"#65828a","pane")
        put(s,d+.11,y,.055,height,.045,trim)
        put(s,d+.11,y+height*.69,w,.055,.045,trim)
        put(s,d+.06,y-.09,w+.22,.11,.27,"#e4d8bf")
      }
      function recess(s,w,isDoor){
        const depth=isDoor?.96:.42
        put(s,-depth,0,w,3,.16,wall)
        for(const sign of [-1,1])put(s+sign*w/2,-depth/2,0,.11,3,depth,wall)
        put(s,-depth/2,-.06,w,.1,depth,"#bcaf98")
        if(isDoor){
          put(s,-depth+.12,0,1.18,2.42,.1,"#643528")
          put(s,-depth+.19,1.12,.87,1.1,.045,"#485d5f")
          put(s+.43,-depth+.24,1,.08,.13,.08,"#bc9354")
          const rise=Math.max(0,B-ground(...at(s,.86)))
          for(let n=0;n<4;n++)put(s,.14+n*.26,-rise-.1,1.48,.1+rise*(4-n)/4,.28,"#b7aa98")
        }else pane(s,.55,1.63,-depth+.11,1.85)
      }
      put(m,0,low,L+.04,-low,.18,"#918675")
      if(!cottage&&i===front){
        const pitch=L/4,R=1.02
        put(m,0,3,L,H-3,.2,wall)
        for(let n=0;n<4;n++){
          const s=(n+.5)*pitch
          for(const sign of [-1,1]){
            put(s+sign*(pitch/2+R)/2,0,0,pitch/2-R,3,.2,wall)
            put(s+sign*.77,.15,4.13,.4,1.57,.1,trim)
            for(let j=0;j<7;j++)put(s+sign*.77,.21,4.18+j*.22,.37,.024,.04,"#a45240")
          }
          pane(s,4.13,1.12)
          recess(s,2*R,n===1)
          // Open arch with a deep curved soffit and brick reveal.
          const arc=(j,d,r=R)=>{
            const t=Math.PI*j/16,[x,z]=at(s+Math.cos(t)*r,d)
            return [x,B+1.91+Math.sin(t)*r,z]
          }
          for(let j=0;j<16;j++){
            const a=arc(j,.11),c=arc(j+1,.11),top=([x,,z])=>[x,B+3.01,z]
            face(a,c,top(c),top(a),wall)
            face(a,arc(j,-.36),arc(j+1,-.36),c,"#b68e74")
            face(arc(j,.135),arc(j,.135,R+.085),arc(j+1,.135,R+.085),arc(j+1,.135),trim)
          }
        }
      }else if(i===door){
        for(const sign of [-1,1])put(m+sign*(m+.66)/2,0,0,m-.66,H,.18,wall)
        put(m,0,2.44,1.32,H-2.44,.19,wall)
        recess(m,1.32,true)
      }else{
        put(m,0,0,L+.04,H,.19,wall)
        const count=i===front?3:Math.floor(L/2.45)
        for(let j=0;j<count;j++){
          const s=L*(j+.5)/count
          pane(s,.78,i===front?L/3-.06:1.25,.13,i===front?1.96:1.53)
          if(!cottage)pane(s,4.13,1.2)
        }
        if(cottage)for(let n=0;n<4;n++)put(m,.11,.1+n*.15,L,.025,.035,"#b9ad93")
      }
      put(m,0,H-.18,L+.2,.2,.45,trim)
      put(m,0,H,L+.28,.12,.52,roof)
      if(i!==front)continue
      const pt=(s,d,y)=>{const [x,z]=at(s,d);return [x,B+y,z]}
      if(!cottage){
        const peak=pt(m,-5,H+2.1)
        for(let n=0;n<4;n++){
          const vertex=j=>[p[j][0],B+H+.09,p[j][1]]
          tri(vertex(n),vertex((n+1)%4),peak,["#51545a","#42454b","#62646a",roof][n],true)
        }
        for(let n=0;n<9;n++){
          const s=m-3.15+n*.7
          face(pt(s,-.48,H+.37),pt(s+.68,-.48,H+.37),pt(s+.68,-1.98,H+.97),pt(s,-1.98,H+.97),"#233750")
        }
      }else{
        // Lower rear wing, longitudinal ridge and projecting front gable.
        for(const [a,b,c] of [[0,1,13],[1,12,13],[1,4,12],[1,2,3],[1,3,4],[4,5,6],[4,6,12],[6,7,12],[7,11,12],[7,10,11],[7,8,10],[8,9,10]])
          tri(...[a,b,c].map(n=>[p[n][0],B+H+.02,p[n][1]]),roof,true)
        const peak=d=>pt(m,d,H+1.42)
        for(const sign of [-1,1]){
          const s=m+sign*3.56
          face(pt(s,.36,H+.12),pt(s,-10,H+.12),peak(-10),peak(.36),sign>0?"#5c6469":roof)
        }
        for(const d of [.16,-10])tri(pt(m-3.54,d,H+.1),pt(m+3.54,d,H+.1),peak(d),wall,true)
        put(m,.23,2.85,L+.45,.15,.59,trim)
        put(m+2.74,-5,H-.3,.75,2,.78,"#806250")
      }
      const grade=(s,d)=>ground(...at(s,d))-B
      const len=cottage?6:8.65,center=cottage?m-2:m-1.3
      for(let j=0;j<20;j++){
        const d=len*(j+.5)/20,s=center+(cottage?Math.sin(j*.14)*.65:0),y=grade(s,d)
        put(s,d,y-.06,1.38,.095,len/20+.06,"#af9b82")
        for(const sign of [-1,1]){
          const u=s+sign*2.28
          put(u,d,grade(u,d)-.078,3.08,.09,len/20+.03,cottage?"#788a47":"#586d37")
        }
      }
      if(!cottage){
        for(const s of [.14,L-.14]){
          for(let n=0;n<36;n++){
            const d=n*.244,y=grade(s,d)
            put(s,d,y,.052,1.28,.055,"#333f39")
            if(n%7===0)put(s,d,y,.16,1.47,.16,"#764634")
            for(const v of [.16,1.24])put(s,d,y+v,.09,.08,.26,"#584239")
          }
        }
        for(let n=0;n<=40;n++){
          const s=n*L/40,y=grade(s,8.6)
          if(Math.abs(s-mid)<1)continue
          put(s,8.6,y,.05,1.27,.06,"#303a35")
          put(s,8.6,y+1.24,.29,.09,.09,"#764634")
          if(n%8===0||n===16||n===24)put(s,8.6,y,.32,1.45,.32,"#934f3a")
        }
      }
      function crown(s,d,y,r,c){
        const ring=n=>pt(s+r*Math.cos(n),d+r*.87*Math.sin(n),y+.13*r*Math.sin(n*3))
        for(let n=0;n<8;n++){
          const a=ring(n*Math.PI/4),b=ring((n+1)*Math.PI/4)
          tri(a,b,pt(s+.13*r,d,y+.83*r),c)
          tri(b,a,pt(s,d,y-.68*r),"#344c2a")
        }
      }
      for(let n=0;n<17;n++){
        const s=cottage?-.9:L*n/16,d=cottage?1+n*.29:7.74
        if(!cottage&&Math.abs(s-mid)<1.1)continue
        crown(s,d,grade(s,d)+.53,.57+.16*Math.sin(n),n%2?"#546b32":"#657c39")
      }
      const s=cottage?.3:8,d=cottage?4:6,y=grade(s,d)
      // Tapered limbs, sparse winter branches at 1646 and evergreen sprays at 1642.
      function limb(a,b,r,t){
        const point=(q,n,w)=>pt(q[0]+w*Math.cos(n),q[1]+w*Math.sin(n),q[2])
        for(let i=0;i<5;i++){
          const u=i*1.257,v=u+1.257,c=i<2?"#806955":"#574839"
          tri(point(a,u,r),point(a,v,r),point(b,u,t),c)
          tri(point(a,v,r),point(b,v,t),point(b,u,t),c)
        }
      }
      const fork=[s+.06,d,y+1.85]
      limb([s,d,y-.23],[s,d,y+.32],.32,.163)
      limb([s,d,y+.3],fork,.165,.13)
      for(let n=0;n<7;n++){
        const a=n*2.4,u=Math.cos(a),v=Math.sin(a)
        const tip=[s+u*1.13,d+v*1.13,y+3+n*.39]
        limb(fork,tip,.082,.039)
        for(let j=0;j<4;j++){
          const angle=a+j*1.11-1.5
          const q=[tip[0]+.87*Math.cos(angle),tip[1]+.87*Math.sin(angle),tip[2]+.5+j*.24]
          limb(tip,q,.036,.011)
          for(let z=0;z<4;z++){
            const l=angle+z*1.9,x=q[0]+.44*Math.cos(l),w=q[1]+.44*Math.sin(l),h=q[2]+.23+z*.12
            limb(q,[x,w,h],.014,.003)
            if(!cottage)for(let m=0;m<9;m++){
              const g=m*2.4+z,k=.28+.1*Math.sin(g)
              tri(pt(x,w,h),pt(x+k*Math.cos(g),w+k*Math.sin(g),h+.16),
                pt(x+.48*Math.cos(g+.8),w+.48*Math.sin(g+.8),h+.18*Math.sin(m)),
                ["#54743d","#738d42","#476934","#385332"][m%4])
            }
          }
        }
      }
    }
  }
  replaceDefault(cell,h,{id:"arch-"+(826243010+cottage),height:cottage?3.53:6.63,blockedAt,draw})
}
