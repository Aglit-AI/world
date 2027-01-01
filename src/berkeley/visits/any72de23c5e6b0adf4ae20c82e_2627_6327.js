// Durant Avenue. OSM contributors, March 2025 Street View 6VEj2PyyphVTr3BHQPNLMg
// (171 and 220 degrees), Google aerial. Heights, trusses and rear finishes inferred.
// Sidewalk trees and the adjoining parking court lie outside these two lots.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const seam=[37.8666894,-122.2668855], back=[37.8663451,-122.266812]
const sites=[
  [43160732,[37.8666717,-122.2670196],seam,back,[37.866326,-122.2669498]],
  [43160733,seam,[37.8667197,-122.2666514],[37.8663748,-122.2665897],back]
]
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
function near(p,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)<.92
}
const follows=(a,b)=>a.every((p,i)=>{
  const q=a[(i+1)%a.length]
  return [p,[(p[0]+q[0])/2,(p[1]+q[1])/2]].every(v=>b.some((r,j)=>near(v,r,b[(j+1)%b.length])))
})
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [id,...geo] of sites){
    const corners=geo.map(p=>frame.position(...p)), hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(r?.length>=4&&follows(corners,r)&&follows(r,corners))hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(h.rim.length!==1||preserved(h)||h.doors?.length||h.physicsDoors?.length||
      h.front?.entrance!=null||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId authored campusArt claimed owner reserved anchor plan residence reconstruction entry arrivalDoor'.split(' ').some(k=>h[k]))continue
    replaceDefault(cell,h,shell(id,corners))
  }
}

function shell(id,[a,b,c,d]){
  const main=id===43160733,W=distance(a,b),D=distance(a,d),half=W/2
  const e=main?5.15:4.75,rise=main?1.38:1.12,gate=main?4.05:1.74
  const red='#a33339',wall='#d9d4c9',steel='#464349',glass='#39434b'
  // Interpolate both surveyed side walls so the common wall stays continuous.
  function point(x,z){
    const u=x/W,v=z/D
    return [0,1].map(k=>(1-v)*(a[k]*(1-u)+b[k]*u)+v*(d[k]*(1-u)+c[k]*u))
  }
  const blocks=[],solid=[]
  function beam(p,q,lo,hi,depth,col,stop=false){
    const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,L=distance(p,q)
    const yaw=Math.atan2(p[1]-q[1],q[0]-p[0])
    blocks.push([x,(lo+hi)/2,z,L,hi-lo,depth,yaw,col])
    if(stop)solid.push([x,z,Math.cos(yaw),Math.sin(yaw),L/2,depth/2])
  }
  function row(l,r,z,lo,hi,col,depth=.16,stop=false){
    beam(point(l,z),point(r,z),lo,hi,depth,col,stop)
  }
  for(const x of [.12,W-.12])beam(point(x,0),point(x,D),-1.5,e,.24,wall,true)
  row(0,W,D-.12,-1.5,e,wall,.24,true)
  row(0,W,.12,3.86,e,wall,.24)
  for(const side of [-1,1]){
    const mid=half+side*(half+gate)/2,w=main?3.55:3.22
    const left=mid-w/2,right=mid+w/2,sill=main?1.16:.68,top=main?2.48:3.64
    const l=side<0?0:half+gate,r=side<0?half-gate:W
    row(l,r,.12,-1.5,sill,wall,.24,true)
    row(l,left,.12,sill,top,wall,.24)
    row(right,r,.12,sill,top,wall,.24)
    row(l,r,.12,top,3.86,wall,.24)
    row(left,right,.14,sill,top,glass,.045)
    for(let i=0;i<=5;i++){
      const x=left+i*w/5
      row(x-.026,x+.026,.075,sill,top,steel,.09)
    }
    const n=main?3:5
    for(let i=0;i<=n;i++){
      const y=sill+(top-sill)*i/n
      row(left,right,.07,y-.023,y+.023,steel,.095)
    }
    row(left-.06,right+.06,-.03,sill-.08,sill,'#9e978e',.24)
    row(l,r,-.008,4.05,4.33,red,.034)
    const jamb=half+side*gate
    row(jamb-.055,jamb+.055,.14,-.45,3.88,steel,.3)
  }
  if(!main){
    row(half-gate,half+gate,.24,-1,3.86,'#686568',.12,true)
    for(let i=1;i<30;i++)row(half-gate,half+gate,.164,i*.128,i*.128+.016,steel,.03)
    row(0,W,-.055,3.86,4.03,'#893236',.22)
    row(half-.18,half+.18,-.15,4.9,5.06,steel,.31)
  }else{
    row(half-gate,half+gate,.12,3.86,4.48,wall,.24)
    row(half-2.58,half+2.58,-.124,4.68,6.06,steel,.2)
    row(half-2.51,half+2.51,-.235,4.75,5.99,'#eee1b8',.04)
    const letters={T:[7,2,2,2,2],O:[7,5,5,5,7],Y:[5,5,2,2,2],A:[2,5,7,5,5]}
    ;[...'TOYOTA'].forEach((ch,k)=>letters[ch].forEach((mask,j)=>{
      for(let i=0;i<3;i++)if(mask&(4>>i)){
        const x=half+(4*k+i-11.5)*.19,y=5.37+(2-j)*.174
        row(x,x+.192,-.27,y-.087,y+.087,'#ac3026',.04)
      }
    }))
  }
  for(let z=3;z<D;z+=5.8){
    row(.2,W-.2,z,e-.26,e-.1,steel,.14)
    for(let k=1;k<6;k++){
      const x=W*k/6
      row(x-.04,x+.04,z,e-.1,e+rise*(1-Math.abs(k-3)/3),steel,.09)
    }
  }
  function blockedAt(x,z){
    return solid.some(([u,v,co,si,w,t])=>Math.abs((x-u)*co-(z-v)*si)<=w+.05&&
      Math.abs((x-u)*si+(z-v)*co)<=t+.06)
  }
  function draw(b,{box,tri,ground}){
    const base=ground(...point(half,0))
    for(const [x,y,z,...rest] of blocks)box(x,base+y,z,...rest)
    const roof=(x,z,h=0)=>{
      const [u,v]=point(x,z)
      return [u,base+e+rise*(1-Math.abs(x-half)/half)+h,v]
    }
    function patch(l,r,f,t,h,col){
      const A=roof(l,f,h),B=roof(l,t,h),C=roof(r,t,h),E=roof(r,f,h)
      tri(A,B,C,col);tri(A,C,E,col)
    }
    for(const z of [0,D]){
      const A=roof(0,z),B=roof(half,z),C=roof(W,z)
      if(z===0)tri(A,B,C,wall);else tri(C,B,A,wall)
    }
    for(const l of [0,half]){
      patch(l,l+half,0,D,0,'#b6afa3')
      patch(l,l+half,-.11,.21,.04,red)
      const p=roof(l,-.1,.05),q=roof(l+half,-.1,.05)
      const down=([x,y,z])=>[x,y-.24,z]
      tri(p,q,down(q),red);tri(p,down(q),down(p),red)
    }
    // Linear roof lights visible on the aerial, with narrow metal glazing bars.
    for(const [x,z,len] of main?[[2,18,12],[4,30,6],[W-2,8,9],[W-2,19,11],[W-3,31,5]]:
      [[W-3,7,2.6],[W-3,13,2.4],[W-3,24,2.5],[W-3,29,2.8],[2,30,2.5]]){
      patch(x-.93,x+.93,z,z+len,.065,'#dad6c9')
      patch(x-.8,x+.8,z+.1,z+len-.1,.09,'#52626e')
      for(let j=.6;j<len;j+=.64)patch(x-.8,x+.8,z+j,z+j+.04,.11,'#adb1ad')
    }
  }
  return {id:'durant/'+id,height:e+rise,draw,blockedAt}
}
