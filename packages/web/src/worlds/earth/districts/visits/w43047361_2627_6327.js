// Channing Way / Telegraph. March 2025 Street View, satellite and OSM
// contributors via durantBuildings. Rear fenestration, heights and shop
// partitions inferred. Preserve the courtyard and all existing custom work.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const sites=[
  [43047361,[-2180,-3076,-1648,947,-3237,1284,-3365,317,-3396,81,-2840,-37,-2991,-1175,-3514,-1064,-3736,-2746]],
  [43047362,[-5556,-1814,-3859,-2162,-3537,352,-3365,317,-3237,1284,-4831,1618,-5455,1749,-5464,1666,-5718,-297,-5371,-368]]
]
const stock=h=>!preserved(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)
  &&!h.doors?.length&&!['hidden','lift','tiered','part','planOnly','model','profile','draw','edited',
  'reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','authored',
  'campusArt','claimed','owner','reserved','anchor','plan','residence','reconstruction'].some(k=>h[k])
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,coords] of sites){
    const pins=[]
    for(let k=0;k<coords.length;k+=2)pins.push(frame.position(37.867+coords[k]/1e7,-122.259+coords[k+1]/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length!==1||ring.length<4||h.physicsDoors?.length||h.entry||h.arrivalDoor||h.front?.entrance!=null)continue
      // Tile simplification can remove collinear samples and quantize corners.
      // Require both outlines to follow each other, including recessed edges.
      const follows=(a,b)=>a.every(([x,z],k)=>{
        const [u,v]=a[(k+1)%a.length]
        for(const t of [0,.25,.5,.75]){
          const X=x+(u-x)*t,Z=z+(v-z)*t
          if(!b.some(([p,q],j)=>{
            const [r,s]=b[(j+1)%b.length],dx=r-p,dz=s-q
            const f=Math.min(1,Math.max(0,((X-p)*dx+(Z-q)*dz)/(dx*dx+dz*dz||1)))
            return Math.hypot(X-p-f*dx,Z-q-f*dz)<.86
          }))return false
        }
        return true
      })
      if(follows(pins,ring)&&follows(ring,pins))matches.push({cell,h,pts:pins})
    }
    if(matches.length!==1||!stock(matches[0].h))continue
    const {cell,h,pts}=matches[0]
    const {height,draw,blockedAt}=makeShell(pts,way===43047361)
    replaceDefault(cell,h,{id:'southside/channing/'+way,height,draw,blockedAt})
  }
}

// Slice the actual concave rim at vertex heights, including the rear notch.
function roof(ring,y,tri,color){
  const rows=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
  for(let k=1;k<rows.length;k++){
    const lo=rows[k-1],hi=rows[k],mid=(lo+hi)/2,cuts=[]
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length]
      if((z>mid)!==(v>mid))cuts.push(t=>x+(u-x)*(t-z)/(v-z))
    })
    cuts.sort((a,b)=>a(mid)-b(mid))
    for(let i=0;i<cuts.length;i+=2){
      const a=cuts[i],b=cuts[i+1],p=[a(lo),y,lo],q=[a(hi),y,hi],r=[b(hi),y,hi],s=[b(lo),y,lo]
      if(r[0]-q[0]>.00001)tri(p,q,r,color)
      if(s[0]-p[0]>.00001)tri(p,r,s,color)
    }
  }
}
function makeShell(ring,brick){
  const height=brick?18.8:18.15,wall=brick?'#996947':'#e8e3d7',cap=brick?'#503e32':'#fff8e9'
  const trim=brick?'#79543c':'#c5bcae',iron='#302f32',glass='#425466'
  const blocks=[],barriers=[],trees=[]
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
    const pos=(t,d)=>[x+c*t-s*d,z+s*t+c*d]
    function part(t,d,w,depth,base,h,color,solid=false){
      const [a,b]=pos(t,d)
      blocks.push([a,base+h/2,b,w,h,depth,Math.atan2(-s,c),color])
      if(solid)barriers.push([a,b,c,s,w/2,depth/2])
    }
    const north=brick&&i===0,east=brick?i===1:i===4,street=north||east
    const bays=north?7:east?4:Math.max(1,Math.round(L/4.1)),W=L/bays
    const floor=4.65,step=(height-floor)/4
    part(L/2,.15,L,.3,floor,height-floor+.32,wall)
    part(L/2,.05,L+.08,.49,height+.28,.14,cap)
    if(!street){
      part(L/2,.15,L,.3,-1,floor+1,wall,true)
      if(L<5||(!brick&&i===1))return
    }else{
      part(L/2,-.09,L,.52,floor-.14,.23,cap)
      part(L/2,-.07,L,.45,height-.36,.29,cap)
      part(L/2,-.13,L,.62,height-.1,.12,trim)
      if(!brick)for(let t=.18;t<L;t+=.48)part(t,-.18,.18,.3,height-.64,.29,cap)
    }
    for(let k=0;k<bays;k++){
      const t=(k+.5)*W
      if(street){
        const portal=north?k===1:east&&k===(brick?2:1)
        const post=portal&&north?'#252336':wall
        const gap=portal?(north?2.65:1.85):k%2===0?1.23:0
        const recess=portal?1.34:.55
        part(k*W+.22,.11,.44,.48,-.85,5.5,post,true)
        part(t+.2,.06,W-.44,.23,3.03,1.08,glass)
        part(t+.2,.05,W-.44,.32,4.11,.54,post)
        for(const h of [2.97,4.05])part(t+.2,-.08,W-.42,.12,h,.1,iron)
        for(let j=1;j<3;j++)part(k*W+.44+(W-.44)*j/3,-.08,.075,.11,3,1.12,iron)
        for(const side of [-1,1]){
          const width=(W-.44-gap)/2,center=t+.22+side*(gap+width)/2
          part(center,.13,width,.14,.42,2.55,glass,true)
          part(center,.1,width,.23,-.85,1.27,iron,true)
          part(center,.02,.065,.09,.42,2.55,iron)
          if(gap)part(t+.22+side*(gap/2+.055),recess/2,.11,recess,-.85,3.85,portal?post:iron,true)
        }
        if(gap)part(t+.22,recess/2,gap,recess,2.94,.12,iron)
        if(portal){
          const gild=brick?'#c29a59':'#b19463'
          for(const side of [-1,1])part(t+.22+side*(gap/2+.1),-.12,.12,.24,0,3.35,gild)
          part(t+.22,-.15,gap+.36,.28,3.31,.16,gild)
        }else if(!brick&&k<3){
          part(t+.2,-.52,W-.55,1.1,2.84,.14,'#294981')
          part(t+.2,-1.02,W-.55,.09,2.52,.38,'#345fa1')
        }
        if(brick)part(k*W+.22,-.08,.47,.26,floor,height-floor-.28,'#ab7951')
      }
      const count=street?(brick?(north?4:3):k===1?2:3):2
      const spacing=(W-(brick?.75:1.05))/count
      for(let level=0;level<4;level++){
        const y=floor+level*step+.69
        for(let j=0;j<count;j++){
          const a=t+.14+(j-(count-1)/2)*spacing,w=spacing*(brick?.87:.74)
          part(a,-.025,w+.105,.1,y-.07,2.16,brick?'#493a33':cap)
          part(a,-.086,w,.038,y,2.02,(k+level+j)%4?glass:'#647384')
          part(a,-.12,w,.055,y+1.12,.065,brick?iron:cap)
        }
        part(t+.14,-.09,count*spacing,.25,y-.12,.11,trim)
      }
      if(!brick&&east&&k===1)for(const y of [5.12,11.78]){
        part(t,-.49,W-.3,1.05,y,.19,cap)
        part(t,-.98,W-.3,.09,y+.92,.09,cap)
        for(let a=-W/2+.2;a<W/2-.1;a+=.25)part(t+a,-.98,.055,.065,y+.19,.74,cap)
      }
    }
    if(east){
      for(const t of (brick?[.21,.8]:[.12,.65]))trees.push(pos(L*t,-3.03))
      if(brick){
        part(L*.66,-3.1,1.35,.68,0,.51,'#888580')
        for(let j=0;j<7;j++)part(L*.66-.49+.16*j,-3.1+.13*Math.sin(j),.22,.31,.5,.2+.16*Math.cos(j*2),'#829150')
      }
    }
    if(north)for(let j=0;j<10;j++){
      part(1.8+j*3.4,2.12,1.14,1.2,height,.82,'#aba79d')
      part(1.8+j*3.4,2.12,.87,.91,height+.82,.055,'#4a4c4f')
    }
    if(!brick&&i===0)for(const t of [.32,.74])part(L*t,6,3.3,2.9,height,1.35,'#d4cdbd')
  })
  return {height,blockedAt(x,z){
    return barriers.some(([a,b,c,s,w,d])=>Math.abs((x-a)*c+(z-b)*s)<w+.07&&Math.abs((z-b)*c-(x-a)*s)<d+.07)
  },draw(b,{box,tri,ground}){
    const base=b.base??ground(b.x,b.z)
    roof(b.rim[0],b.eave??base+height,tri,brick?'#a9a49c':'#e6deca')
    for(const [x,y,z,w,h,d,yaw,col] of blocks)box(x,base+y,z,w,h,d,yaw,col)
    for(const [x,z] of trees)planeTree(x,ground(x,z),z,tri)
  }}
}
// Leafless March street planes, with staggered tapering lateral shoots.
function planeTree(x,y,z,tri){
  function limb(p,q,r,end){
    const ring=(a,t,i)=>[a[0]+t*Math.cos(i),a[1],a[2]+t*Math.sin(i)]
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4,b=(i+1)*Math.PI*.4
      const A=ring(p,r,a),B=ring(p,r,b),C=ring(q,end,b),D=ring(q,end,a)
      tri(A,D,C,'#675345');tri(A,C,B,'#7a6756')
    }
  }
  let p=[x,y-.15,z]
  for(let i=0;i<7;i++){
    const a=i*2.41+x,dx=Math.cos(a),dz=Math.sin(a),h=2.65+i*.82
    const q=[x+.11*Math.sin(i),y+h,z+.05*i]
    limb(p,q,i?.16-i*.018:.23,.142-i*.018)
    const m=[q[0]+dx*1.25,q[1]+1.24,q[2]+dz*1.25]
    limb(q,m,.076,.038)
    for(const sign of [-1,1]){
      const n=[m[0]+dx*.69+dz*sign*.51,m[1]+1.35,m[2]+dz*.69-dx*sign*.51]
      limb(m,n,.039,.014)
      limb(n,[n[0]+dx*.42,n[1]+.73,n[2]+dz*.48],.014,.003)
    }
    p=q
  }
}
