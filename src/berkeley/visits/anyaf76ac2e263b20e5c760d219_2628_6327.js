// Lewis Hall, Gayley Road. Google aerial and April 2025 panorama.
// Rear fenestration, connector height, service access and planting inferred.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'


const sites=[
 ['1c2f15f4b23ffa1291a1ac1d',14,[[70,395],[106,364],[168,441],[167,442],[183,496],[140,509],[131,473],[125,474],[64,399]],1],
 ['bfcf29944b8f714f38a3a633',6,[[90,377],[70,395],[67,392],[50,397],[43,375],[79,365]],5]
]
export function apply(data,frame,key,i,j){
 if(i!==2628||j!==6327)return
 for(const [id,height,pins,front] of sites){
  const hall=front===1
  const points=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const rim=h.rim[0]
   // Campus OSM includes collinear points and a small jog at the east end.
   // Require every extra vertex to stay on this particular boundary.
   if(rim.length!==pins.length&&rim.length!==(hall?13:8))continue
   const ring=Array(pins.length).fill(null)
   // Try both windings. Minimize total error so a short chamfer cannot
   // steal the vertex immediately following it.
   let best=Infinity
   function fit(index,start,step,consumed,error,path){
    if(error>=best)return
    if(index===points.length){
     best=error
     ring.splice(0,ring.length,...path)
     return
    }
    const [a,b]=points[index]
    for(let t=consumed;t<=rim.length-points.length+index;t++){
     const q=rim[(start+step*t+rim.length)%rim.length]
     const d=Math.hypot(a-q[0],b-q[1])
     if(d<1.2)fit(index+1,start,step,t+1,error+d*d,[...path,q])
    }
   }
   for(let k=0;k<rim.length;k++){
    if(Math.hypot(points[0][0]-rim[k][0],points[0][1]-rim[k][1])>1.2)continue
    for(const step of [-1,1])fit(0,k,step,0,0,[])
   }
   if(!ring.every(Boolean)||new Set(ring).size!==pins.length)continue
   const follows=rim.every(([x,z])=>ring.some(([a,b],k)=>{
    const [u,v]=ring[(k+1)%ring.length],dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    return Math.hypot(x-a-t*dx,z-b-t*dz)<.72
   }))
   if(follows)hits.push({cell,h,ring})
  }
  if(hits.length!==1)continue
  const [{cell,h,ring}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%ring.length],L=Math.hypot(a-x,b-z)
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L}
  })

  const door=edges[front].L*(hall?.91:.5),half=hall?1.65:.86
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx
    if(u<-.09||u>L+.09)return false
    if(n!==front)return Math.abs(d)<.16
    const t=Math.abs(u-door)
    return Math.abs(d)<.16&&t>=half||d<0&&d>-.49&&Math.abs(t-half)<.08
   })
  }
  function draw(b,kit){
   const {base,eave:top}=b,{tri,ground}=kit
   const roof=ring.map(([x,z])=>[x,top,z])

   const stone='#c3b9a7',trim='#ded4bc',shade='#857d70',iron='#413d39'
   const face=(a,c,d,e,color)=>{tri(a,c,d,color);tri(a,d,e,color)}
   function hip(ids,rise){
    const corners=ids.map(i=>roof[i])
    const center=corners.reduce((v,q)=>v.map((x,k)=>x+q[k]/4),[0,0,0])
    const inner=corners.map(q=>q.map((x,k)=>k===1?top+rise:x+(center[k]-x)*.54))
    for(let k=0;k<4;k++){
     const j=(k+1)%4
     const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
     for(let r=0;r<12;r++){
      const a=t=>mix(corners[k],inner[k],t/12),c=t=>mix(corners[j],inner[j],t/12)
      face(a(r),a(r+1),c(r+1),c(r),['#a3513c','#b8654d','#ac5743'][r%3])
     }
    }
    face(inner[0],inner[3],inner[2],inner[1],'#96928d')
    for(const [x,y,z] of inner)kit.box(x,y+.24,z,1,.48,1,0,'#bab9b3')
   }
   if(hall){
    hip([0,1,2,7],2.5)
    hip([3,4,5,6],1.35)
    face(roof[2],roof[7],roof[6],roof[3],shade)
    tri(roof[0],roof[8],roof[7],shade)
   }else{
    for(const [a,c,d] of [[0,2,1],[0,5,2],[5,4,2],[4,3,2]])tri(roof[a],roof[c],roof[d],'#dad9d3')
   }
   edges.forEach(({x,z,L,dx,dz},n)=>{
    const {band,p}=surface(x,z,dx,dz,kit)
    const grade=u=>ground(x+dx*u,z+dz*u)
    const low=Math.min(base,grade(0),grade(L))-.55
    const entry=n===front, end=entry?door-half:L
    function wall(a,c){
     if(c<=a)return
     band((a+c)/2,(low+top)/2,-.12,c-a,top-low,.24,stone)
     for(let y=base+.6;y<top-.4;y+=.6)band((a+c)/2,y,0,c-a,.023,.018,'#a49a88')
    }
    wall(0,end)
    if(entry){
     wall(door+half,L)
     const g=grade(door),spring=g+(hall?5:2.35)
     for(let k=0;k<16;k++){
      const point=(i,r,d)=>p(door-r*Math.cos(i*Math.PI/16),spring+r*Math.sin(i*Math.PI/16),d)
      const a=point(k,half,0),c=point(k+1,half,0)
      face(a,c,[c[0],top,c[2]],[a[0],top,a[2]],stone)
      face(a,point(k,half,-.64),point(k+1,half,-.64),c,shade)
      face(point(k,half,.04),point(k+1,half,.04),point(k+1,half+.38,.04),point(k,half+.38,.04),k%2?trim:stone)
     }
     for(const side of [-1,1]){
      band(door+side*(half+.19),(g+spring)/2,-.24,.38,spring-g,.8,trim)
      band(door+side*(half-.06),g+1.2,-.57,.12,2.4,.14,iron)
     }
     // Recessed, open double doors leave the central route clear.
     for(const side of [-1,1]){
      const jamb=door+side*(half-.08)
      band(jamb,g+1.23,-.94,.09,2.46,.77,'#593f30')
      band(jamb-side*.05,g+1.55,-.94,.025,1.24,.55,'#394344')
      band(jamb-side*.09,g+1,-1.24,.04,.31,.045,'#b49a67')
     }
     if(hall){
      band(door,g+2.65,-.58,half*2,.19,.22,shade)
      band(door,g+3.82,-.58,half*2,2.16,.12,'#766d5c')
      for(let k=0;k<3;k++)band(door,g+.19-.07*k,.28+k*.45,4+k*.34,.19,.46,trim)
      for(const side of [-1,1]){
       const rail=door+side*1.88
       for(const d of [.16,1.42])band(rail,g+.63,d,.056,1.04,.056,iron)
       band(rail,g+1.14,.79,.068,.07,1.34,iron)
      }
     }
    }
    for(const [y,h,d,color] of [[top-.15,.3,.62,trim],[top-.48,.17,.44,shade],[top-3.9,.2,.39,trim]])
     if(!entry||y>grade(door)+half+(hall?5:2.35))band(L/2,y,0,L,h,d,color)
    if(L<4||!hall&&n===0)return
    const bays=Math.floor((end-.8)/4.35)
    for(let k=0;k<bays;k++){
     const u=.4+(k+.5)*(end-.8)/bays
     for(let f=0;f<(hall?3:1);f++){
      const y=top-2.22-f*4.18,w=f?3:1.55,h=f?2.66:2.14
      band(u,y,.023,w+.24,h+.24,.06,shade)
      band(u,y,.065,w,h,.04,k%3?'#50595a':'#778181')
      for(const t of [-.24,0,.24])band(u,y+t*h,.1,w,.055,.07,stone)
      if(f)for(const t of [-1,0,1])band(u+t*w/4,y,.11,.075,h,.09,trim)
      band(u,y-h/2-.07,.11,w+.38,.14,.36,trim)
     }
    }
    if(hall&&entry){
     const turf=(u,d)=>{
      const [a,,c]=p(u,0,d)
      return [a,ground(a,c)+.023,c]
     }
     for(let k=0;k<18;k++){
      const a=.5+k*2
      face(turf(a,.3),turf(a+2,.3),turf(a+2,5.4),turf(a,5.4),k%3?'#788748':'#798949')
     }
     for(let k=0;k<26;k++){
      const u=2+k*1.16,d=1.1+.6*Math.sin(k),[a,,c]=p(u,0,d),g=ground(a,c)
      const h=.55+.22*Math.cos(k)
      band(u,g+h/2,d,1.26,h,1.12,k%3?'#58693a':'#76834c')
      band(u+.13,g+h,d,.96,.21,.81,k%3?'#6c803d':'#8b9656')
     }
     for(let k=0;k<12;k++){
      const path=(u,d)=>{const [a,,c]=p(u,0,d);return [a,ground(a,c)+.04,c]}
      const d=1.6+k*.55
      face(path(door-1.6,d),path(door+1.6,d),path(door+1.6,d+.55),path(door-1.6,d+.55),'#b5afa1')
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'gayley-lewis-'+id,height,draw,blockedAt})
 }
}
